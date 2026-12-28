// The lie of the land: the ground as blocks a metre square and a metre high — level where the village stands, rising
// to hills round about it — and what people have done to it since: dug a block away here, set one down there.
// Rules and data only: nothing here knows about the screen or three.js (landmesh.js draws it, main.js lets one dig).
//
//   const land = landOf({ plots, lane, landmarks, pond, flat, mounds, craters, crags })     the land as it was before anyone touched it
//                 (mounds: [{ at, r, high }] hills put there on purpose; craters: [{ at, r, rim }] bowls with a rim;
//                  crags: [{ at, r, high }] old rock standing out of the ground, with worked stone in its heart)
//   land.heightAt(x, z)   → how high the ground is at a place, metres (a whole number)
//   land.surfaceAt(x, z)  → how high the ground one stands on is there: between blocks of the land's own earth it slopes (slope.js)
//   land.cornerAt(ix, iz) → the lowest corner of a cell: [y, nx, ny, nz] where the ground runs together there, or null: square
//   land.at(ix, iz)       → the same by cell (ix, iz counted from the corner of the land; outside it: 0)
//   land.set(sum)         what people have done, added up (summed): → the cells that changed, [[ix, iz], …]
//   land.stuffAt(ix, iz, y) → what the block from y to y + 1 at a cell is made of: 'soil' | 'rock' | 'old' (ground.js STUFF)
//   land.topAt(x, z)      → the block one would dig at a place: { y, stuff, natural, fresh } — natural: the ground's own, not piled there; fresh: nobody has ever dug
//                           this deep here, so whatever lay in it is still there (ground.js findAt)
//
// The ground goes down as well as up: under the grass is earth, under the earth rock, and digging goes on to
// LAND.low — a pit, a cellar, a quarry. Where a crag stands the rock comes to the surface.
//
// And under the ground (Mikko 29.11.2026: "tämä ei anna louhia syvältä. pakko ottaa aina ylin blokki"): a block can be
// taken out of the side of a bank or the wall of a pit and the ground above it stays — a hollow; one after another, a
// tunnel. Kept as the land is, each person's own (the key `holes`):
//   holes: [[x, z, y, n], …]   n: below nought, they took that block out; above, they put one back; nought: both — remembered
// and a block is gone where everyone's n added up is below nought. A hollow under the open sky is only lower ground.
//   land.solidAt(ix, iz, y)  → whether the block from y to y + 1 at a cell is there
//   land.hollowAt(ix, iz, y) → whether it is a hollow: taken out, with ground above it still
//   land.holed(ix, iz)       → whether a cell has any
//   land.cavesAt(x, z)       → the hollows one can stand in there: [[floor, ceiling], …] (two metres high at the least)
//   land.roomAt(x, z, y)     → the hollow a height is in: { floor, ceil } | null
//   land.blockAt(x, z, y)    → the block there, to dig: { y, stuff, natural, fresh }
//
// A cell is named by its lowest corner in the world: [x, z], whole metres — it covers x…x+1, z…z+1.
//
// What people did is kept as houses are: each person's own in their own part of the register (the key `land`):
//   land: [[x, z, by, low?, stone?], …]   by: how many blocks they have put there (or, below nought, taken away);
//                         low: the lowest level they ever dug that cell to (kept though they fill it again: what
//                         was found there once is not found twice); stone: 1 when what they piled there is stone
// and the ground at a cell is what it was plus what EVERYONE did there, added up — so two who dig at once never
// undo each other, and nobody's part is written by anyone else.
import { soilCorners, onQuad } from './slope.js';
import { ISLE } from './place.js';
export const SOFT = 2;   // a drop of this many metres across one edge stands square (slope.js)
export const LAND = { x0: -150, z0: -100, wide: 300, deep: 200, top: 23, low: -8, most: 400, kept: 500, reach: 5.5, holes: 700, room: 2 };   // where it lies, metres; the highest it is piled and the deepest it is dug; cells a person may have changed, and filled-in diggings remembered besides; how far from oneself one digs
const NEVER = 32767;   // (no level: never dug)
// The whole world, every metre of it editable (Mikko 30.11.2026: "täysin muokattavaa kuten minecraft"): its edges
// (eco.js WILD is this), and the pieces it is made in as anyone changes it (CH cells a side; a multiple of every ring's
// cell, eco.js RINGS, so that a piece made cuts the country's drawing cleanly). LAND.low and LAND.top: how far under a
// cell's own ground one may dig and over it pile — a window of 31 levels, the same everywhere, on a mountain too.
export const WORLD = ISLE ? { x0: -1690, z0: -2300, x1: 1690, z1: 2300 } : { x0: -1150, z0: -1100, x1: 1150, z1: 1100 };   // (the sea goes on further, for the islands in it: isle/lands.js)
export const CH = 20;

const hash = (x, z, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (t) => t * t * (3 - 2 * t), ramp = (a, b, v) => smooth(Math.max(0, Math.min(1, (v - a) / (b - a))));
function noise(x, z, cell, s) {
    const fx = x / cell, fz = z / cell, ix = Math.floor(fx), iz = Math.floor(fz), u = smooth(fx - ix), v = smooth(fz - iz);
    const a = hash(ix, iz, s), b = hash(ix + 1, iz, s), c = hash(ix, iz + 1, s), d = hash(ix + 1, iz + 1, s);
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
}
const inside = (o, x, z) => { let is = false; for (let p = 0, q = o.length - 1; p < o.length; q = p++) { const a = o[p], c = o[q]; if ((a[1] > z) !== (c[1] > z) && x < a[0] + ((z - a[1]) / (c[1] - a[1])) * (c[0] - a[0])) is = !is; } return is; };
const toLine = (x, z, a, b) => { const ex = b[0] - a[0], ez = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(x - a[0] - ex * u, z - a[1] - ez * u); };
const toOutline = (o, x, z) => (inside(o, x, z) ? 0 : o.reduce((best, a, i) => Math.min(best, toLine(x, z, a, o[(i + 1) % o.length])), Infinity));

// How far a place is from everything that has to stand on level ground: the plots, the lane, the storehouse, the
// pond and its banks, what grows and lies about (flat: [[x, z], …]) — and the other streets and the paths between the
// villages (lanes: [{ line: [[x, z], …], reach }], reach: how far either side of its middle a way is kept level).
export function fromVillage(x, z, { plots = [], lane = [], landmarks = [], pond = null, flat = [], lanes = [] }) {
    let d = Infinity;
    for (const p of plots) d = Math.min(d, toOutline(p.outline, x, z));
    for (const l of landmarks) d = Math.min(d, toOutline(l.outline, x, z));
    for (let i = 0; i + 1 < lane.length; i++) d = Math.min(d, toLine(x, z, lane[i], lane[i + 1]) - 6);
    if (pond) d = Math.min(d, (Math.hypot((x - pond.at[0]) / pond.rx, (z - pond.at[1]) / pond.rz) - 1) * Math.min(pond.rx, pond.rz) - 3);
    for (const f of flat) d = Math.min(d, Math.hypot(x - f[0], z - f[1]) - 5);
    for (const { line, reach } of lanes) for (let i = 0; i + 1 < line.length; i++) d = Math.min(d, toLine(x, z, line[i], line[i + 1]) - reach);
    return Math.max(0, d);
}

export function landOf(world = {}, { beyond = () => 0 } = {}) {
    // The village's own land, worked out as it always was (its plots and lane kept level, its hills, the Lantern's, the
    // crater, the crags) — and everything past it the country's own lie (beyond: x, z → the height of a cell there).
    const { x0, z0, wide, deep } = LAND, vBase = new Int8Array(wide * deep), vRock = new Int8Array(wide * deep), vOld = new Int8Array(wide * deep);
    for (let iz = 0; iz < deep; iz++) for (let ix = 0; ix < wide; ix++) {
        const x = x0 + ix + 0.5, z = z0 + iz + 0.5, far = fromVillage(x, z, world);
        if (far < 5) continue;
        const edge = Math.min(ix, iz, wide - 1 - ix, deep - 1 - iz), n = 0.62 * noise(x, z, 40, 1) + 0.38 * noise(x, z, 16, 2);
        vBase[iz * wide + ix] = Math.round(Math.max(0, n - 0.36) / 0.64 * 12 * ramp(5, 36, far) * ramp(0, 14, edge));
    }
    if (world.isle) for (let iz = 0; iz < deep; iz++) for (let ix = 0; ix < wide; ix++) vBase[iz * wide + ix] = world.isle.heightOf(x0 + ix + 0.5, z0 + iz + 0.5);   // (the home island: baked, isle.js)
    for (const m of world.mounds ?? []) for (let iz = 0; iz < deep; iz++) for (let ix = 0; ix < wide; ix++) {
        const far = Math.hypot(x0 + ix + 0.5 - m.at[0], z0 + iz + 0.5 - m.at[1]);
        if (far < m.r) vBase[iz * wide + ix] = Math.max(vBase[iz * wide + ix], Math.round(m.high * Math.min(1, (m.r - far) / (m.r - 3.5))));
    }
    for (const c of world.craters ?? []) for (let iz = 0; iz < deep; iz++) for (let ix = 0; ix < wide; ix++) {
        const far = Math.hypot(x0 + ix + 0.5 - c.at[0], z0 + iz + 0.5 - c.at[1]), i = iz * wide + ix;
        if (far <= c.r) vBase[i] = Math.round(c.rim * (Math.max(0, far - 3.5) / (c.r - 3.5)) ** 1.5);
        else if (far < c.r + 7) vBase[i] = Math.max(vBase[i], Math.round(c.rim * (1 - (far - c.r) / 7)));
    }
    for (let iz = 0; iz < deep; iz++) for (let ix = 0; ix < wide; ix++) vRock[iz * wide + ix] = 2 + Math.floor(noise(x0 + ix, z0 + iz, 9, 5) * 3.4) - (vBase[iz * wide + ix] > 6 ? 1 : 0);
    if (world.isle) for (let iz = 0; iz < deep; iz++) for (let ix = 0; ix < wide; ix++) if (world.isle.skinOf(x0 + ix + 0.5, z0 + iz + 0.5) === 'rock') vRock[iz * wide + ix] = 0;   // (its cliffs: rock to the top)
    for (const c of world.crags ?? []) for (let iz = 0; iz < deep; iz++) for (let ix = 0; ix < wide; ix++) {
        const x = x0 + ix + 0.5, z = z0 + iz + 0.5, far = Math.hypot(x - c.at[0], z - c.at[1]), i = iz * wide + ix;
        if (far >= c.r) continue;
        const h = Math.round(c.high * (1 - (far / c.r) ** 1.7) * (0.62 + 0.6 * noise(x, z, 4, 11)));
        if (h < 1) continue;
        vBase[i] = Math.min(16, Math.max(vBase[i], h)); vRock[i] = 0;
        if (far < c.r * 0.42) vOld[i] = Math.min(3, vBase[i] - 1);
    }
    // pits: [{ cells: [[x, z, depth], …] }] — ground dug before anyone came (main.js: the Hole), and earth under it all the way down
    for (const p of world.pits ?? []) for (const [x, z, depth] of p.cells) {
        const ix = x - x0, iz = z - z0;
        if (ix < 0 || iz < 0 || ix >= wide || iz >= deep) continue;
        vBase[iz * wide + ix] = -depth; vRock[iz * wide + ix] = 7 + depth;
    }
    // Any cell of the world: its own height, what it is made of under the grass — whether or not anyone has touched it.
    const ixMin = WORLD.x0 - x0, ixMax = WORLD.x1 - x0, izMin = WORLD.z0 - z0, izMax = WORLD.z1 - z0;
    const inWorld = (ix, iz) => ix >= ixMin && ix < ixMax && iz >= izMin && iz < izMax;
    const inVillage = (ix, iz) => ix >= 0 && iz >= 0 && ix < wide && iz < deep;
    const naturals = new Map();
    const natural = (ix, iz) => {
        if (inVillage(ix, iz)) return vBase[iz * wide + ix];
        if (!inWorld(ix, iz)) return 0;
        if (world.isle) {
            const cx = Math.floor(ix / CH), cz = Math.floor(iz / CH), c = pieces.get(keyOf(cx, cz));
            if (c) return c.base[(iz - cz * CH) * CH + ix - cx * CH];
        }
        const k = ix * 8192 + iz; let h = naturals.get(k);
        if (h === undefined) { if (naturals.size > 400000) naturals.clear(); naturals.set(k, h = beyond(x0 + ix, z0 + iz)); }
        return h;
    };
    const naturalRock = (ix, iz, base = natural(ix, iz)) => (inVillage(ix, iz) ? vRock[iz * wide + ix] : 2 + Math.floor(noise(x0 + ix, z0 + iz, 9, 5) * 3.4) - (base > 6 ? 1 : 0));
    // THE PIECES (Mikko 30.11.2026: "pitäisi kyllä olla täysin muokattavaa kuten minecraft"): the world in squares of CH
    // cells, each made — its cells as they are now, what was dug and piled — the first time anyone changes anything in
    // it (the village's from the first). One not made is the ground as it lies, and nothing more.
    // Each cell keeps its levels in a window from LAND.low under its own ground to LAND.top over it — one bit a level.
    const pieces = new Map(), keyOf = (cx, cz) => (cx + 2048) * 4096 + (cz + 2048), made = [];
    function piece(cx, cz) {
        const k = keyOf(cx, cz);
        let c = pieces.get(k);
        if (c) return c;
        const n = CH * CH;
        c = { cx, cz, base: new Int16Array(n), now: new Int16Array(n), piled: new Int16Array(n), floor: new Int16Array(n), rockFrom: new Int8Array(n), oldTo: new Int8Array(n), lows: new Int16Array(n).fill(NEVER), paved: new Uint8Array(n), gone: new Uint32Array(n), taken: new Uint32Array(n), ever: new Uint32Array(n) };
        for (let i = 0; i < n; i++) {
            const ix = cx * CH + (i % CH), iz = cz * CH + Math.floor(i / CH);
            // At creation the immutable base goes straight into this piece.
            const b = world.isle && !inVillage(ix, iz) && inWorld(ix, iz) ? beyond(x0 + ix, z0 + iz) : natural(ix, iz);
            c.base[i] = c.now[i] = c.piled[i] = b; c.floor[i] = b + LAND.low;
            c.rockFrom[i] = naturalRock(ix, iz, b); c.oldTo[i] = inVillage(ix, iz) ? vOld[iz * wide + ix] : 0;
        }
        pieces.set(k, c); made.push([cx, cz]);
        return c;
    }
    for (let cz = 0; cz * CH < deep; cz++) for (let cx = 0; cx * CH < wide; cx++) piece(cx, cz);
    for (const l of world.isle?.LANDS.slice(1) ?? []) for (let cz = (l.z0 - z0) / CH; cz < (l.z0 - z0 + l.deep) / CH; cz++) for (let cx = (l.x0 - x0) / CH; cx < (l.x0 - x0 + l.wide) / CH; cx++) piece(cx, cz);   // (the other islands: lands.js)
    made.length = 0;
    const cellOf = (ix, iz) => { const cx = Math.floor(ix / CH), cz = Math.floor(iz / CH), c = pieces.get(keyOf(cx, cz)); return c ? [c, (iz - cz * CH) * CH + (ix - cx * CH)] : null; };
    const at = (ix, iz) => { const p = cellOf(ix, iz); return p ? p[0].now[p[1]] : natural(ix, iz); };
    const baseOf = (ix, iz) => natural(ix, iz);
    const floorAt = (ix, iz) => natural(ix, iz) + LAND.low, ceilAt = (ix, iz) => natural(ix, iz) + LAND.top;
    const stuffAt = (ix, iz, y) => {
        const p = cellOf(ix, iz), b = natural(ix, iz);
        if (y >= b) return p && p[0].paved[p[1]] ? 'rock' : 'soil';   // (what was piled there)
        const old = p ? p[0].oldTo[p[1]] : inVillage(ix, iz) ? vOld[iz * wide + ix] : 0, rock = p ? p[0].rockFrom[p[1]] : naturalRock(ix, iz);
        if (y >= 0 && y < old) return 'old';
        return b - 1 - y >= rock ? 'rock' : 'soil';
    };
    const gone = (ix, iz) => { const p = cellOf(ix, iz); return p ? p[0].gone[p[1]] : 0; };
    // Whether a block stands square: somebody dug or piled there, or its top is rock — or a hollow could open in its side.
    const opens = (ix, iz) => { const g = gone(ix, iz); if (!g) return false; const beside = Math.min(at(ix - 1, iz), at(ix + 1, iz), at(ix, iz - 1), at(ix, iz + 1)); return (g >>> Math.max(0, beside - floorAt(ix, iz))) !== 0; };
    const square = (ix, iz) => { if (!inWorld(ix, iz)) return false; const h = at(ix, iz); return h !== natural(ix, iz) || opens(ix, iz) || stuffAt(ix, iz, h - 1) !== 'soil'; };
    const hollowAt = (ix, iz, y) => { const g = gone(ix, iz); if (!g) return false; const f = floorAt(ix, iz); return y >= f && y < at(ix, iz) && ((g >>> (y - f)) & 1) === 1; };
    const solidAt = (ix, iz, y) => y < at(ix, iz) && !hollowAt(ix, iz, y);
    const spans = (ix, iz) => {
        const out = [];
        if (!gone(ix, iz)) return out;
        for (let y = floorAt(ix, iz), top = at(ix, iz); y < top; y++) { if (!hollowAt(ix, iz, y)) continue; let to = y; while (hollowAt(ix, iz, to + 1)) to++; out.push([y, to + 1]); y = to; }
        return out;
    };
    // Cache only the natural surface. Edits and tunnels still square their own corners immediately,
    // and filling a hole restores the very same slope without invalidating neighbouring pieces.
    const profiles = new Map(), stone = (ix, iz) => inVillage(ix, iz) && vRock[iz * wide + ix] === 0;
    const cornerAt = (ix, iz) => {
        if (square(ix - 1, iz - 1) || square(ix, iz - 1) || square(ix - 1, iz) || square(ix, iz)) return null;
        const cx = Math.floor(ix / CH), cz = Math.floor(iz / CH), key = keyOf(cx, cz);
        let sample = profiles.get(key);
        if (!sample) {
            if (profiles.size >= 2048) profiles.delete(profiles.keys().next().value);
            sample = soilCorners(cx * CH, cz * CH, CH, natural, stone, SOFT);
            profiles.set(key, sample);
        }
        return sample(ix, iz);
    };
    const surfaceAt = (x, z) => {
        const fx = x - x0, fz = z - z0, ix = Math.floor(fx), iz = Math.floor(fz), h = at(ix, iz), y = (c) => (c ? c[0] : h);
        return onQuad([y(cornerAt(ix, iz)), y(cornerAt(ix + 1, iz)), y(cornerAt(ix, iz + 1)), y(cornerAt(ix + 1, iz + 1))], fx - ix, fz - iz);
    };
    // What lies on a cell nobody has dug or piled on, where it is not grass: 'sand' | 'path' (the island's) — or null.
    const skinAt = (ix, iz) => { if (!world.isle || at(ix, iz) !== natural(ix, iz)) return null; const s = world.isle.skinOf(x0 + ix + 0.5, z0 + iz + 0.5); return s === 'rock' ? null : s; };
    const bit = (ix, iz, y) => y - floorAt(ix, iz);
    let touched = new Map();   // cell 'ix,iz' → [ix, iz]: what was changed last time (to be put back if it is not now)
    return {
        x0, z0, wide, deep, CH,
        at, stuffAt, skinAt, cornerAt, surfaceAt, solidAt, hollowAt, spans, baseOf, floorAt, ceilAt, inWorld,
        has: (x, z) => !!pieces.get(keyOf(Math.floor((Math.floor(x) - x0) / CH), Math.floor((Math.floor(z) - z0) / CH))),
        hasPiece: (cx, cz) => pieces.has(keyOf(cx, cz)),
        pieces: () => [...pieces.values()].map(c => [c.cx, c.cz]),
        takenAt: (ix, iz, y) => { const p = cellOf(ix, iz); if (!p) return false; const b = bit(ix, iz, y); return b >= 0 && b < 31 && ((p[0].taken[p[1]] >>> b) & 1) === 1; },
        piledAt: (ix, iz) => { const p = cellOf(ix, iz); return p ? p[0].piled[p[1]] : natural(ix, iz); },
        holed: (ix, iz) => gone(ix, iz) !== 0,
        cavesAt: (x, z) => spans(Math.floor(x - x0), Math.floor(z - z0)).filter(s => s[1] - s[0] >= LAND.room),
        roomAt(x, z, y) { const s = spans(Math.floor(x - x0), Math.floor(z - z0)).find(c => y >= c[0] - 0.01 && y < c[1]); return s ? { floor: s[0], ceil: s[1] } : null; },
        blockAt(x, z, y) {
            const ix = Math.floor(x - x0), iz = Math.floor(z - z0), p = cellOf(ix, iz), b = natural(ix, iz), k = bit(ix, iz, y);
            return { y, stuff: stuffAt(ix, iz, y), natural: y < b, fresh: y < b && (!p || (y < p[0].lows[p[1]] && k >= 0 && ((p[0].ever[p[1]] >>> k) & 1) === 0)) };
        },
        topAt(x, z) {
            const ix = Math.floor(x - x0), iz = Math.floor(z - z0), y = at(ix, iz) - 1, p = cellOf(ix, iz), b = natural(ix, iz), k = bit(ix, iz, y);
            return { y, stuff: stuffAt(ix, iz, y), natural: y < b, fresh: y < b && (!p || (y < p[0].lows[p[1]] && (k < 0 || ((p[0].ever[p[1]] >>> k) & 1) === 0))) };
        },
        heightAt: (x, z) => at(Math.floor(x - x0), Math.floor(z - z0)),
        baseAt: (x, z) => natural(Math.floor(x - x0), Math.floor(z - z0)),
        // What everyone did, added up: the cells that changed → [[ix, iz], …] — and, as .made, the pieces made new for it
        set(sum, holes = new Map()) {
            const next = new Map(), by = new Map(), changed = [], out = new Map(), was = new Map(), cellKey = (ix, iz) => ix + ',' + iz;
            made.length = 0;
            for (const [key, n] of holes) {
                const [x, z, y] = key.split(',').map(Number), ix = x - x0, iz = z - z0;
                if (!inWorld(ix, iz)) continue;
                const b = bit(ix, iz, y);
                if (b < 0 || b >= 31) continue;
                const k = cellKey(ix, iz); next.set(k, [ix, iz]);
                was.set(k, (was.get(k) ?? 0) | (1 << b));
                if (n < 0) out.set(k, (out.get(k) ?? 0) | (1 << b));
            }
            for (const [key, d] of sum) { const [x, z] = key.split(',').map(Number), ix = x - x0, iz = z - z0; if (!inWorld(ix, iz)) continue; const k = cellKey(ix, iz); next.set(k, [ix, iz]); by.set(k, typeof d === 'number' ? { by: d } : d); }
            for (const [k, [ix, iz]] of new Map([...touched, ...next])) {
                const p = next.has(k) ? [piece(Math.floor(ix / CH), Math.floor(iz / CH)), 0] : cellOf(ix, iz);
                if (!p) continue;
                const c = p[0], i = (iz - c.cz * CH) * CH + (ix - c.cx * CH), d = by.get(k), stone = d?.stone ? 1 : 0, mask = (out.get(k) ?? 0) >>> 0, f = c.floor[i];
                let h = Math.max(f, Math.min(c.base[i] + LAND.top, c.base[i] + (d?.by ?? 0)));
                c.piled[i] = h;
                while (h > f && ((mask >>> (h - 1 - f)) & 1)) h--;   // (taken out under the open sky: the ground is lower there, no more)
                const under = (h - f >= 31 ? mask : mask & ((1 << (h - f)) - 1)) >>> 0;
                c.lows[i] = d?.low ?? NEVER; c.ever[i] = (was.get(k) ?? 0) >>> 0; c.taken[i] = mask;
                if (h !== c.now[i] || stone !== c.paved[i] || under !== c.gone[i]) { c.now[i] = h; c.paved[i] = stone; c.gone[i] = under; changed.push([ix, iz]); }
            }
            touched = next;
            Object.defineProperty(changed, 'made', { value: made.slice() });   // (not one of the cells: what is new besides)
            return changed;
        },
    };
}

// What one person did, as it was kept, made sound.
export function soundLand(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [], seen = new Set(), SPAN = LAND.top - LAND.low, inWorld = (x, z) => x >= WORLD.x0 && x < WORLD.x1 && z >= WORLD.z0 && z < WORLD.z1;
    let changed = 0, filled = 0;
    for (const c of raw) {
        if (!Array.isArray(c) || !Number.isInteger(c[0]) || !Number.isInteger(c[1]) || !Number.isInteger(c[2])) continue;
        const dug = Number.isInteger(c[3]) && c[3] >= -300 && c[3] < 600 ? c[3] : null, by = Math.max(-SPAN, Math.min(SPAN, c[2])), stone = c[4] === 1 && by > 0;
        if (!by && dug === null) continue;
        if (!inWorld(c[0], c[1]) || seen.has(c[0] + ',' + c[1])) continue;
        if (by ? changed >= LAND.most : filled >= LAND.kept) continue;
        if (by) changed++; else filled++;
        seen.add(c[0] + ',' + c[1]);
        out.push(stone ? [c[0], c[1], by, dug, 1] : dug !== null ? [c[0], c[1], by, dug] : [c[0], c[1], by]);
    }
    return out;
}
// What everyone did, added up: a Map of 'x,z' → { by, low: the deepest anyone dug there | undefined, stone: piled with stone }.
export function summed(lands) {
    const sum = new Map();
    for (const land of lands) for (const [x, z, by, low, stone] of land) {
        const k = x + ',' + z, d = sum.get(k) ?? { by: 0 };
        d.by += by;
        if (Number.isInteger(low)) d.low = Math.min(d.low ?? NEVER, low);
        if (stone) d.stone = true;
        sum.set(k, d);
    }
    return sum;
}
// One's own part after one more block put at a cell (by: 1) or taken from it (by: -1).
//   level: the level of the block dug away (remembered: the deepest one has dug there); stone: the block put is stone
export function changedLand(mine, [x, z], by, { level = null, stone = false } = {}) {
    const had = mine.find(c => c[0] === x && c[1] === z) ?? [x, z, 0], n = had[2] + by;
    const low = by < 0 && Number.isInteger(level) ? Math.min(had[3] ?? NEVER, level) : had[3] ?? null, paved = n > 0 && (by > 0 ? stone || had[4] === 1 : had[4] === 1);
    let out = mine.filter(c => c[0] !== x || c[1] !== z);
    if (n || low !== null) out.push(paved ? [x, z, n, low, 1] : low !== null ? [x, z, n, low] : [x, z, n]);
    const filled = out.filter(c => !c[2]);   // filled in again: remembered, the oldest forgotten first
    if (filled.length > LAND.kept) { const drop = new Set(filled.slice(0, filled.length - LAND.kept)); out = out.filter(c => !drop.has(c)); }
    return out;
}

// One person's hollows, as they were kept, made sound; everyone's added up (a Map of 'x,z,y' → n); and one's own
// after a block taken out there (by: -1) or put back (by: 1).
export function soundHoles(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [], seen = new Set();
    for (const c of raw) {
        if (!Array.isArray(c) || !c.slice(0, 4).every(Number.isInteger) || c.length < 4) continue;
        const k = c[0] + ',' + c[1] + ',' + c[2];
        if (c[0] < WORLD.x0 || c[0] >= WORLD.x1 || c[1] < WORLD.z0 || c[1] >= WORLD.z1 || c[2] < -300 || c[2] >= 600 || seen.has(k) || out.length >= LAND.holes) continue;
        seen.add(k);
        out.push([c[0], c[1], c[2], Math.max(-4, Math.min(4, c[3]))]);
    }
    return out;
}
export function summedHoles(all) {
    const sum = new Map();
    for (const holes of all) for (const [x, z, y, n] of holes) { const k = x + ',' + z + ',' + y; sum.set(k, (sum.get(k) ?? 0) + n); }
    return sum;
}
export function changedHoles(mine, [x, z, y], by) {
    const had = mine.find(c => c[0] === x && c[1] === z && c[2] === y);
    return [...mine.filter(c => c !== had), [x, z, y, Math.max(-4, Math.min(4, (had?.[3] ?? 0) + by))]];
}
// Why a block under the ground cannot be taken out (by: -1) or put back (by: 1) — or null: it can. world as for
// whyNotLand, and holes: one's own.
export function whyNotHole([x, z, y], by, world) {
    const cx = x + 0.5, cz = z + 0.5, ix = x - LAND.x0, iz = z - LAND.z0, spots = [[cx, cz], [x, z], [x + 1, z], [x + 1, z + 1], [x, z + 1]];
    if (!world.land.inWorld(ix, iz)) return 'That is past the edge of the world.';
    if (world.from && (Math.hypot(cx - world.from[0], cz - world.from[2]) > LAND.reach || Math.abs(y + 0.5 - (world.from[1] + 1)) > 3.2)) return 'Too far: dig where you stand.';
    if (y < world.land.floorAt(ix, iz)) return 'Bedrock. Nothing goes deeper than this.';
    { const why = elsewhere(cx, cz, world); if (why) return why; }
    if (by < 0 && !world.land.solidAt(ix, iz, y)) return 'Nothing there to dig.';
    if (by > 0 && !world.land.takenAt(ix, iz, y)) return 'Nothing there to fill.';
    if (by < 0 && world.tools) {
        const rock = world.land.stuffAt(ix, iz, y) !== 'soil';
        if (rock && !world.tools.includes('pickaxe')) return 'Rock. That wants a pickaxe — Juno makes them.';
        if (!rock && !world.tools.includes('spade')) return 'Earth. That wants a shovel.';
    }
    if (by > 0 && world.from && Math.floor(world.from[0]) === x && Math.floor(world.from[2]) === z && y >= Math.floor(world.from[1] - 0.01) - 1 && y < world.from[1] + 2) return 'Not where you stand.';
    if ((world.holes ?? []).length >= LAND.holes && !(world.holes ?? []).some(c => c[0] === x && c[1] === z && c[2] === y)) return `You have dug ${LAND.holes} blocks out from under the ground. That is enough of that.`;
    if (spots.some(([px, pz]) => world.net.zoneAt(px, pz)?.kind === 'water')) return 'Not under the water.';
    for (const plot of world.plots) if (spots.some(([px, pz]) => inside(plot.outline, px, pz))) return 'Not under a plot: the houses stand on it.';
    for (const l of world.landmarks ?? []) if (toOutline(l.outline, cx, cz) < 1.5) return 'Not under that.';
    return null;
}

const LANE = 4.5, GATE = 3, DOOR = 3.5, KEEP = 3.2, PIECE = 1.3, TREE = 1.3;
// Out past the village's own land: not inside another village, nor on the paths between them, nor in the water
// (world.settled(x, z): how far from them, metres — eco.js settledFar; world.wet(x, z): water there).
function elsewhere(cx, cz, world) {
    if (cx >= LAND.x0 && cx < LAND.x0 + LAND.wide && cz >= LAND.z0 && cz < LAND.z0 + LAND.deep) return null;
    if (world.wet?.(cx, cz)) return 'Not in the water.';
    if (world.settled && world.settled(cx, cz) < 4) return world.isle ? 'Not here. A small sign: “Please leave the island as you found it.”' : 'Not there: that is another village’s, or the way between.';
    return null;
}
// Why the ground at a cell cannot be raised (by: 1) or dug (by: -1) — or null: it can.
//   world: { land, net, plots, lane, landmarks, keep: [[x, z]…], pieces: what was put down (placing.js), trees: [[x, z]…], rocks: the boulders (boulders.js),
//            from: [x, y, z] where one stands, mine: one's own part, tools?: what one carries (thing ids) — earth
//            wants a spade and rock a pickaxe (left out: not asked) }
export function whyNotLand([x, z], by, world) {
    const cx = x + 0.5, cz = z + 0.5, h = world.land.heightAt(cx, cz), spots = [[cx, cz], [x, z], [x + 1, z], [x + 1, z + 1], [x, z + 1]];
    const ix = x - LAND.x0, iz = z - LAND.z0;
    if (!world.land.inWorld(ix, iz)) return 'That is past the edge of the world.';
    if (world.from && Math.hypot(cx - world.from[0], cz - world.from[2]) > LAND.reach) return 'Too far: dig where you stand.';
    if (by < 0 && h <= world.land.floorAt(ix, iz)) return 'Bedrock. Nothing goes deeper than this.';
    { const why = elsewhere(cx, cz, world); if (why) return why; }
    if (by < 0 && world.tools) {
        const rock = world.land.stuffAt(x - LAND.x0, z - LAND.z0, h - 1) !== 'soil';
        if (rock && !world.tools.includes('pickaxe')) return 'Rock. That wants a pickaxe — Juno makes them.';
        if (!rock && !world.tools.includes('spade')) return 'Earth. That wants a shovel.';
    }
    if (by > 0 && h >= world.land.ceilAt(ix, iz)) return 'No higher than this.';
    if (by > 0 && world.from && Math.floor(world.from[0]) === x && Math.floor(world.from[2]) === z) return 'Not under your own feet.';
    if (world.mine.filter(c => c[2]).length >= LAND.most && !world.mine.some(c => c[0] === x && c[1] === z && c[2])) return `You have reshaped ${LAND.most} places: put some back first.`;
    if (spots.some(([px, pz]) => world.net.zoneAt(px, pz)?.kind === 'water')) return 'Not in the water.';
    for (const plot of world.plots) {
        if (spots.some(([px, pz]) => inside(plot.outline, px, pz))) return 'Not on a plot: the yards stay level.';
        if (plot.gate && Math.hypot(cx - plot.gate[0], cz - plot.gate[1]) < GATE) return 'Not across a gate.';
    }
    for (let i = 0; i + 1 < world.lane.length; i++) if (toLine(cx, cz, world.lane[i], world.lane[i + 1]) < LANE) return 'Not on the lane.';
    for (const l of world.landmarks ?? []) if (toOutline(l.outline, cx, cz) < 1.5 || Math.hypot(cx - l.door[0], cz - l.door[1]) < DOOR) return 'Not on its doorstep.';
    if ((world.keep ?? []).some(k => Math.hypot(cx - k[0], cz - k[1]) < KEEP)) return 'Leave that be: people gather there.';
    if ((world.pieces ?? []).some(p => Math.hypot(cx - p[1], cz - p[2]) < PIECE)) return 'Something stands there: take it up first.';
    if ((world.trees ?? []).some(t => Math.hypot(cx - t[0], cz - t[1]) < TREE)) return 'A tree has its roots there.';
    if ((world.rocks ?? []).some(b => Math.hypot(cx - b.at[0], cz - b.at[2]) < b.r + 0.8)) return 'A boulder sits there. It is not going anywhere.';
    return null;
}
