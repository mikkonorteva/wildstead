// What a fight looks like when something happens in it (Mikko 26.12.2026: "näyttävyyttä … suuliekit aseissa yms"):
// the flash at a muzzle, the line a round draws, the case it throws out, what flies where it lands; a blow, a kick, a
// barrel going up, fists coming down; the view shaken by it, time held for a moment as it lands — and the last blow of
// all seen from close by, slowly. Made of City's own sparks, stars and blasts (heavy/*.js): crisp, nothing soft.
//
//   const fx = fightFx({ scene, groundY, sight(from, aim, far) → where something is in the way, or null })
//   fx.shot(from, to, weapon, hit)   fired: from the muzzle to where it went ([x, y, z]); hit: into one of them
//   fx.hit(at, dir, hard) · fx.dirt(at) · fx.burn(at)
//   fx.crash(at): something thrown came down, or up against something · fx.blast(at, reach) · fx.smash(at, great)
//   fx.debris(at, dir, colours, n, hard): something broken, and which way it went · fx.flare(at): a fire bottle
//   fx.shake(much) · fx.slow(rate, seconds)
//   fx.closeup(at, by, seconds, { far, posts })   posts: [[x, z]] what else stands in the way (dead trees); the view goes there, and comes back by itself · fx.close() → whether it is there
//   fx.pace(seconds) → so much of them as goes by now
//   fx.frame(seconds) each frame · fx.look(camera) just before drawing → puts the camera back when called
import * as THREE from 'three';
import { boomOf, burnAt, flashAt, pieceAt, puffAt, scorchAt } from './heavy/heavy-look.js';
import { sparkLayer, sparks, sparksOn, star, stars, starsOn } from './heavy/sparks.js';
import { toonBall, toonRing } from './heavy/toonboom.js';

// flash: how large the star is, metres; kick: how much the view feels it; n: how many rounds are seen to go
const GUNS = { pistol: { flash: 0.95, kick: 0.05, n: 1 }, revolver: { flash: 1.35, kick: 0.09, n: 1 }, smg: { flash: 0.9, kick: 0.045, n: 1 }, shotgun: { flash: 1.9, kick: 0.16, n: 7 }, carbine: { flash: 1.4, kick: 0.08, n: 1 }, rifle: { flash: 1.8, kick: 0.15, n: 1 }, arclance: { flash: 1.6, kick: 0.1, n: 1, cold: true } };
const DUST = ['#8a7a5e', '#5b5348'], IN = 0.28, OUT = 0.5;
const rnd = (a, b) => a + Math.random() * (b - a);

export function fightFx({ scene, groundY, sight = () => null }) {
    scene.add(sparkLayer, stars);
    const lines = [], LINE = new THREE.BoxGeometry(1, 1, 1);
    const lineOf = (cold) => new THREE.MeshBasicMaterial({ color: cold ? 0x9fe8ff : 0xffe6a0, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const LINES = [lineOf(false), lineOf(true)];
    let shaken = 0, held = null, close = null, time = 0;
    const on = (at) => groundY(at[0], at[2]);

    function shot(from, to, weapon, hit) {
        const g = GUNS[weapon], d = to.map((v, i) => v - from[i]), long = Math.hypot(...d) || 1, dir = d.map(v => v / long);
        if (!g) return;
        star(from, g.cold ? 0x7fe0ff : 0xffc860, g.flash, 0.09); star(from, 0xffffff, g.flash * 0.45, 0.06);
        for (let i = 0; i < 3; i++) toonBall({ kind: 'fire', at: from.map((v, k) => v + dir[k] * (0.1 + i * 0.13 * g.flash)), v: dir.map(v => v * 3), drag: 8, r: [0.09 * g.flash, (0.17 - i * 0.045) * g.flash], life: 0.09 + i * 0.015 });   // (a tongue of it, out ahead)
        sparks(from, { color: g.cold ? '#9fe8ff' : '#ffcf6a', n: Math.round(9 * g.flash), fast: 15, dir, wide: 0.5, life: 0.16, thick: 0.025 });
        flashAt([from[0] + dir[0] * 0.4, from[1] + 0.25, from[2] + dir[2] * 0.4], 46 * g.flash, 0.1, g.cold ? 0x7fd8ff : 0xffb060);
        puffAt(from);
        for (let i = 0; i < g.n; i++) {
            const m = new THREE.Mesh(LINE, LINES[g.cold ? 1 : 0]), end = g.n > 1 ? to.map(v => v + rnd(-0.05, 0.05) * long) : to, e = end.map((v, k) => v - from[k]), l = Math.hypot(...e) || 1;
            m.renderOrder = 8; m.visible = false; scene.add(m);
            lines.push({ m, from, dir: e.map(v => v / l), long: l, gone: 0, thick: g.n > 1 ? 0.014 : 0.024 });
        }
        if (!g.cold && weapon !== 'revolver') { const side = [-dir[2], 0, dir[0]]; pieceAt(from.map((v, k) => v - dir[k] * 0.25), [side[0] * rnd(1.4, 2.2), rnd(2, 2.8), side[2] * rnd(1.4, 2.2)], 0.045, 2.5, on(from), 0xd9a63a); }   // (its case, out to the right)
        shake(g.kick);
        if (!hit) dirt([to[0], Math.max(to[1], on(to)), to[2]]);
    }
    function hit(at, dir, hard = false) {
        const floor = on(at), n = hard ? 2 : 1;
        star(at, hard ? 0xffd23a : 0xfff0c8, hard ? 1.7 : 0.95, hard ? 0.13 : 0.08);
        sparks(at, { color: hard ? '#ffc04a' : '#f0dcae', n: 14 * n, fast: 9, dir, wide: 1, life: 0.3, thick: 0.03, floor });
        for (let i = 0; i < 4 * n; i++) pieceAt(at, [dir[0] * rnd(1, 4) + rnd(-1.4, 1.4), rnd(1, 3.6), dir[2] * rnd(1, 4) + rnd(-1.4, 1.4)], rnd(0.05, 0.12), rnd(0.9, 1.6), floor, [0x4c4a44, 0x6b665a, 0x35312c][i % 3]);   // (what they are stuffed with: dust and dry bits)
        for (let i = 0; i < 2 * n; i++) toonBall({ kind: 'dust', at, v: [dir[0] * rnd(0.6, 2), rnd(0.2, 1), dir[2] * rnd(0.6, 2)], drag: 3, r: [0.08, rnd(0.22, 0.36) * (hard ? 1.4 : 1)], life: rnd(0.35, 0.6) });
        slow(0.12, hard ? 0.13 : 0.06);
        shake(hard ? 0.12 : 0.05);
    }
    function dirt(at) {
        sparks(at, { color: DUST[0], n: 12, fast: 6, dir: [0, 1, 0], wide: 0.9, life: 0.35, thick: 0.035, floor: on(at) });
        for (let i = 0; i < 2; i++) toonBall({ kind: 'dust', at, v: [rnd(-0.5, 0.5), rnd(0.8, 1.8), rnd(-0.5, 0.5)], drag: 3, r: [0.08, rnd(0.22, 0.34)], life: rnd(0.4, 0.7) });
    }
    function crash(at) {
        const floor = on(at);
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + rnd(-0.3, 0.3), v = rnd(1.4, 2.6); toonBall({ kind: 'dust', at: [at[0], floor + 0.12, at[2]], v: [Math.cos(a) * v, rnd(0.2, 0.8), Math.sin(a) * v], drag: 3, r: [0.12, rnd(0.3, 0.46)], life: rnd(0.5, 0.85) }); }
        sparks([at[0], floor + 0.2, at[2]], { color: DUST[1], n: 12, fast: 6, dir: [0, 1, 0], wide: 1.6, life: 0.4, thick: 0.04, floor });
        shake(0.1);
    }
    function blast(at, reach) { boomOf(at, reach * 1.25, '#ff6a3d'); scorchAt(at, reach * 0.75); shake(0.5); }
    // what a wall, a bank, a barricade throws out as it breaks
    function debris(at, dir, colors, n, hard = 1) {
        const floor = on(at);
        for (let i = 0; i < n; i++) pieceAt([at[0] + rnd(-0.35, 0.35), at[1] + rnd(-0.5, 0.6), at[2] + rnd(-0.35, 0.35)], [(dir[0] * rnd(1.5, 5) + rnd(-1.8, 1.8)) * hard, rnd(1.5, 5.5) * hard, (dir[2] * rnd(1.5, 5) + rnd(-1.8, 1.8)) * hard], rnd(0.07, 0.2), rnd(1.6, 3), floor, Array.isArray(colors) ? colors[i % 4 === 3 ? 1 : 0] : colors);
        for (let i = 0; i < Math.min(5, n / 2); i++) toonBall({ kind: 'dust', at: [at[0] + rnd(-0.3, 0.3), at[1] * 0.5 + floor * 0.5 + 0.2, at[2] + rnd(-0.3, 0.3)], v: [dir[0] * rnd(0.4, 2) + rnd(-0.8, 0.8), rnd(0.3, 1.4), dir[2] * rnd(0.4, 2) + rnd(-0.8, 0.8)], drag: 2.6, r: [0.14, rnd(0.35, 0.6)], life: rnd(0.6, 1.2) });
        if (n > 8) shake(0.1);
    }
    function flare(at) {
        star([at[0], at[1] + 0.4, at[2]], 0xffb04a, 1.8, 0.12); flashAt([at[0], at[1] + 0.8, at[2]], 60, 0.25, 0xff9040);
        sparks([at[0], at[1] + 0.2, at[2]], { color: '#ffb04a', n: 26, fast: 9, dir: [0, 1, 0], wide: 1.6, life: 0.5, thick: 0.035, floor: on(at) });
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, v = rnd(1.5, 4); toonBall({ kind: 'fire', at: [at[0], at[1] + 0.15, at[2]], v: [Math.cos(a) * v, rnd(0.8, 3), Math.sin(a) * v], drag: 3, r: [0.14, rnd(0.25, 0.45)], life: rnd(0.35, 0.7) }); }
        shake(0.12);
    }
    function smash(at, great) {
        const floor = on(at), n = great ? 12 : 4, R = great ? 2 : 0.8;
        if (great) { toonRing([at[0], floor, at[2]], 3.4, 0.35); scorchAt([at[0], floor, at[2]], 1.5); slow(0.15, 0.09); }
        for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, v = rnd(2, 4) * R; toonBall({ kind: 'dust', at: [at[0], floor + 0.15, at[2]], v: [Math.cos(a) * v, rnd(0.3, 1.2), Math.sin(a) * v], drag: 3.4, r: [0.14 * R, rnd(0.3, 0.5) * R], life: rnd(0.6, 1.1) }); }
        for (let i = 0; i < n; i++) pieceAt([at[0] + rnd(-0.5, 0.5), floor + 0.1, at[2] + rnd(-0.5, 0.5)], [rnd(-2, 2) * R, rnd(2, 4.5), rnd(-2, 2) * R], rnd(0.06, 0.12) * (great ? 1.8 : 1), rnd(1.4, 2.4), floor, i % 2 ? 0x6e5a40 : 0x554733);
        shake(great ? 0.42 : 0.08);
    }
    const shake = (much) => { shaken = Math.min(0.6, Math.max(shaken, much)); };
    const slow = (rate, seconds) => { const till = performance.now() + seconds * 1000; if (!held || held.till < till) held = { rate, till }; };

    // From beside the line between them, low: whichever side nothing stands in the way of (none: from above).
    function closeup(at, by, seconds, { far = 3.6, posts = [] } = {}) {
        const dx = at[0] - by[0], dz = at[2] - by[2], l = Math.hypot(dx, dz) || 1, d = [dx / l, dz / l], to = [at[0] + d[0] * 0.6, at[1] + 0.95, at[2] + d[1] * 0.6];
        let from = null;
        const past = (p) => posts.some(([x, z]) => { const ex = p[0] - to[0], ez = p[2] - to[2], u = Math.max(0, Math.min(1.25, ((x - to[0]) * ex + (z - to[2]) * ez) / (ex * ex + ez * ez))); return Math.hypot(x - to[0] - ex * u, z - to[2] - ez * u) < 1.1; });
        const tight = (p) => [0, 1, 2, 3, 4, 5, 6, 7].some(i => sight(p, [Math.cos(i * Math.PI / 4), 0, Math.sin(i * Math.PI / 4)], 0.9));   // (right up against something)
        for (const back of [0.45, -0.35, 0.85, 0]) for (const s of [1, -1]) {
            if (from) continue;
            const p = [to[0] + (-d[1] * s - d[0] * back) * far, to[1] + far * 0.14, to[2] + (d[0] * s - d[1] * back) * far];
            p[1] = Math.max(p[1], groundY(p[0], p[2]) + 0.6);
            const a = p.map((v, k) => v - to[k]), long = Math.hypot(...a);
            if (!sight(to, a.map(v => v / long), long) && !past(p) && !tight(p)) from = p;
        }
        close = { from: new THREE.Vector3(...(from ?? [to[0] - d[0] * far * 0.5, to[1] + far, to[2] - d[1] * far * 0.5])), to: new THREE.Vector3(...to), t: 0, seconds };
        document.body.classList.add('closeup');
    }
    const was = new THREE.Vector3(), turned = new THREE.Quaternion(), goal = new THREE.Quaternion(), m4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
    return {
        shot, hit, dirt, crash, blast, debris, flare, smash, shake, slow, closeup, close: () => !!close,
        burn: (at) => { for (let i = 0; i < 4; i++) burnAt([at[0], at[1] + 0.3 + i * 0.3, at[2]], 0.7); },
        pace(seconds) { if (held && performance.now() > held.till) held = null; return held ? seconds * held.rate : seconds; },
        frame(seconds, real) {
            sparksOn(seconds); starsOn(seconds); time += real;
            shaken = shaken < 0.004 ? 0 : shaken * Math.exp(-real * 6.5);
            for (let i = lines.length - 1; i >= 0; i--) {
                const o = lines[i], first = !o.m.visible;
                if (!first) o.gone += 190 * seconds;
                const head = Math.min(o.long, o.gone + 5), tail = Math.max(0, o.gone);
                if (tail >= o.long) { scene.remove(o.m); lines.splice(i, 1); continue; }
                const mid = (head + tail) / 2; o.m.visible = true;
                o.m.position.set(o.from[0] + o.dir[0] * mid, o.from[1] + o.dir[1] * mid, o.from[2] + o.dir[2] * mid);
                o.m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...o.dir)); o.m.scale.set(o.thick, o.thick, head - tail);
            }
            if (close) { close.t += real; if (close.t > close.seconds + IN + OUT) { close = null; document.body.classList.remove('closeup'); } }
        },
        look(camera) {
            if (!shaken && !close) return () => {};
            was.copy(camera.position); turned.copy(camera.quaternion);
            if (close) {
                const { t, seconds } = close, u = t < IN ? t / IN : t < IN + seconds ? 1 : 1 - (t - IN - seconds) / OUT, k = u * u * (3 - 2 * u);
                goal.setFromRotationMatrix(m4.lookAt(close.from, close.to, UP));
                camera.position.lerp(close.from, k); camera.quaternion.slerp(goal, k);
            }
            if (shaken) {
                const s = shaken * (close ? 0.5 : 1), w = (f, p) => Math.sin(time * f + p) * 0.6 + Math.sin(time * f * 1.7 + p * 2.3) * 0.4;
                camera.position.x += w(47, 0) * s; camera.position.y += w(53, 1.7) * s; camera.position.z += w(41, 3.1) * s;
                camera.rotateZ(w(37, 0.6) * s * 0.03);
            }
            camera.updateMatrixWorld();
            return () => { camera.position.copy(was); camera.quaternion.copy(turned); camera.updateMatrixWorld(); };
        },
    };
}
