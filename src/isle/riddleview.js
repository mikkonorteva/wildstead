// The puzzles of Curiosity on the screen (their rules: riddles.js; where they are: lands.js COURTS). As puzzleview.js,
// which has those of Patience, and handled by main.js in the same way:
//
//   const curious = riddleView({ scene, groundAt, me, put, take, notice, cue, mark, has, show, blink, carry, grow })
//       blink(): the sight goes white, a moment · carry(at, yaw): stood there · grow(times): how large one is
//   curious.solids() · curious.frame(seconds, now, here) · curious.targets()
import * as THREE from 'three';
import { kit, shade, rng } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { COURTS } from './lands.js';
import * as R from './riddles.js';

const STONE = 0xb9b4a8, DARK = 0x6f6d68, INK = 0x33353a, WOOD = 0x6b4a34, BRASS = 0xc9a24a, HEDGE = 0x527a42, BARK = 0x6a5442, SNOW = 0xf2f6fa, CHALK = 0xe9e4d6;
const EYE_HIGH = 40, TINTS = { x: 0x4f8fd8, y: 0xf4ecd8, z: 0xd8432f };
const box = (x0, z0, x1, z1, base, top = base + EYE_HIGH) => ({ outline: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], base: base - 1, top, box: [x0, z0, x1, z1] });
const glowing = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
const OFF = new THREE.Color(0x4a4640), LIT = new THREE.Color(0xffd36a);
const toward = (now, want, by) => now + Math.max(-by, Math.min(by, want - now));
const NAMES = ['pond', 'years', 'sizes', 'shade', 'heads', 'scales'];
// What each leaves one with: said in plain words, and in one's bag.
const GIFTS = {
    pond: ['The ice lets go of you.', { coins: 50, things: { 'f.cooler': 1 } }, 'a cold box and 50 coins'],
    years: ['A lamp, lit a long time ago, and lit now.', { coins: 50, things: { 'f.bonsai': 1 } }, 'a bonsai, older than the village, and 50 coins'],
    sizes: ['You are the right size for this lamp.', { coins: 50, things: { 'f.dining': 1 } }, 'a kitchen table with two stools and 50 coins'],
    shade: ['Out on the far side, and not a freckle.', { coins: 50, things: { 'f.lamp': 2 } }, 'two floor lanterns and 50 coins'],
    heads: ['A key. The heads look straight ahead, as if nobody had said anything.', { coins: 50, things: { 'f.tansu': 1 } }, 'a chest of drawers, which the key fits, and 50 coins'],
    scales: ['That is the one. It looks relieved.', { coins: 50, things: { 'f.tanuki': 1 } }, 'a glazed tanuki, weighed and found correct, and 50 coins'],
};

export function riddleView({ scene, groundAt, me, put, take, notice, cue, mark, has, show, blink, carry, grow }) {
    const group = new THREE.Group(), fixed = [], lamps = {}, solved = (id) => has('cur.' + id);
    scene.add(group);
    const shadowed = (g) => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
    const add = (k, at = [0, 0, 0], to = group) => { const g = shadowed(drawn(k).group); g.position.set(...at); to.add(g); return g; };
    const lamp = (id, at, r = 0.17) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), glowing(OFF.clone())); m.position.set(...at); group.add(m); (lamps[id] ??= []).push(m); return m; };
    const disc = (at, r, color, to = group, inner = 0.74) => { const m = new THREE.Mesh(inner ? new THREE.RingGeometry(r * inner, r, 32).rotateX(-Math.PI / 2) : new THREE.CircleGeometry(r, 28).rotateX(-Math.PI / 2), glowing(color)); m.position.set(...at); to.add(m); return m; };
    const lit = () => NAMES.filter(solved).length;
    function solve(id) {
        if (solved(id)) return;
        const [says, gives, what] = GIFTS[id]; mark('cur.' + id, gives); cue('ui_find');
        notice(`${says} In your bag: ${what}. ${lit() === NAMES.length ? 'All six lamps of the tower are lit: go and see it.' : `That is ${lit()} of the tower’s six lamps.`}`);
    }
    // a court of squares: where each is, and which one a place is in
    const court = (c) => ({ ...c, y: groundAt(c.x + c.n * c.cell / 2, c.z + c.n * c.cell / 2),
        at: ([u, v]) => [c.x + (u + 0.5) * c.cell, c.z + (v + 0.5) * c.cell], of: (x, z) => [Math.floor((x - c.x) / c.cell), Math.floor((z - c.z) / c.cell)],
        mid: [c.x + c.n * c.cell / 2, c.z + c.n * c.cell / 2], out: [c.x + 4.5 * c.cell, c.z + c.n * c.cell + 1.3] });
    const within = (C, [u, v]) => u >= 0 && v >= 0 && u < C.n && v < C.n;
    // a low wall round it, open where one comes in
    function rim(C, high = 0.5) {
        const k = kit(['solid']), W = C.n * C.cell, x0 = C.x, z0 = C.z, x1 = x0 + W, z1 = z0 + W, w = 0.35, g0 = x0 + 4 * C.cell, g1 = g0 + C.cell;
        for (const [a, b, c, d] of [[x0 - w, z0 - w, x1 + w, z0], [x0 - w, z0, x0, z1 + w], [x1, z0, x1 + w, z1 + w], [x0, z1, g0, z1 + w], [g1, z1, x1, z1 + w]]) { k.box(a, C.y - 0.3, b, c, C.y + high, d, DARK, { bevel: 0.05 }); k.box(a - 0.04, C.y + high, b - 0.04, c + 0.04, C.y + high + 0.08, d + 0.04, STONE, { bevel: 0.03 }); fixed.push(box(a, b, c, d, C.y)); }
        add(k);
    }
    const slabs = (C, tone = 0.94, color = STONE) => { const k = kit(['solid']), h = C.cell / 2 - 0.03; for (let v = 0; v < C.n; v++) for (let u = 0; u < C.n; u++) { const [x, z] = C.at([u, v]); k.box(x - h, C.y - 0.1, z - h, x + h, C.y + 0.05, z + h, shade(color, tone + ((u * 3 + v * 5) % 4) * 0.025), { bevel: 0.02 }); } return k; };
    // what is shut, square by square: only what changes is put up or taken away
    function shutter(C) {
        const solids = new Map(), up = new Set();
        return { up, of: () => [...up].map(k => solids.get(k)), set(want) {
            for (const k of [...up]) if (!want.has(k)) { up.delete(k); take(solids.get(k)); }
            for (const k of want) if (!up.has(k)) { if (!solids.has(k)) { const [x, z] = C.at(k.split(',').map(Number)), h = C.cell / 2 - 0.02; solids.set(k, box(x - h, z - h, x + h, z + h, C.y)); } up.add(k); put(solids.get(k)); }
        } };
    }
    const cells = (rows, f) => rows.forEach((r, v) => [...r].forEach((c, u) => f(c, [u, v])));
    const post = (at, id, y) => { const k = kit(['solid']); k.rod([0, 0, 0], [0, 1.4, 0], 0.05, INK); add(k, [at[0], y, at[1]]); lamp(id, [at[0], y + 1.52, at[1]]); };

    // ---------- the Pond ----------
    const I = court(COURTS.pond), BOARDS = R.PONDS.map(p => (p.rows.length === I.n ? p : { ...p, rows: ['#'.repeat(I.n), '#'.repeat(I.n), ...p.rows.map(r => `#${r}#`)] }));
    const ponds = BOARDS.map((p, i) => {
        const g = new THREE.Group(), k = kit(['solid']), r = rng(i * 97 + 5); g.visible = false; group.add(g);
        cells(p.rows, (c, at) => {
            const [x, z] = I.at(at), h = I.cell / 2;
            if (c === '#') { k.box(x - h + 0.08, I.y - 0.1, z - h + 0.08, x + h - 0.08, I.y + 0.55 + r() * 0.4, z + h - 0.08, shade(DARK, 0.95 + r() * 0.25), { bevel: 0.22 }); k.box(x - h + 0.28, I.y + 0.55, z - h + 0.28, x + h - 0.28, I.y + 0.98, z + h - 0.28, SNOW, { bevel: 0.14 }); }
            if (c === 'o') { disc([x, I.y + 0.1, z], 0.72, 0x10384f, g, 0); disc([x, I.y + 0.11, z], 0.8, 0xdff2fb, g, 0.88); }
            if (c === 'G') { disc([x, I.y + 0.1, z], 0.72, 0xffb52e, g); if (p.goal === 'block') disc([x, I.y + 0.1, z], 0.42, 0x4f8fd8, g, 0); else disc([x, I.y + 0.1, z], 0.34, 0xffb52e, g); }
        });
        add(k, [0, 0, 0], g);
        return { g, blocks: R.find(p.rows, 'B').map(() => { const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.05, 1.3), new THREE.MeshLambertMaterial({ color: 0x8fd0f0, emissive: 0x2a6a90, emissiveIntensity: 0.35, transparent: true, opacity: 0.86 })); b.castShadow = true; g.add(b); return b; }) };
    });
    { const W = I.n * I.cell, ice = new THREE.Mesh(new THREE.PlaneGeometry(W, W).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xbfe3f2, emissive: 0x3c6f88, emissiveIntensity: 0.25 })); ice.position.set(I.mid[0], I.y + 0.06, I.mid[1]); ice.receiveShadow = true; group.add(ice); rim(I, 0.4); post([I.x - 0.9, I.z + I.n * I.cell + 0.7], 'pond', I.y); }
    let board = 0, ice = R.pondStart(BOARDS[0]), glide = null, onIce = false, iceWait = 0, iceSaid = false;
    const setPond = () => { ice = R.pondStart(BOARDS[board]); glide = null; ponds.forEach((p, i) => { p.g.visible = i === board; }); ice.blocks.forEach((b, i) => { const [x, z] = I.at(b); ponds[board].blocks[i].position.set(x, I.y + 0.6, z); ponds[board].blocks[i].visible = true; }); };
    setPond();
    const stood = (M, x, z, yaw) => { M.at[0] = x; M.at[2] = z; M.at[1] = Math.max(M.at[1], I.y + 0.06); M.vy = 0; if (yaw !== undefined) M.yaw = yaw; M.person.root.position.set(...M.at); M.person.root.rotation.y = M.yaw; };
    function offIce(says) { onIce = false; glide = null; blink(); carry(I.out, 0); if (says) notice(says); setPond(); iceWait = 0.8; }
    function pondFrame(seconds, M) {
        iceWait = Math.max(0, iceWait - seconds);
        const c = I.of(M.at[0], M.at[2]), inside = within(I, c) && M.at[1] < I.y + 1.6;
        if (!onIce) {
            if (!inside || iceWait || c[0] !== 4 || c[1] !== I.n - 1) return;
            onIce = true; setPond(); M.goal = null; M.route = null; show([I.mid[0], I.y, I.mid[1] + 1.8], 29);
            if (!iceSaid) { iceSaid = true; notice('Ice, in the middle of summer. You take one step, and your feet have stopped being yours. (Walk any way: you slide until something stops you.)'); }
        }
        if (glide) {
            glide.t += seconds * 8.5; const u = Math.min(1, glide.t / glide.far), [x0, z0] = glide.from, [x1, z1] = glide.to;
            stood(M, x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, glide.yaw); M.goal = null; M.route = null; M.then = null;
            if (u < 1) return;
            if (glide.hole) { cue('fish_bite'); offIce('Cold. Extremely cold. Somebody has put you back on the bank, and a towel round you.'); return; }
            const q = glide.moved[0];
            if (q) {   // …and what one ran into goes on
                q.t = (q.t ?? 0) + seconds * 8.5; const m = ponds[board].blocks[q.block], [bx, bz] = I.at(q.to); q.from ??= [m.position.x, m.position.z]; if (!q.said) { q.said = true; cue('block_push'); }
                const far = Math.hypot(bx - q.from[0], bz - q.from[1]) || 1, w = Math.min(1, q.t / far); m.position.x = q.from[0] + (bx - q.from[0]) * w; m.position.z = q.from[1] + (bz - q.from[1]) * w;
                if (w >= 1) { if (q.gone) { m.visible = false; cue('fish_bite'); } glide.moved.shift(); }
                return;
            }
            glide = null; cue('block_wood');
            if (ice.done) {
                if (board < BOARDS.length - 1) { board++; offIce(board === 1 ? 'You stop on the ring, and are carried politely back to the bank. The pond has been laid again. (There is ice on the ice this time: what you run into goes on for you.)' : 'Back on the bank. Once more — and this time it is not you the ring is waiting for, but a block of ice.'); }
                else { solve('pond'); offIce(null); }
            }
            return;
        }
        const [x, z] = I.at(ice.me), g = M.goal, w = g ? [g[0] - x, g[1] - z] : M.wish;   // (a click: that way; else the way one tries to walk)
        stood(M, x, z); M.goal = null; M.route = null; M.then = null;
        if (!w || Math.hypot(...w) < (g ? 0.8 : 0.1)) return;
        const way = Math.abs(w[0]) > Math.abs(w[1]) ? [Math.sign(w[0]), 0] : [0, Math.sign(w[1])];
        if (way[1] === 1 && ice.me[1] === I.n - 1 && ice.me[0] === 4) { offIce(null); return; }   // (off it again, the way one came)
        const next = R.slide(BOARDS[board], ice, way), to = I.at(next.me), far = Math.hypot(to[0] - x, to[1] - z);
        if (!far && !next.moved.length) { M.yaw = Math.atan2(-way[0], -way[1]); return; }
        glide = { from: [x, z], to, far: far || 0.01, t: 0, yaw: Math.atan2(-way[0], -way[1]), hole: next.fell, moved: next.moved.map(m => ({ ...m })) };
        ice = { ...next };
    }

    // ---------- the Years ----------
    const Y = court(COURTS.years), rowsY = R.YEARS, shutY = shutter(Y), era = [new THREE.Group(), new THREE.Group()], beds = {}, broken = {};
    group.add(...era); rim(Y, 0.45);
    {   // [then, now]
        add(slabs(Y, 1.02, 0xcfc9b8), [0, 0, 0], era[0]); add(slabs(Y, 0.8, 0xa9a48e), [0, 0, 0], era[1]);
        const then = kit(['solid']), now = kit(['solid']), r = rng(41), h = Y.cell / 2;
        const wall = (k, [x, z], old) => { const t = Y.y + (old ? 1.15 + r() * 0.25 : 1.45), c = shade(old ? 0x8f8d7c : CHALK, 0.95 + r() * 0.08); k.box(x - h, Y.y - 0.1, z - h, x + h, t, z + h, c, { bevel: old ? 0.14 : 0.04 }); if (old) k.box(x - h + 0.2, t - 0.08, z - h + 0.2, x + h - 0.3, t + 0.07, z + h - 0.25, 0x5f7f3f, { bevel: 0.06 }); else k.box(x - h - 0.02, t, z - h - 0.02, x + h + 0.02, t + 0.09, z + h + 0.02, 0xc98d5a, { bevel: 0.03 }); };
        const rubble = (k, [x, z], roots) => { for (let i = 0; i < 7; i++) { const a = i * 0.9, q = 0.55 + r() * 0.35, s = 0.1 + r() * 0.13; k.box(x + Math.cos(a) * q - s, Y.y, z + Math.sin(a) * q - s, x + Math.cos(a) * q + s, Y.y + s * 1.3, z + Math.sin(a) * q + s, shade(0x9a9784, 0.9 + r() * 0.2), { bevel: 0.04 }); } if (roots) for (let i = 0; i < 4; i++) k.rod([x - 0.9, Y.y + 0.06, z - 0.6 + i * 0.4], [x + 0.9, Y.y + 0.07, z - 0.5 + ((i * 7) % 4) * 0.4], 0.06, BARK, { n: 5 }); };
        cells(rowsY, (c, at) => {
            const p = Y.at(at), [x, z] = p;
            if (c === '#') { wall(then, p); wall(now, p, true); }
            if (c === 'c') { wall(then, p); rubble(now, p); }
            if (c === 'f') { now.box(x - 0.9, Y.y, z - 0.45, x + 0.95, Y.y + 0.85, z + 0.4, 0x9a9784, { bevel: 0.3 }); now.box(x - 0.5, Y.y + 0.5, z - 0.8, x + 0.7, Y.y + 1.25, z + 0.7, shade(0x9a9784, 0.92), { bevel: 0.34 }); }
            if ('ABC'.includes(c)) { wall(then, p); const w = new THREE.Group(), o = new THREE.Group(), a = kit(['solid']), b = kit(['solid']); wall(a, p, true); rubble(b, p, true); add(a, [0, 0, 0], w); add(b, [0, 0, 0], o); era[1].add(w, o); broken['ABC'.indexOf(c) + 1] = { w, o }; }
            if ('123'.includes(c)) {
                for (const k of [then, now]) k.box(x - 0.8, Y.y + 0.04, z - 0.8, x + 0.8, Y.y + 0.12, z + 0.8, 0x5b4230, { bevel: 0.05 });
                const sprout = kit(['solid']); sprout.rod([x, Y.y, z], [x, Y.y + 0.4, z], 0.03, 0x6f9a45); for (const s of [-1, 1]) sprout.box(x + s * 0.12 - 0.1, Y.y + 0.36, z - 0.06, x + s * 0.12 + 0.1, Y.y + 0.41, z + 0.06, 0x8fc25a);
                const oak = kit(['solid']); oak.rod([x, Y.y - 0.1, z], [x + 0.08, Y.y + 2.1, z], 0.3, BARK, { n: 8 }); for (let i = 0; i < 6; i++) { const a = i * 1.05; oak.rod([x, Y.y + 0.25, z], [x + Math.cos(a) * 0.85, Y.y, z + Math.sin(a) * 0.85], 0.09, BARK, { n: 5 }); } for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? 0.75 : 0, y = Y.y + 2.4 + (i % 3) * 0.34, s = 0.55 + r() * 0.22; oak.box(x + Math.cos(a) * q - s, y - s * 0.7, z + Math.sin(a) * q - s, x + Math.cos(a) * q + s, y + s * 0.7, z + Math.sin(a) * q + s, shade(0x6a8a3c, 0.88 + r() * 0.24), { bevel: 0.25 }); }
                beds[c] = { sprout: add(sprout, [0, 0, 0], era[0]), oak: add(oak, [0, 0, 0], era[1]), at };
            }
            if (c === 'b') for (const [k, tint] of [[then, BRASS], [now, 0x5f8f7a]]) { for (const s of [-1, 1]) k.rod([x + s * 0.55, Y.y, z - 0.6], [x + s * 0.4, Y.y + 1.7, z - 0.6], 0.06, WOOD); k.rod([x - 0.6, Y.y + 1.7, z - 0.6], [x + 0.6, Y.y + 1.7, z - 0.6], 0.07, WOOD); k.at({ x, y: 0, z: z - 0.6 }, () => k.lathe([[Y.y + 0.95, 0.3], [Y.y + 1.05, 0.25], [Y.y + 1.4, 0.18], [Y.y + 1.55, 0.05]], tint, { n: 14 })); }
        });
        add(then, [0, 0, 0], era[0]); add(now, [0, 0, 0], era[1]);
        const g = Y.at(R.find(rowsY, 'G')[0]); disc([g[0], Y.y + 0.09, g[1]], 0.7, 0xffc94d); post([g[0], Y.z - 0.9], 'years', Y.y);
    }
    const FIRST = { now: true, trees: 0, hand: 1 }; let yr = { ...FIRST }, inYears = false, yearsSaid = false;
    function setYears() {
        era[0].visible = !yr.now; era[1].visible = yr.now;
        for (const [b, o] of Object.entries(beds)) { const t = R.hasTree(yr.trees, +b); o.sprout.visible = o.oak.visible = t; if (broken[b]) { broken[b].o.visible = t; broken[b].w.visible = !t; } }
        const want = new Set(); cells(rowsY, (c, at) => { if (!R.yearsOpen(rowsY, at, yr.now, yr.trees)) want.add(at.join(',')); }); shutY.set(want);
    }
    setYears();
    const nearBy = (C, at) => { const M = me(), c = M && C.of(M.at[0], M.at[2]); return !!c && Math.abs(c[0] - at[0]) + Math.abs(c[1] - at[1]) <= 1; };
    function yearsDo(at, what) {   // done from the square itself, or one beside it: never through a wall
        if (!nearBy(Y, at)) { notice('There is a wall between.'); return; }
        const M = me(), c = what === 'pick' ? Y.of(M.at[0], M.at[2]) : at, a = R.yearsActs(rowsY, { ...yr, c }).find(o => o.do === what);
        if (!a) { notice(what === 'pick' ? 'You have one already. One is as many as you can keep hold of.' : 'Not now.'); return; }
        yr = { now: a.s.now, trees: a.s.trees, hand: a.s.hand };
        if (what === 'ring') { cue('chime'); blink(); carry(Y.at(at), M.yaw); notice(yr.now ? 'The bell is green with age. You are back in your own year.' : 'The same bell, only bright. The mortar in the walls is still wet: this is long ago.'); }
        if (what === 'plant') { cue('block_earth'); notice('You press the acorn into the earth. It will take a while.'); }
        if (what === 'dig') { cue('block_earth'); notice('You dig the acorn up again. Whatever it was going to do, it has not done.'); }
        if (what === 'pick') { cue('ui_find'); notice('An acorn, off the oak that came of the last one. You have one in your hand again.'); }
        setYears();
    }
    function yearsFrame(M) {
        const c = Y.of(M.at[0], M.at[2]), inside = within(Y, c) && M.at[1] < Y.y + 1.7;
        if (inside && !inYears) { show([Y.mid[0], Y.y, Y.mid[1] + 1.8], 32); if (!yearsSaid) { yearsSaid = true; notice('There is an acorn in your hand. You do not remember picking it up. Somewhere in here is a bell.'); } }
        if (!inside && inYears) { yr = { ...FIRST }; setYears(); }   // (gone out: all as it was)
        inYears = inside;
        if (inside && rowsY[c[1]][c[0]] === 'G') solve('years');
    }

    // ---------- the Sizes ----------
    const Z = court(COURTS.sizes), rowsZ = R.SIZES, shutZ = shutter(Z); rim(Z, 0.45);
    {
        const k = slabs(Z, 0.98, 0xd9d2c2), h = Z.cell / 2, alt = (u, v) => ((u + v) % 2 ? 0xe8dfcc : 0xb7c2b0);
        cells(rowsZ, (c, [u, v]) => {
            const [x, z] = Z.at([u, v]), y = Z.y, lr = v % 2 === 0;   // lr: gone through from side to side
            if (c === '#') { k.box(x - h, y, z - h, x + h, y + 1.9, z + h, 0x7a8c9a, { bevel: 0.05 }); k.box(x - h - 0.02, y + 1.9, z - h - 0.02, x + h + 0.02, y + 2, z + h + 0.02, 0xe9e4d6, { bevel: 0.03 }); return; }
            if (c === 'h') { k.box(x - (lr ? 0.5 : h), y, z - (lr ? h : 0.5), x + (lr ? 0.5 : h), y + 0.72, z + (lr ? h : 0.5), HEDGE, { bevel: 0.16 }); for (let i = -2; i <= 2; i++) k.box(x + (lr ? 0 : i * 0.38) - 0.22, y + 0.6, z + (lr ? i * 0.38 : 0) - 0.22, x + (lr ? 0 : i * 0.38) + 0.22, y + 0.86, z + (lr ? i * 0.38 : 0) + 0.22, shade(HEDGE, 1.12), { bevel: 0.1 }); }
            if (c === 'a' || c === 'n') {   // a wall with a hole in it: a mouse's, or one's own
                const wide = c === 'a' ? 0.24 : 0.5, high = c === 'a' ? 0.62 : 1.72, t = 0.4, side = (a0, b0, a1, b1, y0, y1, col) => (lr ? k.box(x + a0, y + y0, z + b0, x + a1, y + y1, z + b1, col, { bevel: 0.03 }) : k.box(x + b0, y + y0, z + a0, x + b1, y + y1, z + a1, col, { bevel: 0.03 }));
                const col = c === 'a' ? 0x7a8c9a : 0xa8674a; side(-t, -h, t, -wide, 0, 1.9, col); side(-t, wide, t, h, 0, 1.9, col); side(-t, -wide, t, wide, high, 1.9, col); side(-t - 0.02, -h, t + 0.02, h, 1.9, 2, c === 'a' ? TINTS.x : 0xe0a04a);   // (seen from above: a blue one is for who has had of the blue cake)
                for (const s of [-1, 1]) side(-t - 0.05, s * (wide + 0.05) - 0.05, t + 0.05, s * (wide + 0.05) + 0.05, 0, high + 0.06, BRASS);
            }
            if (c === 'r') { k.box(x - h + 0.12, y + 0.045, z - h + 0.12, x + h - 0.12, y + 0.06, z + h - 0.12, 0x14181c); for (let i = -4; i <= 4; i++) k.box(x - h + 0.12, y + 0.06, z + i * 0.2 - 0.03, x + h - 0.12, y + 0.1, z + i * 0.2 + 0.03, 0x7b8994); }
            if (R.CAKES[c] !== undefined) { const s = [0.62, 0.8, 1.1][R.CAKES[c]]; k.at({ x, y: y + 0.04, z }, () => { k.lathe([[0, 0.55], [0.05, 0.6]], 0xf6f3ea, { n: 20, end: true }); k.lathe([[0.05, 0.32 * s], [0.05 + 0.26 * s, 0.32 * s]], TINTS[c], { n: 16, end: true }); k.lathe([[0.05 + 0.26 * s, 0.24 * s], [0.05 + 0.34 * s, 0.2 * s]], 0xfff6e0, { n: 12, end: true }); k.box(-0.05, 0.05 + 0.34 * s, -0.05, 0.05, 0.16 + 0.34 * s, 0.05, 0xd8432f, { bevel: 0.02 }); }); }
        });
        add(k); const g = Z.at(R.find(rowsZ, 'G')[0]); disc([g[0], Z.y + 0.09, g[1]], 0.7, 0xffc94d); post([g[0], Z.z - 0.9], 'sizes', Z.y);
    }
    let size = 1, onCake = '', inSizes = false; const TIMES = [0.42, 1, 1.85];
    const setSizes = () => { const want = new Set(); cells(rowsZ, (c, at) => { if (!R.fits(rowsZ, at, size)) want.add(at.join(',')); }); shutZ.set(want); }; setSizes();
    const EATEN = ['A blue cake. The floor comes up to meet you, and goes on coming. You are the size of a cat.', 'A plain cake. You are the size you were.', 'A red cake. Your knees go away from you, then the ground. You are the size of a shed.'];
    function resize(n, says = true) { if (n === size) return; size = n; grow(TIMES[n]); setSizes(); cue('ui_find'); if (says) notice(EATEN[n]); }
    function sizesFrame(M) {
        const c = Z.of(M.at[0], M.at[2]), inside = within(Z, c) && M.at[1] < Z.y + 1.9;
        if (inside && !inSizes) show([Z.mid[0], Z.y, Z.mid[1] + 1.8], 32);
        if (!inside && inSizes) resize(1, false);
        inSizes = inside; if (!inside) return;
        const x = rowsZ[c[1]][c[0]], [mx, mz] = Z.at(c), k = c.join(','), on = R.CAKES[x] !== undefined && Math.hypot(M.at[0] - mx, M.at[2] - mz) < 0.75;
        if (on && onCake !== k) { onCake = k; resize(R.CAKES[x]); } else if (!on) onCake = '';
        if (x === 'G') solve('sizes');
    }

    // ---------- the Shade ----------
    const H = court(COURTS.shade), rowsH = R.SHADE, dark = [0, 1, 2, 3].map(f => R.shadeOf(rowsH, f)); rim(H, 0.4);
    const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(H.cell - 0.06, 0.1, H.cell - 0.06), new THREE.MeshBasicMaterial({ toneMapped: false }), H.n * H.n), paint = new THREE.Color();
    {
        const k = kit(['solid']), m = new THREE.Matrix4();
        cells(rowsH, (c, at) => {
            const [x, z] = H.at(at), y = H.y; m.makeTranslation(x, y + 0.02, z); tiles.setMatrixAt(at[1] * H.n + at[0], m);
            if (c >= '1' && c <= '9') { const t = 0.55 + +c * 0.62; k.box(x - 0.72, y, z - 0.72, x + 0.72, y + t, z + 0.72, shade(0x8c86a0, 1.06 - +c * 0.05), { bevel: 0.08 }); k.box(x - 0.8, y + t, z - 0.8, x + 0.8, y + t + 0.12, z + 0.8, 0xd9d2e6, { bevel: 0.04 }); const h = H.cell / 2 - 0.12; fixed.push(box(x - h, z - h, x + h, z + h, y)); }
            if (c === 'p' || c === 'L') { const tint = c === 'L' ? 0xd8432f : 0x3a7f86; k.rod([x + 0.62, y, z + 0.62], [x + 0.62, y + 2.1, z + 0.62], 0.05, WOOD); k.at({ x: x + 0.3, y: y + 1.95, z: z + 0.3 }, () => k.lathe([[0, 0.98], [0.2, 0.62], [0.34, 0.06]], tint, { n: 10, end: true })); if (c === 'L') { k.rod([x, y, z - 0.5], [x, y + 0.8, z - 0.5], 0.07, INK); k.at({ x, y: y + 0.86, z: z - 0.5 }, () => k.lathe([[0, 0.34], [0.07, 0.34]], BRASS, { n: 16, end: true })); } }
        });
        tiles.receiveShadow = false; group.add(tiles); add(k); const g = H.at(R.find(rowsH, 'G')[0]); disc([g[0], H.y + 0.1, g[1]], 0.7, 0xffc94d); post([g[0], H.z - 0.9], 'shade', H.y);
    }
    // the lamp on its long arm: over the court from one of its sides
    const arm = new THREE.Group(), sun = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 14), glowing(0xfff0b0)); arm.position.set(H.mid[0], H.y, H.mid[1]); sun.position.set(0, 5.2, -(H.n * H.cell / 2 + 3)); arm.add(sun); { const k = kit(['solid']); k.rod([0, -0.4, -(H.n * H.cell / 2 + 3)], [0, 5, -(H.n * H.cell / 2 + 3)], 0.12, INK); add(k, [0, 0, 0], arm); } group.add(arm);
    let from = 0, inShade = false, shadeSaid = false; const LIGHT = new THREE.Color(0xf6dc8e), DIM = new THREE.Color(0x4d5a78);
    function setShade() { for (let v = 0; v < H.n; v++) for (let u = 0; u < H.n; u++) tiles.setColorAt(v * H.n + u, paint.copy(dark[from].has(`${u},${v}`) ? DIM : LIGHT).multiplyScalar(0.95 + ((u * 3 + v * 5) % 4) * 0.025)); tiles.instanceColor.needsUpdate = true; }
    setShade();
    function swing(at) { if (!nearBy(H, at)) { notice('Too far to reach.'); return; } const M = me(); from = (from + 1) % 4; cue('lever'); setShade(); if (!dark[from].has(H.of(M.at[0], M.at[2]).join(','))) carry(H.at(at), M.yaw); }
    function shadeFrame(seconds, M) {
        const want = -from * Math.PI / 2; let d = want - arm.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); arm.rotation.y += d * Math.min(1, seconds * 4);
        const c = H.of(M.at[0], M.at[2]), inside = within(H, c) && M.at[1] < H.y + 1.6;
        if (inside && !inShade) { show([H.mid[0], H.y, H.mid[1] + 1.8], 31); if (!shadeSaid) { shadeSaid = true; notice('A lamp on a long arm, very bright. A card on the wall: “Guests are asked to keep out of the light.”'); } }
        if (!inside && inShade) { from = 0; setShade(); }
        inShade = inside; if (!inside) return;
        if (!dark[from].has(c.join(','))) {   // how far into the light: a corner cut is forgiven, a square crossed is not
            const [mx, mz] = H.at(c), h = H.cell / 2; let deep = Infinity;
            for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((a || b) && dark[from].has(`${c[0] + a},${c[1] + b}`)) deep = Math.min(deep, Math.hypot(a ? h - a * (M.at[0] - mx) : 0, b ? h - b * (M.at[2] - mz) : 0));
            if (deep > 0.6) { from = 0; inShade = false; blink(); cue('empty_click'); carry(H.out, 0); setShade(); notice('“Kindly keep out of the light.” You are back at the way in, and slightly pink.'); return; }
        }
        if (rowsH[c[1]][c[0]] === 'G') solve('shade');
    }

    // ---------- the Committee ----------
    const [cx, cz] = COURTS.heads, cy = groundAt(cx, cz);
    const plaque = (text, { wide = 3, high = 1.15, size = 40, ground = '#f6efdc', ink = '#2b2622' } = {}) => {
        const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * high / wide); const g = c.getContext('2d'); g.fillStyle = ground; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = ink; g.lineWidth = 5; g.strokeRect(9, 9, c.width - 18, c.height - 18);
        g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; let px = size, lines;
        do { g.font = `600 ${px}px Georgia, serif`; lines = ['']; for (const w of text.split(' ')) { const t = (lines[lines.length - 1] + ' ' + w).trim(); if (g.measureText(t).width > c.width - 52) lines.push(w); else lines[lines.length - 1] = t; } px -= 2; } while (lines.length * px * 1.25 > c.height - 34 && px > 14);
        lines.forEach((l, i) => g.fillText(l, c.width / 2, c.height / 2 + (i - (lines.length - 1) / 2) * px * 1.25));
        const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, toneMapped: false })); s.scale.set(wide, high, 1); return s;
    };
    const headAt = (i, n) => { const a = (i - (n - 1) / 2) * (n > 4 ? 0.62 : 0.7); return [cx + Math.sin(a) * 4.9, cz + 2.4 - Math.cos(a) * 4.6]; };
    const sittings = R.SITTINGS.map((s, si) => {
        const g = new THREE.Group(), n = s.heads.length; group.add(g);
        s.heads.forEach(([says], i) => {
            const [x, z] = headAt(i, n), k = kit(['solid']), tint = [0xb9b4a8, 0xa9a7b4, 0xb6a48f, 0x9fae9f, 0xb8a0a0][i], w = 0.27 + (i % 3) * 0.03;
            k.box(-0.42, 0, -0.36, 0.42, 0.95, 0.36, DARK, { bevel: 0.05 }); k.box(-0.48, 0.95, -0.42, 0.48, 1.05, 0.42, STONE, { bevel: 0.03 }); k.box(-0.34, 1.05, -0.2, 0.34, 1.25, 0.2, tint, { bevel: 0.09 }); k.box(-w, 1.22, -0.26, w, 1.86, 0.24, tint, { bevel: 0.13 });
            k.box(-0.06, 1.45, 0.2, 0.06, 1.62, 0.34, shade(tint, 0.92), { bevel: 0.03 }); for (const e of [-1, 1]) { k.box(e * 0.13 - 0.05, 1.6, 0.225, e * 0.13 + 0.05, 1.65, 0.262, INK); k.box(e * w - 0.05, 1.46, -0.08, e * w + 0.05, 1.64, 0.06, tint, { bevel: 0.03 }); } k.box(-0.1, 1.35, 0.225, 0.1, 1.38, 0.262, INK);
            if (i % 2) k.box(-w - 0.03, 1.78, -0.29, w + 0.03, 1.96, 0.27, shade(tint, 0.75), { bevel: 0.08 });
            const h = add(k, [x, cy, z], g); h.rotation.y = Math.atan2(cx - x, cz + 3.4 - z);
            const p = plaque(`${R.HEADS[i].toUpperCase()}: ${says}`, { wide: 2.5, high: 1.2, size: 46 }); p.position.set(x, cy + 2.75, z); g.add(p);
        });
        const rule = plaque(s.rule, { wide: 5.4, high: 0.95, size: 34, ground: '#2f5d62', ink: '#fff6e0' }); rule.position.set(cx, cy + 0.75, cz + 0.9); g.add(rule); g.visible = si === 0;
        return g;
    });
    { const k = kit(['solid']); for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) k.box(cx - 7 + i * 2 + 0.03, cy - 0.1, cz - 4 + j * 2 + 0.03, cx - 5 + i * 2 - 0.03, cy + 0.045, cz - 2 + j * 2 - 0.03, shade(STONE, 0.9 + ((i * 3 + j * 5) % 4) * 0.03), { bevel: 0.02 }); add(k); post([cx + 6.2, cz + 3], 'heads', cy); }
    let sitting = solved('heads') ? 2 : 0; const setHeads = () => sittings.forEach((g, i) => { g.visible = i === sitting; }); setHeads();
    function lookUnder(i) {
        if (solved('heads')) { notice('Only dust. The committee has risen.'); return; }
        const k = R.answersOf(R.SITTINGS[sitting])[0].k;
        if (i !== k) { const was = sitting; sitting = 0; setHeads(); cue('empty_click'); notice(`Nothing under ${R.HEADS[i]}. ${was ? 'The committee begins again, from the first question.' : 'The heads look a little further past you than before.'}`); return; }
        if (sitting < 2) { sitting++; setHeads(); cue('ui_find'); notice(`A key — to the next question. ${['', 'Four heads now.', 'Five heads now, and they are being difficult.'][sitting]} Read what is written over them: the rule has changed.`); return; }
        solve('heads');
    }

    // ---------- the Scales ----------
    const [sx, sz] = COURTS.scales, sy = groundAt(sx, sz), beam = new THREE.Group(), geese = [], ARM = 2.1;
    {
        const k = kit(['solid']); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) k.box(sx - 6 + i * 2 + 0.03, sy - 0.1, sz - 3 + j * 2 + 0.03, sx - 4 + i * 2 - 0.03, sy + 0.045, sz - 1 + j * 2 - 0.03, shade(STONE, 0.9 + ((i * 3 + j * 5) % 4) * 0.03), { bevel: 0.02 });
        k.box(-0.5 + sx, sy, sz - 1.9, sx + 0.5, sy + 0.25, sz - 1.1, DARK, { bevel: 0.05 }); k.rod([sx, sy + 0.2, sz - 1.5], [sx, sy + 2.5, sz - 1.5], 0.11, BRASS, { n: 10 });
        k.box(sx - 4.6, sy, sz + 1.5, sx + 4.6, sy + 0.42, sz + 2.2, WOOD, { bevel: 0.05 }); add(k); fixed.push(box(sx - 4.6, sz + 1.5, sx + 4.6, sz + 2.2, sy, sy + 0.5), box(sx - 0.5, sz - 1.9, sx + 0.5, sz - 1.1, sy)); post([sx - 5.4, sz - 2.2], 'scales', sy);
        const b = kit(['solid']); b.rod([-ARM, 0, 0], [ARM, 0, 0], 0.07, BRASS, { n: 8 }); add(b, [0, 0, 0], beam); beam.position.set(sx, sy + 2.45, sz - 1.5); group.add(beam);
    }
    const pans = [-1, 1].map(s => { const k = kit(['solid']); k.lathe([[-1.62, 0.5], [-1.55, 0.95], [-1.5, 0.98]], BRASS, { n: 22 }); k.lathe([[-1.6, 0.9], [-1.59, 0.9]], shade(BRASS, 0.8), { n: 22, end: true }); for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5; k.rod([0, 0, 0], [Math.cos(a) * 0.94, -1.52, Math.sin(a) * 0.94], 0.018, INK, { n: 4 }); } return { s, g: add(k) }; });
    for (let i = 0; i < 9; i++) { const k = kit(['solid']), t = [0xf6f3ea, 0xe6dfcf][i % 2]; k.box(-0.2, 0.05, -0.3, 0.2, 0.42, 0.28, t, { bevel: 0.13 }); k.rod([0, 0.34, 0.2], [0, 0.72, 0.3], 0.075, t, { n: 8 }); k.box(-0.085, 0.66, 0.2, 0.085, 0.83, 0.42, t, { bevel: 0.05 }); k.box(-0.04, 0.7, 0.4, 0.04, 0.76, 0.54, 0xe89a2e, { bevel: 0.01 }); k.box(-0.07, 0.3, -0.44, 0.07, 0.4, -0.26, t, { bevel: 0.03 }); for (const e of [-1, 1]) k.box(e * 0.1 - 0.04, 0, -0.04, e * 0.1 + 0.04, 0.06, 0.12, 0xe89a2e); const g = add(k), tag = plaque(String(i + 1), { wide: 0.42, high: 0.42, size: 330 }); tag.position.y = 1.12; g.add(tag); geese.push(g); }
    let flock = R.flockOf(0, Math.random), tilt = 0; const ruled = R.FLOCKS.map(f => { const p = plaque(f.rule, { wide: 5, high: 0.95, size: 34, ground: '#2f5d62', ink: '#fff6e0' }); p.position.set(sx, sy + 0.7, sz + 0.35); group.add(p); return p; });
    const LEFT = ['no weighings', 'one weighing', 'two weighings'], nth = (i) => `Goose ${i + 1}`;
    const gooseAt = (i) => { const side = flock.on[i], n = R.FLOCKS[flock.i].n; if (!side) return [sx + (i - (n - 1) / 2) * 0.98, sy + 0.42, sz + 1.85]; const on = flock.on.map((s, j) => (s === side ? j : -1)).filter(j => j >= 0), q = on.indexOf(i), a = q * 2.4, r = on.length > 1 ? 0.34 + (q > 3 ? 0.28 : 0) : 0, p = pans[side < 0 ? 0 : 1].g.position; return [p.x + Math.cos(a) * r, p.y - 1.55, p.z + Math.sin(a) * r]; };
    const toPan = (i, side) => { flock.on[i] = side; tilt = 0; cue('block_wood'); };
    function weighNow() {
        if (solved('scales')) { notice('Level. It has nothing more to say.'); return; }
        const max = R.FLOCKS[flock.i].tries, l = flock.on.filter(s => s < 0).length, r = flock.on.filter(s => s > 0).length;
        if (!l && !r) { notice('There is nothing on it.'); return; }
        if (l !== r) { notice(`${l} on the left and ${r} on the right. The scales decline: as many on each, please.`); return; }
        if (flock.used >= max) { notice('You have had your weighings. Point out the one you mean.'); return; }
        flock.used++; tilt = R.weigh(flock); cue('lever');
        notice(`${tilt < 0 ? 'The left pan goes down.' : tilt > 0 ? 'The right pan goes down.' : 'Level, exactly.'} ${flock.used === max ? 'That was the last: now point out the one.' : `You have ${LEFT[max - flock.used]} left.`}`);
    }
    function thisOne(i) {
        if (i === flock.odd) {
            if (flock.i === 0) { flock = R.flockOf(1, Math.random); tilt = 0; cue('ui_find'); notice('That is the heavy one. The geese are changed for four others: one of these is wrong — too heavy, or too light, nobody remembers.'); return; }
            solve('scales'); return;
        }
        const n = flock.odd; flock = R.flockOf(flock.i, Math.random); tilt = 0; cue('empty_click'); notice(`It was not: it was goose ${n + 1}. They are taken away and mixed, and set out again.`);
    }
    function scalesFrame(seconds) {
        beam.rotation.z = toward(beam.rotation.z, -tilt * 0.2, seconds * 0.35);
        for (const p of pans) p.g.position.set(sx + p.s * ARM * Math.cos(beam.rotation.z), sy + 2.45 + p.s * ARM * Math.sin(beam.rotation.z), sz - 1.5);
        geese.forEach((g, i) => { g.visible = i < R.FLOCKS[flock.i].n; if (g.visible) { const p = gooseAt(i), f = Math.min(1, seconds * 9); g.position.set(g.position.x + (p[0] - g.position.x) * f, g.position.y + (p[1] - g.position.y) * f, g.position.z + (p[2] - g.position.z) * f); } });
        ruled.forEach((p, i) => { p.visible = i === flock.i; });
    }
    geese.forEach((g, i) => { if (i < 9) g.position.set(...gooseAt(i)); });

    // ---------- the tower ----------
    let at = '';   // whose place one stands in: looked at from near, once
    const [tx, tz] = COURTS.tower, ty = groundAt(tx, tz), ray = new THREE.Group();
    {
        const k = kit(['solid']); k.at({ x: tx, y: ty, z: tz }, () => { k.lathe([[-0.4, 2.7], [0.35, 2.7], [0.4, 2.35]], DARK, { n: 20, end: true }); k.lathe([[0.4, 2.1], [4, 1.75]], CHALK, { n: 20 }); k.lathe([[4, 1.75], [6.6, 1.5]], 0xd8432f, { n: 20 }); k.lathe([[6.6, 1.5], [9, 1.3]], CHALK, { n: 20, end: true }); k.lathe([[9, 1.75], [9.2, 1.75]], DARK, { n: 20, start: true, end: true }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; k.rod([Math.cos(a) * 1.05, 9.2, Math.sin(a) * 1.05], [Math.cos(a) * 1.05, 11, Math.sin(a) * 1.05], 0.06, INK); } k.lathe([[11, 1.4], [11.8, 0.7], [12.2, 0.05]], 0xd8432f, { n: 20, start: true, end: true }); k.box(-0.55, 0.35, 1.9, 0.55, 2.4, 2.2, WOOD, { bevel: 0.04 }); k.box(0.3, 1.3, 2.2, 0.4, 1.4, 2.27, BRASS); }); add(k); fixed.push(box(tx - 1.9, tz - 1.9, tx + 1.9, tz + 1.9, ty));
        NAMES.forEach((id, i) => { const a = (i - 2.5) * 0.3; lamp(id, [tx + Math.sin(a) * 2.05, ty + 3, tz + Math.cos(a) * 2.05], 0.15); });
        ray.position.set(tx, ty + 10.1, tz); for (const s of [0, Math.PI]) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.6, 44, 20, 1, true).translate(0, -22, 0).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.AdditiveBlending })); c.rotation.y = s; ray.add(c); } ray.add(new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), glowing(0xfff0b0))); ray.visible = false; group.add(ray);
    }
    function towerDoor() {
        const n = lit();
        if (n < NAMES.length) { notice(`Locked. Over the door are six small lamps, and ${n ? `${n} of them ${n === 1 ? 'is' : 'are'} lit` : 'none of them is lit'}: one for each of the things to be worked out on this island.`); return; }
        if (solved('tower')) { notice('Stairs, and at the top the light, going round. A form on the last step: “Subject continued after being told there was nothing further.”'); return; }
        mark('cur.tower', { coins: 200, things: { 'f.aquarium': 1 } }); cue('ui_find'); notice('The door is open. In your bag: a tank of glassfish and 200 coins — and over you the light begins to turn. A card: “Thank you for your curiosity. It has been noted.”');
    }
    return {
        solids: () => [...fixed, ...shutY.of(), ...shutZ.of()],
        frame(seconds, now, here) {
            const M = me();
            group.visible = here || !M;
            for (const [id, list] of Object.entries(lamps)) for (const m of list) m.material.color.lerp(solved(id) ? LIT : OFF, Math.min(1, seconds * 3));
            ray.visible = solved('tower'); ray.rotation.y = now * 0.5;
            if (!here || !M) { if (size !== 1) resize(1, false); onIce = false; return; }
            for (const [id, [x, z], far] of [['heads', [cx, cz], 15], ['scales', [sx, sz], 13]]) { const by = Math.hypot(M.at[0] - x, M.at[2] - z) < 6; if (by && at !== id) { at = id; show([x, cy + 1, z + 1.3], far); } else if (!by && at === id) at = ''; }
            pondFrame(seconds, M); yearsFrame(M); sizesFrame(M); shadeFrame(seconds, M); scalesFrame(seconds);
        },
        targets() {
            const out = [], t = (key, name, at, r, h, rows, look) => out.push({ kind: 'puzzle', key: 'riddle.' + key, name, at, r, h, rows, look });
            t('tower', 'A tower', [tx, ty, tz + 2], 1.1, 2.6, [['Try the door', towerDoor]], `A lighthouse, a good way from any water. ${lit()} of the six lamps over its door are lit.`);
            if (inYears) cells(rowsY, (c, at) => {
                const [x, z] = Y.at(at);
                if (c === 'b') t('bell.' + at, 'A bell', [x, Y.y, z - 0.4], 0.8, 1.7, [['Ring it', () => yearsDo(at, 'ring')]], 'A bell in a wooden frame. It is here in both years.');
                if (!'123'.includes(c)) return;
                const tree = R.hasTree(yr.trees, +c);
                if (yr.now && tree) t('bed.' + c, 'An oak', [x, Y.y, z], 0.95, 2.6, [['Take an acorn', () => yearsDo(at, 'pick')]], 'An oak, some hundred years old. You planted it a moment ago. Its roots have gone under everything near it, and through a wall.');
                else t('bed.' + c, 'A bed of earth', [x, Y.y, z], 0.9, 0.35, yr.now ? [['Look', () => notice('Dry earth, hard as a plate. Nothing would take in it now. A hundred years ago, perhaps.')]] : tree ? [['Dig it up', () => yearsDo(at, 'dig')]] : [['Plant the acorn', () => (yr.hand ? yearsDo(at, 'plant') : notice('You have no acorn. An oak would have.'))]], 'A square of earth among the slabs, close by a wall.');
            });
            if (inShade) for (const at of R.find(rowsH, 'L')) { const [x, z] = H.at(at); t('wheel.' + at, 'A wheel', [x, H.y, z - 0.4], 0.7, 1.1, [['Swing the lamp round', () => swing(at)]], 'A brass wheel under a red parasol. It turns one way only.'); }
            const n = R.SITTINGS[sitting].heads.length; for (let i = 0; i < n; i++) { const [x, z] = headAt(i, n); t('head.' + i, R.HEADS[i], [x, cy, z], 0.6, 2, [['Look under it', () => lookUnder(i)]], `“${R.SITTINGS[sitting].heads[i][0]}” ${R.SITTINGS[sitting].rule}`); }
            t('scales', 'The scales', [sx, sy, sz - 1.5], 0.7, 2.4, [['Weigh', weighNow]], `${R.FLOCKS[flock.i].rule} You have ${LEFT[Math.max(0, R.FLOCKS[flock.i].tries - flock.used)]} left. As many on each pan.`);
            if (!solved('scales')) for (let i = 0; i < R.FLOCKS[flock.i].n; i++) { const g = geese[i].position, s = flock.on[i]; t('goose.' + i, nth(i), [g.x, g.y, g.z], 0.36, 0.95, [...(s !== -1 ? [['Put it on the left pan', () => toPan(i, -1)]] : []), ...(s !== 1 ? [['Put it on the right pan', () => toPan(i, 1)]] : []), ...(s ? [['Put it back', () => toPan(i, 0)]] : []), ['This is the one', () => thisOne(i)]], 'A stone goose. They all look alike, and all look at you.'); }
            return out;
        },
        debug: { pond: () => ({ board, onIce, gliding: !!glide, ...ice }), years: () => ({ ...yr }), size: () => size, from: () => from, sitting: () => sitting, flock: () => ({ ...flock }), courts: { I, Y, Z, H }, yearsDo, swing, lookUnder, toPan, weighNow, thisOne, towerDoor, board: (n) => { board = n; setPond(); } },
    };
}
