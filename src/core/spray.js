// Paint sprayed on the city, by whoever walks in it with a can: a line on a wall, a word, a mark on the road. It is
// the document's, as the notes are — kept with the city, the same for everyone who has it open.
//
// What is sprayed is kept as strokes, each a short run of dabs on one face:
//   { id, color: '#rrggbb', n: [x, y, z] the way the face looks (a unit vector), pts: [x, y, z, r, …] the dabs, each
//     where its middle is and how wide it reaches (metres), in the order they were sprayed, by: who, when known }
// A long line is many strokes: a stroke ends when it is full (SPRAY.chunk), when the can comes to another face, and
// when the button is let go. A city holds so much paint and no more (SPRAY.max dabs): the oldest goes first.
//
// No DOM and no three.js here.

export const SPRAY = {
    reach: 4,       // how far a can reaches, metres
    chunk: 40,      // the dabs of one stroke, at most
    max: 9000,      // the dabs a city keeps
    lift: 0.006,    // how far off its face the paint is drawn, metres: over it, not in it
    clean: 0.12,    // what the cleaner takes off: every stroke with a dab this near, metres
};
// What comes in the cans — and 'clean', which takes paint off again.
export const SPRAY_COLORS = ['#e8413c', '#f29a2e', '#f4d83d', '#4fbf5b', '#35a7e0', '#6f5be0', '#e85fb0', '#f4f1ea', '#1c1c1f'];
export const CLEAN = 'clean';

const finite = (v) => typeof v === 'number' && Number.isFinite(v);
const HEX = /^#[0-9a-f]{6}$/i;

// How wide a dab is from so far off: near the wall a thin line, from further a wide soft one.
export const sprayRadius = (far) => Math.min(0.14, Math.max(0.03, 0.022 + far * 0.032));

// The dabs to add when the can has come from `last` (where the last dab is, null when there is none yet) to `at`,
// spraying r wide: none while it has hardly moved, one where it has jumped to somewhere else, and as many between
// as leave no gap in the line. → [[x, y, z], …], in order, ending at `at` when any.
export function sprayPoints(last, at, r) {
    if (!last) return [[...at]];
    const gap = Math.hypot(at[0] - last[0], at[1] - last[1], at[2] - last[2]);
    if (gap < r * 0.35) return [];
    if (gap > 0.8) return [[...at]];
    const steps = Math.ceil(gap / (r * 0.5));
    return Array.from({ length: steps }, (_, i) => { const t = (i + 1) / steps; return last.map((v, k) => v + (at[k] - v) * t); });
}

// A stroke as it is kept, from whatever was given — or null when it is not one. Its numbers are rounded (a
// millimetre, a hundredth of the way a face looks), so that it weighs little in the document and on the wire.
export function strokeOf(given) {
    if (!given || typeof given !== 'object') return null;
    const { id, color, n, pts, by } = given;
    if (!['string', 'number'].includes(typeof id) || id === '') return null;
    if (typeof color !== 'string' || !HEX.test(color)) return null;
    if (!Array.isArray(n) || n.length !== 3 || !n.every(finite)) return null;
    const long = Math.hypot(n[0], n[1], n[2]);
    if (!(long > 0.5 && long < 1.5)) return null;
    if (!Array.isArray(pts) || !pts.length || pts.length % 4 || pts.length > SPRAY.chunk * 4 || !pts.every(finite)) return null;
    for (let i = 3; i < pts.length; i += 4) if (!(pts[i] > 0.005 && pts[i] <= 0.5)) return null;
    const mm = (v) => Math.round(v * 1000) / 1000;
    return { id, color: color.toLowerCase(), n: n.map(v => Math.round((v / long) * 100) / 100), pts: pts.map(mm), ...(by ? { by: String(by).slice(0, 80) } : {}) };
}

export const dabs = (stroke) => stroke.pts.length / 4;

// The strokes with a dab within `within` metres of a place: their ids.
export function strokesAt(strokes, at, within = SPRAY.clean) {
    const out = [];
    for (const s of strokes) {
        for (let i = 0; i < s.pts.length; i += 4) {
            if (Math.hypot(s.pts[i] - at[0], s.pts[i + 1] - at[1], s.pts[i + 2] - at[2]) <= within + s.pts[i + 3]) { out.push(s.id); break; }
        }
    }
    return out;
}

// The strokes to take away so that no more than SPRAY.max dabs are left: the oldest first (strokes: in the order
// they were sprayed). → their ids.
export function overflow(strokes, max = SPRAY.max) {
    const all = [...strokes];
    let count = all.reduce((sum, s) => sum + dabs(s), 0);
    const out = [];
    for (const s of all) { if (count <= max) break; count -= dabs(s); out.push(s.id); }
    return out;
}

// The way a face looks, from three places on it seen from the eye: the one looked at, one beside it and one above
// or below it. Towards the eye; null when the three are in a line.
export function faceNormal(eye, at, beside, above) {
    const u = [beside[0] - at[0], beside[1] - at[1], beside[2] - at[2]], v = [above[0] - at[0], above[1] - at[1], above[2] - at[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], long = Math.hypot(n[0], n[1], n[2]);
    if (!(long > 1e-12)) return null;
    const toEye = (eye[0] - at[0]) * n[0] + (eye[1] - at[1]) * n[1] + (eye[2] - at[2]) * n[2], k = (toEye < 0 ? -1 : 1) / long;
    return [n[0] * k, n[1] * k, n[2] * k];
}
