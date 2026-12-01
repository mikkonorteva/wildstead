// A shot made through one's own eyes, as it happens (no dice: where the bullet goes is where it goes). The fight that
// follows is a turn at a time (combat.js, fight.js); this is the shot that begins it — from cover, before they know.
//
// The aim is the middle of the view; the bullet leaves within a cone of it — narrower looked along the sights (the
// right button held), wider from the hip, moving, in the air, and for one less practised. It hits the first of the
// Hollow its line meets, on the part of the body it meets (the head, the arms, the legs, the rest), unless the ground
// or a wall is in the way first.
//
//   SIGHTS[id]                              per gun: cone (degrees, from the hip), aimed (degrees, along the sights),
//                                           kick (radians the look goes up), fov (of the eye along the sights), pellets
//   coneOf(id, { aimed, moving, air, skill }) → radians
//   spray(aim, cone, a, b)                  → a unit vector within cone of aim (a, b: two numbers 0…1, drawn for it)
//   hitOf(eye, way, targets, { reach, solid, step }) → { id, part, d, at } — or null
//       targets: [{ id, at: [x, y, z] (the feet), h (height), r (radius of the body), yaw (the way it faces: −z at 0) }]
//       solid(x, y, z): whether that point of the air is ground or wall
//   shotAt(id, { eye, aim, targets, aimed, moving, air, skill, solid, rand }) → { ways, hit: { id, part, d, pellets } | null }
import { WEAPONS } from './combat.js';

export const SIGHTS = {
    pistol: { cone: 3.2, aimed: 0.9, kick: 0.035, fov: 50 },
    revolver: { cone: 3.4, aimed: 0.8, kick: 0.055, fov: 50 },
    smg: { cone: 4.5, aimed: 1.6, kick: 0.025, fov: 48 },
    shotgun: { cone: 5, aimed: 2.4, kick: 0.085, fov: 52, pellets: 7, scatter: 3.2 },
    carbine: { cone: 3, aimed: 0.5, kick: 0.04, fov: 40 },
    rifle: { cone: 4, aimed: 0.22, kick: 0.065, fov: 22, scope: true },   // (a scope on it: looked through, not at)
    crossbow: { cone: 3, aimed: 0.6, kick: 0.025, fov: 44 },
    arclance: { cone: 3.5, aimed: 0.6, kick: 0.03, fov: 44 },
    sling: { cone: 5, aimed: 2, kick: 0.015, fov: 56 },
};
export const EYE_FOV = 62;
export const canShoot = (id) => !!SIGHTS[id] && WEAPONS[id]?.kind === 'shot';

// skill: one's aim (a skill total, sheet.js): each point of it narrows the cone a little, to the least it can be.
export function coneOf(id, { aimed = false, moving = false, air = false, skill = 0 } = {}) {
    const s = SIGHTS[id];
    if (!s) return 0;
    const practice = Math.max(0.6, Math.min(1.35, 1.35 - skill * 0.07));
    return ((aimed ? s.aimed : s.cone) * practice * (moving ? 1.5 : 1) * (air ? 2 : 1) * Math.PI) / 180;
}
export function spray(aim, cone, a, b) {
    if (!(cone > 0)) return [...aim];
    const h = Math.abs(aim[1]) < 0.99 ? [0, 1, 0] : [1, 0, 0];
    let u = [aim[1] * h[2] - aim[2] * h[1], aim[2] * h[0] - aim[0] * h[2], aim[0] * h[1] - aim[1] * h[0]];
    const long = Math.hypot(...u);
    u = u.map(n => n / long);
    const v = [aim[1] * u[2] - aim[2] * u[1], aim[2] * u[0] - aim[0] * u[2], aim[0] * u[1] - aim[1] * u[0]];
    const off = cone * Math.sqrt(a), round = 2 * Math.PI * b, c = Math.cos(off), s = Math.sin(off);
    return aim.map((n, i) => n * c + u[i] * Math.cos(round) * s + v[i] * Math.sin(round) * s);
}

// The parts of a body, by where on it a line meets it: the head the top sixth, the legs under the hips, the arms at
// the sides (the far left and right of it, seen from where it faces), and the rest.
export const HEAD = 0.83, HIPS = 0.5, SIDE = 0.68;
export function partOf(target, at) {
    const up = (at[1] - target.at[1]) / target.h;
    if (up >= HEAD) return 'head';
    if (up < HIPS) return 'legs';
    const right = [Math.cos(target.yaw ?? 0), -Math.sin(target.yaw ?? 0)];
    const side = Math.abs((at[0] - target.at[0]) * right[0] + (at[2] - target.at[2]) * right[1]) / target.r;
    return side > SIDE ? 'arms' : 'torso';
}
// Where a line from eye along way first goes into an upright body (a cylinder: r about its middle, h tall): the
// distance along it, or null.
function into(eye, way, t) {
    const ox = eye[0] - t.at[0], oz = eye[2] - t.at[2], a = way[0] * way[0] + way[2] * way[2], b = 2 * (ox * way[0] + oz * way[2]), c = ox * ox + oz * oz - t.r * t.r;
    const inside = (d) => { const y = eye[1] + way[1] * d; return d > 0 && y >= t.at[1] && y <= t.at[1] + t.h; };
    if (a > 1e-9) {
        const disc = b * b - 4 * a * c;
        if (disc >= 0) { const d = (-b - Math.sqrt(disc)) / (2 * a); if (inside(d)) return d; }
    }
    // (down onto the top of the head, or up from under the feet: the caps)
    if (Math.abs(way[1]) > 1e-9) for (const y of [t.at[1] + t.h, t.at[1]]) {
        const d = (y - eye[1]) / way[1], x = eye[0] + way[0] * d - t.at[0], z = eye[2] + way[2] * d - t.at[2];
        if (d > 0 && x * x + z * z <= t.r * t.r) return d;
    }
    return null;
}
export function hitOf(eye, way, targets, { reach = 80, solid = () => false, step = 0.1 } = {}) {
    let best = null;
    for (const t of targets) { const d = into(eye, way, t); if (d !== null && d <= reach && (!best || d < best.d)) best = { t, d }; }
    const end = best ? best.d : reach;
    for (let d = 0.2; d < end; d += step) if (solid(eye[0] + way[0] * d, eye[1] + way[1] * d, eye[2] + way[2] * d)) return null;   // the ground, or a wall, first
    if (!best) return null;
    const at = eye.map((v, i) => v + way[i] * best.d);
    return { id: best.t.id, part: partOf(best.t, at), d: best.d, at };
}
// A pull of the trigger: the way (or, of a shotgun, the ways) it goes, and what it hit. Of a shotgun's pellets, the
// part most of them hit is the one hit, and `pellets` how many of them did.
export function shotAt(id, { eye, aim, targets, aimed = false, moving = false, air = false, skill = 0, solid, rand = Math.random }) {
    const s = SIGHTS[id], w = WEAPONS[id];
    if (!s || !w) return { ways: [], hit: null };
    const centre = spray(aim, coneOf(id, { aimed, moving, air, skill }), rand(), rand()), reach = w.range * 1.6;
    if (!s.pellets) { const hit = hitOf(eye, centre, targets, { reach, solid }); return { ways: [centre], hit: hit && { ...hit, pellets: 1 } }; }
    const ways = [], hits = [];
    for (let k = 0; k < s.pellets; k++) {
        const way = spray(centre, (s.scatter * Math.PI) / 180, rand(), rand());
        ways.push(way);
        const hit = hitOf(eye, way, targets, { reach, solid });
        if (hit) hits.push(hit);
    }
    if (!hits.length) return { ways, hit: null };
    const near = hits.sort((p, q) => p.d - q.d)[0].id, onIt = hits.filter(h => h.id === near), count = {};
    for (const h of onIt) count[h.part] = (count[h.part] ?? 0) + 1;
    const part = Object.keys(count).sort((p, q) => count[q] - count[p] || (p === 'head' ? -1 : q === 'head' ? 1 : 0))[0];
    return { ways, hit: { ...onIt.find(h => h.part === part), pellets: onIt.length } };
}
// How much of a shotgun's blow lands, by how many of its pellets did: four or more, all of it.
export const pelletShare = (id, pellets) => (SIGHTS[id]?.pellets ? Math.min(1, pellets / 4) : 1);
