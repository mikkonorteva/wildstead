// The heavy weapons of the laser tag: what is too big to be a gun or a grenade. Like those (core/guns.js,
// core/grenades.js) they tag and hurt nobody; each is ready again so many seconds after it was used (wait). Nothing
// here knows of a page or of three.js: main.js holds them, flies them and draws them; this says what they are, how
// what they do falls off with distance, where a shell has to be fired to come down where it is aimed, and what
// somebody else said of them is made safe.
//
//   (the mortar stands on the ground: low and high are the angles its tube can be set between, radians, and near how
//   close one stands to work it)
//   HEAVY                 → { megabomb, airstrike, orbital, mortar, drone, rocket, railgun, sentry, c4, emp, gravity,
//                           sticky, paint }: { name, group, wait: seconds until it is ready again, … } — group says
//                           where it is in the wheel: 'heavy' (what comes from the sky, or flies far) or 'throw'
//   HEAVY_IDS             → their ids, in the order the wheel has them
//   harmOf(id, away, open)→ how much its blast takes from a shield, so many metres off; open: nothing between
//   pushOf(id, away)      → how hard (m/s) its blast throws whoever is so far off
//   lob(from, to, speed)  → the way (a unit vector) to fire a shell at speed so that it comes down at to — the high
//                           way over what is between, as a mortar fires — and how long it flies; null out of reach
//   along(a, b, n)        → n places evenly along a line from a to b, the first and the last at its ends
//   railHits(from, to, at, reach) → whether a line passes within reach of a body standing at at (from feet to head)
//   heavyOf(given)        → what somebody said of a heavy weapon, made safe — or null. { kind: 'heavy', op, id, heavy,
//                           at, to?, v?, from, by, color, t? } — op: mark (where it will come down: a megabomb, an
//                           orbital beam, an airstrike from at to to), boom (it went off at at), fly (a shell, a rocket,
//                           a sticky bomb, a paint bomb, an EMP or a gravity well thrown from at with v), beam (the
//                           orbital beam is at at), drone (the drone is at at, heading v), down (the drone is no
//                           more), place (a sentry or a charge of C4 stands at at, facing v), rail (a railgun's shot
//                           from at to to), pull (a gravity well at at), emp (an EMP went off at at), end (it is over)
export const HEAVY = {
    megabomb: { name: 'Megabomb', group: 'heavy', wait: 90, paint: 2.5, fall: 3.5, reach: 36, full: 11, harm: 420, push: 32, hold: 6 },
    airstrike: { name: 'Airstrike', group: 'heavy', wait: 80, longest: 70, count: 9, delay: 3, step: 0.28, reach: 9, full: 3, harm: 200, push: 14 },
    orbital: { name: 'Orbital beam', group: 'heavy', wait: 100, warm: 1.6, lasts: 7, radius: 4.5, follow: 5, harm: 75, push: 0 },
    mortar: { name: 'Mortar', group: 'heavy', wait: 28, shells: 3, speed: 42, every: 1.2, spread: 2.5, reach: 9, full: 3, harm: 170, push: 12, low: 0.79, high: 1.48, near: 4 },
    drone: { name: 'Drone bomb', group: 'heavy', wait: 45, speed: 16, fast: 30, lasts: 45, reach: 8, full: 2.5, harm: 190, push: 13 },
    bomber: { name: 'Bomber drone', group: 'heavy', wait: 60, speed: 11, climb: 6, low: 5, high: 110, lasts: 50, bombs: 6, every: 0.6, reach: 6, full: 2, harm: 160, push: 12 },
    rocket: { name: 'Rocket launcher', group: 'heavy', wait: 5, speed: 48, fall: 0.15, far: 500, reach: 6.5, full: 2, harm: 160, push: 15 },
    railgun: { name: 'Railgun', group: 'heavy', wait: 4, charge: 1.1, far: 800, reach: 0.7, harm: 140, push: 6 },
    sentry: { name: 'Sentry', group: 'heavy', wait: 60, lasts: 45, range: 38, every: 0.33, put: 7, gun: 'smg' },
    c4: { name: 'C4', group: 'heavy', wait: 20, charges: 3, put: 4, reach: 7.5, full: 2.5, harm: 230, push: 16 },
    emp: { name: 'EMP', group: 'throw', wait: 30, speed: 17, fuse: 1.6, reach: 15, lasts: 6, harm: 0, push: 0 },
    gravity: { name: 'Gravity well', group: 'throw', wait: 25, speed: 17, fuse: 1.6, reach: 13, lasts: 4.5, pull: 9, harm: 0, push: 0 },
    sticky: { name: 'Sticky bomb', group: 'throw', wait: 15, speed: 18, fuse: 2.5, reach: 5.5, full: 1.6, harm: 150, push: 11 },
    paint: { name: 'Paint bomb', group: 'throw', wait: 10, speed: 17, fuse: 1.4, reach: 6, splats: 26, harm: 0, push: 0 },
};
export const HEAVY_IDS = Object.keys(HEAVY);
const COVER = 0.3;   // of the harm, through a wall
const G = 9.81;

export function harmOf(id, away, open = true) {
    const w = HEAVY[id];
    if (!w?.harm || !(away >= 0) || away >= w.reach) return 0;
    const full = w.full ?? 0, k = away <= full ? 1 : 1 - (away - full) / (w.reach - full);
    return Math.round(w.harm * k * k * (open ? 1 : COVER));   // falling off faster than evenly: the edge of it only grazes
}
export function pushOf(id, away) {
    const w = HEAVY[id];
    if (!w?.push || !(away >= 0) || away >= w.reach) return 0;
    return w.push * (1 - away / w.reach);
}

// The high way: of the two angles that reach a place, the steeper one.
export function lob(from, to, speed) {
    const dx = to[0] - from[0], dz = to[2] - from[2], dy = to[1] - from[1], x = Math.hypot(dx, dz), v2 = speed * speed;
    const root = v2 * v2 - G * (G * x * x + 2 * dy * v2);
    if (!(root >= 0) || x < 0.5) return null;
    const angle = Math.atan((v2 + Math.sqrt(root)) / (G * x)), flat = Math.cos(angle), t = x / (speed * flat);
    return { dir: [(dx / x) * flat, Math.sin(angle), (dz / x) * flat], time: t };
}

export function along(a, b, n) {
    if (n <= 1) return [[...a]];
    return Array.from({ length: n }, (_, i) => a.map((v, k) => v + ((b[k] - v) * i) / (n - 1)));
}

// The nearest a line comes to the upright segment of a body (feet to head, 1.8 m), within reach.
export function railHits(from, to, at, reach) {
    let best = Infinity;
    for (let s = 0; s <= 6; s++) {   // the body as a few points up it: near enough for a beam this wide
        const p = [at[0], at[1] + (1.8 * s) / 6, at[2]], d = to.map((v, i) => v - from[i]), len2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
        const t = len2 > 0 ? Math.max(0, Math.min(1, ((p[0] - from[0]) * d[0] + (p[1] - from[1]) * d[1] + (p[2] - from[2]) * d[2]) / len2)) : 0;
        best = Math.min(best, Math.hypot(from[0] + d[0] * t - p[0], from[1] + d[1] * t - p[1], from[2] + d[2] * t - p[2]));
    }
    return best <= reach;
}

const OPS = new Set(['mark', 'boom', 'fly', 'beam', 'drone', 'down', 'place', 'rail', 'pull', 'emp', 'end']);
const word = (v, most) => typeof v === 'string' && v.length > 0 && v.length <= most;
const three = (v, most = 1e5) => Array.isArray(v) && v.length === 3 && v.every(n => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= most);
export function heavyOf(given) {
    if (!given || typeof given !== 'object' || given.kind !== 'heavy' || !OPS.has(given.op) || !Object.hasOwn(HEAVY, given.heavy) || !three(given.at)) return null;
    const out = { kind: 'heavy', op: given.op, heavy: given.heavy, id: word(given.id, 60) ? given.id : null, at: [...given.at],
        from: word(given.from, 24) ? given.from : null, by: typeof given.by === 'string' ? given.by.slice(0, 40) : null, color: word(given.color, 30) ? given.color : null };
    if (three(given.to)) out.to = [...given.to];
    if (three(given.v, 200)) out.v = [...given.v];
    if (typeof given.t === 'number' && Number.isFinite(given.t)) out.t = Math.max(0, Math.min(120, given.t));
    if (out.op === 'mark' && out.heavy === 'airstrike' && out.to && Math.hypot(out.to[0] - out.at[0], out.to[2] - out.at[2]) > HEAVY.airstrike.longest + 1) return null;   // longer than a strike can be
    if ((out.op === 'rail') && !out.to) return null;
    return out;
}
