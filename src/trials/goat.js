// THE GOAT: its house stands on a ledge, and the goat at the foot of it. It goes by itself; one can only put blocks about.
//   It goes one step up or one step down at a time, and never where it has been.
//   Of what is beside it, it takes the highest. Of those that are as high, the one that is nearer home.
//   When its own door is beside it, it goes in. When there is nowhere left to go, it stays there and says so.
//   walk(pieces) → { path: [[u, v] …], end: 'home' | 'stuck' }     pieces: [[u, v] …], one block each, as high as one likes
export const W = 9, D = 8, HOME = [7, 1], START = [1, 6], BLOCKS = 9;
const GROUND = [
    '000004444',
    '002004444',
    '011000044',
    '000000000',
    '000020010',
    '001000000',
    '000001200',
    '000000000',
].map(r => [...r].map(Number));
export const base = (u, v) => GROUND[v][u], within = (u, v) => u >= 0 && v >= 0 && u < W && v < D, key = (u, v) => v * W + u;
const same = (a, b) => a[0] === b[0] && a[1] === b[1], NEAR = [[0, -1], [1, 0], [-1, 0], [0, 1]];
export function heights(pieces) { const h = GROUND.flat(); for (const [u, v] of pieces) h[key(u, v)]++; return h; }
export const homeward = (u, v) => Math.abs(u - HOME[0]) + Math.abs(v - HOME[1]);
export function next(h, [u, v], been) {   // where it goes from here, or null
    let best = null; const now = h[key(u, v)];
    for (const [a, b] of NEAR) {
        const x = u + a, y = v + b; if (!within(x, y) || been.has(key(x, y))) continue; const n = h[key(x, y)]; if (Math.abs(n - now) > 1) continue;
        if (x === HOME[0] && y === HOME[1]) return [x, y];
        const d = homeward(x, y); if (!best || n > best.n || (n === best.n && d < best.d)) best = { n, d, at: [x, y] };
    }
    return best?.at ?? null;
}
export function walk(pieces) {
    const h = heights(pieces), been = new Set([key(...START)]), path = [START]; let at = START;
    while (!same(at, HOME)) { at = next(h, at, been); if (!at) return { path, end: 'stuck' }; been.add(key(...at)); path.push(at); }
    return { path, end: 'home' };
}
export function whyNot(pieces, at) {
    if (same(at, HOME)) return 'That is its roof. It would not find the door.'; if (same(at, START)) return 'The goat is standing there. It looks at the block, and then at me.';
    if (pieces.length >= BLOCKS) return 'That was the last of them. I can take one back.'; if (heights(pieces)[key(...at)] >= 6) return 'That is high enough for anybody.'; return null;
}
