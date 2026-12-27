// Who one is in the village, in numbers: what one is made of (abilities, chosen once), what one has learnt (skills,
// which grow by being used), what one carries, and what one has done. And the one rule everything uncertain goes
// by — a throw of a twenty-sided die, plus what one brings to it, against how hard the thing is.
//
//   sheet: { v: 1, abilities: { might, deft, wits, charm, grit }, xp: { skill: n }, bag: [thing ids],
//            done: { id: when }, tried: { 'place.way': when }, marks: { key: true },
//            folk: { id: { met: when, liking: −5…5 } } — what the village's own people think of one (npcs.js),
//            goods: { thing: how many } — what one carries many of (what was gathered, what was bought to use up),
//            purse: { coins } — one's money }
//
// MONEY is coins: old ones, of the city that was — nobody strikes them now, and nobody needs telling what one is.
// They are kept, spent on what others carry or make, given, and dug out of the ground. They are earned
// besides by selling: what one gathers, catches, fells or digs up (gather: a throw of the skill it takes, at a
// place that gives again by the next day — some of them only to one who carries the tool for it), and whatever
// else one has that someone will buy.
//
// Nothing here knows about the screen or about where the sheet is kept (character.js does both). Fighting is not in
// it yet, and is left room for: grit is the ability it will lean on, and a skill or a thing more is a line more.
export const ABILITIES = [
    { id: 'might', name: 'Might', note: 'lifting, forcing, carrying' },
    { id: 'deft', name: 'Deftness', note: 'fine work with the hands' },
    { id: 'wits', name: 'Wits', note: 'noticing, knowing, working things out' },
    { id: 'charm', name: 'Charm', note: 'being listened to, and liked' },
    { id: 'grit', name: 'Grit', note: 'holding out when it gets hard' },
];
export const SKILLS = [
    { id: 'lockwork', name: 'Lockwork', of: 'deft' },
    { id: 'strongarm', name: 'Strongarm', of: 'might' },
    { id: 'lore', name: 'Lore', of: 'wits' },
    { id: 'foraging', name: 'Foraging', of: 'wits' },
    { id: 'fishing', name: 'Fishing', of: 'grit' },
    { id: 'hunting', name: 'Hunting', of: 'deft' },
    { id: 'woodcutting', name: 'Woodcutting', of: 'might' },
    { id: 'salvage', name: 'Salvage', of: 'wits' },
    { id: 'crafting', name: 'Crafting', of: 'deft' },
    { id: 'cooking', name: 'Cooking', of: 'grit' },
    { id: 'persuasion', name: 'Persuasion', of: 'charm' },
    { id: 'trading', name: 'Trading', of: 'charm' },
    { id: 'melee', name: 'Melee', of: 'might' },           // (a blow: combat.js)
    { id: 'aim', name: 'Marksmanship', of: 'deft' },       // (a shot)
];
import { ISLE } from './place.js';
import { THINGS, RECIPES, GROWS, yieldOf } from './things.js';
import { HOME_PIECES } from './home.js';
import { cycleOf, moonOf, daysToNew, skyOf } from './sky.js';
import { nextFragment } from './story.js';
import { learnSign, rowAt } from './relics.js';
import { daysHere } from './known.js';
export { THINGS, RECIPES, GROWS };   // (what there is to carry, make and gather: things.js)
export const START = 2, MOST = 5, SPARE = 5;   // what every ability begins at; the most one can be; the points given out at the beginning
// ON THE ISLANDS everybody is as able as everybody else (Mikko 27.12.2026: "poistetaan valinta alussa"): nothing is
// chosen at the beginning and nothing is levelled up — what makes one better there is what one has found. Whatever an
// older sheet says of its abilities is not asked; what it has learnt is kept in it, and not counted.
export const EVEN = { ability: 4, level: 2 };
export const AGAIN = 20 * 3600 * 1000;         // how long before a way that failed can be tried again
export const COINS_AT_START = 30;               // what everyone comes to the village with
// CARRYING (Mikko 30.11.2026: "kannettavan määrän limitointi olisi hyvä — ja kotiin voi jättää storagen"): everything
// weighs something, and one carries 25 and ten more for each point of Might — more with a basket. Past that one is
// heavy-laden: slower, the more so the more over, and no running (paceOf) — never stopped (a soft limit, not a wall).
// What one does not want to carry is left at home (the store: soundStore), in a chest of drawers, on the shelves.
//   weightOf(id) → what one of it weighs; loadOf(sheet) → what one carries, all of it; carryOf(sheet) → what one can,
//   before it tells; paceOf(sheet) → how fast one goes for it (1: as ever) — and running only at 1
export const CARRY = { base: 25, perMight: 10, basket: 15, pack: 20, slowest: 0.4, slows: false };   // (slows: whether being heavy-laden is felt in one's feet at all — off for now, Mikko 1.12.2026; paceOf is the rule either way)
const WEIGHS = { megabomb: 2, mortar: 14, drone: 4, bomber: 6, sod: 1.5, rubble: 2, rifle: 5, carbine: 4, shotgun: 4.5, smg: 3, pistol: 1.5, revolver: 1.5, crossbow: 3, arclance: 5, spear: 2, club: 2, sling: 0.3, axe: 3, pickaxe: 3, spade: 3, hoe: 2, sickle: 1, machete: 1.5, crowbar: 2.5, rod: 1, net: 1.5, basket: 1, plate: 8, padded: 4, lantern: 1.5, reader: 0.5, compass: 0.3, lens: 0.5, picks: 0.2, snare: 0.3, firesteel: 0.1, whistle: 0.1, charm: 0.1, gloves: 0.2, torch: 0.5, oil: 1, bun: 0.2, hay: 0.5, bark: 0.4, reeds: 0.2 };
const BY_TAG = [['story', 0], ['ammo', 0.03], ['wood', 1.5], ['timber', 1.2], ['rusted', 3], ['place', 2], ['built', 2], ['scrap', 0.4], ['stone', 0.4], ['relic', 0.3], ['weapon', 2], ['tool', 1], ['made', 0.4]];
const FURNITURE_WEIGHS = Object.fromEntries(Object.entries(HOME_PIECES).map(([k, p]) => ['f.' + k, Math.max(2, Math.round(p.w * p.d * Math.max(0.2, p.h) * 14))]));   // (a piece of furniture, by how big it is)
export function weightOf(id) {
    if (THINGS[id]?.half) return weightOf(THINGS[id].half) / 8;   // (a half block: an eighth of a whole one)
    if (FURNITURE_WEIGHS[id] !== undefined) return FURNITURE_WEIGHS[id];
    if (WEIGHS[id] !== undefined) return WEIGHS[id];
    const t = THINGS[id];
    if (!t) return 0;
    for (const [tag, w] of BY_TAG) if (t.tags.includes(tag)) return w;
    return 0.3;   // (a fish, a handful of berries, a mushroom)
}
export const loadOf = (sheet) => Math.round((sheet.bag.reduce((n, id) => n + weightOf(id), 0) + Object.entries(sheet.goods).reduce((n, [id, k]) => n + weightOf(id) * k, 0)) * 10) / 10;
export const carryOf = (sheet) => CARRY.base + CARRY.perMight * (sheet.abilities.might ?? START) + (sheet.bag.includes('basket') ? CARRY.basket : 0) + (sheet.bag.includes('pack') ? CARRY.pack : 0);
export const paceOf = (sheet) => { const load = loadOf(sheet), most = carryOf(sheet); return load <= most ? 1 : Math.max(CARRY.slowest, 1 - (load - most) / most * 1.2); };
// The store at home: { id: how many } — of anything, as many as one likes of it (999 a kind), but not past 300 kinds.
export function soundStore(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object') return out;
    for (const [id, n] of Object.entries(raw).slice(0, 300)) { const k = Math.min(999, Math.floor(Number(n) || 0)); if (THINGS[id] && k > 0) out[id] = k; }
    return out;
}

// The moon (sky.js): a turn of it is the village's month.
export { cycleOf, moonOf, daysToNew };
// One's coins now (a sheet that has never held any: what everyone comes with).
export const coinsOf = (sheet) => (sheet.purse ? sheet.purse.coins : COINS_AT_START);
export const spend = (sheet, by) => { sheet.purse = { coins: Math.max(0, Math.min(9999, coinsOf(sheet) - by)) }; };
// Whether one has a thing, how many — and one more or fewer of it.
// A whole block cut into its eight halves, or eight halves put together again (blocks.js) — nothing lost either way:
// → the sheet as it is then, or null (none to split; fewer than eight to join).
export function splitBlock(sheet, thingId) {
    const half = 'half.' + thingId;
    if (!THINGS[half] || countOf(sheet, thingId) < 1) return null;
    const next = JSON.parse(JSON.stringify(sheet)); hand(next, thingId, -1); hand(next, half, 8); return next;
}
export function joinHalves(sheet, thingId) {
    const half = 'half.' + thingId;
    if (!THINGS[half] || countOf(sheet, half) < 8) return null;
    const next = JSON.parse(JSON.stringify(sheet)); hand(next, half, -8); hand(next, thingId, 1); return next;
}
export const countOf = (sheet, id) => (THINGS[id]?.many ? sheet.goods[id] || 0 : sheet.bag.includes(id) ? 1 : 0);
export function hand(sheet, id, n) {
    if (n > 0 && sheet.found && !sheet.found.includes(id)) sheet.found.push(id);   // (what one has ever had: the field notes)
    if (THINGS[id].many) { const left = Math.max(0, Math.min(99, (sheet.goods[id] || 0) + n)); if (left) sheet.goods[id] = left; else delete sheet.goods[id]; }
    else if (n > 0 && !sheet.bag.includes(id)) sheet.bag.push(id);
    else if (n < 0) sheet.bag = sheet.bag.filter(t => t !== id);
}

export const blank = () => ({ v: 1, abilities: Object.fromEntries(ABILITIES.map(a => [a.id, ISLE ? EVEN.ability : START])), xp: {}, bag: [], done: {}, tried: {}, marks: {}, folk: {}, goods: {}, purse: null, found: [] });
// A sheet as it was kept, made sound: whatever it says, nothing in it is more than it could be.
export function soundSheet(raw) {
    if (!raw || typeof raw !== 'object' || !raw.abilities) return null;
    const s = blank(), int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
    if (!ISLE) for (const a of ABILITIES) s.abilities[a.id] = int(raw.abilities[a.id] ?? START, START, MOST);
    let over = ISLE ? 0 : ABILITIES.reduce((n, a) => n + s.abilities[a.id] - START, 0) - SPARE;
    for (const a of ABILITIES) { const cut = Math.min(Math.max(0, over), s.abilities[a.id] - START); s.abilities[a.id] -= cut; over -= cut; }
    for (const k of SKILLS) if (raw.xp?.[k.id]) s.xp[k.id] = int(raw.xp[k.id], 0, 100000);
    s.bag = Array.isArray(raw.bag) ? [...new Set(raw.bag.filter(t => THINGS[t]))] : [];
    for (const key of ['done', 'tried']) for (const [k, v] of Object.entries(raw[key] || {})) if (/^[a-z0-9.]{1,40}$/.test(k) && Number.isFinite(v)) s[key][k] = v;
    for (const [k, v] of Object.entries(raw.folk || {})) if (/^[a-z]{1,20}$/.test(k) && v && Number.isFinite(v.met)) s.folk[k] = { met: v.met, liking: int(v.liking, -5, 5) };
    for (const [k, v] of Object.entries(raw.goods || {})) if (THINGS[k]?.many && int(v, 0, 99) > 0) s.goods[k] = int(v, 0, 99);
    if (raw.purse && Number.isFinite(raw.purse.coins ?? raw.purse.lumens)) s.purse = { coins: int(raw.purse.coins ?? raw.purse.lumens, 0, 9999) };   // (lumens: what money was called, and how it was kept, before it was coins)
    for (const [k, v] of Object.entries(raw.marks || {})) if (/^[a-z0-9.]{1,40}$/.test(k) && v === true) s.marks[k] = true;
    s.found = [...new Set([...(Array.isArray(raw.found) ? raw.found.filter(t => THINGS[t]) : []), ...s.bag, ...Object.keys(s.goods)])];   // (whatever one carries, one has found)
    return s;
}
// A skill's level from how much it has been used: 2 uses for the first, 6 for the second, 12, 20…
export const levelOf = (xp) => ISLE ? EVEN.level : Math.floor((Math.sqrt(1 + 4 * (xp || 0)) - 1) / 2);
export const toNext = (xp) => { const l = levelOf(xp) + 1; return l * (l + 1) - (xp || 0); };
// What one has eaten or drunk that still works on one (things with eat: { hours, bonus, felt }): each lasts its
// hours from when it was taken, and taking it again only begins it again. Together they never give more than FED.
export const FED = 3;
// And what one has done that still works on one (FX): the same, begun by an act at a place.
export const FX = {
    rested: { name: 'Rested', hours: 1, bonus: { crafting: 1, cooking: 1 } },
    cleared: { name: 'A clear head', hours: 1, bonus: { persuasion: 1, lore: 1 } },
    ringed: { name: 'The ring’s hunch', hours: 2, bonus: { foraging: 2, salvage: 1 } },
    tracks: { name: 'Fresh tracks read', hours: 2, bonus: { hunting: 2 } },
    humming: { name: 'The stone’s hum', hours: 2, bonus: { lore: 2, salvage: 1 } },
    fireside: { name: 'Fireside', hours: 1, bonus: { cooking: 2, persuasion: 1 } },
    slept: { name: 'Slept in a bed', hours: 6, bonus: { strongarm: 1, woodcutting: 1, lore: 1 } },
};
// Rest (Mikko 29.11.2026: "sängyissä pitäisi tietty pystyä rest" — as the rested bonus of the old online worlds goes):
// one lies down in a bed, and for as long as one lies there — away from the village too: one leaves from one's bed
// and comes back the better for it — what one learns next is put by. Got up, the next things learnt count double
// until what was put by is used. In a bed not one's own it comes at half the rate.
//   rest(sheet, own, now) → the sheet, lying down        rise(sheet, now) → { sheet, gained, pool } | null (was not lying)
//   restPool(sheet) → how much is put by                 doubled(before, after) → after, with what was learnt doubled out of it
export const REST = { per: 4, most: 40, other: 0.5, least: 2, hours: 24 };   // put by an hour in one's own bed; the most kept; the share in another bed; what any lie-down leaves one with; the hours that count
export const restPool = (sheet) => Math.max(0, Math.min(REST.most, sheet.done['rest.pool'] || 0));
export const resting = (sheet) => !!sheet.done['rest.at'];
export function rest(sheet, own, now = Date.now()) {
    const next = JSON.parse(JSON.stringify(sheet));
    if (!next.done['rest.at']) next.done['rest.at'] = now;
    next.done['rest.own'] = typeof own === 'number' ? Math.max(0, Math.min(1, own)) : own ? 1 : 0;   // (a number: the share of one's own bed's that this rest is — a camp by a fire, fires.js)
    next.done['fx.slept'] = now;
    next.marks['did.rest'] = true;
    return next;
}
export function rise(sheet, now = Date.now()) {
    if (!sheet.done['rest.at']) return null;
    const next = JSON.parse(JSON.stringify(sheet)), hours = Math.max(0, Math.min(REST.hours, (now - sheet.done['rest.at']) / 3600000)), had = restPool(sheet);
    const pool = Math.min(REST.most, Math.max(had + Math.floor(hours * REST.per * (sheet.done['rest.own'] > 0 ? sheet.done['rest.own'] : REST.other)), REST.least));
    delete next.done['rest.at']; delete next.done['rest.own'];
    next.done['rest.pool'] = pool;
    return { sheet: next, gained: pool - had, pool };
}
export function doubled(before, after) {
    if (!before || !after) return after;
    let pool = restPool(before);
    if (!pool || restPool(after) !== pool) return after;   // (nothing put by — or the pool itself is what is being written)
    let next = null;
    for (const k of SKILLS) {
        const gain = (after.xp[k.id] || 0) - (before.xp[k.id] || 0), more = Math.min(gain, pool);
        if (more <= 0) continue;
        next ??= JSON.parse(JSON.stringify(after));
        next.xp[k.id] = (after.xp[k.id] || 0) + more; pool -= more;
    }
    if (!next) return after;
    if (pool) next.done['rest.pool'] = pool; else delete next.done['rest.pool'];
    return next;
}
export const effectsOf = (sheet, now = Date.now()) => [...Object.entries(THINGS).filter(([, t]) => t.eat).map(([id, t]) => ({ id, name: t.name, ...t.eat })), ...Object.entries(FX).map(([id, f]) => ({ id, ...f }))]
    .filter(e => sheet.done[`fx.${e.id}`] && now - sheet.done[`fx.${e.id}`] < e.hours * 3600000).map(e => ({ id: e.id, name: e.name, until: sheet.done[`fx.${e.id}`] + e.hours * 3600000, bonus: e.bonus }));
export function use(sheet, thingId, now = Date.now()) {
    if (!THINGS[thingId]?.eat || !countOf(sheet, thingId)) return null;
    const next = JSON.parse(JSON.stringify(sheet));
    hand(next, thingId, -1);
    next.done[`fx.${thingId}`] = now;
    return { sheet: next, felt: THINGS[thingId].eat.felt };
}
// What one brings to a throw for a skill: the ability it leans on, its level, what one carries and what one has eaten.
export function bonusOf(sheet, skillId, now = Date.now()) {
    const skill = SKILLS.find(k => k.id === skillId);
    const gear = sheet.bag.reduce((n, t) => n + (THINGS[t]?.bonus?.[skillId] || 0), 0);   // what one carries that helps
    const fed = Math.min(FED, effectsOf(sheet, now).reduce((n, e) => n + (e.bonus[skillId] || 0), 0));
    return { ability: sheet.abilities[skill.of], level: levelOf(sheet.xp[skill.id]), gear, fed, total: sheet.abilities[skill.of] + levelOf(sheet.xp[skill.id]) + gear + fed };
}
// The throw: a die of twenty, plus what one brings, against what is needed. A twenty always does it, a one never.
// CHANCES (Mikko 30.11.2026: "prosentit on kyllä selkeämpi ja helpompi hahmottaa. vaihdetaan kaikki siihen"): what is
// tried is still a throw of twenty beneath (what one brings to it, what it needs; twenty always, one never), but what
// anyone is shown is the chance of it — out of a hundred, never less than 5 nor more than 95 — and whether it came off.
//   chanceOf(bonus, need) → 5…95; needFor(bonus, chance) → the need that is that chance (the other way round)
export const chanceOf = (bonus, need) => Math.max(1, Math.min(19, 21 - need + bonus)) * 5;
export const needFor = (bonus, chance) => Math.round(21 + bonus - Math.max(5, Math.min(95, chance)) / 5);
export const chanceFor = (sheet, skillId, need) => chanceOf(bonusOf(sheet, skillId).total, need);
export function throwFor(sheet, skillId, need, die = 1 + Math.floor(Math.random() * 20)) {
    const b = bonusOf(sheet, skillId), total = die + b.total;
    return { die, bonus: b.total, total, need, chance: chanceOf(b.total, need), won: die === 20 || (die !== 1 && total >= need) };
}

// The places where something can be tried, each with the ways it can be gone about (more than one, always).
//   way: { id, label, skill, need(sheet) → number, won, lost — what is said —, gives: { done, marks, bag } on winning }
//        or, for one that cannot fail: { id, label, sure: true, shown(sheet) → whether it is there to choose, won, gives }
export const PLACES = {
    store: {
        name: 'The old storehouse',
        closed: 'The door is of thick boards, and locked. Nobody in the village has its key. Signs are cut into the frame, worn nearly smooth.',
        open: 'The door stands open. Inside: dust, empty shelves, and the smell of old rope.',
        ways: [
            { id: 'study', label: 'Study the signs on the frame', skill: 'lore', need: () => 11,
                won: 'The signs are a locksmith’s: they show which way each pin sits. Whoever picks this lock now knows where to begin. Under them are three that no locksmith cut — older, and deeper. One is an arch.',
                lost: 'The cuts are too worn to make out. Perhaps in another light.', gives: { marks: ['store.studied', 'sign.door'] }, once: 'store.studied' },
            { id: 'unlock', label: 'Unlock it with the key', sure: true, shown: (s) => s.bag.includes('storekey'),
                won: 'The key turns as if it had been used yesterday. The door opens.', gives: { done: 'store', bag: ['lantern'] } },
            { id: 'pick', label: 'Pick the lock', skill: 'lockwork', need: (s) => s.marks['store.studied'] ? 11 : 15,
                won: 'The last pin gives, and the lock turns over with a sound it has not made for years.',
                lost: 'The pins will not stay up. The lock is older than it looks, and stiffer.', gives: { done: 'store', bag: ['lantern'] } },
            { id: 'force', label: 'Put a shoulder to the door', skill: 'strongarm', need: () => 16,
                won: 'The frame groans, the hasp tears out of the old wood, and the door swings in.',
                lost: 'The door does not move. A shoulder will remember this tomorrow.', gives: { done: 'store', bag: ['lantern'] } },
        ],
    },
};

// A way tried: the sheet as it is afterwards, and how the throw went. (now, die: given, for a test.)
export function attempt(sheet, placeId, wayId, now = Date.now(), die = undefined) {
    const place = PLACES[placeId], way = place?.ways.find(w => w.id === wayId), key = `${placeId}.${wayId}`;
    if (!way) return null;
    if (sheet.done[placeId] || (way.once && sheet.marks[way.once])) return { refused: 'done' };
    if (way.shown && !way.shown(sheet)) return { refused: 'hidden' };
    if (sheet.tried[key] && now - sheet.tried[key] < AGAIN) return { refused: 'wait', until: sheet.tried[key] + AGAIN };
    const thrown = way.sure ? null : throwFor(sheet, way.skill, way.need(sheet), die), next = JSON.parse(JSON.stringify(sheet));
    if (thrown) next.xp[way.skill] = (next.xp[way.skill] || 0) + (thrown.won ? 2 : 1);   // one learns by trying, and more by doing
    if (!thrown || thrown.won) {
        delete next.tried[key];
        if (way.gives.done) next.done[way.gives.done] = now;
        for (const m of way.gives.marks || []) next.marks[m] = true;
        for (const t of way.gives.bag || []) if (!next.bag.includes(t)) next.bag.push(t);
    } else next.tried[key] = now;
    return { thrown, sheet: next, way, levelled: !!thrown && levelOf(next.xp[way.skill]) > levelOf(sheet.xp[way.skill]) };
}

// ---------- gathering ----------
// A place that gives something (things.js GROWS): taken from once, and giving again by the next day. A throw of the
// skill it takes: enough, and one comes away with some of what is there — a better thing for a better throw, and
// for a twenty something seldom found besides; not enough, and it is spoilt for today all the same. Some want a
// tool carried.
const doneKey = (spotId, actId) => (actId === 'main' ? `grew.${spotId}` : `grew.${spotId}.${actId}`);
// When an act can be done again at a place (0: now).
export const againAt = (sheet, spotId, actId = 'main', now = Date.now()) => { const at = sheet.done[doneKey(spotId, actId)]; return at && now - at < AGAIN ? at + AGAIN : 0; };
export const grownBack = (sheet, spotId, now = Date.now()) => !againAt(sheet, spotId, 'main', now);
// An act done at a place (the first of its kind's acts, unless another is named):
// → { act, thrown | null, sheet, got, thing, rare, fragment, sign: a sign learnt (relics.js) | null, skill, levelled } or { refused: 'tool' | 'wait' | 'when', … }
// sky: the hour, moon and weather it is done under (sky.js) — some acts are only done, some things only found, then.
const seen = (sheet, kind, act) => { sheet.marks[`seen.${kind}.${act.id}`] = true; return sheet; };
export const tooSoon = (sheet, act, now = Date.now()) => !!act.after && daysHere(sheet, now) < act.after;
export function gather(sheet, spotId, kind, now = Date.now(), die = undefined, actId = 'main', sky = skyOf(now)) {
    const grows = GROWS[kind], act = grows?.acts.find(a => a.id === actId);
    if (!act || !/^[a-z0-9]{1,12}$/.test(String(spotId))) return null;
    if (act.tool && !sheet.bag.includes(act.tool)) return { refused: 'tool', tool: act.tool };
    if (act.when && !sky[act.when]) return { refused: 'when', when: act.when };
    if (act.takes && Object.entries(act.takes).some(([id, n]) => countOf(sheet, id) < n)) return { refused: 'takes', takes: act.takes };
    // what is strange about a place keeps its distance from a newcomer (act.after: days here): until then it is only
    // what anyone would see (act.far) — nothing learnt, nothing used up — or not thought of at all. But having gone
    // and looked is remembered (seen): whoever goes looking is let nearer for it (known.js)
    if (tooSoon(sheet, act, now)) return act.far ? { act, thrown: null, won: true, far: act.far, sheet: seen(JSON.parse(JSON.stringify(sheet)), kind, act), got: 0, thing: grows.thing, rare: null, fragment: null, sign: null, skill: null, levelled: false } : { refused: 'early' };
    const until = againAt(sheet, spotId, actId, now);
    if (until) return { refused: 'wait', until };
    const thrown = act.sure ? null : throwFor(sheet, act.skill, act.need, die), won = !thrown || thrown.won, next = JSON.parse(JSON.stringify(sheet)), over = thrown ? thrown.total - act.need : 0;
    let got = 0, thing = null, rare = null, fragment = null, sign = null;
    if (thrown) next.xp[act.skill] = (next.xp[act.skill] || 0) + (won ? 2 : 1);
    if (!act.often && (!act.sure || act.fx || act.gives || act.tells || act.mark || act.sign)) next.done[doneKey(spotId, actId)] = now;   // (often: a piece one works at, as often as one has the makings)   // (what gives nothing can be done as often as one likes: a stone skipped)
    if (won) {
        if (act.gives === 'yield') { thing = yieldOf(kind, over, thrown.die, sky, act.from ?? null); got = thing ? (over >= 6 ? 3 : 2) : 0; rare = thrown.die === 20 && grows.rare && !act.from ? grows.rare : null; }
        else if (act.gives) { got = act.gives.n; thing = act.gives.thing; }
        for (const [id, n] of Object.entries(act.takes ?? {})) hand(next, id, -n);   // (used up only when it worked)
        if (got) hand(next, thing, got);
        if (rare) hand(next, rare, 1);
        if (act.fx) next.done[`fx.${act.fx}`] = now;
        if (act.mark) next.marks[act.mark] = true;
        if (act.after) seen(next, kind, act);
        if (act.visits) next.marks[`at.${spotId}`] = true;   // (having stood in front of this one: what is written on it is in one's archive)
        if (act.sign === 'row') sign = (rowAt(spotId) ?? []).reduce((got, id) => got ?? learnSign(next, id, 0, now), null);   // one of the signs in its row, not known yet
        else if (act.sign) sign = learnSign(next, act.sign, Math.floor(now / 1000) + (thrown?.die ?? 0), now);   // a sign: that one, or one not known yet
        if (act.tells || rare) { fragment = nextFragment(next, Math.floor(now / 1000) + (thrown?.die ?? 0), now); if (fragment !== null) next.marks[`frag.${fragment}`] = true; }   // a piece of the story: one not had yet
    }
    return { act, thrown, won, sheet: next, got, thing: thing ?? grows.thing, rare, fragment, sign, skill: act.skill ?? null, levelled: !!thrown && levelOf(next.xp[act.skill]) > levelOf(sheet.xp[act.skill]) };
}

// ---------- buying and selling ----------
// What a thing costs one from someone, and what they give one for it: its price, bent by how well one trades, how
// well they like one, and whether one has haggled with them today. (liking: −5…5; haggled: true or false; keen:
// how much more than most they give for it — someone who needs a thing pays for it.)
export function pricesOf(sheet, thingId, liking = 0, haggled = false, keen = 1) {
    const price = THINGS[thingId]?.price;
    if (!price) return null;
    const bend = Math.max(0.6, Math.min(1.25, 1 - 0.04 * levelOf(sheet.xp.trading) - 0.03 * liking - (haggled ? 0.15 : 0)));
    const buy = Math.max(1, Math.round(price * bend));
    if (THINGS[thingId].scrap) return { buy, sell: Math.max(1, Math.round(THINGS[thingId].scrap * Math.min(1, keen))) };   // (a gun: nobody here pays for it as a gun — what it is worth to them is its metal)
    return { buy, sell: Math.max(1, Math.round(Math.min(buy - 1, Math.round(price * 0.5 * (2 - bend))) * keen)) };
}
// A thing bought (way 'buy') or sold ('sell'): → { sheet } as it is afterwards, or { refused: why }.
export function deal(sheet, thingId, way, { liking = 0, haggled = false, keen = 1, now = Date.now() } = {}) {
    const thing = THINGS[thingId], prices = pricesOf(sheet, thingId, liking, haggled, keen);
    if (!thing || !prices) return { refused: 'not for sale' };
    const next = JSON.parse(JSON.stringify(sheet));
    if (way === 'buy') {
        if (!thing.many && countOf(sheet, thingId)) return { refused: 'you have one' };
        if (coinsOf(sheet, now) < prices.buy) return { refused: 'not enough coins' };
        spend(next, prices.buy, now); hand(next, thingId, 1);
    } else {
        if (!countOf(sheet, thingId)) return { refused: 'you have none' };
        spend(next, -prices.sell, now); hand(next, thingId, -1);
    }
    next.xp.trading = (next.xp.trading || 0) + 1;   // every deal teaches a little
    return { sheet: next, paid: way === 'buy' ? prices.buy : -prices.sell, levelled: levelOf(next.xp.trading) > levelOf(sheet.xp.trading) };
}

// ---------- making ----------
// What can be made of what one carries (things.js RECIPES): each asks for things by name or by kind ("any wood" —
// then the least of what one carries of that kind goes). A throw: enough, and it is made; not enough, and one of
// the first thing it takes is wasted (the rest is kept to try again).
// What a recipe would take from this bag: [{ id, n }] — or null, when something is missing.
const fits = (id, need) => !!THINGS[id] && THINGS[id].tags.includes(need.tag) && THINGS[id].tags.includes(need.made ? 'made' : 'raw');
export function takenFor(sheet, recipe) {
    const left = { ...sheet.goods }, taken = [];
    for (const need of recipe.needs) {
        let n = need.n;
        const from = need.id ? [need.id] : Object.keys(left).filter(id => fits(id, need)).sort((a, b) => THINGS[a].price - THINGS[b].price);
        for (const id of from) { const use = Math.min(n, left[id] || 0); if (use) { left[id] -= use; n -= use; taken.push({ id, n: use }); } }
        if (n) return null;
    }
    return taken;
}
export const haveFor = (sheet, need) => (need.id ? countOf(sheet, need.id) : Object.keys(sheet.goods).filter(id => fits(id, need)).reduce((n, id) => n + sheet.goods[id], 0));
export const canMake = (sheet, recipe) => !!takenFor(sheet, recipe) && (THINGS[recipe.makes].many || !countOf(sheet, recipe.makes));
export function make(sheet, recipeId, die = undefined) {
    const recipe = RECIPES.find(r => r.id === recipeId);
    if (!recipe) return null;
    if (!THINGS[recipe.makes].many && countOf(sheet, recipe.makes)) return { refused: 'you have one' };
    const taken = takenFor(sheet, recipe);
    if (!taken) return { refused: 'missing' };
    const thrown = throwFor(sheet, recipe.skill, recipe.need, die), next = JSON.parse(JSON.stringify(sheet));
    next.xp[recipe.skill] = (next.xp[recipe.skill] || 0) + (thrown.won ? 2 : 1);
    if (thrown.won) { for (const t of taken) hand(next, t.id, -t.n); hand(next, recipe.makes, recipe.n ?? 1); } else hand(next, taken[0].id, -1);
    return { thrown, sheet: next, recipe, wasted: thrown.won ? null : taken[0].id, levelled: levelOf(next.xp[recipe.skill]) > levelOf(sheet.xp[recipe.skill]) };
}
