// The Bees on the screen (their rules: bees.js): a field with two hedges, wild poppies, a tree, a house for them, and one's
// own three bulbs. The ring round the swarm is as far as they see.
import * as THREE from 'three';
import { kit, shade, rng, mix } from '../models/kit.js';
import { stageOf, glow } from './stage.js';
import * as R from './bees.js';

const LEAF = 0x3f7a3c, N = 46;
export function beesView(c) {
    const T = stageOf('bees', c), F = R.FIELD, r = rng(77);
    {   // the hedges, the tree, the house for them, a low wall round it all
        const k = kit(['solid']);
        for (const [x0, z0, x1, z1] of R.HEDGES) { for (let x = x0 + 0.5; x < x1; x += 0.75) for (const z of [z0 + 0.25, z1 - 0.25]) k.lump([x + (r() - 0.5) * 0.2, 0.62, z + (r() - 0.5) * 0.15], 0.62, 0.62 + r() * 0.18, mix(0x2f6a35, 0x4c8a42, r()), Math.floor(r() * 999), { sides: 7 }); T.solid(x0, z0, x1, z1, 1.6); }
        const [tx, tz] = R.TREE; k.rod([tx - 0.5, 0, tz + 0.6], [tx - 0.35, 2.5, tz + 0.5], 0.24, 0x7a5a40, { n: 8, tip: 0.17 }); k.rod([tx - 0.38, 2.0, tz + 0.5], [tx + 0.5, 2.75, tz + 0.1], 0.1, 0x7a5a40, { n: 6, tip: 0.06 }); for (const [x, y, z, s] of [[-0.6, 3.3, 0.7, 1.25], [0.4, 3.6, 0.6, 1], [-0.2, 4.1, 0.4, 0.9]]) k.lump([tx + x, y, tz + z], s, s * 0.8, mix(0x3f7a3c, 0x6fa04a, r()), Math.floor(r() * 99), { sides: 8 }); T.solid(tx - 0.8, tz + 0.3, tx - 0.2, tz + 0.9, 3);
        const [hx, hz] = R.HIVE, W = 0xf4e3b4; for (const x of [-0.45, 0.45]) for (const z of [-0.4, 0.4]) k.box(hx + x - 0.05, 0, hz + z - 0.05, hx + x + 0.05, 0.55, hz + z + 0.05, 0x7a5a40); k.box(hx - 0.62, 0.55, hz - 0.55, hx + 0.62, 1.6, hz + 0.5, W, { bevel: 0.03 }); k.box(hx - 0.75, 1.6, hz - 0.68, hx + 0.75, 1.74, hz + 0.65, 0xc2603c, { bevel: 0.03 }); k.box(hx - 0.35, 1.74, hz - 0.3, hx + 0.35, 1.95, hz + 0.28, 0xc2603c, { bevel: 0.03 }); k.box(hx - 0.3, 0.68, hz + 0.5, hx + 0.3, 0.8, hz + 0.53, 0x2a1d14); k.box(hx - 0.4, 0.6, hz + 0.5, hx + 0.4, 0.65, hz + 0.75, 0x9a6b42); for (const x of [-0.38, 0.38]) { k.box(hx + x - 0.14, 1.02, hz + 0.5, hx + x + 0.14, 1.36, hz + 0.53, 0x6d4a34); k.box(hx + x - 0.11, 1.05, hz + 0.52, hx + x + 0.11, 1.33, hz + 0.54, 0x9fd0e0); } T.solid(hx - 0.7, hz - 0.6, hx + 0.7, hz + 0.55, 1.9);
        for (const [x, z] of R.WILD) for (let i = 0; i < 7; i++) { const a = i * 0.9, q = i ? 0.2 + r() * 0.35 : 0, x1 = x + Math.cos(a) * q, z1 = z + Math.sin(a) * q, y = 0.5 + r() * 0.35; k.rod([x1, 0, z1], [x1 + (r() - 0.5) * 0.1, y, z1], 0.018, LEAF, { n: 4 }); k.lathe([[y - 0.05, 0.03], [y + 0.02, 0.13], [y + 0.09, 0.17]], 0xd9402c, { n: 7, x: x1, z: z1, end: 0xe8503a }); k.lathe([[y + 0.09, 0.06], [y + 0.13, 0.04]], 0x2a1a1a, { n: 6, x: x1, z: z1, end: true }); }
        T.add(k);
    }
    { const b = T.board('TO LET\nBEES PREFERRED', 1.7, 0.66, { size: 0.42 }), [x, z] = [R.HIVE[0] - 2.1, R.HIVE[1] + 0.9]; b.position.set(...T.at(x, 1.1, z + 0.06)); T.group.add(b); const k = kit(['solid']); k.box(-0.05, 0, -0.05, 0.05, 0.8, 0.05, 0x8a6a48); k.box(-0.9, 0.74, 0, 0.9, 1.45, 0.05, 0x8a6a48); T.add(k, [x, 0, z]); }
    T.lamp([R.HIVE[0] + 1.6, 0, R.HIVE[1] + 0.8]);
    const swarm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 6, 5), new THREE.MeshLambertMaterial({ color: 0xffffff }), N), M = new THREE.Matrix4(), col = new THREE.Color(); swarm.frustumCulled = false; swarm.castShadow = true; T.group.add(swarm);
    const ways = Array.from({ length: N }, (_, i) => { swarm.setColorAt(i, col.set(i % 3 ? 0xf2b01e : 0x2f2417)); return [r() * 6.3, r() * 6.3, 2 + r() * 4, 0.35 + r() * 0.65, 1.5 + r() * 3]; });
    const ringMat = glow(0xffe08a, 0.5), ring = new THREE.Mesh(new THREE.RingGeometry(R.SEE - 0.07, R.SEE, 72).rotateX(-Math.PI / 2), ringMat); T.group.add(ring);
    const light = glow(0xffd27a, 0.95), lit = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.1), light); lit.position.set(...T.at(R.HIVE[0], 0.74, R.HIVE[1] + 0.54)); T.group.add(lit);
    const flowers = Array.from({ length: R.BULBS }, () => {   // the stalk grows, the flower opens, and by and by it hangs its head
        const g = new THREE.Group(), stalk = new THREE.Group(), cup = new THREE.Group(), k = kit(['solid']), q = kit(['solid']); k.rod([0, 0, 0], [0, 1, 0], 0.045, LEAF, { n: 6 }); for (const s of [-1, 1]) k.quad([0, 0.1, 0], [s * 0.3, 0.42, 0.1], [s * 0.42, 0.62, 0], [s * 0.12, 0.3, -0.08], shade(LEAF, 1.2)); T.add(k, [0, 0, 0], stalk);
        for (let i = 0; i < 8; i++) q.at({ yaw: i * Math.PI / 4 }, () => { q.quad([-0.1, 0.02, 0.1], [0.1, 0.02, 0.1], [0.17, 0.12, 0.46], [-0.17, 0.12, 0.46], i % 2 ? 0x4a7fe0 : 0x6f9cf0); q.quad([-0.17, 0.115, 0.46], [0.17, 0.115, 0.46], [0.1, 0.015, 0.1], [-0.1, 0.015, 0.1], 0x3f6cc4); }); q.lathe([[0.02, 0.15], [0.12, 0.11], [0.15, 0.03]], 0xffd84d, { n: 9, end: true }); T.add(q, [0, 0, 0], cup); g.add(stalk, cup); g.visible = false; T.group.add(g); return { g, stalk, cup };
    });
    let s = R.fresh(), at = [R.TREE[0] + 0.45, R.TREE[1]], y = 2.4, near = false, told = false, home = T.solved(), hum = 0; if (home) { s = { ...s, home: true, mode: 'home', at: [...R.HIVE] }; at = [...R.HIVE]; }
    const bar = T.bar(), sees = () => T.view(0, innerWidth < innerHeight ? -9 : 1.4, innerWidth < innerHeight ? 48 : 38, { up: 0.86, back: 0.6 });
    function put() { const one = T.local(); if (!one || home) return; const why = R.whyNot(s, one.x, one.z); if (why) { c.cue('ui_denied'); c.mutter(why); return; } s = R.plant(s, one.x, one.z); c.cue('grow'); fresh(); }
    function fresh() { bar.set(home ? [{ text: 'Knock on the tree', click: () => { home = false; s = R.fresh(); fresh(); } }] : [{ text: `Plant here × ${R.left(s)}`, go: true, off: !R.left(s), click: put }]); }
    fresh();
    return T.outside({
        frame(seconds, now, one) {
            const was = near; near = !!one && Math.abs(one.x) < F.x + 2 && Math.abs(one.z) < F.z + 3; bar.show(near); if (!one) return;
            if (near && !was) { sees(); if (!told && !home) { told = true; c.notice('A swarm on a tree, and at the other end of the field a house for it. Bees fly to the nearest flower they can see. You have three bulbs: each opens at once, flowers for a while, and is in your bag again. Poppies never close. Get out of the way when they fly.'); } }
            if (!home) {
                for (let t = Math.min(seconds, 0.2); t > 1e-4; t -= 0.034) {
                    const o = R.step(s, Math.min(t, 0.034), near ? [one.x, one.z] : null); s = o.s;
                    for (const e of o.events) {
                        if (e === 'open') c.cue('puzzle_step'); if (e === 'bulb') fresh();
                        if (e === 'wild') c.mutter('Poppies. They will stay there until something better opens close by.');
                        if (e === 'lost') { c.mutter('No flower, for too long. They are going back to the tree.'); fresh(); }
                        if (e === 'sting') { c.cue('hit_flesh'); c.blink(); c.carry([T.X + R.TREE[0] + 3, T.Z + F.z + 1.2], 0); c.notice('One should not stand in front of them. When you can see again, they are back on their tree, and you are the shape of a potato.'); }
                        if (e === 'home') { home = true; fresh(); c.cue('house_up'); T.solve('They go in, one after another, and each of them wipes its feet. A light goes on. After a while a small card is hung on the door: NO FLOWERS, PLEASE.', { coins: 50, things: { 'f.plant': 2, 'f.lamp': 1 } }, 'two plants, a lamp and 50 coins'); }
                    }
                }
            }
            const high = s.mode === 'tree' ? 2.35 : s.mode === 'fly' || s.mode === 'back' ? 1.7 : home ? 1.0 : 1.05, k = Math.min(1, seconds * 6), to = s.mode === 'tree' ? [R.TREE[0] + 0.45, R.TREE[1]] : s.at; at = [at[0] + (to[0] - at[0]) * k, at[1] + (to[1] - at[1]) * k]; y += (high - y) * Math.min(1, seconds * 3);
            const wide = home ? 0.9 : s.mode === 'tree' ? 0.42 : s.mode === 'fly' ? 0.8 : 0.62;
            ways.forEach(([a, b, v, q, w], i) => { const e = now * v + a, x = Math.sin(e) * q * wide, z = Math.cos(e * 0.83 + b) * q * wide, h = Math.sin(now * w + b) * 0.45 * wide, z_ = home && i % 3 ? 0.001 : 1; M.makeScale(z_, z_, z_ * 1.4).setPosition(...T.at(at[0] + x, y + h, at[1] + z + (home ? 0.7 : 0))); swarm.setMatrixAt(i, M); }); swarm.instanceMatrix.needsUpdate = true;
            ring.visible = !home && near; ring.position.set(...T.at(at[0], 0.12, at[1])); ringMat.opacity = s.mode === 'drink' && s.t > R.DRINK && s.on?.[0] !== 'w' ? 0.25 + 0.4 * Math.abs(Math.sin(now * 6)) : 0.45; ringMat.color.set(s.mode === 'drink' && s.t > R.DRINK && s.on?.[0] !== 'w' ? 0xff7a4a : 0xffe08a); lit.visible = home;
            flowers.forEach((f, i) => { const m = s.mine[i]; f.g.visible = !!m && !home; if (!m) return; const grown = Math.min(1, m.t / R.OPEN), old = Math.max(0, (m.t - R.BLOOM + 5) / 5), tall = 0.25 + grown * 0.75; f.g.position.set(...T.at(m.at[0], 0, m.at[1])); f.stalk.scale.y = tall * (1 - old * 0.25); f.cup.position.y = tall * (1 - old * 0.25); const w = 0.25 + grown * 0.95; f.cup.scale.set(w * (1 - old * 0.45), 0.6 + grown * 0.4, w * (1 - old * 0.45)); f.cup.rotation.x = 0.25 + old * 1.1; f.stalk.rotation.y = i; });
            hum -= seconds; if (near && hum < 0 && s.mode === 'fly') { hum = 1.6; c.cue('gather'); }
        },
        targets() {
            T.target('hive', 'A house on legs', [R.HIVE[0], 0, R.HIVE[1]], 0.8, 1.9, [['Look at it', () => c.notice(home ? 'It hums. If one puts an ear to it, it is a tune, and they are all a little flat.' : 'A house for bees: two windows, a doorstep, and a doormat the size of a stamp. It has been standing empty.')]], home ? 'It hums.' : 'A small house, to let.');
            if (!home) { T.target('swarm', 'The swarm', [at[0], y - 0.6, at[1]], 0.6, 1.3, [['Look at it', () => c.mutter(s.mode === 'drink' && s.on?.[0] === 'w' ? 'They like it here. They would leave for something blue, if it were near.' : 'They are looking for something. They all look at once.')]], 'Bees. A few hundred of them, and one opinion.'); }
            R.WILD.forEach(([x, z], i) => T.target('wild.' + i, 'Poppies', [x, 0, z], 0.6, 0.9, [['Look at them', () => c.mutter('Wild poppies. They never close. It is not a very good sign, in a flower.')]], 'Poppies. They are always open.'));
        },
        debug: { s: () => s, set: (n) => { s = n; }, put, home: () => home, again: () => { home = false; s = R.fresh(); fresh(); } },
    });
}
