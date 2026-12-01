import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIRE, soundLit, litUntil, lighting, fuelOf, whyNotLight, burnsFor } from '../src/fires.js';
import { blank, hand, rest, rise, REST } from '../src/sheet.js';

const now = Date.UTC(2026, 10, 29, 20);

test('fires: lit, it burns an evening and goes out; anyone’s lighting of it counts, the latest', () => {
    const mine = lighting([], 'pabc', now);
    assert.deepEqual(mine, [['pabc', now]]);
    assert.equal(litUntil('pabc', [mine], now + 1000), now + FIRE.burn);
    assert.equal(litUntil('pabc', [mine], now + FIRE.burn + 1), 0, 'out');
    assert.equal(litUntil('pxyz', [mine], now), 0, 'another fire');
    const theirs = [['pabc', now + 3600000]];
    assert.equal(litUntil('pabc', [mine, theirs], now + 3600000 + 5), now + 3600000 + FIRE.burn, 'lit again by someone else');
    assert.equal(litUntil('pabc', [[['pabc', now + 86400000]]], now), 0, 'a lighting from the future is not believed');
    // one's own kept sound: the newest of each, no more than so many
    assert.deepEqual(soundLit([['pabc', 5], ['pabc', 9], ['bad', 3], ['pq', 'x'], 'no']), [['pabc', 9]]);
    let many = [];
    for (let i = 0; i < 40; i++) many = lighting(many, 'p' + i.toString(36), now + i);
    assert.equal(many.length, FIRE.most);
    assert.equal(many[0][0], 'p' + (39).toString(36));
});

test('fires: lit with a fire steel or a torch, and a piece of wood to burn — the cheapest one carries', () => {
    const s = blank();
    assert.match(whyNotLight(s, 0, now), /nothing to light it with/);
    hand(s, 'torch', 1);
    assert.match(whyNotLight(s, 0, now), /wood/);
    hand(s, 'oak', 2); hand(s, 'wood', 1);
    assert.equal(whyNotLight(s, 0, now), null);
    assert.equal(fuelOf(s), 'wood');
    assert.match(whyNotLight(s, now + 1000, now), /burning already/);
    assert.equal(burnsFor(now + 2 * 3600000, now), 'burns for another 2 hours');
    assert.equal(burnsFor(now + 20 * 60000, now), 'burns for another 20 minutes');
});

test('fires: a camp by one is a rest for a share of one’s own bed', () => {
    const s = blank(), hours = 5, at = now + hours * 3600000;
    const bed = rise(rest(s, true, now), at).gained, camp = rise(rest(s, FIRE.camp, now), at).gained, other = rise(rest(s, false, now), at).gained;
    assert.equal(bed, hours * REST.per);
    assert.equal(camp, Math.floor(hours * REST.per * FIRE.camp));
    assert.equal(other, Math.floor(hours * REST.per * REST.other));
    assert.ok(bed > camp && camp > other);
});
