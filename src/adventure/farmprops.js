// The set pieces of the north (act 2): a farm, and what is kept on it. Among the others in props.js, and built the same way.
// FARSTACK is the place nobody goes to and nobody speaks of: only its smoke is ever seen, a long way off over the water. It
// has no inside, no name and no boards on it, and is to get none (Mikko 28.12.2026: "piipusta nousee vain savua").
import * as THREE from 'three';
import { shade, rng } from '../models/kit.js';

const WOOD = 0x8a6242, DARKWOOD = 0x5a4030, IRON = 0x343b44, WHITE = 0xe8e5da, COPE = 0xb9bfc2, CREAM = 0xf0e4c8, WARM = 0xffd68a;
export const RIBBONS = { blue: 0x5b8fb8, green: 0x6fa06a, grey: 0x8f9296 };
let puff = null;
function puffMap() {   // one soft round of smoke, a little ragged
    if (puff) return puff; const n = 128, cv = Object.assign(document.createElement('canvas'), { width: n, height: n }), g = cv.getContext('2d'), r = rng(77);
    for (let i = 0; i < 26; i++) { const a = r() * 6.3, d = r() * 30, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, q = 14 + r() * 20, f = g.createRadialGradient(x, y, 0, x, y, q); f.addColorStop(0, 'rgba(255,255,255,0.2)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, n, n); }
    puff = new THREE.CanvasTexture(cv); return puff;
}
const bow = (k, x, y, z, color, s = 1) => { for (const q of [-1, 1]) { k.box(x + (q < 0 ? -0.2 : 0.03) * s, y - 0.07 * s, z, x + (q < 0 ? -0.03 : 0.2) * s, y + 0.09 * s, z + 0.03, color, { bevel: 0.01 }); k.quad([x + q * 0.02 * s, y, z + 0.02], [x + q * 0.09 * s, y, z + 0.02], [x + q * 0.17 * s, y - 0.42 * s, z + 0.02], [x + q * 0.08 * s, y - 0.42 * s, z + 0.02], shade(color, 0.9)); k.quad([x + q * 0.08 * s, y - 0.42 * s, z + 0.02], [x + q * 0.17 * s, y - 0.42 * s, z + 0.02], [x + q * 0.09 * s, y, z + 0.02], [x + q * 0.02 * s, y, z + 0.02], shade(color, 0.9)); } k.box(x - 0.04 * s, y - 0.05 * s, z, x + 0.04 * s, y + 0.06 * s, z + 0.045, shade(color, 1.1), { bevel: 0.01 }); };

export const FARM = {
    // s.day2: there is more of it
    farstack(c) {
        const g = c.part((k) => k.box(-0.1, -9, -0.1, 0.1, -8.8, 0.1, IRON, { bevel: 0 }), { sea: true }), flat = new THREE.MeshBasicMaterial({ fog: false }), far = new THREE.MeshBasicMaterial({ fog: false });
        const put = (geo, x, y, z, m = flat) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); };
        put(new THREE.SphereGeometry(1, 24, 8).scale(74, 4.2, 22), 4, -0.6, 0, far); put(new THREE.BoxGeometry(52, 8.4, 14), -16, 6, 0); put(new THREE.BoxGeometry(24, 13, 13), 24, 8, 1); put(new THREE.BoxGeometry(9, 5.4, 9), -46, 5, 2);
        for (let i = 0; i < 6; i++) put(new THREE.CylinderGeometry(0.01, 5.9, 3, 4, 1).rotateY(Math.PI / 4).scale(1.04, 1, 1.68), -37.7 + i * 8.7, 11.7, 0);
        put(new THREE.CylinderGeometry(1.9, 3.1, 44, 14), 8, 23, -3); put(new THREE.CylinderGeometry(2.3, 2.3, 1.4, 14), 8, 44, -3);
        put(new THREE.BoxGeometry(60, 1.2, 3.4), -2, 1.2, 15); for (let i = 0; i < 9; i++) put(new THREE.BoxGeometry(0.5, 5, 0.5), -30 + i * 7, -0.4, 16.2);   // a long landing in front of it, on legs
        put(new THREE.BoxGeometry(6, 6, 5), 0, 4, 12); put(new THREE.ConeGeometry(4.9, 2.6, 4).rotateY(Math.PI / 4), 0, 8.3, 12);                              // …with a shed on it, where the rope goes in
        put(new THREE.CylinderGeometry(0.9, 1.2, 15, 10), 26, 21, -2); for (const y of [14, 25, 36]) put(new THREE.CylinderGeometry(3.25 - y * 0.027, 3.35 - y * 0.027, 0.9, 14), 8, y, -3);
        const lit = new THREE.MeshBasicMaterial({ fog: false }), rows = []; for (let i = 0; i < 13; i++) if (Math.abs(-40 + i * 3.9) > 5) rows.push([-40 + i * 3.9, 6.4, 7.08]); for (let i = 0; i < 5; i++) rows.push([15.4 + i * 4.2, 9.6, 7.6]);
        for (const [x, y, z] of rows) put(new THREE.PlaneGeometry(1.5, 2.1), x, y, z, lit);   // narrow windows, all of a height, and all of them lit
        const N = 34, smoke = Array.from({ length: N }, (_, i) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffMap(), transparent: true, depthWrite: false, fog: false, rotation: i * 1.7 })); g.add(o); return o; });
        const haze = new THREE.Color(0xb9c4c8), dark = new THREE.Color(0x1b1e23), warm = new THREE.Color(0xe0a860), full = new THREE.Color(); let much = null, top = null;
        c.tick((s, now, seconds) => {
            if (!top) { top = g; while (top.parent) top = top.parent; } if (top.fog) haze.copy(top.fog.color);
            much = much === null ? (s.day2 ? 1 : 0.5) : much + ((s.day2 ? 1 : 0.5) - much) * Math.min(1, seconds * 0.25);
            flat.color.copy(haze).lerp(dark, 0.66); far.color.copy(haze).lerp(dark, 0.46); lit.color.copy(haze).lerp(warm, 0.55 + 0.35 * (1 - Math.min(1, haze.r + haze.g * 0.5)));
            smoke.forEach((o, i) => { const u = (now * 0.021 + i / N) % 1, w = Math.sin(i * 12.9) * 0.5 + 0.5, r = 4 + u * (26 + w * 12) * (0.7 + much * 0.5); o.position.set(8 + Math.pow(u, 1.35) * 84 + Math.sin(u * 9 + i) * 2.4 * u, 45.5 + Math.pow(u, 0.72) * (26 + much * 16) + (w - 0.5) * 12 * u, -3 + (w - 0.5) * 10 * u); o.scale.setScalar(r); o.material.opacity = Math.min(1, u * 14) * Math.pow(1 - u, 1.3) * (0.45 + much * 0.5); o.material.color.copy(full.copy(haze).lerp(dark, (0.34 + much * 0.36) * (1 - u * 0.75))); });
        });
    },
    // a long white shed with three doors in it: one for each ribbon
    threedoors(c, { doors = [-8, 0, 8], w = 27 }) {
        const k = c.k, d = 3.4, h = 3.5, r = rng(5), names = ['blue', 'green', 'grey'], edges = [-w / 2, ...doors.flatMap(x => [x - 0.95, x + 0.95]), w / 2];
        for (let i = 0; i < edges.length; i += 2) { const a = edges[i], b = edges[i + 1], n = Math.max(1, Math.round((b - a) / 0.62)); for (let j = 0; j < n; j++) k.box(a + (b - a) * j / n + 0.01, -0.4, -0.12, a + (b - a) * (j + 1) / n - 0.01, h, 0.06, shade(WHITE, 0.95 + r() * 0.07), { bevel: 0.015 }); c.solid(a, -d, b, 0.12, h); }
        k.box(-w / 2, -0.4, -d, w / 2, h, -d + 0.15, WHITE); for (const x of [-w / 2, w / 2 - 0.15]) k.box(x, -0.4, -d, x + 0.15, h, 0, WHITE); k.box(-w / 2, 0.01, -d, w / 2, 0.05, 0, 0x4a463e, { bevel: 0 }); c.solid(-w / 2, -d, w / 2, -d + 0.4, h);
        for (const x of [...doors.map(q => q - 3.6), doors[2] + 3.6]) k.box(x - 0.06, 0, -d, x + 0.06, h, -0.1, 0x3b3a38, { bevel: 0 });
        k.quad([-w / 2 - 0.5, h - 0.05, 0.75], [w / 2 + 0.5, h - 0.05, 0.75], [w / 2 + 0.5, h + 1.15, -d / 2], [-w / 2 - 0.5, h + 1.15, -d / 2], 0x68747a); k.quad([w / 2 + 0.5, h - 0.05, -d - 0.75], [-w / 2 - 0.5, h - 0.05, -d - 0.75], [-w / 2 - 0.5, h + 1.15, -d / 2], [w / 2 + 0.5, h + 1.15, -d / 2], 0x5c676d);
        k.box(-w / 2 - 0.5, h - 0.17, 0.62, w / 2 + 0.5, h - 0.03, 0.78, COPE, { bevel: 0.03 });
        doors.forEach((x, i) => { const q = RIBBONS[names[i]]; for (const s of [-1, 1]) k.box(x + s * 1.02 - 0.09, 0, -0.14, x + s * 1.02 + 0.09, 2.62, 0.13, q, { bevel: 0.03 }); k.box(x - 1.11, 2.5, -0.14, x + 1.11, 2.72, 0.13, q, { bevel: 0.03 }); k.box(x - 0.95, 2.72, -0.1, x + 0.95, h, 0.06, WHITE); k.box(x - 0.95, 0, -1.3, x + 0.95, 2.6, -1.24, 0x23211f, { bevel: 0 }); bow(k, x, 3.05, 0.09, q, 1.5); k.box(x - 0.8, 0.04, 0.2, x + 0.8, 0.09, 0.95, 0x6b5a45, { bevel: 0.01 }); });
    },
    // a flat white ferry with two benches, on a rope. Nobody rows it. s._cart: 'out' while it is gone
    ropeferry(c) {
        const g = c.part((k) => {
            k.box(-2.7, -0.35, -4, 2.7, 0.4, 3, WHITE, { bevel: 0.08 }); for (let i = 0; i < 11; i++) k.box(-2.6, 0.4, -3.9 + i * 0.62, 2.6, 0.45, -3.32 + i * 0.62, shade(0xa98a62, 0.9 + (i % 3) * 0.06), { bevel: 0 });
            for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) k.box(s * 2.55 - 0.05, 0.4, -3.8 + i * 1.32, s * 2.55 + 0.05, 1.4, -3.7 + i * 1.32, WHITE); k.box(s * 2.55 - 0.06, 1.36, -3.9, s * 2.55 + 0.06, 1.46, 2.9, WHITE); k.box(s * 2.55 - 0.03, 0.86, -3.9, s * 2.55 + 0.03, 0.94, 2.9, WHITE); }
            for (const z of [-2, 0.2]) { k.box(-1.9, 0.86, z - 0.24, 1.9, 0.94, z + 0.24, WOOD); for (const x of [-1.6, 0, 1.6]) k.box(x - 0.06, 0.45, z - 0.18, x + 0.06, 0.86, z + 0.18, DARKWOOD); }
            k.rod([0, 0.4, -3.7], [0, 2.3, -3.7], 0.05, IRON); k.box(-0.14, 2.0, -3.84, 0.14, 2.36, -3.56, IRON, { bevel: 0.03 }); k.on('glow', () => k.box(-0.1, 2.05, -3.86, 0.1, 2.3, -3.54, WARM, { bevel: 0 }));
        }, { sea: true }), y = g.position.y, y0 = c.sea(); c.mover('ropeferry', g);
        const k = c.k; k.rod([0, y0 + 0.62, 4.8], [0, y0 + 0.5, -150], 0.035, 0x6b5a45, { n: 5 }); k.lathe([[y0 - 0.2, 0.14], [y0 + 1.1, 0.11]], DARKWOOD, { n: 8, z: 4.8, end: true });
        let d = 0; c.tick((s, now, seconds) => { const to = s._cart === 'out' ? 110 : 0; d += Math.sign(to - d) * Math.min(Math.abs(to - d), seconds * (to ? Math.min(3.2, 0.3 + d * 0.16) : 14)); g.position.set(0, y + Math.sin(now * 0.9) * 0.05, -d); g.rotation.set(Math.sin(now * 0.7) * 0.008, 0, Math.sin(now * 0.8) * 0.01); });
    },
    ribbonrack(c) {   // spools of it, a great many blue ones; the place for the grey is empty till there is some (s.grey)
        const k = c.k, spool = (m, x, y, col, big = 1) => m.at({ x, y, z: 0, roll: 0 }, () => { m.lathe([[0, 0.17], [0.03, 0.17]], WOOD, { n: 12, start: true, end: true }); m.lathe([[0.03, 0.13 * big], [0.2, 0.13 * big]], col, { n: 14 }); m.lathe([[0.2, 0.17], [0.23, 0.17]], WOOD, { n: 12, start: true, end: true }); });
        for (const x of [-1.5, 1.5]) k.box(x - 0.05, 0, -0.22, x + 0.05, 2.2, 0.22, WOOD); for (let j = 0; j < 4; j++) { const y = 0.3 + j * 0.5; k.box(-1.5, y, -0.22, 1.5, y + 0.05, 0.22, WOOD); if (j) for (let i = 0; i < 7; i++) if (j !== 1 || i < 3) spool(k, -1.2 + i * 0.4, y + 0.05, shade(j === 3 || j === 2 && i < 4 ? RIBBONS.blue : RIBBONS.green, 0.92 + (i % 3) * 0.07)); }
        const grey = c.part((m) => { for (let i = 0; i < 3; i++) spool(m, 0.4 + i * 0.4, 0.85, RIBBONS.grey, 0.8 + i * 0.1); }); c.tick((s) => { grey.visible = !!s.grey; }); c.solid(-1.55, -0.25, 1.55, 0.25, 2);
    },
    lockers(c) {   // five of them, and the third one sticks (s.opened)
        const k = c.k; k.box(-1.6, 0, -0.32, 1.6, 2.05, 0.2, 0x75838c, { bevel: 0.02 }); const face = (m, x) => { m.box(x - 0.29, 0.08, 0, x + 0.29, 1.98, 0.045, 0x8d9ca5, { bevel: 0.015 }); for (let i = 0; i < 3; i++) m.box(x - 0.14, 1.6 + i * 0.09, 0.045, x + 0.14, 1.63 + i * 0.09, 0.055, IRON, { bevel: 0 }); m.box(x + 0.16, 0.95, 0.045, x + 0.21, 1.12, 0.09, 0xd9a441, { bevel: 0.01 }); };
        for (const i of [0, 1, 3, 4]) k.at({ z: 0.2 }, () => face(k, -1.28 + i * 0.64)); k.box(-0.28, 0.09, 0.2, 0.28, 1.97, 0.206, 0x2a2f34, { bevel: 0 });
        const door = c.part((m) => face(m, 0.29)); door.position.set(-0.29, 0, 0.205); let a = null; c.tick((s, now, seconds) => { const to = s.opened ? -1.9 : 0; a = a === null ? to : a + (to - a) * Math.min(1, seconds * 6); door.rotation.y = a; }); c.solid(-1.6, -0.32, 1.6, 0.3, 2);
    },
    souppot(c) {   // on its stove; the ladle is in it till one has it (s.gotLadle)
        const k = c.k; k.box(-0.95, 0, -0.5, 0.95, 0.86, 0.5, 0x4a4f57, { bevel: 0.04 }); k.box(-0.7, 0.2, 0.5, -0.05, 0.68, 0.55, 0x2c3037, { bevel: 0.02 }); k.on('glow', () => k.box(-0.6, 0.28, 0.55, -0.15, 0.34, 0.56, 0xff9a50, { bevel: 0 })); k.rod([0.7, 0.86, -0.3], [0.7, 3.6, -0.3], 0.1, IRON, { n: 8 });
        k.lathe([[0.86, 0.5], [0.9, 0.54], [1.5, 0.54], [1.54, 0.58], [1.55, 0.5], [1.4, 0.5]], 0x8f9aa1, { n: 18, x: -0.25, end: 0x9a958a }); const ladle = c.part((m) => { m.rod([-0.1, 1.38, 0.05], [0.28, 2.05, 0.2], 0.022, 0xc9ced6, { n: 6 }); }); c.tick((s) => { ladle.visible = !s.gotLadle; }); c.solid(-1, -0.55, 1, 0.55, 1.5);
    },
    coatpegs(c, { n = 6 }) { const k = c.k, r = rng(9); k.box(-n * 0.3, 1.72, -0.04, n * 0.3, 1.86, 0.02, WOOD, { bevel: 0.02 }); for (const x of [-n * 0.3 + 0.1, n * 0.3 - 0.1]) k.box(x - 0.04, 0, -0.04, x + 0.04, 1.8, 0.02, WOOD); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.58, q = shade(0x868b90, 0.88 + r() * 0.2); k.loft([[1.7, 0.2, 0.07], [1.5, 0.23, 0.11], [1.1, 0.21, 0.1], [0.62, 0.26, 0.12]].map(([y, a, b]) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [x + u, y, 0.12 + v])), q, { start: true }); } },
    umbrella(c) { const k = c.k, y = 1.95; k.rod([0, 0.02, 0], [0, y + 0.1, 0], 0.018, DARKWOOD, { n: 5 }); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = (i + 1) / 10 * Math.PI * 2, P = (t, r, h) => [Math.cos(t) * r, h, Math.sin(t) * r], q = i % 2 ? 0xf0c63a : 0xe6b92c; k.quad(P(b, 0.78, y - 0.3), P(a, 0.78, y - 0.3), P(a, 0.42, y - 0.04), P(b, 0.42, y - 0.04), q); k.tri(P(b, 0.42, y - 0.04), P(a, 0.42, y - 0.04), [0, y + 0.06, 0], q); } },
    ribbondesk(c) { const k = c.k; k.box(-0.95, 0.78, -0.4, 0.95, 0.86, 0.4, WOOD, { bevel: 0.02 }); for (const x of [-0.85, 0.85]) for (const z of [-0.32, 0.32]) k.box(x - 0.045, 0, z - 0.045, x + 0.045, 0.78, z + 0.045, DARKWOOD); k.box(-0.95, 0.42, 0.36, 0.95, 0.78, 0.4, 0xf4ecd8, { bevel: 0 });
        const roll = (m, x, col) => { m.lathe([[0.86, 0.15], [0.89, 0.15]], WOOD, { n: 12, x, end: true }); m.lathe([[0.89, 0.12], [1.03, 0.12]], col, { n: 14, x, end: true }); }; roll(k, -0.6, RIBBONS.blue); roll(k, -0.2, RIBBONS.green); const g = c.part((m) => roll(m, 0.2, RIBBONS.grey)); c.tick((s) => { g.visible = !!s.grey; }); k.box(0.5, 0.86, -0.2, 0.82, 0.875, 0.2, CREAM, { bevel: 0 }); c.solid(-1, -0.45, 1, 0.45, 1); },
};
