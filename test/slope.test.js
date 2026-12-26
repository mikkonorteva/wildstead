import test from 'node:test';
import assert from 'node:assert/strict';
import { walkOf } from '../src/core/walk.js';
import { cornerOf, onQuad, topOf, wallOf, level } from '../src/slope.js';
import { landOf, summed, SOFT, LAND } from '../src/terrain.js';
import { wildSurface, cellTop, ringOf } from '../src/eco.js';

test('a corner runs together where its blocks are near in height, and stands square where they are not', () => {
    assert.deepEqual(cornerOf(3, 3, 3, 3, 1, 2), [3, -0, 1, -0]);
    const c = cornerOf(0, 1, 0, 1, 1, 2);
    assert.equal(c[0], 0.5);
    assert.ok(c[1] < 0 && c[2] > 0 && Math.abs(c[3]) < 1e-9, 'it faces downhill');
    assert.equal(cornerOf(0, 3, 0, 3, 1, 2), null);
    assert.equal(onQuad([0, 1, 0, 1], 0.5, 0.5), 0.5);
    assert.equal(onQuad([0, 0, 0, 4], 1, 1), 4);
    assert.equal(onQuad([2, 2, 2, 2], 0.3, 0.9), 2);
    assert.ok(level([null, [2, 0, 1, 0], null, null], 2) && !level([[2.5, 0, 1, 0], null, null, null], 2));
});

test('a block top is two triangles that meet its corners; a wall fills exactly what stands between two edges', () => {
    const top = topOf(0, 0, 1, 1, [null, [1.5, 0, 1, 0], null, null], 1);
    assert.equal(top.length, 6);
    for (const p of top) { assert.equal(p[1], p[0] === 1 && p[2] === 0 ? 1.5 : 1); assert.ok(p[4] > 0, 'faces up'); }
    const area = (tris) => { let a = 0; for (let i = 0; i < tris.length; i += 3) { const [p, q, r] = [tris[i], tris[i + 1], tris[i + 2]]; a += Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2; } return a; };
    assert.equal(area(wallOf([0, 0], [1, 0], 3, 3, 1, 1)), 2);
    assert.equal(area(wallOf([0, 0], [1, 0], 3, 3, 1, 1, 1, 2)) + area(wallOf([0, 0], [1, 0], 3, 3, 1, 1, 2, 3)), 2);
    assert.equal(area(wallOf([0, 0], [1, 0], 3, 1, 1, 1)), 1, 'pinched to nothing at a corner that runs together');
    assert.equal(wallOf([0, 0], [1, 0], 3, 3, 1, 1, 5, 6).length, 0);
});

test('the land: sloped where it is its own earth, never far from its blocks — and square where somebody dug', () => {
    const land = landOf({});
    let sloped = null, worst = 0;
    for (let iz = 2; iz < land.deep - 2; iz++) for (let ix = 2; ix < land.wide - 2; ix++) {
        const x = land.x0 + ix + 0.5, z = land.z0 + iz + 0.5, off = Math.abs(land.surfaceAt(x, z) - land.at(ix, iz));
        worst = Math.max(worst, off);
        if (!sloped && off > 0.2 && land.cornerAt(ix, iz) && land.cornerAt(ix + 1, iz + 1)) sloped = [ix, iz];
    }
    assert.ok(sloped, 'there are slopes');
    assert.ok(worst <= SOFT / 2 + 1e-9, 'a block top is never more than half the soft limit from its own height: ' + worst);
    // the ground is whole: either side of an edge between two soft corners it is the same height
    const [ix, iz] = sloped, x = land.x0 + ix + 1;
    if (land.cornerAt(ix + 1, iz) && land.cornerAt(ix + 1, iz + 1)) assert.ok(Math.abs(land.surfaceAt(x - 1e-6, land.z0 + iz + 0.4) - land.surfaceAt(x + 1e-6, land.z0 + iz + 0.4)) < 1e-4);
    // dug: that block and the corners round it stand square
    land.set(summed([[[LAND.x0 + ix, LAND.z0 + iz, -1]]]));
    for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) assert.equal(land.cornerAt(ix + dx, iz + dz), null);
    assert.equal(land.surfaceAt(LAND.x0 + ix + 0.5, LAND.z0 + iz + 0.5), land.at(ix, iz));
    land.set(summed([]));
    assert.ok(land.cornerAt(ix, iz), 'and filled in again, it runs together as before');
});

test('the country round the land slopes the same way, and is level where the villages are', () => {
    assert.equal(wildSurface(0, 0), 0);
    let moved = 0;
    for (let n = 0; n < 400; n++) {
        const x = -320 + (n * 37) % 640 + 0.3, z = -260 + (n * 53) % 520 + 0.7;
        if (ringOf(x, z) < 0) continue;
        const y = wildSurface(x, z);
        assert.ok(Number.isFinite(y) && Math.abs(y - cellTop(x, z)) <= 20, 'near its block');
        if (y !== cellTop(x, z)) moved++;
    }
    assert.ok(moved > 20, 'there are slopes out there: ' + moved);
});

const island = (heightOf, skinOf = () => null) => landOf({ isle: { LANDS: [], heightOf, skinOf } });

test('a one-block rise crosses a piece boundary smoothly, a two-block edge stops the walker', () => {
    const land = island(x => x < 10 ? 1 : x < 18 ? 2 : 4);
    const y = x => land.surfaceAt(x, 0.5);
    assert.deepEqual([y(6), y(10), y(14)], [1, 1.5, 2]);
    assert.ok(y(9) > 1 && y(11) < 2 && Math.abs(y(9) + y(11) - 3) < 1e-6);
    assert.deepEqual([land.heightAt(9.5, 0.5), land.heightAt(10.5, 0.5)], [1, 2]);
    for (const z of [0, 1]) assert.equal(land.cornerAt(18 - land.x0, z - land.z0), null);
    assert.deepEqual([y(17.999), y(18)], [2, 4]);

    const walk = walkOf({ segments: new Map(), buildings: new Map(), zones: new Map() }, { terrain: land.surfaceAt });
    let at = walk.start(6, 0.5);
    for (let i = 0; i < 145; i++) at = walk.step(at, 0.1, 0);
    assert.ok(at[0] > 17 && at[0] < 18 && at[1] === 2);
    const before = y(9.5);
    land.set(summed([[[9, 0, 1]]]));
    assert.equal(y(9.5), 2);
    land.set(summed([]));
    assert.equal(y(9.5), before);
});

test('a diagonal staircase stays a slope, while rock and the waterline keep their shape', () => {
    const land = island((x, z) => (x >= 0 ? 1 : 0) + (z >= 0 ? 1 : 0), x => x >= 9 ? 'rock' : null);
    const c = land.cornerAt(-land.x0, -land.z0);
    assert.ok(c && Math.abs(c[0] - 1) < 1e-6 && c[1] < 0 && c[3] < 0);
    assert.equal(land.cornerAt(9 - land.x0, -land.z0), null);
    const coast = island((x, z) => z < 0 ? -1 : z < 1 ? 0 : 1);
    assert.equal(coast.surfaceAt(0, 0), -0.5);
    assert.equal(coast.surfaceAt(0, -1), -1);
});
