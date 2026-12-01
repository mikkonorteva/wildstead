// HOW FAR IT CARRIES (Mikko 1.12.2026: "Asevalinta pitäisi näyttää myös range" — and then: "ei pidetä hemisphereä.
// riittää selkeä rinkula maassa jotenkin hienosti"): a weapon taken in hand, a ring runs out over the ground from one's
// feet to as far as it reaches — a blow's arm, a sling's throw, a rifle's long shot — a little past and back, bright a
// moment; then it stays, quieter, as long as it is in hand: a clean line on the ground with a soft light on its inner
// side. What stands inside it can be reached from where one is.
//
//   const reach = rangeView({ scene, groundAt })
//   reach.frame(seconds, at, radius)   each frame — at: [x, y, z] where one stands; radius: metres, or null (nothing in hand)
import * as THREE from 'three';

const GROW = 0.6, BRIGHT = 1.4, SETTLE = 1.0;   // seconds: the ring runs out, stays bright, and quiets
const RING = 192;                              // pieces of it, round
const COLOR = 0x4de2ff;                        // (the glow of what is pointed at: the same light)

export function rangeView({ scene, groundAt }) {
    const look = new THREE.ShaderMaterial({
        uniforms: { color: { value: new THREE.Color(COLOR) }, centre: { value: new THREE.Vector2() }, radius: { value: 1 }, glow: { value: 1 }, bright: { value: 0 }, time: { value: 0 } },
        vertexShader: /* glsl */`
            varying vec2 vXZ;
            void main() {
                vec4 w = modelMatrix * vec4(position, 1.0);
                vXZ = w.xz;
                gl_Position = projectionMatrix * viewMatrix * w;
            }`,
        fragmentShader: /* glsl */`
            uniform vec3 color; uniform vec2 centre; uniform float radius, glow, bright, time;
            varying vec2 vXZ;
            void main() {
                vec2 p = vXZ - centre;
                float d = length(p), e = radius - d;              // e: how far inside the edge, metres
                float px = fwidth(d);
                // the edge: a clean line, a couple of pixels wide however far off it is
                float line = 1.0 - smoothstep(px * 0.6, px * 1.8 + 0.02, abs(e));
                // on its inner side, a soft light falling off toward one; outside, nothing
                float inner = e > 0.0 ? exp(-e / glow) : 0.0;
                // a slow brightening going round it, hardly there
                float round = 0.88 + 0.12 * sin(atan(p.y, p.x) * 3.0 - time * 0.9);
                float a = (line * (0.62 + 0.38 * bright) + inner * (0.16 + 0.3 * bright)) * round;
                if (a < 0.004) discard;
                vec3 c = mix(color, vec3(1.0), line * (0.35 + 0.4 * bright));
                gl_FragColor = vec4(c, min(1.0, a));
                #include <colorspace_fragment>
            }`,
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
    // The band it is drawn on, laid on the ground: from a little inside (the light) to a little past the edge (the line).
    const geo = new THREE.BufferGeometry(), pos = new Float32Array((RING + 1) * 2 * 3), idx = [];
    for (let i = 0; i < RING; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, c, b, b, c, d); }
    geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const ring = new THREE.Mesh(geo, look);
    ring.frustumCulled = false; ring.renderOrder = 5;
    scene.add(ring);
    let laid = null;
    function lay(x, z, r, glow) {
        const inside = Math.max(0.05, r - glow * 3.2), outside = r + 0.35 + r * 0.004;
        for (let i = 0; i <= RING; i++) {
            const t = i / RING * Math.PI * 2, s = Math.sin(t), c = Math.cos(t);
            for (const [k, rr] of [[0, inside], [1, outside]]) {
                const px = x + s * rr, pz = z + c * rr, o = (i * 2 + k) * 3;
                pos[o] = px; pos[o + 1] = groundAt(px, pz) + 0.1; pos[o + 2] = pz;
            }
        }
        geo.attributes.position.needsUpdate = true;
        laid = [x, z, r];
    }

    // (the first frame or two it is drawn, out of sight, so its shader is made before it is first wanted: a stall otherwise)
    let warm = 2, t = 0, was = null, clock = 0;
    function frame(seconds, at, radius) {
        clock += seconds;
        if (warm > 0) { warm--; if (!laid) lay(0, 0, 1, 0.5); ring.position.y = -5000; look.uniforms.bright.value = 0; return; }
        ring.position.y = 0;
        if (!radius || !at) { ring.visible = false; was = null; return; }
        if (radius !== was) { was = radius; t = 0; }
        t += seconds;
        // out from one's feet: a little past, and back (soft)
        const g = Math.min(1, t / GROW), x = g - 1, out = g < 1 ? 1 + 2.2 * x * x * x + 1.2 * x * x : 1, r = Math.max(0.05, radius * out);
        const glow = Math.min(2.4, 0.35 + radius * 0.035);
        if (g < 1 || !laid || laid[2] !== r || Math.hypot(at[0] - laid[0], at[2] - laid[1]) > 0.3) lay(at[0], at[2], r, glow);
        const u = look.uniforms;
        u.centre.value.set(at[0], at[2]); u.radius.value = r; u.glow.value = glow; u.time.value = clock;
        u.bright.value = t < GROW + BRIGHT ? 1 : Math.max(0, 1 - (t - GROW - BRIGHT) / SETTLE);
        ring.visible = true;
    }
    return { frame };
}
