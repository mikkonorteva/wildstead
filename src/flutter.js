// The small life of an island (Mikko 29.12.2026: "lisää vaan"): butterflies at the flowers, dragonflies at the reeds, gulls
// on the stones out in the shallows, crabs on the beach, leaves on the wind, fireflies in the dark. Each lives where
// what it likes grows (verdure.js), so a new island has its own by itself. The cold ones up north have crows, and little
// else. They are only to be looked at: nothing here is caught, sent to anyone or in anybody's way.
// Rules only: nothing here knows about the screen (flutterview.js draws it).
//
//   settle(l, grown, world)   who lives there → [{ kind, at: [x, z], seed, colour, … }]
//       grown: what grows there (verdure.js growing); world: { trees: [[x, z, kind, height, radius]], shore(x, z), share: 0…1 }
//   step(life, now, put)      where each is now: put(kind, x, y, z, yaw, tilt, roll, beat, fold, size, colour) for each to be seen
//       now: { t: seconds, seconds: since the last, eye: [x, z], me: [x, z] or null, hour, rain, groundAt(x, z), sea, sand(x, z) }
//       → what took fright and flew up just now: [[kind, [x, z]], …]
import { moodOf } from './verdure.js';
export const SMALL = ['butterfly', 'dragonfly', 'gull', 'crow', 'crab', 'leaf', 'firefly'];
export const MOST = { butterfly: 90, dragonfly: 30, gull: 14, crow: 9, crab: 30, leaf: 160, firefly: 110 };   // seen at once
const LIVE = { butterfly: 320, dragonfly: 50, gull: 14, crow: 9, crab: 70, leaf: 700, firefly: 340 };   // on the whole island
const BIG = { butterfly: 1.2, dragonfly: 1.2, gull: 1.05, crow: 0.8, crab: 1.15, leaf: 1.5, firefly: 1.9 };
const SEEN = { butterfly: 45, dragonfly: 45, gull: 170, crow: 170, crab: 45, leaf: 55, firefly: 50 };   // how far from where one looks
const APART = { butterfly: 2.6, dragonfly: 3, gull: 13, crow: 16, crab: 3.6, firefly: 2 };

const hash = (x, z, s) => { let h = Math.imul(Math.floor(x * 16), 73856093) ^ Math.imul(Math.floor(z * 16), 19349663) ^ Math.imul(s | 0, 83492791); h = Math.imul(h ^ (h >>> 13), 0x5bd1e995); h = Math.imul(h ^ (h >>> 15), 0x27d4eb2d); return ((h ^ (h >>> 14)) >>> 0) / 4294967296; };
const sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const { sin, cos, hypot, atan2, max, min, floor, PI } = Math;
const WINGS = [0xf7d24c, 0xfaf6e6, 0xf0903c, 0x7fb4f2, 0xf29bb8], DARTS = [0x3fbfd0, 0xe8604c, 0x4fa86a];
const LEAF = { cherry: [0xf7b6cf, 0xfbd3e0], birch: [0xe8c95a, 0xb9c95e], other: [0x9cc860, 0xe0b850, 0x7fb258] }, DRY = [0xa58f62, 0x8c7a58];

export function settle(l, grown, world) {
    const cold = moodOf(l).dry > 0.5, share = world.share ?? 1, out = [], had = {};
    const add = (kind, x, z, more = {}) => {
        const of = (had[kind] ??= []); if (of.length >= floor(LIVE[kind] * share)) return;
        if (APART[kind] && of.some(o => hypot(o.at[0] - x, o.at[1] - z) < APART[kind])) return;
        const c = { kind, at: [x, z], seed: hash(x, z, 9), colour: 0xffffff, ...more }; of.push(c); out.push(c);
    };
    // a few that go where one goes: round and round, high up, over wherever one is looking
    for (let n = 0; n < 4; n++) add(cold ? 'crow' : 'gull', l.x0 + l.wide * (0.2 + 0.2 * n), l.z0 + l.deep * (0.8 - 0.2 * n), { roams: true, up: true, k: 1, till: 1e12, over: 10 + 4 * n, seed: 0.13 + 0.24 * n });
    // gone through in an order of its own, so that they are spread over the island and not all in the corner that comes first
    for (const [what, x, z, big] of [...grown].map(e => [hash(e[1], e[2], 1), e]).sort((a, b) => a[0] - b[0]).map(e => e[1])) {
        const r = hash(x, z, 2);
        if (!cold && (what === 'daisies' || what === 'spires')) add('butterfly', x, z, { colour: WINGS[floor(r * WINGS.length)], high: what === 'spires' ? 0.8 : 0.42 });
        if (!cold && what === 'reeds') add('dragonfly', x, z, { colour: DARTS[floor(r * DARTS.length)] });
        if (what === 'stone' && world.shore(x, z) < -0.4 && !cold) add('gull', x, z, { top: [-0.24 * big, 0.78 * big + 0.08], up: r < 0.45, k: r < 0.45 ? 1 : 0, till: 0, over: 9 + r * 9 });
        if (cold && (what === 'stone' || what === 'log') && world.shore(x, z) > 0) add('crow', x, z, { top: [-9, (what === 'log' ? 0.36 : 0.76) * big + 0.06], up: r < 0.35, k: r < 0.35 ? 1 : 0, till: 0, over: 8 + r * 8 });
        if (what === 'shells' || what === 'weed') add('crab', x, z, { p: [x, z], to: null, yaw: r * 6.28, wait: r * 6, hid: 0 });
        if (!cold && (what === 'fern' || what === 'leaves' || what === 'reeds')) add('firefly', x, z);
    }
    for (const [x, z, kind, tall, wide] of world.trees) for (let n = 0; n < 5; n++) { const c = cold ? DRY : LEAF[kind] ?? LEAF.other; add('leaf', x, z, { seed: hash(x, z, 20 + n), colour: c[floor(hash(x, z, 30 + n) * c.length)], tall: tall ?? 6, wide: wide ?? 2.5 }); }
    return out;
}

const within = (h, a, b) => (a < b ? h >= a && h < b : h >= a || h < b);
const about = new Map();   // how much of each kind there is out now, 0…1: they come and go with the hour and the rain, not at once
export function step(life, now, put) {
    const { t, seconds: s, eye, me, hour, rain, groundAt, sea } = now, fled = [];
    const out = { butterfly: !rain && within(hour, 6.5, 19.5), dragonfly: !rain && within(hour, 7.5, 19.5), firefly: !rain && within(hour, 20, 4.5), roams: within(hour, 5, 21) };
    for (const k in out) { const was = about.get(k) ?? +out[k]; about.set(k, max(0, min(1, was + (out[k] ? s : -s) / 3))); }
    const floorAt = (x, z) => max(groundAt(x, z), sea);
    for (const c of life) {
        if (c.roams) { const dx = eye[0] - c.at[0], dz = eye[1] - c.at[1], d = hypot(dx, dz), go = d > 75 ? d - 60 : d > 6 ? min(d - 6, (d > 25 ? 5 : 2) * s) : 0; if (go > 0) c.at = [c.at[0] + dx / d * go, c.at[1] + dz / d * go]; }
        const { kind, seed } = c, [hx, hz] = c.at, far = hypot(hx - eye[0], hz - eye[1]), a = t + seed * 1000;
        const size = BIG[kind] * min(1, (SEEN[kind] - far) / 5) * (about.get(c.roams ? 'roams' : kind) ?? 1);
        if (size <= 0) { c.was = null; continue; }
        const near = me ? hypot((c.p?.[0] ?? hx) - me[0], (c.p?.[1] ?? hz) - me[1]) : 1e9;
        const heading = (x, z) => { if (c.was) { const dx = x - c.was[0], dz = z - c.was[1]; if (hypot(dx, dz) > 0.0015) { const to = atan2(dx, dz); let d = to - (c.yaw ?? to); d = atan2(sin(d), cos(d)); c.yaw = (c.yaw ?? to) + d * min(1, s * 7); } } c.was = [x, z]; return c.yaw ?? seed * 6.28; };
        if (kind === 'butterfly') {   // about its flower, down on it for a while, and up when one comes by
            c.shy = max(0, min(1, (c.shy ?? 0) + (near < 2.2 ? s * 3 : -s / 3)));
            const sits = sm((sin(a * 0.23) - 0.35) / 0.2) * (1 - sm(c.shy * 3)), up = 1 - sits, w = 1.5 + seed * 1.6;
            const ax = me && near > 0.05 ? (hx - me[0]) / near : 1, az = me && near > 0.05 ? (hz - me[1]) / near : 0;
            const x = hx + up * (sin(a * 0.53) * w + sin(a * 1.37) * 0.5) + ax * sm(c.shy) * 1.6, z = hz + up * (cos(a * 0.41) * w + sin(a * 1.71) * 0.5) + az * sm(c.shy) * 1.6;
            const y = floorAt(x, z) + c.high + up * (0.45 + 0.3 * sin(a * 0.9) + 0.1 * sin(a * 6.3)) + sm(c.shy) * 0.9;
            put(kind, x, y, z, heading(x, z), 0.15 * up, 0, sits > 0.6 ? 1.05 + 0.3 * sin(a * 2.4) : 0.25 + 0.95 * sin(a * 21), 0, size, c.colour);
        } else if (kind === 'dragonfly') {   // still in the air, and then somewhere else
            const n = floor(a / 1.7), u = sm((a / 1.7 - n) * 4.5), spot = (i) => { const q = hash(seed * 99, i, 3) * 6.283, d = 0.6 + 3 * hash(seed * 99, i, 4); return [hx + cos(q) * d, hz + sin(q) * d, 0.6 + 0.8 * hash(seed * 99, i, 5)]; };
            const p = spot(n - 1), q = spot(n), x = p[0] + (q[0] - p[0]) * u, z = p[1] + (q[1] - p[1]) * u, y = floorAt(x, z) + p[2] + (q[2] - p[2]) * u + 0.04 * sin(a * 3);
            put(kind, x, y, z, heading(x, z), 0, 0, 0.3 * sin(a * 47), 0, size, c.colour);
        } else if (kind === 'gull' || kind === 'crow') {   // on its stone, or round and round above it
            const night = !within(hour, 5, 21);
            if (near < 7 && !c.up && !night) { c.up = true; c.till = t + 16 + seed * 14; fled.push([kind, [hx, hz]]); }
            if (c.up && t > c.till && (c.till || night)) { if (near > 13) { c.up = false; c.till = t + 20 + seed * 40; } }
            else if (!c.up && c.till && t > c.till && !night) { c.up = true; c.till = t + 18 + seed * 25; }
            if (!c.till) c.till = t + 6 + seed * 50;
            c.k = max(0, min(1, c.k + (c.up ? s : -s) / 3));
            const k = sm(c.k), r = c.over, side = seed < 0.5 ? 1 : -1, w = a * 5.2 / r * side, rest = max(groundAt(hx, hz), sea + (c.top?.[0] ?? 0)) + (c.top?.[1] ?? 0);   // (on top of its stone, as deep as that stands: verdureview.js)
            const x = hx + k * (cos(w) * r + 3 * sin(a * 0.13)), z = hz + k * (sin(w) * r + 3 * cos(a * 0.17)), y = rest + k * (4.6 + 3.2 * seed + 0.6 * sin(a * 0.31));
            const air = min(1, c.k * 5), work = max(sm((sin(a * 0.47) - 0.1) / 0.4), c.k < 1 ? 1 : 0);
            if (air < 0.05) { c.was = null; c.yaw = seed * 6.28 + 0.7 * sin(floor(a / 3.1) * 2.3); }
            put(kind, x, y, z, air < 0.05 ? c.yaw : heading(x, z), air * (c.k < 1 ? (c.up ? -0.25 : 0.2) : 0), air * -0.32 * side * k, air * (0.1 + work * 0.6 * sin(a * 8.5)), 1 - air, size, c.colour);
        } else if (kind === 'crab') {   // sideways, and into the sand when one comes too near
            const scared = near < 3.2;
            if (scared && c.hid < 1) { if (!c.run) { c.run = 1; c.to = null; } }
            if (scared) c.wait = 5 + seed * 5; else c.wait -= s;
            const pace = scared ? 2.1 : 0.55, [x0, z0] = c.p;
            if (scared && !c.to && c.hid === 0) { const q = atan2(z0 - me[1], x0 - me[0]) + (seed - 0.5) * 1.6; c.to = [x0 + cos(q) * 2.2, z0 + sin(q) * 2.2]; }
            else if (!scared) { c.run = 0; if (!c.to && c.wait <= 0 && c.hid === 0) { const n = floor(a), q = hash(seed * 77, n, 6) * 6.283, d = 0.4 + 1.6 * hash(seed * 77, n, 7); c.to = [hx + cos(q) * d, hz + sin(q) * d]; c.wait = 1.5 + 5 * hash(seed * 77, n, 8); } }
            if (c.to) {
                const dx = c.to[0] - x0, dz = c.to[1] - z0, d = hypot(dx, dz), go = min(d, pace * s), x = x0 + (d ? dx / d * go : 0), z = z0 + (d ? dz / d * go : 0);
                if (d < 0.03 || !now.sand(x, z)) { c.to = null; if (scared) c.dig = true; } else { c.p = [x, z]; const yaw = atan2(dx, dz) + PI / 2; c.yaw += atan2(sin(yaw - c.yaw), cos(yaw - c.yaw)) * min(1, s * 12); }
            }
            if (c.dig && !scared && c.wait <= 0) c.dig = false;
            c.hid = max(0, min(1, c.hid + (c.dig ? s * 2.5 : -s * 1.2)));
            if (c.hid < 1) put(kind, c.p[0], floorAt(...c.p) - 0.24 * sm(c.hid), c.p[1], c.yaw + (c.hid ? 0.3 * sin(a * 30) * sm(c.hid) : 0), 0, 0, c.to ? 0.5 * sin(a * 26) : 0, 0, size, c.colour);
        } else if (kind === 'leaf') {   // off its tree, along with the wind, and down
            const every = 10 + seed * 14, n = floor(a / every), u = (a - n * every) / (5 + seed * 3); if (u >= 1) continue;
            const q = hash(seed * 55, n, 1) * 6.283, d = c.wide * (0.4 + 0.5 * hash(seed * 55, n, 2)), drop = c.tall * (0.5 + 0.25 * hash(seed * 55, n, 3)), v = min(1, u / 0.86), sway = (1 - v * 0.6) * 0.6;
            const x = hx + cos(q) * d + 0.8 * drop * 1.1 * v + sin(a * 1.9) * sway, z = hz + sin(q) * d + 0.5 * drop * 1.1 * v + cos(a * 1.6) * sway, low = floorAt(x, z) + 0.05;
            const y = max(low, low + drop * (1 - v) + 0.2 * sin(a * 2.7) * (1 - v));
            put(kind, x, y, z, a * 1.3 * (v < 1 ? 1 : 0) + seed * 6, v < 1 ? 0.9 * sin(a * 2.3) : 0, v < 1 ? 0.9 * cos(a * 1.7) : 0, 0.25, 0, size * min(1, u * 12) * min(1, (1 - u) * 12), c.colour);
        } else {   // a firefly: on, and off
            const x = hx + 1.5 * sin(a * 0.31) + 0.5 * sin(a * 0.83), z = hz + 1.5 * cos(a * 0.27) + 0.5 * cos(a * 0.71), lit = sm((sin(a * 1.15) + 0.25) / 0.7);
            if (lit > 0.02) put(kind, x, floorAt(x, z) + 0.8 + 0.4 * sin(a * 0.43), z, 0, 0, 0, 0, 0, size * lit, c.colour);
        }
    }
    return fled;
}
