import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seedVillage, POND, CRATER, LANTERN, CRAGS, MONOLITHS } from '../src/village.js';
import { LAND, landOf, fromVillage } from '../src/terrain.js';
import { ecoOf, ecoMap, wildHeight, cellTop, wildSurface, ringOf, pastLand, RINGS, WILD, WALK } from '../src/eco.js';
import { SPOTS } from '../src/wild.js';

const { plots, lane, landmarks } = seedVillage();
const world = { plots, lane, landmarks, pond: POND, flat: SPOTS.filter(s => !['crater', 'relay', 'stones', 'monolith'].includes(s[1])).map(s => [s[2], s[3]]) };
const land = landOf({ ...world, mounds: [LANTERN], craters: [CRATER], crags: CRAGS });
const keep = [{ at: CRATER.at, r: CRATER.r + 8 }, { at: LANTERN.at, r: 12 }, ...CRAGS.map(c => ({ at: c.at, r: c.r + 3 }))];
const grow = () => ecoOf({ land, world, keep, monoliths: MONOLITHS });

test('the country round the land: level where it meets the land, hills, mountains — and open towards Orrery', () => {
    // where the land ends the country begins at the same height, all the way round
    for (let x = LAND.x0; x < LAND.x0 + LAND.wide; x += 7) for (const z of [LAND.z0 - 1, LAND.z0 + LAND.deep + 1]) assert.ok(cellTop(x, z) <= 1, `${x},${z}: ${cellTop(x, z)}`);
    for (let z = LAND.z0; z < LAND.z0 + LAND.deep; z += 7) for (const x of [LAND.x0 - 1, LAND.x0 + LAND.wide + 1]) assert.ok(cellTop(x, z) <= 1, `${x},${z}`);
    assert.equal(wildHeight(0, 0), 0, 'on the land the land says');
    let most = 0, high = 0, n = 0;
    for (let x = WILD.x0; x < WILD.x1; x += 25) for (let z = WILD.z0; z < WILD.z1; z += 25) { const h = wildHeight(x, z); most = Math.max(most, h); if (h > 30) high++; n++; }
    assert.ok(most > 60 && most < 140, 'mountains: ' + most.toFixed(0));
    assert.ok(high > n * 0.05 && high < n * 0.6, 'some of it high, not all: ' + high + ' of ' + n);
    // the way to Orrery (far.js: beyond the Lantern) is kept low
    const d = Math.hypot(...LANTERN.at), way = (r) => wildHeight(LANTERN.at[0] / d * r, LANTERN.at[1] / d * r);
    assert.ok([500, 700, 900, 1050].every(r => way(r) < 12), [500, 700, 900, 1050].map(r => way(r).toFixed(1)).join(' '));
    // the rings: whole cells, coarser further out
    assert.deepEqual(RINGS.map(r => r.cell), [2, 5, 20]);
    for (const r of RINGS) for (const v of [WILD.x0 - LAND.x0, WILD.z0 - LAND.z0, WILD.x1 - LAND.x0, WILD.z1 - LAND.z0]) assert.equal(Math.abs(v % r.cell), 0, "the edge of everything on whole cells");
    for (let k = 1; k < RINGS.length; k++) assert.equal(Math.abs(RINGS[k - 1].by % RINGS[k].cell), 0, 'a ring ends on whole cells of the next');
    assert.equal(ringOf(0, 0), -1); assert.equal(ringOf(LAND.x0 - 5, 0), 0); assert.equal(ringOf(LAND.x0 - 200, 0), 1); assert.equal(ringOf(LAND.x0 - 600, 0), 2); assert.equal(ringOf(WILD.x1 + 1, 0), -2);
});

test('what grows: woods with meadows between, trees kept off everything the village uses — the same every time', () => {
    const eco = grow(), again = grow();
    assert.deepEqual(eco.trees.land.slice(0, 20), again.trees.land.slice(0, 20), 'the same for everyone');
    assert.ok(eco.trees.land.length > 200 && eco.trees.land.length < 700, 'on the land: ' + eco.trees.land.length);
    assert.ok(eco.trees.wild.length > 2000 && eco.trees.wild.length < 9000, 'in the country: ' + eco.trees.wild.length);
    for (const t of eco.trees.land) {
        const [x, , z] = t.pos;
        assert.ok(fromVillage(x, z, world) >= 7, `a tree on the village at ${x.toFixed(1)},${z.toFixed(1)}`);
        assert.ok(!keep.some(k => Math.hypot(x - k.at[0], z - k.at[1]) < k.r), 'not in the crater, on a crag, on the hilltop');
        assert.ok(!MONOLITHS.some(m => Math.hypot(x - m[0], z - m[1]) < 7), 'not on a monolith');
        assert.equal(t.pos[1], land.surfaceAt(x, z), 'on the ground, as it slopes');
        assert.ok(['birch', 'oak', 'garden', 'cherry'].includes(t.kind) && t.height > 3 && t.radius > 1);
    }
    for (const t of eco.trees.wild) assert.equal(t.pos[1], wildSurface(t.pos[0], t.pos[2]), 'on the country as it is drawn');
    // there are meadows: much of the land near the village is open
    let open = 0, n = 0;
    for (let x = -100; x < 100; x += 6) for (let z = -60; z < 60; z += 6) { n++; if (eco.woodAt(x, z) < 0.2) open++; }
    assert.ok(open > n * 0.5, 'the village stands in the open: ' + open + ' of ' + n);
    // by the pond it is wet, on the hilltops dry
    assert.ok(eco.wetAt(POND.at[0], POND.at[1] + POND.rz + 2) > 0.7);
    assert.ok(eco.dryAt(POND.at[0], POND.at[1] + POND.rz + 2) < 0.3);
    // shrubs: on the land and as far out as one walks, none on a trunk
    assert.ok(eco.shrubs.length > 800, 'shrubs: ' + eco.shrubs.length);
    for (const s of eco.shrubs) {
        assert.ok(pastLand(s.pos[0], s.pos[2]) <= WALK + 10);
        if (ringOf(s.pos[0], s.pos[2]) === -1) assert.ok(fromVillage(s.pos[0], s.pos[2], world) >= 2.5, 'a shrub on the village');
    }
    // the picture of it for the grass
    const map = ecoMap(eco, 25);
    assert.equal(map.data.length, map.w * map.h * 4);
    assert.ok(map.data.some((v, i) => i % 4 === 2 && v > 200) && map.data.some((v, i) => i % 4 === 0 && v > 150), 'woods and wet ground in it');
});

test('walking out into the country: the ground under one is the country as it is drawn', () => {
    const eco = grow();
    assert.equal(eco.groundAt(0, 0), land.heightAt(0, 0));
    const x = LAND.x0 - 40, z = 10;
    assert.equal(eco.groundAt(x, z), cellTop(x, z));
    assert.equal(cellTop(x + 0.3, z + 0.3), cellTop(x, z), 'a cell is level');
});
