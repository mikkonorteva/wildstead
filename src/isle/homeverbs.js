// The islands gone about the old way: the same panel as on the adventure islands (verbs.js) — six verbs, the
// sentence they make, and what one has on one — in place of the bar with its squares and of the menu at the pointer.
// A click does the usual thing with what is clicked, the right button looks; a verb first does that. What can be done
// with a thing is what it always was (main.js rowsFor): each of it under the verb it belongs to (answers.js), and what
// has nothing under a verb has a word to say about it.
//
//   const home = homeVerbs({ rowsFor, primaryOf, bag, use, with: withThing, give, note, say, menu, tools })
//       bag()          → [{ id, name, icon, n?, on?, key? }] what one carries
//       use(id)        that thing by itself: eaten, readied, taken in hand
//       waits(id)      → what a second click on it does ('eat it'), when it may as well be used with something else; or null
//       withThing(id, t) → run or null · give(id, t) → run or null   (null: it does not go together, and one says so)
//       note(id)       what a thing one carries looks like
//       say(text)      one's own words · menu(name, rows, e): which of several · tools: verbs.js
//   home.show(on) · home.on() · home.fresh() · home.point(t) · home.click(t, e, second) → whether it was its · home.key(k)
import { VERBS } from '../adventure/engine.js';
import { verbPanel } from './verbs.js';
import { asMine, lookLine, mixLine, refusal, shortName, verbOf } from './answers.js';

const LIVING = new Set(['folk', 'person', 'critter', 'animal', 'pet']);
const lc = (s) => s[0].toLowerCase() + s.slice(1);
export function homeVerbs({ mix = () => false, rowsFor, primaryOf, bag, use, waits, withThing, give, note, say, menu, aloud, tools, tale = null }) {
    let answer = null, on = false, verb = null, first = null, hot = null, over = null, had = [];
    const nameOf = (id) => lc(had.find(b => b.id === id)?.name ?? id);
    const rowsOf = (t) => rowsFor(t).rows.filter(r => r[0] !== 'Walk here');
    // What a verb does with a thing: the rows under it. To use a thing with nothing else to it is to do the usual with it.
    function under(v, t) {
        if (t.kind === 'curio') return [];
        const rows = rowsOf(t), of = rows.filter(r => verbOf(t, r[0]) === v);
        if (of.length) return of;
        if (t.kind === 'spot' && v === 'Take') return rows.filter(r => r[0] === 'Look closer');   // (what grows there is had by going up to it)
        if (v !== 'Use') return of;
        if (LIVING.has(t.kind)) return [];   // (somebody, or something, that is alive: not to be used without a word of how)
        const main = primaryOf(rows); return main && !/^Look$/.test(main[0]) ? [main] : [];
    }
    const usual = (t) => { if (t.kind === 'curio') return t.verb; if ((t.kind === 'animal' && !t.beast.down) || (t.kind === 'body' && t.body.kind === 'boulder')) return 'Look at'; const main = primaryOf(rowsOf(t)); return main ? verbOf(t, main[0]) : 'Look at'; };
    const clear = () => { verb = null; first = null; };
    // ---- the sentence ----
    function paint() {
        const t = hot, v = verb ?? (t ? usual(t) : over ? 'Use' : null);
        panel.held(verb, t || over ? v : null); panel.items(had.map(b => [b.id, b.name, b.icon, b]), first);
        let text = '', live = !!(t || over || first);
        if (first) {
            const again = over === first && verb === 'Use' ? waits(first) : null, b = t ? shortName(t) : over && over !== first ? nameOf(over) : '';
            text = again ? `Use ${nameOf(first)} — ${again}` : `${verb} ${nameOf(first)} ${verb === 'Give' ? 'to' : 'with'} ${b}`.trim();
        } else if (over) text = `${v} ${nameOf(over)}`;
        else if (t) {
            const rows = under(v, t); if (v === 'Use' && rows.length === 1 && rows[0][0] === 'Attack') { panel.sentence(`Attack ${shortName(t)}`, live); return; }
            const hint = v === 'Look at' || v === 'Talk to' ? (rows.find(r => /^Look (?!closer)/.test(r[0]))?.[0].replace(/^Look /, '') ?? '') : rows.length === 1 ? rows[0][0].replace(/ · /, ' with the ') : '';
            text = v === 'Give' ? `Give something to ${shortName(t)}` : `${v} ${shortName(t)}`; if (v !== 'Give' && hint && !hint.toLowerCase().startsWith(v.toLowerCase())) text += ` — ${lc(hint)}`;
        } else if (verb) text = verb;
        panel.sentence(text, live);
    }
    // ---- doing it ----
    function look(t) {
        const mine = lookLine(t), row = rowsOf(t).find(r => /^Look$/.test(r[0]));
        if (mine) say(mine); else if (row) aloud(asMine, () => row[1]()); else say(refusal('Look at', t));
    }
    function perhaps(v, t, e) {
        clear();
        let rows = under(v, t); if (v === 'Look at' && rows.some(r => r[0] !== 'Look')) rows = rows.filter(r => r[0] !== 'Look');   // (looked closer at, if there is such a thing: the right button only looks)
        if (v === 'Look at' && !rows.some(r => !/^Look$/.test(r[0]))) look(t);
        else if (rows.length === 1 && rows[0][2] !== 'danger') rows[0][1]();
        else if (rows.length) { const main = primaryOf(rows); menu(`${v} ${shortName(t)}`, rows.map(r => (r === main && r[2] !== 'danger' ? [r[0], r[1], 'main'] : r)), e); }
        else say(refusal(v, t));
        paint();
    }
    function item(id, second = false) {
        if (tale && (tale.has(id) || (first && tale.has(first)))) {   // (a thing of the island's own story: hometale.js)
            const v = verb, a = first; if (tale.busy()) return;
            if (second || (v === 'Look at' && !a)) { clear(); if (tale.has(id)) tale.act('Look at', id); else note(id); }
            else if (a) { clear(); if (a === id) tale.act('Use', id); else if (tale.has(id) && tale.has(a)) tale.act('Use', a, id); else say(mixLine()); }
            else if (v === 'Take' || v === 'Open' || v === 'Talk to') { clear(); tale.act(v, id); }
            else { verb = v ?? 'Use'; first = id; }
            paint(); return;
        }
        if (second || (verb === 'Look at' && !first)) { clear(); note(id); paint(); return; }
        if (first) { const same = first === id, was = verb, a = first; clear(); if (!same) { if (!mix(a, id)) say(mixLine()); } else if (was === 'Use') use(a); paint(); return; }
        if (verb === 'Give') { first = id; paint(); return; }
        if (verb === 'Take') { clear(); say('I have it already.'); paint(); return; }
        if (verb === 'Talk to' || verb === 'Open') { const v = verb; clear(); say(v === 'Open' ? 'It is as open as it gets.' : 'I talk to my things more than I used to.'); paint(); return; }
        if (waits(id)) { verb = 'Use'; first = id; paint(); return; }
        clear(); use(id); paint();
    }
    const panel = verbPanel({ verbs: VERBS, cells: () => (innerWidth < 761 && innerHeight > innerWidth ? 8 : 16), tools,   // (a phone held upright: one row of them, the rest a page on)
         verb: (v) => { first = null; verb = verb === v ? null : v; paint(); }, item, say: (id) => answer?.(id), over: (id, quiet) => { over = id; if (!quiet) paint(); } });
    return {
        el: panel.el, on: () => on,
        show(now) { if (now === on) return; on = now; document.body.classList.toggle('homeverbs', on); panel.show(on); hot = over = null; clear(); if (on) this.fresh(); },
        fresh() { had = bag(); if (first && !had.some(b => b.id === first)) clear(); if (on) paint(); },
        point(t) { if ((t?.key ?? null) !== (hot?.key ?? null) || t?.name !== hot?.name) { hot = t; paint(); } },
        click(t, e, second = false) {
            if (!on) return false;
            if (!t) { if (verb) { clear(); paint(); } return false; }
            if (t.kind === 'curio' && (second || !first)) { const v = second ? 'Look at' : verb ?? t.verb; clear(); if (v === 'Give') say('I would have to have something to give.'); else tale.act(v, t.id); paint(); return true; }
            if (second) { clear(); look(t); paint(); return true; }
            if (first) { const v = verb, a = first; clear(); const run = v === 'Give' ? give(a, t) : withThing(a, t); if (run) run(); else say(v === 'Give' ? 'I do not think it wants it.' : mixLine()); paint(); return true; }
            if (verb === 'Give') { const rows = under('Give', t); if (!rows.length) { clear(); say(refusal('Give', t)); paint(); return true; } }
            perhaps(verb ?? usual(t), t, e); return true;
        },
        talk(list, asked, say) { answer = say ?? null; panel.talk(list, asked); },   // (what one can say just now, in place of the verbs)
        key(k) { if (on && k === 'escape' && verb) { clear(); paint(); return true; } return false; },
        debug: { state: () => ({ on, verb, first, hot: hot?.key ?? null, over }), text: () => panel.el.querySelector('.adv-sentence').textContent, verb: (v) => { first = null; verb = v; paint(); }, item, under: (v, t) => under(v, t).map(r => r[0]), usual },
    };
}
