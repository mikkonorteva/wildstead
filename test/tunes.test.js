import test from 'node:test';
import assert from 'node:assert/strict';
import { tuneOf } from '../src/tunes.js';

test('the village tune: every bar is six quavers long, in its key, and within a whistle\'s reach', () => {
    const { bars, quaver } = tuneOf(), G = new Set([7, 9, 11, 0, 2, 4, 6]);
    assert.ok(bars.length === 16 && quaver > 0.2 && quaver < 0.35);
    for (const [i, b] of bars.entries()) {
        assert.equal(b.notes.reduce((n, x) => n + x[1], 0), 6, 'bar ' + (i + 1));
        for (const [n] of b.notes) if (n !== null) { assert.ok(G.has(n % 12), 'bar ' + (i + 1) + ': ' + n + ' is of G major'); assert.ok(n >= 67 && n <= 84); }
    }
    assert.equal(bars[15].notes[0][0] % 12, 7, 'it comes home');
});
