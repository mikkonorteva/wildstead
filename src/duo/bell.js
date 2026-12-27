// The Big Bell (rules; bellview.js draws it): one bell, two ropes. It swings, and each rope can only be pulled as it comes
// up — first the one, then the other —: in time it goes higher, out of time it is held back. ph: how many swings since it
// began; the west rope is up at every whole one, the east rope half-way between.
import { note } from './pair.js';
export const ROPES = [[-2.3, 1.2], [2.3, 1.2]], NEAR = 1.5, WINDOW = 0.13, GAIN = 0.075;
export const fresh = () => ({ ph: 0, high: 0.06, last: [-1, -1], over: false, pulls: 0, n: 0, log: [] });
export const done = (s) => s.over;
export const beat = (s) => 2.7 - 0.9 * s.high;   // seconds to a swing
export const ropeOf = (p) => { if (!p) return null; const i = ROPES.findIndex(([x, z]) => Math.hypot(p.x - x, p.z - z) < NEAR); return i < 0 ? null : i; };
export const offOf = (ph, rope) => { const v = ph - rope / 2, n = Math.round(v); return [v - n, n]; };   // how far a moment is from when that rope is up, and which time that is
export function step(s, dt, P, acts = []) {
    if (s.over) return; s.ph += dt / beat(s); s.high = Math.max(0.06, s.high - dt * 0.008);
    for (const [side, what, seen] of acts) {
        const r = ropeOf(P[side]); if (what !== 'pull' || r === null) continue;
        const ph = Number.isFinite(seen) && Math.abs(seen - s.ph) < 0.35 ? seen : s.ph, [off, n] = offOf(ph, r);   // (when it was up on the screen of the one who pulled)
        if (Math.abs(off) > WINDOW || s.last[r] === n) { s.high = Math.max(0.06, s.high - 0.09); note(s, 'wrong', r, off > 0 ? 'late' : 'early'); continue; }
        s.last[r] = n; s.pulls++; s.high = Math.min(1, s.high + GAIN * (1.15 - Math.abs(off) / WINDOW * 0.5)); note(s, 'pull', r, s.high);
        if (s.high >= 1) { s.over = true; note(s, 'done', s.pulls); return; }
    }
}
export function helper(s, side, P, mem) {
    const o = P[1 - side], theirs = ropeOf(o), near = (i) => (o ? Math.hypot(o.x - ROPES[i][0], o.z - ROPES[i][1]) : 9), r = theirs !== null ? 1 - theirs : (mem.r ?? (near(0) < near(1) ? 1 : 0)); mem.r = r;
    const to = ROPES[r], mine = ropeOf(P[side]) === r; if (s.over || !mine || theirs === null) return { to: [to[0], to[1] + 0.45], face: to };
    const [off, n] = offOf(s.ph, r); if (off > (mem.off ?? 0) && s.last[r] !== n && off < WINDOW * 0.8 && mem.n !== n) { mem.n = n; mem.off = Math.sin(n * 7.7 + side) * 0.05; return { to: [to[0], to[1] + 0.45], face: to, act: ['pull', s.ph] }; } return { to: [to[0], to[1] + 0.45], face: to };
}
