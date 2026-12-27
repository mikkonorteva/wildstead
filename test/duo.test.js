// The islands that take two (src/duo): how two find each other, and each of the games played through by two — both of them Tuesday.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pairsOf, leadOf, companyOf } from '../src/duo/company.js';
import * as Piano from '../src/duo/piano.js';
import * as Dark from '../src/duo/dark.js';
import * as Wall from '../src/duo/wall.js';
import * as Bell from '../src/duo/bell.js';

const rng = (s) => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
test('company: everyone who hears the same pairs the same — those who chose each other first, and nobody twice', () => {
    const a = (token, land, w = null) => ({ token, land, with: w }), p = pairsOf([a('d', 'x', 'a'), a('a', 'x'), a('b', 'x'), a('c', 'x'), a('e', 'y'), a('f', null)]);
    assert.equal(p.get('a'), 'd'); assert.equal(p.get('d'), 'a'); assert.equal(p.get('b'), 'c'); assert.equal(p.has('e'), false); assert.equal(p.has('f'), false);
    assert.equal(leadOf({ token: 'b', age: 60 }, { token: 'a', age: 2 }), 'b'); assert.equal(leadOf({ token: 'b', age: 3 }, { token: 'a', age: 2 }), 'a'); assert.equal(leadOf({ token: 'b', lead: 'b' }, { token: 'a', lead: 'a' }), 'a'); assert.equal(leadOf({ token: 'b', lead: 'b' }, { token: 'a' }), 'b');
});
// Several people in one room, on one clock.
function town(n) {
    let t = 0; const all = [], say = (i, data) => { const d = JSON.parse(JSON.stringify(data)); for (const o of all) if (o.i !== i) for (const f of o.fns) f({ kind: 'message', from: { peer: 'p' + i, name: 'N' + i }, data: d }); };
    for (let i = 0; i < n; i++) { const o = { i, fns: [], land: null, heard: [] }; all.push(o); o.C = companyOf({ room: { send: (d) => say(i, d), on: (f) => o.fns.push(f) }, token: 't' + i, here: () => o.land, poseOf: () => [0, 0, 0], go: (l) => { o.land = l; }, tell: (...w) => o.heard.push(w), now: () => t }); }
    return { all, run(s) { for (const end = t + s * 1000; t < end; t += 100) for (const o of all) o.C.frame(); } };
}
test('company: one waits, another comes along, a third is not in it; who is asked can say no; who is left is told', () => {
    const { all: [a, b, c], run } = town(3); a.C.wait('piano'); run(1.5);
    const asks = b.C.asks(); assert.equal(asks.length, 1); assert.equal(asks[0].land, 'piano'); assert.equal(asks[0].me, false);
    b.C.along(asks[0]); run(2); assert.equal(a.land, 'piano'); assert.equal(b.land, 'piano'); assert.equal(a.C.mate().token, 't1'); assert.equal(b.C.mate().token, 't0'); assert.notEqual(a.C.leads(), b.C.leads()); assert.equal(c.C.asks().length, 0);
    const got = []; b.C.on(d => got.push(d)); c.C.on(() => assert.fail('not for them')); a.C.send({ x: 1 }); assert.deepEqual(got, [{ x: 1 }]);
    c.land = 'piano'; run(8); assert.equal(c.C.mate(), null); assert.equal(a.C.mate().token, 't1');   // (a third on the island waits there — and is seen to)
    b.land = null; run(3); assert.equal(a.C.mate().token, 't2'); assert.ok(a.C.leads()); assert.equal(b.C.asks().length, 0); c.land = null; run(8); assert.equal(a.C.mate(), null); assert.ok(a.heard.some(h => h[0] === 'left')); assert.equal(b.C.asks()[0].token, 't0');
    const two = town(2), [d, e] = two.all; two.run(0.2); d.C.ask({ token: 't1' }, 'bell'); assert.ok(e.C.asks()[0].me); e.C.not(e.C.asks()[0]); assert.equal(d.heard[0][0], 'no'); assert.equal(e.C.asks().length, 0);
    d.C.ask({ token: 't1' }, 'bell'); e.C.along(e.C.asks()[0]); two.run(1.5); assert.equal(d.land, 'bell'); assert.equal(e.C.mate().token, 't0');
});
// Both of them as Tuesday would (free: one who does what a person would; made: what they do beyond that)
export function play(R, s, at, { most = 400, first = null, after = () => {} } = {}) {
    const P = at.map(([x, z]) => ({ x, z })), mem = [{}, {}]; let t = 0;
    for (; t < most && !R.done(s); t += 0.05) {
        const acts = []; [0, 1].forEach((i) => { const w = (i === 0 && first ? first(s, P, mem[0], 0.05) : null) ?? R.helper(s, i, P, mem[i], 0.05), was = [P[i].x, P[i].z]; let to = w.to ?? was; const d = Math.hypot(to[0] - was[0], to[1] - was[1]), by = Math.min(d, (w.pace ?? 2.9) * 0.05); to = d > 1e-6 ? [was[0] + (to[0] - was[0]) / d * by, was[1] + (to[1] - was[1]) / d * by] : was; if (R.tether) to = R.tether(s, i, was, to, P[1 - i], 0.05); [P[i].x, P[i].z] = to; if (w.act) acts.push([i, ...w.act]); });
        R.step(s, 0.05, P, acts); after(s, P, t, mem);
    }
    return { s, t, P, mem };
}
test('The Piano: the ways are wide enough for it, two get it to the stage, and it cannot be done carelessly', () => {
    const s = Piano.fresh(), first = (st, P) => (st.held[0] !== null && st.held[1] === null ? {} : st.held[0] === null && !st.over ? (Math.hypot(P[0].x - Piano.endOf(st, 0)[0], P[0].z - Piano.endOf(st, 0)[1]) < 0.3 ? { act: ['hold'] } : { to: Piano.endOf(st, 0) }) : null);
    const r = play(Piano, s, [[-3, 6.9], [1.5, 9.4]], { first }); assert.ok(r.s.over, JSON.stringify([r.s.at, r.s.a, r.mem[1].i])); assert.ok(r.s.broken.length < 3, 'pots ' + r.s.broken); assert.ok(r.t < 120, r.t);
    const one = Piano.fresh(); Piano.step(one, 0.05, [{ x: -3, z: 7 }, null], [[0, 'hold']]); assert.equal(one.held[0], 0); Piano.step(one, 0.05, [{ x: -3, z: 2 }, null]); assert.deepEqual(one.at, Piano.START.at);   // (alone it does not move)
    const bad = Piano.fresh(); bad.held = [0, 1]; for (let x = -3; x < 3; x += 0.05) Piano.step(bad, 0.05, [{ x, z: 4.2 }, { x, z: 6.8 }]); assert.ok(bad.broken.length > 0);   // (straight through a hedge, over what stands at the gap)
});
test('The Dark: there is a way over both floors; two get over, each in the other’s light, and nobody without it', () => {
    for (const f of Dark.FLOORS) { const w = Dark.wayOver(f); assert.ok(w && w.length >= 14, 'a way: ' + w?.length); assert.ok(f.every(r => r.length === Dark.W) && f.length === Dark.D); }
    const said = []; const r = play(Dark, Dark.fresh(), [[-1, 9], [1.6, 9]], { most: 300, after: (s) => { const e = s.log.at(-1); if (e && said.at(-1)?.[0] !== e[0]) said.push(e); } });
    assert.ok(Dark.done(r.s), JSON.stringify([r.s.over, r.P, said.slice(-6)])); assert.ok(said.filter(e => e[1] === 'fell').length === 0, 'fell'); assert.ok(said.filter(e => e[1] === 'caught').length < 4, 'caught');
    const alone = Dark.fresh(), p = { x: 0, z: 4 }; alone.over = [false, false]; let got = false; for (let t = 0; t < 20 && !got; t += 0.05) { Dark.step(alone, 0.05, [p, null]); got = alone.log.some(e => e[1] === 'caught' || e[1] === 'fell'); } assert.ok(got, 'the dark comes for one who stands in it');
});
test('The Neighbours: told over the wall, all three times — and wrong begins again, and the last two are pulled together', () => {
    const rnd = rng(5), s = Wall.fresh(rnd), R = { ...Wall, step: (a, b, c, d) => Wall.step(a, b, c, d, rnd) };
    for (const g of [0, 1]) assert.equal(new Set(Wall.SIGNS[g].map(q => q.pic)).size, 8);
    const r = play(R, s, [[-4, 5], [4, 7]], { after: (st, P, t, mem) => { mem[0].told = mem[1].told = st.round; } }); assert.equal(r.s.over, false);   // (each waiting for the other with the last one)
    const q = play(R, Wall.fresh(rnd), [[-4, 5], [4, 7]], { after: (st, P, t, mem) => { mem[0].told = mem[1].told = st.round; }, first: (st, P, mem) => { if (st.round < 2 || st.got[0] !== 3) return null; const g = Wall.SIGNS[0].find(o => o.pic === st.codes[0][3]); return Math.hypot(P[0].x - g.at[0], P[0].z - g.at[1]) < 1 ? { act: ['pull', g.pic] } : { to: [g.at[0], g.at[1] + 0.9] }; } });
    assert.ok(q.s.over); const w = Wall.fresh(rnd), P = [{ x: -3, z: 0 }, { x: 3, z: 0 }]; Wall.step(w, 0.05, P, [[0, 'pull', w.codes[0][0]]]); assert.equal(w.got[0], 1); Wall.step(w, 0.05, P, [[0, 'pull', w.codes[0][0]]]); assert.equal(w.got[0], 0);
    Wall.step(w, 0.05, [P[0], null], [[0, 'pull', w.codes[0][0]]]); assert.equal(w.got[0], 0);   // (with nobody over there, nothing)
});
test('The Big Bell: in turn and in time it goes up; one alone does not ring it, nor two who only pull', () => {
    const r = play(Bell, Bell.fresh(), [[-2, 3], [2, 3]]); assert.ok(r.s.over, r.s.high); assert.ok(r.t > 12 && r.t < 60, r.t);
    const s = Bell.fresh(), P = [{ x: -2.3, z: 1.6 }, { x: 2.3, z: 1.6 }]; for (let t = 0; t < 60; t += 0.05) Bell.step(s, 0.05, P, Math.abs(t % 0.5) < 0.05 ? [[0, 'pull'], [1, 'pull']] : []); assert.ok(s.high < 0.4, s.high);
});
