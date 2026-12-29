// The home island: a small one, two hundred metres by a hundred and sixty — a hill with cliffs to the north of it, a
// pond with cherries round it and two streams out of it to the sea, a wood on the cape, a sheltered cove, a long
// beach and the pier the ferry does not come to. Its shape is the one Mikko chose (26.12.2026: "Joo, hyvä"), baked
// by tools/isle/bake.py; here it is read, and what stands on it is laid out.
// Rules only: nothing here knows about the screen.
//
//   heightOf(x, z)     how high the cell of a place is, whole metres (the sea's bed below nought)
//   skinOf(x, z)       what lies on it: 'sand' | 'rock' | 'path' — or null: grass
//   shoreOf(x, z)      metres to the nearest water: more than nought on land, less in the water (sea and streams both)
//   freshFar(x, z)     metres to the nearest fresh water, the pond or a stream (nought in it)
//   woodOf(x, z)       how thick the wood is, 0…1
//   TRAIL              the path one walks, end to end: [[x, z], …]     trailFar(x, z): metres to it, or to its way down to the pier
//   DECKS              the two bridges and the pier: [{ id, at, dir, long, half, kind: 'bridge' | 'pier' }] (as water.js BRIDGES)
//   SEATS              the benches: [{ at, look }] (look: the place one sits looking at)
//   GATHER             what grows and lies about: [[id, kind, x, z], …] (as wild.js SPOTS)
//   CHERRIES           where the cherries stand; ARRIVE: where one comes ashore; STALL, OFFICE: the furnisher's, and where the ferry's board is
import { height, kind, shore, wood, fresh, streams } from './land.js';
import { OUTER } from './lands.js';
import { KEPT } from './homestory.js';
export { pavedAt, slabsAt } from './lands.js';
//   LANDS              every island there is: the home one and those of lands.js; landAt(x, z) → the one whose waters a place is in, or null

export const BOX = { x0: -150, z0: -100, wide: 300, deep: 200 };   // (terrain.js LAND, the same)
const SEA = -4, FAR = -31;
function read(text, n, signed = false) {
    const raw = Uint8Array.from(atob(text), c => c.charCodeAt(0)), out = signed ? new Int8Array(n) : new Uint8Array(n);
    let i = 0;
    for (let k = 0; k < raw.length; k += 2) { out.fill(raw[k], i, i + raw[k + 1]); i += raw[k + 1]; }
    return out;
}
const { x0, z0, wide, deep } = BOX, N = wide * deep;
const H = read(height, N, true), K = read(kind, N), W = read(wood, N), S = read(shore, (wide + 1) * (deep + 1), true), F = read(fresh, N);
export const LANDS = [{ id: 'home', name: 'Home', ...BOX, H, K, W, S, F, landing: [-4, 56], boat: [-1.2, 70], ways: [], flats: [], bare: [] }, ...OUTER];
// What only an invention opens (invent/inventview.js): [island, x, z] — nothing grows over it.
export const SECRETS = { scarecrow: ['years', -1058, 15], fog: ['pond', -546, -12], boots: ['shade', -860, 497] };
for (const [id, x, z] of Object.values(SECRETS)) { const l = LANDS.find(o => o.id === id); l.bare = [...l.bare, { x0: x - 2.5, z0: z - 1.8, x1: x + 2.5, z1: z + 3.8 }]; }
const inIt = (l, x, z) => x >= l.x0 && z >= l.z0 && x < l.x0 + l.wide && z < l.z0 + l.deep;
let lastLand = LANDS[0];   // (asked of one place after another, close by: the one of the last is tried first)
export const landAt = (x, z) => { if (inIt(lastLand, x, z)) return lastLand; const l = LANDS.find(o => inIt(o, x, z)) ?? null; if (l) lastLand = l; return l; };
const inCell = (l, x, z) => (Math.floor(z) - l.z0) * l.wide + Math.floor(x) - l.x0;
const cell = (x, z) => { const ix = Math.floor(x) - x0, iz = Math.floor(z) - z0; return ix < 0 || iz < 0 || ix >= wide || iz >= deep ? -1 : iz * wide + ix; };

export const STREAMS = streams;
export const heightOf = (x, z) => { const l = landAt(x, z); return l ? l.H[inCell(l, x, z)] : SEA; };
export const woodOf = (x, z) => { const l = landAt(x, z); return l ? l.W[inCell(l, x, z)] / 100 : 0; };
export function shoreOf(x, z) {
    const l = landAt(x, z);
    if (!l) return FAR;
    const fx = x - l.x0, fz = z - l.z0, i = Math.floor(fx), j = Math.floor(fz), S = l.S;
    const u = fx - i, v = fz - j, k = j * (l.wide + 1) + i, w = l.wide + 1;
    return ((S[k] * (1 - u) + S[k + 1] * u) * (1 - v) + (S[k + w] * (1 - u) + S[k + w + 1] * u) * v) / 4;
}
// How far the fresh water is: gone over once each way, a cell at a time.
const D = new Float32Array(N).fill(60);
for (let i = 0; i < N; i++) if (F[i]) D[i] = 0;
const relax = (i, j, d) => { if (D[j] + d < D[i]) D[i] = D[j] + d; };
for (let j = 1; j < deep; j++) for (let i = 1; i < wide - 1; i++) { const c = j * wide + i; relax(c, c - 1, 1); relax(c, c - wide, 1); relax(c, c - wide - 1, 1.41); relax(c, c - wide + 1, 1.41); }
for (let j = deep - 2; j >= 0; j--) for (let i = wide - 2; i > 0; i--) { const c = j * wide + i; relax(c, c + 1, 1); relax(c, c + wide, 1); relax(c, c + wide + 1, 1.41); relax(c, c + wide - 1, 1.41); }
export const freshFar = (x, z) => { const c = cell(x, z); return c < 0 ? 60 : D[c]; };

// ---------- the ways ----------
function through(pts, step = 2) {   // a line drawn through its points (Catmull-Rom), a point every `step` metres or so
    const out = [], P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
    for (let i = 0; i + 1 < pts.length; i++) {
        const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
        for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); }
    }
    out.push([...pts[pts.length - 1]]);
    return out;
}
export const TRAIL = through([[-70, -12], [-66, 0], [-61, 10], [-61, 28], [-50, 33], [-34, 34], [-18, 35], [-4, 33], [6, 27], [12, 17], [17, 11], [32, 11], [42, 8], [50, 0], [54, -10]]);
export const SPUR = through([[-4, 33], [-4.5, 41], [-4, 50]]);
export const DECKS = [
    { id: 'west', kind: 'bridge', at: [-61, 19.5], dir: [0, 1], long: 9.5, half: 1.3 },
    { id: 'east', kind: 'bridge', at: [24.7, 11], dir: [1, 0], long: 11, half: 1.3 },
    { id: 'pier', kind: 'pier', at: [-4, 64], dir: [0, 1], long: 30, half: 1.5 },
];
const toLine = (x, z, a, b) => { const ex = b[0] - a[0], ez = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(x - a[0] - ex * u, z - a[1] - ez * u); };
const lineFar = (line, x, z) => { let d = Infinity; for (let i = 0; i + 1 < line.length; i++) d = Math.min(d, toLine(x, z, line[i], line[i + 1])); return d; };
const waysFar = (l, x, z) => l.ways.reduce((d, w) => Math.min(d, lineFar(w, x, z)), Infinity);
export const trailFar = (x, z) => { const l = landAt(x, z); return !l || l.id === 'home' ? Math.min(lineFar(TRAIL, x, z), lineFar(SPUR, x, z)) : Math.min(waysFar(l, x, z), ...[...l.flats, ...l.bare].map(r => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1)))); };   // (on the others: nothing grows where something stands)
export const wayFar = (x, z) => { const l = landAt(x, z); return !l || l.id === 'home' ? trailFar(x, z) : waysFar(l, x, z); };   // (metres to a path alone)
const PATH = new Uint8Array(N);
for (let j = 0; j < deep; j++) for (let i = 0; i < wide; i++) { const c = j * wide + i; if (H[c] >= 0 && K[c] === 0 && trailFar(x0 + i + 0.5, z0 + j + 0.5) < 1.05) PATH[c] = 1; }
const PATHS = new Map(OUTER.map(l => { const P = new Uint8Array(l.wide * l.deep); for (let j = 0; j < l.deep; j++) for (let i = 0; i < l.wide; i++) { const c = j * l.wide + i; if (l.H[c] >= 0 && l.K[c] === 0 && waysFar(l, l.x0 + i + 0.5, l.z0 + j + 0.5) < 1.05) P[c] = 1; } return [l, P]; }));
const outerSkin = (l, x, z) => { const c = inCell(l, x, z); return l.H[c] < 0 || l.K[c] === 1 ? 'sand' : l.K[c] === 2 ? 'rock' : PATHS.get(l)[c] ? 'path' : null; };
export const skinOf = (x, z) => { const l = landAt(x, z); if (l && l.id !== 'home') return outerSkin(l, x, z); const c = cell(x, z); return c < 0 || H[c] < 0 ? 'sand' : K[c] === 2 ? 'rock' : K[c] === 1 ? 'sand' : PATH[c] ? 'path' : null; };

// ---------- what stands on it ----------
export const POND_AT = [1, -11];
const byPond = (turn, far) => { const c = Math.cos(turn), s = Math.sin(turn); for (let r = 4; r < 30; r += 0.5) { const p = [POND_AT[0] + c * r, POND_AT[1] + s * r]; if (freshFar(...p) >= far) return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]; } return null; };   // the first place out from the middle of the pond, that way, so far from its water
const toShore = ([x, z], [dx, dz]) => { while (shoreOf(x, z) > 1.8) { x += dx * 0.5; z += dz * 0.5; } return [x, z]; };   // (on that way, just above the water)
export const CHERRIES = [0.15, 0.75, 1.9, 3.5, 4.05, 4.5, 4.95, 5.5].map((a, i) => byPond(a, 3 + (i % 3) * 0.9)).filter(Boolean).concat([[31, 1], [-38, 2], [-47, 16], [15, 27], [36, 30]]);
export const SEATS = [
    { at: [-8, 45], look: [-4, 80] }, { at: byPond(1.35, 2.5), look: POND_AT }, { at: [57, 14], look: [75, 14] }, { at: [-44, 37], look: [-44, 60] }, { at: [-34, -52], look: [-34, -90] },
];
export const STALL_AT = { at: [-22, 40], along: [1, 0], face: [0, -1] }, OFFICE = [1.5, 45], ARRIVE = [-4, 56];
// THE ISLANDERS' OWN HOUSES (Mikko 26.12.2026: "näillä npc asukkailla pitäisi varmaan olla talot myös?"): each on ground
// of its own, as a player's is (claims.js, build.js) — nobody else's goes over it. door: which way its door looks.
export const TWO_BENCH = [-12.4, 49.2];   // the bench where one waits for company (duo/companyview.js)
export const WORKBENCH = [[-15, 40], [3, 38], [-28, 41]];   // where things are invented (invent/inventview.js): the first of these that is nobody's ground
export const HOMES = [
    { id: 'wren', name: 'Wren', at: [37, -6], wide: 9, deep: 6, height: 6.4, seed: 4107, door: [0, 1] },
    { id: 'hollis', name: 'Hollis', at: [-52, -3], wide: 7, deep: 6, height: 3.6, seed: 2210, door: [-1, 0] },
    { id: 'juno', name: 'Juno', at: [17, 48], wide: 6, deep: 7, height: 3.6, seed: 9031, door: [-1, 0] },
    { id: 'tamsin', name: 'Tamsin', at: [-38, 23], wide: 9, deep: 7, height: 3.6, seed: 5523, door: [0, 1] },
];
const outlineOf = (h) => { const [x, z] = h.at, w = h.wide / 2, d = h.deep / 2; return [[x - w, z - d], [x + w, z - d], [x + w, z + d], [x - w, z + d]]; };
export const doorOf = (h) => [h.at[0] + h.door[0] * (h.wide / 2 + 1), h.at[1] + h.door[1] * (h.deep / 2 + 1)];
// As the register has a player's ground and house: [[owner, name, data], …] — but not where a player's own ground already is.
export const isResident = (owner) => typeof owner === 'string' && owner.startsWith('npc.');
export function residents(standOf, grounds = []) {   // standOf(outline) → { base, foot }; grounds: players' claims [{ at, size }]
    return HOMES.filter(h => !grounds.some(g => Math.max(Math.abs(g.at[0] - h.at[0]), Math.abs(g.at[1] - h.at[1])) < 8 + g.size / 2)).map((h) => {
        const outline = outlineOf(h), s = standOf(outline);
        return ['npc.' + h.id, h.name, { claim: [...h.at, 1, 16], homestead: { plot: 'claim:npc.' + h.id, outline, height: h.height, seed: h.seed, at: 1, link: null, ...(s.base ? { base: s.base } : {}), ...(s.foot > 0.05 ? { foot: s.foot } : {}), door: h.door } }];
    });
}
// The places the island's people spend their days at, by the names npcs.js knows them by. seats: the benches as they stand (benches.js).
export function spotsOf(seats) {
    const out = { store: { at: [OFFICE[0] - 1.5, OFFICE[1] + 1.3] }, 'store.b': { at: [OFFICE[0] + 1.5, OFFICE[1] + 1.6] } };
    seats.forEach((s, i) => { out[`bench.${i}`] = { at: s.spots[0], yaw: s.yaw, sit: true }; out[`bench.${i}b`] = { at: s.spots[1], yaw: s.yaw, sit: true }; });
    for (const h of HOMES) out['home.' + h.id] = { at: doorOf(h), yaw: Math.atan2(h.door[0], h.door[1]), inside: true };   // (indoors: at one's door, and then not to be seen)
    for (const share of [10, 20, 30, 40, 45, 50, 60, 70, 90]) out[`lane.${share}`] = { at: TRAIL[Math.round((TRAIL.length - 1) * share / 100)] };
    return out;
}
// Where nobody's house goes: the paths, the pier and its board, the stall, the benches — why not, or null.
export function commonWhy(x, z) {
    if (landAt(x, z)?.id !== 'home') return 'Nobody lives here. Build at home.';
    if (trailFar(x, z) < 2.5) return 'Leave the path free.';
    if ([[...OFFICE, 7], [...STALL_AT.at, 7], [ARRIVE[0], ARRIVE[1] - 8, 7], [...TWO_BENCH, 3], [...WORKBENCH[0], 3], ...SEATS.map(s => [...s.at, 2.5]), ...KEPT.map(k => [...k, 2])].some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) return 'That spot is for everyone.';
    return null;
}
// The animals nobody owns: [id, kind, x, z] (main.js CRITTERS; the dogs keep by the stall).
export const STRAYS = [['c0', 'cat', -12, 38], ['c1', 'cat', 30, 6], ['h00', 'hen', -36, 28], ['h01', 'hen', -34.5, 28.5], ['h02', 'hen', -35, 30]];
export const GENTLE = ['hare', 'squirrel', 'hedgehog', 'fox', 'tanuki', 'roe', 'crow', 'owl'];
export const GATHER = [
    ['berry1', 'berries', -78, 6], ['berry2', 'berries', 47, -14], ['berry3', 'berries', -28, 25], ['berry4', 'berries', 24, 30], ['berry5', 'berries', -52, 6],
    ['shroom1', 'mushrooms', 55, -22], ['shroom2', 'mushrooms', 66, -32],
    ['wort1', 'herbs', -28, -10], ['wort2', 'herbs', 45, 33],
    ['wood1', 'wood', 38, -18], ['wood2', 'wood', -58, -24],
    ['fish1', 'fish', ...byPond(4.7, 1)], ['scrap1', 'scrap', ...toShore([57, 20], [1, 0])], ['scrap2', 'scrap', ...toShore([-44, 40], [0, 1])], ['scrap3', 'scrap', ...toShore([-62, 24], [-0.4, 0.9])],
];
