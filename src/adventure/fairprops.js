// The set pieces of The Fair (act 2): flags, a marquee, and small front gardens with a chair in each. Among the others in
// props.js, and built the same way.
import { shade, rng } from '../models/kit.js';

const WOOD = 0x8a6242, DARKWOOD = 0x5a4030, IRON = 0x343b44, WHITE = 0xf2eee2, CREAM = 0xf0e4c8, BRASS = 0xd9a441, STRAW = 0xe3c06a, WARM = 0xffd68a;
const FLAGS = [0xd9574a, 0x5b8fb8, 0xf0c63a, 0x6fa06a, 0xf2eee2], ROSETTE = { blue: 0x4f86b4, green: 0x5f9a5c, grey: 0x8f9296 };
// a marrow, a very large one, standing on its end (y: 0 … 1.5); hat: the bonnet as well
export function marrow(m, hat = false) {
    const P = [[0.02, 0.1], [0.08, 0.25], [0.25, 0.37], [0.55, 0.42], [0.9, 0.39], [1.2, 0.31], [1.38, 0.19], [1.46, 0.07]];
    m.lathe(P, 0x4d8a3c, { n: 18, start: true, end: true }); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.2; m.chain(P.map(([y, r]) => [Math.cos(a) * r * 0.985, y, Math.sin(a) * r * 0.985]), 0.035, i % 2 ? 0xc5d67c : 0x9dbd5c, { n: 5 }); }
    m.rod([0, 1.44, 0], [0.05, 1.62, 0.02], 0.045, 0x8a8a4a, { n: 6 });
    if (hat) { m.lathe([[1.2, 0.56], [1.24, 0.55], [1.26, 0.35], [1.44, 0.32], [1.56, 0.2], [1.6, 0.04]], STRAW, { n: 18, start: true, end: true }); m.lathe([[1.27, 0.355], [1.35, 0.345]], ROSETTE.blue, { n: 18 }); for (let i = 0; i < 4; i++) m.lump([0.2 + i * 0.07, 1.33, 0.3 - i * 0.05], 0.07, 0.06, FLAGS[i], i + 3, { sides: 6 }); }
}
export function rosette(m, x, y, z, color, s = 1) {
    for (let i = 0; i < 12; i++) m.at({ x, y, z, roll: i / 12 * Math.PI * 2 }, () => m.box(-0.045 * s, 0.05 * s, 0, 0.045 * s, 0.2 * s, 0.02, shade(color, i % 2 ? 1.08 : 0.9), { bevel: 0.008 })); m.box(x - 0.075 * s, y - 0.075 * s, z + 0.01, x + 0.075 * s, y + 0.075 * s, z + 0.045, CREAM, { bevel: 0.02 });
    for (const q of [-1, 1]) m.at({ x: x + q * 0.06 * s, y: y - 0.14 * s, z, roll: q * 0.2 }, () => m.box(-0.045 * s, -0.3 * s, 0, 0.045 * s, 0, 0.014, shade(color, 0.95), { bevel: 0 }));
}
const chair = (k, x, z) => { k.box(x - 0.42, 0.38, z - 0.36, x + 0.42, 0.47, z + 0.36, 0xc98a8a, { bevel: 0.03 }); k.box(x - 0.42, 0.47, z - 0.44, x + 0.42, 1.25, z - 0.35, 0xc98a8a, { bevel: 0.04 }); for (const a of [-0.36, 0.36]) for (const b of [-0.32, 0.3]) k.box(x + a - 0.035, 0, z + b - 0.035, x + a + 0.035, 0.38, z + b + 0.035, DARKWOOD); };

export const FAIR = {
    // little flags on a line, from here to there
    bunting(c, { to, high = 3.4, posts = true }) {
        const k = c.k, [ex, ez] = to, L = Math.hypot(ex, ez), n = Math.max(5, Math.round(L / 0.85)), P = (t) => [ex * t, high - Math.sin(t * Math.PI) * Math.min(0.9, L * 0.05) + c.low(ex * t, ez * t) * t, ez * t], dx = ex / L * 0.27, dz = ez / L * 0.27;
        if (posts) for (const t of [0, 1]) { const p = P(t); k.rod([p[0], p[1] - high - 0.1, p[2]], [p[0], p[1] + 0.12, p[2]], 0.055, WHITE); k.lathe([[p[1] + 0.12, 0.09], [p[1] + 0.26, 0.02]], BRASS, { n: 8, x: p[0], z: p[2], start: true, end: true }); }
        for (let i = 0; i < n; i++) { k.rod(P(i / n), P((i + 1) / n), 0.012, WHITE, { n: 4 }); const p = P((i + 0.5) / n), q = FLAGS[i % 5], a = [p[0] - dx, p[1], p[2] - dz], b = [p[0] + dx, p[1], p[2] + dz], t = [p[0], p[1] - 0.5, p[2]]; k.tri(a, t, b, q); k.tri(b, t, a, shade(q, 0.86)); }
    },
    // three walls of striped canvas, open to the south
    marquee(c, { w, d, color = 0xd98a6a }) {
        const k = c.k, h = 2.9, each = 0.9, side = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / each), X = (t) => x0 + (x1 - x0) * t, Z = (t) => z0 + (z1 - z0) * t; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, q = i % 2 ? color : WHITE; for (const [p, r, m] of [[a, b, 1], [b, a, 0.86]]) { k.quad([X(p), 0, Z(p)], [X(r), 0, Z(r)], [X(r), h, Z(r)], [X(p), h, Z(p)], shade(q, m)); k.tri([X(p), h, Z(p)], [X(r), h, Z(r)], [X((a + b) / 2), h + 0.42, Z((a + b) / 2)], shade(i % 2 ? WHITE : color, m)); } } };
        side(-w / 2, -d / 2, w / 2, -d / 2); side(-w / 2, d / 2, -w / 2, -d / 2); side(w / 2, -d / 2, w / 2, d / 2);
        for (const [x, z] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2], [0, -d / 2]]) { k.rod([x, 0, z], [x, h + 1.1, z], 0.07, WOOD); k.tri([x, h + 1.1, z], [x, h + 0.7, z], [x + 0.62, h + 0.9, z], color); k.tri([x, h + 0.7, z], [x, h + 1.1, z], [x + 0.62, h + 0.9, z], color); }
        c.solid(-w / 2 - 0.1, -d / 2 - 0.1, w / 2 + 0.1, -d / 2 + 0.1, h); for (const s of [-1, 1]) c.solid(s * w / 2 - 0.1, -d / 2, s * w / 2 + 0.1, d / 2, h);
    },
    // a front garden with a front, and nothing behind it. n: its number · won: (s) => 'blue' … the rosette on it
    pen(c, { n, door = 0x4a6d5c, won = () => null }) {
        const k = c.k; k.box(-2.5, -0.06, -2.1, 2.5, 0.05, 2.1, 0x7fae5c, { bevel: 0.02 }); k.box(-0.5, 0.05, -1.9, 0.5, 0.07, 2.1, 0xcfc4a8, { bevel: 0 });
        k.box(-2.4, 0, -2.1, 2.4, 2.5, -1.95, 0xf3e3c4, { bevel: 0.02 }); k.at({ y: 2.5, z: -1.85, pitch: 0.7 }, () => k.box(-2.65, 0, -0.3, 2.65, 0.1, 0.45, 0xa8584a, { bevel: 0.02 })); for (const x of [-2, 2]) { k.rod([x, 0, -2.9], [x, 2.2, -2.1], 0.05, WOOD); }
        k.box(-0.45, 0.05, -1.96, 0.45, 1.9, -1.9, door, { bevel: 0.02 }); k.rod([0.3, 0.95, -1.9], [0.3, 0.95, -1.83], 0.04, BRASS, { n: 7 }); for (const x of [-1.5, 1.5]) { k.box(x - 0.5, 0.9, -1.96, x + 0.5, 1.8, -1.9, WHITE); k.box(x - 0.42, 0.98, -1.93, x + 0.42, 1.72, -1.89, 0x9cc4d4, { bevel: 0 }); k.box(x - 0.03, 0.98, -1.9, x + 0.03, 1.72, -1.87, WHITE); k.box(x - 0.55, 0.62, -1.95, x + 0.55, 0.86, -1.7, WOOD); for (let i = 0; i < 6; i++) k.lump([x - 0.42 + i * 0.17, 0.95, -1.8], 0.1, 0.09, FLAGS[(i + n) % 4], i + n, { sides: 6 }); }
        const fence = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), m = Math.round(L / 0.3); for (let i = 0; i <= m; i++) { const x = x0 + (x1 - x0) * i / m, z = z0 + (z1 - z0) * i / m; k.box(x - 0.05, 0, z - 0.03, x + 0.05, 0.62, z + 0.03, WHITE, { bevel: 0.01 }); } for (const y of [0.2, 0.45]) k.rod([x0, y, z0], [x1, y, z1], 0.028, WHITE, { n: 4 }); };
        fence(-2.5, 2.05, -0.8, 2.05); fence(0.8, 2.05, 2.5, 2.05); fence(-2.5, -1.9, -2.5, 2.05); fence(2.5, -1.9, 2.5, 2.05); chair(k, 0, -0.35);
        k.box(1.2, 0, 2.1, 1.28, 1.0, 2.16, DARKWOOD); k.box(0.9, 0.72, 2.12, 1.58, 1.32, 2.2, WHITE, { bevel: 0.02 }); c.sign(String(n), 0.5, 0.5, 1.24, 1.02, 2.206);
        const R = Object.entries(ROSETTE).map(([id, q]) => [id, c.part((m) => rosette(m, -1.65, 0.95, 2.12, q, 1.7))]); c.tick((s) => { const w = won(s); for (const [id, g] of R) g.visible = w === id; });
        c.solid(-2.5, -2.2, 2.5, -1.8, 2.5); for (const s of [-1, 1]) c.solid(s * 2.5 - 0.06, -2, s * 2.5 + 0.06, 2.1, 0.6); c.solid(-2.5, 2, -0.8, 2.12, 0.6); c.solid(0.8, 2, 2.5, 2.12, 0.6);
    },
    // up: in its chair, like anybody; else on a cushion, on its table. s.dressed: the bonnet
    marrow(c, { up = false }) {
        const k = c.k; if (!up) { k.box(-1.5, 0.66, -0.7, 1.5, 0.76, 0.7, WHITE, { bevel: 0.02 }); k.box(-1.5, 0.1, 0.66, 1.5, 0.66, 0.7, 0xe9e2cf, { bevel: 0 }); for (const x of [-1.3, 1.3]) for (const z of [-0.5, 0.5]) k.box(x - 0.06, 0, z - 0.06, x + 0.06, 0.66, z + 0.06, WOOD); k.box(-1.0, 0.76, -0.46, 1.0, 0.92, 0.46, 0x9c4a5c, { bevel: 0.07 }); c.sign('GERALDINE', 1.1, 0.3, 0, 0.4, 0.706); c.solid(-1.5, -0.7, 1.5, 0.7, 1); }
        const both = [false, true].map(hat => c.part((m) => m.at(up ? { y: 0.42, z: -0.02, pitch: -0.08 } : { x: 0.78, y: 1.28, roll: Math.PI / 2 }, () => marrow(m, hat)))); c.tick((s) => { both[0].visible = !s.dressed; both[1].visible = !!s.dressed; });
    },
    rosettes(c) { const k = c.k; for (const x of [-1.5, 1.5]) k.box(x - 0.07, 0, -0.07, x + 0.07, 2.5, 0.07, DARKWOOD); k.box(-1.7, 0.9, -0.05, 1.7, 2.4, 0.05, 0x2f4a3c, { bevel: 0.03 }); c.sign('FIRST        SECOND        OTHERS', 3, 0.28, 0, 2.16, 0.056, { paper: '#2f4a3c', ink: '#f0e4c8' }); [ROSETTE.blue, ROSETTE.green, ROSETTE.grey].forEach((q, i) => rosette(k, -1.05 + i * 1.05, 1.62, 0.06, q, 1.6)); c.solid(-1.7, -0.1, 1.7, 0.1, 2.4); },
    // a drum with a handle, and what there is to be won
    tombola(c) {
        const k = c.k; k.box(-2.1, 0.7, -0.5, 2.1, 0.8, 0.5, WHITE, { bevel: 0.02 }); k.box(-2.1, 0.08, 0.46, 2.1, 0.7, 0.5, 0xd9574a, { bevel: 0 }); for (const x of [-1.95, 1.95]) k.box(x - 0.06, 0, -0.4, x + 0.06, 0.7, 0.4, WOOD); c.sign('TOMBOLA. EVERY TICKET WINS.', 3.6, 0.4, 0, 0.4, 0.506, { paper: '#d9574a', ink: '#fbf0d4' });
        for (const x of [-1.75, -0.75]) k.box(x - 0.04, 0.8, -0.05, x + 0.04, 1.4, 0.05, DARKWOOD); let a = 0; const drum = c.part((m) => { m.at({ x: 0.42, roll: Math.PI / 2 }, () => { m.lathe([[0, 0.36], [0.84, 0.36]], 0x5b8fb8, { n: 10, start: true, end: true }); for (const y of [0.05, 0.4, 0.75]) m.lathe([[y, 0.375], [y + 0.05, 0.375]], CREAM, { n: 10 }); }); m.rod([0.42, 0, 0], [0.62, 0, 0], 0.03, IRON, { n: 6 }); m.rod([0.62, 0, 0], [0.62, 0.24, 0], 0.03, IRON, { n: 6 }); }); drum.position.x -= 1.25; drum.position.y += 1.32;
        c.tick((s, now, seconds) => { if (s._drum) a += seconds * 5; drum.rotation.x = a; }); for (let i = 0; i < 4; i++) k.lathe([[0.8, 0.09], [1.0, 0.09], [1.04, 0.07]], FLAGS[i], { n: 9, x: 1.0 + i * 0.27, z: 0.25, end: CREAM }); k.box(0.0, 0.8, -0.3, 0.5, 1.12, 0.05, 0x6a8f9c, { bevel: 0.03 }); k.lump([0.25, 1.2, -0.12], 0.13, 0.12, 0xd9a89a, 4, { sides: 7 }); c.solid(-2.1, -0.5, 2.1, 0.5, 1);
    },
    oldhat(c) { const k = c.k; k.lathe([[0, 0.24], [0.025, 0.23], [0.035, 0.14], [0.17, 0.12], [0.2, 0.05]], 0x6b5a48, { n: 14, start: true, end: true }); k.lathe([[0.036, 0.143], [0.075, 0.138]], 0x3a3028, { n: 14 }); },
    shutumbrella(c) { const k = c.k; k.rod([-0.5, 0.06, 0], [0.62, 0.06, 0], 0.016, DARKWOOD, { n: 5 }); k.at({ x: -0.42, y: 0.07, roll: -Math.PI / 2 }, () => k.lathe([[0, 0.02], [0.1, 0.07], [0.7, 0.045], [0.78, 0.02]], 0xf0c63a, { n: 8, start: true, end: true })); },
    urn(c) { const k = c.k; k.lathe([[0, 0.2], [0.05, 0.2], [0.08, 0.1], [0.14, 0.24], [0.5, 0.26], [0.58, 0.14], [0.62, 0.05]], 0xb9bfc2, { n: 14, end: true }); k.rod([0, 0.2, 0.22], [0, 0.2, 0.36], 0.025, BRASS, { n: 6 }); for (let i = 0; i < 3; i++) k.lathe([[0, 0.05], [0.09, 0.07]], WHITE, { n: 9, x: 0.42 + i * 0.2, z: 0.06, start: true, end: 0x8a5a34 }); },
    scones(c, { n = 7 }) { const k = c.k, r = rng(8); k.lathe([[0, 0.3], [0.03, 0.36]], WHITE, { n: 16, start: true, end: true }); for (let i = 0; i < n; i++) { const a = i * 2.4, d = i ? 0.2 : 0; k.lathe([[0.03, 0.09], [0.14, 0.1], [0.16, 0.05]], shade(0xd9b070, 0.9 + r() * 0.2), { n: 9, x: Math.cos(a) * d, z: Math.sin(a) * d, end: true }); } },
    judgetable(c) { const k = c.k; k.box(-1.3, 0.74, -0.45, 1.3, 0.82, 0.45, WHITE, { bevel: 0.02 }); k.box(-1.3, 0.1, 0.42, 1.3, 0.74, 0.46, 0x4f86b4, { bevel: 0 }); for (const x of [-1.15, 1.15]) k.box(x - 0.05, 0, -0.35, x + 0.05, 0.74, 0.35, WOOD); for (let i = 0; i < 4; i++) k.box(-1 + i * 0.36, 0.82, -0.2, -0.74 + i * 0.36, 0.835 + i * 0.01, 0.16, CREAM, { bevel: 0 }); k.lathe([[0.82, 0.09], [0.94, 0.05], [1.02, 0.06]], IRON, { n: 9, x: 0.8, end: true }); c.sign('ENTRIES', 1.4, 0.34, 0, 0.42, 0.466, { paper: '#4f86b4', ink: '#fbf0d4' }); c.solid(-1.3, -0.45, 1.3, 0.45, 1); },
    // the first prize: a white boat with an arch of flowers. s._boat: 'wait' · 'out': it goes, and nobody rows
    prizeboat(c) {
        const g = c.part((k) => {
            k.box(-1.4, -0.35, -2.8, 1.4, 0.5, 2.6, WHITE, { bevel: 0.16 }); k.box(-0.95, -0.32, -3.7, 0.95, 0.56, -2.7, WHITE, { bevel: 0.18 }); k.box(-1.15, 0.5, -2.5, 1.15, 0.54, 2.35, 0xc79a62, { bevel: 0 }); k.box(-1.46, 0.36, -2.7, 1.46, 0.46, 2.62, 0x4f86b4, { bevel: 0.03 }); chair(k, 0, 0.1); k.at({ y: 0.12 }, () => {});
            const arch = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [Math.cos(a) * 1.25, 0.5 + Math.sin(a) * 2.35, 0.5]; }); k.chain(arch, 0.05, WHITE, { n: 6 }); arch.forEach(([x, y, z], i) => { for (let j = 0; j < 2; j++) k.lump([x + (j - 0.5) * 0.12, y + 0.03, z + 0.05 - j * 0.12], 0.13, 0.11, FLAGS[(i + j) % 5], i * 2 + j, { sides: 6 }); });
            k.rod([0, 0.5, -3.1], [0, 1.9, -3.1], 0.045, WHITE); k.box(-0.13, 1.62, -3.23, 0.13, 1.95, -2.97, IRON, { bevel: 0.03 }); k.on('glow', () => k.box(-0.15, 1.66, -3.25, 0.15, 1.9, -2.95, WARM, { bevel: 0.02 }));
        }, { sea: true }), y = g.position.y, x0 = g.position.x, z0 = g.position.z; c.mover('prizeboat', g);
        const cargo = c.part((m) => m.at({ y: 0.42, z: 0.08, pitch: -0.08 }, () => marrow(m, true))); g.add(cargo); cargo.position.set(0, 0, 0); cargo.rotation.set(0, 0, 0);
        let d = 0; c.tick((s, now, seconds) => { const out = s._boat === 'out', to = out ? 170 : 0; d += Math.sign(to - d) * Math.min(Math.abs(to - d), seconds * (out ? Math.min(4.2, 0.3 + d * 0.2) : 60)); g.visible = !s.eve || !!s._boat; cargo.visible = s.blue === 'marrow' && !!s._boat; const t = Math.min(1, d / 14), a = t * t * (3 - 2 * t) * 0.95; g.position.set(x0 - Math.sin(a) * d * 0.9, y + Math.sin(now * 0.9) * 0.05, z0 - Math.cos(a * 0.9) * d); g.rotation.set(Math.sin(now * 0.7) * 0.01, a, Math.sin(now * 0.8) * 0.014); });
    },
};
