// The Hollow out in the country (combat.js FOES: "the bodies the Lantern had no use for"): where they stand about in
// the woods, how they wander, and how they come for someone they have noticed. Rules only — haunt.js draws them, and
// fight.js is what happens when one of them gets to you (Mikko 29.11.2026: "zombeja myös metsään").
//
// They are each one's own, as the animals are (fauna.js): not sent between those who are here.
//
//   HOLLOW                               the numbers: how many, how fast, how far off they notice
//   hollowHomes({ area, fits, rand })    → [{ id, home: [x, z], seed }] — in twos and threes, deep in the woods
//   hollowOf({ id, home, seed })         → one of them, standing where it lives
//   stepHollow(h, seconds, { prey: [x, z] | null, night, free, rand }) → 'met' when it has got to its prey, else null
//       free(x, z): whether it can stand there
//   calm(h, seconds)                     it takes no notice of anyone for so long (one got away from it)
//   fell(h, now) / risen(h, now)         it is down; whether another has had time to wander in (BACK)
export const HOLLOW = {
    name: 'A Hollow', bands: 30, band: [1, 4],   // how many places they keep to, and how many to a place
    roam: 9, shamble: 0.7, lurch: 2.6,           // how far from its place it wanders, metres; its pace wandering, and coming for one (m/s: one walks at 2.3 and runs at 5.2)
    notice: 20, noticeNight: 32, lose: 46,       // how far off it notices one by day and by night, and how far off it gives up
    meet: 5.5,                                   // how near it gets before the fight is on
    turn: 2.4,                                   // radians a second
};
// THE BIG ONES (City's, models/hollow.js): one in a band now and then — slow to notice, slow to wander, and then it
// charges; it takes a great deal of putting down (combat.js FOES.great).
export const GREAT = { share: 0.22, name: 'A great Hollow', shamble: 1.0, lurch: 3.4, notice: 26, noticeNight: 36, meet: 6.5 };
export const GONE = 60, BACK = 900;   // how long one that is down lies there, and how long until another stands in its place, seconds

export function hollowHomes({ area, fits, rand }) {
    const out = [];
    for (let b = 0; b < HOLLOW.bands; b++) {
        let at = null;
        for (let tries = 0; tries < 160 && !at; tries++) { const x = area.x0 + rand() * (area.x1 - area.x0), z = area.z0 + rand() * (area.z1 - area.z0); if (fits(x, z)) at = [x, z]; }
        if (!at) continue;
        const n = HOLLOW.band[0] + Math.floor(rand() * (HOLLOW.band[1] - HOLLOW.band[0] + 1));
        for (let m = 0; m < n; m++) {
            let p = at;
            if (m) for (let tries = 0; tries < 14; tries++) { const q = [at[0] + (rand() - 0.5) * 8, at[1] + (rand() - 0.5) * 8]; if (fits(q[0], q[1], true) && Math.hypot(q[0] - at[0], q[1] - at[1]) > 1.6) { p = q; break; } }
            if (m && p === at) continue;   // (no room beside the first: one fewer)
            const seed = Math.floor(rand() * 1e9);
            out.push({ id: `hollow.${b}.${m}`, home: p, seed, ...(m === 0 && (seed % 1000) / 1000 < GREAT.share ? { big: true } : null) });
        }
    }
    return out;
}
export function hollowOf({ id, home, seed, big = false, kind = null }) {   // (kind: one of the people with guns — combat.js FOES)
    return { kind, id, home: [...home], seed, big, at: [...home], yaw: (seed % 628) / 100, state: 'idle', until: 1 + (seed % 500) / 100, to: null, speed: 0, calm: 0, down: false, fellAt: 0, side: 0, sideFor: 0 };
}
const turnTo = (h, want, by) => { let d = want - h.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); h.yaw += Math.max(-by, Math.min(by, d)); return Math.abs(d); };
// A step toward a place: straight if it can, else to one side or the other of what is in the way. → whether it moved
function toward(h, to, pace, seconds, free) {
    const dx = to[0] - h.at[0], dz = to[1] - h.at[1], far = Math.hypot(dx, dz);
    if (far < 0.05) return false;
    const off = turnTo(h, Math.atan2(dx, dz), HOLLOW.turn * seconds * (pace > 1 ? 2 : 1)), step = Math.min(far, pace * seconds * (off > 1.2 ? 0.25 : 1));   // (it turns before it goes)
    // (the side it went round by, it keeps to for a while — or it would go to and fro before a wall for ever; the widest: back a little, off what it has walked up against)
    const side = h.side || 1;
    h.sideFor = Math.max(0, (h.sideFor || 0) - seconds);
    for (const bend of [0, 0.7 * side, 1.4 * side, 1.9 * side, -0.7 * side, -1.4 * side, -1.9 * side]) {
        const a = h.yaw + bend, x = h.at[0] + Math.sin(a) * step, z = h.at[1] + Math.cos(a) * step;
        if (!free(x, z)) continue;
        if (bend) { h.side = Math.sign(bend); h.sideFor = 3; } else if (!h.sideFor) h.side = 0;
        h.at = [x, z]; h.speed = step / Math.max(seconds, 1e-4);
        return true;
    }
    return false;
}
// (way, far: under the ground — the Deep — it goes by the ways and not through walls: far(h) how far one is from it by
// the ways, metres; way(h) where it steps next to get there)
export function stepHollow(h, seconds, { prey = null, night = false, free = () => true, rand = Math.random, way = null, far = null } = {}) {
    if (h.down) { h.speed = 0; return null; }
    h.calm = Math.max(0, h.calm - seconds);
    h.speed = 0;
    const off = prey ? (far ? far(h) : Math.hypot(prey[0] - h.at[0], prey[1] - h.at[1])) : Infinity;
    const N = h.big ? GREAT : HOLLOW;
    if (h.state === 'hunt' ? off < HOLLOW.lose && !h.calm : off < (night ? N.noticeNight : N.notice) && !h.calm) {
        h.state = 'hunt'; h.to = null;
        if (off <= N.meet) { turnTo(h, Math.atan2(prey[0] - h.at[0], prey[1] - h.at[1]), 9); return 'met'; }
        toward(h, way?.(h) ?? prey, N.lurch, seconds, free);
        return null;
    }
    if (h.state === 'hunt') { h.state = 'idle'; h.until = 2 + rand() * 3; }   // (lost them: it stands where it is a while)
    if (h.state === 'idle') {
        h.until -= seconds;
        if (h.until <= 0) {
            for (let tries = 0; tries < 6; tries++) {
                const a = rand() * Math.PI * 2, r = 2 + rand() * (HOLLOW.roam - 2), to = [h.home[0] + Math.sin(a) * r, h.home[1] + Math.cos(a) * r];
                if (free(to[0], to[1])) { h.state = 'roam'; h.to = to; h.until = 30; break; }
            }
            if (h.state === 'idle') h.until = 2;
        }
        return null;
    }
    // roaming: to where it was going, and then it stands a while
    h.until -= seconds;
    if (!h.to || h.until <= 0 || Math.hypot(h.to[0] - h.at[0], h.to[1] - h.at[1]) < 0.4 || !toward(h, h.to, h.big ? GREAT.shamble : HOLLOW.shamble, seconds, free)) { h.state = 'idle'; h.to = null; h.until = 3 + rand() * 9; h.speed = 0; }
    return null;
}
export const calm = (h, seconds) => { h.calm = Math.max(h.calm, seconds); if (h.state === 'hunt') { h.state = 'idle'; h.until = 1; } };
export const fell = (h, now) => { h.down = true; h.state = 'down'; h.speed = 0; h.fellAt = now; };
// Much later another stands where that one did: → whether it did just now.
export function risen(h, now) {
    if (!h.down || (now - h.fellAt) / 1000 < BACK) return false;
    Object.assign(h, hollowOf({ id: h.id, home: h.home, seed: h.seed + 1, big: h.big, kind: h.kind }));
    return true;
}
