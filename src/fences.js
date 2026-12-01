// The fences round the plots: low ones of wood — posts, two rails, pickets — with a gap where the gate is.
// Built into a Mesh as src/core builds everything; each run is one thin solid for whoever walks into it.
import { Mesh, TAG } from './core/mesh.js';

const FENCE = { high: 0.95, post: 0.06, every: 2.1, picket: 0.16, gate: 1.5, wood: 0x8c6f4e, dark: 0x6b533a, pale: 0xa3855f };

// A box that is not solid by itself (mesh.box makes each one so: too many for a walker to be tried against).
// (the posts bevelled, the rails and pickets square-edged: sawn planks — Mikko 29.11.: "pidetään, ainakin isoissa tolpissa")
function slab(mesh, c, axis, hl, hw, y0, y1, color, cut = 0) {
    mesh.bevelled(c, axis, hl, hw, y0, y1, color, color, cut);
}

function run(mesh, a, b) {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (long < 0.3) return;
    const u = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], at = (d) => [a[0] + u[0] * d, a[1] + u[1] * d], F = FENCE;
    const bays = Math.max(1, Math.round(long / F.every));
    for (let i = 0; i <= bays; i++) slab(mesh, at(long * i / bays), u, F.post, F.post, 0, F.high + 0.08, F.dark, null);
    for (const y of [0.3, 0.7]) slab(mesh, at(long / 2), u, long / 2, 0.02, y, y + 0.07, F.dark);
    const n = Math.max(1, Math.floor(long / F.picket));
    for (let i = 0; i < n; i++) slab(mesh, at((i + 0.5) * long / n), u, 0.045, 0.012, 0.06, F.high - (i % 2) * 0.03, i % 3 ? F.wood : F.pale);
    mesh.solids.push(['box', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u[0], u[1], long / 2, 0.07, 0, F.high]);
}

export function buildFences(fences, mesh = new Mesh()) {
    mesh.mat = TAG.wood;
    for (const { a, b, gate } of fences) {
        if (!gate) { run(mesh, a, b); continue; }
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
        const d = (gate[0] - a[0]) * u[0] + (gate[1] - a[1]) * u[1], half = FENCE.gate / 2;
        run(mesh, a, [a[0] + u[0] * (d - half), a[1] + u[1] * (d - half)]);
        run(mesh, [a[0] + u[0] * (d + half), a[1] + u[1] * (d + half)], b);
    }
    return mesh;
}
