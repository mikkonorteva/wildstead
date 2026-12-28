// Every added part belongs to a wall, a roof strip or the porch. Structural
// ids, the ground plan and the inward-facing door cut are shared with the kit.
import { shade, rng } from './models/kit.js';
import { TAG, FINISH } from './core/mesh.js';
import { KIT, LOOKS } from './kithouse.js';

export function islandBays(h, broken) {
    return h.walls.map((w, side) => {
        const panels = h.pieces.filter((p) => p.side === side && p.row != null);
        const bays = [];
        for (const p of panels) {
            if (p.kind !== 'window' || broken.has(p.id)) continue;
            const x = p.bay?.x ?? (p.u0 + p.u1) / 2;
            const width = p.bay?.width ?? Math.min(w.pw - 0.078, h.look === 'timber' ? 1.065 : 1.131);
            const left = x - width / 2,
                right = x + width / 2;
            if (panels.some((o) => o.row === p.row && broken.has(o.id) && o.u1 > left && o.u0 < right)) continue;
            bays.push({ x, width, left, right, row: p.row, y: p.y0, id: p.id, open: p.open });
        }
        return bays;
    });
}

// The added door leaf must fit inside the openDoor shader's -0.30 to -0.02 m cut.
export function dressHouse(h, m, broken, bays, ground) {
    const L = LOOKS[h.look],
        C = h.palette,
        duo = h.storeys === 2,
        eastern = h.look === 'timber',
        plaster = h.look === 'stone',
        timber = h.look === 'board',
        gable = L.roof === 'gable';
    const frame = eastern ? 0x513826 : timber ? 0x68472f : 0x654937,
        pale = timber ? 0xe9e0ca : plaster ? 0xd4c4a4 : 0xad8460,
        dark = shade(frame, 0.61);
    const front = h.front,
        door = h.pieces.find((p) => p.kind === 'door'),
        pivot = (door.u0 + door.u1) * 0.5;
    const u0 = pivot;
    m.apron = new Set();
    const lostRoof = h.pieces.filter((p) => p.kind === 'roof' && broken.has(p.id));
    const long = h.walls[0].len >= h.walls[1].len ? 0 : 1;

    function plank(a, b, w, d, color) {
        const l = Math.hypot(...a.map((x, i) => x - b[i]));
        if (l < 0.001) return;
        const dx = (b[0] - a[0]) / l,
            dy = (b[1] - a[1]) / l,
            dz = (b[2] - a[2]) / l,
            n = Math.hypot(dx, dz) || 1;
        const side = n === 1 && dx === 0 && dz === 0 ? [1, 0, 0] : [-dz / n, 0, dx / n];
        const up = [dy * side[2], dz * side[0] - dx * side[2], -dy * side[0]];
        const ends = [a, b].map((c) =>
            [
                [-1, -1],
                [-1, 1],
                [1, 1],
                [1, -1],
            ].map(([i, j]) => c.map((x, k) => x + side[k] * w * 0.5 * i + up[k] * d * 0.5 * j)),
        );
        for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            m.quad(ends[0][i], ends[0][j], ends[1][j], ends[1][i], color);
        }
        for (const edge of ends) m.quad(...edge, shade(color, 0.89));
    }
    function plane(q, c, thickness = 0.092, finish = '') {
        const t = q.map(([x, y, z]) => [x, y + thickness, z]);
        m.finish = FINISH[finish] || 0;
        m.as(TAG.roof, () => m.quad(...t, c));
        m.finish = 0;
        m.quad(...q, dark);
        for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            m.quad(q[i], q[j], t[j], t[i], shade(c, 0.61));
        }
    }
    const roofLow = h.eave - KIT.eave * L.pitch;
    // One continuous fascia along each side and a cap where the two roof planes meet.
    for (const w of h.walls) {
        const side = h.walls.indexOf(w),
            isfront = side === front,
            short = gable && side % 2 !== long,
            half = w.len * 0.5;
        const rand = rng(h.seed + side * 104729);
        const gone = h.pieces.filter((p) => p.side === side && broken.has(p.id));
        // (a house one walks through has more than one doorway: nothing is laid across them)
        const ways = h.pieces.filter((p) => p.side === side && p.kind === 'way');
        const intact = (row, a, b) => ![...gone, ...ways].some((p) => p.row === row && p.u0 < b && p.u1 > a);
        const whole = !gone.some((p) => p.row != null),
            eaves = !gone.some((p) => p.kind === 'roof' || p.kind === 'gable' || p.row === h.storeys - 1);
        const missing = lostRoof.filter((p) => p.side === side);
        if (gone.filter((p) => p.row === 0).length === w.n) continue;
        const at = (u, y, v) => [w.a[0] + w.dir[0] * u + w.out[0] * v, y, w.a[1] + w.dir[1] * u + w.out[1] * v];
        function box(u, y, v, width, height, z, c) {
            if (width <= 0 || height <= 0 || z <= 0) return;
            const p = at(u, 0, v);
            m.bevelled(
                [p[0], p[2]],
                w.dir,
                width * 0.5,
                z * 0.5,
                y - height * 0.5,
                y + height * 0.5,
                c,
                shade(c, 1.083),
                Math.min(width, height, z) < 0.18 ? 0 : null,
            );
        }
        const beam = (a, b, r, d, c = frame) => plank(at(...a), at(...b), r, d, c);
        function pane(u, y, v, width, height, lit = false) {
            const corners = [
                [u - width / 2, y - height / 2],
                [u + width / 2, y - height / 2],
                [u + width / 2, y + height / 2],
                [u - width / 2, y + height / 2],
            ];
            const colour = lit ? 0xbb9367 : 0x344c53;
            m.quad(...corners.map(([q, t]) => at(q, t, v)), colour);
            m.color[m.color.length - 1] = m.color[m.color.length - 2] = lit ? 0xf9cf90 : 0x91abb3;
        }
        function windowBay(u, base, width, loft = false, open = false) {   // open: no glass in it, and no bars
            const y = base + (loft ? 0.55 : 1.458),
                th = loft ? 0.83 : 1.393,
                side = width * 0.5,
                join = eastern ? frame : pale;
            if (loft) box(u, y, 0.018, width + 0.19, th + 0.169, 0.055, dark);
            if (!open) m.as(TAG.glass, () => pane(u, y, 0.049, width, th, eastern && isfront));
            for (const s of [-1, 1]) {
                box(u + s * (side + 0.025), y, 0.087, 0.081, th + 0.127, 0.129, join);
                box(u, y + s * (th / 2 + 0.018), 0.099, width + 0.128, 0.075, 0.137, join);
            }
            if (!open) {
                box(u, y, 0.083, 0.05, th, 0.068, join);
                box(u, y + th * 0.205, 0.081, width, 0.044, 0.063, join);
            }
            box(u, y - th * 0.5 - 0.073, 0.115, width + 0.313, 0.099, 0.272, frame);
            box(u, y + th * 0.5 + 0.101, 0.091, width + 0.29, 0.113, 0.211, frame);
            if (!loft && eastern && !open) {
                box(u, y - th * 0.23, 0.076, width, 0.034, 0.054, join);
                for (let s of [-1, 1]) box(u + s * side * 0.51, y, 0.074, 0.026, th, 0.049, join);
            }
            if (!loft && timber && !open) for (let s of [-1, 1]) box(u + s * side * 0.5, y, 0.074, 0.032, th, 0.05, join);
            if (
                !loft &&
                plaster &&
                isfront &&
                u - side > 0.52 &&
                w.len - u - side > 0.52 &&
                Math.abs(u - pivot) > side + 1.025 &&
                intact(0, u - side - 0.43, u + side + 0.43)
            ) {
                for (let s of [-1, 1]) {
                    let x = u + s * (side + 0.244);
                    box(x, y, 0.068, 0.277, th + 0.012, 0.071, 0x405441);
                    for (let j = -1; j <= 1; j++) box(x + j * 0.086, y, 0.108, 0.077, th - 0.038, 0.02, 0x536953);
                    for (let k of [-1, 1]) box(x, y + k * 0.449, 0.129, 0.28, 0.077, 0.046, 0x35463d);
                }
            }
        }
        // Extra depth in the roof, with irregular courses big enough to read at play distance.
        const head = short ? KIT.over : KIT.eave,
            extra = gable ? KIT.over : KIT.eave;
        const tile = !h.resident ? C.roof : plaster ? 0xa65435 : timber ? 0xa84b34 : duo ? 0x455665 : 0x537067;
        const stone = 0x938575;
        function facets(x0, x1, y0, y1, v0, v1, inset, colour, metal = false, rows = 0) {
            const len = Math.hypot(y1 - y0, v1 - v0);
            const n = metal ? 1 : rows || Math.round(len / 0.411);
            const span = x1 - x0;
            const count = Math.ceil(span / (metal ? 0.662 : plaster ? 0.532 : 0.627)),
                stride = span / count;
            const q = (u, t, lift) => at(u, y0 + (y1 - y0) * t + lift, v0 + (v1 - v0) * t);
            for (let j = 0; j < n; j++) {
                const t0 = j / n,
                    t1 = (j + 1) / n,
                    shift = metal ? 0 : (j % 2) * 0.5;
                for (let i = 0; i < count + shift; i++) {
                    const a = x0 + stride * (i - shift),
                        b = a + stride;
                    const l = Math.max(a, x0 + inset * t0),
                        r = Math.min(b, x1 - inset * t0);
                    if (r - l <= 0.003) continue;
                    const p = Math.min(x1 - inset * t1, Math.max(a, x0 + inset * t1)),
                        s = Math.max(x0 + inset * t1, Math.min(b, x1 - inset * t1));
                    const tone = shade(colour, 0.92 + 0.19 * rand() + 0.027 * Math.sin(i + j * 8));
                    const lift = metal ? 0.043 : 0.069 + rand() * 0.024;
                    const lip = metal ? 0.012 : 0.042 + rand() * 0.018;
                    const t = t0 - (j === 0 || metal ? 0 : (rand() * 0.014) / len);
                    if (v1 < 0 && missing.some((strip) => strip.from < Math.max(r, s) && strip.to > Math.min(l, p))) continue;
                    const edge0 = q(l, t, lift),
                        edge1 = q(r, t, lift),
                        upper0 = q(p, t1, 0.039),
                        upper1 = q(s, t1, 0.039);
                    m.quad(edge0, edge1, upper1, upper0, tone);
                    m.quad(q(l, t, lift - lip), q(r, t, lift - lip), edge1, edge0, shade(tone, 0.69));
                    if (metal) {
                        plank(q(l, t, 0.068), q(p, t1, 0.064), 0.044, 0.048, shade(tone, 1.12));
                    } else {
                        m.quad(q(l, t, lift - lip), edge0, upper0, q(p, t1, 0.015), shade(tone, 0.7));
                        m.quad(q(r, t, lift - lip), edge1, upper1, q(s, t1, 0.015), shade(tone, 0.73));
                    }
                }
            }
        }
        function attic(center, r, projection, wallTop, rise, wallColour, roofColour) {
            const face = projection,
                ridge = wallTop + rise;
            const vBack = KIT.eave - (ridge - roofLow) / L.pitch;
            const vWall = KIT.eave - (wallTop - roofLow) / L.pitch;
            const floor = roofLow + (KIT.eave - face) * L.pitch + 0.13;
            for (const s of [-1, 1]) {
                let x = center + r * s,
                    tip = x + 0.132 * s;
                m.tri(at(x, floor, face), at(x, wallTop, face), at(x, wallTop, vWall), shade(wallColour, 0.87));
                box(x, (floor + wallTop) * 0.5, face, 0.113, wallTop - floor, 0.127, frame);
                plane(
                    [
                        at(center, ridge, face + 0.19),
                        at(tip, wallTop - 0.087, face + 0.19),
                        at(tip, wallTop - 0.087, vWall - 0.24),
                        at(center, ridge, vBack - 0.11),
                    ],
                    roofColour,
                    0.13,
                );
                beam([center, ridge + 0.042, face + 0.193], [tip, wallTop - 0.054, face + 0.193], 0.132, 0.19, frame);
                beam([center, ridge + 0.124, face + 0.248], [tip, wallTop + 0.026, face + 0.248], 0.089, 0.066, shade(roofColour, 1.224));
            }
            box(center, (floor + wallTop) * 0.5, face - 0.018, 2 * r, wallTop - floor, 0.063, wallColour);
            m.tri(at(center - r, wallTop, face), at(center + r, wallTop, face), at(center, ridge, face), wallColour);
            box(center, floor + 0.069, face + 0.06, 2 * r + 0.14, 0.129, 0.229, frame);
            const size = wallTop - floor - 0.251;
            const y = wallTop - 0.059 - size * 0.5;
            box(center, y, face + 0.049, r * 1.519, size + 0.115, 0.085, frame);
            pane(center, y, face + 0.097, r * 1.33, size, duo);
            for (const j of [-0.35, 0, 0.35]) box(center + r * j, y, face + 0.125, 0.042, size, 0.069, frame);
            box(center, y + 0.072, face + 0.126, r * 1.42, 0.04, 0.063, frame);
        }
        {
            if (!h.free && !short) {
                facets(
                    -extra,
                    w.len + extra,
                    roofLow + KIT.roof,
                    h.ridge + KIT.roof,
                    KIT.eave,
                    -h.frame.Wh,
                    gable ? 0 : h.frame.Wh + KIT.eave,
                    tile,
                    timber,
                );
                if (eaves) box(half, roofLow + 0.079, KIT.eave + 0.026, w.len + 2 * extra + 0.086, 0.144, 0.1, shade(tile, 0.71));
                if (!gable && !lostRoof.length)
                    plank(
                        at(-KIT.eave, roofLow + 0.236, KIT.eave),
                        at(h.frame.Wh, h.ridge + 0.221, -h.frame.Wh),
                        0.223,
                        0.188,
                        shade(tile, 0.748),
                    );
                if (side === long && !lostRoof.length) {
                    const v = -h.frame.Wh,
                        length = 2 * (gable ? half + extra + 0.057 : Math.max(0.15, half - h.frame.Wh + 0.129));
                    const n = Math.ceil(length / 0.827);
                    for (let k = 0; k < n; k++)
                        box(
                            half + ((k + 0.5 - n * 0.5) * length) / n,
                            h.ridge + 0.253,
                            v,
                            length / n - 0.004,
                            0.173,
                            0.317,
                            shade(tile, 0.81 + 0.095 * rand()),
                        );
                }
                if (eastern && isfront && eaves && w.len >= 5.2 && h.frame.Wh >= 2.41 && !lostRoof.length)
                    attic(
                        w.len >= 7 ? (duo ? half + 1.153 : half - 0.925) : half,
                        duo ? 1.073 : 1.324,
                        -0.496,
                        h.eave + 1.108,
                        0.496,
                        C.wall,
                        shade(tile, 0.99),
                    );
            } else if (!h.free && eaves && !lostRoof.length) {
                for (const s of [-1, 1])
                    beam(
                        [half, h.ridge + 0.191, head + 0.019],
                        [half + s * (half + KIT.eave), roofLow + 0.188, head + 0.019],
                        0.179,
                        0.093,
                        shade(tile, 0.827),
                    );
            }
            // A hand-cut foundation. Keep courses clear of the openings.
            const rows = plaster ? 3 : 1;
            for (let j = 0; j < rows; j++) {
                const tall = plaster ? 0.22 : 0.297,
                    step = plaster ? 0.575 : 0.773;
                let start = 0.031;
                while (start < w.len - 0.041) {
                    let end = start + step * (0.67 + rand() * 0.639);
                    if (end > w.len - 0.241) end = w.len - 0.024;
                    let a = start,
                        b = end;
                    if (isfront) {
                        if (start < u0 && end > u0 - 0.69) b = u0 - 0.69;
                        if (end >= u0 && start < u0 + 0.69) a = u0 + 0.69;
                    }
                    if (b - a > 0.023 && intact(0, a, b))
                        box(
                            (a + b) * 0.5,
                            (j + 0.51) * tall,
                            0.073,
                            b - a - 0.011,
                            tall - 0.011,
                            0.102 + rand() * 0.039,
                            shade(stone, 0.889 + rand() * 0.263),
                        );
                    start = end;
                }
            }
            if (timber && whole && !isfront && !ways.length) box(half, 0.367, 0.053, w.len, 0.099, 0.085, pale);
            if (plaster && side === front && !broken.has('c')) {
                const chimney = h.pieces.find((p) => p.kind === 'chimney');
                if (chimney) {
                    const { at: a, axis, high, low } = chimney;
                    const cube = (u, v, y, x, z, h, c) =>
                        m.bevelled(
                            [a[0] + u * axis[0] - v * axis[1], a[1] + u * axis[1] + v * axis[0]],
                            axis,
                            x / 2,
                            z / 2,
                            y,
                            y + h,
                            c,
                            shade(c, 1.112),
                        );
                    const n = Math.ceil((high - low) / 0.239);
                    for (let i = 0; i < n; i++) {
                        const t = (high - low) / n;
                        const b = i % 2 === 0;
                        for (let s of [-1, 1])
                            cube(
                                b ? 0.184 * s : 0,
                                b ? 0 : 0.184 * s,
                                low + i * t,
                                b ? 0.363 : 0.74,
                                b ? 0.739 : 0.36,
                                t - 0.005,
                                shade(stone, 0.876 + 0.296 * rand()),
                            );
                    }
                    cube(0, 0, high - 0.061, 0.85, 0.85, 0.191, 0x6a594a);
                    cube(0, 0, high + 0.121, 0.691, 0.691, 0.132, 0x937760);
                    cube(0, 0, high + 0.245, 0.87, 0.87, 0.103, 0x796954);
                    cube(0, 0, high + 0.343, 0.489, 0.489, 0.018, 0x393337);
                }
            }
        }

        if (h.free) {
            for (const p of h.pieces) {
                if (p.side !== side || p.kind !== 'gable' || broken.has(p.id)) continue;
                const end = ([x, y, z]) => [x, y + 0.035, z];
                plank(end(p.pts[2]), end(p.pts[3]), 0.28, 0.168, frame);
            }
            if (eaves) box(half, h.eave - 0.047, 0.057, w.len, 0.163, 0.163, frame);
        } else if (eaves && short && !lostRoof.length) {
            for (const s of [-1, 1]) {
                beam([half, h.ridge + 0.045, head], [half + s * (half + KIT.eave), roofLow + 0.045, head], 0.104, 0.212, frame);
                beam(
                    [half, h.ridge + 0.099, head + 0.067],
                    [half + s * (half + KIT.eave), roofLow + 0.099, head + 0.067],
                    0.047,
                    0.047,
                    shade(pale, 0.82),
                );
            }
            box(half, h.eave + 0.012, 0.045, w.len + 0.12, 0.137, 0.171, frame);
            if (plaster && half >= 2.23) windowBay(half, h.eave + 0.246, 0.807, true);
            else if (half * L.pitch > 0.858)
                for (let j = -2; j <= 2; j++) box(half + j * 0.13, h.eave + 0.48, 0.039, 0.084, 0.431, 0.11, frame);
        } else if (!short && eaves) {
            box(half, roofLow - 0.021, head, w.len + 2 * extra + 0.078, 0.175, 0.094, frame);
            box(half, roofLow + 0.039, head + 0.059, w.len + 2 * extra + 0.095, 0.044, 0.038, shade(frame, 1.42));
            box(half, h.eave - 0.13, 0.014, w.len, 0.136, 0.092, dark);
            const n = Math.ceil(w.len / 0.79);
            for (let i = 0; i < n; i++)
                beam(
                    [((i + 0.5) * w.len) / n, h.eave - 0.084, 0.01],
                    [((i + 0.5) * w.len) / n, roofLow - 0.072, head - 0.054],
                    0.092,
                    0.133,
                );
        }
        for (const b of bays[side]) windowBay(b.x, b.y, b.width, false, b.open);
        if (eastern && whole && duo) box(half, KIT.storey, 0.065, w.len + 0.08, 0.176, 0.162, frame);

        function cylinder(x, y, z, r, depth, c, endColor = c, segments = 9) {
            const p = (a, d) => at(x + r * Math.cos(a), y + r * Math.sin(a), z + d);
            for (let j = 0; j < segments; j++) {
                let a = (Math.PI * 2 * j) / segments,
                    b = (Math.PI * 2 * (j + 1)) / segments;
                m.quad(p(a, 0), p(b, 0), p(b, depth), p(a, depth), c);
                m.tri(p(a, depth), p(b, depth), at(x, y, z + depth), endColor);
            }
        }
        function lantern(x, y, v, size = 1) {
            box(x, y + 0.24 * size, v, 0.048, 0.314 * size, 0.047, dark);
            box(x, y, v, 0.28 * size, 0.384 * size, 0.25 * size, 0xffcb70);
            for (const j of [1, -1]) {
                box(x, y + j * 0.21 * size, v, 0.326 * size, 0.061 * size, 0.306 * size, dark);
                box(x + j * 0.114 * size, y, v + 0.118 * size, 0.036 * size, 0.409 * size, 0.041 * size, frame);
            }
            box(x, y + 0.264 * size, v, 0.223 * size, 0.06, 0.233 * size, frame);
        }
        function mat(x, y, v, w, colour, accent) {
            box(x, y, v, w, 0.921, 0.066, colour);
            for (let s of [-1, 1]) {
                for (let sh of [0.386, 0.329]) box(x, y + sh * s, v + 0.039, w - 0.021, 0.026, 0.012, accent);
                for (let i = 0; i < 5; i++) {
                    let dx = i * 0.055,
                        dy = (0.257 - i * 0.057) * s;
                    for (let q of [-1, 1]) box(x + dx * q, y + dy, v + 0.041, 0.06, 0.069, 0.016, accent);
                }
                box(x + s * w * 0.452, y, v + 0.04, 0.031, 0.759, 0.016, accent);
            }
            for (let j = 1; j <= 9; j++) box(x + ((j - 5) * w) / 10, y - 0.478, v, 0.041, 0.088, 0.028, accent);
        }
        if (!h.walked && plaster && side === (front + h.walls.length - 1) % h.walls.length && w.len > 2.05 && intact(0, w.len - 1.95, w.len)) {
            // Hewn logs lie under an overhang at the sunlit end of the shed.
            let x = w.len - 0.924;
            box(x, 0.133, 0.384, 1.836, 0.158, 0.677, frame);
            for (let sign of [-1, 1]) box(x + sign * 0.831, 0.477, 0.421, 0.095, 0.861, 0.119, frame);
            for (let row = 0; row < 3; row++)
                for (let j = 0; j < 7 - (row % 2); j++) {
                    let a = x + (j - 3 + 0.5 * (row % 2)) * 0.216;
                    let b = 0.285 + row * 0.19 + 0.018 * rand(),
                        r = 0.093 + rand() * 0.025,
                        v = 0.56 + rand() * 0.144;
                    cylinder(a, b, 0.098, r, v, shade(frame, 0.845 + 0.36 * rand()), shade(0xcb925c, 0.857 + 0.317 * rand()), 8);
                    if (rand() > 0.575) cylinder(a, b, 0.1 + v, r * 0.58, 0.004, 0x966437, 0xb47c4c, 7);
                }
        }
        if (whole && eastern) {
            // Extra post and beam weight without subdividing a window.
            const centres = h.pieces
                .filter((q) => q.side === side && q.row === 0 && (q.kind === 'door' || q.kind === 'window' || q.kind === 'way'))
                .map((q) => q.bay?.x ?? (q.u0 + q.u1) * 0.5);
            let supports = [0, w.len];
            for (let i = 1; i < centres.length; i++) supports.push((centres[i - 1] + centres[i]) * 0.5);
            for (const x of supports)
                if (!bays[side].some((b) => b.left - 0.095 < x && b.right + 0.095 > x) && !ways.some((p) => p.u0 < x && p.u1 > x))
                    box(x, h.eave * 0.5, 0.042, 0.129, h.eave, 0.146, frame);
            for (const s of [-1, 1]) {
                const x = s > 0 ? 0 : w.len;
                beam([x + s * 0.093, h.eave - 0.877, 0.054], [x + s * 0.858, h.eave - 0.119, 0.054], 0.134, 0.124);
            }
        }

        if (!isfront || broken.has(door.id)) continue;
        const u = pivot;
        const colour = h.resident ? (timber ? 0x445861 : plaster ? 0x415340 : 0x67452e) : C.door;
        if (!h.walked) box(u, 1.025, -0.126, 0.96, 2.053, 0.052, colour);
        for (const s of [-1, 1]) box(u + s * 0.551, 1.051, 0.045, 0.116, 2.117, 0.151, frame);
        box(u, 2.117, 0.065, 1.356, 0.142, 0.159, frame);
        if (!h.walked) {   // (the leaf; one that is walked through stands open)
            for (let j = -2; j <= 2; j++) box(u + j * 0.176, 0.599, -0.089, 0.161, 1.123, 0.023, shade(colour, 1.082));
            for (let j of [0.14, 1.118, 1.961]) box(u, j, -0.072, 0.919, 0.104, 0.021, colour);
            pane(u, 1.539, -0.084, 0.789, 0.711);
            for (let s of [-1, 1]) box(u + s * 0.133, 1.533, -0.071, 0.036, 0.773, 0.021, shade(colour, 1.49));
            box(u + 0.333, 1.005, -0.059, 0.076, 0.187, 0.041, dark);
            box(u + 0.307, 1.037, -0.037, 0.133, 0.044, 0.024, 0xcc9846);
        }
        if (broken.has('q')) continue;
        box(u, 0.025, 0.39, 1.385, 0.097, 0.825, 0x938776);
        box(u, -0.011, 0.955, 1.447, 0.122, 0.391, 0x796f63);
        const clear = Math.min(u, w.len - u);
        const bakery = eastern && duo && h.resident === 'wren' && w.len >= 8.7;
        const full =
            !h.free &&
            !h.walked &&
            !h.slim &&
            whole &&
            clear > 1.3 &&
            (plaster || (timber && clear > 2.145 && w.len >= 6.8) || (eastern && u > 4.05 && w.len - u > 1.66 && w.len >= 7.8));
        // Grass stays off a porch only as long as it stands.
        const deep = full && !bakery ? 1.83 : 1.04;
        const from = full && !plaster ? 0 : u - 1.11,
            to = full && !plaster ? w.len : u + 1.11;
        for (let i = from; i < to; i += 0.3)
            for (let k = 0.05; k < deep + 1.05; k += 0.26) {
                if (k > deep && Math.abs(i - u) > 1.12) continue;
                const [x, , z] = at(i, 0, k);
                m.apron.add(Math.floor(x) + ',' + Math.floor(z));
            }
        if (!full) {
            // A porch fitted to the actual door offset, including a player changing its frontage.
            if (whole && clear > 1.17 && w.len >= 4.21) {
                const left = Math.max(0.157, u - 1.6),
                    right = Math.min(w.len - 0.157, u + 1.6);
                const center = (left + right) * 0.5;
                // (no boards where people are always coming and going: they would wade in them)
                for (let j = 0; j < 7 && !h.walked && !h.slim; j++)
                    box(center, 0.064, 0.089 + 0.176 * j, right - left, 0.131, 0.17, shade(frame, 1.15 + 0.045 * j));
                plane(
                    [
                        at(left - 0.083, 2.573, 0),
                        at(right + 0.083, 2.573, 0),
                        at(right + 0.083, 2.226, 1.354),
                        at(left - 0.083, 2.226, 1.354),
                    ],
                    tile,
                );
                for (const [x, sign] of [
                    [left + 0.087, 1],
                    [right - 0.087, -1],
                ]) {
                    box(x, 1.168, 1.124, 0.137, 2.25, 0.134, frame);
                    box(x, 0.227, 1.124, 0.204, 0.329, 0.2, C.plinth);
                    beam([x, 1.892, 1.124], [x + 0.357 * sign, 2.237, 1.124], 0.09, 0.092);
                }
                box(center, 2.218, 1.165, right - left, 0.124, 0.116, frame);
                lantern(left + 0.268, 1.84, 1.123, 0.833);
                box(u, 0.017, 1.392, 1.804, 0.157, 0.345, C.plinth);
                continue;
            }
            // Compact entrances fit a narrow or partly damaged facade.
            if (intact(0, u - 0.94, u + 0.94) && clear > 1.012) {
                plane([at(u - 0.968, 2.429, 0), at(u + 0.968, 2.429, 0), at(u + 0.968, 2.205, 0.892), at(u - 0.968, 2.205, 0.892)], tile);
                for (const s of [-1, 1]) beam([u + s * 0.827, 1.881, 0.05], [u + s * 0.827, 2.225, 0.724], 0.092, 0.089);
                lantern(u + 0.732, 1.897, 0.335, 0.847);
            }
            continue;
        }
        const lastStep = bakery ? 1.115 : plaster ? 1.857 : timber ? 1.919 : 2.067;
        if (eastern && !bakery) box(u, -0.142, 2.284, 1.931, 0.184, 0.396, shade(C.plinth, 0.918));
        const stoneAt = (x, v, sx, sz) => {
            const p = at(x, 0, v),
                y = Math.min(0.042, ground(p[0], p[2]) + 0.044);
            let angle = (rand() - 0.5) * 0.24;
            let axis = [w.dir[0] * Math.cos(angle) + w.out[0] * Math.sin(angle), w.dir[1] * Math.cos(angle) + w.out[1] * Math.sin(angle)];
            const col = shade(0x9b8a73, 0.921 + rand() * 0.194);
            m.bevelled([p[0], p[2]], axis, sx, sz, y - 0.15, y, shade(col, 0.74), col, 0.064);
        };
        stoneAt(u - 0.359, lastStep + 0.27, 0.384, 0.219);
        stoneAt(u + 0.426, lastStep + 0.248, 0.361, 0.209);
        stoneAt(u + 0.054, lastStep + 0.717, 0.523, 0.187);
        stoneAt(u - 0.719, lastStep + 0.696, 0.186, 0.142);
        stoneAt(u + 0.831, lastStep + 0.548, 0.154, 0.116);

        const porchWood = timber ? 0x9b6a49 : 0x805939;
        const deck = (start, end, v, y) => {
            const len = end - start,
                mid = (start + end) / 2,
                n = Math.ceil(v / 0.181);
            box(mid, y - 0.15, v * 0.5, len, 0.187, v - 0.025, dark);
            for (let j = 0; j < n; j++)
                box(mid, y - 0.033, ((j + 0.5) * v) / n, len, 0.063, v / n - 0.009, shade(porchWood, 0.97 + 0.057 * Math.sin(1 + j * 8)));
            box(mid, y - 0.091, v, len + 0.047, 0.172, 0.07, frame);
        };
        const porch = (x0, x1, y, v, drop, mat = L.finish.roof, pitch = C.roof) => {
            plane([at(x0, y, -0.015), at(x1, y, -0.015), at(x1, y - drop, v), at(x0, y - drop, v)], pitch, 0.081, mat);
            box((x0 + x1) / 2, y - drop - 0.051, v, x1 - x0 + 0.03, 0.128, 0.097, frame);
            box((x0 + x1) / 2, y - drop - 0.132, v - 0.233, x1 - x0 - 0.204, 0.164, 0.119, dark);
            let n = Math.ceil((x1 - x0) / 0.697);
            for (let i = 0; i <= n; i++) {
                let x = x0 + 0.089 + (i * (x1 - x0 - 0.178)) / n;
                beam([x, y - 0.053, 0.03], [x, y - drop - 0.043, v], 0.082, 0.102, frame);
            }
        };
        if (plaster) {
            // A small cross gable, with a timber truss on two stone feet.
            for (const s of [-1, 1]) {
                let x = u + s * 0.883,
                    end = u + s * 1.202;
                box(x, 0.238, 1.197, 0.313, 0.552, 0.319, C.low);
                box(x, 0.524, 1.197, 0.352, 0.093, 0.357, C.plinth);
                box(x, 1.413, 1.197, 0.153, 1.802, 0.153, frame);
                box(x, 2.218, 0.678, 0.161, 0.184, 1.358, frame);
                beam([x, 1.851, 1.2], [x, 2.22, 0.777], 0.097, 0.099);
                beam([x, 1.822, 1.2], [x - s * 0.4, 2.249, 1.2], 0.109, 0.109);
                plane(
                    [at(u, 2.956, -0.018), at(end, 2.272, -0.018), at(end, 2.272, 1.536), at(u, 2.956, 1.536)],
                    shade(tile, 0.955),
                    0.088,
                );
                for (let j = 1; j < 5; j++)
                    beam(
                        [u + (s * 1.202 * j) / 5, 3.051 - (0.684 * j) / 5, 0.013],
                        [u + (s * 1.202 * j) / 5, 3.051 - (0.684 * j) / 5, 1.541],
                        0.036,
                        0.04,
                        shade(tile, 0.826),
                    );
                beam([u, 2.967, 1.547], [end, 2.272, 1.547], 0.094, 0.157);
                beam([u, 2.996, 1.6], [end, 2.309, 1.6], 0.036, 0.054, pale);
            }
            box(u, 2.279, 1.202, 2.049, 0.135, 0.18, frame);
            box(u, 2.612, 1.202, 0.122, 0.62, 0.129, frame);
            box(u, 3.056, 0.773, 0.14, 0.118, 1.613, shade(C.roof, 0.81));
            box(u, 0.024, 0.756, 1.874, 0.156, 1.404, C.low);
            box(u, -0.018, 1.632, 1.774, 0.14, 0.4, C.plinth);
        } else if (timber) {
            // A painted ferry office. Leave the ticket window in the sun, cover the landing.
            let left = u - 1.079,
                right = w.len - 0.166;
            deck(0.219, right, 1.413, 0.164);
            porch(left - 0.304, right + 0.271, 2.77, 1.596, 0.454, '', shade(tile, 0.94));
            facets(left - 0.304, right + 0.271, 2.397, 2.851, 1.596, -0.015, 0, tile, true);
            for (const [k, x] of [left, u + 1.106, right - 0.109].entries()) {
                box(x, 1.194, 1.291, 0.152, 2.229, 0.147, pale);
                box(x, 0.391, 1.291, 0.21, 0.458, 0.218, 0x395451);
                box(x, 2.095, 1.291, 0.212, 0.133, 0.219, pale);
                const dir = k === 2 ? -1 : 1;
                beam([x, 1.793, 1.295], [x + dir * 0.413, 2.183, 1.295], 0.099, 0.098, pale);
            }
            const rail = (a, b) => {
                for (let y of [0.387, 0.974]) box((a + b) * 0.5, y, 1.292, b - a, 0.109, 0.106, pale);
                box((a + b) * 0.5, 1.052, 1.292, b - a + 0.11, 0.086, 0.165, frame);
                for (let j = 1, n = Math.ceil((b - a) / 0.326); j < n; j++)
                    box(a + (j * (b - a)) / n, 0.683, 1.293, 0.062, 0.609, 0.071, pale);
            };
            rail(u + 1.106, right - 0.109);
            box(0.351, 0.611, 1.291, 0.146, 1.105, 0.151, pale);
            rail(0.351, left);
            box(u, 0.064, 1.647, 2.112, 0.196, 0.451, porchWood);
            // Life ring on the railing, and a small pennant.
            const x = 1.36;
            if (h.resident === 'juno') {
                const pt = (i, r, z) => at(x + Math.sin((i * Math.PI) / 12) * r, 0.792 + Math.cos((i * Math.PI) / 12) * r, z);
                for (let j = 0; j < 24; j++) {
                    let c = (j + 1) % 6 < 2 ? 0xf9edd0 : 0xc55330;
                    m.quad(pt(j, 0.447, 1.561), pt(j + 1, 0.447, 1.561), pt(j + 1, 0.27, 1.561), pt(j, 0.27, 1.561), c);
                    for (let r of [0.447, 0.27])
                        m.quad(pt(j, r, 1.561), pt(j + 1, r, 1.561), pt(j + 1, r, 1.401), pt(j, r, 1.401), shade(c, 0.765));
                }
                box(0.322, 2.131, 1.287, 0.073, 2.667, 0.079, frame);
                for (let k = 0; k < 2; k++) {
                    let base = at(0.322, 3.407 - k * 0.252, 1.283),
                        next = at(0.322, 3.155 - k * 0.252, 1.283),
                        tip = at(-0.576, 3.104, 1.539);
                    m.tri(base, next, tip, k ? 0xeee2be : 0xbc4a2d);
                }
            }
            lantern(left - 0.215, 1.92, 1.161, 0.845);
        } else if (bakery) {
            // Canvas awnings over Wren's counters. A band of scalloped cloth below each bar.
            const windows = h.pieces.filter((q) => q.side === side && q.kind === 'window');
            for (let win of windows) {
                const x = (win.u1 + win.u0) * 0.5;
                if (win.row) {
                    box(x, 3.579, 0.227, 1.581, 0.259, 0.377, 0x875635);
                    box(x, 3.706, 0.243, 1.669, 0.083, 0.433, frame);
                    for (let j = 0; j < 10; j++) {
                        const p = x + (j - 4.5) * 0.148,
                            y = 3.724 + 0.085 * rand();
                        box(p, y, 0.269, 0.192, 0.208 + rand() * 0.089, 0.284, shade(0x768347, 0.78 + 0.42 * rand()));
                        if (rand() > 0.294)
                            cylinder(p, y + 0.163, 0.319, 0.053 + rand() * 0.027, 0.082, 0xd19353, rand() < 0.5 ? 0xf3cb61 : 0xffe6c1, 6);
                    }
                    continue;
                }
                box(x, 1.209, 0.101, 1.966, 1.907, 0.166, frame);
                pane(x, 1.493, 0.19, 1.757, 1.248, true);
                for (let s of [-1, 0, 1]) box(x + 0.476 * s, 1.513, 0.222, 0.053, 1.263, 0.059, frame);
                box(x, 1.747, 0.223, 1.781, 0.052, 0.082, frame);
                box(x, 0.875, 0.434, 2.03, 0.152, 0.788, porchWood);
                box(x, 0.352, 0.44, 1.931, 0.736, 0.575, 0x6a462c);
                for (let n = -3; n <= 3; n++) box(x + n * 0.269, 0.371, 0.74, 0.255, 0.724, 0.045, shade(0x9e6740, 0.96 + 0.146 * rand()));
                for (let n of [0.104, 0.692]) box(x, n, 0.763, 1.975, 0.094, 0.079, frame);
                for (let j of [-1, 1]) {
                    let a = x + j * 0.466;
                    box(a, 0.996, 0.513, 0.853, 0.152, 0.493, frame);
                    for (let i = -1; i <= 1; i++) {
                        cylinder(a + i * 0.238, 1.079, 0.315, 0.118, 0.377, 0xc58237, 0xf5c773);
                        box(a + i * 0.238, 1.196, 0.517, 0.032, 0.018, 0.193, 0xf7de9a);
                    }
                }
                const stripes = 9,
                    width = 2.354 / stripes;
                for (let k = 0; k < stripes; k++) {
                    let colour = k % 2 ? 0xedd197 : 0xae4934;
                    let a = x + (k - stripes / 2) * width,
                        b = a + width;
                    plane([at(a, 2.636, 0.09), at(b, 2.636, 0.09), at(b, 2.139, 1.145), at(a, 2.139, 1.145)], colour, 0.036);
                    box((a + b) / 2, 2.066, 1.143, width, 0.186, 0.047, colour);
                    cylinder((a + b) / 2, 1.994, 1.124, 0.126, 0.041, colour, colour, 10);
                }
                for (let s of [-1, 1]) beam([x + s * 1.065, 1.759, 0.04], [x + s * 1.065, 2.091, 1.134], 0.057, 0.069, frame);
            }
            // A banner in the empty bay at the far end of the bakery.
            const sign = 0.936;
            box(sign, 5.091, 0.192, 1.138, 0.076, 0.114, frame);
            box(sign, 4.114, 0.187, 0.846, 1.932, 0.067, 0x325d5b);
            for (const j of [1, -1]) {
                box(sign + j * 0.368, 4.112, 0.229, 0.029, 1.852, 0.011, 0xd1a461);
                box(sign, 4.112 + j * 0.91, 0.229, 0.719, 0.032, 0.011, 0xd1a461);
            }
            box(sign, 3.98, 0.241, 0.033, 1.106, 0.02, 0xf5c371);
            for (let i = 0; i < 4; i++)
                for (let j of [-1, 1]) {
                    const y = 3.682 + i * 0.204;
                    const a = at(sign, y, 0.253),
                        b = at(sign + j * 0.199, y + 0.243, 0.253);
                    m.quad(a, at(sign + j * 0.161, y + 0.076, 0.253), b, at(sign + j * 0.044, y + 0.17, 0.253), 0xf3c979);
                }
            m.quad(
                at(sign, 4.492, 0.254),
                at(sign + 0.068, 4.622, 0.254),
                at(sign, 4.816, 0.254),
                at(sign - 0.068, 4.622, 0.254),
                0xf3c979,
            );

            // The brass loaf over the door.
            box(u, 2.517, 0.102, 1.537, 0.513, 0.214, 0x644331);
            box(u, 2.527, 0.221, 1.402, 0.409, 0.043, 0x344c50);
            for (let j = -2; j <= 2; j++) cylinder(u + j * 0.127, 2.53, 0.252, 0.151 - 0.017 * Math.abs(j), 0.071, 0x935e28, 0xe5ae52, 9);
            for (let j = -1; j < 2; j++)
                beam([u + j * 0.148 - 0.046, 2.65, 0.336], [u + j * 0.148 + 0.046, 2.529, 0.336], 0.035, 0.035, 0x946432);
            box(u + 0.844, 2.095, 0.177, 0.106, 0.08, 0.426, frame);
            lantern(u + 0.844, 1.793, 0.307, 0.914);
        } else {
            // Tamsin sells furniture. Show a lamp and a small rug hanging on a rail.
            const a = 0.183,
                b = u + 1.292;
            deck(a, b, 1.436, 0.184);
            porch(a - 0.185, b + 0.118, 2.786, 1.52, 0.397, '', tile);
            facets(a - 0.185, b + 0.118, 2.47, 2.867, 1.52, -0.015, 0, tile, false, 4);
            for (let x of [a + 0.126, u - 1.037, b - 0.133]) {
                box(x, 1.21, 1.266, 0.151, 2.325, 0.157, frame);
                box(x, 0.244, 1.266, 0.224, 0.348, 0.236, dark);
                beam([x, 1.887, 1.258], [x, 2.366, 0.73], 0.091, 0.096);
            }
            for (let y of [0.382, 1.163]) box((a + u - 1.037) / 2, y, 1.271, u - 1.037 - a, 0.098, 0.14, porchWood);
            for (let j = 0; j < 13; j++) box(a + 0.362 + j * 0.246, 0.786, 1.264, 0.062, 0.739, 0.069, porchWood);
            if (h.resident === 'tamsin' || h.seed % 5 === 1) mat(1.462, 0.774, 1.389, 1.196, 0xa84834, 0xf1cc86);
            if (h.resident === 'tamsin' || h.seed % 5 === 3) mat(2.789, 0.747, 1.394, 1.048, 0x3e666b, 0xf2e5b9);
            box(u, 0.073, 1.644, 2.07, 0.179, 0.46, C.plinth);
            box(u, -0.019, 1.975, 2.252, 0.158, 0.279, shade(C.plinth, 0.79));
            lantern(u - 1.397, 1.871, 1.231, 0.995);
            lantern(u + 1.482, 1.871, 1.231, 0.995);
            // Low work bench beneath the other window.
            const x = w.len - 1.352;
            box(x, 0.594, 0.45, 1.915, 0.125, 0.565, 0xac7748);
            for (let s of [-1, 1]) {
                box(x + s * 0.733, 0.25, 0.469, 0.15, 0.584, 0.439, frame);
                box(x + s * 0.801, 0.879, 0.302, 0.115, 0.717, 0.118, frame);
            }
            for (let y of [0.876, 1.094]) box(x, y, 0.294, 1.847, 0.15, 0.1, porchWood);
        }
    }
}
