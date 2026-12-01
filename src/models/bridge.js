// A bridge of the old town over a river (water.js BRIDGES): concrete, gone grey and green, its rails rust. In its own
// space: x along the deck, y up from the path it carries, z across. The path's own surface is its top.
//
//   bridgeModel(bridge) → a kit (kit.js): draw.js makes a group of it
import { kit, rng, shade, mix } from './kit.js';
import { LEVEL } from '../water.js';

const CONCRETE = 0x9a968c, RUST = 0x8a4a2a, STEEL = 0x5b6672, MOSS = 0x5f7440;
export function bridgeModel(g) {
    const k = kit(['solid']), r = rng(Math.round(g.at[0] * 31 + g.at[1] * 17) + 7), L = g.long / 2, H = g.half, c = mix(CONCRETE, MOSS, 0.12);
    k.box(-L, -0.5, -H, L, -0.03, H, c, { top: shade(c, 0.92) });                                   // the deck
    for (const s of [-1, 1]) {
        k.box(-L, -0.62, s * H - 0.2, L, 0.16, s * H + 0.2, shade(c, 0.9), { top: shade(c, 1.04) });  // a kerb along each side, and the beam under it
        const rail = mix(STEEL, RUST, 0.55);
        for (let x = -L + 0.7; x <= L - 0.69; x += (2 * L - 1.4) / Math.max(2, Math.round((2 * L - 1.4) / 2.4))) k.box(x - 0.05, 0.16, s * H - 0.05, x + 0.05, 1.08, s * H + 0.05, shade(rail, 0.9 + r() * 0.2));
        k.box(-L + 0.6, 1.02, s * H - 0.06, L - 0.6, 1.12, s * H + 0.06, rail);
        k.box(-L + 0.6, 0.56, s * H - 0.035, L - 0.6, 0.63, s * H + 0.035, shade(rail, 0.86));
    }
    for (const s of [-1, 1]) k.box(s * L - 1.6, -3.4, -H - 0.45, s * L + 1.6, -0.03, H + 0.45, shade(c, 0.84), { top: shade(c, 0.9) });   // where it sits on each bank
    const piers = Math.max(1, Math.round((2 * L - 8) / 7));
    for (let i = 1; i <= piers; i++) { const x = -L + (2 * L) * i / (piers + 1); k.box(x - 0.4, LEVEL - 3.6, -H + 0.3, x + 0.4, -0.5, H - 0.3, shade(c, 0.8)); k.box(x - 0.55, LEVEL - 0.25, -H + 0.15, x + 0.55, LEVEL + 0.2, H - 0.15, mix(c, MOSS, 0.5)); }   // its piers, green at the waterline
    return k;
}
