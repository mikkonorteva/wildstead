// THE CROW THAT STEALS (Mikko 1.12.2026: "Keksitään jotain kepeää ja kivaa ja hauskaa act 1" — "Oho varis ja kuoppa"):
// out in the open, one's first minutes, a crow lands beside one and looks at one's bag, not at one. Shoo it, and it
// goes (and comes back another day). Let it be, and it hops in and takes something — the shiniest thing one has —
// and is off with it: a short flight, a wait on the ground until one is near, another flight, all the way to its
// tree. Lose it, and it goes home anyway: the nest is always there, and what it took is in it, with whatever else of
// the village's it has taken over the years. Nothing is ever lost to it, only moved.
// Rules only: nothing here knows about the screen (main.js draws it, keeps what it took in one's `nest`).
//
//   THIEF                      the numbers it goes by
//   shinyOf(sheet, { held, rand }) → what it would take: a thing id, or null (one carries nothing it likes)
//   soundNest(raw)             one's nest as it was kept: { took: [[id, n], …], at: when it last took, back: when one last had it back }
//   nestWith(nest, id, now)    → the nest with one more of it in it
//   heldIn(nest)               → how many things are up there
//   mayCome(nest, { now, out }) → whether it may come now (out: seconds one has been out in the open this time)
//   legsOf(from, to, { rand, free }) → where it comes down on the way home: [[x, z], …] — the last of them its tree
//   thiefOf({ at, seed })      → a crow, coming: { state, at, up, yaw, … }
//   thiefStep(c, seconds, { me, nest, rand, free }) → what happened: null | 'landed' | 'took' | 'perched' | 'off' | 'lost' | 'home' | 'gone'
//   shoo(c, from)              → whether it went (a crow that has something does not care)
//   scatter(c, from)           it is put off its tree (one is in its nest)
//   poseState(c)               → what animals.js poseOf wants of it, as it is now
import { THINGS } from './things.js';

export const THIEF = {
    first: 75,            // seconds out in the open before it comes, the first time
    again: 40 * 60,       // seconds after it last took something, or one last had it back, before it comes again
    tries: 0.2, looks: 120,   // after that: the chance each time it looks, every so many seconds
    from: 28,             // how far off it comes from
    sits: 2.6,            // how far from one it lands
    eyes: 6,              // how long it eyes one's bag before it goes for it
    reach: 0.7,           // how near it comes to take
    legs: [3, 7], leg: 24,   // how many times it comes down on the way home (and about how far apart)
    near: 10,             // how near one must come before it is off again
    lost: 75, gives: 25,  // how far behind one may fall, and for how long, before it gives one up and goes home
    most: 6,              // what the nest holds before it stops coming (things one has not taken back)
    fly: 9, hop: 1.6, high: 6,
    sat: 600,             // how long it sits on its tree before it goes about its day
};
const SHINY_GEAR = ['compass', 'lens', 'whistle', 'charm', 'picks', 'firesteel', 'reader', 'lure', 'snare', 'spade', 'gloves'];
const SHINY_TAGS = ['scrap', 'relic', 'rare', 'oldworld'];
// What it would take: the shiny things first — anything old-world, a small bright tool (never the one in one's hand,
// never what the story turns on) — and, with none of those, something to eat.
export function shinyOf(sheet, { held = null, rand = Math.random } = {}) {
    if (!sheet) return null;
    const ok = (id) => THINGS[id] && !THINGS[id].tags.includes('story') && id !== held;
    const goods = Object.keys(sheet.goods).filter(id => sheet.goods[id] > 0 && ok(id) && SHINY_TAGS.some(t => THINGS[id].tags.includes(t)));
    const gear = sheet.bag.filter(id => ok(id) && SHINY_GEAR.includes(id));
    const shiny = [...goods, ...gear];
    if (shiny.length) return shiny[Math.floor(rand() * shiny.length)];
    const food = Object.keys(sheet.goods).filter(id => sheet.goods[id] > 0 && ok(id) && THINGS[id].tags.includes('food'));
    return food.length ? food[Math.floor(rand() * food.length)] : null;
}

export function soundNest(raw) {
    const out = { took: [], at: 0, back: 0 };
    if (!raw || typeof raw !== 'object') return out;
    if (Array.isArray(raw.took)) for (const e of raw.took.slice(0, 40)) if (Array.isArray(e) && THINGS[e[0]] && Number.isInteger(e[1]) && e[1] > 0) { const had = out.took.find(t => t[0] === e[0]); if (had) had[1] = Math.min(99, had[1] + e[1]); else out.took.push([e[0], Math.min(99, e[1])]); }
    if (Number.isFinite(raw.at)) out.at = raw.at;
    if (Number.isFinite(raw.back)) out.back = raw.back;
    return out;
}
export function nestWith(nest, id, now = Date.now()) {
    const took = nest.took.map(t => [...t]), had = took.find(t => t[0] === id);
    if (had) had[1] = Math.min(99, had[1] + 1); else took.push([id, 1]);
    return { ...nest, took, at: now };
}
export const heldIn = (nest) => nest.took.reduce((n, t) => n + t[1], 0);
export function mayCome(nest, { now = Date.now(), out = 0 } = {}) {
    if (heldIn(nest) >= THIEF.most) return false;
    if (!nest.at) return out >= THIEF.first;
    return (now - Math.max(nest.at, nest.back)) / 1000 >= THIEF.again;
}

const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
// Where it comes down on its way home: a zigzag, so many times, its tree the last of them — each a place it can stand (free).
export function legsOf(from, to, { rand = Math.random, free = () => true } = {}) {
    const d = far(from, to), n = Math.max(THIEF.legs[0], Math.min(THIEF.legs[1], Math.round(d / THIEF.leg))), ux = (to[0] - from[0]) / (d || 1), uz = (to[1] - from[1]) / (d || 1), out = [];
    for (let i = 1; i < n; i++) {
        const t = i / n, side = (i % 2 ? 1 : -1) * (5 + rand() * 6), base = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
        const tries = [side, -side, side * 0.4, 0].map(s => [base[0] - uz * s, base[1] + ux * s]), at = tries.find(p => free(p[0], p[1]));
        if (at) out.push(at);
    }
    out.push([...to]);
    return out;
}

export function thiefOf({ at, seed = 1 }) {
    return { state: 'come', at: [...at], up: THIEF.high, yaw: 0, t: 0, legs: null, leg: 0, from: 0, behind: 0, speed: 0, gait: 0, seed, look: null, thing: null };
}
const turnTo = (c, to) => { c.yaw = Math.atan2(to[0] - c.at[0], to[1] - c.at[1]); };
// Along the ground or through the air, towards `to`, so fast: → whether it is there.
function goTo(c, to, speed, seconds) {
    const d = far(c.at, to);
    if (d < 0.05) return true;
    const step = Math.min(d, speed * seconds);
    turnTo(c, to);
    c.at = [c.at[0] + (to[0] - c.at[0]) / d * step, c.at[1] + (to[1] - c.at[1]) / d * step];
    c.speed = speed; c.gait += step;
    return d - step < 0.05;
}
// Up over the way, and down at the end of it (base: how high it comes down — the top of its tree).
function arc(c, to, base) { const left = far(c.at, to); c.up = Math.max(base, Math.min(THIEF.high, left * 0.8, (c.from - left) * 1.4 + 0.6)); }
function begin(c, state, more = null) { c.state = state; c.t = 0; Object.assign(c, more); }
function nextLeg(c) { c.from = far(c.at, c.legs[c.leg]) || 1; begin(c, 'flee'); }

export function thiefStep(c, seconds, { me, nest, rand = Math.random }) {
    c.t += seconds; c.speed = 0;
    const toMe = me ? far(c.at, me) : Infinity;
    if (c.state === 'come') {   // over, and down beside one — on the side it came from
        if (!me) { begin(c, 'gone'); return 'gone'; }
        const d = toMe || 1, spot = [me[0] + (c.at[0] - me[0]) / d * THIEF.sits, me[1] + (c.at[1] - me[1]) / d * THIEF.sits];
        if (!c.from) c.from = far(c.at, spot) || 1;
        c.up = Math.min(THIEF.high, far(c.at, spot) * 0.5);
        if (goTo(c, spot, THIEF.fly, seconds)) { c.up = 0; c.look = [...me]; begin(c, 'eye'); return 'landed'; }
        return null;
    }
    if (c.state === 'eye') {   // on the ground, its head on one side, looking at the bag
        if (!me) { begin(c, 'gone'); return 'gone'; }
        c.look = [...me]; turnTo(c, me);
        if (toMe > 9) { c.from = 0; begin(c, 'come'); return null; }   // (one walked off: it follows)
        if (toMe > THIEF.sits + 1.5) goTo(c, me, THIEF.hop, seconds);
        if (c.t >= THIEF.eyes) begin(c, 'snatch');
        return null;
    }
    if (c.state === 'snatch') {   // in, quick
        if (!me) { begin(c, 'gone'); return 'gone'; }
        if (goTo(c, me, THIEF.hop * 2.2, seconds) || toMe <= THIEF.reach) { c.legs = null; c.leg = 0; return 'took'; }   // (main.js takes it: then off — run(c, legs) — or away, with nothing)
        if (c.t > 6) { begin(c, 'away', { to: [c.at[0] + 30, c.at[1] + 30], from: 40 }); return null; }
        return null;
    }
    if (c.state === 'flee') {   // off with it, to where it next comes down
        const to = c.legs[c.leg], last = c.leg === c.legs.length - 1;
        arc(c, to, last ? nest.high : 0);
        if (goTo(c, to, THIEF.fly, seconds)) {
            c.up = last ? nest.high : 0;
            if (last) { begin(c, 'nest'); return 'home'; }
            begin(c, 'wait', { behind: 0 }); return 'perched';
        }
        return null;
    }
    if (c.state === 'wait') {   // down, waiting for one — it wants to be followed, it seems
        if (me) { c.look = [...me]; turnTo(c, me); }
        if (toMe < THIEF.near) { c.leg++; nextLeg(c); return 'off'; }
        c.behind = toMe > THIEF.lost ? c.behind + seconds : 0;
        if (c.behind > THIEF.gives) { c.legs = [c.legs.at(-1)]; c.leg = 0; nextLeg(c); return 'lost'; }   // (given up on one: straight home)
        return null;
    }
    if (c.state === 'nest') {   // on its tree, pleased with itself
        if (me) c.look = [...me];
        if (c.t > THIEF.sat) { begin(c, 'gone'); return 'gone'; }
        return null;
    }
    if (c.state === 'away') {   // off about its day, high: gone
        arc(c, c.to, 0); c.up = Math.max(c.up, 2);
        if (goTo(c, c.to, THIEF.fly, seconds)) { begin(c, 'gone'); return 'gone'; }
        return null;
    }
    return null;
}
// Off with it: the way home (main.js, once it has it).
export function run(c, legs) { c.legs = legs; c.leg = 0; nextLeg(c); }
export function shoo(c, from) {
    if (!['come', 'eye', 'snatch'].includes(c.state)) return false;
    const d = far(c.at, from) || 1;
    begin(c, 'away', { to: [c.at[0] + (c.at[0] - from[0]) / d * 40, c.at[1] + (c.at[1] - from[1]) / d * 40], from: 40 });
    return true;
}
export function scatter(c, from) { if (c.state === 'nest' || c.state === 'wait') { const d = far(c.at, from) || 1; begin(c, 'away', { to: [c.at[0] + (c.at[0] - from[0]) / d * 40, c.at[1] + (c.at[1] - from[1]) / d * 40], from: 40 }); } }
// What animals.js poseOf is to make of it: flying, looking, pecking about.
export function poseState(c) {
    const flying = c.state === 'come' || c.state === 'flee' || c.state === 'away';
    const state = flying ? 'fly' : c.state === 'eye' || c.state === 'wait' ? 'alert' : c.state === 'nest' ? (Math.floor(c.t / 4) % 3 === 0 ? 'gesture' : 'alert') : c.state === 'snatch' ? 'walk' : 'idle';
    return { kind: 'crow', state, t: state === 'gesture' ? c.t % 4 : c.t, until: state === 'gesture' ? 4 - (c.t % 4) : 1, seed: c.seed, up: c.up, speed: c.speed, gait: c.gait, look: c.look, at: c.at, yaw: c.yaw, down: false };
}
