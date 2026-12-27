// The Dark on the screen (its rules: dark.js): a floor of slabs in the night, a lamp at either end, and eyes at the sides.
// A hole looks like any other slab until the light is on it.
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { glow } from '../trials/stage.js';
import { duoOf } from './pair.js';
import * as R from './dark.js';

export function darkView(c) {
    const FALL = ['You step on a slab that is not there. It is not far down, and somebody has put a mattress. You are back at the lamp.', 'Another one that is not there. The mattress has been turned.', 'Down you go. There is a note on the mattress: “Sleep well.”'];
    let told = false, near = false, falls = 0, mine = null;
    const back = (side) => { if (side !== D.side) { c.cue('jump_land'); return; } c.blink(); c.carry([T.X + 1.4, T.Z + R.HZ + 1.5], 0); };
    const D = duoOf('dark', c, R, { start: [-1.8, 9.4], on: {
        lamp() { c.cue('lever'); }, fell(side) { back(side); c.cue('hollow_notice'); if (side === D.side) c.notice(FALL[falls++ % FALL.length]); if (side && D.lent()) D.put(-1.6, R.HZ + 1.6); },
        caught(side) { back(side); c.cue('owl_hoot'); if (side === D.side) c.notice('Something takes you by the sleeve, quite gently, and leads you back to the lamp. It only wants to be looked at. Not in the eye.'); if (side && D.lent()) D.put(-1.6, R.HZ + 1.6); },
        across(side) { c.cue('puzzle_step'); c.notice(side === D.side ? 'You are over. There is a second lamp here, and somebody on the other side who has none. The holes have been moved about, for fairness.' : 'They are over, and there is a lamp there too. Now it is your turn to walk. The holes have been moved about, for fairness.'); },
        done() { c.cue('puzzle_step'); setTimeout(() => D.solve('Both of you are over. The lamps go down by themselves, and all the eyes along the sides close, two by two, like windows in a street.', { coins: 60, things: { 'f.lamp': 1 } }, 'a lamp for your house and 60 coins'), 900); }, again() { c.blink(); if (T.local()) c.carry([T.X + 1.4 - D.side * 2.8, T.Z + R.HZ + 1.6], 0); if (D.lent()) D.put(-1.6, R.HZ + 1.6); },
    } }), { T } = D, r = rng(29), { HX, HZ, CELL, W: NW, D: ND } = R;
    const slab = new THREE.Color(0x6f7684), warm = new THREE.Color(0xffe3a0), hole = new THREE.Color(0x07080c), col = new THREE.Color();
    {   // banks at both ends, a rim, rocks at the sides for what lives there
        const k = kit(['solid']); for (const s of [-1, 1]) k.box(-HX - 0.4, -0.3, s > 0 ? HZ : -HZ - 3, HX + 0.4, 0.12, s > 0 ? HZ + 3 : -HZ, 0x59606d, { bevel: 0.04 }); k.box(-HX, -0.6, -HZ, HX, -0.4, HZ, 0x0a0b10);
        for (const s of [-1, 1]) for (let i = 0; i < 13; i++) k.rock([s * (HX + 0.9 + r() * 0.7), 0.1, -HZ + 0.5 + i * 1.18], 0.5 + r() * 0.4, shade(0x4a4f5c, 0.85 + r() * 0.3), 50 + i + s); T.add(k); T.solid(-HX - 1.9, -HZ, -HX - 0.35, HZ, 3); T.solid(HX + 0.35, -HZ, HX + 1.9, HZ, 3);
    }
    const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(CELL - 0.07, 0.4, CELL - 0.07), new THREE.MeshLambertMaterial({ color: 0xffffff }), NW * ND), M = new THREE.Matrix4(); tiles.receiveShadow = true; tiles.frustumCulled = false; T.group.add(tiles);
    const glare = new THREE.InstancedMesh(new THREE.PlaneGeometry(CELL - 0.07, CELL - 0.07).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false }), NW * ND); glare.frustumCulled = false; T.group.add(glare);
    const shade0 = Array.from({ length: NW * ND }, () => 0.88 + r() * 0.2), lamps = R.LAMPS.map(([x, z], i) => {
        const g = new THREE.Group(), k = kit(['solid']); k.lathe([[0, 0.5], [0.12, 0.5], [0.16, 0.12], [1.0, 0.09]], 0x33353a, { n: 12 }); T.add(k, [x, 0.1, z]); const h = kit(['solid']); h.rod([0, 0, 0.32], [0, 0, -0.3], 0.27, 0xb8863a, { n: 14, tip: 0.36 }); h.rod([0, 0.05, 0.3], [0, 0.05, 0.62], 0.03, 0x33353a, { n: 6 }); T.add(h, [0, 0, 0], g);
        const eye = new THREE.Mesh(new THREE.CircleGeometry(0.33, 18), glow(0x4a4640)); eye.position.z = -0.32; eye.rotation.y = Math.PI; g.add(eye); g.position.set(...T.at(x, 1.35, z)); T.group.add(g);
        const far = 17, w = Math.tan(R.WIDE) * far, b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -w, 0, -far, w, 0, -far], 3)); const beam = new THREE.Mesh(b, glow(0xffe08a, 0.16)); beam.position.set(...T.at(x, 0.2, z)); T.group.add(beam);
        T.solid(x - 0.3, i ? z - 0.9 : z + 0.45, x + 0.3, i ? z - 0.45 : z + 0.9, 1.4); return { g, eye, beam, yaw: i ? Math.PI : 0 };
    });
    const eyes = R.HOMES.map(() => { const g = new THREE.Group(), k = kit(['solid']); k.lathe([[0, 0.34], [0.3, 0.4], [0.7, 0.3], [0.95, 0.06]], 0x14151c, { n: 10, end: true, wobble: 0.1, seed: 4 }); T.add(k, [0, 0, 0], g); const both = new THREE.Group(); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), glow(0xf4f0c4)); m.position.set(s * 0.13, 0.62, 0.27); both.add(m); const p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), glow(0x14151c)); p.position.set(s * 0.13, 0.62, 0.34); both.add(p); } g.add(both); T.group.add(g); return { g, both, blink: r() * 5 }; });
    { const b = T.board('MIND THE FLOOR', 1.8, 0.5, { size: 0.5 }); b.position.set(...T.at(3.4, 1.12, HZ + 2.56)); T.group.add(b); const k = kit(['solid']); for (const s of [-0.75, 0.75]) k.box(s - 0.05, 0, -0.05, s + 0.05, 1.35, 0.05, 0x8a6a48); k.box(-0.95, 0.84, 0, 0.95, 1.4, 0.05, 0x8a6a48); T.add(k, [3.4, 0.1, HZ + 2.5]); }
    T.lamp([-3.6, 0.1, HZ + 2.4]);
    const lampOf = (p) => (p ? R.LAMPS.findIndex(([x, z]) => Math.hypot(p.x - x, p.z - z) < R.NEAR) : -1); let sent = 0, want = null;
    const turn = (q) => { if (!q) return; want = q; };
    T.pointing({ on: () => !!T.local() && D.ready && !R.done(D.s()) && lampOf(T.local()) >= 0, hit: (o, d) => { const k = -(o[1] - 0.1) / d[1], x = o[0] + d[0] * k, z = o[2] + d[2] * k; return k > 0 && Math.abs(x) < HX + 1.6 && Math.abs(z) < HZ - 0.05 ? [x, z] : null; }, aim: turn, act: turn });
    return D.outside({
        still: () => false, floor: () => 0.12,
        chat: () => ['Shine it where I am going, please, not where I am. I know where I am.', 'They are quite friendly, I believe. I have never stayed to ask.', 'I was afraid of the dark once. We have an arrangement now.'][Math.floor(performance.now() / 4000) % 3],
        frame(seconds, now, one) {
            const s = D.s(), floor = R.floorOf(s), over = R.done(s); sent -= seconds;
            if (one && want && sent <= 0) { D.act('aim', Math.round(want[0] * 100) / 100, Math.round(want[1] * 100) / 100); sent = 0.08; want = null; }
            for (let j = 0; j < ND; j++) for (let i = 0; i < NW; i++) {
                const n = j * NW + i, [x, z] = R.midOf(i, j), on = R.lit(s, x, z, 0.03), gap = floor[j][i] && !over; M.makeTranslation(...T.at(x, on && gap ? -0.55 : -0.08, z)); tiles.setMatrixAt(n, M); tiles.setColorAt(n, col.copy(slab).multiplyScalar(shade0[n]));
                const k = on ? 1 : 0.0001; M.makeScale(k, k, k).setPosition(...T.at(x, gap ? 0.09 : 0.135, z)); glare.setMatrixAt(n, M); glare.setColorAt(n, gap ? hole : col.copy(warm).multiplyScalar(0.72 + shade0[n] * 0.12));
            }
            tiles.instanceMatrix.needsUpdate = glare.instanceMatrix.needsUpdate = true; tiles.instanceColor.needsUpdate = glare.instanceColor.needsUpdate = true;
            lamps.forEach((l, i) => { const [x, z] = R.LAMPS[i], a = s.aim[i], to = Math.atan2(-(a[0] - x), -(a[1] - z)); l.yaw += Math.atan2(Math.sin(to - l.yaw), Math.cos(to - l.yaw)) * Math.min(1, seconds * 14); l.g.rotation.y = l.beam.rotation.y = l.yaw; l.beam.visible = s.on[i] && !over; l.eye.material.color.set(s.on[i] ? 0xfff1c0 : 0x4a4640); });
            eyes.forEach((e, i) => { const [x, z] = s.eyes[i], to = T.at(x, 0.05, z); e.g.position.x += (to[0] - e.g.position.x) * Math.min(1, seconds * 8); e.g.position.z += (to[2] - e.g.position.z) * Math.min(1, seconds * 8); e.g.position.y = to[1]; const p = one ? [one.x, one.z] : [0, 0]; e.g.rotation.y = Math.atan2(p[0] - x, p[1] - z); e.both.visible = !over && !R.lit(s, x, z) && (now + e.blink) % 4 > 0.15; });
            const in_ = !!one && Math.abs(one.x) < HX + 1.5 && Math.abs(one.z) < HZ + 3; if (in_ && !near) { T.view(0, 2.6, innerWidth < innerHeight ? 50 : 38, { up: 0.9, back: 0.44 }); if (!told && !over) { told = true; c.notice('Some of the slabs are not there, and only the light of the lamp shows which. Whoever stands at the lamp turns it: point where it is to shine. The other walks. Do not both walk.'); } } near = in_;
            if (one && lampOf(one) >= 0 && D.ready && !over) { const a = s.aim[lampOf(one)]; c.me().yaw = Math.atan2(-(a[0] - one.x), -(a[1] - one.z)); }
        },
        targets(one) {
            const over = R.done(D.s()); T.target('board', 'A board', [3.4, 0, HZ + 2.5], 0.7, 1.4, [['Read the board', () => c.notice('“MIND THE FLOOR. Where there is one.”')], ...(over ? [['Once more', () => D.again()]] : [])], 'It is about the floor.');
            R.LAMPS.forEach(([x, z], i) => { if (lampOf(one) !== i) T.target('lamp' + i, 'A great lamp', [x, 0, z], 0.55, 1.7, [['Stand at the lamp', () => c.along([[T.X + x, T.Z + z]])]], 'A lamp on a post, with a handle worn bright. It shines where it is pointed.'); });
            D.s().eyes.forEach(([x, z], i) => T.target('eyes' + i, 'Somebody', [x, 0, z], 0.4, 1, [['Look at them', () => c.notice('Two eyes. They look at the floor, politely, as soon as you look at them.')]], 'Somebody. I would not like to say more than that.'));
        },
    });
}
