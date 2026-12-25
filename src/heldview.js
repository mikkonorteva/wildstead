// What is in a hand, drawn (held.js says what, and how it sits): the model of it — from src/assets/held.glb when the
// file is there and has it, else the stand-in of boxes — and the hand before one's own eyes, Minecraft-fashion: the
// thing at the lower right of the view, drawn over the world (it never goes into a wall), swung when one works with
// it, kicking when it is shot, swaying as one walks.
//
//   heldMesh(id)                    → a THREE.Group in item space (held.js), or null: nothing to show for that
//   heldJson()                      → held.json when it has come, else null
//   whenHeld(fn)                    fn() when held.glb has come (never, when there is none): what is shown may be made again
//   handView()                      → { show(id), swing(hit), kick(), sights(on), fire(), update(seconds, { moving, camera, lights, dim }), render(renderer), size(aspect) }
//                                     sights: a gun brought up to the eye, looked along (the right button held); fire: its kick and its flash
//                                     swing(hit): raised, and brought down so that it lands `hit` seconds from now (as the figure's blow does)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { standInOf, firstOf, isGun } from './held.js';
import { bevelBox } from './bevel.js';
import { firstPersonHeld, whenFPSHeld } from './held-fps.js';

const LIT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });

// The model file, when the project has one (a glob: no file, no error — the stand-ins, then).
const glbs = import.meta.glob('./assets/held.glb', { eager: true, query: '?url', import: 'default' });
const jsons = import.meta.glob('./assets/held.json', { eager: true, import: 'default' });
const url = Object.values(glbs)[0] ?? null, json = Object.values(jsons)[0] ?? null;
const models = new Map(), waiting = [];
if (url) new GLTFLoader().load(url, (gltf) => {
    for (const node of gltf.scene.children) if (node.name) models.set(node.name, node);
    for (const fn of waiting.splice(0)) { try { fn(); } catch (err) { console.error(err); } }
}, undefined, (err) => console.warn('held: no models, then —', err?.message ?? err));
export const heldJson = () => (models.size ? json : null);
export function whenHeld(fn) { if (models.size) fn(); else if (url) waiting.push(fn); }

// Boxes of flat colour as one mesh (and what glows of them as another).
function boxes(list) {
    const pos = [], col = [], nor = [], c = new THREE.Color();
    for (const [x, y, z, w, h, d, hex] of list) {
        const g = bevelBox(w, h, d, Math.min(0.012, Math.min(w, h, d) * 0.2)), p = g.attributes.position, n = g.attributes.normal;   // (bevelled, and shared: not disposed)
        c.setHex(hex);
        for (let i = 0; i < p.count; i++) { pos.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); }
        // (the shape is bevel.js's to keep)
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
}
export function heldMesh(id) {
    const model = models.get(id);
    if (model) {
        // (GLTFLoader takes the dots out of names — torch.glow is torchglow: what glows is known by its userData)
        const item = model.clone(true);
        item.position.set(0, 0, 0); item.quaternion.identity(); item.scale.setScalar(1);
        item.traverse((o) => { if (o.isMesh) { o.material = o.userData.heldRole === 'glow' || /\.glow$/.test(o.userData.name ?? '') ? GLOW : LIT; o.castShadow = o.material === LIT; o.frustumCulled = false; } });
        const group = new THREE.Group(); group.add(item); group.userData.held = id;
        return group;
    }
    const list = standInOf(id);
    if (!list) return null;
    const group = new THREE.Group(), lit = list.filter(b => !b[7]), glow = list.filter(b => b[7]);
    if (lit.length) { const m = new THREE.Mesh(boxes(lit), LIT); m.castShadow = true; m.frustumCulled = false; group.add(m); }
    if (glow.length) { const m = new THREE.Mesh(boxes(glow), GLOW); m.frustumCulled = false; group.add(m); }
    group.userData.held = id; group.userData.own = true;   // (its shapes are its own: disposed with it)
    return group;
}
export function dropHeld(group) { if (group?.userData.own) group.traverse(o => o.geometry?.dispose()); }

const RAD = Math.PI / 180;
export function handView() {
    const scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(58, 1, 0.02, 10);
    const hemi = new THREE.HemisphereLight(0xdcecff, 0x8a8f78, 1.6), sun = new THREE.DirectionalLight(0xfff1dc, 3.2);
    scene.add(hemi, sun, sun.target);
    const arm = new THREE.Group(), wrist = new THREE.Group();   // arm: where the fist is; wrist: how the thing is turned in it
    arm.add(wrist); scene.add(arm);
    let id = null, item = null, pose = null, swingT = 9, swingHit = 0.17, kicked = 1, walked = 0, raised = 0, sighted = 0, wantSights = false, flashed = 9, flashFrames = 9, sightAt = [0, -0.07, -0.34];
    // The flash at the muzzle: a flat star of the colour of burning powder, for a moment — crisp, not a glow.
    const flash = new THREE.Group(), FLASH = new THREE.MeshBasicMaterial({ color: 0xffd37a, side: THREE.DoubleSide, toneMapped: false }), CORE = new THREE.MeshBasicMaterial({ color: 0xfff6e0, side: THREE.DoubleSide, toneMapped: false });
    for (const [w, l, turn, stuff] of [[0.05, 0.22, 0, FLASH], [0.05, 0.22, Math.PI / 2, FLASH], [0.045, 0.16, Math.PI / 4, FLASH], [0.045, 0.16, -Math.PI / 4, FLASH], [0.03, 0.07, 0, CORE], [0.03, 0.07, Math.PI / 2, CORE]]) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), stuff); m.rotation.z = turn; m.renderOrder = 2; flash.add(m);
    }
    flash.visible = false; flash.scale.setScalar(0.7);
    const LIFT = 22, BLOW = 46, DOWN = 0.13, BACK = 0.24;   // degrees raised, degrees brought down past where it is held; seconds the stroke down takes, and the coming back
    // How far the swing is at t seconds: −1 raised all the way, 1 down at the blow, 0 at rest.
    const swingAt = (t) => {
        const up = Math.max(0, swingHit - DOWN), ease = (x) => x * x * (3 - 2 * x);
        if (t < up) return -ease(t / up);
        if (t < swingHit) return -1 + 2 * ((t - up) / Math.min(DOWN, swingHit)) ** 2;
        if (t < swingHit + BACK) return 1 - ease((t - swingHit) / BACK);
        return 0;
    };
    const way = new THREE.Vector3(), q = new THREE.Quaternion();
    const show = (next) => {
        if (next === id) return;
        if (item) { item.remove(flash); wrist.remove(item); dropHeld(item); item = null; }   // (the flash is kept: it is the view's, not the item's)
        id = next; pose = null; raised = 0;
        if (!id) return;
        item = firstPersonHeld(id, heldMesh);
        if (!item) return;
        // where its sights are (the top of it, over the grip) and its muzzle (its own empty, or the front of it) — in item space, before it is put anywhere
        item.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(item);
        item.rotation.y = Math.PI;   // item space points along +z; the eye looks along −z
        wrist.add(item);
        pose = firstOf(id);
        const muzzle = new THREE.Vector3(0, box.max.y * 0.6, box.max.z);
        item.traverse((o) => { if (/\.muzzle$/.test(o.userData.name ?? '')) muzzle.copy(o.position); });
        sightAt = [0, -Math.max(0.03, box.max.y) - 0.006, -0.42];   // (the top of it just under the middle of the view: the sights on what is aimed at, not over it)
        flash.position.copy(muzzle).add(new THREE.Vector3(0, 0, 0.05));
        item.add(flash);
    };
    const refreshModel = () => { const was = id; id = null; show(was); };
    whenHeld(refreshModel);
    whenFPSHeld(refreshModel);
    return {
        show,
        now: () => id,
        swing(hit = 0.17) { swingT = 0; swingHit = Math.max(0.05, hit); },
        kick() { kicked = 0; },
        sights(on) { wantSights = !!on; },
        sighted: () => sighted,
        fire() { kicked = 0; flashed = 0; flashFrames = 0; flash.visible = !!item; flash.rotation.z = Math.random() * Math.PI; },
        flashing: () => ({ on: flash.visible, parent: flash.parent?.userData.held ?? null, at: flash.position.toArray().map(v => +v.toFixed(3)), world: flash.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(3)), sightAt }),
        // lights: what the world is lit by ({ hemi, sun }); dim: 0..1 of it that reaches one (under the ground: little)
        update(seconds, { moving = 0, camera = null, lights = null, dim = 1 } = {}) {
            if (!item || !pose) return false;
            const gunNow = isGun(id), toward = wantSights && gunNow ? 1 : 0;
            const busy = swingT < swingHit + BACK || kicked < 1 || raised < 1 || moving > 0 || sighted !== toward || flashed < 0.06;
            sighted = toward > sighted ? Math.min(1, sighted + seconds / 0.14) : Math.max(0, sighted - seconds / 0.18);
            flashed += seconds; flashFrames++; flash.visible = flashed < 0.05 || flashFrames <= 2;   // (two frames at least, however slow they come)
            swingT += seconds; kicked = Math.min(1, kicked + seconds / 0.26); raised = Math.min(1, raised + seconds / 0.22);
            walked += seconds * moving * 2.2;
            if (lights && camera) {
                hemi.color.copy(lights.hemi.color); hemi.groundColor.copy(lights.hemi.groundColor); hemi.intensity = lights.hemi.intensity * Math.max(0.35, dim);
                sun.color.copy(lights.sun.color); sun.intensity = lights.sun.intensity * dim;
                way.copy(lights.sun.position).sub(lights.sun.target.position).normalize().applyQuaternion(q.copy(camera.quaternion).invert());
                sun.position.copy(way); sun.target.position.set(0, 0, 0);
            }
            const gun = isGun(id), arc = gun ? 0 : swingAt(swingT), swing = Math.max(0, arc), lift = Math.max(0, -arc), kick = (1 - kicked) * (1 - kicked);
            const s = sighted * sighted * (3 - 2 * sighted), loose = 1 - s * 0.8, at = pose.at.map((v, i) => v + (sightAt[i] - v) * s);
            const bobX = Math.sin(walked) * 0.012 * Math.min(1, moving) * loose, bobY = -Math.abs(Math.cos(walked)) * 0.014 * Math.min(1, moving) * loose;
            arm.position.set(at[0] + bobX - swing * 0.1, at[1] + bobY - (1 - raised) * 0.3 - swing * 0.04 + lift * 0.05, at[2] - swing * 0.06 + lift * 0.04 + kick * (0.09 - s * 0.04));
            wrist.rotation.set((pose.pitch * (1 - s) - swing * BLOW + lift * LIFT + kick * (9 - s * 5)) * RAD, (pose.yaw * (1 - s) + swing * 14) * RAD, pose.roll * (1 - s) * RAD, 'YXZ');
            return busy;
        },
        size(aspect) { eye.aspect = aspect; eye.updateProjectionMatrix(); },
        // Over the world that has just been drawn: its depth forgotten, so the hand is never inside a wall.
        render(renderer) {
            if (!item) return;
            const auto = renderer.autoClear, shadows = renderer.shadowMap.autoUpdate;
            renderer.autoClear = false; renderer.shadowMap.autoUpdate = false;
            renderer.clearDepth();
            renderer.render(scene, eye);
            renderer.autoClear = auto; renderer.shadowMap.autoUpdate = shadows;
        },
    };
}
