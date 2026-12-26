// Benches along the lane: one on the verge at every third boundary between plots, its back to the fence, looking
// at the lane. Each is a seat for two — where one sits, and which way. (They are built as models/bench.js has them,
// all of them into one mesh.)
//   const benches = buildBenches(plots) → { group, seats: [{ at: [x, z], yaw, spots: [[x, z], [x, z]] }], near(x, z, within) → { seat, spot } | null }
import * as THREE from 'three';
import { kit } from './models/kit.js';
import { laneBench, plankBench } from './models/bench.js';
import { drawn } from './models/draw.js';

const BENCH = { out: 0.75 };

export function buildBenches(plots, places = [], groundAt = () => 0) {   // places: [{ at, look }] — others, each looking at a place (the island's: isle.js SEATS)
    const group = new THREE.Group(), seats = [], k = kit(['solid']);
    for (const plot of plots) {
        if (plot.id % 3 !== 1) continue;
        const [fa, fb, , ba] = plot.outline, deep = Math.hypot(ba[0] - fa[0], ba[1] - fa[1]), out = [(fa[0] - ba[0]) / deep, (fa[1] - ba[1]) / deep];   // out: from the plot to the lane
        const long = Math.hypot(fb[0] - fa[0], fb[1] - fa[1]), u = [(fb[0] - fa[0]) / long, (fb[1] - fa[1]) / long];
        const at = [fa[0] + out[0] * BENCH.out + u[0] * 1.4, fa[1] + out[1] * BENCH.out + u[1] * 1.4], yaw = Math.atan2(-out[0], -out[1]);
        k.at({ x: at[0], z: at[1], yaw }, () => laneBench(k, plot.id));   // built looking down -z, as a body does, then turned
        seats.push({ at, yaw, spots: [-0.38, 0.38].map(s => [at[0] + u[0] * s, at[1] + u[1] * s]) });
    }
    for (const [i, { at, look }] of places.entries()) {
        const yaw = Math.atan2(-(look[0] - at[0]), -(look[1] - at[1])), u = [Math.cos(yaw), -Math.sin(yaw)], y = groundAt(at[0], at[1]);
        k.at({ x: at[0], y, z: at[1], yaw }, () => plankBench(k, i + 3));
        seats.push({ at, yaw, y, spots: [-0.38, 0.38].map(s => [at[0] + u[0] * s, at[1] + u[1] * s]) });
    }
    if (seats.length) group.add(drawn(k).group);
    const near = (x, z, within) => {
        let best = null;
        for (const seat of seats) for (const spot of seat.spots) { const d = Math.hypot(spot[0] - x, spot[1] - z); if (d <= within && (!best || d < best.d)) best = { seat, spot, d }; }
        return best;
    };
    return { group, seats, near };
}
