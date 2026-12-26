// Hide and Seek on the screen (its rules: seek.js): a meadow with a dozen things on it that somebody small would fit in.
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { stageOf } from './stage.js';
import * as R from './seek.js';

const WOOD = 0x9a6b42, DARK = 0x5c4030, IRON = 0x47505a, BRASS = 0xd9a441, SMALL = 0.62;
// what one can hide in, each a sculpture of its own, about the origin
const MODELS = {
    clock(k) { k.box(-0.42, 0, -0.3, 0.42, 0.35, 0.3, DARK, { bevel: 0.04 }); k.box(-0.34, 0.35, -0.24, 0.34, 1.6, 0.24, WOOD, { bevel: 0.03 }); k.box(-0.46, 1.6, -0.32, 0.46, 2.5, 0.32, DARK, { bevel: 0.05 }); k.at({ y: 2.05, z: 0.33, pitch: Math.PI / 2 }, () => k.lathe([[0, 0.36], [0.03, 0.36]], 0xf4ecd8, { n: 20, end: true })); k.rod([0, 2.05, 0.38], [0.02, 2.31, 0.38], 0.025, 0x2b2622, { n: 4 }); k.rod([0, 2.05, 0.38], [0.18, 1.98, 0.38], 0.025, 0x2b2622, { n: 4 }); k.box(-0.18, 0.5, 0.24, 0.18, 1.45, 0.26, 0x33404a); k.lathe([[0.68, 0.02], [0.72, 0.11], [0.8, 0.02]], BRASS, { n: 10, z: 0.27 }); },
    table(k) { k.box(-1.1, 0.78, -0.65, 1.1, 0.88, 0.65, WOOD, { bevel: 0.02 }); for (const x of [-0.98, 0.98]) for (const z of [-0.53, 0.53]) k.box(x - 0.06, 0, z - 0.06, x + 0.06, 0.78, z + 0.06, DARK); k.box(-1.14, 0.3, -0.69, 1.14, 0.89, 0.69, 0xd8604a, { bevel: 0.03 }); k.box(-1.15, 0.3, -0.7, 1.15, 0.38, 0.7, 0xf4ecd8); k.lathe([[0.89, 0.13], [1.1, 0.16], [1.12, 0.02]], 0x5aa0b8, { n: 10, x: 0.3 }); },
    jar(k) { k.lathe([[0, 0.55], [0.25, 0.78], [0.95, 0.8], [1.35, 0.42], [1.7, 0.36], [1.75, 0.46], [1.85, 0.46]], 0xb8673f, { n: 16 }); k.lathe([[1.84, 0.4], [1.6, 0.3]], 0x3a241a, { n: 16 }); k.lathe([[0.7, 0.8], [0.9, 0.815]], 0xf0dfb8, { n: 16 }); },
    corn(k) { const r = rng(4); for (let i = 0; i < 30; i++) { const a = r() * 6.3, q = 0.35 + r() * 0.5; k.rod([Math.cos(a) * q, 0, Math.sin(a) * q], [Math.cos(a) * 0.12, 1.75 + r() * 0.3, Math.sin(a) * 0.12], 0.05, shade(0xcfae58, 0.85 + r() * 0.3), { n: 4 }); if (i % 2) k.rod([Math.cos(a) * q * 0.8, 0.8 + r() * 0.5, Math.sin(a) * q * 0.8], [Math.cos(a) * q * 0.95, 1.1 + r() * 0.5, Math.sin(a) * q * 0.95], 0.07, 0xf2c53d, { n: 6, tip: 0.02 }); } k.lathe([[1.3, 0.36], [1.42, 0.34]], 0x8f3f3a, { n: 12 }); },
    rake(k) { k.rod([-1.2, 0.5, 0], [1.2, 0.5, 0], 0.07, WOOD); k.rod([-1.2, 0.5, -0.55], [1.2, 0.5, -0.55], 0.07, WOOD); for (const x of [-1.05, 0, 1.05]) k.box(x - 0.06, 0.46, -0.6, x + 0.06, 0.6, 0.06, DARK); for (let i = 0; i < 15; i++) for (const z of [0, -0.55]) k.rod([-1.12 + i * 0.16, 0.5, z], [-1.12 + i * 0.16, 0.05, z + 0.1], 0.025, IRON, { n: 4, tip: 0.008 }); k.rod([0, 0.55, 0], [0, 0.95, 1.1], 0.05, WOOD); for (const x of [-1.32, 1.32]) k.at({ x, y: 0.45, roll: Math.PI / 2 }, () => k.lathe([[-0.05, 0.44], [0.05, 0.44]], 0x8f3f3a, { n: 14, start: true, end: true })); },
    bed(k) { const r = rng(9); k.box(-1.2, 0, -0.8, 1.2, 0.3, 0.8, DARK, { bevel: 0.03 }); k.box(-1.08, 0.28, -0.68, 1.08, 0.33, 0.68, 0x4c3524); for (let i = 0; i < 42; i++) { const x = (r() * 2 - 1) * 0.98, z = (r() * 2 - 1) * 0.58, h = 0.62 + r() * 0.4; k.rod([x, 0.3, z], [x, h, z], 0.022, 0x5c8a3f, { n: 4 }); k.lathe([[h, 0.04], [h + 0.05, 0.13], [h + 0.09, 0.05]], [0xf2c53d, 0xe3594f, 0xf4ecd8, 0xb679c9][i % 4], { n: 6, x, z, end: true }); } },
    boot(k) { k.lathe([[0.1, 0.5], [0.8, 0.46], [1.55, 0.52], [1.66, 0.6], [1.74, 0.58]], 0x8a4f34, { n: 14 }); k.lathe([[1.73, 0.5], [1.4, 0.42]], 0x2e1b13, { n: 14 }); k.box(-0.46, 0.08, 0, 0.46, 0.62, 1.15, 0x8a4f34, { bevel: 0.2 }); k.box(-0.52, 0, -0.52, 0.52, 0.12, 1.2, 0x2f2620, { bevel: 0.03 }); k.box(-0.2, 0.6, 0.36, 0.2, 1.95, 0.52, 0xb97a4e, { bevel: 0.04 }); for (let i = 0; i < 4; i++) k.rod([-0.3, 0.75 + i * 0.22, 0.5], [0.3, 0.86 + i * 0.22, 0.52], 0.03, 0xf0dfb8, { n: 4 }); },
    potatoes(k) { const r = rng(31); for (let i = 0; i < 64; i++) { const a = r() * 6.3, y = r() ** 1.5 * 0.95, q = (1 - y / 1.05) * 1.05 * Math.sqrt(r() * 0.6 + 0.4), s = 0.13 + r() * 0.07; k.at({ x: Math.cos(a) * q, y: y + 0.08, z: Math.sin(a) * q, yaw: a }, () => k.box(-s, -s * 0.7, -s * 0.75, s, s * 0.7, s * 0.75, shade(0xc79a63, 0.85 + r() * 0.3), { bevel: s * 0.4 })); } k.lathe([[0, 1], [0.75, 0.45], [1, 0.1]], 0x9c7547, { n: 11, end: true }); },
    log(k) { k.at({ y: 0.55, roll: Math.PI / 2 }, () => { k.lathe([[-1.25, 0.55], [0, 0.5], [1.25, 0.56]], 0x6a5442, { n: 12 }); k.lathe([[1.25, 0.56], [1.25, 0.4], [0.7, 0.36]], 0xc9a878, { n: 12 }); k.lathe([[-0.7, 0.36], [-1.25, 0.4], [-1.25, 0.55]], 0xc9a878, { n: 12 }); }); k.box(-0.6, 1, -0.2, 0.3, 1.08, 0.2, 0x6f9a45, { bevel: 0.04 }); k.rod([0.5, 0.95, 0], [0.75, 1.35, 0.1], 0.09, 0x6a5442, { tip: 0.05 }); },
    umbrella(k) { k.rod([0, 0, 0], [0, 2.2, 0], 0.05, DARK); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, b = a + Math.PI / 5, q = 1.35, t = [0, 2.35, 0], A = [Math.cos(a) * q, 1.55, Math.sin(a) * q], B = [Math.cos(b) * q, 1.55, Math.sin(b) * q], col = i % 2 ? 0xf4ecd8 : 0x2f7f8f; k.tri(t, B, A, col); k.tri(t, A, B, shade(col, 0.7)); } k.rod([0, 2.3, 0], [0, 2.55, 0], 0.03, BRASS); k.box(-0.45, 0, -0.3, 0.45, 0.42, 0.3, WOOD, { bevel: 0.03 }); },
    boat(k) { const ring = (y, w, l) => [[-w, -l * 0.6], [-w, l * 0.2], [-w * 0.55, l * 0.75], [0, l], [w * 0.55, l * 0.75], [w, l * 0.2], [w, -l * 0.6], [w * 0.7, -l * 0.85], [-w * 0.7, -l * 0.85]].map(([x, z]) => [x, y, z]).reverse(); k.at({ yaw: 1.2 }, () => { k.loft([ring(0.12, 0.8, 1.7), ring(0.45, 0.74, 1.62), ring(0.74, 0.42, 1.25)], 0xd8604a, { end: true }); k.loft([ring(0.1, 0.84, 1.75), ring(0.17, 0.84, 1.75)], 0xf4ecd8, { start: true, end: true }); k.box(-0.05, 0.72, -1, 0.05, 0.84, 1.15, 0x7c3228); }); },
    hole(k) { const r = rng(8); k.lathe([[0.03, 0.95], [0.09, 0.8]], 0x2b1c12, { n: 18, end: true }); for (let i = 0; i < 26; i++) { const a = i * 0.245, q = 1.05 + r() * 0.2, s = 0.14 + r() * 0.13; k.box(Math.cos(a) * q - s, 0, Math.sin(a) * q - s, Math.cos(a) * q + s, s * 1.5, Math.sin(a) * q + s, shade(0x7a5638, 0.85 + r() * 0.3), { bevel: 0.06 }); } k.rod([1.25, 0.1, 0.3], [1.55, 1.25, 0.1], 0.035, WOOD); k.box(1.1, 0, 0.2, 1.34, 0.32, 0.36, IRON, { bevel: 0.03 }); },
};
const EMPTY = ['Nobody. A spider, who was here first.', 'Nobody. It is still a little warm, though.', 'Nobody, and a biscuit. Half a biscuit.', 'Nobody. Somewhere behind you, somebody is trying very hard not to laugh.'];
export function seekView(c) {
    const T = stageOf('seek', c), kids = [], random = Math.random;
    R.PLACES.forEach((p) => { const k = kit(['solid']); MODELS[p.id](k); T.add(k, [p.at[0], 0, p.at[1]]); const w = { hole: 0, umbrella: 0.4, bed: 1.1, table: 1.1, rake: 1.2, log: 1.2, boat: 1 }[p.id] ?? 0.55; if (w) T.solid(p.at[0] - w, p.at[1] - Math.min(w, 0.6), p.at[0] + w, p.at[1] + Math.min(w, 0.6), 1.4); });
    const [px, pz] = R.POST;
    { const k = kit(['solid']), r = rng(3);   // the tree one counts at
        const BARK = 0x8a7a68; k.rod([0, -0.1, 0], [0.06, 1.9, 0], 0.46, BARK, { n: 9, tip: 0.33 }); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; k.rod([0, 0.3, 0], [Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95], 0.14, BARK, { n: 5, tip: 0.05 }); }
        for (const [a, y, l] of [[0.2, 1.8, 1.3], [2.3, 1.7, 1.1], [4, 1.85, 1], [5.2, 1.5, 0.7]]) { const p = [Math.cos(a) * l * 0.6, y + l * 0.55, Math.sin(a) * l * 0.6], q = [Math.cos(a + 0.3) * l, y + l * 1.05, Math.sin(a + 0.3) * l]; k.rod([0.05, y - 0.15, 0], p, 0.15, BARK, { n: 6, tip: 0.09 }); k.rod(p, q, 0.09, BARK, { n: 5, tip: 0.03 }); k.rod(p, [p[0] + (r() - 0.5) * 0.7, p[1] + 0.5, p[2] + (r() - 0.5) * 0.7], 0.05, BARK, { n: 4, tip: 0.015 }); }
        for (let i = 0; i < 7; i++) k.rod([-0.24 + i * 0.08, 0.95, 0.42], [-0.24 + i * 0.08, 1.2, 0.4], 0.016, 0xf0dfb8, { n: 4 }); T.add(k, [px, 0, pz]); T.solid(px - 0.4, pz - 0.4, px + 0.4, pz + 0.4, 3); }
    T.lamp([px + 0.6, 0, pz + 8.4]);
    let s = null, busy = false, was = false; const whole = () => T.view(0, 1.5, innerWidth < innerHeight ? 47 : 34);   // (all of the meadow, upright too)
   
    const KEY = (i) => ({ hair: i % 4, hairColor: [0, 3, 1, 4, 2, 5][i], top: [1, 2, 0, 3, 1, 2][i], topColor: [2, 6, 9, 4, 11, 7][i], bottom: i % 2, bottomColor: [3, 8, 13, 5, 10, 1][i], shoes: i % 2, shoeColor: i % 3, sole: 0, acc: 0, accColor: 0, skin: [0, 2, 1, 3, 0, 1][i], lashes: i % 2 });
    const line = (i) => [px - 2.3 + i * 0.8, pz + 2.1], head = (k) => T.at(k.x, 1.45, k.z);
    function child(i, x, z, look = null) { const person = c.person(look ?? KEY(i)); if (!person) return null; person.root.scale.setScalar(SMALL); T.group.add(person.root); const k = { i, x, z, to: null, yaw: Math.PI, person, voice: 380 + (i * 47) % 140 }; kids.push(k); return k; }
    const clear = () => { for (const k of kids.splice(0)) T.group.remove(k.person.root); };
    const voices = (text, i = 0) => T.say(text, R.KIDS[i], () => T.at(0, 2.2, -4.5), null, 420);   // (from nowhere to be seen)
    const next = () => `${R.KIDS[s.found]} is in something that ${R.riddle(s)}.`;
    async function begin() {
        if (busy) return; busy = true; clear(); s = R.deal(random); c.blink(); c.cue('hare_flee'); whole();
        c.notice('You put your face to the bark, and count to ten. Small feet, in all directions. Then nothing.');
        await voices(`Ready! There are six of us. ${next()}`); busy = false;
    }
    async function lookIn(i) {
        if (!s) { c.notice('Nobody. But then you have not counted to ten yet. (The tree is for that.)'); return; }
        if (busy) return;
        const o = R.look(s, i, random), p = R.PLACES[i], had = s.found; s = o.s;
        if (o.what === 'empty') { c.notice('Nobody any more.'); return; }
        if (o.what === 'nobody') { c.cue('empty_click'); c.notice(`${EMPTY[(i + s.misses) % EMPTY.length]}${had < 6 && s.misses === R.MISSES ? ' (Once more like that, and they will all hide again.)' : ''}`); return; }
        if (o.what === 'hide') { busy = true; clear(); c.cue('hare_flee'); c.blink(); await voices(`Too slow! We all hid again. ${next()}`); busy = false; return; }
        busy = true; c.cue('puzzle_step'); const k = child(had, p.at[0], p.at[1] + 1.15);
        const say = (t) => T.say(t, R.KIDS[had], () => (k ? head(k) : T.at(p.at[0], 1.6, p.at[1])), k?.person, k?.voice);
        if (s.found < R.KIDS.length) { await say(`You found me! ${next()}`); if (k) k.to = line(had); busy = false; return; }
        await say('You found me! That is everybody. Six.'); if (k) k.to = line(had);
        await new Promise(r => setTimeout(r, 1800)); c.cue('hare_flee');
        const pip = kids[0]; await T.say('… Who is giggling?', R.KIDS[0], () => (pip ? head(pip) : T.at(-2, 1.5, 3)), pip?.person, pip?.voice);
        await T.say('It is not one of us. We are all here. It has been behind you the whole time.', R.KIDS[2], () => (kids[2] ? head(kids[2]) : T.at(0, 1.5, 3)), kids[2]?.person, kids[2]?.voice);
        busy = false;
    }
    async function behind() {
        if (busy || !s || s.found < R.KIDS.length || s.done) return; busy = true; s = R.lookBehind(s); c.cue('chime');
        const k = child(6, px, pz - 0.9, c.mine()); if (k) { k.voice = 330; k.to = [px + 2.6, pz + 2.1]; }
        await new Promise(r => setTimeout(r, 1500));
        await T.say('You were not supposed to look there.', 'seventh', () => (k ? head(k) : T.at(0, 1.6, 0)), k?.person, 330);
        await T.say('Seven. There have always been seven of us.', R.KIDS[0], () => (kids[0] ? head(kids[0]) : T.at(-2, 1.5, 3)), kids[0]?.person, kids[0]?.voice);
        T.solve('The seventh is wearing your clothes, only smaller.', { coins: 50, things: { 'f.futon': 1 } }, 'a bed, a small one, slept in, and 50 coins'); busy = false;
    }
    return T.outside({
        frame(seconds, now, one) {
            if (!one) { was = false; return; }
            if (!was && Math.hypot(one.x, one.z) < 12.5) { was = true; whole(); if (!s) c.notice('Twelve things in a meadow, and a dead tree in the middle, with seven small marks cut in the bark. Somebody is supposed to count to ten.'); }
            for (const k of kids) {
                const d = k.to ? [k.to[0] - k.x, k.to[1] - k.z] : [0, 0], far = Math.hypot(...d);
                if (k.to && far > 0.08) { const by = Math.min(far, seconds * 3.4); k.x += d[0] / far * by; k.z += d[1] / far * by; k.yaw = Math.atan2(-d[0], -d[1]); k.person.move('Run', { speed: 4 }); }
                else { k.to = null; const want = Math.atan2(-(one.x - k.x), -(one.z - k.z)); k.yaw += Math.atan2(Math.sin(want - k.yaw), Math.cos(want - k.yaw)) * Math.min(1, seconds * 5); k.person.move('Idle'); }
                k.person.root.position.set(...T.at(k.x, 0, k.z)); k.person.root.rotation.y = k.yaw; k.person.update(seconds);
            }
        },
        targets() {
            const all = s && s.found === R.KIDS.length, on = s && !all;
            T.target('tree', 'A dead tree', [px, 0, pz], 0.7, 2.4, [...(all && !s.done ? [['Look behind the tree', behind]] : []), ...(on ? [['Ask again', () => c.notice(`${next()} (${R.MISSES - s.misses === 0 ? 'No wrong looks left' : `${R.MISSES - s.misses} wrong ${R.MISSES - s.misses === 1 ? 'look' : 'looks'} left`}.)`)]] : []), ...(!s || s.done ? [['Count to ten', begin]] : [['Count again, from the start', begin]])], 'A dead tree with seven small marks cut in the bark, about as high as my elbow.');
            R.PLACES.forEach((p, i) => T.target(p.id, p.name, [p.at[0], 0, p.at[1]], 1.05, 1.6, [['Search it', () => lookIn(i)]], `${p.name}. Somebody small would fit in there.`));
            for (const k of kids) T.target('kid.' + k.i, k.i === 6 ? 'A child' : R.KIDS[k.i], [k.x, 0, k.z], 0.35, 1.2, [['Talk to them', () => { if (busy) return; T.say(k.i === 6 ? 'I was here before you.' : on ? next() : s?.done ? 'Again! Again!' : 'It is behind you. Do not turn round too fast.', k.i === 6 ? 'seventh' : R.KIDS[k.i], () => head(k), k.person, k.voice); }]], k.i === 6 ? 'I had a coat like that.' : 'Very pleased, and covered in whatever it was.');
        },
        debug: { state: () => s, busy: () => busy, begin, lookIn, behind, kids },
    });
}
