// The two puzzles solved by a program (isle/programs.js): each can be solved, by one short program — and not by what is there to begin with.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GARDENS, SENT, N, tended, heard } from '../src/isle/programs.js';

const GARDEN = [
    'while (!wall()) { forward(); if (dry()) water(); }',
    'let turn = right, other = left;\nwhile (true) {\n if (dry()) water();\n if (!wall()) { forward(); continue; }\n turn(); if (wall()) break;\n forward(); turn(); [turn, other] = [other, turn];\n}',
    'while (!dry()) { right(); while (wall()) left(); forward(); }\nwater()',
];
test('the Gardener: every garden can be done by a short program — and not by what is there to begin with; one good program does for all of a kind', () => {
    GARDENS.forEach((m, i) => {
        assert.equal(m.rows.length, N); for (const r of m.rows) assert.equal(r.length, N);
        assert.equal(tended(GARDEN[m.kind], m), null, 'garden ' + (i + 1));
        if (m.start) assert.ok(tended(m.start, m), 'garden ' + (i + 1) + ' is not done for one');
        if (m.kind) assert.ok(tended(GARDEN[m.kind - 1], m));
    });
    assert.ok(GARDENS[0].start && new Set(GARDENS.map(m => m.rows.join())).size === GARDENS.length);
    assert.equal(tended('forward(); water(); forward(); forward(); water(); forward(); water();', GARDENS[0]), null, 'step by step will do');
    assert.match(tended('forward();\n\nwater(); water()', GARDENS[0]).message, /no dry flower/); assert.equal(tended('forward();\n\nwater(); water()', GARDENS[0]).line, 3);
    assert.match(tended('left(); forward()', GARDENS[0]).message, /hedge/); assert.match(tended('while (true) left()', GARDENS[0]).message, /battery/);
});
const READ = [
    'function read(m) { return m.split("").reverse().join(""); }',
    'function read(m) { const [by, ...rest] = m; return rest.map(n => n - by === 0 ? " " : String.fromCharCode(64 + n - by)).join(""); }',
    'const read = ([a, b, c]) => { let out = ""; for (let i = 0; i < a.length; i++) out += a[i] === b[i] || a[i] === c[i] ? a[i] : b[i]; return out; }',
];
test('the Numbers: every band can be read, and no message of the third by taking one of the three', () => {
    SENT.forEach((s, i) => { const r = heard(READ[i], i); assert.ok(r.ok, JSON.stringify(r)); assert.ok(!heard(s.start, i).ok); });
    for (const [three, meant] of SENT[2].messages) { assert.equal(three.length, 3); for (const t of three) { assert.equal(t.length, meant.length); assert.notEqual(t, meant); } }
    assert.match(heard('let a = 1', 0).fault.message, /called read/); assert.match(heard('function read(m) { }', 0).fault.message, /did not return/);
});
