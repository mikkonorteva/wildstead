// The pieces people have put on the map (placing.js), as they are seen: built plank by plank and stone by stone
// (models/pieces.js), each the same wherever it stands — and a fire burning, a lamp's strip of cold light, the light
// either of them lays on the ground once it is dark.
//
//   pieceOf(id, ghost?) → a THREE.Group, standing at the origin (ghost: 'ok' | 'no' — drawn as a light outline of itself, while it is being placed)
import * as THREE from 'three';
import { campfire } from './fire-view.js';
import { kit } from './models/kit.js';
import { PIECE_MODELS } from './models/pieces.js';
import { drawn } from './models/draw.js';
import { HOME_MODELS } from './models/home.js';

const GHOST = { ok: new THREE.MeshBasicMaterial({ color: 0x4de2ff, transparent: true, opacity: 0.55, depthWrite: false }), no: new THREE.MeshBasicMaterial({ color: 0xff4f7b, transparent: true, opacity: 0.55, depthWrite: false }) };
const FRAME = { ok: new THREE.MeshBasicMaterial({ color: 0x4de2ff }), no: new THREE.MeshBasicMaterial({ color: 0xff4f7b }) };   // (the edges of a block, through one's own eyes: nothing of the block itself, which would fill the view)
const built = new Map();   // id → its shapes, worked out once (a piece is drawn afresh from them every time: each its own to dispose of)

export function pieceOf(id, ghost = null) {
    if (!PIECE_MODELS[id]) return new THREE.Group();
    if (!built.has(id)) { const k = kit(['solid']); PIECE_MODELS[id](k); built.set(id, k); }
    const { group, parts } = drawn(built.get(id), { ghost: !!ghost });
    if (!ghost && id === 'firering') {
        group.remove(parts.fire);
        parts.fire.geometry.dispose();
        parts.fire = campfire();
        group.add(parts.fire);
    }
    group.userData.parts = parts;   // (by layer: a fire's flames are put out by hiding its 'fire', 'glow' and 'pool')
    if (ghost) { paintGhost(group, ghost); group.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = false; }); }
    return group;
}
// A block of the land, while it is pointed at: to be set down, or dug away.
// (fill: the whole of it, lightly — from above; frame: its twelve edges — through one's own eyes. main.js shows the one or the other.)
export function blockGhost() {
    const g = new THREE.Group(), fill = new THREE.Mesh(new THREE.BoxGeometry(1.03, 1.03, 1.03), GHOST.no), frame = new THREE.Group(), S = 1.012, T = 0.028;
    fill.name = 'fill'; frame.name = 'frame'; frame.visible = false;
    for (const axis of [0, 1, 2]) for (const a of [-1, 1]) for (const b of [-1, 1]) {
        const size = [T, T, T], at = [0, 0, 0], [u, v] = [0, 1, 2].filter(k => k !== axis);
        size[axis] = S + T; at[u] = a * S / 2; at[v] = b * S / 2;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(...size), FRAME.no);
        bar.position.set(...at); bar.userData.frame = true;
        frame.add(bar);
    }
    g.add(fill, frame);
    return g;
}
// A piece of furniture, while it is being set down in a house (furnish.js): as big as it is, and no more than that.
export function furnitureGhost(kind) {
    const k = kit(['solid', 'glow']);
    HOME_MODELS[kind]?.(k, 1);
    const { group } = drawn(k, { ghost: true });
    paintGhost(group, 'no'); group.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = false; });
    return group;
}
export const paintGhost = (group, ghost) => group.traverse((m) => { if (m.isMesh) m.material = (m.userData.frame ? FRAME : GHOST)[ghost]; });
