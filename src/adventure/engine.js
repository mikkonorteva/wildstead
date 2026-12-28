// AN ADVENTURE ISLAND FROM ONE FILE (Mikko 26.12.2026: "pidetään mielessä että nää on iso konsepti. pitää olla helppo
// monistaa ja tehdä hienoja uusia"). The file says what is there and what follows from what; here is how it is gone
// through. How to write one: docs/adventures.md. Rules only: nothing here knows about the screen.
//
//   const G = story(A)      A: an adventure (maybe.js)
//   G.fresh()               how things stand to begin with: { has: [what one carries], … what has happened }
//   G.there(s, place)       what can be pointed at in a place (all open places, with no place said)
//   G.nameOf(id, s) · G.verbFor(id) · G.sentence(verb, a, b, s) · G.twoFor(verb, a, s): whether it wants something more to do it with
//   G.act(s, verb, a, b)    → { script } or { talk: whom }
//   G.lines(s, who) → [[id, what one says], …] · G.ask(s, who, id) → { script, ends }
//   G.apply(s, step) → how things stand after one step of a script · G.run(s, script) after all of it
//   G.enter(s, place)       the scene that is played on coming into a place, if there is one just now
//   G.solved(s) · G.held(s): one cannot leave the island just now (A.held = { if, says, wakes: where one is when the game is opened again })
// Who is on the watch: A.watch = [{ in: place, if, from: [x, y, z], r, speed, path: [[x, z], …] }] — a light that goes round
// and round; one who is in it is seen, and A.caught is the script of that.
// Somebody whose `at` gives nothing just now is not there at all.
// A script, as a file writes it — one of these, a list of them, or a function of how things stand that gives them:
//   'words'  one says it oneself · 'madge: words'  somebody else does · '!chime'  a sound
//   { get: 'pie' } { lose: 'pie' }  had, had no more · { anything: value }  it is so from now on
//   { talk: 'madge' }  by itself: a talk is begun with them
//   { sky: 12.5 }  the hour of the day it is, till { sky: null } puts it back
//   { boom: [[x, z, r], …] }  it goes up there, one after the other, as far as r
//   { aboard: true }  one is out of sight: in the boat with the others (till it is over)
// and what is only to be seen, and changes nothing (nothing that matters is done in the dark, or in words alone):
//   { act: 'Gather', by: 'edda', for: 2, hold: 'spade' }  somebody does something (a clip of people.js); by nobody: oneself
//   { walk: 'edda' | ['white', 'me'], by: [[x, z] | 'me' | 'off', …], from: [x, z], pace, on: true }  they go there. 'me': up to
//                     one · 'off': some way towards the nearest door · on: and the scene goes on meanwhile
//   { lies: [x, z, height, yaw] }  one lies down, one's feet there · { lies: null }  one gets up
//   { rides: [mover, x, y, z, yaw] }  one sits in something that moves (props.js: c.mover) · { rides: null }
//   { see: [x, z], far, up, back, turn }  something else is looked at · { see: null }
//   { wait: 2 }  a moment · { wait: 'cast', most: 9 }  till everybody has got to where they are going
//   { carry: [x, z], to: place }  one is somewhere else, after a moment of dark · { end: true }  it is done
// What is real, and goes into one's own bag (or out of it), not only into the story:
//   { find: 'hood.gun', things: { pistol: 1 } }  found, once and for all (the mark says so)
//   { buy: { pistol: 1 }, for: 260, poor: 'cass: …', owned: 'cass: …' }  paid for — or, with too few coins, `poor` is said and the rest is not (owned: one carries that weapon already)
// A VILLAGE THAT MAY COME TO A FIGHT (view.js, lookout.js): A.fight = { foes: { id: kind of combat.js }, houses, fences, crates,
// barrels, says, won, fled: scripts of what comes of it } — lost: one is dead, and the island begins from its beginning. A.eyes = { id: { if, seen: script, then: whom one talks to } }: who
// notices one, by what they can see from where they stand. A.rounds = { id: [[x, z, yaw, seconds, clip, holds], …] }: their
// doings (s.turns), read with doing(A.rounds…). While it is fought: s.raid. In what one does, s.seen: who sees one do it.
//   { fight: true }  and then it is one
// Things speak as well: A.voices = { door: { color, voice, at: [x, z], h } }, and then 'door: words'. What one has done
// elsewhere is known where A.from = { posted: 'home.gnome' } says so: s.posted, when that mark is on one's sheet.
export const VERBS = ['Give', 'Open', 'Take', 'Look at', 'Talk to', 'Use'];
const RESERVED = new Set(['get', 'lose', 'carry', 'to', 'end', 'boom', 'buy', 'for', 'poor', 'owned', 'find', 'things', 'fight']), SHOWN = ['act', 'walk', 'lies', 'rides', 'see', 'wait'];
export const isShown = (step) => SHOWN.some(k => k in step);
const lc = (t) => t.replace(/^(The|A|An) /, m => m.toLowerCase());

// Somebody who goes from one thing to do to the next: { at, yaw, pose } of a person, from their rounds.
export const doing = (rounds, id, but = () => null) => {
    const now = (s) => but(s) ?? rounds[id][(s.turns?.[id] ?? 0) % rounds[id].length];
    return { at: (s) => { const q = now(s); return q.gone ? null : [q[0], q[1]]; }, yaw: (s) => now(s)[2] ?? 0, sits: (s) => !!now(s).sits, pose: (s) => { const q = now(s); return { ...(q[4] ? { does: q[4] } : {}), ...(q[5] ? { holds: q[5] } : {}), ...(q.pose ?? {}) }; } };
};
// Where the light of a watch is, so many seconds on: round its path and round again, always as fast.
export function beamAt({ path, speed }, t) {
    const legs = path.map((p, i) => { const q = path[(i + 1) % path.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), all = legs.reduce((a, b) => a + b, 0);
    let d = ((t * speed) % all + all) % all, i = 0; while (d > legs[i]) d -= legs[i++];
    const p = path[i], q = path[(i + 1) % path.length], k = d / (legs[i] || 1); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
}

export function story(A) {
    const spots = {}, placeOf = {}, paired = new Set(Object.keys(A.does).map(k => k.split(' ')).filter(k => k[0] === 'Use' && k[2]).flatMap(k => k.slice(1)));
    for (const [p, P] of Object.entries(A.places)) {
        for (const [id, S] of Object.entries(P.spots ?? {})) { spots[id] = S; placeOf[id] = p; }
        (P.exits ?? []).forEach((e) => { const id = `to.${p}.${e.to}`; spots[id] = { name: e.name ?? A.places[e.to].name, at: e.at, r: 1, h: 1.7, exit: e, verb: 'Walk to', if: e.if }; placeOf[id] = p; });
    }
    const val = (v, s) => (typeof v === 'function' ? v(s) : v), isOpen = (p, s) => !A.places[p].open || !!A.places[p].open(s);
    const inside = (P, [x, z]) => x >= P.area[0] && z >= P.area[1] && x <= P.area[2] && z <= P.area[3];
    const whereIs = (id, s) => { const at = val(A.people[id].at, s); return at && Object.keys(A.places).find(p => inside(A.places[p], at)); };
    const G = {
        A, spots, isOpen, val,
        fresh: () => ({ has: [], ...structuredClone(A.start ?? {}) }),
        placeAt: (x, z) => Object.keys(A.places).find(p => inside(A.places[p], [x, z])) ?? null,
        person: (id, s) => ({ at: val(A.people[id].at, s), yaw: val(A.people[id].yaw, s) ?? 0, sits: !!val(A.people[id].sits, s), ...val(A.people[id].pose, s) }),   // (pose: { lies: [x, z, height], rides: [mover, x, y, z, yaw], does: clip, holds })
        there(s, place = null) {
            const here = (p) => (place ? p === place : isOpen(p, s));
            return [...Object.keys(A.people).filter(id => { const p = whereIs(id, s); return p && here(p); }), ...Object.keys(spots).filter(id => here(placeOf[id]) && (!spots[id].if || spots[id].if(s)))];
        },
        kindOf: (id) => (A.people[id] ? 'person' : A.things[id] ? 'thing' : spots[id]?.exit ? 'exit' : 'spot'),
        nameOf: (id, s) => val((A.people[id] ?? A.things[id] ?? spots[id])?.name, s) ?? id,
        verbFor: (id) => (A.people[id] ? 'Talk to' : spots[id]?.verb ?? 'Look at'),
        // Whether it wants a second thing. What one has is used WITH something, also where there is an answer to using it by itself
        // (alone: click it again) — but for what has nothing to be used with, or says `alone: true` (a sheet over one's head).
        twoFor(v, a, s) { if (v === 'Give') return true; return v === 'Use' && s.has.includes(a) && (!G.alone(v, a) || (paired.has(a) && !A.things[a].alone)); },
        alone: (v, a) => v === 'Use' && `Use ${a}` in A.does,
        sentence(v, a, b, s) { const n = (id) => lc(G.nameOf(id, s)); return !a ? v : `${v} ${n(a)}${v === 'Give' ? ` to${b ? ' ' + n(b) : ''}` : v === 'Use' && (b || G.twoFor(v, a, s)) ? ` with${b ? ' ' + n(b) : ''}` : ''}`; },
        // a script put into its steps, each function in it asked when it is come to: [{ who, say } | { cue } | { …effects }]
        steps(script, s) {
            const out = []; let now = s;
            const go = (x) => {
                if (typeof x === 'function') return go(x(now));
                if (x === null || x === undefined || x === false) return;
                if (Array.isArray(x)) { x.forEach(go); return; }
                if (typeof x === 'string') { const m = /^([a-z]+): /.exec(x); out.push(x[0] === '!' ? { cue: x.slice(1) } : m && (A.people[m[1]] || A.voices?.[m[1]]) ? { who: m[1], say: x.slice(m[0].length) } : { who: 'me', say: x }); return; }
                out.push(x); now = G.apply(now, x);
            };
            go(script); return out;
        },
        apply(s, step) {
            if ('say' in step || 'cue' in step || isShown(step)) return s;
            const n = { ...s, has: [...s.has] };
            if (step.lose) n.has = n.has.filter(i => ![step.lose].flat().includes(i));
            for (const i of [step.get ?? []].flat()) if (!n.has.includes(i)) n.has.push(i);
            for (const [k, v] of Object.entries(step)) if (!RESERVED.has(k)) n[k] = v;
            if (step.end) n.over = true;
            return n;
        },
        run: (s, script) => script.reduce(G.apply, s),
        act(s, v, a, b = null) {
            const p = A.people[a], put = (x) => ({ script: G.steps(x, s) });
            if (v === 'Use' && !b && `Walk to ${a}` in A.does) v = 'Walk to';
            for (const k of b ? [`${v} ${a} ${b}`, ...(v === 'Use' ? [`Use ${b} ${a}`, `Give ${a} ${b}`, `Give ${b} ${a}`] : v === 'Give' ? [`Use ${a} ${b}`, `Use ${b} ${a}`] : [])] : [`${v} ${a}`]) if (k in A.does) { const r = put(A.does[k]); if (r.script.length === 1 && r.script[0].talk) return { talk: r.script[0].talk }; if (r.script.length) return r; }
            if (v === 'Talk to' && p?.talk) return { talk: a };
            if (v === 'Walk to') return { script: [] };
            const o = p ?? A.things[a] ?? spots[a];
            const seen = p ? p.seen : o?.look; if (v === 'Look at' && seen) return put(seen);   // (a person's `look` is what they look like)
            if (v === 'Give' && b && !A.people[b]) return put(A.no.nobody);
            if (v === 'Give' && b && A.people[b].declines) return put(`${b}: ${val(A.people[b].declines, s)}`);
            if (b && v === 'Use') return put(A.no.with);
            if (v === 'Take' && s.has.includes(a)) return put(A.no.had);
            const own = o?.no?.[v]; if (own) return put(own);
            return put((p ? A.no.person?.[v] : null) ?? A.no[v]);
        },
        lines(s, who) {
            const T = A.people[who].talk, list = val(T.lines, s).filter(l => !l[3] || l[3](s)).map(([id, text]) => [id, val(text, s)]);
            return T.bye === false || (T.held && T.held(s)) ? list : [...list, ['bye', val(T.leave, s) ?? 'Goodbye.']];
        },
        hello: (s, who) => G.steps(A.people[who].talk.hello, s),
        ask(s, who, id) {
            const T = A.people[who].talk;
            if (id === 'bye') return { script: G.steps(T.bye, s), ends: true };
            const l = val(T.lines, s).find(o => o[0] === id); if (!l) return { script: [], ends: true };
            return { script: G.steps(l[2], s), ends: !!l[4] };
        },
        enter: (s, p) => (A.places[p].enter ? G.steps(A.places[p].enter, s) : []),
        solved: (s) => !!s.over,
        held: (s) => !!A.held?.if(s),
        // where one is again when the game is opened anew: where one was, if one may be there and nobody is on the watch in it
        wakes(s, p) { if (!G.held(s)) return null; const at = G.placeAt(...p); return at && isOpen(at, s) && !A.watch?.some(w => w.in === at && w.if(s)) ? p : val(A.held.wakes, s); },
    };
    return G;
}

// A DUEL OF POLITENESS: they say something kind that is not, and one has the answer to it or has not. `pairs`: what is
// said and what answers it; `knows(s, i)`: whether one has learnt that answer; `poor`: what one says without. The first
// to `need` wins. → the talk's lines while it lasts (s.duel), and how to begin it: { lines(s), begin(s) }
// ('augusta: words' among them is somebody else's turn, and '~words' is told and not said: a duel of faces, or one passed on between two)
export function duel({ who, pairs, poor, knows, need = 3, good, bad, won, lost }) {
    const by = (t) => (t[0] === '~' ? t.slice(1) : /^[a-z]+: /.test(t) ? t : `${who}: ${t}`), insult = (s, n) => by(pairs[(n + (s.bout ?? 0)) % pairs.length][0]);
    return {
        begin: (s) => [{ duel: { n: 0, me: 0, him: 0 } }, insult(s, 0)],
        lines(s) {
            const d = s.duel, now = (d.n + (s.bout ?? 0)) % pairs.length, say = (right) => {
                const next = { n: d.n + 1, me: d.me + (right ? 1 : 0), him: d.him + (right ? 0 : 1) };
                if (next.me >= need) return [{ duel: null }, won];
                if (next.him >= need) return [{ duel: null, bout: ((s.bout ?? 0) + 1) % pairs.length }, lost];
                return [by((right ? good : bad)[d.n % (right ? good : bad).length]), { duel: next }, insult(s, next.n)];
            };
            const ends = (right) => (right ? d.me + 1 : d.him + 1) >= need;
            return [...pairs.map((p, i) => ['r' + i, p[1], say(i === now), () => knows(s, i), ends(i === now)]), ...poor.map((t, i) => ['p' + i, t, say(false), null, ends(false)])];
        },
    };
}
