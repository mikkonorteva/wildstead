// PEOPLE WITH GUNS (Mikko 28.12.2026: "ihmisvihollisia aseineen … taisteluita pitää vaikeuttaa. nyt pystyn aina
// väistämään"). Nothing they do is painted on the ground beforehand: they shoot when they see one, by the chance that
// anybody has. What helps against them is what one stands behind, being where they do not look, and their nerve.
//   · they go where they hit best and stand safest (so: round to where one's cover does not count)
//   · whom they cannot hit, they throw a grenade at — and the others keep watch for whoever runs from it
//   · with nobody to be seen they come on, each by a side of their own, and keep watch with what they have left
//   · they are people: hurt enough, or left alone with nobody more to come, they put it down (yield) and are out of it
//
//   gunmanTurn(fight, me, prey | null, { reach(), chance(cell), cover(cell, from), fire(cell), more }) → actions
import { GRENADE } from './works.js';

const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), end = { kind: 'end' };
export const NERVE = 0.34;   // what is left of one when one gives up, as a share
const sideOf = (id) => ([...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % 2 ? 1 : -1);
export function yields(fight, me, more) {
    if (!me.people || me.hp >= me.most) return false;
    const left = Object.values(fight.fighters).filter(f => f.side === me.side && !f.down);
    return me.hp <= me.most * (me.nerve ?? NERVE) || (left.length === 1 && !more);
}
export function gunmanTurn(fight, me, prey, { reach, chance, cover, fire = () => false, more = false }) {
    if (yields(fight, me, more)) return [{ kind: 'yield' }, end];
    const w = me.own, bombs = fight.stage?.bombs ?? [], watch = (ap) => (ap >= w.ap ? [{ kind: 'watch' }] : [end]);
    if (!prey) return watch(me.ap);
    const own = Object.values(fight.fighters).filter(f => f.side === me.side && !f.down && f.id !== me.id);
    const falls = bombs.some(b => far(b.at, prey.at) <= GRENADE.reach + 0.3), bad = (c) => fire(c) || bombs.some(b => far(b.at, c) <= GRENADE.reach + 0.3);
    const cells = [...reach().values()].filter(r => !bad(r.at) || r.cost === 0), avg = (w.dmg[0] + w.dmg[1]) / 2 * (w.burst ?? 1);
    // what each square is worth to it: what it would hit from there, whether it is behind something there, how far it is
    let best = null;
    for (const r of cells) {
        const shots = Math.min(3, Math.floor((me.ap - r.cost) / w.ap)); if (!shots) continue;
        const c = chance(r.at); if (!c) continue;
        const d = far(r.at, prey.at), near = w.spread ? Math.max(0.4, 1.15 - 0.6 * d / w.range) : 1;
        const n = shots * c / 100 * avg * near + (cover(r.at, prey.at) ? 2.6 : 0) - (bad(r.at) ? 20 : 0) - r.cost * 0.12 - own.filter(o => far(o.at, r.at) < 2).length * 0.8 - (d < 2.5 && !w.spread ? 2 : 0);
        if (!best || n > best.n) best = { n, r, shots, c };
    }
    const d = far(me.at, prey.at);
    if (me.grenades > 0 && fight.stage?.bombs && !falls && d >= 3.5 && d <= GRENADE.range && (!best || best.c < 46) && !own.some(o => far(o.at, prey.at) <= GRENADE.reach + 0.5)) return [{ kind: 'lob', to: [...prey.at] }, end];
    if (best) {
        const out = best.r.cost ? [{ kind: 'move', to: best.r.at }] : [];
        if (falls && best.c < 62) return [...out, ...watch(me.ap - best.r.cost)];   // (they will have to run from that: it waits for them)
        for (let i = 0; i < best.shots; i++) out.push({ kind: 'attack', target: prey.id, part: 'torso' });
        return [...out, end];
    }
    // nobody to be seen from anywhere it can get to: on, by its own side of them, from one thing to be behind to the next
    const l = d || 1, s = sideOf(me.id) * Math.min(6, d * 0.6), goal = [prey.at[0] - (prey.at[1] - me.at[1]) / l * s, prey.at[1] + (prey.at[0] - me.at[0]) / l * s];
    let on = null;
    for (const r of cells) { if (r.cost > me.ap - (d < 9 ? w.ap : 0)) continue; const n = far(r.at, goal) - (cover(r.at, prey.at) ? 2 : 0) + (bad(r.at) ? 20 : 0); if (!on || n < on.n) on = { n, r }; }
    return on?.r.cost ? [{ kind: 'move', to: on.r.at }, ...watch(me.ap - on.r.cost)] : watch(me.ap);
}
