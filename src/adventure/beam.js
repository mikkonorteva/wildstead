// The light of somebody on the watch: a round of it on the ground, and the air lit between that and what throws it.
//   const b = beam(group, from, r) · b.show(on, at)   at: the middle of the round, in the world
import * as THREE from 'three';

const N = 28;
export function beam(group, from, r) {
    const flat = new THREE.BufferGeometry(), p = [0, 0, 0], c = [1, 0.95, 0.76], idx = [];
    for (const [q, k] of [[0.82, 0.8], [1.06, 0]]) for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; p.push(Math.cos(a) * r * q, 0, Math.sin(a) * r * q); c.push(k, k * 0.95, k * 0.76); }
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; idx.push(0, 1 + j, 1 + i, 1 + i, 1 + j, 1 + N + j, 1 + i, 1 + N + j, 1 + N + i); }
    flat.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); flat.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); flat.setIndex(idx);
    const stuff = (opacity, side = THREE.FrontSide) => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, side, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const disc = new THREE.Mesh(flat, stuff(0.42)); disc.material.side = THREE.DoubleSide; disc.renderOrder = 3;
    const air = new THREE.BufferGeometry(), at = new Float32Array((N + 1) * 3), tint = new Float32Array((N + 1) * 3), tris = [];
    for (let i = 0; i <= N; i++) { const k = i ? 0.12 : 1; tint.set([k, k * 0.95, k * 0.76], i * 3); if (i) tris.push(0, i, i % N + 1); }
    air.setAttribute('position', new THREE.BufferAttribute(at, 3)); air.setAttribute('color', new THREE.BufferAttribute(tint, 3)); air.setIndex(tris);
    const cone = new THREE.Mesh(air, stuff(0.2, THREE.DoubleSide)); cone.frustumCulled = false; cone.renderOrder = 4; group.add(disc, cone);
    return { show(on, to) { disc.visible = cone.visible = on; if (!on) return; disc.position.set(...to); at.set(from, 0); for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; at.set([to[0] + Math.cos(a) * r * 0.95, to[1], to[2] + Math.sin(a) * r * 0.95], (i + 1) * 3); } air.attributes.position.needsUpdate = true; } };
}
