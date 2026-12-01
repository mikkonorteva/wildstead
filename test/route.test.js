import { test } from 'node:test';
import assert from 'node:assert/strict';
import { routeOf, along } from '../src/route.js';

// A yard 20 m across with a wall down the middle (x = 10) but for a gap at z 16…18, and a step 2 m high east of x = 15 but for a ramp at z 0…2.
const free = (x, z) => {
    if (x < 0 || x > 20 || z < 0 || z > 20) return null;
    if (Math.abs(x - 10) < 0.4 && !(z > 16 && z < 18)) return null;
    if (x > 15) return z < 2 ? Math.min(2, (x - 15) * 0.8) : 2;
    return 0;
};
const walks = (route) => { for (let i = 1; i < route.length; i++) { const a = route[i - 1], b = route[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1); let y = free(...a); for (let s = 1; s <= n; s++) { const p = [a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n], h = free(...p); if (h === null || Math.abs(h - y) > 1.05) return false; y = h; } } return true; };

test('a way round what is in the way, pulled straight where it can be', () => {
    const r = routeOf([2, 2], [12, 2], { free });
    assert.ok(r && walks(r), 'through the gap, not the wall');
    assert.ok(r.some(p => p[1] > 15), 'it goes up to the gap');
    assert.ok(r.length <= 5, 'and is a few straight stretches, not a staircase of squares: ' + r.length);
    assert.deepEqual(r[0], [2, 2]); assert.deepEqual(r[r.length - 1], [12, 2]);
    // straight across open ground: one stretch
    assert.equal(routeOf([1, 1], [8, 12], { free }).length, 2);
    // up the step only by the ramp
    const up = routeOf([12, 10], [18, 10], { free });
    assert.ok(up && walks(up) && up.some(p => p[1] < 3), 'round by the ramp');
    // nowhere to go: null
    assert.equal(routeOf([2, 2], [10, 5], { free }), null, 'into the wall');
    assert.equal(routeOf([2, 2], [30, 5], { free }), null, 'off the edge');
    assert.equal(routeOf([2, 2], [12, 2], { free, most: 50 }), null, 'and it gives up rather than look for ever');
});

test('what is left of a route from where one has got to', () => {
    const r = [[0, 0], [10, 0], [10, 10]];
    assert.deepEqual(along(r, [4, 0.2]), [[10, 0], [10, 10]]);
    assert.deepEqual(along(r, [10.1, 6]), [[10, 10]]);
});
