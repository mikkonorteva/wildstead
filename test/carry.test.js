import { test } from 'node:test';
import assert from 'node:assert/strict';

test('what one carries: everything weighs something, Might carries it, and past that one is slower — never stopped', async () => {
    const { blank, hand, weightOf, loadOf, carryOf, paceOf, CARRY, soundStore } = await import('../src/sheet.js');
    const me = blank();
    assert.equal(loadOf(me), 0);
    assert.equal(carryOf(me), CARRY.base + CARRY.perMight * me.abilities.might);
    assert.equal(paceOf(me), 1);
    assert.ok(weightOf('f.cooler') > weightOf('f.lamp') && weightOf('rubble') > weightOf('berries') && weightOf('lantern') >= 0 && weightOf('rounds') < 0.1);
    hand(me, 'rubble', 20);
    assert.equal(loadOf(me), 20 * weightOf('rubble'));
    hand(me, 'basket', 1);
    assert.equal(carryOf(me), CARRY.base + CARRY.perMight * me.abilities.might + CARRY.basket, 'a basket carries more');
    hand(me, 'f.counter', 3);
    const pace = paceOf(me);
    assert.ok(pace < 1 && pace >= CARRY.slowest, 'heavy-laden: slower');
    hand(me, 'rubble', 79);
    assert.equal(paceOf(me), CARRY.slowest, 'never slower than that: a soft limit, not a wall');
    // the store at home: what is not a thing, or none of it, is not kept; no more than 999 of a kind
    assert.deepEqual(soundStore({ wood: 5, nonsense: 3, oak: 0, pine: 5000, scrap: '2' }), { wood: 5, pine: 999, scrap: 2 });
});
