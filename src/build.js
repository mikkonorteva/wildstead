// One's own house: a free plot chosen, the outline of the house drawn on it, and the house built of that outline
// by the same generator that builds every other (core/buildings.js). A house is data, no more: its plot, its outline,
// how high it is and a number its looks are drawn from.
//
//   { plot, outline: [[x, z], …], height, seed, at, link, base?, foot?, door? }
//     door: which way its door looks, [x, z] (Mikko 30.11.2026: "voiko oven suuntaa määrittää") — the wall that looks
//     most that way has it; none: the one on the street, or the longest (core/buildings.js frontOf)
//     base: how high its floor stands (on a homestead out in the country: the ground's highest under it — main.js
//     standOf); foot: how far the ground falls away under it at its lowest (a footing of stone is built down to it)
//     at: when it was first built (of two on one plot, the earlier stands); link: an address its door leads to —
//     for now the owner's own space in Kuukan, pasted in — or none
//
// Where it is kept: in the village's register (register.js) — a few numbers in the owner's own part of what the app
// keeps in its space, and no file anywhere. Removing the house removes them: nothing of it is left. It stands
// whether its owner is there or not, and everyone who has the village open sees it change.
//
//   const builder = houseBuilder({ net, plots, scene, registry, layer, button, linkInput, groundAt, project, focus, notice, changed })
//                   registry: a promise of the register; layer: the element its handles and door plates are put in;
//                   button: the one that begins it (it says what it would do); linkInput: where the link is written;
//                   focus(plot): the view brought to a plot; notice(text): something its person should be told;
//                   dressed(standing): the houses that are someone's as they now stand — [{ owner, name, house, own, id, plate }], plate the element over each;
//                   groundAt(event) → [x, z] | null; project([x, y, z]) → [px, py] | null;
//                   changed(final): the houses are not as they were — final: for good (not in the middle of a drag)
//   builder.ready            a promise: one's kept house has been looked for, and stands if there was one
//   builder.mine()           → one's house, or null
//   builder.choose()         the free plots offered; builder.start(plotId) the house begun on one, or one's own taken up again
//   builder.done(), cancel(), remove(), floors(n), relook()
//   builder.update()         each frame: its handles put where they are on the screen
import * as THREE from 'three';
import { area2 } from './core/mesh.js';

const FLOORS = [3.6, 6.4], STEP = 0.5, MARGIN = 1, LEAST = 12, MOST = 16;   // how high a house of one floor and of two is, metres; the grid its corners keep to; how far from the edge of its plot it stays; its least area, m²; its most corners

const within = (o, x, z) => { let inside = false; for (let i = 0, j = o.length - 1; i < o.length; j = i++) if ((o[i][1] > z) !== (o[j][1] > z) && x < o[i][0] + (o[j][0] - o[i][0]) * (z - o[i][1]) / (o[j][1] - o[i][1])) inside = !inside; return inside; };
const toEdge = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); };
const cross = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
// Whether an outline is one a house can be built of: no side of it across another, and room enough in it.
function sound(outline) {
    const n = outline.length;
    if (n < 3 || n > MOST || Math.abs(area2(outline)) / 2 < LEAST) return false;
    for (let i = 0; i < n; i++) {
        if (Math.hypot(outline[i][0] - outline[(i + 1) % n][0], outline[i][1] - outline[(i + 1) % n][1]) < STEP * 0.9) return false;
        for (let j = i + 2; j < n; j++) if ((j + 1) % n !== i && cross(outline[i], outline[(i + 1) % n], outline[j], outline[(j + 1) % n])) return false;
    }
    return true;
}

// A link a door may lead to: an https address — in Kuukan, one of Kuukan's own (a space), where the browser says which that is.
const HOME = (() => { try { return window.kuukan ? location.ancestorOrigins?.[0] || null : null; } catch { return null; } })();
export function linkOf(text) {
    try {
        const u = new URL(String(text ?? '').trim());
        if (u.protocol !== 'https:' && !(u.protocol === 'http:' && u.hostname === 'localhost')) return null;
        if (HOME && u.origin !== HOME) return null;
        return u.href.length <= 300 ? u.href : null;
    } catch { return null; }
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function houseBuilder({ pay = async () => true, net, plots: plotsAt, scene, registry, layer, button, linkInput, groundAt, project, focus, notice, dressed, changed: tell, standOf = () => ({ base: 0, foot: 0 }), key = 'house' }) {   // key: the part of the register its house is kept under — 'house' (the village's), 'homestead' (one's ground out in the country): two houses, one of each
    const housesOf = () => new Map([...register.people()].filter(([, p]) => p.data?.[key]).map(([id, p]) => [id, { name: p.name, house: p.data[key] }]));
    const putMine = (house) => register.set({ [key]: house ?? null });
    // (plots: the village's — or a function, asked each time: the village's and the homesteads', each { id, outline, own? })
    const plotsNow = () => (typeof plotsAt === 'function' ? plotsAt() : plotsAt);
    let register = null, saving = 0;
    let mine = null, mineId = null, mode = null, draft = null, before = null, grip = null;
    const theirs = new Map();   // owner → { house, id, name }

    const plotOf = (id) => plotsNow().find(p => p.id === id) ?? null;
    const inPlot = (plot, p) => within(plot.outline, p[0], p[1]) && plot.outline.every((a, i) => toEdge(p, a, plot.outline[(i + 1) % plot.outline.length]) >= MARGIN - 1e-6);
    const valid = (house) => {
        const plot = house && plotOf(house.plot);
        return !!plot && Array.isArray(house.outline) && house.outline.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && inPlot(plot, p))
            && sound(house.outline) && FLOORS.includes(house.height) && Number.isFinite(house.seed)
            && (house.at == null || Number.isFinite(house.at)) && (house.link == null || linkOf(house.link) === house.link) && (house.base == null || Number.isFinite(house.base)) && (house.foot == null || Number.isFinite(house.foot))
            && (house.door == null || (Array.isArray(house.door) && house.door.length === 2 && house.door.every(Number.isFinite)));
    };
    const taken = (plot) => mine?.plot === plot.id || [...theirs.values()].some(t => t.house.plot === plot.id);
    // The old houses the village began with stand only where nobody has built: one makes way for whoever builds on its
    // plot, and is back if they take their house away. (plot.old: what it was; plot.building: its id while it stands.)
    function settle() {
        const used = new Set([draft?.plot, mine?.plot, ...[...theirs.values()].map(t => t.house.plot)]);
        for (const plot of plotsNow()) {
            if (plot.building != null && !plot.old) { const b = net.buildings.get(plot.building); if (b) plot.old = { outline: b.outline.map(p => [...p]), height: b.height }; }
            if (!plot.old) continue;
            if (used.has(plot.id) && plot.building != null) { net.removeBuilding(plot.building); plot.building = null; }
            else if (!used.has(plot.id) && plot.building == null) plot.building = net.addBuilding(plot.old.outline.map(p => [...p]), plot.old.height).id;
        }
    }
    const changed = (final) => { settle(); tell(final); };
    const put = (house) => net.addBuilding(house.outline, house.height, { style: { kind: 'house', seed: house.seed, ...(house.plot?.startsWith?.('claim:npc.') ? { resident: house.plot.slice(10) } : {}), ...(house.door ? { front: house.door } : {}) }, base: house.base ?? 0, foot: house.foot ?? 0 }).id;
    const copy = (house) => ({ plot: house.plot, outline: house.outline.map(p => [...p]), height: house.height, seed: house.seed, at: house.at ?? 0, link: house.link ?? null, ...(house.base ? { base: house.base } : {}), ...(house.foot ? { foot: house.foot } : {}), ...(house.door ? { door: [...house.door] } : {}) });
    const stand = (house) => { if (!plotOf(house.plot)?.homestead) { delete house.base; delete house.foot; return house; } const s = standOf(house.outline); if (s.base) house.base = s.base; else delete house.base; if (s.foot > 0.05) house.foot = s.foot; else delete house.foot; return house; };   // (on a homestead: on the ground as it lies there)

    // One's house as it now is — or that there is none — put in the register.
    async function keep() {
        saving++;
        try { await putMine(mine ? copy(mine) : null); if (mine && !register.lasting) notice('This house stands only until you close the village: open it from a space, signed in, to keep it.'); }
        catch (err) { notice('The house was not kept: ' + (err?.message ?? 'it could not be saved')); }
        finally { saving--; }
        sync();
    }
    // The village made to be what the register says: every plot's house its earliest builder's.
    function sync() {
        if (!register) return;
        const all = housesOf(), won = new Map(), me = register.me;   // won: plot → owner
        for (const [owner, { house }] of all) {
            if (!valid(house)) continue;
            const had = won.get(house.plot), other = had && all.get(had).house, at = house.at ?? 0;
            if (!had || at < (other.at ?? 0) || (at === (other.at ?? 0) && owner < had)) won.set(house.plot, owner);
        }
        let moved = false;
        for (const [owner, t] of theirs) if (won.get(t.house.plot) !== owner || !same(copy(all.get(owner).house), t.house)) { net.removeBuilding(t.id); theirs.delete(owner); moved = true; }
        if (mode === 'edit' && !before && won.has(draft.plot) && won.get(draft.plot) !== me) {   // built on while one was still drawing
            if (mineId !== null) net.removeBuilding(mineId);
            mineId = null; end(); moved = true;
            notice('Someone built on that plot just now — choose another.');
        }
        for (const [plot, owner] of won) {
            if (owner === me || theirs.has(owner)) continue;
            const kept = copy(all.get(owner).house);
            theirs.set(owner, { house: kept, id: put(kept), name: all.get(owner).name });
            moved = true;
        }
        if (mode !== 'edit' && !saving) {
            const kept = me ? all.get(me)?.house : null, stands = kept && valid(kept) && won.get(kept.plot) === me ? copy(kept) : null;
            // (taken from the register only when somebody else has the plot: never because it cannot be read as sound just now —
            // a homestead's plot is not known until its claim has been read, and a house thrown away then was lost for good: Mikko 30.11.2026)
            if (kept && !stands && valid(kept) && won.has(kept.plot) && won.get(kept.plot) !== me && !(key === 'house' && String(kept.plot).startsWith('claim:'))) { putMine(null)?.catch?.(() => {}); notice('Someone built on that plot just before you — choose another.'); }
            if (!same(stands, mine)) { if (mineId !== null) net.removeBuilding(mineId); mine = stands; mineId = mine ? put(mine) : null; moved = true; }
        }
        if (moved) changed(true);
        if (mode === 'choose') offer();
        plates(); say();
    }
    const ready = registry.then((r) => { register = r; r.on(sync); sync(); });

    // ---------- on the screen ----------
    const el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
    const lines = new THREE.Group();
    scene.add(lines);
    const low = () => (draft?.base ?? 0);   // (the ground a house being drawn stands on: its lines and handles are up there with it)
    const lineOf = (outline, color) => {
        const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(outline.flatMap(p => [p[0], low() + 0.08, p[1]]), 3));
        const line = new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true, opacity: 0.95 }));
        line.renderOrder = 11;
        return line;
    };
    // The door plates: over every house that is someone's, whose it is — and, where it has a link, the way in.
    let plated = [], standing = [];   // [{ el, at }]; [{ owner, name, house, own, id, plate }]
    function plates() {
        for (const p of plated) p.el.remove();
        plated = []; standing = [];
        const one = (house, name, own, owner, id) => {
            const c = house.outline.reduce((s, p) => [s[0] + p[0] / house.outline.length, s[1] + p[1] / house.outline.length], [0, 0]);
            const e = el('div', 'plate' + (own ? ' own' : ''), own ? 'My house' : name);
            if (house.link) { const go = el('button', 'plate-go', 'Visit'); go.type = 'button'; go.addEventListener('click', () => window.open(house.link, '_blank', 'noopener')); e.append(go); }
            layer.append(e);
            plated.push({ el: e, at: [c[0], (house.base ?? 0) + house.height + 1.4, c[1]] });
            standing.push({ owner, name, house, own, id, plate: e });
        };
        for (const [owner, t] of theirs) one(t.house, t.name, false, owner, t.id);
        if (mine && mode !== 'edit') one(mine, '', true, register?.me ?? 'me', mineId);
        dressed?.(standing);
    }
    let marks = [];   // [{ el, at: [x, y, z] }]: what is put over a place of the village
    const clear = () => { for (const m of marks) m.el.remove(); marks = []; for (const l of [...lines.children]) { l.geometry.dispose(); lines.remove(l); } };
    const mark = (e, at) => { layer.append(e); marks.push({ el: e, at }); return e; };
    const say = () => {
        button.textContent = mode ? 'Cancel' : mine ? 'My house' : 'Build a house';
        document.body.classList.toggle('building', mode === 'edit');
        document.body.classList.toggle('choosing', mode === 'choose');
        document.body.classList.toggle('housed', !!mine || (mode === 'edit' && !!before));
        for (const b of document.querySelectorAll('[data-floors]')) b.classList.toggle('on', !!draft && FLOORS[Number(b.dataset.floors) - 1] === draft.height);
    };

    // The free plots, each with a button on it.
    function offer() {
        clear();
        for (const plot of plotsNow()) {
            if (taken(plot) || (plot.homestead && !plot.own)) continue;   // (the village's free plots — and one's own homestead)
            lines.add(lineOf(plot.outline, 0xffc531));
            const c = plot.outline.reduce((s, p) => [s[0] + p[0] / plot.outline.length, s[1] + p[1] / plot.outline.length], [0, 0]);
            mark(el('button', 'plot-pick', plot.homestead ? 'Build on your homestead' : 'Build here'), [c[0], (plot.homestead ? standOf(plot.outline).base : 0) + 0.5, c[1]]).addEventListener('click', () => start(plot.id));
        }
        changed(false);
    }

    // The plot's own two ways — along its front, and in from it — and the grid of them its corners keep to.
    function frameOf(plot) {
        const [a, b, , d] = plot.outline, long = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
        let v = [-u[1], u[0]];
        if (v[0] * (d[0] - a[0]) + v[1] * (d[1] - a[1]) < 0) v = [-v[0], -v[1]];
        return { long, at: (s, t) => [a[0] + u[0] * s + v[0] * t, a[1] + u[1] * s + v[1] * t],
            snap: (p) => { const s = Math.round(((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / STEP) * STEP, t = Math.round(((p[0] - a[0]) * v[0] + (p[1] - a[1]) * v[1]) / STEP) * STEP; return [a[0] + u[0] * s + v[0] * t, a[1] + u[1] * s + v[1] * t]; } };
    }
    // A house to begin with: a rectangle in the middle of the plot's front, as large as fits of a few sizes.
    function firstOutline(plot) {
        const f = frameOf(plot), mid = Math.round(f.long / 2 / STEP) * STEP, deepIn = plot.centred ? Math.hypot(plot.outline[2][0] - plot.outline[1][0], plot.outline[2][1] - plot.outline[1][1]) : 0;
        for (const [wide, deep, front] of [[8, 6, 4], [7, 5, 3.5], [6, 5, 3], [5, 4, 2.5], [4, 3, 2]]) {
            const back = plot.centred ? Math.round((deepIn - deep) / 2 / STEP) * STEP : front;   // (centred: in the middle of its ground, not at the front of it)
            const o = [f.at(mid - wide / 2, back), f.at(mid + wide / 2, back), f.at(mid + wide / 2, back + deep), f.at(mid - wide / 2, back + deep)];
            if (o.every(p => inPlot(plot, p))) return o;
        }
        return null;
    }
    const show = (final) => {   // the draft, standing in the village as the house it is
        if (mineId !== null) net.removeBuilding(mineId);
        mineId = draft ? put(draft) : mine ? put(mine) : null;
        changed(final);
    };
    // The handles: a round one on every corner (dragged: the corner moved; clicked twice: the corner taken out), a
    // small one in the middle of every side (dragged: a corner put in there).
    function handles() {
        clear();
        const plot = plotOf(draft.plot), frame = frameOf(plot), o = draft.outline;
        lines.add(lineOf(plot.outline, 0xffc531));
        lines.add(lineOf(o, 0xffffff));
        const drag = (handle, index) => {
            handle.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; e.preventDefault(); e.stopPropagation(); handle.setPointerCapture(e.pointerId); grip = { index, moved: false }; });
            handle.addEventListener('pointermove', (e) => {
                if (!grip) return;
                const at = groundAt(e);
                if (!at) return;
                const to = frame.snap(at), next = draft.outline.map((p, i) => i === grip.index ? to : p);
                if ((to[0] === draft.outline[grip.index][0] && to[1] === draft.outline[grip.index][1]) || !inPlot(plot, to) || !sound(next)) return;
                draft.outline = next; grip.moved = true; stand(draft);
                lines.children[1].geometry.setAttribute('position', new THREE.Float32BufferAttribute(next.flatMap(p => [p[0], low() + 0.08, p[1]]), 3));
                place();
                show(false);
            });
            const up = () => { if (!grip) return; grip = null; handles(); show(true); };
            handle.addEventListener('pointerup', up);
            handle.addEventListener('pointercancel', up);
        };
        o.forEach((p, i) => {
            const h = mark(el('div', 'corner'), [p[0], low() + 0.1, p[1]]);
            h.dataset.corner = i;
            drag(h, i);
            h.addEventListener('dblclick', () => { const next = draft.outline.filter((_, k) => k !== i); if (sound(next)) { draft.outline = next; handles(); show(true); } });
        });
        if (o.length < MOST) o.forEach((p, i) => {
            const q = o[(i + 1) % o.length], h = mark(el('div', 'side'), [(p[0] + q[0]) / 2, low() + 0.1, (p[1] + q[1]) / 2]);
            h.addEventListener('pointerdown', (e) => {   // a corner put in here, and dragged on from there
                if (e.button !== 0) return;
                const at = frame.snap([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
                draft.outline = [...draft.outline.slice(0, i + 1), at, ...draft.outline.slice(i + 1)];
                handles();
                const made = marks.find(m => m.el.dataset.corner === String(i + 1))?.el;
                made?.dispatchEvent(new PointerEvent('pointerdown', { button: 0, pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, bubbles: true }));
            });
        });
        place();
    }
    // The corners as they are put while a corner is dragged: where the outline now has them.
    function place() {
        for (const m of plated) {
            const at = project(m.at);
            m.el.style.display = at ? '' : 'none';
            if (at) m.el.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px) translate(-50%, -100%)`;
        }
        for (const m of marks) {
            const c = m.el.dataset.corner;
            if (c !== undefined && draft?.outline[c]) m.at = [draft.outline[c][0], low() + 0.1, draft.outline[c][1]];
            const at = project(m.at);
            m.el.style.display = at ? '' : 'none';
            if (at) m.el.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px) translate(-50%, -50%)`;
        }
    }

    function start(plotId = null) {
        const plot = plotOf(plotId ?? mine?.plot), moving = !!mine && !!plot && plot.id !== mine.plot;   // moving: one's house to another free plot (Mikko 30.11.2026: "miksi en voi asettaa taloa nyt kylään") — its look goes with it
        if (!register || !plot || ((!mine || moving) && taken(plot))) return false;   // (not before the register is read: whose house is whose is not known yet)
        before = mine ? copy(mine) : null;
        const first = mine && !moving ? null : firstOutline(plot);
        if ((!mine || moving) && !first) return false;
        draft = mine && !moving ? copy(mine) : stand({ plot: plot.id, outline: first, height: mine?.height ?? FLOORS[0], seed: mine?.seed ?? Math.floor(Math.random() * 2 ** 31), at: mine?.at ?? Date.now(), link: mine?.link ?? null, ...(mine?.door ? { door: [...mine.door] } : {}) });
        mode = 'edit';
        linkInput.value = draft.link ?? ''; linkInput.classList.remove('bad');
        plates();
        focus(plot);
        handles(); show(true); say();
        return true;
    }
    function end() { mode = null; draft = null; before = null; grip = null; clear(); say(); plates(); }
    linkInput.addEventListener('input', () => {   // the link, as it is written: kept in the draft once it is one
        if (!draft) return;
        const text = linkInput.value.trim(), link = text ? linkOf(text) : null;
        linkInput.classList.toggle('bad', !!text && !link);
        draft.link = link;
    });
    return {
        ready, mine: () => mine, draft: () => draft, plotOf, free: () => plotsNow().filter(p => !taken(p) && (!p.homestead || p.own)).map(p => p.id), mode: () => mode,
        choose() { if (!register) return false; if (mine) return start(); mode = 'choose'; offer(); say(); return true; },
        link(text) { if (!draft) return false; linkInput.value = text ?? ''; linkInput.dispatchEvent(new Event('input')); return !text || !!draft.link; },
        theirs: () => [...theirs.values()].map(t => ({ name: t.name, plot: t.house.plot })),
        standing: () => standing,
        start,
        floors(n) { if (!draft || !FLOORS[n - 1]) return; draft.height = FLOORS[n - 1]; show(true); say(); },
        resync: () => sync(),   // (what the plots are has changed: a claim read, grown, given up)
        relook() { if (!draft) return; draft.seed = Math.floor(Math.random() * 2 ** 31); show(true); },
        // the door to the next wall round (clockwise, as one looks down on it) long enough to have one
        turnDoor() {
            if (!draft) return null;
            const o = draft.outline, n = o.length, cw = area2(o) > 0, walls = [];
            for (let i = 0; i < n; i++) { const a = o[i], c = o[(i + 1) % n], len = Math.hypot(c[0] - a[0], c[1] - a[1]); if (len < 2.4) continue; const out = cw ? [-(c[1] - a[1]) / len, (c[0] - a[0]) / len] : [(c[1] - a[1]) / len, -(c[0] - a[0]) / len]; walls.push({ i, out, mid: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2] }); }
            if (!walls.length) return null;
            const now = draft.door ? walls.reduce((best, w, k) => (w.out[0] * draft.door[0] + w.out[1] * draft.door[1] > walls[best].out[0] * draft.door[0] + walls[best].out[1] * draft.door[1] ? k : best), 0) : -1;
            const next = walls[(now + 1) % walls.length];
            draft.door = next.out.map(v => Math.round(v * 100) / 100); show(true);
            return draft.door;
        },
        move(index, to) {   // a corner put somewhere, as a drag would put it (for a test): → whether it went there
            const plot = draft && plotOf(draft.plot);
            if (!plot || !draft.outline[index]) return false;
            const at = frameOf(plot).snap(to), next = draft.outline.map((p, i) => i === index ? at : p);
            if (!inPlot(plot, at) || !sound(next)) return false;
            draft.outline = next; stand(draft); handles(); show(true);
            return true;
        },
        insert(index) { if (!draft) return false; const o = draft.outline, p = o[index], q = o[(index + 1) % o.length]; draft.outline = [...o.slice(0, index + 1), frameOf(plotOf(draft.plot)).snap([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]), ...o.slice(index + 1)]; handles(); return true; },
        async done() { if (mode !== 'edit') return; if (!before && !(await pay(draft))) return; mine = copy(draft); end(); show(true); await keep(); say(); },   // (pay: what a new house costs — main.js HOUSE_COST; a house changed or moved costs nothing)
        cancel() { if (mode === 'choose') { end(); changed(false); return; } if (mode !== 'edit') return; mine = before ? copy(before) : null; end(); show(true); say(); },
        async remove() {   // the house gone, and what was kept of it with it
            if (mineId !== null) net.removeBuilding(mineId);
            mine = null; mineId = null; end();
            changed(true);
            await keep();
            say();
        },
        update() { if (marks.length || plated.length) place(); },
    };
}
