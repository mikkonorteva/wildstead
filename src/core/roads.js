// Road and rail surfaces from the network.
//
// On the ground a street is not built stretch by stretch. What is built is the
// area all of them cover together: every stretch is a band about its centre
// line, and the carriageway is simply every point that lies in any band. So a
// junction of any number of arms needs no construction of its own, two
// carriageways mapped side by side are one sheet of asphalt, a fork parts
// where it parts, and nothing can lie on top of anything else. Three such
// areas are found —
//
//   the carriageway              where a wheel may go
//   the pavement                 what a street's full width covers beyond it
//   the track bed                under a rail, where there is no road
//
// — each as a field over a grid: how far a grid point is from the edge of the
// area, negative inside. The edge is where the field is zero, which between
// two grid points is found exactly for a straight kerb, so kerbs come out
// straight, and curved where the road curves, whatever the grid. The edges are
// traced into closed loops, the loops filled with triangles, and a pavement
// given its kerb. Block corners are rounded; a street is narrowed where the
// buildings beside it leave it less room than its type would have, the
// pavement giving way first.
//
// Off the ground — a viaduct, a ramp, a tunnel — a stretch is a strip with its
// cross-section (a deck with barriers and piers), and a junction up there one
// area the strips end against. A ramp is both: a strip down to where it is
// nearly on the ground, and part of the ground from there on.
//
// What stands beside a street and hangs over it — lamps, poles and their
// wires, street trees, signals, the wires over a railway, noise walls, sign
// gantries, footbridges — is built with it, into the same mesh: see
// streetside.js. The trees among it are also given as points (mesh.trees).
// The small things of a street — gutters, grates, lids, patches, tactile
// paving, guard rails — go into a mesh of their own, mesh.fine: see kerbside.js. And what stands on it besides
// its lamps and poles — signs, mirrors, bus stops — into another, mesh.furniture: see furniture.js.
//
// A street on the ground that passes over water (a water zone: see network.js)
// is a bridge there. Its surface is the ground's as everywhere; what is added
// is what a bridge has besides: a slab under it with a face along each edge,
// an upstand on the slab with a railing — posts and two rails, as curves — and
// piers in the water where the bridge is long. Each side is built from where
// its edge or the middle of the street comes over the water to where both
// have left it, so a street along a quay with one edge over the water has a
// railing on that side and none on the other. No upstand or railing stands
// where another street lies against that edge: between the two carriageways
// of a divided road, or across the mouth of a street that joins on the bridge.
//
// A street that ends where no other goes on ends in a place to turn (endsOf): a turning circle, a widening across its
// end, or a few bays to park in. Each is an area like a stretch, laid into the same three, so its kerb and its
// pavement come as a junction's do; the lots keep clear of it (lots.js), and the ground is cut for it (terrain.js).
//
// Stairs (the profile 'stairs', kind 'path') are none of this: no carriageway, no pavement, nothing beside them.
// Each is a flight of steps along its curve, as wide as it is — a step wherever it has climbed (or come down) a
// riser's height — with a face down each side to under where the ground is: see stairs.
//
// Two arms that leave a raised node almost side by side — a slip road, a fork
// — are left to run on over one another, and the barriers of their facing
// edges start only where the two have parted.

import earcut from 'earcut';
import * as bz from './bezier.js';
import { PROFILES, widthOf, lanesOf } from './network.js';
import { Mesh, TAG, area2 } from './mesh.js';
import { settingsOf } from './settings.js';
import { streetside } from './streetside.js';
import { shoresOf, depthOf } from './land.js';
import { prop, PROP } from './props.js';

const PAVEMENT = { lane: 0, street: 1.5, avenue: 3, highway: 0, rail: 0 };   // metres each side
const KERB = 0.15, SURFACE = 0.02, PAINT = 0.04, RED_LIFT = 0.03;   // heights above the centre line (RED_LIFT: a red-brown lane's paving, over the asphalt and under the paint)
// The lanes paved red-brown: a share of the narrow ones, each by its own number — the same every time it is built.
export const RED_SHARE = 0.22;
const laneHash = (id) => { let h = Math.imul((id | 0) + 77, 0x9E3779B1); h = Math.imul(h ^ (h >>> 15), 0x85EBCA6B); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
export const redLane = (seg) => seg.profile === 'lane' && laneHash(seg.id) < RED_SHARE;
const DECK_DEPTH = 1.0, BARRIER = 0.9, PIER_EVERY = 30, GAUGE = 1.067;       // Japan's usual track gauge
const CORNER_STEPS = 5;
const LOW = 0.4;            // a road no further than this from the ground lies on it
// The height of the ground at a place: 0, or the terrain's where there is one (buildRoads, groundAt). Set for the
// length of one buildRoads.
let earth = () => 0;
const overGround = (p) => p[1] - earth(p[0], p[2]);
const CELL = 0.5;           // the grid the ground's areas are found on, metres (coarser when the city is very large)
const MAX_GRID = 14e6;      // …so that it never has more points than this
const UNDER = 0.25;         // how far the asphalt runs on under a kerb, so that no gap can open between the two
const WALL_GAP = 0.35;      // what a street keeps clear of a building
const TIDY = 0.04;          // how far an edge may be straightened, metres
const FAR = 1e4;
const OUT = 60;             // how far the ground goes on beyond the outermost streets, metres
const TUCK = 0.2;           // how far the ground runs on under the edge of a street, so that no gap can open between the two
const COPING = 0.1;         // …and out over the edge of a basin
const ROOFED = 2.5;         // a street this far down is under the ground; on its way down there it lies open to the sky
const POST = 0x5b6066;
// A bridge over water: how thick its slab is, how far the slab stands out beyond the street, how high the upstand
// along its edge and the railing on that, how far apart the posts, how far the bridge runs on over the bank,
// the longest it goes without a pier, and how far down a pier stands in the water.
const BRIDGE = { depth: 0.7, out: 0.3, upstand: 0.3, rail: 0.8, posts: 2, onto: 0.4, span: 24, foot: 1.8 };
export const COLOR = { asphalt: 0xb5a384, red: 0xa8906e, pavement: 0x9b9d9f, kerb: 0xb9bbbd, paint: 0xe9e9e3, concrete: 0xa9acaf, under: 0x86898c,
    ballast: 0x6f675d, steel: 0xa3a9af };

// What a stretch is in cross-section: half its carriageway and half of all of it on the ground, and half its deck off it.
// A width of its own is a carriageway measured kerb to kerb (an imported one), and its pavements lie outside that;
// a type's width holds its pavements. A stretch may have pavements of its own (seg.walk, metres each side) — a lane has
// none otherwise: they are taken from its width as a type's are, its carriageway left as narrow as one car needs (WALKED).
export const WALKED = 2.5;
export function sectionOf(seg) {
    const kind = PROFILES[seg.profile].kind, half = widthOf(seg) / 2, own = kind === 'road' && seg.walk > 0, walk = own ? seg.walk : kind === 'road' ? PAVEMENT[seg.profile] : 0;
    if (seg.width !== undefined) return { kind, deck: half, road: half, half: half + walk };
    return { kind, deck: half, road: half * 2 >= 2 * walk + (own ? WALKED : 5) ? half - walk : half, half };
}

// ---- the ends of the streets ----
//
// Where a lane or a street ends and no other road goes on from there (stairs may: a car does not), it ends in a place
// to turn — the same every time, by the end's own number:
// (or the next of them that is clear of the buildings drawn there: none, where none is)
//   circle  a turning circle (転回広場), round, as wide as a small car turns in, its far edge a metre past the end;
//   tee     a widening across the end, to one side or to both, to turn in three moves;
//   park    a few bays along one side at the end, with their lines, their wheel stops and the cars in them.
// None on an avenue or a highway, on a street drawn from a map (osmId: the map says what is at its end), on one shorter
// than ENDS.least — the whole of it, through the nodes where it only goes on —, or where the setting turnEnds is off. Whether an end is on the ground is the asker's to say.
//   endsOf(net) → [{ node, seg, kind, at: [x, y, z], dir: [x, z] out of the street, side: ±1 (of a one-sided one, or
//                   0), road, walk, bays }]
//   endShape(end) → { box: [x0, z0, x1, z1], road: (x, z) → how far from its carriageway (negative inside), reach, strokes }:
//                   reach — how far out from `at` it goes at most, its pavement too; strokes — about as much, as lines
//                   [{ pts, half }] at the height of its end (for the ground to be cut for it: terrain.js, linesOf)
export const ENDS = { least: 20, circle: { lane: 6, street: 7.5 }, tee: { deep: 5.5, out: 5.5, both: 0.4 }, park: { bay: 2.5, deep: 5.2, most: 5, least: 2 }, round: 1.2,
    kinds: [['circle', 0.3], ['tee', 0.4], ['park', 0.3]] };
const endHash = (id, k) => { let h = Math.imul((id | 0) * 31 + k + 1, 0x9E3779B1); h = Math.imul(h ^ (h >>> 15), 0x85EBCA6B); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
export function endsOf(net) {
    if (settingsOf(net).turnEnds === false) return [];
    const out = [];
    for (const node of net.nodes.values()) {
        const roads = net.segmentsAt(node.id).filter(seg => PROFILES[seg.profile]?.kind === 'road');
        if (roads.length !== 1) continue;
        const seg = roads[0];
        if (seg.a === seg.b || (seg.profile !== 'lane' && seg.profile !== 'street') || seg.osmId !== undefined) continue;
        const curve = net.curve(seg), table = bz.arcTable(curve);
        // How long the street is, back from its end: on through the nodes where it only goes on (a street drawn in pieces).
        let length = 0, at = node.id, on = seg;
        for (let n = 0; on && n < 64 && length < 2 * ENDS.least; n++) {
            length += bz.arcTable(net.curve(on)).total;
            at = on.a === at ? on.b : on.a;
            const next = net.segmentsAt(at).filter(s => s !== on && PROFILES[s.profile]?.kind === 'road');
            on = next.length === 1 ? next[0] : null;
        }
        if (length < ENDS.least) continue;
        const end = seg.a === node.id ? 0 : 1, t = bz.tangentAt(curve, end), len = Math.hypot(t[0], t[2]) || 1, sign = end ? 1 : -1;
        const section = sectionOf(seg), walk = Math.max(0, section.half - section.road);
        let pick = endHash(node.id, 1), kind = ENDS.kinds[0][0];
        for (const [k, share] of ENDS.kinds) { kind = k; if ((pick -= share) < 0) break; }
        const bays = Math.min(ENDS.park.most, Math.floor((length - 10) / ENDS.park.bay));
        if (kind === 'park' && bays < ENDS.park.least) kind = 'tee';
        const side = endHash(node.id, 3) < 0.5 ? 1 : -1, both = endHash(node.id, 2) < ENDS.tee.both;
        const base = { node: node.id, seg: seg.id, at: [...node.pos], dir: [sign * t[0] / len, sign * t[2] / len], road: section.road, walk, bays: 0 };
        // The one it is by its number — or, where that would lie under a building drawn there, the first of the others
        // that would not, smaller first; or none.
        const tries = [{ kind, side: kind === 'circle' || (kind === 'tee' && both) ? 0 : side, bays: kind === 'park' ? bays : 0 },
            { kind: 'tee', side }, { kind: 'tee', side: -side }, { kind: 'park', side, bays }, { kind: 'park', side: -side, bays }, { kind: 'tee', side: 0 }, { kind: 'circle', side: 0 }];
        const fits = tries.find(o => (o.kind !== 'park' || o.bays >= ENDS.park.least) && clearOf(net, { ...base, ...o }));
        if (fits) out.push({ ...base, bays: 0, ...fits });
    }
    return out;
}
// Whether a place to turn would be clear of the buildings drawn there (not those grown on lots: they keep clear of it).
function clearOf(net, end) {
    const shape = endShape(end), [x0, z0, x1, z1] = shape.box, near = [];
    for (const b of net.buildings.values()) {
        if (b.lot || b.outline.length < 3) continue;
        if (b.outline.every(p => p[0] < x0) || b.outline.every(p => p[0] > x1) || b.outline.every(p => p[1] < z0) || b.outline.every(p => p[1] > z1)) continue;
        near.push(b.outline);
    }
    if (!near.length) return true;
    const inside = (o, x, z) => { let is = false; for (let p = 0, q = o.length - 1; p < o.length; q = p++) { const a = o[p], c = o[q]; if ((a[1] > z) !== (c[1] > z) && x < a[0] + ((z - a[1]) / (c[1] - a[1])) * (c[0] - a[0])) is = !is; } return is; };
    for (let x = x0; x <= x1; x += 0.75) for (let z = z0; z <= z1; z += 0.75) if (shape.road(x, z) < end.walk + 0.3 && near.some(o => inside(o, x, z))) return false;
    for (const o of near) for (const p of o) if (shape.road(p[0], p[1]) < end.walk + 0.3) return false;
    return true;
}
export function endShape(end) {
    const { at, dir, side, road, walk, kind } = end, n = [-dir[1], dir[0]];
    const local = (x, z) => { const px = x - at[0], pz = z - at[2]; return [px * dir[0] + pz * dir[1], px * n[0] + pz * n[1]]; };   // along it (out past the end), across it
    const P = (u, v) => [at[0] + dir[0] * u + n[0] * v, at[1], at[2] + dir[1] * u + n[1] * v];
    let fn, reach, strokes;
    if (kind === 'circle') {
        const R = Math.max(road + 2, ENDS.circle[end.walk > 0 ? 'street' : 'lane']), c = R - 1;
        fn = (x, z) => { const [u, v] = local(x, z); return Math.hypot(u + c, v) - R; };
        reach = 2 * R + walk;
        const m = P(-c, 0);
        strokes = [{ pts: [m, m], half: R }];
    } else {
        // A box with its corners rounded: along the street from u0 to u1, across from v0 to v1.
        const deep = kind === 'park' ? end.bays * ENDS.park.bay + 1.5 : ENDS.tee.deep, out = kind === 'park' ? ENDS.park.deep + 0.6 : ENDS.tee.out;
        const u0 = -deep, u1 = 0.4, v0 = side > 0 ? -road : -road - out, v1 = side < 0 ? road : road + out, r = ENDS.round;
        const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, hu = (u1 - u0) / 2 - r, hv = (v1 - v0) / 2 - r;
        fn = (x, z) => {
            const [u, v] = local(x, z), qu = Math.abs(u - cu) - hu, qv = Math.abs(v - cv) - hv;
            return Math.hypot(Math.max(qu, 0), Math.max(qv, 0)) + Math.min(Math.max(qu, qv), 0) - r;
        };
        reach = Math.hypot(Math.max(-u0, u1), Math.max(-v0, v1)) + walk;
        // (as strokes side by side along its longer side, each a few metres broad: the corners they leave are small)
        const along = u1 - u0 >= v1 - v0, short = along ? v1 - v0 : u1 - u0, long = along ? u1 - u0 : v1 - v0, k = Math.max(1, Math.ceil(short / 3)), h = short / (2 * k), run = Math.max(0, long / 2 - h);
        strokes = Array.from({ length: k }, (_, i) => { const o = -short / 2 + h * (2 * i + 1); return { pts: along ? [P(cu - run, cv + o), P(cu + run, cv + o)] : [P(cu + o, cv - run), P(cu + o, cv + run)], half: h }; });
    }
    return { box: [at[0] - reach, at[2] - reach, at[0] + reach, at[2] + reach], road: fn, reach, strokes };
}
// What is in a car park at an end (endsOf, kind park): the lines of its bays, their wheel stops — into mesh — and a car
// in some of them (into props), by the end's number. cars: how many, 0…2 (the setting parkedCars). heightAt: how high
// the asphalt lies at a place (surfaces): along a street that climbs to its end, its bays climb with it.
function endBays(end, mesh, props, cars, heightAt) {
    const { at, dir, side, road, bays } = end, n = [-dir[1], dir[0]];
    const P = (u, v, h) => { const x = at[0] + dir[0] * u + n[0] * v * side, z = at[2] + dir[1] * u + n[1] * v * side; return [x, heightAt(x, z) + h, z]; };
    const from = -1, deep = ENDS.park.deep, inner = road + 0.15;
    mesh.as(TAG.paint, () => {   // (as polygons: they look up whichever way the side has them run)
        for (let k = 0; k <= bays; k++) { const u = from - k * ENDS.park.bay; mesh.polygon([P(u - 0.06, inner, PAINT), P(u - 0.06, inner + deep, PAINT), P(u + 0.06, inner + deep, PAINT), P(u + 0.06, inner, PAINT)], COLOR.paint); }
        const u0 = from - bays * ENDS.park.bay, u1 = from;   // and along the front of them
        mesh.polygon([P(u0, inner - 0.06, PAINT), P(u0, inner + 0.06, PAINT), P(u1, inner + 0.06, PAINT), P(u1, inner - 0.06, PAINT)], COLOR.paint);
    });
    for (let k = 0; k < bays; k++) {
        const u = from - (k + 0.5) * ENDS.park.bay, a = P(u - 0.75, inner + deep - 0.7, 0), b = P(u + 0.75, inner + deep - 0.7, 0), c = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2], y = Math.min(a[1], b[1]);
        mesh.as(TAG.concrete, () => mesh.box(c, dir, 0.75, 0.08, y + SURFACE - 0.03, y + SURFACE + 0.12, COLOR.concrete));
        if (endHash(end.node, 10 + k) < Math.min(0.95, 0.5 * cars)) {
            const nose = endHash(end.node, 30 + k) < 0.7 ? 1 : -1, car = prop(PROP.car, [0, 0, 0], [n[0] * side * nose, n[1] * side * nose], Math.floor(endHash(end.node, 50 + k) * 65536));
            const p = P(u + (endHash(end.node, 70 + k) - 0.5) * 0.25, inner + deep / 2 + 0.15, SURFACE);
            car.pos = p;
            props.push(car);
        }
    }
}

// The parts of a curve that lie on the ground and those that do not: [{ t0, t1, low }], end to end.
function spansOf(curve) {
    const N = 24, off = (t) => Math.abs(overGround(bz.pointAt(curve, t))) - LOW, out = [];
    if (curve.every(p => Math.abs(overGround(p)) <= LOW) && Array.from({ length: N + 1 }, (_, k) => off(k / N)).every(v => v <= 0)) return [{ t0: 0, t1: 1, low: true }];
    let from = 0, before = off(0), low = before <= 0;
    for (let k = 1; k <= N; k++) {
        const now = off(k / N);
        if ((now <= 0) !== low) {
            const t = (k - 1 + before / (before - now)) / N;
            out.push({ t0: from, t1: t, low });
            from = t; low = !low;
        }
        before = now;
    }
    out.push({ t0: from, t1: 1, low });
    return out;
}

const inPolygon = (poly, x, z) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const a = poly[i], b = poly[j];
        if ((a[1] > z) !== (b[1] > z) && x < a[0] + ((z - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) inside = !inside;
    }
    return inside;
};

// The walls of every building, to ask how much room a street has: (x, z, reach) → how far the nearest wall is,
// or Infinity when none is within reach — or when the point is under a building, where a street passes through one.
function wallsOf(net) {
    if (!net.buildings.size) return null;
    const size = 16, edges = new Map(), lots = new Map(), key = (i, j) => (i + 32768) * 65536 + j + 32768;
    const put = (map, x0, z0, x1, z1, item) => {
        for (let i = Math.floor(x0 / size); i <= Math.floor(x1 / size); i++) for (let j = Math.floor(z0 / size); j <= Math.floor(z1 / size); j++) {
            const k = key(i, j), list = map.get(k);
            if (list) list.push(item); else map.set(k, [item]);
        }
    };
    for (const { outline } of net.buildings.values()) {
        let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
        outline.forEach((p, i) => {
            const q = outline[(i + 1) % outline.length];
            put(edges, Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1]), [p[0], p[1], q[0] - p[0], q[1] - p[1]]);
            x0 = Math.min(x0, p[0]); z0 = Math.min(z0, p[1]); x1 = Math.max(x1, p[0]); z1 = Math.max(z1, p[1]);
        });
        put(lots, x0, z0, x1, z1, outline);
    }
    return (x, z, reach) => {
        for (const outline of lots.get(key(Math.floor(x / size), Math.floor(z / size))) ?? []) if (inPolygon(outline, x, z)) return Infinity;
        let best = reach * reach, found = false;
        for (let i = Math.floor((x - reach) / size); i <= Math.floor((x + reach) / size); i++) for (let j = Math.floor((z - reach) / size); j <= Math.floor((z + reach) / size); j++) {
            for (const [ax, az, ex, ez] of edges.get(key(i, j)) ?? []) {
                const len2 = ex * ex + ez * ez, u = len2 ? Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / len2)) : 0;
                const d2 = (x - ax - ex * u) ** 2 + (z - az - ez * u) ** 2;
                if (d2 < best) { best = d2; found = true; }
            }
        }
        return found ? Math.sqrt(best) : Infinity;
    };
}

// A street between buildings that leave it less room than its type would take: the pavement narrows first, then
// the carriageway, down to half of what it was; and no kerb moves faster than a kerb does.
function fit(samples, section, walls) {
    const least = Math.max(1.2, section.road * 0.5);
    let touched = false;
    for (const s of samples) {
        const room = walls(s.x, s.z, section.half + 3) - WALL_GAP;
        if (room >= section.half) continue;
        touched = true;
        s.road = Math.min(section.road, Math.max(least, room));
        s.half = Math.min(section.half, Math.max(s.road, room));
        if (s.half - s.road < 0.6) s.half = s.road;   // too little left to walk on
    }
    if (!touched) return;
    for (const [key, rate] of [['road', 0.15], ['half', 0.4]]) {
        for (let i = 1; i < samples.length; i++) samples[i][key] = Math.min(samples[i][key], samples[i - 1][key] + rate * (samples[i].d - samples[i - 1].d));
        for (let i = samples.length - 2; i >= 0; i--) samples[i][key] = Math.min(samples[i][key], samples[i + 1][key] + rate * (samples[i + 1].d - samples[i].d));
    }
    for (const s of samples) s.half = Math.max(s.half, s.road);
}

// Where the edge of arm A that faces arm B meets B's facing edge, the edges
// wA and wB from their centre lines: how far along each arm (s, t), and the
// point, from the node. Null when the two run on as one line or lie on each other.
function corner(A, B, wA, wB) {
    const cross = A.d[0] * B.d[1] - A.d[1] * B.d[0];
    if (Math.abs(cross) < 0.08) return null;
    const qx = B.d[1] * wB + A.d[1] * wA, qz = -B.d[0] * wB - A.d[0] * wA;   // from A's edge to B's, at the node
    const s = (qx * B.d[1] - qz * B.d[0]) / cross, t = (qx * A.d[1] - qz * A.d[0]) / cross;
    if (s < 0 && -s > 2.5 * Math.max(wA, wB)) return null;                    // the outside of a hairpin: cut straight across
    return { s, t, point: [-A.d[1] * wA + A.d[0] * s, A.d[0] * wA + A.d[1] * s] };
}

// The arc that rounds the corner between two arms of which one at least is curved. Where the arms meet their
// kerbs run as the arms do there, but by where the arc touches them they have curved away: an arc laid against
// the lines the kerbs set out on would stand out beyond the one that curves from it, as a spike. So the middle
// of the arc is looked for along the arms as they run: the place that is rho beyond both kerbs (sA and sB: how
// far along each arm it is first looked for). What comes back is the arc as surfaces() takes it — where it
// touches each kerb (ta, tb), the way each kerb runs there (a, b), where those two lines meet (x, z) and the
// middle of the arc (cx, cz) — or null when no such place is found.
function bentFillet(A, B, sA, sB, rho) {
    // A place rho beyond the kerb of an arm that faces the other, d along the arm; the plus side of A faces B.
    const beyond = (arm, d, w) => {
        const tau = arm.table.param(arm.end === 'a' ? d : arm.table.total - d), p = bz.pointAt(arm.curve, tau), t = bz.tangentAt(arm.curve, tau);
        const sign = arm.end === 'a' ? 1 : -1, len = Math.hypot(t[0], t[2]) || 1, u = [sign * t[0] / len, sign * t[2] / len];
        return { u, at: (v) => [p[0] - u[1] * v, p[2] + u[0] * v], point: [p[0] - u[1] * w, p[2] + u[0] * w] };
    };
    const wA = A.road + rho, wB = -(B.road + rho), h = 0.05;
    let a = null, b = null;
    for (let k = 0; k < 16; k++) {
        if (!(sA > h && sB > h && sA < A.table.total - h && sB < B.table.total - h)) return null;
        a = beyond(A, sA, wA); b = beyond(B, sB, wB);
        const ex = b.point[0] - a.point[0], ez = b.point[1] - a.point[1];
        if (Math.hypot(ex, ez) < 1e-4) break;
        if (k === 15) return null;
        // How each place moves as it goes on along its arm: not as fast as the arm, on the inside of a bend.
        const a0 = beyond(A, sA - h, wA).point, a1 = beyond(A, sA + h, wA).point, b0 = beyond(B, sB - h, wB).point, b1 = beyond(B, sB + h, wB).point;
        const ax = (a1[0] - a0[0]) / (2 * h), az = (a1[1] - a0[1]) / (2 * h), bx = (b1[0] - b0[0]) / (2 * h), bzz = (b1[1] - b0[1]) / (2 * h);
        const det = bx * az - ax * bzz;
        if (Math.abs(det) < 1e-3) return null;
        sA += Math.max(-3, Math.min(3, (bx * ez - bzz * ex) / det));
        sB += Math.max(-3, Math.min(3, (ax * ez - az * ex) / det));
    }
    const ta = a.at(A.road), tb = b.at(-B.road), cross = a.u[0] * b.u[1] - a.u[1] * b.u[0];
    if (Math.abs(cross) < 0.05) return null;   // the two kerbs run side by side there: no corner to round
    const s = ((tb[0] - ta[0]) * b.u[1] - (tb[1] - ta[1]) * b.u[0]) / cross;
    if (s > 0 || -s > 40) return null;          // the lines of the kerbs meet on the far side: not a corner the arc lies in
    // The ground between the arc and the kerbs is taken up to the lines the kerbs run on where the arc touches them,
    // and a little way beyond those lines: a kerb that has curved in under them leaves no gap.
    return { x: ta[0] + a.u[0] * s, z: ta[1] + a.u[1] * s, a: a.u, b: b.u, ta, tb, cx: a.point[0], cz: a.point[1], under: Math.min(1, 0.4 * Math.min(A.road, B.road)) };
}

// What a node is to the stretches that meet there. For every arm, where it is clear of the others (ends: how far
// along the stretch that is, and whether people cross there). On the ground that is all, but for the corners
// between the arms, which are rounded (fillets); off the ground the area between the arms is built here.
function junction(net, node, sections, radii, ends, fillets, kerbs, mesh) {
    const [x, y, z] = node.pos, low = Math.abs(overGround(node.pos)) <= LOW, arms = [];
    for (const seg of net.segmentsAt(node.id)) for (const end of ['a', 'b']) {
        if (seg[end] !== node.id) continue;
        const curve = net.curve(seg), t = bz.tangentAt(curve, end === 'a' ? 0 : 1), sign = end === 'a' ? 1 : -1, len = Math.hypot(t[0], t[2]) || 1;
        const section = sections.get(seg.id), fitted = low ? radii.get(seg.id + end) : null;
        arms.push({ seg, end, curve, d: [sign * t[0] / len, sign * t[2] / len], table: bz.arcTable(curve), kind: section.kind,
            half: fitted?.half ?? (low ? section.half : section.deck), road: fitted?.road ?? (low ? section.road : section.deck) });
    }
    if (arms.length < 2) return;
    arms.sort((p, q) => Math.atan2(p.d[1], p.d[0]) - Math.atan2(q.d[1], q.d[0]));
    const n = arms.length;

    // Two alike that run on through the node: no area at all, only a shared cut along the bisector.
    if (n === 2) {
        const [A, B] = arms;
        if (A.d[0] * B.d[0] + A.d[1] * B.d[1] < -0.9 && Math.abs(A.half - B.half) < 0.01 && Math.abs(A.road - B.road) < 0.01 && A.kind === B.kind) {
            const tx = A.d[0] - B.d[0], tz = A.d[1] - B.d[1], len = Math.hypot(tx, tz), mx = -tz / len, mz = tx / len;
            const stretch = 1 / Math.max(0.5, Math.abs(mx * -A.d[1] + mz * A.d[0]));
            for (const arm of arms) ends.set(arm.seg.id + arm.end, { t: arm.end === 'a' ? 0 : 1, across: [mx * stretch, mz * stretch] });
            return;
        }
    }

    const reach = (arm) => Math.min(arm.table.total * 0.45, 30) - 0.5;   // how far back an arm can be cut
    const pairs = arms.map((A, i) => {
        const B = arms[(i + 1) % n], outer = corner(A, B, A.half, B.half), inner = corner(A, B, A.road, B.road);
        let gap = Math.atan2(B.d[1], B.d[0]) - Math.atan2(A.d[1], A.d[0]);   // the angle from A round to B
        if (gap <= 0) gap += Math.PI * 2;
        const merged = gap < 0.35 || (gap < Math.PI / 2 && (!outer || outer.s > reach(A) || outer.t > reach(B)));
        return { outer, inner: merged ? null : inner, merged, gap };
    });
    for (const arm of arms) { arm.need = 0; arm.free = { plus: 0, minus: 0 }; }
    pairs.forEach((c, i) => {
        if (!c.outer || c.merged) return;
        arms[i].need = Math.max(arms[i].need, c.outer.s);
        arms[(i + 1) % n].need = Math.max(arms[(i + 1) % n].need, c.outer.t);
    });
    const radius = n > 2 ? Math.min(2, ...arms.map(a => a.half)) : 0.6;
    for (const arm of arms) {
        arm.cut = Math.min(arm.need + radius, arm.table.total * 0.45, 30);
        const tau = arm.table.param(arm.end === 'a' ? arm.cut : arm.table.total - arm.cut);
        const p = bz.pointAt(arm.curve, tau), t = bz.tangentAt(arm.curve, tau), sign = arm.end === 'a' ? 1 : -1, len = Math.hypot(t[0], t[2]) || 1;
        const nx = -sign * t[2] / len, nz = sign * t[0] / len;   // toward the next arm round
        arm.at = (w, lift = 0) => [p[0] + nx * w, p[1] + lift, p[2] + nz * w];
    }
    // Where an arm is clear of the one it left the node beside: the first place its centre is a full width of both from the other's.
    const along = (arm, d) => bz.pointAt(arm.curve, arm.table.param(arm.end === 'a' ? d : arm.table.total - d));
    const clearOf = (A, B) => {
        for (let d = A.cut; d <= A.table.total; d += 1.5) if (bz.nearest(B.curve, along(A, d), 16).dist >= A.half + B.half - 0.2) return d;
        return Infinity;
    };
    pairs.forEach((c, i) => {
        if (!c.merged) return;
        const A = arms[i], B = arms[(i + 1) % n];
        A.free.plus = clearOf(A, B);
        B.free.minus = clearOf(B, A);
    });
    // The plus side of an arm is the left of its stretch at the stretch's start, and the right of it at its end.
    // People cross where three streets or more meet, on every arm wide enough to need it that stands clear of the others.
    arms.forEach((arm, i) => ends.set(arm.seg.id + arm.end, { t: arm.table.param(arm.end === 'a' ? arm.cut : arm.table.total - arm.cut),
        free: arm.end === 'a' ? { left: arm.free.plus, right: arm.free.minus } : { left: arm.free.minus, right: arm.free.plus },
        crossing: low && n >= 3 && arm.kind === 'road' && arm.road >= 2.4 && arm.road <= 9 && arm.half > arm.road + 0.5 && arm.seg.profile !== 'highway'
            && !pairs[i].merged && !pairs[(i + n - 1) % n].merged && arm.table.total >= arm.cut * 2 + 16 }));

    if (low) {
        // The corner of a block between two arms: an arc from one kerb to the other.
        const rounded = (c, A, B) => {
            if (!c.inner || c.gap > 2.8 || c.inner.s <= 0 || c.inner.t <= 0) return null;
            const slope = Math.tan(c.gap / 2), room = Math.min(A.table.total * 0.45 - c.inner.s, B.table.total * 0.45 - c.inner.t, 9);
            const rho = Math.min(Math.max(1.2, 0.8 * Math.min(A.road, B.road)), 4, room * slope);
            if (rho < 0.5) return null;
            const paved = A.half > A.road + 0.01 || B.half > B.road + 0.01;
            if (!bz.isStraight(A.curve) || !bz.isStraight(B.curve)) {
                const bent = bentFillet(A, B, c.inner.s + rho / slope, c.inner.t + rho / slope, rho);
                if (bent) return { ...bent, rho, paved };
            }
            const len = Math.hypot(A.d[0] + B.d[0], A.d[1] + B.d[1]), out = rho / Math.sin(c.gap / 2) / len, cx = x + c.inner.point[0], cz = z + c.inner.point[1];
            return { x: cx, z: cz, a: A.d, b: B.d, rho, paved, under: 0.05,
                ta: [cx + A.d[0] * rho / slope, cz + A.d[1] * rho / slope], tb: [cx + B.d[0] * rho / slope, cz + B.d[1] * rho / slope],
                cx: cx + (A.d[0] + B.d[0]) * out, cz: cz + (A.d[1] + B.d[1]) * out };
        };
        // The line of the kerb from where one arm was cut round to where the next was — along the arc, where the corner
        // has one — for the gutter that lies against it (see kerbside.js).
        const kerbLine = (A, B, f) => {
            const wide = (arm) => arm.half - arm.road >= 0.6 ? 0.5 : 0.3, into = (arm, sign) => { const p = arm.at(0), q = arm.at(sign); return [p[0] - q[0], p[2] - q[2]]; };
            const line = [{ p: A.at(A.road), n: into(A, 1), wide: wide(A) }], end = { p: B.at(-B.road), n: into(B, -1), wide: wide(B) };
            if (f) {
                const a0 = Math.atan2(f.ta[1] - f.cz, f.ta[0] - f.cx);
                let turn = Math.atan2(f.tb[1] - f.cz, f.tb[0] - f.cx) - a0;
                if (turn > Math.PI) turn -= 2 * Math.PI; else if (turn < -Math.PI) turn += 2 * Math.PI;
                // An arm cut short of where the arc touches its kerb has no straight kerb before the arc.
                if ((line[0].p[0] - f.ta[0]) * A.d[0] + (line[0].p[2] - f.ta[1]) * A.d[1] < 0.05) line.pop();
                for (let steps = Math.max(2, Math.ceil(Math.abs(turn) / 0.26)), k = 0; k <= steps; k++) {
                    const s = k / steps, angle = a0 + turn * s, c = Math.cos(angle), sn = Math.sin(angle);
                    line.push({ p: [f.cx + c * f.rho, y, f.cz + sn * f.rho], n: [c, sn], wide: wide(A) + (wide(B) - wide(A)) * s });
                }
                if ((end.p[0] - f.tb[0]) * B.d[0] + (end.p[2] - f.tb[1]) * B.d[1] < 0.05) return line;
            }
            line.push(end);
            return line;
        };
        pairs.forEach((c, i) => {
            const A = arms[i], B = arms[(i + 1) % n];
            if (A.kind !== 'road' || B.kind !== 'road') return;
            const f = rounded(c, A, B);
            if (f) fillets.push(f);
            // The gutter goes round a rounded corner, and straight on along a kerb that runs on past the mouth of another street.
            if (!c.merged && (f || (c.gap > 2.8 && c.gap < 3.5)) && A.seg.profile !== 'highway' && B.seg.profile !== 'highway') kerbs.push(kerbLine(A, B, f));
        });
        return;
    }

    // From one arm's cut to the next arm's, bent round their corner when both cuts lie beyond it.
    const round = (from, to, c, A, B) => {
        const bend = c && c.s <= A.cut + 0.01 && c.t <= B.cut + 0.01 ? [x + c.point[0], (from[1] + to[1]) / 2, z + c.point[1]] : bz.lerp(from, to, 0.5);
        return Array.from({ length: CORNER_STEPS + 1 }, (_, k) => {
            const u = k / CORNER_STEPS, v = 1 - u;
            return [0, 1, 2].map(i => v * v * from[i] + 2 * u * v * bend[i] + u * u * to[i]);
        });
    };
    const raised = (line, by) => line.map(p => [p[0], p[1] + by, p[2]]);
    const deck = overGround(node.pos) > LOW, rails = arms.every(a => a.kind === 'rail');
    const ring = [], rim = [];
    arms.forEach((A, i) => {
        const B = arms[(i + 1) % n], c = pairs[i];
        const inner = round(A.at(A.road), B.at(-B.road), c.inner, A, B), outer = round(A.at(A.half), B.at(-B.half), c.outer, A, B);
        ring.push(A.at(-A.road, SURFACE), ...raised(inner.slice(0, -1), SURFACE));
        rim.push(A.at(-A.half), ...outer.slice(0, -1));
        if (deck && !c.merged) mesh.as(TAG.concrete, () => mesh.strip(raised(outer, BARRIER), raised(outer, -DECK_DEPTH), COLOR.concrete));   // nothing stands between two arms that run on together
    });
    mesh.as(rails ? (deck ? TAG.concrete : TAG.ballast) : TAG.asphalt, () => mesh.fan([x, y + SURFACE, z], ring, rails ? (deck ? COLOR.concrete : COLOR.ballast) : COLOR.asphalt));
    if (deck) mesh.as(TAG.concrete, () => mesh.fan([x, y - DECK_DEPTH, z], raised(rim, -DECK_DEPTH).reverse(), COLOR.under));
}

// A cross-section of a curve, and a place on one: see bezier.js.
const { crossAt, offset } = bz;
// A mark on the road: from u0 to u1 along a cross-section's own direction and from w0 to w1 across it.
const mark = (mesh, r, u0, u1, w0, w1) => {
    const at = (u, w) => [r.p[0] + r.dir[0] * u + r.n[0] * w, r.p[1] + PAINT, r.p[2] + r.dir[1] * u + r.n[1] * w];
    mesh.quad(at(u0, w0), at(u1, w0), at(u1, w1), at(u0, w1), COLOR.paint);
};

// Lane lines from d0 to d1 along a stretch whose carriageway is `road` each side: solid down the middle of a
// two-way road, dashed between lanes going the same way. whole(d0, d1) says whether the carriageway has its
// full width all the way between two places: where it has not, the lines would not fit it.
function laneLines(mesh, seg, curve, table, d0, d1, road, whole = () => true) {
    const lanes = lanesOf(seg);
    if (road < 2.4 || d1 - d0 < 1) return;
    mesh.as(TAG.paint, () => {
        for (let k = 1; k < lanes; k++) {
            const w = -road + (2 * road * k) / lanes, solid = !seg.oneway && k * 2 === lanes;
            const run = solid ? (bz.isStraight(curve) && whole(d0, d1) ? d1 - d0 : 5) : 5, every = solid ? run : 10;
            for (let d = solid ? d0 : d0 + 2.5; d + (solid ? 0.5 : run) <= d1; d += every) {
                const e = Math.min(d + run, d1);
                if (!whole(d, e)) continue;
                const p = crossAt(curve, table.param(d)), q = crossAt(curve, table.param(e));
                mesh.quad(offset(p, w - 0.075, PAINT), offset(q, w - 0.075, PAINT), offset(q, w + 0.075, PAINT), offset(p, w + 0.075, PAINT), COLOR.paint);
            }
        }
    });
}

// A stretch off the ground, from a to b ({ t, across, free } — see junction): a deck with its barriers and piers, or the floor of a tunnel.
function strip(seg, curve, section, a, b, mesh) {
    if (b.t - a.t < 1e-3) return;   // the junctions at its ends took all of it
    const table = bz.arcTable(curve), from = table.distance(a.t), length = table.distance(b.t) - from, half = section.deck;
    const deck = overGround(bz.pointAt(curve, (a.t + b.t) / 2)) > 0;
    const steps = bz.isStraight(curve) ? 1 : Math.min(32, Math.max(2, Math.ceil(length / 4)));
    const rows = Array.from({ length: steps + 1 }, (_, i) => crossAt(curve, a.t + (b.t - a.t) * i / steps, i === 0 ? a.across : i === steps ? b.across : null));
    const line = (w, lift, of = rows) => of.map(r => offset(r, w, lift));
    // A barrier runs only where the stretch is clear of the arms it left its junctions beside: the
    // cross-sections of that part of one side (1 left, -1 right), or null.
    const lined = (side) => {
        const key = side > 0 ? 'left' : 'right', d0 = Math.max(from, a.free?.[key] ?? 0), d1 = Math.min(from + length, table.total - (b.free?.[key] ?? 0));
        if (d1 - d0 < 0.5) return null;
        if (d0 <= from + 1e-6 && d1 >= from + length - 1e-6) return rows;
        const n = bz.isStraight(curve) ? 1 : Math.min(32, Math.max(2, Math.ceil((d1 - d0) / 4)));
        return Array.from({ length: n + 1 }, (_, i) => crossAt(curve, table.param(d0 + ((d1 - d0) * i) / n)));
    };
    const band = (w0, w1, lift, color) => mesh.strip(line(w0, lift), line(w1, lift), color);

    if (section.kind === 'rail') {
        mesh.as(deck ? TAG.concrete : TAG.ballast, () => band(-half, half, SURFACE, deck ? COLOR.concrete : COLOR.ballast));
        tracks(seg, half, band, mesh);
    } else {
        mesh.as(TAG.asphalt, () => band(-half, half, SURFACE, COLOR.asphalt));
        laneLines(mesh, seg, curve, table, from, from + length, half);
    }
    if (!deck) return;
    mesh.as(TAG.concrete, () => {
        for (const side of [-1, 1]) { const of = lined(side); if (of) mesh.strip(line(side * half, BARRIER, of), line(side * half, -DECK_DEPTH, of), COLOR.concrete); }
        band(half, -half, -DECK_DEPTH, COLOR.under);
        const size = Math.min(1.5, Math.max(0.6, half * 0.3));
        for (let d = PIER_EVERY / 2; d < length; d += PIER_EVERY) {
            const r = crossAt(curve, table.param(from + d));
            const foot = earth(r.p[0], r.p[2]);
            if (r.p[1] - foot > 3) mesh.box([r.p[0], r.p[2]], r.dir, size, size, foot - (foot ? 0.5 : 0), r.p[1] - DECK_DEPTH + 0.1, COLOR.concrete);   // its head in the deck: not one face with the deck's underside
        }
    });
}

// The two rails of every track of a stretch.
function tracks(seg, half, band, mesh) {
    const count = lanesOf(seg);
    mesh.as(TAG.steel, () => {
        for (let k = 0; k < count; k++) for (const side of [-1, 1]) {
            const w = (k - (count - 1) / 2) * (2 * half / count) + side * GAUGE / 2;
            band(w - 0.035, w + 0.035, 0.18, COLOR.steel);
        }
    });
}

// ---------- the ground ----------

// The closed loops round an area of the grid: every loop runs with the area on its left in plan (anticlockwise
// round it, clockwise round a hole in it). inside(k) says whether grid point k is in the area; where(k1, k2), how
// far from k1 toward its neighbour k2 the edge of the area lies (0…1), one of the two being in it.
function trace({ W, H, x0, z0, cell }, inside, where) {
    const next = new Map();   // from one crossed grid line to the next, round the area. A grid line: 2k for k → k + 1, 2k + 1 for k → k + W.
    for (let j = 0; j < H - 1; j++) {
        let k = j * W, b0 = inside(k) ? 1 : 0, b3 = inside(k + W) ? 8 : 0;
        for (let i = 0; i < W - 1; i++, k++) {
            const b1 = inside(k + 1) ? 2 : 0, b2 = inside(k + W + 1) ? 4 : 0, c = b0 | b1 | b2 | b3;
            if (c !== 0 && c !== 15) {
                const e0 = 2 * k, e1 = 2 * (k + 1) + 1, e2 = 2 * (k + W), e3 = 2 * k + 1;   // the foot of the cell, its right, its head, its left
                switch (c) {
                    case 1: next.set(e0, e3); break;
                    case 2: next.set(e1, e0); break;
                    case 3: next.set(e1, e3); break;
                    case 4: next.set(e2, e1); break;
                    case 5: next.set(e0, e1); next.set(e2, e3); break;    // corner to corner: taken as joined through the middle
                    case 6: next.set(e2, e0); break;
                    case 7: next.set(e2, e3); break;
                    case 8: next.set(e3, e2); break;
                    case 9: next.set(e0, e2); break;
                    case 10: next.set(e3, e0); next.set(e1, e2); break;
                    case 11: next.set(e1, e2); break;
                    case 12: next.set(e3, e1); break;
                    case 13: next.set(e0, e1); break;
                    case 14: next.set(e3, e0); break;
                }
            }
            b0 = b1 >> 1; b3 = b2 << 1;
        }
    }
    const point = (id) => {
        const k = id >> 1, i = k % W, j = (k - i) / W;
        return id & 1 ? [x0 + i * cell, z0 + (j + where(k, k + W)) * cell] : [x0 + (i + where(k, k + 1)) * cell, z0 + j * cell];
    };
    const loops = [];
    for (const start of next.keys()) {
        if (!next.has(start)) continue;
        const loop = [];
        for (let id = start; id !== undefined; ) {
            const p = point(id), last = loop.at(-1), to = next.get(id);
            if (!last || Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]) > 1e-4) loop.push(p);
            next.delete(id);
            id = to === start ? undefined : to;
        }
        if (loop.length >= 3) loops.push(loop);
    }
    return loops;
}

// A loop without the points that lie within tol of the line between their neighbours (Douglas–Peucker, round a closed loop).
function tidy(loop, tol) {
    const n = loop.length;
    if (n < 5) return loop;
    let far = 0, most = 0;
    for (let i = 1; i < n; i++) { const d = (loop[i][0] - loop[0][0]) ** 2 + (loop[i][1] - loop[0][1]) ** 2; if (d > most) { most = d; far = i; } }
    const keep = new Uint8Array(n), stack = [[0, far], [far, n]];
    keep[0] = keep[far] = 1;
    while (stack.length) {
        const [a, b] = stack.pop(), A = loop[a], B = loop[b % n], ex = B[0] - A[0], ez = B[1] - A[1], len2 = ex * ex + ez * ez;
        let worst = tol * tol, at = -1;
        for (let k = a + 1; k < b; k++) {
            const u = len2 ? Math.min(1, Math.max(0, ((loop[k][0] - A[0]) * ex + (loop[k][1] - A[1]) * ez) / len2)) : 0;
            const d = (loop[k][0] - A[0] - ex * u) ** 2 + (loop[k][1] - A[1] - ez * u) ** 2;
            if (d > worst) { worst = d; at = k; }
        }
        if (at >= 0) { keep[at] = 1; stack.push([a, at], [at, b]); }
    }
    return loop.filter((_, i) => keep[i]);
}

// Loops as areas: every anticlockwise one with the holes that lie in it.
function areasOf(loops) {
    const outers = [], holes = [];
    for (const loop of loops) { const a = area2(loop); if (a > 1) outers.push({ outer: loop, holes: [], size: a }); else if (a < -1) holes.push(loop); }
    outers.sort((p, q) => p.size - q.size);   // so that a hole finds the smallest area that holds it
    for (const hole of holes) outers.find(o => inPolygon(o.outer, hole[0][0], hole[0][1]))?.holes.push(hole);
    return outers;
}

// The areas inside the loops as one surface each, at `lift` over the ground, and — with `skirt` — a face down
// from every edge to the ground: a kerb.
// Triangles no longer than FINE on any side where the surface is not flat under them: a large one, as earcut makes
// them, would lie straight across a street that climbs as it bends — under it, or over it. Each too long, whose
// middle or the middle of its longest side is more than BENT off the surface, is cut across that side at a point of
// the surface (heightAt); a side once cut is cut in every triangle it is a side of, so that no two meet with a gap
// between them. Where the streets lie level, nothing is cut. No surface is cut into more points than MOST.
//
// A sliver (thinner than THIN across — earcut makes them hundreds of metres long, of a street's edge that is all but
// straight, and the cutting leaves more) is not cut so: cut by its length it would be cut into pieces without number,
// none the smaller for it, lying along one line. Yet left whole it stands on edge over the street, or under it — a
// blade from the straight line between its far ends to the surface where its third point lies. So each is sewn up
// when all else is cut: along its longest side lie the points that side was cut at, along its two other sides the
// points those were cut at, and the strip between the two rows — nothing wide — is made of triangles from the one row
// to the other, in step.
//
// The two rows of a sliver lie a few centimetres apart, so what BENT lets a side be off the surface by would be a
// ridge between them — a face as steep as it is narrow, and a street's edge is a sheaf of such. Their sides are
// therefore cut to within TIGHT of the surface, and not at their middles but where they are most off it: the surface
// is flat from one line across a street to the next, a side is most off it at such a line, and cut there both parts
// of it lie in the surface. A triangle that was done with, a side of which is cut for a sliver beside it, is cut again.
//
// Returns the triangles — and with them, as `row`, (a, b) → the points the side from a to b was cut at, in order: what
// hangs from an edge of the surface (a kerb) follows it by them.
const FINE = 2.5, BENT = 0.03, THIN = 0.12, MOST = 300000, TIGHT = 0.003, SHORT = 0.3;
export function finer(points, tris, heightAt, lift) {
    const mids = new Map(), right = new Set(), stack = [], thin = [];
    let done = [];
    for (let i = 0; i < tris.length; i += 3) stack.push([tris[i], tris[i + 1], tris[i + 2]]);
    const key = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a);
    const long = (a, b) => (points[a][0] - points[b][0]) ** 2 + (points[a][2] - points[b][2]) ** 2;
    const cut = (a, b, f = 0.5) => {   // a side cut: a point on the surface, f of the way along it
        const pa = points[a], pb = points[b], x = pa[0] + (pb[0] - pa[0]) * f, z = pa[2] + (pb[2] - pa[2]) * f, m = points.length;
        points.push([x, heightAt(x, z) + lift, z]);
        mids.set(key(a, b), m);
        return m;
    };
    // How far off the surface a side is, f of the way along it.
    const off = (a, b, f) => { const pa = points[a], pb = points[b]; return Math.abs(heightAt(pa[0] + (pb[0] - pa[0]) * f, pa[2] + (pb[2] - pa[2]) * f) + lift - (pa[1] + (pb[1] - pa[1]) * f)); };
    // Is it off by more than may be? Tried at its middle — and, of a long one, at its quarters too: a street that climbs
    // and levels out is as often right at the middle of a long side as not.
    const bent = (a, b) => off(a, b, 0.5) > BENT || (long(a, b) > 16 * FINE * FINE && (off(a, b, 0.25) > BENT || off(a, b, 0.75) > BENT));
    // Where a sliver's side is most off the surface, if it is off by more than TIGHT: tried every quarter metre, then closer.
    const worst = (a, b) => {
        const len = Math.sqrt(long(a, b)), n = Math.min(64, Math.max(4, Math.ceil(len / 0.25)));
        let at = 0, most = TIGHT;
        for (let i = 1; i < n; i++) { const d = off(a, b, i / n); if (d > most) { most = d; at = i / n; } }
        if (at === 0) return -1;
        let lo = at - 1 / n, hi = at + 1 / n;
        for (let i = 0; i < 14; i++) { const p = lo + (hi - lo) / 3, q = hi - (hi - lo) / 3; if (off(a, b, p) < off(a, b, q)) lo = p; else hi = q; }
        return Math.min(1 - SHORT / 2 / len, Math.max(SHORT / 2 / len, (lo + hi) / 2));   // (no part of it shorter than half of SHORT)
    };
    // The points a side was cut at, from one end of it to the other, the ends not among them. cutting: cut for a sliver first.
    const row = (a, b, into, cutting) => {
        const k = key(a, b);
        let m = mids.get(k);
        if (m === undefined && cutting && !right.has(k) && long(a, b) > SHORT * SHORT && points.length < MOST) {
            const f = worst(a, b);
            if (f < 0) right.add(k); else m = cut(a, b, f);
        }
        if (m === undefined) return into;
        row(a, m, into, cutting); into.push(m); row(m, b, into, cutting);
        return into;
    };
    for (let pass = 0; pass < 60; pass++) {
        while (stack.length) {
            const t = stack.pop(), l = [long(t[0], t[1]), long(t[1], t[2]), long(t[2], t[0])], most = Math.max(...l), e = l.indexOf(most);
            const p = points[t[e]], q = points[t[(e + 1) % 3]], r = points[t[(e + 2) % 3]], turn = (q[0] - p[0]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[0] - p[0]);
            if (most > 0 && turn * turn < THIN * THIN * most) { thin.push([t[e], t[(e + 1) % 3], t[(e + 2) % 3]]); continue; }   // (its longest side first)
            // Cut at a side already cut, if one is; else at the longest side, if it is too long.
            let at = -1;
            for (let s = 0; s < 3 && at < 0; s++) if (mids.has(key(t[s], t[(s + 1) % 3]))) at = s;
            if (at < 0 && most > FINE * FINE && points.length < MOST) {
                const cx = (p[0] + q[0] + r[0]) / 3, cz = (p[2] + q[2] + r[2]) / 3;
                if (bent(t[e], t[(e + 1) % 3]) || Math.abs(heightAt(cx, cz) + lift - (p[1] + q[1] + r[1]) / 3) > BENT) at = e;
            }
            if (at < 0) { done.push(t); continue; }
            const a = t[at], b = t[(at + 1) % 3], c = t[(at + 2) % 3], m = mids.get(key(a, b)) ?? cut(a, b);
            stack.push([a, m, c], [m, b, c]);
        }
        for (const [a, b, c] of thin) { row(a, b, [], true); row(a, c, [], true); row(c, b, [], true); }
        // Those done with, a side of which has been cut since: again.
        const keep = [];
        for (const t of done) (mids.has(key(t[0], t[1])) || mids.has(key(t[1], t[2])) || mids.has(key(t[2], t[0])) ? stack : keep).push(t);
        done = keep;
        if (!stack.length) break;
    }
    const out = [];
    for (const t of done) out.push(...t);
    for (const t of stack) out.push(...t);   // (none, but for a surface that ran out of passes)
    for (const [a, b, c] of thin) {
        const one = [a, ...row(a, b, [], false), b], other = [a, ...row(a, c, [], false), c, ...row(c, b, [], false), b];
        const pa = points[a], pb = points[b], dx = pb[0] - pa[0], dz = pb[2] - pa[2], along = (i) => (points[i][0] - pa[0]) * dx + (points[i][2] - pa[2]) * dz;
        for (let i = 0, j = 0; i < one.length - 1 || j < other.length - 1;) {
            const mine = j === other.length - 1 || (i < one.length - 1 && along(one[i + 1]) <= along(other[j + 1]));
            const made = mine ? [one[i], one[i + 1], other[j]] : [one[i], other[j + 1], other[j]];
            if (mine) i++; else j++;
            if (made[0] !== made[1] && made[1] !== made[2] && made[2] !== made[0]) out.push(...made);
        }
    }
    out.row = (a, b) => row(a, b, [], false);
    return out;
}

function fill(mesh, loops, heightAt, lift, color, skirt = null, fine = false) {
    for (const { outer, holes } of areasOf(loops)) {
        const flat = [], starts = [], points = [];
        for (const ring of [outer, ...holes]) {
            if (ring !== outer) starts.push(points.length);
            for (const p of ring) { flat.push(p[0], p[1]); points.push([p[0], heightAt(p[0], p[1]) + lift, p[1]]); }
        }
        const tris = earcut(flat, starts, 2), kept = [];
        for (let i = 0; i < tris.length; i += 3) {
            const a = points[tris[i]], b = points[tris[i + 1]], c = points[tris[i + 2]], turn = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
            if (Math.abs(turn) < 1e-7) continue;
            if (turn > 0) kept.push(tris[i], tris[i + 1], tris[i + 2]); else kept.push(tris[i], tris[i + 2], tris[i + 1]);
        }
        const made = fine ? finer(points, kept, heightAt, lift) : kept;
        mesh.surface(points, made, color);
        if (skirt === null) continue;
        // The skirt hangs from the edge of the surface — from every point that edge was cut at, where the surface was
        // cut finer: a kerb straight from one corner of the ring to the next stands clear of a street that dips between them.
        mesh.as(TAG.kerb, () => {
            let k = 0;
            for (const ring of [outer, ...holes]) {
                ring.forEach((_, i) => {
                    const a = k + i, b = k + (i + 1) % ring.length, along = [a, ...(made.row?.(a, b) ?? []), b];
                    for (let j = 0; j + 1 < along.length; j++) {
                        const p = points[along[j]], q = points[along[j + 1]];
                        mesh.quad([p[0], p[1] - lift, p[2]], [q[0], q[1] - lift, q[2]], q, p, skirt);
                    }
                });
                k += ring.length;
            }
        });
    }
}

// Everything that lies on the ground.
function ground(net, sections, spans, mesh) {
    const walls = wallsOf(net), pieces = [], radii = new Map(), fitted = new Map(), cuts = [];
    let flat = true;
    for (const seg of net.segments.values()) {
        const section = sections.get(seg.id), curve = net.curve(seg), straight = bz.isStraight(curve);
        let table = null;
        for (const span of spans.get(seg.id)) {
            if (!span.low) {
                // On its way down into the ground a street lies open: the ground is cut away over it (see surfaces).
                const n = Math.max(2, Math.ceil((bz.length(curve) * (span.t1 - span.t0)) / 3));
                let before = null;
                for (let i = 0; i <= n; i++) {
                    const p = bz.pointAt(curve, span.t0 + ((span.t1 - span.t0) * i) / n), now = overGround(p) < -LOW && overGround(p) > -ROOFED ? p : null;
                    if (before && now) cuts.push({ a: before, b: now, half: section.deck + 0.4 });
                    before = now;
                }
                continue;
            }
            table ??= bz.arcTable(curve);
            const d0 = table.distance(span.t0), length = table.distance(span.t1) - d0;
            if (length < 0.05) continue;
            const n = Math.max(1, Math.ceil(length / (straight ? 4 : 2.5)));
            const samples = Array.from({ length: n + 1 }, (_, i) => {
                const d = d0 + (length * i) / n, p = bz.pointAt(curve, i === 0 ? span.t0 : i === n ? span.t1 : table.param(d));
                if (Math.abs(p[1]) > 1e-6) flat = false;
                return { x: p[0], y: p[1], z: p[2], d, road: section.road, half: section.half };
            });
            if (section.kind === 'road' && walls) fit(samples, section, walls);
            if (span.t0 === 0) radii.set(seg.id + 'a', samples[0]);
            if (span.t1 === 1) radii.set(seg.id + 'b', samples[n]);
            if (fitted.has(seg.id)) fitted.get(seg.id).push(samples); else fitted.set(seg.id, [samples]);
            // The stretch ends square at both ends: every piece near an end stops at the line across it there
            // (near only: far along a curve that line means nothing).
            const across = (p, q, from) => { const len = Math.hypot(q.x - p.x, q.z - p.z) || 1; return { x: from.x, z: from.z, dx: (q.x - p.x) / len, dz: (q.z - p.z) / len }; };
            const head = across(samples[0], samples[1], samples[0]), tail = across(samples[n - 1], samples[n], samples[n]), near = 2 * section.half + 2;
            for (let i = 0; i < n; i++) pieces.push({ a: samples[i], b: samples[i + 1], rail: section.kind === 'rail',
                head: samples[i].d - d0 < near ? head : null, tail: d0 + length - samples[i + 1].d < near ? tail : null });
        }
    }
    return { pieces, radii, fitted, flat, cuts };
}

// Returns carriage — how far a place is from the edge of the carriageways, negative on them: (x, z) → metres — and
// blocks: the ground the streets leave, every area of it by itself (see buildRoads).
// reds: the stretches paved red-brown (redsOf), where the streets do not lie level.
function surfaces(net, { pieces, radii, flat, cuts }, fillets, mesh, reds = [], turns = []) {
    if (!pieces.length) return { carriage: () => FAR, blocks: [] };
    // Where arms meet, each ends square at the node, and a disc as wide as the second widest of them fills what
    // is left between their ends — the outside of a bend — without standing out beyond a narrower street.
    const discs = [], second = (values) => values.length < 2 ? 0 : values.sort((p, q) => q - p)[1];
    for (const node of net.nodes.values()) {
        if (Math.abs(overGround(node.pos)) > LOW) continue;
        const arms = { road: [], rail: [] };
        for (const seg of net.segmentsAt(node.id)) for (const end of ['a', 'b']) {
            const s = seg[end] === node.id && radii.get(seg.id + end);
            if (s) arms[PROFILES[seg.profile].kind].push(s);
        }
        const under = (s) => s.road + (s.half > s.road + 0.01 ? UNDER : 0);
        if (arms.road.length > 1) discs.push({ x: node.pos[0], z: node.pos[2], road: second(arms.road.map(s => s.road)), half: second(arms.road.map(s => s.half)), under: second(arms.road.map(under)) });
        if (arms.rail.length > 1) discs.push({ x: node.pos[0], z: node.pos[2], bed: second(arms.rail.map(s => s.half)) });
    }

    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity, widest = 0;
    for (const { a, b } of pieces) {
        x0 = Math.min(x0, a.x, b.x); z0 = Math.min(z0, a.z, b.z); x1 = Math.max(x1, a.x, b.x); z1 = Math.max(z1, a.z, b.z);
        widest = Math.max(widest, a.half, b.half);
    }
    for (const end of turns) { const { reach } = endShape(end); x0 = Math.min(x0, end.at[0]); z0 = Math.min(z0, end.at[2]); x1 = Math.max(x1, end.at[0]); z1 = Math.max(z1, end.at[2]); widest = Math.max(widest, reach); }
    const cell = Math.max(CELL, Math.sqrt(((x1 - x0 + 2 * widest + 8) * (z1 - z0 + 2 * widest + 8)) / MAX_GRID)), pad = widest + UNDER + 3 * cell;
    // (The ground goes further out than the streets do — by whole cells, so that the streets fall on the grid as they would without it.)
    const out = Math.ceil(OUT / cell);
    x0 -= pad; z0 -= pad;
    const W = Math.ceil((x1 + pad - x0) / cell) + 1 + 2 * out, H = Math.ceil((z1 + pad - z0) / cell) + 1 + 2 * out;
    x0 -= out * cell; z0 -= out * cell;
    const grid = { W, H, x0, z0, cell };
    const rails = pieces.some(p => p.rail);
    const R = new Float32Array(W * H).fill(FAR), G = new Float32Array(W * H).fill(FAR), A = new Float32Array(W * H).fill(FAR), B = rails ? new Float32Array(W * H).fill(FAR) : null;
    // Every grid point within `reach` of a box, and its place.
    const over = (bx0, bz0, bx1, bz1, reach, fn) => {
        const i0 = Math.max(0, Math.floor((bx0 - reach - x0) / cell)), i1 = Math.min(W - 1, Math.ceil((bx1 + reach - x0) / cell));
        const j0 = Math.max(0, Math.floor((bz0 - reach - z0) / cell)), j1 = Math.min(H - 1, Math.ceil((bz1 + reach - z0) / cell));
        for (let j = j0; j <= j1; j++) for (let i = i0, k = j * W + i0; i <= i1; i++, k++) fn(k, x0 + i * cell, z0 + j * cell);
    };
    for (const { a, b, rail, head, tail } of pieces) {
        const len = Math.hypot(b.x - a.x, b.z - a.z);
        if (len < 1e-6) continue;
        const dx = (b.x - a.x) / len, dz = (b.z - a.z) / len, paved = a.half > a.road + 0.01 || b.half > b.road + 0.01 ? UNDER : 0;
        over(Math.min(a.x, b.x), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.z, b.z), Math.max(a.half, b.half) + UNDER + 2 * cell, (k, px, pz) => {
            const qx = px - a.x, qz = pz - a.z, u = qx * dx + qz * dz;
            // A piece is round at both ends, which is what closes the outside of a bend between two of them; the stretch itself ends square.
            const d = u < 0 ? Math.hypot(qx, qz) : u > len ? Math.hypot(px - b.x, pz - b.z) : Math.abs(qx * dz - qz * dx);
            const cut = Math.max(head ? (head.x - px) * head.dx + (head.z - pz) * head.dz : -FAR, tail ? (px - tail.x) * tail.dx + (pz - tail.z) * tail.dz : -FAR);
            const t = Math.min(1, Math.max(0, u / len));
            const half = a.half + (b.half - a.half) * t, road = a.road + (b.road - a.road) * t;
            if (rail) { B[k] = Math.min(B[k], Math.max(d - half, cut)); return; }
            R[k] = Math.min(R[k], Math.max(d - road, cut));
            G[k] = Math.min(G[k], Math.max(d - half, cut));
            A[k] = Math.min(A[k], Math.max(d - road - paved, cut));
        });
    }
    for (const disc of discs) {
        over(disc.x, disc.z, disc.x, disc.z, (disc.half ?? disc.bed) + UNDER + 2 * cell, (k, px, pz) => {
            const d = Math.hypot(px - disc.x, pz - disc.z);
            if (disc.bed !== undefined) { B[k] = Math.min(B[k], d - disc.bed); return; }
            R[k] = Math.min(R[k], d - disc.road); G[k] = Math.min(G[k], d - disc.half); A[k] = Math.min(A[k], d - disc.under);
        });
    }
    // The places to turn at the ends of the streets: as a stretch is, in all three.
    for (const end of turns) {
        const shape = endShape(end), paved = end.walk > 0.01 ? UNDER : 0;
        over(shape.box[0], shape.box[1], shape.box[2], shape.box[3], 2 * cell, (k, px, pz) => {
            const d = shape.road(px, pz);
            R[k] = Math.min(R[k], d); G[k] = Math.min(G[k], d - end.walk); A[k] = Math.min(A[k], d - paved);
        });
    }
    // A rounded corner: what lies between the two kerbs and the arc that touches both.
    for (const f of fillets) {
        const { ta, tb } = f;
        over(Math.min(f.x, ta[0], tb[0]), Math.min(f.z, ta[1], tb[1]), Math.max(f.x, ta[0], tb[0]), Math.max(f.z, ta[1], tb[1]), 2 * cell, (k, px, pz) => {
            const qx = px - f.x, qz = pz - f.z;
            const value = Math.max(
                -(qx * -f.a[1] + qz * f.a[0]) - f.under, -(qx * f.b[1] + qz * -f.b[0]) - f.under,   // beyond both kerbs (and a little under the roads themselves)
                (px - ta[0]) * f.a[0] + (pz - ta[1]) * f.a[1], (px - tb[0]) * f.b[0] + (pz - tb[1]) * f.b[1],   // no further along either than where the arc touches it
                f.rho - Math.hypot(px - f.cx, pz - f.cz));                                        // and outside the arc
            R[k] = Math.min(R[k], value); A[k] = Math.min(A[k], value - (f.paved ? UNDER : 0));
        });
    }

    // The red-brown paving of a lane is an area of its own beside the asphalt, not a strip laid over it: a centimetre
    // over a surface that bends, a strip would be under it as often as over (each is flat from point to point, and not
    // between the same points). It is the carriageway of its stretch — as the asphalt is there, and on under the kerbs
    // as far — and ends square.
    const D = reds.length ? new Float32Array(W * H).fill(FAR) : null;
    for (const { points, half } of reds) {
        const across = (p, q, from) => { const len = Math.hypot(q.x - p.x, q.z - p.z) || 1; return { x: from.x, z: from.z, dx: (q.x - p.x) / len, dz: (q.z - p.z) / len }; };
        const n = points.length - 1, head = across(points[0], points[1], points[0]), tail = across(points[n - 1], points[n], points[n]), near = 2 * half + 2;
        for (let i = 0; i < n; i++) {
            const a = points[i], b = points[i + 1], len = Math.hypot(b.x - a.x, b.z - a.z);
            if (len < 1e-6) continue;
            const dx = (b.x - a.x) / len, dz = (b.z - a.z) / len, paved = half > Math.max(a.road, b.road) + 0.01 ? UNDER : 0, first = a.d - points[0].d < near, last = points[n].d - b.d < near;
            over(Math.min(a.x, b.x), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.z, b.z), Math.max(a.road, b.road) + UNDER + 2 * cell, (k, px, pz) => {
                const qx = px - a.x, qz = pz - a.z, u = qx * dx + qz * dz;
                const d = u < 0 ? Math.hypot(qx, qz) : u > len ? Math.hypot(px - b.x, pz - b.z) : Math.abs(qx * dz - qz * dx);
                const cut = Math.max(first ? (head.x - px) * head.dx + (head.z - pz) * head.dz : -FAR, last ? (px - tail.x) * tail.dx + (pz - tail.z) * tail.dz : -FAR);
                const road = a.road + (b.road - a.road) * Math.min(1, Math.max(0, u / len));
                D[k] = Math.min(D[k], Math.max(d - road - paved, cut));
            });
        }
    }

    const edge = (F) => (k1, k2) => F[k1] / (F[k1] - F[k2]);
    // The part of one area that another does not cover: in `inner`, not in `not`. Its edge is the edge of either, whichever comes first.
    const without = (inner, not) => [(k) => inner[k] < 0 && !(not[k] < 0), (k1, k2) => {
        const from = inner[k1] < 0 && !(not[k1] < 0) ? k1 : k2, to = from === k1 ? k2 : k1;
        const leaves = inner[to] < 0 ? 1 : inner[from] / (inner[from] - inner[to]), enters = not[to] < 0 ? not[from] / (not[from] - not[to]) : 1;
        const t = Math.min(leaves, enters);
        return from === k1 ? t : 1 - t;
    }];
    const loopsOf = (inside, where) => trace(grid, inside, where).map(loop => tidy(loop, TIDY)).filter(loop => loop.length >= 3);

    // How high the ground's roads lie at a point: as high as the nearest of them.
    let heightAt = () => 0;
    if (!flat) {
        const size = 16, buckets = new Map(), key = (i, j) => (i + 32768) * 65536 + j + 32768;
        for (const piece of pieces) {
            const { a, b } = piece, reach = Math.max(a.half, b.half) + 2;
            for (let i = Math.floor((Math.min(a.x, b.x) - reach) / size); i <= Math.floor((Math.max(a.x, b.x) + reach) / size); i++)
                for (let j = Math.floor((Math.min(a.z, b.z) - reach) / size); j <= Math.floor((Math.max(a.z, b.z) + reach) / size); j++) {
                    const k = key(i, j), list = buckets.get(k);
                    if (list) list.push(piece); else buckets.set(k, [piece]);
                }
        }
        for (const end of turns) {   // a place to turn: at the height of its end, all of it (a piece no longer than a point there)
            const p = { x: end.at[0], z: end.at[2], y: end.at[1] }, piece = { a: p, b: p }, reach = endShape(end).reach + 2;
            for (let i = Math.floor((p.x - reach) / size); i <= Math.floor((p.x + reach) / size); i++)
                for (let j = Math.floor((p.z - reach) / size); j <= Math.floor((p.z + reach) / size); j++) {
                    const k = key(i, j), list = buckets.get(k);
                    if (list) list.push(piece); else buckets.set(k, [piece]);
                }
        }
        heightAt = (x, z) => {
            let best = Infinity, y = 0;
            for (const { a, b } of buckets.get(key(Math.floor(x / size), Math.floor(z / size))) ?? []) {
                const ex = b.x - a.x, ez = b.z - a.z, len2 = ex * ex + ez * ez, u = len2 ? Math.min(1, Math.max(0, ((x - a.x) * ex + (z - a.z) * ez) / len2)) : 0;
                const d = (x - a.x - ex * u) ** 2 + (z - a.z - ez * u) ** 2;
                if (d < best) { best = d; y = a.y + (b.y - a.y) * u; }
            }
            return y;
        };
    }

    mesh.as(TAG.asphalt, () => fill(mesh, D ? loopsOf(...without(A, D)) : loopsOf((k) => A[k] < 0, edge(A)), heightAt, SURFACE, COLOR.asphalt, null, !flat));
    if (D) mesh.as(TAG.asphalt, () => fill(mesh, loopsOf((k) => D[k] < 0 && A[k] < 0, edge(D)), heightAt, SURFACE, COLOR.red, null, !flat));
    mesh.as(TAG.pavement, () => fill(mesh, loopsOf(...without(G, R)), heightAt, KERB, COLOR.pavement, COLOR.kerb, !flat));
    if (rails) mesh.as(TAG.ballast, () => fill(mesh, loopsOf(...without(B, A)), heightAt, SURFACE, COLOR.ballast, null, !flat));

    // The ground itself: whatever of the grid no street lies on — nor water, nor a way down into a tunnel. It runs
    // on a little under the edges of the streets, and stops half a cell short of the edge of the grid.
    let C = null, Wt = null;
    const toLine = (px, pz, ax, az, bx, bz2) => {
        const ex = bx - ax, ez = bz2 - az, len2 = ex * ex + ez * ez, u = len2 ? Math.min(1, Math.max(0, ((px - ax) * ex + (pz - az) * ez) / len2)) : 0;
        return Math.hypot(px - ax - ex * u, pz - az - ez * u);
    };
    if (cuts.length) {
        C = new Float32Array(W * H).fill(FAR);
        for (const { a, b, half } of cuts) over(Math.min(a[0], b[0]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[2], b[2]), half + 2 * cell,
            (k, px, pz) => { C[k] = Math.min(C[k], toLine(px, pz, a[0], a[2], b[0], b[2]) - half); });
    }
    if ([...net.zones.values()].some(zone => zone.kind === 'water')) {
        // Which grid points are water — the zone painted last says, as everywhere — and how far each is from a shore.
        const wet = new Uint8Array(W * H);
        for (const zone of [...net.zones.values()].sort((p, q) => p.id - q.id)) {
            const o = zone.outline, is = zone.kind === 'water' ? 1 : 0;
            const j0 = Math.max(0, Math.ceil((Math.min(...o.map(p => p[1])) - z0) / cell)), j1 = Math.min(H - 1, Math.floor((Math.max(...o.map(p => p[1])) - z0) / cell));
            for (let j = j0; j <= j1; j++) {
                const z = z0 + j * cell, xs = [];
                o.forEach((p, i) => { const q = o[(i + 1) % o.length]; if ((p[1] > z) !== (q[1] > z)) xs.push(p[0] + ((z - p[1]) / (q[1] - p[1])) * (q[0] - p[0])); });
                xs.sort((p, q) => p - q);
                for (let n = 0; n + 1 < xs.length; n += 2) {
                    for (let i = Math.max(0, Math.ceil((xs[n] - x0) / cell)), to = Math.min(W - 1, Math.ceil((xs[n + 1] - x0) / cell) - 1); i <= to; i++) wet[j * W + i] = is;
                }
            }
        }
        Wt = new Float32Array(W * H);
        for (let k = 0; k < wet.length; k++) Wt[k] = wet[k] ? -FAR : FAR;
        for (const [p, q] of shoresOf(net)) over(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1]), 3 * cell, (k, px, pz) => {
            const d = toLine(px, pz, p[0], p[1], q[0], q[1]);
            if (d < Math.abs(Wt[k])) Wt[k] = wet[k] ? -d : d;
        });
    }
    const last = (k) => { const i = k % W; return i === 0 || i === W - 1 || k < W || k >= (H - 1) * W; };
    const open = (k) => last(k) ? -cell : Math.min(cell, Math.min(G[k], A[k]) + TUCK, B ? B[k] + TUCK : FAR, C ? C[k] : FAR, Wt ? Wt[k] + COPING : FAR);
    const blocks = areasOf(loopsOf((k) => open(k) > 0, (k1, k2) => { const h1 = open(k1), h2 = open(k2); return h1 / (h1 - h2); })).map(({ outer, holes }) => {
        const flatly = [], starts = [], points = [], tris = [];
        for (const ring of [outer, ...holes]) {
            if (ring !== outer) starts.push(points.length);
            for (const p of ring) { flatly.push(p[0], p[1]); points.push(p); }
        }
        const found = earcut(flatly, starts, 2);
        for (let i = 0; i < found.length; i += 3) {
            const a = points[found[i]], b = points[found[i + 1]], c = points[found[i + 2]], turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
            if (Math.abs(turn) < 1e-7) continue;
            if (turn > 0) tris.push(found[i], found[i + 1], found[i + 2]); else tris.push(found[i], found[i + 2], found[i + 1]);
        }
        return { outline: outer, holes, points, tris, rim: outer.some(p => p[0] < x0 + cell) };
    });
    const carriage = (x, z) => {
        const u = (x - x0) / cell, v = (z - z0) / cell, i = Math.floor(u), j = Math.floor(v);
        if (i < 0 || j < 0 || i >= W - 1 || j >= H - 1) return FAR;
        const s = u - i, t = v - j, k = j * W + i;
        return (R[k] * (1 - s) + R[k + 1] * s) * (1 - t) + (R[k + W] * (1 - s) + R[k + W + 1] * s) * t;
    };
    return { carriage, blocks, heightAt };
}

// What is painted on a stretch on the ground, and its rails: from where it is clear of the junction at one end to the other.
// samples: the stretch as the ground took it (see ground) — how wide its carriageway is from place to place.
// level: whether the streets all lie level — a red-brown lane's paving is then a strip laid on the asphalt here, and
// otherwise an area of its own (redsOf, surfaces).
function marks(seg, curve, section, span, a, b, samples, keepLeft, mesh, level = true) {
    const table = bz.arcTable(curve), from = table.distance(span.t0), to = table.distance(span.t1), road = section.road;
    if (section.kind === 'rail') {
        const steps = bz.isStraight(curve) ? 1 : Math.min(32, Math.max(2, Math.ceil((to - from) / 4)));
        const rows = Array.from({ length: steps + 1 }, (_, i) => crossAt(curve, span.t0 + ((span.t1 - span.t0) * i) / steps));
        tracks(seg, section.half, (w0, w1, lift, color) => mesh.strip(rows.map(r => offset(r, w0, lift)), rows.map(r => offset(r, w1, lift)), color), mesh);
        return;
    }
    // Whether the carriageway is as wide as its type all the way from one place to another.
    const whole = (d0, d1) => samples.every(s => s.road >= road - 0.05 || s.d < d0 - 4 || s.d > d1 + 4);
    // Where people cross, at the end of the stretch that lies toward `sign` from d: the bars of the crossing, and beyond
    // them a stop line for those coming to the junction. Returns how much of the stretch that took.
    const crossing = (end, sign, d) => {
        if (!end?.crossing || !whole(Math.min(d, d + sign * 5), Math.max(d, d + sign * 5))) return 0;
        const r = crossAt(curve, table.param(d + sign * 0.4)), bars = Math.max(3, Math.floor((2 * road - 0.6) / 0.9)), pitch = (2 * road - 0.6) / bars;
        const along = (u0, u1) => [Math.min(sign * u0, sign * u1), Math.max(sign * u0, sign * u1)];
        mesh.as(TAG.paint, () => {
            for (let k = 0; k < bars; k++) mark(mesh, r, ...along(0, 3), -road + 0.3 + k * pitch, -road + 0.3 + k * pitch + 0.45);
            // Traffic keeps to one side, so the line lies across the half that comes toward the node — or all of a one-way that does.
            const side = keepLeft ? sign : -sign;
            if (seg.oneway) { if (sign < 0) mark(mesh, r, ...along(4, 4.35), -road + 0.3, road - 0.3); }
            else mark(mesh, r, ...along(4, 4.35), Math.min(side * 0.1, side * (road - 0.3)), Math.max(side * 0.1, side * (road - 0.3)));
        });
        return 5.5;
    };
    let d0 = Math.max(from, a ? table.distance(a.t) : 0), d1 = Math.min(to, b ? table.distance(b.t) : table.total);
    // A lane of the old town paved red-brown, as so many in Tokyo are — from one junction to the next, under its marks.
    if (level && redLane(seg) && d1 - d0 > 4) mesh.as(TAG.asphalt, () => {
        const steps = bz.isStraight(curve) ? 1 : Math.min(32, Math.max(2, Math.ceil((d1 - d0) / 4)));
        const rows = Array.from({ length: steps + 1 }, (_, i) => crossAt(curve, table.param(d0 + ((d1 - d0) * i) / steps)));
        mesh.strip(rows.map(r => offset(r, -road, RED_LIFT)), rows.map(r => offset(r, road, RED_LIFT)), COLOR.red);
    });
    if (d1 - d0 > 14) { d0 += crossing(span.t0 === 0 ? a : null, 1, d0); d1 -= crossing(span.t1 === 1 ? b : null, -1, d1); }
    laneLines(mesh, seg, curve, table, d0, d1, road, whole);
}

// Whether the ground at a place is water — or null when there is no water at all. Asked of the zones, but
// only where a water zone could be; near(box) says whether one could be anywhere in a box [x0, z0, x1, z1].
function waterOf(net) {
    const boxes = [...net.zones.values()].filter(zone => zone.kind === 'water').map(({ outline }) =>
        [Math.min(...outline.map(p => p[0])), Math.min(...outline.map(p => p[1])), Math.max(...outline.map(p => p[0])), Math.max(...outline.map(p => p[1]))]);
    if (!boxes.length) return null;
    const wet = (x, z) => boxes.some(b => x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3]) && net.zoneAt(x, z)?.kind === 'water';
    wet.near = (box) => boxes.some(b => b[2] >= box[0] && b[0] <= box[2] && b[3] >= box[1] && b[1] <= box[3]);
    wet.depth = (x, z) => depthOf(net.zoneAt(x, z));
    return wet;
}

// What a span of a stretch on the ground has where it passes over water (see the top of the file), between the
// junctions at its ends. beside: the other streets on the ground, [{ curve, half, box }] — see buildRoads.
function bridge(curve, section, span, a, b, wet, beside, mesh) {
    const half = section.half, edge = half + BRIDGE.out, bounds = bz.bounds(curve);
    if (!wet.near([bounds[0] - edge, bounds[1] - edge, bounds[2] + edge, bounds[3] + edge])) return;
    const table = bz.arcTable(curve);
    const d0 = Math.max(table.distance(span.t0), a ? table.distance(a.t) : 0), d1 = Math.min(table.distance(span.t1), b ? table.distance(b.t) : table.total);
    if (d1 - d0 < 1) return;
    const at = (d) => crossAt(curve, table.param(d)), n = Math.max(2, Math.ceil((d1 - d0) / 1.5));
    // Whether the street is over water at a place along it: its middle, or the edge of one side (1 left, -1 right; 0 the middle alone).
    const over = (d, side) => { const r = at(d); return wet(r.p[0], r.p[2]) || (side !== 0 && wet(r.p[0] + r.n[0] * side * half, r.p[2] + r.n[1] * side * half)); };
    // …and whether its edge on that side is an edge there: no other street lies against it.
    const near = beside.filter(o => o.curve !== curve && o.box[2] >= bounds[0] - edge && o.box[0] <= bounds[2] + edge && o.box[3] >= bounds[1] - edge && o.box[1] <= bounds[3] + edge);
    const open = (d, side) => {
        if (!over(d, side)) return false;
        const r = at(d), x = r.p[0] + r.n[0] * side * (half + BRIDGE.out / 2), z = r.p[2] + r.n[1] * side * (half + BRIDGE.out / 2);
        return !near.some(o => x >= o.box[0] && x <= o.box[2] && z >= o.box[1] && z <= o.box[3] && bz.nearest(o.curve, [x, 0, z], 24).dist < o.half - 0.05);
    };
    // The parts of the span that are: [[from, to], …] along the stretch, each a little way on over the bank.
    const runs = (side, over) => {
        const out = [];
        let was = false, before = d0, from = 0;
        for (let i = 0; i <= n; i++) {
            const d = d0 + ((d1 - d0) * i) / n, is = over(d, side);
            if (is !== was) {
                let lo = before, hi = d;   // the bank lies between the two
                for (let k = 0; k < 6; k++) { const m = (lo + hi) / 2; if (over(m, side) === was) lo = m; else hi = m; }
                if (is) from = Math.max(d0, (lo + hi) / 2 - BRIDGE.onto);
                else if (out.length && from <= out.at(-1)[1]) out.at(-1)[1] = Math.min(d1, (lo + hi) / 2 + BRIDGE.onto);   // no bank between this and the one before
                else out.push([from, Math.min(d1, (lo + hi) / 2 + BRIDGE.onto)]);
            }
            was = is; before = d;
        }
        if (was) { if (out.length && from <= out.at(-1)[1]) out.at(-1)[1] = d1; else out.push([from, d1]); }
        return out.filter(([p, q]) => q - p >= 1);
    };
    const top = half > section.road + 0.01 ? KERB : SURFACE, crown = top + BRIDGE.upstand, mid = half + BRIDGE.out / 2;
    const rowsOf = (p, q) => { const steps = Math.max(1, Math.ceil((q - p) / 2)); return Array.from({ length: steps + 1 }, (_, i) => at(p + ((q - p) * i) / steps)); };
    for (const side of [1, -1]) {
        // This side's half of the underside, wherever the street is over the water …
        for (const [p, q] of runs(side, over)) {
            const rows = rowsOf(p, q);
            mesh.as(TAG.concrete, () => mesh.strip(rows.map(r => offset(r, side * edge, -BRIDGE.depth)), rows.map(r => offset(r, 0, -BRIDGE.depth)), COLOR.under));
        }
        // … and what stands along its edge, where that is an edge.
        for (const [p, q] of runs(side, open)) {
            const rows = rowsOf(p, q), line = (w, lift) => rows.map(r => offset(r, side * w, lift));
            mesh.as(TAG.concrete, () => {
                mesh.strip(line(edge, crown), line(edge, -BRIDGE.depth), COLOR.concrete);   // the face of the slab and of the upstand on it
                mesh.strip(line(half, crown), line(edge, crown), COLOR.concrete);           // the top of the upstand
                mesh.strip(line(half, top), line(half, crown), COLOR.concrete);             // its face toward the street
                for (const r of [rows[0], rows.at(-1)]) mesh.quad(offset(r, side * half, 0), offset(r, side * edge, 0), offset(r, side * edge, crown), offset(r, side * half, crown), COLOR.concrete);
            });
            // The railing: a post every two metres or so, and two rails.
            const posts = Math.max(1, Math.round((q - p) / BRIDGE.posts));
            for (let i = 0; i <= posts; i++) { const foot = offset(at(p + ((q - p) * i) / posts), side * mid, crown); mesh.line([foot, [foot[0], foot[1] + BRIDGE.rail, foot[2]]], 0.07, POST); }
            mesh.line(line(mid, crown + BRIDGE.rail), 0.07, POST);
            mesh.line(line(mid, crown + BRIDGE.rail * 0.5), 0.05, POST);
        }
    }
    // Piers, where the water is wider than a slab goes in one: across the street, down into the water.
    for (const [p, q] of runs(0, over)) {
        const count = Math.ceil((q - p) / BRIDGE.span) - 1;
        for (let k = 1; k <= count; k++) {
            const r = at(p + ((q - p) * k) / (count + 1));
            if (wet(r.p[0], r.p[2])) mesh.as(TAG.concrete, () => mesh.box([r.p[0], r.p[2]], r.n, Math.max(0.8, half * 0.8), 0.5, -(wet.depth(r.p[0], r.p[2]) + BRIDGE.foot - 1), r.p[1] - BRIDGE.depth, COLOR.concrete));   // down to the bed, however deep the water lies
        }
    }
}

// The streets and the tracks on the ground: (x, z) → how far a place is from the edge of the nearest (negative on it,
// its pavements too), Infinity when none is within far of it.
export function streetEdges(net, far = 11) {
    const CELL = 24, cells = new Map(), key = (i, j) => (i + 32768) * 65536 + j + 32768;
    const turns = endsOf(net).filter(end => net.onGround ? net.onGround(end.at) : Math.abs(end.at[1]) <= 3).map(end => ({ ...endShape(end), walk: end.walk }));   // the places to turn at their ends too
    for (const seg of net.segments.values()) {
        const curve = net.curve(seg);
        // A viaduct or a tunnel is not on the ground — on a terrain by what its owner says (net.onGround, see lots.js): a
        // street that climbs a hill is on it, however high.
        if (net.onGround ? ![0, 0.5, 1].some(t => net.onGround(bz.pointAt(curve, t))) : Math.abs(curve[0][1]) > 3 && Math.abs(curve[3][1]) > 3) continue;
        // The stretch as a line of points in plan — x, z, x, z, … — close enough to its curve to measure to.
        const half = sectionOf(seg).half + (PROFILES[seg.profile].kind === 'rail' ? 0.5 : 0), box = bz.bounds(curve);
        const line = bz.sample(curve, bz.isStraight(curve) ? 1 : Math.min(48, Math.max(4, Math.ceil(bz.length(curve, 8) / 4)))).flatMap(p => [p[0], p[2]]), street = { line, half };
        for (let ci = Math.floor((box[0] - half - far) / CELL); ci <= Math.floor((box[2] + half + far) / CELL); ci++) {
            for (let cj = Math.floor((box[1] - half - far) / CELL); cj <= Math.floor((box[3] + half + far) / CELL); cj++) {
                const k = key(ci, cj);
                if (cells.has(k)) cells.get(k).push(street); else cells.set(k, [street]);
            }
        }
    }
    return (x, z) => {
        let best = Infinity;
        for (const { line, half } of cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []) {
            let near = Infinity;
            for (let i = 0; i + 3 < line.length; i += 2) {
                const ex = line[i + 2] - line[i], ez = line[i + 3] - line[i + 1], len2 = ex * ex + ez * ez;
                const u = len2 ? Math.min(1, Math.max(0, ((x - line[i]) * ex + (z - line[i + 1]) * ez) / len2)) : 0, dx = x - line[i] - ex * u, dz = z - line[i + 1] - ez * u;
                if (dx * dx + dz * dz < near) near = dx * dx + dz * dz;
            }
            if (Math.sqrt(near) - half < best) best = Math.sqrt(near) - half;
        }
        for (const { box, road, walk } of turns) if (x > box[0] - far && x < box[2] + far && z > box[1] - far && z < box[3] + far) best = Math.min(best, road(x, z) - walk);
        return best;
    };
}

// trees: false leaves the stand-in street trees out of the mesh; where they stand is in mesh.trees either way (see streetside.js), and so
// are the loose things of the streets in mesh.props (see props.js).
// mesh.blocks is the ground the streets leave, out to sixty metres beyond the outermost of them: every area of it
// that streets, water or the edge close in, [{ outline, holes, points, tris, rim }] — its outline anticlockwise in
// plan ([[x, z], …]) and the holes in it clockwise; the same as a surface (points, and triangles anticlockwise in
// plan); and whether it is the one that runs round the outside of the city. What is made of it is ground.js's.
// groundAt: (x, z) → the height of the ground there, or null for 0 — a terrain's (see terrain.js). A street is on the
// ground, or over it or under it, by that.
export function buildRoads(all, mesh = new Mesh(), { trees = true, groundAt = null } = {}) {
    earth = groundAt ? (x, z) => groundAt(x, z) ?? 0 : () => 0;
    try { return streetsOf(all, mesh, trees); } finally { earth = () => 0; }
}

// The stretches of lane that are paved red-brown: each from where it is clear of the junction at one end to the other
// (as marks has it), along the points the ground took it by — { points: [{ x, z, d, road }], half }.
function redsOf(net, sections, spans, ends, fitted) {
    const reds = [];
    for (const seg of net.segments.values()) {
        if (!redLane(seg)) continue;
        const table = bz.arcTable(net.curve(seg)), a = ends.get(seg.id + 'a'), b = ends.get(seg.id + 'b');
        let nth = 0;
        for (const span of spans.get(seg.id)) {
            if (span.t1 - span.t0 < 1e-6 || !span.low) continue;
            const samples = fitted.get(seg.id)?.[nth++];
            if (!samples) continue;
            const d0 = Math.max(table.distance(span.t0), a ? table.distance(a.t) : 0), d1 = Math.min(table.distance(span.t1), b ? table.distance(b.t) : table.total);
            if (d1 - d0 <= 4) continue;
            const at = (d) => {
                let i = 0;
                while (i < samples.length - 2 && samples[i + 1].d < d) i++;
                const p = samples[i], q = samples[i + 1], f = Math.min(1, Math.max(0, (d - p.d) / (q.d - p.d || 1)));
                return { x: p.x + (q.x - p.x) * f, z: p.z + (q.z - p.z) * f, d, road: p.road + (q.road - p.road) * f };
            };
            reds.push({ points: [at(d0), ...samples.filter(s => s.d > d0 + 0.05 && s.d < d1 - 0.05), at(d1)], half: sections.get(seg.id).half });
        }
    }
    return reds;
}

function streetsOf(all, mesh, trees) {
    const net = streetsOnly(all);
    const sections = new Map(), spans = new Map(), ends = new Map(), fillets = [], kerbs = [];
    for (const seg of net.segments.values()) { sections.set(seg.id, sectionOf(seg)); spans.set(seg.id, spansOf(net.curve(seg))); }
    const low = ground(net, sections, spans, mesh);
    for (const node of net.nodes.values()) junction(net, node, sections, low.radii, ends, fillets, kerbs, mesh);
    const turns = endsOf(net).filter(end => Math.abs(overGround(end.at)) <= LOW);
    const { carriage, blocks, heightAt } = surfaces(net, low, fillets, mesh, low.flat ? [] : redsOf(net, sections, spans, ends, low.fitted), turns);
    const keepLeft = net.meta.handedness !== 'right', wet = waterOf(net);
    // Nothing stands beside a street where a place to turn at its end is (its poles, its lamps, its furniture), as nothing
    // stands in the water.
    const shapes = turns.map(end => ({ ...endShape(end), walk: end.walk })), turnAt = (x, z) => shapes.some(s => x > s.box[0] && x < s.box[2] && z > s.box[1] && z < s.box[3] && s.road(x, z) < s.walk + 0.4);
    const beside = shapes.length ? (x, z) => !!wet?.(x, z) || turnAt(x, z) : wet;
    const side = streetside(net, mesh, { ends, fitted: low.fitted, keepLeft, wet: beside, said: settingsOf(net), trees, kerbs, carriage, level: { kerb: KERB, surface: SURFACE, barrier: BARRIER, low: LOW } });
    // The streets on the ground, for a bridge to know where another lies against its edge.
    const others = !wet ? [] : [...net.segments.values()].filter(seg => [seg.a, seg.b].every(id => Math.abs(overGround(net.nodes.get(id).pos)) <= LOW)).map(seg => {
        const curve = net.curve(seg), half = sections.get(seg.id).half, box = bz.bounds(curve);
        return { curve, half, box: [box[0] - half, box[1] - half, box[2] + half, box[3] + half] };
    });
    for (const seg of net.segments.values()) {
        const curve = net.curve(seg), section = sections.get(seg.id), a = ends.get(seg.id + 'a'), b = ends.get(seg.id + 'b');
        let nth = 0;
        for (const span of spans.get(seg.id)) {
            if (span.t1 - span.t0 < 1e-6) continue;
            const first = span.t0 === 0 ? a : null, last = span.t1 === 1 ? b : null;
            if (span.low) {
                const samples = low.fitted.get(seg.id)?.[nth++];
                if (samples) {
                    marks(seg, curve, section, span, a, b, samples, keepLeft, mesh, low.flat);
                    if (section.kind === 'rail') side.rail(seg, curve, section, span, first, last); else side.street(seg, curve, section, span, first, last, samples);
                }
                if (wet) bridge(curve, section, span, first, last, wet, others, mesh);
                continue;
            }
            // Off the ground: from the junction at its end, or square from where it left the ground.
            const from = span.t0 === 0 ? a ?? { t: 0 } : { t: span.t0 }, to = span.t1 === 1 ? b ?? { t: 1 } : { t: span.t1 };
            strip(seg, curve, section, from, to, mesh);
            if (section.kind === 'rail') side.rail(seg, curve, section, span, first, last); else side.raised(seg, curve, section, span, first, last, from, to);
        }
    }
    for (const seg of all.segments.values()) if (PROFILES[seg.profile]?.kind === 'path') stairs(seg, all.curve(seg), widthOf(seg) / 2, mesh);
    const made = side.finish();
    made.blocks = blocks;
    const said = settingsOf(net);
    for (const end of turns) if (end.kind === 'park') endBays(end, made, made.props, said.parkedCars * 2, heightAt ?? (() => end.at[1]));
    return made;
}

// The network with its stairs left out: what the streets are built from.
function streetsOnly(net) {
    const path = (seg) => PROFILES[seg.profile]?.kind === 'path';
    if (![...net.segments.values()].some(path)) return net;
    const view = Object.create(net);
    view.segments = new Map([...net.segments].filter(([, seg]) => !path(seg)));
    view.links = new Map([...net.links].map(([id, ids]) => [id, new Set([...ids].filter(sid => view.segments.has(sid)))]));
    view.segmentsAt = (id) => net.segmentsAt(id).filter(seg => !path(seg));
    return view;
}

// A flight of steps along a curve, half wide each side. Each step is as high as the curve has climbed (or come down)
// since the last, a riser's height (STAIRS.riser, or what divides the whole climb evenly); its tread lies at the
// higher of the curve's heights over it, so that the curve — and the ground cut to it — is always under the steps.
// Where it hardly climbs it is a paved path. Down each side a face to under the line the steps follow.
export const STAIRS = { riser: 0.16, under: 0.45, color: 0xa9a7a0, nose: 0xc4c1b8, cheek: 0x8f8d87 };
export function stairs(seg, curve, half, mesh) {
    const table = bz.arcTable(curve, 32), length = table.total;
    if (length < 0.3) return;
    const N = Math.max(8, Math.ceil(length / 0.05)), at = Array.from({ length: N + 1 }, (_, i) => crossAt(curve, table.param((length * i) / N)));
    const y0 = at[0].p[1], climb = at[N].p[1] - y0, count = Math.round(Math.abs(climb) / STAIRS.riser);
    const rise = count ? climb / count : 0, level = (y) => rise ? y0 + Math.abs(rise) * Math.ceil((y - y0) / Math.abs(rise) - 1e-4) : y0;
    // The treads: runs of the samples at one level, each to be drawn at that level.
    const treads = [];
    for (let i = 0; i < N; i++) {
        const top = rise ? Math.max(level(at[i].p[1]), level(at[i + 1].p[1])) : null;
        const last = treads.at(-1);
        if (last && last.top === top) last.to = i + 1; else treads.push({ from: i, to: i + 1, top });
    }
    const L = (r, w, y) => [r.p[0] + r.n[0] * w, y, r.p[2] + r.n[1] * w];
    const under = (r) => r.p[1] - STAIRS.under;
    mesh.as(TAG.concrete, () => {
        treads.forEach((tread, n) => {
            const step = Math.max(1, Math.round((tread.to - tread.from) / 16));   // a corner every 0.8 m or so along a tread
            const rows = [];
            for (let i = tread.from; i < tread.to; i += step) rows.push(at[i]);
            rows.push(at[tread.to]);
            const y = (r) => tread.top ?? r.p[1] + SURFACE;
            for (let k = 0; k + 1 < rows.length; k++) {
                const p = rows[k], q = rows[k + 1];
                mesh.quad(L(p, -half, y(p)), L(q, -half, y(q)), L(q, half, y(q)), L(p, half, y(p)), STAIRS.color);
                for (const side of [-1, 1]) mesh.quad(L(p, side * half, y(p)), L(q, side * half, y(q)), L(q, side * half, under(q)), L(p, side * half, under(p)), STAIRS.cheek);
            }
            const next = treads[n + 1];
            if (next) {   // the riser up (or down) to the next tread, its nose a lighter edge
                const r = at[tread.to], lo = Math.min(tread.top, next.top), hi = Math.max(tread.top, next.top);
                mesh.quad(L(r, -half, lo), L(r, half, lo), L(r, half, hi), L(r, -half, hi), STAIRS.color);
                mesh.quad(L(r, -half, hi - 0.03), L(r, half, hi - 0.03), L(r, half, hi), L(r, -half, hi), STAIRS.nose);
            }
        });
    });
}
