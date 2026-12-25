import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VAULTS, WALL, DEEP, vaultOf, freshState, heightAt, push, pressed, doorsOpen, dig, whyNotDig, light, standLevel, mow, spark, fireOf, firesLit, turn, beamOf, takeCell, putCell, drag, vaultFrom } from '../src/vault.js';
import { THINGS } from '../src/things.js';

test('vaults: each is a sound map — one stair, the door held by plates that are there, what it gives a thing', () => {
    for (const id of Object.keys(VAULTS)) {
        const v = vaultOf(id);
        assert.ok(v.start, `${id}: a stair`);
        assert.equal([...v.cells.values()].filter(c => c === 'E').length, 1);
        for (const [door, plates] of Object.entries(v.doors ?? {})) {
            assert.equal(v.cells.get(door), 'D', `${id}: ${door} is a door`);
            if (Array.isArray(plates)) for (const p of plates) assert.equal(v.cells.get(p), 'P', `${id}: ${p} is a plate`);
        }
        for (const t of Object.keys(v.gives.things ?? {})) assert.ok(THINGS[t], t);
    }
});

test('the Weighing Room: one’s own weight opens the door only while one stands there; the block, dug out and pushed, holds it', () => {
    const v = vaultOf('weighing');
    let s = freshState(v);
    assert.deepEqual(s.blocks, [[2, 10]]);
    assert.equal(heightAt(v, s, 6.5, 3.5), WALL, 'the door is shut');
    assert.ok(doorsOpen(v, s, [5.5, 6.5]).has('6,3'), 'standing on the plate, it opens');
    assert.equal(heightAt(v, s, 6.5, 3.5, [5.5, 6.5]), 0);
    assert.ok(!doorsOpen(v, s, [6.5, 4.5]).has('6,3'), 'stepped off it to go through: shut again');
    // the block cannot be had out of its corner until the earth is dug
    assert.ok(push(v, s, [2, 10], [0, -1]), 'a metre of room in its corner');
    assert.equal(push(v, push(v, s, [2, 10], [0, -1]), [2, 9], [0, -1]), null, 'then the earth: no');
    assert.match(whyNotDig(v, s, [2, 8], []), /shovel/);
    assert.equal(whyNotDig(v, s, [5, 8], ['spade']), 'Nothing there to dig.');
    for (const x of [1, 2, 3]) s = dig(v, s, [x, 8]);
    assert.equal(heightAt(v, s, 2.5, 8.5), 0, 'dug through');
    // north out of the corner, to the plate's row; then east onto it
    for (let i = 0; i < 4; i++) s = push(v, s, [2, 10 - i], [0, -1]);
    assert.deepEqual(s.blocks, [[2, 6]]);
    assert.equal(heightAt(v, s, 2.5, 6.5), 1, 'a block: a metre up');
    for (let i = 0; i < 3; i++) s = push(v, s, [2 + i, 6], [1, 0]);
    assert.deepEqual(s.blocks, [[5, 6]]);
    assert.ok(pressed(v, s).has('5,6'));
    assert.ok(doorsOpen(v, s).has('6,3'), 'held open, with nobody on it');
    // and what will not go: into a wall, out of the map
    assert.equal(push(v, s, [5, 6], [1, 1]), null, 'only straight');
    const corner = { ...s, blocks: [[1, 4]] };
    assert.equal(push(v, corner, [1, 4], [-1, 0]), null, 'into a wall');
    assert.equal(push(v, corner, [1, 4], [0, -1]), null, 'into a wall');
});

test('the Lamp Hall: lit in the order on the wall the door opens; out of order, all of it goes out; the sun is reached from the block', () => {
    const v = vaultOf('lamps');
    let s = freshState(v);
    for (const [k, g] of Object.entries(v.lamps)) assert.equal(v.cells.get(k), 'L', g);
    assert.deepEqual(Object.values(v.marks), v.order, 'what is cut in the wall is the order');
    // out of order
    let r = light(v, s, [6, 8]);
    assert.equal(r.said, 'wrong'); assert.deepEqual(r.state.lit, []);
    r = light(v, s, [2, 5]); assert.equal(r.said, 'lit');
    r = light(v, r.state, [11, 5]); assert.equal(r.said, 'wrong', 'the sun before the star'); assert.deepEqual(r.state.lit, [], 'and all out again');
    // in order
    for (const c of [[2, 5], [6, 8], [11, 5]]) { r = light(v, s, c); s = r.state; }
    assert.equal(r.said, 'done');
    assert.ok(doorsOpen(v, s).has('6,3'));
    assert.equal(light(v, s, [2, 5]).said, 'done');
    // the sun's brazier: on the ledge, two metres up — and the block can be had to the ledge's foot to climb
    assert.equal(standLevel(v, freshState(v), [11, 5]), 2);
    assert.equal(standLevel(v, freshState(v), [2, 5]), 0);
    assert.equal(heightAt(v, freshState(v), 10.5, 5.5), 2);
    let b = freshState(v);
    for (let x = 3; x < 9; x++) b = push(v, b, [x, 10], [1, 0]);
    for (let z = 10; z > 5; z--) b = push(v, b, [9, z], [0, -1]);
    assert.deepEqual(b.blocks, [[9, 5]], 'at the ledge\'s foot');
    assert.equal(push(v, b, [9, 5], [1, 0]), null, 'not up onto the ledge');
});

test('the Long Fuse: lit as it is, the bridge burns with the hay; a firebreak round its foot, and only the fuse takes the fire over', () => {
    const v = vaultOf('fuse'), at = 1e12;
    const run = (s, seconds) => { const fire = fireOf(v, s, at + seconds * 1000); const n = { ...s, fire }; return { ...n, lit: firesLit(v, n) }; };
    // lit as it is: the brazier lights — and the bridge is gone
    let s = spark(v, freshState(v), [3, 10], at);
    s = run(s, 200);
    assert.deepEqual(s.lit, ['sun'], 'the fire went over the fuse');
    assert.ok(s.fire.burnt.has('6,7') && s.fire.burnt.has('6,6'), 'and over the bridge');
    assert.equal(heightAt(v, s, 6.5, 6.5), DEEP, 'a bridge burnt is the chasm');
    assert.ok(doorsOpen(v, s).has('7,3'), 'the door is open — on the far side of nothing');
    // a stroke of the sickle round the bridge's foot first: the bridge stands, the fuse still takes it
    let f = mow(v, freshState(v), [6, 8]);
    assert.ok(f.mown.has('6,8') && f.mown.has('5,9') && !f.mown.has('6,10'), 'three metres square, of hay only');
    f = run(spark(v, f, [3, 10], at), 200);
    assert.deepEqual(f.lit, ['sun']);
    assert.ok(!f.fire.burnt.has('6,7') && !f.fire.burnt.has('6,6'), 'the bridge stands');
    assert.equal(heightAt(v, f, 6.5, 6.5), 0);
    // cut too wide, and the fire's way to the fuse is cut too: lit on the west side, it never gets there
    let w = mow(v, mow(v, freshState(v), [6, 8]), [6, 10]);
    w = run(spark(v, w, [3, 10], at), 200);
    assert.deepEqual(w.lit, [], 'the fuse never caught');
    // and what will not: no spark on stone, nor on what was cut, nor twice
    assert.equal(spark(v, freshState(v), [1, 11], at), null);
    assert.equal(spark(v, mow(v, freshState(v), [6, 8]), [6, 8], at), null);
    assert.equal(spark(v, spark(v, freshState(v), [3, 10], at), [4, 10], at), null);
    assert.equal(heightAt(v, freshState(v), 9.5, 6.5), DEEP, 'the chasm');
    assert.equal(heightAt(v, freshState(v), 8.5, 5.5), WALL, 'the bars');
});

test('the Mirror Gallery: straight down, the light is cold and only flickers; round through the lens and back by the same mirror, amber, it opens', () => {
    const v = vaultOf('mirrors');
    let s = freshState(v);
    assert.equal(beamOf(v, s).hit, 'cyan', 'as it stands: the first mirror sends it straight down — cold');
    assert.ok(!doorsOpen(v, s).has('6,3'));
    // all four turned
    for (const c of [[5, 8], [5, 5], [10, 5], [10, 8]]) s = turn(v, s, c);
    const b = beamOf(v, s);
    assert.equal(b.hit, 'amber');
    assert.ok(doorsOpen(v, s).has('6,3'));
    assert.equal(b.path.filter(([x, z]) => x === 5 && z === 8).length, 2, 'it meets the first mirror twice');
    assert.ok(b.path.some(([x, z]) => x === 10 && z === 7), 'through the lens');
    // one of them wrong, and the light goes into a wall
    const off = turn(v, s, [10, 5]);
    assert.equal(beamOf(v, off).hit, null);
    assert.equal(turn(v, s, [3, 3]), null, 'not a mirror');
});

test('Two Doors, One Cell: the cell opens the first door; the block, pushed out onto the plate, holds it while the cell goes in to the second', () => {
    const v = vaultOf('cells');
    let s = freshState(v);
    assert.equal(s.cell, '3,10');
    assert.ok(!doorsOpen(v, s).has('4,7') && !doorsOpen(v, s).has('2,3'));
    s = putCell(v, takeCell(v, s, [3, 10]), [10, 10]);
    assert.ok(doorsOpen(v, s).has('4,7'), 'the cell in the hall\'s relay: the first door');
    // the block out of the room, through the door, down to the plate's row, and onto the plate
    for (let z = 5; z < 9; z++) s = push(v, s, [4, z], [0, 1], [4.5, z - 0.5]);
    assert.deepEqual(s.blocks, [[4, 9]]);
    s = push(v, s, [4, 9], [1, 0]); s = push(v, s, [5, 9], [1, 0]);
    assert.deepEqual(s.blocks, [[6, 9]]);
    // the cell out of the relay: the plate holds the door
    s = takeCell(v, s, [10, 10]);
    assert.equal(s.cell, 'carried');
    assert.ok(doorsOpen(v, s).has('4,7'), 'held open by the block');
    assert.ok(!doorsOpen(v, s).has('2,3'));
    s = putCell(v, s, [2, 5]);
    assert.ok(doorsOpen(v, s).has('2,3'), 'the second door');
    // without the block: the cell taken, the door shuts
    let t2 = putCell(v, takeCell(v, freshState(v), [3, 10]), [10, 10]);
    t2 = takeCell(v, t2, [10, 10]);
    assert.ok(!doorsOpen(v, t2).has('4,7'));
    assert.equal(takeCell(v, t2, [3, 10]), null, 'carried already');
    assert.equal(putCell(v, t2, [5, 5]), null, 'not into the floor');
});

test('a block pulled: onto the square one stands on, one stepping back — not into a wall, not with nowhere to step back to', () => {
    const v = vaultFrom('t.drag', { rows: ['#######', '#.....#', '#..B..#', '#.....#', '#..E..#', '#######'], doors: {} }), s = freshState(v);
    const n = drag(v, s, [3, 2], [0, 1]);
    assert.deepEqual(n.blocks, [[3, 3]], 'toward one standing south of it');
    assert.equal(drag(v, s, [3, 2], [0, -1]), null, 'not north: one would stand against the wall, with nowhere to step back');
    assert.deepEqual(drag(v, s, [3, 2], [1, 0]).blocks, [[4, 2]], 'east: room behind');
    assert.equal(drag(v, n, [3, 3], [0, 1]), null, 'nowhere to step back: the wall behind (the stair is not floor to a block)');
    assert.equal(drag(v, s, [2, 2], [1, 0]), null, 'no block there');
});
