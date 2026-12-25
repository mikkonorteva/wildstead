import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTS, STANDS, journalOf, nextOf, changesOf, wantsOf, standOf, tallyOf } from '../src/quests.js';
import { THINGS, GROWS, blank, soundSheet, gather, attempt, hand, countOf } from '../src/sheet.js';
import { FOLK, folkOf, hear, answer } from '../src/npcs.js';
import { FRAGMENTS, DEEP, nextFragment } from '../src/story.js';
import { daysHere, depthHere, cluesOf } from '../src/known.js';
import { old } from './old.js';

const NOW = 1795900000000, SKY = { day: true };
// An answer given by what it says (its beginning): → the sheet afterwards and the node it led to.
function say(sheet, npc, node, label, die = 10) {
    const heard = hear(sheet, npc, node, NOW), o = heard.options.find(x => x.label.startsWith(label));
    assert.ok(o, `${npc}.${node}: no answer beginning “${label}” among: ${heard.options.map(x => x.label).join(' | ')}`);
    const r = answer(sheet, npc, node, o.index, NOW, die);
    assert.ok(r, `${npc}.${node}: “${label}” was refused`);
    return r;
}
const offered = (sheet, npc, node, label) => hear(sheet, npc, node, NOW).options.some(x => x.label.startsWith(label));
const act = (sheet, spot, kind, id) => { const r = gather(sheet, spot, kind, NOW, 10, id, SKY); assert.ok(r && !r.refused && r.won, `${kind}.${id}: ${JSON.stringify(r?.refused ?? r?.won)}`); return r.sheet; };
const now = (sheet) => nextOf(sheet)?.step.id ?? nextOf(sheet)?.step.do ?? null;

test('the story is whole: every node led to is there, every mark and thing named exists', () => {
    for (const npc of FOLK) for (const [id, node] of Object.entries(npc.talk)) {
        assert.ok(typeof node.say === 'string' || typeof node.say === 'function', `${npc.id}.${id}`);
        assert.ok(node.options.length, `${npc.id}.${id}: a way on`);
        for (const o of node.options) {
            for (const to of o.check ? [o.won, o.lost] : [o.to]) assert.ok(to === null || npc.talk[to], `${npc.id}.${id} → ${to}`);
            for (const m of [...(o.gives?.marks ?? []), ...(o.gives?.unmark ?? [])]) assert.match(m, /^[a-z0-9.]{1,40}$/);
            for (const t of [...(o.gives?.bag ?? []), ...Object.keys(o.gives?.goods ?? {})]) assert.ok(THINGS[t], t);
        }
    }
    for (const q of QUESTS) {
        assert.ok(folkOf(q.from) && q.about && q.after && q.steps.length, q.id);
        for (const s of q.steps) { assert.ok(s.do && s.where && s.note, `${q.id}.${s.id}: said plainly — what, where, and what came of it`); if (s.at) assert.ok(folkOf(s.at)); }
    }
    for (const k of Object.keys(STANDS)) assert.ok(folkOf(STANDS[k].with));
    for (const [kind, id] of [['scrap', 'horn'], ['crater', 'horn'], ['crater', 'pocket'], ['relay', 'plate'], ['relay', 'ladder'], ['relay', 'closer']]) assert.ok(GROWS[kind].acts.find(a => a.id === id), `${kind}.${id}`);
});

test('Act One can be walked from the first hello to taking a side — without one lucky throw', () => {
    let s = old();   // (known to the three, their errands done: see the test below for how one gets there)
    assert.ok(journalOf(s).length === 3 && journalOf(s).every(j => j.done));
    assert.match(nextOf(s, NOW).step.do, /Wren/, 'with nothing in hand, one is told whom to talk to');
    assert.ok(wantsOf(s, 'wren', NOW) && !wantsOf(s, 'hollis', NOW) && !wantsOf(s, 'juno', NOW), 'one of them to begin with, not all three at once');
    assert.match(hear(s, 'wren', 'start', NOW).say, /ledger/, 'she brings it up herself');

    // A name in brass
    let before = s;
    s = say(s, 'wren', 'start', 'What ledger?').sheet;
    assert.deepEqual(changesOf(before, s).map(c => [c.kind, c.quest.id]), [['begun', 'brass']]);
    assert.equal(now(s), 'read');
    before = s; s = act(s, 'lantern', 'relay', 'plate');
    assert.deepEqual(changesOf(before, s).map(c => [c.kind, c.step?.id]), [['step', 'ask']]);
    assert.equal(gather(s, 'lantern', 'relay', NOW + 1000, 10, 'plate', SKY).refused, 'wait', 'a sure thing that tells is not done over and over');
    assert.ok(wantsOf(s, 'wren'));
    before = s; s = say(s, 'wren', 'start', 'One line has been filed off').sheet;
    assert.ok(changesOf(before, s).some(c => c.kind === 'done' && c.quest.id === 'brass'));
    assert.ok(!offered(s, 'wren', 'filed', 'The line began with a W'), 'only one who looked closer can say so');
    assert.match(nextOf(s).step.do, /Hollis/, 'and it leads on');

    // The forty-first lamp
    s = say(s, 'hollis', 'start', 'Wren says I should ask').sheet;
    assert.equal(now(s), 'find');
    assert.equal(say(s, 'wren', 'start', 'Hollis wants the lantern').to, 'keynot', 'not for a stranger');
    s = say(s, 'wren', 'start', 'That pack looks heavy').sheet;
    const key = say(s, 'wren', 'start', 'Hollis wants the lantern');
    assert.equal(key.to, 'keyhollis'); s = key.sheet;
    s = attempt(s, 'store', 'unlock', NOW).sheet;
    assert.ok(s.bag.includes('lantern'));
    assert.equal(now(s), 'show');
    assert.ok(!offered(s, 'hollis', 'start', 'Hold on'), 'no oil, no flame');
    hand(s, 'oil', 1);
    s = say(s, 'hollis', 'start', 'Hold on').sheet;
    assert.ok(s.marks['lantern.known'] && s.marks['lantern.filled'] && countOf(s, 'oil') === 0);
    assert.equal(now(s), 'climb');
    assert.equal(gather(s, 'lantern', 'relay', NOW, 10, 'ladder', SKY).refused, 'tool');
    s.bag.push('gloves');
    s = act(s, 'lantern', 'relay', 'ladder');
    assert.equal(now(s), 'tell');
    s = say(s, 'hollis', 'start', 'The lens is gone').sheet;
    assert.ok(journalOf(s).find(j => j.quest.id === 'lamp').done);
    assert.ok(!journalOf(s).some(j => j.quest.id === 'winters'), 'half the truth is not enough to press Wren');

    // Forty times apart
    assert.match(nextOf(s).step.do, /Juno/);
    s = say(s, 'juno', 'start', 'What is the machine').sheet;
    assert.ok(s.bag.includes('earhorn'));
    s = act(s, 'scrap1', 'scrap', 'horn');
    s = act(s, 'crater', 'crater', 'horn');
    assert.equal(now(s), 'report');
    s = say(s, 'juno', 'start', 'I listened to both').sheet;
    assert.ok(!offered(s, 'juno', 'start', 'Here:'), 'nothing to hand over yet');
    s = act(s, 'crater', 'crater', 'pocket');
    s = say(s, 'juno', 'start', 'Here: a handful').sheet;
    assert.ok(s.marks['count.iron'] && countOf(s, 'tektite') === 0);
    assert.match(hear(s, 'juno', 'grown2', NOW).say, /unscrewed/, 'she puts it together with what Hollis was told');

    // Eleven winters
    assert.equal(now(s), 'confront');
    assert.ok(wantsOf(s, 'wren'));
    let at = say(s, 'wren', 'start', '(Set the lantern down');
    assert.equal(at.to, 'lit');
    for (let i = 0; i < 6 && at.to !== 'start'; i++) at = answer(at.sheet, 'wren', at.to, 0, NOW, 10);
    s = at.sheet;
    assert.ok(s.marks['wren.told'] && !offered(s, 'wren', 'start', '(Set the lantern down'));
    assert.equal(now(s), 'stand');
    assert.ok(['wren', 'hollis', 'juno'].every(id => wantsOf(s, id)), 'each of the three has their say');
    s = say(s, 'hollis', 'start', 'Wren told me').sheet;
    s = say(s, 'hollis', 'light', 'I stand with you').sheet;
    assert.equal(standOf(s), 'light');
    assert.equal(nextOf(s), null, 'Act One is told');
    assert.ok(journalOf(s).length === 7 && journalOf(s).every(j => j.done));
    // …and a mind can be changed
    s = say(s, 'juno', 'ask', 'I stand with you').sheet;
    assert.ok(standOf(s) === 'ask' && !s.marks['stand.light']);
    assert.ok(!offered(s, 'juno', 'ask', 'I stand with you'));
    // all of it is kept with the sheet
    const kept = soundSheet(JSON.parse(JSON.stringify(s)));
    assert.ok(journalOf(kept).every(j => j.done) && standOf(kept) === 'ask' && kept.bag.includes('earhorn') && kept.bag.includes('lantern'));
});

test('what was done before anyone asked counts — and luck and liking open shorter roads', () => {
    // somebody who went to the hill first, and looked closer
    let s = old();
    s = act(s, 'lantern', 'relay', 'plate');
    const closer = gather(s, 'lantern', 'relay', NOW, 19, 'closer', SKY);
    assert.ok(closer.won && closer.sheet.marks['brass.w']); s = closer.sheet;
    s = say(s, 'wren', 'start', 'One line has been filed off').sheet;
    assert.ok(journalOf(s).find(j => j.quest.id === 'brass').done, 'begun and done in one breath');
    const caught = say(s, 'wren', 'filed', 'The line began with a W');
    assert.ok(caught.sheet.marks['brass.caught'] && caught.to === 'filedw');
    // pressed with words alone: a good throw does it, a poor one does not — and she can be asked again another day
    const ready = old(); Object.assign(ready.marks, { 'lamp.told': true, 'count.iron': true });
    assert.equal(nextOf(ready).step.id, 'confront');
    assert.equal(say(ready, 'wren', 'start', 'The lens was unscrewed', 20).to, 'tell1');
    const lost = say(ready, 'wren', 'start', 'The lens was unscrewed', 2);
    assert.equal(lost.to, 'notyet');
    assert.ok(hear(lost.sheet, 'wren', 'start', NOW).options.find(o => o.label.startsWith('The lens was unscrewed')).waits);
    assert.ok(!offered(ready, 'wren', 'start', 'You know me by now'));
    ready.folk.wren.liking = 3;
    assert.ok(offered(ready, 'wren', 'start', 'You know me by now'), 'a friend is simply told');
});

test('to a newcomer the village is a village: errands first, and what the place is only with time', () => {
    const DAY = 86400000, T0 = NOW;
    let s = blank(); s.done['here.since'] = T0;
    const all = (sheet, npc, at) => hear(sheet, npc, 'start', at).options.map(o => o.label).join(' | ');
    // the first hello: no ledger, no Quiet, no machine — a shopkeeper, a man who walks the lane, a mechanic
    for (const npc of FOLK) assert.doesNotMatch(hear(s, npc.id, 'start', T0).say + all(s, npc.id, T0), /ledger|Quiet|Orrery|Kept|machine under|brass/i, npc.id);
    assert.match(nextOf(s, T0).step.do, /Wren/);
    // what they tell a stranger about the place is what anyone would
    for (const [npc, node] of [['wren', 'before'], ['wren', 'coins'], ['hollis', 'hill'], ['hollis', 'lamps'], ['juno', 'core'], ['juno', 'listen']]) {
        const heard = hear(s, npc, node, T0);
        assert.doesNotMatch(heard.say, /Orrery|Quiet|relay|ledger|Kept/, `${npc}.${node}`);
        assert.ok(heard.options.length && !heard.options.some(o => /stayed|lit again/.test(o.label)));
    }
    // the three errands, each with something plain to do next
    const give = (sheet, npc, label, at) => { const o = hear(sheet, npc, 'start', at).options.find(x => x.label.startsWith(label)); assert.ok(o, `${npc}: “${label}” among ${all(sheet, npc, at)}`); return answer(sheet, npc, 'start', o.index, at, 10).sheet; };
    s = give(s, 'wren', 'Is there anything I can do', T0);
    assert.equal(nextOf(s, T0).quest.id, 'sweet');
    assert.match(nextOf(s, T0).step.do, /berries/);
    assert.ok(!all(s, 'wren', T0).includes('Here: berries'));
    hand(s, 'berries', 3); hand(s, 'currants', 2);
    assert.equal(nextOf(s, T0).step.id, 'bring');
    s = give(s, 'wren', 'Here: berries', T0);
    assert.ok(s.marks['settle.wren'] && countOf(s, 'bun') === 2 && countOf(s, 'berries') === 0 && countOf(s, 'currants') === 1 && s.folk.wren.liking === 1);
    assert.match(nextOf(s, T0).step.do, /Hollis/);
    s = give(s, 'hollis', 'Can I do anything', T0);
    hand(s, 'wood', 3);
    s = give(s, 'hollis', 'Here: wood', T0);
    assert.ok(s.marks['settle.hollis'] && countOf(s, 'wood') === 0 && countOf(s, 'torch') === 1);
    s = give(s, 'juno', 'Do you need a hand', T0);
    assert.ok(s.bag.includes('spade'), 'a spade lent: the ground can be dug from the first day');
    hand(s, 'wire', 2);
    s = give(s, 'juno', 'Here: two pieces', T0);
    assert.ok(s.marks['settle.juno'] && countOf(s, 'wire') === 0 && s.bag.includes('spade'));
    assert.ok(journalOf(s).length === 3 && journalOf(s).every(j => j.done));
    // …and then nothing presses: nobody has more to say to someone they met today, and nobody says that there is more
    const idle = nextOf(s, T0 + 3600000);
    assert.ok(idle && idle.quest === null && !idle.step.at && /Stay a while/.test(idle.step.do));
    assert.ok(FOLK.every(npc => !wantsOf(s, npc.id, T0 + 3600000)));
    assert.equal(answer(s, 'hollis', 'start', hear(s, 'hollis', 'start', T0).options.find(o => o.label.startsWith('You keep saying')).index, T0).to, 'early');
    assert.equal(answer(s, 'juno', 'start', hear(s, 'juno', 'start', T0).options.find(o => o.label.startsWith('What is under')).index, T0).to, 'machineearly');
    // the strange places are only places
    for (const [spot, kind, id] of [['lantern', 'relay', 'plate'], ['crater', 'crater', 'hand'], ['scrap1', 'scrap', 'listen'], ['lantern', 'relay', 'climb']]) {
        const seen = gather(s, spot, kind, T0, 20, id, SKY);
        assert.ok(seen.far && !seen.thrown && seen.fragment === null && seen.sheet.marks[`seen.${kind}.${id}`] && Object.keys(seen.sheet.marks).length === Object.keys(s.marks).length + 1, `${kind}.${id}`);
    }
    // what one overhears is odd, not an explanation
    assert.equal(depthHere(s, T0 + DAY), 0);
    const first = FRAGMENTS.map((_, i) => i).filter(i => DEEP[i] === 0), heardNow = new Set();
    for (let luck = 0; luck < 60; luck++) heardNow.add(nextFragment(s, luck, T0 + DAY));
    assert.ok(first.length >= 6 && [...heardNow].every(i => DEEP[i] === 0), 'only the odd things');
    assert.equal(DEEP.length, FRAGMENTS.length);
    // two days on Wren brings up the ledger herself; Hollis and Juno a day after that; the night of the Quiet not for a week
    assert.ok(!wantsOf(s, 'wren', T0 + 1.9 * DAY) && wantsOf(s, 'wren', T0 + 2.1 * DAY));
    assert.match(hear(s, 'wren', 'start', T0 + 2.1 * DAY).say, /ledger/);
    assert.match(hear(s, 'wren', 'before', T0 + 2.1 * DAY).say, /Orrery/);
    assert.ok(all(s, 'hollis', T0 + 2.1 * DAY).includes('You keep saying') && answer(s, 'hollis', 'start', hear(s, 'hollis', 'start', T0 + 3.1 * DAY).options.find(o => o.label.startsWith('You keep saying')).index, T0 + 3.1 * DAY).to === 'count');
    assert.ok(all(s, 'juno', T0 + 3.1 * DAY).includes('What is the machine under the field counting?'));
    assert.ok(gather(s, 'lantern', 'relay', T0 + 2.1 * DAY, 10, 'plate', SKY).sheet.marks['lantern.read']);
    Object.assign(s.marks, { 'lamp.told': true, 'count.iron': true });
    const soon = hear(s, 'wren', 'start', T0 + 4 * DAY).options.filter(o => o.label.startsWith('The lens was unscrewed'));
    assert.ok(soon.length === 1 && !soon[0].check && answer(s, 'wren', 'start', soon[0].index, T0 + 4 * DAY).to === 'toosoon');
    assert.ok(hear(s, 'wren', 'start', T0 + 7.1 * DAY).options.find(o => o.label.startsWith('The lens was unscrewed')).check);
    assert.ok(daysHere(s, T0 + 7.1 * DAY) > 7);
});

test('but whoever catches on and goes looking is not made to wait', () => {
    const T0 = NOW, look = (sheet, spot, kind, id) => gather(sheet, spot, kind, T0, 20, id, SKY);
    const give = (sheet, npc, label) => { const o = hear(sheet, npc, 'start', T0).options.find(x => x.label.startsWith(label)); assert.ok(o, `${npc}: “${label}”`); return answer(sheet, npc, 'start', o.index, T0, 10); };
    let s = blank(); s.done['here.since'] = T0;
    for (const id of ['wren', 'hollis', 'juno']) { s.folk[id] = { met: T0, liking: 0 }; s.marks[`settle.${id}`] = true; }
    assert.equal(cluesOf(s), 0);
    assert.ok(!wantsOf(s, 'wren', T0));
    // the plate, the stone at the crag: only looked at — but looked at
    let seen = look(s, 'lantern', 'relay', 'plate'); assert.ok(seen.far); s = seen.sheet;
    assert.ok(look(s, 'lantern', 'relay', 'plate').far, 'once is not enough');
    seen = look(s, 'stones1', 'stones', 'main'); assert.ok(seen.far); s = seen.sheet;
    assert.equal(cluesOf(s), 2);
    // …and now the plate is read, the same afternoon, and Wren brings up the ledger
    seen = look(s, 'lantern', 'relay', 'plate');
    assert.ok(!seen.far && seen.sheet.marks['lantern.read'] && seen.sign === 'count'); s = seen.sheet;
    assert.ok(wantsOf(s, 'wren', T0) && /ledger/.test(hear(s, 'wren', 'start', T0).say));
    // a question turned aside counts too: ask Hollis what he counts, and the next time he says
    const aside = give(s, 'hollis', 'You keep saying');
    assert.equal(aside.to, 'early'); s = aside.sheet;
    assert.equal(cluesOf(s), 3);
    assert.equal(give(s, 'hollis', 'You keep saying').to, 'count');
    assert.ok(hear(s, 'juno', 'start', T0).options.some(o => o.label.startsWith('What is the machine under the field counting?')));
    assert.ok(depthHere(s, T0) === 1 && daysHere(s, T0) === 3);
    // somebody who never met Juno is still a stranger to her, however much they have seen
    const lone = JSON.parse(JSON.stringify(s)); delete lone.folk.juno;
    assert.ok(!hear(lone, 'juno', 'start', T0).options.some(o => o.label.startsWith('What is the machine under the field counting?')));
});

test('where the village stands is everyone’s word, counted', () => {
    const one = (k) => { const s = blank(); if (k) s.marks['stand.' + k] = true; return s; };
    assert.deepEqual(tallyOf([]), { count: { light: 0, ask: 0, dark: 0 }, leads: null });
    assert.equal(tallyOf([one('dark'), one(null), null]).leads, 'dark');
    assert.equal(tallyOf([one('dark'), one('ask')]).leads, null, 'level: nothing changes');
    assert.deepEqual(tallyOf([one('ask'), one('ask'), one('light')]), { count: { light: 1, ask: 2, dark: 0 }, leads: 'ask' });
});
