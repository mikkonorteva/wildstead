// A fire one lights, and a camp made by it (Mikko 29.11.2026: "nuotion voi sytyttää ja leiriintyä").
//
// A fire ring (placing.js, things.js) is stones and wood laid ready. Lit — with a fire steel or a torch, and a piece of
// wood to burn — it burns for an evening (FIRE.burn, by the clock everyone shares) and then it is embers, until somebody
// lights it again. One just built is lit as it is set down. Anyone may light anyone's: each keeps the lightings they
// made in their own part of the register (the key `lit`), and a fire burns while the latest of everyone's is recent.
// By a fire that burns, one can make camp: a rest as in a bed (sheet.js rest), for a share of what one's own bed
// gives — and the Hollow do not come at one in its light.
// Rules only: nothing here knows about the screen.
//
//   lit: [[spot, at], …]   spot: placing.js spotOf(piece) · at: ms — at most FIRE.most, the newest kept
//   soundLit(raw)                       → lit made sound
//   litUntil(spot, everyone, now)       → when the fire there goes out (ms), or 0: it is out
//   lighting(mine, spot, now)           → one's own lit with that fire lit now
//   fuelOf(sheet)                       → the wood to burn: the cheapest one carries, or null
//   whyNotLight(sheet, until, now)      → why it cannot be lit, or null
import { THINGS, countOf } from './sheet.js';

export const FIRE = { burn: 3 * 3600000, most: 24, camp: 0.75, hayBed: 0.9, bedOf: 2, safe: 10 };   // ms it burns; lightings kept a person; the share of one's own bed's rest a camp gives, and one on a bed of hay (bedOf armfuls laid down); metres round a burning fire the Hollow keep off
export const LIGHTERS = ['firesteel', 'torch'];
const SPOT = /^p[0-9a-z]{1,12}$/;

export function soundLit(raw) {
    if (!Array.isArray(raw)) return [];
    const by = new Map();
    for (const e of raw) {
        if (!Array.isArray(e) || typeof e[0] !== 'string' || !SPOT.test(e[0]) || !Number.isFinite(e[1]) || e[1] <= 0) continue;
        if (!by.has(e[0]) || by.get(e[0]) < e[1]) by.set(e[0], e[1]);
    }
    return [...by].sort((a, b) => b[1] - a[1]).slice(0, FIRE.most);
}
export function litUntil(spot, everyone, now = Date.now()) {
    let latest = 0;
    for (const lit of everyone) for (const [s, at] of soundLit(lit)) if (s === spot && at <= now + 60000 && at > latest) latest = at;   // (a lighting from the future is not believed)
    const until = latest + FIRE.burn;
    return latest && until > now ? until : 0;
}
export const lighting = (mine, spot, now = Date.now()) => soundLit([[spot, now], ...soundLit(mine).filter(e => e[0] !== spot)]);
export function fuelOf(sheet) {
    const woods = Object.values(THINGS).filter(t => t.tags.includes('wood') && countOf(sheet, t.id) > 0).sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    return woods[0]?.id ?? null;
}
export function whyNotLight(sheet, until, now = Date.now()) {
    if (until > now) return 'It is burning already.';
    if (!LIGHTERS.some(id => countOf(sheet, id) > 0)) return 'You have nothing to light it with: a fire steel, or a torch.';
    if (!fuelOf(sheet)) return 'It wants a piece of wood to burn.';
    return null;
}
// How long a fire has left, said: "burns for another 2 hours" / "burns for another 40 minutes".
export function burnsFor(until, now = Date.now()) {
    const m = Math.max(0, Math.round((until - now) / 60000));
    return m >= 90 ? `burns for another ${Math.round(m / 60)} hours` : m >= 60 ? 'burns for another hour' : `burns for another ${Math.max(1, m)} minutes`;
}
