// The Piano (rules; pianoview.js draws it): two carry a piano by its ends through a garden of hedges to a stage. It goes
// where their two bodies go; the ways through are just wide enough for it lengthwise, and there is a flowerpot on either
// side of each. North is -z. Metres from the middle.
import { note } from './pair.js';
export const LONG = 2.6, SLACK = 0.45, FIELD = { x: 6, z: 10 }, STAGE = [-1.7, -9.6, 1.7, -7.0], START = { at: [-3, 7.9], a: 0 }, MOST = 6, REACH = 2.3;
const G = 1.1, hedge = (z, gap) => [[-6, z - 0.25, gap - G, z + 0.25], [gap + G, z - 0.25, 6, z + 0.25]], cross = (z0, z1, gap) => [[-0.25, z0, 0.25, gap - G], [-0.25, gap + G, 0.25, z1]];
export const HEDGES = [...hedge(5.5, -3), ...hedge(-0.5, 3), ...hedge(-6, -3), ...cross(-0.25, 5.25, 2.5), ...cross(-5.75, -0.75, -3.25)];
const by = (x, z, along) => (along ? [[x, z - 0.92], [x, z + 0.92]] : [[x - 0.92, z], [x + 0.92, z]]);
export const POTS = [...by(-3, 5.5), ...by(0, 2.5, true), ...by(3, -0.5), ...by(0, -3.25, true), ...by(-3, -6), [-5.4, 1.2], [-1, 4.7], [5.4, 4.4], [4.9, -4.9], [1, -1.4]];
// held: which end each of the two has (0 the front, 1 the back) or null
export const fresh = () => ({ at: [...START.at], a: START.a, held: [null, null], broken: [], far: 0, over: false, n: 0, log: [] });
export const endOf = (s, e) => { const k = (e ? -1 : 1) * LONG / 2; return [s.at[0] + Math.sin(s.a) * k, s.at[1] - Math.cos(s.a) * k]; };
export const carried = (s) => s.held[0] !== null && s.held[1] !== null;
export const done = (s) => s.over;
const hits = (s, [x, z]) => { const dx = x - s.at[0], dz = z - s.at[1], along = dx * Math.sin(s.a) - dz * Math.cos(s.a), side = dx * Math.cos(s.a) + dz * Math.sin(s.a); return Math.hypot(Math.max(0, Math.abs(along) - 0.85), Math.max(0, Math.abs(side) - 0.36)) < 0.2; };
export function step(s, dt, P, acts = []) {
    for (const [side, what] of acts) if (what === 'hold' && !s.over && P[side]) {
        if (s.held[side] !== null) { s.held[side] = null; note(s, 'down'); continue; }
        const far = [0, 1].map(e => (s.held[1 - side] === e ? Infinity : Math.hypot(P[side].x - endOf(s, e)[0], P[side].z - endOf(s, e)[1]))), e = far[0] <= far[1] ? 0 : 1;
        if (far[e] > REACH) note(s, 'far', side); else { s.held[side] = e; note(s, 'hold', side); if (carried(s)) { s.rest = 0.8; note(s, 'up'); } }
    }
    for (const side of [0, 1]) if (!P[side] && s.held[side] !== null) s.held[side] = null;
    if (!carried(s) || s.over) return;
    const F = P[s.held.indexOf(0)], B = P[s.held.indexOf(1)], dx = F.x - B.x, dz = F.z - B.z, d = Math.hypot(dx, dz);
    if (s.rest > 0) { s.rest -= dt; if (Math.abs(d - LONG) > 1) return; }   // (a moment for both to have their hands under it)
    else if (d > LONG + 1.7 || d < 0.7) { s.held = [null, null]; note(s, 'slip'); return; }
    const at = [(F.x + B.x) / 2, (F.z + B.z) / 2], went = Math.hypot(at[0] - s.at[0], at[1] - s.at[1]); s.at = at; s.a = Math.atan2(dx, -dz);
    if (Math.floor((s.far + went) / 0.7) > Math.floor(s.far / 0.7)) note(s, 'note', Math.floor((s.far + went) / 0.7)); s.far += went;
    POTS.forEach((p, i) => { if (!s.broken.includes(i) && hits(s, p)) { s.broken.push(i); note(s, 'pot', i, s.broken.length); } });
    if (s.broken.length >= MOST) { Object.assign(s, { at: [...START.at], a: START.a, held: [null, null], broken: [], far: 0 }); note(s, 'back'); return; }
    if (at[0] > STAGE[0] + 0.8 && at[0] < STAGE[2] - 0.8 && at[1] < STAGE[3] - 0.5) { s.over = true; s.held = [null, null]; note(s, 'done', s.broken.length); }
}
// Where one who carries can be: a step at a time, at a walk, and never further from the other than the piano is long.
export function tether(s, side, from, to, other, dt) {
    if (s.over || s.held[side] === null) return to;
    let [x, z] = to; const most = 2.4 * dt, dx = x - from[0], dz = z - from[1], d = Math.hypot(dx, dz); if (d > most) { x = from[0] + dx / d * most; z = from[1] + dz / d * most; }
    const both = carried(s) && other, o = both ? [other.x, other.z] : endOf(s, s.held[side]), ex = x - o[0], ez = z - o[1], e = Math.hypot(ex, ez) || 1, lo = both ? LONG - SLACK : 0, hi = both ? LONG + SLACK : 0.35, k = Math.max(lo, Math.min(hi, e));
    if (Math.abs(k - e) < 1e-6) return [x, z];
    const p = [o[0] + ex / e * k, o[1] + ez / e * k], px = p[0] - from[0], pz = p[1] - from[1], pd = Math.hypot(px, pz), m = most * 1.5; return pd > m ? [from[0] + px / pd * m, from[1] + pz / pd * m] : p;
}
// The way it goes, for Tuesday: where the piano is, and how it lies, all along it.
const T = Math.PI / 2, WAY = (() => { const out = [], at = [[-3, 7.9, 0], [-3, 2.5, 0], [-3, 2.5, T], [3, 2.5, T], [3, 2.5, 0], [3, -3.25, 0], [3, -3.25, -T], [-3, -3.25, -T], [-3, -3.25, 0], [-3, -8.2, 0], [-3, -8.2, T], [0, -8.2, T]]; for (let i = 0; i + 1 < at.length; i++) { const a = at[i], b = at[i + 1], n = Math.max(1, Math.round((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.abs(b[2] - a[2]) * LONG / 2) / 0.15)); for (let k = 0; k < n; k++) out.push(a.map((v, q) => v + (b[q] - v) * k / n)); } out.push(at.at(-1)); return out; })();
const endAt = ([x, z, a], e) => { const k = (e ? -1 : 1) * LONG / 2; return [x + Math.sin(a) * k, z - Math.cos(a) * k]; };
export function helper(s, side, P, mem, dt) {
    const o = P[1 - side], mine = s.held[side], theirs = s.held[1 - side];
    if (s.over) return { to: [2.6, -7.6], face: s.at };
    if (theirs === null) { mem.i = null; const e = endOf(s, 1); mem.let = (mem.let ?? 0) + dt; if (mine !== null) return mem.let > 1.5 ? { act: ['hold'] } : {}; return { to: [e[0] + 1.3, e[1] + 0.5], face: s.at }; }   // (whoever one is with chooses an end first)
    mem.let = 0;
    if (mine === null) { const e = endOf(s, 1 - theirs); return Math.hypot(P[side].x - e[0], P[side].z - e[1]) < 0.7 ? { to: e, act: ['hold'] } : { to: e, face: s.at }; }
    if (!o) return {};
    const off = (i) => { const p = endAt(WAY[i], theirs); return Math.hypot(p[0] - o.x, p[1] - o.z); };
    if (mem.i == null) { mem.i = 0; let best = Infinity; WAY.forEach((w, i) => { const d = Math.hypot(w[0] - s.at[0], w[1] - s.at[1]) + Math.abs(Math.atan2(Math.sin(w[2] - s.a), Math.cos(w[2] - s.a))); if (d < best - 0.05) { best = d; mem.i = i; } }); }
    let best = mem.i; for (let i = Math.max(0, mem.i - 14); i <= Math.min(WAY.length - 1, mem.i + 9); i++) if (off(i) < off(best) - (i < mem.i ? 0.12 : 1e-6)) best = i;
    // (where their end hardly moves for a while — they are turned about — one goes on by oneself, as long as they stand right for it)
    if (best === mem.i && best + 1 < WAY.length && off(best + 1) < 0.4) best++;
    mem.i = best; return { to: endAt(WAY[Math.min(WAY.length - 1, best + 2)], 1 - theirs), face: [o.x, o.z], pace: 2.3 };
}
