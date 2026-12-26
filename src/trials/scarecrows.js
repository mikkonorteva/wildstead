// THE SCARECROWS: a field with four scarecrows in it, and four poles with nobody on them. They come after one — but only
// while one is not looking. One that walks over an empty pole stays on it. So: a pole between it and oneself, and turn round.
// Rules only (scarecrowsview.js draws it). Places are metres from the middle of the field, z to the south.
export const FIELD = { x: 9, z: 11 };                      // half as wide, half as deep; one comes in from the south
export const POLES = [[-5.5, 3.5], [5.5, 1.5], [-5, -5.5], [4.5, -6.5]];
export const STARTS = [[0, -3], [-7.5, -1], [7.5, -4], [0.5, -9.5]];
export const SIGHT = 58 * Math.PI / 180, SPEED = 1.9, CATCH = 0.8, ROOT = 0.6, APART = 1.1;
export const fresh = () => STARTS.map(([x, z]) => ({ x, z, pole: null, seen: false, moved: 0 }));
export const inField = (x, z) => Math.abs(x) < FIELD.x && Math.abs(z) < FIELD.z;
// whether somebody who stands at me = { x, z, yaw } (yaw 0 looks north) has a place before their eyes
export function sees(me, x, z) {
    const dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz) || 1e-6;
    return (dx * -Math.sin(me.yaw) + dz * -Math.cos(me.yaw)) / d > Math.cos(SIGHT);
}
// A moment of it: the crows as they are after it, and what happened → { crows, caught, rooted: how many just found their pole }
export function step(crows, me, dt) {
    let caught = false, rooted = 0;
    const next = crows.map(c => ({ ...c, moved: 0 })), here = inField(me.x, me.z);
    for (const c of next) {
        if (c.pole !== null) continue;
        c.seen = sees(me, c.x, c.z);
        if (!here || c.seen) continue;
        const dx = me.x - c.x, dz = me.z - c.z, d = Math.hypot(dx, dz) || 1e-6, by = Math.min(d, SPEED * dt);
        let x = c.x + dx / d * by, z = c.z + dz / d * by;
        for (const o of next) if (o !== c) { const ox = x - o.x, oz = z - o.z, far = Math.hypot(ox, oz); if (far < APART && far > 1e-6) { x = o.x + ox / far * APART; z = o.z + oz / far * APART; } }
        c.x = Math.max(-FIELD.x + 0.4, Math.min(FIELD.x - 0.4, x)); c.z = Math.max(-FIELD.z + 0.4, Math.min(FIELD.z - 0.4, z)); c.moved = by;
        const p = POLES.findIndex((q, i) => Math.hypot(q[0] - c.x, q[1] - c.z) < ROOT && !next.some(o => o.pole === i));
        if (p >= 0) { c.pole = p; [c.x, c.z] = POLES[p]; rooted++; continue; }
        if (Math.hypot(me.x - c.x, me.z - c.z) < CATCH) caught = true;
    }
    return { crows: next, caught, rooted };
}
// caught: those not on a pole yet are back where they were
export const again = (crows) => crows.map((c, i) => (c.pole !== null ? c : { ...fresh()[i] }));
export const done = (crows) => crows.every(c => c.pole !== null);
