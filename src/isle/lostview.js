// The Lost Property Office on the screen (what is said there and what follows from what: lost.js; the panel: verbs.js):
// an office open to the south with a counter, a shelf of lost things, a gentleman on a bench, a gull on a lamp, a
// booth, a letterbox. One points, says what to do, and goes and does it; who speaks has the words over their head.
//
//   const lost = lostView({ scene, groundAt, me, project, layer, stuff, personOf, whenPeople, babble, cue, show, has, mark, notice, go })
//       go(at, run): one walks there, and then run() · layer: where the words over heads are put
//   lost.solids() · lost.frame(seconds, now, here) · lost.on(): one is there, and the panel is up
//   lost.targets() · lost.point(target) · lost.click(target, second) → whether the click was its · lost.key(k) → the same
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { lamp } from '../lamps.js';
import { SPOTS } from './lands.js';
import { speechOf, voiceOf } from '../speech.js';
import { verbPanel } from './verbs.js';
import * as L from './lost.js';

const CREAM = 0xefe3c6, GREEN = 0x3f7a68, DARK = 0x2f4a45, WOOD = 0x9a6b42, IRON = 0x3a4148, STONE = 0xc3bdb0, RED = 0xc2402c, BRASS = 0xd9a441, ORANGE = 0xe07a3a;
const KEPT = 'wildstead.lost', COLOR = { me: '#ffffff', clerk: '#8fe3c0', man: '#ffc58a', gull: '#ffe95e' };
const LOOKS = { clerk: { hair: 1, hairColor: 0, top: 3, topColor: 5, bottom: 0, bottomColor: 13, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 0, skin: 0, lashes: 0 }, man: { hair: 1, hairColor: 4, top: 4, topColor: 7, bottom: 0, bottomColor: 13, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 1, lashes: 0 } };
export const GIFT = { coins: 80, things: { 'f.shelf': 1 } };

export function lostView({ scene, groundAt, me, project, layer, stuff, personOf, fixLook, whenPeople, babble, cue, show, has, mark, notice, go }) {
    const [X, Z] = SPOTS.lost, Y = groundAt(X, Z), group = new THREE.Group(), fixed = []; scene.add(group);
    const shadowed = (g) => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
    const add = (k, at = [0, 0, 0], to = group) => { const g = shadowed(drawn(k).group); g.position.set(...at); to.add(g); return g; };
    const solid = (x0, z0, x1, z1, high = 1.2) => fixed.push({ outline: [[X + x0, Z + z0], [X + x1, Z + z0], [X + x1, Z + z1], [X + x0, Z + z1]], base: Y - 1, top: Y + high, box: [X + x0, Z + z0, X + x1, Z + z1] });
    const at = (x, y, z) => [X + x, Y + y, Z + z];
    // ---------- what stands there ----------
    { const k = kit(['solid']), r = rng(91);   // the paving, and the office on it
        for (let i = -9; i < 9; i++) for (let j = -7; j < 7; j++) { if (r() < 0.1 && Math.abs(i) > 5) continue; k.box(i + 0.03, -0.2, j + 0.03, i + 0.97, 0.05 + r() * 0.02, j + 0.97, shade(STONE, 0.92 + r() * 0.13), { bevel: 0.02 }); }
        k.box(-4, 0, -6.6, 4, 3.1, -6.35, CREAM); k.box(-4, 0, -6.35, -3.8, 3.1, -4.1, CREAM); k.box(3.8, 0, -6.35, 4, 3.1, -4.1, CREAM); k.box(-4, 0, -6.35, 4, 0.12, -3, WOOD);
        k.box(-4.25, 3.1, -6.85, 4.25, 3.3, -5.2, GREEN); k.box(-4.25, 3.3, -5.35, 4.25, 4.05, -5.2, GREEN, { bevel: 0.03 }); k.box(-4.1, 3.4, -5.2, 4.1, 3.95, -5.17, CREAM);
        for (let i = 0; i < 9; i++) k.box(-4.2 + i * 0.934, 2.88, -5.2, -4.2 + (i + 1) * 0.934, 3.1, -4.95, i % 2 ? CREAM : GREEN);
        k.box(-3.6, 0, -3.5, 3.6, 0.95, -3, GREEN, { bevel: 0.03 }); k.box(-3.75, 0.95, -3.65, 3.75, 1.06, -2.85, WOOD, { bevel: 0.03 }); for (let i = 0; i < 6; i++) k.box(-3.4 + i * 1.16, 0.15, -3.0, -2.45 + i * 1.16, 0.82, -2.97, shade(GREEN, 1.15));
        for (const y of [0.75, 1.55, 2.3]) k.box(-3.8, y, -6.35, 3.8, y + 0.06, -5.7, WOOD); for (const x of [-3.8, -1.3, 1.25, 3.74]) k.box(x, 0.1, -6.35, x + 0.06, 2.9, -5.7, shade(WOOD, 0.8));
        // the lost things: boxes, a cake, jars, a pair of boots, a globe
        for (const [y, row] of [[0.81, 0], [1.61, 1], [2.36, 2], [0.12, 3]]) for (let x = -3.6; x < 3.4;) { const w = 0.18 + r() * 0.34, h = 0.16 + r() * 0.36; if ((row === 1 && x + w > 1.3 && x < 2.5) || Math.abs(x + 1.27) < 0.35) { x += 0.2; continue; } const c = [0xb0593f, 0x4a6d8c, 0xc9a24b, 0x6b8a52, 0x8a5a7c, 0xd8cdb4, 0x54606b][Math.floor(r() * 7)]; if (r() < 0.22) k.lathe([[y, w * 0.35], [y + h * 0.8, w * 0.35], [y + h, w * 0.2]], c, { n: 9, x: x + w / 2, z: -6, start: true, end: true }); else k.box(x, y, -6.2 + r() * 0.1, x + w, y + h, -5.85, c, { bevel: 0.02 }); x += w + 0.05 + r() * 0.1; }
        for (const [y, w] of [[1.61, 0.3], [1.77, 0.22], [1.91, 0.14]]) k.lathe([[y, w], [y + 0.15, w]], 0xf6efe4, { n: 14, x: -2.4, z: -5.85, start: true, end: true });
        add(k, at(0, 0, 0)); solid(-4, -6.6, 4, -6.3, 3); solid(-4, -6.4, -3.75, -2.9, 3); solid(3.75, -6.4, 4, -2.9, 3); solid(-3.75, -3.65, 3.75, -2.85); }
    { const k = kit(['solid']);   // the bell and the pen; the bench; the coat stand; the letterbox; the pad of forms
        k.lathe([[1.06, 0.15], [1.09, 0.15], [1.1, 0.12], [1.17, 0.1], [1.21, 0.03], [1.25, 0.025]], BRASS, { n: 14, x: 0.75, z: -3.15, end: true });
        k.box(-1.9, 1.06, -3.32, -1.62, 1.1, -3.05, IRON); k.rod([-1.76, 1.1, -3.18], [-1.66, 1.38, -3.12], 0.022, 0x23427a); for (let i = 0; i < 5; i++) k.rod([-1.9 - i * 0.06, 1.09, -3.1 + (i % 2) * 0.03], [-1.95 - i * 0.06, 1.09, -3.07 - (i % 2) * 0.03], 0.014, BRASS, { n: 5 });
        k.at({ x: -6.6, z: 0.2, yaw: 0.35 }, () => { for (const z of [-0.2, 0, 0.2]) k.box(-1, 0.42, z - 0.08, 1, 0.48, z + 0.08, WOOD); for (const y of [0.65, 0.85]) k.box(-1, y, -0.32, 1, y + 0.13, -0.27, WOOD); for (const x of [-0.85, 0.8]) { k.box(x, 0, -0.3, x + 0.06, 0.95, -0.24, IRON); k.box(x, 0, 0.18, x + 0.06, 0.42, 0.24, IRON); k.box(x, 0.38, -0.3, x + 0.06, 0.43, 0.24, IRON); } });
        k.lathe([[0, 0.3], [0.06, 0.3], [0.09, 0.05], [1.8, 0.035], [1.84, 0.06], [1.9, 0.02]], shade(WOOD, 0.7), { n: 9, x: -5.1, z: 3.4, end: true }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.5; k.rod([-5.1, 1.62, 3.4], [-5.1 + Math.cos(a) * 0.24, 1.78, 3.4 + Math.sin(a) * 0.24], 0.022, shade(WOOD, 0.7)); }
        k.lathe([[0.05, 0.36], [0.2, 0.36], [0.22, 0.3], [1.25, 0.3], [1.28, 0.36], [1.36, 0.36], [1.5, 0.22], [1.55, 0.05]], RED, { n: 16, x: 5.4, z: 0.2, end: true }); k.box(5.2, 1.02, 0.46, 5.6, 1.09, 0.51, 0x1c1417); k.box(5.24, 0.62, 0.46, 5.56, 0.9, 0.505, CREAM);
        k.box(-2.95, 0, -2.75, -2.88, 1.5, -2.68, IRON); k.at({ x: -2.92, y: 1.42, z: -2.66, pitch: 0.55 }, () => { k.box(-0.3, 0, -0.04, 0.3, 0.44, 0, DARK, { bevel: 0.02 }); k.box(-0.22, 0.04, 0, 0.22, 0.4, 0.03, 0xf4f1e4); k.box(-0.15, 0.3, 0.03, 0.15, 0.33, 0.035, RED); });
        add(k, at(0, 0, 0)); solid(-7.65, -0.35, -5.6, 0.6, 0.5); solid(-5.3, 3.2, -4.9, 3.6, 1.8); solid(5.05, -0.15, 5.75, 0.55, 1.5); solid(-3.2, -2.8, -2.6, -2.6, 1.5); }
    { const k = kit(['solid', 'glow']);   // the lamp the gull has, and the booth
        k.lathe([[0, 0.22], [0.12, 0.22], [0.2, 0.08], [2.7, 0.06], [2.76, 0.16], [2.8, 0.16]], IRON, { n: 10, x: 2.7, z: 1.9, end: true }); k.on('glow', () => k.lathe([[2.8, 0.15], [3.1, 0.19]], 0xffe7ad, { n: 10, x: 2.7, z: 1.9 })); k.lathe([[3.1, 0.26], [3.16, 0.26], [3.2, 0.2]], IRON, { n: 10, x: 2.7, z: 1.9, end: true });
        const r = rng(5); for (let i = 0; i < 26; i++) { const a = r() * 6.3, b = a + 0.9 + r(); k.rod([2.7 + Math.cos(a) * 0.3, 3.22 + r() * 0.12, 1.9 + Math.sin(a) * 0.3], [2.7 + Math.cos(b) * 0.33, 3.24 + r() * 0.13, 1.9 + Math.sin(b) * 0.33], 0.016, shade(0xa98a5c, 0.8 + r() * 0.4), { n: 4 }); }
        k.at({ x: 7.4, z: 3.1, yaw: -0.5 }, () => { k.box(-0.95, 0, -0.65, 0.95, 0.12, 0.65, DARK); k.box(-0.95, 0.12, -0.65, 0.95, 2.1, -0.58, CREAM); k.box(-0.95, 0.12, -0.65, -0.88, 2.1, 0.65, CREAM); k.box(0.1, 0.12, -0.65, 0.95, 2.1, 0.65, CREAM); k.box(-1, 2.1, -0.7, 1, 2.4, 0.7, ORANGE, { bevel: 0.04 }); for (let i = 0; i < 5; i++) k.box(-0.86 + i * 0.19, 0.55, 0.5 + (i % 2) * 0.05, -0.68 + i * 0.19, 2.08, 0.56 + (i % 2) * 0.05, i % 2 ? 0x7c3b56 : 0x8d4663); k.box(0.3, 1.2, 0.65, 0.78, 1.8, 0.68, IRON); k.box(0.36, 1.52, 0.68, 0.52, 1.74, 0.69, 0xd8cdb4); k.box(0.56, 1.52, 0.68, 0.72, 1.74, 0.69, 0xd8cdb4); k.box(0.46, 1.0, 0.65, 0.62, 1.04, 0.67, BRASS); k.on('glow', () => k.box(-0.7, 2.18, 0.7, 0.7, 2.32, 0.72, 0xfff1c9)); });
        add(k, at(0, 0, 0)); solid(2.5, 1.7, 2.9, 2.1, 3); solid(6.5, 2.4, 8.3, 3.8, 2.4); }
    const flash = lamp(0xffffff, 0, 12, 1.2); flash.position.set(...at(7.2, 1.7, 3.9)); group.add(flash);
    // the sign: its letters painted
    { const c = Object.assign(document.createElement('canvas'), { width: 1024, height: 68 }), g = c.getContext('2d'); g.fillStyle = '#efe3c6'; g.fillRect(0, 0, 1024, 68); g.fillStyle = '#2f4a45'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 46px Georgia, serif'; g.letterSpacing = '9px'; g.fillText('LOST PROPERTY', 512, 37);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 0.545), new THREE.MeshLambertMaterial({ map: t })); m.position.set(...at(0, 3.675, -5.16)); group.add(m); }
    // the way back to the boat, which lies under the panel as one looks at the office: a sign that is clicked
    { const k = kit(['solid']); k.box(-0.05, 0, -0.05, 0.05, 1.35, 0.05, shade(WOOD, 0.75)); k.box(-0.62, 0.88, 0.05, 0.62, 1.26, 0.1, WOOD, { bevel: 0.02 }); add(k, at(2.3, 0, 6.1)); solid(2.2, 6, 2.4, 6.2, 1.3);
      const c = Object.assign(document.createElement('canvas'), { width: 256, height: 72 }), g = c.getContext('2d'); g.fillStyle = '#efe3c6'; g.fillRect(0, 0, 256, 72); g.fillStyle = '#2f4a45'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 44px Georgia, serif'; g.fillText('\u2193 BOAT', 128, 38);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.315), new THREE.MeshLambertMaterial({ map: t })); m.position.set(...at(2.3, 1.07, 6.205)); group.add(m); }
    // what moves: the suitcase, the umbrella on the shelf, the coat, the letter, what is in the nest, the gull
    const caseModel = kit(['solid']); caseModel.box(-0.42, 0, -0.14, 0.42, 0.52, 0.14, 0x8a5a36, { bevel: 0.05 }); for (const x of [-0.27, 0.2]) caseModel.box(x, -0.005, -0.15, x + 0.07, 0.527, 0.15, 0x5c3a22); caseModel.box(-0.1, 0.52, -0.02, -0.07, 0.6, 0.02, 0x5c3a22); caseModel.box(0.07, 0.52, -0.02, 0.1, 0.6, 0.02, 0x5c3a22); caseModel.box(-0.1, 0.58, -0.02, 0.1, 0.61, 0.02, 0x5c3a22); caseModel.box(-0.09, 0.16, 0.14, 0.13, 0.34, 0.155, 0xf6efdc); caseModel.box(-0.06, 0.24, 0.155, 0.1, 0.262, 0.158, 0x33353a);
    const suitcase = add(caseModel), brolly = (() => { const k = kit(['solid']); k.rod([-0.42, 0.1, 0], [0.32, 0.1, 0], 0.055, 0x23262f, { tip: 0.02 }); k.rod([-0.6, 0.1, 0], [-0.42, 0.1, 0], 0.02, WOOD); k.rod([-0.6, 0.1, 0], [-0.62, 0.02, 0], 0.02, WOOD); return add(k, at(-0.35, 1.61, -5.75)); })();
    const coatK = () => { const k = kit(['solid']), c = 0x9c3f4c, dark = shade(c, 0.74);   // (a wine-red coat: narrow at the shoulders, wide at the hem, its sleeves hanging)
        k.box(-0.2, -0.5, -0.08, 0.2, -0.04, 0.08, c, { bevel: 0.05 }); k.box(-0.25, -0.76, -0.1, 0.25, -0.42, 0.1, c, { bevel: 0.05 }); k.box(-0.31, -1.02, -0.12, 0.31, -0.7, 0.12, c, { bevel: 0.05 });
        for (const x of [-1, 1]) { k.rod([x * 0.2, -0.1, 0], [x * 0.38, -0.66, 0.03], 0.075, shade(c, 0.92), { tip: 0.06 }); k.rod([x * 0.375, -0.64, 0.03], [x * 0.39, -0.7, 0.03], 0.068, dark); k.box(x * 0.1 - 0.06, -0.34, 0.075, x * 0.1 + 0.06, -0.02, 0.1, dark, { bevel: 0.02 }); k.box(x * 0.17 - 0.06, -0.72, 0.1, x * 0.17 + 0.06, -0.68, 0.125, dark); }
        k.box(-0.13, -0.06, -0.1, 0.13, 0.05, 0.03, dark, { bevel: 0.03 }); k.box(-0.27, -0.55, -0.105, 0.27, -0.48, 0.105, dark); k.box(-0.008, -1.0, 0.12, 0.008, -0.36, 0.128, dark); return k; };
    const coat = add(coatK()), knob = add((() => { const k = kit(['solid']); k.lathe([[0, 0.035], [0.02, 0.03]], BRASS, { n: 10, end: true }); return k; })()); coat.add(knob); knob.position.set(0.05, -0.42, 0.09); knob.rotation.x = Math.PI / 2;
    const stub = add((() => { const k = kit(['solid']); k.box(-0.09, 0, -0.05, 0.09, 0.012, 0.05, 0xf2dca4); return k; })(), at(2.88, 3.36, 2.08)); stub.rotation.set(0.5, 0.4, 0.2);
    const treasure = add((() => { const k = kit(['solid']); k.lathe([[0, 0.05], [0.025, 0.045]], BRASS, { n: 12, end: true }); return k; })(), at(2.92, 3.36, 2.05)); treasure.rotation.x = 0.9;
    const gull = new THREE.Group(), gullHead = new THREE.Group(); gull.add(gullHead); group.add(gull);
    { const k = kit(['solid']), W = 0xf6f5ef; k.box(-0.13, 0, -0.22, 0.13, 0.22, 0.2, W, { bevel: 0.07 }); for (const s of [-1, 1]) k.box(s * 0.13 - 0.025, 0.07, -0.34, s * 0.13 + 0.025, 0.21, 0.12, 0x9aa4ad, { bevel: 0.02 }); k.box(-0.07, 0.1, -0.4, 0.07, 0.15, -0.2, 0x2f3338); add(k, [0, 0, 0], gull);
      const h = kit(['solid']); h.box(-0.075, 0, -0.08, 0.075, 0.24, 0.08, W, { bevel: 0.05 }); h.box(-0.03, 0.12, 0.08, 0.03, 0.17, 0.23, 0xf2b63a, { bevel: 0.01 }); h.box(-0.02, 0.115, 0.17, 0.02, 0.13, 0.22, RED); for (const s of [-1, 1]) h.box(s * 0.07 - 0.012, 0.155, 0.02, s * 0.07 + 0.012, 0.19, 0.055, 0x181a1e); add(h, [0, 0, 0], gullHead); gullHead.position.set(0, 0.17, 0.14); gull.position.set(...at(2.7, 3.33, 1.86)); gull.rotation.y = 0.2; }

    // ---------- the two of them ----------
    const SEAT = [-6.6, 0.2, 0.35], DESK = [-1.1, -2.2], folk = { clerk: { at: [0, -4.3], yaw: 0, voice: voiceOf('clerk', { hz: 150, rate: 27 }) }, man: { at: [SEAT[0], SEAT[1]], yaw: 0, voice: voiceOf('gentleman', { hz: 118, rate: 24 }) } };
    whenPeople(() => { for (const id of ['clerk', 'man']) { const f = folk[id]; f.person = personOf(fixLook(LOOKS[id]), stuff); group.add(f.person.root); } });
    const south = (yaw) => yaw + Math.PI;   // (a figure faces −z as it is made)
    const headOf = (who) => { if (who === 'me') { const m = me(); return [m.at[0], m.at[1] + 2.05, m.at[2]]; } if (who === 'gull') return at(2.7, 3.85, 1.9); const f = folk[who]; return at(f.at[0], who === 'man' && f.sits ? 1.65 : 2.1, f.at[1]); };

    // ---------- how it stands ----------
    let s = L.fresh(); try { const k = JSON.parse(localStorage.getItem(KEPT)); if (k && Object.keys(s).every(i => i in k)) s = { ...s, ...k }; } catch { /* not kept here */ }
    const keep = () => { try { localStorage.setItem(KEPT, JSON.stringify(s)); } catch { /* not kept here */ } };
    let verb = null, first = null, over = null, hot = null, busy = null, talking = null, here = false, was = false, flashing = 0, joy = 0, opened = false;
    // the picture, as the state has it
    function sync() {
        const [cx, cy, cz] = s.case === 'shelf' ? [1.9, 1.61, -5.95] : [1.6, 1.06, -3.2]; suitcase.position.set(...at(cx, cy, cz)); suitcase.visible = s.case !== 'open' || opened;
        brolly.visible = s.umbrella === 'shelf'; coat.visible = s.coat !== 'me'; knob.visible = s.button === 'coat'; stub.visible = s.ticket === 'nest'; treasure.visible = s.button === 'gull';
        if (s.coat === 'bench') { coat.position.set(...at(SEAT[0] - 0.05, 1.42, SEAT[1] - 0.05)); coat.rotation.set(-0.12, SEAT[2], 0); } else { coat.position.set(...at(-5.1, 1.7, 3.55)); coat.rotation.set(0, 0.2, 0); }
        const m = folk.man; m.to = s.man === 'counter' ? DESK : [SEAT[0], SEAT[1]];
        if (!was) m.at = [...m.to];
        paint();
    }
    function paint() {
        if (hot === 'way' && !busy) { panel.held(null, null); panel.sentence('Walk to the boat', true); return; }
        const target = over ?? hot, v = verb ?? (target ? L.verbFor(target) : null);
        panel.held(verb, target ? v : null);
        const text = busy ? '' : first ? L.sentence(verb, first, target !== first ? target : null, s) : verb ? (target ? L.sentence(verb, target, null, s) : verb) : target ? L.sentence(v, target, null, s) : '';
        panel.sentence(text, !!(target || first));
        panel.items(L.bag(s).map(id => [id, L.nameOf(id, s), id === 'form' && s.signed ? 'signed' : id]), first);
    }
    const clear = () => { verb = null; first = null; };

    // ---------- saying and doing ----------
    let speaking = null, epoch = 0;
    async function speak(who, text) {
        const el = Object.assign(document.createElement('div'), { className: 'adv-said', textContent: text }); el.style.color = COLOR[who]; layer.append(el);
        const speech = speechOf(text, { voice: folk[who]?.voice ?? voiceOf(who === 'gull' ? 'gull' : 'me', who === 'gull' ? { hz: 420, rate: 22 } : {}) }), person = who === 'me' ? me()?.person : folk[who]?.person, p = headOf(who);
        if (person?.say) person.say(speech, (note, voice) => babble(note, voice, p, 1)); else if (who === 'gull') { cue('gull'); joy = 0.8; }
        const mine = speaking = { el, who, next: false }; place();
        const until = performance.now() + 1000 * (1.1 + text.length * 0.058);
        while (performance.now() < until && !mine.next && here) await new Promise(r => setTimeout(r, 50));
        if (!speech.over()) { speech.skip(); person?.say?.(null); } el.remove(); if (speaking === mine) speaking = null;
    }
    const place = () => { if (!speaking || !me()) return; const p = project(headOf(speaking.who)), el = speaking.el; el.style.visibility = p ? '' : 'hidden'; if (!p) return; const w = el.offsetWidth, h = el.offsetHeight; el.style.transform = `translate(${Math.round(Math.max(8, Math.min(innerWidth - w - 8, p[0] - w / 2)))}px, ${Math.round(Math.max(8, p[1] - h))}px)`; };
    const SOUND = { take: 'ui_find', paper: 'ui_click', stamp: 'hammer', bell: 'chime', gull: 'gull', case: 'ui_find', open: 'chime' };
    // a script gone through: what is seen to change does so when it says so
    async function perform(script, next) {
        const mine = ++epoch; busy = true; paint(); let turned = false;
        const turn = () => { if (!turned) { turned = true; s = next; keep(); sync(); } };
        for (const [who, text] of script) {
            if (!here || mine !== epoch) break;
            if (who !== 'do') { await speak(who, text); continue; }
            if (text === 'flash') { flashing = 0.5; cue('chime'); } else if (text === 'end') { if (!has('story.lost')) mark('story.lost', GIFT); notice('You have your suitcase back. It is already unpacked, at home. In your pocket: 80 coins, and a claim ticket for a set of shelves, which nobody remembers losing.'); } else if (SOUND[text]) cue(SOUND[text]);
            if (text === 'open') opened = true; if (text === 'gull') joy = 1.2;
            turn();
        }
        turn(); if (mine === epoch) { busy = null; paint(); }
    }
    // where one goes to, to do something with it, and which way one looks then
    const STAND = { clerk: [0, -2.1], man: () => (s.man === 'counter' ? [DESK[0] - 1.1, DESK[1] + 0.4] : [-5.6, 1.5]), gull: [2.6, 2.9], bench: [-5.6, 1.5], stand: [-4.4, 4], booth: [6.6, 4.5], postbox: [5.3, 1.3], forms: [-2.9, -1.8], pen: [-1.8, -2.1], bell: [0.8, -2.1], shelves: [0.4, -2.1], case: [1.6, -2.1], coat: () => (s.coat === 'bench' ? [-5.6, 1.5] : [-4.4, 4]) };
    const SPOT = { clerk: [0, 0, -4.3, 0.55, 2], man: () => [folk.man.at[0], 0, folk.man.at[1], 0.55, folk.man.sits ? 1.5 : 1.95], gull: [2.7, 3.15, 1.9, 0.45, 0.65], bench: [-6.6, 0, 0.2, 1.05, 0.95], stand: [-5.1, 0, 3.4, 0.25, 1.95], booth: [7.4, 0, 3.1, 1.05, 2.4], postbox: [5.4, 0, 0.2, 0.42, 1.55], forms: [-2.92, 1.1, -2.6, 0.36, 0.75], pen: [-1.8, 1.0, -3.15, 0.3, 0.45], bell: [0.75, 1.0, -3.15, 0.24, 0.35], shelves: [-0.6, 1.3, -6, 1.7, 1.4], case: () => (s.case === 'shelf' ? [1.9, 1.55, -5.95, 0.5, 0.75] : [1.6, 1, -3.2, 0.5, 0.75]), way: [2.3, 0, 6.1, 0.62, 1.35], coat: () => (s.coat === 'bench' ? [-6.65, 0.5, 0.15, 0.45, 1.05] : [-5.1, 0.7, 3.5, 0.42, 1.1]) };
    const spot = (id) => { const p = typeof SPOT[id] === 'function' ? SPOT[id]() : SPOT[id]; return { at: at(p[0], p[1], p[2]), r: p[3], h: p[4] }; };
    function perhaps(v, a, b = null) {
        clear(); const goal = b && !L.bag(s).includes(b) ? b : !L.bag(s).includes(a) ? a : null, look = v === 'Look at';
        const now = () => {
            const m = me(); if (!m || !here) return; if (goal) { const [x, , z] = spot(goal).at; if (Math.hypot(x - m.at[0], z - m.at[2]) > 0.1) m.yaw = Math.atan2(-(x - m.at[0]), -(z - m.at[2])); }
            const r = L.act(s, v, a, b); if (r.talk) { begin(r.talk); return; } perform(r.script, r.s);
        };
        if (!goal || look) { now(); return; }
        const to = typeof STAND[goal] === 'function' ? STAND[goal]() : STAND[goal]; paint(); go([X + to[0], Z + to[1]], now);
    }
    function begin(who) { talking = who; panel.talk(L.asks(s, who)); }
    async function say(id) {
        const who = talking; if (!who || busy) return; const r = L.ask(s, who, id); panel.talk([]); await perform(r.script, r.s);
        if (talking !== who) return; if (r.over || !here) { talking = null; panel.talk(null); paint(); } else panel.talk(L.asks(s, who));
    }
    function chosen(id, second = false) {
        if (speaking) { speaking.next = true; return; } if (busy || talking) return;
        if (second) { perhaps('Look at', id); return; }
        if (first) { if (id === first) { clear(); paint(); return; } perhaps(verb, first, id); return; }
        const v = verb ?? L.verbFor(id);
        if (v === 'Give' && !L.bag(s).includes(id)) { clear(); perform([['me', 'I would have to have it first.']], s); return; }
        if (L.twoFor(v, id, s)) { verb = v; first = id; paint(); return; }
        perhaps(v, id);
    }
    const panel = verbPanel({ verbs: L.VERBS, verb: (v) => { if (busy || talking) return; first = null; verb = verb === v ? null : v; paint(); }, item: chosen, say, over: (id, quiet) => { over = id; if (!quiet) paint(); } });
    sync();
    const near = () => { const m = me(); return !!m && Math.abs(m.at[0] - X) < 13 && Math.abs(m.at[2] - Z) < 12; };
    function leave() { epoch++; if (speaking) { speaking.next = true; speaking.el.remove(); speaking = null; } busy = null; talking = null; clear(); hot = over = null; panel.talk(null); }
    return {
        solids: () => fixed, on: () => here,
        frame(seconds, now, isle) {
            group.visible = isle; const h = isle && near();
            if (h !== here) { here = h; panel.show(here); if (!here) leave(); else { if (L.solved(s) && has('story.lost')) { s = L.fresh(); opened = false; keep(); } show([X + 0.3, Y, Z + 1.2], 23); sync(); paint(); } }
            if (!isle) return;
            was = true; place();
            for (const id of ['clerk', 'man']) {
                const f = folk[id], p = f.person; if (!p) continue; let clip = 'Idle', speed = 0;
                if (f.to) { const dx = f.to[0] - f.at[0], dz = f.to[1] - f.at[1], d = Math.hypot(dx, dz); if (d > 0.05) { speed = 1.2; const k = Math.min(1, speed * seconds / d); f.at = [f.at[0] + dx * k, f.at[1] + dz * k]; f.yaw = Math.atan2(dx, dz); clip = 'Walk'; } }
                f.sits = id === 'man' && s.man === 'bench' && clip === 'Idle';
                if (clip === 'Idle') { const m = me(), dx = m ? m.at[0] - X - f.at[0] : 0, dz = m ? m.at[2] - Z - f.at[1] : 1, to = f.sits ? SEAT[2] : id === 'man' && s.man === 'counter' ? (speaking && here ? Math.atan2(dx, dz) : Math.PI) : 0; f.yaw += Math.atan2(Math.sin(to - f.yaw), Math.cos(to - f.yaw)) * Math.min(1, seconds * 6); p.look?.(here ? Math.max(-1, Math.min(1, Math.atan2(Math.sin(Math.atan2(dx, dz) - f.yaw), Math.cos(Math.atan2(dx, dz) - f.yaw)))) : 0); }
                p.move(f.sits ? 'SitBench' : clip, { speed }); p.root.position.set(...at(f.at[0], id === 'clerk' ? 0.12 : 0.05, f.at[1])); p.root.rotation.y = south(f.yaw); p.update(seconds);
            }
            joy = Math.max(0, joy - seconds); gull.position.y = Y + 3.33 + Math.abs(Math.sin(now * 14)) * 0.12 * Math.min(1, joy * 2); gullHead.rotation.y = Math.round(Math.sin(now * 0.7) * 1.6) * 0.45; gullHead.rotation.x = joy > 0 ? -0.35 : 0;
            flashing = Math.max(0, flashing - seconds); flash.intensity = flashing > 0 ? 90 * flashing : 0;
        },
        targets: () => (here ? [...L.there(s), 'way'].map(id => ({ kind: 'story', key: 'story.' + id, id, name: id === 'way' ? 'the boat' : L.nameOf(id, s), ...spot(id) })) : []),
        point(t) { const id = t?.kind === 'story' ? t.id : null; if (id !== hot) { hot = id; paint(); } },
        click(t, second = false) {
            if (!here) return false; if (speaking) { speaking.next = true; return true; } if (busy) return true;
            if (talking) return true;
            if (t?.id === 'way') { clear(); hot = null; paint(); const m = me(), gap = Z + 22; go([X, gap], () => {}); show([X, Y - 1, gap + 1.5], 18); return !!m; }
            if (t?.kind === 'story') { chosen(t.id, second); return true; }
            if (verb) { clear(); paint(); return !!t; } return false;
        },
        key(k) { if (!here) return false; if (k === 'escape') { if (speaking) { speaking.next = true; return true; } if (talking && !busy) { say('bye'); return true; } if (verb) { clear(); paint(); return true; } return false; } return false; },
        debug: { state: () => s, set: (n) => { s = { ...L.fresh(), ...n }; keep(); sync(); }, chosen, verb: (v) => { verb = v; first = null; paint(); }, say, busy: () => !!busy, talking: () => talking, skip: () => { if (speaking) speaking.next = true; }, folk },
    };
}
