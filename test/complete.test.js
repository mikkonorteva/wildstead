// The Complete button (src/isle/complete.js): every island there is has something to give by it, and it is what the island gives.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { search: '?isle' };
const { OUTER } = await import('../src/isle/lands.js'), { givenFor } = await import('../src/isle/complete.js'), { GIVES } = await import('../src/trials/gives.js');
const { PARCEL } = await import('../src/isle/puzzles.js'), { THINGS } = await import('../src/things.js'), { ADVENTURES } = await import('../src/adventure/index.js');
const { GIFTS: riddles } = await import('../src/isle/riddleview.js'), { GIFTS: code } = await import('../src/isle/codeview.js'), { GIFT: lost } = await import('../src/isle/lostview.js');

test('whatever island one completes gives what it gives, and of things there are', () => {
    for (const l of OUTER) {
        const g = givenFor(l, { trials: GIVES, riddles, code, parcel: PARCEL, lost, stories: ADVENTURES }); assert.ok(g, l.id);
        if (['pat.twin', 'pat.echo'].includes(l.mark)) { assert.deepEqual(g, {}); continue; }   // (theirs comes a moment later)
        assert.ok(g.coins >= 40 && Object.keys(g.things).length, l.id); for (const id of Object.keys(g.things)) assert.ok(THINGS[id], `${l.id}: ${id}`);
    }
});
