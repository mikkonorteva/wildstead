// Light physics (Mikko 29.11.2026: "kevyt fysiikka voisi olla kova ihan koko pelissä. sopisi myös shrineihin"): loose
// things that fall, roll down a slope, bounce off a wall and off each other, and are pushed and kicked — a ball, a
// barrel, a boulder on a hillside. Not an engine: each thing is a round body (a sphere, for what it meets), on the
// ground the world says is there, against the walls it says are there. What sits still is left alone until something
// comes to it.
// Rules only: nothing here knows about the screen. The world is asked two things:
//   world.ground(x, z)        → the height of the ground there
//   world.wall(x, z, y)       → whether something stands in the way at that height (a wall, a house, a bank)
//
//   KINDS[kind]               { r: metres, mass: kg, bounce: 0…1, roll: how quickly it slows on the ground (1/s), rolls }
//   bodyOf(id, kind, at)      → a body: { id, kind, at, v, still, turn: its roll so far (for the drawing), yaw }
//   step(bodies, world, dt)   moves them on → [{ id, hit: 'ground' | 'wall' | body id, speed }]: what struck what, hard
//   shove(body, [vx, vz], up) the body given that much more speed (an impulse: heavier, it takes less of it)
//   pushedBy(body, at, wish, speed)  → [vx, vz] or null: what someone walking into it at that speed gives it
export const G = 9.8;
export const KINDS = {
    ball: { r: 0.22, mass: 0.45, bounce: 0.62, roll: 0.85, rolls: true, kick: 1.5 },
    barrel: { r: 0.38, mass: 28, bounce: 0.18, roll: 2.2, rolls: false, kick: 0.85 },
    stoneball: { r: 0.3, mass: 40, bounce: 0.3, roll: 0.75, rolls: true, kick: 1.0 },   // (the shrines' ball: vault.js ballWorld)
    boulder: { r: 0.62, mass: 320, bounce: 0.12, roll: 0.55, rolls: true, kick: 0.32 },
};
const SLEEP = 0.12, SLEEP_AFTER = 0.6, SUB = 0.025, HARD = 2.2;

export function bodyOf(id, kind, at) {
    const K = KINDS[kind];
    return { id, kind, at: [at[0], at[1] + K.r, at[2]], v: [0, 0, 0], still: true, calm: 0, turn: [0, 0, 0, 1], yaw: 0, ground: true };
}
export function shove(b, [vx, vz], up = 0) {
    b.v = [b.v[0] + vx, b.v[1] + up, b.v[2] + vz];
    b.still = false; b.calm = 0;
}
// Walking into a thing: it is given the walker's way, at the walker's pace and so much of it as its weight lets it
// take — and not more than it already has that way (one does not speed up what runs away from one).
export function pushedBy(b, at, wish, speed) {
    const K = KINDS[b.kind], dx = b.at[0] - at[0], dz = b.at[2] - at[2], d = Math.hypot(dx, dz);
    if (!wish || d > K.r + 0.42 || d < 1e-6) return null;
    const ux = dx / d, uz = dz / d, into = wish[0] * ux + wish[1] * uz;
    if (into < 0.35) return null;
    const want = speed * K.kick * into, has = b.v[0] * ux + b.v[2] * uz;
    return has >= want ? null : [ux * (want - has), uz * (want - has)];
}
// Which way the ground runs downhill, and how steeply: [gx, gz] (rise a metre).
const slopeOf = (world, x, z) => { const e = 0.35; return [(world.ground(x + e, z) - world.ground(x - e, z)) / (2 * e), (world.ground(x, z + e) - world.ground(x, z - e)) / (2 * e)]; };

export function step(bodies, world, dt) {
    const events = [];
    const awake = bodies.filter(b => !b.still);
    if (!awake.length) return events;
    const n = Math.max(1, Math.ceil(dt / SUB)), h = dt / n;
    for (let i = 0; i < n; i++) {
        for (const b of awake) {
            const K = KINDS[b.kind];
            let [x, y, z] = b.at, [vx, vy, vz] = b.v;
            const floor = world.ground(x, z), onGround = y - K.r <= floor + 0.03;
            if (onGround) {   // on the ground: down the slope (a round thing more readily than one that slides), and slowing
                const [gx, gz] = slopeOf(world, x, z), steep = Math.hypot(gx, gz), pull = K.rolls ? G * 0.7 : steep > 0.45 ? G * 0.5 : 0;
                if (steep > 0.02 && pull) { vx -= gx / Math.sqrt(1 + steep * steep) * pull * h; vz -= gz / Math.sqrt(1 + steep * steep) * pull * h; }
                const slow = Math.exp(-K.roll * h); vx *= slow; vz *= slow;
            }
            vy -= G * h;
            let nx = x + vx * h, nz = z + vz * h, ny = y + vy * h;
            // a wall: back off it the way it was met (along x, along z, or both)
            if (world.wall(nx, nz, ny - K.r)) {
                const bx = world.wall(nx, z, ny - K.r), bz = world.wall(x, nz, ny - K.r), speed = Math.hypot(vx, vz);
                if (bx || !bz) { vx = -vx * K.bounce; nx = x; }
                if (bz || !bx) { vz = -vz * K.bounce; nz = z; }
                if (speed > HARD) events.push({ id: b.id, hit: 'wall', speed });
            }
            const under = world.ground(nx, nz);
            if (ny - K.r < under) {
                if (under - (y - K.r) > 0.45 && !onGround) { nx = x; nz = z; vx = -vx * K.bounce; vz = -vz * K.bounce; }   // a bank too high to have come over: off it
                ny = Math.max(ny, world.ground(nx, nz) + K.r);
                if (vy < -HARD) events.push({ id: b.id, hit: 'ground', speed: -vy });
                vy = vy < -1.2 ? -vy * K.bounce : 0;
            }
            if (K.rolls) {   // the drawing's turn: rolled along the ground as far as it went
                const dx = nx - x, dz = nz - z, d = Math.hypot(dx, dz);
                if (d > 1e-5) { const a = d / K.r, ax = dz / d, az = -dx / d, s = Math.sin(a / 2), q = [ax * s, 0, az * s, Math.cos(a / 2)]; b.turn = mul(q, b.turn); }
            }
            b.at = [nx, ny, nz]; b.v = [vx, vy, vz];
        }
        // one against another: apart along the line between them, and what they had along it shared out by weight
        for (let p = 0; p < bodies.length; p++) for (let q = p + 1; q < bodies.length; q++) {
            const a = bodies[p], c = bodies[q];
            if (a.still && c.still) continue;
            const ra = KINDS[a.kind].r, rc = KINDS[c.kind].r, dx = c.at[0] - a.at[0], dy = c.at[1] - a.at[1], dz = c.at[2] - a.at[2], d = Math.hypot(dx, dy, dz);
            if (d >= ra + rc || d < 1e-6) continue;
            const nx = dx / d, ny = dy / d, nz = dz / d, ma = KINDS[a.kind].mass, mc = KINDS[c.kind].mass, over = ra + rc - d;
            a.at = [a.at[0] - nx * over * mc / (ma + mc), a.at[1], a.at[2] - nz * over * mc / (ma + mc)];
            c.at = [c.at[0] + nx * over * ma / (ma + mc), c.at[1], c.at[2] + nz * over * ma / (ma + mc)];
            const closing = (a.v[0] - c.v[0]) * nx + (a.v[1] - c.v[1]) * ny + (a.v[2] - c.v[2]) * nz;
            if (closing <= 0) continue;
            const e = Math.min(KINDS[a.kind].bounce, KINDS[c.kind].bounce), j = (1 + e) * closing / (1 / ma + 1 / mc);
            a.v = [a.v[0] - j / ma * nx, a.v[1] - j / ma * ny, a.v[2] - j / ma * nz];
            c.v = [c.v[0] + j / mc * nx, c.v[1] + j / mc * ny, c.v[2] + j / mc * nz];
            for (const w of [a, c]) if (w.still) { w.still = false; w.calm = 0; if (!awake.includes(w)) awake.push(w); }
            if (closing > HARD) events.push({ id: a.id, hit: c.id, speed: closing });
        }
    }
    for (const b of awake) {   // what has come to rest is left alone
        const K = KINDS[b.kind], resting = Math.hypot(...b.v) < SLEEP && b.at[1] - K.r <= world.ground(b.at[0], b.at[2]) + 0.05;
        b.calm = resting ? b.calm + dt : 0;
        if (b.calm > SLEEP_AFTER) { b.still = true; b.v = [0, 0, 0]; }
    }
    return events;
}
function mul(a, b) {   // quaternions [x, y, z, w]: a after b
    return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
}

// Where the loose things were left (the register: each keeps where they left what they moved, `bodies`), and the latest
// word on each, whoever said it: [[id, x, y, z, at], …] — at most BODIES_KEPT a person, the newest.
export const BODIES_KEPT = 40;
export function soundBodies(raw) {
    if (!Array.isArray(raw)) return [];
    const by = new Map();
    for (const e of raw) {
        if (!Array.isArray(e) || typeof e[0] !== 'string' || e[0].length > 40 || ![e[1], e[2], e[3], e[4]].every(Number.isFinite) || e[4] <= 0) continue;
        if (!by.has(e[0]) || by.get(e[0])[4] < e[4]) by.set(e[0], [e[0], e[1], e[2], e[3], e[4]]);
    }
    return [...by.values()].sort((a, b) => b[4] - a[4]).slice(0, BODIES_KEPT);
}
export function latestBodies(everyone) {
    const out = new Map();
    for (const list of everyone) for (const e of soundBodies(list)) if (!out.has(e[0]) || out.get(e[0])[4] < e[4]) out.set(e[0], e);
    return out;
}
export const leftAt = (mine, b, at) => soundBodies([[b.id, ...b.at.map(v => Math.round(v * 100) / 100), at], ...soundBodies(mine).filter(e => e[0] !== b.id)]);
