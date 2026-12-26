// The villages as data: a street, the plots along it and the house on each — and round each village a wall, with a
// gate where its street goes out, and paths between the villages across the country. Nothing here touches the page or
// three.js.
//
// THERE ARE SEVERAL. The first is the old one: the lane, the storehouse, the Kept (laid by hand). Out in the country
// stand others (SITES — where, thrown once on low ground, the same for everyone), smaller: each a short street with
// eight or so plots. Every one of them is walled; outside the walls is the country, and what walks in it at night
// (Mikko 30.11.2026: "pitää zombit poissa"). When the villages fill, more are to come (not yet).
//
//   seedVillage() → the first village alone (as it always was)
//   seedWorld()   → all of them in one net: { net, plots, fences, landmarks, lane, ground, villages, paths }
//                   villages: [{ id, name, at, lane, plots: [plot ids], wall: { outline: [[x, z]…] (closed, anticlockwise), gates: [{ at, dir, wide }] } }]
//                   paths: [[[x, z]…]…] — from the end of one village's street out through its gate to another's
//   settled()     → { villages, paths } as seedWorld has them, worked out once (for what is shaped round them: eco.js)
import { Network } from './core/network.js';
import * as bz from './core/bezier.js';
import { ISLE } from './place.js';
import { TRAIL } from './isle/isle.js';

const VERGE = 4.2;   // from the middle of the street to the front of a plot, metres

// What the ground is, where it is not plain grass: each a piece of the map with what it means for whoever is on it.
//   walk: whether one can go there on foot; kind: what it is (the net's zones know 'water': nobody walks on it,
//   nothing is built on it, a ball thrown into it is lost).
// Outside the village: where something came down in the hills, and the hill the Lantern stands on (terrain.js shapes
// the land for both, wild.js stands them there).
const AWAY = 9000;   // (on the home island there are none of these: so far off that nothing ever meets them)
export const CRATER = { at: ISLE ? [-AWAY, -AWAY] : [-116, -62], r: 14, rim: 5 }, LANTERN = { at: ISLE ? [AWAY, -AWAY] : [96, -68], r: 20, high: 9 };
// The Old Stones: crags of grey rock standing out of the ground beyond the fields — rock from the top down, to be
// quarried, and in the heart of each, stone that was worked before there was an Orrery (terrain.js, ground.js).
// The monoliths: slabs of black stone standing here and there in the hills, where nobody would stand a stone — not
// on a height, not by a path. Each has one row of signs cut into it (relics.js INSCRIPTIONS, at: 'mono<n>').
// Where they stand was thrown once, by chance, and is the same for everyone: [x, z].
export const MONOLITHS = ISLE ? [] : [[-87, 58], [127, -24], [-115, -36], [126, 22]];   // (four, between them every sign once at least: Mikko 30.11.2026 "monoliittejäkin pitäisi olla vähemmän")
export const CRAGS = ISLE ? [] : [{ at: [22, -66], r: 10, high: 7, stone: [20, -53] }, { at: [-112, 8], r: 8, high: 6, stone: [-101, 8] }, { at: [118, -8], r: 9, high: 8, stone: [106, -8] }];   // stone: where its standing stone is (wild.js)
export const POND = { at: ISLE ? [AWAY, AWAY] : [-20, 56], rx: 9, rz: 6.5 };   // (the island's pond is of its land and its water: isle.js)
const around = (c, rx, rz, n = 28) => Array.from({ length: n }, (_, i) => [c[0] + Math.cos(i / n * Math.PI * 2) * rx, c[1] + Math.sin(i / n * Math.PI * 2) * rz]);
export const GROUND = [
    { id: 'pond', kind: 'water', name: 'The pond', walk: false, outline: around(POND.at, POND.rx, POND.rz) },
];

// (and landmarks: [{ id, building, outline, height, door: [x, z] }] — what stands outside the plots: see sheet.js PLACES)
// (and ground: GROUND — the pieces of the map that are not plain grass; each is also a zone of the net)
// → { net, plots: [{ id, outline: [[x, z] ×4] — front a, front b, back b, back a —, gate: [x, z], building }],
//     (building: null where the plot is free)
//     fences: [{ a, b, gate }] — every boundary once: a and b its ends, gate where there is a way through it, or null }
// A street and the plots along both sides of it — the same way for every village, and the first exactly as it always
// was (its plots keep their numbers: houses are kept by them).
//   pts: the middle of the street, a few points it bends through; seed: its own throw of the dice
function layStreet(net, pts, seed, plots, fences) {
    const nodes = pts.map(([x, z]) => net.addNode([x, 0, z]));
    const stretches = [];
    for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i].pos, b = nodes[i + 1].pos;
        const prev = nodes[i - 1]?.pos ?? a, next = nodes[i + 2]?.pos ?? b, k = 1 / 6;   // Catmull-Rom → Bézier
        const seg = net.addSegment(nodes[i].id, nodes[i + 1].id,
            [a[0] + (b[0] - prev[0]) * k, 0, a[2] + (b[2] - prev[2]) * k],
            [b[0] - (next[0] - a[0]) * k, 0, b[2] - (next[2] - a[2]) * k], 'lane');
        const curve = net.curve(seg);
        stretches.push({ curve, table: bz.arcTable(curve, 32) });
    }
    const total = stretches.reduce((n, s) => n + s.table.total, 0);
    // The cross-section of the street so far along it: where its middle is, and the way across.
    const across = (d) => {
        let s = 0;
        while (s < stretches.length - 1 && d > stretches[s].table.total) d -= stretches[s++].table.total;
        return bz.crossAt(stretches[s].curve, stretches[s].table.param(d));
    };
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296, ids = [];
    for (const side of [1, -1]) {
        // The boundaries between the plots of this side: each so far along the street, and so deep.
        const lines = [];
        for (let d = 8 + rand() * 3; d < total - 8; d += 13 + rand() * 5) lines.push({ d, deep: 17 + rand() * 5 });
        const ends = lines.map(({ d, deep }) => { const c = across(d), at = (w) => [c.p[0] + c.n[0] * w * side, c.p[2] + c.n[1] * w * side]; return [at(VERGE), at(VERGE + deep)]; });
        ends.forEach(([a, b]) => fences.push({ a, b, gate: null }));
        for (let i = 0; i < ends.length - 1; i++) {
            const [fa, ba] = ends[i], [fb, bb] = ends[i + 1], front = Math.hypot(fb[0] - fa[0], fb[1] - fa[1]);
            const u = [(fb[0] - fa[0]) / front, (fb[1] - fa[1]) / front];
            let v = [-u[1], u[0]];
            if (v[0] * (ba[0] - fa[0]) + v[1] * (ba[1] - fa[1]) < 0) v = [-v[0], -v[1]];   // into the plot
            // The house: a rectangle square to the front of its plot, a little way in from it.
            const wide = Math.min(front - 4.5, 7.5 + rand() * 3.5), deep = 6 + rand() * 2.5, back = 3.2 + rand() * 2.6, along = front / 2 + (rand() - 0.5) * Math.max(0, front - wide - 4.5);
            const cx = fa[0] + u[0] * along + v[0] * (back + deep / 2), cz = fa[1] + u[1] * along + v[1] * (back + deep / 2);
            const corner = (s, t) => [cx + u[0] * s * wide / 2 + v[0] * t * deep / 2, cz + u[1] * s * wide / 2 + v[1] * t * deep / 2];
            const high = rand() < 0.3 ? 6.4 : 3.6, free = plots.length % 4 === 2;   // every fourth plot is left for someone to build on
            const building = free ? null : net.addBuilding([corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)], high);
            const gate = free ? [fa[0] + u[0] * front / 2, fa[1] + u[1] * front / 2] : [fa[0] + u[0] * along, fa[1] + u[1] * along];
            plots.push({ id: plots.length + 1, outline: [fa, fb, bb, ba], gate, building: building?.id ?? null });
            ids.push(plots.length);
            fences.push({ a: fa, b: fb, gate }, { a: ba, b: bb, gate: null });
        }
    }
    const lane = stretches.flatMap(s => bz.sample(s.curve, 16).map(p => [p[0], p[2]]));   // the middle of the street, end to end
    return { nodes, lane, ids };
}
function layFirst(net, plots, fences) {
    net.meta.handedness = 'right';
    net.meta.settings = { age: 1, wires: false, roofClutter: 0, streetDetail: 0, signage: 0, parkedCars: 0, sites: 0, turnEnds: false };   // old houses, the timber ones of a village — and none of a city's things: no wires overhead, nothing on the roofs, no clutter in the street, no signs, no cars, no building sites; and the ends of streets left open, not turned into rounded stubs
    // One lane that bends gently, west to east.
    const { nodes, lane, ids } = layStreet(net, [[-75, 6], [-25, -5], [22, 6], [75, -6]], 11, plots, fences);
    // What was here before anyone came, and is nobody's to build on: the old storehouse, past the east end of the lane.
    const end = nodes[nodes.length - 1].pos, before = nodes[nodes.length - 2].pos, far = Math.hypot(end[0] - before[0], end[2] - before[2]);
    const d = [(end[0] - before[0]) / far, (end[2] - before[2]) / far], n = [-d[1], d[0]], c = [end[0] + d[0] * 12, end[2] + d[1] * 12];
    const at = (s, t) => [c[0] + d[0] * s + n[0] * t, c[1] + d[1] * s + n[1] * t];
    const store = net.addBuilding([at(-4, -3.5), at(4, -3.5), at(4, 3.5), at(-4, 3.5)], 3.6);
    const landmarks = [{ id: 'store', building: store.id, outline: store.outline.map(p => [...p]), height: 3.6, door: at(-5.4, 0) }];
    for (const g of GROUND) if (g.kind === 'water') net.addZone('water', g.outline);   // (so walking, building and everything else of the core knows it)
    return { lane, landmarks, ids };
}
export function seedVillage() {
    const net = new Network(), plots = [], fences = [];
    const { lane, landmarks } = layFirst(net, plots, fences);
    return { net, plots, fences, landmarks, lane, ground: GROUND };
}

// ---------- the other villages, the walls, the paths ----------
// Where the other villages stand: on low ground out in the country, a walk from the first and from one another —
// found once (the lowest places 260 m and more out, far enough apart) and kept here. The first village is id 0, at the middle.
export const SITES = [
    { id: 1, name: 'Westmere', at: [-240, -100] },
    { id: 2, name: 'Southwell', at: [100, 240] },
    { id: 3, name: 'Northfold', at: [-10, -350] },
    { id: 4, name: 'Lastlight', at: [390, -220] },   // (on the way to Orrery)
];
export const WALL = { margin: 6, gate: 5.5, high: 3.4 };   // metres: from the outermost of a village to its wall; how wide a gate is; how high the wall
const hashOf = (n, k) => { let h = Math.imul(n + 1, 2654435761) ^ Math.imul(k + 7, 40503); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
// The smallest convex outline round some points (Andrew's), anticlockwise as x goes right and z goes up.
function hull(points) {
    const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lower = [], upper = [];
    for (const q of p) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop(); lower.push(q); }
    for (const q of [...p].reverse()) { while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop(); upper.push(q); }
    return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}
// That outline grown outwards all round by `by`, its corners rounded (a step every 0.3 of a radian).
function grown(poly, by) {
    const out = [], n = poly.length, outward = (p, q) => Math.atan2(-(q[0] - p[0]), q[1] - p[1]);   // (anticlockwise: the outside of a side is to its right)
    for (let i = 0; i < n; i++) {
        const a = poly[(i + n - 1) % n], o = poly[i], b = poly[(i + 1) % n], from = outward(a, o);
        let turn = outward(o, b) - from;
        while (turn < 0) turn += Math.PI * 2;
        while (turn >= Math.PI * 2) turn -= Math.PI * 2;
        const steps = Math.max(1, Math.ceil(turn / 0.3));
        for (let s = 0; s <= steps; s++) { const w = from + turn * s / steps; out.push([o[0] + Math.cos(w) * by, o[1] + Math.sin(w) * by]); }
    }
    return out;
}
// Where a ray from a point first meets a closed outline: → [x, z] or null.
function hit(from, dir, poly) {
    let best = null;
    for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length], e = [q[0] - p[0], q[1] - p[1]], den = dir[0] * e[1] - dir[1] * e[0];
        if (Math.abs(den) < 1e-9) continue;
        const w = [p[0] - from[0], p[1] - from[1]], s = (w[0] * e[1] - w[1] * e[0]) / den, u = (w[0] * dir[1] - w[1] * dir[0]) / den;
        if (s > 0 && u >= 0 && u <= 1 && (!best || s < best.s)) best = { s, at: [from[0] + dir[0] * s, from[1] + dir[1] * s] };
    }
    return best?.at ?? null;
}
const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const turned = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];

// The home island has no street, no plots and no walls: one's house stands where one stakes its ground (claims.js),
// and its lane is the path across it.
function seedIsle() {
    const net = new Network();
    net.meta.handedness = 'right';
    net.meta.settings = { age: 1, wires: false, roofClutter: 0, streetDetail: 0, signage: 0, parkedCars: 0, sites: 0, turnEnds: false };
    return { net, plots: [], fences: [], landmarks: [], lane: TRAIL, ground: [], villages: [], paths: [] };
}
export function seedWorld() {
    if (ISLE) return seedIsle();
    const net = new Network(), plots = [], fences = [];
    const first = layFirst(net, plots, fences);
    const villages = [{ id: 0, name: null, at: [0, 0], lane: first.lane, plots: first.ids, landmarks: first.landmarks }];
    // Which village each is reached from: the nearest of those already reached, the first village first.
    const reached = [villages[0]], order = [...SITES], parent = new Map();
    while (order.length) {
        let best = null;
        for (const s of order) for (const r of reached) { const d = Math.hypot(s.at[0] - r.at[0], s.at[1] - r.at[1]); if (!best || d < best.d) best = { s, r, d }; }
        order.splice(order.indexOf(best.s), 1);
        parent.set(best.s.id, best.r.id);
        reached.push(best.s);
    }
    // Each a short street, lying the way its path comes in from, bending a little, with plots along it.
    for (const s of SITES) {
        const from = villages.find(v => v.id === parent.get(s.id)) ?? villages[0], u = unit([s.at[0] - from.at[0], s.at[1] - from.at[1]]), n = [-u[1], u[0]], bend = (hashOf(s.id, 1) - 0.5) * 6;
        const at = (along, off) => [s.at[0] + u[0] * along + n[0] * off, s.at[1] + u[1] * along + n[1] * off];
        const { lane, ids } = layStreet(net, [at(-41, bend * 0.4), at(-14, -bend), at(14, bend), at(41, -bend * 0.4)], 101 + s.id * 7919, plots, fences);
        villages.push({ id: s.id, name: s.name, at: s.at, lane, plots: ids, landmarks: [] });
    }
    // Round each, a wall: a little way out from everything of it, with a gate where its street goes out at either
    // end. (The first village's east end has the storehouse across it: there it has two gates, one turned a little to
    // the north of the lane and one to the south.)
    for (const v of villages) {
        const of = plots.filter(p => v.plots.includes(p.id)).flatMap(p => p.outline);
        const corners = [...of, ...v.landmarks.flatMap(l => l.outline), v.lane[0], v.lane[v.lane.length - 1]];
        const outline = grown(hull(corners), WALL.margin), L = v.lane, gates = [];
        const out0 = unit([L[0][0] - L[1][0], L[0][1] - L[1][1]]), out1 = unit([L[L.length - 1][0] - L[L.length - 2][0], L[L.length - 1][1] - L[L.length - 2][1]]);
        const ways = v.id === 0 ? [[L[0], out0], [L[L.length - 1], turned(out1, -0.75)], [L[L.length - 1], turned(out1, 0.75)]] : [[L[0], out0], [L[L.length - 1], out1]];
        for (const [from, dir] of ways) {
            const at = hit(from, dir, outline);
            if (at) gates.push({ at, dir, wide: WALL.gate, from });
        }
        v.wall = { outline, gates };
    }
    // The paths: from the gate of each village nearest the one it is reached from, to that one's gate nearest it —
    // out a little way straight, then across the country in one easy bend. Drawn as narrow lanes of the net.
    const paths = [];
    for (const s of SITES) {
        const v = villages.find(x => x.id === s.id), w = villages.find(x => x.id === parent.get(s.id));
        const near = (gates, to) => gates.reduce((best, g) => (!best || Math.hypot(g.at[0] - to[0], g.at[1] - to[1]) < Math.hypot(best.at[0] - to[0], best.at[1] - to[1]) ? g : best), null);
        const ga = near(w.wall.gates, v.at), gb = near(v.wall.gates, w.at);
        const a = [ga.at[0] + ga.dir[0] * 10, ga.at[1] + ga.dir[1] * 10], b = [gb.at[0] + gb.dir[0] * 10, gb.at[1] + gb.dir[1] * 10];
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]), side = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long], sway = (hashOf(s.id, 3) - 0.5) * 0.3 * long;
        const mid = [(a[0] + b[0]) / 2 + side[0] * sway, (a[1] + b[1]) / 2 + side[1] * sway], line = [ga.from, ga.at, a];
        const steps = Math.max(4, Math.round(long / 8));
        for (let i = 1; i < steps; i++) { const q = i / steps, r = 1 - q; line.push([r * r * a[0] + 2 * r * q * mid[0] + q * q * b[0], r * r * a[1] + 2 * r * q * mid[1] + q * q * b[1]]); }
        line.push(b, gb.at, gb.from);
        paths.push(line);
        // into the net — through the gates and the points just outside them, and every few points between: a lane three metres wide, unlit
        const pts = line.filter((p, i) => i <= 2 || i >= line.length - 3 || i % 4 === 0), nodes = pts.map(([x, z]) => net.addNode([x, 0, z]));
        for (let i = 0; i < nodes.length - 1; i++) {
            const p = nodes[i].pos, q = nodes[i + 1].pos, prev = nodes[i - 1]?.pos ?? p, next = nodes[i + 2]?.pos ?? q, k = 1 / 6;
            const seg = net.addSegment(nodes[i].id, nodes[i + 1].id, [p[0] + (q[0] - prev[0]) * k, 0, p[2] + (q[2] - prev[2]) * k], [q[0] - (next[0] - p[0]) * k, 0, q[2] - (next[2] - p[2]) * k], 'lane');
            seg.width = 3; seg.dark = true;
        }
    }
    for (const v of villages) for (const g of v.wall.gates) delete g.from;
    return { net, plots, fences, landmarks: first.landmarks, lane: first.lane, ground: GROUND, villages, paths };
}
let plan = null;
export function settled() {
    if (!plan) { const { villages, paths } = seedWorld(); plan = { villages: villages.map(({ id, name, at, wall, lane }) => ({ id, name, at, wall, lane })), paths }; }
    return plan;
}
