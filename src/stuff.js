// What the village is drawn with: one material for everything src/core builds — a colour per vertex, every face
// shaded flat — and on the walls and the roofs the pictures of what they are finished in (boards, plaster, tiles,
// sheet…: FINISHES in core/mesh.js), laid by the metres each face says it lies at (its st) and tinted by its colour.
//
//   cityStuff()            → the material
//   solidOf(built, stuff)  → a mesh of what src/core built (positions, colours, st, tag, triangles)
//   loadFinishes(renderer) → a promise: the pictures have come, and every cityStuff draws with them from then on
import * as THREE from 'three';
import { FINISHES, TAG } from './core/mesh.js';
import { FINISH_TILES, FINISH_COLOURS } from './core/surface.js';
import detailUrl from './assets/textures/finishes_web/detail.avif';
import normalUrl from './assets/textures/finishes_web/normal.avif';
import colourUrl from './assets/textures/finishes_web/colour.avif';
import pack from './assets/textures/finishes_web/pack.json';
import soilUrl from './assets/textures/grass_web/soil.avif';
import ground from './assets/textures/grass_web/grass.json';

// One texture of layers: a finish's number less one its layer — red how much lighter or darker than its colour the
// face is there (128 of 255: as it is), blue and alpha which way it leans (a normal's x and y). After them one layer
// left empty (City keeps a picture of its own there), then the colours of the finishes that have their own.
const finishes = { value: new THREE.DataArrayTexture(new Uint8Array([128, 204, 128, 128]), 1, 1, 1) }, finishOn = { value: 0 };
// The lanes and the paths (a street's surface: TAG.asphalt, the colour of sand here): trodden earth, its picture laid by the world's own metres.
const soil = { value: new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1) }, soilOn = { value: 0 }, soilMean = { value: new THREE.Vector3(...(ground.mean.soil ?? [0.2, 0.2, 0.2])) };
soil.value.needsUpdate = true;
finishes.value.needsUpdate = true;
const OWN = FINISHES.map((name, i) => [i, FINISH_COLOURS[name]]).filter(([, c]) => c !== undefined).map(([i, c]) => [i, [c >> 16 & 255, c >> 8 & 255, c & 255].map(v => (v / 255) ** 2.2)]);

// A house looked into from above (homeview.js): what of it is higher than its walls are let stand is not drawn — its
// roof, what is over the ground floor, and of the walls between the eye and the room all but their foot. Said wall by
// wall: where each runs, how high it is let stand (above that, nothing), and how far out from it that holds (its eaves
// are over the street). Within its walls nothing of the house itself is left over the floor — whatever its roof has
// under it, a ceiling, the boards of its eaves (the room is drawn by homeview.js, not by the house) — and outside them
// nothing above the head of a window: an eave over a wall that stands is cut as the one over a wall that does not.
// And its door, standing open: the leaf in its opening is not drawn (homeview.js draws it open).
const CUT_MOST = 16;
const cut = { uCutOn: { value: 0 }, uCutN: { value: 0 }, uCutSeg: { value: Array.from({ length: CUT_MOST }, () => new THREE.Vector4()) }, uCutSaid: { value: Array.from({ length: CUT_MOST }, () => new THREE.Vector2()) },
    uCutBox: { value: new THREE.Vector4() }, uCutLow: { value: 0 }, uCutLift: { value: 0 }, uDoorBase: { value: 0 }, uDoorOn: { value: 0 }, uDoor: { value: new THREE.Vector4() }, uDoorWay: { value: new THREE.Vector4() } };
const CUT_PARS = `
uniform float uCutOn;
uniform int uCutN;
uniform vec4 uCutSeg[${CUT_MOST}];
uniform vec2 uCutSaid[${CUT_MOST}];
uniform vec4 uCutBox;
uniform float uCutLow;
uniform float uDoorBase;
uniform float uCutLift;
uniform float uDoorOn;
uniform vec4 uDoor;
uniform vec4 uDoorWay;
`;
const CUT = `
#define CUT_WALL 0.13
#define CUT_FLOOR 0.05
#define CUT_EAVE 1.6
if (uCutOn > 0.5 && vWorldAt.y > uCutLow && vWorldAt.x > uCutBox.x && vWorldAt.z > uCutBox.y && vWorldAt.x < uCutBox.z && vWorldAt.z < uCutBox.w) {
    float cBest = 1e9, cHigh = 0.0, cReach = 0.0;
    bool cIn = false;
    vec2 cP = vWorldAt.xz;
    for (int i = 0; i < ${CUT_MOST}; i++) {
        if (i >= uCutN) break;
        vec2 cA = uCutSeg[i].xy, cB = uCutSeg[i].zw, cAB = cB - cA;
        float cD = distance(cP, cA + cAB * clamp(dot(cP - cA, cAB) / dot(cAB, cAB), 0.0, 1.0));
        if (cD < cBest) { cBest = cD; cHigh = uCutSaid[i].x; cReach = uCutSaid[i].y; }
        if ((cA.y > cP.y) != (cB.y > cP.y) && cP.x < cA.x + (cP.y - cA.y) / (cB.y - cA.y) * (cB.x - cA.x)) cIn = !cIn;
    }
    if (cBest > CUT_WALL) cHigh = cIn ? CUT_FLOOR + uCutLift : min(cHigh, CUT_EAVE + uCutLift);
    if ((cIn || cBest < cReach) && vWorldAt.y > cHigh) discard;
}
if (uDoorOn > 0.5) {
    vec2 dQ = vWorldAt.xz - uDoor.xy;
    float dOut = dot(dQ, uDoorWay.zw);
    if (abs(dot(dQ, uDoorWay.xy)) < uDoor.z && dOut > -0.3 && dOut < -0.02 && vWorldAt.y > uDoorBase + 0.02 && vWorldAt.y < uDoorBase + uDoor.w) discard;
}
`;
// walls: [{ a: [x, z], b: [x, z], high, reach }] — or null: no house is cut open; lift: how far over where it will be
// the cut still is, metres (it comes down through the house as one goes in)
export function cutHouse(walls, lift = 0) {
    cut.uCutOn.value = walls?.length ? 1 : 0;
    if (!walls?.length) return;
    const n = Math.min(CUT_MOST, walls.length);
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity, low = Infinity, reach = 0;
    for (let i = 0; i < n; i++) {
        const w = walls[i];
        cut.uCutSeg.value[i].set(w.a[0], w.a[1], w.b[0], w.b[1]); cut.uCutSaid.value[i].set(w.high, w.reach);
        for (const p of [w.a, w.b]) { x0 = Math.min(x0, p[0]); z0 = Math.min(z0, p[1]); x1 = Math.max(x1, p[0]); z1 = Math.max(z1, p[1]); }
        low = Math.min(low, w.high); reach = Math.max(reach, w.reach);
    }
    cut.uCutN.value = n; cut.uCutLift.value = lift; cut.uCutLow.value = Math.min(low, 0.05 + lift); cut.uCutBox.value.set(x0 - reach, z0 - reach, x1 + reach, z1 + reach);
}
// door: { at: [x, z] the middle of its threshold, dir, out, wide, top } — or null: every door is shut
export function openDoor(door) {
    cut.uDoorOn.value = door ? 1 : 0;
    if (door) { cut.uDoor.value.set(door.at[0], door.at[1], door.wide / 2 + 0.02, door.top + 0.03); cut.uDoorWay.value.set(door.dir[0], door.dir[1], door.out[0], door.out[1]); cut.uDoorBase.value = door.base ?? 0; }
}
// What the houses throw their shadows with: cut open as they are drawn, so that the sun comes in where the roof is not.
export function cutDepth() {
    const material = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
    material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, cut);
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorldAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWorldAt = (modelMatrix * vec4(position, 1.0)).xyz;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorldAt;\n' + CUT_PARS).replace('void main() {', 'void main() {\n' + CUT);
    };
    return material;
}

const PARS = `
uniform highp sampler2DArray uFinishes;
uniform float uFinishOn;
uniform sampler2D uSoil;
uniform vec3 uSoilMean;
uniform float uSoilOn;
varying vec2 vSt;
varying float vTag;
varying vec3 vWorldAt;
const vec2 FINISH_TILE[${FINISHES.length}] = vec2[${FINISHES.length}](${FINISHES.map(name => { const [w, h] = FINISH_TILES[name] ?? [1, 1]; return `vec2(${w.toFixed(4)}, ${h.toFixed(4)})`; }).join(', ')});
vec2 finishLean = vec2(0.0), finishUv = vec2(0.0);
`;
const COLOUR = `
{
    int fMat = int(vTag + 0.0005);
    int fFin = int(floor((vTag - float(fMat)) * 64.0 + 0.01));
    vec3 fFace = normalize(cross(dFdx(vWorldAt), dFdy(vWorldAt)));
    bool fPic = uFinishOn > 0.5 && fFin > 0 && fFin < ${FINISHES.length} && (fMat == ${TAG.wall} || fMat == ${TAG.roof}) && vSt != vec2(0.0);
    bool fFlat = fMat == ${TAG.roof} && abs(fFace.y) > 0.97;   // a flat roof: the metres of the world itself
    vec2 fTile = FINISH_TILE[clamp(fFin, 0, ${FINISHES.length - 1})];
    finishUv = (fFlat ? vWorldAt.xz : vSt) / fTile;
    vec4 fSaid = texture(uFinishes, vec3(finishUv, float(max(fFin - 1, 0))));
    if (uSoilOn > 0.5 && fMat == ${TAG.asphalt} && abs(fFace.y) > 0.7) diffuseColor.rgb *= mix(vec3(1.0), texture(uSoil, vWorldAt.xz / 5.0).rgb / uSoilMean, 0.9);   // trodden earth
    ${OWN.map(([fin, ref], k) => `vec3 fOwn${k} = pow(texture(uFinishes, vec3(finishUv, ${FINISHES.length + k}.0)).rgb, vec3(2.2)) / vec3(${ref.map(v => v.toFixed(5)).join(', ')});`).join('\n    ')}
    if (fPic) {
        ${OWN.map(([fin], k) => `if (fFin == ${fin}) diffuseColor.rgb *= fOwn${k}; else `).join('')}diffuseColor.rgb *= fSaid.r * (255.0 / 128.0);
        finishLean = fSaid.ba * (255.0 / 127.5) - 1.0;
    }
}`;
// The face leans as its picture says: its normal turned by that, along the face's own metres.
const LEAN = `
if (dot(finishLean, finishLean) > 1e-5) {
    vec3 lP1 = dFdx(-vViewPosition), lP2 = dFdy(-vViewPosition);
    vec2 lU1 = dFdx(finishUv), lU2 = dFdy(finishUv);
    vec3 lA = cross(lP2, normal), lB = cross(normal, lP1);
    vec3 lT = lA * lU1.x + lB * lU2.x, lS = lA * lU1.y + lB * lU2.y;
    float lMost = max(dot(lT, lT), dot(lS, lS));
    if (lMost > 0.0) normal = normalize((lT * finishLean.x + lS * finishLean.y) * inversesqrt(lMost) * 0.8 + normal * sqrt(max(1.0 - dot(finishLean, finishLean), 0.04)));
}`;

export function cityStuff() {
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
    material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, { uFinishes: finishes, uFinishOn: finishOn, uSoil: soil, uSoilMean: soilMean, uSoilOn: soilOn }, cut);
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nattribute vec2 st;\nattribute float tag;\nvarying vec2 vSt;\nvarying float vTag;\nvarying vec3 vWorldAt;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSt = st; vTag = tag; vWorldAt = (modelMatrix * vec4(position, 1.0)).xyz;');
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', '#include <common>\n' + PARS + CUT_PARS)
            .replace('#include <color_fragment>', '#include <color_fragment>\n' + CUT + COLOUR)
            .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + LEAN);
        if (!shader.fragmentShader.includes(LEAN) || !shader.fragmentShader.includes(COLOUR)) console.warn('stuff: no finishes — three.js has not the places for them here');
    };
    material.customProgramCacheKey = () => 'kuukan-city';
    return material;
}

const shade = new THREE.Color(), floats = (array) => array instanceof Float32Array ? array : new Float32Array(array);
function colours(hexes) {
    const out = new Float32Array(hexes.length * 3);
    for (let i = 0, last = -1; i < hexes.length; i++) {
        if (hexes[i] !== last) { shade.setHex(hexes[i]); last = hexes[i]; }
        out[i * 3] = shade.r; out[i * 3 + 1] = shade.g; out[i * 3 + 2] = shade.b;
    }
    return out;
}
export function solidOf(built, stuff) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(floats(built.position), 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colours(built.color), 3));
    geometry.setAttribute('st', new THREE.BufferAttribute(floats(built.uv), 2));
    geometry.setAttribute('tag', new THREE.BufferAttribute(floats(built.tag), 1));
    geometry.setIndex(built.index instanceof Uint32Array ? new THREE.BufferAttribute(built.index, 1) : [...built.index]);
    const mesh = new THREE.Mesh(geometry, stuff);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
}

const picture = (url) => new Promise((done, failed) => { const p = new Image(); p.onload = () => done(p); p.onerror = () => failed(new Error(`no picture at ${String(url).slice(0, 60)}`)); p.src = url; });
export async function loadSoil(renderer) {
    const t = await new THREE.TextureLoader().loadAsync(soilUrl);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    soil.value.dispose(); soil.value = t; soilOn.value = 1;
}
export async function loadFinishes(renderer) {
    const [detail, normal, colour] = await Promise.all([detailUrl, normalUrl, colourUrl].map(picture));
    const { size, cols, names, colours: own } = pack, canvas = document.createElement('canvas'), pen = canvas.getContext('2d', { willReadFrequently: true });
    canvas.width = canvas.height = size;
    const layers = names.length + 1 + own.length, data = new Uint8Array(size * size * 4 * layers).fill(128);
    const read = (from, k) => { pen.clearRect(0, 0, size, size); pen.drawImage(from, (k % cols) * size, Math.floor(k / cols) * size, size, size, 0, 0, size, size); return pen.getImageData(0, 0, size, size).data; };
    for (let k = 0; k < names.length; k++) {
        const d = read(detail, k), n = read(normal, k), base = k * size * size * 4;
        for (let y = 0; y < size; y++) for (let x = 0, from = (size - 1 - y) * size * 4, to = base + y * size * 4; x < size; x++, from += 4, to += 4) {   // (the foot of a picture is where its v is 0)
            data[to] = d[from]; data[to + 1] = 204; data[to + 2] = n[from]; data[to + 3] = n[from + 1];
        }
    }
    for (let k = 0; k < own.length; k++) {
        const c = read(colour, k), base = (names.length + 1 + k) * size * size * 4;
        for (let y = 0; y < size; y++) data.set(c.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), base + y * size * 4);
    }
    const texture = new THREE.DataArrayTexture(data, size, size, layers);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.minFilter = THREE.LinearMipmapLinearFilter; texture.magFilter = THREE.LinearFilter; texture.generateMipmaps = true;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    finishes.value.dispose();
    finishes.value = texture;
    finishOn.value = 1;
}

// The curves of what src/core built (rails, posts, pipes, poles, the frames of windows) as round tubes as thick as
// they are said to be, and the wires (thinner than TUBE) as plain lines, a pixel wide. A tube is not modelled: each
// piece of a curve is a strip turned to face the eye, and lit as the round thing it stands for (its light goes round
// it, its ends are rounded); and never thinner than a pixel, so that far off it is still a line.
//
//   strandsOf(built)             → a group: the tubes and the wires
//   tubeView(camera, pixels)     before each drawing: which camera it is drawn with, and how many pixels high the view is
const TUBE = 0.025;
const tubePixel = { value: 0.001 };   // how wide a pixel is, a metre away
const TUBE_VERTEX_HEAD = `
attribute vec3 tubeA;
attribute vec3 tubeB;
attribute float tubeW;
uniform float uTubePixel;
varying vec3 vTubeAcross;
varying vec3 vTubeDir;
varying vec2 vTube;
varying float vTubeLen;`;
const TUBE_FRAME = `
vec3 tubeEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
vec3 tubeAxis = tubeB - tubeA;
float tubeLong = length(tubeAxis);
vec3 tubeDir = tubeLong > 1e-6 ? tubeAxis / tubeLong : vec3(0.0, 1.0, 0.0);
vec3 tubeEnd = position.y < 0.5 ? tubeA : tubeB;
vec3 tubeTo = tubeEye - tubeEnd;
float tubeFar = length(tubeTo);
tubeTo /= max(tubeFar, 1e-6);
vec3 tubeAcross = cross(tubeDir, tubeTo);
tubeAcross = length(tubeAcross) > 1e-4 ? normalize(tubeAcross) : normalize(cross(tubeDir, abs(tubeDir.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
float tubeHalf = max(tubeW, uTubePixel * tubeFar) * 0.5;
vec3 objectNormal = normalize(cross(tubeAcross, tubeDir));`;
const TUBE_PLACE = `
vec3 transformed = tubeEnd + tubeAcross * (position.x * tubeHalf) + tubeDir * ((position.y < 0.5 ? -1.0 : 1.0) * tubeHalf);
vTubeLen = tubeLong / tubeHalf;
vTube = vec2(position.x, position.y < 0.5 ? -1.0 : vTubeLen + 1.0);
vTubeAcross = normalize(normalMatrix * tubeAcross);
vTubeDir = normalize(normalMatrix * tubeDir);`;
const TUBE_FRAGMENT_HEAD = `
varying vec3 vTubeAcross;
varying vec3 vTubeDir;
varying vec2 vTube;
varying float vTubeLen;`;
const TUBE_ROUND = `
float tubeCap = vTube.y < 0.0 ? vTube.y : (vTube.y > vTubeLen ? vTube.y - vTubeLen : 0.0);
float tubeOff = vTube.x * vTube.x + tubeCap * tubeCap;
if (tubeOff > 1.0) discard;
normal = normalize(vTubeAcross * vTube.x + vTubeDir * tubeCap + normalize(vViewPosition) * sqrt(1.0 - tubeOff));`;
function tubeMaterial() {
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    material.onBeforeCompile = (shader) => {
        shader.uniforms.uTubePixel = tubePixel;
        Object.assign(shader.uniforms, cut);   // (a house cut open: its pipes, its rails and the strokes of its sign with it)
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vWorldAt;\n' + TUBE_VERTEX_HEAD)
            .replace('#include <beginnormal_vertex>', TUBE_FRAME)
            .replace('#include <begin_vertex>', TUBE_PLACE + '\nvWorldAt = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vWorldAt;\n' + CUT_PARS + TUBE_FRAGMENT_HEAD)
            .replace('#include <normal_fragment_begin>', CUT + '#include <normal_fragment_begin>\n' + TUBE_ROUND);
        if (!shader.vertexShader.includes(TUBE_PLACE) || !shader.fragmentShader.includes(TUBE_ROUND)) console.warn('stuff: no tubes — three.js has not the places for them here');
    };
    material.customProgramCacheKey = () => 'kuukan-city-tube';
    return material;
}
function wireMaterial() {   // the thin lines: cut open with the house they are on
    const material = new THREE.LineBasicMaterial({ vertexColors: true });
    material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, cut);
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorldAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWorldAt = (modelMatrix * vec4(position, 1.0)).xyz;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorldAt;\n' + CUT_PARS).replace('void main() {', 'void main() {\n' + CUT);
    };
    return material;
}
const TUBE_STRIP = new Float32Array([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0]);
let tubeStuff = null, wireStuff = null;
export function strandsOf(built) {
    let tubes = 0, wires = 0;
    built.curveCount.forEach((n, c) => { if (built.curveWidth[c] >= TUBE) tubes += n - 1; else wires += n - 1; });
    const from = built.curvePosition, group = new THREE.Group();
    const a = new Float32Array(tubes * 3), b = new Float32Array(tubes * 3), w = new Float32Array(tubes), tubeHexes = new Uint32Array(tubes);
    const position = new Float32Array(wires * 6), hexes = new Uint32Array(wires * 2);
    let t = 0, l = 0, p = 0;
    built.curveCount.forEach((n, c) => {
        const tube = built.curveWidth[c] >= TUBE;
        for (let k = 0; k + 1 < n; k++) {
            if (tube) {
                for (let j = 0; j < 3; j++) { a[t * 3 + j] = from[(p + k) * 3 + j]; b[t * 3 + j] = from[(p + k + 1) * 3 + j]; }
                w[t] = built.curveWidth[c]; tubeHexes[t] = built.curveColor[c]; t++;
            } else {
                for (let j = 0; j < 6; j++) position[l * 6 + j] = from[(p + k) * 3 + j];
                hexes[l * 2] = hexes[l * 2 + 1] = built.curveColor[c]; l++;
            }
        }
        p += n;
    });
    if (tubes) {
        const geometry = new THREE.InstancedBufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(TUBE_STRIP, 3));
        geometry.setIndex([0, 1, 2, 2, 1, 3]);
        geometry.setAttribute('tubeA', new THREE.InstancedBufferAttribute(a, 3));
        geometry.setAttribute('tubeB', new THREE.InstancedBufferAttribute(b, 3));
        geometry.setAttribute('tubeW', new THREE.InstancedBufferAttribute(w, 1));
        geometry.setAttribute('color', new THREE.InstancedBufferAttribute(colours(tubeHexes), 3));
        geometry.instanceCount = tubes;
        const box = new THREE.Box3().setFromArray(a).union(new THREE.Box3().setFromArray(b)).expandByScalar(0.5);
        geometry.boundingBox = box; geometry.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
        const mesh = new THREE.Mesh(geometry, tubeStuff ??= tubeMaterial());
        mesh.receiveShadow = true;
        group.add(mesh);
    }
    if (wires) {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colours(hexes), 3));
        group.add(new THREE.LineSegments(geometry, wireStuff ??= wireMaterial()));
    }
    return group;
}
export function tubeView(camera, pixels) {
    tubePixel.value = 2 * Math.tan(camera.fov * Math.PI / 360) / Math.max(1, pixels);
}
