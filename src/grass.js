// The grass, close to: City's own pictures of it (tools/grass-web.py) laid on whatever is grass in the village — the
// land's grown-over tops (landmesh.js) and the plain round it (main.js) — by the world's own metres, so that it lies
// the same way whichever piece of the land it is on, and the pieces do not show where they meet.
//
// Three grasses and the floor of a wood: the meadow most places; lusher where it is damp, straw-coloured where it is
// exposed, and under the woods moss and old leaves — as the land says it is there (eco.js: a picture of how wet,
// how dry and how wooded each place is, laid over the whole country: grassEco), with drifts of its own on top, so
// that no edge is straight and no green the same over a whole hill. And the meadow seen twice over, the second time
// turned and larger, the two swapping in drifts as well, so that its squares do not line up across a field seen
// from above. (Until the land has said, the drifts alone.)
//
// Each picture is laid on as how much lighter, darker, greener or yellower it is there than the meadow's own mean
// colour: on the village's green, not over it. Far off the pictures' own fine detail averages to that mean, and
// what is left is the village's green, in its drifts.
//
//   grassy(material)       a MeshLambertMaterial made to lay the grass on the faces whose 'grass' attribute is 1 — and
//                          the ground on those it says are of the ground (EARTH: 2 earth, 3 rock, 4 the old stone, 6 turf)
//   loadGrass(renderer)    → a promise: the pictures have come (until then the grass is plain)
//   grassEco(map)          what grows where (eco.js ecoMap), from then on
import * as THREE from 'three';
import { seaBreeze } from './atmosphere.js';
import { shadeCentre, shadeMap } from './groundshade.js';
import { coastMap } from './isle/coastmap.js';
import meadowUrl from './assets/textures/grass_web/meadow.avif';
import lushUrl from './assets/textures/grass_web/lush.avif';
import dryUrl from './assets/textures/grass_web/dry.avif';
import forestUrl from './assets/textures/grass_web/forest.avif';
import pack from './assets/textures/grass_web/grass.json';

const blank = () => { const t = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); t.needsUpdate = true; return t; };
const uniforms = {
    uSeaBreeze: seaBreeze, uShadeMap: shadeMap, uShadeCentre: shadeCentre,
    uMeadow: { value: blank() }, uLush: { value: blank() }, uDry: { value: blank() }, uForest: { value: blank() },
    uGrassMean: { value: new THREE.Vector3(...pack.mean.meadow) }, uGrassOn: { value: 0 },
    uEco: { value: blank() }, uEcoBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uEcoOn: { value: 0 },
};

const VERTEX_HEAD = `
attribute float grass;
varying float vGrass;
varying vec3 vGrassAt;`;
const VERTEX = `
vGrass = grass;
vGrassAt = (modelMatrix * vec4(position, 1.0)).xyz;`;
const FRAGMENT_HEAD = `
uniform float uSeaBreeze;
uniform sampler2D uShadeMap;
uniform vec3 uShadeCentre;
#ifdef COAST
uniform sampler2D uCoast;
uniform vec4 uCoastBox;
#endif
uniform sampler2D uMeadow;
uniform sampler2D uLush;
uniform sampler2D uDry;
uniform sampler2D uForest;
uniform sampler2D uEco;
uniform vec4 uEcoBox;
uniform float uEcoOn;
uniform vec3 uGrassMean;
uniform float uGrassOn;
varying float vGrass;
varying vec3 vGrassAt;
float grassHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float grassStroke(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
float grassNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(grassHash(i), grassHash(i + vec2(1.0, 0.0)), f.x), mix(grassHash(i + vec2(0.0, 1.0)), grassHash(i + vec2(1.0, 1.0)), f.x), f.y);
}`;
const MEAN = Object.fromEntries(Object.entries(pack.mean).map(([k, c]) => [k, `vec3(${c.map(x => x.toFixed(5)).join(', ')})`]));   // (each picture's mean colour: what the grass is drawn in)
// How plain the green is drawn (Mikko 29.11.2026: "pelkistetympi tekstuurilookki … ei näin detail"): the pictures are
// read some sizes smaller than the screen asks (bias: each one halves them), so that what is left of them is their
// patches and drifts and none of their blades; and only so much of that is laid on (keep). trees.js reads its leaves
// and bark the same way.
//   dark: how much of its light the green keeps (Mikko: "ruoho voisi olla tummempaa pääosin");
//   tones: the drifts of it drawn as flat tones with edges, as a print has them — how far apart the tones are;
//   marks: a mown-meadow's worth of drawn blades — a few strokes in a fan, here and there (each: metres between
//          them, how many of the places have one, how long and how broad a stroke is, how much lighter it is);
//   round: how far a leaf's picture is run together into one rounded clump, of a picture 512 across (trees.js)
export const PLAIN = { bias: 4.5, keep: 0.75, leafBias: 4, leafKeep: 1, dark: 0.58, tones: 0.075, marks: { cell: 0.36, share: 0.5, long: 0.1, broad: 0.009, light: 0.22 }, round: 5, roundAt: 0.3 };
// FLAT. Flat colours, with edges (Mikko 29.11.2026: "pitäisi välttää kaikessa tuommoista softia muhjua"): the meadow one
// green; where it is damp, where it is exposed and under the woods each its own — the pictures' own mean colours,
// none of the pictures — and where one gives way to another, a line, not a fade.
const FRAGMENT = `
#define GRASS_MEADOW ${MEAN.meadow}
#define GRASS_LUSH ${MEAN.lush}
#define GRASS_DRY ${MEAN.dry}
#define GRASS_FOREST ${MEAN.forest}
if (vGrass > 1.5) {
    // THE GROUND, cut into (Mikko 30.11.2026: "saisiko näihin maakerroksiin jotain kerroksellista detailia"): a bank
    // shows how it was laid down — bands of it, each its own shade, a little wavy, a dark seam under some; clay and
    // sand among the earth; stones in it; rock in thinner beds, cracked. All of it by the world's own metres, so that
    // it runs on from one block to the next as the ground does. Flat tones with edges, as the grass is (FLAT).
    vec3 eAt = vGrassAt, eN = normalize(cross(dFdx(eAt), dFdy(eAt)));
    float eKind = floor(vGrass + 0.5), eFar = max(fwidth(eAt.x), max(fwidth(eAt.y), fwidth(eAt.z))), eSeen = 1.0 - smoothstep(0.03, 0.09, eFar);
    bool eWall = abs(eN.y) < 0.5;
    vec2 eQ = eWall ? vec2(abs(eN.x) > abs(eN.z) ? eAt.z : eAt.x, eAt.y) : eAt.xz;
    vec3 eTint = vec3(1.0);
    if (eWall && eKind < 5.5) {
        float eWob = grassNoise(vec2(eQ.x * 0.32, eQ.y * 0.2) + 7.0 * eKind) - 0.5;
        float eB = eQ.y * (eKind > 2.5 ? 3.4 : 2.3) + eWob * 1.4 + (grassNoise(eQ * vec2(1.1, 0.5) + 3.0) - 0.5) * 0.35;
        float eId = floor(eB), eF = fract(eB), eE = fwidth(eB) + 0.015, eH = grassHash(vec2(eId, eKind * 7.0 + 1.0));
        eTint *= 1.0 + (eH - 0.5) * (eKind > 2.5 ? 0.2 : 0.26);   // each bed its own shade
        if (eKind < 2.5) {   // earth: now and then a bed of clay (redder), now and then of sand (paler)
            float eSort = grassHash(vec2(eId, 19.0));
            if (eSort < 0.16) eTint *= vec3(1.12, 0.94, 0.86); else if (eSort > 0.86) eTint *= vec3(1.16, 1.12, 1.0);
        }
        float eSeam = smoothstep(0.91 - eE, 0.91, eF) * step(0.45, eH);   // a dark seam under some beds
        eTint *= 1.0 - eSeam * 0.22 * eSeen;
        if (eKind > 2.5) {   // rock: cracks across its beds, here and there
            vec2 eC = vec2(eQ.x * 1.6 + eWob * 2.0, eB);
            float eCid = grassHash(floor(eC) + 4.0), eCx = abs(fract(eC.x) - 0.5);
            eTint *= 1.0 - (1.0 - smoothstep(0.02, 0.02 + fwidth(eC.x) * 1.5, eCx)) * step(0.6, eCid) * 0.3 * eSeen;
        }
    }
    if (eKind > 5.5) {   // turf: the roots of the grass, down through it
        float eR = grassNoise(vec2(eQ.x * 14.0, eQ.y * 1.2) + 5.0);
        eTint *= 1.0 - smoothstep(0.62, 0.66, eR) * 0.25 * eSeen;
    } else if (eKind < 2.5 || !eWall) {   // stones in the earth, and on what is dug down to
        vec2 eS = eQ / 0.2, eId2 = floor(eS);
        if (grassHash(eId2 + 13.1) < (eWall ? 0.12 : 0.09) && eSeen > 0.0) {
            vec2 eCtr = vec2(0.5) + (vec2(grassHash(eId2 + 2.3), grassHash(eId2 + 8.9)) - 0.5) * 0.4;
            float eR2 = 0.16 + 0.17 * grassHash(eId2 + 31.7), eD = length((fract(eS) - eCtr) * vec2(1.0, 1.3)), eSoft = fwidth(eS.x) * 1.2;
            float eIn = 1.0 - smoothstep(eR2 - eSoft, eR2, eD), eUnder = 1.0 - smoothstep(eR2 - eSoft, eR2, length((fract(eS) - eCtr - vec2(0.0, eWall ? -0.07 : 0.05)) * vec2(1.0, 1.3)));
            eTint *= 1.0 - max(0.0, eUnder - eIn) * 0.3 * eSeen;   // (its shadow, under it)
            eTint = mix(eTint, vec3(1.35, 1.32, 1.28) * (0.85 + 0.3 * grassHash(eId2 + 5.5)), eIn * eSeen);
        }
        if (!eWall) eTint *= 1.0 + (step(0.55, grassNoise(eQ * 2.6 + 9.0)) - 0.5) * 0.1;   // (clods, on a floor dug)
    }
    diffuseColor.rgb *= eTint;
} else if (vGrass > 0.5 && uGrassOn > 0.5) {
    vec2 gAt = vGrassAt.xz;
    float gWet = smoothstep(0.55, 0.85, grassNoise(gAt * 0.017 + 3.0) * 0.7 + grassNoise(gAt * 0.061 + 11.0) * 0.3);
    float gSun = smoothstep(0.58, 0.88, grassNoise(gAt * 0.021 + 31.0) * 0.7 + grassNoise(gAt * 0.07 + 5.0) * 0.3), gWood = 0.0;
    if (uEcoOn > 0.5) {   // what the land says: the drifts only stir it
        vec3 gEco = texture2D(uEco, (gAt - uEcoBox.xy) * uEcoBox.zw).rgb;
        float gStir = grassNoise(gAt * 0.13 + 17.0) * 0.6 + grassNoise(gAt * 0.41 + 23.0) * 0.4 - 0.5;
        gWet = smoothstep(0.15, 0.7, gEco.r + gStir * 0.35 + (gWet - 0.5) * 0.25);
        gSun = smoothstep(0.25, 0.75, gEco.g + gStir * 0.3 + (gSun - 0.5) * 0.25);
        gWood = smoothstep(0.42, 0.78, gEco.b + gStir * 0.45);
    }
    // flat colours with edges: see FLAT above
    float gE = max(max(fwidth(gWet), fwidth(gSun)), fwidth(gWood)) + 0.02;
    vec3 g = GRASS_MEADOW;
    g = mix(g, GRASS_LUSH, smoothstep(0.5 - gE, 0.5 + gE, gWet) * 0.6);
    g = mix(g, GRASS_DRY, smoothstep(0.5 - gE, 0.5 + gE, gSun) * 0.5 * (1.0 - step(0.5, gWood)));
    g = mix(g, GRASS_FOREST * 1.15, smoothstep(0.5 - gE, 0.5 + gE, gWood) * 0.8);
    diffuseColor.rgb *= g / uGrassMean * ${PLAIN.dark.toFixed(2)};
    // flat tones with edges to them, as a print has: two steps up from the darkest, in drifts
    float gTone = grassNoise(gAt * 0.085 + 41.0) * 0.6 + grassNoise(gAt * 0.23 + 9.0) * 0.4, gEdge = max(fwidth(gTone) * 1.5, 0.004);
    diffuseColor.rgb *= 1.0 + ${PLAIN.tones.toFixed(3)} * (smoothstep(0.47 - gEdge, 0.47 + gEdge, gTone) + smoothstep(0.6 - gEdge, 0.6 + gEdge, gTone) - 1.0);
    // CAMO (Mikko 30.11.2026: "graafista värivaihtelua tähän nurmikkoon — värillisesti kuivempia alueita — camo kuvio"):
    // blots over all of it some ten metres across, flat, their edges sharp — straw where the ground is drier, an olive
    // round the edge of that, and here and there a deeper green of their own.
    float cA = grassNoise(gAt * 0.085 + 71.0) * 0.65 + grassNoise(gAt * 0.26 + 13.0) * 0.35;
    float cB = grassNoise(gAt * 0.07 + 151.0) * 0.6 + grassNoise(gAt * 0.3 + 37.0) * 0.4;
    float cE = max(fwidth(cA), fwidth(cB)) + 0.004;
    float cDry = smoothstep(0.61 - cE, 0.61 + cE, cA), cOlive = smoothstep(0.53 - cE, 0.53 + cE, cA) * (1.0 - cDry), cDeep = smoothstep(0.6 - cE, 0.6 + cE, cB) * (1.0 - cDry) * (1.0 - cOlive);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * (GRASS_DRY / GRASS_MEADOW) * 1.06, cDry * 0.8 * (1.0 - gWood));
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * mix(vec3(1.0), GRASS_DRY / GRASS_MEADOW, 0.45), cOlive * 0.7 * (1.0 - gWood));
    diffuseColor.rgb *= 1.0 - cDeep * 0.17;
    // drawn blades: here and there three strokes in a fan, lighter than the ground they are on (darker in the lightest tone)
    vec2 gCell = gAt / ${PLAIN.marks.cell.toFixed(3)}, gId = floor(gCell);
    float gSeen = 1.0 - smoothstep(0.1, 0.3, max(fwidth(gCell.x), fwidth(gCell.y)));   // (far off they are finer than a dot of the screen: not drawn)
    if (gSeen > 0.0) {
        float gHas = grassHash(gId + 3.7), gMark = 0.0;
        if (gHas < ${PLAIN.marks.share.toFixed(2)}) {
            vec2 gRoot = (gId + 0.5 + (vec2(grassHash(gId + 11.3), grassHash(gId + 27.9)) - 0.5) * 0.5) * ${PLAIN.marks.cell.toFixed(3)};
            float gLong = ${PLAIN.marks.long.toFixed(3)} * (0.7 + 0.6 * grassHash(gId + 51.1)), gTurn = (grassHash(gId + 77.7) - 0.5) * 2.6, gWide = ${PLAIN.marks.broad.toFixed(4)}, gSoft = max(fwidth(gAt.x), fwidth(gAt.y));
            for (int k = -1; k <= 1; k++) {
                float gA = gTurn + float(k) * 0.3; vec2 gFrom = gRoot + vec2(cos(gTurn), sin(gTurn)) * float(k) * gLong * 0.22;   // (each blade from its own foot, a little apart: a tuft, not an arrow)
                vec2 gTip = gFrom + vec2(sin(gA), -cos(gA)) * gLong * (k == 0 ? 1.0 : 0.72);
                gMark = max(gMark, 1.0 - smoothstep(gWide, gWide + gSoft, grassStroke(gAt, gFrom, gTip)));
            }
        }
        diffuseColor.rgb *= 1.0 + gMark * gSeen * ${PLAIN.marks.light.toFixed(2)} * (gTone > 0.6 ? -0.5 : 1.0);
    }
}
// Meadow = 1, piled grass = 1.25. A spade cuts the paint
// away too, so no shoreline or path runs down an exposed wall or over a freshly piled block.
if (vGrass > .5 && vGrass < 1.5) {
    diffuseColor.rgb *= mix(vec3(.75,1.02,1.50), vec3(.68,1.0,1.14), uSeaBreeze);
}
#ifdef COAST
if (abs(vGrass - 1.0) < .1 && vGrassAt.y > -.5) {
    vec2 a = vGrassAt.xz;
    vec3 d = texture2D(uCoast, (a - uCoastBox.xy) * uCoastBox.zw).rgb;
    float drift = grassNoise(a * 1.3) + .45 * grassNoise(a * 4.4) - .72;
    float trail = d.r * (255.0 / 64.0) + drift * .31, f = max(.012, fwidth(trail) * .62);
    float inland = (d.g * 255.0 - 128.0) / 16.0;
    if (d.r < .55 && d.b < .5) {
        float path = 1.0 - smoothstep(1.0-f, 1.0+f, trail);
        vec3 earth = vec3(.526,.329,.173) * (.97 + .08 * step(.14,drift) - .12 * step(.69,trail));
        diffuseColor.rgb = mix(diffuseColor.rgb, earth, path);
    }
    vec3 sand = vec3(.77,.589,.367) * (.95 + .055 * step(.17,drift));
    sand *= mix(vec3(.68,.75,.84), vec3(1.0), smoothstep(1.0,1.23,inland + drift * .55));
    diffuseColor.rgb = mix(diffuseColor.rgb, sand, smoothstep(.40,.54,d.b + drift * .31));
}
#endif
vec2 shadeUV = (vGrassAt.xz - uShadeCentre.xy) * uShadeCentre.z;
float shadeEdge = max(abs(shadeUV.x), abs(shadeUV.y));
if (uShadeCentre.z > 0.0 && shadeEdge < .5 && vGrass < 1.5) {
    float contact = texture2D(uShadeMap, shadeUV + .5).r;
    diffuseColor.rgb *= 1.0 - .58 * contact * (1.0 - smoothstep(.40, .5, shadeEdge));
}`;

export function grassy(material, island = null) {
    let map;
    if (island) material.defines = { ...material.defines, COAST: 1 };
    const before = material.onBeforeCompile;
    material.onBeforeCompile = (shader, renderer) => {
        before?.call(material, shader, renderer);
        Object.assign(shader.uniforms, uniforms);
        if (island) {
            if (!map) {
                const { data, w, h } = coastMap(island);
                map = new THREE.DataTexture(data, w, h);
                map.minFilter = map.magFilter = THREE.LinearFilter;
                map.needsUpdate = true;
            }
            shader.uniforms.uCoast = { value: map };
            shader.uniforms.uCoastBox = { value: new THREE.Vector4(island.x0, island.z0, 1 / island.wide, 1 / island.deep) };
        }
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\n' + VERTEX_HEAD)
            .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERTEX);
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', '#include <common>\n' + FRAGMENT_HEAD)
            .replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAGMENT);
        if (!shader.fragmentShader.includes(FRAGMENT)) console.warn('grass: three.js has not the place for it here');
    };
    const key = material.customProgramCacheKey?.bind(material);
    material.customProgramCacheKey = () => (key ? key() : '') + (island ? '+grass-coast' : '+grass');
    return material;
}

export async function loadGrass(renderer) {
    const loader = new THREE.TextureLoader(), most = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const [meadow, lush, dry, forest] = await Promise.all([meadowUrl, lushUrl, dryUrl, forestUrl].map(url => loader.loadAsync(url)));
    for (const t of [meadow, lush, dry, forest]) {
        t.colorSpace = THREE.SRGBColorSpace;   // (pictures of colours: read as light, and filtered as light)
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = most;
    }
    uniforms.uMeadow.value = meadow; uniforms.uLush.value = lush; uniforms.uDry.value = dry; uniforms.uForest.value = forest;   // (the same uniforms every material already holds: only what is in them changes)
    uniforms.uGrassOn.value = 1;
}

export function grassEco({ data, w, h, x0, z0, step }) {
    const map = new THREE.DataTexture(data, w, h);
    map.magFilter = map.minFilter = THREE.LinearFilter;
    map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
    map.needsUpdate = true;
    uniforms.uEco.value.dispose();
    uniforms.uEco.value = map;
    uniforms.uEcoBox.value.set(x0, z0, 1 / (w * step), 1 / (h * step));
    uniforms.uEcoOn.value = 1;
}
