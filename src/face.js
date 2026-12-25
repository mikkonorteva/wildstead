// A face that moves. The figure's face (people.glb) is a few raised pieces on the front of its head — two eyes with a
// glint each, two brows, a mouth — all of the one shape 'base', all held by the head's bone alone. Nothing in the
// model moves them: so they are moved here, point by point, in each one's own copy of the shape (people.js gives
// everybody theirs) — eyes that blink, a mouth that opens to the vowel being said, brows that go up or come together.
// Where the pieces are is read from the shape itself (which points are painted as mouth, as eye…), not written down.
//
//   const face = faceOf(person)     person: a figure's scene (people.js), its parts chosen — null if no face is found in it
//   face.note({ vowel, stress, up })  a syllable said now (speech.js): the mouth opens to it, and closes again by itself
//   face.feel(name)                 'calm' | 'glad' | 'stern' | 'sad' | 'surprised': how they look, until told otherwise
//   face.blink()                    now (they blink by themselves, too)
//   face.update(seconds)            each frame
//   face.now()                      → { open, round, curve, blink, wide, brow, tilt }: how it is at the moment
//   face.nod                        how far the head dips with what is being said, 0…1 (people.js lays it on the head)
//
//   faceRig(points, slots)          the rule alone, on plain numbers: → { pose(state, into), eye(side, y, state), touched } or null
import { PEOPLE } from './core/look.js';

const SLOT = Object.fromEntries(PEOPLE.slots.map((s, i) => [s, i]));
const OPEN = 0.028, NARROW = 0.4, LID = 0.9, WIDE = 0.2, BROW = 0.01, TILT = 0.005;   // how far a mouth opens, metres; how much of its width a round one loses; how much of an eye a blink shuts; how much taller an eye is, startled; how far a brow goes up, and how far its inner end tips, metres
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const CALM = { open: 0, round: 0, curve: 1, blink: 0, wide: 0, brow: 0, tilt: 0 };
// How they look: curve — how much of its own smile the mouth has (0: a straight line, under 0: turned down);
// brow — up (down under 0); tilt — the inner ends of the brows up (worried), or down (stern); wide — the eyes
// startled open, or under 0 a little shut.
export const MOODS = {
    calm: { curve: 1, brow: 0, tilt: 0, wide: 0 },
    glad: { curve: 1.5, brow: 0.25, tilt: 0.15, wide: 0 },
    stern: { curve: 0.1, brow: -0.4, tilt: -0.8, wide: -0.25 },
    sad: { curve: -0.5, brow: 0.1, tilt: 0.9, wide: -0.1 },
    surprised: { curve: 0.5, brow: 1, tilt: 0.2, wide: 1 },
};
// A mouth at each vowel: how far open, how round.
const SHAPES = { a: { open: 1, round: 0 }, e: { open: 0.62, round: 0 }, i: { open: 0.45, round: 0 }, o: { open: 0.85, round: 0.8 }, u: { open: 0.5, round: 1 } };

// points: [x, y, z, …] as the shape was made (the figure upright, facing +z, metres); slots: what each point is painted as.
export function faceRig(points, slots) {
    const of = (name, ok = null) => { const want = SLOT[name], out = []; for (let v = 0; v < slots.length; v++) if (Math.round(slots[v]) === want && (!ok || ok(points[3 * v], points[3 * v + 1], points[3 * v + 2]))) out.push(v); return out; };
    const span = (list, k) => { let a = Infinity, b = -Infinity; for (const v of list) { const p = points[3 * v + k]; if (p < a) a = p; if (p > b) b = p; } return [a, b]; };
    const mouth = of('mouth'), eyes = of('eye');
    if (mouth.length < 6 || eyes.length < 8) return null;
    // the mouth: a thin band along an arc. The arc — the line through the middle of the band — is the parabola nearest all its points.
    const M = (() => {
        let s0 = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, t0 = 0, t1 = 0, t2 = 0;
        for (const v of mouth) { const x = points[3 * v], y = points[3 * v + 1], xx = x * x; s0++; s1 += x; s2 += xx; s3 += xx * x; s4 += xx * xx; t0 += y; t1 += x * y; t2 += xx * y; }
        const det = (a, b, c, d, e, f, g, h, i) => a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g), D = det(s0, s1, s2, s1, s2, s3, s2, s3, s4) || 1;
        const c0 = det(t0, s1, s2, t1, s2, s3, t2, s3, s4) / D, c1 = det(s0, t0, s2, s1, t1, s3, s2, t2, s4) / D, c2 = det(s0, s1, t0, s1, s2, t1, s2, s3, t2) / D;
        const arc = (x) => c0 + c1 * x + c2 * x * x, half = Math.max(...span(mouth, 0).map(Math.abs)) || 1;
        let thick = 0, mid = 0;
        for (const v of mouth) { const x = points[3 * v]; mid += arc(x) / mouth.length; if (Math.abs(x) < half * 0.3) thick = Math.max(thick, Math.abs(points[3 * v + 1] - arc(x))); }
        return { arc, half, thick: thick || 0.002, mid };
    })();
    // an eye: shut to a line a little under its middle. Its glint goes into it as it shuts.
    const sides = [-1, 1].map((sign) => {
        const mine = (x) => Math.sign(x) === sign, eye = eyes.filter(v => mine(points[3 * v]));
        if (eye.length < 4) return null;
        const [y0, y1] = span(eye, 1), [z0, z1] = span(eye, 2), [x0, x1] = span(eye, 0);
        const shine = of('shine', (x, y) => mine(x) && y > y0 && y < y1), [sx0, sx1] = shine.length ? span(shine, 0) : [0, 0];
        const brow = of('hair', (x, y, z) => mine(x) && y > y1 && y < y1 + (y1 - y0) * 1.6 && z > z0 && Math.abs(x) < Math.max(Math.abs(x0), Math.abs(x1)) * 1.6), [bx0, bx1] = brow.length ? span(brow, 0) : [0, 0];
        return { sign, eye, shine, brow, mid: (y0 + y1) / 2, line: y0 + (y1 - y0) * 0.4, into: [(sx0 + sx1) / 2, y0 + (y1 - y0) * 0.4, (z0 + z1) / 2], browMid: (Math.abs(bx0) + Math.abs(bx1)) / 2, browHalf: Math.abs(Math.abs(bx1) - Math.abs(bx0)) / 2 || 1 };
    }).filter(Boolean);
    if (!sides.length) return null;
    const eyeY = (side, y, s) => { const shut = Math.max(s.blink, -Math.min(0, s.wide)); return side.line + (side.mid + (y - side.mid) * (1 + WIDE * Math.max(0, s.wide)) - side.line) * (1 - LID * clamp(shut, 0, 1)); };
    return {
        touched: [...mouth, ...sides.flatMap(s => [...s.eye, ...s.shine, ...s.brow])],
        sides: sides.map(s => s.sign),
        // an eye's own rule, for what else is on it (the lashes, a shape of their own): the height y of a point on that side, now
        eye: (sign, y, s) => { const side = sides.find(e => e.sign === sign) ?? sides[0]; return eyeY(side, y, s); },
        pose(s, into) {
            const curve = s.curve * (1 - 0.6 * s.round);
            for (const v of mouth) {
                const x = points[3 * v], y = points[3 * v + 1], u = clamp(x / M.half, -1, 1), w = 1 - u * u, arc = M.arc(x);
                const under = clamp(0.5 - (y - arc) / (2 * M.thick), 0, 1);   // 1: the lower edge of the band — 0: the upper
                into[3 * v] = x * (1 - NARROW * s.round);
                into[3 * v + 1] = y + (curve - 1) * (arc - M.mid) - s.open * OPEN * w * (under - 0.12 * w * (1 - under));   // (the lower lip goes down; the upper a little up, in the middle)
                into[3 * v + 2] = points[3 * v + 2];
            }
            for (const side of sides) {
                const gone = smooth(0.25, 0.7, Math.max(s.blink, -Math.min(0, s.wide) * 0.5));
                for (const v of side.eye) { into[3 * v] = points[3 * v]; into[3 * v + 1] = eyeY(side, points[3 * v + 1], s); into[3 * v + 2] = points[3 * v + 2]; }
                for (const v of side.shine) for (let k = 0; k < 3; k++) { const at = k === 1 ? eyeY(side, points[3 * v + 1], s) : points[3 * v + k]; into[3 * v + k] = at + (side.into[k] - at) * gone; }
                for (const v of side.brow) {
                    const x = points[3 * v], out = clamp((Math.abs(x) - side.browMid) / side.browHalf, -1, 1);   // −1: the end by the nose — 1: the outer end
                    into[3 * v] = x; into[3 * v + 1] = points[3 * v + 1] + BROW * s.brow - TILT * s.tilt * out; into[3 * v + 2] = points[3 * v + 2];
                }
            }
            return into;
        },
    };
}

const numbers = (attribute, size) => { const out = new Float32Array(attribute.count * size), get = ['getX', 'getY', 'getZ']; for (let v = 0; v < attribute.count; v++) for (let k = 0; k < size; k++) out[v * size + k] = attribute[get[k]](v); return out; };

export function faceOf(person) {
    let base = null, lashes = null;
    person.traverse((o) => { if (!o.isMesh || !o.visible) return; if (o.name === 'base') base = o; else if (o.name === 'lashes') lashes = o; });
    const pos = base?.geometry.attributes.position, slot = base?.geometry.attributes._slot;
    if (!pos || !slot) return null;
    const rest = numbers(pos, 3), rig = faceRig(rest, numbers(slot, 1));
    if (!rig) return null;
    const made = Float32Array.from(rest);
    const lashPos = lashes?.geometry.attributes.position ?? null, lashRest = lashPos ? numbers(lashPos, 3) : null;
    const now = { ...CALM }, shown = { open: NaN };
    let mood = MOODS.calm, clock = 0, nextBlink = 0.6 + Math.random() * 4, blinking = -1, goal = 0, round = 0, until = 0, kick = 0, startle = 0, nod = 0;
    const lay = () => {
        rig.pose(now, made);
        for (const v of rig.touched) pos.setXYZ(v, made[3 * v], made[3 * v + 1], made[3 * v + 2]);
        pos.needsUpdate = true;
        if (lashPos) { for (let v = 0; v < lashPos.count; v++) lashPos.setY(v, rig.eye(Math.sign(lashRest[3 * v]) || 1, lashRest[3 * v + 1], now)); lashPos.needsUpdate = true; }
        Object.assign(shown, now);
    };
    return {
        note({ vowel = 'a', stress = false, up = 0 } = {}) {
            const shape = SHAPES[vowel] ?? SHAPES.a;
            goal = Math.min(1.15, shape.open * (stress ? 1.15 : 1)); round = shape.round; until = clock + 0.075;
            if (stress || up > 3) kick = Math.max(kick, up > 3 ? 0.8 : 0.45);
            nod = Math.max(nod, stress ? 1 : 0.35);
        },
        feel(name) { const next = MOODS[name] ?? MOODS.calm; if (next === MOODS.surprised && mood !== next) startle = 1; mood = next; },
        blink() { if (blinking < 0) blinking = 0; },
        update(seconds) {
            const dt = clamp(seconds, 0, 0.1);
            clock += dt;
            if (blinking < 0 && clock >= nextBlink) blinking = 0;
            let blink = 0;
            if (blinking >= 0) {
                blinking += dt;
                blink = blinking < 0.05 ? blinking / 0.05 : Math.max(0, 1 - (blinking - 0.05) / 0.09);
                if (blinking >= 0.14) { blinking = -1; nextBlink = clock + (Math.random() < 0.15 ? 0.14 : 2 + Math.random() * 4.5); }   // (now and then twice)
            }
            if (clock > until) goal = 0;
            const ease = (from, to, up, down = up) => from + (to - from) * Math.min(1, dt * (to > from ? up : down));
            now.open = ease(now.open, goal, 42, 15);
            now.round = ease(now.round, goal > 0.02 || now.open > 0.08 ? round : 0, 30, 12);
            kick = Math.max(0, kick - dt * 2.6); startle = Math.max(0, startle - dt * 1.4); nod = Math.max(0, nod - dt * 5);
            now.curve = ease(now.curve, mood.curve, 9);
            now.brow = ease(now.brow, mood.brow + kick, 20, 8);
            now.tilt = ease(now.tilt, mood.tilt, 9);
            now.wide = ease(now.wide, Math.max(mood.wide, startle > 0 ? 1 : mood.wide), 22, 7);
            now.blink = blink;
            for (const k in now) if (!(Math.abs(now[k] - shown[k]) < 4e-4)) { lay(); break; }
        },
        now: () => ({ ...now }),
        get nod() { return nod; },
    };
}
