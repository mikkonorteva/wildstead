// The furniture of a street: what stands on it that is neither the street, its lamps nor its poles.
//
// kerbside.js lays the small things on a street; this stands the rest on it — into a mesh of its own, the roads'
// `furniture`, written under /City/Roads/Furniture so that it can be left out whole, or put back, apart from the
// street and from what lies on it. How much of it there is the same setting says (streetDetail): none at its
// least, twice the usual at its most.
//
//   on the poles    what a utility pole carries besides its wires: the insulators its wires sit on, pegs to climb
//                   it by, a striped sleeve round its foot where cars pass near, a black box spliced into its
//                   cables and a coil of spare cable beside it — and what is put on it because it stands there:
//                   an advertisement wrapped round it at the height of the eye, a board standing out from it
//                   higher up, a round road sign.
//   road signs      where a lane comes out into a wider street a sign to stop at, on the side traffic keeps to,
//                   and at the far end of a one-way lane a sign not to enter; before a crossing with no signals
//                   a sign that says so; along streets and avenues now and then a round one on a post of its
//                   own, some with a small plate under it. Each faces those it is for and is grey behind.
//   mirrors         orange, on an orange post at the mouth of a lane: a round mirror, bulging a little, turned
//                   so that who comes down the lane sees round the corner.
//   bus stops       on some streets and avenues, one each side: a post with the round sign of the stop and its
//                   timetable on a concrete foot, a bench — and where the pavement has the room a shelter: a roof
//                   on two posts, a clear wall behind, a lamp under the roof, and at its far end a case with a
//                   poster in it either side, lit from within. Guard rails leave the kerb open there.
//
// Posts, pegs, coils and frames are curves; boxes, roofs and benches are faces. A sign is a face of TAG.sign whose
// uv fit it (0…1 across its box and up it): a road sign is of the kind SIGN.other and says which one it is where
// a card says its number (ROADSIGNS), an advertisement is a SIGN.board or a SIGN.blade with a tenant's number like
// those of the buildings. The posters of a bus stop are lit, and give a light point each. A mirror is TAG.mirror.
//
// And it says where the loose things of a street are (props: points to put real ones on, see props.js), by settings
// of their own: bicycles left along the kerb, a row of cones in a gutter, a bin by a bus stop — and cars parked
// along the kerbs of streets and avenues, facing the way traffic goes there — and on the pavements the grey boxes of the
// electricity, drink machines and their bins, post boxes; along the edges of a lane what its houses put out.

import * as bz from './bezier.js';
import { Mesh, TAG, SIGN, LIGHT } from './mesh.js';
import { prop, PROP } from './props.js';

// What a road sign shows: the number its face carries (card, in the export).
export const ROADSIGNS = ['none', 'stop', 'no_entry', 'limit', 'no_parking', 'crossing', 'bus_stop', 'timetable', 'plate'];
const SHOWS = Object.fromEntries(ROADSIGNS.map((name, i) => [name, i]));

const COLOR = { post: 0xbfc3c4, back: 0x8b9094, steel: 0x7b8186, insulator: 0xd9d6cc, yellow: 0xe8c21a, black: 0x1c1d1f, cable: 0x18191b,
    white: 0xf1f1ec, red: 0xc8281e, blue: 0x2450a8, orange: 0xe8731a, mirror: 0xc5d0d6, frame: 0x4a4f54, roof: 0xd5d9d9, clear: 0xb9cbd0,
    bench: 0x8a6f4d, foot: 0x9a9c9a, lamp: 0xfff1d6 };
const AD_PLAIN = [0xf4f2ea, 0xf4f2ea, 0xfff1c9], AD_STRONG = [0xd8262c, 0x1b55c4, 0x0a8f4d, 0xf2b705];
const ring = (radius, sides = 12) => Array.from({ length: sides }, (_, i) => { const a = (i / sides) * Math.PI * 2; return [Math.cos(a) * radius, Math.sin(a) * radius]; });
// The outlines of the signs, metres to the right and up from their middle, anticlockwise seen from the front.
const SHAPE = { disc: ring(0.3), small: ring(0.25), stop: [[-0.4, 0.23], [0, -0.46], [0.4, 0.23]], crossing: [[-0.3, -0.3], [0.3, -0.3], [0.3, 0.1], [0, 0.38], [-0.3, 0.1]] };

// level: how high a kerb and a road's surface lie over the centre line; wet: whether a place is water, or null;
// much: how much of everything, 0…2; hash: (a, b, c) → 0…1, the same every time; keepLeft: which side traffic
// keeps to; gaudy: how many colours the advertisements are in, 0…1 (the setting signColours); stuff, cars: how many
// loose things and how many parked cars there are, 0…2 (the settings props and parkedCars).
// Returns pole(), to be asked for every utility pole, street(), for every span of a street on the ground (it is
// kerbside.js that asks, with what it knows of the span), the mesh it all went into, and the props.
export function furniture({ net, level, wet, much, hash, keepLeft, gaudy = 0.35, stuff = 0, cars = 0 }) {
    const props = [], own = (t) => Math.floor(t * 65536);
    // keep: on the side of a stretch that is side (1: the way its cross-section's n points), traffic goes along it the
    // way side * keep says. (n is the left of the stretch in plan — and its right in the world, where z runs the other way.)
    const mesh = new Mesh(), keep = keepLeft ? -1 : 1, some = Math.min(1, much);
    const number = (t) => 1 + Math.floor(t * 2097150);                       // a tenant's number, from a draw
    const paneOf = (kind, whose) => ((whose << 11) | (kind << 8)) >>> 0;     // what a sign says of itself (see pane in mesh.js)
    const adColour = (t, u) => t < 0.15 + 0.6 * gaudy ? AD_STRONG[Math.floor(u * AD_STRONG.length)] : AD_PLAIN[Math.floor(u * AD_PLAIN.length)];
    const adCode = (t, lit = 0) => ((1 + Math.floor(t * 498)) << 1) | lit;   // which poster, and whether its light is on

    // A flat upright face: its middle c, the way it looks n ([x, z], a unit), its outline in metres to the right
    // and up from c — anticlockwise seen from its front. Its uv fit its box.
    function face(tag, c, n, outline, color, code = 0, pane = 0) {
        const us = outline.map(p => p[0]), vs = outline.map(p => p[1]), u0 = Math.min(...us), v0 = Math.min(...vs), wide = Math.max(...us) - u0, tall = Math.max(...vs) - v0;
        mesh.as(tag, () => {
            const first = mesh.color.length;
            for (const [u, v] of outline) mesh.vertex([c[0] + n[1] * u, c[1] + v, c[2] - n[0] * u], color, (u - u0) / wide, (v - v0) / tall, code / 1000, pane);
            for (let i = 1; i + 1 < outline.length; i++) mesh.index.push(first, first + i, first + i + 1);
        });
    }
    // The same, four-sided and upright — made the way a card is (see card in mesh.js), so that it is one quad with a
    // picture's uv. With a light point in the middle of it when its light is on.
    function rect(tag, c, n, wide, tall, color, code = 0, pane = 0) {
        const at = (u, v) => [c[0] + (n[1] * u * wide) / 2, c[1] + (v * tall) / 2, c[2] - (n[0] * u * wide) / 2];
        mesh.as(tag, () => {
            const i = mesh.vertex(at(1, -1), color, 1, 0, code / 1000, pane);
            mesh.vertex(at(-1, -1), color, 0, 0, code / 1000, pane); mesh.vertex(at(-1, 1), color, 0, 1, code / 1000, pane); mesh.vertex(at(1, 1), color, 1, 1, code / 1000, pane);
            mesh.index.push(i, i + 2, i + 1, i, i + 3, i + 2);
        });
        if (code & 1) mesh.light(c, [n[0], 0, n[1]], [0, 1, 0], wide, tall, color, LIGHT.sign, code >> 1);
    }
    // A road sign: its face, and the grey back of it.
    function roadSign(c, n, outline, color, shows) {
        face(TAG.sign, [c[0] + n[0] * 0.012, c[1], c[2] + n[1] * 0.012], n, outline, color, SHOWS[shows] << 1, paneOf(SIGN.other, SHOWS[shows]));
        face(TAG.metal, [c[0] - n[0] * 0.012, c[1], c[2] - n[1] * 0.012], [-n[0], -n[1]], outline.map(([u, v]) => [-u, v]).reverse(), COLOR.back);
    }
    // An upright box with a floor to it: something seen from below.
    function slab(tag, centre, axis, halfLong, halfWide, y0, y1, color) {
        mesh.as(tag, () => {
            mesh.box(centre, axis, halfLong, halfWide, y0, y1, color);
            const ax = [axis[0] * halfLong, axis[1] * halfLong], side = [-axis[1] * halfWide, axis[0] * halfWide];
            mesh.quad(...[[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, s]) => [centre[0] + ax[0] * a + side[0] * s, y0, centre[1] + ax[1] * a + side[1] * s]), color);
        });
    }
    // The sides of an upright cylinder, without its ends.
    function sleeve(centre, radius, y0, y1, color, sides = 8) {
        const round = ring(radius, sides).map(p => [centre[0] + p[0], centre[1] + p[1]]);
        round.forEach((p, i) => { const q = round[(i + 1) % sides]; mesh.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], color); });
    }
    const up = (p, h) => [p[0], p[1] + h, p[2]];
    const unit = (x, z) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };

    // What a utility pole carries. foot: where it stands; r: the cross-section of the street there; side: the side
    // of the street it is on; tall: how tall it is; lane: whether it stands in a lane, at the edge of the asphalt.
    function pole(seg, foot, r, side, tall, lane) {
        const key = Math.round(foot[0] * 7 + foot[2] * 13), draw = (j) => hash(seg.id * 131 + 7, key, j + 177);
        const inward = [-side * r.n[0], -side * r.n[1]], along = r.dir;
        const at = (e, w, h) => [foot[0] + along[0] * e + inward[0] * w, foot[1] + h, foot[2] + along[1] * e + inward[1] * w];
        // The insulators the three wires of its cross-arm sit on.
        for (const across of [-0.8, 0.15, 0.8]) { const p = [foot[0] + r.n[0] * across, foot[1] + tall - 0.35, foot[2] + r.n[1] * across]; mesh.line([p, up(p, 0.14)], 0.07, COLOR.insulator); }
        // Round its foot a sleeve in stripes, where a car may come near it …
        if (draw(1) < (lane ? 0.8 : 0.45) * some) mesh.as(TAG.plain, () => { for (let k = 0; k < 6; k++) sleeve([foot[0], foot[2]], 0.168, foot[1] + 0.3 + k * 0.18, foot[1] + 0.3 + (k + 1) * 0.18, k % 2 ? COLOR.black : COLOR.yellow); });
        // … and up it the pegs to climb it by, left and right in turn.
        if (draw(2) < 0.6 * some) for (let h = 1.9, k = 0; h < tall - 3.8; h += 0.42, k++) { const s = k % 2 ? 1 : -1; mesh.line([at(s * 0.14, 0, h), at(s * 0.34, 0, h)], 0.022, COLOR.steel); }
        // On its cables, which pass a little to the road's side of it: a box they are spliced in, and a coil of what was left over.
        const cable = tall - 4.2;
        if (draw(3) < 0.5 * some) {
            const s = draw(4) < 0.5 ? 1 : -1, c = at(s * 1.2, 0.2, 0);
            slab(TAG.plain, [c[0], c[2]], along, 0.32, 0.09, foot[1] + cable - 0.32, foot[1] + cable - 0.12, COLOR.black);
        }
        if (draw(5) < 0.35 * some) {
            const s = draw(6) < 0.5 ? 1 : -1;
            mesh.line(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return at(s * 0.6 + Math.cos(a) * 0.26, 0.2, cable - 0.3 + Math.sin(a) * 0.26); }), 0.035, COLOR.cable);
        }
        // An advertisement wrapped round it at the height of the eye: the half of it that looks at the road, one picture across its facets.
        if (draw(7) < 0.3 * much) {
            const color = adColour(draw(8), draw(9)), code = adCode(draw(10)), pane = paneOf(SIGN.board, number(draw(11))), turn = Math.atan2(inward[1], inward[0]), n = 5, radius = 0.172;
            const edge = (k, h) => { const a = turn + Math.PI * (0.5 - k / n); return [foot[0] + Math.cos(a) * radius, foot[1] + h, foot[2] + Math.sin(a) * radius]; };
            mesh.as(TAG.sign, () => {
                for (let k = 0; k < n; k++) {   // seen from the road it runs from the left, where u is 0
                    const i = mesh.vertex(edge(k + 1, 1.55), color, (k + 1) / n, 0, code / 1000, pane);
                    mesh.vertex(edge(k, 1.55), color, k / n, 0, code / 1000, pane); mesh.vertex(edge(k, 2.95), color, k / n, 1, code / 1000, pane); mesh.vertex(edge(k + 1, 2.95), color, (k + 1) / n, 1, code / 1000, pane);
                    mesh.index.push(i, i + 2, i + 1, i, i + 3, i + 2);
                }
            });
        }
        // Higher up a board standing out from it — over the pavement, or in a lane over the edge of the road — or a round road sign.
        const way = lane ? 1 : -1, what = draw(12);
        if (what < 0.28 * much) {
            const low = lane ? 3.5 : 3.3, high = lane ? 1.1 : 1.1 + 0.4 * draw(13), wide = 0.44, c = at(0, way * (0.2 + wide / 2), low + high / 2);
            const color = adColour(draw(14), draw(15)), code = adCode(draw(16)), pane = paneOf(SIGN.blade, number(draw(17)));
            for (const s of [1, -1]) rect(TAG.sign, [c[0] + along[0] * 0.02 * s, c[1], c[2] + along[1] * 0.02 * s], [along[0] * s, along[1] * s], wide, high, color, code, pane);
            for (const h of [low + 0.07, low + high - 0.07]) mesh.line([at(0, 0, h), at(0, way * (0.2 + wide), h)], 0.03, COLOR.steel);
        } else if (lane && what < 0.28 * much + 0.2 * some) {
            const s = draw(18) < 0.5 ? 1 : -1, limit = draw(19) < 0.6;   // strapped to the front of it
            roadSign(at(s * 0.18, 0, 3.25), [along[0] * s, along[1] * s], SHAPE.disc, limit ? COLOR.white : COLOR.blue, limit ? 'limit' : 'no_parking');
        }
    }

    // A sign on a post of its own. foot: where the post stands; n: the way the sign looks. Returns the foot.
    function signPost(foot, n, shape, color, shows, high = 2.3, plate = false) {
        mesh.line([foot, up(foot, high + 0.38)], 0.06, COLOR.post);
        const c = [foot[0] + n[0] * 0.04, foot[1] + high, foot[2] + n[1] * 0.04];
        roadSign(c, n, shape, color, shows);
        if (plate) {
            const p = [c[0], c[1] - 0.45, c[2]];
            rect(TAG.sign, [p[0] + n[0] * 0.012, p[1], p[2] + n[1] * 0.012], n, 0.4, 0.16, COLOR.white, SHOWS.plate << 1, paneOf(SIGN.other, SHOWS.plate));
            rect(TAG.metal, [p[0] - n[0] * 0.012, p[1], p[2] - n[1] * 0.012], [-n[0], -n[1]], 0.4, 0.16, COLOR.back);
        }
        return foot;
    }
    // The post of a bus stop: on a round concrete foot, the sign of the stop and under it the timetable, both to be read from either side.
    function stopPost(foot, dir) {
        mesh.as(TAG.concrete, () => mesh.drum([foot[0], foot[2]], 0.2, foot[1], foot[1] + 0.12, COLOR.foot, 10));
        mesh.line([foot, up(foot, 2.62)], 0.08, COLOR.post);
        for (const s of [1, -1]) {
            const n = [dir[0] * s, dir[1] * s], off = (h) => [foot[0] + n[0] * 0.045, foot[1] + h, foot[2] + n[1] * 0.045];
            face(TAG.sign, off(2.35), n, SHAPE.small, COLOR.white, SHOWS.bus_stop << 1, paneOf(SIGN.other, SHOWS.bus_stop));
            rect(TAG.sign, off(1.4), n, 0.36, 0.52, COLOR.white, SHOWS.timetable << 1, paneOf(SIGN.other, SHOWS.timetable));
        }
    }

    // A span of a street on the ground, as kerbside.js knows it: rowAt(d) — the street d along the stretch (its
    // cross-section r, half its carriageway road, half of all of it half, its pavement walk, and edge(side): whether
    // its edge on that side is an edge); draw(k, j): the span's own numbers; crossings: where people cross at its ends;
    // a, b: what the junctions left of it; taken: what stands along its kerbs already, [{ d, side }]; clear: the
    // lengths of it something large stands on. Returns the lengths of kerb that must stay open: [{ side, from, to }].
    function street({ seg, section, from, to, length, rowAt, draw, crossings, a, b, taken = [], clear = [] }) {
        const open = [], stood = [...taken], kerbed = section.half - section.road >= 0.6, walk = level.kerb, road = level.surface;
        const free = (d, side, reach) => d > from + 0.3 && d < to - 0.3 && !stood.some(p => p.side === side && Math.abs(p.d - d) < reach) && !clear.some(([p, q]) => d > p - reach && d < q + reach);
        const dry = (p) => !wet?.(p[0], p[2]);
        const arms = (node) => net.segmentsAt(node);
        // A lane's own things stand along its edges — and where it has pavements of its own (roads.js, sectionOf), narrow
        // as those are, along the outer edges of them: on the paving there, before the houses.
        const lane = seg.profile === 'lane', rim = (row) => kerbed ? row.half : row.road, floor = kerbed ? walk : road;

        // Where a lane comes out among other streets: a sign to stop at, a mirror to see round the corner by, and a sign not to drive in the wrong way.
        if (lane && length > 10) for (const [end, sign, d, node] of [[a, 1, from, seg.a], [b, -1, to, seg.b]]) {
            if (!end || arms(node).length < 3) continue;
            const bit = sign > 0 ? 1 : 0, comes = !seg.oneway || sign < 0;   // whether traffic reaches this end of it
            const place = (e, side, n, shape, color, shows, high) => {
                const row = rowAt(d + sign * e), foot = bz.offset(row.r, side * (rim(row) - 0.2), floor);
                if (rim(row) < 2 || !row.edge(side) || !free(row.d, side, 0.8) || !dry(foot)) return null;
                stood.push({ d: row.d, side });
                return { row, foot: shape ? signPost(foot, n, shape, color, shows, high) : foot };
            };
            const out = (row) => [row.r.dir[0] * sign, row.r.dir[1] * sign];   // the way from the junction into the lane
            const r0 = rowAt(d).r, into = [r0.dir[0] * sign, r0.dir[1] * sign];
            if (comes && arms(node).some(s => s.profile !== 'lane') && draw(60, bit) < 1.7 * some) place(1.3, -sign * keep, into, SHAPE.stop, COLOR.red, 'stop', 2.25);
            if (seg.oneway && sign < 0) place(2.1, sign * keep, [-into[0], -into[1]], SHAPE.disc, COLOR.red, 'no_entry', 2.2);
            if (draw(61, bit) < 0.5 * much) {
                const side = sign * keep, at = place(0.55, side, null, null), radius = draw(62, bit) < 0.5 ? 0.3 : 0.4;
                if (at) {
                    // On the side those who come do not keep to, looking back up the lane and in over it.
                    const dir = out(at.row), n = unit(dir[0] * 0.72 - side * at.row.r.n[0] * 0.7, dir[1] * 0.72 - side * at.row.r.n[1] * 0.7), c = [at.foot[0] + n[0] * 0.14, at.foot[1] + 2.55, at.foot[2] + n[1] * 0.14];
                    mesh.line([at.foot, up(at.foot, 2.55 + radius + 0.1)], 0.09, COLOR.orange);
                    mesh.as(TAG.mirror, () => {   // the glass bulges toward who looks into it
                        const first = mesh.vertex([c[0] + n[0] * 0.06, c[1], c[2] + n[1] * 0.06], COLOR.mirror, 0.5, 0.5), round = ring(radius);
                        for (const [u, v] of round) mesh.vertex([c[0] + n[1] * u, c[1] + v, c[2] - n[0] * u], COLOR.mirror, 0.5 + u / radius / 2, 0.5 + v / radius / 2);
                        for (let i = 0; i < round.length; i++) mesh.index.push(first, first + 1 + i, first + 1 + (i + 1) % round.length);
                    });
                    face(TAG.plain, [c[0] - n[0] * 0.03, c[1], c[2] - n[1] * 0.03], [-n[0], -n[1]], ring(radius + 0.035), COLOR.orange);
                    mesh.as(TAG.plain, () => {   // and the rim that holds it
                        const inner = ring(radius), outer = ring(radius + 0.035), p = ([u, v], back) => [c[0] + n[1] * u - n[0] * back, c[1] + v, c[2] - n[0] * u - n[1] * back];
                        for (let i = 0; i < inner.length; i++) { const j = (i + 1) % inner.length; mesh.quad(p(outer[i], 0.03), p(inner[i], 0), p(inner[j], 0), p(outer[j], 0.03), COLOR.orange); }
                    });
                }
            }
        }

        // Before a crossing that has no signals, on the side of those who come to it: a sign that people cross here.
        if (kerbed && seg.profile === 'street') for (const [, sign, d] of crossings) {
            const node = sign > 0 ? seg.a : seg.b, side = -sign * keep, row = rowAt(d + sign * 5.6);
            if (arms(node).filter(s => s.profile === 'street' || s.profile === 'avenue').length >= 3 || draw(63, sign > 0 ? 1 : 0) >= 0.75 * some) continue;
            const foot = bz.offset(row.r, side * (row.road + 0.45), walk);
            if (row.walk < 1.2 || !row.edge(side) || !free(row.d, side, 1.2) || !dry(foot)) continue;
            signPost(foot, [row.r.dir[0] * sign, row.r.dir[1] * sign], SHAPE.crossing, COLOR.blue, 'crossing', 2.3);
            stood.push({ d: row.d, side });
        }

        // A bus stop either side, on some streets and avenues: a little before the far end of the span, the way the buses go.
        const avenue = seg.profile === 'avenue';
        if (kerbed && (avenue || seg.profile === 'street') && length >= 50 && hash(seg.id, 61, Math.round(from)) < (avenue ? 0.6 : 0.2) * much) for (const side of [1, -1]) {
            const way = side * keep, lead = Math.max(16, length * 0.25), want = way > 0 ? to - lead : from + lead;   // way: which way along the stretch traffic on this side goes
            const fits = (d) => [d - 2.4, d, d + 2.4].every(e => { const row = rowAt(e); return row.walk >= 1.3 && row.edge(side) && dry(bz.offset(row.r, side * (row.road + 1), 0)); });
            const d = [0, 3, -3, 6, -6, 9, -9].map(shift => want + shift).find(e => e > from + 10 && e < to - 10 && free(e, side, 3.6) && fits(e));
            if (d === undefined) continue;
            const row = rowAt(d), r = row.r, dir = [r.dir[0] * way, r.dir[1] * way], across = [r.n[0] * side, r.n[1] * side];
            // A place e metres on along the kerb the way the buses go, w from the kerb in over the pavement, h above the pavement.
            const at = (e, w, h = 0) => { const p = bz.offset(r, side * (row.road + w), walk + h); return [p[0] + dir[0] * e, p[1], p[2] + dir[1] * e]; };
            const flat = (p) => [p[0], p[2]], ground = at(0, 0)[1];
            const sheltered = row.walk >= 2.6 && rowAt(d - 2.4).walk >= 2.6 && rowAt(d + 2.4).walk >= 2.6;
            stopPost(at(sheltered ? -2.5 : -0.9, 0.42), dir);
            if (sheltered) {
                // The shelter: two posts and a clear wall at its back, the roof out over the kerb side of the pavement.
                for (const e of [-1.5, 1.5]) mesh.line([at(e, 1.62), at(e, 1.62, 2.45)], 0.09, COLOR.frame);
                slab(TAG.metal, flat(at(0, 1.02)), dir, 1.9, 0.74, ground + 2.45, ground + 2.53, COLOR.roof);
                mesh.as(TAG.plain, () => { for (const e of [-1.5, 0]) mesh.quad(at(e, 1.62, 0.3), at(e + 1.5, 1.62, 0.3), at(e + 1.5, 1.62, 2.25), at(e, 1.62, 2.25), COLOR.clear); });
                for (const h of [0.3, 2.25]) mesh.line([at(-1.5, 1.62, h), at(1.5, 1.62, h)], 0.04, COLOR.frame);
                mesh.line([at(0, 1.62, 0.3), at(0, 1.62, 2.25)], 0.04, COLOR.frame);
                mesh.light(at(0, 1.02, 2.43), [0, -1, 0], [dir[0], 0, dir[1]], 1.2, 0.25, COLOR.lamp, LIGHT.lamp);
                slab(TAG.wood, flat(at(-0.2, 1.36)), dir, 0.8, 0.17, ground + 0.42, ground + 0.47, COLOR.bench);
                for (const e of [-0.8, 0.4]) mesh.line([at(e, 1.36), at(e, 1.36, 0.42)], 0.05, COLOR.frame);
                // At its far end the case with the posters, across the pavement: one to be seen from either way, lit from within.
                slab(TAG.metal, flat(at(1.78, 1.05)), across, 0.6, 0.07, ground + 0.3, ground + 2.2, COLOR.frame);
                const pane = paneOf(SIGN.board, number(draw(70, side))), tone = adColour(draw(71, side), draw(72, side));
                for (const s of [1, -1]) rect(TAG.sign, at(1.78 + s * 0.074, 1.05, 1.25), [dir[0] * s, dir[1] * s], 1.06, 1.76, tone, adCode(draw(73, side + s * 2), 1), pane);
            } else if (row.walk >= 1.4) {
                // No room for one: a bench against the back of the pavement.
                slab(TAG.wood, flat(at(0.6, row.walk - 0.3)), dir, 0.7, 0.17, ground + 0.42, ground + 0.47, COLOR.bench);
                for (const e of [0.05, 1.15]) mesh.line([at(e, row.walk - 0.3), at(e, row.walk - 0.3, 0.42)], 0.05, COLOR.frame);
            }
            if (draw(75, side) < 0.5 * Math.min(1, stuff)) props.push(prop(PROP.bin, sheltered ? at(2.75, 1.3) : at(1.9, row.walk - 0.34), across, own(draw(76, side))));
            stood.push({ d, side }, { d: d - 2.5 * way, side }, { d: d + 2.5 * way, side });
            open.push({ side, from: d - 8, to: d + 8 });
        }

        // Along streets and avenues now and then a round sign on a post of its own, facing those who come along that side.
        if (kerbed && length >= 45) for (const side of [1, -1]) {
            const bit = side > 0 ? 1 : 0, way = side * keep;
            for (let count = Math.max(0, Math.round((length / 90) * much + draw(64, bit) - 0.5)), k = 0; k < count; k++) {
                const row = rowAt(from + 10 + ((k + draw(65, k * 2 + bit)) * (length - 20)) / count), foot = bz.offset(row.r, side * (row.road + 0.42), walk);
                if (row.walk < 1.2 || !row.edge(side) || !free(row.d, side, 1.6) || !dry(foot) || open.some(o => o.side === side && row.d > o.from + 3 && row.d < o.to - 3)) continue;
                const limit = draw(66, k * 2 + bit) < 0.5;
                signPost(foot, [-row.r.dir[0] * way, -row.r.dir[1] * way], SHAPE.disc, limit ? COLOR.white : COLOR.blue, limit ? 'limit' : 'no_parking', 2.4, draw(67, k * 2 + bit) < 0.3);
                stood.push({ d: row.d, side });
            }
        }

        // Cars parked along the kerb, facing the way traffic goes on their side: more of them on an avenue, which has the room.
        const parked = [];
        if (kerbed && cars > 0 && length >= 40 && (avenue || seg.profile === 'street')) for (const side of [1, -1]) {
            const bit = side > 0 ? 1 : 0, way = side * keep;
            for (let count = Math.round((length / (avenue ? 45 : 110)) * cars * (0.2 + 1.3 * draw(92, bit))), k = 0; k < count; k++) {
                const d = from + 14 + ((k + 0.15 + 0.7 * draw(93, k * 2 + bit)) * (length - 28)) / count, row = rowAt(d);
                const car = prop(PROP.car, [0, 0, 0], [row.r.dir[0] * way, row.r.dir[1] * way], own(draw(94, k * 2 + bit))), p = bz.offset(row.r, side * (row.road - 0.25 - car.size[1] / 2), road);
                if (row.road < section.road - 0.05 || !row.edge(side) || !dry(p) || parked.some(q => q.side === side ? Math.abs(q.d - d) < 6.5 : !avenue && Math.abs(q.d - d) < 9)   // (a street has not the room for one either side)
                    || open.some(o => o.side === side && d > o.from - 3 && d < o.to + 3) || clear.some(([c0, c1]) => d > c0 - 3 && d < c1 + 3)) continue;
                car.pos = p;
                props.push(car); parked.push({ d, side });
            }
        }
        // Bicycles left along the kerb, one behind another; now and then a row of scooters.
        if (kerbed && stuff > 0 && length >= 30) for (const side of [1, -1]) {
            const bit = side > 0 ? 1 : 0;
            for (let groups = Math.round((length / 45) * stuff * (0.3 + 1.2 * draw(80, bit))), k = 0; k < groups; k++) {
                const d0 = from + 9 + ((k + draw(81, k * 2 + bit)) * (length - 18)) / groups, n = 1 + Math.floor(draw(82, k * 2 + bit) * 3), flip = draw(84, k * 2 + bit) < 0.5 ? 1 : -1;
                const kind = draw(79, k * 2 + bit) < 0.35 ? PROP.scooter : PROP.bicycle;
                for (let i = 0; i < n; i++) {
                    const d = d0 + i * 1.95, row = rowAt(d), p = bz.offset(row.r, side * (row.road + 0.55), walk), j = (k * 4 + i) * 2 + bit;
                    if (d > to - 9 || row.walk < 1.3 || !row.edge(side) || !free(d, side, 1.3) || !dry(p) || open.some(o => o.side === side && d > o.from + 2 && d < o.to - 2)) continue;
                    const turn = (draw(83, j) - 0.5) * 0.3, c = Math.cos(turn) * flip, s = Math.sin(turn);
                    props.push(prop(kind, p, [row.r.dir[0] * c + row.r.n[0] * s, row.r.dir[1] * c + row.r.n[1] * s], own(draw(85, j))));
                    stood.push({ d, side });
                }
            }
        }
        // A row of cones in the gutter, where something is to be kept clear.
        if (stuff > 0 && length >= 30 && draw(86) < 0.14 * stuff) {
            const side = draw(87) < 0.5 ? 1 : -1, d0 = from + 10 + draw(88) * (length - 26);
            for (let n = 3 + Math.floor(draw(89) * 2), i = 0; i < n; i++) {
                const row = rowAt(d0 + i * 1.6), p = bz.offset(row.r, side * (row.road - 0.32), road);
                if (row.road >= 2 && row.edge(side) && dry(p) && !parked.some(q => q.side === side && Math.abs(q.d - row.d) < 3.5)) props.push(prop(PROP.cone, p, row.r.dir, own(draw(90, i))));
            }
            // and, as often as not, barriers on from them: the road is up there
            if (draw(77) < 0.5) for (let i = 0; i < 2; i++) {
                const row = rowAt(d0 - 2.2 - i * 1.75), p = bz.offset(row.r, side * (row.road - 0.4), road);
                if (row.road >= 2 && row.edge(side) && dry(p) && !parked.some(q => q.side === side && Math.abs(q.d - row.d) < 4)) props.push(prop(PROP.barrier, p, row.r.dir, own(draw(78, i))));
            }
        }
        // What else stands on a pavement: now and then at the kerb the grey box of the electricity, and against the
        // buildings drink machines in a row, a bin for their cans beside them; by a corner, a post box.
        const row0 = (d) => rowAt(Math.max(from, Math.min(to, d)));
        const wall = (row, side) => [-row.r.n[1] * side, row.r.n[0] * side];   // a way along, such that a thing's front (its left) faces the street
        if (kerbed && stuff > 0 && length >= 24) for (const side of [1, -1]) {
            const bit = side > 0 ? 1 : 0;
            for (let count = Math.round((length / 35) * stuff * (0.4 + draw(100, bit))), k = 0; k < count; k++) {
                const d = from + 6 + ((k + draw(101, k * 2 + bit)) * (length - 12)) / count, row = rowAt(d), p = bz.offset(row.r, side * (row.road + 0.6), walk);
                if (row.walk < 1.7 || !row.edge(side) || !free(d, side, 1.4) || !dry(p) || open.some(o => o.side === side && d > o.from - 2 && d < o.to + 2)) continue;
                props.push(prop(PROP.cabinet, p, row.r.dir, own(draw(102, k * 2 + bit)))); stood.push({ d, side });
            }
            for (let count = Math.round((length / 50) * stuff * (0.3 + draw(103, bit))), k = 0; k < count; k++) {
                const d0 = from + 6 + ((k + draw(104, k * 2 + bit)) * (length - 14)) / count, n = 1 + Math.floor(draw(105, k * 2 + bit) * 3), j = k * 2 + bit;
                for (let i = 0; i <= n; i++) {   // the machines, and their bin after them
                    const d = d0 + i * 1.08, row = rowAt(d), kind = i < n ? PROP.vending : PROP.recycle, depth = kind === PROP.vending ? 0.42 : 0.24, p = bz.offset(row.r, side * (row.road + row.walk - depth), walk);
                    if (d > to - 3 || row.walk < 2 || !row.edge(side) || !free(d, side, 0.9) || !dry(p) || open.some(o => o.side === side && d > o.from - 1 && d < o.to + 1)) break;
                    props.push(prop(kind, p, wall(row, side), own(draw(106, j * 4 + i)))); stood.push({ d, side });
                }
            }
            // and against the buildings, between their doors, planters and pots in twos and threes
            for (let count = Math.round((length / 30) * stuff * (0.3 + draw(115, bit))), k = 0; k < count; k++) {
                const d0 = from + 4 + ((k + draw(116, k * 2 + bit)) * (length - 8)) / count, n = 1 + Math.floor(draw(117, k * 2 + bit) * 3), j = k * 2 + bit;
                for (let i = 0; i < n; i++) {
                    const kind = draw(118, j * 4 + i) < 0.55 ? PROP.planter : PROP.plant, thing = prop(kind, [0, 0, 0], row0(d0).r.dir, own(draw(119, j * 4 + i)));
                    const d = d0 + i * (kind === PROP.planter ? thing.size[0] + 0.15 : 0.75), row = rowAt(d), p = bz.offset(row.r, side * (row.road + row.walk - Math.min(thing.size[0], thing.size[1]) / 2 - 0.08), walk);
                    if (d > to - 2 || row.walk < 2.2 || !row.edge(side) || !free(d, side, thing.size[0] / 2 + 0.3) || !dry(p) || open.some(o => o.side === side && d > o.from - 1 && d < o.to + 1)) break;
                    thing.pos = p; thing.dir = row.r.dir;
                    props.push(thing); stood.push({ d, side });
                }
            }
            if (draw(107, bit) < 0.35 * stuff) {   // a post box near one end
                const d = draw(108, bit) < 0.5 ? from + 4 : to - 4, row = rowAt(d), p = bz.offset(row.r, side * (row.road + 0.5), walk);
                if (row.walk >= 1.6 && row.edge(side) && free(d, side, 1) && dry(p)) { props.push(prop(PROP.postbox, p, wall(row, side), own(draw(109, bit)))); stood.push({ d, side }); }
            }
        }
        // A lane has no pavement (or a narrow one), and what its houses put out stands along its edges: planters and pots by the doors,
        // bicycles and scooters, a drink machine or two, the grey box of the electricity, and where the bags go out on
        // their morning, a heap of them under a net.
        if (lane && stuff > 0 && length >= 12) for (const side of [1, -1]) {
            const bit = side > 0 ? 1 : 0;
            let d = from + 3 + draw(110, bit) * 4, k = 0;
            while (d < to - 3 && k < 200) {
                const row = rowAt(d), j = k * 2 + bit, pick = draw(111, j), p = bz.offset(row.r, side * (rim(row) - 0.32), floor);
                const kind = pick < 0.3 ? PROP.planter : pick < 0.45 ? PROP.plant : pick < 0.58 ? PROP.bicycle : pick < 0.66 ? PROP.scooter : pick < 0.74 ? PROP.vending
                    : pick < 0.8 ? PROP.cabinet : pick < 0.88 ? PROP.garbage : pick < 0.94 ? PROP.recycle : PROP.bin;
                const thing = prop(kind, [0, 0, 0], kind === PROP.vending || kind === PROP.recycle || kind === PROP.garbage ? wall(row, side) : row.r.dir, own(draw(112, j)));
                const into = kind === PROP.vending || kind === PROP.recycle || kind === PROP.garbage ? thing.size[1] / 2 : Math.min(thing.size[0], thing.size[1]) / 2;   // as deep as it stands out from the edge
                const at = bz.offset(row.r, side * (rim(row) - 0.12 - into), floor);
                if (rim(row) >= 1.6 && row.edge(side) && free(d, side, thing.size[0] / 2 + 0.4) && dry(p) && draw(113, j) < 0.8 * Math.min(1.25, stuff)) {
                    thing.pos = at;
                    props.push(thing); stood.push({ d, side });
                }
                d += Math.max(thing.size[0], 0.6) + 0.35 + draw(114, j) * 3.2;
                k++;
            }
        }
        return open;
    }

    return { pole, street, mesh, props };
}
