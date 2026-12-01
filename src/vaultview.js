// A vault (vault.js), as it is seen: Orrery's black stone, a metre at a time — the floor in slabs, the walls up to a
// ceiling, a line of cold cyan cut along them at shoulder height; packed earth where it has not been dug through; the
// door, a slab of dark metal that sinks into the floor while it is held open; the plates, that go down and light up
// under weight; the blocks, with a mark cut in their tops, sliding as they are pushed; the stand, and what it holds;
// the stair up, lit. Flat colours and crisp edges — nothing soft. And the stair down into it, out in the country.
//
//   const view = vaultView(v, origin)       origin: [x, y, z] where the vault's (0, 0) lies in the world
//   view.group
//   view.update(state, open, pressed, seconds, { taken, ball })   each frame: doors, plates, blocks, the stand — and the stone
//                                           ball (a physics.js body, in the vault's metres) — as they are
//   view.lamps                              [x, y, z]: where its lights hang (main.js lights them: fireLights)
//   view.dispose()
//   stairOf()                               → a THREE.Group: the stair down, as it stands in the country (its front −z)
import * as THREE from 'three';
import { WALL, DEEP, beamOf, bowlAt, BALL_R, CUP_R } from './vault.js';
import { dress } from './vaultdecor.js';
import { bevelBox } from './bevel.js';
import { deepDress } from './deepview.js';

const C = { floor: 0x30353c, floor2: 0x2a2f35, wall: 0x22262c, wall2: 0x262b31, ceil: 0x15181c, line: 0x4de2ff, earth: 0x6b4f35, earth2: 0x5c432c, door: 0x3a4149, plate: 0x4a525c, block: 0x7d8189, block2: 0x6f737a, stand: 0x3a4048, stair: 0x1d2126 };
const lit = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const key = (x, z) => `${x},${z}`;
// The marks of the Lamp Hall, cut in flat lines, half a metre across, in their own plane (x, y): the crescent, the
// star, the ring with rays.
function glyphOf(name, material) {
    const g = new THREE.Group(), bar = (w, h, x, y, turn = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), material); m.position.set(x, y, 0); m.rotation.z = turn; g.add(m); };
    if (name === 'moon') g.add(new THREE.Mesh(new THREE.RingGeometry(0.15, 0.21, 20, 1, 0.9, 3.9), material));
    if (name === 'star') { bar(0.46, 0.05, 0, 0, 0); bar(0.46, 0.05, 0, 0, Math.PI / 2); bar(0.3, 0.04, 0, 0, Math.PI / 4); bar(0.3, 0.04, 0, 0, -Math.PI / 4); }
    if (name === 'sun') { g.add(new THREE.Mesh(new THREE.RingGeometry(0.09, 0.13, 20), material)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; bar(0.08, 0.035, Math.cos(a) * 0.19, Math.sin(a) * 0.19, a); } }
    g.traverse(o => { if (o.isMesh) o.material.side = THREE.DoubleSide; });
    return g;
}
// A brazier's flame: three tongues crossed, deep orange to pale — flat colour.
function flameOf() {
    const pos = [], col = [], ROOT = [1, 0.32, 0.06], MID = [1, 0.6, 0.14], TIP = [1, 0.92, 0.55];
    for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI, dx = Math.cos(a) * 0.22, dz = Math.sin(a) * 0.22;
        for (const [p, c] of [[[-dx, 0, -dz], ROOT], [[dx, 0, dz], ROOT], [[dx * 0.6, 0.3, dz * 0.6], MID], [[-dx, 0, -dz], ROOT], [[dx * 0.6, 0.3, dz * 0.6], MID], [[-dx * 0.6, 0.3, -dz * 0.6], MID], [[-dx * 0.6, 0.3, -dz * 0.6], MID], [[dx * 0.6, 0.3, dz * 0.6], MID], [[0, 0.75, 0], TIP]]) { pos.push(...p); col.push(...c); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }));
}

export function vaultView(v, origin) {
    const group = new THREE.Group(), [ox, oy, oz] = origin, geos = [], mats = [];
    group.position.set(ox, oy, oz);
    const box = (w, h, d) => bevelBox(w, h, d);   // (bevelled, and shared: bevel.js keeps them)
    const mat = (m) => { mats.push(m); return m; };
    const M = { floor: mat(lit(C.floor)), floor2: mat(lit(C.floor2)), wall: mat(lit(C.wall)), wall2: mat(lit(C.wall2)), ceil: mat(lit(C.ceil)), line: mat(glow(C.line)), lineDim: mat(glow(0x1d5f6e)), earth: mat(lit(C.earth)), earth2: mat(lit(C.earth2)), door: mat(lit(C.door)), plate: mat(lit(C.plate)), plateOn: mat(glow(C.line)), block: mat(lit(C.block)), stand: mat(lit(C.stand)), stair: mat(lit(C.stair)), cell: mat(glow(0x7ff0ff)) };
    const add = (geo, m, x, y, z, shadow = true) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = shadow; group.add(mesh); return mesh; };
    const walkable = (c) => c && !'#LGTK|MZOQYUNmnqo'.includes(c);
    const caches = new Map();   // where a cache stands → its lid (opened: up)
    const cellBy = new Map();   // where the cell can be: a relay's socket, the floor where it lay → its drawing there
    const SILVER = mat(lit(0xc9d2da)), AMBER = mat(glow(0xffb347)), RECEIVER = mat(glow(0x1d5f6e)), BEAM_C = mat(glow(0x7ff0ff)), BEAM_A = mat(glow(0xffb347));
    const mirrorBy = new Map(); let receiver = null; const beamGroup = new THREE.Group(); group.add(beamGroup); let beamKey = '';
    const chasmy = (c) => c === 'X' || c === 'f' || c === 'W';
    const STRAW = mat(lit(0xc9ad5c)), STRAW2 = mat(lit(0xb3984a)), STUBBLE = mat(lit(0x8f8a5a)), CHAR = mat(lit(0x221e1a)), PLANK = mat(lit(0x8a6238)), ROPE = mat(lit(0x6b5638)), OILY = mat(lit(0x3b2d20)), IRON = mat(lit(0x3a3e45)), DARK = mat(lit(0x0c0e11));
    const hayBy = new Map(), woodBy = new Map(), flameBy = new Map();
    const flameAt = (k, x, y, z) => { const f = flameOf(); f.position.set(x, y, z); f.visible = false; group.add(f); flameBy.set(k, f); };
    const warm = mat(glow(0xffa64a)), braziers = new Map(), marks = new Map(), BRASS = mat(lit(0x9a7a44));
    let torch = null;
    const torchLike = new Map();
    const SLAB = box(1, 0.2, 1), COLUMN = box(1, WALL, 1), LINE_X = box(1.002, 0.05, 0.03), LINE_Z = box(0.03, 0.05, 1.002);
    const earthBy = new Map(), doorBy = new Map(), plateBy = new Map(), lamps = [], fakeBy = new Map(), leverBy = new Map();
    const LEVER_ON = mat(glow(0xffc46b)), LEVER_OFF = mat(lit(0x2a2f33));
    for (const [k, c] of v.cells) {
        const [x, z] = k.split(',').map(Number), cx = x + 0.5, cz = z + 0.5;
        if (c === 'G' || c === 'T') {   // a wall with something on its face: the marks of the order; a torch in its bracket
            add(COLUMN, M.wall2, cx, WALL / 2, cz);
            const [dx, dz] = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dz]) => walkable(v.cells.get(key(x + dx, z + dz)))) ?? [0, 1];
            if (c === 'G' && v.marks?.[k]) { const gl = glyphOf(v.marks[k], M.line.clone()); mats.push(...gl.children.map(m => m.material)); gl.position.set(cx + dx * 0.512, 2.1, cz + dz * 0.512); gl.rotation.y = Math.atan2(dx, dz); group.add(gl); marks.set(v.marks[k], gl); }
            if (c === 'T') { add(box(0.08, 0.3, 0.2), M.door, cx + dx * 0.56, 1.5, cz + dz * 0.56, false); torch = add(box(0.07, 0.55, 0.07), M.earth, cx + dx * 0.62, 1.75, cz + dz * 0.62, false); const tip = add(box(0.1, 0.12, 0.1), warm, 0, 0.32, 0, false); torch.add(tip); }
            continue;
        }
        if (c === 'L') {   // a brazier: a pedestal of black stone, its mark on each side, an iron bowl, and — lit — fire
            const ground = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => v.cells.get(key(x + dx, z + dz)) === 'H') ? 2 : 0;   // (one on a ledge stands on the ledge's stone)
            add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz);   // (the floor under it)
            if (ground) add(box(1, ground, 1), M.floor2, cx, ground / 2 - 0.1, cz);
            add(box(0.7, 0.95, 0.7), M.stand, cx, ground + 0.475, cz);
            add(new THREE.CylinderGeometry(0.42, 0.3, 0.22, 10), M.door, cx, ground + 1.06, cz);
            { const rim = add(new THREE.TorusGeometry(0.43, 0.035, 4, 12), BRASS, cx, ground + 1.17, cz, false); rim.rotation.x = Math.PI / 2; }   // (its rim: a ring, the bowl open inside it)
            for (const a of [0, 1, 2, 3]) add(box(0.06, 0.3, 0.06), BRASS, cx + Math.cos(a * Math.PI / 2 + 0.785) * 0.32, ground + 0.98, cz + Math.sin(a * Math.PI / 2 + 0.785) * 0.32, false);   // (and its ribs)
            const glyph = v.lamps?.[k], g = { flame: flameOf(), marks: [] };
            g.flame.position.set(cx, ground + 1.15, cz); g.flame.visible = false; group.add(g.flame);
            for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const gl = glyphOf(glyph, M.line.clone()); gl.scale.setScalar(0.6); gl.position.set(cx + dx * 0.356, ground + 0.55, cz + dz * 0.356); gl.rotation.y = Math.atan2(dx, dz); group.add(gl); g.marks.push(gl); }
            braziers.set(glyph, g);
            continue;
        }
        if (c === 'U') {   // a cache: a chest of dark-banded wood against the wall, its lid on a hinge
            add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz);
            add(box(0.86, 0.52, 0.56), M.earth, cx, 0.26, cz);
            for (const bx of [-0.3, 0.3]) add(box(0.06, 0.54, 0.58), M.door, cx + bx, 0.27, cz);
            const lid = new THREE.Group(); const top = new THREE.Mesh(box(0.88, 0.1, 0.58), M.earth2); top.position.set(0, 0.05, 0.29); top.castShadow = true; const band = new THREE.Mesh(box(0.06, 0.12, 0.6), M.door); band.position.set(0.3, 0.05, 0.29); const band2 = band.clone(); band2.position.x = -0.3; const lock = new THREE.Mesh(box(0.1, 0.1, 0.04), BRASS); lock.position.set(0, -0.02, 0.59); lid.add(top, band, band2, lock);
            const wallSouth = v.cells.get(key(x, z + 1)) === '#';
            lid.position.set(cx, 0.52, cz + (wallSouth ? 0.29 : -0.29)); lid.rotation.order = 'YXZ'; lid.rotation.y = wallSouth ? Math.PI : 0; group.add(lid); caches.set(k, lid);
            continue;
        }
        if (c === 'N' || c === 'm') { add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz); continue; }   // (the Deep's machines: deepview.js)
        if (c === 'V') {   // a stair down: a square of dark, its steps going down into it, its edge lit
            add(box(1, 0.02, 1), mat(glow(0x05070a)), cx, 0.005, cz, false);
            for (let i = 0; i < 3; i++) add(box(0.9, 0.05, 0.26), M.stair, cx, -0.12 - i * 0.18, cz - 0.3 + i * 0.28, false);
            for (const [dx, dz] of [[0, -0.5], [0, 0.5]]) add(box(1.02, 0.03, 0.05), M.line, cx + dx, 0.02, cz + dz, false);
            for (const dx of [-0.5, 0.5]) add(box(0.05, 0.03, 1.02), M.line, cx + dx, 0.02, cz, false);
            lamps.push([ox + cx, oy + 1.4, oz + cz, 0x8ff3ff]);
            continue;
        }
        if (c === 'Y') {   // a relay: a pedestal, a socket of dark metal on it, lit when the cell is in it
            add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz);
            add(box(0.6, 1.0, 0.6), M.stand, cx, 0.5, cz);
            add(box(0.4, 0.12, 0.4), M.door, cx, 1.06, cz);
            const socket = add(box(0.62, 0.03, 0.62), M.lineDim, cx, 1.005, cz, false);
            const cellIn = add(box(0.16, 0.32, 0.16), M.cell, cx, 1.28, cz, false);
            cellBy.set(k, { cell: cellIn, socket });
            continue;
        }
        if (c === 'C') {   // where the cell lies, on the floor
            add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz);
            const cellOn = add(box(0.16, 0.32, 0.16), M.cell, cx, 0.16, cz, false);
            cellBy.set(k, { cell: cellOn });
            continue;
        }
        if (c === 'M' || c === 'Z' || c === 'O') {   // a mirror, the lens, the receiver: each on a pedestal of black stone
            add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz);
            add(box(0.5, 0.8, 0.5), M.stand, cx, 0.4, cz);
            if (c === 'M') {   // a plate of silver in a frame of dark metal, turning on a pivot
                const g = new THREE.Group(); const plate = new THREE.Mesh(box(0.86, 0.9, 0.05), SILVER); plate.castShadow = true; const back = new THREE.Mesh(box(0.9, 0.94, 0.03), M.door); back.position.z = -0.04; g.add(plate, back);
                for (const [w, h, px, py] of [[1.0, 0.07, 0, 0.5], [1.0, 0.07, 0, -0.5], [0.07, 1.07, 0.5, 0], [0.07, 1.07, -0.5, 0]]) { const bar = new THREE.Mesh(box(w, h, 0.09), M.door); bar.position.set(px, py, 0); g.add(bar); }
                const pin = new THREE.Mesh(box(0.08, 0.2, 0.08), M.stand); pin.position.y = -0.6; g.add(pin);
                const edge = new THREE.Mesh(box(0.9, 0.02, 0.06), M.lineDim); edge.position.y = -0.47; g.add(edge);
                g.position.set(cx, 1.3, cz); group.add(g); mirrorBy.set(k, g);
            }
            if (c === 'Z') add(box(0.36, 0.5, 0.36), AMBER, cx, 1.3, cz, false);
            if (c === 'O') { receiver = add(new THREE.TorusGeometry(0.26, 0.06, 6, 16), RECEIVER, cx, 1.3, cz, false); }
            continue;
        }
        if (c === 'Q') {   // the wall the light comes in through: a square of it lit
            add(COLUMN, M.wall2, cx, WALL / 2, cz);
            add(box(0.04, 0.3, 0.3), BEAM_C, cx + 0.52, 1.3, cz, false);
            continue;
        }
        if (c === 'x') {   // a square of the floor that is not there: drawn as the rest are — and the chasm under it, for when it is gone
            fakeBy.set(k, add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz));
            add(SLAB, DARK, cx, DEEP - 0.1, cz, false);
            for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = v.cells.get(key(x + dx, z + dz)); if (n && n !== 'x' && !chasmy(n) && n !== '#') add(box(dx ? 0.04 : 1, -DEEP, dz ? 0.04 : 1), M.wall, cx + dx * 0.5, DEEP / 2, cz + dz * 0.5); }
            continue;
        }
        if (c === 'n') {   // a culvert: the wall over an arch low in it, the ball's way through — too low for anyone; its lip lit
            const along = v.cells.get(key(x, z - 1)) === '#' || v.cells.get(key(x, z + 1)) === '#';   // (the wall runs along z: through it is along x)
            const LOW = 0.78;
            add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz);
            add(box(1, WALL - LOW, 1), (x + z) % 2 ? M.wall : M.wall2, cx, LOW + (WALL - LOW) / 2, cz);
            for (const s of [-1, 1]) add(box(along ? 1 : 0.07, LOW, along ? 0.07 : 1), M.wall2, cx + (along ? 0 : s * 0.465), LOW / 2, cz + (along ? s * 0.465 : 0));
            for (const s of [-1, 1]) add(along ? LINE_Z : LINE_X, M.line, cx + (along ? s * 0.501 : 0), LOW + 0.03, cz + (along ? 0 : s * 0.501), false);
            continue;
        }
        if (c === 'i') {   // a stile: a post in a gap in the wall, room for one sideways either side of it, not for the ball
            const along = v.cells.get(key(x, z - 1)) === '#' || v.cells.get(key(x, z + 1)) === '#';
            add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz);
            add(box(0.12, 1.5, 0.12), IRON, cx, 0.75, cz); add(box(0.18, 0.08, 0.18), BRASS, cx, 1.52, cz, false);
            for (const s of [-1, 1]) add(box(along ? 0.12 : 0.2, 1.5, along ? 0.2 : 0.12), IRON, cx + (along ? 0 : s * 0.4), 0.75, cz + (along ? s * 0.4 : 0));
            add(box(along ? 0.05 : 1, 0.04, along ? 1 : 0.05), M.lineDim, cx, 1.55, cz, false);
            continue;
        }
        if (c === 'q' || c === 'o') continue;   // (the bowl: drawn whole, below)
        if (c === 'b') {   // the ball's dish: a ring of brass sunk in the floor
            add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz);
            const ring = add(new THREE.TorusGeometry(0.34, 0.04, 4, 16), BRASS, cx, 0.01, cz, false); ring.rotation.x = Math.PI / 2;
            continue;
        }
        if (c === 'J') {   // a lever: a post with a lamp on it, the handle at its side
            add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz);
            add(box(0.5, 0.14, 0.5), M.door, cx, 0.07, cz); add(box(0.24, 1.0, 0.24), M.wall2, cx, 0.6, cz);
            const lamp = add(box(0.3, 0.16, 0.3), LEVER_OFF, cx, 1.2, cz, false); add(box(0.36, 0.04, 0.36), BRASS, cx, 1.1, cz);
            const handle = new THREE.Group(); handle.position.set(cx, 0.75, cz + 0.14); const bar = new THREE.Mesh(box(0.05, 0.42, 0.05), IRON); bar.position.y = 0.2; const knob = new THREE.Mesh(box(0.1, 0.1, 0.1), BRASS); knob.position.y = 0.42; handle.add(bar, knob); group.add(handle);
            leverBy.set(k, { lamp, handle });
            continue;
        }
        if (chasmy(c)) {   // the chasm: a dark floor far down, and its sides lined where it meets the floor
            add(SLAB, DARK, cx, DEEP - 0.1, cz, false);
            for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = v.cells.get(key(x + dx, z + dz)); if (n && !chasmy(n) && n !== '#') add(box(dx ? 0.04 : 1, -DEEP, dz ? 0.04 : 1), M.wall, cx + dx * 0.5, DEEP / 2, cz + dz * 0.5); }
            if (c === 'W') {   // a bridge of planks, a rope either side on posts
                const g = new THREE.Group();
                for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(box(0.92, 0.07, 0.22), PLANK); p.position.set(0, -0.035, -0.375 + i * 0.25); p.castShadow = p.receiveShadow = true; g.add(p); }
                for (const sx of [-0.46, 0.46]) { const rope = new THREE.Mesh(box(0.04, 0.04, 1.02), ROPE); rope.position.set(sx, 0.9, 0); g.add(rope); const post = new THREE.Mesh(box(0.06, 0.95, 0.06), PLANK); post.position.set(sx, 0.45, 0); g.add(post); }
                g.position.set(cx, 0, cz); group.add(g); woodBy.set(k, g); flameAt(k, cx, 0, cz);
            }
            if (c === 'f') { const rope = add(box(0.08, 0.08, 1.02), OILY, cx, -0.3, cz); woodBy.set(k, rope); flameAt(k, cx, -0.35, cz); }
            continue;
        }
        if (c === '|') {   // bars: iron rods from floor to ceiling, a hand's breadth apart
            add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz);
            for (let i = 0; i < 5; i++) for (const along of [0, 1]) { const o = -0.4 + i * 0.2; add(box(0.04, WALL, 0.04), IRON, cx + (along ? o : 0), WALL / 2, cz + (along ? 0 : o)); }
            continue;
        }
        if (c === 'K') {   // a wall, and on its face a sickle in a rack
            add(COLUMN, M.wall2, cx, WALL / 2, cz);
            const [dx, dz] = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dz]) => walkable(v.cells.get(key(x + dx, z + dz)))) ?? [0, -1];
            const g = new THREE.Group(); const handle = new THREE.Mesh(box(0.05, 0.32, 0.05), PLANK); handle.position.y = -0.1; const blade = new THREE.Mesh(box(0.04, 0.05, 0.3), M.block); blade.position.set(0, 0.08, 0.12); const tip = new THREE.Mesh(box(0.04, 0.12, 0.05), M.block); tip.position.set(0, 0.0, 0.26); g.add(handle, blade, tip);
            g.position.set(cx + dx * 0.56, 1.4, cz + dz * 0.56); g.rotation.y = Math.atan2(dx, dz) + Math.PI / 2; group.add(g); torchLike.set('sickle', g);
            continue;
        }
        if (c === 'h') {   // dry hay standing on the floor — cut, stubble; burnt, black
            add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz);
            const tufts = new THREE.Group();
            for (let i = 0; i < 6; i++) { const a = ((x * 7 + z * 13 + i * 5) % 11) / 11, b = ((x * 3 + z * 17 + i * 7) % 13) / 13; for (const turn of [0, Math.PI / 2]) { const blade = new THREE.Mesh(box(0.3, 0.55 + 0.25 * a, 0.02), i % 2 ? STRAW : STRAW2); blade.position.set(-0.3 + a * 0.6, 0.3 + 0.12 * a, -0.3 + b * 0.6); blade.rotation.y = turn + a; blade.castShadow = true; tufts.add(blade); } }
            tufts.position.set(cx, 0, cz); group.add(tufts);
            const stubble = add(box(0.94, 0.08, 0.94), STUBBLE, cx, 0.04, cz, false); stubble.visible = false;
            const char = add(box(0.98, 0.03, 0.98), CHAR, cx, 0.015, cz, false); char.visible = false;
            hayBy.set(k, { tufts, stubble, char }); flameAt(k, cx, 0, cz);
            continue;
        }
        if (c === 'H') {   // a ledge: two metres of black stone, its edge lined
            add(box(1, 2, 1), (x + z) % 2 ? M.floor : M.floor2, cx, 1 - 0.1, cz);
            for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = v.cells.get(key(x + dx, z + dz)); if (n && n !== 'H' && walkable(n)) add(dx ? LINE_Z : LINE_X, M.lineDim, cx + dx * 0.501, 1.86, cz + dz * 0.501, false); }
            continue;
        }
        if (c === '#') {   // a wall: only where it faces something one can stand in
            const faces = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dz]) => { const n = v.cells.get(key(x + dx, z + dz)); return walkable(n) || (!!n && 'UNmqo'.includes(n)); });
            if (!faces.length) continue;
            add(COLUMN, (x + z) % 2 ? M.wall : M.wall2, cx, WALL / 2, cz);
            for (const [dx, dz] of faces) add(dx ? LINE_Z : LINE_X, (x * 7 + z * 3) % 5 ? M.lineDim : M.line, cx + dx * 0.501, 1.55, cz + dz * 0.501, false);
            continue;
        }
        add(SLAB, (x + z) % 2 ? M.floor : M.floor2, cx, -0.1, cz);
        if (c === 'S') { const e = add(COLUMN, (x + z) % 2 ? M.earth : M.earth2, cx, WALL / 2, cz); earthBy.set(k, e); }
        if (c === 'D') doorBy.set(k, add(box(1, WALL, 0.3), M.door, cx, WALL / 2, cz));
        if (c === 'P') { const p = add(box(0.82, 0.08, 0.82), M.plate, cx, 0.04, cz); plateBy.set(k, p); }
        if (c === 'E') {   // the stair up: steps rising south, lit at their edge
            for (let i = 0; i < 4; i++) { add(box(1, 0.25 * (i + 1), 0.25), M.stair, cx, 0.125 * (i + 1), z + 0.625 + i * 0.25 - 0.5 + 0.5); add(LINE_X, M.line, cx, 0.25 * (i + 1) + 0.01, z + 0.5 + i * 0.25 - 0.125 + 0.5 - 0.5, false); }
            lamps.push([ox + cx, oy + 2.6, oz + cz - 1]);
        }
        if (c === 'R') {
            add(box(0.6, 0.9, 0.6), M.stand, cx, 0.45, cz);
            lamps.push([ox + cx, oy + 2.8, oz + cz]);
        }
    }
    // the pictures of the ways over the chasm (shrines.js path): on the west wall, a square for each square of the field,
    // lit where there is floor — turned half round, as it would be seen from the far side
    for (const m of v.murals ?? []) {
        const f = m.field, S = 0.13, wx = m.wall[0] + 1.14, wz = m.wall[1] + 0.5, high = 1.75;
        add(box(0.04, f.h * S + 0.16, f.w * S + 0.16), M.door, wx - 0.02, high, wz, false);
        const safe = new Set(m.safe);
        for (let u = 0; u < f.w; u++) for (let w = 0; w < f.h; w++) {
            const fx = m.turned ? f.x0 + f.w - 1 - u : f.x0 + u, fz = m.turned ? f.z0 + f.h - 1 - w : f.z0 + w;
            add(box(0.03, S * 0.8, S * 0.8), safe.has(key(fx, fz)) ? M.line : M.lineDim, wx + 0.01, high + ((f.h - 1) / 2 - w) * S, wz + (u - (f.w - 1) / 2) * S, false);
        }
    }
    // the bowl: the floor of the cup's room falling away to the cup, in facets; the cup a hole with a brass lip, lit when
    // the ball is in it
    let cupLip = null;
    {
        const q = [...v.cells].filter(([, c]) => c === 'q' || c === 'o').map(([k]) => k.split(',').map(Number));
        if (q.length) {
            const x0 = Math.min(...q.map(p => p[0])), x1 = Math.max(...q.map(p => p[0])) + 1, z0 = Math.min(...q.map(p => p[1])), z1 = Math.max(...q.map(p => p[1])) + 1;
            const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, (x1 - x0) * 3, (z1 - z0) * 3).rotateX(-Math.PI / 2), p = g.attributes.position;
            for (let j = 0; j < p.count; j++) { const wx = p.getX(j) + (x0 + x1) / 2, wz = p.getZ(j) + (z0 + z1) / 2; p.setY(j, bowlAt(v, wx, wz)); }
            g.computeVertexNormals(); geos.push(g);
            add(g, M.floor2, (x0 + x1) / 2, 0, (z0 + z1) / 2);
            const o = [...v.cells].find(([, c]) => c === 'o')[0].split(',').map(n => Number(n) + 0.5), y = bowlAt(v, o[0], o[1]);
            const hole = add(new THREE.CircleGeometry(CUP_R, 16).rotateX(-Math.PI / 2), DARK, o[0], y + 0.012, o[1], false);
            cupLip = add(new THREE.TorusGeometry(CUP_R + 0.03, 0.035, 4, 16), BRASS, o[0], y + 0.02, o[1], false); cupLip.rotation.x = Math.PI / 2;
            hole.userData.cup = true;
            for (let a = 0; a < 4; a++) { const m = add(box(0.05, 0.01, 0.5), M.lineDim, o[0] + Math.sin(a * Math.PI / 2) * 0.62, y + 0.06, o[1] + Math.cos(a * Math.PI / 2) * 0.62, false); m.rotation.y = a * Math.PI / 2; m.rotation.x = 0; }
        }
    }
    // the stone ball: grey faces, and a band of cyan round it (so that it can be seen to roll)
    let ballMesh = null;
    const ballDrawn = (r) => {
        const geo = new THREE.IcosahedronGeometry(r, 2).toNonIndexed(), p = geo.attributes.position, col = [], c3 = new THREE.Color();
        for (let f = 0; f < p.count / 3; f++) { const cy = (p.getY(f * 3) + p.getY(f * 3 + 1) + p.getY(f * 3 + 2)) / 3; c3.setHex(Math.abs(cy) < r * 0.16 ? 0x4de2ff : f % 3 ? 0x7d8189 : 0x6f737a); for (let k = 0; k < 3; k++) col.push(c3.r, c3.g, c3.b); }
        geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geos.push(geo);
        const m = new THREE.Mesh(geo, mat(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }))); m.castShadow = m.receiveShadow = true; group.add(m); return m;
    };
    // what makes it a place and not boxes (vaultdecor.js)
    const dressed = dress(v, { walkable }); group.add(dressed);
    const deep = v.rooms ? deepDress(v, dressed, { box, mat, lit, glow, WALL }) : null;
    if (deep) group.add(deep.group);
    // the ceiling, over all of it — facing down only: seen from inside it is a ceiling, from above it is not there (the rooms cut open, to look down into)
    { const g = new THREE.PlaneGeometry(v.w, v.d).rotateX(Math.PI / 2); geos.push(g); add(g, M.ceil, v.w / 2, WALL, v.d / 2); }
    // the main room's light, over its middle (the plates' room: the widest)
    const plates = [...plateBy.keys()].map(k => k.split(',').map(Number));
    if (plates.length) lamps.push([ox + plates[0][0] + 0.5, oy + 3, oz + plates[0][1] + 1.5]);
    // what the stand holds: a cell, turning
    const prize = add(box(0.18, 0.3, 0.18), M.cell, 0, 1.15, 0, false);
    { const r = [...v.cells].find(([, c]) => c === 'R'); if (r) { const [x, z] = r[0].split(',').map(Number); prize.position.set(x + 0.5, 1.15, z + 0.5); } else prize.visible = false; }
    // the blocks: a cube each, its top cut with the mark of a square on a smaller one
    const blocks = [], BLOCK = box(0.96, 0.96, 0.96), MARK = box(0.5, 0.02, 0.5), MARK2 = box(0.26, 0.03, 0.26);
    const blockMesh = () => { const g = new THREE.Group(); const b = new THREE.Mesh(BLOCK, M.block); b.castShadow = b.receiveShadow = true; b.position.y = 0.48; const m1 = new THREE.Mesh(MARK, M.lineDim); m1.position.y = 0.965; const m2 = new THREE.Mesh(MARK2, M.line); m2.position.y = 0.975; g.add(b, m1, m2); group.add(g); return g; };
    let time = 0;
    function update(state, open, pressed, seconds, { taken = false, torchTaken = false, sickleTaken = false, inside = true, ball = null } = {}) {
        if (ball) { ballMesh ??= ballDrawn(BALL_R); ballMesh.position.set(ball.at[0], ball.at[1], ball.at[2]); ballMesh.quaternion.fromArray(ball.turn); }
        if (cupLip) cupLip.material = state.cup ? M.line : BRASS;
        for (const m of dressed.children) if (m.userData.overhead) m.visible = inside;
        time += seconds;
        if (deep) { deep.update(state, seconds, time); for (const m of deep.group.children) if (m.userData.overhead) m.visible = inside; }
        const lit = new Set(state.lit ?? []);
        for (const [glyph, g] of braziers) { g.flame.visible = lit.has(glyph); if (g.flame.visible) g.flame.scale.set(1, 0.85 + 0.15 * Math.sin(time * 9 + glyph.length), 1); for (const m of g.marks) m.children.forEach(c => c.material.color.setHex(lit.has(glyph) ? 0xffa64a : C.line)); }
        for (const [glyph, gl] of marks) gl.children.forEach(c => c.material.color.setHex(lit.has(glyph) ? 0xffa64a : C.line));
        if (torch) torch.visible = !torchTaken;
        const fire = state.fire ?? { burning: new Set(), burnt: new Set() }, mown = state.mown ?? new Set();
        for (const [k, h] of hayBy) { const burnt = fire.burnt.has(k); h.tufts.visible = !burnt && !mown.has(k) && !fire.burning.has(k); h.stubble.visible = !burnt && mown.has(k); h.char.visible = burnt || fire.burning.has(k); }
        for (const [k, w] of woodBy) w.visible = !fire.burnt.has(k);
        for (const [k, f] of flameBy) { f.visible = fire.burning.has(k); if (f.visible) f.scale.set(1.2, 0.8 + 0.35 * Math.abs(Math.sin(time * 8 + k.length * 3)), 1.2); }
        const sickle = torchLike.get('sickle'); if (sickle) sickle.visible = !sickleTaken;
        for (const [k, t] of fakeBy) t.visible = !state.crumbled?.has(k);
        if (v.levers) { const bits = state.levers ?? v.levers.start; v.levers.at.forEach((k, i) => { const l = leverBy.get(k); if (!l) return; const on = !!(bits >> i & 1); l.lamp.material = on ? LEVER_ON : LEVER_OFF; l.handle.rotation.x += ((on ? -0.6 : 0.6) - l.handle.rotation.x) * Math.min(1, seconds * 10); }); }
        for (const [k, lid] of caches) { const want = (state.opened ?? new Set()).has(k) ? -1.1 : 0; lid.rotation.x += (want - lid.rotation.x) * Math.min(1, seconds * 6); }
        for (const [k, p] of cellBy) { p.cell.visible = state.cell === k; if (p.socket) p.socket.material = state.cell === k ? M.line : M.lineDim; }
        for (const [k, g] of mirrorBy) { const want = (state.mirrors?.[k] ?? '/') === '/' ? Math.PI / 4 : -Math.PI / 4; g.rotation.y += (want - g.rotation.y) * Math.min(1, seconds * 8); }
        if (v.emit) {   // the beam: a bar of light from square to square, cold until the lens, amber after it
            const b = beamOf(v, state), k = JSON.stringify(b.path);
            if (k !== beamKey) {
                beamKey = k;
                for (const m of [...beamGroup.children]) { beamGroup.remove(m); m.geometry.dispose(); }
                let [px, pz] = v.emit.at.split(',').map(Number);
                for (const [x, z, colour] of b.path) {
                    const dx = x - px, dz = z - pz, m = new THREE.Mesh(new THREE.BoxGeometry(dx ? 1.02 : 0.05, 0.05, dz ? 1.02 : 0.05), colour === 'amber' ? BEAM_A : BEAM_C);
                    m.position.set((px + x) / 2 + 0.5, 1.3, (pz + z) / 2 + 0.5); beamGroup.add(m); px = x; pz = z;
                }
            }
            if (receiver) receiver.material = b.hit === 'amber' ? AMBER : b.hit === 'cyan' && Math.sin(time * 14) > 0 ? BEAM_C : RECEIVER;
        }
        for (const [k, e] of earthBy) e.visible = !state.dug.has(k);
        for (const [k, d] of doorBy) { const want = open.has(k) ? -WALL / 2 + 0.05 : WALL / 2; d.position.y += (want - d.position.y) * Math.min(1, seconds * 6); }   // (it sinks into the floor while held open)
        for (const [k, p] of plateBy) { const on = pressed.has(k); p.material = on ? M.plateOn : M.plate; p.position.y = on ? 0.015 : 0.04; }
        while (blocks.length < state.blocks.length) blocks.push(blockMesh());
        state.blocks.forEach(([x, z], i) => { const g = blocks[i], tx = x + 0.5, tz = z + 0.5; if (g.userData.set) { g.position.x += (tx - g.position.x) * Math.min(1, seconds * 10); g.position.z += (tz - g.position.z) * Math.min(1, seconds * 10); } else { g.position.set(tx, 0, tz); g.userData.set = true; } });
        prize.visible = !taken && [...v.cells.values()].includes('R');
        prize.rotation.y = time * 0.8; prize.position.y = 1.15 + Math.sin(time * 1.6) * 0.04;
    }
    // the lights: the braziers that burn first (warm), then the vault's own (cold)
    const lampsNow = (state) => deep ? [...deep.lamps(origin), ...lamps] : lampsOf(state);
    const lampsOf = (state) => { const fires = [...(state.fire?.burning ?? [])].filter((k, i, all) => i % Math.max(1, Math.floor(all.length / 2)) === 0).slice(0, 2).map(k => { const [x, z] = k.split(',').map(Number); return [ox + x + 0.5, oy + 1.2, oz + z + 0.5, 0xff8a3a]; }); return [...fires, ...[...braziers].filter(([g]) => (state.lit ?? []).includes(g)).map(([, g]) => [ox + g.flame.position.x, oy + g.flame.position.y + 0.6, oz + g.flame.position.z, 0xffa64a]), ...lamps]; };
    return { group, update, lamps, lampsNow, lit: () => (deep ? deep.share() : 1), dispose() { for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); dressed.userData.dispose(); deep?.dispose(); } };
}

// The stair down, as it is found in the country: a lintel of black stone on two posts over steps going down into
// the dark, the cut lines of the vaults along the lintel. Its front, where one goes in, looks along −z.
export function stairOf() {
    const g = new THREE.Group(), stone = lit(C.wall), stone2 = lit(C.wall2), line = glow(C.line), dark = new THREE.MeshBasicMaterial({ color: 0x07090b });
    const add = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(bevelBox(w, h, d, 0.05), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = m !== line && m !== dark; g.add(b); return b; };
    add(0.5, 2.6, 0.6, stone, -1.05, 1.3, 0); add(0.5, 2.6, 0.6, stone, 1.05, 1.3, 0);   // the posts
    add(2.9, 0.5, 0.75, stone2, 0, 2.85, 0);                                          // the lintel
    add(2.2, 0.06, 0.04, line, 0, 2.85, -0.39);                                        // its cut line, lit
    add(0.5, 0.06, 0.04, line, 0, 2.66, -0.39);
    add(1.6, 0.05, 2.4, dark, 0, 0.03, 0.9);                                           // the dark it goes down into
    for (let i = 0; i < 4; i++) add(1.6, 0.12, 0.35, stone2, 0, 0.02 - i * 0.001, -0.25 + i * 0.5);   // the top steps' edges
    add(0.4, 0.9, 2.6, stone, -1.0, 0.45, 1.0); add(0.4, 0.9, 2.6, stone, 1.0, 0.45, 1.0);   // the low walls either side of the way down
    return g;
}
