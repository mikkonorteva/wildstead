// The Goat on the screen (its rules: goat.js): a ledge with a small house on it, bales of hay, and a goat with a mind.
// The dots show where it would go as things are now.
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { stageOf, glow } from './stage.js';
import * as R from './goat.js';

const CELL = 1.35, S = 0.5, HX = CELL * R.W / 2, HZ = CELL * R.D / 2, KEPT = 'wildstead.goat', HAY = 0xe3bd5c, PAR = 5;
function goatModel() {   // it looks north
    const k = kit(['solid']), C = 0xe9e2d4, D = 0x6d5a48;
    k.at({ y: 0.62, pitch: Math.PI / 2 }, () => k.lathe([[-0.5, 0.12], [-0.38, 0.24], [0, 0.27], [0.34, 0.25], [0.5, 0.13]], C, { n: 9, start: true, end: true }));
    for (const x of [-0.15, 0.15]) for (const z of [-0.3, 0.32]) { k.rod([x, 0.5, z], [x, 0.08, z], 0.05, C, { n: 5 }); k.box(x - 0.055, 0, z - 0.06, x + 0.055, 0.1, z + 0.055, 0x3a322c); }
    k.rod([0, 0.7, -0.4], [0, 0.98, -0.62], 0.13, C, { n: 7, tip: 0.11 }); k.box(-0.11, 0.92, -0.92, 0.11, 1.14, -0.54, C, { bevel: 0.05 }); k.box(-0.075, 0.9, -1.02, 0.075, 1.03, -0.88, shade(C, 0.86), { bevel: 0.03 }); k.rod([0, 0.92, -0.86], [0, 0.72, -0.84], 0.05, shade(C, 0.8), { n: 5, tip: 0.01 });
    for (const s of [-1, 1]) { k.chain([[s * 0.06, 1.12, -0.62], [s * 0.1, 1.32, -0.55], [s * 0.15, 1.42, -0.38]], 0.04, D, { n: 5, tip: 0.012 }); k.box(s * 0.1, 1.02, -0.64, s * 0.27, 1.07, -0.55, shade(C, 0.9), { bevel: 0.02 }); k.box(s * 0.105 - 0.012, 1.02, -0.8, s * 0.105 + 0.012, 1.08, -0.73, 0x1d1a18); }
    k.rod([0, 0.76, 0.46], [0, 0.94, 0.58], 0.05, C, { n: 5, tip: 0.015 }); k.box(-0.14, 0.72, -0.48, 0.14, 0.8, -0.38, 0xb23a2e, { bevel: 0.02 }); return k;
}
export function goatView(c) {
    const T = stageOf('goat', c), mx = (u) => (u + 0.5) * CELL - HX, mz = (v) => (v + 0.5) * CELL - HZ, r = rng(63), [hu, hv] = R.HOME; let h = R.heights([]);
    {   // the ground: turf where one is to walk, rock where it is high
        const k = kit(['solid']), q = CELL / 2 - 0.02;
        for (let v = 0; v < R.D; v++) for (let u = 0; u < R.W; u++) { const n = R.base(u, v), x = mx(u), z = mz(v); if (n) { for (let i = 0; i < n; i++) k.box(x - q + r() * 0.04, i * S, z - q + r() * 0.04, x + q - r() * 0.04, (i + 1) * S - 0.02, z + q - r() * 0.04, shade(0x9b968c, 0.84 + r() * 0.2), { bevel: 0.05 }); k.box(x - q, n * S - 0.03, z - q, x + q, n * S + 0.05, z + q, shade(0x7aa650, 0.94 + r() * 0.1), { bevel: 0.03 }); } else k.box(x - q, -0.2, z - q, x + q, 0.06, z + q, shade(0x86b05c, 0.93 + ((u + v) % 2) * 0.1), { bevel: 0.02 }); }
        for (const [a, b, e, f] of [[-HX - 0.2, -HZ - 0.2, HX + 0.2, -HZ], [-HX - 0.2, HZ, HX + 0.2, HZ + 0.2], [-HX - 0.2, -HZ, -HX, HZ], [HX, -HZ, HX + 0.2, HZ]]) k.box(a, -0.2, b, e, 0.14, f, 0x8a6a48, { bevel: 0.03 });
        T.add(k); T.solid(-HX - 0.2, -HZ - 0.2, HX + 0.2, HZ + 0.2, 5);
    }
    const door = new THREE.Group(), pane = glow(0x3a4046);
    {   // the house: a door, a window with a curtain, a chimney, a name
        const k = kit(['solid']), W = 0xf0e2c4, w = 0.62, f = 0.4, y = 1.25; k.box(-w, 0, -0.62, w, y, f, W, { bevel: 0.02 }); for (const s of [-1, 1]) k.tri([s * w, y, f], [s * w, y, -0.62], [s * w, y + 0.5, -0.11], shade(W, 0.9));
        k.quad([-w - 0.12, y - 0.1, f + 0.18], [w + 0.12, y - 0.1, f + 0.18], [w + 0.12, y + 0.55, -0.11], [-w - 0.12, y + 0.55, -0.11], 0xb0503c); k.quad([w + 0.12, y - 0.1, -0.8], [-w - 0.12, y - 0.1, -0.8], [-w - 0.12, y + 0.55, -0.11], [w + 0.12, y + 0.55, -0.11], 0x9a4434);
        k.box(-0.46, 0, f, 0.16, 1.02, f + 0.03, 0x1b1614); k.box(0.25, 0.42, f, 0.55, 0.8, f + 0.03, 0x6d4a34); k.box(0.3, y + 0.1, -0.4, 0.5, y + 0.85, -0.2, 0x8a5a4a, { bevel: 0.02 }); T.add(k, [mx(hu), 4 * S + 0.04, mz(hv)]);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.3), pane); m.position.set(...T.at(mx(hu) + 0.4, 4 * S + 0.65, mz(hv) + f + 0.04)); T.group.add(m);
        const d = kit(['solid']); d.box(0, 0, 0, 0.6, 1, 0.05, 0x3f7f78, { bevel: 0.02 }); d.box(0.48, 0.45, 0.05, 0.54, 0.51, 0.09, 0xd9a441); T.add(d, [0, 0, 0], door); door.position.set(...T.at(mx(hu) - 0.45, 4 * S + 0.05, mz(hv) + f + 0.03)); door.rotation.y = -1.9; T.group.add(door);
    }
    { const b = T.board('THE WAY UP\nHAS FALLEN DOWN', 1.9, 0.72, { size: 0.42 }); b.position.set(...T.at(-HX - 1.6, 1.1, HZ + 0.46)); T.group.add(b); const k = kit(['solid']); for (const s of [-0.8, 0.8]) k.box(s - 0.05, 0, -0.05, s + 0.05, 1.45, 0.05, 0x8a6a48); k.box(-1, 0.72, 0, 1, 1.48, 0.05, 0x8a6a48); T.add(k, [-HX - 1.6, 0, HZ + 0.4]); T.solid(-HX - 2.6, HZ + 0.3, -HX - 0.6, HZ + 0.55, 1.4); }
    T.lamp([HX + 1.2, 0, HZ + 0.4]);
    const bale = (ghost) => { const k = kit(['solid']), q = CELL / 2 - 0.05; k.box(-q, 0, -q, q, S - 0.02, q, HAY, { bevel: 0.06 }); if (!ghost) { for (const x of [-0.27, 0.27]) k.box(x - 0.03, -0.005, -q - 0.01, x + 0.03, S - 0.01, q + 0.01, 0x9a5a3a); for (let i = 0; i < 16; i++) { const x = (r() - 0.5) * 1.1, z = (r() - 0.5) * 1.1, a = r() * 6; k.rod([x, S - 0.02, z], [x + Math.cos(a) * 0.2, S + 0.03, z + Math.sin(a) * 0.2], 0.012, shade(HAY, 1.15), { n: 3 }); } } return k; };
    { const g = new THREE.Group(); T.group.add(g); for (const [x, y, z, a] of [[0, 0, 0, 0.1], [1.3, 0, 0.15, -0.1], [0.6, S, 0, 0.3]]) { const b = T.add(bale(), [x, y, z], g); b.rotation.y = a; } g.position.set(...T.at(HX + 1.7, 0, HZ - 2.4)); T.solid(HX + 1, HZ - 3.1, HX + 3.7, HZ - 1.7, 1); }
    const heap = new THREE.Group(); T.group.add(heap);
    const ghost = (() => { const g = drawn(bale(true)).group; g.traverse(o => { if (o.isMesh) o.material = glow(0x7fe08a, 0.55); }); g.visible = false; T.group.add(g); return g; })(), tint = (hex) => ghost.traverse(o => { if (o.isMesh) o.material.color.set(hex); });
    const goat = new THREE.Group(); T.add(goatModel(), [0, 0, 0], goat); T.group.add(goat);
    const DOTS = 260, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 7, 5), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.9 }), DOTS), M = new THREE.Matrix4(), col = new THREE.Color(); dots.frustumCulled = false; T.group.add(dots);
    let pieces = [], tool = 'bale', near = false, told = false, run = null, along = 0, home = T.solved(), best = null, calm = 0, tries = 0;
    try { best = +localStorage.getItem(KEPT) || null; } catch { /* not kept here */ }
    const top = (u, v) => h[R.key(u, v)] * S + 0.05, foot = ([u, v]) => [mx(u), top(u, v), mz(v)];
    function hop(path, s) { const i = Math.max(0, Math.min(path.length - 2, Math.floor(s))), f = Math.min(1, Math.max(0, s - i)), a = foot(path[i]), b = foot(path[i + 1] ?? path[i]), up = Math.sin(f * Math.PI) * (0.16 + Math.abs(b[1] - a[1]) * 0.5); return { at: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + up, a[2] + (b[2] - a[2]) * f], yaw: Math.atan2(-(b[0] - a[0]), -(b[2] - a[2])) }; }
    function trace() {
        let n = 0; if (!run && !home) { const w = R.walk(pieces), hex = w.end === 'home' ? 0xffc94d : 0xfdf6e0; const put = (p, q, k) => { if (n >= DOTS) return; M.makeScale(k, k, k).setPosition(...T.at(...p)); dots.setMatrixAt(n, M); dots.setColorAt(n++, col.set(q)); };
            for (let s = 0.5; s < w.path.length - 1; s += 0.25) { const p = hop(w.path, s).at; put([p[0], p[1] + 0.06, p[2]], hex, 1); } if (w.end === 'stuck') { const p = foot(w.path.at(-1)); for (const [a, b] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 2], [2, -2], [-2, 2], [-2, -2]]) put([p[0] + a * 0.13, p[1] + 0.1, p[2] + b * 0.13], 0xff4a36, 1.25); } }
        dots.count = n; dots.instanceMatrix.needsUpdate = true; if (dots.instanceColor) dots.instanceColor.needsUpdate = true;
    }
    const bar = T.bar(), pick = (id) => () => { if (run) return; tool = id; aim(null); fresh(); };
    function fresh() { const off = !!run; bar.set([{ text: `Bale × ${R.BLOCKS - pieces.length}`, on: tool === 'bale', off, click: pick('bale') }, { text: 'Take back', on: tool === 'take', off, click: pick('take') }, { text: run ? 'There it goes' : home ? 'Once more' : 'Off you go', go: true, off, click: start }]); }
    function build() { h = R.heights(pieces); heap.clear(); const n = {}; for (const [u, v] of pieces) { const k = R.key(u, v), i = n[k] = (n[k] ?? 0) + 1, g = drawn(bale()).group; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.position.set(...T.at(mx(u), (R.base(u, v) + i - 1) * S + 0.05, mz(v))); if ((u + v + i) % 2) g.rotation.y = Math.PI / 2; heap.add(g); } trace(); fresh(); }
    const topOf = (at) => pieces.findLastIndex(p => p[0] === at[0] && p[1] === at[1]);
    function aim(at) {
        ghost.visible = false; if (!at || run || home) return; const mine = topOf(at) >= 0; if (tool === 'take' && !mine) return; const why = tool === 'bale' && R.whyNot(pieces, at);
        tint(tool === 'take' || why ? 0xff6a4a : 0x7fe08a); ghost.position.set(...T.at(mx(at[0]), top(...at) + (tool === 'take' ? -S + 0.03 : 0.01), mz(at[1]))); ghost.scale.setScalar(tool === 'take' ? 1.03 : 1); ghost.visible = true;
    }
    function act(at) {
        if (run) return; if (home) { reset(); return; }
        if (tool === 'take') { const i = topOf(at); if (i < 0) { c.mutter('There is no hay of mine there.'); return; } pieces = pieces.filter((_, k) => k !== i); c.cue('block_remove'); build(); aim(at); return; }
        const why = R.whyNot(pieces, at); if (why) { c.cue('ui_denied'); c.mutter(why); return; } pieces = [...pieces, at]; c.cue('step_grass'); build(); aim(at);
    }
    function reset() { home = false; run = null; pieces = []; build(); }
    function start() { if (run) return; if (home) { reset(); return; } run = R.walk(pieces); along = 0; tries++; aim(null); trace(); fresh(); }
    const head = () => [goat.position.x, goat.position.y + 1.7, goat.position.z];
    function end() {
        const w = run; run = null; calm = 0;
        if (w.end === 'stuck') { T.say(['Meh.', 'Meh-eh.', 'Meh?'][tries % 3], 'trial.goat', head, null, 250); stuck = 2.6; along = 0; stay = w.path.at(-1); trace(); fresh(); return; }
        home = true; const n = pieces.length, first = best === null || n < best; if (first) { best = n; try { localStorage.setItem(KEPT, String(n)); } catch { /* not kept here */ } }
        c.cue('door'); trace(); fresh();
        T.solve(`It goes in and shuts the door. After a moment a light goes on, and somebody draws the curtain. You used ${n} bales${n > PAR ? ` (it can be done with ${PAR})` : ', and nobody can do it with fewer'}. A note comes out under the door: “You are standing on my lawn.”`, { coins: 50, things: { 'f.futon': 1, 'odd.spring': 1 } }, 'a futon, smelling of hay, a steel spring from under a hoof, and 50 coins');
    }
    let stay = null, stuck = 0;
    T.pointing({ on: () => near, aim, act, hit(o, d) {   // the nearest of all the columns the line goes into
        let best_ = null; for (let v = 0; v < R.D; v++) for (let u = 0; u < R.W; u++) { const lo = [mx(u) - CELL / 2, -0.3, mz(v) - CELL / 2], hi = [mx(u) + CELL / 2, top(u, v) + (u === hu && v === hv ? 1.5 : 0), mz(v) + CELL / 2]; let a = 0, b = 1e9; for (let i = 0; i < 3; i++) { const p = (lo[i] - o[i]) / d[i], q = (hi[i] - o[i]) / d[i]; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } if (a < b && (!best_ || a < best_.a)) best_ = { a, at: [u, v] }; } return best_?.at ?? null;
    } });
    build();
    return T.outside({
        frame(seconds, now, one) {
            const was = near; near = !!one && Math.abs(one.x) < HX + 4 && one.z > -HZ - 4 && one.z < HZ + 5; bar.show(near);
            if (near && !was) { T.view(0, innerWidth < innerHeight ? -5 : 0.2, innerWidth < innerHeight ? 39 : 27, { up: 0.8, back: 0.68 }); if (!told) { told = true; c.notice('The goat goes one step up or down at a time, and never back. Of what is beside it, it always takes the highest; if two are as high, the one nearer home. The dots know where it will go.'); } }
            if (!near && was) aim(null);
            door.rotation.y += ((home ? 0 : -1.9) - door.rotation.y) * Math.min(1, seconds * 5); pane.color.set(home ? 0xffd27a : 0x3a4046);
            if (run) {
                const before = Math.floor(along); along += seconds * 2.5; const n = run.path.length - 1; if (Math.floor(along) > before) c.cue(Math.floor(along) % 2 ? 'step_grass' : 'step_earth');
                const p = hop(run.path, Math.min(along, n)); goat.position.set(...T.at(...p.at)); if (along < n) goat.rotation.y += Math.atan2(Math.sin(p.yaw - goat.rotation.y), Math.cos(p.yaw - goat.rotation.y)) * Math.min(1, seconds * 14); if (along >= n) end();
            } else if (stuck > 0) { stuck -= seconds; goat.rotation.y += Math.sin(now * 3) * seconds * 0.7; if (stuck <= 0) stay = null; }
            else { calm += seconds; goat.position.set(...T.at(...foot(R.START))); goat.rotation.y = -Math.PI / 4 + Math.sin(now * 0.7) * 0.25; }
            goat.visible = !home;
        },
        targets() {
            T.target('board', 'A board', [-HX - 1.6, 0, HZ + 0.4], 0.8, 1.5, [['Read the board', () => c.notice('“THE WAY UP HAS FALLEN DOWN. HAY IS PROVIDED.” Under it, in small letters: “Do not feed the goat. Do not thank the goat. Do not tell the goat that it is a goat.”')]], 'A board, and some hay beside it.');
            if (home) T.target('door', 'The house', [mx(hu), 4 * S, mz(hv) + 0.4], 0.7, 1.5, [['Look at it', () => c.notice('There is a light in the window, and a smell of toast. The brass plate says “Professor”.')]], 'A very small house, with somebody in it.');
            else if (!run) T.target('goat', 'The goat', [goat.position.x - T.X, goat.position.y - T.Y, goat.position.z - T.Z], 0.5, 1.3, [['Look at it', () => c.mutter('It looks at the house, and at me, and at the house. It has a collar with a door key on it.')]], 'A goat with somewhere to be.');
        },
        debug: { set: (p) => { pieces = p; home = false; build(); }, start, home: () => home, run: () => !!run, act, walk: () => R.walk(pieces) },
    });
}
