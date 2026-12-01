// Blasts drawn as a cartoon draws them: balls of fire and of smoke with hard edges and flat bands of colour — a white
// core, yellow, orange, a dark red rim — lumpy (their surface pushed in and out by noise, coarse and fine), the edges
// between the bands ragged, streaks of white heat through the yellow, a rim of light (or of dark red) round each, and
// when they are done they do not fade: they break up, eaten away from within by the same noise, and are gone. Smoke the
// same in greys, lit from above in a few flat steps, darker in its folds. Some are thrown: small balls of fire that arc
// out and fall, leaving a trail of smoke behind them. Each ball is set going once (where, how fast which way, how large
// from and to, how long) and moves by itself (toonsOn, each frame).
import * as THREE from 'three';

// The ball, finer the larger it may grow: a puff of a trail needs no forty thousand points. And no more than so many
// balls at once — past that, new ones are not made (a street of burning cars, a trail behind every rocket).
const BALLS = [3, 4, 5, 6].map(d => new THREE.IcosahedronGeometry(1, d));
const ballFor = (r) => BALLS[r < 0.5 ? 0 : r < 1.5 ? 1 : r < 4 ? 2 : 3];
export const TOONS_MAX = 900;
const NOISE = /* glsl */`
    float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float vnoise(vec3 x) {
        vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
                   mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
    }
    float fbm(vec3 p) { return 0.5 * vnoise(p) + 0.27 * vnoise(p * 2.07) + 0.15 * vnoise(p * 4.13) + 0.08 * vnoise(p * 8.31); }`;
const VERTEX = /* glsl */`
    #include <common>
    #include <logdepthbuf_pars_vertex>
    uniform float uK, uSeed, uBump;
    varying vec3 vViewN, vWorldN, vObj; varying float vLump;
    ${NOISE}
    void main() {
        vec3 p = position, s = vec3(uSeed, uSeed * 0.7, uSeed * 1.3) + vec3(0.0, uK * 1.4, 0.0);
        float n = fbm(p * 1.6 + s), fine = vnoise(p * 6.5 + s * 1.7);
        vLump = n; vObj = p;
        p += normal * ((n - 0.45) * uBump + (fine - 0.5) * uBump * 0.28);   // big lumps, and small ones on them
        vViewN = normalize(normalMatrix * normal);
        vWorldN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        #include <logdepthbuf_vertex>
    }`;
const FRAGMENT = /* glsl */`
    #include <logdepthbuf_pars_fragment>
    uniform float uK, uSeed, uFire, uShade;
    uniform vec3 c0, c1, c2, c3;
    varying vec3 vViewN, vWorldN, vObj; varying float vLump;
    ${NOISE}
    void main() {
        #include <logdepthbuf_fragment>
        float eat = fbm(vObj * 3.1 + uSeed * 2.3);   // what breaks it up at the end
        if (eat < smoothstep(0.42, 1.0, uK) * 1.05) discard;
        float rag = (fbm(vObj * 7.0 + uSeed) - 0.5) * 0.22;   // the bands' edges, ragged
        float edge = 1.0 - abs(vViewN.z);   // towards its silhouette
        vec3 col;
        if (uFire > 0.5) {
            float v = abs(vViewN.z) * 0.6 + vLump * 0.5 - uK * uK * 0.95 + 0.22 + rag;   // hottest where it faces one, cooling as it goes — late
            col = v > 0.72 ? c0 : v > 0.48 ? c1 : v > 0.22 ? c2 : c3;
            float streak = vnoise(vec3(vObj.x * 2.5, vObj.y * 9.0 - uK * 6.0, vObj.z * 2.5) + uSeed);   // licks of white heat up through it
            if (streak > 0.72 && v > 0.3 && uK < 0.55) col = c0;
            if (edge > 0.8 + rag * 0.5) col = c3;   // a dark rim
        } else {
            float v = dot(vWorldN, normalize(vec3(0.35, 1.0, 0.25))) * 0.5 + 0.5 + (vLump - 0.45) * 0.5 + rag;   // lit from above
            col = v > 0.74 ? c0 : v > 0.5 ? c1 : v > 0.28 ? c2 : c3;
            if (vLump < 0.36) col = mix(col, c3, 0.6);   // darker in its folds
            if (edge > 0.78 + rag * 0.5 && dot(vWorldN, vec3(0.0, 1.0, 0.0)) > -0.2) col = mix(col, c0, 0.7);   // and a rim of light along its top
            col *= uShade;
        }
        gl_FragColor = vec4(col, 1.0);
    }`;
export const toonLayer = new THREE.Group();
const shade = { value: 1 };   // one for all of them: how lit smoke and dust are (night: dim)
export function toonNight(on) { shade.value = on ? 0.32 : 1; }
const toons = [];
export const toonsNow = () => toons.length;
const FIRE = [0xfffbe8, 0xffd23a, 0xff7a1a, 0xb8230d], SMOKE = [0xe2ded8, 0xb8b3ad, 0x8e8984, 0x67625e], DUST = [0xe0d2b4, 0xbfae8e, 0x978668, 0x6e6250];
function materialOf(fire, colors, bump) {
    const c = colors.map(x => new THREE.Color(x));
    return new THREE.ShaderMaterial({
        uniforms: { uShade: shade, uK: { value: 0 }, uSeed: { value: Math.random() * 50 }, uBump: { value: bump }, uFire: { value: fire ? 1 : 0 },
            c0: { value: c[0] }, c1: { value: c[1] }, c2: { value: c[2] }, c3: { value: c[3] } },
        vertexShader: VERTEX, fragmentShader: FRAGMENT,
    });
}
// A ball: kind 'fire', 'smoke', 'dust' (or colors: four of them, hot to cool); at, v (m/s), drag, rise (m/s² up; less
// than nought: it falls), r: [from, to] metres, life (s), delay (s), trail: smoke left behind it as it goes.
export function toonBall({ kind = 'fire', colors = null, at, v = [0, 0, 0], drag = 2.5, rise = 0, r = [1, 2], life = 1, delay = 0, trail = false, bump = 0.6 }) {
    const fire = kind === 'fire', palette = colors ?? (fire ? FIRE : kind === 'dust' ? DUST : SMOKE);
    if (toons.length >= TOONS_MAX) return;
    const body = materialOf(fire, palette, bump), mesh = new THREE.Mesh(ballFor(Math.max(r[0], r[1])), body);
    mesh.position.set(at[0], at[1], at[2]);
    mesh.rotation.set(Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3);
    mesh.visible = false;
    toonLayer.add(mesh);
    toons.push({ group: mesh, mats: [body], v: [...v], drag, rise, r, life, age: -delay, spin: (Math.random() - 0.5) * 1.2, trail, trailAt: 0 });
}
export function toonsOn(seconds) {
    for (let i = toons.length - 1; i >= 0; i--) {
        const b = toons[i], g = b.group;
        b.age += seconds;
        if (b.age < 0) continue;
        if (b.age >= b.life) { toonLayer.remove(g); for (const m of b.mats) m.dispose(); toons.splice(i, 1); continue; }
        g.visible = true;
        const k = b.age / b.life, slow = Math.exp(-b.drag * seconds);
        b.v[0] *= slow; b.v[1] = b.v[1] * slow + b.rise * seconds; b.v[2] *= slow;
        g.position.x += b.v[0] * seconds; g.position.y += b.v[1] * seconds; g.position.z += b.v[2] * seconds;
        const e = 1 - (1 - k) ** 3;   // swells fast, then hardly
        g.scale.setScalar(b.r[0] + (b.r[1] - b.r[0]) * e);
        if (b.ring) { b.mats[0].opacity = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; continue; }
        g.rotation.y += b.spin * seconds;
        b.mats[0].uniforms.uK.value = k;
        if (b.trail && k < 0.85 && b.age - b.trailAt > 0.035) {   // a puff of smoke where it is, left behind
            b.trailAt = b.age;
            const s = g.scale.x;
            toonBall({ kind: 'smoke', at: [g.position.x, g.position.y, g.position.z], v: [0, 0.6, 0], drag: 3, r: [s * 1.1, s * (2.1 + Math.random() * 0.6)], life: 0.8 + Math.random() * 0.5, bump: 0.5 });
        }
    }
}

// ---------- a ring ----------
// The shock along the ground, as a cartoon has it: a flat white band with hard edges, racing out and gone.
const RING = new THREE.RingGeometry(0.82, 1, 64), ringLook = (color) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
export function toonRing(at, reach, life = 0.4, color = 0xfff6e0) {
    const m = new THREE.Mesh(RING, ringLook(color));
    m.rotation.x = -Math.PI / 2; m.position.set(at[0], at[1] + 0.1, at[2]); m.visible = false;
    toonLayer.add(m);
    toons.push({ group: m, mats: [m.material], v: [0, 0, 0], drag: 0, rise: 0, r: [reach * 0.25, reach], life, age: 0, spin: 0, ring: true });
}

// One of each of what a blast is drawn with, kept for good (heavy-look.js keeps them drawn, out of sight): each ball's
// own material goes when it does, and when the last of them went, so did the shader they shared — and the next blast
// made it again, the whole screen standing still while it did (Mikko 1.12.2026: "ruutu pysähtyi useaksi sekunniksi").
export const toonKeepers = () => [materialOf(true, FIRE, 0.6), ringLook(0xffffff)];
