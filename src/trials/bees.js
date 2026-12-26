// THE BEES: a swarm on a tree, and its house at the other end of the field. They follow flowers, and nothing else.
//   One has three bulbs. A bulb put in the ground opens after OPEN seconds and stays open until BLOOM; then it is in one's
//   bag again. The bees see so far (SEE). They fly to the nearest open flower that they have not been at, drink, and look
//   for the next; when there is none for PATIENCE seconds, they go back to the tree, and it all begins again.
//   A wild poppy never closes: they stay at it until a new flower of one's own opens close by (CALL).
//   Their house, once they see it, is better than any flower. And nobody should stand in front of them when they fly.
export const FIELD = { x: 11.5, z: 10.5 }, TREE = [-8.6, 8], HIVE = [8.4, -7.8], SEE = 6.4, CALL = 5, FLY = 2.7, OPEN = 2, BLOOM = 16, DRINK = 3.2, PATIENCE = 6, BULBS = 3, STING = 0.85;
export const HEDGES = [[-FIELD.x, 2.4, 3.4, 3.4], [-3.4, -3.4, FIELD.x, -2.4]];   // (x0, z0, x1, z1: one walks round them; they fly over)
export const WILD = [[-6.4, 0.6], [-1, 6.6], [6.4, 1.2], [-6.6, -5.6], [2.2, -7.6]];
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const fresh = () => ({ at: [...TREE], mode: 'tree', to: null, on: null, t: 0, been: [], mine: [], home: false });
export const open = (f) => f.t >= OPEN && f.t < BLOOM;
export const left = (s) => BULBS - s.mine.length;
export function whyNot(s, x, z) {
    if (!left(s)) return 'They are all in the ground. The first one will be back when it has flowered.';
    if (Math.abs(x) > FIELD.x || Math.abs(z) > FIELD.z) return 'It wants to be in the field.';
    if (HEDGES.some(q => x > q[0] - 0.2 && x < q[2] + 0.2 && z > q[1] - 0.2 && z < q[3] + 0.2)) return 'Not in the hedge.';
    if ([...s.mine.map(f => f.at), ...WILD].some(p => d(p, [x, z]) < 1.4)) return 'There is a flower just here already.'; return null;
}
export const plant = (s, x, z) => ({ ...s, mine: [...s.mine, { id: (s.count ?? 0) + 1, at: [x, z], t: 0 }], count: (s.count ?? 0) + 1 });
// What they would go to from where they are: { id, at }, or null
export function wish(s, within = SEE) {
    if (d(s.at, HIVE) < SEE) return { id: 'hive', at: HIVE };
    const all = [...s.mine.filter(open).map(f => ({ id: 'm' + f.id, at: f.at })), ...(within === SEE ? WILD.map((at, i) => ({ id: 'w' + i, at })) : [])].filter(f => !s.been.includes(f.id) && d(s.at, f.at) < within);
    return all.sort((a, b) => d(s.at, a.at) - d(s.at, b.at))[0] ?? null;
}
// One moment of it: → { s, events: ['open', 'off', 'drink', 'back', 'lost', 'sting', 'home'] }
export function step(s, dt, one = null) {
    if (s.home) return { s, events: [] };
    const events = []; s = { ...s, t: s.t + dt, mine: s.mine.map(f => ({ ...f, t: f.t + dt })) };
    for (const f of s.mine) if (f.t >= OPEN && f.t - dt < OPEN) events.push('open');
    const go = (w) => { events.push('off'); s = { ...s, mode: 'fly', to: w, on: null, t: 0 }; }, lose = (why) => { events.push(why); s = { ...s, mode: 'back', to: { id: 'tree', at: TREE }, on: null, been: [], t: 0 }; };
    const gone = s.mine.filter(f => f.t >= BLOOM); if (gone.length) { s.mine = s.mine.filter(f => f.t < BLOOM); events.push('bulb'); if (gone.some(f => s.on === 'm' + f.id)) { s.on = null; s.t = Math.max(s.t, DRINK); } }
    if (s.mode === 'fly' || s.mode === 'back') {
        if (s.mode === 'fly' && one && d(one, s.at) < STING) { lose('sting'); return { s, events }; }
        const l = d(s.at, s.to.at), by = FLY * (s.mode === 'back' ? 1.7 : 1) * dt;
        if (s.mode === 'fly' && s.to.id[0] === 'm' && !s.mine.some(f => 'm' + f.id === s.to.id)) { s.mode = 'look'; s.t = 0; }   // (it closed while they were on their way)
        else if (l <= by) { s.at = [...s.to.at]; if (s.to.id === 'hive') { events.push('home'); return { s: { ...s, mode: 'home', home: true }, events }; } if (s.mode === 'back') { s.mode = 'tree'; s.t = 0; } else { s.mode = 'drink'; s.on = s.to.id; s.been = [...s.been, s.to.id]; s.t = 0; events.push(s.on[0] === 'w' ? 'wild' : 'drink'); } }
        else s.at = [s.at[0] + (s.to.at[0] - s.at[0]) / l * by, s.at[1] + (s.to.at[1] - s.at[1]) / l * by];
    } else if (s.mode === 'tree') { const w = wish(s); if (w && w.id[0] !== 'w') go(w); }
    else if (s.mode === 'drink' && s.on?.[0] === 'w') { const w = d(s.at, HIVE) < SEE ? wish(s) : wish(s, CALL); if (w) go(w); }   // (as long as it takes)
    else if (s.t >= (s.mode === 'look' ? 0.2 : DRINK)) { const w = wish(s); if (w) go(w); else if (s.t > DRINK + PATIENCE) lose('lost'); }
    return { s, events };
}
