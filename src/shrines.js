// The small shrines of the country (Mikko 30.11.2026: "Näitä pitäisi olla vain tosi paljon enemmän"): Orrery's vaults
// as the five made by hand are (vault.js), but many, and each cut by a rule — one chamber or two, and in each one of
// the thoughts the hand-made ones are made of, so that it can be known before anyone goes down that it can be done:
//
//   weight · two stone blocks among pillars, and plates the door wants weighed down at once. Made backwards: the blocks start on the
//            plates and are pulled off them, a step at a time, as one pulling them would — so a way to push them all
//            back is there by how it was made.
//   beam   · light coming in through the wall, mirrors to turn, a lens to make it amber, the receiver that opens the
//            door. The mirrors stand wrong when one comes down; that some way of them is right is tried, all of them.
//   lamps  · three braziers, lit in the order cut over the door (the crescent, the star, the ring with rays), with the
//            torch from beside the stair.
//   path   · a floor of squares over the chasm, most of them not there; on the wall, the way over — drawn as it is seen
//            from the far side (Mikko 30.11.: "kaikki ei voi olla blokin liuttamista"). A wrong square, and one is down.
//   levers · a row of levers, a lamp over each; each pulled turns its own lamp and the two beside it. All lit, the door.
//            Made backwards too: from all lit, pulled a few times.
//   timed  · a plate that holds the door a few seconds after one steps off it, and pillars between: a run, the right way.
//   ball   · a stone ball, rolled as physics.js rolls things, and the cup that holds the door — in a room nobody can get
//            into. The chamber is walled into rooms: arches low in the walls the ball goes through and one does not,
//            stiles one slips through and it does not. Which room to send it on from, and the way round to meet it there.
//            That it can be done is tried, room by room (where the ball is, where one is).
//
// The door at the top opens on the stand with what it keeps. Rules only: where they are in the country is main.js's.
//
//   SHRINE                     { count }
//   shrineDef(i)               → a vault's definition (vault.js VAULTS): { name, says, rows, doors, gives, kinds, … }
//   shrineSites({ fits, rand, n, apart }) → [[x, z]] — where the stairs are: n of them, `apart` metres from one another
import { vaultFrom, beamOf, WALL } from './vault.js';

export const SHRINE = { count: 30 };
const rngOf = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const W = 13, MID = 6;

const FIRST = ['Sunken', 'Quiet', 'Cold', 'Narrow', 'Leaning', 'Drowned', 'Second', 'Low', 'Broken', 'Long', 'Hollow', 'Lesser', 'Bright', 'Blind', 'Patient', 'Sealed', 'Weighed', 'Turning'];
const SECOND = ['Hall', 'Room', 'Gallery', 'Cistern', 'Store', 'Well', 'Crossing', 'Chamber', 'Vault', 'Cellar', 'Works', 'Stair'];
const SAYS = {
    path: 'a floor of squares, and a line over it drawn from behind',
    levers: 'a row of small lamps, and a hand under each',
    timed: 'a running figure, and an hourglass',
    weight: 'a square sitting on a smaller square',
    beam: 'a line that bends, and an eye at the end of it',
    ball: 'a ball, a cup, and a wall with a hole low in it',
    lamps: 'a crescent, a star and a ring with rays, and a flame under them',
};

export function shrineDef(i) {
    for (let attempt = 0; attempt < 400; attempt++) {
        const def = tryShrine(i, attempt);
        if (def) return def;
    }
    throw new Error(`shrine ${i}: nothing that could be done came of it`);
}

// One try at shrine i: its chambers, its puzzles, its rows — or null (it would not do: another throw).
function tryShrine(i, attempt) {
    const r = rngOf(Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(attempt + 7, 0x85ebca6b)), rk = rngOf(Math.imul(i + 1, 0x27d4eb2f) + 11);   // (rk: what it is to be — the same however many throws its making takes)
    const two = rk() < 0.55, kinds = [];
    const pick = (not = []) => { const all = ['weight', 'beam', 'lamps', 'path', 'path', 'levers', 'levers', 'timed', 'ball', 'ball'].filter(k => !not.includes(k)); return all[Math.floor(rk() * all.length)]; };
    kinds.push(pick());
    if (two) kinds.push(pick(['beam', 'lamps', 'levers', 'ball'].includes(kinds[0]) ? [kinds[0]] : []));   // (two of weight, of a path, of a run, are two puzzles; two beams, two sets of lamps or of levers, two balls, one vault cannot hold)
    // the rows: the stand's alcove, its door; one chamber (or two, a wall with a door between); the stair; the bottom wall
    const H1 = two ? 6 : 9, H2 = two ? 6 : 0, rows = [];
    const wall = () => Array(W).fill('#'), room = () => { const row = wall(); for (let x = 1; x < W - 1; x++) row[x] = '.'; return row; };
    rows.push(wall());
    { const a = wall(); a[5] = a[6] = a[7] = '.'; rows.push(a); const b = wall(); b[5] = b[7] = '.'; b[6] = 'R'; rows.push(b); }
    { const d = wall(); d[MID] = 'D'; rows.push(d); }
    const chambers = [];   // bottom first: [{ z0, z1, door: [x, z] (its way out, at its top), entry: [x, z] (where one comes in) }]
    let z = 4;
    if (two) {
        const top = { z0: z, z1: z + H2 - 1 }; for (let k = 0; k < H2; k++) rows.push(room()); z += H2;
        const dx = 2 + Math.floor(r() * (W - 4)), mid = wall(); mid[dx] = 'D'; rows.push(mid); z += 1;
        const bottom = { z0: z, z1: z + H1 - 1 }; for (let k = 0; k < H1; k++) rows.push(room()); z += H1;
        bottom.door = [dx, z - H1 - 1]; bottom.entry = null; top.door = [MID, 3]; top.entry = [dx, top.z1];
        chambers.push(bottom, top);
    } else {
        const only = { z0: z, z1: z + H1 - 1, door: [MID, 3], entry: null }; for (let k = 0; k < H1; k++) rows.push(room()); z += H1;
        chambers.push(only);
    }
    // the stair: a floor row with the stair in it, a wall under it — and the torch on the wall beside it, wanted or not
    { const e = wall(); for (let x = 5; x <= 9; x++) e[x] = '.'; e[7] = 'E'; rows.push(e); chambers[0].entry = [7, z]; rows.push(wall()); }
    const grid = rows;
    const def = { kinds, doors: {}, marks: undefined };
    const keep = new Set();   // the squares nothing may be put on: before the doors, where one comes in
    for (const c of chambers) { keep.add(`${c.door[0]},${c.door[1] + 1}`); keep.add(`${c.entry[0]},${c.entry[1]}`); keep.add(`${c.entry[0]},${c.entry[1] - 1}`); }
    for (const [n, c] of chambers.entries()) {
        const make = { weight, beam: (g, cc, rr, k, d) => beam(g, cc, rr, k, d, i, attempt), lamps, path, levers, timed, ball }[kinds[n]];
        const ok = make(grid, c, r, keep, def);
        if (!ok) return null;
    }
    if (kinds.includes('lamps')) grid[grid.length - 2][10] = 'T';   // (the torch: on the wall beside the stair)
    const out = {
        name: `The ${FIRST[Math.floor(r() * FIRST.length)]} ${SECOND[Math.floor(r() * SECOND.length)]}`,
        says: `A stair goes down under black stone. Cut over the lintel: ${kinds.map(k => SAYS[k]).join('; and then ')}.`,
        rows: grid.map(row => row.join('')), doors: def.doors, kinds,
        gives: { coins: 6 + kinds.length * 6 + Math.floor(r() * 6), things: { cell: 1, ...(r() < 0.4 ? { rounds: 4 + Math.floor(r() * 6) } : r() < 0.6 ? { oil: 1 } : {}) } },
        ...(def.emit ? { emit: def.emit, mirrors: def.mirrors } : {}),
        ...(def.lamps ? { lamps: def.lamps, order: def.order, marks: def.marks } : {}),
        ...(def.murals ? { murals: def.murals } : {}), ...(def.levers ? { levers: def.levers } : {}),
    };
    return walkable(out) ? out : null;
}

// — weight: k blocks on k plates, pulled off them backwards —
function weight(grid, c, r, keep, def) {
    // (pillars stood about the chamber, so that where a block can go is a thing to think about — and two blocks: with the pillars, enough)
    const k = 2, inside = (x, z) => x >= 1 && x <= W - 2 && z >= c.z0 && z <= c.z1;
    const pillars = [];
    for (let t = 0, want = 4 + Math.floor(r() * 5); t < 40 && pillars.length < want; t++) { const x = 1 + Math.floor(r() * (W - 2)), z = c.z0 + Math.floor(r() * (c.z1 - c.z0 + 1)); if (!keep.has(`${x},${z}`) && grid[z][x] === '.' && !N4.some(([dx, dz]) => keep.has(`${x + dx},${z + dz}`))) { grid[z][x] = '#'; pillars.push([x, z]); } }
    const undo = () => { for (const [x, z] of pillars) grid[z][x] = '.'; return false; };
    const free = (x, z) => inside(x, z) && grid[z][x] === '.';
    const cells = []; for (let z = c.z0 + 1; z < c.z1; z++) for (let x = 2; x < W - 2; x++) if (!keep.has(`${x},${z}`) && grid[z][x] === '.') cells.push([x, z]);
    const plates = [];
    for (let t = 0; t < 30 && plates.length < k; t++) { const p = cells[Math.floor(r() * cells.length)]; if (!plates.some(q => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 2)) plates.push(p); }
    if (plates.length < k) return undo();
    let blocks = plates.map(p => [...p]), me = [c.entry[0], c.entry[1] - 1];
    const blockAt = (x, z) => blocks.findIndex(b => b[0] === x && b[1] === z);
    // walk to beside a block, and pull it a step — a great many times
    for (let step = 0; step < 900; step++) {
        const [dx, dz] = N4[Math.floor(r() * 4)], to = [me[0] + dx, me[1] + dz];
        if (!free(to[0], to[1]) || blockAt(to[0], to[1]) >= 0) continue;
        const behind = blockAt(me[0] - dx, me[1] - dz);
        if (behind >= 0 && r() < 0.85) blocks[behind] = [me[0], me[1]];   // (pulled after one)
        me = to;
    }
    if (blocks.some(b => plates.some(p => Math.abs(p[0] - b[0]) + Math.abs(p[1] - b[1]) < 2))) return undo();   // (none of them still on a plate, nor a step from one)
    if (blocks.some(b => keep.has(`${b[0]},${b[1]}`))) return undo();
    // one can get from where one comes in to where the pulling ended — and so push them all back
    const seen = new Set([`${c.entry[0]},${c.entry[1]}`]), q = [c.entry];
    while (q.length) { const [x, z] = q.shift(); for (const [dx, dz] of N4) { const nx = x + dx, nz = z + dz, kk = `${nx},${nz}`; if (!seen.has(kk) && (free(nx, nz) || (nx === c.entry[0] && nz === c.entry[1])) && blockAt(nx, nz) < 0) { seen.add(kk); q.push([nx, nz]); } } }
    if (!seen.has(`${me[0]},${me[1]}`)) return undo();
    for (const [x, z] of plates) grid[z][x] = 'P';
    for (const [x, z] of blocks) grid[z][x] = 'B';
    def.doors[`${c.door[0]},${c.door[1]}`] = plates.map(([x, z]) => `${x},${z}`);
    return true;
}

// — beam: in through the wall, two or three mirrors, the lens on the way, the receiver at the end —
function beam(grid, c, r, keep, def, i, attempt) {
    const zq = c.z0 + 1 + Math.floor(r() * (c.z1 - c.z0 - 1)), xa = 2 + Math.floor(r() * 4), zb = c.z0 + Math.floor(r() * (c.z1 - c.z0 + 1));
    if (zb === zq) return false;
    const xo = xa + 3 + Math.floor(r() * (W - 3 - xa - 3));
    if (xo >= W - 1) return false;
    const m1 = [xa, zq], m2 = [xa, zb], lens = [xa + 1 + Math.floor(r() * (xo - xa - 1)), zb], o = [xo, zb];
    const put = [[...m1, 'M'], [...m2, 'M'], [...lens, 'Z'], [...o, 'O']];
    // a mirror that is not on the way, to be turned or left alone
    const decoy = [xa + 2 + Math.floor(r() * 3), zq];
    if (decoy[0] < W - 1 && decoy[0] !== xo && r() < 0.7) put.push([...decoy, 'M']);
    for (const [x, z] of put) if (keep.has(`${x},${z}`) || grid[z][x] !== '.') return false;
    // the light's way must lie over open floor
    for (let x = 1; x < xa; x++) if (grid[zq][x] !== '.') return false;
    for (const [x, z, ch] of put) grid[z][x] = ch;
    grid[zq][0] = 'Q';
    const mirrors = put.filter(p => p[2] === 'M').map(([x, z]) => `${x},${z}`);
    // which ways of the mirrors send it amber to the receiver; that none does, or all of them as they stand, will not do
    const rows = grid.map(row => row.join('')), v = vaultFrom(`shrine-try.${i}.${attempt}`, { rows, doors: {}, emit: { at: `0,${zq}`, dir: [1, 0] } });
    let right = null;
    for (let m = 0; m < 1 << mirrors.length; m++) {
        const ways = Object.fromEntries(mirrors.map((k, j) => [k, m >> j & 1 ? '\\' : '/']));
        if (beamOf(v, { mirrors: ways, blocks: [], dug: new Set() }).hit === 'amber') { right = m; break; }
    }
    if (right === null) { for (const [x, z] of put) grid[z][x] = '.'; grid[zq][0] = '#'; return false; }
    const wrong = (right ^ ((1 << mirrors.length) - 1));   // (every one of them turned the other way)
    def.emit = { at: `0,${zq}`, dir: [1, 0] };
    def.mirrors = Object.fromEntries(mirrors.map((k, j) => [k, wrong >> j & 1 ? '\\' : '/']));
    def.doors[`${c.door[0]},${c.door[1]}`] = 'beam';
    return true;
}

// — lamps: three braziers about the chamber, the order cut into the wall over its door —
function lamps(grid, c, r, keep, def) {
    const glyphs = ['moon', 'star', 'sun'];
    const order = [...glyphs].sort(() => r() - 0.5), spots = [];
    for (let t = 0; t < 60 && spots.length < 3; t++) {
        const x = 2 + Math.floor(r() * (W - 4)), z = c.z0 + 1 + Math.floor(r() * (c.z1 - c.z0 - 1));
        if (keep.has(`${x},${z}`) || grid[z][x] !== '.' || spots.some(([a, b]) => Math.abs(a - x) + Math.abs(b - z) < 3)) continue;
        spots.push([x, z]);
    }
    if (spots.length < 3) return false;
    def.lamps = {};
    spots.forEach(([x, z], j) => { grid[z][x] = 'L'; def.lamps[`${x},${z}`] = glyphs[j]; });
    // the marks: three squares of the wall over the chamber, left of its door (or right, if there is no room)
    const wz = c.door[1], xs = c.door[0] >= 4 ? [c.door[0] - 3, c.door[0] - 2, c.door[0] - 1] : [c.door[0] + 1, c.door[0] + 2, c.door[0] + 3];
    if (xs.some(x => x < 1 || x > W - 2 || grid[wz][x] !== '#')) return false;
    def.marks = {}; xs.forEach((x, j) => { grid[wz][x] = 'G'; def.marks[`${x},${wz}`] = order[j]; });
    def.order = order;
    def.doors[`${c.door[0]},${c.door[1]}`] = 'lamps';
    return true;
}

// — path: a band of the chamber, across, made a floor of squares over the chasm — only those of one way there —
function path(grid, c, r, keep, def) {
    const h = Math.min(5, c.z1 - c.z0 - 2), z0 = c.z0 + 1, z1 = z0 + h - 1;   // (a row of floor before it, two after it: where one comes in, and the door out)
    if (h < 3) return false;
    // the way: from a square of its bottom row to one of its top row, up, or along (never back)
    let x = 2 + Math.floor(r() * (W - 4)), z = z1;
    const way = new Set([`${x},${z}`]);
    for (let t = 0; t < 80 && z > z0; t++) {
        const go = r();
        if (go < 0.4) z--;
        else { const dx = go < 0.7 ? -1 : 1, nx = Math.max(1, Math.min(W - 2, x + dx * (1 + Math.floor(r() * 3)))); for (let s = Math.min(x, nx); s <= Math.max(x, nx); s++) way.add(`${s},${z}`); x = nx; }
        way.add(`${x},${z}`);
    }
    if (z !== z0 || way.size < h + 3) return false;
    for (let zz = z0; zz <= z1; zz++) for (let xx = 1; xx <= W - 2; xx++) if (grid[zz][xx] !== '.' || keep.has(`${xx},${zz}`)) return false;
    for (let zz = z0; zz <= z1; zz++) for (let xx = 1; xx <= W - 2; xx++) grid[zz][xx] = way.has(`${xx},${zz}`) ? '.' : 'x';
    // the picture of it: on the west wall beside the field, as one would see it from the far side (turned half round)
    (def.murals ??= []).push({ field: { x0: 1, z0, w: W - 2, h }, safe: [...way], wall: [0, z0 + Math.floor(h / 2)], turned: true });
    def.doors[`${c.door[0]},${c.door[1]}`] = [];   // (the door is only a door: the way over is the puzzle)
    return true;
}

// — levers: three to five of them under the wall over the chamber, their lamps not all lit —
function levers(grid, c, r, keep, def) {
    const xs = [];
    for (let x = 1; x <= W - 2; x += 2) if (!keep.has(`${x},${c.z0}`) && grid[c.z0][x] === '.' && x !== c.door[0]) xs.push(x);
    const n = Math.min(xs.length, 3 + Math.floor(r() * 3));
    if (n < 3) return false;
    const at = xs.slice(0, n), full = (1 << n) - 1, flip = (m, i) => m ^ ((1 << i) | (i > 0 ? 1 << (i - 1) : 0) | (i < n - 1 ? 1 << (i + 1) : 0));
    let start = full;
    for (let k = 0; k < 2 + Math.floor(r() * n); k++) start = flip(start, Math.floor(r() * n));
    // how few pulls it takes from there (it must take two at least)
    const dist = new Map([[start, 0]]), q = [start];
    while (q.length) { const m = q.shift(); for (let i = 0; i < n; i++) { const nm = flip(m, i); if (!dist.has(nm)) { dist.set(nm, dist.get(m) + 1); q.push(nm); } } }
    if ((dist.get(full) ?? 0) < 2) return false;
    for (const x of at) grid[c.z0][x] = 'J';
    def.levers = { at: at.map(x => `${x},${c.z0}`), start };
    def.doors[`${c.door[0]},${c.door[1]}`] = 'levers';
    return true;
}

// — timed: a plate low in the chamber, pillars between it and the door, so many seconds once one is off it —
function timed(grid, c, r, keep, def) {
    const px = 2 + Math.floor(r() * (W - 4)), pz = c.z1 - 1;
    if (keep.has(`${px},${pz}`) || grid[pz][px] !== '.') return false;
    const pillars = [];
    for (let t = 0; t < 60 && pillars.length < 10; t++) { const x = 1 + Math.floor(r() * (W - 2)), z = c.z0 + 1 + Math.floor(r() * (c.z1 - c.z0 - 1)); if (!keep.has(`${x},${z}`) && grid[z][x] === '.' && !(x === px && z === pz) && !N4.some(([dx, dz]) => x + dx === px && z + dz === pz)) { grid[z][x] = '#'; pillars.push([x, z]); } }
    // the way from the plate to the door, by the floor: so long, so many seconds (at a run, and a little over)
    const goal = `${c.door[0]},${c.door[1]}`, seen = new Map([[`${px},${pz}`, 0]]), q = [[px, pz]];
    while (q.length) { const [x, z] = q.shift(), d = seen.get(`${x},${z}`); for (const [dx, dz] of N4) { const nx = x + dx, nz = z + dz, k = `${nx},${nz}`; if (!seen.has(k) && (grid[nz]?.[nx] === '.' || k === goal)) { seen.set(k, d + 1); q.push([nx, nz]); } } }
    const far = seen.get(goal);
    if (!far || far < 8) { for (const [x, z] of pillars) grid[z][x] = '.'; return false; }
    // (at a run — 5.2 m/s — it is done with a little over; at a walk — 2.3 — not)
    const seconds = Math.ceil((far + 2) / 5.2 + 0.8);
    if (seconds * 2.3 >= far) { for (const [x, z] of pillars) grid[z][x] = '.'; return false; }
    grid[pz][px] = 'P';
    def.doors[goal] = { timed: [`${px},${pz}`], seconds };
    return true;
}

// — ball: the chamber in rooms, three across and two deep; between each two of them a wall — whole, or with a culvert
// in it, or a stile, or both — the cup in a room with no stile into it, the ball's dish in another —
function ball(grid, c, r, keep, def) {
    const H = c.z1 - c.z0 + 1, split = H >= 8 ? c.z0 + 4 : c.z0 + 2, wallX = [4, 8];
    const cols = [[1, 3], [5, 7], [9, 11]], bands = [[c.z0, split - 1], [split + 1, c.z1]];
    for (const k of keep) { const [x, z] = k.split(',').map(Number); if (z >= c.z0 && z <= c.z1 && (wallX.includes(x) || z === split)) return false; }
    const roomOf = (x, z) => (z < split ? 0 : 3) + (x < 4 ? 0 : x < 8 ? 1 : 2);
    // the walls between, and what is in each: [a, b, kind, [cells along it]]
    const edges = [];
    for (const row of [0, 1]) for (const col of [0, 1]) { const cells = []; for (let z = bands[row][0]; z <= bands[row][1]; z++) cells.push([wallX[col], z]); edges.push([row * 3 + col, row * 3 + col + 1, null, cells]); }
    for (const col of [0, 1, 2]) { const cells = []; for (let x = cols[col][0]; x <= cols[col][1]; x++) cells.push([x, split]); edges.push([col, 3 + col, null, cells]); }
    for (const e of edges) { const t = r(); e[2] = t < 0.22 ? 'whole' : t < 0.52 ? 'culvert' : t < 0.84 ? 'stile' : 'both'; }
    const entry = roomOf(c.entry[0], c.z1), door = roomOf(c.door[0], c.z0);
    const others = [0, 1, 2, 3, 4, 5].filter(k => k !== entry && k !== door);
    const cup = others[Math.floor(r() * others.length)];
    for (const e of edges) if (e[0] === cup || e[1] === cup) e[2] = e[2] === 'stile' ? 'whole' : e[2] === 'both' ? 'culvert' : e[2];   // (nobody gets into the cup's room)
    const by = (kind) => (k) => edges.filter(e => (e[0] === k || e[1] === k) && (e[2] === kind || e[2] === 'both')).map(e => (e[0] === k ? e[1] : e[0]));
    const stiles = by('stile'), culverts = by('culvert');
    // where one can go, from where one comes in (the door out must be among them); the ball's dish in one of those, not the cup's
    const walks = new Set([entry]), q = [entry];
    while (q.length) for (const n of stiles(q.shift())) if (!walks.has(n)) { walks.add(n); q.push(n); }
    if (!walks.has(door)) return false;
    const starts = [...walks].filter(k => k !== cup), from = starts[Math.floor(r() * starts.length)];
    // the ball to the cup, room by room: one goes through the stiles; where one is with the ball, it is sent through a culvert
    const seen = new Map([[`${from},${entry}`, [0, 0]]]), qq = [[from, entry]]; let best = null;
    while (qq.length && !best) {
        const [b, p] = qq.shift(), [moves, sends] = seen.get(`${b},${p}`);
        if (b === cup) { best = [moves, sends]; break; }
        const next = [...stiles(p).map(n => [b, n, 0]), ...(b === p ? culverts(b).map(n => [n, p, 1]) : [])];
        for (const [nb, np, s] of next) { const k = `${nb},${np}`; if (!seen.has(k)) { seen.set(k, [moves + 1, sends + s]); qq.push([nb, np]); } }
    }
    if (!best || best[1] < 2 || best[0] < 3) return false;   // (two sends at the least, and a walk round between them)
    // the rooms walled, the culverts and stiles cut in the walls
    for (let z = c.z0; z <= c.z1; z++) for (const x of wallX) grid[z][x] = '#';
    for (let x = 1; x <= W - 2; x++) grid[split][x] = '#';
    if (grid[c.z1 + 1]?.[7] === 'E') for (const x of wallX) grid[c.z1 + 1][x] = '#';   // (and the stair's floor under them: no way round the end of a wall)
    for (const [, , kind, cells] of edges) {
        if (kind === 'whole') continue;
        const i = Math.floor(r() * cells.length), j = (i + 1 + Math.floor(r() * (cells.length - 1))) % cells.length;
        if (kind === 'culvert' || kind === 'both') grid[cells[i][1]][cells[i][0]] = 'n';
        if (kind === 'stile') grid[cells[i][1]][cells[i][0]] = 'i';
        if (kind === 'both') grid[cells[j][1]][cells[j][0]] = 'i';
    }
    // the cup's room a bowl, the cup at its middle; the dish where the ball lies
    const [cx0, cx1] = cols[cup % 3], [cz0, cz1] = bands[Math.floor(cup / 3)];
    for (let z = cz0; z <= cz1; z++) for (let x = cx0; x <= cx1; x++) grid[z][x] = 'q';
    grid[Math.floor((cz0 + cz1) / 2)][cx0 + 1] = 'o';
    const spots = [];
    const [fx0, fx1] = cols[from % 3], [fz0, fz1] = bands[Math.floor(from / 3)];
    for (let z = fz0; z <= fz1; z++) for (let x = fx0; x <= fx1; x++) if (grid[z][x] === '.' && !keep.has(`${x},${z}`) && !N4.some(([dx, dz]) => 'ni'.includes(grid[z + dz][x + dx]))) spots.push([x, z]);
    if (!spots.length) return false;
    const [bx, bz] = spots[Math.floor(r() * spots.length)];
    grid[bz][bx] = 'b';
    def.doors[`${c.door[0]},${c.door[1]}`] = 'cup';
    return true;
}

// The whole of it can be walked, the doors taken as open and the blocks as walls: the stair to the stand, and to beside
// every brazier and mirror (to light it, to turn it).
function walkable(def) {
    const rows = def.rows, at = (x, z) => rows[z]?.[x];
    const open = (x, z) => { const c = at(x, z); return c === '.' || c === 'P' || c === 'D' || c === 'E' || c === 'R' || c === 'b' || c === 'i'; };
    let start = null; rows.forEach((row, z) => [...row].forEach((c, x) => { if (c === 'E') start = [x, z]; }));
    const seen = new Set([start.join(',')]), q = [start];
    while (q.length) { const [x, z] = q.shift(); for (const [dx, dz] of N4) { const nx = x + dx, nz = z + dz; if (!seen.has(`${nx},${nz}`) && open(nx, nz)) { seen.add(`${nx},${nz}`); q.push([nx, nz]); } } }
    const near = (x, z) => N4.some(([dx, dz]) => seen.has(`${x + dx},${z + dz}`));
    let ok = true;
    rows.forEach((row, z) => [...row].forEach((c, x) => { if (c === 'R' && !seen.has(`${x},${z}`)) ok = false; if ((c === 'L' || c === 'M' || c === 'B' || c === 'J') && !near(x, z)) ok = false; if (c === 'b' && !seen.has(`${x},${z}`)) ok = false; }));
    return ok && rows[rows.length - 2].includes('E') && WALL > 0;
}

// Where they are: far enough from one another, as fits says.
export function shrineSites({ fits, rand, n = SHRINE.count, apart = 60, area }) {
    const out = [];
    for (let tries = 0; tries < n * 400 && out.length < n; tries++) {
        const x = area.x0 + rand() * (area.x1 - area.x0), z = area.z0 + rand() * (area.z1 - area.z0);
        if (out.some(p => Math.hypot(p[0] - x, p[1] - z) < apart) || !fits(x, z)) continue;
        out.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10]);
    }
    return out;
}
