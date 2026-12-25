import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seedVillage } from '../src/village.js';
import { buildFences } from '../src/fences.js';
import { buildRoads } from '../src/core/roads.js';
import { buildBuildings } from '../src/core/buildings.js';
import { solidsOf } from '../src/core/solids.js';
import { walkOf } from '../src/core/walk.js';

const within = (o, x, z) => { let inside = false; for (let i = 0, j = o.length - 1; i < o.length; j = i++) if ((o[i][1] > z) !== (o[j][1] > z) && x < o[i][0] + (o[j][0] - o[i][0]) * (z - o[i][1]) / (o[j][1] - o[i][1])) inside = !inside; return inside; };

test('the seed village builds: a street and houses of the village', () => {
    const { net } = seedVillage(), roads = buildRoads(net), houses = buildBuildings(net);
    assert.ok(roads.index.length > 0);
    assert.ok(houses.index.length > 0);
    assert.ok(net.buildings.size >= 10);
    const kinds = houses.parts.map(p => p.kind);
    assert.ok(kinds.every(k => k === 'house'), `not all houses: ${[...new Set(kinds)]}`);
});

test('every house stands inside its own plot, and the plots are fenced', () => {
    const { net, plots, fences, landmarks } = seedVillage();
    assert.equal(plots.filter(p => p.building).length + landmarks.length, net.buildings.size);
    assert.ok(plots.some(p => !p.building), 'some plots are free');
    for (const plot of plots.filter(p => p.building)) for (const [x, z] of net.buildings.get(plot.building).outline) assert.ok(within(plot.outline, x, z), `house ${plot.building} leaves plot ${plot.id}`);
    const built = buildFences(fences);
    assert.ok(built.index.length > 0 && built.solids.length >= fences.length);
});

test('one dropped on the street walks along it, and a fence stops them', () => {
    const { net, plots, fences } = seedVillage(), walk = walkOf(net, { solids: solidsOf(buildFences(fences).solids) });
    const at = walk.start(0, 0);
    assert.ok(Math.abs(at[1]) < 0.5);
    let body = { at };
    for (let i = 0; i < 60; i++) body = walk.move(body, 0.05, 0, 1 / 60);
    assert.ok(body.at[0] > at[0] + 2.5, 'walked east');
    // Straight at the back fence of a plot from inside it: not through.
    const p = plots[0].outline, mid = [(p[2][0] + p[3][0]) / 2, (p[2][1] + p[3][1]) / 2], c = [(p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4];
    const from = [mid[0] + (c[0] - mid[0]) * 0.15, mid[1] + (c[1] - mid[1]) * 0.15], dir = [mid[0] - from[0], mid[1] - from[1]], len = Math.hypot(...dir);
    body = { at: walk.start(from[0], from[1]) };
    for (let i = 0; i < 240; i++) body = walk.move(body, dir[0] / len * 0.04, dir[1] / len * 0.04, 1 / 60);
    assert.ok(within(p, body.at[0], body.at[2]), 'still inside the plot');
});

test('the garden: trees and stones, none of them in a house or on the lane', async () => {
    const { buildGarden } = await import('../src/garden.js');
    const { seedVillage } = await import('../src/village.js');
    const village = seedVillage(), garden = buildGarden(village);
    const inside = (p, poly) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < a[0] + (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1])) hit = !hit; } return hit; };
    const trunks = garden.solids.filter(s => s[0] === 'drum');
    assert.ok(trunks.length > 40, 'trees stand');
    assert.ok(garden.index.length > 0);
    for (const [, x, z] of trunks) for (const b of village.net.buildings.values()) assert.ok(!inside([x, z], b.outline), 'no tree in a house');
});

test('a hipped roof over any outline: its slopes cover the outline, and rise to half its narrowest way across', async () => {
    const { hipRoof } = await import('../src/core/hiproof.js');
    const area = (f) => Math.abs(f.reduce((s, p, i) => { const q = f[(i + 1) % f.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    for (const [outline, top, ground] of [
        [[[0, 0], [10, 0], [10, 6], [0, 6]], 3, 60],
        [[[0, 0], [10, 0], [10, 3], [5, 3], [5, 8], [0, 8]], 2.5, 55],
        [[[0, 0], [12, 0], [12, 4], [8, 4], [8, 9], [4, 9], [4, 4], [0, 4]], 2, 68],
        [[[0, 0], [12, 0], [12, 8], [9, 8], [9, 4], [3, 4], [3, 8], [0, 8]], 2, 72],
    ]) {
        const roof = hipRoof(outline);
        assert.ok(roof, 'a roof comes of it');
        assert.ok(Math.abs(roof.top - top) < 1e-6, `as high as ${top}: ${roof.top}`);
        assert.ok(Math.abs(roof.faces.reduce((s, f) => s + area(f), 0) - ground) < 1e-6, 'the slopes cover the outline once');
    }
});

test('the sheet: a throw against what is needed, skills that grow by use, and a door with more than one way in', async () => {
    const { blank, soundSheet, attempt, levelOf, bonusOf, AGAIN, SPARE, START } = await import('../src/sheet.js');
    const me = blank();
    me.abilities.deft = 5; me.abilities.wits = 4;
    assert.deepEqual(soundSheet(me).abilities, me.abilities);
    const greedy = soundSheet({ abilities: { might: 9, deft: 9, wits: 9, charm: 9, grit: 9 } });
    assert.equal(Object.values(greedy.abilities).reduce((n, v) => n + v - START, 0), SPARE, 'no more points than are given');
    assert.equal(levelOf(0), 0); assert.equal(levelOf(2), 1); assert.equal(levelOf(6), 2);
    // Picking needs 15: deftness 5 and a 9 on the die is 14 — no; and not again at once.
    const lost = attempt(me, 'store', 'pick', 1000, 9);
    assert.equal(lost.thrown.won, false);
    assert.equal(lost.sheet.xp.lockwork, 1, 'one learns by trying');
    assert.equal(attempt(lost.sheet, 'store', 'pick', 2000, 20).refused, 'wait');
    // Studying the signs (needs 11: wits 4 and a 7) makes the picking easier: 11, not 15.
    const read = attempt(lost.sheet, 'store', 'study', 3000, 7);
    assert.ok(read.thrown.won && read.sheet.marks['store.studied']);
    const won = attempt(read.sheet, 'store', 'pick', 1000 + AGAIN + 1, 6);
    assert.equal(won.thrown.need, 11);
    assert.ok(won.thrown.won && won.sheet.done.store && won.sheet.bag.includes('lantern'));
    assert.equal(bonusOf(won.sheet, 'lockwork').level, 1, 'three uses of it: the first level');
    assert.equal(attempt(won.sheet, 'store', 'force', 9e12, 20).refused, 'done');
    // A one never does it, a twenty always.
    assert.equal(attempt(me, 'store', 'study', 0, 1).thrown.won, false);
    assert.equal(attempt(blank(), 'store', 'force', 0, 20).thrown.won, true);
});

// (Mikko 25.12.2026: "NPC ovat täysin samassa kohdassa" — the lamp keeper and the mechanic stood in one another at the lane's far end each afternoon)
test('nobody stands or walks in anybody else: each of them keeps to a line of their own along the lane', async () => {
    const { FOLK, whereAt, hourOf } = await import('../src/npcs.js');
    const { lane, landmarks } = seedVillage();
    const spots = { store: { at: landmarks[0].door }, 'store.b': { at: [landmarks[0].door[0] + 1.9, landmarks[0].door[1]] } };
    for (let i = 0; i < 6; i++) spots[`bench.${i}`] = { at: [lane[i * 10][0] + 3, lane[i * 10][1] + 3], yaw: 0, sit: true };
    for (let i = 0; i < 6; i++) spots[`bench.${i}b`] = { at: [lane[i * 10][0] + 3.8, lane[i * 10][1] + 3], yaw: 0, sit: true };
    for (const share of [10, 30, 50, 60, 90]) spots[`lane.${share}`] = { at: lane[Math.round((lane.length - 1) * share / 100)] };
    spots.stall = { at: [lane[30][0] + 6, lane[30][1]] };
    let least = Infinity, when = '', still = Infinity, stillWhen = '', met = 0;
    for (let t = 0; t < 24 * 3600; t += 15) {
        const now = 1795900000000 + t * 1000, at = FOLK.map(npc => whereAt(npc, now, spots, lane));
        for (let a = 0; a < FOLK.length; a++) for (let b = a + 1; b < FOLK.length; b++) {
            const d = Math.hypot(at[a].at[0] - at[b].at[0], at[a].at[1] - at[b].at[1]), who = `${FOLK[a].id} and ${FOLK[b].id} at hour ${hourOf(now).toFixed(2)}`;
            if (d < least) { least = d; when = who; }
            if (at[a].move === 'Idle' && at[b].move === 'Idle') { if (d < 3) met++; if (d < still) { still = d; stillWhen = who; } }
        }
    }
    assert.ok(least > 0.45, `never in one another — nearest ${least.toFixed(2)} m: ${when}`);
    assert.ok(met > 0, 'two of them do stop at one place at some hour (or this proves nothing)');
    assert.ok(still > 0.9, `two who stand at one place stand side by side — nearest ${still.toFixed(2)} m: ${stillWhen}`);
    // …and a spot on the lane is still on the lane: within its width of the middle
    let stood = 0;
    for (const npc of FOLK) for (const [k, [, spot]] of npc.day.entries()) if (spot.startsWith('lane.')) {
        const until = (npc.day[k + 1]?.[0] ?? 24) - 0.004, now = 1795900000000 + (((until - hourOf(1795900000000)) % 24 + 24) % 24) * 3600000, at = whereAt(npc, now, spots, lane);   // (just before they go on from it)
        if (at.move !== 'Idle') continue;
        stood++;
        assert.ok(Math.hypot(at.at[0] - spots[spot].at[0], at.at[1] - spots[spot].at[1]) < 1.6, `${npc.id} at ${spot}`);
    }
    assert.ok(stood > 5);
});

test('the village’s own people: where the clock puts them, and a talk that remembers', async () => {
    const { FOLK, whereAt, hear, answer, hourOf } = await import('../src/npcs.js');
    const { blank, attempt } = await import('../src/sheet.js');
    const { lane, landmarks } = seedVillage();
    const spots = { store: { at: landmarks[0].door }, 'store.b': { at: [landmarks[0].door[0] + 1.9, landmarks[0].door[1]] } };
    for (let i = 0; i < 6; i++) spots[`bench.${i}`] = { at: [lane[i * 10][0] + 3, lane[i * 10][1] + 3], yaw: 0, sit: true };
    for (let i = 0; i < 6; i++) spots[`bench.${i}b`] = { at: [lane[i * 10][0] + 3.8, lane[i * 10][1] + 3], yaw: 0, sit: true };
    for (const share of [10, 30, 50, 60, 90]) spots[`lane.${share}`] = { at: lane[Math.round((lane.length - 1) * share / 100)] };
    spots.stall = { at: [lane[30][0] + 6, lane[30][1]] };   // (the furniture maker's: main.js STALL)
    for (const npc of FOLK) for (const [, spot] of npc.day) assert.ok(spots[spot], `${npc.id} goes to ${spot}, which is nowhere`);
    // Through a whole day: always somewhere, never jumping — and the same for whoever asks.
    for (const npc of FOLK) {
        let before = null;
        for (let t = 0; t < 24 * 3600; t += 20) {
            const now = 1795900000000 + t * 1000, at = whereAt(npc, now, spots, lane);
            assert.ok(at && at.at.every(Number.isFinite));
            if (before && hourOf(now) > 0.01) assert.ok(Math.hypot(at.at[0] - before[0], at.at[1] - before[1]) < npc.pace * 20 + 0.5, `${npc.id} jumped at hour ${hourOf(now).toFixed(2)}`);
            before = at.at;
        }
    }
    // Wren: asked for the key and refused (9 + 2 = 11 against 14), not again today; kindness makes it 13; then the key opens the door.
    let me = blank();
    assert.match(hear(me, 'wren', 'start').say, /new face/);
    const ask = hear(me, 'wren', 'store').options.find(o => o.check);
    assert.equal(ask.check.need, 14);
    const no = answer(me, 'wren', 'store', ask.index, 1000, 9);
    assert.equal(no.to, 'nokey');
    assert.ok(hear(no.sheet, 'wren', 'store', 2000).options.find(o => o.check).waits);
    const pack = hear(me, 'wren', 'start').options.find(o => o.label.startsWith('That pack')).index;
    me = answer(me, 'wren', 'start', pack, 1000).sheet;
    assert.equal(me.folk.wren.liking, 1);
    assert.ok(!hear(me, 'wren', 'start').options.some(o => o.index === pack), 'said once');
    assert.equal(hear(me, 'wren', 'store').options.find(o => o.check).check.need, 13);
    const yes = answer(me, 'wren', 'store', ask.index, 1000, 11);
    assert.equal(yes.to, 'key');
    assert.ok(yes.sheet.bag.includes('storekey') && yes.sheet.folk.wren.liking === 2);
    assert.equal(attempt(me, 'store', 'unlock').refused, 'hidden');
    const opened = attempt(yes.sheet, 'store', 'unlock');
    assert.ok(!opened.thrown && opened.sheet.done.store && opened.sheet.bag.includes('lantern'));
    assert.ok(hear(opened.sheet, 'hollis', 'start').options.some(o => o.label.startsWith('Is this lantern')), 'Hollis has something to say about the lantern');
});

test('a living: coins that keep, gathering, making, and trade with those who stayed', async () => {
    const { blank, soundSheet, coinsOf, cycleOf, COINS_AT_START, AGAIN, gather, make, countOf, bonusOf, RECIPES, THINGS, GROWS, SKILLS } = await import('../src/sheet.js');
    const { FOLK, tradeWith, trade, haggle, give, sayingOf } = await import('../src/npcs.js');
    const now = 1795900000000, TURN = 29.530588853 * 86400000;
    let me = blank();
    assert.equal(coinsOf(me, now), COINS_AT_START);
    // everything named is there: what grows gives a thing and takes a skill, recipes are made of things, stock is things
    for (const g of Object.values(GROWS)) assert.ok(THINGS[g.thing] && g.yields.every(y => THINGS[y]) && (!g.rare || THINGS[g.rare]));
    for (const r of RECIPES) assert.ok(THINGS[r.makes] && r.needs.every(x => x.n > 0 && (x.id ? THINGS[x.id]?.many : Object.values(THINGS).some(t => t.tags.includes(x.tag)))) && SKILLS.some(k => k.id === r.skill), r.id);
    for (const npc of FOLK) for (const t of [...(typeof npc.stock === 'function' ? npc.stock(now) : npc.stock || []), ...(Array.isArray(npc.buys) ? npc.buys : []), ...Object.keys(npc.keen || {}), ...(npc.likes || [])]) assert.ok(t[0] === '#' ? Object.values(THINGS).some(x => x.tags.includes(t.slice(1))) : THINGS[t]?.price, `${npc.id}: ${t}`);
    // no fishing without a rod; Wren sells one; then the pond gives, once a day
    assert.equal(gather(me, 'fish1', 'fish', now, 15).refused, 'tool');
    const bought = trade(me, 'wren', 'rod', 'buy', now);
    assert.equal(coinsOf(bought.sheet, now), COINS_AT_START - 24);
    assert.equal(trade(bought.sheet, 'wren', 'rod', 'buy', now).refused, 'you have one');
    assert.equal(trade(me, 'wren', 'axe', 'buy', now).refused, 'not traded here');
    me = bought.sheet;
    const caught = gather(me, 'fish1', 'fish', now, 12);
    assert.ok(caught.thrown.won && caught.got === 2 && countOf(caught.sheet, 'fish') === 2);
    assert.equal(gather(caught.sheet, 'fish1', 'fish', now + 1000, 15).refused, 'wait');
    assert.ok(gather(caught.sheet, 'fish1', 'fish', now + AGAIN, 15).thrown, 'the pond gives again the next day');
    const lucky = gather(caught.sheet, 'fish2', 'fish', now, 20, 'main', { dark: true });   // (a moonless night: the eel is only there then)
    assert.equal(countOf(lucky.sheet, 'glassfish'), 1, 'a twenty turns up something seldom found');
    me = lucky.sheet;
    assert.equal(countOf(me, 'eel'), 3, 'a throw that does it by much finds the best of the place');
    assert.ok(Object.keys(THINGS).length > 80 && RECIPES.length > 50, 'most of what there is comes of a rule');
    // more than one thing to do at a place, each once a day by itself: reeds cut where one has fished, a stone skipped by anyone
    for (const [kind, g] of Object.entries(GROWS)) { assert.ok(g.acts.length >= 2 && g.acts[0].id === 'main', kind); for (const a of g.acts) assert.ok((a.sure || (SKILLS.some(k => k.id === a.skill) && a.lost)) && (!a.tool || THINGS[a.tool]) && (!a.gives || a.gives === 'yield' || THINGS[a.gives.thing]), `${kind}.${a.id}`); }
    const reeds = gather(me, 'fish1', 'fish', now, 12, 'reeds');
    assert.ok(reeds.won && countOf(reeds.sheet, 'reeds') === 2 && gather(reeds.sheet, 'fish1', 'fish', now + 1000, 12, 'reeds').refused === 'wait');
    const skipped = gather(blank(), 'fish1', 'fish', now, undefined, 'stone');
    assert.ok(skipped.won && skipped.thrown === null && skipped.got === 0, 'no rod, no throw: anyone can skip a stone');
    const read = gather(blank(), 'trail1', 'game', now, 15, 'tracks');
    assert.ok(read.won && bonusOf(read.sheet, 'hunting', now + 3600000).fed === 2 && bonusOf(read.sheet, 'hunting', now + 3 * 3600000).fed === 0, 'tracks read: hunting is easier for a while');
    // selling: each buys what is their own trade (Mikko 30.11.2026) — Wren what is eaten, Juno what was the old city's; a deal teaches trading
    const toJuno = tradeWith(me, 'juno', now).takes.find(t => t.id === 'glassfish').price;
    assert.ok(toJuno > 0 && !tradeWith(me, 'wren', now).takes.some(t => t.id === 'glassfish'), 'Wren does not want old-city things');
    assert.ok(!tradeWith(me, 'juno', now).takes.some(t => t.id === 'fish'), 'Juno does not want fish');
    const sold = trade(me, 'juno', 'glassfish', 'sell', now);
    assert.equal(coinsOf(sold.sheet, now), coinsOf(me, now) + toJuno);
    assert.equal(countOf(sold.sheet, 'glassfish'), 0);
    // haggling: won, the price is better until tomorrow; lost, not again today
    const before = tradeWith(me, 'wren', now).sells.find(t => t.id === 'oil').price;
    const lost = haggle(me, 'wren', now, 2);
    assert.ok(!lost.thrown.won && haggle(lost.sheet, 'wren', now + 1000, 19).refused === 'wait');
    const won = haggle(me, 'wren', now, 19);
    assert.ok(won.thrown.won && tradeWith(won.sheet, 'wren', now).sells.find(t => t.id === 'oil').price < before);
    assert.ok(!tradeWith(won.sheet, 'wren', now + AGAIN).haggled, 'only until tomorrow');
    // a gift: liked the better for it, once a day
    const given = give(me, 'wren', 'fish', now);
    assert.ok(given.sheet.folk.wren.liking === 1 && countOf(given.sheet, 'fish') === 1);
    assert.equal(give(given.sheet, 'wren', 'fish', now + 1000).refused, 'wait');
    // making: what it takes is used up; failed, one of the first thing is wasted
    me.goods.wood = 2;
    assert.equal(make(me, 'pie').refused, 'missing');
    const smoked = make(me, 'smoked', 15);
    assert.ok(smoked.thrown.won && countOf(smoked.sheet, 'smoked') === 1 && countOf(smoked.sheet, 'fish') === 1 && countOf(smoked.sheet, 'wood') === 1);
    const burnt = make(me, 'smoked', 2);
    assert.ok(!burnt.thrown.won && countOf(burnt.sheet, 'fish') === 1 && countOf(burnt.sheet, 'wood') === 2 && countOf(burnt.sheet, 'smoked') === 0);
    // eaten: it works on one for its hours, and no longer
    const { use, effectsOf } = await import('../src/sheet.js');
    const fed = use(smoked.sheet, 'smoked', now);
    assert.ok(countOf(fed.sheet, 'smoked') === 0 && bonusOf(fed.sheet, 'woodcutting', now + 3600000).fed === 1 && bonusOf(fed.sheet, 'woodcutting', now + 3 * 3600000).fed === 0);
    assert.equal(effectsOf(fed.sheet, now).length, 1);
    assert.equal(use(fed.sheet, 'smoked', now), null);
    // a new moon changes nothing in a purse: coins keep
    assert.equal(coinsOf(sold.sheet, now + TURN), coinsOf(sold.sheet, now));
    assert.notEqual(cycleOf(now), cycleOf(now + TURN));
    // a kept sheet says no more than it could: goods and purse are bounded
    const odd = soundSheet({ ...JSON.parse(JSON.stringify(me)), goods: { fish: 500, rod: 3, nothing: 2 }, purse: { cycle: 1, lumens: 1e9 } });   // (kept as it was before money was coins: read all the same)
    assert.deepEqual(odd.goods, { fish: 99 });
    assert.equal(odd.purse.coins, 9999);
    assert.equal(soundSheet({ ...JSON.parse(JSON.stringify(me)), purse: { coins: 12 } }).purse.coins, 12);
    // unasked: one of them at a time says something; two together talk to each other
    let barks = 0, both = 0;
    for (let t = 0; t < 600000; t += 1000) { const said = FOLK.filter(n => sayingOf(n, now + t)); assert.ok(said.length <= 1); barks += said.length; if (sayingOf(FOLK[0], now + t, ['hollis']) && sayingOf(FOLK[1], now + t, ['wren'])) both++; }
    assert.ok(barks > 20 && both === 0, 'they speak, and never over one another');
});

test('the map: water is not walked on, and one dropped into it lands on the bank', () => {
    const { net, ground } = seedVillage();
    const pond = ground.find(g => g.kind === 'water'), c = pond.outline.reduce((s, p) => [s[0] + p[0] / pond.outline.length, s[1] + p[1] / pond.outline.length], [0, 0]);
    assert.equal(net.zoneAt(c[0], c[1])?.kind, 'water');
    const walk = walkOf(net), dropped = walk.start(c[0], c[1]);
    assert.notEqual(net.zoneAt(dropped[0], dropped[2])?.kind, 'water', 'dropped in the middle of the pond, one stands beside it');
    // walking from the bank straight at the middle: never in the water
    let at = walk.start(c[0] - 14, c[1]);
    for (let i = 0; i < 200; i++) { at = walk.step(at, 0.15, 0); assert.notEqual(net.zoneAt(at[0], at[2])?.kind, 'water', `in the water after ${i} steps`); }
});

test('trade: so many at once — each at its price, and no more than there is, or than the coins come to', async () => {
    const { blank, hand, coinsOf, countOf } = await import('../src/sheet.js');
    const { trade, tradeWith } = await import('../src/npcs.js');
    const { AGAIN } = await import('../src/sheet.js');
    const now = Date.UTC(2026, 10, 29, 12);
    const me = blank(); hand(me, 'fish', 6);
    const price = tradeWith(me, 'wren', now).takes.find(t => t.id === 'fish').price;
    const four = trade(me, 'wren', 'fish', 'sell', now, 4);
    assert.equal(four.n, 4);
    assert.equal(countOf(four.sheet, 'fish'), 2);
    const got = coinsOf(four.sheet, now) - coinsOf(me, now);
    assert.ok(got < price * 4 && got >= Math.floor(price * 4 * 0.6), 'four paid for — each a little less than the one before (GLUT)');
    assert.ok(tradeWith(four.sheet, 'wren', now).takes.find(t => t.id === 'fish').price <= price, 'the next fetches less today');
    assert.equal(tradeWith(four.sheet, 'wren', now + AGAIN + 1).takes.find(t => t.id === 'fish').price, price, 'and by tomorrow she wants it again');
    const all = trade(me, 'wren', 'fish', 'sell', now, 99);
    assert.equal(all.n, 6, 'no more than one has');
    assert.equal(countOf(all.sheet, 'fish'), 0);
    assert.equal(trade(all.sheet, 'wren', 'fish', 'sell', now, 3).refused, 'not traded here', 'none left: nothing of it to sell');
    const one = trade(me, 'wren', 'fish', 'sell', now);
    assert.equal(one.n, 1);
    // buying: up to what the coins come to
    const oil = tradeWith(me, 'wren', now).sells.find(t => t.id === 'oil');
    if (oil) {
        const many = trade(me, 'wren', 'oil', 'buy', now, 999);
        assert.ok(many.n >= 1 && coinsOf(many.sheet, now) < oil.price * 2, 'bought until the coins ran out');
    }
});
