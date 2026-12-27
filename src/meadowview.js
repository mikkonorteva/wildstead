// The spread, damage and extinguishing times still come from meadow.js.
// Use neighbouring cells to join windblown tongues along each advancing edge.
import * as THREE from 'three';
import { fireLayer, frontFragment } from './fire-view.js';

const MOST = { char: 4000, flames: 1600 };
const hash = (x, z, s) => {
    let h = Math.imul(x | 0, 73856093) ^ Math.imul(z | 0, 19349663) ^ Math.imul(s | 0, 83492791);
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
const key = (x, z) => x + ',' + z;

// Dynamic triangle batches use world coordinates: a wave can run from one
// cell into the next. Disconnected fires never have a strip between them.
function batch(scene, name, count, vertexShader, fragmentShader, time, order) {
    const geometry = new THREE.BufferGeometry();
    const position = new THREE.BufferAttribute(new Float32Array(count * 12), 3);
    const field = new THREE.BufferAttribute(new Float32Array(count * 12), 3);
    const index = new Uint16Array(count * 6);
    for (let i = 0; i < count; i++) index.set([4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3], i * 6);
    geometry.setAttribute('position', position);
    geometry.setAttribute('fl', field);
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    const mesh = new THREE.Mesh(
        geometry,
        new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: { time },
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
            forceSinglePass: true,
            toneMapped: false,
        }),
    );
    mesh.frustumCulled = false;
    mesh.visible = false;
    mesh.renderOrder = order;
    mesh.name = name;
    mesh.raycast = () => {};
    scene.add(mesh);
    let n = 0;
    return {
        point(x, y, z, u, v, p) {
            position.setXYZ(n, x, y, z);
            field.setXYZ(n, u, v, p);
            n++;
        },
        flush() {
            geometry.setDrawRange(0, (n / 4) * 6);
            mesh.visible = n > 0;
            if (n) position.needsUpdate = field.needsUpdate = true;
            n = 0;
        },
    };
}
const vertex = `
attribute vec3 fl;
varying vec3 zone;
void main(){zone=fl;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const scorch = `
varying vec3 zone;
uniform float time;
void main(){
    vec2 p=zone.xy;
    float t=time*6.283;
    float ripple=sin(p.x*11.+t)*sin(p.y*13.-t);
    float ash=step(.73,sin(p.x*17.+p.y*3.)*sin(p.y*27.+p.x*6.));
    float r=length(p+.065*sin(p.yx*9.)+.031*sin(p*22.));
    float heat=(1.-smoothstep(.08,.75,r+.082*ripple))*zone.z;
    vec3 colour=vec3(.023,.017,.017)+ash*.048+heat*(.84+.24*ripple)*vec3(.91,.132,.007);
    gl_FragColor=vec4(colour,(1.-smoothstep(.47,.81,r))*.946);
    #include <colorspace_fragment>
}`;

export function meadowView(scene, groundAt) {
    const time = { value: 0 };
    const ground = batch(scene, 'meadow.ash', MOST.char, vertex, scorch, time, 0);
    const front = batch(scene, 'meadow.front', MOST.flames * 2, vertex, frontFragment, time, 2);
    const tongues = fireLayer(scene, 'flame', MOST.flames * 2, time);
    const smoke = fireLayer(scene, 'smoke', 480, time),
        sparks = fireLayer(scene, 'spark', 2400, time);
    let active = false,
        ashKey = null;
    function show({ burning, burnt }) {
        active = burning.length > 0;
        // A cooled field can stay in the save for a day. Do not resample the
        // terrain every second after the last flame has gone out.
        const nextKey = active ? null : [...burnt].join('|');
        if (!active && ashKey === nextKey) return;
        ashKey = nextKey;
        const live = new Map();
        for (const [x, z, p] of burning) {
            if (live.size >= MOST.flames) break;
            const power = Math.max(0, Math.min(1, p * 5, (1 - p) * 2.2));
            if (power > 0.01) live.set(key(x, z), power);
        }
        let patches = 0;
        const patch = (x, z, p) => {
            if (patches++ >= MOST.char) return;
            const a = x + 0.5,
                b = z + 0.5;
            for (const [u, v] of [
                [-0.83, -0.83],
                [0.83, -0.83],
                [0.83, 0.83],
                [-0.83, 0.83],
            ]) {
                ground.point(a + u, groundAt(a + u, b + v) + 0.034, b + v, u, v, p);
            }
        };
        const heat = (x, z) => live.get(key(x, z)) ?? 0;
        const axisAt = (x, z) => {
            const a = heat(x - 1, z),
                b = heat(x + 1, z),
                c = heat(x, z - 1),
                d = heat(x, z + 1);
            if (a && b && c && d) return 0;
            return a + b >= c + d ? 1 : 2;
        };
        for (const [id, p] of live) {
            const [x, z] = id.split(',').map(Number);
            patch(x, z, p);
            const left = heat(x - 1, z),
                right = heat(x + 1, z),
                back = heat(x, z - 1),
                ahead = heat(x, z + 1);
            const axis = axisAt(x, z),
                alongX = axis === 1;
            // Only join an exposed edge. Fill a dense interior with smaller tongues.
            if ((left || right || back || ahead) && !(left && right && back && ahead)) {
                for (const [k, v] of [
                    [0, 0],
                    [0.5, 0],
                    [0.5, 4.24],
                    [0, 4.24],
                    [0.5, 0],
                    [1, 0],
                    [1, 4.24],
                    [0.5, 4.24],
                ]) {
                    const a = alongX ? x + k : x + 0.5,
                        b = alongX ? z + 0.5 : z + k;
                    const next = alongX ? (k ? right : left) : k ? ahead : back;
                    const neighbour = next && axisAt(x + (alongX ? 2 * k - 1 : 0), z + (alongX ? 0 : 2 * k - 1));
                    const strength = k === 0.5 ? p : neighbour === axis ? (p + next) * 0.51 : 0;
                    front.point(a, groundAt(a, b) - 0.11 + v, b, alongX ? a : b, v, strength);
                }
            }
            const base = groundAt(x + 0.5, z + 0.5);
            for (let k = 0; k < 2; k++) {
                const a = x + 0.25 + k * 0.5 + 0.11 * (hash(x, z, k) - 0.5),
                    b = z + 0.5 + 0.186 * Math.sin(a * 2.7 + z);
                const h = (1.24 + 1.23 * hash(x, z, 11 + k)) * (0.702 + 0.38 * hash(x, z, k + 4) + 0.229 * Math.sin(2.57 * a + b));
                tongues.put(
                    a,
                    groundAt(a, b) - 0.071,
                    b,
                    h * p,
                    (1.34 + 0.856 * hash(x, z, k + 9)) * (0.46 + 0.54 * p),
                    hash(x, z, k + 2) * 35,
                );
            }
            if (hash(x, z, 13) < 0.32 || live.size < 4) smoke.put(x + 0.5, base + 0.24, z + 0.5, 5.25 * p, 3.05 * p, hash(x, z, 15) * 25);
            for (let i = 0; i < (live.size < 140 ? 6 : 1); i++)
                sparks.put(
                    x + hash(x, z, i + 30),
                    base,
                    z + hash(x, z, i + 20),
                    (0.88 + 2.35 * hash(x, z, i + 47)) * p,
                    0.035 + 0.036 * hash(x, z, i + 52),
                    hash(x, z, i + 44) * 21,
                );
        }
        for (const id of burnt) {
            if (patches >= MOST.char) break;
            if (!live.has(id)) {
                const [x, z] = id.split(',').map(Number);
                patch(x, z, 0);
            }
        }
        for (const layer of [ground, front, smoke, tongues, sparks]) layer.flush();
    }
    function frame(now) {
        time.value = (now * 0.001) % 4096;
        return active;
    }
    return { show, frame };
}
