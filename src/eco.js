// The land as it is of itself, the whole of it: the valley the village stands in (terrain.js — dug and piled by
// whoever likes) and the country round it as far as one can see — hills that begin where the land ends and rise to
// mountains, with a way left open towards Orrery — and what grows on all of it: where the ground is damp, where it
// is dry and bare, where there are woods and where meadows, and so where each tree stands and what kind it is.
// Rules and numbers only: nothing here knows about the screen (wildland.js draws the country, trees.js the trees,
// grass.js the grass, lush.js what grows low).
//
// The same for everyone and every time: it is worked out from the place alone (seeded noise), so nothing of it is
// kept or sent. Only the land in the middle is ever changed by anyone.
//
//   WILD                      how far the country goes: { x0, z0, x1, z1 }
//   RINGS                     the country is drawn in rings round the land, coarser further out: [{ cell, by }] — a
//                             ring's cells are `cell` metres a side and it reaches `by` metres past the land (the
//                             last to the edge of WILD). One can walk in the first, as far as WALK past the land.
//   wildHeight(x, z)          how high the country is at a place, metres (0 on the land itself and at its edge)
//   ringOf(x, z)              which ring a place is in: 0, 1, 2 — or -1 on the land, -2 past the edge of everything
//   cellTop(x, z)             the top of the cell of the country a place is in (a whole number): what is drawn and walked on
//   ecoOf({ land, world, keep, monoliths })
//        → { groundAt(x, z), wetAt(x, z), dryAt(x, z), woodAt(x, z), trees: { land: [...], wild: [...] }, shrubs: [...] }
//          world: what the village is (plots, lane, landmarks, pond, flat) — as terrain.js fromVillage takes it;
//          keep: [{ at: [x, z], r }] — places no tree stands in (the crater, the crags, the Lantern's hilltop, …)
//          trees: { pos, height, radius, seed, turn, kind } each, as trees.js plants them — land: those on the
//          land itself (they cast shadows, and the ground is not dug from under them); wild: those of the country;
//          shrubs: { pos, size, seed } each — at the edges of the woods, under them, by the water (lush.js draws them)
import { cornerOf, onQuad } from './slope.js';
import { LAND, fromVillage } from './terrain.js';
import { LANTERN, POND, settled } from './village.js';
import { carved, shoreFar } from './water.js';
import { ISLE } from './place.js';
import { CHERRIES, LANDS, freshFar, heightOf, landAt, skinOf, trailFar, woodOf } from './isle/isle.js';

export const WILD = ISLE ? { x0: -1690, z0: -2300, x1: 1690, z1: 2300 } : { x0: -1150, z0: -1100, x1: 1150, z1: 1100 };   // (its edges, and the rings', on whole cells of every ring: see RINGS)
export const RINGS = [{ cell: 2, by: 100 }, { cell: 5, by: 360 }, { cell: 20, by: Infinity }];
export const WALK = 96;

const L = { x0: LAND.x0, z0: LAND.z0, x1: LAND.x0 + LAND.wide, z1: LAND.z0 + LAND.deep };
const hash = (x, z, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (t) => t * t * (3 - 2 * t);
export const ramp = (a, b, v) => smooth(Math.max(0, Math.min(1, (v - a) / (b - a))));
function noise(x, z, cell, s) {
    const fx = x / cell, fz = z / cell, ix = Math.floor(fx), iz = Math.floor(fz), u = smooth(fx - ix), v = smooth(fz - iz);
    const a = hash(ix, iz, s), b = hash(ix + 1, iz, s), c = hash(ix, iz + 1, s), d = hash(ix + 1, iz + 1, s);
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
}
// How far a place is past the edge of the land (0 on it).
export const pastLand = (x, z) => Math.hypot(Math.max(L.x0 - x, 0, x - L.x1), Math.max(L.z0 - z, 0, z - L.z1));
// How far a place is from the villages and the paths between them (0 within a wall), metres — up to SETTLED_FAR:
// worked out once on a grid laid over the whole country, and read off it.
const SETTLED_FAR = 60, STEP = 4;
let settledGrid = null;
function settledMap() {
    const w = Math.ceil((WILD.x1 - WILD.x0) / STEP) + 1, h = Math.ceil((WILD.z1 - WILD.z0) / STEP) + 1, grid = new Float32Array(w * h).fill(SETTLED_FAR), { villages, paths } = settled();
    const near = (x0, z0, x1, z1, fn) => {
        for (let j = Math.max(0, Math.floor((z0 - SETTLED_FAR - WILD.z0) / STEP)); j <= Math.min(h - 1, Math.ceil((z1 + SETTLED_FAR - WILD.z0) / STEP)); j++)
            for (let i = Math.max(0, Math.floor((x0 - SETTLED_FAR - WILD.x0) / STEP)); i <= Math.min(w - 1, Math.ceil((x1 + SETTLED_FAR - WILD.x0) / STEP)); i++) { const k = j * w + i, d = fn(WILD.x0 + i * STEP, WILD.z0 + j * STEP); if (d < grid[k]) grid[k] = Math.max(0, d); }
    };
    const toLine = (x, z, a, b) => { const ex = b[0] - a[0], ez = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(x - a[0] - ex * u, z - a[1] - ez * u); };
    const inside = (o, x, z) => { let is = false; for (let p = 0, q = o.length - 1; p < o.length; q = p++) { const a = o[p], c = o[q]; if ((a[1] > z) !== (c[1] > z) && x < a[0] + ((z - a[1]) / (c[1] - a[1])) * (c[0] - a[0])) is = !is; } return is; };
    for (const v of villages) {
        const o = v.wall.outline, xs = o.map(p => p[0]), zs = o.map(p => p[1]);
        near(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), (x, z) => (inside(o, x, z) ? 0 : o.reduce((m, a, i) => Math.min(m, toLine(x, z, a, o[(i + 1) % o.length])), Infinity)));
    }
    for (const line of paths) for (let i = 0; i + 1 < line.length; i++) {
        const a = line[i], b = line[i + 1];
        near(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), (x, z) => toLine(x, z, a, b) - 2.5);
    }
    return { grid, w, h };
}
export function settledFar(x, z) {
    if (ISLE) return (landAt(x, z)?.id ?? 'home') === 'home' ? SETTLED_FAR : 0;   // (nobody's village there; the other islands are as they are: nobody digs or builds on them)
    settledGrid ??= settledMap();
    const { grid, w, h } = settledGrid, fx = (x - WILD.x0) / STEP, fz = (z - WILD.z0) / STEP, i = Math.floor(fx), j = Math.floor(fz);
    if (i < 0 || j < 0 || i >= w - 1 || j >= h - 1) return SETTLED_FAR;
    const u = fx - i, v = fz - j, k = j * w + i;
    return (grid[k] * (1 - u) + grid[k + 1] * u) * (1 - v) + (grid[k + w] * (1 - u) + grid[k + w + 1] * u) * v;
}
// Which way Orrery lies (far.js puts it beyond the Lantern): the country is kept low that way, so it is seen.
const ORRERY = Math.atan2(LANTERN.at[1], LANTERN.at[0]);

export function wildHeight(x, z) {
    if (ISLE) return heightOf(x, z);   // (the sea all round — and the other islands in it: isle/lands.js)
    const d = pastLand(x, z);
    if (d <= 0) return 0;
    const turn = Math.atan2(z, x) - ORRERY, off = Math.atan2(Math.sin(turn), Math.cos(turn)), open = 1 - 0.88 * Math.exp(-((off / 0.34) ** 2)) * ramp(60, 260, d);
    const hills = Math.max(0, 0.62 * noise(x, z, 64, 21) + 0.38 * noise(x, z, 23, 22) - 0.3) / 0.7 * 17 * ramp(0, 70, d);   // low hills, from the edge of the land on
    const ridge = Math.max(0, 0.7 * noise(x, z, 290, 23) + 0.3 * noise(x, z, 105, 24) - 0.32) / 0.68;
    const mountains = ridge ** 1.35 * 125 * ramp(100, 620, d);                                                               // and further off, mountains
    return carved((hills + mountains) * open * ramp(6, 44, settledFar(x, z)), x, z);   // (level round the villages and along the paths — and cut to the waters: water.js)
}
export function ringOf(x, z) {
    if (x < WILD.x0 || x >= WILD.x1 || z < WILD.z0 || z >= WILD.z1) return -2;
    if (x >= L.x0 && x < L.x1 && z >= L.z0 && z < L.z1) return -1;
    for (let k = 0; k < RINGS.length; k++) if (x >= L.x0 - RINGS[k].by && x < L.x1 + RINGS[k].by && z >= L.z0 - RINGS[k].by && z < L.z1 + RINGS[k].by) return k;
    return RINGS.length - 1;
}
// The cell of a ring a place is in, by its lowest corner, and the top of it.
export const cellOf = (x, z, cell) => [Math.floor((x - L.x0) / cell) * cell + L.x0, Math.floor((z - L.z0) / cell) * cell + L.z0];
const tops = new Map();   // (worked out once each: the ground is asked for many times a moment)
export const topOfCell = (cx, cz, cell) => { const key = ((cx + 4000) * 8192 + (cz + 4000)) * 32 + cell; let h = tops.get(key); if (h === undefined) tops.set(key, h = Math.round(wildHeight(cx + cell / 2, cz + cell / 2))); return h; };
// The country runs from block to block in slopes as the land does (slope.js): a corner where the four blocks round
// it differ by no more than WILD_SOFT times their width is at their mean; a steeper one is left square — a cliff.
//   wildCorner(k, x, z)    the corner at a place, of ring k's blocks → [y, nx, ny, nz] | null
//   wildSurface(x, z)      → how high the ground is there
export const WILD_SOFT = 1.5;
export function wildCorner(k, x, z) { const c = RINGS[k].cell; return cornerOf(topOfCell(x - c, z - c, c), topOfCell(x, z - c, c), topOfCell(x - c, z, c), topOfCell(x, z, c), c, WILD_SOFT * c); }
export function wildSurface(x, z) {
    const k = ringOf(x, z);
    if (k < 0) return 0;
    const { cell } = RINGS[k], [cx, cz] = cellOf(x, z, cell), h = topOfCell(cx, cz, cell), y = (c) => (c ? c[0] : h);
    return onQuad([y(wildCorner(k, cx, cz)), y(wildCorner(k, cx + cell, cz)), y(wildCorner(k, cx, cz + cell)), y(wildCorner(k, cx + cell, cz + cell))], (x - cx) / cell, (z - cz) / cell);
}
export function cellTop(x, z) {
    const k = ringOf(x, z);
    if (k < 0) return 0;
    const { cell } = RINGS[k], [cx, cz] = cellOf(x, z, cell);
    return topOfCell(cx, cz, cell);
}

// What grows: each of these 0…1 at a place.
//   wet   — by the pond, and in the hollows of the country
//   dry   — on the tops of hills and the open shoulders of mountains: the grass thin and straw-coloured
//   wood  — woods: big patches of them, with meadows between, kept back from the village and thinning to nothing high up
export function ecoOf({ land, world = {}, keep = [], monoliths = [] }) {
    const groundAt = (x, z) => (ringOf(x, z) === -1 || land.has?.(x, z) ? land.surfaceAt(x, z) : wildSurface(x, z));   // (the ground one stands on: sloped between its blocks — the blocks wherever the world has been made a piece, terrain.js)
    const pondFar = (x, z) => (Math.hypot((x - POND.at[0]) / POND.rx, (z - POND.at[1]) / POND.rz) - 1) * Math.min(POND.rx, POND.rz);
    const wetAt = (x, z) => {
        const byPond = Math.exp(-Math.max(0, pondFar(x, z)) / 18);
        const h = ringOf(x, z) === -1 ? land.baseAt(x, z) : wildHeight(x, z), hollow = ramp(0.58, 0.8, noise(x, z, 85, 41)) * (1 - ramp(4, 14, h));
        return Math.min(1, byPond + hollow * 0.8 + 0.9 * Math.exp(-Math.max(0, shoreFar(x, z)) / 12));   // (and along the river and the lakes)
    };
    const dryAt = (x, z) => {
        const h = ringOf(x, z) === -1 ? land.baseAt(x, z) : wildHeight(x, z);
        return Math.min(1, ramp(5, 12, h) * 0.7 + ramp(28, 70, h) * 0.6 + ramp(0.62, 0.84, noise(x, z, 57, 43)) * 0.35) * (1 - wetAt(x, z) * 0.8);
    };
    const villageFar = (x, z) => (ringOf(x, z) === -1 ? fromVillage(x, z, built) : 60 + pastLand(x, z));   // (from what people built and use: the pond is not kept clear of trees — only its water)
    const built = { ...world, pond: null };
    const woodAt = (x, z) => {
        const n = 0.65 * noise(x, z, 140, 31) + 0.35 * noise(x, z, 46, 32), h = ringOf(x, z) === -1 ? land.baseAt(x, z) : wildHeight(x, z);
        return Math.min(1, ramp(0.38, 0.6, n) + wetAt(x, z) * 0.35) * ramp(5, 26, villageFar(x, z)) * ramp(6, 30, settledFar(x, z)) * (1 - ramp(55, 95, h));
    };

    if (ISLE) return isleGrowth({ land, world, keep, groundAt });
    // The trees: one tried in each square of a grid laid over the place (finer on the land, coarser far out), kept
    // where the woods are thick enough for it — and now and then one alone in a meadow.
    const trees = { land: [], wild: [] };
    const kindAt = (x, z, s) => {
        const wet = wetAt(x, z), r = hash(s, 7, 61);
        if (wet > 0.5) return r < 0.75 ? 'birch' : 'oak';                 // birches stand where it is damp
        const far = villageFar(x, z);
        if (far > 8 && far < 34 && noise(x, z, 38, 51) > 0.74) return 'cherry';   // and near the village a few cherries together
        return r < 0.44 ? 'oak' : r < 0.78 ? 'garden' : 'birch';
    };
    const tryAt = (x, z, every, seed, list, onLand) => {
        const wood = woodAt(x, z), alone = 0.06 * ramp(8, 24, villageFar(x, z)) * ramp(8, 24, settledFar(x, z));
        if (hash(seed, 3, 71) > wood * 0.92 + alone) return;
        if (settledFar(x, z) < 5 || shoreFar(x, z) < 2.5) return;   // (not on a wall or a path, nor inside a village: its trees are its gardens' — nor in the water)
        if (onLand) {
            if (fromVillage(x, z, world) < 7) return;                                                  // not on a plot, the lane, a path, a spot
            if (keep.some(k => Math.hypot(x - k.at[0], z - k.at[1]) < k.r)) return;
            if (monoliths.some(m => Math.hypot(x - m[0], z - m[1]) < 7)) return;
            if (land.heightAt(x, z) !== land.baseAt(x, z)) return;                                     // (somebody has dug or built there)
        } else if (pastLand(x, z) < 3) return;   // (not right at the edge, where the land meets the country)
        const kind = kindAt(x, z, seed), deep = wood > 0.7 ? 1 : 0, s = hash(seed, 5, 73);
        const height = kind === 'cherry' ? 5 + s * 2.5 : (deep ? 8 : 6) + s * (deep ? 6 : 5), radius = kind === 'cherry' ? 3 + s : 2.2 + s * 1.8 + (deep ? 0 : 0.6);
        list.push({ pos: [x, groundAt(x, z), z], height, radius, seed: Math.floor(hash(seed, 9, 79) * 65535), turn: hash(seed, 11, 83) * 360, kind });
    };
    const strew = (x0, z0, x1, z1, every, salt, list, onLand, skip = null) => {
        for (let j = Math.floor(z0 / every); j < Math.ceil(z1 / every); j++) for (let i = Math.floor(x0 / every); i < Math.ceil(x1 / every); i++) {
            const seed = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ salt) >>> 0;
            const x = (i + 0.12 + 0.76 * hash(seed, 1, salt)) * every, z = (j + 0.12 + 0.76 * hash(seed, 2, salt)) * every;
            if (x < x0 || x >= x1 || z < z0 || z >= z1 || (skip && skip(x, z))) continue;
            tryAt(x, z, every, seed, list, onLand);
        }
    };
    strew(L.x0, L.z0, L.x1, L.z1, 5.5, 101, trees.land, true);
    const inner = (by) => (x, z) => x >= L.x0 - by && x < L.x1 + by && z >= L.z0 - by && z < L.z1 + by;
    strew(L.x0 - RINGS[0].by, L.z0 - RINGS[0].by, L.x1 + RINGS[0].by, L.z1 + RINGS[0].by, 7, 211, trees.wild, false, inner(0));
    strew(L.x0 - RINGS[1].by, L.z0 - RINGS[1].by, L.x1 + RINGS[1].by, L.z1 + RINGS[1].by, 14, 307, trees.wild, false, inner(RINGS[0].by));
    strew(WILD.x0, WILD.z0, WILD.x1, WILD.z1, 30, 401, trees.wild, false, inner(RINGS[1].by));
    // The shrubs: thickest where the woods give way to the meadow, and by the water; a few under the trees, and now
    // and then one alone — on the land and as far out as one can walk. Not on a trunk.
    const shrubs = [], trunks = new Map(), near = (x, z) => `${Math.floor(x / 6)},${Math.floor(z / 6)}`;
    for (const t of [...trees.land, ...trees.wild]) { const k = near(t.pos[0], t.pos[2]); if (!trunks.has(k)) trunks.set(k, []); trunks.get(k).push(t.pos); }
    const onTrunk = (x, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const p of trunks.get(`${Math.floor(x / 6) + a},${Math.floor(z / 6) + b}`) ?? []) if (Math.hypot(p[0] - x, p[2] - z) < 1.3) return true; return false; };
    const every = 3.2, reach = WALK + 10;
    for (let j = Math.floor((L.z0 - reach) / every); j < Math.ceil((L.z1 + reach) / every); j++) for (let i = Math.floor((L.x0 - reach) / every); i < Math.ceil((L.x1 + reach) / every); i++) {
        const seed = (Math.imul(i, 83492791) ^ Math.imul(j, 2654435761) ^ 919) >>> 0;
        const x = (i + 0.1 + 0.8 * hash(seed, 1, 13)) * every, z = (j + 0.1 + 0.8 * hash(seed, 2, 13)) * every, onLand = ringOf(x, z) === -1;
        const wood = woodAt(x, z), wet = wetAt(x, z), edge = 4 * wood * (1 - wood);
        if (hash(seed, 3, 17) > edge * 0.55 + wood * 0.12 + wet * 0.3 + 0.012) continue;
        if (onLand) {
            if (fromVillage(x, z, world) < 2.5 || keep.some(k => Math.hypot(x - k.at[0], z - k.at[1]) < k.r - 2) || monoliths.some(m => Math.hypot(x - m[0], z - m[1]) < 4)) continue;
            if (land.heightAt(x, z) !== land.baseAt(x, z)) continue;
        } else if (pastLand(x, z) > reach) continue;
        if (settledFar(x, z) < 3 || shoreFar(x, z) < 1.2 || onTrunk(x, z)) continue;
        shrubs.push({ pos: [x, groundAt(x, z), z], size: 0.9 + hash(seed, 4, 19) * (0.8 + wood * 0.9 + wet * 0.5), seed: seed & 0xffff });
    }
    return { groundAt, wetAt, dryAt, woodAt, trees, shrubs };
}

// What grows on the home island: the wood on its cape and up the hill as it was drawn (isle.js woodOf), a tree alone
// here and there in the meadows — few, so that there is room for houses —, birches by the streams, and the cherries.
function isleGrowth({ land, world, keep, groundAt }) {
    const wetAt = (x, z) => Math.exp(-Math.max(0, freshFar(x, z)) / 7);
    const dryAt = (x, z) => Math.min(1, ramp(5, 13, land.baseAt(x, z)) * 0.55 + ramp(0.6, 0.84, noise(x, z, 41, 43)) * 0.4) * (1 - wetAt(x, z));
    const woodAt = woodOf, trees = { land: [], wild: [] }, shrubs = [];
    const clear = (x, z, r) => skinOf(x, z) === null && shoreFar(x, z) > r && trailFar(x, z) > r && !keep.some(k => Math.hypot(x - k.at[0], z - k.at[1]) < k.r) && !(world.flat ?? []).some(f => Math.hypot(x - f[0], z - f[1]) < 2 + r);
    const plant = (x, z, kind, seed) => {
        const deep = woodAt(x, z) > 0.6, s = hash(seed, 5, 73), cherry = kind === 'cherry';
        trees.land.push({ pos: [x, groundAt(x, z), z], height: cherry ? 5.2 + s * 2.2 : (deep ? 8 : 6) + s * (deep ? 5 : 4), radius: cherry ? 3.1 + s : 2.3 + s * 1.6, seed: Math.floor(hash(seed, 9, 79) * 65535), turn: hash(seed, 11, 83) * 360, kind });
    };
    CHERRIES.forEach(([x, z], i) => { if (skinOf(x, z) === null) plant(x, z, 'cherry', 9001 + i); });
    const tooNear = (x, z, r) => trees.land.some(t => Math.hypot(t.pos[0] - x, t.pos[2] - z) < r);
    const every = 5, step = 3;
    for (const l of LANDS) {   // (the home island first)
    const L = { x0: l.x0, z0: l.z0, x1: l.x0 + l.wide, z1: l.z0 + l.deep };
    // (Mikko 29.12.2026: "hieman tyhjää ja steriiliä": the other islands have trees where nobody has to see past them — a few
    // together, with a kind of their own on each; the home island is kept open, for houses)
    const out = l.id !== 'home', cold = !!(l.north || l.dark), own = [...l.id].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7), first = cold ? 'birch' : ['oak', 'garden', 'birch', 'cherry'][Math.floor(hash(own, 1, 3) * 4)];
    const copse = (x, z) => (out ? ramp(0.46, 0.66, noise(x, z, 17, 57)) * (cold ? 0.16 : 0.42) : 0);
    for (let j = Math.floor(L.z0 / every); j < L.z1 / every; j++) for (let i = Math.floor(L.x0 / every); i < L.x1 / every; i++) {
        const seed = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ 101) >>> 0, x = (i + 0.1 + 0.8 * hash(seed, 1, 101)) * every, z = (j + 0.1 + 0.8 * hash(seed, 2, 101)) * every;
        if (hash(seed, 3, 71) > woodAt(x, z) * 0.95 + 0.045 + 0.1 * ramp(0.25, 0.6, wetAt(x, z)) + copse(x, z) || !clear(x, z, l.id === 'shade' ? 9 : 3) || tooNear(x, z, 3.2)) continue;   // (the shade: no other shadow near its own)
        const r = hash(seed, 7, 61);
        plant(x, z, wetAt(x, z) > 0.3 ? 'birch' : out && hash(seed, 8, 67) < 0.55 ? first : r < 0.42 ? 'oak' : r < 0.72 ? 'garden' : 'birch', seed);
    }
    for (let j = Math.floor(L.z0 / step); j < L.z1 / step; j++) for (let i = Math.floor(L.x0 / step); i < L.x1 / step; i++) {
        const seed = (Math.imul(i, 83492791) ^ Math.imul(j, 2654435761) ^ 919) >>> 0, x = (i + 0.1 + 0.8 * hash(seed, 1, 13)) * step, z = (j + 0.1 + 0.8 * hash(seed, 2, 13)) * step, wood = woodAt(x, z), wet = wetAt(x, z);
        if (hash(seed, 3, 17) > 4 * wood * (1 - wood) * 0.5 + wood * 0.14 + wet * 0.22 + 0.02 + copse(x, z) * 0.45 || !clear(x, z, 1.3) || tooNear(x, z, 1.3)) continue;
        shrubs.push({ pos: [x, groundAt(x, z), z], size: 0.9 + hash(seed, 4, 19) * (0.7 + wood * 0.8 + wet * 0.4), seed: seed & 0xffff });
    }
    }
    return { groundAt, wetAt, dryAt, woodAt, trees, shrubs };
}

// The broad lie of what grows, as a picture laid over the whole country — for the grass (grass.js): a pixel every
// `step` metres, red how wet it is there, green how dry, blue how thick the woods. → { data (RGBA), w, h, x0, z0, step }
export function ecoMap(eco, step = 5) {
    const w = Math.ceil((WILD.x1 - WILD.x0) / step), h = Math.ceil((WILD.z1 - WILD.z0) / step), data = new Uint8Array(w * h * 4);
    // There is no vegetation to shade on open sea. Keep a one-texel
    // margin for the filtered grass texture and reuse the footprint on the map.
    const coast = ISLE ? new Uint8Array(w * h) : null;
    if (coast) for (const l of LANDS) {
        const left = Math.max(0, Math.floor((l.x0 - WILD.x0) / step) - 1), right = Math.min(w, Math.ceil((l.x0 + l.wide - WILD.x0) / step) + 1);
        const top = Math.max(0, Math.floor((l.z0 - WILD.z0) / step) - 1), bottom = Math.min(h, Math.ceil((l.z0 + l.deep - WILD.z0) / step) + 1);
        for (let j = top; j < bottom; j++) coast.fill(1, j * w + left, j * w + right);
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (coast && !coast[j * w + i]) { data[(j * w + i) * 4 + 3] = 255; continue; }
        const x = WILD.x0 + (i + 0.5) * step, z = WILD.z0 + (j + 0.5) * step, k = (j * w + i) * 4;
        data[k] = Math.round(eco.wetAt(x, z) * 255); data[k + 1] = Math.round(eco.dryAt(x, z) * 255); data[k + 2] = Math.round(eco.woodAt(x, z) * 255); data[k + 3] = 255;
    }
    return { data, w, h, x0: WILD.x0, z0: WILD.z0, step, coast };
}
