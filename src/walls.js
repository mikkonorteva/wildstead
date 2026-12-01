// The walls round the villages (village.js: each wall's outline and its gates), as they are seen and walked into:
// concrete (Mikko 30.11.2026: "betonimuuri"), the precast kind that is set down by a crane a slab at a time — each
// slab an upright on a broad foot, as wide as a lorry could carry, no two set down quite in line, no two poured on
// the same day; two lifting loops on top of each, and along the top of all of them a coil of razor wire. At each gate
// two square pillars, a steel beam across them, and the two leaves of the gate — steel frames sheeted in corrugated
// iron — standing open against the wall (what shuts them, and when, comes with what walks outside: not yet).
//
// Built as src/core builds: a Mesh, the concrete its walls' finish (cast: the boards of the formwork pressed into it),
// drawn with the houses' own material (stuff.js) — and what of it is in the way is its solids, as a house's are.
//
//   const walls = wallView(villages, groundAt) → { mesh, slabs }   mesh: a core Mesh (solidOf / strandsOf, and its solids)
import { Mesh, TAG, FINISH } from './core/mesh.js';
import { WALL } from './village.js';

const SLAB = { wide: 1.6, gap: 0.04, thick: 0.3, high: 3.6, foot: 1.15, footHigh: 0.38 };
const CONCRETE = 0xb9b5ab, STAIN = 0x9d998f, STEEL = 0x5d646b, RUST = 0x8a6248, SHEET = 0x7f8a86, WIRE = 0x9aa2a8;
const hash = (n, k = 0) => { let h = Math.imul((n | 0) + 1, 2654435761) ^ Math.imul(k + 7, 40503); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const shade = (hex, k) => { const c = (s) => Math.max(0, Math.min(255, Math.round(((hex >> s) & 255) * k))); return (c(16) << 16) | (c(8) << 8) | c(0); };

export function wallView(villages, groundAt = () => 0) {
    const mesh = new Mesh();
    let slabs = 0;
    for (const v of villages) {
        const o = v.wall.outline, n = o.length, gates = v.wall.gates;
        // the outline as a line one can go along: where one is so far round it, and which way it runs there
        const lengths = o.map((a, i) => { const b = o[(i + 1) % n]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), total = lengths.reduce((s, l) => s + l, 0);
        const along = (s) => {
            s = ((s % total) + total) % total;
            for (let i = 0; i < n; i++) { if (s <= lengths[i]) { const a = o[i], b = o[(i + 1) % n], t = s / lengths[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } s -= lengths[i]; }
            return o[0];
        };
        const count = Math.floor(total / (SLAB.wide + SLAB.gap)), step = total / count;
        for (let k = 0; k < count; k++) {
            const a = along(k * step), b = along(k * step + SLAB.wide), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
            if (gates.some(g => Math.hypot(c[0] - g.at[0], c[1] - g.at[1]) < g.wide / 2 + SLAB.wide / 2 + 0.55)) continue;   // (room at a gate for its pillars)
            const seed = v.id * 100003 + k, out = [(b[1] - a[1]) / long, -(b[0] - a[0]) / long];   // (anticlockwise: the outside is to the right)
            const nudge = (hash(seed, 1) - 0.5) * 0.08, at = [c[0] + out[0] * nudge, c[1] + out[1] * nudge], turn = (hash(seed, 2) - 0.5) * 0.03, axis = [(b[0] - a[0]) / long * Math.cos(turn) - (b[1] - a[1]) / long * Math.sin(turn), (b[1] - a[1]) / long * Math.cos(turn) + (b[0] - a[0]) / long * Math.sin(turn)];
            const y = groundAt(at[0], at[1]) - 0.05, high = SLAB.high + (hash(seed, 3) - 0.5) * 0.06, tone = shade(hash(seed, 4) < 0.18 ? STAIN : CONCRETE, 0.9 + 0.14 * hash(seed, 5));
            mesh.finish = FINISH.cast;
            mesh.as(TAG.wall, () => {
                mesh.box(at, axis, SLAB.wide / 2, SLAB.foot / 2, y, y + SLAB.footHigh, shade(tone, 0.96));     // the foot
                mesh.box(at, axis, SLAB.wide / 2, SLAB.thick / 2, y + SLAB.footHigh, y + high, tone);           // the upright
            });
            mesh.finish = 0;
            // two lifting loops on top
            for (const s of [-0.45, 0.45]) {
                const p = [at[0] + axis[0] * s, at[1] + axis[1] * s], q = [p[0] + axis[0] * 0.16, p[1] + axis[1] * 0.16];
                mesh.line([[p[0], y + high, p[1]], [p[0], y + high + 0.1, p[1]], [q[0], y + high + 0.1, q[1]], [q[0], y + high, q[1]]], 0.03, RUST);
            }
            // the razor wire along the top: a coil, a turn every so far
            const coil = [];
            for (let t = 0; t <= 1.0001; t += 1 / 60) {
                const w = t * Math.PI * 2 * 5 + seed, r = 0.26, d = (t - 0.5) * (SLAB.wide + SLAB.gap);
                coil.push([at[0] + axis[0] * (d + Math.sin(w) * 0.06) + out[0] * Math.cos(w) * r, y + high + 0.3 + Math.sin(w) * r, at[1] + axis[1] * (d + Math.sin(w) * 0.06) + out[1] * Math.cos(w) * r]);
            }
            mesh.line(coil, 0.008, WIRE);
            slabs++;
        }
        // the gates: two square pillars, a steel beam over them, the leaves standing open, swung out against the wall
        for (const g of gates) {
            const across = [-g.dir[1], g.dir[0]], half = g.wide / 2 + 0.45, y = groundAt(g.at[0], g.at[1]) - 0.05, top = y + SLAB.high + 0.7;
            const posts = [-1, 1].map(side => [g.at[0] + across[0] * half * side, g.at[1] + across[1] * half * side]);
            mesh.finish = FINISH.cast;
            mesh.as(TAG.wall, () => { for (const p of posts) mesh.box(p, g.dir, 0.42, 0.42, y, top, shade(CONCRETE, 0.92)); });
            mesh.finish = 0;
            mesh.as(TAG.metal, () => mesh.box([g.at[0] + g.dir[0] * 0.0, g.at[1]], across, half + 0.42, 0.16, top - 0.34, top - 0.02, STEEL));   // (the beam: not in anyone's way, it is above them)
            mesh.solids.pop();
            posts.forEach((p, k) => {
                const side = k === 0 ? -1 : 1, swing = [g.dir[0] * 0.8 + across[0] * side * 0.6, g.dir[1] * 0.8 + across[1] * side * 0.6], l = Math.hypot(...swing), w = [swing[0] / l, swing[1] / l];
                const leaf = g.wide / 2 + 0.05, hinge = [p[0] - across[0] * side * 0.42 + w[0] * 0.05, p[1] - across[1] * side * 0.42 + w[1] * 0.05], mid = [hinge[0] + w[0] * leaf / 2, hinge[1] + w[1] * leaf / 2];
                mesh.as(TAG.metal, () => {
                    for (const [y0, y1] of [[y + 0.1, y + 0.22], [y + SLAB.high - 0.25, y + SLAB.high - 0.1]]) mesh.box(mid, w, leaf / 2, 0.05, y0, y1, STEEL);   // its frame
                    mesh.solids.pop(); mesh.solids.pop();
                });
                mesh.finish = FINISH.corrugated;
                mesh.as(TAG.wall, () => mesh.box(mid, w, leaf / 2 - 0.02, 0.03, y + 0.15, y + SLAB.high - 0.15, hash(g.at[0] * 7 + k, 9) < 0.5 ? RUST : SHEET));   // sheeted
                mesh.finish = 0;
            });
        }
    }
    return { mesh, slabs };
}
