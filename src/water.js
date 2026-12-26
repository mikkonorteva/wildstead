// The waters of the country (Mikko 29.11.2026: "pitäisi olla jokia joiden yli pitäisi rakentaa ehkä siltoja yms?
// isoja vesistöjä"): a river that comes down past the village and on towards Orrery, a beck that joins it, and
// lakes. All of it lies at one level (LEVEL): where the country is cut down below that, there is water. The river
// divides the country — one gets over it where a path does (by the old town's bridge), and nowhere else: the
// deep of it is not walked into.
// Rules only: nothing here knows about the screen (waterview.js draws it; eco.js cuts the country to it).
//
//   LEVEL                     how high the water lies, metres (the village stands at 0)
//   COURSES                   [{ id, name, kind: 'river' | 'lake', rate: metres a second, line: [{ x, z, hw, s }], caps: [bool, bool], sink }]
//                             line: its middle, a point every few metres — hw: half its width there, s: how far along
//   shoreFar(x, z)            → metres to the nearest water's edge: negative in the water (how far in)
//   BRIDGES                   [{ at, dir, long, half, course }]   where a path between villages crosses a river
//   carved(h, x, z)           → the height of the country there, cut to the water: its bed, its banks, the valley it runs in
//   deepSolids()              → the deep water, as what is in the way: [{ outline, base, top, box }]   (core/solids.js)
import { settled } from './village.js';
import { ISLE } from './place.js';
import { DECKS, LANDS, shoreOf } from './isle/isle.js';

export const LEVEL = -0.45;
const DEEP = 3, VALLEY = 30, STEP = 6, CELL = 80;
const smooth = (t) => t * t * (3 - 2 * t), ramp = (a, b, v) => smooth(Math.max(0, Math.min(1, (v - a) / (b - a))));

// Each as it was drawn on the map: [x, z, half its width].
const DRAWN = [
    { id: 'wend', name: 'The Wend', kind: 'river', rate: 1.5, caps: [false, false], sink: 0,
        pts: [[-1150, 300, 10], [-900, 235, 10], [-700, 285, 9], [-520, 245, 9], [-360, 190, 8], [-230, 146, 8], [-110, 126, 8], [10, 128, 9], [125, 142, 9], [240, 124, 9], [325, 84, 14], [400, 52, 34], [472, 46, 30], [545, 72, 13], [680, 112, 10], [860, 62, 11], [1150, 92, 12]] },
    { id: 'beck', name: 'Cold Beck', kind: 'river', rate: 2.1, caps: [true, false], sink: 0.02,
        pts: [[-470, 760, 5], [-432, 560, 5.5], [-402, 400, 6], [-382, 290, 6], [-362, 196, 6]] },
    { id: 'tarn', name: 'Mirror Tarn', kind: 'lake', rate: 0, caps: [true, true], sink: 0,
        pts: [[150, -232, 36], [185, -240, 40], [215, -236, 30]] },
    { id: 'mere', name: 'Far Mere', kind: 'lake', rate: 0, caps: [true, true], sink: 0,
        pts: [[-418, -332, 44], [-452, -384, 50], [-446, -446, 34]] },
];

// A line drawn through its points (Catmull-Rom), a point every STEP metres or so.
function lineOf(pts) {
    const out = [], P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
    for (let i = 0; i + 1 < pts.length; i++) {
        const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / STEP));
        for (let j = 0; j < n + (i + 2 === pts.length ? 1 : 0); j++) {
            const t = j / n, t2 = t * t, t3 = t2 * t, at = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
            out.push({ x: at(0), z: at(1), hw: Math.max(2, at(2)), s: 0 });
        }
    }
    for (let i = 1; i < out.length; i++) out[i].s = out[i - 1].s + Math.hypot(out[i].x - out[i - 1].x, out[i].z - out[i - 1].z);
    return out;
}
export const COURSES = (ISLE ? [] : DRAWN).map(   // (the island's: the sea all round and the streams, one sheet — isle.js, waterview.js)
    ({ pts, ...c }) => ({ ...c, line: lineOf(pts) }));

// Every stretch of every water, found by the square of the country it lies near.
const near = new Map(), keyOf = (i, j) => i * 4096 + j;
COURSES.forEach((c, ci) => {
    for (let k = 0; k + 1 < c.line.length; k++) {
        const a = c.line[k], b = c.line[k + 1], reach = Math.max(a.hw, b.hw) + VALLEY + 2;
        for (let i = Math.floor((Math.min(a.x, b.x) - reach) / CELL); i <= Math.floor((Math.max(a.x, b.x) + reach) / CELL); i++)
            for (let j = Math.floor((Math.min(a.z, b.z) - reach) / CELL); j <= Math.floor((Math.max(a.z, b.z) + reach) / CELL); j++) { const key = keyOf(i, j); if (!near.has(key)) near.set(key, []); near.get(key).push([ci, k]); }
    }
});
export function shoreFar(x, z) {
    if (ISLE) return shoreOf(x, z);
    const list = near.get(keyOf(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (!list) return VALLEY + 1;
    let best = VALLEY + 1;
    for (const [ci, k] of list) {
        const a = COURSES[ci].line[k], b = COURSES[ci].line[k + 1], ex = b.x - a.x, ez = b.z - a.z, u = Math.max(0, Math.min(1, ((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez || 1)));
        const d = Math.hypot(x - a.x - ex * u, z - a.z - ez * u) - (a.hw + (b.hw - a.hw) * u);
        if (d < best) best = d;
    }
    return best;
}

// Where a path crosses a river: a bridge — the old town's, still standing. Its deck is the path's own surface (the
// path runs level across: core/roads.js); under it the river is as deep as anywhere.
//   BRIDGES   [{ at: [x, z], dir: [x, z] (along the deck), long, half, course }]   long: from end to end; half: half its width
export const DECK = 2.3;
export const BRIDGES = ISLE ? DECKS : (() => {
    const out = [], { paths } = settled();
    const cross = (a, b, c, d) => { const rx = b[0] - a[0], rz = b[1] - a[1], sx = d[0] - c[0], sz = d[1] - c[1], den = rx * sz - rz * sx; if (Math.abs(den) < 1e-9) return null; const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / den, u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + rx * t, a[1] + rz * t, u] : null; };
    for (const c of COURSES.filter(c => c.kind === 'river')) for (let k = 0; k + 1 < c.line.length; k++) {
        const a = c.line[k], b = c.line[k + 1];
        for (const line of paths) for (let i = 0; i + 1 < line.length; i++) {
            const at = cross(line[i], line[i + 1], [a.x, a.z], [b.x, b.z]);
            if (!at || out.some(f => Math.hypot(f.at[0] - at[0], f.at[1] - at[1]) < 20)) continue;
            const n = Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]) || 1, dir = [(line[i + 1][0] - line[i][0]) / n, (line[i + 1][1] - line[i][1]) / n];
            const rn = Math.hypot(b.x - a.x, b.z - a.z) || 1, sin = Math.abs(dir[0] * (b.z - a.z) / rn - dir[1] * (b.x - a.x) / rn), hw = a.hw + (b.hw - a.hw) * at[2];
            out.push({ at: [at[0], at[1]], dir, long: 2 * (hw / Math.max(0.5, sin) + DECK + 2.5), half: DECK, course: c.id });
        }
    }
    return out;
})();
// How far a place is from a bridge's deck, along it and across it (metres from its middle line): → [along, across, bridge] of the nearest, or null.
export function onBridge(x, z, beside = 0) {
    for (const g of BRIDGES) { const dx = x - g.at[0], dz = z - g.at[1], along = dx * g.dir[0] + dz * g.dir[1], across = -dx * g.dir[1] + dz * g.dir[0]; if (Math.abs(along) <= g.long / 2 + beside && Math.abs(across) <= g.half + beside) return [along, across, g]; }
    return null;
}

export function carved(h, x, z) {
    const d = shoreFar(x, z);
    if (d > VALLEY) return h;
    if (d <= 0) return LEVEL - 0.15 - Math.min(DEEP, -d * 0.55);
    return Math.min(h, 0.2 + (h - 0.2) * ramp(0, VALLEY, d));   // the valley: its banks come down to the water
}

// The island's water, as what is in the way: every square metre of it too deep to wade, in as few boxes as they go
// into — and open where a deck is; each deck a mass one walks on the top of, the bridges with a rail along each side.
function isleSolids() {
    const WADE = -1.3, out = [], base = LEVEL - DEEP - 4;
    const box = (a, b, c, d, lo, hi) => out.push({ outline: [[a, b], [c, b], [c, d], [a, d]], base: lo, top: hi, box: [a, b, c, d] });
    for (const { x0, z0, wide, deep } of LANDS) {
    const shut = (i, j) => { const x = x0 + i + 0.5, z = z0 + j + 0.5; return shoreOf(x, z) < WADE && !DECKS.some(g => { const dx = x - g.at[0], dz = z - g.at[1]; return Math.abs(dx * g.dir[0] + dz * g.dir[1]) < g.long / 2 + 0.5 && Math.abs(-dx * g.dir[1] + dz * g.dir[0]) < g.half + 0.4; }); };
    let open = new Map();   // the runs of the row before: 'from,to' → the row it began in
    for (let j = 0; j <= deep; j++) {
        const now = new Map();
        if (j < deep) for (let i = 0; i < wide; i++) { if (!shut(i, j)) continue; const from = i; while (i < wide && shut(i, j)) i++; const k = from + ',' + i; now.set(k, open.get(k) ?? j); }
        for (const [k, since] of open) if (!now.has(k)) { const [a, b] = k.split(',').map(Number); box(x0 + a, z0 + since, x0 + b, z0 + j, base, LEVEL + 40); }
        open = now;
    }
    }
    for (const g of DECKS) {
        const on = (a0, a1, c0, c1, lo, hi) => { const P = (al, ac) => [g.at[0] + g.dir[0] * al - g.dir[1] * ac, g.at[1] + g.dir[1] * al + g.dir[0] * ac], p = P(a0, c0), q = P(a1, c1); box(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1]), lo, hi); };
        const L = g.long / 2, H = g.half;
        on(-L, L, -H, H, base, DECK_TOP);
        if (g.kind === 'bridge') for (const s of [-1, 1]) on(-L + 0.6, L - 0.6, s * H - 0.1, s * H + 0.1, DECK_TOP, DECK_TOP + 1);
    }
    return out;
}
export const DECK_TOP = 0.25;   // how high the boards of the island's bridges and its pier are
// How high the boards are at a place, where there are any over the water or the bank — or far below everything.
export function deckAt(x, z) {
    if (ISLE) for (const g of DECKS) { const dx = x - g.at[0], dz = z - g.at[1]; if (Math.abs(dx * g.dir[0] + dz * g.dir[1]) <= g.long / 2 && Math.abs(-dx * g.dir[1] + dz * g.dir[0]) <= g.half) return DECK_TOP; }
    return -1e4;
}
export function deepSolids() {
    if (ISLE) return isleSolids();
    const out = [], IN = 0.9, solid = (pts) => out.push({ outline: pts, base: LEVEL - DEEP - 3, top: LEVEL + 40, box: [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))] });
    for (const c of COURSES) {
        const L = c.line, side = (k) => { const a = L[Math.max(0, k - 1)], b = L[Math.min(L.length - 1, k + 1)], n = Math.hypot(b.x - a.x, b.z - a.z) || 1; return [-(b.z - a.z) / n, (b.x - a.x) / n]; };
        for (let k = 0; k + 1 < L.length; k++) {
            const a = L[k], b = L[k + 1], wa = a.hw - IN, wb = b.hw - IN, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
            if (wa < 0.8 || wb < 0.8 || onBridge(mx, mz, STEP * 0.75)) continue;   // (under a bridge and right beside it: the bridge's own, below)   // (IN: so near the shore that one is stopped while the bed is still shallow — core/walk.js lets what is deep under ground through)
            const na = side(k), nb = side(k + 1);
            solid([[a.x - na[0] * wa, a.z - na[1] * wa], [b.x - nb[0] * wb, b.z - nb[1] * wb], [b.x + nb[0] * wb, b.z + nb[1] * wb], [a.x + na[0] * wa, a.z + na[1] * wa]]);
        }
        c.caps.forEach((cap, e) => {   // a rounded end: the deep of it reaches a little past the last point
            if (!cap) return;
            const p = L[e ? L.length - 1 : 0], q = L[e ? L.length - 2 : 1], w = p.hw - IN, n = Math.hypot(p.x - q.x, p.z - q.z) || 1, t = [(p.x - q.x) / n, (p.z - q.z) / n];
            if (w < 0.8) return;
            solid([[p.x - t[1] * w, p.z + t[0] * w], [p.x + t[0] * w * 0.72 - t[1] * w * 0.68, p.z + t[1] * w * 0.72 + t[0] * w * 0.68], [p.x + t[0] * w * 0.72 + t[1] * w * 0.68, p.z + t[1] * w * 0.72 - t[0] * w * 0.68], [p.x + t[1] * w, p.z - t[0] * w]]);
        });
    }
    // A bridge: its deck a mass one walks on the top of; a rail along each side; and the water right beside it, which
    // the stretches above left open, shut again.
    for (const g of BRIDGES) {
        const P = (al, ac) => [g.at[0] + g.dir[0] * al - g.dir[1] * ac, g.at[1] + g.dir[1] * al + g.dir[0] * ac], box = (a0, a1, c0, c1, base, top) => { const pts = [P(a0, c0), P(a1, c0), P(a1, c1), P(a0, c1)]; out.push({ outline: pts, base, top, box: [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))] }); };
        const L = g.long / 2, H = g.half, wet = L - DECK - 2.5 - 0.9;   // (wet: how far out from its middle the deep water is, along the deck)
        box(-L, L, -H, H, LEVEL - DEEP - 3, -0.02);
        for (const s of [-1, 1]) { box(-L + 0.6, L - 0.6, s * H - 0.12, s * H + 0.12, -0.02, 1.15); box(-wet, wet, s * (H + 0.14), s * (H + STEP * 1.6), LEVEL - DEEP - 3, LEVEL + 40); }
    }
    return out;
}
