import { test } from 'node:test';
import assert from 'node:assert/strict';

const H = 3600000, D = 24 * H;
const S = { id: 'test', name: 'Test', start: 0, longest: 30 * D, grace: D, woke: (d) => !!d?.sheet?.marks?.woke, finale: (d) => !!d?.done };

test('a round: ordinary until something happens to someone — then for everyone; through, a day, and the next round', async () => {
    const { worldOf, noted } = await import('../src/season.js');
    assert.deepEqual([worldOf([], S, 5 * D).cycle, worldOf([], S, 5 * D).stage], [0, 'ordinary']);
    // Anna wakes it on day 3; Bea is through on day 10
    let anna = noted([], 'test', 0, 'woke', 3 * D), bea = noted([], 'test', 0, 'finale', 10 * D);
    const people = () => [['a', 'Anna', { seasons: anna }], ['b', 'Bea', { seasons: bea }]];
    assert.equal(worldOf(people(), S, 2 * D).stage, 'ordinary');
    let w = worldOf(people(), S, 4 * D);
    assert.deepEqual([w.stage, w.wokeBy], ['awake', 'Anna']);
    w = worldOf(people(), S, 10 * D + H);
    assert.deepEqual([w.stage, w.finaleBy, w.endsAt], ['ending', 'Bea', 11 * D], 'a day after someone is through, it ends');
    w = worldOf(people(), S, 12 * D);
    assert.deepEqual([w.cycle, w.stage, w.startedAt], [1, 'ordinary', 11 * D], 'the next round: ordinary again');
    // in it, Bea wakes it — and her round before is not lost for it
    bea = noted(bea, 'test', 1, 'woke', 13 * D);
    assert.equal(bea.length, 2);
    w = worldOf(people(), S, 14 * D);
    assert.deepEqual([w.cycle, w.stage, w.wokeBy], [1, 'awake', 'Bea']);
    // nobody through: a round lasts no longer than the season says
    w = worldOf(people(), S, 11 * D + 30 * D + 1);
    assert.deepEqual([w.cycle, w.stage], [2, 'ordinary']);
});

test('what someone kept of rounds: made sound; a moment noted once; from before rounds were kept, the first round', async () => {
    const { soundSeasons, noted, worldOf, happened } = await import('../src/season.js');
    assert.deepEqual(soundSeasons([{ id: 'x', cycle: 0, woke: 5 }, { id: 'x', cycle: -1 }, 'no', { id: 'x', cycle: 1.5 }, { id: 'y', cycle: 2, finale: 'z' }]), [{ id: 'x', cycle: 0, woke: 5 }, { id: 'y', cycle: 2 }]);
    let l = noted([], 'x', 0, 'woke', 5); l = noted(l, 'x', 0, 'woke', 9);
    assert.equal(l[0].woke, 5, 'the first time only');
    assert.equal(soundSeasons(Array.from({ length: 40 }, (_, i) => ({ id: 'x', cycle: i }))).length, 24);
    // one who had woken it before there were rounds: the first round is awake
    const w = worldOf([['a', 'Old', { sheet: { marks: { woke: true } } }]], S, 2 * D);
    assert.deepEqual([w.cycle, w.stage, w.wokeBy], [0, 'awake', 'Old']);
    assert.deepEqual(happened({ sheet: { marks: {} } }, { sheet: { marks: { woke: true } }, done: true }, S), ['woke', 'finale']);
});

test('the season the village is in: whole, and its own', async () => {
    const { SEASON } = await import('../src/seasons/index.js');
    const { THINGS } = await import('../src/things.js');
    assert.ok(SEASON.id && SEASON.name && Number.isFinite(SEASON.start) && SEASON.longest > SEASON.grace && typeof SEASON.woke === 'function' && typeof SEASON.finale === 'function');
    assert.ok(SEASON.keepsakes.every(id => THINGS[id]), 'its keepsakes are things');
    assert.equal(SEASON.woke({ sheet: { marks: { 'wren.told': true } } }), true);
    assert.equal(SEASON.finale({ deep: { opened: ['5:prize'] } }), true);
});
