// The things made with the kit (kit.js), as three.js draws them: each layer of a thing one mesh, with what it is made
// of — the lit stuff of everything (a colour at each corner, shaded flat, as the village is drawn); what glows and is
// not lit by anything (a cold strip of light, the cuts in a black slab); what burns and moves; what ticks; what slowly
// breathes; and the light such things lay on the ground round them, which is only there in the dark.
//
//   drawn(k, { lamp?: a material for the layer 'lamp', ghost?: true — nothing laid on the ground }) → { group, parts: { layer: mesh } }
// The layers: solid · glow · fire · tick · breathe · pool (light after dark) · shade (the ground darkened) · lamp.
import * as THREE from 'three';

const linear = new THREE.Color();
export function geometryOf(built) {
    const geometry = new THREE.BufferGeometry(), colours = new Float32Array(built.color.length * 3);
    for (let i = 0, last = -1; i < built.color.length; i++) {
        if (built.color[i] !== last) { linear.setHex(built.color[i]); last = built.color[i]; }
        colours[i * 3] = linear.r; colours[i * 3 + 1] = linear.g; colours[i * 3 + 2] = linear.b;
    }
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(built.position, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
    geometry.setIndex(built.index);
    geometry.computeBoundingSphere();
    return geometry;
}

const clock = { value: 0 };
const now = () => { clock.value = performance.now() / 1000; return clock.value; };
// How dark it is where a thing is drawn: the sky behind it says (far.js colours the sky by the hour) — 0 by day, 1 at night.
const darkOf = (scene) => { const b = scene.background; if (!b?.isColor) return 0; const light = 0.3 * b.r + 0.6 * b.g + 0.1 * b.b; return Math.max(0, Math.min(1, 1 - (light - 0.03) / 0.3)); };

export const LIT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
export const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
GLOW.color.setScalar(1.25);   // (its colours a little over themselves: as bright as a thing can be drawn)
// A fire: its tongues licking up and about, and none of them the same brightness for long.
const FIRE = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
FIRE.onBeforeCompile = (shader) => {
    shader.uniforms.uClock = clock;
    shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uClock;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
float fireUp = max(position.y - 0.1, 0.0);
transformed.x += sin(uClock * 6.3 + position.y * 13.0 + position.z * 9.0) * 0.09 * fireUp;
transformed.z += cos(uClock * 5.1 + position.y * 11.0 + position.x * 9.0) * 0.09 * fireUp;
transformed.y += fireUp * 0.16 * sin(uClock * 9.7 + position.x * 23.0 + position.z * 17.0);`)
        .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb *= 1.0 + 0.18 * sin(uClock * 13.0 + position.x * 31.0 + position.z * 27.0 + position.y * 5.0);');
};
FIRE.customProgramCacheKey = () => 'kuukan-fire';
FIRE.color.setScalar(1.15);
// What ticks: dark, and lit for a moment — tick, a long gap, tick.
const TICK = new THREE.MeshBasicMaterial({ vertexColors: true });
// What breathes: the cuts of a black slab, the seams of what came down — never quite dark, never the same.
const BREATHE = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
// Light laid on the ground round a lamp or a fire: added to what is there, and only in the dark.
const POOL = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
POOL.onBeforeCompile = (shader) => { shader.fragmentShader = shader.fragmentShader.replace('#include <fog_fragment>', '#include <fog_fragment>\n#ifdef USE_FOG\ngl_FragColor.rgb -= fogColor * fogFactor;\n#endif'); };   // (light that is added: the mist takes from it, and gives nothing)
POOL.customProgramCacheKey = () => 'kuukan-pool';
// What the ground is made darker or browner by, under and round a thing — soot, a trodden path, earth, the greener
// grass of a fairy ring: what is there already, times its colour (white: as it was), so the grass shows through it.
const SHADE = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

const AS = {
    solid: { material: LIT, shadow: true },
    glow: { material: GLOW },
    fire: { material: FIRE, each: (mesh) => { now(); } },
    tick: { material: TICK, each: (mesh) => { const t = now() % 2.4; TICK.color.setScalar(t < 0.11 || (t > 0.5 && t < 0.58) ? 2.2 : 0.35); } },
    breathe: { material: BREATHE, each: (mesh) => { BREATHE.color.setScalar(1.05 + 0.3 * Math.sin(now() * 0.9)); } },
    pool: { material: POOL, each: (mesh, scene) => { POOL.color.setScalar(darkOf(scene)); }, order: 3 },
    shade: { material: SHADE, order: 1 },
};

export function drawn(k, { lamp = null, ghost = false } = {}) {
    const group = new THREE.Group(), parts = {};
    for (const [layer, built] of Object.entries(k.meshes)) {
        if (!built.index.length || (ghost && (layer === 'pool' || layer === 'shade'))) continue;
        const as = layer === 'lamp' ? { material: lamp ?? LIT, shadow: true } : AS[layer] ?? AS.solid;
        const mesh = new THREE.Mesh(geometryOf(built), as.material);
        mesh.castShadow = mesh.receiveShadow = !!as.shadow;
        if (as.each) mesh.onBeforeRender = (renderer, scene) => { if (mesh.material === as.material) as.each(mesh, scene); };   // (not while it is drawn as a ghost)
        if (as.order) mesh.renderOrder = as.order;
        group.add(mesh);
        parts[layer] = mesh;
    }
    return { group, parts };
}
