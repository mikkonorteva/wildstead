// Props: the loose things of a city — a bicycle against a rail, a scooter at the kerb, a plant in a pot by a door,
// crates, a drum and a gas bottle or two behind a kitchen, a barrier where the road is up, the grey box of the
// electricity at the kerb, drink machines and their bins, the bags put out under a net, a post box, a planter, a
// kitchen, a bin, a cone, a parked car — and what a shop puts out before its glass (buildings.js): a table and its
// chairs (under a parasol now and then), a stand of fruit, flowers or books, a rail of clothes, a board on its feet.
//
// None of them is built. Each is a point to put a real one on: what it is, where it stands, which way it is turned,
// how large it is (the box a model is to be scaled to: so long, so wide, so tall) and a number of its own, by
// which to choose among several models. Whoever lays out a street, a yard or the foot of a building says where they
// are (the `props` of the mesh it builds: see furniture.js, yards.js, buildings.js), and how many of them there are the
// document says (the settings props and parkedCars).
//
// Until real ones are put there, standIns() makes plain ones out of the same points — a mesh of its own, which the
// editor shows and the export writes only when asked. Some are made two ways: plain (DETAIL.plain), as the editor
// shows them some way off, and in full (DETAIL.full) — every can behind the glass of a drink machine, every spoke of
// a wheel — as the export writes them and the editor shows them close by.

import { Mesh, TAG } from './mesh.js';
import { buildPlant, buildBin, buildCabinet, buildRecycle } from './street-props.js';
import { buildOutdoor } from './outdoor-props.js';
import { buildVending } from './vending.js';
import { buildScooter } from './scooter.js';
import { CAR_MODELS, carModel, buildCar } from './cars.js';

export const PROPS = ['bicycle', 'plant', 'crates', 'bin', 'cone', 'car', 'table', 'stall', 'rack', 'board', 'scooter', 'drum', 'gas', 'barrier', 'cabinet', 'vending', 'recycle', 'garbage', 'postbox', 'planter'];
export const PROP = Object.fromEntries(PROPS.map((name, i) => [name, i]));
export const DETAIL = { plain: 1, full: 2 };
// How high what a prop stands on lies: the pavement of a street, the ground of a yard, the asphalt of a road.
export const STANDS = { pavement: 0.15, yard: 0.035, road: 0.02 };

// A number in 0…1 from a prop's own number and which of its choices is asked: the same every time.
const part = (seed, k) => { let h = Math.imul((seed | 0) + 1 + k * 7919, 0x9E3779B1); h = Math.imul(h ^ (h >>> 15), 0x85EBCA6B); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
// The cars there are, three kinds of them, [long, wide, tall]: a plain taxi, a sports car, a minivan. Which one a
// car is, is said by its own number (carKind) — half of them taxis, a fifth sports cars —, so that whoever puts a
// real car there puts the same one, and whoever drives it (drive.js) drives that one.
export const CAR_KINDS = CAR_MODELS.map(model => model.id);
const COLOR = { tyre: 0x1d1e20, glass: 0x222a31, frames: [0x2a2c30, 0xb9bcbf, 0x7a2a2a, 0x2f4f7a, 0x3d6b4a, 0xd9d6cc], basket: 0x8b9094,
    pots: [0xb5694a, 0xb5694a, 0x8f8f8c, 0xd9d6cc, 0x3f5873, 0x4a4a48], leaves: [0x3f6a35, 0x4a7540, 0x375e30, 0x5a7d3a],
    crates: [0xd9a514, 0xd9a514, 0x2c5fa8, 0xb8322a, 0x7a7d80], bins: [0x5f6f7a, 0x3d6b4a, 0x4a4f54, 0x2c5fa8], cone: 0xe8601c, base: 0x2a2c30,
    tops: [0xf2efe6, 0x2b2b30, 0x8a5a3a, 0xd9d6cc], chairs: [0x2b2b30, 0x8a5a3a, 0x3d6b4a, 0xb8322a, 0xe8e4da], shades: [0xf2efe6, 0xb8322a, 0x2c5fa8, 0x3d6b4a, 0xe8b33a],
    produce: [0xd8352a, 0xf0a020, 0x7cb342, 0xffd54f, 0xe85a8a, 0x9c5fd0, 0xf6f2e8, 0x4a8cdb], wood: 0x9a6b44, rail: 0xb9bcbf,
    clothes: [0x2b2b30, 0xf2efe6, 0x4c6fae, 0xb8322a, 0xd9a514, 0x6b8e5a, 0xd88aa8, 0x8a8f96], board: [0x1f2a24, 0x2b2b30, 0x3a2a20],
    scooters: [0xd8352a, 0xf2efe6, 0x2c5fa8, 0x3d6b4a, 0x2b2b30, 0xe8b33a, 0x9fb7c9], drums: [0xb8322a, 0x2c5fa8, 0x7a4a2a, 0x3d6b4a], gas: [0xb9bcbf, 0xd9d6cc], stripe: [0xd8352a, 0xf2efe6],
    cabinet: [0x9aa39a, 0x8c9590, 0xa8aca4, 0x7f8f86], sticker: [0xf2efe6, 0xe8b33a], vending: [0xd8352a, 0x2c5fa8, 0xf2efe6, 0x3d6b4a, 0x2b2b30, 0xe8601c],
    goods: [0xd8352a, 0x2c5fa8, 0xf0a020, 0x7cb342, 0xf6f2e8, 0x4a8cdb, 0x9c5fd0, 0x2b2b30], recycle: [0x2c5fa8, 0x3d6b4a, 0xe8b33a], bags: [0xe9e9e3, 0xd6dccb, 0xc9d3d8, 0x9fb3a0],
    net: 0x2f7d4a, post: 0xc8322a, planter: [0x8a5a3a, 0x6b6e70, 0xd9d6cc, 0x3f4a52] };

// What goes up when it is knocked hard enough or caught in a blast: a gas bottle, and a red drum (the others hold water).
export const explosive = (p) => p.kind === PROP.gas || (p.kind === PROP.drum && Math.floor(part(p.seed, 3) * COLOR.drums.length) === 0);

// Which of the cars the one with a number is: 'taxi', 'sports' or 'minivan'.
export const carKind = (seed) => carModel(seed).id;

// How large a prop of a kind is, by its own number: [long, wide, tall] in metres.
export function sizeOf(kind, seed) {
    const p = part(seed, 1), q = part(seed, 2);
    if (kind === PROP.bicycle) return [1.7 + 0.1 * p, 0.58, 1.02 + 0.08 * q];
    if (kind === PROP.plant) { const d = 0.28 + 0.3 * p; return [d, d, 0.45 + 0.9 * q]; }
    if (kind === PROP.crates) return [0.52, 0.36, 0.31 * (2 + Math.floor(p * 3))];
    if (kind === PROP.bin) return [0.58, 0.48, 0.98];
    if (kind === PROP.cone) return [0.36, 0.36, 0.7];
    if (kind === PROP.table) return part(seed, 5) < 0.45 ? [1.3, 0.7, 2.3] : [1.3, 0.7, 0.86];   // with a parasol over it, or not
    if (kind === PROP.stall) return [1.4, 0.7, 0.95];
    if (kind === PROP.rack) return [1.2, 0.5, 1.55];
    if (kind === PROP.board) return [0.6, 0.45, 0.95];
    if (kind === PROP.scooter) return [1.7 + 0.1 * p, 0.64, 1.08 + 0.06 * q];
    if (kind === PROP.drum) return [0.6, 0.6, 0.9];
    if (kind === PROP.gas) return [0.38, 0.38, 1.12];
    if (kind === PROP.barrier) return [1.6, 0.45, 0.95];
    if (kind === PROP.cabinet) return [0.9 + 0.4 * p, 0.5, 1.2 + 0.4 * q];
    if (kind === PROP.vending) return [1.0, 0.75, 1.83];
    if (kind === PROP.recycle) return [0.9, 0.36, 0.86];
    if (kind === PROP.garbage) return [1.2 + 0.6 * p, 0.8, 0.55 + 0.25 * q];
    if (kind === PROP.postbox) return [0.48, 0.42, 1.32];
    if (kind === PROP.planter) return [1.2 + 0.8 * p, 0.42, 0.45 + 0.6 * q];
    return [...carModel(seed).size];
}

// A prop: its kind (PROP.…), where it stands ([x, y, z], the middle of its foot), the way its length runs ([x, z] —
// a car's nose, a bicycle's front wheel) and its own number (any whole number: its last sixteen bits are kept).
export function prop(kind, pos, dir, seed) {
    const own = (seed >>> 0) & 0xffff, len = Math.hypot(dir[0], dir[1]) || 1;
    return { kind, pos: [pos[0], pos[1], pos[2]], dir: [dir[0] / len, dir[1] / len], size: sizeOf(kind, own), seed: own };
}

// Plain things to stand for the props until real ones are put there: into a mesh of their own.
export function standIns(props, mesh = new Mesh(), detail = DETAIL.plain) {
    const full = detail >= DETAIL.full;
    for (const { kind, pos, dir, size: [long, wide, tall], seed } of props) {
        const side = [-dir[1], dir[0]], pick = (list, k) => list[Math.floor(part(seed, k) * list.length)];
        const at = (e, w, h) => [pos[0] + dir[0] * e + side[0] * w, pos[1] + h, pos[2] + dir[1] * e + side[1] * w], flat = (e, w) => [pos[0] + dir[0] * e + side[0] * w, pos[2] + dir[1] * e + side[1] * w];
        const box = (tag, e, w, halfLong, halfWide, h0, h1, color, top = color) => mesh.as(tag, () => mesh.box(flat(e, w), dir, halfLong, halfWide, pos[1] + h0, pos[1] + h1, color, top));
        const ring = (radius, h, sides, turn = 0) => Array.from({ length: sides }, (_, i) => { const a = turn + (i / sides) * Math.PI * 2; return at(Math.cos(a) * radius, Math.sin(a) * radius, h); });
        if (kind === PROP.bicycle && full) {   // a town bicycle: spoked wheels, mudguards, a step-through frame, a chain wheel and pedals, a carrier behind and a wire basket before
            const hub = long / 2 - 0.34, frame = pick(COLOR.frames, 3), R = 0.33, steel = COLOR.rail, wheel = (e) => Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return at(e + Math.cos(a) * R, 0, 0.34 + Math.sin(a) * R); });
            for (const e of [-hub, hub]) {
                mesh.line(wheel(e), 0.045, COLOR.tyre);                                                          // the tyre
                mesh.line(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return at(e + Math.cos(a) * (R - 0.03), 0, 0.34 + Math.sin(a) * (R - 0.03)); }), 0.015, steel);   // the rim
                for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, s = (k % 2 ? 1 : -1) * 0.025; mesh.line([at(e, s, 0.34), at(e + Math.cos(a) * (R - 0.035), 0, 0.34 + Math.sin(a) * (R - 0.035))], 0.004, steel); }   // the spokes, from either side of the hub
                mesh.as(TAG.metal, () => mesh.drum(flat(e, 0), 0.03, pos[1] + 0.31, pos[1] + 0.37, steel, 8));
                mesh.line(Array.from({ length: 9 }, (_, i) => { const a = (e < 0 ? 0.25 : 0.1) * Math.PI + (i / 8) * 0.65 * Math.PI; return at(e + Math.cos(a) * (R + 0.04), 0, 0.34 + Math.sin(a) * (R + 0.04)); }), 0.06, frame);   // the mudguard
            }
            const crank = at(-0.02, 0, 0.3);
            mesh.line([at(-hub, 0, 0.34), crank, at(hub - 0.12, 0, 0.62), at(hub - 0.16, 0, 0.84)], 0.04, frame);     // the step-through tube, low and curved
            mesh.line([crank, at(-0.22, 0, 0.84)], 0.035, frame);                                                       // the seat tube
            mesh.line([at(-hub, 0, 0.34), at(-0.2, 0, 0.78)], 0.025, frame);                                             // the stays
            mesh.line([at(hub, 0, 0.34), at(hub - 0.16, 0, 0.84)], 0.03, frame);                                         // the fork
            mesh.line([at(-0.22, 0, 0.84), at(-0.24, 0, 0.92)], 0.025, steel);                                            // the seat post…
            mesh.as(TAG.plain, () => mesh.box(flat(-0.25, 0), dir, 0.13, 0.08, pos[1] + 0.92, pos[1] + 0.97, COLOR.tyre));   // …and the saddle
            mesh.as(TAG.metal, () => mesh.drum(flat(-0.02, 0.04), 0.09, pos[1] + 0.29, pos[1] + 0.31, steel, 12));         // the chain wheel
            mesh.line([at(-0.02, 0.05, 0.3 + 0.09), at(-hub, 0.05, 0.34 + 0.035), at(-0.02, 0.05, 0.3 - 0.09)], 0.008, 0x3a3a3c);   // the chain
            for (const s of [-1, 1]) { const p = at(-0.02 + s * 0.12, s * 0.12, 0.3 - s * 0.1); mesh.line([at(-0.02, s * 0.05, 0.3), p], 0.02, steel); mesh.as(TAG.plain, () => mesh.box([p[0], p[2]], dir, 0.05, 0.04, p[1] - 0.012, p[1] + 0.012, COLOR.tyre)); }   // the cranks and pedals
            mesh.line([at(hub - 0.16, 0, 0.84), at(hub - 0.2, 0, tall - 0.04)], 0.03, steel);                                  // the stem
            mesh.line([at(hub - 0.3, -wide / 2, tall + 0.02), at(hub - 0.2, -wide / 2 + 0.12, tall), at(hub - 0.2, wide / 2 - 0.12, tall), at(hub - 0.3, wide / 2, tall + 0.02)], 0.025, steel);   // the bars, swept back
            for (const s of [-1, 1]) mesh.line([at(hub - 0.3, s * wide / 2, tall + 0.02), at(hub - 0.36, s * (wide / 2 + 0.01), tall + 0.03)], 0.035, COLOR.tyre);   // the grips
            mesh.line([at(-hub - 0.02, -0.09, 0.78), at(-0.2, -0.09, 0.8)], 0.012, steel); mesh.line([at(-hub - 0.02, 0.09, 0.78), at(-0.2, 0.09, 0.8)], 0.012, steel);   // the carrier
            mesh.as(TAG.metal, () => mesh.box(flat(-hub + 0.08, 0), dir, 0.18, 0.1, pos[1] + 0.78, pos[1] + 0.8, steel));
            mesh.line([at(-0.05, 0.04, 0.3), at(-0.12, 0.2, 0.02)], 0.015, steel);                                         // the stand, down
            if (part(seed, 4) < 0.7) {   // a basket of wire before the bars
                const b0 = 0.72, b1 = 0.95, e0 = hub - 0.02, ll = 0.17, ww = 0.17;
                mesh.as(TAG.metal, () => mesh.box(flat(e0, 0), dir, ll, ww, pos[1] + b0, pos[1] + b0 + 0.012, COLOR.basket));
                const rim = [at(e0 - ll, -ww, b1), at(e0 + ll, -ww, b1), at(e0 + ll, ww, b1), at(e0 - ll, ww, b1), at(e0 - ll, -ww, b1)];
                mesh.line(rim, 0.01, COLOR.basket);
                for (let k = 0; k <= 6; k++) { const t = k / 6; for (const s of [-1, 1]) mesh.line([at(e0 - ll + 2 * ll * t, s * ww, b0), at(e0 - ll + 2 * ll * t, s * ww, b1)], 0.005, COLOR.basket); }
                for (let k = 0; k <= 4; k++) { const t = k / 4; for (const s of [-1, 1]) mesh.line([at(e0 + s * ll, -ww + 2 * ww * t, b0), at(e0 + s * ll, -ww + 2 * ww * t, b1)], 0.005, COLOR.basket); }
            }
        } else if (kind === PROP.bicycle) {
            const hub = long / 2 - 0.34, frame = pick(COLOR.frames, 3);
            for (const e of [-hub, hub]) mesh.line(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return at(e + Math.cos(a) * 0.33, 0, 0.34 + Math.sin(a) * 0.33); }), 0.04, COLOR.tyre);
            mesh.line([at(-hub, 0, 0.34), at(-0.02, 0, 0.3), at(hub - 0.16, 0, 0.84), at(hub, 0, 0.34)], 0.035, frame);
            mesh.line([at(-0.02, 0, 0.3), at(-0.24, 0, 0.88)], 0.035, frame);
            mesh.line([at(-0.36, 0, 0.9), at(-0.1, 0, 0.9)], 0.09, COLOR.tyre);                                   // the saddle
            mesh.line([at(hub - 0.16, 0, 0.84), at(hub - 0.2, 0, tall)], 0.03, frame);
            mesh.line([at(hub - 0.2, -wide / 2, tall), at(hub - 0.2, wide / 2, tall)], 0.03, COLOR.tyre);          // the handlebar
            if (part(seed, 4) < 0.55) box(TAG.metal, hub + 0.02, 0, 0.15, 0.17, 0.72, 0.94, COLOR.basket);         // and a basket before it
        } else if (kind === PROP.plant) {
            buildPlant({ mesh, at, box, long, wide, tall, color: pick(COLOR.pots, 4), full, random: k => part(seed, k) });
        } else if (kind === PROP.crates) {
            buildOutdoor('crates', { mesh, at, box, long, wide, tall, full, pick, random: k => part(seed, k), palette: COLOR });
        } else if (kind === PROP.bin) {
            buildBin({ mesh, at, box, long, wide, tall, color: pick(COLOR.bins, 3), full });
        } else if (kind === PROP.table) {
            buildOutdoor('table', { mesh, at, box, long, wide, tall, full, pick, random: k => part(seed, k), palette: COLOR });
        } else if (kind === PROP.stall) {
            buildOutdoor('stall', { mesh, at, box, long, wide, tall, full, pick, random: k => part(seed, k), palette: COLOR });
        } else if (kind === PROP.rack) {
            buildOutdoor('rack', { mesh, at, box, long, wide, tall, full, pick, random: k => part(seed, k), palette: COLOR });
        } else if (kind === PROP.board) {
            buildOutdoor('board', { mesh, at, box, long, wide, tall, full, pick, random: k => part(seed, k), palette: COLOR });
        } else if (kind === PROP.scooter) {
            buildScooter(mesh, { pos, dir, size: [long, wide, tall], seed }, pick(COLOR.scooters, 3));
        } else if (kind === PROP.drum) {
            buildOutdoor('drum', { mesh, at, box, long, wide, tall, full, pick, random: k => part(seed, k), palette: COLOR });
        } else if (kind === PROP.gas) {
            buildOutdoor('gas', { mesh, at, box, long, wide, tall, full, pick, random: k => part(seed, k), palette: COLOR });
        } else if (kind === PROP.barrier) {
            buildOutdoor('barrier', { mesh, at, box, long, wide, tall, full, pick, random: k => part(seed, k), palette: COLOR });
        } else if (kind === PROP.cabinet) {
            buildCabinet({ mesh, at, box, long, wide, tall, color: pick(COLOR.cabinet, 3), full });
        } else if (kind === PROP.vending) {
            buildVending({ mesh, at, box, long, wide, tall, color: pick(COLOR.vending, 3), full });
        } else if (kind === PROP.recycle) {
            buildRecycle({ mesh, at, box, long, wide, tall, colors: [pick(COLOR.recycle, 3), pick(COLOR.recycle, 4)], full });
        } else if (kind === PROP.garbage) {
            buildOutdoor('garbage', { mesh, at, box, long, wide, tall, full, pick, random: k => part(seed, k), palette: COLOR });
        } else if (kind === PROP.postbox) {
            buildOutdoor('postbox', { mesh, at, box, long, wide, tall, full, pick, random: k => part(seed, k), palette: COLOR });
        } else if (kind === PROP.planter) {
            buildOutdoor('planter', { mesh, at, box, long, wide, tall, full, pick, random: k => part(seed, k), palette: COLOR });
        } else if (kind === PROP.cone) {
            buildOutdoor('cone', { mesh, at, box, long, wide, tall, full, pick, random: k => part(seed, k), palette: COLOR });
        } else {
            buildCar(mesh, { pos, dir, size: [long, wide, tall], seed });
        }
    }
    return mesh;
}
