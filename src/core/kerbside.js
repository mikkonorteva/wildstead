// The small things of a street: what lies on it and along its kerb that no map shows.
//
// roads.js builds what a wheel or a foot goes on and streetside.js what stands beside it. This adds what makes
// a street look used — into a mesh of its own, the roads' `fine`, so that the viewer and the export can tell it
// from the street itself: it is written under /City/Roads/Detail, to be left out whole of a shot from afar. How
// much of it there is the document says (the setting streetDetail): none at its least, twice the usual at its most.
//
//   the gutter      between the asphalt and every kerb half a metre of concrete, round the corners of the blocks
//                   as well; along the edges of a lane, which has no kerb, a narrower one: a ditch under lids of
//                   concrete (側溝), their joints every 60 cm, now and then a lid of steel grating among them.
//   grates          in the gutter every twenty metres or so, where the water goes.
//   covers          the round lids of what runs under the street, down its lanes, some with a small square one
//                   beside them — and on the pavement the oblong lids of what runs under that.
//   patches         where the asphalt was dug up and laid again: a trench along a lane or one across the street,
//                   a little darker or paler than the rest.
//   tactile paving  yellow: a band at the edge of the pavement wherever people cross, and down the pavement of an
//                   avenue a line to follow, with a branch to every crossing.
//   lane lines      a lane has no pavement: a white line either side sets off a strip to walk in — on some lanes
//                   painted green on one side — and where a lane comes out among other streets, a line to stop at,
//                   and before it, long on the road, 止まれ.
//   guard rails     white pipe along the kerb from every crossing a little way down the street, and down the
//                   whole of some avenues in lengths, with a bollard where a rail ends at a crossing.
//
// Whatever is flat lies a few millimetres over what it lies on, facing up, and its uv are metres east and south
// like the ground's — but for the tactile paving, whose uv run along it and across it in metres, so that a tile
// of thirty centimetres fits it. Rails and bollards are curves. Nothing is put along an edge that is no edge:
// where another carriageway lies against this one (carriage, below) the two are one sheet of asphalt.
//
// What stands on a street — signs, mirrors, bus stops — is furniture.js's: it is asked from here for every span,
// with what is known of the span here, and says where the kerb must stay open for a bus.

import * as bz from './bezier.js';
import { lanesOf } from './network.js';
import { Mesh, TAG, area2 } from './mesh.js';

const COLOR = { gutter: 0x8f9192, grate: 0x303236, cover: 0x4c4a47, lid: 0x74777a, fresh: 0x32353a, worn: 0x4a4e54, tactile: 0xe3b93c,
    line: 0xe9e9e3, walk: 0x5d9870, pipe: 0xe6e7e2, bollard: 0x6b7075 };
const LIFT = { patch: 0.006, gutter: 0.008, cover: 0.014, tactile: 0.008, paint: 0.02, walk: 0.012 };   // over the asphalt, or over the pavement
const GUTTER = { kerbed: 0.5, lane: 0.3, lid: 0.6, joint: 0.015, grating: 7 };   // a lane's: its lids so long, half the joint between two, every so many a grating
// 止まれ as it is painted on a road, stroke by stroke: each character 0…1 across (from the left, as a driver sees it)
// and 0…1 along (from the near end), each stroke a run of points; and how large it is painted, and how thick a stroke.
const TOMARE = { wide: 0.75, long: 2.4, gap: 0.08, stroke: 0.1, least: 0.55, glyphs: [
    [[[0.5, 0.05], [0.5, 0.95]], [[0.5, 0.55], [0.88, 0.55]], [[0.18, 0.05], [0.18, 0.62]], [[0.04, 0.05], [0.96, 0.05]]],
    [[[0.12, 0.8], [0.88, 0.8]], [[0.12, 0.6], [0.88, 0.6]], [[0.5, 0.96], [0.5, 0.28]], [[0.5, 0.28], [0.3, 0.1], [0.14, 0.2], [0.32, 0.33], [0.62, 0.25], [0.9, 0.08]]],
    [[[0.26, 0.96], [0.26, 0.04]], [[0.04, 0.66], [0.4, 0.66], [0.08, 0.24]], [[0.26, 0.44], [0.62, 0.7], [0.72, 0.3], [0.96, 0.1]]],
] };

// level: how high a kerb and a road's surface lie over the centre line; wet: whether a place is water, or null;
// much: how much of everything, 0…2; hash: (a, b, c) → 0…1, the same every time; carriage: (x, z) → how far a place
// is from the edge of the carriageways, negative on them; things: the furniture of the streets (furniture.js), or null.
// Returns street(), to be asked for every span of a street on the ground, corner(), for every kerb line round a
// corner (see junction in roads.js), and the mesh it all went into.
export function kerbside({ net, level, wet, much, hash, carriage, things = null }) {
    const fine = new Mesh();
    // A flat four-sided face that looks up, whichever way its corners run.
    const flat = (points, color, uv = null) => {
        const st = uv ?? points.map(p => [p[0], p[2]]), back = area2(points.map(p => [p[0], p[2]])) < 0;
        fine.quad(...(back ? [...points].reverse() : points), color, (back ? [...st].reverse() : st).flat());
    };
    // A patch of a cross-section: from w0 to w1 across it, so far either way along it.
    const pad = (r, w0, w1, reach, lift) => {
        const a = bz.offset(r, w0, lift), b = bz.offset(r, w1, lift), dx = r.dir[0] * reach, dz = r.dir[1] * reach;
        return [[a[0] - dx, a[1], a[2] - dz], [a[0] + dx, a[1], a[2] + dz], [b[0] + dx, b[1], b[2] + dz], [b[0] - dx, b[1], b[2] - dz]];
    };
    const disc = (centre, radius, color, sides = 12) => fine.fan(centre,
        Array.from({ length: sides }, (_, i) => { const a = (i / sides) * Math.PI * 2; return [centre[0] + Math.cos(a) * radius, centre[1], centre[2] + Math.sin(a) * radius]; }), color);

    // A span of a street on the ground, between the junctions at its ends (a, b: what those left of it, or null where
    // it does not reach one). samples: the span as the ground took it; at(d): its cross-section d along the stretch;
    // clear: the lengths of it something large stands on — [[from, to], …]; taken: what stands along its kerbs — [{ d, side }].
    function street(seg, section, span, a, b, samples, at, from, to, clear = [], taken = []) {
        const length = to - from, n = samples.length - 1;
        if (seg.profile === 'highway' || length < 4 || n < 1) return;
        const first = samples[0].d, last = samples[n].d, nth = Math.round(span.t0 * 1000);
        const draw = (k, j = 0) => hash(seg.id * 131 + nth, k, j + 77);
        const widthAt = (d) => {
            const x = Math.min(n, Math.max(0, ((d - first) / (last - first || 1)) * n)), i = Math.min(n - 1, Math.floor(x)), s = x - i, p = samples[i], q = samples[i + 1];
            return { road: p.road + (q.road - p.road) * s, half: p.half + (q.half - p.half) * s };
        };
        // The street at a place along it: its cross-section, how wide it is there, and on which sides its edge is an edge.
        const rowAt = (d) => {
            const row = { d, r: at(d), ...widthAt(d) };
            row.walk = row.half - row.road;
            row.edge = (side) => row[side] ??= carriage(row.r.p[0] + row.r.n[0] * side * (row.road + 0.4), row.r.p[2] + row.r.n[1] * side * (row.road + 0.4)) > 0.15;
            return row;
        };
        const run = (p, q) => [p, ...samples.map(s => s.d).filter(d => d > p + 0.3 && d < q - 0.3), q].map(rowAt);
        // A band along the street through rows of it, from w0 to w1 across each — wherever ok says it may lie.
        const ribbon = (rows, tag, color, lift, w0, w1, ok, across = null) => fine.as(tag, () => {
            for (let i = 0; i + 1 < rows.length; i++) {
                const p = rows[i], q = rows[i + 1];
                if (!ok(p) || !ok(q)) continue;
                flat([bz.offset(p.r, w0(p), lift), bz.offset(q.r, w0(q), lift), bz.offset(q.r, w1(q), lift), bz.offset(p.r, w1(p), lift)], color,
                    across && [[p.d, 0], [q.d, 0], [q.d, across], [p.d, across]]);
            }
        });
        const whole = (p, q) => samples.every(s => s.road >= section.road - 0.05 || s.d < p - 4 || s.d > q + 4);
        const kerbed = section.half - section.road >= 0.6, road = level.surface, walk = level.kerb, all = run(from, to);
        // Where people cross at an end of it (see marks in roads.js): where the bars begin, and which way they lie from there.
        const crossings = length > 14 ? [[a, 1, from], [b, -1, to]].filter(([end, sign, d]) => end?.crossing && whole(Math.min(d, d + sign * 5), Math.max(d, d + sign * 5))) : [];

        // The gutter along both edges, and the grates in it.
        const gutter = (row) => row.walk >= 0.6 ? GUTTER.kerbed : GUTTER.lane;
        for (const side of [1, -1]) {
            if (!kerbed) {   // a lane's ditch under its lids, the asphalt showing in the joints between them; a grating now and then
                for (let k = 0, d = from + 0.3 + GUTTER.lid / 2; d < to - 0.3 - GUTTER.lid / 2; d += GUTTER.lid, k++) {
                    const row = rowAt(d);
                    if (row.road < 1.6 || !row.edge(side)) continue;
                    if (k % GUTTER.grating === 3 && draw(3, side * 1000 + k) < 0.7) fine.as(TAG.metal, () => flat(pad(row.r, side * (row.road - GUTTER.lane), side * row.road, GUTTER.lid / 2 - GUTTER.joint, road + LIFT.cover), COLOR.grate));
                    else fine.as(TAG.concrete, () => flat(pad(row.r, side * (row.road - GUTTER.lane), side * row.road, GUTTER.lid / 2 - GUTTER.joint, road + LIFT.gutter), COLOR.gutter));
                }
                continue;
            }
            ribbon(all, TAG.concrete, COLOR.gutter, road + LIFT.gutter, (p) => side * (p.road - gutter(p)), (p) => side * p.road, (p) => p.road >= 1.6 && p.edge(side));
            for (let every = Math.max(10, 22 / much), k = 0, d = from + 3 + every * 0.5 * draw(1, side); d < to - 3; d += every * (0.8 + 0.4 * draw(2, side * 100 + ++k))) {
                const row = rowAt(d), wide = gutter(row);
                if (row.road >= 1.6 && row.edge(side)) fine.as(TAG.metal, () => flat(pad(row.r, side * (row.road - wide + 0.05), side * (row.road - 0.05), 0.25, road + LIFT.cover), COLOR.grate));
            }
        }

        // Where the asphalt was dug up and laid again.
        const lanes = lanesOf(seg), laneAt = (row, t, s) => -row.road + (2 * row.road * (Math.min(lanes - 1, Math.floor(t * lanes)) + 0.5)) / lanes + (s - 0.5) * 0.5;
        if (length >= 24) for (let count = Math.round((length / 50) * much * (0.5 + draw(10))), k = 0; k < count; k++) {
            const tone = draw(11, k) < 0.5 ? COLOR.fresh : COLOR.worn, size = draw(12, k);
            if (draw(13, k) < 0.65) {   // a trench along a lane
                const long = 4 + 9 * size, d = from + 6 + draw(14, k) * (length - 12 - long), half = 0.35 + 0.25 * draw(15, k), w = laneAt(rowAt(d), draw(16, k), draw(17, k));
                if (d < from + 6) continue;
                ribbon(run(d, d + long), TAG.asphalt, tone, road + LIFT.patch, () => w - half, () => w + half, (p) => p.road >= Math.abs(w) + half + GUTTER.kerbed + 0.05);
            } else {                    // one across the street
                const row = rowAt(from + 6 + draw(14, k) * (length - 12)), reach = row.road - gutter(row) - 0.05;
                if (reach >= 1.2 && row.edge(1) && row.edge(-1)) fine.as(TAG.asphalt, () => flat(pad(row.r, -reach, reach, 0.45 + 0.4 * size, road + LIFT.patch), tone));
            }
        }

        // The lids of what runs under the street: round ones down its lanes, oblong ones on the pavement.
        if (length >= 12) for (let count = Math.round(((length - 10) / 30) * much), k = 0; k < count; k++) {
            const row = rowAt(from + 5 + ((k + draw(20, k)) * (length - 10)) / count), radius = draw(21, k) < 0.5 ? 0.3 : 0.34;
            let w = laneAt(row, draw(22, k), draw(23, k));
            if (Math.abs(w) + radius > row.road - GUTTER.kerbed - 0.1) w = 0;
            if (row.road < radius + GUTTER.kerbed + 0.1) continue;
            fine.as(TAG.metal, () => {
                disc(bz.offset(row.r, w, road + LIFT.cover), radius, COLOR.cover);
                if (draw(24, k) < 0.3 && Math.abs(w) + 1 < row.road - GUTTER.kerbed) {   // and the small one of a valve beside it
                    const c = bz.offset(row.r, w + 0.75, 0);
                    flat(pad({ ...row.r, p: [c[0] + row.r.dir[0] * 0.6, row.r.p[1], c[2] + row.r.dir[1] * 0.6] }, -0.14, 0.14, 0.14, road + LIFT.cover), COLOR.cover);
                }
            });
        }
        if (kerbed && length >= 16) for (const side of [1, -1]) for (let count = Math.round((length / 40) * much), k = 0; k < count; k++) {
            const row = rowAt(from + 4 + ((k + draw(30, k * 2 + (side > 0 ? 1 : 0))) * (length - 8)) / count);
            if (row.walk >= 1.2 && row.edge(side)) fine.as(TAG.metal, () => flat(pad(row.r, side * (row.half - 0.42), side * (row.half - 0.1), 0.2 + 0.12 * Math.round(draw(31, k)), walk + LIFT.cover), COLOR.lid));
        }

        // The tactile paving: a band at the kerb wherever people cross …
        fine.as(TAG.tactile, () => {
            for (const [, sign, d] of crossings) for (const side of [1, -1]) {
                const row = rowAt(d + sign * 1.9), lead = seg.profile === 'avenue' && row.walk >= 2.6;
                if (row.walk < 1.2 || !row.edge(side)) continue;
                flat(pad(row.r, side * (row.road + 0.3), side * (row.road + 0.9), 1.5, walk + LIFT.tactile), COLOR.tactile, [[0, 0], [3, 0], [3, 0.6], [0, 0.6]]);
                if (lead) flat(pad(row.r, side * (row.road + 0.9), side * (row.road + 1.85), 0.15, walk + LIFT.tactile), COLOR.tactile, [[0, 0], [0.3, 0], [0.3, 0.95], [0, 0.95]]);
            }
        });
        // … and down the pavement of an avenue the line to follow, from one crossing to the next.
        if (seg.profile === 'avenue') {
            const ends = [from + 0.3, to - 0.3];
            for (const [, sign, d] of crossings) ends[sign > 0 ? 0 : 1] = d + sign * 1.75;
            for (const side of [1, -1]) ribbon(run(...ends), TAG.tactile, COLOR.tactile, walk + LIFT.tactile, (p) => side * (p.road + 1.85), (p) => side * (p.road + 2.15), (p) => p.walk >= 2.6 && p.edge(side), 0.3);
        }

        // A lane: the lines that set off its sides, a green strip to walk in on some, and a line to stop at where it comes out.
        // (a lane with pavements too: its mouth has the line to stop at, and 止まれ, inside its gutters)
        const room = (p) => p.road >= (kerbed ? 1.5 : 2.2), inset = kerbed ? GUTTER.kerbed + 0.05 : 0.85;
        if (!kerbed && section.road >= 2.2) {
            const mid = run(from + 0.4, to - 0.4);
            for (const side of [1, -1]) ribbon(mid, TAG.paint, COLOR.line, road + LIFT.paint, (p) => side * (p.road - 0.83), (p) => side * (p.road - 0.68), (p) => room(p) && p.edge(side));
            if (draw(40) < 0.35) { const side = seg.id % 2 ? -1 : 1; ribbon(mid, TAG.paint, COLOR.walk, road + LIFT.walk, (p) => side * (p.road - 0.66), (p) => side * (p.road - GUTTER.lane - 0.02), (p) => room(p) && p.edge(side)); }
        }
        if ((kerbed ? seg.profile === 'lane' : section.road >= 2.2) && length > 10) {
            for (const [end, sign, d, node] of [[a, 1, from, seg.a], [b, -1, to, seg.b]]) {
                if (!end || net.segmentsAt(node).length < 3) continue;
                const row = rowAt(d + sign * 0.9);
                if (room(row)) fine.as(TAG.paint, () => flat(pad(row.r, -(row.road - inset), row.road - inset, 0.2, road + LIFT.paint), COLOR.line));
                // 止まれ before it, read by who comes to it: its top toward the line, its characters left to right — narrower
                // on a narrow lane, down to so far.
                const full = TOMARE.glyphs.length * TOMARE.wide + (TOMARE.glyphs.length - 1) * TOMARE.gap, k = Math.min(1, (2 * (row.road - inset)) / full);
                if (!room(row) || k < TOMARE.least) continue;
                const width = full * k, near = d + sign * (1.6 + TOMARE.long), at = (gx, gy) => { const r = rowAt(near - sign * gy * TOMARE.long).r; return bz.offset(r, -sign * (gx - width / 2), road + LIFT.paint); };
                fine.as(TAG.paint, () => TOMARE.glyphs.forEach((glyph, g) => {
                    for (const stroke of glyph) for (let i = 0; i + 1 < stroke.length; i++) {
                        const [p, q] = [stroke[i], stroke[i + 1]].map(([u, v]) => at((g * (TOMARE.wide + TOMARE.gap) + u * TOMARE.wide) * k, v)), dx = q[0] - p[0], dz = q[2] - p[2], len = Math.hypot(dx, dz) || 1;
                        const o = [(-dz / len) * TOMARE.stroke / 2, (dx / len) * TOMARE.stroke / 2], e = [(dx / len) * TOMARE.stroke / 2, (dz / len) * TOMARE.stroke / 2];
                        flat([[p[0] + o[0] - e[0], p[1], p[2] + o[1] - e[1]], [q[0] + o[0] + e[0], q[1], q[2] + o[1] + e[1]], [q[0] - o[0] + e[0], q[1], q[2] - o[1] + e[1]], [p[0] - o[0] - e[0], p[1], p[2] - o[1] - e[1]]], COLOR.line);
                    }
                }));
            }
        }

        // What stands on it, and where that leaves the kerb open.
        const open = things?.street({ seg, section, from, to, length, rowAt, draw, crossings, a, b, taken, clear }) ?? [];

        // Guard rails of white pipe along the kerb: a post every two metres, two rails. From p to q, on one side.
        const rail = (side, p, q) => {
            if (q - p < 3 || open.some(o => o.side === side && p < o.to && q > o.from)) return;
            const rows = run(p, q), w = (row) => side * (row.road + 0.22);
            if (rows.some(row => row.walk < 1.2 || !row.edge(side) || clear.some(([c0, c1]) => row.d > c0 && row.d < c1) || wet?.(row.r.p[0] + row.r.n[0] * w(row), row.r.p[2] + row.r.n[1] * w(row)))) return;
            fine.line(rows.map(row => bz.offset(row.r, w(row), walk + 0.8)), 0.06, COLOR.pipe);
            fine.line(rows.map(row => bz.offset(row.r, w(row), walk + 0.42)), 0.05, COLOR.pipe);
            for (let posts = Math.max(1, Math.round((q - p) / 2)), i = 0; i <= posts; i++) { const row = rowAt(p + ((q - p) * i) / posts); fine.line([bz.offset(row.r, w(row), walk), bz.offset(row.r, w(row), walk + 0.8)], 0.07, COLOR.pipe); }
        };
        if (kerbed) for (const side of [1, -1]) {
            const reach = Math.min(14, (length - 12) / 2), lined = seg.profile === 'avenue' && draw(50) < 0.5;   // lined: a rail down all of it
            const stops = { [from]: false, [to]: false };
            for (const [, sign, d] of crossings) {
                stops[d] = true;
                const row = rowAt(d + sign * 3.8);   // the bollard at the mouth of the crossing
                if (row.walk >= 1.2 && row.edge(side)) fine.line([bz.offset(row.r, side * (row.road + 0.22), walk), bz.offset(row.r, side * (row.road + 0.22), walk + 0.85)], 0.14, COLOR.bollard);
                if (!lined) rail(side, sign > 0 ? d + 4.3 : d - 4.3 - reach, sign > 0 ? d + 4.3 + reach : d - 4.3);
            }
            if (lined) for (let p = from + (stops[from] ? 4.3 : 1.5), end = to - (stops[to] ? 4.3 : 1.5), k = 0; p < end - 3; k++) {
                const q = Math.min(end, p + 16 + 8 * draw(51, k * 2 + (side > 0 ? 1 : 0)));
                rail(side, p, q);
                p = q + 3;
            }
        }
    }

    // The gutter round a corner: along the kerb from where one arm was cut to where the next was — where that is a
    // kerb, and not the middle of two carriageways that lie against one another.
    // line: [{ p: a point of the kerb, n: the way from it into the road, wide: how wide the gutter is there }, …].
    function corner(line) {
        const lift = level.surface + LIFT.gutter, inner = ({ p, n, wide }) => [p[0] + n[0] * wide, p[1] + lift, p[2] + n[1] * wide], outer = ({ p }) => [p[0], p[1] + lift, p[2]];
        fine.as(TAG.concrete, () => {
            for (let i = 0; i + 1 < line.length; i++) {
                const p = line[i], q = line[i + 1];
                if (carriage((p.p[0] + q.p[0]) / 2 - (p.n[0] + q.n[0]) * 0.2, (p.p[2] + q.p[2]) / 2 - (p.n[1] + q.n[1]) * 0.2) > 0.15) flat([outer(p), outer(q), inner(q), inner(p)], COLOR.gutter);
            }
        });
    }

    return { street, corner, mesh: fine };
}
