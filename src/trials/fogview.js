// The Fog on the screen (its rules: fog.js): a white lid over the moor, open only round one's own feet. Where a sound
// comes from, the edge of the opening grows light. What is in there one sees when one stands before it.
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { stageOf } from './stage.js';
import * as R from './fog.js';

const LID = 2.7, COLOR = [0xffb347, 0xffe27a, 0x9fe6a0, 0x8fd0ff, 0xff8fb0], SIZE = [1.35, 1.08, 0.84, 0.64, 0.74], NAME = ['The largest bell', 'A large bell', 'A small bell', 'The smallest bell'];
export function fogView(c) {
    const T = stageOf('fog', c), r = rng(12);
    const bellKit = (size, hex, post) => { const k = kit(['solid']), y = 1.72, q = size * 0.36; if (post) { for (const x of [-0.55, 0.55]) k.box(x - 0.06, 0, -0.06, x + 0.06, 2.05, 0.06, 0x6d543c, { bevel: 0.01 }); k.box(-0.72, 1.98, -0.08, 0.72, 2.12, 0.08, 0x6d543c, { bevel: 0.02 }); } k.lathe([[y - q * 1.35, q], [y - q * 1.2, q * 0.92], [y - q * 0.5, q * 0.66], [y - 0.05, q * 0.5], [y + 0.04, q * 0.2]], 0xd9a441, { n: 14, end: true }); k.lathe([[y - q * 1.34, q * 1.02], [y - q * 1.22, q * 1.02]], hex, { n: 14, start: true, end: true }); k.lathe([[y - q * 1.55, q * 0.05], [y - q * 1.45, q * 0.2], [y - q * 1.25, q * 0.12]], 0x3a322c, { n: 8, start: true, end: true }); k.rod([0, y, 0], [0, 1.99, 0], 0.03, 0x3a322c); return k; };
    const bells = R.NOTES.map((_, i) => { const g = new THREE.Group(); T.add(bellKit(SIZE[i], COLOR[i], true), [0, 0, 0], g); T.group.add(g); return { g, swing: 0 }; }), fifth = new THREE.Group(); T.add(bellKit(SIZE[4], 0x6d6a74, false), [0, -0.35, 0], fifth); T.group.add(fifth);
    const pools = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(), k = kit(['solid']); k.lathe([[0.02, R.MIRE + 0.1], [0.05, R.MIRE]], 0x5a4a34, { n: 16, wobble: 0.1, seed: i, end: 0x4a5a3c }); k.lathe([[0.051, R.MIRE - 0.35], [0.06, R.MIRE - 0.4]], 0x2f3a30, { n: 14, wobble: 0.12, seed: i + 9, end: 0x26302a }); for (let j = 0; j < 9; j++) { const a = r() * 6.3, x = Math.cos(a) * R.MIRE, z = Math.sin(a) * R.MIRE; k.rod([x, 0, z], [x + (r() - 0.5) * 0.2, 0.5 + r() * 0.5, z], 0.02, 0x7a8a4a, { n: 4 }); k.rod([x, 0.62, z], [x, 0.8, z], 0.045, 0x5a3a24, { n: 5 }); } T.add(k, [0, 0, 0], g); T.group.add(g); return g; });
    { const [x, z] = [R.START[0] - 2.6, R.START[1] + 0.2], b = T.board('FROM THE LOWEST\nTO THE HIGHEST', 1.9, 0.72, { size: 0.42 }); b.position.set(...T.at(x, 1.1, z + 0.06)); T.group.add(b); const k = kit(['solid']); for (const s of [-0.8, 0.8]) k.box(s - 0.05, 0, -0.05, s + 0.05, 1.45, 0.05, 0x8a6a48); k.box(-1, 0.72, 0, 1, 1.48, 0.05, 0x8a6a48); T.add(k, [x, 0, z]); T.solid(x - 1, z - 0.1, x + 1, z + 0.15, 1.4); }
    { const k = kit(['solid']); for (let i = 0; i < 230; i++) { const x = (r() - 0.5) * 30, z = (r() - 0.5) * 25, q = 0.13 + r() * 0.17; if (Math.hypot(x, z - R.START[1]) < 2.2) continue; const hue = [0x9a6fae, 0xb58ac0, 0x8a9a55][Math.floor(r() * 3)]; for (let j = 0; j < 9; j++) { const a = j * 2.4 + r(), e = q * (0.5 + r() * 0.9), h = q * (1.1 + r()), b = [x + Math.cos(a) * e * 0.4, h * 0.5, z + Math.sin(a) * e * 0.4]; k.rod([x, 0, z], b, 0.022, 0x5f7a45, { n: 3 }); k.rod(b, [x + Math.cos(a) * e, h, z + Math.sin(a) * e], 0.05, shade(hue, 0.85 + r() * 0.3), { n: 4, tip: 0.015 }); } } T.add(k); }   // heather
    T.lamp([R.START[0] + 2.4, 0, R.START[1] + 0.2]);
    // The lid: each point of it is as thick as the ground one would see through it is far from one's feet.
    const U = { uMe: { value: new THREE.Vector2() }, uMid: { value: new THREE.Vector2(T.X, T.Z) }, uY: { value: T.Y + 0.7 }, uTime: { value: 0 }, uLift: { value: 0 }, uFog: { value: new THREE.Color(0xe9eef0) }, uArc: { value: Array.from({ length: 3 }, () => new THREE.Vector4(1, 0, 0.5, 0)) }, uHue: { value: Array.from({ length: 3 }, () => new THREE.Color()) } };
    const lid = new THREE.Mesh(new THREE.PlaneGeometry(110, 110).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: U,
        vertexShader: 'varying vec3 vP; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
        fragmentShader: `varying vec3 vP; uniform vec2 uMe, uMid; uniform float uY, uTime, uLift; uniform vec3 uFog; uniform vec4 uArc[3]; uniform vec3 uHue[3];
            float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
            float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
            void main() {
                vec3 d = vP - cameraPosition; float t = (uY - cameraPosition.y) / min(d.y, -0.0001); vec2 g = (cameraPosition + d * t).xz;
                float w = n(g * 0.35 + uTime * vec2(0.13, 0.07)) * 0.6 + n(g * 0.9 - uTime * vec2(0.09, 0.16)) * 0.4;
                vec2 v = g - uMe; float l = length(v), a = smoothstep(${(R.SIGHT - 0.9).toFixed(1)}, ${(R.SIGHT + 0.9).toFixed(1)}, l + (w - 0.5) * 1.1);
                vec2 m = g - uMid; float o = 1.0 - smoothstep(18.0, 27.0, length(m * vec2(0.86, 1.0)) + (w - 0.5) * 7.0);
                vec3 col = uFog * (0.9 + 0.16 * w); float lift = 0.0;
                for (int i = 0; i < 3; i++) { float along = acos(clamp(dot(v / max(l, 0.001), uArc[i].xy), -1.0, 1.0)); float s = uArc[i].w * (1.0 - smoothstep(uArc[i].z * 0.55, uArc[i].z, along)) * smoothstep(${(R.SIGHT - 0.8).toFixed(1)}, ${(R.SIGHT + 0.3).toFixed(1)}, l) * (1.0 - smoothstep(${(R.SIGHT + 0.6).toFixed(1)}, ${(R.SIGHT + 4.2).toFixed(1)}, l)); col = mix(col, uHue[i], s); lift = max(lift, s * 0.7); }
                gl_FragColor = vec4(col, max(a * 0.975, lift) * o * (1.0 - uLift));
                #include <colorspace_fragment>
            }` }));
    lid.position.set(T.X, T.Y + LID, T.Z); lid.renderOrder = 40; T.group.add(lid);
    let s = R.deal(rng(Math.floor(Math.random() * 1e6) + 1)), in_ = false, told = false, home = T.solved(), gone = home ? 99 : 0, looked = null, next = 0, dull = 0, first = true;
    const set = () => { s.bells.forEach(([x, z], i) => bells[i].g.position.set(...T.at(x, 0, z))); s.mires.forEach(([x, z], i) => pools[i].position.set(...T.at(x, 0, z))); }; set(); if (home) { s = { ...s, rung: [0, 1, 2, 3] }; U.uLift.value = 1; }
    function sound(i, one, loud = 1) {   // heard, and seen on the edge
        const [x, z] = i === 4 ? s.fifth : s.bells[i], l = Math.hypot(x - one.x, z - one.z) || 1; c.bell(i === 4 ? R.FIFTH : R.NOTES[i], T.at(x, 1.6, z), loud); if (i < 4) bells[i].swing = 1;
        const k = next++ % 3; U.uArc.value[k].set((x - one.x) / l, (z - one.z) / l, [1.25, 0.95, 0.68, 0.45, 0.55][i], Math.max(0.35, 1.15 - l / 32)); U.uHue.value[k].set(COLOR[i]);
    }
    function ring(i) {
        const one = T.local(); if (!one) return; if (home) { sound(i, one); return; } const o = R.ring(s, i); s = o.s; sound(i, one, 1.3); s = { ...s, t: -1.4 };
        if (o.what === 'again') { c.mutter('I have rung that one. It remembers.'); return; }
        if (o.what === 'wrong') { c.cue('ui_denied'); c.notice('The note goes out over the moor and comes back, a little lower. That was not the next one. All of them are still again: from the lowest, once more.'); return; }
        if (o.what === 'right') { c.cue('puzzle_step'); c.mutter(['One. Now the next one up.', 'Two.', 'Three. Only the highest is left.'][s.rung.length - 1]); return; }
        home = true; first = true; looked = null; gone = 0; c.cue('puzzle_done');
    }
    return T.outside({
        frame(seconds, now, one) {
            if (!one) return; U.uTime.value = now; const was = in_; in_ = Math.abs(one.x) < 24 && Math.abs(one.z) < 24; if (!in_) { looked = null; return; }
            if (!was) looked = null; if (!looked || Math.hypot(one.x - looked[0], one.z - looked[1]) > (home ? 6 : 1.6)) { looked = [one.x, one.z]; if (home) { if (first || !was) T.view(one.x * 0.5, one.z * 0.5 + 1.5, innerWidth < innerHeight ? 44 : 33); first = false; } else T.view(one.x, one.z - (innerWidth < innerHeight ? 3 : 0.4), innerWidth < innerHeight ? 25 : 19, { up: 0.82, back: 0.66 }); }
            if (!told && !home) { told = true; c.notice('Fog. Somewhere in it there are four bells, and they are to be rung from the lowest note to the highest. They sound by themselves. Go by ear, or by the light on the edge of the fog: wide for a low bell, narrow for a high one. Mind where you tread.'); }
            U.uMe.value.set(T.X + one.x, T.Z + one.z); const sky = c.haze?.(); if (sky) U.uFog.value.lerpColors(sky, new THREE.Color(0xffffff), 0.28);
            for (const a of U.uArc.value) a.w = Math.max(0, a.w - seconds * 0.62);
            if (!home) {
                const o = R.step(s, Math.min(seconds, 0.2), [one.x, one.z]); s = o.s; if (o.sounds !== null) sound(o.sounds, one, 0.8);
                dull -= seconds; if (dull < 0 && R.sunk(s, [one.x, one.z])) { dull = 2; c.cue('splash'); c.blink(); c.carry([T.X + R.START[0], T.Z + R.START[1] + 1.4], 0); c.mutter('That was not grass. Back to where it is firm, and round it this time.'); }
            } else {
                gone += seconds; U.uLift.value = Math.min(1, gone < 90 ? Math.max(U.uLift.value, (gone - 0.4) / 3) : 1);
                if (gone > 3.6 && gone - seconds <= 3.6) T.solve('The fog goes up like a curtain. Four bells on a green moor. And a step behind you a fifth, at the height of a neck, on nobody. It stops ringing when you look at it.', { coins: 50, things: { 'f.orb': 1, 'odd.fog': 1 } }, 'a lamp with a little of the fog in it, a jar with rather more of it, and 50 coins');
                if (gone < 60) { const l = Math.hypot(s.fifth[0] - one.x, s.fifth[1] - one.z) || 1; if (gone < 6 && l > 2.4) s.fifth = [s.fifth[0] + (one.x - s.fifth[0]) / l * seconds * 2.4, s.fifth[1] + (one.z - s.fifth[1]) / l * seconds * 2.4]; if (gone > 9) { s.fifth = [s.fifth[0] + seconds * 1.1, s.fifth[1] - seconds * 0.5]; if (Math.floor(gone / 1.1) !== Math.floor((gone - seconds) / 1.1)) c.bell(R.FIFTH, T.at(s.fifth[0], 1.5, s.fifth[1]), 0.5); } }
            }
            bells.forEach((b) => { b.swing = Math.max(0, b.swing - seconds * 0.7); b.g.rotation.z = Math.sin(now * 9) * b.swing * 0.05; });
            fifth.visible = home ? gone < 26 : true; fifth.position.set(...T.at(s.fifth[0], Math.abs(Math.sin(now * 4.2)) * (home && gone > 3 && gone < 9 ? 0 : 0.06), s.fifth[1])); fifth.rotation.y = Math.atan2(one.x - s.fifth[0], one.z - s.fifth[1]);
        },
        targets(one) {
            s.bells.forEach(([x, z], i) => { if (home || Math.hypot(x - one.x, z - one.z) < R.SIGHT + 0.7) T.target('bell.' + i, NAME[i], [x, 0, z], 0.8, 2.1, [['Ring it', () => ring(i)]], s.rung.includes(i) && !home ? 'It is still trembling. I have rung that one.' : 'A bell between two posts. The larger, the lower.'); });
            if (home && gone < 26 && gone > 3) T.target('fifth', 'The fifth bell', [s.fifth[0], 0, s.fifth[1]], 0.5, 1.9, [['Look at it', () => c.mutter('It hangs there. There is the shape of a collar, and nothing in it. It seems pleased.')]], 'There were four on the board.');
            T.target('board', 'A board', [R.START[0] - 2.6, 0, R.START[1] + 0.2], 0.9, 1.5, [['Read the board', () => c.notice('“FOUR BELLS. TO BE RUNG FROM THE LOWEST TO THE HIGHEST.” And in another hand: “If you count five, do not turn round.”')], ...(home ? [['Wait for the fog', () => { home = false; first = true; gone = 0; U.uLift.value = 0; s = R.deal(); set(); looked = null; c.blink(); c.notice('One only has to stand still for a moment, and there it is again. They are not where they were.'); }]] : [])], 'A board, at the edge of the fog.');
        },
        debug: { s: () => s, ring, home: () => home, set: (n) => { s = n; set(); }, U },
    });
}
