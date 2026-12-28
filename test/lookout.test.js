// A village that may come to a fight (lookout.js, adventure/view.js, isle/lands.js VILLAGES): who sees one and who hears; windows;
// those who do not know yet; and the village itself, which one can be in without anybody ringing a bell.
globalThis.location ??= { search: '?isle' };
import test from 'node:test';
import assert from 'node:assert/strict';
const { glance, stir, SIGHT } = await import('../src/lookout.js');
const { act, clear, fighterOf, foeOf, foeTurn, reachOf, startFight, whoseTurn, outcomeOf, CLIMB, FOES } = await import('../src/combat.js');
const { houseOf, fencesOf, withWorks } = await import('../src/works.js');
const { stageOf } = await import('../src/stage.js');
const { VILLAGES, OUTER } = await import('../src/isle/lands.js');
const { ADVENTURES } = await import('../src/adventure/index.js');
const { story } = await import('../src/adventure/engine.js');
const { blank } = await import('../src/sheet.js');
const isle = await import('../src/isle/isle.js');
const open = () => false, me = (at, more = {}) => ({ ...fighterOf(blank(), { id: 'me', name: 'You', at }), arms: ['pistol', 'fists'], weapon: 'pistol', ammo: 24, shots: { rounds: 24 }, ...more });
const fightOf = (fighters, works = {}) => { const f = startFight(fighters, { first: 'me', stage: stageOf({ works }), tactics: { roles: {} } }); f.sight = true; return f; };

test('one is noticed in front and near, not from behind, not through a wall — but running is heard', () => {
    const f = { at: [0, 0], yaw: 0 };
    assert.ok(glance(f, [0, 5]) > glance(f, [0, 12])); assert.equal(glance(f, [0, SIGHT.far + 1]), 0); assert.equal(glance(f, [0, -6]), 0); assert.ok(glance(f, [0, -2]) > 0);
    assert.equal(glance(f, [0, 5], { open: false }), 0); assert.ok(glance(f, [0, -6], { running: true }) > 0); assert.equal(glance(f, [0, -6], { running: false }), 0);
});
test('a window: a shot goes through, and so does one, for more; a wall without one stops both', () => {
    const H = houseOf('h', 0, 0, 6, 6, [[3, 6]], [[0, 3]]), fight = fightOf([me([-1, 3]), { ...foeOf('leaver', { id: 'a', at: [4, 3] }), unaware: true, yaw: Math.PI / 2 }], H.works), at = withWorks(fight, open);
    assert.ok(clear([-3, 3], [4, 3], at)); assert.ok(!clear([-3, 1], [4, 1], at)); assert.ok(!clear([3, -2], [3, 3], at));
    const r = reachOf(fight, 'me', {}); assert.equal(r.get('1,3').cost, 1 + CLIMB - (fight.fighters.me.freeStep ? 1 : 0)); assert.equal(r.get('1,3').from, '-1,3'); assert.ok(!r.has('0,3'), 'nobody stops in the window');
    const n = act(fight, { kind: 'move', to: [1, 3] }, { rand: () => 0.5 }); assert.deepEqual(n.fight.fighters.me.at, [1, 3]);
});
test('those who do not know go on with what they do; a shot, a call or the sight of one wakes them', () => {
    const wall = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`${i - 30},4`, { k: 'wall', hp: 14, most: 14 }]));
    const foe = (id, at, more) => ({ ...foeOf('leaver', { id, at }), unaware: true, yaw: 0, ...more });
    let fight = fightOf([me([0, 0]), foe('near', [0, 8]), foe('far', [0, 40]), foe('sleeps', [6, 12], { lies: true })], wall);
    const quiet = act(fight, { kind: 'move', to: [1, 0] }, {}).fight; assert.ok(['near', 'far', 'sleeps'].every(id => quiet.fighters[id].unaware), 'nobody sees through the wall');
    const says = []; stir(fight, [{ kind: 'missed', who: 'me', at: 'near' }], () => false, e => says.push(e.who)); assert.deepEqual(says.sort(), ['near', 'sleeps']); assert.ok(fight.fighters.far.unaware);
    fight = fightOf([me([0, 0]), foe('back', [0, 6])]); fight.turn = fight.order.indexOf('back'); assert.deepEqual(foeTurn(fight, {}).map(a => a.kind), ['end']);
    const seen = act(fightOf([me([0, 0]), foe('faces', [0, 6], { yaw: Math.PI })]), { kind: 'move', to: [1, 0] }, {}); assert.ok(seen.events.some(e => e.kind === 'woke' && e.who === 'faces'));
});
test('the villages: level ground, a door to every house, room for everybody, and nobody sees one step ashore', () => {
    for (const v of VILLAGES) {
        const A = ADVENTURES.find(o => o.id === v.id), G = story(A), l = OUTER.find(o => o.id === v.id), F = A.fight, W = v.stage.works, cell = ([x, z]) => `${Math.floor(x + v.at[0])},${Math.floor(z + v.at[1])}`;
        const h0 = isle.heightOf(v.at[0], v.at[1]); for (const k of Object.keys(W)) { const [x, z] = k.split(',').map(Number); assert.equal(isle.heightOf(x, z), h0, k); assert.ok(isle.shoreOf(x, z) > 2, k); }
        for (const [[a, b, c, d], doors, windows] of F.houses) for (const [x, z] of [...doors, ...windows]) assert.ok((x === a || x === c || z === b || z === d) && x >= a && x <= c && z >= b && z <= d && !((x === a || x === c) && (z === b || z === d)), `a hole beside the wall: ${x},${z}`);
        // from the landing one can walk to where everybody is, whatever they are at
        const from = l.landing.map(Math.floor), seen = new Set([from + '']), go = [from]; while (go.length) { const [x, z] = go.pop(); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + dx, z + dz]; if (seen.has(n + '') || W[n + ''] || isle.shoreOf(...n) < 1 || Math.abs(n[0] - v.at[0]) > 45) continue; seen.add(n + ''); go.push(n); } }
        for (const id of Object.keys(A.people)) for (let i = 0; i < 4; i++) for (const more of [{}, { won: true }, { raid: true }]) { const at = G.person(id, { ...G.fresh(), turns: { [id]: i }, ...more }).at; assert.ok(at && G.placeAt(...at), id); assert.ok(seen.has(cell(at)), `${id} stands in a wall, or cannot be got to: ${at}`); }
        for (const [p, P] of Object.entries(A.places)) for (const [id, S] of Object.entries(P.spots)) if (S.stand) assert.ok(seen.has(cell(S.stand)), `${p}: ${id}`);
        const stand = [l.landing[0] - v.at[0], l.landing[1] - v.at[1]]; for (const [id, R] of Object.entries(A.rounds)) for (const [x, z, yaw] of R) assert.equal(glance({ at: [x, z], yaw }, stand), 0, id);
        for (const [id, kind] of Object.entries(F.foes)) { assert.ok(FOES[kind].people && A.people[id], id); assert.ok(A.people[id].look); }
        for (const k of ['won', 'fled']) assert.ok(G.steps(F[k], G.fresh()).some(x => x.say), k);
    }
});
test('Good Neighbours: three ways out, and a door to talk by after each fight', () => {
    const A = ADVENTURES.find(o => o.id === 'hood'), G = story(A), after = (k, s = G.fresh()) => G.run(s, G.steps(A.fight[k], s)), put = (s, ...w) => w.reduce((q, [v, a, b]) => G.run(q, G.act(q, v, a, b).script), s);
    const won = put(after('won'), ['Use', 'flag']); assert.ok(G.solved(won)); assert.deepEqual(A.leaves(won, () => false), ['hood.fetched']); assert.match(A.end(won), /brought home/);
    assert.ok(!G.solved(put(G.fresh(), ['Use', 'flag'])), 'nothing to give them');
    const book = put(G.fresh(), ['Take', 'book'], ['Use', 'book', 'box'], ['Use', 'flag']); assert.ok(G.solved(book)); assert.deepEqual(A.leaves(book, () => false), ['hood.book']);
    const caught = { ...G.fresh(), seen: ['ruth'] }; assert.ok(!G.run(caught, G.act(caught, 'Take', 'book').script).has.includes('book'));
    for (const k of ['fled']) { let s = put(after(k), ['Use', 'coat']); assert.ok(A.eyes.ida.if(s)); s = G.run(s, G.ask(s, 'ida', 'look').script); assert.ok(s.in, k); }
    assert.ok(G.steps(A.eyes.tom.seen, G.fresh()).some(x => x.fight)); assert.ok(!A.eyes.tom.if({ ...G.fresh(), off: true })); assert.equal(outcomeOf(fightOf([me([0, 0]), foeOf('leaver', { id: 'a', at: [0, 5] })])), null); assert.ok(whoseTurn); assert.ok(fencesOf([[0, 0]])['0,0'].fence);
});
