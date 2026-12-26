// What the home island's people have built of boards: the two bridges over its streams, and the pier the ferry does
// not come to (isle.js DECKS). Each in its own space: x along it, y up, z across; its boards' top at DECK_TOP.
//   boardsModel(deck) → a kit (kit.js): draw.js makes a group of it — 'solid', and 'glow' where a lamp is
//   boardModel() → the ferry's board: a roof, two posts, and a paper on it that says the same as yesterday
import { kit, rng, shade } from './kit.js';
import { DECK_TOP as TOP } from '../water.js';

const BOARD = 0xb08a5e, POST = 0x7f5d3d, ROPE = 0xd9c79a, LAMP = 0xffd98a, IRON = 0x4c5560, PAPER = 0xf4ecd8, ROOF = 0x5f8f8a;
export function boardsModel(g) {
    const k = kit(['solid', 'glow']), r = rng(g.id.length * 97 + 5), L = g.long / 2, H = g.half, pier = g.kind === 'pier';
    for (let x = -L; x < L - 0.05; x += 0.34) { const o = (r() - 0.5) * 0.1; k.box(x + 0.015, TOP - 0.07, -H - 0.06 + o, Math.min(L, x + 0.325), TOP, H + 0.06 + o, shade(BOARD, 0.9 + r() * 0.2)); }
    for (const s of [-1, 1]) k.box(-L, TOP - 0.26, s * (H - 0.18) - 0.07, L, TOP - 0.07, s * (H - 0.18) + 0.07, shade(POST, 0.94));   // the beams under them
    const n = Math.max(1, Math.round(2 * L / (pier ? 3.7 : 2.6)));
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) {
        const x = -L + 0.25 + (2 * L - 0.5) * i / n, up = pier ? 0.42 + r() * 0.1 : 1.02;
        k.rod([x, pier ? -4.5 : -2.6, s * (H + 0.08)], [x, TOP + up, s * (H + 0.08)], pier ? 0.13 : 0.075, shade(POST, 0.9 + r() * 0.18), { n: 7 });
        if (pier && i % 3 === 1) k.rod([x - 0.02, TOP + 0.2, s * (H + 0.08)], [x + 0.02, TOP + 0.3, s * (H + 0.08)], 0.17, ROPE, { n: 7 });
    }
    if (!pier) for (const s of [-1, 1]) for (const y of [0.94, 0.5]) k.box(-L + 0.2, TOP + y - 0.045, s * (H + 0.08) - 0.04, L - 0.2, TOP + y + 0.045, s * (H + 0.08) + 0.04, shade(BOARD, 0.86));
    if (pier) for (const [x, s] of [[-L + 1.2, 1], [L - 0.6, -1]]) {   // a lamp at either end
        const z = s * (H + 0.08);
        k.rod([x, TOP, z], [x, TOP + 2.3, z], 0.06, POST, { n: 6 });
        k.box(x - 0.13, TOP + 2.62, z - 0.13, x + 0.13, TOP + 2.7, z + 0.13, IRON); k.box(x - 0.1, TOP + 2.28, z - 0.1, x + 0.1, TOP + 2.34, z + 0.1, IRON);
        k.on('glow', () => k.box(x - 0.08, TOP + 2.35, z - 0.08, x + 0.08, TOP + 2.61, z + 0.08, LAMP));
    }
    return k;
}
export function boardModel() {
    const k = kit(['solid']);
    for (const x of [-0.95, 0.95]) k.rod([x, -0.2, 0], [x, 2.15, 0], 0.07, POST, { n: 7 });
    k.box(-0.9, 0.95, -0.04, 0.9, 1.95, 0.04, shade(BOARD, 0.92));
    for (const s of [-1, 1]) k.quad([-1.2, 2.45, 0], [1.2, 2.45, 0], [1.2, 2.1, s * 0.42], [-1.2, 2.1, s * 0.42], shade(ROOF, s > 0 ? 1 : 0.88));
    for (const [x, y, w, h] of [[-0.62, 1.2, 0.5, 0.62], [0.02, 1.34, 0.36, 0.46], [0.5, 1.15, 0.3, 0.4]]) for (const s of [-1, 1]) k.box(x, y, s * 0.05 - 0.008, x + w, y + h, s * 0.05 + 0.008, PAPER);
    return k;
}
