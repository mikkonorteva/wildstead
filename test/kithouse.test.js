import test from 'node:test';
import assert from 'node:assert/strict';
import { houseOf, brokenOf, LOOK_IDS, KIT } from '../src/kithouse.js';
import { kitMesh } from '../src/kithouse-mesh.js';
import { planOf } from '../src/home.js';

const rect = (w, d, at = [0, 0]) => [[at[0] - w / 2, at[1] - d / 2], [at[0] + w / 2, at[1] - d / 2], [at[0] + w / 2, at[1] + d / 2], [at[0] - w / 2, at[1] + d / 2]];

test('a rectangle is a house of pieces; another shape is not', () => {
    const h = houseOf({ outline: rect(8, 6), height: 3.6, style: { seed: 5 } }, { front: 0 });
    assert.ok(h);
    assert.equal(h.storeys, 1);
    assert.equal(h.pieces.filter(p => p.kind === 'door').length, 1);
    assert.ok(h.pieces.some(p => p.kind === 'window'));
    assert.ok(h.pieces.some(p => p.kind === 'roof'));
    assert.equal(h.pieces.filter(p => p.kind === 'post').length, 4);
    assert.equal(houseOf({ outline: [[0, 0], [6, 0], [6, 3], [3, 6], [0, 6]], height: 3.6 }), null);
    assert.equal(houseOf({ outline: [[0, 0], [8, 1], [8, 7], [0, 6]], height: 3.6 }), null);   // (no right angles)
});

test('two storeys over 5 m; every look builds', () => {
    for (const look of LOOK_IDS) {
        const h = houseOf({ outline: rect(9, 7), height: 6.4, style: { seed: 3, look } }, { front: 2 });
        assert.equal(h.look, look);
        assert.equal(h.storeys, 2);
        assert.ok(h.pieces.some(p => p.row === 1));
        assert.equal(h.pieces.find(p => p.kind === 'door').side, 2);
        const mesh = kitMesh(h, new Set());
        assert.ok(mesh.index.length > 300);
        assert.equal(mesh.homes.length, 1);
    }
});

test('its inside is laid out by home.js, the door where the door panel is', () => {
    const h = houseOf({ outline: rect(8, 6), height: 3.6, style: { seed: 8 } }, { front: 1 });
    const plan = planOf(h.home);
    assert.ok(plan);
    assert.equal(plan.doors.length, 1);
    assert.equal(plan.doors[0].wall, 1);
    assert.ok(plan.rooms.length >= 1);
});

test('nothing is down without a blast, nor from a blast far off', () => {
    const h = houseOf({ outline: rect(8, 6), height: 3.6, style: { seed: 1 } });
    assert.equal(brokenOf(h, []).size, 0);
    assert.equal(brokenOf(h, [{ at: [40, 0, 0], r: 3, key: 'a' }]).size, 0);
});

test('a small blast at a wall takes a few panels — and the roof over them comes down with them', () => {
    const h = houseOf({ outline: rect(8, 6), height: 3.6, style: { seed: 2, look: 'board' } }, { front: 0 });
    const w = h.walls[1], m = [w.a[0] + w.dir[0] * w.len / 2 + w.out[0] * 0.5, w.a[1] + w.dir[1] * w.len / 2 + w.out[1] * 0.5];
    const down = brokenOf(h, [{ at: [m[0], 0, m[1]], r: 2.2, key: 'b' }]);
    const walls = [...down].filter(id => id.startsWith('w1.'));
    assert.ok(walls.length >= 1 && walls.length < h.walls[1].n + 2);
    assert.ok([...down].some(id => id.startsWith('r') || id.startsWith('g')));   // (what stood on them)
    assert.ok(down.size < h.pieces.length / 2);
    assert.deepEqual([...brokenOf(h, [{ at: [m[0], 0, m[1]], r: 2.2, key: 'b' }])].sort(), [...down].sort());   // the same every time
});

test('a big one takes all of it; the mesh of what is left has the stubs and the rubble', () => {
    const h = houseOf({ outline: rect(8, 6), height: 3.6, style: { seed: 4 } });
    const down = brokenOf(h, [{ at: [0, 0, 0], r: 13, key: 'c' }]);
    assert.equal(down.size, h.pieces.length);
    const mesh = kitMesh(h, down);
    assert.ok(mesh.index.length > 0);
    assert.ok(Math.max(...mesh.position.filter((_, i) => i % 3 === 1)) < 1.6);   // nothing standing high
});

test('where most of the top of the walls is gone, the roof is gone', () => {
    const h = houseOf({ outline: rect(6, 5), height: 3.6, style: { seed: 6, look: 'stone' } });
    const top = h.pieces.filter(p => p.row === 0);
    const blasts = top.slice(0, Math.ceil(top.length * (KIT.falls + 0.1))).map((p, i) => ({ at: [p.c[0], p.c[1], p.c[2]], r: 0.3, key: 'k' + i }));
    const down = brokenOf(h, blasts);
    assert.ok(h.pieces.filter(p => p.kind === 'roof').every(p => down.has(p.id)));
});
