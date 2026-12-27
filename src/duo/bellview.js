// The Big Bell on the screen (its rules: bell.js): a wooden tower with a bell far too large for it, and two ropes.
import * as THREE from 'three';
import { kit, shade } from '../models/kit.js';
import { glow } from '../trials/stage.js';
import { duoOf } from './pair.js';
import * as R from './bell.js';

export function bellView(c) {
    let near = false, told = false, ph = 0, shake = 0, answer = 0; const tug = [0, 0];
    const D = duoOf('bell', c, R, { start: [1, 5.5], on: {
        pull(rope, high) { tug[rope] = 1; c.cue('fish_cast'); c.bell(rope ? 98 : 110, T.at(0, 5, 0), 0.25 + high * 0.75); shake = high; },
        wrong(rope, how) { tug[rope] = 0.5; c.cue('empty_click'); if (rope === R.ropeOf(T.local())) c.notice(how === 'late' ? 'Too late: the rope is on its way down already.' : 'Too soon: the rope is still on its way up.'); },
        done() { shake = 1.6; answer = 5; for (const h of [55, 82.5, 110, 165]) c.bell(h, T.at(0, 5, 0), 1); setTimeout(() => { c.bell(73, null, 0.35); D.solve('It has gone right round, and everybody within ten miles knows it. The two of you listen to it for a long time. Then, very far out to sea, something rings back. It is a little lower.', { coins: 60, things: { 'f.clock': 1 } }, 'a clock and 60 coins'); }, 4200); }, again() { answer = 0; },
    } }), { T } = D, WOOD = 0x8a6544, BRASS = 0xc9983e;
    {   // the tower: four legs, braces, a little roof; a round of slabs to stand on
        const k = kit(['solid']); k.lathe([[-0.2, 4.6], [0.08, 4.6]], 0x9a9488, { n: 26, end: 0xaaa497 }); k.lathe([[0.08, 3.2], [0.1, 3.2]], 0x8e887c, { n: 26, end: 0xb4ae9f });
        for (const x of [-1, 1]) for (const z of [-1, 1]) { k.rod([x * 1.9, 0, z * 1.5 - 0.6], [x * 1.35, 5.4, z * 0.9 - 0.6], 0.14, WOOD, { n: 8 }); k.box(x * 1.9 - 0.25, 0, z * 1.5 - 0.85, x * 1.9 + 0.25, 0.25, z * 1.5 - 0.35, 0x7d776b, { bevel: 0.04 }); T.solid(x * 1.9 - 0.25, z * 1.5 - 0.85, x * 1.9 + 0.25, z * 1.5 - 0.35, 3); }
        for (const z of [-2.0, 0.8]) { const a = z < 0 ? -1.7 : 0.45; k.rod([-1.62, 2.7, a], [1.62, 2.7, a], 0.07, shade(WOOD, 0.9), { n: 6 }); k.rod([-1.38, 5.2, z < 0 ? -1.5 : 0.3], [1.38, 5.2, z < 0 ? -1.5 : 0.3], 0.1, WOOD, { n: 6 }); } for (const x of [-1.4, 1.4]) k.box(x - 0.1, 5.2, -1.7, x + 0.1, 5.4, 0.5, WOOD, { bevel: 0.02 });
        k.lathe([[5.5, 2.5], [6.6, 0.12], [7.0, 0.05]], 0x4f7a78, { n: 4, z: -0.6, start: true, end: true }); T.add(k);
    }
    const bell = new THREE.Group(); { const k = kit(['solid']); k.rod([-1.4, 0, 0], [1.4, 0, 0], 0.09, 0x4a3c30, { n: 8 }); k.lathe([[-2.0, 1.12], [-1.9, 1.16], [-1.72, 0.98], [-1.1, 0.72], [-0.5, 0.6], [-0.28, 0.42], [-0.16, 0.1]], BRASS, { n: 24, end: true }); k.lathe([[-1.98, 1.02], [-0.4, 0.5]], 0x4a3418, { n: 24 }); k.lathe([[-1.5, 0.88], [-1.42, 0.86]], shade(BRASS, 0.75), { n: 24 }); k.rod([0, -0.4, 0], [0, -1.95, 0], 0.05, 0x3a3026, { n: 6 }); k.lump([0, -2.0, 0], 0.16, 0.16, 0x3a3026, 2, { sides: 9 }); T.add(k, [0, 0, 0], bell); bell.position.set(...T.at(0, 5.1, -0.6)); T.group.add(bell); }
    const ropes = R.ROPES.map(([x, z], i) => { const g = new THREE.Group(), k = kit(['solid']); k.rod([0, 0, 0], [0, 4.4, 0], 0.03, 0xd8c79a, { n: 6 }); k.rod([0, -0.35, 0], [0, 0.4, 0], 0.075, i ? 0xc2504a : 0x3f7f98, { n: 9 }); for (let q = 0; q < 3; q++) k.rod([0, -0.22 + q * 0.22, 0], [0, -0.16 + q * 0.22, 0], 0.08, 0xf6efdc, { n: 9 }); T.add(k, [0, 0, 0], g); g.position.set(...T.at(x, 1.6, z)); T.group.add(g); const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.78, 36).rotateX(-Math.PI / 2), glow(0xffd36a, 0.9)); ring.position.set(...T.at(x, 0.13, z)); T.group.add(ring); const k2 = kit(['solid']); k2.rod([x, 5.3, z], [x * 0.6, 5.3, -0.6], 0.06, WOOD, { n: 6 }); T.add(k2); return { g, ring }; });
    { const b = T.board('IN TURN, PLEASE', 1.9, 0.5, { size: 0.5 }); b.position.set(...T.at(-4.4, 1.12, 4.66)); T.group.add(b); const k = kit(['solid']); for (const s of [-0.8, 0.8]) k.box(s - 0.05, 0, -0.05, s + 0.05, 1.4, 0.05, 0x8a6a48); k.box(-1, 0.84, 0, 1, 1.4, 0.05, 0x8a6a48); T.add(k, [-4.4, 0, 4.6]); T.solid(-5.3, 4.5, -3.5, 4.7, 1.4); }
    T.lamp([4.4, 0, 4.4]);
    const mine = () => (T.local() && D.ready && !D.s().over ? R.ropeOf(T.local()) : null), pull = () => { if (mine() !== null) { tug[mine()] = Math.max(tug[mine()], 0.7); D.act('pull', ph); } };
    const bar = T.bar(); bar.set([{ text: 'Pull', go: true, click: pull }]);
    addEventListener('keydown', (e) => { if (e.key === ' ' && !e.repeat && mine() !== null && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName ?? '')) { e.preventDefault(); pull(); } }, true);
    return D.outside({
        still: () => mine() !== null,
        chat: () => ['You, me, you, me. I have it written down.', 'If it goes right round we are to let go. I have never seen what happens to people who do not.', 'It is not a loud bell. It is a large quiet one.'][Math.floor(performance.now() / 4000) % 3],
        frame(seconds, now, one) {
            const s = D.s(); if (D.ready && !s.over) { ph += seconds / R.beat(s); const off = s.ph - ph; ph = Math.abs(off) > 0.4 ? s.ph : ph + off * Math.min(1, seconds * (D.side ? 3 : 30)); }
            const high = s.over ? Math.max(0, answer / 5) : s.high, swing = Math.cos(ph * Math.PI * 2) * (0.1 + high * 1.25); if (s.over) { ph += seconds / 1.9; answer = Math.max(0, answer - seconds * 0.7); } shake = Math.max(0, shake - seconds * 1.5);
            bell.rotation.x = swing; bell.position.x = T.X + Math.sin(now * 60) * 0.012 * shake;
            ropes.forEach((o, i) => { tug[i] = Math.max(0, tug[i] - seconds * 2.4); const lift = Math.cos((ph - i / 2) * Math.PI * 2), [off] = R.offOf(ph, i), good = D.ready && !s.over && Math.abs(off) < R.WINDOW; o.g.position.y = T.Y + 1.45 + lift * (0.16 + high * 0.42) - tug[i] * 0.55; o.ring.visible = D.ready && !s.over; o.ring.material.color.set(good ? 0x8dff7a : 0xffd36a); o.ring.material.opacity = good ? 1 : 0.35; o.ring.scale.setScalar(good ? 1.12 : 1 + Math.min(0.5, Math.abs(off)) * 1.3); });
            const in_ = !!one && Math.hypot(one.x, one.z) < 7; if (in_ && !near) { T.view(0, -0.6, innerWidth < innerHeight ? 34 : 21, { up: 0.5, back: 0.88 }); if (!told && !s.over) { told = true; c.notice('A rope each. It can only be pulled when it is right up: then the ring round it turns green. First the one, then the other. Press Pull, or the space bar.'); } } near = in_; bar.show(mine() !== null);
            if (one && mine() !== null && !c.me().goal) { const [x, z] = R.ROPES[mine()]; if (Math.hypot(one.x - x, one.z - z) > 0.2) c.me().yaw = Math.atan2(-(x - one.x), -(z - one.z)); }
        },
        targets(one) {
            const s = D.s(), m = mine(); T.target('board', 'A board', [-4.4, 0, 4.6], 0.8, 1.4, [['Read the board', () => c.notice('“IN TURN, PLEASE.” And in pencil: “It hears you even when you do not hear it.”')], ...(s.over ? [['Ring it once more', () => D.again()]] : [])], 'Instructions. They are short.');
            R.ROPES.forEach(([x, z], i) => T.target('rope' + i, i ? 'The red rope' : 'The blue rope', [x, 0, z], 0.4, 2.2, [m === i ? ['Pull it', pull] : ['Take hold of it', () => { c.along([[T.X + x, T.Z + z + 0.45]]); if (!D.ready) c.notice('You can hold one rope. There are two.'); }]], 'A bell rope. It moves up and down a little, as if somebody were breathing.'));
            T.target('bell', 'The bell', [0, 3.2, -0.6], 1.1, 2.2, [['Look at the bell', () => c.notice('Round the rim, in raised letters: “ONE TO CALL, ONE TO COME.”')]], 'It is a very large bell. The tower is doing its best.');
        },
        debug: { pull, phase: () => ph },
    });
}
