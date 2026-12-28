// What one has seen of the country (Mikko 29.11.2026: "pitäisi olla melkein fog of war … kartta tarvitaan"): the
// map (mapview.js) shows only where one has been — the country in squares of CELL metres, each seen or not — and
// the ruins one has come on. It is one's own, kept in the register with the rest of what one has.
// Rules only: nothing here knows about the screen.
//
//   blank()                    → a chart with nothing seen: bits, one to a square
//   reveal(bits, x, z, r?)     everything within r metres of a place is seen → how many squares were new
//   seenAt(bits, x, z)         → whether a place has been seen
//   areaOf(bits)               → how much has been seen, square metres
//   packed(bits) / unpacked(text)      as it is kept: a line of text
//   soundChart(data)           → { bits, found: Set of ruins' ids } of whatever was kept (nothing, or nonsense: a new chart, the home village seen)
import { WILD } from './eco.js';

export const CELL = 20, REACH = 55, HOME = 130;
export const WIDE = Math.ceil((WILD.x1 - WILD.x0) / CELL), DEEP = Math.ceil((WILD.z1 - WILD.z0) / CELL);
const BYTES = Math.ceil(WIDE * DEEP / 8);
export const blank = () => new Uint8Array(BYTES);
const indexOf = (x, z) => { const i = Math.floor((x - WILD.x0) / CELL), j = Math.floor((z - WILD.z0) / CELL); return i < 0 || j < 0 || i >= WIDE || j >= DEEP ? -1 : j * WIDE + i; };
export const seenCell = (bits, i, j) => i >= 0 && j >= 0 && i < WIDE && j < DEEP && !!(bits[(j * WIDE + i) >> 3] & (1 << ((j * WIDE + i) & 7)));
export const seenAt = (bits, x, z) => { const k = indexOf(x, z); return k >= 0 && !!(bits[k >> 3] & (1 << (k & 7))); };
export function reveal(bits, x, z, r = REACH) {
    let fresh = 0;
    for (let j = Math.floor((z - r - WILD.z0) / CELL); j <= Math.floor((z + r - WILD.z0) / CELL); j++) for (let i = Math.floor((x - r - WILD.x0) / CELL); i <= Math.floor((x + r - WILD.x0) / CELL); i++) {
        if (i < 0 || j < 0 || i >= WIDE || j >= DEEP) continue;
        if (Math.hypot(WILD.x0 + (i + 0.5) * CELL - x, WILD.z0 + (j + 0.5) * CELL - z) > r) continue;
        const k = j * WIDE + i;
        if (!(bits[k >> 3] & (1 << (k & 7)))) { bits[k >> 3] |= 1 << (k & 7); fresh++; }
    }
    return fresh;
}
export function areaOf(bits) { let n = 0; for (const b of bits) for (let v = b; v; v &= v - 1) n++; return n * CELL * CELL; }
export const packed = (bits) => { let s = ''; for (const b of bits) s += String.fromCharCode(b); return btoa(s); };
// The sea has been made larger four times (to the south, to both sides, to the south again, to the north): a chart kept before
// that is so many bytes long, and its rows are so many squares, the first of them at x0, the first row at OLD_Z.
const OLD_Z = -1100, DOWN = Math.round((OLD_Z - WILD.z0) / CELL), OLD = (DEEP * CELL > 3000 ? [[115, 110, -1150], [115, 140, -1150], [169, 140, -1690], [169, 170, -1690]] : []).map(([wide, deep, x0]) => ({ wide, long: Math.ceil(wide * deep / 8), off: Math.round((x0 - WILD.x0) / CELL) }));
function widened(s, old) {
    const bits = blank();
    for (let k = 0; k < s.length * 8; k++) if (s.charCodeAt(k >> 3) & (1 << (k & 7))) { const i = k % old.wide + old.off, j = Math.floor(k / old.wide) + DOWN, n = j * WIDE + i; if (j < DEEP) bits[n >> 3] |= 1 << (n & 7); }
    return bits;
}
export function unpacked(text) {
    const bits = blank();
    try { const s = atob(String(text)); if (s.length > BYTES || s.length % 1 || s.length < 1000) return null; if (OLD.length && s.length !== BYTES) { const old = OLD.find(o => o.long === s.length); return old ? widened(s, old) : null; } for (let i = 0; i < s.length; i++) bits[i] = s.charCodeAt(i); return bits; } catch { return null; }
}
export function soundChart(data) {
    const bits = typeof data?.seen === 'string' ? unpacked(data.seen) : null, found = new Set(Array.isArray(data?.found) ? data.found.filter(id => typeof id === 'string' && id.length < 12).slice(0, 400) : []);
    if (bits) return { bits, found };
    const fresh = blank();
    reveal(fresh, 0, 0, HOME);   // (one knows one's own village)
    return { bits: fresh, found };
}
export const keptChart = (chart) => ({ seen: packed(chart.bits), found: [...chart.found] });
