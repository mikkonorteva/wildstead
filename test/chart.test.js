import test from 'node:test';
import assert from 'node:assert/strict';
import { CELL, REACH, HOME, blank, reveal, seenAt, areaOf, packed, unpacked, soundChart, keptChart } from '../src/chart.js';

test('the chart: nothing seen at first; what is near where one has been is seen, and stays seen', () => {
    const bits = blank();
    assert.equal(areaOf(bits), 0);
    assert.ok(reveal(bits, 300, -200) > 10);
    assert.ok(seenAt(bits, 300, -200) && seenAt(bits, 300 + REACH - CELL, -200) && !seenAt(bits, 300 + REACH + CELL * 2, -200));
    assert.equal(reveal(bits, 300, -200), 0, 'nothing new the second time');
    assert.ok(Math.abs(areaOf(bits) - Math.PI * REACH * REACH) < 0.25 * Math.PI * REACH * REACH);
    assert.equal(reveal(bits, 99999, 0), 0);
    assert.ok(!seenAt(bits, 99999, 0));
});

test('the chart is kept as a line of text and read back the same — and nonsense is a new chart with home on it', () => {
    const made = soundChart(null);
    assert.ok(seenAt(made.bits, 0, 0) && seenAt(made.bits, HOME - CELL, 0) && !seenAt(made.bits, 400, 0) && made.found.size === 0);
    reveal(made.bits, -333, 222); made.found.add('r7');
    const kept = JSON.parse(JSON.stringify(keptChart(made))), back = soundChart(kept);
    assert.ok(typeof kept.seen === 'string' && kept.seen.length < 3000);
    assert.deepEqual([...back.bits], [...made.bits]);
    assert.deepEqual([...back.found], ['r7']);
    assert.equal(unpacked('nonsense'), null);
    assert.deepEqual([...unpacked(packed(made.bits))], [...made.bits]);
    for (const bad of [{ seen: 12 }, { seen: 'abc', found: 'x' }, 'text', 7]) { const c = soundChart(bad); assert.ok(seenAt(c.bits, 0, 0) && c.found.size === 0); }
});
