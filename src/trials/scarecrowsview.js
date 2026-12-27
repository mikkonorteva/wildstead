// The Scarecrows on the screen (their rules: scarecrows.js): a fenced field, a fan of light on the ground for what is before one's eyes.
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { stageOf, glow } from './stage.js';
import * as R from './scarecrows.js';

const EARTH = 0x7a5a3c, WOOD = 0x8a6a48, STRAW = 0xe0bd62, CORN = 0x7d9a42, COATS = [0x8f3f3a, 0x3f5f7f, 0x5d6b3a, 0x6b4a72];
function crowModel(coat) {   // on one leg, its arms out
    const k = kit(['solid']);
    k.rod([0, 0, 0], [0, 1.1, 0], 0.06, WOOD); k.box(-0.24, 0.62, -0.13, 0.24, 1.32, 0.13, coat, { bevel: 0.05 }); k.box(-0.3, 0.52, -0.16, 0.3, 0.74, 0.16, shade(coat, 0.85), { bevel: 0.05 });
    k.rod([-0.78, 1.2, 0], [0.78, 1.2, 0], 0.045, WOOD);
    for (const s of [-1, 1]) { k.rod([s * 0.2, 1.21, 0], [s * 0.66, 1.18, 0], 0.095, coat); for (let i = -1; i < 2; i++) k.rod([s * 0.64, 1.18, i * 0.05], [s * 0.88, 1.1 + i * 0.06, i * 0.08], 0.018, STRAW, { n: 4 }); }
    for (let i = 0; i < 9; i++) { const a = i * 0.7; k.rod([Math.cos(a) * 0.16, 0.56, Math.sin(a) * 0.09], [Math.cos(a) * 0.26, 0.3, Math.sin(a) * 0.16], 0.02, STRAW, { n: 4 }); }
    k.lathe([[1.34, 0.1], [1.42, 0.19], [1.58, 0.2], [1.7, 0.13]], 0xd9c08a, { n: 9, end: true }); k.lathe([[1.64, 0.36], [1.67, 0.36], [1.7, 0.19], [1.9, 0.12]], 0x4f4032, { n: 9, start: true, end: true });
    for (const x of [-0.05, 0, 0.05]) k.box(x - 0.016, 1.43, -0.2, x + 0.016, 1.45, -0.19, 0x2b2622);
    return k;
}
export function scarecrowsView(c) {
    const T = stageOf('crows', c), { FIELD: F } = R, r = rng(23);
    {   // the earth in furrows, stubble on it; corn round it on three sides; the fence, open in the south
        const k = kit(['solid']);
        for (let i = -F.x; i < F.x; i++) { k.box(i, -0.1, -F.z, i + 1, 0.04, F.z, shade(EARTH, 0.92 + (i & 1) * 0.1)); k.box(i + 0.32, 0.04, -F.z + 0.2, i + 0.68, 0.1, F.z - 0.2, shade(EARTH, 1.12)); }
        for (let n = 0; n < 130; n++) { const x = Math.floor((r() * 2 - 1) * F.x) + 0.5, z = (r() * 2 - 1) * (F.z - 0.5); k.rod([x, 0.08, z], [x + (r() - 0.5) * 0.12, 0.2 + r() * 0.14, z], 0.016, STRAW, { n: 4 }); }
        const corn = (x, z) => { const h = 1.3 + r() * 0.5; k.rod([x, 0, z], [x + (r() - 0.5) * 0.1, h, z], 0.03, CORN, { n: 5 }); for (let i = 0; i < 4; i++) { const a = r() * 6.3, y = 0.35 + i * 0.25; k.rod([x, y, z], [x + Math.cos(a) * 0.32, y + 0.12, z + Math.sin(a) * 0.32], 0.03, shade(CORN, 0.85 + r() * 0.3), { n: 3, tip: 0.004 }); } k.rod([x + 0.05, h * 0.6, z], [x + 0.09, h * 0.6 + 0.24, z + 0.03], 0.05, STRAW, { n: 6, tip: 0.02 }); };
        for (let x = -F.x - 1; x <= F.x + 1; x += 0.62) corn(x + r() * 0.2, -F.z - 1 - r() * 0.8);
        for (let z = -F.z; z < F.z - 3; z += 0.7) { corn(-F.x - 0.9 - r() * 0.7, z); corn(F.x + 0.9 + r() * 0.7, z); }
        const fence = (x0, z0, x1, z1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.8)); for (let i = 0; i <= n; i++) { const u = i / n; k.rod([x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u], [x0 + (x1 - x0) * u, 0.95, z0 + (z1 - z0) * u], 0.06, WOOD); } for (const y of [0.45, 0.8]) k.rod([x0, y, z0], [x1, y, z1], 0.035, shade(WOOD, 1.1)); T.solid(Math.min(x0, x1) - 0.1, Math.min(z0, z1) - 0.1, Math.max(x0, x1) + 0.1, Math.max(z0, z1) + 0.1, 1); };
        fence(-F.x, -F.z, F.x, -F.z); fence(-F.x, -F.z, -F.x, F.z); fence(F.x, -F.z, F.x, F.z); fence(-F.x, F.z, -1.6, F.z); fence(1.6, F.z, F.x, F.z);
        T.add(k);
    }
    const rings = R.POLES.map(([x, z]) => {   // a heap of earth and a pole in it
        const k = kit(['solid']); k.lathe([[0, 0.62], [0.12, 0.45], [0.2, 0.12]], shade(EARTH, 1.2), { n: 11, end: true }); k.rod([0, 0, 0.1], [0, 1.45, 0.1], 0.07, WOOD); k.rod([-0.45, 1.12, 0.1], [0.45, 1.12, 0.1], 0.04, WOOD); T.add(k, [x, 0, z]);
        const m = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.84, 30).rotateX(-Math.PI / 2), glow(0xffc94d)); m.position.set(...T.at(x, 0.12, z)); T.group.add(m); return m;
    });
    T.lamp([2.4, 0, F.z + 0.6]);
    { const b = T.board('PLEASE DO NOT\nTURN YOUR BACK', 1.7, 0.7); b.position.set(...T.at(-2.6, 1.05, F.z + 0.66)); T.group.add(b); const k = kit(['solid']); for (const s of [-0.7, 0.7]) k.rod([s, 0, 0], [s, 1.4, 0], 0.05, WOOD); k.box(-0.9, 0.68, 0, 0.9, 1.42, 0.05, WOOD); T.add(k, [-2.6, 0, F.z + 0.6]); T.solid(-3.5, F.z + 0.5, -1.8, F.z + 0.75, 1.4); }
    const fan = new THREE.Mesh(new THREE.RingGeometry(0.5, 11, 40, 1, Math.PI / 2 - R.SIGHT, R.SIGHT * 2).rotateX(-Math.PI / 2), glow(0xfff0a8, 0.2)); fan.renderOrder = 3; fan.visible = false; T.group.add(fan);
    const seen = new THREE.Color(0x2b2622), awake = new THREE.Color(0xff5a3c);
    const figures = R.STARTS.map((_, i) => { const g = new THREE.Group(); T.add(crowModel(COATS[i]), [0, 0, 0], g); const eyes = glow(0x2b2622); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), eyes); e.position.set(s * 0.075, 1.55, -0.185); g.add(e); } T.group.add(g); return { g, eyes, hop: i }; });
    // when all four are up there is a fifth pole by the way out: a shorter one, with a name on it
    const fifth = new THREE.Group(); { const k = kit(['solid']); k.lathe([[0, 0.5], [0.12, 0.36], [0.18, 0.1]], shade(EARTH, 1.2), { n: 11, end: true }); k.rod([0, 0, 0], [0, 1.2, 0], 0.065, WOOD); k.rod([-0.4, 0.92, 0], [0.4, 0.92, 0], 0.04, WOOD); T.add(k, [0, 0, 0], fifth); const b = T.board('YOU', 0.44, 0.2); b.position.set(0, 0.62, 0.08); fifth.add(b); fifth.position.set(...T.at(4.6, 0, F.z + 1.9)); T.group.add(fifth); }
    let crows = R.fresh(), was = false, told = false, over = T.solved(), rustled = 0;
    if (over) crows = R.POLES.map(([x, z], i) => ({ x, z, pole: i, seen: true, moved: 0 }));
    const start = () => { crows = R.fresh(); over = false; };
    return T.outside({
        frame(seconds, now, one) {
            const inside = !!one && R.inField(one.x, one.z) && one.y < 2.4;
            fan.visible = inside && !over; if (inside) { fan.position.set(...T.at(one.x, 0.14, one.z)); fan.rotation.y = one.yaw; }
            if (inside && !was) { T.view(0, 4.4, 36); if (!told && !over) { told = true; c.notice('Four scarecrows, and four poles with nobody on them. The light on the ground is what you can see. What you cannot see, comes nearer.'); } }
            was = inside;
            if (inside && !over) {
                const s = R.step(crows, one, Math.min(seconds, 0.1)); crows = s.crows; rustled -= seconds;
                if (crows.some(o => o.moved) && rustled < 0) { rustled = 0.75; c.cue('gather'); }
                if (s.rooted) { c.cue('puzzle_step'); if (!R.done(crows)) c.notice(`It has found its pole, and it stays there. ${['', 'One', 'Two', 'Three'][crows.filter(o => o.pole === null).length]} to go.`); }
                if (R.done(crows)) { over = true; T.solve('All four are on their poles, and the field is quiet. By the way out there is a fifth pole. It is a little shorter, and it has a name on it.', { coins: 50, things: { 'f.plant': 2, 'odd.coat': 1 } }, 'two house plants, a scarecrow’s coat and 50 coins'); }
                else if (s.caught) { crows = R.again(crows); was = false; c.blink(); c.cue('hedge_move'); c.carry([T.X, T.Z + R.FIELD.z + 2], 0); c.notice('A hand of straw on your shoulder, very light. You are back at the gate, and there is straw in your collar. (They stand still while you look at them. Those on a pole stay there.)'); }
            }
            figures.forEach((f, i) => {
                const o = crows[i], to = T.at(o.x, o.pole !== null ? 0.3 : 0.08, o.z), k = Math.min(1, seconds * 14);
                if (o.moved) f.hop += seconds * 9;
                f.g.position.x += (to[0] - f.g.position.x) * (f.set ? k : 1); f.g.position.z += (to[2] - f.g.position.z) * (f.set ? k : 1); f.g.position.y = to[1] + (o.moved ? Math.abs(Math.sin(f.hop)) * 0.22 : 0); f.set = true;
                if (o.moved && one) f.g.rotation.y = Math.atan2(-(one.x - o.x), -(one.z - o.z)); else if (o.pole !== null) f.g.rotation.y += (Math.PI - f.g.rotation.y) * k;
                f.g.rotation.z = o.moved ? Math.sin(f.hop) * 0.12 : 0; f.eyes.color.copy(o.moved ? awake : seen);
            });
            rings.forEach((m, i) => { m.visible = !crows.some(o => o.pole === i); });
            fifth.visible = over;
        },
        targets() {
            T.target('board', 'A board', [-2.6, 0, F.z + 0.6], 0.8, 1.5, [['Read the board', () => c.notice('“PLEASE DO NOT TURN YOUR BACK.” Underneath, smaller: “They are shy.”')], ...(over ? [['Take them all down again', () => { start(); c.notice('You look away for a moment, and they are back in the field.'); }]] : [])], 'A board by the gate. It asks something of you.');
            R.POLES.forEach(([x, z], i) => { if (!crows.some(o => o.pole === i)) T.target('pole.' + i, 'An empty pole', [x, 0, z], 0.6, 1.4, [['Look at the pole', () => c.notice('A pole in a heap of earth, with a crossbar worn smooth. Somebody used to hang here. Whoever walks over it with a wooden leg will stick.')]], 'A pole with nobody on it.'); });
            crows.forEach((o, i) => T.target('crow.' + i, 'A scarecrow', [o.x, 0, o.z], 0.45, 1.8, [['Look at it', () => c.notice(o.pole !== null ? 'It looks relieved.' : 'Straw, a coat, a hat, two buttons. It is standing quite still. Now it is.')]], o.pole !== null ? 'On its pole, where it belongs.' : 'It is standing perfectly still, for as long as I look at it.'));
            if (over) T.target('fifth', 'A fifth pole', [4.6, 0, F.z + 1.9], 0.5, 1.3, [['Look at the fifth pole', () => c.notice('It is exactly your height. The card on it says “YOU”. The ink is not quite dry.')]], 'It is exactly my height.');
        },
        debug: { crows: () => crows, set: (list) => { crows = list; }, start },
    });
}
