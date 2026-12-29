// The small life of an island (flutter.js), drawn: plain shapes in flat colours; one draw for each kind there is about.
//   const f = flutterView({ groundAt, sea })
//   f.group · f.settle(l, grown, world)      the island one is on, once what grows there is known
//   f.frame({ seconds, eye, me, hour, rain, sand }) → what flew up just now: [[kind, [x, z]], …]
import * as THREE from 'three';
import { settle, step, SMALL, MOST } from './flutter.js';

const hex = (c) => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; }, WHITE = [1, 1, 1];
// Forwards is +z. beat: 1 on what flaps (it turns about the line x = 0); own: 1 where it takes the colour each is given.
function shape() {
    const pos = [], col = [], own = [], beat = [];
    const tri = (a, b, c, k, o = 0, w = 0) => { for (const p of [a, b, c]) { pos.push(...p); col.push(...(k[0].length ? k[[a, b, c].indexOf(p)] : k)); own.push(o); beat.push(w); } };
    const quad = (a, b, c, d, k, o = 0, w = 0) => { tri(a, b, c, k, o, w); tri(a, c, d, k, o, w); };
    const both = (f) => { f(1); f(-1); };
    const box = (x0, y0, z0, x1, y1, z1, k) => { const p = (x, y, z) => [x ? x1 : x0, y ? y1 : y0, z ? z1 : z0], low = k.map(v => v * 0.8); quad(p(0, 1, 0), p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), k); quad(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1), low); for (const [a, b, c, d] of [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]]) quad(p(a, 0, b), p(a, 1, b), p(c, 1, d), p(c, 0, d), k); };
    // a body: rings along it, [z, y, half its width, half its height]
    const body = (rings, k, sides = 6) => { const at = ([z, y, w, h], i) => { const a = i / sides * Math.PI * 2; return [Math.cos(a) * w, y + Math.sin(a) * h, z]; }; for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i < sides; i++) { const c = typeof k === 'function' ? k(r) : k; quad(at(rings[r], i), at(rings[r], i + 1), at(rings[r + 1], i + 1), at(rings[r + 1], i), c); } };
    const made = () => { const g = new THREE.BufferGeometry(); for (const [n, list, k] of [['position', pos, 3], ['color', col, 3], ['own', own, 1], ['wing', beat, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(list, k)); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (beat[i] === 1 || own[i]) n.setXYZ(i, 0, 1, 0); return g; };   // (a wing is lit from above whichever way it is turned)
    return { tri, quad, both, box, body, made };
}
function bird(s, back, tip, under, beak) {
    s.body([[-0.34, 0.03, 0.03, 0.02], [-0.16, 0.02, 0.1, 0.09], [0.06, 0.02, 0.13, 0.12], [0.24, 0.07, 0.085, 0.085], [0.36, 0.1, 0.075, 0.075], [0.43, 0.09, 0.03, 0.03]], under);
    s.tri([-0.13, 0.03, -0.52], [0.13, 0.03, -0.52], [0, 0.05, -0.2], under);
    s.body([[0.41, 0.09, 0.028, 0.03], [0.56, 0.07, 0.006, 0.006]], beak, 4);
    s.both((d) => {   // the wing: out to a wrist, and back to a point
        s.box(d * 0.066 - 0.008, 0.12, 0.33, d * 0.066 + 0.008, 0.145, 0.36, hex(0x23232c));
        s.quad([d * 0.06, 0.08, 0.15], [d * 0.44, 0.1, 0.22], [d * 0.42, 0.1, 0.0], [d * 0.06, 0.08, -0.14], back, 0, 1);
        s.quad([d * 0.44, 0.1, 0.22], [d * 0.8, 0.09, 0.06], [d * 0.72, 0.09, -0.06], [d * 0.42, 0.1, 0.0], back, 0, 1);
        s.tri([d * 0.8, 0.09, 0.06], [d * 1.02, 0.07, -0.16], [d * 0.72, 0.09, -0.06], tip, 0, 1);
    });
}
const MAKE = {
    butterfly(s) {
        const D = hex(0x2c2630), dim = [0.8, 0.8, 0.8]; s.box(-0.014, -0.014, -0.09, 0.014, 0.014, 0.1, D);
        s.both((d) => { s.quad([0, 0, 0.05], [d * 0.2, 0, 0.19], [d * 0.24, 0, 0.06], [0, 0, 0], WHITE, 1, 1); s.tri([d * 0.2, 0.001, 0.19], [d * 0.26, 0.001, 0.13], [d * 0.24, 0.001, 0.06], D, 0, 1); s.quad([0, 0, 0], [d * 0.19, 0, 0.02], [d * 0.16, 0, -0.14], [d * 0.05, 0, -0.13], dim, 1, 1); });
    },
    dragonfly(s) {
        const W = hex(0xd6f2f4); s.box(-0.028, -0.028, 0.06, 0.028, 0.03, 0.16, hex(0x2f4a52));
        s.body([[-0.34, 0, 0.01, 0.01], [-0.05, 0, 0.018, 0.018], [0.08, 0, 0.03, 0.032]], WHITE, 5);
        s.both((d) => { s.quad([0, 0.02, 0.07], [d * 0.3, 0.02, 0.11], [d * 0.31, 0.02, 0.06], [0, 0.02, 0.03], W, 0, 1); s.quad([0, 0.02, 0.01], [d * 0.28, 0.02, -0.02], [d * 0.27, 0.02, -0.08], [0, 0.02, -0.03], W, 0, 1); });
    },
    gull(s) { bird(s, hex(0xb9c3d2), hex(0x2f323e), hex(0xf8f6ef), hex(0xf2a93a)); },
    crow(s) { bird(s, hex(0x343644), hex(0x20222c), hex(0x2a2c38), hex(0x4a4a50)); },
    crab(s) {
        const R = hex(0xe8694a), T = hex(0xf58a62), E = hex(0x2c2630); s.box(-0.13, 0.06, -0.08, 0.13, 0.15, 0.08, R); s.box(-0.09, 0.15, -0.05, 0.09, 0.175, 0.05, T);
        s.both((d) => { s.box(d * 0.045 - 0.012, 0.16, 0.06, d * 0.045 + 0.012, 0.235, 0.085, E); const x = d * 0.19; s.box(x - 0.045, 0.07, 0.1, x + 0.045, 0.14, 0.2, T); for (const z of [-0.06, 0, 0.06]) { s.quad([d * 0.11, 0.1, z - 0.012], [d * 0.21, 0.13, z - 0.012], [d * 0.21, 0.13, z + 0.012], [d * 0.11, 0.1, z + 0.012], R, 0, 0.25); s.quad([d * 0.21, 0.13, z - 0.012], [d * 0.27, 0, z - 0.012], [d * 0.27, 0, z + 0.012], [d * 0.21, 0.13, z + 0.012], R, 0, 0.25); } });
    },
    leaf(s) { s.both((d) => { s.tri([0, 0, 0.13], [d * 0.075, 0, 0.01], [0, 0, -0.11], d > 0 ? WHITE : [0.86, 0.86, 0.86], 1, 1); }); },
    firefly(s) { for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (const y of [1, -1]) s.tri([a * 0.05, 0, b * 0.05], [-b * 0.05, 0, a * 0.05], [0, y * 0.05, 0], WHITE); },
};
// the wings turn about the body; folded, they are drawn in along it
const BEAT = `
    { float lift = beat.x * wing, c = cos( lift ), s = sin( lift ), side = abs( transformed.x );
      transformed.y += s * side; transformed.x *= c;
      float shut = beat.y * step( .5, wing ); transformed.z -= shut * side * .42; transformed.x = mix( transformed.x, sign( transformed.x ) * ( .075 + side * .06 ), shut ); transformed.y -= shut * side * .05; }`;
const HEAD = 'attribute vec2 beat;\nattribute float wing;\n';

export function flutterView({ groundAt, sea }) {
    const group = new THREE.Group(), meshes = {}; group.name = 'flutter';
    const stuff = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.92, 0.42), side: THREE.DoubleSide }), shade = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
    stuff.customProgramCacheKey = () => 'kuukan-flutter'; shade.customProgramCacheKey = () => 'kuukan-flutter-shade';
    stuff.onBeforeCompile = (h) => {
        h.vertexShader = HEAD + 'attribute float own;\n' + h.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n    vColor.rgb = color.rgb * mix( vec3( 1.0 ), instanceColor.rgb, own );\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>' + BEAT);
        h.fragmentShader = h.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n    normal = normalize( vNormal );');   // (a wing's underside is as light as its top)
    };
    shade.onBeforeCompile = (h) => { h.vertexShader = HEAD + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + BEAT); };
    for (const kind of SMALL) {
        const s = shape(); MAKE[kind](s); const g = s.made(), beats = new THREE.InstancedBufferAttribute(new Float32Array(MOST[kind] * 2), 2).setUsage(THREE.DynamicDrawUsage); g.setAttribute('beat', beats);
        const m = meshes[kind] = new THREE.InstancedMesh(g, kind === 'firefly' ? glow : stuff, MOST[kind]);
        for (let i = 0; i < MOST[kind]; i++) m.setColorAt(i, new THREE.Color(1, 1, 1));   // (there from the first, so that nothing has to be compiled again when one comes)
        m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; m.frustumCulled = false; m.raycast = () => {}; m.beats = beats; m.receiveShadow = false;
        if (kind === 'gull' || kind === 'crow' || kind === 'crab') { m.castShadow = true; m.customDepthMaterial = shade; }
        group.add(m);
    }
    let life = [], land = null, t = 0;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), at = new THREE.Vector3(), big = new THREE.Vector3(), tint = new THREE.Color();
    const put = (kind, x, y, z, yaw, tilt, roll, beat, fold, size, colour) => {
        const m = meshes[kind], i = m.count; if (i >= MOST[kind]) return;
        m.setMatrixAt(i, m4.compose(at.set(x, y, z), q.setFromEuler(e.set(tilt, yaw, roll)), big.setScalar(size))); m.beats.setXY(i, beat, fold); m.setColorAt(i, tint.setHex(colour)); m.count++;
    };
    return {
        group,
        settle(l, grown, world) { life = settle(l, grown, world); land = l; },
        frame({ seconds, ...now }) {
            for (const k in meshes) meshes[k].count = 0;
            if (!life.length) return [];
            const s = Math.min(0.1, seconds); t += s;
            const fled = step(life, { t, seconds: s, groundAt, sea, ...now }, put);
            for (const k in meshes) { const m = meshes[k]; if (m.count) { m.instanceMatrix.needsUpdate = m.beats.needsUpdate = m.instanceColor.needsUpdate = true; } }
            return fled;
        },
        on: () => land, life: () => life, seen: () => Object.fromEntries(SMALL.map(k => [k, meshes[k].count])),
    };
}
