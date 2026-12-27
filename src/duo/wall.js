// The Neighbours (rules; wallview.js draws it): two gardens and a wall. In each are eight signs that can be pulled, and
// on each side of the wall a board that says which the *other* garden's are, and in which order: it has to be told over
// the wall. The boards are lit only while there is somebody in both gardens. West is x < 0.
import { note } from './pair.js';
export const HX = 8, HZ = 6, ROUNDS = [2, 3, 4], TOGETHER = 2.5;
export const PICTURES = [['cat', 'teapot'], ['teapot', 'cat'], ['fish', 'hat'], ['hat', 'fish'], ['cat', 'hat'], ['hat', 'cat'], ['fish', 'teapot'], ['teapot', 'fish']];   // what is on what
export const saidOf = (i) => `the ${PICTURES[i][0]} on the ${PICTURES[i][1]}`;
const ORDER = [[0, 5, 2, 7, 4, 1, 6, 3], [6, 3, 1, 4, 7, 2, 5, 0]];
export const SIGNS = [-1, 1].map((s, g) => ORDER[g].map((pic, i) => ({ pic, at: [s * (2.6 + (i % 4) * 1.5), i < 4 ? -4.2 : 0.2] })));   // garden → its signs
export const gardenOf = (p) => (!p || Math.abs(p.x) < 0.5 || Math.abs(p.x) > HX + 0.5 || Math.abs(p.z) > HZ + 0.3 ? null : p.x < 0 ? 0 : 1);
const draw = (rnd, n) => { const all = PICTURES.map((_, i) => i), out = []; while (out.length < n) out.push(all.splice(Math.floor(rnd() * all.length), 1)[0]); return out; };
const codes = (rnd, round) => [draw(rnd, ROUNDS[round]), draw(rnd, ROUNDS[round])];
export const fresh = (rnd = Math.random) => ({ round: 0, codes: codes(rnd, 0), got: [0, 0], last: [0, 0], both: false, over: false, n: 0, log: [] });
export const done = (s) => s.over;
export function step(s, dt, P, acts = [], rnd = Math.random) {
    if (s.over) return;
    const g = P.map(gardenOf), both = g[0] !== null && g[1] !== null && g[0] !== g[1]; if (both && !s.both) note(s, 'both'); s.both = both;
    const end = s.round === ROUNDS.length - 1;
    for (const q of [0, 1]) if (s.last[q] > 0) { s.last[q] = Math.max(0, s.last[q] - dt); if (!s.last[q]) { s.got[q]--; note(s, 'late', q); } }
    for (const [side, what, pic] of acts) {
        if (what !== 'pull' || g[side] === null || !both) continue; const q = g[side], want = s.codes[q]; if (s.got[q] >= want.length) continue;
        if (want[s.got[q]] !== pic) { s.got[q] = 0; s.last[q] = 0; note(s, 'wrong', q, pic); continue; }
        s.got[q]++; note(s, 'right', q, pic, s.got[q]); if (end && s.got[q] === want.length) { s.last[q] = s.got[1 - q] === s.codes[1 - q].length ? 0 : TOGETHER; if (s.last[q]) note(s, 'hurry', q); }
    }
    if (s.got[0] === s.codes[0].length && s.got[1] === s.codes[1].length) {
        s.last = [0, 0]; if (end) { s.over = true; note(s, 'done'); return; } s.round++; s.codes = codes(rnd, s.round); s.got = [0, 0]; note(s, 'round', s.round);
    }
}
// Round what stands in a garden: in and out by its gate, and past the board and the near row of signs by the lane along the wall.
const ROWS = [[3.5, 4.7], [-0.45, 0.45]], LANE = 1, GATE = 4, IN = 5.2;
export function round(me, to) {
    const sx = me.x < 0 ? -1 : 1, near = (x, z) => Math.hypot(me.x - x, me.z - z) < 0.2;
    if (to[1] > HZ) return me.z > IN + 0.15 || near(sx * GATE, IN) ? [sx * GATE, to[1]] : round(me, [sx * GATE, IN]);
    if (me.z > IN + 0.15) return [sx * GATE, IN];
    const lo = Math.min(me.z, to[1]), hi = Math.max(me.z, to[1]); if (!ROWS.some(([a, b]) => lo < b && hi > a)) return to;
    return Math.abs(me.x - sx * LANE) > 0.12 ? [sx * LANE, me.z] : [sx * LANE, to[1]];
}
// Tuesday goes where one is not, reads one his board, and pulls once one has read him one's own (mem.told: the round it was for).
export function helper(s, side, P, mem, dt) { const q = plan(s, side, P, mem, dt), me = P[side]; if (!q.to || !me || gardenOf(me) === null) return q; const to = round(me, q.to); return to === q.to ? q : { ...q, to, face: undefined }; }
function plan(s, side, P, mem, dt) {
    const o = gardenOf(P[1 - side]), me = P[side], g = o === null ? (mem.g ?? 1) : 1 - o, sx = g ? 1 : -1; mem.g = g; if (s.over) return { to: [sx * 1.6, 3.4], face: [0, 3.4] };
    if (gardenOf(me) !== g) { const door = [sx * 4, HZ + 0.9]; return gardenOf(me) !== null || me.z < HZ + 0.4 ? { to: [me.x, HZ + 1.2] } : Math.abs(me.x - door[0]) > 0.3 ? { to: door } : { to: [sx * 4, 4] }; }
    if (!s.both) return { to: [sx * 1.6, 3.4], face: [0, 3.4] };
    mem.wait = Math.max(0, (mem.wait ?? 1.5) - dt);
    if (mem.said !== s.round || mem.again) { if (mem.wait > 0) return { to: [sx * 1.6, 3.4], face: [0, 3.4] }; mem.said = s.round; mem.again = false; mem.wait = 2.5; return { to: [sx * 1.6, 3.4], say: `Yours are: ${s.codes[1 - g].map(saidOf).join(', then ')}.` }; }
    if (mem.told !== s.round || mem.wait > 0 || s.got[g] >= s.codes[g].length) return { to: [sx * 1.6, 3.4], face: [0, 3.4] };
    const end = s.round === ROUNDS.length - 1, last = s.got[g] === s.codes[g].length - 1, sign = SIGNS[g].find(q => q.pic === s.codes[g][s.got[g]]), to = [sign.at[0], sign.at[1] + 0.9];
    if (Math.hypot(me.x - to[0], me.z - to[1]) > 0.15) return { to };
    if (end && last && s.got[1 - g] < s.codes[1 - g].length) { if (!mem.ready) { mem.ready = true; return { to, face: sign.at, say: 'I have my hand on the last one. After you.' }; } return { to, face: sign.at }; }   // (the last two together: when one has pulled one's own)
    mem.wait = 0.7; return { to, face: sign.at, act: ['pull', sign.pic] };
}
