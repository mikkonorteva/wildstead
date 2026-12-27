// The Piano on the screen (its rules: piano.js): a walled garden with hedges, flowerpots, a piano, and a stage at the end of it.
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { duoOf } from './pair.js';
import * as R from './piano.js';

const TUNE = [262, 330, 392, 330, 349, 440, 523, 440, 392, 330, 294, 330, 262, 294, 247, 262];
function piano() {   // lengthwise along z, its keys to the west
    const k = kit(['solid']), W = 0x5b2f22, D = shade(W, 0.75), L = 0.95;
    k.box(-0.12, 0.16, -L, 0.34, 1.2, L, W, { bevel: 0.03 }); k.box(-0.18, 1.2, -L - 0.04, 0.38, 1.27, L + 0.04, D, { bevel: 0.02 }); k.box(-0.46, 0.62, -L, -0.1, 0.7, L, D, { bevel: 0.02 }); for (const z of [-L, L - 0.09]) { k.box(-0.46, 0.7, z, -0.1, 0.84, z + 0.09, W, { bevel: 0.02 }); k.rod([-0.38, 0.62, z + 0.045], [-0.38, 0.08, z + 0.045], 0.045, D, { n: 7 }); k.box(-0.44, 0.02, z, 0.34, 0.16, z + 0.09, D); }
    k.box(-0.43, 0.7, -L + 0.1, -0.13, 0.735, L - 0.1, 0xf6efdc); for (let i = 0; i < 25; i++) if (![2, 6].includes(i % 7)) k.box(-0.3, 0.735, -L + 0.16 + i * 0.066, -0.13, 0.765, -L + 0.195 + i * 0.066, 0x1d1a1a, { bevel: 0 });
    k.box(-0.13, 0.86, -0.34, -0.11, 1.12, 0.34, 0xf3e6c4); k.box(-0.135, 0.9, -0.3, -0.13, 1.08, -0.03, 0xfffdf4); k.box(-0.135, 0.9, 0.03, -0.13, 1.08, 0.3, 0xfffdf4); for (const z of [-0.72, 0.72]) { k.rod([-0.12, 1, z], [-0.24, 1.0, z], 0.015, 0xd9a441, { n: 5 }); k.rod([-0.24, 1, z], [-0.24, 1.16, z], 0.025, 0xf6efdc, { n: 6 }); }
    for (const z of [-L, L]) k.rod([-0.06, 0.55, z * 1.05], [0.26, 0.55, z * 1.05], 0.03, 0xd9a441, { n: 6 }); return k;
}
export function pianoView(c) {
    let tremble = 0, landed = 0; const shards = [], quiet = (text) => c.notice(text);
    const D = duoOf('piano', c, R, { start: [0.6, 9.2], on: {
        up() { c.cue('log_cut'); if (!told) { told = true; quiet('It is up. It goes where the two of you go, and neither of you can go far without the other. One of you is walking backwards.'); } },
        hold(side) { c.cue('pick_stone'); if (side === D.side && !R.carried(D.s())) quiet('You have one end. It does not move. It is waiting for somebody at the other.'); }, down() { c.cue('jump_land'); }, far(side) { if (side === D.side) quiet('Go up to one end of it first.'); }, slip() { c.cue('jump_land'); chord(); quiet('It slips, and comes down on all its keys at once.'); },
        note(n) { bell(TUNE[n % TUNE.length]); }, pot(i, n) { c.cue('block_glass'); tremble = 1; chord(); burst(i); quiet(n === 1 ? 'A flowerpot. Somewhere a curtain moves.' : n === R.MOST - 1 ? 'Another flowerpot. One more, says somebody behind the curtain, quite calmly, and you may begin again.' : `Another flowerpot. That makes ${n}.`); },
        back() { c.blink(); c.cue('hedge_move'); mine = null; quiet('Enough. When you look up, the piano is by the gate, there is a new flowerpot everywhere, and nobody is about.'); if (one0()) c.carry([D.T.X - 4.6 + D.side * 3.2, D.T.Z + 9], 0); },
        done(n) { landed = 1; c.cue('puzzle_step'); setTimeout(() => D.solve(`It is on the stage. Neither of you can play. After a while it plays by itself, a duet, and leaves out ${n ? `${n === 1 ? 'one note, for the flowerpot' : n + ' notes, one for each flowerpot'}` : 'nothing'}.`, { coins: 60, things: { 'f.plant': 1 } }, 'a house plant and 60 coins'), 1500); }, again() { landed = 0; for (const o of shards.splice(0)) T.group.remove(o); },
    } }), { T } = D, r = rng(17); let told = false, near = false, mine = null, solid = null;
    const one0 = () => T.local(), at0 = () => T.at(D.s().at[0], 1, D.s().at[1]), bell = (hz, loud = 0.5) => c.bell(hz, at0(), loud), chord = () => [131, 139, 156, 185].forEach(h => bell(h, 0.6));
    const { x: FX, z: FZ } = R.FIELD;
    {   // a lawn in two greens, hedges round it and in it, a gate to the south, a path worn from gap to gap
        const k = kit(['solid']); for (let j = 0; j < 10; j++) k.box(-FX, -0.2, -FZ + j * 2, FX, 0.03, -FZ + j * 2 + 2, j % 2 ? 0x88b65a : 0x7dab51);
        const hedge = ([x0, z0, x1, z1], high = 1.25) => { const long = Math.max(x1 - x0, z1 - z0), n = Math.max(1, Math.round(long / 0.8)), along = x1 - x0 > z1 - z0; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, q = 0.93 + r() * 0.16, y = high * (0.97 + r() * 0.07); if (along) k.box(x0 + (x1 - x0) * a, 0, z0, x0 + (x1 - x0) * b, y, z1, shade(0x4f7f43, q), { bevel: 0.06 }); else k.box(x0, 0, z0 + (z1 - z0) * a, x1, y, z0 + (z1 - z0) * b, shade(0x4f7f43, q), { bevel: 0.06 }); } T.solid(x0, z0, x1, z1, 2.5); };
        for (const h of R.HEDGES) hedge(h, 1.05); hedge([-FX - 0.5, -FZ - 0.5, FX + 0.5, -FZ], 1.5); hedge([-FX - 0.5, -FZ, -FX, FZ], 1.2); hedge([FX, -FZ, FX + 0.5, FZ], 1.2); hedge([1.4, FZ, FX + 0.5, FZ + 0.5], 0.9); hedge([-FX - 0.5, FZ, -1.4, FZ + 0.5], 0.9);
        const [a, b, e, f] = R.STAGE; k.box(a, 0, b, e, 0.12, f, 0xa9794c, { bevel: 0.02 }); for (let i = 1; i < 9; i++) k.box(a, 0.115, b + (f - b) * i / 9 - 0.012, e, 0.127, b + (f - b) * i / 9 + 0.012, 0x7d5635, { bevel: 0 });
        for (const x of [a - 0.25, e + 0.15]) k.box(x, 0, b, x + 0.12, 2.5, b + 0.12, 0x7d5635); k.box(a - 0.3, 2.4, b - 0.02, e + 0.3, 2.62, b + 0.16, 0xd9a441, { bevel: 0.03 }); for (let i = 0; i < 9; i++) k.box(a - 0.2 + i * 0.42, 0.1, b - 0.06, a + 0.24 + i * 0.42, 2.45, b + 0.03 + (i % 2) * 0.05, shade(0xa8322f, i % 2 ? 1 : 0.86), { bevel: 0.03 }); for (let i = 0; i < 5; i++) { k.lathe([[0.1, 0.09], [0.24, 0.12]], 0x33353a, { n: 8, x: a + 0.35 + i * 0.68, z: f - 0.12, end: 0xffe9a8 }); }
        T.add(k);
    }
    const potKit = (i) => { const k = kit(['solid']); k.lathe([[0, 0.13], [0.26, 0.2], [0.3, 0.22], [0.36, 0.22]], 0xc2683f, { n: 10, end: 0x4a3626 }); const c0 = [0xe8574a, 0xf2c14e, 0xe98bb0, 0xf6efdc][i % 4]; for (let q = 0; q < 6; q++) { const a = q * 1.05 + i, d = q ? 0.11 : 0; k.rod([0, 0.34, 0], [Math.cos(a) * d, 0.56 + (q % 3) * 0.06, Math.sin(a) * d], 0.012, 0x4f7f43, { n: 4 }); k.lump([Math.cos(a) * d, 0.6 + (q % 3) * 0.06, Math.sin(a) * d], 0.07, 0.05, c0, q + i, { sides: 6 }); } return k; };
    const pots = R.POTS.map(([x, z], i) => T.add(potKit(i), [x, 0.02, z])), box = new THREE.Group(); T.add(piano(), [0, 0, 0], box); T.group.add(box);
    { const b = T.board('PLEASE PLAY\nTOGETHER', 1.7, 0.72, { size: 0.42 }); b.position.set(...T.at(-2.6, 1.12, FZ + 0.96)); T.group.add(b); const k = kit(['solid']); for (const s of [-0.7, 0.7]) k.box(s - 0.05, 0, -0.05, s + 0.05, 1.45, 0.05, 0x8a6a48); k.box(-0.92, 0.72, 0, 0.92, 1.5, 0.05, 0x8a6a48); T.add(k, [-2.6, 0, FZ + 0.9]); }
    T.lamp([2.2, 0, FZ + 0.9]);
    function burst(i) { const [x, z] = R.POTS[i], k = kit(['solid']); for (let q = 0; q < 7; q++) { const a = r() * 6, d = 0.1 + r() * 0.35; k.box(Math.cos(a) * d - 0.05, 0, Math.sin(a) * d - 0.05, Math.cos(a) * d + 0.05, 0.05, Math.sin(a) * d + 0.05, q % 2 ? 0xc2683f : 0x4a3626); } shards.push(T.add(k, [x, 0.03, z])); }
    const rest = () => { const s = D.s(), u = [Math.sin(s.a), -Math.cos(s.a)], v = [u[1], -u[0]], p = (a, b) => [T.X + s.at[0] + u[0] * a + v[0] * b, T.Z + s.at[1] + u[1] * a + v[1] * b], o = [p(-0.95, -0.4), p(0.95, -0.4), p(0.95, 0.4), p(-0.95, 0.4)], xs = o.map(q => q[0]), zs = o.map(q => q[1]); return { outline: o, base: T.Y - 1, top: T.Y + 1.3, box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] }; };
    const still = (on) => { if (solid && (!on || solid.key !== String(D.s().at) + D.s().a)) { c.take(solid.s); solid = null; } if (on && !solid) { solid = { s: rest(), key: String(D.s().at) + D.s().a }; c.put(solid.s); } };
    const holds = () => D.s().held[D.side] !== null;
    return D.outside({
        // where one can go while one carries (main.js, each step)
        keep(from, to, seconds) { if (!D.ready || !holds()) return to; const p = R.tether(D.s(), D.side, [from[0] - T.X, from[2] - T.Z], [to[0] - T.X, to[2] - T.Z], D.other(), seconds); return [p[0] + T.X, to[1], p[1] + T.Z]; },
        still: () => holds(),
        chat: () => ['I used to know this piece. It was heavier.', 'After you. No, after you. That is rather how it works.', 'I am told I have perfect pitch. It was not said kindly.'][Math.floor(performance.now() / 4000) % 3],
        frame(seconds, now, one) {
            const s = D.s(), up = R.carried(s), k = Math.min(1, seconds * (D.side ? 9 : 22)), to = T.at(s.at[0], s.over ? 0.13 : up ? 0.2 + Math.sin(now * 9) * 0.012 : 0.02, s.at[1]); tremble = Math.max(0, tremble - seconds * 2);
            box.position.x += (to[0] - box.position.x) * k; box.position.y += (to[1] - box.position.y) * Math.min(1, seconds * 8); box.position.z += (to[2] - box.position.z) * k; if (Math.hypot(box.position.x - to[0], box.position.z - to[2]) > 4) box.position.set(...to);
            const want = -s.a; box.rotation.y += Math.atan2(Math.sin(want - box.rotation.y), Math.cos(want - box.rotation.y)) * k; box.rotation.z = Math.sin(now * 40) * 0.05 * tremble;
            pots.forEach((p, i) => { p.visible = !s.broken.includes(i); }); if (!s.broken.length && shards.length) for (const o of shards.splice(0)) T.group.remove(o);
            const in_ = !!one && Math.abs(one.x) < FX + 1 && Math.abs(one.z) < FZ + 1.5; if (in_ && !near) T.view(0, 3.4, innerWidth < innerHeight ? 50 : 36, { up: 0.86, back: 0.5 }); near = in_;
            still(!!one && !up);
            if (one && holds() && one0()) { const m = c.me(), o = R.endOf(s, s.held[D.side]); if (up) m.yaw = Math.atan2(-(s.at[0] - one.x), -(s.at[1] - one.z)); else m.yaw = Math.atan2(-(s.at[0] - o[0]), -(s.at[1] - o[1])); }
            if (s.over && landed && one) { landed += seconds; if (landed < 9 && Math.floor(landed * 3) !== Math.floor((landed - seconds) * 3)) { const i = Math.floor(landed * 3); bell(TUNE[i % 16], 0.6); if (i % 2) bell(TUNE[(i + 2) % 16] / 2, 0.45); } }
        },
        targets() {
            const s = D.s(); T.target('board', 'A board', [-2.6, 0, FZ + 0.9], 0.7, 1.5, [['Read the board', () => c.notice(`“PLEASE PLAY TOGETHER.” Underneath: “The stage is at the far end. ${R.MOST} flowerpots is the most we can overlook.”`)], ...(s.over ? [['Take it back to the gate', () => D.again()]] : [])], 'It is about the piano. It says please.');
            if (s.over) { T.target('piano', 'The piano', [s.at[0], 0, s.at[1]], 0.9, 1.2, [['Look at it', () => c.notice('It is in tune with itself, and with nobody else.')]], 'It looks smaller, up there.'); return; }
            if (holds()) T.target('piano', 'The piano', [s.at[0], 0, s.at[1]], 0.9, 1.2, [['Put it down', () => D.act('hold')]], 'It is as heavy as it looks. It looks heavier from this end.');
            else [0, 1].forEach(e => { if (s.held[1 - D.side] !== e) { const [x, z] = R.endOf(s, e); T.target('end' + e, 'One end of the piano', [s.at[0] + (x - s.at[0]) * 0.62, 0, s.at[1] + (z - s.at[1]) * 0.62], 0.55, 1.2, [['Take hold of it', () => { if (!D.ready) c.notice('One end comes up, and the other does not. It takes two.'); else D.act('hold'); }]], 'One end of a piano. The other end is over there.'); } });
        },
    });
}
