// Homesteads (Mikko 30.11.2026: "pelaajalla voi olla paikka kylässä ja maastossa. ei ole siis pakko laittaa taloa
// kylään ollenkaan. esim jos kaikki kylät ovat täynnä"): ground of one's own out past the houses — twenty metres
// square, staked at its corners — where one digs, builds and tills as one likes, and nobody else does. One each, kept
// on one's part of the register (claim: [x, z, when] — its middle, in whole metres). Not over the village's own: its
// plots, its lane, its landmarks, the water (what grows wild inside it — berries, deadwood — is one's own to gather) — nor over another's ground, nor too near it.
// Rules only.
//
//   CLAIM                          { size, gap }
//   rectOf([x, z], size)           → { x0, z0, x1, z1 } the ground of a claim whose middle is there (size: its side, CLAIM.sizes)
//   soundClaim(raw, bounds)        → [x, z, at] | null — what was kept, made sound (bounds: the land, terrain.js LAND)
//   claimsOf(people)               → [{ owner, name, at: [x, z], rect }] — people: [[owner, name, data], …]
//   claimAt(claims, x, z)          → the claim a place is on, or null
//   whyNotClaim([x, z], world)     → why not, or null: it may be claimed (by world.owner; their own old claim is no bar)
//     world: { bounds, plots: [{ outline }], lane: [[x, z], …], landmarks: [{ outline }],
//              water(x, z) → bool, claims, owner }
import { ISLE } from './place.js';
export const CLAIM = ISLE ? { size: 16, gap: 2, sizes: [16, 20, 24], cost: { 20: 40, 24: 90 } } : { size: 20, gap: 3, sizes: [20, 30, 40, 50, 60], cost: { 30: 40, 40: 90, 50: 180, 60: 360 } };   // (grown a step at a time, for coins: Mikko 30.11.2026 "omaa tonttia pitäisi pystyä laajentamaan")

const inside = (o, x, z) => { let is = false; for (let p = 0, q = o.length - 1; p < o.length; q = p++) { const a = o[p], c = o[q]; if ((a[1] > z) !== (c[1] > z) && x < a[0] + ((z - a[1]) / (c[1] - a[1])) * (c[0] - a[0])) is = !is; } return is; };
const toLine = (x, z, a, b) => { const ex = b[0] - a[0], ez = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(x - a[0] - ex * u, z - a[1] - ez * u); };
const toOutline = (o, x, z) => (inside(o, x, z) ? 0 : o.reduce((best, a, i) => Math.min(best, toLine(x, z, a, o[(i + 1) % o.length])), Infinity));

export const rectOf = ([x, z], size = CLAIM.size) => ({ x0: x - size / 2, z0: z - size / 2, x1: x + size / 2, z1: z + size / 2 });
export function soundClaim(raw, bounds) {
    if (!Array.isArray(raw) || !Number.isInteger(raw[0]) || !Number.isInteger(raw[1])) return null;
    const size = CLAIM.sizes.includes(raw[3]) ? raw[3] : CLAIM.size, r = rectOf(raw, size);
    if (bounds && (r.x0 < bounds.x0 || r.z0 < bounds.z0 || r.x1 > bounds.x0 + bounds.wide || r.z1 > bounds.z0 + bounds.deep)) return null;
    return [raw[0], raw[1], Number.isFinite(raw[2]) ? raw[2] : 0, size];
}
export function claimsOf(people, bounds = null) {
    const out = [];
    for (const [owner, name, data] of people) { const c = soundClaim(data?.claim, bounds); if (c) out.push({ owner, name, at: [c[0], c[1]], when: c[2], size: c[3], rect: rectOf(c, c[3]) }); }
    return out.sort((a, b) => a.when - b.when);   // (two over the same ground: the first to stake it has it)
}
export const claimAt = (claims, x, z) => claims.find(c => x >= c.rect.x0 && x < c.rect.x1 && z >= c.rect.z0 && z < c.rect.z1) ?? null;
export function whyNotClaim([x, z], world, size = CLAIM.size) {
    const r = rectOf([x, z], size), b = world.bounds;
    if (b && (r.x0 < b.x0 + 1 || r.z0 < b.z0 + 1 || r.x1 > b.x0 + b.wide - 1 || r.z1 > b.z0 + b.deep - 1)) return 'Too near the edge of the land the village holds: further in.';
    for (const c of world.claims ?? []) {
        if (c.owner === world.owner) continue;
        if (r.x0 < c.rect.x1 + CLAIM.gap && r.x1 > c.rect.x0 - CLAIM.gap && r.z0 < c.rect.z1 + CLAIM.gap && r.z1 > c.rect.z0 - CLAIM.gap) return ISLE ? `Too near ${c.name}’s place.` : `Too near ${c.name}'s homestead.`;
    }
    // the ground itself, every two metres of it and its edges
    for (let px = r.x0; px <= r.x1; px += 2) for (let pz = r.z0; pz <= r.z1; pz += 2) {
        if (world.water?.(px, pz)) return 'Not over the water.';
        for (const p of world.plots ?? []) if (toOutline(p.outline, px, pz) < 2) return 'Not over a plot: that ground is the village’s.';
        for (let i = 0; i + 1 < (world.lane ?? []).length; i++) if (toLine(px, pz, world.lane[i], world.lane[i + 1]) < 5) return 'Not across the lane.';
        for (const l of world.landmarks ?? []) if (toOutline(l.outline, px, pz) < 3) return 'Too near one of the village’s own places.';
        const kept = world.common?.(px, pz); if (kept) return kept;   // (what is everyone's, where the place says: isle/isle.js)
        if (world.settled && world.settled(px, pz) < 4) return 'Not there: that is another village’s, or the way between.';
    }
    return null;
}
