// The odd things of the home island: about one a day, the same one for everybody there, and never on one's first day.
// Nothing here is ever pointed out — no notice, no journal, no mark. It is there for whoever notices.
// Rules only (what of it is seen: oddview.js).
//
//   oddOf(day)          which of ODDS a day has (every one of them in each seven days, in an order of its own)
//   dayOf(now)          the day by the island's clock (sky.js hourOf)
//   setCame(at)         when one came here (a time): on that day nothing is odd. Not told: nothing is.
//   isOdd(id, now)      whether that is today's, for oneself
//   seatsToday(seats)   the benches: as they stand — or, all of them, with their backs to the view
//   sameLine(now)       what everybody says today, word for word — or null
//   facing(now)         where they are all looking, for a moment — [x, z] — or null
//   resident(name, now) what the ferry's board says of one — or ''
// To look at one of them now: ?odd=benches (or any other of ODDS) in the address.
import { ISLE } from '../place.js';

export const ODDS = ['benches', 'same', 'prints', 'light', 'stars', 'facing', 'figure'];
export const dayOf = (now) => Math.floor((now / 3600000 + 2) / 24);
const orderOf = (week) => {
    const out = [...ODDS]; let s = (Math.imul(week + 1, 2654435761) >>> 0) || 1;
    for (let i = out.length - 1; i > 0; i--) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const k = Math.floor(s / 4294967296 * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; }
    return out;
};
export function oddOf(day) {
    const n = ODDS.length, week = Math.floor(day / n), order = orderOf(week), before = orderOf(week - 1);
    if (order[0] === before[n - 1]) order.push(order.shift());   // (never the same two days running)
    return order[((day % n) + n) % n];
}
export const ASKED = (() => { const a = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('odd'); return ODDS.includes(a) ? a : null; })();
let came = null;
export const setCame = (at) => { came = Number.isFinite(at) ? at : null; };
export const isOdd = (id, now = Date.now()) => ISLE && (ASKED ? ASKED === id : came !== null && dayOf(now) > dayOf(came) && oddOf(dayOf(now)) === id);

// (the benches are everyone's: they stand the same for all, whenever one came)
export const turnedToday = (now = Date.now()) => (ASKED ?? oddOf(dayOf(now))) === 'benches';
export const seatsToday = (seats, now = Date.now()) => (turnedToday(now) ? seats.map(({ at, look }) => ({ at, look: [2 * at[0] - look[0], 2 * at[1] - look[1]] })) : seats);
const SAME = ['It is so nice here. Do you not think it is nice here?', 'Lovely weather. Again.', 'I slept very well. Everyone does here.', 'Tomorrow looks very good.'];
export const sameLine = (now = Date.now()) => (isOdd('same', now) ? SAME[dayOf(now) % SAME.length] : null);
const OUT = [-30, 190], EVERY = 15 * 60000, FOR = 25000;
export const facing = (now = Date.now()) => (isOdd('facing', now) && now % (ASKED ? 60000 : EVERY) < FOR ? OUT : null);
export function resident(name, now = Date.now()) {
    if (!isOdd('stars', now)) return '';
    const k = 2 + dayOf(now) % 3, stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
    return ` — RESIDENT OF THE WEEK: ${name}. ${stars(k)} (Yesterday: ${stars(k + 1)}.)`;
}

// Somebody's feet, out of the nearest water, once round a house, and back in: [{ x, z, yaw, side }] — or [] if there is no dry way.
export function printsRound(outline, shoreOf, { stride = 0.72, off = 1 } = {}) {
    const mid = outline.reduce((s, p) => [s[0] + p[0] / outline.length, s[1] + p[1] / outline.length], [0, 0]);
    let way = null;
    for (let i = 0; i < 48; i++) {
        const a = i / 48 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        for (let r = 2; r < 70 && (!way || r < way.r); r += 0.5) if (shoreOf(mid[0] + c * r, mid[1] + s * r) < 0.3) { way = { r, at: [mid[0] + c * r, mid[1] + s * r] }; break; }
    }
    if (!way) return [];
    const ring = outline.map(([x, z]) => { const dx = x - mid[0], dz = z - mid[1], d = Math.hypot(dx, dz) || 1; return [x + dx / d * off * 1.4, z + dz / d * off * 1.4]; });
    const near = ring.reduce((b, p, i) => { const d = Math.hypot(p[0] - way.at[0], p[1] - way.at[1]); return d < b.d ? { d, i } : b; }, { d: Infinity, i: 0 }).i;
    const line = [way.at, ...ring.slice(near), ...ring.slice(0, near), ring[near], [way.at[0] + 0.9, way.at[1] + 0.5]], out = [];
    let left = 0, side = 1;
    for (let i = 0; i + 1 < line.length; i++) {
        const [ax, az] = line[i], dx = line[i + 1][0] - ax, dz = line[i + 1][1] - az, long = Math.hypot(dx, dz) || 1, ux = dx / long, uz = dz / long;
        let d = left;
        for (; d < long; d += stride) { side = -side; const x = ax + ux * d - uz * 0.11 * side, z = az + uz * d + ux * 0.11 * side; if (shoreOf(x, z) > 0.2) out.push({ x, z, yaw: Math.atan2(ux, uz), side }); }
        left = d - long;
    }
    return out;
}
