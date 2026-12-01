import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seedVillage, POND } from '../src/village.js';
import { LAND, landOf, soundLand, summed, changedLand, whyNotLand } from '../src/terrain.js';
import { walkOf } from '../src/core/walk.js';
import { solidsOf, whyNot } from '../src/placing.js';

test('the land: level under the village, hills in blocks round it, dug and piled by everyone at once', () => {
    const { net, plots, lane, landmarks } = seedVillage(), land = landOf({ plots, lane, landmarks, pond: POND });
    // level where the village is
    for (const plot of plots) for (const [x, z] of plot.outline) assert.equal(land.heightAt(x, z), 0, 'a plot is level');
    for (const [x, z] of lane) assert.equal(land.heightAt(x, z), 0, 'the lane is level');
    assert.equal(land.heightAt(...POND.at), 0);
    // hills beyond it: whole metres, and never a cliff nobody could have guessed at the edge of the land
    let high = 0, cells = 0, hill = null;
    for (let iz = 0; iz < land.deep; iz++) for (let ix = 0; ix < land.wide; ix++) { const h = land.at(ix, iz); assert.ok(Number.isInteger(h) && h >= 0 && h <= LAND.top); if (h) cells++; if (h > high) { high = h; hill = [land.x0 + ix, land.z0 + iz]; } }
    assert.ok(high >= 4, `there are hills (the highest is ${high})`);
    assert.ok(cells > 3000, `and a good deal of them (${cells} cells)`);
    assert.equal(land.at(0, 0), 0); assert.equal(land.at(land.wide - 1, land.deep - 1), 0);
    assert.equal(land.heightAt(9999, 0), 0, 'past the land it is level');

    // what was kept is made sound
    assert.deepEqual(soundLand([[1, 2, 1], [1, 2, 5], [3.5, 0, 1], [0, 0, 0], [9999, 0, 1], 'x', [4, 4, -99]]), [[1, 2, 1], [4, 4, LAND.low - LAND.top]]);
    assert.deepEqual(changedLand([[1, 2, 1]], [1, 2], -1), [], 'a block set down and dug again leaves nothing kept');
    assert.deepEqual(changedLand([[1, 2, 1]], [5, 5], -1), [[1, 2, 1], [5, 5, -1]]);

    // two people at the same place: what they did is added up, whoever was first
    // a stretch of open, level ground to try things on: eight cells in a row that nothing forbids
    const open = (x, z) => land.heightAt(x + 0.5, z + 0.5) === 0 && !whyNotLand([x, z], 1, { land, net, plots, lane, landmarks, keep: [], pieces: [], trees: [], from: null, mine: [] });
    let free = null;
    for (let z = LAND.z0 + 20; z < LAND.z0 + LAND.deep - 20 && !free; z++) for (let x = LAND.x0 + 20; x < LAND.x0 + LAND.wide - 20 && !free; x++) if ([-3, -2, -1, 0, 1, 2, 3, 4, 5].every(d => open(x + d, z))) free = [x, z];
    assert.ok(free, 'there is open level ground');
    const X = free[0], Z = free[1];
    let changed = land.set(summed([[[X, Z, 2]], [[X, Z, 1], [X + 1, Z, 1]]]));
    assert.equal(changed.length, 2);
    assert.equal(land.heightAt(X + 0.5, Z + 0.5), 3);
    assert.equal(land.heightAt(X + 1.5, Z + 0.5), 1);
    changed = land.set(summed([[[X, Z, 2]]]));   // one of them took theirs back
    assert.equal(land.heightAt(X + 0.5, Z + 0.5), 2);
    assert.equal(land.heightAt(X + 1.5, Z + 0.5), 0, 'and what is no longer said is as it was');
    land.set(summed([[[hill[0], hill[1], -99]]]));
    assert.equal(land.heightAt(hill[0] + 0.5, hill[1] + 0.5), land.floorAt(hill[0] - LAND.x0, hill[1] - LAND.z0), 'never dug below the bedrock (LAND.low under its own ground)');
    land.set(new Map());

    // where the ground may be changed
    const world = (from, more = {}) => ({ land, net, plots, lane, landmarks, keep: [], pieces: [], trees: [], from: [from[0], 0, from[1]], mine: [], ...more });
    assert.equal(whyNotLand(free, 1, world([X + 2.5, Z + 0.5])), null, 'a block set down on open ground');
    assert.equal(whyNotLand(free, -1, world([X + 2.5, Z + 0.5])), null, 'level ground is dug too: a pit');
    assert.match(whyNotLand(free, 1, world([X + 0.5, Z + 0.5])), /feet/i);
    assert.match(whyNotLand(free, 1, world([X + 20, Z])), /far/i);
    assert.match(whyNotLand(free, 1, world([X + 2.5, Z + 0.5], { pieces: [['crate', X + 0.5, Z + 0.5, 0]] })), /stands there/i);
    assert.match(whyNotLand(free, 1, world([X + 2.5, Z + 0.5], { trees: [[X + 0.5, Z + 1]] })), /tree/i);
    assert.match(whyNotLand(free, 1, world([X + 2.5, Z + 0.5], { keep: [[X + 1, Z + 1]] })), /gather/i);
    assert.match(whyNotLand(free, 1, world([X + 2.5, Z + 0.5], { mine: Array.from({ length: LAND.most }, (_, i) => [i % 100, 0, 1]) })), /put some back/i);
    const c = plots[0].outline.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]).map(Math.floor);
    assert.match(whyNotLand(c, 1, world([c[0] + 2.5, c[1] + 0.5])), /plot/i);
    const mid = lane[Math.floor(lane.length / 2)].map(Math.floor);
    assert.match(whyNotLand(mid, 1, world([mid[0] + 2.5, mid[1] + 0.5])), /lane|gate|plot/i);
    assert.match(whyNotLand(POND.at.map(Math.floor), 1, world([POND.at[0] + 2, POND.at[1]])), /water/i);
    assert.equal(whyNotLand(hill, -1, world([hill[0] + 2.5, hill[1] + 0.5])), null, 'a hill is dug');

    // walking on it: a block of one metre is not stepped up, but jumped onto; two are a wall
    land.set(summed([[[X, Z, 1], [X + 4, Z, 2]]]));
    const walk = walkOf(net, { terrain: land.heightAt });
    let at = walk.start(X - 1.5, Z + 0.5);
    for (let i = 0; i < 30; i++) at = walk.step(at, 0.1, 0);
    assert.ok(at[0] < X && at[1] === 0, 'a metre is not walked up');
    let body = { at: walk.start(X - 1.5, Z + 0.5) };
    for (let i = 0; i < 60; i++) body = walk.move(body, 2.3 / 60, 0, 1 / 60, { jump: i < 20 });
    assert.ok(body.at[0] > X && body.at[1] === 1 && body.on === 'ground', `jumped onto it (${body.at.map(v => v.toFixed(2))})`);
    for (let i = 0; i < 90; i++) body = walk.move(body, 2.3 / 60, 0, 1 / 60, {});
    assert.ok(body.at[0] > X + 1 && body.at[0] < X + 4 && body.at[1] === 0, 'off its far side, and up to the wall of two');
    for (let i = 0; i < 90; i++) body = walk.move(body, 2.3 / 60, 0, 1 / 60, { jump: i % 40 < 20 });
    assert.ok(body.at[0] < X + 4, 'two metres are not jumped');

    // what is put down stands on the land, and wants it level
    assert.deepEqual(solidsOf([['crate', X + 0.5, Z + 0.5, 0]], land.heightAt).map(s => [s.base, s.top]), [[1, 1.8]]);
    const placeWorld = { net, plots, lane, landmarks, keep: [], mine: null, all: [], from: [X - 3, Z + 0.5], have: 0, heightAt: land.heightAt };
    assert.match(whyNot(['fencing', X, Z + 0.5, 0], placeWorld), /level/i, 'a fence half on a block');
    assert.equal(whyNot(['crate', X + 0.5, Z + 0.5, 0], placeWorld), null, 'a crate on top of it');
});
