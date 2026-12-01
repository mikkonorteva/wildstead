// SIGN ON THE GROUND (Mikko 1.12.2026: "Jäljitys. Eläimet jättäisivät jälkiä ja jätöksiä … Haavoittunut eläin pakenisi
// ja jättäisi verijäljen"): what the animals of the country leave behind them as they go (fauna.js notes it down) — the
// prints of their feet, hoof or paw, left and right, as big as they are; their droppings where they grazed or lay; and
// the blood of one that was hit and got away. Drawn near one only, fading as it ages — further off, and plainer, for one
// who has read the tracks lately (sheet.js FX.tracks). Where the sign goes, the animal went: follow it.
//
//   const sign = trackView({ scene, groundAt })
//   sign.frame(now, centre: [x, z], marks, { keen })   marks: fauna.js beasts.marks() — [{ x, z, yaw, kind, id, t, what }]
//   sign.near(at, far) → the freshest trail of each animal near a place: [{ id, kind, what, at: [x, y, z], t, newest: [x, z] }]
import * as THREE from 'three';

export const SIGN = { reach: 40, keen: 85, every: 0.4, most: 700, lasts: { print: 12 * 60, blood: 25 * 60, scat: 40 * 60 } };
const HOOVES = new Set(['roe', 'sika', 'moose', 'boar']);
const SIZE = { hare: 0.08, squirrel: 0.05, fox: 0.08, tanuki: 0.08, badger: 0.1, hedgehog: 0.05, roe: 0.09, sika: 0.11, moose: 0.17, bear: 0.24, wolf: 0.12, boar: 0.11 };

function textureOf(draw) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; draw(g);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    return map;
}
const ellipse = (g, x, y, rx, ry, r = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, Math.PI * 2); g.fill(); };
const LOOKS = {
    hoof: textureOf(g => { ellipse(g, 24, 34, 9, 22, 0.12); ellipse(g, 40, 34, 9, 22, -0.12); }),   // two halves, cloven
    paw: textureOf(g => { ellipse(g, 32, 42, 13, 11); for (const [x, y] of [[17, 24], [27, 15], [37, 15], [47, 24]]) ellipse(g, x, y, 5.5, 7); }),   // a pad, four toes
    blood: textureOf(g => { for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? 6 + (i * 7) % 15 : 0; ellipse(g, 32 + Math.cos(a) * d, 32 + Math.sin(a) * d, i ? 3 + (i % 3) * 2 : 11, i ? 3 + (i % 2) * 2 : 9); } }),
    scat: textureOf(g => { for (const [x, y, r] of [[26, 30, 7], [36, 26, 6], [38, 37, 7], [28, 41, 6], [44, 31, 5]]) ellipse(g, x, y, r, r * 0.85); }),
};
const COLORS = { hoof: 0x2a1d12, paw: 0x2a1d12, blood: 0x8a0d10, scat: 0x23180e };

export function trackView({ scene, groundAt }) {
    const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const sets = {};
    for (const k of Object.keys(LOOKS)) {
        const mat = new THREE.MeshBasicMaterial({ map: LOOKS[k], color: COLORS[k], transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
        const m = new THREE.InstancedMesh(flat, mat, SIGN.most);
        m.count = 0; m.frustumCulled = false; m.renderOrder = 2;
        scene.add(m); sets[k] = m;
    }
    let last = 0;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
    function frame(now, centre, marks, { keen = false } = {}) {
        if (now - last < SIGN.every * 1000) return;
        last = now;
        const reach = keen ? SIGN.keen : SIGN.reach, n = { hoof: 0, paw: 0, blood: 0, scat: 0 };
        for (const k of Object.keys(sets)) sets[k].material.opacity = keen ? 0.85 : 0.6;
        for (let i = marks.length - 1; i >= 0; i--) {   // (the newest first: if there are too many, the oldest go)
            const mk = marks[i], age = (now - mk.t) / 1000, lasts = SIGN.lasts[mk.what];
            if (age > lasts) continue;
            if (Math.abs(mk.x - centre[0]) > reach || Math.abs(mk.z - centre[1]) > reach) continue;
            const look = mk.what === 'print' ? (HOOVES.has(mk.kind) ? 'hoof' : 'paw') : mk.what;
            if (n[look] >= SIGN.most) continue;
            const size = (SIZE[mk.kind] ?? 0.1) * (mk.what === 'print' ? 1 : mk.what === 'blood' ? 2.6 : 1.6) * (1 - 0.45 * age / lasts);
            p.set(mk.x, groundAt(mk.x, mk.z) + 0.03, mk.z); q.setFromAxisAngle(up, mk.yaw); s.set(size * 2, 1, size * 2 * (look === 'hoof' ? 1.1 : 1));
            m4.compose(p, q, s); sets[look].setMatrixAt(n[look]++, m4);
        }
        for (const k of Object.keys(sets)) { sets[k].count = n[k]; sets[k].instanceMatrix.needsUpdate = true; }
    }
    // The trails near a place, one an animal (blood its own, apart from its prints): where its sign begins nearest, and where it is newest.
    function near(marks, at, far, now = performance.now()) {
        const by = new Map();
        for (const mk of marks) {
            if ((now - mk.t) / 1000 > SIGN.lasts[mk.what] || mk.what === 'scat') continue;
            const key = mk.id + '|' + mk.what, d = Math.hypot(mk.x - at[0], mk.z - at[1]);
            const o = by.get(key) ?? { id: mk.id, kind: mk.kind, what: mk.what, d: Infinity, at: null, t: 0, newest: null };
            if (d < far && d < o.d) { o.d = d; o.at = [mk.x, groundAt(mk.x, mk.z), mk.z]; }
            if (mk.t > o.t) { o.t = mk.t; o.newest = [mk.x, mk.z]; }
            by.set(key, o);
        }
        return [...by.values()].filter(o => o.at);
    }
    return { frame, near };
}
