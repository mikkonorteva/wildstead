import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MEADOW, soundCells, mowArea, mowing, cutNow, whyNotMow, whyNotBurn, spreadOf, fireNow } from '../src/meadow.js';

const now = Date.UTC(2026, 10, 29, 14);
// a field of grass 40 × 40 round the origin, damp on its east side, a drift of hay on its west, a lane down x = 6
const env = (more = {}) => ({
    grass: (x, z) => Math.abs(x) < 20 && Math.abs(z) < 20 && Math.floor(x) !== 6,
    wet: (x) => (x > 10 ? 0.9 : x > 3 ? 0.5 : 0.1),
    hay: (x) => (x < -4 ? 1 : 0),
    gone: new Set(), rainAt: () => false, ...more,
});

test('meadow: one stroke of a sickle takes a 3 × 3 of the grass; what is cut grows again in a day', () => {
    assert.equal(mowArea([4, 5]).length, 9);
    let mine = mowing([], mowArea([0, 0]), now);
    assert.equal(mine.length, 9);
    mine = mowing(mine, mowArea([1, 0]), now + 1000);
    assert.equal(mine.length, 12, 'the same metre cut again is one');
    const cut = cutNow([mine], now + 2000);
    assert.ok(cut.has('-1,-1') && cut.has('2,1') && !cut.has('3,0'));
    assert.equal(cutNow([mine], now + MEADOW.regrow + 2000).size, 0, 'grown again');
    assert.deepEqual(soundCells([[1, 2, 5], [1, 2, 9], [1.5, 2, 3], 'x', [1, 2, -1]], 10), [[1, 2, 9]]);
    const world = { from: [0.5, 0.5], grass: env().grass, gone: cutNow([mine], now), tool: true };
    assert.equal(whyNotMow([0, 0], world), 'Nothing there to cut.');
    assert.equal(whyNotMow([2, 2], { ...world, from: [2.5, 2.5] }), null);
    assert.match(whyNotMow([30, 30], { ...world, from: [30.5, 30.5] }), /Nothing/);
    assert.match(whyNotMow([9, 9], world), /Too far/);
    assert.match(whyNotMow([0, 2], { ...world, tool: false }), /sickle/);
    assert.match(whyNotBurn([0, 2], { ...world, rain: true }), /wet/);
    assert.equal(whyNotBurn([0, 3], { ...world, from: [0.5, 2.5] }), null);
});

test('meadow: a spark spreads fast through the hay, slowly through green, not into the wet, the lane or what was mown', () => {
    const s = spreadOf([0, 0, now], env());
    assert.equal(s.get('0,0').t, 0);
    assert.ok(s.get('-8,0').t < s.get('5,0').t, `through the hay quicker (${s.get('-8,0').t.toFixed(1)} s) than the damp (${s.get('5,0')?.t.toFixed(1)} s)`);
    assert.ok(!s.has('6,0'), 'not over the lane');
    assert.ok(![...s.keys()].some(k => Number(k.split(',')[0]) > 6), 'and not beyond it, nor into the wet');
    assert.ok([...s.keys()].every(k => { const [x, z] = k.split(',').map(Number); return Math.hypot(x, z) <= MEADOW.radius; }));
    // mown round it: a firebreak
    const ring = new Set(); for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (Math.max(Math.abs(x), Math.abs(z)) >= 3) ring.add(`${x},${z}`);
    const kept = spreadOf([0, 0, now + 1], env({ gone: ring }));
    assert.ok(kept.size <= 25 && kept.size > 1, `held inside the break (${kept.size})`);
    // rain from the start: the first square smoulders, and that is all
    assert.equal(spreadOf([0, 0, now + 2], env({ rainAt: () => true })).size, 1);
    // the same for everyone: worked out again, the same
    assert.deepEqual([...spreadOf([0, 0, now + 3], env())], [...spreadOf([0, 0, now + 3], env())]);
});

test('meadow: what burns now, and what is burnt — and in a day it is grass again', () => {
    const e = env(), blaze = [[[0, 0, now]]];
    const early = fireNow(blaze, e, now + 1000);
    assert.ok(early.burning.some(([x, z]) => x === 0 && z === 0) && early.burnt.size === 0);
    const later = fireNow(blaze, e, now + 20000);
    assert.ok(later.burnt.has('0,0') && later.burning.length > 0, 'the middle burnt out, the edge still going');
    const done = fireNow(blaze, e, now + 400000);
    assert.equal(done.burning.length, 0);
    assert.ok(done.burnt.size > 20);
    assert.equal(fireNow(blaze, e, now + MEADOW.regrow + 1000).burnt.size, 0);
    assert.equal(fireNow(blaze, e, now - 1000).burning.length, 0, 'not before it was lit');
});
