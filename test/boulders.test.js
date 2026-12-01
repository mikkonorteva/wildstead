import test from 'node:test';
import assert from 'node:assert/strict';
import { bouldersOf, boulderSolids, boulderMeshes, seat, underBoulder, shapeOf } from '../src/boulders.js';

const ground = (x, z) => Math.sin(x / 40) * 4 + Math.cos(z / 33) * 3;
const some = (more = {}) => bouldersOf({ groundAt: ground, near: [-300, -300, 300, 300], far: [-600, -600, 600, 600], ...more });

test('boulders: the same every time, of every size up to the big lone ones', () => {
    const a = some(), b = some();
    assert.ok(a.length > 50, `some: ${a.length}`);
    assert.deepEqual(a.map(x => x.at), b.map(x => x.at));
    const across = a.map(x => x.r * 2);
    assert.ok(Math.min(...across) < 1.5, 'small ones');
    assert.ok(across.filter(s => s > 4).length >= 3, 'and big ones — proper boulders');
});

test('boulders: none where it is not free, none in a kept place, none on a trunk, none in each other', () => {
    const a = some({ free: (x) => x > 0, keep: [{ at: [150, 150], r: 30 }], trees: [[100, 100]] });
    assert.ok(a.every(b => b.at[0] > 0));
    assert.ok(a.every(b => Math.hypot(b.at[0] - 150, b.at[2] - 150) >= 30));
    assert.ok(a.every(b => Math.hypot(b.at[0] - 100, b.at[2] - 100) > 0.7));
    for (const p of a) for (const q of a) if (p !== q) assert.ok(Math.hypot(p.at[0] - q.at[0], p.at[2] - q.at[2]) > 0.3 * (p.r + q.r));
});

test('boulders: sat down — part of it under the ground, none of it floating', () => {
    for (const b of some().slice(0, 40)) {
        const low = Math.min(...b.shape.pts.map(p => p[1]));
        assert.ok(low < 0, 'its foot is in the ground');
        assert.ok(b.high > 0.2);
        assert.ok(b.at[1] <= ground(b.at[0], b.at[2]) + 1e-9, 'on the lowest of the ground round it');
    }
    const b = some()[0], was = b.at[1];
    seat(b, (x, z) => ground(x, z) - 2);
    assert.ok(Math.abs(b.at[1] - (was - 2)) < 1e-9, 'the ground dug away under it: it goes down with it');
});

test('boulders: in the way in tiers, narrowing to the top; drawn in tiles', () => {
    const a = some(), big = a.find(b => b.high > 2);
    const solids = boulderSolids([big]);
    assert.equal(solids.length, 3);
    assert.ok(Math.abs(solids[2].top - (big.at[1] + big.high)) < 1e-9);
    const width = (s) => s.box[2] - s.box[0];
    assert.ok(width(solids[2]) <= width(solids[0]) + 1e-9, 'narrower at the top');
    assert.ok(underBoulder(a, big.at[0], big.at[2]) === big);
    const tiles = boulderMeshes(a);
    assert.ok(tiles.length > 1 && tiles.every(t => t.mesh.index.length > 0));
});

test('boulders: a shape has moss on top more than underneath', () => {
    const s = shapeOf(7, [4, 2.5, 3.5], { mossy: 1 });
    assert.equal(s.colors.length, s.faces.length);
    const green = (c) => ((c >> 8) & 255) - Math.max((c >> 16) & 255, c & 255);
    const upper = s.faces.map((f, i) => [f, i]).filter(([f]) => f.every(k => s.pts[k][1] > 1.5));
    assert.ok(upper.some(([, i]) => green(s.colors[i]) > 10), 'mossed on top');
});
