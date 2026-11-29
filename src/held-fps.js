// Detailed weapons belong only to the local first-person overlay. Remote people and
// dropped items keep using heldMesh() from heldview.js and the lightweight held.glb.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createHeldDetailCache } from './held-detail-cache.js';

const glbs = import.meta.glob('./assets/held-fps.glb', { eager: true, query: '?url', import: 'default' });
const jsons = import.meta.glob('./assets/held-fps.json', { eager: true, import: 'default' });
const url = Object.values(glbs)[0], contract = Object.values(jsons)[0];
const LIT = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .62, metalness: .12 });
const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
const cache = createHeldDetailCache(async () => {
    if (!url) return [];
    const gltf = await new GLTFLoader().loadAsync(url);
    return gltf.scene.children;
}, (error) => console.warn('held FPS: keeping world models', error?.message ?? error));

export function firstPersonHeld(id, worldFallback) {
    if (!url || !contract?.items?.[id]) return worldFallback(id);
    const model = cache.get(id);
    if (!model) return worldFallback(id); // immediate hands while the detail pack loads
    const item = model.clone(true);
    item.position.set(0, 0, 0); item.quaternion.identity(); item.scale.setScalar(1);
    item.traverse((o) => {
        if (!o.isMesh) return;
        o.material = o.userData.heldRole === 'glow' || /\.glow$/.test(o.userData.name ?? '') ? GLOW : LIT;
        o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false;
    });
    const group = new THREE.Group(); group.add(item);
    group.userData.held = id; group.userData.detail = 'fps';
    // Shared geometries/materials: deliberately no userData.own flag.
    return group;
}

export const whenFPSHeld = (fn) => cache.subscribe(fn);
