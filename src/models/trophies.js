// The same little sculptures stand in the house and sit for their portraits in the book.
// Centimetres above a walnut plinth. Front faces +z. A few have a setting kept in the seed.
import { shade } from './kit.js';
import { marrow, rosette } from '../adventure/fairprops.js';
import { TROPHIES } from '../isle/trophies.js';

const gold = 0xe9ac47, brass = 0xac672a, paper = 0xffedc2, ink = 0x253241, iron = 0x516374;
const wood = 0x955331, walnut = 0x553428, red = 0xd95339, blue = 0x58abbd, aqua = 0x96ebe9, jade = 0x348378;
const sides = [-1, 1];
function plinth(k, fight) {
    k.box(-29, 0, -25, 29, 5, 25, walnut, { bevel: 1.3 });
    k.box(-27, 5, -23, 27, 7, 23, brass);
    k.box(-24, 7, -20, 24, 37, 20, wood, { bevel: 2 });
    k.box(-21, 10, 19.9, 21, 34, 20.6, walnut);
    k.box(-15, 15, 20.6, 15, 29, 21.3, gold);
    for (const x of sides) {
        k.box(10 * x - 1, 21, 21.3, 10 * x + 1, 23, 22, brass);
        k.box(-26, 34 + x * 2, -22, 26, 36 + x * 2, 22, walnut);
    }
    k.at({ z: 22, y: 22, roll: Math.PI / 4 }, () => k.box(-4, -4, -0.8, 4, 4, 0.6, fight ? red : jade));
    k.box(-30, 38, -26, 30, 44, 26, walnut, { bevel: 1 });
    k.box(-29, 44, -25, 29, 45, 25, gold);
    k.box(-28, 45, -24, 28, 46, 24, fight ? 0x7d3430 : 0x225458);
}

const sculptures = {
    piano(k, setting) {
        k.box(-20, 0, -9, 20, 4, 11, jade, { bevel: 1 }); for (const x of [-17, 15]) k.box(x, 4, 5, x + 2, 16, 7, walnut);
        k.box(-18, 4, -7, 18, 30, 1, 0x6b3526, { bevel: 1 }); k.box(-19, 30, -8, 19, 32, 2, walnut, { bevel: 0.8 }); k.box(-18, 15, 1, 18, 17.4, 9, walnut, { bevel: 0.6 }); k.box(-16, 17.4, 2, 16, 18.4, 8.4, paper);
        for (let i = 0; i < 15; i++) if (![2, 6].includes(i % 7)) k.box(-15 + i * 2.05, 18.4, 2, -13.9 + i * 2.05, 19.4, 5.6, ink, { bevel: 0 });
        k.box(-8, 21, 1, 8, 28, 1.6, paper); for (const x of sides) { k.rod([x * 13, 24, 1], [x * 13, 24, 5], 0.6, gold); k.rod([x * 13, 24, 5], [x * 13, 30, 5], 1.1, paper); if (setting % 2) k.on('glow', () => k.lump([x * 13, 31.4, 5], 0.9, 1.6, 0xffd68a, x + 4)); }
        k.lathe([[32, 3], [37, 4.4], [38, 4.4]], 0xc2683f, { n: 10, x: 11, z: -3, end: 0x4a3626 }); for (let i = 0; i < 5; i++) k.lump([11 + Math.cos(i * 1.26) * 3, 41, -3 + Math.sin(i * 1.26) * 3], 2, 1.6, i % 2 ? red : gold, i + 30, { sides: 6 });
    },
    dark(k, setting) {
        for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if (![2, 5, 8].includes(i + j * 4)) k.box(-20 + i * 10, 0, -15 + j * 10, -11 + i * 10, 4, -6 + j * 10, iron, { bevel: 0.8 });
        k.lathe([[4, 6], [6, 6], [7, 1.8], [32, 1.4]], ink, { n: 10, x: -15, z: -10, end: true }); k.at({ x: -15, y: 35, z: -10, yaw: 0.9, pitch: 0.45 }, () => { k.rod([0, 0, -5], [0, 0, 6], 5, brass, { n: 12, tip: 6.6 }); k.on('glow', () => k.rod([0, 0, 6.1], [0, 0, 6.6], 5.8, setting % 2 ? 0xffe9a8 : 0x6a6250, { n: 12 })); });
        k.lathe([[4, 5.4], [9, 6.4], [17, 4.8], [21, 1]], ink, { n: 10, x: 14, z: 8, end: true }); for (const s of sides) k.on('glow', () => k.lump([14 + s * 2.1, 15, 12.6], 1.3, 1.3, 0xf4f0c4, s + 9, { sides: 7 }));
    },
    wall(k) {
        k.box(-22, 0, -8, 0, 3, 10, 0x86b05c, { bevel: 1 }); k.box(0, 0, -8, 22, 3, 10, jade, { bevel: 1 });
        for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const x = -19 + i * 10 + (j % 2 ? 3 : 0); if (j === 2 && i === 1) continue; k.box(x, 3 + j * 6.4, -4, Math.min(20, x + 9.4), 9 + j * 6.4, 3, [0xa79f90, 0x968f82, 0xb5ad9d][(i + j) % 3], { bevel: 0.9 }); }
        k.lump([-15, 7, 7], 5, 4, 0xf7f4ea, 5, { sides: 9 }); k.rod([-15, 9, 9], [-15, 18, 10], 1.3, 0xf7f4ea, { n: 7 }); k.lump([-15, 19, 10.6], 2, 1.8, 0xf7f4ea, 6, { sides: 8 }); k.rod([-15, 18.6, 12], [-15, 18, 15], 0.9, 0xe89030, { n: 6, tip: 0.3 });
    },
    bell(k) {
        for (const x of sides) for (const z of sides) k.rod([x * 17, 0, z * 11], [x * 11, 46, z * 7], 1.7, wood, { n: 7 }); k.box(-14, 44, -9, 14, 47, 9, walnut, { bevel: 0.8 }); k.lathe([[47, 19], [57, 1.4], [59, 0.4]], jade, { n: 4, start: true, end: true });
        k.at({ y: 42, pitch: 0.3 }, () => { k.lathe([[-25, 12.4], [-23.6, 12.8], [-21, 10.4], [-12, 7.6], [-5, 6.2], [-2, 3.4], [0, 1]], gold, { n: 20, start: 0x5a4018, end: true }); k.lathe([[-19, 9.8], [-18, 9.6]], brass, { n: 20 }); k.lump([0, -26, 0], 2.4, 2.4, ink, 3, { sides: 9 }); });
        for (const x of sides) { k.rod([x * 20, 4 + (x > 0 ? 8 : 0), 0], [x * 14, 45, 0], 0.6, paper, { n: 5 }); k.rod([x * 20, 2 + (x > 0 ? 8 : 0), 0], [x * 19, 11 + (x > 0 ? 8 : 0), 0], 1.5, x > 0 ? red : blue, { n: 7 }); }
    },
    nightfall(k) {   // a spade, stood in what it dug
        k.lathe([[0, 23], [5, 21], [12, 11], [15, 4]], 0x7a5c3c, { n: 9, end: true, wobble: 0.12, seed: 5 });
        for (const [x, z] of [[-13, 12], [12, 13], [16, -8]]) k.rock([x, 4, z], 5, 0x5f4830, x + 60);
        k.at({ y: 8, roll: 0.14 }, () => {
            k.box(-7, 0, -1.2, 7, 14, 1.2, iron); k.rod([0, 12, 0], [0, 42, 0], 1.8, walnut); k.rod([-6, 43, 0], [6, 43, 0], 1.8, walnut);
            k.box(-7, 13, -1.6, 7, 15, 1.6, gold);
        });
    },
    yard(k) {
        k.lathe([[0, 19], [6, 19], [10, 14]], ink, { end: true });
        k.box(-20, 9, -10, 20, 24, 10, jade, { bevel: 2 });
        for (const x of sides) {
            k.box(x * 11 - 7, 20, -9, x * 11 + 7, 38, 9, jade, { bevel: 2 });
            k.box(x * 8 - 6, 35, -11, x * 8 + 6, 41, 11, iron);
        }
        k.rod([-27, 16, 0], [25, 16, 0], 4, brass);
        k.rod([24, 5, 0], [24, 29, 0], 1.6, gold);
        k.chain([[0, 26, 0], [0, 46, 0], [-9, 50, 0], [-9, 59, 0]], 2, gold);
        k.rod([-9, 57, 0], [-9, 60, 0], 5, gold);
    },
    farm(k) {
        k.plate([[-21, 0], [21, 0], [21, 29], [0, 47], [-21, 29]], -16, 16, red);
        for (const x of sides) {
            k.at({ x: x * 12, y: 38, roll: -x * 0.71 }, () => k.box(-17, -2, -20, 17, 2, 20, ink));
            k.box(x * 19 - 1, 0, 16, x * 19 + 1, 29, 17, paper);
            k.rod([-9 * x, 2, 18], [x * 9, 22, 18], 1.6, paper);
        }
        k.box(-11, 0, 16, 11, 24, 17, walnut);
        k.box(-6, 28, 16, 6, 39, 17, gold);
        k.box(-1, 28, 17, 1, 39, 18, walnut);
        k.box(10, 34, -12, 17, 50, -5, iron);
        k.box(9, 49, -13, 18, 52, -4, paper);
    },
    well(k) {
        k.lathe([[0, 22], [19, 22], [20, 25], [24, 25], [24, 18], [14, 18]], 0x9ca9a2, { n: 10, end: blue });
        for (const x of sides) k.box(21 * x - 2, 19, -3, 21 * x + 2, 51, 3, wood);
        k.rod([-28, 44, 0], [28, 44, 0], 3, walnut);
        k.rod([-6, 44, 0], [6, 44, 0], 5, gold);
        k.rod([0, 44, 4], [0, 30, 4], 1, brass);
        k.lathe([[18, 6], [30, 9], [31, 9]], brass, { z: 4, end: ink });
        for (const x of sides) k.at({ x: x * 13, y: 54, roll: -x * 0.35 }, () => k.box(-15, -1.5, -14, 15, 1.5, 14, jade));
    },
    queue(k) {
        k.lathe([[0, 20], [4, 20], [6, 7], [25, 7]], iron);
        k.box(-20, 18, -12, 20, 50, 12, red, { bevel: 5 });
        k.box(-15, 29, 12, 15, 35, 14, ink);
        k.at({ z: 13, y: 32, pitch: -0.45 }, () => {
            k.box(-10, -23, 0, 10, 0, 1, paper);
            k.box(-1, -18, 1, 2, -5, 1.3, ink);
            k.box(-4, -9, 1, -1, -6, 1.3, ink);
            k.box(-5, -19, 1, 6, -16, 1.3, ink);
        });
        k.lathe([[49, 8], [53, 8], [55, 6]], gold, { end: true });
    },
    crowd(k) {
        for (let i = 1; i <= 5; i++) k.at({ yaw: i * Math.PI / 3 }, () => {
            const h = [0, 20, 28, 34, 24, 18][i];
            k.lathe([[0, 7], [h - 3, 6], [h, 3]], [0, blue, gold, red, jade, paper][i], { z: 17 });
            k.rock([0, h + 6, 17], 7, 0xffc48d, i, { jag: 0 });
            k.lathe([[h + 8, 7], [h + 13, 5]], ink, { z: 17, end: true });
        });
        k.lathe([[0, 8], [2, 8]], brass, { z: 16, end: gold });
    },
    guns(k) {
        for (const x of sides) {
            k.at({ z: x * 8, roll: x * 0.56 }, () => {
                k.lathe([[-3, 8], [28, 8], [45, 6], [45, 8, gold], [51, 8], [51, 5]], iron, { end: ink });
                k.lathe([[26, 9], [30, 9]], gold);
            });
            k.rod([0, 12, x * 13], [0, 12, x * 19], 12, walnut, { n: 10 });
            k.rod([0, 12, x * 19], [0, 12, x * 21], 5, gold);
        }
    },
    swarm(k) {
        k.lathe([[0, 13], [4, 13], [6, 2], [25, 2]], brass);
        k.box(-11, 21, -10, 11, 36, 10, gold, { bevel: 3 });
        k.rod([0, 28, 9], [0, 28, 13], 6, ink);
        k.rod([0, 28, 13], [0, 28, 14], 3, aqua);
        for (const x of sides) for (const z of sides) {
            k.rod([0, 26, 0], [x * 19, 36, z * 14], 2.5, iron);
            k.lathe([[33, 4], [40, 4], [43, 2]], red, { x: x * 19, z: z * 14, end: true });
            k.at({ x: x * 19, z: z * 14, yaw: x * z * 0.7 }, () => k.box(-12, 40, -2, 12, 41, 2, ink));
        }
    },
    closing(k) {
        k.lathe([[0, 24], [5, 24], [8, 20]], ink, { end: true, n: 12 });
        k.lathe([[8, 22], [12, 24, brass], [15, 22, gold], [26, 19], [33, 12], [35, 4, iron], [42, 4]], gold, { n: 12 });
        k.lathe([[41, 8], [45, 9], [48, 6]], red, { end: true });
    },
    surveyor(k, setting) {
        for (const x of sides) for (const z of sides) {
            k.rod([x * 20, 2, z * 15], [x * 11, 24, z * 7], 3, iron);
            k.box(x * 20 - 5, 0, z * 15 - 5, x * 20 + 5, 5, z * 15 + 5, ink);
        }
        k.box(-21, 19, -14, 21, 47, 14, gold, { bevel: 5 });
        k.rod([0, 33, 11], [0, 33, 19], 13, ink, { n: 10 });
        k.rod([0, 33, 19], [0, 33, 21], 9, setting % 2 ? 0xfff8a6 : iron, { n: 10 });
        k.rod([13, 45, -8], [17, 60, -8], 1, ink);
        k.rock([17, 60, -8], 3.2, red, 1);
    },
    pond(k) {
        k.lathe([[0, 18], [3, 21], [7, 21], [8, 18]], blue, { end: aqua, n: 12 });
        for (const x of sides) for (const z of sides) k.chain([[x * 15, 5, z * 12], [x * 15, 40, z * 12], [x * 10, 47, z * 8]], 1.3, aqua);
        k.at({ yaw: 0.48, roll: -0.28, y: 22 }, () => {
            k.box(-11, -12, -11, 11, 12, 11, 0x67cbe4, { top: 0xdeffff, bevel: 2 });
            k.box(4, -2, 11, 7, 8, 11.4, 0xdfffff);
        });
        k.lathe([[45, 16], [49, 17], [52, 16]], gold, { end: true, n: 12 });
    },
    scales(k) {
        k.lathe([[0, 14], [4, 14], [8, 3], [50, 3], [54, 1]], brass, { end: true });
        k.box(-22, 43, -2, 22, 47, 2, gold);
        for (const x of sides) {
            for (const z of sides) k.rod([x * 19, 46, 0], [x * 19, 17, z * 10], 0.8, brass);
            k.lathe([[14, 5], [18, 12]], gold, { x: x * 19, end: true });
        }
        k.rock([-20, 23, 0], [9, 6, 6], paper, 4, { jag: 0 });
        k.rod([-15, 23, 0], [-14, 33, 0], 2.6, paper);
        k.rock([-14, 33, 0], 4, paper, 3);
        k.rod([-12, 33, 0], [-7, 32, 0], 2, gold, { tip: 1 });
        k.lathe([[18, 7], [28, 4], [29, 6], [32, 6]], iron, { x: 19, end: gold });
    },
    sizes(k) {
        k.lathe([[0, 15], [3, 15], [6, 5], [12, 5], [15, 24], [17, 25]], paper, { n: 12, end: true });
        k.lathe([[17, 18], [24, 18, red], [27, 18, gold], [34, 18, paper], [39, 19], [41, 16]], gold, { n: 12, end: paper });
        for (const x of sides) k.rock([x * 6, 45, 2], 6, red, 1, { jag: 0 });
        k.rod([-6, 48, 1], [1, 55, 1], 1, jade);
        k.rod([6, 48, 1], [1, 55, 1], 1, jade);
    },
    shade(k, setting) {
        k.lathe([[0, 20], [3, 20], [5, 16]], jade, { end: true });
        k.chain([[-6, 4, 0], [-21, 28, 0], [1, 55, 0], [8, 52, 0]], 2.8, gold);
        k.rod([-21, 28, -5], [-21, 28, 5], 5, jade);
        k.at({ x: 8, y: 52, roll: 0.45 }, () => {
            k.lathe([[-17, 15], [-5, 9], [0, 6]], red, { start: paper, end: true });
            k.rock([0, -17, 0], 7, setting % 2 ? 0xfff8a6 : iron, 1, { jag: 0 });
        });
    },
    heads(k) {
        for (const x of [-1, 0, 1]) k.at({ x: 19 * x, z: x ? 5 : -6, yaw: -x * 0.4 }, () => {
            const h = x ? 12 + x * 3 : 26;
            k.box(-8, 0, -9, 8, h, 9, iron);
            k.box(-9, h, -10, 9, h + 28, 10, 0x94a093, { bevel: 3 });
            k.box(-8, h + 14, 10, 8, h + 18, 11, ink);
            k.box(-10, h + 17, 8, 10, h + 23, 14, 0x697f75);
            k.box(-3, h + 8, 10, 3, h + 18, 15, 0xc3c7ad);
            k.box(-5, h + 5, 10, 5, h + 6, 11, ink);
            if (!x) k.box(-8, h + 27, -8, 8, h + 30, 8, gold);
        });
    },
    years(k, setting) {
        k.lathe([[0, 16], [11, 21], [13, 22]], jade, { squash: [1, 0.68], end: walnut });
        k.rod([0, 7, 11], [0, 7, 16], 3, gold);
        const age = Math.abs(setting) % 3;
        k.at({ y: 12, scale: [0.46, 0.8, 1][age] }, () => {
            k.chain([[0, 0, 0], [-8, 16, 0], [5, 30, 0], [0, 44, -3]], 4 + age, walnut, { tip: 2 });
            for (const [x, y, z] of [[-18, 25, 2], [17, 36, 0], [-4, 45, -3]]) {
                k.rod([0, y - 10, 0], [x, y, z], 2.5, wood);
                k.rock([x, y, z], [15, 9, 12], [0x9aca55, 0x5ca36b, 0xe87539][age], y, { detail: 1, jag: 0.13 });
            }
        });
    },
    twin(k) {
        for (const x of sides) {
            k.lathe([[0, 12], [4, 12], [6, 10]], jade, { x: 14 * x, end: true });
            k.rod([x * 14, 5, 0], [x * 14, 36, 0], 3, wood);
            k.lathe([[16, 15], [31, 8], [31, 12], [44, 5], [44, 8], [57, 0.5]], x < 0 ? 0x6bb472 : 0x469ba3, { x: x * 14, start: true, end: true });
        }
    },
    garden(k) {
        for (const x of sides) k.rod([x * 9, 9, -11], [x * 9, 9, 10], 9, ink, { n: 10 });
        k.box(-13, 11, -9, 13, 27, 9, jade, { bevel: 2 });
        k.box(-17, 27, -11, 17, 47, 11, gold, { bevel: 4 });
        k.box(-13, 31, 11, 13, 43, 13, ink, { bevel: 0.8 });
        for (const x of sides) k.box(6 * x - 2, 34, 13, 6 * x + 2, 40, 14, aqua);
        k.rod([0, 47, 0], [3, 57, 0], 1.5, jade);
        k.rock([6, 56, 0], [7, 3, 4], 0x93c253, 2);
        k.lathe([[8, 8], [21, 8]], blue, { x: 13, z: 15, end: ink });
        k.rod([18, 12, 15], [28, 22, 15], 2.5, blue, { tip: 4 });
    },
    numbers(k, setting) {
        k.rod([14, 30, -6], [25, 61, -6], 1, iron);
        k.rock([25, 61, -6], 2.5, red, 2);
        k.chain([[-14, 36, 0], [-14, 46, 0], [14, 46, 0], [14, 36, 0]], 2, walnut);
        k.box(-27, 0, -12, 27, 37, 12, 0xb64730, { bevel: 4 });
        k.box(-24, 4, 12, 24, 33, 13, paper);
        k.rod([-10, 18, 13], [-10, 18, 14], 11, ink, { n: 12 });
        for (let i = -2; i <= 2; i++) k.box(-18, 17 + 3 * i, 14, -2, 18 + 3 * i, 15, brass);
        k.box(4, 19, 13, 21, 29, 14, jade);
        const x = 6 + 3 * (Math.abs(setting) % 5);
        k.box(x, 20, 14, x + 1, 28, 15, gold);
        for (const x of [8, 18]) k.rod([x, 12, 13], [x, 12, 17], 4, gold);
    },
    echo(k) {
        k.lathe([[0, 19], [5, 19], [7, 14]], brass, { end: true });
        for (const x of sides) k.rod([x * 21, 0, 0], [x * 21, 36, 0], 2.5, gold);
        k.rod([0, 35, -4], [0, 35, 4], 23, gold, { n: 16 });
        k.rod([0, 35, 4], [0, 35, 5], 19, blue, { n: 16 });
        for (const x of sides) k.at({ x: x * 5, y: 35, roll: -0.5 }, () => k.box(-2, -13, 5, 2, 13, 5.4, aqua));
    },
    lost(k) {
        k.box(-24, 0, -8, 24, 31, 8, 0x8a5a36, { bevel: 3 });
        for (const x of sides) k.box(x * 15 - 2, -0.2, -8.6, x * 15 + 2, 31.4, 8.6, 0x5c3a22);
        for (const x of sides) k.box(x * 6 - 1, 31, -1, x * 6 + 1, 36, 1, 0x5c3a22);
        k.box(-7, 35, -1, 7, 37, 1, 0x5c3a22);
        k.box(-8, 9, 8, 9, 21, 9, paper);
        for (const y of [17, 14, 11]) k.box(-5, y, 9, y > 12 ? 6 : 2, y + 1, 9.3, ink);
        k.rod([24, 1, 10], [-20, 5, 15], 2.4, ink);
        k.rod([-20, 5, 15], [-27, 6, 16], 1, gold);
    },
    crows(k) {
        k.lathe([[0, 20], [6, 15], [9, 4]], 0x7a5a3c, { n: 11, end: true });
        k.rod([0, 4, 0], [0, 34, 0], 2, wood);
        k.rod([-24, 36, 0], [24, 36, 0], 1.6, wood);
        k.box(-8, 19, -5, 8, 39, 5, 0x3f5f7f, { bevel: 2 });
        for (const x of sides) {
            k.rod([x * 7, 36, 0], [x * 19, 35, 0], 3.4, 0x3f5f7f);
            for (const y of [32, 35, 38]) k.rod([x * 19, 35, 0], [x * 26, y, y % 2 ? 2 : -2], 0.7, gold, { n: 4 });
            k.rod([x * 2.6, 46, 5.6], [x * 2.6, 46, 6.8], 1.3, ink, { n: 8 });
        }
        k.lathe([[39, 4], [42, 6.5], [48, 6.5], [51, 4]], 0xd9c08a, { n: 9, end: true });
        k.lathe([[50, 12], [51.4, 12], [52, 6.5], [58, 4]], 0x4f4032, { n: 9, start: true, end: true });
    },
    seek(k) {
        k.box(-27, 0, -20, 27, 3, 20, 0x8a6a48, { bevel: 1 });
        const shoe = (x, z, color, s) => { for (const q of sides) k.at({ x: x + q * 2.6 * s, y: 3, z, scale: s }, () => { k.box(-1.9, 0, -4, 1.9, 2, 4.6, 0x33353a, { bevel: 0.5 }); k.box(-1.7, 1.6, -4, 1.7, 6, -0.4, color, { bevel: 0.8 }); k.box(-1.7, 1.6, -1, 1.7, 4, 4.2, color, { bevel: 0.8 }); }); };
        [red, blue, gold, jade, paper, 0x8a5a7c].forEach((c, i) => shoe(-17 + (i % 3) * 17, i < 3 ? -12 : -1, c, 1));
        shoe(0, 11, 0x6b4a34, 1.55);
        k.rod([-25, 3, -18], [-25, 40, -18], 1.4, wood); k.rod([25, 3, -18], [25, 40, -18], 1.4, wood); k.box(-26, 33, -19, 26, 42, -17, paper, { bevel: 0.6 });
        for (let i = 0; i < 7; i++) k.box(-20 + i * 6.4, 35, -17, -18.6 + i * 6.4, 40, -16.4, i === 6 ? red : ink);
    },
    rings(k) {
        k.lathe([[0, 16], [3, 16], [5, 5]], iron, { n: 14, end: true });
        k.rod([0, 4, -4], [0, 26, -4], 1.2, iron);
        for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, b = (i + 1) / 20 * Math.PI * 2; k.rod([Math.cos(a) * 20, 38 + Math.sin(a) * 20, -4], [Math.cos(b) * 20, 38 + Math.sin(b) * 20, -4], 1.7, gold, { n: 6 }); }
        k.box(-6, 35, -8, 6, 40, 8, paper, { bevel: 1.4 }); k.box(-3, 36.5, 8, 3, 39, 9, ink);
        for (const x of sides) for (const z of sides) { k.rod([x * 4, 39, z * 5], [x * 11, 41, z * 9], 0.9, iron, { n: 5 }); k.lathe([[42, 5.5], [42.6, 5.5]], aqua, { n: 12, x: x * 11, z: z * 9, start: true, end: true }); }
        k.box(-5, 27, -4, 5, 34, 4, 0xc9a06a, { bevel: 0.6 }); k.box(-1, 26.8, -4.2, 1, 34.2, 4.2, red);
    },
    lantern(k, setting) {
        for (let i = 0; i < 4; i++) k.box(-22 + i * 7, i * 5, -10, 24, 5 + i * 5, 10, i % 2 ? 0xc79a5e : 0xb0834a, { bevel: 0.7 });
        k.box(4, 20, -7, 20, 24, 7, 0x9ca9a2, { bevel: 1 });
        k.lathe([[24, 7], [26, 7], [27, 5]], ink, { n: 8, x: 12, end: true });
        for (const x of sides) for (const z of sides) k.rod([12 + x * 4, 26, z * 4], [12 + x * 4, 41, z * 4], 0.7, ink, { n: 4 });
        k.lathe([[41, 8], [46, 3.5], [48, 1]], ink, { n: 8, x: 12, start: true, end: true });
        if (setting % 2) k.on('glow', () => k.lathe([[27, 3.6], [40, 3.6]], 0xffd98a, { n: 10, x: 12, end: true })); else k.lathe([[27, 3.6], [40, 3.6]], 0x7d8a90, { n: 10, x: 12, end: true });
        k.rod([-24, 20, -16], [-24, 50, -16], 0.8, iron); k.on('glow', () => k.lathe([[50, 1], [52, 2.4], [54, 1]], 0xffc46a, { n: 8, x: -24, z: -16, end: true }));
    },
    sheep(k) {
        k.box(-20, 0, -11, 20, 3, 11, 0x6f9a45, { bevel: 1 });
        for (const x of sides) k.rod([x * 4, 3, 0], [x * 3.4, 15, 0], 1.7, ink, { n: 6 });
        k.lathe([[13, 5], [17, 10], [28, 11], [36, 8], [39, 4]], 0xf1ead9, { n: 9, start: true, end: true, wobble: 0.08, seed: 5 });
        k.box(-3.4, 38, -3, 3.4, 47, 4, ink, { bevel: 1.2 }); k.box(-4.6, 45, -4, 4.6, 49, 3, 0xf1ead9, { bevel: 1.2 }); for (const x of sides) k.box(x * 1.6 - 0.7, 42, 3.8, x * 1.6 + 0.7, 43.4, 4.6, paper);
        for (const y of [18, 23, 28]) k.rod([0, y, 10], [0, y, 11.8], 1.4, red, { n: 8 });
        k.rod([9, 31, 0], [15, 22, 5], 1.7, ink, { n: 6 }); k.box(11, 10, 3, 19, 22, 7, 0xf1ead9, { bevel: 1.6 }); k.rod([-9, 31, 0], [-14, 20, 2], 1.7, ink, { n: 6 });
    },
    egg(k) {
        for (let i = 0; i < 34; i++) { const a = i * 0.77, b = a + 0.8, q = 17 + (i % 4) * 1.4, y = 2 + (i % 5) * 2; k.rod([Math.cos(a) * q, y, Math.sin(a) * q], [Math.cos(b) * q, y + 2, Math.sin(b) * q], 1.1, i % 3 ? 0xc9a45c : 0x9a7a44, { n: 4 }); }
        k.lathe([[0, 14], [2, 15]], 0x9a7a44, { n: 14, end: true }); k.lathe([[2, 5], [8, 13], [17, 15.5], [28, 12.5], [36, 6.5], [39, 2]], 0xf2d9a6, { n: 16, start: true, end: true });
        k.chain([[-6, 26, 13.4], [-2, 22, 15], [1, 25, 14.4], [5, 21, 14.9]], 0.5, ink);
    },
    soup(k, setting) {
        k.lathe([[0, 9], [2, 10], [4, 6], [12, 18], [19, 21], [20, 19.5], [16, 16]], 0x5aa0b8, { n: 18, start: true }); k.lathe([[16.6, 18.6], [17, 18.6]], 0xc98f4a, { n: 18, end: true });
        for (const [x, z, c] of [[-6, 4, 0xe07a34], [5, -5, 0xe07a34], [1, 8, 0xb0566a]]) k.lathe([[16.6, 2.6], [18, 2.6]], c, { n: 9, x, z, end: true });
        k.rod([4, 17, 2], [22, 42, -8], 1.3, wood); k.lathe([[41, 1.4], [44, 2.2], [46, 1]], wood, { n: 7, x: 22.6, z: -8.4, end: true });
        if (setting % 2) k.on('glow', () => { for (const x of [-7, 0, 6]) k.chain([[x, 22, 0], [x + 2.5, 28, 1], [x - 1.5, 34, 0], [x + 1.5, 40, -1]], 0.6, 0xfff3d6); });
    },
    letters(k) {
        k.lathe([[0, 13], [3, 12], [4, 3]], 0x6f9a45, { n: 11, end: true }); k.rod([0, 3, 0], [0, 30, 0], 2, wood);
        k.box(-9, 29, -14, 9, 40, 14, blue, { bevel: 2 }); k.box(-7, 39, -14, 7, 44, 14, blue, { bevel: 3 }); k.box(-5.5, 36, 13.6, 5.5, 37.6, 14.6, ink);
        k.box(-5, 31, 13.6, 5, 34.4, 14.5, paper); for (let i = 0; i < 4; i++) k.box(-3.6 + i * 2, 32.2, 14.4, -2.4 + i * 2, 33.2, 14.8, ink);
        k.box(9, 38, 2, 10.4, 49, 4, red); k.box(9, 45, 2, 10.4, 49, 9, red); k.box(-4, 37, 12, 4, 38, 21, 0xf4ecd8);
    },
    goat(k) {
        for (const [x, y, z] of [[-11, 0, 0], [11, 0, 0], [-6, 12, 0], [7, 12, 1], [0, 24, 0]]) { k.box(x - 10, y, z - 9, x + 10, y + 11.6, z + 9, 0xe3bd5c, { bevel: 1.4 }); for (const s of [-5, 5]) k.box(x + s - 0.7, y - 0.1, z - 9.3, x + s + 0.7, y + 11.8, z + 9.3, 0x9a5a3a); }
        const C = 0xe9e2d4; k.box(-8, 43, -4, 7, 51, 4, C, { bevel: 2.5 }); for (const x of [-6, 5]) for (const z of [-2.6, 2.6]) k.rod([x, 44, z], [x, 35.8, z], 1.1, C, { n: 6 });
        k.rod([6, 49, 0], [10, 55, 0], 2.4, C, { n: 7 }); k.box(7.5, 53, -2.6, 15, 58, 2.6, C, { bevel: 1.4 }); k.rod([13, 53.5, 0], [12.6, 49.5, 0], 0.9, 0xbab5aa, { n: 5, tip: 0.2 }); for (const z of [-1.4, 1.4]) k.chain([[9.4, 58, z], [7.6, 62, z * 1.4], [4.4, 63.5, z * 1.8]], 0.8, walnut, { n: 5, tip: 0.2 }); k.box(6.2, 49.4, -2.9, 8.6, 51, 2.9, red, { bevel: 0.4 });
    },
    bees(k) {
        for (const x of [-10, 10]) for (const z of [-8, 8]) k.box(x - 1.2, 0, z - 1.2, x + 1.2, 13, z + 1.2, walnut); k.box(-15, 13, -12, 15, 38, 12, 0xf4e3b4, { bevel: 1 }); k.box(-18, 38, -15, 18, 42, 15, 0xc2603c, { bevel: 1 }); k.box(-9, 42, -8, 9, 47, 8, 0xc2603c, { bevel: 1 });
        k.box(-7, 16, 12, 7, 18.6, 12.8, ink); k.box(-10, 13.6, 12, 10, 14.8, 18, walnut); for (const s of sides) k.box(s * 8 - 3.4, 25, 12, s * 8 + 3.4, 33, 12.7, aqua);
        k.box(-5.5, 20, 12, 5.5, 23.4, 12.9, paper); for (const [x, y, z] of [[-19, 30, 13], [18, 22, 14], [4, 50, 11], [-11, 48, 9], [22, 40, 4]]) { k.lump([x, y, z], 1.7, 1.3, 0xf2b01e, x + 60, { sides: 7 }); k.box(x - 0.5, y - 1, z - 1.5, x + 0.5, y + 1.1, z + 1.5, ink); }
    },
    fog(k) {
        k.lathe([[0, 19], [3, 18], [5, 15]], 0xdfe6ea, { n: 20, end: true }); for (const [x, z, s] of [[-12, 6, 6], [11, 8, 7], [2, 13, 5], [-4, -11, 7], [13, -7, 5]]) k.lump([x, 6, z], s, s * 0.6, 0xeef2f4, x + 50, { sides: 9 });
        k.lathe([[18, 13], [20, 12], [31, 8.6], [40, 6.6], [43, 2.6]], gold, { n: 18, start: 0x5a4018, end: true }); k.lathe([[18, 13.4], [20.4, 13.4]], 0x6d6a74, { n: 18, start: true, end: true }); k.lathe([[13.5, 0.8], [15, 2.8], [18, 1.6]], ink, { n: 9, start: true, end: true });
        k.chain(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI * 2; return [Math.sin(a) * 8, 52 - Math.cos(a) * 8, 0]; }), 1.2, red, { n: 6 });
    },
    fish(k) {
        k.box(-15, 0, -9, 15, 5, 9, 0x4a525c, { bevel: 1.4 }); k.box(-9, 5, -6, 9, 17, 6, 0x3a4048, { bevel: 1 }); k.box(-16, 17, -8.5, 18, 28, 8.5, 0x4a525c, { bevel: 1.4 }); k.rod([-15, 23.5, 0], [-32, 25.5, 0], 5, 0x4a525c, { n: 9, tip: 0.8 });
        k.rod([12, 20, 8.6], [15, 13, 10], 0.4, paper, { n: 4 }); k.box(10, 6, 9.6, 20, 13, 10.4, paper, { bevel: 0.6 }); k.box(12, 9, 10.3, 18, 10.4, 10.7, ink);
        k.box(-4, 28, -3.6, 5, 37, 3.6, paper, { bevel: 2.4 }); k.box(2, 35, -2.4, 7, 43, 2.4, paper, { bevel: 1.6 }); k.box(7, 38.4, -0.9, 12, 40, 0.9, gold, { bevel: 0.3 }); for (const z of [-2.5, 2.5]) { k.box(4.6, 39.6, z - 0.2, 5.8, 41, z + 0.2, ink); k.box(-8, 30, z * 1.4 - 0.6, 3, 35, z * 1.4 + 0.6, 0x9aa4ad, { bevel: 0.6 }); } k.lathe([[42.6, 3.2], [45, 4], [45.6, 0.6]], blue, { n: 12, x: 4.4, end: true });
    },
    obliged(k) {
        k.box(-15, 0, -13, 15, 5, 13, walnut, { bevel: 1.4 }); k.box(-11, 5, -9, 11, 13, 9, paper, { bevel: 1 }); k.box(-8, 7, 9, 8, 11, 9.6, gold);
        for (const x of [-2.6, 2.6]) k.box(x - 2, 13, -2, x + 2, 22, 2, brass, { bevel: 0.4 });
        k.box(-6, 22, -3.2, 6, 33, 3.2, gold, { bevel: 0.7 }); k.box(-4.4, 33.4, -4.2, 4.4, 42, 4.4, gold, { bevel: 0.9 });
        k.rod([-6, 31, 0], [-11, 40, 1], 1.5, gold); k.rod([-11, 36, 1], [-12, 50, 1], 0.6, brass); k.lathe([[49, 1.2], [50, 3.6], [53, 4.4], [52.8, 3.8], [50.6, 2.6]], paper, { n: 12, x: -12, z: 1, start: true, end: true });
        k.rod([6, 31, 0], [12, 35, 1], 1.5, gold); k.rod([12.5, 30, 1], [12.5, 41, 1], 0.5, brass); k.lathe([[40.6, 0.6], [41.4, 5], [45, 9.6], [44.8, 9], [41.8, 4.4]], blue, { n: 8, x: 12.5, z: 1, start: true, end: aqua });
    },
    rest(k) {
        k.lathe([[0, 21], [3, 21], [4, 19]], walnut, { n: 24, end: true }); k.lathe([[4, 13], [6, 14], [13, 13], [19, 8.5], [22, 2.4]], gold, { n: 22, end: true }); k.lathe([[22, 1.6], [24.6, 1.6], [25.4, 0.6]], ink, { n: 10, end: true });
        k.box(-9, 4, 13.4, 9, 11.4, 14.6, paper, { bevel: 0.3 }); k.box(-4, 9, 14.6, 4, 10.6, 15.2, ink, { bevel: 0 }); k.quad([2.2, 9.6, 15.2], [4, 9.6, 15.2], [0.2, 4.8, 15.2], [-1.6, 4.8, 15.2], ink);
        const F = 0xfaf6ea, ring = (y, r, w) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, q = r * (1 + (i % 2 ? w : -w)); return [Math.cos(a) * q - 13, y, Math.sin(a) * q - 4]; });   // and who rings it
        k.loft([ring(4, 6.4, 0.14), ring(16, 5.2, 0.08), ring(28, 4.6, 0.02), ring(34, 3.4, 0), ring(37, 0.8, 0)], F, { end: true }); for (const x of [-15.6, -12.2]) k.box(x, 27, 0.2, x + 1.8, 30, 1, ink, { bevel: 0 });
    },
    fair(k) {   // she herself, in her bonnet, on a cushion, with the blue rosette
        k.box(-20, 0, -15, 20, 5, 15, 0x9c4a5c, { bevel: 2.2 }); k.at({ y: 5, scale: 26 }, () => marrow(k, true)); k.at({ x: 15, y: 13, z: 13, scale: 26 }, () => rosette(k, 0, 0, 0, 0x4f86b4, 1.5));
    },
    intake(k) {   // three rolls of ribbon, one on the other, and an end of each hanging down
        const cols = [0x5b8fb8, 0x6fa06a, 0x8f9296], wide = [15, 14, 9.5]; k.box(-22, 0, -14, 22, 3, 14, walnut, { bevel: 1.4 }); k.lathe([[3, 17], [4.4, 17]], brass, { n: 26, end: true }); k.lathe([[4.4, 2.2], [40, 2.2], [42, 3.4], [44.5, 1]], brass, { n: 12, end: true });
        cols.forEach((q, i) => { const y = 5 + i * 11; k.lathe([[y, wide[i]], [y + 8.6, wide[i]]], q, { n: 28, start: true, end: shade(q, 0.8) }); k.lathe([[y + 8.7, 16.4], [y + 9.9, 16.4]], walnut, { n: 28, start: true, end: true });
            const x = -9 + i * 9, z = Math.sqrt(wide[i] ** 2 - x * x * 0.36), w = 3.4; for (const [a, b, c, d] of [[y + 4, y - 1 - i * 4, z + 0.4, 15], [y - 1 - i * 4, 0.6, 15, 17 + i]]) { k.quad([x - w, b, d], [x + w, b, d], [x + w, a, c], [x - w, a, c], shade(q, 1.06)); k.quad([x + w, b, d - 0.2], [x - w, b, d - 0.2], [x - w, a, c - 0.2], [x + w, a, c - 0.2], shade(q, 0.9)); } });
    },
    hood(k) {   // a bowl of brown clay with a spoon in it, on a folded duster that has been a coat
        k.box(-23, 0, -17, 23, 3, 17, walnut, { bevel: 1.4 }); k.at({ y: 3, yaw: 0.25 }, () => { k.box(-19, 0, -14, 19, 2.4, 14, 0x868b90, { bevel: 1 }); k.box(-18.4, 2.4, -13.6, 8, 4.4, 13.6, 0x7b8085, { bevel: 1 }); k.lathe([[4.4, 1.6], [5.4, 1.6]], 0x54595e, { n: 10, x: 2, z: 11, end: true }); });
        k.lathe([[7, 8], [9, 8.6], [16, 15], [24, 18.6], [25.4, 17.8], [18, 13.4], [12, 7]], 0xa8714a, { n: 24, start: true, end: 0x8d5a38 }); k.lathe([[20, 17.1], [22, 18]], 0xe8d3a8, { n: 24 });
        k.rod([-3, 13.5, 2], [21, 35, -8], 1.1, 0xc9a06a, { n: 7 }); k.lump([-4, 13, 2], 4, 1.8, 0xc9a06a, 3, { sides: 8 });
    },
    stores(k) {   // a door with its key in it, a little open; behind it the end of a made bed
        k.box(-22, 0, -14, 22, 3, 14, walnut, { bevel: 1.4 }); for (const x of sides) k.box(x * 15 - 2, 3, -4, x * 15 + 2, 47, 2, iron, { bevel: 0.8 }); k.box(-17, 45, -4, 17, 50, 2, iron, { bevel: 0.8 });
        k.box(-13, 3, -13, 13, 8, -5, paper, { bevel: 1.4 }); k.box(-13, 8, -13, 13, 11, -8, 0x8f9296, { bevel: 1.2 }); k.box(-10, 8, -7.6, 4, 11, -5, 0xffffff, { bevel: 1.2 });
        k.at({ x: -13, z: 0, yaw: -0.62 }, () => { k.box(0, 3, -1.2, 25.6, 45, 1.2, wood, { bevel: 0.8 }); for (const y of [10, 36]) k.box(0, y, 1.2, 25.6, y + 3, 2, walnut); k.lathe([[0, 2.2], [1, 2.2]], brass, { n: 12, x: 21, z: 2, y: 24 }); k.rod([21, 24, 1], [21, 24, 6], 0.8, gold); k.box(19.4, 21, 5.4, 22.6, 27, 6.4, gold, { bevel: 0.8 }); });
    },
    release(k) {   // on its stand, tipped towards one, so that the door is seen
        k.box(-24, 0, -12, 24, 4, 12, walnut, { bevel: 1.6 }); for (const x of [-13, 13]) k.box(x - 1.6, 4, -6, x + 1.6, 13, 6, brass, { bevel: 0.5 });
        k.at({ y: 19, pitch: 0.95 }, () => {
            const hull = (y, w, l) => [[-l, 0], [-l * 0.7, -w], [l * 0.55, -w], [l * 0.92, -w * 0.5], [l, 0], [l * 0.92, w * 0.5], [l * 0.55, w], [-l * 0.7, w]].map(([x, z]) => [x, y, z]);
            k.loft([hull(-4, 6, 19), hull(2, 9.6, 23), hull(8, 11, 25)], paper, { start: true }); k.loft([hull(8, 11, 25), hull(9, 11.6, 25.8), hull(9, 9.8, 23.6)], blue); k.loft([hull(9, 9.8, 23.6), hull(0, 7.6, 20)], paper); k.fan([0, 0.1, 0], hull(0.1, 7.6, 20), walnut);
            k.box(-7, 0.2, -5, 7, 1, 5, ink, { bevel: 0.2 }); for (const [x, r] of [[-3, 0.35], [3, -0.3]]) k.at({ x, y: 1.1, yaw: r }, () => { k.box(-1.5, 0, -7, 1.5, 0.9, 7, gold, { bevel: 0.2 }); for (let i = 0; i < 5; i++) k.box(-0.4, 0.9, -5.8 + i * 2.7, 0.4, 1.3, -5 + i * 2.7, ink, { bevel: 0 }); });
        });
    },
    going(k) {
        k.box(-26, 0, -13, 26, 4, 13, walnut, { bevel: 2 });
        for (const x of [-21, 21]) { k.box(x - 1.6, 4, -3, x + 1.6, 46, 0, walnut, { bevel: 0.6 }); k.lathe([[46, 2], [48, 2.8], [50, 0.4]], gold, { n: 10, x, z: -1.5, end: true }); }
        k.box(-23, 22, -0.5, 23, 41, 2, red, { bevel: 1.2 });
        const y0 = 26.5, y1 = 36.5, t = 1.9, bar = (a, b, c, d) => k.box(a, b, 2, c, d, 2.8, paper, { bevel: 0 });   // GONE
        bar(-19, y0, -19 + t, y1); bar(-19, y1 - t, -11.5, y1); bar(-19, y0, -11.5, y0 + t); bar(-13.4, y0, -11.5, y0 + 5); bar(-15.4, y0 + 3.6, -11.5, y0 + 5);
        bar(-9, y0, -9 + t, y1); bar(-3.4, y0, -1.5, y1); bar(-9, y1 - t, -1.5, y1); bar(-9, y0, -1.5, y0 + t);
        bar(1, y0, 1 + t, y1); bar(6.6, y0, 8.5, y1); k.quad([1, y1, 2.8], [1, y1 - 2.6, 2.8], [8.5, y0, 2.8], [8.5, y0 + 2.6, 2.8], paper);
        bar(11, y0, 11 + t, y1); for (const y of [y0, y0 + 4.1, y1 - t]) bar(11, y, 18.5, y + t);
        k.lathe([[4, 7], [6, 7]], gold, { n: 16, x: 6, z: 6, end: true }); k.rod([1.5, 9, 6], [10.5, 9, 6], 2.6, walnut, { n: 10 }); k.rod([6, 9, 6], [-9, 6, 9], 0.9, walnut, { n: 7 });
        k.lathe([[4, 4], [5, 4]], 0xb0566a, { n: 16, x: -14, z: 7, end: true });
    },
    maybe(k) {
        k.box(-28, 0, -13, 28, 3, 13, blue, { bevel: 2 });
        for (const x of [-20, -6, 9, 21]) k.lump([x, 3, x % 2 ? 8 : -8], 6, 2, aqua, x + 40);
        const ring = (y, w, l) => [[-l, -w * 0.7], [l * 0.6, -w], [l * 1.1, 0], [l * 0.6, w], [-l, w * 0.7]].map(([x, z]) => [x, y, z]);
        k.loft([ring(3, 5, 20), ring(12, 7.5, 22), ring(13, 7.5, 22)], 0x27405a, { end: 0xb08a5e });
        k.box(-15, 13, -5, 10, 20, 5, paper, { bevel: 1 });
        k.box(-1, 20, -4, 9, 26, 4, paper, { bevel: 1 });
        k.rod([-8, 20, 0], [-8, 33, 0], 3, gold);
        k.rod([-8, 33, 0], [-8, 36, 0], 3.1, ink);
        k.on('glow', () => { for (let i = 0; i < 5; i++) for (const z of sides) k.box(-13 + i * 5, 15, z * 5.1 - 0.2, -10 + i * 5, 18, z * 5.1 + 0.2, 0xffd68a, { bevel: 0 }); });
    },
    door(k, setting) {
        k.box(-23, 0, -12, 23, 4, 12, iron);
        k.box(-19, 4, -4, 19, 59, 4, walnut);
        k.box(-15, 4, 4, 15, 55, 5, blue);
        k.box(-14, 4, 5, 14, 18, 5.5, jade);
        k.rod([5, 42, 5], [5, 42, 6], 6, paper, { n: 10 });
        k.at({ x: -15, z: 6, yaw: setting % 2 ? 0 : -0.81 }, () => {
            k.box(0, 4, 0, 30, 55, 3, jade);
            for (const y of [10, 34]) k.box(5, y, 3, 25, y + 15, 4, 0x205d50);
            k.rod([25, 28, 3], [25, 28, 7], 2.5, gold);
        });
    },
};

export const TROPHY_MODELS = Object.fromEntries(TROPHIES.map(t => [t.kind, (k, setting = 1) => {
    k.at({ scale: 0.01 }, () => {
        plinth(k, t.fight);
        k.at({ y: 46 }, () => sculptures[t.id](k, setting));
    });
}]));
