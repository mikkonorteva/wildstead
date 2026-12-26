// The inside of a house: its rooms, the walls between them, the ways through, and what stands in them — all of it
// drawn from what the house's builder said of it (core/buildings.js, mesh.homes): its outline, its doors, how high
// its ground floor is, its seed. The same house has the same rooms for everyone, and nothing of them is kept
// anywhere. Plain numbers only: three.js comes in where they are drawn (homeview.js).
//
//   planOf(home) → plan | null (no door: nobody gets in)
//     home: { outline: [[x, z]…], ground: metres to the ceiling, doors: [{ p, dir, out, u0, u1, top }], seed }
//     plan: { key, outline, inner: the outline in by the thickness of a wall, ground, high: what walls and ceiling are solid to,
//             walls: [{ a, b, dir, out, len, ia, ib, uA, uB, gaps: [{ u0, u1, top }], joined }] — the outer walls, corner to corner,
//             parts: [{ a, b, dir, n, len, gaps: [{ u0, u1, top }] }] — the walls between rooms, along their middles,
//             rooms: [{ kind: 'living' | 'kitchen' | 'bedroom' | 'store', poly: [[x, z]…], rect: { o, u, v, long, deep } | null }],
//             doors: [{ wall, at, dir, out, wide, top, inAt, outAt }] — at: the middle of its threshold; inAt, outAt: a step inside, a step outside,
//             pieces: [{ kind, at: [x, z], yaw, w, d, h, seed }] — what stands in the rooms (HOME_PIECES; drawn by models/home.js) }
//   solidsOf(plan, height) → what of it is in the way of someone walking (as core/solids.js has them): the walls but
//     for their doorways, the ceiling — the house above it, stood on as before —, the furniture
//   insideOf(plan, x, z) → whether a place is inside it
//
// How it is laid out: a house too small for more is one room. A wide one has a wall across its length, the larger part
// — the one the door opens into — the living room, the smaller a bedroom, and where that is deep enough a kitchen
// behind it; a deep one has a wall across its depth, the living room at the front. Every room opens onto the living
// room, wide, as sliding doors left open do. An outline that is no rectangle is one room.

import { ISLE } from './place.js';
import { TROPHY_PIECES } from './isle/trophies.js';

export const WALL = 0.14, PART = 0.1, LOW = 1.05, FLOOR = 0.03, WAY_TOP = 1.95;   // metres: how thick an outer wall is inside its face, and one between rooms; how high a wall cut down stands; the floor over the ground; the head of a way between rooms
// What stands in a room: how wide, how deep, how high (metres) — and whether it is walked round (solid).
export const HOME_PIECES = {
    ...(ISLE ? TROPHY_PIECES : {}),
    table: { w: 0.95, d: 0.95, h: 0.34, solid: true, room: 0.75 },   // a low table, cushions round it (room: what is kept clear round it)
    tansu: { w: 0.95, d: 0.44, h: 1.02, solid: true },                 // a chest of drawers
    shelf: { w: 0.85, d: 0.3, h: 1.72, solid: true },                  // books, jars, what was found
    lamp: { w: 0.34, d: 0.34, h: 0.82, solid: true },                  // a paper lantern on the floor
    plant: { w: 0.4, d: 0.4, h: 0.9, solid: true },
    shoes: { w: 0.85, d: 0.34, h: 0.85, solid: true },                 // the cupboard for shoes, by the door
    counter: { w: 1.9, d: 0.58, h: 0.86, solid: true },                // the kitchen: a sink, two rings, a kettle
    cooler: { w: 0.62, d: 0.6, h: 1.5, solid: true },                  // where food is kept
    dining: { w: 1.1, d: 0.72, h: 0.7, solid: true, room: 0.55 },      // a table and two stools
    futon: { w: 1.0, d: 2.0, h: 0.14, solid: false },                  // a bed on the floor, its head to the wall
    crates: { w: 0.9, d: 0.6, h: 0.75, solid: true },
    racks: { w: 1.2, d: 0.42, h: 1.8, solid: true },                   // a store's shelves
    rug: { w: 1.9, d: 1.3, h: 0.012, solid: false },
    cabinet: { w: 0.72, d: 0.44, h: 1.72, solid: true },               // a steel cabinet, locked: what the old town kept its guns in (rummage.js)
    // what the furniture maker sells besides (npcs.js tamsin; Mikko 30.11.2026 "myös tosi erikoista koristetta"): never put in a house by its seed
    armchair: { w: 0.8, d: 0.8, h: 0.86, solid: true },
    stove: { w: 0.62, d: 0.6, h: 1.9, solid: true },                   // cast iron, a window of fire, its pipe up
    screen: { w: 1.6, d: 0.3, h: 1.5, solid: true },                   // a folding screen, four leaves, painted
    bonsai: { w: 0.62, d: 0.46, h: 0.82, solid: true },
    tanuki: { w: 0.52, d: 0.48, h: 0.78, solid: true },                // the glazed one by the door, with his hat and his bottle
    clock: { w: 0.5, d: 0.38, h: 2.02, solid: true },                  // a long-case clock, that goes backwards
    aquarium: { w: 1.1, d: 0.46, h: 1.26, solid: true },               // the glassfish, swimming
    orb: { w: 0.62, d: 0.62, h: 1.5, solid: true },                    // a lamp of Orrery's: a light that hangs in the air of itself
};
export const CABINETS = 0.2;   // how many of the houses have a locked steel cabinet in them
const ROOMS = {   // what each kind of room is given, in order: [kind, where, how likely]
    living: [['shoes', 'door', 1], ['table', 'middle', 1], ['shelf', 'wall', 0.9], ['tansu', 'wall', 0.7], ['lamp', 'wall', 0.8], ['plant', 'wall', 0.7], ['shelf', 'wall', 0.35]],
    cooking: [['counter', 'wall', 1], ['cooler', 'wall', 0.8]],   // (a living room that has the kitchen in it)
    kitchen: [['counter', 'wall', 1], ['cooler', 'wall', 0.9], ['dining', 'middle', 0.9], ['shelf', 'wall', 0.5]],
    bedroom: [['futon', 'wall', 1], ['tansu', 'wall', 0.9], ['lamp', 'wall', 0.9], ['futon', 'wall', 0.3], ['plant', 'wall', 0.4]],
    store: [['racks', 'wall', 1], ['crates', 'wall', 1], ['racks', 'wall', 0.7], ['crates', 'wall', 0.6], ['lamp', 'wall', 0.5]],
    room: [['shoes', 'door', 0.8], ['futon', 'wall', 1], ['counter', 'wall', 0.8], ['table', 'middle', 0.8], ['tansu', 'wall', 0.7], ['lamp', 'wall', 0.7]],
};

const OVERHEAD = 4.2;   // metres: no lower than this is anything solid over a room
const rng = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
const add = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const within = (o, x, z) => { let inside = false; for (let i = 0, j = o.length - 1; i < o.length; j = i++) if ((o[i][1] > z) !== (o[j][1] > z) && x < o[i][0] + (o[j][0] - o[i][0]) * (z - o[i][1]) / (o[j][1] - o[i][1])) inside = !inside; return inside; };
const boxOf = (o) => { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const [x, z] of o) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } return [x0, z0, x1, z1]; };
// Whether two shapes with no dents in them lie over each other (no line of either's sides keeps them apart).
function over(A, B) {
    for (const P of [A, B]) for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length], n = [b[1] - a[1], a[0] - b[0]];
        let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
        for (const p of A) { const t = dot(p, n); if (t < a0) a0 = t; if (t > a1) a1 = t; }
        for (const p of B) { const t = dot(p, n); if (t < b0) b0 = t; if (t > b1) b1 = t; }
        if (a1 <= b0 + 1e-9 || b1 <= a0 + 1e-9) return false;
    }
    return true;
}
// A rectangle: its middle, the way it is long, half its length that way, half the other.
const rectAt = (c, t, hw, hd) => { const n = [-t[1], t[0]]; return [add(add(c, t, -hw), n, -hd), add(add(c, t, hw), n, -hd), add(add(c, t, hw), n, hd), add(add(c, t, -hw), n, hd)]; };

export function planOf(home) {
    const o = home?.outline, n = o?.length ?? 0;
    if (n < 3 || !home.doors?.length) return null;
    const mid = o.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
    const walls = o.map((a, i) => { const b = o[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, dir = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; return { a, b, len, dir, out: [dir[1], -dir[0]], gaps: [], joined: false }; });
    { const w = walls.reduce((best, w) => w.len > best.len ? w : best); if (dot(w.out, sub(add(w.a, w.dir, w.len / 2), mid)) < 0) for (const w of walls) w.out = [-w.out[0], -w.out[1]]; }   // (out is out, whichever way round it was drawn)
    // The outline in by a wall's thickness: each corner where the two walls' inner faces meet.
    const inner = walls.map((w, i) => {
        const v = walls[(i + n - 1) % n], p1 = add(v.a, v.out, -WALL), p2 = add(w.a, w.out, -WALL), cross = v.dir[0] * w.dir[1] - v.dir[1] * w.dir[0];
        if (Math.abs(cross) < 1e-6) return p2;
        const s = ((p2[0] - p1[0]) * w.dir[1] - (p2[1] - p1[1]) * w.dir[0]) / cross;
        return add(p1, v.dir, s);
    });
    walls.forEach((w, i) => { w.ia = inner[i]; w.ib = inner[(i + 1) % n]; w.uA = dot(sub(w.ia, w.a), w.dir); w.uB = dot(sub(w.ib, w.a), w.dir); });
    // The doors, each on the wall it is in.
    const doors = [];
    for (const d of home.doors) {
        const c = add(d.p, d.dir, (d.u0 + d.u1) / 2);
        const wall = walls.findIndex(w => Math.abs(dot(sub(c, w.a), w.out)) < 0.08 && Math.abs(dot(w.dir, d.dir)) > 0.99 && dot(sub(c, w.a), w.dir) > 0.2 && dot(sub(c, w.a), w.dir) < w.len - 0.2);
        if (wall < 0) continue;
        const w = walls[wall], u = dot(sub(c, w.a), w.dir), wide = d.u1 - d.u0, u0 = Math.max(w.uA + 0.05, u - wide / 2), u1 = Math.min(w.uB - 0.05, u + wide / 2);
        if (u1 - u0 < 0.6) continue;
        w.gaps.push({ u0, u1, top: d.top });
        const at = add(w.a, w.dir, (u0 + u1) / 2);
        doors.push({ wall, at, dir: w.dir, out: w.out, wide: u1 - u0, top: d.top, inAt: add(at, w.out, -(WALL + 0.9)), outAt: add(at, w.out, 0.95) });
    }
    if (!doors.length) return null;
    for (const w of walls) w.gaps.sort((p, q) => p.u0 - q.u0);
    const r = rng((home.seed ?? 1) ^ 0x51ed270b), ground = Math.max(2.1, home.ground ?? 2.5);
    const plan = { key: JSON.stringify([o, home.doors.map(d => [d.u0, d.u1]), home.seed ?? 0]), outline: o, inner, ground, high: Math.max(2.45, ground), walls, parts: [], rooms: [], doors, pieces: [] };

    // The rooms. A rectangle is laid out along its front (the wall its first door is in): u along it, v in from it.
    const rect = n === 4 && walls.every((w, i) => Math.abs(dot(w.dir, walls[(i + 1) % 4].dir)) < 0.03), f = walls[doors[0].wall];
    const U = f.dir, V = [-f.out[0], -f.out[1]], O = f.ia, long = f.uB - f.uA, deep = rect ? dot(sub(inner[(doors[0].wall + 2) % 4], O), V) : 0;
    const at = (u, v) => add(add(O, U, u), V, v), room = (kind, u0, v0, u1, v1) => ({ kind, poly: [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], rect: { o: at(u0, v0), u: U, v: V, long: u1 - u0, deep: v1 - v0 } });
    const part = (ua, va, ub, vb, gaps) => { const a = at(ua, va), b = at(ub, vb), len = Math.hypot(b[0] - a[0], b[1] - a[1]), dir = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; plan.parts.push({ a, b, len, dir, n: [-dir[1], dir[0]], gaps }); };
    const way = (from, to) => { const wide = Math.min(1.5, to - from - 0.7), c = (from + to) / 2; return { u0: c - wide / 2, u1: c + wide / 2, top: Math.min(WAY_TOP, ground - 0.2) }; };   // a way through, in the middle of a stretch of wall
    const frontDoors = doors.filter(d => d.wall === doors[0].wall).map(d => dot(sub(d.at, f.a), f.dir) - f.uA), ud = frontDoors[0], half = PART / 2;
    const area = long * deep;
    let cooking = true;   // the kitchen is in the living room, unless it has a room of its own
    if (!rect || area < 18 || Math.min(long, deep) < 3.4) plan.rooms.push(rect ? room(area < 14 ? 'store' : 'room', 0, 0, long, deep) : { kind: 'room', poly: inner, rect: null });
    else if (long >= deep) {
        const share = 0.56 + r() * 0.1, clear = (s) => Math.min(...frontDoors.map(u => Math.abs(u - s)));
        let s = ud < long / 2 ? long * share : long * (1 - share);   // the door opens into the larger part
        if (clear(s) < 0.95) s += (s > ud ? 1 : -1) * (0.95 - clear(s));
        const left = ud < s, minor = left ? [s + half, long] : [0, s - half], wide = minor[1] - minor[0];
        if (wide < 2.2 || clear(s) < 0.9) plan.rooms.push(room('room', 0, 0, long, deep));
        else {
            plan.rooms.push(left ? room('living', 0, 0, s - half, deep) : room('living', s + half, 0, long, deep));
            if (deep >= 5.4 && wide >= 2.4) {
                const vs = deep * (0.46 + r() * 0.1);
                plan.rooms.push(room('bedroom', minor[0], 0, minor[1], vs - half), room('kitchen', minor[0], vs + half, minor[1], deep));
                part(s, 0, s, deep, [way(0, vs - half), way(vs + half, deep)]);
                part(minor[0] - (left ? half : 0), vs, minor[1] + (left ? 0 : half), vs, []);
                cooking = false;
            } else { plan.rooms.push(room('bedroom', minor[0], 0, minor[1], deep)); part(s, 0, s, deep, [way(0, deep)]); }
        }
    } else {
        const vs = deep * (0.5 + r() * 0.1);
        plan.rooms.push(room('living', 0, 0, long, vs - half));
        if (long >= 5) {
            const s = long * (0.45 + r() * 0.1);
            plan.rooms.push(room('kitchen', 0, vs + half, s - half, deep), room('bedroom', s + half, vs + half, long, deep));
            part(0, vs, long, vs, [way(0, s - half), way(s + half, long)]);
            part(s, vs + half, s, deep, []);
            cooking = false;
        } else { plan.rooms.push(room('bedroom', 0, vs + half, long, deep)); part(0, vs, long, vs, [way(0, long)]); }
    }

    // What stands in them: against a wall, or in the middle — never in a doorway, nor before one.
    const taken = [];   // what is kept clear, and what has been put down (each a shape)
    for (const d of doors) taken.push(rectAt(add(d.at, d.out, -(WALL + 0.7)), d.dir, d.wide / 2 + 0.3, 0.75));
    for (const p of plan.parts) for (const g of p.gaps) taken.push(rectAt(add(p.a, p.dir, (g.u0 + g.u1) / 2), p.dir, (g.u1 - g.u0) / 2 + 0.2, 1.05));
    const fits = (shape, poly) => shape.every(c => within(poly, c[0], c[1])) && !taken.some(t => over(shape, t));
    const put = (kind, c, t, yaw) => { const P = HOME_PIECES[kind]; plan.pieces.push({ kind, at: c, yaw, w: P.w, d: P.d, h: P.h, seed: Math.floor(r() * 2 ** 30) + 1 }); taken.push(rectAt(c, t, P.w / 2 + (P.room ?? 0.08), P.d / 2 + (P.room ?? 0.3))); };   // (and room before it to stand in)
    const against = (rm, kind, near = null) => {   // near: a place it should be close to (the door)
        const P = HOME_PIECES[kind], m = rm.poly.length, tries = [];
        for (let k = 0; k < 28; k++) {
            const i = Math.floor(r() * m), a = rm.poly[i], b = rm.poly[(i + 1) % m], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
            if (len < P.w + 0.24) continue;
            const t = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
            let inward = [-t[1], t[0]];
            if (!within(rm.poly, ...add(add(a, t, len / 2), inward, 0.2))) inward = [-inward[0], -inward[1]];
            const c = add(add(a, t, 0.12 + P.w / 2 + r() * (len - P.w - 0.24)), inward, 0.03 + P.d / 2);
            if (fits(rectAt(c, t, P.w / 2, P.d / 2), rm.poly)) tries.push({ c, t, yaw: Math.atan2(inward[0], inward[1]) });
            if (tries.length >= (near ? 6 : 1)) break;
        }
        if (!tries.length) return false;
        const best = near ? tries.reduce((p, q) => Math.hypot(q.c[0] - near[0], q.c[1] - near[1]) < Math.hypot(p.c[0] - near[0], p.c[1] - near[1]) ? q : p) : tries[0];
        put(kind, best.c, best.t, best.yaw);
        return true;
    };
    const amid = (rm, kind) => {
        const P = HOME_PIECES[kind], c0 = rm.poly.reduce((s, p) => [s[0] + p[0] / rm.poly.length, s[1] + p[1] / rm.poly.length], [0, 0]), t = rm.rect ? rm.rect.u : U, across = [-t[1], t[0]];
        for (let k = 0; k < 14; k++) {
            const c = add(add(c0, t, (r() - 0.5) * k * 0.25), across, (r() - 0.5) * k * 0.25), reach = P.room ?? 0.1;
            if (!fits(rectAt(c, t, P.w / 2 + reach, P.d / 2 + reach), rm.poly)) continue;
            if (kind === 'table' && fits(rectAt(c, t, HOME_PIECES.rug.w / 2, HOME_PIECES.rug.d / 2), rm.poly)) plan.pieces.push({ kind: 'rug', at: c, yaw: Math.atan2(across[0], across[1]), ...HOME_PIECES.rug, seed: Math.floor(r() * 2 ** 30) + 1 });
            put(kind, c, t, Math.atan2(across[0], across[1]));
            return true;
        }
        return false;
    };
    for (const rm of plan.rooms) {
        const list = [...ROOMS[rm.kind], ...(rm.kind === 'living' && cooking ? ROOMS.cooking : [])];
        for (const [kind, where, share] of list) {
            if (r() >= share) continue;
            if (where === 'middle') amid(rm, kind); else against(rm, kind, where === 'door' ? doors[0].inAt : null);
        }
    }
    // A locked steel cabinet, in about one house in five — put last, and by a die of its own, so that nothing else in
    // any house stands differently for it. Where things are stored if there is such a room, else where one sleeps.
    if (rng((home.seed ?? 1) ^ 0x2f6b9a17)() < CABINETS) {
        const order = ['store', 'bedroom', 'room', 'living', 'kitchen'];
        for (const rm of [...plan.rooms].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))) if (against(rm, 'cabinet')) break;
    }
    return plan;
}

export const insideOf = (plan, x, z) => within(plan.inner, x, z);
// Where a piece stands, on the floor: its four corners. (yaw as plan.pieces have it)
export const footOf = (p) => rectAt(p.at, [Math.cos(p.yaw), -Math.sin(p.yaw)], p.w / 2, p.d / 2);
// Why a piece cannot stand where it is asked to in a house — or null: it can (furnish.js). Inside its walls, not
// across a wall between rooms, the ways in and through kept clear, and not in what else stands there (a rug lies
// under anything, and anything on it). others: the other pieces, as plan.pieces has them.
export function whyNotIn(plan, piece, others = []) {
    const shape = footOf(piece), flat = piece.kind === 'rug';
    if (!shape.every(c => within(plan.inner, c[0], c[1]))) return 'Not through the wall.';
    for (const p of plan.parts) if (over(shape, rectAt(add(p.a, p.dir, p.len / 2), p.dir, p.len / 2, PART / 2 + 0.02))) return 'Not across a wall.';
    if (!flat) {
        for (const d of plan.doors) if (over(shape, rectAt(add(d.at, d.out, -(WALL + 0.55)), d.dir, d.wide / 2 + 0.15, 0.55))) return 'Keep the door clear.';
        for (const p of plan.parts) for (const g of p.gaps) if (over(shape, rectAt(add(p.a, p.dir, (g.u0 + g.u1) / 2), p.dir, (g.u1 - g.u0) / 2 + 0.05, 0.6))) return 'Keep the way through clear.';
    }
    for (const o of others) if (!flat && o.kind !== 'rug' && over(shape, footOf(o))) return 'Something stands there.';
    return null;
}

export function solidsOf(plan, height) {
    const out = [], solid = (outline, base, top, more = {}) => out.push({ outline, base, top, box: boxOf(outline), ...more });
    // A wall but for its doorways: from one way through to the next (each a little wider than it looks, so that a body goes through the middle of it).
    const stretches = (len, gaps, more) => { const list = []; let from = 0; for (const g of gaps) { if (g.u0 - more > from + 0.05) list.push([from, g.u0 - more]); from = Math.max(from, g.u1 + more); } if (len > from + 0.05) list.push([from, len]); return list; };
    const top = Math.max(plan.high, height);   // (the outer walls as high as the house: climbed as they were)
    for (const w of plan.walls) for (const [u0, u1] of stretches(w.len, w.gaps, 0.3)) solid([add(w.a, w.dir, u0), add(w.a, w.dir, u1), add(add(w.a, w.dir, u1), w.out, -WALL), add(add(w.a, w.dir, u0), w.out, -WALL)], 0, top);
    for (const p of plan.parts) for (const [u0, u1] of stretches(p.len, p.gaps, 0.2)) solid(rectAt(add(p.a, p.dir, (u0 + u1) / 2), p.dir, (u1 - u0) / 2, PART / 2), 0, plan.high);
    // The house over one's head, stood on as it was — where it is high enough over the floor that nobody in the room,
    // standing on a chest or jumping, comes near it (core/walk.js takes whoever does for someone inside a wall, and puts them out of it).
    if (height > OVERHEAD + 0.3) solid(plan.outline.map(p => [p[0], p[1]]), Math.max(plan.high, OVERHEAD), height, { mass: true });
    for (const p of plan.pieces) if (HOME_PIECES[p.kind].solid) solid(rectAt(p.at, [Math.cos(p.yaw), -Math.sin(p.yaw)], p.w / 2, p.d / 2), 0, p.h);
    return out;
}
