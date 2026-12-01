import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SHRINE, shrineDef, shrineSites } from '../src/shrines.js';
import { vaultFrom, freshState, heightAt, push, pressed, beamOf, pull, leversLit, ballWorld, inCup, WALL } from '../src/vault.js';
import { bodyOf, step, shove } from '../src/physics.js';

const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const find = (rows, ch) => { const out = []; rows.forEach((row, z) => [...row].forEach((c, x) => { if (c === ch) out.push([x, z]); })); return out; };

// Push the blocks about as one walking does (vault.js push and heightAt), every other door held open, until the plates
// of `door` all have weight on them: → how many steps it took, or null.
function solveWeight(def, door, id) {
    // (the doors below this one held open — the way to it; those above it shut: nothing past it matters here)
    const below = (k) => Number(k.split(',')[1]) > Number(door.split(',')[1]);
    const doors = Object.fromEntries(Object.keys(def.doors).map(k => [k, k === door ? def.doors[k] : below(k) ? [] : ['999,999']]));
    const v = vaultFrom(id, { ...def, doors }), plates = def.doors[door];
    // The rules of it read once off the vault's own (heightAt with nothing pushed; push's own word on where a block may
    // go), then a push at a time over a grid: where one can walk to without pushing is one place, named by its lowest square.
    const s0 = freshState(v), Wd = v.w, Hd = v.d, idx = (x, z) => z * Wd + x;
    const walk = new Uint8Array(Wd * Hd), takes = new Uint8Array(Wd * Hd);
    const bare = { ...s0, blocks: [] };
    for (let z = 0; z < Hd; z++) for (let x = 0; x < Wd; x++) {
        walk[idx(x, z)] = heightAt(v, bare, x + 0.5, z + 0.5) === 0 ? 1 : 0;
        takes[idx(x, z)] = push(v, { ...bare, blocks: [[x - 1, z]] }, [x - 1, z], [1, 0]) ? 1 : 0;   // (a block could be pushed onto it)
    }
    const plateAt = plates.map(p => { const [x, z] = p.split(',').map(Number); return idx(x, z); });
    const region = (blocks, from) => {
        const seen = new Uint8Array(Wd * Hd), q = [from]; seen[from] = 1; let low = from;
        while (q.length) { const c = q.pop(); if (c < low) low = c; for (const d of [1, -1, Wd, -Wd]) { const n = c + d; if (!seen[n] && walk[n] && !blocks.includes(n)) { seen[n] = 1; q.push(n); } } }
        return { seen, low };
    };
    const start = s0.blocks.map(([x, z]) => idx(x, z)).sort((a, b) => a - b);
    let layer = [[start, region(start, idx(v.start[0], v.start[1]))]];
    const seenStates = new Set([`${layer[0][1].low}|${start}`]);
    for (let pushes = 0; pushes < 300 && layer.length; pushes++) {
        const next = [];
        for (const [blocks, reach] of layer) {
            if (plateAt.every(p => blocks.includes(p))) return pushes;
            for (const b of blocks) for (const d of [1, -1, Wd, -Wd]) {
                if (!reach.seen[b - d] || !takes[b + d] || blocks.includes(b + d)) continue;   // (stood behind it; onto what takes a block, and nothing there)
                const nb = blocks.map(o => (o === b ? b + d : o)).sort((a, c) => a - c), nr = region(nb, b), k = `${nr.low}|${nb}`;
                if (seenStates.has(k)) continue;
                seenStates.add(k); next.push([nb, nr]);
                if (seenStates.size > 600000) return null;
            }
        }
        layer = next;
    }
    return null;
}

test('the shrines: every one of them a sound map, and every puzzle in them one that can be done', () => {
    const kinds = { weight: 0, beam: 0, lamps: 0, path: 0, levers: 0, timed: 0, ball: 0 };
    for (let i = 0; i < SHRINE.count; i++) {
        const def = shrineDef(i), rows = def.rows, id = `t.shrine.${i}`;
        assert.equal(find(rows, 'E').length, 1, `${i}: one stair`); assert.equal(find(rows, 'R').length, 1, `${i}: one stand`);
        const [ex, ez] = find(rows, 'E')[0]; assert.equal(rows[ez + 1][ex], '#', 'a wall behind the stair');
        assert.ok(def.name.startsWith('The ') && def.says.length > 20 && def.gives.coins > 0);
        for (const [door, wants] of Object.entries(def.doors)) {
            const [x, z] = door.split(',').map(Number); assert.equal(rows[z][x], 'D', `${i}: a door at ${door}`);
            if (Array.isArray(wants) && !wants.length) {   // a path over the chasm: the way there, the picture of it on the wall
                const m = def.murals.find(mu => Number(door.split(',')[1]) < mu.field.z0);
                assert.ok(m, `${i}: a picture for the path under ${door}`);
                const safe = new Set(m.safe), f = m.field;
                for (let zz = f.z0; zz < f.z0 + f.h; zz++) for (let xx = f.x0; xx < f.x0 + f.w; xx++) assert.equal(rows[zz][xx], safe.has(`${xx},${zz}`) ? '.' : 'x', `${i}: the picture is the floor (${xx},${zz})`);
                // over it, on the squares that are there, from below it to above it
                const seen = new Set(), q = [];
                for (let xx = f.x0; xx < f.x0 + f.w; xx++) if (rows[f.z0 + f.h - 1][xx] === '.') { seen.add(`${xx},${f.z0 + f.h - 1}`); q.push([xx, f.z0 + f.h - 1]); }
                while (q.length) { const [a, b] = q.shift(); for (const [dx, dz] of N4) { const k = `${a + dx},${b + dz}`; if (!seen.has(k) && rows[b + dz]?.[a + dx] === '.' && b + dz >= f.z0 && b + dz < f.z0 + f.h) { seen.add(k); q.push([a + dx, b + dz]); } } }
                assert.ok([...seen].some(k => Number(k.split(',')[1]) === f.z0), `${i}: a way over the field`);
                assert.ok(m.safe.length < f.w * f.h / 2, 'most of it is not there');
                kinds.path++;
            } else if (wants === 'levers') {
                const n = def.levers.at.length, full = (1 << n) - 1, flip = (mm, j) => mm ^ ((1 << j) | (j > 0 ? 1 << (j - 1) : 0) | (j < n - 1 ? 1 << (j + 1) : 0));
                for (const k of def.levers.at) { const [lx, lz] = k.split(',').map(Number); assert.equal(rows[lz][lx], 'J'); }
                const v = vaultFrom(id + '.lv', def);
                assert.ok(!leversLit(v, freshState(v)), `${i}: not all lit to begin with`);
                // pulling them as one would (vault.js pull): all lit, some way
                const seen = new Set([def.levers.start]), q = [freshState(v)]; let lit = false;
                while (q.length && !lit) { const st = q.shift(); for (const k of def.levers.at) { const ns = pull(v, st, k.split(',').map(Number)); if (leversLit(v, ns)) lit = true; if (!seen.has(ns.levers)) { seen.add(ns.levers); q.push(ns); } } }
                assert.ok(lit, `${i}: the levers can all be lit`);
                assert.ok(n >= 3 && flip(full, 0) !== full);
                kinds.levers++;
            } else if (wants === 'cup') {   // the ball: its rooms read off the rows, and sent through them as one would
                const { rooms, roomAt, player, ball, cup, from, entry } = ballRooms(def, door);
                assert.ok(cup !== from, `${i}: the ball does not start in the cup's room`);
                assert.ok(![...player.get(cup) ?? []].length, `${i}: nobody gets into the cup's room`);
                const seen = new Set([`${from},${entry}`]), q = [[from, entry, 0]]; let sends = null;
                while (q.length && sends === null) {
                    const [b, p, n] = q.shift();
                    if (b === cup) { sends = n; break; }
                    for (const [nb, np, s] of [...[...(player.get(p) ?? [])].map(m => [b, m, 0]), ...(b === p ? [...(ball.get(b) ?? [])].map(m => [m, p, 1]) : [])]) { const k = `${nb},${np}`; if (!seen.has(k)) { seen.add(k); q.push([nb, np, n + s]); } }
                }
                assert.ok(sends !== null && sends >= 2, `${i}: the ball can be got to the cup (${sends} sends)`);
                assert.ok(rooms >= 5 && roomAt.size > 0);
                kinds.ball++;
            } else if (wants?.timed) {
                const [px, pz] = wants.timed[0].split(',').map(Number);
                assert.equal(rows[pz][px], 'P');
                const goal = door, seen = new Map([[`${px},${pz}`, 0]]), q = [[px, pz]];
                while (q.length) { const [a, b] = q.shift(), d = seen.get(`${a},${b}`); for (const [dx, dz] of N4) { const k = `${a + dx},${b + dz}`; if (!seen.has(k) && (rows[b + dz]?.[a + dx] === '.' || k === goal)) { seen.set(k, d + 1); q.push([a + dx, b + dz]); } } }
                assert.ok(seen.get(goal) <= wants.seconds * 5.2 - 2, `${i}: the door can be got to at a run in ${wants.seconds} s (${seen.get(goal)} m)`);
                assert.ok(seen.get(goal) > wants.seconds * 2.3, `${i}: but not at a walk`);
                kinds.timed++;
            } else if (Array.isArray(wants)) {
                for (const p of wants) { const [px, pz] = p.split(',').map(Number); assert.equal(rows[pz][px], 'P', `${i}: a plate at ${p}`); }
                const v0 = vaultFrom(id + '.as', def);
                assert.ok(!wants.every(p => pressed(v0, freshState(v0), null).has(p)), `${i}: not weighed down to begin with`);
                const steps = solveWeight(def, door, `${id}.${door}`);
                assert.ok(steps !== null && steps > 2, `${i}: the blocks can be got onto the plates (${steps})`);
                kinds.weight++;
            } else if (wants === 'beam') {
                const v = vaultFrom(id, def);
                assert.notEqual(beamOf(v, { mirrors: def.mirrors, blocks: [], dug: new Set() }).hit, 'amber', `${i}: the light does not open it as it stands`);
                const ms = Object.keys(def.mirrors); let can = false;
                for (let m = 0; m < 1 << ms.length && !can; m++) can = beamOf(v, { mirrors: Object.fromEntries(ms.map((k, j) => [k, m >> j & 1 ? '\\' : '/'])), blocks: [], dug: new Set() }).hit === 'amber';
                assert.ok(can, `${i}: some way of the mirrors sends it amber`);
                kinds.beam++;
            } else {
                assert.equal(wants, 'lamps');
                assert.deepEqual([...def.order].sort(), ['moon', 'star', 'sun']);
                assert.deepEqual(Object.values(def.lamps).sort(), ['moon', 'star', 'sun']);
                assert.deepEqual(Object.values(def.marks), def.order, 'the order is the one cut into the wall');
                assert.equal(find(rows, 'T').length, 1, 'a torch to light them with');
                kinds.lamps++;
            }
        }
    }
    assert.ok(Object.values(kinds).every(n => n >= 3), JSON.stringify(kinds));
    assert.deepEqual(shrineDef(7), shrineDef(7), 'the same shrine every time');
});

// The rooms of a ball shrine, as the rows have them: floor cut apart by walls, culverts and stiles (and the doors: those
// under the cup's door one walks through, those over it are shut). → who goes from which room to which.
function ballRooms(def, door) {
    const rows = def.rows, dz = Number(door.split(',')[1]), roomAt = new Map();
    const floor = (x, z) => { const c = rows[z]?.[x]; return c !== undefined && !'#niD'.includes(c) && z > dz; };
    let rooms = 0;
    rows.forEach((row, z) => [...row].forEach((c, x) => {
        if (!floor(x, z) || roomAt.has(`${x},${z}`)) return;
        const q = [[x, z]]; roomAt.set(`${x},${z}`, rooms);
        while (q.length) { const [a, b] = q.pop(); for (const [dx, dz2] of N4) { const k = `${a + dx},${b + dz2}`; if (floor(a + dx, b + dz2) && !roomAt.has(k)) { roomAt.set(k, rooms); q.push([a + dx, b + dz2]); } } }
        rooms++;
    }));
    const player = new Map(), ball = new Map(), link = (m, a, b) => { if (a === undefined || b === undefined || a === b) return; m.set(a, new Set([...(m.get(a) ?? []), b])); m.set(b, new Set([...(m.get(b) ?? []), a])); };
    rows.forEach((row, z) => [...row].forEach((c, x) => {
        if (!(c === 'i' || c === 'n' || (c === 'D' && z > dz))) return;
        const across = [[[x - 1, z], [x + 1, z]], [[x, z - 1], [x, z + 1]]].map(([a, b]) => [roomAt.get(a.join(',')), roomAt.get(b.join(','))]);
        for (const [a, b] of across) link(c === 'n' ? ball : player, a, b);
    }));
    const at = (ch) => { for (const [z, row] of rows.entries()) { const x = row.indexOf(ch); if (x >= 0) return roomAt.get(`${x},${z}`); } };
    return { rooms, roomAt, player, ball, cup: at('o'), from: at('b'), entry: at('E') };
}

test('the stone ball: rolled through a culvert, it comes down the bowl into the cup; a stile stops it; neither lets one through', () => {
    let tried = 0;
    for (let i = 0; i < SHRINE.count && tried < 4; i++) {
        const def = shrineDef(i);
        if (!def.kinds.includes('ball')) continue;
        const v = vaultFrom(`t.ball.${i}`, def), s = freshState(v), world = ballWorld(v, s), rows = def.rows;
        // a culvert into the bowl, and the ball sent at it from a metre and a half before it, at a walk, a little off its middle
        let shot = null;
        rows.forEach((row, z) => [...row].forEach((c, x) => { if (c !== 'n' || shot) return; for (const [dx, dz] of N4) if (rows[z + dz]?.[x + dx] === 'q' && rows[z - dz]?.[x - dx] === '.') shot = { from: [x + 0.5 - dx * 1.6 + (dz ? 0.12 : 0), z + 0.5 - dz * 1.6 + (dx ? 0.12 : 0)], dir: [dx, dz] }; }));
        if (!shot) continue;
        tried++;
        assert.equal(heightAt(v, s, ...shot.from.map((n, j) => n + shot.dir[j] * 1.6)), WALL, 'one does not get through a culvert');
        const b = bodyOf('b', 'stoneball', [shot.from[0], 0, shot.from[1]]);
        shove(b, [shot.dir[0] * 2.3, shot.dir[1] * 2.3]);
        let cupped = false;
        for (let t = 0; t < 900 && !cupped; t++) { step([b], world, 1 / 60); cupped = inCup(v, b.at); }
        assert.ok(cupped, `${i}: through the culvert and into the cup (it came to ${b.at.map(n => n.toFixed(2))})`);
        // a stile: the ball sent at it hard comes back off it, on the same side
        let stile = null;
        rows.forEach((row, z) => [...row].forEach((c, x) => { if (c !== 'i' || stile) return; for (const [dx, dz] of N4) if (rows[z + dz]?.[x + dx] === '.' && rows[z - dz]?.[x - dx] === '.') stile = { x, z, dx, dz }; }));
        if (stile) {
            assert.equal(heightAt(v, s, stile.x + 0.5, stile.z + 0.5), 0, 'one slips through a stile');
            const c = bodyOf('c', 'stoneball', [stile.x + 0.5 - stile.dx * 1.5, 0, stile.z + 0.5 - stile.dz * 1.5]);
            shove(c, [stile.dx * 5, stile.dz * 5]);
            for (let t = 0; t < 600; t++) step([c], world, 1 / 60);
            const past = (c.at[0] - (stile.x + 0.5)) * stile.dx + (c.at[2] - (stile.z + 0.5)) * stile.dz;
            assert.ok(past < -0.4, `${i}: the stile kept it back (${past.toFixed(2)})`);
        }
    }
    assert.ok(tried >= 2, 'some ball shrines tried');
});

test('the shrines are spread over the country, apart from one another', () => {
    let s = 5; const rand = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
    const at = shrineSites({ fits: (x, z) => Math.hypot(x, z) > 80, rand, n: 30, apart: 60, area: { x0: -340, z0: -280, x1: 340, z1: 280 } });
    assert.equal(at.length, 30);
    for (const a of at) { assert.ok(Math.hypot(a[0], a[1]) > 80); for (const b of at) if (a !== b) assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) >= 60); }
});
