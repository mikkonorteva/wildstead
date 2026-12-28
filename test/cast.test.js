// How the people of an adventure island get about (src/adventure/cast.js), and the steps of a script that are only seen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { doorBy, onAlong } from '../src/adventure/cast.js';
import { story } from '../src/adventure/engine.js';
import RELEASE from '../src/adventure/release.js';

test('a way of points is walked, and no further than its end', () => {
    const a = onAlong([0, 0], [[3, 0], [3, 4]], 5); assert.deepEqual(a.at, [3, 2]); assert.equal(a.left.length, 1);
    const b = onAlong(a.at, a.left, 50); assert.deepEqual(b.at, [3, 4]); assert.equal(b.left.length, 0);
});
test('one comes by the nearest door that is not right beside oneself', () => {
    const doors = [[0, 0], [10, 0]]; assert.deepEqual(doorBy(doors, [1, 0]), [0, 0]); assert.deepEqual(doorBy(doors, [1, 0], [0, 1]), [10, 0]); assert.deepEqual(doorBy([[0, 0]], [1, 0], [0, 1]), [0, 0]); assert.equal(doorBy([], [0, 0]), null); assert.deepEqual(doorBy(doors, [4, 0], null, 0, [30, 0]), [10, 0], 'the one that leads there');
});
test('what is only seen changes nothing', () => {
    const G = story(RELEASE), s = G.fresh();
    for (const x of [{ act: 'Dig', for: 2 }, { walk: 'edda', by: [[0, 0]], from: [1, 1] }, { lies: null }, { rides: null }, { see: [1, 2], far: 9 }, { wait: 'cast' }]) assert.equal(G.apply(s, x), s);
});
test('Early Release: the same twenty-one from the first morning to the last boat', () => {
    const crowd = (s) => RELEASE.extras.map(e => e.at(s)), named = ['tobias', 'edda', 'pim', 'ned'], G = story(RELEASE); assert.equal(crowd({}).length + named.length + 1, 21);
    for (const s of [{ inside: true }, { inside: true, counted: true, gone: true, sawGap: true }, { inside: true, night: true, gone: true }, { inside: true, night: true, woken: true }, { blown: true }, { blown: true, outside: true }, { blown: true, boards: true, away: true }]) {
        const all = [...crowd(s), G.person('ned', s)]; assert.ok(all.every(w => w.at && G.placeAt(...w.at)), JSON.stringify(s));
        const seen = new Set(all.map(w => JSON.stringify(w.rides ?? w.lies ?? w.at))); assert.equal(seen.size, 17, `two in one place: ${JSON.stringify(s)}`);
    }
});
