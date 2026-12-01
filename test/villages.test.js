import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seedVillage, seedWorld, settled, SITES, WALL, POND, CRATER, LANTERN, CRAGS, MONOLITHS } from '../src/village.js';
import { landOf } from '../src/terrain.js';
import { ecoOf, wildHeight, settledFar } from '../src/eco.js';
import { wallView } from '../src/walls.js';
import { solidsOf } from '../src/core/solids.js';

const inside = (o, x, z) => { let is = false; for (let p = 0, q = o.length - 1; p < o.length; q = p++) { const a = o[p], c = o[q]; if ((a[1] > z) !== (c[1] > z) && x < a[0] + ((z - a[1]) / (c[1] - a[1])) * (c[0] - a[0])) is = !is; } return is; };
const toLine = (x, z, a, b) => { const ex = b[0] - a[0], ez = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(x - a[0] - ex * u, z - a[1] - ez * u); };
const toOutline = (o, x, z) => o.reduce((m, a, i) => Math.min(m, toLine(x, z, a, o[(i + 1) % o.length])), Infinity);

test('several villages: the first as it always was, the others smaller — each walled, with gates where its street goes out', () => {
    const one = seedVillage(), world = seedWorld();
    assert.deepEqual(world.plots.slice(0, one.plots.length), one.plots, 'the first village keeps its plots and their numbers');
    assert.deepEqual(world.lane, one.lane);
    assert.equal(world.villages.length, 1 + SITES.length);
    assert.equal(new Set(world.plots.map(p => p.id)).size, world.plots.length, 'every plot its own number');
    for (const v of world.villages) {
        if (v.id) assert.ok(v.plots.length >= 6 && v.plots.length <= 10, `${v.name}: ${v.plots.length} plots`);
        const o = v.wall.outline;
        for (const id of v.plots) for (const [x, z] of world.plots.find(p => p.id === id).outline) assert.ok(inside(o, x, z) && toOutline(o, x, z) >= WALL.margin - 0.15, `${v.name ?? 'the first'}: plot ${id} within its wall`);
        for (const l of v.landmarks ?? []) for (const [x, z] of l.outline) assert.ok(inside(o, x, z), 'the storehouse within it');
        assert.ok(v.wall.gates.length >= 2);
        for (const g of v.wall.gates) assert.ok(toOutline(o, ...g.at) < 0.01 && Math.abs(Math.hypot(...g.dir) - 1) < 1e-9, 'a gate is in the wall');
        for (const w of world.villages) if (w !== v) assert.ok(!inside(w.wall.outline, ...v.at), 'no village inside another');
    }
    assert.ok(!inside(world.villages[0].wall.outline, ...POND.at), 'the pond is outside the first village: what is gathered is gathered out in the country');
    // the paths: each from inside one village, out through a gate, across the country and in through another's
    assert.equal(world.paths.length, SITES.length);
    for (const p of world.paths) {
        const start = world.villages.find(v => inside(v.wall.outline, ...p[0])), end = world.villages.find(v => inside(v.wall.outline, ...p[p.length - 1]));
        assert.ok(start && end && start !== end, 'from one village to another');
        const between = p.slice(3, -3);
        assert.ok(between.every(q => world.villages.every(v => !inside(v.wall.outline, ...q))), 'out in the country between the gates');
        for (let i = 1; i < p.length; i++) assert.ok(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) < 22, 'no jumps');
    }
    // reachable: every village joined to the first by paths
    const joined = new Set([0]);
    for (let round = 0; round < SITES.length; round++) for (const p of world.paths) {
        const a = world.villages.find(v => inside(v.wall.outline, ...p[0])).id, b = world.villages.find(v => inside(v.wall.outline, ...p[p.length - 1])).id;
        if (joined.has(a) || joined.has(b)) { joined.add(a); joined.add(b); }
    }
    assert.equal(joined.size, world.villages.length);
});

test('the country is level where the villages and the paths are, and nothing grows on a wall or a path', () => {
    const { villages, paths } = settled();
    for (const v of villages.slice(1)) for (const [x, z] of v.wall.outline) assert.ok(wildHeight(x, z) < 0.5, `${v.name}: level at its wall`);
    for (const p of paths) for (const [x, z] of p) { assert.ok(settledFar(x, z) < 0.5); if (!villages.some(v => inside(v.wall.outline, x, z))) assert.ok(wildHeight(x, z) < 0.5, 'a path across the country is level'); }
    const world = seedWorld(), lanes = [...world.villages.slice(1).map(v => ({ line: v.lane, reach: 6 })), ...world.paths.map(p => ({ line: p, reach: 2.5 }))];
    const villageWorld = { plots: world.plots, lane: world.lane, landmarks: world.landmarks, pond: POND, flat: [], lanes };
    const land = landOf({ ...villageWorld, mounds: [LANTERN], craters: [CRATER], crags: CRAGS });
    const eco = ecoOf({ land, world: villageWorld, monoliths: MONOLITHS, keep: [{ at: CRATER.at, r: CRATER.r + 8 }, { at: LANTERN.at, r: 12 }, ...CRAGS.map(c => ({ at: c.at, r: c.r + 3 }))] });
    for (const t of [...eco.trees.land, ...eco.trees.wild]) {
        const [x, , z] = t.pos;
        assert.ok(!villages.some(v => inside(v.wall.outline, x, z) || toOutline(v.wall.outline, x, z) < 4), `a tree on or in a wall at ${x.toFixed(0)},${z.toFixed(0)}`);
        assert.ok(!paths.some(p => p.some((q, i) => i && toLine(x, z, p[i - 1], q) < 4)), `a tree on a path at ${x.toFixed(0)},${z.toFixed(0)}`);
    }
    for (const p of paths) for (const [x, z] of p.slice(3, -3)) assert.equal(land.heightAt(x, z), 0, 'where a path crosses the land, it is level too');
});

test('the walls: in the way everywhere but at the gates', () => {
    const { villages } = settled(), walls = wallView(villages), solids = solidsOf(walls.mesh.solids);
    assert.ok(walls.slabs > 500 && solids.length > walls.slabs);
    const blocked = (x, z) => solids.some(s => inside(s.outline, x, z) && s.base < 1.5 && s.top > 0.5);
    for (const v of villages) {
        for (const g of v.wall.gates) {
            for (const t of [-0.4, 0, 0.4]) { const across = [-g.dir[1], g.dir[0]], p = [g.at[0] + across[0] * g.wide * t, g.at[1] + across[1] * g.wide * t]; assert.ok(!blocked(...p), `${v.name ?? 'first'}: a gate open at ${t}`); }
        }
        // halfway along each side far from a gate, the wall is there
        let walled = 0, sides = 0;
        v.wall.outline.forEach((a, i) => {
            const b = v.wall.outline[(i + 1) % v.wall.outline.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
            if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 2 || v.wall.gates.some(g => Math.hypot(m[0] - g.at[0], m[1] - g.at[1]) < g.wide + 2)) return;
            sides++; if (blocked(...m)) walled++;
        });
        assert.ok(walled >= sides * 0.9, `${v.name ?? 'first'}: ${walled} of ${sides} sides closed`);
    }
});
