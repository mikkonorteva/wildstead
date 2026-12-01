import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WAIT, NAMES, SEARCHED, LOOKED, holdsOf, lookAt, search, fresh, leftIn, spotKey, houseId, foundAs, lacking, armed } from '../src/rummage.js';
import { WEAPONS, weaponOf } from '../src/combat.js';
import { HOME_PIECES } from '../src/home.js';
import { THINGS, blank, countOf, coinsOf } from '../src/sheet.js';

const T0 = 1_800_000_000_000, KEY = JSON.stringify([[[0, 0], [8, 0], [8, 6], [0, 6]], [[1, 2]], 77]);
// A house as home.js would say it: its key, and what stands in it.
const house = (n = 0, kinds = ['rug', 'table', 'tansu', 'shelf', 'lamp', 'shoes', 'counter', 'cooler', 'futon', 'crates', 'racks']) => ({ key: KEY + n, pieces: kinds.map(kind => ({ kind })) });

test('every piece that is gone through or looked at is a piece a house has, with a name', () => {
    for (const kind of [...SEARCHED, ...LOOKED]) { assert.ok(HOME_PIECES[kind], `${kind} is no piece`); assert.ok(NAMES[kind], `${kind} has no name`); }
    assert.ok(SEARCHED.length >= 6 && LOOKED.length >= 2);
});

test('whatever a cupboard holds is a thing there is — and often enough there is something', () => {
    let some = 0, all = 0;
    const seen = new Set();
    for (let n = 0; n < 300; n++) {
        const plan = house(n), holds = holdsOf(plan, T0);
        assert.equal(holds.length, plan.pieces.length);
        holds.forEach((got, i) => {
            if (!SEARCHED.includes(plan.pieces[i].kind)) { assert.equal(got, null); return; }
            all++;
            assert.ok(got.says && got.says.length > 4);
            if (!got.thing) { assert.equal(got.n, 0); return; }
            some++; seen.add(got.thing);
            assert.ok(got.thing === 'coins' || THINGS[got.thing], `${plan.pieces[i].kind}: ${got.thing} is nothing`);
            assert.ok(got.n >= 1 && got.n <= 10, `${plan.pieces[i].kind}: ${got.n}`);
            assert.ok(foundAs(got.thing, got.n).length > 2);
        });
    }
    assert.ok(some / all > 0.5 && some / all < 0.7, `${some} of ${all}`);
    assert.ok(seen.has('coins') && seen.size > 12, 'many kinds of thing turn up');
    assert.ok(![...seen].some(t => THINGS[t]?.tags.includes('gun')), 'no guns in drawers (not decided)');
});

test('no house is ever bare: one cupboard holds something, however chance fell', () => {
    for (let n = 0; n < 400; n++) for (const kinds of [['tansu'], ['table', 'shoes'], ['shelf', 'cooler', 'futon']]) {
        const holds = holdsOf(house(n, kinds), T0 + (n % 7) * WAIT);
        assert.ok(holds.some(h => h?.thing), `house ${n} (${kinds}) is bare`);
    }
    assert.deepEqual(holdsOf(house(1, ['table', 'rug', 'lamp']), T0), [null, null, null], 'nothing to search: nothing made up');
});

test('the same for everyone, and different once the days have gone by', () => {
    const plan = house(3);
    assert.deepEqual(holdsOf(plan, T0), holdsOf(plan, T0 + 1000));
    const later = Array.from({ length: 12 }, (_, k) => JSON.stringify(holdsOf(plan, T0 + k * WAIT)));
    assert.ok(new Set(later).size > 8);
    assert.equal(lookAt(plan, 1), lookAt(plan, 1));
    assert.ok(lookAt(plan, 1).length > 10);
    assert.equal(lookAt(plan, 2), null, 'a chest of drawers is searched, not looked at');
    assert.equal(lookAt(plan, 99), null);
    assert.match(spotKey(plan.key, 3), /^in\.[a-z0-9]{1,8}\.3$/);
    assert.match(houseId(plan.key), /^[a-z0-9]+$/);
});

test('gone through once: what was there is carried off, and not there again until the days are up', () => {
    let found = null;
    for (let n = 0; n < 60 && !found; n++) { const plan = house(n), i = plan.pieces.findIndex(p => p.kind === 'crates'), got = holdsOf(plan, T0)[i]; if (got.thing && got.thing !== 'coins') found = { plan, i, got }; }
    assert.ok(found);
    const { plan, i, got } = found, me = blank(), all = leftIn(me, plan, T0);
    assert.equal(all, plan.pieces.filter(p => SEARCHED.includes(p.kind)).length);
    assert.ok(fresh(me, plan, i, T0));
    const first = search(me, plan, i, T0);
    assert.equal(countOf(first.sheet, got.thing), got.n);
    assert.match(first.says, /\.$/);
    assert.equal(countOf(me, got.thing), 0, 'the sheet given in is left as it was');
    assert.ok(!fresh(first.sheet, plan, i, T0));
    assert.equal(leftIn(first.sheet, plan, T0), all - 1);
    assert.equal(search(first.sheet, plan, i, T0).refused, 'done');
    assert.equal(search(me, plan, 0, T0), null, 'a rug is not searched');
    const again = search(first.sheet, plan, i, T0 + WAIT);
    assert.ok(!again.refused);
    assert.equal(Object.keys(again.sheet.done).filter(k => k.startsWith('in.')).length, 1, 'old stretches are forgotten');
    for (const k of Object.keys(again.sheet.done)) assert.match(k, /^[a-z0-9.]{1,40}$/, 'a key the sheet keeps');
});

test('coins go to the purse, an empty drawer is still gone through', () => {
    let coin = null, bare = null;
    for (let n = 0; n < 300 && !(coin && bare); n++) {
        const plan = house(n), holds = holdsOf(plan, T0);
        holds.forEach((got, i) => { if (got?.thing === 'coins') coin ??= { plan, i, got }; if (got && !got.thing) bare ??= { plan, i }; });
    }
    const me = blank(), rich = search(me, coin.plan, coin.i, T0);
    assert.equal(coinsOf(rich.sheet), coinsOf(me) + coin.got.n);
    assert.match(rich.says, /coins?\.$/);
    const none = search(me, bare.plan, bare.i, T0);
    assert.equal(none.thing, null);
    assert.equal(search(none.sheet, bare.plan, bare.i, T0).refused, 'done');
});

test('for now, to try the fighting: one\'s own cupboard hands one every weapon, and what they shoot', () => {
    const me = blank(), kit = armed(me);
    assert.ok(kit.got.length > 15);
    for (const id of Object.keys(WEAPONS)) if (id !== 'fists') assert.equal(countOf(kit.sheet, id) > 0, true, id);
    for (const w of Object.values(WEAPONS)) if (w.ammo) assert.equal(countOf(kit.sheet, w.ammo), 40, w.ammo);
    assert.equal(weaponOf(kit.sheet), 'rifle');
    for (const id of ['spade', 'hoe', 'sickle', 'rod', 'snare', 'axe', 'pickaxe', 'skinner', 'oak', 'cutstone', 'tent', 'trap', 'firering']) assert.ok(countOf(kit.sheet, id) > 0, `${id}: everything to try things with`);
    assert.deepEqual(lacking(kit.sheet), []);
    assert.deepEqual(armed(kit.sheet).got, []);
    assert.equal(countOf(me, 'rifle'), 0, 'the sheet given in is left as it was');
});

test('the locked cabinet: a rusted gun and what it fires, once, to one with the tool and the luck', async () => {
    const { cabinetHolds, force, opened, FORCE } = await import('../src/rummage.js');
    const { GUNS } = await import('../src/things.js');
    const seen = new Set();
    for (let n = 0; n < 200; n++) { const h = cabinetHolds(house(n)); seen.add(h.gun); assert.ok(GUNS.includes(h.gun) && THINGS[h.thing] && THINGS[h.ammo] && h.n >= 4 && h.n <= 8); assert.deepEqual(h, cabinetHolds(house(n))); }
    assert.equal(seen.size, GUNS.length, 'every gun is somewhere');
    const plan = house(7), holds = cabinetHolds(plan), me = blank();
    assert.equal(force(me, plan, 'picks', T0).refused, 'tool');
    assert.equal(force(me, plan, 'spoon', T0), null);
    const mine = JSON.parse(JSON.stringify(me)); mine.bag.push('picks', 'crowbar');
    const failed = force(mine, plan, 'picks', T0, 2);
    assert.equal(failed.won, false);
    assert.equal(countOf(failed.sheet, holds.thing), 0);
    assert.equal(force(failed.sheet, plan, 'crowbar', T0 + 3600000).refused, 'wait');
    const done = force(failed.sheet, plan, 'crowbar', T0 + 21 * 3600000, 19);
    assert.equal(done.won, true);
    assert.equal(done.skill, FORCE.crowbar.skill);
    assert.equal(countOf(done.sheet, holds.thing), 1);
    assert.equal(countOf(done.sheet, holds.ammo), holds.n);
    assert.ok(opened(done.sheet, plan) && !opened(mine, plan));
    assert.equal(force(done.sheet, plan, 'picks', T0 + 99 * 3600000).refused, 'opened');
    for (const k of [...Object.keys(done.sheet.marks), ...Object.keys(failed.sheet.tried)]) assert.match(k, /^[a-z0-9.]{1,40}$/);
});

test('a rusted gun is mended with scrap and oil — and a throw that fails wastes scrap, not the gun', async () => {
    const { make, RECIPES, hand: give } = await import('../src/sheet.js');
    const { GUNS } = await import('../src/things.js');
    for (const id of GUNS) assert.ok(RECIPES.find(r => r.id === 'mend_' + id && r.makes === id), id);
    const me = blank(); give(me, 'rusted_pistol', 1); give(me, 'scrap', 3); give(me, 'oil', 1); give(me, 'cell', 1);
    const bad = make(me, 'mend_pistol', 2);
    assert.equal(countOf(bad.sheet, 'rusted_pistol'), 1);
    assert.equal(countOf(bad.sheet, 'pistol'), 0);
    assert.equal(countOf(bad.sheet, 'scrap'), 2);
    const good = make(bad.sheet, 'mend_pistol', 19);
    assert.equal(countOf(good.sheet, 'pistol'), 1);
    assert.equal(countOf(good.sheet, 'rusted_pistol'), 0);
    assert.equal(countOf(good.sheet, 'oil'), 0);
});
