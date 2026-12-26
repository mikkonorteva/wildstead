// The direction, haze and colours all use the same clock. Grass and water take the same
// blue-to-amber blend as the sky, including when a saved game opens after dark.
import * as THREE from 'three';
import { daylightOf } from './sky.js';

export const seaBreeze = { value: 1 };
const { smoothstep, lerp } = THREE.MathUtils;
const color = hex => new THREE.Color(hex);
const day = { key: color(0xfff7dc), fill: color(0xadcfff), ground: color(0xc2b7ae), mist: color(0xc2dde5),
    zenith: color(0x458bc5), horizon: color(0xe4f6ff), from: new THREE.Vector3(-105, 160, 52) };
const late = { key: color(0xffdeac), fill: color(0xafceff), ground: color(0xf3b080), mist: color(0xd9c8bf),
    zenith: color(0x6694c5), horizon: color(0xffedcc), from: new THREE.Vector3(-138, 98, -84) };
const night = color(0x0b1322), moonlight = color(0x9db4ff), grey = color(0x8f9aa3);

export function atmosphere(scene, sun, hemi) {
    const uniforms = {
        zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() },
        sunward: { value: new THREE.Vector3() }, light: { value: 1 }, overcast: { value: 0 },
    };
    // Only the direction matters. At the far plane the fragment shader runs on visible sky alone.
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3, 24, 16), new THREE.ShaderMaterial({
        uniforms, depthWrite: false, side: THREE.BackSide,
        vertexShader: `
            varying vec3 ray;
            void main() {
                ray = position;
                vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * ray, 1.0);
                gl_Position = p.xyww;
            }`,
        fragmentShader: `
            uniform vec3 zenith, horizon, sunward;
            uniform float light, overcast;
            varying vec3 ray;
            float hashSky(vec2 p) {
                vec3 t = fract(vec3(p.xyx) * .1031);
                t += dot(t, t.zyx + 33.33);
                return fract((t.x + t.y) * t.z);
            }
            float noiseSky(vec2 p) {
                vec2 i = floor(p), f = fract(p);
                f = f * f * (3.0 - 2.0 * f);
                return mix(mix(hashSky(i), hashSky(i + vec2(1,0)), f.x),
                           mix(hashSky(i + vec2(0,1)), hashSky(i + vec2(1,1)), f.x), f.y);
            }
            void main() {
                vec3 d = normalize(ray);
                float h = max(0.0, d.y);
                vec3 c = mix(horizon, zenith, smoothstep(0.0, .82, pow(h, .29)));
                vec2 p = d.xz / (h + .14);
                float k = .58 * noiseSky(p * 1.26) + .25 * noiseSky(p * 4.0) + .17 * noiseSky(p * 9.0);
                float aa = min(.08, fwidth(k) * .45);
                float cloud = .45 * smoothstep(.578-aa, .596+aa, k) + .35 * smoothstep(.645-aa, .665+aa, k);
                vec3 white = mix(horizon, vec3(1.0, .96, .89), light * (1.0 - overcast));
                c = mix(c, white, cloud * smoothstep(0.0, .13, h));
                c += vec3(.32,.23,.14) * light * (1.0 - overcast) * pow(max(0.0, dot(d, sunward)), 9.0);
                gl_FragColor = vec4(c, 1.0);
                #include <colorspace_fragment>
            }`,
    }));
    dome.frustumCulled = false;
    dome.renderOrder = 1000;
    scene.add(dome);
    sun.shadow.radius = 1.6;
    const back = new THREE.Color(), cloud = new THREE.Color();
    scene.fog = new THREE.Fog(0xc2dde5, 13, 288);
    let near = 13, far = 288;

    function apply(sky) {
        const light = daylightOf(sky), moon = 1 - Math.abs(sky.moon - 0.5) * 2;
        const dull = sky.rain ? 0.5 : sky.mist ? 0.35 : 0;
        const cool = smoothstep(sky.hour, 7, 10) * (1 - smoothstep(sky.hour, 14, 18));
        seaBreeze.value = lerp(1, cool, light);
        const dir = uniforms.sunward.value.lerpVectors(late.from, day.from, cool);
        sun.position.copy(sun.target.position).add(dir);
        dir.normalize();
        sun.color.lerpColors(late.key, day.key, cool).lerp(moonlight, 1 - light);
        sun.intensity = lerp(0.12 + 0.5 * moon, lerp(4.48, 3.37, cool) * (1 - dull), light);
        hemi.color.lerpColors(late.fill, day.fill, cool);
        hemi.groundColor.lerpColors(late.ground, day.ground, seaBreeze.value);
        hemi.intensity = lerp(0.4, lerp(1.48, 1.92, cool), light * (1 - dull * 0.5));

        cloud.copy(grey).multiplyScalar(0.25 + 0.75 * light);
        back.lerpColors(late.mist, day.mist, cool).lerp(night, 1 - light).lerp(cloud, dull);
        scene.background = back;
        scene.fog.color.copy(back);
        near = sky.mist ? 14 : 13;
        far = sky.mist ? 130 : sky.rain ? 230 : lerp(248, 288, cool);
        scene.fog.near = near;
        scene.fog.far = far;
        uniforms.horizon.value.lerpColors(late.horizon, day.horizon, cool).lerp(back, 1 - light * (1 - 2 * dull));
        uniforms.zenith.value.lerpColors(late.zenith, day.zenith, cool).lerp(night, 1 - light).lerp(cloud, 1.6 * dull);
        uniforms.light.value = light;
        uniforms.overcast.value = 2 * dull;
        return back;
    }
    function frame(distance) {
        // The Deep supplies its own darkness. When zooming out, keep the point of interest in sight.
        dome.visible = scene.background === back;
        const offset = Math.max(0, distance - 80);
        scene.fog.near = near + offset;
        scene.fog.far = far + offset;
    }
    return { apply, frame };
}
