// A tilled bed, and what grows in it (farming.js): a square metre of turned earth in three ridges — beds side by side
// run on into one field — and each crop at each of its four ages: sown (a row of small mounds), up, growing, ripe.
// Made with the kit, as the pieces are (pieces.js); the same wherever it stands, so each is worked out once and every
// bed of a kind is drawn from the one shape.
//
//   bedMesh() → a THREE.Mesh, its middle at the origin, lying on y = 0
//   cropMesh(crop, stage) → a THREE.Mesh to stand in the same place (stage: farming.js stageOf().stage, 0…3)
//   bedGhost(kind) → the outline of a bed while one is pointed at ('ok' | 'no')
import * as THREE from 'three';
import { kit, rng, shade, mix } from './kit.js';
import { geometryOf, LIT } from './draw.js';

const FURROW = 0x3b2d20, SOIL = 0x4f3b29, CRUMB = 0x66503a, MOUND = 0x5c4631;
const RIDGES = [-0.333, 0, 0.333], TOP = 0.105;   // where the ridges run (across the bed), and how high they stand
const GREEN = [0x5fae4a, 0x54a043, 0x6cbb52], PALE = [0xa9d98c, 0x9bd07f, 0xb7e09a], BLUE = [0x5f9f7a, 0x558f70, 0x6aac84];
const pick = (list, r) => list[Math.floor(r() * list.length)];

// A leaf: from where it grows, out along an angle, folded down its middle.
function leaf(k, from, angle, long, wide, rise, colour) {
    const u = [Math.cos(angle), Math.sin(angle)], flat = Math.cos(rise), up = Math.sin(rise);
    const tip = [from[0] + u[0] * long * flat, from[1] + long * up, from[2] + u[1] * long * flat];
    const mid = [from[0] + u[0] * long * 0.5 * flat, from[1] + long * 0.55 * up + wide * 0.25, from[2] + u[1] * long * 0.5 * flat];
    k.tri(from, [mid[0] - u[1] * wide, mid[1] - wide * 0.3, mid[2] + u[0] * wide], tip, colour);
    k.tri(from, tip, [mid[0] + u[1] * wide, mid[1] - wide * 0.3, mid[2] - u[0] * wide], shade(colour, 0.84));
}
// Leaves all round a point.
function rosette(k, at, r, { leaves, long, wide, rise = 0.6, colours = GREEN }) {
    const turn = r() * 6.3;
    for (let i = 0; i < leaves; i++) leaf(k, at, turn + (i / leaves) * Math.PI * 2 + (r() - 0.5) * 0.5, long * (0.8 + 0.4 * r()), wide, rise * (0.7 + 0.6 * r()), pick(colours, r));
}
const mound = (k, x, z, r) => k.rock([x, TOP, z], [0.035 + r() * 0.015, 0.014, 0.035 + r() * 0.015], MOUND, 1 + Math.floor(r() * 900), { jag: 0.25 });
// Where things stand along the ridges: so many to a ridge, a little out of line.
const places = (r, each, ridges = RIDGES) => ridges.flatMap(x => Array.from({ length: each }, (_, i) => [x + (r() - 0.5) * 0.05, -0.5 + (i + 0.5) / each + (r() - 0.5) * 0.06]));

function roots(k, stage, r, { each, long, wide, shoulder }) {
    for (const [x, z] of places(r, each)) {
        if (stage === 0) { mound(k, x, z, r); continue; }
        const size = [0, 0.38, 0.75, 1][stage];
        rosette(k, [x, TOP + 0.01, z], r, { leaves: 2 + stage + Math.floor(r() * 2), long: long * size, wide: wide * (0.5 + 0.5 * size), rise: 0.95 - 0.2 * stage, colours: stage === 1 ? PALE : GREEN });
        if (stage === 3) k.lathe(shoulder.map(([y, radius, colour]) => [TOP + y, radius, colour]), shoulder[0][2], { n: 6, x, z, turn: r() * 6, end: true });
    }
}
const CROP = {
    radish: (k, stage, r) => roots(k, stage, r, { each: 4, long: 0.17, wide: 0.035, shoulder: [[-0.02, 0.024, 0xf2e6ea], [0.012, 0.04, 0xe0456b], [0.04, 0.03, 0xd23a62], [0.055, 0.012, 0xc9345a]] }),
    turnip: (k, stage, r) => roots(k, stage, r, { each: 3, long: 0.25, wide: 0.055, shoulder: [[-0.02, 0.05, 0xf4efe2], [0.03, 0.075, 0xe9dff0], [0.065, 0.062, 0xb78fd6], [0.09, 0.03, 0xa67cc8]] }),
    beans(k, stage, r) {
        for (const [x, z] of places(r, 2)) {
            if (stage === 0) { mound(k, x, z, r); continue; }
            const high = [0, 0.22, 0.68, 0.98][stage], lean = (r() - 0.5) * 0.06;
            k.rod([x, TOP - 0.03, z], [x + lean, 1.08, z + lean], 0.011, 0xb39468, { n: 4, tip: 0.008 });
            for (let y = 0.05, a = r() * 6; y < high; y += 0.055 + r() * 0.03, a += 1.9) {
                const on = [x + lean * (y / 1.08), TOP + y, z + lean * (y / 1.08)];
                leaf(k, on, a, 0.09 + r() * 0.05, 0.045, 0.1 + r() * 0.4, pick(stage === 1 ? PALE : GREEN, r));
                if (stage >= 2 && r() < (stage === 2 ? 0.45 : 0.18)) k.rock([on[0] + Math.cos(a + 2) * 0.05, on[1] + 0.03, on[2] + Math.sin(a + 2) * 0.05], [0.022, 0.022, 0.022], 0xe23b32, 7 + Math.floor(r() * 90), { jag: 0.3 });   // (in flower: scarlet)
                if (stage === 3 && r() < 0.5) { const b = a + 3.4, px = on[0] + Math.cos(b) * 0.05, pz = on[2] + Math.sin(b) * 0.05; k.rod([px, on[1], pz], [px + Math.cos(b) * 0.015, on[1] - 0.13 - r() * 0.05, pz + Math.sin(b) * 0.015], 0.013, 0x8ccf5a, { n: 4, tip: 0.005 }); }   // (a pod, hanging)
            }
        }
    },
    barley(k, stage, r) {
        for (const [x, z] of places(r, 8)) {
            if (stage === 0) { if (r() < 0.6) mound(k, x, z, r); continue; }
            const ripe = stage === 3, high = [0, 0.11, 0.48, 0.7][stage] * (0.88 + 0.24 * r()), lean = [(r() - 0.5) * 0.16, (r() - 0.5) * 0.16];
            const stem = ripe ? pick([0xd9b655, 0xcfa94a, 0xe2c267], r) : pick(stage === 1 ? PALE : GREEN, r);
            const foot = [x, TOP, z], head = [x + lean[0] * high, TOP + high, z + lean[1] * high];
            if (stage === 1) { leaf(k, foot, r() * 6.3, high, 0.012, 1.25, stem); leaf(k, foot, r() * 6.3, high * 0.8, 0.012, 1.1, stem); continue; }
            k.rod(foot, head, 0.007, stem, { n: 3, tip: 0.005 });
            leaf(k, [x + lean[0] * high * 0.4, TOP + high * 0.4, z + lean[1] * high * 0.4], r() * 6.3, 0.2, 0.014, 0.5, shade(stem, 0.92));
            if (stage === 2) continue;
            const nod = r() * 6.3, tip = [head[0] + Math.cos(nod) * 0.05, head[1] + 0.1, head[2] + Math.sin(nod) * 0.05];
            k.rod(head, tip, 0.019, 0xe6c35c, { n: 4, tip: 0.008 });   // the ear, nodding
            k.tri(tip, [tip[0] + Math.cos(nod) * 0.05, tip[1] + 0.09, tip[2] + Math.sin(nod) * 0.05], [tip[0] + 0.006, tip[1], tip[2] + 0.006], 0xf0d98a);   // its beard
        }
    },
    cabbage(k, stage, r) {
        for (const x of [-0.25, 0.25]) for (const z of [-0.25, 0.25]) {
            const at = [x + (r() - 0.5) * 0.04, TOP - 0.02, z + (r() - 0.5) * 0.04];
            if (stage === 0) { mound(k, at[0], at[2], r); continue; }
            const size = [0, 0.4, 0.8, 1][stage];
            rosette(k, at, r, { leaves: 3 + stage * 2, long: 0.21 * size, wide: 0.1 * size, rise: 0.75 - 0.17 * stage, colours: stage === 1 ? PALE : BLUE });
            if (stage === 3) k.lump([at[0], at[1] + 0.105, at[2]], 0.125, 0.105, 0xb9dd8f, 3 + Math.floor(r() * 500), { sides: 6, turn: r() * 6 });
            else if (stage === 2) rosette(k, [at[0], at[1] + 0.02, at[2]], r, { leaves: 5, long: 0.1, wide: 0.06, rise: 1.0, colours: PALE });
        }
    },
    pumpkin(k, stage, r) {
        if (stage === 0) { mound(k, 0, 0, r); mound(k, 0.05, 0.04, r); return; }
        if (stage === 1) { rosette(k, [0, TOP, 0], r, { leaves: 3, long: 0.11, wide: 0.07, rise: 0.5, colours: PALE }); return; }
        // a vine going where it likes, a big leaf held up at every turn of it
        const turns = stage === 3 ? 7 : 5, path = [[0, TOP + 0.01, 0]];
        for (let i = 1, a = r() * 6.3; i <= turns; i++, a += 1.3 + r() * 0.9) path.push([Math.cos(a) * 0.36 * (0.5 + 0.5 * r()), 0.04 + r() * 0.03, Math.sin(a) * 0.36 * (0.5 + 0.5 * r())]);
        k.chain(path, 0.014, 0x4f8f3e, { n: 4, tip: 0.008 });
        const fruits = stage === 2 ? [[0.2, -0.12, 0.13]] : [[0.17, -0.14, 0.34], [-0.2, 0.17, 0.25]];
        for (const p of path.slice(1)) {
            if (fruits.some(([x, z, size]) => Math.hypot(p[0] - x, p[2] - z) < size * 0.5 + 0.09)) continue;   // (not over the pumpkin itself)
            const high = 0.14 + r() * 0.12, top = [p[0] + (r() - 0.5) * 0.05, p[1] + high, p[2] + (r() - 0.5) * 0.05], wide = 0.1 + r() * 0.04, tilt = r() * 6.3, green = pick(GREEN, r);
            k.rod(p, top, 0.008, 0x5c9c48, { n: 3 });
            const ring = Array.from({ length: 6 }, (_, i) => { const a = tilt + (i / 6) * Math.PI * 2, out = wide * (i % 2 ? 0.82 : 1); return [top[0] + Math.cos(a) * out, top[1] + Math.cos(a - tilt) * 0.035 - 0.012, top[2] + Math.sin(a) * out]; });
            for (let i = 0; i < 6; i++) k.tri(top, ring[(i + 1) % 6], ring[i], shade(green, i % 2 ? 0.86 : 1));
        }
        const fruit = (x, z, size, colour) => {
            const rows = [[0.0, 0.45], [0.18, 0.86], [0.42, 1], [0.66, 0.9], [0.84, 0.55], [0.9, 0.16]].map(([y, wide], i) => [0.03 + y * size * 0.78, wide * size * 0.5, i < 2 ? shade(colour, 0.78) : i > 3 ? shade(colour, 1.1) : colour]);
            k.lathe(rows, colour, { n: 9, x, z, turn: r() * 6, start: true, end: true, wobble: 0.07, seed: 5 + Math.floor(r() * 400) });
            k.rod([x, 0.03 + size * 0.7, z], [x + 0.02, 0.03 + size * 0.7 + 0.06, z + 0.01], 0.014, 0x6b7f3a, { n: 4, tip: 0.01 });
        };
        fruits.forEach(([x, z, size], i) => fruit(x, z, size, stage === 2 ? 0x8fbf52 : i ? mix(0xf08a2c, 0xf6b03c, 0.5) : 0xf08a2c));
    },
};

function bed(k) {
    const r = rng(11);
    k.box(-0.5, 0, -0.5, 0.5, 0.04, 0.5, FURROW, { bottom: false });
    for (const x of RIDGES) k.prism([[-0.15, 0], [-0.075, TOP - 0.04], [0.075, TOP - 0.04], [0.15, 0]], [x, 0.04, -0.5], [x, 0.04, 0.5], SOIL, { colorOf: null });
    for (let i = 0; i < 16; i++) { const x = RIDGES[i % 3] + (r() - 0.5) * 0.2; k.rock([x, Math.abs(x - RIDGES[i % 3]) < 0.07 ? TOP - 0.005 : 0.06, -0.46 + r() * 0.92], [0.02 + r() * 0.025, 0.014, 0.02 + r() * 0.02], shade(CRUMB, 0.85 + 0.3 * r()), 40 + i, { jag: 0.3 }); }
}

const shapes = new Map();
function shapeOf(key, build) {
    if (!shapes.has(key)) { const k = kit(['solid']); build(k); shapes.set(key, geometryOf(k.meshes.solid)); }
    return shapes.get(key);
}
const meshOf = (geometry) => { const m = new THREE.Mesh(geometry, LIT); m.castShadow = m.receiveShadow = true; return m; };
export const bedMesh = () => meshOf(shapeOf('bed', bed));
export function cropMesh(crop, stage) {
    if (!CROP[crop]) return null;
    return meshOf(shapeOf(crop + '.' + stage, (k) => CROP[crop](k, stage, rng(101 + stage * 7 + crop.length * 31))));
}
const GHOST = { ok: new THREE.MeshBasicMaterial({ color: 0x4de2ff, transparent: true, opacity: 0.5, depthWrite: false }), no: new THREE.MeshBasicMaterial({ color: 0xff4f7b, transparent: true, opacity: 0.5, depthWrite: false }) };
export function bedGhost() {
    const m = new THREE.Mesh(shapeOf('ghost', (k) => k.box(-0.5, 0, -0.5, 0.5, 0.13, 0.5, 0xffffff)), GHOST.no);
    m.userData.paint = (kind) => { m.material = GHOST[kind]; };
    return m;
}
