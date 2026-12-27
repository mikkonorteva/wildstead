// The ways of the home island (src/isle/customs.js): one learns them lightly, nobody is fetched without having been told,
// and whoever acts along is left in peace.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { search: '?isle' };
const C = await import('../src/isle/customs.js');
const { hear, answer, folkOf } = await import('../src/npcs.js');
const { blank, soundSheet } = await import('../src/sheet.js');
const { inTurns } = await import('../src/said.js');
const isle = await import('../src/isle/isle.js');
const { LOOKED_AT } = await import('../src/isle/answers.js');
const BELL = { id: 'bell', n: 0, since: 0 }, NOON = Date.UTC(2026, 11, 28, 10);
const live = () => { const marks = {}; return { marks, add: (l) => { for (const m of l) marks[m] = true; }, st: () => C.standing(marks) }; };
const heard1 = () => { const w = live(); w.add(['whole.seen', 'whole.b1']); return w; };

test('the bell and the meetings come by the clock, one after another, and never two at once', () => {
    const met = new Set(); let on = 0;
    for (let t = NOON; t < NOON + 9 * C.EVERY; t += 1000) { const m = C.momentAt(t); if (!m) continue; on++; met.add(m.id); assert.ok(m.since >= 0 && m.since < C.EVERY); }
    assert.deepEqual([...met].sort(), ['bell', ...Object.keys(C.MEETINGS)].sort()); assert.ok(on * 1000 < 9 * C.EVERY * 0.3, 'most of the time nothing is on');
});
test('it begins lightly: the first bell asks nothing, and the first slip is only shown right', () => {
    assert.deepEqual(C.choices(BELL, live().st()), []);
    const w = heard1(); assert.deepEqual(C.choices(BELL, w.st()).map(c => c[0]), ['along', 'odd'], 'no “Why?” yet');
    const r = C.chosen(BELL, w.st(), 'odd', 'wren'); w.add(r.marks); assert.equal(w.st().worry, 1); assert.match(r.script.map(s => s[1]).join(' '), /turn to the sea.*Nobody minds/);
    assert.ok(C.choices(BELL, w.st()).some(c => c[0] === 'why')); assert.ok(!C.BOARD[1], 'the board says nothing of it');
});
test('nobody is fetched without being told: the board says so before the last time', () => {
    const w = heard1(); let n = 0; while (w.st().worry < C.FETCHED) { w.add(C.chosen(BELL, w.st(), n % 2 ? 'why' : 'odd', 'hollis').marks); n++; if (w.st().worry > 1) assert.ok(C.BOARD[w.st().worry]); }
    assert.equal(n, C.FETCHED); assert.match(C.BOARD[C.FETCHED - 1], /ONCE MORE/); assert.deepEqual(C.chosen(BELL, w.st(), 'odd', 'hollis').marks.filter(m => /\.u/.test(m)), []);
    w.add([C.goneMark(w.st())]); assert.deepEqual([w.st().worry, w.st().round, w.st().been], [0, 1, true], 'back again, all is forgiven');
    w.add(C.chosen(BELL, w.st(), 'odd', 'juno').marks); assert.equal(w.st().worry, 1);
});
test('what nobody sees nobody minds, and acting along makes them easy again', () => {
    const w = heard1(); w.add(C.chosen(BELL, w.st(), 'odd', null).marks); assert.equal(w.st().worry, 0);
    for (let i = 0; i < 3; i++) w.add(C.chosen(BELL, w.st(), 'odd', 'wren').marks); assert.equal(w.st().worry, 3);
    assert.deepEqual(C.eased(w.st(), 1), []); for (let i = 0; i < 3; i++) w.add(C.eased(w.st(), C.CALM)); assert.equal(w.st().worry, 0); assert.deepEqual(C.eased(w.st(), 9), []);
    assert.deepEqual(C.missed(w.st(), 1).marks, []); assert.equal(C.missed(w.st(), 2).marks.length, 1);
    for (const id of Object.keys(C.MEETINGS)) for (const [k] of C.choices({ id }, w.st())) { const r = C.chosen({ id }, w.st(), k, 'wren'); assert.equal(r.marks.some(m => /\.u/.test(m)), !k.startsWith('along'), id + ' ' + k); }
});
test('the white boat takes one in the end, whatever one says; and one can go of one’s own accord', () => {
    const st = heard1().st(); assert.ok(C.boat(st, 'go').taken); assert.ok(!C.boat(st, 'where').taken); let no = 0; while (!C.boat(st, 'no', no).taken) { no++; assert.ok(no < 5); } assert.ok(no >= 2);
});
test('asking why in a talk: only once one has begun to wonder, from each of them once, last of all', () => {
    for (const id of Object.keys(C.NAMES)) {
        const s = blank(), of = () => hear(s, id, 'start', NOON); s.folk[id] = { met: 1, liking: 0 }; const before = of(); assert.ok(!before.options.some(o => /^Why/.test(o.label)), id);
        s.marks['whole.r0.u1'] = true; const o = of().options.at(-1); assert.match(o.label, /^Why/); const r = answer(s, id, 'start', o.index, NOON); assert.equal(r.to, 'whole.why'); assert.ok(hear(r.sheet, id, 'whole.why', NOON).options.every(x => folkOf(id).talk.start && x.label));
        assert.deepEqual(C.toldOf(r.sheet.marks), [id]); assert.ok(!hear(r.sheet, id, 'start', NOON).options.some(x => /^Why/.test(x.label)));
        s.marks['whole.r0.u2'] = true; assert.notEqual(of().say, before.say); const kept = soundSheet(JSON.parse(JSON.stringify(r.sheet))); assert.deepEqual(kept.marks, r.sheet.marks, 'every mark is one the sheet keeps');
    }
});
test('every word is words, each of them short enough; the places are dry; a second look says more', () => {
    const st = heard1().st(), scripts = [C.BOAT.open(st), C.BOAT.open({ ...st, been: true }), C.BOAT.taken, C.BOAT.fetched, C.missed(st, 1).script, C.missed(st, 2).script];
    for (const by of Object.keys(C.NAMES)) for (const w of [0, 1, 2, 3]) for (const k of ['odd', 'why']) scripts.push(C.chosen(BELL, { ...st, worry: w, up: w }, k, by).script);
    for (const M of Object.values(C.MEETINGS)) scripts.push(M.open, M.why, M.close, ...[...M.along, ...M.odd].map(a => a[2]));
    for (const s of scripts) for (const [who, t] of s) { assert.ok(who === 'me' || C.NAMES[who], who); assert.ok(typeof t === 'string' && t && !/undefined|null/.test(t)); assert.ok(inTurns(t).every(p => p.length <= 170), t); }
    for (const p of [C.MEET.at, ...Object.values(C.MEET.spots)]) assert.ok(isle.shoreOf(...p) > 1.5, String(p));
    for (const k of Object.keys(C.WONDER)) assert.ok(LOOKED_AT.includes(k) || ['door'].includes(k), k); C.setWonder(false); assert.equal(C.wonders('bench'), null); C.setWonder(true); assert.ok(C.wonders('bench').length); C.setWonder(false);
});
