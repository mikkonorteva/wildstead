// The meadow's fires and what they leave, drawn (meadow.js says where): the ground burnt black a square metre at a time,
// in a few shades of char and ash — and on each square that burns, tongues of flame, flat colour from deep orange at
// the root to pale at the tip, rising as it catches, sinking as it burns out, never still. Crisp: nothing soft.
//
//   const view = meadowView(scene, groundAt)
//   view.show({ burning, burnt })     what burns now and what is burnt (meadow.js fireNow) — when it changed
//   view.frame(now)                   each frame, while anything burns: the flames moving
import * as THREE from 'three';

const CHAR = [0x1d1915, 0x211d19, 0x25211c, 0x2a2520], ASH = 0x413b35;   // (close to each other: a burnt field, not a chequerboard)
const MOST = { char: 4000, flames: 1600 };
const hash = (x, z, s) => { let h = Math.imul(x | 0, 73856093) ^ Math.imul(z | 0, 19349663) ^ Math.imul(s | 0, 83492791); h = Math.imul(h ^ (h >>> 13), 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };

// Three tongues of flame crossed, a metre high (scaled): each a narrowing strip with a point, deep orange to pale.
function flameGeometry() {
    const pos = [], col = [], ROOT = [1, 0.32, 0.06], MID = [1, 0.58, 0.12], TIP = [1, 0.9, 0.5];
    for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI, dx = Math.cos(a), dz = Math.sin(a), w = 0.26, m = 0.17, lean = (i - 1) * 0.06;
        const r0 = [-dx * w, 0, -dz * w], r1 = [dx * w, 0, dz * w], m0 = [-dx * m + lean, 0.45, -dz * m], m1 = [dx * m + lean, 0.45, dz * m], tip = [lean * 2, 1, 0];
        for (const [p, c] of [[r0, ROOT], [r1, ROOT], [m1, MID], [r0, ROOT], [m1, MID], [m0, MID], [m0, MID], [m1, MID], [tip, TIP]]) { pos.push(...p); col.push(...c); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
}

export function meadowView(scene, groundAt) {
    const char = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.02, 1.02).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xffffff }), MOST.char);
    char.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MOST.char * 3), 3);
    const flames = new THREE.InstancedMesh(flameGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }), MOST.flames);
    for (const m of [char, flames]) { m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); }
    char.receiveShadow = true;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3(), c = new THREE.Color();
    let burning = [], shownKey = '';
    function show(fire) {
        const k = `${fire.burnt.size}|${fire.burning.length}|${fire.burning[0] ?? ''}`;
        burning = fire.burning;
        if (k === shownKey) return;
        shownKey = k;
        let n = 0;
        const lay = (x, z, charred) => {
            if (n >= MOST.char) return;
            const y = groundAt(x + 0.5, z + 0.5) + 0.025, r = hash(x, z, 3);
            m4.compose(at.set(x + 0.5, y, z + 0.5), q.setFromAxisAngle(UP, Math.floor(r * 4) * Math.PI / 2), size.set(1, 1, 1));
            char.setMatrixAt(n, m4);
            char.instanceColor.setXYZ(n, ...c.setHex(charred ? (r < 0.05 ? ASH : CHAR[Math.floor(hash(x, z, 5) * CHAR.length)]) : CHAR[0]).toArray());
            n++;
        };
        for (const key of fire.burnt) { const [x, z] = key.split(',').map(Number); lay(x, z, true); }
        for (const [x, z] of fire.burning) lay(x, z, false);
        char.count = n; char.instanceMatrix.needsUpdate = true; char.instanceColor.needsUpdate = true;
    }
    function frame(now) {
        const t = now / 1000;
        let n = 0;
        for (const [x, z, p] of burning) {
            if (n >= MOST.flames) break;
            const r = hash(x, z, 9), rise = Math.min(1, p * 5), fall = Math.min(1, (1 - p) * 2.2), flick = 0.82 + 0.12 * Math.sin(t * 9.1 + r * 40) + 0.06 * Math.sin(t * 15.7 + r * 17);
            const high = (0.55 + 0.7 * r) * rise * fall * flick;
            if (high < 0.03) continue;
            m4.compose(at.set(x + 0.2 + 0.6 * hash(x, z, 1), groundAt(x + 0.5, z + 0.5), z + 0.2 + 0.6 * hash(x, z, 2)), q.setFromAxisAngle(UP, r * 6.283 + t * 0.4), size.set(0.8 + 0.4 * r, high, 0.8 + 0.4 * r));
            flames.setMatrixAt(n++, m4);
        }
        flames.count = n; flames.instanceMatrix.needsUpdate = true;
        return n > 0;
    }
    return { show, frame };
}
