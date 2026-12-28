// The chart on the home island's sea, which has been made larger four times (chart.js).
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { search: '?isle' };
const { CELL, WIDE, DEEP, seenAt, areaOf, packed, unpacked, reveal, blank } = await import('../src/chart.js');

test('a chart kept when the sea was smaller is read as it was: the same places seen, and nothing else', () => {
    assert.deepEqual([WIDE, DEEP], [169, 230]);
    for (const [wide, deep, x0] of [[115, 110, -1150], [115, 140, -1150], [169, 140, -1690], [169, 170, -1690]]) {
        const old = new Uint8Array(Math.ceil(wide * deep / 8)), at = [[0, 0], [-1100, -900], [1100, 950], [-1149, 1050]];
        for (const [x, z] of at) { const k = Math.floor((z + 1100) / 20) * wide + Math.floor((x - x0) / 20); old[k >> 3] |= 1 << (k & 7); }
        const b = unpacked(packed(old)); assert.equal(areaOf(b), at.length * CELL * CELL); for (const [x, z] of at) assert.ok(seenAt(b, x, z), deep + ' ' + x);
        assert.deepEqual([...unpacked(packed(b))], [...b]);
    }
    const now = blank(); reveal(now, 1600, 1000); reveal(now, 0, -1700); for (const p of [[1600, 1000], [0, -1700]]) assert.ok(seenAt(unpacked(packed(now)), ...p)); assert.equal(unpacked(packed(new Uint8Array(1700))), null);
});
