import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THIEF, shinyOf, soundNest, nestWith, heldIn, mayCome, legsOf, thiefOf, thiefStep, run, shoo, scatter, poseState } from '../src/thief.js';
import { blank } from '../src/sheet.js';
import { poseOf } from '../src/animals.js';

const seq = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

test('it takes the shiny things — never what one holds, never what the story turns on — and food when there is nothing else', () => {
    const s = blank();
    assert.equal(shinyOf(s), null, 'nothing it likes');
    s.goods.berries = 3;
    assert.equal(shinyOf(s), 'berries', 'something to eat, then');
    s.bag.push('lantern', 'compass');
    assert.equal(shinyOf(s, { held: 'compass' }), 'berries', 'not the lantern, not what is in hand');
    assert.equal(shinyOf(s), 'compass');
    s.goods.scrap = 2;
    for (let i = 0; i < 20; i++) assert.ok(['compass', 'scrap'].includes(shinyOf(s, { rand: seq(i + 1) })));
});

test('the nest keeps what it took, made sound; it comes first after a while out, then seldom, and not when its nest is full', () => {
    let n = soundNest(null);
    assert.deepEqual(n, { took: [], at: 0, back: 0 });
    assert.equal(mayCome(n, { out: 10 }), false);
    assert.equal(mayCome(n, { out: THIEF.first }), true);
    n = nestWith(n, 'compass', 1000); n = nestWith(n, 'compass', 2000); n = nestWith(n, 'scrap', 3000);
    assert.deepEqual(n.took, [['compass', 2], ['scrap', 1]]);
    assert.equal(heldIn(n), 3);
    assert.equal(mayCome(n, { now: 3000 + 60_000 }), false, 'not again so soon');
    assert.equal(mayCome(n, { now: 3000 + THIEF.again * 1000 }), true);
    for (let i = 0; i < THIEF.most; i++) n = nestWith(n, 'scrap', 3000);
    assert.equal(mayCome(n, { now: 3000 + THIEF.again * 2000 }), false, 'a full nest: it has enough to be getting on with');
    assert.deepEqual(soundNest({ took: [['nonsense', 2], ['scrap', -1], ['scrap', 2], ['scrap', 1]], at: 'x' }), { took: [['scrap', 3]], at: 0, back: 0 });
});

test('its way home zigzags, comes down where it can stand, and ends at its tree', () => {
    const legs = legsOf([0, 0], [120, 0], { rand: seq(3) });
    assert.ok(legs.length >= THIEF.legs[0] && legs.length <= THIEF.legs[1]);
    assert.deepEqual(legs.at(-1), [120, 0]);
    assert.ok(legs.slice(0, -1).some(p => Math.abs(p[1]) > 2), 'not a straight line');
    const dry = legsOf([0, 0], [120, 0], { rand: seq(3), free: (x, z) => z > 0 });
    assert.ok(dry.slice(0, -1).every(p => p[1] > 0));
});

// A run of it, a tenth of a second at a time: → what happened, in order (repeats left out).
function play(c, seconds, world, me) {
    const said = [];
    for (let t = 0; t < seconds && c.state !== 'gone'; t += 0.1) {
        const e = thiefStep(c, 0.1, { ...world, me: typeof me === 'function' ? me(c) : me });
        if (e) said.push(e);
        if (e === 'took') run(c, legsOf(c.at, world.nest.at, { rand: seq(9) }));
        if (said.at(-1) === 'home') break;
    }
    return said;
}

test('it lands by one, eyes the bag, takes, and is off — waiting for one each time it comes down — home to its tree', () => {
    const nest = { at: [100, 40], high: 3 }, c = thiefOf({ at: [28, 0] });
    let me = [0, 0];
    const said = play(c, 200, { nest }, (cr) => { if (cr.state === 'wait') { const d = Math.hypot(cr.at[0] - me[0], cr.at[1] - me[1]); me = [me[0] + (cr.at[0] - me[0]) / d * 0.6, me[1] + (cr.at[1] - me[1]) / d * 0.6]; } return me; });
    assert.equal(said[0], 'landed');
    assert.equal(said[1], 'took');
    assert.ok(said.includes('perched') && said.includes('off'));
    assert.equal(said.at(-1), 'home');
    assert.deepEqual(c.at.map(Math.round), nest.at);
    assert.equal(c.up, 3, 'up on its tree');
    scatter(c, me);
    assert.equal(c.state, 'away');
});

test('left behind, it gives one up and goes straight home; shooed before it takes, it goes', () => {
    const nest = { at: [100, 40], high: 3 }, c = thiefOf({ at: [28, 0] });
    const said = play(c, 400, { nest }, (cr) => (cr.state === 'come' || cr.state === 'eye' || cr.state === 'snatch' ? [0, 0] : [-200, -200]));
    assert.ok(said.includes('lost'));
    assert.equal(said.at(-1), 'home');
    const d = thiefOf({ at: [28, 0] });
    play(d, 3, { nest }, [0, 0]);
    assert.equal(d.state, 'eye');
    assert.equal(shoo(d, [0, 0]), true);
    assert.equal(d.state, 'away');
    assert.ok(d.to[0] > 28, 'away from one');
    const e = thiefOf({ at: [28, 0] }); play(e, 200, { nest }, [0, 0]);
    assert.equal(shoo(e, [0, 0]), false, 'it has it: a shout is nothing to it');
});

test('it is drawn as a crow is: flying, looking, pecking', () => {
    const c = thiefOf({ at: [28, 0] });
    assert.equal(poseState(c).state, 'fly');
    const p = poseOf(poseState(c));
    assert.equal(p.fold, 0, 'wings out');
    c.state = 'eye'; c.look = [0, 0]; c.up = 0;
    assert.equal(poseOf(poseState(c)).fold, 1);
});
