// What stands about to be fought with (stage.js), on the screen: the red barrels, the dead trees — there again each
// time one is rowed over —, the tree that comes down, the fire in the grass and what it leaves.
//
//   const place = stageView({ scene, groundAt, put, take, bare, dry, pit, items: { barrels: [[x, z]], snags: [[x, z]] } })
//       put(solid), take(solid): what is walked round (core/walk.js) · bare(Set 'x,z'): where no grass is seen any more
//   place.stage(at, far) → { barrels: [{ id, at }], snags } near there, for stage.js — or null: nothing is
//   place.begin() / place.end()   a fight there: what stands in it is the fight's to go round, then walked round again
//   place.blast(id) · place.topple(id, dir) · place.fire(stage) · place.up() → what still stands: [{ id, kind, at: [x, y, z] }]
//   place.solids(): what is walked round now
//   place.again()   all of it as it was · place.frame(seconds, now) each frame
import * as THREE from 'three';
import { kit, shade, rng } from './models/kit.js';
import { drawn } from './models/draw.js';
import { meadowView } from './meadowview.js';

const RED = 0xc8321f, BAND = 0xe9dcc0, IRON = 0x54585c, BARK = 0x8b8172, DARK = 0x5d5448;
function barrelModel() {
    const k = kit(['solid']), ring = (y, r, c) => k.lathe([[y - 0.025, r], [y + 0.025, r]], c, { n: 14 });
    k.lathe([[0, 0.29], [0.9, 0.29]], RED, { n: 14, end: shade(RED, 0.8) });
    ring(0.04, 0.31, IRON); ring(0.32, 0.305, shade(RED, 0.75)); ring(0.6, 0.305, shade(RED, 0.75)); ring(0.88, 0.31, IRON);
    k.lathe([[0.4, 0.296], [0.52, 0.296]], BAND, { n: 14 });
    k.rod([0.14, 0.88, 0.05], [0.14, 0.95, 0.05], 0.045, IRON, { n: 8 });
    return k;
}
function snagModel(seed) {
    const k = kit(['solid']), r = rng(seed * 7919 + 3), bend = [(r() - 0.5) * 0.25, (r() - 0.5) * 0.25], up = (y) => [bend[0] * y * 0.4, y, bend[1] * y * 0.4];
    k.rod(up(-0.2), up(2.2), 0.2, DARK, { n: 7 }); k.rod(up(2.1), up(4), 0.14, BARK, { n: 7 }); k.rod(up(3.9), up(5.3), 0.075, BARK, { n: 6 });
    for (let i = 0; i < 7; i++) {
        const y = 1.9 + i * 0.48, a = i * 2.4 + r() * 0.8, l = (1.5 - i * 0.13) * (0.75 + r() * 0.5), p = up(y), q = [p[0] + Math.cos(a) * l, y + l * 0.55, p[2] + Math.sin(a) * l];
        k.rod(p, q, 0.055, BARK, { n: 5 });
        k.rod(q, [q[0] + Math.cos(a + 0.7) * l * 0.4, q[1] + l * 0.35, q[2] + Math.sin(a + 0.7) * l * 0.4], 0.028, BARK, { n: 4 });
    }
    return k;
}

// works: what can be dug and broken there (worksview.js) — begun, ended and made whole with the rest of it
export function stageView({ scene, groundAt, put, take, bare, dry, pit, items, works = null }) {
    const all = [];
    const make = (kind, [x, z], i) => {
        const at = [Math.floor(x) + 0.5, 0, Math.floor(z) + 0.5]; at[1] = groundAt(at[0], at[2]);
        const root = new THREE.Group(), g = drawn(kind === 'barrel' ? barrelModel() : snagModel(i + 1)).group, r = kind === 'barrel' ? 0.34 : 0.24;
        g.rotation.y = i * 1.9; root.add(g); root.position.set(...at); scene.add(root);
        const solid = { outline: [[at[0] - r, at[2] - r], [at[0] + r, at[2] - r], [at[0] + r, at[2] + r], [at[0] - r, at[2] + r]], base: at[1] - 1, top: at[1] + (kind === 'barrel' ? 0.92 : 5), box: [at[0] - r, at[2] - r, at[0] + r, at[2] + r] };
        all.push({ id: `${kind}.${i}`, kind, at, cell: [Math.floor(x), Math.floor(z)], root, g, solid, up: true, fall: null });
        put(solid);
    };
    items.barrels.forEach((p, i) => make('barrel', p, i)); items.snags.forEach((p, i) => make('snag', p, i));
    const fires = meadowView(scene, groundAt), burnt = new Set();
    let inFight = false, burning = new Map();   // 'x,z' → how far it is through burning, 0…1
    const one = (id) => all.find(o => o.id === id && o.up), show = () => fires.show({ burning: [...burning].map(([k, p]) => [...k.split(',').map(Number), p]), burnt });
    const down = (o) => { o.up = false; if (!inFight) take(o.solid); };
    return {
        dry: (x, z) => dry(x, z) && !burnt.has(`${x},${z}`), pit,
        stage(at, far) {
            const near = (kind) => all.filter(o => o.up && o.kind === kind && Math.hypot(o.at[0] - at[0], o.at[2] - at[1]) <= far).map(o => ({ id: o.id, at: o.cell }));
            const barrels = near('barrel'), snags = near('snag');
            return all.some(o => Math.hypot(at[0] - o.at[0], at[1] - o.at[2]) < 200) ? { barrels, snags, ...(works?.at(at, far + 14) ?? {}) } : null;   // (nobody's stage: not on this island)
        },
        begin() { if (inFight) return; inFight = true; works?.begin(); for (const o of all) if (o.up) take(o.solid); },
        end() { if (!inFight) return; inFight = false; works?.end(); for (const o of all) if (o.up) put(o.solid); },
        works,
        blast(id) { const o = one(id); if (!o) return; down(o); o.root.visible = false; },
        topple(id, dir) { const o = one(id); if (!o) return; down(o); const l = Math.hypot(...dir) || 1; o.fall = { t: 0, axis: new THREE.Vector3(dir[1] / l, 0, -dir[0] / l) }; },
        fire(stage) {
            burning = new Map(Object.entries(stage.fire).map(([k, left]) => [k, Math.max(burning.get(k) ?? 0, [0.8, 0.62, 0.42, 0.2][left] ?? 0.2)]));
            const n = burnt.size + burning.size;
            for (const k of Object.keys(stage.burnt)) burnt.add(k);
            show(); if (n || burning.size) bare(new Set([...burnt, ...burning.keys()]));
        },
        solids: () => (inFight ? [] : all.filter(o => o.up).map(o => o.solid)),
        up: () => all.filter(o => o.up).map(o => ({ id: o.id, kind: o.kind, at: o.at, cell: o.cell })),
        again() {
            works?.again();
            for (const o of all) { o.fall = null; o.root.visible = true; o.root.rotation.set(0, 0, 0); if (!o.up) { o.up = true; if (!inFight) put(o.solid); } }
            if (burnt.size || burning.size) { burnt.clear(); burning.clear(); show(); bare(new Set()); }
        },
        frame(seconds, now, inside = []) {
            for (const o of all) if (o.fall && o.fall.t < 0.75) { o.fall.t += seconds; const u = Math.min(1, o.fall.t / 0.75); o.root.quaternion.setFromAxisAngle(o.fall.axis, u * u * u * Math.PI * 0.485); }
            if (!inFight && burning.size) {   // (nobody fights there any more: it burns out by itself)
                for (const [k, p] of burning) { const n = p + seconds / 6; if (n >= 1) { burning.delete(k); burnt.add(k); } else burning.set(k, n); }
                show();
            }
            fires.frame(now); works?.frame(seconds, inside);
        },
    };
}
