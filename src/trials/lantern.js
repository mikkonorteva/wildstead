// THE LANTERN: it stands on a pillar four and a half metres high and is not lit. There is a heap of crates and two beams;
// however one gets up there is right. Rules only (lanternview.js draws it).
//
// A court of squares, each so many steps high; a step is what a person can walk up. A crate makes a square a step
// higher; a beam lies over three in a row and makes a step of all three — if it lies steady: on both ends, or on its middle.
export const SIZE = 9, STEP = 0.5, CRATES = 16, BEAMS = 2, PAR = 14;   // (PAR: fewer crates than that it cannot be done with — fewest(), and the test)
export const ROWS = [
    '000000000',
    '0600L0000',
    '000000000',
    '000000000',
    '030000000',
    '005040000',
    '000200000',
    '000000000',
    '000000000',
];
export const PILLAR = 9, REACH = 7;                        // how high it is, and how high one has to stand beside it
const key = (u, v) => v * SIZE + u, inside = (u, v) => u >= 0 && v >= 0 && u < SIZE && v < SIZE;
export const LANTERN = (() => { for (let v = 0; v < SIZE; v++) for (let u = 0; u < SIZE; u++) if (ROWS[v][u] === 'L') return [u, v]; })();
export const base = (u, v) => (ROWS[v][u] === 'L' ? PILLAR : +ROWS[v][u]);
export const LINES = [[1, 0], [0, 1]];
export const cellsOf = (p) => (p.kind === 'crate' ? [p.at] : [-1, 0, 1].map(i => [p.at[0] + LINES[p.way][0] * i, p.at[1] + LINES[p.way][1] * i]));   // (a beam: at is its middle)
// How high each square is, with what has been put there in the order it was put
export function heights(pieces) {
    const h = Array.from({ length: SIZE * SIZE }, (_, i) => base(i % SIZE, Math.floor(i / SIZE)));
    for (const p of pieces) { const c = cellsOf(p), top = Math.max(...c.map(q => h[key(...q)])) + 1; for (const q of c) h[key(...q)] = top; }
    return h;
}
export const heightAt = (h, u, v) => (inside(u, v) ? h[key(u, v)] : 0);
// Why a piece cannot go there, or null. stands: the square somebody stands on
export function whyNot(pieces, p, stands = null) {
    const c = cellsOf(p), h = heights(pieces);
    if (!c.every(q => inside(...q))) return 'It would lie half outside.';
    if (c.some(q => q[0] === LANTERN[0] && q[1] === LANTERN[1])) return 'Not on the lantern.';
    if (stands && c.some(q => q[0] === stands[0] && q[1] === stands[1])) return 'I am standing there.';
    if (pieces.filter(q => q.kind === p.kind).length >= (p.kind === 'crate' ? CRATES : BEAMS)) return p.kind === 'crate' ? 'That was the last crate.' : 'There is no beam left.';
    if (p.kind === 'beam') { const [a, m, b] = c.map(q => h[key(...q)]), top = Math.max(a, m, b); if (m !== top && !(a === top && b === top)) return 'It would tip over: it has to lie on both its ends, or on its middle.'; }
    return null;
}
// The piece that can be taken up from a square: the last one put there, if nothing lies on it anywhere
export function topAt(pieces, u, v) {
    for (let i = pieces.length - 1; i >= 0; i--) { const c = cellsOf(pieces[i]); if (!c.some(q => q[0] === u && q[1] === v)) continue; return pieces.slice(i + 1).some(q => cellsOf(q).some(a => c.some(b => a[0] === b[0] && a[1] === b[1]))) ? -1 : i; }
    return -1;
}
// Everywhere one can walk to from outside, a step up at a time (down is always possible)
export function reached(h) {
    const seen = new Set(), q = [];
    const go = (u, v, from) => { if (!inside(u, v) || seen.has(key(u, v)) || (u === LANTERN[0] && v === LANTERN[1]) || h[key(u, v)] > from + 1) return; seen.add(key(u, v)); q.push([u, v]); };
    for (let i = 0; i < SIZE; i++) { go(i, 0, 0); go(i, SIZE - 1, 0); go(0, i, 0); go(SIZE - 1, i, 0); }
    while (q.length) { const [u, v] = q.shift(), f = h[key(u, v)]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) go(u + a, v + b, f); }
    return seen;
}
export const besideLantern = (u, v) => Math.abs(u - LANTERN[0]) + Math.abs(v - LANTERN[1]) === 1;
export const canLight = (h, u, v) => besideLantern(u, v) && heightAt(h, u, v) >= REACH;
// The fewest crates it can be done with, given so many beams: every way up tried, cheapest first.
export function fewest(beams = BEAMS, rows = null) {
    const B = rows ? (u, v) => (rows[v][u] === 'L' ? PILLAR : +rows[v][u]) : base, L = LANTERN, best = new Map(), heap = [];
    // (level: whether one came to where one is from as high: only then can a beam be laid over that square too, and still be got up on)
    const push = (u, v, h, level, b, cost, way) => { const k = [u, v, h, level, b].join(); if ((best.get(k) ?? 1e9) <= cost) return; best.set(k, cost); heap.push({ k, u, v, h, level, b, cost, way }); };
    for (let i = 0; i < SIZE; i++) for (const [u, v] of [[i, 0], [i, SIZE - 1], [0, i], [SIZE - 1, i]]) for (let h = B(u, v); h <= 1; h++) push(u, v, h, h === 0, 0, h - B(u, v), [[u, v, h]]);
    while (heap.length) {
        let m = 0; for (let i = 1; i < heap.length; i++) if (heap[i].cost < heap[m].cost) m = i;
        const s = heap.splice(m, 1)[0]; if (best.get(s.k) < s.cost) continue;
        if (Math.abs(s.u - L[0]) + Math.abs(s.v - L[1]) === 1 && s.h >= REACH) return { crates: s.cost, beams: s.b, way: s.way };
        const free = (u, v) => inside(u, v) && !(u === L[0] && v === L[1]) && !s.way.some(w => w[0] === u && w[1] === v);
        for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const n = (i) => [s.u + a * i, s.v + c * i];
            if (free(...n(1))) for (let h = B(...n(1)); h <= s.h + 1; h++) push(...n(1), h, s.h >= h, s.b, s.cost + h - B(...n(1)), [...s.way, [...n(1), h]]);
            if (s.b >= beams) continue;
            for (const from of [0, 1]) {   // a beam from under one's feet, or from the next square on
                if (!from && !s.level) continue;
                const c3 = [0, 1, 2].map(i => n(from + i)); if (!c3.slice(from ? 0 : 1).every(q => free(...q))) continue;
                const bs = c3.map((q, i) => (!from && i === 0 ? s.h : B(...q))), lo = Math.max(...bs), laid = c3.map(q => [...q, 0, 'beam']);
                for (let T = from ? lo : s.h; T <= s.h; T++) { if (lo > T) continue; const need = Math.min(T - bs[1], (T - bs[0]) + (T - bs[2])); for (const k of [1, 2]) push(...c3[k], T + 1, true, s.b + 1, s.cost + need, [...s.way, ...laid.map(q => [q[0], q[1], T + 1, 'beam'])]); }
            }
        }
    }
    return null;
}
