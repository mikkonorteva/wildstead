// The Dark (rules; darkview.js draws it): a floor with holes in it that only the light of a lamp shows. One turns the
// lamp, the other walks in its light to the far side — where there is a second lamp, for the one who is left. What lives
// at the sides comes nearer wherever the light is not. North is -z.
import { note } from './pair.js';
export const W = 8, D = 12, CELL = 1.25, HX = W * CELL / 2, HZ = D * CELL / 2, LAMPS = [[0, HZ + 1.7], [0, -HZ - 1.7]], WIDE = 0.23, NEAR = 1.4;
export const HOMES = [[-HX - 0.4, -3], [HX + 0.4, 0.5], [-HX - 0.4, 4]], CREEP = 1.05;
export const FLOORS = [[   // (the north end first)
    '..#..#..', '#.#..#.#', '#...#...', '..#...#.', '.##.#.#.', '...#..#.', '#.#..#..', '....#..#', '.#.#..#.', '#....#..', '..##...#', '#.....#.',
], [
    '#..#..#.', '..#...#.', '.#..#...', '...#..#.', '#.#..#..', '....#..#', '.#.#..#.', '..#..#..', '#...#..#', '..#...#.', '.#..#...', '...#..#.',
]].map(f => f.map(r => [...r].map(c => c === '#')));
export const cellOf = (x, z) => { const i = Math.floor((x + HX) / CELL), j = Math.floor((z + HZ) / CELL); return i < 0 || j < 0 || i >= W || j >= D ? null : [i, j]; };
export const midOf = (i, j) => [(i + 0.5) * CELL - HX, (j + 0.5) * CELL - HZ];
export const fresh = () => ({ over: [false, false], aim: [[0, 0], [0, 0]], on: [false, false], eyes: HOMES.map(p => [...p]), out: [0, 0], n: 0, log: [] });
export const floorOf = (s) => FLOORS[s.over[0] || s.over[1] ? 1 : 0];
export const done = (s) => s.over[0] && s.over[1];
export const lit = (s, x, z, more = 0) => LAMPS.some(([lx, lz], i) => { if (!s.on[i]) return false; const a = Math.atan2(s.aim[i][0] - lx, s.aim[i][1] - lz), b = Math.atan2(x - lx, z - lz); return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < WIDE + more; });
const walks = (s, p) => !!p && Math.abs(p.x) < HX + 0.3 && Math.abs(p.z) < HZ;
export function step(s, dt, P, acts = []) {
    if (done(s)) return;
    LAMPS.forEach(([x, z], i) => { const was = s.on[i]; s.on[i] = P.some(p => p && Math.hypot(p.x - x, p.z - z) < NEAR); if (s.on[i] && !was) note(s, 'lamp', i); });
    for (const [side, what, x, z] of acts) if (what === 'aim' && P[side] && Number.isFinite(x) && Number.isFinite(z)) LAMPS.forEach((l, i) => { if (Math.hypot(P[side].x - l[0], P[side].z - l[1]) < NEAR) s.aim[i] = [x, z]; });
    const floor = floorOf(s), there = [];
    for (const side of [0, 1]) {
        const p = P[side]; s.out[side] = Math.max(0, s.out[side] - dt); if (!p || s.out[side] > 0) continue;
        if (!s.over[side] && p.z < -HZ - 0.2 && Math.abs(p.x) < HX) { s.over[side] = true; note(s, done(s) ? 'done' : 'across', side); if (done(s)) return; s.eyes = HOMES.map(q => [...q]); return; }
        if (!walks(s, p) || s.over[side]) continue;
        const c = cellOf(p.x, p.z), fell = c && floor[c[1]][c[0]], caught = s.eyes.some(e => Math.hypot(e[0] - p.x, e[1] - p.z) < 0.75);
        if (fell || caught) { s.out[side] = 1.2; note(s, fell ? 'fell' : 'caught', side); s.eyes = HOMES.map(q => [...q]); } else there.push(p);
    }
    s.eyes.forEach((e, i) => {
        const p = there.sort((a, b) => Math.hypot(a.x - e[0], a.z - e[1]) - Math.hypot(b.x - e[0], b.z - e[1]))[0], shone = lit(s, e[0], e[1]), to = shone || !p ? HOMES[i] : [p.x, p.z], dx = to[0] - e[0], dz = to[1] - e[1], d = Math.hypot(dx, dz);
        if (d < 0.05) return; const by = Math.min(d, CREEP * (shone ? 1.6 : 1) * dt); s.eyes[i] = [e[0] + dx / d * by, e[1] + dz / d * by];
    });
}
// A way over the floor, from a cell of the south edge (or from where one is): [[i, j], …] to the north edge, or null.
export function wayOver(floor, from = null) {
    const key = (i, j) => j * W + i, seen = new Map(), q = []; for (const [i, j] of from ? [from] : [3, 4, 2, 5, 1, 6, 0, 7].map(i => [i, D - 1])) if (!floor[j][i]) { seen.set(key(i, j), null); q.push([i, j]); }
    while (q.length) { const [i, j] = q.shift(); if (j === 0) { const out = []; for (let k = key(i, j); k !== null; k = seen.get(k)) out.unshift([k % W, Math.floor(k / W)]); return out; } for (const [u, v] of [[i, j - 1], [i - 1, j], [i + 1, j], [i, j + 1]]) if (u >= 0 && v >= 0 && u < W && v < D && !floor[v][u] && !seen.has(key(u, v))) { seen.set(key(u, v), key(i, j)); q.push([u, v]); } }
    return null;
}
export function helper(s, side, P, mem, dt) {
    const me = P[side], o = P[1 - side]; if (!me || done(s)) return {};
    const at = (p, i) => p && Math.hypot(p.x - LAMPS[i][0], p.z - LAMPS[i][1]) < NEAR, turns = (i) => {
        // the light on whoever walks, a little ahead of them — or on what has come too near
        mem.t = (mem.t ?? 0) - dt; if (mem.t > 0) return { to: LAMPS[i], face: s.aim[i] }; mem.t = 0.12;
        const p = walks(s, o) ? o : null, e = p && s.eyes.map(q => [q, Math.hypot(q[0] - p.x, q[1] - p.z)]).sort((a, b) => a[1] - b[1])[0], ahead = i ? 0.8 : -0.8, aim = !p ? [o ? Math.max(-HX, Math.min(HX, o.x)) : 0, i && o && o.z > 0 ? HZ - 0.6 : HZ - 2] : e[1] < 2.7 && !lit(s, ...e[0]) ? [(e[0][0] * 2 + p.x) / 3, (e[0][1] * 2 + p.z) / 3] : [p.x, p.z + (i ? -0.8 : ahead)];
        return { to: LAMPS[i], act: ['aim', ...aim], face: aim };
    };
    if (s.over[side]) return at(me, 1) ? turns(1) : { to: LAMPS[1] };
    if (!s.over[1 - side]) { mem.lone = at(o, 0) ? (mem.lone ?? 0) + dt : 0; if (mem.lone > 1.5) mem.walk = true; if (!mem.walk) return at(me, 0) ? turns(0) : at(o, 0) ? { to: [2.4, HZ + 1.4] } : { to: LAMPS[0] }; }
    // one's own turn to walk: from cell to cell, only where the light is
    const lamp = s.over[1 - side] ? 1 : 0, c = cellOf(me.x, me.z); if (s.out[side] > 0) return { to: [0, HZ + 1.6] };
    if (!c && me.z < 0) return { to: [me.x, -HZ - 0.9] };
    if (!c) { const way = wayOver(floorOf(s)), p = midOf(...way[0]); if (me.z < HZ + 0.2 && Math.abs(me.x - p[0]) > 0.2) return { to: [p[0], HZ + 0.5] }; if (Math.abs(me.x - p[0]) > 0.15) return { to: [p[0], HZ + 0.6] }; return s.on[lamp] && lit(s, ...p) ? { to: p, pace: 2 } : { to: [p[0], HZ + 0.5] }; }
    const mid = midOf(...c), here = Math.hypot(mid[0] - me.x, mid[1] - me.z) < 0.12, way = wayOver(floorOf(s), c); if (!here && !mem.to) return { to: mid, pace: 2 };
    if (mem.to && Math.hypot(mem.to[0] - me.x, mem.to[1] - me.z) > 0.1) return { to: mem.to, pace: 2 }; mem.to = null;
    const next = way?.[1] ? midOf(...way[1]) : [me.x, -HZ - 0.9]; if (s.on[lamp] && (lit(s, ...next) || !way?.[1])) { mem.to = next; return { to: next, pace: 2 }; } return { to: mid, pace: 2 };
}
