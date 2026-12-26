// The trials (src/trials): each can be done, and none by not thinking.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Goat from '../src/trials/goat.js';
import * as Bee from '../src/trials/bees.js';
import * as Fog from '../src/trials/fog.js';
import * as Pond from '../src/trials/fishing.js';
import * as C from '../src/trials/scarecrows.js';
import * as S from '../src/trials/seek.js';
import * as G from '../src/trials/rings.js';
import * as L from '../src/trials/lantern.js';
import * as D from '../src/trials/sheepdog.js';
import * as P from '../src/trials/soup.js';
import * as E from '../src/trials/letters.js';
import * as Q from '../src/trials/egg.js';

const rng = (s) => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
// Somebody in the field, at a walk: goes where told, looks where they go
function walker(crows = C.fresh()) {
    const me = { x: 0, z: C.FIELD.z - 0.5, yaw: 0 }, w = { me, crows, caught: false, t: 0 };
    w.tick = () => { const r = C.step(w.crows, me, 0.05); w.crows = r.crows; w.t += 0.05; if (r.caught) w.caught = true; };
    w.to = (x, z, until = () => false) => { for (let n = 0; n < 400 && !w.caught && !until(); n++) { const dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz); if (d < 0.1) break; me.yaw = Math.atan2(-dx, -dz); const by = Math.min(d, 2.3 * 0.05); me.x += dx / d * by; me.z += dz / d * by; w.tick(); } };
    w.wait = (yaw, s, until = () => false) => { me.yaw = yaw; for (let t = 0; t < s && !w.caught && !until(); t += 0.05) w.tick(); };
    return w;
}
test('The Scarecrows: they stand while they are looked at, and come when they are not', () => {
    const w = walker(), was = JSON.stringify(w.crows.map(c => [c.x, c.z])); w.wait(0, 5);
    assert.equal(JSON.stringify(w.crows.map(c => [c.x, c.z])), was);
    w.wait(Math.PI, 12); assert.ok(w.caught || w.crows.some(c => c.pole !== null));
    const out = C.fresh(), r = C.step(out, { x: 0, z: 30, yaw: Math.PI }, 1); assert.deepEqual(r.crows.map(c => [c.x, c.z]), C.STARTS);   // (nobody in the field: nobody moves)
    const run = walker(); run.to(0, -10.5); assert.ok(run.caught, 'straight through the middle of them is no good');
});
test('The Scarecrows: with a pole between it and oneself each finds its own', () => {
    // They are slower than somebody walking: led about, back turned, till a pole is on the way of one of them.
    const r = rng(11); let crows = C.fresh(), tries = 0;
    for (; tries < 60 && !C.done(crows); tries++) {
        const w = walker(crows), had = crows.filter(c => c.pole !== null).length, got = () => w.crows.filter(o => o.pole !== null).length > had;
        const free = C.POLES.filter((_, i) => !crows.some(c => c.pole === i)), p = free[Math.floor(r() * free.length)];
        for (let n = 0; n < 220 && !w.caught && !got(); n++) {   // (always on to the place from which the nearest to the pole would come over it, and clear of the others)
            const live = w.crows.filter(c => c.pole === null), c = live.sort((a, b) => Math.hypot(a.x - p[0], a.z - p[1]) - Math.hypot(b.x - p[0], b.z - p[1]))[0], d = Math.hypot(p[0] - c.x, p[1] - c.z) || 1;
            let best = null; for (let far = 1.4; far < 6; far += 0.6) for (const off of [0, 0.12, -0.12]) { const a = Math.atan2(p[1] - c.z, p[0] - c.x) + off, b = [p[0] + Math.cos(a) * far, p[1] + Math.sin(a) * far]; if (!C.inField(b[0] * 1.02, b[1] * 1.02)) continue; const near = Math.min(...live.map(o => Math.hypot(o.x - b[0], o.z - b[1]))), v = Math.min(near, 3.5) - Math.abs(off) * 3 - Math.hypot(b[0] - w.me.x, b[1] - w.me.z) * 0.12; if (!best || v > best.v) best = { v, b }; }
            if (!best) break;
            if (Math.hypot(best.b[0] - w.me.x, best.b[1] - w.me.z) > 0.4) { let k = 0; w.to(...best.b, () => k++ > 3 || got()); } else w.wait(Math.atan2(-(best.b[0] - p[0]), -(best.b[1] - p[1])), 0.15, got);
        }
        crows = w.caught ? C.again(w.crows) : w.crows.map((c, k) => (c.pole !== null ? c : C.fresh()[k]));
    }
    assert.ok(C.done(crows), JSON.stringify(crows)); assert.equal(new Set(crows.map(c => c.pole)).size, 4);
});
test('Hide and Seek: every riddle has one answer, too many wrong looks and they hide again, and the seventh is last', () => {
    assert.equal(new Set(S.PLACES.map(p => p.says)).size, S.PLACES.length);
    for (const [i, a] of S.PLACES.entries()) for (const b of S.PLACES.slice(i + 1)) assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) > 4, a.id + b.id);
    const r = rng(7); let s = S.deal(r); assert.equal(new Set(s.order).size, S.KIDS.length); assert.equal(S.lookBehind(s).done, false);
    const wrong = S.PLACES.map((_, i) => i).filter(i => !s.order.includes(i)); let t = s;
    for (let n = 0; n < S.MISSES; n++) { const o = S.look(t, wrong[n], r); assert.equal(o.what, 'nobody'); t = o.s; }
    const last = S.look(t, wrong[3], r); assert.equal(last.what, 'hide'); assert.equal(last.s.found, 0);
    while (S.riddle(s)) { const o = S.look(s, s.order[s.found], r); assert.equal(o.what, 'child'); s = o.s; }
    assert.equal(S.look(s, s.order[0], r).what, 'nobody'); assert.equal(S.lookBehind(s).done, true);
});
function flown(fast, dt = 1 / 60, after = G.RINGS.length) {
    let d = G.start(), i = 0, t = 0, low = 99; for (; t < 200 && i < after; t += dt) { const n = G.fly(d, G.pilot(d, i, fast), dt); if (G.through(i, d.at, n.at)) i++; d = n; low = Math.min(low, d.at[1]); }
    return { i, t, low };
}
test('The Rings: flown well they are all gone through in time, and with little to spare at a dawdle', () => {
    const quick = flown(true), slow = flown(false);
    assert.equal(quick.i, G.RINGS.length); assert.ok(quick.t < G.LIMIT * 0.65, 'quick ' + quick.t); assert.ok(quick.low > 0.6);
    assert.equal(slow.i, G.RINGS.length); assert.ok(slow.t > G.LIMIT * 0.75 && slow.t > quick.t * 1.2, 'slow ' + slow.t);
    assert.equal(G.through(0, [0, 3.5, 5], [0, 3.5, -5]), true); assert.equal(G.through(0, [4, 3.5, 5], [4, 3.5, -5]), false);
});
test('The Lantern: it can be reached with what there is, not without the beams, and a beam has to lie steady', () => {
    const put = (list, p) => { assert.equal(L.whyNot(list, p), null, JSON.stringify(p)); return [...list, p]; }, crate = (u, v) => ({ kind: 'crate', at: [u, v] }), beam = (u, v, way) => ({ kind: 'beam', at: [u, v], way });
    assert.equal(L.fewest(2).crates, L.PAR); assert.ok(L.PAR < L.CRATES); assert.ok(L.fewest(1).crates > L.CRATES); assert.ok(L.fewest(0).crates > L.CRATES);
    let p = []; assert.ok(L.whyNot(p, beam(5, 5, 0)));   // (nothing under the other end)
    for (const [u, v, n] of [[0, 3, 1], [1, 3, 2], [2, 4, 4], [4, 5, 1], [4, 3, 6]]) for (let i = 0; i < n; i++) p = put(p, crate(u, v));
    assert.ok(![...L.reached(L.heights(p))].some(k => L.canLight(L.heights(p), k % L.SIZE, Math.floor(k / L.SIZE))));
    p = put(p, beam(4, 5, 0)); p = put(p, beam(4, 3, 1)); const h = L.heights(p);
    assert.equal(p.filter(q => q.kind === 'crate').length, L.PAR); assert.ok(L.reached(h).has(2 * L.SIZE + 4)); assert.ok(L.canLight(h, 4, 2));
    assert.equal(L.topAt(p, 3, 5), p.length - 2); assert.equal(L.topAt([...p, crate(5, 5)], 3, 5), -1); assert.ok(L.whyNot(p, crate(4, 1))); assert.ok(L.whyNot(p, crate(0, 0), [0, 0]));
});
// ---------- those of 0.27 ----------
// A dog that knows its work: behind the one furthest off till they are together, then behind them all
function driven(seed, most = 150) {
    const r = rng(seed), dt = 1 / 30; let f = D.fresh().map(s => ({ ...s, x: s.x + (r() - 0.5) * 2, z: s.z + (r() - 0.5) * 2 })), dog = { x: 0, z: 11 };
    for (let t = 0; t < most; t += dt) {
        const n = D.inside(f); if (n.sheep === D.SHEEP) return { t, odd: n.odd };
        const out = f.filter(s => !s.odd && !D.penned(s)), mx = out.reduce((a, s) => a + s.x, 0) / out.length, mz = out.reduce((a, s) => a + s.z, 0) / out.length;
        const far = [...out].sort((a, b) => Math.hypot(b.x - mx, b.z - mz) - Math.hypot(a.x - mx, a.z - mz))[0], apart = Math.hypot(far.x - mx, far.z - mz) > 3;
        const at = apart ? [far.x, far.z] : [mx, mz], to = apart ? [mx, mz] : [0, at[1] < D.PEN.z1 + 1.2 && Math.abs(at[0]) > 1.4 ? D.PEN.z1 + 3 : D.PEN.z1 - 2], d = Math.hypot(at[0] - to[0], at[1] - to[1]) || 1;
        const g = [Math.max(-11.5, Math.min(11.5, at[0] + (at[0] - to[0]) / d * 3)), Math.max(D.PEN.z1 + 0.6, Math.min(11.5, at[1] + (at[1] - to[1]) / d * 3))], q = Math.hypot(g[0] - dog.x, g[1] - dog.z), by = Math.min(q, 3.4 * dt);
        if (q > 1e-6) dog = { x: dog.x + (g[0] - dog.x) / q * by, z: dog.z + (g[1] - dog.z) / q * by };
        f = D.step(f, dog, dt);
    }
    return null;
}
test('The Sheepdog: they can be driven into the pen, and the seventh mostly stays out of it', () => {
    const runs = Array.from({ length: 16 }, (_, i) => driven(i * 31 + 5)), in_ = runs.filter(Boolean), clean = in_.filter(o => !o.odd);
    assert.ok(in_.length >= 13, in_.length + ' of 16 driven in'); assert.ok(clean.length >= 7, clean.length + ' without the seventh');
    let f = D.fresh(); for (let i = 0; i < 900; i++) f = D.step(f, null, 1 / 30); assert.equal(D.inside(f).sheep, 0);   // (left alone they do not go in)
});
test('The Soup: found in eight spoonfuls by whoever thinks, and she always says what is so', () => {
    const all = []; (function go(l) { if (l.length === P.LONG) { all.push(l); return; } for (let i = 0; i < P.THINGS.length; i++) if (!l.includes(i)) go([...l, i]); })([]); assert.equal(all.length, 1680);
    const r = rng(21); let won = 0, sum = 0; const games = 60;
    for (let g = 0; g < games; g++) { let s = P.deal(r), left = all; for (let n = 1; n <= P.TRIES; n++) { const pot = left[Math.floor(r() * left.length)]; let o; for (const i of pot) { o = P.put(s, i, r); s = o.s; } if (o.what === 'right') { won++; sum += n; break; } left = left.filter(q => { const j = P.judge(q, pot); return j.just === o.tasted.just && j.other === o.tasted.other; }); } }
    assert.ok(won >= games * 0.93, won + ' of ' + games); assert.ok(sum / won > 4.5, 'and not by luck: ' + sum / won);
    let s = P.deal(r); s = P.put(s, 2, r).s; assert.equal(P.put(s, 2, r).what, 'no'); assert.match(P.said({ just: 1, other: 2 }), /One is just right\. Two belong in it, but not then\./);
});
test('The Letters: what is said fits one way of giving them out, and each thing that is said is needed or helps', () => {
    assert.deepEqual(E.answers(), [{ ida: 0, lark: 1, penny: 2, quill: 3, fenn: 4, none: 5 }]);
    assert.equal(E.right({ ida: 0 }), false); assert.equal(E.right({ ida: 4, lark: 1, penny: 2, quill: 3, fenn: 0, none: 5 }), false);
});
test('The Egg: four pieces do it, three do not, and the one crate has to be gone before the egg comes', () => {
    assert.equal(Q.ways({}, 3).found.length, 0); const w = Q.ways(); assert.ok(w.all && w.found.length >= 1 && w.found.length <= 20, String(w.found.length));
    for (const f of w.found) { const out = Q.run(f), c = f.find(p => p.kind === 'crate'); assert.ok(out.every(Q.good)); assert.ok(out.some(o => o.end === 'crate')); assert.ok(out.at(-1).path.some(q => q[0] === c.at[0] && q[1] === c.at[1])); }
    assert.ok(Q.whyNot([], { kind: 'ramp', at: Q.NEST })); assert.ok(Q.whyNot([{ kind: 'crate', at: [0, 0] }], { kind: 'crate', at: [1, 0] })); assert.equal(Q.whyNot([], { kind: 'crate', at: [1, 0] }), null);
});
test('The Goat: left alone it gets stuck; five bales bring it home and four never do; it goes one step at a time', () => {
    assert.equal(Goat.walk([]).end, 'stuck');
    // the fewest: how high a square is gets settled when the goat first has it beside it
    const base = []; for (let v = 0; v < Goat.D; v++) for (let u = 0; u < Goat.W; u++) base.push(Goat.base(u, v));
    const least = (max) => {
        const h = base.slice(), set = h.map(() => false), been = new Set([Goat.key(...Goat.START)]); let found = null; set[Goat.key(...Goat.START)] = set[Goat.key(...Goat.HOME)] = true;
        (function go(at, left) {
            if (found) return; const free = [[0, -1], [1, 0], [-1, 0], [0, 1]].map(([a, b]) => [at[0] + a, at[1] + b]).filter(q => Goat.within(...q) && !set[Goat.key(...q)]).map(q => Goat.key(...q));
            (function place(i, l) {
                if (found) return; if (i === free.length) { const n = Goat.next(h, at, been); if (!n) return; const k = Goat.key(...n); if (k === Goat.key(...Goat.HOME)) { found = h.flatMap((q, j) => Array(q - base[j]).fill([j % Goat.W, Math.floor(j / Goat.W)])); return; } been.add(k); go(n, l); been.delete(k); return; }
                const k = free[i]; set[k] = true; for (let c = 0; c <= l; c++) { h[k] = base[k] + c; place(i + 1, l - c); } h[k] = base[k]; set[k] = false;
            })(0, left);
        })(Goat.START, max); return found;
    };
    assert.equal(least(4), null); const five = least(5); assert.equal(five?.length, 5); const w = Goat.walk(five), h = Goat.heights(five); assert.equal(w.end, 'home');
    for (let i = 1; i < w.path.length; i++) assert.ok(Math.abs(h[Goat.key(...w.path[i])] - h[Goat.key(...w.path[i - 1])]) <= 1);
    assert.ok(Goat.whyNot([], Goat.HOME) && Goat.whyNot([], Goat.START)); assert.equal(Goat.whyNot([], [4, 4]), null);
});
test('The Bees: three bulbs, planted in time, lead them home round the poppies; without flowers they stay', () => {
    let s = Bee.fresh(); for (let i = 0; i < 600; i++) s = Bee.step(s, 1 / 30).s; assert.equal(s.mode, 'tree');
    const plan = [[1.3, [-7.2, 5.9]], [8, [-2.1, -1.1]], [12, [3.5, -3.9]]]; s = Bee.fresh(); let t = 0; const seen = [];
    for (; t < 60 && !s.home; t += 1 / 30) { if (plan.length && t >= plan[0][0]) { const [, at] = plan.shift(); assert.equal(Bee.whyNot(s, ...at), null); s = Bee.plant(s, ...at); } const o = Bee.step(s, 1 / 30); s = o.s; seen.push(...o.events); }
    assert.ok(s.home, seen.join()); assert.ok(t < 30);
    s = Bee.plant(Bee.fresh(), -5, 5.6); let stung = false; for (let i = 0; i < 400 && !stung; i++) { const o = Bee.step(s, 1 / 30, [-6.8, 6.8]); s = o.s; stung = o.events.includes('sting'); } assert.ok(stung);
    s = Bee.plant(Bee.fresh(), -5, 5.6); for (let i = 0; i < 30 * 40; i++) s = Bee.step(s, 1 / 30).s; assert.equal(Bee.left(s), 3);
    assert.ok(Bee.whyNot(Bee.fresh(), 0, 2.9)); assert.ok(Bee.whyNot(Bee.fresh(), ...Bee.WILD[0]));
});
test('The Fog: there is always room for it, one can walk to every bell, and only the right order counts', () => {
    const r = rng(33);
    for (let n = 0; n < 40; n++) {
        let s = Fog.deal(r); const free = (x, z) => Math.abs(x) < 17 && Math.abs(z) < 15 && !Fog.sunk(s, [x, z]), been = new Set(), q = [[0, 12]]; been.add('0,12');
        while (q.length) { const [x, z] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + a},${z + b}`; if (!been.has(k) && free(x + a, z + b)) { been.add(k); q.push([x + a, z + b]); } } }
        for (const [x, z] of s.bells) assert.ok([...been].some(k => { const [a, b] = k.split(',').map(Number); return Math.hypot(a - x, b - z) < Fog.REACH; }), 'a bell nobody can walk to');
        s = Fog.ring(s, 0).s; assert.equal(Fog.ring(s, 2).what, 'wrong'); assert.equal(Fog.ring(s, 2).s.rung.length, 0); for (const i of [1, 2]) s = Fog.ring(s, i).s; assert.equal(Fog.ring(s, 3).what, 'done');
    }
    let s = Fog.deal(r), near = 9, heard = new Set(); for (let i = 0; i < 1800; i++) { const o = Fog.step(s, 1 / 30, [Math.sin(i / 90) * 8, Math.cos(i / 70) * 8]); s = o.s; if (o.sounds !== null) heard.add(o.sounds); if (i > 300) near = Math.min(near, Math.hypot(s.fifth[0] - Math.sin(i / 90) * 8, s.fifth[1] - Math.cos(i / 70) * 8)); } assert.equal(heard.size, 5); assert.ok(near > Fog.SIGHT, 'the fifth is never seen: ' + near);
});
test('The Fishing Match: fair play wins it once the anvil is out, and never while it is in', () => {
    const match = (seed, { shoo = 1, lift = true }) => {
        const r = rng(seed), dt = 1 / 30; let s = Pond.begin(null, r), busy = 0, react = null, go = 0, lifting = 0;
        while (s.on) {
            const o = Pond.step(s, dt, r); s = o.s; busy -= dt; if (o.events.includes('bite')) react = 0.4 + r() * 0.3; if (o.events.includes('coming')) go = shoo;
            if (react !== null && (react -= dt) <= 0) { react = null; s = Pond.pull(s, r).s; busy = 3; }
            if (go > 0 && (go -= dt) <= 0) { s = Pond.shoo(s); busy = Math.max(busy, 1); if (lift && s.anvil) { lifting = 2.6; busy = 5; } } if (lifting > 0 && (lifting -= dt) <= 0) s = Pond.lighten(s);
            if (!s.float && busy <= 0 && s.on) { const free = s.fish.filter(f => !f.scared), f = free[Math.floor(r() * free.length)], a = r() * 6.28; if (f) s = Pond.cast(s, f.x + Math.sin(a) * 1.8, f.z + Math.cos(a) * 1.8); }
        }
        return s;
    };
    const won = (o) => Array.from({ length: 30 }, (_, i) => match(i * 77 + 3, o)).filter(s => s.over === 'won').length; assert.ok(won({}) >= 24, String(won({}))); assert.equal(won({ lift: false }), 0); assert.equal(won({ shoo: 99 }), 0);
    const s = Pond.begin(null, rng(4)); assert.ok(Pond.lighten(s).anvil, 'not while it is watched'); assert.equal(Pond.lighten({ ...s, gull: { mode: 'off', t: 3 } }).anvil, false);
});
