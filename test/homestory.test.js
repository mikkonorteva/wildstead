// The home island's own story (src/isle/homestory.js): the ornament gets away, whatever one does first; what happens is
// kept on the sheet by marks it will take; nothing one can try is met with silence.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { search: '?isle' };
const { HOME_STORY: A, CARDS, CROAKS, DONE, KEPT, KIND, MORE, SITES, TUNES, WOUND, marksOf, postWaits, stateOf, sung } = await import('../src/isle/homestory.js');
const { HOMEWARD } = await import('../src/isle/trophies.js');
const { story, VERBS } = await import('../src/adventure/engine.js');
const { PROPS } = await import('../src/adventure/props.js');
const { hear, answer, folkOf } = await import('../src/npcs.js');
const { blank, soundSheet, THINGS, coinsOf } = await import('../src/sheet.js');
const { inTurns } = await import('../src/said.js');
const isle = await import('../src/isle/isle.js');

const G = story(A), NOON = Date.UTC(2026, 11, 27, 10), rand = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
// one's sheet, and what is only for now: as hometale.js keeps them
const fresh = () => ({ sheet: { ...blank(), purse: { coins: 7 } }, now: {} });
const stand = (w) => stateOf(Object.keys(w.sheet.marks), { ...w.now, coins: coinsOf(w.sheet) });
function play(w, script) { for (const x of script) { if (x.say || x.cue || x.act || x.card) continue; for (const [k, v] of Object.entries(x)) if (k[0] === '_') w.now[k] = v; for (const m of marksOf(x)) w.sheet.marks[m] = true; if (x.win) w.sheet.marks[DONE] = true; if (x.pay) w.sheet.purse = { coins: coinsOf(w.sheet) + x.pay }; } }
const can = (s, id) => s.has.includes(id) || G.there(s).includes(id);
function doIt(w, v, a, b = null) { const s = stand(w), r = G.act(s, v, a, b); play(w, r.talk ? G.hello(s, r.talk) : r.script); return r; }
function askAll(w, id) { for (let i = 0; i < 2; i++) for (const o of hear(w.sheet, id, 'start', NOON).options) if (MORE[id].options.some(m => m.label === o.label)) { let at = o.index, node = 'start'; for (let k = 0; k < 6; k++) { const r = answer(w.sheet, id, node, at, NOON); if (!r) break; w.sheet = r.sheet; node = r.to; if (!node || node === 'start') break; const on = hear(w.sheet, id, node, NOON).options, best = on.find(x => x.label === 'Five.') ?? on[0]; at = best.index; } } }
function step(w, q) {
    if (q.startsWith('folk:')) { for (const id of Object.keys(MORE)) askAll(w, id); return; }
    const talk = /^(\w+) > (.*)$/.exec(q);
    if (talk) { if (!G.there(stand(w)).includes(talk[1])) return; play(w, G.hello(stand(w), talk[1])); for (const id of talk[2].split(' ')) if (G.lines(stand(w), talk[1]).some(l => l[0] === id)) play(w, G.ask(stand(w), talk[1], id).script); return; }
    const v = VERBS.find(x => q.startsWith(x + ' ')), [a, b] = q.slice(v.length + 1).split(' '); if (can(stand(w), a) && (!b || A.people[b]?.folk || can(stand(w), b))) doIt(w, v, a, b);
}
const begin = () => { const w = fresh(); w.sheet.goods.fish = 1; return w; };

test('he gets away in the end, by way of the ticket office, the pond and the hill', () => {
    const w = begin(), idle = [], stood = new Set();
    for (const q of A.way) { const before = JSON.stringify(w); step(w, q); if (JSON.stringify(w) === before) idle.push(q); stood.add(String(G.person('gnome', stand(w)).at)); }
    assert.deepEqual(idle, ['folk:legs', 'folk:stamp', 'Use parcel post'], 'steps of the way that do nothing (the islanders are asked for both at once; the letterbox only asks)'); assert.ok(w.sheet.marks[DONE], JSON.stringify(stand(w)));
    assert.equal(stood.size, 5, 'four places, and then none'); assert.equal(G.person('gnome', stand(w)).at, undefined || null);
    assert.deepEqual(stand(w).has, []); assert.deepEqual(soundSheet(JSON.parse(JSON.stringify(w.sheet))).marks, w.sheet.marks, 'every mark is one the sheet keeps');
});
test('whatever one does first, it can still be done', () => {
    for (let n = 0; n < 160; n++) {
        const r = rand(n * 7919 + 5), pick = (l) => l[Math.floor(r() * l.length)], w = begin();
        for (let i = 0; i < 12 + n; i++) {
            const s = stand(w), there = G.there(s).filter(id => !A.people[id]?.folk && A.people[id]?.name !== 'Somebody'), c = r();
            if (c < 0.25) { const who = pick(there.filter(id => A.people[id])); for (let k = 0; k < 3; k++) { const l = G.lines(stand(w), who); if (!l.length) break; play(w, G.ask(stand(w), who, pick(l)[0]).script); if (!G.there(stand(w)).includes(who)) break; } }
            else if (c < 0.4) askAll(w, pick(Object.keys(MORE)));
            else if (s.has.length && c < 0.75) doIt(w, pick(['Use', 'Give']), pick(s.has), pick([...there, ...Object.keys(MORE)]));
            else if (s.has.length && c < 0.85) doIt(w, pick(VERBS.slice(1)), pick(s.has));
            else doIt(w, pick(VERBS.slice(1)), pick(there));
        }
        for (let k = 0; k < 3 && !w.sheet.marks[DONE]; k++) for (const q of A.way) step(w, q);
        assert.ok(w.sheet.marks[DONE], `stuck after ${n}: ${JSON.stringify(stand(w))}`);
    }
});
test('nothing is met with silence, and nothing is said that is not words', () => {
    const say = (script, what) => { assert.ok(script.some(x => x.say || x.card || /^croak|song/.test(x.act ?? '')), `silence: ${what}`); for (const x of script) if (x.say) { assert.ok(inTurns(x.say).every(t => t.length <= 170), x.say); assert.ok(!/undefined|null|\[object/.test(x.say), x.say); } };
    const w = begin(), states = [stand(w)]; for (const q of A.way) { step(w, q); states.push(stand(w)); }
    for (const s of states) {
        const there = G.there(s).filter(id => !A.people[id]?.folk);
        for (const a of [...there, ...s.has]) for (const v of VERBS.slice(1)) { const r = G.act(s, v, a); say(r.talk ? G.hello(s, r.talk) : r.script, `${v} ${a}`); }
        for (const a of [...s.has, '#any']) for (const b of [...there, ...Object.keys(MORE)]) for (const v of ['Use', 'Give']) { const r = G.act(s, v, a, b); if (!r.talk) say(r.script, `${v} ${a} ${b}`); }
        for (const who of there.filter(id => A.people[id])) for (const [id] of G.lines(s, who)) say(G.ask(s, who, id).script, `${who} > ${id}`);
    }
    for (const t of [...CARDS, ...KIND, ...WOUND]) assert.ok(t.length < 170);
});
test('what the islanders say of it leads somewhere, and the answers that were there keep their numbers', () => {
    for (const [id, more] of Object.entries(MORE)) { const talk = folkOf(id).talk; const at = talk.start.options.length - 1 - more.options.length; assert.deepEqual(talk.start.options.slice(at, -1), more.options);   // (the very last is for whoever has begun to wonder: clive.test.js)
        for (const [k, node] of Object.entries(more.nodes)) for (const o of node.options) assert.ok(o.to === null || talk[o.to], `${id}.${k} → ${o.to}`); for (const o of more.options) assert.ok(talk[o.to], o.to); }
    const s = blank(); s.purse = { coins: 40 }; s.marks['gnome.mail'] = true; assert.match(hear(s, 'juno', 'stamp', NOON).say, /41 coins/);
});
test('the odd things stand where one can get to them, and nobody builds there', () => {
    for (const [k, p] of Object.entries(SITES)) if (k !== 'pads') { assert.equal(isle.landAt(...p)?.id, 'home', k); assert.ok(isle.shoreOf(...p) > 0.8, `${k}: ${isle.shoreOf(...p)}`); } else for (const q of p) assert.ok(isle.freshFar(...q) < 0.5, `a pad on dry land: ${q}`);
    for (const p of KEPT) assert.ok(isle.commonWhy(...p)); for (const k of ['gnome', 'gnomesign', 'kindmachine', 'skyhandle', 'frog', 'letterbox']) assert.equal(typeof PROPS[k], 'function');
    assert.ok(THINGS['f.tanuki']);
});
test('the choir: in the order they sang it, or from the beginning', () => {
    assert.equal(CROAKS.length, SITES.pads.length); for (const t of TUNES) for (const i of t) assert.ok(CROAKS[i]);
    assert.equal(sung(0, 0, 0), 'wrong'); assert.equal(sung(0, 0, 2), 'on'); assert.equal(sung(0, 2, 0), 'round'); assert.equal(sung(2, 4, 2), 'done');
});

test('the letterbox: one card from Ned, whichever way it went, and only once', () => {
    for (const [mark, words] of [['release.ned.came', /Ned\./], ['release.ned.stayed', /not worried any more/]]) {
        const look = (marks) => { const s = stateOf(marks); return [A.people.post.seen(s)].flat(); }, first = look(['story.release', mark]);
        assert.match(first.filter(x => typeof x === 'string').join(' '), words); const kept = first.flatMap(x => (typeof x === 'string' ? [] : marksOf(x))); assert.deepEqual(kept, ['gnome.nedread']);
        assert.doesNotMatch(look(['story.release', mark, ...kept]).filter(x => typeof x === 'string').join(' '), words);
    }
});

test('one is told of a letter for as long as it lies there, and what one reads is that letter', () => {
    const many = Object.fromEntries((HOMEWARD ?? []).map(t => [t.mark, true])), read = (marks) => { const s = stateOf(marks); return [A.people.post.seen(s)].flat().flatMap(x => (typeof x === 'string' ? [] : marksOf(x))); };
    assert.ok(!postWaits(stateOf([])));
    for (const marks of [['story.release', 'release.ned.came'], ['story.release', 'release.ned.stayed'], Object.keys(many), [...Object.keys(many), 'release.ned.came']]) {
        let at = marks, n = 0; while (postWaits(stateOf(at)) && n++ < 5) at = [...at, ...read(at)]; assert.ok(n >= 1 && n <= 2, 'read, and then it is empty');
    }
});
