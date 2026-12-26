// The country round the land, as it is seen (eco.js says how high it is): in blocks as the land is, a whole metre
// high each, the cells larger the further out they are (eco.js RINGS) — grass on top, a band of turf under the
// grass where a block stands above its neighbour, earth under that and rock under the earth; and rock on top too,
// high up on the mountains and where the country is steep.
// Drawn in pieces of TILE metres a side, so that what is out of view is not drawn at all.
//
//   const view = wildView(land)   view.group: what to add to the scene — and where the world has been made a piece of the
//                                 land (terrain.js: somebody dug or built there), it is left to the land's drawing
//   view.rebuild(pieces)          the tiles those pieces ([[cx, cz], …]) lie in, drawn again without them
import * as THREE from 'three';
import { grassy } from './grass.js';
import { LAND } from './terrain.js';
import { RINGS, WILD, ringOf, topOfCell, wildCorner } from './eco.js';
import { topOf as topTris, wallOf, level } from './slope.js';
import { ISLE } from './place.js';

const TILE = 100, SOD = 0.35;   // (SOD: how deep the turf shows at the top of a bank, metres)
const BED = 0xb9a877, BED_DEEP = 0x8c8466;   // the shore and the bed of the waters: sand, and under the water mud
const GRASS = 0x8fae6b, TURF = 0x76844c, SOIL = 0x7d6247, ROCK = 0x8d8a83, ROCK_TOP = 0x9a978f;   // (as the land's: landmesh.js)
const L = { x0: LAND.x0, z0: LAND.z0, x1: LAND.x0 + LAND.wide, z1: LAND.z0 + LAND.deep };
const hash = (x, z, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export function wildView(land = null) {
    if (ISLE) return { group: new THREE.Group(), rebuild() {} };   // (round the island is the sea: waterview.js)
    const made = (x, z) => !!land?.has(x, z), tiles = new Map();
    const group = new THREE.Group(), stuff = grassy(new THREE.MeshLambertMaterial({ vertexColors: true })), color = new THREE.Color();
    const topOf = (k, cx, cz) => topOfCell(cx, cz, RINGS[k].cell);
    const corners = new Map();   // a corner, worked out once (four cells share it)
    const corner = (k, x, z) => { const key = `${k},${x},${z}`; let c = corners.get(key); if (c === undefined) corners.set(key, c = wildCorner(k, x, z)); return c; };
    function tile(tx, tz) {
        const old = tiles.get(tx + ',' + tz); if (old) { group.remove(old); old.geometry.dispose(); tiles.delete(tx + ',' + tz); }
        const x0 = L.x0 + tx * TILE, z0 = L.z0 + tz * TILE, pos = [], nor = [], col = [], grass = [];
        const quad = (a, b, c, d, n, hex, shade, g = 0) => {
            color.setHex(hex).multiplyScalar(shade);
            for (const p of [a, b, c, a, c, d]) { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(color.r, color.g, color.b); grass.push(g); }
        };
        let near = false;
        for (let k = 0; k < RINGS.length; k++) {
            const c = RINGS[k].cell;
            for (let cz = z0; cz < z0 + TILE; cz += c) {
                let run = null;   // a stretch of level grass along the row, drawn as one
                const flush = () => { if (run) { quad([run.x0, run.h, cz], [run.x0, run.h, cz + c], [run.x1, run.h, cz + c], [run.x1, run.h, cz], [0, 1, 0], GRASS, run.shade, 1); run = null; } };
                for (let cx = x0; cx < x0 + TILE; cx += c) {
                    if (ringOf(cx + c / 2, cz + c / 2) !== k || made(cx + c / 2, cz + c / 2)) { flush(); continue; }
                    if (k === 0) near = true;
                    const h = topOf(k, cx, cz);
                    // its corners (slope.js: soft where the country runs together, null where it stands square)
                    const kk = [corner(k, cx, cz), corner(k, cx + c, cz), corner(k, cx, cz + c), corner(k, cx + c, cz + c)], y = kk.map(q => (q ? q[0] : h));
                    // the four neighbours: their tops in this ring — or, where the next cell is of another ring (or the
                    // land, or nothing), a skirt down below this one, so that where rings meet nothing shows through
                    const sides = [[1, 0, 1, 3], [-1, 0, 2, 0], [0, 1, 3, 2], [0, -1, 0, 1]].map(([dx, dz, i, j]) => {
                        const nx = cx + dx * c, nz = cz + dz * c, r = ringOf(nx + c / 2, nz + c / 2);
                        // (a piece of the land beside it — out here too, in this very ring, where somebody dug or a shell fell: a
                        // skirt down under where they meet. Asked first: such a piece is in the ring as well, and was taken for
                        // the country, its seam left open to the sky — Mikko 1.12.2026: "täällä näkyy rajoja")
                        if (made(nx + c / 2, nz + c / 2)) { const low = Math.min(h, y[i], y[j]) - 6; return { dx, dz, i, j, low, bP: low, bQ: low }; }
                        if (r === k) { const low = topOf(k, nx, nz); return { dx, dz, i, j, low, bP: kk[i] ? kk[i][0] : low, bQ: kk[j] ? kk[j][0] : low }; }
                        if (r === -1) return { dx, dz, i, j, low: 0, bP: 0, bQ: 0 };
                        const low = Math.min(h, y[i], y[j], topOf(k, nx, nz)) - (r === -2 ? 30 : 4);
                        return { dx, dz, i, j, low, bP: low, bQ: low };
                    });
                    const steep = sides.reduce((m, s) => Math.max(m, h - s.low), 0) > c * 1.6 && sides.every(s => s.low > h - 40);
                    const rock = h >= 66 + 14 * hash(cx, cz, 5) || (steep && h > 6);
                    const shade = k === 0 ? 0.985 + 0.03 * hash(cx, cz, 7) : 0.97 + 0.04 * hash(cx, cz, 7) + Math.min(0.08, h * 0.0012);
                    const flat = level(kk, h), bed = h < 0;   // (below the village's level: a water's bed — eco.js cut it there)
                    if (flat && !rock && !bed && run && run.h === h && run.x1 === cx && Math.abs(run.shade - shade) < 0.06) run.x1 = cx + c;
                    else {
                        flush();
                        if (flat && !rock && !bed) run = { x0: cx, x1: cx + c, h, shade };
                        else { color.setHex(bed ? (h < -1 ? BED_DEEP : BED) : rock ? ROCK_TOP : GRASS).multiplyScalar(shade); for (const p of topTris(cx, cz, cx + c, cz + c, kk, h)) { pos.push(p[0], p[1], p[2]); nor.push(p[3], p[4], p[5]); col.push(color.r, color.g, color.b); grass.push(rock || bed ? 0 : 1); } }
                    }
                    for (const { dx, dz, i, j, bP, bQ } of sides) {
                        const aP = y[i], aQ = y[j], low = Math.min(bP, bQ);
                        if (aP <= bP + 1e-6 && aQ <= bQ + 1e-6) continue;
                        if (k === 2 && dx * (cx + c / 2) + dz * (cz + c / 2) > 0) continue;   // (far out, a side that looks away from the village is never seen from it)
                        const [a, b] = dx === 1 ? [[cx + c, cz], [cx + c, cz + c]] : dx === -1 ? [[cx, cz + c], [cx, cz]] : dz === 1 ? [[cx + c, cz + c], [cx, cz + c]] : [[cx, cz], [cx + c, cz]];
                        const n = [dx, 0, dz], wall = (y0, y1, hex, s) => { if (y1 <= y0) return; const tris = wallOf(a, b, aP, aQ, bP, bQ, y0, y1); if (!tris.length) return; color.setHex(hex).multiplyScalar(s); for (const p of tris) { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(color.r, color.g, color.b); grass.push(0); } };
                        const s = 0.88 + 0.14 * hash(cx * 3 + dx, cz * 5 + dz, 3), high = Math.max(aP, aQ) + 0.01, turf = rock ? high : h - SOD, earth = rock ? high : h - 4;
                        wall(turf, high, TURF, s);                    // a band of turf under the grass
                        wall(earth, turf, SOIL, s);
                        wall(low - 0.01, earth, ROCK, s * 0.95);      // and rock under the earth
                    }
                }
                flush();
            }
        }
        if (!pos.length) return;
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geometry.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        geometry.setAttribute('grass', new THREE.Float32BufferAttribute(grass, 1));
        geometry.computeBoundingSphere();
        const mesh = new THREE.Mesh(geometry, stuff);
        mesh.receiveShadow = near;   // (only the country next to the land is near enough for the village's shadows)
        group.add(mesh); tiles.set(tx + ',' + tz, mesh);
    }
    for (let tz = Math.floor((WILD.z0 - L.z0) / TILE); tz * TILE + L.z0 < WILD.z1; tz++) for (let tx = Math.floor((WILD.x0 - L.x0) / TILE); tx * TILE + L.x0 < WILD.x1; tx++) tile(tx, tz);
    return {
        group,
        rebuild(pieces) {
            const again = new Set();
            // (the tiles it lies in — and those beside it, if it lies against their edge: their cells next to it hang the skirt)
            const CH = land?.CH ?? 20, PAD = RINGS[RINGS.length - 1].cell;
            for (const [cx, cz] of pieces) {
                const x = L.x0 + cx * CH, z = L.z0 + cz * CH;
                for (let tz = Math.floor((z - PAD - L.z0) / TILE); tz <= Math.floor((z + CH + PAD - L.z0) / TILE); tz++) for (let tx = Math.floor((x - PAD - L.x0) / TILE); tx <= Math.floor((x + CH + PAD - L.x0) / TILE); tx++) again.add(tx + ',' + tz);
            }
            for (const k of again) { const [tx, tz] = k.split(',').map(Number); tile(tx, tz); }
        },
    };
}
