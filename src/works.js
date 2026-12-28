// What is dug, built and broken in a fight (Mikko 27.12.2026: "ympäristön tuhoutua … kaivaa juoksuhautoja tai esteitä …
// kranaattejakin vihuilla. Tai polttopulloja … hajoavia talojakin"). Rules and numbers only, as stage.js; and only in a
// fight whose stage has `works` (stageOf) — without them the ground is as it was and no wall minds anything.
//
//   · DIG a square beside one: it is a TRENCH, and its earth lies as a BANK on the square past it. In a trench one is
//     hard to shoot, a shot aimed along the ground goes over, and what goes off outside it does half. Out of it costs a
//     point more. Who comes running falls in.
//   · A BANK, a BARRICADE: cover, and in the way. A WALL: in the way of shots too. All of them wear: whole, broken (a
//     wall one can shoot over), and then it is gone — of a wall, RUBBLE: poor cover, slow to cross.
//   · A HOUSE is walls with a roof on: when a third of them are down the roof comes after, on whoever is in there.
//   · What goes off on open ground leaves a CRATER: one can lie in it.
//   · The great ones do not go round a wall. The others, shut out, pull at whatever is in the way.
//   · A GRENADE lies where it fell until the turn of the one who threw it comes round: time to get clear, or to kick it
//     back. In a trench only those in the trench have all of it.
//   · A FIRE BOTTLE burns where it breaks, dry or not, and along a trench. One hit with it still in hand drops it.
//   · WAVES: more of them, so many rounds in. All of a wave down: the next is not long after.
//
// fight.stage.works = { 'x,z': { k: 'wall' | 'bank' | 'crate' | 'trench' | 'crater' | 'rubble', hp, most, h? } }
//      .houses = [{ id, x0, z0, x1, z1, walls: how many it had, roof: true }] · .bombs = [{ id, at, slot, by }]
//      .waves = [{ round, fighters: [...] }] · .dig: whether one may dig here · .boards: what is left to build with
import { harm, throwOne, light, wayOf, inTheWay, goesUp, falls } from './stage.js';

export const DIG = { ap: 3, bank: 10 }, BOARD = { ap: 2, hp: 9 }, PUNT = { ap: 1, far: 5 };
export const WALL = 14, CLAW = 5;
export const GRENADE = { reach: 2.3, dmg: [6, 9], near: 3, far: 3, power: 20, range: 9, least: 2.5, each: 3 };
export const BOTTLE = { range: 9, least: 2, reach: 1.1, rounds: 3, along: 5 };
export const SHELTER = { trench: 30, crater: 20, low: 20, rubble: 10 };
const ROOF = [7, 11];

const keyOf = (c) => `${c[0]},${c[1]}`, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), cellOf = (k) => k.split(',').map(Number);
const between = ([lo, hi], rand) => lo + Math.floor(rand() * (hi - lo + 1));
const up = (fight) => Object.values(fight.fighters).filter(f => !f.down);
const SOLID = new Set(['wall', 'bank', 'crate']);
export const workAt = (fight, c) => fight.stage?.works?.[keyOf(c)] ?? null;
export const solidAt = (fight, c) => SOLID.has(workAt(fight, c)?.k);
export const lowAt = (fight, c) => ['trench', 'crater'].includes(workAt(fight, c)?.k);
export const broken = (w) => w.hp <= w.most / 2;
export const crushes = (f) => f.kind === 'great' || f.kind === 'strider';

// The walls of a house, from its corners and its doors: works, and what the roof needs to know.
// windows: squares of them that one sees and shoots through, and climbs through (combat.js reachOf); said, the others have none.
export function houseOf(id, x0, z0, x1, z1, doors = [], windows = null) {
    const works = {}, gaps = new Set(doors.map(keyOf)), panes = windows && new Set(windows.map(keyOf));
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if ((x === x0 || x === x1 || z === z0 || z === z1) && !gaps.has(`${x},${z}`)) works[`${x},${z}`] = { k: 'wall', hp: WALL, most: WALL, h: id, ...(panes ? { win: panes.has(`${x},${z}`) } : {}) };
    return { works, house: { id, x0, z0, x1, z1, walls: Object.keys(works).length, roof: true } };
}
// Things to be behind, breast high: shot over, and shot to pieces. (as one's own boards are)
export const cratesOf = (cells) => Object.fromEntries(cells.map(([x, z]) => [`${Math.floor(x)},${Math.floor(z)}`, { k: 'crate', hp: BOARD.hp, most: BOARD.hp }]));
// A fence: low, thin, and soon down. (drawn as pickets: worksview.js)
export const fencesOf = (cells) => Object.fromEntries(cells.map(([x, z]) => [`${x},${z}`, { k: 'crate', hp: 5, most: 5, fence: true }]));
export const windowAt = (fight, c) => { const w = workAt(fight, c); return w?.k === 'wall' && !!w.win; };
export const wallsOf = (rects) => Object.fromEntries(rects.flatMap(([x0, z0, x1, z1]) => { const out = []; for (let x = Math.floor(x0); x < x1; x++) for (let z = Math.floor(z0); z < z1; z++) out.push([`${x},${z}`, { k: 'wall', hp: WALL, most: WALL }]); return out; }));

// blocked(x, z, from), with what stands there now: from null — a shot — only a whole wall is in its way.
export function withWorks(fight, blocked, by = null) {
    if (!fight.stage?.works) return blocked;
    const over = !!by && crushes(by);
    return (x, z, from) => {
        const w = fight.stage.works[`${x},${z}`];
        if (w && SOLID.has(w.k)) { if (from === null ? w.k === 'wall' && !w.win && !broken(w) : !over) return true; }
        return blocked(x, z, from);
    };
}
// What a step out of one square and into another costs over and above.
export function extraStep(fight, from, to, f) {
    if (!fight.stage?.works || crushes(f)) return solidAt(fight, to) ? 1 : 0;
    const a = workAt(fight, from)?.k, b = workAt(fight, to)?.k;
    return (a === 'trench' && b !== 'trench' ? 1 : 0) + (b === 'rubble' ? 1 : 0);
}
// How much harder one is to shoot for where one is — what one lies in, or what stands on the side it comes from.
export function shelterOf(fight, from, f) {
    if (!fight.stage?.works || crushes(f) || far(from, f.at) < 2.5) return 0;
    const here = workAt(fight, f.at)?.k, d = wayOf(f.at, from);
    let best = SHELTER[here === 'trench' || here === 'crater' ? here : 'none'] ?? 0;
    for (const s of [d, ...(d[0] && d[1] ? [[d[0], 0], [0, d[1]]] : [])]) { const w = workAt(fight, [f.at[0] + s[0], f.at[1] + s[1]]); if (w) best = Math.max(best, SOLID.has(w.k) ? SHELTER.low : w.k === 'rubble' ? SHELTER.rubble : 0); }
    return best;
}

// Shots that went past one: into what one is behind, on the side they came from.
export function hitCover(fight, from, f, misses, world, say) {
    if (!misses || far(from, f.at) < 2.5) return;
    const d = wayOf(f.at, from), c = [d, ...(d[0] && d[1] ? [[d[0], 0], [0, d[1]]] : [])].map(s => [f.at[0] + s[0], f.at[1] + s[1]]).find(q => solidAt(fight, q));
    if (c) wear(fight, c, misses * 2, world, say, { by: 'shot', way: wayOf(from, c) });
}

// — breaking —
const put = (fight, c, now, say, more = {}) => {
    const W = fight.stage.works, k = keyOf(c), was = W[k] ?? null;
    if (now) W[k] = now; else delete W[k];
    say({ kind: 'work', cell: [...c], was: was?.k ?? null, now: now ? { ...now } : null, ...more });
};
export function wear(fight, c, dmg, world, say, more = {}) {
    const w = workAt(fight, c);
    if (!w || !SOLID.has(w.k) || !(dmg > 0)) return false;
    const hp = Math.max(0, w.hp - Math.round(dmg));
    put(fight, c, hp ? { ...w, hp } : w.k === 'wall' ? { k: 'rubble', ...(w.h ? { h: w.h } : {}) } : null, say, more);
    if (!hp && w.h) roofs(fight, w.h, world, say);
    return true;
}
function roofs(fight, id, world, say) {
    const h = fight.stage.houses?.find(o => o.id === id);
    if (!h?.roof) return;
    const left = Object.values(fight.stage.works).filter(w => w.k === 'wall' && w.h === id).length;
    if (left > h.walls * 0.7) return;
    h.roof = false;
    const cells = [];
    for (let x = h.x0 + 1; x < h.x1; x++) for (let z = h.z0 + 1; z < h.z1; z++) cells.push([x, z]);
    say({ kind: 'roof', id, cells, cell: [Math.floor((h.x0 + h.x1) / 2), Math.floor((h.z0 + h.z1) / 2)] });
    for (const f of up(fight)) if (cells.some(c => keyOf(c) === keyOf(f.at))) harm(fight, f, between(ROOF, world.rand), 'roof', say);
    for (const c of cells) if (!workAt(fight, c) && world.rand() < 0.35) put(fight, c, { k: 'rubble', h: id }, say);
}
// What goes off there does to all that stands about; on open ground it leaves a hole.
export function shatter(fight, at, reach, power, world, say) {
    if (!fight.stage?.works) return;
    const R = Math.ceil(reach), way = (c) => wayOf(at, c);
    for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) {
        const c = [at[0] + dx, at[1] + dz], d = Math.hypot(dx, dz);
        if (d <= reach) wear(fight, c, power * (1 - 0.45 * d / reach), world, say, { by: 'blast', way: d ? way(c) : [0, 0] });
    }
    if (!workAt(fight, at) && !world.pit?.(at[0], at[1]) && !world.blocked(at[0], at[1], at)) put(fight, at, { k: 'crater' }, say, { by: 'blast', way: [0, 0] });
}
// Whether the one is in the ground and what goes off is not, or the other way about: half of it goes past.
const sheltered = (fight, at, f) => fight.stage?.works && (workAt(fight, at)?.k === 'trench') !== (workAt(fight, f.at)?.k === 'trench');
export function blastOn(fight, at, f, dmg, squares, world, say) {
    const low = sheltered(fight, at, f);
    harm(fight, f, low ? Math.ceil(dmg / 2) : dmg, 'blast', say);
    if (!low) throwOne(fight, f, far(at, f.at) ? wayOf(at, f.at) : [0, 1], squares, world, say, 'blast');
}
export function burst(fight, bomb, world, say) {
    const S = fight.stage, G = GRENADE;
    if (!S.bombs?.includes(bomb)) return;
    S.bombs = S.bombs.filter(o => o !== bomb);
    say({ kind: 'blast', cell: bomb.at, reach: G.reach, weapon: 'grenade', bomb: bomb.id });
    for (const f of up(fight)) { const d = far(f.at, bomb.at); if (d <= G.reach) blastOn(fight, bomb.at, f, between(G.dmg, world.rand) + Math.round((G.reach - d) * G.near), d < 1.2 ? G.far : G.far - 1, world, say); }
    shatter(fight, bomb.at, G.reach, G.power, world, say);
    spread(fight, bomb.at, G.reach, world, say);
}
// …and what else it sets off: trees over, barrels, the grenades lying about.
export function spread(fight, at, reach, world, say) {
    const S = fight.stage;
    for (const s of [...S.snags]) if (far(s.at, at) <= reach) falls(fight, s, far(s.at, at) ? wayOf(at, s.at) : [0, 1], world, say);
    for (const b of [...S.barrels]) if (far(b.at, at) <= reach) goesUp(fight, b.id, world, say);
    for (const b of [...S.bombs ?? []]) if (far(b.at, at) <= reach) burst(fight, b, world, say);
}

// — by hand —
export function digWhy(fight, me, to, world) {
    if (!fight.stage?.dig) return 'no digging here';
    if (!Array.isArray(to) || !to.every(Number.isInteger) || far(me.at, to) > 1.5 || keyOf(me.at) === keyOf(to)) return 'too far';
    const w = workAt(fight, to);
    if ((w && w.k !== 'crater' && w.k !== 'rubble') || inTheWay(fight).has(keyOf(to)) || up(fight).some(f => keyOf(f.at) === keyOf(to)) || world.blocked(to[0], to[1], me.at) || world.pit?.(to[0], to[1])) return 'no room';
    return me.ap < DIG.ap ? 'not enough points' : null;
}
const openFor = (fight, c, from, world) => !solidAt(fight, c) && !inTheWay(fight).has(keyOf(c)) && !up(fight).some(f => keyOf(f.at) === keyOf(c)) && !world.blocked(c[0], c[1], from) && !world.pit?.(c[0], c[1]);
export const bankOf = (fight, me, to, world) => { const d = wayOf(me.at, to), c = [to[0] + d[0], to[1] + d[1]], w = workAt(fight, c); return w?.k === 'bank' || (!w && openFor(fight, c, to, world)) ? c : null; };
export function dig(fight, me, { to }, world, say) {
    const why = digWhy(fight, me, to, world);
    if (why) return { refused: why };
    const past = bankOf(fight, me, to, world);
    me.ap -= DIG.ap;
    say({ kind: 'dug', who: me.id, cell: [...to] });
    put(fight, to, { k: 'trench' }, say, { by: 'spade' });
    if (past) { const hp = Math.min(20, (workAt(fight, past)?.hp ?? 0) + DIG.bank); put(fight, past, { k: 'bank', hp, most: Math.max(hp, DIG.bank) }, say, { by: 'spade' }); }
    return null;
}
export function boardWhy(fight, me, to, world) {
    if (!(fight.stage?.boards > 0)) return 'none left';
    if (!Array.isArray(to) || !to.every(Number.isInteger) || far(me.at, to) > 1.5 || keyOf(me.at) === keyOf(to)) return 'too far';
    const w = workAt(fight, to);
    if ((w && w.k !== 'rubble') || !openFor(fight, to, me.at, world)) return 'no room';
    return me.ap < BOARD.ap ? 'not enough points' : null;
}
export function board(fight, me, { to }, world, say) {
    const why = boardWhy(fight, me, to, world);
    if (why) return { refused: why };
    me.ap -= BOARD.ap; fight.stage.boards--;
    say({ kind: 'dug', who: me.id, cell: [...to], built: true });
    put(fight, to, { k: 'crate', hp: BOARD.hp, most: BOARD.hp }, say, { by: 'hand' });
    return null;
}
// One of them, shut out, at what is in its way.
export function claw(fight, me, { cell }, world, say) {
    if (!Array.isArray(cell) || far(me.at, cell) > 1.5 || !solidAt(fight, cell)) return { refused: 'nobody' };
    me.ap = 0;
    say({ kind: 'clawed', who: me.id, cell: [...cell] });
    wear(fight, cell, CLAW + (me.role === 'brute' ? 6 : 0), world, say, { by: 'hand', way: wayOf(me.at, cell) });
    return null;
}
// One of the great ones, walking: whatever stood on that square does not.
export const trample = (fight, c, world, say) => wear(fight, c, 99, world, say, { by: 'foot', way: [0, 0] });

// — grenades —
export function lob(fight, me, { to }, world, say) {
    if (!fight.stage?.bombs || me.side !== 'them' || !Array.isArray(to) || far(me.at, to) > GRENADE.range + 0.5) return { refused: 'nobody' };
    const S = fight.stage, near = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]].map(d => [to[0] + d[0], to[1] + d[1]]).filter(c => !world.blocked(c[0], c[1], to) && !inTheWay(fight).has(keyOf(c)));
    const at = near.length ? near[world.rand() < 0.6 ? 0 : Math.floor(world.rand() * near.length)] : to;   // (they are no great throwers)
    me.ap = 0; me.lobbed = (me.lobbed ?? 0) + 1; me.rested = false; if (me.grenades > 0) me.grenades--;
    S.count = (S.count ?? 0) + 1;
    const id = `b${S.count}`;
    S.bombs.push({ id, at, slot: fight.order.indexOf(me.id), by: me.id });
    say({ kind: 'lobbed', who: me.id, id, cell: at });
    return null;
}
// The turn of the one who threw it has come round (whether or not there is still anyone to take it).
export function bombsDue(fight, world, say) {
    for (const b of [...fight.stage?.bombs ?? []]) if (b.slot === fight.turn) burst(fight, b, world, say);
}
export function puntWay(fight, me, bomb) {
    if (far(me.at, bomb.at) > 0) return wayOf(me.at, bomb.at);
    const foe = up(fight).filter(f => f.side !== me.side && !f.decoy).sort((a, b) => far(a.at, me.at) - far(b.at, me.at))[0];
    return foe ? wayOf(me.at, foe.at) : [0, -1];
}
export function puntPath(fight, me, bomb, world) {   // (over the ground, till something stops it — somebody, or a trench)
    const d = puntWay(fight, me, bomb), out = [];
    let at = bomb.at;
    for (let i = 0; i < PUNT.far; i++) {
        const c = [at[0] + d[0], at[1] + d[1]];
        if (solidAt(fight, c) || inTheWay(fight).has(keyOf(c)) || world.blocked(c[0], c[1], at)) break;
        out.push(at = c);
        if (up(fight).some(f => f.id !== me.id && keyOf(f.at) === keyOf(c)) || workAt(fight, c)?.k === 'trench') break;
    }
    return out;
}
export function punt(fight, me, action, world, say) {
    const b = fight.stage?.bombs?.find(o => o.id === action.bomb);
    if (!b) return { refused: 'nobody' };
    if (far(me.at, b.at) > 1.5) return { refused: 'too far' };
    if (me.ap < PUNT.ap) return { refused: 'not enough points' };
    const path = puntPath(fight, me, b, world);
    if (!path.length) return { refused: 'no room' };
    me.ap -= PUNT.ap; b.at = path.at(-1);
    say({ kind: 'punted', who: me.id, id: b.id, steps: path });
    return null;
}

// — fire bottles —
export function splash(fight, at, world, say) {
    const S = fight.stage, cells = [], add = (c) => { const k = keyOf(c); if (solidAt(fight, c) || cells.some(o => keyOf(o) === k) || world.blocked(c[0], c[1], null)) return false; cells.push(c); return true; };
    if (workAt(fight, at)?.k === 'trench') {   // (it runs along it)
        const queue = [at];
        while (queue.length && cells.length < BOTTLE.along) { const c = queue.shift(); if (!add(c)) continue; for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = [c[0] + d[0], c[1] + d[1]]; if (workAt(fight, n)?.k === 'trench') queue.push(n); } }
    } else for (const d of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) add([at[0] + d[0], at[1] + d[1]]);
    for (const c of cells) { S.fire[keyOf(c)] = BOTTLE.rounds; delete S.burnt[keyOf(c)]; }
    say({ kind: 'smashed', cell: [...at], cells });
    say({ kind: 'lit', cells });
    for (const f of up(fight)) if (cells.some(c => keyOf(c) === keyOf(f.at))) harm(fight, f, between([3, 5], world.rand), 'fire', say);
    for (const b of [...S.barrels]) if (cells.some(c => far(c, b.at) <= 1)) goesUp(fight, b.id, world, say);
    light(fight, at, 1.6, world, say);
}
// One who was about to throw it, and now will not: it goes where it stands.
export function dropped(fight, world, say) {
    for (let n = 0; n < 8; n++) {
        const f = Object.values(fight.fighters).find(o => o.bottle && !o.plan);
        if (!f) return;
        f.bottle = false;
        say({ kind: 'signal', at: f.id, text: 'Drops it!' });
        splash(fight, [...f.at], world, say);
    }
}
// Fire at a barricade.
export function smoulder(fight, world, say) {
    for (const k of Object.keys(fight.stage?.works ?? {})) if (fight.stage.works[k].k === 'crate') { const c = cellOf(k); if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(d => fight.stage.fire[keyOf([c[0] + d[0], c[1] + d[1]])])) wear(fight, c, 4, world, say, { by: 'fire', way: [0, 0] }); }
}

// — waves —
export const moreToCome = (fight) => (fight.stage?.waves?.length ?? 0) > 0;
export function waves(fight, world, say) {
    const S = fight.stage;
    if (!S?.waves?.length) return;
    if (S.came && !up(fight).some(f => f.side === 'them')) S.waves[0].round = Math.min(S.waves[0].round, fight.round + 1);
    while (S.waves.length && S.waves[0].round <= fight.round) {
        const w = S.waves.shift(), ids = [];
        for (const f of w.fighters) {
            let at = null;
            for (let r = 0; r < 5 && !at; r++) for (let dx = -r; dx <= r && !at; dx++) for (let dz = -r; dz <= r && !at; dz++) { const c = [f.at[0] + dx, f.at[1] + dz]; if (Math.max(Math.abs(dx), Math.abs(dz)) === r && openFor(fight, c, undefined, world)) at = c; }
            fight.fighters[f.id] = { ...f, at: at ?? f.at }; fight.order.push(f.id); ids.push(f.id);
        }
        S.came = true;
        say({ kind: 'arrived', ids, left: S.waves.length });
    }
}
// The way there as if one had all day, round what stands about: → the furthest square of it that can be got to now, or
// what is in the way (`wall`). reach: combat.js reachOf, for so many points.
export function wayIn(fight, me, prey, reach) {
    const all = reach(80), near = (r) => far(r.at, prey.at);
    let goal = null;
    for (const r of all.values()) if (!goal || near(r) < near(goal) - 1e-6 || (Math.abs(near(r) - near(goal)) < 1e-6 && r.cost < goal.cost)) goal = r;
    if (!goal) return null;
    const path = [];
    for (let r = goal; r?.from != null; r = all.get(r.from)) path.unshift(r);
    const shut = near(goal) > 1.5;
    let wall = null;
    if (shut) for (const [k, w] of Object.entries(fight.stage.works)) if (SOLID.has(w.k)) { const c = cellOf(k); if (far(c, goal.at) <= 1.5 && (!wall || far(c, prey.at) < far(wall, prey.at))) wall = c; }
    return { path, wall, goal: goal.at };
}
