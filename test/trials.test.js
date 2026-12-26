// The trials (src/trials): each can be done, and none by not thinking.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/trials/scarecrows.js';
import * as S from '../src/trials/seek.js';
import * as G from '../src/trials/rings.js';
import * as L from '../src/trials/lantern.js';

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
