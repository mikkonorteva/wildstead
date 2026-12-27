// What stands about in a fight, and what can be done with it (Mikko 26.12.2026: "taisteluun pitää ylipäätään keksiä
// jotain mielenkiintoa ja näyttävyyttä"): the place is a weapon. Rules and numbers only, as combat.js — which asks this
// for all of it, and only in a fight that has a stage (startFight's `stage`; without one a fight is as it always was).
//
//   · A KICK (KICK.ap points, at one beside one): it always lands, hurts little — and throws them. Into a wall, a
//     barrel, one of their own: that hurts. Down the well: gone. One thrown has lost what it was about to do (not a great one).
//   · A BARREL: shot at (easier than any of them), it goes up: all about it hurt and thrown, what is dry alight, the
//     next barrel too — and a dead tree over, away from it.
//   · FIRE: goes from dry square to dry square, a round at a time, and burns out. Who stands in it as their turn
//     begins, or goes through it, is burnt.
//   · A DEAD TREE, beside one: pushed over (TOPPLE.ap), away from one, onto whoever is there.
//   · WHAT THEY ARE ABOUT TO DO is seen: one of the Hollow that is near enough at the end of its turn raises its arms
//     over so many squares (its plan) — and on its next turn they come down there, whoever stands in them then: one's
//     own friend, a barrel, another of the Hollow.
//
// fight.stage = { barrels: [{ id, at }], snags: [{ id, at }], fire: { 'x,z': rounds left }, burnt: { 'x,z': 1 } }
// world = { blocked(x, z, from), rand(), dry(x, z): would burn, pit(x, z): a hole one can go down }
//
//   stageOf({ barrels, snags }) · inTheWay(fight) → Set 'x,z' · wayOf(from, to) → [dx, dz], one of the eight
//   kick(fight, me, action, world, say) · shootBarrel(…) · topple(…) · strike(…) → null, or { refused }
//   crossed(fight, who, steps, world, say): what the fire does to one who went that way
//   roundOn(fight, world, say): the fire, a round on · burnNow(fight, who, world, say): one's turn begins in it
//   planOf(fight, me, prey, reach) → the squares it raises its arms over, or null
import { lowAt, shatter, blastOn, spread, smoulder, wear } from './works.js';

export const KICK = { ap: 3, reach: 1.5, dmg: [1, 3], far: 3 };
export const TOPPLE = { ap: 4, reach: 1.5, long: 5, dmg: [10, 16] };
export const BARREL = { easier: 28, reach: 3.3, dmg: [7, 11], near: 3, far: 2 };
export const FIRE = { rounds: 3, catches: 0.38, most: 90, dmg: [3, 5] };
const CRASH = [3, 6];

const keyOf = (c) => `${c[0]},${c[1]}`, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const between = ([lo, hi], rand) => lo + Math.floor(rand() * (hi - lo + 1));
// (kit: the heavy weapons lent for it — heavyfight.js; with none, none of that is there)
// (works, houses, waves, dig, boards: what can be dug and broken there — works.js; none, and nothing can)
export const stageOf = ({ barrels = [], snags = [], kit = null, works = null, houses = [], waves = null, dig = false, boards = 0 } = {}) => ({ ...(works ? { works: JSON.parse(JSON.stringify(works)), houses: houses.map(h => ({ ...h })), bombs: [], dig, boards, ...(waves ? { waves: waves.map(w => ({ ...w })) } : {}) } : {}), barrels: barrels.map(b => ({ id: b.id, at: [...b.at] })), snags: snags.map(s => ({ id: s.id, at: [...s.at] })), fire: {}, burnt: {}, ...(kit ? { kit: Object.entries(kit).map(([id, left]) => ({ id, left })), coming: [], charges: [], guns: [] } : {}) });
export const inTheWay = (fight) => new Set(fight.stage ? [...fight.stage.barrels, ...fight.stage.snags, ...(fight.stage.guns ?? [])].map(o => keyOf(o.at)) : []);
export function wayOf(from, to) {
    const a = Math.round(Math.atan2(to[1] - from[1], to[0] - from[0]) / (Math.PI / 4)) * Math.PI / 4;
    return [Math.round(Math.cos(a)), Math.round(Math.sin(a))];
}
const upAt = (fight, c, but = null) => Object.values(fight.fighters).find(f => !f.down && f.id !== but && f.at[0] === c[0] && f.at[1] === c[1]) ?? null;

// One of them hurt by something that is not a weapon: what they wear helps a little.
export function harm(fight, f, dmg, by, say, more = {}) {
    if (f.down) return;
    const left = Math.max(1, Math.round((dmg - f.armour.dt) * (1 - f.armour.dr) * (f.reaction === 'brace' ? 0.5 : 1)));
    f.hp = Math.max(0, f.hp - left);
    if (f.hp === 0) { f.down = true; f.plan = null; }
    say({ kind: 'harmed', at: f.id, dmg: left, by, down: f.down, ...more });
}
// Thrown so many squares that way, until something stops it. A great one goes one square, whatever it was.
export function throwOne(fight, f, dir, squares, world, say, by) {
    if (f.reaction === 'brace') return;
    const steps = [], n = f.kind === 'great' ? 1 : f.fixed || f.kind === 'strider' ? 0 : squares, was = f.at;
    let into = null, other = null;
    for (let i = 0; i < n; i++) {
        const c = [f.at[0] + dir[0], f.at[1] + dir[1]];
        if (world.pit?.(c[0], c[1]) && f.kind !== 'great') { into = 'pit'; f.at = c; steps.push(c); break; }
        other = f.down ? null : upAt(fight, c, f.id);
        if (other) { into = 'one'; break; }
        if (inTheWay(fight).has(keyOf(c))) { into = 'thing'; break; }
        if (world.blocked(c[0], c[1], f.at)) { into = 'wall'; if (fight.stage?.works) wear(fight, c, 5, world, say, { by: 'body', way: dir }); break; }
        f.at = c; steps.push(c);
        if (fight.stage?.works && lowAt(fight, c)) break;   // (down into it, and there one lies)
    }
    if (steps.length && (f.kind !== 'great' || f.orderType === 'rush')) f.plan = null;
    say({ kind: 'thrown', at: f.id, from: was, steps, into, by });
    if (into === 'pit') { if (f.side === 'us') { f.hp = Math.max(1, f.hp - 6); f.at = was; say({ kind: 'climbed', at: f.id, to: was }); } else { f.hp = 0; f.down = true; f.plan = null; say({ kind: 'harmed', at: f.id, dmg: 0, by: 'pit', down: true }); } return; }
    if (into && !f.down) harm(fight, f, between(CRASH, world.rand), 'crash', say);
    if (other) harm(fight, other, between(CRASH, world.rand), 'crash', say);
    crossed(fight, f, steps, world, say);
}
export function crossed(fight, f, steps, world, say) {
    if (!f.down && fight.stage && steps.some(c => fight.stage.fire[keyOf(c)])) harm(fight, f, between(FIRE.dmg, world.rand), 'fire', say);
}

export function kick(fight, me, action, world, say) {
    const at = fight.fighters[action.target];
    if (!at || at.down || at.side === me.side) return { refused: 'nobody' };
    if (far(me.at, at.at) > KICK.reach) return { refused: 'too far' };
    if (me.ap < KICK.ap) return { refused: 'not enough points' };
    me.ap -= KICK.ap;
    say({ kind: 'kicked', who: me.id, at: at.id });
    harm(fight, at, between(KICK.dmg, world.rand) + Math.max(0, me.might - 2), 'kick', say);
    throwOne(fight, at, wayOf(me.at, at.at), KICK.far, world, say, 'kick');
    return null;
}

// Alight: the dry squares within so far of it.
export function light(fight, at, reach, world, say) {
    const S = fight.stage, cells = [];
    for (let dx = -Math.ceil(reach); dx <= reach; dx++) for (let dz = -Math.ceil(reach); dz <= reach; dz++) {
        const c = [at[0] + dx, at[1] + dz], k = keyOf(c);
        if (Math.hypot(dx, dz) > reach || S.fire[k] || S.burnt[k] || !world.dry?.(c[0], c[1])) continue;
        S.fire[k] = FIRE.rounds; cells.push(c);
    }
    if (cells.length) say({ kind: 'lit', cells });
}
// One barrel goes up, and what follows from it.
export function goesUp(fight, id, world, say) {
    const S = fight.stage, b = S.barrels.find(o => o.id === id);
    if (!b) return;
    S.barrels = S.barrels.filter(o => o !== b);
    say({ kind: 'blast', cell: b.at, reach: BARREL.reach, id });
    for (const f of Object.values(fight.fighters)) {
        const d = far(f.at, b.at);
        if (f.down || d > BARREL.reach) continue;
        blastOn(fight, b.at, f, between(BARREL.dmg, world.rand) + Math.round((BARREL.reach - d) * BARREL.near), BARREL.far, world, say);
    }
    light(fight, b.at, 2.3, world, say);
    if (S.works) { shatter(fight, b.at, BARREL.reach, 24, world, say); spread(fight, b.at, BARREL.reach, world, say); return; }
    for (const s of [...S.snags]) if (far(s.at, b.at) <= BARREL.reach) falls(fight, s, wayOf(b.at, s.at), world, say);
    for (const o of [...S.barrels]) if (far(o.at, b.at) <= BARREL.reach) goesUp(fight, o.id, world, say);
}
export function shootBarrel(fight, me, action, chance, ap, world, say) {
    const b = fight.stage?.barrels.find(o => o.id === action.barrel);
    if (!b) return { refused: 'nobody' };
    if (me.ap < ap) return { refused: 'not enough points' };
    me.ap -= ap;
    if (!me.own) me.ammo -= 1;
    const hit = Math.floor(world.rand() * 100) < chance;
    say({ kind: 'shotAt', who: me.id, cell: b.at, hit, chance });
    if (hit) goesUp(fight, b.id, world, say);
    return null;
}

// A dead tree comes down that way: all under it are hit, and a barrel under it goes up.
export function falls(fight, s, dir, world, say, who = null) {
    const S = fight.stage, cells = [];
    if (!S.snags.includes(s)) return;
    S.snags = S.snags.filter(o => o !== s);
    for (let i = 1; i <= TOPPLE.long; i++) { const c = [s.at[0] + dir[0] * i, s.at[1] + dir[1] * i]; if (Math.hypot(c[0] - s.at[0], c[1] - s.at[1]) > TOPPLE.long + 0.5) break; cells.push(c); }
    say({ kind: 'toppled', id: s.id, cell: s.at, dir, cells, who });
    for (const c of cells) {
        const f = upAt(fight, c);
        if (f) harm(fight, f, between(TOPPLE.dmg, world.rand), 'tree', say);
        const b = S.barrels.find(o => keyOf(o.at) === keyOf(c));
        if (b) goesUp(fight, b.id, world, say);
    }
}
export function topple(fight, me, action, world, say) {
    const s = fight.stage?.snags.find(o => o.id === action.snag);
    if (!s) return { refused: 'nobody' };
    if (far(me.at, s.at) > TOPPLE.reach) return { refused: 'too far' };
    if (me.ap < TOPPLE.ap) return { refused: 'not enough points' };
    me.ap -= TOPPLE.ap;
    falls(fight, s, wayOf(me.at, s.at), world, say, me.id);
    return null;
}

// What it raised its arms over last turn, struck now: whoever is there. blow(me, at) → { dmg, crit, soak }: combat.js's.
export function strike(fight, me, blow, world, say) {
    const cells = me.plan;
    if (!cells) return { refused: 'nobody' };
    me.plan = null;
    const under = Object.values(fight.fighters).filter(f => !f.down && f.id !== me.id && cells.some(c => keyOf(c) === keyOf(f.at)));
    say({ kind: 'struck', who: me.id, cells, great: me.kind === 'great' || (me.kind === 'strider' && !me.beam), beam: !!me.beam, from: me.at, hits: under.length });
    for (const f of under) {
        if (world.evade?.(f, say) && (f.down || !cells.some(c => keyOf(c) === keyOf(f.at)))) continue;
        const b = blow(me, f); b.dmg += me.kind === 'great' ? 5 : 1;   // (one saw it coming, and stayed: harder than a quick one)
        const dmg = f.reaction === 'brace' ? Math.ceil(b.dmg / 2) : b.dmg - Math.min(f.guard || 0, Math.floor(b.dmg / 2));   // (on one's guard: half of it kept off, at the most)
        f.hp = Math.max(0, f.hp - dmg);
        if (f.hp === 0) { f.down = true; f.plan = null; }
        say({ kind: 'hit', who: me.id, at: f.id, part: 'torso', dmg, crit: b.crit, soak: b.soak + b.dmg - dmg, down: f.down, chance: 100, sure: true });
        world.counter?.(f, me, say);
        if (me.kind === 'great' || (me.kind === 'strider' && !me.beam)) throwOne(fight, f, wayOf(me.at, f.at), 2, world, say, 'strike');
    }
    if (me.beam) for (const c of cells) light(fight, c, 0.4, world, say);   // (its light: what is dry under it burns)
    for (const c of cells) { const b = fight.stage.barrels.find(o => keyOf(o.at) === keyOf(c)); if (b) goesUp(fight, b.id, world, say); }
    if (fight.stage.works) for (const c of cells) wear(fight, c, me.kind === 'hollow' ? 3 : 12, world, say, { by: 'fist', way: wayOf(me.at, c) });
    return null;
}
export function planOf(me, prey) {
    if (me.kind === 'great') {   // both fists: three squares by three, round the one it is after
        if (far(me.at, prey.at) > 2.3) return null;
        const out = [];
        for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const c = [prey.at[0] + dx, prey.at[1] + dz]; if (keyOf(c) !== keyOf(me.at)) out.push(c); }
        return out;
    }
    if (far(me.at, prey.at) > 1.5) return null;
    const a = Math.atan2(prey.at[1] - me.at[1], prey.at[0] - me.at[0]);   // its arms: the square before it, and one to each side of that
    return [0, -1, 1].map(i => [me.at[0] + Math.round(Math.cos(a + i * Math.PI / 4)), me.at[1] + Math.round(Math.sin(a + i * Math.PI / 4))]);
}

export function burnNow(fight, f, world, say) {
    if (fight.stage?.fire[keyOf(f.at)]) harm(fight, f, between(FIRE.dmg, world.rand), 'fire', say);
}
export function roundOn(fight, world, say) {
    const S = fight.stage;
    if (!S || !Object.keys(S.fire).length) return;
    if (S.works) smoulder(fight, world, say);
    const caught = [], had = Object.keys(S.fire).length + Object.keys(S.burnt).length;
    for (const k of Object.keys(S.fire)) {
        const [x, z] = k.split(',').map(Number);
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const c = [x + dx, z + dz], n = keyOf(c);
            if (had + caught.length >= FIRE.most || S.fire[n] || S.burnt[n] || caught.includes(n) || !world.dry?.(c[0], c[1])) continue;
            if (world.rand() < FIRE.catches) caught.push(n);
        }
        if (--S.fire[k] <= 0) { delete S.fire[k]; S.burnt[k] = 1; }
    }
    for (const k of caught) S.fire[k] = FIRE.rounds;
    for (const b of [...S.barrels]) if (S.fire[keyOf(b.at)] || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => S.fire[keyOf([b.at[0] + dx, b.at[1] + dz])])) if (world.rand() < 0.5) goesUp(fight, b.id, world, say);
    say({ kind: 'burning' });
}
