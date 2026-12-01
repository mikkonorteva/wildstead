// The ruins of the country (ruins.js), built: each in its own space — x across, y up from the ground it stands on,
// z towards its front — flat colours, as everything of the village is. Stone goes down below the ground a little, so
// that on a slope nothing shows under it.
//
//   ruinModel(site) → a kit (kit.js) with its parts in it: draw.js makes a group of it
import { kit, rng, shade, mix } from './kit.js';
import { RUINS, wallsOf } from '../ruins.js';

const STONE = 0x8d8a83, SOOT = 0x34302d, CHAR = 0x1f1c1a, WOOD = 0x6b4a2f, OLDWOOD = 0x7d766a, RUST = 0x8a4a2a, STEEL = 0x5b6672, CANVAS = 0x8c8460, MOSS = 0x5f7440, CONCRETE = 0x9a968c, BRASS = 0xb08a3a, RED = 0x9c3b2c;
const DOWN = -0.9;   // how far below its ground what is of stone goes

// The caches: small, and each plainly a thing one could open.
const CACHE = {
    strongbox(k) { k.box(-0.32, 0, -0.22, 0.32, 0.38, 0.22, 0x4b5560, { bevel: 0.02, top: 0x5a6672 }); k.box(-0.05, 0.14, 0.22, 0.05, 0.26, 0.25, BRASS); k.box(-0.34, 0.3, -0.24, 0.34, 0.33, 0.24, 0x3b434c); },
    locker(k) { k.box(-0.3, 0, -0.22, 0.3, 1.5, 0.22, 0x5d6b62, { bevel: 0.012, top: 0x6a786f }); k.box(-0.27, 0.08, 0.22, 0.27, 1.44, 0.235, 0x687870); k.box(-0.04, 0.72, 0.235, 0.04, 0.82, 0.26, BRASS); k.box(-0.3, 0, 0.22, 0.3, 0.2, 0.236, mix(0x5d6b62, RUST, 0.6)); },
    pack(k, seed) { const c = [0x7a5a3a, 0x4f6a52, 0x6a4f6f][seed % 3]; k.at({ roll: 0.18 }, () => { k.box(-0.24, 0, -0.16, 0.24, 0.5, 0.16, c, { bevel: 0.05, top: shade(c, 1.12) }); k.box(-0.17, 0.08, 0.16, 0.17, 0.3, 0.23, shade(c, 0.85), { bevel: 0.03 }); k.box(-0.22, 0.44, -0.2, 0.22, 0.56, 0.02, shade(c, 1.2), { bevel: 0.04 }); }); },
    junction(k) { k.box(-0.06, 0, -0.06, 0.06, 0.7, 0.06, STEEL); k.box(-0.28, 0.7, -0.14, 0.28, 1.2, 0.14, 0x6f6a55, { bevel: 0.015, top: 0x7d7862 }); k.box(-0.24, 0.76, 0.14, 0.24, 1.14, 0.155, 0x7f7a63); k.on('glow', () => k.box(0.12, 1.02, 0.155, 0.17, 1.07, 0.16, 0x4de2ff)); },
    offering(k) { k.lathe([[0, 0.14], [0.05, 0.1], [0.12, 0.2], [0.2, 0.26], [0.2, 0.22]], 0x9a968c, { n: 8, end: 0x6f6c66 }); k.box(-0.02, 0.2, -0.02, 0.02, 0.42, 0.02, 0x5f7440); k.box(-0.07, 0.36, -0.015, 0.07, 0.4, 0.015, 0x7f9a50); },
    bucket(k) { k.lathe([[0, 0.16], [0.36, 0.2], [0.36, 0.17], [0.03, 0.14]], OLDWOOD, { n: 8, start: true }); k.box(-0.21, 0.28, -0.012, 0.21, 0.31, 0.012, 0x4b5560); },
    trunk(k) { k.box(-0.1, 0.35, -0.55, 0.06, 1.05, 0.55, 0x4a3b33, { bevel: 0.01 }); k.box(-0.14, 0.62, -0.06, -0.1, 0.72, 0.06, BRASS); },
    glovebox(k) { k.box(-0.3, 1.0, -0.06, 0.3, 1.28, 0.06, 0x3f3a36, { bevel: 0.01 }); k.box(-0.04, 1.1, 0.06, 0.04, 1.16, 0.08, BRASS); },
};

const BUILD = {
    farmhouse(k, site) {
        const r = rng(site.seed);
        for (const w of wallsOf(site.seed)) {   // the walls, in stretches: black within, and a broken top to each
            const c = shade(STONE, 0.9 + r() * 0.18);
            k.box(w.x0, DOWN, w.z0, w.x1, w.h, w.z1, c, { top: shade(c, 0.78) });
            if (w.h > 0.6) k.box(w.x0 + 0.06, w.h, w.z0 + 0.06, w.x0 + (w.x1 - w.x0) * (0.3 + r() * 0.4), w.h + 0.12 + r() * 0.3, w.z0 + (w.z1 - w.z0) * (0.4 + r() * 0.5), shade(c, 0.94));
        }
        k.box(-3.3, DOWN, -2.3, -2.3, 4.2, -1.3, shade(STONE, 0.86), { top: SOOT });   // the chimney, standing
        k.box(-3.4, 3.7, -2.4, -2.2, 3.9, -1.2, shade(STONE, 0.74));
        k.box(-3.12, 0, -1.3, -2.48, 0.9, -1.22, CHAR);                                  // and its hearth
        k.box(-3.3, 0.02, -2.3, 3.3, 0.05, 2.3, 0x4a433c);                               // the floor: ash and earth
        for (let i = 0; i < 4; i++) { const x = -2.4 + r() * 4.6, z = -1.6 + r() * 3; k.rod([x, 0.1, z], [x + (r() - 0.5) * 3, 0.5 + r() * 1.5, z + (r() - 0.5) * 2.4], 0.09, CHAR, { n: 4 }); }   // what is left of the roof
        for (let i = 0; i < 9; i++) k.rock([-3.2 + r() * 6.4, 0.1, -2.2 + r() * 4.4], 0.18 + r() * 0.3, shade(STONE, 0.8 + r() * 0.25), site.seed + i);
        k.box(0.3, 0, -1.9, 1.3, 0.72, -1.3, 0x3a3836, { bevel: 0.02, top: 0x2b2927 });  // the stove
        k.lathe([[0.72, 0.1], [0.78, 0.14], [0.92, 0.12], [0.95, 0.05]], 0x55585c, { n: 7, x: 0.75, z: -1.6, end: true });   // and the kettle on it
    },
    wreck(k, site) {
        const r = rng(site.seed), body = mix([0x8a6d3a, 0x51697a, 0x7a3f33][site.seed % 3], RUST, 0.45);
        k.at({ roll: 0.07, y: -0.12 }, () => {
            k.box(-3.2, 0.45, -1.15, 3.2, 1.35, 1.15, body, { bevel: 0.05 });
            k.box(-3.2, 1.35, -1.15, 3.2, 2.45, 1.15, shade(body, 1.1), { bevel: 0.07, top: mix(body, MOSS, 0.55) });
            k.box(-3.21, 1.2, -1.16, 3.21, 1.36, 1.16, shade(body, 0.62));   // the stripe along it
            k.box(-1.9, 0.5, 1.15, -1.1, 2.3, 1.17, 0x1c2024);              // the door, standing open on the dark
            for (let i = 0; i < 6; i++) for (const z of [-1.16, 1.16]) k.box(-2.75 + i * 0.94, 1.5, z - 0.01, -2.0 + i * 0.94, 2.2, z + 0.01, 0x1c2024);   // windows, out
            k.box(3.19, 1.5, -0.95, 3.22, 2.2, 0.95, 0x1c2024);
            k.box(3.2, 2.2, -0.7, 3.24, 2.38, 0.7, 0x2b2b26); k.on('glow', () => k.box(3.245, 2.25, -0.5, 3.25, 2.33, 0.1, 0xb5a45a));   // the board at the front
            for (const x of [-2.2, 2.1]) for (const z of [-1.1, 1.1]) k.at({ x, y: 0.42, z, pitch: Math.PI / 2 }, () => k.lathe([[-0.14, 0.42], [0.14, 0.42]], 0x2a2826, { n: 9, start: 0x4b4743, end: 0x4b4743 }));
            for (let i = 0; i < 5; i++) k.box(-3 + r() * 5.6, 0.5 + r() * 1.6, 1.151, -2.6 + r() * 5.6, 0.7 + r() * 1.6, 1.158, RUST);
        });
        for (let i = 0; i < 5; i++) k.rock([-3 + r() * 6, 0.05, (r() < 0.5 ? -1 : 1) * (1.5 + r() * 0.8)], 0.15 + r() * 0.2, shade(STONE, 0.9), site.seed + i);
        k.box(-3.6, 0.01, -1.6, 3.6, 0.03, 1.6, 0x4b4a3c);
    },
    camp(k, site) {
        const r = rng(site.seed), c = [CANVAS, 0x6f7a5a, 0x8a6a4a][site.seed % 3];
        // the tent, down on one side
        k.quad([-1.9, 0, -1.5], [-0.2, 0, -1.5], [-0.5, 0.7, -0.9], [-1.7, 0.55, -0.9], c);
        k.quad([-1.9, 0, -0.2], [-0.2, 0, -0.2], [-0.5, 0.7, -0.9], [-1.7, 0.55, -0.9], shade(c, 0.82));
        k.tri([-0.2, 0, -1.5], [-0.2, 0, -0.2], [-0.5, 0.7, -0.9], shade(c, 0.7));
        k.rod([-0.5, 0, -0.9], [-0.45, 0.95, -0.9], 0.03, OLDWOOD, { n: 4 });
        // the fire, cold: a ring of stones, charred ends
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; k.rock([0.9 + Math.cos(a) * 0.5, 0.06, -0.4 + Math.sin(a) * 0.5], 0.13 + r() * 0.06, shade(STONE, 0.75 + r() * 0.3), site.seed + i); }
        k.disc([0.9, 0.02, -0.4], 0.42, CHAR, { n: 9, seed: site.seed });
        for (let i = 0; i < 3; i++) { const a = r() * 6.28; k.rod([0.9, 0.06, -0.4], [0.9 + Math.cos(a) * 0.45, 0.14, -0.4 + Math.sin(a) * 0.45], 0.04, CHAR, { n: 4 }); }
        k.rod([1.5, 0, -0.9], [1.3, 0.85, -0.6], 0.025, OLDWOOD, { n: 4 }); k.lathe([[0.62, 0.05], [0.72, 0.06], [0.72, 0.04]], 0x8d9399, { n: 6, x: 1.3, z: -0.6, start: true });   // a cup on a stick
        k.at({ x: -0.3, z: 1.2, yaw: 0.5 }, () => k.rod([-0.8, 0.17, 0], [0.8, 0.17, 0], 0.17, 0x5a4532, { n: 7 }));   // a log to sit on
        k.at({ x: 0.2, z: 0.35, yaw: -0.4 }, () => k.box(-0.9, 0, -0.3, 0.9, 0.1, 0.3, mix(0x6a5a7a, MOSS, 0.4), { bevel: 0.04 }));   // a bedroll, gone to moss
    },
    pylon(k, site) {
        const r = rng(site.seed), c = mix(STEEL, RUST, 0.35);
        for (const [x, z] of [[-5.4, -0.7], [-5.4, 0.5], [-4.2, -0.7], [-4.2, 0.5]]) { k.box(x - 0.3, DOWN, z - 0.3, x + 0.3, 0.3, z + 0.3, CONCRETE, { top: shade(CONCRETE, 0.86) }); k.rod([x, 0.3, z], [x + 0.25, 1.2 + r() * 0.3, z * 0.8], 0.06, c, { n: 4 }); }   // its feet, and the stumps of its legs
        const A = (t, s) => [-4 + t * 10, 1.0 - t * 0.85 + (s ? 0.05 : 0), (s ? 1 : -1) * (0.75 - t * 0.6)];
        for (const s of [0, 1]) { k.rod(A(0, s), A(1, s), 0.07, c, { n: 4 }); k.rod([A(0, s)[0], 0.25, A(0, s)[2]], [A(1, s)[0], 0.12, A(1, s)[2] * 1.2], 0.07, shade(c, 0.85), { n: 4 }); }
        for (let i = 0; i <= 8; i++) { const t = i / 8, a = A(t, 0), b = A(Math.min(1, t + 0.125), 1); k.rod(a, [a[0], a[1], -a[2]], 0.035, c, { n: 3 }); if (i < 8) k.rod(a, b, 0.03, shade(c, 0.9), { n: 3 }); }
        k.rod([4.5, 0.2, -1.6], [5.2, 0.25, 1.7], 0.05, c, { n: 4 });   // a cross-arm, torn off
        for (let i = 0; i < 3; i++) k.at({ x: 3 + r() * 2.5, y: 0.1, z: -1.2 + r() * 2.4 }, () => k.lathe([[0, 0.09], [0.1, 0.12], [0.2, 0.06]], 0x5c7c74, { n: 6, end: true }));   // insulators in the grass
    },
    shrine(k, site) {
        const r = rng(site.seed), c = shade(STONE, 0.95);
        k.box(-0.75, DOWN, -0.75, 0.75, 0.18, 0.6, shade(c, 0.86), { top: shade(c, 0.94) });
        k.box(-0.55, 0.18, -0.6, 0.55, 0.36, 0.42, c);
        k.box(-0.38, 0.36, -0.5, 0.38, 1.0, 0.2, shade(c, 1.04));
        k.box(-0.2, 0.46, 0.2, 0.2, 0.86, 0.21, CHAR);                                   // its door, open on the dark
        k.prism([[-0.62, 0], [0, 0.42], [0.62, 0]], [0, 1.0, -0.62], [0, 1.0, 0.36], shade(c, 0.8));   // its roof
        k.box(-0.62, 0.98, -0.62, 0.62, 1.02, 0.36, mix(c, MOSS, 0.5));
        // the lantern beside it
        k.at({ x: 1.35, z: 0.05 }, () => { k.box(-0.2, DOWN, -0.2, 0.2, 0.12, 0.2, shade(c, 0.86)); k.box(-0.09, 0.12, -0.09, 0.09, 0.8, 0.09, c); k.box(-0.2, 0.8, -0.2, 0.2, 0.9, 0.2, shade(c, 0.9)); k.box(-0.14, 0.9, -0.14, 0.14, 1.16, 0.14, shade(c, 1.05)); k.box(-0.08, 0.95, 0.14, 0.08, 1.1, 0.145, CHAR); k.prism([[-0.26, 0], [0, 0.2], [0.26, 0]], [0, 1.16, -0.26], [0, 1.16, 0.26], shade(c, 0.8)); });
        for (let i = 0; i < 3; i++) k.rock([-1.1 + r() * 0.5, 0.05, -0.4 + r() * 1.2], 0.12 + r() * 0.1, shade(c, 0.85), site.seed + i);
        k.rod([-0.95, 0, 0.5], [-0.95, 1.1, 0.5], 0.03, RED, { n: 4 }); k.box(-0.96, 0.75, 0.5, -0.94, 1.08, 0.78, shade(RED, 1.15));   // a faded pennant on a stick
    },
    tower(k, site) {
        const w = OLDWOOD;
        k.at({ roll: 0.05 }, () => {
            for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) k.rod([x, DOWN, z], [x * 0.82, 6, z * 0.82], 0.11, shade(w, 0.85), { n: 5 });
            for (const y of [1.6, 3.4]) for (const [a, b] of [[[-1, y, -1], [1, y + 1.5, -1]], [[1, y, 1], [-1, y + 1.5, 1]], [[-1, y, 1], [-1, y + 1.5, -1]], [[1, y, -1], [1, y + 1.5, 1]]]) k.rod(a, b, 0.05, shade(w, 0.75), { n: 4 });
            k.box(-1.25, 5, -1.25, 1.25, 5.14, 1.25, w);                                  // the floor up there
            for (const [x0, z0, x1, z1] of [[-1.25, -1.25, 1.25, -1.17], [-1.25, 1.17, 1.25, 1.25], [-1.25, -1.25, -1.17, 1.25]]) k.box(x0, 5.14, z0, x1, 5.95, z1, shade(w, 0.9));
            for (const [x, z] of [[-1.15, -1.15], [1.15, -1.15], [-1.15, 1.15], [1.15, 1.15]]) k.rod([x, 5.14, z], [x, 7, z], 0.05, shade(w, 0.8), { n: 4 });
            k.prism([[-1.6, 0], [0, 0.7], [1.6, 0]], [0, 7, -1.5], [0, 7, 1.5], mix(w, MOSS, 0.35));   // and a roof over it
            for (const x of [-0.25, 0.25]) k.rod([1.3 + x * 0, 1.1, x], [1.12, 5.1, x], 0.035, shade(w, 0.7), { n: 4 });   // the ladder, short of its bottom rungs
            for (let i = 0; i < 9; i++) { const y = 1.3 + i * 0.44, x = 1.3 - (y - 1.1) * 0.045; k.rod([x, y, -0.25], [x, y, 0.25], 0.025, shade(w, 0.7), { n: 3 }); }
        });
    },
    well(k, site) {
        const c = shade(STONE, 0.92);
        k.lathe([[DOWN, 0.85], [0.75, 0.82], [0.85, 0.9], [0.85, 0.62], [0.2, 0.6]], c, { n: 10, wobble: 0.04, seed: site.seed, end: CHAR });
        for (const x of [-0.95, 0.95]) k.rod([x, 0, 0], [x, 2.1, 0], 0.07, OLDWOOD, { n: 5 });
        k.rod([-1.05, 1.75, 0], [1.05, 1.75, 0], 0.06, shade(OLDWOOD, 0.85), { n: 5 });
        k.prism([[-0.7, 0], [0, 0.45], [0.7, 0]], [-1.2, 2.1, 0], [1.2, 2.1, 0], mix(OLDWOOD, MOSS, 0.4), { up: [0, 1, 0] });
        k.rod([0.2, 1.72, 0], [0.22, 1.1, 0.02], 0.012, 0x8a7d5a, { n: 3 });   // what is left of the rope
    },
};

export function ruinModel(site) {
    const k = kit(['solid', 'glow']);
    BUILD[site.kind]?.(k, site);
    RUINS[site.kind].caches.forEach((c, i) => k.at({ x: c.at[0], z: c.at[1], yaw: c.kind === 'trunk' ? 0 : ((site.seed >> (i * 3)) % 7 - 3) * 0.12 }, () => CACHE[c.kind]?.(k, site.seed + i)));
    return k;
}
