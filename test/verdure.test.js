// What grows low on the islands (src/verdure.js): the same each time, never in the way.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { search: '?isle' };
const isle = await import('../src/isle/isle.js');
const { growing, KINDS } = await import('../src/verdure.js');
const all = (l, more = {}) => { const g = growing(l, { skin: isle.skinOf, shore: isle.shoreOf, trail: isle.wayFar, wood: isle.woodOf, fresh: l.id === 'home' ? isle.freshFar : () => 60, paved: isle.pavedAt, trees: [], shrubs: [], walls: [], keep: [[...l.landing, 3], [...l.boat, 7]], ...more }); for (;;) { const r = g.next(); if (r.done) return r.value; } };

test('every island has something growing on it, and nothing stands on a path, on slabs or in the boat’s way', () => {
    for (const l of isle.LANDS) {
        const list = all(l), land = l.H.reduce((n, h) => n + (h >= 0 ? 1 : 0), 0);
        assert.ok(list.length > land * 0.08, `${l.id}: ${list.length} on ${land} m²`);
        assert.ok(list.length < 12000, `${l.id}: too much of it, ${list.length}`);
        for (const [kind, x, z] of list) {
            assert.ok(KINDS.includes(kind), kind);
            assert.ok(isle.skinOf(x, z) !== 'path', `${l.id}: ${kind} on the path`);
            assert.ok(!isle.pavedAt(x, z), `${l.id}: ${kind} on the slabs`);
            assert.ok(Math.hypot(x - l.boat[0], z - l.boat[1]) > 6, `${l.id}: ${kind} by the boat`);
        }
    }
});
test('it is the same each time, less of it on a phone, and none of it inside a wall', () => {
    const l = isle.LANDS.find(o => o.id === 'nightfall'), wall = [1290, -420, 1300, -412];
    assert.deepEqual(all(l), all(l));
    assert.ok(all(l, { share: 0.6 }).length < all(l).length * 0.85);
    assert.ok(all(l).some(([, x, z]) => x > wall[0] + 1 && x < wall[2] - 1 && z > wall[1] + 1 && z < wall[3] - 1));
    assert.ok(!all(l, { walls: [wall] }).some(([, x, z]) => x > wall[0] && x < wall[2] && z > wall[1] && z < wall[3]));
});
