import test from 'node:test';
import assert from 'node:assert/strict';
import { PIECES, DONE, notesOf, fitting, nextPiece, midi } from '../src/guitar.js';

test('the guitar\'s pieces: every bar as long as the others, every note one the guitar has, none too long', () => {
    for (const [id, p] of Object.entries(PIECES)) {
        assert.equal(new Set(p.bars.map(b => b.split(' ').length)).size, 1, id);
        const notes = notesOf(p, () => 0.5);
        for (const [i, x] of notes.entries()) {
            assert.ok(i === 0 || x.t >= notes[i - 1].t, id + ': in time');
            if (!x.thump) assert.ok(x.n >= 38 && x.n <= 79 && x.loud > 0.2 && x.loud < 0.6, id + ': ' + x.n);
            if (x.slide) assert.ok(Math.abs(x.slide - x.n) <= 3, id + ': a slide of a finger, not of an arm');
        }
        assert.ok(notes[notes.length - 1].t > 15 && notes[notes.length - 1].t < 60, id);
    }
    assert.equal(midi('A4'), 69);
    assert.throws(() => midi('H4'));
});
test('each place has something to play, a fight only its own, and nothing is played twice running where there is a choice', () => {
    const yes = [false, true];
    for (const away of yes) for (const night of yes) for (const house of yes) for (const pier of yes) for (const odd of yes) {
        const w = { away, night, house, pier, odd }, ids = fitting(w);
        assert.ok(ids.length >= 2 && ids.every(id => PIECES[id]) && !ids.includes('run'), JSON.stringify(w));
        for (const last of ids) for (const r of [0, 0.5, 0.99]) assert.notEqual(nextPiece(w, last, false, () => r), last);
        assert.equal(nextPiece(w, null, true), ids[0]);
        assert.deepEqual(fitting({ ...w, fight: true }), ['run']);
    }
    assert.equal(nextPiece({ fight: true }, 'run'), 'run');
    assert.ok(!fitting({}).includes('gulls') && fitting({ odd: true }).includes('gulls'), 'nothing is wrong the first day');
});

test('the piece for an island done: in time, on the guitar, and over before one tires of it', () => {
    const n = notesOf(DONE, () => 0.5);
    assert.ok(n.length > 40 && n.at(-1).t < 14, String(n.at(-1).t));
    for (const x of n) assert.ok(x.n >= 40 && x.n <= 84, String(x.n));
});
