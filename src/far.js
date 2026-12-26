// What is over the village and far beyond it: the light of the hour, the moon and the weather (sky.js) — and the
// things nobody walks to: Orrery on the horizon behind the Lantern's hill, dark but for one window that is never
// where it was; the column of light over the crater when the moon is full; the Lantern's lamp, which answers it.
//
//   const far = skyView({ scene, hemi, sun, crater, lantern, lamp })     lamp: the Lantern's lamp (wild.js), lit from here
//   far.apply(sky)                 the light, the colours and the weather set for a sky (now and then: it changes slowly)
//   far.lean(stand)                where the village stands on the Lantern ('light' | 'ask' | 'dark' | null): seen from the next apply on
//   far.tick(seconds, now, at)     what moves: the rain round a place (at: [x, y, z]), the lamp's one blink
import * as THREE from 'three';
import { daylightOf } from './sky.js';
import { ISLE } from './place.js';

const DAY = new THREE.Color(0xcfe3ee), NIGHT = new THREE.Color(0x0b1322), GREY = new THREE.Color(0x8f9aa3), SUNLIGHT = new THREE.Color(0xfff1dc), MOONLIGHT = new THREE.Color(0x9db4ff);
const hash = (n) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const RAIN = { drops: 700, wide: 70, high: 34, fall: 26 };

export function skyView({ scene, hemi, sun, crater, lantern, lamp = null }) {
    const group = new THREE.Group(), back = new THREE.Color();
    scene.add(group);
    scene.fog = new THREE.Fog(0xcfe3ee, 400, 5000);
    // Orrery: towers a kilometre off, beyond the Lantern as one looks from the village.
    const far = Math.hypot(lantern.at[0], lantern.at[1]) || 1, d = [lantern.at[0] / far, lantern.at[1] / far], towers = [];
    const city = new THREE.MeshBasicMaterial({ color: 0x9fb2c2 });
    for (let i = 0; i < (ISLE ? 0 : 64); i++) {   // (from the island one sees the sea, and nothing on it — yet)
        const along = 950 + hash(i * 3 + 1) * 420, across = (hash(i * 3 + 2) - 0.5) * 1500, wide = 34 + hash(i * 3 + 3) * 60, high = (70 + hash(i * 7 + 5) ** 2 * 300) * (1 - Math.abs(across) / 1500);
        const tower = new THREE.Mesh(new THREE.BoxGeometry(wide, high, wide * (0.7 + hash(i * 11) * 0.6)), city);
        tower.position.set(d[0] * along - d[1] * across, high / 2 - 4, d[1] * along + d[0] * across);
        tower.rotation.y = Math.atan2(d[0], d[1]) + (hash(i * 13) - 0.5) * 0.5;
        group.add(tower);
        towers.push({ at: tower.position, high, wide });
    }
    // …and its one lit window: in another tower every night.
    // (Where the village stands on the Lantern — quests.js — shows here: most for asking it, and more windows answer;
    // most for leaving it dark, and none does; most for lighting it, and the lamp on the hill glows all night.)
    const windowLook = new THREE.MeshBasicMaterial({ color: 0xffd98a, fog: false, side: THREE.DoubleSide }), windows = [];
    for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(7, 9), windowLook); group.add(w); windows.push(w); }
    let leans = null;
    // Over the crater, under a full moon: a column of light, straight up.
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.75, 600, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xb48bff, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    beam.position.set(crater.at[0], 300, crater.at[1]);
    group.add(beam);
    // The rain: short strokes falling round whoever is looked at.
    const drops = new Float32Array(RAIN.drops * 6);
    for (let i = 0; i < RAIN.drops; i++) { const x = (hash(i * 2) - 0.5) * RAIN.wide, y = hash(i * 2 + 1) * RAIN.high, z = (hash(i * 5 + 9) - 0.5) * RAIN.wide; drops.set([x, y, z, x + 0.06, y - 0.7, z], i * 6); }
    const rainShape = new THREE.BufferGeometry();
    rainShape.setAttribute('position', new THREE.BufferAttribute(drops, 3));
    const rain = new THREE.LineSegments(rainShape, new THREE.LineBasicMaterial({ color: 0xbfd3e4, transparent: true, opacity: 0.5, fog: false }));
    rain.frustumCulled = false; rain.visible = false;
    scene.add(rain);

    let now = { full: false, night: false };
    return {
        apply(sky) {
            const light = daylightOf(sky), dull = sky.rain ? 0.5 : sky.mist ? 0.35 : 0, moon = 1 - Math.abs(sky.moon - 0.5) * 2;   // moon: 0 new … 1 full
            now = sky;
            back.copy(NIGHT).lerp(DAY, light).lerp(GREY.clone().multiplyScalar(0.25 + 0.75 * light), dull);
            scene.background = back;
            scene.fog.color.copy(back);
            [scene.fog.near, scene.fog.far] = sky.mist ? [14, 130] : sky.rain ? [50, 320] : [130, 460];   // (on a clear day too the far country is lost in the air: one sees what is near, and goes to see the rest)
            hemi.intensity = 0.4 + 1.2 * light * (1 - dull * 0.5);
            sun.intensity = 3.2 * light * (1 - dull) + (1 - light) * (0.12 + 0.5 * moon);   // by night the moon lights it, as much as there is of her
            sun.color.copy(MOONLIGHT).lerp(SUNLIGHT, light);
            city.color.copy(back).multiplyScalar(light > 0.5 ? 0.86 : 0.55);   // by day a little darker than the sky, by night a little blacker
            const day = Math.floor((Date.now() / 3600000 + 2 - 12) / 24), t = towers[Math.floor(hash(day) * towers.length)] ?? null;   // (the night is one night from noon to noon)
            const lit = leans === 'dark' ? 0 : leans === 'ask' ? windows.length : 1;
            windows.forEach((w, i) => {
                if (!t) { w.visible = false; return; }
                const tw = i ? towers[Math.floor(hash(day * 7 + i * 31) * towers.length)] : t;
                w.visible = i < lit && light < 0.35 && !sky.mist;
                w.position.set(tw.at.x - d[0] * (tw.wide * 0.75), tw.high * (0.35 + hash(day + 7 + i * 13) * 0.5), tw.at.z - d[1] * (tw.wide * 0.75));
                w.lookAt(0, w.position.y, 0);
            });
            beam.visible = !ISLE && sky.full && sky.night;
            rain.visible = sky.rain;
        },
        lean(stand) { leans = stand; },   // 'light' | 'ask' | 'dark' | null
        tick(seconds, clock, at) {
            if (lamp) lamp.material.emissiveIntensity = now.full && now.night && clock % 45000 < 600 ? 7 : leans === 'light' && now.night ? 1.1 + 0.25 * Math.sin(clock / 1700) : 0;   // once in a while, for less than a second
            if (!rain.visible) return;
            rain.position.set(at[0], at[1] - 4, at[2]);
            for (let i = 0; i < RAIN.drops; i++) { let y = drops[i * 6 + 1] - RAIN.fall * seconds; if (y < 0) y += RAIN.high; drops[i * 6 + 1] = y; drops[i * 6 + 4] = y - 0.7; }
            rainShape.attributes.position.needsUpdate = true;
        },
    };
}
