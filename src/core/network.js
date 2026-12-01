// The document: a graph of nodes and the segments between them, and the
// buildings that stand beside it. Nothing here touches the DOM or three.js —
// the browser editor, the tests, the OSM import and (later) an MCP server all
// drive this same module.
//
// Roads and rails are one network told apart by their profile, so that what
// is built for one (snapping, splitting, height, export) serves the other.

import * as bz from './bezier.js';
import { strokeOf } from './spray.js';

export const PROFILES = {
    lane:    { label: 'Lane',       kind: 'road', lanes: 1, width: 5 },
    street:  { label: 'Street',     kind: 'road', lanes: 2, width: 8 },
    avenue:  { label: 'Avenue',     kind: 'road', lanes: 4, width: 16 },
    highway: { label: 'Expressway', kind: 'road', lanes: 4, width: 18 },
    rail:    { label: 'Rail',       kind: 'rail', lanes: 2, width: 10 },
    stairs:  { label: 'Stairs',     kind: 'path', lanes: 0, width: 3 },   // on foot only: steps where it climbs (roads.js, stairs)
};

// What a piece of ground is for. A zone is an area painted on the plan: buildings grow in it as its kind has
// them (built: true), or it is kept clear of them — a park, water, open ground. Where zones lie over one
// another the one painted last counts. Outside every zone a street's own type says what grows beside it.
export const ZONES = {
    houses: { label: 'Houses', built: true, color: 0xe2c078 },
    mixed:  { label: 'Mixed',  built: true, color: 0xd98a5a },
    centre: { label: 'Centre', built: true, color: 0xc65b7c },
    park:   { label: 'Park',   built: false, color: 0x6ea85a },
    water:  { label: 'Water',  built: false, color: 0x4d8fb8 },
    clear:  { label: 'Clear',  built: false, color: 0x9aa4b1 },
    // A terrace: a level piece of a terrain at its own height (zone.level, metres; zone.edge 'wall' or 'slope': what
    // stands round it — see terrain.js). It is the ground's shape only: what grows on it is as if it were not there.
    terrace: { label: 'Terrace', built: true, color: 0xb89c6c, terrain: true },
};

// A segment may carry its own width and lane count (an imported one-way
// carriageway, a single track); without them its profile's apply.
export const widthOf = (seg) => seg.width ?? PROFILES[seg.profile].width;
export const lanesOf = (seg) => seg.lanes ?? PROFILES[seg.profile].lanes;

// Two things meet only when they are this close in height (metres); further
// apart, one passes over the other.
export const SNAP_HEIGHT = 2;
// Nothing shorter than this is made (metres): a point this close to a node is that node.
export const MIN_LENGTH = 1;

// A camera's id: its own wherever it was left — two people leave cameras in the same city at the same time, and a
// number counted up in each of their documents would be the same number twice.
function ownId(kind) {
    const bytes = new Uint8Array(9);
    if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    return kind + [...bytes].map(b => b.toString(36).padStart(2, '0')).join('');
}
const cameraId = () => ownId('cam_'), noteId = () => ownId('note_'), sprayId = () => ownId('spray_');   // a note's id is its own in the same way
const noteText = (text) => String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, 240);   // as notes.js has it

export class Network {
    constructor() {
        this.meta = { handedness: 'left' };   // Tokyo drives on the left
        this.nodes = new Map();
        this.segments = new Map();
        this.buildings = new Map();
        this.zones = new Map();
        this.cameras = new Map();             // the views left in the city (see cameras.js)
        this.notes = new Map();               // the notes left about it (see notes.js)
        this.sprays = new Map();              // what was sprayed on it, stroke by stroke in the order it was (see spray.js)
        this.links = new Map();               // node id → ids of the segments that end there
        this.nextId = 1;
    }

    addNode(pos) {
        const node = { id: this.nextId++, pos: [...pos] };
        this.nodes.set(node.id, node);
        this.links.set(node.id, new Set());
        return node;
    }

    // A segment is a cubic Bézier from node a to node b; c1 and c2 are its
    // inner control points. props: what it knows beyond its profile — width,
    // lanes, oneway (a → b), name, subtype, osmId, walk (pavements of its own, metres each side: roads.js, sectionOf).
    addSegment(a, b, c1, c2, profile, props = {}) {
        if (!PROFILES[profile]) throw new Error(`Unknown profile: ${profile}`);
        const seg = { ...props, id: this.nextId++, a, b, c1: [...c1], c2: [...c2], profile };
        this.segments.set(seg.id, seg);
        this.links.get(a).add(seg.id);
        this.links.get(b).add(seg.id);
        return seg;
    }

    // outline: [[x, z], …] on the ground, not closed. props: levels, heightSource, name, osmId.
    addBuilding(outline, height, props = {}) {
        const building = { ...props, id: this.nextId++, outline: outline.map(p => [...p]), height };
        this.buildings.set(building.id, building);
        return building;
    }

    removeBuilding(id) { return this.buildings.delete(id); }

    // kind: one of ZONES. outline: [[x, z], …] on the ground, not closed.
    addZone(kind, outline, props = {}) {
        if (!ZONES[kind]) throw new Error(`Unknown zone: ${kind}`);
        if (outline.length < 3) throw new Error('A zone has three corners at least');
        const zone = { ...props, id: this.nextId++, kind, outline: outline.map(p => [...p]) };
        this.zones.set(zone.id, zone);
        return zone;
    }

    removeZone(id) { return this.zones.delete(id); }

    // A view left in the city (see cameras.js). pos: [x, y, z] of the eye; yaw: radians about the vertical, 0 looking
    // north (−z) and growing to the left; pitch: radians up; focal: the lens, mm. Unnamed, it is Camera 1, 2, …
    // by: who left it, when that is known. Its id is a string of its own (see cameraId), unless one is given.
    addCamera(pos, { yaw = 0, pitch = 0, focal = 24, name = null, by = null, id = null } = {}) {
        const taken = new Set([...this.cameras.values()].map(c => c.name));
        let n = this.cameras.size + 1;
        while (taken.has(`Camera ${n}`)) n++;
        const camera = { id: id ?? cameraId(), name: name ?? `Camera ${n}`, pos: [...pos], yaw, pitch, focal, ...(by ? { by: String(by) } : {}) };
        this.cameras.set(camera.id, camera);
        return camera;
    }

    // A camera as it is, id and all — one that was left elsewhere: put in, or put in the place of the one with its id.
    putCamera(given) {
        const ok = (v) => typeof v === 'number' && Number.isFinite(v);
        if (!given || !['string', 'number'].includes(typeof given.id) || given.id === '' || !Array.isArray(given.pos) || given.pos.length !== 3
            || !given.pos.every(ok) || ![given.yaw, given.pitch, given.focal].every(ok) || given.focal <= 0) throw new Error('Not a camera');
        const camera = { id: given.id, name: String(given.name ?? 'Camera').slice(0, 80), pos: [...given.pos], yaw: given.yaw, pitch: given.pitch, focal: given.focal,
            ...(given.by ? { by: String(given.by).slice(0, 80) } : {}) };
        this.cameras.set(camera.id, camera);
        return camera;
    }

    removeCamera(id) { return this.cameras.delete(id); }

    // A note left at a place (see notes.js). pos: [x, y, z]; text: what it says; yaw: the way the one who left it
    // was looking; by and color: who left it, and their colour, when those are known. Without words there is no note.
    addNote(pos, { text, yaw = 0, by = null, color = null, id = null } = {}) {
        const said = noteText(text);
        if (!said) return null;
        const note = { id: id ?? noteId(), text: said, pos: [...pos], yaw, ...(by ? { by: String(by).slice(0, 80) } : {}), ...(color ? { color: String(color).slice(0, 40) } : {}) };
        this.notes.set(note.id, note);
        return note;
    }

    // A note as it is, id and all — one that was left elsewhere: put in, or put in the place of the one with its id.
    putNote(given) {
        const ok = (v) => typeof v === 'number' && Number.isFinite(v);
        if (!given || !['string', 'number'].includes(typeof given.id) || given.id === '' || !Array.isArray(given.pos) || given.pos.length !== 3
            || !given.pos.every(ok) || !noteText(given.text)) throw new Error('Not a note');
        return this.addNote(given.pos, { text: given.text, yaw: ok(given.yaw) ? given.yaw : 0, by: given.by, color: given.color, id: given.id });
    }

    removeNote(id) { return this.notes.delete(id); }

    // A stroke of paint sprayed here (see spray.js): { color, n, pts, by }. → the stroke as it is kept, with an id
    // of its own; null when it is not one.
    addSpray(given) {
        const stroke = strokeOf({ ...given, id: given?.id ?? sprayId() });
        if (!stroke) return null;
        this.sprays.delete(stroke.id);   // one put again is the newest
        this.sprays.set(stroke.id, stroke);
        return stroke;
    }

    // A stroke as it is, id and all — one that was sprayed elsewhere.
    putSpray(given) {
        const stroke = given?.id !== undefined && given?.id !== null ? this.addSpray(given) : null;
        if (!stroke) throw new Error('Not paint');
        return stroke;
    }

    removeSpray(id) { return this.sprays.delete(id); }

    // The zone a place lies in — the one painted last, where several do — or null. A terrace is a height, not what a
    // place is for: it is left out, unless asked for (terrain: true — the editor's pick).
    zoneAt(x, z, { terrain = false } = {}) {
        let found = null;
        for (const zone of this.zones.values()) {
            if (!terrain && ZONES[zone.kind]?.terrain) continue;
            let inside = false;
            for (let p = 0, q = zone.outline.length - 1; p < zone.outline.length; q = p++) {
                const a = zone.outline[p], c = zone.outline[q];
                if ((a[1] > z) !== (c[1] > z) && x < a[0] + ((z - a[1]) / (c[1] - a[1])) * (c[0] - a[0])) inside = !inside;
            }
            if (inside && (!found || zone.id > found.id)) found = zone;
        }
        return found;
    }

    curve(seg) { return [this.nodes.get(seg.a).pos, seg.c1, seg.c2, this.nodes.get(seg.b).pos]; }

    segmentsAt(nodeId) { return [...(this.links.get(nodeId) ?? [])].map(id => this.segments.get(id)); }

    #unlink(seg) {
        this.segments.delete(seg.id);
        this.links.get(seg.a)?.delete(seg.id);
        this.links.get(seg.b)?.delete(seg.id);
    }

    removeSegment(id) {
        const seg = this.segments.get(id);
        if (!seg) return;
        this.#unlink(seg);
        for (const n of [seg.a, seg.b]) if (!this.links.get(n)?.size) { this.nodes.delete(n); this.links.delete(n); }
    }

    // Cut a segment in two at t; the new node joins the halves, and both keep what the whole knew.
    splitSegment(id, t) {
        const { id: _, a, b, c1: __, c2: ___, profile, ...props } = this.segments.get(id);
        const [l, r] = bz.split(this.curve(this.segments.get(id)), t);
        const node = this.addNode(l[3]);
        this.#unlink(this.segments.get(id));
        const left = this.addSegment(a, node.id, l[1], l[2], profile, props);
        const right = this.addSegment(node.id, b, r[1], r[2], profile, props);
        return { node, left, right };
    }

    // What a point would attach to: a node, a place along a segment, or nothing.
    // Reads only — the editor uses it for the hover preview, draw.js to commit.
    probe(pos, radius) {
        let best = null;
        for (const node of this.nodes.values()) {
            if (Math.abs(node.pos[0] - pos[0]) > radius || Math.abs(node.pos[2] - pos[2]) > radius) continue;
            if (Math.abs(node.pos[1] - pos[1]) > SNAP_HEIGHT) continue;
            const d = bz.planDist(node.pos, pos);
            if (d <= radius && (!best || d < best.dist)) best = { type: 'node', id: node.id, pos: [...node.pos], dist: d };
        }
        if (best) return best;
        for (const seg of this.segments.values()) {
            const curve = this.curve(seg), [x0, z0, x1, z1] = bz.bounds(curve);
            if (pos[0] < x0 - radius || pos[0] > x1 + radius || pos[2] < z0 - radius || pos[2] > z1 + radius) continue;
            const n = bz.nearest(curve, pos);
            if (n.dist > radius || Math.abs(n.point[1] - pos[1]) > SNAP_HEIGHT || (best && n.dist >= best.dist)) continue;
            const end = [seg.a, seg.b].map(id => this.nodes.get(id)).find(node => bz.planDist(node.pos, n.point) < MIN_LENGTH);
            best = end ? { type: 'node', id: end.id, pos: [...end.pos], dist: n.dist }
                : { type: 'segment', id: seg.id, t: n.t, pos: n.point, dist: n.dist };
        }
        return best ?? { type: 'free', pos: [...pos] };
    }

    totalLength() {
        let sum = 0;
        for (const seg of this.segments.values()) sum += bz.length(this.curve(seg), 8);
        return sum;
    }

    toJSON() {
        return { version: 1, meta: structuredClone(this.meta), nextId: this.nextId,
            nodes: [...this.nodes.values()].map(n => ({ id: n.id, pos: [...n.pos] })),
            segments: [...this.segments.values()].map(s => ({ ...s, c1: [...s.c1], c2: [...s.c2] })),
            buildings: [...this.buildings.values()].map(b => ({ ...b, outline: b.outline.map(p => [...p]) })),
            zones: [...this.zones.values()].map(z => ({ ...z, outline: z.outline.map(p => [...p]) })),
            ...(this.cameras.size ? { cameras: [...this.cameras.values()].map(c => ({ ...c, pos: [...c.pos] })) } : {}),
            ...(this.notes.size ? { notes: [...this.notes.values()].map(n => ({ ...n, pos: [...n.pos] })) } : {}),
            ...(this.sprays.size ? { sprays: [...this.sprays.values()].map(s => ({ ...s, n: [...s.n], pts: [...s.pts] })) } : {}),
            ...(this.ground?.() ? { terrain: this.ground() } : {}) };
    }
    // The terrain is not the network's: whoever has one (the editor) says it by ground — () → the terrain as JSON
    // (terrain.js, encode), or null — and it is written with the document. One read with a document is left in
    // groundRead, for whoever has terrains to take.

    load(data) {
        if (data?.version !== 1) throw new Error('Not a city_editor document (version 1)');
        this.meta = { handedness: 'left', ...structuredClone(data.meta ?? {}) };
        this.nodes = new Map(data.nodes.map(n => [n.id, { id: n.id, pos: [...n.pos] }]));
        this.segments = new Map(data.segments.map(s => [s.id, { ...s, c1: [...s.c1], c2: [...s.c2] }]));
        this.buildings = new Map((data.buildings ?? []).map(b => [b.id, { ...b, outline: b.outline.map(p => [...p]) }]));
        this.zones = new Map((data.zones ?? []).filter(z => ZONES[z.kind]).map(z => [z.id, { ...z, outline: z.outline.map(p => [...p]) }]));
        this.cameras = new Map((data.cameras ?? []).map(c => [c.id, { ...c, pos: [...c.pos] }]));
        this.notes = new Map((data.notes ?? []).map(n => [n.id, { ...n, pos: [...n.pos] }]));
        this.sprays = new Map((Array.isArray(data.sprays) ? data.sprays : []).map(strokeOf).filter(Boolean).map(s => [s.id, s]));
        this.links = new Map([...this.nodes.keys()].map(id => [id, new Set()]));
        for (const s of this.segments.values()) { this.links.get(s.a).add(s.id); this.links.get(s.b).add(s.id); }
        this.nextId = data.nextId;
        this.groundRead = data.terrain ?? null;
        return this;
    }

    static fromJSON(data) { return new Network().load(data); }
}
