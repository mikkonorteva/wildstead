// One's sheet on the screen, and the places where something is tried: the panel for both, and the keeping of the
// sheet (in one's own part of the register, as one's house is: the key `sheet`).
//
//   const who = character({ registry, panel, button, notice, tell })
//                 panel: the element both are shown in; button: opens the sheet; tell(text): said aloud in the village
//   who.sheet()        → one's sheet, or null before it is made
//   who.open()         the sheet (or, the first time, its making)
//   who.visit(placeId) a place one has walked up to: what is there, and the ways to go about it
//   who.talk(npcId)    one of the village's own people talked with (npcs.js); ended(fn): told when a talk is over
//                      — what each says stands over their head (speaks: { say(npcId | 'me', text, { mood }) → a promise,
//                      next(), clear() } — said.js, main.js), and then what one can answer is at the bottom
//                      — and traded with, haggled with, given things, from the talk
//   who.gather(spot)   a place that gives something (wild.js: { id, kind }) gathered from: the throw, and what came of it
//                      — it opens the place: every act there (things.js GROWS), each a throw of its own
import { carry } from './drag.js';
import { showPurse } from './isle/verbs.js';
import { COINS, give as giveThing, waiting, take, settled, pruned, soundGifts, soundTaken, nameOf } from './gifts.js';
import { splitBlock, joinHalves, spend, ABILITIES, needFor, loadOf, carryOf, weightOf, CARRY, soundStore, SKILLS, THINGS, PLACES, GROWS, AGAIN, START, MOST, SPARE, blank, soundSheet, levelOf, toNext, bonusOf, chanceFor, attempt, gather, againAt, tooSoon, FX, coinsOf, daysToNew, countOf, hand, RECIPES, canMake, haveFor, make as makeThing, effectsOf, use, throwFor, rest as lieDown, rise as getUp, resting as lying, restPool, doubled } from './sheet.js';
import { ISLE } from './place.js';
import { known, earned, TROPHY_BY_MARK } from './isle/trophies.js';
import { trophyDisplay } from './isle/trophyview.js';
import { soundRooms } from './furnish.js';
import { sidesOf, sideNext, rewarded, givesText } from './sides.js';
import { WAYS } from './things.js';
import { folkOf, hear, answer, tradeWith, trade, haggle, give, buyersOf } from './npcs.js';
import { iconOf } from './icons.js';
import { skyOf, skyLine, WHEN } from './sky.js';
import { FRAGMENTS, fragmentsOf, nextFragment } from './story.js';
import { RECORDS, INSCRIPTIONS, HOLD, signOf, signsOf, recordsOf, readingOf, recordsWith, forgetSign, learnSign, learnRecord, hasSeen } from './relics.js';
import { STANDS, standOf, tallyOf, journalOf, nextOf, changesOf, WAIT } from './quests.js';
import { daysHere } from './known.js';
import { WEAPONS, huntingWith, farOf, huntChanceOf } from './combat.js';
import { FISHING, fishFor } from './fishing.js';
import { search, armed, force } from './rummage.js';

const el = (tag, cls, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
// A coin, drawn: money has no drawing among the things (icons.js), being none of them.
const COIN = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8.2\" fill=\"#a9781f\" stroke=\"#ffd98a\" stroke-width=\"1.5\"/><circle cx=\"12\" cy=\"12\" r=\"4.6\" fill=\"none\" stroke=\"#ffd98a\" stroke-width=\"1.1\"/><circle cx=\"12\" cy=\"12\" r=\"1.3\" fill=\"#ffd98a\" stroke=\"none\"/></svg>";
const two = (n) => String(n).padStart(2, '0');
// The bag's shelves: what one carries, by what it is for.
const SHELVES = [['all', 'All'], ['gear', 'Gear'], ['food', 'Food'], ['blocks', 'Blocks'], ['build', 'To build'], ['finds', 'Finds']];
const shelfOf = (thing) => (thing.eat ? 'food' : thing.tags.includes('block') ? 'blocks' : thing.tags.includes('place') || thing.tags.includes('wood') || thing.tags.includes('timber') ? 'build' :   // (wood and planks: what a house out on a homestead is built of — Mikko 1.12.2026 looked for his wood and did not find it in Finds)
    ['tool', 'weapon', 'ammo', 'worn', 'armour', 'dig', 'heavy'].some(t => thing.tags.includes(t)) ? 'gear' : 'finds');
const clock = (at) => { const d = new Date(at); return `${two(d.getDate())}.${two(d.getMonth() + 1)}. ${two(d.getHours())}:${two(d.getMinutes())}`; };

export function character({ cue = () => {}, registry, panel, button, notice, tell, quest = null, acting = () => {}, place = () => {}, placing = () => null, stop = () => {}, sky = () => skyOf(), recallTrophy = null, looks = null, onBar = null, menu = null, speaks = null }) {   // menu(name, rows, event): a list at the pointer (main.js showMenu) — the right button on a thing of the bag   // onBar: { usable(thingId), put(thingId) } — the hotbar (dock.js): a thing of the bag put on it   // looks(): how one looks, chosen (lookview.js: { el, dispose }) — the Look tab of the sheet   // placing(): the thing of the bag one has in hand to dig with or put down (main.js), or null; stop(): it is put away   // quest: the element what to do next is shown in (a click on it opens the journal)   // sky(): the hour, moon and weather it is (sky.js)   // place(thingId): a thing of the bag is to be put down on the map (main.js)   // acting(what, kind): what the body is to be seen doing — 'gather' (of a kind), 'make', 'eat', 'give'
    let register = null, showing = null, busy = false, talking = null, onEnd = () => {};   // talking: { npc, node, last }
    const purse = () => { const s = sheet(); showPurse(s ? coinsOf(s) : null); button.textContent = s ? `Me · ${coinsOf(s)} ${coinsOf(s) === 1 ? 'coin' : 'coins'}` : 'Me'; tracker(); };
    // (every sheet written goes through here: rested, what one learns counts double — sheet.js doubled)
    // (the look's own view — a Look tab open — is not made again for every word of the others)
    registry.then((r) => { register = Object.create(r); register.set = (patch) => r.set(patch?.sheet && r.me ? { ...patch, sheet: doubled(soundSheet(r.people().get(r.me)?.data.sheet), patch.sheet) } : patch); purse(); warn(); r.on(() => { warn(); purse(); if (showing && !busy && !(showing === 'sheet' && sheetTab === 'look')) show(showing); }); });
    // (one's own could not be read, or one is here in another window: said once — and nobody is made anew over what there is)
    let warned = null;
    const warn = () => { const why = register.unread ?? null; if (why && why !== warned) notice(why); warned = why; };
    const unread = () => { if (register.unread) notice(register.unread); return !!register.unread; };
    const sheet = () => (register?.me ? soundSheet(register.people().get(register.me)?.data.sheet) : null);
    const keep = async (s, more = null) => { const before = sheet(); try { await register.set({ sheet: s, ...more }); journalChanged(before, s); purse(); return true; } catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return false; } };
    // The weapon one has ready (the key `hold` of one's part of the register: the others can see what one carries in
    // one's hands) — of what one carries, or none: then a fight is met with the best one has (combat.js weaponOf).
    const held = () => { const s = sheet(), id = register?.me ? register.people().get(register.me)?.data.hold : null; return s && typeof id === 'string' && WEAPONS[id] && countOf(s, id) > 0 ? id : null; };
    async function ready(id) {
        const s = sheet();
        if (!register?.me || busy || (id && !(s && WEAPONS[id] && countOf(s, id) > 0))) return false;
        busy = true;
        try { await register.set({ hold: id ?? null }); return true; }
        catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return false; }
        finally { busy = false; }
    }
    // An animal hunted (animals.js, main.js): a shot at it, or a blow, with the weapon one has ready — or the best one
    // carries. The further off and the warier it is, the harder — and the more one has hunted, the easier; what is
    // shot is spent, hit or not.
    //   → { refused: why } | { won, weapon } — fired(weaponId): told the moment it is loosed, before the throw is shown
    //   shot: { weapon, part } — it was aimed at through one's own eyes and the shot went into it (main.js fireShot):
    //   the round is spent already, and the throw is easier for it — easier still in the head (Mikko 30.11.2026:
    //   "Hunt pitäisi mennä samalla ampumismekaniikalla ja arvanheitolla")
    async function hunt({ name, need, far, yields, aware, shot = null }, fired = () => {}) {
        const s = sheet();
        if (!s || busy) return { refused: null };
        const id = shot?.weapon ?? huntingWith(s, far, held()), w = WEAPONS[id], reach = farOf(id);
        if (id === 'fists') return { refused: 'You have nothing to hunt with. A sling is reeds, plaited; a spear is flint and a pole.' };
        if (!shot && w.ammo && !countOf(s, w.ammo)) return { refused: `Nothing to shoot: the ${plain(id)} wants ${THINGS[w.ammo] ? plain(w.ammo) : w.ammo}.` };
        if (!shot && far > reach) return { refused: w.kind === 'melee' ? `Too far for a blow with the ${plain(id)}. Get within arm's reach — if it lets you.` : `Too far for the ${plain(id)}: it carries ${reach} m, and that is ${Math.round(far)}.` };
        const skill = w.kind === 'melee' ? 'melee' : 'aim', bonus = bonusOf(s, skill).total;
        const chance = huntChanceOf({ bonus, need, far, weapon: id, aware, hunting: bonusOf(s, 'hunting').level, shot: shot ? (shot.part === 'head' ? 'head' : 'body') : null });
        const thrown = throwFor(s, skill, needFor(bonus, chance)), next = JSON.parse(JSON.stringify(s));
        if (w.ammo && !shot) hand(next, w.ammo, -1);
        next.xp[skill] = (next.xp[skill] || 0) + (thrown.won ? 2 : 1);
        if (thrown.won) next.xp.hunting = (next.xp.hunting || 0) + 1;   // (what it yields is had at it: one walks over and dresses it — main.js dressAt)
        busy = true;
        fired(id);
        await roll(s, skill, thrown, `${w.kind === 'melee' ? 'A blow at' : 'A shot at'} ${name.toLowerCase()}, ${Math.round(far)} m off${shot ? (shot.part === 'head' ? ' — in the head' : ' — it went in') : ''}`);
        const kept = await keep(next);
        busy = false;
        if (!kept) return { refused: null };
        notice(thrown.won ? `Down. ${name} lies where it fell — go to it, and skin and dress it for its ${[...new Set(yields.map(([thing]) => plain(thing).toLowerCase()))].join(' and ')}.` : shot ? 'It went in — but not deep enough to drop it. It is off, bleeding: follow the blood, and it will not get far.' : 'Missed — and it will not wait for another.');
        return { won: thrown.won, weapon: id };
    }
    // A fish struck (main.js, fishing.js): a throw of one's Fishing — the fish of that water and that sky, or it gets away.
    async function landFish(water, sky) {
        const s = sheet();
        if (!s || busy) return null;
        const thrown = throwFor(s, 'fishing', FISHING.need), next = JSON.parse(JSON.stringify(s));
        next.xp.fishing = (next.xp.fishing || 0) + (thrown.won ? 2 : 1);
        const got = thrown.won ? fishFor(water.kind, thrown.total - FISHING.need, thrown.die, sky) : null;
        if (got) hand(next, got, 1);
        busy = true;
        await roll(s, 'fishing', thrown, `A strike, in ${water.name}`);
        const kept = await keep(next);
        busy = false;
        return kept ? { won: thrown.won, got } : null;
    }
    // The chance one would have at an animal so far off, with the weapon made ready (or the one it would be tried
    // with) — out of a hundred, or null: nothing to hunt it with, or too far for it.
    function huntChance({ need, far, aware }) {
        const s = sheet();
        if (!s) return null;
        const id = huntingWith(s, far, held()), w = WEAPONS[id];
        if (id === 'fists' || far > (w.kind === 'melee' ? farOf(id) : w.range * 1.6)) return null;
        return huntChanceOf({ bonus: bonusOf(s, w.kind === 'melee' ? 'melee' : 'aim').total, need, far, weapon: id, aware, hunting: bonusOf(s, 'hunting').level });
    }
    // Something eaten (sheet.js use): one less of it, and what it does to one for a while.
    async function eat(thingId) {
        const s = sheet(), r = s && !busy ? use(s, thingId) : null;
        if (!r) return false;
        busy = true;
        const kept = await keep(r.sheet);
        busy = false;
        if (kept) { acting('eat'); notice(r.felt); if (showing === 'sheet') showSheet(r.sheet); }
        return kept;
    }
    let sheetTab = 'me', unlook = null, trophyChoice = null;
    // A talk is words over heads, theirs and one's own, and at the bottom what one can say next — nothing else (Mikko
    // 26.12.2026: "näin tän kaiken keskustelun pitää toimia ylipäätään! kaikkialla pelissä"). While somebody is saying
    // something there is nothing to choose: a click anywhere, for one who reads faster than they talk.
    const hush = el('div'); hush.id = 'hush'; hush.hidden = true; document.body.append(hush);
    hush.addEventListener('click', () => speaks?.next());
    let talks = 0;
    async function aloud(who, text, how) {   // → whether one is still in the same talk when it has been said
        const talk = talking.id; hush.hidden = false; panel.classList.add('hush');
        if (speaks) await speaks.say(who, text, how);
        const same = talking?.id === talk;
        if (same) { hush.hidden = true; panel.classList.remove('hush'); }
        return same;
    }
    const close = () => { unlook?.(); unlook = null; const was = talking; showing = null; talking = null; if (was) { speaks?.clear(); hush.hidden = true; panel.classList.remove('hush'); } panel.replaceChildren(); panel.classList.remove('open'); delete panel.dataset.mode; document.body.classList.remove('talking'); if (was) onEnd(was.npc); };
    const button2 = (text, fn, main = false) => { const b = el('button', main ? 'main' : '', text); b.type = 'button'; b.addEventListener('click', fn); return b; };
    // mode: 'menu' (a panel in the middle), 'wide' (the sheet), 'talk' (along the bottom, the rest of the screen put away)
    const begin = (title, mode = 'menu') => { unlook?.(); unlook = null; if (!panel.classList.contains('open')) notice('');   // (what was said up at the top has been read by now: it is not left lying over the panel that opens)
        panel.replaceChildren(); panel.classList.add('open'); panel.dataset.mode = mode; document.body.classList.toggle('talking', mode === 'talk'); if (title) { const head = el('div', 'card-head'), x = el('button', 'card-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.dataset.tooltip = 'Close (Esc)'; x.addEventListener('click', close); head.append(el('div', 'mail-title', title), x); panel.append(head); } };   // (its title and the way out stay at the top as it scrolls; its buttons at the bottom)
    const foot = (...buttons) => { const row = el('div', 'mail-row card-foot'); row.append(...buttons, button2('Close', close)); panel.append(row); };

    const skillName = (id) => SKILLS.find(k => k.id === id).name;
    const thrownLine = (t) => `${t.chance}% chance  ·  ${t.won ? 'it came off' : 'it did not'}`;
    const moonLine = (s) => `${coinsOf(s)} ${coinsOf(s) === 1 ? 'coin' : 'coins'} in your purse`;
    // The try, shown over everything: what it is for, the chance of it (CHANCES: out of a hundred) and what one brings
    // to it — the bar of the chance, and a mark running along it that stops where it stops: inside the chance, it came
    // off. It goes on by itself after a moment, or at a click.
    async function roll(s, skillId, thrown, label) {
        const b = bonusOf(s, skillId), skill = SKILLS.find(k => k.id === skillId), veil = el('div', 'roll'), box = el('div', 'roll-box'), chips = el('div', 'roll-chips'), verdict = el('div', 'roll-verdict', '');
        for (const [n, what] of [...(ISLE ? [] : [[b.ability, ABILITIES.find(a => a.id === skill.of).name], [b.level, skill.name]]), [b.gear, 'Gear'], [b.fed, 'Well fed']]) if (n) chips.append(el('span', '', `${what} +${n * 5}%`));
        const extra = thrown.bonus - b.total;
        if (extra) chips.append(el('span', '', `${extra > 0 ? '+' : ''}${extra * 5}%`));
        const bar = el('div', 'roll-bar'), fill = el('div', 'roll-fill'), mark = el('div', 'roll-mark');
        fill.style.width = `${thrown.chance}%`; bar.append(fill, mark);
        // where the mark stops: inside the chance if it came off, outside if not (how far in or out: as it fell)
        const at = thrown.won ? (thrown.die === 20 ? thrown.chance * 0.1 : (1 - (thrown.total - thrown.need + 1) / Math.max(1, 21 - thrown.need + thrown.bonus)) * thrown.chance) : thrown.chance + (100 - thrown.chance) * Math.min(1, (thrown.need - thrown.total) / Math.max(1, thrown.need - 1 - thrown.bonus) + 0.05);
        box.append(el('div', 'roll-skill', `${skill.name}`), el('div', 'roll-title', label ?? ''), el('div', 'roll-dc', `${thrown.chance}%`), el('div', 'roll-dc-label', 'chance'), bar, chips, verdict, el('div', 'roll-go', ''));
        veil.append(box);
        document.body.append(veil);
        const wait = (ms) => new Promise(r => setTimeout(r, ms));
        mark.style.left = '0%';
        await wait(60);
        mark.style.left = `${Math.max(1, Math.min(99, at)).toFixed(1)}%`;
        await wait(700);
        veil.classList.add(thrown.won ? 'won' : 'lost');
        verdict.textContent = thrown.won ? 'Success' : 'Failure';
        box.lastChild.textContent = 'Click to go on';
        await Promise.race([wait(1300), new Promise(r => veil.addEventListener('click', r, { once: true }))]);
        veil.remove();
    }

    // On the islands nobody is asked what they are good at (sheet.js EVEN): one simply is there, and may choose one's looks.
    let becoming = null;
    const become = () => becoming ??= (async () => { const s = blank(); s.done['here.since'] = Date.now(); return await keep(s) ? sheet() ?? s : null; })().finally(() => { becoming = null; });
    // The making: the points given out, once.
    function make() {
        if (ISLE) { become().then((s) => { if (s && showing === 'sheet') { if (looks) sheetTab = 'look'; showSheet(s); } }); return; }
        const draft = blank();
        const draw = () => {
            const left = SPARE - ABILITIES.reduce((n, a) => n + draft.abilities[a.id] - START, 0);
            begin('Who are you?');
            panel.append(el('div', 'mail-small', `Everyone begins the same. You have ${left} point${left === 1 ? '' : 's'} to make yourself different — this is chosen once. Skills are not chosen: they grow by being used.`));
            for (const a of ABILITIES) {
                const row = el('div', 'stat'), less = button2('−', () => { if (draft.abilities[a.id] > START) { draft.abilities[a.id]--; draw(); } }), more = button2('+', () => { if (left > 0 && draft.abilities[a.id] < MOST) { draft.abilities[a.id]++; draw(); } });
                const name = el('div', 'stat-name'); name.append(el('b', '', a.name), el('span', 'mail-small', ' ' + a.note));
                row.append(name, less, el('div', 'stat-n', String(draft.abilities[a.id])), more);
                panel.append(row);
            }
            foot(button2(left ? `${left} still to give` : 'This is me', async () => { if (left) return; draft.done['here.since'] ??= Date.now(); if (await keep(draft)) show('sheet'); }, !left));
        };
        draw();
    }


    // The journal (quests.js): what one is about — each quest as it was told, what has come of it so far, and what
    // to do next and where —, what is done with, and where the village stands on the Lantern.
    let fresh = null, freshTimer = 0, journalTab = 'story', trackedSide = false;   // journalTab: 'story' (the quests of the tale) or 'sides' (the errands about the place)
    function tracker() {
        if (!quest) return;
        const s = sheet(), next = s ? nextOf(s) : null, side = s && (!next || (!next.quest && next.step === WAIT)) ? sideNext(s) : null;   // (nothing of the story presses: something to do about the place)
        if (!s) { quest.replaceChildren(); return; }
        trackedSide = !!side;
        quest.replaceChildren(el('div', 'q-new', fresh ?? ''), el('div', 'q-name', side ? side.side.name : next?.quest ? next.quest.name : 'Journal'), el('div', 'q-do', side ? side.step.do : next ? next.step.do : 'Nothing presses. The rest waits for a full moon.'));
        quest.classList.toggle('fresh', !!fresh);
    }
    function journalChanged(before, after) {
        const changes = changesOf(before, after);
        if (!changes.length) return;
        const c = changes.find(x => x.kind === 'done') ?? changes.find(x => x.kind === 'begun') ?? changes[0];
        cue('ui_quest');
        fresh = c.kind === 'done' ? `Done: ${c.quest.name}` : c.kind === 'begun' ? `New in the journal: ${c.quest.name}` : 'Journal updated';
        clearTimeout(freshTimer);
        freshTimer = setTimeout(() => { fresh = null; tracker(); }, 10000);
    }
    quest?.addEventListener('click', () => { if (showing === 'journal') close(); else if (!busy) { journalTab = trackedSide ? 'sides' : 'story'; show('journal'); } });
    function showJournal(s) {
        begin('Journal', 'wide');
        const cols = el('div', 'cols'), left = el('div', 'col'), right = el('div', 'col'), all = journalOf(s), open = all.filter(j => !j.done), done = all.filter(j => j.done), next = nextOf(s);
        const sideLeft = el('div', 'col'), sideRight = el('div', 'col'), sides = sidesOf(s), about = sides.filter(j => !j.done), sidesDone = sides.filter(j => j.done);
        {   // Story | Side quests
            const tabs = el('div', 'tabs journal-tabs');
            for (const [k, label] of [['story', `Story${open.length ? ` · ${open.length}` : ''}`], ['sides', `Side quests${about.length ? ` · ${about.length}` : ''}`]]) {
                const b = button2(label, () => { journalTab = k; showJournal(sheet() ?? s); }, journalTab === k);
                b.setAttribute('aria-pressed', String(journalTab === k));
                tabs.append(b);
            }
            panel.append(tabs);
        }
        left.append(el('div', 'mail-from', open.length ? 'What you are about' : 'Nothing in hand'));
        if (next && !next.quest) { const q = el('div', 'q'), row = el('div', 'q-step now'); row.append(el('div', 'q-do', '▸ ' + next.step.do), el('div', 'mail-small', next.step.where)); q.append(row); left.append(q); }
        if (!next) left.append(el('div', 'mail-text', 'Nothing presses. The rest waits for a full moon.'));
        for (const j of open) {
            const q = el('div', 'q');
            q.append(el('div', 'q-title', j.quest.name), el('div', 'mail-text', j.quest.about));
            for (const step of j.steps) {
                if (!step.done && !step.now) continue;   // (what comes after is not known yet)
                const row = el('div', 'q-step ' + (step.done ? 'done' : 'now'));
                row.append(el('div', 'q-do', (step.done ? '✓ ' : '▸ ') + step.do), el('div', 'mail-small', step.done ? step.note : step.where));
                q.append(row);
            }
            left.append(q);
        }
        // the side quests: the small things about the place nobody sets one (sides.js), and what each gives
        sideLeft.append(el('div', 'mail-from', about.length ? 'About the place' : 'Nothing left to do about the place'));
        for (const j of about) {
            const q = el('div', 'q'), row = el('div', 'q-step now');
            q.append(el('div', 'q-title', j.side.name), el('div', 'mail-small', j.side.about));
            for (const step of j.steps.filter(x => x.done)) { const was = el('div', 'q-step done'); was.append(el('div', 'q-do', '✓ ' + step.do)); q.append(was); }
            row.append(el('div', 'q-do', '▸ ' + j.now.do), el('div', 'mail-small', j.now.where));
            q.append(row);
            const gives = givesText(j.side.gives ?? {});
            if (gives) q.append(el('div', 'mail-small q-gives', `For it: ${gives}`));
            sideLeft.append(q);
        }
        // where the village stands: everyone's own word on it, counted
        if (s.marks['wren.told']) {
            const tally = tallyOf([...register.people().values()].map(p => soundSheet(p.data.sheet))), mine = standOf(s);
            right.append(el('div', 'mail-from', 'Where the village stands'));
            for (const [k, stand] of Object.entries(STANDS)) {
                const row = el('div', 'q-step' + (tally.leads === k ? ' now' : '')), who = folkOf(stand.with);
                row.append(el('div', 'q-do', `${stand.name} — ${tally.count[k]}${mine === k ? ' · you' : ''}`), el('div', 'mail-small', `${who.name}: ${stand.says}`));
                right.append(row);
            }
            right.append(el('div', 'mail-small', tally.leads ? `Most are for: ${STANDS[tally.leads].name.toLowerCase()}. It shows on the hill at night. You can change your mind: tell another of the three.` : mine ? 'The village is divided. Nothing on the hill has changed — yet.' : 'You have not said where you stand. Hear the three of them out, and tell one of them.'));
        }
        if (done.length) right.append(el('div', 'mail-from', 'Done with'));
        for (const j of done) {
            const q = el('div', 'q');
            q.append(el('div', 'q-title', '✓ ' + j.quest.name));
            for (const step of j.steps) q.append(el('div', 'mail-small', step.note));
            q.append(el('div', 'mail-text', j.quest.after));
            right.append(q);
        }
        sideRight.append(el('div', 'mail-from', 'Done with'));
        if (!sidesDone.length) sideRight.append(el('div', 'mail-small', 'Nothing yet. Each is a step or two, and something for it at the end.'));
        for (const j of sidesDone) { const q = el('div', 'q'); q.append(el('div', 'q-title', '✓ ' + j.side.name), el('div', 'mail-text', j.side.after)); sideRight.append(q); }
        if (!done.length && !s.marks['wren.told']) right.append(el('div', 'mail-from', 'Done with'), el('div', 'mail-small', 'Nothing yet. What you find out is written here, so that it can be read again.'));
        if (journalTab === 'sides') cols.append(sideLeft, sideRight); else cols.append(left, right);
        panel.append(cols);
        foot(button2('Character', () => show('sheet'), true), button2('Field notes', () => show('notes')));
    }

    // The archive (relics.js): the signs one has learnt, the inscriptions they stand in — read, once every sign in
    // one is known — and what one has come by of the world before.
    const glyph = (sign, known) => { const g = el('span', 'glyph' + (known ? '' : ' unknown'), known ? '' : '?'); if (known) g.innerHTML = `<svg viewBox="0 0 24 24"><path d="${sign.d}"/></svg>`; return g; };
    function showArchive(s, picked = null) {
        begin('Archive', 'wide');
        const others = [...register.people()].filter(([id]) => id !== register.me).map(([, p]) => ({ name: String(p.name).slice(0, 24), sheet: soundSheet(p.data.sheet) })).filter(o => o.sheet);
        const cols = el('div', 'cols'), left = el('div', 'col'), right = el('div', 'col'), about = el('div', 'mail-small', ''), mine = signsOf(s), shared = recordsWith(s, others);
        left.append(el('div', 'mail-from', mine.length ? `Signs you hold — ${mine.length}${mine.length >= HOLD ? ', and a head holds no more' : ''}` : 'Signs'));
        if (!mine.length) left.append(el('div', 'mail-small', 'None yet. Some things here have marks cut into them that are not letters.'));
        const grid = el('div', 'signs');
        const tell = (sign) => {
            about.replaceChildren(el('span', '', `“${sign.means[0].toUpperCase() + sign.means.slice(1)}.” ${sign.where} `));
            if (mine.length >= HOLD) about.append(button2('Let it go', async () => { const now = sheet(); if (!now || busy) return; busy = true; const kept = await keep(forgetSign(JSON.parse(JSON.stringify(now)), sign.id)); busy = false; if (kept && showing === 'archive') showArchive(sheet()); }));
        };
        for (const sign of mine) {   // (what one has — never how much there is still to find)
            const cell = el('div', 'sign-cell');
            cell.append(glyph(sign, true), el('span', '', sign.means));
            cell.addEventListener('mouseenter', () => { if (mine.length < HOLD) tell(sign); }); cell.addEventListener('click', () => tell(sign));
            grid.append(cell);
        }
        left.append(grid, about);
        if (mine.length >= HOLD) left.append(el('div', 'mail-small', 'To learn another, one of these has to be let go: click it. What you cannot hold, somebody else here can — what is written is read with everyone’s signs together.'));
        // what is written: read with one's own signs and those of everyone else in the village — nobody holds enough alone
        const readings = INSCRIPTIONS.map(i => [i, readingOf(s, i, others)]).filter(([i, r]) => { const n = r.known.filter(Boolean).length; return i.id === 'all' ? n >= 9 : i.at ? hasSeen(s, i) : r.mine >= 1; });
        if (readings.length) left.append(el('div', 'mail-from', 'What is written'));
        for (const [inscription, reading] of readings) {
            const row = el('div', 'insc' + (reading.reads ? ' read' : '')), line = el('div', 'insc-signs'), lent = [...new Set(reading.known.filter(k => typeof k === 'string'))];
            if (inscription.signs.length <= 4) inscription.signs.forEach((id, i) => { const g = glyph(signOf(id), !!reading.known[i]); if (typeof reading.known[i] === 'string') { g.classList.add('lent'); g.dataset.tooltip = `${reading.known[i]} holds this one`; } line.append(g); });
            row.append(el('div', 'mail-small', inscription.on), line, el('div', reading.reads ? 'mail-text' : 'mail-small', reading.reads ?? 'Not all of it can be read yet. Somebody else may hold what is missing — or nobody does, so far.'));
            if (lent.length) row.append(el('div', 'mail-small', `Read together with ${lent.join(', ')}.`));
            left.append(row);
        }
        right.append(el('div', 'mail-from', 'The world before'));
        for (const { record, by } of shared.filter(r => r.shown)) right.append(el('div', 'q-title small', record.name + (by ? ` — ${by} found it` : '')), el('div', 'frag', record.text));
        const held = [...new Set(shared.filter(r => !r.shown).map(r => r.by))];
        if (held.length) right.append(el('div', 'mail-small', `${held.join(', ')} ${held.length === 1 ? 'has' : 'have'} come by more than this. It would mean little to you yet: stay a while.`));
        if (!shared.length) right.append(el('div', 'mail-small', 'Nothing yet. Whatever was here before, the ground has it.'));
        cols.append(left, right);
        panel.append(cols);
        foot(button2('Character', () => show('sheet'), true), button2('Journal', () => show('journal')), button2('Field notes', () => show('notes')));
    }

    const bonusText = (bonus) => Object.entries(bonus).map(([k, n]) => `${skillName(k)} +${n}`).join(', ');
    const hoursText = (h) => (h < 1 ? `${Math.round(h * 60)} minutes` : h === 1 ? 'an hour' : `${h} hours`);
    function showSheet(s) {
        begin('Character', 'wide');
        const footing = () => foot(button2('Make something', () => { showing = 'make'; made = null; showMake(s); }, true), button2('Journal', () => show('journal')), ...(signsOf(s).length || recordsOf(s).length ? [button2('Archive', () => show('archive'))] : []), button2('Field notes', () => show('notes')));
        if (looks || ISLE) {   // Character | Look | Trophies
            const tabs = el('div', 'tabs journal-tabs');
            const pages = [['me', 'Character']];
            if (looks) pages.push(['look', 'Look']);
            if (ISLE) pages.push(['trophies', `Trophies · ${earned(s.marks).length}/${known(s.marks).length}`]);
            for (const [k, label] of pages) { const b = button2(label, () => { sheetTab = k; showSheet(sheet() ?? s); }, sheetTab === k); b.setAttribute('aria-pressed', String(sheetTab === k)); tabs.append(b); }
            panel.append(tabs);
            if (ISLE && sheetTab === 'trophies') {
                const rooms = soundRooms(register.people().get(register.me)?.data.rooms);
                panel.append(trophyDisplay({ marks: s.marks, rooms, choice: trophyChoice,
                    select: kind => { trophyChoice = kind; },
                    place: kind => { close(); place('f.' + kind); },
                    recall: async kind => { if (await recallTrophy(kind) && showing === 'sheet') showSheet(sheet() ?? s); },
                }));
                footing(); return;
            }
            if (sheetTab === 'look') { const ed = looks(); unlook = ed.dispose; panel.append(ed.el); if (ISLE) foot(); else footing(); return; }
        }
        const cols = el('div', 'cols'), left = el('div', 'col'), right = el('div', 'col'), days = daysToNew(Date.now());
        // who one is
        const purseRow = el('div', 'purse');
        purseRow.append(Object.assign(el('span', 'coin-icon'), { innerHTML: COIN }), el('b', '', String(coinsOf(s))), el('span', '', coinsOf(s) === 1 ? 'coin' : 'coins'));
        const abils = el('div', 'abils');
        if (!ISLE) for (const a of ABILITIES) { const t = el('div', 'abil'); t.dataset.tooltip = a.note; t.append(el('b', '', String(s.abilities[a.id])), el('span', '', a.name)); abils.append(t); }
        left.append(purseRow); if (!ISLE) left.append(el('div', 'mail-from', 'Abilities'), abils);
        const working = effectsOf(s);
        if (restPool(s) && !ISLE) { left.append(el('div', 'mail-from', 'Rested')); const n = el('div', 'mail-note new'); n.append(el('div', '', 'What you learn counts double'), el('div', 'item-fx', `for the next ${restPool(s)} — a bed puts more by, your own bed most`)); left.append(n); }
        if (working.length) { left.append(el('div', 'mail-from', 'Working on you')); for (const e of working) { const n = el('div', 'mail-note new'); n.append(el('div', '', e.name), el('div', 'item-fx', `${bonusText(e.bonus)} — until ${clock(e.until)}`)); left.append(n); } }
        if (!ISLE) left.append(el('div', 'mail-from', 'Skills — they grow by being used'));
        const skills = el('div', 'skills');
        for (const k of ISLE ? [] : SKILLS) {
            const b = bonusOf(s, k.id), row = el('div', 'skill' + (b.gear || b.fed ? ' up' : ''));
            row.dataset.tooltip = `${ABILITIES.find(a => a.id === k.of).name} ${b.ability}${b.level ? ` + level ${b.level}` : ''}${b.gear ? ` + ${b.gear} gear` : ''}${b.fed ? ` + ${b.fed} fed` : ''} · ${toNext(s.xp[k.id])} more uses to the next level`;
            row.append(el('span', 'nm', k.name), el('span', 'pips', '◆'.repeat(Math.min(6, b.level))), el('b', '', `+${b.total}`));
            skills.append(row);
        }
        left.append(skills);
        // what one carries, as a bag is looked into: a square for each thing — all of it, or one shelf of it — and the
        // one chosen told about below, with what can be done with it. Chosen by a click, not by the pointer passing: on
        // the way down to its buttons one crosses other squares. Clicked twice, the first of what it can do is done.
        const carried = [...s.bag, ...Object.keys(s.goods)], grid = el('div', 'bag'), about = el('div', 'item'), shelves = el('div', 'shelves'), inHand = placing() ?? held();
        loadLine(s, right);
        const count = (kind) => carried.filter(t => kind === 'all' || shelfOf(THINGS[t]) === kind).length;
        if (!count(shelf)) shelf = 'all';
        let first = null, acts = [];   // what a second click does; all it can do (the right button's list)
        const pick = (t) => {
            picked = t; first = null;
            const thing = THINGS[t], w = WEAPONS[t], row = el('div', 'mail-row'), can = (label, fn) => { row.append(button2(label, fn, !first)); first ??= fn; acts.push([label, fn]); };
            acts = [];
            for (const c of grid.children) c.classList.toggle('on', c.dataset.thing === t);
            about.replaceChildren(el('div', 'item-name t' + (thing.tier ?? 1), thing.many ? `${thing.name} × ${s.goods[t]}` : thing.name),
                el('div', 'item-kind', thing.tags.filter(x => !['raw', 'made', 'rare'].includes(x)).slice(0, 3).join(' · ') + (thing.tags.includes('rare') ? ' · seldom found' : '') + (t === inHand ? ' · in hand' : '')), el('div', 'item-note', thing.note));
            if (thing.bonus) about.append(el('div', 'item-fx', `Carried: ${bonusText(thing.bonus)}`));
            if (thing.eat) about.append(el('div', 'item-fx', `Eaten: ${bonusText(thing.eat.bonus)} for ${hoursText(thing.eat.hours)}`));
            if (w) about.append(el('div', 'item-fx', `In a fight: ${w.kind === 'melee' ? 'a blow' : 'a shot'} of ${w.dmg[0]}–${w.dmg[1]} · ${w.ap} action points${w.ammo ? ` · ${countOf(s, w.ammo)} ${THINGS[w.ammo] ? plain(w.ammo) : w.ammo} to shoot` : ''}`));
            { const by = buyersOf(t), as = thing.scrap ? ' · only as scrap' : ''; about.append(el('div', 'item-worth', thing.price ? `Worth ${thing.price} ${thing.price === 1 ? 'coin' : 'coins'} · ${by.length ? `${by.join(' or ')} buys it${as}` : 'nobody here buys it'}${thing.gift ? ' · good to give' : ''}` : 'Not something anyone would buy')); }
            if (placing() === t) can('Put away', () => { stop(); showSheet(sheet() ?? s); });
            else if (thing.tags.includes('furniture')) can('Set it in your house', () => { close(); place(t); });
            else if (thing.tags.includes('heavy')) can(placing() === t ? 'Put away' : 'Ready it', () => { close(); place(t); });   // (main.js: made ready, as a weapon is — heavyplay.js)
            else if (thing.tags.includes('dig')) can('Dig', () => { close(); place(t); });
            else if (thing.tags.includes('place')) can('Place it', () => { close(); place(t); });
            else if (thing.tags.includes('till')) can('Till a bed', () => { close(); place(t); });
            else if (thing.tags.includes('crop')) can('Sow it', () => { close(); place(t); });
            if (thing.eat) can('Eat', () => eat(t));
            if (thing.block && !thing.half && THINGS['half.' + t]) can('Split into eight halves', async () => { const now = sheet(), next = now && splitBlock(now, t); if (next && await keep(next)) showSheet(sheet() ?? next); });   // (blocks.js: half a metre a side, for building finer)
            if (thing.half && countOf(s, t) >= 8) can('Join eight into a block', async () => { const now = sheet(), next = now && joinHalves(now, thing.half); if (next && await keep(next)) showSheet(sheet() ?? next); });
            if (w) can(held() === t ? 'Put away' : 'Ready it', async () => { if (await ready(held() === t ? null : t)) showSheet(sheet() ?? s); });
            let barPick = null;
            if (onBar?.usable(t)) { const at = onBar.at(t); barPick = el('div', 'bar-pick'); barPick.append(el('span', 'mail-from', 'On the bar')); for (let i = 0; i < 10; i++) { const b = button2(String((i + 1) % 10), () => { onBar.putAt(t, i); setTimeout(() => showSheet(sheet() ?? s), 120); }, i === at); b.dataset.tooltip = i === at ? 'In this square now' : `Into square ${(i + 1) % 10} — or drag it there`; barPick.append(b); } }
            if (row.children.length) about.append(row);
            if (barPick) about.append(barPick);
        };
        const fill = () => {
            shelves.replaceChildren(...SHELVES.filter(([k]) => k === 'all' || count(k)).map(([k, label]) => {
                const b = el('button', 'shelf' + (k === shelf ? ' on' : ''), `${label} ${count(k)}`);
                b.type = 'button'; b.addEventListener('click', () => { shelf = k; fill(); });
                return b;
            }));
            const shown = carried.filter(t => shelf === 'all' || shelfOf(THINGS[t]) === shelf);
            grid.replaceChildren();
            for (const t of shown) {
                const thing = THINGS[t], slot = el('button', `slot t${thing.tier ?? 1}${thing.many ? '' : ' gear'}${t === inHand ? ' held' : ''}`);
                slot.type = 'button'; slot.dataset.thing = t; slot.dataset.tooltip = thing.name + (t === inHand ? ' — in hand' : '');
                slot.append(Object.assign(el('span', 'slot-icon'), { innerHTML: iconOf(t) }));
                if (thing.many) slot.append(el('span', 'slot-n', String(s.goods[t])));
                slot.addEventListener('click', () => pick(t));
                if (onBar) carry(slot, { picture: () => iconOf(t), drop: (zone) => { if (!zone?.dataset.drop?.startsWith('slot:')) return; if (!onBar.usable(t)) { notice(`${thing.name} is not something to have to hand: the bar holds weapons, tools and food.`); return; } onBar.putAt(t, Number(zone.dataset.drop.slice(5))); setTimeout(() => showSheet(sheet() ?? s), 120); } });   // (onto a square of the bar: drag.js, dock.js)
                slot.addEventListener('contextmenu', (e) => {   // the right button: all it can do, there
                    e.preventDefault(); pick(t);
                    const rows = [...acts];
                    if (onBar?.usable(t)) rows.push(onBar.has(t) ? ['Take it off the bar', () => { onBar.putAt(null, onBar.at(t)); setTimeout(() => showSheet(sheet() ?? s), 120); }] : ['Put it on the bar', () => { onBar.put(t); setTimeout(() => showSheet(sheet() ?? s), 120); }]);
                    rows.push(['Look', () => notice(thing.note)]);
                    menu?.(thing.name, rows, e);
                });
                slot.addEventListener('dblclick', () => { pick(t); first?.(); });
                grid.append(slot);
            }
            for (let n = shown.length; n < Math.max(28, Math.ceil(shown.length / 7) * 7); n++) grid.append(el('div', 'slot empty'));
            if (shown.length) pick(shown.includes(picked) ? picked : shown[0]);
        };
        right.append(el('div', 'mail-from', `Inventory — ${carried.length} kind${carried.length === 1 ? '' : 's'} of thing`), shelves, grid, about);
        if (carried.length) fill(); else about.append(el('div', 'item-note', ISLE ? 'Nothing yet. Walk about: berries grow along the paths, and the sea brings things in.' : 'Nothing yet. Walk out past the fences: things grow there, and lie buried.'));
        if (ISLE) { cols.style.gridTemplateColumns = '1fr'; right.prepend(...left.childNodes); cols.append(right); } else cols.append(left, right);
        panel.append(cols);
        footing();
    }

    // The field notes: the sky as it is now, what is known of the place so far (story.js), and everything there is
    // to find — a square for each, dark until one has had it.
    const KINDS = [['berry', 'Berries'], ['mushroom', 'Mushrooms'], ['herb', 'Herbs'], ['fish', 'Fish'], ['meat', 'Game'], ['insect', 'Small life'], ['wood', 'Wood'], ['stone', 'Stone'], ['relic', 'Dug up'], ['scrap', 'Old world'], ['rare', 'Seldom found']];
    function showNotes(s) {
        begin('Field notes', 'wide');
        const cols = el('div', 'cols'), left = el('div', 'col'), right = el('div', 'col'), about = el('div', 'item'), found = new Set(s.found), pieces = fragmentsOf(s), have = pieces.filter(Boolean).length;
        left.append(el('div', 'mail-from', 'The sky now'), el('div', 'mail-text', skyLine(sky())), el('div', 'mail-from', `What is known — ${have} of ${pieces.length} pieces`));
        if (!have) left.append(el('div', 'mail-small', 'Listen at things: the machine in the field, the pond, the stone in the crater, the Lantern on its hill. Nobody hears all of it alone.'));
        pieces.forEach((text, i) => left.append(el('div', 'frag' + (text ? '' : ' unknown'), text ?? `${two(i + 1)}  · · ·`)));
        const tell = (thing) => {
            const known = found.has(thing.id);
            about.replaceChildren(el('div', 'item-name t' + (known ? thing.tier ?? 1 : 1), known ? thing.name : 'Not found yet'), el('div', 'item-note', known ? thing.note : thing.when ? `Something that is only there ${WHEN[thing.when]}.` : 'Out there somewhere.'));
            if (known && thing.when) about.append(el('div', 'item-fx', `Found only ${WHEN[thing.when]}`));
        };
        let all = 0, got = 0;
        for (const [tag, name] of KINDS) {
            const things = Object.values(THINGS).filter(t => t.tags.includes(tag) && (tag === 'rare' || t.tags.includes('raw'))), n = things.filter(t => found.has(t.id)).length, head = el('div', 'notes-group', name), grid = el('div', 'bag');
            all += things.length; got += n;
            head.append(el('span', '', `${n} / ${things.length}`));
            for (const t of things) {
                const known = found.has(t.id), slot = el('button', known ? `slot t${t.tier ?? 1}` : 'slot unknown', known ? '' : '?'); slot.type = 'button';
                if (known) slot.append(Object.assign(el('span', 'slot-icon'), { innerHTML: iconOf(t.id) }));
                slot.addEventListener('click', () => tell(t)); slot.addEventListener('mouseenter', () => tell(t));
                grid.append(slot);
            }
            right.append(head, grid);
        }
        const made = Object.values(THINGS).filter(t => !KINDS.some(([tag]) => t.tags.includes(tag) && (tag === 'rare' || t.tags.includes('raw'))) && !t.tags.includes('story'));
        right.prepend(el('div', 'mail-from', `Found — ${got} of ${all} · made and built: ${made.filter(t => found.has(t.id)).length} of ${made.length}`));
        right.append(about);
        about.append(el('div', 'item-note', 'Some things are only there at night, some only in rain or mist, some only under a full moon.'));
        cols.append(left, right);
        panel.append(cols);
        foot(button2('Character', () => show('sheet'), true), ...(signsOf(s).length || recordsOf(s).length ? [button2('Archive', () => show('archive'))] : []));
    }

    // A place: what is there, and each way of going about it with what one brings to it and what it needs.
    function showPlace(id, s, last = null) {
        const place = PLACES[id], open = !!s.done[id], now = Date.now();
        begin(place.name);
        panel.append(el('div', 'mail-text', open ? place.open : place.closed));
        if (last) {
            const t = last.thrown ?? { won: true, sure: true }, note = el('div', 'mail-note' + (t.won ? ' new' : ''));
            if (t.sure) note.append(el('div', 'mail-text', last.way.won)); else note.append(el('div', 'throw', thrownLine(t)), el('div', 'mail-text', t.won ? last.way.won : last.way.lost));
            if (last.levelled) note.append(el('div', 'mail-from', `${SKILLS.find(k => k.id === last.way.skill).name} is now level ${levelOf(last.sheet.xp[last.way.skill])}.`));
            panel.append(note);
        }
        if (!open) for (const way of place.ways) {
            if ((way.once && s.marks[way.once]) || (way.shown && !way.shown(s))) continue;
            if (way.sure) { const row = el('div', 'way'); row.append(button2(way.label, () => tryWay(id, way.id), true)); panel.append(row); continue; }
            const b = bonusOf(s, way.skill), skill = SKILLS.find(k => k.id === way.skill), waits = s.tried[`${id}.${way.id}`] && now - s.tried[`${id}.${way.id}`] < 20 * 3600 * 1000 ? s.tried[`${id}.${way.id}`] + 20 * 3600 * 1000 : 0;
            const go = button2(way.label, () => tryWay(id, way.id), !waits);
            go.disabled = !!waits;
            const row = el('div', 'way');
            row.append(go, el('div', 'mail-small', waits ? `Tried and failed — again after ${clock(waits)}` : `${skill.name} +${b.total} · a throw of the die, ${way.need(s)} or more`));
            panel.append(row);
        }
        foot();
    }
    // The throw, shown: the die runs for a moment before it stops.
    async function tryWay(placeId, wayId) {
        const s = sheet();
        if (!s || busy) return;
        const result = attempt(s, placeId, wayId);
        if (!result || result.refused) return show(placeId);
        if (!result.thrown) { if (await keep(result.sheet)) { showing = placeId; showPlace(placeId, result.sheet, result); } return; }
        busy = true;
        await roll(s, result.way.skill, result.thrown, result.way.label);
        const kept = await keep(result.sheet);
        busy = false;
        if (!kept) return show(placeId);
        const skill = SKILLS.find(k => k.id === result.way.skill).name;
        tell(`${skill}: ${result.thrown.chance}% — ${result.thrown.won ? 'done!' : 'no.'}`);
        showing = placeId;
        showPlace(placeId, result.sheet, result);
    }

    // A talk: what they say, and what one can answer — some answers a throw, shown with what one brings to it.
    function showTalk(s) {
        const npc = folkOf(talking.npc), heard = hear(s, talking.npc, talking.node), liking = s.folk[npc.id]?.liking ?? 0;
        begin(null, 'talk');
        if (talking.say === undefined) {   // a line not heard yet: said now, in their own voice, their face as they feel about one — and only then one's answers
            const mine = talking; mine.say = heard.say; mine.saying = true;
            aloud(npc.id, heard.say, { mood: liking > 0 ? 'glad' : liking < 0 ? 'stern' : 'calm' }).then(() => { mine.saying = false; if (talking === mine && showing === 'talk') showTalk(sheet() ?? s); });
        }
        if (talking.saying) return;
        panel.append(el('div', 'talk-name', npc.name + (liking ? (liking > 2 ? ' · likes you well' : liking > 0 ? ' · likes you' : ' · wary of you') : '')));
        // (what was said stays said, though the sheet changes under it: a first greeting is not taken back)
        const list = el('div', 'talk-options');
        let no = 0;
        const option = (label, fn, { tag = null, note = null, off = false, asked = false, bye = false } = {}) => {
            const b = el('button', 'talk-option' + (asked ? ' asked' : '') + (bye ? ' bye' : '')); b.type = 'button'; b.disabled = off;
            b.dataset.no = ++no;
            if (tag) b.append(el('span', 'tag', tag));
            b.append(el('span', 'lbl', label));
            if (note) b.append(el('span', 'dc', note));
            b.addEventListener('click', fn);
            list.append(b);
        };
        const leave = heard.options.filter(o => o.label === 'Goodbye.'), rest = heard.options.filter(o => o.label !== 'Goodbye.');
        for (const o of rest) option(o.label, () => say(o.index), { asked: !!o.asked, ...(o.check ? { tag: skillName(o.check.skill), note: o.waits ? `refused — again after ${clock(o.waits)}` : ISLE ? `${chanceFor(s, o.check.skill, o.check.need)}% chance` : `Difficulty ${o.check.need} · you bring +${bonusOf(s, o.check.skill).total}`, off: !!o.waits } : {}) });
        if (talking.node === 'start' && tradeWith(s, npc.id)) option('Show me what you have. I have things to sell, too.', () => { showing = 'trade'; talking.dealt = null; showTrade(sheet() ?? s); }, { tag: 'Trade' });
        for (const o of leave) option(o.label, () => say(o.index), { bye: true });
        panel.append(list);
    }

    // Trading with them: what they sell and what they take, at today's prices for one; haggling; and giving.
    function showTrade(s) {
        const npc = folkOf(talking.npc), shop = tradeWith(s, npc.id), last = talking.dealt, liking = s.folk[npc.id]?.liking ?? 0;
        document.body.classList.remove('talking');
        begin(`${npc.name}, ${npc.role}`);
        panel.append(el('div', 'mail-note', moonLine(s)));
        if (last) { const note = el('div', 'mail-note new'); if (last.thrown) note.append(el('div', 'throw', thrownLine(last.thrown))); note.append(el('div', 'mail-text', last.text)); panel.append(note); }
        if (shop.haggled) panel.append(el('div', 'mail-small', 'You have haggled: better prices until tomorrow.'));
        else {
            const row = el('div', 'way'), go = button2('Haggle', () => tryHaggle(), !shop.haggle.waits);
            go.disabled = !!shop.haggle.waits;
            row.append(go, el('div', 'mail-small', shop.haggle.waits ? `Tried, and it went badly — again after ${clock(shop.haggle.waits)}` : `Trading +${bonusOf(s, 'trading').total} · a throw of the die, ${shop.haggle.need} or more`));
            panel.append(row);
        }
        // How many: of what one has many of, a number to sell (up to all one has) or to buy (up to what the coins come to)
        talking.qty ??= {};
        const line = (t, verb, way) => {
            const row = el('div', 'stat'), name = el('div', 'stat-name'), many = !!THINGS[t.id].many, key = `${way}.${t.id}`;
            const most = !many ? 1 : way === 'sell' ? t.has : Math.min(99, Math.floor(coinsOf(s) / Math.max(1, t.price)));
            const n = Math.max(1, Math.min(most, talking.qty[key] ?? 1));
            const go = button2(`${verb}${n > 1 ? ` ${n}` : ''} · ${t.price * n}`, () => doDeal(t.id, way, n), way === 'sell');
            name.append(el('span', '', THINGS[t.id].name), el('span', 'mail-small', many ? ` you have ${t.has}` : t.has ? ' you have one' : ''));
            go.disabled = way === 'buy' && (coinsOf(s) < t.price || (!many && !!t.has));
            row.append(name);
            if (most > 1) {   // − n +, and all of it at once
                const set = (v) => { talking.qty[key] = Math.max(1, Math.min(most, v)); showTrade(sheet() ?? s); };
                const less = button2('−', () => set(n - 1)), more = button2('+', () => set(n + 1)), all = way === 'sell' ? button2('All', () => set(most)) : null;   // (all of it: what one sells; buying, a number)
                less.disabled = n <= 1; more.disabled = n >= most; if (all) all.disabled = n >= most;
                for (const b of [less, more, all]) b?.classList.add('qty-b');
                const count = el('span', 'stat-n qty-n', String(n));
                row.append(less, count, more, ...(all ? [all] : []));
            }
            go.classList.add('deal-b');
            row.append(go);
            panel.append(row);
        };
        if (shop.sells.length) { panel.append(el('div', 'mail-from', `${npc.name} sells`)); for (const t of shop.sells) line(t, 'Buy', 'buy'); }
        panel.append(el('div', 'mail-from', `${npc.name} takes` + (npc.keen ? ` — and pays well for ${Object.keys(npc.keen).map(k => k[0] === '#' ? 'any ' + k.slice(1) : THINGS[k].name.replace(/^An? /, '').toLowerCase()).join(', ')}` : '')));
        if (!shop.takes.length) panel.append(el('div', 'mail-small', 'You carry nothing they want.'));
        for (const t of shop.takes) line(t, 'Sell', 'sell');
        if (shop.gifts.length) {
            panel.append(el('div', 'mail-from', shop.gifted ? `You have given ${npc.name} something today.` : `Give ${npc.name} something` + (liking ? '' : ' — people remember it')));
            if (!shop.gifted) { const row = el('div', 'mail-row'); for (const id of shop.gifts) row.append(button2(THINGS[id].name, () => doGive(id))); panel.append(row); }
        }
        const row = el('div', 'mail-row'); row.append(button2('Back', () => { showing = 'talk'; showTalk(sheet() ?? s); }), button2('Close', close)); panel.append(row);
    }
    async function doDeal(thingId, way, n = 1) {
        const s = sheet();
        if (!s || busy || !talking) return;
        const result = trade(s, talking.npc, thingId, way, Date.now(), n);
        if (result.refused) { notice(result.refused[0].toUpperCase() + result.refused.slice(1) + '.'); return showTrade(s); }
        busy = true; const kept = await keep(result.sheet); busy = false;
        if (!talking) return;
        if (!kept) return showTrade(s);
        const what = `${THINGS[thingId].name}${result.n > 1 ? ` × ${result.n}` : ''}`;
        talking.dealt = { text: (way === 'buy' ? `Bought: ${what}, for ${result.paid}.` : `Sold: ${what}, for ${-result.paid}.`) + (result.n < n ? ` (${result.n} of the ${n}: ${way === 'buy' ? 'the coins ran out' : 'that was all of it'}.)` : '') + (result.levelled ? ` Trading is now level ${levelOf(result.sheet.xp.trading)}.` : '') };
        delete talking.qty[`${way}.${thingId}`];   // (the next deal begins at one again)
        showTrade(result.sheet);
    }
    async function tryHaggle() {
        const s = sheet();
        if (!s || busy || !talking) return;
        const result = haggle(s, talking.npc), npc = folkOf(talking.npc);
        if (result.refused) return showTrade(s);
        busy = true;
        await roll(s, 'trading', result.thrown, `Haggling with ${npc.name}`);
        const kept = await keep(result.sheet);
        busy = false;
        if (!talking) return;
        if (!kept) return showTrade(s);
        tell(`Trading: ${result.thrown.chance}% — ${result.thrown.won ? 'yes!' : 'no.'}`);
        talking.dealt = { thrown: result.thrown, text: (result.thrown.won ? `${npc.name} sighs, and names a better price. It holds until tomorrow.` : `${npc.name} is not moved. Not today.`) + (result.levelled ? ` Trading is now level ${levelOf(result.sheet.xp.trading)}.` : '') };
        showTrade(result.sheet);
    }
    async function doGive(thingId) {
        const s = sheet();
        if (!s || busy || !talking) return;
        const result = give(s, talking.npc, thingId), npc = folkOf(talking.npc);
        if (result.refused) return showTrade(s);
        busy = true; const kept = await keep(result.sheet); busy = false;
        if (!talking) return;
        if (!kept) return showTrade(s);
        acting('give');
        talking.dealt = { text: result.glad ? `${npc.name} turns it over twice before putting it away. “This — thank you. Truly.”` : `“For me? Thank you.” ${npc.name} likes you the better for it.` };
        showTrade(result.sheet);
    }

    // Making: every recipe, what it takes (and how much of it one has), and the throw it is.
    let made = null, picked = null, shelf = 'all';   // shelf: the part of the bag looked at (SHELVES)
    const plain = (id) => THINGS[id].name.replace(/^An? /, '').toLowerCase();
    function showMake(s) {
        begin('Make something');
        if (made) { const note = el('div', 'mail-note' + (made.thrown.won ? ' new' : '')); note.append(el('div', 'throw', thrownLine(made.thrown)), el('div', 'mail-text', made.thrown.won ? `Made: ${THINGS[made.recipe.makes].name}.` : `It did not come out. Lost: ${plain(made.wasted)} × 1.`)); if (made.levelled) note.append(el('div', 'mail-from', `${skillName(made.recipe.skill)} is now level ${levelOf(s.xp[made.recipe.skill])}.`)); panel.append(note); }
        const needLine = (r) => r.needs.map(x => `${x.id ? plain(x.id) : 'any ' + x.tag} ${haveFor(s, x)}/${x.n}`).join(' · ') + (ISLE ? ` · ${chanceFor(s, r.skill, r.need)}% chance` : ` · ${skillName(r.skill)} ${r.need}`);
        const line = (r) => {
            const row = el('div', 'stat'), name = el('div', 'stat-name'), go = button2('Make', () => doMake(r.id), canMake(s, r)), has = !THINGS[r.makes].many && countOf(s, r.makes);
            go.disabled = !canMake(s, r);
            const title = el('div', ''); title.append(Object.assign(el('span', 'slot-icon small'), { innerHTML: iconOf(r.makes) }), el('span', '', ' ' + THINGS[r.makes].name + (has ? ' — you have one' : '')));
            name.append(title, el('div', 'mail-small', needLine(r)));
            row.append(name, go);
            panel.append(row);
        };
        panel.append(el('div', 'mail-small', ISLE ? 'If it does not come out, one of the first thing it takes is lost.' : `Crafting +${bonusOf(s, 'crafting').total} · Cooking +${bonusOf(s, 'cooking').total} · a failed throw wastes one of the first thing it takes`));
        // The ways of making that work on a whole kind of thing: each told as a rule, and under it what it would make of what one carries now.
        panel.append(el('div', 'mail-from', 'Ways of making'));
        for (const way of ISLE ? WAYS.filter(w => ['jam', 'pie', 'soup', 'plank'].includes(w.id)) : WAYS) {   // (the islands: a few of them)
            panel.append(el('div', 'mail-text way-rule', way.says));
            for (const r of RECIPES.filter(x => x.by === way.id && countOf(s, x.needs[0].id))) line(r);
        }
        const mending = RECIPES.filter(x => x.mends && countOf(s, x.mends));   // what one has found rusted, and could have working again
        if (mending.length) { panel.append(el('div', 'mail-from', 'Mending what you found')); for (const r of mending) line(r); }
        panel.append(el('div', 'mail-from', 'Tools and other things'));
        for (const r of RECIPES.filter(x => !x.by && !x.mends)) line(r);
        const row = el('div', 'mail-row'); row.append(button2('Back', () => show('sheet')), button2('Close', close)); panel.append(row);
    }
    // The notebook on the workbench (invent/): what one has put together, and what one might.
    let pagesOf = null;
    function showNotebook() {
        begin('Notebook');
        panel.append(el('div', 'mail-small', 'Click one thing in your bag, then another, and see what the bench makes of them.'));
        for (const p of pagesOf?.() ?? []) {
            const row = el('div', 'stat'), text = el('div', 'stat-name'), title = el('div', '');
            title.append(Object.assign(el('span', 'slot-icon small'), { innerHTML: p.known ? iconOf(p.id) : '' }), el('span', '', p.known ? ' ' + p.name : '?'));
            text.append(title, el('div', 'mail-text', p.text)); if (p.where) text.append(el('div', 'mail-small', p.where)); row.append(text); panel.append(row);
        }
        const row = el('div', 'mail-row'); row.append(button2('Make ordinary things', () => show('make')), button2('Close', close)); panel.append(row);
    }
    // Some things out of the bag, and one in their place.
    async function swap(takes, id, mark) {
        const s = sheet(); if (!s || busy || Object.entries(takes).some(([t, n]) => countOf(s, t) < n)) return false;
        const next = JSON.parse(JSON.stringify(s)); for (const [t, n] of Object.entries(takes)) hand(next, t, -n); hand(next, id, 1); next.marks[mark] = true;
        return keep(next);
    }
    async function doMake(recipeId) {
        const s = sheet();
        if (!s || busy) return;
        const result = makeThing(s, recipeId);
        if (!result || result.refused) return showMake(s);
        busy = true;
        acting('make'); cue('craft');
        await roll(s, result.recipe.skill, result.thrown, THINGS[result.recipe.makes].name);
        const kept = await keep(result.sheet);
        busy = false; if (kept && result.levelled) cue('ui_level');
        if (showing !== 'make') return;
        made = kept ? result : null;
        showMake(kept ? result.sheet : s);
    }

    // A place that gives something, gathered from: the throw, and what one came away with.
    const bonusLine = (bonus) => Object.entries(bonus).map(([k, n]) => `${skillName(k)} +${n}`).join(', ');
    let spotAt = null, spotLast = null;
    function showSpot(s) {
        const spot = spotAt, grows = GROWS[spot.kind], last = spotLast, now = Date.now(), over = sky();
        begin(grows.name);
        panel.append(el('div', 'mail-small', skyLine(over)));
        const noteOf = () => {   // what just came of it: in a box of its own at the top, over the things one can do (Mikko 29.11.2026: not in among them)
            const note = el('div', 'mail-note just told' + (last.won ? ' new' : ''));
            note.append(el('div', 'just-label', `Just now — ${last.act.do}`));
            if (last.thrown) note.append(el('div', 'throw', `${skillName(last.skill)} · ${last.thrown.chance}% chance  ·  ${last.won ? 'done' : 'not this time'}`));
            if (last.far) note.append(el('div', 'mail-text', last.far));
            else note.append(el('div', 'mail-text', last.won ? (last.act.won ?? '') + (last.got ? `${last.act.won ? ' ' : ''}You come away with ${plain(last.thing)} × ${last.got}.` : '') : last.act.lost));
            if (last.rare) note.append(el('div', 'mail-text', `And something else: ${THINGS[last.rare].name.toLowerCase()}. ${THINGS[last.rare].note}`));
            if (last.won && !last.far && last.act.fx) note.append(el('div', 'mail-from', `${FX[last.act.fx].name}: ${bonusLine(FX[last.act.fx].bonus)} for ${FX[last.act.fx].hours === 1 ? 'an hour' : FX[last.act.fx].hours + ' hours'}.`));
            if (last.won && last.act.gives === 'yield' && !last.got) note.append(el('div', 'mail-text', 'There is nothing of the kind here just now. Another hour, another sky.'));
            if (last.fragment !== null && last.fragment !== undefined) note.append(el('div', 'frag', FRAGMENTS[last.fragment]), el('div', 'mail-from', 'A piece of what happened here. It is in your field notes.'));
            if (last.sign) { const sign = signOf(last.sign), row = el('div', 'insc read'); row.append(glyph(sign, true), el('span', 'mail-text', ` A sign learnt: “${sign.means}”. It is in your archive.`)); note.append(row); }
            if (last.far) { /* (only what anyone would see) */ }
            else if (last.won && last.act.sign && last.act.sign !== 'row' && !last.sign && signsOf(s).length >= HOLD && (last.act.sign === true || !s.marks[`sign.${last.act.sign}`])) note.append(el('div', 'mail-small', `There is a sign here — but you hold ${HOLD} already, and a head holds no more. Let one go in your archive, or bring somebody whose head is emptier.`));
            else if (last.won && last.act.sign === true && !last.sign) note.append(el('div', 'mail-small', 'Nothing new stays with you today. Another day.'));
            if (last.levelled) note.append(el('div', 'mail-from', `${skillName(last.skill)} is now level ${levelOf(s.xp[last.skill])}.`));
            return note;
        };
        if (last) panel.append(noteOf());
        for (const act of grows.acts) {
            if (act.tool && !s.bag.includes(act.tool) && THINGS[act.tool].tags.includes('story')) continue;
            const soon = tooSoon(s, act, now);
            if (soon && !act.far) continue;   // (not thought of yet)   // (done with something one is given: not known of before)
            const until = againAt(s, spot.id, act.id, now), short = act.takes ? Object.entries(act.takes).filter(([id, n]) => countOf(s, id) < n).map(([id]) => THINGS[id].name.toLowerCase()) : [], lacks = (act.tool && !s.bag.includes(act.tool)) || short.length, off = !!act.when && !over[act.when], row = el('div', 'way'), go = button2(act.do, () => doAt(spot, act.id), (soon || !until) && !lacks && !off);
            go.disabled = (!soon && !!until) || !!lacks || off;
            row.append(go, el('div', 'mail-small', off ? `Only ${WHEN[act.when]}.` : soon ? 'Anyone can.' : until ? `Done for today — again after ${clock(until)}` : short.length ? `Needs ${short.join(' and ')}` : lacks ? `Needs ${THINGS[act.tool].name.toLowerCase()} — someone in the village sells one, or make it` : act.sure ? 'Anyone can.' : ISLE ? `${chanceFor(s, act.skill, act.need)}% chance` : `${skillName(act.skill)} +${bonusOf(s, act.skill).total} · a throw of the die, ${act.need} or more`));
            panel.append(row);
        }
        foot();
        if (last) panel.scrollTop = 0;
    }
    async function doAt(spot, actId) {
        const s = sheet();
        if (!s || busy) return;
        const result = gather(s, spot.id, spot.kind, Date.now(), undefined, actId, sky());
        if (!result || result.refused) return showSpot(s);
        busy = true;
        acting('gather', result.act);
        if (result.thrown) await roll(s, result.act.skill, result.thrown, result.act.do); else await new Promise(r => setTimeout(r, 900));
        // what the village will hear of it: something seldom found, or a piece of the story (the last three are kept)
        const told = result.rare ? ['found', result.rare] : result.won && result.got && THINGS[result.thing]?.tier === 3 ? ['found', result.thing] : result.fragment !== null && result.fragment !== undefined ? ['read', result.fragment] : null;
        const before = register.people().get(register.me)?.data.news;
        const kept = await keep(result.sheet, told ? { news: [...(Array.isArray(before) ? before : []).slice(-2), [Date.now(), ...told]] } : null);
        busy = false;
        if (showing !== 'spot') return;
        spotLast = kept ? result : null;
        if (kept && result.rare) tell(`found ${THINGS[result.rare].name.toLowerCase()}!`);
        showSpot(kept ? result.sheet : s);
    }
    // A place that gives something, walked up to: what can be done there.
    function gatherAt(spot) {
        if (!register || busy) return false;
        if (!register.me) { notice('Sign in to Kuukan to be someone here.'); return false; }
        const s = sheet();
        if (!s) { if (unread()) return false; if (ISLE) { become(); return false; } showing = 'sheet'; make(); notice('First: who are you?'); return false; }
        if (talking) close();
        showing = 'spot'; spotAt = spot; spotLast = null;
        showSpot(s);
        return true;
    }
    async function say(index) {
        const s = sheet();
        if (!s || busy || !talking) return;
        const result = answer(s, talking.npc, talking.node, index), asked = folkOf(talking.npc).talk[talking.node]?.options[index]?.label ?? '';
        if (!result) return showTalk(s);
        busy = true;
        if (asked && !await aloud('me', asked)) { busy = false; return; }
        if (result.thrown) await roll(s, result.skill, result.thrown, folkOf(talking.npc).talk[talking.node].options[index].label);
        const changed = JSON.stringify(result.sheet) !== JSON.stringify(s), kept = !changed || await keep(result.sheet);
        busy = false;
        if (!talking) return;
        if (!kept) return showTalk(s);
        if (result.thrown) tell(`${SKILLS.find(k => k.id === result.skill).name}: ${result.thrown.chance}% — ${result.thrown.won ? 'yes!' : 'no.'}${result.levelled ? ` Now level ${levelOf(result.sheet.xp[result.skill])}.` : ''}`);
        if (result.to === null) return close();
        talking = { id: talking.id, npc: talking.npc, node: result.to, last: result };
        showTalk(result.sheet);
    }
    async function talk(npcId) {
        if (!register) return false;
        if (!register.me) { notice('Sign in to Kuukan to be someone here.'); return false; }
        let s = sheet();
        if (!s) { if (unread()) return false; if (ISLE) { become(); return false; } showing = 'sheet'; make(); notice('First: who are you?'); return false; }
        showing = 'talk'; talking = { id: ++talks, npc: npcId, node: 'start', last: null };
        showTalk(s);
        if (!s.folk[npcId]) { s = JSON.parse(JSON.stringify(s)); s.folk[npcId] = { met: Date.now(), liking: 0 }; s.done['here.since'] ??= Date.now(); busy = true; await keep(s); busy = false; }   // met: remembered from the first word on (after the greeting was read as a first one)
        return true;
    }

    function show(what) {
        if (!register) return;
        if (!register.me) { notice('Sign in to Kuukan to be someone here.'); return; }
        const s = sheet();
        if (!s && unread()) return;
        showing = what;
        if (!s) return make();
        if (what === 'give') { if (giving) showGive(); return; }
        if (what === 'talk') { if (talking) showTalk(s); return; }
        if (what === 'trade') { if (talking) showTrade(s); return; }
        if (what === 'make') return showMake(s);
        if (what === 'notebook') return showNotebook();
        if (what === 'store') return showStore(s);
        if (what === 'notes') return showNotes(s);
        if (what === 'journal') return showJournal(s);
        if (what === 'archive') return showArchive(s);
        if (what === 'spot') { if (spotAt) showSpot(s); return; }
        if (what === 'sheet') showSheet(s); else showPlace(what, s);
    }
    // GIVING (gifts.js): something one carries, or coins, for another of the village — chosen here, and out of one's
    // hands at once; theirs when their window next sees it.
    let giving = null;   // { to, name, thing, n }
    function giveTo(to, thing = null) {   // (thing: what one had in mind)
        if (!register?.me) { notice('Sign in to Kuukan to be someone here.'); return; }
        if (!sheet()) { show('sheet'); return; }
        if (to.id === register.me) return;
        giving = { to: to.id, name: to.name, thing, n: 1 };
        showing = 'give';
        showGive();
    }
    function showGive() {
        const s = sheet(), g = giving;
        if (!s || !g) return close();
        begin(`Something for ${g.name}`);
        panel.append(el('div', 'mail-small', 'It is out of your hands at once, and theirs when they are next here. Given is given.'));
        const carried = [...s.bag, ...Object.keys(s.goods)], grid = el('div', 'bag'), about = el('div', 'item'), row = el('div', 'mail-row');
        const most = (t) => (t === COINS ? coinsOf(s) : countOf(s, t));
        const slotOf = (t, inner, n) => {
            const slot = el('button', `slot t${THINGS[t]?.tier ?? 1}${THINGS[t]?.many === false || (t !== COINS && !THINGS[t].many) ? ' gear' : ''}${t === g.thing ? ' held' : ''}`); slot.type = 'button';
            slot.dataset.tooltip = t === COINS ? 'Coins' : THINGS[t].name;
            slot.append(inner);
            if (n !== null) slot.append(el('span', 'slot-n', String(n)));
            slot.addEventListener('click', () => { g.thing = t; g.n = 1; showGive(); });
            return slot;
        };
        if (coinsOf(s) > 0) grid.append(slotOf(COINS, Object.assign(el('span', 'slot-icon'), { innerHTML: COIN }), coinsOf(s)));
        for (const t of carried) grid.append(slotOf(t, Object.assign(el('span', 'slot-icon'), { innerHTML: iconOf(t) }), THINGS[t].many ? s.goods[t] : null));
        for (let n = grid.children.length; n < Math.max(14, Math.ceil(grid.children.length / 7) * 7); n++) grid.append(el('div', 'slot empty'));
        panel.append(grid);
        if (g.thing && most(g.thing) > 0) {
            g.n = Math.max(1, Math.min(most(g.thing), g.n));
            const many = el('div', 'give-many'), step = (label, to) => { const b = button2(label, () => { g.n = Math.max(1, Math.min(most(g.thing), to)); showGive(); }); b.disabled = to < 1 || to > most(g.thing) || to === g.n; return b; };
            about.append(el('div', 'item-name', nameOf(g.thing, g.n)));
            if (most(g.thing) > 1) { many.append(step('−', g.n - 1), el('span', 'give-n', String(g.n)), step('+', g.n + 1), step('+10', Math.min(most(g.thing), g.n + 10)), step('All', most(g.thing))); about.append(many); }
            panel.append(about);
            row.append(button2(`Give to ${g.name}`, doGiveTo, true));
        } else panel.append(el('div', 'mail-text', carried.length || coinsOf(s) > 0 ? 'Choose what to give.' : 'You have nothing to give.'));
        row.append(button2('Close', close));
        panel.append(row);
    }
    async function doGiveTo() {
        const s = sheet(), g = giving;
        if (!s || !g?.thing || busy) return;
        const mine = register.people().get(register.me)?.data ?? {}, done = giveThing(s, soundGifts(mine.gifts), { to: g.to, thing: g.thing, n: g.n }, register.me);
        if (done.refused) { notice(done.refused); return; }
        busy = true;
        try { await register.set({ sheet: done.sheet, gifts: done.gifts }); }
        catch (err) { notice('Not given: ' + (err?.message ?? 'it could not be saved')); return; }
        finally { busy = false; }
        purse(); acting('give');
        notice(`For ${g.name}: ${nameOf(g.thing, g.n)}. It is theirs when they are next here.`);
        g.thing = null; g.n = 1;
        if (showing === 'give') showGive();
    }
    // What has come for one, taken in; one's own gifts that have arrived, let go of (gifts.js) — whenever the register is seen.
    async function settle() {
        const s = sheet();
        if (!s || busy || register.room?.member === false) return;   // (a visitor takes nothing in: what was taken could not be kept as taken)
        const people = register.people(), mine = people.get(register.me)?.data ?? {}, taken = soundTaken(mine.taken), gifts = soundGifts(mine.gifts);
        const coming = waiting(register.me, people, taken), left = settled(gifts, people), got = take(s, taken, coming), keep = pruned(got.taken, people);
        if (!coming.length && !left.back.length && left.waiting.length === gifts.length && keep.length === taken.length) return;
        for (const g of left.back) { if (g[2] === COINS) spend(got.sheet, -g[3]); else hand(got.sheet, g[2], g[3]); }
        busy = true;
        try { await register.set({ ...(coming.length || left.back.length ? { sheet: got.sheet } : {}), taken: keep.length ? keep : null, gifts: left.waiting.length ? left.waiting : null }); }
        catch (err) { console.error(err); return; }
        finally { busy = false; }
        purse();
        if (coming.length) notice(coming.length === 1 ? `${coming[0].name} gave you ${nameOf(coming[0].thing, coming[0].n).replace(/^A /, 'a ').replace(/^An /, 'an ')}.` : `Things have come for you: ${coming.map(g => `${nameOf(g.thing, g.n)} from ${g.name}`).join(', ')}.`);
        if (left.back.length) notice(`${left.back.map(g => nameOf(g[2], g[3])).join(', ')}: whoever it was for has left the village. It is yours again.`);
        if (showing === 'sheet') show('sheet');
    }
    // A thing put down on the map, or taken back up from it (main.js): what one carries and one's pieces there change as one.
    async function put(thingId, by, more) {   // more: what else of one's part changes with it — { placed } or { land }
        const s = sheet();
        if (!s || busy || (by < 0 && countOf(s, thingId) < -by)) return false;
        const next = JSON.parse(JSON.stringify(s));
        hand(next, thingId, by);
        busy = true;
        try { await register.set({ sheet: next, ...more }); purse(); return true; }
        catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return false; }
        finally { busy = false; }
    }
    // Something picked where it grows (forage.js): into the bag, and a little learnt of growing things — no throw.
    async function forage(thingId, n, more) {
        const s = sheet();
        if (!s || busy || !THINGS[thingId]) return false;
        const next = JSON.parse(JSON.stringify(s));
        hand(next, thingId, n); next.xp.foraging = (next.xp.foraging || 0) + 1;
        busy = true;
        try { await register.set({ sheet: next, ...more }); purse(); return true; }
        catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return false; }
        finally { busy = false; }
    }
    // Several things into the bag (or out of it: n < 0) at once, with what else of one's part changes with them —
    // furniture taken out of a house that no longer has room for it (furnish.js refit).
    async function stow(things, more) {
        const s = sheet();
        if (!s || busy) return false;
        if (Object.entries(things).some(([id, n]) => !THINGS[id] || (n < 0 && countOf(s, id) < -n))) return false;
        const next = JSON.parse(JSON.stringify(s));
        for (const [id, n] of Object.entries(things)) hand(next, id, n);
        busy = true;
        try { await register.set({ sheet: next, ...more }); purse(); return true; }
        catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return false; }
        finally { busy = false; }
    }
    // How much one carries (sheet.js CARRY), as a bar: past what one can, heavy-laden — slower, and no running.
    function loadLine(s, into) {
        const load = loadOf(s), most = carryOf(s), over = load > most, row = el('div', 'load' + (over ? ' over' : '')), bar = el('div', 'load-bar'), fill = el('div', 'load-fill');
        fill.style.width = `${Math.min(100, load / most * 100).toFixed(0)}%`; bar.append(fill);
        row.append(el('span', 'load-n', `Carrying ${Math.round(load)} of ${most}`), bar, el('span', 'mail-small', over ? (CARRY.slows ? 'Heavy-laden: slower, and no running' : 'More than you can carry') : load > most * 0.8 ? 'Nearly all you can' : ''));
        row.dataset.tooltip = `${ISLE ? '' : `Might ${s.abilities.might} — ten for each point${s.bag.includes('basket') ? ', and the basket' : ''}. `}Leave what you do not need in your store at home.`;
        into.append(row);
    }
    // THE STORE AT HOME (Mikko 30.11.2026: "kotiin voi jättää storagen"): what one has left there, one's own — opened at
    // a chest of drawers, shelves, crates in one's own house (main.js); kept on one's part of the register (store).
    const storeNow = () => soundStore(register?.me ? register.people().get(register.me)?.data.store : null);
    let storeQty = {};
    async function moveStore(id, way, n) {
        const s = sheet();
        if (!s || busy) return;
        const store = storeNow(), next = JSON.parse(JSON.stringify(s));
        if (way === 'leave') {
            const k = Math.min(n, countOf(s, id));
            if (k <= 0) return;
            hand(next, id, -k); store[id] = Math.min(999, (store[id] ?? 0) + k);
        } else {
            const room = THINGS[id].many ? 99 - countOf(s, id) : countOf(s, id) ? 0 : 1, k = Math.min(n, store[id] ?? 0, room);
            if (k <= 0) { notice(THINGS[id].many ? 'You carry as many of those as will go in the bag.' : 'You have one already.'); return; }
            hand(next, id, k); store[id] -= k; if (!store[id]) delete store[id];
        }
        busy = true;
        try { await register.set({ sheet: next, store, ...(way === 'leave' && held() === id && !countOf(next, id) ? { hold: null } : {}) }); }   // (a weapon left at home is not ready any more)
        catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); }
        finally { busy = false; }
        delete storeQty[way + '.' + id];
        purse(); showStore(sheet() ?? next);
    }
    function showStore(s) {
        begin('Your store at home', 'wide');
        loadLine(s, panel);
        const store = storeNow();
        const line = (id, has, way) => {
            const row = el('div', 'stat'), name = el('div', 'stat-name'), key = way + '.' + id, most = Math.max(1, has), n = Math.max(1, Math.min(most, storeQty[key] ?? (way === 'leave' ? most : 1)));
            name.append(el('span', '', THINGS[id].name), el('span', 'mail-small', ` × ${has} · ${Math.round(weightOf(id) * has * 10) / 10} to carry`));
            row.append(name);
            if (most > 1) {
                const set = (v) => { storeQty[key] = Math.max(1, Math.min(most, v)); showStore(sheet() ?? s); };
                const less = button2('−', () => set(n - 1)), more = button2('+', () => set(n + 1)), all = button2('All', () => set(most));
                less.disabled = n <= 1; more.disabled = n >= most; all.disabled = n >= most;
                for (const b of [less, more, all]) b.classList.add('qty-b');
                row.append(less, el('span', 'stat-n qty-n', String(n)), more, all);
            }
            const go = button2(`${way === 'leave' ? 'Leave' : 'Take'}${n > 1 ? ' ' + n : ''}`, () => moveStore(id, way, n), way === 'take');
            go.classList.add('deal-b'); row.append(go);
            panel.append(row);
        };
        const carried = [...s.bag, ...Object.keys(s.goods)].filter(id => THINGS[id] && !THINGS[id].tags.includes('story')).sort((a, b) => weightOf(b) * countOf(s, b) - weightOf(a) * countOf(s, a));
        panel.append(el('div', 'mail-from', 'In the store'));
        if (!Object.keys(store).length) panel.append(el('div', 'mail-small', 'Nothing yet. What you leave here stays here, and nobody else can open it.'));
        for (const [id, n] of Object.entries(store)) line(id, n, 'take');
        panel.append(el('div', 'mail-from', 'What you carry — the heaviest first'));
        for (const id of carried) line(id, countOf(s, id), 'leave');
        foot();
    }
    // What one's beds gave (farming.js; main.js): carried off, the beds left as they now are — and a little learnt of growing things.
    async function reap(got, fields, beds = 1) {
        const s = sheet();
        if (!s || busy) return false;
        const next = JSON.parse(JSON.stringify(s));
        for (const [thing, n] of Object.entries(got)) hand(next, thing, n);
        next.xp.foraging = (next.xp.foraging || 0) + Math.min(3, beds);
        next.marks['did.reap'] = true;
        busy = true;
        try { await register.set({ sheet: next, fields }); purse(); return true; }
        catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return false; }
        finally { busy = false; }
    }
    // A cupboard of a house gone through (rummage.js): what was in it is one's own, and that one has been through it
    // is kept. → { thing, n, says } | { refused, says } | null (nothing was done)
    async function rummage(plan, i) {
        const s = sheet();
        if (!s || busy) return null;
        const got = search(s, plan, i);
        if (!got || got.refused) return got;
        busy = true;
        try { await register.set({ sheet: got.sheet }); purse(); return got; }
        catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return null; }
        finally { busy = false; }
    }
    // The locked cabinet of an old house, tried (rummage.js force): the throw is shown; what was in it is one's own.
    // → { won, says } | { refused, says } | null
    async function forceOpen(plan, tool) {
        const s = sheet();
        if (!s || busy) return null;
        const got = force(s, plan, tool);
        if (!got || got.refused) return got;
        busy = true;
        try {
            await roll(s, got.skill, got.thrown, 'the cabinet');
            await register.set({ sheet: got.sheet }); purse();
            return got;
        } catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return null; }
        finally { busy = false; }
    }
    // For now, to try the fighting: every weapon, from a cupboard of one's own house (rummage.js armed). → how many things | null
    async function arm() {
        const s = sheet();
        if (!s || busy) return null;
        const kit = armed(s);
        if (!kit.got.length) return 0;
        busy = true;
        try { await register.set({ sheet: kit.sheet }); purse(); return kit.got.length; }
        catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return null; }
        finally { busy = false; }
    }
    // A fight is over (fight.js): what was shot in it is gone from the bag, what was learnt in it is kept.
    async function fought({ shots = {}, xp = {} }) {
        const s = sheet();
        if (!s) return false;
        const next = JSON.parse(JSON.stringify(s));
        for (const [id, left] of Object.entries(shots)) { const had = countOf(next, id); if (THINGS[id] && left < had) hand(next, id, left - had); }
        for (const [skill, n] of Object.entries(xp)) if (n > 0) next.xp[skill] = (next.xp[skill] || 0) + n;
        try { await register.set({ sheet: next }); purse(); return true; }
        catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return false; }
    }
    // A block dug out of the land (main.js): the block carried away, whatever lay in it (ground.js findAt) — a find
    // teaches a little, a carving tells a piece of the story, something seldom found is talked of in the village.
    // → { fragment: the piece told | null, sign: the sign a carving taught | null, record: what came with it of the world before | null } or false
    async function dug(block, find, land, more = null) {   // land: one's own part of the land after it — or undefined: untouched (more: { holes } then)
        const s = sheet();
        if (!s || busy) return false;
        const next = JSON.parse(JSON.stringify(s));
        let fragment = null, sign = null, record = null;
        hand(next, block, 1);
        if (find) {
            if (find.thing === 'coins') spend(next, -find.n); else hand(next, find.thing, find.n);   // (coins are money, not a thing carried)
            next.xp.salvage = (next.xp.salvage || 0) + 1;
            if (find.tells) { fragment = nextFragment(next, Date.now() % 100000); if (fragment !== null) next.marks[`frag.${fragment}`] = true; if (daysHere(next) >= 2) sign = learnSign(next, true, Date.now() % 100003, Date.now()); }
            if (find.record) record = learnRecord(next, Date.now() % 100019, Date.now());
        }
        const told = find && THINGS[find.thing]?.tier === 3 ? ['found', find.thing] : null, before = register.people().get(register.me)?.data.news;
        busy = true;
        const kept = await keep(next, { ...(land !== undefined ? { land } : null), ...more, ...(told ? { news: [...(Array.isArray(before) ? before : []).slice(-2), [Date.now(), ...told]] } : null) });
        busy = false;
        return kept ? { fragment: fragment === null ? null : FRAGMENTS[fragment], sign: sign ? signOf(sign) : null, record: record ? RECORDS.find(r => r.id === record) : null } : false;
    }
    // Lain down in a bed, and got up from it (sheet.js rest, rise). → whether it was kept; → { gained, pool } | null
    async function restIn(own) { const s = sheet(); if (!s || busy) return false; return keep(lieDown(s, own)); }
    async function riseUp() { const s = sheet(), r = s && !busy ? getUp(s) : null; if (!r) return null; return (await keep(r.sheet)) ? r : null; }
    // What one has done about the place (main.js: the names of what is so just now, `did.…`): marked, and whatever
    // that finishes (sides.js) handed over — once.
    let paying = false;
    // Something handed over (a cache in the Deep: deep.js) — coins and things.
    // A time noted on one's sheet (a trap set: main.js) — and, with it, what is had for it.
    async function stamp(key, at = Date.now(), gives = {}) {
        const s = sheet();
        if (!s || busy || !/^[a-z]+\.[a-z0-9]{1,16}$/.test(key)) return false;
        const next = JSON.parse(JSON.stringify(s));
        next.done[key] = at;
        for (const [id, n] of Object.entries(gives)) hand(next, id, n);
        return keep(next);
    }
    async function grant(gives = {}, more = null) {   // gives.mark: marked on the sheet with it; more: what else of one's part changes with it (a crow's nest emptied: main.js)
        const s = sheet();
        if (!s || busy) return false;
        const next = JSON.parse(JSON.stringify(s));
        if (gives.coins) spend(next, -gives.coins);
        for (const [id, n] of Object.entries(gives.things ?? {})) hand(next, id, n);
        if (gives.mark) next.marks[gives.mark] = true;
        return keep(next, more);
    }
    // Something given once and only once (a vault's stand: vault.js): marked on the sheet, and handed over — false if it was before.
    async function claim(mark, gives = {}) {
        const s = sheet();
        if (!s || busy || s.marks[mark]) return false;
        const next = JSON.parse(JSON.stringify(s));
        next.marks[mark] = true;
        if (gives.coins) spend(next, -gives.coins);
        for (const [id, n] of Object.entries(gives.things ?? {})) hand(next, id, n);
        const kept = await keep(next);
        if (kept && ISLE && TROPHY_BY_MARK.has(mark)) {
            const t = TROPHY_BY_MARK.get(mark);
            trophyChoice = t.kind;
            if (showing === 'sheet' && sheetTab === 'trophies') showSheet(sheet() ?? next);
        }
        return kept;
    }
    async function did(names) {
        const s = sheet();
        if (!s || busy || paying) return;
        const fresh1 = names.filter(n => !s.marks[n]);
        let next = s;
        if (fresh1.length) { next = JSON.parse(JSON.stringify(s)); for (const n of fresh1) next.marks[n] = true; }
        const paid = rewarded(next);
        if (!fresh1.length && !paid.got.length) return;
        paying = true;
        try {
            await register.set({ sheet: paid.sheet });
            if (paid.got.length) {
                notice(paid.got.map(g => `Done: ${g.side.name}.${g.text ? ` For it: ${g.text}.` : ''}`).join(' '));
                fresh = `Done: ${paid.got[0].side.name}`; clearTimeout(freshTimer); freshTimer = setTimeout(() => { fresh = null; tracker(); }, 10000);
            }
            purse();
            if (showing === 'journal' && !busy) show('journal');
        } catch { /* another time */ }
        finally { paying = false; }
    }
    button.addEventListener('click', () => { if (showing === 'sheet') close(); else show('sheet'); });
    addEventListener('keydown', (e) => {
        if (!showing || e.target instanceof HTMLInputElement) return;
        if (!hush.hidden && [' ', 'Enter', 'Escape', '.'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); speaks?.next(); return; }   // (heard enough of that)
        if (e.key === 'Escape') { e.stopImmediatePropagation(); if (!busy) close(); return; }
        if (showing === 'talk' && /^[1-9]$/.test(e.key)) { e.stopImmediatePropagation(); if (!busy) [...panel.querySelectorAll('.talk-option')][Number(e.key) - 1]?.click(); }
    }, true);
    return { swap, notebook: (pages) => { pagesOf = pages; show('notebook'); }, forage, huntChance, openStore: () => show('store'), stow, grant, stamp, landFish, claim, rest: restIn, rise: riseUp, resting: () => { const s = sheet(); return !!s && lying(s); }, did, sheet, put, dug, reap, rummage, arm, forceOpen, fought, giveTo, settle, has: (thingId) => !!sheet()?.bag.includes(thingId), count: (thingId) => { const s = sheet(); return s ? countOf(s, thingId) : 0; }, open: () => show('sheet'), held, ready, eat, hunt, journal: () => show('journal'), archive: () => show('archive'), visit: (id) => show(id), talk, gather: gatherAt, ended: (fn) => { onEnd = fn; }, close, showing: () => showing };
}
