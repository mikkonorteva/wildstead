import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HOLLOW, BACK, hollowHomes, hollowOf, stepHollow, calm, fell, risen } from '../src/hollows.js';
import { sequenceOf } from '../src/animals.js';

const run = (h, seconds, world, dt = 0.05) => { for (let t = 0; t < seconds; t += dt) { const got = stepHollow(h, dt, world); if (got) return got; } return null; };
const one = (at = [0, 0]) => hollowOf({ id: 'hollow.0.0', home: at, seed: 12345 });

test('they keep to places in the woods, a few to a place, the same every time', () => {
    const fits = (x, z) => x > 100, area = { x0: -300, z0: -300, x1: 300, z1: 300 };
    const a = hollowHomes({ area, fits, rand: sequenceOf(7) }), b = hollowHomes({ area, fits, rand: sequenceOf(7) });
    assert.deepEqual(a, b);
    assert.ok(a.length >= HOLLOW.bands && a.length <= HOLLOW.bands * HOLLOW.band[1], String(a.length));
    assert.ok(a.every(h => h.home[0] > 100));
    assert.equal(new Set(a.map(h => h.id)).size, a.length);
    assert.deepEqual(hollowHomes({ area, fits: () => false, rand: sequenceOf(7) }), []);
});

test('left alone, one wanders — and never far from its place', () => {
    const h = one([50, 50]), rand = sequenceOf(3);
    let moved = 0;
    for (let t = 0; t < 240; t += 0.1) { const was = [...h.at]; stepHollow(h, 0.1, { rand }); moved += Math.hypot(h.at[0] - was[0], h.at[1] - was[1]); assert.ok(Math.hypot(h.at[0] - 50, h.at[1] - 50) <= HOLLOW.roam + 0.5); }
    assert.ok(moved > 15, `it went ${moved} m`);
    assert.ok(moved < 240 * HOLLOW.shamble + 1, 'and no faster than it shambles');
});

test('it notices one who comes near — sooner by night — comes on, and gets there', () => {
    const far = (HOLLOW.notice + HOLLOW.noticeNight) / 2, day = one(), night = one();
    stepHollow(day, 0.1, { prey: [far, 0] }); stepHollow(night, 0.1, { prey: [far, 0], night: true });
    assert.notEqual(day.state, 'hunt');
    assert.equal(night.state, 'hunt');
    const h = one();
    assert.equal(run(h, 30, { prey: [HOLLOW.notice - 2, 0] }), 'met');
    assert.ok(Math.hypot(h.at[0] - (HOLLOW.notice - 2), h.at[1]) <= HOLLOW.meet + 0.01);
    assert.ok(h.at[0] > 5, 'it walked there');
});

test('one who runs gets away: it gives up past so far, and a walker does not', () => {
    const chase = (pace) => { const h = one(), prey = [10, 0]; for (let t = 0; t < 60; t += 0.05) { prey[0] += pace * 0.05; if (stepHollow(h, 0.05, { prey })) return 'met'; if (h.state !== 'hunt') return 'lost'; } return 'still'; };
    assert.equal(chase(5.2), 'lost');
    assert.equal(chase(2.3), 'met');
});

test('it goes round what is in its way', () => {
    const h = one(), wall = (x, z) => !(x > 4 && x < 5 && Math.abs(z) < 3);
    assert.equal(run(h, 40, { prey: [16, 0], free: wall }), 'met');
});

test('calmed, it lets one be for a while; down, it does nothing — until another stands in its place', () => {
    const h = one();
    stepHollow(h, 0.1, { prey: [8, 0] });
    assert.equal(h.state, 'hunt');
    calm(h, 20);
    assert.equal(run(h, 15, { prey: [8, 0] }), null);
    assert.equal(run(h, 30, { prey: [8, 0] }), 'met');
    fell(h, 1000);
    const at = [...h.at];
    assert.equal(run(h, 10, { prey: [h.at[0] + 1, 0] }), null);
    assert.deepEqual(h.at, at);
    assert.equal(risen(h, 1000 + (BACK - 1) * 1000), false);
    assert.equal(risen(h, 1000 + (BACK + 1) * 1000), true);
    assert.equal(h.down, false);
    assert.deepEqual(h.at, h.home);
});
