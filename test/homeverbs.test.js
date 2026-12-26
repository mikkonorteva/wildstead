// The home island by verbs (src/isle/answers.js): what can be done with a thing is under the verb one would look for it
// under, and of everything there is something to be said.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_WORDS, LOOKED_AT, REFUSED, asMine, giftLine, lookLine, mixLine, refusal, shortName, verbOf } from '../src/isle/answers.js';
import { GENTLE } from '../src/isle/isle.js';
import { inTurns } from '../src/said.js';

const T = {
    folk: { kind: 'folk', name: 'Hollis, the neighbour', npc: { id: 'hollis', name: 'Hollis' } }, stranger: { kind: 'folk', name: 'Ada, a visitor', npc: { id: 'ada', name: 'Ada' } },
    tree: { kind: 'tree', name: 'A birch', tr: { t: { kind: 'birch' } } }, ball: { kind: 'body', name: 'A ball', body: { kind: 'ball' } }, dog: { kind: 'critter', name: 'A dog', critter: { kind: 'dog' } },
    hare: { kind: 'animal', name: 'A hare', beast: { kind: 'hare' } }, bench: { kind: 'bench', name: 'A bench' }, board: { kind: 'board', name: 'The ferry’s board' }, boat: { kind: 'puzzle', key: 'shore.boat', name: 'A rowing boat' },
    door: { kind: 'door', name: 'Juno’s door', whose: 'Juno' }, pond: { kind: 'spot', name: 'The pond' }, cabinet: { kind: 'furniture', piece: 'cabinet', name: 'Cabinet · locked' }, odd: { kind: 'something new', name: 'A thing' },
};
test('what can be done with a thing is under the verb for it', () => {
    for (const [t, label, verb] of [
        ['folk', 'Talk', 'Talk to'], ['folk', 'Give back the sock', 'Give'], ['dog', 'Hold out something to eat', 'Give'], ['door', 'Go in', 'Open'], ['door', 'Go out', 'Open'], ['ball', 'Pick up', 'Take'], ['ball', 'Kick it', 'Use'],
        ['bench', 'Sit', 'Use'], ['bench', 'Look', 'Look at'], ['board', 'Read it', 'Look at'], ['tree', 'Fell it · Felling axe', 'Use'], ['cabinet', 'Pick the lock', 'Open'], ['cabinet', 'Force it with the crowbar', 'Open'],
        ['boat', 'Look at the sea chart', 'Use'], ['odd', 'Take back', 'Take'], ['odd', 'Turn it', 'Use'],
    ]) assert.equal(verbOf(T[t], label), verb, `${t}: ${label}`);
});
test('names stand in the sentence as they are said', () => {
    for (const [t, name] of [['folk', 'Hollis'], ['tree', 'birch'], ['pond', 'the pond'], ['door', 'Juno’s door'], ['board', 'the ferry’s board']]) assert.equal(shortName(T[t]), name);
});
test('whatever one asks of whatever there is, there is an answer', () => {
    for (const t of Object.values(T)) for (const verb of ['Give', 'Open', 'Take', 'Look at', 'Talk to', 'Use']) for (let i = 0; i < 5; i++) assert.ok(refusal(verb, t).length > 3);
    for (const k of GENTLE) assert.ok(lookLine({ kind: 'animal', name: 'x', beast: { kind: k } }), k);
    for (const id of ['wren', 'hollis', 'juno', 'tamsin', 'ada']) { assert.ok(giftLine(id)); if (id !== 'ada') assert.ok(lookLine({ kind: 'folk', name: id, npc: { id, name: id } }), id); }
    assert.equal(lookLine(T.odd), null); assert.ok(mixLine()); assert.ok(LOOKED_AT.length > 20 && REFUSED.length === 6);
});
test('asked again, one says something else', () => { const a = lookLine(T.bench), b = lookLine(T.bench); assert.notEqual(a, b); });
test('they are one’s own words, said in a breath or two, and the same thing is not said twice', () => {
    for (const w of ALL_WORDS) { assert.ok(asMine(w.replace(/“[^”]*”/g, '')), w); assert.ok(inTurns(w).length <= 2, w); }
    assert.equal(new Set(ALL_WORDS).size, ALL_WORDS.length);
    assert.ok(!asMine('It watches you.') && asMine('A young tree.'));
});
