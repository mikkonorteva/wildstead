// The trees of the village: real ones, where the village says a tree stands (garden.js, eco.js: [{ pos, height,
// radius, seed, turn }]). Brought over from City (its src/trees.js): birches, oaks and a garden tree, each a model
// with its bark and its leaves in one picture (src/assets/trees), and now and then a cherry in flower, which is made
// here (core/sakura.js) of its own picture. Each tree is the kind its own number makes it, as tall as it is said to be,
// turned its own way, a little lighter or darker than its neighbour; drawn as instances, and as one of three things by
// how far it is from the eye — its full model; a lighter model with fewer and larger leaves; that again with a third
// of its leaves, each so much the larger (made here, thinned); from far off a lump in the colour of its leaves; and
// further yet, out on the mountains, a fleck of it (asked again a few times a second, in aimTrees).
//
// What the models say in their vertex colours (they were made for a game): red how deep in the crown a leaf is, and
// so how dark; green how far along its twig, and so how much it moves in the wind; blue which way it has got in its
// swaying; alpha whether it is a leaf at all. The normals of the leaves are those of the crown, not of the cards the
// leaves are on, and are the same seen from either side.
//
//   loadTrees(anisotropy) → a promise: the models and the pictures have come
//   plantTrees(group, points, { shadows, far }) the trees, in a group of the scene (again whenever the points change) —
//                               each group a stand of its own; shadows: false for those far out, where no shadow falls;
//                               far: where each way of drawing gives way to the next, metres (as FAR)
//   aimTrees(camera, now)       every frame it is drawn: which trees are near, and the wind
//   leafStuff()                 what the birch's leaves are drawn with (for hedges: lush.js), once they have come
import * as THREE from 'three';
import { foliageMipmaps } from './core/foliage-texture.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sakura } from './core/sakura.js';
import birchA from './assets/trees/birch_a.glb?url';
import birchAFar from './assets/trees/birch_a_lod1.glb?url';
import birchB from './assets/trees/birch_b.glb?url';
import birchBFar from './assets/trees/birch_b_lod1.glb?url';
import oakA from './assets/trees/oak_a.glb?url';
import oakAFar from './assets/trees/oak_a_lod2.glb?url';
import oakB from './assets/trees/oak_b.glb?url';
import oakBFar from './assets/trees/oak_b_lod1.glb?url';
import gardenA from './assets/trees/garden_tree_a.glb?url';
import gardenAFar from './assets/trees/garden_tree_a_lod1.glb?url';
import birchMap from './assets/trees/cartoon/birch.webp';
import gardenMap from './assets/trees/cartoon/garden.webp';
import oakMap from './assets/trees/cartoon/oak.webp';
import sakuraMap from './assets/trees/cartoon/sakura.webp';

// share: how many of the trees are of the kind, to the others; leaf, bark: its colours from far off.
// (A tree's point may say which kind it would rather be — kind: 'birch' | 'oak' | 'garden' | 'cherry' — eco.js does.)
const KINDS = [
    { name: 'birch', share: 0.2, near: birchA, mid: birchAFar, map: birchMap, leaf: 0x6f9440, bark: 0xcfcdc4 },
    { name: 'birch', share: 0.2, near: birchB, mid: birchBFar, map: birchMap, leaf: 0x6f9440, bark: 0xcfcdc4 },
    { name: 'oak', share: 0.2, near: oakA, mid: oakAFar, map: oakMap, leaf: 0x5f7332, bark: 0x4f463c },
    { name: 'oak', share: 0.2, near: oakB, mid: oakBFar, map: oakMap, leaf: 0x5f7332, bark: 0x4f463c },
    { name: 'garden', share: 0.2, near: gardenA, mid: gardenAFar, map: gardenMap, leaf: 0x3f6030, bark: 0x3a3035 },   // large dark leaves, as a lime has
];
const CHERRIES = [3, 8, 21];   // the cherries: the numbers of the trees made (core/sakura.js), no two alike
const BLOSSOM = 0xf2d3da, CHERRY_BARK = 0x3e2e2a;   // a cherry from far off
const FAR = [40, 75, 420, 900];   // metres: nearer than these a tree is its full model, its lighter one, its thinned one, a lump — beyond, a fleck
const CUT = 0.42;             // how much of a leaf's picture must be there for it to be leaf
const made = [];              // the kinds that have come: { name, share, tall, wide, levels: [[geometry] ×5], stuff: [material ×5], depth }
const wind = { value: 0 };
let ready = null, birchStuff = null;
const stands = new Map(), aimed = { at: new THREE.Vector3(), when: 0 };   // stands: group → its trees, as they are drawn

// Every mesh of a model as a geometry, with what its vertex colours say taken apart: color (how dark, for the
// leaves), sway (how much it moves, and how far on in it).
function shapesOf(gltf) {
    const out = [];
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((o) => {
        if (!o.isMesh) return;
        const g = o.geometry.clone().applyMatrix4(o.matrixWorld), said = g.attributes.color, n = g.attributes.position.count;
        const shade = new Float32Array(n * 3), sway = new Float32Array(n * 2);
        for (let i = 0; i < n; i++) {
            const leaf = said ? said.getW(i) > 0.5 : false, dark = leaf ? 0.42 + 0.58 * said.getX(i) : 0.9;
            shade[i * 3] = shade[i * 3 + 1] = shade[i * 3 + 2] = dark;
            if (leaf) { sway[i * 2] = said.getY(i); sway[i * 2 + 1] = said.getZ(i); }
        }
        g.setAttribute('color', new THREE.BufferAttribute(shade, 3));
        g.setAttribute('sway', new THREE.BufferAttribute(sway, 2));
        out.push(g);
    });
    return out;
}
// How tall a model is, and how far its crown reaches from its trunk.
function sizeOf(shapes) {
    let tall = 0, wide = 0;
    for (const g of shapes) {
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { tall = Math.max(tall, p.getY(i)); wide = Math.max(wide, Math.hypot(p.getX(i), p.getZ(i))); }
    }
    return { tall: tall || 1, wide: wide || 1 };
}
// The lighter model thinned again, for further off: of its bark the trunk and the boughs — the larger third of it;
// the twigs are not seen from there — and of its leaves (each card two triangles that share an edge, one after the
// other) one in three, each half as large again about its own middle.
function thinned(shapes, keep = 3, grow = 1.5, bark = 0.3) {
    return shapes.map((g) => {
        const index = g.index ? g.index.array : Uint32Array.from({ length: g.attributes.position.count }, (_, i) => i), sway = g.attributes.sway.array, p = g.attributes.position;
        const leafy = (k) => sway[index[k] * 2] > 0 || sway[index[k + 1] * 2] > 0 || sway[index[k + 2] * 2] > 0;
        const shared = (a, b) => { let n = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (index[a + i] === index[b + j]) n++; return n; };
        const cards = [];
        for (let k = 0; k < index.length; k += 3) {
            if (leafy(k) && k + 3 < index.length && leafy(k + 3) && shared(k, k + 3) >= 2) { cards.push([k, k + 3]); k += 3; } else cards.push([k]);
        }
        const kept = [], pos = p.array.slice(), moved = new Uint8Array(p.count), P = p.array;
        const area = (k) => { const [a, b, c] = [index[k], index[k + 1], index[k + 2]].map(v => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]); const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; return Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]); };
        const woody = cards.filter(c => !leafy(c[0])).map(c => area(c[0])).sort((a, b) => b - a), least = woody[Math.floor(woody.length * bark)] ?? 0;
        let n = 0;
        for (const tris of cards) {
            const leaf = leafy(tris[0]);
            if (leaf && n++ % keep) continue;
            if (!leaf && area(tris[0]) < least) continue;
            if (leaf) {   // half as large again, about its middle
                const vs = [...new Set(tris.flatMap(k => [index[k], index[k + 1], index[k + 2]]))], c = [0, 0, 0];
                for (const v of vs) for (let j = 0; j < 3; j++) c[j] += p.array[v * 3 + j] / vs.length;
                for (const v of vs) if (!moved[v]) { moved[v] = 1; for (let j = 0; j < 3; j++) pos[v * 3 + j] = c[j] + (p.array[v * 3 + j] - c[j]) * grow; }
            }
            for (const k of tris) kept.push(index[k], index[k + 1], index[k + 2]);
        }
        const out = g.clone();
        out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        out.setIndex(kept);
        return out;
    });
}
// A tree from far off: a lump in the colour of its leaves on a trunk in the colour of its bark, as tall and as wide
// (fleck: from further yet — the lump of the fewest sides, and no trunk to see).
function lumpOf(tall, wide, leaf, bark, fleck = false) {
    const crown = new THREE.IcosahedronGeometry(1, fleck ? 0 : 1), trunk = new THREE.CylinderGeometry(tall * 0.012, tall * 0.02, tall * 0.5, 5, 1, true).toNonIndexed();
    crown.scale(wide * 0.78, tall * 0.37, wide * 0.78).translate(0, tall * 0.63, 0);
    trunk.translate(0, tall * 0.25, 0);
    const coloured = (g, hex, shaded) => {
        const c = new THREE.Color(hex), p = g.attributes.position, tint = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) { const k = shaded ? 0.7 + 0.45 * Math.max(0, Math.min(1, (p.getY(i) - tall * 0.26) / (tall * 0.74))) : 1; tint.set([c.r * k, c.g * k, c.b * k], i * 3); }
        g.setAttribute('color', new THREE.BufferAttribute(tint, 3));
        g.deleteAttribute('uv');
        return g;
    };
    return fleck ? coloured(crown.toNonIndexed(), leaf, true) : mergeGeometries([coloured(crown, leaf, true), coloured(trunk, bark, false)]);
}
// The leaves' picture as it is drawn: made here, each smaller picture of it too (its mipmaps, which are what is seen
// further off) — the colour of each the average of the leaf under it, not of leaf and nothing, and its edges drawn out
// until as much of it is leaf as of the whole picture. (Made the ordinary way, the smaller pictures are mostly
// half-leaf, which is cut away as no leaf at all: far off a crown thins to a sparkle that crawls as one moves.)
function foliage(image, cut, anisotropy) {
    const w = image.width, h = image.height, canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const pen = canvas.getContext('2d', { willReadFrequently: true });
    pen.drawImage(image, 0, 0);
    const first = new Uint8Array(pen.getImageData(0, 0, w, h).data.buffer.slice(0));
    const mipmaps = foliageMipmaps(first, w, h, cut);
    const map = new THREE.DataTexture(mipmaps[0].data, w, h, THREE.RGBAFormat);
    map.mipmaps = mipmaps; map.generateMipmaps = false;
    map.minFilter = THREE.LinearMipmapLinearFilter; map.magFilter = THREE.LinearFilter;
    map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = anisotropy;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;   // (the bark goes on up the trunk)
    map.needsUpdate = true;
    return map;
}
// What the leaves and the bark are made of: the picture, cut out where there is no leaf; lit the same from both
// sides of a card (the normals are the crown's); and moving a little in the wind, the tips of the twigs most.
const NORMAL = THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', '');
function leafy(material) {
    material.onBeforeCompile = (shader) => {
        shader.uniforms.uWind = wind;
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nattribute vec2 sway;\nuniform float uWind;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float t = uWind + sway.y * 6.2832;\n#ifdef USE_INSTANCING\n t += instanceMatrix[3].x * 1.3 + instanceMatrix[3].z * 1.7;\n#endif\n transformed += vec3(sin(t) * 0.04, sin(t * 0.63 + 1.7) * 0.022, cos(t * 0.81) * 0.04) * sway.x; }');
        shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', NORMAL);
        // Cartoon colour blocks are authored in the atlas: keep normal texture filtering.
    };
    material.customProgramCacheKey = () => 'village-tree-crisp';
    return material;
}
const leafMaterial = (map, light) => leafy(new THREE.MeshLambertMaterial({ map, color: new THREE.Color(light, light, light), alphaTest: CUT, /* (not alphaToCoverage: on rounded clumps it drew a pale line round every one — 29.11.2026) */  side: THREE.DoubleSide, vertexColors: true }));

export const treesReady = () => made.length > 0;
export const leafStuff = () => birchStuff;
export function loadTrees(anisotropy = 4) {
    if (ready) return ready;
    const gltf = new GLTFLoader(), pictures = new THREE.TextureLoader(), asked = new Map();
    const model = (url) => new Promise((ok, no) => gltf.load(url, ok, undefined, no));
    const picture = (url) => { if (!asked.has(url)) asked.set(url, new Promise((ok, no) => pictures.load(url, ok, undefined, no))); return asked.get(url); };
    const stuffs = new Map();   // a picture → what is made of it: the kinds that share a picture share this
    const LUMP = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const own = (picture) => foliage(picture.image, CUT, anisotropy);   // (as a glTF has its pictures: v down from the top)
    ready = Promise.all(KINDS.map(async (kind) => {
        const [near, mid, map] = await Promise.all([model(kind.near), model(kind.mid), picture(kind.map)]);
        if (!stuffs.has(map)) {
            const leaves = own(map);
            stuffs.set(map, {
                material: leafMaterial(leaves, 1.25),   // a little lighter than the picture: the light that comes through leaves is not reckoned otherwise
                depth: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leaves, alphaTest: CUT, side: THREE.DoubleSide }),   // the shadow of leaves, not of the cards they are on
            });
        }
        const { material, depth } = stuffs.get(map), shapes = shapesOf(near), { tall, wide } = sizeOf(shapes);
        if (kind.map === birchMap) birchStuff = material;
        const lighter = shapesOf(mid);
        return { name: kind.name, share: kind.share, tall, wide, levels: [shapes, lighter, thinned(lighter, 4, 1.7), [lumpOf(tall, wide, kind.leaf, kind.bark)], [lumpOf(tall, wide, kind.leaf, kind.bark, true)]], stuff: [material, material, material, LUMP, LUMP], depth };
    })).then(async (all) => {
        made.push(...all);
        try {   // the cherries: their picture brought in, the trees made here — each for near by and for further off
            const map = own(await picture(sakuraMap)), material = leafMaterial(map, 1.2);
            const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: CUT, side: THREE.DoubleSide });
            const shape = (tree) => {
                const g = new THREE.BufferGeometry();
                for (const [name, n] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3], ['sway', 2]]) g.setAttribute(name, new THREE.BufferAttribute(tree[name], n));
                g.setIndex(new THREE.BufferAttribute(tree.index, 1));
                return g;
            };
            for (const seed of CHERRIES) {
                const near = sakura(seed);
                const lighter = [shape(sakura(seed, { far: true }))];
                made.push({ name: 'cherry', share: 1, tall: near.tall, wide: near.wide, levels: [[shape(near)], lighter, thinned(lighter, 2, 1.3), [lumpOf(near.tall, near.wide * 1.1, BLOSSOM, CHERRY_BARK)], [lumpOf(near.tall, near.wide * 1.1, BLOSSOM, CHERRY_BARK, true)]], stuff: [material, material, material, LUMP, LUMP], depth });
            }
        } catch (err) { console.warn('trees: no cherries —', err?.message ?? err); }
    });
    return ready;
}

const hash = (n, k = 0) => { let h = Math.imul(n + 1, 2654435761) ^ Math.imul(k + 7, 40503); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const place = new THREE.Matrix4(), turned = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3();
// Which of the kinds a tree is: the one its point asks for, if it has come — else whichever its number makes it,
// among the birches, oaks and garden trees (a cherry only where one is asked for).
function kindOf(t, kinds) {
    const wanted = t.kind ? kinds.filter(k => k.kind.name === t.kind) : [], among = wanted.length ? wanted : kinds.filter(k => k.kind.name !== 'cherry');
    const total = among.reduce((sum, k) => sum + k.kind.share, 0);
    let pick = hash(t.seed) * total, k = 0;
    while (k < among.length - 1 && pick >= among[k].kind.share) pick -= among[k++].kind.share;
    return among[k];
}
export function plantTrees(group, points, { shadows = true, far = FAR, casting = 3 } = {}) {   // casting: how many of the nearer ways of drawing cast a shadow
    for (const child of [...group.children]) { group.remove(child); child.dispose(); }   // (the shapes and what they are made of are kept)
    stands.delete(group);
    if (!made.length || !points.length) return;
    const kinds = made.map(kind => ({ kind, trees: [] }));
    for (const t of points) {
        const { kind, trees } = kindOf(t, kinds), cherry = kind.name === 'cherry', tall = cherry ? Math.min(t.height, 9) : t.height;   // (a cherry is no great height: it is wide)
        const high = tall / kind.tall, across = high * Math.max(cherry ? 0.9 : 0.75, Math.min(1.3, t.radius / (kind.wide * high)));   // as tall as it is said to be; its crown nearer what is said of that
        place.compose(at.set(t.pos[0], t.pos[1], t.pos[2]), turned.setFromAxisAngle(UP, (t.turn ?? 0) * Math.PI / 180), size.set(across, high, across));
        const light = (cherry ? 0.92 + 0.12 * hash(t.seed, 1) : 0.84 + 0.26 * hash(t.seed, 1)) * (t.light ?? 1), warm = hash(t.seed, 2) * 0.08 + (t.warm ?? 0);   // no two quite the same green — nor the same blush
        trees.push({ x: t.pos[0], y: t.pos[1] + tall * 0.6, z: t.pos[2], matrix: place.toArray(), tint: cherry ? [light, light * (1 - warm * 0.6), light * (1 - warm * 0.3)] : [light * (1 + warm), light, light * (1 - warm)] });
    }
    const instanced = (kind, level, most) => kind.levels[level].map((geometry) => {
        const mesh = new THREE.InstancedMesh(geometry, kind.stuff[level], most);
        mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(most * 3), 3);
        if (level < 3) mesh.customDepthMaterial = kind.depth;
        mesh.castShadow = shadows && level < casting; mesh.receiveShadow = true;   // (a lump casts none: it is too far off for its shadow to be seen)
        mesh.frustumCulled = false;   // they stand all over the land
        mesh.count = 0;
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
        group.add(mesh);
        return mesh;
    });
    const reach = far.map(d => d * d);
    stands.set(group, kinds.filter(k => k.trees.length).map(({ kind, trees }) => ({ trees, reach, levels: [0, 1, 2, 3, 4].map(level => instanced(kind, level, trees.length)) })));
    aimed.when = 0;
}
export function aimTrees(camera, now = performance.now()) {
    wind.value = now / 1000 * 1.3;
    if (!stands.size) return;
    if (aimed.when && (now - aimed.when < 250 || aimed.at.distanceToSquared(camera.position) < 4)) return;   // not so often — and not while one stands
    aimed.when = now; aimed.at.copy(camera.position);
    const { x, y, z } = camera.position, counts = [0, 0, 0, 0, 0];
    for (const planted of stands.values()) for (const kind of planted) {
        counts.fill(0);
        for (const tree of kind.trees) {
            const d = (tree.x - x) ** 2 + (tree.y - y) ** 2 + (tree.z - z) ** 2, r = kind.reach, level = d < r[0] ? 0 : d < r[1] ? 1 : d < r[2] ? 2 : d < r[3] ? 3 : 4, i = counts[level]++;
            for (const mesh of kind.levels[level]) { mesh.instanceMatrix.array.set(tree.matrix, i * 16); mesh.instanceColor.array.set(tree.tint, i * 3); }
        }
        kind.levels.forEach((meshes, level) => { for (const mesh of meshes) { mesh.count = counts[level]; mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; } });
    }
}
