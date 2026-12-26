// The puzzles of Patience on the screen (their rules: puzzles.js; where they are: lands.js PLACES).
//
//   const patience = patienceView({ scene, groundAt, me, body, put, take, notice, cue, mark, has, goto })
//       me(): { at: [x, y, z], yaw, move, speed } | null · body(pale): somebody who looks as oneself (people.js) | null
//       put(solid) / take(solid): in the way, or no longer · mark(id, gives): kept on one's sheet · has(id)
//       goto(at, yaw, pitch): stood there, looking so, through one's own eyes · show(at, far): the view from above
//       goes there once, to take in the whole of it
//   patience.solids()          what is in the way now (core/solids.js)
//   patience.frame(seconds, now, here)   each frame; here: whether one is on the island (now: seconds)
//   patience.targets()         what can be pointed at: [{ kind: 'puzzle', key, name, at, r, h, rows: [[label, fn], …], look }]
import * as THREE from 'three';
import { kit, shade } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { PLACES } from './lands.js';
import * as P from './puzzles.js';

const STONE = 0xb9b4a8, DARK = 0x6f6d68, HEDGE = 0x527a42, WOOD = 0x6b4a34, PAINT = 0x2f5d62, BRASS = 0xc9a24a, INK = 0x33353a;
const PAINTS = { red: 0xd8432f, yellow: 0xe9b524, blue: 0x3a72d8 };
const EYE = 1.62, HIGH = 40;   // (as high as nobody climbs: a hedge is gone round)
const box = (x0, z0, x1, z1, base, top = base + HIGH) => ({ outline: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], base: base - 1, top, box: [x0, z0, x1, z1] });
const glowing = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
const OFF = new THREE.Color(0x4a4640), LIT = new THREE.Color(0xffd36a);
const toward = (now, want, by) => now + Math.max(-by, Math.min(by, want - now));

export function patienceView({ scene, groundAt, me, body, put, take, notice, cue, mark, has, goto, show = () => {}, peering = () => true }) {
    const group = new THREE.Group(), fixed = [], T = PLACES.twin, C = PLACES.echo, solved = (id) => has('pat.' + id), lamps = {};
    scene.add(group);
    const add = (k, at = [0, 0, 0]) => { const g = drawn(k).group; g.position.set(...at); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); group.add(g); return g; };
    const lamp = (id, at, r = 0.16) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), glowing(OFF.clone())); m.position.set(...at); group.add(m); (lamps[id] ??= []).push(m); return m; };
    const solve = (id, says, gives = {}) => { if (solved(id)) return; mark('pat.' + id, gives); cue('ui_find'); notice(says); };
    // what one is left with for it (puzzles.js GIFTS): once each, a moment after the lamp
    let giving = 0;
    function giftFrame(seconds) {
        const id = Object.keys(P.GIFTS).find(k => solved(k) && !has('gift.' + k));
        giving = id ? giving + seconds : 0;
        if (giving < 5) return;
        giving = 0; mark('gift.' + id, P.GIFTS[id].gives); cue('ui_find'); notice(P.GIFTS[id].says + (lit() === 3 && !solved('door') && Object.keys(P.GIFTS).every(k => k === id || has('gift.' + k)) ? ' And all three lamps are lit over the door on the hill: knock, now.' : ''));
    }

    // ---------- the Twin ----------
    const S = P.SIZE, W = S * T.cell, ty = groundAt(T.axis + T.gap + W / 2, T.north + W / 2);
    const cellAt = ([u, v], its) => [T.axis + (its ? -1 : 1) * (T.gap + (u + 0.5) * T.cell), T.north + (v + 0.5) * T.cell];
    const hedgeShape = (() => { const k = kit(['solid']), h = T.cell / 2 - 0.06; k.box(-h, 0, -h, h, 1.15, h, HEDGE, { bevel: 0.12 }); for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * 0.58, z = (Math.floor(i / 3) - 1) * 0.58, y = 1.08 + ((i * 7) % 5) * 0.05; k.box(x - 0.3, y - 0.2, z - 0.3, x + 0.3, y + 0.12, z + 0.3, shade(HEDGE, 0.92 + ((i * 5) % 7) * 0.035), { bevel: 0.1 }); } return k; })();
    const hedges = P.GARDENS.map((pair) => pair.flatMap((rows, its) => rows.flatMap((row, v) => [...row].flatMap((c, u) => {
        if (c !== '#') return [];
        const [x, z] = cellAt([u, v], its), m = add(hedgeShape, [x, ty - 1.6, z]), h = T.cell / 2; m.visible = false;
        return [{ m, solid: its ? null : box(x - h, z - h, x + h, z + h, ty) }];
    }))));
    const pools = P.GARDENS.map(([, its]) => its.flatMap((row, v) => [...row].flatMap((c, u) => { if (c !== 'o') return []; const [x, z] = cellAt([u, v], 1), m = new THREE.Mesh(new THREE.CircleGeometry(0.86, 24).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x1d5a78, emissive: 0x0b2c40 })); m.position.set(x, ty + 0.075, z); m.visible = false; group.add(m); return [m]; })));
    {   // the two gardens: slabs, a low wall round each, the way in; the marks
        const k = kit(['solid']);
        for (const its of [0, 1]) {
            for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) { const [x, z] = cellAt([u, v], its), h = T.cell / 2 - 0.03; k.box(x - h, ty - 0.1, z - h, x + h, ty + 0.05, z + h, shade(STONE, 0.94 + ((u * 3 + v * 5) % 4) * 0.03), { bevel: 0.02 }); }
            const xs = [cellAt([0, 0], its)[0], cellAt([S - 1, 0], its)[0]], x0 = Math.min(...xs) - T.cell / 2, x1 = Math.max(...xs) + T.cell / 2, z0 = T.north, z1 = T.north + W, w = 0.4, gate = cellAt(P.START, its)[0], t = ty + 0.75;
            const wall = (a, b, c, d) => { k.box(a, ty - 0.3, b, c, t, d, DARK, { bevel: 0.05 }); k.box(a - 0.05, t, b - 0.05, c + 0.05, t + 0.1, d + 0.05, STONE, { bevel: 0.03 }); fixed.push(box(a, b, c, d, ty)); };
            wall(x0 - w, z0 - w, x1 + w, z0); wall(x0 - w, z0, x0, z1); wall(x1, z0, x1 + w, z1);
            if (its) wall(x0 - w, z1, x1 + w, z1 + w); else { wall(x0 - w, z1, gate - T.cell / 2 + 0.2, z1 + w); wall(gate + T.cell / 2 - 0.2, z1, x1 + w, z1 + w); }
        }
        add(k);
    }
    const disc = (at, r, color) => { const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.72, r, 32).rotateX(-Math.PI / 2), glowing(color)); m.position.set(...at); group.add(m); return m; };
    for (const its of [0, 1]) { const [sx, sz] = cellAt(P.START, its), [gx, gz] = cellAt(P.GOAL, its); disc([sx, ty + 0.07, sz], 0.6, 0x8fb6c9); disc([gx, ty + 0.07, gz], 0.7, 0xffc94d); disc([gx, ty + 0.07, gz], 0.35, 0xffc94d); }
    lamp('twin', [cellAt(P.GOAL, 0)[0], ty + 1.5, T.north - 0.2]);
    { const k = kit(['solid']); k.rod([0, 0, 0], [0, 1.4, 0], 0.05, INK); add(k, [cellAt(P.GOAL, 0)[0], ty, T.north - 0.2]); }
    let garden = 0, up = false, state = P.twinAtStart(), twin = null, twinAt = null, twinDown = 0, twinSeen = false;
    const raise = (on) => { up = on; for (const h of hedges[garden]) { if (h.solid) (on ? put : take)(h.solid); h.m.visible = true; } for (const m of pools[garden]) m.visible = on; cue('block_push'); };
    let twinDone = false;   // (the garden up last is done: the next comes up)
    const begin = () => { if (twinDone) { twinDone = false; garden = Math.min(P.GARDENS.length - 1, garden + 1); } raise(true); show([T.axis, ty, T.north + W / 2], 33); };
    function twinFrame(seconds, M) {
        for (const [g, list] of hedges.entries()) for (const h of list) { const want = up && g === garden ? ty : ty - 1.6; if (h.m.visible) { h.m.position.y = toward(h.m.position.y, want, seconds * 2.2); if (h.m.position.y <= ty - 1.59) h.m.visible = false; } }
        const [x, , z] = M.at, near = Math.hypot(x - T.axis, z - T.north - W / 2) < 60, u = Math.floor((x - T.axis - T.gap) / T.cell), v = Math.floor((z - T.north) / T.cell), inside = u >= 0 && v >= 0 && u < S && v < S && M.at[1] < ty + 1.5;
        if (near && !twin) { twin = body(false); if (twin) { twin.root.position.y = ty; scene.add(twin.root); } }
        if (twin) twin.root.visible = near && twinDown < 1;
        if (!twin) return;
        const at = [u, v];
        if (inside && !(at[0] === state.me[0] && at[1] === state.me[1])) {
            const onStart = at[0] === P.START[0] && at[1] === P.START[1];
            if (onStart) { if (!up && !solved('twin')) begin(); state = P.twinAtStart(); if (twinDown) { twinDown = 0; twinAt = null; } }
            else if (up) {
                const du = at[0] - state.me[0], dv = at[1] - state.me[1], was = state;
                if (Math.abs(du) + Math.abs(dv) === 1) state = P.twinStep(garden, state, at);
                else if (Math.abs(du) === 1 && Math.abs(dv) === 1) { const via = P.cellIn(P.GARDENS[garden][0], [at[0], state.me[1]]) === '#' ? [state.me[0], at[1]] : [at[0], state.me[1]]; state = P.twinStep(garden, P.twinStep(garden, state, via), at); }
                else state = { ...state, me: at, fell: true };   // (not walked there: it has lost one)
                if (state.fell && !was.fell) { cue('fish_bite'); notice('A splash, over there. Whoever that was is gone. The ring where you came in is lit again.'); }
                if (state.done) {
                    cue('ui_find'); raise(false);
                    if (garden === P.GARDENS.length - 1) solve('twin', 'You both stand still. Then, for the first time, only the other one bows. Up on the hill, a lamp comes on.');
                    else { notice(garden ? 'Both at once. The hedges sink. Once more, from the ring where you came in.' : 'Both at once. The hedges sink into the ground — and the ring where you came in lights up again.'); }
                    twinDone = true;
                }
            }
        } else if (inside && !up && !solved('twin') && at[0] === P.START[0] && at[1] === P.START[1]) { begin(); state = P.twinAtStart(); }
        // where it is: on its square, as far to the other side of the middle of it as one is to this
        const c = cellAt(state.twin, 1), mine = cellAt(state.me, 0), its = P.GARDENS[garden][1], shut = (d) => up && P.cellIn(its, [state.twin[0] + d[0], state.twin[1] + d[1]]) === '#';
        let ox = inside ? -(x - mine[0]) : 0, oz = inside ? z - mine[1] : 0;
        ox = Math.max(shut([1, 0]) ? -0.3 : -1, Math.min(shut([-1, 0]) ? 0.3 : 1, ox)); oz = Math.max(shut([0, -1]) ? -0.3 : -1, Math.min(shut([0, 1]) ? 0.3 : 1, oz));   // (u counts away from the line: for the twin, towards less x)
        const want = [c[0] + ox, c[1] + oz]; twinAt ??= want;
        const dx = want[0] - twinAt[0], dz = want[1] - twinAt[1], far = Math.hypot(dx, dz), step = Math.min(far, Math.max(2.4, far * 7) * seconds);
        if (far > 1e-3) twinAt = [twinAt[0] + dx / far * step, twinAt[1] + dz / far * step];
        const speed = seconds ? step / seconds : 0;
        twinDown = state.fell ? Math.min(1, twinDown + seconds * 1.3) : 0;
        twin.root.position.set(twinAt[0], groundAt(...twinAt) + 0.05 - twinDown * 1.9, twinAt[1]);
        const face = speed > 0.4 ? Math.atan2(-dx, -dz) : Math.atan2(-(x - twinAt[0]), -(z - twinAt[1])); let turn = face - twin.root.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); twin.root.rotation.y += turn * Math.min(1, seconds * 9);
        twin.move(speed > 3.4 ? 'Run' : speed > 0.4 ? 'Walk' : 'Idle', { speed }); twin.update(seconds);
        if (near && !twinSeen && inside) { twinSeen = true; notice('There is somebody over there, in the other garden. They are dressed exactly as you are.'); }
    }

    // ---------- the Echo ----------
    const ey = groundAt(C.x, C.south - 10), world = ([x, z]) => [C.x + x, C.south + z], gates = [], plates = {};
    {
        const k = kit(['solid']), H = P.COURT.half, D = P.COURT.deep, G = P.GATE_HALF;
        const wall = (a, b, c, d) => { const [x0, z0] = world([a, b]), [x1, z1] = world([c, d]); k.box(x0, ey - 0.3, z0, x1, ey + 1.5, z1, shade(STONE, 0.93), { bevel: 0.05 }); k.box(x0 - 0.06, ey + 1.5, z0 - 0.06, x1 + 0.06, ey + 1.62, z1 + 0.06, DARK, { bevel: 0.03 }); fixed.push(box(x0, z0, x1, z1, ey)); };
        wall(-H - 0.4, -D - 0.4, H + 0.4, -D); wall(-H - 0.4, -D, -H, 0); wall(H, -D, H + 0.4, 0);
        for (const z of [0, ...P.GATES.map(g => g.z)]) { wall(-H, z - 0.2, -G, z + 0.2); wall(G, z - 0.2, H, z + 0.2); }
        for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const [x, z] = world([-H + 0.1 + i * 3.2 + 1.6, -j * 4 - 2]); k.box(x - 1.56, ey - 0.1, z - 1.96, x + 1.56, ey + 0.045, z + 1.96, shade(STONE, 0.86 + ((i * 3 + j * 5) % 4) * 0.03), { bevel: 0.02 }); }
        add(k);
        for (const [id, p] of Object.entries(P.PLATES)) { const [x, z] = world(p), m = new THREE.Mesh(new THREE.CylinderGeometry(P.PLATE - 0.08, P.PLATE, 0.1, 28), glowing(0x5a6a70)); m.position.set(x, ey + 0.09, z); group.add(m); plates[id] = m; }
        for (const g of P.GATES) {
            const b = kit(['solid']), [x, z] = world([0, g.z]); for (let i = -3; i <= 3; i++) b.rod([i * 0.38, 0, 0], [i * 0.38, 1.75, 0], 0.045, INK, { n: 6 }); for (const y of [0.35, 1.5]) b.box(-G, y - 0.04, -0.04, G, y + 0.04, 0.04, INK);
            // a line of brass in the floor, from each plate to the gate it holds
            const l = kit(['solid']); for (const p of g.needs) { const q = world(P.PLATES[p]); l.box(q[0] - 0.05, ey + 0.045, Math.min(q[1], z), q[0] + 0.05, ey + 0.06, Math.max(q[1], z) - 0.25, BRASS, { bevel: 0 }); l.box(Math.min(q[0], x), ey + 0.045, z + 0.25, Math.max(q[0], x), ey + 0.06, z + 0.35, BRASS, { bevel: 0 }); } add(l);
            gates.push({ m: add(b, [x, ey, z]), solid: box(x - G, z - 0.15, x + G, z + 0.15, ey), open: false, z: g.z });
        }
        const [lx, lz] = world([0, -30.6]); const p = kit(['solid']); p.rod([0, 0, 0], [0, 1.4, 0], 0.05, INK); add(p, [lx, ey, lz]); lamp('echo', [lx, ey + 1.5, lz]);
    }
    const past = [], stayed = new Set(), pale = [null, null]; let echoSeen = false, wasIn = false;
    const then = (t) => { for (let i = past.length - 1; i > 0; i--) if (past[i - 1].t <= t) { const a = past[i - 1], b = past[i], u = Math.min(1, (t - a.t) / Math.max(1e-6, b.t - a.t)); return b.t - a.t > 1 ? null : { ...a, x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, y: a.y + (b.y - a.y) * u }; } return null; };
    function echoFrame(seconds, now, M) {
        const at = [M.at[0] - C.x, M.at[2] - C.south], done = solved('echo'), inside = P.inCourt(at);
        if (inside && !wasIn && !done) show([C.x, ey, C.south - P.COURT.deep / 2], 38);
        wasIn = inside;
        past.push({ t: now, x: at[0], z: at[1], y: M.at[1], yaw: M.yaw, move: M.move, speed: M.speed ?? 0 }); while (past.length && past[0].t < now - P.DELAY * 2 - 2) past.shift();
        const many = P.echoesFor(at), bodies = [0, 1].map(i => { const s = i < many && inside ? then(now - P.DELAY * (i + 1)) : null; return s && P.inCourt([s.x, s.z]) ? s : null; });
        bodies.forEach((s, i) => {
            if (s && !pale[i]) { pale[i] = body(i ? 0.24 : 0.46); if (pale[i]) scene.add(pale[i].root); }
            const p = pale[i]; if (!p) return;
            p.root.visible = !!s; if (!s) return;
            const [x, z] = world([s.x, s.z]); p.root.position.set(x, s.y, z); p.root.rotation.y = s.yaw; p.move(s.move === 'Run' || s.move === 'Walk' ? s.move : 'Idle', { speed: s.speed }); p.update(seconds);
        });
        if (bodies[0] && !echoSeen) { echoSeen = true; notice('Somebody pale comes in behind you, and does not look at you. That is how you walk.'); }
        const down = P.pressed([inside ? at : null, ...bodies.map(s => s && [s.x, s.z])]), open = P.gatesOpen(down, stayed);
        for (const [id, m] of Object.entries(plates)) { const on = down.has(id); if (m.userData.on !== on) { m.userData.on = on; m.material.color.set(on ? 0xffd36a : 0x5a6a70); if (inside) cue('tick'); } m.position.y = toward(m.position.y, ey + (on ? 0.05 : 0.09), seconds * 0.3); }
        gates.forEach((g, i) => {
            if (open[i] && P.GATES[i].stays && !stayed.has(i)) stayed.add(i);
            const want = done || open[i] || (g.open && Math.abs(at[0]) < P.GATE_HALF + 0.5 && Math.abs(at[1] - g.z) < 0.75);   // (not shut on anybody)
            if (want !== g.open) { g.open = want; (want ? take : put)(g.solid); if (inside) cue('lever'); }
            g.m.position.y = toward(g.m.position.y, ey - (g.open ? 1.72 : 0), seconds * 6);
        });
        if (inside && at[1] < P.GATES[2].z - 0.6 && !done) solve('echo', 'You are through, and both of you who held it are still in there, holding it. A lamp comes on up on the hill.');
    }

    // ---------- the View, and the Door ----------
    const [dx, dz] = PLACES.door, dy = groundAt(dx, dz), F = PLACES.field, fy = groundAt(...F), eyes = {
        red: [PLACES.prints.red[0], groundAt(...PLACES.prints.red) + EYE, PLACES.prints.red[1]], yellow: [PLACES.prints.yellow[0], groundAt(...PLACES.prints.yellow) + EYE, PLACES.prints.yellow[1]], blue: [dx, dy + EYE, dz + 0.6] };
    const lookTo = { red: [F[0] + 2, 0, F[1] - 2], yellow: [F[0] - 1, 0, F[1] + 2], blue: [F[0], 0, F[1] - 2] };
    {
        const poles = kit(['solid']), v = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
        for (const [c, sign] of Object.entries(P.VIEWS)) {
            const stuff = new THREE.MeshLambertMaterial({ color: PAINTS[c], emissive: PAINTS[c], emissiveIntensity: 0.35 });
            for (const s of P.strewn(sign, eyes[c], lookTo[c], 77 + c.length * 13)) {
                const long = Math.hypot(...s.a.map((a, i) => s.b[i] - a)), m = new THREE.Mesh(new THREE.BoxGeometry(long, s.thick, s.thick), stuff);
                m.position.set(...s.a.map((a, i) => (a + s.b[i]) / 2)); m.quaternion.setFromUnitVectors(X, v.set(s.b[0] - s.a[0], s.b[1] - s.a[1], s.b[2] - s.a[2]).normalize()); m.castShadow = true; group.add(m);
                const [x, y, z] = m.position.toArray(), g = groundAt(x, z); if (y - g > 0.2) poles.rod([x, g - 0.2, z], [x, y, z], 0.028, INK, { n: 5 });
            }
        }
        add(poles);
        // where one stands: a round stone with two feet cut in it (the red one's look at the heap; the yellow one's, out to sea)
        for (const [c, yaw] of [['red', Math.atan2(-(lookTo.red[0] - eyes.red[0]), -(lookTo.red[2] - eyes.red[2]))], ['yellow', 0]]) {
            const k = kit(['solid']); k.lathe([[-0.2, 0.62], [0.04, 0.62], [0.06, 0.56]], STONE, { n: 18, end: true }); for (const s of [-1, 1]) { k.box(s * 0.13 - 0.055, 0.055, -0.17, s * 0.13 + 0.055, 0.075, 0.04, PAINTS[c], { bevel: 0 }); k.box(s * 0.13 - 0.045, 0.055, 0.07, s * 0.13 + 0.045, 0.075, 0.15, PAINTS[c], { bevel: 0 }); }
            const g = add(k, [eyes[c][0], eyes[c][1] - EYE, eyes[c][2]]); g.rotation.y = yaw;
        }
    }
    // the dials: a slab with three round faces, looking south
    const [qx, qz] = PLACES.dials, qy = groundAt(qx, qz), dials = { red: 'tree', yellow: 'star', blue: 'fish' }, faces = {};
    {
        const k = kit(['solid']); k.box(-1.9, -0.2, -0.25, 1.9, 1.75, 0.25, STONE, { bevel: 0.06 }); k.box(-2, 1.75, -0.32, 2, 1.88, 0.32, DARK, { bevel: 0.04 }); add(k, [qx, qy, qz]); fixed.push(box(qx - 1.9, qz - 0.25, qx + 1.9, qz + 0.25, qy, qy + 1.9)); lamp('view', [qx, qy + 2.08, qz]);
        Object.keys(dials).forEach((c, i) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.08, 32).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: PAINTS[c] })); r.position.set(qx + (i - 1) * 1.2, qy + 0.95, qz + 0.27); group.add(r); const g = new THREE.Group(); g.position.set(r.position.x, r.position.y, qz + 0.33); group.add(g); faces[c] = g; });
    }
    const chalk = new THREE.MeshBasicMaterial({ color: 0xfff6e0 });
    function face(c) { const g = faces[c]; g.clear(); for (const [u0, v0, u1, v1] of P.SIGNS[dials[c]]) { const long = Math.hypot(u1 - u0, v1 - v0) * 0.33 + 0.03, m = new THREE.Mesh(new THREE.BoxGeometry(long, 0.045, 0.03), chalk); m.position.set((u0 + u1) / 2 * 0.33, ((v0 + v1) / 2 - 1) * 0.33, 0); m.rotation.z = Math.atan2(v1 - v0, u1 - u0); g.add(m); } }
    if (solved('view')) Object.assign(dials, P.VIEWS);
    Object.keys(dials).forEach(face);
    const turnDial = (c) => { if (solved('view')) return; dials[c] = P.FACES[(P.FACES.indexOf(dials[c]) + 1) % P.FACES.length]; face(c); cue('block_push'); if (P.isRead(dials)) solve('view', 'The three faces settle, all at once, like something that has been waiting to be asked. A lamp comes on.'); };
    // the door: a frame and a leaf, and nothing on the other side but the hill
    const leaf = (() => { const k = kit(['solid']); k.box(0, 0.05, -0.05, 1.1, 2.2, 0.05, PAINT, { bevel: 0.02 }); for (const [y0, y1] of [[0.25, 0.95], [1.15, 2]]) for (const s of [-1, 1]) k.box(0.18, y0, s * 0.055 - 0.012, 0.92, y1, s * 0.055 + 0.012, shade(PAINT, 1.15), { bevel: 0.01 }); for (const s of [-1, 1]) { k.box(0.95, 1.0, s * 0.07 - 0.03, 1.03, 1.12, s * 0.07 + 0.03, BRASS); k.box(0.48, 1.42, s * 0.08 - 0.03, 0.62, 1.6, s * 0.08 + 0.03, BRASS); } return add(k, [dx - 0.55, dy, dz]); })();
    { const k = kit(['solid']); for (const s of [-1, 1]) k.box(s * 0.66 - 0.11, -0.3, -0.14, s * 0.66 + 0.11, 2.3, 0.14, WOOD); k.box(-0.95, 2.25, -0.17, 0.95, 2.5, 0.17, WOOD); k.box(-0.9, -0.25, -0.5, 0.9, 0.04, 0.9, STONE); add(k, [dx, dy, dz]); for (const s of [-1, 1]) fixed.push(box(dx + s * 0.66 - 0.11, dz - 0.14, dx + s * 0.66 + 0.11, dz + 0.14, dy, dy + 2.5)); }
    ['twin', 'echo', 'view'].forEach((id, i) => lamp(id, [dx + (i - 1) * 0.6, dy + 2.66, dz], 0.13));
    const leafSolid = box(dx - 0.55, dz - 0.06, dx + 0.55, dz + 0.06, dy, dy + 2.3), light = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), new THREE.MeshBasicMaterial({ color: 0xfff3cf, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    light.position.set(dx, dy + 1.12, dz); group.add(light);
    let doorOpen = solved('door'), wait = null, knocks = 0, peep = null, side = 0;
    const lit = () => ['twin', 'echo', 'view'].filter(solved).length;
    function knock(now) {
        cue('block_wood');
        if (doorOpen) { notice('It is open.'); return; }
        const n = lit();
        if (n < 3) { notice(n ? `${P.UNLIT[knocks++ % P.UNLIT.length]} Over the door ${n === 1 ? 'one lamp is' : 'two lamps are'} lit, of three.` : P.UNLIT[knocks++ % P.UNLIT.length]); return; }
        const M = me(), again = !!wait; wait = P.knocked(now, [M.at[0], M.at[2]]); notice(again ? P.LOST : P.SAYS[0][1]); wait.told = 1;
    }
    function doorFrame(seconds, now, M) {
        if (peep) { leaf.visible = false; if (!peering() || Math.hypot(M.at[0] - peep[0], M.at[2] - peep[1]) > 0.3) peep = null; } else leaf.visible = true;
        if (wait) { const w = P.waited(wait, now, [M.at[0], M.at[2]]); if (w.lost) { wait = null; notice(P.LOST); } else if (w.open) { wait = null; doorOpen = true; take(leafSolid); cue('lever'); notice('A bolt is drawn, quite slowly. The door opens. Go through it.'); } else { wait = w.wait; if (w.say) notice(w.say); } }
        leaf.rotation.y = toward(leaf.rotation.y, doorOpen ? 1.75 : 0, seconds * 1.2);
        light.material.opacity = toward(light.material.opacity, doorOpen && !solved('door') ? 0.92 : 0, seconds * 0.8);
        const now2 = Math.abs(M.at[0] - dx) < 0.55 && Math.abs(M.at[2] - dz) < 1.2 ? Math.sign(M.at[2] - dz) : 0;
        if (doorOpen && side && now2 && now2 !== side) solve('door', 'Through the door is only the other side of the hill — and a parcel with your name on it, in your own handwriting. In your bag now: a long-case clock, twenty seconds slow, and 60 coins.', { coins: 60, things: { 'f.clock': 1 } });
        side = now2;
    }
    if (!doorOpen) fixed.push(leafSolid);
    const standing = (g) => (g.open ? [] : [g.solid]);
    const seeFrom = (c) => { const e = eyes[c], to = lookTo[c], yaw = c === 'yellow' ? 0 : Math.atan2(-(to[0] - e[0]), -(to[2] - e[2])); if (c === 'blue') peep = [e[0], e[2]]; goto([e[0], e[2]], yaw, c === 'yellow' ? 0 : 0.09, c === 'blue'); };
    return {
        solids: () => [...fixed.filter(s => s !== leafSolid || !doorOpen), ...(up ? hedges[garden].flatMap(h => (h.solid ? [h.solid] : [])) : []), ...gates.flatMap(standing)],
        frame(seconds, now, here) {
            const M = me();
            for (const [id, list] of Object.entries(lamps)) for (const m of list) m.material.color.lerp(solved(id) ? LIT : OFF, Math.min(1, seconds * 3));
            if (!here || !M) { past.length = 0; for (const p of [twin, ...pale]) if (p) p.root.visible = false; return; }
            giftFrame(seconds); twinFrame(seconds, M); echoFrame(seconds, now, M); doorFrame(seconds, now, M);
        },
        targets(now) {
            const out = [], t = (key, name, at, r, h, rows, look) => out.push({ kind: 'puzzle', key: 'puzzle.' + key, name, at, r, h, rows, look });
            t('door', 'A door', [dx, dy, dz], 0.7, 2.6, [['Knock', () => knock(now())], ...(doorOpen ? [] : [['Look through the keyhole', () => seeFrom('blue')]])], 'A door, in a frame, on a hill. There is no house. You can walk all the way round it. Over it are three lamps, and somebody has worn a hollow in the step.');
            t('red', 'Two footprints', [eyes.red[0], eyes.red[1] - EYE, eyes.red[2]], 0.65, 0.3, [['Stand in them', () => seeFrom('red')]], 'Two feet cut in a stone, side by side, and painted red.');
            t('yellow', 'Two footprints', [eyes.yellow[0], eyes.yellow[1] - EYE, eyes.yellow[2]], 0.65, 0.3, [['Stand in them', () => seeFrom('yellow')]], 'Two feet cut in a stone, painted yellow. They look out to sea.');
            const name = { red: 'red', yellow: 'yellow', blue: 'blue' };
            Object.keys(dials).forEach((c, i) => t('dial.' + c, `The ${name[c]} face`, [qx + (i - 1) * 1.2, qy + 0.4, qz + 0.3], 0.55, 1.15, [['Turn it', () => turnDial(c)]], `A round face, painted ${c}. Cut in it: ${/^[aeiou]/.test(dials[c]) ? 'an' : 'a'} ${dials[c]}. It turns.`));
            return out;
        },
        debug: { twin: () => ({ garden, up, ...state, at: twinAt }), echo: () => ({ gates: gates.map(g => g.open), past: past.length }), dials: () => ({ ...dials }), eyes, lookTo, wait: () => wait, door: () => doorOpen, turnDial, knock, seeFrom, cell: (c, its) => cellAt(c, its), court: world },
    };
}
