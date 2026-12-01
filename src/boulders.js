// Boulders: the big stones of the country — a field of them where the hillside broke up long ago, and now and then one
// alone in the open, bigger than a cart, left where the ice once dropped it. Each is its own: a lump of rock split
// along a few flat faces, sat down into the ground, mossed on top where it is damp, lichen on its sides.
// Worked out from the place alone (seeded), like the trees: nothing of it is kept or sent.
//
//   BOULDER                                 the numbers
//   bouldersOf({ groundAt, woodAt, wetAt, trees, keep, free, near, far })
//        → [{ id, at: [x, y, z], r, high, shape }]  — at: where its middle stands on the ground; r: how far it
//          reaches out round that (m); high: how far it stands up out of the ground; shape: its points and faces
//          (local to `at`), and the colour of each face
//        groundAt(x, z) the ground; woodAt / wetAt(x, z) 0…1 (eco.js); trees: [[x, z]…] trunks to keep clear of;
//        keep: [{ at: [x, z], r }] places to leave bare; free(x, z, r) → false where none may lie (the villages, the
//        ways, the water, a dug place); near: [x0, z0, x1, z1] where the fields of them are (as far as one walks
//        among them); far: [x0, z0, x1, z1] how far the lone big ones go (the whole country)
//   seat(b, groundAt)                       sat down again on the ground as it now is (the land dug or blown away under it)
//   boulderSolids(list)                     what of them is in the way of someone walking (core/solids.js shapes)
//   boulderMeshes(list, tile)               drawn: one Mesh (core/mesh.js) a tile of the country, [{ key, mesh }]
//   underBoulder(list, x, z, pad)           the boulder a place is under, or null
import { Mesh } from './core/mesh.js';
import { ball, rng, shade, mix } from './models/kit.js';

export const BOULDER = {
    every: 4.5,        // a place looked at for one every so many metres, where the fields of them are
    lone: 38,          // and for a lone big one, every so many metres, all over the country
    sink: [0.12, 0.3], // how much of it is under the ground, of its height
    small: 2.3,        // under this, a boulder is drawn plainer (and past `plain` m from the land's middle, every one)
    plain: 420,
};

// The rock of each (by a hash): granite grey, warm, dark, rust-stained, pale.
const ROCK = [0x8c8a84, 0x9a9183, 0x73716c, 0x8f7d6f, 0xa5a198];
const MOSS = [0x5d7a38, 0x6e8a44, 0x56703a], LICHEN = [0xc4c1a2, 0xcfc28a, 0xb6b8a6], STREAK = 0x54524e;

const hash = (x, z, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (t) => t * t * (3 - 2 * t);
function noise(x, z, cell, s) {
    const fx = x / cell, fz = z / cell, ix = Math.floor(fx), iz = Math.floor(fz), u = smooth(fx - ix), v = smooth(fz - iz);
    const a = hash(ix, iz, s), b = hash(ix + 1, iz, s), c = hash(ix, iz + 1, s), d = hash(ix + 1, iz + 1, s);
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
}
const ramp = (a, b, v) => smooth(Math.max(0, Math.min(1, (v - a) / (b - a))));
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// One boulder's shape, about its middle on the ground: [w, h, d] across, up, deep (m); turned by yaw, leaning a little.
//   → { pts: [[x, y, z]…], faces: [[a, b, c]…], colors: [hex…] } — y 0 is the ground; under it, what is buried
export function shapeOf(seed, [w, h, d], { mossy = 0.4, detail = 2 } = {}) {
    const r = rng(seed), [unit, faces] = ball(detail);
    // lumps: a few broad swellings, so it is no ball
    const lumps = Array.from({ length: 3 }, () => [norm([r() - 0.5, r() - 0.5, r() - 0.5]), 0.1 + r() * 0.14]);
    // splits: the flat faces it broke along — mostly its sides and its shoulders, now and then its top
    const cuts = Array.from({ length: 4 + Math.floor(r() * 5) }, () => { const a = r() * Math.PI * 2, up = -0.15 + r() * 0.95; return [norm([Math.cos(a), up, Math.sin(a)]), 0.52 + r() * 0.26]; });
    const sink = 0.12 + r() * 0.18, yaw = r() * Math.PI * 2, lean = [(r() - 0.5) * 0.24, (r() - 0.5) * 0.24];
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(lean[0]), sp = Math.sin(lean[0]), cr = Math.cos(lean[1]), sr = Math.sin(lean[1]);
    const pts = unit.map((p) => {
        let out = 1 + (r() - 0.5) * 0.05;
        for (const [dir, amp] of lumps) out += (p[0] * dir[0] + p[1] * dir[1] + p[2] * dir[2]) * amp;
        let q = [p[0] * out, p[1] * out, p[2] * out];
        for (const [n, far] of cuts) { const s = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]; if (s > far) q = [q[0] - n[0] * (s - far), q[1] - n[1] * (s - far), q[2] - n[2] * (s - far)]; }
        if (q[1] < -0.55) q[1] = -0.55 + (q[1] + 0.55) * 0.2;   // (flatter underneath: it has settled)
        // its size, leaning, turned — and sat down: its underside so far into the ground
        let x = q[0] * w / 2, y = (q[1] + 0.55) * h / 1.55, z = q[2] * d / 2;
        y -= h * sink;
        [y, z] = [y * cp - z * sp, y * sp + z * cp];
        [x, y] = [x * cr - y * sr, x * sr + y * cr];
        return [x * cy + z * sy, y, -x * sy + z * cy];
    });
    const rock = ROCK[Math.floor(r() * ROCK.length)], moss = MOSS[Math.floor(r() * MOSS.length)], lichen = LICHEN[Math.floor(r() * LICHEN.length)];
    // where on it the moss and the lichen are: in patches over it (a few broad waves round it), not face by face
    const waves = () => Array.from({ length: 3 }, () => [norm([r() - 0.5, r() - 0.5, r() - 0.5]), 2.5 + r() * 3, r() * 6.3]);
    const field = (ws, d) => 0.5 + ws.reduce((s, [k, f, ph]) => s + Math.sin((d[0] * k[0] + d[1] * k[1] + d[2] * k[2]) * f + ph), 0) / 6;
    const mossWaves = waves(), lichenWaves = waves(), streakWaves = waves();
    const top = Math.max(...pts.map(p => p[1])), mid = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length], [0, 0, 0]);
    const colors = faces.map(([a, b, c]) => {
        const A = pts[a], B = pts[b], C = pts[c], e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
        let n = norm([e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]);
        const y = (A[1] + B[1] + C[1]) / 3, m = [(A[0] + B[0] + C[0]) / 3 - mid[0], y - mid[1], (A[2] + B[2] + C[2]) / 3 - mid[2]];
        if (m[0] * n[0] + m[1] * n[1] + m[2] * n[2] < 0) n = n.map(v => -v);   // (looking out of it)
        const up = n[1], dir = norm(m), mf = field(mossWaves, dir), lf = field(lichenWaves, dir), sf = field(streakWaves, dir);
        let col = shade(rock, 0.84 + 0.18 * up + (r() - 0.5) * 0.04);
        if (up > 0.3 && mf < mossy * 0.85 + (up - 0.3) * 0.45) col = mix(col, moss, Math.min(0.85, 0.5 + (up - 0.3) * 0.5));   // moss where the rain sits
        else if (up > -0.2 && up < 0.7 && lf > 0.8) col = mix(col, lichen, 0.5);                                              // lichen on its sides
        else if (up < 0.4 && up > -0.3 && y > top * 0.25 && sf > 0.78) col = mix(col, STREAK, 0.35);                       // where the rain runs down
        if (y < 0.25) col = shade(col, 0.82);                                                                  // darker at the ground
        return col;
    });
    return { pts, faces, colors };
}

// How far a shape reaches each of eight ways out, between two heights (null: none of it there).
const WAYS = Array.from({ length: 8 }, (_, i) => [Math.cos((i / 8) * Math.PI * 2), Math.sin((i / 8) * Math.PI * 2)]);
function reachOf(pts, y0, y1) {
    const out = WAYS.map(() => 0);
    let any = false;
    for (const p of pts) {
        if (p[1] < y0 || p[1] > y1) continue;
        any = true;
        WAYS.forEach(([dx, dz], i) => { const s = p[0] * dx + p[2] * dz; if (s > out[i]) out[i] = s; });
    }
    return any ? out : null;
}

export function bouldersOf({ groundAt, woodAt = () => 0, wetAt = () => 0, trees = [], keep = [], free = () => true, near, far }) {
    const out = [], grid = new Map(), G = 12, cellKey = (x, z) => `${Math.floor(x / G)},${Math.floor(z / G)}`;
    const trunks = new Map();
    for (const t of trees) { const k = cellKey(t[0], t[1]); if (!trunks.has(k)) trunks.set(k, []); trunks.get(k).push(t); }
    const around = (map, x, z, fn) => { const i = Math.floor(x / G), j = Math.floor(z / G); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const v of map.get(`${i + a},${j + b}`) ?? []) if (fn(v)) return true; return false; };
    const steep = (x, z) => Math.hypot(groundAt(x + 1.5, z) - groundAt(x - 1.5, z), groundAt(x, z + 1.5) - groundAt(x, z - 1.5)) / 3;
    const tryOne = (x, z, size, seed) => {
        const r = Math.max(size[0], size[2]) / 2;
        if (keep.some(k => Math.hypot(x - k.at[0], z - k.at[1]) < k.r + r)) return;
        if (around(trunks, x, z, t => Math.hypot(t[0] - x, t[1] - z) < r * 0.85 + 0.7)) return;
        if (around(grid, x, z, b => Math.hypot(b.at[0] - x, b.at[2] - z) < (b.r + r) * 0.72)) return;   // (they may lean on each other, not stand in each other)
        if (!free(x, z, r)) return;
        const wood = woodAt(x, z), wet = wetAt(x, z);
        const shape = shapeOf(seed, size, { mossy: 0.18 + 0.5 * Math.max(wood, wet), detail: Math.max(...size) < BOULDER.small || Math.hypot(x, z) > BOULDER.plain ? 1 : 2 });
        const b = { id: 'b' + out.length, at: [x, 0, z], r: 0, high: 0, shape };
        const reach = reachOf(shape.pts, 0.05, Infinity);
        b.r = reach ? Math.max(...reach) : r;
        seat(b, groundAt);
        out.push(b);
        const k = cellKey(x, z);
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k).push(b);
    };
    // The lone big ones first (they take their room), all over the country, in the open more than in the woods.
    if (far) {
        const every = BOULDER.lone;
        for (let j = Math.floor(far[1] / every); j < Math.ceil(far[3] / every); j++) for (let i = Math.floor(far[0] / every); i < Math.ceil(far[2] / every); i++) {
            const seed = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ 4111) >>> 0;
            const x = (i + 0.15 + 0.7 * hash(seed, 1, 5)) * every, z = (j + 0.15 + 0.7 * hash(seed, 2, 5)) * every;
            if (x < far[0] || x >= far[2] || z < far[1] || z >= far[3]) continue;
            if (hash(seed, 3, 5) > 0.17 * (1 - 0.6 * woodAt(x, z)) * (1 - wetAt(x, z))) continue;
            const u = hash(seed, 4, 5), giant = u > 0.9, s = giant ? 6.5 + 18 * (u - 0.9) : 2.6 + 4 * u * u;   // (one in ten of them a giant, a house high)
            tryOne(x, z, [s * (0.9 + 0.4 * hash(seed, 5, 5)), s * ((giant ? 0.75 : 0.55) + 0.3 * hash(seed, 6, 5)), s * (0.8 + 0.4 * hash(seed, 7, 5))], seed);
        }
    }
    // Then the fields of them: where the old rock is near the surface (a broad lie of it), thicker on a hillside.
    if (near) {
        const every = BOULDER.every;
        for (let j = Math.floor(near[1] / every); j < Math.ceil(near[3] / every); j++) for (let i = Math.floor(near[0] / every); i < Math.ceil(near[2] / every); i++) {
            const seed = (Math.imul(i, 83492791) ^ Math.imul(j, 2654435761) ^ 7177) >>> 0;
            const x = (i + 0.1 + 0.8 * hash(seed, 1, 7)) * every, z = (j + 0.1 + 0.8 * hash(seed, 2, 7)) * every;
            if (x < near[0] || x >= near[2] || z < near[1] || z >= near[3]) continue;
            const rocky = noise(x, z, 95, 31) * 0.7 + noise(x, z, 28, 37) * 0.3, field = ramp(0.56, 0.78, rocky);
            const chance = field * 0.22 + ramp(0.2, 0.7, steep(x, z)) * 0.06 + 0.003;
            if (hash(seed, 3, 7) > chance * (1 - wetAt(x, z))) continue;
            const u = hash(seed, 4, 7), s = 0.55 + (0.9 + 2.4 * field) * u * u * u + 1.1 * u;
            tryOne(x, z, [s * (0.85 + 0.4 * hash(seed, 5, 7)), s * (0.5 + 0.4 * hash(seed, 6, 7)), s * (0.85 + 0.4 * hash(seed, 7, 7))], seed);
        }
    }
    return out;
}

// Sat on the ground as it is under it: as low as the ground goes round its foot, so none of it floats.
export function seat(b, groundAt) {
    const [x, , z] = b.at, r = b.r * 0.6;
    let low = groundAt(x, z);
    for (const [dx, dz] of WAYS) low = Math.min(low, groundAt(x + dx * r, z + dz * r));
    b.at[1] = low;
    b.high = Math.max(...b.shape.pts.map(p => p[1]));
    return b;
}

// In the way: in tiers, so that what one stands on is near the rock itself — a small one is one step, a big one
// is three, narrowing to its top.
export function boulderSolids(list) {
    const out = [];
    for (const b of list) {
        const tiers = b.high < 1.2 ? [[0, 1]] : [[0, 0.45], [0.45, 0.75], [0.75, 1]];
        let base = b.at[1] - 0.6;
        for (const [f0, f1] of tiers) {
            const y0 = b.high * f0, y1 = b.high * f1, reach = reachOf(b.shape.pts, y0 - 0.05, y1 + 0.05);
            if (!reach) continue;
            const outline = WAYS.map(([dx, dz], i) => [b.at[0] + dx * reach[i] * 0.94, b.at[2] + dz * reach[i] * 0.94]);
            const xs = outline.map(p => p[0]), zs = outline.map(p => p[1]);
            out.push({ outline, base, top: b.at[1] + y1, box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], boulder: b.id });
            base = b.at[1] + y1;
        }
    }
    return out;
}

// Drawn a tile of the country at a time (so what is behind one is not drawn), each tile one mesh.
export function boulderMeshes(list, tile = 160) {
    const tiles = new Map();
    for (const b of list) {
        const key = `${Math.floor(b.at[0] / tile)},${Math.floor(b.at[2] / tile)}`;
        if (!tiles.has(key)) tiles.set(key, new Mesh());
        const m = tiles.get(key), { pts, faces, colors } = b.shape, [x, y, z] = b.at;
        faces.forEach(([p, q, s], i) => {
            const P = pts[p], Q = pts[q], S = pts[s];
            if (P[1] < -0.3 && Q[1] < -0.3 && S[1] < -0.3) return;   // (deep under the ground: never seen)
            m.tri([P[0] + x, P[1] + y, P[2] + z], [Q[0] + x, Q[1] + y, Q[2] + z], [S[0] + x, S[1] + y, S[2] + z], colors[i]);
        });
    }
    return [...tiles].map(([key, mesh]) => ({ key, mesh }));
}

export const underBoulder = (list, x, z, pad = 0) => list.find(b => Math.hypot(b.at[0] - x, b.at[2] - z) < b.r + pad) ?? null;
