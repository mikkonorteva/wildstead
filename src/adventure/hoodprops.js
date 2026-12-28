// The set pieces of Good Neighbours (hood.js): a village that people have made for themselves out of what they could carry.
// Its houses are not here: they are walls that can be broken (works.js), and so are its fences.
import { shade, rng } from '../models/kit.js';
const WOOD = 0xb08a5e, DARK = 0x6b4a30, IRON = 0x4c5560, WHITE = 0xf2f0e8, CREAM = 0xefe3c8, GREY = 0x9aa0a4, WARM = 0xffc270;
export const HOOD = {
    // a bed somebody has made, with a quilt out of many things; tidy: nobody has slept in it
    ownbed(c, { seed = 1, tidy = false }) {
        const k = c.k, r = rng(seed + 40), Q = [0x9b5d4a, 0x5f7f86, 0xc9a45c, 0x7d8f5a, 0x8a6a8c]; k.box(-0.55, 0, -1.05, 0.55, 0.36, 1.05, DARK, { bevel: 0.03 }); k.box(-0.5, 0.36, -1, 0.5, 0.48, 1, CREAM, { bevel: 0.05 }); k.box(-0.55, 0, -1.12, 0.55, 0.95, -1.03, WOOD, { bevel: 0.03 }); k.box(-0.34, 0.48, -0.95, 0.34, 0.6, -0.6, WHITE, { bevel: 0.06 });
        for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) k.box(-0.56 + i * 0.28, 0.47, -0.5 + j * 0.31, -0.29 + i * 0.28, 0.52 + (tidy ? 0 : r() * 0.05), -0.2 + j * 0.31, tidy ? shade(0xb9bec0, 0.92 + ((i + j) % 2) * 0.08) : shade(Q[Math.floor(r() * 5)], 0.85 + r() * 0.3), { bevel: 0.01 });
        c.solid(-0.56, -1.1, 0.56, 1.05, 0.5);
    },
    flagpole(c, { up = false }) { const k = c.k; k.lathe([[0, 0.34], [0.22, 0.3], [0.24, 0.07]], 0xc9c4b8, { n: 10 }); k.rod([0, 0.2, 0], [0, 6.2, 0], 0.05, WHITE, { n: 8 }); k.lump([0, 6.28, 0], 0.09, 0.09, 0xd9b64a, 3, { sides: 8 }); if (up) c.sign('READY', 1.9, 1.1, 1.0, 5.4, 0, { paper: '#f2f0e8', ink: '#6b7478' }); else k.box(-0.16, 0.75, -0.12, 0.16, 1.0, 0.16, WHITE, { bevel: 0.05 }); c.solid(-0.25, -0.25, 0.25, 0.25, 3); },
    tinbox(c, { full = false }) { const k = c.k; k.box(-0.05, 0, -0.05, 0.05, 0.8, 0.05, IRON); k.box(-0.36, 0.8, -0.24, 0.36, 1.22, 0.24, GREY, { bevel: 0.03 }); k.box(-0.38, 1.2, -0.26, 0.38, 1.28, 0.26, shade(GREY, 0.8), { bevel: 0.02 }); k.box(-0.2, 1.06, 0.235, 0.2, 1.1, 0.255, 0x23272a, { bevel: 0 }); c.sign('RETURNS', 0.56, 0.14, 0, 0.94, 0.246, { paper: '#e8e6dc', ink: '#3c4448' }); if (full) k.box(-0.3, 1.0, 0.24, -0.24, 1.14, 0.27, 0xb0563f); c.solid(-0.4, -0.3, 0.4, 0.3, 1.2); },
    askboard(c) {   // what is being learnt, and over it eight ribbons on eight nails
        const k = c.k; k.box(-1.5, 0.75, -0.06, 1.5, 1.85, 0.04, 0x2e3f38, { bevel: 0.02 }); for (const x of [-1.54, 1.54]) k.box(x - 0.06, 0.68, -0.08, x + 0.06, 1.92, 0.07, WOOD); for (const y of [0.7, 1.88]) k.box(-1.58, y - 0.05, -0.08, 1.58, y + 0.05, 0.08, WOOD);
        ['WHERE ARE WE?', 'WHO SAYS SO?', 'AND BEFORE THAT?'].forEach((t, i) => c.sign(t, 2.3 - i * 0.1, 0.27, -0.12 + i * 0.1, 1.62 - i * 0.32, 0.05, { paper: '#2e3f38', ink: '#e8efe6', hand: true }));
    },
    eightribbons(c) { const k = c.k; for (let i = 0; i < 8; i++) { const x = -1.05 + i * 0.3, col = [0x9aa0a4, 0x9aa0a4, 0x5f9a6a, 0x9aa0a4, 0x5f9a6a, 0x9aa0a4, 0x9aa0a4, 0x5f9a6a][i]; k.box(x - 0.02, 0.24, 0.02, x + 0.02, 0.28, 0.1, IRON, { bevel: 0 }); k.box(x - 0.045, -0.18 - (i % 3) * 0.04, 0.04, x + 0.045, 0.24, 0.06, col, { bevel: 0 }); } },
    bigbook(c) { const k = c.k; k.at({ yaw: 0.2 }, () => { k.box(-0.24, 0, -0.17, 0.24, 0.07, 0.17, 0x7a3f35, { bevel: 0.01 }); k.box(-0.23, 0.01, -0.16, 0.245, 0.06, 0.165, CREAM, { bevel: 0 }); }); },
    plaintable(c, { w = 1.7, d = 0.8 }) { const k = c.k; k.box(-w / 2, 0.7, -d / 2, w / 2, 0.78, d / 2, WOOD, { bevel: 0.02 }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(x * (w / 2 - 0.08) - 0.04, 0, z * (d / 2 - 0.08) - 0.04, x * (w / 2 - 0.08) + 0.04, 0.7, z * (d / 2 - 0.08) + 0.04, DARK); c.solid(-w / 2, -d / 2, w / 2, d / 2, 0.8); },
    potstove(c) { const k = c.k; k.box(-0.6, 0, -0.45, 0.6, 0.85, 0.4, 0x3c4248, { bevel: 0.04 }); k.on('glow', () => k.box(-0.3, 0.25, 0.39, 0.3, 0.5, 0.42, 0xff8c26, { bevel: 0 })); k.lathe([[0.85, 0.3], [1.25, 0.32], [1.27, 0.27], [1.15, 0.26]], 0x8b9296, { n: 14, end: 0x9a5a34 }); k.rod([0.4, 0.8, -0.3], [0.4, 3.4, -0.3], 0.09, 0x3c4248, { n: 8 }); c.lamp(0, 1.0, 0.8, 0.8, 0xff9a40); c.solid(-0.6, -0.45, 0.6, 0.45, 1); },
    jars(c) { const k = c.k; for (let i = 0; i < 6; i++) k.lathe([[0, 0.07], [0.16, 0.07], [0.2, 0.045], [0.24, 0.05]], [0xb8452f, 0xc98a3a, 0x7d9a4c][i % 3], { n: 8, x: -0.55 + i * 0.22, z: (i % 2) * 0.12 - 0.05, end: 0xe8dcc0 }); },
    tinchest(c, { open = false }) { const k = c.k; k.box(-0.36, 0, -0.22, 0.36, 0.3, 0.22, 0x7f8f86, { bevel: 0.03 }); k.at({ y: 0.3, z: -0.2, pitch: open ? -1.3 : 0 }, () => k.box(-0.37, 0, -0.02, 0.37, 0.09, 0.43, 0x6b7a72, { bevel: 0.03 })); c.solid(-0.36, -0.22, 0.36, 0.22, 0.3); },
    net(c) { const k = c.k; for (const x of [-1.3, 1.3]) k.rod([x, 0, 0], [x, 1.7, 0], 0.05, DARK); k.rod([-1.3, 1.65, 0], [1.3, 1.65, 0], 0.03, DARK); for (let i = 0; i < 9; i++) { k.rod([-1.2 + i * 0.3, 1.65, 0], [-1.05 + i * 0.27, 0.35, 0.12], 0.012, 0xcfc3a0, { n: 4 }); if (i < 6) k.rod([-1.22, 1.5 - i * 0.2, 0.02], [1.22, 1.5 - i * 0.2, 0.05], 0.012, 0xcfc3a0, { n: 4 }); } c.solid(-1.35, -0.12, 1.35, 0.16, 1); },
    // The white boat that fetches. s._boat: 'in' it comes, and lies there · 'out' it goes, with whoever sits in it
    fetchboat(c) {
        const g = c.part((k) => {
            const hull = (y, w, l) => [[-l, 0], [-l * 0.72, -w], [l * 0.6, -w], [l * 0.95, -w * 0.45], [l, 0], [l * 0.95, w * 0.45], [l * 0.6, w], [-l * 0.72, w]].map(([x, z]) => [x, y, z]);
            k.loft([hull(-0.4, 0.95, 4), hull(0.2, 1.4, 4.7), hull(0.85, 1.55, 5)], WHITE, { start: true }); k.loft([hull(0.85, 1.55, 5), hull(0.95, 1.6, 5.08), hull(0.95, 1.38, 4.8)], 0xc4cbce); k.loft([hull(0.95, 1.38, 4.8), hull(0.12, 1.2, 4.4)], 0xe2e2da); k.fan([0, 0.13, 0], hull(0.13, 1.2, 4.4), 0xcfd2cc);
            for (const x of [-3, -1.8, -0.6, 0.6]) k.box(x - 0.2, 0.5, -1.2, x + 0.2, 0.58, 1.2, 0xd8d4c6, { bevel: 0.02 }); k.rod([4.4, 0.95, 0], [4.4, 2.1, 0], 0.04, WHITE); k.on('glow', () => k.box(4.28, 1.85, -0.12, 4.52, 2.15, 0.12, WARM));
        }, { sea: true }), y = g.position.y; let d = 60, v = 0; c.mover('fetchboat', g); g.visible = false;
        c.tick((s, now, seconds) => {
            const to = s._boat === 'in' ? 0 : 60, left = to - d, most = Math.min(6, Math.sqrt(Math.abs(left) * 2.2)); v += Math.max(-seconds * 2.4, Math.min(seconds * 2.4, Math.sign(left) * most - v)); if (Math.abs(left) < 0.05 && Math.abs(v) < 0.3) { d = to; v = 0; } else d += v * seconds;
            g.visible = d < 59; g.position.set(-d, y + 0.06 + Math.sin(now * 1.1) * 0.04, Math.min(16, d * 0.35)); g.rotation.set(Math.sin(now * 0.9) * 0.02, -Math.min(0.35, d * 0.03), Math.sin(now * 0.7) * 0.012);
        });
    },
};
