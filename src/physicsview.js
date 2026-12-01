// The loose things of physics.js, as they are seen: a ball of white and dark panels, a barrel of staves with two iron
// bands, a boulder of grey faces — each a group, put where its body is and turned as it has rolled. Flat colours,
// crisp edges.
//
//   const view = physicsView(scene)
//   view.sync(bodies)        each frame: one drawing for each body, where it is
import * as THREE from 'three';
import { KINDS } from './physics.js';

const lit = (o = {}) => new THREE.MeshLambertMaterial({ flatShading: true, ...o });
function painted(geo, colourOf) {   // each face its own colour
    const g = geo.toNonIndexed(), p = g.attributes.position, col = [], c = new THREE.Color();
    for (let f = 0; f < p.count / 3; f++) { c.setHex(colourOf(f, [p.getX(f * 3), p.getY(f * 3), p.getZ(f * 3)])); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.dispose();
    return g;
}
const SHAPES = {
    ball: () => new THREE.Mesh(painted(new THREE.IcosahedronGeometry(KINDS.ball.r, 1), (f) => ((f * 7) % 5 === 0 ? 0x262a30 : 0xeef0f2)), lit({ vertexColors: true })),
    boulder: () => new THREE.Mesh(painted(new THREE.DodecahedronGeometry(KINDS.boulder.r * 1.08, 0).scale(1, 0.86, 1), (f) => [0x8b8d8f, 0x7d7f82, 0x96989a, 0x727477][f % 4]), lit({ vertexColors: true })),
    barrel: () => {
        const g = new THREE.Group(), r = KINDS.barrel.r, h = r * 2.3;
        const body = new THREE.Mesh(painted(new THREE.CylinderGeometry(r * 0.92, r * 0.92, h, 12), (f) => [0x8a6238, 0x7a552f, 0x93693d][f % 3]), lit({ vertexColors: true }));
        g.add(body);
        for (const y of [-h * 0.3, h * 0.3]) { const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 0.95, 0.07, 12), lit({ color: 0x3a3e45 })); band.position.y = y; g.add(band); }
        g.position.y = h / 2 - r;   // (its body is a sphere of r: the barrel stands on the ground under it)
        const outer = new THREE.Group(); outer.add(g); return outer;
    },
};

export function physicsView(scene) {
    const group = new THREE.Group(), drawn = new Map();
    scene.add(group);
    const q = new THREE.Quaternion();
    function sync(bodies) {
        for (const b of bodies) {
            let m = drawn.get(b.id);
            if (!m) { m = SHAPES[b.kind](); m.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); group.add(m); drawn.set(b.id, m); }
            m.position.set(b.at[0], b.at[1], b.at[2]);
            if (KINDS[b.kind].rolls) m.quaternion.fromArray(b.turn); else m.quaternion.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, b.yaw ?? 0);
        }
        for (const [id, m] of drawn) if (!bodies.some(b => b.id === id)) { group.remove(m); m.traverse(o => o.geometry?.dispose()); drawn.delete(id); }
    }
    return { group, sync, q };
}
