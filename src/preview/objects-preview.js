// The things of the village side by side, under the village's own light: the pieces people put down (placed.js), the
// benches along the lane (benches.js) and the places out in the wild (wild.js) — to be looked at while they are drawn.
//   ?set=placed | wild | all     which of them, in a row (all: the two rows)
//   ?only=crate                  one of them alone (a piece's id, 'bench', or a kind of place: 'relay', 'stones'…)
//   &view=iso | close | eye | top   from above as the village is seen, near, at the height of one's eyes, or straight down
//   &night  by moonlight · &ghost  the pieces as they are while being put down · &turn=degrees  the view turned about it
import * as THREE from 'three';
import { pieceOf, paintGhost } from '../placed.js';
import { buildWild } from '../wild.js';
import { buildBenches } from '../benches.js';
import { grassy, loadGrass } from '../grass.js';
import { loadFinishes } from '../stuff.js';

const ask = new URLSearchParams(location.search);
const only = ask.get('only'), set = ask.get('set') ?? 'all', view = ask.get('view') ?? (only ? 'close' : 'iso'), night = ask.has('night'), turn = Number(ask.get('turn') ?? 0) * Math.PI / 180;
const canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(night ? 0x0b1322 : 0xcfe3ee);
scene.fog = new THREE.Fog(scene.background.getHex(), 400, 5000);

// The village's light (main.js, far.js): the sky and the sun — or by night the moon, as full as she is.
const hemi = new THREE.HemisphereLight(0xdcecff, 0x8a8f78, night ? 0.4 : 1.6);
scene.add(hemi);
const sun = new THREE.DirectionalLight(night ? 0x9db4ff : 0xfff1dc, night ? 0.62 : 3.2);
sun.position.set(-120, 180, 90);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -140, right: 140, top: 140, bottom: -140, near: 1, far: 600 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
scene.add(sun, sun.target);

// The grass, as the plain round the village is.
const flat = new THREE.PlaneGeometry(2000, 2000).rotateX(-Math.PI / 2);
flat.setAttribute('grass', new THREE.Float32BufferAttribute(new Float32Array(flat.attributes.position.count).fill(1), 1));
const grass = new THREE.Mesh(flat, grassy(new THREE.MeshLambertMaterial({ color: 0x8fae6b })));
grass.receiveShadow = true;
scene.add(grass);

// What there is to see: [name, group, high (where a place's name plate hangs, less 0.5)].
const PIECES = ['fencing', 'crate', 'benchkit', 'lamppost', 'planter', 'firering'];
const things = [];
const ghost = ask.has('ghost') ? 'ok' : null;
for (const id of PIECES) things.push({ name: id, row: 0, group: pieceOf(id, ghost) });
{
    const benches = buildBenches([{ id: 1, outline: [[0, 0], [10, 0], [10, 10], [0, 10]] }]);
    const g = new THREE.Group(), at = benches.seats[0].at;
    for (const c of [...benches.group.children]) { g.add(c); }
    g.children.forEach(c => { c.position.x -= at[0]; c.position.z -= at[1]; });
    g.userData.seats = benches.seats;
    things.push({ name: 'bench', row: 0, group: g });
}
const wild = buildWild(), groups = wild.group.children.filter(c => c.isGroup), had = new Set();
wild.spots.forEach((s, i) => {
    if (had.has(s.kind)) return;
    had.add(s.kind);
    const g = groups[i];
    g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
    things.push({ name: s.kind, row: 1, group: g, high: s.high });
});
if (wild.lamp && ask.has('lit')) wild.lamp.material.emissiveIntensity = Number(ask.get('lit')) || 7;
const shown = things.filter(t => only ? t.name === only : set === 'all' || (set === 'placed' ? t.row === 0 : t.row === 1));
if (ghost) for (const t of shown) if (PIECES.includes(t.name)) paintGhost(t.group, ghost);

// In a row (two rows: the pieces before, the wild behind), each as wide as it is and a little room between.
// (What is only light laid on the ground is not counted in how wide a thing is.)
const box = new THREE.Box3(), size = new THREE.Vector3(), centre = new THREE.Vector3(), part = new THREE.Box3();
box.setFromObject = function (object) {
    this.makeEmpty();
    object.updateWorldMatrix(true, true);
    object.traverse((o) => { if (!o.isMesh || o.material.blending === THREE.AdditiveBlending) return; o.geometry.computeBoundingBox(); part.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); this.union(part); });
    return this;
};
const rows = [0, 0], depth = [0, 0];
for (const t of shown) {
    box.setFromObject(t.group);
    box.getSize(size);
    t.size = size.clone();
    depth[t.row] = Math.max(depth[t.row], size.z);
}
for (const t of shown) {
    const gap = t.row ? 2.5 : 1.2;
    box.setFromObject(t.group);
    t.group.position.x = rows[t.row] - box.min.x;
    t.group.position.z = t.row && !only ? -(depth[0] / 2 + 4 + depth[1] / 2) : 0;
    rows[t.row] += t.size.x + gap;
    scene.add(t.group);
}
const all = new THREE.Box3(), one = new THREE.Box3();
const allOf = () => { all.makeEmpty(); for (const t of shown) all.union(one.copy(box.setFromObject(t.group))); };
allOf(); all.getCenter(centre);
for (const t of shown) { t.group.position.x -= centre.x; t.group.position.z -= centre.z; }
allOf(); all.getCenter(centre); all.getSize(size);

// The eye: a row is looked at from before it, a little to one side; one thing alone from a corner of it.
const camera = new THREE.PerspectiveCamera(view === 'eye' ? 62 : 40, 1, 0.05, 6000);
camera.aspect = innerWidth / innerHeight;
const across = Math.atan(Math.tan(20 * Math.PI / 180) * camera.aspect), reach = Math.max(size.x / 2 / Math.tan(across), size.y * 1.5, size.z * 1.4, 1.6);
const aimY = view === 'eye' ? Math.min(1.4, centre.y) : centre.y * (view === 'close' ? 0.75 : 0.5);
const look = new THREE.Vector3(centre.x, aimY, centre.z);
if (view === 'top') camera.position.set(centre.x, reach * 1.3 + 3, centre.z + 0.01);
else if (view === 'eye') { const d = Math.max(2.6, Math.max(size.x, size.z) * 0.9 + 1.4); camera.position.set(centre.x + Math.sin(0.5 + turn) * d, 1.62, centre.z + Math.cos(0.5 + turn) * d); look.y = Math.min(centre.y, 1.1); }
else {
    const a = (only ? Math.PI / 4 : 0.32) + turn, up = view === 'close' ? 0.42 : 0.68, d = (view === 'close' ? reach * 1.05 : reach * 1.6 + 6) + size.z * 0.6;
    camera.position.set(centre.x + Math.sin(a) * Math.cos(up) * d, aimY + Math.sin(up) * d, centre.z + Math.cos(a) * Math.cos(up) * d);
}
camera.lookAt(look);
sun.target.position.copy(look); sun.position.copy(look).add(new THREE.Vector3(-120, 180, 90));

// The names under them.
const names = document.getElementById('names'), labels = [];
if (ask.get('names') !== '0') for (const t of shown) { const el = document.createElement('div'); el.textContent = t.name; names.append(el); labels.push([el, t]); }
const spot = new THREE.Vector3();
function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    for (const [el, t] of labels) {
        box.setFromObject(t.group); box.getCenter(spot); spot.y = box.min.y; spot.z = box.max.z;
        spot.project(camera);
        el.style.left = `${(spot.x + 1) / 2 * w}px`; el.style.top = `${(1 - spot.y) / 2 * h + 6}px`;
    }
    renderer.render(scene, camera);
}
let tris = 0, calls = 0;
for (const t of shown) t.group.traverse(o => { if (o.isMesh) { calls++; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } });
window.previewInfo = { shown: shown.map(t => `${t.name}:${t.size.x.toFixed(2)}x${t.size.y.toFixed(2)}x${t.size.z.toFixed(2)}${t.high !== undefined ? ' high ' + t.high : ''}`), tris: Math.round(tris), meshes: calls };
for (const t of shown) { let n = 0, m = 0; t.group.traverse(o => { if (o.isMesh) { m++; n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } }); window.previewInfo[t.name] = `${Math.round(n)} tris / ${m} meshes`; }
addEventListener('resize', draw);
Promise.allSettled([loadFinishes(renderer), loadGrass(renderer)]).then(() => { draw(); window.previewReady = true; });
draw();
(function tick() { draw(); requestAnimationFrame(tick); })();
