// What lives in the country round the village (Mikko 29.11.2026: "kaikki metsästettävät eläimet" — fox, hare,
// squirrel, roe deer, moose, bear, wolf, wild boar, badger, hedgehog; the owl and the crow over the ground; and, the
// place being what it is, the tanuki and the sika deer). Each kind is DATA: how it is built (models/animal.js draws
// it of boxes), how fast it goes, how near it lets one come, when it is awake, and the one thing only it does. What
// one is told of an animal one is told by how it stands and moves — a fox stops to listen, a deer lifts its head, a
// bear rears to smell the air, a squirrel flicks its tail — so most of this file is that: what it does next (step),
// and how its body is held while it does it (poseOf). Rules and numbers only: nothing here knows about the screen.
//
//   (yields: what one takes of it, hunted: [[thing, n], …] or null — it is not hunted; need: how hard a mark it is)
//   SPECIES                          every kind: { name, rig: 'four' | 'bird', where, awake, n, band, walk, run, wary,
//                                    shy, range, gesture, shape, … } — hides: out of sight in its hours of rest (a
//                                    burrow, a nest, a hollow tree); bold: it does not run, it looks — and then goes;
//                                    curls: it does neither
//   homesOf({ area, fits, rand })    → [{ id, kind, home: [x, z], seed }] — where each one lives (the same for everyone)
//   animalOf(home)                   → an animal as it starts: { id, kind, at, yaw, state, … }
//   step(a, seconds, world)          what it does for so long. world: { threat: { at: [x, z], fast } | null, hour,
//                                    free(x, z) → whether it can stand there, rand() }
//   poseOf(a)                        → how it holds itself now: the numbers models/animal.js sets its joints by
//   scared(a, from)                  a loud thing at [x, z]: it runs (a shot — whatever it is, it has heard one before)
//   wounded(a, from, rand)           a shot that went in and did not drop it: it is off, bleeding, and lies down
//                                    somewhere along the way (a.down, a.bled) — or, one that fights (CHARGES), it comes back
//   (DANGER, Mikko 1.12.2026 "karhu tai susilauma voisi hyökätä takaisin"): a bear met too close, a boar cornered, a
//   wolf at its hours, anything that fights and is hurt — it charges (state 'charge') and, reaching one, strikes
//   (a.struck: set for one frame, read by whoever draws it — fauna.js — and cleared). world.safe: one is by a fire
//   that burns: nothing begins a charge there.
// A sequence of numbers 0…1 from a seed: the same every time.
export const sequenceOf = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// shape, metres — body: [long, wide, high]; leg: [long, thick]; neck: [long, thick, up°]; head, snout: [long, wide,
// high]; ear: [wide, high, thick, out°]; tail: [long, thick, up° from straight back]. Colours as they are painted.
export const SPECIES = {
    hare: { name: 'A hare', rig: 'four', where: 'open', awake: 'day', n: 5, band: 2, walk: 1.3, run: 9.5, wary: 22, shy: 12, range: 30, gesture: 'upright', gait: 'hop', grazes: true, yields: [['game', 1]], need: 8,
        shape: { body: [0.42, 0.2, 0.2], leg: [0.15, 0.06], hind: [0.19, 0.085], neck: [0.05, 0.12, 50], head: [0.15, 0.13, 0.13], snout: [0.05, 0.08, 0.07], ear: [0.045, 0.18, 0.03, 8], tail: [0.06, 0.08, 40], coat: 0x9a7b55, belly: 0xd9cdb8, tip: 0xf2efe8 } },
    squirrel: { hides: true, name: 'A squirrel', rig: 'four', where: 'wood', awake: 'day', n: 6, band: 1, walk: 1.5, run: 6, wary: 12, shy: 6, range: 16, gesture: 'flick', gait: 'hop', yields: [['pelt', 1]], need: 10,
        shape: { body: [0.2, 0.1, 0.1], leg: [0.065, 0.035], neck: [0.03, 0.07, 50], head: [0.09, 0.085, 0.08], snout: [0.03, 0.05, 0.04], ear: [0.025, 0.05, 0.02, 10], tail: [0.2, 0.085, 78], coat: 0xa2512b, belly: 0xefe6d6, tailc: 0xb05c30 } },
    fox: { hides: true, name: 'A fox', rig: 'four', where: 'edge', awake: 'dusk', n: 4, band: 1, walk: 1.4, run: 8, wary: 26, shy: 14, range: 45, gesture: 'listen', yields: [['pelt', 1]], need: 11,
        shape: { body: [0.62, 0.2, 0.22], leg: [0.3, 0.065], neck: [0.14, 0.13, 45], head: [0.17, 0.16, 0.14], snout: [0.12, 0.07, 0.06], ear: [0.06, 0.11, 0.03, 12], tail: [0.42, 0.13, -25], coat: 0xc8642a, belly: 0xf0e6d8, snoutc: 0xf0e6d8, legs: 0x2a2220, earc: 0x2a2220, tip: 0xf4efe6 } },
    tanuki: { hides: true, name: 'A tanuki', rig: 'four', where: 'edge', awake: 'night', n: 4, band: 2, walk: 0.9, run: 4.5, wary: 14, shy: 6, range: 26, gesture: 'upright', yields: [['pelt', 1]], need: 8,
        shape: { body: [0.5, 0.27, 0.25], leg: [0.16, 0.075], neck: [0.06, 0.17, 35], head: [0.17, 0.2, 0.15], snout: [0.08, 0.08, 0.06], ear: [0.05, 0.05, 0.03, 25], tail: [0.24, 0.14, -20], coat: 0x8f7e68, belly: 0x6a5c4e, legs: 0x2b2522, mask: 0x2b2522, earc: 0x2b2522, tip: 0x3a322c } },
    badger: { hides: true, name: 'A badger', rig: 'four', where: 'wood', awake: 'night', n: 3, band: 1, walk: 0.8, run: 4, wary: 12, shy: 5, range: 22, gesture: 'dig', yields: [['pelt', 1]], need: 9,
        shape: { body: [0.62, 0.3, 0.22], leg: [0.12, 0.09], neck: [0.06, 0.18, 15], head: [0.2, 0.16, 0.13], snout: [0.1, 0.08, 0.07], ear: [0.04, 0.035, 0.02, 30], tail: [0.14, 0.08, -10], coat: 0x86837e, belly: 0x1e1c1c, legs: 0x1e1c1c, face: 0xe8e4dc, mask: 0x1e1c1c, tip: 0xc9c5bd } },
    hedgehog: { hides: true, name: 'A hedgehog', rig: 'four', where: 'edge', awake: 'night', n: 4, band: 1, walk: 0.35, run: 0.8, wary: 7, shy: 3.5, range: 12, gesture: 'snuffle', curls: true, yields: null, need: 0,
        shape: { body: [0.24, 0.17, 0.13], leg: [0.035, 0.03], neck: [0.01, 0.08, 0], head: [0.08, 0.09, 0.08], snout: [0.05, 0.04, 0.035], ear: [0.02, 0.02, 0.01, 20], tail: null, coat: 0x5a4a3a, belly: 0xc9b79c, face: 0xc9b79c, spines: 0xb8a888 } },
    roe: { name: 'A roe deer', rig: 'four', where: 'edge', awake: 'day', n: 3, band: 3, walk: 1.2, run: 10, wary: 30, shy: 17, range: 45, gesture: 'headup', grazes: true, yields: [['venison', 2]], need: 11,
        shape: { body: [0.95, 0.28, 0.36], leg: [0.58, 0.07], neck: [0.34, 0.14, 62], head: [0.2, 0.13, 0.14], snout: [0.11, 0.08, 0.08], ear: [0.07, 0.13, 0.02, 35], tail: [0.05, 0.09, 20], coat: 0xa9683c, belly: 0xd9c4a6, rump: 0xf2ece0, tip: 0xf2ece0, antlers: 0.14 } },
    sika: { name: 'A sika deer', rig: 'four', where: 'open', awake: 'day', n: 2, band: 4, walk: 1.1, run: 9, wary: 16, shy: 8, range: 40, gesture: 'bow', grazes: true, yields: [['venison', 3], ['antler', 1]], need: 10,
        shape: { body: [1.25, 0.36, 0.46], leg: [0.72, 0.085], neck: [0.42, 0.17, 58], head: [0.24, 0.15, 0.16], snout: [0.13, 0.09, 0.09], ear: [0.08, 0.14, 0.025, 40], tail: [0.12, 0.075, -60], coat: 0xb07a48, belly: 0xe2d2b8, rump: 0xf4efe4, tip: 0xf4efe4, spots: 0xf1e7d2, antlers: 0.34 } },
    moose: { name: 'A moose', rig: 'four', where: 'wet', awake: 'day', n: 2, band: 1, walk: 1.0, run: 7, wary: 34, shy: 9, range: 60, gesture: 'shake', grazes: true, bold: true, yields: [['venison', 5], ['antler', 1]], need: 13,
        shape: { body: [2.0, 0.62, 0.85], leg: [1.15, 0.16], neck: [0.6, 0.36, 30], head: [0.5, 0.26, 0.3], snout: [0.3, 0.24, 0.27], ear: [0.1, 0.2, 0.04, 45], tail: [0.08, 0.08, -60], coat: 0x4a3528, belly: 0x3c2b21, legs: 0x8d7d6b, snoutc: 0x6b5545, hump: 0.2, palms: 0.55 } },
    bear: { name: 'A bear', rig: 'four', where: 'wood', awake: 'day', n: 2, band: 1, walk: 0.9, run: 8, wary: 36, shy: 12, range: 60, gesture: 'rear', bold: true, yields: [['venison', 4], ['pelt', 2]], need: 15,
        shape: { body: [1.5, 0.75, 0.75], leg: [0.55, 0.24], neck: [0.28, 0.5, 22], head: [0.4, 0.42, 0.36], snout: [0.2, 0.2, 0.17], ear: [0.11, 0.1, 0.06, 35], tail: [0.08, 0.1, -30], coat: 0x4f3a2a, belly: 0x443122, snoutc: 0x9a7c5c, bib: 0xe9dfc8 } },
    wolf: { hides: true, name: 'A wolf', rig: 'four', where: 'wood', awake: 'dusk', n: 1, band: 3, walk: 1.5, run: 9, wary: 40, shy: 10, range: 80, gesture: 'howl', bold: true, yields: [['pelt', 2]], need: 14,
        shape: { body: [1.05, 0.3, 0.38], leg: [0.52, 0.085], neck: [0.26, 0.2, 40], head: [0.24, 0.2, 0.18], snout: [0.17, 0.09, 0.085], ear: [0.07, 0.1, 0.03, 12], tail: [0.42, 0.11, -55], coat: 0x8b8780, belly: 0xd6d0c4, snoutc: 0xd6d0c4, legs: 0xb5afa4, tip: 0x2c2a28 } },
    boar: { hides: true, name: 'A wild boar', rig: 'four', where: 'wood', awake: 'dusk', n: 2, band: 3, walk: 1.0, run: 7.5, wary: 24, shy: 8, range: 45, gesture: 'root', bold: true, yields: [['venison', 3]], need: 12,
        shape: { body: [1.1, 0.42, 0.55], leg: [0.36, 0.11], neck: [0.12, 0.38, 4], head: [0.34, 0.3, 0.3], snout: [0.22, 0.15, 0.14], ear: [0.08, 0.09, 0.03, 30], tail: [0.16, 0.035, -40], coat: 0x3f3229, belly: 0x352a22, legs: 0x241c17, snoutc: 0x6e5a4d, crest: 0x241c17, tusks: 0xf0ead8 } },
    crow: { hides: true, name: 'A crow', rig: 'bird', where: 'open', awake: 'day', n: 5, band: 2, walk: 0.5, run: 9, wary: 18, shy: 9, range: 60, gesture: 'peck', high: 7, yields: null, need: 0,
        shape: { body: [0.26, 0.13, 0.13], head: [0.1, 0.09, 0.09], beak: [0.07, 0.03, 0.035], wing: [0.3, 0.15], tail: [0.13, 0.1], leg: [0.07, 0.015], tilt: 15, coat: 0x17171b, wingc: 0x22222a, beakc: 0x101012 } },
    // THE VILLAGE'S OWN (Mikko 30.11.2026: "koiria pitää olla enemmänkin. ja kissoja. ja kylässä myös kanoja"): none
    // of them out in the country (n: 0) — they are the village's (pets.js, main.js), and can be one's own.
    dog: { name: 'A dog', rig: 'four', where: 'open', awake: 'day', n: 0, band: 0, walk: 2.2, run: 6.8, wary: 6, shy: 2, range: 10, gesture: 'sit', pet: true, yields: null, need: 0,
        shape: { body: [0.66, 0.24, 0.3], leg: [0.34, 0.075], neck: [0.17, 0.17, 42], head: [0.2, 0.18, 0.17], snout: [0.13, 0.09, 0.08], ear: [0.07, 0.09, 0.025, 28], tail: [0.3, 0.07, 25], coat: 0xa0703c, belly: 0xe8dcc8, snoutc: 0xe8dcc8, legs: 0xa0703c,
            coats: [[0xa0703c, 0xe8dcc8, 0xa0703c], [0x2b2622, 0xe8e2d6, 0x2b2622], [0xd8c8a8, 0xf2ece0, 0xd8c8a8], [0x6b4a32, 0x6b4a32, 0x3a2a20], [0x8a8580, 0xe0dcd4, 0x8a8580]] } },
    cat: { name: 'A cat', rig: 'four', where: 'open', awake: 'day', n: 0, band: 0, walk: 1.3, run: 5.5, wary: 5, shy: 2.5, range: 8, gesture: 'sit', pet: true, gait: 'hop', yields: null, need: 0,
        shape: { body: [0.4, 0.15, 0.16], leg: [0.18, 0.05], neck: [0.05, 0.11, 40], head: [0.13, 0.13, 0.11], snout: [0.04, 0.06, 0.04], ear: [0.04, 0.06, 0.02, 10], tail: [0.32, 0.04, 70], coat: 0xd87a32, belly: 0xf2e6d6, legs: 0xd87a32,
            coats: [[0xd87a32, 0xf2e6d6, 0xd87a32], [0x1c1a1a, 0x1c1a1a, 0x1c1a1a], [0x8a8a90, 0xd0d0d4, 0x8a8a90], [0xf2eee6, 0xf2eee6, 0xf2eee6], [0x5a4a3a, 0xc8b8a0, 0x5a4a3a]] } },
    hen: { name: 'A hen', rig: 'bird', where: 'open', awake: 'day', n: 0, band: 0, walk: 0.7, run: 3.2, wary: 5, shy: 2.2, range: 8, gesture: 'peck', pet: true, high: 1.1, yields: null, need: 0,
        shape: { body: [0.3, 0.2, 0.22], head: [0.1, 0.12, 0.1], beak: [0.05, 0.03, 0.03], wing: [0.18, 0.14], tail: [0.12, 0.14], leg: [0.13, 0.022], tilt: 18, coat: 0xa85a2a, wingc: 0x8a4420, beakc: 0xe0a83a, comb: 0xd83a2a,
            coats: [[0xa85a2a, 0x8a4420], [0xf2eee4, 0xe0dccf], [0x2a2622, 0x3a3430], [0xc89a5a, 0xa87a3a]] } },
    owl: { hides: true, name: 'An owl', rig: 'bird', where: 'wood', awake: 'night', n: 3, band: 1, walk: 0, run: 5, wary: 30, shy: 6, range: 40, gesture: 'turn', high: 9, perch: 2.4, yields: null, need: 0,
        shape: { body: [0.3, 0.2, 0.2], head: [0.17, 0.22, 0.19], beak: [0.03, 0.03, 0.04], wing: [0.42, 0.22], tail: [0.1, 0.14], leg: [0.05, 0.03], tilt: 70, coat: 0x8a6d4a, wingc: 0x6f5639, belly: 0xe6d8bd, face: 0xe9dcc2, beakc: 0x3a2f22, eyes: 0x1a1612 } },
};

// When a kind is up and about, by the hour: the rest of the day it lies where it lives.
const AWAKE = { day: (h) => h >= 5 && h < 21, night: (h) => h >= 20 || h < 6, dusk: (h) => h < 9 || h >= 16, any: () => true };
export const awake = (kind, hour) => AWAKE[SPECIES[kind].awake](hour);

// Where each one lives: so many of each kind, in bands, each band at a place its kind likes (fits(kind, x, z)) —
// tried for with a sequence of its own, so that it is the same country for everyone.
export function homesOf({ area, fits, rand }) {
    const out = [];
    for (const [kind, sp] of Object.entries(SPECIES)) {
        for (let b = 0; b < sp.n; b++) {
            let at = null;
            for (let tries = 0; tries < 120 && !at; tries++) { const x = area.x0 + rand() * (area.x1 - area.x0), z = area.z0 + rand() * (area.z1 - area.z0); if (fits(kind, x, z)) at = [x, z]; }
            if (!at) continue;
            for (let m = 0; m < sp.band; m++) {
                let p = at;
                if (m) for (let tries = 0; tries < 12; tries++) { const q = [at[0] + (rand() - 0.5) * 9, at[1] + (rand() - 0.5) * 9]; if (fits(kind, q[0], q[1], true)) { p = q; break; } }
                out.push({ id: `${kind}.${b}.${m}`, kind, home: p, seed: Math.floor(rand() * 1e9) });
            }
        }
    }
    return out;
}
export function animalOf({ id, kind, home, seed }) {
    return { id, kind, home: [...home], seed, at: [...home], yaw: (seed % 628) / 100, state: 'idle', until: 1 + (seed % 400) / 100, to: null, t: 0, gait: 0, speed: 0, up: 0, look: null, alarm: 0, down: false };
}

// What fights back (Mikko 1.12.2026): near: how close one may come before it comes at one (in its waking hours);
// hurt: whether a wound turns it on one; harm: how hard it strikes (a share of one's strength, fauna.js → main.js).
export const CHARGES = {
    bear: { near: 6, hurt: true, harm: 2.5, speed: 0.95, warns: 1.6 },
    boar: { near: 4, hurt: true, harm: 1.5, speed: 1, warns: 0.8 },
    moose: { near: 0, hurt: true, harm: 2.5, speed: 0.85, warns: 0 },
    wolf: { near: 20, hurt: true, harm: 1, speed: 0.9, warns: 1.2 },
};
const BLEEDS = [22, 40], BETWEEN = 2.2;   // …and seconds between one blow and the next   // seconds a wounded one goes on before it lies down, at the least and the most

const turnTo = (a, want, by) => { let d = want - a.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); a.yaw += Math.max(-by, Math.min(by, d)); return Math.abs(d); };
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const begin = (a, state, seconds, more = null) => { a.state = state; a.until = seconds; a.t = 0; a.to = null; Object.assign(a, more); };
export function scared(a, from) { if (!a.down && !SPECIES[a.kind].curls && a.state !== 'charge') begin(a, 'flee', 5, { look: [...from], alarm: 1 }); }
export function wounded(a, from, rand = Math.random) {
    if (a.down) return;
    a.bleed = BLEEDS[0] + rand() * (BLEEDS[1] - BLEEDS[0]);
    if (CHARGES[a.kind]?.hurt) begin(a, 'charge', 14, { look: [...from], alarm: 1 });
    else begin(a, 'flee', 9, { look: [...from], alarm: 1 });
}

const WAYS = [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2, -2, 2.5, -2.5, Math.PI];   // how far off the way it would run, radians, in the order it tries them
// What one of them does for so long. free(x, z, from): whether it can go there — from: the place it stands, coming to it.
export function step(a, seconds, { threat = null, hour = 12, free, rand, lure = null }) {
    if (a.down) return;   // (taken: it lies where it fell)
    const sp = SPECIES[a.kind], bird = sp.rig === 'bird', up = awake(a.kind, hour);
    a.t += seconds; a.until -= seconds;
    if (a.bleed !== undefined) { a.bleed -= seconds; if (a.bleed <= 0) { a.down = true; a.bled = true; a.state = 'down'; a.up = 0; a.speed = 0; return; } }   // (wounded: it goes as far as it can)
    const seen = threat ? far(threat.at, a.at) : Infinity, wary = sp.wary * (threat?.fast ? 1.3 : 1) * (up ? 1 : 0.45), shy = sp.shy * (threat?.fast ? 1.4 : 1) * (up ? 1 : 0.6);
    const away = () => { const dx = a.at[0] - threat.at[0], dz = a.at[1] - threat.at[1], d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d]; };
    const walkOn = (speed, turn) => {   // towards a.to, as fast; → whether it got on
        const dx = a.to[0] - a.at[0], dz = a.to[1] - a.at[1], d = Math.hypot(dx, dz);
        if (d < 0.25) return false;
        const off = turnTo(a, Math.atan2(dx, dz), turn * seconds), go = speed * seconds * (off > 1.2 ? 0.25 : 1), nx = a.at[0] + Math.sin(a.yaw) * go, nz = a.at[1] + Math.cos(a.yaw) * go;
        if (!bird && !free(nx, nz, a.at)) return false;
        a.at = [nx, nz]; a.gait += go; a.speed = speed;
        return true;
    };
    // Which way to run: away — or, that way being water, a drop or a wall, the nearest to it that is not. Kept to for a
    // moment, not thought of anew at every step: or it would stand at the water's edge twitching (Mikko 26.12.2026).
    const clear = (yaw, long) => { let p = a.at; for (let d = 0.7; d <= long; d += 0.7) { const q = [a.at[0] + Math.sin(yaw) * d, a.at[1] + Math.cos(yaw) * d]; if (!free(q[0], q[1], p)) return false; p = q; } return true; };
    const wayOut = (want) => { const s = a.seed % 2 ? 1 : -1; for (const long of [4.9, 2.1]) for (const off of WAYS) if (clear(want + off * s, long)) return want + off * s; return null; };
    a.speed = 0; a.bored = Math.max(0, (a.bored ?? 0) - seconds);   // bored: it has looked its fill, and is walking off
    // what fights: one too near, in its waking hours — and nothing begins by a fire that burns
    const C = CHARGES[a.kind];
    if (C && threat && !threat.safe && up && a.state !== 'charge' && a.state !== 'flee' && !a.again && seen < C.near && !(a.calm > 0)) { begin(a, 'stare', C.warns, { look: [...threat.at], alarm: 1, again: true }); return; }
    a.calm = Math.max(0, (a.calm ?? 0) - seconds);
    if (a.state === 'charge') {
        if (!threat || threat.safe || seen > 45 || a.until <= 0) { a.calm = 25; begin(a, 'walk', 8, { to: threat ? [a.at[0] + away()[0] * 25, a.at[1] + away()[1] * 25] : [...a.home], bored: 9 }); }
        else if (seen < 1.5 + sp.shape.body[0] * 0.5) {   // there: it strikes, and backs off a step, and comes again
            a.struck = C?.harm ?? 1; a.calm = 0;
            begin(a, 'stare', BETWEEN, { look: [...threat.at], again: true });
        } else { a.to = [...threat.at]; walkOn(sp.run * (C?.speed ?? 0.9) * (a.bleed !== undefined ? 0.8 : 1), 6); }
        a.alarm = 1;
        return;
    }
    if (a.state === 'stare' && a.again) {   // a warning, or a breath between blows: it stands its ground, looking at one — then comes again, if one is still there
        if (threat) { a.look = [...threat.at]; turnTo(a, Math.atan2(threat.at[0] - a.at[0], threat.at[1] - a.at[1]), 3 * seconds); }
        if (a.until > 0) return;
        a.again = false;
        if (threat && !threat.safe && seen < Math.max(12, (C?.near ?? 0) * 1.6)) { begin(a, 'charge', 10, { look: [...threat.at], alarm: 1 }); return; }
        a.calm = 20; begin(a, 'walk', 8, { to: threat ? [a.at[0] + away()[0] * 20, a.at[1] + away()[1] * 20] : [...a.home], bored: 9 }); return;
    }
    // seen first of all: someone near
    if (threat && a.bored > 0 && seen > shy * 0.45) { /* (going its own way: one is not worth another look) */ }
    else if (threat && a.state !== 'flee' && a.state !== 'fly' && seen < shy) {
        if (sp.curls) { if (a.state !== 'curl') begin(a, 'curl', 4); else a.until = 4; }
        else if (sp.bold && seen > shy * 0.45) { if (a.state !== 'stare') begin(a, 'stare', 3, { look: [...threat.at] }); else { a.until = 3; a.look = [...threat.at]; } }
        else begin(a, bird ? 'fly' : 'flee', bird ? 9 : 6, { look: [...threat.at], alarm: 1, ...(bird ? { to: null } : null) });
    } else if (threat && seen < wary && ['idle', 'walk', 'graze', 'gesture', 'rest'].includes(a.state)) begin(a, 'alert', 2.5, { look: [...threat.at] });

    if (a.state === 'alert' || a.state === 'stare') {   // stood still, looking at what it has seen
        if (threat && seen < wary * 1.2) { a.look = [...threat.at]; a.until = Math.max(a.until, 1.2); }
        if (!bird || sp.walk) turnTo(a, Math.atan2(a.look[0] - a.at[0], a.look[1] - a.at[1]), (a.state === 'stare' ? 1.2 : 2.5) * seconds);
        if (a.until <= 0) { if (a.state === 'stare' && threat && seen < wary) begin(a, 'walk', 8, { to: [a.at[0] + away()[0] * 18, a.at[1] + away()[1] * 18], bored: 9 }); else begin(a, 'idle', 1 + rand() * 2); }
    } else if (a.state === 'flee') {   // off, away from it — and a little to one side, as a thing runs that is afraid
        a.keeps = (a.keeps ?? 0) - seconds;
        if (a.keeps <= 0 || !a.to) {
            const [ux, uz] = threat ? away() : [Math.sin(a.yaw), Math.cos(a.yaw)], side = threat ? ((a.seed % 2) * 2 - 1) * 0.35 : 0, want = Math.atan2(ux - uz * side, uz + ux * side), way = wayOut(want);
            a.cornered = way === null; a.keeps = way === want ? 0.25 : 0.8;
            if (way !== null) a.to = [a.at[0] + Math.sin(way) * 12, a.at[1] + Math.cos(way) * 12];
        }
        if (a.bleed !== undefined && a.until <= 0) a.until = 6;   // (hurt: it does not stop to look back)
        if (!a.cornered && !walkOn(sp.run * (a.bleed !== undefined ? 0.7 : 1), 9)) a.keeps = Math.min(a.keeps, 0.2);   // (cornered: it crouches where it is; stopped short: it turns, and thinks again)
        if (a.until <= 0 || seen > wary * 1.7) begin(a, 'alert', 2, { look: threat ? [...threat.at] : [a.at[0] - Math.sin(a.yaw), a.at[1] - Math.cos(a.yaw)] });
    } else if (a.state === 'fly') {   // a bird: up, over to somewhere else it knows, and down again
        if (!a.to) { const r = 14 + rand() * (sp.range - 14), w = rand() * Math.PI * 2; a.to = [a.home[0] + Math.sin(w) * r * 0.5, a.home[1] + Math.cos(w) * r * 0.5]; if (sp.perch) a.to = [...a.home]; if (threat && far(a.to, threat.at) < sp.shy * 1.5 && !sp.perch) a.to = [a.at[0] + away()[0] * 30, a.at[1] + away()[1] * 30]; a.from = far(a.at, a.to) || 1; }
        const left = far(a.at, a.to), high = sp.high, base = sp.perch && left < 1.5 ? sp.perch : 0;
        a.up += (Math.max(base, Math.min(high, left * 0.8, (a.from - left) * 1.4 + 1.2)) - a.up) * Math.min(1, seconds * 3);
        if (!walkOn(sp.run, 3) || a.until <= -6) { a.up = sp.perch && far(a.at, a.home) < 2 ? sp.perch : 0; begin(a, 'idle', 2 + rand() * 3); }
    } else if (a.state === 'curl') { if (a.until <= 0) begin(a, 'idle', 2); }
    else if (!up) {   // its hours of rest: back to where it lives, and down
        if (a.state !== 'rest') { if (far(a.at, a.home) > 3) { if (a.state !== 'walk' || !a.to || far(a.to, a.home) > 1) begin(a, bird ? 'fly' : 'walk', 30, { to: [...a.home], from: far(a.at, a.home) }); } else begin(a, 'rest', 60); }
        if (a.state === 'walk' && !walkOn(sp.walk, 2.5)) begin(a, 'rest', 60);
        if (a.state === 'rest') a.until = 60;
    } else if (a.state === 'rest') begin(a, 'idle', 2 + rand() * 3);   // (waking)
    else if (a.state === 'walk') { if (!walkOn(sp.walk, 2.5) || a.until <= 0) begin(a, 'idle', 1 + rand() * 4); }
    else if (a.until <= 0) {   // done with what it was at: the next thing
        const r = rand();
        if (lure && sp.walk && far(a.at, lure) > 1.6 && r < 0.7) { const w = rand() * Math.PI * 2, to = [lure[0] + Math.sin(w) * 0.9, lure[1] + Math.cos(w) * 0.9]; begin(a, 'walk', 6 + far(a.at, to) / sp.walk, { to }); return; }   // (bait put down: it goes to it — main.js)
        if (lure && far(a.at, lure) <= 1.6) { begin(a, sp.grazes ? 'graze' : 'gesture', 5 + rand() * 6, { look: [...lure] }); return; }   // (at it, eating)
        if (sp.perch && far(a.at, a.home) < 2) begin(a, r < 0.7 ? 'gesture' : 'idle', 3 + rand() * 4);   // (an owl sits, and turns its head)
        else if (r < (sp.grazes ? 0.3 : 0.45) && sp.walk) { const w = rand() * Math.PI * 2, d = 3 + rand() * (sp.range * 0.5), to = [a.home[0] + Math.sin(w) * d, a.home[1] + Math.cos(w) * d]; if (free(to[0], to[1])) begin(a, 'walk', 4 + far(a.at, to) / sp.walk, { to }); else begin(a, 'idle', 1); }
        else if (r < 0.62 && sp.grazes) begin(a, 'graze', 4 + rand() * 7);
        else if (r < 0.85) begin(a, 'gesture', GESTURES[sp.gesture].seconds * (0.8 + rand() * 0.5));
        else if (bird && r > 0.94) begin(a, 'fly', 9, { to: null });
        else begin(a, 'idle', 1.5 + rand() * 4);
    }
    if (a.state !== 'fly') { const perch = sp.perch && far(a.at, a.home) < 2 ? sp.perch : 0; a.up += Math.max(-seconds * 6, Math.min(seconds * 6, perch - a.up)); }   // (on the ground — or an owl on its post)
    a.alarm = Math.max(0, a.alarm - seconds * 0.4);
}

// The one thing each kind does: for how long, and (poseOf) what its body does meanwhile.
export const GESTURES = {
    upright: { seconds: 3.2 }, flick: { seconds: 2.6 }, listen: { seconds: 3.4 }, dig: { seconds: 3.6 }, snuffle: { seconds: 3 }, headup: { seconds: 3 }, bow: { seconds: 2.8 },
    shake: { seconds: 2.6 }, rear: { seconds: 4.2 }, howl: { seconds: 4.4 }, root: { seconds: 3.6 }, peck: { seconds: 2.4 }, turn: { seconds: 5 }, sit: { seconds: 6 },
};
const ease = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const hold = (t, long, ramp = 0.35) => ease(t / ramp) * ease((long - t) / ramp);   // up, held, and down again within `long`

// How it holds itself now. Angles in radians; a leg's swing forward is positive; `lift` and `drop` in parts of its
// own leg; head: pitch up positive, yaw to its left positive, roll.
//   → { legs: [fl, fr, hl, hr], body: pitch (rearing), lift, drop, head: [pitch, yaw, roll], neck, tail: [pitch, yaw], ears, curl, wings, fold }
export function poseOf(a) {
    const sp = SPECIES[a.kind], t = a.t, s = a.seed % 97, breath = Math.sin((t + s) * 1.7) * 0.02;
    const p = { legs: [0, 0, 0, 0], body: 0, lift: 0, drop: 0, head: [0, 0, 0], neck: 0, tail: [0, Math.sin((t + s) * 0.9) * 0.08], ears: 0, curl: 0, wings: 0, fold: 1, breath };
    const stride = Math.max(0.12, (sp.shape.leg?.[0] ?? 0.1) * 1.9), ph = (a.gait / stride) * Math.PI;
    if (a.speed > 0 && sp.rig === 'four') {
        const fast = a.speed > sp.walk * 1.6, swing = fast ? 0.85 : 0.42;
        if (sp.gait === 'hop' || (fast && sp.shape.leg[0] < 0.35)) {   // the small ones bound: fore together, hind together, and off the ground between
            const hop = Math.sin(ph * 0.5), k = Math.max(0, hop);
            p.legs = [swing * hop, swing * hop, -swing * hop * 1.2, -swing * hop * 1.2]; p.lift = k * (fast ? 0.9 : 0.45); p.body = -0.18 * hop; p.head[0] = 0.1;
        } else if (fast) {   // a gallop: the pairs a little apart, the back working
            p.legs = [swing * Math.sin(ph * 0.5), swing * Math.sin(ph * 0.5 + 0.5), -swing * Math.sin(ph * 0.5 + 0.2), -swing * Math.sin(ph * 0.5 + 0.7)]; p.lift = Math.max(0, Math.sin(ph * 0.5 + 0.3)) * 0.22; p.body = Math.sin(ph * 0.5) * 0.07; p.head[0] = -0.12; p.tail[0] = 0.5;
        } else { const w = Math.sin(ph); p.legs = [swing * w, -swing * w, -swing * w, swing * w]; p.head[0] = Math.sin(ph * 2) * 0.03 - 0.05; p.lift = Math.abs(Math.cos(ph)) * 0.015; }
    }
    if (sp.rig === 'bird') {
        if (a.state === 'fly' || a.up > 0.3) { p.fold = 0; p.wings = Math.sin(t * (a.kind === 'owl' ? 9 : 14)) * 0.75; p.legs = [0.9, 0.9, 0, 0]; }
        else if (a.speed > 0) { p.lift = Math.abs(Math.sin(ph * 2)) * 0.5; p.head[0] = Math.sin(ph * 4) * 0.12; }
    }
    if ((a.state === 'alert' || a.state === 'stare') && a.look) { let d = Math.atan2(a.look[0] - a.at[0], a.look[1] - a.at[1]) - a.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const most = a.kind === 'owl' ? 2.7 : 0.9; p.head[1] = Math.max(-most, Math.min(most, d)); }   // its head goes to what it has seen before the rest of it does
    if (a.state === 'alert') { p.head[0] += 0.3 * ease(t / 0.25); p.neck = 0.25 * ease(t / 0.25); p.ears = 0.6; p.tail[1] = 0; if (sp.rig === 'bird') p.head[2] = Math.sin(t * 2.2) * 0.3; }
    if (a.state === 'stare') { p.head[0] -= 0.18; p.neck = -0.15; p.ears = -0.5; p.legs[0] = Math.max(0, Math.sin(t * 2.4)) * 0.5 * (a.kind === 'boar' || a.kind === 'moose' ? 1 : 0); if (a.kind === 'bear') { const k = hold(t, 3, 0.5); p.body = 1.15 * k; p.legs = [-0.5 * k, -0.9 * k, -1.15 * k, -1.15 * k]; p.head[0] = -0.5 * k; } }
    if (a.state === 'graze') { const k = hold(t, a.t + Math.max(0.01, a.until), 0.6), look = Math.max(0, Math.sin(t * 0.55 + s)) > 0.93 ? 1 : 0; p.neck = -1.1 * k * (1 - look); p.head[0] = -0.35 * k * (1 - look) + Math.sin(t * 7) * 0.05 * k; p.ears = look * 0.6; p.tail[1] = Math.sin(t * 5) * 0.35; }
    if (a.state === 'rest') { const k = ease(t / 1.2); p.drop = 0.92 * k; p.legs = [1.35 * k, 1.35 * k, -1.35 * k, -1.35 * k]; p.neck = -0.5 * k; p.head[0] = -0.2 * k; if (sp.rig === 'bird') { p.drop = 0.5 * k; p.legs = [0, 0, 0, 0]; p.head[0] = -0.4 * k; } }
    if (a.state === 'curl') { p.curl = ease(t / 0.3) * ease((a.until + 0.01) / 0.6); }
    if (a.state === 'sit' && sp.rig === 'four') { const k = ease(t / 0.5); p.body = 0.55 * k; p.legs = [-0.25 * k, -0.25 * k, -1.35 * k, -1.35 * k]; p.drop = 0.32 * k; p.neck = 0.25 * k; p.head[1] = Math.sin(t * 0.7 + s) * 0.35; p.ears = Math.max(0, Math.sin(t * 1.3)) * 0.4; }   // sat, looking about
    if (a.state === 'sniff') { const k = ease(t / 0.4); p.neck = -0.85 * k; p.head[0] = (-0.3 + Math.sin(t * 13) * 0.08) * k; p.head[1] = Math.sin(t * 1.9) * 0.4 * k; if (sp.rig === 'bird') { const d = Math.max(0, Math.sin(t * 7)); p.body = -0.5 * d; p.head[0] = -0.5 * d; } }   // nose to the ground (a hen: pecking)
    if (a.wag && sp.rig === 'four') { p.tail[1] = Math.sin(t * (a.kind === 'cat' ? 3 : 15)) * (a.kind === 'cat' ? 0.25 : 0.6) * a.wag; p.tail[0] += a.kind === 'cat' ? 0 : 0.35 * a.wag; }   // a dog's tail going, a cat's tip twitching
    if (a.state === 'gesture') {
        const g = sp.gesture, long = a.t + Math.max(0.01, a.until), k = hold(t, long);
        if (g === 'upright') { p.body = 1.1 * k; p.legs = [-0.9 * k, -0.9 * k, -1.1 * k, -1.1 * k]; p.head[0] = -0.75 * k; p.head[1] = Math.sin(t * 1.6) * 0.5 * k; p.ears = k; }   // up on its hind legs, looking about
        else if (g === 'flick') { p.body = 0.9 * k; p.legs = [-1.2 * k, -1.2 * k, -0.9 * k, -0.9 * k]; p.head[0] = -0.6 * k; p.tail[0] = (Math.sin(t * 22) > 0.2 ? 0.45 : 0) * k; p.tail[1] = Math.sin(t * 17) * 0.2 * k; }   // sat up, its tail jerking
        else if (g === 'listen') { p.head[2] = 0.5 * k * Math.sign(Math.sin(t * 1.3 + s) || 1); p.head[0] = -0.25 * k; p.neck = -0.2 * k; p.ears = Math.sin(t * 9) * 0.5 * k + k * 0.4; p.legs[0] = 0.5 * k; p.tail[1] = 0; }   // head cocked over the grass, one paw up: something under there
        else if (g === 'dig') { p.neck = -0.7 * k; p.head[0] = -0.3 * k; p.legs[0] = Math.sin(t * 16) * 0.7 * k; p.legs[1] = -Math.sin(t * 16) * 0.7 * k; p.body = -0.12 * k; }
        else if (g === 'snuffle') { p.neck = -0.3 * k; p.head[0] = Math.sin(t * 11) * 0.12 * k - 0.2 * k; p.head[1] = Math.sin(t * 2.3) * 0.5 * k; }
        else if (g === 'headup') { p.neck = 0.3 * k; p.head[0] = 0.15 * k; p.head[1] = Math.sin(t * 1.4 + s) * 0.9 * k; p.ears = (0.5 + Math.sin(t * 6) * 0.4) * k; p.tail[0] = 0.9 * k; }   // head high, ears working, the white of its tail shown
        else if (g === 'bow') { const dip = Math.max(0, Math.sin((t / long) * Math.PI * 3)); p.neck = -0.95 * dip * k; p.head[0] = -0.4 * dip * k; p.legs[0] = 0.12 * dip; }   // it bows, as the deer of the shrines learnt to
        else if (g === 'shake') { p.head[2] = Math.sin(t * 9) * 0.35 * k; p.head[1] = Math.sin(t * 9 + 1) * 0.2 * k; p.ears = Math.sin(t * 18) * 0.5 * k; p.neck = -0.15 * k; }
        else if (g === 'rear') { p.body = 1.2 * k; p.legs = [-0.4 * k, -0.9 * k, -1.2 * k, -1.2 * k]; p.head[0] = (-0.35 + Math.sin(t * 3.2) * 0.22) * k; p.head[1] = Math.sin(t * 1.1) * 0.4 * k; }   // up on its hind legs, nose working the air
        else if (g === 'howl') { p.body = 0.5 * k; p.legs = [-0.5 * k, -0.5 * k, -1.2 * k, -1.2 * k]; p.drop = 0.3 * k; p.neck = 0.55 * k; p.head[0] = 0.6 * k; p.tail[0] = -0.3 * k; }   // sat, its throat to the sky
        else if (g === 'root') { p.neck = -0.55 * k; p.head[0] = (-0.25 + Math.max(0, Math.sin(t * 6.5)) * 0.4) * k; p.body = -0.1 * k; p.tail[1] = Math.sin(t * 13) * 0.6 * k; }   // snout in the earth, turning it over
        else if (g === 'peck') { const d = Math.max(0, Math.sin(t * 7)); p.body = -0.5 * d * k; p.head[0] = -0.5 * d * k; }
        else if (g === 'turn') { p.head[1] = Math.sin((t / long) * Math.PI * 2) * 2.4 * k; p.head[2] = Math.sin(t * 0.9) * 0.15; }   // an owl's head, most of the way round
    }
    if (a.down) { p.drop = 0; p.lift = 0; p.body = 0; p.legs = [0.4, 0.2, -0.2, -0.4]; p.neck = -0.5; p.head = [0.15, 0, 0]; p.tail = [0, 0]; p.ears = 0; p.curl = 0; p.breath = 0; p.fold = 1; p.wings = 0; }   // (taken: stiff, and laid on its side by whoever draws it — fauna.js)
    return p;
}
