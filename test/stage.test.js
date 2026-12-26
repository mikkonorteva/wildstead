// What stands about in a fight (stage.js): kicks, barrels, fire, trees, and what they are about to do.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startFight, foeOf, act, foeTurn, reachOf, barrelChance, whoseTurn, outcomeOf } from '../src/combat.js';
import { stageOf } from '../src/stage.js';
const me = (more = {}) => ({ id: 'me', name: 'Me', side: 'us', at: [0, 0], hp: 30, most: 30, ap: 0, apMost: 9, seq: 99, might: 2, wits: 1, skill: { melee: 2, aim: 4 }, weapon: 'pistol', ammo: 20, arms: ['pistol'], shots: { rounds: 20 }, bandages: 0, armour: { dt: 0, dr: 0, of: null }, guard: 0, hurt: {}, down: false, ...more });
const foe = (id, at, more = {}, kind = 'hollow') => ({ ...foeOf(kind, { id, at }), ...more });
const half = { rand: () => 0.5, dry: () => true, pit: () => false };
const kinds = (r) => r.events.map(e => e.kind);

test('a kick always lands and throws it — into another of them, which hurts both; and what it was about to do is off', () => {
    const f = startFight([me(), foe('a', [1, 0], { plan: [[0, 0]] }), foe('b', [4, 0])], { stage: stageOf() });
    const r = act(f, { kind: 'kick', target: 'a' }, { ...half, rand: () => 0.99 });
    assert.deepEqual(r.fight.fighters.a.at, [3, 0]); assert.equal(r.fight.fighters.a.plan, null);
    assert.ok(r.fight.fighters.a.hp < 14 && r.fight.fighters.b.hp < 14); assert.equal(whoseTurn(r.fight).ap, 6);
    assert.equal(act(f, { kind: 'kick', target: 'b' }, half).refused, 'too far');
    assert.equal(act(startFight([me(), foe('a', [1, 0])]), { kind: 'kick', target: 'a' }, half).refused, 'no such thing', 'no stage: a fight as it was');
});
test('down the well: gone — but a great one does not fit, and goes one square', () => {
    const pit = (x, z) => x === 2 && z === 0;
    const r = act(startFight([me(), foe('a', [1, 0])], { stage: stageOf() }), { kind: 'kick', target: 'a' }, { ...half, pit });
    assert.ok(r.fight.fighters.a.down); assert.equal(outcomeOf(r.fight), 'won');
    const g = act(startFight([me(), foe('g', [1, 0], {}, 'great')], { stage: stageOf() }), { kind: 'kick', target: 'g' }, { ...half, pit: () => false });
    assert.deepEqual(g.fight.fighters.g.at, [2, 0]);
});
test('a barrel: easier to hit, takes the next one with it, throws what is near, sets the grass alight and a dead tree over', () => {
    const stage = stageOf({ barrels: [{ id: 'x', at: [6, 0] }, { id: 'y', at: [8, 0] }], snags: [{ id: 's', at: [6, 2] }] });
    const f = startFight([me(), foe('a', [7, 1]), foe('b', [20, 0])], { stage }), c = barrelChance(f, 'me', 'x');
    assert.equal(c.chance, 88);
    const r = act(f, { kind: 'attack', barrel: 'x' }, half);
    assert.equal(kinds(r).filter(k => k === 'blast').length, 2); assert.ok(kinds(r).includes('toppled'));
    assert.ok(r.fight.fighters.a.down); assert.ok(Object.keys(r.fight.stage.fire).length > 5); assert.deepEqual(r.fight.stage.barrels, []); assert.ok(!r.fight.fighters.b.down);
    assert.ok(!reachOf(f, 'me').has('6,0'), 'a barrel is walked round');
    const miss = act(f, { kind: 'attack', barrel: 'x' }, { ...half, rand: () => 0.95 }); assert.deepEqual(kinds(miss), ['shotAt']);
});
test('fire spreads, burns who stands in it as their turn begins, and burns out', () => {
    let f = startFight([me({ at: [20, 20] }), foe('a', [0, 0], { fixed: true, own: { ...foeOf('hollow', { id: 'q', at: [0, 0] }).own } })], { stage: stageOf() });
    f.stage.fire['0,0'] = 3;
    f = act(f, { kind: 'end' }, { ...half, rand: () => 0.1 }).fight; assert.equal(f.fighters.a.hp, 11);
    f = act(f, { kind: 'end' }, { ...half, rand: () => 0.1 }).fight; assert.ok(Object.keys(f.stage.fire).length > 1);
    for (let i = 0; i < 400 && Object.keys(f.stage.fire).length; i++) { const r = act(f, { kind: 'end' }, { ...half, rand: () => 0.1 }); if (r.refused) break; f = r.fight; }
    assert.ok(Object.keys(f.stage.fire).length + Object.keys(f.stage.burnt).length <= 90);
});
test('a dead tree goes over away from one, onto what is there', () => {
    const f = startFight([me(), foe('a', [4, 0])], { stage: stageOf({ snags: [{ id: 's', at: [1, 0] }] }) });
    const r = act(f, { kind: 'topple', snag: 's' }, half); assert.ok(r.fight.fighters.a.hp <= 4); assert.deepEqual(r.fight.stage.snags, []);
});
test('what they are about to do is seen, and is dodged — or it lands, on whoever is there', () => {
    let f = startFight([me({ at: [0, 0] }), foe('a', [1, 0])], { stage: stageOf() });
    f = act(f, { kind: 'end' }, half).fight;
    for (const a of foeTurn(f)) { const r = act(f, a, { ...half, rand: () => 0.99 }); if (!r.refused) f = r.fight; }
    assert.equal(whoseTurn(f).id, 'me'); assert.ok(f.fighters.a.plan.some(c => c[0] === 0 && c[1] === 0));
    const stay = act(f, { kind: 'end' }, half).fight; assert.equal(foeTurn(stay)[0].kind, 'strike');
    assert.ok(act(stay, { kind: 'strike' }, half).fight.fighters.me.hp < 30);
    const gone = act(act(f, { kind: 'move', to: [-3, 0] }, half).fight, { kind: 'end' }, half).fight, r = act(gone, { kind: 'strike' }, half);
    assert.equal(r.events[0].hits, 0); assert.equal(r.fight.fighters.me.hp, 30);
});
test('a thousand fights fought at random come to an end, and nobody stands where nobody can', () => {
    let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647, won = { won: 0, lost: 0 };
    for (let n = 0; n < 1000; n++) {
        const world = { rand, dry: () => true, pit: (x, z) => x === 3 && z === 3, blocked: (x, z) => Math.abs(x) > 12 || Math.abs(z) > 12 || (x === 3 && z === 3) };
        let f = startFight([me(), foe('a', [5, 0]), foe('b', [6, 3]), foe('g', [8, 1], {}, 'great')], { stage: stageOf({ barrels: [{ id: 'x', at: [5, 2] }, { id: 'y', at: [7, 0] }], snags: [{ id: 's', at: [4, 1] }] }) });
        for (let t = 0; t < 600 && !outcomeOf(f); t++) {
            const w = whoseTurn(f); let todo;
            if (w.down) todo = [{ kind: 'end' }];
            else if (w.side === 'us') { const near = Object.values(f.fighters).filter(o => o.side === 'them' && !o.down).sort((p, q) => Math.hypot(p.at[0] - w.at[0], p.at[1] - w.at[1]) - Math.hypot(q.at[0] - w.at[0], q.at[1] - w.at[1]))[0]; todo = [{ kind: 'kick', target: near.id }, ...f.stage.barrels.slice(0, 1).map(b => ({ kind: 'attack', barrel: b.id })), { kind: 'attack', target: near.id, part: 'torso' }, { kind: 'end' }]; }
            else todo = foeTurn(f, world);
            while (todo.length) { const a = todo.shift(), r = act(f, a, world); if (r.refused) continue; f = r.fight; for (const o of Object.values(f.fighters)) if (!o.down) assert.ok(!world.blocked(...o.at), o.id + ' ' + o.at); if (outcomeOf(f)) break; if (a.kind !== 'end' && whoseTurn(f).down) todo = [{ kind: 'end' }]; else if (a.kind === 'strike') todo = foeTurn(f, world); }
        }
        assert.ok(outcomeOf(f)); won[outcomeOf(f)]++;
    }
    console.log('played at random:', won);
});
test('each lamp of the Twin and the Echo leaves one with something that exists', async () => {
    const { GIFTS } = await import('../src/isle/puzzles.js'), { THINGS } = await import('../src/things.js');
    assert.deepEqual(Object.keys(GIFTS), ['twin', 'echo']);
    for (const g of Object.values(GIFTS)) for (const id of Object.keys(g.gives.things)) assert.ok(THINGS[id], id);
});
