// The heavy weapons of a fight (heavyfight.js), seen: what flies and comes down, the light of a railgun and of the
// Surveyor, the charges and the sentry that stand there, and — in orange — where something will come down as the next
// round begins. City's own models and blasts (heavy/heavy-look.js).
//
//   const view = heavyView({ scene, groundY, fx, cue(name, at), at(id) → [x, y, z], body, self })
//   await view.show(event, by, fight) → whether it was one of these · view.sync(stage) · view.clear()
//   ICONS[id], OFF: what their buttons are drawn with
import * as THREE from 'three';
import { HEAVIES } from './heavyfight.js';
import { beamOf, chargeOf, drop, flier, headTo, heavyLook, mortarOf, puffAt, railOf, sentryOf, shockOf, wellOf } from './heavy/heavy-look.js';
import { makeHeavy } from './heavy/heavy-models.js';

const COLOR = '#ff6a3d', svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="#ffb27a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const ICONS = {
    grenade: svg('<path d="M12 8a6 6 0 1 1 0 12.500A6 6 0 0 1 12 8zM10 8V5h4v3M14 5.500l4 1.500M7 12h10M7 16h10"/>'),
    bottle: svg('<path d="M10 9h4l1.500 3v8.500h-7V12zM10.500 9V6h3v3M12 6c-2-2 1-2.500 0-4.500 2 1 2.500 3 0 4.500"/>'),
    rocket: svg('<path d="M3 15l11-7 3 4.500-11 7zM17 8l4-3-1 5M7 17l1 3"/>'),
    mortar: svg('<path d="M8 18L15 5l3.500 2L12 19zM4 20h13M15 13l4 7"/>'),
    airstrike: svg('<path d="M12 3v11M4 10l8-3 8 3M9 15l3-1 3 1M6 20h.1M12 20h.1M18 20h.1"/>'),
    railgun: svg('<path d="M3 10h12M3 14h12M15 8v8h3V8zM18 12h4M6 14v4h3"/>'),
    emp: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'),
    gravity: svg('<path d="M12 12a2 2 0 1 1 2 2 4.500 4.500 0 1 1 3-4.500A7.500 7.500 0 1 1 8 5"/>'),
    c4: svg('<path d="M4 9h16v10H4zM8 9v10M16 9v10M12 9V6c0-2 3-2 3-4"/><circle cx="12" cy="14" r="1.300"/>'),
    sentry: svg('<path d="M6 7h8v6H6zM14 9h7M10 13v3M10 16l-5 5M10 16l5 5M10 16v5"/>'),
};
export const SPADE = svg('<path d="M9 3h6M12 3v10M8 13h8v4c0 2.500-2 4-4 4s-4-1.500-4-4z"/>'), BOARDS = svg('<path d="M3 7h18v3H3zM3 12h18v3H3zM7 5v14M17 5v14"/>');
export const OFF = svg('<path d="M12 11v9M8 20h8M12 11l-4-4M12 11l4-4M12 3v3M4 6l2 1M20 6l-2 1"/>');
const mid = (c) => [c[0] + 0.5, c[1] + 0.5];

export function heavyView({ scene, groundY, fx, cue, at, body, self }) {
    const stood = new Map(), going = new Set(), cell = (c, up = 0) => { const [x, z] = mid(c); return [x, groundY(x, z) + up, z]; };
    const wait = (seconds) => new Promise(done => setTimeout(done, seconds * 1000));
    // something moved for so long: u from 0 to 1, each frame — and gone after
    const run = (o, seconds, f) => new Promise((done) => {
        const t0 = performance.now(); going.add(o);
        const end = () => { drop(o); going.delete(o); done(); };
        const step = () => { if (!going.has(o)) { done(); return; } const u = Math.min(1, (performance.now() - t0) / (seconds * 1000)); f(u); if (u < 1) requestAnimationFrame(step); else end(); };
        step();
    });
    const marks = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff9a2e, transparent: true, opacity: 0.42, depthWrite: false, depthTest: false }), 400), m4 = new THREE.Matrix4();
    marks.frustumCulled = false; marks.renderOrder = 3; marks.visible = false; scene.add(marks);
    // held to one's shoulder for as long as it is fired
    function shouldered(id, from, to) {
        const g = makeHeavy(id, COLOR), d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
        g.position.set(from[0], from[1], from[2]); g.rotation.set(Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(-d[0], -d[2]), 0, 'YXZ'); heavyLook.add(g); going.add(g);
        setTimeout(() => { drop(g); going.delete(g); }, 900);
    }
    async function show(e, by) {
        if (e.kind === 'heavy') {
            const me = at(e.who) ?? cell(e.from), to = cell(e.to), from = [me[0], me[1] + 1.4, me[2]];
            if (e.who === self) body.face([to[0], to[2]]);
            if (e.weapon === 'rocket') {
                shouldered('rocket', from, [to[0], to[1] + 0.5, to[2]]); await wait(0.35); cue('rocket', from); fx.shake(0.12);
                const o = flier('rocket', COLOR), end = [to[0], to[1] + 0.3, to[2]], far = Math.hypot(end[0] - from[0], end[2] - from[2]); let n = 0;
                headTo(o, end.map((v, i) => v - from[i]));
                await run(o, Math.max(0.2, far / 34), (u) => { o.position.set(...from.map((v, i) => v + (end[i] - v) * u + (i === 1 ? Math.sin(u * Math.PI) * far * 0.02 : 0))); if (n++ % 2) puffAt(o.position.toArray()); });
            } else if (e.weapon === 'railgun') {
                const last = cell(e.cells.at(-1) ?? e.to), d = [last[0] - from[0], last[2] - from[2]], l = Math.hypot(...d) || 1, end = [from[0] + d[0] / l * HEAVIES.railgun.range, from[1] - 0.25, from[2] + d[1] / l * HEAVIES.railgun.range];
                shouldered('railgun', from, end); await wait(0.45); cue('railgun', from); fx.shake(0.35); fx.slow(0.2, 0.16);
                for (const [c, thick] of [['#7fd0ff', 2.6], ['#ffffff', 1.2]]) railOf([from[0] + d[0] / l * 0.8, from[1], from[2] + d[1] / l * 0.8], end, c, thick);
                for (const c of e.cells) if (Math.random() < 0.3) fx.dirt(cell(c));
            } else if (e.weapon === 'mortar') {
                const o = mortarOf(COLOR), d = [to[0] - me[0], to[2] - me[2]], l = Math.hypot(...d) || 1, p = [me[0] + d[0] / l * 0.9, 0, me[2] + d[1] / l * 0.9]; p[1] = groundY(p[0], p[2]);
                o.position.set(...p); o.userData.tube.rotation.set(1.15, Math.atan2(-d[0], -d[1]), 0, 'YXZ');
                const shell = flier('mortar', COLOR); shell.visible = false; cue('mortar_fire', p); fx.shake(0.15);
                await run(shell, 0.7, (u) => { shell.visible = true; shell.position.set(p[0] + d[0] / l * u * 5, p[1] + 1 + u * 34, p[2] + d[1] / l * u * 5); headTo(shell, [d[0] / l * 5, 34, d[1] / l * 5]); if (u < 0.5) puffAt(shell.position.toArray()); });
                drop(o);
            } else if (e.weapon === 'airstrike') { cue('ui_map'); await wait(0.4);
            } else if (e.weapon === 'emp' || e.weapon === 'gravity' || e.weapon === 'c4' || e.weapon === 'sentry') {
                if (e.who === self) await Promise.race([body.strike('throw'), wait(0.6)]);
                if (e.weapon === 'emp' || e.weapon === 'gravity') { const o = flier(e.weapon, COLOR), l = Math.hypot(to[0] - from[0], to[2] - from[2]); await run(o, 0.25 + l / 30, (u) => { o.position.set(from[0] + (to[0] - from[0]) * u, from[1] + (to[1] + 0.8 - from[1]) * u + Math.sin(u * Math.PI) * l * 0.25, from[2] + (to[2] - from[2]) * u); o.rotation.x = u * 9; }); }
            }
            return true;
        }
        if (e.kind === 'lands') {
            const many = e.weapon === 'airstrike';
            cue('shell_whistle', cell(e.places[0]));
            if (many) { cue('drone_weld'); for (const c of e.places) { const b = beamOf(0.12, COLOR); b.position.set(...cell(c)); going.add(b); setTimeout(() => { drop(b); going.delete(b); }, 750); } }
            await Promise.all(e.places.map(async (c, i) => { await wait(i * 0.07); const to = cell(c), o = flier(many ? 'airstrike' : 'mortar', COLOR); headTo(o, [0, -1, 0]); await run(o, 0.65, (u) => { o.position.set(to[0], to[1] + 42 * (1 - u), to[2]); }); }));
            return true;
        }
        if (e.kind === 'shock') { const c = cell(e.cell, 1); shockOf(c, e.reach + 1); cue('emp', c); fx.shake(0.2); await wait(0.35); return true; }
        if (e.kind === 'pulled') { const o = wellOf(cell(e.cell), e.reach); going.add(o); cue('sentry_wake', cell(e.cell)); setTimeout(() => { drop(o); going.delete(o); }, 1500); await wait(0.4); return true; }
        if (e.kind === 'set') { cue(e.weapon === 'c4' ? 'tick' : 'sentry_wake'); return true; }
        if (e.kind === 'detonated') { cue('lever'); await wait(0.25); return true; }
        if (e.kind === 'gunned') {
            const g = stood.get(e.gun), from = cell(e.cell, 0.95), to = at(e.at);
            if (g?.o.userData.head && to) g.o.userData.head.rotation.y = Math.atan2(from[0] - to[0], from[2] - to[2]) - g.o.rotation.y;
            if (to) { const d = [to[0] - from[0], 0, to[2] - from[2]], l = Math.hypot(...d) || 1, hit = [to[0], to[1] + 1.1, to[2]]; cue('sentry_burst', from); fx.shot([from[0] + d[0] / l * 0.5, from[1], from[2] + d[2] / l * 0.5], hit, 'smg', true); fx.hit(hit, [d[0] / l, 0, d[2] / l]); }
            await wait(0.16); return true;
        }
        if (e.kind === 'stunned') { const p = at(e.at); if (p) shockOf([p[0], p[1] + 1, p[2]], 1.1); return true; }
        return e.kind === 'called' || e.kind === 'spent';
    }
    // the Surveyor's light, from its lamp to the far end of what it had marked
    function light(from, cells) {
        const far = cells.reduce((p, c) => { const q = cell(c), d = Math.hypot(q[0] - from[0], q[2] - from[2]); return d > p.d ? { d, q } : p; }, { d: 0, q: null }).q;
        if (!far) return;
        for (const [c, thick] of [['#ff6a3d', 5], ['#ffffff', 2]]) railOf(from, far, c, thick);
        cue('railgun', from); fx.shake(0.3);
        for (const c of cells) if (Math.random() < 0.22) fx.crash(cell(c));
    }
    function sync(stage) {
        const want = new Map([...(stage?.charges ?? []).map(o => [o.id, ['c4', o]]), ...(stage?.guns ?? []).map(o => [o.id, ['sentry', o]])]);
        for (const [id, s] of stood) if (!want.has(id)) { drop(s.o); stood.delete(id); }
        for (const [id, [kind, o]] of want) if (!stood.has(id)) { const g = kind === 'c4' ? chargeOf(COLOR) : sentryOf(COLOR); g.position.set(...cell(o.at)); stood.set(id, { o: g }); }
        const cells = (stage?.coming ?? []).flatMap(o => o.cells); marks.count = Math.min(cells.length, 400);
        for (let i = 0; i < marks.count; i++) marks.setMatrixAt(i, m4.makeTranslation(...cell(cells[i], 0.1)));
        marks.instanceMatrix.needsUpdate = true; marks.visible = marks.count > 0;
    }
    return { show, sync, light, clear() { sync(null); for (const o of going) drop(o); going.clear(); } };
}
