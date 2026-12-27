import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location ??= { search: '?isle' };
const { TUNES, eventsOf, lengthOf, midi, chordOf } = await import('../src/adventure/band.js');
const { ADVENTURES } = await import('../src/adventure/index.js');

test('every tune is written right: whole bars, notes that can be played, and that go with their chords', () => {
    for (const [id, T] of Object.entries(TUNES)) {
        for (const [p, bars] of Object.entries(T.parts)) {
            let on = 0, all = 0;
            for (const [name, bar] of bars) {
                const steps = bar.split(' '), { tones } = chordOf(name); assert.equal(steps.length % T.beats, 0, `${id} ${p}: ${bar}`); assert.notEqual(steps[0], '-', `${id} ${p}: ${bar}`);
                steps.forEach((x, i) => { if (x === '-' || x === '.') return; const n = midi(x); assert.ok(n >= 59 && n <= 84, `${id}: ${x}`); if (i % (steps.length / T.beats) === 0) { all++; if (tones.includes(n % 12)) on++; } });
            }
            assert.ok(!all || on / all > 0.78, `${id} ${p}: ${on} of ${all} on the beat are of the chord`);
        }
        for (const [part, lead] of T.form) { assert.ok(T.parts[part], part); assert.ok([null, 'marimba', 'pan', 'box', 'whistle', 'bells'].includes(lead), lead); }
        for (const night of [false, true]) { const e = eventsOf(T, { night }), long = lengthOf(T); assert.ok(long > 50 && long < 150, `${id}: ${long.toFixed(0)} s`); assert.ok(e.every(x => x.t >= 0 && x.t < long && x.loud > 0 && (x.n === undefined || (x.n > 24 && x.n < 100))), id); assert.ok(e.length / long < 40, `${id}: ${(e.length / long).toFixed(0)} a second`); }
    }
});
test('every adventure island has a tune, and no two the same', () => {
    const all = ADVENTURES.map(A => A.tune); assert.ok(all.every(t => TUNES[t]), all.join()); assert.equal(new Set(all).size, all.length);
});
