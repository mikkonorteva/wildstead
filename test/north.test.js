// Act 2: when the letter comes, what it opens, and what Intake remembers.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location ??= { search: '?isle' };
const { TROPHIES, HOMEWARD, CALLED, NORTH, isCalled, known, petPick, postFor } = await import('../src/isle/trophies.js');
const { HOME_STORY, stateOf, marksOf } = await import('../src/isle/homestory.js');
const { LANDS } = await import('../src/isle/isle.js');
const { soundSheet, blank } = await import('../src/sheet.js');
const { story } = await import('../src/adventure/engine.js');
const A = (await import('../src/adventure/intake.js')).default;

const G = story(A), marksFor = (n) => Object.fromEntries(HOMEWARD.slice(0, n).map(t => [t.mark, true]));
test('three quarters of the home waters, and there is a letter: once, and then the north is on the chart', () => {
    assert.equal(CALLED, Math.ceil(HOMEWARD.length * 0.75)); assert.ok(!isCalled(marksFor(CALLED - 1)) && isCalled(marksFor(CALLED)));
    const look = (m) => [HOME_STORY.people.post.seen(stateOf(Object.keys(m)))].flat(), few = marksFor(CALLED - 1), done = marksFor(CALLED), words = (l) => l.filter(x => typeof x === 'string').join(' ');
    assert.doesNotMatch(words(look(few)), /north/); assert.match(words(look(done)), /The boat goes north/);
    const left = look(done).flatMap(x => (typeof x === 'string' ? [] : marksOf(x))); assert.deepEqual(left, [NORTH]); assert.doesNotMatch(words(look({ ...done, [NORTH]: true })), /The boat goes north/);
    assert.equal(soundSheet({ ...blank(), marks: { [NORTH]: true } }).marks[NORTH], true);
});
test('nobody hears of the north before the letter, and it takes nothing away from who has done all the rest', () => {
    const all = marksFor(HOMEWARD.length), far = TROPHIES.filter(t => t.north); assert.ok(far.length >= 1);
    assert.deepEqual(far.map(t => t.mark).sort(), LANDS.filter(l => l.north).map(l => l.mark).sort());
    assert.equal(known(all).length, HOMEWARD.length); assert.equal(petPick(all, 3), null); assert.equal(postFor(HOMEWARD.length).length, 5);
    assert.equal(known({ ...all, [NORTH]: true }).length, TROPHIES.length); assert.ok(petPick({ ...all, [NORTH]: true }, 3).north);
    TROPHIES.forEach((t, i) => assert.equal(t.number, i + 1)); assert.ok(TROPHIES.findIndex(t => t.north) >= HOMEWARD.length, 'the numbers of the others stay');
});
// one ribbon each, by what one answers: what follows is told by the card, and it is remembered
const say = (s, who, id) => { assert.ok(G.lines(s, who).some(l => l[0] === id), `${who} > ${id}`); return G.run(s, G.ask(s, who, id).script); }, give = (s, c, who) => G.run(s, G.act(s, 'Give', c, who).script);
const upTo = () => { let s = G.fresh(); for (const w of ['Give letter dot', 'merriman', 'Use pot', 'Use ladle locker', 'Give oldcoat dot']) { const [v, a, b] = w.split(' '); s = b || v === 'Use' ? G.run(s, G.act(s, v, a, b ?? null).script) : G.run(s, G.hello(s, w)); } for (const [who, c] of [['posy', 'blue'], ['bram', 'green']]) { s = give(s, c, who); assert.equal(give(s, 'grey', who)[who], 'grey', 'heard or not'); s = say(s, who, 'ask'); s = give(s, c, who); assert.equal(s[who], c); } return say(s, 'wilf', 'ask'); };
test('Intake: a kind lie is blue, a true no is grey, another question is green — and another ribbon is given all the same, and written down', () => {
    const base = upTo(), ways = { yes: 'blue', no: 'grey', other: 'green' }, ends = new Set();
    for (const [id, c] of Object.entries(ways)) {
        let s = say(base, 'wilf', id); for (const x of ['blue', 'green', 'grey']) if (x !== c) { assert.equal(give(s, x, 'wilf').wilf, x, `${id}: ${x}`); assert.match(G.act(s, 'Give', x, 'wilf').script.map(q => q.say ?? '').join(' '), /little book/); }
        s = give(s, c, 'wilf'); assert.equal(s.wilf, c);
        const night = G.act(s, 'Use', 'bunk').script, seen = []; let q = s; for (const x of night) { q = G.apply(q, x); if (q._cart === 'wait') seen.push(G.person('wilf', q).at !== null, A.extras.filter(e => e.seed >= 140 && e.at(q)).length); } s = q;
        assert.deepEqual(seen.slice(0, 2), c === 'grey' ? [true, 2] : [false, 3], 'three are taken over, whoever they are'); assert.ok(s.day2 && !s.night && !s._cart);
        s = say(s, 'etta', 'ask');
        const answers = G.lines(s, 'etta').map(l => l[0]).filter(k => ['yes', 'no', 'back', 'on', 'look', 'other'].includes(k)); assert.ok(answers.length === 4 || c === 'green' && answers.length === 3, answers.join());
        for (const k of answers) { let e = say(s, 'etta', k); assert.ok(e.eq); e = give(e, e.eq, 'etta'); e = say(e, 'merriman', 'done'); assert.ok(G.solved(e)); const l = A.leaves(e, () => false); assert.deepEqual(l, ['intake.posy.blue', 'intake.bram.green', `intake.wilf.${c}`, `intake.etta.${e.etta}`]); assert.ok(l.every(m => /^[a-z0-9.]{1,40}$/.test(m))); assert.deepEqual(A.leaves(e, (m) => m === 'intake.wilf.grey'), []); ends.add(A.end(e)); assert.doesNotMatch(A.end(e), /undefined/); }
    }
    assert.ok(ends.size >= 6);
});

// The Fair: whoever has the least to ask is taken, and it need not be a person
const F = (await import('../src/adventure/fair.js')).default, H = story(F);
const hear = (s, who, ...ids) => { s = H.run(s, H.hello(s, who)); for (const id of ids) { assert.ok(H.lines(s, who).some(l => l[0] === id), `${who} > ${id}`); s = H.run(s, H.ask(s, who, id).script); } return s; }, use = (s, ...a) => H.run(s, H.act(s, ...a).script);
test('The Fair: Marigold wins, or Jonty instead of her, or a marrow — and one is told beforehand which', () => {
    const base = hear(hear(H.fresh(), 'jonty'), 'tweddle', 'how'), label = (s) => H.lines(s, 'tweddle').find(l => l[0] === 'begin')[1];
    assert.ok(!H.lines(H.fresh(), 'tweddle').some(l => l[0] === 'begin'), 'not before one knows what it is about');
    const calm = hear(base, 'jonty', 'instead'), back = hear(calm, 'jonty', 'stay');
    let m = hear(hear(base, 'pym', 'what'), 'barnaby', 'enter'); m = use(m, 'Give', 'form', 'barnaby'); m = use(m, 'Give', 'signed', 'pym'); m = use(m, 'Take', 'scone'); m = hear(m, 'treacle', 'dry', 'tea'); m = use(m, 'Use', 'butter', 'cart'); m = use(m, 'Use', 'marrow'); assert.ok(m.moved);
    m = use(m, 'Give', 'tea', 'cuthbert'); m = use(m, 'Use', 'ticket', 'drum'); assert.match(label(m), /Marigold/, 'she is not decent yet'); m = use(m, 'Use', 'bonnet', 'marrowup');
    const best = hear(m, 'jonty', 'instead');   // (and with her in it, it is no use his being quiet)
    for (const [s, who, name, last, line] of [[base, 'marigold', /Marigold/, 'jonty', 'after'], [back, 'marigold', /Marigold/, 'jonty', 'after'], [calm, 'jonty', /Jonty/, 'marigold', 'left'], [m, 'marrow', /four/, 'marigold', 'after'], [best, 'marrow', /four/, 'marigold', 'after']]) {
        assert.match(label(s), name); let e = hear(s, 'tweddle', 'begin'); assert.equal(e.blue, who); assert.ok(e.gone && !H.solved(e));
        if (who !== 'marrow') assert.equal(H.person(who, e).at, null, 'gone is gone'); assert.ok(!H.lines(e, 'tweddle').some(l => l[0] === 'begin'));
        assert.deepEqual(F.leaves(e, () => false), [`fair.blue.${who}`]); assert.deepEqual(F.leaves(e, (q) => q === 'fair.blue.jonty'), []); assert.doesNotMatch(F.end(e), /undefined/);
        e = hear(e, last, line); assert.ok(H.solved(e));
    }
});
test('The Fair: those from Intake are there as one left them', () => {
    const there = (from) => H.there({ ...H.fresh(), ...from }, 'ground').filter(i => ['pair', 'hat', 'brolly'].includes(i));
    assert.deepEqual(there({}), []); assert.deepEqual(there({ wg: true, eg: true }), ['pair']); assert.deepEqual(there({ wb: true, eg: true }), ['hat']); assert.deepEqual(there({ wy: true, eb: true }), ['hat', 'brolly']);
});

test('the coat of the north is worn from when it is given, over one\'s own clothes, and is a look that can be sent', async () => {
    const { WORK, fixLook, keyLook, lookKey, paletteOf, randomLook } = await import('../src/core/look.js'), I = (await import('../src/adventure/intake.js')).default, J = story(I);
    assert.equal(I.wears(J.fresh()), null); const s = J.run(J.fresh(), J.act(J.fresh(), 'Give', 'letter', 'dot').script); assert.deepEqual(I.wears(s), WORK);
    assert.equal(F.wears(H.fresh()), null); assert.deepEqual(F.wears({ ...H.fresh(), hand: true }), WORK);
    const own = randomLook(() => 0.4), on = fixLook({ ...own, ...WORK }); assert.deepEqual(keyLook(lookKey(on)), on); assert.equal(on.hair, own.hair); assert.match(paletteOf(on).top, /^#[0-9a-f]{6}$/);
});

test('Intake: one stirs with the ladle or in the pot, and the locker takes the ladle whichever verb it comes by', async () => {
    const J = story((await import('../src/adventure/intake.js')).default), to = (s, ...a) => J.run(s, J.act(s, ...a).script);
    for (const a of ['pot', 'ladle']) { const s = to(J.fresh(), 'Use', a); assert.deepEqual(s.has.includes('ladle'), true, a); assert.ok(J.twoFor('Use', 'ladle', s)); assert.equal(J.sentence('Use', 'ladle', null, s), 'Use the ladle with');
        for (const how of [['Use', 'ladle', 'locker'], ['Give', 'ladle', 'locker'], ['Use', 'locker', 'ladle']]) assert.ok(to(s, ...how).opened, how.join(' ')); }
    const l = J.fresh(); assert.ok(to(l, 'Use', 'letter', 'dot').hired, 'used with somebody is given to them');
});

test('Intake: whoever has a grey one is in the boat that night, all three of them if it comes to that', () => {
    let s = upTo(); for (const q of ['posy', 'bram', 'wilf']) s = give(s, 'grey', q); assert.ok(s.posy === 'grey' && s.bram === 'grey' && s.wilf === 'grey');
    let q = s; const at = new Set(); for (const x of G.act(s, 'Use', 'bunk').script) { q = G.apply(q, x); if (q._cart === 'wait') { for (const id of ['posy', 'bram', 'wilf']) at.add(G.person(id, q).at.join()); assert.equal(A.extras.filter(e => e.seed >= 140 && e.at(q)).length, 0); } }
    assert.equal(at.size, 3); assert.ok(q.day2); assert.deepEqual(A.leaves(q, () => false), ['intake.posy.grey', 'intake.bram.grey', 'intake.wilf.grey']);
});
