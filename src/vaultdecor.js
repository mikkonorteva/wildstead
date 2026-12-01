// What makes a vault (vault.js, vaultview.js) a place someone built and then left, and not boxes: its walls dressed — a
// plinth at the foot, a cornice under the ceiling, sunk panels in frames between pilasters, a run of pipe on its
// brackets, here and there a lamp still lit in a slit, a mark cut small, a crack; roots come down through the ceiling
// and moss on the cornice where the damp gets in. Its floor bordered along the walls, an inlay of cold line on some
// slabs, a grating, stones fallen. Beams across the ceiling. The doors framed, the stand stepped.
// All of it the same for everyone (by where it is), flat colours and crisp edges, and drawn as few meshes as there are
// materials (each kind of thing in one).
//
//   dress(v, { walkable })   → a THREE.Group (in the vault's own metres, as vaultview's group)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WALL } from './vault.js';
import { bevelBox } from './bevel.js';

const C = { trim: 0x373d45, trim2: 0x2e333a, panel: 0x1e2227, plinth: 0x2b3036, metal: 0x4a525c, brass: 0x8e6e3e, crack: 0x0d0f12, root: 0x5a4430, moss: 0x48663a, rubble: 0x41464e, rubble2: 0x343940, border: 0x24282e, grate: 0x121417, beam: 0x262a30 };
const GLOW = { line: 0x2a8fa3, lamp: 0x8ff3ff, warm: 0xffc98a };
const hash = (x, z, s) => { let h = Math.imul(x | 0, 73856093) ^ Math.imul(z | 0, 19349663) ^ Math.imul(s | 0, 83492791); h = Math.imul(h ^ (h >>> 13), 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const key = (x, z) => `${x},${z}`;
const SOLID_WALL = new Set(['#', 'G', 'T', 'K', 'Q']);

export function dress(v, { walkable }) {
    const parts = new Map();   // material key → [geometries, placed]
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    const put = (kind, geo, x, y, z, ry = 0, rx = 0, rz = 0) => {
        m4.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), sc);
        const g = geo.clone().applyMatrix4(m4);
        if (!parts.has(kind)) parts.set(kind, []);
        parts.get(kind).push(g);
    };
    const box = (w, h, d) => bevelBox(w, h, d);   // (every edge of it cut back: bevel.js)
    const CYL = new THREE.CylinderGeometry(0.05, 0.05, 1.02, 8).toNonIndexed(); CYL.deleteAttribute('uv');
    // a box on a wall's face: along it (u), up it, out from it — the face of the wall between cell (x, z) and the
    // wall cell beside it (dx, dz), looking back into the room
    const onFace = (x, z, dx, dz) => {
        const cx = x + 0.5 + dx * 0.5, cz = z + 0.5 + dz * 0.5, ux = -dz, uz = dx, nx = -dx, nz = -dz, turn = Math.atan2(nx, nz);
        return (kind, w, h, d, along, up, out, rz = 0) => put(kind, box(w, h, d), cx + ux * along + nx * out, up, cz + uz * along + nz * out, turn, 0, rz);
    };
    const floorish = (c) => (walkable(c) && c !== 'X' && c !== 'f' && c !== 'W' && c !== 'H') || 'MZOYL'.includes(c ?? '#');
    for (const [k, c] of v.cells) {
        const [x, z] = k.split(',').map(Number);
        if (!floorish(c)) continue;
        const cx = x + 0.5, cz = z + 0.5, h = (s) => hash(x, z, s);
        // ---- the walls round it
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const n = v.cells.get(key(x + dx, z + dz));
            if (!SOLID_WALL.has(n)) continue;
            const f = onFace(x, z, dx, dz), fh = (s) => hash(x * 4 + dx + 2, z * 4 + dz + 2, s);
            f('plinth', 1.0, 0.34, 0.09, 0, 0.17, 0.045);                 // the plinth
            f('trim', 1.0, 0.2, 0.14, 0, WALL - 0.22, 0.07);             // the cornice
            f('trim2', 1.0, 0.05, 0.1, 0, WALL - 0.36, 0.05);            // and a fillet under it
            if (n === '#') {   // a sunk panel in its frame
                f('panel', 0.78, 2.6, 0.012, 0, 2.0, 0.006);
                f('trim2', 0.86, 0.07, 0.05, 0, 0.66, 0.025); f('trim2', 0.86, 0.07, 0.05, 0, 3.34, 0.025);
                f('trim2', 0.07, 2.75, 0.05, -0.4, 2.0, 0.025); f('trim2', 0.07, 2.75, 0.05, 0.4, 2.0, 0.025);
            }
            if ((x + z + dx * 3 + dz * 5) % 3 === 0) {   // a pilaster at the panel's edge
                f('trim', 0.26, WALL - 0.55, 0.15, -0.5, (WALL - 0.55) / 2 + 0.34, 0.075);
                f('trim2', 0.36, 0.14, 0.22, -0.5, WALL - 0.36, 0.11); f('trim2', 0.34, 0.12, 0.2, -0.5, 0.4, 0.1);
            }
            if (n === '#' && fh(1) < 0.42) {   // a run of pipe, on brackets
                f('metal', 0.08, 0.16, 0.14, -0.3, 3.08, 0.07); f('metal', 0.08, 0.16, 0.14, 0.3, 3.08, 0.07);
                const cxp = x + 0.5 + dx * 0.5 - dx * 0.15, czp = z + 0.5 + dz * 0.5 - dz * 0.15;
                put('metal', CYL, cxp, 3.12, czp, Math.atan2(-dx, -dz), 0, Math.PI / 2);
                if (fh(2) < 0.3) put('brass', box(0.13, 0.13, 0.13), cxp, 3.12, czp);   // a valve wheel's boss
            }
            if (n === '#' && fh(3) < 0.16) {   // a lamp still lit in its slit
                f('metal', 0.42, 0.14, 0.12, 0, 2.62, 0.06);
                f(fh(4) < 0.5 ? 'warm' : 'lamp', 0.32, 0.045, 0.02, 0, 2.6, 0.125);
            } else if (n === '#' && fh(5) < 0.14) {   // a mark cut small: a square on a smaller square
                f('line', 0.26, 0.26, 0.012, 0, 2.25, 0.014); f('panel', 0.2, 0.2, 0.014, 0, 2.25, 0.016); f('line', 0.12, 0.12, 0.016, 0, 2.25, 0.018);
            }
            if (n === '#' && fh(6) < 0.3) { f('crack', 0.025, 0.9 + fh(7) * 0.8, 0.008, -0.2 + fh(8) * 0.4, 1.2 + fh(9), 0.014, (fh(10) - 0.5) * 0.8); f('crack', 0.02, 0.35, 0.008, -0.05 + fh(8) * 0.4, 0.8 + fh(9), 0.014, 0.9); }
            if (fh(11) < 0.17) {   // roots come down from the ceiling here, and moss on the cornice
                for (let r = 0; r < 3; r++) { const len = 0.5 + fh(12 + r) * 1.1; f('root', 0.035, len, 0.035, -0.3 + r * 0.28 + fh(15 + r) * 0.1, WALL - len / 2, 0.12 + fh(18 + r) * 0.2, (fh(21 + r) - 0.5) * 0.25); }
                f('moss', 0.7, 0.05, 0.16, fh(24) * 0.2 - 0.1, WALL - 0.1, 0.08);
            }
        }
        // ---- the floor
        // (a floor of squares over the chasm, some of them not there: nothing on any of it, or what lies about would tell which)
        const field = c === 'x' || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => v.cells.get(key(x + dx, z + dz)) === 'x');
        if (!field) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (SOLID_WALL.has(v.cells.get(key(x + dx, z + dz)))) put('border', box(dx ? 0.18 : 1, 0.012, dz ? 0.18 : 1), cx + dx * 0.41, 0.006, cz + dz * 0.41);
        const busy = 'EPRDBCYhLMZOJbi'.includes(c) || field;
        if (!busy && (x * 7 + z * 3) % 6 === 0) { put('line', box(0.7, 0.006, 0.03), cx, 0.004, cz); put('line', box(0.03, 0.006, 0.7), cx, 0.004, cz); }
        if (!busy && h(1) < 0.035) { put('grate', box(0.5, 0.01, 0.5), cx, 0.005, cz); for (let i = 0; i < 4; i++) put('metal', box(0.04, 0.02, 0.48), cx - 0.18 + i * 0.12, 0.012, cz); }
        if (!busy && h(2) < 0.16) for (let r = 0; r < 2 + Math.floor(h(3) * 3); r++) {   // stones fallen from somewhere
            const s = 0.06 + h(4 + r) * 0.14, a = h(8 + r) * 6.28, d = 0.15 + h(12 + r) * 0.3;
            put(r % 2 ? 'rubble' : 'rubble2', box(s, s * 0.7, s * 1.2), cx + Math.cos(a) * d, s * 0.35, cz + Math.sin(a) * d, h(16 + r) * 3, h(20 + r) * 0.4, h(24 + r) * 0.4);
        }
        // ---- the ceiling's beams: every third metre one way, every fourth the other
        if (x % 3 === 0) put('beam', box(0.32, 0.38, 1.0), cx, WALL - 0.19, cz);
        if (z % 4 === 0) put('beam', box(1.0, 0.3, 0.26), cx, WALL - 0.15, cz);
        // ---- a door: its frame — jambs, a deep lintel, a line of cold light along it
        if (c === 'D') {
            const across = SOLID_WALL.has(v.cells.get(key(x - 1, z))) || SOLID_WALL.has(v.cells.get(key(x + 1, z)));   // (its jambs east and west — or north and south)
            for (const s of [-1, 1]) for (const side of [-1, 1]) put('trim', box(across ? 0.2 : 0.16, WALL - 0.4, across ? 0.16 : 0.2), cx + (across ? s * 0.52 : side * 0.36), (WALL - 0.4) / 2, cz + (across ? side * 0.36 : s * 0.52));
            put('trim', box(across ? 1.3 : 0.9, 0.42, across ? 0.9 : 1.3), cx, WALL - 0.42, cz);
            put('lamp', box(across ? 0.9 : 0.04, 0.05, across ? 0.04 : 0.9), cx + (across ? 0 : 0.47), WALL - 0.55, cz + (across ? 0.47 : 0));
            put('lamp', box(across ? 0.9 : 0.04, 0.05, across ? 0.04 : 0.9), cx - (across ? 0 : 0.47), WALL - 0.55, cz - (across ? 0.47 : 0));
        }
        // ---- the pedestals of what is worked: stepped at the foot, capped (a brazier on the ledge stands two metres up)
        const top = { M: 0.8, Z: 0.8, O: 0.8, Y: 1.0, L: 0.95 }[c];
        if (top) { const g0 = c === 'L' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => v.cells.get(key(x + dx, z + dz)) === 'H') ? 2 : 0, w = c === 'L' ? 0.7 : c === 'Y' ? 0.6 : 0.5; put('trim', box(w + 0.2, 0.12, w + 0.2), cx, g0 + 0.06, cz); put('trim2', box(w + 0.1, 0.08, w + 0.1), cx, g0 + 0.16, cz); put('trim', box(w + 0.12, 0.08, w + 0.12), cx, g0 + top - 0.04, cz); put('line', box(w + 0.13, 0.015, w + 0.13), cx, g0 + top * 0.6, cz); }
        // ---- the stand: stepped at its foot, a capital under what it holds
        if (c === 'R') { put('trim', box(0.92, 0.14, 0.92), cx, 0.07, cz); put('trim2', box(0.78, 0.1, 0.78), cx, 0.19, cz); put('trim', box(0.74, 0.12, 0.74), cx, 0.96, cz); put('line', box(0.62, 0.02, 0.62), cx, 1.03, cz); }
        // ---- the stair: low walls either side of it, lit along their tops
        if (c === 'E') for (const s of [-1, 1]) { put('trim', box(0.14, 1.1, 1.4), cx + s * 0.56, 0.55, cz + 0.5); put('lamp', box(0.05, 0.03, 1.3), cx + s * 0.56, 1.11, cz + 0.5); }
    }
    const lit = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true }), glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
    const MAT = { trim: lit(C.trim), trim2: lit(C.trim2), panel: lit(C.panel), plinth: lit(C.plinth), metal: lit(C.metal), brass: lit(C.brass), crack: lit(C.crack), root: lit(C.root), moss: lit(C.moss), rubble: lit(C.rubble), rubble2: lit(C.rubble2), border: lit(C.border), grate: lit(C.grate), beam: lit(C.beam), line: glow(GLOW.line), lamp: glow(GLOW.lamp), warm: glow(GLOW.warm) };
    const group = new THREE.Group();
    for (const [kind, list] of parts) {
        const merged = mergeGeometries(list.map(g => (g.index ? g.toNonIndexed() : g)), false);
        for (const g of list) g.dispose();
        if (!merged) continue;
        const mesh = new THREE.Mesh(merged, MAT[kind]);
        mesh.castShadow = mesh.receiveShadow = !['line', 'lamp', 'warm', 'crack', 'border'].includes(kind);
        mesh.userData.overhead = kind === 'beam'; mesh.userData.kind = kind;   // (the beams: seen from below only — from above, the rooms are looked down into)
        group.add(mesh);
    }
    CYL.dispose();
    group.userData.dispose = () => { group.traverse(o => o.geometry?.dispose()); for (const m of Object.values(MAT)) m.dispose(); };
    return group;
}
