// What is on a sign: one of the advertisements of a library (ads-data.js, made by tools/ads.mjs), by its ad_index —
// whoever renders the city has their pictures, and needs only the number. A sign is shaped to the picture it
// carries, so that the picture fits it exactly.
//
// Every kind of sign has the kinds of advertisement that fit it (POOLS): over a shop a fascia or a strip, on the
// edge of a canopy a strip, on a board standing out from the wall something tall and narrow, on a hoarding a
// billboard, a panel or a screen, on a vending machine a poster or a lightbox, on a sign on the pavement an A-board.
// Of those, the ones nearest the shape of the room there is; of those, the brand of its tenant where they have one;
// and of those, one by the tenant's number — so that a tenant's signs of a kind carry the same picture, and the same
// every time the city is built. Lanterns, and signs that are nobody's kind, carry none.

import { AD_KINDS, AD_ROWS, AD_BRANDS } from './ads-data.js';

const SIGN = { band: 1, canopy: 2, blade: 3, board: 4, machine: 5, stand: 7 };   // as SIGN in mesh.js
const POOLS = new Map([
    [SIGN.band, ['fascia h l', 'fascia h m', 'strip h m', 'banner v l']],
    [SIGN.canopy, ['strip h m', 'strip h s']],
    [SIGN.blade, ['blade v m', 'banner v l', 'column v l']],
    [SIGN.board, ['billboard h xl', 'billboard h l', 'panel h l', 'screen h m', 'screen v m', 'poster v m']],
    [SIGN.machine, ['poster v m', 'lightbox v m']],
    [SIGN.stand, ['aboard v m', 'banner v m']],
].map(([sign, kinds]) => [sign, AD_ROWS.flatMap((row, index) => kinds.includes(AD_KINDS[row[0]]) ? [{ index, aspect: row[1], brand: row[2] }] : [])]));
// A sign that runs along a front — the band over a shop, the edge of a canopy — keeps its length and has the picture
// in the middle of it, as wide as it is in the picture's shape: what is left either side is the sign's own colour.
// The picture it looks for is no longer than so many times as long as it is high.
const FILLS = new Map([[SIGN.band, 6], [SIGN.canopy, 8]]);
const LEAST = 0.3;   // a sign that would keep less than this of its length or its height for a picture carries none
const NEAR = Math.log(1.3);   // the shapes that are as good as the best: no more than this much further from the room's

const stir = (n) => { let h = Math.imul(n ^ 0x5bd1e995, 0x9E3779B1); h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B); h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35); return (h ^ (h >>> 16)) >>> 0; };
export const brandOf = (tenant) => stir(tenant) % AD_BRANDS.length;

// The advertisement on a sign of a kind (SIGN), whose (a tenant's number, or one of the sign's own), with room for
// one wide × high metres: { index, aspect, wide, high, fill } — the picture's ad_index and shape, how much of the
// room it takes (wide × high, the one of them it does not fill shrunk to the picture's shape) and whether the room
// is a strip that keeps its length (FILLS) — or null when it carries none.
export function adFor(sign, whose, wide, high) {
    const pool = POOLS.get(sign);
    if (!pool?.length || !(wide > 0 && high > 0)) return null;
    const room = wide / high, want = Math.min(room, FILLS.get(sign) ?? Infinity), far = (ad) => Math.abs(Math.log(ad.aspect / want));
    const best = Math.min(...pool.map(far)), near = pool.filter(ad => far(ad) <= best + NEAR + 1e-9);
    const brand = brandOf(whose), own = near.filter(ad => ad.brand === brand), among = own.length ? own : near;
    const ad = among[stir(whose * 8 + sign) % among.length];
    const fill = FILLS.has(sign) && room > ad.aspect;
    const w = room > ad.aspect ? high * ad.aspect : wide, h = room > ad.aspect ? high : wide / ad.aspect;
    if (!fill && Math.min(w / wide, h / high) < LEAST) return null;
    if (fill && h / high < LEAST) return null;
    return { index: ad.index, aspect: ad.aspect, wide: w, high: h, fill };
}
