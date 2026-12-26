// The ground between its blocks (Mikko 29.11.2026: "korkeuserot voisivat olla hieman viistetyt"). The land is kept
// in blocks, a whole metre high each (terrain.js, eco.js) — and that is what one digs, and what the rules count in.
// But earth does not stand in steps: where the blocks round a corner differ by no more than a little, the corner is
// drawn — and walked on — at a local average, so that the ground runs up in a slope. Where they differ by more, or where
// somebody has dug or piled, or where it is rock, the corner is left sharp: each block keeps its own height there,
// and a wall stands between them. So what is natural is soft, and what was made — or is stone — is square.
//
// Rules and numbers only: nothing here knows about the screen (landmesh.js and wildland.js draw by it).
//
//   cornerOf(a, b, c, d, cell, limit)  the four blocks round a corner (a: x−z−, b: x+z−, c: x−z+, d: x+z+), metres
//                                      → [y, nx, ny, nz] its height and which way the ground faces there | null: sharp
//   onQuad(y, u, v)                    y: a block's corner heights [x0z0, x1z0, x0z1, x1z1]; u, v: 0…1 across it
//                                      → how high its top is there (cut corner to corner, x0z0–x1z1, as it is drawn)
//   topOf(x0, z0, x1, z1, k, h)        a block's top, as six corners of two triangles: [[x, y, z, nx, ny, nz], …]
//                                      (k: its four corners, each cornerOf's answer; h: its own height)
//   wallOf(P, Q, aP, aQ, bP, bQ, y0, y1) the wall on the edge P → Q ([x, z] each) between a block whose top is at
//                                      aP…aQ there and the next, lower, at bP…bQ: the part of it between the levels
//                                      y0 and y1, as corners of triangles [[x, y, z], …] (none: nothing shows there)
export function cornerOf(a, b, c, d, cell, limit) {
    if (Math.max(a, b, c, d) - Math.min(a, b, c, d) > limit) return null;
    const gx = (b + d - a - c) / (2 * cell), gz = (c + d - a - b) / (2 * cell), l = Math.hypot(gx, 1, gz);
    return [(a + b + c + d) / 4, -gx / l, 1 / l, -gz / l];
}

// Ease the one-metre steps in untouched soil. Read a border as wide as the filter so that
// neighbouring pieces agree, even when only one of them has been drawn. The original heights
// decide which edges are cliffs throughout. Neither shore, rock nor cliff can pull a slope across it.
export function soilCorners(x0, z0, size, height, stone, drop) {
    const passes = 2, n = size + 1 + 2 * passes;
    const base = new Float32Array(n * n), fixed = new Uint8Array(n * n);
    for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) {
        const ix = x0 + x - passes - 1, iz = z0 + z - passes - 1, i = z * n + x;
        base[i] = height(ix, iz);
        fixed[i] = base[i] < 0 || stone(ix, iz);
    }
    const cliff = (i, j) => Math.abs(base[i] - base[j]) >= drop;
    let h = base;
    for (let p = 1; p <= passes; p++) {
        const next = new Float32Array(n * n);
        for (let z = p; z < n - p; z++) for (let x = p; x < n - p; x++) {
            const i = z * n + x, y = base[i];
            if (fixed[i] || fixed[i - 1] || fixed[i + 1] || fixed[i - n] || fixed[i + n] ||
                cliff(i, i - 1) || cliff(i, i + 1) || cliff(i, i - n) || cliff(i, i + n)) {
                next[i] = y;
                continue;
            }
            const mean = (h[i] + h[i - 1] + h[i + 1] + h[i - n] + h[i + n]) / 5;
            // Keep narrow crests and hollows. Leave the last few centimetres flat so landmesh
            // can still draw the flats in strips and building sites stay level.
            next[i] = Math.abs(mean - y) < 0.045 ? y : Math.max(y - 0.45, Math.min(y + 0.45, mean));
        }
        h = next;
    }
    // A diagonal 0/1/1/2 is a ramp. Only a drop across a shared edge leaves both its ends square.
    const corners = new Float32Array(size * size * 4);
    for (let z = 0; z < size; z++) for (let x = 0; x < size; x++) {
        const i = (z + passes) * n + x + passes;
        if (cliff(i, i + 1) || cliff(i, i + n) || cliff(i + 1, i + n + 1) || cliff(i + n, i + n + 1)) continue;
        const v = Math.min(base[i], base[i + 1], base[i + n], base[i + n + 1]) < 0 ? base : h;
        corners.set(cornerOf(v[i], v[i + 1], v[i + n], v[i + n + 1], 1, Infinity), (z * size + x) * 4);
    }
    // A soft normal always points up. A zero y component marks an unshared corner.
    return (ix, iz) => {
        const i = ((iz - z0) * size + ix - x0) * 4;
        return corners[i + 2] ? [corners[i], corners[i + 1], corners[i + 2], corners[i + 3]] : null;
    };
}

export const onQuad = (y, u, v) => (u >= v ? y[0] + (y[1] - y[0]) * u + (y[3] - y[1]) * v : y[0] + (y[2] - y[0]) * v + (y[3] - y[2]) * u);

const TRIS = [[0, 2, 3], [0, 3, 1]];
export function topOf(x0, z0, x1, z1, k, h) {
    const P = [[x0, k[0] ? k[0][0] : h, z0], [x1, k[1] ? k[1][0] : h, z0], [x0, k[2] ? k[2][0] : h, z1], [x1, k[3] ? k[3][0] : h, z1]], out = [];
    for (const t of TRIS) {
        const a = P[t[0]], b = P[t[1]], c = P[t[2]], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        for (const i of t) out.push(k[i] ? [P[i][0], P[i][1], P[i][2], k[i][1], k[i][2], k[i][3]] : [P[i][0], P[i][1], P[i][2], nx, ny, nz]);   // (a soft corner is shaded as the slope; a sharp one as its own face)
    }
    return out;
}
export const level = (k, h) => k.every(c => !c || c[0] === h);

// A shape in (along the edge, up) cut to what of it lies on one side of a level.
function cut(shape, y, above) {
    const out = [];
    for (let i = 0; i < shape.length; i++) {
        const a = shape[i], b = shape[(i + 1) % shape.length], ina = above ? a[1] >= y : a[1] <= y, inb = above ? b[1] >= y : b[1] <= y;
        if (ina) out.push(a);
        if (ina !== inb) { const t = (y - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * t, y]); }
    }
    return out;
}
export function wallOf(P, Q, aP, aQ, bP, bQ, y0 = -Infinity, y1 = Infinity) {
    let shape = [[0, bP], [0, aP], [1, aQ], [1, bQ]];
    if (y0 > -Infinity) shape = cut(shape, y0, true);
    if (y1 < Infinity && shape.length) shape = cut(shape, y1, false);
    const out = [], at = (p) => [P[0] + (Q[0] - P[0]) * p[0], p[1], P[1] + (Q[1] - P[1]) * p[0]];
    for (let i = 1; i + 1 < shape.length; i++) {
        const a = shape[0], b = shape[i], c = shape[i + 1];
        if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) < 1e-6) continue;   // (no area: nothing to draw)
        out.push(at(a), at(b), at(c));
    }
    return out;
}
