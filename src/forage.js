// WHAT GROWS WILD, ANYWHERE (Mikko 30.11.2026: "metsässä pitäisi kasvaa perus sieniä yms ilman niitä mystisiä
// ympyröitä — ja kerättävää yleisesti"): mushrooms under the trees, berries along the edges of the woods, nettles and
// mint out in the meadows — each one where it is, the same for everyone, picked by hand (no tool, no throw), and back
// again a day after one took it. What one has picked is kept on one's part of the register (picked: [[id, when]]):
// for oneself it is gone till it grows again; for the others it is still there to find.
//
//   forageIn(i, j, ground) → [{ id, kind, thing, at: [x, z] }] what grows in the square of CELL metres i, j
//       ground: { wood(x, z) → 0…1, wet(x, z) → 0…1, meadow(x, z) → whether grass grows there (not a yard, the lane,
//                 the water, stone), clear(x, z) → whether nothing stands there (a house, a road, the water) }
//   FORAGE        { cell, regrow, kept, kinds: { kind: { name, things: [[thing, share]], n: [least, most] } } }
//   soundPicked(raw, now) → [[id, when]] — those still not grown back, the latest KEPT
//   pickedSet(list, now) → a Set of the ids gone
export const FORAGE = {
    cell: 10, regrow: 20 * 3600 * 1000, kept: 400,
    kinds: {
        mushrooms: { name: 'Mushrooms', things: [['mushrooms', 0.8], ['inkcaps', 0.2]], n: [1, 3] },
        berries: { name: 'A berry bush', things: [['berries', 0.6], ['currants', 0.2], ['rosehips', 0.2]], n: [2, 4] },
        nettles: { name: 'Nettles', things: [['nettles', 0.7], ['mint', 0.3]], n: [1, 3] },
        // (rare, and only where each likes — the deepest woods, the wettest ground: worth marking on one's map, and coming back to)
        rarecaps: { name: 'Something rare', rare: true, things: [['lampcaps', 0.6], ['moonmorels', 0.4]], n: [1, 2] },
        rareherbs: { name: 'Something rare', rare: true, things: [['glassmint', 0.45], ['dewberries', 0.35], ['ghostfern', 0.2]], n: [1, 2] },
    },
};
const hash = (i, j, k) => { let h = Math.imul(i * 73856093 ^ j * 19349663 ^ k * 83492791, 2654435761); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const pickOf = (list, r) => { let s = 0; for (const [id, share] of list) { s += share; if (r < s) return id; } return list[list.length - 1][0]; };

export function forageIn(i, j, ground) {
    const out = [], C = FORAGE.cell;
    for (let k = 0; k < 3; k++) {
        const x = (i + hash(i, j, k * 3 + 1)) * C, z = (j + hash(i, j, k * 3 + 2)) * C, r = hash(i, j, k * 3 + 3);
        if (!ground.clear(x, z)) continue;
        const wood = ground.wood(x, z);
        let kind = null;
        if (wood > 0.55 && r < 0.55) kind = 'mushrooms';                              // under the trees
        else if (wood > 0.18 && wood <= 0.55 && r < 0.4) kind = 'berries';            // along the edge of a wood
        else if (wood <= 0.18 && ground.meadow(x, z) && r < 0.09 + ground.wet(x, z) * 0.12) kind = 'nettles';   // in the meadow, more where it is damp
        if (!kind && k === 2) {   // (seldom, the third of a square: something rare, where it likes)
            const rr = hash(i, j, 97);
            if (wood > 0.82 && rr < 0.07) kind = 'rarecaps';
            else if (ground.wet(x, z) > 0.55 && wood < 0.45 && rr < 0.09) kind = 'rareherbs';
        }
        if (!kind) continue;
        const K = FORAGE.kinds[kind];
        out.push({ id: `${kind[0]}${i}_${j}_${k}`, kind, thing: pickOf(K.things, hash(i, j, k + 50)), at: [x, z], n: K.n[0] + Math.floor(hash(i, j, k + 70) * (K.n[1] - K.n[0] + 1)) });
    }
    return out;
}
export function soundPicked(raw, now = Date.now()) {
    if (!Array.isArray(raw)) return [];
    return raw.filter(e => Array.isArray(e) && typeof e[0] === 'string' && e[0].length < 30 && Number.isFinite(e[1]) && now - e[1] < FORAGE.regrow).slice(-FORAGE.kept);
}
export const pickedSet = (list, now = Date.now()) => new Set(soundPicked(list, now).map(e => e[0]));
