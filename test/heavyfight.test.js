// The heavy weapons lent for a fight (heavyfight.js): sure to land, each in its own way, and never more than was lent.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startFight, foeOf, act, foeTurn, whoseTurn } from '../src/combat.js';
import { stageOf } from '../src/stage.js';
const me = (more = {}) => ({ id: 'me', name: 'Me', side: 'us', at: [0, 0], hp: 30, most: 30, ap: 0, apMost: 20, seq: 99, might: 2, wits: 1, skill: { melee: 2, aim: 4 }, weapon: 'pistol', ammo: 20, arms: ['pistol'], shots: { rounds: 20 }, bandages: 0, armour: { dt: 0, dr: 0 }, guard: 0, hurt: {}, down: false, ...more });
const foe = (id, at, kind = 'hollow') => foeOf(kind, { id, at }), half = { rand: () => 0.5 };
const fight = (kit, foes, more) => startFight([me(more), ...foes], { stage: stageOf({ kit }) });
const use = (f, weapon, to, world = half) => act(f, { kind: 'heavy', weapon, to }, world);

test('a railgun goes through all in its line, and a wall — and there are only so many shots', () => {
    const f = fight({ railgun: 1 }, [foe('a', [5, 0]), foe('b', [9, 0]), foe('c', [5, 3])]), r = use(f, 'railgun', [3, 0], { ...half, blocked: (x) => x === 7 });
    assert.ok(r.fight.fighters.a.down && r.fight.fighters.b.down && !r.fight.fighters.c.down);
    assert.equal(use(r.fight, 'railgun', [5, 3]).refused, 'none left'); assert.equal(use(f, 'rocket', [5, 3]).refused, 'nobody');
});
test('a rocket: not at one\u2019s feet, not through a wall; all within its blast', () => {
    const f = fight({ rocket: 2 }, [foe('a', [8, 0]), foe('b', [9, 1]), foe('c', [14, 0])]);
    assert.equal(use(f, 'rocket', [2, 0]).refused, 'too close'); assert.equal(use(f, 'rocket', [8, 0], { ...half, blocked: (x) => x === 4 }).refused, 'no clear shot');
    const r = use(f, 'rocket', [8, 0]); assert.ok(r.fight.fighters.a.down && r.fight.fighters.b.down); assert.equal(r.fight.fighters.c.hp, 14);
});
test('a mortar goes over a wall, and comes down as the next round begins', () => {
    const f = fight({ mortar: 1 }, [foe('g', [10, 0], 'turret')]), r = use(f, 'mortar', [10, 0], { ...half, blocked: (x) => x === 4 });
    assert.equal(r.fight.fighters.g.hp, 16); assert.equal(r.fight.stage.coming.length, 1);
    let n = act(r.fight, { kind: 'end' }, { ...half, blocked: (x) => x === 4 }).fight; n = act(n, { kind: 'end' }, half).fight; assert.ok(n.fighters.g.down); assert.equal(n.stage.coming.length, 0);
});
test('an EMP: machines only, and one still up misses its turn', () => {
    const f = fight({ emp: 1 }, [foe('d', [8, 0], 'drone'), foe('s', [9, 0], 'strider'), foe('h', [8, 1])]), r = use(f, 'emp', [8, 0]);
    assert.equal(r.fight.fighters.h.hp, 14); assert.ok(r.fight.fighters.s.hp < 100); let n = act(r.fight, { kind: 'end' }, half).fight;
    while (whoseTurn(n).id !== 's') n = act(n, { kind: 'end' }, half).fight;
    assert.deepEqual(foeTurn(n), [{ kind: 'end' }]); assert.equal(act(n, { kind: 'end' }, half).fight.fighters.s.stun, 0);
});
test('a gravity well makes one heap of them, and leaves us be', () => {
    const f = fight({ gravity: 1 }, [foe('a', [10, 5]), foe('b', [14, 0]), foe('c', [6, 0]), foe('d', [10, -5])]), F = use(f, 'gravity', [10, 0]).fight.fighters;
    for (const id of 'abcd') assert.ok(Math.hypot(F[id].at[0] - 10, F[id].at[1]) <= 1.5, id + F[id].at); assert.deepEqual(F.me.at, [0, 0]); assert.equal(new Set('abcd'.split('').map(i => F[i].at + '')).size, 4);
});
test('charges wait to be set off; a sentry fires as each round begins, and is walked round', () => {
    let f = fight({ c4: 2, sentry: 1 }, [foe('a', [6, 0]), foe('b', [7, 9])]);
    f = use(f, 'c4', [5, 0]).fight; assert.equal(f.fighters.a.hp, 14); assert.ok(act(f, { kind: 'detonate' }, half).fight.fighters.a.down);
    assert.equal(use(f, 'sentry', [6, 0]).refused, 'out of range'); f = use(f, 'sentry', [1, 0]).fight;
    let n = f; do n = act(n, { kind: 'end' }, half).fight; while (n.round === 1); assert.ok(n.fighters.a.hp < 14);
    assert.equal(act(startFight([me(), foe('a', [6, 0])], { stage: stageOf() }), { kind: 'detonate' }, half).refused, 'nobody');
});
test('the Surveyor shows where its light goes, a wall stops it, and it hurts only who is there', () => {
    let f = fight({}, [foe('s', [12, 0], 'strider')]); f = act(f, { kind: 'end' }, half).fight;
    const open = foeTurn(f).find(a => a.kind === 'ready'), shut = foeTurn(f, { blocked: (x) => x === 5 }).find(a => a.kind === 'ready');
    assert.ok(open.beam && open.cells.some(c => c[0] === 0 && c[1] === 0)); assert.ok(!shut || !shut.cells.some(c => c[0] < 5));
    for (const a of foeTurn(f)) f = act(f, a, half).fight; f = act(f, { kind: 'move', to: [-1, 6] }, half).fight; f = act(f, { kind: 'end' }, half).fight; f = act(f, { kind: 'strike' }, half).fight; assert.equal(f.fighters.me.hp, 30);
});
