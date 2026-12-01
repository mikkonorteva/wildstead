import test from 'node:test';
import assert from 'node:assert/strict';
import { blank, soundSheet, coinsOf, countOf, THINGS, SKILLS, REST, rest, rise, resting, restPool, doubled, effectsOf } from '../src/sheet.js';
import { SIDES, sidesOf, sideNext, rewarded, givesText } from '../src/sides.js';

test('the errands about the place: each is sound, and what it gives is something there is', () => {
    const ids = new Set();
    for (const side of SIDES) {
        assert.ok(/^[a-z]{1,20}$/.test(side.id) && !ids.has(side.id)); ids.add(side.id);
        assert.ok(side.name && side.about && side.after && side.steps.length);
        for (const step of side.steps) assert.ok(step.do && step.where && step.note && typeof step.done(blank()) === 'boolean');
        for (const id of Object.keys(side.gives.things ?? {})) assert.ok(THINGS[id], id);
        assert.ok(givesText(side.gives).length);
    }
    assert.ok(SIDES.length >= 12);
});

test('nothing is done at first; a step counts once those before it do; a finished errand pays once', () => {
    const s = blank();
    assert.ok(sidesOf(s).every(j => !j.done && j.now === j.steps[0]));
    assert.equal(rewarded(s).got.length, 0);
    s.marks['did.sow'] = true;   // sown before tilled: counts for nothing yet
    assert.equal(sidesOf(s).find(j => j.side.id === 'bed').steps.filter(x => x.done).length, 0);
    s.marks['did.till'] = true;
    assert.equal(sidesOf(s).find(j => j.side.id === 'bed').steps.filter(x => x.done).length, 2);
    assert.equal(sideNext(s).side.id, 'bed');
    s.marks['did.reap'] = true;
    const paid = rewarded(s);
    assert.deepEqual(paid.got.map(g => g.side.id), ['bed']);
    assert.equal(coinsOf(paid.sheet), coinsOf(s) + 10);
    assert.equal(countOf(paid.sheet, 'beans'), 3);
    assert.equal(rewarded(paid.sheet).got.length, 0, 'not twice');
    const kept = soundSheet(JSON.parse(JSON.stringify(paid.sheet)));
    assert.ok(kept.marks['side.bed'] && kept.marks['did.reap']);
    assert.ok(sidesOf(kept).find(j => j.side.id === 'bed').paid);
});

test('rest: lain down, time puts learning by — one’s own bed more than another — and it is spent doubling what one learns', () => {
    const t0 = 1e12, hour = 3600000, s = blank();
    assert.equal(rise(s, t0), null);
    const lying = rest(s, true, t0);
    assert.ok(resting(lying) && lying.marks['did.rest'] && effectsOf(lying, t0 + 1000).some(e => e.id === 'slept'));
    assert.equal(rest(lying, true, t0 + hour).done['rest.at'], t0, 'lain down again: the same rest');
    const up = rise(lying, t0 + 3 * hour);
    assert.equal(up.pool, 3 * REST.per); assert.ok(!resting(up.sheet));
    assert.equal(rise(rest(s, false, t0), t0 + 4 * hour).pool, 4 * REST.per * REST.other);
    assert.equal(rise(rest(s, true, t0), t0 + 5000).pool, REST.least, 'a moment’s lie-down leaves a little');
    assert.equal(rise(rest(s, true, t0), t0 + 1000 * hour).pool, REST.most);
    assert.equal(rise(rest(up.sheet, true, t0), t0 + 5000).pool, up.pool, 'and no more by lying down again and again');
    // spent
    const before = soundSheet(JSON.parse(JSON.stringify(up.sheet))), after = JSON.parse(JSON.stringify(before));
    assert.equal(restPool(before), 12);
    after.xp.fishing = 2;
    const more = doubled(before, after);
    assert.equal(more.xp.fishing, 4); assert.equal(restPool(more), 10);
    const big = JSON.parse(JSON.stringify(more)); big.xp[SKILLS[0].id] = 30;
    const last = doubled(more, big);
    assert.equal(last.xp[SKILLS[0].id], 40); assert.equal(restPool(last), 0);
    assert.equal(doubled(last, { ...last, xp: { ...last.xp, fishing: 9 } }).xp.fishing, 9, 'nothing put by: nothing doubled');
    assert.equal(doubled(lying, up.sheet), up.sheet, 'getting up is not learning');
});
