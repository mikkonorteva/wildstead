// The ground that is not street or building: what the zones kept clear are
// made of. A park is grass with trees standing on it; water lies in a basin
// a metre down — or as deep as its zone says (zone.depth: a river in a city
// runs metres down between its walls), with a wall round it, and a railing
// along the top of a wall too high to step down from. (Ground that is only kept clear has
// nothing to show.) Like the roads and the buildings this is plain geometry
// in a Mesh — and the trees are also given as points, to put real trees on.
//
// Zones lie over one another as they were painted, and the one painted last
// is what the ground is: a park shows only where nothing was painted over
// it, so a pond painted in a park is a hole in its grass, and the wall of a
// basin runs where water meets what is not water — not between two waters
// painted into one.

import * as bz from './bezier.js';
import { Mesh, TAG, area2, triangulate } from './mesh.js';
import { widthOf } from './network.js';
import { speciesOf } from './species.js';

export const COLOR = { grass: 0x5d7d48, water: 0x3d6e8c, quay: 0x9c9ea0, rail: 0x5b6066, bed: 0x2c4f66, trunk: 0x5b4a3a, leaves: [0x4c763d, 0x5a8444, 0x426a38, 0x6b8e4c, 0x557a3f], blossom: [0xf0cfd8, 0xf4dbe1, 0xeac3cf] };
const GRASS = 0.012;     // how far the grass lies over the ground, so that the two are told apart
const DEPTH = 1;         // how far down the water lies, where its zone does not say
const RAILING = { from: 1.5, set: 0.3, high: 1.1, posts: 2 };   // a wall this deep has a railing: so far back from its edge, so high, a post so many metres apart
export const depthOf = (zone) => (zone?.depth > 0 ? zone.depth : DEPTH);
const TREE_EVERY = 9;    // metres: about one tree to a square this wide
const EDGE = 2.5;        // what a tree keeps from the edge of its park, and from a street

const hash = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
const inside = (outline, x, z) => {
    let hit = false;
    for (let p = 0, q = outline.length - 1; p < outline.length; q = p++) {
        const a = outline[p], c = outline[q];
        if ((a[1] > z) !== (c[1] > z) && x < a[0] + ((z - a[1]) / (c[1] - a[1])) * (c[0] - a[0])) hit = !hit;
    }
    return hit;
};
const toEdge = (outline, x, z) => {
    let near = Infinity;
    outline.forEach((a, i) => {
        const b = outline[(i + 1) % outline.length], dx = b[0] - a[0], dz = b[1] - a[1], len2 = dx * dx + dz * dz;
        const u = len2 ? Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / len2)) : 0;
        near = Math.min(near, Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u));
    });
    return near;
};
const boxOf = (outline) => [Math.min(...outline.map(p => p[0])), Math.min(...outline.map(p => p[1])), Math.max(...outline.map(p => p[0])), Math.max(...outline.map(p => p[1]))];
// A plan outline running anticlockwise, whichever way it was drawn.
const anticlockwise = (outline) => area2(outline) >= 0 ? outline : [...outline].reverse();

// ---- What is left of a zone under those painted over it

const boxesMeet = (a, b) => a[2] > b[0] && b[2] > a[0] && a[3] > b[1] && b[3] > a[1];
const big = (poly) => poly.length >= 3 && Math.abs(area2(poly)) > 2e-4;   // more than a square centimetre
// A plan outline as triangles, each anticlockwise.
const trianglesOf = (outline) => {
    const tris = triangulate(outline), out = [];
    for (let i = 0; i < tris.length; i += 3) {
        const t = [outline[tris[i]], outline[tris[i + 1]], outline[tris[i + 2]]];
        if (big(t)) out.push(area2(t) > 0 ? t : t.reverse());
    }
    return out;
};
// A convex outline cut by the line through a and b: [what lies left of a→b, what lies right]; null where nothing does.
function split(poly, a, b) {
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1, near = 1e-6;
    const side = poly.map(p => (dx * (p[1] - a[1]) - dz * (p[0] - a[0])) / len), left = [], right = [];
    poly.forEach((p, i) => {
        const n = (i + 1) % poly.length, q = poly[n], dp = side[i], dq = side[n];
        if (dp >= -near) left.push(p);
        if (dp <= near) right.push(p);
        if ((dp > near && dq < -near) || (dp < -near && dq > near)) { const t = dp / (dp - dq), m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; left.push(m); right.push(m); }
    });
    return [big(left) ? left : null, big(right) ? right : null];
}
// A convex piece less an anticlockwise triangle: the convex pieces that are left of it.
function less(piece, tri) {
    const cut = [];
    let rest = piece;
    for (let i = 0; i < 3; i++) {
        const [inside, outside] = split(rest, tri[i], tri[(i + 1) % 3]);
        if (!inside) return [piece];   // the two have nothing in common
        if (outside) cut.push(outside);
        rest = inside;
    }
    return cut;
}

// What shows of a zone — its ground less the zones painted over it — as a surface that shares its points:
// { points: [[x, z], …], tris } with the triangles anticlockwise in plan. No point of it lies along the side of
// a triangle that does not have it for a corner, so the surface is whole: no cracks open in it.
export function shownOf(net, zone) {
    let pieces = trianglesOf(anticlockwise(zone.outline));
    const all = boxOf(zone.outline);
    for (const over of net.zones.values()) {
        if (over.id <= zone.id || !boxesMeet(all, boxOf(over.outline))) continue;
        for (const tri of trianglesOf(anticlockwise(over.outline))) {
            const box = boxOf(tri);
            pieces = pieces.flatMap(piece => boxesMeet(boxOf(piece), box) ? less(piece, tri) : [piece]);
        }
    }
    // The corners to the tenth of a millimetre, so that those that are one place are one point …
    const round = (v) => Math.round(v * 1e4) / 1e4, key = (p) => `${p[0]},${p[1]}`, corners = new Map();
    pieces = pieces.map(piece => piece.map(p => [round(p[0]), round(p[1])]).filter((p, i, ring) => key(p) !== key(ring[(i + 1) % ring.length]))).filter(big);
    for (const piece of pieces) for (const p of piece) corners.set(key(p), p);
    // … and every piece given the corners of the others that lie along its sides.
    const spots = [...corners.values()], points = [], place = new Map(), tris = [];
    const at = (p) => { const k = key(p); if (!place.has(k)) { place.set(k, points.length); points.push(p); } return place.get(k); };
    for (const piece of pieces) {
        const [x0, z0, x1, z1] = boxOf(piece), near = spots.filter(s => s[0] >= x0 - 1e-3 && s[0] <= x1 + 1e-3 && s[1] >= z0 - 1e-3 && s[1] <= z1 + 1e-3), ring = [];
        piece.forEach((p, i) => {
            const q = piece[(i + 1) % piece.length], dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz);
            ring.push(p);
            ring.push(...near.map(s => ({ s, along: ((s[0] - p[0]) * dx + (s[1] - p[1]) * dz) / len, off: Math.abs((s[0] - p[0]) * dz - (s[1] - p[1]) * dx) / len }))
                .filter(c => c.off < 3e-4 && c.along > 1e-4 && c.along < len - 1e-4).sort((c, d) => c.along - d.along).map(c => c.s));
        });
        // From its middle out to its corners: with points along its sides a piece has no other triangles without one gone flat.
        const middle = [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length], c = points.length;
        points.push(middle);
        ring.forEach((p, i) => tris.push(c, at(p), at(ring[(i + 1) % ring.length])));
    }
    return { points, tris };
}

// Where water meets what is not water: [[from, to], …] in plan, each with the water on its left. The sides of every
// zone are cut where the sides of the others cross them, and each part is asked what lies either side of it.
export function shoresOf(net) {
    const zones = [...net.zones.values()], shores = [], seen = new Set();
    if (!zones.some(z => z.kind === 'water')) return shores;
    const sides = zones.flatMap(z => z.outline.map((p, i) => [p, z.outline[(i + 1) % z.outline.length]]));
    const water = (x, z) => net.zoneAt(x, z)?.kind === 'water';
    for (const [a, b] of sides) {
        const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
        if (len < 1e-3) continue;
        const cuts = [0, len];
        for (const [c, d] of sides) {
            const ex = d[0] - c[0], ez = d[1] - c[1], cross = dx * ez - dz * ex;
            // Where the other side crosses this one, and where its ends lie on this one.
            if (Math.abs(cross) > 1e-9 * len) {
                const t = ((c[0] - a[0]) * ez - (c[1] - a[1]) * ex) / cross, u = ((c[0] - a[0]) * dz - (c[1] - a[1]) * dx) / cross;
                if (t > 0 && t < 1 && u >= 0 && u <= 1) cuts.push(t * len);
            }
            for (const p of [c, d]) {
                const along = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len, off = Math.abs((p[0] - a[0]) * dz - (p[1] - a[1]) * dx) / len;
                if (off < 1e-3 && along > 0 && along < len) cuts.push(along);
            }
        }
        cuts.sort((p, q) => p - q);
        const spot = (s) => [Math.round((a[0] + (dx * s) / len) * 1e4) / 1e4, Math.round((a[1] + (dz * s) / len) * 1e4) / 1e4];
        for (let i = 0; i + 1 < cuts.length; i++) {
            const s0 = cuts[i], s1 = cuts[i + 1], m = (s0 + s1) / 2, off = 0.004;
            if (s1 - s0 < 1e-3) continue;
            const x = a[0] + (dx * m) / len, z = a[1] + (dz * m) / len, left = water(x - (dz / len) * off, z + (dx / len) * off), right = water(x + (dz / len) * off, z - (dx / len) * off);
            if (left === right) continue;
            const from = spot(s0), to = spot(s1), name = [from, to].map(p => p.join()).sort().join(' ');
            if (seen.has(name)) continue;   // two zones with a side in common
            seen.add(name);
            shores.push(left ? [from, to] : [to, from]);
        }
    }
    return shores;
}

// The trees of the parks: [{ pos: [x, y, z], height, radius, zone, seed, turn }] — where each stands, how tall it is,
// how wide its crown, a number of its own (0…65535: which tree of several to put there) and which way it is
// turned (degrees about the upright). The same every time: a tree belongs to its place on the ground, so a park drawn again over
// the same ground has the same trees. None stands on a street, in a building, in water or on ground kept
// clear, nor in a zone painted over the park or at the edge of one.
export function treesOf(net) {
    const trees = [];
    if (![...net.zones.values()].some(zone => zone.kind === 'park')) return trees;
    // Everything a tree keeps clear of, each with the box a tree would have to stand in to be too near it: most are
    // nowhere near, and a box says so at once.
    const grown = ([x0, z0, x1, z1], by) => [x0 - by, z0 - by, x1 + by, z1 + by], within = (box, x, z) => x >= box[0] && x <= box[2] && z >= box[1] && z <= box[3];
    const allStreets = [...net.segments.values()].map(seg => { const curve = net.curve(seg), reach = widthOf(seg) / 2 + EDGE + 2; return { curve, reach, box: grown(bz.bounds(curve), reach) }; });
    const allHouses = [...net.buildings.values()].map(b => ({ outline: b.outline, box: grown(boxOf(b.outline), EDGE) }));
    const allZones = [...net.zones.values()].map(zone => ({ zone, outline: zone.outline, box: grown(boxOf(zone.outline), EDGE) }));
    for (const zone of net.zones.values()) {
        if (zone.kind !== 'park') continue;
        const all = boxOf(zone.outline), [x0, z0, x1, z1] = all;
        const over = allZones.filter(other => other.zone.id > zone.id && boxesMeet(all, other.box));
        const streets = allStreets.filter(s => boxesMeet(all, s.box)), houses = allHouses.filter(b => boxesMeet(all, b.box));
        for (let j = Math.floor(z0 / TREE_EVERY); j <= Math.floor(z1 / TREE_EVERY); j++) for (let i = Math.floor(x0 / TREE_EVERY); i <= Math.floor(x1 / TREE_EVERY); i++) {
            const h = hash(i, j), part = (shift) => ((h >>> shift) & 255) / 255;
            if (part(0) < 0.3) continue;   // a clearing
            const x = (i + 0.12 + 0.76 * part(8)) * TREE_EVERY, z = (j + 0.12 + 0.76 * part(16)) * TREE_EVERY;
            if (!inside(zone.outline, x, z) || toEdge(zone.outline, x, z) < EDGE || net.zoneAt(x, z) !== zone) continue;
            if (streets.some(s => { if (!within(s.box, x, z)) return false; const near = bz.nearest(s.curve, [x, 0, z]); return near.dist < s.reach && Math.abs(bz.pointAt(s.curve, near.t)[1]) < 3; })) continue;
            if (houses.some(b => within(b.box, x, z) && (inside(b.outline, x, z) || toEdge(b.outline, x, z) < EDGE))) continue;
            if (over.some(other => within(other.box, x, z) && toEdge(other.outline, x, z) < EDGE)) continue;
            const size = part(24);
            const seed = hash(Math.round(x * 10), Math.round(z * 10));
            trees.push({ pos: [x, 0, z], height: 5.5 + 7 * size, radius: 1.8 + 2.4 * (0.35 * part(4) + 0.65 * size), zone: zone.id, seed: seed & 0xffff, turn: seed % 360, where: 'park', group: zone.id });
        }
    }
    return trees;
}

// A tree to stand for one until a real one is put there: a trunk that narrows as it goes up, and a crown of
// lumps of leaves — a big one in the middle, three or four about it and one on top — each a little lopsided, darker
// underneath and lighter where the sky is, no two trees alike (seed). As tall as height says, and no wider than radius.
const shade = (hex, k) => { const c = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return (c(hex >> 16 & 255) << 16) | (c(hex >> 8 & 255) << 8) | c(hex & 255); };
function chance(seed, k) {   // 0…1, the same for a tree and a number every time
    let h = Math.imul(seed + 1, 2654435761) ^ Math.imul(k + 7, 40503);
    h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
// A lump of leaves: a ball of three rings, wide rx, high ry about its middle, each ring turned half a side from the next.
function lump(mesh, [cx, cy, cz], rx, ry, sides, turn, color, seed, k0) {
    const rings = [[-0.62, 0.8], [0.06, 1], [0.66, 0.7]].map(([up, wide], level) => Array.from({ length: sides }, (_, i) => {
        const a = turn + ((i + level * 0.5) / sides) * Math.PI * 2, out = 0.84 + 0.3 * chance(seed, k0 + level * 16 + i);
        return [cx + Math.cos(a) * rx * wide * out, cy + ry * up * (0.9 + 0.2 * chance(seed, k0 + 60 + level * 16 + i)), cz + Math.sin(a) * rx * wide * out];
    }));
    const face = (k, up) => shade(color, (0.9 + 0.2 * chance(seed, k0 + 120 + k)) * (up > 0 ? 1.12 : up < 0 ? 0.74 : 0.95));
    const under = [cx, cy - ry, cz], over = [cx, cy + ry * (0.95 + 0.15 * chance(seed, k0 + 200)), cz];
    for (let i = 0; i < sides; i++) {
        const n = (i + 1) % sides, [a, b, c] = rings;
        mesh.tri(under, a[n], a[i], face(i, -1));   // each looking out of it
        mesh.tri(a[i], a[n], b[i], face(sides + i, 0)); mesh.tri(a[n], b[n], b[i], face(2 * sides + i, 0));
        mesh.tri(b[i], b[n], c[i], face(3 * sides + i, 0.5)); mesh.tri(b[n], c[n], c[i], face(4 * sides + i, 0.5));
        mesh.tri(c[i], c[n], over, face(5 * sides + i, 1));
    }
}
// The trunk of a tree alone, as what is walked round: for where a real tree is put on the point, and the plain one left out.
export function trunk(mesh, { pos, height, radius }) {
    mesh.solids.push(['drum', pos[0], pos[2], Math.max(0.14, radius * 0.07), pos[1], pos[1] + height * 0.45]);
}
export function tree(mesh, t) {
    const { pos, height: tall, radius, seed, turn: degrees } = t;
    const [x, foot, z] = pos, turn = degrees * Math.PI / 180, crown = tall * 0.68, wide = Math.max(0.14, radius * 0.07), up = foot + tall * 0.45;
    mesh.as(TAG.wood, () => {   // the trunk, five-sided, into the crown: a solid one walks round
        mesh.solids.push(['drum', x, z, wide, foot, up]);
        const ring = (y, r) => Array.from({ length: 5 }, (_, i) => { const a = turn + (i / 5) * Math.PI * 2; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; });
        const low = ring(foot, wide * 1.15), high = ring(up, wide * 0.6);
        low.forEach((p, i) => { const n = (i + 1) % 5; mesh.quad(p, low[n], high[n], high[i], COLOR.trunk); });
    });
    const leaves = (t.where && speciesOf(t) === 'sakura' ? COLOR.blossom : COLOR.leaves)[seed % (t.where && speciesOf(t) === 'sakura' ? COLOR.blossom : COLOR.leaves).length], about = 3 + (chance(seed, 1) < 0.5 ? 1 : 0);
    mesh.as(TAG.foliage, () => {
        lump(mesh, [x, foot + tall - crown * 0.5, z], radius * 0.68, crown * 0.36, 7, turn, leaves, seed, 0);
        for (let k = 0; k < about; k++) {
            const a = turn + ((k + 0.25 * chance(seed, 10 + k)) / about) * Math.PI * 2, out = radius * (0.38 + 0.08 * chance(seed, 20 + k)), r = radius * (0.48 + 0.1 * chance(seed, 30 + k));
            lump(mesh, [x + Math.cos(a) * out, foot + tall - crown * (0.62 - 0.14 * chance(seed, 40 + k)), z + Math.sin(a) * out], r, crown * (0.24 + 0.05 * chance(seed, 50 + k)), 6, a, shade(leaves, 0.92 + 0.16 * chance(seed, 60 + k)), seed, 300 + k * 250);
        }
        lump(mesh, [x + radius * 0.1 * (chance(seed, 70) - 0.5), foot + tall - crown * 0.22, z + radius * 0.1 * (chance(seed, 71) - 0.5)], radius * 0.46, crown * 0.22, 6, turn + 0.4, shade(leaves, 1.08), seed, 1500);
    });
}

// Builds the parks and the water into a mesh, and returns it with its trees (mesh.trees: see treesOf). The trees
// are built too, as plain as they are, unless trees is false: then they are only the points in mesh.trees.
export function buildLand(net, mesh = new Mesh(), { trees = true } = {}) {
    for (const zone of net.zones.values()) {
        if (zone.kind !== 'park' && zone.kind !== 'water') continue;
        const park = zone.kind === 'park', { points, tris } = shownOf(net, zone);
        if (tris.length) mesh.as(park ? TAG.grass : TAG.water, () => mesh.surface(points.map(p => [p[0], park ? GRASS : -depthOf(zone), p[1]]), tris, park ? COLOR.grass : COLOR.water));
    }
    // The walls of the basins look in over the water: the foot of each runs with the water on its right, as deep as that
    // water lies. Along the top of a deep one, set back from its edge, a railing.
    const rails = [];
    mesh.as(TAG.concrete, () => {
        for (const [p, q] of shoresOf(net)) {
            const dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
            const deep = depthOf(net.zoneAt(mx - (dz / len) * 0.05, mz + (dx / len) * 0.05));   // the water on its left
            mesh.quad([q[0], -deep, q[1]], [p[0], -deep, p[1]], [p[0], 0, p[1]], [q[0], 0, q[1]], COLOR.quay);
            if (deep >= RAILING.from) rails.push([p, q, dz / len, -dx / len]);
        }
    });
    for (const [p, q, ox, oz] of rails) {   // (ox, oz: out from the water, onto the land)
        const s = RAILING.set, a = [p[0] + ox * s, 0, p[1] + oz * s], b = [q[0] + ox * s, 0, q[1] + oz * s], len = Math.hypot(b[0] - a[0], b[2] - a[2]);
        const up = (pt, h) => [pt[0], h, pt[2]], posts = Math.max(1, Math.round(len / RAILING.posts));
        mesh.line([up(a, RAILING.high), up(b, RAILING.high)], 0.05, COLOR.rail);
        mesh.line([up(a, RAILING.high * 0.5), up(b, RAILING.high * 0.5)], 0.035, COLOR.rail);
        for (let i = 0; i < posts; i++) { const t = i / posts, at = [a[0] + (b[0] - a[0]) * t, 0, a[2] + (b[2] - a[2]) * t]; mesh.line([at, up(at, RAILING.high)], 0.05, COLOR.rail); }
    }
    mesh.trees = treesOf(net);
    for (const t of mesh.trees) (trees ? tree : trunk)(mesh, t);   // without them, still their trunks to walk round
    return mesh;
}
