// The chart on the home island's sea, which has been made larger twice (chart.js).
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { search: '?isle' };
const { CELL, WIDE, DEEP, seenAt, areaOf, packed, unpacked, reveal, blank } = await import('../src/chart.js');

test('a chart kept when the sea was smaller is read as it was: the same places seen, and nothing else', () => {
    assert.deepEqual([WIDE, DEEP], [169, 140]);
    for (const deep of [110, 140]) {
        const old = new Uint8Array(Math.ceil(115 * deep / 8)), at = [[0, 0], [-1100, -900], [1100, 950], [-1149, 1050]];
        for (const [x, z] of at) { const k = Math.floor((z + 1100) / 20) * 115 + Math.floor((x + 1150) / 20); old[k >> 3] |= 1 << (k & 7); }
        const b = unpacked(packed(old)); assert.equal(areaOf(b), at.length * CELL * CELL); for (const [x, z] of at) assert.ok(seenAt(b, x, z), deep + ' ' + x);
        assert.deepEqual([...unpacked(packed(b))], [...b]);
    }
    const now = blank(); reveal(now, 1600, 1000); assert.ok(seenAt(unpacked(packed(now)), 1600, 1000)); assert.equal(unpacked(packed(new Uint8Array(1700))), null);
});
