// The heavy weapons in a fight (Mikko 26.12.2026: "meillä on myös raskaita aseita joita voi hyödyntää saarilla"): lent
// to one for the one fight, never kept — so many of each, for all of us in it together. Rules and numbers only, as
// stage.js, whose blasts, throws and fires these are; combat.js asks this for them.
//
// None of them is a matter of luck: what is in the squares shown is hit. What they ask is where, and when —
//   rocket     straight there, if nothing is between; a blast. Not at one's own feet.
//   mortar     over whatever is between, and down where it was said AS THE NEXT ROUND BEGINS: for what stands still, or will come there
//   airstrike  the same, along a line away from one: long and narrow
//   railgun    a line, through all that stands in it — and through walls
//   emp        machines only: hurts them, and they miss their next turn (what they were about to do is off)
//   gravity    all of them about it drawn together, into one heap — for something else to be done with
//   c4         stuck to the ground near one, and set off when one likes (all of them at once)
//   sentry     stood near one: it fires at the nearest of them as each round begins, for so many rounds
//
// fight.stage.kit = [{ id, left }], .coming = [{ weapon, at, cells }], .charges = [{ id, at }], .guns = [{ id, at, left }]
//   HEAVIES · kitOf({ rocket: 2, … }) → kit
//   cellsOf(me, id, to) → the squares it would do something in: [[x, z], …]
//   heavyWhy(fight, me, id, to, world) → why not, or null
//   heavy(fight, me, action, world, say) · detonate(fight, me, world, say) → null or { refused }
//   heavyRound(fight, world, say): as a round begins — what was sent for lands, what stands by one fires
import { harm, throwOne, light, falls, goesUp, wayOf, crossed } from './stage.js';
import { blastOn, shatter, splash, burst } from './works.js';

export const HEAVIES = {
    rocket: { name: 'Rocket launcher', ap: 5, range: 22, least: 4, sight: true, reach: 2.6, dmg: [11, 16], near: 2, far: 2, does: 'a blast where you point' },
    grenade: { name: 'Grenade', ap: 3, range: 9, least: 2, reach: 2.3, dmg: [9, 13], near: 2, far: 3, power: 20, does: 'over whatever is between, and off as it lands' },
    bottle: { name: 'Fire bottle', ap: 3, range: 9, least: 2, reach: 1.1, does: 'burns where it breaks, and along a trench' },
    mortar: { name: 'Mortar', ap: 3, range: 15, least: 4, reach: 2.3, dmg: [20, 26], near: 2, far: 1, later: true, does: 'over walls, down as the next round begins' },
    airstrike: { name: 'Airstrike', ap: 4, range: 26, least: 4, long: 6, wide: 1.6, dmg: [22, 30], near: 0, far: 2, later: true, does: 'a long line of it, as the next round begins' },
    railgun: { name: 'Railgun', ap: 5, range: 28, least: 1, line: true, dmg: [16, 22], does: 'through everything in a line, walls too' },
    emp: { name: 'EMP', ap: 3, range: 16, least: 0, reach: 5.6, dmg: [10, 14], does: 'machines only: hurt, and off for a turn' },
    gravity: { name: 'Gravity well', ap: 3, range: 18, least: 0, reach: 6.4, does: 'draws all of them into one heap' },
    c4: { name: 'C4', ap: 2, range: 6, least: 0, reach: 3.2, dmg: [15, 21], near: 2, far: 2, does: 'set it now, set it off when you like' },
    sentry: { name: 'Sentry', ap: 4, range: 4, least: 1, sees: 12, dmg: [5, 8], shots: 2, rounds: 6, does: 'stands and fires by itself, each round' },
};
export const SET_OFF = 1;   // the points it costs to set the charges off
export const MACHINES = new Set(['drone', 'turret', 'strider']);
const keyOf = (c) => `${c[0]},${c[1]}`, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const between = ([lo, hi], rand) => lo + Math.floor(rand() * (hi - lo + 1));
const up = (fight) => Object.values(fight.fighters).filter(f => !f.down);
export const kitOf = (kit) => Object.entries(kit).map(([id, left]) => ({ id, left }));

const round = (at, reach) => { const out = []; for (let dx = -Math.ceil(reach); dx <= reach; dx++) for (let dz = -Math.ceil(reach); dz <= reach; dz++) if (Math.hypot(dx, dz) <= reach) out.push([at[0] + dx, at[1] + dz]); return out; };
// the squares a line from one square toward another goes through, so far (not the first); stop(cell): where it ends
export function lineOf(from, to, long, stop = null) {
    const l = far(from, to) || 1, d = [(to[0] - from[0]) / l, (to[1] - from[1]) / l], out = [], had = new Set([keyOf(from)]);
    for (let t = 0; t <= long; t += 0.25) {
        const c = [Math.floor(from[0] + 0.5 + d[0] * t), Math.floor(from[1] + 0.5 + d[1] * t)];
        if (had.has(keyOf(c))) continue;
        if (stop?.(c)) break;
        had.add(keyOf(c)); out.push(c);
    }
    return out;
}
export function cellsOf(me, id, to) {
    const w = HEAVIES[id];
    if (w.line) return lineOf(me.at, to, w.range);
    if (w.long) {
        const l = far(me.at, to) || 1, d = [(to[0] - me.at[0]) / l, (to[1] - me.at[1]) / l], R = Math.ceil(w.long + 1);
        return round(to, R * 1.2).filter(([x, z]) => { const dx = x - to[0], dz = z - to[1]; return Math.abs(dx * d[0] + dz * d[1]) <= w.long && Math.abs(-dx * d[1] + dz * d[0]) <= w.wide; });
    }
    return id === 'sentry' ? [to] : round(to, w.reach);
}
export function heavyWhy(fight, me, id, to, { blocked, clear }) {
    const w = HEAVIES[id], k = fight.stage?.kit?.find(o => o.id === id), d = far(me.at, to);
    if (!w || !k) return 'nobody';
    if (!(k.left > 0)) return 'none left';
    if (me.ap < w.ap) return 'not enough points';
    if (d < w.least) return 'too close';
    if (!w.line && d > w.range) return 'out of range';
    if (w.sight && !clear(me.at, to)) return 'no clear shot';
    if (id === 'sentry' && (blocked(to[0], to[1]) || up(fight).some(f => keyOf(f.at) === keyOf(to)) || [...fight.stage.barrels, ...fight.stage.snags, ...fight.stage.guns].some(o => keyOf(o.at) === keyOf(to)))) return 'no room';
    return null;
}

// A blast of one of them: all in the squares hurt, once, and thrown from the nearest place it goes off at.
function blast(fight, places, cells, w, weapon, world, say) {
    const S = fight.stage, inIt = new Set(cells.map(keyOf)), nearest = (at) => places.reduce((a, b) => (far(b, at) < far(a, at) ? b : a));
    for (const [i, c] of places.entries()) say({ kind: 'blast', cell: c, reach: w.reach ?? 2.2, weapon, n: i });
    for (const f of up(fight)) {
        if (!inIt.has(keyOf(f.at))) continue;
        const c = nearest(f.at), d = far(c, f.at);
        blastOn(fight, c, f, between(w.dmg, world.rand) + (w.near ? Math.round(Math.max(0, w.reach - d) * w.near) : 0), w.far, world, say);
    }
    for (const c of places) shatter(fight, c, w.reach ?? 2.2, w.power ?? 26, world, say);
    for (const o of [...S.bombs ?? []]) if (inIt.has(keyOf(o.at))) burst(fight, o, world, say);
    for (const c of places) light(fight, c, 1.6, world, say);
    for (const s of [...S.snags]) if (inIt.has(keyOf(s.at))) falls(fight, s, wayOf(nearest(s.at), s.at), world, say);
    for (const o of [...S.barrels]) if (inIt.has(keyOf(o.at))) goesUp(fight, o.id, world, say);
    const more = S.charges.filter(o => inIt.has(keyOf(o.at)));   // (a charge it reaches goes off with it)
    S.charges = S.charges.filter(o => !more.includes(o));
    for (const o of more) blast(fight, [o.at], round(o.at, HEAVIES.c4.reach), HEAVIES.c4, 'c4', world, say);
}
// All near it drawn in, the nearest first, a square at a time, until something is in the way.
function pull(fight, to, w, world, say) {
    say({ kind: 'pulled', cell: to, reach: w.reach });
    const S = fight.stage, things = new Set([...S.barrels, ...S.snags, ...S.guns].map(o => keyOf(o.at)));
    for (const f of up(fight).filter(f => f.side === 'them' && !f.fixed && f.kind !== 'strider' && far(f.at, to) <= w.reach).sort((a, b) => far(a.at, to) - far(b.at, to))) {
        const steps = [], was = f.at;
        for (let n = 0; n < (f.kind === 'great' ? 3 : 6) && keyOf(f.at) !== keyOf(to); n++) {
            const d = wayOf(f.at, to), ways = [d, [d[0], 0], [0, d[1]]].filter(v => v[0] || v[1]).map(v => [f.at[0] + v[0], f.at[1] + v[1]]);
            const c = ways.find(c => far(c, to) < far(f.at, to) && !things.has(keyOf(c)) && !world.blocked(c[0], c[1], f.at) && !up(fight).some(o => o !== f && keyOf(o.at) === keyOf(c)));
            if (!c) break;
            f.at = c; steps.push(c);
        }
        f.plan = null;
        if (!steps.length) continue;
        say({ kind: 'thrown', at: f.id, from: was, steps, into: null, by: 'pull' });
        crossed(fight, f, steps, world, say);
    }
}
const strikes = (me, to) => { const w = HEAVIES.airstrike, l = far(me, to) || 1, d = [(to[0] - me[0]) / l, (to[1] - me[1]) / l]; return [-1, -0.33, 0.33, 1].map(t => [Math.round(to[0] + d[0] * t * (w.long - 1.5)), Math.round(to[1] + d[1] * t * (w.long - 1.5))]); };

export function heavy(fight, me, { weapon: id, to }, world, say) {
    const why = heavyWhy(fight, me, id, to, world);
    if (why) return { refused: why };
    const S = fight.stage, w = HEAVIES[id], cells = cellsOf(me, id, to);
    me.ap -= w.ap; S.kit.find(o => o.id === id).left--; S.count = (S.count ?? 0) + 1;
    say({ kind: 'heavy', who: me.id, weapon: id, from: [...me.at], to, cells: w.line ? cells : undefined });
    if (w.later) { S.coming.push({ weapon: id, at: to, cells, places: id === 'airstrike' ? strikes(me.at, to) : [to] }); say({ kind: 'called', weapon: id, cells }); }
    else if (id === 'bottle') splash(fight, to, world, say);
    else if (id === 'rocket' || id === 'grenade') blast(fight, [to], cells, w, id, world, say);
    else if (id === 'railgun') {
        const inIt = new Set(cells.map(keyOf));
        for (const f of up(fight).filter(f => f.id !== me.id && inIt.has(keyOf(f.at))).sort((a, b) => far(a.at, me.at) - far(b.at, me.at))) harm(fight, f, between(w.dmg, world.rand), 'rail', say);
        for (const b of [...S.barrels]) if (inIt.has(keyOf(b.at))) goesUp(fight, b.id, world, say);
    } else if (id === 'emp') {
        say({ kind: 'shock', cell: to, reach: w.reach });
        for (const f of up(fight)) if (MACHINES.has(f.kind) && far(f.at, to) <= w.reach) { harm(fight, f, between(w.dmg, world.rand), 'shock', say); if (!f.down) { f.stun = 1; f.plan = null; say({ kind: 'stunned', at: f.id }); } }
    } else if (id === 'gravity') pull(fight, to, w, world, say);
    else if (id === 'c4') { S.charges.push({ id: `c${S.count}`, at: to }); say({ kind: 'set', weapon: id }); }
    else if (id === 'sentry') { S.guns.push({ id: `g${S.count}`, at: to, left: w.rounds }); say({ kind: 'set', weapon: id }); }
    return null;
}
export function detonate(fight, me, world, say) {
    const S = fight.stage;
    if (!S?.charges?.length) return { refused: 'nobody' };
    if (me.ap < SET_OFF) return { refused: 'not enough points' };
    me.ap -= SET_OFF;
    say({ kind: 'detonated', who: me.id });
    const all = S.charges; S.charges = [];
    for (const o of all) blast(fight, [o.at], round(o.at, HEAVIES.c4.reach), HEAVIES.c4, 'c4', world, say);
    return null;
}
export function heavyRound(fight, world, say) {
    const S = fight.stage;
    if (!S?.coming) return;
    const land = S.coming; S.coming = [];
    for (const o of land) { say({ kind: 'lands', weapon: o.weapon, places: o.places }); blast(fight, o.places, o.cells, HEAVIES[o.weapon], o.weapon, world, say); }
    const w = HEAVIES.sentry;
    for (const g of S.guns) {
        for (let n = 0; n < w.shots; n++) {
            const f = up(fight).filter(f => f.side === 'them' && far(f.at, g.at) <= w.sees && world.clear(g.at, f.at)).sort((a, b) => far(a.at, g.at) - far(b.at, g.at))[0];
            if (!f) break;
            say({ kind: 'gunned', gun: g.id, cell: g.at, at: f.id });
            harm(fight, f, between(w.dmg, world.rand), 'gun', say);
        }
        g.left--;
    }
    if (S.guns.some(g => g.left <= 0)) { S.guns = S.guns.filter(g => g.left > 0); say({ kind: 'spent' }); }
}
