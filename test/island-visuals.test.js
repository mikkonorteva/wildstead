import test from 'node:test';
import assert from 'node:assert/strict';
import { houseOf, brokenOf } from '../src/kithouse.js';
import { kitMesh } from '../src/kithouse-mesh.js';
import { islandBays } from '../src/island-house.js';
import { TAG, area2 } from '../src/core/mesh.js';
import { planOf } from '../src/home.js';
import { blockHit, cornerLight } from '../src/block-light.js';
import { pieceOf } from '../src/placed.js';
import { meadowView } from '../src/meadowview.js';
import { Scene } from 'three';

function made(w, d, height, seed, resident, front = 2, angle = 0, reverse = false) {
    const c = Math.cos(angle),
        s = Math.sin(angle);
    const outline = [
        [0, 0],
        [w, 0],
        [w, d],
        [0, d],
    ].map(([x, z]) => [x * c - z * s, z * c + x * s]);
    if (reverse) outline.reverse();
    return houseOf({ outline, height, style: { seed, resident } }, { front, island: true });
}
const homes = [
    [7, 6, 3.6, 2210, 'hollis', 3],
    [6, 7, 3.6, 9031, 'juno', 3],
    [9, 6, 6.4, 4107, 'wren'],
    [9, 7, 3.6, 5523, 'tamsin'],
];
const validate = (mesh) => {
    assert.ok(mesh.position.every(Number.isFinite));
    assert.ok(mesh.index.every((i) => i >= 0 && i < mesh.position.length / 3));
    assert.equal(mesh.color.length, mesh.position.length / 3);
    assert.ok(mesh.color.every(Number.isFinite));
    assert.equal(mesh.homes.length, 1);
};
test('residents and player houses keep door coordinates and lit bays at every orientation', () => {
    for (const args of homes) {
        const h = made(...args),
            mesh = kitMesh(h);
        validate(mesh);
        assert.equal(planOf(mesh.homes[0]).doors[0].wall, h.front);
        assert.equal(islandBays(h, new Set())[h.front].filter((b) => b.row === 0).length, 2);
        assert.ok(mesh.tag.filter((t) => Math.floor(t) === TAG.glass).length >= 8);
        assert.ok(mesh.apron.size > 0);
        const door = h.pieces.find((p) => p.kind === 'door'),
            w = h.walls[h.front];
        // No opaque leaf can remain in the shader opening once a door is open.
        for (let i = 0; i < mesh.position.length; i += 3) {
            const x = mesh.position[i] - door.c[0],
                z = mesh.position[i + 2] - door.c[2],
                y = mesh.position[i + 1];
            if (y < 0.3 || y > 1.99 || Math.abs(x * w.dir[0] + z * w.dir[1]) > 0.46) continue;
            const v = x * w.out[0] + z * w.out[1];
            assert.ok(v < -0.02 || v > 0.3, h.resident + ' obstruction ' + [x, y, z, v]);
        }
    }
    for (const [w, d] of [
        [3, 4],
        [5, 4],
        [6, 6],
        [8, 6],
        [8, 12],
        [13, 10],
    ])
        for (let front = 0; front < 4; front++) {
            const h = made(w, d, front % 2 ? 6.4 : 3.6, front + 4, undefined, front, 0.61, front > 1);
            validate(kitMesh(h));
            assert.equal(planOf(h.home).doors[0].wall, front);
        }
});
test('a destroyed facade loses its windows, display, porch, door and overlying supports, then rebuilds identically', () => {
    for (const args of homes) {
        const h = made(...args),
            full = kitMesh(h);
        const panels = h.pieces.filter((p) => p.side === h.front && p.row === 0);
        const hits = panels.map((p) => ({ at: p.c, r: 0.35, key: p.id }));
        const down = brokenOf(h, hits),
            damaged = kitMesh(h, down);
        validate(damaged);
        assert.ok(down.has('q'));
        assert.equal(damaged.apron.size, 0);
        assert.equal(islandBays(h, down)[h.front].length, 0);
        assert.ok(damaged.index.length < full.index.length);
        const gone = brokenOf(h, [{ at: [h.frame.C[0], 1, h.frame.C[1]], r: 25, key: 'all' }]);
        assert.equal(gone.size, h.pieces.length);
        assert.ok(kitMesh(h, gone).position.every((v, i) => i % 3 !== 1 || v < 1.6));
        assert.deepEqual(kitMesh(h, brokenOf(h, [])).position, full.position);
        const one = panels.find((p) => p.kind === 'window');
        const affected = brokenOf(h, [{ at: one.c, r: 0.2, key: 'window' }]);
        assert.ok(!islandBays(h, affected)[h.front].some((b) => b.id === one.id));
        assert.ok(kitMesh(h, affected).apron.size > 0);
    }
});
test('block damage is reversible, ambient shading ignores glass', () => {
    const b = { x: 2, y: 4, z: 6, size: 2, block: 'brick' };
    const blast = [{ at: [1.5, 2.5, 3.5], r: 1 }];
    assert.ok(blockHit(b, blast));
    assert.ok(!blockHit(b, []));
    assert.ok(!blockHit({ ...b, y: 12 }, blast));
    const at = new Map(),
        sample = () => cornerLight(b, { axis: 1, n: [0, 1, 0] }, [0, 1, 0], at);
    assert.equal(sample(), 1);
    at.set('1,6,6', { block: 'glass' });
    assert.equal(sample(), 1);
    at.set('1,6,6', b);
    assert.ok(sample() < 1);
});
test('torch layers follow the fire switch. A meadow front joins only live neighbours and clears on expiry', () => {
    const ring = pieceOf('firering');
    assert.equal(ring.userData.parts.fire.children.length, 3);
    ring.userData.parts.fire.visible = false;
    const visible = [];
    ring.traverseVisible((o) => visible.push(o.name));
    assert.ok(!visible.includes('fire.flame'));
    assert.equal(pieceOf('firering', 'ok').getObjectByName('fire.smoke'), undefined);
    const scene = new Scene(),
        view = meadowView(scene, (x, z) => x * 0.13 - z * 0.19);
    const front = scene.getObjectByName('meadow.front');
    view.show({
        burnt: new Set(),
        burning: [
            [1, 0, 0.4],
            [2, 0, 0.5],
            [3, 0, 0.6],
        ],
    });
    assert.ok(view.frame(440));
    assert.ok(front.visible);
    assert.equal(scene.getObjectByName('fire.flame').geometry.instanceCount, 6);
    view.show({
        burnt: new Set(),
        burning: [
            [1, 0, 0.4],
            [9, 0, 0.5],
            [12, 0, 0.6],
        ],
    });
    assert.equal(front.visible, false);
    view.show({ burnt: new Set(['2,0']), burning: [] });
    assert.equal(view.frame(1000), false);
    assert.deepEqual(
        scene.children.filter((o) => o.visible).map((o) => o.name),
        ['meadow.ash'],
    );
    view.show({ burnt: new Set(), burning: [] });
    assert.ok(scene.children.every((o) => !o.visible));
});
test('drawn houses fit their footprint in either winding and their roof sections collapse with their supports', () => {
    for (const shape of [
        [
            [3, 3],
            [3, 7],
            [0, 7],
            [0, 0],
            [8, 0],
            [8, 3],
        ],
        [
            [0, 0],
            [5, 1],
            [7, 6],
        ],
        [
            [0, 0],
            [4, 0],
            [6, 5],
            [0, 6],
        ],
        [
            [0, 0],
            [6, 0],
            [6, 6],
            [4, 6],
            [4, 2],
            [2, 2],
            [2, 6],
            [0, 6],
        ],
    ])
        for (const reverse of [false, true]) {
            const outline = shape.map(([x, z]) => [0.8 * x - 0.6 * z, 0.6 * x + 0.8 * z]);
            if (reverse) outline.reverse();
            const building = { outline, style: { seed: reverse ? 2 : 1, kind: 'house' }, height: 6.4 };
            assert.equal(houseOf(building, { island: false }), null);
            const h = houseOf(building, { island: true });
            assert.ok(h.free);
            validate(kitMesh(h));
            assert.equal(planOf(h.home).doors[0].wall, h.front);
            const sections = h.pieces.filter((p) => p.kind === 'roof');
            const area = sections.reduce((s, p) => s + Math.abs(area2(p.pts.map(([x, , z]) => [x, z]))), 0);
            assert.ok(Math.abs(area - Math.abs(area2(outline))) < 1e-6);
            for (const section of sections) {
                const panel = h.byId.get(section.under[0]);
                const down = brokenOf(h, [{ at: panel.c, r: 0.2, key: 'hit' }]);
                assert.ok(down.has(section.id));
            }
            const all = brokenOf(h, [{ at: [0, 1, 0], r: 30, key: 'all' }]);
            assert.equal(all.size, h.pieces.length);
            assert.ok(kitMesh(h, all).position.every((v, i) => i % 3 !== 1 || v < 1.6));
        }
});
