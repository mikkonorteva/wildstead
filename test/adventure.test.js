// Every adventure island (src/adventure): its story can be gone through, from wherever one has got to in it; nothing one
// can try is met with silence; and what its file says of places, people and things is there. A new island is tested by
// being in the list (docs/adventures.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { ADVENTURES } from '../src/adventure/index.js';
import { story, VERBS } from '../src/adventure/engine.js';
import { inTurns } from '../src/said.js';
import { PROPS } from '../src/adventure/props.js';
import { MOST } from '../src/core/look.js';

const rand = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
for (const A of ADVENTURES) {
    const G = story(A);
    const can = (s, id) => s.has.includes(id) || G.there(s).includes(id);
    const doIt = (s, v, a, b) => { const r = G.act(s, v, a, b); return r.talk ? { talk: r.talk, s: G.run(s, G.hello(s, r.talk)) } : { s: G.run(s, r.script), script: r.script }; };
    // one step of the way as the file writes it: 'Use pie clock', 'madge > pie', or the name of a knot
    function step(s, w) {
        if (A.knots?.[w]) { for (let i = 0; i < 40; i++) { const next = A.knots[w](s); if (!next) return s; s = step(s, next); } return s; }
        const talk = /^(\w+) >\s*(.*)$/.exec(w);
        if (talk) { const [, who, ids] = talk; if (!G.there(s).includes(who)) return s; if (!s.duel || !A.people[who].talk.held?.(s)) s = G.run(s, G.hello(s, who)); for (const id of ids.split(' ').filter(Boolean)) if (G.lines(s, who).some(l => l[0] === id)) s = G.run(s, G.ask(s, who, id).script); return s; }
        const v = [...VERBS, 'Walk to'].find(x => w.startsWith(x + ' ')), [a, b] = w.slice(v.length + 1).split(' ');
        if (!can(s, a) || (b && !can(s, b)) || ((v === 'Give' || (v === 'Use' && b)) && !s.has.includes(a))) return s;
        if (b) assert.ok(G.twoFor(v, a, s), `the panel does not ask with what: ${w}`);
        return doIt(s, v, a, b).s;
    }
    const begin = (been) => ({ ...G.fresh(), ...(been ? Object.fromEntries(Object.keys(A.from ?? {}).map(k => [k, true])) : {}) });   // (one who has done what this island knows of from elsewhere)
    const goOn = (s, times) => { for (let i = 0; i < times && !G.solved(s); i++) for (const w of A.way) s = step(s, w); return s; };

    test(`${A.name}: the way through it leads to its end, the first time`, () => {
        let s = G.fresh(); const idle = [];
        for (const w of A.way) { const n = step(s, w); if (JSON.stringify(n) === JSON.stringify(s) && !A.knots?.[w]) idle.push(w); s = n; }
        assert.deepEqual(idle, [], 'steps of the way that do nothing'); assert.ok(G.solved(s), JSON.stringify(s));
    });
    test(`${A.name}: whatever one does, it can still be finished — and one can carry it all`, () => {
        let most = 0;
        for (let n = 0; n < 260; n++) {
            const r = rand(n * 7919 + 17), pick = (l) => l[Math.floor(r() * l.length)]; let s = begin(n % 2);
            for (let i = 0; i < 10 + n && !G.solved(s); i++) {
                const about = G.there(s).filter(id => G.kindOf(id) !== 'exit'), all = [...about, ...s.has];
                const folk = about.filter(id => A.people[id]);
                if (r() < 0.4 && folk.length) { const who = pick(folk); s = G.run(s, G.hello(s, who)); for (let k = 0; k < 5; k++) { const l = G.lines(s, who); assert.ok(l.length, `${who} has nothing to be asked`); const q = G.ask(s, who, pick(l)[0]); s = G.run(s, q.script); if (q.ends) break; } } else if (s.has.length && r() < 0.6) s = doIt(s, pick(['Give', 'Use']), pick(s.has), pick(all)).s;
                else s = doIt(s, pick([...VERBS, 'Walk to']), pick(all)).s;
                if (A.watch?.some(w => w.if(s)) && r() < 0.06) s = G.run(s, G.steps(A.caught, s));   // (seen by who is on the watch)
                most = Math.max(most, s.has.length);
            }
            const end = goOn(s, 4); assert.ok(G.solved(end), `stuck after play ${n}: ${JSON.stringify(s)} → ${JSON.stringify(end)}`);
        }
        assert.ok(most <= 8, `${most} things at once: the bag has room for eight`);
    });
    test(`${A.name}: nothing is met with silence, and nobody talks for ever`, () => {
        const say = (script, what) => { assert.ok(script.some(x => x.say), `silence: ${what}`); for (const x of script) for (const id of [x.walk ?? [], x.act && x.by ? x.by : []].flat()) assert.ok(id === 'me' || A.people[id], `${what}: nobody is called ${id}`); for (const x of script) if (x.say) { assert.ok(x.say.length <= 260, `too long: ${x.say}`); assert.ok(inTurns(x.say).every(t => t.length <= 170), `too long at once: ${x.say}`); assert.ok(!/undefined|null|\[object/.test(x.say), x.say); } };
        for (const p of Object.keys(A.places)) { const first = G.enter(G.fresh(), p); if (first.length) { say(first, `coming to ${p}`); assert.equal(G.enter(G.run(G.fresh(), first), p).length, 0, `the scene at ${p} is played every time`); } }
        for (const q of [begin(1)]) assert.ok(G.there(q).length >= G.there(G.fresh()).length);
        let s = begin(1); const states = [s]; for (const w of A.way) { s = step(s, w); states.push(s); }
        for (const q of states.filter(x => !G.solved(x))) {
            const all = [...G.there(q).filter(id => G.kindOf(id) !== 'exit'), ...q.has];
            for (const a of all) { for (const v of VERBS) if (!G.twoFor(v, a, q) || G.alone(v, a)) { const r = G.act(q, v, a); if (r.talk) say(G.hello(q, r.talk), `${r.talk} hello`); else say(r.script, `${v} ${a}`); } }
            for (const a of q.has) for (const b of all) if (a !== b) for (const v of ['Use', 'Give']) say(G.act(q, v, a, b).script, `${v} ${a} ${b}`);
            for (const who of Object.keys(A.people)) if (G.there(q).includes(who)) for (const [id] of G.lines(q, who)) say(G.ask(q, who, id).script, `${who} > ${id}`);
        }
    });
    test(`${A.name}: what its file names is there`, () => {
        for (const k of Object.keys(A.does)) { const v = [...VERBS, 'Walk to'].find(x => k.startsWith(x + ' ')); assert.ok(v, k); for (const id of k.slice(v.length + 1).split(' ')) assert.ok(A.people[id] || A.things[id] || G.spots[id], `${k}: no ${id}`); }
        for (const [p, P] of Object.entries(A.places)) {
            const [w, n, e, so] = P.area; assert.ok(w < e && n < so, p); assert.ok(P.view, p);
            for (const [id, S] of Object.entries(P.spots)) { assert.equal(G.placeAt(S.at[0], S.at[1]), p, `${id} lies outside ${p}`); if (S.stand) assert.equal(G.placeAt(...S.stand), p, `one stands outside ${p} for ${id}`); assert.ok(S.look || A.things[id] || S.boat, `${id}: no look`); }
            for (const x of P.exits) { assert.ok(A.places[x.to], x.to); assert.equal(G.placeAt(...x.at), p, `the way from ${p} to ${x.to}`); assert.equal(G.placeAt(...(x.goal ?? x.carry)), x.to, `${p} → ${x.to}`); }
        }
        for (const [kind] of A.scenery) assert.equal(typeof PROPS[kind], 'function', `nothing is called ${kind} in props.js`);
        for (const [id, P] of Object.entries(A.people)) for (const [k, v] of Object.entries(typeof P.look === 'object' ? P.look : {})) assert.ok(v < MOST[k], `${id}: there is no ${k} ${v}`);
        const states = [begin(1)]; for (const w of A.way) states.push(step(states.at(-1), w));   // (somebody may be there only now and then)
        for (const id of Object.keys(A.people)) { const seen = states.map(st => G.person(id, st).at).filter(Boolean); assert.ok(seen.length, `${id} is never there`); for (const at of seen) assert.ok(G.placeAt(...at), id); }
    });
    // ONE IS KEPT THERE (A.held): nothing leads off the island but the end of its story. So all that can come about while
    // one is locked up is gone through here, every state of it, and from each of them there has to be a way on.
    if (A.held) test(`${A.name}: locked up, there is no boat, always a way on, and always somebody to ask`, () => {
        const only = /^(met|saw|counted$|came$|beam$|caught$|sandwich$|sand$|truth$|myName$)/;   // (what is only remembered so as not to be said twice)
        const plain = (s) => { const n = { has: [...s.has].sort() }; for (const k of Object.keys(s).sort()) if (k !== 'has' && k !== 'sky' && !only.test(k) && s[k]) n[k] = s[k]; return JSON.stringify(n); };
        const all = new Map(), on = new Map(), queue = []; let first = null;
        const meet = (s) => { const k = plain(s); if (!all.has(k)) { all.set(k, s); queue.push(k); } return k; };
        for (let s = G.fresh(), i = 0; i < A.way.length && !first; i++) { s = step(s, A.way[i]); if (G.held(s)) first = meet(s); }
        assert.ok(first, 'one is never locked up');
        while (queue.length) {
            const k = queue.shift(), s = all.get(k), next = new Set(); on.set(k, next); if (G.solved(s)) continue; assert.ok(all.size < 60000, 'too many to go through');
            const to = (script) => { const n = G.run(s, script); if (n !== s) { const q = meet(n); if (q !== k) next.add(q); } };
            const about = G.there(s).filter(id => G.kindOf(id) !== 'exit');
            for (const a of [...about, ...s.has]) for (const v of [...VERBS, 'Walk to']) if (!G.twoFor(v, a, s) || G.alone(v, a)) { const r = G.act(s, v, a); if (r.script) to(r.script); }
            for (const a of s.has) for (const b of [...about, ...s.has]) if (a !== b) for (const v of ['Use', 'Give']) { const r = G.act(s, v, a, b); if (r.script) to(r.script); }
            for (const who of about.filter(id => A.people[id])) { to(G.hello(s, who)); for (const [id] of G.lines(s, who)) to(G.ask(s, who, id).script); }
            for (const p of Object.keys(A.places)) if (G.isOpen(p, s)) to(G.enter(s, p));
            if (A.watch?.some(w => w.if(s))) to(G.steps(A.caught, s));
        }
        // backwards from the end: whatever is not come upon so has no way to it
        const back = new Map(); for (const [k, ns] of on) for (const n of ns) (back.get(n) ?? back.set(n, []).get(n)).push(k);
        const good = new Set([...all].filter(([, s]) => G.solved(s)).map(([k]) => k)), more = [...good]; while (more.length) for (const k of back.get(more.pop()) ?? []) if (!good.has(k)) { good.add(k); more.push(k); }
        assert.deepEqual([...all.keys()].filter(k => !good.has(k)).slice(0, 3), [], 'no way on from here');
        const double = Object.keys(A.people).find(id => A.people[id].look === 'me');
        for (const [k, s] of all) {
            if (G.solved(s)) continue; assert.ok(G.held(s), `not locked up any more: ${k}`);
            assert.deepEqual(G.there(s).filter(id => G.spots[id]?.boat), [], `a boat: ${k}`); assert.ok(G.steps(A.held.says, s).some(x => x.say));
            const w = G.wakes(s, [1e6, 1e6]), p = w && G.placeAt(...w); assert.ok(p && G.isOpen(p, s), `one wakes where one may not be: ${k}`);
            if (s.away) continue;
            for (const from of Object.keys(A.places).filter(q => G.isOpen(q, s))) {   // (once one has come in there)
                const at = G.person(double, G.run(s, G.enter(s, from))).at, home = at && G.placeAt(...at); assert.ok(home && G.isOpen(home, s), `nobody to ask: ${k}`);
                const seen = new Set([from]), go = [from]; while (go.length) for (const x of A.places[go.pop()].exits) if ((!x.if || x.if(s)) && G.isOpen(x.to, s) && !seen.has(x.to)) { seen.add(x.to); go.push(x.to); }
                assert.ok(seen.has(home), `from ${from} there is no way to ${double} in ${home}: ${k}`);
            }
        }
    });
}
