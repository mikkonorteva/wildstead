// What every trial's view (…view.js) begins with: a group of its own on its island, places measured from the middle of
// it, things put up and what is solid of them, a board with words on, and somebody saying something. A new trial is a file
// of rules, a file for the screen, and a line in each of lands.js, trophies.js (two) and main.js makeTrial.
//
//   const T = stageOf('crows', c)     c: what main.js lends (makeTrial)
//       T.X, T.Z, T.Y the middle · T.at(x, y, z) · T.local() → oneself { x, z, y, yaw } from there, or null
//       T.add(kit, [x, y, z], to) · T.solid(x0, z0, x1, z1, high) · T.board(text, w, h) · T.lamp([x, y, z]) lit once it is done
//       T.bar() → { show(on), set([{ text, on, click }]) } a column of buttons at the side · T.somebody(look, x, z, yaw, hz) → { say(text), head() }
//       T.pointing({ on(), hit(ray), aim(what), act(what) }) what is pointed at in there, before anything else hears of it
//       T.target(key, name, [x, y, z], r, h, rows, look) · T.solve(says, what): what it is, in words (gives.js) · T.say(text, id, at, person)
import * as THREE from 'three';
import { drawn } from '../models/draw.js';
import { kit } from '../models/kit.js';
import { SPOTS } from '../isle/lands.js';
import { GIVES } from './gives.js';

const CSS = `.trial-bar { position: fixed; top: 38%; left: 14px; transform: translateY(-50%); z-index: 15; display: none; flex-direction: column; gap: 6px; padding: 7px; border-radius: 12px; background: rgba(8, 13, 20, 0.82); max-width: calc(100vw - 16px); color: #fff3d6; font: 600 14px/1.3 var(--read); }
.trial-bar.on { display: flex; } .trial-bar button { min-height: 44px; min-width: 116px; padding: 6px 14px; white-space: nowrap; color: #fff3d6; background: rgba(8, 13, 20, 0.82); border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 9px; font: 600 15px/1.2 var(--read); cursor: pointer; }
.trial-bar button.on { outline: 2px solid #ffc94d; background: rgba(255, 201, 77, 0.22); } .trial-bar button.go { background: #ffc94d; color: #1d1a12; } .trial-bar button:disabled { opacity: 0.45; cursor: default; }
@media (max-width: 760px) and (orientation: portrait) { .trial-bar { top: auto; bottom: 192px; left: 8px; right: 62px; transform: none; flex-flow: row wrap; align-items: center; width: fit-content; } .trial-bar button { min-width: 0; padding: 4px 10px; font-size: 13px; } }
@media (max-height: 500px) { .trial-bar { top: 36%; padding: 4px; gap: 3px; } .trial-bar button { min-height: 34px; min-width: 96px; padding: 2px 9px; font-size: 13px; } }`;
const OFF = new THREE.Color(0x4a4640), LIT = new THREE.Color(0xffd36a);
export function stageOf(id, c, mark = 'trial.' + id) {
    const [X, Z] = SPOTS[id], Y = c.groundAt(X, Z), group = new THREE.Group(), fixed = [], out = [], lamps = [], folk = [], bars = []; c.scene.add(group);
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
        bar() {
            if (!document.querySelector('#trial-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'trial-css', textContent: CSS }));
            const root = Object.assign(document.createElement('div'), { className: 'trial-bar' }); document.body.append(root); let list = [];
            const b = { root, show(on) { root.classList.toggle('on', on && !c.first()); }, set(next) { if (next.length !== root.querySelectorAll('button').length) { for (const q of root.querySelectorAll('button')) q.remove(); next.forEach((_, i) => { const q = Object.assign(document.createElement('button'), { type: 'button' }); q.addEventListener('click', (e) => { e.stopPropagation(); list[i]?.click(); }); root.append(q); }); } list = next; root.querySelectorAll('button').forEach((q, i) => { q.textContent = list[i].text; q.className = `${list[i].on ? 'on' : ''}${list[i].go ? ' go' : ''}`; q.disabled = !!list[i].off; }); } };
            bars.push(b); return b;
        },
        somebody(look, x, z, yaw = Math.PI, hz = 300, who = `trial.${id}.${folk.length}`, size = 1) { const f = { look, x, z, yaw, hz, who, size, person: null, head: () => T.at(f.x, 1.95 * size, f.z), say: (text) => c.speak(text, who, f.head, f.person, hz) }; folk.push(f); return f; },
        pointing({ on, hit, aim = () => {}, act }) {
            const caster = new THREE.Raycaster(), nd = new THREE.Vector2(), ours = (e) => on() && e.target === c.canvas && !c.first(); let down = null;
            const at = (e) => { const r = c.canvas.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); caster.setFromCamera(nd, c.camera()); const { origin: o, direction: d } = caster.ray; return hit([o.x - X, o.y - Y, o.z - Z], [d.x, d.y, d.z]); };
            addEventListener('pointermove', (e) => { if (ours(e) && !e.buttons) aim(at(e)); }, true);
            addEventListener('pointerdown', (e) => { down = ours(e) && e.button === 0 ? [e.clientX, e.clientY] : null; if (e.pointerType === 'touch' && on()) aim(null); }, true);
            addEventListener('pointerup', (e) => { if (!down || !ours(e)) return; const still = Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 7; down = null; const q = still ? at(e) : null; if (q === null) return; c.unclick(); act(q); if (e.pointerType === 'touch') aim(null); }, true);
        },
        solved: () => c.has(mark),
        solve(says, what) { const new_ = !T.solved(); c.cue('puzzle_done'); if (new_) c.mark(mark, GIVES[mark]); c.notice(new_ ? `${says} In your bag: ${what}.` : says); },
        // said over a head that is at a place, by nobody in particular if no person is given
        say: (text, who, head, person = null, hz = 300) => c.speak(text, who, head, person, hz),
        view: (x, z, far, more = {}) => c.show([X + x, Y + 0.5, Z + z], far, more),
        // the outside of a view: here, whether one is on the island · frame(seconds, now, one), targets(one)
        outside: (v) => ({ ...v, solids: () => [...fixed, ...(v.solids?.() ?? [])], frame(seconds, now, here) { const one = here ? T.local() : null; group.visible = here || !c.me(); for (const m of lamps) m.material.color.lerp(T.solved() ? LIT : OFF, Math.min(1, seconds * 3)); for (const f of here ? folk : []) { if (!f.person && (f.person = c.person(f.look))) { group.add(f.person.root); f.person.root.scale.multiplyScalar(f.size); } if (!f.person) continue; f.person.root.position.set(...T.at(f.x, 0, f.z)); f.person.root.rotation.y = f.yaw; f.person.move('Idle'); f.person.update(seconds); } if (!one) for (const b of bars) b.show(false); v.frame(seconds, now, one); }, targets() { out.length = 0; const one = T.local(); if (one) v.targets(one); return out; } }),
    };
    return T;
}
export const glow = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: opacity < 1, opacity, depthWrite: opacity === 1, side: THREE.DoubleSide });
