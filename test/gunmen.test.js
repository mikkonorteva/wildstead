// People with guns (gunmen.js), and what has become of always stepping out of the red (tactics, combat).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blank, hand } from '../src/sheet.js';
import { act, chanceOf, fighterOf, foeOf, foeTurn, outcomeOf, partingsOf, startFight, whoseTurn, WEAPONS } from '../src/combat.js';
import { stageOf } from '../src/stage.js';
import { cratesOf, shelterOf, wallsOf } from '../src/works.js';
import { DRILLS } from '../src/isle/lands.js';

const foe = (x, z, id = 'a', kind = 'leaver') => foeOf(kind, { id, at: [x, z] });
function player(weapon = 'pistol', at = [0, 0]) { const s = blank(); hand(s, weapon, 1); if (WEAPONS[weapon].ammo) hand(s, WEAPONS[weapon].ammo, 30); return fighterOf(s, { id: 'me', at, weapon }); }
const start = (foes, { roles = {}, works = {}, ...more } = {}) => startFight([player(), ...foes], { first: 'me', stage: stageOf({ works, dig: true, boards: 3, ...more }), tactics: { roles } });
const world = (r = 0.3) => ({ rand: () => r, blocked: (x, z) => Math.abs(x) > 16 || Math.abs(z) > 16 }), end = { kind: 'end' };
const step = (f, a, w = world()) => { const r = act(f, a, w); assert.equal(r.refused, undefined, JSON.stringify(a) + ' ' + r.refused); return r.fight; };

test('one step out of the red and it comes after one; a long way off and it cannot', () => {
    let f = start([foe(1, 0, 'a', 'hollow')]); for (const a of foeTurn(f = step(f, end))) f = step(f, a);
    assert.ok(f.fighters.a.plan); const back = step(step(f, { kind: 'move', to: [-1, 0] }), end), acts = foeTurn(back, world());
    assert.deepEqual(acts.map(a => a.kind), ['lower', 'move', 'attack', 'ready', 'end']);
    let hit = back; for (const a of acts) hit = step(hit, a, world(0.05)); assert.ok(hit.fighters.me.hp < f.fighters.me.hp);
    let miss = back; for (const a of acts) miss = step(miss, a, world(0.95)); assert.equal(miss.fighters.me.hp, f.fighters.me.hp, 'by chance, not for sure');
    const away = step(step(f, { kind: 'move', to: [-8, 0] }, world(0.95)), end); assert.ok(!foeTurn(away, world()).some(a => a.kind === 'attack'));
});
test('running from beside one of them: a swing at one’s back, once a round, and none for one careful step', () => {
    let f = start([foe(1, 0, 'a', 'hollow')]); assert.deepEqual(partingsOf(f, 'me', [[-1, 0]]), []); assert.deepEqual(partingsOf(f, 'me', [[-1, 0], [-2, 0]]), ['a']);
    const r = act(f, { kind: 'move', to: [-3, 0] }, world(0.05)); assert.ok(r.events.some(e => e.parting && e.kind === 'hit')); assert.ok(r.fight.fighters.me.hp < f.fighters.me.hp);
    f.fighters.a.stun = 1; assert.deepEqual(partingsOf(f, 'me', [[-1, 0], [-2, 0]]), []);
});
test('an aim that has been taken goes with one, and a wall stops it', () => {
    let f = start([foe(8, 0, 'a', 'hollow')], { roles: { a: 'gunner' }, works: wallsOf([[3, 4, 4, 9]]) }); f = step(f, end); for (const a of foeTurn(f, world())) f = step(f, a);
    assert.equal(f.fighters.a.orderType, 'aim'); const aside = step(f, { kind: 'move', to: [0, 3] }); assert.ok(aside.fighters.a.plan.some(c => c.join() === '0,3'), 'it moves with one');
    const shot = step(step(aside, end), { kind: 'resolve' }); assert.ok(shot.fighters.me.hp < f.fighters.me.hp);
});
test('people shoot at once, and nothing is painted on the ground first', () => {
    let f = step(start([foe(7, 0)]), end); const acts = foeTurn(f, world()); assert.ok(acts.some(a => a.kind === 'attack') && !acts.some(a => a.kind === 'ready'));
    for (const a of acts) f = step(f, a, world(0.05)); assert.ok(f.fighters.me.hp < f.fighters.me.most); assert.ok(!f.fighters.a.plan);
});
test('they go round to one’s open side, and what goes past one eats what one is behind', () => {
    const f = step(start([foe(8, 0)], { works: cratesOf([[1, 0], [1, 1], [1, -1]]) }), end), move = foeTurn(f, world()).find(a => a.kind === 'move'), odds = (c) => chanceOf({ ...f, fighters: { ...f.fighters, a: { ...f.fighters.a, at: c } } }, 'a', 'me').chance;
    assert.ok(shelterOf(f, [8, 0], f.fighters.me) > 0); if (move) assert.ok(odds(move.to) >= odds([8, 0]));
    let g = step(start([foe(8, 0)], { works: cratesOf([[1, 0]]) }), end); g = step(g, { kind: 'attack', target: 'me', part: 'torso' }, world(0.99)); assert.ok(g.stage.works['1,0'].hp < 9);
});
test('whoever sits still behind something gets a grenade, and the next of them waits for one to run', () => {
    const f = step(start([foe(8, 0, 'a', 'lobber'), foe(8, 3, 'b')], { works: cratesOf([[1, 0], [1, 1], [1, -1], [0, 1], [0, -1], [-1, 0]]) }), end); f.turn = f.order.indexOf('a'); f.fighters.a.ap = 3;
    assert.equal(foeTurn(f, world())[0].kind, 'lob'); let g = step(f, foeTurn(f, world())[0]); assert.equal(g.fighters.a.grenades, 1); assert.equal(g.stage.bombs.length, 1);
    g.turn = g.order.indexOf('b'); g.fighters.b.ap = g.fighters.b.apMost; assert.equal(foeTurn(g, world()).at(-1).kind, 'watch');
});
test('hurt enough, or the last of them: it is put down, and that is the end of it', () => {
    let f = step(start([foe(7, 0), foe(7, 4, 'b')]), end); f.fighters.a.hp = 3; f.turn = f.order.indexOf('a'); assert.equal(foeTurn(f, world())[0].kind, 'yield');
    f = step(f, { kind: 'yield' }); assert.ok(f.fighters.a.yielded && f.fighters.a.down); assert.equal(outcomeOf(f), null);
    f.turn = f.order.indexOf('b'); f.fighters.b.hp -= 1; assert.equal(foeTurn(f, world())[0].kind, 'yield'); const r = act(f, { kind: 'yield' }, world()); assert.equal(outcomeOf(r.fight), 'won');
    assert.ok(act(start([foe(7, 0)]), { kind: 'yield' }, world()).refused, 'not something that we do');
});
test('Safe Keeping: everybody of it comes, is a person, and has somewhere to stand; and it ends', () => {
    const d = DRILLS.find(o => o.id === 'stores'), g = d.ground, blocked = (x, z) => x < g.x0 - 3 || z < g.z0 - 3 || x > g.x1 + 3 || z > g.z1 + 3; assert.ok(d.waves.reduce((n, w) => n + w[1], 0) <= d.foes.length);
    for (const f of d.foes) { assert.ok(foeOf(f.kind, { id: f.id, at: [0, 0] }).people, f.kind); assert.ok(!d.works[f.home.map(Math.floor).join(',')], f.id); }
    let seed = 3; const w = { blocked, rand: () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296 };
    let f = startFight([{ ...player('smg', d.desk.map(Math.floor).map((v, i) => v + i)) }, ...d.foes.map(o => foeOf(o.kind, { id: o.id, at: o.home.map(Math.floor) }))], { first: 'me', stage: stageOf({ works: d.works, houses: d.houses, dig: true, boards: 3 }), tactics: { loan: d.loan, roles: {} } });
    assert.equal(f.fighters.me.weapon, 'smg'); assert.equal(f.fighters.me.ammo, 60);
    for (let n = 0; n < 600 && !outcomeOf(f); n++) { const id = whoseTurn(f).id; for (const a of f.fighters[id].side === 'us' ? [end] : foeTurn(f, w)) { const r = act(f, a, w); if (!r.refused) f = r.fight; if (outcomeOf(f) || whoseTurn(f).id !== id) break; } if (!outcomeOf(f) && whoseTurn(f).id === id) f = step(f, end, w); }
    assert.equal(outcomeOf(f), 'lost', 'one who does nothing is shot');
});
