// A way laid on the ground, as it is seen (Mikko 30.11.2026: "tohon tiehen pitäis keksiä joku feidaus että näyttää
// istuvalta — nyt se on vain terävä polygoni"): a strip along a line, on the ground as it lies, its own colour in the
// middle and, either side of it, a band where that colour thins out into the grass — so that a way sits in the
// country as a worn track does, and does not lie on it like a cut-out. For the village's lanes and the paths between
// the villages (their edges only: the road itself is core/roads.js's) and for the roads people lay themselves.
//
//   ribbonOf(lines, { half, feather, color, ground, solid, lift, inset, most, keep }) → a THREE.Mesh (or null: nothing to draw)
//     lines: [[[x, z, half?], …], …] — each a way, its points along it (closer than a couple of metres for the ground
//            to be followed); a point's own half, if it has one, is its width there (a way that widens, widens softly)
//     half: how far from its middle its own colour goes, metres; feather: how far beyond that it thins out to nothing
//     solid: whether the middle is drawn too (false: only the bands either side — for a road drawn already)
//     ground(x, z) → the height there; lift: how far over the ground it is laid; most: its colour at its strongest (0…1)
//     keep(x, z, line) → 0…1, how much of it is drawn there (0: not at all — where another way's own surface is)
//     map: a texture laid on it in metres (tile: so many metres a repeat) — gravel(), the roads people lay (Mikko 1.12.2026: "teissä ei ole tekstuuria")
//   gravel() → the gravel of a laid road: a texture that repeats, stones of a few sizes and shades on packed earth
import * as THREE from 'three';

let GRAVEL = null;
export function gravel() {
    if (GRAVEL) return GRAVEL;
    const N = 256, c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d');
    let s = 7; const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
    g.fillStyle = '#d8cdb8'; g.fillRect(0, 0, N, N);
    const dab = (x, y, rx, ry, a, col) => { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, a, 0, Math.PI * 2); g.fillStyle = col; g.fill(); } };   // (wrapped: it repeats without a seam)
    for (let i = 0; i < 900; i++) { const v = 150 + r() * 70; dab(r() * N, r() * N, 3 + r() * 9, 2 + r() * 6, r() * 3, `rgba(${v + 25 | 0},${v + 12 | 0},${v - 15 | 0},0.35)`); }   // the packed earth, uneven
    for (let i = 0; i < 1400; i++) { const v = 120 + r() * 120, k = r() < 0.15 ? 2.6 : 1; dab(r() * N, r() * N, (0.8 + r() * 1.6) * k, (0.6 + r() * 1.2) * k, r() * 3, `rgb(${v | 0},${v * 0.96 | 0},${v * 0.88 | 0})`); }   // stones, a few of them bigger
    for (let i = 0; i < 500; i++) dab(r() * N, r() * N, 0.6 + r() * 0.8, 0.5 + r() * 0.6, 0, 'rgba(70,58,44,0.6)');   // the shadows between
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8;
    return (GRAVEL = map);
}
export function ribbonOf(lines, { half = 1.2, feather = 0.9, color = 0xc2ab84, ground, solid = true, lift = 0.03, inset = 0, most = 1, keep = null, map = null, tile = 2.2 } = {}) {
    let line = null;   // (the one being laid: keep is told which)
    // A corner of it where the ground is not the way's own (Mikko 1.12.2026: "eikö tien reunaa voi pelkästään fadeta —
    // tämä ylimääräinen huntu on turha"): the step of a crag, a block piled by the way, a bank falling off — it does not
    // climb it (that is a veil hung across the thing); it stays at the way's own height, and is nothing there.
    const STEP = 0.35;
    const pos = [], col = [], uv = [], c = new THREE.Color(color), push = (x, z, a, shade = 1, by = null) => {
        if (map) uv.push(x / tile, z / tile);
        let y = ground(x, z);
        if (by !== null && a === 0 && Math.abs(y - by) > STEP) y = by;   // (only its outer edge, where it is nothing already: the way itself still lies on the ground as it is)
        pos.push(x, y + lift, z); col.push(c.r * shade, c.g * shade, c.b * shade, a * most * (keep && a > 0 ? keep(x, z, line) : 1));
    };
    for (line of lines) {
        const pts = densify(line, 1.2);
        if (pts.length < 2) continue;
        // the side at each point: the way across it, the mean of the ways in and out (a bend keeps its width)
        const sides = pts.map((p, i) => {
            const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
            return [-dz / l, dx / l];
        });
        // across: [offset, alpha] — the band outside, the middle, the band on the other side. A point's fourth number
        // is where the way drawn already ends there (solid: false): wider than that, up to its own half, the band is
        // the way's own colour — where a lane narrows all at once, it narrows over some metres
        const across = (pt) => {
            const inner = pt[3] ?? pt[2] ?? half, v = Math.max(pt[2] ?? half, inner);
            return solid ? [[-v - feather, 0], [-v + inset, 1], [v - inset, 1], [v + feather, 0]]
                : [[-v - feather, 0], [-v + inset, 1], [-inner + inset, 1], null, [inner - inset, 1], [v - inset, 1], [v + feather, 0]];
        };
        const P = (pt, s, o) => [pt[0] + s[0] * o[0], pt[1] + s[1] * o[0], o[1]];
        const strip = (p, sp, ap, q, sq, aq, shade) => {
            const gp = ground(p[0], p[1]), gq = ground(q[0], q[1]);   // (the way's own height, at its middle: what its sides keep to)
            for (let k = 0; k + 1 < ap.length; k++) {
                if (!ap[k] || !ap[k + 1]) continue;
                const a = P(p, sp, ap[k]), b = P(p, sp, ap[k + 1]), d = P(q, sq, aq[k]), e = P(q, sq, aq[k + 1]);
                for (const [t, by] of [[a, gp], [b, gp], [e, gq], [a, gp], [e, gq], [d, gq]]) push(t[0], t[1], t[2], shade, by);
            }
        };
        for (let i = 0; i + 1 < pts.length; i++) strip(pts[i], sides[i], across(pts[i]), pts[i + 1], sides[i + 1], across(pts[i + 1]), 0.94 + 0.08 * (((i * 7919) % 13) / 13));
        // its ends: not cut off square, but thinned out beyond them, as far again as its sides are
        for (const [i, j] of [[0, 1], [pts.length - 1, pts.length - 2]]) {
            const p = pts[i], dx = p[0] - pts[j][0], dz = p[1] - pts[j][1], l = Math.hypot(dx, dz) || 1, out = [p[0] + dx / l * feather, p[1] + dz / l * feather, ...p.slice(2)];
            const v = Math.max(p[2] ?? half, p[3] ?? p[2] ?? half), row = [[-v - feather, 0], [-v + inset, 1], [v - inset, 1], [v + feather, 0]];
            strip(p, sides[i], row, out, sides[i], row.map(([o]) => [o, 0]), 1);
        }
    }
    if (!pos.length) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: pos.length / 3 }, () => [0, 1, 0]).flat(), 3));   // (lit as the ground under it is: from above)
    if (map) geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, map, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 2; mesh.frustumCulled = false; mesh.receiveShadow = false;
    return mesh;
}
// A line with a point at least every `step` metres along it (a third number on its points, if they have one, goes
// along with them).
export function densify(line, step) {
    const out = [];
    for (let i = 0; i < line.length; i++) {
        if (i === 0) { out.push(line[0]); continue; }
        const a = line[i - 1], b = line[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
        for (let k = 1; k <= n; k++) { const t = k / n, p = []; for (let c = 0; c < Math.min(a.length, b.length); c++) p.push(a[c] + (b[c] - a[c]) * t); out.push(p); }
    }
    return out;
}
