// How each thing looks in a bag: a small drawing of it on a 24 × 24 square, drawn in the same line as the signs
// (relics.js) — a light outline round a fill of the thing's own colour, a darker shade for what is cut into it, and a
// highlight where the light falls. (Only the screen uses this.)
//
// A drawing is of a kind of thing, not of one thing: hedge berries, currants and nightberries are one berry in three
// colours. What is made is drawn as the way it was made — jam a jar, a pie a pie, grilled a skewer, smoked a strip on
// a string, soup a bowl, stew a pot, a tonic a vial, dried a string of them, planks a stack of planks — in the colour
// of what it was made of. A fine thing (tier 3) gives a little light of its own; a thing of the old world is never
// quite where it is drawn, as if seen through bad glass.
//
//   iconOf(id)     → the thing's drawing, as SVG markup (an id nobody knows gets a plain diamond)
//   drawingOf(id)  → the name of the drawing a thing is given, or null if it has none
import { THINGS } from './things.js';

// ---------- colour ----------
const INK = '#0a1119', WHITE = '#ffffff';
const rgbOf = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hexOf = (c) => '#' + c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => { const x = rgbOf(a), y = rgbOf(b); return hexOf(x.map((v, i) => v + (y[i] - v) * k)); };
const lightness = (h) => { const [r, g, b] = rgbOf(h); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
// A colour as a drawing uses it: its fill, its line (always light enough to be seen on the dark of a panel), the deep
// shade of what is cut into it, and the highlight.
const tones = new Map();
const T = (c) => {
    if (!tones.has(c)) {
        let k = 0.38;
        while (lightness(mix(c, WHITE, k)) < 0.6 && k < 0.9) k += 0.04;
        tones.set(c, { c, fill: mix(c, INK, 0.2), line: mix(c, WHITE, k), deep: mix(c, INK, 0.58), hi: mix(c, WHITE, 0.72) });
    }
    return tones.get(c);
};
// What things are made of, besides themselves.
const WOOD = '#a8743f', IRON = '#8c97a3', DARKIRON = '#5b6672', BRASS = '#d2a744', COPPER = '#e0813f', BONE = '#e6dcc4', LEATHER = '#a0673a', CLOTH = '#e4d5b0',
    CLAY = '#bd7f55', GLASS = '#7fd3e6', STONE = '#8f8c85', EARTH = '#7a5532', GRASS = '#6cb33e', LEAF = '#5fae4a', FLAME = '#ff8a2a', EMBER = '#ffc24a',
    CYAN = '#4de2ff', VIOLET = '#c08bff', CORD = '#cdb98a', CORK = '#c0925e', CRUST = '#dba65a', PITCH = '#3b3430';

// ---------- the pieces a drawing is made of ----------
const f = (v) => String(Math.round(v * 100) / 100);
const at = (o) => Object.entries(o).filter(([, v]) => v != null).map(([k, v]) => ` ${k}="${v}"`).join('');
// a shape, filled and outlined in a tone (or with o's fill and stroke instead)
const sh = (t, d, o = {}) => `<path d="${d}"${at({ fill: t.fill, stroke: t.line, ...o })}/>`;
// a line in one of a tone's colours
const ln = (t, d, w = 1.1, key = 'deep') => `<path d="${d}" fill="none" stroke="${t[key]}" stroke-width="${w}"/>`;
// a filled shape with no outline
const fl = (colour, d, op = null) => `<path d="${d}" fill="${colour}" stroke="none"${op ? ` fill-opacity="${op}"` : ''}/>`;
const ci = (t, cx, cy, r, o = {}) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"${at({ fill: t.fill, stroke: t.line, ...o })}/>`;
const ov = (t, cx, cy, rx, ry, o = {}) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}"${at({ fill: t.fill, stroke: t.line, ...o })}/>`;
const dot = (colour, cx, cy, r, op = null) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${colour}" stroke="none"${op ? ` fill-opacity="${op}"` : ''}/>`;
// a rod, a handle, a wire: a thick line in the tone's fill with its outline round it
const tube = (t, d, w, edge = 1.5) => `<path d="${d}" fill="none" stroke="${t.line}" stroke-width="${f(w + 2 * edge)}"/><path d="${d}" fill="none" stroke="${t.fill}" stroke-width="${f(w)}"/>`;
// light thrown round something that shines
const halo = (cx, cy, r, colour, k = 1) => [[1, 0.1], [0.72, 0.13], [0.46, 0.2]].map(([s, o]) => dot(colour, cx, cy, r * s, f(o * k))).join('');
// a four-pointed glint
const glint = (colour, cx, cy, r) => fl(colour, `M${f(cx)} ${f(cy - r)}Q${f(cx)} ${f(cy)} ${f(cx + r)} ${f(cy)}Q${f(cx)} ${f(cy)} ${f(cx)} ${f(cy + r)}Q${f(cx)} ${f(cy)} ${f(cx - r)} ${f(cy)}Q${f(cx)} ${f(cy)} ${f(cx)} ${f(cy - r)}Z`);
const mirror = (m) => `<g transform="matrix(-1 0 0 1 24 0)">${m}</g>`;
const turn = (deg, m, cx = 12, cy = 12) => `<g transform="rotate(${deg} ${cx} ${cy})">${m}</g>`;
const poly = (pts) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
// a closed line through points, smoothed (Catmull-Rom, as curves)
const smooth = (pts) => {
    const n = pts.length, P = (i) => pts[(i + n) % n];
    let d = `M${f(P(0)[0])} ${f(P(0)[1])}`;
    for (let i = 0; i < n; i++) {
        const [a, b, c, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
        d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
    }
    return d + 'Z';
};
// points round a centre, each at its own distance
const ring = (cx, cy, radii, turnBy = 0) => radii.map((r, i) => { const a = turnBy + (i / radii.length) * Math.PI * 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
// a cog: so many teeth between two radii
const cog = (cx, cy, out, root, teeth, turnBy = 0) => {
    const pts = [], p = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) { const a = turnBy + i * p; for (const [k, r] of [[-0.3, root], [-0.17, out], [0.17, out], [0.3, root]]) pts.push([cx + r * Math.cos(a + k * p), cy + r * Math.sin(a + k * p)]); }
    return poly(pts);
};
// straight strands across an ellipse (a lattice, a net): at offsets s from its middle, slanted by ±45°
const strands = (cx, cy, rx, ry, offsets, slant) => offsets.map(s => {
    const u = [Math.SQRT1_2, slant * Math.SQRT1_2], v = [Math.SQRT1_2, -slant * Math.SQRT1_2], h = Math.sqrt(Math.max(0, rx * rx - s * s)), k = ry / rx;
    const a = [s * v[0] - h * u[0], s * v[1] - h * u[1]], b = [s * v[0] + h * u[0], s * v[1] + h * u[1]];
    return `M${f(cx + a[0])} ${f(cy + a[1] * k)}L${f(cx + b[0])} ${f(cy + b[1] * k)}`;
}).join('');

// ---------- the drawings ----------
// Each is (t: the tone of the thing's own colour, x: { id, family — of what it was made of —, lit }) → markup.
const D = {
    // --- what grows ---
    berry: (t) => sh(T(LEAF), 'M12.6 5.8c.3-2.5 2.5-4 5.6-3.7c-.4 2.6-2.7 4.1-5.6 3.7z') + ln(T(LEAF), 'M12 6.2c0-1.4.3-2.6 1-3.6', 1.3, 'line')
        + ci(t, 12, 9.9, 3.9) + ci(t, 8.1, 15.5, 4.1) + ci(t, 15.9, 15.5, 4.1)
        + dot(t.hi, 10.5, 8.5, 1) + dot(t.hi, 6.6, 14, 1.1) + dot(t.hi, 14.4, 14, 1.1),
    mushroom: (t, x) => { const stem = T(mix(t.c, '#efe6d6', 0.72)); return (x.lit ? halo(12, 15, 9, t.c, 1.2) : '')
        + sh(stem, 'M9.7 13.8c-.1 2.6-.5 4.9-1.3 6.8h7.2c-.8-1.9-1.2-4.2-1.3-6.8z') + ln(stem, 'M10.1 16.6c1.3.5 2.5.5 3.8 0', 1.1)
        + sh(t, 'M3.4 13.2c0-4.9 3.8-8.8 8.6-8.8s8.6 3.9 8.6 8.8c-2.6 1.1-5.6 1.6-8.6 1.6s-6-.5-8.6-1.6z') + ln(t, 'M5.7 12.3c2 .7 4.1 1 6.3 1s4.3-.3 6.3-1', 1.1)
        + dot(t.hi, 8, 9.4, 1.25) + dot(t.hi, 12.6, 7.2, 1) + dot(t.hi, 16.1, 10.1, 1.1); },
    herb: (t) => ln(t, 'M11.6 21.2c-.3-5.4.2-11 1.5-16.6', 1.5, 'line')
        + sh(t, 'M11.8 18.4c-3.6-.1-6.3-2.4-6.9-5.8c3.5-.1 6.2 2.2 6.9 5.8z') + ln(t, 'M11.3 17.9c-1.7-1.6-3.4-3-5.4-4.6')
        + sh(t, 'M12.1 14.4c3.5-.3 6-2.7 6.4-6.1c-3.4 0-6 2.4-6.4 6.1z') + ln(t, 'M12.6 13.8c1.6-1.6 3.4-3.2 5.2-4.8')
        + sh(t, 'M12.6 10.1c-2.9-.3-5-2.3-5.4-5.1c2.9 0 5 2 5.4 5.1z') + ln(t, 'M12.1 9.6c-1.4-1.3-2.7-2.5-4.1-3.8')
        + sh(t, 'M13.3 6.4c-.2-1.7.4-3.2 1.6-4.1c.6 1.5.1 3-1.6 4.1z'),
    reeds: (t) => { const head = T('#8a5a34'); return ln(t, 'M8.4 21.4c-.3-4.6.1-9 1.3-13.2M15.8 21.4c.3-3.6-.1-7.4-1.4-11.2', 1.5, 'line')
        + sh(t, 'M10.2 21.4c-1.8-3.4-4.6-5.8-7.6-6.6c1.6 2.8 3.8 5 6 6.6z') + sh(t, 'M13.6 21.4c1.6-4.4 4.4-7.6 7.6-8.8c-1.2 3.4-3.6 6.6-6.4 8.8z')
        + ln(t, 'M12 21.4V11', 1.5, 'line') + tube(head, 'M12 6.6v4.6', 2.6) + ln(t, 'M12 2.6v2.4', 1.3, 'line'); },

    // --- what swims, runs and flies ---
    fish: (t, x) => sh(t, 'M8.3 7.9c1.2-2 3.4-3 5.9-2.7l.9 2.2z', { fill: t.deep })
        + sh(t, 'M2.8 12c2.4-3.9 6.3-5.9 10.3-5.3c2 .3 3.7 1.4 4.9 2.8l3.3-2.6c-.8 3.4-.8 6.8 0 10.2l-3.3-2.6c-1.2 1.4-2.9 2.5-4.9 2.8c-4 .6-7.9-1.4-10.3-5.3z')
        + (x.id === 'fish' ? ln(t, 'M11 8.2v7.6M13.7 7.8v8.4M16.3 9.2v5.6', 1.4) : '')
        + ln(t, 'M7.9 9.2c1 1.8 1 3.8 0 5.6') + sh(t, 'M9.8 13.3l2.6 2.1.3-2.4z', { fill: t.deep, 'stroke-width': 1 })
        + (x.lit ? halo(6, 11.1, 5, EMBER, 1.4) + ci(T(EMBER), 6, 11.1, 1.5, { fill: '#fff2b0', 'stroke-width': 1 }) : dot(t.deep, 6, 11.1, 1.1) + dot(t.hi, 5.6, 10.7, 0.4)),
    eel: (t) => tube(t, 'M3.2 19c2.2-3.6 5-4.2 7.4-2.4s5 1.8 6.6-1.4c1.2-2.8 1.2-6.4 3.6-9', 3) + ln(t, 'M6 17.6c1.6-1 3.2-.8 4.6.2', 1, 'hi') + dot(t.deep, 19.8, 7.4, 0.8),
    hare: (t) => sh(t, 'M13.9 9c-1.6-2.4-2.4-5-1.8-7.1c1.7.8 3 3.2 3.6 6.1z', { fill: t.deep })
        + sh(t, 'M3.4 17.3c0-4.2 3.4-7.3 7.8-7.3c1.9 0 3.4.5 4.5 1.4l2.4 3.4c.9 1.4.7 3.2-.5 4.6l-.5 1.4H5.6c-1.4-.9-2.2-2.1-2.2-3.5z')
        + ln(t, 'M9.4 20c-1.6-1.4-2-3.8-.8-5.6')
        + sh(t, 'M14 10.8c.3-2.3 2.3-3.7 4.5-3.4c1.8.3 2.9 1.6 3.2 3l.6 1.4-1.1.9c-.6 1-1.8 1.7-3.1 1.7c-2.5 0-4.5-1.5-4.1-3.6z')
        + sh(t, 'M16.6 8c-.3-2.6.5-5 2-6.3c1.1 1.4 1.1 3.9.3 6.7z') + ln(t, 'M17.4 6.6c-.1-1.4.2-2.6.9-3.4', 1, 'hi')
        + dot(t.hi, 3.6, 15.8, 1.6) + dot(t.deep, 18.7, 10.1, 0.85) + dot(t.deep, 22.4, 11.4, 0.6) + ln(t, 'M15.4 20.4h2.8', 1.4, 'line'),
    bird: (t, x) => sh(t, 'M14.4 13.6l7.6-4.4c.5.1.7.6.5 1.1l-6.6 5.6z', { fill: t.deep })
        + sh(t, 'M5.2 10.8c-.9-.8-1.4-1.9-1.4-3.1c0-1.9 1.5-3.4 3.4-3.4s3.4 1.5 3.4 3.4c0 .8-.2 1.5-.6 2.1c3.5-.6 6.8.8 7.8 3.5c1 2.7-.6 5.6-3.9 6.5c-3.5 1-7.6.2-9.2-2.5c-1.2-2.1-.8-4.7.5-6.5z')
        + sh(t, 'M8.4 13.7c2.7-1.9 6.2-1.7 8.3.6c-2.5 2.3-6 2.3-8.3-.6z', { fill: t.deep }) + ln(t, 'M10.6 14.2l3.4.4M11.4 15.6h3', 1, 'line')
        + sh(T(BRASS), x.id === 'woodcock' ? 'M4 7.1L.6 8.6l3.6.4z' : 'M3.9 7.3l-2.4.9 2.4.8z', { 'stroke-width': 1 }) + (x.id === 'pheasant' ? dot('#ff4a3a', 7.6, 7.6, 1.5) : '') + dot(INK, 6.8, 7.2, 0.8)
        + ln(T(BRASS), 'M9.6 19.6l-.4 2.4M12.6 19.8v2.2', 1.3, 'line'),
    beetle: (t) => { const legs = ln(t, 'M8.6 10.6l-3-1.2-.8-2.2M7.6 14.8l-3.4.2-1.2 1.8M8 18.6l-2.8 1.2-.6 2.2', 1.1, 'line') + ln(t, 'M10.9 6.6c-1.6-.8-2.6-2.3-2.6-4.4', 1.6, 'line');
        return legs + mirror(legs) + ov(t, 12, 7.7, 2.5, 1.8) + ov(t, 12, 10.6, 3.9, 2.2)
            + sh(t, 'M12 12.4c3 0 5.1 2.2 5.1 4.9c0 2.7-2.3 4.4-5.1 4.4s-5.1-1.7-5.1-4.4c0-2.7 2.1-4.9 5.1-4.9z') + ln(t, 'M12 12.6v9') + ln(t, 'M9.2 15.4c.3-1 1-1.6 1.9-1.9', 1.1, 'hi'); },
    moth: (t, x) => { const wing = sh(t, 'M11.2 12.6c-3.6-.4-6.4 1.2-6.8 3.8c1.4 1.8 4.8 1.6 7-1.6z', { fill: t.deep })
            + (x.id === 'lunamoth' ? sh(t, 'M7.4 17.4c-1.2 1.6-1.8 3.4-1.6 4.8c1.4-.8 2.4-2.4 2.8-4.6', { fill: t.deep }) : '')
            + sh(t, 'M11.2 9.2c-2.6-3.4-6.6-5.2-8.8-4.2c-.6 3.2 1.6 6.6 8.6 7.6z') + ln(t, 'M10.6 10.2c-2.2-1.4-4.6-2.4-7-2.8', 1) + ci(t, 6.4, 8.2, 1, { fill: t.hi, stroke: 'none' })
            + ln(t, 'M11.4 7.2c-.6-1.6-1.6-2.7-2.9-3.2', 1.1, 'line');
        return wing + mirror(wing) + ov(T(mix(t.c, '#5a4a3a', 0.35)), 12, 12.4, 1.5, 5.2); },
    dragonfly: (t) => { const w = T(mix(t.c, '#d8f6ff', 0.45)), wings = sh(w, 'M10.9 8.8c-2.4-1.7-6-2.6-8.5-2c.2 1.9 4.4 3.1 8.5 2.8z', { fill: w.deep }) + sh(w, 'M10.9 10.6c-2.7-.2-6.1.8-7.9 2.3c.8 1.7 4.9 1.2 7.9-1.1z', { fill: w.deep })
            + ln(w, 'M9.6 9.1c-1.8-.6-3.8-1-5.6-1M9.6 11.1c-1.8.2-3.6.7-5 1.4', 0.9, 'line');
        return wings + mirror(wings) + tube(t, 'M12 10v11', 1.3) + ov(t, 12, 9.3, 1.7, 2.2) + ci(t, 12, 5.8, 1.9) + dot(t.hi, 11.4, 5.4, 0.6) + dot(t.hi, 12.6, 5.4, 0.6); },
    firefly: (t) => { const body = T('#5c5048'); return halo(12, 16.2, 8, t.c, 1.3) + ov(T(t.c), 12, 16.2, 3.1, 3.7, { fill: mix(t.c, WHITE, 0.35) })
        + ln(body, 'M10.4 5.6c-.8-1.4-1.8-2.4-3-2.8M13.6 5.6c.8-1.4 1.8-2.4 3-2.8', 1.1, 'line') + ci(body, 12, 6.6, 1.8)
        + sh(body, 'M12 8.2c-2.6 0-4 1.8-4 4.4c0 1.4.4 2.4 1.1 3.2L12 14l2.9 1.8c.7-.8 1.1-1.8 1.1-3.2c0-2.6-1.4-4.4-4-4.4z') + ln(body, 'M12 8.4V14', 1, 'line'); },
    bee: (t) => { const w = T(mix(t.c, '#ffffff', 0.4)), wings = ov(w, 7.6, 9.2, 4.2, 2.3, { fill: w.deep, transform: 'rotate(-28 7.6 9.2)' });
        return wings + mirror(wings) + ov(t, 12, 15.4, 3.5, 4.9) + ln(t, 'M8.8 13.6h6.4M8.6 16.2h6.8M9.4 18.8h5.2', 1.3) + ci(t, 12, 9.6, 2.5) + ci(t, 12, 5.8, 1.8)
            + ln(t, 'M11.2 4.4c-.4-1-1.2-1.8-2.2-2M12.8 4.4c.4-1 1.2-1.8 2.2-2', 1.1, 'line') + dot(t.hi, 10.8, 14, 0.7); },

    // --- what is cut, dug and picked up ---
    log: (t) => { const cut = T(mix(t.c, '#f0d6a8', 0.5)); return sh(t, 'M13.3 6.9l.9-3.2 1.7.4-.5 2.8', { 'stroke-width': 1.3 })
        + sh(t, 'M7 6.6h10.4a3.6 5.4 0 0 1 0 10.8H7z') + ln(t, 'M10.8 9.2h5M12.2 12.2h6.4M10.4 15h4.4')
        + ov(cut, 7, 12, 3.6, 5.4) + ov(cut, 7, 12, 2, 3, { fill: 'none', stroke: cut.deep, 'stroke-width': 1 }) + dot(cut.deep, 7, 12, 0.75); },
    pebbles: (t) => { const a = T(mix(t.c, '#d6c0a0', 0.45)), b = T(mix(t.c, '#6a8090', 0.4)); return ov(a, 12.4, 9.4, 4.4, 3)
        + ov(b, 16.6, 16, 4.2, 3) + ov(t, 8, 15.8, 5.2, 3.6) + ln(t, 'M4.8 14.6c.8-.9 2-1.5 3.4-1.6', 1.1, 'hi') + ln(a, 'M10.2 8c.6-.7 1.4-1.1 2.4-1.2', 1, 'hi') + ln(b, 'M15 14.6c.6-.6 1.4-.9 2.2-1', 1, 'hi'); },
    flint: (t) => sh(t, 'M5 19.2L3.8 12.2l4.7-7.8 8 1.6 3.9 7.6-5.6 6.6z') + fl(mix(t.c, WHITE, 0.25), 'M8.5 4.4l8 1.6.3 5.8-5.7.3z') + fl(t.deep, 'M11.1 12.1l4.1 7.1-10.2 0-1.2-7z')
        + ln(t, 'M8.5 4.4l2.6 7.7 5.7-.3M11.1 12.1l-7.3.1M11.1 12.1l4.1 7.1M16.8 11.8l3.6 1.8', 1.1, 'line') + sh(t, 'M5 19.2L3.8 12.2l4.7-7.8 8 1.6 3.9 7.6-5.6 6.6z', { fill: 'none' }),
    crystal: (t) => { const one = () => sh(t, 'M9.8 20.4V7.4L12 3.8l2.2 3.6v13z', { stroke: 'none' }) + fl(t.hi, 'M12 3.8l2.2 3.6v13H12z', '0.55') + ln(t, 'M12 3.8v16.6M9.8 7.4h4.4', 1, 'line') + sh(t, 'M9.8 20.4V7.4L12 3.8l2.2 3.6v13z', { fill: 'none' });
        return turn(-30, one(), 10, 20.5) + turn(28, one(), 14, 20.5) + one() + sh(T(STONE), 'M3.6 20.6c2-1.8 5-2.6 8.4-2.6s6.4.8 8.4 2.6z') + glint(WHITE, 17.6, 5.6, 1.6); },
    tektite: (t) => sh(t, 'M12 2.8c2.4 4.6 6.3 7.7 6.3 12.1a6.3 6.3 0 0 1-12.6 0c0-4.4 3.9-7.5 6.3-12.1z') + ci(t, 13.8, 15.6, 1, { fill: t.deep, 'stroke-width': 1 })
        + ci(t, 10.2, 17.6, 0.7, { fill: t.deep, 'stroke-width': 0.9 }) + ci(t, 12.6, 11.4, 0.6, { fill: t.deep, 'stroke-width': 0.9 }) + ln(T(VIOLET), 'M8.6 15.6c-.1-2.2.8-4.4 2.2-6.4', 1.3, 'line'),
    lump: (t, x) => sh(t, poly([[4.2, 14.8], [5.9, 8.8], [11, 5.3], [17.2, 6.4], [20.4, 11.6], [19.4, 17.8], [13.6, 20.2], [7.4, 18.9]])) + fl(mix(t.c, WHITE, 0.18), 'M11 5.3l6.2 1.1-5.2 4.4-6.1-2z')
        + ln(t, 'M11 5.3l1 5.5 5.2-4.4M12 10.8l-6.1-2M12 10.8l1.6 9.4M12 10.8l8.4.8', 1.05, 'deep')
        + (x.id === 'ore' ? fl('#ff6a4a', 'M8 13l1.6-.8.6 1.4-1.4.8zM15.4 14.2l1.8-.4.2 1.6-1.6.2zM14.6 8.6l1.2-.2.2 1.1-1.2.2zM10.4 16.6l1.2-.4.5 1.2-1.3.3z') : ''),
    skyiron: (t) => { const s = smooth(ring(12, 12.4, [7.3, 6.5, 7.7, 6.9, 7.4, 6.3, 7.1, 6.7, 7.8], -0.3)); return halo(5.4, 13, 6, EMBER, 0.9)
        + sh(t, s) + fl(t.deep, 'M12.2 9.6a1.8 1.3 0 1 0 3.6 0a1.8 1.3 0 1 0-3.6 0zM14.2 15a1.5 1.1 0 1 0 3 0a1.5 1.1 0 1 0-3 0zM9.2 15.6a1.6 1.2 0 1 0 3.2 0a1.6 1.2 0 1 0-3.2 0z', '0.75')
        + ln(T(EMBER), 'M6 9.4c-1.4 2-1.6 4.6-.6 7', 1.6, 'line') + ln(t, 'M14.2 6.6c1.6.2 3 1 3.8 2.2', 1.1, 'hi'); },
    fossil: (t) => { const b = Math.log(8 / 0.9) / (2.6 * Math.PI * 2), r = (a) => 0.9 * Math.exp(b * a), pts = [], ribs = [];
        for (let i = 0; i <= 64; i++) { const a = (i / 64) * 2.6 * Math.PI * 2; pts.push([12 + r(a) * Math.cos(a + 0.9), 12 + r(a) * Math.sin(a + 0.9)]); }
        for (let a = 1.6 * Math.PI * 2; a < 2.6 * Math.PI * 2 - 0.2; a += 0.42) { const ro = r(a) - 0.5, ri = r(a - Math.PI * 2) + 0.5; ribs.push(`M${f(12 + ri * Math.cos(a + 0.9))} ${f(12 + ri * Math.sin(a + 0.9))}L${f(12 + ro * Math.cos(a + 0.9))} ${f(12 + ro * Math.sin(a + 0.9))}`); }
        return ci(t, 12, 12, 8.6) + ln(t, ribs.join(''), 0.9) + ln(t, 'M' + pts.map(([px, py]) => `${f(px)} ${f(py)}`).join('L'), 1.3, 'line') + ln(t, 'M6.4 7.4c1.2-1.3 2.8-2.2 4.6-2.5', 1.1, 'hi'); },
    geode: (t) => { const shell = T('#9a8a78'); return sh(shell, smooth(ring(12, 12, [8.8, 8.2, 8.9, 8.4, 8.7, 8.1, 8.8, 8.3, 8.6, 8.2]))) + ci(t, 12, 12, 6.1, { fill: t.deep })
        + sh(t, poly(ring(12, 12, Array.from({ length: 18 }, (_, i) => (i % 2 ? 3.9 : 5.9)), 0.2)), { 'stroke-width': 1 }) + ci(t, 12, 12, 2.4, { fill: mix(t.c, INK, 0.75), 'stroke-width': 1 })
        + glint(WHITE, 9.8, 9, 1.4) + ln(shell, 'M5.4 7.6c1-1.4 2.4-2.4 4-3', 1.1, 'hi'); },
    sherd: (t) => { const glaze = T('#4f86c6'); return sh(t, 'M3.6 11.2l6.6-6.4 9.8 1.4-.6 8-5.4 5.6-6.6-2.4z') + fl(glaze.fill, 'M5.2 9.6l5-4.8 9.8 1.4-.2 3z') + ln(glaze, 'M5.2 9.6l5-4.8 9.8 1.4', 1, 'line')
        + ln(glaze, 'M7 12.8c2.4-1.4 5.4-1.8 8.4-1.2', 1.3, 'line') + sh(t, 'M7.4 17.4l6.6 2.4.2 1.4-6.8-2.4z', { fill: t.deep, 'stroke-width': 1.2 })
        + sh(t, 'M3.6 11.2l6.6-6.4 9.8 1.4-.6 8-5.4 5.6-6.6-2.4z', { fill: 'none' }); },
    token: (t) => ci(t, 12, 12, 8.4) + ci(t, 12, 12, 6.2, { fill: 'none', stroke: t.deep, 'stroke-width': 1.1 }) + ln(t, 'M12 3.6v1.8M12 18.6v1.8M3.6 12h1.8M18.6 12h1.8', 1.1)
        + ci(t, 12, 12, 2, { fill: INK }) + ln(t, 'M7 8.6c1-1.6 2.6-2.6 4.4-3', 1.1, 'hi') + ln(t, 'M14.8 8.8l1.6 2.4h-3M15.8 8.8v4.2', 1, 'deep'),
    carving: (t) => { const sign = T(VIOLET); return sh(t, 'M5 20.6l.8-13c.2-2.7 2.8-4.7 6.2-4.7s6 2 6.2 4.7l.8 13z') + ln(t, 'M6.6 8.2c.6-2.2 2.6-3.6 5.4-3.6', 1.1, 'hi')
        + ln(T(STONE), 'M3.2 20.8h17.6', 1.5, 'line') + ln(sign, 'M7.6 17.6c1.2-2.4 2.7-3.6 4.4-3.6s3.2 1.2 4.4 3.6M12 7v2.4M8 9.2l2.1 1.4M16 9.2l-2.1 1.4M7.6 12.6h2M16.4 12.6h-2', 1.2, 'line')
        + ci(sign, 12, 12, 1.7, { fill: 'none', 'stroke-width': 1.2 }); },

    // --- what the old world left ---
    scrap: (t) => { const bolt = T(BRASS); return tube(T(DARKIRON), 'M13.8 3.6l4.6 1.4-.6 4.2 3 3.4', 1.4)
        + sh(t, cog(10.2, 13.4, 7.2, 5.4, 8, 0.25)) + ci(t, 10.2, 13.4, 2.3, { fill: INK }) + dot('#c4683a', 6.6, 16.4, 1.1) + dot('#c4683a', 13.4, 10.4, 0.8)
        + ln(t, 'M6.6 10.6c.8-1.2 2-2 3.4-2.3', 1.1, 'hi') + sh(bolt, poly(ring(18.4, 18.2, [2.6, 2.6, 2.6, 2.6, 2.6, 2.6], 0.52)), { 'stroke-width': 1.2 }) + dot(bolt.deep, 18.4, 18.2, 0.9); },
    wire: (t) => { const wood = T(WOOD); return ov(wood, 12, 18.6, 7.6, 2.6) + sh(t, 'M6 5.8h12v12.8H6z') + ln(t, 'M6 8.8l12 1M6 11.8l12 1M6 14.8l12 1', 1)
        + ln(t, 'M7.8 7.4v9.8', 1.1, 'hi') + ov(wood, 12, 5.6, 7.6, 2.6) + ov(wood, 12, 5.6, 2.2, 0.8, { fill: wood.deep, 'stroke-width': 1 }) + tube(t, 'M18 15.6c1.8.2 3.2 1.4 3.4 3.4', 1.1, 1); },
    pane: (t) => sh(t, 'M5.6 4.2l11.6-1.4 1.6 17.4-11.6 1.4z', { fill: t.deep }) + ln(t, 'M8.4 9l4.4-4.6M8.6 13.4l7.4-7.8', 1.3, 'hi') + ln(t, 'M12.6 18.8l4.6-4.8', 1.1, 'line'),
    circuit: (t) => { const trace = T(BRASS), chip = T('#3a4452'); return sh(t, 'M4 4h12.6L20 7.4V20H4z', { fill: t.deep })
        + ln(trace, 'M15 10.4h3V7.6M15 13.6h5M10.4 15v3.4H6.8M9 10.4H6V7.4M12 9V5.8h2.6M13.6 15v5', 1.1, 'line')
        + [[18, 7.6], [6.8, 18.4], [6, 7.4], [14.6, 5.8]].map(([px, py]) => dot(trace.line, px, py, 0.95)).join('')
        + sh(chip, 'M9 9h6v6H9z', { 'stroke-width': 1.2 }) + dot(CYAN, 10.6, 10.6, 0.6); },
    cell: (t) => { const m = T('#5d6b7b'); return halo(12, 13.8, 9, t.c, 0.8) + sh(m, 'M10 2.8h4v2.4h-4z', { 'stroke-width': 1.2 }) + sh(m, 'M7 5.2h10v14.4c0 .9-.7 1.6-1.6 1.6H8.6c-.9 0-1.6-.7-1.6-1.6z') + ln(m, 'M7 8h10', 1.1, 'line')
        + sh(m, 'M9.6 10h4.8v8.6H9.6z', { fill: INK, 'stroke-width': 1 }) + fl(t.c, 'M10.4 16.2h3.2v1.5h-3.2zM10.4 13.8h3.2v1.5h-3.2zM10.4 11.4h3.2v1.5h-3.2z') + ln(m, 'M8.4 6.6v11.6', 1, 'hi'); },
    lens: (t) => { const g = T(GLASS), rim = T(BRASS); return tube(T(LEATHER), 'M14.6 14.6l5.6 5.6', 2.6) + ci(g, 10, 10, 6, { fill: g.deep, stroke: 'none' })
        + ln(g, 'M6.8 9.2c.4-1.4 1.4-2.4 2.8-2.8', 1.4, 'hi') + glint(CYAN, 12.6, 12.4, 1.5) + ci(rim, 10, 10, 6, { fill: 'none', stroke: rim.line, 'stroke-width': 3.6 }) + ci(rim, 10, 10, 6, { fill: 'none', stroke: rim.fill, 'stroke-width': 1.4 }); },
    reader: (t) => { const body = T('#4f5a68'), scr = T(CYAN); return sh(body, 'M6 3.4h12c.8 0 1.5.7 1.5 1.5v14.2c0 .8-.7 1.5-1.5 1.5H6c-.8 0-1.5-.7-1.5-1.5V4.9c0-.8.7-1.5 1.5-1.5z') + ln(body, 'M16.6 3.4V1.8', 1.4, 'line')
        + sh(body, 'M7 5.8h10v7H7z', { fill: '#06141a', 'stroke-width': 1.1 }) + ln(scr, 'M7.8 10.4h1.6l1-2.4 1.4 4 1.2-2.8.8 1.2h2.2', 1.1, 'line') + halo(9.2, 16.6, 3.4, CYAN, 0.8)
        + ci(scr, 9.2, 16.6, 1.5, { 'stroke-width': 1 }) + sh(body, 'M13.6 15.6h3v1h-3zM13.6 17.6h3v1h-3z', { 'stroke-width': 0.8 }); },
    compass: (t) => { const needle = T(CYAN); return ci(t, 12, 2.6, 1.3, { fill: 'none', 'stroke-width': 1.2 }) + ci(t, 12, 12.6, 8) + ci(t, 12, 12.6, 6, { fill: '#08121a', 'stroke-width': 1.1 })
        + ln(t, 'M12 7.4v1.2M12 16.6v1.2M6.8 12.6H8M16 12.6h1.2', 1, 'line')
        + turn(62, fl(needle.c, 'M12 7.6l1.4 5-2.8 0z') + fl(t.hi, 'M12 17.6l1.4-5-2.8 0z') + dot(INK, 12, 12.6, 0.7), 12, 12.6) + ln(t, 'M6.2 8.4c1-1.4 2.4-2.4 4-2.8', 1.1, 'hi'); },

    // --- what is seldom found ---
    truffle: (t) => sh(t, smooth(ring(12, 12.6, [7.4, 6.3, 7.2, 6.4, 7.5, 6.2, 7.1, 6.5, 7.4, 6.2, 7, 6.6]))) + dot(t.deep, 9.2, 14.6, 1) + dot(t.deep, 13.6, 16.2, 0.9) + dot(t.deep, 15.2, 11.6, 0.9)
        + dot(t.deep, 11, 10.4, 0.8) + ln(t, 'M7.2 10.6c.8-1.8 2.4-3 4.4-3.4', 1.2, 'hi') + dot(EMBER, 15.6, 8.6, 0.6, '0.8'),
    sickle: () => turn(-18, tube(T(WOOD), 'M12.4 13.4v8.2', 1.6) + sh(T(IRON), 'M12.4 13.4c-1.6-4.4-.2-8.8 4-10.4 1.4-.5 2.8-.3 3.8.4-3.6.2-6.4 3.4-6.6 8.2-.1.9-.4 1.6-1.2 1.8z')),
    hoe: () => turn(32, tube(T(WOOD), 'M12 3v18.6', 1.6) + sh(T(IRON), 'M12 2.6h6.2c.8 1.6.8 3.2 0 4.8H12z')),
    root: (t) => sh(T(LEAF), 'M12 9.2c-2.8-.8-4.4-3.2-4-6.6c2.6.4 4.2 2.4 4 6.6z') + sh(T(LEAF), 'M12 9.2c2.8-.8 4.4-3.2 4-6.6c-2.6.4-4.2 2.4-4 6.6z')
        + sh(t, 'M12 8.6c3.6 0 6 2.2 6 5.2c0 3.2-3 5-6 8.2c-3-3.2-6-5-6-8.2c0-3 2.4-5.2 6-5.2z') + ln(t, 'M8.8 13.6c.6-1.2 1.6-2 3-2.2', 1.1, 'hi'),
    pod: (t) => sh(t, 'M4.8 6.2c1.2-1.4 3-1.6 4.4-.4c3.8 3 6.8 6.6 9.6 11c.6 1.2.2 2.4-1 2.8c-1 .4-2-.2-2.6-1c-2.6-4-5.6-7.4-9.8-10c-1-.6-1.2-1.6-.6-2.4z')
        + dot(t.hi, 8.2, 8.4, 1.1) + dot(t.hi, 11.6, 11.6, 1.1) + dot(t.hi, 14.6, 15.2, 1.1) + ln(T(LEAF), 'M4.8 6.2c-.8-1-1-2.2-.6-3.4', 1.3, 'line'),
    ear: (t) => ln(t, 'M12 21.8V8.6', 1.4, 'line') + ln(t, 'M12 2.4V.8M9.6 5.4L8.2 3M14.4 5.4L15.8 3M9 9.4L7.2 7.4M15 9.4l1.8-2', 1, 'line')
        + ov(t, 12, 4.8, 1.7, 2.5) + ov(t, 9.8, 8.4, 1.6, 2.4) + ov(t, 14.2, 8.4, 1.6, 2.4) + ov(t, 9.8, 12.6, 1.6, 2.4) + ov(t, 14.2, 12.6, 1.6, 2.4) + ov(t, 12, 10.6, 1.5, 2.3),
    cabbage: (t) => ci(t, 12, 13, 8) + ln(t, 'M12 5.2c-3 2.4-4.6 5.2-4.6 8.6M12 5.2c3 2.4 4.6 5.2 4.6 8.6M6 17.4c2 1.6 4 2.4 6 2.4s4-.8 6-2.4M12 5.2v6', 1.1, 'line'),
    pumpkin: (t) => ov(t, 12, 14, 8.8, 6.8) + ln(t, 'M12 7.4c-2.8 2-2.8 11.2 0 13.4M12 7.4c2.8 2 2.8 11.2 0 13.4M7.2 9.2c-2 3-2 7 0 10M16.8 9.2c2 3 2 7 0 10', 1, 'deep') + tube(T(LEAF), 'M12 7.2c0-1.8.6-3 2-3.8', 1.4, 1),
    haunch: (t) => sh(t, 'M5.2 14.6c-.6-4 1.6-8 5.6-9.6c3.6-1.4 7.4.2 8.4 3.4c1 3.4-1.2 6.6-4.6 8.2c-2.2 1-4.6 1.4-6.4 2.8z') + tube(T(BONE), 'M7.4 17.4l-3 3.4', 1.6),
    pelt: (t) => sh(t, 'M7 4.4c1.6 1 3.4 1 5 0c1.6 1 3.4 1 5 0l1.6 3l-2 1.6c.6 2.6.6 5.2 0 7.8l2 2.2l-2 2.4c-1.4-.8-3-.8-4.6 0c-1.6-.8-3.2-.8-4.6 0l-2-2.4l2-2.2c-.6-2.6-.6-5.2 0-7.8l-2-1.6z'),
    antler: (t) => tube(t, 'M5.4 21.2c.4-4.6 1.6-8.6 4.4-12c2-2.4 4.6-4.2 7.6-5.4', 2) + tube(t, 'M8.4 12.2c2.4-.2 4.8.6 6.8 2.4M11 8.4c.2-2 1-3.6 2.4-4.8M14.8 5.8c2 .6 3.6 1.8 4.6 3.4', 1.4)
        + ov(t, 5.6, 20.6, 2.4, 1.4, { fill: t.deep }) + ln(t, 'M7.4 14.4c.6-2.4 1.6-4.4 3-6', 0.9, 'hi'),
    glassfish: (t, x) => D.fish(t, x) + ln(T(CYAN), 'M9 12h9', 0.8, 'line') + dot(CYAN, 13.4, 12, 1.1),
    starseed: (t) => { const husk = T('#2a2438'); return sh(husk, 'M11 3.2c-4.4 2.4-6.6 5.6-6.6 8.8s2.2 6.4 6.6 8.8c-1.6-2.8-2.4-5.8-2.4-8.8s.8-6 2.4-8.8z')
        + sh(husk, 'M13 3.2c4.4 2.4 6.6 5.6 6.6 8.8s-2.2 6.4-6.6 8.8c1.6-2.8 2.4-5.8 2.4-8.8s-.8-6-2.4-8.8z') + halo(12, 12, 6, CYAN, 1.5)
        + ci(T(t.c), 12, 12, 2, { fill: WHITE, stroke: CYAN, 'stroke-width': 1 }) + ln(T(VIOLET), 'M6.6 9c.4-1.4 1.2-2.6 2.2-3.6', 1, 'line'); },
    shard: (t) => sh(t, 'M9.2 21.6l-1.6-8.8 4.2-10.6 3.6 1.4.8 10-4.4 8z', { fill: t.deep }) + fl(t.fill, 'M11.8 2.2l3.6 1.4.8 10-3.8-.6z') + ln(t, 'M11.8 2.2l.6 10.6-4.8 0M12.4 12.8l-3.2 8.8', 1, 'line')
        + sh(t, 'M9.2 21.6l-1.6-8.8 4.2-10.6 3.6 1.4.8 10-4.4 8z', { fill: 'none' }) + glint(WHITE, 17.8, 6.4, 1.8) + glint(t.hi, 6, 7.6, 1.2) + glint(t.hi, 17, 17.4, 1),
    amber: (t) => { const thing = T(CYAN); return sh(t, 'M12.6 3.2c3.4 1.8 6.8 5.4 6.8 9.8c0 4.4-3.2 7.8-7.4 7.8s-7.4-3.2-7-7.4c.4-4.4 3.4-7.6 7.6-10.2z')
        + fl(t.hi, 'M12.2 6c2.2 1.4 4.4 3.8 4.4 6.6c-2.6.6-5.6-.2-7.6-2c.4-1.8 1.6-3.4 3.2-4.6z', '0.35')
        + halo(12.2, 14, 3, CYAN, 0.9) + ci(thing, 12.2, 14, 1.4, { fill: 'none', 'stroke-width': 1 }) + dot(thing.line, 12.2, 14, 0.55) + ln(t, 'M6.6 12.4c.2-1.8 1-3.4 2.4-4.8', 1.2, 'hi') + glint(WHITE, 16.4, 8.4, 1.2); },
    core: (t) => { const glass = T('#26324a'), cap = T(IRON); return turn(40, halo(12, 13, 5.6, CYAN, 1.2) + sh(glass, 'M8.6 5.6h6.8v10.8a3.4 3.4 0 0 1-6.8 0z')
        + ln(T(CYAN), 'M12 8.4v8.2', 1.6, 'line') + dot(WHITE, 12, 13.2, 0.9) + sh(cap, 'M8.2 3.2h7.6v2.6H8.2z', { 'stroke-width': 1.2 }) + ln(cap, 'M10 3.2V1.8M12 3.2V1.8M14 3.2V1.8', 1, 'line')
        + ln(glass, 'M9.8 7.4v8.4', 0.9, 'hi'), 12, 12); },

    // --- story things ---
    lantern: (t) => { const g = T('#6a5530'); return ln(t, 'M9.4 5.6c0-2.2 1.1-3.4 2.6-3.4s2.6 1.2 2.6 3.4', 1.4, 'line') + sh(t, 'M7.4 7.8l1.6-2.4h6l1.6 2.4z')
        + sh(g, 'M8 7.8h8v9.8H8z', { fill: mix('#6a5530', INK, 0.35) }) + fl(EMBER, 'M11.2 12.6h1.6v3h-1.6z', '0.55') + ln(g, 'M12 12.6v-1.2', 1, 'line') + ln(g, 'M9.4 9.4l1.6 1.6', 1, 'hi')
        + ln(t, 'M8 7.8v9.8M16 7.8v9.8M8 12.6h8', 1.3, 'line') + sh(t, 'M6.8 17.6h10.4l-1 2.6H7.8z'); },
    earhorn: (t) => { const hose = T('#6e4a3a'); return tube(hose, 'M11.8 12c3 0 5.4.6 6.4 2.6s-.2 4.4-2.4 4.8', 1.8) + tube(t, 'M15.6 19.4h-2.4', 1.6)
        + sh(t, 'M2.8 6.2c2.6 1.6 5.6 3.2 9 4.2v3.2c-3.4 1-6.4 2.6-9 4.2c-.8-2-1.2-3.9-1.2-5.8s.4-3.8 1.2-5.8z') + ov(t, 2.9, 12, 1.3, 5.6, { fill: t.deep })
        + ln(t, 'M7.4 8.6v6.8', 1.1) + ln(t, 'M4.6 8.4c1.4.6 2.6 1.2 4 1.8', 1, 'hi'); },
    key: (t) => tube(t, 'M9.6 9.6l9.8 9.8', 2) + tube(t, 'M16.6 16.6l-2.4 2.4M19 19l-1.8 1.8', 1.8) + ci(t, 7, 7, 3.9) + ci(t, 7, 7, 1.6, { fill: INK }) + ln(t, 'M4.6 5.6c.4-.9 1-1.5 1.8-1.9', 1.1, 'hi'),

    // --- food and fuel ---
    flask: (t) => { const g = T(GLASS), cork = T(CORK), d = 'M9.8 5.4h4.4v2.4c2.4.6 4 2.4 4 4.8v6.6c0 1.2-1 2.2-2.2 2.2H8c-1.2 0-2.2-1-2.2-2.2v-6.6c0-2.4 1.6-4.2 4-4.8z';
        return tube(g, 'M18 10.8c2.4 0 3.2 1.8 3.2 3.4s-.8 3.4-3.2 3.4', 1, 1) + sh(g, d, { fill: g.deep }) + fl(t.fill, 'M5.8 13.6h12.4v5.4c0 1.2-1 2.2-2.2 2.2H8c-1.2 0-2.2-1-2.2-2.2z')
            + ln(t, 'M5.8 13.6h12.4', 1, 'line') + sh(g, d, { fill: 'none' }) + sh(cork, 'M9.4 2.6h5.2v2.8H9.4z', { 'stroke-width': 1.2 }) + ln(g, 'M8 11v2M8 15.4v3.4', 1.2, 'hi'); },
    bun: (t) => sh(t, 'M3.4 16.2c0-5 3.8-8.6 8.6-8.6s8.6 3.6 8.6 8.6c0 1.6-1 2.6-2.4 2.6H5.8c-1.4 0-2.4-1-2.4-2.6z')
        + sh(T(mix(t.c, '#fff4dc', 0.75)), 'M5.2 11.6c1.4-2.8 3.9-4.4 6.8-4.4s5.4 1.6 6.8 4.4c-.8.9-1.8.9-2.4.1c-.6 1-1.8 1.2-2.6.2c-.8 1-2.2 1-3 0c-.8 1-2 .8-2.6-.2c-.6.8-1.8.8-2.6-.1z', { 'stroke-width': 1.1 })
        + ln(t, 'M5.6 16.4c.2 1 .8 1.6 1.8 1.6', 1.1, 'hi') + dot('#ff7a5a', 10.2, 9.2, 0.55) + dot('#7ad0ff', 13.4, 8.8, 0.55) + dot('#ffe07a', 15.6, 10.2, 0.55),
    bark: (t) => { const inner = T(mix(t.c, '#f0d6a8', 0.45)); return sh(inner, 'M6.4 19.6c-2.4-4-2-9 1-12.2c2.8-3 7.4-3.8 10.6-2c1.4.8 1.8 2.4.8 3.4c-2.8-1.4-6.4-.8-8.6 1.6c-2 2.2-2.4 5.6-1.2 8.2z')
        + sh(t, 'M6.4 19.6c-1-2.6-.6-5.6 1.2-7.6c2-2.2 5.2-2.8 7.8-1.8c1.2.4 1.4 2 .4 2.6c-1.6-.6-3.6-.2-4.8 1.2c-1.2 1.4-1.4 3.4-.8 5.2z')
        + ln(inner, 'M8.6 8.6c2-1.8 5-2.4 7.6-1.6', 1) + ln(t, 'M8.6 14c.8-1 2-1.6 3.4-1.6', 1, 'hi'); },
    block: (t, x) => { const top = T(x.id === 'sod' ? GRASS : mix(t.c, WHITE, 0.2)), left = T(t.c), right = T(mix(t.c, INK, 0.3));
        return sh(left, 'M3.6 7.6l8.4 4.2v9.6l-8.4-4.2z') + sh(right, 'M20.4 7.6L12 11.8v9.6l8.4-4.2z') + sh(top, 'M12 3.4l8.4 4.2-8.4 4.2-8.4-4.2z')
            + (x.id === 'sod' ? ln(top, 'M3.6 9.4l8.4 4.2 8.4-4.2', 1.4, 'line') + ln(top, 'M9 6.6l.6-1.2M13.6 5.6l.4-1.2M14.8 8.4l.6-1.2', 1, 'deep') + dot(T(STONE).line, 7.2, 15.6, 0.7) + dot(T(STONE).line, 16.6, 16.4, 0.6) + ln(left, 'M6.4 13.2v2.6M9.4 15.4v2.2', 0.9, 'line')
                : ln(left, 'M6 11.4l2.4 1.4-.4 2.4M15.4 13.6l2.6-1.6', 1, 'deep') + ln(top, 'M8.6 6.8l2.4-1.2', 1, 'hi')); },

    // --- made: each way of making has its own form, in the colour of what went into it ---
    string: (t, x) => { const cord = T(CORD), dry = T(mix(t.c, '#7a5a3a', 0.3)), bead = (cx, cy) => (x.family === 'berry' ? ci(dry, cx, cy, 2.5) + ln(dry, `M${f(cx - 1.2)} ${f(cy - 0.4)}c.8.6 1.6.6 2.4 0`, 1, 'deep')
            : x.family === 'mushroom' ? turn(38, sh(dry, `M${f(cx - 2.8)} ${f(cy + 0.4)}a2.8 2.4 0 0 1 5.6 0h-1.8v2.2h-2v-2.2z`), cx, cy)
            : turn(38, sh(dry, `M${f(cx)} ${f(cy - 3)}c1.8 1.4 2.4 3.4 0 6c-2.4-2.6-1.8-4.6 0-6z`) + ln(dry, `M${f(cx)} ${f(cy - 2.4)}v5`, 0.9), cx, cy));
        return ci(cord, 3.6, 3.6, 1.4, { fill: 'none', 'stroke-width': 1.2 }) + ln(cord, 'M4.6 4.6c3.6 2 6 4.4 8 7.6s4.4 6.2 8.4 8.2', 1.2, 'line') + bead(7.4, 6.8) + bead(12, 11.6) + bead(16.8, 16.6); },
    coat: (t) => sh(t, 'M8.6 3.6l-4.4 3-1.8 8.2 2.8.8 1.4-5v9.8h10.8v-9.8l1.4 5 2.8-.8-1.8-8.2-4.4-3L12 6.4z') + ln(t, 'M12 6.4v14', 1.1) + ln(t, 'M7.6 13.4h2.2M14.2 13.4h2.2', 1.1) + dot('#e0c46a', 13.2, 10, 0.5) + dot('#e0c46a', 13.2, 13, 0.5) + ln(T('#e0c46a'), 'M3 15.6l-.8 2.2M4.2 16l.1 2.2M21 15.6l.8 2.2M19.8 16l-.1 2.2', 1, 'line'),
    coil: (t) => tube(t, 'M7 4.6c6-1.6 10 .2 10 1.6S7 7.4 7 9.4s10 .8 10 2.4S7 13 7 15s10 .8 10 2.4S11 20 7 19.4', 1.6, 1.2),
    strawman: (t) => { const w = T(WOOD), s = T('#e0c46a'); return tube(w, 'M12 22V8M3.4 11.4h17.2', 1.3, 1) + sh(t, 'M8.4 9.4L4.8 10.6v2.4l3.4-.6-.6 6h8.8l-.6-6 3.4.6v-2.4l-3.6-1.2z') + ci(s, 12, 6.8, 2.6) + sh(T('#5a4636'), 'M6.8 5.4h10.4l-2.6-1.2-.5-2.2H9.9l-.5 2.2z'); },
    springboots: (t) => { const c = T('#b4c0c8'), one = (x) => sh(t, `M${x} 4h4v6.4l3 1.6c.8.4 1 1 1 1.8h-8z`) + ln(c, `M${x + 0.4} 15.2h6l-6 2h6l-6 2h6l-6 2`, 1.3, 'line'); return one(3) + one(13); },
    jar: (t) => { const g = T(GLASS), cloth = T(CLOTH); return sh(g, 'M6.6 9.4c0-.8.6-1.4 1.4-1.4h8c.8 0 1.4.6 1.4 1.4v9.8c0 1.2-1 2.2-2.2 2.2H8.8c-1.2 0-2.2-1-2.2-2.2z', { fill: t.fill })
        + sh(cloth, 'M8.8 12.8h6.4v3.6H8.8z', { 'stroke-width': 1 }) + ln(cloth, 'M10 14.6h4', 1) + ln(g, 'M8.2 11v2M8.2 17.4v1.8', 1.2, 'hi')
        + sh(cloth, 'M5.4 7c.8-2.4 3.4-3.8 6.6-3.8s5.8 1.4 6.6 3.8l-1.2 1.4c-1.8.4-3.6.6-5.4.6s-3.6-.2-5.4-.6z') + ln(T('#c0503a'), 'M6.6 7.8c3.6.8 7.2.8 10.8 0', 1.2, 'line'); },
    pie: (t) => { const crust = T(CRUST), fill = T(mix(t.c, INK, 0.08)); return sh(crust, 'M2.8 11.8v2.4c0 2.8 4.1 5 9.2 5s9.2-2.2 9.2-5v-2.4', { fill: crust.deep }) + ln(crust, 'M5 16.2v1.2M8.4 17.6v1.2M12 18v1.2M15.6 17.6v1.2M19 16.2v1.2', 1, 'line')
        + ov(crust, 12, 11.8, 9.2, 4.6) + ov(fill, 12, 11.8, 6.8, 3.2, { fill: fill.c, 'stroke-width': 1 }) + dot(fill.hi, 9.6, 10.6, 0.7) + dot(fill.hi, 14.4, 12.8, 0.6)
        + tube(crust, strands(12, 11.8, 6.8, 3.2, [-2.6, 2.6], 1) + strands(12, 11.8, 6.8, 3.2, [-2.6, 2.6], -1), 1, 0.6) + ln(crust, 'M5.6 9.6c1.6-1 3.6-1.6 5.6-1.8', 1.1, 'hi'); },
    skewer: (t) => { const stick = T('#d8b87a'), char = T(mix(t.c, '#4a2a14', 0.25)), piece = (cx, cy) => turn(-45, ov(char, cx, cy, 2.9, 2.3) + ln(char, `M${f(cx - 1)} ${f(cy - 1.8)}v3.6M${f(cx + 1)} ${f(cy - 1.8)}v3.6`, 1.1), cx, cy);
        return tube(stick, 'M3 21L20.6 3.4', 1.1, 1.1) + piece(8.2, 15.8) + piece(12, 12) + piece(15.8, 8.2) + ln(stick, 'M20.6 3.4l.8-.8', 1, 'line'); },
    strip: (t, x) => { const smoked = T(mix(t.c, '#a2481e', 0.5)), smoke = T('#c9d2da'), cord = T(CORD);
        const wisps = x.family === 'fish' ? ln(smoke, 'M19.4 14.4c-1.4-1.6 1.4-2.6 0-4.4s1.2-2.8 0-4.4M4.8 16c-1.2-1.4 1.2-2.4 0-4', 1.1, 'line') : ln(smoke, 'M9.2 21c-1.2-1.4 1.2-2.4 0-4M15 21.6c-1.2-1.4 1.2-2.4 0-4', 1.1, 'line');
        // a fish is hung by its tail; meat is cut in strips and hung over a stick
        if (x.family === 'fish') return wisps + ln(cord, 'M12 1.6v2.6', 1.2, 'line') + turn(-90, sh(smoked, 'M2.8 12c2.4-3.9 6.3-5.9 10.3-5.3c2 .3 3.7 1.4 4.9 2.8l3.3-2.6c-.8 3.4-.8 6.8 0 10.2l-3.3-2.6c-1.2 1.4-2.9 2.5-4.9 2.8c-4 .6-7.9-1.4-10.3-5.3z')
            + ln(smoked, 'M7.9 9.2c1 1.8 1 3.8 0 5.6M11 9.6c2.4.6 5 .4 7 .4', 1.1) + ln(smoked, 'M9 14.6c2.6.6 5.4.4 7.6-.6', 1, 'hi') + dot(smoked.deep, 6, 11.1, 1), 12, 12);
        const meat = T(mix(t.c, '#6e2a14', 0.55)), hang = (x0, long) => sh(meat, `M${x0} 5.2h2.8c.5 ${f(long * 0.3)} .4 ${f(long * 0.65)}-.3 ${f(long)}l-1.1 1.6-1-1.6c-.6-${f(long * 0.35)}-.7-${f(long * 0.65)}-.4-${f(long)}z`)
            + ln(meat, `M${f(x0 + 0.6)} ${f(5.2 + long * 0.3)}l1.6.6M${f(x0 + 0.6)} ${f(5.2 + long * 0.62)}l1.6.6`, 1, 'hi');
        return wisps + hang(4.6, 11) + hang(10.6, 13.4) + hang(16.6, 10) + tube(T(WOOD), 'M2.6 4.6h18.8', 1.4, 1.1); },
    bowl: (t) => { const clay = T(CLAY), soup = T(mix(t.c, '#d8b066', 0.35)), steam = T('#d4dde6'); return ln(steam, 'M8.4 8c-1-1.2 1-2 0-3.4M12 7.4c-1-1.2 1-2 0-3.4M15.6 8c-1-1.2 1-2 0-3.4', 1.1, 'line')
        + sh(clay, 'M2.8 11.4h18.4c0 4.8-4.1 8.6-9.2 8.6s-9.2-3.8-9.2-8.6z') + ov(soup, 12, 11.4, 9.2, 2.4) + dot(LEAF, 9.4, 11.2, 0.8) + dot(LEAF, 14.6, 11.8, 0.7) + dot(soup.hi, 12.4, 10.8, 0.7)
        + ln(clay, 'M5.6 15c1 1.8 2.6 3 4.6 3.4', 1.1, 'hi') + ln(clay, 'M9.4 21.2h5.2', 1.5, 'line'); },
    pot: (t) => { const iron = T(DARKIRON), stew = T(mix(t.c, '#8a4a22', 0.3)), steam = T('#d4dde6'); return tube(T(WOOD), 'M14.6 9.8l4.4-7', 1.4, 1.1)
        + ln(steam, 'M8.6 7c-1-1.2 1-2 0-3.4M12 6.6c-1-1.2 1-2 0-3.4', 1.1, 'line') + ln(iron, 'M4.4 11.6c-2.2 0-2.8 2.8 0 2.8M19.6 11.6c2.2 0 2.8 2.8 0 2.8', 1.4, 'line')
        + sh(iron, 'M4.4 9.8h15.2v7.8c0 1.9-1.6 3.4-3.6 3.4H8c-2 0-3.6-1.5-3.6-3.4z') + ov(stew, 12, 9.8, 7.6, 2.4, { fill: stew.c }) + dot('#ff9a4a', 9.2, 9.6, 0.95) + dot(stew.deep, 14.4, 10.2, 0.9) + dot(LEAF, 11.8, 10.6, 0.65) + dot(stew.hi, 12.6, 8.8, 0.6)
        + ln(iron, 'M6.6 13v4.4', 1.1, 'hi'); },
    vial: (t) => { const g = T(GLASS), cork = T(CORK), d = 'M10.6 5.6h2.8v5.2c2.6.7 4.6 3 4.6 5.8 0 3.3-2.7 6-6 6s-6-2.7-6-6c0-2.8 2-5.1 4.6-5.8z';
        return halo(12, 16.6, 8, t.c, 1.1) + sh(g, d, { fill: g.deep }) + fl(mix(t.c, WHITE, 0.15), 'M6.2 16a5.8 5.8 0 0 0 11.6 0z') + ln(T(t.c), 'M6.2 16h11.6', 1, 'hi') + sh(g, d, { fill: 'none' })
            + sh(cork, 'M10.2 2.8h3.6v2.8h-3.6z', { 'stroke-width': 1.2 }) + dot(WHITE, 10, 18, 0.6) + dot(WHITE, 13.4, 19.2, 0.45) + ln(g, 'M8 14.4c.3-.9.9-1.6 1.6-2', 1.1, 'hi'); },
    planks: (t) => { const end = T(mix(t.c, '#f0d6a8', 0.45)), board = (x, y) => sh(t, `M${x} ${y}h14v3.8H${x}z`) + ln(t, `M${x + 2.2} ${y + 1.9}h4.6M${x + 8.6} ${y + 1.3}h3.6`, 1) + sh(end, `M${x + 14} ${y}h2.4v3.8H${x + 14}z`, { 'stroke-width': 1.3 });
        return board(4.6, 15.8) + board(2.6, 10.4) + board(4.6, 5); },

    // --- tools ---
    snare: (t) => { const wire = T(IRON); return tube(T(WOOD), 'M5.4 21.4l2.4-9', 1.8) + ln(T(EARTH), 'M2.6 21.6h6.4', 1.5, 'line')
        + ln(wire, 'M7.6 12.4c2.4-1.6 4.4-2.4 6.6-2.6', 1.3, 'line') + ci(wire, 17.4, 9.6, 4, { fill: 'none', 'stroke-width': 1.4 }) + ci(wire, 13.6, 9.8, 0.9, { fill: wire.fill, 'stroke-width': 1 }); },
    rod: (t) => { const cane = T('#d8b87a'), iron = T(IRON); return ln(T('#dfe8ee'), 'M19.6 3.6v11.6', 0.8, 'line') + ln(iron, 'M19.6 15.2v2.2a1.4 1.4 0 0 1-2.8 0', 1.2, 'line') + ci(T('#ff5a4a'), 19.6, 11.4, 1.1, { 'stroke-width': 1 })
        + tube(cane, 'M3.6 20.6L19.6 3.6', 1.2, 1.1) + tube(T(CORK), 'M3.6 20.6l3.2-3.4', 2.2) + ci(iron, 8, 17.8, 1.8, { 'stroke-width': 1.2 }) + ln(cane, 'M11 12.8l.8.8M14.6 9l.8.8', 1, 'deep'); },
    axe: (t) => turn(28, tube(T(WOOD), 'M12 21.6V6', 2) + sh(T(IRON), 'M14 4.6v5.8h-3.4c-1.4 0-2.8.8-4 2.2c-1-2-1.4-4.2-1.4-6.2s.4-4.2 1.4-6.2c1.2 1.4 2.6 2.2 4 2.2H14z') + ln(T(IRON), 'M6.6 .8c-.8 2-1.2 4-1.2 5.8s.4 3.8 1.2 5.8', 1.2, 'hi'), 12, 12),
    pickaxe: (t) => turn(-24, tube(T(WOOD), 'M12 21.6V7', 2) + sh(T(IRON), 'M2.6 9c2.8-2.8 5.9-4.2 9.4-4.2s6.6 1.4 9.4 4.2c-2.8-1.2-6-1.8-9.4-1.8s-6.6.6-9.4 1.8z') + sh(T(IRON), 'M10.6 5h2.8v3.4h-2.8z', { 'stroke-width': 1.2 }), 12, 12),
    spade: (t) => turn(32, tube(T(WOOD), 'M9.2 2.6h5.6M12 2.6v10', 1.6) + sh(T(IRON), 'M7.8 12.2h8.4v5.8c0 1.8-1.8 3.4-4.2 4.2-2.4-.8-4.2-2.4-4.2-4.2z') + sh(T(IRON), 'M10.8 10.6h2.4v1.8h-2.4z', { 'stroke-width': 1.1 }) + ln(T(IRON), 'M9.6 13.8v3.6', 1.1, 'hi'), 12, 12),
    crowbar: (t) => turn(-40, tube(t, 'M12 21V6.2c0-2.2 1.6-3.6 3.6-3.6', 1.6) + tube(t, 'M12 21c-.8 0-1.6.6-2 1.4', 1.2)),
    bandage: (t) => sh(t, 'M5 8.2h11.2v9.6H5z') + `<ellipse cx="16.2" cy="13" rx="2.6" ry="4.8" fill="#d8cbb0" stroke="#3a3226" stroke-width="0.7"/>` + ln(t, 'M10.4 10.6v4.8M8 13h4.8', 1.7) + ln(t, 'M5 17.8l-1.8 2.4', 1, 'hi'),
    machete: (t) => turn(42, sh(t, 'M10.4 13.6V3.4c2.6.6 4.2 2.6 4.4 5.6l.2 4.6z') + ln(t, 'M11.6 5v8', 0.6, 'hi') + sh(T(PITCH), 'M10.2 13.6h5v1.2h-5z') + tube(T(PITCH), 'M12.7 15v6.4', 1.8)),
    pistol: (t) => sh(t, 'M3 7h16.4v3.4H10.6l-1 1.8 1.4 7.4-4.4.8-1.6-8.2H3z') + ln(t, 'M4.4 8.6h13.4', 0.6, 'hi') + sh(T(PITCH), 'M10 12.2c.4 1.6 1.8 2.4 3.4 2.2l.2-1.2c-1 0-1.8-.6-2-1.4z') + dot(t.line, 18.2, 8.6, 0.5),
    revolver: (t) => tube(t, 'M3 8.4h11.6', 2.2) + ov(t, 15.4, 9.6, 2.4, 2.4) + [0, 1, 2].map(k => dot(t.deep, 14.4 + k, 9.6 + (k % 2 ? -0.8 : 0.8), 0.45)).join('') + sh(T(WOOD), 'M16.4 11.2l2.6 8.6-3.6 1-2-7.8z') + sh(T(PITCH), 'M13.2 12.4c.6 1.6 1.6 2.2 2.8 2l.2-1c-.8 0-1.4-.4-1.8-1.2z'),
    smg: (t) => sh(t, 'M2.6 8.4h14.8v4H12l-.6 1.4H9.4L8.6 12.4H2.6z') + sh(T(PITCH), 'M10 13.6h2.2v7.2H10z') + sh(t, 'M17.4 9.4h4v2h-4z') + sh(t, 'M6 12.4l-1.2 4.2 2 .6 1.6-4.8z') + ln(t, 'M3.8 10.2h12', 0.6, 'hi'),
    shotgun: (t) => turn(-30, tube(T(DARKIRON), 'M2.4 10h13.4', 1.6) + tube(T(DARKIRON), 'M2.4 12.2h11.2', 1.4) + sh(t, 'M6.4 11.2h4.4v2.6H6.4z') + sh(t, 'M15.6 9.2h2.4l3.4 4.6-1.6 1.6-4.2-3.2z')),
    carbine: (t) => turn(-28, tube(t, 'M1.6 10.6h15', 1.6) + sh(t, 'M9 10.6h7.4v2.6H9z') + sh(T(PITCH), 'M10.8 13.2h1.8l-.6 4.4h-1.8z') + sh(t, 'M16.4 9.8h2.4l3 4.2-1.4 1.4-4-3z') + sh(T(PITCH), 'M8.2 8.4h4v1.6h-4z')),
    // the heavy ones (heavyplay.js): a mortar on its plate, the megabomb's beacon, a drone bomb from above, a bomber drone letting go
    mortar: (t) => { const iron = T(DARKIRON); return ov(iron, 10.4, 19.4, 7.6, 2.2) + ln(iron, 'M4.6 19.2h11.6', 0.7, 'hi')
        + tube(iron, 'M13.6 11.6L18.6 19.2M13.6 11.6L16.2 19.6', 0.7, 0.7) + tube(t, 'M8.6 18.4L16.4 4.6', 3.4) + ln(t, 'M9.4 16.4L15.6 5.4', 0.8, 'hi')
        + ov(t, 16.6, 4.3, 2.3, 1.2, { transform: 'rotate(-30 16.6 4.3)' }) + dot(INK, 16.6, 4.3, 0.9) + tube(T(BRASS), 'M12.4 12.2l2.4 1.4', 0.8, 0.6); },
    beacon: (t) => { const red = T('#ff4a3a'); return tube(T(DARKIRON), 'M15.6 7.4V2.6', 0.7, 0.7) + halo(15.6, 2.4, 3, '#ff4a3a', 1.1) + dot(red.hi, 15.6, 2.4, 1)
        + sh(t, 'M7.4 6.6h9.2c.9 0 1.6.7 1.6 1.6v11.6c0 .9-.7 1.6-1.6 1.6H7.4c-.9 0-1.6-.7-1.6-1.6V8.2c0-.9.7-1.6 1.6-1.6z')
        + sh(t, 'M8 8.6h8v6.4H8z', { fill: '#140808', 'stroke-width': 1 }) + ci(red, 12, 11.8, 2, { fill: 'none', 'stroke-width': 0.9 }) + ln(red, 'M12 8.9v1.4M12 13.3v1.4M9 11.8h1.4M13.6 11.8H15', 0.8, 'line')
        + ci(red, 12, 18, 1.4, { 'stroke-width': 0.8 }) + ln(t, 'M7 8c.4-.6 1-.9 1.6-.9', 0.9, 'hi'); },
    drone: (t) => tube(t, 'M6.2 6.2l11.6 11.6M17.8 6.2L6.2 17.8', 1.2)
        + [[6, 6], [18, 6], [6, 18], [18, 18]].map(([x, y]) => ci(t, x, y, 3.6, { fill: '#08121a', 'stroke-width': 1 }) + ln(t, `M${f(x - 2.7)} ${f(y + 0.6)}L${f(x + 2.7)} ${f(y - 0.6)}`, 0.8, 'hi')).join('')
        + sh(t, 'M9.4 9.4h5.2v5.2H9.4z') + halo(12, 12, 3, FLAME, 0.9) + ci(T(FLAME), 12, 12, 1.5, { 'stroke-width': 0.8 }),
    bomber: (t) => { const bomb = T(PITCH); return tube(t, 'M4.2 7.2h15.6', 0.9) + ov(t, 4.6, 5, 3.6, 0.8) + ov(t, 19.4, 5, 3.6, 0.8) + ln(t, 'M4.6 5v2.2M19.4 5v2.2', 0.9, 'line')
        + sh(t, 'M7.2 8h9.6l-1.6 3.6H8.8z') + [[9.4, 14.6, 0], [12.6, 16.8, 1], [15.4, 19.6, 2]].map(([x, y, k]) => ov(bomb, x, y, 1.2, 1.9) + fl(bomb.line, `M${f(x - 1.1)} ${f(y - 2.6)}h2.2l-.4 1h-1.4z`) + (k ? '' : ln(t, `M${f(x)} ${f(y - 3.4)}v-.8`, 0.6, 'hi'))).join(''); },
    rifle: (t) => turn(-28, tube(T(DARKIRON), 'M1 10.2h12', 1.2) + sh(t, 'M8 10.8h8.4c1 0 1.6.4 2.2 1.2l3 3.8-1.8 1.6-3.6-3.4H8z') + sh(T(DARKIRON), 'M7.6 7.4h6.2v1.8H7.6z') + ci(T(GLASS), 7.6, 8.3, 1)),
    rounds: (t) => [[8.4, 0], [12, -1], [15.6, 0]].map(([x, dy]) => sh(t, `M${f(x - 1.5)} ${f(20 + dy)}V${f(11 + dy)}c0-2.6 .6-4.6 1.5-6 .9 1.4 1.5 3.4 1.5 6v${f(9)}z`) + ln(t, `M${f(x - 1.5)} ${f(12 + dy)}h3`, 0.6)).join(''),
    shells: (t) => [[8.6, 0], [15.4, 0]].map(([x]) => sh(t, `M${f(x - 2.3)} 18V6.6c0-.8.6-1.4 1.4-1.4h1.8c.8 0 1.4.6 1.4 1.4V18z`) + sh(T(BRASS), `M${f(x - 2.5)} 17.4h5v3.2h-5z`)).join(''),
    riflerounds: (t) => [[9.6, 0], [14.4, -0.8]].map(([x, dy]) => sh(t, `M${f(x - 1.4)} ${f(21 + dy)}V${f(10 + dy)}l.6-1.6V${f(6.4 + dy)}c0-1.6.4-3 .8-4 .4 1 .8 2.4.8 4v${f(2)}l.6 1.6V${f(21 + dy)}z`) + ln(t, `M${f(x - 1.4)} ${f(19 + dy)}h2.8`, 0.6)).join(''),
    club: (t) => turn(30, sh(t, 'M10.4 21.4c-.6-3.4-.4-8.6.4-12.6.4-2.4 1-4.6 1.8-6 .8 0 1.6.6 2.2 1.8 1 2 1.4 5.2.8 8.6-.6 3.4-1.6 6.4-2.6 8.4-.8.4-1.8.4-2.6-.2z') + ln(t, 'M12.4 7.4c.6.6 1 1.6 1.2 2.6M11.6 12.2l.8.6', 0.9)),
    spear: (t) => turn(38, tube(T(WOOD), 'M12 22V7.4', 1.5) + sh(T(STONE), 'M12 1.6l2.6 5.6-2.6 1.6-2.6-1.6z') + tube(T(CORD), 'M10.8 8.6l2.4 1.2M10.8 10l2.4 1.2', 0.5, 0.5)),
    sling: (t) => tube(t, 'M4 4.6c1.6 4.8 3.4 9.4 6 12', 1.3) + tube(t, 'M20 4.6c-1.6 4.8-3.4 9.4-6 12', 1.3) + ov(t, 12, 17.6, 3.4, 2.2) + ci(T(STONE), 12, 16.6, 1.5),
    crossbow: (t) => tube(t, 'M12 21V6.6', 2) + tube(T(WOOD), 'M3.2 9.4C6 7 9 6.2 12 6.2s6 .8 8.8 3.2', 1.6) + ln(T(IRON), 'M3.6 9.6L12 12.4l8.4-2.8', 0.9, 'line') + tube(T(IRON), 'M10.6 15.8h2.8', 0.8, 0.7) + sh(T(STONE), 'M12 2l1.2 2.8h-2.4z'),
    bolts: (t) => [-3.2, 0, 3.2].map(dx => turn(dx * 2, tube(t, `M${f(12 + dx)} 21V6.4`, 1, 0.9) + sh(T(STONE), `M${f(12 + dx)} 2.6l1.3 3.4h-2.6z`) + fl(T(LEAF).line, `M${f(12 + dx - 1.2)} 21.2l1.2-2.6 1.2 2.6z`))).join(''),
    arclance: (t) => turn(34, tube(T(DARKIRON), 'M12 22V5', 2.2) + [8, 11, 14].map(y => tube(T(COPPER), `M9.8 ${y}h4.4`, 0.9, 0.6)).join('') + halo(12, 3.6, 3.4, CYAN, 1.2) + ci(T(CYAN), 12, 3.6, 1.6) + glint('#ffffff', 12, 3.6, 1.3)),
    padded: (t) => sh(t, 'M7 3.4l2.6-1.2c.8 1.4 1.6 2 2.4 2s1.6-.6 2.4-2l2.6 1.2 3.2 4.4-2.4 2.2-1.6-1.4V21H7.8V8.6l-1.6 1.4-2.4-2.2z') + ln(t, 'M8 9.6h8M8 13.4h8M8 17.2h8M12 4.6V21', 0.8),
    plate: (t) => sh(t, 'M6.4 4.2l3.6-1.6c.6 1 1.2 1.6 2 1.6s1.4-.6 2-1.6l3.6 1.6v8.6c0 4.2-2.6 7.2-5.6 8.8-3-1.6-5.6-4.6-5.6-8.8z') + ln(t, 'M6.6 10.2h10.8M12 4.4v17', 0.9) + [[8.6, 6.8], [15.4, 6.8], [8.6, 13.6], [15.4, 13.6]].map(([x, y]) => dot(t.hi, x, y, 0.55)).join('') + tube(T(COPPER), 'M7.4 16.4c1.6.8 3 1.2 4.6 1.2s3-.4 4.6-1.2', 0.5, 0.5),
    picks: (t) => { const steel = T(IRON), grip = T(LEATHER), pick = (deg, tip) => turn(deg, ln(steel, 'M12 15.6V5.4', 1.3, 'line') + ln(steel, tip, 1.3, 'line') + tube(grip, 'M12 18.4v-3.4', 1.6), 12, 19.6);
        return pick(-24, 'M12 5.4c0-1.4.8-2.2 2-2.2') + pick(24, 'M12 5.4l1-1.2-1-1.2-1 1.2z') + pick(0, 'M12 5.4l1.2-.8-1.2-.8 1.2-.8') + ci(T(BRASS), 12, 19.6, 2.2, { fill: 'none', 'stroke-width': 1.3 }); },
    gloves: (t) => { const g = T(LEATHER); return sh(g, 'M7.2 14.6c-1.2-.4-2.4-1.4-3-2.8c-.4-1 .6-1.8 1.4-1.2l1.6 1.2z')
        + sh(g, 'M7.2 17V6.2a1.4 1.4 0 0 1 2.8 0V4.8a1.4 1.4 0 0 1 2.8 0v.6a1.4 1.4 0 0 1 2.8 0v2a1.3 1.3 0 0 1 2.6 0v6.2c0 1.6-.7 2.6-1.6 3.4V17z')
        + ln(g, 'M10 6.2v5.4M12.8 5.4v6M15.6 7.4v4.4') + sh(g, 'M6.8 17h10.4v4.4H6.8z', { fill: g.deep }) + ln(g, 'M7.8 19.2h8.4', 1, 'line'); },
    basket: (t) => { const straw = T('#b89458'); return tube(straw, 'M6.6 11.6c0-4.6 2.4-7.6 5.4-7.6s5.4 3 5.4 7.6', 1.2, 1.1) + sh(T(LEAF), 'M9 11.4c-.4-2 .4-3.6 2-4.6.4 1.8 0 3.4-2 4.6zM13.2 11.4c.2-2.2 1.6-3.4 3.4-3.6-.2 1.8-1.4 3.2-3.4 3.6z', { 'stroke-width': 1.1 })
        + sh(straw, 'M4.6 11.6h14.8l-1.6 8.4c-.2.9-1 1.6-2 1.6H8.2c-1 0-1.8-.7-2-1.6z') + ln(straw, 'M5.2 14.6h13.6M5.8 17.6h12.4M9 11.6v10M12 11.6v10M15 11.6v10', 1) + tube(straw, 'M4 11.6h16', 1.2, 1.1); },
    lure: (t) => { const cu = T(COPPER), iron = T(IRON); return ln(T('#dfe8ee'), 'M3 2.6c1.4 2 2.6 3.4 4.2 4.4', 0.8, 'line') + ci(iron, 7.8, 7.4, 1, { fill: 'none', 'stroke-width': 1 })
        + turn(32, sh(cu, 'M8.6 12c1.6-2.4 4.4-3.8 7.6-3.4c1.8.2 3 1 3.8 2l1.8-1.8v6.4l-1.8-1.8c-.8 1-2 1.8-3.8 2c-3.2.4-6-1-7.6-3.4z') + ln(cu, 'M11.4 9.8c.8 1.4.8 3 0 4.4', 1) + ln(cu, 'M12.6 10.6c2-.6 4.2-.6 6.2 0', 1, 'hi')
            + dot(cu.deep, 14.6, 12.6, 0.45) + dot(cu.deep, 16.6, 12, 0.45) + dot(INK, 10.4, 11.4, 0.8) + ln(iron, 'M14.6 14.4v3.2M14.6 17.6c0 1.3-.9 1.9-1.9 1.5M14.6 17.6c0 1.3.9 1.9 1.9 1.5', 1.1, 'line'), 12, 12); },
    whistle: (t) => { const bone = T(BONE); return ln(T(CORD), 'M19.4 6.4c1.8-1.4 2.6.4 1.2 1.6', 1, 'line') + tube(bone, 'M4.6 17.6L18.6 7.2', 3.2) + dot(INK, 10, 13.6, 0.85) + dot(INK, 12.8, 11.5, 0.85) + dot(INK, 15.6, 9.4, 0.85)
        + ln(bone, 'M5.8 15.4l5-3.8', 0.9, 'hi') + ln(bone, 'M7.2 16.4l-1.4-1.8', 1.1); },
    charm: (t) => { const amber = T('#ffae2e'); return ln(T(CORD), 'M5.4 2.6c2 3.2 4.2 4.8 6.6 4.8s4.6-1.6 6.6-4.8', 1.1, 'line') + ci(T(BONE), 12, 8.4, 1.3, { 'stroke-width': 1.1 })
        + halo(12, 15.2, 6, '#ffae2e', 0.7) + sh(amber, 'M14.6 10.2a5.6 5.6 0 1 0 3.4 8.8a4.4 4.4 0 0 1-3.4-8.8z') + ln(amber, 'M8.8 13c.4-1 1-1.8 1.8-2.4', 1.1, 'hi'); },
    torch: (t) => turn(18, halo(12, 7, 7, FLAME, 1.1) + tube(T(WOOD), 'M12 22V13', 1.8) + sh(T(PITCH), 'M9.8 9.6h4.4v3.8H9.8z') + ln(T(PITCH), 'M9.8 11.4h4.4', 1, 'line')
        + sh(T(FLAME), 'M12 9.6c-2.6 0-4-1.8-4-4 0-1.6 1-2.8 2-3.6 0 1.2.6 2 1.4 2.2-.2-1.6.6-2.8 1.8-3.6-.2 1.4.6 2.4 1.6 3.2.8.6 1.2 1.6 1.2 2.6 0 1.8-1.6 3.2-4 3.2z')
        + fl('#ffe08a', 'M12 9c-1.2 0-1.8-.8-1.8-1.8 0-.8.6-1.6 1.6-2.2 0 .8.4 1.2 1 1.4.6.4.8.8.8 1.2 0 .8-.6 1.4-1.6 1.4z'), 12, 12),
    firesteel: (t) => { const rod = T('#7e8996'), striker = T(IRON); return tube(rod, 'M7.6 16.4l9.4-9.4', 1.8) + tube(T(WOOD), 'M3.8 20.2l3.8-3.8', 3)
        + ln(rod, 'M9.4 13.6l5.2-5.2', 0.9, 'hi') + sh(striker, 'M13.8 13.6l-3.4-3.4 1.6-1.6 3.4 3.4z', { 'stroke-width': 1.3 })
        + glint(EMBER, 17.2, 14.2, 2) + glint('#ffe08a', 20, 16.8, 1.3) + glint(EMBER, 18.8, 11.4, 1.1) + glint('#ffe08a', 15.2, 17.6, 0.9); },
    net: (t) => { const reed = T('#b8a86a'), mesh = T('#d8cfa8'); return tube(reed, 'M3.2 20.8l7.4-7.4', 1.6) + ci(reed, 14.8, 9.2, 6, { fill: mix('#b8a86a', INK, 0.75), stroke: 'none' })
        + ln(mesh, strands(14.8, 9.2, 6, 6, [-4, -2, 0, 2, 4], 1) + strands(14.8, 9.2, 6, 6, [-4, -2, 0, 2, 4], -1), 0.8, 'line') + tube(reed, 'M20.8 9.2a6 6 0 1 1-12 0a6 6 0 1 1 12 0', 1.1, 1.1); },

    // --- what is put down ---
    fence: (t) => { const post = (x) => sh(t, `M${x} 21V6.8l1.6-2.2 1.6 2.2V21z`) + ln(t, `M${x + 0.8} 8v4`, 1, 'hi');
        return sh(t, 'M2.4 9.4h19.2v2.4H2.4zM2.4 15.2h19.2v2.4H2.4z', { fill: t.deep }) + post(3.6) + post(10.4) + post(17.2) + dot(t.line, 5.2, 10.6, 0.5) + dot(t.line, 12, 16.4, 0.5); },
    crate: (t) => sh(t, 'M3.6 3.6h16.8v16.8H3.6z') + sh(t, 'M6.4 6.4h11.2v11.2H6.4z', { fill: t.deep, 'stroke-width': 1.2 }) + ln(t, 'M6.4 10.2h11.2M6.4 14h11.2', 0.9, 'fill')
        + tube(t, 'M7 17l10-10', 1.6, 1.1) + [[5, 5], [19, 5], [5, 19], [19, 19]].map(([px, py]) => dot(t.hi, px, py, 0.55)).join(''),
    bench: (t) => tube(t, 'M5 15v5.8M16.4 15v5.8M19.6 12.4v5.6M8.2 12.4v2', 1.3, 1.1) + sh(t, 'M6.4 4.6h14.4v2H6.4zM6.4 7.8h14.4v2H6.4z') + tube(t, 'M7.4 10v-4.4M19.8 10v-4.4', 1, 1)
        + sh(t, 'M3 13.2l3.2-2.6h15.2l-3.2 2.6z') + sh(t, 'M3 13.2h15.2v1.8H3z', { fill: t.deep }) + ln(t, 'M8 11.8h10.6', 0.9, 'deep'),
    lamppost: (t) => { const iron = T(DARKIRON); return fl(CYAN, 'M7.6 6.8h8.8l3.4 11.4H4.2z', '0.13') + halo(12, 6.6, 6, CYAN, 1) + tube(iron, 'M12 21.4V7.4', 1.4) + sh(iron, 'M9.4 21.8h5.2l-.8-1.8h-3.6z', { 'stroke-width': 1.2 })
        + sh(iron, 'M6.8 3.8h10.4v2.4H6.8z', { 'stroke-width': 1.2 }) + ln(T(CYAN), 'M7.8 6.8h8.4', 1.5, 'hi'); },
    planter: (t) => { const box = T(WOOD), sprout = T('#cfe8c8'); return ln(sprout, 'M12 12.8c-.2-3.2.4-5.6 1.6-7.4', 1.3, 'line') + sh(sprout, 'M12.6 8.6c-2.2.2-3.8-.8-4.6-2.6 2.2-.4 3.8.6 4.6 2.6zM13.2 7c1.2-1.8 3-2.6 5-2.2-1 1.8-2.8 2.6-5 2.2z', { 'stroke-width': 1.1 })
        + sh(box, 'M3.6 12.6h16.8l-1.4 8.6H5z') + fl(T(EARTH).fill, 'M4.2 12.6h15.6v1.8H4.2z') + ln(box, 'M4.4 17h15.2', 1) + ln(box, 'M3.6 12.6h16.8', 1.5, 'line'); },
    firering: (t) => { const stone = T(STONE), wood = T(WOOD), stones = (list) => list.map(([px, py, r]) => ov(stone, px, py, r, r * 0.8, { 'stroke-width': 1.2 })).join('');
        return halo(12, 11.6, 9, FLAME, 1.1) + stones([[6, 15.2, 1.7], [9.4, 13.8, 1.6], [14.6, 13.8, 1.6], [18, 15.2, 1.7]]) + tube(wood, 'M7.6 18l8.8-4.2M7.6 13.8l8.8 4.2', 1.4, 1.1)
            + sh(T(FLAME), 'M12 16c-2.6 0-4.2-2-4.2-4.2 0-2 1.4-3.6 2.6-4.4 0 1.2.6 2.2 1.6 2.4-.2-2 .6-3.8 2.4-5 0 1.8.8 3 1.8 4 .8 1 1.2 2 1.2 3 0 2.4-2 4.2-5.4 4.2z')
            + fl('#ffe08a', 'M12 15.2c-1.2 0-2-.8-2-1.8 0-.8.6-1.6 1.4-2 0 .6.4 1 .8 1.2.2-.8.6-1.4 1.2-1.8 0 .6.2 1.2.6 1.6.2.4.4.8.4 1.2 0 1-1 1.6-2.4 1.6z')
            + stones([[4.6, 18.6, 1.8], [8.4, 20.2, 1.9], [12, 20.8, 1.9], [15.6, 20.2, 1.9], [19.4, 18.6, 1.8]]); },
    diamond: (t) => sh(t, 'M12 4l8 8-8 8-8-8z'),
};

// ---------- what each thing is drawn as ----------
// id: [drawing, its own colour]. What is made (it has `of`) is drawn by the way it was made (WAYS), in the colour of
// what it was made of.
const DRAWN = {
    sand: ['block', '#d8c690'], gravel: ['block', '#9a948a'], clay: ['block', '#a86e4f'], cutstone: ['block', '#b3aea4'], brick: ['block', '#a4553b'], bale: ['block', '#d8bf6a'], glassblock: ['block', '#bfe6ee'], sheetmetal: ['block', '#8e979c'],
    berries: ['berry', '#d94a6a'], currants: ['berry', '#8656d6'], rosehips: ['berry', '#f0602c'], dewberries: ['berry', '#6f9cf0'], nightberries: ['berry', '#5257e8'],
    mushrooms: ['mushroom', '#d49a5a'], inkcaps: ['mushroom', '#8c86a0'], rainbells: ['mushroom', '#7fb6e0'], lampcaps: ['mushroom', '#ffd65a'], moonmorels: ['mushroom', '#d6ceff'],
    nettles: ['herb', '#4f9a3c'], mint: ['herb', '#45d18a'], herbs: ['herb', '#a9cfc0'], glassmint: ['herb', '#a8f0ff'], ghostfern: ['herb', '#d8e6f5'],
    fish: ['fish', '#a5b84a'], roach: ['fish', '#b9c6d2'], pike: ['fish', '#5f9a52'], tench: ['fish', '#c0a83e'], eel: ['eel', '#9fb2d6'], moonbream: ['fish', '#e6e2ff'], lanterneye: ['fish', '#5e6f9e'],
    game: ['hare', '#b48352'], venison: ['haunch', '#a8483c'], pelt: ['pelt', '#b0703c'],
    radish: ['root', '#e0456b'], turnip: ['root', '#c9a2e0'], beans: ['pod', '#6fbf4a'], barley: ['ear', '#e0b94a'], cabbage: ['cabbage', '#8fd070'], pumpkin: ['pumpkin', '#f08a2c'], pheasant: ['bird', '#c8582e'], woodcock: ['bird', '#9c7a52'], grouse: ['bird', '#7a6a7c'],
    wood: ['log', '#a8723f'], pine: ['log', '#c8954f'], oak: ['log', '#8a5a32'], blackwood: ['log', '#5a4870'],
    scrap: ['scrap', '#8d9aa6'], wire: ['wire', COPPER], glass: ['pane', '#8fe3f5'], circuit: ['circuit', '#3fae6a'], cell: ['cell', CYAN],
    beetle: ['beetle', '#9a6a42'], moth: ['moth', '#a89e8a'], dragonfly: ['dragonfly', '#3fcfd8'], firefly: ['firefly', '#ffe45a'], glassbee: ['bee', '#bdf3ff'], lunamoth: ['moth', '#a8f0b8'],
    pebble: ['pebbles', '#9d9a92'], flint: ['flint', '#6a7280'], quartz: ['crystal', '#d8f2ff'], tektite: ['tektite', '#2e2840'], skyiron: ['skyiron', '#7e8996'], ore: ['lump', '#8a5a4e'], fossil: ['fossil', '#c9b48e'], geode: ['geode', '#9a62ff'],
    potsherd: ['sherd', '#c46c3c'], token: ['token', '#d4aa48'], carving: ['carving', '#8f8c84'],
    lantern: ['lantern', '#c9a24a'], earhorn: ['earhorn', '#c99a46'], storekey: ['key', '#8a8f96'],
    oil: ['flask', '#e8d27a'], bun: ['bun', '#d69a4c'], egg: ['bun', '#f0e6d0'], truffle: ['truffle', '#4a3c36'], glassfish: ['glassfish', '#a6f0ff'], antler: ['antler', BONE], reeds: ['reeds', '#9fb35a'],
    starseed: ['starseed', '#e8fbff'], relay: ['shard', '#7fe8ff'], rubble: ['block', '#8f8d88'], sod: ['block', EARTH], hay: ['herb', '#d6bd62'], sickle: ['sickle', IRON], bark: ['bark', '#8a5e3c'], amber: ['amber', '#ffae2e'], core: ['core', CYAN],
    snare: ['snare', IRON], rod: ['rod', WOOD], axe: ['axe', IRON], picks: ['picks', IRON], gloves: ['gloves', LEATHER], basket: ['basket', '#b89458'], lure: ['lure', COPPER], whistle: ['whistle', BONE],
    sock: ['gloves', '#9a9aa2'], thimble: ['charm', '#d8dde4'], spring: ['lure', '#c8ccd2'],   // (the village's, out of the crow's nest)
    lens: ['lens', GLASS], charm: ['charm', '#ffae2e'], reader: ['reader', CYAN], torch: ['torch', FLAME], compass: ['compass', '#7e8996'], firesteel: ['firesteel', DARKIRON], net: ['net', '#b8a86a'],
    pickaxe: ['pickaxe', IRON], spade: ['spade', IRON], hoe: ['hoe', IRON],
    crowbar: ['crowbar', '#c0392b'], machete: ['machete', IRON], pistol: ['pistol', DARKIRON], revolver: ['revolver', IRON], smg: ['smg', DARKIRON], shotgun: ['shotgun', WOOD], carbine: ['carbine', DARKIRON], rifle: ['rifle', WOOD],
    bandage: ['bandage', '#efe6d4'], rounds: ['rounds', BRASS], shells: ['shells', '#c0392b'], rifle_rounds: ['riflerounds', BRASS],
    club: ['club', '#8a5a32'], spear: ['spear', WOOD], sling: ['sling', CORD], crossbow: ['crossbow', WOOD], bolts: ['bolts', WOOD], arclance: ['arclance', CYAN], padded: ['padded', CLOTH], plate: ['plate', IRON],
    'f.table': ['bench', WOOD], 'f.tansu': ['crate', '#c9a27a'], 'f.shelf': ['crate', WOOD], 'f.lamp': ['lantern', '#f0e0b8'], 'f.plant': ['planter', '#5f9a52'], 'f.shoes': ['crate', '#a8825a'],
    'f.counter': ['crate', '#d8d2c4'], 'f.cooler': ['crate', '#e8eef0'], 'f.dining': ['bench', '#b07c46'], 'f.futon': ['pelt', '#e8e0d0'], 'f.crates': ['crate', '#b07c46'], 'f.racks': ['crate', IRON], 'f.rug': ['pelt', '#b0503c'], 'f.armchair': ['bench', '#6b3a34'], 'f.stove': ['crate', '#3a3a3a'], 'f.screen': ['crate', '#d8b35a'], 'f.bonsai': ['planter', '#3f6a34'], 'f.tanuki': ['pumpkin', '#8a6a48'], 'f.clock': ['crate', '#4a2a1e'], 'f.aquarium': ['glassfish', '#2fb8cc'], 'f.orb': ['starseed', '#9ff4ff'],
    'odd.coat': ['coat', '#8a7650'], 'odd.fog': ['jar', '#dfe9ec'], 'odd.spring': ['coil', '#b4c0c8'], 'inv.scarecrow': ['strawman', '#8a7650'], 'inv.fog': ['jar', '#c3d6e2'], 'inv.boots': ['springboots', '#b0703c'],
    megabomb: ['beacon', '#c8c0a8'], mortar: ['mortar', '#8fa29e'], drone: ['drone', '#9babbc'], bomber: ['bomber', '#b7ac8d'],
    fencing: ['fence', WOOD], crate: ['crate', '#b07c46'], benchkit: ['bench', WOOD], lamppost: ['lamppost', CYAN], planter: ['planter', WOOD], firering: ['firering', FLAME],
    leather: ['pelt', LEATHER], furcoat: ['padded', '#8a5a3a'], pack: ['basket', LEATHER], skinner: ['machete', BONE], carving: ['antler', '#e8d8b0'],
    rack: ['fence', WOOD], trap: ['snare', IRON], bait: ['haunch', '#8a3a30'], tent: ['pelt', '#a47a50'],
};
for (const gun of ['pistol', 'revolver', 'smg', 'shotgun', 'carbine', 'rifle']) DRAWN['rusted_' + gun] = [DRAWN[gun][0], '#a2552c'];   // the same gun, gone red (things.js GUNS)
const WAYS = { dried: 'string', jam: 'jar', pie: 'pie', grilled: 'skewer', smoked: 'strip', soup: 'bowl', stew: 'pot', tonic: 'vial', plank: 'planks' };
// Things that give a light of their own.
const LIT = new Set(['lampcaps', 'lanterneye']);
// Things of the old world, and what came down in the crater: drawn a little out of true.
const UNCANNY = new Set(['core', 'relay', 'starseed', 'glassfish', 'amber', 'tektite', 'skyiron']);

for (const [id, t] of Object.entries(THINGS)) if (t.half && !DRAWN[id]) DRAWN[id] = ['block', DRAWN[t.half]?.[1] ?? '#b07c46'];   // (a half block: drawn as a block, in its whole one's colour)
const wayOf = (t) => t?.of && t.tags.find(g => WAYS[g]);
export const drawingOf = (id) => { const t = THINGS[id], way = wayOf(t); return way ? WAYS[way] : DRAWN[id]?.[0] ?? null; };

// The drawing again in one colour and no fill, for the ghosts an old-world thing leaves either side of itself.
const ghost = (m, colour) => m.replace(/fill="#[0-9a-f]{6}"/g, 'fill="none"').replace(/stroke="#[0-9a-f]{6}"/g, `stroke="${colour}"`);
const drawn = new Map();
export function iconOf(id) {
    if (drawn.has(id)) return drawn.get(id);
    const t = THINGS[id], way = wayOf(t), own = way ? DRAWN[t.of] : DRAWN[id], name = drawingOf(id) ?? 'diamond', colour = own?.[1] ?? '#7d91a3';
    const tone = T(colour), x = { id, family: way ? THINGS[t.of].tags[0] : t?.tags[0], lit: LIT.has(id) };
    let m = D[name](tone, x);
    if (UNCANNY.has(id)) m = `<g transform="translate(-.7 0)" opacity=".7">${ghost(m, CYAN)}</g><g transform="translate(.7 0)" opacity=".5">${ghost(m, '#ff4fa3')}</g>${m}`;
    // a fine thing gives a little light round its edge
    const glow = t?.tier === 3 ? ` style="filter: drop-shadow(0 0 1.6px ${tone.line}aa)"` : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${glow}>${m}</svg>`;
    drawn.set(id, svg);
    return svg;
}
