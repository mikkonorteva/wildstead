// Cubic Bézier helpers. A point is [x, y, z] in metres with Y up; a curve is
// four of them. "Plan" means the XZ plane: snapping and crossing are decided
// there, and height is compared separately, so that a flyover does not join
// the street under it.

export const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const planDist = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);

export const straight = (a, b) => [a, lerp(a, b, 1 / 3), lerp(a, b, 2 / 3), b];
// One control point (what the curve tool gives) raised to a cubic.
export const fromQuadratic = (a, q, b) => [a, lerp(a, q, 2 / 3), lerp(b, q, 2 / 3), b];

export function pointAt(c, t) {
    const u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [0, 1, 2].map(i => w[0] * c[0][i] + w[1] * c[1][i] + w[2] * c[2][i] + w[3] * c[3][i]);
}

export function tangentAt(c, t) {
    const u = 1 - t, w = [3 * u * u, 6 * u * t, 3 * t * t];
    return [0, 1, 2].map(i => w[0] * (c[1][i] - c[0][i]) + w[1] * (c[2][i] - c[1][i]) + w[2] * (c[3][i] - c[2][i]));
}

// De Casteljau: the two halves trace exactly the original curve.
export function split(c, t) {
    const ab = lerp(c[0], c[1], t), bc = lerp(c[1], c[2], t), cd = lerp(c[2], c[3], t);
    const abc = lerp(ab, bc, t), bcd = lerp(bc, cd, t), p = lerp(abc, bcd, t);
    return [[c[0], ab, abc, p], [p, bcd, cd, c[3]]];
}

// A box in plan that holds the whole curve (a Bézier never leaves its control points' hull): [x0, z0, x1, z1].
export const bounds = (c) => [Math.min(c[0][0], c[1][0], c[2][0], c[3][0]), Math.min(c[0][2], c[1][2], c[2][2], c[3][2]),
    Math.max(c[0][0], c[1][0], c[2][0], c[3][0]), Math.max(c[0][2], c[1][2], c[2][2], c[3][2])];

// Whether the curve is a straight line, climbing evenly: it needs no more than its ends to be drawn.
export function isStraight(c, eps = 0.02) {
    return dist(c[1], lerp(c[0], c[3], 1 / 3)) < eps && dist(c[2], lerp(c[0], c[3], 2 / 3)) < eps;
}

// Curves through a run of points, one per gap: smooth where the run bends
// gently, a corner where it turns by more than about 40°. Each handle is a
// third of its own gap long, so a short gap beside a long one cannot overshoot.
export function throughPoints(pts, cornerCos = 0.766) {
    const unit = (a, b) => { const x = b[0] - a[0], z = b[2] - a[2], len = Math.hypot(x, z); return len ? [x / len, z / len] : null; };
    const dir = pts.map((p, i) => {
        if (i === 0 || i === pts.length - 1) return null;
        const a = unit(pts[i - 1], p), b = unit(p, pts[i + 1]);
        if (!a || !b || a[0] * b[0] + a[1] * b[1] < cornerCos) return null;
        const len = Math.hypot(a[0] + b[0], a[1] + b[1]);
        return [(a[0] + b[0]) / len, (a[1] + b[1]) / len];
    });
    return pts.slice(0, -1).map((p, i) => {
        const q = pts[i + 1], third = planDist(p, q) / 3, rise = (q[1] - p[1]) / 3;
        const c1 = dir[i] ? [p[0] + dir[i][0] * third, p[1] + rise, p[2] + dir[i][1] * third] : lerp(p, q, 1 / 3);
        const c2 = dir[i + 1] ? [q[0] - dir[i + 1][0] * third, q[1] - rise, q[2] - dir[i + 1][1] * third] : lerp(p, q, 2 / 3);
        return [p, c1, c2, q];
    });
}

export const sample = (c, n = 24) => Array.from({ length: n + 1 }, (_, i) => pointAt(c, i / n));

export function length(c, n = 24) {
    const pts = sample(c, n);
    let sum = 0;
    for (let i = 0; i < n; i++) sum += dist(pts[i], pts[i + 1]);
    return sum;
}

// Distance along the curve ↔ its parameter (which does not run evenly along it).
export function arcTable(c, n = 16) {
    const pts = sample(c, n), at = [0];
    for (let i = 0; i < n; i++) at.push(at[i] + dist(pts[i], pts[i + 1]));
    const total = at[n];
    return { total,
        param(d) {
            if (d <= 0) return 0;
            if (d >= total) return 1;
            let i = 1;
            while (at[i] < d) i++;
            return (i - 1 + (d - at[i - 1]) / (at[i] - at[i - 1])) / n;
        },
        distance(t) {
            if (t <= 0) return 0;
            if (t >= 1) return total;
            const i = Math.floor(t * n);
            return at[i] + (at[i + 1] - at[i]) * (t * n - i);
        } };
}

// One cross-section of a curve: the point on the centre line, the way across it (to the left of travel in plan) and the way along.
// across: the way across to use instead, where two stretches share a mitred end.
export function crossAt(c, t, across = null) {
    const p = pointAt(c, t), tan = tangentAt(c, t), len = Math.hypot(tan[0], tan[2]) || 1;
    let n = [-tan[2] / len, tan[0] / len];
    if (across) n = across[0] * n[0] + across[1] * n[1] < 0 ? [-across[0], -across[1]] : across;
    return { p, n, dir: [tan[0] / len, tan[2] / len] };
}
// A place on a cross-section: so far across it (to the left), so far above the centre line.
export const offset = (r, w, lift) => [r.p[0] + r.n[0] * w, r.p[1] + lift, r.p[2] + r.n[1] * w];

// The point of the curve closest to p in plan.
export function nearest(c, p, n = 48) {
    const pts = sample(c, n);
    let best = { dist: Infinity, t: 0, point: pts[0] };
    for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[2] - a[2], len2 = dx * dx + dz * dz;
        const u = len2 ? Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[2] - a[2]) * dz) / len2)) : 0;
        const q = lerp(a, b, u), d = planDist(q, p);
        if (d < best.dist) best = { dist: d, t: (i + u) / n, point: q };
    }
    return best;
}

// Where two curves cross in plan: the parameter and the point on each (the
// points differ in height when one passes over the other).
export function crossings(c1, c2, n = 32) {
    const p1 = sample(c1, n), p2 = sample(c2, n), found = [];
    for (let i = 0; i < n; i++) {
        const a1 = p1[i], rx = p1[i + 1][0] - a1[0], rz = p1[i + 1][2] - a1[2];
        for (let j = 0; j < n; j++) {
            const a2 = p2[j], sx = p2[j + 1][0] - a2[0], sz = p2[j + 1][2] - a2[2];
            const denom = rx * sz - rz * sx;
            if (Math.abs(denom) < 1e-12) continue;
            const qx = a2[0] - a1[0], qz = a2[2] - a1[2];
            const u = (qx * sz - qz * sx) / denom, v = (qx * rz - qz * rx) / denom;
            if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
            found.push({ t1: (i + u) / n, t2: (j + v) / n, p1: lerp(a1, p1[i + 1], u), p2: lerp(a2, p2[j + 1], v) });
        }
    }
    return found;
}
