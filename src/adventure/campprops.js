// The set pieces of a place one is kept in, some of which come down (release.js; whoever writes the next dark island may
// want them too). They are among the others in props.js, and are built the same way.
//   s.blown   what went up has gone up: the tower goes over · s.down   and after it the walls and the houses
//   falls: how many seconds after that a wall or a room comes down. (Come back to later, it all lies where it fell.)
import * as THREE from 'three';
import { shade, rng } from '../models/kit.js';
import { campfire } from '../fire-view.js';

const WOOD = 0x8a6242, DARKWOOD = 0x5a4030, IRON = 0x343b44, STONE = 0x9d9a94, CREAM = 0xf0e4c8, WARM = 0xffd68a, WHITE = 0xe8e5da, COPE = 0xb9bfc2, BLUE = 0x6f9fb0, BRASS = 0xd9a441;
const H = 2.5;   // how high a wall is

// How far down it is by now, 0 … 1 and a small bounce; there at once, if it had come down before one came.
function falling(key, delay, takes) {
    let t = null;
    return (s, seconds) => { if (!s[key]) { t = -delay; return 0; } if (t === null) t = 99; t += Math.min(seconds, 0.05); if (t < takes) { const q = Math.max(0, t / takes); return q * q * q; } const b = t - takes; return 1 - 0.05 * Math.abs(Math.sin(b * 9)) * Math.exp(-b * 4); };
}
// what burns afterwards: the game's own fire (fire-view.js), as large as is wanted
const burn = (g, x, z, size) => { const f = campfire(); f.position.set(x, 0.1, z); f.scale.setScalar(size); g.add(f); };
function rubble(k, w, d, n, color, seed) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = (r() - 0.5) * w, z = (r() - 0.5) * d, q = 0.14 + r() * 0.34; k.at({ x, y: 0.02 + r() * 0.1, z, yaw: r() * 6, roll: (r() - 0.5) * 0.7 }, () => k.box(-q, 0, -q * 0.6, q, q * 0.7, q * 0.6, shade(color, 0.7 + r() * 0.35), { bevel: 0.03 })); } }
// a flower as somebody paints one who has been told to: petals, and a face
function flower(k, x, y, z, color, size) {
    k.box(x - 0.025, 0.12, z, x + 0.025, y, z + 0.012, 0x5f9a48, { bevel: 0 });
    for (const q of [-1, 1]) k.box(x + (q < 0 ? -0.22 : 0.02), y * 0.4 + q * 0.06, z, x + (q < 0 ? -0.02 : 0.22), y * 0.4 + q * 0.06 + 0.08, z + 0.012, 0x6fae56, { bevel: 0 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; k.at({ x: x + Math.cos(a) * size * 0.62, y: y + Math.sin(a) * size * 0.62, z, pitch: Math.PI / 2 }, () => k.lathe([[0, size * 0.42], [0.016, size * 0.42]], color, { n: 9, end: true })); }
    k.at({ x, y, z, pitch: Math.PI / 2 }, () => k.lathe([[0, size * 0.48], [0.028, size * 0.48]], 0xf6d46a, { n: 12, end: true }));
    for (const q of [-1, 1]) k.box(x + q * size * 0.17 - 0.016, y + 0.02, z + 0.028, x + q * size * 0.17 + 0.016, y + 0.075, z + 0.036, 0x2c2a33, { bevel: 0 });
    for (let i = -3; i <= 3; i++) k.box(x + i * size * 0.075 - 0.014, y - size * 0.2, z + 0.028, x + i * size * 0.075 + 0.014, y - size * 0.16, z + 0.036, 0x2c2a33, { bevel: 0 });
}
const panel = (k, long, high, color, n) => { k.box(-long / 2, -0.4, -0.13, long / 2, high, 0.13, shade(color, 0.96 + (n % 3) * 0.03), { bevel: 0.02 }); k.box(-long / 2 - 0.04, high, -0.19, long / 2 + 0.04, high + 0.14, 0.19, COPE, { bevel: 0.03 }); k.box(-long / 2, -0.1, -0.15, long / 2, 0.16, 0.15, shade(color, 0.72), { bevel: 0.02 }); };
// An upright piece that goes over backwards (or forwards: way) about its own foot when its time comes.
function hinged(c, build, x, z, yaw, way, falls, takes = 0.9) {
    const g = c.part(build); g.position.set(x, c.low(x, z), z); g.rotation.order = 'YXZ'; g.rotation.y = yaw;
    if (falls !== undefined) { const f = falling('down', falls, takes); c.tick((s, now, seconds) => { g.rotation.x = way * f(s, seconds) * 1.5; }); }
    return g;
}

export const CAMP = {
    // ---------- what keeps one in ----------
    campwall(c, { to, painted = false, falls }) {
        const [ex, ez] = to, long = Math.hypot(ex, ez), n = Math.max(1, Math.round(long / 3)), each = long / n, yaw = Math.atan2(-ez, ex), r = rng(Math.round(ex * 7 + ez * 3) + 99);
        const colours = [0xe58fa6, 0x7fb0d9, 0xe8a05a, 0xb79ad0];
        for (let i = 0; i < n; i++) {
            const t = (i + 0.5) / n, x = ex * t, z = ez * t, build = (k) => { panel(k, each, H, WHITE, i); if (painted) for (const q of [-0.27, 0.24]) flower(k, q * each, 1.05 + r() * 0.65, 0.14, colours[Math.floor(r() * 4)], 0.34 + r() * 0.08); };
            const side = painted && Math.abs(yaw) > 2 ? yaw + Math.PI : yaw;   // (its painted side to the south)
            if (falls !== undefined) hinged(c, build, x, z, side, -1, falls + i * 0.16); else c.k.at({ x, y: c.low(x, z), z, yaw: side }, () => build(c.k));
        }
        c.wall([0, 0], [ex, ez], 0.2, H);
    },
    campgate(c) {
        const k = c.k; for (const x of [-3, 3]) { k.box(x - 0.22, -0.3, -0.22, x + 0.22, 2.9, 0.22, WHITE, { bevel: 0.04 }); k.lump([x, 3.1, 0], 0.24, 0.2, 0xf6d46a, 3, { sides: 9 }); }
        for (const s of [-1, 1]) { const wing = c.part((k) => { for (let i = 0; i < 9; i++) { const x = s * (0.16 + i * 0.31) - s * 2.78; k.box(x - 0.09, 0.12, -0.03, x + 0.09, 1.95 + Math.sin(i / 8 * Math.PI) * 0.35, 0.03, 0xf4f1e6, { bevel: 0.015 }); } for (const y of [0.5, 1.6]) k.box(Math.min(s * -2.73, 0), y, -0.06, Math.max(s * -2.73, 0), y + 0.12, -0.02, BLUE, { bevel: 0.01 }); }); wing.position.x = s * 2.78; let w = 0; c.tick((q, now, seconds) => { w += ((q._gate ? 1 : 0) - w) * Math.min(1, seconds * 3); wing.rotation.y = s * w * 1.35; }); }   // (it stands open while somebody goes through)
        k.box(-0.35, 1.1, 0.03, 0.35, 1.2, 0.09, IRON); k.box(-0.35, 1.1, -0.14, 0.35, 1.2, -0.07, IRON); c.solid(-3, -0.2, 3, 0.2, H);
    },
    gramophone(c) {
        const k = c.k; for (const x of [-0.26, 0.26]) for (const z of [-0.22, 0.22]) k.rod([x, 0, z], [x * 0.9, 0.68, z * 0.9], 0.03, DARKWOOD, { n: 5 });
        k.box(-0.34, 0.68, -0.3, 0.34, 0.95, 0.3, 0x7a4b3a, { bevel: 0.03 }); const disc = c.part((m) => { m.lathe([[0, 0.24], [0.02, 0.24]], 0x26242a, { n: 18, end: true }); m.lathe([[0.02, 0.08], [0.026, 0.08]], 0xb23a2e, { n: 10, end: true }); m.box(0.1, 0.02, -0.012, 0.22, 0.024, 0.012, 0x4a4850, { bevel: 0 }); }); disc.position.set(0, 0.96, 0.02); c.tick((s, now) => { disc.rotation.y = -now * 4; });
        k.rod([0.2, 0.95, -0.22], [0.16, 1.24, -0.22], 0.03, BRASS); k.loft([[0.05, 1.22, -0.2], [0.12, 1.32, -0.02], [0.22, 1.44, 0.16], [0.42, 1.52, 0.32]].map(([q, y, z]) => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return [0.12 + Math.cos(a) * q, y + Math.sin(a) * q, z]; })), BRASS);
        c.solid(-0.36, -0.32, 0.36, 0.32, 1.3);
    },
    watchtower(c) {   // it goes over to the north-east, its foot where it was
        const T = 6.2, tower = c.part((k) => {
            for (const x of [-1, 1]) for (const z of [-1, 1]) k.rod([x * 1.25, -0.6, z * 1.25], [x * 0.95, T, z * 0.95], 0.12, 0xd8d4c6, { n: 6 });
            for (const [y, w] of [[1.7, 1.17], [3.6, 1.08], [5.2, 1]]) for (const s of [-1, 1]) { k.box(-w, y, s * w - 0.05, w, y + 0.13, s * w + 0.05, BLUE); k.box(s * w - 0.05, y, -w, s * w + 0.05, y + 0.13, w, BLUE); }
            for (const s of [-1, 1]) k.rod([-1.15 * s, 1.8, 1.15], [1.05 * s, 3.6, 1.06], 0.045, 0xd8d4c6, { n: 4 });
            k.box(-1.5, T, -1.5, 1.5, T + 0.16, 1.5, WOOD, { bevel: 0.03 }); for (const s of [-1, 1]) { k.box(-1.5, T + 0.16, s * 1.44 - 0.05, 1.5, T + 1.05, s * 1.44 + 0.05, WHITE, { bevel: 0.02 }); k.box(s * 1.44 - 0.05, T + 0.16, -1.5, s * 1.44 + 0.05, T + 1.05, 1.5, WHITE, { bevel: 0.02 }); }
            for (const x of [-1, 1]) for (const z of [-1, 1]) k.rod([x * 1.4, T, z * 1.4], [x * 1.4, T + 2.1, z * 1.4], 0.06, DARKWOOD, { n: 5 });
            k.loft([[-1.85, -1.85], [1.85, -1.85], [1.85, 1.85], [-1.85, 1.85]].reduce((o, [x, z]) => { o[0].push([x, T + 2.1, z]); o[1].push([x * 0.08, T + 3, z * 0.08]); return o; }, [[], []]), 0xf6d46a, { start: true, end: true });
            k.rod([0, T + 1.2, 0.5], [0, T + 1.05, 1.1], 0.34, IRON, { n: 10 });
        });
        const bright = c.part((k) => k.on('glow', () => k.at({ y: T + 1.04, z: 1.12, pitch: Math.PI / 2 }, () => k.lathe([[0, 0.3], [0.02, 0.3]], 0xfff6d0, { n: 12, end: true })))), shown = c.sign('WELL-WISHER', 2.6, 0.6, 0, T + 0.6, 1.51), left = c.sign('WELL', 1.4, 0.55, 4.6, 0.35, -1.6, { roll: 0.2 });
        for (const o of [bright, shown]) tower.add(o); left.rotation.x = -1.1; const heap = c.part((k) => { rubble(k, 9, 6, 26, WHITE, 41); }); burn(heap, 0.4, 2, 2.6); burn(heap, -3.2, 1.2, 1.8); heap.position.set(4.5, 0, -2.6);
        const axis = new THREE.Vector3(-0.55, 0, -0.83).normalize(), f = falling('blown', 1.5, 1.9);
        c.tick((s, now, seconds) => { const q = f(s, seconds); tower.quaternion.setFromAxisAngle(axis, q * 1.46); tower.position.y = -q * 0.25; bright.visible = !!s.night && !s.blown; shown.visible = q < 0.98; left.visible = heap.visible = q >= 0.98; });
        c.solid(-1.35, -1.35, 1.35, 1.35, 3);
    },
    lamppole(c) { const k = c.k; k.rod([0, 0, 0], [0, 5.3, 0], 0.11, 0xd8d4c6, { n: 8, tip: 0.07 }); k.rod([0, 5.2, 0], [-0.5, 5.4, 0.4], 0.26, IRON, { n: 9 }); const g = c.part((m) => m.on('glow', () => m.lump([-0.54, 5.4, 0.43], 0.22, 0.2, 0xfff6d0, 3, { sides: 9 }))); c.tick((s) => { g.visible = !!s.night && !s.blown; }); c.solid(-0.15, -0.15, 0.15, 0.15, 3); },
    // ---------- the yard ----------
    campbell(c) { const k = c.k; for (const x of [-0.7, 0.7]) k.box(x - 0.08, 0, -0.08, x + 0.08, 2.7, 0.08, WHITE); k.box(-0.95, 2.62, -0.11, 0.95, 2.8, 0.11, BLUE, { bevel: 0.03 }); k.lathe([[1.75, 0.42], [1.85, 0.34], [2.15, 0.24], [2.36, 0.12], [2.42, 0.02]], BRASS, { n: 14, end: true }); k.rod([0, 2.4, 0], [0, 2.64, 0], 0.03, IRON); k.lump([0, 1.72, 0], 0.09, 0.09, IRON, 2, { sides: 7 }); k.rod([0, 1.7, 0], [0.05, 0.9, 0.02], 0.018, CREAM, { n: 4 }); c.solid(-0.8, -0.12, 0.8, 0.12, 2.4); },
    daysboard(c) { const k = c.k; for (const x of [-1.1, 1.1]) k.box(x - 0.06, 0, -0.06, x + 0.06, 2.3, 0.06, WHITE); k.box(-1.25, 0.95, 0.05, 1.25, 2.25, 0.12, BLUE, { bevel: 0.02 }); c.sign('DAYS SINCE ANYBODY LEFT', 2.3, 0.34, 0, 2, 0.13); c.sign('0', 0.9, 0.78, 0, 1.38, 0.13, { ink: '#f4f1e6', paper: '#2f4a3c' }); c.solid(-1.2, -0.1, 1.2, 0.15, 2.2); },
    // a notice on two posts, or on a wall (post: false): says(s) → its lines, and they are not always the same ones
    campsign(c, { says, w = 2.5, post = true }) {
        const k = c.k, n = says({}).length, h = n * 0.3 + 0.16, y = post ? 1.05 : 1.2; if (post) { for (const x of [-w / 2 + 0.15, w / 2 - 0.15]) k.box(x - 0.05, 0, -0.05, x + 0.05, y + h + 0.1, 0.05, WHITE); c.solid(-w / 2, -0.1, w / 2, 0.12, 2); }
        k.box(-w / 2, y, 0.05, w / 2, y + h, 0.11, CREAM, { bevel: 0.02 }); for (let i = 0; i < n; i++) c.words((s) => says(s)[i] ?? ' ', w - 0.14, 0.28, 0, y + h - 0.23 - i * 0.3, 0.118, { ink: '#2f5a6e', paper: '#f2ead2' });
    },
    // new paint on an old notice, and the new paint has not lasted
    wornsign(c, { now, was }) {
        const k = c.k; k.box(-1.3, 1.15, 0.02, 1.3, 2.15, 0.08, 0xd9d2ba, { bevel: 0.02 });
        const W = 768, H = 296, cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = cv.getContext('2d'), r = rng(19), text = (lines, ink, font, dy) => { g.fillStyle = ink; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((t, i) => g.fillText(t, W / 2, H * (i + 0.5) / lines.length + dy, W * 0.94)); };
        g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, W, H); text(now, '#4a86a6', '700 58px Georgia, serif', 0);
        g.save(); g.beginPath(); for (const [x, y, q] of [[120, 74, 118], [330, 128, 96], [610, 196, 132], [470, 246, 80], [70, 250, 86], [700, 60, 60]]) { for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, l = q * (0.6 + r() * 0.5); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * l, y + Math.sin(a) * l * 0.62); } g.closePath(); } g.clip(); g.fillStyle = '#c4b78f'; g.fillRect(0, 0, W, H); text(was, '#4a1f1a', '900 60px Arial, sans-serif', 4); g.restore();
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = c.sign(' ', 2.46, 0.92, 0, 1.65, 0.09); m.material.map = m.material.emissiveMap = t; m.material.needsUpdate = true;
    },
    campstand(c) { const k = c.k; k.box(-1.7, 0, -1.1, 1.7, 0.34, 0.9, 0xd8d4c6, { bevel: 0.04 }); k.box(-1.2, 0.34, -0.9, 1.2, 0.4, 0.8, 0xb0566a, { bevel: 0.01 }); k.box(-0.42, 0.4, 0.2, 0.42, 1.4, 0.55, WHITE, { bevel: 0.03 }); k.at({ y: 1.42, z: 0.36, pitch: 0.35 }, () => k.box(-0.5, 0, -0.26, 0.5, 0.06, 0.26, BLUE)); c.solid(-1.7, -1.1, 1.7, 0.9, 0.5); },
    campline(c) { const k = c.k, r = rng(12); for (const x of [-3.4, 3.4]) { k.rod([x, 0, 0], [x, 2.2, 0], 0.07, WHITE); k.box(x - 0.04, 2.05, -0.5, x + 0.04, 2.15, 0.5, WHITE); } for (const z of [-0.45, 0.45]) k.rod([-3.4, 2.1, z], [3.4, 2.1, z], 0.012, CREAM, { n: 4 }); for (const [x, w, h, z] of [[-2.5, 0.9, 1.3, -0.45], [-1.2, 1, 1.5, -0.45], [1.6, 1.1, 1.4, -0.45], [2.6, 0.6, 0.8, 0.45], [-2, 0.6, 0.8, 0.45]]) k.quad([x - w / 2, 2.1, z], [x + w / 2, 2.1, z], [x + w / 2 - 0.03, 2.1 - h, z + 0.12 * r()], [x - w / 2 + 0.05, 2.1 - h, z + 0.2 * r()], 0xf2efe6); k.box(-0.9, 0, 0.9, 0.5, 0.8, 1.4, 0xb8a888, { bevel: 0.03 }); k.box(-0.95, 0.8, 0.85, 0.55, 0.86, 1.45, 0xf2efe6); k.box(-0.3, 0.86, 1, 0.05, 1, 1.22, IRON, { bevel: 0.04 }); c.solid(-3.5, -0.1, -3.3, 0.1, 2); c.solid(3.3, -0.1, 3.5, 0.1, 2); },
    deadcoat(c) { const k = c.k, C = 0x7a5636; k.rod([-0.34, 2.02, 0.45], [0.34, 2.02, 0.45], 0.025, WOOD, { n: 5 }); k.loft([[1.98, 0.36, 0.08], [1.8, 0.34, 0.12], [1.2, 0.36, 0.13], [0.72, 0.46, 0.17]].map(([y, w, d]) => [[-w, y, 0.45 - d], [w, y, 0.45 - d], [w, y, 0.45 + d], [-w, y, 0.45 + d]]), C, { start: true, end: true }); for (const s of [-1, 1]) k.rod([s * 0.34, 1.92, 0.45], [s * 0.46, 1.2, 0.47], 0.085, shade(C, 0.9), { n: 6 }); k.box(-0.012, 0.74, 0.6, 0.012, 1.9, 0.63, shade(C, 0.6), { bevel: 0 }); c.sign('20', 0.24, 0.18, 0.18, 1.62, 0.6); k.on('shade', () => { const n = 14; for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283; k.triC([[0, 0.05, 0.5], [Math.cos(a) * 0.6, 0.05, 0.5 + Math.sin(a) * 0.5], [Math.cos(b) * 0.6, 0.05, 0.5 + Math.sin(b) * 0.5]], [0x6a7078, 0xffffff, 0xffffff]); } }); },
    // ---------- the houses, seen into: no roof, and no wall towards the one looking ----------
    camproom(c, { w, d, wall, trim = COPE, falls, carpet = false }) {
        const k = c.k, h = 2.7, r = rng(Math.round(w * 9)); k.box(-w / 2 - 0.15, -0.6, -d / 2 - 0.15, w / 2 + 0.15, 0.02, d / 2 + 0.15, STONE, { bevel: 0.03 });
        for (let z = -d / 2; z < d / 2 - 0.1; z += 0.5) k.box(-w / 2, 0.02, z + 0.015, w / 2, 0.055, z + 0.485, shade(0xa98a62, 0.84 + r() * 0.24), { bevel: 0 }); if (carpet) k.box(-w * 0.32, 0.055, -d * 0.24, w * 0.3, 0.07, d * 0.3, 0x8c4a58, { bevel: 0 });
        const n = Math.round(w / 3), each = w / n, side = (m, long) => { m.box(-long / 2, 0, -0.1, long / 2, 1.05, 0.1, wall, { bevel: 0.02 }); m.box(-long / 2, 1.05, -0.14, long / 2, 1.15, 0.14, trim, { bevel: 0.02 }); };
        for (let i = 0; i < n; i++) hinged(c, (m) => { m.box(-each / 2, 0, -0.1, each / 2, h, 0.1, shade(wall, 0.97 + (i % 2) * 0.05), { bevel: 0.015 }); m.box(-each / 2, h, -0.15, each / 2, h + 0.13, 0.15, trim, { bevel: 0.02 }); m.box(-each / 2, 0, 0.1, each / 2, 0.2, 0.14, trim); if (i % 2) { m.box(-0.6, 1.15, 0.1, 0.6, 2.15, 0.14, trim); m.box(-0.5, 1.25, 0.12, 0.5, 2.05, 0.15, 0x5a7684, { bevel: 0 }); m.box(-0.03, 1.25, 0.14, 0.03, 2.05, 0.17, trim); } }, -w / 2 + each * (i + 0.5), -d / 2, 0, -1, falls === undefined ? undefined : falls + i * 0.13);
        for (const s of [-1, 1]) hinged(c, (m) => side(m, d), s * w / 2, 0, s * -Math.PI / 2, -1, falls === undefined ? undefined : falls + 0.5);
        if (falls !== undefined) { const g = c.part((m) => { rubble(m, w, d, 34, wall, 7); }); burn(g, -w * 0.25, -1, 2.6); burn(g, w * 0.2, 0.5, 1.9); c.tick((s) => { g.visible = !!s.down; }); }
        c.solid(-w / 2 - 0.12, -d / 2 - 0.12, w / 2 + 0.12, -d / 2 + 0.12, h); for (const s of [-1, 1]) c.solid(s * w / 2 - 0.12, -d / 2, s * w / 2 + 0.12, d / 2, 1.1);
    },
    bunks(c, { n = 3 }) {   // two storeys of them. Who sleeps in them is somebody (release.js: BEDS)
        const k = c.k, W = 2.3, L = 2.1;
        for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * W; for (const sx of [-0.62, 0.62]) for (const sz of [-L / 2, L / 2]) k.box(x + sx - 0.05, 0, sz - 0.05, x + sx + 0.05, 1.95, sz + 0.05, 0xd8d4c6); for (const y of [0.42, 1.38]) { k.box(x - 0.62, y, -L / 2, x + 0.62, y + 0.1, L / 2, WOOD); k.box(x - 0.55, y + 0.1, -L / 2 + 0.05, x + 0.55, y + 0.24, L / 2 - 0.05, 0xe9e4d4, { bevel: 0.04 }); k.box(x - 0.36, y + 0.24, -L / 2 + 0.1, x + 0.36, y + 0.34, -L / 2 + 0.48, 0xffffff, { bevel: 0.04 }); } }
        c.solid(-n * W / 2 + 0.45, -L / 2, n * W / 2 - 0.45, L / 2, 1.9);
    },
    heater(c) { const k = c.k; k.lathe([[0, 0.36], [0.1, 0.4], [1, 0.4], [1.12, 0.3], [1.2, 0.12]], IRON, { n: 12, end: true }); k.rod([0, 1.15, 0], [0, 2.4, 0], 0.09, IRON, { n: 7 }); k.box(-0.24, 0.3, 0.33, 0.24, 0.78, 0.42, 0x23272e); for (const [x, h, col] of [[-0.12, 0.26, 0xd9705c], [0, 0.36, 0xe8a05a], [0.12, 0.24, 0xd9705c]]) k.tri([x - 0.08, 0.36, 0.425], [x + 0.08, 0.36, 0.425], [x, 0.36 + h, 0.425], col); c.solid(-0.4, -0.4, 0.4, 0.4, 1.2); },
    looseboard(c) { const k = c.k; k.at({ y: 0.06, yaw: 0.05 }, () => k.box(-0.85, 0, -0.16, 0.85, 0.045, 0.16, 0xc7a878)); const hole = c.part((m) => { m.box(-0.75, 0.057, 0.22, 0.75, 0.062, 0.95, 0x1c1712, { bevel: 0 }); rubble(m, 1.2, 0.3, 7, 0x6b5138, 3); }), string = c.part((m) => m.chain([[-0.5, 0.08, 0.5], [-0.1, 0.1, 0.3], [0.3, 0.09, 0.1], [0.75, 0.1, 0.25]], 0.015, CREAM)); c.tick((s) => { hole.visible = !!s.night && (s.dug ?? 0) > 0 && !s.blown; string.visible = !!s.laid && !s.blown; }); },
    smallpicture(c) { const k = c.k; k.box(-0.34, 1.1, 0.02, 0.34, 1.6, 0.07, BRASS); k.box(-0.29, 1.15, 0.05, 0.29, 1.55, 0.075, 0x8fc4d4, { bevel: 0 }); k.prism([[-0.2, 0], [0.2, 0], [0.06, 0.13], [-0.1, 0.1]], [0, 1.24, 0.07], [0, 1.24, 0.085], 0x6fae56); k.box(-0.03, 1.34, 0.08, 0.05, 1.41, 0.09, 0xf0e4c8, { bevel: 0 }); },
    campdesk(c) { const k = c.k; k.box(-1.1, 0.74, -0.5, 1.1, 0.82, 0.5, 0x7a4b3a, { bevel: 0.02 }); for (const s of [-1, 1]) k.box(s * 0.8 - 0.26, 0.05, -0.44, s * 0.8 + 0.26, 0.74, 0.44, 0x6a4030); k.at({ x: 0.1, y: 0.825, z: 0.1, yaw: 0.12 }, () => k.box(-0.18, 0, -0.24, 0.18, 0.008, 0.24, 0xf6f2e6, { bevel: 0 })); k.box(-0.75, 0.82, -0.25, -0.5, 0.98, -0.05, 0xb0566a); for (let i = 0; i < 6; i++) k.rod([-0.72 + i * 0.04, 0.95, -0.15], [-0.72 + i * 0.04, 1.1, -0.15], 0.012, 0xf6d46a, { n: 4 }); k.lathe([[0.82, 0.13], [0.86, 0.04], [1.15, 0.03]], BRASS, { n: 9, x: 0.72 }); k.on('glow', () => k.lathe([[1.12, 0.2], [1.3, 0.1]], WARM, { n: 10, x: 0.72, end: true })); c.lamp(0.72, 1.2, 0.2, 0.9); c.solid(-1.1, -0.5, 1.1, 0.5, 0.9); },
    cabinets(c) { const k = c.k; for (const x of [-0.95, 0, 0.95]) { k.box(x - 0.45, 0.05, -0.35, x + 0.45, 1.65, 0.3, 0x7f95a0, { bevel: 0.02 }); for (let i = 0; i < 4; i++) { k.box(x - 0.41, 0.12 + i * 0.38, 0.3, x + 0.41, 0.46 + i * 0.38, 0.335, 0x93a9b4, { bevel: 0.01 }); k.box(x - 0.1, 0.32 + i * 0.38, 0.335, x + 0.1, 0.35 + i * 0.38, 0.37, BRASS, { bevel: 0 }); } } const out = c.part((m) => { m.box(-0.4, 0.89, 0, 0.4, 1.2, 0.34, 0x93a9b4); m.box(-0.36, 0.95, 0.02, 0.36, 1.205, 0.3, 0x23272e, { bevel: 0 }); }); c.sign('FRIDAY', 0.5, 0.13, 0, 0.98, 0.345); c.tick((s) => { out.position.z = s.gotList ? 0.3 : -0.004; }); c.solid(-1.4, -0.35, 1.4, 0.35, 1.6); },
    mailbag(c) { const k = c.k; k.lathe([[0, 0.42], [0.25, 0.5], [0.6, 0.42], [0.82, 0.24], [0.92, 0.3]], 0xc2ab7c, { n: 11, wobble: 0.06, seed: 5 }); k.lathe([[0.8, 0.255], [0.85, 0.255]], 0x7a4b3a, { n: 11 }); const r = rng(6); for (let i = 0; i < 9; i++) k.at({ x: (r() - 0.5) * (i < 4 ? 0.3 : 1.7), y: i < 4 ? 0.9 : 0.06, z: i < 4 ? (r() - 0.5) * 0.3 : 0.5 + r() * 0.5, yaw: r() * 6, roll: i < 4 ? 0.9 : 0 }, () => k.box(-0.15, 0, -0.1, 0.15, 0.012, 0.1, 0xf6f2e6, { bevel: 0 })); c.solid(-0.45, -0.4, 0.45, 0.4, 0.9); },
    tinshelf(c) { const k = c.k, r = rng(21); for (const x of [-1.4, 1.4]) k.box(x - 0.04, 0, -0.2, x + 0.04, 2, 0.2, WOOD); for (let j = 0; j < 4; j++) { const y = 0.25 + j * 0.45; k.box(-1.4, y, -0.2, 1.4, y + 0.05, 0.2, WOOD); for (let i = 0; i < 8; i++) if (r() < 0.93) { const x = -1.2 + i * 0.34; k.box(x - 0.13, y + 0.05, -0.13, x + 0.13, y + 0.28, 0.13, [0x7fb0d9, 0x93a9b4, 0xb9c4ca][Math.floor(r() * 3)], { bevel: 0.02 }); k.box(x - 0.06, y + 0.12, 0.13, x + 0.06, y + 0.21, 0.14, 0xf6f2e6, { bevel: 0 }); } } c.solid(-1.45, -0.22, 1.45, 0.22, 1.9); },
    directorbed(c) {   // and at night himself in it
        const k = c.k; k.box(-0.8, 0.1, -1.15, 0.8, 0.5, 1.15, 0x7a4b3a, { bevel: 0.03 }); k.box(-0.85, 0, -1.22, 0.85, 1.3, -1.12, 0x6a4030, { bevel: 0.04 }); k.box(-0.74, 0.5, -1.1, 0.74, 0.68, 1.1, 0xf6f2e6, { bevel: 0.05 }); k.box(-0.5, 0.68, -1.02, 0.5, 0.82, -0.55, 0xffffff, { bevel: 0.05 }); k.box(-0.78, 0.6, -0.35, 0.78, 0.76, 1.13, 0xf6d46a, { bevel: 0.04 });
        const g = c.part((m) => { m.lump([0, 0.92, -0.76], 0.17, 0.15, 0xe8c0a0, 3, { sides: 10 }); m.lump([0, 0.93, -0.88], 0.17, 0.12, 0xd8d4c6, 4, { sides: 9 }); m.lump([0, 0.82, 0.05], 0.46, 0.22, 0xf6d46a, 5, { sides: 11 }); }); c.tick((s) => { g.visible = !!s.night && !s.blown; }); c.solid(-0.85, -1.2, 0.85, 1.15, 0.9);
    },
    whitefence(c, { to }) { const k = c.k, [ex, ez] = to, long = Math.hypot(ex, ez), n = Math.round(long / 0.34), yaw = Math.atan2(-ez, ex); for (let i = 0; i <= n; i++) { const x = ex * i / n, z = ez * i / n; k.at({ x, y: c.low(x, z), z, yaw }, () => { k.box(-0.07, 0, -0.02, 0.07, 0.78, 0.02, 0xf4f1e6, { bevel: 0.01 }); k.tri([-0.07, 0.78, 0], [0.07, 0.78, 0], [0, 0.9, 0], 0xf4f1e6); if (i < n) for (const y of [0.25, 0.6]) k.box(0, y, -0.05, long / n, y + 0.07, -0.02, 0xe6e2d4, { bevel: 0 }); }); } c.wall([0, 0], [ex, ez], 0.08, 0.8); },
    // ---------- the quarry ----------
    quarryface(c) { const k = c.k, r = rng(61); for (let j = 0; j < 3; j++) for (let i = 0; i < 9 - j; i++) { const x = (i - (8 - j) / 2) * 2.7 + (r() - 0.5) * 0.7, y = j * 1.55, z = -j * 1.2 + (r() - 0.5) * 0.7, q = 1.35 + r() * 0.35; k.at({ x, y: y - 0.3 + (j ? 0 : c.low(x, z)), z, yaw: (r() - 0.5) * 0.4 }, () => k.box(-q, 0, -1.1, q, 1.75, 1.1, shade(0xa8a39a, 0.8 + r() * 0.28), { bevel: 0.16 })); } for (let i = 0; i < 16; i++) k.rock([(r() - 0.5) * 22, 0.1, 1.7 + r() * 2.4], 0.18 + r() * 0.3, 0xa8a39a, i); c.solid(-12, -3, 12, 1.3, 4); },
    powderhut(c) { const k = c.k; for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) { const o = (j % 2) * 0.22; k.box(-1.25 + i * 0.5 + o - 0.2, j * 0.3, -1.1, -0.79 + i * 0.5 + o - 0.12, j * 0.3 + 0.28, 1.1, shade(0x9d6a5a, 0.86 + ((i * 7 + j * 3) % 5) * 0.06), { bevel: 0.02 }); } k.box(-1.55, 2.1, -1.35, 1.55, 2.28, 1.4, IRON, { bevel: 0.04 }); k.box(-0.5, 0.02, 1.08, 0.5, 1.85, 1.17, 0x4a3b34, { bevel: 0.02 }); k.box(0.24, 0.9, 1.17, 0.4, 1.1, 1.24, BRASS); c.sign('DANGER', 0.86, 0.26, 0, 1.52, 1.18, { ink: '#f4f1e6', paper: '#b23a2e' }); c.sign(':)', 0.34, 0.34, 0, 1.14, 1.18, { paper: '#f6d46a', roll: -Math.PI / 2 }); c.solid(-1.5, -1.15, 1.5, 1.15, 2.2); },
    handcart(c) { const k = c.k; k.at({ y: 0.45 }, () => { k.box(-0.9, 0, -0.55, 0.9, 0.1, 0.55, WOOD); for (const s of [-1, 1]) { k.box(-0.9, 0.1, s * 0.53 - 0.03, 0.9, 0.42, s * 0.53 + 0.03, 0x7fb0d9); k.box(s * 0.88 - 0.03, 0.1, -0.55, s * 0.88 + 0.03, 0.42, 0.55, 0x7fb0d9); k.rod([0.9, 0.12, s * 0.35], [1.8, 0.45, s * 0.3], 0.035, WOOD); k.at({ x: -0.15, y: -0.02, z: s * 0.66, pitch: Math.PI / 2 }, () => k.lathe([[-0.04, 0.42], [0.04, 0.42]], DARKWOOD, { n: 14, start: true, end: true })); } for (let i = 0; i < 7; i++) k.rock([-0.6 + i * 0.2, 0.4 + (i % 2) * 0.12, (i % 3 - 1) * 0.25], 0.22, 0xa8a39a, i + 2); }); k.lathe([[1.0, 0.1], [1.1, 0.07], [1.16, 0.01]], BRASS, { n: 9, x: -0.88, end: true }); c.solid(-1, -0.7, 1, 0.7, 1); },
    // ---------- the quay ----------
    whiteboat(c) {   // s._row: 'out' with somebody, 'back' without · s.away: out, and not back. Who is in it is somebody (release.js: SEATS)
        const g = c.part((k) => {
            const hull = (y, w, l) => [[-l, 0], [-l * 0.72, -w], [l * 0.6, -w], [l * 0.95, -w * 0.45], [l, 0], [l * 0.95, w * 0.45], [l * 0.6, w], [-l * 0.72, w]].map(([x, z]) => [x, y, z]);
            k.loft([hull(-0.4, 0.9, 3.9), hull(0.2, 1.35, 4.6), hull(0.85, 1.5, 4.9)], 0xf6f4ec, { start: true }); k.loft([hull(0.85, 1.5, 4.9), hull(0.95, 1.56, 4.98), hull(0.95, 1.34, 4.7)], BLUE); k.loft([hull(0.95, 1.34, 4.7), hull(0.12, 1.15, 4.3)], 0xe6e2d4); k.fan([0, 0.13, 0], hull(0.13, 1.15, 4.3), 0xc7a878);
            for (const x of [-3.2, -2.2, -1.25, 1.25, 2.2, 3.1]) { k.box(x - 0.2, 0.5, -1.15, x + 0.2, 0.56, 1.15, WOOD); for (const z of [-0.75, 0, 0.75]) k.box(x - 0.19, 0.56, z - 0.32, x + 0.19, 0.64, z + 0.32, 0xb0566a, { bevel: 0.03 }); }
            for (const s of [-1, 1]) k.box(-0.75, 0.56, s * 1.0 - 0.2, 0.75, 0.62, s * 1.0 + 0.2, WOOD); k.box(3.75, 0.13, -0.4, 4.1, 0.64, 0.4, WOOD, { bevel: 0.02 });
            k.box(-0.85, 0.14, -0.7, 0.85, 0.17, 0.7, IRON); for (const z of [-0.33, 0.33]) k.box(-0.78, 0.17, z - 0.3, 0.78, 0.2, z + 0.3, 0x8a765c, { bevel: 0 }); for (const x of [-0.6, 0.6]) for (const z of [-0.66, 0.66]) k.box(x - 0.1, 0.2, z - 0.05, x + 0.1, 0.23, z + 0.05, BRASS, { bevel: 0 }); k.rod([-0.2, 0.24, 0], [0.2, 0.24, 0], 0.03, BRASS);
            k.rod([4.5, 0.95, 0], [4.5, 2, 0], 0.04, WOOD);
        }, { sea: true }), y = g.position.y;
        const planks = c.part((k) => { for (const [x, r] of [[-0.35, 0.3], [0.3, -0.25]]) k.at({ x, y: 0.25, yaw: r }, () => { k.box(-0.13, 0, -0.85, 0.13, 0.05, 0.85, 0xc7a878); for (let i = 0; i < 5; i++) k.lathe([[0.05, 0.025], [0.065, 0.025]], IRON, { n: 6, z: -0.7 + i * 0.34, end: true }); }); }); g.add(planks);
        const light = c.part((k) => k.on('glow', () => k.box(4.38, 1.75, -0.12, 4.62, 2.05, 0.12, WARM))); g.add(light); light.position.y = 0;
        const oars = [-1, 1].map(s => { const o = c.part((k) => { k.rod([0, 0, -s * 0.8], [0, 0, s * 2.1], 0.035, WOOD, { n: 5 }); k.box(-0.02, -0.12, s * 2 - 0.35, 0.02, 0.12, s * 2 + 0.35, WHITE); }); g.add(o); o.position.set(3.4, 1.02, s * 0.95); o.rotation.order = 'YXZ'; return o; });
        let d = 0, v = 0, deep = 0, beat = 0; c.mover('whiteboat', g); const case1 = c.part((k) => { k.box(-0.32, 0, -0.11, 0.32, 0.4, 0.11, 0x4f6a5c, { bevel: 0.04 }); for (const x of [-0.2, 0.14]) k.box(x, -0.004, -0.115, x + 0.06, 0.405, 0.115, 0x33463d); k.box(-0.08, 0.42, -0.02, 0.08, 0.45, 0.02, 0x33463d); }); g.add(case1); case1.position.set(2.66, 0.2, 0); case1.rotation.y = Math.PI / 2; planks.position.y = 0;
        c.tick((s, now, seconds) => {
            const to = s.away ? 90 : s._row === 'out' ? 36 : 0, left = to - d, most = Math.min(3.4, Math.sqrt(Math.abs(left) * 1.4)); v += Math.max(-seconds * 0.9, Math.min(seconds * 0.9, Math.sign(left) * most - v)); if (Math.abs(left) < 0.05 && Math.abs(v) < 0.2) { d = to; v = 0; } else d += v * seconds;
            deep += ((s.away ? 0.2 : s._row === 'out' && !s.gone ? 0.14 : 0) - deep) * Math.min(1, seconds * 0.8); beat += Math.abs(v) * seconds * 1.1;
            g.position.set(Math.min(14, d * 0.22), y + 0.06 - deep + Math.sin(now * 1.1) * 0.04, -d); g.rotation.set(Math.sin(now * 0.9) * 0.02, Math.min(1.15, d * 0.09), Math.sin(now * 0.7) * 0.012);
            oars.forEach((o, i) => { const q = Math.min(1, Math.abs(v) / 1.2); o.rotation.y = Math.sin(beat) * 0.45 * q * (i ? 1 : -1); o.rotation.x = (i ? 1 : -1) * (0.24 + Math.cos(beat) * 0.16 * q); });
            planks.visible = !!s.harold; case1.visible = !!s.trust && !!(s.boards || s.away); light.visible = !(s._row === 'out' && s.gone);
        });
    },
    goodbyemat(c) { const k = c.k; k.box(-1.1, 0.02, -0.5, 1.1, 0.07, 0.5, 0x7a5636, { bevel: 0.01 }); c.sign('GOODBYE', 1.8, 0.6, 0, 0.078, 0, { flat: true, paper: '#7a5636', ink: '#f0e4c8' }); },
    // ---------- the Quiet Room: all white, and all of one size ----------
    cellroom(c) {
        const k = c.k, W = 4, N = -3.2, S = 3.1, P = 0xe4e6e4, r = rng(71); k.box(-W - 0.3, -0.6, N - 0.3, W + 0.3, 0.03, S + 0.3, 0xcfd2d0, { bevel: 0.03 });
        for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) { const x = -W + (i + 0.5) * W * 2 / 9; k.box(x - 0.43, 0.03 + j * 0.45, N - 0.25, x + 0.43, 0.46 + j * 0.45, N + ((i === 7 && j === 1) ? 0.07 : 0), shade(P, (i === 7 && j === 1) ? 0.9 : 0.97 + r() * 0.05), { bevel: 0.03 }); }
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.box(s * W - 0.12, 0.03, N + i * 1.05, s * W + 0.12, 2.7 - i * 0.36, N + i * 1.05 + 1.02, shade(P, 0.94 + (i % 2) * 0.03), { bevel: 0.03 });
        k.box(-W, 0, S - 0.1, 2.2, 0.35, S + 0.12, P, { bevel: 0.03 }); k.box(2.2, 0, S - 0.12, 2.32, 2.15, S + 0.12, 0xcfd2d0); k.box(3.38, 0, S - 0.12, 3.5, 2.15, S + 0.12, 0xcfd2d0);
        for (let b = 0; b < 5; b++) for (let i = 0; i < 5; i++) { const x = -0.5 + b * 0.36 + i * 0.05, y = 1.25 - (b % 2) * 0.05; if (i < 4) k.box(x, y, N, x + 0.014, y + 0.24, N + 0.012, 0x5a5e62, { bevel: 0 }); else k.at({ x: x - 0.11, y: y + 0.12, z: N + 0.012, roll: 0.5 }, () => k.box(-0.14, -0.007, 0, 0.14, 0.007, 0.004, 0x5a5e62, { bevel: 0 })); }
        { const door = c.part((m) => m.box(0, 0, -0.05, 1.08, 2.05, 0.06, 0x9fb6bf, { bevel: 0.03 })); door.position.set(2.31, 0, S); let w = 0; c.tick((q, now, seconds) => { w += ((q._door ? 1 : 0) - w) * Math.min(1, seconds * 4); door.rotation.y = -w * 1.5; }); }
        for (let i = 0; i < 3; i++) c.sign('I have always lived here', 2.5 - i * 0.2, 0.24, 1.15 + i * 0.08, 0.98 - i * 0.27, N + 0.014, { ink: '#2c3034', hand: true, roll: 0.025 - i * 0.02 });
        k.prism([[-0.2, 0], [0.24, 0], [0.05, 0.12], [-0.1, 0.09]], [-1.4, 1.2, N], [-1.4, 1.2, N + 0.012], 0x8a9094); k.on('glow', () => k.box(-0.35, 2.5, N + 0.05, 0.35, 2.58, N + 0.2, 0xf4fbff)); c.lamp(0, 2.3, N + 1.4, 1.2, 0xdcecff);
        c.solid(-W - 0.2, N - 0.3, W + 0.2, N + 0.05, 2.7); for (const s of [-1, 1]) c.solid(s * W - 0.15, N, s * W + 0.15, S, 2); c.solid(-W, S - 0.12, W, S + 0.12, 2);
    },
    plank(c) { const k = c.k; k.box(-1.05, 0.42, -0.42, 1.05, 0.52, 0.42, 0xd8d4c6, { bevel: 0.02 }); for (const x of [-0.8, 0.8]) k.box(x - 0.05, 0, -0.36, x + 0.05, 0.42, 0.36, 0xb9bfc2); k.box(-0.2, 0.52, -0.4, 1, 0.58, 0.4, 0x7f95a0, { bevel: 0.02 }); k.lathe([[0.52, 0.05], [0.55, 0.05]], 0xbfe8d0, { n: 8, x: -0.7, end: true }); c.solid(-1.05, -0.42, 1.05, 0.42, 0.6); },
};
