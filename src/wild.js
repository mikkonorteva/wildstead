// What grows, swims and lies buried round the village: the places one gathers at (sheet.js GROWS) — a berry hedge,
// a ring of mushrooms, moonwort, the pond, game trails, deadwood, machines half in the ground. Laid by hand, out
// past the plots; each built as models/wilds.js has it.
//
//   const wild = buildWild() → { group, spots: [{ id, kind, at: [x, z], high }], clear: [{ outline }] — where no tree is to stand,
//                                shrubs: [{ pos, size, seed }] — the leaves of what is a shrub (the berry hedges: lush.js draws them),
//                                solids: [{ outline, base, top, box }] — what of it is in the way of someone walking (core/solids.js) }
// The pond itself is the map's (village.js GROUND): here it is only drawn.
import * as THREE from 'three';
import { POND, CRATER, LANTERN, CRAGS, MONOLITHS } from './village.js';
import { grown } from './models/grown.js';
import { rowAt } from './relics.js';
import { ISLE } from './place.js';
import { GATHER, POND_AT } from './isle/isle.js';

// What of each kind of place is in the way, in its own space: [x0, z0, x1, z1, top].
const IN_THE_WAY = {
    stones: [[-0.55, -0.3, 0.58, 0.3, 2.65], [0.62, 0.12, 1.36, 0.72, 0.3]], monolith: [[-0.55, -0.22, 0.5, 0.22, 3.4]], crater: [[-1.5, -1.5, 1.5, 1.5, 1.7]], relay: [[-1.5, -1.5, 1.5, 1.5, 22]],
    berries: [[-2.05, -0.72, 2.05, 0.72, 1.3]], scrap: [[-1.15, -0.7, 1.4, 0.9, 1.1]], fish: [[-0.62, -0.9, 0.62, 4.6, 0.36]],
    wood: [[-1.5, 0.33, 1.35, 0.87, 0.45], [-1.45, -0.85, -0.75, -0.15, 0.43], [1.05, -1.05, 1.45, -0.65, 3.6], [-0.05, -1.8, 0.35, -1.4, 2.8], [-0.65, 1.65, -0.25, 2.05, 3.2]],
};

export const SPOTS = ISLE ? GATHER : [
    ['crater', 'crater', CRATER.at[0], CRATER.at[1]], ['lantern', 'relay', LANTERN.at[0], LANTERN.at[1]],
    ...CRAGS.map((c, i) => [`stones${i + 1}`, 'stones', c.stone[0], c.stone[1]]),   // (outside the village: the land is shaped for these two — terrain.js)
    ...MONOLITHS.map((m, i) => [`mono${i + 1}`, 'monolith', m[0], m[1]]),   // (they stand on the hills as the hills are)
    ['berry1', 'berries', 30, 40], ['berry2', 'berries', -55, -40], ['berry3', 'berries', 62, -38],
    ['shroom1', 'mushrooms', -72, 44], ['shroom2', 'mushrooms', 44, -47],
    ['wort1', 'herbs', 4, -52], ['wort2', 'herbs', 96, -34],
    ['fish1', 'fish', -27, 50], ['fish2', 'fish', -10, 60],
    ['trail1', 'game', -38, -56], ['trail2', 'game', 72, 50],
    ['wood1', 'wood', -98, -12], ['wood2', 'wood', 22, 60],
    ['scrap1', 'scrap', 106, 22], ['scrap2', 'scrap', -102, 32],
];

export function buildWild({ heightAt = () => 0 } = {}) {   // heightAt(x, z): the ground a place stands on (terrain.js)
    const group = new THREE.Group(), stuffs = new Map();
    let lamp = null;   // the Lantern's lamp: dark, and lit from outside for a moment now and then (far.js)
    const stuff = (color, glow = 0) => { const k = `${color}.${glow}`; if (!stuffs.has(k)) stuffs.set(k, new THREE.MeshLambertMaterial({ color, flatShading: true, emissive: glow ? color : 0, emissiveIntensity: glow })); return stuffs.get(k); };
    let seed = 2024;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const put = (to, geometry, color, x, y, z, { glow = 0, turn = null, squash = null } = {}) => {
        const m = new THREE.Mesh(geometry, stuff(color, glow));
        m.position.set(x, y, z);
        if (turn) m.rotation.set(turn[0], turn[1], turn[2]);
        if (squash) m.scale.set(squash[0], squash[1], squash[2]);
        m.castShadow = true; m.receiveShadow = true;
        to.add(m);
        return m;
    };
    const ball = (r) => new THREE.IcosahedronGeometry(r, 0), post = (r, h, top = r) => new THREE.CylinderGeometry(top, r, h, 6), block = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const makers = {   // each built as models/wilds.js has it, standing at the origin → how high it stands
        stones: (g) => grown(g, 'stones'),
        monolith: ((n) => (g) => grown(g, 'monolith', rowAt(`mono${++n}`) ?? undefined))(0),   // (in the order of SPOTS: mono1, mono2…, each with its own row of signs)
        crater: (g) => grown(g, 'crater'),
        relay(g) {   // (its glass is the lamp)
            const glass = new THREE.MeshLambertMaterial({ color: 0x26323c, flatShading: true, emissive: 0xfff0c0, emissiveIntensity: 0 });
            const high = grown(g, 'relay', undefined, glass);
            lamp = g.children.find(m => m.material === glass) ?? null;
            return high;
        },
        berries: (g) => grown(g, 'berries'),
        mushrooms: (g) => grown(g, 'mushrooms'),
        herbs: (g) => grown(g, 'herbs'),
        fish: (g) => grown(g, 'fish'),   // (the pond itself is laid once, below)
        game: (g) => grown(g, 'game'),
        wood: (g) => grown(g, 'wood'),
        scrap: (g) => grown(g, 'scrap'),
    };
    // The pond: water, its bank, and reeds along the far side. (The island's is of its water: waterview.js.)
    const pond = ISLE ? POND_AT : POND.at;
    if (!ISLE) {
        const water = put(group, new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2), 0x4f86a6, POND.at[0], 0.015, POND.at[1], { squash: [POND.rx, 1, POND.rz] });
        water.castShadow = false;
        put(group, new THREE.RingGeometry(1, 1.09, 36).rotateX(-Math.PI / 2), 0x6f7f52, POND.at[0], 0.02, POND.at[1], { squash: [POND.rx, 1, POND.rz] }).castShadow = false;
        for (let i = 0; i < 26; i++) { const a = Math.PI * (0.05 + rand() * 0.9), h = 0.8 + rand() * 0.8; put(group, post(0.025, h, 0.012), 0x6c8a3c, POND.at[0] + Math.cos(a) * POND.rx * (0.9 + rand() * 0.12), h / 2, POND.at[1] + Math.sin(a) * POND.rz * (0.9 + rand() * 0.12), { turn: [(rand() - 0.5) * 0.2, 0, (rand() - 0.5) * 0.2] }); }
        for (let i = 0; i < 5; i++) put(group, new THREE.CircleGeometry(0.28, 8).rotateX(-Math.PI / 2), 0x4f8a4a, POND.at[0] + (rand() - 0.5) * POND.rx, 0.03, POND.at[1] + (rand() - 0.2) * POND.rz * 0.8).castShadow = false;
    }
    const spots = [], clear = [], solids = [], shrubs = [];
    const square = (x, z, r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
    for (const [id, kind, x, z] of SPOTS) {
        const g = new THREE.Group();
        const high = makers[kind](g);
        const y = heightAt(x, z);
        g.position.set(x, y, z);
        g.rotation.y = kind === 'fish' ? Math.atan2(pond[0] - x, pond[1] - z) : rand() * 6.3;   // a jetty points at the middle of the pond
        group.add(g);
        spots.push({ id, kind, at: [x, z], y, high, group: g });   // (group: what is drawn of it — a ring of mushrooms is not there till the world wakes: main.js)
        const cos = Math.cos(g.rotation.y), sin = Math.sin(g.rotation.y);
        for (const [lx, ly, lz, rx, ry] of g.userData.shrubs ?? []) shrubs.push({ pos: [x + lx * cos + lz * sin, y + ly - ry * 1.05, z - lx * sin + lz * cos], size: rx * 2.3, seed: (shrubs.length * 7919 + 17) & 0xffff });
        for (const [x0, z0, x1, z1, top] of IN_THE_WAY[kind] ?? []) {
            const outline = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([lx, lz]) => [x + lx * cos + lz * sin, z - lx * sin + lz * cos]);
            solids.push({ outline, base: y, top: y + top, box: [Math.min(...outline.map(p => p[0])), Math.min(...outline.map(p => p[1])), Math.max(...outline.map(p => p[0])), Math.max(...outline.map(p => p[1]))] });
        }
        clear.push({ outline: square(x, z, kind === 'crater' ? 6 : kind === 'relay' ? 4 : 1.5) });
    }
    clear.push({ outline: square(POND.at[0], POND.at[1], POND.rx - 2) });
    for (const c of CRAGS) clear.push({ outline: square(c.at[0], c.at[1], c.r - 3) });   // (bare rock: nothing grows on a crag)
    return { group, spots, clear, solids, shrubs, lamp };
}
