// Geometry as plain arrays, so that what the editor shows is built by the
// same code that will one day be exported: positions (x, y, z), one colour
// per vertex (0xRRGGBB) and triangle indices. No three.js here.
//
// Every vertex also says what it is made of and how a texture lies on it:
//   uv   two numbers. On a card (a window pane, a sign) they run 0…1 across
//        it and up it, so that one picture — or one room of a room map —
//        fits it exactly. On a wall, on cast concrete and on a pitched roof they are metres along it and up it
//        (see lie): where its bricks, its tiles, the joints of its panels lie. 0, 0 on whatever has neither.
//   tag  the material (an index into MATERIALS) plus, after the point, the
//        card's own code in thousandths: twice a number that differs from
//        one card to the next (which room, which poster), plus one when its
//        light is on at night. 2.137 is glass, room 68, lit.
//   pane what a card says of itself besides, in one whole number (0 on whatever
//        is not a card): the storey it is on (bits 0–7, 0 at the street), what
//        is behind it (bits 8–10: USE — a home, an office, a shop, or nothing a
//        room would stand for) and, above those, 21 bits of a number of its own
//        that is as good as random and the same every time the building is
//        built. Whoever shades the glass can then choose the room, the curtain
//        and whether the light is on, floor by floor and pane by pane.
//        A sign says other things with the same bits: instead of what is behind
//        it, what kind of sign it is (SIGN — the band over a shop, the edge of
//        a canopy, a board standing out from the wall, a hoarding, the front
//        of a vending machine, a lantern, a sign standing on the pavement), and
//        its number is its tenant's: the same on everything one tenant put up,
//        so that a shop's signs can be given one colour, one name, one picture.
//   ad   of a sign, the advertisement it carries (see ads.js): its ad_index in
//        the library of pictures, which fits the card exactly — -1 for none,
//        on a sign that is only its colour and on whatever is not a sign.
//
// What is long and thin — a rail, a post, a pipe, a mullion, an aerial — is
// not faces at all but a curve: its points, how thick it is and its colour.
// A thousand rails are then a few thousand numbers, and whoever takes the
// geometry further can sweep a profile along them or draw them as they are.
//
// Where light comes from at night is a point: where it is, which way it
// shines (its normal) and which way is up for it, how wide and high the thing
// that shines is, its colour and what kind of light it is (LIGHTS). Every card
// whose light is on gives one of its own accord, in the middle of it and
// looking the way it does; a street lamp or a beacon is added by whoever
// builds it. A light can then be put at every point, of a kind to suit.
//
// Faces are flat: nearly all keep their own vertices, and the few that share
// them (the four sides of a window recess) are meant to be shaded flat too.
//
// Which way a face looks. Everything here is thought of in plan — x to the
// right, z up the page, the way an outline is drawn — and a face is given
// anticlockwise in that picture: a roof by its outline, a wall by its foot
// along the outline and then its head. Such a roof looks up and such a wall
// looks out. (In the world z runs toward the viewer, so the triangles are
// stored the other way round: anticlockwise seen from their front, which is
// what USD and three.js take a front to be.)

// Twice the signed area of a plan polygon [[x, z], …]; positive when it runs anticlockwise.
export function area2(poly) {
    let sum = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    return sum;
}

// A simple polygon without holes as triangles (ear clipping): indices into poly, three per triangle.
export function triangulate(poly) {
    const left = poly.map((_, i) => i);
    if (area2(poly) < 0) left.reverse();
    const turn = (a, b, c) => (poly[b][0] - poly[a][0]) * (poly[c][1] - poly[a][1]) - (poly[b][1] - poly[a][1]) * (poly[c][0] - poly[a][0]);
    const holds = (p, a, b, c) => {   // p inside or on triangle abc
        const d1 = turn(a, b, p), d2 = turn(b, c, p), d3 = turn(c, a, p);
        return d1 >= 0 && d2 >= 0 && d3 >= 0;
    };
    const tris = [];
    while (left.length > 3) {
        let ear = -1, flattest = 0;
        for (let i = 0; i < left.length; i++) {
            const a = left[(i + left.length - 1) % left.length], b = left[i], c = left[(i + 1) % left.length], t = turn(a, b, c);
            if (Math.abs(t) < Math.abs(turn(left[(flattest + left.length - 1) % left.length], left[flattest], left[(flattest + 1) % left.length]))) flattest = i;
            if (t <= 1e-9) continue;   // a reflex corner, or no corner at all
            if (left.some(j => j !== a && j !== b && j !== c && holds(j, a, b, c))) continue;
            ear = i;
            break;
        }
        if (ear < 0) { left.splice(flattest, 1); continue; }   // nothing to clip (a point on a line, a touching outline): drop the flattest and go on
        tris.push(left[(ear + left.length - 1) % left.length], left[ear], left[(ear + 1) % left.length]);
        left.splice(ear, 1);
    }
    if (left.length === 3) tris.push(...left);
    return tris;
}

export const MATERIALS = ['plain', 'wall', 'glass', 'shop', 'frame', 'sign', 'roof', 'equipment', 'metal', 'concrete', 'green',
    'asphalt', 'pavement', 'kerb', 'paint', 'ballast', 'steel', 'grass', 'water', 'wood', 'foliage', 'fabric', 'tactile', 'shutter', 'fittings', 'mirror', 'earth', 'grille', 'prop_display', 'prop_leaf'];
export const TAG = Object.fromEntries(MATERIALS.map((name, i) => [name, i]));
// What a wall or a roof is finished in — what it would be made of, were it made: said in the fraction of its tag
// (FINISH_STEP of it a finish), where a card says its seed. 0 is none said. The editor draws a wall's courses by it
// (shading.js), and the USD puts every finish of the walls and of the roofs in a prim of its own (wall_brick,
// roof_kawara…), to bind a material of its own to; the colour stays the face's own (displayColor).
//   plaster    render, painted                    panel_dark  dark panels, metal or glass
//   brick      brick in its courses               stone       slabs of stone
//   tile       facing tiles, long and low         boards      boards, lapped
//   panel      panels, upright                    siding      siding: long boards of fibre cement
//   corrugated corrugated sheet                   galvalume   metal in standing seams
//   cast       concrete as its formwork left it
//   kawara     the tiles of a pitched roof        sheet       a roof of sheet metal
//   membrane   a flat roof's waterproofing
// and the roofs that are none of those three (tools/roof-finishes.py; its own colours in its picture, where a
// finish has colours of its own: FINISH_COLOURS in surface.js — the red tiles in their white plaster):
//   akagawara  an island's red tiles, in white plaster    flattile   flat glazed tiles
//   shingle    thin sheets of fibre cement, in courses    tin        old corrugated iron, painted, rusting
//   slab       a flat roof of bare concrete, stained
export const FINISHES = ['', 'plaster', 'brick', 'tile', 'panel', 'panel_dark', 'stone', 'boards', 'siding', 'corrugated', 'galvalume', 'cast', 'kawara', 'sheet', 'membrane',
    'akagawara', 'flattile', 'shingle', 'tin', 'slab'];
export const FINISH = Object.fromEntries(FINISHES.map((name, i) => [name, i]).filter(([name]) => name));
export const FINISH_STEP = 1 / 64;
// And where the rain runs down a wall from a window over it — the wall under a window, down to the foot of its storey —
// how far under the sill each corner is, in the fraction of a finish's step (DRIP_STEP of it 1 + 30 for each metre,
// 0 where nothing runs down): said at the corners, it is said between them too, a metre to a metre. The editor draws
// the streaks by it (shading.js); a finish is read as the whole steps below it (finishOfTag).
export const DRIP_STEP = FINISH_STEP / 128;
export const dripOf = (metres) => 1 + 30 * Math.max(0, Math.min(3.2, metres));
const ROOF_FINISHES = new Set([FINISH.kawara, FINISH.sheet, FINISH.membrane, FINISH.akagawara, FINISH.flattile, FINISH.shingle, FINISH.tin, FINISH.slab]);   // what only a roof is finished in
export const finishOfTag = (tag) => Math.max(0, Math.floor((tag - Math.floor(tag + 0.0005)) / FINISH_STEP + 0.01));
// What is behind a pane: homes and offices keep different hours and have different rooms, a shop (or a bar, a
// restaurant, a showroom) is lit and furnished as one, and plain glass has no room behind it worth showing —
// a stair, a lift, a door, a storey of light on a roof.
export const USES = ['flat', 'office', 'shop', 'plain'];
export const USE = Object.fromEntries(USES.map((name, i) => [name, i]));
// What kind of sign a card of TAG.sign is — said where a pane says what is behind it. The last three are small
// things that glow and light nothing to speak of: they give no point to put a light on.
export const SIGNS = ['other', 'band', 'canopy', 'blade', 'board', 'machine', 'lantern', 'stand'];
export const SIGN = Object.fromEntries(SIGNS.map((name, i) => [name, i]));
// What a pane's number (see pane, above) says. (Of a sign, use is its kind and rand its tenant's.)
export const paneOf = (code) => ({ storey: code & 255, use: (code >>> 8) & 7, rand: (code >>> 11) / 2097152 });
// The kinds of light. The first six are places light comes from; the last three are small lamps that light nothing
// to speak of and only show: gallery — the lamps along the access galleries of housing, floor on floor — lamp:
// one over a door, under a canopy, round a helicopter's circle, along the hoarding of a building site, on a railway
// signal — and bulb: the coloured bulbs in rows round the signs of those who want to be seen. Last, a place light
// comes from again: lantern — the paper lanterns hung on wires over a lane, a point for each, to put a lantern on.
// And trim: the rows of small lights along the rim of a roof and up the corners of a tower, as a city has at night.
export const LIGHTS = ['window', 'shop', 'sign', 'street', 'beacon', 'signal', 'gallery', 'lamp', 'bulb', 'lantern', 'trim'];
export const LIGHT = Object.fromEntries(LIGHTS.map((name, i) => [name, i]));

// The colour of the lamp in a room, from the room's number: somewhere between a warm lamp and a cold one. (The
// editor's shader does the same sum, so what glows there has the colour of the point.)
const srgb = (v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
export const lampMix = (number) => (Math.imul(number, 2654435761) >>> 8) / 16777216;
export function lampColour(number) {
    const t = lampMix(number);
    return srgb(1 + (0.82 - 1) * t) << 16 | srgb(0.86 + (0.92 - 0.86) * t) << 8 | srgb(0.62 + (1 - 0.62) * t);
}

// Several meshes as one, in typed arrays: what a city needs, where a million vertices are few.
// props: the props of them all (see props.js), each with the id of its mesh's label.
// parts says which run of the index is whose: [{ from, to, …whatever labels[i] holds }] — and which of the
// curves (curves: [first, end], and the first of their points, curvePoint) and of the lights (lights: [first, end]).
export function join(meshes, labels = []) {
    let vertices = 0, indices = 0;
    for (const m of meshes) { vertices += m.color.length; indices += m.index.length; }
    const out = { position: new Float32Array(vertices * 3), color: new Uint32Array(vertices), uv: new Float32Array(vertices * 2),
        tag: new Float32Array(vertices), pane: new Uint32Array(vertices), ad: new Int16Array(vertices).fill(-1), index: new Uint32Array(indices), parts: [],
        curvePosition: new Float32Array(meshes.reduce((n, m) => n + m.curvePosition.length, 0)),
        curveCount: new Uint32Array(meshes.reduce((n, m) => n + m.curveCount.length, 0)) };
    out.curveWidth = new Float32Array(out.curveCount.length); out.curveColor = new Uint32Array(out.curveCount.length);
    out.folds = new Float32Array(meshes.reduce((n, m) => n + (m.folds?.length ?? 0), 0));
    const lights = meshes.reduce((n, m) => n + m.lightKind.length, 0);
    Object.assign(out, { lightPosition: new Float32Array(lights * 3), lightNormal: new Float32Array(lights * 3), lightUp: new Float32Array(lights * 3),
        lightSize: new Float32Array(lights * 2), lightColor: new Uint32Array(lights), lightKind: new Uint8Array(lights), lightCard: new Uint16Array(lights),
        lightPart: new Uint32Array(lights) });   // lightPart: which of parts a light belongs to
    let v = 0, i = 0, cp = 0, cc = 0, l = 0, f = 0;
    meshes.forEach((m, k) => {
        for (let j = 0; j < (m.folds?.length ?? 0); j += 4, f += 4) { out.folds[f] = m.folds[j] + v; out.folds[f + 1] = m.folds[j + 1]; out.folds[f + 2] = m.folds[j + 2]; out.folds[f + 3] = m.folds[j + 3]; }
        out.lightPosition.set(m.lightPosition, l * 3); out.lightNormal.set(m.lightNormal, l * 3); out.lightUp.set(m.lightUp, l * 3); out.lightSize.set(m.lightSize, l * 2);
        out.lightColor.set(m.lightColor, l); out.lightKind.set(m.lightKind, l); out.lightCard.set(m.lightCard, l);
        out.lightPart.fill(k, l, l + m.lightKind.length);
        out.curvePosition.set(m.curvePosition, cp); out.curveCount.set(m.curveCount, cc); out.curveWidth.set(m.curveWidth, cc); out.curveColor.set(m.curveColor, cc);
        out.position.set(m.position, v * 3); out.color.set(m.color, v); out.uv.set(m.uv, v * 2); out.tag.set(m.tag, v); out.pane.set(m.pane, v);
        if (m.ad?.length === m.color.length) out.ad.set(m.ad, v);
        for (let j = 0; j < m.index.length; j++) out.index[i + j] = m.index[j] + v;
        out.parts.push({ ...labels[k], from: i, to: i + m.index.length, curves: [cc, cc + m.curveCount.length], curvePoint: cp / 3, lights: [l, l + m.lightKind.length] });
        v += m.color.length; i += m.index.length; cp += m.curvePosition.length; cc += m.curveCount.length; l += m.lightKind.length;
    });
    out.props = meshes.flatMap((m, k) => (m.props ?? []).map(p => ({ ...p, id: labels[k]?.id ?? 0 })));   // each with whose it is
    out.shops = meshes.flatMap((m, k) => (m.shops ?? []).map(p => ({ ...p, id: labels[k]?.id ?? 0 })));
    return out;
}

// Where a face lies on what it is built of, for the faces that are built of something one can see (see FACED): by
// its corners a, b, c, how to get from a point of it to its metres along it and up it — u = x·LIE[0] + z·LIE[1],
// v = y·LIE[2] (up its slope, on a roof). Along is the same way on every face of one wall, whichever way round its
// corners go, so that the courses of one face go on in the next. A roof's or a wall's that lies flat (a flat roof,
// the top of a ridge's cap, of a parapet, the head of a box) is laid in plan: its metres east and south (LIE[3]); a
// roof's that stands upright (the edge of its tiles, its fascia, a ridge cap's sides) as a wall is. false for a face
// that is not such a one: a wall's that slopes, concrete that does not stand upright.
const FACED = new Set([TAG.wall, TAG.concrete, TAG.roof]), LIE = [0, 0, 0, 0];
function lie(mat, a, b, c) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, level = Math.hypot(nx, nz), length = Math.hypot(level, ny);
    if (!(length > 1e-12)) return false;
    const upright = level / length;
    if (mat !== TAG.concrete && upright <= 0.2) { LIE[0] = 1; LIE[1] = 0; LIE[2] = 0; LIE[3] = 1; return true; }
    if (mat !== TAG.roof && !(upright > 0.9)) return false;
    let ax = -nz / level, az = nx / level;
    if (ax < -1e-6 || (ax <= 1e-6 && az < 0)) { ax = -ax; az = -az; }
    LIE[0] = ax; LIE[1] = az; LIE[2] = 1 / upright; LIE[3] = 0;
    return true;
}

const GRILLE_WIDE = 1.6;   // the picture of a grille: so many times as wide as it is high

// Everything of a mesh moved up by dy metres (down, less than nought): its faces, curves, lights, the loose things
// by it, its shops' doors and what of it is solid. A building is built on the ground at 0, and lifted onto its site.
export function lift(mesh, dy) {
    if (!dy) return mesh;
    for (let i = 1; i < mesh.position.length; i += 3) mesh.position[i] += dy;
    for (let i = 1; i < mesh.curvePosition.length; i += 3) mesh.curvePosition[i] += dy;
    for (let i = 1; i < mesh.lightPosition.length; i += 3) mesh.lightPosition[i] += dy;
    for (const p of mesh.props) p.pos[1] += dy;
    for (const s of mesh.shops) s.at[1] += dy;
    for (const s of mesh.solids) {
        if (s[0] === 'box') { s[7] += dy; s[8] += dy; }
        else if (s[0] === 'drum') { s[4] += dy; s[5] += dy; }
        else { s[2] += dy; s[3] += dy; }   // mass, rim, plant: [kind, outline, y0, y1]
    }
    return mesh;
}

export class Mesh {
    position = []; color = []; index = []; uv = []; tag = []; pane = []; ad = [];
    mat = 0;   // the material of whatever is added next
    advert = -1;   // the advertisement on the signs added next (see ad, above): its ad_index, -1 for none
    // What the cards added next say of themselves (see pane, above): whose they are — a seed, and how many it has had — their storey and their use.
    seed = 0; cards = 0; storey = 0; use = 0;
    // What the walls and roofs added next are finished in (FINISH): finish when it is said, else what finishOf(color, mat) says, if anything.
    finish = 0; finishOf = null;
    tenant = 0;   // of the signs added next: their tenant's number (1…2097151), which they say in place of one of their own; 0 for nobody's
    curvePosition = []; curveCount = []; curveWidth = []; curveColor = [];   // curves: their points end to end, and per curve how many, how thick, what colour
    // Where a vertex goes when the building is seen from far off (the editor's, shading.js WALL_FAR): a window's reveal
    // and sill folded flat into the wall, its glass brought out to the face — so many small faces that are a pixel
    // or less there. Only those that move: [vertex, dx, dy, dz, …], metres (at most FOLD_REACH each way).
    folds = [];
    folding = null;   // of the vertices added next: p → how it moves, or null

    lightPosition = []; lightNormal = []; lightUp = []; lightSize = []; lightColor = []; lightKind = []; lightCard = [];   // lights: see above
    props = [];   // the loose things that stand by what was built: points to put real ones on (see props.js)
    // The doors of the shops and the vending machines (see buildings.js): { kind, trade, tenant, at: [x, y, z] where
    // one comes in, on the ground before it, out: [x, z] the way out of it, open: whether it is }.
    shops = [];
    // What of it is in the way of someone walking (see solids.js): every box, drum and thick upright line as it is
    // added — ['box', x, z, axis x, axis z, half long, half wide, y0, y1], ['drum', x, z, radius, y0, y1] — and
    // what a builder says is solid besides: ['mass', outline, y0, y1], ['rim', outline, y0, y1], ['plant', outline, y0, y1] (a mass on a roof).
    solids = [];
    // The homes in it that one can go into (Kuukan City, src/home.js): { outline: [[x, z]…], ground: metres to the ceiling of
    // the ground floor, doors: [{ p, dir, out — the wall it is in —, u0, u1: metres along it, top }], seed }.
    homes = [];

    // A point light comes from: which way it shines and which way is up for it (unit vectors), how wide and high
    // what shines is, its colour, its kind (LIGHT.…) and, of a card, the card's number.
    light(position, normal, up, width, height, color, kind, card = 0) {
        this.lightPosition.push(position[0], position[1], position[2]); this.lightNormal.push(normal[0], normal[1], normal[2]); this.lightUp.push(up[0], up[1], up[2]);
        this.lightSize.push(width, height); this.lightColor.push(color); this.lightKind.push(kind); this.lightCard.push(card);
    }

    // A curve through the points, so many metres thick.
    line(points, width, color) {
        if (width >= 0.06 && points.length >= 2) {   // a post, a trunk: it begins straight up
            const a = points[0], b = points[1], rise = Math.abs(b[1] - a[1]);
            if (rise >= 0.8 && Math.hypot(b[0] - a[0], b[2] - a[2]) < rise * 0.15) this.solids.push(['drum', a[0], a[2], Math.max(width / 2, 0.05), Math.min(a[1], b[1]), Math.max(a[1], b[1])]);
        }
        for (const p of points) this.curvePosition.push(p[0], p[1], p[2]);
        this.curveCount.push(points.length); this.curveWidth.push(width); this.curveColor.push(color);
    }

    vertex(p, color, u = 0, v = 0, seed = 0, pane = 0, drip = 0) {
        // A finish said is taken where it fits — a roof's on a roof, a wall's on a wall —, else what finishOf says.
        const said = this.finish && ROOF_FINISHES.has(this.finish) === (this.mat === TAG.roof) ? this.finish : 0;
        const finish = seed === 0 && (this.mat === TAG.wall || this.mat === TAG.roof) ? said || (this.finishOf ? this.finishOf(color, this.mat) : 0) : 0;
        const fold = this.folding?.(p);
        if (fold) this.folds.push(this.color.length, fold[0], fold[1], fold[2]);
        this.position.push(p[0], p[1], p[2]); this.color.push(color); this.uv.push(u, v); this.tag.push(this.mat + seed + finish * FINISH_STEP + drip * DRIP_STEP); this.pane.push(pane); this.ad.push(this.advert);
        return this.color.length - 1;
    }

    // Runs fn with another material, then goes back to the one before.
    as(mat, fn) { const was = this.mat; this.mat = mat; try { return fn(); } finally { this.mat = was; } }
    // …and with its vertices folded so far off (see folds): fold, p → [dx, dy, dz] or null.
    folded(fold, fn) { const was = this.folding; this.folding = fold; try { return fn(); } finally { this.folding = was; } }

    // A corner of a face that says where it lies on what it is built of (see lie).
    laid(p, color) { return LIE[3] ? this.vertex(p, color, p[0], p[2]) : this.vertex(p, color, p[0] * LIE[0] + p[2] * LIE[1], p[1] * LIE[2]); }

    tri(a, b, c, color) {
        const i = this.color.length;
        if (FACED.has(this.mat) && lie(this.mat, a, b, c)) { this.laid(a, color); this.laid(b, color); this.laid(c, color); }
        else { this.vertex(a, color); this.vertex(b, color); this.vertex(c, color); }
        this.index.push(i, i + 2, i + 1);
    }

    // Four corners in order round the face; uv, when given, as eight numbers in the same order; drips, with uv, the
    // rain's at each corner (dripOf, see DRIP_STEP).
    quad(a, b, c, d, color, uv = null, drips = null) {
        const i = this.color.length;
        if (uv) { const k = drips ?? [0, 0, 0, 0]; this.vertex(a, color, uv[0], uv[1], 0, 0, k[0]); this.vertex(b, color, uv[2], uv[3], 0, 0, k[1]); this.vertex(c, color, uv[4], uv[5], 0, 0, k[2]); this.vertex(d, color, uv[6], uv[7], 0, 0, k[3]); }
        else if (FACED.has(this.mat) && (lie(this.mat, a, b, c) || lie(this.mat, a, c, d))) { this.laid(a, color); this.laid(b, color); this.laid(c, color); this.laid(d, color); }
        else { this.vertex(a, color); this.vertex(b, color); this.vertex(c, color); this.vertex(d, color); }
        this.index.push(i, i + 2, i + 1, i, i + 3, i + 2);
    }

    // A card: a face a whole picture fits — a to b along its foot, d above a. seed is its code (see above), as a number in 0…1.
    // Seen from its front b is on the left, so that is where u is 0: the picture reads the right way round.
    // st: where on its picture it lies, when it is a part of one — [u at a, u at b, v at its foot, v at its head] (a shop's
    // glass and its door share the one picture of the shop behind them); the whole picture when null.
    card(a, b, c, d, color, seed = 0, st = null) {
        let h = (this.seed ^ Math.imul(++this.cards, 0x9E3779B1)) >>> 0;   // the next of its owner's own numbers, well stirred
        h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B); h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35); h ^= h >>> 16;
        const pane = (((this.tenant || h >>> 11) << 11) | (this.use & 7) << 8 | Math.min(255, Math.max(0, this.storey))) >>> 0;
        const [ua, ub, v0, v1] = st ?? [1, 0, 0, 1];
        const i = this.vertex(a, color, ua, v0, seed, pane); this.vertex(b, color, ub, v0, seed, pane); this.vertex(c, color, ub, v1, seed, pane); this.vertex(d, color, ua, v1, seed, pane);
        this.index.push(i, i + 2, i + 1, i, i + 3, i + 2);
        const code = Math.round(seed * 1000);
        if (!(code & 1)) return;
        // Its light is on: a point in the middle of it, looking the way the card does.
        const along = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], upward = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
        const width = Math.hypot(...along), height = Math.hypot(...upward);
        const n = [along[1] * upward[2] - along[2] * upward[1], along[2] * upward[0] - along[0] * upward[2], along[0] * upward[1] - along[1] * upward[0]], len = Math.hypot(...n);
        if (len < 1e-9) return;
        const sign = this.mat === TAG.sign;
        if (sign && this.use >= SIGN.machine) return;   // a small thing that glows: no place to put a light
        this.light([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2], n.map(v => v / len), upward.map(v => v / height), width, height,
            sign ? color : lampColour(code >> 1), sign ? LIGHT.sign : this.mat === TAG.shop ? LIGHT.shop : LIGHT.window, code >> 1);
    }

    // The four sides of an opening, from its edge (outer) to its back (inner), corner for corner: eight vertices between them.
    reveal(outer, inner, color, fold = false) {   // fold: far off, its inner corners out on the outer ones (see folds)
        const i = this.color.length;
        for (const p of outer) this.vertex(p, color);
        inner.forEach((p, k) => this.folded(fold ? () => [outer[k][0] - p[0], outer[k][1] - p[1], outer[k][2] - p[2]] : null, () => this.vertex(p, color)));
        for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; this.index.push(i + k, i + 4 + n, i + n, i + k, i + 4 + k, i + 4 + n); }
    }

    // The band between two lines of as many points each. Its front is the side from which, looking along
    // the lines, the first is on the left in the world (on the right in plan).
    strip(left, right, color) {
        for (let i = 0; i + 1 < left.length; i++) this.quad(left[i], left[i + 1], right[i + 1], right[i], color);
    }

    // Triangles from a centre out to a closed ring.
    fan(centre, ring, color) {
        const c = this.vertex(centre, color), first = this.color.length;
        for (const p of ring) this.vertex(p, color);
        for (let i = 0; i < ring.length; i++) this.index.push(c, first + (i + 1) % ring.length, first + i);
    }

    // A flat (or nearly flat) polygon of [x, y, z] points, triangulated in plan. It looks up, whichever way its
    // points run — or down, as the underside of something.
    polygon(points, color, down = false) {
        const first = this.color.length, tris = triangulate(points.map(p => [p[0], p[2]])), plan = this.mat === TAG.roof;   // (a roof's: laid in plan, as lie has a flat one)
        for (const p of points) if (plan) this.vertex(p, color, p[0], p[2]); else this.vertex(p, color);
        for (let i = 0; i < tris.length; i += 3) this.index.push(first + tris[i], first + tris[i + (down ? 1 : 2)], first + tris[i + (down ? 2 : 1)]);
    }

    // A surface that shares its points: [x, y, z] each, and triangles as indices into them, anticlockwise in
    // plan (it looks up). Its uv are metres east and south, so that paving or asphalt lies the same way everywhere.
    surface(points, tris, color) {
        const first = this.color.length;
        for (const p of points) this.vertex(p, color, p[0], p[2]);
        for (let i = 0; i < tris.length; i += 3) this.index.push(first + tris[i], first + tris[i + 2], first + tris[i + 1]);
    }

    // An upright box: centre [x, z] in plan, axis the unit direction of its long side.
    box(centre, axis, halfLong, halfWide, y0, y1, color, top = color) {
        this.solids.push(['box', centre[0], centre[1], axis[0], axis[1], halfLong, halfWide, y0, y1]);
        this.bevelled(centre, axis, halfLong, halfWide, y0, y1, color, top);
    }

    // The faces of a box (no bottom: it stands on something), its edges bevelled (Kuukan City, Mikko 29.11.2026:
    // "lisätään beveleitä perus elementteihin"): its four upright edges cut back, so that across it is eight-sided, and
    // a band round its top cut back again — flat faces, catching the light along its edges. A fortieth of a metre at the
    // most, an eighth of its thinnest side; what is too thin for it is drawn square, as it was.
    bevelled(centre, axis, halfLong, halfWide, y0, y1, color, top = color, cut = null) {
        const b = cut ?? Math.min(0.035, Math.min(2 * halfLong, 2 * halfWide, y1 - y0) / 6);
        const u = axis, v = [-axis[1], axis[0]], at = (a, s, y) => [centre[0] + u[0] * a + v[0] * s, y, centre[1] + u[1] * a + v[1] * s];
        if (b < 0.004) {
            const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, s]) => at(a * halfLong, s * halfWide, 0));
            corners.forEach((p, i) => { const q = corners[(i + 1) % 4]; this.quad([p[0], y0, p[2]], [q[0], y0, q[2]], [q[0], y1, q[2]], [p[0], y1, p[2]], color); });
            this.quad(...corners.map(p => [p[0], y1, p[2]]), top);
            return;
        }
        const ring = (L, W, c, y) => [[-L + c, -W], [L - c, -W], [L, -W + c], [L, W - c], [L - c, W], [-L + c, W], [-L, W - c], [-L, -W + c]].map(([a, s]) => at(a, s, y));
        const foot = ring(halfLong, halfWide, b, y0), shoulder = ring(halfLong, halfWide, b, y1 - b), crown = ring(halfLong - b, halfWide - b, b * 0.6, y1);
        for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; this.quad(foot[i], foot[j], shoulder[j], shoulder[i], color); this.quad(shoulder[i], shoulder[j], crown[j], crown[i], top); }
        this.fan([centre[0], y1, centre[1]], crown, top);
    }

    // The outdoor unit of an air conditioner: a box as box() makes one, whose two long sides are its grilles (TAG.grille)
    // — faces a picture of one fits: the fan behind its guard and the louvres beside it, once across the side, and as
    // many times up it as the unit is fans high (a tall one has a fan above a fan). Its ends and its top are of
    // whatever is being built with. solid: whether it is walked into and stood on — one of the many hung on a wall is not.
    unit(centre, axis, halfLong, halfWide, y0, y1, color, solid = true) {
        if (solid) this.solids.push(['box', centre[0], centre[1], axis[0], axis[1], halfLong, halfWide, y0, y1]);
        const ax = [axis[0] * halfLong, axis[1] * halfLong], side = [-axis[1] * halfWide, axis[0] * halfWide];
        const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, s]) => [centre[0] + ax[0] * a + side[0] * s, centre[1] + ax[1] * a + side[1] * s]);
        const fans = Math.max(1, Math.round((y1 - y0) / ((halfLong * 2) / GRILLE_WIDE)));
        corners.forEach((p, i) => {
            const q = corners[(i + 1) % 4], face = [[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]];
            if (i % 2 === 0) this.as(TAG.grille, () => this.quad(...face, color, [1, 0, 0, 0, 0, fans, 1, fans]));
            else this.quad(...face, color);
        });
        this.quad(...corners.map(p => [p[0], y1, p[1]]), color);
    }

    // An upright cylinder of so many sides.
    drum(centre, radius, y0, y1, color, sides = 10) {
        this.solids.push(['drum', centre[0], centre[1], radius, y0, y1]);
        const ring = Array.from({ length: sides }, (_, i) => { const a = (i / sides) * Math.PI * 2; return [centre[0] + Math.cos(a) * radius, centre[1] + Math.sin(a) * radius]; });
        ring.forEach((p, i) => { const q = ring[(i + 1) % sides]; this.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], color); });
        this.fan([centre[0], y1, centre[1]], ring.map(p => [p[0], y1, p[1]]), color);
    }
}
