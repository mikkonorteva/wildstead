// The pieces people put down themselves (placing.js PIECES), each built standing at the origin, within the ground it
// takes — its width along x, its depth along z (a bench looks down -z, as one sits on it).
//   PIECE_MODELS[id](k)   into a kit (kit.js): its wood and stone in 'solid'; what shines in 'glow'; a fire in 'fire';
//                         the light it lays round itself after dark in 'pool'
import { rng, shade, mix } from './kit.js';
import { plankBench } from './bench.js';

const FENCE = { wood: 0x8c6f4e, dark: 0x6b533a, pale: 0xa3855f, nail: 0x3a3632 };   // (the same wood as the plots' fences: fences.js)
const PINE = [0xa8865a, 0x9c7b50, 0xb39064], BATTEN = 0x84643f, HOLLOW = 0x33261a;
const SLATE = 0x3d4650, STONE = 0x8f8b82, COLD = 0xd8fbff, AMBER = 0xffc24a;
const EARTH = 0x4a3828, CRUMB = 0x5f4834, SHOOT = 0xb7d6ae, LEAF = [0xc6e6be, 0xb0d9aa, 0xd5edcc];
const RING = [0x8c8a84, 0x7f7d77, 0x97948c], SOOT = 0x2e2a27, ASH = 0x3d3935, PALE_ASH = 0x837e75, BARK = 0x5a4330, CUT = 0xb08e62, CHAR = 0x231d1a;

// Light laid flat on the ground round a thing: brightest at its middle, nothing at its rim (draw.js adds it only after dark).
function pool(k, radius, color, y = 0.03) {
    k.on('pool', () => {
        const n = 20, ring = Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * radius, y, Math.sin(i / n * Math.PI * 2) * radius]);
        const mid = ring.map(p => [p[0] * 0.4, y, p[2] * 0.4]), half = shade(color, 0.55);
        for (let i = 0; i < n; i++) { const j = (i + 1) % n; k.triC([[0, y, 0], mid[i], mid[j]], [color, half, half]); k.quadC([mid[i], ring[i], ring[j], mid[j]], [half, 0, 0, half]); }
    });
}

// A tongue of flame: rings narrowing to a point, deep orange at its root and pale at its tip, turning as it rises.
function flame(k, x, z, high, wide, seed, colours = [0xff5a14, 0xff8c26, 0xffc04a, 0xffe9a8]) {
    const r = rng(seed), n = 5, rows = [[0, 0.55], [0.18, 1], [0.45, 0.82], [0.72, 0.45], [1, 0]], lean = [(r() - 0.5) * 0.25, (r() - 0.5) * 0.25], twist = r() * 6.3;
    const rings = rows.map(([t, w]) => Array.from({ length: n }, (_, i) => { const a = twist + t * 1.6 + (i / n) * Math.PI * 2; return [x + lean[0] * t * high + Math.cos(a) * wide * w, 0.1 + t * high, z + lean[1] * t * high + Math.sin(a) * wide * w]; }));
    const colourAt = (t) => { const s = t * (colours.length - 1), i = Math.min(colours.length - 2, Math.floor(s)); return mix(colours[i], colours[i + 1], s - i); };
    k.on('fire', () => {
        for (let q = 1; q < rings.length; q++) {
            const c0 = colourAt(rows[q - 1][0]), c1 = colourAt(rows[q][0]);
            for (let i = 0; i < n; i++) { const j = (i + 1) % n; k.quadC([rings[q - 1][i], rings[q - 1][j], rings[q][j], rings[q][i]], [c0, c0, c1, c1]); }
        }
    });
}

export const PIECE_MODELS = {
    // Two metres of fence: two posts, two rails, pickets — the plots' own kind, newer.
    fencing(k) {
        const r = rng(11);
        for (const x of [-0.95, 0.95]) {
            k.box(x - 0.045, -0.04, -0.045, x + 0.045, 1.0, 0.045, FENCE.dark, { bevel: 0.008 });
            const c = [[x - 0.045, -0.045], [x + 0.045, -0.045], [x + 0.045, 0.045], [x - 0.045, 0.045]];
            c.forEach((p, i) => { const q = c[(i + 1) % 4]; k.tri([p[0], 1.0, p[1]], [q[0], 1.0, q[1]], [x, 1.065, 0], shade(FENCE.dark, i % 2 ? 1.12 : 0.96)); });
        }
        for (const y of [0.3, 0.7]) k.box(-0.95, y - 0.035, -0.018, 0.95, y + 0.035, 0.018, shade(FENCE.dark, 1.06));
        for (let i = 0; i < 9; i++) {
            const x = -0.84 + i * 0.21, top = 0.93 - (i % 2) * 0.03, w = 0.0425, color = shade(i % 3 ? FENCE.wood : FENCE.pale, 0.94 + 0.12 * r());
            k.at({ x, roll: (r() - 0.5) * 0.03 }, () => {
                k.plate([[-w, 0.05], [w, 0.05], [w, top - 0.055], [0, top], [-w, top - 0.055]], -0.044, -0.019, color, { side: shade(color, 0.9) });
                for (const y of [0.3, 0.7]) k.quad([-0.012, y - 0.012, -0.0445], [0.012, y - 0.012, -0.0445], [0.012, y + 0.012, -0.0445], [-0.012, y + 0.012, -0.0445], FENCE.nail);
            });
        }
    },
    // A crate, nailed square: boards round a dark hollow, battens at its corners and edges, a brace across each side, a lid of planks.
    crate(k) {
        const r = rng(23), pine = () => shade(PINE[Math.floor(r() * 3)], 0.93 + 0.12 * r());
        k.box(-0.36, 0.02, -0.36, 0.36, 0.776, 0.36, HOLLOW, { top: HOLLOW });
        for (let f = 0; f < 4; f++) {
            k.at({ yaw: f * Math.PI / 2 }, () => {
                for (const [y0, y1] of [[0.03, 0.262], [0.282, 0.514], [0.534, 0.766]]) k.box(-0.345, y0, 0.352, 0.345, y1, 0.377, pine());
                for (const [y0, y1] of [[0.015, 0.1], [0.69, 0.776]]) k.box(-0.33, y0, 0.377, 0.33, y1, 0.399, BATTEN);
                const flip = f % 2 ? -1 : 1;
                k.prism([[-0.034, -0.011], [0.034, -0.011], [0.034, 0.011], [-0.034, 0.011]], [-0.29 * flip, 0.11, 0.388], [0.29 * flip, 0.68, 0.388], shade(BATTEN, 1.04), { up: [0, 0, 1] });
                for (const [x, y] of [[-0.3, 0.057], [0.3, 0.057], [-0.3, 0.733], [0.3, 0.733]]) k.quad([x - 0.009, y - 0.009, 0.4], [x + 0.009, y - 0.009, 0.4], [x + 0.009, y + 0.009, 0.4], [x - 0.009, y + 0.009, 0.4], FENCE.nail);
            });
        }
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(sx * 0.33, 0, sz * 0.33, sx * 0.4, 0.778, sz * 0.4, shade(BATTEN, 0.92), { bevel: 0.006, top: shade(CUT, 0.95) });
        for (let i = 0; i < 4; i++) { const z = -0.29 + i * 0.193; k.box(-0.398, 0.776, z - 0.09, 0.398, 0.8, z + 0.09, pine(), { bevel: 0.006 }); }
    },
    benchkit(k) { plankBench(k); },
    // A strip of cold light on a pole: a stone foot, a slate-dark pole, and up top the light itself between three thin bars, under a small hat.
    lamppost(k) {
        k.box(-0.12, 0, -0.12, 0.12, 0.2, 0.12, STONE, { bevel: 0.022 });
        k.lathe([[0.2, 0.085], [0.235, 0.085], [0.29, 0.055]], SLATE, { n: 8, end: true });
        k.lathe([[0.29, 0.05], [1.86, 0.042]], SLATE, { n: 8 });
        k.lathe([[1.86, 0.058], [1.9, 0.058], [1.92, 0.05]], shade(SLATE, 1.15), { n: 8, start: true, end: true });
        for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 3; k.rod([Math.cos(a) * 0.052, 1.9, Math.sin(a) * 0.052], [Math.cos(a) * 0.052, 2.64, Math.sin(a) * 0.052], 0.011, SLATE, { n: 4 }); }
        k.lathe([[2.62, 0.05], [2.66, 0.06], [2.68, 0.11], [2.71, 0.115], [2.75, 0.07], [2.79, 0.022]], shade(SLATE, 1.1), { n: 8, start: true, end: true });
        k.rod([0, 2.78, 0], [0, 2.88, 0], 0.008, SLATE, { n: 4 });
        k.box(-0.05, 0.52, -0.105, 0.05, 0.68, -0.035, 0x2a333c, { bevel: 0.008 });   // a little box low on the pole, with its one amber eye
        k.on('glow', () => {
            k.lathe([[1.93, 0.024], [2.6, 0.024]], COLD, { n: 6, start: true, end: true });
            k.box(-0.013, 0.625, -0.108, 0.013, 0.651, -0.104, AMBER);
        });
        pool(k, 2.8, 0x2c7a92);
    },
    // A box of earth on four short posts, and something pale already coming up in it.
    planter(k) {
        const r = rng(37), board = () => shade(PINE[Math.floor(r() * 3)], 0.86 + 0.1 * r());
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(sx * 0.49, 0, sz * 0.165, sx * 0.55, 0.43, sz * 0.225, BATTEN, { bevel: 0.007, top: shade(CUT, 0.95) });
        for (const s of [-1, 1]) for (const [y0, y1] of [[0.02, 0.2], [0.207, 0.385]]) {
            k.box(-0.49, y0, s * 0.192, 0.49, y1, s * 0.214, board());
            k.box(s * 0.522, y0, -0.165, s * 0.5, y1, 0.165, board());
        }
        for (const s of [-1, 1]) { k.box(-0.55, 0.385, s * 0.172, 0.55, 0.41, s * 0.225, shade(BATTEN, 1.12), { bevel: 0.005 }); k.box(s * 0.497, 0.385, -0.172, s * 0.55, 0.41, 0.172, shade(BATTEN, 1.12), { bevel: 0.005 }); }
        k.box(-0.49, 0.3, -0.19, 0.49, 0.355, 0.19, EARTH, { top: EARTH });
        for (let i = 0; i < 7; i++) k.rock([-0.42 + r() * 0.84, 0.355, -0.15 + r() * 0.3], [0.05 + r() * 0.04, 0.025, 0.04 + r() * 0.03], CRUMB, 300 + i, { jag: 0.3 });
        for (let i = 0; i < 13; i++) {   // two rows of seedlings, each a rosette of folded leaves on a short stem; one in four with a bud
            const row = i % 2, x = -0.4 + i * 0.066 + (r() - 0.5) * 0.03, z = (row ? 0.075 : -0.075) + (r() - 0.5) * 0.04, h = 0.03 + r() * 0.07, a = r() * 6.3;
            const top = [x + Math.cos(a) * 0.012, 0.355 + h, z + Math.sin(a) * 0.012];
            k.rod([x, 0.345, z], top, 0.009, SHOOT, { n: 4, tip: 0.007 });
            const leaves = 4 + Math.floor(r() * 3), big = 0.75 + 0.5 * r();
            for (let j = 0; j < leaves; j++) {
                const b = a + j * Math.PI * 2 / leaves + (r() - 0.5) * 0.4, len = (0.07 + r() * 0.05) * big, rise = 0.35 + r() * 0.6, u = [Math.cos(b), Math.sin(b)], w = 0.022 * big;
                const tip = [top[0] + u[0] * len * Math.cos(rise), top[1] + len * Math.sin(rise), top[2] + u[1] * len * Math.cos(rise)];
                const mid = [top[0] + u[0] * len * 0.45 * Math.cos(rise), top[1] + len * 0.5 * Math.sin(rise) + 0.008, top[2] + u[1] * len * 0.45 * Math.cos(rise)];
                const leaf = LEAF[Math.floor(r() * 3)];
                k.tri(top, [mid[0] - u[1] * w, mid[1] - 0.01, mid[2] + u[0] * w], tip, leaf);
                k.tri(top, tip, [mid[0] + u[1] * w, mid[1] - 0.01, mid[2] - u[0] * w], shade(leaf, 0.86));
            }
            if (i % 4 === 1) {   // (a stalk, and a bud on it, pale, and faintly lit from inside)
                const bud = [top[0], top[1] + 0.09 + r() * 0.06, top[2]];
                k.rod(top, bud, 0.006, SHOOT, { n: 4, tip: 0.005 });
                k.on('glow', () => k.rock(bud, [0.014, 0.02, 0.014], 0xc6fff0, 500 + i, { jag: 0.1 }));
            }
        }
    },
    // A ring of stones blackened on their inner side, ash, wood laid in a cone — and the fire, which burns as long as it stands.
    firering(k, { ghost = false } = {}) {
        const r = rng(41);
        for (let i = 0; i < 10; i++) {
            const a = i / 10 * Math.PI * 2 + (r() - 0.5) * 0.2, d = 0.405 + (r() - 0.5) * 0.02, c = [Math.cos(a) * d, 0.035, Math.sin(a) * d];
            k.rock(c, [0.1 + r() * 0.025, 0.09 + r() * 0.04, 0.1 + r() * 0.025], RING[Math.floor(r() * 3)], 60 + i, { detail: 1, jag: 0.18,
                paint: (n, col) => (n[0] * -c[0] + n[2] * -c[2]) / d > 0.25 ? mix(col, SOOT, 0.7) : col });
        }
        k.disc([0, 0.012, 0], 0.36, ASH, { n: 14, seed: 7, jag: 0.12 });
        for (let i = 0; i < 4; i++) { const a = r() * 6.3, d = 0.12 + r() * 0.15; k.disc([Math.cos(a) * d, 0.016, Math.sin(a) * d], 0.05 + r() * 0.06, PALE_ASH, { n: 7, seed: 20 + i, jag: 0.3 }); }
        for (let i = 0; i < 5; i++) {
            const a = i / 5 * Math.PI * 2 + 0.3, foot = [Math.cos(a) * 0.3, 0.045, Math.sin(a) * 0.3], top = [Math.cos(a) * 0.035, 0.36, Math.sin(a) * 0.035];
            const knee = foot.map((v, j) => v + (top[j] - v) * 0.55), bark = shade(BARK, 0.9 + 0.2 * r());
            k.rod(foot, knee, 0.038, bark, { n: 6, turn: r(), start: CUT, end: false, colorOf: (q, f) => shade(bark, f % 2 ? 0.92 : 1.06) });
            k.rod(knee, top, 0.038, CHAR, { n: 6, tip: 0.026, start: false, end: CHAR });
        }
        k.on('glow', () => { for (let i = 0; i < 7; i++) { const a = r() * 6.3, d = r() * 0.17; k.rock([Math.cos(a) * d, 0.03, Math.sin(a) * d], [0.04 + r() * 0.03, 0.03, 0.04], [0xff5a1e, 0xd2401a, 0xff8a30][i % 3], 80 + i, { jag: 0.3 }); } });
        flame(k, 0, 0, 0.62, 0.11, 1);
        flame(k, 0.07, 0.04, 0.42, 0.08, 2);
        flame(k, -0.06, 0.05, 0.36, 0.07, 3);
        flame(k, 0.01, -0.07, 0.46, 0.075, 4);
        flame(k, 0, 0, 0.36, 0.05, 5, [0xffb040, 0xffd270, 0xfff2c0, 0xffffff]);   // (the heart of it, nearly white)
        pool(k, 3.2, 0x8a3c0e);
    },
    // A drying rack: two poles and their bars, and a hide stretched on it, laced at its edges.
    rack(k) {
        const POLE = 0x6e5236, HIDE = 0x9a6a42, LACE = 0x4a3826;
        for (const x of [-0.72, 0.72]) { k.rod([x, 0, -0.18], [x, 1.62, 0], 0.035, POLE); k.rod([x, 0, 0.18], [x, 1.62, 0], 0.035, POLE); }
        k.rod([-0.82, 1.52, 0], [0.82, 1.52, 0], 0.03, POLE); k.rod([-0.78, 0.38, 0], [0.78, 0.38, 0], 0.03, POLE);
        const hide = [[-0.55, 1.44, 0], [0.55, 1.44, 0], [0.48, 0.46, 0], [-0.5, 0.46, 0]], back = hide.map(p => [p[0], p[1], -0.01]);
        k.quad(hide[0], hide[3], hide[2], hide[1], HIDE); k.quad(back[0], back[1], back[2], back[3], shade(HIDE, 0.8));
        for (let i = 0; i < 5; i++) { const y = 0.5 + i * 0.22; k.rod([-0.72, y, 0], [-0.52, y + 0.02, 0], 0.008, LACE); k.rod([0.72, y, 0], [0.5, y + 0.02, 0], 0.008, LACE); }
    },
    // A spring trap: a stake, a sapling bent over to it, and the wire loop hung from its tip.
    trap(k) {
        const WOOD = 0x6e5236, WIRE = 0xb8b8b0, r = rng(5);
        k.rod([0.18, 0, 0], [0.18, 0.32, 0], 0.025, WOOD);
        k.chain([[-0.2, 0, 0], [-0.18, 0.4, 0], [-0.05, 0.62, 0], [0.12, 0.58, 0], [0.18, 0.34, 0]], 0.015, WOOD);
        const loop = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; loop.push([0.02 + Math.cos(a) * 0.12, 0.13 + Math.sin(a) * 0.1, Math.sin(a) * 0.04]); }
        k.chain(loop, 0.006, WIRE); k.rod([0.14, 0.23, 0], [0.18, 0.33, 0], 0.006, WIRE);
        for (let i = 0; i < 3; i++) k.disc([(r() - 0.5) * 0.4, 0.012, (r() - 0.5) * 0.4], 0.05, 0x5a4a30, { n: 6, seed: 3 + i });
    },
    // A bait pile: a lump of meat gone dark, berries spilt round it.
    bait(k) {
        const r = rng(9);
        k.lump([0, 0.08, 0], 0.2, 0.1, 0x6e2a24, 3); k.lump([0.08, 0.13, 0.05], 0.09, 0.06, 0x8a3a30, 4);
        for (let i = 0; i < 12; i++) { const a = r() * 6.3, d = 0.18 + r() * 0.2; k.lump([Math.cos(a) * d, 0.025, Math.sin(a) * d], 0.03, 0.025, r() < 0.5 ? 0x5a1e46 : 0x9a1e2a, 10 + i, { sides: 5 }); }
    },
    // A tent: leather over a ridge pole, pegged down, its front laced half open.
    tent(k) {
        const SKIN = 0xa47a50, DARK = 0x6a4c32, POLE = 0x5e4630, H = 1.35, W = 1.05, L = 1.2;
        const fl = [-W, 0, L], fr = [W, 0, L], bl = [-W, 0, -L], br = [W, 0, -L], tf = [0, H, L + 0.05], tb = [0, H, -L - 0.05];
        k.quad(bl, fl, tf, tb, SKIN); k.quad(tb, tf, fl, bl, shade(SKIN, 0.75));   // (each side, from without and within)
        k.quad(fr, br, tb, tf, shade(SKIN, 0.9)); k.quad(tf, tb, br, fr, shade(SKIN, 0.7));
        k.tri(bl, tb, br, DARK); k.tri(br, tb, bl, shade(DARK, 0.8));   // its back, shut
        k.tri([-W, 0, L], [-0.25, H * 0.76, L + 0.04], tf, shade(SKIN, 0.85)); k.tri(tf, [-0.25, H * 0.76, L + 0.04], [-W, 0, L], shade(SKIN, 0.7));   // its front: one flap down, one tied back
        k.tri([0, H, L + 0.05], [0.35, H * 0.5, L + 0.02], [0.55, 0, L + 0.25], DARK);
        k.rod([0, 0, L + 0.08], [0, H + 0.12, L + 0.08], 0.03, POLE); k.rod([0, 0, -L - 0.08], [0, H + 0.12, -L - 0.08], 0.03, POLE); k.rod([0, H + 0.02, -L - 0.12], [0, H + 0.02, L + 0.12], 0.025, POLE);
        for (const p of [fl, fr, bl, br]) k.rod([p[0] * 1.08, 0.12, p[2] * 1.05], [p[0] * 1.15, -0.05, p[2] * 1.1], 0.015, POLE);
    },
};
