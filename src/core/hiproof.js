// A hipped roof over any outline (Kuukan City's own: a house is whatever shape its owner drew). The outline is
// shrunk — every wall moving in at the same speed — until nothing is left of it, and what each wall sweeps on the
// way is a slope of the roof: so far in, so high. Corners that meet end a wall (a hip comes to a ridge); a corner
// that turns the other way and runs into a wall across from it parts the outline in two (a valley, and two ridges).
//   hipRoof(outline) → { faces: [[[x, z, t] ×3 or ×4]…], top } — t: how far in a point is (its height, times the pitch);
//                       top: the furthest in any of it gets — or null where nothing sound comes of the outline.
// Small outlines only (every corner is tried against every wall at every step).
const EPS = 1e-6;

const area2 = (ring) => ring.reduce((s, v, i) => { const w = ring[(i + 1) % ring.length]; return s + v.p[0] * w.p[1] - w.p[0] * v.p[1]; }, 0);

// Where the corners of a ring go: each along the line between its two walls, as fast as keeps it on both.
function aim(ring) {
    const n = ring.length;
    for (let i = 0; i < n; i++) {
        const a = ring[(i + n - 1) % n].out.n, b = ring[i].out.n, k = Math.max(1e-4, 1 + a[0] * b[0] + a[1] * b[1]);
        ring[i].v = [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
        const da = ring[(i + n - 1) % n].out.d, db = ring[i].out.d;
        ring[i].reflex = da[0] * db[1] - da[1] * db[0] < -1e-9;
    }
}

export function hipRoof(outline) {
    let pts = outline.map(p => [p[0], p[1]]);
    const signed = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
    if (Math.abs(signed) < 1) return null;
    if (signed < 0) pts.reverse();   // anticlockwise from here on: inward is to the left of every wall
    pts = pts.filter((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-4; });
    if (pts.length < 3) return null;
    const first = pts.map((p, i) => {
        const q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
        return { p: [...p], out: { d, n: [-d[1], d[0]] } };   // out: the wall that leaves this corner — the way it runs, and the way in
    });
    let rings = [first], now = 0;
    const faces = [];
    aim(first);
    for (let step = 0; step < 400 && rings.length; step++) {
        // What happens next, of everything that could.
        let next = null;
        for (const ring of rings) {
            const n = ring.length;
            for (let i = 0; i < n; i++) {
                const a = ring[i], b = ring[(i + 1) % n], d = a.out.d;
                const gap = (b.p[0] - a.p[0]) * d[0] + (b.p[1] - a.p[1]) * d[1], closing = (b.v[0] - a.v[0]) * d[0] + (b.v[1] - a.v[1]) * d[1];
                if (closing < -1e-9) { const t = Math.max(0, -gap / closing); if (!next || t < next.t - EPS) next = { t, kind: 'end', ring, i }; }   // a wall come to nothing
                if (!a.reflex) continue;
                for (let j = 0; j < n; j++) {   // a corner that turns outward, against every wall but its own two
                    if (j === i || (j + 1) % n === i) continue;
                    const w = ring[j], e = ring[(j + 1) % n], nn = w.out.n, off = (a.p[0] - w.p[0]) * nn[0] + (a.p[1] - w.p[1]) * nn[1], rate = 1 - (a.v[0] * nn[0] + a.v[1] * nn[1]);
                    if (off < -1e-7 || rate < 1e-9) continue;
                    const t = Math.max(0, off / rate), at = [a.p[0] + a.v[0] * t, a.p[1] + a.v[1] * t], wd = w.out.d;
                    const from = [w.p[0] + w.v[0] * t, w.p[1] + w.v[1] * t], to = [e.p[0] + e.v[0] * t, e.p[1] + e.v[1] * t];
                    const along = (at[0] - from[0]) * wd[0] + (at[1] - from[1]) * wd[1], long = (to[0] - from[0]) * wd[0] + (to[1] - from[1]) * wd[1];
                    if (along < -1e-5 || along > long + 1e-5) continue;
                    if (!next || t < next.t - EPS || (next.kind === 'end' && t < next.t + EPS)) next = { t, kind: 'part', ring, i, j };   // (of two at once, the parting first: what is left of it may be nothing at all)
                }
            }
        }
        if (!next || !Number.isFinite(next.t)) return null;
        // Everything moves so far, and every wall leaves a slope behind it.
        const t = next.t;
        for (const ring of rings) {
            const moved = ring.map(v => [v.p[0] + v.v[0] * t, v.p[1] + v.v[1] * t]);
            if (t > EPS) ring.forEach((v, i) => {
                const k = (i + 1) % ring.length, a = [...v.p, now], b = [...ring[k].p, now], c = [...moved[k], now + t], d = [...moved[i], now + t];
                faces.push(Math.hypot(c[0] - d[0], c[1] - d[1]) < 1e-5 ? [a, b, c] : [a, b, c, d]);
            });
            ring.forEach((v, i) => { v.p = moved[i]; });
        }
        now += t;
        const { ring, i } = next, made = [];
        if (next.kind === 'end') made.push(ring.filter((_, k) => k !== (i + 1) % ring.length));   // the wall goes: the corner after it too, and this one takes its wall
        else {
            const n = ring.length, a = ring[i], j = next.j, walk = (from, to) => { const out = []; for (let k = from; ; k = (k + 1) % n) { out.push(ring[k]); if (k === to) break; } return out; };
            // Two outlines of one: the corner in each, with the wall it ran into on one side of it.
            made.push([{ p: [...a.p], out: ring[j].out }, ...((j + 1) % n === (i + n - 1) % n ? [ring[(j + 1) % n]] : walk((j + 1) % n, (i + n - 1) % n))]);
            const rest = walk((i + 1) % n, j);
            made.push([{ p: [...a.p], out: a.out }, ...rest.slice(0, -1), { p: [...rest[rest.length - 1].p], out: ring[j].out }]);
        }
        if (next.kind === 'end') ring[i].out = ring[(i + 1) % ring.length].out;
        rings = rings.filter(r => r !== ring);
        for (const m of made) if (m.length >= 3 && area2(m) > 1e-4) { aim(m); rings.push(m); }
    }
    if (rings.length || !faces.length || faces.some(f => f.some(p => p.some(Number.isNaN)))) return null;
    return { faces, top: now };
}
