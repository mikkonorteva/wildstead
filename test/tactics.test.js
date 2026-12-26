import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blank, hand } from '../src/sheet.js';
import { WEAPONS, act, spentFromBag, chanceOf, damageRange, fighterOf, foeOf, foeTurn, kickPreview, reachOf, skillPreview, startFight, whoseTurn } from '../src/combat.js';
import { stageOf } from '../src/stage.js';
import { SKILLS, intent } from '../src/tactics.js';
import { DRILLS } from '../src/isle/lands.js';

const enemy = (x, z = 0, id = 'a', kind = 'hollow') => foeOf(kind, { id, at: [x,z] });
function player(weapon = 'pistol') {
    const s = blank();
    if (weapon !== 'fists') hand(s, weapon, 1);
    if (WEAPONS[weapon].ammo) hand(s, WEAPONS[weapon].ammo, 12);
    return fighterOf(s, { id: 'me', at: [0,0], weapon });
}
const start = (foes, weapon, roles = {}, stage = stageOf()) =>
    startFight([player(weapon), ...foes], { first: 'me', stage, tactics: { roles } });
const end = { kind: 'end' };
function play(fight, action, world = {}) {
    const before = JSON.stringify(fight);
    const result = act(fight, action, { rand: () => 0.6, ...world });
    assert.equal(result.refused, undefined, JSON.stringify(action) + ' ' + result.refused);
    assert.equal(JSON.stringify(fight), before);
    return result;
}
const step = (f, action) => play(f, action).fight;
const enemies = f => foeTurn(f).reduce(step, f);

test('one free step, including after spending every AP, or along a longer path', () => {
    const f = start([enemy(5)]);
    assert.equal(f.fighters.me.ap, 8);
    assert.equal(reachOf(f, 'me').get('1,1').cost, 0);
    assert.equal(reachOf(f, 'me').get('3,1').cost, 2);
    assert.ok(act(f, { kind: 'move', to: [0,0] }).refused);
    const moved = step(f, { kind: 'move', to: [1,1] });
    assert.equal(moved.fighters.me.ap, 8);
    assert.equal(reachOf(moved, 'me').get('0,0').cost, 1);
    f.fighters.me.ap = 0;
    assert.equal(step(f, { kind: 'move', to: [-1,0] }).fighters.me.ap, 0);
    const me = player(); me.hurt.legs = true;
    const hurt = startFight([me, enemy(3)], { first: me.id, tactics: {} });
    assert.equal(reachOf(hurt,'me').get('1,0').cost, 2);
    const legacy = startFight([player(), enemy(3)], { first: 'me' });
    assert.equal(legacy.fighters.me.ap, 6);
    assert.equal(reachOf(legacy,'me').get('1,0').cost, 1);
    assert.ok(act(legacy, {kind:'react', mode:'brace'}).refused);
});

test('burst preview is the actual per-round roll. Damage range includes armour and distance', () => {
    const f = start([enemy(5,0,'a','great')], 'smg');
    const { chance } = chanceOf(f, 'me', 'a', 'torso');
    const action = { kind: 'attack', target: 'a', part: 'torso' };
    const misses = play(f, action, { rand: () => (chance + 0.1) / 100 });
    assert.equal(misses.events.filter(e => e.kind === 'missed' && e.chance === chance).length, 3);
    const [min,max] = damageRange(f.fighters.me, f.fighters.a, 'torso', 5);
    for (const [value,dmg] of [[0,min],[0.999,max]]) {
        let i = -1;
        const hits = play(f, action, { rand: () => [(chance-0.1)/100,0.99,value][++i % 3] });
        assert.equal(hits.events.filter(e => e.kind === 'hit' && e.dmg === dmg).length, 3);
    }
});

test('each weapon offers one contextual action. The host checks target, ammo, AP and held weapon', () => {
    assert.deepEqual(Object.keys(SKILLS).sort(), Object.keys(WEAPONS).sort());
    for (const weapon of Object.keys(WEAPONS)) {
        const f = start([enemy(1)], weapon);
        const plan = skillPreview(f, 'me', 'a');
        assert.equal(plan.name, SKILLS[weapon][0], weapon);
        const after = step(f, plan.action).fighters.me;
        if (weapon === 'spear') assert.equal(after.reaction, 'intercept');
        else {
            assert.equal(after.ap, 8 - plan.ap, weapon);
            if (plan.ammo) assert.equal(after.ammo, 12 - plan.ammo, weapon);
        }
        f.fighters.me.ap = 0;
        assert.equal(act(f, plan.action).refused, 'not enough points', weapon);
    }
    const f = start([enemy(3)], 'shotgun');
    assert.ok(act(f, {kind:'special', target:'a', weapon:'axe'}).refused);
    assert.ok(skillPreview(f,'me','me').refused);
    f.fighters.me.ammo = 0;
    assert.equal(skillPreview(f, 'me', 'a').refused, 'nothing to shoot');
});

test('a cone previews the same victims it pushes and cannot hit through a wall', () => {
    const f = start([enemy(3), enemy(3,1,'b'), enemy(-1,0,'c')], 'shotgun');
    const plan = skillPreview(f,'me','a');
    assert.deepEqual(plan.victims.map(o => o.id), ['b','a']);
    const after = play(f, plan.action);
    assert.deepEqual(after.events.filter(e => e.kind === 'thrown').map(e => e.at), ['b','a']);
    assert.deepEqual(after.fight.fighters.a.at,[5,0]);
    assert.deepEqual(after.fight.fighters.c.at,[-1,0]);
    assert.equal(skillPreview(after.fight, 'me', 'a').refused,'skill spent');
    assert.equal(skillPreview(f,'me','a',x => x===2).refused, 'no clear shot');
});

test('the kick preview predicts the actual fall and never moves the live victim', () => {
    const f = start([enemy(1)]), pit = x => x === 2;
    const preview = kickPreview(f, 'me', 'a', () => false, pit);
    assert.equal(preview.into,'pit');
    assert.deepEqual(f.fighters.a.at, [1,0]);
    const done = play(f, { kind: 'kick', target: 'a' }, { pit });
    assert.deepEqual(preview,done.events.find(e => e.kind === 'thrown'));
    assert.equal(done.fight.fighters.a.down,true);
});

test('an announced charge stays on its lane. Step aside and let it plough into a barrel', () => {
    const f = start([enemy(5,0,'a','great')], 'pistol', { a:'brute' }, stageOf({barrels:[{id:'b',at:[-4,0]}]}));
    const warned = enemies(step(f,end));
    assert.match(intent(warned.fighters.a), /Charge/);
    assert.equal(warned.fighters.a.guard, 0);
    assert.equal(warned.fighters.me.hp,25);
    const safe = step(warned, {kind:'move', to:[0,1]});
    const result = play(step(safe,end), {kind:'resolve'});
    assert.equal(result.fight.stage.barrels.length, 0);
    assert.equal(result.fight.fighters.me.hp,25);
    assert.ok(result.fight.fighters.a.hp < 48);
    const braced = step(step(warned, {kind:'react',mode:'brace'}), {kind:'resolve'});
    assert.equal(braced.fighters.me.hp,20);
    assert.deepEqual(braced.fighters.me.at,[0,0]);
});

test('a spear stops movement and prevents the attack, watch fires only within the chosen arc', () => {
    const f = start([enemy(5)],'spear');
    const guard = step(f,skillPreview(f,'me','a').action);
    const near = step(guard, {kind:'move', to:[1,0]});
    assert.ok(Math.hypot(...near.fighters.a.at) <= 2.5 && near.fighters.a.at[0] === 2);
    assert.ok(near.fighters.a.stopped);
    assert.ok(act(near,{kind:'ready',cells:[[0,0]]}).refused);
    assert.equal(whoseTurn(step(near,end)).id,'me');
    const watch = step(start([enemy(4)]),{kind:'watch',arc:[-1,0]});
    const walk = {kind:'move',to:[3,0]};
    assert.equal(step(watch,walk).fighters.me.ammo,12);
    watch.fighters.me.arc = [1,0];
    assert.equal(step(watch,walk).fighters.me.ammo,11);
});

test('a sidestep must stay clear, a counter triggers once, regular island melee gives warning', () => {
    const f = start([enemy(1)],'axe');
    const warned = enemies(step(f,end));
    assert.ok(warned.fighters.a.plan.length);
    assert.equal(warned.fighters.me.hp,25);
    for (const to of [[1,0],[2,2],[0.2,0],[0,0]]) assert.ok(act(warned,{kind:'react',mode:'dodge',to}).refused);
    const dodge = step(warned,{kind:'react',mode:'dodge',to:[-1,0]});
    const after = enemies(dodge);
    assert.equal(after.fighters.me.hp,25);
    assert.deepEqual(after.fighters.me.at,[-1,0]);
    const counter = enemies(step(warned,{kind:'react',mode:'counter'}));
    assert.ok(counter.fighters.a.hp < 14);
    assert.equal(counter.fighters.me.reaction,undefined);
});

test('the Grabber pulls towards itself. Burning pitch hits only the committed cells', () => {
    const f = start([enemy(4)],'pistol',{a:'hook'});
    const warned = enemies(step(f,end));
    assert.match(intent(warned.fighters.a), /Hook/);
    assert.deepEqual(enemies(step(warned,end)).fighters.me.at,[3,0]);
    const pitch = enemies(step(start([enemy(4)],'pistol',{a:'spitter'}),end));
    const moved = step(pitch,{kind:'move',to:[1,1]});
    const after = play(step(moved,end),{kind:'resolve'},{ dry: () => true });
    assert.equal(after.fight.fighters.me.hp,25);
    assert.equal(Object.keys(after.fight.stage.fire).length,5);
});

test('shield cover breaks on an arm wound, rally lasts one turn and repair heals a machine', () => {
    const f = start([enemy(5),enemy(4,1,'b')],'pistol',{b:'shield'});
    const c = chanceOf(f,'me','a','torso');
    assert.ok(c.why.shield);
    f.fighters.b.hurt.arms = true;
    assert.ok(chanceOf(f,'me','a','torso').chance>c.chance);
    const shout = start([enemy(6),enemy(7,1,'b')],'axe',{a:'caller'});
    const ordered = enemies(step(shout,end));
    const before = step(step(ordered,end),end);
    assert.equal(whoseTurn(before).id,'a');
    const boosted = enemies(before);
    assert.equal(boosted.fighters.b.ap,boosted.fighters.b.apMost+2);
    assert.equal(boosted.fighters.b.rallied,undefined);
    const bots = start([enemy(4,0,'a','drone'),enemy(4,1,'b','drone')],'pistol',{a:'medic'});
    bots.fighters.b.hp = 2;
    assert.equal(enemies(step(bots,end)).fighters.b.hp,7);
});

test('Breakyard starts with borrowed equipment for the party, without modifying personal inventory', () => {
    const d = DRILLS.find(d => d.id === 'yard');
    assert.equal(d.foes.length,d.roles.length);
    const a = player('rifle'), b = { ...player('axe'), id:'mate', at:[1,0] };
    const f = startFight([a,b,enemy(4)],{first:'me',stage:stageOf(),tactics:{loan:d.loan}});
    assert.deepEqual([a.weapon,b.weapon],['rifle','axe']);
    assert.equal(f.fighters.me.weapon,'shotgun');
    assert.equal(f.fighters.mate.loan,true);
    const pistol = step(f,{kind:'wield',weapon:'pistol'});
    assert.equal(pistol.fighters.me.ammo,24);
    assert.equal(pistol.fighters.me.ap,6);
    assert.equal(pistol.fighters.mate.ammo,8);
    assert.deepEqual(spentFromBag(pistol.fighters.me), {});
    assert.equal(spentFromBag(a).rifle_rounds, 12);
});
