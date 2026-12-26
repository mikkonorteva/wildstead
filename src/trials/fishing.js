// THE FISHING MATCH: ninety seconds, a pond, and a gull with a bucket of its own. The heavier bucket wins.
//   cast: the float goes where one points. A fish that sees it (LURE) comes to it, nibbles, and then bites: now pull.
//   Too early, and it is off; too late, and it has eaten. A large one is frightened by a float that lands on its head.
//   The gull catches a small one now and then. It also comes over and takes the largest out of one's bucket (shoo it).
//   And there is an anvil in its bucket. That can only be taken out while the gull is not beside it.
export const POND = { x: 8, z: 5.2 }, TIME = 90, LURE = 2.5, BITE = 0.85, ANVIL = 90, SHY = 1.5, MY = [-3.4, 6.4], ITS = [3.4, 6.4], AWAY = 5, TAKES = 2.6;
const KG = [1, 1, 2, 2, 2, 3, 3, 4, 5, 7], d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), sum = (l) => l.reduce((a, b) => a + b, 0);
export const inPond = (x, z, m = 0) => (x / (POND.x - m)) ** 2 + (z / (POND.z - m)) ** 2 < 1;
const spawn = (r, id, kg = KG[Math.floor(r() * KG.length)]) => { for (;;) { const x = (r() - 0.5) * 2 * POND.x, z = (r() - 0.5) * 2 * POND.z; if (inPond(x, z, 1)) return { id, x, z, yaw: r() * 6.28, kg, turn: 0, scared: 0 }; } };
export const fresh = (r = Math.random) => ({ on: false, t: TIME, fish: KG.map((kg, i) => spawn(r, i, kg)), next: KG.length, float: null, mine: [], its: [], anvil: true, gull: { mode: 'fish', t: 6 }, raid: 11, over: null });
export const begin = (s, r) => ({ ...fresh(r), on: true });
export const weigh = (s) => ({ mine: sum(s.mine), its: sum(s.its) + (s.anvil ? ANVIL : 0), fish: sum(s.its) });
export function cast(s, x, z) { if (!s.on || !inPond(x, z, 0.3)) return s; return { ...s, float: { x, z, t: 0, fish: null, nibbles: 0, bite: null }, fish: s.fish.map(f => (f.kg >= 4 && d(f, { x, z }) < SHY ? { ...f, scared: 3, yaw: Math.atan2(f.x - x, f.z - z) } : f)) }; }
export function pull(s, r = Math.random) {   // → { s, what: 'caught' | 'early' | 'empty', kg }
    const b = s.float; if (!b) return { s, what: 'none' }; const out = { ...s, float: null }, f = s.fish.find(q => q.id === b.fish);
    if (b.bite !== null && f) return { s: { ...out, mine: [...s.mine, f.kg], fish: [...s.fish.filter(q => q !== f), spawn(r, s.next)], next: s.next + 1 }, what: 'caught', kg: f.kg };
    if (f && d(f, b) < 0.9) return { s: { ...out, fish: s.fish.map(q => (q === f ? { ...q, scared: 3, yaw: q.yaw + Math.PI } : q)) }, what: 'early' };
    return { s: out, what: 'empty' };
}
export const shoo = (s) => (s.gull.mode === 'coming' || s.gull.mode === 'at' ? { ...s, gull: { mode: 'off', t: AWAY } } : s);
export const unwatched = (s) => s.gull.mode !== 'fish';
export const lighten = (s) => (s.anvil && unwatched(s) ? { ...s, anvil: false } : s);
export function step(s, dt, r = Math.random) {   // → { s, events }
    const events = [], b0 = s.float; let float = b0 && { ...b0, t: b0.t + dt };
    if (s.on) { const t = s.t - dt; s = { ...s, t }; if (t <= 0) { const w = weigh(s); return { s: { ...s, t: 0, on: false, float: null, over: w.mine > w.its ? 'won' : 'lost' }, events: ['end'] }; } }
    const fish = s.fish.map(f => {
        f = { ...f, scared: Math.max(0, f.scared - dt), turn: f.turn + (r() - 0.5) * dt * 6 }; f.turn *= 1 - dt * 1.5; let v = 0.55 + (7 - f.kg) * 0.05, yaw = f.yaw;
        const caught = float && float.fish === f.id, sees = float && float.t > 0.6 && !f.scared && float.fish === null && d(f, float) < LURE;
        if (sees) { float.fish = f.id; float.wait = 0; }
        if (caught || sees) {
            const l = d(f, float), to = Math.atan2(float.x - f.x, float.z - f.z); yaw += Math.atan2(Math.sin(to - yaw), Math.cos(to - yaw)) * Math.min(1, dt * 5);
            if (l > 0.45) v = 1.5; else { v = 0; float.wait = (float.wait ?? 0) + dt; if (float.bite !== null) { float.bite += dt; if (float.bite > BITE) { events.push('ate'); float = null; return { ...f, yaw, scared: 4 }; } } else if (float.wait > 0.75) { float.wait = 0; if (float.nibbles >= (float.most ??= Math.floor(r() * 3))) { float.bite = 0; events.push('bite'); } else { float.nibbles++; events.push('nibble'); } } }
        } else { yaw += f.turn * dt; if (f.scared) v = 2.6; if (!inPond(f.x + Math.sin(yaw) * 1.1, f.z + Math.cos(yaw) * 1.1, 0.5)) { const to = Math.atan2(-f.x, -f.z), q = Math.atan2(Math.sin(to - yaw), Math.cos(to - yaw)); yaw += Math.sign(q) * Math.min(Math.abs(q), dt * 3.4); } }
        const x = f.x + Math.sin(yaw) * v * dt, z = f.z + Math.cos(yaw) * v * dt; return inPond(x, z, 0.3) ? { ...f, x, z, yaw } : { ...f, x: f.x * 0.995, z: f.z * 0.995, yaw };
    });
    s = { ...s, fish, float };
    if (s.on) {
        let g = { ...s.gull, t: s.gull.t - dt }; s.raid -= dt;
        if (g.mode === 'fish') { if (s.raid <= 0 && s.mine.length) { g = { mode: 'coming', t: 1.6 }; s.raid = 15; events.push('coming'); } else if (g.t <= 0) { s.its = [...s.its, 1 + Math.floor(r() * 2.4)]; g.t = 5 + r() * 2; events.push('gull'); } }
        else if (g.t <= 0) { if (g.mode === 'coming') g = { mode: 'at', t: TAKES }; else if (g.mode === 'at') { const top = Math.max(...s.mine); if (s.mine.length) { const i = s.mine.indexOf(top); s.mine = s.mine.filter((_, k) => k !== i); s.its = [...s.its, top]; events.push('stolen'); } g = { mode: 'home', t: 1.6 }; } else g = { mode: 'fish', t: 3 }; }
        s.gull = g;
    }
    return { s, events };
}
