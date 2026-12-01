// A cherry in flower: the tree the editor draws where a cherry stands (species.js: sakura).
//
// Made here, not brought in: a trunk that forks low into four or five long limbs that reach up and out and level off, a
// leader among them; along each limb its branches, along each branch its twigs — all of them round, bark on them —; and
// on the twigs and the branches, and at every tip, sprays of blossom: cards out of the cherry's picture (PICTURE: its
// bark and its sprays, laid out as a birch's picture is — src/assets/trees/sakura, tools/sakura-web.py), each with its
// stem at the wood and its flowers out and a little down from it. Some eight metres tall and wider than that; the same tree every time for the same number (seed).
//
//   sakura(seed)                 the whole of it, for near by
//   sakura(seed, { far: true })  the same tree for further off: its trunk, limbs and branches with fewer sides, no
//                                twigs, and a third of its sprays, the fuller of them, each so much the larger
//
// What it gives is what the page's trees are drawn from (trees.js): position, normal, uv, color, sway, index.
//   normal   of the wood, its own; of a spray, the crown's there — out from the middle of the crown — and not the card's
//   color    how light (grey): the wood a little darker than its picture, a spray darker the deeper in the crown it is
//   sway     how much it moves in the wind (the stem of a spray little, its end most), and how far on in its swaying
//
// Like everything in src/core this knows nothing of the page.

// Where each thing is in the picture (u across, v down from its top), as the birch's is laid out
// (src/assets/trees/sakura/birch-layout.json, of 2048): the bark down its left, as wide as `bark` [u0, u1] — it repeats
// down the picture, so many metres of branch to the whole of it; and the sprays [u0, u1, v0, v1] — dense, open, tip,
// leafy —, each the square at the foot of one of the four large places, its stem at the middle of the bottom.
const SIZE = 2048, SPRAY = 596;
export const PICTURE = {
    sprays: [[828, 1229], [1443, 1229], [828, 2048], [1443, 2048]].map(([x, foot]) => [x / SIZE, (x + SPRAY) / SIZE, (foot - SPRAY) / SIZE, foot / SIZE]),
    bark: [10 / SIZE, 780 / SIZE], metres: 1.8,
};

const random = (seed) => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const out = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l];
// Two ways across a direction, square to it and to one another.
const across = (d) => { const u = norm(cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); return [u, cross(d, u)]; };

// How it grows, by level — 0 the trunk, 1 a limb, 2 a branch, 3 a twig: in how many pieces each is made, how much it
// wanders, how much it sinks as it goes, how much thinner it is at its end, and how many sides it has near by and far off.
const STEPS = [4, 6, 4, 2], WANDER = [0.08, 0.15, 0.22, 0.26], SINK = [0, 0.035, 0.05, 0.12], THIN = [0.25, 0.62, 0.6, 0.55];
const SIDES = [[8, 6, 4, 3], [6, 4, 3, 0]];
const CROWN = [0, 5, 0];   // about the middle of its crown: what a spray's light is reckoned from

export function sakura(seed = 1, { far = false } = {}) {
    const r = random(seed), wood = [], sprays = [];
    // A piece of it from `from`, going `dir`, so long and so thick; and all that grows on it.
    const grow = (from, dir, length, radius, level) => {
        const steps = STEPS[level], pts = [from], dirs = [dir], rad = [radius];
        let p = from, d = dir;
        for (let k = 1; k <= steps; k++) {
            d = norm([d[0] + (r() - 0.5) * 2 * WANDER[level], d[1] + (r() - 0.5) * WANDER[level] - SINK[level], d[2] + (r() - 0.5) * 2 * WANDER[level]]);
            if (level && p[1] < 1.5 && d[1] < 0.15) d = norm([d[0], 0.15 + 0.2 * r(), d[2]]);   // (none far down: the ground under a cherry is clear)
            p = out(p, d, length / steps);
            pts.push(p); dirs.push(d); rad.push(radius * (1 - THIN[level] * k / steps));
        }
        wood.push({ pts, rad, level });
        const at = (t) => { const f = Math.min(steps - 1e-6, t * steps), k = Math.floor(f); return { p: mix(pts[k], pts[k + 1], f - k), d: dirs[k + 1], rad: rad[k] + (rad[k + 1] - rad[k]) * (f - k) }; };
        if (level === 0) return at;
        if (level < 3) {
            const n = level === 1 ? 7 + Math.floor(r() * 2) : 4 + Math.floor(r() * 3);
            let turn = r() * Math.PI * 2;
            for (let k = 0; k < n; k++) {
                const t = 0.24 + 0.76 * (k + 0.3 + 0.4 * r()) / n, here = at(t), [u, v] = across(here.d), lean = (36 + 24 * r()) * Math.PI / 180;
                turn += 2.4 + (r() - 0.5) * 0.7;   // each some way round from the last
                const side = [u[0] * Math.cos(turn) + v[0] * Math.sin(turn), u[1] * Math.cos(turn) + v[1] * Math.sin(turn), u[2] * Math.cos(turn) + v[2] * Math.sin(turn)];
                const way = [here.d[0] * Math.cos(lean) + side[0] * Math.sin(lean), here.d[1] * Math.cos(lean) + side[1] * Math.sin(lean), here.d[2] * Math.cos(lean) + side[2] * Math.sin(lean)];
                way[1] = way[1] * 0.75 + 0.18;   // (more of them up than down)
                grow(here.p, norm(way), length * (0.5 - 0.18 * t) * (0.8 + 0.4 * r()), Math.max(0.012, here.rad * 0.58), level + 1);
            }
        }
        // Its blossom: sprays along a branch and a twig, and one at the end of everything.
        for (const t of level === 3 ? [0.55, 1] : level === 2 ? [0.45, 0.8, 1] : [1]) {   // (not so many that the wood is hidden: a cherry is seen through)
            const here = at(t), away = norm([here.p[0] - CROWN[0], (here.p[1] - CROWN[1]) * 0.6, here.p[2] - CROWN[2]]);
            const way = norm([here.d[0] * 0.7 + away[0] * 0.4 + (r() - 0.5) * 0.8, here.d[1] * 0.7 + away[1] * 0.4 - 0.22 + (r() - 0.5) * 0.6, here.d[2] * 0.7 + away[2] * 0.4 + (r() - 0.5) * 0.8]);
            sprays.push({ at: here.p, way, roll: r() * Math.PI, size: 0.6 + 0.3 * r(), kind: r(), phase: r(), end: t === 1 });
        }
        return at;
    };
    const lean = r() * Math.PI * 2, trunk = grow([0, 0, 0], norm([Math.cos(lean) * 0.07, 1, Math.sin(lean) * 0.07]), 1.7 + 0.5 * r(), 0.22, 0);
    const limbs = 4 + Math.floor(r() * 2), first = r() * Math.PI * 2;
    for (let k = 0; k < limbs; k++) {
        const a = first + (k + (r() - 0.5) * 0.5) / limbs * Math.PI * 2, tilt = (30 + 18 * r()) * Math.PI / 180, here = trunk(0.82 + 0.18 * r());
        grow(here.p, [Math.sin(tilt) * Math.cos(a), Math.cos(tilt), Math.sin(tilt) * Math.sin(a)], 3.5 + 0.9 * r(), 0.125 + 0.02 * r(), 1);
    }
    const up = r() * Math.PI * 2;
    grow(trunk(1).p, norm([Math.cos(up) * 0.18, 1, Math.sin(up) * 0.18]), 3.6 + 0.6 * r(), 0.11, 1);   // its leader

    const position = [], normal = [], uv = [], color = [], sway = [], index = [];
    const vert = (p, n, s, t, light, moves, phase) => { position.push(p[0], p[1], p[2]); normal.push(n[0], n[1], n[2]); uv.push(s, t); color.push(light, light, light); sway.push(moves, phase); return position.length / 3 - 1; };
    // The wood: a ring of sides at every joint of a piece. The bark goes round it there and back (so it meets itself).
    const [b0, b1] = PICTURE.bark;
    wood[0].rad[0] *= 1.4;   // (the trunk spreads at the ground)
    for (const { pts, rad, level } of wood) {
        const sides = SIDES[far ? 1 : 0][level];
        if (!sides) continue;
        let along = 0, before = null;
        for (let k = 0; k < pts.length; k++) {
            if (k) along += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1], pts[k][2] - pts[k - 1][2]);
            const d = norm(k < pts.length - 1 ? [pts[k + 1][0] - pts[Math.max(0, k - 1)][0], pts[k + 1][1] - pts[Math.max(0, k - 1)][1], pts[k + 1][2] - pts[Math.max(0, k - 1)][2]] : [pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1], pts[k][2] - pts[k - 1][2]]);
            const [u, v] = across(d), ring = [];
            for (let i = 0; i <= sides; i++) {
                const a = (i / sides) * Math.PI * 2, n = [u[0] * Math.cos(a) + v[0] * Math.sin(a), u[1] * Math.cos(a) + v[1] * Math.sin(a), u[2] * Math.cos(a) + v[2] * Math.sin(a)];
                ring.push(vert(out(pts[k], n, rad[k]), n, b0 + (b1 - b0) * (1 - Math.abs(2 * i / sides - 1)), along / PICTURE.metres, 0.74, 0, 0));
            }
            if (before) for (let i = 0; i < sides; i++) index.push(before[i], ring[i], ring[i + 1], before[i], ring[i + 1], before[i + 1]);
            before = ring;
        }
    }
    // The blossom: a card to a spray, its stem where it grows from. Far off, every third and the fullest only.
    // (how tall it is, and how far its crown reaches: all but the few sprays that reach furthest)
    const reach = sprays.map(p => Math.hypot(p.at[0], p.at[2])).sort((a, b) => a - b), wide = reach[Math.floor(reach.length * 0.94)] + 0.35, tall = Math.max(...sprays.map(p => p.at[1])) + 0.5;
    sprays.forEach((spray, k) => {
        if (far && k % 3) return;
        const size = spray.size * (far ? 1.7 : 1), [u, v] = across(spray.way);
        const side = [u[0] * Math.cos(spray.roll) + v[0] * Math.sin(spray.roll), u[1] * Math.cos(spray.roll) + v[1] * Math.sin(spray.roll), u[2] * Math.cos(spray.roll) + v[2] * Math.sin(spray.roll)];
        const kind = far ? (spray.kind < 0.6 ? 0 : 2) : spray.end ? (spray.kind < 0.6 ? 2 : spray.kind < 0.85 ? 1 : 0) : spray.kind < 0.22 ? 0 : spray.kind < 0.66 ? 1 : spray.kind < 0.9 ? 2 : 3;
        const [u0, u1, v0, v1] = PICTURE.sprays[kind];
        const foot = out(spray.at, spray.way, -0.06 * size), head = out(foot, spray.way, size), mid = mix(foot, head, 0.55);
        const deep = Math.min(1, Math.hypot(mid[0] - CROWN[0], (mid[1] - CROWN[1]) * 1.3, mid[2] - CROWN[2]) / (wide || 1));   // 0 in the middle of the crown, 1 at its edge
        const n = norm([mid[0] - CROWN[0], (mid[1] - CROWN[1]) * 1.2 + 0.8, mid[2] - CROWN[2]]), light = 0.8 + 0.2 * deep;
        const a = vert(out(foot, side, -size / 2), n, u0, v1, light * 0.94, 0.2, spray.phase), b = vert(out(foot, side, size / 2), n, u1, v1, light * 0.94, 0.2, spray.phase);
        const c = vert(out(head, side, size / 2), n, u1, v0, light, 1, spray.phase), d = vert(out(head, side, -size / 2), n, u0, v0, light, 1, spray.phase);
        index.push(a, b, c, a, c, d);
    });
    return { position: new Float32Array(position), normal: new Float32Array(normal), uv: new Float32Array(uv), color: new Float32Array(color), sway: new Float32Array(sway),
        index: position.length / 3 > 65535 ? new Uint32Array(index) : new Uint16Array(index), sprays: far ? Math.ceil(sprays.length / 3) : sprays.length, tall, wide };
}
