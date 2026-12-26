// The Letters on the screen (its rules: letters.js): six houses in a bow, nothing on their doors, and three people about.
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { stageOf, glow } from './stage.js';
import * as R from './letters.js';

const WOOD = 0x8a6a48, DOORS = { red: 0xc2463c, blue: 0x3f6f9f, green: 0x5a8a4c }, WALLS = [0xe9dfc9, 0xdfe2dc, 0xe6d6c4, 0xe9e2cf, 0xdcd8cc, 0xe2ddd2], ROOFS = [0x7d4a3c, 0x55606e, 0x6b5a48, 0x7d4a3c, 0x55606e, 0x6b5a48];
const AT = (i) => { const q = (i - 2.5) / 2.5; return [(i - 2.5) * 5.6, -4.2 + q * q * 3]; }, BOX = (i) => { const [x, z] = AT(i); return [x + 1.35, z + 2.75]; };
const YARDS = {   // to the left of the door, in front of the house
    boat(k) { const ring = (y, w, l) => [[-w, -l * 0.6], [-w, l * 0.2], [-w * 0.55, l * 0.75], [0, l], [w * 0.55, l * 0.75], [w, l * 0.2], [w, -l * 0.6], [w * 0.7, -l * 0.85], [-w * 0.7, -l * 0.85]].map(([x, z]) => [x, y, z]).reverse(); k.at({ yaw: 1.1, scale: 0.72 }, () => { k.loft([ring(0.12, 0.42, 1.25), ring(0.4, 0.7, 1.6), ring(0.75, 0.8, 1.75)], 0x4f8fa8, { start: true }); k.loft([ring(0.74, 0.8, 1.75), ring(0.3, 0.55, 1.4)], 0xb98a5a, { end: true }); k.box(-0.75, 0.5, -0.3, 0.75, 0.58, 0.05, WOOD); k.rod([0.5, 0.7, -1], [0.75, 0.95, 1.2], 0.05, 0xd9bb8a); }); for (const z of [-0.5, 0.5]) k.box(-0.7, 0, z - 0.09, 0.7, 0.12, z + 0.09, WOOD); },
    washing(k) { for (const x of [-1, 1]) k.rod([x, 0, 0], [x, 1.7, 0], 0.05, WOOD); k.rod([-1, 1.62, 0], [1, 1.62, 0], 0.014, 0xf4ecd8, { n: 4 }); [[-0.82, 0xc97a9a], [-0.42, 0xc97a9a], [0.1, 0xf4ecd8], [0.42, 0xf4ecd8], [0.72, 0x6a9a8a], [0.9, 0x6a9a8a]].forEach(([x, col], i) => { const w = i < 2 ? 0.17 : i < 4 ? 0.13 : 0.07, h = i < 2 ? 0.75 : 0.42; k.box(x - w, 1.62 - h, -0.02, x + w, 1.62, 0.02, col); if (i < 2) for (const s of [-1, 1]) k.box(x + s * w, 1.36, -0.02, x + s * (w + 0.08), 1.6, 0.02, shade(col, 0.9)); }); },
    telescope(k) { for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; k.rod([Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], [0, 1.05, 0], 0.035, WOOD); } k.rod([0.25, 0.9, 0.35], [-0.45, 1.75, -0.6], 0.09, 0xd9a441, { n: 10, tip: 0.13 }); k.rod([0.33, 0.81, 0.45], [0.22, 0.94, 0.31], 0.055, 0x33353a, { n: 8 }); k.box(0.5, 0, 0.3, 0.9, 0.42, 0.7, WOOD, { bevel: 0.03 }); },
    cabbages(k) { k.box(-1.1, 0, -0.75, 1.1, 0.08, 0.75, 0x6a4a34, { bevel: 0.02 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.lathe([[0.08, 0.1], [0.15, 0.21], [0.28, 0.19], [0.34, 0.06]], shade(0x7da05a, 0.9 + ((i + j) % 2) * 0.2), { n: 8, x: -0.8 + i * 0.53, z: -0.48 + j * 0.48, end: true, wobble: 0.1, seed: i * 3 + j + 1 }); },
    piano(k) { k.box(-0.85, 0, -0.35, 0.85, 1.25, 0.15, 0x4a342a, { bevel: 0.03 }); k.box(-0.85, 0.6, 0.1, 0.85, 0.72, 0.48, 0x4a342a, { bevel: 0.02 }); k.box(-0.75, 0.72, 0.18, 0.75, 0.75, 0.45, 0xf4ecd8); for (let i = 0; i < 10; i++) k.box(-0.68 + i * 0.145, 0.75, 0.18, -0.61 + i * 0.145, 0.78, 0.34, 0x22201e); k.box(-0.9, 1.2, -0.4, 0.5, 1.29, 0.2, 0xc8b48a, { bevel: 0.03 }); k.box(-0.9, 0.7, 0.16, -0.25, 1.26, 0.2, 0xc8b48a); k.box(-0.35, 0, 0.75, 0.35, 0.45, 1.1, WOOD, { bevel: 0.03 }); },
    coat(k) { for (const x of [-0.8, 0.8]) k.rod([x, 0, 0], [x, 1.7, 0], 0.05, WOOD); k.rod([-0.8, 1.62, 0], [0.8, 1.62, 0], 0.014, 0xf4ecd8, { n: 4 }); k.box(-0.25, 0.72, -0.04, 0.25, 1.6, 0.04, 0x2f3f6b, { bevel: 0.02 }); for (const s of [-1, 1]) k.box(s * 0.25, 0.95, -0.04, s * 0.4, 1.56, 0.04, 0x283660, { bevel: 0.02 }); for (let i = 0; i < 4; i++) k.box(-0.03, 0.88 + i * 0.18, 0.04, 0.03, 0.94 + i * 0.18, 0.06, 0xd9a441); },
};
export function lettersView(c) {
    const T = stageOf('letters', c), r = rng(77), smokes = [], flags = [], opens = [];
    R.HOUSES.forEach((h, i) => {
        const [x, z] = AT(i), [bx, bz] = BOX(i), k = kit(['solid']), w = 1.75, d = 1.35, H = 2.1, top = 3.5, e = 0.28;
        k.box(x - w, 0, z - d, x + w, H, z + d, WALLS[i], { bevel: 0.03 }); k.box(x - w - 0.06, 0, z - d - 0.06, x + w + 0.06, 0.22, z + d + 0.06, 0x9a958a);
        for (const s of [-1, 1]) k.tri([x + s * w, H, z - d], [x + s * w, H, z + d], [x + s * w, top - 0.1, z], WALLS[i]);
        for (const s of [-1, 1]) { const a = [x - w - e, H - 0.2, z + s * (d + e)], b = [x + w + e, H - 0.2, z + s * (d + e)], p = [x + w + e, top, z], q = [x - w - e, top, z]; k.quad(a, b, p, q, shade(ROOFS[i], s > 0 ? 1 : 0.86)); k.quad([a[0], a[1] - 0.09, a[2]], [b[0], b[1] - 0.09, b[2]], b, a, shade(ROOFS[i], 0.7)); for (let n = 1; n < 5; n++) { const u = n / 5; k.rod([a[0], a[1] + (top - a[1]) * u + 0.015, a[2] + (z - a[2]) * u], [b[0], b[1] + (top - b[1]) * u + 0.015, b[2] + (z - b[2]) * u], 0.022, shade(ROOFS[i], 0.78), { n: 4 }); } }
        k.box(x + 0.75, 2.7, z - 0.65, x + 1.2, 3.95, z - 0.2, 0x9c6a56, { bevel: 0.03 }); k.box(x + 0.7, 3.9, z - 0.7, x + 1.25, 4.03, z - 0.15, 0x7d5344);
        k.box(x + 0.1, 0.1, z + d - 0.02, x + 0.95, 1.75, z + d + 0.07, 0x5c4a38); k.box(x + 0.17, 0.12, z + d + 0.04, x + 0.88, 1.68, z + d + 0.11, DOORS[h.door], { bevel: 0.02 }); k.box(x + 0.74, 0.85, z + d + 0.1, x + 0.81, 0.93, z + d + 0.16, 0xd9a441); k.box(x, 0, z + d, x + 1.05, 0.12, z + d + 0.5, 0xa8a294, { bevel: 0.02 });
        k.box(x - 1.25, 0.85, z + d - 0.02, x - 0.3, 1.65, z + d + 0.06, 0x5c4a38); const pane = i === 2 ? 0x6b5a7a : h.smoke ? 0xf6d890 : 0x55656e; k.box(x - 1.18, 0.92, z + d + 0.03, x - 0.37, 1.58, z + d + 0.075, i === 5 ? 0x20262c : pane); if (i !== 2) { k.box(x - 0.8, 0.92, z + d + 0.06, x - 0.75, 1.58, z + d + 0.09, 0x5c4a38); } else for (let n = 0; n < 6; n++) k.box(x - 1.16 + n * 0.135, 0.92, z + d + 0.07, x - 1.1 + n * 0.135, 1.58, z + d + 0.1, 0x7d6a8c);
        // its letterbox, on a post by the path
        k.rod([bx, 0, bz], [bx, 0.95, bz], 0.05, WOOD); k.box(bx - 0.2, 0.92, bz - 0.28, bx + 0.2, 1.26, bz + 0.28, 0x55656e, { bevel: 0.05 }); k.box(bx - 0.13, 1.06, bz + 0.27, bx + 0.13, 1.1, bz + 0.3, 0x1c2024);
        k.at({ x: x - 1.05, z: z + 2.65 }, () => YARDS[h.yard](k));
        if (i < 5) { const [nx, nz] = AT(i + 1), fx = (x + nx) / 2, fz = (z + nz) / 2; for (let n = 0; n < 5; n++) k.box(fx - 0.05, 0, fz - 0.4 + n * 0.85, fx + 0.05, 0.75, fz - 0.28 + n * 0.85, 0xe9e2d2); for (const y of [0.3, 0.6]) k.rod([fx, y, fz - 0.35], [fx, y, fz + 3.15], 0.03, 0xe9e2d2, { n: 4 }); T.solid(fx - 0.1, fz - 0.4, fx + 0.1, fz + 3.2, 0.8); }
        T.add(k); T.solid(x - w, z - d, x + w, z + d, 3); T.solid(x - 1.9, z + 2.1, x - 0.2, z + 3.2, 1); T.solid(bx - 0.18, bz - 0.25, bx + 0.18, bz + 0.25, 1.2);
        if (h.smoke) for (let n = 0; n < 3; n++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), glow(0xe9e6e0, 0.5)); m.userData = { t: n / 3, x: x + 0.97, z: z - 0.42 }; T.group.add(m); smokes.push(m); }
        const flag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.2), new THREE.MeshLambertMaterial({ color: 0xe0503c })); flag.position.set(...T.at(bx + 0.24, 1.38, bz)); flag.visible = false; T.group.add(flag); flags.push(flag);
        const lit = new THREE.Mesh(new THREE.PlaneGeometry(0.81, 0.66), glow(0xffd98a)); lit.position.set(...T.at(x - 0.775, 1.25, z + d + 0.095)); lit.visible = false; T.group.add(lit); opens.push(lit);
    });
    T.lamp([-1.4, 0, 6.6]);
    { const k = kit(['solid']); k.box(-0.6, 0, -0.3, 0.6, 0.5, 0.3, WOOD, { bevel: 0.04 }); k.box(-0.5, 0.49, -0.21, 0.5, 0.51, 0.21, shade(WOOD, 0.45)); k.rod([-0.5, 0.45, 0], [0, 1, 0], 0.03, 0x5c4030, { n: 5 }); k.rod([0.5, 0.45, 0], [0, 1, 0], 0.03, 0x5c4030, { n: 5 }); T.add(k, [1.2, 0, 6.2]); T.solid(0.6, 5.9, 1.8, 6.5, 0.6); }
    const LOOKS = [{ hair: 2, hairColor: 1, top: 0, topColor: 4, bottom: 0, bottomColor: 8 }, { hair: 3, hairColor: 3, top: 2, topColor: 2, bottom: 1, bottomColor: 3 }, { hair: 5, hairColor: 4, top: 3, topColor: 11, bottom: 0, bottomColor: 10 }], STAND = [[-9.4, 4.6, -0.5], [2.6, 2.6, 0.4], [9, 4.8, 0.4]];
    const people = R.PEOPLE.map((p, i) => T.somebody({ shoes: i % 2, shoeColor: i, sole: 0, acc: 0, accColor: 0, skin: i, lashes: i % 2, ...LOOKS[i] }, STAND[i][0], STAND[i][1], STAND[i][2] + Math.PI, [250, 430, 290][i], 'letters.' + p.id, p.id === 'child' ? 0.68 : 1));
    let where = {}, hand = null, was = false, told = false, over = T.solved(), busy = false; const heard = new Set();
    if (over) where = { ...R.answers()[0] };
    const bar = T.bar(), at = (h) => R.LETTERS.find(l => where[l.id] === h);
    function fresh() { bar.set(over ? [] : R.LETTERS.filter(l => where[l.id] === undefined).map(l => ({ text: l.to, on: hand === l.id, click: () => { hand = l.id; c.cue('ui_click'); c.notice(l.back); fresh(); } }))); flags.forEach((f, i) => { f.visible = !!at(i) && !over; }); opens.forEach((o, i) => { o.visible = over && i === 5; }); }
    const reset = () => { where = {}; hand = null; over = false; fresh(); };
    async function put(h) {
        if (busy || !hand) return; where = { ...where, [hand]: h }; hand = null; c.cue('plate_click'); fresh();
        if (Object.keys(where).length < R.LETTERS.length) return;
        busy = true; await new Promise(q => setTimeout(q, 1100));
        if (R.right(where)) { over = true; fresh(); T.solve('Five doors open, five letters are read, and five doors close. In the sixth house, where nobody lives, a light goes on. The letter in its box says: “Welcome. The coat should fit.”', { coins: 60, things: { 'f.table': 1, 'f.shoes': 1 } }, 'a low table, a shoe cupboard and 60 coins'); }
        else { where = {}; fresh(); c.cue('ui_denied'); c.notice('Somewhere somebody is reading a letter that is not theirs. A little later all six are back in your bag, closed again, very neatly, by somebody who has practice.'); }
        busy = false;
    }
    fresh();
    return T.outside({
        frame(seconds, now, one) {
            const inside = !!one && Math.abs(one.x) < 17.5 && one.z > -7 && one.z < 11; bar.show(inside && !over);
            if (inside && !was) { T.view(innerWidth < innerHeight ? 0 : -1.7, -0.6, innerWidth < innerHeight ? 50 : 33, { up: 0.74, back: 0.78 }); if (!told && !over) { told = true; c.notice('Six houses with nothing on their doors, and a basket with six letters in it: they are in your bag now. The backs of them say a little. The yards say more, and so do people.'); } }
            was = inside; if (!one) return;
            for (const m of smokes) { m.userData.t = (m.userData.t + seconds * 0.16) % 1; const t = m.userData.t; m.position.set(...T.at(m.userData.x + t * 0.9 + Math.sin(now * 0.8 + t * 5) * 0.1, 4 + t * 2.2, m.userData.z)); m.scale.setScalar(0.5 + t * 1.3); m.material.opacity = 0.5 * (1 - t); }
        },
        targets() {
            R.HOUSES.forEach((h, i) => {
                const [x, z] = AT(i), [bx, bz] = BOX(i), l = at(i), mine = R.LETTERS.find(q => q.id === hand);
                T.target('box.' + i, `A letterbox, ${h.door} door`, [bx, 0, bz], 0.4, 1.5, [...(over ? [] : l ? [[`Take out the letter: ${l.to}`, () => { if (busy) return; where = Object.fromEntries(Object.entries(where).filter(([k]) => k !== l.id)); hand = l.id; c.cue('pick_stone'); fresh(); }]] : mine ? [[`Put in the letter: ${mine.to}`, () => put(i)]] : [['Put a letter in it', () => c.notice('Which one? (They are at the side: choose one first.)')]]), ['Look at the house', () => c.notice(h.look)]], l ? `A letterbox. The one for ${l.to === 'No name' ? 'nobody' : l.to} is in it.` : 'A letterbox. There is no name on it. There was one: the screws are still there.');
                T.target('house.' + i, `A house with a ${h.door} door`, [x + 0.4, 0, z + 1.2], 1.1, 2.2, [['Look at the house', () => c.notice(h.look)]], h.look);
            });
            R.PEOPLE.forEach((p, i) => T.target('who.' + p.id, p.name, [people[i].x, 0, people[i].z], 0.4, 1.8, [['Talk to them', () => { heard.add(p.id); people[i].say(over ? ['Good evening, neighbour.', 'Are you the new one? There is always a new one.', 'So that is who it was for.'][i] : p.says); }]], ['Somebody looking at the water, without a rod.', 'A child, with a stick, and an opinion.', 'Somebody who sweeps here, and sees who comes and goes.'][i]));
            T.target('basket', 'A basket', [1.2, 0, 6.2], 0.6, 0.9, [['Look into the basket', () => c.notice(over ? 'Empty. No: a seventh. It is addressed to the next one who comes.' : Object.keys(where).length ? 'Empty. They are in your bag, or in the boxes.' : 'It is empty now: you have them all. A label on the handle says: “It is always somebody new who does this.”')], ...(over ? [['Deliver them all again', reset]] : Object.keys(where).length ? [['Take all the letters back', () => { if (!busy) reset(); }]] : [])], 'A postman’s basket, without the postman.');
        },
        debug: { where: () => where, hold: (id) => { hand = id; fresh(); }, put, over: () => over, reset, people },
    });
}
