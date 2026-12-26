// The Egg on the screen (its rules: egg.js): a slope of slabs with a nest at its foot, and what is waiting at the top of it.
// The dots show where each will go as things are now.
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { stageOf, glow } from './stage.js';
import * as R from './egg.js';

const CELL = 1.25, HX = CELL * R.W / 2, HZ = CELL * R.D / 2, TILT = 0.34, A = Math.atan(TILT), STONE = 0xb4b0a4, CRATE = 0xc79a5e, WOOD = 0x9a6b42;
export function eggView(c) {
    const T = stageOf('egg', c), mx = (u) => (u + 0.5) * CELL - HX, mz = (v) => (v + 0.5) * CELL - HZ, high = (z) => 0.12 + (HZ - Math.max(-HZ, Math.min(HZ, z))) * TILT, on = (u, v, y = 0) => [mx(u), high(mz(v)) + y, mz(v)], r = rng(29);
    const [nu, nv] = R.NEST, same = (a, b) => a[0] === b[0] && a[1] === b[1];
    {   // the slabs, the bank behind and beside them, the rocks, the nest
        const k = kit(['solid']), h = CELL / 2 - 0.03;
        for (let v = 0; v < R.D; v++) for (let u = 0; u < R.W; u++) { const [x, y, z] = on(u, v); k.at({ x, y, z, pitch: A }, () => k.box(-h, -0.3, -h * 1.05, h, 0, h * 1.05, shade(0xcfc9b8, 0.92 + ((u + v) % 2) * 0.1), { bevel: 0.02 })); }
        const top = high(-HZ), E = 0x6f9a45, D = 0x7a5f42;
        for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = mz(i), y = high(z); k.box(s * (HX + 0.02), -0.3, z - CELL / 2, s * (HX + 0.75), y + 0.12, z + CELL / 2, shade(E, 0.92 + r() * 0.14), { bevel: 0.06 }); }
        k.box(-HX - 0.75, -0.3, -HZ - 4.2, HX + 0.75, top + 0.02, -HZ, shade(E, 0.98), { bevel: 0.08 }); k.box(-HX - 0.75, top - 0.1, -HZ - 4.2, HX + 0.75, top + 1.07, -HZ - 1.5, shade(E, 1.06), { bevel: 0.08 }); k.box(-HX - 0.8, -0.3, -HZ - 4.25, HX + 0.8, top - 0.25, -HZ - 0.02, D);
        for (const q of R.ROCKS) { const [x, y, z] = on(...q); for (let i = 0; i < 4; i++) { const a = i * 1.7 + q[0], s = i ? 0.24 : 0.42; k.at({ x: x + (i ? Math.cos(a) * 0.32 : 0), y: y + (i ? 0.02 : 0.12), z: z + (i ? Math.sin(a) * 0.32 : 0), yaw: a, roll: 0.2 * (i % 2) }, () => k.box(-s, -0.2, -s * 0.9, s, s * 1.35, s * 0.9, shade(0x8f95a0, 0.85 + r() * 0.25), { bevel: s * 0.35 })); } }
        const [x, y, z] = on(nu, nv, 0.05); for (let i = 0; i < 46; i++) { const a = r() * 6.3, q = 0.42 + r() * 0.13, b = a + 0.5 + r() * 0.5, l = r() * 0.24; k.rod([x + Math.cos(a) * q, y + l, z + Math.sin(a) * q], [x + Math.cos(b) * q, y + l + (r() - 0.3) * 0.12, z + Math.sin(b) * q], 0.03, shade(0xc9a45c, 0.75 + r() * 0.4), { n: 4 }); }
        T.add(k); T.solid(-HX - 0.75, -HZ - 4.2, HX + 0.75, HZ, 6);
    }
    T.lamp([-HX - 1.4, 0, HZ + 0.8]);
    const eggGeo = new THREE.SphereGeometry(0.26, 16, 12), shell = new THREE.MeshLambertMaterial({ color: 0xf6efdc }), warm = new THREE.MeshLambertMaterial({ color: 0xf2d9a6 }), rockGeo = new THREE.IcosahedronGeometry(0.45, 1), rock = new THREE.MeshLambertMaterial({ color: 0x8d8a86, flatShading: true });
    const eggOf = (stuff) => { const m = new THREE.Mesh(eggGeo, stuff); m.scale.set(1, 1.3, 1); m.castShadow = true; return m; };
    const first = eggOf(shell); first.position.set(...T.at(...on(nu, nv, 0.36))); T.group.add(first);
    const STEP = 1.05;   // (the second row waits a step higher)
    // those that are to come, in their lanes, the first in front, each with its number over it
    const waits = R.COMING.map(({ lane, kind }, i) => { const back = R.COMING.slice(0, i).filter(o => o.lane === lane).length, m = kind === 'egg' ? eggOf(warm) : new THREE.Mesh(rockGeo, rock); m.castShadow = true; T.group.add(m); const n = T.board(String(i + 1), 0.52, 0.52, { ground: kind === 'egg' ? '#ffc94d' : '#efe3c6', size: 0.8 }); T.group.add(n); return { m, n, home: [mx(lane), high(-HZ) + (kind === 'egg' ? 0.36 : 0.46), mz(-1) - 0.1 - back * 1.75], up: 0 }; }).map((o, i) => { const { lane } = R.COMING[i]; if (R.COMING.slice(0, i).some(q => q.lane === lane)) { o.home[1] += STEP; o.up = 1; } return o; });
    const home = (i) => { const o = waits[i]; o.m.visible = o.n.visible = true; o.m.scale.set(1, R.COMING[i].kind === 'egg' ? 1.3 : 1, 1); o.m.rotation.set(0, i, 0); o.m.position.set(...T.at(...o.home)); o.n.position.set(...T.at(o.home[0], o.home[1] + 0.82, o.home[2])); o.n.rotation.x = -0.5; };
    waits.forEach((_, i) => home(i));
    const rampKit = (dir, ghost) => { const k = kit(['solid']), l = CELL * 0.62; k.at({ yaw: dir > 0 ? -Math.PI / 4 : Math.PI / 4 }, () => { k.box(-l, 0, -0.09, l, 0.52, 0.09, WOOD, { bevel: 0.02 }); for (const x of [-l * 0.7, 0, l * 0.7]) k.box(x - 0.05, 0, -0.13, x + 0.05, 0.58, 0.13, shade(WOOD, 0.75)); if (!ghost) k.box(-l, 0.5, -0.11, l, 0.56, 0.11, 0xe8b64a, { bevel: 0.02 }); }); return k; };
    const crateKit = () => { const k = kit(['solid']), h = 0.46; k.box(-h, 0, -h, h, 0.84, h, CRATE, { bevel: 0.03 }); for (const s of [-1, 1]) { k.box(s * 0.36 - 0.08, 0.02, -h - 0.02, s * 0.36 + 0.08, 0.82, h + 0.02, shade(CRATE, 0.76)); k.box(-h - 0.02, 0.42 + s * 0.34 - 0.07, -h - 0.025, h + 0.02, 0.42 + s * 0.34 + 0.07, h + 0.025, shade(CRATE, 0.82)); } return k; };
    const heap = new THREE.Group(); T.group.add(heap);
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(CELL - 0.08, CELL - 0.08).rotateX(-Math.PI / 2), glow(0x7fe08a, 0.55)); mark.visible = false; T.group.add(mark);
    const ghosts = Object.fromEntries([['ramp1', rampKit(1, true)], ['ramp-1', rampKit(-1, true)], ['crate', crateKit()]].map(([id, k]) => { const g = drawn(k).group; g.visible = false; T.group.add(g); return [id, g]; }));
    const DOTS = 420, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 6, 5), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.85 }), DOTS), M = new THREE.Matrix4(), col = new THREE.Color(); dots.frustumCulled = false; T.group.add(dots);
    let pieces = [], shown = [], tool = 'ramp', dir = 1, near = false, told = false, runs = null, now_ = 0, along = 0, tries = 0, home2 = T.solved(), over = null;
    const point = (path, s) => { const i = Math.max(0, Math.min(path.length - 2, Math.floor(s))), f = Math.min(1, Math.max(0, s - i)), a = path[i], b = path[i + 1] ?? a, u = a[0] + (b[0] - a[0]) * f, v = a[1] + (b[1] - a[1]) * f; return [mx(u), high(mz(v)), mz(v)]; };
    function trace() {   // where each goes, as dots
        let n = 0; const put = (p, hex, k = 1) => { if (n >= DOTS) return; M.makeScale(k, k, k).setPosition(...T.at(...p)); dots.setMatrixAt(n, M); dots.setColorAt(n++, col.set(hex)); };
        if (!runs) R.run(pieces).forEach((o, i) => { const egg = o.kind === 'egg', hex = egg ? (R.good(o) ? 0xffc94d : 0xff9a3c) : R.good(o) ? 0x5c6672 : 0xff4a36, dx = (i - 3) * 0.075; for (let s = 0.5; s <= o.path.length - 1 + 1e-6; s += egg ? 0.22 : 0.3) { const p = point(o.path, s); put([p[0] + dx, p[1] + 0.1, p[2]], hex, egg || !R.good(o) ? 1.25 : 0.85); } });
        dots.count = n; dots.instanceMatrix.needsUpdate = true; if (dots.instanceColor) dots.instanceColor.needsUpdate = true;
    }
    const bar = T.bar(), left = (kind) => R.HAVE[kind] - pieces.filter(p => p.kind === kind).length;
    const pick = (id) => () => { if (runs) return; if (id === 'ramp' && tool === 'ramp') dir = -dir; tool = id; aim(null); fresh(); };
    function fresh() { const busy = !!runs; bar.set([{ text: `Ramp ${dir > 0 ? '→' : '←'}  × ${left('ramp')}`, on: tool === 'ramp', off: busy, click: pick('ramp') }, { text: `Crate × ${left('crate')}`, on: tool === 'crate', off: busy, click: pick('crate') }, { text: 'Take back', on: tool === 'take', off: busy, click: pick('take') }, { text: busy ? 'Here they come' : 'Let them come', go: true, off: busy, click: start }]); }
    function build() { heap.clear(); shown = pieces.map(p => { const g = drawn(p.kind === 'ramp' ? rampKit(p.dir) : crateKit()).group; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.position.set(...T.at(...on(...p.at))); g.rotation.x = A * 0.8; heap.add(g); return g; }); trace(); fresh(); }
    function aim(cell) {
        for (const g of Object.values(ghosts)) g.visible = false; mark.visible = false; over = cell; if (!cell || runs) return;
        const has = pieces.some(p => same(p.at, cell)), why = tool === 'take' ? (has ? null : 'x') : R.whyNot(pieces, { kind: tool, at: cell });
        if (tool === 'take' && !has) return; mark.material.color.set(why ? 0xff6a4a : tool === 'take' ? 0xff8a6a : 0x7fe08a); mark.position.set(...T.at(...on(...cell, 0.04))); mark.rotation.x = A; mark.visible = true;
        if (tool !== 'take' && !why) { const g = ghosts[tool === 'ramp' ? 'ramp' + dir : 'crate']; g.position.set(...T.at(...on(...cell))); g.rotation.x = A * 0.8; g.visible = true; }
    }
    function act(cell) {
        if (runs) return; const i = pieces.findIndex(p => same(p.at, cell));
        if (tool === 'take') { if (i < 0) { c.mutter('Nothing of mine there.'); return; } pieces = pieces.filter((_, k) => k !== i); c.cue('block_remove'); build(); aim(null); return; }
        if (tool === 'ramp' && i >= 0 && pieces[i].kind === 'ramp') { pieces = pieces.map((p, k) => (k === i ? { ...p, dir: -p.dir } : p)); c.cue('block_wood'); build(); return; }   // (a ramp that is there: turned round)
        const p = { kind: tool, at: cell, ...(tool === 'ramp' ? { dir } : {}) }, why = R.whyNot(pieces, p); if (why) { c.cue('ui_denied'); c.mutter(why); return; }
        pieces = [...pieces, p]; c.cue('block_wood'); build(); aim(cell);
    }
    function start() { if (runs) return; waits.forEach(w => { w.lead = w.up ? 0 : 1; }); aim(null); runs = R.run(pieces); now_ = 0; along = 0; tries++; home2 = false; waits.forEach((_, i) => home(i)); first.visible = true; trace(); fresh(); c.cue('lever'); }
    function stop(says) { runs = null; waits.forEach((_, i) => home(i)); first.visible = true; build(); if (says) c.notice(says); }
    function landed(o, i) {   // the end of one of them
        const w = waits[i];
        if (o.end === 'crate') { shown[o.crate].visible = false; c.cue('log_cut'); } else if (o.end === 'rock') c.cue('block_stone');
        if (o.end !== 'nest') w.m.visible = false;
        if (!R.good(o)) {
            if (o.kind === 'egg') { c.cue(o.end === 'broken' ? 'block_glass' : 'gather'); return stop(o.end === 'broken' ? 'It was the last one down, and it was an egg. It does not stand being stopped by anything hard. Somebody at the top of the hill puts out another.' : 'The last one down is an egg, and it has rolled past its nest and off into the grass. Somebody at the top of the hill puts out another.'); }
            first.visible = false; c.cue('block_glass'); return stop(`Number ${i + 1} has gone right through the nest. Somebody comes, sweeps up, and puts another egg in it. They do not say a word.`);
        }
        if (++now_ < runs.length) { along = 0; return; }
        w.m.visible = false; runs = null; home2 = true; build(); c.cue('chime');
        T.solve('Two eggs in the nest, and not a crack in either. After a while one of them knocks, from the inside. The other one answers.', { coins: 60, things: { 'f.stove': 1 } }, 'a stove, to keep them warm, and 60 coins');
    }
    const second = eggOf(warm); second.position.set(...T.at(...on(nu, nv, 0.36))); second.position.x += 0.24; second.rotation.z = -0.4; T.group.add(second);
    T.pointing({ on: () => near, aim, act, hit(o, d) {   // the slope is a plane: y = 0.12 + (HZ − z) · TILT
        const f = d[1] + TILT * d[2]; if (Math.abs(f) < 1e-6) return null; const t = (0.12 + HZ * TILT - TILT * o[2] - o[1]) / f; if (t < 0) return null;
        const u = Math.floor((o[0] + d[0] * t + HX) / CELL), v = Math.floor((o[2] + d[2] * t + HZ) / CELL); return u >= 0 && v >= 0 && u < R.W && v < R.D ? [u, v] : null;
    } });
    build();
    return T.outside({
        frame(seconds, now, one) {
            const was = near; near = !!one && Math.abs(one.x) < HX + 3 && one.z > -HZ - 5 && one.z < HZ + 5.5; bar.show(near); second.visible = home2 && !runs;
            if (near && !was) { T.view(0, -1.1, innerWidth < innerHeight ? 34 : 29, { up: 0.82, back: 0.66 }); if (!told) { told = true; c.notice('A nest at the foot of a slope, and an egg in it. At the top six boulders are waiting, and behind them another egg. A card: “The last one is expected.”'); } }
            if (!near && was) { aim(null); if (runs) stop(); }
            if (!runs) { first.rotation.z = home2 ? Math.max(0, Math.sin(now * 1.3)) * Math.sin(now * 40) * 0.05 : 0; second.rotation.z = -0.4 + Math.max(0, Math.sin(now * 1.3 + 1.6)) * Math.sin(now * 40) * 0.05; return; }
            const o = runs[now_], w = waits[now_], egg = o.kind === 'egg', slow = egg ? 0.7 : 1;
            if (w.lead < 1) { w.lead = Math.min(1, w.lead + seconds * 2); const t = w.lead; w.n.visible = false; w.m.position.set(...T.at(w.home[0], w.home[1] - STEP * t * t, w.home[2] + (mz(-1) - w.home[2]) * t)); w.m.rotation.x += seconds * 4; return; }   // (down from the upper step first)
            along += seconds * (2.4 + along * 0.75) * slow;
            const end = o.path.length - 1 + (o.end === 'rock' || o.end === 'crate' || o.end === 'broken' ? 0.35 : 0);
            const p = point(o.path, Math.min(along, o.path.length - 1)); w.n.visible = false; w.m.position.set(...T.at(p[0], p[1] + (egg ? 0.33 : 0.46), p[2])); w.m.rotation.x += seconds * (4 + along) * slow;
            if (along >= end) landed(o, now_);
        },
        targets() {
            T.target('nest', 'A nest', [mx(nu), 0, HZ + 0.4], 0.6, 1.2, [['Look into the nest', () => c.notice(home2 ? 'Two eggs. They are knocking to each other. It is nearly a tune.' : 'An egg, as large as a loaf, and warm. If you hold your ear to it there is somebody humming.')]], home2 ? 'Two of them. They knock.' : 'A nest, as wide as a washtub, and one egg.');
            T.target('hill', 'The top of the hill', [0, high(-HZ), -HZ - 1.2], 1.6, 1, [['Look up there', () => c.notice('Six boulders, and an egg, each with its number on a card. They come one at a time, in order, and each keeps to its lane until something turns it.')]], 'Six boulders and an egg, waiting for their turn like people at a counter.');
        },
        debug: { pieces: () => pieces, set: (l) => { pieces = l; build(); }, act, tool: (t, d = dir) => { tool = t; dir = d; fresh(); }, start, runs: () => runs, on: (u, v) => T.at(...on(u, v)), waits },
    });
}
