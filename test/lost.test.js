// The Lost Property Office (isle/lost.js): it can be finished, from anywhere one can get to in it, and nothing one can say is met with silence.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/isle/lost.js';

const run = (moves, s = L.fresh()) => moves.reduce((at, m) => (m[0] === 'ask' ? L.ask(at, m[1], m[2]) : L.act(at, ...m)).s, s);
const WAY = [['Open', 'coat'], ['Give', 'button', 'gull'], ['Give', 'ticket', 'clerk'], ['Use', 'umbrella', 'postbox'], ['Open', 'letter'], ['Use', 'token', 'booth'], ['Give', 'umbrella', 'man'], ['Take', 'coat'], ['Use', 'coat', 'bench'],
    ['Take', 'forms'], ['Give', 'form', 'man'], ['Use', 'ticket'], ['Give', 'ticket', 'clerk'], ['Give', 'photo', 'clerk'], ['Give', 'form', 'clerk'], ['Open', 'case']];
const moves = (s) => {
    const all = [...L.there(s), ...L.bag(s)], out = [];
    for (const v of L.VERBS) for (const a of all) {
        if (v === 'Give' && s[a] !== 'me') continue;
        if (L.twoFor(v, a, s)) { for (const b of all) out.push([v, a, b]); } else out.push([v, a]);
    }
    for (const who of ['clerk', 'man']) for (const [id] of L.asks(s, who)) out.push(['ask', who, id]);
    return out;
};
test('the way through', () => {
    let s = L.fresh(); for (const [i, m] of WAY.entries()) { const n = L.act(s, ...m); assert.notDeepEqual(n.s, s, 'step ' + i + ' does something: ' + m); s = n.s; }
    assert.ok(L.solved(s)); assert.ok(!L.solved(run(WAY.slice(0, -1))));
});
test('every step is needed: leave one out and the suitcase stays shut', () => {
    WAY.forEach((m, i) => { if (m[0] === 'Take' && m[1] === 'coat') return; assert.ok(!L.solved(run(WAY.filter((_, k) => k !== i))), 'without ' + m); });
});
test('from every state one can get to, there is still a way to the end — and whatever one does is answered', () => {
    const key = JSON.stringify, seen = new Map([[key(L.fresh()), L.fresh()]]), back = new Map(), q = [L.fresh()];
    while (q.length) {
        const s = q.pop(); if (L.solved(s)) continue;
        for (const m of moves(s)) {
            const r = m[0] === 'ask' ? L.ask(s, m[1], m[2]) : L.act(s, ...m), k = key(r.s);
            assert.ok(r.talk || r.script.some(([w, t]) => w !== 'do' && t && t.length > 1), 'silence: ' + m); for (const [w, t] of r.script) assert.ok(['me', 'clerk', 'man', 'gull', 'do'].includes(w) && typeof t === 'string', m + '');
            if (!back.has(k)) back.set(k, new Set()); back.get(k).add(key(s));
            if (!seen.has(k)) { seen.set(k, r.s); q.push(r.s); }
        }
        assert.ok(seen.size < 60000);
    }
    const good = new Set(), todo = [...seen].filter(([, s]) => L.solved(s)).map(([k]) => k); while (todo.length) { const k = todo.pop(); if (good.has(k)) continue; good.add(k); todo.push(...(back.get(k) ?? [])); }
    assert.equal(good.size, seen.size, 'no dead end among ' + seen.size);
});
test('what one is about to do is said in words', () => {
    const s = run(WAY.slice(0, 3)); assert.equal(L.sentence('Use', 'umbrella', 'postbox', s), 'Use umbrella with letterbox'); assert.equal(L.sentence('Give', 'umbrella', null, s), 'Give umbrella to …'); assert.equal(L.sentence('Use', 'ticket', null, s), 'Use ticket'); assert.equal(L.sentence('Look at', 'gull', null, s), 'Look at gull');
});
