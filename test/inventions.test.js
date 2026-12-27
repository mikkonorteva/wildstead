// The inventions: what goes with what, and what they do in a fight.
import { test } from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { search: '?isle' };
const I = await import('../src/invent/inventions.js'), G = await import('../src/invent/gadgets.js');
const { THINGS } = await import('../src/things.js'), { blank, hand, countOf } = await import('../src/sheet.js'), { iconOf, drawingOf } = await import('../src/icons.js');
const { act, chanceOf, fighterOf, foeOf, foeTurn, outcomeOf, startFight, whoseTurn } = await import('../src/combat.js');
const { stageOf } = await import('../src/stage.js');
const { OUTER } = await import('../src/isle/lands.js');

const tags = (id) => THINGS[id].tags;
test('each odd thing is from an island there is, makes one thing, and the things one needs with it exist', () => {
    for (const [id, o] of Object.entries(I.ODD)) { assert.ok(OUTER.some(l => l.mark === o.from && l.name === o.island), id); assert.equal(I.ALL.filter(m => I.MADE[m].of === id).length, 1); }
    for (const id of I.ALL) { const m = I.MADE[id]; assert.ok(Object.values(THINGS).some(t => (m.with.id ? t.id === m.with.id : t.tags.includes(m.with.tag))), id); assert.ok(OUTER.some(l => l.name === m.where)); assert.ok(G.GADGETS[id]); }
    for (const id of [...I.ALL, ...Object.keys(I.ODD)]) { assert.ok(THINGS[id]); assert.ok(drawingOf(id), id); assert.match(iconOf(id), /<svg/); assert.ok(!THINGS[id].price); }
});
test('put together either way round; too few of it, silly things, and two ordinary ones', () => {
    const bag = { 'odd.coat': 1, pine: 2, 'odd.fog': 1, scrap: 1, 'odd.spring': 1, gloves: 1, 'inv.boots': 1 }, have = (id) => bag[id] ?? 0;
    assert.deepEqual(I.mix(have, 'odd.coat', 'pine', tags), { id: 'inv.scarecrow', takes: { 'odd.coat': 1, pine: 2 } });
    assert.equal(I.mix(have, 'scrap', 'odd.fog', tags).id, 'inv.fog'); assert.equal(I.mix(have, 'gloves', 'odd.spring', tags).id, 'inv.boots');
    bag.pine = 1; assert.match(I.mix(have, 'odd.coat', 'pine', tags).says, /two/);
    for (const [a, b] of [['odd.coat', 'fish'], ['odd.coat', 'odd.fog'], ['inv.boots', 'pine'], ['odd.spring', 'pebble']]) { const m = I.mix(have, a, b, tags); assert.ok(m.says && !m.id, a + b); }
    assert.equal(I.mix(have, 'pine', 'fish', tags), null);
});
test('what one is owed: of islands done, and not again once something was made of it', () => {
    const have = (id) => (id === 'odd.fog' ? 1 : 0);
    assert.deepEqual(I.owed({ 'trial.crows': true, 'trial.fog': true }, have), ['odd.coat']);
    assert.deepEqual(I.owed({ 'trial.crows': true, 'made.scarecrow': true }, () => 0), []);
    const n = I.notebook({ 'made.boots': true }, have); assert.equal(n.length, 3); assert.ok(n.find(x => x.id === 'inv.boots').known); assert.ok(!n.find(x => x.id === 'inv.fog').known); assert.equal(n.find(x => x.id === 'inv.fog').text, I.MADE['inv.fog'].hint);
});

const world = { rand: () => 0.3, blocked: (x, z) => Math.abs(x) > 14 || Math.abs(z) > 14 };
function start(foes) { const s = blank(); for (const id of ['pistol', ...I.ALL]) hand(s, id, 1); hand(s, 'rounds', 30); return startFight([fighterOf(s, { id: 'me', at: [0, 0], weapon: 'pistol' }), ...foes.map(([x, z], i) => foeOf('hollow', { id: 'f' + i, at: [x, z] }))], { first: 'me', stage: stageOf({ works: {} }), tactics: { roles: {} } }); }
const did = (f, a, w = world) => { const r = act(f, a, w); assert.equal(r.refused, undefined, JSON.stringify(a) + r.refused); return r.fight; };
const theirs = (f) => { while (whoseTurn(f).side === 'them' && !outcomeOf(f)) for (const a of foeTurn(f, world)) { const r = act(f, a, world); if (!r.refused) f = r.fight; if (outcomeOf(f)) break; } return f; };
test('the scarecrow: gone for first, once a fight, and it does not keep a fight going', () => {
    let f = start([[8, 0]]); assert.deepEqual(f.fighters.me.kit, I.ALL);
    f = did(f, { kind: 'gadget', what: 'inv.scarecrow', to: [3, 3] }); const crow = 'crow.me'; assert.ok(f.fighters[crow]); assert.ok(!f.order.includes(crow));
    assert.equal(G.preyOf(f, f.fighters.f0).id, crow); assert.equal(act(f, { kind: 'gadget', what: 'inv.scarecrow', to: [-3, 3] }, world).refused, 'only once');
    for (let i = 0; i < 8 && !f.fighters[crow].down; i++) { f = did(f, { kind: 'end' }); f = theirs(f); }
    assert.ok(f.fighters[crow].hp < f.fighters[crow].most, 'it was struck'); assert.equal(f.fighters.me.hp, f.fighters.me.most, 'and one was not');
    f.fighters.me.down = true; f.fighters[crow].down = false; assert.equal(outcomeOf(f), 'lost');
});
test('the fog: nobody finds one in it but from beside; it blows over', () => {
    let f = start([[8, 0]]); const open = chanceOf(f, 'me', 'f0').chance;
    f = did(f, { kind: 'gadget', what: 'inv.fog', to: [0, 0] });
    assert.equal(G.preyOf(f, f.fighters.f0), null); assert.deepEqual(foeTurn({ ...f, turn: f.order.indexOf('f0') }, world), [{ kind: 'end' }]); assert.equal(open - chanceOf(f, 'me', 'f0').chance, G.MIST);
    const near = structuredClone(f); near.fighters.f0.at = [1, 1]; assert.equal(G.preyOf(near, near.fighters.f0).id, 'me');
    for (let i = 0; i < 2; i++) { f = did(f, { kind: 'end' }); f = theirs(f); }
    assert.deepEqual(f.fog, []); assert.equal(G.preyOf(f, f.fighters.f0).id, 'me');
});
test('the boots: over a wall and over them, out of a hook, once a turn, not onto anybody', () => {
    let f = start([[2, 0]]); for (const z of [-1, 0, 1]) f.stage.works[`1,${z}`] = { k: 'wall', hp: 20 };
    f.fighters.me.pinned = true; assert.equal(act(f, { kind: 'gadget', what: 'inv.boots', to: [2, 0] }, world).refused, 'no room'); assert.equal(act(f, { kind: 'gadget', what: 'inv.boots', to: [6, 0] }, world).refused, 'too far off');
    f = did(f, { kind: 'gadget', what: 'inv.boots', to: [4, 0] }); assert.deepEqual(f.fighters.me.at, [4, 0]); assert.ok(!f.fighters.me.pinned);
    f.fighters.me.ap = 9; assert.equal(act(f, { kind: 'gadget', what: 'inv.boots', to: [5, 0] }, world).refused, 'skill spent');
    f = did(f, { kind: 'end' }); f = theirs(f); assert.ok(!f.fighters.me.sprung);
    f.fighters.me.kit = []; assert.equal(act(f, { kind: 'gadget', what: 'inv.boots', to: [5, 1] }, world).refused, 'not carried');
});
test('the workbench and the secret places stand on dry, level ground, off the paths, with nothing grown over them', async () => {
    const isle = await import('../src/isle/isle.js');
    for (const [id, x, z] of [...Object.values(isle.SECRETS), ...isle.WORKBENCH.map(p => ['home', ...p])]) {
        assert.equal(isle.landAt(x, z).id, id); const h = isle.heightOf(x, z); assert.ok(h >= 0 && isle.shoreOf(x, z) > 2.5);
        for (const [a, b] of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) assert.equal(isle.heightOf(x + a, z + b), h, id);
        assert.ok(Math.min(...isle.landAt(x, z).ways.flat().map(p => Math.hypot(p[0] - x, p[1] - z)), 99) > 4, id);
    }
    for (const key of Object.keys(isle.SECRETS)) assert.equal(OUTER.find(l => l.id === isle.SECRETS[key][0]).name, I.MADE['inv.' + key].where);
});
