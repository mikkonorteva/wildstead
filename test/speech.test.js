import test from 'node:test';
import assert from 'node:assert/strict';
import { planOf, shownAt, speechOf, voiceOf, RATE } from '../src/speech.js';

test('what is said comes letter by letter, with a breath at each mark — and a note for every syllable', () => {
    const text = 'Mind the lane after dark. Nobody lights it now.', plan = planOf(text);
    assert.equal(plan.at.length, text.length);
    for (let i = 1; i < text.length; i++) assert.ok(plan.at[i] > plan.at[i - 1], 'each letter after the one before');
    assert.equal(shownAt(plan, -1), 0);
    assert.equal(shownAt(plan, 0), 1, 'the first letter at once');
    assert.equal(shownAt(plan, plan.long), text.length);
    const dot = text.indexOf('.'), plain = plan.at[5] - plan.at[4];
    assert.ok(plan.at[dot + 1] - plan.at[dot] > plain + 0.2, 'a breath after a full stop');
    assert.ok(plan.long > text.length / RATE && plan.long < text.length / RATE + 1, 'about as long as its letters');
    // (a syllable that comes too soon after the one before it has no note of its own: a few soft ones, not a rattle)
    assert.equal(plan.notes.length, 9);
    for (const [k, n] of plan.notes.entries()) {
        assert.ok(k === 0 || n.t - plan.notes[k - 1].t >= 0.1 - 1e-9, 'never two at once');
        assert.equal(n.t, plan.at[n.i], 'a note where its letter is');
        assert.ok(Number.isFinite(n.up) && Math.abs(n.up) <= 6);
    }
    assert.deepEqual(planOf(text), plan, 'the same words, the same tune');
});

test('a long line is heard only as it begins: the voice fades within a second and a half, the letters go on', () => {
    const long = planOf('A new face! I am Wren. I carry things from door to door: buns, oil, a rod if you fish. Take any house that is standing empty.');
    assert.ok(long.long > 4);
    assert.equal(long.notes[0].loud, 1);
    for (const [k, n] of long.notes.entries()) { assert.ok(n.loud >= 0 && n.loud <= (long.notes[k - 1]?.loud ?? 1)); if (n.t > 1.4) assert.equal(n.loud, 0); }
    assert.ok(long.notes.at(-1).t > 3, 'the mouth goes on');
    assert.ok(planOf('Did you sell the firewood?').notes.every(n => n.loud === 1), 'a short one to its end');
});

test('a sentence ends as it is meant: a question up, a shout up and hard, the rest down', () => {
    const last = (text) => planOf(text).notes.at(-1);
    assert.ok(last('Did you sell the firewood?').up > 3);
    assert.ok(last('Do not throw anything away. Ever!').up > 1 && last('Do not throw anything away. Ever!').stress);
    assert.ok(last('Burnt it.').up < -1);
    const two = planOf('Is it you? It is.'), q = two.notes.filter(n => n.i < two.text.indexOf('?'));
    assert.ok(q.at(-1).up > 3 && two.notes.at(-1).up < -1, 'each sentence its own end');
    assert.equal(planOf('Mm. Shh! 41 lamps.').notes.map(n => 'Mm. Shh! 41 lamps.'[n.i]).join(''), 'MS4a', 'a word with no vowel is hummed, a figure is said');
    assert.ok(planOf('NEVER again').notes[0].stress && planOf('NEVER again').notes[1].stress, 'a shout is hard all through');
    assert.equal(planOf('').notes.length, 0);
    assert.equal(planOf('…').notes.length, 0);
});

test('a voice is somebody’s own: the same every time, in one of two registers — or as it is said to be', () => {
    assert.deepEqual(voiceOf('wren'), voiceOf('wren'));
    for (const key of ['wren', 'hollis', 'juno', 'tamsin', '3.1.2.4', 'x']) {
        const low = voiceOf(key), high = voiceOf(key, { light: true });
        assert.ok(low.hz >= 108 && low.hz <= 168 && high.hz >= 215 && high.hz <= 305);
        assert.ok(low.rate >= RATE * 0.9 - 1 && low.rate <= RATE * 1.1 + 1);
    }
    assert.deepEqual(voiceOf('hollis', { hz: 118, rate: 25 }).hz, 118);
    assert.equal(voiceOf('hollis', { hz: 118, rate: 25 }).rate, 25);
});

test('a speech goes by the clock, and can be skipped to its end', () => {
    let now = 1000;
    const s = speechOf('Forty-one again.', { voice: voiceOf('hollis', { rate: 20 }), now: () => now });
    assert.equal(s.shown(), 1);
    now += 250;
    assert.equal(s.shown(), 6, 'five letters more after a quarter of a second at twenty a second');
    assert.ok(!s.over());
    now += 60000;
    assert.ok(s.over() && s.shown() === 16 && s.time() === s.plan.long);
    const t = speechOf('Forty-one again.', { now: () => now });
    t.skip();
    assert.ok(t.over() && t.shown() === 16);
});
