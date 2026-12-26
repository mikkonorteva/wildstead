// The Rings on the screen (its rules: rings.js): the post drone, seen from just behind it, steered by where one points
// (or with the keys, or a finger), through ring after ring — over the sea, round the mill and home again.
import * as THREE from 'three';
import { kit, shade } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { droneOf } from '../heavy/heavy-look.js';
import { stageOf, glow } from './stage.js';
import * as R from './rings.js';

const KEPT = 'wildstead.rings', NEXT = new THREE.Color(0xffc94d), LATER = new THREE.Color(0xf4ecd8), GONE = new THREE.Color(0x58c08a);
export function ringsView(c) {
    const T = stageOf('rings', c), [mx, mz] = R.MILL.at, SEA = c.sea - T.Y;
    // the mill: its sails go round behind the thirteenth ring
    const sails = new THREE.Group();
    {
        const k = kit(['solid']), [high, wide] = R.MILL.tower; k.lathe([[0, wide + 0.5], [high * 0.5, wide], [high + 2, wide * 0.72], [high + 2.2, wide * 0.8]], 0xe9e0cc, { n: 12 }); k.lathe([[high + 2.2, wide * 0.85], [high + 3.6, 0.1]], 0x8f3f3a, { n: 12, end: true });
        k.box(-0.5, 0, wide + 0.18, 0.5, 1.9, wide + 0.5, 0x5c4030); for (const y of [3, 5.4]) k.box(-0.32, y, wide * 0.86, 0.32, y + 0.7, wide + 0.12, 0x33404a); k.rod([0, R.MILL.hub, 0], [0, R.MILL.hub, 2.4], 0.16, 0x5c4030); T.add(k, [mx, 0, mz - 4]); T.solid(mx - wide - 0.3, mz - 4 - wide - 0.3, mx + wide + 0.3, mz - 4 + wide + 0.3, 11);
        const w = kit(['solid']); for (let i = 0; i < 4; i++) w.at({ roll: i * Math.PI / 2 }, () => { w.rod([0, 0, 0], [0, R.MILL.sails, 0], 0.09, 0x6b4a34); for (let j = 0; j < 8; j++) w.box(0.05, 1.7 + j * 0.7, -0.03, 1.15, 2.3 + j * 0.7, 0.03, j % 2 ? 0xf4ecd8 : 0xe9dcc0); }); T.add(w, [0, 0, 0], sails); sails.position.set(...T.at(mx, R.MILL.hub, mz - 1.55)); T.group.add(sails);
    }
    const [px, , pz] = R.PAD;
    { const k = kit(['solid']); k.lathe([[0, 1.3], [0.35, 1.3], [0.4, 1.2]], 0xb9b4a8, { n: 20, end: true }); k.lathe([[0.4, 0.9], [0.42, 0.9]], 0xd8604a, { n: 20, end: true }); k.lathe([[0.42, 0.62], [0.44, 0.62]], 0xf4ecd8, { n: 20, end: true }); T.add(k, [px, 0, pz]); T.solid(px - 1, pz - 1, px + 1, pz + 1, 0.4);
      const p = kit(['solid']); p.lathe([[0, 0.34], [0.9, 0.34], [1.15, 0.24], [1.22, 0.05]], 0xd8604a, { n: 14, end: true }); p.box(-0.2, 0.72, 0.33, 0.2, 0.8, 0.36, 0x1c1417); T.add(p, [px + 2.7, 0, pz + 0.6]); T.solid(px + 2.4, pz + 0.3, px + 3, pz + 0.9, 1.2); }
    T.lamp([px - 2.4, 0, pz + 0.6]);
    const rings = R.RINGS.map((q, i) => {
        const [nx, nz] = R.facing(i), g = new THREE.Group(), stuff = new THREE.MeshLambertMaterial({ color: LATER.clone(), emissive: LATER.clone(), emissiveIntensity: 0.35 }), m = new THREE.Mesh(new THREE.TorusGeometry(R.WIDE, 0.17, 8, 32), stuff); g.add(m);
        const k = kit(['solid']), down = Math.max(SEA - 1.5, -4) - q[1]; k.rod([0, -R.WIDE, 0], [0, Math.max(down, -q[1] - 4), 0], 0.05, 0x6f6d68, { n: 5 }); T.add(k, [0, 0, 0], g); g.position.set(...T.at(...q)); g.rotation.y = Math.atan2(nx, nz); T.group.add(g); return { g, m, stuff };
    });
    const drone = droneOf(0xffb52e); drone.scale.setScalar(1.15); drone.rotation.order = 'YXZ';
    const parcel = drawn((() => { const k = kit(['solid']); k.box(-0.16, -0.32, -0.13, 0.16, -0.1, 0.13, 0xc9a06a, { bevel: 0.02 }); k.box(-0.03, -0.325, -0.135, 0.03, -0.095, 0.135, 0xd8604a); return k; })()).group; drone.add(parcel);
    const trees = c.trees(T.X, T.Z, 90).map(t => ({ x: t.pos[0] - T.X, z: t.pos[2] - T.Z, y: t.pos[1] - T.Y, h: t.height, r: t.radius }));
    // the paper on the glass: which ring, how long, and which way it is if it is not before one
    const hud = Object.assign(document.createElement('div'), { id: 'rings-hud' }); hud.innerHTML = '<style>#rings-hud { position: fixed; inset: 0; z-index: 30; pointer-events: none; display: none; font: 700 22px/1.2 var(--read); color: #fff; text-shadow: 0 1px 6px rgba(0,0,0,.7); } #rings-hud.on { display: block; } #rings-hud p { position: absolute; top: 14px; left: 0; right: 0; margin: 0; text-align: center; } #rings-hud p b { font-size: 34px; font-variant-numeric: tabular-nums; } #rings-hud p b.late { color: #ff8a6a; } #rings-hud small { display: block; font: 600 14px/1.5 var(--read); } #rings-hud i { position: absolute; left: 0; top: 0; width: 0; height: 0; border: 13px solid transparent; border-bottom: 26px solid #ffc94d; border-top: 0; margin: -13px; } #rings-hud button { position: absolute; bottom: 22px; left: 50%; transform: translateX(-50%); pointer-events: auto; min-height: 44px; padding: 6px 22px; color: #fff3d6; background: rgba(8, 13, 20, 0.82); border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 9px; font: 600 15px/1.2 var(--read); cursor: pointer; } body.piloting .adv-panel, body.piloting #corner, body.piloting #bar, body.piloting #minimap, body.piloting #quest { visibility: hidden; } body.isle.piloting #notice { top: 92px; }</style><p><b></b><small></small></p><i></i><button type="button">Land</button>';
    document.body.append(hud); const [clock, note, arrow, land] = ['p b', 'p small', 'i', 'button'].map(q => hud.querySelector(q));
    let d = null, next = 0, time = 0, begun = false, aim = [0, 0], press = false, touch = matchMedia('(pointer: coarse)').matches, turned = 0, best = null, cam = null, told = 0; const keys = new Set(), eye = new THREE.Vector3(), look = new THREE.Vector3(), v = new THREE.Vector3();
    try { best = +localStorage.getItem(KEPT) || null; } catch { /* not kept here */ }
    const paint = () => rings.forEach((o, i) => { const col = i < next ? GONE : i === next ? NEXT : LATER; o.stuff.color.copy(col); o.stuff.emissive.copy(col); o.stuff.emissiveIntensity = i === next ? 0.9 : i < next ? 0.25 : 0.12; });
    const rest = () => { drone.position.set(...T.at(px, 0.62, pz)); drone.rotation.set(0, 0, 0); };
    rest(); paint();
    function begin() {
        d = R.start(); next = 0; time = 0; begun = false; aim = [0, 0]; press = false; keys.clear(); eye.set(...T.at(d.at[0], d.at[1] + 1.4, d.at[2] + 4)); look.set(...T.at(d.at[0], d.at[1], d.at[2] - 4));
        hud.classList.add('on'); document.body.classList.add('piloting'); document.activeElement?.blur?.(); paint();
        c.notice(touch ? 'Your finger steers. Straight ahead it hurries of itself.' : 'Point where it is to go. Hold the button down, or Space, to hurry. The clock starts at the first ring.');
    }
    function end() { d = null; hud.classList.remove('on'); document.body.classList.remove('piloting'); rest(); next = 0; paint(); }
    function arrived() {
        const t = time, first = best === null || t < best; end(); if (first) { best = t; try { localStorage.setItem(KEPT, String(t)); } catch { /* not kept here */ } }
        if (t > R.LIMIT) { c.cue('ui_denied'); c.notice(`Delivered in ${t.toFixed(1)} seconds. The card says: “Late post is returned to the sender.” (It has to be there in ${R.LIMIT}.)`); return; }
        T.solve(`Delivered in ${t.toFixed(1)} seconds${first ? ', your best' : ''}. The letter is for you. It is dated tomorrow, and it says: “Thank you. We knew you would.”`, { coins: 60, things: { 'f.racks': 1 } }, 'a set of store racks and 60 coins');
    }
    const hits = (p) => {   // what it flies into: the ground, the sea, the mill, a tree
        if (p[1] < Math.max(c.groundAt(T.X + p[0], T.Z + p[2]) - T.Y, SEA) + R.BODY) return true;
        const [high, wide] = R.MILL.tower; if (p[1] < high + 3 && Math.hypot(p[0] - mx, p[2] - (mz - 4)) < wide + R.BODY) return true;
        return trees.some(t => { const q = Math.hypot(p[0] - t.x, p[2] - t.z), y = p[1] - t.y; return q < 0.45 && y < t.h || Math.hypot(q, (y - t.h * 0.7) * 0.9) < t.r * 0.72; });
    };
    // one's hands on it: while it flies nothing else hears them
    const mine = (e) => d && !hud.contains(e.target), stop = (e) => { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
    const point = (e) => { const half = Math.min(innerWidth, innerHeight) * 0.42; aim = [(e.clientX - innerWidth / 2) / half, -(e.clientY - innerHeight / 2) / half]; };
    addEventListener('pointerdown', (e) => { touch = e.pointerType === 'touch'; if (!mine(e)) return; point(e); press = true; stop(e); }, true);
    addEventListener('pointermove', (e) => { if (!mine(e)) return; if (e.pointerType !== 'touch' || press) point(e); stop(e); }, true);
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (!mine(e)) return; press = false; if (e.pointerType === 'touch') aim = [0, 0]; stop(e); }, true);
    addEventListener('keydown', (e) => { if (!d) return; if (e.key === 'Escape') { end(); stop(e); return; } keys.add(e.key.toLowerCase()); stop(e); }, true);
    addEventListener('keyup', (e) => { keys.delete(e.key.toLowerCase()); if (d) stop(e); }, true);
    addEventListener('blur', () => { keys.clear(); press = false; });
    land.addEventListener('click', (e) => { e.stopPropagation(); end(); });
    const on = (...k) => (k.some(q => keys.has(q)) ? 1 : 0), dead = (n) => Math.sign(n) * Math.max(0, Math.abs(n) - 0.07) / 0.93;
    let robot = false;
    function hands() {
        if (robot) return R.pilot(d, next, true);
        const kt = on('d', 'arrowright') - on('a', 'arrowleft'), kc = on('w', 'arrowup') - on('s', 'arrowdown'), used = kt || kc || turned > 0; if (kt || kc) turned = 0.6;
        const turn = used ? kt : dead(aim[0]), climb = used ? kc * 0.8 : dead(aim[1]);
        return { turn, climb, fast: touch ? Math.abs(turn) < 0.3 : press || !!on(' ', 'shift') };
    }
    return T.outside({
        flying: () => !!d,
        view(camera) {   // its eye, in place of one's own
            if (!d) return false;
            camera.position.copy(eye); camera.up.set(Math.sin(-d.roll * 0.35), Math.cos(d.roll * 0.35), 0).applyAxisAngle(v.set(0, 1, 0), d.yaw); camera.lookAt(look); camera.up.set(0, 1, 0); camera.updateMatrixWorld(); cam = camera; return true;
        },
        frame(seconds, now, one) {
            sails.rotation.z = now * 0.55; (drone.userData.rotors ?? []).forEach((r, i) => { r.rotation.y += (i % 2 ? -1 : 1) * seconds * (d ? 60 : 4); });
            rings.forEach((o, i) => o.m.scale.setScalar(d && i === next ? 1 + Math.sin(now * 6) * 0.03 : 1));
            if (d && !one) end();
            if (!d) return;
            turned = Math.max(0, turned - seconds);
            for (let left = Math.min(seconds, 0.12); left > 1e-4 && d; left -= 1 / 60) {
                const dt = Math.min(left, 1 / 60), was = d; d = R.fly(d, hands(), dt); if (begun) time += dt;
                if (R.through(next, was.at, d.at)) { begun = true; next++; c.cue(next === R.RINGS.length ? 'puzzle_done' : 'ui_find'); paint(); if (next === R.RINGS.length) { arrived(); return; } }
                if (hits(d.at) || Math.hypot(d.at[0], d.at[2]) > 110 || d.at[1] > 45) { c.cue('drone_weld'); c.blink(); d = R.backAt(next); const s = Math.sin(d.yaw), q = Math.cos(d.yaw); eye.set(...T.at(d.at[0] + s * 4, d.at[1] + 1.4, d.at[2] + q * 4)); if (now - told > 6) { told = now; c.notice('It is put back at the last ring, and brushed off. The clock is not.'); } }
            }
            const s = Math.sin(d.yaw), q = Math.cos(d.yaw), k = Math.min(1, seconds * 7), far = 3.7, p = T.at(...d.at);
            eye.lerp(v.set(p[0] + s * far, p[1] + 1.15 - Math.sin(d.pitch) * 1.6, p[2] + q * far), k); look.lerp(v.set(p[0] - s * 6, p[1] + 0.45 + Math.sin(d.pitch) * 5, p[2] - q * 6), Math.min(1, seconds * 10));
            eye.y = Math.max(eye.y, c.sea + 0.4, c.groundAt(eye.x, eye.z) + 0.4);
            drone.position.set(...p); drone.rotation.set(d.pitch * 0.5 - d.speed * 0.012, d.yaw, d.roll);
            clock.textContent = begun ? time.toFixed(1) : 'Ready'; clock.classList.toggle('late', time > R.LIMIT); note.textContent = `Ring ${Math.min(next + 1, R.RINGS.length)} of ${R.RINGS.length}  ·  there in ${R.LIMIT} s${best ? `  ·  best ${best.toFixed(1)}` : ''}`;
            if (cam && next < R.RINGS.length) {   // the next ring, if it is out of sight: an arrow at the edge
                v.set(...T.at(...R.RINGS[next])).applyMatrix4(cam.matrixWorldInverse); const behind = v.z > 0, h = Math.tan(cam.fov * Math.PI / 360), x = v.x / (Math.abs(v.z) * h * cam.aspect || 1), y = v.y / (Math.abs(v.z) * h || 1), out = behind || Math.abs(x) > 0.92 || Math.abs(y) > 0.92;
                arrow.style.visibility = out ? '' : 'hidden'; if (out) { const a = Math.atan2(v.x, v.y || 1e-6), r = Math.min(innerWidth, innerHeight) * 0.33; arrow.style.transform = `translate(${innerWidth / 2 + Math.sin(a) * r}px, ${innerHeight / 2 - Math.cos(a) * r}px) rotate(${a}rad)`; }
            }
        },
        targets() {
            T.target('drone', 'A post drone', [px, 0, pz], 1.15, 1.2, [[T.solved() ? 'Fly it again' : 'Fly it', begin]], `A small drone with a parcel under it. The label: “Through all the rings, please, in ${R.LIMIT} seconds.”${best ? ` My best is ${best.toFixed(1)}.` : ''}`);
            T.target('box', 'A letterbox', [px + 2.7, 0, pz + 0.6], 0.4, 1.3, [['Look into it', () => c.notice('One letter. It is addressed to you, and it is stamped: “TO BE DELIVERED BY ADDRESSEE.”')]], 'A letterbox. It is taller than it needs to be, and it hums.');
            T.target('mill', 'A windmill', [mx, 0, mz - 4], 2.4, 9, [['Look at the mill', () => c.notice('It turns. There is no wind.')]], 'A windmill, turning. There is no wind.');
        },
        debug: { begin, end, state: () => d && { ...d, next, time }, robot: (v = true) => { robot = v; }, best: () => best, hits, trees },
    });
}
