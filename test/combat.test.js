import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PARTS, WEAPONS, ARMOUR, FOES, fighterOf, foeOf, weaponOf, startFight, whoseTurn, reachOf, chanceOf, act, foeTurn, outcomeOf, coverOf } from '../src/combat.js';
import { blank, hand, THINGS, RECIPES } from '../src/sheet.js';

const person = (abilities = {}, carry = []) => { const s = blank(); Object.assign(s.abilities, abilities); for (const [id, n] of carry) hand(s, id, n); return s; };
const rolls = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };   // a die that falls as it is told
const nowhere = () => false;

test('what one fights with is what one carries — and the numbers come from the sheet', () => {
    for (const id of Object.keys(WEAPONS)) if (id !== 'fists') { assert.ok(THINGS[id]?.tags.includes('weapon'), id); assert.ok(RECIPES.some(r => r.makes === id && !r.id.startsWith('mend_')) !== !!THINGS[id].found, id + ' is made here, or found — not both'); if (WEAPONS[id].ammo) assert.ok(THINGS[WEAPONS[id].ammo]?.many, id + ': ' + WEAPONS[id].ammo); }
    for (const id of ['pistol', 'shotgun', 'carbine', 'rifle', 'smg']) assert.ok(THINGS[id].found && RECIPES.filter(r => r.makes === id).every(r => r.id === 'mend_' + id && r.needs.some(n => n.id === 'rusted_' + id)), id + ': not made in a village — only mended, from one found');
    for (const id of Object.keys(ARMOUR)) assert.ok(THINGS[id]?.tags.includes('armour'), id);
    assert.equal(RECIPES.find(r => r.makes === 'bolts').n, 6, 'bolts come six to a making');
    assert.equal(weaponOf(person()), 'fists');
    assert.equal(weaponOf(person({}, [['club', 1], ['axe', 1]])), 'axe', 'the best of what one carries');
    assert.equal(weaponOf(person({}, [['crossbow', 1], ['club', 1]])), 'club', 'a crossbow with no bolts is no use');
    assert.equal(weaponOf(person({}, [['crossbow', 1], ['bolts', 3], ['club', 1]])), 'crossbow');
    const f = fighterOf(person({ grit: 4, deft: 3, wits: 5 }, [['plate', 1], ['padded', 1]]), { id: 'me', name: 'Me', at: [0, 0] });
    assert.deepEqual([f.hp, f.most, f.apMost, f.seq], [35, 35, 7, 13]);
    assert.equal(f.armour.of, 'plate', 'the better of what one wears');
});

test('a turn: points for steps — round a wall, not through it — and the order is by sequence', () => {
    const quick = fighterOf(person({ wits: 5, deft: 4 }), { id: 'quick', at: [0, 0] }), slow = fighterOf(person(), { id: 'slow', at: [5, 0] });
    const fight = startFight([slow, quick, foeOf('hollow', { id: 'h1', at: [10, 0] })]);
    assert.deepEqual(fight.order, ['quick', 'slow', 'h1']);
    assert.equal(whoseTurn(fight).id, 'quick');
    assert.equal(whoseTurn(fight).ap, 8);
    // a wall across x = 2, but for a gap at z = 4
    const wall = (x, z) => x === 2 && z !== 4;
    const reach = reachOf(fight, 'quick', { blocked: wall });
    assert.ok(!reach.has('3,0'), 'not through the wall');
    assert.equal(reach.get('3,4')?.cost, 6, 'round by the gap — and not across the corner of the wall: six steps');
    assert.equal(reach.get('8,0'), undefined, 'not further than one has points for');
    const moved = act(fight, { kind: 'move', to: [3, 4] }, { blocked: wall });
    assert.ok(moved.fight && whoseTurn(moved.fight).ap === 2 && moved.events[0].steps.length === 6);
    assert.ok(act(fight, { kind: 'move', to: [3, 0] }, { blocked: wall }).refused);
    // hurt legs: two points a step
    const lame = startFight([{ ...quick, hurt: { legs: true } }]);
    assert.equal(reachOf(lame, 'quick').get('2,0').cost, 4);
});

test('a blow and a shot: the chance said before, then the die — armour, the head, a critical, the bolts spent', () => {
    const me = fighterOf(person({ might: 4, deft: 4 }, [['axe', 1], ['crossbow', 1], ['bolts', 2]]), { id: 'me', at: [0, 0], weapon: 'axe' });
    const h = foeOf('hollow', { id: 'h', at: [1, 0] }), far = foeOf('hollow', { id: 'far', at: [6, 0] });
    let fight = startFight([me, h, far]);
    const body = chanceOf(fight, 'me', 'h', 'torso'), head = chanceOf(fight, 'me', 'h', 'head');
    assert.ok(body.chance > head.chance && head.ap === body.ap + 1, 'the head is harder, and costs a point more');
    assert.equal(body.chance, 40 + me.skill.melee * 7);
    assert.ok(chanceOf(fight, 'me', 'far', 'torso').refused, 'an axe does not reach six metres');
    // a hit on the head: the Hollow's head is what matters
    const hit = act(fight, { kind: 'attack', target: 'h', part: 'head' }, { rand: rolls(0, 0.99, 0) });   // (hits; no critical; the least damage)
    assert.equal(hit.events[0].kind, 'hit');
    assert.equal(hit.events[0].dmg, Math.round((WEAPONS.axe.dmg[0] + (4 - 2)) * FOES.hollow.head));
    assert.equal(whoseTurn(hit.fight).ap, me.apMost - WEAPONS.axe.ap - 1);
    // a miss
    assert.equal(act(fight, { kind: 'attack', target: 'h', part: 'torso' }, { rand: rolls(0.99) }).events[0].kind, 'missed');
    // a critical on the legs: twice as much, and the legs hurt
    const crit = act(fight, { kind: 'attack', target: 'h', part: 'legs' }, { rand: rolls(0, 0, 0) });
    assert.ok(crit.events[0].crit && crit.fight.fighters.h.hurt.legs);
    // armour takes its threshold, then its share
    const armoured = { ...h, armour: { dt: 3, dr: 0.25 } };
    fight = startFight([me, armoured]);
    const blow = act(fight, { kind: 'attack', target: 'h', part: 'torso' }, { rand: rolls(0, 0.99, 0.999) });   // (hits; no critical; the most damage)
    assert.equal(blow.events[0].dmg, Math.round((WEAPONS.axe.dmg[1] + 2 - 3) * 0.75));
    // a shot: spends a bolt; out of range is refused; a wall in the way is refused
    const shooter = { ...me, weapon: 'crossbow', ammo: 1 };
    fight = startFight([shooter, far]);
    const wall = (x, z) => x === 3 && z === 0;
    assert.ok(chanceOf(fight, 'me', 'far', 'torso', { blocked: wall }).refused, 'no clear shot through a wall');
    const shot = act(fight, { kind: 'attack', target: 'far', part: 'torso' }, { rand: rolls(0, 0.99, 0) });
    assert.equal(shot.fight.fighters.me.ammo, 0);
    assert.ok(chanceOf(shot.fight, 'me', 'far', 'torso').refused, 'and with none left, no more shots');
    assert.ok(chanceOf(startFight([shooter, foeOf('hollow', { id: 'x', at: [40, 0] })]), 'me', 'x').refused, 'out of range');
    // never certain, never hopeless
    for (const part of Object.keys(PARTS)) { const c = chanceOf(startFight([{ ...me, skill: { melee: 40, aim: 0 } }, h]), 'me', 'h', part).chance; assert.ok(c >= 5 && c <= 95, part + ' ' + c); }
});

test('turns go round, what is not spent guards, the Hollow comes on — and a fight always ends', () => {
    const me = fighterOf(person({ might: 4, deft: 4, grit: 4 }, [['axe', 1]]), { id: 'me', at: [0, 0] });
    let fight = startFight([me, foeOf('hollow', { id: 'h1', at: [6, 0] }), foeOf('hollow', { id: 'h2', at: [6, 3] })]);
    const ended = act(fight, { kind: 'end' });
    assert.equal(ended.fight.fighters.me.guard, me.apMost, 'all of it kept as guard');
    assert.equal(whoseTurn(ended.fight).id, 'h1');
    // the Hollow's turn: to beside one, and strikes with what it has left
    const plan = foeTurn(ended.fight);
    assert.equal(plan[0].kind, 'move');
    assert.equal(plan[plan.length - 1].kind, 'end');
    let f = ended.fight;
    for (const a of plan) { const r = act(f, a, { rand: rolls(0.5) }); assert.ok(r.fight, JSON.stringify(a) + ' ' + JSON.stringify(r.refused)); f = r.fight; }
    assert.ok(Math.hypot(f.fighters.h1.at[0] - 0, f.fighters.h1.at[1] - 0) <= 1.5, 'beside me now');
    // whole fights, with dice of their own: always over, and the same for the same dice
    const play = (seed) => {
        let s = seed, x = startFight([fighterOf(person({ might: 4, deft: 4, grit: 4 }, [['axe', 1]]), { id: 'me', at: [0, 0] }), foeOf('hollow', { id: 'a', at: [5, 1] }), foeOf('hollow', { id: 'b', at: [4, -4] })]);
        const rand = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
        for (let n = 0; n < 400 && !outcomeOf(x); n++) {
            const who = whoseTurn(x), plan = who.side === 'them' ? foeTurn(x) : (() => {
                const prey = Object.values(x.fighters).filter(o => o.side === 'them' && !o.down)[0], c = chanceOf(x, 'me', prey.id, 'head');
                if (!c.refused && c.ap <= who.ap) return [{ kind: 'attack', target: prey.id, part: 'head' }];
                const reach = reachOf(x, 'me'), near = [...reach.values()].filter(r => r.cost).sort((p, q) => Math.hypot(p.at[0] - prey.at[0], p.at[1] - prey.at[1]) - Math.hypot(q.at[0] - prey.at[0], q.at[1] - prey.at[1]))[0];
                return near && Math.hypot(who.at[0] - prey.at[0], who.at[1] - prey.at[1]) > 1.5 ? [{ kind: 'move', to: near.at }, { kind: 'end' }] : [{ kind: 'end' }];
            })();
            for (const a of plan) { const r = act(x, a, { rand }); if (r.fight) x = r.fight; else { x = act(x, { kind: 'end' }, { rand }).fight; break; } if (outcomeOf(x)) break; }
        }
        return { outcome: outcomeOf(x), round: x.round, hp: x.fighters.me.hp };
    };
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) { const r = play(seed); assert.ok(r.outcome, 'over: ' + JSON.stringify(r)); assert.deepEqual(play(seed), r, 'the same dice, the same fight'); }
});

test('another weapon taken in hand: two points, and each kind of shot is counted on its own', async () => {
    const { armsOf, shotsLeft, WIELD } = await import('../src/combat.js');
    const s = person({ deft: 5 }, [['pistol', 1], ['rifle', 1], ['spear', 1], ['rounds', 3], ['rifle_rounds', 2]]);
    assert.deepEqual(armsOf(s).sort(), ['fists', 'pistol', 'rifle', 'spear']);
    let fight = startFight([fighterOf(s, { id: 'me', name: 'Me', at: [0, 0], weapon: 'pistol' }), foeOf('hollow', { id: 'h', at: [6, 0] })]);
    assert.equal(whoseTurn(fight).id, 'me');
    const had = whoseTurn(fight).ap;
    fight = act(fight, { kind: 'attack', target: 'h' }, { rand: rolls(0.99) }).fight;                 // a miss: a round gone
    assert.equal(act(fight, { kind: 'wield', weapon: 'crossbow' }).refused, 'not carried');
    assert.equal(act(fight, { kind: 'wield', weapon: 'pistol' }).refused, 'in hand already');
    const swapped = act(fight, { kind: 'wield', weapon: 'rifle' });
    assert.deepEqual(swapped.events.map(e => e.kind), ['wielded']);
    fight = swapped.fight;
    assert.equal(whoseTurn(fight).ap, had - WEAPONS.pistol.ap - WIELD);
    assert.equal(whoseTurn(fight).weapon, 'rifle');
    assert.equal(whoseTurn(fight).ammo, 2);
    assert.deepEqual({ rounds: shotsLeft(whoseTurn(fight)).rounds, rifle: shotsLeft(whoseTurn(fight)).rifle_rounds }, { rounds: 2, rifle: 2 });
    fight = act(fight, { kind: 'end' }).fight;
    while (whoseTurn(fight).id !== 'me') for (const a of foeTurn(fight)) { const done = act(fight, a); if (done.fight) fight = done.fight; }
    fight = act(fight, { kind: 'wield', weapon: 'fists' }).fight;
    assert.equal(whoseTurn(fight).ammo, null);
    assert.equal(shotsLeft(whoseTurn(fight)).rounds, 2, 'what was left is still there');
});

test('the machines of the Deep: a sentry gun stays where it is and shoots what it can see; a drone comes in close and welds', () => {
    const me = () => fighterOf(person({ deft: 3 }), { id: 'me', at: [0, 0] });
    const turn = (fight, id) => { let f = fight; while (whoseTurn(f).id !== id) f = act(f, { kind: 'end' }).fight; return f; };
    // the gun: in range, nothing in the way — it shoots, and does not move
    let f = turn(startFight([me(), foeOf('turret', { id: 't', at: [7, 0] })]), 't');
    let plan = foeTurn(f);
    assert.ok(!plan.some(a => a.kind === 'move'), 'a sentry gun does not walk');
    assert.equal(plan.filter(a => a.kind === 'attack').length, 1, 'five points: one burst');
    // a wall between: nothing to shoot at, and still it does not move
    const wall = (x, z) => x === 4 && z === 0;
    plan = foeTurn(f, { blocked: wall });
    assert.deepEqual(plan, [{ kind: 'end' }]);
    // out of its range: nothing
    f = turn(startFight([me(), foeOf('turret', { id: 't', at: [14, 0] })]), 't');
    assert.deepEqual(foeTurn(f), [{ kind: 'end' }]);
    // the drone: from across the room it flies in to its welder's reach, and welds with what it has left
    f = turn(startFight([me(), foeOf('drone', { id: 'd', at: [8, 0] })]), 'd');
    plan = foeTurn(f);
    assert.equal(plan[0].kind, 'move');
    assert.ok(plan.some(a => a.kind === 'attack'), 'it gets a weld in');
    for (const a of plan) { const r = act(f, a, { rand: rolls(0.1) }); assert.ok(r.fight, JSON.stringify(a) + ' ' + r.refused); f = r.fight; }
    assert.ok(f.fighters.me.hp < f.fighters.me.most, 'and it burns');
    assert.ok(Math.hypot(f.fighters.d.at[0], f.fighters.d.at[1]) <= FOES.drone.weapon.range, 'within its reach');
});

test('fighting together: two of us, each their own turn; one runs for it and the other fights on', () => {
    const a = fighterOf(person({ deft: 4, wits: 5 }, [['axe', 1]]), { id: 'pa', name: 'A', at: [0, 0] });
    const b = fighterOf(person({ deft: 3 }, [['club', 1]]), { id: 'pb', name: 'B', at: [1, 0] });
    let f = startFight([a, b, foeOf('hollow', { id: 'h', at: [6, 0] })]);
    const us = f.order.filter(id => id !== 'h');
    assert.equal(us.length, 2, 'both of us in the order');
    while (whoseTurn(f).id !== 'pb') f = act(f, whoseTurn(f).id === 'h' ? { kind: 'end' } : { kind: 'end' }).fight;
    const fled = act(f, { kind: 'flee' });
    assert.ok(fled.fight.fighters.pb.fled && fled.fight.fighters.pb.down);
    assert.equal(outcomeOf(fled.fight), null, 'A is still in it');
    assert.ok(fled.events.some(e => e.kind === 'fled' && e.who === 'pb'));
    // and the turns go round without B
    let g = fled.fight;
    for (let i = 0; i < 6; i++) { assert.notEqual(whoseTurn(g).id, 'pb'); g = act(g, { kind: 'end' }).fight; }
});

// After Jagged Alliance 2 and UFO (Mikko 26.12.2026)
const gunner = (more = {}) => ({ ...fighterOf(person({ deft: 4 }, [['pistol', 1], ['rounds', 20]]), { id: 'me', name: 'Me', at: [0, 0], weapon: 'pistol' }), seq: 99, ...more });
const hollowAt = (at, more = {}) => ({ ...foeOf('hollow', { id: 'h', at }), ...more });

test('aim: a point more for each ten in a hundred, three at the most', () => {
    const f = startFight([gunner(), hollowAt([6, 0])]), c = (aimed) => chanceOf(f, 'me', 'h', 'torso', { aimed });
    assert.equal(c(2).chance - c(0).chance, 20); assert.equal(c(2).ap - c(0).ap, 2); assert.deepEqual(c(9), c(3)); assert.deepEqual(c(-4), c(0));
});
test('cover: what stands beside the one shot at, on the side it is shot at from — and none for one as tall as a house', () => {
    const f = startFight([gunner(), hollowAt([6, 0])]), wall = (x, z) => x === 5 && z === 0, behind = (x, z) => x === 7 && z === 0;
    const at = (fight, blocked) => coverOf(fight, [0, 0], fight.fighters.h, blocked);
    assert.ok(at(f, wall)); assert.ok(!at(f, behind)); assert.ok(!at(f, nowhere));
    assert.ok(!at(startFight([gunner(), hollowAt([6, 0], { kind: 'strider' })]), wall));
});
test('a good hit on the legs or the arms always hurts them, and hurt arms drop what they were raised for', () => {
    const f = startFight([gunner(), hollowAt([3, 0], { plan: [[2, 0]], hp: 14, most: 14 })]);
    const r = act(f, { kind: 'attack', target: 'h', part: 'arms', aimed: 1 }, { rand: rolls(0, 0.99, 0.99) });
    assert.ok(r.fight.fighters.h.hurt.arms && !r.fight.fighters.h.down); assert.equal(r.fight.fighters.h.plan, null); assert.equal(r.events.find(e => e.kind === 'hit').lamed, 'arms');
});
test('keeping watch: it ends the turn, shoots at whoever comes near, and only as often as was paid for', () => {
    const f = startFight([gunner(), hollowAt([12, 0], { hp: 200, most: 200 })]), w = act(f, { kind: 'watch' }, { rand: () => 0 });
    const shots = w.fight.fighters.me.watch, was = w.fight.fighters.me.ammo; assert.ok(shots >= 1); assert.equal(whoseTurn(w.fight).id, 'h');
    let n = w.fight, events = []; for (const a of foeTurn(n)) { const d = act(n, a, { rand: () => 0 }); if (d.refused) continue; n = d.fight; events.push(...d.events); if (whoseTurn(n).id !== 'h') break; }
    const fired = events.filter(e => e.watching); assert.ok(fired.length >= 1 && fired.length <= shots); assert.ok(n.fighters.me.ammo >= was - shots);
    assert.ok(events.findIndex(e => e.kind === 'moved') < events.findIndex(e => e.watching), 'it is seen to come before it is shot at');
    assert.equal(act(startFight([gunner({ weapon: 'fists' }), hollowAt([6, 0])]), { kind: 'watch' }, {}).refused, 'not by hand');
});
test('one shot down on its way stops there, and its turn goes on to the next', () => {
    const f = startFight([gunner(), hollowAt([9, 0], { hp: 1 })]), w = act(f, { kind: 'watch' }, { rand: () => 0 }).fight;
    const go = foeTurn(w).find(a => a.kind === 'move'), r = act(w, go, { rand: () => 0 });
    assert.ok(r.fight.fighters.h.down); assert.notDeepEqual(r.fight.fighters.h.at, go.to); assert.equal(outcomeOf(r.fight), 'won');
});
