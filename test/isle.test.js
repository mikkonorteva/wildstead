// The home island (place.js ISLE): its places lie where they should, and what its people say holds together.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { search: '?isle' };
const { ISLE } = await import('../src/place.js');
const isle = await import('../src/isle/isle.js');
const { FOLK, whereAt } = await import('../src/npcs.js');
const { QUESTS, nextOf } = await import('../src/quests.js');
const { SIDES } = await import('../src/sides.js');
const { fareOf, ferryOf } = await import('../src/isle/folk.js');
const { deckAt, deepSolids } = await import('../src/water.js');
const { CLAIM, rectOf, whyNotClaim } = await import('../src/claims.js');
const { seedWorld } = await import('../src/village.js');
const { soundRooms } = await import('../src/furnish.js');

test('it is the island one is on', () => { assert.equal(ISLE, true); const w = seedWorld(); assert.equal(w.plots.length, 0); assert.equal(w.lane, isle.TRAIL); });
test('what is on it is on dry land', () => {
    for (const [id, kind, x, z] of isle.GATHER) assert.ok(isle.shoreOf(x, z) > (kind === 'fish' ? -1 : 0.5), id);
    for (const s of isle.SEATS) assert.ok(isle.shoreOf(...s.at) > 1, 'a bench at ' + s.at);
    for (const [x, z] of isle.CHERRIES) assert.ok(isle.shoreOf(x, z) > 1.5, 'a cherry at ' + x + ',' + z);
    for (const [id, , x, z] of isle.STRAYS) assert.ok(isle.shoreOf(x, z) > 1, id);
    for (const at of [isle.OFFICE, isle.STALL_AT.at]) assert.ok(isle.shoreOf(...at) > 2);
});
test('the path is dry, or on a bridge; the pier is over the sea and can be stood on', () => {
    for (let i = 1; i < isle.TRAIL.length; i++) for (let u = 0; u <= 1; u += 0.1) { const x = isle.TRAIL[i - 1][0] + (isle.TRAIL[i][0] - isle.TRAIL[i - 1][0]) * u, z = isle.TRAIL[i - 1][1] + (isle.TRAIL[i][1] - isle.TRAIL[i - 1][1]) * u; assert.ok(isle.shoreOf(x, z) > 0 || deckAt(x, z) > 0, `${x},${z}`); }
    assert.ok(isle.shoreOf(-4, 75) < -2 && deckAt(-4, 75) > 0);
    assert.ok(deepSolids().length < 95 * isle.LANDS.length, String(deepSolids().length));   // (round every island; they are looked up in squares, core/walk.js: a step asks only those near it)
});
test('nobody is asked to be where there is no place, and none of them stands in the water', () => {
    const spots = { ...isle.spotsOf(isle.SEATS.map(s => ({ spots: [s.at, [s.at[0] + 0.7, s.at[1]]], yaw: 0 }))), stall: { at: isle.STALL_AT.at } };
    for (const f of FOLK) for (const [, name] of f.day) assert.ok(spots[name], `${f.id}: ${name}`);
    for (const f of FOLK) for (let h = 0; h < 24; h += 1 / 900) { const [x, z] = whereAt(f, h * 3600000, spots, isle.TRAIL).at; assert.ok(!isle.HOMES.some(q => Math.abs(x - q.at[0]) < q.wide / 2 + 0.2 && Math.abs(z - q.at[1]) < q.deep / 2 + 0.2), `${f.id} at ${h}: through a wall`); assert.ok(isle.shoreOf(x, z) > 0 || deckAt(x, z) > 0, `${f.id} at ${h}: ${x},${z}`); }
});
test('every answer leads somewhere, and says nothing of the old village', () => {
    const s = { folk: {}, marks: {}, goods: {}, bag: [], done: {}, purse: { coins: 37 } }, old = /Orrery|Lantern|Quiet|the lane|the Kept/;
    for (const f of FOLK) for (const [id, node] of Object.entries(f.talk)) {
        for (const first of [true, false]) { const say = typeof node.say === 'function' ? node.say(s, { first, now: Date.now() }) : node.say; assert.ok(say && (f.id === 'tamsin' || !old.test(say)), `${f.id}.${id}`); }
        for (const o of node.options) assert.ok(o.to === null || f.talk[o.to], `${f.id}.${id} → ${o.to}`);
    }
    for (const x of [...QUESTS, ...SIDES]) assert.ok(!old.test(JSON.stringify(x)), x.id);
    assert.equal(nextOf({ ...s, xp: {}, found: [] }).step.at, 'wren');
});
test('the ferry always costs a little more than one has, and never goes', () => {
    for (let c = 0; c < 2000; c += 7) assert.ok(fareOf(c) > c && fareOf(c) <= c + 19);
    assert.ok(ferryOf(0) && ferryOf(Date.now()));
});
test('there is room for twelve houses, off the paths and out of the water', () => {
    const claims = isle.HOMES.map(h => ({ owner: 'npc.' + h.id, name: h.name, at: h.at, rect: rectOf(h.at, 16) })), world = { bounds: { x0: -150, z0: -100, wide: 300, deep: 200 }, water: (x, z) => isle.shoreOf(x, z) < 0.6, common: isle.commonWhy, claims, owner: 'x' };
    assert.equal(whyNotClaim([-4, 75], world), 'Not over the water.');
    for (let z = -80; z < 80; z += 2) for (let x = -120; x < 120; x += 2) if (!whyNotClaim([x, z], world)) claims.push({ owner: 'o' + claims.length, name: 'n', at: [x, z], rect: rectOf([x, z], CLAIM.size) });
    assert.ok(claims.length >= 12 + isle.HOMES.length, `room for ${claims.length}`);
    console.log('room for', claims.length, 'homes'); assert.ok(soundRooms({}));
});
test('the islanders have houses: on ground anybody could have taken, their doors dry, and not over a player who was there first', () => {
    const world = { bounds: { x0: -150, z0: -100, wide: 300, deep: 200 }, water: (x, z) => isle.shoreOf(x, z) < 0.6, common: isle.commonWhy, claims: [], owner: 'x' };
    for (const h of isle.HOMES) { assert.equal(whyNotClaim(h.at, world), null, h.id); assert.ok(isle.shoreOf(...isle.doorOf(h)) > 1, h.id); world.claims.push({ owner: h.id, name: h.name, at: h.at, rect: rectOf(h.at, 16) }); }
    const stand = () => ({ base: 2, foot: 0 });
    assert.equal(isle.residents(stand).length, 4);
    assert.deepEqual(isle.residents(stand, [{ at: [40, -6], size: 16 }]).map(r => r[1]), ['Hollis', 'Juno', 'Tamsin']);
});
const odd = await import('../src/isle/odd.js');
test('an odd thing a day: each of them in six days, never one twice running, none on the first day', () => {
    for (let w = 0; w < 60; w++) { const days = Array.from({ length: odd.ODDS.length }, (_, i) => odd.oddOf(w * odd.ODDS.length + i)); assert.equal(new Set(days).size, odd.ODDS.length); }
    for (let d = 1; d < 400; d++) assert.notEqual(odd.oddOf(d), odd.oddOf(d - 1), 'day ' + d);
    const noon = (d) => (d * 24 + 10) * 3600000, d = 20000 + Array.from({ length: 14 }, (_, i) => i).find(i => odd.oddOf(20000 + i) === 'same');
    odd.setCame(null); assert.equal(odd.sameLine(noon(d)), null);
    odd.setCame(noon(d) - 3600000); assert.equal(odd.sameLine(noon(d)), null);
    odd.setCame(noon(d - 1)); assert.ok(odd.sameLine(noon(d)));
});
test('the prints come out of the water, go round the house, and back', () => {
    const at = [-14, 18], house = [[at[0] - 4, at[1] - 3], [at[0] + 4, at[1] - 3], [at[0] + 4, at[1] + 3], [at[0] - 4, at[1] + 3]], steps = odd.printsRound(house, isle.shoreOf);
    assert.ok(steps.length > 30 && steps.length < 400, String(steps.length));
    assert.ok(isle.shoreOf(steps[0].x, steps[0].z) < 1.2 && isle.shoreOf(steps.at(-1).x, steps.at(-1).z) < 1.6);
    for (const s of steps) assert.ok(!(Math.abs(s.x - at[0]) < 4 && Math.abs(s.z - at[1]) < 3), 'through the wall');
});
test('at night they are all at home, and by nine all of them are out', () => {
    const spots = { ...isle.spotsOf(isle.SEATS.map(s => ({ spots: [s.at, [s.at[0] + 0.7, s.at[1]]], yaw: 0 }))), stall: { at: isle.STALL_AT.at } }, at = (h) => FOLK.filter(f => whereAt(f, (h - 2) * 3600000, spots, isle.TRAIL).inside).length;   // (the island's clock: UTC + 2)
    assert.equal(at(27), isle.HOMES.length); assert.equal(at(33), 0);
});
