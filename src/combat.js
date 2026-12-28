// A fight, a turn at a time (Mikko 30.11.2026: "vuoropohjainen taistelu fallout 2 tyyliin" — and turns only for those
// in it: everyone else goes on as they were). Rules and numbers only: nothing here knows about the screen.
//
// WHO: those in a fight are fighters — people (fighterOf: from their sheet, what they carry) and what walks out in
// the country at night (FOES: the Hollow — the bodies the Lantern had no use for). Each stands on a cell of the
// ground, a metre square ([x, z]: its lowest corner, as terrain.js names cells).
//
// HOW (each number comes from the sheet: sheet.js ABILITIES and SKILLS):
//   · who goes when: SEQUENCE — twice one's Wits and one's Deftness; the higher first, every round.
//   · on one's turn: ACTION POINTS — four and one's Deftness. A step to a cell beside one's own (eight ways) costs
//     one; a blow or a shot costs its weapon's own; aimed at the head, the arms or the legs, one more; loading, two.
//     What is not spent is kept as guard until one's next turn: harder to hit, so much a point.
//   · a blow or a shot: its CHANCE in a hundred — from the skill (Melee: Might; Marksmanship: Deftness — sheet.js),
//     less for a hard part, for how far off a shot is, for the target's guard; never above 95 nor under 5. Said
//     before one commits to it.
//   · what it does: the weapon's damage, a blow's with one's Might, so much more on the head; now and then a
//     CRITICAL (Wits, the weapon, the part) — twice as much, and the part is hurt: a hurt arm aims worse, hurt legs
//     walk at half. What one wears takes off so much (THRESHOLD) and then so much of the rest (RESIST).
//   · After Jagged Alliance 2 and UFO (Mikko 26.12.2026): one may take AIM — a point more, ten in a hundred more, up to
//     three; what stands beside the one shot at, on the side it is shot at from, is COVER; a good hit on the legs or
//     the arms always hurts them (hurt arms drop what they were raised for); and one may end one's turn KEEPING WATCH,
//     gun in hand: a shot at whichever of them comes near, for as many as the points would have paid for (WATCH).
//   · the fight is over when one side is down. One who is down is not dead: what that means comes later.
//
// Nothing here throws a die of its own: every chance is decided by a function given to it (rand: → 0…1), so that one
// who holds the fight (the first of the people in it) can throw for everyone and tell them what came of it.
//
//   PARTS, WEAPONS, ARMOUR, FOES
//   fighterOf(sheet, { id, name, at }) → a fighter (from what one is and carries)
//   foeOf(kind, { id, at })            → one of what walks out there
//   startFight(fighters)               → a fight: { round, order: [ids], turn, fighters: { id: fighter }, log }
//   whoseTurn(fight)                   → the fighter whose turn it is
//   chanceOf(fight, by, at, part, { blocked, aimed: 0…AIM.most }) → { chance, ap, why } or { refused: why }
//   reachOf(fight, id, { blocked })    → the cells one can step to with the points one has: Map `${x},${z}` → { cost, from }
//   act(fight, action, { blocked, rand }) → { fight, events } or { refused }
//        action: { kind: 'move', to: [x, z] } | { kind: 'attack', target, part, aimed } | { kind: 'watch' } | { kind: 'wield', weapon } | { kind: 'reload' } | { kind: 'end' } | { kind: 'flee' }
//        (several of us in it — each their own turn, the holder of the fight throwing for all: fight.js; flee: one of them out of it)
//   armsOf(sheet) → the weapons one could take in hand in a fight; shotsLeft(fighter) → what is left of each thing they shoot
//   foeTurn(fight, { blocked }) → the actions the Hollow whose turn it is takes (it comes for the nearest, and strikes)
//   outcomeOf(fight) → 'won' | 'lost' | null
//   blocked(x, z, from): whether the cell [x, z] cannot be stood on (coming from the cell `from`) — a wall, water, a
//   step too high: the page says (main.js), from what it knows of the ground.
import { followAim, prepareTeam, REACTIONS, canDodge, evade, retaliate, intercept, withinArc, specialOf, applySkill, screened, roleTurn, resolvePlan } from './tactics.js';
import { BARREL, inTheWay, kick, topple, strike, shootBarrel, crossed, burnNow, roundOn, planOf } from './stage.js';
import { detonate, heavy, heavyRound, lineOf } from './heavyfight.js';
import { gunmanTurn } from './gunmen.js';
import { board, bombsDue, claw, crushes, dig, dropped, extraStep, hitCover, lob, moreToCome, punt, shelterOf, solidAt, trample, waves, wayIn, windowAt, withWorks } from './works.js';
import { stir } from './lookout.js';
import { ALL } from './invent/inventions.js';
import { gadget, inFog, MIST, preyOf, thins } from './invent/gadgets.js';
import { countOf, bonusOf, chanceOf as chanceIn } from './sheet.js';

export const PARTS = {
    torso: { name: 'Torso', aim: 0, crit: 0, times: 1 },
    head: { name: 'Head', aim: -30, crit: 25, times: 1.5 },
    arms: { name: 'Arms', aim: -20, crit: 8, times: 0.8, hurts: 'arms' },
    legs: { name: 'Legs', aim: -15, crit: 8, times: 0.8, hurts: 'legs' },
};
// The weapons — each a thing one can make or buy, or find (things.js), or one's fists. reach: a blow's, metres; range: a
// shot's. The guns are not of the past (Mikko 30.11.2026: "tämä ei ole mennyttä aikaa"): Orrery had all of them —
// burst: so many rounds a pull, each its own chance (less by ten); spread: closer, more of it lands.
export const WEAPONS = {
    fists: { name: 'Fists', kind: 'melee', ap: 3, dmg: [1, 3], reach: 1.5, crit: 0 },
    club: { kind: 'melee', ap: 3, dmg: [2, 6], reach: 1.5, crit: 3 },
    spear: { kind: 'melee', ap: 4, dmg: [3, 8], reach: 2.5, crit: 5 },
    axe: { kind: 'melee', ap: 4, dmg: [4, 9], reach: 1.5, crit: 6 },
    pickaxe: { kind: 'melee', ap: 5, dmg: [5, 11], reach: 1.6, crit: 8 },
    sling: { kind: 'shot', ap: 4, dmg: [2, 5], range: 14, ammo: 'pebble', crit: 3 },
    crossbow: { kind: 'shot', ap: 5, dmg: [6, 12], range: 28, ammo: 'bolts', crit: 8 },
    arclance: { kind: 'shot', ap: 5, dmg: [8, 16], range: 22, ammo: 'cell', crit: 12 },
    crowbar: { kind: 'melee', ap: 3, dmg: [3, 7], reach: 1.5, crit: 5 },
    machete: { kind: 'melee', ap: 3, dmg: [4, 9], reach: 1.6, crit: 9 },
    pistol: { kind: 'shot', ap: 4, dmg: [5, 10], range: 22, ammo: 'rounds', crit: 6 },
    revolver: { kind: 'shot', ap: 4, dmg: [7, 13], range: 20, ammo: 'rounds', crit: 9 },
    smg: { kind: 'shot', ap: 5, dmg: [4, 8], range: 18, ammo: 'rounds', crit: 4, burst: 3 },
    shotgun: { kind: 'shot', ap: 5, dmg: [8, 18], range: 12, ammo: 'shells', crit: 6, spread: true },
    carbine: { kind: 'shot', ap: 5, dmg: [8, 15], range: 45, ammo: 'rifle_rounds', crit: 8 },
    rifle: { kind: 'shot', ap: 6, dmg: [12, 22], range: 70, ammo: 'rifle_rounds', crit: 14 },
};
export const ARMOUR = { padded: { dt: 1, dr: 0.15 }, furcoat: { dt: 1, dr: 0.1 }, plate: { dt: 3, dr: 0.25 } };
// What walks out in the country. skill: what it brings to a blow, as a person's skill total would be.
export const FOES = {
    great: { name: 'A great Hollow', hp: 48, ap: 6, seq: 2, skill: 5, weapon: { name: 'Fists like sledges', kind: 'melee', ap: 4, dmg: [5, 11], reach: 1.9, crit: 4 }, dt: 2, dr: 0.1, head: 2 },   // (City's big one: hollows.js GREAT)
    hollow: { name: 'A Hollow', hp: 14, ap: 6, seq: 3, skill: 3, weapon: { name: 'Hands', kind: 'melee', ap: 3, dmg: [1, 5], reach: 1.4, crit: 2 }, dt: 0, dr: 0, head: 4 },   // head: what a blow to its head does, times — the rest of it hardly minds
    // Orrery's machines down in the Deep (deep.js — they wake when a floor's power comes back): a drone that comes close
    // and welds; a sentry gun on a wall that does not move and shoots what it can see (fixed). aim: their Marksmanship.
    drone: { name: 'A maintenance drone', hp: 10, ap: 7, seq: 7, skill: 0, aim: 3, weapon: { name: 'Spot welder', kind: 'shot', ap: 3, dmg: [2, 4], range: 4, crit: 3 }, dt: 1, dr: 0.1 },
    turret: { name: 'A sentry gun', hp: 16, ap: 5, seq: 5, skill: 0, aim: 4, fixed: true, weapon: { name: 'Sentry gun', kind: 'shot', ap: 5, dmg: [3, 6], range: 11, crit: 4 }, dt: 3, dr: 0.2 },
    // The Surveyor (strider.js): four legs as tall as a house. It strikes only where it has shown that it will — its light along a line, or a foot. sees: how far its light goes
    strider: { name: 'The Surveyor', hp: 100, ap: 6, seq: 1, skill: 5, weapon: { name: 'Its light', kind: 'melee', ap: 3, dmg: [9, 14], reach: 0, crit: 0 }, dt: 3, dr: 0.15, sees: 24 },
    // PEOPLE, with guns (gunmen.js): the Leavers, who got away from the company and live by what they take. gun: what is in their hands (held.js)
    leaver: { name: 'A Leaver', people: true, hp: 12, ap: 8, seq: 5, skill: 2, aim: 3, weapon: { name: 'Pistol', gun: 'pistol', kind: 'shot', ap: 4, dmg: [2, 5], range: 18, crit: 5 }, dt: 0, dr: 0, nerve: 0.34 },
    lobber: { name: 'A Leaver with a satchel', people: true, hp: 12, ap: 8, seq: 4, skill: 2, aim: 2, weapon: { name: 'Revolver', gun: 'revolver', kind: 'shot', ap: 5, dmg: [3, 6], range: 16, crit: 6 }, dt: 0, dr: 0, nerve: 0.34, grenades: 2 },
    rifleman: { name: 'A Leaver with a rifle', people: true, hp: 11, ap: 7, seq: 3, skill: 1, aim: 5, weapon: { name: 'Rifle', gun: 'rifle', kind: 'shot', ap: 6, dmg: [5, 9], range: 40, crit: 9 }, dt: 0, dr: 0, nerve: 0.5 },
    breacher: { name: 'A Leaver with a shotgun', people: true, hp: 18, ap: 9, seq: 4, skill: 4, aim: 4, weapon: { name: 'Shotgun', gun: 'shotgun', kind: 'shot', ap: 5, dmg: [4, 9], range: 10, crit: 5, spread: true }, dt: 1, dr: 0.1, nerve: 0.15 },
};
const SKILL_OF = { melee: 'melee', shot: 'aim' };
const BASE = { melee: 40, shot: 32 }, PER = 7, MOST = 95, LEAST = 5, GUARD = 4;
export const WIELD = 2;   // the points it costs to take another weapon in hand
export const BANDAGE = { ap: 3, heals: 8 };   // …and to tie on a bandage, and what it gives back
export const AIM = { most: 3, each: 10 }, COVER = 20, WATCH = { most: 2, less: 10 }, LAMED = 0.25;   // (LAMED: a hit on a limb that takes so much of all it has hurts the limb)
const keyOf = (c) => `${c[0]},${c[1]}`;
const centre = (c) => [c[0] + 0.5, c[1] + 0.5];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const copy = (fight) => JSON.parse(JSON.stringify(fight));

// The weapon one fights with: the best of what one carries (and has what it shoots, if it shoots) — or one's fists.
// HUNTING (animals.js; character.js hunt). An animal is not fought: it is one shot, or one blow, and it is down or gone.
//   farOf(weaponId) → how far off it can be for that weapon, metres
//   huntingWith(sheet, far, ready) → the weapon it is tried with: the one made ready, if any; else the hardest-hitting
//       of those carried (and loaded) that reaches so far — if none does, the one that reaches furthest; 'fists': none
//   markOf({ need, far, weapon, aware, hunting }) → what the throw must make: the kind's own need, more the further
//       off it is in that weapon's range (a blow: not), more if it has seen one — much more if it is running — less if
//       it has not, and less by one's level as a hunter; never under 5
export const farOf = (id) => (WEAPONS[id].kind === 'melee' ? WEAPONS[id].reach + 0.8 : WEAPONS[id].range);
export function huntingWith(sheet, far, ready = null) {
    if (ready && WEAPONS[ready] && countOf(sheet, ready)) return ready;
    const carried = Object.keys(WEAPONS).filter(id => id !== 'fists' && countOf(sheet, id) && (!WEAPONS[id].ammo || countOf(sheet, WEAPONS[id].ammo)));
    const hits = (id) => WEAPONS[id].dmg[0] + WEAPONS[id].dmg[1];
    return carried.filter(id => farOf(id) >= far).sort((a, b) => hits(b) - hits(a))[0] ?? carried.sort((a, b) => farOf(b) - farOf(a))[0] ?? 'fists';
}
export function markOf({ need, aware = 'idle', hunting = 0 }) {   // (how far off it is: rangeOf, a share of the chance — not here)
    const seen = aware === 'flee' || aware === 'fly' ? 4 : aware === 'alert' || aware === 'stare' ? 1 : -2;
    return Math.max(5, need + seen - hunting);
}
// How much of the chance is left at so far off (Mikko 30.11.2026: "ammuin pistoolilla varmaan 50 m päästä ja onnistui
// heti — niin kaukaa pitäisi olla joku 5 %"): all of it within two fifths of the weapon's range, half of it at its
// range, and nothing past half as far again — then only the least chance there is. A blow: all of it, within reach.
export const rangeOf = (weapon, far) => { const w = WEAPONS[weapon]; if (w.kind === 'melee') return 1; return Math.max(0, Math.min(1, 1 - (far - 0.4 * w.range) / (1.1 * w.range))); };
// The chance of a hunt, out of a hundred (5…95): the kind and how wary it is, one's skill, how far off — and a shot
// seen to go in (shot: 'body' | 'head', through one's own eyes) a little more, as far as the range lets it.
export const huntChanceOf = ({ bonus, need, far, weapon, aware, hunting, shot = null }) => {
    const base = chanceIn(bonus, markOf({ need, aware, hunting })), r = rangeOf(weapon, far);
    return Math.max(5, Math.min(95, Math.round((base + (shot === 'head' ? 20 : shot ? 10 : 0)) * r / 5) * 5));
};
export function weaponOf(sheet) {
    const usable = Object.keys(WEAPONS).filter(id => id !== 'fists' && countOf(sheet, id) && (!WEAPONS[id].ammo || countOf(sheet, WEAPONS[id].ammo)));
    return usable.sort((a, b) => (WEAPONS[b].dmg[0] + WEAPONS[b].dmg[1]) - (WEAPONS[a].dmg[0] + WEAPONS[a].dmg[1]))[0] ?? 'fists';
}
// What one could take in hand: one's fists, and every weapon one carries (one with nothing to shoot too: it says so when tried).
export const armsOf = (sheet) => Object.keys(WEAPONS).filter(id => id === 'fists' || countOf(sheet, id));
export const shotsLeft = (f) => ({ ...(f.bandages === undefined ? {} : { bandage: f.bandages }), ...f.shots, ...(WEAPONS[f.weapon]?.ammo ? { [WEAPONS[f.weapon].ammo]: f.ammo } : {}) });
// Of a sheet, only what a fight asks of it: what one sends the others, for them to have one beside them (keeper.js).
export function fitOf(sheet) {
    const fights = new Set([...Object.keys(WEAPONS), ...Object.keys(ARMOUR), ...Object.values(WEAPONS).map(w => w.ammo).filter(Boolean), 'bandage']), of = (o, yes) => Object.fromEntries(Object.entries(o).filter(([k]) => yes(k)));
    return { abilities: sheet.abilities, xp: of(sheet.xp, k => k === 'melee' || k === 'aim'), bag: sheet.bag, goods: of(sheet.goods, k => fights.has(k)), done: of(sheet.done, k => k.startsWith('fx.')) };
}
export function fighterOf(sheet, { id, name, at, weapon = weaponOf(sheet) }) {
    const shots = {};
    for (const w of Object.values(WEAPONS)) if (w.ammo) shots[w.ammo] = countOf(sheet, w.ammo);
    const a = sheet.abilities, armour = Object.keys(ARMOUR).filter(k => countOf(sheet, k)).sort((p, q) => ARMOUR[q].dt - ARMOUR[p].dt)[0] ?? null, w = WEAPONS[weapon];
    return {
        id, name, side: 'us', at, hp: 15 + a.grit * 5, most: 15 + a.grit * 5, ap: 0, apMost: 4 + a.deft, seq: a.wits * 2 + a.deft,
        might: a.might, wits: a.wits, skill: { melee: bonusOf(sheet, 'melee').total, aim: bonusOf(sheet, 'aim').total },
        weapon, ammo: w.ammo ? countOf(sheet, w.ammo) : null, arms: armsOf(sheet), shots, bandages: countOf(sheet, 'bandage'), armour: armour ? { ...ARMOUR[armour], of: armour } : { dt: 0, dr: 0, of: null }, guard: 0, hurt: {}, down: false,
        ...(ALL.some(k => sheet.bag.includes(k)) ? { kit: ALL.filter(k => sheet.bag.includes(k)) } : {}),   // (what one has invented: invent/)
    };
}
export function foeOf(kind, { id, at }) {
    const f = FOES[kind];
    return { ...(f.people ? { people: true, nerve: f.nerve, grenades: f.grenades ?? 0 } : {}), id, name: f.name, kind, side: 'them', at, hp: f.hp, most: f.hp, ap: 0, apMost: f.ap, seq: f.seq, might: 2, wits: 1, skill: { melee: f.skill, aim: f.aim ?? 0 }, fixed: !!f.fixed, weapon: null, own: f.weapon, ammo: null, armour: { dt: f.dt, dr: f.dr, of: null }, head: f.head, guard: 0, hurt: {}, down: false };
}
// Loan gear is returned at the bell. Only personal supplies belong in the permanent inventory update.
export const spentFromBag = f => f.loan ? {} : shotsLeft(f);
const weaponIn = (f) => f.own ?? WEAPONS[f.weapon];

// first: the id of one who goes first whatever their sequence — who began it with a shot from cover (opened, below).
// stage: what stands about that can be fought with (stage.js stageOf) — or none, and the fight is blows and shots only.
export function startFight(fighters, { first = null, stage = null, tactics = null } = {}) {
    const order = [...fighters].sort((a, b) => (b.id === first) - (a.id === first) || b.seq - a.seq || (a.side === b.side ? 0 : a.side === 'us' ? -1 : 1) || String(a.id).localeCompare(String(b.id))).map(f => f.id);   // (the higher sequence first; level, people before what they fight)
    const fight = { round: 1, order, turn: 0, fighters: Object.fromEntries(fighters.map(f => [f.id, { ...f }])), log: [], ...(stage ? { stage } : {}) };
    if (tactics) {
        fight.tactics = true;
        prepareTeam(Object.values(fight.fighters), tactics);
    }
    for (const w of stage?.waves ?? []) {   // (those who come later are not in it yet)
        w.fighters = w.ids.map(id => fight.fighters[id]).filter(Boolean); delete w.ids;
        for (const f of w.fighters) { delete fight.fighters[f.id]; fight.order = fight.order.filter(id => id !== f.id); }
    }
    begin(fight);
    return fight;
}
// A turn begins: its fighter's points back, its guard gone.
function begin(fight) {
    const f = fight.fighters[fight.order[fight.turn]];
    f.ap = f.apMost + (f.rallied ? 2 : 0); f.guard = 0; delete f.watch; delete f.sprung; delete f.swung;
    if (fight.tactics) {
        delete f.reaction; delete f.evadeTo; delete f.arc; delete f.stopped;
        delete f.rallied; delete f.usedSkill;
        f.freeStep = f.side === 'us' && !f.hurt.legs;
    }
}
export const whoseTurn = (fight) => fight.fighters[fight.order[fight.turn]];
export function outcomeOf(fight) {
    const up = (side) => Object.values(fight.fighters).some(f => f.side === side && !f.down && !f.decoy);   // (a scarecrow fights for nobody)
    return !up('us') ? 'lost' : !up('them') && !moreToCome(fight) ? 'won' : null;
}

// Where one can go with what one has: a search out over the cells, a step to any of the eight round each, a point a
// step (two with hurt legs) — not onto a cell that cannot be stood on, nor one another stands on.
export const CLIMB = 2;   // what it costs to go through a window, over the step
export function reachOf(fight, id, { blocked: open = () => false } = {}) {
    const f = fight.fighters[id], blocked = withWorks(fight, open, f), worked = !!fight.stage?.works, step = f.hurt.legs ? 2 : 1, taken = new Set([...Object.values(fight.fighters).filter(o => o.id !== id && !o.down).map(o => keyOf(o.at)), ...inTheWay(fight)]);
    const seen = new Map([[keyOf(f.at), { cost: 0, from: null, at: f.at }]]), rows = [[f.at]];   // rows[n]: the squares n points away (not every step costs the same where things are dug)
    for (let far = 0; far < rows.length; far++) for (const c of rows[far] ?? []) {   // (it grows as it is gone through)
        const here = seen.get(keyOf(c));
        if (here.cost !== far) continue;   // (a cheaper way there was found since)
        for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
            if (!dx && !dz) continue;
            let n = [c[0] + dx, c[1] + dz], more = worked ? extraStep(fight, c, n, f) : 0;
            if (worked && !(dx && dz) && !crushes(f) && windowAt(fight, n)) { n = [n[0] + dx, n[1] + dz]; more = CLIMB; }   // (through the window: in, or out)
            const k = keyOf(n), cost = here.cost + (here.from === null && f.freeStep ? 0 : step) + more;
            if (f.pinned || f.stopped || cost > f.ap || (seen.has(k) && cost >= seen.get(k).cost) || taken.has(k) || blocked(n[0], n[1], c)) continue;
            if (dx && dz && (blocked(c[0] + dx, c[1], c) || blocked(c[0], c[1] + dz, c))) continue;   // (not round a corner through a wall)
            seen.set(k, { cost, from: keyOf(c), at: n });
            (rows[cost] ??= []).push(n);
        }
    }
    return seen;
}
// Whether a shot from one cell to another gets there: nothing that cannot be stood on between them.
export function clear(from, to, blocked) {
    const a = centre(from), b = centre(to), n = Math.ceil(far(a, b) * 2);
    for (let i = 1; i < n; i++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * i / n), z = Math.floor(a[1] + (b[1] - a[1]) * i / n);
        if ((x !== from[0] || z !== from[1]) && (x !== to[0] || z !== to[1]) && blocked(x, z, null)) return false;
    }
    return true;
}
// Whether the one there has something beside it to be behind, seen from here: a wall's corner, a barrel, a tree. (Not
// one as tall as a house, nor from two steps off.)
export function coverOf(fight, from, f, blocked = () => false) {
    if (f.kind === 'great' || f.kind === 'strider' || far(from, f.at) < 2.5) return false;
    const a = Math.round(Math.atan2(from[1] - f.at[1], from[0] - f.at[0]) / (Math.PI / 4)) * Math.PI / 4, dx = Math.round(Math.cos(a)), dz = Math.round(Math.sin(a)), things = inTheWay(fight);
    return [[dx, dz], ...(dx && dz ? [[dx, 0], [0, dz]] : [])].some(([x, z]) => { const c = [f.at[0] + x, f.at[1] + z]; return things.has(keyOf(c)) || blocked(c[0], c[1], null); });
}
export function chanceOf(fight, byId, atId, part = 'torso', { blocked: open = () => false, aimed = 0 } = {}) {
    const blocked = withWorks(fight, open), by = fight.fighters[byId], at = fight.fighters[atId], w = weaponIn(by), p = PARTS[part];
    if (!by || !at || at.down || !p) return { refused: 'nobody' };
    aimed = Math.max(0, Math.min(AIM.most, Math.floor(aimed) || 0));
    const d = far(centre(by.at), centre(at.at)), ap = w.ap + (part === 'torso' ? 0 : 1) + aimed;
    if (w.kind === 'melee' && d > w.reach + 0.05) return { refused: 'too far' };
    if (w.kind === 'shot' && d > w.range) return { refused: 'out of range' };
    if (w.kind === 'shot' && !by.own && !(by.ammo > 0)) return { refused: 'nothing to shoot' };
    if (w.kind === 'shot' && !clear(by.at, at.at, blocked)) return { refused: 'no clear shot' };
    const skill = by.skill[SKILL_OF[w.kind]] ?? 0;
    let chance = BASE[w.kind] + skill * PER + p.aim - at.guard * GUARD - (by.hurt.arms ? 20 : 0) + aimed * AIM.each;
    const cover = w.kind === 'shot' && coverOf(fight, by.at, at, blocked);
    const shield = fight.tactics && w.kind === 'shot' && screened(fight, by.at, at);
    const shelter = w.kind === 'shot' ? shelterOf(fight, by.at, at) : 0;
    if (cover || shield || shelter) chance -= Math.max(cover || shield ? COVER : 0, shelter);
    if (w.kind === 'shot' && (inFog(fight, by.at) || inFog(fight, at.at))) chance -= MIST;
    if (w.burst) chance -= 10;   // the displayed chance is per round, including its spread
    if (w.kind === 'shot') chance -= Math.max(0, d - w.range / 2) * 2;   // (the further past half its range, the harder)
    return { chance: Math.round(Math.max(LEAST, Math.min(MOST, chance))), ap, why: { skill, part: p.aim, guard: -at.guard * GUARD, cover: cover || shelter > 0, shelter, shield, far: Math.round(d * 10) / 10 } };
}

// What a blow that lands does: { dmg, crit } — by `by` (its wits and might) with weapon w at `at` (its armour, and the
// Hollow's head), on that part, from d metres. (act's, for a hit in a fight; shot.js's, for the shot that begins one.)
export function blowOf(by, at, w, part = 'torso', d = 1, rand = Math.random) {
    const p = PARTS[part] ?? PARTS.torso;
    const crit = rand() * 100 < by.wits * 2 + (w.crit ?? 0) + p.crit;
    const roll = w.dmg[0] + Math.floor(rand() * (w.dmg[1] - w.dmg[0] + 1));
    return damageOf(by, at, w, part, d, roll, crit);
}
function damageOf(by, at, w, part, d, roll, crit) {
    const p = PARTS[part] ?? PARTS.torso;
    let dmg = roll + (w.kind === 'melee' ? Math.max(0, by.might - 2) : 0);
    dmg *= p.times * (part === 'head' && at.head ? at.head / p.times : 1);   // (the Hollow: only the head matters much)
    if (w.spread) dmg *= Math.max(0.4, 1.15 - 0.6 * d / w.range);   // (a spread of shot: closer, more of it)
    if (crit) dmg *= 2;
    const left = Math.max(0, Math.round((dmg - at.armour.dt) * (1 - at.armour.dr)));
    return { dmg: left, crit, soak: Math.max(0, Math.round(dmg) - left) };   // (soak: what the armour took of it)
}
// A fight begun with a shot one made before it was one (shot.js): its hit, if it hit, already taken.
//   shot: { by, at, part, dmg, crit } — or { by, at: null }: a miss, that told them
export function opened(fight, shot) {
    const next = copy(fight), at = shot.at ? next.fighters[shot.at] : null, p = PARTS[shot.part] ? shot.part : 'torso';
    if (at && !at.down) {
        at.hp = Math.max(0, at.hp - Math.max(0, Math.round(shot.dmg)));
        if (shot.crit && PARTS[p].hurts) at.hurt[PARTS[p].hurts] = true;
        if (at.hp === 0) at.down = true;
        next.log.push({ kind: 'hit', who: shot.by, at: at.id, part: p, dmg: Math.round(shot.dmg), crit: !!shot.crit, down: at.down, opening: true });
    } else next.log.push({ kind: shot.killed ? 'felled' : 'missed', who: shot.by, at: shot.at ?? null, part: p, opening: true });   // (felled: the one it hit is down already, and not in it)
    return next;
}

// A barrel shot at: as at the body of one of them, and a good deal easier (it is large, and stands still).
export function barrelChance(fight, byId, barrelId, { blocked: open = () => false } = {}) {
    const blocked = withWorks(fight, open), by = fight.fighters[byId], b = fight.stage?.barrels.find(o => o.id === barrelId), w = weaponIn(by);
    if (!b) return { refused: 'nobody' };
    if (w.kind !== 'shot') return { refused: 'not by hand' };
    const d = far(centre(by.at), centre(b.at));
    if (d > w.range) return { refused: 'out of range' };
    if (!by.own && !(by.ammo > 0)) return { refused: 'nothing to shoot' };
    if (!clear(by.at, b.at, blocked)) return { refused: 'no clear shot' };
    return { chance: Math.round(Math.max(LEAST, Math.min(MOST, BASE.shot + by.skill.aim * PER + BARREL.easier - (by.hurt.arms ? 20 : 0) - Math.max(0, d - w.range / 2) * 2))), ap: w.ap };
}
// One pull of the trigger, or one blow: thrown for, and what it does.
function pull(me, at, part, chance, rand, say, more = {}) {
    const w = weaponIn(me), p = PARTS[part], pulls = w.burst ? Math.min(w.burst, me.ammo) : 1;
    for (let k = 0; k < pulls && !at.down; k++) {
        if (w.kind === 'shot' && !me.own) me.ammo -= 1;
        const roll = Math.floor(rand() * 100), hit = roll < chance;
        if (!hit) { say({ kind: 'missed', who: me.id, at: at.id, part, chance, ...more }); continue; }
        const result = blowOf(me, at, w, part, far(centre(me.at), centre(at.at)), rand);
        const { crit, soak } = result, dmg = at.reaction === 'brace' ? Math.ceil(result.dmg / 2) : result.dmg;
        at.hp = Math.max(0, at.hp - dmg);
        let lamed = null;
        if (p.hurts && (crit || dmg >= at.most * LAMED)) { if (!at.hurt[p.hurts] && at.hp > 0) lamed = p.hurts; at.hurt[p.hurts] = true; if (p.hurts === 'arms' && at.kind !== 'great' && at.kind !== 'strider') at.plan = null; }
        if (at.hp === 0) { at.down = true; }
        say({ kind: 'hit', who: me.id, at: at.id, part, dmg, crit, soak, down: at.down, chance, ...(lamed ? { lamed } : {}), ...more });
    }
}
// Whoever goes, goes past those who keep watch on the other side: a shot as it comes near — within half the gun's
// range (four squares at the least), nothing in the way. → whether it is still up.
function watched(fight, f, blocked, rand, say) {
    for (const w of Object.values(fight.fighters)) {
        if (f.down) break;
        if (w.down || w.unaware || w.side === f.side || !(w.watch > 0) || weaponIn(w).kind !== 'shot') continue;
        if (far(w.at, f.at) > Math.max(4, weaponIn(w).range / 2) || (w.arc && !withinArc(w.at, w.arc, f.at))) continue;
        const c = chanceOf(fight, w.id, f.id, 'torso', { blocked });
        if (c.refused) continue;
        w.watch--; pull(w, f, 'torso', Math.max(LEAST, c.chance - (w.arc ? 0 : WATCH.less)), rand, say, { watching: true });
    }
    return !f.down;
}
// RUNNING FROM BESIDE ONE OF THEM turns one's back on it: a swing at one as one goes, once a round for each. One careful
// step does not — but then it comes after one (foeTurn). path: the squares one goes by → who would swing
const PARTING = 10, HURRIED = 22, CHASERS = 1;   // (…and what comes after one swings in haste)
export function partingsOf(fight, id, path) {
    const f = fight.fighters[id];
    if (!fight.tactics || f?.side !== 'us' || path.length < 2) return [];
    return Object.values(fight.fighters).filter(o => {
        const w = o.own; if (o.side === f.side || o.down || o.stun || o.pinned || o.swung || o.people || o.kind === 'strider' || w?.kind !== 'melee') return false;
        const near = (c) => far(centre(o.at), centre(c)) <= w.reach + 0.05;
        return [f.at, ...path].some((c, i, all) => near(c) && all[i + 1] && !near(all[i + 1]));
    }).slice(0, 2).map(o => o.id);
}
// Normal damage on a hit, after distance, body part and armour. Critical hits can exceed this.
export function damageRange(by, target, part, distance) {
    const w = weaponIn(by);
    return w.dmg.map(roll => damageOf(by, target, w, part, distance, roll, false).dmg);
}
export function skillPreview(fight, id, target, open = () => false) {
    const blocked = withWorks(fight, open), me = fight.fighters[id], w = weaponIn(me);
    const plan = specialOf(fight, me, target, w, { clear, blocked });
    if (!plan.refused && (me.weapon === 'pistol' || me.weapon === 'revolver')) {
        const c = chanceOf(fight, id, target, 'torso', { blocked });
        if (c.refused) return c;
        plan.chance = Math.max(LEAST, c.chance - 15);
    }
    return plan;
}
// Project the same push, including pits and collisions, on a private copy.
export function kickPreview(fight, id, target, blocked, pit) {
    const next = copy(fight), events = [];
    kick(next, next.fighters[id], { target }, { blocked: withWorks(next, blocked), pit, rand: () => 0 }, e => events.push(e));
    return events.find(e => e.kind === 'thrown');
}
// dry(x, z), pit(x, z): what would burn, and a hole to go down (stage.js) — only a fight with a stage asks.
export function act(fight, action, { blocked: open = () => false, rand = Math.random, dry = null, pit = null } = {}) {
    if (outcomeOf(fight)) return { refused: 'over' };
    const next = copy(fight), me = whoseTurn(next), events = [], blocked = withWorks(next, open), works = !!next.stage?.works;
    const say = (e) => { events.push(e); next.log.push(e); if (next.log.length > 60) next.log.shift(); };
    const world = { blocked, rand, dry, pit, clear: (a, b) => clear(a, b, blocked) };
    world.evade = (f, report) => evade(next, f, world, report);
    world.counter = (f, attacker, report) => retaliate(next, f, attacker, report);
    world.reactions = (moving, report) => {
        if (watched(next, moving, blocked, rand, report) && next.tactics) intercept(next, moving, report);
    };
    if (me.side === 'us' && ['ready', 'strike', 'resolve', 'repair', 'lob', 'claw', 'rest'].includes(action.kind)) return { refused: 'no such thing' };
    if (me.stopped && action.kind !== 'end') return { refused: 'stopped' };
    if (next.tactics && action.kind === 'special') {
        if (action.weapon !== me.weapon) return { refused: 'not carried' };
        const spec = skillPreview(next, me.id, action.target, blocked);
        if (spec.refused) return spec;
        if (spec.ap > me.ap) return { refused: 'not enough points' };
        if (spec.action.kind === 'react') return act(fight, spec.action, { blocked: open, rand, dry, pit });
        if (spec.chance) {
            me.usedSkill = true; me.ap -= spec.ap;
            const target = next.fighters[action.target];
            for (let i = 0; i < spec.ammo && !target.down; i++) pull(me, target, 'torso', spec.chance, rand, say, { rapid: i > 0 });
        } else applySkill(next, me, spec, world, say);
    } else if (next.tactics && me.side === 'them' && action.kind === 'repair') {
        const other = next.fighters[action.target];
        if (me.role !== 'medic' || me.hurt.arms || !['turret', 'drone', 'strider'].includes(other?.kind) || !other || other.down || other.side !== me.side || other.id === me.id || far(other.at, me.at) > 6 || !clear(other.at, me.at, blocked)) return { refused: 'nobody' };
        const heal = Math.min(5, other.most - other.hp);
        other.hp += heal; me.ap = 0;
        say({ kind: 'signal', at: other.id, text: '+' + heal + ' repair' });
    } else if (next.tactics && action.kind === 'resolve') {
        const no = resolvePlan(next, me, world, say);
        if (no) return no;
    } else if (works && ['dig', 'board', 'punt', 'lob', 'claw', 'rest'].includes(action.kind)) {
        if (action.kind === 'rest') me.rested = true;
        else { const no = { dig, board, punt, lob, claw }[action.kind](next, me, action, world, say); if (no) return no; }
    } else if (action.kind === 'gadget' && me.kit) {
        const no = gadget(next, me, action, world, say, (steps) => crossed(next, me, steps, world, say));
        if (no) return no;
    } else if (action.kind === 'move') {
        const reach = reachOf(next, me.id, { blocked }), there = reach.get(keyOf(action.to));
        if (!there || there.from === null) return { refused: 'cannot get there' };
        const steps = [];
        for (let k = keyOf(action.to); k && k !== keyOf(me.at); k = reach.get(k).from) steps.unshift(reach.get(k).at);
        me.ap -= there.cost;
        for (const id of partingsOf(next, me.id, steps)) {
            const o = next.fighters[id]; if (me.down) break;
            o.swung = true; pull(o, me, 'torso', Math.max(LEAST, BASE.melee + (o.skill.melee ?? 0) * PER - PARTING - (o.hurt.arms ? 20 : 0)), rand, say, { parting: true });
        }
        if (me.down) { me.ap = 0; const over = outcomeOf(next); if (over) say({ kind: 'over', outcome: over }); return { fight: next, events }; }
        if (next.tactics) me.freeStep = false;
        if (!Object.values(next.fighters).some(w => (w.watch > 0 || w.reaction === 'intercept') && w.side !== me.side && !w.down) && !(works && crushes(me))) {
            me.at = action.to;
            say({ kind: 'moved', who: me.id, steps, ap: there.cost });
            crossed(next, me, steps, world, say);
        } else {   // (somebody is watching: a step at a time, and told so far as it got before each shot)
            let gone = [], told = 0;
            const tell = () => { if (!gone.length) return; say({ kind: 'moved', who: me.id, steps: gone, ap: told ? 0 : there.cost }); told++; const g = gone; gone = []; crossed(next, me, g, world, say); };
            for (const c of steps) {
                if (works && solidAt(next, c)) { tell(); trample(next, c, world, say); }   // (one of the great ones, through it)
                me.at = c; gone.push(c);
                const shots = []; world.reactions(me, e => shots.push(e));
                if (shots.length) { tell(); for (const e of shots) say(e); }
                if (me.stopped || me.down) break;
            }
            tell();
        }
    } else if (next.stage && ['kick', 'topple', 'strike', 'ready', 'heavy', 'detonate'].includes(action.kind) || (action.kind === 'attack' && action.barrel)) {
        let no = null;
        if (action.kind === 'kick') no = kick(next, me, action, world, say);
        else if (action.kind === 'heavy') no = heavy(next, me, action, world, say);
        else if (action.kind === 'detonate') no = detonate(next, me, world, say);
        else if (action.kind === 'topple') no = topple(next, me, action, world, say);
        else if (action.kind === 'strike') no = me.ap < weaponIn(me).ap ? { refused: 'not enough points' } : (me.ap -= weaponIn(me).ap, strike(next, me, (by, at) => blowOf(by, at, weaponIn(by), 'torso', 1, () => 0.35 + rand() * 0.65), world, say));   // (struck with all it has: never at its least)
        else if (action.kind === 'ready') {
            me.plan = action.cells; me.orderType = action.orderType; me.mark = action.mark ?? null;
            if (action.orderType === 'bottle') me.bottle = true;
            if (next.tactics) me.ap = 0;   // committing to a visible attack leaves no points to guard
            if (me.kind === 'strider') me.beam = !!action.beam;
            say({ kind: 'readied', who: me.id, cells: action.cells, beam: !!action.beam });
        } else { const c = barrelChance(next, me.id, action.barrel, { blocked }); no = c.refused ? c : shootBarrel(next, me, action, c.chance, c.ap, world, say); }
        if (no) return no;
    } else if (action.kind === 'attack') {
        const c = chanceOf(next, me.id, action.target, action.part ?? 'torso', { blocked, aimed: action.aimed });
        if (c.refused) return c;
        if (c.ap > me.ap) return { refused: 'not enough points' };
        me.ap -= c.ap;
        const victim = next.fighters[action.target];
        if (!evade(next, victim, world, say)) {
            if (action.hurried) next.chased = (next.chased ?? 0) + 1;   // (one of them in a round, and the others only come nearer)
            const from = events.length; pull(me, victim, action.part ?? 'torso', action.hurried && me.side === 'them' ? Math.max(LEAST, c.chance - HURRIED) : c.chance, rand, say);
            if (works && weaponIn(me).kind === 'shot') hitCover(next, me.at, victim, events.slice(from).filter(e => e.kind === 'missed').length, world, say);   // (what goes past one goes into what one is behind)
            retaliate(next, victim, me, say);
        }
    } else if (action.kind === 'wield') {
        const w = WEAPONS[action.weapon];
        if (!w || !(me.arms ?? []).includes(action.weapon)) return { refused: 'not carried' };
        if (action.weapon === me.weapon) return { refused: 'in hand already' };
        if (me.ap < WIELD) return { refused: 'not enough points' };
        { const { bandage, ...shots } = shotsLeft(me); me.shots = shots; }
        me.weapon = action.weapon; me.ammo = w.ammo ? me.shots[w.ammo] ?? 0 : null; me.ap -= WIELD;
        say({ kind: 'wielded', who: me.id, weapon: action.weapon });
    } else if (action.kind === 'bandage') {
        if (!(me.bandages > 0)) return { refused: 'no bandage' };
        if (me.hp >= me.most) return { refused: 'not hurt' };
        if (me.ap < BANDAGE.ap) return { refused: 'not enough points' };
        const heal = Math.min(BANDAGE.heals, me.most - me.hp);
        me.ap -= BANDAGE.ap; me.bandages -= 1; me.hp += heal;
        say({ kind: 'bandaged', who: me.id, heal });
    } else if (action.kind === 'reload') {
        if (me.ap < 2) return { refused: 'not enough points' };
        me.ap -= 2; say({ kind: 'reloaded', who: me.id });
    } else if (action.kind === 'lower' && me.side === 'them') {   // (nobody is where it was going to strike: it lets that be)
        me.plan = null; delete me.orderType;
    } else if (action.kind === 'end' || action.kind === 'flee' || (action.kind === 'yield' && me.people) || action.kind === 'watch' || (next.tactics && action.kind === 'react')) {
        if (action.kind === 'react') {
            if (!Object.hasOwn(REACTIONS, action.mode) || me.side !== 'us') return { refused: 'no such thing' };
            const cost = action.mode === 'intercept' && me.weapon === 'spear' ? 2 : REACTIONS[action.mode].ap;
            if (me.ap < cost) return { refused: 'not enough points' };
            if (action.mode === 'dodge') {
                if (!canDodge(next, me, action.to, blocked)) return { refused: 'cannot get there' };
                me.evadeTo = [...action.to];
            }
            me.reaction = action.mode; me.ap -= cost;
            say({ kind: 'signal', at: me.id, text: REACTIONS[action.mode].name });
        }
        if (next.tactics && action.kind === 'watch' && action.arc) {
            const dir = action.arc;
            if (!Array.isArray(dir) || dir.length !== 2 || !dir.every(n => Number.isInteger(n) && Math.abs(n) <= 1) || !dir.some(Boolean)) return { refused: 'no such thing' };
            me.arc = [...dir];
        }
        if (action.kind === 'watch') { const n = watchOf(me); if (n.refused) return n; me.watch = n.shots; me.ap -= n.shots * weaponIn(me).ap; say({ kind: 'watching', who: me.id, shots: n.shots }); }
        // (flee: one of several who fight together gets clear and is out of it — the others fight on)
        if (action.kind === 'yield') { me.yielded = true; me.down = true; me.ap = 0; say({ kind: 'yielded', who: me.id }); }
        else if (action.kind === 'flee') { me.fled = true; me.down = true; me.ap = 0; say({ kind: 'fled', who: me.id }); }
        else { me.guard = me.ap; me.ap = 0; say({ kind: 'ended', who: me.id, guard: me.guard }); }
        if (me.stun) me.stun--;
        if (me.pinned) delete me.pinned;
        // the next who is still up; a new round when it comes round again (and the fire a round on: whoever stands in it as their turn begins is burnt — down, it is the next one's)
        for (let n = 0; n < next.order.length * 2; n++) {
            next.turn = (next.turn + 1) % next.order.length;
            if (next.turn === 0) { next.round++; next.chased = 0; roundOn(next, world, say); heavyRound(next, world, say); thins(next, say); if (works) waves(next, world, say); if (outcomeOf(next)) break; }
            if (works) { bombsDue(next, world, say); if (outcomeOf(next)) break; }
            if (whoseTurn(next).down) continue;
            burnNow(next, whoseTurn(next), world, say);
            if (!whoseTurn(next).down || outcomeOf(next)) break;
        }
        if (!outcomeOf(next)) { begin(next); say({ kind: 'turn', who: whoseTurn(next).id, round: next.round }); }
    } else return { refused: 'no such thing' };
    if (works) dropped(next, world, say);
    if (next.sight) stir(next, events, world.clear, say);
    if (next.tactics && next.stage) followAim(next, world);
    const done = outcomeOf(next);
    if (done) say({ kind: 'over', outcome: done });
    return { fight: next, events };
}

// Keeping watch: how many shots the points left would pay for — or why not.
export function watchOf(f) {
    const w = weaponIn(f);
    if (w.kind !== 'shot') return { refused: 'not by hand' };
    if (!f.own && !(f.ammo > 0)) return { refused: 'nothing to shoot' };
    const shots = Math.min(WATCH.most, Math.floor(f.ap / w.ap), f.own ? 9 : f.ammo);
    return shots > 0 ? { shots } : { refused: 'not enough points' };
}

// The Hollow's turn: it goes for the nearest of the people who is up, along the shortest way to beside them, and
// strikes as long as it has the points — at the body: it does not aim. Then it ends its turn.
export function foeTurn(fight, { blocked: open = () => false } = {}) {
    const me = whoseTurn(fight), blocked = withWorks(fight, open, null), w = weaponIn(me), actions = [];
    if (me.unaware) return [{ kind: 'end' }];   // (it has its own things to do: lookout.js)
    const prey = preyOf(fight, me);
    if (me.people && !me.stun) {
        const from = (c) => ({ ...fight, fighters: { ...fight.fighters, [me.id]: { ...me, at: c } } });
        return gunmanTurn(fight, me, prey, { more: moreToCome(fight), reach: () => reachOf(fight, me.id, { blocked: open }), fire: (c) => !!fight.stage?.fire?.[keyOf(c)],
            chance: (c) => { const n = chanceOf(from(c), me.id, prey.id, 'torso', { blocked: open }); return n.refused ? 0 : n.chance; },
            cover: (c, by) => { const f = { ...me, at: c }, g = from(c); return shelterOf(g, by, f) > 0 || coverOf(g, by, f, blocked); } });
    }
    if (!prey && me.plan && !me.stun) return [{ kind: fight.tactics && me.orderType ? 'resolve' : 'strike' }, { kind: 'end' }];   // (they have gone into a fog: what it had raised its arms for comes down all the same)
    if (!prey || me.stun) return [{ kind: 'end' }];   // (stun: an EMP — it misses this one)
    // Nobody is where it raised its arms for: it does not strike the ground. It comes after them, and swings at once if it can — by chance, not for sure.
    if (fight.tactics && fight.stage && me.plan && me.kind !== 'strider' && (!me.orderType || me.orderType === 'sweep') && w.kind === 'melee' && !Object.values(fight.fighters).some(o => o.side !== me.side && !o.down && me.plan.some(c => keyOf(c) === keyOf(o.at)))) {
        const calm = { ...fight, fighters: { ...fight.fighters, [me.id]: { ...me, plan: null, orderType: undefined } } }, hits = (c) => far(centre(c), centre(prey.at)) <= w.reach + 0.05;
        const to = (fight.chased ?? 0) >= CHASERS ? null : hits(me.at) ? { at: me.at, cost: 0 } : [...reachOf(calm, me.id, { blocked: open }).values()].filter(r => r.cost <= me.ap - w.ap && hits(r.at) && !fight.stage.fire[keyOf(r.at)]).sort((a, b) => a.cost - b.cost)[0];
        if (!to) return [{ kind: 'lower' }, ...foeTurn(calm, { blocked: open })];
        const cells = planOf({ ...me, at: to.at }, prey);
        return [{ kind: 'lower' }, ...(to.cost ? [{ kind: 'move', to: to.at }] : []), { kind: 'attack', target: prey.id, part: 'torso', hurried: true }, ...(cells ? [{ kind: 'ready', cells, ...(me.role === 'crawler' ? { orderType: 'sweep' } : {}) }] : []), { kind: 'end' }];
    }
    if (fight.tactics && fight.stage) {
        const orders = roleTurn(fight, me, prey, { blocked, clear }, () => reachOf(fight, me.id, { blocked: open }));
        if (orders) return orders;
        if (me.kind !== 'strider' && me.plan) return [{ kind: 'strike' }, { kind: 'end' }];
    }
    if (me.kind === 'strider') return striderTurn(fight, me, prey, blocked);
    if (fight.stage?.works && w.kind === 'melee' && !me.fixed) return roundWorks(fight, me, prey, open);
    let at = me.at, ap = me.ap;
    if (fight.stage && me.plan && ap >= w.ap) { actions.push({ kind: 'strike' }); ap -= w.ap; }   // (what it raised its arms for comes down first)
    // (from where it can strike: within its reach — or, what shoots, within its range with nothing in the way)
    const can = (c) => { const d = far(centre(c), centre(prey.at)); return w.kind === 'shot' ? d <= w.range && clear(c, prey.at, blocked) : d <= w.reach + 0.05; };
    if (!can(at) && !me.fixed) {
        const reach = reachOf(ap === me.ap ? fight : { ...fight, fighters: { ...fight.fighters, [me.id]: { ...me, ap } } }, me.id, { blocked });
        let best = null;
        for (const r of reach.values()) { const d = far(centre(r.at), centre(prey.at)), ok = can(r.at) && r.cost <= ap - (fight.stage ? 0 : w.ap); if (!best || (ok && !best.ok) || (ok === best.ok && (ok ? r.cost < best.r.cost : d < best.d))) best = { r, d, ok }; }
        if (best && best.r.cost) { actions.push({ kind: 'move', to: best.r.at }); at = best.r.at; ap -= best.r.cost; }
    }
    // A telegraphed swing replaces the instant melee attacks on the islands.
    if (!(fight.tactics && fight.stage && w.kind === 'melee') && can(at)) while (ap >= w.ap) { actions.push({ kind: 'attack', target: prey.id, part: 'torso' }); ap -= w.ap; }
    if (fight.stage && w.kind === 'melee') { const cells = planOf({ ...me, at }, prey); if (cells) actions.push({ kind: 'ready', cells, ...(me.role === 'crawler' ? { orderType: 'sweep' } : {}) }); }   // (and, near enough, its arms go up again: where they will come down is seen — stage.js)
    actions.push({ kind: 'end' });
    return actions;
}
// Where things have been dug and built: the way in, however far round; and if there is none, at what is in the way.
function roundWorks(fight, me, prey, blocked) {
    const actions = [], reach = (ap) => reachOf(ap ? { ...fight, fighters: { ...fight.fighters, [me.id]: { ...me, ap } } } : fight, me.id, { blocked });
    let at = me.at, ap = me.ap;
    if (me.plan) { actions.push({ kind: 'strike' }); ap = Math.max(0, ap - weaponIn(me).ap); }
    const strikes = (c) => far(c, prey.at) <= weaponIn(me).reach + 0.05;
    const inn = strikes(at) ? null : wayIn(fight, me, prey, reach);
    if (inn) {
        const now = ap > 0 ? reach(ap) : new Map(), go = inn.path.filter(r => now.has(keyOf(r.at)));
        if (go.length) { actions.push({ kind: 'move', to: go.at(-1).at }); at = go.at(-1).at; }
        if (inn.wall && far(at, inn.wall) <= 1.5) { actions.push({ kind: 'claw', cell: inn.wall }, { kind: 'end' }); return actions; }
    }
    const cells = planOf({ ...me, at }, prey);
    if (cells) actions.push({ kind: 'ready', cells, ...(me.role === 'crawler' ? { orderType: 'sweep' } : {}) });
    actions.push({ kind: 'end' });
    return actions;
}
// The Surveyor's: what it showed last turn, done; three squares nearer, if one is far off; and what it will do next,
// shown — a foot, on who is under it; or its light, along a line five squares wide to whatever stops it: a wall does.
function striderTurn(fight, me, prey, blocked) {
    const out = [];
    let ap = me.ap, at = me.at;
    if (me.plan) { out.push({ kind: 'strike' }); ap -= me.own.ap; }
    if (far(at, prey.at) > 8 || !clear(at, prey.at, blocked)) {   // (or where a wall hides one from it)
        const reach = reachOf({ ...fight, fighters: { ...fight.fighters, [me.id]: { ...me, ap: Math.min(3, ap) } } }, me.id, { blocked });
        let best = null; for (const r of reach.values()) { const d = far(r.at, prey.at); if (!best || d < best.d) best = { d, r }; }
        if (best?.r.cost) { out.push({ kind: 'move', to: best.r.at }); at = best.r.at; }
    }
    if (far(at, prey.at) <= 2.9) { const cells = []; for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) cells.push([prey.at[0] + dx, prey.at[1] + dz]); out.push({ kind: 'ready', cells: cells.filter(c => keyOf(c) !== keyOf(at)) }); }
    else {
        const l = far(at, prey.at), side = [-(prey.at[1] - at[1]) / l, (prey.at[0] - at[0]) / l], cells = new Map(), stop = (c) => blocked(c[0], c[1], null);
        for (const s of [0, 1, -1, 2, -2]) { const o = [Math.round(side[0] * s), Math.round(side[1] * s)]; for (const c of lineOf([at[0] + o[0], at[1] + o[1]], [prey.at[0] + o[0], prey.at[1] + o[1]], FOES.strider.sees, stop)) if (far(c, at) > 1.5) cells.set(keyOf(c), c); }
        if (cells.size) out.push({ kind: 'ready', cells: [...cells.values()], beam: true });
    }
    out.push({ kind: 'end' });
    return out;
}
