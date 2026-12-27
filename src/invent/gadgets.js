// What an invention (inventions.js) does in a fight. Rules only, as works.js; a fight needs no stage for them.
//
//   · THE SCARECROW stands on a square a few steps off. Whoever is not much nearer to somebody else goes for it. Once a fight.
//   · FOG over a few squares, till the round after next: who is in it is not seen from more than a step off, and
//     shoots worse out of it. Once a fight.
//   · THE BOOTS: over whatever is in the way, to a square a few steps off — out of a hook too. Once a turn.
//
//   fighter.kit = [ids] · fighter.used = [ids] · fight.fog = [{ at, left }] · a scarecrow is a fighter on our side, out of the order
import { inTheWay } from '../stage.js';
import { solidAt } from '../works.js';

export const GADGETS = {
    'inv.scarecrow': { ap: 2, far: 4, hp: 16, once: true, name: 'Scarecrow', does: 'They go for it before they go for you' },
    'inv.fog': { ap: 2, far: 5, reach: 2.6, rounds: 2, once: true, name: 'Fog', does: 'Whoever is in it is not found, except from beside' },
    'inv.boots': { ap: 3, far: 4, name: 'Spring boots', does: 'A leap over walls and over them, once a turn' },
};
export const LURE = 7, MIST = 20;   // how much nearer than it is the scarecrow seems, squares; how much worse one shoots out of a fog
const keyOf = (c) => `${c[0]},${c[1]}`, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const inFog = (fight, c) => (fight.fog ?? []).some(g => far(g.at, c) <= GADGETS['inv.fog'].reach);
export const hidden = (fight, c, from) => inFog(fight, c) && far(c, from) > 1.5;
// Whom one of them goes for: the nearest it can see — or null, there is nobody.
export function preyOf(fight, me) {
    return Object.values(fight.fighters).filter(f => f.side !== me.side && !f.down && !hidden(fight, f.at, me.at)).sort((a, b) => (far(a.at, me.at) - (a.decoy ? LURE : 0)) - (far(b.at, me.at) - (b.decoy ? LURE : 0)))[0] ?? null;
}
export const fogCells = (at) => { const out = [], R = GADGETS['inv.fog'].reach, n = Math.ceil(R); for (let x = -n; x <= n; x++) for (let z = -n; z <= n; z++) if (Math.hypot(x, z) <= R) out.push([at[0] + x, at[1] + z]); return out; };
export function gadgetWhy(fight, me, id, to, world) {
    const G = GADGETS[id];
    if (!G || !me.kit?.includes(id)) return 'not carried';
    if (G.once ? me.used?.includes(id) : me.sprung) return G.once ? 'only once' : 'skill spent';
    if (me.ap < G.ap) return 'not enough points';
    if (!Array.isArray(to) || to.length !== 2 || !to.every(Number.isInteger) || far(me.at, to) > G.far + 0.5) return 'too far off';
    if (id === 'inv.fog') return null;
    if (solidAt(fight, to) || inTheWay(fight).has(keyOf(to)) || Object.values(fight.fighters).some(f => !f.down && keyOf(f.at) === keyOf(to)) || world.blocked(to[0], to[1], undefined) || world.pit?.(to[0], to[1])) return 'no room';
    return null;
}
export function gadget(fight, me, { what, to }, world, say, landed) {
    const why = gadgetWhy(fight, me, what, to, world), G = GADGETS[what];
    if (why) return { refused: why };
    me.ap -= G.ap;
    if (G.once) (me.used ??= []).push(what); else me.sprung = true;
    if (what === 'inv.scarecrow') {
        const id = 'crow.' + me.id;
        fight.fighters[id] = { id, name: 'Scarecrow', kind: 'decoy', decoy: true, fixed: true, side: 'us', at: [...to], hp: G.hp, most: G.hp, ap: 0, apMost: 0, seq: 0, might: 0, wits: 0, skill: { melee: 0, aim: 0 }, weapon: 'fists', ammo: null, arms: [], shots: {}, armour: { dt: 0, dr: 0, of: null }, guard: 0, hurt: {}, down: false };
        say({ kind: 'gadget', who: me.id, what, cell: [...to], id });
    } else if (what === 'inv.fog') {
        (fight.fog ??= []).push({ at: [...to], left: G.rounds });
        say({ kind: 'gadget', who: me.id, what, cell: [...to] });
    } else {
        const from = me.at; me.at = [...to]; delete me.pinned;
        say({ kind: 'gadget', who: me.id, what, cell: [...to], from });
        landed([to]);
    }
    return null;
}
// A round on: the fog a round thinner.
export function thins(fight, say) {
    if (!fight.fog?.length) return;
    for (const g of fight.fog) g.left--;
    fight.fog = fight.fog.filter(g => g.left > 0);
    if (!fight.fog.length) say({ kind: 'cleared' });
}
