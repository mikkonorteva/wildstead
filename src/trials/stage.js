// What every trial's view (…view.js) begins with: a group of its own on its island, places measured from the middle of
// it, things put up and what is solid of them, a board with words on, and somebody saying something. A new trial is a file
// of rules, a file for the screen, and a line in each of lands.js, trophies.js (two) and main.js makeTrial.
//
//   const T = stageOf('crows', c)     c: what main.js lends (makeTrial)
//       T.X, T.Z, T.Y the middle · T.at(x, y, z) · T.local() → oneself { x, z, y, yaw } from there, or null
//       T.add(kit, [x, y, z], to) · T.solid(x0, z0, x1, z1, high) · T.board(text, w, h) · T.lamp([x, y, z]) lit once it is done
//       T.target(key, name, [x, y, z], r, h, rows, look) · T.solve(says, gives, what) · T.say(text, id, at, person)
import * as THREE from 'three';
import { drawn } from '../models/draw.js';
import { kit } from '../models/kit.js';
import { SPOTS } from '../isle/lands.js';

const OFF = new THREE.Color(0x4a4640), LIT = new THREE.Color(0xffd36a);
export function stageOf(id, c) {
    const [X, Z] = SPOTS[id], Y = c.groundAt(X, Z), group = new THREE.Group(), fixed = [], out = [], lamps = []; c.scene.add(group);
    const T = {
        X, Z, Y, group, fixed,
        at: (x, y, z) => [X + x, Y + y, Z + z],
        local() { const m = c.me(); return m && { x: m.at[0] - X, y: m.at[1] - Y, z: m.at[2] - Z, yaw: m.yaw }; },
        add(k, [x, y, z] = [0, 0, 0], to = group) { const g = drawn(k).group; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); if (to === group) g.position.set(X + x, Y + y, Z + z); else g.position.set(x, y, z); to.add(g); return g; },
        box: (x0, z0, x1, z1, high = 1.2) => ({ outline: [[X + x0, Z + z0], [X + x1, Z + z0], [X + x1, Z + z1], [X + x0, Z + z1]], base: Y - 1, top: Y + high, box: [X + x0, Z + z0, X + x1, Z + z1] }),
        solid(...q) { fixed.push(T.box(...q)); },
        board(text, w = 2, h = 0.6, { ground = '#efe3c6', ink = '#2f3a38', size = 0.46 } = {}) {
            const e = Object.assign(document.createElement('canvas'), { width: 512, height: Math.round(512 * h / w) }), g = e.getContext('2d'), rows = text.split('\n');
            g.fillStyle = ground; g.fillRect(0, 0, e.width, e.height); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(e.height * size / rows.length ** 0.8)}px Georgia, serif`;
            rows.forEach((r, i) => g.fillText(r, 256, e.height * (i + 0.53) / rows.length, 490));
            const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t }));
        },
        lamp([x, y, z]) { const k = kit(['solid']); k.rod([0, 0, 0], [0, 1.4, 0], 0.05, 0x33353a); T.add(k, [x, y, z]); const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), new THREE.MeshBasicMaterial({ color: OFF.clone(), toneMapped: false })); m.position.set(X + x, Y + y + 1.52, Z + z); group.add(m); lamps.push(m); },
        target(key, name, [x, y, z], r, h, rows, look) { out.push({ kind: 'puzzle', key: `trial.${id}.${key}`, name, at: [X + x, Y + y, Z + z], r, h, rows, look }); },
        solved: () => c.has('trial.' + id),
        solve(says, gives, what) { const new_ = !T.solved(); c.cue('puzzle_done'); if (new_) c.mark('trial.' + id, gives); c.notice(new_ ? `${says} In your bag: ${what}.` : says); },
        // said over a head that is at a place, by nobody in particular if no person is given
        say: (text, who, head, person = null, hz = 300) => c.speak(text, who, head, person, hz),
        view: (x, z, far, more = {}) => c.show([X + x, Y + 0.5, Z + z], far, more),
        // the outside of a view: here, whether one is on the island · frame(seconds, now, one), targets(one)
        outside: (v) => ({ ...v, solids: () => [...fixed, ...(v.solids?.() ?? [])], frame(seconds, now, here) { const one = here ? T.local() : null; group.visible = here || !c.me(); for (const m of lamps) m.material.color.lerp(T.solved() ? LIT : OFF, Math.min(1, seconds * 3)); v.frame(seconds, now, one); }, targets() { out.length = 0; const one = T.local(); if (one) v.targets(one); return out; } }),
    };
    return T;
}
export const glow = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: opacity < 1, opacity, depthWrite: opacity === 1, side: THREE.DoubleSide });
