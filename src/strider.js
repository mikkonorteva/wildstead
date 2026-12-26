// The Surveyor (combat.js FOES strider): a body the size of a van on four legs as tall as a house, in
// the company's own cream and orange, one lamp for an eye. Each foot stays where it was put until the body has gone on
// from it, and then steps. It stands asleep, folded down on its legs, until its exercise begins. In a fight it answers
// what the Hollow do (haunt.js), so that main.js keeps it in the one horde with them.
//
//   const s = strider({ scene, home: { id, home: [x, z] }, groundAt, cue(name, at) })
//   s.update(seconds, awake) each frame · s.eye() → [x, y, z] its lamp · s.again(): as it was at first
//   s.hull() → what of it can be pointed at: rods, each [from, to, thickness] (its body, its legs to the knee and to the foot)
//   all · around · where · kindOf · standing · hold · put · go · face · strike(id, at) · hurt · fall · fling · free · calm · near · dispose
import * as THREE from 'three';
import { kit, shade } from './models/kit.js';
import { drawn } from './models/draw.js';
import { FOES } from './combat.js';

const CREAM = 0xf0e6d0, ORANGE = 0xe07a3a, IRON = 0x4a525b, DARK = 0x2b3036, TALL = 4.1, LOW = 1.5, THIGH = 2.5, SHIN = 2.9;
const HIPS = [[0.75, 0.8], [-0.75, 0.8], [-0.75, -0.8], [0.75, -0.8]], REST = 1.9;
const wait = (seconds) => new Promise(done => setTimeout(done, seconds * 1000));
function bodyModel() {
    const k = kit(['solid']);
    k.box(-0.95, -0.35, -1.25, 0.95, 0.5, 1.15, CREAM); k.box(-0.8, 0.5, -1.05, 0.8, 0.78, 0.7, shade(CREAM, 0.94));
    k.box(-0.97, -0.1, -1.27, 0.97, 0.12, 1.17, ORANGE); k.box(-0.7, -0.6, -0.9, 0.7, -0.35, 0.8, IRON);
    for (const [x, z] of HIPS) k.rod([x - Math.sign(x) * 0.1, -0.2, z], [x + Math.sign(x) * 0.42, -0.2, z], 0.3, IRON, { n: 10 });
    k.box(-0.42, -0.34, 1.15, 0.42, 0.4, 1.5, IRON); k.rod([0, 0.02, 1.5], [0, 0.02, 1.62], 0.34, DARK, { n: 14 });
    k.rod([0.5, 0.78, -0.6], [0.5, 1.7, -0.75], 0.035, DARK, { n: 5 }); k.box(0.42, 1.65, -0.83, 0.58, 1.8, -0.67, ORANGE);
    for (let i = 0; i < 5; i++) k.box(-0.6 + i * 0.26, 0.2, -1.3, -0.45 + i * 0.26, 0.4, -1.25, DARK);   // (what it breathes through)
    return k;
}
// a length of leg, along its own y from 0 to 1 metre times its length
function legModel(long, r0, r1, colour, foot) {
    const k = kit(['solid']);
    k.rod([0, 0, 0], [0, long, 0], r0, colour, { n: 8, tip: r1 }); k.rod([-r0 * 1.5, 0, 0], [r0 * 1.5, 0, 0], r0 * 1.25, IRON, { n: 8 });
    if (foot) { k.lathe([[long - 0.35, 0.12], [long - 0.05, 0.34], [long + 0.02, 0.36]], ORANGE, { n: 10, end: true }); }
    return k;
}
export function strider({ scene, home, groundAt, cue = () => {} }) {
    const root = new THREE.Group(), body = new THREE.Group(); body.add(drawn(bodyModel()).group); root.add(body); scene.add(root);
    const lamp = new THREE.MeshBasicMaterial({ color: 0x20262b, toneMapped: false }), eye = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 18).rotateX(Math.PI / 2), lamp);
    eye.position.set(0, 0.02, 1.64); body.add(eye);
    const legs = HIPS.map(() => { const thigh = drawn(legModel(THIGH, 0.19, 0.14, CREAM)).group, shin = drawn(legModel(SHIN, 0.14, 0.08, IRON, true)).group; root.add(thigh, shin); return { thigh, shin, at: [0, 0, 0], from: null, to: null, t: 1 }; });
    root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const S = { at: [...home.home], yaw: 0, look: null, y: LOW, down: false, walk: null, awake: false, hit: 0, tilt: 0, glare: 0 };
    let time = 0;
    const restOf = (i) => { const [hx, hz] = HIPS[i], l = Math.hypot(hx, hz), r = (l + REST) / l, c = Math.cos(S.yaw), s = Math.sin(S.yaw), x = hx * r, z = hz * r, p = [S.at[0] + x * c + z * s, 0, S.at[1] - x * s + z * c]; p[1] = groundAt(p[0], p[2]); return p; };
    const plant = () => legs.forEach((l, i) => { l.at = restOf(i); l.from = l.to = null; l.t = 1; });
    plant();
    const UP = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), knee = new THREE.Vector3(), dir = new THREE.Vector3(), out = new THREE.Vector3();
    const lay = (g, from, to) => { g.position.copy(from); g.quaternion.setFromUnitVectors(UP, dir.copy(to).sub(from).normalize()); };
    function stepLeg(l, to, seconds = 0.32, high = 0.8) { l.from = [...l.at]; l.to = to; l.t = 0; l.long = seconds; l.high = high; }
    function update(seconds, awake) {
        time += seconds; S.awake = awake && !S.down;
        if (S.walk) {
            const w = S.walk; let left = w.pace * seconds;
            while (left > 0 && w.steps.length) { const to = w.steps[0], dx = to[0] - S.at[0], dz = to[1] - S.at[1], d = Math.hypot(dx, dz); if (d > 1e-3) S.want = Math.atan2(dx, dz); if (d <= left) { S.at = [to[0], to[1]]; left -= d; w.steps.shift(); } else { S.at = [S.at[0] + dx / d * left, S.at[1] + dz / d * left]; left = 0; } }
            if (!w.steps.length) { S.walk = null; w.done(); }
        } else if (S.look) S.want = Math.atan2(S.look[0] - S.at[0], S.look[1] - S.at[1]);
        if (S.want !== undefined && !S.down) { const d = Math.atan2(Math.sin(S.want - S.yaw), Math.cos(S.want - S.yaw)); S.yaw += Math.max(-2.4 * seconds, Math.min(2.4 * seconds, d)); }
        const floor = groundAt(S.at[0], S.at[1]), high = floor + (S.down ? 0.75 : S.awake ? TALL + Math.sin(time * 1.6) * 0.06 : LOW);
        S.y += (high - (S.base ??= floor) - S.y) * Math.min(1, seconds * (S.down ? 5 : 2.2)); S.base = floor;
        S.tilt += ((S.down ? 0.34 : 0) - S.tilt) * Math.min(1, seconds * 4); S.hit = Math.max(0, S.hit - seconds); S.glare = Math.max(0, S.glare - seconds);
        body.position.set(S.at[0], floor + S.y, S.at[1]); body.rotation.set(S.hit ? Math.sin(time * 60) * 0.05 : 0, S.yaw, S.tilt, 'YXZ');
        lamp.color.setHex(S.down ? 0x20262b : S.glare ? 0xffffff : !S.awake ? 0x39444c : S.plan ? 0xff4a2a : 0xffd27a);
        // the feet: one steps when the body has left it too far behind — no two beside one another at a time
        for (const [i, l] of legs.entries()) {
            if (l.t < 1) {
                l.t = Math.min(1, l.t + seconds / l.long); const u = l.t * l.t * (3 - 2 * l.t);
                l.at = l.from.map((v, k) => v + (l.to[k] - v) * u + (k === 1 ? Math.sin(l.t * Math.PI) * l.high : 0));
                if (l.t === 1) { l.at = [...l.to]; cue('great_stomp', l.at); l.landed?.(); l.landed = null; }
            } else if (!S.down && !(l.stay > time)) { const r = restOf(i), far = Math.hypot(r[0] - l.at[0], r[2] - l.at[2]); if (far > (S.walk ? 0.8 : 0.35) && legs[(i + 1) % 4].t >= 1 && legs[(i + 3) % 4].t >= 1) stepLeg(l, S.walk ? r.map((v, k) => v + (k === 1 ? 0 : (v - l.at[k]) * 0.4)) : r); }
        }
        body.updateMatrixWorld();
        for (const [i, l] of legs.entries()) {
            a.set(HIPS[i][0] * 1.4, -0.2, HIPS[i][1]).applyMatrix4(body.matrixWorld); b.set(...l.at); b.y += 0.05;
            const d = Math.min(a.distanceTo(b), THIGH + SHIN - 0.02), along = (THIGH * THIGH - SHIN * SHIN + d * d) / (2 * d), off = Math.sqrt(Math.max(0, THIGH * THIGH - along * along));
            dir.copy(b).sub(a).normalize(); out.set(a.x - S.at[0], 0, a.z - S.at[1]).normalize().multiplyScalar(0.55).add(UP); out.addScaledVector(dir, -out.dot(dir)).normalize();
            knee.copy(a).addScaledVector(dir, along).addScaledVector(out, off);
            const k = knee.clone(), h = a.clone(), f = b.clone(); l.rods = [[h.toArray(), k.toArray(), 0.42], [k.toArray(), f.toArray(), 0.4]]; lay(l.thigh, h, k); lay(l.shin, k, f);
        }
    }
    const stop = () => { const w = S.walk; S.walk = null; w?.done(); };
    const eyeAt = () => eye.getWorldPosition(new THREE.Vector3()).toArray();
    return {
        root, update, eye: eyeAt,
        hull() { const c = body.position, f = [Math.sin(S.yaw), Math.cos(S.yaw)]; return [[[c.x - f[0] * 0.7, c.y + 0.1, c.z - f[1] * 0.7], [c.x + f[0] * 1.1, c.y + 0.1, c.z + f[1] * 1.1], 1.25], ...legs.flatMap(l => l.rods ?? [])]; },
        again() { stop(); Object.assign(S, { at: [...home.home], yaw: 0, want: undefined, look: null, y: LOW, down: false, tilt: 0, plan: false }); plant(); },
        plan(on) { S.plan = on; },
        all: () => (S.down ? [] : [{ id: home.id, name: FOES.strider.name + (S.awake ? '' : ', folded down on its legs, asleep'), at: [S.at[0], groundAt(...S.at), S.at[1]], r: 1.3, h: S.y + 0.8, yaw: S.yaw, state: 'gun' }]),
        around: () => [], where: () => [...S.at], kindOf: () => 'strider', standing: () => !S.down,
        hold() {}, put() {}, calm() {}, near: () => null, fling: () => Promise.resolve(),
        go: (id, steps) => (steps.length && !S.down ? new Promise(done => { S.look = null; S.walk = { steps: steps.map(s => [...s]), pace: 2.6, done }; }) : Promise.resolve()),
        face(id, at) { S.look = [...at]; },
        // its light: at is how far it goes (none: a foot, on where it looks)
        async strike(id, beam) {
            if (beam) { S.glare = 0.9; await wait(0.35); return; }
            const to = S.look; if (!to) return;
            const l = legs.reduce((p, q) => (Math.hypot(q.at[0] - to[0], q.at[2] - to[1]) < Math.hypot(p.at[0] - to[0], p.at[2] - to[1]) ? q : p));
            l.stay = time + 1.4; await new Promise(done => { stepLeg(l, [to[0], groundAt(...to), to[1]], 0.6, 2.4); l.landed = done; });
        },
        hurt() { S.hit = 0.3; cue('clunk', [S.at[0], 2, S.at[1]]); },
        fall() { if (S.down) return; S.down = true; S.plan = false; stop(); cue('great_smash', [S.at[0], 1, S.at[1]]); },
        free() { S.look = null; stop(); S.plan = false; },
        dispose() { stop(); scene.remove(root); },
    };
}
