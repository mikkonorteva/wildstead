import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIGNS, RECORDS, INSCRIPTIONS, HOLD, signOf, knows, signsOf, recordsOf, readingOf, recordsWith, depthOf, forgetSign, learnSign, learnRecord } from '../src/relics.js';
import { GROWS, PLACES, blank, soundSheet, gather, attempt, hand, countOf } from '../src/sheet.js';
import { hear, answer } from '../src/npcs.js';
import { findAt } from '../src/ground.js';
import { old } from './old.js';

const NOW = 1795900000000, DAY = 86400000;

test('the signs: twelve of them, each cut somewhere — and every one can be learnt without a lucky throw', () => {
    assert.equal(SIGNS.length, 12);
    for (const s of SIGNS) assert.ok(/^[a-z]+$/.test(s.id) && s.means && s.where && /^M[\d\sMLHVZaqtlhvz.,-]+$/.test(s.d), s.id);
    assert.equal(new Set(SIGNS.map(s => s.id)).size, 12);
    // what the acts of the village teach are signs there are
    const fixed = new Set();
    for (const [kind, g] of Object.entries(GROWS)) for (const a of g.acts) if (a.sign && a.sign !== true && a.sign !== 'row') { assert.ok(signOf(a.sign), `${kind}.${a.id}: ${a.sign}`); fixed.add(a.sign); }
    assert.ok(fixed.size >= 8, 'most are found where they are cut (' + [...fixed].join(' ') + ')');
    // at a standing stone: one a day, each time one not held yet — until one's head is full
    let s = old();
    for (let day = 0; day < HOLD; day++) {
        const r = gather(s, 'stones1', 'stones', NOW + day * DAY, undefined, 'main', { day: true });
        assert.ok(r.won && r.sign && !knows(s, r.sign) && knows(r.sheet, r.sign), 'day ' + day);
        assert.equal(gather(r.sheet, 'stones1', 'stones', NOW + day * DAY + 1000, undefined, 'main', { day: true }).refused, 'wait');
        assert.equal(gather(r.sheet, 'stones2', 'stones', NOW + day * DAY + 1000, undefined, 'main', { day: true }).sign, null, 'one a day, whichever stone');
        s = r.sheet;
    }
    assert.equal(signsOf(s).length, HOLD);
    assert.equal(gather(s, 'stones1', 'stones', NOW + 9 * DAY, undefined, 'main', { day: true }).sign, null, 'a head holds so many, and no more');
    assert.equal(gather(s, 'lantern', 'relay', NOW + 9 * DAY, undefined, 'plate', { day: true }).sign, null, 'not even one cut right in front of it');
    // one let go, and there is room for another
    const gone = signsOf(s)[0].id;
    forgetSign(s, gone);
    assert.ok(!knows(s, gone) && signsOf(s).length === HOLD - 1);
    assert.ok(gather(s, 'stones1', 'stones', NOW + 10 * DAY, undefined, 'main', { day: true }).sign);
    assert.equal(signsOf(soundSheet(JSON.parse(JSON.stringify(s)))).length, HOLD - 1, 'kept with the sheet');
    assert.ok(HOLD * 2 < SIGNS.length && HOLD * 3 >= SIGNS.length, 'two cannot hold all of them between them; three can');
    // a sign cut in one place is learnt there: the plate teaches "count", once
    const plate = gather(old(), 'lantern', 'relay', NOW, undefined, 'plate', { day: true });
    // …by someone who has been here a while: to a newcomer it is a brass plate, and the stones are stones
    for (const [spot, kind, id] of [['lantern', 'relay', 'plate'], ['stones1', 'stones', 'main']]) {
        const seen = gather(blank(), spot, kind, NOW, undefined, id, { day: true });
        assert.ok(seen.far && seen.sign === null && signsOf(seen.sheet).length === 0 && !seen.sheet.marks['lantern.read'], `${kind}.${id}`);
        assert.ok(gather(seen.sheet, spot, kind, NOW + 1000, undefined, id, { day: true }).far, 'and can be looked at again');
    }
    assert.equal(gather(blank(), 'stones1', 'stones', NOW, 19, 'study', { day: true }).refused, 'early');
    assert.equal(plate.sign, 'count');
    assert.equal(gather(plate.sheet, 'lantern', 'relay', NOW + DAY, undefined, 'plate', { day: true }).sign, null);
    // the storehouse frame: studied, and the arch among the locksmith's marks is known
    assert.ok(knows(attempt(blank(), 'store', 'study', NOW, 20).sheet, 'door') && PLACES.store.ways.find(w => w.id === 'study').won.includes('arch'));
});

test('what is written is read together: with everyone’s signs, by one who holds at least one of them', () => {
    for (const i of INSCRIPTIONS) { assert.ok(i.on && i.reads && i.signs.length >= 3); for (const id of i.signs) assert.ok(signOf(id), `${i.id}: ${id}`); }
    for (const s of SIGNS) assert.ok(INSCRIPTIONS.some(i => i.id !== 'all' && i.signs.includes(s.id)), s.id + ' stands in something');
    const holding = (...ids) => { const s = blank(); for (const id of ids) assert.equal(learnSign(s, id), id); return s; };
    const frame = INSCRIPTIONS.find(i => i.id === 'frame'), all = INSCRIPTIONS.find(i => i.id === 'all');
    // alone: what one holds, and no more
    const me = holding('door', 'water');
    assert.deepEqual(readingOf(me, frame), { known: [true, true, false], mine: 2, reads: null });
    assert.equal(learnSign(me, 'door'), null, 'held already');
    // with somebody who holds the missing one
    const aino = { name: 'Aino', sheet: holding('before', 'send', 'after') };
    assert.deepEqual(readingOf(me, frame, [aino]).known, [true, true, 'Aino']);
    assert.match(readingOf(me, frame, [aino]).reads, /under the water/);
    // …but not by one who brings nothing to it
    const stone = INSCRIPTIONS.find(i => i.id === 'stone');
    assert.deepEqual(readingOf(me, stone, [aino]), { known: ['Aino', 'Aino', 'Aino'], mine: 0, reads: null });
    assert.match(readingOf(aino.sheet, stone, [{ name: 'Me', sheet: me }]).reads, /Arrived before/);
    // the whole of it: nobody alone, not two — three who did not all learn the same
    const one = holding('count', 'name', 'kept', 'door', 'water'), two = { name: 'Ben', sheet: holding('before', 'after', 'send', 'watcher', 'light') }, three = { name: 'Chi', sheet: holding('return', 'here', 'count') };
    assert.equal(learnSign(one, 'light'), null, 'five, and no sixth');
    assert.equal(readingOf(one, all).reads, null);
    assert.equal(readingOf(one, all, [two]).reads, null);
    assert.match(readingOf(one, all, [two, three]).reads, /instructions/);
    assert.equal(readingOf(one, all, [two, three]).known.filter(k => k === true).length, 5);
});

test('the monoliths: scattered in the hills, a row of signs on each, read like the rest', async () => {
    const { MONOLITHS } = await import('../src/village.js'), { SPOTS } = await import('../src/wild.js'), { rowAt, hasSeen } = await import('../src/relics.js');
    const stones = SPOTS.filter(s => s[1] === 'monolith'), rows = INSCRIPTIONS.filter(i => i.at);
    assert.ok(stones.length === MONOLITHS.length && stones.length >= 3 && rows.length === stones.length);
    for (const [id, , x, z] of stones) {
        assert.ok(rowAt(id)?.length === 3, id);
        assert.ok(SPOTS.every(o => o[0] === id || Math.hypot(o[2] - x, o[3] - z) > 15), id + ' stands by itself');
    }
    assert.ok(SIGNS.every(s => rows.some(i => i.signs.includes(s.id))), 'every sign stands on one of them');
    // a newcomer: a strange stone, and nothing learnt
    const first = gather(blank(), 'mono3', 'monolith', NOW, undefined, 'main', { day: true });
    assert.ok(first.far && first.sign === null && !first.sheet.marks['at.mono3'] && !hasSeen(first.sheet, rows.find(i => i.at === 'mono3')));
    // someone who has been looking: one of its own three signs each visit, and its row in the archive
    let s = old();
    const got = [];
    for (let day = 0; day < 3; day++) { const r = gather(s, 'mono3', 'monolith', NOW + day * DAY, undefined, 'main', { day: true }); assert.ok(r.won && rowAt('mono3').includes(r.sign) && !got.includes(r.sign)); got.push(r.sign); s = r.sheet; }
    assert.ok(hasSeen(s, rows.find(i => i.at === 'mono3')) && !hasSeen(s, rows.find(i => i.at === 'mono4')));
    assert.equal(gather(s, 'mono3', 'monolith', NOW + 5 * DAY, undefined, 'main', { day: true }).sign, null, 'it has no fourth');
    assert.match(readingOf(s, rows.find(i => i.at === 'mono3')).reads, /watches/);
    // another one, with a row nobody here holds all of: read with somebody else's signs
    const r4 = gather(s, 'mono4', 'monolith', NOW + 6 * DAY, undefined, 'main', { day: true });
    assert.ok(readingOf(r4.sheet, rows.find(i => i.at === 'mono4')).reads === null && r4.sign);
});

test('what anyone found of the world before, everyone may read — as deep as they have been here long enough to see', () => {
    const veteran = old(false), newcomer = blank(), idsBy = (list) => list.map(r => r.record.id + (r.shown ? '' : '?'));
    for (let i = 0; i < RECORDS.length; i++) learnRecord(veteran, i, NOW + i * 2 * DAY);
    const others = [{ name: 'Old Hand', sheet: veteran }], end = NOW + 40 * DAY;
    assert.equal(depthOf(newcomer, end), 0);
    const seen = recordsWith(newcomer, others, end);
    assert.equal(seen.length, RECORDS.length);
    assert.ok(seen.every(r => r.by === 'Old Hand' && r.shown === (r.record.deep === 0)), 'a newcomer is shown the odd things, not the end of it: ' + idsBy(seen).join(' '));
    // their own first find starts their own clock
    newcomer.done['here.since'] = end - 3 * DAY;
    assert.equal(learnRecord(blank(), 2, end), null, 'nothing of it comes up for someone who came yesterday');
    learnRecord(newcomer, 2, end);
    assert.equal(recordsWith(newcomer, others, end).filter(r => r.by === null).length, 1);
    assert.equal(depthOf(newcomer, end + 4 * 86400000), 0);
    assert.equal(depthOf(newcomer, end + 6 * 86400000), 1);
    assert.ok(recordsWith(newcomer, others, end + 6 * 86400000).some(r => r.shown && r.record.deep === 1));
    assert.ok(!recordsWith(newcomer, others, end + 8 * 86400000).every(r => r.shown) && recordsWith(newcomer, others, end + 13 * 86400000).every(r => r.shown));
    assert.ok(recordsWith(veteran, [{ name: 'New', sheet: newcomer }], end).every(r => r.by === null), 'what one has oneself is one’s own');
});

test('the world before: records come up with a spade and out of memory cores, each one once', () => {
    assert.ok(RECORDS.length >= 12 && new Set(RECORDS.map(r => r.id)).size === RECORDS.length);
    for (const r of RECORDS) assert.ok(/^[a-z]+$/.test(r.id) && r.name && r.text.length > 40, r.id);
    // each a different one, until there are no more
    // …slowly: one a day, the plainly odd ones first, what explains only to one who has been here a while
    const s = old(false), got = [], deepOf = (id) => RECORDS.find(r => r.id === id).deep;
    for (let i = 0; i < RECORDS.length; i++) { const id = learnRecord(s, i * 13 + 5, NOW + i * 2 * DAY); assert.ok(id && !got.includes(id)); got.push(id); }
    assert.deepEqual(got.map(deepOf), [...got.map(deepOf)].sort(), 'in the order of how much they give away');
    assert.equal(learnRecord(s, 3, NOW + 99 * DAY), null);
    const quick = old(false);
    assert.ok(learnRecord(quick, 1, NOW) && learnRecord(quick, 1, NOW + 3600000) === null, 'not two in a day');
    for (let i = 1; i < 12; i++) learnRecord(quick, i, NOW + i * 3600000, true);   // (somebody with a sack of cores, all in one afternoon)
    assert.ok(recordsOf(quick).length === 6 && recordsOf(quick).every(r => r.deep === 0), 'and no amount of digging in one day gets at what the place is');
    assert.equal(learnRecord(quick, 1, NOW + 4 * DAY), null, 'not yet');
    assert.equal(deepOf(learnRecord(quick, 1, NOW + 5 * DAY)), 1);
    assert.equal(deepOf(learnRecord(quick, 1, NOW + 6 * DAY)), 1);
    assert.equal(recordsOf(soundSheet(JSON.parse(JSON.stringify(s)))).length, RECORDS.length);
    // some of what is dug up below the fields has one with it; nothing on a hillside or in plain rock does
    let under = 0, roots = 0;
    for (let i = 0; i < 3000; i++) {
        const x = (i * 37) % 280 - 140, z = (i * 91) % 180 - 90;
        if (findAt(x, z, -2, 'soil')?.record) under++;
        if (findAt(x, z, -6, 'rock')?.record) roots++;
        assert.ok(!findAt(x, z, 3, 'soil')?.record && !findAt(x, z, -3, 'rock')?.record && !findAt(x, z, 1, 'old')?.record);
    }
    assert.ok(under > 40 && under < 300 && roots > 40, `under the fields ${under}, in the cables ${roots} of 3000`);
    // Juno makes a core talk: the core is gone, a record is had
    let me = old();
    const early = blank(); hand(early, 'core', 1);
    assert.equal(answer(early, 'juno', 'start', hear(early, 'juno', 'start', NOW).options.find(o => o.label.includes('memory core talk')).index, NOW).to, 'coreearly', 'not for someone she met today');
    assert.ok(!hear(me, 'juno', 'start', NOW).options.some(o => o.label.includes('memory core talk')), 'no core, nothing to ask');
    hand(me, 'core', 1);
    const ask = hear(me, 'juno', 'start', NOW).options.find(o => o.label.includes('memory core talk'));
    const told = answer(me, 'juno', 'start', ask.index, NOW);
    assert.ok(told.to === 'coreread' && countOf(told.sheet, 'core') === 0 && recordsOf(told.sheet).length === 1);
});
