// Fields: ground one has tilled, and what one grows in it. Rules and data only — nothing here knows about the screen
// or three.js (models/crops.js draws a bed and what stands in it, main.js lets one till, sow and reap).
//
// A field is made a bed at a time: a bed is one square metre of the land (a cell, as a spade cuts it), turned with a
// hoe. A crop is its own seed: one turnip in the ground is two or three out of it, by and by. What stands in a bed
// grows by the clock — the same for everyone looking at it, whether or not its owner is here — and waits when ripe.
//
// Kept as pieces and houses are: each person's own beds in their own part of the register (the key `fields`), so
// nobody reaps another's, and what one grows is one's own to eat, give or sell.
//   fields: [[x, z, crop id | null, when sown (ms) | 0], …]   x, z: the cell's lowest corner; at most MOST a person
//
//   CROPS[id] → { hours: from seed to ripe, gives: [fewest, most] }   (the thing itself: things.js, family 'crop')
//   soundFields(raw) → the beds as kept, made sound
//   stageOf(bed, now) → null (bare) | { crop, part: 0…1, stage: 0 sown · 1 up · 2 growing · 3 ripe, ripe, left: ms }
//   whyNotTill(cell, world) → why a bed cannot be made there, or null
//   whyNotSow(cell, crop, world) → why that cannot be sown there, or null
//   tilled / sown / cleared / untilled(fields, cell, …) → the beds after it
//   reaped(fields, cells, now, level) → { fields, got: { crop: n }, beds: how many } — what is ripe among those cells
import { EDGE } from './placing.js';

export const MOST = 24, REACH = 6;   // beds a person; how far from oneself one works the ground, metres
const HOUR = 3600000;
export const CROPS = {
    radish: { hours: 1 / 6, gives: [2, 3] },   // (ten minutes: the first thing anyone grows)
    turnip: { hours: 1, gives: [2, 3] },
    beans: { hours: 3, gives: [3, 4] },
    barley: { hours: 6, gives: [3, 5] },
    cabbage: { hours: 12, gives: [2, 3] },
    pumpkin: { hours: 24, gives: [2, 3] },
};
export const STAGES = ['sown', 'up', 'growing', 'ripe'];

const whole = (v) => Number.isInteger(v);
export function soundFields(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [], seen = new Set();
    for (const b of raw) {
        if (!Array.isArray(b) || !whole(b[0]) || !whole(b[1])) continue;
        if (b[0] < EDGE[0] || b[0] >= EDGE[2] || b[1] < EDGE[1] || b[1] >= EDGE[3]) continue;
        const key = b[0] + ',' + b[1], crop = CROPS[b[2]] ? b[2] : null, when = crop && Number.isFinite(b[3]) && b[3] > 0 ? Math.floor(b[3]) : 0;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push([b[0], b[1], crop && when ? crop : null, crop && when ? when : 0]);
        if (out.length >= MOST) break;
    }
    return out;
}
export const bedAt = (fields, [x, z]) => fields.findIndex(b => b[0] === x && b[1] === z);

export function stageOf(bed, now = Date.now()) {
    if (!bed?.[2]) return null;
    const long = CROPS[bed[2]].hours * HOUR, part = Math.max(0, Math.min(1, (now - bed[3]) / long));
    return { crop: bed[2], part, stage: part >= 1 ? 3 : part >= 0.45 ? 2 : part >= 0.12 ? 1 : 0, ripe: part >= 1, left: Math.max(0, bed[3] + long - now) };
}
// How long is left, as one would say it.
export function leftOf(ms) {
    const m = Math.ceil(ms / 60000);
    return m < 60 ? `${m} min` : m < 600 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${Math.round(m / 60)} h`;
}

//   world: { mine: one's own beds, all: every bed there is ([x, z, …]), from: [x, z] where one stands,
//            ground(cx, cz) → why nothing may be put on that square metre, or null (placing.js whyNotAt: water, the lane,
//            another's plot, a gate, a doorstep), soil(x, z) → whether the top of that cell is earth, taken(cx, cz) →
//            whether something stands there (a piece, a tree, a house) }
export function whyNotTill([x, z], world) {
    const cx = x + 0.5, cz = z + 0.5;
    if (!whole(x) || !whole(z) || x < EDGE[0] || x >= EDGE[2] || z < EDGE[1] || z >= EDGE[3]) return 'That is past the edge of the land.';
    if (world.from && Math.hypot(cx - world.from[0], cz - world.from[1]) > REACH) return 'Too far: work the ground where you stand.';
    if (world.all.some(b => b[0] === x && b[1] === z)) return bedAt(world.mine, [x, z]) >= 0 ? 'That is a bed already.' : 'Somebody tilled that. It is theirs.';
    if (world.mine.length >= MOST) return `You have ${MOST} beds: that is all one pair of hands can keep. Let one go to grass first.`;
    if (world.soil && !world.soil(x, z)) return 'Stone. Nothing will grow in that.';
    if (world.taken?.(cx, cz)) return 'Something stands there.';
    return world.ground?.(cx, cz) ?? null;
}
export function whyNotSow([x, z], crop, world) {
    if (!CROPS[crop]) return 'That does not grow.';
    const i = bedAt(world.mine, [x, z]);
    if (i < 0) return world.all.some(b => b[0] === x && b[1] === z) ? 'That bed is somebody else’s.' : 'That ground is not tilled: a hoe first.';
    if (world.from && Math.hypot(x + 0.5 - world.from[0], z + 0.5 - world.from[1]) > REACH) return 'Too far: sow where you stand.';
    if (world.mine[i][2]) return 'Something is growing there already.';
    return null;
}
export const tilled = (fields, [x, z]) => [...fields, [x, z, null, 0]];
export const sown = (fields, cell, crop, now = Date.now()) => fields.map((b, i) => (i === bedAt(fields, cell) ? [b[0], b[1], crop, Math.floor(now)] : b));
export const cleared = (fields, cell) => fields.map((b, i) => (i === bedAt(fields, cell) ? [b[0], b[1], null, 0] : b));
export const untilled = (fields, cell) => fields.filter((_, i) => i !== bedAt(fields, cell));

// What a ripe bed gives: settled by where it is and when it was sown (not by a throw: a field is reaped a row at a
// time) — and one who knows growing things (level: of Foraging) brings in one more from it.
export function yieldOf(bed, level = 0) {
    const [low, high] = CROPS[bed[2]].gives, n = Math.imul((bed[0] * 73856093) ^ (bed[1] * 19349663) ^ (bed[3] | 0), 2654435761) >>> 0;
    return low + (n % (high - low + 1)) + (level >= 3 ? 1 : 0);
}
export function reaped(fields, cells, now = Date.now(), level = 0) {
    const got = {}, want = new Set(cells.map(c => c[0] + ',' + c[1]));
    let beds = 0;
    const next = fields.map((b) => {
        if (!want.has(b[0] + ',' + b[1]) || !stageOf(b, now)?.ripe) return b;
        got[b[2]] = (got[b[2]] || 0) + yieldOf(b, level); beds++;
        return [b[0], b[1], null, 0];
    });
    return { fields: next, got, beds };
}
// Those of one's beds that are ripe, within reach of where one stands.
export const ripeNear = (fields, from, now = Date.now(), far = REACH * 2) => fields.filter(b => stageOf(b, now)?.ripe && Math.hypot(b[0] + 0.5 - from[0], b[1] + 0.5 - from[1]) <= far).map(b => [b[0], b[1]]);
