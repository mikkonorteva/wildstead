// Benches, built looking down -z as a body sits on one (its back at +z), the middle of its seat over the origin.
//   laneBench(k, seed)   the village's own, along the lane: slats on two shaped ends of dark-stained timber, arms to lean on
//   plankBench(k, seed)  one somebody knocked together of what they gathered: three planks on trestles, two across the back
import { rng, shade } from './kit.js';

const LANE = { long: 1.5, deep: 0.42, seat: 0.47, slat: 0x9a774f, frame: 0x4e3c2b };
const PLANK = { long: 1.5, seat: 0.45, wood: [0xa8865c, 0x9b7a52, 0xb08d62], leg: 0x7a5c3e };

// A board along x, its edges taken off: [x0, x1] long, its middle at (y, z), so high and so deep — turned back by lean.
function slat(k, x0, x1, y, z, high, deep, color, lean = 0) {
    const c = Math.min(high, deep) * 0.22;
    k.at({ y, z, pitch: lean }, () => k.prism([[-deep / 2 + c, -high / 2], [deep / 2 - c, -high / 2], [deep / 2, -high / 2 + c], [deep / 2, high / 2 - c], [deep / 2 - c, high / 2], [-deep / 2 + c, high / 2], [-deep / 2, high / 2 - c], [-deep / 2, -high / 2 + c]],
        [x0, 0, 0], [x1, 0, 0], color, { start: shade(color, 1.08), end: shade(color, 1.08) }));
}

export function laneBench(k, seed = 1) {
    const r = rng(seed), wood = () => shade(LANE.slat, 0.92 + 0.14 * r());
    // The ends: front leg, the bearer under the seat, the back leg running on up into the back's upright — one piece, in profile.
    const end = [[-0.215, 0], [-0.15, 0], [-0.125, 0.33], [0.1, 0.33], [0.13, 0], [0.205, 0], [0.178, 0.4], [0.238, 0.88], [0.186, 0.895], [0.13, 0.46], [-0.2, 0.435]];
    for (const x of [-0.645, 0.595]) {
        k.at({ x, yaw: Math.PI / 2 }, () => k.plate(end.map(([z, y]) => [-z, y]), 0, 0.05, LANE.frame, { side: shade(LANE.frame, 1.12) }));
        k.box(x - 0.005, 0.64, -0.235, x + 0.055, 0.675, 0.215, shade(LANE.frame, 1.05), { bevel: 0.01 });   // the arm
        k.rod([x + 0.025, 0.43, -0.195], [x + 0.025, 0.645, -0.2], 0.018, LANE.frame, { n: 6 });
    }
    for (let i = 0; i < 4; i++) slat(k, -0.75, 0.75, LANE.seat - 0.0175, -0.18 + i * 0.087, 0.035, 0.072, wood());
    const lean = Math.atan2(0.055, 0.43);
    for (let i = 0; i < 3; i++) { const y = 0.585 + i * 0.12; slat(k, -0.72, 0.72, y, 0.13 + (y - 0.46) * Math.tan(lean) - 0.018, 0.085, 0.03, wood(), lean); }
}

export function plankBench(k, seed = 7) {
    const r = rng(seed), wood = () => shade(PLANK.wood[Math.floor(r() * 3)], 0.94 + 0.1 * r());
    const lean = 0.1;
    for (const x of [-0.58, 0.58]) {
        k.at({ x }, () => {
            k.box(-0.032, 0, -0.2, 0.032, 0.405, -0.14, PLANK.leg, { bevel: 0.008 });                                            // the front leg
            k.at({ y: 0, z: 0.12, pitch: lean }, () => k.box(-0.032, 0, -0.032, 0.032, 0.87, 0.032, PLANK.leg, { bevel: 0.008 }));   // the back leg, on up as the back's post
            k.box(-0.035, 0.36, -0.225, 0.035, 0.405, 0.2, shade(PLANK.leg, 1.08), { bevel: 0.008 });                              // the bearer across
            k.box(-0.028, 0.1, -0.18, 0.028, 0.14, 0.17, PLANK.leg);                                                                // and one low down
        });
    }
    k.box(-0.58, 0.16, -0.025, 0.58, 0.215, 0.025, shade(PLANK.leg, 0.95), { bevel: 0.008 });   // the stretcher between the trestles
    for (let i = 0; i < 3; i++) slat(k, -0.75 + r() * 0.02, 0.75 - r() * 0.02, PLANK.seat - 0.0225, -0.16 + i * 0.137, 0.045, 0.127, wood());
    for (const y of [0.6, 0.77]) slat(k, -0.74, 0.74, y, 0.12 + y * Math.tan(lean) - 0.045, 0.11, 0.03, wood(), lean);
}
