// What a house has in it for whoever goes through it: every chest of drawers, shelf and cupboard (home.js pieces)
// can be searched, and a table or a bed looked at. Rules only — main.js lets one point at them, character.js keeps
// what was found.
//
// What a cupboard holds is settled by which house it is, which piece, and which stretch of days (WAIT): the same for
// everyone, and after a few days there is something there again — nobody says who puts it back. Each person goes
// through each one once in that time (kept on their own sheet: done['in.<house>.<piece>'] = the stretch it was).
// Only houses that are nobody's: another's drawers are left shut, and one's own one knows. And no house is ever
// quite bare: if chance left every cupboard of one empty, one of them holds something all the same.
//
//   plan: a home's (home.js planOf) — its key, and its pieces [{ kind }]
//   NAMES[kind] → what the piece is called; SEARCHED: the kinds that are gone through; LOOKED: the kinds only looked at
//   holdsOf(plan, now) → for each piece: { thing, n, says } (thing 'coins': money; null: nothing) | null (not one to search)
//   lookAt(plan, i) → what one sees
//   fresh(sheet, plan, i, now) → whether one has yet to go through it; leftIn(sheet, plan, now) → how many such
//   search(sheet, plan, i, now) → { sheet, thing, n, says } | { refused: 'done', says } | null
//
// FOR NOW, TO TRY THE FIGHTING (Mikko 29.11.2026: "laitetaan alkuun kaikki aseet mukaan omaan kämppään, ihan
// testimielessä"): any cupboard of one's OWN house hands one every weapon there is, what is worn against a blow, and
// plenty of what they shoot. Not how weapons are come by — that is the locked cabinets of the old houses, to come.
//   lacking(sheet) → what of the kit one has not got: [thing id]; armed(sheet) → { sheet, got: [thing id] }
import { THINGS, hand, spend, countOf, throwFor, AGAIN } from './sheet.js';
import { WEAPONS, ARMOUR } from './combat.js';

export const WAIT = 3 * 86400000;
export const NAMES = { cabinet: 'A steel cabinet', tansu: 'A chest of drawers', shelf: 'Shelves', shoes: 'A shoe cupboard', counter: 'Kitchen cupboards', cooler: 'A cold box', crates: 'Crates', racks: 'Store racks', table: 'A low table', futon: 'A bed', dining: 'A kitchen table' };

// [thing, how often among its fellows, how many (or [fewest, most]), what is said of finding it]
const HOLDS = {
    tansu: [['coins', 3, [3, 8], 'Under the folded things, where everybody keeps them:'], ['token', 2, 1, 'At the back of the top drawer:'], ['gloves', 1, 1, 'In the bottom drawer, a pair that somebody darned twice:'], ['rounds', 1, 3, 'Under the shirts. Somebody slept badly here:'], ['wire', 1, 2, 'A drawer of things too useful to throw away:']],
    shelf: [['oil', 3, 1, 'Behind the books, a bottle:'], ['coins', 2, [2, 5], 'In a jar with a slot cut in its lid:'], ['token', 1, 1, 'Marking a page in a book nobody finished:'], ['glass', 1, 1, 'Leaning at the back, wrapped in a cloth:'], ['quartz', 1, 1, 'On the top shelf, kept for no reason but that it is pretty:']],
    shoes: [['coins', 3, [1, 3], 'In the toe of a boot:'], ['torch', 2, 1, 'On the top shelf, for coming home late:'], ['pebble', 2, 1, 'In a shoe. Somebody meant to take it out:'], ['gloves', 1, 1, 'Pushed into a pair of boots:']],
    counter: [['barley', 3, [2, 4], 'A jar, sealed, and still good:'], ['beans', 3, [2, 4], 'In a tin with a picture of something else on it:'], ['oil', 2, 1, 'Under the sink:'], ['flint', 2, 1, 'In the drawer with the string and the candle ends:'], ['mint', 2, 2, 'Hung up to dry, and dry:'], ['coins', 2, [2, 6], 'In the tea caddy, where the housekeeping was kept:']],
    cooler: [['radish', 3, [2, 4], 'Still cold in there, and these still crisp:'], ['turnip', 3, [2, 3], 'In the bottom of it, cold as stones:'], ['cabbage', 2, 1, 'Wrapped in paper, as fresh as the day:'], ['pumpkin', 1, 1, 'It takes up the whole of the lower shelf:'], ['berries', 2, 3, 'A bowl of them, not one gone soft:']],
    crates: [['scrap', 3, 2, 'Packed in straw:'], ['wire', 3, 2, 'Coiled, tagged in a hand you cannot read:'], ['wood', 2, 3, 'Split and stacked in the crate itself:'], ['shells', 1, 2, 'In an oiled cloth, right at the bottom:'], ['rifle_rounds', 1, 2, 'A paper packet, never opened:'], ['circuit', 1, 1, 'Wrapped as if it mattered:'], ['coins', 2, [4, 10], 'A cash tin, its lock long since forced:']],
    racks: [['rounds', 2, 4, 'A carton on the bottom shelf:'], ['bolts', 2, 4, 'Bundled with twine:'], ['oil', 2, 1, 'A row of bottles, and one still full:'], ['torch', 2, 1, 'Hanging from a nail:'], ['wire', 2, 2, 'On a spool:'], ['shells', 1, 3, 'A box, damp at one corner:'], ['cell', 1, 1, 'On the top shelf, out of reach of somebody shorter:'], ['coins', 2, [3, 9], 'In the till drawer, which was only pushed shut:']],
};
const NOTHING = {
    tansu: ['Folded things, and nothing in them.', 'Three drawers of somebody else’s winters.', 'Mothballs, and the smell of them.'],
    shelf: ['Books swollen with damp, and a jar of buttons.', 'A row of cups, one of each.', 'Dust — and a clean ring where something stood until lately.'],
    shoes: ['Four pairs, lined up by size. None of them yours.', 'Slippers, set out for guests who did not come.'],
    counter: ['Bowls, a kettle, a cloth folded over the tap.', 'Everything washed and put away. The cloth is damp.'],
    cooler: ['Cold, and empty, and humming to itself.', 'A dish of something nobody should eat now.'],
    crates: ['Straw to the bottom.', 'Empty jars, packed with great care.'],
    racks: ['Bare shelves, and labels for what was on them.', 'Somebody has been through these already.'],
};
const SEEN = {
    table: ['Two cups, set out. One of them has been used.', 'A game of something, left three moves from the end.', 'A letter, begun: “I do not know when this will reach you” — and no more.', 'Crumbs, swept into a neat heap and never taken away.', 'A child’s drawing of the hill, with the light on.', 'A list: oil, thread, salt. Salt is crossed out.'],
    dining: ['Places laid for more people than the house has beds.', 'A bowl, a spoon, a chair pushed back as if someone had only just got up.', 'The cloth has been mended in the same place many times.'],
    futon: ['The bed is made, tight as a drum. Nobody has slept in it for a long time, and somebody makes it anyway.', 'A hollow in the pillow, the size of a head.', 'Under the pillow, a pressed flower gone to lace.', 'The quilt is turned down on one side only.'],
};
export const SEARCHED = Object.keys(HOLDS), LOOKED = Object.keys(SEEN);
// What is gone through out in the country (ruins.js): the same rules, other finds — more of what the old town left.
const OUT_HOLDS = {
    strongbox: [['coins', 3, [6, 14], 'Under the ash, shut tight. The fire never got in:'], ['token', 2, 1, 'In a tin inside the box, as if it were worth more than the coins:'], ['rounds', 2, 4, 'Kept with the papers:'], ['quartz', 1, 1, 'Wrapped in a child’s sock:'], ['picks', 1, 1, 'Whoever locked this kept the means of opening others:']],
    locker: [['scrap', 3, 2, 'Bent, but good metal:'], ['oil', 2, 1, 'A can, half full:'], ['gloves', 2, 1, 'Hung on the hook inside the door:'], ['torch', 2, 1, 'On the shelf, where a hand would find it in the dark:'], ['shells', 1, 3, 'A box, pushed to the back:'], ['rifle_rounds', 1, 3, 'In a tobacco tin:'], ['crowbar', 1, 1, 'Standing in the corner of it:']],
    trunk: [['coins', 3, [3, 9], 'A suitcase, never claimed. In its lining:'], ['gloves', 2, 1, 'A bag packed for a short stay:'], ['wire', 2, 2, 'A tool roll, under the cases:'], ['beans', 2, [2, 4], 'Somebody was taking these to a sister in town:'], ['cell', 1, 1, 'In a case with a company seal on it:'], ['token', 1, 1, 'A ticket wallet, with something better than a ticket in it:']],
    glovebox: [['torch', 3, 1, 'Clipped under the dash:'], ['coins', 3, [2, 6], 'The fare tin:'], ['flint', 2, 1, 'With a pipe that is no use to you:'], ['bolts', 1, 3, 'Under the seat. A driver who expected trouble:'], ['oil', 2, 1, 'Behind the seat:']],
    pack: [['barley', 3, [2, 4], 'In a cloth bag, dry:'], ['flint', 3, 1, 'In the side pocket:'], ['rounds', 2, 3, 'Rolled in a shirt:'], ['mint', 2, 2, 'A twist of paper, still green-smelling:'], ['coins', 2, [2, 7], 'Sewn into the strap:'], ['torch', 1, 1, 'Right at the top, where it was wanted last:'], ['picks', 1, 1, 'In a roll of soft leather. An honest traveller, no doubt:']],
    junction: [['wire', 3, [2, 4], 'Pulled out in handfuls:'], ['circuit', 2, 1, 'Still seated, still clean:'], ['cell', 2, 1, 'Warm. It should not be:'], ['bolts', 2, 3, 'The door’s own, and nobody to mind:'], ['core', 1, 1, 'Behind the board, humming to itself:']],
    offering: [['coins', 3, [1, 4], 'Left for luck. You leave one back:'], ['pebble', 2, 1, 'Smooth, chosen, set down with care:'], ['quartz', 1, 1, 'Somebody gave the best thing they had:'], ['mint', 2, 1, 'A sprig, today’s:']],
    bucket: [['coins', 3, [2, 6], 'Wishes, all of them:'], ['pebble', 2, 2, 'At the bottom of the bucket:'], ['glass', 1, 1, 'A bottle, with nothing written in it:'], ['token', 1, 1, 'Somebody wished hard:']],
};
const OUT_NOTHING = {
    strongbox: ['Papers, gone to grey flakes at a touch.', 'Deeds to a farm that is no longer a farm.'],
    locker: ['A coat, and a nest of mice in the coat.', 'Rust, and a calendar stopped in a spring.'],
    trunk: ['Cases, burst, and the weather in them.', 'Somebody has been through this hold before you, and tidily.'],
    glovebox: ['A route card, a pencil, a photograph of a dog.', 'Tickets, a whole unsold roll.'],
    pack: ['A change of clothes, and a book with the last pages cut out.', 'Damp wool, and a letter you do not read.'],
    junction: ['Stripped. Somebody wanted it more.', 'Scorched board and the smell of it.'],
    offering: ['Rainwater, and a leaf.', 'Nothing. It has been taken, or it was answered.'],
    bucket: ['Dry leaves.', 'A frog, who is not for taking.'],
};
export const OUTDOORS = Object.keys(OUT_HOLDS);
Object.assign(HOLDS, OUT_HOLDS); Object.assign(NOTHING, OUT_NOTHING);

// THE LOCKED CABINET (home.js: in about one house in five). It holds one of Orrery's guns, seized with rust (things.js:
// to be mended), and a few of what it fires. It is opened with lockpicks (Lockwork) or forced with a crowbar
// (Strongarm, harder) — once, ever, by each person; a throw that fails can be tried again after a day (AGAIN).
//   cabinetHolds(plan) → { gun, thing: 'rusted_…', ammo, n };  opened(sheet, plan) → whether one has had it open
//   force(sheet, plan, tool: 'picks' | 'crowbar', now, die) → { refused: 'opened' | 'tool' | 'wait', says, until? }
//                                                           | { sheet, thrown, won, skill, says, thing, ammo, n }
const IN_CABINETS = [['pistol', 5], ['revolver', 4], ['shotgun', 3], ['carbine', 3], ['smg', 2], ['rifle', 2]];
export const FORCE = { picks: { skill: 'lockwork', need: 13, does: 'Pick the lock' }, crowbar: { skill: 'strongarm', need: 15, does: 'Force it with the crowbar' } };
export const cabinetKey = (plan) => `gun.${houseId(plan.key)}`;
export const opened = (sheet, plan) => !!sheet.marks[cabinetKey(plan)];
export function cabinetHolds(plan) {
    const seed = mixed(`${plan.key}|cabinet`);
    let pick = chance(seed, 1) * IN_CABINETS.reduce((n, g) => n + g[1], 0), gun = IN_CABINETS[0][0];
    for (const [id, often] of IN_CABINETS) { pick -= often; if (pick < 0) { gun = id; break; } }
    return { gun, thing: `rusted_${gun}`, ammo: WEAPONS[gun].ammo, n: 4 + Math.floor(chance(seed, 2) * 5) };
}
export function force(sheet, plan, tool, now = Date.now(), die = undefined) {
    const how = FORCE[tool], key = cabinetKey(plan);
    if (!how) return null;
    if (sheet.marks[key]) return { refused: 'opened', says: 'It stands open, as you left it, and empty.' };
    if (!countOf(sheet, tool)) return { refused: 'tool', says: 'Locked. It wants lockpicks, or a crowbar and a strong back.' };
    if (sheet.tried[key] && now - sheet.tried[key] < AGAIN) return { refused: 'wait', until: sheet.tried[key] + AGAIN, says: 'You have had your try at it for today. The lock will be no wiser tomorrow, and you may be.' };
    const thrown = throwFor(sheet, how.skill, how.need, die), next = JSON.parse(JSON.stringify(sheet)), holds = cabinetHolds(plan);
    next.xp[how.skill] = (next.xp[how.skill] || 0) + (thrown.won ? 3 : 1);
    if (!thrown.won) {
        next.tried[key] = now;
        return { sheet: next, thrown, won: false, skill: how.skill, says: tool === 'picks' ? 'The pick turns, catches — and slips. Not today: your hands know it before you do.' : 'The door bows, groans, and holds. Whoever built this meant it.' };
    }
    next.marks[key] = true; delete next.tried[key];
    hand(next, holds.thing, 1); hand(next, holds.ammo, holds.n);
    return { sheet: next, thrown, won: true, skill: how.skill, thing: holds.thing, ammo: holds.ammo, n: holds.n,
        says: `${tool === 'picks' ? 'The lock gives, with a sound like a small bone.' : 'The hasp tears out of the door, screws and all.'} Inside, on a rack made for six: ${THINGS[holds.thing].name.replace(/^A /, 'a ')}, and ${holds.n} ${THINGS[holds.ammo].name.toLowerCase()} in a tin. It is seized solid — scrap, oil and a steady hand would have it shooting again (Me → Make something).` };
}

// (the test armoury is for trying everything — Mikko 1.12.2026: "missä on lapio? sen paketin idea on että voi testata": every tool too, a spade and
// a hoe and a rod among them, and a stack of every block and of everything that is put down, to build and camp with)
const TRIED = (t) => ['tool', 'dig', 'till', 'mow', 'place'].some(g => t.tags.includes(g)) || (t.block && !t.half) || t.id === 'torch';
const KIT = [...new Set([...Object.keys(WEAPONS).filter(id => THINGS[id]), ...Object.keys(ARMOUR), ...Object.keys(THINGS).filter(id => THINGS[id].tags.includes('heavy') || TRIED(THINGS[id]))])], SHOT = [...new Set(Object.values(WEAPONS).map(w => w.ammo).filter(Boolean))], PLENTY = 40;
export const lacking = (sheet) => [...KIT.filter(id => !countOf(sheet, id)), ...SHOT.filter(id => countOf(sheet, id) < PLENTY)];
export function armed(sheet) {
    const next = JSON.parse(JSON.stringify(sheet)), got = lacking(sheet);
    for (const id of got) hand(next, id, THINGS[id].many ? PLENTY - countOf(next, id) : 1);
    return { sheet: next, got };
}

const mixed = (text) => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return h >>> 0; };
const chance = (seed, n) => { let h = Math.imul(seed ^ Math.imul(n + 1, 2246822519), 1274126177); h ^= h >>> 15; h = Math.imul(h, 668265263); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
export const houseId = (planKey) => mixed(String(planKey)).toString(36);
export const stretchOf = (now = Date.now()) => Math.floor(now / WAIT);
export const spotKey = (planKey, i) => `in.${houseId(planKey)}.${i}`;

function whatIn(planKey, i, kind, now, sure = false) {
    const table = HOLDS[kind];
    if (!table) return null;
    const seed = mixed(`${planKey}|${i}|${kind}|${stretchOf(now)}`), bare = NOTHING[kind];
    if (!sure && chance(seed, 1) >= 0.6) return { thing: null, n: 0, says: bare[Math.floor(chance(seed, 2) * bare.length)] };
    let pick = chance(seed, 3) * table.reduce((n, t) => n + t[1], 0);
    for (const [thing, often, many, says] of table) {
        pick -= often;
        if (pick < 0) return { thing, n: Array.isArray(many) ? many[0] + Math.floor(chance(seed, 4) * (many[1] - many[0] + 1)) : many, says };
    }
    return { thing: null, n: 0, says: bare[0] };
}
export function holdsOf(plan, now = Date.now()) {
    const out = plan.pieces.map((p, i) => whatIn(plan.key, i, p.kind, now));
    if (out.some(h => h) && !out.some(h => h?.thing)) {   // (chance left it bare: one of them, always the same one that stretch, is not)
        const those = out.map((h, i) => (h ? i : -1)).filter(i => i >= 0), i = those[mixed(`${plan.key}|${stretchOf(now)}`) % those.length];
        out[i] = whatIn(plan.key, i, plan.pieces[i].kind, now, true);
    }
    return out;
}
export function lookAt(plan, i) {
    const kind = plan.pieces[i]?.kind, lines = SEEN[kind];
    return lines ? lines[mixed(`${plan.key}|${i}|${kind}`) % lines.length] : null;
}
export const fresh = (sheet, plan, i, now = Date.now()) => !!HOLDS[plan.pieces[i]?.kind] && sheet.done[spotKey(plan.key, i)] !== stretchOf(now);
export const leftIn = (sheet, plan, now = Date.now()) => plan.pieces.filter((p, i) => fresh(sheet, plan, i, now)).length;
// As one would say what was found, after a colon: "6 coins", "a transit token", "sheet glass", "2 × Copper wire".
export const foundAs = (thing, n) => (thing === 'coins' ? `${n} ${n === 1 ? 'coin' : 'coins'}` : n > 1 ? `${n} × ${THINGS[thing].name}` : THINGS[thing].name.replace(/^./, c => c.toLowerCase()));

export function search(sheet, plan, i, now = Date.now()) {
    const holds = holdsOf(plan, now)[i];
    if (!holds) return null;
    const key = spotKey(plan.key, i), stretch = stretchOf(now);
    if (sheet.done[key] === stretch) return { refused: 'done', says: 'You have been through that. Give it a few days: things find their way back into these houses.' };
    const next = JSON.parse(JSON.stringify(sheet));
    for (const k of Object.keys(next.done)) if (k.startsWith('in.') && next.done[k] !== stretch) delete next.done[k];   // (what was gone through in a stretch now past: forgotten)
    next.done[key] = stretch;
    if (holds.thing === 'coins') spend(next, -holds.n);
    else if (holds.thing) { hand(next, holds.thing, holds.n); next.xp.salvage = (next.xp.salvage || 0) + 1; }
    return { sheet: next, thing: holds.thing, n: holds.n, says: holds.thing ? `${holds.says} ${foundAs(holds.thing, holds.n)}.` : holds.says };
}
