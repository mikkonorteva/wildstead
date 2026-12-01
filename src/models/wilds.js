// The places out in the wild (wild.js SPOTS), each built at the origin as it stands — the loop there turns it and sets
// it on the ground. Each puts its stone, wood and leaves into a kit's 'solid'; what glows into 'glow', what breathes
// into 'breathe', what ticks into 'tick'; the Lantern's glass into 'lamp'; light laid on the ground after dark into 'pool'.
//   WILD_MODELS[kind](k, …) → how high it stands, in metres (a place's name hangs over it)
import { rng, shade, mix } from './kit.js';
import { cutSign, strokesOf } from './signs.js';
import { SIGNS } from '../relics.js';

const STONE = 0x7f868f, CUTS = 0x3b4048, LICHEN = 0xa7ab80, LICHEN2 = 0x8f9c78, MOSS = 0x5f7a45, MOSSY = 0xb2bc94;
const BLACK = 0x17191f, BLACK_TOP = 0x22252e, CYAN = 0x4de2ff, VIOLET = 0xb48bff, EARTH = 0x5a4734, DARK_EARTH = 0x3b3128;
const STEEL = 0x3a4550, STEEL_LIGHT = 0x56626e, RUST = 0x6e4a36, CONCRETE = 0x9a978e, DOOR = 0x2b343d, BRASS = 0xb39245, VERDIGRIS = 0x5f9a86;
const BARK = 0x5b4a3a, SILVER = 0x9d978b, END_GRAIN = 0xc4a77c, GREY_WOOD = [0xa39684, 0xb0a28c, 0x958a78, 0x9c8f7b];

// A small eight-faced bead: a berry, a bead of seed.
function bead(k, [x, y, z], s, color) {
    const p = [[x + s, y, z], [x - s, y, z], [x, y + s, z], [x, y - s, z], [x, y, z + s], [x, y, z - s]];
    [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]].forEach(([a, b, c], i) => k.tri(p[a], p[b], p[c], shade(color, [1.12, 1, 0.82, 0.9, 1.05, 1.1, 0.86, 0.8][i])));
}
// A board along x with its upper edges taken off: [x0, x1] long, its middle at (y, z).
function board(k, x0, x1, y, z, wide, thick, color) {
    const c = thick * 0.35, w = wide / 2, t = thick / 2;
    k.at({ y, z }, () => k.prism([[-w, -t], [w, -t], [w, t - c], [w - c, t], [-w + c, t], [-w, t - c]], [x0, 0, 0], [x1, 0, 0], color, { start: shade(color, 1.1), end: shade(color, 1.1) }));
}
// Light laid flat on the ground round a thing, brightest at its middle (draw.js adds it only after dark).
function pool(k, radius, color, y = 0.04) {
    k.on('pool', () => {
        const n = 24, ring = Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * radius, y, Math.sin(i / n * Math.PI * 2) * radius]);
        const mid = ring.map(p => [p[0] * 0.4, y, p[2] * 0.4]), half = shade(color, 0.5);
        for (let i = 0; i < n; i++) { const j = (i + 1) % n; k.triC([[0, y, 0], mid[i], mid[j]], [color, half, half]); k.quadC([mid[i], ring[i], ring[j], mid[j]], [half, 0, 0, half]); }
    });
}
// A tuft of grass: blades from one root, each two pieces, bending out.
function tuft(k, x, z, high, seed, colours = [0x8a9a4c, 0xa3a75c, 0x6f8c3e, 0xb9b070]) {
    const r = rng(seed), n = 7 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) {
        const a = r() * 6.3, lean = 0.15 + r() * 0.45, h = high * (0.6 + 0.4 * r()), w = 0.012 + r() * 0.01, u = [Math.cos(a), Math.sin(a)], s = [-u[1] * w, u[0] * w], col = colours[Math.floor(r() * colours.length)];
        const knee = [x + u[0] * h * lean * 0.35, h * 0.55, z + u[1] * h * lean * 0.35], tip = [x + u[0] * h * lean, h, z + u[1] * h * lean];
        k.quad([x + s[0], 0, z + s[1]], [x - s[0], 0, z - s[1]], [knee[0] - s[0] * 0.6, knee[1], knee[2] - s[1] * 0.6], [knee[0] + s[0] * 0.6, knee[1], knee[2] + s[1] * 0.6], shade(col, 0.85));
        k.tri([knee[0] + s[0] * 0.6, knee[1], knee[2] + s[1] * 0.6], [knee[0] - s[0] * 0.6, knee[1], knee[2] - s[1] * 0.6], tip, col);
    }
}
// A face of a stone that lies between rows of an outline (stoneRows): where (x, y) of the face is, side 1 the front and -1 the back.
const rowFace = (rows, side, lift = 0.004) => (x, y) => {
    let i = 0;
    while (i < rows.length - 2 && rows[i + 1][0] < y) i++;
    const [y0, , z0, , d0] = rows[i], [y1, , z1, , d1] = rows[i + 1], t = Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
    return [side * x + d0 + (d1 - d0) * t, y, side * (z0 + (z1 - z0) * t + lift)];
};
// Rows of a stone's outline, [y, half its width, half its depth, how much its corners are taken off, how far it is moved across], as rings.
const stoneRings = (rows, jitter, r) => rows.map(([y, X, Z, c, d], k) => {
    const j = () => (r() - 0.5) * 2 * jitter * (k > 0 ? 1 : 0.3);
    return [[-X + c, -Z], [X - c, -Z], [X + j(), -Z + c], [X + j(), Z - c], [X - c, Z], [-X + c, Z], [-X + j(), Z - c], [-X + j(), -Z + c]].map(([x, z]) => [x + d, y, z]);
});

export const WILD_MODELS = {
    // An Old Stone at the foot of its crag: taller than anyone, cut all over — the twelve signs in their order on its face,
    // the crags' own three on its back — lichen on it, moss at its foot, and a piece of it lying in the grass.
    stones(k) {
        const r = rng(101);
        const rows = [[-0.3, 0.5, 0.27, 0.08, 0], [0.22, 0.53, 0.285, 0.1, 0.01], [0.85, 0.5, 0.27, 0.11, 0.035], [1.55, 0.47, 0.255, 0.12, 0.02], [2.2, 0.41, 0.23, 0.13, -0.015], [2.5, 0.31, 0.19, 0.12, -0.04]];
        const rings = stoneRings(rows, 0.035, r);
        const crown = rings.at(-1).map(([x, y, z]) => [x * 0.62 - 0.05, y + 0.12 + x * 0.12, z * 0.7]);   // (broken off, long ago, aslant)
        k.loft([...rings, crown], STONE, { end: shade(STONE, 1.08), colorOf: (row, i) => { const v = r(); return row === 0 ? mix(STONE, MOSS, 0.55) : v < 0.16 && row > 1 ? mix(STONE, LICHEN, 0.45) : shade(STONE, 0.92 + 0.14 * r()); } });
        const front = rowFace(rows, 1), back = rowFace(rows, -1);
        SIGNS.forEach((s, i) => cutSign(k, s.id, (i % 3 - 1) * 0.235, 1.9 - Math.floor(i / 3) * 0.31, 0.18, front, CUTS, 0.022));
        ['watcher', 'light', 'return'].forEach((id, i) => cutSign(k, id, (i - 1) * 0.23, 1.72, 0.19, back, CUTS, 0.026));
        for (let i = 0; i < 5; i++) cutSign(k, SIGNS[(i * 5 + 3) % 12].id, (i % 3 - 1) * 0.21 + (i > 2 ? 0.105 : 0), i > 2 ? 1.0 : 1.3, 0.15, back, shade(CUTS, 1.25), 0.018);   // (older rows, half gone)
        for (const [face, n] of [[rowFace(rows, 1, 0.007), 7], [rowFace(rows, -1, 0.007), 9]]) for (let i = 0; i < n; i++) {   // lichen, in splashes
            const x = (r() - 0.5) * 0.6, y = 0.35 + r() * 1.95, at = [x, y], rr = 0.018 + r() * 0.03, col = r() < 0.5 ? LICHEN : LICHEN2;
            for (let j = 0; j < 3; j++) k.dot(at[0] + (r() - 0.5) * rr * 2, at[1] + (r() - 0.5) * rr * 2, rr * (0.6 + 0.5 * r()), face, col, 5);
        }
        k.on('shade', () => k.smudge([0, 0.02, 0], 1.5, MOSSY, { seed: 3, squash: 0.85, core: 0.35 }));
        for (let i = 0; i < 8; i++) { const a = r() * 6.3, d = 0.55 + r() * 0.4; tuft(k, Math.cos(a) * d, Math.sin(a) * d * 0.85, 0.22 + r() * 0.22, 120 + i, [0x7d9a4a, 0x6b8a40, 0x92a457, 0x5f7e3a]); }
        k.rock([0.98, 0.1, 0.42], [0.36, 0.22, 0.27], STONE, 5, { detail: 1, jag: 0.2, top: LICHEN2, topShare: 0.35 });   // the piece that fell
        for (let i = 0; i < 5; i++) { const a = 2 + i * 0.9 + r(), d = 0.75 + r() * 0.5; k.rock([Math.cos(a) * d, 0.0, Math.sin(a) * d], [0.08 + r() * 0.08, 0.06 + r() * 0.05, 0.08 + r() * 0.07], STONE, 20 + i, { top: MOSS, topShare: 0.5 }); }
        return 2.8;
    },
    // A slab of black stone where nobody would stand a stone: cut clean as glass, sunk a little on one side, and on both
    // its faces one row of signs that are not quite dark. row: the signs of the row (relics.js INSCRIPTIONS).
    monolith(k, row = ['here', 'water', 'door']) {
        k.on('shade', () => k.smudge([0, 0.02, 0], 1.05, 0x6e655a, { n: 12, seed: 9, jag: 0.22, core: 0.4 }));   // (nothing grows close to it)
        k.at({ y: -0.15, roll: 0.045, pitch: 0.03 }, () => {
            k.box(-0.45, 0, -0.15, 0.45, 3.55, 0.15, BLACK, { bevel: 0.02, top: BLACK_TOP });
            for (const side of [0, Math.PI]) k.at({ yaw: side }, () => k.on('breathe', () => row.forEach((id, i) => cutSign(k, id, (i - 1) * 0.28, 2.1, 0.21, (x, y) => [x, y, 0.1535], 0x5ee6ff, 0.024))));
        });
        k.rock([1.15, 0.02, 0.5], [0.22, 0.16, 0.19], STONE, 41, { top: MOSS, topShare: 0.8 });   // (moss on everything else)
        k.rock([-0.95, 0.0, -0.75], [0.14, 0.1, 0.16], STONE, 42, { top: MOSS, topShare: 0.8 });
        return 3.4;
    },
    // What came down: a black stone grown in rings, half in the ground, the earth thrown up round it, black glass
    // splashed out over the floor of the bowl — and in the seams between its rings something still going.
    crater(k) {
        const r = rng(303);
        k.on('shade', () => {
            k.smudge([0, 0.03, 0], 4.4, 0x3d3a38, { n: 20, seed: 4, jag: 0.15, core: 0.5 });   // scorched
            for (let i = 0; i < 11; i++) {   // and the splash, dark rays out over the grass
                const a = i / 11 * Math.PI * 2 + r() * 0.4, l = 4.2 + r() * 2.4, w = 0.3 + r() * 0.35, u = [Math.cos(a), Math.sin(a)], y = 0.035;
                k.triC([[u[0] * 2 - u[1] * w, y, u[1] * 2 + u[0] * w], [u[0] * 2 + u[1] * w, y, u[1] * 2 - u[0] * w], [u[0] * l, y, u[1] * l]], [0x6a6560, 0x6a6560, 0xffffff]);
            }
        });
        for (let i = 0; i < 15; i++) {   // the earth it threw up, heaped round it
            const a = i / 15 * Math.PI * 2 + r() * 0.3, d = 1.45 + r() * 0.25;
            k.rock([Math.cos(a) * d, 0.02, Math.sin(a) * d], [0.42 + r() * 0.2, 0.18 + r() * 0.14, 0.3 + r() * 0.12], DARK_EARTH, 120 + i, { detail: 1, jag: 0.25, top: 0x2a2622, topShare: 0.5 });
        }
        const rings = 7, R = 1.42, H = 1.3, step = 2 * H / rings, rad = (y) => R * Math.sqrt(Math.max(0.01, 1 - (y / (H * 1.02)) ** 2));
        k.at({ y: 0.38, pitch: 0.62, roll: 0.2, yaw: 0.5 }, () => {
            const rows = [[-H, 0.1, 0x18171d]];
            for (let j = 0; j < rings; j++) {   // each ring: a groove, a slope up to its crest, the crest
                const y0 = -H + j * step + 0.04;
                rows.push([y0, rad(y0) * 0.84, 0x0d0d11], [y0 + 0.06, rad(y0 + 0.06) * 0.84, 0x1e1c25], [y0 + 0.13, rad(y0 + 0.13), 0x353241], [y0 + step - 0.06, rad(y0 + step - 0.06) * 0.98, 0x18171d]);
            }
            rows.push([H, 0.12]);
            k.lathe(rows, 0x24222c, { n: 15, end: 0x2c2a36 });
            k.on('breathe', () => {   // the seams: broken rings of light at the foot of each groove, violet and cold blue by turns
                for (let j = 1; j < rings; j++) {
                    const y0 = -H + j * step + 0.04, ra = rad(y0) * 0.848, rb = rad(y0 + 0.06) * 0.848, n = 15, col = j % 2 ? VIOLET : CYAN;
                    for (let i = 0; i < n; i++) {
                        if (rng(j * 31 + i * 7 + 3)() < 0.3) continue;
                        const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
                        k.quad([Math.cos(a0) * ra, y0, Math.sin(a0) * ra], [Math.cos(a1) * ra, y0, Math.sin(a1) * ra], [Math.cos(a1) * rb, y0 + 0.06, Math.sin(a1) * rb], [Math.cos(a0) * rb, y0 + 0.06, Math.sin(a0) * rb], col);
                    }
                }
            });
        });
        for (let i = 0; i < 28; i++) {   // splinters of black glass, leaning out as they were thrown
            const a = r() * 6.3, d = 1.9 + r() * 2.0, h = 0.12 + r() * 0.5 * (1.5 - d / 4), w = 0.035 + r() * 0.05, u = [Math.cos(a), Math.sin(a)], foot = [u[0] * d, -0.03, u[1] * d];
            const tip = [foot[0] + u[0] * h * (0.25 + r() * 0.4), h, foot[2] + u[1] * h * (0.25 + r() * 0.4)];
            k.rod(foot, tip, w, 0x10131b, { n: 3, tip: 0.003, turn: r() * 2, colorOf: (q, f) => [0x10131b, 0x46516c, 0x1b1f2c][f] });
            if (i % 5 === 2) k.on('glow', () => k.rod(tip.map((v, j) => v + (foot[j] - v) * 0.25), tip, w * 0.32, i % 2 ? VIOLET : CYAN, { n: 3, tip: 0.002 }));
        }
        for (let i = 0; i < 20; i++) { const a = r() * 6.3, d = 1.7 + r() * 2.4; k.rock([Math.cos(a) * d, 0.01, Math.sin(a) * d], [0.04 + r() * 0.05, 0.03 + r() * 0.02, 0.04 + r() * 0.04], 0x12141c, 60 + i, { jag: 0.3 }); }   // drops of it
        pool(k, 4.6, 0x3a2068);
        return 1.9;
    },
    // The Lantern: Orrery's last relay mast. Four legs of angle iron on their footings, braced, twenty metres up to a
    // platform and the lamp room on it — glass, and nothing behind it — a roof and an aerial over that. A service ladder
    // up one face, caged; at its foot a concrete hut with a steel door, and on the door the brass plate.
    relay(k) {
        const r = rng(404), top = 20, base = 1.2, head = 0.62, half = (y) => base + (head - base) * (y / top);
        const steel = (q, f) => (rng(q * 7 + f * 13 + 1)() < 0.22 ? mix(STEEL, RUST, 0.55) : f % 2 ? STEEL : shade(STEEL, 1.12));
        k.on('shade', () => k.smudge([0, 0.03, 0], 2.6, 0xa39d88, { seed: 17, core: 0.5 }));   // (the ground worn round its foot)
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
            k.box(sx * base - 0.28, -0.3, sz * base - 0.28, sx * base + 0.28, 0.3, sz * base + 0.28, CONCRETE, { bevel: 0.03 });
            k.rod([sx * base, 0.25, sz * base], [sx * head, top + 0.05, sz * head], 0.08, STEEL, { n: 4, turn: Math.PI / 4, tip: 0.065, colorOf: steel });
        }
        const corners = (y) => { const h = half(y); return [[-h, y, -h], [h, y, -h], [h, y, h], [-h, y, h]]; };
        const levels = [0.6, 4.0, 7.3, 10.5, 13.6, 16.6, 19.6];
        levels.forEach((y, l) => {
            const c = corners(y);
            for (let f = 0; f < 4; f++) if (l || f !== 2) k.rod(c[f], c[(f + 1) % 4], 0.04, STEEL, { n: 4, start: false, end: false, colorOf: (q, i) => steel(l, f + i) });   // (none across the door)
            if (l === 0) return;
            const b = corners(levels[l - 1]);
            for (let f = 0; f < 4; f++) { if (l === 1 && f === 2) continue; const g = (f + 1) % 4; k.rod(b[f], c[g], 0.028, STEEL, { n: 4, start: false, end: false }); k.rod(b[g], c[f], 0.028, shade(STEEL, 1.08), { n: 4, start: false, end: false }); }
        });
        // The platform, and the rail round it.
        k.box(-1.3, top, -1.3, 1.3, top + 0.12, 1.3, 0x313a43, { top: 0x3d4650 });
        const rail = [[-1.27, -1.27], [1.27, -1.27], [1.27, 1.27], [-1.27, 1.27]];
        rail.forEach((p, i) => {
            const q = rail[(i + 1) % 4];
            k.rod([p[0], top + 0.12, p[1]], [p[0], top + 1.12, p[1]], 0.028, STEEL, { n: 4 });
            k.rod([(p[0] + q[0]) / 2, top + 0.12, (p[1] + q[1]) / 2], [(p[0] + q[0]) / 2, top + 1.12, (p[1] + q[1]) / 2], 0.022, STEEL, { n: 4 });
            for (const y of [0.6, 1.1]) k.rod([p[0], top + y, p[1]], [q[0], top + y, q[1]], 0.022, STEEL_LIGHT, { n: 4, start: false, end: false });
        });
        // The lamp room: a wall to the knee, eight panes of glass between their bars, a band, a roof, the aerial.
        const room = top + 0.12, n = 8, turn = Math.PI / 8;
        k.lathe([[room, 0.9], [room + 0.42, 0.9], [room + 0.42, 0.86]], STEEL_LIGHT, { n, turn });
        k.on('lamp', () => k.lathe([[room + 0.42, 0.86], [room + 1.38, 0.86]], 0x26323c, { n, turn }));
        for (let i = 0; i < n; i++) { const a = turn + i / n * Math.PI * 2; k.rod([Math.cos(a) * 0.885, room + 0.4, Math.sin(a) * 0.885], [Math.cos(a) * 0.885, room + 1.42, Math.sin(a) * 0.885], 0.035, STEEL_LIGHT, { n: 4 }); }
        k.lathe([[room + 1.36, 0.92], [room + 1.52, 0.92], [room + 1.52, 1.05], [room + 1.6, 1.05], [room + 2.05, 0.52], [room + 2.32, 0.2], [room + 2.4, 0.12]], 0x2b343d, { n, turn, end: true });
        k.rock([0, room + 2.5, 0], [0.14, 0.12, 0.14], 0x2b343d, 7, { jag: 0.05 });
        k.rod([0, room + 2.5, 0], [0, room + 5.2, 0], 0.035, STEEL, { n: 4, tip: 0.015 });
        for (const [y, w] of [[room + 3.7, 0.55], [room + 4.4, 0.4]]) k.rod([-w, y, 0], [w, y, 0], 0.014, STEEL, { n: 4 });
        k.box(-0.05, room + 5.15, -0.05, 0.05, room + 5.3, 0.05, 0x4a1c1c);   // (its warning light, dark as the rest)
        // The ladder, up the face that looks east, and its cage.
        const lx = (y) => half(y) + 0.14;
        for (const z of [-0.2, 0.2]) k.rod([lx(0.3), 0.3, z], [lx(top + 1.1), top + 1.1, z], 0.022, STEEL_LIGHT, { n: 4 });
        for (let y = 0.55; y < top + 1; y += 0.3) k.rod([lx(y), y, -0.2], [lx(y), y, 0.2], 0.012, STEEL_LIGHT, { n: 4, start: false, end: false });
        const hoops = [];
        for (let y = 2.6; y < top; y += 1.3) {
            const x = lx(y), hoop = [[x, y, -0.24], [x + 0.36, y, -0.26], [x + 0.42, y, 0], [x + 0.36, y, 0.26], [x, y, 0.24]];
            k.chain(hoop, 0.016, STEEL, { n: 4 });
            hoops.push(hoop);
        }
        for (const j of [1, 2, 3]) k.rod(hoops[0][j], hoops.at(-1)[j], 0.014, STEEL, { n: 4 });
        // The hut at its foot, the door, and the brass on the door.
        k.box(-0.62, 0, -0.55, 0.62, 2.25, 0.5, CONCRETE, { bevel: 0.03, top: shade(CONCRETE, 1.05) });
        k.box(-0.74, 2.25, -0.66, 0.74, 2.38, 0.62, STEEL_LIGHT, { bevel: 0.02 });
        k.box(-0.42, 0.04, 0.5, 0.42, 2.02, 0.515, shade(CONCRETE, 0.78));   // the frame
        k.box(-0.38, 0.05, 0.505, 0.38, 1.98, 0.535, DOOR, { bevel: 0.01 });
        for (const y of [0.35, 1.65]) k.box(-0.41, y, 0.52, -0.355, y + 0.14, 0.545, STEEL_LIGHT);
        k.box(0.26, 0.96, 0.535, 0.31, 1.0, 0.565, 0x8a7a58);
        k.box(-0.23, 1.28, 0.535, 0.23, 1.62, 0.541, VERDIGRIS);
        k.box(-0.215, 1.295, 0.541, 0.215, 1.605, 0.547, BRASS);
        const plate = (x, y) => [x, y, 0.5475];
        cutSign(k, 'count', 0, 1.555, 0.06, plate, 0x5c4a22, 0.007);
        k.ribbon([[-0.19, 1.505], [0.19, 1.505]], 0.018, plate, 0xd9c98a);   // the line filed away, bright
        for (let row = 0; row < 7; row++) for (const col of [-1, 1]) {   // names in two columns, a number against each
            const y = 1.47 - row * 0.024, x = col * 0.1;
            k.ribbon([[x - 0.085, y], [x - 0.085 + 0.05 + r() * 0.05, y]], 0.008, plate, 0x6a5426);
            k.ribbon([[x + 0.055, y], [x + 0.08, y]], 0.008, plate, 0x6a5426);
        }
        for (let i = 0; i < 4; i++) { const y = 1.45 + i * 0.12; k.box(0.62, y, -0.3, 0.64, y + 0.05, 0.2, shade(CONCRETE, 0.7)); }   // a vent in its side
        for (let i = 0; i < 3; i++) {   // cable, cut clean, every end of it
            const x = -0.9 + i * 0.12, z = 0.7 + r() * 0.3;
            k.chain([[x, -0.1, z], [x - 0.05, 0.16, z + 0.08], [x - 0.12, 0.22, z + 0.2]], 0.025, 0x1b1d20, { n: 5 });
            k.rod([x - 0.12, 0.22, z + 0.2], [x - 0.14, 0.225, z + 0.23], 0.012, 0xb87333, { n: 4 });
        }
        return 3.2;
    },
    // A berry hedge: short woody stems in a row, berries in clusters — and its leaves, where each lump of it is (k.shrubs:
    // [x, y, z, rx, ry] each), the same leaves as the shrubs of the land (lush.js draws them there, once they have come).
    berries(k) {
        const r = rng(202), greens = [0x3f6a36, 0x4a7540, 0x375e30, 0x456f3a], ripe = [0xa3203a, 0x7a1d3c, 0x4e1d3e, 0xc94a3a];
        k.on('shade', () => k.smudge([0, 0.02, 0], 2.5, 0x9ea48a, { n: 14, seed: 6, jag: 0.15, squash: 0.45, core: 0.55 }));
        const lumps = [];
        for (let i = 0; i < 8; i++) {   // (five along it, three on top between them)
            const up = i > 4, x = up ? -1.05 + (i - 5) * 1.05 + (r() - 0.5) * 0.2 : -1.4 + i * 0.7 + (r() - 0.5) * 0.12, rx = up ? 0.42 + r() * 0.1 : 0.56 + r() * 0.1, ry = up ? 0.34 + r() * 0.08 : 0.46 + r() * 0.1, cy = up ? 1.0 + r() * 0.1 : 0.52 + ry * 0.6 + r() * 0.06, z = (r() - 0.5) * 0.2;
            k.rod([x, 0, z], [x + (r() - 0.5) * 0.2, cy - ry * 0.5, z], 0.04, 0x4a3a2a, { n: 5, tip: 0.025 });
            lumps.push([x, cy, z, rx, ry]);
        }
        for (let i = 0; i < 8; i++) { const x = -1.6 + i * 0.46, z = (i % 2 ? 1 : -1) * (0.3 + r() * 0.1); r(); r(); lumps.push([x, 0.3, z, 0.34, 0.26]); }
        k.shrubs = lumps;
        for (const [x, y, z, rx, ry] of lumps) {
            for (let c = 0; c < (ry > 0.4 ? 9 : ry > 0.3 ? 6 : 3); c++) {
                const a = r() * 6.3, el = -0.2 + r() * 1.1, p = [x + Math.cos(a) * Math.cos(el) * rx * 1.12, y + Math.sin(el) * ry * 1.15, z + Math.sin(a) * Math.cos(el) * rx * 1.12];   // (on the outside of its leaves)
                const col = ripe[Math.floor(r() * 4)];
                for (let b = 0; b < 4 + Math.floor(r() * 3); b++) bead(k, [p[0] + (r() - 0.5) * 0.12, p[1] + (r() - 0.5) * 0.1, p[2] + (r() - 0.5) * 0.12], 0.036 + r() * 0.014, shade(col, 0.9 + 0.2 * r()));
            }
        }
        return Math.max(...lumps.map(l => l[1] + l[4]));
    },
    // A ring of mushrooms — grown, if one looks from above, in the shape of the sign for return: a ring nearly closed,
    // the hook at its end. The grass greener along it, a crow on a stone, watching.
    mushrooms(k) {
        const r = rng(505), s = 0.2, strokes = strokesOf('return').lines.map(line => line.map(([u, v]) => [(u - 12) * s, (v - 12) * s]));
        k.on('shade', () => { for (const stroke of strokes) k.band(stroke, 0.6, 0x9bb07a); });   // (the grass greener along it)
        const caps = [0xa8744a, 0xc49a6c, 0x9a6440, 0xd8c4a2], hi = [];
        for (const stroke of strokes) for (let i = 1; i < stroke.length; i++) {
            const [ax, az] = stroke[i - 1], [bx, bz] = stroke[i], len = Math.hypot(bx - ax, bz - az);
            for (let d = r() * 0.1; d < len; d += 0.2 + r() * 0.08) {
                const t = d / len, x = ax + (bx - ax) * t + (r() - 0.5) * 0.12, z = az + (bz - az) * t + (r() - 0.5) * 0.12;
                const cap = 0.05 + r() * 0.07, h = cap * (1.1 + r() * 0.9), col = caps[Math.floor(r() * 4)];
                k.at({ x, z, yaw: r() * 6.3, roll: (r() - 0.5) * 0.3 }, () => {
                    k.lathe([[0, cap * 0.3], [h * 0.6, cap * 0.24], [h, cap * 0.22]], 0xe9e2cf, { n: 5 });
                    k.lathe([[h - cap * 0.12, cap * 0.3, 0x8f7a5e], [h - cap * 0.02, cap, shade(col, 0.85)], [h + cap * 0.3, cap * 0.9, col], [h + cap * 0.6, cap * 0.5, shade(col, 1.08)], [h + cap * 0.7, 0.002]], col, { n: 6 });
                });
                hi.push(h + cap * 0.7);
            }
        }
        // The crow, on its stone just outside the ring.
        k.rock([-1.55, 0.05, 0.75], [0.2, 0.16, 0.17], STONE, 77, { top: MOSS, topShare: 0.5 });
        k.at({ x: -1.55, y: 0.19, z: 0.75, yaw: 2.4 }, () => {
            const ink = 0x1d1f26;
            k.rock([0, 0.12, 0], [0.065, 0.06, 0.11], ink, 3, { jag: 0.08 });
            k.rock([0, 0.19, -0.09], [0.045, 0.045, 0.05], ink, 4, { jag: 0.05 });
            k.rod([0, 0.19, -0.13], [0, 0.175, -0.2], 0.016, 0x2c2c30, { n: 4, tip: 0.002 });
            k.tri([-0.03, 0.12, 0.08], [0.03, 0.12, 0.08], [0, 0.07, 0.24], ink);
            for (const x of [-0.025, 0.025]) k.rod([x, 0.08, 0], [x, 0, 0.01], 0.006, 0x2c2c30, { n: 3 });
            k.on('glow', () => { for (const x of [-0.034, 0.034]) k.box(x - 0.007, 0.198, -0.112, x + 0.007, 0.21, -0.1, 0xcfe2ff); });
        });
        return Math.max(...hi, 0.4);
    },
    // A patch of herbs: moonwort — half-moon leaflets up a pale stem, a spike of seed beside it, faintly lit — mint in
    // clumps, and nettles at its edge.
    herbs(k) {
        const r = rng(606);
        k.on('shade', () => k.smudge([0, 0.02, 0], 1.25, 0x9aa27c, { n: 13, seed: 12, jag: 0.25, core: 0.5 }));
        let high = 0;
        // A pair of leaves on a stem at y, turned by turn: w wide, reaching out reach, their tips dipping by droop.
        const pair = (y, w, reach, droop, turn, col) => {
            for (const side of [1, -1]) {
                const u = [Math.cos(turn) * side, Math.sin(turn) * side], tip = [u[0] * reach, y + droop, u[1] * reach], mid = [u[0] * reach * 0.45, y + 0.01, u[1] * reach * 0.45], across = [-u[1] * w, 0, u[0] * w];
                k.tri([0, y, 0], [mid[0] + across[0], mid[1], mid[2] + across[2]], tip, col); k.tri([0, y, 0], tip, [mid[0] - across[0], mid[1] - 0.008, mid[2] - across[2]], shade(col, 0.84));
            }
        };
        for (let i = 0; i < 7; i++) {   // mint, in clumps
            const a = i / 7 * Math.PI * 2 + r() * 0.5, d = 0.25 + r() * 0.55, cx = Math.cos(a) * d, cz = Math.sin(a) * d;
            for (let s = 0; s < 5; s++) {
                const x = cx + (r() - 0.5) * 0.16, z = cz + (r() - 0.5) * 0.16, h = 0.14 + r() * 0.14, yaw = r() * 6.3, lean = (r() - 0.5) * 0.4;
                k.at({ x, z, yaw, roll: lean }, () => {
                    k.rod([0, 0, 0], [0, h, 0], 0.007, 0x5a7a3a, { n: 3 });
                    for (let j = 0; j < 4; j++) pair(h * (0.3 + j * 0.22), 0.026 - j * 0.004, 0.075 - j * 0.012, 0.012, j * Math.PI / 2, j % 2 ? 0x74a65a : 0x63984c);
                });
                high = Math.max(high, h);
            }
        }
        for (let i = 0; i < 16; i++) {   // moonwort
            const a = r() * 6.3, d = Math.sqrt(r()) * 0.75, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.16 + r() * 0.14, yaw = r() * 6.3, lean = (r() - 0.5) * 0.3;
            k.at({ x, z, yaw, roll: lean }, () => {
                k.rod([0, 0, 0], [0, h, 0], 0.007, 0xa9cdb5, { n: 3 });
                for (let j = 0; j < 6; j++) {
                    const y = h * (0.4 + j * 0.11), side = j % 2 ? 1 : -1, rr = 0.042 - j * 0.004, col = j % 2 ? 0xc3e3d2 : 0xaed4c0;
                    const ring = Array.from({ length: 5 }, (_, q) => { const t = -Math.PI / 2 + q / 4 * Math.PI; return [side * (0.006 + Math.cos(t) * rr * 1.3), y + Math.sin(t) * rr * 0.5 + 0.012, Math.sin(t) * rr]; });
                    for (let q = 0; q < 4; q++) k.tri([side * 0.004, y, 0], ring[q], ring[q + 1], shade(col, 0.9 + q * 0.05));
                }
                const spike = h + 0.07 + r() * 0.07;
                k.rod([0, h * 0.5, 0.004], [0.012, spike, 0.006], 0.005, 0xb9d6b0, { n: 3 });
                k.on('glow', () => { for (let j = 0; j < 5; j++) bead(k, [0.012 + (j % 2 ? 0.009 : -0.007), spike - j * 0.018, 0.006], 0.01, 0xd9f7c8); });
                high = Math.max(high, spike);
            });
        }
        for (let i = 0; i < 6; i++) {   // nettles, at its edge
            const a = i * 1.05 + r() * 0.5, d = 0.8 + r() * 0.2, x = Math.cos(a) * d, z = Math.sin(a) * d;
            for (let s = 0; s < 2; s++) {
                const h = 0.36 + r() * 0.22, yaw = r() * 6.3;
                k.at({ x: x + (r() - 0.5) * 0.12, z: z + (r() - 0.5) * 0.12, yaw, roll: (r() - 0.5) * 0.3 }, () => {
                    k.rod([0, 0, 0], [0, h, 0], 0.008, 0x4a6a32, { n: 3 });
                    for (let j = 0; j < 5; j++) pair(h * (0.28 + j * 0.16), 0.03 - j * 0.004, 0.1 - j * 0.014, -0.035, j * Math.PI / 2, j % 2 ? 0x4f7a3a : 0x456f33);
                });
                high = Math.max(high, h);
            }
        }
        return high;
    },
    // Where one stands to fish: a jetty of grey boards out over the water, on posts — its last two standing higher, to tie
    // to — a bucket by the land end, a coil of rope, and somebody's rod left out over the water, its float on the pond.
    fish(k) {
        const r = rng(707), z0 = -0.9, z1 = 4.6, top = 0.36, POST = 0x766a58, BEAM = 0x675c4c;
        for (const z of [-0.72, 1.05, 2.8, 4.45]) for (const x of [-0.52, 0.52]) k.lathe([[-0.8, 0.075], [z > 4 ? 0.98 : top - 0.03, 0.068]], shade(POST, 0.9 + 0.2 * r()), { n: 7, end: shade(END_GRAIN, 0.8), wobble: 0.08, seed: Math.round(z * 10 + x * 3 + 20) });
        for (const x of [-0.42, 0.42]) k.box(x - 0.045, top - 0.17, z0 + 0.05, x + 0.045, top - 0.04, z1 - 0.05, BEAM);
        for (const z of [-0.72, 1.05, 2.8, 4.45]) k.box(-0.6, top - 0.2, z - 0.05, 0.6, top - 0.1, z + 0.05, shade(BEAM, 0.92));
        for (let z = z0, i = 0; z < z1 - 0.1; i++) {
            const w = 0.165 + r() * 0.03, col = shade(GREY_WOOD[Math.floor(r() * 4)], 0.92 + 0.12 * r());
            if (i !== 22) k.at({ x: (r() - 0.5) * 0.04, z: z + w / 2, yaw: (r() - 0.5) * 0.03 }, () => board(k, -0.56 - r() * 0.03, 0.56 + r() * 0.03, top - 0.02, 0, w, 0.04, z > 3.6 ? mix(col, 0x5f6650, 0.25) : col));
            z += w + 0.014;
        }
        k.lathe([[top, 0.1], [top + 0.025, 0.13], [top + 0.05, 0.1], [top + 0.025, 0.07], [top, 0.1]], 0xb9a274, { n: 10, x: 0.25, z: 3.95 });   // the coil of rope
        k.lathe([[top, 0.1], [top + 0.25, 0.125, 0x7c5d3e], [top + 0.26, 0.12]], 0x8a6a45, { n: 9, x: -0.3, z: -0.35, end: 0x2d3a40 });   // the bucket
        for (const y of [0.06, 0.19]) k.lathe([[top + y, 0.106 + y * 0.1], [top + y + 0.02, 0.108 + y * 0.1]], 0x3a3d40, { n: 9, x: -0.3, z: -0.35 });
        k.rod([0.32, top + 0.01, 3.2], [0.72, 1.7, 5.9], 0.014, 0x6b4a2a, { n: 4, tip: 0.005 });   // the rod…
        k.rod([0.72, 1.7, 5.9], [0.75, 0.04, 6.25], 0.003, 0xd8d2c0, { n: 3 });                   // …its line…
        k.lathe([[0.0, 0.022, 0xf2efe6], [0.045, 0.03, 0xc8322a], [0.075, 0.005]], 0xc8322a, { n: 6, x: 0.75, z: 6.25 });   // …and its float
        return 1.7;
    },
    // A game trail: a path trodden bare through long grass, the slots of a deer and the marks of a hare along it, and
    // beside it a snare set: a stake, a sapling bent over, a noose of wire hung over the path.
    game(k) {
        const r = rng(808), path = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [-2.6 + 5.2 * t, 0.32 * Math.sin(t * Math.PI * 1.7)]; });
        k.on('shade', () => { k.band(path, (t) => 0.75 + 0.2 * Math.sin(t * 9), 0xb39f7c, { soft: 0.3 }); k.band(path, 0.36, 0xc2ae8a, { y: 0.025, soft: 0.2 }); });   // trodden, and bare down its middle
        for (let i = 1; i < 13; i++) {   // the slots, by turns left and right
            const t = i / 13, x = -2.4 + 4.8 * t, y = 0.32 * Math.sin((x + 2.6) / 5.2 * Math.PI * 1.7), side = i % 2 ? 0.07 : -0.07, a = Math.atan2(0.32 * Math.PI * 1.7 / 5.2 * Math.cos((x + 2.6) / 5.2 * Math.PI * 1.7), 1);
            const u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]], c = [x + n[0] * side, y + n[1] * side];
            for (const s of [-1, 1]) {
                const o = [c[0] + n[0] * s * 0.018, c[1] + n[1] * s * 0.018];
                k.quad([o[0] - u[0] * 0.035, 0.019, o[1] - u[1] * 0.035], [o[0] + n[0] * s * 0.014, 0.019, o[1] + n[1] * s * 0.014], [o[0] + u[0] * 0.035, 0.019, o[1] + u[1] * 0.035], [o[0] - n[0] * s * 0.012, 0.019, o[1] - n[1] * s * 0.012], 0x4a3b28);
            }
            if (i % 4 === 2) for (const [dx, dy] of [[0.25, 0.05], [0.31, 0.02], [0.4, 0.06], [0.4, -0.02]]) k.dot(x + dx, y + dy - 0.15, 0.016, (px, py) => [px, 0.02, py], 0x54442e, 5);
        }
        for (let i = 0; i < 20; i++) { const t = (i + 0.5) / 20, x = -2.6 + 5.2 * t + (r() - 0.5) * 0.2, side = i % 2 ? 1 : -1, y = 0.32 * Math.sin(t * Math.PI * 1.7) + side * (0.5 + r() * 0.5); tuft(k, x, y, 0.45 + r() * 0.4, 900 + i); if (r() < 0.5) tuft(k, x + 0.12, y + side * 0.15, 0.35 + r() * 0.3, 950 + i); }
        // The snare.
        k.rod([0.35, -0.05, 0.36], [0.33, 0.34, 0.35], 0.022, 0x6b5236, { n: 5, tip: 0.016, end: END_GRAIN });
        const sap = [[1.0, 0, 0.92], [1.03, 0.55, 0.9], [0.88, 0.95, 0.7], [0.55, 1.02, 0.4], [0.28, 0.82, 0.12]];
        k.chain(sap, 0.034, 0x6a5a40, { n: 5, tip: 0.011 });
        for (let i = 0; i < 14; i++) { const p = sap[1 + (i % 4)], a = r() * 6.3, l = 0.08 + r() * 0.06; k.tri(p, [p[0] + Math.cos(a) * l, p[1] + 0.05, p[2] + Math.sin(a) * l], [p[0] + Math.cos(a + 0.6) * l * 0.8, p[1] - 0.01, p[2] + Math.sin(a + 0.6) * l * 0.8], i % 2 ? 0x6f8c3e : 0x5f7e36); }
        k.rod([0.28, 0.82, 0.12], [0.24, 0.34, 0.02], 0.005, 0xb0a080, { n: 3 });
        k.rod([0.33, 0.3, 0.35], [0.25, 0.36, 0.05], 0.006, 0xb0a080, { n: 3 });
        k.chain(Array.from({ length: 11 }, (_, i) => { const a = i / 10 * Math.PI * 2; return [0.24 + Math.sin(a) * 0.1, 0.24 + Math.cos(a) * 0.1, 0.02]; }), 0.008, 0xb8c0c4, { n: 3 });
        return 1.0;
    },
    // A stand of deadwood: three snags gone silver, their tops broken off; a fallen log in its bark, sawn at one end and
    // split at the other, fungus on it; a stump with an axe left in it, and what was split from it lying by.
    wood(k) {
        const r = rng(909);
        k.on('shade', () => k.smudge([0, 0.02, 0], 2.7, 0xa3a083, { n: 15, seed: 14, jag: 0.22, core: 0.5 }));
        // The log, lying along its length at the back.
        k.at({ y: 0.21, z: 0.6, roll: Math.PI / 2, yaw: 0.04 }, () => {
            const rows = [-1.3, -0.8, -0.2, 0.4, 0.9, 1.3].map((y, i) => [y, 0.22 + (i === 1 ? 0.015 : 0) - (i === 5 ? 0.02 : 0)]);
            k.lathe(rows, BARK, { n: 8, wobble: 0.06, seed: 31, start: END_GRAIN });
            k.disc([0, -1.305, 0], 0.15, shade(END_GRAIN, 0.88), { n: 8, seed: 2, jag: 0.05 });
            k.disc([0, -1.31, 0], 0.07, shade(END_GRAIN, 0.74), { n: 7, seed: 3, jag: 0.1 });
            for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + r() * 0.5; k.rod([Math.cos(a) * 0.15, 1.28, Math.sin(a) * 0.15], [Math.cos(a) * 0.07, 1.42 + r() * 0.18, Math.sin(a) * 0.07], 0.06, i % 2 ? 0xa8906c : 0x8f7656, { n: 3, tip: 0.004 }); }   // splintered
            for (const [y, a] of [[-0.3, 0.6], [0.6, 2.4]]) k.rod([Math.cos(a) * 0.2, y, Math.sin(a) * 0.2], [Math.cos(a) * 0.5, y + 0.2, Math.sin(a) * 0.5], 0.04, BARK, { n: 5, tip: 0.02, end: END_GRAIN });
        });
        for (const [x, y] of [[0.3, 0.27], [0.42, 0.2], [-0.5, 0.3]]) k.rock([x, y, 0.81], [0.09, 0.022, 0.06], 0xc9a46a, Math.round(x * 100 + 50), { jag: 0.1, top: 0xe2cf9e, topShare: 1 });   // bracket fungus
        // The stump, its roots, the axe in it, and the split wood.
        k.at({ x: -1.1, z: -0.5 }, () => {
            k.lathe([[-0.05, 0.36], [0.07, 0.3], [0.2, 0.27], [0.42, 0.26]], BARK, { n: 9, wobble: 0.07, seed: 32, end: END_GRAIN });
            k.disc([0, 0.425, 0], 0.17, shade(END_GRAIN, 0.9), { n: 9, seed: 4, jag: 0.05 });
            k.disc([0, 0.43, 0], 0.06, shade(END_GRAIN, 0.75), { n: 7, seed: 5, jag: 0.1 });
            for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + r() * 0.4; k.rod([Math.cos(a) * 0.2, 0.12, Math.sin(a) * 0.2], [Math.cos(a) * 0.55, -0.03, Math.sin(a) * 0.55], 0.07, BARK, { n: 4, tip: 0.02 }); }
            k.at({ y: 0.43, x: 0.04, yaw: 0.7, roll: -0.15 }, () => {
                k.box(-0.08, -0.06, -0.022, 0.08, 0.06, 0.022, 0x55606a, { top: 0x6a7580 });
                k.quad([-0.08, -0.06, -0.022], [0.08, -0.06, -0.022], [0.08, -0.06, 0.022], [-0.08, -0.06, 0.022], 0xaeb6bc);
                k.rod([0.07, 0.03, 0], [0.62, 0.32, 0], 0.018, 0x9a7448, { n: 5 });
            });
        });
        for (let i = 0; i < 3; i++) {
            const x = -0.55 + i * 0.22, z = -1.15 + r() * 0.2, a = r() * 6.3, u = [Math.cos(a), Math.sin(a)];
            k.at({ x, z, yaw: a }, () => k.prism([[0, 0], [0.11, 0], [0, 0.11]], [-0.2, 0, 0], [0.2, 0, 0], END_GRAIN, { colorOf: (q, f) => (f === 1 ? BARK : shade(END_GRAIN, 0.9 + f * 0.08)) }));
        }
        // The snags.
        let high = 0;
        for (const [x, z, h, seed] of [[1.25, -0.85, 3.6, 1], [0.15, -1.6, 2.8, 2], [-0.45, 1.85, 3.2, 3]]) {
            const q = rng(seed * 17), lean = [(q() - 0.5) * 0.12, (q() - 0.5) * 0.12];
            k.at({ x, z, pitch: lean[0], roll: lean[1] }, () => {
                k.lathe([[-0.1, 0.26, 0x6a5d4c], [0.35, 0.2], [h * 0.5, 0.155], [h * 0.85, 0.12], [h, 0.1]], SILVER, { n: 7, wobble: 0.1, seed: seed * 3, end: 0x5e5548 });
                for (let i = 0; i < 3; i++) { const a = q() * 6.3; k.rod([Math.cos(a) * 0.07, h - 0.02, Math.sin(a) * 0.07], [Math.cos(a) * 0.08, h + 0.2 + q() * 0.25, Math.sin(a) * 0.08], 0.04, shade(SILVER, 1.05), { n: 3, tip: 0.003 }); }
                for (let i = 0; i < 3; i++) {
                    const y = h * (0.45 + i * 0.15), a = q() * 6.3, l = 0.35 + q() * 0.5;
                    k.chain([[Math.cos(a) * 0.1, y, Math.sin(a) * 0.1], [Math.cos(a) * l * 0.6, y + l * 0.35, Math.sin(a) * l * 0.6], [Math.cos(a + 0.3) * l, y + l * 0.75, Math.sin(a + 0.3) * l]], 0.04, shade(SILVER, 0.95), { n: 4, tip: 0.008 });
                }
                k.rock([0.0, h * 0.32, 0.16], [0.13, 0.03, 0.07], 0xc9a46a, seed * 9, { jag: 0.1, top: 0xe2cf9e, topShare: 1 });
            });
            high = Math.max(high, h + 0.45);
        }
        for (let i = 0; i < 7; i++) { const a = r() * 6.3, d = 0.5 + r() * 1.6, x = Math.cos(a) * d, z = Math.sin(a) * d, b = r() * 6.3, l = 0.3 + r() * 0.4; k.rod([x, 0.02, z], [x + Math.cos(b) * l, 0.03, z + Math.sin(b) * l], 0.015, 0x6e6252, { n: 3 }); }
        return high;
    },
    // A buried machine: a grey casing as big as a cart, nose up out of the ground, the earth heaped round where it goes in.
    // Its seams and rivets, a vent, a hatch that might be pried, a pipe gone into the ground, an aerial snapped off; three
    // signs etched on its back; behind a slot of dark glass something still lit — and a pip that ticks.
    scrap(k) {
        const r = rng(1010), CASING = 0x6d7781, SEAM = 0x3d444b;
        k.on('shade', () => k.smudge([0.1, 0.02, 0], 2.4, 0x9c8c76, { seed: 22, squash: 0.8, core: 0.5 }));
        k.lathe([[-0.02, 1.45, 0x6f6a4e], [0.12, 1.18, 0x6a604c], [0.24, 0.95, 0x5c5242], [0.16, 0.72]], 0x5c5242, { n: 14, wobble: 0.16, seed: 21, squash: [1.22, 0.85] });   // the earth heaped where it goes in, grown over at its foot
        for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.3, d = 1.35 + (i % 3) * 0.12; tuft(k, Math.cos(a) * d * 1.2, Math.sin(a) * d * 0.85, 0.28 + (i % 4) * 0.08, 1100 + i, [0x7d9a4a, 0x6b8a40, 0x92a457, 0xa9a45c]); }
        let pipe = null;
        k.at({ x: 0.2, y: 0.12, z: 0.1, yaw: 0.2, roll: 0.42, pitch: -0.1 }, () => {
            k.box(-1.25, -0.7, -0.55, 1.25, 0.7, 0.55, CASING, { bevel: 0.09, top: shade(CASING, 1.08) });
            const front = (x, y) => [x, y, 0.553], back = (x, y) => [-x, y, -0.553], deck = (x, y) => [x, 0.703, -y];
            for (const x of [-0.42, 0.42]) {   // the seams, over and down, and the rivets along them
                for (const f of [front, back]) k.ribbon([[x, -0.6], [x, 0.6]], 0.022, f, SEAM);
                k.ribbon([[x, -0.45], [x, 0.45]], 0.022, deck, SEAM);
                for (let y = -0.5; y <= 0.55; y += 0.18) k.box(x - 0.045, y - 0.012, 0.553, x - 0.025, y + 0.012, 0.566, shade(CASING, 1.15));
            }
            for (let i = 0; i < 6; i++) { const x = -1.1 + r() * 2.2, y = 0.2 + r() * 0.3; k.ribbon([[x, y], [x + (r() - 0.5) * 0.03, y - 0.25 - r() * 0.35]], 0.03 + r() * 0.03, (px, py) => [px, py, 0.554], mix(CASING, RUST, 0.6)); }   // rust run down from the rivets
            k.box(0.55, -0.25, 0.553, 1.08, 0.32, 0.565, 0x23282d);   // the vent
            for (let i = 0; i < 6; i++) { const y = -0.2 + i * 0.09; k.at({ y, z: 0.57, pitch: 0.6 }, () => k.box(0.57, -0.012, -0.03, 1.06, 0.012, 0.03, shade(CASING, 0.9))); }
            k.box(-1.02, -0.18, 0.553, -0.56, 0.42, 0.575, shade(CASING, 1.12));   // the hatch, one corner sprung
            k.tri([-1.02, 0.42, 0.575], [-0.86, 0.42, 0.575], [-1.02, 0.26, 0.64], shade(CASING, 1.25));
            for (const [x, y] of [[-0.98, -0.14], [-0.6, -0.14], [-0.6, 0.38]]) k.box(x - 0.015, y - 0.015, 0.575, x + 0.015, y + 0.015, 0.585, 0x4a5058);
            k.box(-0.22, 0.36, 0.553, 0.28, 0.5, 0.57, 0x10151a);   // the slot of dark glass
            k.on('glow', () => k.box(-0.18, 0.41, 0.57, 0.12, 0.43, 0.573, 0x54e0d0));
            k.on('tick', () => k.box(0.2, 0.41, 0.57, 0.24, 0.45, 0.574, 0xff4030));
            ['count', 'here', 'kept'].forEach((id, i) => cutSign(k, id, 0.62 + i * 0.22, 0.05, 0.17, deck, 0x464d55, 0.02));
            k.rod([0.95, 0.7, -0.25], [1.0, 1.18, -0.22], 0.025, STEEL_LIGHT, { n: 4 });   // the aerial, snapped
            k.rod([1.0, 1.05, -0.22], [1.18, 1.12, -0.2], 0.012, STEEL_LIGHT, { n: 4 });
            pipe = [k.point([-1.2, 0.2, -0.1]), k.point([-1.5, 0.15, -0.1])];
        });
        k.chain([pipe[0], pipe[1], [pipe[1][0] - 0.3, 0.12, pipe[1][2] + 0.1], [pipe[1][0] - 0.45, -0.2, pipe[1][2] + 0.15]], 0.11, 0x56606a, { n: 7 });
        for (let i = 0; i < 9; i++) { const a = r() * 6.3, d = 1.1 + r() * 0.9; k.rock([Math.cos(a) * d * 1.2, 0.02, Math.sin(a) * d * 0.8], [0.08 + r() * 0.1, 0.05 + r() * 0.06, 0.08 + r() * 0.08], i % 3 ? DARK_EARTH : 0x6c6a64, 40 + i, { jag: 0.3 }); }
        for (let i = 0; i < 3; i++) { const a = r() * 6.3, d = 1.4 + r() * 0.5; k.at({ x: Math.cos(a) * d, y: 0.03, z: Math.sin(a) * d * 0.8, yaw: r() * 6, roll: (r() - 0.5) * 0.3 }, () => k.box(-0.14, -0.01, -0.09, 0.14, 0.012, 0.09, mix(CASING, RUST, 0.5))); }
        return 1.75;
    },
};
