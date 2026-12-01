import { test } from 'node:test';
import assert from 'node:assert/strict';
import { skyOf, weatherOf, skyLine, daylightOf, WHEN } from '../src/sky.js';
import { FRAGMENTS, fragmentsOf, nextFragment } from '../src/story.js';
import { THINGS, GROWS, blank, soundSheet, gather, hand, countOf } from '../src/sheet.js';
import { yieldOf } from '../src/things.js';
import { FOLK, sayingOf } from '../src/npcs.js';
import { old } from './old.js';
import { seedVillage, POND, CRATER, LANTERN } from '../src/village.js';
import { landOf } from '../src/terrain.js';
import { walkOf } from '../src/core/walk.js';
import { PIECES, spotOf } from '../src/placing.js';

const HOUR = 3600000, SPELL = 2 * HOUR, NIGHT = { night: true }, CLEAR = { day: true };

test('the sky: the same hour, moon and weather for everyone, from the clock alone', () => {
    const noon = skyOf(0, { hour: 12 }), late = skyOf(0, { hour: 23, moon: 0.5, weather: 'rain' });
    assert.ok(noon.day && !noon.night && daylightOf(noon) === 1);
    assert.ok(late.night && late.full && late.rain && !late.dark && daylightOf(late) === 0);
    assert.ok(skyOf(0, { hour: 6 }).morning && skyOf(0, { moon: 0.98 }).dark);
    assert.match(skyLine(late), /Night · full moon · rain/);
    // the weather holds for a spell, and all three kinds of it come
    const seen = new Set();
    for (let i = 0; i < 400; i++) { const w = weatherOf(i * SPELL); seen.add(w); assert.equal(weatherOf(i * SPELL + HOUR), w, 'it holds two hours'); }
    assert.deepEqual([...seen].sort(), ['clear', 'mist', 'rain']);
    // whatever a thing or an act is bound to is something the sky says
    for (const t of Object.values(THINGS)) if (t.when) assert.ok(WHEN[t.when] && t.when in noon, t.id + ': ' + t.when);
    for (const [kind, g] of Object.entries(GROWS)) for (const a of g.acts) { if (a.when) assert.ok(WHEN[a.when], kind + '.' + a.id); for (const id of a.from ?? []) assert.ok(THINGS[id], kind + '.' + a.id + ': ' + id); }
});

test('what is found depends on when: night things at night, rain things in rain — and the field notes remember', () => {
    // the same throw at the same hedge, by day and after dark
    assert.ok(['currants', 'rosehips'].includes(yieldOf('berries', 9, 0, CLEAR)), 'by day the best of the hedge is not there: the next best');
    assert.equal(yieldOf('berries', 9, 0, NIGHT), 'nightberries');
    assert.ok([0, 1, 2].some(die => yieldOf('berries', 5, die, { rain: true }) === 'dewberries'), 'in the rain there are dewberries');
    assert.ok([0, 1, 2].every(die => yieldOf('berries', 5, die, CLEAR) !== 'dewberries'), 'and not otherwise');
    assert.equal(yieldOf('lamppost', 9, 0, CLEAR, ['moth', 'firefly', 'lunamoth']), null, 'by day nothing comes to a lamp');
    assert.equal(yieldOf('lamppost', 9, 0, { night: true, full: true }, ['moth', 'firefly', 'lunamoth']), 'lunamoth');
    // an act bound to a time is refused at another
    const now = 1795900000000;
    assert.deepEqual(gather(blank(), 'crater', 'crater', now, 12, 'sing', CLEAR), { refused: 'when', when: 'full' });
    const sung = gather(old(), 'crater', 'crater', now, 12, 'sing', { full: true, night: true });
    assert.ok(sung.won && sung.sheet.marks['crater.sung'] && sung.fragment !== null && sung.sheet.marks['frag.' + sung.fragment]);
    // the crater: black glass sifted
    const sifted = gather(blank(), 'crater', 'crater', now, 19, 'main', CLEAR);
    assert.ok(sifted.won && countOf(sifted.sheet, sifted.thing) === sifted.got && ['flint', 'tektite', 'skyiron'].includes(sifted.thing));
    // what one has ever had is remembered, also when it is gone again
    const s = blank();
    hand(s, 'berries', 2); hand(s, 'berries', -2); hand(s, 'spade', 1);
    assert.deepEqual(s.found, ['berries', 'spade']);
    assert.deepEqual(soundSheet({ ...s, found: ['berries', 'dragon'], goods: { pike: 1 } }).found.sort(), ['berries', 'pike', 'spade']);
    assert.ok(Object.keys(THINGS).length > 130, 'there is a great deal to find (' + Object.keys(THINGS).length + ' things)');
});

test('the story comes in pieces: one not had yet each time, until all are had', () => {
    const s = old(), got = [];
    for (let i = 0; i < FRAGMENTS.length; i++) { const n = nextFragment(s, i * 7 + 3); assert.ok(n !== null && !got.includes(n)); got.push(n); s.marks['frag.' + n] = true; }
    assert.equal(nextFragment(s, 5), null);
    assert.ok(fragmentsOf(s).every(Boolean) && fragmentsOf(blank()).every(f => f === null));
    assert.ok(soundSheet(s).marks['frag.0'], 'kept with the sheet');
    // listening at the machine in the field brings one; a lost throw does not
    const now = 1795900000000, heard = gather(old(), 'scrap1', 'scrap', now, 19, 'listen', CLEAR), deaf = gather(old(), 'scrap1', 'scrap', now, 2, 'listen', CLEAR);
    assert.ok(heard.won && heard.fragment !== null && !deaf.won && deaf.fragment === null);
});

test('the village talks of what people came by', () => {
    const npc = FOLK[0], news = [{ who: 'Aino', kind: 'found', id: 'glassfish' }, { who: 'Ben', kind: 'read', id: 3 }, { who: 'Xerxes', kind: 'found', id: 'no such thing' }];
    const said = new Set(), plain = new Set();
    for (let slot = 0; slot < 400; slot++) { const now = slot * 26000 + 100, a = sayingOf(npc, now, [], news), b = sayingOf(npc, now, []); if (a) said.add(a); if (b) plain.add(b); assert.equal(!!a, !!b, 'they speak when they would have anyway'); }
    assert.ok([...said].some(l => l.includes('Aino') && l.includes('glass fish')) && [...said].some(l => l.includes('Ben')));
    assert.ok(![...said].some(l => l.includes('undefined') || l.includes('Xerxes')) && [...plain].every(l => !l.includes('Aino')));
    assert.ok([...said].some(l => plain.has(l)), 'and still say their own things');
});

test('outside the village: a crater one can walk down into, and the Lantern on a hill one can walk up', () => {
    const { net, plots, lane, landmarks } = seedVillage(), land = landOf({ plots, lane, landmarks, pond: POND, mounds: [LANTERN], craters: [CRATER] });
    for (const plot of plots) for (const [x, z] of plot.outline) assert.equal(land.heightAt(x, z), 0, 'the plots are level still');
    for (const [x, z] of lane) assert.equal(land.heightAt(x, z), 0);
    assert.equal(land.heightAt(...CRATER.at), 0, 'the floor of the crater');
    assert.equal(land.heightAt(CRATER.at[0] + CRATER.r - 0.5, CRATER.at[1] + 0.5), CRATER.rim, 'its rim');
    assert.equal(land.heightAt(...LANTERN.at), LANTERN.high, 'the top of the Lantern’s hill');
    // nowhere on the way in or up is a step of more than a metre
    const walkable = (from, to) => { let last = land.heightAt(...from); for (let i = 1; i <= 400; i++) { const h = land.heightAt(from[0] + (to[0] - from[0]) * i / 400, from[1] + (to[1] - from[1]) * i / 400); if (Math.abs(h - last) > 1) return false; last = h; } return true; };
    for (const a of [0, 2, 4, 6]) {
        const d = [Math.cos(a * Math.PI / 4), Math.sin(a * Math.PI / 4)];
        assert.ok(walkable([CRATER.at[0] + d[0] * (CRATER.r - 0.5), CRATER.at[1] + d[1] * (CRATER.r - 0.5)], CRATER.at), 'into the crater from ' + a * 45);
    }
    // and one who walks at the steps gets there: from the rim down to the stone
    const walk = walkOf(net, { terrain: land.heightAt });
    let body = { at: [CRATER.at[0] + CRATER.r - 0.5, CRATER.rim, CRATER.at[1] + 0.5], on: 'ground' };
    for (let i = 0; i < 1200 && Math.hypot(body.at[0] - CRATER.at[0], body.at[2] - CRATER.at[1]) > 2.5; i++) body = walk.move(body, -2.3 / 60, 0, 1 / 60, {});
    assert.ok(Math.hypot(body.at[0] - CRATER.at[0], body.at[2] - CRATER.at[1]) <= 2.6 && body.at[1] === 0, 'down to the stone (' + body.at.map(v => v.toFixed(1)) + ')');
    // pieces that do something are places with acts; each is named the same for everyone
    for (const id of ['firering', 'planter', 'benchkit', 'lamppost']) assert.ok(PIECES[id] && GROWS[id].acts.length >= 2, id);
    assert.match(spotOf(['firering', 12.5, -30, 0]), /^[a-z0-9]{1,12}$/);
    assert.notEqual(spotOf(['firering', 12.5, -30, 0]), spotOf(['firering', 12.5, -30.5, 0]));
    assert.ok(spotOf(['firering', -150, -100, 0]).length <= 12 && spotOf(['crate', 150, 100, 3]).length <= 12);
});
