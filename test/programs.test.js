// The two puzzles solved by a program (isle/programs.js): each can be solved, by one short program — and not by what is there to begin with.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GARDENS, SENT, N, morning, heard } from '../src/isle/programs.js';

const GARDEN = [
    'while (!wall()) { forward(); if (dry()) water(); }',
    'let turn = right, other = left;\nwhile (true) {\n if (dry()) water();\n if (!wall()) { forward(); continue; }\n turn(); if (wall()) break;\n forward(); turn(); [turn, other] = [other, turn];\n}',
    'while (!dry()) { right(); while (wall()) left(); forward(); }\nwater()',
];
test('the Gardener: every garden can be done by one program, all its mornings — and not by the one before it, nor by the one that is there', () => {
    GARDENS.forEach((g, i) => {
        for (const m of g.mornings) { assert.equal(m.rows.length, N); for (const r of m.rows) assert.equal(r.length, N); for (let k = 0; k < N; k++) for (const c of [m.rows[0][k], m.rows[N - 1][k], m.rows[k][0], m.rows[k][N - 1]]) if (i) assert.equal(c, '#'); assert.equal(morning(GARDEN[i], m), null, g.name); }
        for (const text of [g.start, ...GARDEN.slice(0, i)]) assert.ok(g.mornings.some(m => morning(text, m)), g.name);
        assert.equal(new Set(g.mornings.map(m => m.rows.join())).size, g.mornings.length);
    });
    assert.match(morning('forward();\n\nwater()', GARDENS[0].mornings[2]).message, /no dry flower/); assert.equal(morning('forward();\n\nwater()', GARDENS[0].mornings[2]).line, 3);
    assert.match(morning('left(); forward()', GARDENS[0].mornings[0]).message, /hedge/); assert.match(morning('while (true) left()', GARDENS[0].mornings[0]).message, /battery/);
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
