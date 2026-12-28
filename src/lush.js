// What grows low: shrubs — at the edges of the woods and under them, by the water, at the back fences of the yards —
// made of the birch's leaves (the twigs of its picture, as City's hedges are); flowers in the meadows, by the water
// and in beds round the houses; and, close by, grass that stands up, in tufts (as City's tufts.js): thick and tall
// out in the meadows, none on the yards, where it is kept short.
// Where it all is follows from the land itself (eco.js: how wet, how dry, how wooded), the same for everyone.
//
//   const lush = lushView({ eco, land, world })    world: what the village is (plots, lane, landmarks, pond)
//   lush.group                      what to add to the scene
//   lush.plant(shrubs, beds)        the shrubs ([{ pos, size, seed }]) and the flower beds ([[x, z], …]) — once the
//                                   birch's leaves have come (trees.js leafStuff); again when the gardens change
//   lush.update(eye, focus, near)   each frame: the flowers and the grass round where one looks (focus: [x, z]) —
//                                   none when near is false (the view from far above); and which shrubs are drawn
//                                   in full and which, further off, with fewer and larger leaves
//   lush.bare(keys, changed)        the ground that is tilled, mown or burnt (a Set of 'x,z', a square metre each): nothing grows through it
//   lush.grassAt(x, z)              whether the meadow's grass grows there (not a yard, the lane, the water, stone)
//   lush.forget(cells)              the land changed there ([[ix, iz], …] as land.set gives them): what grew on it is worked out again
import * as THREE from 'three';
import { leafStuff } from './trees.js';
import { LAND, fromVillage } from './terrain.js';
import { ISLE } from './place.js';
import { pavedAt } from './isle/isle.js';
import { DRILL_GROUND } from './isle/lands.js';
import { ringOf, pastLand, WALK } from './eco.js';
import { shoreFar } from './water.js';

// Where the four large twigs are in the birch's picture: u0, u1, v0 (the tip), v1 (the root) — as City's core/hedges.js.
const TWIGS = [[0.40, 0.70, 0.2, 0.6], [0.70, 1.0, 0.2, 0.6], [0.40, 0.70, 0.6, 1.0], [0.70, 1.0, 0.6, 1.0]];
const CELL = 8;                    // metres: the flowers and the grass are worked out a square of this at a time
const TUFTS = { each: 12, near: 24, full: 14, most: 24000 };   // to a square metre; metres from the eye they reach, are thick within; at once, at most
const AGAIN = 2, SLACK = 4;        // metres walked before it is laid out anew; how far past its edge it is laid, so that nothing is missing meanwhile
const FLOWERS = { near: 60, full: 46, most: 12000 };
const SHRUBS = { tile: 60, near: 75 };   // metres: the shrubs are drawn a square of this at a time — in full within `near` of the eye
const hash = (n, k = 0) => { let h = Math.imul((n | 0) + 1, 2654435761) ^ Math.imul(k + 7, 40503); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const rng = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;

// A shrub: twigs out of the birch's picture, each rooted near the middle and reaching out and up, so that together
// they make a dome a metre across; lit as a crown is (each card's normal the way out from the middle), darker at
// the root, and the tips moving a little in the wind.
function shrubGeometry(seed, cards = 40, grow = 1) {
    const rand = rng(seed), pos = [], uv = [], nor = [], col = [], sway = [], index = [];
    for (let i = 0; i < cards; i++) {
        // (the ones that reach out sideways are rooted at the ground and droop a little: a shrub sits on the ground, with no gap under it)
        const a = rand() * Math.PI * 2, polar = Math.acos(1 - rand() * 1.32), dir = [Math.sin(polar) * Math.cos(a), Math.cos(polar), Math.sin(polar) * Math.sin(a)];
        const root = [dir[0] * 0.12 * rand(), 0.06 + Math.max(0, dir[1]) * 0.3, dir[2] * 0.12 * rand()], long = (0.38 + rand() * 0.2) * grow, wide = (0.3 + rand() * 0.1) * grow;
        const lean = [dir[0] + (rand() - 0.5) * 0.4, dir[1] * 0.8 + 0.12, dir[2] + (rand() - 0.5) * 0.4], l = Math.hypot(...lean), axis = lean.map(v => v / l);
        let side = [-axis[2], 0, axis[0]];
        const t = rand() * Math.PI, c = Math.cos(t), s = Math.sin(t);   // turned about its own length
        const cross = [axis[1] * side[2] - axis[2] * side[1], axis[2] * side[0] - axis[0] * side[2], axis[0] * side[1] - axis[1] * side[0]];
        side = side.map((v, j) => v * c + cross[j] * s);
        const sl = Math.hypot(...side) || 1; side = side.map(v => v / sl * wide / 2);
        const tip = root.map((v, j) => v + axis[j] * long), [u0, u1, v0, v1] = TWIGS[i % 4], phase = rand();
        const n = pos.length / 3;
        for (const [p, q, light, moves] of [[root.map((v, j) => v - side[j]), [u0, v1], 0.5, 0], [root.map((v, j) => v + side[j]), [u1, v1], 0.5, 0], [tip.map((v, j) => v + side[j]), [u1, v0], 1, 0.5], [tip.map((v, j) => v - side[j]), [u0, v0], 1, 0.5]]) {
            pos.push(...p); uv.push(...q); nor.push(...dir); col.push(light, light, light); sway.push(moves, phase);
        }
        index.push(n, n + 1, n + 2, n, n + 2, n + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('sway', new THREE.Float32BufferAttribute(sway, 2));
    g.setIndex(index);
    return g;
}
// A tuft of the meadow's grass (Mikko 29.11.: "zeldatyyppistä kevyttä maaheinää"): thirteen thin blades from a root at the
// origin, a metre high (scaled to its own), each in two pieces — a narrowing strip to its knee and a point beyond — and
// curving out as it rises; dark at the root, the green of the place at its knee, a pale warm tip. Their normals up, as
// the ground's are, so that they are lit as the ground is and not black on their backs. (It sways: swaying, below.)
function tuftGeometry() {
    const pos = [], col = [], nor = [];
    const ROOT = [0.62, 0.64, 0.56], KNEE = [1.04, 1.04, 0.96], TIP = [1.58, 1.48, 1.02];
    for (let i = 0; i < 13; i++) {
        const f = (k) => ((i * 37 + k * 53) % 11) / 11;
        const a = (i / 13) * Math.PI * 2 + f(1) * 0.6, lean = 0.12 + 0.32 * f(2), tall = 0.55 + 0.45 * f(3), w = 0.021 + 0.009 * f(4), off = 0.03 + 0.07 * f(5);
        const dx = Math.cos(a), dz = Math.sin(a), sx = -dz * w, sz = dx * w;
        const r0 = [dx * off - sx, 0, dz * off - sz], r1 = [dx * off + sx, 0, dz * off + sz];
        const kx = dx * (off + lean * 0.35), kz = dz * (off + lean * 0.35), ky = tall * 0.58, k0 = [kx - sx * 0.75, ky, kz - sz * 0.75], k1 = [kx + sx * 0.75, ky, kz + sz * 0.75];
        const tip = [dx * (off + lean), tall, dz * (off + lean)];
        for (const [p, c] of [[r0, ROOT], [r1, ROOT], [k1, KNEE], [r0, ROOT], [k1, KNEE], [k0, KNEE], [k0, KNEE], [k1, KNEE], [tip, TIP]]) { pos.push(...p); col.push(...c); nor.push(dx * 0.25, 0.97, dz * 0.25); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
}
// The meadow moving: waves of wind going over it, and the grass giving way round whoever walks through it — worked out
// where it is drawn, for each blade by how high on it a point is (the root does not move). One set of numbers for all
// of it: the time, and where one is (update).
const windy = { uTime: { value: 0 }, uPush: { value: new THREE.Vector2(1e5, 1e5) } };
// COMING IN (Mikko 30.11.2026: "saisiko heinät ilmestymään jollain ditherillä — ärsyttävää kun ne vaan snappaa ja
// ilmestyy"): out towards the edge of what is drawn, each tuft (each flower) is there or not by a number of its own
// (dueOf: of where it stands, the same here and on the card), and comes in — or goes — over a metre or two as one
// walks: a pattern of dots of it at first, then the whole of it. Never all at once.
//   dueOf(x, z): 0…1; shown(d, full, near, due) how much of one at d metres is in: the same reckoning as the shader's
export const dueOf = (x, z) => { const v = x * 0.6180339 + z * 0.4142135; return v - Math.floor(v); };
const ringOf2 = (d, full, near) => (near - d) / (near - full);
const FADE_GLSL = (full, near) => `
            {
                vec3 dueAt = ( instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
                float due = fract( dueAt.x * 0.6180339 + dueAt.z * 0.4142135 ), ring = ( ${near.toFixed(1)} - length( dueAt.xz - uPush ) ) / ${(near - full).toFixed(1)};
                vFade = clamp( ( ring * 1.25 - due ) / 0.2, 0.0, 1.0 );
            }`;
const DITHER_GLSL = `varying float vFade;
float bayerOf2( vec2 a ) { a = floor( a ); return fract( dot( a, vec2( 0.5, a.y * 0.75 ) ) ); }
float bayerOf4( vec2 a ) { return bayerOf2( 0.5 * a ) * 0.25 + bayerOf2( a ); }
`;
const dithered = (shader) => { shader.fragmentShader = DITHER_GLSL + shader.fragmentShader.replace('void main() {', 'void main() {\n    if ( vFade < 0.999 && vFade <= bayerOf4( gl_FragCoord.xy ) ) discard;'); };
// A flower, or anything else drawn in many by instancing: coming in as the grass does, between full and near.
function fading(material, full, near, key) {
    material.customProgramCacheKey = () => 'kuukan-fading-' + key;
    material.onBeforeCompile = (shader) => {
        shader.uniforms.uPush = windy.uPush;
        shader.vertexShader = 'uniform vec2 uPush;\nvarying float vFade;\n' + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>' + FADE_GLSL(full, near));
        dithered(shader);
    };
    return material;
}
function swaying(material) {
    material.customProgramCacheKey = () => 'kuukan-swaying-grass';
    material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, windy);
        dithered(shader);
        shader.vertexShader = 'uniform float uTime;\nuniform vec2 uPush;\nvarying float vFade;\n' + shader.vertexShader.replace('#include <project_vertex>', `${FADE_GLSL(TUFTS.full, TUFTS.near)}
            vec4 mvPosition = vec4( transformed, 1.0 );
            vec3 root = vec3( 0.0 );
            #ifdef USE_INSTANCING
                mvPosition = instanceMatrix * mvPosition;
                root = ( instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
            #endif
            float up = max( 0.0, mvPosition.y - root.y ), give = up * up * 3.5;
            float wave = sin( dot( root.xz, vec2( 0.23, 0.11 ) ) - uTime * 1.6 ) * 0.65 + sin( dot( root.xz, vec2( -0.09, 0.31 ) ) * 1.6 - uTime * 2.7 ) * 0.25;
            mvPosition.xz += vec2( 0.85, 0.5 ) * ( 0.05 + 0.11 * max( 0.0, wave ) ) * give;
            vec2 away = root.xz - uPush;
            float near = 1.0 - smoothstep( 0.3, 1.25, length( away ) );
            mvPosition.xz += normalize( away + vec2( 1e-4 ) ) * near * up * 0.95;
            mvPosition.y -= near * up * 0.5;
            mvPosition = modelViewMatrix * mvPosition;
            gl_Position = projectionMatrix * mvPosition;`);
    };
    return material;
}
// A flower: a stem, a metre high (scaled), and on it a head of five petals a little cupped — the head white, to be
// the colour each is given; the stem green, drawn apart so that it stays so.
function flowerGeometries() {
    const stem = new THREE.BufferGeometry(), head = new THREE.BufferGeometry(), hp = [], hn = [];
    stem.setAttribute('position', new THREE.Float32BufferAttribute([-0.012, 0, 0, 0.012, 0, 0, 0, 1, 0, 0, 0, -0.012, 0, 0, 0.012, 0, 1, 0], 3));
    stem.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0.6, 0.8, 0, 0.6, 0.8, 0, 0.6, 0.8, 0.8, 0.6, 0, 0.8, 0.6, 0, 0.8, 0.6, 0], 3));
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2, b = a + 0.55, c = a - 0.55, r = 0.3;
        hp.push(0, 1, 0, Math.cos(b) * r, 1.04, Math.sin(b) * r, Math.cos(c) * r, 1.04, Math.sin(c) * r);
        for (let k = 0; k < 3; k++) hn.push(0, 1, 0);
    }
    head.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3));
    head.setAttribute('normal', new THREE.Float32BufferAttribute(hn, 3));
    return { stem, head };
}
const PALETTES = {   // the flowers of a place, by what it is like
    wet: [0x9b7fd1, 0x7d94e0, 0xf3f1ea, 0xb98fe0],
    dry: [0xf2cf4a, 0xf6f1e0, 0xe09a3e, 0xf2cf4a],
    meadow: [0xf6f1e0, 0xf2cf4a, 0xe58fb2, 0xd65a5a, 0x9b7fd1, 0xf6f1e0],
    bed: [0xe58fb2, 0xd94f5c, 0xf6f1e0, 0xf2cf4a, 0xa06fd0, 0xff9e6b],
};
const LUSH = new THREE.Color(0x5f8f3e), MEADOW = new THREE.Color(0x86a656), DRY = new THREE.Color(0xb0a764), HAY = new THREE.Color(0xc4ad66);
// Where the meadow has gone to hay (Mikko 29.11.: "paikoin jopa pidempää ja kuivemman näköistä"): drifts of long, dry grass
// across it — a gentle field over the country, ten metres or so from one rise of it to the next, the same for everyone.
// 0: the meadow as it is · 1: waist-high and straw-coloured. (The dry tops of the land are more of it: eco.js dryAt.)
export function hayAt(x, z, dry = 0) {
    const S = 9.5, gx = x / S, gz = z / S, ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz, sm = (t) => t * t * (3 - 2 * t);
    const v = (a, b) => hash(Math.imul(a, 73856093) ^ Math.imul(b, 19349663), 41);
    const n = (v(ix, iz) * (1 - sm(fx)) + v(ix + 1, iz) * sm(fx)) * (1 - sm(fz)) + (v(ix, iz + 1) * (1 - sm(fx)) + v(ix + 1, iz + 1) * sm(fx)) * sm(fz);
    const t = Math.max(0, Math.min(1, (n + dry * 0.35 - 0.52) / 0.2));
    return t * t * (3 - 2 * t);
}

export function lushView({ eco, land, world }) {
    const group = new THREE.Group(), shrubGroup = new THREE.Group();
    group.add(shrubGroup);
    const kept = { plots: world.plots, lane: world.lane, landmarks: world.landmarks, pond: world.pond, lanes: world.lanes ?? [] };   // what nothing grows on
    // Whether a place is grown over with grass that is let grow: the land's own grass — not dug into, not on a yard,
    // the lane or the water — or the country's, not too high up; and not past where one can walk.
    let tilled = new Set();   // the square metres that are beds ('x,z')
    const lawnAt = (x, z) => ISLE && DRILL_GROUND.some(q => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);   // (kept short: the grounds the heavy weapons are lent for, where one has to see the squares)
    const meadowAt = (x, z) => {
        if (ISLE && pavedAt(x, z)) return false;   // (the courts of the puzzles are laid with slabs)
        const r = ringOf(x, z);
        if (r === -1 || (ISLE && land.has(x, z))) {
            const ix = Math.floor(x - LAND.x0), iz = Math.floor(z - LAND.z0), h = land.at(ix, iz);
            return h >= land.baseOf(ix, iz) && land.stuffAt(ix, iz, h - 1) === 'soil' && !land.skinAt(ix, iz);
        }
        return r >= 0 && eco.groundAt(x, z) < 40 && shoreFar(x, z) > 0.8;
    };
    // ---- the shrubs
    let shrubbed = null;
    function plant(shrubs, beds) {
        for (const c of [...shrubGroup.children]) { shrubGroup.remove(c); c.dispose(); }
        bedSpots = beds;
        cells.clear(); stale = true;
        const leaves = leafStuff();
        if (!leaves || !shrubs.length) return;
        // three shapes, each near by and (fewer leaves, larger) further off
        shrubbed ??= { shapes: [11, 23, 37].map(s => [shrubGeometry(s), shrubGeometry(s + 1000, 14, 1.55)]), depth: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leaves.map, alphaTest: leaves.alphaTest, side: THREE.DoubleSide }) };
        const tiles = new Map();   // `${i},${j}` → the shrubs in it, by shape
        for (const s of shrubs) {
            const key = `${Math.floor(s.pos[0] / SHRUBS.tile)},${Math.floor(s.pos[2] / SHRUBS.tile)}`;
            if (!tiles.has(key)) tiles.set(key, shrubbed.shapes.map(() => []));
            tiles.get(key)[Math.floor(hash(s.seed, 1) * 3) % 3].push(s);
        }
        const m = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3(), tint = new THREE.Color();
        shrubTiles = [];
        for (const [key, byShape] of tiles) {
            const [i, j] = key.split(',').map(Number), onLand = ringOf((i + 0.5) * SHRUBS.tile, (j + 0.5) * SHRUBS.tile) === -1, tile = { x: (i + 0.5) * SHRUBS.tile, z: (j + 0.5) * SHRUBS.tile, near: [], far: [] };
            byShape.forEach((list, k) => {
                if (!list.length) return;
                for (const level of [0, 1]) {
                    const mesh = new THREE.InstancedMesh(shrubbed.shapes[k][level], leaves, list.length);
                    list.forEach((s, n) => {
                        const wide = s.size, high = s.size * (0.75 + 0.3 * hash(s.seed, 2));
                        m.compose(at.set(s.pos[0], s.pos[1] - 0.05, s.pos[2]), q.setFromAxisAngle(UP, hash(s.seed, 3) * 6.283), size.set(wide, high, wide));
                        mesh.setMatrixAt(n, m);
                        const light = 0.78 + 0.3 * hash(s.seed, 4), warm = (hash(s.seed, 5) - 0.4) * 0.12;
                        mesh.setColorAt(n, tint.setRGB(light * (1 + warm), light, light * (1 - warm * 1.5)));
                    });
                    mesh.computeBoundingSphere();   // (a square out of view is not drawn)
                    mesh.customDepthMaterial = shrubbed.depth;
                    mesh.castShadow = onLand; mesh.receiveShadow = true;   // (out in the country no shadow of the village's falls)
                    mesh.visible = level === 1;
                    shrubGroup.add(mesh);
                    tile[level ? 'far' : 'near'].push(mesh);
                }
            });
            shrubTiles.push(tile);
        }
        lastShrubs = null;
    }
    let shrubTiles = [], lastShrubs = null;
    function aimShrubs(eye) {
        if (lastShrubs && Math.hypot(eye.x - lastShrubs.x, eye.z - lastShrubs.z) < 4) return;
        lastShrubs = { x: eye.x, z: eye.z };
        for (const t of shrubTiles) {
            const near = Math.hypot(t.x - eye.x, t.z - eye.z) < SHRUBS.near + SHRUBS.tile * 0.7;
            for (const m of t.near) m.visible = near;
            for (const m of t.far) m.visible = !near;
        }
    }
    // ---- the flowers and the grass that stands up, close by
    const tufts = new THREE.InstancedMesh(tuftGeometry(), swaying(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), TUFTS.most);
    tufts.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(TUFTS.most * 3), 3);
    const { stem, head } = flowerGeometries();
    const stems = new THREE.InstancedMesh(stem, fading(new THREE.MeshLambertMaterial({ color: 0x4f7a34, side: THREE.DoubleSide }), FLOWERS.full, FLOWERS.near, 'stems'), FLOWERS.most);
    const heads = new THREE.InstancedMesh(head, fading(new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), FLOWERS.full, FLOWERS.near, 'heads'), FLOWERS.most);
    heads.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(FLOWERS.most * 3), 3);
    for (const m of [tufts, stems, heads]) { m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m); }
    let bedSpots = [];
    const cells = new Map();   // `${i},${j}` → { tufts: [x, y, z, size, turn, r, g, b]…, flowers: [x, y, z, size, turn, r, g, b]… }
    const colour = new THREE.Color();
    function cellOf(i, j, grass) {
        const key = `${i},${j}`;
        let c = cells.get(key);
        if (c && (!grass || c.grass)) return c;
        const fresh = !c;
        if (fresh) { c = { tufts: [], flowers: [], grass: false }; cells.set(key, c); }
        const x0 = i * CELL, z0 = j * CELL, mx = x0 + CELL / 2, mz = z0 + CELL / 2;
        const open = fromVillage(mx, mz, kept) > CELL;   // (the whole square far from anything kept clear: no need to ask of each blade)
        const seed = Math.imul(i, 73856093) ^ Math.imul(j, 19349663);
        const wet = eco.wetAt(mx, mz), dry = eco.dryAt(mx, mz), wood = eco.woodAt(mx, mz);
        const ok = (x, z) => meadowAt(x, z) && !tilled.has(Math.floor(x) + ',' + Math.floor(z)) && (open || fromVillage(x, z, kept) > 0.4);
        // grass: thick in the meadows, thinner in the woods and on dry tops
        const many = Math.round(CELL * CELL * TUFTS.each * (1 - wood * 0.6) * (1 - dry * 0.45));
        const base = colour.copy(MEADOW).lerp(LUSH, Math.min(1, wet * 1.2)).lerp(DRY, dry * 0.8);
        const [br, bg, bb] = [base.r, base.g, base.b];
        if (grass) for (let k = 0; k < many; k++) {
            const x = x0 + hash(seed, k * 8) * CELL, z = z0 + hash(seed, k * 8 + 1) * CELL;
            if (!ok(x, z)) continue;
            const clump = hash(Math.floor(x * 0.7) * 92821 ^ Math.floor(z * 0.7) * 68917, 3);   // (it grows in clumps: here thick and tall, there barely at all)
            if (clump < 0.12) continue;
            const lawn = lawnAt(x, z), hay = lawn ? 0 : hayAt(x, z, dry) * (1 - wet * 0.8);   // (gone to hay here: long, and straw-coloured)
            const r = hash(seed, k * 8 + 2), tall = (lawn ? 0.42 : 1) * (0.2 + 0.32 * hash(seed, k * 8 + 3) * (0.4 + 0.6 * clump)) * (1 + wet * 0.5) * (1 + hay * (0.9 + 0.5 * hash(seed, k * 8 + 7))), shade = 0.95 + 0.28 * hash(seed, k * 8 + 5), straw = hash(seed, k * 8 + 6) < 0.1 + dry * 0.3 ? 1 : 0;
            const g = Math.min(1, hay * (0.75 + 0.25 * hash(seed, k * 8 + 4)));
            c.tufts.push(x, eco.groundAt(x, z) - 0.02, z, tall, r * 6.283, (br + (HAY.r - br) * g) * shade * (1 + 0.25 * straw), (bg + (HAY.g - bg) * g) * shade * (1 - 0.03 * straw), (bb + (HAY.b - bb) * g) * shade * (1 - 0.4 * straw));
        }
        c.grass = grass;
        if (!fresh) return c;
        // flowers: in drifts across the meadows (most where it is open and not too dry), of the colours of the place
        const drift = hash(Math.imul(i >> 1, 31) ^ Math.imul(j >> 1, 17), 9), palette = wet > 0.45 ? PALETTES.wet : dry > 0.5 ? PALETTES.dry : PALETTES.meadow;
        const blooms = drift > 0.35 ? Math.round(CELL * CELL * 0.7 * (drift - 0.35) * 1.6 * (1 - wood) * (1 - dry * 0.4)) : 0;
        for (let k = 0; k < blooms; k++) {
            const cx = x0 + hash(seed, 9000 + k * 5) * CELL, cz = z0 + hash(seed, 9001 + k * 5) * CELL, own = palette[Math.floor(hash(seed, 9002 + k * 5) * palette.length)];
            for (let n = 0; n < 4; n++) {   // in a little clump of one kind
                const x = cx + (hash(seed, 9500 + k * 9 + n) - 0.5) * 0.8, z = cz + (hash(seed, 9600 + k * 9 + n) - 0.5) * 0.8;
                if (!ok(x, z) || lawnAt(x, z)) continue;
                colour.setHex(own).multiplyScalar(0.85 + 0.25 * hash(seed, 9700 + k * 9 + n));
                c.flowers.push(x, eco.groundAt(x, z), z, 0.32 + 0.22 * hash(seed, 9800 + k * 9 + n),   // (standing over the grass, as a meadow's do)
                    hash(seed, 9900 + k * 9 + n) * 6.283, colour.r, colour.g, colour.b);
            }
        }
        // the beds round the houses that stand in this square
        for (const [x, z] of bedSpots) {
            if (x < x0 || x >= x0 + CELL || z < z0 || z >= z0 + CELL) continue;
            const s = Math.floor(x * 31 + z * 17), own = PALETTES.bed[Math.floor(hash(s, 1) * PALETTES.bed.length)];
            colour.setHex(own).multiplyScalar(0.9 + 0.2 * hash(s, 2));
            c.flowers.push(x, land.heightAt(x, z), z, 0.2 + 0.14 * hash(s, 3), hash(s, 4) * 6.283, colour.r, colour.g, colour.b);
        }
        return c;
    }
    // LAID OUT ASIDE (Mikko 28.12.2026: "ruoho räpsyy kun kävelee"): a few patches a frame, so that no frame waits for
    // it — into arrays of its own, and only when the whole of it is there does it take the place of what is drawn.
    // Until then what was drawn stays: it reaches SLACK metres further than is seen.
    const aside = { tufts: new Float32Array(TUFTS.most * 16), tuftHue: new Float32Array(TUFTS.most * 3), stems: new Float32Array(FLOWERS.most * 16), heads: new Float32Array(FLOWERS.most * 16), headHue: new Float32Array(FLOWERS.most * 3) };
    let last = null, pending = [], cursor = 0, nt = 0, nf = 0, stale = true;   // stale: the ground changed since it was begun
    function nearby(focus) {
        const reach = FLOWERS.near, span = Math.ceil((reach + CELL) / CELL);
        const cx = Math.floor(focus[0] / CELL), cz = Math.floor(focus[1] / CELL);
        const list = [];
        for (let i = cx - span; i <= cx + span; i++) for (let j = cz - span; j <= cz + span; j++) {
            const far = Math.hypot((i + 0.5) * CELL - focus[0], (j + 0.5) * CELL - focus[1]);
            if (far <= reach + CELL) list.push({ i, j, far });
        }
        return list.sort((a, b) => a.far - b.far);
    }
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3();
    const put = (attribute, from, n) => { const k = n * attribute.itemSize; attribute.array.set(from.subarray(0, k)); attribute.clearUpdateRanges(); if (k) { attribute.addUpdateRange(0, k); attribute.needsUpdate = true; } };
    function update(eye, focus, near) {
        windy.uTime.value = performance.now() / 1000;
        windy.uPush.value.set(focus[0], focus[1]);   // (where one stands, the grass gives way)
        aimShrubs(eye);
        if (!near) { tufts.count = stems.count = heads.count = 0; stale = true; return; }
        const gone = last ? Math.hypot(focus[0] - last[0], focus[1] - last[1]) : Infinity;
        if (stale || gone >= (cursor < pending.length ? SLACK * 2 : AGAIN)) {   // (one begun is finished first, unless one is far from it already)
            last = [...focus]; pending = nearby(last); cursor = nt = nf = 0; stale = false;
        }
        if (cursor >= pending.length) return;
        const deadline = performance.now() + 4, reach = FLOWERS.near;
        const start = cursor;
        while (cursor < pending.length && (cursor === start || performance.now() < deadline)) {
            const { i, j, far } = pending[cursor++];
            const c = cellOf(i, j, far < TUFTS.near + CELL);
            if (far < TUFTS.near + CELL) for (let k = 0; k < c.tufts.length && nt < TUFTS.most; k += 8) {
                const x = c.tufts[k], z = c.tufts[k + 2], d = Math.hypot(x - last[0], z - last[1]);
                if (d > TUFTS.near + SLACK || (d > TUFTS.full - SLACK && dueOf(x, z) > ringOf2(d - SLACK, TUFTS.full, TUFTS.near) * 1.25)) continue;   // thinner further off — each by its own number, as the shader has it (COMING IN)
                const tall = c.tufts[k + 3];
                m.compose(at.set(x, c.tufts[k + 1], z), q.setFromAxisAngle(UP, c.tufts[k + 4]), size.set(tall * 1.4, tall, tall * 1.4));
                m.toArray(aside.tufts, nt * 16);
                aside.tuftHue[nt * 3] = c.tufts[k + 5]; aside.tuftHue[nt * 3 + 1] = c.tufts[k + 6]; aside.tuftHue[nt * 3 + 2] = c.tufts[k + 7];
                nt++;
            }
            for (let k = 0; k < c.flowers.length && nf < FLOWERS.most; k += 8) {
                const x = c.flowers[k], z = c.flowers[k + 2];
                if (Math.hypot(x - last[0], z - last[1]) > reach + SLACK) continue;   // (past `near` they are not in: the shader has them out — COMING IN)
                const tall = c.flowers[k + 3];
                m.compose(at.set(x, c.flowers[k + 1], z), q.setFromAxisAngle(UP, c.flowers[k + 4]), size.set(tall, tall, tall));
                m.toArray(aside.stems, nf * 16);
                m.compose(at, q, size.set(tall * 0.5, tall, tall * 0.5)); m.toArray(aside.heads, nf * 16);   // (a head the size of a flower's, on a stem as tall as the grass)
                aside.headHue[nf * 3] = c.flowers[k + 5]; aside.headHue[nf * 3 + 1] = c.flowers[k + 6]; aside.headHue[nf * 3 + 2] = c.flowers[k + 7];
                nf++;
            }
        }
        if (cursor < pending.length) return;
        put(tufts.instanceMatrix, aside.tufts, nt); put(tufts.instanceColor, aside.tuftHue, nt);
        put(stems.instanceMatrix, aside.stems, nf); put(heads.instanceMatrix, aside.heads, nf); put(heads.instanceColor, aside.headHue, nf);
        tufts.count = nt; stems.count = heads.count = nf;
    }
    // Ground that is tilled (farming.js): nothing of the meadow comes up through a bed. keys: 'x,z' of every square
    // metre that is one; changed: those that came or went ([[x, z], …]).
    function bare(keys, changed) {
        tilled = keys;
        for (const [x, z] of changed) cells.delete(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`);
        if (changed.length) stale = true;
    }
    function forget(changed) {
        for (const [ix, iz] of changed) cells.delete(`${Math.floor((LAND.x0 + ix) / CELL)},${Math.floor((LAND.z0 + iz) / CELL)}`);
        stale = true;
    }
    const grassAt = (x, z) => meadowAt(x, z) && fromVillage(x, z, kept) > 0.4;
    return { group, plant, update, forget, bare, grassAt, ready: () => !last || (!stale && cursor >= pending.length) };
}
