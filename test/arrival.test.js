import test from 'node:test';
import assert from 'node:assert/strict';
import { settling } from '../src/arrival.js';

test('elapsed time alone cannot release the first playable frame', () => {
    const gate = settling({});
    assert.equal(gate.frame(0, false), false);
    assert.equal(gate.frame(20000, false), false);
    assert.equal(gate.frame(20040, true), false);
    assert.equal(gate.frame(20105, true), false);
    assert.equal(gate.frame(40106, true), false); // delayed first sound
    assert.equal(gate.frame(40170, true), false);
    assert.equal(gate.frame(40240, true), true);
});

test('wait for the GPU without blocking and discard the probe if another task starts', () => {
    let complete = false, probes = 0, freed = 0;
    const gate = settling({
        TIMEOUT_EXPIRED: 1,
        fenceSync() { return ++probes; },
        flush() {},
        clientWaitSync(fence, flags, timeout) {
            assert.equal(fence, probes);
            assert.equal(timeout, 0);
            return complete ? 0 : 1;
        },
        deleteSync() { freed++; },
    });
    for (const t of [0, 60, 120, 180]) assert.equal(gate.frame(t, true), false);
    assert.equal(gate.frame(190, false), false);
    assert.equal(freed, 1);
    complete = true;
    assert.equal(gate.frame(200, true), false);
    assert.equal(gate.frame(270, true), false);
    assert.equal(gate.frame(330, true), true);
    gate.reset();
    assert.equal(probes, 2);
    assert.equal(freed, 2);
});

test('a consistently slow renderer can still reach play', () => {
    const gate = settling({});
    for (const t of [0, 300, 600, 900, 1200]) assert.equal(gate.frame(t, true), false);
    assert.equal(gate.frame(1500, true), true);
});
