// FISHING ANYWHERE (Mikko 1.12.2026: "Kalastus. Ongen voisi heittää, ja eri kaloja saisi eri vuorokaudenaikoina ja eri
// vesistä"): a rod in hand, a cast to any water near enough — the pond, the river, a lake — and the float lies there,
// bobbing, until something takes it: it goes under, and there is a moment to strike. Struck in time, it is a throw of
// one's Fishing; the fish is of that water, and of that hour (sky.js: rain, the dark of the moon, a full one, the
// night). Too slow, the bait is gone.
// What waters there are, and what is in each, is said here; fishview draws the line and the float.
//
//   FISHING                     { reach, bite: [least, most] seconds, window, need }
//   waterAt(x, z)               → { kind: 'pond' | 'river' | 'lake', name, y } | null — the water there, if any
//   FISH_IN[kind]               → the fish of that kind of water
//   fishFor(kind, over, die, sky) → which fish, for a throw that did it by so much (the better ones for a better throw,
//                                  each only in its own sky)
//   biteIn(sky, rand)           → seconds before something takes it (sooner at dawn and dusk, and in the rain)
//   fishView(scene) → { cast(from, to, y), frame(seconds, from, state), clear() } — the line, the float, the ring a bite makes
import * as THREE from 'three';
import { COURSES, shoreFar, LEVEL } from './water.js';
import { POND } from './village.js';
import { ISLE } from './place.js';
import { freshFar, POND_AT } from './isle/isle.js';
import { THINGS } from './things.js';

export const FISHING = { reach: 16, bite: [3, 12], window: 1.4, need: 10 };
export const FISH_IN = {
    pond: ['fish', 'roach', 'tench', 'eel', 'moonbream'],
    river: ['roach', 'fish', 'pike', 'tench', 'lanterneye'],
    lake: ['fish', 'pike', 'tench', 'eel', 'moonbream', 'lanterneye'],
};

export function waterAt(x, z) {
    if (Math.hypot((x - POND.at[0]) / POND.rx, (z - POND.at[1]) / POND.rz) < 0.92) return { kind: 'pond', name: 'the pond', y: 0.015 };
    if (shoreFar(x, z) > -0.4) return null;
    if (ISLE) return freshFar(x, z) > 1 ? { kind: 'lake', name: 'the sea', y: LEVEL } : Math.hypot(x - POND_AT[0], z - POND_AT[1]) < 15 ? { kind: 'pond', name: 'the pond', y: LEVEL } : { kind: 'river', name: 'the stream', y: LEVEL };
    let best = null;
    for (const c of COURSES) for (const p of c.line) { const d = Math.hypot(x - p.x, z - p.z) - p.hw; if (!best || d < best.d) best = { d, c }; }
    return best ? { kind: best.c.kind, name: best.c.name, y: LEVEL } : null;
}

export function fishFor(kind, over, die, sky) {
    const list = FISH_IN[kind] ?? FISH_IN.pond, tier = over >= 8 ? 3 : over >= 4 ? 2 : 1, there = (id) => !THINGS[id]?.when || !!sky[THINGS[id].when];
    for (let t = tier; t >= 1; t--) { const of = list.filter(id => THINGS[id]?.tier === t && there(id)); if (of.length) return of[die % of.length]; }
    return list.find(there) ?? 'fish';
}

export function biteIn(sky, rand = Math.random) {
    const [a, b] = FISHING.bite, h = sky.hour, dusk = (h >= 5 && h < 8) || (h >= 17 && h < 21);
    return (a + rand() * (b - a)) * (dusk ? 0.6 : 1) * (sky.rain ? 0.8 : 1);
}

export function fishView(scene) {
    const lineGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(17 * 3), 3));
    const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0xeeeeee, transparent: true, opacity: 0.7 }));
    line.frustumCulled = false;
    const float = new THREE.Group();
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xe83a2a }));
    const under = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xf2efe6 }));
    const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 5), new THREE.MeshLambertMaterial({ color: 0xe83a2a }));
    quill.position.y = 0.09; float.add(top, under, quill);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    const group = new THREE.Group(); group.add(line, float, ring); group.visible = false; scene.add(group);
    let to = null, y = 0, flying = 0, t = 0, ringT = 9;
    function cast(from, at, waterY) { to = [...at]; y = waterY; flying = 0.001; t = 0; ringT = 9; group.visible = true; }
    function clear() { group.visible = false; to = null; }
    // state: 'wait' | 'bite' | 'gone'
    function frame(seconds, from, state) {
        if (!to) return;
        t += seconds;
        let p;
        if (flying > 0) {   // out over the water, along an arc
            flying = Math.min(1, flying + seconds / 0.6);
            const k = flying, h = Math.sin(k * Math.PI) * 2.2;
            p = [from[0] + (to[0] - from[0]) * k, from[1] + (y - from[1]) * k + h, from[2] + (to[1] - from[2]) * k];
            if (flying >= 1) { flying = 0; ringT = 0; }
        } else {
            const dip = state === 'bite' ? -0.09 - Math.abs(Math.sin(t * 16)) * 0.05 : Math.sin(t * 2.1) * 0.015;
            p = [to[0], y + 0.02 + dip, to[1]];
            if (state === 'bite' && ringT > 0.5) ringT = 0;
        }
        float.position.set(p[0], p[1], p[2]);
        ringT += seconds;
        ring.position.set(to[0], y + 0.01, to[1]); ring.scale.setScalar(0.1 + ringT * 0.9); ring.material.opacity = Math.max(0, 0.6 - ringT * 0.6);
        // the line: from the rod's tip, sagging to the float
        const a = lineGeo.attributes.position;
        for (let i = 0; i <= 16; i++) { const k = i / 16, sag = Math.sin(k * Math.PI) * (flying > 0 ? 0 : 0.35); a.setXYZ(i, from[0] + (p[0] - from[0]) * k, from[1] + (p[1] - from[1]) * k - sag, from[2] + (p[2] - from[2]) * k); }
        a.needsUpdate = true;
    }
    return { cast, frame, clear, flying: () => flying > 0 };
}
