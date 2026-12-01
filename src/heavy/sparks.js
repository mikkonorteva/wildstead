// Sparks: sharp streaks of light thrown from where something is hit, or goes off — hot white at the head, the colour
// behind, drawn as long as they are fast (a streak of where they were a moment ago), falling and slowing, and out.
// Each one is set going once — where, how fast which way, when, for how long, what colour — and the card works out
// where it is every frame after (a few thousand of them cost nothing to move). And a star: the hard, rayed flash of a
// hit or a blast, a moment long.
import * as THREE from 'three';

const MOST = 4096;   // sparks in the air at once, at most: the oldest give way
const DRAG = 2.2, FALL = 9.81, STREAK = 0.035;   // how fast they slow (1/s); how fast they fall; seconds of their way a streak shows
const quad = new THREE.PlaneGeometry(1, 1);
const geometry = new THREE.InstancedBufferGeometry();
geometry.index = quad.index;
geometry.setAttribute('position', quad.getAttribute('position'));
const from = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 3), 3), vel = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 3), 3);
const when = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4), tint = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 3), 3);   // when: born, life, floor, width
for (const a of [from, vel, when, tint]) a.setUsage(THREE.DynamicDrawUsage);
geometry.setAttribute('from', from); geometry.setAttribute('vel', vel); geometry.setAttribute('when', when); geometry.setAttribute('tint', tint);
geometry.instanceCount = MOST;
for (let i = 0; i < MOST; i++) when.array[i * 4 + 1] = -1;   // none yet: each dead
const material = new THREE.ShaderMaterial({
    uniforms: { now: { value: 0 }, drag: { value: DRAG }, fall: { value: FALL }, streak: { value: STREAK } },
    vertexShader: /* glsl */`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec3 from; attribute vec3 vel; attribute vec4 when; attribute vec3 tint;
        uniform float now, drag, fall, streak;
        varying vec3 vTint; varying float vK; varying float vAcross;
        vec3 at(float t) {   // slowed by the air, and falling: v e^(-drag t), integrated
            float slow = (1.0 - exp(-drag * t)) / drag;
            return from + vel * slow - vec3(0.0, fall, 0.0) * (t - slow) / drag;
        }
        void main() {
            float t = now - when.x, life = when.y;
            if (life <= 0.0 || t < 0.0 || t > life) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
            vec3 head = at(t), tail = at(max(0.0, t - streak));
            head.y = max(head.y, when.z); tail.y = max(tail.y, when.z);
            vec4 h = viewMatrix * vec4(head, 1.0), b = viewMatrix * vec4(tail, 1.0);
            vec2 d = h.xy - b.xy; float l = length(d);
            if (l < 1e-4) d = vec2(0.0, 1.0); else d /= l;
            vec2 side = vec2(d.y, -d.x);   // (this way round the quad faces the eye)
            float k = t / life, w = max(when.w * (1.0 - 0.6 * k), -h.z * 0.0016);   // thinner as it dies; never under a pixel or so, far off
            vec4 p = mix(b, h, position.y + 0.5);
            p.xy += side * position.x * w;
            gl_Position = projectionMatrix * p;
            vTint = tint; vK = k; vAcross = position.x * 2.0;
            #include <logdepthbuf_vertex>
        }`,
    fragmentShader: /* glsl */`
        #include <logdepthbuf_pars_fragment>
        varying vec3 vTint; varying float vK; varying float vAcross;
        void main() {
            #include <logdepthbuf_fragment>
            float edge = 1.0 - smoothstep(0.55, 1.0, abs(vAcross));   // a hard core, a thin soft edge
            vec3 c = mix(vec3(1.0, 0.97, 0.9), vTint, smoothstep(0.0, 0.35, vK)) * (1.6 - vK);   // white-hot first, then its colour, dimming
            gl_FragColor = vec4(c * edge, edge * (1.0 - vK * vK));
        }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
});
export const sparkLayer = new THREE.Mesh(geometry, material);
sparkLayer.frustumCulled = false;
sparkLayer.renderOrder = 9;
let next = 0, clock = 0;
const colour = new THREE.Color();
// Sparks thrown from at: n of them, so fast (m/s), out round dir (a unit vector; null: every way), so wide (0: a
// line, 1: a half ball, 2: every way), lasting about so long, so thick (m), coming down no lower than floor.
export function sparks(at, { color = '#ffb347', n = 14, fast = 14, dir = null, wide = 1.2, life = 0.45, thick = 0.035, floor = -1e6 } = {}) {
    try { colour.set(color); } catch { colour.set('#ffb347'); }
    const lo = Math.min(next, MOST - 1);
    for (let i = 0; i < n; i++) {
        const k = next, u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u);
        let d = [Math.cos(a) * r, u, Math.sin(a) * r];
        if (dir) { const s = Math.min(1, wide / 2); d = [dir[0] + d[0] * s * 1.6, dir[1] + d[1] * s * 1.6, dir[2] + d[2] * s * 1.6]; const l = Math.hypot(...d) || 1; d = d.map(x => x / l); }
        const v = fast * (0.35 + Math.random() * 0.9);
        from.array.set(at, k * 3);
        vel.array.set([d[0] * v, d[1] * v + fast * 0.15, d[2] * v], k * 3);
        when.array.set([clock, life * (0.5 + Math.random()), Number.isFinite(floor) ? floor : -1e6, thick * (0.7 + Math.random() * 0.6)], k * 4);
        tint.array.set([colour.r, colour.g, colour.b], k * 3);
        next = (next + 1) % MOST;
    }
    for (const a of [from, vel, when, tint]) { a.needsUpdate = true; a.clearUpdateRanges?.(); }   // (all of it: the ring wraps)
}
export function sparksOn(seconds) { clock += seconds; material.uniforms.now.value = clock; }

// ---------- a star ----------
// The flash of a hit or a blast drawn hard: a small white core and thin rays out of it (a few long, more short), turned
// at random, in the colour of what made it — gone in a moment.
const STAR = (() => {
    if (typeof document === 'undefined') return null;
    const N = 128, c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = c.height = N;
    g.translate(N / 2, N / 2);
    g.globalCompositeOperation = 'lighter';
    const ray = (angle, long, wide) => {
        g.save(); g.rotate(angle);
        const f = g.createLinearGradient(0, 0, long, 0); f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = f; g.beginPath(); g.moveTo(0, -wide); g.lineTo(long, 0); g.lineTo(0, wide); g.closePath(); g.fill();
        g.restore();
    };
    for (let i = 0; i < 4; i++) ray(i * Math.PI / 2, N / 2, 3.2);
    for (let i = 0; i < 4; i++) ray(Math.PI / 4 + i * Math.PI / 2, N * 0.3, 2);
    for (let i = 0; i < 8; i++) ray(Math.PI / 8 + i * Math.PI / 4, N * 0.18, 1.4);
    const core = g.createRadialGradient(0, 0, 0, 0, 0, N * 0.12); core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(0.5, 'rgba(255,255,255,0.9)'); core.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = core; g.fillRect(-N / 2, -N / 2, N, N);
    return new THREE.CanvasTexture(c);
})();
export const stars = new THREE.Group();
const spare = [];
export function star(at, color, size = 1, seconds = 0.09) {
    if (stars.children.length > 60) return;
    const s = spare.pop() ?? new THREE.Sprite(new THREE.SpriteMaterial({ map: STAR, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    try { s.material.color.set(color); } catch { s.material.color.set('#ffffff'); }
    s.material.color.lerp(new THREE.Color(1, 1, 1), 0.4);
    s.material.rotation = Math.random() * Math.PI;
    s.material.opacity = 1;
    s.position.set(at[0], at[1], at[2]);
    s.userData = { size, life: seconds, age: 0 };
    s.scale.setScalar(size);
    stars.add(s);
}
export function starsOn(seconds) {
    for (let i = stars.children.length - 1; i >= 0; i--) {
        const s = stars.children[i], d = s.userData;
        d.age += seconds;
        if (d.age >= d.life) { stars.remove(s); spare.push(s); continue; }
        const k = d.age / d.life;
        s.scale.setScalar(d.size * (1 + 0.6 * k));
        s.material.opacity = 1 - k;
    }
}
