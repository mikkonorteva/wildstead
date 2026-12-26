// THE RINGS: a small post drone, flown through sixteen rings one after another before the clock is out. It goes forward of
// itself; one only steers. Rules only (ringsview.js draws it, and has its eye). Metres from the middle, y over the ground there, z to the south.
export const LIMIT = 50, SLOW = 9, FAST = 14, TURN = 1.75, LEAN = 0.75, WIDE = 2.3, BODY = 0.3;
export const PAD = [0, 1.6, 13], HEADING = 0;             // where it starts, looking north
export const RINGS = [
    [0, 3.5, 0], [-8, 6, -15], [-25, 8, -24], [-44, 5, -14], [-52, 2.4, 6], [-42, 4, 26], [-22, 8, 36], [0, 4, 44],
    [23, 2.4, 38], [42, 6, 24], [52, 11, 3], [40, 14, -18], [20, 9, -26], [6, 13, -14], [11, 7, 3], [2, 3.2, 14],
];
export const MILL = { at: [20, -26], hub: 9, sails: 7.5, tower: [6.2, 1.9] };   // the thirteenth ring hangs where its sails go round — in front of them
export const start = () => ({ at: [...PAD], yaw: HEADING, pitch: 0, roll: 0, speed: 0 });
// Steered: turn −1 (left) … 1 (right), climb −1 … 1, fast or not
export function fly(d, { turn = 0, climb = 0, fast = false }, dt) {
    const near = (now, want, rate) => now + (want - now) * Math.min(1, dt * rate), T = Math.max(-1, Math.min(1, turn)), C = Math.max(-1, Math.min(1, climb));
    const roll = near(d.roll, -T * 0.6, 6), yaw = d.yaw + (roll / 0.6) * TURN * dt, pitch = near(d.pitch, C * LEAN, 5), speed = near(d.speed, fast ? FAST : SLOW, 2), level = Math.cos(pitch);
    return { at: [d.at[0] - Math.sin(yaw) * level * speed * dt, d.at[1] + Math.sin(pitch) * speed * dt, d.at[2] - Math.cos(yaw) * level * speed * dt], yaw, pitch, roll, speed };
}
// A ring looks from the one before it to the one after
export const facing = (i) => { const a = RINGS[i - 1] ?? PAD, b = RINGS[i + 1] ?? RINGS[i], d = [b[0] - a[0], b[2] - a[2]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; };
export function through(i, a, b) {   // whether the way from a to b goes through ring i
    const [nx, nz] = facing(i), r = RINGS[i], side = (p) => (p[0] - r[0]) * nx + (p[2] - r[2]) * nz, s = side(a), t = side(b);
    if (s * t > 0 || s === t) return false;
    const u = s / (s - t), p = [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * u - r[k]);
    return Math.hypot(...p) < WIDE;
}
// back at the last ring one went through, looking at the next
export function backAt(i) { const from = i ? RINGS[i - 1] : PAD, to = RINGS[i] ?? from; return { at: [...from], yaw: Math.atan2(-(to[0] - from[0]), -(to[2] - from[2])), pitch: 0, roll: 0, speed: SLOW * 0.5 }; }
// Somebody who flies it well enough: always at the next ring (for the test, and to show the way)
export function pilot(d, i, fast = false) {
    const r = RINGS[i], n = RINGS[i + 1] ?? r, far = Math.hypot(r[0] - d.at[0], r[2] - d.at[2]), dx = r[0] - d.at[0], dz = r[2] - d.at[2], want = Math.atan2(-dx, -dz), off = Math.atan2(Math.sin(want - d.yaw), Math.cos(want - d.yaw));
    return { turn: -off * 2.4, climb: Math.atan2(r[1] - d.at[1], Math.max(far, 1)) / LEAN * 1.3, fast: fast && Math.abs(off) < 0.3 && !!n };
}
