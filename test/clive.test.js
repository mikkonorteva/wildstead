// Clive, an ordinary neighbour (src/isle/clive.js): it begins lightly, nobody is fetched without having been told, whoever
// answers nicely is left in peace — and nobody else on the island knows a thing.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { search: '?isle' };
const C = await import('../src/isle/clive.js');
const { hear, answer, folkOf, FOLK, tradeWith } = await import('../src/npcs.js');
const { blank, soundSheet } = await import('../src/sheet.js');
const { inTurns } = await import('../src/said.js');
const isle = await import('../src/isle/isle.js');
const { LOOKED_AT, giftLine, lookLine } = await import('../src/isle/answers.js');
const NOON = Date.UTC(2026, 11, 28, 10);
const live = () => { const marks = {}; return { marks, add: (l) => { for (const m of l) marks[m] = true; }, st: () => C.standing(marks), say(id) { const st = C.standing(marks), r = C.answered(C.visitOf(st), st, id); this.add(r.marks); return r; } }; };
const words = (r) => r.script.map(s => s[1]).join(' ');

test('the first visit counts for nothing, and says what the others answer', () => {
    for (const id of ['along', 'odd', 'why', null]) { const w = live(), v = C.visitOf(w.st()); assert.match(v.open.map(s => s[1]).join(' '), /“always”/); w.say(id); assert.equal(w.st().worry, 0, id); assert.equal(w.st().asked, 1); }
});
test('nobody is fetched without being told, in so many words, before the last time', () => {
    const w = live(); w.say('along'); const seen = []; while (w.st().worry < C.FETCHED) { seen.push(words(w.say(seen.length % 2 ? 'why' : 'odd'))); assert.ok(seen.length < 9); }
    assert.equal(seen.length, C.FETCHED); assert.match(seen[C.FETCHED - 2], /One more like that.*white boat/); assert.ok(!seen.slice(0, -2).some(t => /boat/.test(t)));
    assert.deepEqual(C.raised(w.st()), []); w.add([C.goneMark(w.st())]); assert.deepEqual([w.st().worry, w.st().round, w.st().been], [0, 1, true], 'back again, all is forgiven');
    w.say('odd'); assert.equal(w.st().worry, 1);
});
test('to say nothing costs nothing, and nice answers make him easy again', () => {
    const w = live(); w.say('along'); for (let i = 0; i < 3; i++) w.say('odd'); assert.equal(w.st().worry, 3); w.say(null); assert.equal(w.st().worry, 3);
    assert.deepEqual(C.eased(w.st(), 1), []); for (let i = 0; i < 3; i++) w.add(C.eased(w.st(), C.CALM)); assert.equal(w.st().worry, 0); assert.deepEqual(C.eased(w.st(), 9), []);
});
test('he asks another thing every time, and goes on asking', () => {
    const w = live(), had = new Set(); for (let i = 0; i < C.VISITS.length; i++) { had.add(C.visitOf(w.st()).id); w.say('along'); } assert.equal(had.size, C.VISITS.length); assert.deepEqual(C.visitMark(w.st()), []);
    assert.equal(new Set([0, 1, 2, 3].map(n => C.visitOf(w.st(), n).id)).size, 4);
});
test('the white boat takes one in the end, whatever one says; and one can go of one’s own accord', () => {
    const st = live().st(); assert.ok(C.boat(st, 'go').taken); assert.ok(!C.boat(st, 'where').taken); let no = 0; while (!C.boat(st, 'no', no).taken) { no++; assert.ok(no < 5); } assert.ok(no >= 2);
});
test('he is one of the village: a round, words, a look, and nothing to sell', () => {
    const him = folkOf('clive'); assert.ok(him && FOLK.length === 5 && FOLK.at(-1) === him); assert.equal(tradeWith(blank(), 'clive', NOON), null); assert.ok(LOOKED_AT.includes('clive') && giftLine('clive'));
    assert.ok(!isle.HOMES.some(h => h.id === 'clive'), 'nobody has ever seen his house');
    const s = blank(), of = (n = 'start') => hear(s, 'clive', n, NOON); assert.match(of().say, /ordinary neighbour/); s.folk.clive = { met: 1, liking: 0 }; const plain = of().say; assert.ok(!of().options.some(o => /write down/.test(o.label)));
    s.marks['whole.r0.u1'] = true; const o = of().options.find(x => /write down/.test(x.label)); assert.ok(o); const r = answer(answer(s, 'clive', 'start', o.index, NOON).sheet, 'clive', 'notes', 0, NOON); assert.deepEqual(C.askedOf(r.sheet.marks), ['clive']);
    s.marks['whole.r0.u2'] = true; assert.notEqual(of().say, plain);
});
test('the others know nothing: asked once each, only when one has begun to wonder, last of all', () => {
    for (const id of ['wren', 'hollis', 'juno', 'tamsin']) {
        const s = blank(), of = () => hear(s, id, 'start', NOON); s.folk[id] = { met: 1, liking: 0 }; const before = of();
        s.marks['whole.r0.u1'] = true; assert.equal(of().options.length, before.options.length + 1, id); const o = of().options.at(-1), r = answer(s, id, 'start', o.index, NOON); assert.equal(r.to, 'whole.why'); assert.ok(hear(r.sheet, id, 'whole.why', NOON).options.length);
        assert.deepEqual(C.askedOf(r.sheet.marks), [id]); assert.equal(hear(r.sheet, id, 'start', NOON).options.length, before.options.length);
        s.marks['whole.r0.u2'] = true; assert.match(of().say, /Clive/); const kept = soundSheet(JSON.parse(JSON.stringify(r.sheet))); assert.deepEqual(kept.marks, r.sheet.marks, 'every mark is one the sheet keeps');
    }
});
test('every word is words, each of them short enough, and there is no bell in any of them', () => {
    const st = live().st(), B = C.BOAT, scripts = [B.open(st), B.open({ ...st, been: true }), B.go, B.taken, B.fetched, B.back, C.boat(st, 'where').script, C.boat(st, 'no', 0).script, C.boat(st, 'no', 1).script];
    for (const w of [0, 1, 2, 3]) scripts.push(C.heard({ ...st, worry: w })); for (const v of C.VISITS) scripts.push(v.open, v.along[1], v.odd[1], v.why[1]);
    for (const s of scripts) for (const [who, t] of s) { assert.ok(who === 'me' || C.NAMES[who], who); assert.ok(typeof t === 'string' && t && !/undefined|null|\bbell\b|company/i.test(t), t); assert.ok(inTurns(t).every(p => p.length <= 170), t); }
    for (const k of Object.keys(C.WONDER)) assert.ok(LOOKED_AT.includes(k), k); C.setWonder(false); assert.equal(C.wonders('bench'), null); C.setWonder(true); assert.ok(C.wonders('clive').length && lookLine({ kind: 'folk', name: 'Clive', npc: { id: 'clive', name: 'Clive' } })); C.setWonder(false);
});
