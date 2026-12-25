import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seedVillage, POND, CRATER, LANTERN, CRAGS } from '../src/village.js';
import { LAND, landOf, soundLand, summed, changedLand, whyNotLand } from '../src/terrain.js';
import { STUFF, findAt } from '../src/ground.js';
import { THINGS, RECIPES } from '../src/sheet.js';
import { FOLK } from '../src/npcs.js';
import { walkOf } from '../src/core/walk.js';
import { SPOTS } from '../src/wild.js';

const village = seedVillage(), { net, plots, lane, landmarks } = village;
const fresh = () => landOf({ plots, lane, landmarks, pond: POND, flat: SPOTS.filter(s => s[1] !== 'crater' && s[1] !== 'relay').map(s => [s[2], s[3]]), mounds: [LANTERN], craters: [CRATER], crags: CRAGS });
const world = (land, more = {}) => ({ land, net, plots, lane, landmarks, keep: [], pieces: [], trees: [], from: null, mine: [], ...more });
// Open level ground to dig in: a cell nothing forbids, with room round it.
function openGround(land) {
    for (let z = LAND.z0 + 20; z < LAND.z0 + LAND.deep - 20; z++) for (let x = LAND.x0 + 20; x < LAND.x0 + LAND.wide - 20; x++)
        if ([-2, -1, 0, 1, 2].every(d => land.heightAt(x + d + 0.5, z + 0.5) === 0 && land.baseOf(x + d - LAND.x0, z - LAND.z0) === 0 && !whyNotLand([x + d, z], -1, world(land)))) return [x, z];
    return null;
}

test('under the grass: earth, then rock — dug down to the bedrock, each with its own tool', () => {
    const land = fresh(), at = openGround(land);
    assert.ok(at, 'there is open ground');
    const [X, Z] = at, ix = X - LAND.x0, iz = Z - LAND.z0;
    assert.equal(land.stuffAt(ix, iz, -1), 'soil', 'the top metre is earth');
    const kinds = []; for (let y = -1; y >= LAND.low; y--) kinds.push(land.stuffAt(ix, iz, y));
    const rockAt = kinds.indexOf('rock');
    assert.ok(rockAt >= 2 && rockAt <= 5 && kinds.slice(rockAt).every(k => k === 'rock') && kinds.slice(0, rockAt).every(k => k === 'soil'), 'earth over rock: ' + kinds.join(' '));
    assert.equal(land.stuffAt(-5, -5, 0), 'soil', 'past the land: earth');
    // a spade for earth, a pickaxe for rock
    assert.equal(whyNotLand(at, -1, world(land, { tools: ['spade'] })), null);
    assert.match(whyNotLand(at, -1, world(land, { tools: ['pickaxe'] })), /shovel/i);
    assert.match(whyNotLand(at, -1, world(land, { tools: [] })), /shovel/i);
    // dug by one person, a block at a time, remembering how deep
    let mine = [];
    for (let n = 0; n < -LAND.low; n++) {
        const top = land.topAt(X + 0.5, Z + 0.5);
        assert.equal(top.y, -1 - n);
        assert.ok(top.fresh, 'nobody was here before');
        assert.equal(whyNotLand(at, -1, world(land, { tools: [STUFF[top.stuff].tool] })), null);
        if (top.stuff === 'rock') assert.match(whyNotLand(at, -1, world(land, { tools: ['spade'] })), /pickaxe/i);
        mine = changedLand(mine, at, -1, { level: top.y });
        land.set(summed([mine]));
    }
    assert.equal(land.heightAt(X + 0.5, Z + 0.5), LAND.low);
    assert.deepEqual(mine, [[X, Z, LAND.low, LAND.low]]);
    assert.match(whyNotLand(at, -1, world(land, { tools: ['spade', 'pickaxe'] })), /bedrock/i);
    // one walks into a pit of a metre and hops out again; out of two there is no hopping
    land.set(summed([[[X, Z, -1], [X + 1, Z, -2]]]));
    const walk = walkOf(net, { terrain: land.heightAt });
    let body = { at: walk.start(X - 1.5, Z + 0.5) };
    for (let i = 0; i < 150; i++) body = walk.move(body, 2.3 / 60, 0, 1 / 60, {});
    assert.ok(body.at[0] > X + 1 && body.at[0] < X + 2 && body.at[1] === -2 && body.on === 'ground', 'down into it, to the bottom, against its far wall (' + body.at.map(v => v.toFixed(2)) + ')');
    for (let i = 0; i < 120; i++) body = walk.move(body, 2.3 / 60, 0, 1 / 60, { jump: i % 40 < 20 });
    assert.ok(body.at[0] < X + 2, 'two metres are not jumped: one digs a step');
});

test('what lies in the ground is there once: found by whoever digs first, not again when it is filled and dug', () => {
    const land = fresh(), [X, Z] = openGround(land);
    // the same for everyone, from the place alone
    assert.deepEqual(findAt(X, Z, -1, 'soil'), findAt(X, Z, -1, 'soil'));
    // a good deal of the ground is empty, some of it is not, and everything named exists
    const count = { soil: 0, under: 0, rock: 0, roots: 0, old: 0 }, seen = new Set(), N = 4000;
    for (let i = 0; i < N; i++) {
        const x = (i * 37) % 280 - 140, z = (i * 91) % 180 - 90;
        for (const [key, y, stuff] of [['soil', 3, 'soil'], ['under', -2, 'soil'], ['rock', -3, 'rock'], ['roots', -6, 'rock'], ['old', 1, 'old']]) {
            const f = findAt(x, z, y, stuff);
            if (!f) continue;
            count[key]++; seen.add(f.thing);
            assert.ok((f.thing === 'coins' || (THINGS[f.thing] && THINGS[f.thing].many)) && f.n >= 1 && f.says, f.thing);
        }
    }
    for (const [key, n] of Object.entries(count)) assert.ok(n > N * 0.05 && n < N * 0.6, `${key}: ${n} of ${N}`);
    assert.ok(count.old > count.rock && count.under > count.soil, 'the old stone is rich, and deep earth richer than a hillside');
    for (const id of ['pebble', 'potsherd', 'token', 'ore', 'fossil', 'geode', 'carving', 'core', 'wire']) assert.ok(seen.has(id), id + ' is somewhere');
    assert.ok([...Array(400)].some((_, i) => findAt(i, 7, 1, 'old')?.tells), 'a carving tells something');
    assert.ok(![...Array(400)].some((_, i) => findAt(i, 7, -2, 'soil')?.tells));

    // dug, filled in, dug again — by oneself, and by another
    const top = land.topAt(X + 0.5, Z + 0.5);
    assert.ok(top.fresh);
    let mine = changedLand([], [X, Z], -1, { level: top.y });
    land.set(summed([mine]));
    assert.ok(land.topAt(X + 0.5, Z + 0.5).fresh, 'the next metre down is untouched still');
    mine = changedLand(mine, [X, Z], 1);
    assert.deepEqual(mine, [[X, Z, 0, -1]], 'filled in — and remembered');
    land.set(summed([mine]));
    assert.equal(land.heightAt(X + 0.5, Z + 0.5), 0);
    assert.ok(!land.topAt(X + 0.5, Z + 0.5).fresh, 'what was found there is not found twice');
    land.set(summed([mine, [[X, Z, -1]]]));   // somebody else digs where one filled in
    assert.ok(land.topAt(X + 0.5, Z + 0.5).fresh && land.topAt(X + 0.5, Z + 0.5).y === -2, 'they are in new ground only a metre further down');
    // earth piled up holds nothing
    land.set(summed([[[X, Z, 2]]]));
    assert.ok(!land.topAt(X + 0.5, Z + 0.5).fresh);
    // it is kept, and made sound
    assert.deepEqual(soundLand([[X, Z, 0, -1], [X + 1, Z, 0], [X + 2, Z, -3, -3], [X + 3, Z, 2, null, 1], [X + 4, Z, -1, 999], [X + 5, Z, -2, -2, 1]]), [[X, Z, 0, -1], [X + 2, Z, -3, -3], [X + 3, Z, 2, null, 1], [X + 4, Z, -1], [X + 5, Z, -2, -2]]);
    // filled-in diggings are remembered up to a number, the oldest forgotten first — and do not count as land reshaped
    let many = [];
    for (let i = 0; i < LAND.kept + 5; i++) { many = changedLand(many, [i - 140, 0], -1, { level: -1 }); many = changedLand(many, [i - 140, 0], 1); }
    assert.equal(many.length, LAND.kept);
    assert.deepEqual(many[0], [-135, 0, 0, -1]);
    assert.equal(whyNotLand([X, Z], -1, world(land, { mine: many })), null);
});

test('stone set down is ground that takes a pickaxe', () => {
    const land = fresh(), [X, Z] = openGround(land), ix = X - LAND.x0, iz = Z - LAND.z0;
    let mine = changedLand([], [X, Z], 1, { stone: true });
    mine = changedLand(mine, [X, Z], 1, { stone: true });
    assert.deepEqual(mine, [[X, Z, 2, null, 1]]);
    assert.deepEqual(land.set(summed([mine])), [[ix, iz]]);
    assert.equal(land.stuffAt(ix, iz, 1), 'rock');
    assert.equal(land.stuffAt(ix, iz, -1), 'soil', 'under it the ground is what it was');
    assert.match(whyNotLand([X, Z], -1, world(land, { tools: ['spade'] })), /pickaxe/i);
    assert.equal(STUFF[land.topAt(X + 0.5, Z + 0.5).stuff].gives, 'rubble', 'and comes away as stone');
    assert.ok(!land.topAt(X + 0.5, Z + 0.5).natural && !land.topAt(X + 0.5, Z + 0.5).fresh);
    mine = changedLand(changedLand(mine, [X, Z], -1), [X, Z], -1);
    assert.deepEqual(mine, [], 'taken away again, nothing is left kept: it was never the ground’s own');
    assert.deepEqual(land.set(summed([mine])), [[ix, iz]]);
    assert.equal(land.stuffAt(ix, iz, 0), 'soil');
    for (const s of Object.values(STUFF)) assert.ok(THINGS[s.tool]?.tags.includes('dig') && THINGS[s.gives]?.tags.includes('block'));
    assert.ok(RECIPES.some(r => r.makes === 'pickaxe') && FOLK.some(f => f.stock?.includes('pickaxe')), 'a pickaxe can be made, and bought');
});

test('the Old Stones: crags of rock from the top down, with worked stone in the heart of each', () => {
    const land = fresh();
    for (const c of CRAGS) {
        const ix = Math.floor(c.at[0] - LAND.x0), iz = Math.floor(c.at[1] - LAND.z0), h = land.at(ix, iz);
        assert.ok(h >= 3, `a crag stands at ${c.at} (${h} m)`);
        assert.equal(land.stuffAt(ix, iz, h - 1), 'rock', 'bare rock on top');
        assert.equal(land.stuffAt(ix, iz, 0), 'old', 'and old stone in its heart');
        assert.equal(land.stuffAt(ix, iz, -1), 'rock');
        assert.match(whyNotLand([Math.floor(c.at[0]), Math.floor(c.at[1])], -1, world(land, { tools: ['spade'] })), /pickaxe/i);
        // it can be got at from the level ground: somewhere on its edge the rock is no more than a metre high
        let foot = false;   // (a cell of bare rock a step from the grass beside it)
        for (let dz = -c.r; dz <= c.r && !foot; dz++) for (let dx = -c.r; dx <= c.r && !foot; dx++) {
            const jx = ix + dx, jz = iz + dz, hh = land.at(jx, jz);
            if (land.stuffAt(jx, jz, hh - 1) !== 'rock') continue;
            foot = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ax, az]) => { const nh = land.at(jx + ax, jz + az); return land.stuffAt(jx + ax, jz + az, nh - 1) === 'soil' && Math.abs(nh - hh) <= 1; });
        }
        assert.ok(foot, 'a way onto it');
        // nothing of the village is under it
        for (const plot of plots) for (const [x, z] of plot.outline) assert.ok(Math.hypot(x - c.at[0], z - c.at[1]) > c.r + 4);
        for (const [x, z] of lane) assert.ok(Math.hypot(x - c.at[0], z - c.at[1]) > c.r + 6);
        for (const s of SPOTS) assert.ok(Math.hypot(s[2] - c.at[0], s[3] - c.at[1]) > c.r + (s[1] === 'stones' ? 1.5 : 4), s[0]);
        assert.ok(SPOTS.some(s => s[1] === 'stones' && s[2] === c.stone[0] && s[3] === c.stone[1]) && land.stuffAt(c.stone[0] - LAND.x0, c.stone[1] - LAND.z0, land.heightAt(...c.stone) - 1) === 'soil', 'its standing stone stands on the grass beside it');
    }
    for (const plot of plots) for (const [x, z] of plot.outline) assert.equal(land.heightAt(x, z), 0, 'the plots are level still');
});
