import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WEAPONS, farOf, huntingWith, markOf, huntChanceOf, rangeOf } from '../src/combat.js';
import { SPECIES } from '../src/animals.js';
import { blank, hand, THINGS } from '../src/sheet.js';

const carrying = (...things) => { const s = blank('Test'); for (const [id, n] of things) hand(s, id, n); return s; };

test('everything hunted gives things there are, and is a mark on the scale the game throws against', () => {
    for (const [kind, sp] of Object.entries(SPECIES)) {
        if (!sp.yields) continue;
        for (const [thing, n] of sp.yields) { assert.ok(THINGS[thing], `${kind}: gives ${thing}, which is nothing`); assert.ok(n > 0); }
        assert.ok(sp.need >= 6 && sp.need <= 16, `${kind}: need ${sp.need}`);
    }
});

test('with nothing, one hunts with nothing; with a sling and no stones, the same', () => {
    assert.equal(huntingWith(carrying(), 5), 'fists');
    assert.equal(huntingWith(carrying(['sling', 1]), 5), 'fists');
});

test('the weapon that reaches is the one used — not the heavier one that does not', () => {
    const s = carrying(['sling', 1], ['pebble', 5], ['spear', 1]);
    assert.equal(huntingWith(s, 12), 'sling');
    assert.equal(huntingWith(s, 2), 'spear');
    assert.equal(huntingWith(s, 40), 'sling', 'none reaches: the one that reaches furthest, to say how far');
    assert.ok(farOf('sling') < 40 && farOf('spear') < 12);
});

test('what one has made ready is what one uses, reach or no reach', () => {
    const s = carrying(['sling', 1], ['pebble', 5], ['spear', 1]);
    assert.equal(huntingWith(s, 12, 'spear'), 'spear');
    assert.equal(huntingWith(s, 12, 'rifle'), 'sling', 'a thing one does not carry is not ready');
});

test('further off is harder, a blow is not; seen is harder, running much harder, a hunter finds it easier', () => {
    const at = (more) => markOf({ need: 10, far: 7, weapon: 'sling', ...more });
    // how far off: a share of the chance (Mikko 30.11.2026: "pistoolilla 50 m päästä … pitäisi olla joku 5 %")
    const chance = (far, weapon = 'pistol', shot = null) => huntChanceOf({ bonus: 4, need: 10, far, weapon, aware: 'graze', hunting: 0, shot });
    assert.ok(chance(8) > chance(22) && chance(22) > chance(35), 'further off is harder');
    assert.equal(chance(50), 5, 'a pistol at fifty metres: the least chance there is');
    assert.ok(chance(50, 'rifle') > 30, 'a rifle carries');
    assert.equal(rangeOf('spear', 1), rangeOf('spear', 2.5), 'a blow is not');
    assert.ok(chance(10, 'pistol', 'head') > chance(10, 'pistol', 'body') && chance(10, 'pistol', 'body') > chance(10));
    assert.ok(at({ aware: 'graze' }) < at({ aware: 'alert' }) && at({ aware: 'alert' }) < at({ aware: 'flee' }));
    assert.equal(at({ hunting: 3 }), at({}) - 3);
    assert.equal(markOf({ need: 6, far: 1, weapon: 'spear', hunting: 9 }), 5, 'never a sure thing');
});

test('a sling takes a hare before it runs, and not a roe deer: that wants something that carries', () => {
    assert.ok(farOf('sling') > SPECIES.hare.shy && farOf('sling') < SPECIES.roe.shy);
    assert.ok(farOf('crossbow') > SPECIES.roe.shy);
    assert.ok(Object.keys(WEAPONS).some(id => WEAPONS[id].kind === 'melee' && farOf(id) < SPECIES.hare.shy));
});
