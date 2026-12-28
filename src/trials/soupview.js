// The Soup on the screen (its rules: soup.js): a kitchen without a house, a pot, a long table, and somebody's grandmother.
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { stageOf, glow } from './stage.js';
import * as R from './soup.js';
import { lamp } from '../lamps.js';

const WOOD = 0x9a6b42, IRON = 0x3a3f45, CREAM = 0xf0e6cf;
const MODELS = {
    onion(k) { k.lathe([[0, 0.08], [0.06, 0.24], [0.2, 0.31], [0.36, 0.2], [0.44, 0.05], [0.58, 0.02]], 0xc98f4a, { n: 12, start: true, end: true }); for (let i = 0; i < 4; i++) k.rod([0, 0.52, 0], [Math.cos(i * 1.6) * 0.12, 0.72, Math.sin(i * 1.6) * 0.12], 0.02, 0x7d9a42, { n: 4 }); },
    carrot(k) { k.at({ y: 0.12, roll: -1.45, x: -0.4 }, () => k.lathe([[0, 0.02], [0.35, 0.09], [0.75, 0.13], [0.8, 0.06]], 0xe07a34, { n: 9, end: true })); for (let i = 0; i < 6; i++) k.rod([0.36, 0.18, 0], [0.62 + i * 0.03, 0.26 + (i % 3) * 0.09, (i - 2.5) * 0.09], 0.025, 0x5c8a3f, { n: 4 }); },
    bone(k) { k.rod([-0.36, 0.13, 0], [0.36, 0.13, 0], 0.07, 0xe6dcc4, { n: 8 }); for (const s of [-1, 1]) for (const z of [-0.09, 0.09]) k.lathe([[0.02, 0.06], [0.13, 0.12], [0.24, 0.05]], 0xe6dcc4, { n: 8, x: s * 0.4, z, start: true, end: true }); },
    salt(k) { k.lathe([[0, 0.24], [0.16, 0.3], [0.4, 0.26], [0.48, 0.1], [0.56, 0.16]], 0xe9e2d2, { n: 11, start: true, end: true }); k.lathe([[0.46, 0.115], [0.5, 0.115]], 0x9fc4d8, { n: 11 }); k.box(-0.14, 0.14, 0.27, 0.14, 0.34, 0.31, 0x9fc4d8); },
    button(k) { k.at({ y: 0.34, pitch: 1.2 }, () => { k.lathe([[-0.05, 0.33], [0.05, 0.33], [0.05, 0.25], [0.02, 0.23]], 0xb0566a, { n: 18, start: true, end: true }); for (const x of [-0.08, 0.08]) for (const z of [-0.08, 0.08]) k.lathe([[0.022, 0.035], [0.03, 0.035]], 0x3a1c24, { n: 7, x, z, end: true }); }); k.box(-0.2, 0, -0.16, 0.2, 0.05, 0.1, WOOD); },
    candle(k) { k.lathe([[0, 0.24], [0.04, 0.26], [0.06, 0.12]], 0xb08a3a, { n: 12, end: true }); k.lathe([[0.05, 0.11], [0.38, 0.1], [0.42, 0.06]], 0xf0dfb8, { n: 10, end: true }); k.rod([0, 0.4, 0], [0.02, 0.5, 0], 0.012, 0x2b2622, { n: 4 }); },
    letter(k) { k.at({ y: 0.26, pitch: -0.5 }, () => { k.box(-0.36, -0.24, -0.02, 0.36, 0.24, 0.02, 0xf4ecd8); k.tri([-0.36, 0.24, 0.025], [0, -0.04, 0.035], [0.36, 0.24, 0.025], 0xdccfae); k.lathe([[0.03, 0.01], [0.05, 0.01]], 0xb03a2e, { n: 8 }); k.box(-0.05, -0.08, 0.02, 0.05, 0.02, 0.05, 0xb03a2e, { bevel: 0.015 }); }); },
    rain(k) { k.lathe([[0, 0.17], [0.2, 0.25], [0.42, 0.15], [0.52, 0.2]], 0x8fb8cf, { n: 12, start: true }); k.lathe([[0.5, 0.17], [0.46, 0.13]], 0x5f93b8, { n: 12, end: true }); k.chain([[0.17, 0.46, 0], [0.36, 0.4, 0], [0.34, 0.2, 0], [0.23, 0.16, 0]], 0.03, 0x8fb8cf); },
};
const SHORT = R.THINGS.map(t => t.word), PLACE = (i) => [-4.55 + i * 1.3, 0.98, -2.1];
export function soupView(c) {
    const T = stageOf('soup', c), r = rng(12), things = R.THINGS.map((t, i) => { const k = kit(['solid']); MODELS[t.id](k); const g = new THREE.Group(); T.add(k, [0, 0, 0], g); g.scale.setScalar(t.id === 'carrot' || t.id === 'bone' ? 1.02 : 1.25); g.position.set(...T.at(...PLACE(i))); T.group.add(g); return g; });
    {
        const k = kit(['solid']);
        for (let x = -6; x < 6; x++) for (let z = -4; z < 4; z++) k.box(x + 0.02, -0.1, z + 0.02, x + 0.98, 0.05, z + 0.98, shade((x + z) & 1 ? 0xe6dcc4 : 0xa8604a, 0.94 + r() * 0.1), { bevel: 0.01 });
        k.box(-5.3, 0.86, -2.65, 5.3, 0.98, -1.55, WOOD, { bevel: 0.02 }); for (const x of [-5.1, -1.7, 1.7, 5.1]) for (const z of [-2.5, -1.7]) k.box(x - 0.07, 0, z - 0.07, x + 0.07, 0.86, z + 0.07, shade(WOOD, 0.75)); T.solid(-5.3, -2.65, 5.3, -1.55, 1);
        // the wall there would be: a shelf on two posts, with pans
        for (const x of [-4, 4]) k.box(x - 0.09, 0, -3.75, x + 0.09, 2.9, -3.57, shade(WOOD, 0.7)); k.box(-4.4, 2.1, -3.9, 4.4, 2.2, -3.5, WOOD); k.rod([-4, 1.75, -3.6], [4, 1.75, -3.6], 0.03, IRON);
        for (let i = 0; i < 6; i++) { const x = -3.2 + i * 1.28; k.at({ x, y: 1.32, z: -3.5, pitch: Math.PI / 2 }, () => k.lathe([[0, 0.24 + (i % 3) * 0.05], [0.12, 0.25 + (i % 3) * 0.05]], [0xb87333, IRON, 0xc7cdd1][i % 3], { n: 14, start: true, end: true })); k.rod([x, 1.5, -3.5], [x, 1.76, -3.55], 0.02, IRON, { n: 4 }); }
        for (let i = 0; i < 9; i++) k.lathe([[2.2, 0.13], [2.42 + (i % 3) * 0.07, 0.14], [2.5 + (i % 3) * 0.07, 0.07]], [0xd8604a, CREAM, 0x5aa0b8, 0xd9a441][i % 4], { n: 9, x: -3.9 + i * 0.97, z: -3.7, end: true });
        // the pot on its fire
        for (let i = 0; i < 9; i++) { const a = i * 0.7; k.box(Math.cos(a) * 0.95 - 0.16, 0, 1 + Math.sin(a) * 0.95 - 0.16, Math.cos(a) * 0.95 + 0.16, 0.26 + r() * 0.08, 1 + Math.sin(a) * 0.95 + 0.16, shade(0x8f95a0, 0.8 + r() * 0.3), { bevel: 0.05 }); }
        for (let i = 0; i < 5; i++) k.rod([Math.cos(i * 1.26) * 0.7, 0.1, 1 + Math.sin(i * 1.26) * 0.7], [Math.cos(i * 1.26) * 0.08, 0.4, 1 + Math.sin(i * 1.26) * 0.08], 0.08, 0x5c4030);
        k.lathe([[0.42, 0.45], [0.6, 0.78], [0.95, 0.88], [1.2, 0.78], [1.28, 0.86], [1.32, 0.8]], IRON, { n: 18, start: true, z: 1 }); k.lathe([[1.3, 0.78], [1.12, 0.74]], shade(IRON, 0.7), { n: 18, z: 1 }); T.solid(-1, 0, 1, 2, 1.4);
        T.add(k);
    }
    T.lamp([5.6, 0, 3.4]);
    const broth = new THREE.Mesh(new THREE.CircleGeometry(0.76, 22).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xb98a4a })); broth.position.set(...T.at(0, 1.16, 1)); T.group.add(broth);
    const flames = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 6), glow(i % 2 ? 0xffb43c : 0xff7a2c, 0.9)); m.position.set(...T.at(Math.cos(i * 1.6) * 0.42, 0.36, 1 + Math.sin(i * 1.6) * 0.42)); T.group.add(m); return m; }), steam = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), glow(0xffffff, 0.25)); m.userData.t = i / 3; T.group.add(m); return m; }), fire = lamp(0xff9a4a, 7, 9, 1.6); fire.position.set(...T.at(0, 0.7, 1.9)); T.group.add(fire);
    const gran = T.somebody({ hair: 6, hairColor: 4, top: 3, topColor: 2, bottom: 1, bottomColor: 5, shoes: 1, shoeColor: 3, sole: 0, acc: 1, accColor: 0, skin: 1, lashes: 1 }, -2.1, 1.3, -Math.PI * 0.62, 330, 'granny');
    T.solid(-2.4, 1, -1.8, 1.6, 1.8);
    // the slate: what was tried, and what she said of it — ● just right, ○ belongs in it, but not then
    const bar = T.bar(), slate = document.createElement('div'); slate.className = 'soup-slate'; bar.root.append(Object.assign(document.createElement('style'), { textContent: '.soup-slate { display: grid; gap: 3px; min-width: 214px; } .soup-slate div { display: flex; gap: 3px; align-items: center; height: 23px; } .soup-slate i { font: 700 11px/21px var(--read); width: 45px; text-align: center; border-radius: 5px; color: #221d16; background: rgba(255,255,255,.1); height: 21px; overflow: hidden; } .soup-slate b { font: 700 15px/1 var(--read); letter-spacing: 1px; margin-left: 5px; color: #ffc94d; } .soup-slate u { display: inline-block; width: 10px; height: 10px; box-sizing: border-box; margin-right: 3px; border: 2px solid #ffc94d; border-radius: 50%; } .soup-slate u.on { background: #ffc94d; } .soup-slate small { font: 600 11.5px/1.35 var(--read); opacity: .8; } @media (max-width: 760px) and (orientation: portrait) { .soup-slate { min-width: 188px; gap: 2px; } .soup-slate div { height: 18px; } .soup-slate i { width: 38px; font-size: 9.5px; height: 17px; line-height: 17px; } }' }), slate);
    let s = null, busy = false, was = false, told = false, tasted = 0, sunk = [];
    const chips = (pot) => Array.from({ length: R.LONG }, (_, i) => (pot[i] === undefined ? '<i></i>' : `<i style="background:${R.THINGS[pot[i]].color}">${SHORT[pot[i]]}</i>`)).join('');
    function paint() { slate.innerHTML = `<small>First, then, then, last</small>${s.tried.map(t => `<div>${chips(t.pot)}<b>${'<u class="on"></u>'.repeat(t.just)}${'<u></u>'.repeat(t.other)}${t.just + t.other ? '' : '–'}</b></div>`).join('')}${s.done ? '' : `<div>${chips(s.pot)}</div>`}<small><u class="on"></u> just right &nbsp; <u></u> belongs, but not then<br>${s.done ? 'It is done.' : `${R.TRIES - s.tried.length} spoonfuls left`}</small>`; bar.set(s.pot.length ? [{ text: 'Fish it out', click: fishOut }] : []); things.forEach((g, i) => { g.visible = !s.pot.includes(i) && !sunk.includes(i); }); }
    const deal = () => { s = R.deal(Math.random); sunk = []; paint(); };
    function fishOut() { if (busy) return; s = R.fish(s); c.cue('splash'); paint(); }
    async function drop(i) {
        if (busy) return; const no = R.whyNot(s, i); if (no) { c.mutter(no); return; }
        const pot = [...s.pot, i], o = R.put(s, i); c.cue('splash');
        if (o.what === 'in') { s = o.s; paint(); return; }
        busy = true; s = { ...s, pot }; sunk = pot; paint(); await new Promise(q => setTimeout(q, 900)); c.cue('eat'); tasted = 1; await gran.say(R.said(o.tasted));
        if (o.what === 'over') await gran.say('And that was the last of my appetite. I shall want another soup now. A different one.');
        s = o.s; sunk = []; paint();
        if (o.what === 'right') { await gran.say('My mother made it so. And hers. You were there, weren’t you?'); T.solve('You are given a bowl of it. It tastes of a kitchen you have never been in. You know which drawer the spoons are in.', { coins: 50, things: { 'f.counter': 1 } }, 'a row of kitchen cupboards and 50 coins'); }
        busy = false;
    }
    deal();
    return T.outside({
        frame(seconds, now, one) {
            const inside = !!one && Math.abs(one.x) < 8 && one.z > -5 && one.z < 7.5; bar.show(inside);
            if (inside && !was) { T.view(innerWidth < innerHeight ? 0 : -0.8, -0.6, innerWidth < innerHeight ? 24 : 18.5); if (!told) { told = true; gran.say('There you are. Four things go in it, one after the other. I have forgotten which. I shall know when I taste it.'); } }
            was = inside; if (!one) return;
            const to = Math.atan2(-(one.x - gran.x), -(one.z - gran.z)); gran.yaw += Math.atan2(Math.sin(to - gran.yaw), Math.cos(to - gran.yaw)) * Math.min(1, seconds * 3);
            flames.forEach((m, i) => { m.scale.y = 0.8 + Math.sin(now * 11 + i * 2) * 0.25; }); fire.intensity = 7 + Math.sin(now * 13) * 1.4; tasted = Math.max(0, tasted - seconds);
            steam.forEach((m) => { m.userData.t = (m.userData.t + seconds * 0.35) % 1; const t = m.userData.t; m.position.set(...T.at(Math.sin(now + t * 5) * 0.2, 1.3 + t * 1.6, 1)); m.scale.setScalar(0.5 + t); m.material.opacity = 0.26 * (1 - t); });
        },
        targets() {
            R.THINGS.forEach((t, i) => { if (things[i].visible) { const [x, y, z] = PLACE(i); T.target(t.id, t.name, [x, y - 0.1, z], 0.45, 0.8, [['Put it in the pot', () => drop(i)]], t.look); } });
            T.target('pot', 'The pot', [0, 0, 1], 0.95, 1.5, [['Look into the pot', () => c.notice(s.pot.length ? `In it so far: ${s.pot.map(i => R.THINGS[i].word.toLowerCase()).join(', then ')}.` : 'Water, just off the boil. It is waiting for the first thing.')], ...(s.pot.length ? [['Fish it all out again', fishOut]] : [])], 'A pot one could bathe in.');
            T.target('gran', 'Somebody’s grandmother', [gran.x, 0, gran.z], 0.4, 1.8, [['Talk to her', () => { if (busy) return; gran.say(s.done ? 'Sit. Eat. You have not changed at all.' : s.tried.length ? `The last one? ${R.said(s.tried.at(-1))}` : 'Four things, dear. Each at its own time.'); }], ...(s.done ? [['Offer to make another soup', () => { deal(); gran.say('Another one? A different one, then. Four things, one after the other.'); }]] : [])], 'Somebody’s grandmother. She holds the spoon as others hold a sceptre.');
        },
        debug: { state: () => s, drop, busy: () => busy, set: (q) => { s = q; paint(); } },
    });
}
