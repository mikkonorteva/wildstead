// AN ISLAND IS DONE, and one is to know it (Mikko 27.12.2026: "kun suorittaa saaren, niin se on todella antikliimaksi").
// The same for every island, whatever was done there: the view comes round to one's face, the trophy comes down out of
// the sky in a shaft of light, one cheers, there are fireworks, the guitar has a piece of its own for it, and what one
// has won is said in large letters, till one has had enough of it.
//
//   const F = finale({ scene, me, view, clear, cue, song, cheer, nameOf })
//       view: { get(), set(from, to), put(was) } the camera's place, and how it is had back · clear(from, aim, far): how far one sees
//       song(): the guitar's · cheer(): one does · nameOf(id): what a thing is called
//   F.play(trophy, gives, [had, of])   → a promise, kept when it has been looked at · F.on() · F.frame(seconds) · F.done()
import * as THREE from 'three';
import { kit } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { lamp as lampOf } from '../lamps.js';
import { TROPHY_MODELS } from '../models/trophies.js';

const T = { down: 0.7, landed: 2.5, title: 2.6, card: 3.5, may: 1.6, most: 60 };   // when what happens (seconds)
const BURSTS = [0xffd36a, 0xff7a6a, 0x7fe0d0, 0xc9a2ff, 0xfff3cf, 0x8fd0ff], PAPER = [0xffd36a, 0xe5604a, 0x5fc7b4, 0xb899eb, 0xf7efd8, 0x4c9fd8];
const el = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
const smooth = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
const SPARKS = 1400, BITS = 170;
let dot = null;
function round() { if (dot) return dot; const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(0.35, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return (dot = new THREE.CanvasTexture(c)); }

export function finale({ scene, me, view, clear, cue, song, cheer, nameOf }) {
    let now = null;
    // ---------- sparks: rockets, and what comes of them ----------
    const at = new Float32Array(SPARKS * 3), go = new Float32Array(SPARKS * 3), hue = new Float32Array(SPARKS * 4), tone = new Float32Array(SPARKS * 3), life = new Float32Array(SPARKS), most = new Float32Array(SPARKS); let next = 0;
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(at, 3)); geo.setAttribute('color', new THREE.BufferAttribute(hue, 4));
    const sparks = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.8, map: round(), vertexColors: true, transparent: true, depthWrite: false, fog: false })); sparks.frustumCulled = false; sparks.visible = false; scene.add(sparks);
    const col = new THREE.Color();
    function spark(p, v, colour, lasts) { const i = next = (next + 1) % SPARKS; at.set(p, i * 3); go.set(v, i * 3); col.setHex(colour); tone.set([col.r, col.g, col.b], i * 3); life[i] = most[i] = lasts; }
    function burst(p, colour, n, fast) { for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, q = fast * (0.86 + Math.random() * 0.28); spark(p, [Math.cos(a) * r * q, y * q, Math.sin(a) * r * q], i % 5 ? colour : 0xfff6dc, 1.3 + Math.random() * 0.7); } }
    // ---------- paper ----------
    const bits = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.15, 0.09), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), BITS); bits.frustumCulled = false; bits.visible = false; scene.add(bits);
    const bit = Array.from({ length: BITS }, () => ({ p: [0, -99, 0], v: [0, 0, 0], a: Math.random() * 6, s: 2 + Math.random() * 5 })), O = new THREE.Object3D();
    for (let i = 0; i < BITS; i++) bits.setColorAt(i, col.setHex(PAPER[i % PAPER.length]));
    // ---------- the shaft of light ----------
    const shaftGeo = new THREE.CylinderGeometry(0.45, 1.25, 26, 28, 1, true); { const p = shaftGeo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = p.getY(i) > 0 ? 0 : 1; c.set([k, k * 0.86, k * 0.55], i * 3); } shaftGeo.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
    const shaft = new THREE.Mesh(shaftGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); shaft.visible = false; scene.add(shaft);
    const lamp = lampOf(0xffd894, 0, 14, 1.4); scene.add(lamp);
    // ---------- what is said ----------
    const box = el('div', ''); box.id = 'finale'; box.hidden = true; document.body.append(box);
    const enough = (e) => { if (!now) return; e.preventDefault?.(); e.stopImmediatePropagation(); if (now.t > T.card + 0.4) done(); else if (now.t > T.may) now.t = Math.max(now.t, T.card); };
    // (nothing else hears of a key or a click while it lasts)
    addEventListener('keydown', (e) => { if (!now) return; if (['Enter', ' ', 'Escape'].includes(e.key) && !e.repeat) enough(e); else e.stopImmediatePropagation(); }, true);
    for (const what of ['pointerdown', 'pointerup', 'click', 'contextmenu', 'wheel']) addEventListener(what, (e) => { if (!now) return; if (what === 'click') enough(e); else e.stopImmediatePropagation(); }, { capture: true, passive: true });
    function write(t, gives, [had, of]) {
        box.replaceChildren(); const title = el('div', 'finale-title'), card = el('div', 'finale-card'), row = el('div', 'finale-gifts');
        title.append(el('strong', '', t.island), el('span', '', had >= of ? 'the last of them' : 'done'));
        const coins = gives.coins ?? 0; if (coins) { const c = el('b', 'coins', '0 coins'); c.dataset.to = coins; row.append(c); }
        for (const [id, n] of Object.entries(gives.things ?? {})) row.append(el('b', '', `${nameOf(id)}${n > 1 ? ' × ' + n : ''}`));
        const b = el('button', '', 'Carry on'); b.type = 'button';
        card.append(el('small', '', `New trophy  ·  ${had} of ${of}`), el('h2', '', t.name), el('p', '', t.note), row, b);
        box.append(title, card);
    }
    const words = () => { const c = box.querySelector('.coins'); if (!c) return; const n = Math.round(c.dataset.to * smooth((now.t - T.card - 0.2) / 1.1)); if (c.textContent !== `${n} coins`) c.textContent = `${n} coins`; };

    function play(t, gives = {}, count = [1, 1], quiet = false) {   // (quiet: a dark island — no cheering, no confetti and nothing let off)
        const m = me(); if (!m || now) return Promise.resolve();
        const k = kit(['solid', 'glow']); TROPHY_MODELS[t.kind](k, 1); const { group } = drawn(k, {}); group.traverse(o => { if (o.isMesh) o.receiveShadow = false; }); scene.add(group);
        const y = m.at[1], was = view.get(), wide = innerWidth / innerHeight, tall = wide < 0.9, far = 8.8 * Math.max(1, 1.05 / wide), head = [m.at[0], y + 1.9, m.at[2]];
        // from the front of one, or the nearest side of that from which nothing is in the way
        const first = Math.atan2(was.from.x - head[0], was.from.z - head[2]), turns = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, Math.PI].map(d => { const a = first + d; return [a, Math.min(far, clear(head, [Math.sin(a) * 0.98, 0.2, Math.cos(a) * 0.98], far)) - Math.abs(d) * 0.35]; }).sort((a, b) => b[1] - a[1]);
        const turn = turns[0][0], reach = Math.max(3.4, Math.min(far, clear(head, [Math.sin(turn) * 0.98, 0.2, Math.cos(turn) * 0.98], far) - 0.3));
        m.cine = true; m.goal = null; m.route = null; m.then = null; m.yaw = turn + Math.PI;
        write(t, gives, count); box.hidden = false; box.className = ''; document.body.classList.add('finale'); lamp.position.set(m.at[0] + Math.sin(turn) * 2.6, y + 3, m.at[2] + Math.cos(turn) * 2.6);
        for (const b of bit) b.p[1] = -99; life.fill(0); hue.fill(0); sparks.visible = bits.visible = shaft.visible = true;
        song(); cue('chime');
        return new Promise(kept => { now = { t: 0, tall, kept, was, m, turn, reach, y, group, rockets: [], quiet, shot: 0, next: T.landed, step: 0 }; });
    }
    function done() {
        if (!now || now.out) return; now.out = 0.0001; box.classList.add('out'); cue('ui_coins');
    }
    function end() {
        const n = now; now = null; scene.remove(n.group); n.group.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); lamp.intensity = 0;
        sparks.visible = bits.visible = shaft.visible = false; box.hidden = true; document.body.classList.remove('finale'); n.m.cine = false; if (me() === n.m) view.put(n.was); n.kept();
    }
    function frame(seconds) {
        if (!now) return; const n = now, dt = Math.min(0.1, seconds), m = n.m; n.t += dt;
        if (me() !== m || n.t > T.most) { end(); return; }
        const t = n.t, [x, , z] = m.at, y = n.y;
        // the view: in, and then slowly round
        const u = smooth(t / 1.5), a = n.turn + Math.max(0, t - 1) * 0.055, R = n.reach, up = 0.95 + smooth((t - 1) / 3) * 0.35, F = n.was.from, G = n.was.to, to = [x, y + (n.tall ? 0.75 : 2.3), z], from = [x + Math.sin(a) * R, y + up + 0.7, z + Math.cos(a) * R], mix = (p, q) => p + (q - p) * u;
        view.set([mix(F.x, from[0]), mix(F.y, from[1]), mix(F.z, from[2])], [mix(G.x, to[0]), mix(G.y, to[1]), mix(G.z, to[2])]);
        // the trophy: down from the sky, over one's head; at the end it is taken
        const fall = smooth((t - T.down) / (T.landed - T.down)), hang = y + 2.42 + (1 - fall) * 9 + Math.sin(t * 1.7) * 0.05 * fall; n.out = n.out ? n.out + dt : 0; const take = smooth(n.out / 0.55);
        n.group.position.set(x, hang - take * 1.3, z); n.group.rotation.y = a + Math.sin(t * 0.6) * 0.35 + (1 - fall) * 7 + take * 5; n.group.scale.setScalar(Math.max(0.001, 1.12 * (0.35 + 0.65 * fall) * (1 - take)));
        shaft.position.set(x, y + 13, z); shaft.material.opacity = 0.13 * smooth(t / 0.8) * (1 - take) * (t > T.landed ? 0.55 + 0.45 * Math.exp((T.landed - t) * 2) : 1); lamp.intensity = 20 * fall * (1 - take);
        if (n.step === 0 && t > T.landed - 0.25) { n.step = 1; if (!n.quiet) cheer(); }
        if (n.step === 1 && t > T.landed) {
            n.step = 2; cue('puzzle_done');
            if (!n.quiet) bit.forEach((b, i) => { const q = i * 2.4, r = 0.6 + Math.random() * 3.4; b.p = [x + Math.cos(q) * r, y + 5.5 + Math.random() * 5, z + Math.sin(q) * r]; b.v = [(Math.random() - 0.5) * 0.8, -0.9 - Math.random() * 0.9, (Math.random() - 0.5) * 0.8]; });
        }
        if (n.step === 2 && t > T.landed + 2.7) { n.step = 3; if (!n.quiet) cheer(); }
        box.classList.toggle('titled', t > T.title); box.classList.toggle('carded', t > T.card); words();
        // the fireworks: behind one, where the view looks, a good many to begin with and then now and again
        if (t > n.next && !n.quiet && !n.out && t < 24) {
            n.shot++; n.next = t + (n.shot < 9 ? 0.42 + Math.random() * 0.3 : 1.6 + Math.random() * 1.6); const side = a + Math.PI + (n.shot % 2 ? 1 : -1) * (0.16 + Math.random() * (n.tall ? 0.12 : 0.42)), d = 26 + Math.random() * 14;
            n.rockets.push({ p: [x + Math.sin(side) * d, y + 0.5, z + Math.cos(side) * d], v: 13 + Math.random() * 5, till: 0.75 + Math.random() * 0.3, colour: BURSTS[n.shot % BURSTS.length] });
        }
        n.rockets = n.rockets.filter(r => { r.till -= dt; r.p[1] += r.v * dt; r.v -= 7 * dt; spark([...r.p], [(Math.random() - 0.5) * 0.6, -1.5, (Math.random() - 0.5) * 0.6], 0xffc46a, 0.35); if (r.till > 0) return true; burst([...r.p], r.colour, 110, 7.5 + Math.random() * 3); cue('firework', [...r.p]); return false; });
        for (let i = 0; i < SPARKS; i++) {
            if (life[i] <= 0) { hue[i * 4 + 3] = 0; continue; }
            life[i] -= dt; const drag = Math.exp(-dt * 1.5), k = Math.max(0, life[i] / most[i]), b = Math.min(1, k * 1.7); go[i * 3 + 1] -= 3.2 * dt;
            for (let c = 0; c < 3; c++) { go[i * 3 + c] *= drag; at[i * 3 + c] += go[i * 3 + c] * dt; hue[i * 4 + c] = tone[i * 3 + c]; }
            hue[i * 4 + 3] = b;
        }
        geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
        bit.forEach((b, i) => { b.a += b.s * dt; if (b.p[1] > y + 0.05) { b.p[0] += (b.v[0] + Math.sin(b.a) * 0.5) * dt; b.p[1] += b.v[1] * dt; b.p[2] += (b.v[2] + Math.cos(b.a * 0.8) * 0.5) * dt; O.rotation.set(b.a, b.a * 0.7, b.a * 0.3); } else O.rotation.set(Math.PI / 2, 0, b.a); O.position.set(...b.p); O.updateMatrix(); bits.setMatrixAt(i, O.matrix); }); bits.instanceMatrix.needsUpdate = true;
        if (n.out > 0.75) end();
    }
    // (what is first seen here, to be made ready beforehand: main.js)
    const sample = () => { const k = kit(['solid', 'glow']); TROPHY_MODELS[Object.keys(TROPHY_MODELS)[0]](k, 1); return [sparks, bits, shaft, drawn(k, {}).group]; };
    return { play, frame, on: () => !!now, done, sample };
}
