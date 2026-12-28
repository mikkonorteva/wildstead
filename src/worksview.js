// What is dug, built and broken in a fight (works.js), on the screen: the walls and the cottages, whole, broken and as
// rubble; the roof that comes down; banks and barricades; the trenches — cut in the ground itself: `dig` —; the grenades
// lying about, thrown and kicked, and the bottles on their way.
//
//   const works = worksView({ scene, groundAt, fx, cue, places: [{ works, houses }], put, take, dig(cells), bare(Set) })
//       put(solid), take(solid): what is walked round (core/walk.js), while no one fights · dig([[x, z, -1], …]): the ground down so far there
//   works.begin() · works.end() · works.again()   a fight there; over; all of it as it was
//   works.at(place near [x, z], far) → { works, houses } as they are now, for works.js
//   works.show(event, from) → a promise or null   from: [x, y, z] of who does it · works.sync(stage): as the fight has it
//   works.near(at, far) → [[x, z]] the walls that stand there · works.bombAt(id) → [x, y, z]
//   works.frame(seconds, inside: [[x, z], …])   inside: who is to be seen, if they are under a roof
import * as THREE from 'three';
import { kit, shade, rng } from './models/kit.js';
import { drawn } from './models/draw.js';
import { broken, solidAt } from './works.js';
import { cellHouse, meshOf, split } from './cellhouse.js';
import { cityStuff, solidOf as meshIn } from './stuff.js';

const PLASTER = 0xefe3c8, STONE = 0xd9d2c2, BEAM = 0x6b4a30, BAND = 0xe07a3a, TILE = 0xb5523a, EARTH = 0x7a5c3c, SOD = 0x7d9a4c, WOOD = 0xb08a5e, IRON = 0x4c5560, GLASS = 0x3b5568, SHUTTER = 0x5f7f86;
const keyOf = (c) => `${c[0]},${c[1]}`, mid = (c) => [c[0] + 0.5, c[1] + 0.5], rnd = (a, b) => a + Math.random() * (b - a);
const seedOf = (c) => ((Math.imul(c[0], 73856093) ^ Math.imul(c[1], 19349663)) >>> 0) % 9973 + 1;
const THICK = 0.17;

// A wall's square: an arm out to each side where the wall goes on (n: Set of 'e' 'w' 's' 'n'), and what is left of it.
function wallModel(c, on, home, stage, win) {   // (win: a window in it, or none; not said: now and then one that is only painted)
    const k = kit(['solid']), r = rng(seedOf(c)), face = home ? PLASTER : STONE, high = home ? 2.5 : 2.3;
    const arms = [...on].length ? on : new Set(['e', 'w']), straight = arms.size === 2 && ((arms.has('e') && arms.has('w')) || (arms.has('n') && arms.has('s')));
    const box = (way, a, b, y0, y1, color, fat = 0) => { const t = THICK + fat; way === 'x' ? k.box(a, y0, -t, b, y1, t, color) : k.box(-t, y0, a, t, y1, b, color); };
    for (const [arm, way, a, b] of [['e', 'x', 0, 0.5], ['w', 'x', -0.5, 0], ['s', 'z', 0, 0.5], ['n', 'z', -0.5, 0]]) {
        if (!arms.has(arm)) continue;
        if (stage === 'whole' && win) {   // (an opening: what is behind it is seen, and shot at)
            box(way, a, b, -0.3, 0.95, face); box(way, a, b, 1.9, high, face); box(way, a, b, 0.9, 0.98, BEAM, 0.08); box(way, a, b, 1.86, 1.94, BEAM, 0.04); box(way, a, b, high - 0.16, high, BEAM, 0.03); box(way, a, b, -0.3, 0.34, shade(STONE, 0.82), 0.02);
            const e = a < 0 ? a : b; box(way, e - 0.05, e + 0.05, 0.95, 1.9, BEAM, 0.03); box(way, a < 0 ? a - 0.0 : b - 0.2, a < 0 ? a + 0.2 : b, 1.0, 1.84, SHUTTER, 0.07);
        } else if (stage === 'whole') {
            box(way, a, b, -0.3, high, face); box(way, a, b, -0.3, 0.34, home ? shade(STONE, 0.82) : BAND, 0.02);
            box(way, a, b, high - (home ? 0.16 : 0.12), high, home ? BEAM : shade(STONE, 0.84), 0.03);
        } else for (let i = 0; i < 2; i++) {   // (broken: each half of it to a height of its own)
            const u = a + (b - a) * i / 2, v = a + (b - a) * (i + 1) / 2, y = 0.62 + r() * 0.62;
            box(way, u, v, -0.3, y, shade(face, 0.93)); box(way, u, v, -0.3, 0.34, home ? shade(STONE, 0.76) : shade(BAND, 0.9), 0.02);
            k.at({ x: way === 'x' ? (u + v) / 2 : 0, y, z: way === 'x' ? 0 : (u + v) / 2, yaw: r() * 2, roll: r() * 0.8 }, () => k.box(-0.13, -0.08, -0.11, 0.13, 0.1, 0.11, shade(face, 0.8)));
        }
    }
    if (home && (stage === 'whole' ? !straight : true)) k.box(-0.21, -0.3, -0.21, 0.21, stage === 'whole' ? high : 1.0 + r() * 0.5, 0.21, BEAM);
    if (home && stage === 'whole' && straight && win === undefined && seedOf(c) % 3 === 0) {
        const x = arms.has('e'), pane = (t, w, y0, y1, color) => (x ? k.box(-w, y0, -t, w, y1, t, color) : k.box(-t, y0, -w, t, y1, w, color));
        pane(THICK + 0.035, 0.36, 0.95, 1.85, BEAM); pane(THICK + 0.05, 0.29, 1.02, 1.78, GLASS); pane(THICK + 0.06, 0.03, 1.02, 1.78, BEAM);
    }
    if (stage !== 'whole') heap(k, r, face, 5, 0.5);
    return k;
}
function heap(k, r, color, n, wide) {
    for (let i = 0; i < n; i++) { const s = 0.09 + r() * 0.16, a = r() * 6.28, d = Math.sqrt(r()) * wide; k.at({ x: Math.cos(a) * d, y: s * 0.5, z: Math.sin(a) * d, yaw: r() * 3, pitch: r() * 0.7, roll: r() * 0.7 }, () => k.box(-s, -s * 0.6, -s * 0.8, s, s * 0.7, s * 0.8, i % 3 === 2 ? BEAM : shade(color, 0.72 + r() * 0.24))); }
}
function model(c, w, on) {
    if (w.k === 'wall') return wallModel(c, on, !!w.h, broken(w) ? 'broken' : 'whole', w.win);
    const k = kit(['solid']), r = rng(seedOf(c));
    if (w.k === 'rubble') { heap(k, r, w.h ? PLASTER : STONE, 13, 0.62); return k; }
    if (w.k === 'bank') {
        const h = (broken(w) ? 0.42 : 0.68) + (w.most > 10 ? 0.22 : 0);
        k.lathe([[-0.35, 0.86], [0, 0.76], [h * 0.45, 0.64], [h * 0.82, 0.42], [h, 0.16]], EARTH, { n: 11, end: true, wobble: 0.07, seed: seedOf(c), turn: r() * 3 });
        for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = 0.2 + r() * 0.62, s = 0.04 + r() * 0.07, y = Math.max(0.02, h * (1 - (d / 0.86) ** 2)); k.at({ x: Math.cos(a) * d, y, z: Math.sin(a) * d, yaw: a, pitch: r() * 0.5, roll: r() * 0.5 }, () => k.box(-s, -s, -s, s, s * 0.6, s, i % 4 ? shade(EARTH, 0.78 + r() * 0.4) : SOD)); }
        return k;
    }
    if (w.fence) {   // pickets, along with the next of them
        const x = !(on.has('n') || on.has('s')) || on.has('e') || on.has('w'), less = broken(w);
        for (let i = 0; i < 4; i++) { if (less && i % 2) continue; const u = -0.375 + i * 0.25, h = 0.86 + r() * 0.1; k.at({ x: x ? u : 0, z: x ? 0 : u, yaw: x ? 0 : Math.PI / 2, roll: (r() - 0.5) * (less ? 0.5 : 0.07) }, () => k.box(-0.055, 0, -0.025, 0.055, h, 0.025, shade(0xd9cfb8, 0.85 + r() * 0.2))); }
        for (const y of less ? [0.3] : [0.28, 0.64]) x ? k.box(-0.5, y, -0.06, 0.5, y + 0.07, -0.02, shade(WOOD, 0.9)) : k.box(-0.06, y, -0.5, -0.02, y + 0.07, 0.5, shade(WOOD, 0.9));
        return k;
    }
    if (w.k === 'crate') {   // boards nailed over two trestles
        const less = broken(w);
        for (const x of [-0.38, 0.38]) { k.rod([x, 0, -0.34], [x, 1.12, 0.05], 0.045, BEAM, { n: 5 }); k.rod([x, 0, 0.34], [x, 1.12, -0.05], 0.045, BEAM, { n: 5 }); }
        for (let i = 0; i < (less ? 2 : 4); i++) k.at({ y: 0.2 + i * 0.28, z: 0.02, roll: (r() - 0.5) * (less ? 0.5 : 0.09), yaw: (r() - 0.5) * 0.06 }, () => { k.box(-0.55, -0.11, 0.1, 0.55, 0.11, 0.16, shade(WOOD, 0.85 + r() * 0.3)); k.box(-0.52, -0.1, -0.16, 0.52, 0.1, -0.1, shade(WOOD, 0.8 + r() * 0.3)); });
        return k;
    }
    return null;
}
export const grenadeModel = () => { const k = kit(['solid']); k.lathe([[0, 0.05], [0.05, 0.12], [0.17, 0.12], [0.23, 0.06]], 0x3f5236, { n: 9, start: true, end: true }); k.box(-0.03, 0.22, -0.03, 0.03, 0.3, 0.03, IRON); k.box(0.0, 0.26, -0.025, 0.13, 0.29, 0.025, 0xc9a03a); return k; };
const bottleModel = () => { const k = kit(['solid']); k.lathe([[-0.14, 0.055], [0.04, 0.06], [0.1, 0.025], [0.2, 0.025]], 0x5f8f4a, { n: 8, start: true, end: true }); k.box(-0.03, 0.19, -0.03, 0.03, 0.29, 0.03, 0xf3e6c8); return k; };

export function worksView({ scene, groundAt, fx, cue, places, put, take, dig, bare }) {
    const cells = new Map(), roofs = new Map(), bombs = new Map(), falling = [], flying = new Set(), first = {}, house = new Map();
    for (const p of places) { Object.assign(first, p.works); for (const h of p.houses) house.set(h.id, h); }
    let inFight = false, asked = false, dugNow = '';
    const shown = new Map(), dirty = new Set(), stuff = cityStuff();   // shown: of each house what is drawn of it — { low, high, skin, clear } (cellhouse.js: the same look as every house's)
    const now = {}, fightLike = { stage: { works: now } };
    const kindAt = (x, z) => now[`${x},${z}`] ?? first[`${x},${z}`], wallAt = (x, z, like) => { const w = kindAt(x, z); return like?.fence ? !!w?.fence : w?.k === 'wall'; };
    const solidOf = (c, w, y) => ({ outline: [[c[0], c[1]], [c[0] + 1, c[1]], [c[0] + 1, c[1] + 1], [c[0], c[1] + 1]], base: y - 1, top: y + (w.k === 'wall' ? (broken(w) ? 1.1 : 2.4) : 1), box: [c[0], c[1], c[0] + 1, c[1] + 1] });
    function clearCell(k) {
        const o = cells.get(k); if (!o) return;
        if (o.root) { scene.remove(o.root); o.root.traverse(m => m.geometry?.dispose()); }
        if (o.solid && !inFight) take(o.solid);
        cells.delete(k);
    }
    function set(k, w) {
        const homes = first[k]?.h ?? w?.h; if (homes) dirty.add(homes);
        clearCell(k);
        if (!w) { delete now[k]; lay(); return; }
        now[k] = w;
        const c = k.split(',').map(Number), [x, z] = mid(c), on = new Set([['e', 1, 0], ['w', -1, 0], ['s', 0, 1], ['n', 0, -1]].filter(([, dx, dz]) => wallAt(c[0] + dx, c[1] + dz, w)).map(a => a[0])), m = w.h && house.has(w.h) ? null : model(c, w, on), y = groundAt(x, z),   // (a house's own squares are drawn with it)
            o = { root: null, solid: null };
        if (m) { o.root = drawn(m).group; o.root.position.set(x, y, z); scene.add(o.root); }
        if (solidAt(fightLike, c)) { o.solid = solidOf(c, w, y); if (!inFight) put(o.solid); }
        cells.set(k, o); lay();
    }
    // the ground: cut where it is dug, and no grass where anything is — once for all that changed
    function lay() {
        if (asked) return; asked = true;
        setTimeout(() => {
            asked = false;
            const low = Object.entries(now).filter(([, w]) => w.k === 'trench' || w.k === 'crater').map(([k]) => k), key = low.sort().join(' ');
            bare(new Set([...Object.keys(now), ...[...house.values()].flatMap(h => { const l = []; for (let x = h.x0; x <= h.x1; x++) for (let z = h.z0; z <= h.z1; z++) l.push(`${x},${z}`); return l; })]));
            if (key === dugNow) return;
            dugNow = key; dig(low.map(k => [...k.split(',').map(Number), -1]));
        }, 0);
    }
    // — the houses, each drawn whole: made again when any of it changed —
    const stateOf = (h) => (x, z) => { const k = `${x},${z}`, w = now[k], was = first[k]; if (!was) return null; if (!w || w.k !== 'wall') return 'gone'; if (broken(w)) return 'broken'; return w.win ? 'window' : w.win === undefined && seedOf([x, z]) % 3 === 0 && (x > h.x0 && x < h.x1) !== (z > h.z0 && z < h.z1) ? 'pane' : 'whole'; };
    function showHouse(h) {
        const was = shown.get(h.id), made = cellHouse(h, stateOf(h), { roof: roofs.has(h.id) }), y = groundAt((h.x0 + h.x1 + 1) / 2, (h.z0 + h.z1 + 1) / 2);
        if (was) for (const m of [was.low, was.high]) { scene.remove(m); m?.geometry.dispose(); }
        const skin = was?.skin ?? cityStuff(), [low, high] = split(meshOf(made.h, made.broken, { foot: 0.3 }), 2.14).map((part, i) => { const m = meshIn(part, i ? skin : stuff); m.position.y = y; scene.add(m); return m; });
        shown.set(h.id, { low, high, skin, clear: was?.clear ?? 1, tile: made.h.palette.roof });
    }
    function showHouses() { for (const id of dirty) if (house.has(id)) showHouse(house.get(id)); dirty.clear(); }
    // — the roofs: what comes down of one —
    function roofOf(h) {
        const TILE = shown.get(h.id)?.tile ?? 0xb5523a;
        const w = h.x1 - h.x0 + 1, d = h.z1 - h.z0 + 1, along = w >= d, L = (along ? w : d) + 0.7, half = (along ? d : w) / 2 + 0.4, high = half * 0.72, n = Math.max(3, Math.round(L / 1.1)), root = new THREE.Group(), parts = [], skin = [];
        const x = (h.x0 + h.x1 + 1) / 2, z = (h.z0 + h.z1 + 1) / 2, y = groundAt(x, z) + 2.5;
        for (let i = 0; i < n; i++) for (const s of [1, -1]) {
            const k = kit(['solid']), a = -L / n / 2, b = L / n / 2, long = Math.hypot(half, high), tilt = Math.atan2(high, half), r = rng(i * 7 + s + 60);
            k.at({ pitch: s * tilt }, () => { k.box(a, -0.05, -long / 2, b, 0.05, long / 2, shade(TILE, 0.86 + r() * 0.24)); for (let q = 0; q < 4; q++) k.box(a, 0.05, -long / 2 + q * long / 4, b, 0.09, -long / 2 + q * long / 4 + 0.09, shade(TILE, 0.7)); });
            const g = drawn(k).group; g.position.set(a + L * (i + 0.5) / n - L / 2 - a, high / 2, s * half / 2);
            g.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; skin.push(m.material); } });
            root.add(g); parts.push(g);
        }
        {   // the gables
            const k = kit(['solid']);
            for (const e of [-1, 1]) for (const f of [0, 0.1]) { const p = e * (L / 2 - 0.45 - f); const a = [p, 0, -half + 0.35], b = [p, 0, half - 0.35], t = [p, high - 0.25, 0]; e > 0 === (f === 0) ? k.tri(a, t, b, PLASTER) : k.tri(a, b, t, PLASTER); }
            const g = drawn(k).group; g.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; skin.push(m.material); } }); root.add(g); parts.push(g);
        }
        root.position.set(x, y, z); if (!along) root.rotation.y = Math.PI / 2;
        root.updateMatrixWorld(true); scene.add(root);
        return { h, root, parts, skin, clear: 1 };
    }
    function dropRoof(id) {
        if (!roofs.has(id)) return;
        roofs.delete(id); dirty.add(id);
        const o = roofOf(house.get(id));
        o.parts.forEach((g, i) => { scene.attach(g); falling.push({ g, t: -0.05 * (i % 5), v: [rnd(-0.8, 0.8), rnd(-0.4, 0.6), rnd(-0.8, 0.8)], spin: [rnd(-2.4, 2.4), rnd(-1, 1), rnd(-2.4, 2.4)], floor: groundAt(o.root.position.x, o.root.position.z) + rnd(0.12, 0.35), lies: 0 }); });
        scene.remove(o.root);
        const h = o.h; cue('great_smash', [o.root.position.x, o.root.position.y, o.root.position.z]); cue('tree_fall', o.root.position.toArray()); fx.shake(0.45);
        for (let n = 0; n < 9; n++) setTimeout(() => fx.crash([rnd(h.x0, h.x1 + 1), groundAt(...mid([h.x0, h.z0])), rnd(h.z0, h.z1 + 1)]), 260 + n * 50);
    }
    // — what flies: from there to there, over so high, so long —
    function fly(object, from, to, high, seconds, each = null) {
        return new Promise((done) => { const o = { object, from, to, high, seconds, each, t: 0, done }; flying.add(o); object.position.set(...from); });
    }
    const dropMesh = (g) => { scene.remove(g); g.traverse(m => m.geometry?.dispose()); };
    const lie = (at) => { const [x, z] = mid(at); return [x, groundAt(x, z) + 0.05, z]; };
    function bombMesh() { const g = drawn(grenadeModel()).group, lamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3a20, toneMapped: false })); lamp.position.y = 0.34; g.scale.setScalar(1.5); g.add(lamp); g.userData.lamp = lamp; scene.add(g); return g; }
    const colorsOf = (w, was) => (was === 'bank' ? [EARTH, SOD] : was === 'crate' ? [WOOD, BEAM] : w?.h ? [PLASTER, BEAM] : [STONE, BAND]);

    async function show(e, from) {
        if (e.kind === 'work') {
            const k = keyOf(e.cell), was = now[k], [x, z] = mid(e.cell), y = groundAt(x, z);
            set(k, e.now);
            if (e.by === 'spade') { fx.dirt([x, y + 0.2, z]); return; }
            if (e.by === 'hand' && e.now?.k === 'crate' && !e.was) { cue('block_wood', [x, y, z]); fx.dirt([x, y, z]); return; }
            if (!was || !['wall', 'bank', 'crate'].includes(was.k)) return;
            const gone = !solidAt(fightLike, e.cell), worse = gone || broken(e.now) !== broken(was), d = e.way ?? [0, 0], n = gone ? 13 : worse ? 9 : 4;
            fx.debris([x, y + (was.k === 'wall' ? 1.1 : 0.5), z], [d[0], 0, d[1]], colorsOf(was, was.k), n, e.by === 'blast' ? 1.5 : 1);
            if (worse) cue(was.k === 'bank' ? 'dig_earth' : was.k === 'crate' ? 'block_wood' : 'block_stone', [x, y, z]);
        } else if (e.kind === 'roof') dropRoof(e.id);
        else if (e.kind === 'lobbed') {
            const g = bombMesh(), to = lie(e.cell); bombs.set(e.id, g);
            cue('swing', from); await fly(g, from ?? to, to, 1.6, 0.6, (u) => { g.rotation.set(u * 9, u * 5, 0); });
            g.rotation.set(0, 0, 0); cue('grenade_bounce', to); fx.dirt(to);
        } else if (e.kind === 'punted') {
            const g = bombs.get(e.id); if (!g) return;
            cue('kick', g.position.toArray()); const a = g.position.toArray(), b = lie(e.steps.at(-1));
            await fly(g, a, b, 0.5, 0.16 + 0.07 * e.steps.length, (u) => { g.rotation.set(u * 14, 0, u * 6); }); g.rotation.set(0, 0, 0); cue('grenade_bounce', b);
        } else if (e.kind === 'blast' && e.bomb) { const g = bombs.get(e.bomb); if (g) { dropMesh(g); bombs.delete(e.bomb); } }
        else if (e.kind === 'threw') { const g = drawn(e.what === 'grenade' ? grenadeModel() : bottleModel()).group; g.scale.setScalar(1.5); scene.add(g); cue('swing', from); await fly(g, from ?? lie(e.cell), lie(e.cell), 1.5, 0.5, (u) => { g.rotation.set(u * 10, 0, u * 4); if (e.what !== 'grenade') fx.burn(g.position.toArray().map((v, i) => v - (i === 1 ? 0.4 : 0))); }); dropMesh(g); }
        else if (e.kind === 'smashed') { const p = lie(e.cell); cue('block_glass', p); cue('fire_light', p); fx.flare(p); }
    }
    function sync(stage) {
        if (!stage?.works) return;
        for (const k of new Set([...Object.keys(now), ...Object.keys(stage.works)])) { const a = now[k], b = stage.works[k]; if (JSON.stringify(a) !== JSON.stringify(b)) set(k, b ? { ...b } : null); }
        for (const h of stage.houses ?? []) if (!h.roof && roofs.has(h.id)) dropRoof(h.id);
        for (const b of stage.bombs ?? []) if (!bombs.has(b.id)) { const g = bombMesh(); g.position.set(...lie(b.at)); bombs.set(b.id, g); }
        for (const [id, g] of bombs) if (!stage.bombs?.some(b => b.id === id)) { dropMesh(g); bombs.delete(id); }
    }
    function again() {
        for (const k of new Set([...Object.keys(now), ...Object.keys(first)])) if (JSON.stringify(now[k]) !== JSON.stringify(first[k])) set(k, first[k] ? { ...first[k] } : null);
        for (const o of falling) dropMesh(o.g); falling.length = 0;
        for (const g of bombs.values()) dropMesh(g); bombs.clear();
        for (const h of house.values()) if (!roofs.has(h.id)) { roofs.set(h.id, h); dirty.add(h.id); }
        showHouses();
    }
    again();
    return {
        show, sync, again,
        begin() { if (inFight) return; for (const o of cells.values()) if (o.solid) take(o.solid); inFight = true; },
        end() { if (!inFight) return; inFight = false; for (const o of cells.values()) if (o.solid) put(o.solid); for (const g of bombs.values()) dropMesh(g); bombs.clear(); },
        at(at, far) {
            const close = (x, z) => Math.hypot(x - at[0], z - at[1]) <= far;
            return { works: Object.fromEntries(Object.entries(now).filter(([k]) => close(...k.split(',').map(Number)))), houses: [...house.values()].filter(h => close(h.x0, h.z0)).map(h => ({ ...h, roof: roofs.has(h.id) })) };
        },
        shut: (x, z) => { const w = now[`${x},${z}`]; return w?.k === 'wall' && !w.win && !broken(w); },   // (whether one cannot see through there)
        near: (at, far) => Object.entries(now).filter(([, w]) => w.k === 'wall' && !broken(w)).map(([k]) => mid(k.split(',').map(Number))).filter(c => Math.hypot(c[0] - at[0], c[1] - at[1]) < far),
        bombAt: (id) => bombs.get(id)?.position.toArray() ?? null,
        solids: () => (inFight ? [] : [...cells.values()].filter(o => o.solid).map(o => o.solid)),
        state: () => ({ now, roofs: [...roofs.keys()], bombs: [...bombs.keys()] }),
        frame(seconds, inside = []) {
            if (dirty.size) showHouses();
            for (const [id, o] of shown) {
                const h = house.get(id), under = roofs.has(id) && inside.some(p => p[0] > h.x0 - 0.2 && p[0] < h.x1 + 1.2 && p[1] > h.z0 - 2.2 && p[1] < h.z1 + 1.2), want = under ? 0.05 : 1;   // (…or behind it, from where one looks)
                if (Math.abs(o.clear - want) > 0.005) { o.clear += (want - o.clear) * Math.min(1, seconds * 7); o.skin.opacity = o.clear; o.skin.transparent = o.clear < 0.99; o.skin.depthWrite = o.clear > 0.9; }
            }
            for (let i = falling.length - 1; i >= 0; i--) {
                const f = falling[i]; f.t += seconds; if (f.t < 0) continue;
                const g = f.g;
                if (g.position.y > f.floor) { f.v[1] -= 13 * seconds; g.position.x += f.v[0] * seconds; g.position.y = Math.max(f.floor, g.position.y + f.v[1] * seconds); g.position.z += f.v[2] * seconds; g.rotation.x += f.spin[0] * seconds; g.rotation.y += f.spin[1] * seconds; g.rotation.z += f.spin[2] * seconds; }
                else { f.lies += seconds; if (f.lies > 1.2) { g.position.y = f.floor - (f.lies - 1.2) * 0.5; f.floor = Math.min(f.floor, g.position.y); } if (f.lies > 3) { dropMesh(g); falling.splice(i, 1); } }
            }
            for (const o of [...flying]) {
                o.t += seconds; const u = Math.min(1, o.t / o.seconds);
                o.object.position.set(...o.from.map((v, i) => v + (o.to[i] - v) * u + (i === 1 ? 4 * o.high * u * (1 - u) : 0))); o.each?.(u);
                if (u >= 1) { flying.delete(o); o.done(); }
            }
            const beat = Math.sin(performance.now() / 90) > 0; for (const g of bombs.values()) g.userData.lamp.visible = beat;
        },
    };
}
