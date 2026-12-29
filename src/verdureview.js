// What grows low on the islands (verdure.js), drawn: plain shapes in flat colours with edges, as the ground is; one draw
// for each kind of them over the whole island one is on. Worked out a few rows a frame, aside, and put in place whole.
//
//   const v = verdureView({ groundAt, sea })
//   v.group
//   v.show(l, world)      the island one is on (world: verdure.js growing) — begun anew; what was there stays till it is done
//   v.frame(ms)           each frame: a little more of it; the wind
//   v.bare(is)            the square metres where nothing grows now (a Set of 'x,z'): dug, mown, built on
//   v.moved(l, cells)     the ground changed there ([[x, z], …]): what stands on it goes down with it
//   v.ready()             the whole of it is there · v.grown() → { l, list }: what does grow there (flutter.js lives on it)
import * as THREE from 'three';
import { growing, KINDS } from './verdure.js';

const UP = [0, 1, 0], hex = (c) => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
const rand = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
// A shape being put together: corners with a colour; own: 1 where it takes the colour each one is given.
function shape() {
    const pos = [], nor = [], col = [], own = [];
    const tri = (a, b, c, ca, cb = ca, cc = cb, o = 0, n = null) => {
        if (!n) { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l); }
        for (const [p, q] of [[a, ca], [b, cb], [c, cc]]) { pos.push(...p); nor.push(...n); col.push(...q); own.push(o); }
    };
    // a blade, or a leaf: out from a foot, up to a knee as wide as it gets, and over to a point
    const blade = ([x, z], turn, { tall, out, wide, knee = 0.5, over = 1, foot = 0.4 }, root, mid, tip, o = 0) => {
        const dx = Math.cos(turn), dz = Math.sin(turn), sx = -dz * wide / 2, sz = dx * wide / 2, n = [dx * 0.3, 0.95, dz * 0.3];
        const p = (d, y, w) => [[x + dx * d - sx * w, y, z + dz * d - sz * w], [x + dx * d + sx * w, y, z + dz * d + sz * w]];
        const [a, b] = p(0, 0, foot), [c, d] = p(out * knee * 0.55, tall * knee * 1.25, 1), e = [x + dx * out, tall * over, z + dz * out];
        tri(a, b, d, root, root, mid, o, n); tri(a, d, c, root, mid, mid, o, n); tri(c, d, e, mid, mid, tip, o, n);
    };
    const disc = ([x, y, z], r, sides, lean, turn, c, o = 0, cup = 0) => { const at = (i) => { const a = turn + i / sides * Math.PI * 2; return [x + Math.cos(a) * r, y + cup + Math.cos(a - lean[1]) * r * lean[0], z + Math.sin(a) * r]; }; for (let i = 0; i < sides; i++) tri([x, y, z], at(i + 1), at(i), c, c, c, o, UP); };
    const lump = ([x, y, z], [a, b, d], seed, c, top) => {   // a stone: a rough ball of eight sides and three rings, its top another colour
        const R = rand(seed), S = 7, rings = [[0.92, -0.35], [1, 0.25], [0.62, 0.8]], pts = rings.map(([r, h]) => Array.from({ length: S }, (_, i) => { const t = i / S * Math.PI * 2 + 0.3 * R(), q = r * (0.8 + 0.34 * R()); return [x + Math.cos(t) * a * q, y + b * (h + 0.16 * (R() - 0.5)), z + Math.sin(t) * d * q]; })), peak = [x + a * 0.15 * (R() - 0.5), y + b * 1.02, z];
        const face = (p, q, s) => { const u = q.map((v, i) => v - p[i]), w = s.map((v, i) => v - p[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; const t = n[1] / l > 0.62 ? top : c, sh = 0.9 + 0.2 * R(); tri(p, q, s, t.map(v => v * sh)); };
        for (let k = 0; k < 2; k++) for (let i = 0; i < S; i++) { const j = (i + 1) % S; face(pts[k][i], pts[k + 1][i], pts[k + 1][j]); face(pts[k][i], pts[k + 1][j], pts[k][j]); }
        for (let i = 0; i < S; i++) face(pts[2][i], peak, pts[2][(i + 1) % S]);
    };
    const bar = (a, b, r0, r1, c, end = c) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), u = d.map(v => v / l), s = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [-u[2], 0, u[0]], sl = Math.hypot(...s), p = s.map(v => v / sl), q = [u[1] * p[2] - u[2] * p[1], u[2] * p[0] - u[0] * p[2], u[0] * p[1] - u[1] * p[0]], N = 6; const at = (o, r, i) => { const t = i / N * Math.PI * 2; return o.map((v, k) => v + (p[k] * Math.cos(t) + q[k] * Math.sin(t)) * r); }; for (let i = 0; i < N; i++) { const A = at(a, r0, i), B = at(a, r0, i + 1), C = at(b, r1, i), D = at(b, r1, i + 1); tri(A, B, D, c); tri(A, D, C, c); tri(a, B, A, end); tri(b, C, D, end); } };
    const made = () => { const g = new THREE.BufferGeometry(); for (const [name, list, n] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['own', own, 1]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n)); return g; };
    return { tri, blade, disc, lump, bar, made };
}

const C = Object.fromEntries(Object.entries({
    root: 0x3f7f4c, mid: 0x67a85a, tip: 0xb4d873, stem: 0x4c8a4a, heart: 0xf5c542, fernRoot: 0x2f6e46, fern: 0x4b9455, fernTip: 0x86c06a, leafRoot: 0x3d8253, leaf: 0x5fa765, leafTip: 0x8fcb78,
    reed: 0x5d9a5a, reedTip: 0xb8cf78, cat: 0x7a5236, sandRoot: 0x8fa068, sandMid: 0xb3bd77, sandTip: 0xe2dc9e, rock: 0x8d93a3, rockTop: 0xb3b8c0, moss: 0x7fae6a, wet: 0x6f7889, pebble: 0xb9b3aa, pebble2: 0x8f8c92, shell: 0xfbe9dc, star: 0xf08a5d, weed: 0x6f8a4a, weed2: 0x8b8f4c, bleached: 0xcdbfa8, bleachedEnd: 0xe5dac6, bark: 0x7b5b45, wood: 0xd2ab7a, petal: 0xf7b6cf, petal2: 0xfbd8e4,
}).map(([k, v]) => [k, hex(v)]));
const MAKE = {
    tussock(s) { const R = rand(5); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + R() * 0.5, f = 0.05 + 0.12 * R(); s.blade([Math.cos(a) * f, Math.sin(a) * f], a, { tall: 0.62 + 0.42 * R(), out: 0.34 + 0.4 * R(), wide: 0.13 + 0.05 * R(), over: 0.82 + 0.2 * R() }, C.root, C.mid, C.tip, 1); } },
    daisies(s) {
        const R = rand(21);
        for (let i = 0; i < 7; i++) { const a = R() * 6.283; s.blade([Math.cos(a) * 0.22 * R(), Math.sin(a) * 0.22 * R()], a, { tall: 0.2 + 0.1 * R(), out: 0.26, wide: 0.08 }, C.root, C.mid, C.tip); }
        for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 0.1 + 0.4 * Math.sqrt(i / 9), x = Math.cos(a) * d, z = Math.sin(a) * d, y = 0.26 + 0.18 * R(), r = 0.075 + 0.03 * R(); s.tri([x - 0.012, 0, z], [x + 0.012, 0, z], [x, y, z], C.stem, C.stem, C.stem, 0, UP); s.disc([x, y, z], r, 6, [0.35, R() * 6.283], a, [1, 1, 1], 1); s.disc([x, y + 0.014, z], r * 0.4, 5, [0.35, 1], a, C.heart); }
    },
    spires(s) {
        const R = rand(33);
        for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; s.blade([0, 0], a, { tall: 0.3, out: 0.32, wide: 0.13, over: 0.7 }, C.leafRoot, C.leaf, C.leafTip); }
        for (let i = 0; i < 4; i++) { const a = i * 2.1 + 0.4, d = i ? 0.2 : 0, x = Math.cos(a) * d, z = Math.sin(a) * d, tall = 0.95 - i * 0.13; s.tri([x - 0.015, 0, z], [x + 0.015, 0, z], [x, tall, z], C.stem, C.stem, C.stem, 0, UP); const n = 6; for (let k = 0; k < n; k++) { const y = tall * (0.42 + 0.58 * k / n), r = 0.085 * (1 - k / n * 0.72); s.disc([x, y, z], r, 5, [0.2, R() * 6.283], k, (k > n - 3 ? [1.25, 1.2, 1.2] : [0.85 + 0.05 * k, 0.85 + 0.05 * k, 0.85 + 0.05 * k]), 1, -0.045); } }
    },
    fern(s) { const R = rand(44); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + R() * 0.3, long = 0.62 + 0.24 * R(), high = 0.42 + 0.16 * R(), dx = Math.cos(a), dz = Math.sin(a), n = 5; let was = null; for (let k = 0; k <= n; k++) { const t = k / n, d = long * t, y = high * Math.sin(t * 2.3) / Math.sin(1.57), w = 0.13 * Math.sin(Math.min(1, t * 1.25 + 0.1) * 3.0) * (1 - t * 0.3), p = [dx * d, y, dz * d], l = [p[0] - dz * w, y - 0.03, p[2] + dx * w], r = [p[0] + dz * w, y - 0.03, p[2] - dx * w], c = C.fernRoot.map((v, q) => v + ((t < 0.5 ? C.fern : C.fernTip)[q] - v) * t); if (was) { s.tri(was.p, l, p, was.c, c, c, 0, [dx * 0.3, 0.95, dz * 0.3]); s.tri(was.p, p, r, was.c, c, c, 0, [dx * 0.2, 0.85, dz * 0.2]); } was = { p, c }; } } },
    leaves(s) { const R = rand(55); for (let i = 0; i < 9; i++) { const a = i * 2.4 + R() * 0.4, u = i / 9; s.blade([0, 0], a, { tall: 0.28 + 0.5 * u, out: 0.62 - 0.36 * u, wide: 0.27 + 0.06 * R(), knee: 0.62, over: 0.72, foot: 0.2 }, C.leafRoot, i % 2 ? C.leaf : C.leaf.map(v => v * 0.88), C.leafTip); } },
    reeds(s) { const R = rand(66); for (let i = 0; i < 10; i++) { const a = R() * 6.283, d = 0.26 * R(); s.blade([Math.cos(a) * d, Math.sin(a) * d], a, { tall: 1.05 + 0.5 * R(), out: 0.16 + 0.3 * R(), wide: 0.07, knee: 0.6 }, C.fernRoot, C.reed, C.reedTip); } for (const [x, z, h] of [[0.1, 0.05, 1.3], [-0.12, 0.1, 1.1], [0.02, -0.16, 1.45]]) { s.bar([x, 0, z], [x, h, z], 0.012, 0.01, C.stem); s.bar([x, h - 0.26, z], [x, h - 0.04, z], 0.036, 0.034, C.cat); } },
    marram(s) { const R = rand(77); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + R() * 0.6; s.blade([Math.cos(a) * 0.08, Math.sin(a) * 0.08], a, { tall: 0.7 + 0.45 * R(), out: 0.4 + 0.45 * R(), wide: 0.075, over: 0.8 }, C.sandRoot, C.sandMid, C.sandTip); } },
    stone(s) { s.lump([0, 0.16, 0], [0.62, 0.5, 0.5], 3, C.rock, C.rockTop); s.lump([0.62, 0.05, 0.28], [0.26, 0.24, 0.3], 8, C.wet, C.rock); },
    pebbles(s) { const R = rand(88); for (let i = 0; i < 6; i++) { const a = i * 2.4, d = 0.12 + 0.42 * R(), r = 0.06 + 0.07 * R(); s.lump([Math.cos(a) * d, 0.015, Math.sin(a) * d], [r, r * 0.6, r * 0.85], 90 + i, i % 2 ? C.pebble : C.pebble2, C.pebble.map(v => v * 1.15)); } },
    shells(s) { const star = (x, z, r) => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, p = (q, d, y) => [x + Math.cos(q) * d, y, z + Math.sin(q) * d]; s.tri([x, 0.05, z], p(a, r, 0.02), p(a - 0.62, r * 0.42, 0.02), C.star); s.tri([x, 0.05, z], p(a + 0.62, r * 0.42, 0.02), p(a, r, 0.02), C.star); } }; star(0.2, 0.1, 0.15); for (const [x, z, r] of [[-0.18, 0.05, 0.1], [-0.02, -0.24, 0.075]]) for (let i = 0; i < 5; i++) { const p = (k) => { const a = -0.3 + k / 5 * 3.74; return [x + Math.cos(a) * r, 0.03, z + Math.sin(a) * r]; }; s.tri([x, 0.07, z - r * 0.4], p(i + 1), p(i), i % 2 ? C.shell : C.shell.map(v => v * 0.86)); } },
    weed(s) { const R = rand(99); for (let i = 0; i < 8; i++) { const a = i * 0.785 + R(), l = 0.2 + 0.26 * R(), w = 0.07, c = i % 2 ? C.weed : C.weed2, dx = Math.cos(a), dz = Math.sin(a), x = (R() - 0.5) * 0.5, z = (R() - 0.5) * 0.24; s.tri([x - dz * w, 0.025, z + dx * w], [x + dz * w, 0.025, z - dx * w], [x + dx * l, 0.03, z + dz * l], c, c, c, 0, UP); s.tri([x - dz * w, 0.025, z + dx * w], [x - dx * l * 0.6, 0.03, z - dz * l * 0.6], [x + dz * w, 0.025, z - dx * w], c, c, c, 0, UP); } },
    driftwood(s) { s.bar([-0.8, 0.08, 0], [0.1, 0.13, 0.06], 0.1, 0.09, C.bleached, C.bleachedEnd); s.bar([0.1, 0.13, 0.06], [0.85, 0.09, -0.12], 0.09, 0.05, C.bleached, C.bleachedEnd); s.bar([-0.1, 0.13, 0.03], [0.16, 0.42, 0.34], 0.045, 0.02, C.bleached, C.bleachedEnd); s.bar([-0.45, 0.1, 0], [-0.62, 0.3, -0.3], 0.035, 0.015, C.bleached, C.bleachedEnd); },
    petals(s) { const R = rand(123); for (let i = 0; i < 13; i++) { const x = (R() - 0.5) * 1.7, z = (R() - 0.5) * 1.7, a = R() * 6.283, r = 0.05 + 0.03 * R(), p = (t, q) => [x + Math.cos(a + t) * r * q, 0.035, z + Math.sin(a + t) * r * q], c = i % 3 ? C.petal : C.petal2; s.tri(p(0, 1.3), p(2, 0.8), p(4.2, 0.8), c, c, c, 0, UP); } },
    log(s) { s.bar([-0.75, 0.17, 0], [0.75, 0.17, 0.1], 0.19, 0.17, C.bark, C.wood); s.bar([0.2, 0.24, 0.05], [0.36, 0.52, 0.2], 0.05, 0.035, C.bark, C.wood); for (const [x, z, l] of [[-0.35, 0, 0.3], [0.32, 0.05, 0.2]]) s.disc([x, 0.365, z], l, 6, [0, 0], 0.4, C.moss); },
};
const MOVES = new Set(['tussock', 'daisies', 'spires', 'fern', 'leaves', 'reeds', 'marram', 'weed', 'petals']);   // (and what lies flat: lit from above, whichever side of it is up)
const time = { value: 0 };
function stuffOf(moves) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    m.customProgramCacheKey = () => 'kuukan-verdure-' + moves;
    m.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = time;
        // the colour each is given is only for what is its own (a flower's petals, not its stem)
        shader.vertexShader = 'attribute float own;\nuniform float uTime;\n' + shader.vertexShader
            .replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n    vColor.rgb = color.rgb * mix( vec3( 1.0 ), instanceColor.rgb, own );\n#endif')
            .replace('#include <begin_vertex>', '#include <begin_vertex>' + (moves ? `
#ifdef USE_INSTANCING
    { vec2 foot = instanceMatrix[3].xz; float blow = sin( dot( foot, vec2( .23, .11 ) ) - uTime * 1.6 ) * .6 + sin( dot( foot, vec2( -.17, .37 ) ) - uTime * 2.6 ) * .3; transformed.xz += vec2( .8, .5 ) * blow * .075 * position.y * position.y; }
#endif` : ''));
        if (moves) shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n    normal = normalize( vNormal );');   // (a blade's back is as light as its front)
    };
    return m;
}

export function verdureView({ groundAt, sea }) {
    const group = new THREE.Group(), shapes = {}, stuff = { true: stuffOf(true), false: stuffOf(false) };
    group.name = 'verdure';
    let meshes = [], work = null, land = null, grown = null, cells = new Map(), gone = new Set();
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3(), tint = new THREE.Color(), STRAW = new THREE.Color(1.5, 1.12, 0.62), NONE = new THREE.Matrix4().makeScale(0, 0, 0);
    const shapeOf = (kind) => (shapes[kind] ??= (() => { const s = shape(); MAKE[kind](s); return s.made(); })());
    const near = (x, z) => { let n = Math.imul(Math.round(x * 97), 73856093) ^ Math.imul(Math.round(z * 89), 19349663); n = Math.imul(n ^ (n >>> 13), 0x5bd1e995); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
    function* build(l, world) {
        const list = yield* growing(l, world), by = new Map(), fresh = [], where = new Map();
        for (const e of list) (by.get(e[0]) ?? by.set(e[0], []).get(e[0])).push(e);
        for (const kind of KINDS) {
            const of = by.get(kind); if (!of) continue;
            const mesh = new THREE.InstancedMesh(shapeOf(kind), stuff[MOVES.has(kind)], of.length), rows = [];
            for (let i = 0; i < of.length; i++) {
                const [, x, z, big, turn, colour] = of[i], r = near(x, z), y = groundAt(x, z), wet = y < sea;
                const lift = kind === 'stone' ? (wet ? Math.max(0, sea - 0.24 * big - y) : -0.04) : -0.01;
                m4.compose(at.set(x, y + lift, z), q.setFromAxisAngle(up, turn), size.set(big, big * (0.88 + 0.24 * r), big));
                mesh.setMatrixAt(i, m4); rows.push([x, z, y, m4.clone()]);
                const light = 0.88 + 0.24 * r;
                if (kind === 'tussock') { const dry = colour ?? 0; tint.setRGB(light, light, light); if (r < dry) tint.multiply(STRAW); else tint.lerp(STRAW, dry * 0.4 * r); }
                else if (typeof colour === 'number' && colour > 1) tint.setHex(colour).multiplyScalar(light);
                else tint.setRGB(light, light, light);
                mesh.setColorAt(i, tint);
                const key = Math.floor(x) + ',' + Math.floor(z); (where.get(key) ?? where.set(key, []).get(key)).push([mesh, i, rows]);
                if (i % 200 === 199) yield;
            }
            mesh.receiveShadow = true; mesh.castShadow = kind === 'stone' || kind === 'log'; mesh.raycast = () => {};
            mesh.computeBoundingSphere(); fresh.push(mesh);
        }
        for (const o of meshes) { group.remove(o); o.dispose(); }
        meshes = fresh; cells = where; land = l; grown = { l, list };
        for (const o of fresh) group.add(o);
        for (const k of gone) put(k);
    }
    // whether what grows on a square metre is there: not where it is bare, nor where the ground is not as it was
    function put(key) {
        for (const [mesh, i, rows] of cells.get(key) ?? []) {
            const [x, z, y, m] = rows[i], stays = !gone.has(key) && Math.abs(groundAt(x, z) - y) < 0.3;
            mesh.setMatrixAt(i, stays ? m : NONE); mesh.instanceMatrix.needsUpdate = true;
        }
    }
    return {
        group,
        show(l, world) { work = build(l, world); land = l; },
        frame(most = 5) { time.value = performance.now() / 1000; if (!work) return; const till = performance.now() + most; while (performance.now() < till) if (work.next().done) { work = null; break; } },
        bare(is) { const was = gone; gone = is; for (const k of was) if (!is.has(k)) put(k); for (const k of is) if (!was.has(k)) put(k); },
        moved(changed) { for (const [x, z] of changed) put(x + ',' + z); },
        on: () => land, ready: () => !work, grown: () => grown,
        count: () => Object.fromEntries(meshes.map(o => [KINDS.find(k => shapes[k] === o.geometry), o.count])), triangles: () => meshes.reduce((n, o) => n + o.count * o.geometry.attributes.position.count / 3, 0),
    };
}
