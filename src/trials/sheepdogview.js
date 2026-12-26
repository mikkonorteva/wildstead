// The Sheepdog on the screen (its rules: sheepdog.js): a fenced field, a pen with a gate, and seven of them.
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { stageOf, glow } from './stage.js';
import * as R from './sheepdog.js';

const WOOD = 0x9a7a52, WOOL = 0xf1ead9, FACE = 0x3a3230;
function sheepModel(odd) {   // it looks north
    const k = kit(['solid']);
    k.at({ y: 0.66, pitch: Math.PI / 2 }, () => k.lathe([[-0.62, 0.16], [-0.46, 0.36], [-0.1, 0.45], [0.3, 0.43], [0.52, 0.32], [0.62, 0.14]], WOOL, { n: 9, start: true, end: true, wobble: 0.09, seed: odd ? 5 : 3 }));
    for (const x of [-0.2, 0.2]) for (const z of [-0.32, 0.34]) k.rod([x, 0.45, z], [x, 0, z], 0.055, FACE, { n: 5 });
    k.box(-0.13, 0.7, -0.98, 0.13, 0.98, -0.56, FACE, { bevel: 0.05 }); k.box(-0.18, 0.94, -0.78, 0.18, 1.08, -0.5, WOOL, { bevel: 0.05 });
    for (const s of [-1, 1]) k.box(s * 0.12, 0.86, -0.7, s * 0.3, 0.93, -0.6, FACE, { bevel: 0.02 });
    if (odd) for (let i = 0; i < 5; i++) k.lathe([[1.07 - Math.abs(i - 2) * 0.012, 0.075], [1.11 - Math.abs(i - 2) * 0.012, 0.06]], 0xb03a2e, { n: 9, z: -0.36 + i * 0.18, end: true });
    return k;
}
export function sheepdogView(c) {
    const T = stageOf('sheep', c), F = R.FIELD, P = R.PEN, r = rng(41);
    {
        const k = kit(['solid']);
        const fence = (x0, z0, x1, z1, high = 1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.9)); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; k.box(x - 0.07, 0, z - 0.07, x + 0.07, high + 0.06, z + 0.07, WOOD); } for (const y of [high * 0.42, high * 0.82]) k.rod([x0, y, z0], [x1, y, z1], 0.045, shade(WOOD, 0.92 + r() * 0.2), { n: 5 }); T.solid(Math.min(x0, x1) - 0.1, Math.min(z0, z1) - 0.1, Math.max(x0, x1) + 0.1, Math.max(z0, z1) + 0.1, high); };
        fence(-F.x, -F.z, F.x, -F.z); fence(-F.x, -F.z, -F.x, F.z); fence(F.x, -F.z, F.x, F.z); fence(-F.x, F.z, -1.5, F.z); fence(1.5, F.z, F.x, F.z);
        fence(P.x0, P.z0, P.x0, P.z1, 1.15); fence(P.x1, P.z0, P.x1, P.z1, 1.15); fence(P.x0, P.z0, P.x1, P.z0, 1.15); fence(P.x0, P.z1, -R.GATE, P.z1, 1.15); fence(R.GATE, P.z1, P.x1, P.z1, 1.15);
        k.box(P.x0 + 0.1, 0.01, P.z0 + 0.1, P.x1 - 0.1, 0.05, P.z1 - 0.1, 0xcdb27a); for (let i = 0; i < 90; i++) { const x = P.x0 + 0.4 + r() * 7.6, z = P.z0 + 0.3 + r() * 5, a = r() * 3; k.rod([x, 0.06, z], [x + Math.cos(a) * 0.4, 0.08, z + Math.sin(a) * 0.4], 0.02, shade(0xe0bd62, 0.85 + r() * 0.3), { n: 4 }); }
        k.box(-3.4, 0, P.z0 + 0.35, -1.2, 0.42, P.z0 + 0.85, shade(WOOD, 0.8)); k.box(-3.3, 0.34, P.z0 + 0.43, -1.3, 0.37, P.z0 + 0.77, 0x6fa3b5);
        T.add(k);
    }
    { const b = T.board('SIX SHEEP\nIN BY EVENING, PLEASE', 1.9, 0.72, { size: 0.4 }); b.position.set(...T.at(-2.9, 1.1, F.z + 0.66)); T.group.add(b); const k = kit(['solid']); for (const s of [-0.8, 0.8]) k.box(s - 0.05, 0, -0.05, s + 0.05, 1.45, 0.05, WOOD); k.box(-1, 0.72, 0, 1, 1.48, 0.05, WOOD); T.add(k, [-2.9, 0, F.z + 0.6]); T.solid(-3.9, F.z + 0.5, -1.9, F.z + 0.75, 1.4); }
    T.lamp([2.4, 0, F.z + 0.6]);
    const leaves = [-1, 1].map(s => { const g = new THREE.Group(), k = kit(['solid']); for (const y of [0.3, 0.65, 1]) k.box(0, y - 0.05, -0.03, R.GATE - 0.05, y + 0.05, 0.03, shade(WOOD, 1.2)); k.rod([0.1, 0.3, 0], [R.GATE - 0.15, 1, 0], 0.035, shade(WOOD, 1.1), { n: 4 }); T.add(k, [0, 0, 0], g); g.position.set(...T.at(s * R.GATE, 0, P.z1)); T.group.add(g); return { g, s, a: 0 }; });
    const figures = R.fresh().map((s) => { const g = new THREE.Group(); T.add(sheepModel(s.odd), [0, 0, 0], g); if (s.odd) for (const x of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), glow(0xfff6d8)); e.position.set(x * 0.075, 0.88, -0.985); g.add(e); } T.group.add(g); return { g, hop: s.t }; });
    let flock = R.fresh(), over = T.solved(), was = false, told = false, bark = false, away = 0, bleat = 3;
    const settle = () => { flock = R.fresh().map((s, i) => (s.odd ? s : { ...s, x: -2.6 + (i % 3) * 2.4, z: -9.6 + Math.floor(i / 3) * 1.8 })); away = 99; }; if (over) settle();
    const again = () => { flock = R.fresh(); over = false; away = 0; };
    const bar = T.bar(), woof = () => { bark = true; c.cue('dog_bark'); }; bar.set([{ text: 'Bark', click: woof }]);
    const whole = () => T.view(0, 0.4, innerWidth < innerHeight ? 50 : 39), N = ['None', 'One', 'Two', 'Three', 'Four', 'Five'];
    function close() {
        if (over) return; const n = R.inside(flock);
        if (n.sheep < R.SHEEP) { c.cue('ui_denied'); c.notice(`${N[n.sheep]} of the six ${n.sheep === 1 ? 'is' : 'are'} in the pen${n.odd ? ', and one that is not of the six' : ''}. It is too early for the gate.`); return; }
        c.cue('door');
        if (n.odd) { flock = R.fresh(); was = false; c.blink(); c.carry([T.X, T.Z + 8], 0); c.notice('Seven. You close the gate and go to bed. In the morning it is open, they are all over the field, and one of them looks as if it had eaten. (Six, the board says. One of them is not like the others.)'); return; }
        over = true; away = 0.01; T.solve('Six. You close the gate. The seventh looks at you for some time. Then it gets up on its hind legs, does up its top button, and walks home.', { coins: 50, things: { 'f.rug': 1 } }, 'a rug, very soft, and 50 coins');
    }
    return T.outside({
        frame(seconds, now, one) {
            const inside = !!one && Math.abs(one.x) < F.x + 0.6 && Math.abs(one.z) < F.z + 0.6; bar.show(inside && !over);
            if (inside && !was) { whole(); if (!told && !over) { told = true; c.notice('They look up. They keep together, and they keep away from you: go round behind them, and they go where you want them. The pen is at the far end.'); } }
            was = inside;
            if (one && !over) {
                for (let t = Math.min(seconds, 0.15); t > 1e-4; t -= 0.034) { flock = R.step(flock, inside ? one : null, Math.min(t, 0.034), bark); bark = false; }
                bleat -= seconds; if (inside && bleat < 0 && flock.some(s => s.afraid > 0.5)) { bleat = 2.5 + r() * 3; c.cue('gather'); }
            } else if (one && over) for (let i = 0; i < flock.length; i++) { const s = flock[i]; if (!s.odd) { s.t += seconds; s.yaw += Math.sin(s.t * 0.4 + i) * seconds * 0.25; } }
            if (away && away < 60) away += seconds;
            for (const l of leaves) { const to = over ? 0 : 1; l.a += (to - l.a) * Math.min(1, seconds * 5); l.g.rotation.y = (l.s < 0 ? 0 : Math.PI) + l.s * -l.a * 1.75; }
            figures.forEach((f, i) => {
                const s = flock[i], v = Math.hypot(s.vx, s.vz); f.hop += v * seconds * 4.2; let x = s.x, z = s.z, y = 0, pitch = 0, yaw = s.yaw;
                if (s.odd && away) {   // home, on two legs, over the fence as if there were none
                    const up = Math.min(1, Math.max(0, away - 1.5) / 1.2), gone = Math.max(0, away - 3.4) * 1.5; pitch = up * 1.35; x = s.x + gone * 0.85; z = s.z - gone * 0.5; y = up * 0.55 + (gone ? Math.abs(Math.sin(gone * 3.4)) * 0.07 : 0); if (gone) yaw = Math.atan2(-0.85, 0.5); f.g.visible = away < 16;
                } else f.g.visible = true;
                f.g.position.set(...T.at(x, y + Math.abs(Math.sin(f.hop)) * Math.min(0.12, v * 0.05), z)); f.g.rotation.set(pitch, yaw, Math.sin(f.hop) * Math.min(0.06, v * 0.03), 'YXZ');
            });
        },
        targets(one) {
            T.target('board', 'A board', [-2.9, 0, F.z + 0.6], 0.8, 1.5, [['Read the board', () => c.notice('“SIX SHEEP. IN BY EVENING, PLEASE.” Somebody has counted them again underneath, in pencil, and has got seven, and has crossed it out.')], ...(over ? [['Let them out again', () => { again(); c.notice('Out they go. All of them. All seven of them.'); }]] : [])], 'A board by the way in, with a number on it.');
            if (!over) T.target('gate', 'The gate of the pen', [R.GATE + 0.5, 0, P.z1 + 0.3], 0.7, 1.2, [['Close the gate', close]], 'The gate of the pen, open. It closes from out here.');
            flock.forEach((s, i) => { if (!(s.odd && away)) T.target('sheep.' + i, 'A sheep', [s.x, 0, s.z], 0.5, 1.1, over ? [['Look at it', () => c.notice('It is chewing. It seems to be thinking of nothing at all, with great success.')]] : [['Bark at it', woof]], s.odd ? 'It is looking at me. The others look at the grass. It has buttons down its back.' : 'A sheep. Wool, four legs, no opinions.'); });
        },
        debug: { flock: () => flock, set: (f) => { flock = f; }, close, woof, over: () => over, again },
    });
}
