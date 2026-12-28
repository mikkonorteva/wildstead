// The Lantern on the screen (its rules: lantern.js): a court of squares with bits of old wall in it, a heap of crates, two
// beams and four buttons. One points at a square; however one gets up there is right.
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { lamp } from '../lamps.js';
import { stageOf, glow } from './stage.js';
import * as R from './lantern.js';

const CELL = 1.3, HALF = CELL * R.SIZE / 2, S = R.STEP, KEPT = 'wildstead.lantern', STONE = 0xb9b4a8, CRATE = 0xc79a5e, BEAM = 0x9a6b42;
export function lanternView(c) {
    const T = stageOf('lantern', c), mid = (u) => (u + 0.5) * CELL - HALF, [lu, lv] = R.LANTERN, cellAt = (x, z) => [Math.floor((x + HALF) / CELL), Math.floor((z + HALF) / CELL)], within = ([u, v]) => u >= 0 && v >= 0 && u < R.SIZE && v < R.SIZE;
    {
        const k = kit(['solid']), r = rng(17), h = CELL / 2;
        for (let v = 0; v < R.SIZE; v++) for (let u = 0; u < R.SIZE; u++) {
            const x = mid(u), z = mid(v), n = R.base(u, v); k.box(x - h + 0.03, -0.1, z - h + 0.03, x + h - 0.03, 0.05, z + h - 0.03, shade(0xcfc9b8, 0.92 + ((u + v) % 2) * 0.1), { bevel: 0.02 });
            if (u === lu && v === lv) { for (let i = 0; i < n; i++) k.box(x - h + 0.14, i * S, z - h + 0.14, x + h - 0.14, (i + 1) * S - 0.02, z + h - 0.14, shade(0x8f95a0, 0.94 + r() * 0.12), { bevel: 0.05 }); k.box(x - h + 0.05, n * S, z - h + 0.05, x + h - 0.05, n * S + 0.12, z + h - 0.05, 0xe3dcc8, { bevel: 0.03 }); continue; }
            for (let i = 0; i < n; i++) for (const s of [-1, 1]) k.box(x + (s < 0 ? -h + 0.03 : (i % 2) * 0.2 - 0.08), i * S, z - h + 0.03, x + (s < 0 ? (i % 2) * 0.2 - 0.1 : h - 0.03), (i + 1) * S - 0.015, z + h - 0.03, shade(STONE, 0.86 + r() * 0.18), { bevel: 0.05 });
            if (n) k.box(x - 0.3, n * S - 0.02, z - 0.35, x + 0.15, n * S + 0.03, z + 0.2, 0x6f9a45, { bevel: 0.01 });
        }
        T.add(k);
        const heap = kit(['solid']); for (const [x, y, z] of [[0, 0, 0], [1.05, 0, 0.1], [0.5, 0.46, 0]]) heap.box(x - 0.5, y, z - 0.45, x + 0.5, y + 0.44, z + 0.45, shade(CRATE, 0.9 + y * 0.3), { bevel: 0.03 }); T.add(heap, [HALF + 1.6, 0, HALF - 1]); T.solid(HALF + 1.1, HALF - 1.5, HALF + 3.2, HALF - 0.5, 1);
    }
    const top = R.PILLAR * S, light = lamp(0xffc46a, 0, 26, 1.2); light.position.set(...T.at(mid(lu), top + 0.8, mid(lv))); T.group.add(light);
    const pane = glow(0x3a4046); { const k = kit(['solid']); k.lathe([[0.12, 0.3], [0.2, 0.3], [0.24, 0.2]], 0x33353a, { n: 8, end: true }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; k.rod([Math.cos(a) * 0.24, 0.2, Math.sin(a) * 0.24], [Math.cos(a) * 0.24, 0.9, Math.sin(a) * 0.24], 0.025, 0x33353a); } k.lathe([[0.9, 0.36], [1.08, 0.16], [1.12, 0.05]], 0x33353a, { n: 8, start: true, end: true }); T.add(k, [mid(lu), top, mid(lv)]); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.64, 10), pane); m.position.set(...T.at(mid(lu), top + 0.55, mid(lv))); T.group.add(m); }
    // somebody else's lantern, far out: it answers
    const far = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), glow(0xffd98a)); far.position.set(...T.at(-26, 5, -170)); far.visible = false; T.group.add(far);
    T.lamp([-HALF - 1.2, 0, HALF + 0.4]);
    const model = (kind) => { const k = kit(['solid']); if (kind === 'crate') { const h = CELL / 2 - 0.05; k.box(-h, 0, -h, h, S - 0.02, h, CRATE, { bevel: 0.03 }); for (const s of [-1, 1]) { k.box(s * (h - 0.1) - 0.09, 0.02, -h - 0.015, s * (h - 0.1) + 0.09, S - 0.04, h + 0.015, shade(CRATE, 0.78)); k.box(-h + 0.05, S - 0.03, s * (h - 0.1) - 0.09, h - 0.05, S, s * (h - 0.1) + 0.09, shade(CRATE, 0.82)); } } else { const l = CELL * 1.5 - 0.06; k.box(-l, 0.06, -0.52, l, S - 0.01, 0.52, BEAM, { bevel: 0.04 }); for (const s of [-1, 1]) k.box(s * l - 0.03, 0.09, -0.46, s * l + 0.03, S - 0.05, 0.46, 0xd9bb8a); for (const s of [-0.24, 0.12]) k.box(-l + 0.1, S - 0.015, s, l - 0.1, S + 0.002, s + 0.05, shade(BEAM, 0.8)); } return k; };
    const put = (kind) => { const g = drawn(model(kind)).group; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
    const heap = new THREE.Group(); T.group.add(heap);
    const ghosts = Object.fromEntries(['crate', 'beam'].map(kind => { const g = new THREE.Group(), stuff = glow(0x7fe08a, 0.55), l = kind === 'crate' ? CELL - 0.06 : CELL * 3 - 0.06; const m = new THREE.Mesh(new THREE.BoxGeometry(l, S, kind === 'crate' ? CELL - 0.06 : 1.06), stuff); m.position.y = S / 2; g.add(m); g.visible = false; T.group.add(g); return [kind, { g, stuff }]; }));
    const here = new THREE.Mesh(new THREE.PlaneGeometry(CELL - 0.1, CELL - 0.1).rotateX(-Math.PI / 2), glow(0xff8a6a, 0.6)); here.visible = false; T.group.add(here);
    let pieces = [], h = R.heights(pieces), tool = 'walk', way = 0, over = null, inside = false, told = false, best = null, lit = T.solved(), answer = 0, solids = [], busy = false;
    try { best = +localStorage.getItem(KEPT) || null; } catch { /* not kept here */ }
    const solidsOf = () => { const o = []; for (let v = 0; v < R.SIZE; v++) for (let u = 0; u < R.SIZE; u++) { const n = R.heightAt(h, u, v); if (n) o.push(T.box(mid(u) - CELL / 2, mid(v) - CELL / 2, mid(u) + CELL / 2, mid(v) + CELL / 2, n * S)); } return o; };
    const spot = (list, p) => { const q = R.cellsOf(p), f = R.heights(list); return Math.max(...q.map(a => R.heightAt(f, ...a))); };   // (how high what is put there lies)
    function build() {
        h = R.heights(pieces); for (const s of solids) c.take(s); solids = solidsOf(); for (const s of solids) c.put(s);
        heap.clear(); pieces.forEach((p, i) => { const g = put(p.kind), y = spot(pieces.slice(0, i), p) * S; g.position.set(...T.at(mid(p.at[0]), y + (y ? 0 : 0.05), mid(p.at[1]))); if (p.kind === 'beam' && p.way) g.rotation.y = Math.PI / 2; heap.add(g); }); fresh();
    }
    // ---------- the four buttons ----------
    const bar = Object.assign(document.createElement('div'), { id: 'lantern-bar' }); bar.innerHTML = '<style>#lantern-bar { position: fixed; top: 38%; left: 14px; transform: translateY(-50%); z-index: 15; display: none; flex-direction: column; gap: 6px; padding: 7px; border-radius: 12px; background: rgba(8, 13, 20, 0.82); max-width: calc(100vw - 16px); } #lantern-bar.on { display: flex; } #lantern-bar button { min-height: 44px; min-width: 116px; padding: 6px 14px; white-space: nowrap; color: #fff3d6; background: rgba(8, 13, 20, 0.82); border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 9px; font: 600 15px/1.2 var(--read); cursor: pointer; } #lantern-bar button.on { outline: 2px solid #ffc94d; background: rgba(255, 201, 77, 0.22); } @media (max-width: 760px) and (orientation: portrait) { #lantern-bar { top: auto; bottom: 192px; left: 8px; transform: none; flex-direction: row; } #lantern-bar button { min-width: 0; padding: 4px 10px; font-size: 13px; } } @media (max-height: 500px) { #lantern-bar { top: 34%; padding: 4px; gap: 3px; } #lantern-bar button { min-height: 38px; min-width: 96px; padding: 3px 9px; font-size: 13px; } }</style>';
    document.body.append(bar); const TOOLS = [['walk', 'Walk'], ['crate', 'Crate'], ['beam', 'Beam'], ['take', 'Take back']];
    const buttons = TOOLS.map(([id]) => { const b = Object.assign(document.createElement('button'), { type: 'button' }); b.addEventListener('click', (e) => { e.stopPropagation(); if (id === 'beam' && tool === 'beam') way = 1 - way; tool = id; aimed(null); fresh(); }); bar.append(b); return b; });
    const left = (kind) => (kind === 'crate' ? R.CRATES : R.BEAMS) - pieces.filter(p => p.kind === kind).length;
    function fresh() { TOOLS.forEach(([id, name], i) => { buttons[i].textContent = id === 'crate' ? `${name} × ${left('crate')}` : id === 'beam' ? `${name} × ${left('beam')}${tool === 'beam' ? '  ⟲' : ''}` : name; buttons[i].classList.toggle('on', tool === id); }); }
    // ---------- pointing ----------
    const caster = new THREE.Raycaster(), nd = new THREE.Vector2();
    function cellOf(e) {   // the square one points at: the nearest of all the columns the line goes into
        const r = c.canvas.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); caster.setFromCamera(nd, c.camera());
        const o = caster.ray.origin, d = caster.ray.direction, O = [o.x - T.X, o.y - T.Y, o.z - T.Z], D = [d.x, d.y, d.z]; let best_ = null;
        for (let v = 0; v < R.SIZE; v++) for (let u = 0; u < R.SIZE; u++) {
            const lo = [mid(u) - CELL / 2, -0.2, mid(v) - CELL / 2], hi = [mid(u) + CELL / 2, R.heightAt(h, u, v) * S + (u === lu && v === lv ? 1.2 : 0.05), mid(v) + CELL / 2]; let a = 0, b = 1e9;
            for (let i = 0; i < 3; i++) { const p = (lo[i] - O[i]) / D[i], q = (hi[i] - O[i]) / D[i]; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); }
            if (a < b && (!best_ || a < best_.a)) best_ = { a, cell: [u, v] };
        }
        return best_?.cell ?? null;
    }
    const mine = () => { const one = T.local(); if (!one) return null; const q = cellAt(one.x, one.z); return within(q) ? q : null; };
    const piece = (at) => ({ kind: tool, at, ...(tool === 'beam' ? { way } : {}) });
    function aimed(cell) {
        over = cell; for (const g of Object.values(ghosts)) g.g.visible = false; here.visible = false; if (!cell || busy) return;
        if (tool === 'crate' || tool === 'beam') { const p = piece(cell), g = ghosts[tool], ok = R.cellsOf(p).every(within), why = R.whyNot(pieces, p, mine()); g.stuff.color.set(why ? 0xff6a4a : 0x7fe08a); g.g.position.set(...T.at(mid(cell[0]), (ok ? spot(pieces, p) : R.heightAt(h, ...cell)) * S + 0.03, mid(cell[1]))); g.g.rotation.y = way && tool === 'beam' ? Math.PI / 2 : 0; g.g.visible = true; }
        if (tool === 'take') { const i = R.topAt(pieces, ...cell); if (i >= 0) { here.position.set(...T.at(mid(cell[0]), R.heightAt(h, ...cell) * S + 0.04, mid(cell[1]))); here.visible = true; } }
    }
    // on foot, square by square, never more than a step up
    function walkTo(cell, then = null) {
        const from = mine(), k = (q) => q[1] * R.SIZE + q[0], came = new Map(), q = [];
        if (from) { came.set(k(from), null); q.push(from); } else { const one = T.local(), edge = []; for (let i = 0; i < R.SIZE; i++) for (const e of [[i, 0], [i, R.SIZE - 1], [0, i], [R.SIZE - 1, i]]) if (R.heightAt(h, ...e) <= 1) edge.push(e); edge.sort((a, b) => Math.hypot(mid(a[0]) - one.x, mid(a[1]) - one.z) - Math.hypot(mid(b[0]) - one.x, mid(b[1]) - one.z)); for (const e of edge.slice(0, 1)) { came.set(k(e), null); q.push(e); } }
        while (q.length && !came.has(k(cell))) { const a = q.shift(); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const b = [a[0] + x, a[1] + y]; if (!within(b) || came.has(k(b)) || (b[0] === lu && b[1] === lv) || R.heightAt(h, ...b) > R.heightAt(h, ...a) + 1) continue; came.set(k(b), a); q.push(b); } }
        if (!came.has(k(cell))) return false;
        const pts = []; for (let a = cell; a; a = came.get(k(a))) pts.unshift([T.X + mid(a[0]), T.Z + mid(a[1])]);
        if (from && pts.length > 1) pts.shift(); c.along(pts, then); return true;
    }
    function lightIt() {
        const q = mine();
        if (lit) { c.mutter('It is burning. Somebody has seen it.'); return; }
        if (q && R.canLight(h, ...q)) { done(); return; }
        const ok = [...R.reached(h)].map(k => [k % R.SIZE, Math.floor(k / R.SIZE)]).find(a => R.canLight(h, ...a));
        if (ok && walkTo(ok, () => { const a = mine(); if (a && R.canLight(h, ...a)) done(); })) return;
        c.mutter('Too high. I would have to stand right beside it, with the ledge about at my elbow.');
    }
    function done() {
        lit = true; answer = 2.6; const n = pieces.filter(p => p.kind === 'crate').length, first = best === null || n < best; c.cue('brazier_light');
        if (first) { best = n; try { localStorage.setItem(KEPT, String(n)); } catch { /* not kept here */ } }
        T.solve(`It burns. After a while, far out to the north, another one is lit. You used ${n} crates${n > R.PAR ? ` (it can be done with ${R.PAR})` : ' — nobody can do it with fewer'}.`, { coins: 60, things: { 'f.lamp': 1, 'f.crates': 2 } }, 'a floor lantern, two crates and 60 coins');
    }
    function act(cell) {
        if (cell[0] === lu && cell[1] === lv) { lightIt(); return; }
        if (tool === 'walk') { if (!walkTo(cell)) c.mutter('I cannot get up there. One crate is as high as I can step.'); return; }
        if (tool === 'take') { const i = R.topAt(pieces, ...cell), q = mine(); if (i < 0) { c.mutter(pieces.some(p => R.cellsOf(p).some(a => a[0] === cell[0] && a[1] === cell[1])) ? 'There is something lying on it.' : 'Nothing of mine there.'); return; } if (q && R.cellsOf(pieces[i]).some(a => a[0] === q[0] && a[1] === q[1])) { c.mutter('I am standing on it.'); return; } pieces = pieces.filter((_, k) => k !== i); c.cue('block_remove'); build(); aimed(cell); return; }
        const p = piece(cell), why = R.whyNot(pieces, p, mine()); if (why) { c.cue('ui_denied'); c.mutter(why); return; }
        pieces = [...pieces, p]; c.cue('block_wood'); build(); aimed(cell);
    }
    let down = null; const ours = (e) => inside && e.target === c.canvas && !c.first();
    addEventListener('pointermove', (e) => { if (inside && e.target === c.canvas && !e.buttons) aimed(tool === 'walk' ? null : cellOf(e)); }, true);
    addEventListener('pointerdown', (e) => { down = ours(e) && e.button === 0 ? [e.clientX, e.clientY] : null; if (e.pointerType === 'touch') for (const g of Object.values(ghosts)) g.g.visible = false; }, true);
    addEventListener('pointerup', (e) => { if (!down || !ours(e)) return; const still = Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 7; down = null; const cell = still && cellOf(e); if (!cell) return; c.unclick(); act(cell); if (e.pointerType === 'touch') aimed(null); }, true);
    build();
    return T.outside({
        solids: () => solids,
        still: () => inside,   // (no jumping there, nor climbing: see main.js)
        frame(seconds, now, one) {
            const was = inside; inside = !!one && Math.abs(one.x) < HALF + 2.2 && Math.abs(one.z) < HALF + 2.2; bar.classList.toggle('on', inside && !c.first());
            if (inside && !was) { T.view(0, -0.3, 25, { up: 0.82, back: 0.66 }); if (!told) { told = true; c.notice('A lantern, not lit, on a pillar. A heap of crates and two beams. A card: “Guests are asked not to climb.” It does not say anything about building.'); } }
            if (!inside && was) { aimed(null); tool = 'walk'; fresh(); }
            pane.color.lerp(new THREE.Color(lit ? 0xffd98a : 0x3a4046), Math.min(1, seconds * 3)); light.intensity += ((lit ? 30 + Math.sin(now * 9) * 2 : 0) - light.intensity) * Math.min(1, seconds * 3);
            if (lit) { answer = Math.max(0, answer - seconds); far.visible = answer === 0; far.scale.setScalar(1 + Math.sin(now * 2.2) * 0.12); }
        },
        targets() {
            T.target('lantern', 'A lantern', [mid(lu), 0, mid(lv)], 0.6, top + 1.1, [['Light it', lightIt]], lit ? 'It is burning. Far out, so is another.' : 'A lantern on a pillar, not lit. Somebody has gone to some trouble to put it out of reach.');
            T.target('heap', 'A heap of crates', [HALF + 2.1, 0, HALF - 1], 1, 1, [['Take everything back and begin again', () => { const q = mine(); if (q) { c.mutter('Not while I am standing in there.'); return; } pieces = []; build(); c.cue('block_remove'); }], ['Look at the heap', () => c.notice(`Crates, and beams three squares long. A beam wants to lie on both its ends, or on its middle.${best ? ` Your best: ${best} crates.` : ''}`)]], `Crates and beams, stencilled: PROPERTY OF NOBODY IN PARTICULAR.${best ? ` My best is ${best} crates.` : ''}`);
        },
        debug: { pieces: () => pieces, act, set: (t, w = way) => { tool = t; way = w; fresh(); }, heights: () => h, mine, cellAt: (u, v) => T.at(mid(u), R.heightAt(h, u, v) * S, mid(v)), lightIt, best: () => best },
    });
}
