import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TROPHIES, TROPHY_BY_MARK, TROPHY_BY_KIND, earned, whyNotDisplay, displayedIn, postFor, stationFor, petPick } from '../src/isle/trophies.js';
import { kit } from '../src/models/kit.js';

globalThis.location = { search: '?isle' };
const { LANDS } = await import('../src/isle/isle.js');
const { HOME_PIECES, planOf } = await import('../src/home.js');
const { HOME_MODELS } = await import('../src/models/home.js');
const { lookAtFurniture } = await import('../src/looks.js');
const { soundRooms, keptOf, piecesOf, refit } = await import('../src/furnish.js');
const { soundSheet, blank, THINGS } = await import('../src/sheet.js');

test('each outer island awards one different trophy on its final mark alone', () => {
    const outer = LANDS.filter(l => l.id !== 'home');
    assert.equal(TROPHIES.length, outer.length);
    assert.equal(TROPHY_BY_KIND.size, outer.length);
    assert.equal(TROPHY_BY_MARK.size, outer.length);
    for (const l of outer) {
        const t = TROPHY_BY_MARK.get(l.mark);
        assert.equal(t.id, l.id);
        assert.equal(t.island, l.name);
        assert.equal(t.fight, l.kind === 'fight');
        assert.equal(THINGS['f.' + t.kind], undefined);
        assert.ok(lookAtFurniture(t.kind).includes(t.note));
    }
    const s = blank();
    s.marks = { 'code.plot.1': true, 'code.numbers.0': true, 'gift.farm': true, 'fight.farm': false };
    assert.deepEqual(earned(s.marks), []);
    for (const l of outer) s.marks[l.mark] = true;
    const old = soundSheet(JSON.parse(JSON.stringify(s)));
    assert.deepEqual(earned(old.marks), TROPHIES);
    assert.deepEqual(old.bag, []);
});

test('one display per player across both homes, return on refit, no changes to other pieces', () => {
    const t = TROPHY_BY_MARK.get('cur.years'), marks = { [t.mark]: true };
    const plan = planOf({ outline: [[0, 0], [8, 0], [8, 6], [0, 6]], ground: 3, seed: 7,
        doors: [{ p: [0, 0], dir: [1, 0], out: [0, -1], u0: 3.55, u1: 4.45, top: 2 }] });
    const good = [t.kind, 1, 1, 1.57, 0], gone = [t.kind, -1, 1, 1.57, 2];
    assert.ok(whyNotDisplay(t, {}, {}));
    for (const key of ['house', 'homestead']) {
        const rooms = soundRooms({ [key]: [good] });
        assert.equal(displayedIn(rooms, t.kind), key);
        assert.ok(whyNotDisplay(t, marks, rooms));
        assert.deepEqual(keptOf(piecesOf(rooms[key])), [good]);
        assert.deepEqual(refit(plan, rooms[key]), { kept: [good], out: [] });
        const chair = ['tansu', 1, 1, 0, 3];
        const fit = refit(plan, [chair, gone]);
        assert.deepEqual(fit, { kept: [chair], out: [t.kind] });
        assert.equal(whyNotDisplay(t, marks, { [key]: fit.kept }), null);
    }
});

test('all exhibits fit the occupied floor and height at every setting', () => {
    for (const { kind } of TROPHIES) {
        const { w, d, h } = HOME_PIECES[kind];
        for (const setting of [0, 1, 2]) {
            const k = kit();
            HOME_MODELS[kind](k, setting);
            const { position, color, index } = k.meshes.solid;
            assert.ok(position.length > 0 && position.length === 3 * color.length);
            assert.ok(index.every(n => n >= 0 && n < color.length));
            assert.ok(position.every((n, i) => i % 3 === 1 ? n >= 0 && n <= h : Math.abs(n) <= (i % 3 ? d : w) / 2), kind);
        }
    }
});

test('a paw print can only point to an unfinished island', () => {
    const marks = Object.fromEntries(TROPHIES.slice(1).map(t => [t.mark, true]));
    assert.equal(petPick(marks, 135), TROPHIES[0]);
    marks[TROPHIES[0].mark] = true;
    assert.equal(petPick(marks, 135), null);
});

test('island post and radio follow progress even without a house', () => {
    assert.equal(postFor(0).length, 0);
    assert.equal(postFor(TROPHIES.length).length, 5);
    assert.equal(stationFor(1, 2), stationFor(1, 0));
    assert.notEqual(stationFor(4, 1), stationFor(4, 0));
    assert.ok(stationFor(TROPHIES.length, 4).includes('new arrival'));
});
