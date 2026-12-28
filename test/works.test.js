// What is dug, built, broken and thrown in a fight (works.js), and the island it was made for.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blank, hand } from '../src/sheet.js';
import { act, chanceOf, fighterOf, foeOf, foeTurn, outcomeOf, reachOf, startFight, whoseTurn, WEAPONS } from '../src/combat.js';
import { stageOf } from '../src/stage.js';
import * as W from '../src/works.js';
import { DRILLS } from '../src/isle/lands.js';

const foe = (x, z, id = 'a', kind = 'hollow') => foeOf(kind, { id, at: [x, z] });
function player(weapon = 'pistol', at = [0, 0]) { const s = blank(); hand(s, weapon, 1); if (WEAPONS[weapon].ammo) hand(s, WEAPONS[weapon].ammo, 30); return fighterOf(s, { id: 'me', at, weapon }); }
const stage = (more = {}) => stageOf({ works: {}, dig: true, boards: 3, ...more });
const start = (foes, { roles = {}, weapon = 'pistol', ...more } = {}) => startFight([player(weapon), ...foes], { first: 'me', stage: stage(more), tactics: { roles } });
const low = { rand: () => 0.3, blocked: (x, z) => Math.abs(x) > 14 || Math.abs(z) > 14 };
function did(f, action, world = low) { const r = act(f, action, world); assert.equal(r.refused, undefined, JSON.stringify(action) + ' ' + r.refused); return r; }
const step = (f, a, world) => did(f, a, world).fight, end = { kind: 'end' };
const theirs = (f, world = low) => { while (whoseTurn(f).side === 'them' && !outcomeOf(f)) for (const a of foeTurn(f, world)) { const r = act(f, a, world); if (!r.refused) f = r.fight; if (outcomeOf(f)) break; } return f; };

test('a trench, and its earth a bank on the far side; hard to hit in there, and dearer to leave', () => {
    let f = start([foe(9, 0)]);
    f = step(f, { kind: 'dig', to: [1, 0] });
    assert.equal(W.workAt(f, [1, 0]).k, 'trench'); assert.equal(W.workAt(f, [2, 0]).k, 'bank'); assert.equal(f.fighters.me.ap, f.fighters.me.apMost - W.DIG.ap);
    assert.ok(!reachOf(f, 'me').has('2,0')); assert.ok(act(f, { kind: 'dig', to: [1, 0] }).refused); assert.ok(act(f, { kind: 'dig', to: [3, 0] }).refused);
    const open = chanceOf(f, 'me', 'a').chance; f.fighters.a.at = [9, 1]; f.stage.works['9,1'] = { k: 'trench' };
    assert.equal(open - chanceOf(f, 'me', 'a').chance, W.SHELTER.trench);
    assert.equal(act(start([foe(5, 0)], { dig: false }), { kind: 'dig', to: [1, 0] }).refused, 'no digging here');
});
test('boards: as many as there are, and in the way', () => {
    let f = start([foe(9, 0)], { boards: 1 });
    f = step(f, { kind: 'board', to: [0, 1] }); assert.equal(f.stage.boards, 0); assert.ok(W.solidAt(f, [0, 1]));
    assert.equal(act(f, { kind: 'board', to: [1, 1] }).refused, 'none left');
});
test('a wall: shot over once it is broken, rubble when it is gone; a house loses its roof with half its walls', () => {
    const { works, house } = W.houseOf('h', 3, -2, 7, 2, [[3, 0]]), f = start([foe(12, 0)], { works, houses: [house] }), events = [], world = { rand: () => 0.9, blocked: () => false };
    assert.ok(chanceOf(f, 'me', 'a').refused); assert.equal(works['3,0'], undefined);
    f.fighters.a.at = [5, 0];
    for (const k of Object.keys(works)) if (f.stage.houses[0].roof) W.wear(f, k.split(',').map(Number), 99, world, e => events.push(e));
    assert.ok(events.some(e => e.kind === 'roof')); assert.ok(events.some(e => e.kind === 'harmed' && e.by === 'roof')); assert.equal(W.workAt(f, [3, -2]).k, 'rubble');
});
test('a grenade lies a round; kicked, it is theirs; and a trench keeps half of it out', () => {
    const f = start([foe(6, 0)], { roles: { a: 'bomber' } }), there = theirs(step(f, end));
    assert.equal(there.stage.bombs.length, 1); assert.equal(there.fighters.me.hp, there.fighters.me.most);
    const kicked = step({ ...there, stage: { ...there.stage, bombs: [{ ...there.stage.bombs[0], at: [1, 0] }] } }, { kind: 'punt', bomb: there.stage.bombs[0].id });
    assert.ok(kicked.stage.bombs[0].at[0] >= 5);
    const after = did(kicked, end); assert.ok(after.events.some(e => e.kind === 'harmed' && e.at === 'a')); assert.equal(after.fight.fighters.me.hp, after.fight.fighters.me.most);
    const hurt = (cell) => { const g = JSON.parse(JSON.stringify(f)), events = []; if (cell) g.stage.works['0,0'] = { k: 'trench' }; g.stage.bombs = [{ id: 'b', at: [1, 0], slot: 1, by: 'a' }]; W.burst(g, g.stage.bombs[0], { rand: () => 0.5, blocked: () => false }, e => events.push(e)); return events.find(e => e.kind === 'harmed' && e.at === 'me').dmg; };
    assert.ok(hurt(true) <= Math.ceil(hurt(false) / 2) + 1); assert.ok(hurt(true) > 0);
});
test('a bottle burns where it breaks, along a trench too; hurt, the one who holds it drops it', () => {
    const f = start([foe(6, 0)], { roles: { a: 'bottle' } }); let g = theirs(step(f, end));
    assert.ok(g.fighters.a.bottle); const lost = JSON.parse(JSON.stringify(g)); lost.fighters.a.plan = null;
    const events = []; W.dropped(lost, { rand: () => 0.5, blocked: () => false }, e => events.push(e)); assert.ok(events.some(e => e.kind === 'harmed' && e.at === 'a' && e.by === 'fire'));
    for (const x of [0, 1, 2, 3]) g.stage.works[`${x},3`] = { k: 'trench' };
    W.splash(g, [0, 3], { rand: () => 0.5, blocked: () => false }, () => {}); assert.ok(g.stage.fire['3,3']);
});
test('the great ones go through a wall; the others, shut out, pull at it', () => {
    const ring = W.wallsOf([[-2, -2, 3, -1], [-2, 2, 3, 3], [-2, -1, -1, 2], [2, -1, 3, 2]]);
    let f = theirs(step(start([foe(4, 0)], { works: ring }), end)); for (let i = 0; i < 2; i++) f = theirs(step(f, end));
    assert.ok(Object.values(f.stage.works).some(w => w.k === 'rubble' || w.hp < W.WALL));
    let g = start([foe(6, 0, 'a', 'great')], { works: ring }); for (let i = 0; i < 4 && !Object.values(g.stage.works).some(w => w.k === 'rubble'); i++) g = theirs(step(g, end));
    assert.ok(Object.values(g.stage.works).some(w => w.k === 'rubble'));
});
test('waves: not won till the last of them, and the next comes sooner when one is done with', () => {
    let f = startFight([player(), foe(9, 0), foe(9, 5, 'b')], { first: 'me', stage: stage({ waves: [{ round: 3, ids: ['a'] }, { round: 9, ids: ['b'] }] }), tactics: { roles: {} } });
    assert.equal(f.fighters.a, undefined); assert.equal(outcomeOf(f), null);
    f = step(f, end); assert.equal(f.round, 2); f = step(f, end); assert.equal(f.round, 3); assert.ok(f.fighters.a);
    f.fighters.a.down = true; f = theirs(f); while (f.round < 5) f = theirs(step(f, end)); assert.ok(f.fighters.b, 'round ' + f.round); f.fighters.b.down = true; assert.equal(outcomeOf(f), 'won');
});
for (const place of ['nightfall', 'stores']) test(`${place} is a place first: houses with doors and windows that one gets into, and nothing in the doorways`, () => {
    const d = DRILLS.find(o => o.id === place), at = (c) => d.works[c.join(',')];
    assert.ok(d.village && d.houses.length >= 6 && d.ways.length > 2 && d.scenery.length > 10); assert.equal(new Set(d.houses.map(h => h.id)).size, d.houses.length);
    for (const h of d.houses) {
        const cells = []; for (let x = h.x0; x <= h.x1; x++) for (let z = h.z0; z <= h.z1; z++) if (x === h.x0 || x === h.x1 || z === h.z0 || z === h.z1) cells.push([x, z]);
        const doors = cells.filter(c => !at(c)); assert.ok(doors.length && (h.id === 'stores.store' || cells.some(c => at(c)?.win)), h.id); if (h.id === 'stores.store') continue;   // (that one is boarded up)
        for (const [x, z] of doors) { const out = [x === h.x0 ? x - 1 : x === h.x1 ? x + 1 : x, z === h.z0 ? z - 1 : z === h.z1 ? z + 1 : z]; assert.ok(!at(out), h.id + ' ' + out); for (const s of d.scenery) assert.ok(Math.hypot(s[1] - x - 0.5, s[2] - z - 0.5) > 0.8, h.id + ': ' + s[0]); }
    }
});
test('Nightfall: everybody of it comes in some wave, and nobody waits in a wall', () => {
    const d = DRILLS.find(o => o.id === 'nightfall');
    assert.equal(d.waves.reduce((n, w) => n + w[1], 0), d.foes.length); assert.equal(d.roles.length, d.foes.length); assert.ok(d.houses.length && d.dig && d.boards);
    for (const e of DRILLS) for (const f of e.foes) assert.ok(!e.works[f.home.map(Math.floor).join(',')], f.id);
    for (const e of DRILLS) assert.ok(!e.works[e.front.map(Math.floor).join(',')], e.id);
});
