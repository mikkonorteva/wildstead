// What one has in hand, and how it sits there (no drawing here: heldview.js draws it, people.js puts it in the fist).
//
// A thing in hand is a small model in ITEM SPACE, the same for every one of them: the origin is the middle of the right
// palm, +Z is the way the thing points (muzzle, blade, head, the flame of the torch), +Y is its top. The models come
// from src/assets/held.glb when it has them (held.json: how each sits in the fist); until then — and for whatever the
// file does not have — the thing is the STAND-IN here: a few boxes of flat colour.
//
// It hangs on the bone Forearm.R of people.glb (there is no hand bone: the fist is the end of the forearm). In that
// bone's own space Y runs down the forearm to the fist, and a hold is a turn about X, in degrees:
//   180  the thing points straight ahead of one whose arm hangs (a hammer's grip: square to the forearm)
//   −90  it points on along the forearm (what is aimed: the arm is raised, and the barrel with it)
//   90   it points straight up
//
//   inHandOf({ placing, doing, aiming, ready, cave })   → the id of what is seen in the hand, or null
//   holdOf(id, clip, json)                              → { position, quaternion } in the bone's space
//   standInOf(id)                                       → [[x, y, z, w, h, d, colour, glows?]] — or null: nothing to show
//   firstOf(id)                                         → how it is held before one's own eyes: { at, pitch, yaw, roll } (degrees)
import { WEAPONS } from './combat.js';

export const PALM = [0, 0.265, 0];   // the middle of the fist, in the forearm's space (the hand's box of people.glb)
const WOOD = 0x8a6238, OAK = 0x6e4c2a, DARK = 0x2b2e34, GRIP = 0x3d4048, IRON = 0x5a606b, STEEL = 0xa9b0b9, CANE = 0xb89a5a, CORD = 0xc9b38a, FLINT = 0x70757d, RUST = 0x7a2e2a;
const CYAN = 0x4de2ff, FLAME = 0xffb347;

// kind: how it is carried and used. long: it is carried upright (it would trail on the ground, or stick out a metre ahead).
export const HELD = {
    pickaxe: { kind: 'swing' }, axe: { kind: 'swing' }, club: { kind: 'swing' }, crowbar: { kind: 'swing' }, machete: { kind: 'swing' },
    spear: { kind: 'swing', long: true }, spade: { kind: 'swing', long: true }, hoe: { kind: 'swing', long: true }, rod: { kind: 'swing', long: true },
    torch: { kind: 'carry' }, sling: { kind: 'hang' }, sickle: { kind: 'swing' },
    pistol: { kind: 'gun' }, revolver: { kind: 'gun' }, smg: { kind: 'gun' },
    shotgun: { kind: 'gun', long: true }, carbine: { kind: 'gun', long: true }, rifle: { kind: 'gun', long: true }, crossbow: { kind: 'gun', long: true }, arclance: { kind: 'gun', long: true },
    sod: { kind: 'block' }, rubble: { kind: 'block' },
};

const grip = (y = -0.02, z = -0.03, c = GRIP) => [0, y, z, 0.03, 0.1, 0.042, c];
const STAND_INS = {
    pickaxe: [[0, 0, 0.31, 0.045, 0.045, 0.86, WOOD], [0, 0, 0.72, 0.055, 0.34, 0.075, IRON], [0, 0.21, 0.7, 0.045, 0.1, 0.06, IRON], [0, -0.21, 0.7, 0.045, 0.1, 0.06, IRON], [0, 0.29, 0.675, 0.035, 0.07, 0.045, STEEL], [0, -0.29, 0.675, 0.035, 0.07, 0.045, STEEL]],
    axe: [[0, 0, 0.29, 0.045, 0.05, 0.82, WOOD], [0, -0.07, 0.63, 0.04, 0.2, 0.15, IRON], [0, -0.19, 0.63, 0.024, 0.045, 0.2, STEEL]],
    club: [[0, 0, 0.18, 0.045, 0.045, 0.48, WOOD], [0, 0, 0.5, 0.085, 0.085, 0.28, OAK]],
    spear: [[0, 0, 0.3, 0.035, 0.035, 1.66, WOOD], [0, 0, 1.13, 0.05, 0.05, 0.06, CORD], [0, 0, 1.24, 0.018, 0.075, 0.17, FLINT]],
    crowbar: [[0, 0, 0.24, 0.03, 0.03, 0.64, RUST], [0, 0.035, 0.575, 0.03, 0.09, 0.035, RUST], [0, 0, -0.1, 0.035, 0.018, 0.06, STEEL]],
    machete: [[0, 0, 0, 0.035, 0.045, 0.14, DARK], [0, -0.005, 0.3, 0.012, 0.07, 0.46, STEEL], [0, 0, 0.075, 0.045, 0.06, 0.015, IRON]],
    spade: [[0, 0, -0.2, 0.04, 0.04, 0.82, WOOD], [0, 0, -0.62, 0.13, 0.04, 0.04, WOOD], [0, 0, 0.34, 0.2, 0.022, 0.28, IRON], [0, 0, 0.49, 0.2, 0.014, 0.03, STEEL]],
    sickle: [[0, 0, 0.04, 0.035, 0.035, 0.16, WOOD], [0, 0.05, 0.16, 0.02, 0.12, 0.022, IRON], [0, 0.13, 0.26, 0.02, 0.05, 0.2, STEEL], [0, 0.08, 0.36, 0.02, 0.1, 0.04, STEEL]],
    hoe: [[0, 0, -0.1, 0.04, 0.04, 1.12, WOOD], [0, -0.075, 0.45, 0.17, 0.15, 0.022, IRON], [0, -0.16, 0.45, 0.17, 0.02, 0.014, STEEL]],
    rod: [[0, 0, 0.16, 0.036, 0.036, 0.44, OAK], [0, 0, 1.0, 0.024, 0.024, 1.24, CANE], [0, 0, 1.9, 0.014, 0.014, 0.6, CANE], [0, -0.035, 0.3, 0.03, 0.05, 0.06, IRON]],
    torch: [[0, 0, 0.14, 0.04, 0.04, 0.42, WOOD], [0, 0, 0.39, 0.07, 0.07, 0.1, DARK], [0, 0, 0.49, 0.085, 0.085, 0.11, FLAME, true], [0, 0, 0.58, 0.045, 0.045, 0.08, 0xffd98a, true]],
    sling: [[0, -0.26, 0, 0.012, 0.5, 0.012, CORD], [0, -0.26, 0.03, 0.012, 0.5, 0.012, CORD], [0, -0.53, 0.015, 0.07, 0.045, 0.06, OAK]],
    pistol: [[0, 0.06, 0.04, 0.03, 0.042, 0.2, DARK], grip(-0.01, -0.025)],
    revolver: [[0, 0.065, 0.11, 0.022, 0.028, 0.17, IRON], [0, 0.055, 0, 0.046, 0.046, 0.055, STEEL], [0, 0.06, -0.045, 0.026, 0.04, 0.04, IRON], grip(-0.012, -0.045, WOOD)],
    smg: [[0, 0.06, 0.06, 0.045, 0.07, 0.3, DARK], [0, 0.065, 0.26, 0.022, 0.022, 0.1, IRON], [0, -0.08, 0.09, 0.03, 0.2, 0.04, GRIP], grip(), [0, 0.07, -0.17, 0.02, 0.025, 0.16, IRON]],
    shotgun: [[0, 0.02, -0.22, 0.04, 0.09, 0.3, WOOD], grip(-0.012, -0.04, WOOD), [0, 0.06, 0.03, 0.046, 0.072, 0.24, DARK], [0, 0.088, 0.44, 0.028, 0.028, 0.6, IRON], [0, 0.05, 0.38, 0.026, 0.026, 0.46, DARK], [0, 0.045, 0.34, 0.048, 0.048, 0.18, WOOD]],
    carbine: [[0, 0.04, -0.2, 0.035, 0.08, 0.24, GRIP], grip(), [0, 0.06, 0.05, 0.045, 0.075, 0.26, DARK], [0, 0.065, 0.28, 0.04, 0.046, 0.2, GRIP], [0, 0.072, 0.47, 0.022, 0.022, 0.26, IRON], [0, -0.055, 0.1, 0.03, 0.15, 0.05, DARK], [0, 0.11, 0.05, 0.012, 0.03, 0.2, DARK]],
    rifle: [[0, 0.02, -0.24, 0.04, 0.09, 0.34, WOOD], grip(-0.012, -0.04, WOOD), [0, 0.05, 0.2, 0.04, 0.05, 0.56, WOOD], [0, 0.085, 0.5, 0.02, 0.02, 0.8, IRON], [0, 0.145, 0.08, 0.042, 0.042, 0.28, DARK], [0, 0.11, 0.08, 0.015, 0.03, 0.14, DARK]],
    crossbow: [[0, 0.04, 0.1, 0.04, 0.05, 0.72, WOOD], grip(-0.02, -0.03, WOOD), [0, 0.05, 0.42, 0.6, 0.026, 0.036, OAK], [0, 0.05, 0.3, 0.52, 0.008, 0.008, STEEL], [0, 0.072, 0.25, 0.014, 0.014, 0.36, FLINT]],
    arclance: [[0, 0.04, -0.28, 0.04, 0.07, 0.22, DARK], grip(), [0, 0.06, 0.34, 0.05, 0.05, 0.98, 0x3b4654], [0, 0.06, 0.02, 0.072, 0.072, 0.14, CYAN, true], [0.03, 0.06, 0.9, 0.015, 0.015, 0.2, STEEL], [-0.03, 0.06, 0.9, 0.015, 0.015, 0.2, STEEL], [0, 0.06, 0.84, 0.03, 0.03, 0.05, CYAN, true]],
    sod: [[0, 0, 0.14, 0.24, 0.17, 0.24, 0x7a5a3a], [0, 0.105, 0.14, 0.24, 0.04, 0.24, 0x6f9a4a]],
    rubble: [[0, 0.01, 0.14, 0.24, 0.21, 0.24, 0x8b8f94], [0.06, 0.02, 0.14, 0.121, 0.08, 0.241, 0x777b81]],
};
export const standInOf = (id) => STAND_INS[id] ?? null;
export const heldIds = () => Object.keys(HELD);

// What is seen in the hand: the tool one is working with, the rod while one fishes, the tool of what one is doing at a
// place, the weapon one has ready — and under the ground, with nothing else in hand, the torch one sees by.
export function inHandOf({ placing = null, doing = null, aiming = false, ready = null, cave = false, torch = false } = {}) {
    if (placing && HELD[placing]) return placing;
    if (doing?.tool && HELD[doing.tool]) return doing.tool;
    if (doing?.clip === 'Fish' || doing?.clip === 'Cast') return 'rod';
    if (ready && ready !== 'fists' && HELD[ready]) return ready;
    if (aiming) return null;
    return cave && torch ? 'torch' : null;
}

const about = (deg) => { const a = deg * Math.PI / 360; return [Math.sin(a), 0, 0, Math.cos(a)]; };   // a turn about X
// The turn of a hold, by what the body is doing (the clip of people.glb, or 'Aim' while the arms aim).
export function turnOf(id, clip) {
    const h = HELD[id] ?? { kind: 'carry' };
    if (h.kind === 'gun') return clip === 'Aim' ? -90 : h.long ? -160 : -112;   // aimed: on along the forearm; carried: low, ahead and down
    if (h.kind === 'hang' || h.kind === 'block') return 180;
    if (h.kind === 'carry') return 112;
    if (clip === 'Chop' || clip === 'Throw') return 180;                       // swung: square to the forearm
    if (clip === 'Dig') return id === 'pickaxe' ? 200 : -100;                  // the spade's blade goes where the forearm points: into the ground
    if (clip === 'Fish' || clip === 'Cast') return 150;
    if (clip === 'Aim') return 180;
    return h.long ? 97 : 150;                                                  // carried: the long ones upright, the others across, head up
}
const AT = { block: [0, 0.3, 0], hang: PALM };
export function holdOf(id, clip = 'Idle', json = null) {
    const item = json?.items?.[id], given = item?.holds?.[clip] ?? item?.hold ?? null;
    if (given && Array.isArray(given.position) && Array.isArray(given.quaternion)) return { position: given.position, quaternion: given.quaternion };
    return { position: AT[HELD[id]?.kind] ?? PALM, quaternion: about(turnOf(id, clip)) };
}

// Before one's own eyes (the eye looks along −z; x to the right, y up — metres from the eye): where the fist is, and
// how the thing is turned from pointing straight ahead (pitch: up; yaw: to the left, toward the middle).
export function firstOf(id) {
    const h = HELD[id] ?? { kind: 'carry' };
    if (h.kind === 'gun') return h.long ? { at: [0.22, -0.27, -0.5], pitch: 4, yaw: 3, roll: 0 } : { at: [0.26, -0.2, -0.6], pitch: 4, yaw: 26, roll: 0 };
    if (h.kind === 'block') return { at: [0.3, -0.3, -0.62], pitch: 12, yaw: 30, roll: 0 };
    if (h.kind === 'hang') return { at: [0.3, -0.12, -0.6], pitch: 0, yaw: 10, roll: 0 };
    if (h.kind === 'carry') return { at: [0.32, -0.36, -0.6], pitch: 78, yaw: 0, roll: 0 };
    if (id === 'rod') return { at: [0.3, -0.36, -0.55], pitch: 52, yaw: 6, roll: 0 };
    if (h.long) return { at: [0.4, -0.62, -0.75], pitch: 44, yaw: 14, roll: -12 };
    return { at: [0.38, -0.48, -0.72], pitch: 38, yaw: 16, roll: -18 };
}
export const isGun = (id) => HELD[id]?.kind === 'gun' || (WEAPONS[id]?.kind === 'shot' && id !== 'sling');
