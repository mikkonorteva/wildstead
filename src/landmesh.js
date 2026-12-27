// The land (terrain.js) as it is seen: the top of every cell — grass where nobody has dug, bare earth or rock where
// somebody has — and the sides of every block that stands above its neighbour, each metre in what it is made of:
// turf, earth, rock, the old stone of a crag. Pits show their walls as hills show their sides.
// Where the ground is its own and of earth it runs from block to block in a slope (slope.js: land.cornerAt says which
// corners are soft); what was dug or piled, and rock, stands square.
// Drawn in the land's own pieces (terrain.js CH: every piece of the world that has been made — the village's, and any
// out in the country somebody changed), so that a block dug or set down redraws only the piece it is in.
//
//   const view = landView(land)      view.group: what to add to the scene
//   view.prepare(x,z)                make the destination during the crossing, a few pieces at a time
//   view.follow(camera,far)          only islands within the fog distance need their triangles
//   view.update(cells)               cells changed ([[ix, iz], …]: land.set gives them) — their pieces drawn again, and
//                                    the pieces new with them (cells.made) drawn the first time
//
// (The level ground nobody has touched is drawn in long strips, a row of cells as one square: most of the land is that.)
import * as THREE from 'three';
import { grassy } from './grass.js';
import { ISLE } from './place.js';
import { landAt } from './isle/isle.js';
import { topOf, wallOf, level } from './slope.js';

const GRASS = 0x8fae6b, TURF = 0x76844c, SOIL = 0x7d6247, BARE = 0x86694a, ROCK = 0x8d8a83, OLD = 0x6c7482;
const SIDE = { soil: SOIL, rock: ROCK, old: OLD }, TOP = { soil: BARE, rock: ROCK, old: OLD };
const SAND = 0xe8d5a2, BED = 0xb9a877;
const EARTH = { [SOIL]: 2, [BARE]: 2, [ROCK]: 3, [OLD]: 4, [TURF]: 6 };   // what the ground is, to grass.js (the 'grass' attribute: 1 is grass)
const SOD = 0.3;   // how deep the turf shows at the top of a cut bank, metres: under it, earth
const hash = (x, z, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export function landView(land) {
    const CHUNK = land.CH, group = new THREE.Group(), materials = new Map(), chunks = new Map(), color = new THREE.Color();
    // Whether the top of a cell is grown over: the ground as it was, or earth piled on it (grass takes it) — not what was dug into.
    const grown = (ix, iz, h) => h >= land.baseOf(ix, iz) && land.stuffAt(ix, iz, h - 1) === 'soil';
    function build(cx, cz) {
        const key = cx + ',' + cz, old = chunks.get(key);
        if (old) { group.remove(old); old.geometry.dispose(); chunks.delete(key); }
        const pos = [], nor = [], col = [], grass = [], corners = new Map();
        const corner = (ix, iz) => { const k = ix * 4096 + iz; let c = corners.get(k); if (c === undefined) corners.set(k, c = land.cornerAt(ix, iz)); return c; };
        const paint = (hex, shade) => color.setHex(hex).multiplyScalar(shade);
        const quad = (a, b, c, d, n, hex, shade) => {
            paint(hex, shade);
            const g = hex === GRASS ? 1 : EARTH[hex] ?? 0;   // (grass: the pictures of it are laid on — grass.js; the ground: its beds and stones)
            for (const p of [a, b, c, a, c, d]) { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(color.r, color.g, color.b); grass.push(g); }
        };
        // Level, untouched, its corners level too, and nothing dug beside it (or its side would show) — at whatever height it lies.
        // Past the edge of the pieces (a piece made out in the country, by a spade or a blast): the country is drawn there
        // by wildland.js, softer and not quite at the land's heights — so a piece's edge hangs a skirt down under it,
        // whatever stands beside it, or the sky shows through the seam (Mikko 1.12.2026: "täällä näkyy rajoja").
        const beyond = (ix, iz) => !land.hasPiece(Math.floor(ix / CHUNK), Math.floor(iz / CHUNK));
        const plain = (ix, iz) => { const h = land.at(ix, iz); return h === land.baseOf(ix, iz) && !land.skinAt(ix, iz) && !land.holed(ix, iz) && !beyond(ix + 1, iz) && !beyond(ix - 1, iz) && !beyond(ix, iz + 1) && !beyond(ix, iz - 1) && land.stuffAt(ix, iz, h - 1) === 'soil' && land.at(ix + 1, iz) >= h && land.at(ix - 1, iz) >= h && land.at(ix, iz + 1) >= h && land.at(ix, iz - 1) >= h
            && level([corner(ix, iz), corner(ix + 1, iz), corner(ix, iz + 1), corner(ix + 1, iz + 1)], h); };
        const xEnd = (cx + 1) * CHUNK;
        for (let iz = cz * CHUNK; iz < (cz + 1) * CHUNK; iz++) for (let ix = cx * CHUNK; ix < xEnd; ix++) {
            const z0 = land.z0 + iz, z1 = z0 + 1;
            if (plain(ix, iz)) {   // level, untouched: as far along the row as it stays so, one square
                const hh = land.at(ix, iz); let to = ix;
                while (to + 1 < xEnd && plain(to + 1, iz) && land.at(to + 1, iz) === hh) to++;
                quad([land.x0 + ix, hh, z0], [land.x0 + ix, hh, z1], [land.x0 + to + 1, hh, z1], [land.x0 + to + 1, hh, z0], [0, 1, 0], GRASS, 1);
                ix = to;
                continue;
            }
            const skin = land.skinAt(ix, iz);   // (sand, or a trodden way: the island's)
            if (skin && land.at(ix, iz) < -2) continue;   // (the deep of the sea: under the water, nobody sees it)
            const h = land.at(ix, iz), bank = skin === 'sand' && h < 0 && [-1, 0, 1].some(dz => [-1, 0, 1].some(dx => land.at(ix + dx, iz + dz) >= 0 && !land.skinAt(ix + dx, iz + dz)));   // (the bed of a stream where it comes up to the grass: what of it is out of the water is grown over)
            const x0 = land.x0 + ix, x1 = x0 + 1, green = bank || (!skin && grown(ix, iz, h)), top = land.stuffAt(ix, iz, h - 1), lies = !bank && skin && h < 0 ? (h < -1 ? BED : SAND) : null;
            const k = [corner(ix, iz), corner(ix + 1, iz), corner(ix, iz + 1), corner(ix + 1, iz + 1)], y = k.map(c => (c ? c[0] : h));
            // Use one continuous meadow under the paths and beach. The coast shader draws their
            // actual boundaries independently of the one-metre cells used for digging.
            const meadow = green || (skin && h >= 0);
            const kind = meadow ? (h === land.baseOf(ix, iz) ? 1 : 1.25) : EARTH[lies ?? TOP[top]] ?? 0;
            paint(lies ?? (meadow ? GRASS : TOP[top]), lies ? 0.97 + 0.05 * hash(ix, iz, 7) : meadow ? 0.985 + 0.03 * hash(ix, iz, 7) + Math.max(0, Math.min(0.08, h * 0.012)) : top === 'soil' ? 0.94 + 0.08 * hash(ix, iz, 7) : 0.86 + 0.2 * hash(ix, iz, 7));
            for (const p of topOf(x0, z0, x1, z1, k, h)) { pos.push(p[0], p[1], p[2]); nor.push(p[3], p[4], p[5]); col.push(color.r, color.g, color.b); grass.push(kind); }
            // its sides: where it stands above the neighbour along an edge, each metre in what that metre is made of —
            // and a band of turf at the top of it where grass grows above
            const side = (nx, nz, n, i, j, P, Q) => {
                const skirt = beyond(nx, nz), low = skirt ? Math.min(land.at(nx, nz), y[i], y[j]) - 6 : land.at(nx, nz), aP = y[i], aQ = y[j], bP = skirt ? low : k[i] ? k[i][0] : low, bQ = skirt ? low : k[j] ? k[j][0] : low;
                if (aP <= bP + 1e-6 && aQ <= bQ + 1e-6) return;
                const put = (y0, y1, hex, s) => { const tris = wallOf(P, Q, aP, aQ, bP, bQ, y0, y1); if (!tris.length) return; paint(hex, s); for (const p of tris) { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(color.r, color.g, color.b); grass.push(EARTH[hex] ?? 0); } };
                for (let m = Math.floor(Math.min(bP, bQ)); m < Math.max(aP, aQ); m++) {
                    if (land.hollowAt(ix, iz, m)) continue;   // (a hollow opens there: its own walls are drawn below)
                    const made = land.stuffAt(ix, iz, m), s = (made === 'soil' ? 0.97 : 0.9) + (made === 'soil' ? 0.05 : 0.16) * hash(ix * 31 + m, iz * 17 + n[0] * 3 + n[2], 3);   // (earth: its beds give it its shades — grass.js — not each block its own)
                    if (made === 'soil' && green && m >= h - 1) { put(m, m + 1 - SOD, SOIL, s); put(m + 1 - SOD, m + 1, TURF, s); }
                    else put(m, m + 1, skin === 'sand' && !bank && made === 'soil' ? SAND : SIDE[made], s);
                }
            };
            side(ix + 1, iz, [1, 0, 0], 1, 3, [x1, z0], [x1, z1]);
            side(ix - 1, iz, [-1, 0, 0], 2, 0, [x0, z1], [x0, z0]);
            side(ix, iz + 1, [0, 0, 1], 3, 2, [x1, z1], [x0, z1]);
            side(ix, iz - 1, [0, 0, -1], 0, 1, [x0, z0], [x1, z0]);
            // its hollows (terrain.js): each block taken out, seen from inside — floor, roof, and a wall wherever the next block stands
            for (const [from, to] of land.spans(ix, iz)) for (let m = from; m < to; m++) {
                const s = (n) => 0.7 + 0.14 * hash(ix * 13 + m, iz * 7 + n, 5);
                // (each face its block's colour, with the edge of the block a darker line round it: one sees where a block ends)
                const face = (a, b, c, d, n, hex, shade) => {
                    quad(a, b, c, d, n, hex, shade * 0.7);
                    const mid = [0, 1, 2].map(k => (a[k] + b[k] + c[k] + d[k]) / 4), inset = (p) => [0, 1, 2].map(k => mid[k] + (p[k] - mid[k]) * 0.93 + n[k] * 0.004);
                    quad(inset(a), inset(b), inset(c), inset(d), n, hex, shade);
                };
                if (m === from) face([x0, m, z0], [x0, m, z1], [x1, m, z1], [x1, m, z0], [0, 1, 0], TOP[land.stuffAt(ix, iz, m - 1)], s(1) + 0.08);
                if (m === to - 1) face([x0, m + 1, z0], [x1, m + 1, z0], [x1, m + 1, z1], [x0, m + 1, z1], [0, -1, 0], SIDE[land.stuffAt(ix, iz, m + 1)], s(2) - 0.12);
                if (land.solidAt(ix + 1, iz, m)) face([x1, m, z0], [x1, m, z1], [x1, m + 1, z1], [x1, m + 1, z0], [-1, 0, 0], SIDE[land.stuffAt(ix + 1, iz, m)], s(3));
                if (land.solidAt(ix - 1, iz, m)) face([x0, m, z1], [x0, m, z0], [x0, m + 1, z0], [x0, m + 1, z1], [1, 0, 0], SIDE[land.stuffAt(ix - 1, iz, m)], s(4));
                if (land.solidAt(ix, iz + 1, m)) face([x1, m, z1], [x0, m, z1], [x0, m + 1, z1], [x1, m + 1, z1], [0, 0, -1], SIDE[land.stuffAt(ix, iz + 1, m)], s(5));
                if (land.solidAt(ix, iz - 1, m)) face([x0, m, z0], [x1, m, z0], [x1, m + 1, z0], [x0, m + 1, z0], [0, 0, 1], SIDE[land.stuffAt(ix, iz - 1, m)], s(6));
            }
        }
        if (!pos.length) return;
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geometry.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        geometry.setAttribute('grass', new THREE.Float32BufferAttribute(grass, 1));
        // Pieces end at island boundaries. Share the same material and paint map across each island.
        const island = ISLE ? landAt(land.x0 + (cx + .5) * CHUNK, land.z0 + (cz + .5) * CHUNK) : null;
        if (!materials.has(island)) materials.set(island, grassy(new THREE.MeshLambertMaterial({ vertexColors: true }), island));
        const mesh = new THREE.Mesh(geometry, materials.get(island));
        mesh.castShadow = true; mesh.receiveShadow = true;
        chunks.set(key, mesh);
        group.add(mesh);
    }
    // Heights, collision and edits are always live. Only the meshes of distant
    // islands can wait. A crossing normally has them ready well before arrival.
    const pending = new Map();
    for (const [cx, cz] of land.pieces()) {
        const island = ISLE && landAt(land.x0 + (cx + 0.5) * CHUNK, land.z0 + (cz + 0.5) * CHUNK);
        if (!island || island.id === 'home') { build(cx, cz); continue; }
        if (!pending.has(island)) pending.set(island, []);
        pending.get(island).push([cx, cz]);
    }
    function finish(island, deadline = Infinity) {
        const todo = pending.get(island);
        if (!todo) return;
        do {
            const [cx, cz] = todo.pop();
            if (!chunks.has(cx + ',' + cz)) build(cx, cz);
        } while (todo.length && (deadline === Infinity || performance.now() < deadline));
        if (!todo.length) pending.delete(island);
    }
    function prepare(x, z) {
        if (!pending.size) return;
        const island = landAt(x, z);
        function slice() {
            if (!pending.has(island)) return;
            finish(island, performance.now() + 4);
            if (pending.has(island)) setTimeout(slice, 8);
        }
        if (pending.has(island)) setTimeout(slice, 0);
    }
    function follow({ x, z }, far) {
        // Also cover direct drops and drone shots, plus a margin for shadows.
        const reach = far + 64;
        for (const island of pending.keys()) {
            const dx = Math.max(0, island.x0 - x, x - island.x0 - island.wide);
            const dz = Math.max(0, island.z0 - z, z - island.z0 - island.deep);
            if (dx * dx + dz * dz <= reach * reach) finish(island);
        }
    }
    return {
        group, prepare, follow,
        update(cells) {
            const again = new Set((cells.made ?? []).map(([cx, cz]) => cx + ',' + cz));
            for (const [ix, iz] of cells) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {   // (a block dug squares the corners round it: its neighbours' tops and sides change with it)
                const cx = Math.floor((ix + dx) / CHUNK), cz = Math.floor((iz + dz) / CHUNK);
                if (land.hasPiece(cx, cz)) again.add(cx + ',' + cz);
            }
            for (const key of again) { const [cx, cz] = key.split(',').map(Number); build(cx, cz); }
        },
    };
}
