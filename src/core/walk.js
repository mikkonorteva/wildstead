// Walking in the city: what a walker stands on, and what stands in the way.
//
// Pure data in, numbers out — no DOM, no three.js. The editor turns it into a camera at eye height (see main.js);
// anything else that wants to move something over the ground of the city can use it the same way.
//
//   const walk = walkOf(net);
//   const walk = walkOf(net, { solids, built })
//                           with what was built of the city, as solids.js has it: solids — the things that stand
//                           on its roofs and its streets, the rims of its roofs, the masses of its buildings —
//                           and built, the ids of the buildings whose masses are among them. Without them a
//                           building is its outline as high as it is said to be, and nothing stands anywhere.
//   walk.start(x, z)        → [x, y, z]: the place nearest to that one where one can stand — out of the buildings and the water
//   walk.step(at, dx, dz)   → [x, y, z]: where a step of (dx, dz) metres from at leads. Into a wall it slides along it
//   walk.move(body, dx, dz, seconds, { jump, fast, wing })
//                           → { at, vy, on, held }: the same step for a body that can leave the ground. body is what
//                             the last move gave ({ at } to begin with); on is 'ground', 'air' or 'wall'; strength:
//                             how many seconds more it can hold on to a wall (it has STAMINA again on the ground).
//                             wing: a glider is open over it, and it sinks no faster than this, m/s
//   walk.reel(body, anchor, seconds)
//                           → { at, vy, on: 'hook', there, fast, v, over }: a body on a line hooked at anchor, drawn
//                             in towards it, faster and faster (fast: how fast, to be given back with the body; v:
//                             how it moved, m/s). Against a wall it is drawn up the wall; over the edge of a roof,
//                             onto it. there: it has come to the hook, and hangs there — unless the top of the wall
//                             is within reach, when it goes on up over it by itself (over: where to, to be given
//                             back too) and on is 'ground' once it stands there. Let go of, it is a body in the air
//                             again (move)
//   walk.swing(body, anchor, long, { push, climb }, seconds)
//                           → { at, v, long, on, hit }: a body hanging on a line hooked at anchor, long metres of it
//                             out — a weight on a stiff line: it falls, and the line holds it just that far off,
//                             neither further nor nearer, so it swings. body: { at, v } (v: [x, y, z] m/s); push: [x, z] m/s², how it
//                             swings itself on; climb: m/s the line is let out (more than nought) or taken in. on:
//                             'hook' — or 'ground', come down on something under it. hit: it swung into a wall
//   walk.fling(v)           → { push: [x, z] | null, vy }: what a body let go of the line while it was coming in
//                             flies on with, m/s — the way it was going, and a little up
//   walk.settle(at)         → [x, y, z]: at, or the nearest place over or under it a body can be left to fall from
//   walk.beside(at, yaw)    → [x, y, z]: a place to stand by someone who stands at at, facing yaw — or null: there is none
//   walk.sight(from, aim, far)
//                           → [x, y, z]: where a look from a place along a unit vector ends — on a wall, a roof, a
//                             street or the ground — or null: on nothing within far metres
//   walk.bounce(ball, seconds)
//                           → { at, v, still, lost }: a thrown ball { at, v } that much later
//   walk.glide(disc, seconds)
//                           → the same for a thrown disc { at, v, turn }: it holds itself up as long as it goes fast,
//                             and its way bends by turn, radians a second (more than nought: to the right)
//   walkOf(net, { terrain })  terrain: (x, z) → the height of the ground there (see terrain.js), or null: it is at 0
//   walk.ground(x, z, y)    → the height of what is stood on at a place, coming to it at height y — or null: nothing to stand on
//   walk.blocked(x, z, y)   → whether a building stands there
//   walk.take(solid), walk.put(solid)
//                           → one of the solids it was made with taken out of the city; one set down in it
//
// What is stood on: the ground (0), the street on it — and a bridge once it has been walked up onto, a tunnel once
// walked down into — and the roof of a building, once one is up there. A street further overhead than a walker is
// tall is walked under, a tunnel is walked over. There is no stepping up more than a kerb's worth nor off the side of
// a bridge, nor out through the wall of a tunnel; water is not walked on, but a bridge over it is. With the solids
// of what was built, what stands about is walked round, jumped onto, climbed and stood on like a building: the
// plant on a roof, a parked car, the pier of a bridge, a post. A parapet or a rail is stepped over when it is low
// and jumped over when it is not — and its top, narrow as it is, is stood on and walked along by whoever gets up
// onto it. What is overhead is walked under.
//
// A building is its outline as high as it is said to be: a wall all the way up, and a flat roof at the top of it
// (whatever the roof drawn on it is like). With move a body jumps — a fresh press of jump each time; pushed against
// a wall with jump held it climbs it, for as long as its strength lasts (STAMINA: some six metres, more in a hurry)
// and then lets go — unless the top is within reach (LEDGE), when it pulls itself up and over onto what is there. A
// wall higher than that is for the hook (reel). Walked off a roof, or jumped over the parapet of a bridge, a body
// falls to whatever is under it. A jump reaches what is up to a body's own step higher than the jump: a low wall,
// the bank of a street, the edge of a cutting.

import * as bz from './bezier.js';
import { sectionOf } from './roads.js';
import { PROFILES } from './network.js';

const CELL = 32;            // the grid things are looked up in, metres
const BODY = 0.4;           // how near a wall a walker comes
const STEP = 0.6;           // what can be stepped up in one go
const HEAD = 2.2;           // what is lower than this overhead cannot be walked under
const DROP = 2;             // what is further down than this is not stepped off into: a bridge has a parapet
const CUT = [-2.5, -0.4];   // a street between these heights lies in a cutting on its way down: there is no ground beside it at 0 (see roads.js)
const STRIDE = 0.3;         // a move is made in steps no longer than this, so that nothing thin is stepped through
const TURNS = [0, 20, -20, 40, -40, 60, -60, 78, -78];   // degrees a blocked step is turned by, until one way is free
const JUMP = 6, GRAVITY = 16, FALL = 60;   // a jump leaves the ground at this speed, m/s; a body comes down at this rate, m/s², and no faster than this
const CLIMB = 4, HURRY = 1.5;              // up a wall, m/s — and how many times that in a hurry
const STAMINA = 1.6;                       // how long a body holds on to a wall, seconds, before it has to let go
const LEDGE = 1.8;                         // how far above the feet the top of a wall can be, to be pulled up onto
const REEL = 26, REEL_FROM = 9, REEL_PULL = 34;   // how fast a line draws a body in, m/s, at most; from a stand; and how it gathers speed, m/s²
const MANTLE = 3.2, HAUL = 9;              // how far over the feet the top of a wall can be, for the line to take one over it; how fast one goes up to it, m/s
const PARAPET = 2.5;                        // …and how far under the feet the roof behind a parapet can be, for the line to take one over that
const FLING_FROM = 6, FLING_UP = 5;        // let go of the line going faster than this, m/s, one flies on — and this much upwards besides, m/s
const HANG = 1.4, SHORT = 1.2, AIR = 0.12; // on a line: how far over the feet the hand that holds it is; the shortest it is taken in to; what the air takes of a swing, a second
export const BALL = 0.12;                  // a thrown ball: its radius, metres (a disc is as wide)
const DISC = 13;                           // how fast a disc has to go, m/s, to be held up by the air almost wholly
const WEIGHT = 9.81, SPRING = 0.62, GRIP = 0.85, ROLL = 1.1, LIFT = 0.35;   // …how it falls, m/s²; what a bounce keeps of its speed, into the wall and along it; how fast rolling dies away, 1/s; what it rolls up over

const FINE = 8, RIM = 0.15;   // the grid the solid things are looked up in, metres; how thick the rim of a roof is, at least
const RIDGE = 0.3;            // how far to either side of the line of a parapet or a rail its top is stood on

const key = (i, j) => (i + 32768) * 65536 + j + 32768;

export function walkOf(net, { solids = [], built = null, platforms = () => [], terrain = null, caves = null } = {}) {   // caves: (x, z) → [[floor, ceiling], …] the hollows of the ground that can be stood in there
    // The streets and the tracks, each a line of points in space with half its width.
    const streets = new Map();
    for (const seg of net.segments.values()) {
        const curve = net.curve(seg), half = sectionOf(seg).half + (PROFILES[seg.profile].kind === 'rail' ? 0.5 : 0), box = bz.bounds(curve);
        const line = bz.sample(curve, bz.isStraight(curve) ? Math.max(1, Math.ceil(bz.length(curve, 4) / 20)) : Math.min(48, Math.max(4, Math.ceil(bz.length(curve, 8) / 4)))), street = { line, half };
        for (let ci = Math.floor((box[0] - half) / CELL); ci <= Math.floor((box[2] + half) / CELL); ci++) {
            for (let cj = Math.floor((box[1] - half) / CELL); cj <= Math.floor((box[3] + half) / CELL); cj++) {
                const k = key(ci, cj);
                if (streets.has(k)) streets.get(k).push(street); else streets.set(k, [street]);
            }
        }
    }
    // What stands in the city, each with the box round it: the buildings — their masses, when those are known,
    // their outlines when not — and whatever else is solid (see solids.js). Looked up in a grid of its own, finer
    // than the streets': there is a great deal of it, and most of it is small.
    const houses = new Map();
    const stand = (outline, base, height, ring = false) => {
        let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
        for (const [x, z] of outline) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
        const house = { outline, base, height, ring, x0: x0 - BODY, z0: z0 - BODY, x1: x1 + BODY, z1: z1 + BODY };
        for (let ci = Math.floor(house.x0 / FINE); ci <= Math.floor(house.x1 / FINE); ci++) {
            for (let cj = Math.floor(house.z0 / FINE); cj <= Math.floor(house.z1 / FINE); cj++) {
                const k = key(ci, cj);
                if (houses.has(k)) houses.get(k).push(house); else houses.set(k, [house]);
            }
        }
        return house;
    };
    for (const b of net.buildings.values()) if (!built?.has(b.id)) stand(b.outline, 0, Math.max(0, b.height ?? 10));
    const set = new Map();   // each solid thing, as it stands in the grid
    for (const s of solids) set.set(s, stand(s.outline, s.base, s.top, !!s.ring));
    // One solid thing taken out of the city, or set down in it, after all this was made: a car driven off, and left
    // where it stops. (Making it all again for that would be a long frame.)
    function take(solid) {
        const house = set.get(solid);
        if (!house) return;
        set.delete(solid);
        for (let ci = Math.floor(house.x0 / FINE); ci <= Math.floor(house.x1 / FINE); ci++) {
            for (let cj = Math.floor(house.z0 / FINE); cj <= Math.floor(house.z1 / FINE); cj++) {
                const list = houses.get(key(ci, cj)), i = list ? list.indexOf(house) : -1;
                if (i >= 0) list.splice(i, 1);
            }
        }
    }
    const put = (solid) => { if (!set.has(solid)) set.set(solid, stand(solid.outline, solid.base, solid.top, !!solid.ring)); };
    const about = (x, z) => [...(houses.get(key(Math.floor(x / FINE), Math.floor(z / FINE))) ?? []), ...platforms().flatMap(p => p.solids ?? []).filter(b => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1)];
    const wet = [...net.zones.values()].some(zone => zone.kind === 'water');

    // The heights of the streets a place lies on.
    function decks(x, z) {
        const found = [];
        for (const { line, half } of streets.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []) {
            let near = Infinity, y = 0;
            for (let i = 0; i + 1 < line.length; i++) {
                const a = line[i], b = line[i + 1], ex = b[0] - a[0], ez = b[2] - a[2], len2 = ex * ex + ez * ez;
                const u = len2 ? Math.min(1, Math.max(0, ((x - a[0]) * ex + (z - a[2]) * ez) / len2)) : 0, dx = x - a[0] - ex * u, dz = z - a[2] - ez * u, d = dx * dx + dz * dz;
                if (d < near) { near = d; y = a[1] + (b[1] - a[1]) * u; }
            }
            if (near <= half * half) found.push(y);
        }
        return found;
    }

    const within = (o, x, z) => {
        let inside = false;
        for (let p = 0, q = o.length - 1; p < o.length; q = p++) {
            const a = o[p], c = o[q];
            if ((a[1] > z) !== (c[1] > z) && x < a[0] + ((z - a[1]) / (c[1] - a[1])) * (c[0] - a[0])) inside = !inside;
        }
        return inside;
    };

    // Whether a place is within r of the line round an outline.
    const along = (o, x, z, r) => {
        for (let p = 0, q = o.length - 1; p < o.length; q = p++) {
            const a = o[p], c = o[q], ex = c[0] - a[0], ez = c[1] - a[1], len2 = ex * ex + ez * ez, u = len2 ? Math.min(1, Math.max(0, ((x - a[0]) * ex + (z - a[1]) * ez) / len2)) : 0;
            if ((x - a[0] - ex * u) ** 2 + (z - a[1] - ez * u) ** 2 < r * r) return true;
        }
        return false;
    };

    // Everything that can be stood on at a place: [[height, 'street' | 'ground' | 'roof'], …].
    function surfaces(x, z) {
        const on = decks(x, z), found = on.map(h => [h, 'street']);
        // The ground itself, where no street has been dug down through it and no water lies.
        if (!on.some(h => h > CUT[0] && h < CUT[1]) && !(wet && !on.some(h => Math.abs(h) <= -CUT[1]) && net.zoneAt(x, z)?.kind === 'water')) found.push([terrain?.(x, z) ?? 0, 'ground']);
        for (const b of about(x, z)) {
            if (b.surface === false || x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) continue;
            if (b.ring ? along(b.outline, x, z, RIDGE) : within(b.outline, x, z)) found.push([b.height, 'roof']);   // a roof — or the top of a parapet, narrow as it is
        }
        for (const [floor, top] of caves?.(x, z) ?? []) found.push([floor, 'cave', top]);
        for (const platform of platforms()) { const h = platform.surface(x, z); if (h !== null && Number.isFinite(h)) found.push([h, 'roof']); }
        return found;
    }
    // Whether something stands in the way of what is `tall` at a height: an embankment, the side of a cutting. (A building is wall's.)
    // (in a hollow of the ground — a cave: [floor, 'cave', ceiling] — the ground above is its roof, not a bank in the way)
    const inCave = (all, y) => all.some(([h, kind, top]) => kind === 'cave' && h <= y + STEP && y < top - 1);
    const barred = (all, y, low = STEP, tall = HEAD) => { const cave = inCave(all, y); return all.some(([h, kind]) => kind !== 'roof' && kind !== 'cave' && !(cave && kind === 'ground') && h > y + low && h < y + tall); };
    // The highest of them that is no more than a step above a height, or null.
    const under = (all, y, reach = STEP) => { let best = null; for (const [h, kind, top] of all) if (h <= y + reach && !(kind === 'cave' && y >= top - 1) && (best === null || h > best)) best = h; return best; };   // (a cave's floor: only for what is in it, not for what stands on the ground over it)

    function ground(x, z, y) {
        const all = surfaces(x, z);
        if (barred(all, y)) return null;
        const best = under(all, y);
        return best === null || best < y - DROP ? null : best;
    }

    // What a place is in at a height — inside its outline, or within r of it; more than `over` below its top, and
    // with something `tall` there reaching up into it: { px, pz: the nearest point of its outline, inside } — or null.
    function wall(x, z, y, r, over, tall = 0) {
        for (const b of about(x, z)) {
            // At its top it is a roof, not a wall; and what begins overhead is gone under: a house on columns, a
            // canopy — and, down in a tunnel, whatever stands on the ground.
            if (x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1 || y + over >= b.height || (b.base < 0.5 ? y < -1.5 : y + tall <= b.base)) continue;
            const o = b.outline;
            let near = Infinity, px = 0, pz = 0;
            for (let p = 0, q = o.length - 1; p < o.length; q = p++) {
                const a = o[p], c = o[q], ex = c[0] - a[0], ez = c[1] - a[1], len2 = ex * ex + ez * ez, u = len2 ? Math.min(1, Math.max(0, ((x - a[0]) * ex + (z - a[1]) * ez) / len2)) : 0;
                const qx = a[0] + ex * u, qz = a[1] + ez * u, d = Math.hypot(x - qx, z - qz);
                if (d < near) { near = d; px = qx; pz = qz; }
            }
            const inside = !b.ring && within(o, x, z);
            if (inside || near < (b.ring ? Math.max(r, RIM) : r)) return { px, pz, inside };
        }
        return null;
    }
    const blocked = (x, z, y) => wall(x, z, y, BODY, STEP, HEAD) !== null;

    // A place in a wall, moved out of it the nearest way.
    function out(x, z, y) {
        for (let i = 0; i < 3; i++) {
            const w = wall(x, z, y, BODY, STEP, HEAD);
            if (!w) break;
            const d = Math.hypot(x - w.px, z - w.pz) || 1, far = ((w.inside ? -1 : 1) * (BODY + 0.01)) / d;
            [x, z] = [w.px + (x - w.px) * far, w.pz + (z - w.pz) * far];
        }
        return [x, z];
    }

    function stride(at, dx, dz) {
        for (const degrees of TURNS) {
            const turn = (degrees * Math.PI) / 180, c = Math.cos(turn), s = Math.sin(turn);
            const x = at[0] + (dx * c - dz * s) * c, z = at[2] + (dx * s + dz * c) * c;   // turned, and no longer than its part of the step that way
            if (blocked(x, z, at[1])) continue;
            const y = ground(x, z, at[1]);
            if (y !== null) return [x, y, z];
        }
        return at;
    }

    function step(at, dx, dz) {
        const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / STRIDE));
        let now = at;
        for (let i = 0; i < n; i++) now = stride(now, dx / n, dz / n);
        return now;
    }

    function start(x, z) {
        for (let ring = 0; ring <= 150; ring++) {
            const r = ring * 2, n = ring ? Math.min(48, 6 * ring) : 1;
            for (let i = 0; i < n; i++) {
                const a = (i / n) * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
                const level = terrain?.(px, pz) ?? 0;   // on a terrain, its ground there
                if (blocked(px, pz, level)) continue;
                const y = ground(px, pz, level);
                if (y !== null) return [px, y, pz];
            }
        }
        return [x, terrain?.(x, z) ?? 0, z];
    }

    // The same step for a body that can leave the ground. body: { at, vy, on, held } — what the last move gave, or
    // { at } alone to begin with. jump: the jump is held down. fast: in a hurry (up a wall, that is — the step itself
    // is as long as it is given).
    function move(body, dx, dz, seconds, { jump = false, fast = false, wing = 0 } = {}) {
        let [x, y, z] = body.at, vy = body.vy ?? 0, on = body.on ?? 'ground', pushed = false, strength = body.strength ?? STAMINA;
        if (on === 'ground') { const support = under(surfaces(x, z), y, .05); if (support === null || support < y - STEP) { on = 'air'; vy = 0; } }
        if (blocked(x, z, y)) {   // come down against something — just inside the parapet of a roof: clear of it, or no step leads away
            [x, z] = out(x, z, y);
            if (on === 'ground') { const down = under(surfaces(x, z), y); if (down === null || down < y - STEP) { on = 'air'; vy = 0; } }
        }
        const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / STRIDE));
        for (let i = 0; i < n && (dx || dz); i++) {
            let gone = false;
            for (const degrees of TURNS) {
                const turn = (degrees * Math.PI) / 180, c = Math.cos(turn), s = Math.sin(turn);
                const nx = x + ((dx / n) * c - (dz / n) * s) * c, nz = z + ((dx / n) * s + (dz / n) * c) * c;
                if (blocked(nx, nz, y)) {
                    if (degrees) continue;
                    pushed = true;
                    if (jump) break;   // up it, not along it
                    continue;
                }
                const all = surfaces(nx, nz), down = under(all, y);
                if (barred(all, y) || down === null) continue;   // a bank in the way — or nothing to come down on: water, the wall of a tunnel
                if (on === 'ground') {
                    // Off the side of a bridge there is a parapet; off a roof, a kerb or a low wall, nothing.
                    if (down < y - DROP && surfaces(x, z).some(([h, kind]) => kind === 'street' && Math.abs(h - y) < 0.05)) continue;
                    if (down >= y - STEP) y = down; else { on = 'air'; vy = 0; }
                } else if (down > y) { y = down; vy = 0; on = 'ground'; }   // onto a ledge that was within a step
                x = nx; z = nz; gone = true;
                break;
            }
            if (!gone) break;
        }
        if (on === 'ground' && jump && !body.held) { vy = JUMP; on = 'air'; }
        if (on !== 'ground') {
            const up = CLIMB * (fast ? HURRY : 1);
            if (jump && pushed && vy <= up && (strength > 0 || ledge(x, z, dx, dz, y))) { vy = up; on = 'wall'; strength -= seconds; }   // up the wall, for as long as it is pushed against and the strength lasts — or its top is within reach
            else {
                on = 'air';
                if (!(wing > 0)) vy = Math.max(-FALL, vy - GRAVITY * seconds);
                else if (vy > -wing) vy = Math.max(-wing, vy - GRAVITY * seconds);   // under a glider: down to its sinking, no faster
                else vy += (-wing - vy) * Math.min(1, 3 * seconds);                  // …and opened falling, slowed to it
            }
            const before = y;
            y += vy * seconds;
            if (vy <= 0) {
                const down = under(surfaces(x, z), before, 0.02);
                if (down !== null && y <= down) { y = down; vy = 0; on = 'ground'; }
                else if (y < -80) return { at: start(x, z), vy: 0, on: 'ground', held: jump, strength: STAMINA };   // nothing under there at all
            }
            if (on !== 'ground' && blocked(x, z, y)) [x, z] = out(x, z, y);   // come down beside a roof: clear of its wall
        }
        return { at: [x, y, z], vy, on, held: jump, strength: on === 'ground' ? STAMINA : Math.max(0, strength) };
    }

    // Whether the top of the wall ahead (the way dx, dz) is within reach of a body at a height: a place to stand on
    // it, no more than LEDGE over the feet.
    function ledge(x, z, dx, dz, y) {
        const d = Math.hypot(dx, dz);
        if (!d) return false;
        const px = x + (dx / d) * (BODY + 0.3), pz = z + (dz / d) * (BODY + 0.3);
        for (let h = STEP; h <= LEDGE + 1e-9; h += 0.2) if (!blocked(px, pz, y + h)) return true;
        return false;
    }

    // Where one comes up over the top of what the way (dx, dz) leads into, from a height: [x, top, z] — a place to
    // stand on it, no more than `reach` over the feet, nor further under them than a parapet is high — or null.
    // (A little way in from its edge: clear of the parapet a roof has.)
    function over(x, z, dx, dz, y, reach) {
        const d = Math.hypot(dx, dz);
        if (d < 1e-6) return null;
        const px = x + (dx / d) * (BODY + 0.6), pz = z + (dz / d) * (BODY + 0.6);
        for (let h = 0; h <= reach + 1e-9; h += 0.2) {
            if (blocked(px, pz, y + h)) continue;
            const top = under(surfaces(px, pz), y + h, STEP);
            return top !== null && top > y - PARAPET && top <= y + reach + STEP ? [px, top, pz] : null;   // (drawn up to a hook on a parapet, the roof is under one's feet)
        }
        return null;
    }

    // A body on a line hooked at anchor, a moment later: drawn straight in — slowly at first, then fast (body.fast:
    // how fast the line is coming in) — and where something is in the way, up it or along it. It comes over the
    // edge of a roof onto the roof: what is not a wall at the top of one is stood on. And come to a hook that is
    // in a wall with the top of the wall within reach (MANTLE), it goes on up by itself and over the top (body.over:
    // where it is climbing to), and stands there: on is 'ground' then, and the line has done its work.
    function reel(body, anchor, seconds) {
        let [x, y, z] = body.at, there = false, up = body.over ?? null, on = 'hook';
        const from = [x, y, z];
        const fast = up ? HAUL : Math.min(REEL, Math.max(REEL_FROM, body.fast ?? 0) + REEL_PULL * seconds);
        let left = fast * seconds;
        for (let i = 0; i < 400 && left > 1e-6; i++) {
            if (up) {   // up the wall to its top, and onto it
                const s = Math.min(left, 0.25, up[1] - y);
                if (s <= 1e-6) { [x, y, z] = up; on = 'ground'; break; }
                if (blocked(x, z, y + s)) { up = null; there = true; break; }   // something over one's head after all
                y += s; left -= s;
                continue;
            }
            const ax = anchor[0] - x, ay = anchor[1] - y, az = anchor[2] - z, d = Math.hypot(ax, ay, az);
            if (d < 0.6) { up = over(x, z, ax, az, y, MANTLE); if (up) continue; there = true; break; }
            const s = Math.min(left, 0.25, d - 0.55), nx = x + (ax / d) * s, ny = y + (ay / d) * s, nz = z + (az / d) * s;
            left -= s;
            if (!blocked(nx, nz, ny)) { x = nx; y = ny; z = nz; }
            else if (ay > -0.3 && !blocked(x, z, y + s)) y += s;           // against a wall: up it
            else if (!blocked(nx, nz, y)) { x = nx; z = nz; }               // under something: along it
            else { up = over(x, z, ax, az, y, MANTLE); if (up) continue; there = true; break; }   // held fast: it hangs where it is
            const floor = under(surfaces(x, z), y, STEP);
            if (floor !== null && floor > y) y = floor;                     // not down through what is under it
        }
        const v = seconds > 0 && !there ? [(x - from[0]) / seconds, (y - from[1]) / seconds, (z - from[2]) / seconds] : [0, 0, 0];   // come to the hook, it has stopped
        return { at: [x, y, z], vy: on === 'ground' ? 0 : Math.max(-8, Math.min(8, v[1])), on, there, fast: there || on === 'ground' ? 0 : fast, v, over: on === 'ground' ? null : up };
    }

    // A body on a line, swinging (see above). It goes in steps no longer than a stride, and each step it is put back
    // just as far from the hook as the line is long — what it went outwards or inwards is gone from how it goes.
    function swing(body, anchor, long, { push = [0, 0], climb = 0 } = {}, seconds) {
        const dt = Math.min(0.05, Math.max(0, seconds));
        let [x, y, z] = body.at, [vx, vy, vz] = body.v ?? [0, 0, 0], on = 'hook', hit = false;
        long = Math.max(SHORT, long + climb * dt);
        const k = Math.exp(-AIR * dt);
        vx = (vx + push[0] * dt) * k; vz = (vz + push[1] * dt) * k; vy = (vy - GRAVITY * dt) * k;
        const n = Math.max(1, Math.ceil((Math.hypot(vx, vy, vz) * dt + Math.abs(climb) * dt) / STRIDE));
        for (let i = 0; i < n; i++) {
            let nx = x + (vx * dt) / n, ny = y + (vy * dt) / n, nz = z + (vz * dt) / n;
            const ax = nx - anchor[0], ay = ny + HANG - anchor[1], az = nz - anchor[2], d = Math.hypot(ax, ay, az);
            if (d > 1e-6) {   // the line stiff: just so far off — and nothing of going outwards or inwards
                const f = long / d, ux = ax / d, uy = ay / d, uz = az / d, out = vx * ux + vy * uy + vz * uz;
                nx = anchor[0] + ax * f; ny = anchor[1] - HANG + ay * f; nz = anchor[2] + az * f;
                vx -= out * ux; vy -= out * uy; vz -= out * uz;
            }
            if (blocked(nx, nz, Math.max(y, ny))) {   // into a wall: it stops it, and throws it back a little
                if (!blocked(x, z, Math.max(y, ny))) { nx = x; nz = z; }
                vx *= -0.2; vz *= -0.2; hit = true;
            }
            const floor = under(surfaces(nx, nz), Math.max(y, ny), 0.05);
            if (floor !== null && ny <= floor && vy <= 0 && floor >= y - DROP - 1) { x = nx; z = nz; y = floor; vy = 0; on = 'ground'; break; }   // come down on something
            x = nx; y = ny; z = nz;
        }
        return { at: [x, y, z], v: [vx, vy, vz], long, on, hit };
    }

    // A body let go of the line while it was coming in: what it flies on with — { push: [x, z], vy }, m/s — the way
    // it was going, and a little up besides, as the line throws one. v: how it was moving (reel's v).
    function fling(v) {
        const level = Math.hypot(v[0], v[2]), all = Math.hypot(v[0], v[1], v[2]);
        if (all < FLING_FROM) return { push: null, vy: Math.max(-8, Math.min(8, v[1])) };   // hardly moving: it drops
        return { push: level > 0.5 ? [v[0], v[2]] : null, vy: Math.min(REEL, Math.max(v[1], 0) + FLING_UP) };
    }

    // Where a body can be let go of at a place: there — or, when that is inside a building, on the roof over it;
    // when it is under everything, on the lowest thing there is.
    function settle(at) {
        let [x, y, z] = at;
        const all = surfaces(x, z);
        if (!all.length) return start(x, z);
        if (blocked(x, z, y)) for (const [h, kind] of all) if (kind === 'roof') y = Math.max(y, h);
        if (under(all, y) === null) y = Math.min(...all.map(([h]) => h));
        return [x, y, z];
    }

    // A place to stand by someone at `at` who faces yaw (0 looks north, −z; it grows turning to the left): behind
    // them and to one side, where they and what they look at are both seen — or beside them, or wherever within a
    // few metres is level with them, free, and not round a corner from them. null: nowhere.
    function beside(at, yaw) {
        const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
        for (const [back, right] of [[3.4, 1.2], [3.4, -1.2], [2.4, 1], [2.4, -1], [1.2, 1.8], [1.2, -1.8], [0, 2], [0, -2], [3, 0], [-2.5, 1], [-2.5, -1], [1.2, 0.6], [1.2, -0.6]]) {
            const x = at[0] - fx * back + rx * right, z = at[2] - fz * back + rz * right;
            if (blocked(x, z, at[1]) || blocked((x + at[0]) / 2, (z + at[2]) / 2, at[1])) continue;
            const y = ground(x, z, at[1]);
            if (y !== null && Math.abs(y - at[1]) <= STEP) return [x, y, z];
        }
        return null;
    }

    // Where a look ends: the first wall, roof, street or piece of ground along aim (a unit vector) from a place,
    // within far metres of it — or null. What is looked up at from underneath (a bridge) is looked through.
    function sight(from, aim, far = 40) {
        const pace = 0.2;
        let [x, y, z] = from;
        for (let gone = pace; gone <= far; gone += pace) {
            const nx = from[0] + aim[0] * gone, ny = from[1] + aim[1] * gone, nz = from[2] + aim[2] * gone;
            const floor = under(surfaces(nx, nz), y, 0);
            if (floor !== null && ny <= floor) {   // down onto it — a roof too, come to from above: where the look crosses it
                const t = y > ny ? Math.min(1, Math.max(0, (y - floor) / (y - ny))) : 1;
                return [x + (nx - x) * t, floor, z + (nz - z) * t];
            }
            if (wall(nx, nz, ny, 0.02, 0)) {   // a wall, somewhere in this pace: halved until it is found to within a few millimetres
                let free = 0, hit = 1;
                for (let i = 0; i < 6; i++) { const t = (free + hit) / 2; if (wall(x + (nx - x) * t, z + (nz - z) * t, y + (ny - y) * t, 0.02, 0)) hit = t; else free = t; }
                return [x + (nx - x) * free, y + (ny - y) * free, z + (nz - z) * free];
            }
            x = nx; y = ny; z = nz;
        }
        return null;
    }

    // A thrown ball, a moment later. ball: { at: [x, y, z] its middle, v: [x, y, z] m/s }. It falls, bounces off
    // the ground, the streets, the roofs and the walls, rolls, and stops: still. In water it is lost.
    function bounce(ball, seconds, { fall = 1 } = {}) {
        let [x, y, z] = ball.at, [vx, vy, vz] = ball.v, still = false;
        const n = Math.max(1, Math.min(60, Math.ceil(((Math.hypot(vx, vy, vz) + WEIGHT * seconds) * seconds) / 0.1))), dt = seconds / n;
        for (let i = 0; i < n; i++) {
            vy -= WEIGHT * fall * dt;
            let nx = x + vx * dt, nz = z + vz * dt, ny = y + vy * dt, all = surfaces(nx, nz);
            const hit = wall(nx, nz, ny, BALL, 0);
            if (hit && !wall(x, z, y, BALL, 0)) {   // a wall: back off it
                let ax = nx - hit.px, az = nz - hit.pz;
                const d = Math.hypot(ax, az);
                if (d > 1e-6) { ax /= d; az /= d; } else { const speed = Math.hypot(vx, vz) || 1; ax = -vx / speed; az = -vz / speed; }
                const into = vx * ax + vz * az;
                vx = (vx - (1 + SPRING) * into * ax) * GRIP; vz = (vz - (1 + SPRING) * into * az) * GRIP;
                nx = x; nz = z; all = surfaces(x, z);
            } else if ((barred(all, ny - BALL, LIFT, 1.2) && !barred(surfaces(x, z), y - BALL, LIFT, 1.2)) || (y < -1.5 && under(all, y - BALL, LIFT) === null)) {
                vx *= -SPRING; vz *= -SPRING;   // a bank, the wall of a tunnel
                nx = x; nz = z; all = surfaces(x, z);
            }
            const floor = under(all, y - BALL, LIFT);
            if (floor !== null && ny - BALL <= floor) {
                ny = floor + BALL;
                if (vy < -1.5) { vy *= -SPRING; vx *= GRIP; vz *= GRIP; }
                else {
                    const slow = Math.exp(-ROLL * dt);
                    vy = 0; vx *= slow; vz *= slow;
                    if (Math.hypot(vx, vz) < 0.25) { vx = vz = 0; still = true; }
                }
            } else if (ny < -2 && floor === null) return { at: [nx, ny, nz], v: [0, 0, 0], still: true, lost: true };   // into the water
            x = nx; y = ny; z = nz;
            if (still) break;
        }
        return { at: [x, y, z], v: [vx, vy, vz], still, lost: false };
    }

    // A thrown disc a moment later: the faster it goes, the less it falls (it is held up by the air going past it);
    // the air slows it, and its way bends by its turn. Where it meets something it is a ball.
    function glide(disc, seconds) {
        let [vx, vy, vz] = disc.v;
        const level = Math.hypot(vx, vz), held = Math.min(0.9, (level / DISC) ** 2 * 0.9), slow = Math.exp(-0.08 * seconds);
        const turn = (disc.turn ?? 0) * seconds * Math.min(1, level / 6), c = Math.cos(turn), s = Math.sin(turn);
        [vx, vz] = [(vx * c - vz * s) * slow, (vx * s + vz * c) * slow];
        if (held > 0.2 && vy < 0) vy *= Math.exp(-2.5 * held * seconds);   // it sinks, it does not drop
        return bounce({ at: disc.at, v: [vx, vy, vz] }, seconds, { fall: 1 - held });
    }

    return { start, step, move, reel, swing, fling, settle, beside, sight, bounce, glide, ground, blocked, take, put };
}
