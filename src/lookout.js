// WHO HAS SEEN ONE, AND WHO HAS HEARD (Mikko 28.12.2026: fight areas "vähemmän lavastettuja … jagged alliance 2 malliksi.
// ihan kyliä", "taistelukelloja pitäisi välttää"). In a village nobody waits for a bell: they have their own doings, and a
// fight is on when one of them has seen one. Those who have not are in it as `unaware`: they go on with what they do, and
// come when they see one, are hurt, hear a shot, or somebody near them calls out. Rules only, as combat.js.
//
//   glance({ at, yaw }, to, { open, running }) → how fast one is noticed from there (1: in a second; 0: not at all)
//       open: whether there is a clear line between the two · yaw: which way they look (sin, cos)
//   stir(fight, events, open(a, b), say)       after each thing done in a fight: who has woken to it → { kind: 'woke', who }
export const SIGHT = { far: 15, near: 2.4, half: 1.15, run: 6.5 };   // metres; half: how far to a side they see, radians; run: running is heard so far behind one
export const NOISE = { shot: 34, blast: 40, call: 8 };

const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function glance({ at, yaw }, to, { open = true, running = false, reach = SIGHT.far, round = false } = {}) {   // reach: how far these see · round: to every side
    const d = far(at, to);
    if (d > reach) return 0;
    if (running && d <= SIGHT.run) return 2;
    if (!open) return 0;
    if (d <= SIGHT.near) return 3;
    const off = Math.atan2(to[0] - at[0], to[1] - at[1]) - yaw;
    return !round && Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) > SIGHT.half ? 0 : 0.4 + 1.9 * (1 - d / reach);
}
export function stir(fight, events, open, say) {
    const up = Object.values(fight.fighters).filter(f => !f.down), dozing = up.filter(f => f.unaware);
    if (!dozing.length) return;
    const loud = [];
    for (const e of events) {
        const by = fight.fighters[e.who];
        if (e.kind === 'blast' && e.cell) loud.push([e.cell, NOISE.blast]);
        if ((e.kind === 'hit' || e.kind === 'missed') && by && !e.parting && (by.own ? by.own.kind === 'shot' : GUNS.has(by.weapon))) loud.push([by.at, NOISE.shot]);
    }
    const wake = (f) => { delete f.unaware; delete f.lies; say({ kind: 'woke', who: f.id }); };
    for (const f of dozing) {
        const sees = !f.lies && up.some(o => o.side !== f.side && glance(f, o.at, { open: open(f.at, o.at) }) > 0);
        if (sees || f.hp < f.most || loud.some(([at, reach]) => far(at, f.at) <= reach)) wake(f);
    }
    const awake = up.filter(f => f.side === dozing[0].side && !f.unaware);
    for (const f of dozing) if (f.unaware && awake.some(o => far(o.at, f.at) <= NOISE.call)) wake(f);
}
const GUNS = new Set(['pistol', 'revolver', 'shotgun', 'rifle', 'smg', 'carbine', 'arclance']);
export const isLoud = (weapon) => GUNS.has(weapon);
