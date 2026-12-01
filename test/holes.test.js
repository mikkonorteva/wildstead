import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seedVillage, POND } from '../src/village.js';
import { LAND, landOf, soundHoles, summedHoles, changedHoles, whyNotHole, whyNotLand } from '../src/terrain.js';
import { walkOf } from '../src/core/walk.js';

test('hollows: a block taken out from under the ground leaves the ground over it — a tunnel one can walk into, two metres high', () => {
    const { net, plots, lane, landmarks } = seedVillage(), land = landOf({ plots, lane, landmarks, pond: POND });
    const world = (more = {}) => ({ land, net, plots, lane, landmarks, keep: [], pieces: [], trees: [], from: null, mine: [], holes: [], ...more });
    // four cells in a row of open, level ground that nothing forbids
    let free = null;
    for (let z = LAND.z0 + 4; z < LAND.z0 + LAND.deep - 4 && !free; z++) for (let x = LAND.x0 + 4; x < LAND.x0 + LAND.wide - 8 && !free; x++) {
        if ([0, 1, 2, 3].every(k => land.heightAt(x + k + 0.5, z + 0.5) === 0 && !whyNotLand([x + k, z], -1, world()) && !whyNotHole([x + k, z, -3], -1, world()))) free = [x, z];
    }
    assert.ok(free, 'there is open ground');
    const [x, z] = free, ix = x - LAND.x0, iz = z - LAND.z0, pit = new Map([[`${x},${z}`, { by: -3 }]]);
    const holes = (...cells) => summedHoles([cells.map(c => [...c, -1])]);

    // never dug: what lies in the block is still there
    assert.ok(land.blockAt(x + 1.5, z + 0.5, -3).fresh);
    // a pit three deep, and beside it two blocks taken out of its wall, one over the other: the ground above stays
    let changed = land.set(pit, holes([x + 1, z, -3], [x + 1, z, -2], [x + 2, z, -3]));
    assert.ok(changed.some(c => c[0] === ix + 1 && c[1] === iz));
    assert.equal(land.heightAt(x + 0.5, z + 0.5), -3);
    assert.equal(land.heightAt(x + 1.5, z + 0.5), 0, 'the ground over a hollow is where it was');
    assert.ok(land.hollowAt(ix + 1, iz, -3) && land.hollowAt(ix + 1, iz, -2) && !land.hollowAt(ix + 1, iz, -1) && land.solidAt(ix + 1, iz, -1) && !land.solidAt(ix + 1, iz, -2) && land.solidAt(ix + 1, iz, -4));
    assert.ok(land.holed(ix + 1, iz) && !land.holed(ix, iz));
    assert.deepEqual(land.cavesAt(x + 1.5, z + 0.5), [[-3, -1]]);
    assert.deepEqual(land.cavesAt(x + 2.5, z + 0.5), [], 'a hollow one metre high is not one to stand in');
    assert.deepEqual(land.roomAt(x + 1.5, z + 0.5, -3), { floor: -3, ceil: -1 });
    assert.equal(land.roomAt(x + 1.5, z + 0.5, 0), null);
    assert.equal(land.roomAt(x + 0.5, z + 0.5, -3), null, 'a pit is not a hollow');

    // walked into from the pit, at its floor — and no further than it is two metres high; over it the ground bears one as ever
    const walk = walkOf(net, { terrain: land.heightAt, caves: (px, pz) => land.cavesAt(px, pz) });
    let body = { at: [x + 0.5, -3, z + 0.5] };
    body = walk.move(body, 1, 0, 0.3);
    assert.ok(body.at[0] > x + 1.2 && body.at[1] === -3 && body.on === 'ground', `into the tunnel (${body.at})`);
    body = walk.move(body, 1, 0, 0.3);
    assert.ok(body.at[0] < x + 2 && body.at[1] === -3, `stopped where it is too low (${body.at})`);
    let above = walk.move({ at: [x + 1.5, 0, z + 0.5] }, 0.3, 0, 0.1);
    assert.ok(above.at[1] === 0 && above.on === 'ground', 'the roof bears one');
    assert.equal(walk.move({ at: [x + 0.5, -3, z + 0.5] }, 0, 1, 0.3).at[2] < z + 1, true, 'the pit’s other walls are walls');

    // the roof dug away from above: the ground is the tunnel's floor there, and what is put back there fills it from the bottom
    land.set(new Map([...pit, [`${x + 1},${z}`, { by: -1 }]]), holes([x + 1, z, -3], [x + 1, z, -2]));
    assert.equal(land.heightAt(x + 1.5, z + 0.5), -3);
    assert.equal(land.piledAt(ix + 1, iz), -1);
    assert.ok(land.takenAt(ix + 1, iz, -3) && !land.hollowAt(ix + 1, iz, -3));
    assert.equal(whyNotHole([x + 1, z, -3], 1, world()), null, 'the block put back');
    assert.equal(whyNotHole([x + 3, z, -3], 1, world()), 'Nothing there to fill.');

    // put back: solid again — by whoever took it out, or by another (theirs and the other's add up)
    land.set(pit, summedHoles([[[x + 1, z, -3, -1], [x + 1, z, -2, -1]], [[x + 1, z, -3, 1], [x + 1, z, -2, 1]]]));
    assert.ok(land.solidAt(ix + 1, iz, -3) && land.solidAt(ix + 1, iz, -2) && !land.holed(ix + 1, iz));
    assert.ok(!land.blockAt(x + 1.5, z + 0.5, -3).fresh, 'what was found in it once is not found twice');
    assert.ok(land.blockAt(x + 3.5, z + 0.5, -3).fresh);

    // one's own part: kept sound, a block taken out and put back remembered
    assert.deepEqual(soundHoles([[1, 2, -3, -1], [1, 2, -3, -1], [1.5, 2, 0, -1], [1, 2, 999, -1], 'x', [3, 3, 0, -9]]), [[1, 2, -3, -1], [3, 3, 0, -4]]);
    assert.deepEqual(changedHoles([], [1, 2, -3], -1), [[1, 2, -3, -1]]);
    assert.deepEqual(changedHoles([[1, 2, -3, -1]], [1, 2, -3], 1), [[1, 2, -3, 0]]);

    // and why not: too far off, without the tool for it, where nothing is
    assert.match(whyNotHole([x + 3, z, -3], -1, world({ from: [x + 30, 0, z] })), /Too far/);
    assert.match(whyNotHole([x + 3, z, -3], -1, world({ tools: [] })), /wants a/);
    land.set(pit, holes([x + 1, z, -3]));
    assert.equal(whyNotHole([x + 1, z, -3], -1, world()), 'Nothing there to dig.');
    assert.match(whyNotHole([x + 3, z, LAND.low - 1], -1, world()), /Bedrock/);
});
