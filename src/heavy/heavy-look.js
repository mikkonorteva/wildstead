// What the heavy weapons look like (core/heavy.js says what they are, main.js flies them): the shells and rockets in
// the air, the bombs that fall, the marks on the ground where something will come down, the orbital beam, the drone,
// the sentry, the charges of C4, the big blasts, the shock of an EMP, the swirl of a gravity well, the line of a
// railgun's shot, and the scorch a blast leaves on the ground. All of it in one group (heavyLook), and each thing
// made and taken away by main.js; looksOn(seconds) runs what fades and turns by itself.
import * as THREE from 'three';
import { heavyPart, makeHeavy } from './heavy-models.js';
import { sparks, star } from './sparks.js';
import { toonLayer, toonBall, toonRing, toonsOn, toonNight, toonKeepers } from './toonboom.js';
export { toonNight };

export const heavyLook = new THREE.Group();
heavyLook.add(toonLayer);   // (from the first: what is drawn of a blast is drawn somewhere already, its shaders made)
const fading = [];   // { object, age, lasts, grow?, from?, to? } — what goes by itself

const basic = (color, opacity = 1, add = false) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1 || add, opacity, depthWrite: !add && opacity >= 1, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
const colorOf = (c) => new THREE.Color(typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : '#ff6a3d');

// ---------- what flies ----------
// What flies is the model of it (heavy-models.js), in the colour of whoever sent it; not knowing whose, a grey-blue.
const NOBODY = '#8fa6b8';
export function flier(kind, color) {
    const o = heavyPart(kind, color ?? NOBODY);
    heavyLook.add(o);
    return o;
}
// Turns a long thing so that its length (its y) lies along v.
const UP = new THREE.Vector3(0, 1, 0), WAY = new THREE.Vector3();
export function headTo(object, v) {
    const l = Math.hypot(v[0], v[1], v[2]);
    if (l > 1e-6) object.quaternion.setFromUnitVectors(UP, WAY.set(v[0] / l, v[1] / l, v[2] / l));
}
// A puff of smoke behind a rocket: it grows and fades where it was left.
// Drawn as the blasts are (toonboom.js): a small lumpy ball of light grey, swelling and breaking up.
const PUFF_INK = [0xf4f2ee, 0xd9d6d1, 0xb9b5b0, 0x96928d];
export function puffAt(at) {
    if (heavyLook.children.indexOf(toonLayer) < 0) heavyLook.add(toonLayer);
    toonBall({ kind: 'smoke', colors: PUFF_INK, at, v: [(Math.random() - 0.5) * 0.6, 0.4, (Math.random() - 0.5) * 0.6], drag: 1, life: 1.2 + Math.random() * 0.7, r: [0.16, 0.6 + Math.random() * 0.25], bump: 0.5 });
}
export function drop(object) { if (!object) return; heavyLook.remove(object); object.traverse(o => { if (o.material && !o.material.shared) o.material.dispose?.(); }); }

// ---------- what is said before it comes ----------
// A ring on the ground where something will come down, pulsing red; or a line of them, from a to b.
export function markRing(at, radius, color = '#ff3b2f') {
    const g = new THREE.Group(), ring = new THREE.Mesh(new THREE.RingGeometry(radius * 0.92, radius, 64), basic(colorOf(color), 0.8, true));
    ring.rotation.x = -Math.PI / 2;
    const inner = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.92, 64), basic(colorOf(color), 0.12, true));
    inner.rotation.x = -Math.PI / 2;
    const cross = new THREE.Mesh(new THREE.RingGeometry(radius * 0.05, radius * 0.09, 24), basic(colorOf(color), 0.9, true));
    cross.rotation.x = -Math.PI / 2;
    g.add(ring, inner, cross);
    g.position.set(at[0], at[1] + 0.08, at[2]);
    g.userData.pulse = true;
    heavyLook.add(g);
    return g;
}
export function markLine(a, b, color = '#ff3b2f') {
    const g = new THREE.Group(), d = [b[0] - a[0], b[2] - a[2]], long = Math.hypot(...d) || 1;
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(long, 3.5), basic(colorOf(color), 0.25, true));
    strip.rotation.x = -Math.PI / 2;
    const holder = new THREE.Group();
    holder.add(strip);
    holder.rotation.y = -Math.atan2(d[1], d[0]);
    holder.position.set((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 0.1, (a[2] + b[2]) / 2);
    g.add(holder);
    g.userData.pulse = true;
    heavyLook.add(g);
    return g;
}

// ---------- the orbital beam ----------
export function beamOf(radius, color) {
    const g = new THREE.Group(), tint = colorOf(color).lerp(new THREE.Color(1, 1, 1), 0.5);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.35, radius * 0.35, 600, 24, 1, true), basic(tint, 0.85, true));
    const halo = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 600, 32, 1, true), basic(tint, 0.25, true));
    core.position.y = halo.position.y = 300;
    const floor = new THREE.Mesh(new THREE.CircleGeometry(radius * 1.3, 48), basic(tint, 0.6, true));
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0.1;
    g.add(core, halo, floor);
    g.userData.spin = true;
    heavyLook.add(g);
    return g;
}

// ---------- the drone ----------
export function droneOf(color) {   // its rotors (userData.rotors) turn, its light (userData.light) is in its owner's colour
    const g = heavyPart('drone', color ?? NOBODY);
    heavyLook.add(g);
    return g;
}

// ---------- the sentry, and a charge of C4 ----------
export function sentryOf(color) {   // its head (userData.head) turns, its eye (userData.eye) is out while an EMP stops it
    const g = heavyPart('sentry', color ?? NOBODY);
    heavyLook.add(g);
    return g;
}
// A mortar set down: the carried one, its tube raised (main.js turns and tips it).
export function mortarOf(color) {
    const g = new THREE.Group(), tube = makeHeavy('mortar', color ?? NOBODY);
    g.add(tube);
    g.userData.tube = tube;
    heavyLook.add(g);
    return g;
}
export function chargeOf(color) {   // its light (userData.blink) blinks
    const g = heavyPart('c4', color ?? NOBODY);
    heavyLook.add(g);
    return g;
}

// ---------- what goes off ----------
const BALL = new THREE.SphereGeometry(1, 32, 20);
// ---------- blasts ----------
//
// A blast drawn as a cartoon draws one (toonboom.js): hard-edged lumpy balls of fire, smoke and dust in flat bands of
// colour, each with a short life of its own — it moves, slows, swells, cools, and breaks up. In order: a white flash
// and a star, the fireball boiling out, streamers of fire on arcs trailing smoke, sharp sparks (sparks.js) and pieces
// thrown up and falling back, a shock along the ground and the dust it raises, the smoke that rises after. For the
// moment of it, a light that lights the street. A megabomb is all of that many times over, and a cloud that climbs
// on a column of smoke and spreads out at its head, and stays a while.
const parts = [];   // the pieces thrown out: { o, age, life, v, drag, gravity, ground, spin }
const CHUNK = new THREE.BoxGeometry(1, 1, 1), CHUNK_LOOK = new THREE.MeshStandardMaterial({ color: 0x2c2a28, roughness: 0.9 });
const COLOURED = new Map();
// …and one piece of a colour, thrown (a round's case, what is knocked off something: fightfx.js).
export function pieceAt(at, v, size, life, ground, color) {
    if (!COLOURED.has(color)) COLOURED.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
    chunk(at, [...v], size, life, ground, COLOURED.get(color));
}
function chunk(at, v, size, life, ground, look = CHUNK_LOOK) {
    const m = new THREE.Mesh(CHUNK, look);
    m.scale.set(size, size * (0.4 + Math.random() * 0.6), size * (0.5 + Math.random() * 0.8));
    m.position.set(...at);
    heavyLook.add(m);
    parts.push({ o: m, age: 0, life, v, drag: 0.1, gravity: 9.81, ground, spin: 6 + Math.random() * 10 });
}
// Two lights kept for the flash of a blast, off until wanted: lights that come and go would remake every material.
const FLASH = 0.1;   // how much of City's flash, here
const LIGHTS = [0, 1].map(() => { const l = new THREE.PointLight(0xffa860, 0, 0, 2); heavyLook.add(l); return { l, age: 9, life: 1, peak: 0 }; });
// The light of something small going off: a shot (fightfx.js).
export function flashAt(at, peak, life, color) {
    const light = LIGHTS.reduce((a, b) => (a.age / a.life > b.age / b.life ? a : b));
    if (light.age < light.life && light.peak > peak * 3) return;   // (a blast's is not taken for it)
    Object.assign(light, { age: 0, life, peak }); light.l.position.set(...at); light.l.color.set(color);
}
// kind: 'small' (a grenade), 'large' (a rocket, a shell, C4…), 'mega' (the megabomb), 'paint' (paint, no fire).
export function boomOf(at, reach, color, kind = 'large') {
    const mega = kind === 'mega', small = kind === 'small', paint = kind === 'paint', R = reach * (mega ? 0.8 : small ? 0.4 : 0.48), floor = at[1];
    const rnd = (a, b) => a + Math.random() * (b - a), dir = () => { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u); return [Math.cos(a) * r, Math.abs(u) * 0.8 + 0.2, Math.sin(a) * r]; };
    const tint = paint ? colorOf(color) : null;
    // The light of it.
    const light = LIGHTS.reduce((a, b) => (a.age / a.life > b.age / b.life ? a : b));
    Object.assign(light, { age: 0, life: mega ? 1.6 : small ? 0.3 : 0.55, peak: (mega ? 3.5e6 : small ? 2e4 : 1.2e5) * FLASH });   // (FLASH: the village is lit otherwise than City — Kuukan City)
    light.l.position.set(at[0], at[1] + R * 0.5, at[2]);
    light.l.color.set(paint ? tint : 0xffa860);
    // The flash.
    if (heavyLook.children.indexOf(toonLayer) < 0) heavyLook.add(toonLayer);
    toonBall({ kind: 'fire', colors: [0xffffff, 0xffffff, 0xfff6d8, 0xffe08a], at: [at[0], at[1] + R * 0.3, at[2]], r: [R * 0.9, R * (mega ? 3 : 1.7)], life: mega ? 0.35 : 0.14, drag: 0 });
    star([at[0], at[1] + R * 0.3, at[2]], paint ? tint : 0xffd27a, R * (mega ? 7 : 3.6), mega ? 0.3 : 0.13);
    // The fireball: boiling out, and burning down.
    const balls = mega ? 34 : small ? 8 : 14, inks = paint ? [0xffffff, tint.clone().lerp(new THREE.Color(1, 1, 1), 0.45).getHex(), tint.getHex(), tint.clone().multiplyScalar(0.45).getHex()] : null;
    for (let i = 0; i < balls; i++) {
        const d = dir(), speed = R * rnd(1, 2.6), off = rnd(0, R * 0.3);
        toonBall({ kind: 'fire', colors: inks, at: at.map((x, k) => x + d[k] * off + (k === 1 ? R * 0.25 : 0)), v: d.map(x => x * speed), drag: 3.2, rise: 1.5, delay: rnd(0, mega ? 0.25 : 0.05), life: rnd(0.6, 1.05) * (mega ? 2.2 : 1), r: [R * rnd(0.15, 0.3), R * rnd(0.3, 0.85)] });
    }
    // Streamers: small balls of fire thrown out on arcs, falling, each leaving a trail of smoke.
    if (!paint) for (let i = 0; i < (mega ? 14 : small ? 4 : 7); i++) {
        const d = dir(), speed = rnd(9, 16) * (mega ? 2 : 1) * Math.sqrt(R / 2.5);
        toonBall({ kind: 'fire', at: [at[0], at[1] + R * 0.3, at[2]], v: [d[0] * speed, (d[1] + 0.5) * speed, d[2] * speed], drag: 0.7, rise: -14, life: rnd(0.7, 1.1) * (mega ? 1.6 : 1), r: [R * 0.14, R * 0.09], trail: true, delay: rnd(0, 0.05) });
    }
    // Sparks, and pieces thrown out and falling back.
    const hot = paint ? `#${tint.getHexString()}` : '#ff7a26', from = [at[0], at[1] + 0.3, at[2]];
    sparks(from, { color: hot, n: mega ? 420 : small ? 70 : 150, fast: mega ? 70 : small ? 26 : 38, wide: 2, life: mega ? 1.3 : 0.7, thick: mega ? 0.09 : 0.045, floor });
    sparks(from, { color: paint ? hot : '#ffcf6a', n: mega ? 160 : small ? 24 : 50, fast: mega ? 30 : 14, dir: [0, 1, 0], wide: 1.6, life: mega ? 2.6 : 1.6, thick: 0.03, floor });   // and embers, up and falling back
    if (!paint) for (let i = 0; i < (mega ? 60 : small ? 8 : 16); i++) {
        const d = dir(), speed = rnd(5, mega ? 32 : 16);
        chunk([at[0], at[1] + 0.3, at[2]], d.map(x => x * speed), rnd(0.06, mega ? 0.6 : 0.25), rnd(2.5, 4.5), floor);
    }
    // The shock along the ground, and the dust it raises.
    toonRing([at[0], floor, at[2]], reach * (mega ? 3 : 1.6), mega ? 1.1 : 0.4);
    const puffs = mega ? 24 : small ? 5 : 8;
    for (let i = 0; i < puffs; i++) {   // the dust it raises, rolling out along the ground
        const a = (i / puffs) * Math.PI * 2 + rnd(-0.15, 0.15), speed = reach * rnd(1.1, 1.9) * (mega ? 1.4 : 1);
        toonBall({ kind: 'dust', at: [at[0] + Math.cos(a) * R * 0.5, floor + R * 0.08, at[2] + Math.sin(a) * R * 0.5], v: [Math.cos(a) * speed, rnd(0.2, 0.8), Math.sin(a) * speed], drag: 2.6, delay: rnd(0.04, 0.14), life: rnd(1.1, 1.8) * (mega ? 2.5 : 1), r: [R * 0.12, R * (mega ? 0.8 : 0.32)] });
    }
    // The smoke after it: rising, spreading, hanging.
    if (!paint) for (let i = 0; i < (mega ? 24 : small ? 5 : 9); i++) {
        const d = dir(), off = rnd(0, R * 0.5);
        toonBall({ kind: 'smoke', at: at.map((x, k) => x + d[k] * off + (k === 1 ? R * 0.35 : 0)), v: [d[0] * R * 0.5, rnd(1, 2.5) * (mega ? 3 : 1), d[2] * R * 0.5], drag: 0.8, rise: 0.4, delay: rnd(0.2, 0.5), life: rnd(3, 5) * (mega ? 2.5 : 1), r: [R * 0.3, R * rnd(0.65, 1)] });
    }
    if (!mega) return;
    // The megabomb's cloud: a column of smoke climbing, and at its head a cap spreading out and rolling.
    // Drawn as the rest of the blast is: lumpy balls of smoke in flat steps of brown-grey, lit from above, that break up
    // at the end — fewer and larger than the blast's, so it reads as a few great rolls, not a haze.
    const high = reach * 4;   // the cloud stands over the towers round it
    const ASH = [0xdcd0c2, 0xb8aa9c, 0x968a7e, 0x786b62];   // light: it is mostly seen from under, in its own shade
    const stem = 18;
    for (let i = 0; i < stem; i++) {   // the column, climbing
        const k = i / stem;
        toonBall({ kind: 'smoke', colors: ASH, at: [at[0] + rnd(-R, R) * 0.2, floor + 1, at[2] + rnd(-R, R) * 0.2], v: [rnd(-1, 1), high * (0.55 + k * 0.95), rnd(-1, 1)], drag: 1.1, delay: 0.2 + k * 1.4, life: rnd(18, 24),
            r: [R * 0.35, R * (0.5 + 0.3 * (1 - k))], bump: 0.55 });
    }
    for (let i = 0; i < 8; i++) {   // fire up the column, early: it is hot at first
        const k = i / 8;
        toonBall({ kind: 'fire', at: [at[0] + rnd(-R, R) * 0.15, floor + 1, at[2] + rnd(-R, R) * 0.15], v: [0, high * (0.5 + k * 0.9), 0], drag: 1.1, delay: 0.15 + k * 1.1, life: rnd(1.6, 2.4), r: [R * 0.35, R * 0.6] });
    }
    const ring = 24;
    for (let i = 0; i < ring; i++) {   // the cap: a ring of great rolls, spreading out
        const a = (i / ring) * Math.PI * 2 + rnd(-0.08, 0.08), r = R * rnd(0.55, 1), out = R * rnd(0.45, 0.9);
        toonBall({ kind: 'smoke', colors: ASH, at: [at[0] + Math.cos(a) * r, floor + high * rnd(0.74, 0.84), at[2] + Math.sin(a) * r], v: [Math.cos(a) * out, high * rnd(0.06, 0.12), Math.sin(a) * out], drag: 0.5, delay: rnd(1.3, 2.2), life: rnd(20, 28),
            r: [R * 0.8, R * rnd(1.3, 1.75)], bump: 0.5 });
    }
    for (let i = 0; i < 6; i++) {   // and its crown, closing it over
        const a = Math.random() * Math.PI * 2, r = R * rnd(0, 0.5);
        toonBall({ kind: 'smoke', colors: ASH, at: [at[0] + Math.cos(a) * r, floor + high * rnd(0.84, 0.92), at[2] + Math.sin(a) * r], v: [0, high * 0.1, 0], drag: 0.5, delay: rnd(1.5, 2.3), life: rnd(20, 26),
            r: [R * 0.8, R * rnd(1.3, 1.6)], bump: 0.5 });
    }
    for (let i = 0; i < 10; i++) {   // the fire still in the cap, early
        const a = Math.random() * Math.PI * 2, r = R * rnd(0, 0.8);
        toonBall({ kind: 'fire', at: [at[0] + Math.cos(a) * r, floor + high * rnd(0.65, 0.85), at[2] + Math.sin(a) * r], v: [0, high * 0.25, 0], drag: 0.6, delay: rnd(0.9, 1.6), life: rnd(2.2, 3.4), r: [R * 0.5, R * 1.05] });
    }
}
// Each frame: every part of every blast on, and the lights of them down.
function partsOn(seconds) {
    for (const L of LIGHTS) { L.age += seconds; const k = Math.min(1, L.age / L.life); L.l.intensity = L.peak * (1 - k) * (1 - k); }
    for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i], o = p.o;
        p.age += seconds;
        if (p.age < 0) continue;
        if (p.age >= p.life) { heavyLook.remove(o); parts.splice(i, 1); continue; }
        const slow = Math.exp(-p.drag * seconds);
        p.v[0] *= slow; p.v[1] = p.v[1] * slow - p.gravity * seconds; p.v[2] *= slow;
        o.position.x += p.v[0] * seconds; o.position.y += p.v[1] * seconds; o.position.z += p.v[2] * seconds;
        if (p.ground !== null && o.position.y < p.ground + 0.05) { o.position.y = p.ground + 0.05; p.v[1] = Math.abs(p.v[1]) * 0.25; p.v[0] *= 0.55; p.v[2] *= 0.55; }
        o.rotation.x += p.spin * seconds; o.rotation.y += p.spin * 0.7 * seconds; p.spin *= slow;
    }
}
// A car smoking or burning: one puff of it, rising from at. fire: 0, smoke only; up to 1, well alight.
// Drawn as the blasts are: licks of cartoon fire, and lumpy smoke over them — black while it burns, grey when it only smokes.
const BURN_SMOKE = [0x6e6661, 0x544c48, 0x3d3734, 0x2a2523], COLD_SMOKE = [0xb9b4ae, 0x9a958f, 0x7e7974, 0x625e5a];
export function burnAt(at, fire) {
    if (heavyLook.children.indexOf(toonLayer) < 0) heavyLook.add(toonLayer);
    const rnd = (a, b) => a + Math.random() * (b - a), j = () => rnd(-0.6, 0.6);
    if (fire > 0) toonBall({ kind: 'fire', at: [at[0] + j(), at[1] + rnd(-0.2, 0.2), at[2] + j()], v: [rnd(-0.3, 0.3), 0.8 + rnd(1.2, 2.6) * fire, rnd(-0.3, 0.3)], drag: 1.4, life: rnd(0.45, 0.85),
        r: [0.14 + 0.16 * fire, 0.25 + 0.5 * fire], bump: 0.7 });
    if (fire === 0 || Math.random() < 0.35) toonBall({ kind: 'smoke', colors: fire > 0 ? BURN_SMOKE : COLD_SMOKE, at: [at[0] + j() * 0.5, at[1] + 0.3 + fire * 0.8, at[2] + j() * 0.5], v: [rnd(-0.25, 0.25), rnd(1.1, 2.2) + fire, rnd(-0.25, 0.25)], drag: 0.35, life: rnd(2.5, 4.5),
        r: [0.2, 0.9 + fire * 0.6], bump: 0.55 });
}
// The scorch a blast leaves on the ground: dark, a while, and gone.
const SCORCH = (() => {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = c.height = 128;
    const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, 'rgba(0,0,0,0.85)'); fade.addColorStop(0.55, 'rgba(10,8,6,0.6)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fade; g.fillRect(0, 0, 128, 128);
    for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(0,0,0,${0.1 + Math.random() * 0.3})`; const a = Math.random() * 6.28, r = 20 + Math.random() * 40; g.beginPath(); g.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 2 + Math.random() * 7, 0, 6.28); g.fill(); }
    return new THREE.CanvasTexture(c);
})();
export function scorchAt(at, radius) {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({ map: SCORCH, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    o.rotation.set(-Math.PI / 2, 0, Math.random() * Math.PI * 2);
    o.position.set(at[0], at[1] + 0.03, at[2]);
    o.renderOrder = 3;
    heavyLook.add(o);
    fading.push({ object: o, age: 0, lasts: 120, still: 100 });
}
// An EMP: a blue shell out to its reach, crackling.
export function shockOf(at, reach) {
    const o = new THREE.Mesh(BALL, basic(0x6fc8ff, 0.5, true));
    o.position.set(at[0], at[1], at[2]);
    heavyLook.add(o);
    fading.push({ object: o, age: 0, lasts: 0.8, from: 0.5, to: reach });
}
// A gravity well: a dark ball and a swirl round it, for as long as it pulls.
export function wellOf(at, reach) {
    const g = new THREE.Group(), core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), basic(0x14081f));
    const swirl = new THREE.Mesh(new THREE.TorusGeometry(reach * 0.35, 0.08, 8, 64), basic(0x8a5cff, 0.6, true)), swirl2 = swirl.clone();
    swirl.rotation.x = Math.PI / 2; swirl2.rotation.x = Math.PI / 2.6;
    g.add(core, swirl, swirl2);
    g.position.set(at[0], at[1] + 1, at[2]);
    g.userData.swirl = [swirl, swirl2];
    heavyLook.add(g);
    return g;
}
// A railgun's shot: a line of light from where it left to where it ended, fading.
export function railOf(from, to, color, thick = 1) {
    const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]], long = Math.hypot(...d) || 1;
    const o = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * thick, 0.05 * thick, long, 8, 1, true), basic(colorOf(color).lerp(new THREE.Color(1, 1, 1), 0.5), 0.95, true));
    o.position.set(from[0] + d[0] / 2, from[1] + d[1] / 2, from[2] + d[2] / 2);
    headTo(o, d);
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * thick, 0.25 * thick, long, 8, 1, true), basic(colorOf(color), 0.35, true));
    o.add(glow);
    heavyLook.add(o);
    fading.push({ object: o, age: 0, lasts: 0.7, thin: true });
}

// Each frame: what fades, fades; what pulses, pulses; what turns, turns.
export function looksOn(seconds, now = performance.now() / 1000) {
    partsOn(seconds);
    toonsOn(seconds);
    for (let i = fading.length - 1; i >= 0; i--) {
        const f = fading[i];
        f.age += seconds;
        if (f.age < 0) { f.object.visible = false; continue; }
        f.object.visible = true;
        const k = Math.min(1, f.age / f.lasts);
        if (f.from !== undefined) f.object.scale.setScalar(f.from + (f.to - f.from) * (1 - (1 - k) * (1 - k)));
        if (f.grow) f.object.scale.setScalar(1 + f.grow * k);
        if (f.rise) f.object.position.y += f.rise * seconds;
        if (f.thin) f.object.scale.set(1 - k, 1, 1 - k);
        const fade = f.still ? (f.age < f.still ? 1 : 1 - (f.age - f.still) / (f.lasts - f.still)) : 1 - k;
        f.object.traverse(o => { if (o.material) { o.material.opacity = (o.material.userData.full ??= o.material.opacity) * Math.max(0, fade); } });
        if (k >= 1) { drop(f.object); fading.splice(i, 1); }
    }
    for (const g of heavyLook.children) {
        if (g.userData.pulse) for (const o of g.children) o.traverse(m => { if (m.material) m.material.opacity = (m.material.userData.full ??= m.material.opacity) * (0.55 + 0.45 * Math.sin(now * 8)); });
        if (g.userData.spin) g.rotation.y = now * 2;
        if (g.userData.swirl) { g.userData.swirl[0].rotation.z = now * 4; g.userData.swirl[1].rotation.z = -now * 3; }
        if (g.userData.blink) g.userData.blink.visible = Math.sin(now * 10) > 0;
    }
}

// ---------- what helps one aim ----------
// The way something thrown or fired will go (a dashed arc), where it will come down (a ring as wide as what it does
// there), and where a sentry would stand (its ghost, green where it can, red where it cannot). One of each, moved or
// hidden every frame by main.js.
const guide = new THREE.Group();
heavyLook.add(guide);
// The arc: a ribbon, crossed with another so that it is as wide seen from the side as from above, widening as it goes
// so that its far end still reads, in bands of bright and dim; and again, faint, through whatever is in front of it.
const ARC = 160, arcGeometry = new THREE.BufferGeometry();
arcGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ARC * 4 * 3), 3));
arcGeometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(ARC * 4 * 4), 4));
arcGeometry.setIndex(Array.from({ length: ARC - 1 }, (_, i) => [0, 1].flatMap(k => { const a = i * 4 + k * 2, b = a + 4; return [a, b, a + 1, a + 1, b, b + 1]; })).flat());
const arcLine = new THREE.Group(), arcLook = (o, test) => new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, opacity: o, depthWrite: false, depthTest: test, side: THREE.DoubleSide });
const arcNear = new THREE.Mesh(arcGeometry, arcLook(0.95, true)), arcThrough = new THREE.Mesh(arcGeometry, arcLook(0.28, false));
arcNear.renderOrder = 9; arcThrough.renderOrder = 8;
arcLine.add(arcNear, arcThrough);
for (const m of [arcNear, arcThrough]) m.frustumCulled = false;
arcLine.visible = false;
const landing = new THREE.Group(), landRing = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 64), basic(0xffffff, 0.85, true)), landFill = new THREE.Mesh(new THREE.CircleGeometry(0.94, 64), basic(0xffffff, 0.06, true));
landRing.rotation.x = landFill.rotation.x = -Math.PI / 2;
landing.add(landRing, landFill); landing.visible = false;
const ghost = sentryOf('#ffffff');
heavyLook.remove(ghost);
ghost.traverse(o => { if (o.material) o.material = basic(0x5fe08a, 0.35, true); });
ghost.visible = false;
guide.add(arcLine, landing, ghost);
export function guideArc(points, color = '#ffffff') {
    if (!points || points.length < 2) { arcLine.visible = false; return; }
    const p = arcGeometry.attributes.position, c = arcGeometry.attributes.color, n = Math.min(points.length, ARC);
    let run = 0;
    for (let i = 0; i < n; i++) {
        const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)], q = points[i];
        let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let hx = -tz, hz = tx; const hl = Math.hypot(hx, hz) || 1; hx /= hl; hz /= hl;   // across, level
        const vx = -hz * ty, vy = hz * tx - hx * tz, vz = hx * ty;   // across, upright
        if (i) run += Math.hypot(q[0] - points[i - 1][0], q[1] - points[i - 1][1], q[2] - points[i - 1][2]);
        const w = 0.04 + run * 0.0045, bright = Math.floor(run / 1.6) % 2 ? 0.45 : 1, seen = Math.min(1, Math.max(0, (run - 1.5) / 3));   // out of the way of the eye at first
        p.setXYZ(i * 4, q[0] - hx * w, q[1], q[2] - hz * w); p.setXYZ(i * 4 + 1, q[0] + hx * w, q[1], q[2] + hz * w);
        p.setXYZ(i * 4 + 2, q[0] - vx * w, q[1] - vy * w, q[2] - vz * w); p.setXYZ(i * 4 + 3, q[0] + vx * w, q[1] + vy * w, q[2] + vz * w);
        for (let k = 0; k < 4; k++) c.setXYZW(i * 4 + k, bright, bright, bright, seen);
    }
    p.needsUpdate = c.needsUpdate = true;
    arcGeometry.setDrawRange(0, (n - 1) * 12);
    arcNear.material.color.set(color); arcThrough.material.color.set(color);
    arcLine.visible = true;
}
export function guideRing(at, radius, color = '#ffffff') {
    if (!at) { landing.visible = false; return; }
    landing.position.set(at[0], at[1] + 0.06, at[2]);
    landing.scale.setScalar(Math.max(0.3, radius));
    landRing.material.color.set(color); landFill.material.color.set(color);
    landing.visible = true;
}
export function guideGhost(at, yaw, ok) {
    if (!at) { ghost.visible = false; return; }
    ghost.position.set(at[0], at[1], at[2]);
    ghost.userData.head.rotation.y = yaw;
    ghost.traverse(o => { if (o.material) o.material.color.set(ok ? 0x5fe08a : 0xff4d3d); });
    ghost.visible = true;
}
export function guideOff() { arcLine.visible = landing.visible = ghost.visible = false; }

// KEPT WARM: one speck of each stuff a blast is drawn with, drawn every frame far under the ground — so that each shader
// is made while the page loads, and is never let go between one blast and the next (toonboom.js toonKeepers). A blast
// that had to make its shaders first stood the screen still for a second, or several on a slower machine.
{
    const SPECK = new THREE.PlaneGeometry(0.001, 0.001);
    const keep = [...toonKeepers(), CHUNK_LOOK, basic(0x6fc8ff, 0.5, true), basic(0xffffff, 0.5), basic(0xffffff),
        new THREE.MeshBasicMaterial({ map: SCORCH, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })];
    for (const m of keep) { m.shared = true; const o = new THREE.Mesh(SPECK, m); o.position.set(0, -5000, 0); o.frustumCulled = false; heavyLook.add(o); }
}
