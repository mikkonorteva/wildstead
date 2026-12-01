// Building blocks (blocks.js): what a thing is when it is built with, how what is built is kept, and its halves.
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('blocks: every block is a thing one can carry — the same thing for a recipe and a wall — and each has its half', async () => {
    const { BLOCKS, HALF, blockOfThing } = await import('../src/blocks.js');
    const { THINGS, RECIPES } = await import('../src/things.js');
    const codes = new Set();
    for (const [id, b] of Object.entries(BLOCKS)) {
        const t = THINGS[b.thing];
        assert.ok(t, `${id}: its thing ${b.thing}`);
        assert.ok(t.tags.includes('block') && t.block === id, `${id}: ${b.thing} is marked as it`);
        assert.ok(/^[a-z]{2}$/.test(b.code) && !codes.has(b.code), `${id}: a code of its own`); codes.add(b.code);
        const half = THINGS[HALF + b.thing];
        assert.ok(half && half.half === b.thing && half.block === id && half.many, `${id}: its half`);
        assert.deepEqual(blockOfThing(b.thing), { id, half: false }); assert.deepEqual(blockOfThing(HALF + b.thing), { id, half: true });
    }
    // what a felled tree gives is a log to build with, and still wood to burn and make with
    assert.equal(THINGS.oak.block, 'oaklog'); assert.ok(THINGS.oak.tags.includes('wood'));
    assert.ok(RECIPES.some(r => r.needs.some(n => n.tag === 'wood')), 'wood is still wood in a recipe');
    // the worked ones are made of what is found
    for (const id of ['cutstone', 'brick', 'bale', 'glassblock', 'sheetmetal']) assert.ok(RECIPES.some(r => r.makes === id), `${id} can be made`);
    assert.equal(blockOfThing('wood'), null, 'firewood is not a block');
});

test('blocks: a whole one is eight halves, and back — nothing lost, an eighth of the weight each', async () => {
    const { splitBlock, joinHalves, blank, hand, countOf, weightOf } = await import('../src/sheet.js');
    let s = blank(); hand(s, 'oak', 2);
    const split = splitBlock(s, 'oak');
    assert.equal(countOf(split, 'oak'), 1); assert.equal(countOf(split, 'half.oak'), 8);
    assert.equal(splitBlock(blank(), 'oak'), null, 'none to split');
    assert.equal(splitBlock(s, 'wood'), null, 'not a block');
    const joined = joinHalves(split, 'oak');
    assert.equal(countOf(joined, 'oak'), 2); assert.equal(countOf(joined, 'half.oak'), 0);
    const seven = JSON.parse(JSON.stringify(split)); hand(seven, 'half.oak', -1);
    assert.equal(joinHalves(seven, 'oak'), null, 'seven do not make one');
    assert.ok(Math.abs(weightOf('half.rubble') * 8 - weightOf('rubble')) < 1e-9);
});

test('blocks: what is built is kept short, read back the same — and what is not sound, or overlaps, is left out', async () => {
    const { packBuilt, soundBuilt, cellsOf, whyNotBlock, BUILD } = await import('../src/blocks.js');
    const list = [{ x: 0, y: 0, z: 0, block: 'stone', size: 2, axis: 0 }, { x: -6, y: 4, z: 10, block: 'oaklog', size: 2, axis: 2 }, { x: 3, y: 1, z: -5, block: 'glass', size: 1, axis: 0 }];
    const packed = packBuilt(list);
    assert.ok(packed.length < 60, packed);
    assert.deepEqual(soundBuilt(packed), list);
    assert.deepEqual(soundBuilt('b1'), []); assert.deepEqual(soundBuilt(packBuilt([])), []);
    for (const bad of [null, 42, 'nonsense', 'b1|0,0,0,zz,2', 'b1|1,0,0,st,2', 'b1|0,0,0,st,3', 'b1|zzzz,0,0,st,1']) assert.deepEqual(soundBuilt(bad), [], String(bad));
    assert.equal(soundBuilt('b1|0,0,0,st,2;1,1,1,gl,1').length, 1, 'a half inside a whole one: the first stands');
    assert.equal(cellsOf({ x: 0, y: 0, z: 0, size: 2 }).length, 8); assert.equal(cellsOf({ x: 0, y: 0, z: 0, size: 1 }).length, 1);
    const many = 'b1|' + Array.from({ length: BUILD.most + 50 }, (_, i) => `${((i % 60) * 2).toString(36)},0,${(Math.floor(i / 60) * 2).toString(36)},st,2`).join(';');
    assert.equal(soundBuilt(many).length, BUILD.most, 'no more than so many a person');
    // where one may go
    const taken = new Set(cellsOf(list[0]));
    assert.equal(whyNotBlock({ x: 0, y: 2, z: 0, block: 'stone', size: 2 }, { taken }), null, 'on top of another');
    assert.match(whyNotBlock({ x: 1, y: 1, z: 1, block: 'glass', size: 1 }, { taken }), /built there/);
    assert.match(whyNotBlock({ x: 1, y: 0, z: 0, block: 'stone', size: 2 }, { taken }), /whole metres/);
    assert.match(whyNotBlock({ x: 0, y: -2, z: 0, block: 'stone', size: 2 }, { solid: (x, y) => y < 0 }), /ground/);
    assert.match(whyNotBlock({ x: 40, y: 0, z: 0, block: 'stone', size: 2 }, { from: [0, 0, 0] }), /reach/);
    assert.match(whyNotBlock({ x: 0, y: 0, z: 0, block: 'stone', size: 2 }, { ok: () => 'Not on the lane.' }), /lane/);
    assert.match(whyNotBlock({ x: 0, y: 0, z: 0, block: 'nothing', size: 2 }), /Not something/);
});
