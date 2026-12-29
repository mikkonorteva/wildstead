// The company's notes (isle/memos.js): every puzzle has one, and nothing else has.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location ??= { search: '?isle' };
const { MEMOS, memoOf, memoFor, fileOf } = await import('../src/isle/memos.js'), { TROPHIES } = await import('../src/isle/trophies.js');

test('every puzzle island has a note of its own, and the fights and the stories have none', () => {
    const puzzles = TROPHIES.filter(t => /^(cur|pat|code|trial|two)\./.test(t.mark)).map(t => t.mark);
    assert.deepEqual([...MEMOS].sort(), [...puzzles].sort());
    assert.equal(new Set(MEMOS.map(memoOf)).size, MEMOS.length);
    for (const m of MEMOS) assert.ok(memoOf(m).length < 170, m);   // (a slip of paper)
    assert.equal(memoFor('fight.farm', {}), null); assert.equal(memoFor('story.intake', {}), null); assert.equal(memoOf('constructor'), null);
});
test('the first says that one has been noticed, whichever puzzle it is, and the last says the last', () => {
    const marks = {}; const more = [];
    for (const m of [...MEMOS].reverse()) {
        const before = memoFor(m, marks); marks[m] = true;
        const got = memoFor(m, marks); assert.deepEqual(got, before);   // (the same, kept already or not yet)
        assert.equal(got.n, Object.keys(marks).length); if (got.more) more.push([got.n, got.more]);
    }
    assert.deepEqual(more[0], [1, 'The company has noticed you.']); assert.equal(more.at(-1)[0], MEMOS.length);
    assert.equal(memoFor('cur.pond', { 'fight.farm': true, 'story.lost': true }).n, 1);   // (only puzzles are counted)
});
test('a file has one number, and it stays the same', () => {
    assert.equal(fileOf('local-abc'), fileOf('local-abc')); assert.notEqual(fileOf('local-abc'), fileOf('local-abd'));
    for (const id of ['', null, 'x', 'a much longer name than that']) assert.match(fileOf(id), /^\d{4}$/);
});
