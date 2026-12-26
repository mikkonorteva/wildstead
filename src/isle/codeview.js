// The two islands where something is done by writing a program (their rules: programs.js; the language: script.js; the
// computer: terminal.js), on the screen — the Gardener: a garden laid out anew each morning, and a small machine that does
// what the program says, square by square; the Numbers: a mast, a hut and a voice. Handled by main.js as riddleview.js is.
//
//   const code = codeView({ scene, groundAt, me, show, notice, cue, mark, has })
//   code.solids() · code.frame(seconds, now, here) · code.targets()
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { PLOT, SPOTS } from './lands.js';
import * as P from './programs.js';
import { program, Fault, say } from './script.js';
import { terminal } from './terminal.js';

const STONE = 0xb9b4a8, DARK = 0x6f6d68, INK = 0x33353a, WOOD = 0x8a6a48, HEDGE = 0x4c7a3e, SOIL = 0x8d6b4c, CREAM = 0xe6dcc4, IRON = 0x5b636b, RED = 0xc2402c, STEM = 0x5f8a45, WILT = 0xc9a862;
const PETALS = [0xf26a7e, 0xf7b53c, 0xb58ae0, 0xf4f0e4];
const GIFTS = {
    garden: ['Every flower, every morning. The machine turns round once, for no reason anybody has written down.', { coins: 80, things: { 'f.aquarium': 1 } }, 'a tank of glassfish and 80 coins'],
    numbers: ['The voice stops in the middle of a number. Then, in the clear, and quite close: “Good morning to you.”', { coins: 80, things: { 'f.orb': 1 } }, 'a lamp of the company\'s and 80 coins'],
};
const KEPT = 'wildstead.programs';   // (what one has written is kept on this machine)
const safe = (t) => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const glowing = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
const wait = (s) => new Promise(r => setTimeout(r, s * 1000));

export function codeView({ scene, groundAt, me, show, notice, cue, mark, has }) {
    const group = new THREE.Group(), fixed = [], solved = (id) => has('code.' + id);
    const nextOf = (id) => { const i = [0, 1, 2].findIndex(k => !has(`code.${id}.${k}`)); return i < 0 ? 2 : i; };   // the first not done yet (all of them: the last)
    scene.add(group);
    const shadowed = (g) => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
    const add = (k, at = [0, 0, 0], to = group) => { const g = shadowed(drawn(k).group); g.position.set(...at); to.add(g); return g; };
    const solid = (x0, z0, x1, z1, base, high) => fixed.push({ outline: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], base: base - 1, top: base + high, box: [x0, z0, x1, z1] });
    const gone = (g) => { g.removeFromParent(); g.traverse(o => o.geometry?.dispose()); };
    let texts = {}; try { texts = JSON.parse(localStorage.getItem(KEPT)) ?? {}; } catch { /* not kept here */ }
    const keep = (id, text) => { texts[id] = text.slice(0, 20000); try { localStorage.setItem(KEPT, JSON.stringify(texts)); } catch { /* not kept here */ } };
    // a desk with a computer on it, its glass towards the south
    function computer(x, z) {
        const y = groundAt(x, z), k = kit(['solid']);
        k.box(-0.75, 0.72, -0.4, 0.75, 0.8, 0.4, WOOD); for (const a of [-0.66, 0.6]) for (const b of [-0.34, 0.28]) k.box(a, 0, b, a + 0.07, 0.72, b + 0.07, shade(WOOD, 0.8));
        k.box(-0.34, 0.8, -0.32, 0.34, 1.36, 0.06, CREAM, { bevel: 0.04 }); k.box(-0.28, 0.88, 0.05, 0.28, 1.3, 0.075, INK); k.box(-0.3, 0.8, 0.14, 0.3, 0.84, 0.34, shade(CREAM, 0.9), { bevel: 0.01 });
        for (let i = 0; i < 3; i++) k.box(-0.27, 0.84, 0.16 + i * 0.055, 0.27, 0.852, 0.2 + i * 0.055, shade(CREAM, 0.7));
        add(k, [x, y, z]); const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.36), glowing(0x1f7a45)); glass.position.set(x, y + 1.09, z + 0.08); group.add(glass);
        const text = new THREE.Group(), r = rng(11); for (let i = 0; i < 6; i++) { const long = 0.1 + r() * 0.26, b = new THREE.Mesh(new THREE.PlaneGeometry(long, 0.018), glowing(0xa6ffc6)); b.position.set(x - 0.2 + long / 2 + (i % 3 ? 0.04 : 0), y + 1.22 - i * 0.05, z + 0.084); text.add(b); } group.add(text);
        solid(x - 0.75, z - 0.4, x + 0.75, z + 0.4, y, 1.2);
        return { at: [x, y, z], text };
    }

    // ---------- the Gardener ----------
    const W = PLOT.n * PLOT.cell, mid = [PLOT.x + W / 2, PLOT.z + W / 2], y0 = groundAt(...mid) + 0.02, put = ([u, v]) => [PLOT.x + (u + 0.5) * PLOT.cell, PLOT.z + (v + 0.5) * PLOT.cell];
    { const k = kit(['solid']), w = 0.3, x0 = PLOT.x, z0 = PLOT.z, x1 = x0 + W, z1 = z0 + W; for (const [a, b, c, d] of [[x0 - w, z0 - w, x1 + w, z0], [x0 - w, z1, x1 + w, z1 + w], [x0 - w, z0, x0, z1], [x1, z0, x1 + w, z1]]) { k.box(a, y0 - 0.3, b, c, y0 + 0.4, d, DARK, { bevel: 0.05 }); k.box(a - 0.04, y0 + 0.4, b - 0.04, c + 0.04, y0 + 0.47, d + 0.04, STONE, { bevel: 0.03 }); } add(k); solid(x0 - w, z0 - w, x1 + w, z1 + w, y0, 40); }
    const gardenDesk = computer(mid[0], PLOT.z + W + 2);
    // the machine: it looks south as it is built
    const robot = new THREE.Group(), body = new THREE.Group(); group.add(robot); robot.add(body);
    { const k = kit(['solid']); k.box(-0.36, 0.2, -0.42, 0.36, 0.66, 0.34, 0xe07a3a, { bevel: 0.08 }); k.box(-0.27, 0.66, -0.3, 0.27, 0.95, 0.14, CREAM, { bevel: 0.07 }); k.box(-0.2, 0.74, 0.13, 0.2, 0.89, 0.16, INK);
        for (const s of [-1, 1]) for (const z of [-0.24, 0.2]) k.at({ x: s * 0.4, y: 0.2, z, roll: Math.PI / 2 }, () => k.lathe([[-0.07, 0.2], [0.07, 0.2]], INK, { n: 12, start: true, end: true }));
        k.lathe([[0.3, 0.13], [0.62, 0.15], [0.66, 0.12]], 0x5a8fb8, { n: 12, x: 0, z: 0.5, start: true, end: true }); k.rod([0, 0.42, 0.6], [0, 0.66, 0.84], 0.035, 0x5a8fb8); k.rod([0, 0.66, 0.82], [0, 0.66, 0.9], 0.075, 0x4a7898, { n: 10 });
        k.rod([0.2, 0.95, -0.22], [0.2, 1.4, -0.22], 0.015, IRON); add(k, [0, 0, 0], body); for (const s of [-0.09, 0.09]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), glowing(0x9dffc4)); e.position.set(s, 0.815, 0.165); body.add(e); } }
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), glowing(0xffd36a)); tip.position.set(0.2, 1.43, -0.22); body.add(tip);
    const drops = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), glowing(0x8fd6ff)); m.visible = false; m.userData.a = i * 2.4; group.add(m); return m; }); let pour = 0;
    let bed = null, flowers = new Map(), garden = nextOf('garden'), day = 0, sim = null;
    if (solved('garden')) garden = 2;
    function flower(r, dry) {
        const k = kit(['solid']), petal = PETALS[Math.floor(r() * 4)];
        for (let i = 0; i < 3; i++) { const a = r() * 6.3, d = 0.18 + r() * 0.2, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.4 + r() * 0.2;
            if (dry) { k.rod([x, 0, z], [x + 0.03, h * 0.7, z], 0.02, WILT, { n: 5 }); k.rod([x + 0.03, h * 0.7, z], [x + 0.16, h * 0.55, z + 0.05], 0.02, WILT, { n: 5 }); k.box(x + 0.1, h * 0.38, z, x + 0.22, h * 0.56, z + 0.1, shade(petal, 0.72)); }
            else { k.rod([x, 0, z], [x, h, z], 0.022, STEM, { n: 5 }); k.box(x - 0.13, h, z - 0.05, x + 0.13, h + 0.07, z + 0.05, petal, { bevel: 0.02 }); k.box(x - 0.05, h, z - 0.13, x + 0.05, h + 0.07, z + 0.13, petal, { bevel: 0.02 }); k.box(x - 0.045, h + 0.06, z - 0.045, x + 0.045, h + 0.11, z + 0.045, 0xffe27a); } }
        return k;
    }
    // the garden as it is one morning
    function lay(i, d) {
        spoilt = false;
        blooms.length = 0; if (bed) gone(bed); bed = new THREE.Group(); group.add(bed); flowers = new Map(); day = d;
        const m = P.GARDENS[i].mornings[d], open = (x, z) => (m.rows[z]?.[x] ?? '#') !== '#', r = rng(i * 31 + d * 7 + 3), k = kit(['solid']);
        m.rows.forEach((row, v) => [...row].forEach((c, u) => {
            const [x, z] = put([u, v]), h = PLOT.cell / 2;
            if (c !== '#') { k.box(x - h + 0.02, y0 - 0.2, z - h + 0.02, x + h - 0.02, y0 + 0.05, z + h - 0.02, shade(SOIL, 0.94 + ((u + v) % 2) * 0.1), { bevel: 0.02 }); return; }
            let by = false; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) by ||= open(u + a, v + b);
            if (by) k.box(x - h + 0.06, y0 - 0.1, z - h + 0.06, x + h - 0.06, y0 + 0.62 + r() * 0.12, z + h - 0.06, shade(HEDGE, 0.9 + r() * 0.22), { bevel: 0.13 });
            else k.box(x - h, y0 - 0.2, z - h, x + h, y0 + 0.02, z + h, shade(0x7d9a5a, 0.96 + r() * 0.07));
        }));
        add(k, [0, 0, 0], bed);
        for (const key of P.gardener(m).dry) { const [x, z] = put(key.split(',').map(Number)), dry = add(flower(r, true), [x, y0 + 0.05, z], bed), fresh = add(flower(r, false), [x, y0 + 0.05, z], bed); fresh.visible = false; dry.scale.setScalar(1.5); flowers.set(key, { dry, fresh, t: 0 }); }
        sim = P.gardener(m); const [x, z] = put(m.at); Object.assign(pose, { x, z, yaw: turned(m.way), from: null }); stand();
    }
    const turned = (way) => Math.atan2(P.WAYS[way][0], P.WAYS[way][1]), pose = { x: 0, z: 0, yaw: 0, from: null, t: 1, long: 0.3, did: null };
    const stand = (x = pose.x, z = pose.z, yaw = pose.yaw) => { robot.position.set(x, y0 + 0.05, z); robot.rotation.y = yaw; };
    // the program at work: the mornings still to be gone through, and where it is in this one
    let work = null;
    const paperOf = () => `<dl>${P.COMMANDS.map(([a, b]) => `<dt>${safe(a)}</dt><dd>${safe(b)}</dd>`).join('')}</dl>`;
    const openGarden = (d = toDo()[0]) => { lay(garden, d); const G = P.GARDENS[garden]; desk.open({ title: `The Gardener · ${garden + 1} of 3, ${G.name}`, text: G.text, paper: paperOf(), code: texts['garden' + garden] ?? G.start, start: G.start }); strip(); if (solved('garden')) desk.say('Every garden here has been done. The machine would do it again.', null); sight(); };
    // how far one is: the gardens (or the bands), and the mornings of this one
    const three = (id, now) => [0, 1, 2].map(i => (has(`code.${id}.${i}`) || solved(id) ? 'done' : i === now ? 'now' : ''));
    // The mornings done of each garden: one that is done stays done, whatever program did it (Mikko 26.12.2026: "eikö riitä
    // että läpäisen jokaisen erikseen"); a program goes on with the next one by itself, for as long as it does for them.
    const passed = (i = garden) => new Set((texts['mornings' + i] ?? '').split(',').filter(Boolean).map(Number));
    const pass = (d) => { const s = passed(); if (d === null) s.clear(); else s.add(d); keep('mornings' + garden, [...s].join(',')); };
    const toDo = () => { const s = passed(), left = [0, 1, 2, 3].filter(d => !s.has(d)); return left.length ? left : [0, 1, 2, 3]; };
    const strip = (left = toDo(), now = left[0]) => desk.strip([['Gardens', three('garden', garden)], ['Mornings', [0, 1, 2, 3].map(d => (!left.includes(d) ? 'done' : d === now ? 'now' : ''))]]);
    const heardOf = () => sim.said.slice(-40).join('\n');
    function begin(d) { lay(garden, d); strip(work.left, d); try { work.gen = program(work.text, sim.world).run(); } catch (e) { fail(e); return; } work.said = 0; work.rest = 0.35; desk.say(`Morning ${d + 1} of 4.`); }
    function fail(e) {
        const d = day; if (!(e instanceof Fault)) { console.error(e); e = new Fault('The machine has stopped, and cannot say why.'); }
        const did = work.did; work = null; desk.busy(false);
        if (did) {   // it has done for one morning or more, and not for this one: well done, and now this one
            const was = [...passed()].sort().map(i => i + 1), list = was.length > 1 ? `Mornings ${was.slice(0, -1).join(', ')} and ${was.at(-1)} are` : `Morning ${was[0]} is`;
            lay(garden, d); strip(); desk.line(null); cue('ui_find');
            desk.say(`${list} done!\nNow morning ${d + 1}. The flowers are somewhere else, and this program does not reach them all: change it, and run it.`, 'good'); return;
        }
        desk.line(e.line, 'bad'); cue('ui_denied'); strip(); spoilt = true;
        desk.say(`${sim.said.length ? heardOf() + '\n' : ''}Morning ${d + 1} of 4${e.line ? `, line ${e.line}` : ''}: ${e.message}`, 'bad');
    }
    function through() {   // this morning is done
        work.left = work.left.filter(d => d !== day); pass(day); work.did++;
        if (work.left.length) { cue('ui_find'); strip(work.left, null); work.gen = null; work.rest = 0.7; work.next = work.left[0]; return; }
        const one = work.did === 4; work = null; pass(null); desk.busy(false); desk.line(null); cue('ui_find'); robotJoy = 1.2; inBloom();
        if (!has('code.garden.' + garden)) mark('code.garden.' + garden, {});
        strip([]);
        if (garden < 2) { desk.say(`Right! Every flower, on all four mornings${one ? ', and all by one program' : ''}. ${P.GARDENS[garden].name[0].toUpperCase() + P.GARDENS[garden].name.slice(1)} is done: ${garden + 1} of 3.`, 'good'); desk.finish('Next garden'); }
        else ended('garden', `Right! All three gardens are done${one ? ', the last one by a single program' : ''}.`);
    }
    let spoilt = false, robotJoy = 0;   // spoilt: the garden is as a program that failed has left it
    // the whole island done: said where one is looking, on the computer itself — and given, once
    function ended(id, right) {
        const [says, gives, what] = GIFTS[id], again = solved(id);
        desk.say(`${right}\n${says}${again ? '' : `\nIn your bag: ${what}.`}`, 'good'); desk.finish('Done');
        if (!again) { mark('code.' + id, gives); notice(`In your bag: ${what}.`); }
    }
    // (every part of it done, but what is given for it not had — the page was left too soon: now, then)
    function owed(id) { if (!solved(id) && [0, 1, 2].every(i => has(`code.${id}.${i}`))) { const [, gives, what] = GIFTS[id]; mark('code.' + id, gives); notice(`All of it is done here. In your bag: ${what}.`); } }
    // a garden that has been done comes into flower, every square of it, from where the machine stands outwards
    const blooms = [];
    function inBloom() {
        const r = rng(garden * 5 + 1), rows = P.GARDENS[garden].mornings[day].rows;
        rows.forEach((row, v) => [...row].forEach((c, u) => { if (c === '#' || flowers.has(u + ',' + v) || (u === sim.at[0] && v === sim.at[1])) return; const [x, z] = put([u, v]), g = add(flower(r, false), [x, y0 + 0.05, z], bed); g.visible = false; blooms.push({ g, t: -0.12 * Math.hypot(u - sim.at[0], v - sim.at[1]) }); }));
    }
    function workFrame(seconds) {
        let time = seconds;
        for (let n = 0; work && time > 0 && n < 60; n++) {
            if (work.rest > 0) { const t = Math.min(work.rest, time); work.rest -= t; time -= t; if (work.rest > 0) return; if (!work.gen) begin(work.next); continue; }
            if (pose.from) { const t = Math.min(pose.long * (1 - pose.t), time); time -= t; pose.t += t / pose.long; if (pose.t >= 0.999) { pose.from = null; stand(); if (work.over) { fail(work.over); return; } if (sim.done()) { through(); return; } } continue; }
            const was = { x: pose.x, z: pose.z, yaw: pose.yaw }; let r, over = null; sim.did = null;
            try { r = work.gen.next(); } catch (e) { over = e; }
            if (r?.done) { fail(new Fault(P.left(sim))); return; }
            if (over && !sim.did) { fail(over); return; }
            if (r) desk.line(r.value.line, 'at'); if (sim.said.length !== work.said) { work.said = sim.said.length; desk.say(heardOf()); }
            const quick = 1 + sim.moves / 45, base = work.left.length === 4 || work.slow ? 0.32 : 0.17;
            Object.assign(pose, { from: was, t: 0, long: Math.max(0.018, base / quick), did: sim.did }); work.over = over;
            if (sim.did === 'water') { const f = flowers.get(sim.at + ''); f.dry.visible = false; f.fresh.visible = true; f.t = 0.001; pour = 0.35; cue('ui_click'); }
            else if (sim.did === 'spill') pour = 0.5;
            else if (sim.did === 'forward') [pose.x, pose.z] = put(sim.at);
            else if (sim.did !== 'bump') { const to = turned(sim.way); pose.yaw = was.yaw + Math.atan2(Math.sin(to - was.yaw), Math.cos(to - was.yaw)); }
        }
    }

    // ---------- the Numbers ----------
    const [nx, nz] = SPOTS.numbers, ny = groundAt(nx, nz), H = 15;
    { const k = kit(['solid']), leg = (s, t, h) => [s * (1.3 - h / H * 1.1), h, t * (1.3 - h / H * 1.1)], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        for (const [s, t] of C) { k.rod(leg(s, t, 0), leg(s, t, H), 0.07, RED, { n: 6, tip: 0.045 }); k.box(leg(s, t, 0)[0] - 0.25, -0.2, leg(s, t, 0)[2] - 0.25, leg(s, t, 0)[0] + 0.25, 0.18, leg(s, t, 0)[2] + 0.25, STONE); }
        for (let h = 0; h < 6; h++) C.forEach((c, i) => { const d = C[(i + 1) % 4], a = h * H / 6, b = (h + 1) * H / 6, tone = h % 2 ? 0xf1ece0 : RED; k.rod(leg(...c, a), leg(...d, b), 0.035, tone, { n: 4 }); k.rod(leg(...c, b), leg(...d, b), 0.035, tone, { n: 4 }); });
        k.rod([0, H, 0], [0, H + 2, 0], 0.04, IRON); add(k, [nx + 4.5, ny, nz - 4]); solid(nx + 3.1, nz - 5.4, nx + 5.9, nz - 2.6, ny, 14); }
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), glowing(0xff4a34)); beacon.position.set(nx + 4.5, ny + H + 2.1, nz - 4); group.add(beacon);
    { const k = kit(['solid']); k.box(-2, 0, -1.5, 2, 2.5, 1.5, 0x9fb0a4); for (let i = 0; i < 9; i++) k.box(-1.98 + i * 0.44, 0, 1.5, -1.94 + i * 0.44, 2.5, 1.52, shade(0x9fb0a4, 0.8)); k.box(-2.3, 2.5, -1.8, 2.3, 2.66, 1.9, DARK); k.box(0.7, 0, 1.5, 1.6, 2.05, 1.56, shade(WOOD, 0.8)); k.box(-1.5, 1.1, 1.5, -0.1, 1.9, 1.55, INK); k.box(-1.42, 1.18, 1.55, -0.18, 1.82, 1.56, 0xffe2a0);
        k.rod([-1.9, 2.6, 1.6], [-1.9, 3.5, 1.6], 0.05, IRON); k.at({ x: -1.9, y: 3.5, z: 1.7, pitch: Math.PI / 2 }, () => k.lathe([[0, 0.08], [0.25, 0.12], [0.5, 0.24], [0.66, 0.42]], CREAM, { n: 14, start: true })); add(k, [nx - 2, ny, nz - 3]); solid(nx - 4, nz - 4.5, nx, nz - 1.5, ny, 2.7); }
    const stationDesk = computer(nx, nz + 2);
    let band = nextOf('numbers'), reading = 0; if (solved('numbers')) band = 2;
    const sentOf = (m) => Array.isArray(m) && typeof m[0] === 'string' ? '[\n' + m.map(t => `  '${t}',`).join('\n') + '\n]' : say(m, 1);
    const examples = () => P.SENT[band].messages.slice(0, P.SHOWN).map(([s, m]) => `<p>read(${safe(sentOf(s))})\nshould be <em>'${safe(m)}'</em></p>`).join('') + `<p>and ${P.SENT[band].messages.length - P.SHOWN} more that nobody has read.</p>`;
    const openStation = () => { const S = P.SENT[band]; desk.open({ title: `The Numbers · ${band + 1} of 3`, text: `${S.text} Write a function called read that is given a message and returns what it says.`, paper: examples(), code: texts['numbers' + band] ?? S.start, start: S.start }); tuned(); if (solved('numbers')) desk.say('Every band has been read. The voice has more to say, by the sound of it.'); sight(); };
    const tuned = (n = 0) => { const M = P.SENT[band].messages; desk.strip([['Bands', three('numbers', band)], ['Messages', M.map((_, i) => (i < n ? 'done' : ''))]]); };
    async function listen(text) {
        const mine = ++reading, said = [], r = P.heard(text, band, (...a) => { if (said.length < 200) said.push(a.map(v => say(v)).join(' ')); }), M = P.SENT[band].messages, lines = [];
        desk.busy(true); tuned(); desk.say(said.slice(-40).join('\n') || 'Listening…');
        for (const [i, got] of r.read.entries()) {
            if (r.wrong === i) break; lines.push(got.trimEnd()); desk.paper(lines.map((t, j) => `<p>${j + 1}. <em>${safe(t)}</em></p>`).join('')); tuned(lines.length); cue('ui_click'); beat = 0.4;
            await wait(0.75); if (mine !== reading) return;
        }
        desk.busy(false);
        if (r.ok) {
            cue('ui_find'); if (!has('code.numbers.' + band)) mark('code.numbers.' + band, {});
            tuned(M.length);
            if (band < 2) { desk.say(`Right! Every message on this band can be read now. ${band + 1} of 3 bands done.`, 'good'); desk.finish('Next band'); } else ended('numbers', 'Right! All three bands can be read.');
            return;
        }
        cue('ui_denied'); desk.line(r.fault?.line, 'bad'); const i = r.wrong ?? 0, [s, m] = M[i] ?? M[0];
        if (r.wrong !== undefined) desk.paper(lines.map((t, j) => `<p>${j + 1}. <em>${safe(t)}</em></p>`).join('') + `<p>${i + 1}. read(${safe(sentOf(s))})\n${i < P.SHOWN ? `should be <em>'${safe(m)}'</em>` : 'should be something that can be read'}${typeof r.read[i] === 'string' ? `\nand was <i>${safe(say(r.read[i].slice(0, 300), 1))}</i>` : ''}</p>`);
        desk.say((said.length ? said.slice(-40).join('\n') + '\n' : '') + (r.fault ? `${r.fault.line ? `Line ${r.fault.line}: ` : ''}${r.fault.message}` : `Message ${i + 1} of ${M.length} does not come out right.`), 'bad');
    }
    let beat = 0;

    // ---------- the computer ----------
    const at = () => (me() && Math.abs(me().at[0] - nx) < 60 ? 'numbers' : 'garden');
    const desk = terminal({
        run(text) { if (at() === 'numbers') { listen(text); return; } const left = toDo(); work = { text, left, did: 0, slow: false, over: null, gen: null, rest: 0, next: left[0] }; desk.busy(true); begin(left[0]); },
        stop() { reading++; const was = work; work = null; pose.from = null; stand(); desk.busy(false); desk.line(null); if (was || at() === 'numbers') desk.say('Stopped.'); },
        next() { const id = at(); if (id === 'numbers' ? band === 2 : garden === 2) { desk.close(); return; } if (id === 'numbers') { band++; openStation(); } else { garden++; openGarden(); } },
        typed(text) { keep(at() === 'numbers' ? 'numbers' + band : 'garden' + garden, text); if (spoilt && !work && at() === 'garden') lay(garden, toDo()[0]); },   // (written anew: the garden as it is in the morning, to go by)
    });
    // …and the view goes to where the whole of it is seen, beside the panel
    function sight() { const slim = innerWidth < 761, [x, z, far] = at() === 'numbers' ? [nx, nz - 2, 27] : [mid[0] + 0.6, mid[1] + 0.6, 33], w = 470 / innerWidth; show(slim ? [x, y0, z + 7] : [x - far * 0.728 * innerWidth / innerHeight * w / 2, y0 + (at() === 'numbers' ? 3 : 0), z], slim ? far * 1.5 : far); }
    lay(garden, 0);
    // sat down at again: what has been done is not begun with again (it can be asked for: choose)
    const onward = (id) => { owed(id); if (id === 'numbers') while (band < 2 && has('code.numbers.' + band)) band++; else while (garden < 2 && has('code.garden.' + garden)) garden++; };
    const choose = (id, n, now, set, open) => Array.from({ length: n }, (_, i) => i).filter(i => i !== now && (has(`code.${id}.${i}`) || solved(id))).map(i => [i, () => { set(i); open(); }]);
    return {
        solids: () => fixed,
        frame(seconds, now, here) {
            group.visible = here; if (!here) { if (desk.showing()) desk.close(); return; }
            const m = me(), D = at() === 'numbers' ? stationDesk : gardenDesk;
            if (desk.showing() && (!m || Math.hypot(m.at[0] - D.at[0], m.at[2] - D.at[2]) > 7)) desk.close();
            if (work) workFrame(seconds);
            if (pose.from) { const t = Math.min(1, pose.t), f = pose.from, s = t * t * (3 - 2 * t), hit = pose.did === 'bump' ? Math.sin(t * Math.PI) * 0.4 : 0, yaw = f.yaw + (pose.yaw - f.yaw) * s; stand(f.x + (pose.x - f.x) * s + Math.sin(yaw) * hit, f.z + (pose.z - f.z) * s + Math.cos(yaw) * hit, yaw); }
            if (robotJoy > 0) { robotJoy -= seconds; body.rotation.y = robotJoy > 0 ? (1.2 - robotJoy) / 1.2 * Math.PI * 2 : 0; }
            body.position.y = Math.abs(Math.sin(now * 9)) * (work && !work.rest ? 0.025 : 0); tip.material.color.setHex(work ? 0x8dffb4 : 0xffd36a);
            for (const f of flowers.values()) if (f.t && f.t < 1) { f.t = Math.min(1, f.t + seconds * 3); const s = f.t; f.fresh.scale.setScalar(s < 1 ? 1 + Math.sin(s * Math.PI) * 0.45 - (1 - s) * 0.7 : 1); }
            for (const b of blooms) if (b.t < 1) { b.t = Math.min(1, b.t + seconds * 2.5); b.g.visible = b.t > 0; if (b.t > 0) b.g.scale.setScalar(b.t < 1 ? 1 + Math.sin(b.t * Math.PI) * 0.4 - (1 - b.t) * 0.8 : 1); }
            pour = Math.max(0, pour - seconds); for (const [i, d] of drops.entries()) { d.visible = pour > 0; if (d.visible) { const t = (now * 2.6 + i / 7) % 1, yaw = robot.rotation.y; d.position.set(robot.position.x + Math.sin(yaw) * (0.5 - t * 0.3) + Math.cos(d.userData.a) * 0.22 * t, y0 + 0.75 - t * 0.65, robot.position.z + Math.cos(yaw) * (0.5 - t * 0.3) + Math.sin(d.userData.a) * 0.22 * t); } }
            beat = Math.max(0, beat - seconds); beacon.material.color.setHex(beat > 0 ? 0xffe2a0 : (now % 2.4) < 1.2 ? 0xff4a34 : 0x5a1c16);
            for (const d of [gardenDesk, stationDesk]) d.text.children.at(-1).visible = now % 1 < 0.55;
        },
        targets() {
            const id = at(), D = id === 'numbers' ? stationDesk : gardenDesk, open = () => { onward(id); if (id === 'numbers') openStation(); else openGarden(); }, others = id === 'numbers' ? choose('numbers', 3, band, i => { band = i; }, openStation) : choose('garden', 3, garden, i => { garden = i; }, () => openGarden());
            return [{ kind: 'puzzle', key: 'code.' + id, name: 'A computer', at: D.at, r: 0.95, h: 1.5, rows: [['Sit down at it', open], ...others.map(([i, f]) => [id === 'numbers' ? `Band ${i + 1} again` : `Garden ${i + 1} again: ${P.GARDENS[i].name}`, f])],
                look: id === 'numbers' ? 'A computer under the loudspeaker. The cursor blinks in time with the voice.' : 'A computer at the edge of the garden. A wire goes from it into the ground. The machine looks at you, and then at it.' }];
        },
        debug: { desk, work: () => work, sim: () => sim, garden: () => garden, band: () => band, day: () => day },
    };
}
