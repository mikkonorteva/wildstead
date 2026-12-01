// The meadow, worked and burnt (Mikko 29.11.2026): mown with a sickle (or a machete) for hay, and set alight with a
// torch — and the fire going where the grass takes it: fast through the long dry drifts of hay, slowly through what
// is green and damp, not at all over the water, the lane, a bed, or what was mown (a firebreak). What was mown or
// burnt grows again in a day.
//
// Nothing of a fire is sent to anyone. Each keeps what they did in their own part of the register — `mown`: the square
// metres they cut, `blaze`: where they set fire and when — and the fire that follows from a spark is worked out from
// that alone, the same for everyone who looks (the grass, the wet and the dry of the land, the rain by the clock).
// Rules only: nothing here knows about the screen.
//
//   mown:  [[x, z, at], …]   whole metres, the newest MEADOW.mown kept     blaze: [[x, z, at], …]  the newest MEADOW.blazes
//   soundCells(raw, most)                    → kept sound
//   mowArea([x, z])                          → the square metres one stroke of a sickle takes: [[x, z], …] (3 × 3)
//   mowing(mine, cells, now)                 → one's own mown, with those cut now
//   whyNotMow([x, z], world) · whyNotBurn([x, z], world)
//       world: { from: [x, z], grass(x, z), gone: Set 'x,z' (mown, burnt — nothing to cut or to burn), rain, tool }
//   spreadOf([x, z, at], env)                → Map 'x,z' → { t: seconds after the spark it catches, burn: seconds it burns }
//       env: { grass(x, z), wet(x, z), hay(x, z), gone: Set, rainAt(ms) }
//   fireNow(everyone's blazes, env, now)     → { burning: [[x, z, how far through 0…1]], burnt: Set 'x,z' }
//   cutNow(everyone's mown, now)             → Set 'x,z': mown, and not grown again yet
export const MEADOW = { regrow: 24 * 3600000, mown: 400, blazes: 8, reach: 3.5, step: 0.9, burn: 12, radius: 16, cells: 1600, longest: 300 };   // step: seconds a metre of it takes to catch, at the most ordinary (green: ~2.5 s; hay: ~0.5 s)

const key = (x, z) => `${x},${z}`;
const hash = (x, z, s) => { let h = Math.imul(x | 0, 73856093) ^ Math.imul(z | 0, 19349663) ^ Math.imul(s | 0, 83492791); h = Math.imul(h ^ (h >>> 13), 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };

export function soundCells(raw, most) {
    if (!Array.isArray(raw)) return [];
    const by = new Map();
    for (const e of raw) {
        if (!Array.isArray(e) || !Number.isInteger(e[0]) || !Number.isInteger(e[1]) || !Number.isFinite(e[2]) || e[2] <= 0 || Math.abs(e[0]) > 4000 || Math.abs(e[1]) > 4000) continue;
        const k = key(e[0], e[1]);
        if (!by.has(k) || by.get(k)[2] < e[2]) by.set(k, [e[0], e[1], e[2]]);
    }
    return [...by.values()].sort((a, b) => b[2] - a[2]).slice(0, most);
}
export const mowArea = ([x, z]) => { const out = []; for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) out.push([x + dx, z + dz]); return out; };
export function mowing(mine, cells, now = Date.now()) {
    return soundCells([...cells.map(([x, z]) => [x, z, now]), ...soundCells(mine, MEADOW.mown)], MEADOW.mown);
}
export function cutNow(everyone, now = Date.now()) {
    const out = new Set();
    for (const list of everyone) for (const [x, z, at] of soundCells(list, MEADOW.mown)) if (now - at < MEADOW.regrow && at <= now + 60000) out.add(key(x, z));
    return out;
}
const far = ([x, z], from) => Math.hypot(x + 0.5 - from[0], z + 0.5 - from[1]);
export function whyNotMow(cell, world) {
    if (world.tool === false) return 'It wants a sickle — or a machete.';
    if (world.from && far(cell, world.from) > MEADOW.reach) return 'Too far: cut where you stand.';
    if (!mowArea(cell).some(([x, z]) => world.grass(x + 0.5, z + 0.5) && !world.gone.has(key(x, z)))) return 'Nothing there to cut.';
    return null;
}
export function whyNotBurn(cell, world) {
    if (world.tool === false) return 'It wants a torch.';
    if (world.from && far(cell, world.from) > MEADOW.reach) return 'Too far: put the torch to it where you stand.';
    if (world.rain) return 'Too wet to catch: the rain would have it out at once.';
    if (!world.grass(cell[0] + 0.5, cell[1] + 0.5) || world.gone.has(key(cell[0], cell[1]))) return 'Nothing there that will burn.';
    return null;
}

// Where a spark goes: the moment each square metre round it catches, worked out as the shortest time across the grass
// (each step across a metre the slower for the damp, the quicker for the hay, and a little different for each, so that
// the edge of it is ragged) — no further than so far, nor for longer than so long; and not on from where the rain
// has come on by then.
const spreads = new Map();
export function spreadOf([sx, sz, at], env) {
    const id = `${sx},${sz},${at},${env.gone.size}`;   // (what was cut since is a firebreak too: worked out again)
    if (spreads.has(id)) return spreads.get(id);
    const burns = (x, z) => env.grass(x + 0.5, z + 0.5) && !env.gone.has(key(x, z)) && env.wet(x + 0.5, z + 0.5) < 0.75;
    const out = new Map();
    if (burns(sx, sz)) {
        const best = new Map([[key(sx, sz), 0]]), heap = [[0, sx, sz]];
        const push = (e) => { heap.push(e); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
        const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
        while (heap.length && out.size < MEADOW.cells) {
            const [t, x, z] = pop(), k = key(x, z);
            if (out.has(k) || t > best.get(k)) continue;
            const hay = env.hay(x + 0.5, z + 0.5), wet = env.wet(x + 0.5, z + 0.5);
            out.set(k, { t, burn: MEADOW.burn * (0.6 + 0.9 * hay) * (0.8 + 0.4 * hash(x, z, 7)) });
            if (env.rainAt(at + t * 1000)) continue;   // (the rain has come: it goes no further from here)
            for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
                if (!dx && !dz) continue;
                const nx = x + dx, nz = z + dz, nk = key(nx, nz);
                if (out.has(nk) || Math.hypot(nx - sx, nz - sz) > MEADOW.radius || !burns(nx, nz)) continue;
                if (dx && dz && !burns(x + dx, z) && !burns(x, z + dz)) continue;   // (not across a corner of what does not burn)
                const step = MEADOW.step * (dx && dz ? 1.414 : 1) * (1 + 2 * wet) / (0.5 + 1.5 * hay) * (0.75 + 0.5 * hash(nx, nz, at % 997));
                const nt = t + step;
                if (nt > MEADOW.longest || nt >= (best.get(nk) ?? Infinity)) continue;
                best.set(nk, nt); push([nt, nx, nz]);
            }
        }
    }
    if (spreads.size > 64) spreads.delete(spreads.keys().next().value);
    spreads.set(id, out);
    return out;
}
export function fireNow(everyone, env, now = Date.now()) {
    const burning = [], burnt = new Set(), seen = new Set();
    for (const list of everyone) for (const b of soundCells(list, MEADOW.blazes)) {
        const since = (now - b[2]) / 1000;
        if (since < 0 || now - b[2] > MEADOW.regrow) continue;
        for (const [k, c] of spreadOf(b, env)) {
            if (since < c.t || seen.has(k)) continue;
            if (since < c.t + c.burn) { const [x, z] = k.split(',').map(Number); burning.push([x, z, (since - c.t) / c.burn]); seen.add(k); }
            else burnt.add(k);
        }
    }
    for (const [x, z] of burning) burnt.delete(key(x, z));
    return { burning, burnt };
}
