// What the things of the village are made with: the City's own Mesh (core/mesh.js) — a colour at every corner, every
// face shaded flat — and a frame to build each part in, moved and turned, so that a thing is put together as one would
// say it: a plank here, leaning so; a stone there, half in the ground. Plain numbers only, the same every time (what
// varies is seeded); three.js comes in where they are drawn (draw.js).
//
//   const k = kit()                 → { meshes: { solid, … }, on(layer, fn), at(place, fn), and the shapes below }
//   k.at({ x, y, z, yaw, pitch, roll, scale }, fn)   build fn's parts moved and turned so (yaw about up, then pitch, then roll)
//   k.on('glow', fn)                build fn's parts into another layer: what glows, what burns, the lamp's glass…
// Every shape takes its points in the frame it is built in: x across, y up, z towards the one looking.
import { Mesh, triangulate } from '../core/mesh.js';

export const rng = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
export const shade = (hex, k) => { const c = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return (c(hex >> 16 & 255) << 16) | (c(hex >> 8 & 255) << 8) | c(hex & 255); };
export const mix = (a, b, t) => { const c = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t); return (c(16) << 16) | (c(8) << 8) | c(0); };

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mean = (pts) => pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length], [0, 0, 0]);

// A frame: three rows of four, as a matrix is (the last column where it is moved to).
const SAME = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
function compose(A, B) {
    const o = new Array(12);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = A[r * 4] * B[c] + A[r * 4 + 1] * B[4 + c] + A[r * 4 + 2] * B[8 + c] + (c === 3 ? A[r * 4 + 3] : 0);
    return o;
}
function frameOf({ x = 0, y = 0, z = 0, yaw = 0, pitch = 0, roll = 0, scale = 1 }) {
    const s = Array.isArray(scale) ? scale : [scale, scale, scale];
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
    const f = compose(compose(compose([cy, 0, sy, 0, 0, 1, 0, 0, -sy, 0, cy, 0], [1, 0, 0, 0, 0, cp, -sp, 0, 0, sp, cp, 0]), [cr, -sr, 0, 0, sr, cr, 0, 0, 0, 0, 1, 0]), [s[0], 0, 0, 0, 0, s[1], 0, 0, 0, 0, s[2], 0]);
    f[3] = x; f[7] = y; f[11] = z;
    return f;
}

// An icosahedron, cut finer `detail` times over: [points on the unit ball, triangles].
const PHI = (1 + Math.sqrt(5)) / 2;
const ICO = [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]].map(norm);
const ICO_FACES = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
const balls = [];
export function ball(detail) {   // (also boulders.js)
    if (balls[detail]) return balls[detail];
    let pts = ICO.map(p => p.slice()), faces = ICO_FACES.map(f => f.slice());
    for (let d = 0; d < detail; d++) {
        const half = new Map(), next = [];
        const mid = (a, b) => { const key = a < b ? `${a},${b}` : `${b},${a}`; if (!half.has(key)) { half.set(key, pts.length); pts.push(norm(mean([pts[a], pts[b]]))); } return half.get(key); };
        for (const [a, b, c] of faces) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
        faces = next;
    }
    return (balls[detail] = [pts, faces]);
}

export function kit(layers = ['solid']) {
    const meshes = {};
    for (const name of layers) meshes[name] = new Mesh();
    let mesh = meshes[layers[0]], F = SAME;
    const P = (p) => [F[0] * p[0] + F[1] * p[1] + F[2] * p[2] + F[3], F[4] * p[0] + F[5] * p[1] + F[6] * p[2] + F[7], F[8] * p[0] + F[9] * p[1] + F[10] * p[2] + F[11]];
    const k = {
        meshes,
        point: P,
        on(layer, fn) { meshes[layer] ??= new Mesh(); const was = mesh; mesh = meshes[layer]; try { return fn(); } finally { mesh = was; } },
        at(place, fn) { const was = F; F = compose(F, frameOf(place)); try { return fn(); } finally { F = was; } },

        tri(a, b, c, color) { mesh.tri(P(a), P(b), P(c), color); },
        quad(a, b, c, d, color) { mesh.quad(P(a), P(b), P(c), P(d), color); },
        // …with a colour of its own at each corner (a flame, yellow at its tip; a pool of light, gone at its rim).
        triC(pts, cols) { const i = mesh.vertex(P(pts[0]), cols[0]); mesh.vertex(P(pts[1]), cols[1]); mesh.vertex(P(pts[2]), cols[2]); mesh.index.push(i, i + 2, i + 1); },
        quadC(pts, cols) { const i = mesh.vertex(P(pts[0]), cols[0]); for (let j = 1; j < 4; j++) mesh.vertex(P(pts[j]), cols[j]); mesh.index.push(i, i + 2, i + 1, i, i + 3, i + 2); },
        fan(centre, ring, color) { for (let i = 0; i < ring.length; i++) k.tri(centre, ring[i], ring[(i + 1) % ring.length], color); },

        // Rings of as many points each, joined face to face; capped at either end when start / end say so (true, or a colour).
        loft(rings, color, { start = false, end = false, colorOf = null } = {}) {
            for (let r = 1; r < rings.length; r++) {
                const A = rings[r - 1], B = rings[r];
                for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; k.quad(A[i], A[j], B[j], B[i], colorOf ? colorOf(r - 1, i) : color); }
            }
            if (start !== false) k.fan(mean(rings[0]), rings[0], typeof start === 'number' ? start : color);
            if (end !== false) k.fan(mean(rings.at(-1)), rings.at(-1), typeof end === 'number' ? end : color);
        },
        // Turned about an upright axis: rows [[y, radius, colour?], …] from the foot up. wobble: how far out of round, each corner.
        lathe(rows, color, { n = 8, x = 0, z = 0, turn = 0, start = false, end = false, wobble = 0, seed = 1, squash = [1, 1] } = {}) {
            const r = rng(seed);
            const rings = rows.map(([y, radius]) => Array.from({ length: n }, (_, i) => { const a = turn + (i / n) * Math.PI * 2, out = radius * (1 + (r() - 0.5) * 2 * wobble); return [x + Math.cos(a) * out * squash[0], y, z + Math.sin(a) * out * squash[1]]; }));
            k.loft(rings, color, { start, end, colorOf: rows.some(row => row[2] !== undefined) ? (i) => rows[i][2] ?? color : null });
        },
        // A shape drawn across [[u, v], …] carried straight from a to b (u across, v up as far as up allows); scale: how much smaller it is at b.
        prism(profile, a, b, color, { up = [0, 1, 0], scale = 1, start = true, end = true, colorOf = null } = {}) {
            const d = norm(sub(b, a));
            let u = cross(up, d);
            if (Math.hypot(...u) < 1e-6) u = cross([1, 0, 0], d);
            u = norm(u);
            const v = cross(d, u), ring = (o, s) => profile.map(([pu, pv]) => [o[0] + (u[0] * pu + v[0] * pv) * s, o[1] + (u[1] * pu + v[1] * pv) * s, o[2] + (u[2] * pu + v[2] * pv) * s]);
            k.loft([ring(a, 1), ring(b, scale)], color, { start, end, colorOf });
        },
        rod(a, b, radius, color, { n = 6, tip = radius, start = true, end = true, turn = 0, colorOf = null } = {}) {
            k.prism(Array.from({ length: n }, (_, i) => { const t = turn + (i / n) * Math.PI * 2; return [Math.cos(t) * radius, Math.sin(t) * radius]; }), a, b, color, { scale: tip / radius, start, end, colorOf });
        },
        // Rods from point to point, the joints closed by each rod starting a little back.
        chain(points, radius, color, { n = 5, tip = radius } = {}) {
            for (let i = 1; i < points.length; i++) { const t0 = (i - 1) / (points.length - 1), t1 = i / (points.length - 1); k.rod(points[i - 1], points[i], radius + (tip - radius) * t0, color, { n, tip: radius + (tip - radius) * t1 }); }
        },
        // A plank or a block: its two opposite corners; bevel: how much each edge is taken off — by default a little, as
        // a thing made of wood or stone has (Mikko 29.11.2026: "lisätään beveleitä perus elementteihin"): a fortieth of a
        // metre at most, and an eighth of its thinnest side; 0: none. (A box painted side by side keeps its sharp edges.)
        box(x0, y0, z0, x1, y1, z1, color, { bevel = null, top = color, bottom = true, sides = null } = {}) {
            const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, X = Math.abs(x1 - x0) / 2, Z = Math.abs(z1 - z0) / 2;
            if (bevel === null) bevel = sides ? 0 : Math.min(0.03, 0.15 * Math.min(2 * X, 2 * Z, Math.abs(y1 - y0)));
            if (bevel < 0.003) {
                const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
                c.forEach((p, i) => { const q = c[(i + 1) % 4]; k.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], sides ? sides[i] : color); });
                k.quad(...c.map(p => [p[0], y1, p[1]]), top);
                if (bottom) k.quad(...c.map(p => [p[0], y0, p[1]]), shade(color, 0.7));
                return;
            }
            const b = Math.min(bevel, X * 0.45, Z * 0.45, (y1 - y0) * 0.45);
            const ring = (y, x, z, c) => [[-x + c, -z], [x - c, -z], [x, -z + c], [x, z - c], [x - c, z], [-x + c, z], [-x, z - c], [-x, -z + c]].map(([px, pz]) => [cx + px, y, cz + pz]);
            k.loft([ring(y0, X - b, Z - b, b * 0.6), ring(y0 + b, X, Z, b), ring(y1 - b, X, Z, b), ring(y1, X - b, Z - b, b * 0.6)], color, { start: bottom ? shade(color, 0.7) : false, end: top, colorOf: (r) => r === 2 ? shade(top, 0.97) : color });
        },
        // An upright board cut to an outline [[x, y], …] (any shape without holes), from z0 to z1 thick.
        plate(outline, z0, z1, color, { side = color } = {}) {
            const tris = triangulate(outline);
            for (let i = 0; i < tris.length; i += 3) for (const z of [z0, z1]) k.tri([...outline[tris[i]], z], [...outline[tris[i + 1]], z], [...outline[tris[i + 2]], z], color);
            outline.forEach((p, i) => { const q = outline[(i + 1) % outline.length]; k.quad([p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1], side); });
        },
        // A stone: a ball made lumpy and sat down — flatter underneath, lighter on top, mossed (top: a colour) where the rain falls.
        rock(c, size, color, seed, { detail = 0, jag = 0.22, flat = 0.4, top = null, topShare = 0.55, under = null, paint = null } = {}) {   // paint(out, colour, middle) → a face's colour, as its own way out says
            if (typeof size === 'number') size = [size, size, size];   // uniform radius, e.g. rubble at the ruins
            const r = rng(seed), [pts, faces] = ball(detail);
            const at = pts.map(([x, y, z]) => {
                const out = 1 + (r() - 0.5) * 2 * jag;
                let h = y * out;
                if (h < -flat) h = -flat + (h + flat) * 0.25;
                return [c[0] + x * out * size[0], c[1] + h * size[1], c[2] + z * out * size[2]];
            });
            for (const [a, b, d] of faces) {
                const m = mean([at[a], at[b], at[d]]);
                let n = norm(cross(sub(at[b], at[a]), sub(at[d], at[a])));
                if ((m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] + (m[2] - c[2]) * n[2] < 0) n = n.map(v => -v);   // (looking out of it)
                const up = n[1];
                let col = shade(color, 0.84 + 0.2 * up + (r() - 0.5) * 0.12);
                if (top !== null && up > 0.35 && r() < topShare) col = mix(col, top, 0.55 + 0.3 * r());
                if (under !== null && up < -0.2) col = mix(col, under, 0.6);
                if (paint) col = paint(n, col, m);
                k.tri(at[a], at[b], at[d], col);
            }
        },
        // A lump of leaves, as the village's trees have them (core/land.js): three rings about a middle, darker underneath.
        lump(c, rx, ry, color, seed, { sides = 7, turn = 0 } = {}) {
            const r = rng(seed), [cx, cy, cz] = c;
            const rings = [[-0.62, 0.8], [0.06, 1], [0.66, 0.7]].map(([up, wide], level) => Array.from({ length: sides }, (_, i) => {
                const a = turn + ((i + level * 0.5) / sides) * Math.PI * 2, out = 0.84 + 0.3 * r();
                return [cx + Math.cos(a) * rx * wide * out, cy + ry * up * (0.9 + 0.2 * r()), cz + Math.sin(a) * rx * wide * out];
            }));
            const face = (up) => shade(color, (0.9 + 0.2 * r()) * (up > 0.7 ? 1.12 : up > 0 ? 1.04 : up < 0 ? 0.74 : 0.95));
            const under = [cx, cy - ry, cz], over = [cx, cy + ry * (0.95 + 0.15 * r()), cz], [a, b, d] = rings;
            for (let i = 0; i < sides; i++) {
                const n = (i + 1) % sides;
                k.tri(under, a[n], a[i], face(-1));
                k.tri(a[i], a[n], b[i], face(0)); k.tri(a[n], b[n], b[i], face(0));
                k.tri(b[i], b[n], d[i], face(0.5)); k.tri(b[n], d[n], d[i], face(0.5));
                k.tri(d[i], d[n], over, face(1));
            }
        },
        // A flat patch lying on the ground (or at y): so many corners, its edge out of round by jag.
        disc(c, radius, color, { n = 12, seed = 1, jag = 0.2, squash = 1, turn = 0 } = {}) {
            const r = rng(seed), ring = Array.from({ length: n }, (_, i) => { const a = turn + (i / n) * Math.PI * 2, out = radius * (1 - jag + 2 * jag * r()); return [c[0] + Math.cos(a) * out, c[1], c[2] + Math.sin(a) * out * squash]; });
            k.fan(c, ring, color);
        },
        // For the ground's shade (draw.js 'shade': what is there, times this colour): a patch of colour fading to nothing at its
        // ragged edge, and a band of it along a path [[x, z], …] fading at its sides and its ends.
        smudge(c, radius, color, { n = 16, seed = 1, jag = 0.18, squash = 1, core = 0.45, turn = 0 } = {}) {
            const r = rng(seed), outs = Array.from({ length: n }, () => 1 - jag + 2 * jag * r());
            const at = (i, f) => { const a = turn + (i % n) / n * Math.PI * 2; return [c[0] + Math.cos(a) * radius * f * outs[i % n], c[1], c[2] + Math.sin(a) * radius * f * outs[i % n] * squash]; };
            for (let i = 0; i < n; i++) { k.triC([c, at(i, core), at(i + 1, core)], [color, color, color]); k.quadC([at(i, core), at(i, 1), at(i + 1, 1), at(i + 1, core)], [color, 0xffffff, 0xffffff, color]); }
        },
        band(path, width, color, { y = 0.02, soft = 0.45 } = {}) {
            const last = path.length - 1, pts = path.map((p, i) => {
                const a = path[Math.max(0, i - 1)], b = path[Math.min(last, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, w = (typeof width === 'function' ? width(i / last) : width) / 2;
                return { p, n: [-dz / l * w, dx / l * w], c: i === 0 || i === last ? 0xffffff : color };
            });
            const lanes = [-1, -soft, soft, 1], P = (q, f) => [q.p[0] + q.n[0] * f, y, q.p[1] + q.n[1] * f], C = (q, l) => (l === 0 || l === 3 ? 0xffffff : q.c);
            for (let i = 1; i < pts.length; i++) for (let l = 1; l < 4; l++) k.quadC([P(pts[i - 1], lanes[l - 1]), P(pts[i], lanes[l - 1]), P(pts[i], lanes[l]), P(pts[i - 1], lanes[l])], [C(pts[i - 1], l - 1), C(pts[i], l - 1), C(pts[i], l), C(pts[i - 1], l)]);
        },
        // A line drawn on a face: face(x, y) → where on the face a point of its own (flat) picture is, in the frame.
        ribbon(path, width, face, color) {
            const h = width / 2;
            for (let i = 1; i < path.length; i++) {
                const [ax, ay] = path[i - 1], [bx, by] = path[i], len = Math.hypot(bx - ax, by - ay);
                if (len < 1e-6) continue;
                const dx = (bx - ax) / len, dy = (by - ay) / len, nx = -dy * h, ny = dx * h, ex = dx * h * 0.7, ey = dy * h * 0.7;
                k.quad(face(ax - ex + nx, ay - ey + ny), face(bx + ex + nx, by + ey + ny), face(bx + ex - nx, by + ey - ny), face(ax - ex - nx, ay - ey - ny), color);
            }
        },
        dot(x, y, radius, face, color, n = 8) {
            const ring = Array.from({ length: n }, (_, i) => face(x + Math.cos(i / n * Math.PI * 2) * radius, y + Math.sin(i / n * Math.PI * 2) * radius));
            k.fan(face(x, y), ring, color);
        },
    };
    return k;
}
