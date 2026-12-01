import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HELD, PALM, inHandOf, holdOf, turnOf, standInOf, firstOf, isGun } from '../src/held.js';
import { WEAPONS } from '../src/combat.js';
import { THINGS } from '../src/things.js';

test('held: every weapon and digging tool has something to show in the hand, and it is a thing one can carry', () => {
    for (const id of Object.keys(WEAPONS)) if (id !== 'fists') assert.ok(HELD[id] && standInOf(id), `${id} is seen in the hand`);
    for (const id of ['spade', 'hoe', 'rod', 'torch', 'sod', 'rubble']) assert.ok(HELD[id] && standInOf(id), id);
    for (const id of Object.keys(HELD)) {
        assert.ok(THINGS[id], `${id} is a thing`);
        for (const b of standInOf(id)) assert.ok(b.length >= 7 && b.slice(0, 6).every(Number.isFinite) && b[3] > 0 && b[4] > 0 && b[5] > 0, `${id}: a box`);
        const f = firstOf(id);
        assert.ok(f.at[0] > 0 && f.at[1] < 0 && f.at[2] < 0, `${id}: at the lower right, before the eye`);
    }
    assert.equal(standInOf('bread'), null);
});

test('held: what is in the hand — the tool one works with before the weapon one has ready; the torch only under the ground', () => {
    assert.equal(inHandOf({}), null);
    assert.equal(inHandOf({ ready: 'shotgun' }), 'shotgun');
    assert.equal(inHandOf({ ready: 'fists' }), null);
    assert.equal(inHandOf({ placing: 'pickaxe', ready: 'shotgun' }), 'pickaxe');
    assert.equal(inHandOf({ placing: 'bench', ready: 'club' }), 'club', 'what has no model in the hand does not hide the weapon');
    assert.equal(inHandOf({ doing: { clip: 'Chop', tool: 'axe' }, ready: 'pistol' }), 'axe');
    assert.equal(inHandOf({ doing: { clip: 'Fish' } }), 'rod');
    assert.equal(inHandOf({ cave: true, torch: true }), 'torch');
    assert.equal(inHandOf({ cave: true, torch: false }), null);
    assert.equal(inHandOf({ cave: false, torch: true }), null);
    assert.equal(inHandOf({ cave: true, torch: true, ready: 'spear' }), 'spear');
});

test('held: how it sits — aimed along the forearm, swung square to it, and as held.json says when it says', () => {
    const unit = (q) => Math.abs(Math.hypot(...q) - 1) < 1e-9;
    for (const id of Object.keys(HELD)) for (const clip of ['Idle', 'Walk', 'Run', 'Aim', 'Chop', 'Dig', 'Fish', 'Fall']) assert.ok(unit(holdOf(id, clip).quaternion), `${id} ${clip}`);
    assert.equal(turnOf('rifle', 'Aim'), -90);
    assert.equal(turnOf('pickaxe', 'Chop'), 180);
    assert.deepEqual(holdOf('axe', 'Chop').position, PALM);
    assert.notEqual(turnOf('shotgun', 'Idle'), turnOf('shotgun', 'Aim'));
    assert.ok(isGun('shotgun') && isGun('pistol') && !isGun('axe') && !isGun('sling'));
    const json = { items: { shotgun: { hold: { position: [0, 0.2, 0], quaternion: [0, 0, 0, 1] }, holds: { Aim: { position: [0, 0.21, 0.02], quaternion: [0, 1, 0, 0] } } } } };
    assert.deepEqual(holdOf('shotgun', 'Aim', json), json.items.shotgun.holds.Aim);
    assert.deepEqual(holdOf('shotgun', 'Walk', json), json.items.shotgun.hold);
    assert.deepEqual(holdOf('axe', 'Walk', json).position, PALM, 'what the file does not have keeps its stand-in hold');
});
