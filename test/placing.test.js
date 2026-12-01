import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seedVillage, POND } from '../src/village.js';
import { PIECES, MOST, REACH, soundPlaced, outlineOf, solidsOf, whyNot, snap } from '../src/placing.js';
import { THINGS, RECIPES, blank, canMake, make, countOf } from '../src/sheet.js';

test('building: pieces are made of what was gathered, and go only where the village lets them', () => {
    const { net, plots, lane, landmarks } = seedVillage();
    // every piece is a thing one can carry and make
    for (const id of Object.keys(PIECES)) {
        assert.ok(THINGS[id]?.many && THINGS[id].tags.includes('place'), `${id} is carried in numbers, and is put down`);
        assert.ok(RECIPES.some(r => r.makes === id), `${id} can be made`);
    }
    // a fence is made of planks — of what was MADE, not of raw wood
    const s = blank();
    s.goods = { wood: 9 };
    const fence = RECIPES.find(r => r.makes === 'fencing');
    assert.equal(canMake(s, fence), false, 'logs are not planks');
    s.goods = { plank: 1, 'plank.pine': 1 };
    assert.equal(canMake(s, fence), true, 'any two planks do');
    const made = make(s, 'fencing', 20);
    assert.equal(countOf(made.sheet, 'fencing'), 1);
    assert.equal(countOf(made.sheet, 'plank') + countOf(made.sheet, 'plank.pine'), 0);

    // what was kept is made sound: unknown things, places past the edge and turns out of range do not come back
    assert.deepEqual(soundPlaced([['crate', 1.26, 2, 9], ['dragon', 0, 0, 0], ['crate', 9999, 0, 0], 'x', ['crate', NaN, 0, 0], ['fencing', 3, 4, -1]]), [['crate', 1.3, 2, 1], ['fencing', 3, 4, 7]]);
    assert.equal(soundPlaced(Array.from({ length: 200 }, (_, i) => ['crate', i % 50, 0, 0])).length, MOST);
    assert.equal(snap(1.26), 1.5);

    // open ground: somewhere that is no plot, not the lane, not the pond
    const mine = plots[0].id, c = (o) => o.reduce((a, p) => [a[0] + p[0] / o.length, a[1] + p[1] / o.length], [0, 0]);
    const world = (from, more = {}) => ({ net, plots, lane, landmarks, keep: [], mine, all: [], from, have: 0, ...more });
    const free = [60, 70];
    assert.equal(whyNot(['crate', ...free, 0], world([free[0] + 3, free[1]])), null, 'a crate on open ground');
    assert.match(whyNot(['crate', ...free, 0], world([free[0] + REACH + 2, free[1]])), /far/i);
    assert.match(whyNot(['crate', ...free, 0], world([free[0] + 0.3, free[1]])), /feet/i);
    assert.equal(whyNot(['firering', ...free, 0], world([free[0] + 0.3, free[1]])), null, 'what is walked through can be put down where one stands');
    assert.match(whyNot(['crate', ...free, 0], world([free[0] + 3, free[1]], { all: [['crate', free[0] + 0.2, free[1], 0]] })), /already/i);
    assert.match(whyNot(['crate', ...free, 0], world([free[0] + 3, free[1]], { have: MOST })), /take one back/i);
    assert.match(whyNot(['crate', ...free, 0], world([free[0] + 3, free[1]], { keep: [[free[0] + 1, free[1]]] })), /gather/i);
    // the pond, the lane, a gate, another's plot — and one's own
    assert.match(whyNot(['crate', ...POND.at, 0], world([POND.at[0] + 3, POND.at[1]])), /water/i);
    const mid = lane[Math.floor(lane.length / 2)];
    assert.match(whyNot(['crate', snap(mid[0]), snap(mid[1]), 0], world([mid[0] + 3, mid[1]])), /lane|gate/i);
    const other = plots.find(p => p.id !== mine), oc = c(other.outline), own = c(plots[0].outline);
    assert.match(whyNot(['crate', oc[0], oc[1], 0], world([oc[0] + 3, oc[1]])), /not yours/i);
    assert.equal(whyNot(['crate', own[0], own[1], 0], world([own[0] + 3, own[1]])), null, 'on one’s own plot');
    assert.match(whyNot(['crate', plots[0].gate[0], plots[0].gate[1], 0], world([plots[0].gate[0] + 3, plots[0].gate[1]])), /gate|lane/i);

    // what is in the way of walking: a fence turned a quarter lies the other way; a fire is walked through
    const solids = solidsOf([['fencing', 0, 0, 0], ['fencing', 10, 0, 2], ['firering', 20, 0, 0]]);
    assert.equal(solids.length, 2);
    assert.ok(solids[0].box[2] - solids[0].box[0] > 1.9 && solids[0].box[3] - solids[0].box[1] < 0.2, 'along x');
    assert.ok(solids[1].box[2] - solids[1].box[0] < 0.2 && solids[1].box[3] - solids[1].box[1] > 1.9, 'turned: along z');
    assert.equal(outlineOf(['crate', 5, 5, 0]).length, 4);
});
