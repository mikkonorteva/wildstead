// THE FOG: four bells stand in it, each with its own note, and one sees no further than one's own feet. They are to be
// rung from the lowest to the highest. They sound by themselves, one after another, so that one can go by ear; on the edge
// of what one sees it grows light on the side a sound comes from — wide for a low bell, narrow for a high one.
// There is a fifth, that nobody has put up. It is always a little behind one.
export const FIELD = { x: 15, z: 12 }, START = [0, 12.4], SIGHT = 3.7, REACH = 1.7, MIRE = 1.5, EVERY = 1.9, NOTES = [196, 262, 349, 466], FIFTH = 311, BEHIND = 5.2;
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function deal(r = Math.random) {   // where they stand this time, and where one sinks in
    for (let n = 0; n < 4000; n++) {
        const bells = NOTES.map(() => [(r() - 0.5) * 2 * (FIELD.x - 1.5), (r() - 0.5) * 2 * FIELD.z * 0.92 - 1]);
        if (bells.some((a, i) => d(a, START) < 7 || bells.some((b, j) => j > i && d(a, b) < 8.5))) continue;
        const mires = []; for (let k = 0; k < 400 && mires.length < 7; k++) { const m = [(r() - 0.5) * 2 * FIELD.x, (r() - 0.5) * 2 * FIELD.z]; if (d(m, START) > 5 && bells.every(b => d(b, m) > MIRE + 2.2) && mires.every(q => d(q, m) > MIRE * 2 + 1.6)) mires.push(m); }
        if (mires.length === 7) return { bells, mires, rung: [], t: 0, turn: 0, fifth: [START[0], START[1] + 7] };
    }
    throw new Error('no room in the fog');
}
export const done = (s) => s.rung.length === NOTES.length;
export const near = (s, one) => s.bells.findIndex(b => d(b, one) < REACH);
export function ring(s, i) {   // → { s, what: 'right' | 'again' | 'wrong' | 'done' }
    if (s.rung.includes(i)) return { s, what: 'again' };
    if (i !== s.rung.length) return { s: { ...s, rung: [] }, what: 'wrong' };
    const n = { ...s, rung: [...s.rung, i] }; return { s: n, what: done(n) ? 'done' : 'right' };
}
export const sunk = (s, one) => s.mires.some(m => d(m, one) < MIRE - 0.25);
// One moment: whose turn it is to sound (0–3 one of ours, 4 the fifth), and where the fifth is by now.
export function step(s, dt, one) {
    if (done(s)) return { s, sounds: null };
    let { t, turn, fifth } = s, sounds = null; t += dt; if (t >= EVERY) { t -= EVERY; const order = [0, 2, 1, 3, 4, 1, 3, 0, 2]; sounds = order[turn % order.length]; turn++; }
    const l = d(fifth, one), far = l - BEHIND; if (Math.abs(far) > 0.25) { const by = Math.sign(far) * Math.min(Math.abs(far), dt * (far < 0 ? 6 : 2.6)); fifth = [fifth[0] + (one[0] - fifth[0]) / (l || 1) * by, fifth[1] + (one[1] - fifth[1]) / (l || 1) * by]; }
    return { s: { ...s, t, turn, fifth }, sounds };
}
