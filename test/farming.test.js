import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CROPS, MOST, REACH, soundFields, bedAt, stageOf, leftOf, whyNotTill, whyNotSow, tilled, sown, cleared, untilled, yieldOf, reaped, ripeNear } from '../src/farming.js';
import { THINGS } from '../src/things.js';

const HOUR = 3600000, T0 = 1_800_000_000_000;
const world = (mine = [], more = {}) => ({ mine, all: mine, from: [0.5, 0.5], ...more });

test('everything that grows is a thing one can carry and eat — and never gives less than was put in', () => {
    for (const [id, c] of Object.entries(CROPS)) {
        assert.ok(THINGS[id], `${id} is no thing`);
        assert.ok(THINGS[id].many && THINGS[id].tags.includes('crop'), `${id}: a crop, carried by the handful`);
        assert.ok(c.gives[0] >= 2 && c.gives[1] >= c.gives[0] && c.hours > 0, `${id}: ${c.gives}`);
    }
    assert.ok(THINGS.hoe?.tags.includes('till'));
});

test('beds as they were kept are made sound', () => {
    const raw = [[1, 2, 'turnip', T0], [1, 2, 'beans', T0], [3.5, 2, null, 0], [4, 4, 'gold', T0], [5, 5, 'radish', 'soon'], 'x', [9999, 0, null, 0]];
    assert.deepEqual(soundFields(raw), [[1, 2, 'turnip', T0], [4, 4, null, 0], [5, 5, null, 0]]);
    assert.deepEqual(soundFields(null), []);
    assert.equal(soundFields(Array.from({ length: 80 }, (_, i) => [i, 0, null, 0])).length, MOST);
});

test('a crop comes up, grows, and is ripe when its hours are up — and then waits', () => {
    const bed = [0, 0, 'turnip', T0];
    assert.equal(stageOf([0, 0, null, 0], T0), null);
    assert.equal(stageOf(bed, T0).stage, 0);
    assert.equal(stageOf(bed, T0 + 0.2 * HOUR).stage, 1);
    assert.equal(stageOf(bed, T0 + 0.7 * HOUR).stage, 2);
    assert.equal(stageOf(bed, T0 + HOUR).ripe, true);
    assert.equal(stageOf(bed, T0 + 500 * HOUR).stage, 3);
    assert.equal(leftOf(stageOf(bed, T0 + 0.5 * HOUR).left), '30 min');
    assert.equal(leftOf(5 * HOUR + 60000), '5 h 1 min');
});

test('where a bed may be made', () => {
    assert.equal(whyNotTill([0, 0], world()), null);
    assert.match(whyNotTill([REACH + 3, 0], world()), /Too far/);
    assert.match(whyNotTill([0, 0], world([[0, 0, null, 0]])), /already/);
    assert.match(whyNotTill([0, 0], { mine: [], all: [[0, 0, null, 0]], from: [0, 0] }), /theirs/);
    assert.match(whyNotTill([1, 0], world(Array.from({ length: MOST }, (_, i) => [i + 5, 9, null, 0]))), new RegExp(String(MOST)));
    assert.match(whyNotTill([0, 0], world([], { soil: () => false })), /Stone/);
    assert.match(whyNotTill([0, 0], world([], { taken: () => true })), /stands/);
    assert.equal(whyNotTill([0, 0], world([], { ground: () => 'Not on the lane.' })), 'Not on the lane.');
    assert.match(whyNotTill([0.5, 0], world()), /edge/);
});

test('one sows one’s own bare bed, and nothing else', () => {
    const mine = [[0, 0, null, 0], [1, 0, 'beans', T0]];
    assert.equal(whyNotSow([0, 0], 'radish', world(mine)), null);
    assert.match(whyNotSow([1, 0], 'radish', world(mine)), /growing/);
    assert.match(whyNotSow([2, 0], 'radish', world(mine)), /hoe/);
    assert.match(whyNotSow([2, 0], 'radish', { mine, all: [...mine, [2, 0, null, 0]], from: [0, 0] }), /somebody/);
    assert.match(whyNotSow([0, 0], 'pebble', world(mine)), /does not grow/);
});

test('tilled, sown, cleared, let go', () => {
    let f = tilled([], [2, 3]);
    assert.deepEqual(f, [[2, 3, null, 0]]);
    f = sown(f, [2, 3], 'radish', T0);
    assert.deepEqual(f, [[2, 3, 'radish', T0]]);
    assert.deepEqual(cleared(f, [2, 3]), [[2, 3, null, 0]]);
    assert.deepEqual(untilled(f, [2, 3]), []);
    assert.equal(bedAt(f, [9, 9]), -1);
    assert.deepEqual(soundFields(f), f, 'what the rules make is what is kept');
});

test('reaping takes what is ripe, leaves the rest growing and the beds bare for the next sowing', () => {
    const f = [[0, 0, 'radish', T0], [1, 0, 'radish', T0], [2, 0, 'pumpkin', T0], [3, 0, null, 0]], later = T0 + HOUR;
    assert.deepEqual(ripeNear(f, [0.5, 0.5], later), [[0, 0], [1, 0]]);
    const done = reaped(f, f.map(b => [b[0], b[1]]), later);
    assert.equal(done.beds, 2);
    assert.equal(done.got.radish, yieldOf(f[0]) + yieldOf(f[1]));
    assert.equal(done.got.pumpkin, undefined);
    assert.deepEqual(done.fields, [[0, 0, null, 0], [1, 0, null, 0], [2, 0, 'pumpkin', T0], [3, 0, null, 0]]);
    assert.deepEqual(reaped(f, [[2, 0]], later).got, {});
});

test('a bed gives within what its crop gives, the same every time it is asked — one more to who knows growing things', () => {
    for (const crop of Object.keys(CROPS)) for (let i = 0; i < 40; i++) {
        const bed = [i - 20, i * 3, crop, T0 + i * 977], n = yieldOf(bed);
        assert.ok(n >= CROPS[crop].gives[0] && n <= CROPS[crop].gives[1], `${crop}: ${n}`);
        assert.equal(yieldOf(bed), n);
        assert.equal(yieldOf(bed, 3), n + 1);
    }
});
