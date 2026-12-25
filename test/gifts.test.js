import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MOST, COINS, newId, soundGifts, soundTaken, nameOf, give, waiting, take, settled, pruned } from '../src/gifts.js';
import { blank, hand, countOf, coinsOf } from '../src/sheet.js';

const T0 = 1_800_000_000_000;
const carrying = (...things) => { const s = blank(); for (const [id, n] of things) hand(s, id, n); return s; };
// The village as two windows see it: each writes only their own part.
function village() {
    const people = new Map([['ann', { name: 'Ann', data: { sheet: carrying(['radish', 5], ['spade', 1]) } }], ['bo', { name: 'Bo', data: { sheet: carrying() } }]]);
    const part = (id) => people.get(id).data;
    // what each one's window does whenever it sees the register (character.js settle)
    const settle = (id) => {
        const d = part(id), taken = soundTaken(d.taken), gifts = soundGifts(d.gifts), coming = waiting(id, people, taken);
        const got = take(d.sheet, taken, coming, T0), left = settled(gifts, people);
        for (const g of left.back) hand(got.sheet, g[2], g[3]);
        Object.assign(d, { sheet: got.sheet, taken: pruned(got.taken, people), gifts: left.waiting });
        return coming;
    };
    return { people, part, settle };
}

test('ids are ids, and what is said of a gift reads right', () => {
    assert.match(newId(), /^[a-z0-9]{10}$/);
    assert.equal(nameOf('radish', 3), '3 × Radishes');
    assert.equal(nameOf('spade', 1), 'A shovel');
    assert.equal(nameOf(COINS, 20), '20 coins');
    assert.equal(nameOf(COINS, 1), '1 coin');
});

test('what was kept is made sound', () => {
    const raw = [['abc123', 'bo', 'radish', 2, T0], ['abc123', 'bo', 'radish', 2, T0], ['short', 'bo', 'radish', 1, T0], ['abcdef1', 'bo', 'unobtainium', 1, T0], ['abcdef2', 'bo', 'radish', 0, T0], ['abcdef3', '', 'radish', 1, T0], ['abcdef4', 'bo', COINS, 500, T0], 'x'];
    assert.deepEqual(soundGifts(raw), [['abc123', 'bo', 'radish', 2, T0], ['abcdef4', 'bo', COINS, 500, T0]]);
    assert.deepEqual(soundTaken(['abc123', 'abc123', 7, 'no']), ['abc123']);
    assert.deepEqual(soundGifts(null), []);
});

test('one gives only what one has, and not to oneself', () => {
    const s = carrying(['radish', 2]);
    assert.match(give(s, [], { to: 'ann', thing: 'radish' }, 'ann').refused, /yourself/);
    assert.match(give(s, [], { to: 'bo', thing: 'radish', n: 3 }, 'ann').refused, /that many/);
    assert.match(give(s, [], { to: 'bo', thing: COINS, n: coinsOf(s, T0) + 1, now: T0 }, 'ann').refused, /coins/);
    assert.match(give(s, [], { to: 'bo', thing: 'radish', n: 0 }, 'ann').refused, /how many/);
    assert.match(give(s, Array.from({ length: MOST }, (_, i) => ['aaaaaa' + i, 'bo', 'radish', 1, T0]), { to: 'bo', thing: 'radish' }, 'ann').refused, new RegExp(String(MOST)));
    const done = give(s, [], { to: 'bo', thing: 'radish', n: 2, id: 'gift000001', now: T0 }, 'ann');
    assert.equal(countOf(done.sheet, 'radish'), 0);
    assert.equal(countOf(s, 'radish'), 2, 'the sheet given in is left as it was');
    assert.deepEqual(done.gifts, [['gift000001', 'bo', 'radish', 2, T0]]);
});

test('a gift goes from one bag to the other, once, whoever looks when', () => {
    const v = village(), ann = v.part('ann'), bo = v.part('bo');
    const given = give(ann.sheet, [], { to: 'bo', thing: 'radish', n: 3, id: 'gift000001', now: T0 }, 'ann');
    Object.assign(ann, { sheet: given.sheet, gifts: given.gifts });
    const tool = give(ann.sheet, ann.gifts, { to: 'bo', thing: 'spade', id: 'gift000002', now: T0 + 1 }, 'ann');
    Object.assign(ann, { sheet: tool.sheet, gifts: tool.gifts });
    assert.equal(countOf(ann.sheet, 'radish'), 2);
    v.settle('ann');   // (the giver looks first: nothing to do yet)
    assert.equal(ann.gifts.length, 2);
    assert.deepEqual(v.settle('bo').map(g => g.thing), ['radish', 'spade']);
    assert.equal(countOf(bo.sheet, 'radish'), 3);
    assert.equal(countOf(bo.sheet, 'spade'), 1);
    assert.deepEqual(v.settle('bo'), [], 'not taken twice');
    assert.equal(countOf(bo.sheet, 'radish'), 3);
    v.settle('ann');   // the giver sees they were taken, and lets go
    assert.deepEqual(ann.gifts, []);
    v.settle('bo');    // and the taker forgets the ids
    assert.deepEqual(bo.taken, []);
    assert.equal(countOf(ann.sheet, 'radish') + countOf(bo.sheet, 'radish'), 5, 'none made, none lost');
});

test('coins change hands the same way', () => {
    const v = village(), ann = v.part('ann'), bo = v.part('bo'), had = coinsOf(ann.sheet, T0);
    const paid = give(ann.sheet, [], { to: 'bo', thing: COINS, n: 7, id: 'gift000003', now: T0 }, 'ann');
    Object.assign(ann, { sheet: paid.sheet, gifts: paid.gifts });
    v.settle('bo'); v.settle('ann'); v.settle('bo');
    assert.equal(coinsOf(ann.sheet, T0), had - 7);
    assert.equal(coinsOf(bo.sheet, T0), had + 7);
});

test('a gift for someone who has left for good comes back', () => {
    const v = village(), ann = v.part('ann');
    const given = give(ann.sheet, [], { to: 'bo', thing: 'radish', n: 2, id: 'gift000004', now: T0 }, 'ann');
    Object.assign(ann, { sheet: given.sheet, gifts: given.gifts });
    v.people.delete('bo');
    v.settle('ann');
    assert.equal(countOf(ann.sheet, 'radish'), 5);
    assert.deepEqual(ann.gifts, []);
});
