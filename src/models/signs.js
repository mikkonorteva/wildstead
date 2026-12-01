// The signs (relics.js SIGNS) as lines to cut: each sign's shape is a path on a square of 24, drawn as a line — here
// read into the strokes it is made of, so that what is cut into a stone, or glows in a slab, is the very sign the
// archive shows.
//
//   strokesOf(id) → { lines: [[[x, y], …], …], dots: [[x, y, r], …] }   on the 24-square, y downwards as the path has it
//   cutSign(k, id, x, y, size, face, color, width?)   one sign drawn with the kit: its middle at (x, y) of a face, size wide
import { signOf } from '../relics.js';

const ARC = 14, CURVE = 8;   // how many pieces a whole circle and a curve are drawn in
const known = new Map();

function arcPoints([x1, y1], rx, ry, large, sweep, [x2, y2]) {
    const hx = (x1 - x2) / 2, hy = (y1 - y2) / 2;
    rx = Math.abs(rx); ry = Math.abs(ry);
    const over = (hx * hx) / (rx * rx) + (hy * hy) / (ry * ry);
    if (over > 1) { rx *= Math.sqrt(over); ry *= Math.sqrt(over); }
    const num = rx * rx * ry * ry - rx * rx * hy * hy - ry * ry * hx * hx, den = rx * rx * hy * hy + ry * ry * hx * hx;
    const co = (large !== sweep ? 1 : -1) * Math.sqrt(Math.max(0, num / (den || 1)));
    const cxp = co * rx * hy / ry, cyp = -co * ry * hx / rx, cx = cxp + (x1 + x2) / 2, cy = cyp + (y1 + y2) / 2;
    const angle = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const t1 = angle(1, 0, (hx - cxp) / rx, (hy - cyp) / ry);
    let dt = angle((hx - cxp) / rx, (hy - cyp) / ry, (-hx - cxp) / rx, (-hy - cyp) / ry);
    if (!sweep && dt > 0) dt -= Math.PI * 2;
    if (sweep && dt < 0) dt += Math.PI * 2;
    const n = Math.max(3, Math.ceil(Math.abs(dt) / (Math.PI * 2) * ARC));
    return { points: Array.from({ length: n }, (_, i) => { const t = t1 + dt * (i + 1) / n; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; }), whole: Math.abs(dt) > Math.PI * 1.9, cx, cy, r: (rx + ry) / 2 };
}

export function strokesOf(id) {
    if (known.has(id)) return known.get(id);
    const d = signOf(id)?.d ?? '', tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g) ?? [];
    const lines = [], dots = [];
    let i = 0, cmd = 'M', at = [0, 0], start = [0, 0], line = null, control = null;
    const num = () => Number(tokens[i++]);
    const to = (p) => { line.push(p); at = p; };
    while (i < tokens.length) {
        if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
        const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), o = rel ? at : [0, 0];
        if (C === 'Z') { if (line) { to(start.slice()); } control = null; continue; }
        if (C === 'M') { const p = [o[0] + num(), o[1] + num()]; line = [p]; lines.push(line); at = start = p; cmd = rel ? 'l' : 'L'; control = null; continue; }
        if (C === 'L') { to([o[0] + num(), o[1] + num()]); control = null; continue; }
        if (C === 'H') { to([(rel ? at[0] : 0) + num(), at[1]]); control = null; continue; }
        if (C === 'V') { to([at[0], (rel ? at[1] : 0) + num()]); control = null; continue; }
        if (C === 'Q' || C === 'T') {
            const c = C === 'Q' ? [o[0] + num(), o[1] + num()] : control ? [2 * at[0] - control[0], 2 * at[1] - control[1]] : at.slice();
            const e = [o[0] + num(), o[1] + num()], a = at;
            for (let s = 1; s <= CURVE; s++) { const t = s / CURVE, u = 1 - t; to([u * u * a[0] + 2 * u * t * c[0] + t * t * e[0], u * u * a[1] + 2 * u * t * c[1] + t * t * e[1]]); }
            control = c;
            continue;
        }
        if (C === 'A') {
            const rx = num(), ry = num(); num(); const large = num() !== 0, sweep = num() !== 0, e = [o[0] + num(), o[1] + num()];
            const arc = arcPoints(at, rx, ry, large, sweep, e);
            if (arc.whole && arc.r < 1.6) { dots.push([arc.cx, arc.cy, arc.r]); line.length = 0; at = e; }   // a small whole circle: a dot, cut round
            else for (const p of arc.points) to(p);
            control = null;
            continue;
        }
        i++;   // (what is not drawn here: passed over)
    }
    const out = { lines: lines.filter(l => l.length > 1), dots };
    known.set(id, out);
    return out;
}

// One sign, its middle at (x, y) of a face (face(x, y) → a point of the frame), size across; its lines width thick.
export function cutSign(k, id, x, y, size, face, color, width = size * 0.11) {
    const s = size / 24, at = (p) => [x + (p[0] - 12) * s, y + (12 - p[1]) * s];
    const { lines, dots } = strokesOf(id);
    for (const line of lines) k.ribbon(line.map(at), width, face, color);
    for (const [cx, cy, r] of dots) { const [px, py] = at([cx, cy]); k.dot(px, py, Math.max(r * s, width * 0.55) + width * 0.3, face, color); }
}
