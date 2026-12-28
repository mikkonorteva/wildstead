// The inside of a house, drawn (home.js says what is there): its floors, the inner faces of its outer walls, the
// walls between its rooms, its doors standing open, what stands in it. Made when it is first wanted and kept.
//
// One looks into a house from above, as into a doll's house: the roof and what is over the ground floor are not
// drawn (stuff.js cuts them out of the house itself), and the walls between the eye and the room stand only LOW
// high — the others whole. Which those are changes as the view turns: so every wall's upper part is a thing of its
// own, shown or not.
//
//   const view = homeView({ scene })
//   view.frame({ open, cut, eye, at }) → [whether each outer wall of cut is down] | null
//       open: the plan whose door stands open and whose inside is drawn (one is at its door, or in it) — or null
//       cut: the plan looked into from above (one is in it) — or null; eye: [x, y, z] the view is from; at: [x, z] where one stands
//   view.forget(keep)   the insides of houses that are no longer there (keep: a Set of plan keys that are)
import * as THREE from 'three';
import { kit, rng, shade } from './models/kit.js';
import { drawn } from './models/draw.js';
import { lamp as lampOf } from './lamps.js';
import { triangulate } from './core/mesh.js';
import { HOME_MODELS } from './models/home.js';
import { WALL, PART, LOW, FLOOR, WAY_TOP } from './home.js';

const PLASTER = 0xe9dfc8, PANEL = 0xa07c55, POST = 0x4a3626, CAP = 0x2b2622, SHOJI = 0xfaf4e4, LATTICE = 0x6a4a30, STONE = 0x8f8c84, UNDER = 0x5e4a36;
const FLOORS = { living: 0xb08a5c, room: 0xb08a5c, kitchen: 0x8f6f4c, store: 0x8b8982 }, TATAMI = 0xbdb780, TATAMI_EDGE = 0x33402e;
const add = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k];

function build(plan) {
    const base = kit(['solid', 'glow']), highs = [], r = rng(plan.pieces.length * 7919 + Math.round(plan.outline[0][0] * 131 + plan.outline[0][1] * 17));
    const H = plan.ground;
    // A face standing on the line a → b, from y0 to y1; a flat one between four places at a height.
    const up = (k, a, b, y0, y1, color) => k.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
    const flat = (k, pts, y, color) => k.quad(...pts.map(p => [p[0], y, p[1]]), color);
    const stretches = (from, to, gaps) => { const list = []; let at = from; for (const g of gaps) { if (g.u0 > at + 0.01) list.push([at, Math.min(g.u0, to)]); at = Math.max(at, g.u1); } if (to > at + 0.01) list.push([at, to]); return list; };

    // The ground under it all, and each room's own floor.
    { const tris = triangulate(plan.outline); for (let i = 0; i < tris.length; i += 3) base.tri(...[0, 1, 2].map(j => { const p = plan.outline[tris[i + j]]; return [p[0], FLOOR - 0.012, p[1]]; }), UNDER); }
    for (const room of plan.rooms) {
        const q = room.rect;
        if (!q) { const tris = triangulate(room.poly); for (let i = 0; i < tris.length; i += 3) base.tri(...[0, 1, 2].map(j => { const p = room.poly[tris[i + j]]; return [p[0], FLOOR, p[1]]; }), FLOORS.living); continue; }
        const P = (u, v) => add(add(q.o, q.u, u), q.v, v);
        if (room.kind === 'bedroom') {   // mats, each 0.91 by 1.82, their dark edges between them
            flat(base, [P(0, 0), P(q.long, 0), P(q.long, q.deep), P(0, q.deep)], FLOOR, TATAMI_EDGE);
            const along = q.long >= q.deep, L = along ? q.long : q.deep, D = along ? q.deep : q.long, at = (s, t) => along ? P(s, t) : P(t, s);
            for (let t = 0, row = 0; t < D - 0.2; t += 0.91, row++) for (let s = row % 2 ? -0.91 : 0; s < L - 0.2; s += 1.82) {
                const s0 = Math.max(0, s) + 0.02, s1 = Math.min(L, s + 1.82) - 0.02, t0 = t + 0.02, t1 = Math.min(D, t + 0.91) - 0.02;
                if (s1 - s0 > 0.1 && t1 - t0 > 0.1) flat(base, [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)], FLOOR + 0.004, shade(TATAMI, 0.93 + r() * 0.12));
            }
        } else if (room.kind === 'store') flat(base, [P(0, 0), P(q.long, 0), P(q.long, q.deep), P(0, q.deep)], FLOOR, FLOORS.store);
        else {   // boards, along the longer way
            const along = q.long >= q.deep, D = along ? q.deep : q.long, L = along ? q.long : q.deep, at = (s, t) => along ? P(s, t) : P(t, s), wood = FLOORS[room.kind] ?? FLOORS.living;
            for (let t = 0; t < D - 0.01; t += 0.19) flat(base, [at(0, t), at(L, t), at(L, Math.min(D, t + 0.19)), at(0, Math.min(D, t + 0.19))], FLOOR, shade(wood, 0.9 + r() * 0.16));
        }
    }

    // The outer walls, from inside: boards to LOW, plaster over them between posts, paper windows — and where a door
    // is, its opening lined, its stone inside it, its leaves standing open.
    plan.walls.forEach((w, i) => {
        const hi = kit(['solid']), P = (u, inset = WALL) => add(add(w.a, w.dir, u), w.out, -inset), runs = stretches(w.uA, w.uB, w.gaps);
        for (const [u0, u1] of runs) {
            up(base, P(u0), P(u1), FLOOR - 0.02, LOW, PANEL);
            flat(base, [P(u0, 0), P(u1, 0), P(u1), P(u0)], LOW, CAP);
            up(hi, P(u0), P(u1), LOW, H, PLASTER);
            up(hi, P(u0, WALL + 0.02), P(u1, WALL + 0.02), Math.min(H - 0.3, WAY_TOP), Math.min(H - 0.2, WAY_TOP + 0.1), POST);   // the rail round the room
            const bays = Math.max(1, Math.round((u1 - u0) / 1.82)), bay = (u1 - u0) / bays;
            for (let b = 0; b <= bays; b++) {   // posts — and between some of them a window of paper
                const u = Math.min(u1 - 0.05, Math.max(u0 + 0.05, u0 + b * bay));
                up(base, P(u - 0.05, WALL + 0.018), P(u + 0.05, WALL + 0.018), FLOOR, LOW, shade(POST, 1.1));
                up(hi, P(u - 0.05, WALL + 0.018), P(u + 0.05, WALL + 0.018), LOW, H, POST);
                if (b === bays || bay < 1.1 || w.joined || r() > 0.5) continue;
                const s0 = u0 + b * bay + 0.16, s1 = u0 + (b + 1) * bay - 0.16, y0 = LOW + 0.04, y1 = Math.min(H - 0.34, WAY_TOP - 0.04);
                if (y1 - y0 < 0.5) continue;
                up(hi, P(s0, WALL + 0.012), P(s1, WALL + 0.012), y0, y1, SHOJI);
                const across = Math.max(2, Math.round((s1 - s0) / 0.3));
                for (let k = 0; k <= across; k++) { const s = s0 + (s1 - s0) * k / across; up(hi, P(s - 0.01, WALL + 0.022), P(s + 0.01, WALL + 0.022), y0, y1, LATTICE); }
                for (let k = 0; k <= 3; k++) { const y = y0 + (y1 - y0) * k / 3; up(hi, P(s0, WALL + 0.022), P(s1, WALL + 0.022), y - 0.01, y + 0.01, LATTICE); }
            }
        }
        for (const g of w.gaps) {
            for (const u of [g.u0, g.u1]) { up(base, P(u, -0.02), P(u), 0, LOW, POST); up(hi, P(u, -0.02), P(u), LOW, g.top, POST); }   // its jambs
            flat(hi, [P(g.u0, -0.02), P(g.u1, -0.02), P(g.u1), P(g.u0)], g.top, POST);
            up(hi, P(g.u0), P(g.u1), g.top, H, PLASTER);
            flat(base, [P(g.u0, 0), P(g.u1, 0), P(g.u1), P(g.u0)], FLOOR, STONE);                                      // the threshold
            const c = (g.u0 + g.u1) / 2, hw = (g.u1 - g.u0) / 2 + 0.2;                                                  // the stone floor inside the door, where shoes are left
            for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) { const s0 = c - hw + a * hw * 2 / 3, s1 = s0 + hw * 2 / 3, d0 = WALL + b * 0.5, d1 = d0 + 0.5; flat(base, [P(s0 + 0.01, d0 + 0.01), P(s1 - 0.01, d0 + 0.01), P(s1 - 0.01, d1 - 0.01), P(s0 + 0.01, d1 - 0.01)], FLOOR + 0.006, shade(STONE, 0.9 + r() * 0.18)); }
            // its leaves, open into the house: one, or two where it is wide
            const leaves = g.u1 - g.u0 > 1.2 ? [[g.u0, 1, (g.u1 - g.u0) / 2], [g.u1, -1, (g.u1 - g.u0) / 2]] : [[g.u0, 1, g.u1 - g.u0]];
            for (const [u, way, long] of leaves) {
                const hinge = P(u, WALL + 0.01), swing = 1.4, dir = [w.dir[0] * way * Math.cos(swing) - w.out[0] * Math.sin(swing), w.dir[1] * way * Math.cos(swing) - w.out[1] * Math.sin(swing)], end = add(hinge, dir, long - 0.04), n = [-dir[1], dir[0]];
                for (const o of [-0.018, 0.018]) up(base, add(hinge, n, o), add(end, n, o), FLOOR + 0.02, g.top - 0.03, o < 0 ? 0x8f6e4a : 0x9b7a55);
                up(base, add(end, n, -0.018), add(end, n, 0.018), FLOOR + 0.02, g.top - 0.03, POST);
                for (const y of [FLOOR + 0.02, (g.top + FLOOR) / 2, g.top - 0.09]) for (const o of [-0.022, 0.022]) up(base, add(hinge, n, o), add(end, n, o), y, y + 0.06, POST);
            }
        }
        flat(hi, [w.a, w.b, w.ib, w.ia], H, CAP);
        const made = drawn(hi).group;
        highs.push({ group: made, wall: i });
    });

    // The walls between rooms: the same on both faces, a way through where there is one.
    plan.parts.forEach((p, j) => {
        const hi = kit(['solid']), P = (u, side) => add(add(p.a, p.dir, u), p.n, side * PART / 2);
        for (const [u0, u1] of stretches(0, p.len, p.gaps)) {
            for (const side of [-1, 1]) {
                up(base, P(u0, side), P(u1, side), FLOOR - 0.02, LOW, PANEL);
                up(hi, P(u0, side), P(u1, side), LOW, H, PLASTER);
                up(hi, P(u0, side * 1.3), P(u1, side * 1.3), Math.min(H - 0.3, WAY_TOP), Math.min(H - 0.2, WAY_TOP + 0.1), POST);
            }
            flat(base, [P(u0, -1), P(u1, -1), P(u1, 1), P(u0, 1)], LOW, CAP);
            flat(hi, [P(u0, -1), P(u1, -1), P(u1, 1), P(u0, 1)], H, CAP);
        }
        for (const g of p.gaps) {
            for (const u of [g.u0, g.u1]) { up(base, P(u, -1.2), P(u, 1.2), 0, LOW, POST); up(hi, P(u, -1.2), P(u, 1.2), LOW, g.top, POST); }
            flat(hi, [P(g.u0, -1), P(g.u1, -1), P(g.u1, 1), P(g.u0, 1)], g.top, POST);
            for (const side of [-1, 1]) up(hi, P(g.u0, side), P(g.u1, side), g.top, H, PLASTER);
            flat(hi, [P(g.u0, -1), P(g.u1, -1), P(g.u1, 1), P(g.u0, 1)], H, CAP);
            flat(base, [P(g.u0, -1), P(g.u1, -1), P(g.u1, 1), P(g.u0, 1)], FLOOR + 0.002, shade(POST, 1.3));   // the sill the doors slide in
        }
        highs.push({ group: drawn(hi).group, part: j });
    });

    // What stands in the rooms.
    for (const piece of plan.pieces) base.at({ x: piece.at[0], y: FLOOR, z: piece.at[1], yaw: piece.yaw }, () => HOME_MODELS[piece.kind]?.(base, piece.seed));

    const group = new THREE.Group();
    group.add(drawn(base).group);
    // Only the two unique lamps, and only while this room is visible.
    for (const p of plan.pieces) {
        if ((p.kind !== 'trophy_surveyor' && p.kind !== 'trophy_shade') || !(p.seed % 2)) continue;
        const lamp = lampOf(0xffcc82, 2.4, 3.8, 2);
        lamp.position.set(p.at[0] + Math.sin(p.yaw) * 0.32, FLOOR + 0.86, p.at[1] + Math.cos(p.yaw) * 0.32);
        group.add(lamp);
    }
    for (const h of highs) group.add(h.group);
    return { group, highs, plan };
}

export function homeView({ scene }) {
    const made = new Map(), side = new Map();   // plan.key → what was built of it; `${key}:${part}` → which side of a wall between rooms one was last clearly on
    const of = (plan) => { if (!made.has(plan.key)) { const m = build(plan); m.group.position.y = plan.base ?? 0; m.group.visible = false; scene.add(m.group); made.set(plan.key, m); } return made.get(plan.key); };   // (base: a house on a homestead stands on the ground there)
    return {
        frame({ open = null, cut = null, eye = null, at = null } = {}) {
            for (const m of made.values()) m.group.visible = false;
            let down = null;
            for (const plan of new Set([open, cut].filter(Boolean))) {
                const m = of(plan), looked = plan === cut && eye;
                m.group.visible = true;
                if (looked) down = plan.walls.map(w => (eye[0] - w.a[0]) * w.out[0] + (eye[2] - w.a[1]) * w.out[1] > 0);   // the eye is outside this wall: it is between the eye and the room
                for (const h of m.highs) {
                    if (!looked) { h.group.visible = true; continue; }
                    if (h.wall !== undefined) { h.group.visible = !down[h.wall]; continue; }
                    // a wall between rooms: down when the eye and oneself are on different sides of it
                    const p = plan.parts[h.part], k = `${plan.key}:${h.part}`, d = at ? (at[0] - p.a[0]) * p.n[0] + (at[1] - p.a[1]) * p.n[1] : 0;
                    if (Math.abs(d) > 0.3 || !side.has(k)) side.set(k, d >= 0 ? 1 : -1);   // (in the way through itself: as it was)
                    h.group.visible = ((eye[0] - p.a[0]) * p.n[0] + (eye[2] - p.a[1]) * p.n[1] >= 0 ? 1 : -1) === side.get(k);
                }
            }
            return down;
        },
        forget(keep) { for (const [key, m] of made) if (!keep.has(key)) { scene.remove(m.group); m.group.traverse(o => { o.geometry?.dispose(); if (o.isLamp) o.dispose(); }); made.delete(key); } },
    };
}
