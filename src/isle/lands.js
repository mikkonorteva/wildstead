// The other islands of the sea (isle.js has the home one). ONE FIGHT OR ONE PUZZLE TO AN ISLAND, and the island no
// larger than it needs to be (Mikko 26.12.2026: "Turhaa laittaa saarille näin paljon erilaisia. mieluummin yksi taistelu
// tai puzzle per saari"). Each lies in the same world as the home island, too far off to be seen from it or from another,
// and is chosen on the sea chart in the boat (seachart.js). Their land is worked out here, once, from a few round shapes
// and a noise: what isle.js then reads is what it has baked for the home island. Rules only: nothing here knows about the screen.
//
//   OUTER   [{ id, name, kind: 'fight' | 'puzzle', mark, says, x0, z0, wide, deep, H, K, W, S, F, landing, boat, ways, flats, bare, … }]
//           mark: what is on one's sheet once it is done · says: said as one steps ashore
//           drill: the id of its exercise (DRILLS) · set: which lot of puzzles it is from ('patience' puzzleview.js, 'curious' riddleview.js, 'code' codeview.js, 'story' lostview.js)
//           H: heights, K: 0 grass 1 sand 2 rock, W: how thick the wood is (0…100), S: quarter metres to the shore at the
//           corners, F: fresh water (none); landing: where one steps ashore, boat: where it lies; flats: level ground
//           [{ x0, z0, x1, z1, h }]; bare: where no tree stands; crate: where that of a fight's island stands
//   FARM, WELL  the two fights with what stands about, and nothing lent: ruins, foes, stage · WILDS both of them
//   DRILLS  the six with heavy weapons, each begun at a desk · PLACES, COURTS  where the puzzles are (puzzles.js, riddles.js have their rules)
//   (set 'trial': each of these is a pair of files of its own, trials/<name>.js and trials/<name>view.js)
import { houseOf, cratesOf, fencesOf, wallsOf } from '../works.js';
import { ADVENTURES } from '../adventure/index.js';
import { PLACES as HIDING, POST } from '../trials/seek.js';
const hash = (i, j, s) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise(x, z, by, s) {
    const fx = x / by, fz = z / by, i = Math.floor(fx), j = Math.floor(fz); let u = fx - i, v = fz - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return ((hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v) * 2 - 1;
}
const fbm = (x, z, by, s) => noise(x, z, by, s) + 0.5 * noise(x, z, by / 2, s + 1) + 0.25 * noise(x, z, by / 4, s + 2);
const sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const ell = (x, z, [cx, cz, a, b, r = 0]) => { const c = Math.cos(r), s = Math.sin(r), dx = x - cx, dz = z - cz; return (1 - Math.hypot((dx * c + dz * s) / a, (-dx * s + dz * c) / b)) * Math.min(a, b); };
const smax = (a, b, k = 9) => { const h = Math.max(0, Math.min(1, 0.5 + 0.5 * (a - b) / k)); return b * (1 - h) + a * h + k * h * (1 - h); };
const toRect = (r, x, z) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));
export const inRect = (r, x, z) => x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1;

function made({ id, name, box, blobs, seed, high = 1.5, hills = [], flats = [], bare = [], paths = [], quays = [], sands = [], groves = [], from, to, woods, rough = 3.4, ...more }) {
    const [x0, z0, wide, deep] = box, N = wide * deep, H = new Int8Array(N), K = new Uint8Array(N), W = new Uint8Array(N), F = new Uint8Array(N), S = new Int8Array((wide + 1) * (deep + 1));
    const coast = (x, z) => { const X = x + rough * fbm(x, z, 40, seed) + 1.3 * fbm(x, z, 10, seed + 9), Z = z + rough * fbm(x, z, 40, seed + 20) + 1.3 * fbm(x, z, 10, seed + 29); return blobs.reduce((f, e, i) => (i ? smax(f, ell(X, Z, e)) : ell(X, Z, e)), 0); };
    for (let j = 0; j <= deep; j++) for (let i = 0; i <= wide; i++) { const x = x0 + i, z = z0 + j, q = quays.reduce((m, o) => Math.max(m, Math.min(x - o.x0, o.x1 - x, z - o.z0, o.z1 - z)), -99); S[j * (wide + 1) + i] = Math.max(-124, Math.min(124, Math.round((q >= 0 ? Math.max(coast(x, z), 2 + q) : coast(x, z)) * 4))); }   // (quays: built out into the sea, level, their edge straight down)
    for (let j = 0; j < deep; j++) for (let i = 0; i < wide; i++) {
        const x = x0 + i + 0.5, z = z0 + j + 0.5, c = j * wide + i, w = wide + 1, k = j * w + i, f = (S[k] + S[k + 1] + S[k + w] + S[k + w + 1]) / 16, beach = 3.6 + 1.6 * noise(x, z, 22, seed + 40);
        const quay = quays.find(q => toRect(q, x, z) <= 0); if (quay) { H[c] = quay.h; continue; }
        if (f <= 0) { H[c] = Math.round(-1 - Math.min(3, -f / 5)); K[c] = 1; continue; }
        if (f < beach) { K[c] = 1; continue; }
        let h = 0.6 + high * sm((f - beach) / 16) + 0.8 * Math.max(0, fbm(x, z, 26, seed + 50)) * sm((f - beach) / 14);
        for (const q of hills) h += q.high * sm((q.r - Math.hypot(x - q.at[0], z - q.at[1])) / (q.r - q.top));
        for (const q of flats) { const u = sm(1 - toRect(q, x, z) / 5); h = h * (1 - u) + q.h * u; }
        H[c] = Math.max(0, Math.round(h));
        if (sands.some(e => ((x - e[0]) / e[2]) ** 2 + ((z - e[1]) / e[3]) ** 2 + 0.25 * fbm(x, z, 7, seed + 70) < 1)) K[c] = 1;
        if (groves.some(e => ((x - e[0]) / e[2]) ** 2 + ((z - e[1]) / e[3]) ** 2 < 1)) { W[c] = 95; continue; }
        W[c] = [...flats, ...bare].some(q => toRect(q, x, z) < 2) ? 0 : Math.round(100 * woods * sm((fbm(x, z, 24, seed + 60) - 0.1) / 0.5) * sm((f - beach) / 6));
    }
    // one steps ashore straight south of the middle of it, on the sand; the boat lies just afloat out from there (they all look south)
    const landing = [...from]; for (let n = 0; n < 200 && coast(...landing) > 4.2; n++) landing[1] += 0.5;
    const boat = [...landing]; for (let n = 0; n < 80 && coast(...boat) > -1.1; n++) boat[1] += 0.5;
    const half = (landing[1] + to[1]) / 2, ways = [[[landing[0], landing[1] + 1], [landing[0] + (seed % 2 ? 1.6 : -1.6), half + 2], [(landing[0] + to[0]) / 2, half - 3], to], ...paths];
    return { id, name, x0, z0, wide, deep, H, K, W, S, F, landing, boat, ways, flats, bare, ...more };
}

// ---------- where they lie ----------
// Fights to the east of home, puzzles to the west; the further off, the harder. (The middle of each.)
export const SPOTS = {
    farm: [556, 6], well: [284, -508], queue: [276, 498], crowd: [846, -494], guns: [838, 506], swarm: [566, 1002], closing: [1076, -8], surveyor: [552, -1004],
    pond: [-564, -6], scales: [-276, -496], sizes: [-284, 506], shade: [-838, 492], heads: [-848, -506], years: [-1078, 8], twin: [-556, 996], echo: [-566, -998], door: [6, -1006],
    garden: [6, 994], numbers: [-1076, 998], lost: [1076, -1004], yard: [-1062, -1002],
    crows: [-284, 1494], seek: [284, 1500], rings: [842, 1494], lantern: [-842, 1500],
    sheep: [-1598, 6], egg: [-1602, 1006], soup: [1598, -6], letters: [1602, 994],
    goat: [-1598, -494], bees: [-1602, 506], fog: [-1598, -994], fish: [1564, 1494], nightfall: [1300, -410], stores: [640, -1700],
    piano: [4, 1886], dark: [-556, 1894], wall: [564, 1894], bell: [-1102, 1906],   // (for two: src/duo)
};
const moved = (id, [cx, cz]) => { const [x, z] = SPOTS[id], dx = x - cx, dz = z - cz; return { p: (q) => [q[0] + dx, q[1] + dz, ...q.slice(2)], r: (q) => [q[0] + dx, q[1] + dz, q[2] + dx, q[3] + dz] }; };   // (what was put round one middle, put round its island's)
// ---------- the two with nothing lent ----------
const foesOf = (id, list) => list.map(([k, x, z, big], i) => ({ id: `${id}.${k}`, home: [x, z], seed: 7001 + (i + id.length) * 7919, ...(big ? { big: true } : {}) }));
// What can be broken there (works.js): walls — [x0, z0, x1, z1] —, and houses — the squares of two corners of their walls, and their doors.
const builtOf = (id, m, { soft = [], houses = [], crates = [] }) => {
    const all = houses.map(([a, b, c, d, ...doors], i) => houseOf(`${id}.h${i}`, ...m.p([a, b]), ...m.p([c, d]), doors.map(m.p)));
    return { works: Object.assign({}, wallsOf(soft.map(m.r)), cratesOf(crates.map(m.p)), ...all.map(h => h.works)), houses: all.map(h => h.house) };
};
const wild = (id, mid, { ruins, foes, barrels, snags, ...more }) => { const m = moved(id, mid); return { id, ruins: ruins.map(([kind, ...q]) => [kind, ...m.p(q)]), foes: foesOf(id, foes.map(([k, ...q]) => [k, ...m.p(q)])), stage: { ...builtOf(id, m, more), barrels: barrels.map(m.p), snags: snags.map(m.p), hole: (more.hole ?? []).map(m.p) }, ...(more.box ? { box: m.p(more.box) } : {}) }; };
export const FARM = wild('farm', [788, -28], {
    ruins: [['farmhouse', 795, -18, -1.1, 6311], ['farmhouse', 783, -37, 0.3, 7703]],
    foes: [['0', 787, -26], ['1', 791, -29], ['2', 784, -28]],
    barrels: [[788, -24], [785, -32], [780, -25]], snags: [[794, -25], [781, -30]],
    houses: [[789, -40, 794, -36, [791, -36]]],
});
export const WELL = wild('well', [750, -36], {
    ruins: [['well', 744, -34, 0, 31]], foes: [['d.0', 751, -39, true], ['d.1', 756.5, -36]],
    barrels: [[754, -42], [748, -39], [760, -34], [741, -29]], snags: [[757, -43], [747, -29]],
    hole: [[743, -35], [744, -35], [743, -34], [744, -34]], box: [745, -43],   // the well: one can go down it; the strongbox is behind it
});
export const WILDS = [FARM, WELL];
export const PACK = { crowbar: 1, machete: 1, pistol: 1, padded: 1, rounds: 24, bandage: 4 };   // what the crate by the landing of each fight's island has in it: each made up to so many
// ---------- the puzzles of puzzles.js ----------
const atDoor = moved('door', [-810, -31]).p;
export const PLACES = {
    door: atDoor([-810, -4]), dials: atDoor([-797, -19]), prints: { red: atDoor([-827, -25]), yellow: atDoor([-805, -53.5]) }, field: atDoor([-810, -35]),
    twin: { axis: SPOTS.twin[0], north: SPOTS.twin[1] - 8, cell: 2, gap: 1.5 },
    echo: { x: SPOTS.echo[0], south: SPOTS.echo[1] + 15 },
};
const T = PLACES.twin, E = PLACES.echo;
// ---------- the six with heavy weapons ----------
// Each with a desk: what is lent for it (heavyfight.js), who waits for it to begin — they stand where they
// are put until one says so (`waits`) —, and what is in the way. foes: [kind, x, z, [the way a gun on a post looks]]
const D = (id, name, desk, kit, foes, more = {}) => ({ id, name, desk, kit, foes, walls: [], barrels: [], snags: [], ...more });
// waves: [[round, how many of the foes, in their order], …] · roles by number · dig, boards: works.js · soft: walls that give
const row = (n, x, z, dx, dz, kind = 'hollow') => Array.from({ length: n }, (_, i) => [kind, x + dx * i, z + dz * i]);
const EXERCISES = [
    // A compact practice yard. First threat down the centre, two openings to either side.
    D('yard', 'The Breakyard', [-2, 8], { gravity: 1 }, [
        ['great', 0, -1], ['hollow', -3, 2], ['hollow', 3, 1], ['hollow', -3, -4], ['hollow', 4, -4],
    ], { at: [0, 0], loan: true, roles: ['brute', 'flank', 'hook', 'shield', 'spitter'],
        soft: [[-9, -4, -6, -3], [6, -3, 10, -2], [-7, 4, -5, 5], [5, 4, 7, 5], [-2, -8, 3, -7]], houses: [[-13, 7, -8, 11, [-8, 9]]],
        barrels: [[-4, 1], [2, -3], [0, 9], [-6, -6]], snags: [[-7, 0], [8, 3]] }),
    D('queue', 'The Queue', [-10, -757], { railgun: 4 }, [...row(6, -21, -764, 0, -2), ...row(7, -1, -766, 1.4, -1.4)], { at: [-9, -767], booth: [[-21, -780], [11, -778]] }),
    D('crowd', 'The Crowd', [-62, -783], { gravity: 2, rocket: 4 }, Array.from({ length: 12 }, (_, i) => { const a = (i + 0.5) / 12 * Math.PI * 2, r = i % 2 ? 11 : 9; return ['hollow', Math.round(-62 + Math.sin(a) * r), Math.round(-783 + Math.cos(a) * r)]; }), { at: [-62, -783] }),
    D('guns', 'The Guns', [-59, -816], { mortar: 6 }, [['turret', -70, -828, [0, 1]], ['turret', -50, -829, [0, 1]], ['turret', -60, -834, [0, 1]], ['turret', -60, -841, [0, 1]], ['hollow', -66, -836], ['hollow', -54, -836]], { at: [-60, -829],
        walls: [[-64, -821, -55, -820], [-73, -823, -67, -822], [-53, -824, -47, -823], [-64, -830, -63, -826], [-57, -831, -56, -826], [-70, -833, -65, -832], [-55, -834, -50, -833]] }),
    D('swarm', 'The Swarm', [40, -781], { emp: 2, sentry: 1 }, [['drone', 34, -794], ['drone', 37, -796], ['drone', 40, -794], ['drone', 43, -796], ['drone', 46, -794], ['drone', 35, -806], ['drone', 38, -808], ['drone', 42, -808], ['drone', 45, -806]], { at: [40, -788] }),
    D('closing', 'Closing Time', [40, -831], { sentry: 2, c4: 4 }, [...row(5, 32, -847, 4, 0), ...row(4, 58, -840, 0, 4), ...row(4, 22, -840, 0, 4), ['great', 40, -853], ['hollow', 36, -853], ['hollow', 44, -853]], { at: [40, -836],
        soft: [[34, -836, 37, -835], [43, -836, 46, -835], [33, -834, 34, -830], [46, -834, 47, -830]], houses: [[51, -854, 56, -850, [53, -850]]], dig: true, boards: 4 }),
    D('surveyor', 'The Surveyor', [-10, -833], { rocket: 4, railgun: 3, airstrike: 2, emp: 1 }, [['strider', -10, -856]], { at: [-10, -850],
        soft: [[-19, -843, -16, -842], [-4, -844, 0, -843], [-13, -850, -10, -849], [3, -853, 6, -852], [-23, -853, -20, -852]], barrels: [[-15, -854], [-3, -851], [-8, -858], [-20, -847], [2, -847]] }),
    // Nightfall (Mikko 27.12.2026: "kaivaa juoksuhautoja tai esteitä … hajoavia talojakin"): three rounds of daylight to
    // dig in by a cottage, and then they come, three times. They stand and wait round the edge of it all the while.
    D('nightfall', 'Nightfall', [3, 6], { grenade: 3, bottle: 2 }, [
        ['hollow', -7, -14], ['hollow', 0, -15], ['hollow', 7, -14], ['hollow', 14, -7],
        ['hollow', -3, -15], ['hollow', -10, -14], ['hollow', -15, -5], ['hollow', 10, -14], ['hollow', 15, -2],
        ['great', 3, -15], ['hollow', -14, -9], ['hollow', -15, 1], ['hollow', 13, -11], ['hollow', 15, 4],
    ], { at: [0, -1], loan: { bandages: 4, armour: { dt: 1, dr: 0.1 } }, dig: true, boards: 5, waves: [[4, 4], [7, 5], [10, 5]],
        roles: [null, null, null, 'bottle', 'brute', 'bomber', null, 'gunner', null, null, 'bomber', 'hook', 'bottle', null],
        soft: [[-10, -4, -7, -3], [7, -6, 11, -5], [-12, 5, -11, 8]], houses: [[-4, -3, 1, 1, [-1, 1], [1, -1]]],
        barrels: [[5, -4], [-8, 1], [10, 1], [-2, -9]], snags: [[-11, -9], [11, -10]] }),
    // SAFE KEEPING (act 2; Mikko 28.12.2026: "tehdään tänne sitten niitä kapinallisia ihmissaaritaisteluita"): people with
    // guns (gunmen.js), who want what is in the company's store. One keeps the door shut. The card does not say what is behind it.
    D('stores', 'Safe Keeping', [-6, 7], { grenade: 2 }, [
        ['leaver', 14, -4], ['lobber', 4, -15],
        ['rifleman', -3, -15], ['lobber', -14, -6], ['breacher', 14, 1],
        ['leaver', -7, -13], ['leaver', 6, -13], ['breacher', 0, -14],
    ], { at: [0, -1], people: true, north: true, dark: true, loan: { arms: ['smg', 'shotgun', 'pistol', 'crowbar'], shots: { rounds: 60, shells: 10 }, first: 'smg', ammo: 'rounds', bandages: 3, armour: { dt: 1, dr: 0.15 } }, dig: true, boards: 3, waves: [[3, 2], [6, 3]],
        crates: [[-7, 3], [-6, 3], [-5, 3], [4, 2], [5, 2], [6, 2], [-1, -1], [0, -1], [1, -1], [-11, -2], [-11, -1], [10, -3], [10, -2], [-6, -7], [-5, -7], [5, -8], [6, -8], [0, -10], [1, -10], [11, 5], [11, 6], [-12, 6]],
        soft: [[-4, -5, -2, -4], [8, -6, 11, -5]], houses: [[-3, 6, 4, 11, [0, 6]]],
        barrels: [[-9, -5], [3, -6], [8, 1], [-1, 3]], snags: [[-13, -11], [12, -11]] }),
].map(d => ({ ...d, desk: d.desk, foes: d.foes.map(([kind, x, z, face], i) => ({ id: `${['drone', 'turret', 'strider'].includes(kind) ? 'mach' : 'drill'}.${d.id}.${i}`, kind, home: [Math.floor(x) + 0.5, Math.floor(z) + 0.5], face, seed: 9001 + i * 7919, waits: true, ...(d.people && i < (d.waves ?? []).reduce((n, w) => n + w[1], 0) ? { later: true } : {}), yaw: Math.atan2((d.id === 'queue' ? (x < -10 ? -21 : 11) : d.desk[0]) - x, (d.id === 'queue' ? (x < -10 ? -780 : -778) : d.desk[1]) - z), ...(kind === 'great' ? { big: true } : {}) })) }));
// (each was set out round a middle of its own; here it is put on its island) ground: what is level and open there
const GROUNDS = { yard: [-14, -14, 14, 14], queue: [-27, -783, 15, -752], crowd: [-77, -798, -47, -768], guns: [-78, -847, -42, -811], swarm: [27, -812, 55, -776], closing: [18, -857, 62, -825], surveyor: [-29, -866, 11, -829], nightfall: [-17, -17, 17, 13], stores: [-17, -17, 17, 15] };
export const DRILLS = EXERCISES.map((d) => {
    const g = GROUNDS[d.id], m = moved(d.id, [Math.round((g[0] + g[2]) / 2), Math.round((g[1] + g[3]) / 2)]), { p, r } = m, [x0, z0, x1, z1] = r(g);
    return { ...d, ...builtOf(d.id, m, d), desk: p(d.desk), at: p(d.at), foes: d.foes.map(f => ({ ...f, home: p(f.home) })), walls: d.walls.map(r), barrels: d.barrels.map(p), snags: d.snags.map(p), ...(d.booth ? { booth: d.booth.map(p) } : {}), ground: { x0, z0, x1, z1 } };
});
// ---------- the villages where it may come to a fight (adventure/engine.js A.fight) ----------
// Their houses and fences can be broken, as those of a fight; who fights there is somebody of the story until then.
export const VILLAGES = ADVENTURES.filter(A => A.fight).map((A) => {
    const p = ([x, z]) => [x + A.at[0], z + A.at[1]], F = A.fight, all = F.houses.map(([[a, b, c, d], doors, windows], i) => houseOf(`${A.id}.h${i}`, ...p([a, b]), ...p([c, d]), doors.map(p), windows.map(p)));
    return { id: A.id, at: A.at, says: F.says, stage: { works: Object.assign({}, ...all.map(h => h.works), fencesOf((F.fences ?? []).map(p)), cratesOf((F.crates ?? []).map(p))), houses: all.map(h => h.house), barrels: (F.barrels ?? []).map(p), snags: [] },
        foes: Object.entries(F.foes).map(([id, kind], i) => ({ id: `raid.${A.id}.${id}`, who: id, kind, home: p([i * 2, 0]), seed: 5003 + i * 7919, look: A.people[id].look, waits: true, later: true })) };
});
export const DRILL_GROUND = DRILLS.map(d => d.ground);
// ---------- the puzzles of riddles.js ----------
// where each is: the north-west corner of a court, and how large a square of it is — one comes into each from the south —, or the middle of what is not one
const courtAt = (id, cell, n = 9) => ({ x: SPOTS[id][0] - Math.round(cell * n / 2), z: SPOTS[id][1] - Math.round(cell * n / 2), cell, n });
export const COURTS = { pond: courtAt('pond', 1.8), years: courtAt('years', 2), sizes: courtAt('sizes', 2), shade: courtAt('shade', 2), heads: [...SPOTS.heads], scales: [...SPOTS.scales] };
export const PLOT = courtAt('garden', 1.6, 11);   // the Gardener's (programs.js)
// the ground laid with slabs, where nothing grows: both gardens of the Twin, the court of the Echo, the stones one stands on, the dials and the doorstep
const PAVED = [[T.axis - 16.2, T.north - 0.6, T.axis + 16.2, T.north + 14.6], [E.x - 7, E.south - 32.6, E.x + 7, E.south + 0.4], ...[PLACES.prints.red, PLACES.prints.yellow, PLACES.door].map(([x, z]) => [x - 1.2, z - 1.2, x + 1.2, z + 1.2]), [PLACES.dials[0] - 2.2, PLACES.dials[1] - 0.6, PLACES.dials[0] + 2.2, PLACES.dials[1] + 1.6]];
for (const c of Object.values(COURTS)) if (c.cell) PAVED.push([c.x - 1.2, c.z - 1.2, c.x + c.n * c.cell + 1.2, c.z + c.n * c.cell + 1.2]);
PAVED.push([COURTS.heads[0] - 7, COURTS.heads[1] - 4, COURTS.heads[0] + 7, COURTS.heads[1] + 4], [COURTS.scales[0] - 6, COURTS.scales[1] - 3, COURTS.scales[0] + 6, COURTS.scales[1] + 3.4]);
PAVED.push([PLOT.x - 1, PLOT.z - 1, PLOT.x + PLOT.n * PLOT.cell + 1, PLOT.z + PLOT.n * PLOT.cell + 3.4], [SPOTS.numbers[0] - 3, SPOTS.numbers[1] + 0.5, SPOTS.numbers[0] + 4, SPOTS.numbers[1] + 4]);
for (const [x, z] of [...HIDING.map(p => p.at), POST]) PAVED.push([SPOTS.seek[0] + x - 1.7, SPOTS.seek[1] + z - 1.4, SPOTS.seek[0] + x + 1.7, SPOTS.seek[1] + z + 1.9]);
PAVED.push([SPOTS.crows[0] - 10.6, SPOTS.crows[1] - 12.6, SPOTS.crows[0] + 10.6, SPOTS.crows[1] + 11], [SPOTS.lantern[0] - 6.4, SPOTS.lantern[1] - 6.4, SPOTS.lantern[0] + 6.4, SPOTS.lantern[1] + 6.4], [SPOTS.rings[0] - 1.6, SPOTS.rings[1] + 11.4, SPOTS.rings[0] + 1.6, SPOTS.rings[1] + 14.6]);
PAVED.push([SPOTS.sheep[0] - 4.4, SPOTS.sheep[1] - 11.8, SPOTS.sheep[0] + 4.4, SPOTS.sheep[1] - 5.8], [SPOTS.egg[0] - 7.2, SPOTS.egg[1] - 10.6, SPOTS.egg[0] + 7.2, SPOTS.egg[1] + 6.4], [SPOTS.soup[0] - 6.4, SPOTS.soup[1] - 4.4, SPOTS.soup[0] + 6.4, SPOTS.soup[1] + 4.4]);
PAVED.push([SPOTS.letters[0] - 17, SPOTS.letters[1] - 6, SPOTS.letters[0] + 17, SPOTS.letters[1] + 3.4], [SPOTS.letters[0] - 2.4, SPOTS.letters[1] + 3.4, SPOTS.letters[0] + 2.6, SPOTS.letters[1] + 8]);   // (a village green, kept short)
PAVED.push([SPOTS.fog[0] - 15.5, SPOTS.fog[1] - 12.8, SPOTS.fog[0] + 15.5, SPOTS.fog[1] + 13]);
PAVED.push([SPOTS.goat[0] - 6.6, SPOTS.goat[1] - 5.8, SPOTS.goat[0] + 6.6, SPOTS.goat[1] + 5.8], [SPOTS.bees[0] - 11.8, SPOTS.bees[1] - 10.8, SPOTS.bees[0] + 11.8, SPOTS.bees[1] + 10.8], [SPOTS.fish[0] - 9, SPOTS.fish[1] - 6.2, SPOTS.fish[0] + 9, SPOTS.fish[1] + 7.6]);
PAVED.push([SPOTS.lost[0] - 9.6, SPOTS.lost[1] - 7.6, SPOTS.lost[0] + 9.6, SPOTS.lost[1] + 7.6]);   // (the Lost Property Office's: lostview.js)
PAVED.push([SPOTS.piano[0] - 7, SPOTS.piano[1] - 11, SPOTS.piano[0] + 7, SPOTS.piano[1] + 11], [SPOTS.dark[0] - 7, SPOTS.dark[1] - 11, SPOTS.dark[0] + 7, SPOTS.dark[1] + 11], [SPOTS.wall[0] - 8.6, SPOTS.wall[1] - 6.6, SPOTS.wall[0] + 8.6, SPOTS.wall[1] + 8], [SPOTS.bell[0] - 5, SPOTS.bell[1] - 5, SPOTS.bell[0] + 5, SPOTS.bell[1] + 5]);
export const pavedAt = (x, z) => PAVED.some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3]);
// ---------- the islands ----------
// An island round what is on it: `half` how far that reaches from the middle, east and north; spit: how much further the
// land runs out to the landing (where they must not see one step ashore).
function islet(id, name, kind, half, { spit = 0, woods = 0.7, to = half[1], flats, bare = [], ...more }) {
    const [x, z] = SPOTS[id], seed = 300 + Object.keys(SPOTS).indexOf(id) * 97, h = (n) => hash(seed, n, 5), a = half[0] * 1.3 + 12, b = half[1] * 1.3 + 12, turn = (h(1) - 0.5) * 0.5, way = -Math.PI * (0.15 + 0.7 * h(2));
    // the round of it; a lobe to the north somewhere, a smaller one to a side; and the spit
    const blobs = [[x, z, a, b, turn], [x + Math.cos(way) * a * 0.62, z + Math.sin(way) * b * 0.62, a * 0.55, b * 0.55], [x + (h(3) < 0.5 ? -1 : 1) * a * 0.66, z + b * 0.35, a * 0.42, b * 0.42], ...(spit ? [[x, z + half[1] + spit * 0.6, 17, spit]] : [])];
    const lo = (i) => Math.min(...blobs.map(q => q[i] - q[i + 2])) - 20, hi = (i) => Math.max(...blobs.map(q => q[i] + q[i + 2])) + 20, down = (v, o) => Math.floor((v + o) / 20) * 20 - o, up = (v, o) => Math.ceil((v + o) / 20) * 20 - o;
    const x0 = down(lo(0), 150), z0 = down(lo(1), 100), box = [x0, z0, up(hi(0), 150) - x0, up(hi(1), 100) - z0], own = [{ x0: x - half[0], z0: z - half[1], x1: x + half[0], z1: z + half[1], h: 2 }];
    const l = made({ id, name, kind, box, blobs, seed, woods, high: 1.6, from: [x, z + half[1]], to: [x, z + to], flats: flats ?? own, bare: [...own, { x0: x - 13, z0: z, x1: x + 13, z1: z + b + spit * 2 + 6 }, ...bare], ...more });   // (nothing tall to the south of it: the view is from there)
    if (kind === 'fight') l.crate = [l.landing[0] - 5, l.landing[1] - 5.5];
    return l;
}
// An adventure's island (adventure/): its shape is in its own file, measured from its middle; where a place of it is seen from
// — the open ground to the south of what stands there — no tree grows.
function told(A) {
    const [x, z] = A.at, L = A.land, p = (q) => [q[0] + x, q[1] + z, ...q.slice(2)], r = (q) => ({ ...q, x0: q.x0 + x, z0: q.z0 + z, x1: q.x1 + x, z1: q.z1 + z }), blobs = L.blobs.map(p);
    const lo = (i) => Math.min(...blobs.map(q => q[i] - Math.max(q[2], q[3]))) - 14, hi = (i) => Math.max(...blobs.map(q => q[i] + Math.max(q[2], q[3]))) + 14, down = (v, o) => Math.floor((v + o) / 20) * 20 - o, up = (v, o) => Math.ceil((v + o) / 20) * 20 - o;
    const x0 = down(lo(0), 150), z0 = down(lo(1), 100), open = (L.bare ?? []).map(q => r({ x0: q[0], z0: q[1], x1: q[2], z1: q[3] }));
    const { ways = [], paved, floors, ...land } = L;
    return made({ ...land, id: A.id, name: A.name, kind: 'story', set: 'adventure', dark: !!A.dark, north: !!A.north, mark: A.mark, says: A.says, blobs, box: [x0, z0, up(hi(0), 150) - x0, up(hi(1), 100) - z0], from: p(L.from), to: p(L.to), hills: (L.hills ?? []).map(h => ({ ...h, at: p(h.at) })), flats: L.flats.map(r), bare: open, quays: (L.quays ?? []).map(r), sands: (L.sands ?? []).map(p), groves: (L.groves ?? []).map(p), paths: ways.map(w => w.map(p)) });
}
for (const A of ADVENTURES) for (const q of [...A.land.paved ?? [], ...A.land.floors ?? []]) PAVED.push([q[0] + A.at[0], q[1] + A.at[1], q[2] + A.at[0], q[3] + A.at[1]]);
const drill = (id, says) => { const d = DRILLS.find(o => o.id === id), g = d.ground; return islet(id, d.name, 'fight', [(g.x1 - g.x0) / 2, (g.z1 - g.z0) / 2], { to: d.desk[1] + 2 - SPOTS[id][1], flats: [{ ...g, h: 2 }], drill: id, mark: 'heavy.' + id, says, woods: 0.6, ...(d.north ? { north: true, dark: true, coat: true, hour: 17.2, moon: 0.5 } : {}) }); };
const trial = (id, name, half, says, more = {}) => islet(id, name, 'puzzle', half, { set: 'trial', mark: 'trial.' + id, says, ...more });
// for two (src/duo): one waits for company, or somebody is lent
const two = (id, name, half, says, more = {}) => islet(id, name, 'two', half, { set: 'trial', two: true, mark: 'two.' + id, says, ...more });
const court = (id, name, says, half = [10.5, 11]) => islet(id, name, 'puzzle', half, { set: 'curious', mark: 'cur.' + id, says });
export const OUTER = [
    islet('farm', 'Low Farm', 'fight', [15, 16], { spit: 20, to: 8, mark: 'fight.farm', woods: 0.55, says: 'LOW FARM. A board on the beach says: “Two farmhouses. Nobody home, three times. Please take what you need from the crate.”' }),
    islet('well', 'Broken Well', 'fight', [13, 12], { spit: 24, to: 6, mark: 'fight.well', woods: 0.55, says: 'BROKEN WELL. A board on the beach says: “Two villages. One well. Please do not help.”' }),
    drill('yard', 'THE BREAKYARD. A bell by a desk. “Borrow our tools. Leave the red squares before the next blow.”'),
    drill('queue', 'THE QUEUE. Two lines of people, and a counter that is not open. There is a desk with a flag, and a bell on it.'),
    drill('crowd', 'THE CROWD. A great many people, standing in a ring, looking inwards. The desk with the bell is in the middle of it.'),
    drill('guns', 'THE GUNS. Walls, and guns on posts between them. Nothing moves until the bell on the desk is rung.'),
    drill('swarm', 'THE SWARM. Nine drones, asleep on the grass. There is a desk with a flag, and a bell on it.'),
    drill('closing', 'CLOSING TIME. They are standing on three sides of the desk already. They have been asked to wait for the bell.'),
    drill('surveyor', 'THE SURVEYOR. It stands at the far end of the field, as tall as a house, on four legs. It has been asked to wait for the bell.'),
    drill('nightfall', 'NIGHTFALL. A cottage, a spade, and three hours of daylight. They are standing round the edge of the field, looking at their watches.'),
    drill('stores', 'SAFE KEEPING. A store with its door shut, and a desk with a bell on it. Somebody has piled up crates to be behind. You have your coat on.'),
    court('pond', 'The Pond', 'THE POND. It is the middle of summer, and it is frozen.'),
    court('scales', 'The Scales', 'THE SCALES. A pair of scales, and nine geese in a row, waiting to be told something.', [8, 7]),
    court('sizes', 'The Sizes', 'THE SIZES. Walls with holes in them, too small for you; hedges, too high; and somebody has put out cakes.'),
    court('shade', 'The Shade', 'THE SHADE. A very bright lamp on a very long arm. A card says: “Guests are asked to keep out of the light.”'),
    court('heads', 'The Committee', 'THE COMMITTEE. Stone heads on stone pillars. They stopped talking when you came ashore.', [9, 8]),
    court('years', 'The Years', 'THE YEARS. An old walled garden, most of it fallen down, and somewhere in it a bell.'),
    islet('twin', 'The Twin', 'puzzle', [18.5, 11], { set: 'patience', mark: 'pat.twin', says: 'THE TWIN. Two gardens, side by side, exactly alike. The left one has no way in.' }),
    islet('garden', 'The Gardener', 'puzzle', [10.5, 13], { set: 'code', mark: 'code.garden', says: 'THE GARDENER. A garden, a small machine with a watering can, and a desk with a computer on it. The machine is waiting to be told what to do.' }),
    islet('numbers', 'The Numbers', 'puzzle', [8.5, 8], { set: 'code', mark: 'code.numbers', says: 'THE NUMBERS. A mast, a hut, and a voice, reading out something that is not words.' }),
    islet('lost', 'Lost Property', 'story', [10, 8.5], { set: 'story', mark: 'story.lost', says: 'LOST PROPERTY. An office, open. A gentleman on a bench, waiting. On the shelf behind the counter there is a suitcase with your name on it.' }),
    islet('echo', 'The Echo', 'puzzle', [9.5, 19], { set: 'patience', mark: 'pat.echo', says: 'THE ECHO. A long court with three gates in it, one behind the other. What you do in there is done again, a little later.' }),
    islet('door', 'The Door', 'puzzle', [21, 30], { set: 'patience', mark: 'pat.door', to: 31,
        hills: [{ at: PLACES.door, r: 17, top: 4, high: 3 }], flats: [{ x0: SPOTS.door[0] - 20, z0: SPOTS.door[1] - 25, x1: SPOTS.door[0] + 20, z1: SPOTS.door[1] + 7, h: 2 }],
        says: 'THE DOOR. A hill, and on the hill a door, and no house. Behind it are heaps of painted sticks, and a stone with three faces.' }),
    trial('crows', 'The Scarecrows', [12.5, 14.5], 'THE SCARECROWS. A field, with four scarecrows in it. They were not all facing this way a moment ago.', { woods: 0.5 }),
    trial('seek', 'Hide and Seek', [13.5, 12.5], 'HIDE AND SEEK. A meadow with a great many things left standing on it. Somewhere, somebody small is holding their breath.', { woods: 0.8 }),
    trial('rings', 'The Rings', [22, 17], 'THE RINGS. Rings on poles, out over the sea and back, and a small drone with a parcel under it. The parcel is ticking. No: that is a watch.', { woods: 0.4, bare: [{ x0: SPOTS.rings[0] - 16, z0: SPOTS.rings[1] - 44, x1: SPOTS.rings[0] + 40, z1: SPOTS.rings[1] - 14 }] }),
    trial('lantern', 'The Lantern', [9, 8.5], 'THE LANTERN. It stands on a pillar, and it is not lit. Everything one would need is lying about, except the stairs.', { woods: 0.7 }),
    trial('sheep', 'The Sheepdog', [13.5, 14.5], 'THE SHEEPDOG. A field with a pen in it, and seven sheep. The board by the way in says six.', { woods: 0.5 }),
    trial('egg', 'The Egg', [9.5, 11.5], 'THE EGG. A slope, six boulders at the top of it, and at the foot of it a nest. Something in the nest is humming.', { woods: 0.6 }),
    trial('soup', 'The Soup', [9.5, 8.5], 'THE SOUP. A kitchen without a house round it. Somebody’s grandmother is waiting by the pot, and she has laid the table for you.', { woods: 0.7 }),
    trial('letters', 'The Letters', [19.5, 9.5], 'THE LETTERS. Six houses, and no name on any of them. A postman’s basket is standing in the road, without the postman.', { woods: 0.5 }),
    trial('goat', 'The Goat', [10.5, 8.5], 'THE GOAT. A ledge with a small house on it, and at the foot of it a goat, looking up. It has a key on its collar.', { woods: 0.6 }),
    trial('bees', 'The Bees', [13.5, 13], 'THE BEES. A field, a swarm on a tree, and a house to let. They will not go in by themselves. They are waiting to be asked, in flowers.', { woods: 0.5 }),
    trial('fog', 'The Fog', [16.5, 15], 'THE FOG. You step ashore, and there is nothing there. Then, somewhere in the nothing, a bell.', { woods: 0 }),
    trial('fish', 'The Fishing Match', [11, 9.5], 'THE FISHING MATCH. A pond, two buckets, and a gull in a cap. It has kept a place for you.', { woods: 0.6 }),
    two('piano', 'The Piano', [7.5, 12], 'THE PIANO. A garden with a great many flowerpots in it, a piano by the gate, and a stage at the far end. It has a handle at either end.', { woods: 0.6 }),
    two('dark', 'The Dark', [8, 12], 'THE DARK. It is night here, and it has been for some time. A lamp on this side, a lamp on that side, and a floor between them, mostly.', { woods: 0.6, hour: 23.2, moon: 0.2 }),
    two('wall', 'The Neighbours', [9.5, 8.5], 'THE NEIGHBOURS. Two gardens, and a wall between them. There is a gate to each. They cannot both be yours.', { woods: 0.6 }),
    two('bell', 'The Big Bell', [7.5, 6.5], 'THE BIG BELL. A very large bell in a very small tower, and two ropes. One of the ropes has been used more than the other.', { woods: 0.6 }),
    ...ADVENTURES.map(told),
];
