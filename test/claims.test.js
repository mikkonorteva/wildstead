import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLAIM, rectOf, soundClaim, claimsOf, claimAt, whyNotClaim } from '../src/claims.js';

const bounds = { x0: -150, z0: -100, wide: 300, deep: 200 };

test('a homestead: twenty metres square about its middle, kept as whole metres, one each — the first to stake ground has it', () => {
    assert.deepEqual(rectOf([10, 20]), { x0: 0, z0: 10, x1: 20, z1: 30 });
    assert.equal(CLAIM.size, 20);
    assert.deepEqual(soundClaim([10, 20, 5], bounds), [10, 20, 5, 20], 'staked at twenty metres');
    assert.deepEqual(soundClaim([10, 20, 5, 40], bounds), [10, 20, 5, 40], 'grown to forty');
    assert.deepEqual(soundClaim([10, 20, 5, 33], bounds), [10, 20, 5, 20], 'no such size: twenty');
    assert.deepEqual(rectOf([10, 20], 40), { x0: -10, z0: 0, x1: 30, z1: 40 });
    assert.equal(soundClaim([10.5, 20], bounds), null, 'whole metres');
    assert.equal(soundClaim([145, 0], bounds), null, 'within the land');
    assert.equal(soundClaim('nonsense', bounds), null);
    const all = claimsOf([['b', 'Bo', { claim: [40, 40, 2] }], ['a', 'Ada', { claim: [10, 20, 1] }], ['c', 'Cy', {}]], bounds);
    assert.deepEqual(all.map(c => c.owner), ['a', 'b']);
    assert.equal(claimAt(all, 5, 15).owner, 'a');
    assert.equal(claimAt(all, 25, 15), null);
});

test('what may not be claimed: the edge of the land, near another, over the village’s own', () => {
    const claims = claimsOf([['a', 'Ada', { claim: [0, 0, 1] }]], bounds);
    const world = { bounds, claims, owner: 'b', plots: [{ outline: [[60, 60], [70, 60], [70, 70], [60, 70]] }], lane: [[-100, -60], [100, -60]], landmarks: [], keep: [[-80, 40]], water: (x, z) => x > 120 };
    assert.match(whyNotClaim([0, 15], world), /Ada/, 'over Ada’s');
    assert.match(whyNotClaim([0, 22], world), /Ada/, 'not three metres from it');
    assert.equal(whyNotClaim([0, 24], world), null, 'far enough');
    assert.equal(whyNotClaim([0, 15], { ...world, owner: 'a' }), null, 'one’s own is no bar to moving it');
    assert.match(whyNotClaim([55, 55], world), /plot/);
    assert.match(whyNotClaim([0, -55], world), /lane/);
    assert.equal(whyNotClaim([-80, 45], world), null, 'what grows wild there is no bar');
    assert.match(whyNotClaim([115, 0], world), /water/);
    assert.match(whyNotClaim([-145, 0], world), /edge/);
});
