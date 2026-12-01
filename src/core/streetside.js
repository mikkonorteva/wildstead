// What stands beside a street and hangs over it: everything that is not the surface.
//
// roads.js builds what a wheel or a foot goes on. This builds the rest, into the same mesh, from the same
// stretches and the same junctions — so the viewer and the export get it with the roads and need not know of it.
//
//   lamps          along every road, on the pavement where there is one and on the barrier of a viaduct: a post and
//                  its arm as one curve, the lamp as a small box, and under it a light point (see mesh.js).
//   poles, wires   (the setting `wires`) along lanes and streets, the way a city wired overhead has them: a pole
//                  every thirty metres or so on one side, a cross-arm with three wires at its top, three more
//                  one above another lower down and two cables under those, every one hanging a little between
//                  its poles; a transformer on some. Where streets meet, the wires go on from the last pole of
//                  one to the first of the next, so that a district is one web — and on past a stretch too short
//                  for a pole of its own. A lane has its lamps on these poles and no posts of their own.
//                  From the poles to the buildings near them the lines into each (引込線, DROPS): from the
//                  nearest pole, over the street if need be, to its wall under the eaves — the power, and as often
//                  a second for the telephone; and down from some poles, and from the last of a run, a stay wire
//                  to the ground, its foot in a yellow sleeve (支線).
//   street trees   (the setting `streetTrees`) down both pavements of an avenue and along most streets, each in
//                  a small bed. Like the trees of a park (land.js) they are points to put real trees on — the
//                  mesh's `trees` — and plain stand-ins until then.
//   signals        where three streets or more meet — streets and avenues: lanes give way unasked — every arm
//                  has a mast with its arm over the road and a head on it, facing those who come across the
//                  junction, and a small head either side for those on foot. The widest street and what runs
//                  on from it has green, the streets across it red, and the walkers the other way about. Each
//                  lamp that is on is a light point of the kind `signal`.
//   catenary       (also `wires`) over every track that is not in a tunnel: masts every forty-five metres — a
//                  portal over two tracks or more, a post with an arm over one — and for each track a contact
//                  wire, the wire it hangs from, and the droppers between the two.
//   noise walls    along an expressway on a viaduct, on the sides where buildings stand near: panels on the
//                  barrier, their tops leaning in over the road.
//   gantries       over an expressway now and then: two posts, a truss, and a sign over each direction, facing
//                  those who come.
//   lanterns       over some of the lanes that have buildings either side: wires across the lane every few
//                  metres, some of them askew, and on each a row of paper lanterns — red, white, or both by
//                  turns. A lantern is only a point (LIGHT.lantern), to put one on and to light the lane from;
//                  the wire is a curve.
//   footbridges    over a long stretch of avenue, some of them: a deck over the road, a stair down along each
//                  pavement, railings. Lamps and trees keep clear of it.
//
// The small things of a street — its gutters, grates and lids, the patches in its asphalt, tactile paving, the
// lines of a lane, guard rails — are built from here too, but by kerbside.js and into a mesh of their own, which
// is this one's `fine` (the setting `streetDetail`: empty when it is at its least). And so is its furniture —
// what the poles carry, road signs, mirrors, bus stops — by furniture.js, into this one's `furniture`.
//
// Posts, masts, wires, rails and trusses are curves; decks, steps, panels and heads are faces. Everything is
// the same every time the same city is built: what varies is drawn from the numbers of the stretch it belongs to.

import * as bz from './bezier.js';
import { lanesOf } from './network.js';
import { Mesh, TAG, LIGHT } from './mesh.js';
import { tree, trunk } from './land.js';
import { kerbside } from './kerbside.js';
import { furniture } from './furniture.js';

// Street lamps by type of road: how far apart, how tall, how far the arm reaches over the road, whether on both sides
// (else on one and the other in turn), and the colour of the light — warm in a street, white on an avenue, sodium on an expressway.
const LAMPS = {
    lane: { every: 32, tall: 5, arm: 0.5, both: false, color: 0xffe9c9 },
    street: { every: 30, tall: 7, arm: 1.2, both: false, color: 0xffe9c9 },
    avenue: { every: 36, tall: 9, arm: 2, both: true, color: 0xf3f6ff },
    highway: { every: 40, tall: 10, arm: 2, both: true, color: 0xffbe78 },
};
const POST = 0x5b6066, POLE = 0x9a968f, WIRE = 0x26282b, CABLE = 0x18191b, STEEL = 0x7b8186, DRUM = 0x8b9094;
// The wires of a pole: [how far across the street from the pole, how far below its top, how much it hangs per metre of span, how thick].
// Three on the cross-arm, three one above another on the side of the road, two cables under those.
const WIRES = [[-0.8, 0.25, 0.012, 0.02], [0.15, 0.25, 0.012, 0.02], [0.8, 0.25, 0.012, 0.02],
    [0.25, 2.6, 0.02, 0.025], [0.25, 2.95, 0.02, 0.025], [0.25, 3.3, 0.02, 0.025], [0.2, 4.2, 0.022, 0.05], [0.2, 4.7, 0.022, 0.05]];
// The lines into the buildings (see the top of the file): how far a building may be from its pole, how high a
// building may be and still have one, how many have a second line, and where on the pole they leave it; the stays.
const DROPS = { reach: 26, tallest: 16, second: 0.55, from: [3.6, 4.3], sleeve: 0xe0c020, stay: 0.22, black: 0x1c1d1f };
const SIGNAL = { mast: 0xb3b7ba, head: 0x33373a, red: 0xff3b2f, green: 0x2fe6a8, amber: 0x4a3a12, redOff: 0x4a1512, greenOff: 0x0f3a2c, plate: 0x2c5aa8 };
const CATENARY = { every: 45, contact: 5.3, carry: 6.3, sag: 0.75, rail: 0.18, mast: 0x6f7a72, tall: 7.5 };
const NOISE = { panel: 0x9fa8a4, top: 0xb9cbd0, tall: 3, lean: 0.7, crown: 1.1, reach: 40 };
const GANTRY = { board: 0x1b6b4a, back: 0x70757a, tall: 8.4 };
const FOOTBRIDGE = { colours: [0xa9b8ad, 0xc9c3ae, 0x9fb0bd], tread: 0x7d8280, under: 4.7, deck: 0.6, wide: 1.1, stair: 0.65, run: 0.3 };
const BED = 0x4e5f3c;
// Lanterns over a lane: how many of the lanes between buildings have them, and their colours — red, white, or the two by turns.
const LANTERN_SHARE = 0.35, LANTERN_RED = 0xe0503a, LANTERN_WHITE = 0xf4efe2;

// A number in 0…1 from up to three whole ones: the same every time, and as good as random.
function hash(a, b = 0, c = 0) {
    let h = Math.imul(a | 0, 0x9E3779B1) ^ Math.imul((b | 0) + 0x7f4a7c15, 0x85EBCA6B) ^ Math.imul((c | 0) + 0x165667b1, 0xC2B2AE35);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
}
const up = (p, h) => [p[0], p[1] + h, p[2]];
const mix = (p, q, s) => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s, p[2] + (q[2] - p[2]) * s];
const apart = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
// A wire from p to q that hangs so far at its middle.
const hang = (mesh, p, q, sag, width, color) => mesh.line([0, 0.25, 0.5, 0.75, 1].map(s => { const at = mix(p, q, s); at[1] -= sag * 4 * s * (1 - s); return at; }), width, color);
// A flat four-sided face that looks the way n does, whichever way its corners run.
function facing(mesh, n, a, b, c, d, color) {
    const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const front = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (front[0] * n[0] + front[1] * n[1] + front[2] * n[2] >= 0) mesh.quad(a, b, c, d, color); else mesh.quad(a, d, c, b, color);
}
// An upright box with a floor to it: something seen from below.
function block(mesh, centre, axis, halfLong, halfWide, y0, y1, color, top = color) {
    mesh.box(centre, axis, halfLong, halfWide, y0, y1, color, top);
    const ax = [axis[0] * halfLong, axis[1] * halfLong], side = [-axis[1] * halfWide, axis[0] * halfWide];
    mesh.quad(...[[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, s]) => [centre[0] + ax[0] * a + side[0] * s, y0, centre[1] + ax[1] * a + side[1] * s]), color);
}
// A truss between two lines of points: both lines, and a zigzag between them every so many metres.
function truss(mesh, p0, p1, q0, q1, every, width, color) {
    mesh.line([p0, p1], width, color); mesh.line([q0, q1], width, color);
    const n = Math.max(2, Math.round(apart(p0, p1) / every));
    mesh.line(Array.from({ length: n + 1 }, (_, i) => i % 2 ? mix(q0, q1, i / n) : mix(p0, p1, i / n)), width * 0.6, color);
}

// Whether a building stands within reach of a place: (x, z, reach) → true or false.
function buildingsNear(net) {
    const size = 64, cells = new Map(), key = (i, j) => (i + 32768) * 65536 + j + 32768;
    for (const b of net.buildings.values()) {
        const xs = b.outline.map(p => p[0]), zs = b.outline.map(p => p[1]), box = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
        for (let i = Math.floor(box[0] / size); i <= Math.floor(box[2] / size); i++) for (let j = Math.floor(box[1] / size); j <= Math.floor(box[3] / size); j++) {
            const k = key(i, j);
            if (cells.has(k)) cells.get(k).push(box); else cells.set(k, [box]);
        }
    }
    return (x, z, reach) => {
        if (!cells.size) return false;
        for (let i = Math.floor((x - reach) / size); i <= Math.floor((x + reach) / size); i++) for (let j = Math.floor((z - reach) / size); j <= Math.floor((z + reach) / size); j++) {
            for (const box of cells.get(key(i, j)) ?? []) if (Math.hypot(Math.max(box[0] - x, 0, x - box[2]), Math.max(box[1] - z, 0, z - box[3])) <= reach) return true;
        }
        return false;
    };
}

// The builder of all of it for one city. ends: what the junctions left of every stretch (see junction in roads.js);
// fitted: the stretches as the ground took them; wet: whether a place is water, or null; said: the settings;
// level: how high a kerb, a road's surface and a viaduct's barrier stand over the centre line, and how near the
// ground a road lies on it. trees: false leaves the stand-in trees out (their points are in mesh.trees either way).
// kerbs: the lines of the kerbs round the corners, and carriage: how far a place is from the edge of the
// carriageways (see junction and surfaces in roads.js) — for the small things of a street (kerbside.js).
// Returns street(), rail() and raised(), to be asked for every span of every stretch, and finish(), to be asked last.
// The streets as one goes along them: stretches of one type that run on through a junction are one street — at a
// node the two of a type most nearly in line (within 40° of straight on), then the next two so. Segment id → the
// street's number: the lowest id among its stretches, the same every time. (What is planted along a street is of one
// planting from end to end, and whoever puts real trees there gives a street one kind of tree.)
export function streetsOf(net) {
    const of = new Map([...net.segments.keys()].map(id => [id, id]));
    const find = (id) => { while (of.get(id) !== id) { of.set(id, of.get(of.get(id))); id = of.get(id); } return id; };
    for (const [node, links] of net.links) {
        const arms = [];
        for (const id of links) {
            const seg = net.segments.get(id);
            if (!seg || seg.a === seg.b) continue;
            const t = bz.tangentAt(net.curve(seg), seg.a === node ? 0 : 1), len = Math.hypot(t[0], t[2]) || 1, away = seg.a === node ? 1 : -1;
            arms.push({ id, profile: seg.profile, x: (away * t[0]) / len, z: (away * t[2]) / len });
        }
        const pairs = [];
        for (let i = 0; i < arms.length; i++) for (let j = i + 1; j < arms.length; j++) {
            const a = arms[i], b = arms[j], dot = a.x * b.x + a.z * b.z;
            if (a.profile === b.profile && dot < -0.766) pairs.push([dot, Math.min(a.id, b.id), Math.max(a.id, b.id)]);
        }
        pairs.sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]);
        const joined = new Set();
        for (const [, a, b] of pairs) {
            if (joined.has(a) || joined.has(b)) continue;
            joined.add(a); joined.add(b);
            const ra = find(a), rb = find(b);
            if (ra !== rb) of.set(Math.max(ra, rb), Math.min(ra, rb));
        }
    }
    return new Map([...of.keys()].map(id => [id, find(id)]));
}

export function streetside(net, mesh, { ends, fitted, keepLeft, wet, said, level, trees = true, kerbs = [], carriage = () => 1e4 }) {
    const joints = new Map(), planted = [];   // joints: node id → the pole nearest it on every arm, to carry the wires across
    let streets = null;   // segment id → its street (streetsOf): found when the first street that may have trees is come to
    const poles = [], through = new Map();   // poles: every one, for the lines into the buildings; through: node id → the nodes a stretch without a pole joins it to
    const things = said.streetDetail > 0 ? furniture({ net, level, wet, much: said.streetDetail * 2, hash, keepLeft, gaudy: said.signColours, stuff: said.props * 2, cars: said.parkedCars * 2 }) : null;
    const small = said.streetDetail > 0 ? kerbside({ net, level, wet, much: said.streetDetail * 2, hash, carriage, things }) : null;
    let near = null;
    const spanOf = (curve, span, a, b) => {
        const table = bz.arcTable(curve);
        return { table, from: Math.max(table.distance(span.t0), a ? table.distance(a.t) : 0), to: Math.min(table.distance(span.t1), b ? table.distance(b.t) : table.total),
            at: (d) => bz.crossAt(curve, table.param(d)) };
    };
    // The sample of a stretch (see ground in roads.js) nearest a place along it, and where its kerb line runs there:
    // on the pavement by the kerb, or where there is none at the very edge of the road.
    const sampleAt = (samples, d) => samples[Math.min(samples.length - 1, Math.max(0, Math.round(((d - samples[0].d) / (samples.at(-1).d - samples[0].d || 1)) * (samples.length - 1))))];
    const kerbAt = (samples, d) => {
        const s = sampleAt(samples, d), paved = s.half - s.road >= 0.6;
        return { s, paved, w: paved ? s.road + 0.45 : Math.max(0.3, s.road - 0.2), lift: paved ? level.kerb : level.surface };
    };
    const within = (clear, d) => clear.some(([p, q]) => d >= p && d <= q);

    // A lamp on its own post: the foot, how tall, which way the arm reaches and how far.
    function lamp(foot, r, side, spec) {
        const head = up(foot, spec.tall), end = [head[0] - side * r.n[0] * spec.arm, head[1] + 0.25, head[2] - side * r.n[1] * spec.arm];
        mesh.line([foot, head, end], 0.14, POST);
        shade(end, r, spec.color);
    }
    function shade(end, r, color) {
        mesh.as(TAG.metal, () => mesh.box([end[0], end[2]], r.n, 0.35, 0.14, end[1] - 0.12, end[1], POST));
        mesh.light([end[0], end[1] - 0.13, end[2]], [0, -1, 0], [r.dir[0], 0, r.dir[1]], 0.7, 0.28, color, LIGHT.street);
    }

    // The lamps of a span, between the junctions at its ends: where each stands along it and on which side.
    function lampPlaces(seg, from, to) {
        const spec = LAMPS[seg.profile], d0 = from + 4, d1 = to - 4;
        if (!spec || seg.dark || d1 - d0 < 10) return { d0, d1, count: 0, places: [] };   // (seg.dark: a way nobody lights — a path across the country)
        const count = Math.max(1, Math.round((d1 - d0) / spec.every)), places = [];
        for (let k = 0; k < count; k++) for (const side of spec.both ? [1, -1] : [(k + seg.id) % 2 ? 1 : -1]) places.push({ d: d0 + ((k + 0.5) * (d1 - d0)) / count, side });
        return { d0, d1, count, places };
    }

    // A footbridge across the street at d. False when the street has not the room for one there.
    function footbridge(seg, samples, at, d, from, to) {
        const F = FOOTBRIDGE, risers = 28, reach = F.wide + risers * F.run, s = sampleAt(samples, d), road = s.road;
        if (d - reach - 3 < from || d + reach + 3 > to) return false;
        for (const e of [d - reach, d, d + reach]) { const q = sampleAt(samples, e), r = at(e); if (q.half - q.road < 2.6 || Math.abs(q.road - road) > 0.05 || wet?.(r.p[0], r.p[2])) return false; }
        const r = at(d), under = r.p[1] + F.under, top = under + F.deck, end = road + 1.6, colour = F.colours[Math.floor(hash(seg.id, 31) * F.colours.length)];
        const on = (w, e, h) => [r.p[0] + r.n[0] * w + r.dir[0] * e * F.wide, top + h, r.p[2] + r.n[1] * w + r.dir[1] * e * F.wide];
        const turn = hash(seg.id, 32) < 0.5 ? 1 : -1;   // which way the stair on the left goes down; the other goes the other way
        mesh.as(TAG.metal, () => {
            block(mesh, [r.p[0], r.p[2]], r.n, end, F.wide, under, top, colour, F.tread);
            for (const side of [1, -1]) {
                const foot = bz.offset(r, side * (road + 0.6), 0);
                mesh.box([foot[0], foot[2]], r.n, 0.22, 0.22, r.p[1] + level.kerb, under, colour);
                // The stair: its steps one by one along the pavement, a slope under them and a prop at its middle.
                const way = side * turn, w = side * (road + 0.95), last = at(d + way * reach), rise = (top - (last.p[1] + level.kerb)) / risers;
                const stepAt = (k) => at(d + way * (F.wide + k * F.run));
                for (let k = 1; k < risers; k++) {
                    const q = at(d + way * (F.wide + (k - 0.5) * F.run)), c = bz.offset(q, w, 0);
                    mesh.box([c[0], c[2]], q.dir, F.run / 2, F.stair, top - k * rise - 0.2, top - k * rise, colour, F.tread);
                }
                const head = stepAt(0), tail = stepAt(risers - 1), low = top - (risers - 1) * rise - 0.2;
                mesh.quad(...[[head, w - side * F.stair, top - 0.2 - rise], [tail, w - side * F.stair, low], [tail, w + side * F.stair, low], [head, w + side * F.stair, top - 0.2 - rise]]
                    .map(([q, across, y]) => { const p = bz.offset(q, across, 0); return [p[0], y, p[2]]; }), colour);
                const mid = stepAt(risers / 2), prop = bz.offset(mid, w, 0);
                mesh.box([prop[0], prop[2]], mid.dir, 0.18, 0.18, mid.p[1] + level.kerb, top - (risers / 2) * rise - 0.2, colour);
                // Its handrails, either side.
                for (const edge of [-1, 1]) {
                    const rail = [];
                    for (let k = 0; k <= risers; k += 2) { const p = bz.offset(stepAt(k), w + edge * F.stair, 0); rail.push([p[0], top - k * rise + 1, p[2]]); }
                    mesh.line(rail, 0.06, POST);
                    for (let k = 0; k < rail.length; k += 3) mesh.line([up(rail[k], -1), rail[k]], 0.05, POST);
                }
            }
        });
        // The railings of the deck: along each edge, but for where a stair leaves it, and across each end.
        for (const e of [-1, 1]) {
            const w0 = turn === -e ? -(road + 0.3) : -end, w1 = turn === e ? road + 0.3 : end, posts = Math.max(2, Math.round((w1 - w0) / 1.6));
            for (const h of [1.1, 0.55]) mesh.line([on(w0, e, h), on(w1, e, h)], h > 1 ? 0.07 : 0.05, POST);
            for (let i = 0; i <= posts; i++) { const w = w0 + ((w1 - w0) * i) / posts; mesh.line([on(w, e, 0), on(w, e, 1.1)], 0.06, POST); }
        }
        for (const w of [-end, end]) for (const h of [1.1, 0.55]) mesh.line([on(w, -1, h), on(w, 1, h)], h > 1 ? 0.07 : 0.05, POST);
        return true;
    }

    // A utility pole: its foot, the cross-section of the street there, the side of the street it is on. Returns where its wires are held.
    function pole(seg, k, foot, r, side, lane) {
        const tall = (lane ? 10.4 : 11.8) + hash(seg.id, k, 3) * 1.2, top = up(foot, tall);
        const at = (across, below) => [top[0] + r.n[0] * across, top[1] - below, top[2] + r.n[1] * across];
        mesh.line([foot, top], 0.3, POLE);
        mesh.line([at(-0.95, 0.35), at(0.95, 0.35)], 0.09, STEEL);
        if (hash(seg.id, k, 4) < 0.3) {   // a transformer, hung beside the pole
            const c = [foot[0] + r.dir[0] * 0.48, foot[2] + r.dir[1] * 0.48];
            mesh.as(TAG.metal, () => mesh.drum(c, 0.3, top[1] - 2.2, top[1] - 1.3, DRUM, 8));
            mesh.line([at(0, 1.5), [c[0], top[1] - 1.5, c[1]]], 0.06, STEEL);
        }
        if (lane) {   // …and a lane's lamp
            const spec = LAMPS.lane, end = [foot[0] - side * r.n[0] * 0.9, foot[1] + spec.tall + 0.5, foot[2] - side * r.n[1] * 0.9];
            mesh.line([up(foot, spec.tall + 0.2), end], 0.08, POST);
            shade(end, r, spec.color);
        }
        things?.pole(seg, foot, r, side, tall, lane);
        poles.push({ foot, top, r, side, seg: seg.id, k });
        return WIRES.map(([across, below], j) => at(j < 3 ? across : -side * across, below));
    }
    const string = (p, q) => {
        // The three on the cross-arms the way round that does not cross them.
        const cross = apart(p[0], q[0]) + apart(p[2], q[2]) > apart(p[0], q[2]) + apart(p[2], q[0]);
        WIRES.forEach(([, , sag, width], j) => { const to = q[cross && j < 3 ? 2 - j : j]; hang(mesh, p[j], to, sag * apart(p[j], to), width, j < 6 ? WIRE : CABLE); });
    };

    // A span of a street on the ground, between the junctions at its ends (a, b: null where it does not reach one).
    function street(seg, curve, section, span, a, b, samples) {
        const { from, to, at } = spanOf(curve, span, a, b), profile = seg.profile, clear = [], posts = [], grown = [];   // posts: what stands on the kerb line, [{ d, side }]; grown: the trees beside it
        if (profile === 'avenue' && to - from >= 110 && hash(seg.id, 11, Math.round(span.t0 * 1000)) < 0.55) {
            const d = from + (to - from) * (0.35 + 0.3 * hash(seg.id, 12));
            if (footbridge(seg, samples, at, d, from, to)) clear.push([d - 12, d + 12]);
        }
        const lamps = lampPlaces(seg, from, to), wiring = said.wires && (profile === 'lane' || profile === 'street'), wired = wiring && to - from >= 14, lane = profile === 'lane';
        if (wiring && !wired && span.t0 === 0 && span.t1 === 1) for (const [x, y] of [[seg.a, seg.b], [seg.b, seg.a]]) { if (through.has(x)) through.get(x).push(y); else through.set(x, [y]); }   // (too short for a pole: the wires go on over it)
        const poleSide = seg.id % 2 ? 1 : -1;
        if (wired) {
            // The poles stand where the lamps do not: at the ends of the lengths the lamps stand in the middle of.
            const places = lamps.count ? Array.from({ length: lamps.count + 1 }, (_, k) => lamps.d0 + (k * (lamps.d1 - lamps.d0)) / lamps.count) : [(from + to) / 2];
            let before = null, first = null;
            places.forEach((d, k) => {
                const r = at(d), kerb = kerbAt(samples, d), foot = bz.offset(r, poleSide * kerb.w, kerb.lift);
                if (wet?.(foot[0], foot[2])) return;
                const held = pole(seg, k, foot, r, poleSide, lane);
                posts.push({ d, side: poleSide });
                if (before) string(before, held);
                first ??= held; before = held;
            });
            const join = (node, held) => { if (held) { if (joints.has(node)) joints.get(node).push(held); else joints.set(node, [held]); } };
            if (span.t0 === 0) join(seg.a, first);
            if (span.t1 === 1) join(seg.b, before);
        }
        if (!(wired && lane)) for (const { d, side } of lamps.places) {
            if (within(clear, d)) continue;
            const r = at(d), kerb = kerbAt(samples, d);
            lamp(bz.offset(r, side * kerb.w, kerb.lift), r, side, LAMPS[profile]);
            posts.push({ d, side });
        }
        // Trees: down both pavements of an avenue, and along most streets — on the side without the poles. A street's
        // trees were planted together, from one end of it to the other: one size to a street (age), each tree a tenth
        // over or under it.
        const avenue = profile === 'avenue';
        const street = said.streetTrees && (avenue || profile === 'street') ? (streets ??= streetsOf(net)).get(seg.id) ?? seg.id : null;
        if (street !== null && (avenue || hash(street, 21) < 0.8)) {   // (a street has them from end to end, or not at all)
            const every = avenue ? 9 : 8, d0 = from + 8, d1 = to - 8, n = Math.floor((d1 - d0) / every);
            for (let k = 0; n >= 1 && k <= n; k++) for (const side of avenue || !wired ? [1, -1] : [-poleSide]) {
                const d = d0 + ((d1 - d0) * k) / n, s = sampleAt(samples, d);
                if (within(clear, d) || s.half - s.road < (avenue ? 2.2 : 1.3) || posts.some(p => p.side === side && Math.abs(p.d - d) < 3)) continue;
                const r = at(d), pos = bz.offset(r, side * (s.road + (avenue ? 1 : 0.7)), level.kerb), size = hash(seg.id, k * 2 + (side > 0 ? 1 : 0), 5);
                if (wet?.(pos[0], pos[2])) continue;
                grown.push({ d, side });
                const seed = Math.floor(hash(seg.id, k * 2 + (side > 0 ? 1 : 0), 6) * 65536), bed = avenue ? 0.6 : 0.38;
                const age = hash(street, 31, 5), own = 0.9 + 0.2 * size;
                planted.push({ pos, height: (avenue ? 7 + 4 * age : 4.5 + 2 * age) * own, radius: (avenue ? 1.9 + 1.1 * age : 1.1 + 0.5 * age) * own, zone: 0, seed, turn: seed % 360, where: 'street', group: street, kind: profile });
                mesh.as(TAG.green, () => mesh.polygon([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) =>
                    [pos[0] + (r.dir[0] * u + r.n[0] * v) * bed, pos[1] + 0.012, pos[2] + (r.dir[1] * u + r.n[1] * v) * bed]), BED));
            }
        }
        if (profile === 'lane' && to - from >= 16 && hash(seg.id, 31) < LANTERN_SHARE) lanterns(seg, samples, at, from, to, clear);
        if (profile === 'highway') gantry(seg, section, from, to, at, section.half - 0.3, level.surface, span);
        small?.street(seg, section, span, a, b, samples, at, from, to, clear, [...posts, ...grown]);
    }

    // Lanterns over a lane (see the top of the file): a wire across it every few metres — where there are buildings to
    // tie it to either side —, every other one askew, and a row of lanterns hanging from it.
    function lanterns(seg, samples, at, from, to, clear) {
        near ??= buildingsNear(net);
        const every = 3 + 1.6 * hash(seg.id, 32), pitch = 0.9 + 0.35 * hash(seg.id, 33), high = 4.7 + 0.8 * hash(seg.id, 34), look = hash(seg.id, 35);
        const colourOf = (k, i) => look < 0.55 ? LANTERN_RED : look < 0.8 ? LANTERN_WHITE : (k + i) % 2 ? LANTERN_RED : LANTERN_WHITE;
        const d0 = from + 2.5, d1 = to - 2.5, n = Math.floor((d1 - d0) / every);
        for (let k = 0; k <= n; k++) {
            const d = d0 + k * every;
            if (within(clear, d)) continue;
            const s = sampleAt(samples, d), reach = s.half + 0.5, skew = k % 2 ? (hash(seg.id, 36, k) - 0.5) * every * 1.4 : 0;
            const ra = at(Math.max(from, Math.min(to, d - skew / 2))), rb = at(Math.max(from, Math.min(to, d + skew / 2)));
            const pa = bz.offset(ra, reach, high), pb = bz.offset(rb, -reach, high);
            if (!near(pa[0], pa[2], 3) || !near(pb[0], pb[2], 3) || wet?.(pa[0], pa[2])) continue;   // nothing to tie it to
            const span = Math.hypot(pb[0] - pa[0], pb[2] - pa[2]), sag = 0.15 + 0.03 * span, steps = 8;
            const along = (t) => [pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t - sag * 4 * t * (1 - t), pa[2] + (pb[2] - pa[2]) * t];
            mesh.line(Array.from({ length: steps + 1 }, (_, i) => along(i / steps)), 0.012, WIRE);
            const count = Math.max(1, Math.floor((span - 0.8) / pitch)), dir = [(ra.dir[0] + rb.dir[0]) / 2, (ra.dir[1] + rb.dir[1]) / 2], l = Math.hypot(dir[0], dir[1]) || 1;
            for (let i = 0; i < count; i++) {
                const t = (0.4 + (i + 0.5) * ((span - 0.8) / count)) / span, p = along(t);
                mesh.light([p[0], p[1] - 0.32, p[2]], [dir[0] / l, 0, dir[1] / l], [0, 1, 0], 0.34, 0.48, colourOf(k, i), LIGHT.lantern);
            }
        }
    }

    // The wires over a span of track: on the ground or on a viaduct, but not in a tunnel.
    function rail(seg, curve, section, span, a, b) {
        const { from, to, at } = spanOf(curve, span, a, b), length = to - from, C = CATENARY;
        if (!said.wires || length < 6 || bz.pointAt(curve, (span.t0 + span.t1) / 2)[1] < -level.low) return;
        const half = section.deck, tracks = lanesOf(seg), count = Math.max(1, Math.round(length / C.every)), gap = length / count;
        const trackAt = (k) => (k - (tracks - 1) / 2) * ((2 * half) / tracks);
        for (let m = 0; m < count; m++) {
            const r = at(from + (m + 0.5) * gap);
            if (tracks === 1) {   // a post beside the track, an arm out over it and a stay under the arm
                const side = seg.id % 2 ? 1 : -1, foot = bz.offset(r, side * half, 0);
                mesh.line([foot, up(foot, C.tall - 0.3)], 0.24, C.mast);
                mesh.line([up(foot, C.tall - 0.8), bz.offset(r, 0, C.rail + C.carry)], 0.08, C.mast);
                mesh.line([up(foot, C.contact + 0.2), bz.offset(r, side * 0.3, C.rail + C.contact + 0.05)], 0.05, C.mast);
            } else {              // a portal: a post either side, a truss across, and a drop to every track
                for (const side of [1, -1]) mesh.line([bz.offset(r, side * half, 0), bz.offset(r, side * half, C.tall)], 0.26, C.mast);
                truss(mesh, bz.offset(r, -half, C.tall - 0.6), bz.offset(r, half, C.tall - 0.6), bz.offset(r, -half, C.tall), bz.offset(r, half, C.tall), 1.2, 0.1, C.mast);
                for (let k = 0; k < tracks; k++) mesh.line([bz.offset(r, trackAt(k), C.tall - 0.6), bz.offset(r, trackAt(k), C.rail + C.carry)], 0.05, C.mast);
            }
            // On some of the masts a signal: its head on the post, and the one lamp of it that is on.
            const draw = hash(seg.id, m, Math.round(from));
            if (draw < 0.3) {
                const side = seg.id % 2 ? 1 : -1, post = bz.offset(r, side * (half - 0.35), 0), y = 4.3, colour = draw < 0.17 ? SIGNAL.green : draw < 0.22 ? 0xffb02e : SIGNAL.red;
                mesh.line([up(post, y - 0.45), up(post, y + 0.45)], 0.3, SIGNAL.head);
                mesh.light(up(post, y + (draw < 0.17 ? -0.2 : draw < 0.22 ? 0 : 0.2)), [r.dir[0], 0, r.dir[1]], [0, 1, 0], 0.22, 0.22, colour, LIGHT.lamp);
            }
        }
        // Each track's wires: the one the trains touch runs level, the one it hangs from is highest at the masts.
        const steps = count * 8;
        for (let k = 0; k < tracks; k++) {
            const w = trackAt(k), contact = [], carry = [];
            for (let i = 0; i <= steps; i++) {
                const r = at(from + (length * i) / steps), s = ((i + 4) % 8) / 8, low = bz.offset(r, w, C.rail + C.contact), high = bz.offset(r, w, C.rail + C.carry - C.sag * 4 * s * (1 - s));
                contact.push(low); carry.push(high);
                if (i % 2 === 0 && i % 8 !== 4 && i > 0 && i < steps) mesh.line([high, low], 0.012, WIRE);
            }
            mesh.line(contact, 0.02, WIRE); mesh.line(carry, 0.02, WIRE);
        }
    }

    // A sign gantry over an expressway, on some of its longer spans: where its posts stand and on what.
    function gantry(seg, section, from, to, at, w, lift, span) {
        if (to - from < 140 || hash(seg.id, 41, Math.round(span.t0 * 1000)) > 0.6) return;
        const r = at(from + (to - from) * (0.3 + 0.4 * hash(seg.id, 42))), G = GANTRY, y = r.p[1];
        for (const side of [1, -1]) mesh.line([bz.offset(r, side * w, lift), bz.offset(r, side * w, G.tall)], 0.3, STEEL);
        truss(mesh, bz.offset(r, -w, G.tall - 1.8), bz.offset(r, w, G.tall - 1.8), bz.offset(r, -w, G.tall), bz.offset(r, w, G.tall), 1.6, 0.14, STEEL);
        // A board over each direction, facing those who come: traffic runs from a to b on the side it keeps to.
        const road = Math.min(section.road, w - 0.5), keep = keepLeft ? 1 : -1;
        for (const [centre, wide, toward] of seg.oneway ? [[0, road * 1.3, -1]] : [[keep * road / 2, road * 0.85, -1], [-keep * road / 2, road * 0.85, 1]]) {
            const n = [r.dir[0] * toward, r.dir[1] * toward], c = [r.p[0] + r.n[0] * centre + n[0] * 0.3, r.p[2] + r.n[1] * centre + n[1] * 0.3];
            mesh.as(TAG.metal, () => block(mesh, c, r.n, wide / 2, 0.05, y + G.tall - 2.7, y + G.tall - 0.1, G.back));
            const face = (u, h) => [c[0] + r.n[0] * u * (wide / 2 - 0.08) + n[0] * 0.06, y + G.tall - (h ? 0.18 : 2.62), c[1] + r.n[1] * u * (wide / 2 - 0.08) + n[1] * 0.06];
            mesh.as(TAG.sign, () => facing(mesh, [n[0], 0, n[1]], face(-1, 0), face(1, 0), face(1, 1), face(-1, 1), G.board));
        }
    }

    // A span of a road off the ground, from one end to the other (a, b: the junctions it reaches, or null; from, to: where the strip runs — see strip in roads.js).
    function raised(seg, curve, section, span, a, b, from, to) {
        const tunnel = bz.pointAt(curve, (span.t0 + span.t1) / 2)[1] < 0;
        if (tunnel) return;   // nothing stands in a tunnel
        const here = spanOf(curve, span, a, b), { table, at } = here;
        for (const { d, side } of lampPlaces(seg, here.from, here.to).places) { const r = at(d); lamp(bz.offset(r, side * section.deck, level.barrier), r, side, LAMPS[seg.profile]); }
        if (seg.profile !== 'highway') return;
        gantry(seg, section, here.from, here.to, at, section.deck, level.barrier, span);
        // Noise walls: on each side, along the parts of it that have buildings near.
        near ??= buildingsNear(net);
        const N = NOISE, half = section.deck, d0 = table.distance(from.t), d1 = table.distance(to.t);
        for (const side of [1, -1]) {
            const key = side > 0 ? 'left' : 'right', p = Math.max(d0, from.free?.[key] ?? 0), q = Math.min(d1, table.total - (to.free?.[key] ?? 0));
            if (q - p < 16) continue;
            const n = Math.ceil((q - p) / 8), loud = Array.from({ length: n + 1 }, (_, i) => { const r = at(p + ((q - p) * i) / n), e = bz.offset(r, side * half, 0); return r.p[1] > 3 && near(e[0], e[2], N.reach); });
            for (let i = 0; i <= n; i++) {
                if (!loud[i]) continue;
                let j = i;
                while (j < n && loud[j + 1]) j++;
                const u = p + ((q - p) * i) / n, v = p + ((q - p) * j) / n, steps = Math.ceil((v - u) / 4);
                if (v - u >= 16) {
                    const rows = Array.from({ length: steps + 1 }, (_, k) => at(u + ((v - u) * k) / steps)), line = (w, lift) => rows.map(r => bz.offset(r, side * w, lift));
                    mesh.as(TAG.metal, () => mesh.strip(line(half, level.barrier + N.tall), line(half, level.barrier), N.panel));
                    mesh.as(TAG.plain, () => mesh.strip(line(half - N.lean, level.barrier + N.tall + N.crown), line(half, level.barrier + N.tall), N.top));
                    for (const r of rows) mesh.line([bz.offset(r, side * half, level.barrier), bz.offset(r, side * half, level.barrier + N.tall), bz.offset(r, side * (half - N.lean), level.barrier + N.tall + N.crown)], 0.12, POST);
                }
                i = j;
            }
        }
    }

    // The signals of a junction (see the top of the file).
    function signals(node) {
        if (Math.abs(node.pos[1]) > level.low) return;
        const arms = [];
        for (const seg of net.segmentsAt(node.id)) for (const end of ['a', 'b']) {
            const cut = ends.get(seg.id + end), spans = fitted.get(seg.id);
            if (seg[end] !== node.id || !cut?.crossing || !spans || (seg.profile !== 'street' && seg.profile !== 'avenue')) continue;
            const curve = net.curve(seg), table = bz.arcTable(curve), sign = end === 'a' ? 1 : -1, d = table.distance(cut.t);
            const r = bz.crossAt(curve, table.param(d + sign * 0.25)), kerb = kerbAt(end === 'a' ? spans[0] : spans.at(-1), d);
            if (kerb.paved) arms.push({ seg, r, kerb, out: [r.dir[0] * sign, r.dir[1] * sign], exit: sign * (keepLeft ? -1 : 1) });   // exit: the side of the arm traffic leaves the junction by — n is the left of a stretch in plan, and its right in the world
        }
        if (arms.length < 3) return;
        const main = arms.reduce((best, arm) => arm.kerb.s.road > best.kerb.s.road + 0.01 || (Math.abs(arm.kerb.s.road - best.kerb.s.road) <= 0.01 && arm.seg.id < best.seg.id) ? arm : best);
        const S = SIGNAL;
        // A lamp of a head: a small face, and a light point when it is on.
        const lens = (c, n, across, size, color, on) => {
            const h = size / 2, p = (u, v) => [c[0] + across[0] * u * h, c[1] + v * h, c[2] + across[1] * u * h];
            mesh.as(on ? TAG.sign : TAG.metal, () => facing(mesh, n, p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), color));
            if (on) mesh.light([c[0] + n[0] * 0.02, c[1], c[2] + n[2] * 0.02], n, [0, 1, 0], size, size, color, LIGHT.signal);
        };
        for (const { seg, r, kerb, out, exit } of arms) {
            const go = Math.abs(out[0] * main.out[0] + out[1] * main.out[1]) > 0.7, road = kerb.s.road;
            // The mast, on the side traffic leaves the junction by, and its arm out over that half of the road.
            const foot = bz.offset(r, exit * kerb.w, kerb.lift), reach = Math.min(road - 0.6, 4.2) + 0.45, y = foot[1] + 6.35;
            const tip = [foot[0] - exit * r.n[0] * reach, y, foot[2] - exit * r.n[1] * reach], on = (back) => [tip[0] + exit * r.n[0] * back, tip[2] + exit * r.n[1] * back];
            mesh.line([foot, up(foot, 6.2), tip], 0.16, S.mast);
            // The head at the end of it faces the junction: red nearest the middle of the road, then amber, then green.
            const head = on(0.65), toward = [-out[0], 0, -out[1]];
            mesh.as(TAG.metal, () => block(mesh, head, r.n, 0.65, 0.14, y - 0.22, y + 0.22, S.head));
            [[0.23, go ? S.redOff : S.red, !go], [0.65, S.amber, false], [1.07, go ? S.green : S.greenOff, go]].forEach(([back, color, lit]) => {
                const c = on(back);
                lens([c[0] - out[0] * 0.145, y, c[1] - out[1] * 0.145], toward, r.n, 0.3, color, lit);
            });
            if (seg.profile === 'avenue') {   // and on an avenue, the plate with the name of the place
                const c = on(2.15);
                mesh.as(TAG.metal, () => block(mesh, c, r.n, 0.6, 0.03, y - 0.2, y + 0.2, S.mast));
                const p = (u, v) => [c[0] + r.n[0] * u * 0.57 - out[0] * 0.035, y + v * 0.17, c[1] + r.n[1] * u * 0.57 - out[1] * 0.035];
                mesh.as(TAG.sign, () => facing(mesh, toward, p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), S.plate));
            }
            // For those on foot: a head either side of the road, each facing across it — on the mast, and on a post of its own.
            for (const side of [exit, -exit]) {
                const post = bz.offset(r, side * kerb.w, kerb.lift), c = [post[0] - side * r.n[0] * 0.2, post[2] - side * r.n[1] * 0.2], across = [-side * r.n[0], 0, -side * r.n[1]];
                if (side !== exit) mesh.line([post, up(post, 3.3)], 0.12, S.mast);
                mesh.as(TAG.metal, () => block(mesh, c, r.dir, 0.17, 0.1, post[1] + 2.5, post[1] + 3.2, S.head));
                [[3.02, go ? S.red : S.redOff, go], [2.68, go ? S.greenOff : S.green, !go]].forEach(([h, color, lit]) =>
                    lens([c[0] + across[0] * 0.105, post[1] + h, c[1] + across[2] * 0.105], across, r.dir, 0.24, color, lit));
            }
        }
    }

    // The lines into the buildings, and the stays (see the top of the file): each building that is low enough from
    // the pole nearest it, to the point of its walls nearest that pole, under its eaves.
    function drops() {
        if (!poles.length || !net.buildings.size) return;
        const CELL = 32, cells = new Map(), key = (i, j) => (i + 32768) * 65536 + j + 32768;
        for (const p of poles) { const k = key(Math.floor(p.foot[0] / CELL), Math.floor(p.foot[2] / CELL)); if (cells.has(k)) cells.get(k).push(p); else cells.set(k, [p]); }
        const nearest = (o) => {   // the pole nearest an outline, and the point of it nearest that pole
            const xs = o.map(q => q[0]), zs = o.map(q => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
            let best = null;
            for (let i = Math.floor((cx - DROPS.reach - 20) / CELL); i <= Math.floor((cx + DROPS.reach + 20) / CELL); i++) for (let j = Math.floor((cz - DROPS.reach - 20) / CELL); j <= Math.floor((cz + DROPS.reach + 20) / CELL); j++) {
                for (const pole of cells.get(key(i, j)) ?? []) {
                    const x = pole.foot[0], z = pole.foot[2];
                    o.forEach((a, n) => {
                        const b = o[(n + 1) % o.length], dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, s = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l));
                        const q = [a[0] + dx * s, a[1] + dz * s], d = Math.hypot(q[0] - x, q[1] - z);
                        if (d <= DROPS.reach && (!best || d < best.d)) best = { d, pole, at: q, along: [dx / Math.sqrt(l), dz / Math.sqrt(l)] };
                    });
                }
            }
            return best;
        };
        for (const b of net.buildings.values()) {
            if (!b.outline?.length || b.outline.length < 3 || b.height > DROPS.tallest) continue;
            const got = nearest(b.outline);
            if (!got || got.d < 1.5) continue;
            const { pole, at } = got, out = [pole.foot[0] - at[0], pole.foot[2] - at[1]], ol = Math.hypot(out[0], out[1]) || 1;
            const high = Math.max(2.5, Math.min(5.2, b.height - 1.1)), seed = b.id ?? 0;
            for (let line = 0; line < (hash(seed, 71) < DROPS.second ? 2 : 1); line++) {
                const off = (line ? 0.35 : -0.1) + (hash(seed, 72) - 0.5) * 0.4, wall = [at[0] + got.along[0] * off + (out[0] / ol) * 0.08, pole.foot[1] + high - line * 0.3, at[1] + got.along[1] * off + (out[1] / ol) * 0.08];
                const leave = DROPS.from[line] + hash(seed, 73 + line) * 0.3, from = [pole.foot[0] + pole.r.n[0] * 0.12, pole.top[1] - leave, pole.foot[2] + pole.r.n[1] * 0.12];
                hang(mesh, from, wall, 0.03 * apart(from, wall) + 0.15, line ? 0.014 : 0.018, line ? DROPS.black : CABLE);
                mesh.line([wall, [wall[0] - (out[0] / ol) * 0.08, wall[1] - 0.25, wall[2] - (out[1] / ol) * 0.08]], 0.012, line ? DROPS.black : CABLE);   // (down to its fitting on the wall)
            }
        }
        // The stays: from some poles, and from the last of a run, down to the ground behind the pole, a yellow sleeve at its foot.
        const ends = new Map();   // how many poles each stretch has, to know its first and last
        for (const p of poles) ends.set(p.seg, Math.max(ends.get(p.seg) ?? 0, p.k));
        for (const p of poles) {
            const last = p.k === 0 || p.k === ends.get(p.seg);
            if (!(hash(p.seg, p.k, 81) < (last ? 0.45 : DROPS.stay))) continue;
            const way = hash(p.seg, p.k, 82) < 0.5 ? 1 : -1, back = [p.r.dir[0] * way, p.r.dir[1] * way], reach = 2.6 + hash(p.seg, p.k, 83);
            const ground = [p.foot[0] + back[0] * reach, p.foot[1], p.foot[2] + back[1] * reach], high = up(p.foot, (p.top[1] - p.foot[1]) * 0.72);
            mesh.line([high, ground], 0.025, STEEL);
            mesh.line([ground, mix(ground, high, 2.2 / apart(ground, high))], 0.09, DROPS.sleeve);
        }
    }

    function finish() {
        // The wires across every junction: from the nearest pole of each arm to that of the next round — and on past a
        // stretch with no pole of its own, to the poles at its other end.
        const strung = new Set(), named = new Map(), nameOf = (h) => { if (!named.has(h)) named.set(h, named.size); return named.get(h); };
        for (const [id] of joints) {
            const held = [...joints.get(id)], seen = new Set([id]), queue = [id];
            while (queue.length) for (const next of through.get(queue.shift()) ?? []) if (!seen.has(next)) { seen.add(next); queue.push(next); held.push(...(joints.get(next) ?? [])); }
            if (held.length < 2) continue;
            const c = net.nodes.get(id).pos, round = [...new Set(held)].map(h => ({ h, turn: Math.atan2(h[0][2] - c[2], h[0][0] - c[0]) })).sort((p, q) => p.turn - q.turn).map(p => p.h);
            for (let i = 0; i < (round.length === 2 ? 1 : round.length); i++) {
                const p = round[i], q = round[(i + 1) % round.length], pair = [nameOf(p), nameOf(q)].sort((a, b) => a - b).join(',');
                if (strung.has(pair) || apart(p[0], q[0]) > 60) continue;
                strung.add(pair); string(p, q);
            }
        }
        if (said.wires) drops();
        for (const node of net.nodes.values()) signals(node);
        mesh.trees = planted;
        if (small) for (const line of kerbs) small.corner(line);
        mesh.fine = small?.mesh ?? new Mesh();
        mesh.furniture = things?.mesh ?? new Mesh();
        mesh.props = things?.props ?? [];   // the loose things of the streets: points to put real ones on (props.js)
        for (const t of planted) (trees ? tree : trunk)(mesh, t);
        return mesh;
    }

    return { street, rail, raised, finish };
}
