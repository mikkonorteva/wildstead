// One's own house, furnished as one likes (Mikko 30.11.2026: "pitäisi pystyä koristelemaan omaa asuntoa rajusti").
// A house is furnished by its builder's seed (home.js) until its owner moves something in it: from then on what stands
// in it is the owner's own list, kept in the register — rooms: { house: [...], homestead: [...] }, one for the house
// in the village and one for the house on the homestead — and everyone who goes in sees it so.
//
//   a piece, kept: [kind, x, z, yaw, seed] — kind: home.js HOME_PIECES; x, z: where its middle stands, in the
//   world's metres; yaw as plan.pieces have it; seed: how it is drawn (models/home.js)
//
// Rules only: nothing here knows about the screen.
//
//   ROOMS                          { most: how many pieces a house holds, keys: the houses one may have }
//   soundRooms(raw)                → { house?: [...], homestead?: [...] } what was kept, made sound
//   piecesOf(list)                 → plan.pieces of it ([{ kind, at, yaw, w, d, h, seed }])
//   keptOf(pieces)                 → a list to keep, of plan.pieces (a house's own, taken over the first time it is changed)
//   refit(plan, list)              → { kept, out: [kind, …] } what still stands in the house as it now is, and what does
//                                    not (the house was drawn again: a wall moved, a door turned) — to go back to the bag
import { HOME_PIECES, whyNotIn } from './home.js';

export const ROOMS = { most: 80, keys: ['house', 'homestead'] };
const r2 = (v) => Math.round(v * 100) / 100;

export function soundRooms(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object') return out;
    for (const key of ROOMS.keys) {
        const list = raw[key];
        if (!Array.isArray(list)) continue;
        out[key] = list.filter(p => Array.isArray(p) && HOME_PIECES[p[0]] && [1, 2, 3].every(i => Number.isFinite(p[i])))
            .slice(0, ROOMS.most).map(p => [p[0], r2(p[1]), r2(p[2]), r2(p[3]), Number.isFinite(p[4]) ? Math.floor(p[4]) : 1]);
    }
    return out;
}
export const piecesOf = (list) => list.map(([kind, x, z, yaw, seed]) => { const P = HOME_PIECES[kind]; return { kind, at: [x, z], yaw, w: P.w, d: P.d, h: P.h, seed }; });
export const keptOf = (pieces) => pieces.map(p => [p.kind, r2(p.at[0]), r2(p.at[1]), r2(p.yaw), p.seed]);
export function refit(plan, list) {
    const kept = [], out = [];
    for (const p of list) {
        const [piece] = piecesOf([p]);
        if (whyNotIn(plan, piece, piecesOf(kept))) out.push(p[0]); else kept.push(p);
    }
    return { kept, out };
}
