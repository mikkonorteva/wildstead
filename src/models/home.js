// What stands in a house (home.js, HOME_PIECES): each built about the middle of the floor it takes, its back to −z (the
// wall), its front to +z (the room). Made with the kit (kit.js); what glows goes into the layer 'glow'.
//   HOME_MODELS[kind](k, seed)
import { TROPHY_MODELS } from './trophies.js';
import { ISLE } from '../place.js';
import { rng, shade, mix } from './kit.js';

const WOOD = { dark: 0x4f3626, mid: 0x7d5a3c, light: 0xa98660, pale: 0xc4a47c }, IRON = 0x2e2c2b, STEEL = 0xb4b8bb, PAPER = 0xffe6b0, CLOTH = [0x9c3b34, 0x2f4a6b, 0x6b7a3a, 0xc9a24a, 0x7a4a6a, 0x3d6b6a];
const BOOKS = [0x8a3b32, 0x2f4a6b, 0x3f6a48, 0xc9a24a, 0x6a5a7a, 0xd8cfb8, 0x7a4a34, 0x2c2c30];
const pickOf = (r, list) => list[Math.floor(r() * list.length)];
// A jar, a cup, a pot: turned.
const jar = (k, x, y, z, radius, high, color, n = 7) => k.lathe([[y, radius * 0.75], [y + high * 0.25, radius], [y + high * 0.75, radius * 0.95], [y + high, radius * 0.55]], color, { n, x, z, start: true, end: shade(color, 0.6) });

export const HOME_MODELS = {
    ...(ISLE ? TROPHY_MODELS : {}),
    table(k, seed) {
        const r = rng(seed), wood = pickOf(r, [WOOD.mid, WOOD.dark, 0x6d4a30]);
        k.box(-0.475, 0.285, -0.475, 0.475, 0.34, 0.475, wood, { bevel: 0.015, top: shade(wood, 1.12) });
        for (const [x, z] of [[-0.38, -0.38], [0.38, -0.38], [0.38, 0.38], [-0.38, 0.38]]) k.box(x - 0.035, 0, z - 0.035, x + 0.035, 0.29, z + 0.035, shade(wood, 0.85));
        k.box(-0.16, 0.34, -0.1, 0.16, 0.355, 0.1, 0x2b2422, { bevel: 0.006 });                     // a tray
        jar(k, -0.06, 0.355, 0, 0.055, 0.09, pickOf(r, [0x6b7f8a, 0x8a5a3a, 0x3b4a4f]));              // a pot of tea
        for (const x of [0.06, 0.12]) jar(k, x, 0.355, (r() - 0.5) * 0.08, 0.022, 0.04, 0xe6e0d2, 6);
        const n = 2 + Math.floor(r() * 3);
        for (let i = 0; i < n; i++) {   // the cushions round it
            const side = [[0, 0.74], [0, -0.74], [0.74, 0], [-0.74, 0]][i], c = pickOf(r, CLOTH);
            k.at({ x: side[0] + (r() - 0.5) * 0.06, z: side[1] + (r() - 0.5) * 0.06, yaw: (r() - 0.5) * 0.3 }, () => k.box(-0.24, 0, -0.24, 0.24, 0.075, 0.24, c, { bevel: 0.03, top: shade(c, 1.12) }));
        }
    },
    tansu(k, seed) {
        const r = rng(seed), wood = pickOf(r, [WOOD.dark, 0x5d3f2a, 0x6b4630]), front = shade(wood, 1.22);
        k.box(-0.475, 0, -0.22, 0.475, 1.02, 0.2, wood, { bevel: 0.012, top: shade(wood, 1.1) });
        const rows = [[0.05, 0.3], [0.33, 0.56], [0.59, 0.78], [0.81, 0.98]];
        rows.forEach(([y0, y1], i) => {
            const split = i >= 2 ? [[-0.44, -0.02], [0.02, 0.44]] : [[-0.44, 0.44]];
            for (const [x0, x1] of split) {
                k.box(x0, y0, 0.2, x1, y1, 0.214, front, { bevel: 0.004 });
                k.box((x0 + x1) / 2 - 0.05, (y0 + y1) / 2 - 0.012, 0.214, (x0 + x1) / 2 + 0.05, (y0 + y1) / 2 + 0.012, 0.228, IRON);   // its iron handle
            }
        });
        for (const x of [-0.475, 0.445]) for (const y of [0, 0.99]) k.box(x, y, 0.19, x + 0.03, y + 0.03, 0.216, IRON);   // the iron at its corners
        if (r() < 0.6) jar(k, (r() - 0.5) * 0.5, 1.02, -0.02, 0.07, 0.16, pickOf(r, [0x6b7f8a, 0x8a5a3a, 0xd8d2c0]));
    },
    shelf(k, seed) {
        const r = rng(seed), wood = pickOf(r, [WOOD.mid, WOOD.light, WOOD.dark]);
        for (const x of [-0.425, 0.4]) k.box(x, 0, -0.15, x + 0.025, 1.72, 0.15, wood);
        k.box(-0.4, 0.02, -0.15, 0.4, 1.7, -0.135, shade(wood, 0.8));   // its back
        for (let i = 0; i < 5; i++) {
            const y = 0.04 + i * 0.4;
            k.box(-0.4, y, -0.135, 0.4, y + 0.025, 0.15, shade(wood, 1.08));
            if (i === 4) break;
            let x = -0.38;
            const kind = r();
            while (x < 0.34) {
                if (kind < 0.65) {   // books — some leaning, a gap here and there
                    const wide = 0.028 + r() * 0.035, high = 0.2 + r() * 0.12, c = pickOf(r, BOOKS);
                    if (r() < 0.12) { x += 0.06 + r() * 0.1; continue; }
                    k.box(x, y + 0.025, -0.11, x + wide, y + 0.025 + high, 0.06 + r() * 0.04, c, { top: 0xe9e2d0 });
                    x += wide + 0.004;
                } else { const rad = 0.045 + r() * 0.03; jar(k, x + rad, y + 0.025, 0, rad, 0.12 + r() * 0.12, pickOf(r, [0x8a5a3a, 0x6b7f8a, 0xd8d2c0, 0x4f6a48, 0x8f8f86])); x += rad * 2 + 0.03 + r() * 0.08; }
            }
        }
    },
    lamp(k, seed) {
        const r = rng(seed), wood = pickOf(r, [WOOD.dark, 0x2f2622]);
        k.box(-0.16, 0, -0.16, 0.16, 0.04, 0.16, wood, { bevel: 0.008 });
        for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [0.14, 0.14], [-0.14, 0.14]]) k.box(x - 0.014, 0.04, z - 0.014, x + 0.014, 0.8, z + 0.014, wood);
        for (const y of [0.22, 0.78]) for (const [x0, z0, x1, z1] of [[-0.14, -0.15, 0.14, -0.13], [-0.14, 0.13, 0.14, 0.15], [-0.15, -0.14, -0.13, 0.14], [0.13, -0.14, 0.15, 0.14]]) k.box(x0, y, z0, x1, y + 0.02, z1, wood);
        k.on('glow', () => k.box(-0.125, 0.24, -0.125, 0.125, 0.78, 0.125, PAPER, { top: 0xfff4d6, bottom: false }));   // the paper, lit
    },
    plant(k, seed) {
        const r = rng(seed), pot = pickOf(r, [0xa5553a, 0x4a6a7f, 0xd8d2c0, 0x55504a]), green = pickOf(r, [0x4f7d3a, 0x3f6a34, 0x5d8a46]);
        k.lathe([[0, 0.11], [0.04, 0.13], [0.24, 0.17], [0.27, 0.18], [0.27, 0.15]], pot, { n: 8, start: true, end: 0x3a2c22 });
        const n = 7 + Math.floor(r() * 5);
        for (let i = 0; i < n; i++) {   // leaves: each a blade leaning out, a fold along its middle
            const a = (i / n) * Math.PI * 2 + r() * 0.5, lean = 0.25 + r() * 0.55, long = 0.4 + r() * 0.3, wide = 0.05 + r() * 0.035, c = shade(green, 0.85 + r() * 0.3);
            k.at({ y: 0.25, yaw: a, pitch: lean }, () => {
                k.tri([-wide, long * 0.45, 0.01], [0, 0, 0], [0, long, 0.03], c);
                k.tri([0, 0, 0], [wide, long * 0.45, 0.01], [0, long, 0.03], shade(c, 1.12));
            });
        }
    },
    shoes(k, seed) {
        const r = rng(seed), wood = pickOf(r, [WOOD.light, WOOD.pale, WOOD.mid]);
        k.box(-0.425, 0.04, -0.17, 0.425, 0.85, 0.15, wood, { bevel: 0.01, top: shade(wood, 1.1) });
        for (const x of [-0.4, 0.37]) k.box(x, 0, -0.15, x + 0.03, 0.04, 0.13, shade(wood, 0.7));
        for (const [x0, x1] of [[-0.4, -0.01], [0.01, 0.4]]) { k.box(x0, 0.08, 0.15, x1, 0.8, 0.162, shade(wood, 1.16), { bevel: 0.004 }); for (let y = 0.16; y < 0.76; y += 0.09) k.box(x0 + 0.03, y, 0.162, x1 - 0.03, y + 0.012, 0.168, shade(wood, 0.8)); }   // two doors of slats
        jar(k, -0.22 + r() * 0.44, 0.85, -0.02, 0.05, 0.14, pickOf(r, [0x6b7f8a, 0xd8d2c0, 0x8a5a3a]));
        if (r() < 0.7) for (const x of [-0.07, 0.07]) k.box(x - 0.045, 0, 0.2, x + 0.045, 0.05, 0.45, 0x3a3230, { bevel: 0.015, top: 0x8a6a48 });   // the sandals one came in
    },
    counter(k, seed) {
        const r = rng(seed), wood = pickOf(r, [WOOD.mid, WOOD.light, 0x8c6b48]);
        k.box(-0.95, 0.06, -0.29, 0.95, 0.82, 0.25, wood, { bevel: 0.008 });
        k.box(-0.93, 0, -0.27, 0.93, 0.06, 0.2, shade(wood, 0.6));
        k.box(-0.96, 0.82, -0.29, 0.96, 0.86, 0.29, STEEL, { bevel: 0.008, top: shade(STEEL, 1.08) });
        for (let i = 0; i < 4; i++) { const x0 = -0.92 + i * 0.465; k.box(x0, 0.12, 0.25, x0 + 0.44, 0.78, 0.262, shade(wood, 1.14), { bevel: 0.004 }); k.box(x0 + 0.36, 0.42, 0.262, x0 + 0.4, 0.5, 0.275, IRON); }
        k.box(-0.82, 0.862, -0.2, -0.32, 0.868, 0.2, 0x4a5057);                                         // the sink
        k.rod([-0.57, 0.86, -0.24], [-0.57, 1.08, -0.24], 0.014, STEEL, { n: 6 }); k.rod([-0.57, 1.08, -0.24], [-0.57, 1.06, -0.1], 0.012, STEEL, { n: 6 });   // its tap
        for (const x of [0.38, 0.72]) { k.lathe([[0.86, 0.11], [0.885, 0.11]], 0x26272a, { n: 10, x, z: 0.02, end: 0x1c1d1f }); k.lathe([[0.885, 0.05], [0.892, 0.05]], 0x3a2a24, { n: 8, x, z: 0.02, end: 0x5a3a2c }); }   // two rings
        k.lathe([[0.892, 0.085], [0.95, 0.1], [1.0, 0.07], [1.02, 0.03]], pickOf(r, [0x6b7f8a, 0x9b3b34, 0x55504a]), { n: 8, x: 0.38, z: 0.02, end: true });   // a kettle on one
        k.box(-0.18, 0.86, -0.22, 0.14, 0.875, 0.08, WOOD.pale, { bevel: 0.004 });                       // a board to cut on
        if (r() < 0.7) for (let i = 0; i < 3; i++) jar(k, -0.16 + i * 0.13, 0.86, -0.25 + 0.03, 0.035, 0.11 + r() * 0.06, pickOf(r, [0xd8d2c0, 0x8a5a3a, 0x4f6a48]), 6);
    },
    cooler(k, seed) {
        const r = rng(seed), c = pickOf(r, [0xdfe3e0, 0xcfd8d2, 0xd9d2bf, 0x9fb3b8]);
        k.box(-0.31, 0.03, -0.3, 0.31, 1.5, 0.27, c, { bevel: 0.03, top: shade(c, 1.05) });
        k.box(-0.28, 0, -0.27, 0.28, 0.03, 0.24, 0x2c2c2c);
        k.box(-0.3, 1.02, 0.27, 0.3, 1.035, 0.282, shade(c, 0.6));                                        // where its two doors meet
        for (const [y0, y1] of [[1.08, 1.3], [0.6, 0.95]]) k.box(0.22, y0, 0.27, 0.25, y1, 0.3, STEEL, { bevel: 0.006 });
        k.box(-0.31, 0.03, 0.262, 0.31, 0.2, 0.272, mix(c, 0x8a5a3a, 0.35));                              // rust along its foot
    },
    dining(k, seed) {
        const r = rng(seed), wood = pickOf(r, [WOOD.light, WOOD.mid, WOOD.pale]);
        k.box(-0.55, 0.66, -0.36, 0.55, 0.7, 0.36, wood, { bevel: 0.012, top: shade(wood, 1.1) });
        for (const [x, z] of [[-0.48, -0.29], [0.48, -0.29], [0.48, 0.29], [-0.48, 0.29]]) k.box(x - 0.03, 0, z - 0.03, x + 0.03, 0.66, z + 0.03, shade(wood, 0.82));
        for (const [x, z] of [[-0.2 + r() * 0.1, 0.56], [0.15 + r() * 0.1, -0.56]]) k.at({ x, z, yaw: (r() - 0.5) * 0.5 }, () => {   // two stools
            k.box(-0.17, 0.4, -0.17, 0.17, 0.44, 0.17, shade(wood, 0.95), { bevel: 0.012 });
            for (const [sx, sz] of [[-0.13, -0.13], [0.13, -0.13], [0.13, 0.13], [-0.13, 0.13]]) k.box(sx - 0.02, 0, sz - 0.02, sx + 0.02, 0.4, sz + 0.02, shade(wood, 0.78));
        });
        jar(k, 0.1, 0.7, 0.05, 0.07, 0.05, 0xe6e0d2, 8); jar(k, -0.22, 0.7, -0.08, 0.03, 0.07, 0x6b7f8a, 6);
    },
    futon(k, seed) {
        const r = rng(seed), cover = pickOf(r, CLOTH), sheet = 0xe9e4d8;
        k.box(-0.5, 0, -1, 0.5, 0.09, 1, sheet, { bevel: 0.035, top: shade(sheet, 1.03) });
        k.box(-0.52, 0.06, -0.3, 0.52, 0.16, 1.01, cover, { bevel: 0.045, top: shade(cover, 1.12) });   // the cover, turned back
        k.box(-0.52, 0.065, -0.42, 0.52, 0.15, -0.3, shade(sheet, 0.97), { bevel: 0.03 });
        k.at({ z: -0.78, yaw: (r() - 0.5) * 0.25 }, () => k.box(-0.22, 0.08, -0.13, 0.22, 0.17, 0.13, pickOf(r, [0xf1ede2, 0xd8d2c0, shade(cover, 1.3)]), { bevel: 0.04 }));
    },
    crates(k, seed) {
        const r = rng(seed);
        const crate = (x, y, z, s, yaw) => k.at({ x, y, z, yaw }, () => {
            const wood = shade(pickOf(r, [WOOD.light, WOOD.pale, WOOD.mid]), 0.9 + r() * 0.2);
            k.box(-s / 2, 0, -s / 2, s / 2, s * 0.8, s / 2, shade(wood, 0.82));
            for (let i = 0; i < 3; i++) { const y0 = 0.02 + i * s * 0.27; for (const z0 of [-s / 2 - 0.012, s / 2]) k.box(-s / 2 - 0.01, y0, z0, s / 2 + 0.01, y0 + s * 0.2, z0 + 0.012, wood); for (const x0 of [-s / 2 - 0.012, s / 2]) k.box(x0, y0, -s / 2, x0 + 0.012, y0 + s * 0.2, s / 2, shade(wood, 0.94)); }
        });
        crate(-0.2, 0, 0, 0.46, (r() - 0.5) * 0.3); crate(0.24, 0, 0.04, 0.4, (r() - 0.5) * 0.4);
        if (r() < 0.7) crate(-0.16, 0.37, -0.02, 0.38, (r() - 0.5) * 0.6);
    },
    racks(k, seed) {
        const r = rng(seed), frame = pickOf(r, [0x55585c, 0x6a5a48, 0x3f4a4f]);
        for (const [x, z] of [[-0.58, -0.19], [0.58, -0.19], [0.58, 0.19], [-0.58, 0.19]]) k.box(x - 0.02, 0, z - 0.02, x + 0.02, 1.8, z + 0.02, frame);
        for (let i = 0; i < 4; i++) {
            const y = 0.12 + i * 0.5;
            k.box(-0.6, y, -0.21, 0.6, y + 0.025, 0.21, WOOD.pale);
            let x = -0.54;
            while (x < 0.45) {
                const kind = r();
                if (kind < 0.4) { const w = 0.16 + r() * 0.14, h = 0.14 + r() * 0.16, c = pickOf(r, [0xa98660, 0x8f8f86, 0xc9b58a, 0x6b5a48]); k.box(x, y + 0.025, -0.15, x + w, y + 0.025 + h, 0.12, c, { bevel: 0.006 }); x += w + 0.04; }
                else if (kind < 0.8) { const rad = 0.04 + r() * 0.035; jar(k, x + rad, y + 0.025, (r() - 0.5) * 0.15, rad, 0.1 + r() * 0.16, pickOf(r, [0x8a5a3a, 0x6b7f8a, 0xd8d2c0, 0x4f6a48, 0xb4b8bb])); x += rad * 2 + 0.03; }
                else x += 0.12 + r() * 0.15;
            }
        }
    },
    cabinet(k, seed) {   // a steel cabinet, two doors, a hasp and a padlock, rust coming up from its foot
        const r = rng(seed), c = pickOf(r, [0x5d6b62, 0x56606b, 0x6a6f66]);
        k.box(-0.36, 0.04, -0.22, 0.36, 1.72, 0.2, c, { bevel: 0.012, top: shade(c, 1.08) });
        k.box(-0.33, 0, -0.19, 0.33, 0.04, 0.17, 0x26282a);
        for (const x of [-0.345, 0.005]) k.box(x, 0.1, 0.2, x + 0.34, 1.66, 0.212, shade(c, 1.1), { bevel: 0.004 });   // its doors
        for (const x of [-0.24, 0.1]) for (let i = 0; i < 4; i++) k.box(x, 1.42 + i * 0.045, 0.212, x + 0.14, 1.435 + i * 0.045, 0.218, shade(c, 0.55));   // the slots that let it breathe
        k.box(-0.07, 0.86, 0.212, 0.07, 0.92, 0.226, STEEL, { bevel: 0.004 });                               // the hasp
        k.box(-0.035, 0.76, 0.214, 0.035, 0.86, 0.24, 0xb08a3a, { bevel: 0.008 });                           // and the padlock on it
        k.box(-0.36, 0.04, 0.2, 0.36, 0.26, 0.214, mix(c, 0x8a4a2a, 0.55));                                  // rust along its foot
        k.box(-0.36, 0.5 + r() * 0.5, -0.2, -0.348, 0.9 + r() * 0.5, 0.1, mix(c, 0x8a4a2a, 0.4));            // and a bloom of it up one side
    },
    armchair(k, seed) {
        const r = rng(seed), c = pickOf(r, [0x6b3a34, 0x2f4a6b, 0x55603a, 0x8a6a3a, 0x4a3a52]), wood = pickOf(r, [WOOD.dark, WOOD.mid]);
        for (const [x, z] of [[-0.33, -0.33], [0.33, -0.33], [0.33, 0.33], [-0.33, 0.33]]) k.box(x - 0.03, 0, z - 0.03, x + 0.03, 0.16, z + 0.03, wood);
        k.box(-0.38, 0.16, -0.38, 0.38, 0.36, 0.38, shade(c, 0.85), { bevel: 0.03 });                       // its frame
        k.box(-0.27, 0.36, -0.22, 0.27, 0.46, 0.36, c, { bevel: 0.04, top: shade(c, 1.15) });               // the cushion
        k.box(-0.38, 0.36, -0.4, 0.38, 0.86, -0.22, c, { bevel: 0.05, top: shade(c, 1.1) });                // its back
        for (const x of [-0.38, 0.27]) k.box(x, 0.36, -0.3, x + 0.11, 0.6, 0.38, shade(c, 0.95), { bevel: 0.04, top: shade(c, 1.12) });   // its arms
    },
    stove(k, seed) {
        const r = rng(seed), iron = pickOf(r, [0x2b2b2d, 0x3a2f2a, 0x2a3433]);
        for (const [x, z] of [[-0.22, -0.2], [0.22, -0.2], [0.22, 0.2], [-0.22, 0.2]]) k.box(x - 0.03, 0, z - 0.03, x + 0.03, 0.12, z + 0.03, iron);
        k.box(-0.28, 0.12, -0.26, 0.28, 0.78, 0.26, iron, { bevel: 0.02, top: shade(iron, 1.3) });
        k.box(-0.3, 0.78, -0.28, 0.3, 0.82, 0.28, shade(iron, 1.2), { bevel: 0.01 });
        k.box(-0.17, 0.24, 0.26, 0.17, 0.56, 0.275, shade(iron, 1.5), { bevel: 0.01 });                    // the door
        k.on('glow', () => k.box(-0.12, 0.29, 0.275, 0.12, 0.5, 0.282, 0xff8a2c));                          // and the fire through its window
        k.box(-0.07, 0.82, -0.14, 0.07, 1.9, 0.0, shade(iron, 0.9));                                         // its pipe, up
        k.box(-0.1, 1.2, -0.17, 0.1, 1.24, 0.03, shade(iron, 1.2));
        jar(k, 0.12, 0.82, 0.12, 0.08, 0.12, pickOf(r, [0x8a3b32, 0x3b4a4f, 0xc4c0b8]));                   // a kettle on it
    },
    screen(k, seed) {
        const r = rng(seed), lac = pickOf(r, [0x2a1a14, 0x3a1612, 0x1c1c22]), gold = pickOf(r, [0xd8b35a, 0xe2c98a, 0xcfa25a]), ink = pickOf(r, [0x2e3c4a, 0x3a4a3a]);
        for (let i = 0; i < 4; i++) {
            const x = -0.6 + i * 0.4, z = i % 2 ? 0.06 : -0.06, yaw = i % 2 ? 0.28 : -0.28;
            k.at({ x, z, yaw }, () => {
                k.box(-0.2, 0, -0.025, 0.2, 1.5, 0.025, lac, { bevel: 0.006 });
                k.box(-0.18, 0.06, 0.025, 0.18, 1.44, 0.032, gold);
                // the picture runs across the four: hills, and a sun
                const h0 = 0.45 + Math.sin(i * 1.7 + seed % 7) * 0.18, h1 = 0.45 + Math.sin((i + 1) * 1.7 + seed % 7) * 0.18;
                k.quad([-0.18, 0.06, 0.034], [0.18, 0.06, 0.034], [0.18, 0.06 + h1, 0.034], [-0.18, 0.06 + h0, 0.034], ink);
                if (i === 2) k.box(-0.08, 1.08, 0.032, 0.06, 1.22, 0.036, 0xb8322a);
            });
        }
    },
    bonsai(k, seed) {
        const r = rng(seed), wood = pickOf(r, [WOOD.dark, 0x3a2a22]), pot = pickOf(r, [0x4a6a7f, 0x7a3a2a, 0x3a3a3a]), green = pickOf(r, [0x3f6a34, 0x4f7d3a, 0x2f5a3a]);
        k.box(-0.3, 0.32, -0.22, 0.3, 0.36, 0.22, wood, { bevel: 0.01 });
        for (const [x, z] of [[-0.26, -0.18], [0.26, -0.18], [0.26, 0.18], [-0.26, 0.18]]) k.box(x - 0.025, 0, z - 0.025, x + 0.025, 0.32, z + 0.025, wood);
        k.box(-0.2, 0.36, -0.12, 0.2, 0.44, 0.12, pot, { bevel: 0.012, top: 0x4a3a2a });
        let x = 0, y = 0.44, z = 0;   // the trunk, wandering up
        for (let i = 0; i < 5; i++) { const nx = x + (r() - 0.5) * 0.12, nz = z + (r() - 0.5) * 0.06; k.box(Math.min(x, nx) - 0.025, y, Math.min(z, nz) - 0.025, Math.max(x, nx) + 0.025, y + 0.08, Math.max(z, nz) + 0.025, 0x5a4232); x = nx; z = nz; y += 0.07; }
        for (let i = 0; i < 4; i++) { const px = (r() - 0.5) * 0.36, pz = (r() - 0.5) * 0.18, py = 0.62 + i * 0.05 + r() * 0.06, s = 0.07 + r() * 0.05; k.box(px - s * 1.4, py, pz - s, px + s * 1.4, py + 0.06, pz + s, shade(green, 0.9 + r() * 0.25), { bevel: 0.02, top: shade(green, 1.2) }); }   // its pads of leaf, flat
    },
    tanuki(k, seed) {
        const r = rng(seed), glaze = pickOf(r, [0x8a6a48, 0x7a5a3a, 0x6a5040]), belly = 0xe2d4b4, hat = 0xc9a25a;
        k.lathe([[0, 0.17], [0.08, 0.21], [0.26, 0.2], [0.38, 0.13], [0.42, 0.1]], glaze, { n: 9, start: true });   // his body
        k.rock([0, 0.2, 0.1], [0.15, 0.13, 0.12], belly, seed, { jag: 0, flat: 1 });                           // and his belly
        k.lathe([[0.4, 0.11], [0.46, 0.14], [0.56, 0.13], [0.62, 0.07]], glaze, { n: 9 });                    // his head
        k.box(-0.05, 0.47, 0.11, 0.05, 0.53, 0.18, belly, { bevel: 0.015 });                                   // his snout
        for (const x of [-0.06, 0.06]) k.box(x - 0.018, 0.53, 0.12, x + 0.018, 0.55, 0.135, 0x1a1412);       // his eyes
        k.lathe([[0.6, 0.0], [0.6, 0.22], [0.615, 0.2], [0.68, 0.1], [0.74, 0.0]], hat, { n: 10, start: true }); // his hat
        jar(k, 0.17, 0.0, 0.08, 0.06, 0.2, 0xd8cfb8);                                                          // the bottle he holds
        k.box(0.13, 0.12, 0.11, 0.21, 0.16, 0.13, 0x2a2422);                                                    // its label
    },
    clock(k, seed) {
        const r = rng(seed), wood = pickOf(r, [WOOD.dark, 0x4a2a1e, 0x5d3f2a]);
        k.box(-0.24, 0, -0.18, 0.24, 0.1, 0.17, shade(wood, 0.85), { bevel: 0.01 });
        k.box(-0.2, 0.1, -0.16, 0.2, 1.5, 0.15, wood, { bevel: 0.01 });
        k.box(-0.24, 1.5, -0.19, 0.24, 1.94, 0.18, wood, { bevel: 0.012 });
        k.box(-0.18, 1.94, -0.15, 0.18, 2.02, 0.14, shade(wood, 0.9));
        k.box(-0.11, 0.35, 0.15, 0.11, 1.3, 0.158, 0x1e1612);                                                  // the window on its pendulum
        k.box(-0.012, 0.6, 0.158, 0.012, 1.25, 0.164, 0xc9a24a);
        k.lathe([[0, 0], [0, 0.07], [0.01, 0.06], [0.02, 0]], 0xd8b35a, { n: 12, z: 0.166, x: 0 });            // (its bob, below)
        k.box(-0.17, 1.55, 0.18, 0.17, 1.89, 0.188, 0xeee4c8);                                                 // its face
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.box(Math.sin(a) * 0.13 - 0.008, 1.72 + Math.cos(a) * 0.13 - 0.008, 0.188, Math.sin(a) * 0.13 + 0.008, 1.72 + Math.cos(a) * 0.13 + 0.008, 0.192, 0x2a2422); }
        const h = r() * Math.PI * 2;   // its hands — wherever it has got to, going back
        k.tri([0, 1.72, 0.194], [Math.sin(h) * 0.08 + 0.01, 1.72 + Math.cos(h) * 0.08, 0.194], [Math.sin(h) * 0.08 - 0.01, 1.72 + Math.cos(h) * 0.08, 0.194], 0x1a1412);
        k.tri([0, 1.72, 0.195], [Math.sin(h * 7) * 0.12 + 0.006, 1.72 + Math.cos(h * 7) * 0.12, 0.195], [Math.sin(h * 7) * 0.12 - 0.006, 1.72 + Math.cos(h * 7) * 0.12, 0.195], 0x1a1412);
    },
    aquarium(k, seed) {
        const r = rng(seed), wood = pickOf(r, [WOOD.dark, 0x2a2422]);
        k.box(-0.55, 0, -0.23, 0.55, 0.6, 0.23, wood, { bevel: 0.012, top: shade(wood, 1.15) });
        k.box(-0.53, 0.6, -0.21, 0.53, 0.66, 0.21, 0xd8c8a0);                                                  // sand
        k.on('glow', () => k.box(-0.52, 0.66, -0.2, 0.52, 1.16, 0.2, 0x2fb8cc, { top: 0x7fe8f5 }));            // the water, lit
        for (const [x0, z0] of [[-0.54, -0.22], [0.52, -0.22], [0.52, 0.2], [-0.54, 0.2]]) k.box(x0, 0.6, z0, x0 + 0.02, 1.2, z0 + 0.02, 0x1a1a1a);
        k.box(-0.55, 1.18, -0.23, 0.55, 1.26, 0.23, 0x1a1a1a, { bevel: 0.01 });                                // its lid
        for (let i = 0; i < 5; i++) {   // the glassfish, pale, against the front of it
            const x = (r() - 0.5) * 0.8, y = 0.75 + r() * 0.35, s = 0.03 + r() * 0.025;
            k.on('glow', () => { k.box(x - s * 1.6, y - s * 0.5, 0.201, x + s * 1.6, y + s * 0.5, 0.206, 0xeafcff); k.tri([x + s * 1.6, y, 0.206], [x + s * 2.6, y + s, 0.206], [x + s * 2.6, y - s, 0.206], 0xbff4ff); });
        }
        for (let i = 0; i < 4; i++) { const x = -0.4 + i * 0.25 + r() * 0.08; k.on('glow', () => k.box(x - 0.012, 0.66, 0.0, x + 0.012, 0.8 + r() * 0.25, 0.024, 0x3a9a5a)); }   // weed
    },
    orb(k, seed) {
        const r = rng(seed), brass = pickOf(r, [0xc9a24a, 0xb8863a]), light = pickOf(r, [0x9ff4ff, 0xd8b8ff, 0xfff0b0]);
        k.lathe([[0, 0.24], [0.05, 0.22], [0.1, 0.08], [0.88, 0.05], [0.92, 0.1], [0.95, 0.06]], brass, { n: 10, start: true, end: shade(brass, 0.8) });
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, b = (i + 1) / 16 * Math.PI * 2; k.at({ y: 1.2, yaw: 0.5 }, () => k.box(Math.min(Math.cos(a), Math.cos(b)) * 0.27 - 0.012, Math.min(Math.sin(a), Math.sin(b)) * 0.27 - 0.012, -0.012, Math.max(Math.cos(a), Math.cos(b)) * 0.27 + 0.012, Math.max(Math.sin(a), Math.sin(b)) * 0.27 + 0.012, 0.012, brass)); }   // the ring round it, on nothing
        k.on('glow', () => {
            k.rock([0, 1.2, 0], [0.16, 0.16, 0.16], light, seed, { detail: 1, jag: 0, flat: 1 });           // the light, hanging there
            for (let i = 0; i < 3; i++) { const a = r() * Math.PI * 2, d = 0.24 + r() * 0.05, y = 1.1 + r() * 0.25; k.rock([Math.cos(a) * d, y, Math.sin(a) * d], [0.025, 0.025, 0.025], 0xffffff, seed + i, { jag: 0, flat: 1 }); }   // and what goes round it
        });
    },
    rug(k, seed) {
        const r = rng(seed), c = pickOf(r, CLOTH), edge = shade(c, 0.6), pale = mix(c, 0xe6dcc6, 0.55);
        const flat = (hx, hz, y, color) => k.quad([-hx, y, -hz], [hx, y, -hz], [hx, y, hz], [-hx, y, hz], color);
        flat(0.95, 0.65, 0.008, edge); flat(0.88, 0.58, 0.011, c); flat(0.66, 0.38, 0.014, pale); flat(0.58, 0.3, 0.017, c);
    },
};
