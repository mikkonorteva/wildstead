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
// ---------- the two out in the country ----------
const foesOf = (id, list) => list.map(([k, x, z, big], i) => ({ id: `${id}.${k}`, home: [x, z], seed: 7001 + (i + id.length) * 7919, ...(big ? { big: true } : {}) }));
// WHAT LIES ABOUT (Mikko 28.12.2026: "aseitakaan ei anneta aina noin vaan, vaan ne pitää kerätä/ostaa"): nobody lends or hands
// out anything. What there is to fight with was left there by somebody, and is picked up (isle/finds.js) — or it is bought, on
// the beach (cass.js) — or one has it already.
//   { id, at, name, look, says, form,
//     kit   heavy weapons (heavyfight.js), used on that island and not carried off · once  things for one's bag, once for all
//     upTo  things for one's bag, made up to so many, each time the island begins · begins  to take it is to begin the fight }
const findsOf = (m, list = []) => list.map(f => ({ form: 'tin', ...f, at: m.p(f.at) }));
// What can be broken there (works.js): walls — [x0, z0, x1, z1] —, and houses — the squares of two corners of their walls, and their doors.
// (a house: [two corners, the doors…], or — with windows one can see, shoot and climb through — { box, doors, windows }; called: its look goes by its name (cellhouse.js))
const builtOf = (id, m, { soft = [], houses = [], crates = [], fences = [] }) => {
    const all = houses.map((o) => (Array.isArray(o) ? { box: o.slice(0, 4), doors: o.slice(4) } : o)).map(({ box: [a, b, c, d], doors, windows, called }, i) => houseOf(`${id}.${called ?? 'h' + i}`, ...m.p([a, b]), ...m.p([c, d]), doors.map(m.p), windows ? windows.map(m.p) : null));
    return { works: Object.assign({}, wallsOf(soft.map(m.r)), cratesOf(crates.map(m.p)), fencesOf(fences.map(m.p)), ...all.map(h => h.works)), houses: all.map(h => h.house) };
};
const wild = (id, mid, { ruins, foes, barrels, snags, finds, ...more }) => { const m = moved(id, mid); return { id, finds: findsOf(m, finds), ruins: ruins.map(([kind, ...q]) => [kind, ...m.p(q)]), foes: foesOf(id, foes.map(([k, ...q]) => [k, ...m.p(q)])), stage: { ...builtOf(id, m, more), barrels: barrels.map(m.p), snags: snags.map(m.p), hole: (more.hole ?? []).map(m.p) }, ...(more.box ? { box: m.p(more.box) } : {}) }; };
export const FARM = wild('farm', [788, -28], {
    ruins: [['farmhouse', 795, -18, -1.1, 6311], ['farmhouse', 783, -37, 0.3, 7703]],
    foes: [['0', 787, -26], ['1', 791, -29], ['2', 784, -28]],
    barrels: [[788, -24], [785, -32], [780, -25]], snags: [[794, -25], [781, -30]],
    houses: [[789, -40, 794, -36, [791, -36]]],
    finds: [{ id: 'gun', at: [792.5, -37.5], name: 'A bread tin', look: 'A bread tin, on the floor. It has been pushed as far into the corner as it goes.', once: { pistol: 1 }, upTo: { rounds: 12, bandage: 2 }, says: 'Under a loaf that is mostly stone now' },
        { id: 'bar', at: [786, -4], form: 'bar', name: 'A crowbar', look: 'A crowbar, stuck in the grass. Somebody has got this far with it.', once: { crowbar: 1 }, says: 'It comes out of the ground quite willingly' }],
});
export const WELL = wild('well', [750, -36], {
    ruins: [['well', 744, -34, 0, 31]], foes: [['d.0', 751, -39, true], ['d.1', 756.5, -36]],
    barrels: [[754, -42], [748, -39], [760, -34], [741, -29]], snags: [[757, -43], [747, -29]],
    hole: [[743, -35], [744, -35], [743, -34], [744, -34]], box: [745, -43],
    finds: [{ id: 'blade', at: [762.5, -30.5], form: 'bar', name: 'A machete', look: 'A machete, left in a stump. The path it was cutting stops here.', once: { machete: 1 }, says: 'The stump lets go of it' }, { id: 'tin', at: [746.5, -26.5], name: 'A lunch tin', look: 'A lunch tin. The name on the lid has been scratched out, carefully.', upTo: { bandage: 3, rounds: 6 }, says: 'No lunch' }],   // the well: one can go down it; the strongbox is behind it
});
export const WILDS = [FARM, WELL];
// ---------- the puzzles of puzzles.js ----------
const atDoor = moved('door', [-810, -31]).p;
export const PLACES = {
    door: atDoor([-810, -4]), dials: atDoor([-797, -19]), prints: { red: atDoor([-827, -25]), yellow: atDoor([-805, -53.5]) }, field: atDoor([-810, -35]),
    twin: { axis: SPOTS.twin[0], north: SPOTS.twin[1] - 8, cell: 2, gap: 1.5 },
    echo: { x: SPOTS.echo[0], south: SPOTS.echo[1] + 15 },
};
const T = PLACES.twin, E = PLACES.echo;
// ---------- those with heavy weapons ----------
// Each with what lies about there (finds), who is there — they stand where they are put until it begins (`waits`) —, and what
// is in the way. front: where one comes into it. foes: [kind, x, z, [the way a gun on a post looks]]
// HOW IT BEGINS (Mikko 28.12.2026: "taistelukelloja pitäisi välttää"): there is no bell. They see one (lookout.js), or one does
// something. eyes: { far: how far they see, round: to every side, shut: they look at something else } · all: when one has taken
// up all the heavy things · after: so many seconds after one has come onto the ground of it · on: what is said when it does
const D = (id, name, front, finds, foes, more = {}) => ({ id, name, front, finds, foes, walls: [], barrels: [], snags: [], eyes: {}, ...more });
// waves: [[round, how many of the foes, in their order], …] · roles by number · dig, boards: works.js · soft: walls that give
const row = (n, x, z, dx, dz, kind = 'hollow') => Array.from({ length: n }, (_, i) => [kind, x + dx * i, z + dz * i]);
const EXERCISES = [
    // A compact practice yard. First threat down the centre, two openings to either side.
    D('yard', 'The Breakyard', [-2, 10], [
        { id: 'well', at: [3.5, 10.5], form: 'gravity', name: 'A gravity well', look: 'It is on its side, on a sack. The sack is trying to get into it.', kit: { gravity: 1 }, says: 'It is heavier on the one side, and then on the other' },
        { id: 'gun', at: [-10.5, 9.5], form: 'case', name: 'A long case', look: 'A long case under the window. Whoever lived here did not get as far as opening it.', once: { shotgun: 1 }, upTo: { shells: 8 }, says: 'It smells of oil, and of somebody’s jersey' },
        { id: 'tin', at: [-4.5, 11.5], name: 'A lunch tin', look: 'A lunch tin. On the lid it says: “Back in five minutes.”', upTo: { rounds: 12, bandage: 3 }, says: 'One sandwich, long past it' },
    ], [
        ['great', 0, -1], ['hollow', -3, 2], ['hollow', 3, 1], ['hollow', -3, -4], ['hollow', 4, -4],
    ], { at: [0, 0], eyes: { far: 7 }, on: 'The big one has put down what it was breaking.', roles: ['brute', 'flank', 'hook', 'shield', 'spitter'],
        soft: [[-9, -4, -6, -3], [6, -3, 10, -2], [-7, 4, -5, 5], [5, 4, 7, 5], [-2, -8, 3, -7]], houses: [[-13, 7, -8, 11, [-8, 9]]],
        barrels: [[-4, 1], [2, -3], [0, 9], [-6, -6]], snags: [[-7, 0], [8, 3]] }),
    D('queue', 'The Queue', [-10, -757], [
        { id: 'rail', at: [-9.5, -756.5], form: 'railgun', name: 'A railgun', look: 'Somebody has put it down to keep their place in the line. They are not in the line.', kit: { railgun: 4 }, says: 'Four in it. It hums when it is level with people' },
        { id: 'tin', at: [-3.5, -755.5], name: 'A handbag', look: 'A handbag, standing where a person would stand.', upTo: { rounds: 12, bandage: 3 }, says: 'A number, on a slip of paper: 1 104. And under it' },
    ], [...row(6, -21, -764, 0, -2), ...row(7, -1, -766, 1.4, -1.4)], { at: [-9, -767], eyes: { far: 13 }, on: 'You have gone past the end of the line. All of them turn round.', booth: [[-21, -780], [11, -778]] }),
    D('crowd', 'The Crowd', [-62, -783], [
        { id: 'heap', at: [-61.5, -782.5], form: 'rocket', name: 'What they are looking at', look: 'A rocket launcher and two gravity wells, on a blanket. They look at it as one looks at somebody who has fallen over.', kit: { gravity: 2, rocket: 4 }, begins: true, says: 'It is quite warm, from being looked at' },
        { id: 'tin', at: [-57.5, -769.5], name: 'A picnic basket', look: 'A picnic basket. They have not touched it.', upTo: { rounds: 12, bandage: 3 }, says: 'Plates for twelve' },
    ], Array.from({ length: 12 }, (_, i) => { const a = (i + 0.5) / 12 * Math.PI * 2, r = i % 2 ? 11 : 9; return ['hollow', Math.round(-62 + Math.sin(a) * r), Math.round(-783 + Math.cos(a) * r)]; }), { at: [-62, -783], eyes: { shut: true }, on: 'Now they are looking at you.' }),
    D('guns', 'The Guns', [-59, -816], [
        { id: 'mortar', at: [-58.5, -815.5], form: 'mortar', name: 'A mortar', look: 'A mortar, and six for it, behind the first wall. There is a dent in the grass where somebody sat next to it for a long time.', kit: { mortar: 6 }, says: 'Six. They go over walls, and one hears about it later' },
        { id: 'tin', at: [-53.5, -813.5], name: 'A satchel', look: 'A satchel. The strap has been shot through.', upTo: { rounds: 12, bandage: 3 }, says: 'A drawing of the walls, with a line through them. The line stops' },
    ], [['turret', -70, -828, [0, 1]], ['turret', -50, -829, [0, 1]], ['turret', -60, -834, [0, 1]], ['turret', -60, -841, [0, 1]], ['hollow', -66, -836], ['hollow', -54, -836]], { at: [-60, -829], eyes: { far: 11 }, on: 'One of the guns has turned its head.',
        walls: [[-64, -821, -55, -820], [-73, -823, -67, -822], [-53, -824, -47, -823], [-64, -830, -63, -826], [-57, -831, -56, -826], [-70, -833, -65, -832], [-55, -834, -50, -833]] }),
    D('swarm', 'The Swarm', [40, -781], [
        { id: 'emp', at: [40.5, -780.5], form: 'emp', name: 'Two grey drums', look: 'Two drums, marked with a crossed-out light bulb.', kit: { emp: 2 }, says: 'My watch has stopped' },
        { id: 'sentry', at: [45.5, -779.5], form: 'sentry', name: 'A sentry gun', look: 'It is folded up, like a deckchair. It has seen a good deal of use as a deckchair.', kit: { sentry: 1 }, says: 'It unfolds a little, and looks at me, and folds up again' },
        { id: 'tin', at: [34.5, -778.5], name: 'A tool box', look: 'A tool box. Somebody was going to switch them off.', upTo: { rounds: 18, bandage: 3 }, says: 'A very small screwdriver' },
    ], [['drone', 34, -794], ['drone', 37, -796], ['drone', 40, -794], ['drone', 43, -796], ['drone', 46, -794], ['drone', 35, -806], ['drone', 38, -808], ['drone', 42, -808], ['drone', 45, -806]], { at: [40, -788], eyes: { far: 8, round: true }, on: 'One of them has opened its eye, and then the one next to it.' }),
    D('closing', 'Closing Time', [40, -831], [
        { id: 'guns', at: [38.5, -830.5], form: 'sentry', name: 'Two sentry guns', look: 'Two of them, with a price on each. The price has been put up, twice.', kit: { sentry: 2 }, says: 'Nobody comes to take the money' },
        { id: 'charges', at: [42.5, -829.5], form: 'c4', name: 'Four charges', look: 'Four charges, tied up with ribbon. “Last ones.”', kit: { c4: 4 }, says: 'The ribbon is quite good ribbon' },
        { id: 'tin', at: [36.5, -827.5], name: 'The till', look: 'The till. It is open.', upTo: { rounds: 18, bandage: 4 }, says: 'No money. Somebody has kept other things in it' },
    ], [...row(5, 32, -847, 4, 0), ...row(4, 58, -840, 0, 4), ...row(4, 22, -840, 0, 4), ['great', 40, -853], ['hollow', 36, -853], ['hollow', 44, -853]], { at: [40, -836], eyes: { far: 8 }, all: true, on: 'That was the last of it. The shop is empty, and they have been waiting all day.',
        soft: [[34, -836, 37, -835], [43, -836, 46, -835], [33, -834, 34, -830], [46, -834, 47, -830]], houses: [[51, -854, 56, -850, [53, -850]]], dig: true, boards: 4 }),
    D('surveyor', 'The Surveyor', [-10, -833], [
        { id: 'rocket', at: [-9.5, -832.5], form: 'rocket', name: 'A rocket launcher', look: 'It lies with its strap neatly folded. Whoever had it has gone home, or has not.', kit: { rocket: 4 }, says: 'Four for it' },
        { id: 'rail', at: [-17.5, -839.5], form: 'railgun', name: 'A railgun', look: 'It is leaning on the wall. There is a very large footprint, and it stops just short of it.', kit: { railgun: 3 }, says: 'Three in it. One has been used' },
        { id: 'flare', at: [-1.5, -840.5], form: 'airstrike', name: 'A radio', look: 'A radio, and a card with two boxes on it to be ticked. Somebody has written “PLEASE”.', kit: { airstrike: 2 }, says: 'A voice says: “Where would you like it?”' },
        { id: 'emp', at: [5.5, -835.5], form: 'emp', name: 'A grey drum', look: 'A drum, marked with a crossed-out light bulb.', kit: { emp: 1 }, says: 'My watch has stopped' },
        { id: 'tin', at: [-20.5, -833.5], name: 'A surveyor’s case', look: 'A case for a tape measure. There is a tape measure in it, and it has been stretched.', upTo: { rounds: 12, bandage: 4 }, says: 'And next to the tape' },
    ], [['strider', -10, -856]], { at: [-10, -850], eyes: { far: 14, round: true }, on: 'It has stopped measuring the field. It is measuring you.',
        soft: [[-19, -843, -16, -842], [-4, -844, 0, -843], [-13, -850, -10, -849], [3, -853, 6, -852], [-23, -853, -20, -852]], barrels: [[-15, -854], [-3, -851], [-8, -858], [-20, -847], [2, -847]] }),
    // Nightfall (Mikko 27.12.2026: "kaivaa juoksuhautoja tai esteitä … hajoavia talojakin"): the last of the light, to go
    // through a cottage; three rounds to dig in by it; and then they come, three times. They stand round the edge of it all the while.
    // (a village, Mikko 28.12.2026: "ihan kyliä yleisesti pitäisi olla": seven houses on a lane, with their yards, and supper
    // on the tables. Everybody has got up from it. They stand out in the fields, all round, till the sun is on the hill.)
    D('nightfall', 'Nightfall', [0, 14], [
        { id: 'grenades', at: [-1.5, -2.5], form: 'grenade', name: 'Three grenades', look: 'Three grenades, in an egg box. There is an egg in it, too.', kit: { grenade: 3 }, says: 'I leave the egg' },
        { id: 'bottles', at: [14.5, 11.5], form: 'bottle', name: 'Two bottles', look: 'Two bottles, with a rag in the neck of each. The label says “Elderflower”.', kit: { bottle: 2 }, says: 'It is not elderflower' },
        { id: 'axe', at: [-6.5, 6.5], form: 'bar', name: 'An axe', look: 'An axe, and one log, half split. They were called in.', once: { axe: 1 }, says: 'The log stays as it is' },
        { id: 'tin', at: [-11.5, -5.5], form: 'case', name: 'The drawer', look: 'A kitchen drawer, on the floor. Somebody took it out in a hurry, and then took nothing.', once: { padded: 1 }, upTo: { rounds: 24 }, says: 'String, candles, a spoon' },
        { id: 'sewing', at: [12.5, -5.5], name: 'A sewing box', look: 'A sewing box, on a child’s chair. There is half a small coat in it.', upTo: { bandage: 4 }, says: 'I have put the coat back' },
        { id: 'churn', at: [-3.5, -13.5], name: 'A milk can', look: 'A milk can, in the shed. It does not sound like milk.', upTo: { shells: 8, rounds: 12 }, says: 'Whoever hid them here has written a list, and at the end of it: “eggs”' },
    ], [
        ['hollow', -23, 3], ['hollow', 3, -19], ['hollow', 23, 3], ['hollow', 16, -16],
        ['hollow', -8, -19], ['hollow', -22, -11], ['hollow', -23, 0], ['hollow', 8, -19], ['hollow', 23, -1],
        ['great', 0, -19], ['hollow', -22, -7], ['hollow', -23, 6], ['hollow', 22, -9], ['hollow', 23, 7],
    ], { village: true, at: [0, 0], eyes: { far: 4 }, after: 150, on: 'The sun is on the hill. They have all put their watches away.', dig: true, boards: 5, waves: [[3, 4], [6, 5], [9, 5]],
        roles: [null, null, null, 'bottle', 'brute', 'bomber', null, 'gunner', null, null, 'bomber', 'hook', 'bottle', null],
        houses: [
            { called: 'corner', box: [-4, -5, 3, 0], doors: [[0, 0], [1, -5]], windows: [[-3, 0], [2, 0], [-4, -3], [3, -2]] },
            { box: [-17, -8, -10, -3], doors: [[-13, -3], [-10, -6]], windows: [[-16, -3], [-11, -3], [-17, -6], [-14, -8]] },
            { box: [10, -8, 17, -3], doors: [[13, -3], [10, -5]], windows: [[11, -3], [16, -3], [17, -6], [14, -8]] },
            { called: 'school', box: [-16, 8, -9, 13], doors: [[-12, 8], [-9, 11]], windows: [[-14, 8], [-10, 8], [-16, 10], [-12, 13]] },
            { called: 'baker', box: [9, 8, 16, 13], doors: [[12, 8]], windows: [[10, 8], [15, 8], [9, 11], [13, 13]] },
            { box: [-6, -16, -1, -12], doors: [[-3, -12]], windows: [[-6, -14], [-1, -14]] },
            { box: [6, -17, 11, -13], doors: [[8, -13]], windows: [[6, -15], [11, -15]] },
        ],
        fences: [...[-18, -17, -16, -15, -12, -11, -10, -9, 9, 10, 11, 12, 15, 16, 17, 18].map(x => [x, 0]), ...[-2, -1].flatMap(z => [[-18, z], [-9, z], [9, z], [18, z]]), ...[-18, -17, -16, -15, -7, 7, 8, 17, 18].map(x => [x, 15]), ...[10, 11, 12, 13].flatMap(z => [[-18, z], [18, z]])],
        crates: [[5, 5], [6, 5], [-5, -8], [-4, -8], [6, -10], [-20, 5]],
        ways: [[[0, 14], [0.4, 8], [0, 3]], [[-23, 3], [-12, 2.6], [0, 3], [12, 2.6], [23, 3]], [[-12.4, -2], [-12.4, 2.4]], [[13.6, -2], [13.6, 2.4]], [[-11.5, 7], [-11.4, 3]], [[12.6, 7], [12.6, 3]], [[1.6, -6], [2, -11], [-2.4, -11.2]], [[2, -11], [8.4, -12]], [[5.6, 2.6], [5.6, -8], [2, -11]]],
        scenery: [
            ['nameboard', 2.2, 15.4, 0, { text: 'NIGHTFALL' }], ['campsign', -3.4, 14.4, 0.2, { w: 2.6, says: () => ['PLEASE BE IN BY DARK.', 'SOMEBODY WILL COME', 'AND ASK.'] }],
            ['lantern', 1.8, 6.4], ['lantern', -8, 1.4], ['lantern', 8, 1.4], ['lantern', -20, 1.4], ['lantern', 20.4, 1.4], ['lantern', 3.6, -10.4],
            // supper, laid; and what was let go of in the yards
            ['plaintable', 1.6, -3.4, 0, { w: 1.8 }], ['potstove', -14.6, -6.6], ['plaintable', -14.4, -4.6, 0, { w: 1.8 }], ['jars', -14.4, -4.6, 0, { y: 0.78 }], ['plaintable', 14.8, -6, 0, { w: 2 }], ['ownbed', -13.6, 11.4, 0, { seed: 3 }], ['plaintable', 11.4, 11.6, 0, { w: 1.3 }],
            ['washline', -13.5, 17.2], ['beds', 13.4, 16.6, 0, { n: 2 }], ['stump', -7.6, 5.4], ['bench', -2.6, 1.7], ['flowers', -14.5, -1.7], ['flowers', 15.6, -1.7], ['bucket', 4.4, 0.6], ['letterbox', 5, 8.6], ['suitcase', 6.6, 3.8, 0.7], ['netpile', 20.4, -5.4], ['beds', -20.4, -4, 0, { n: 2 }],
        ],
        barrels: [[5, -3], [-7, 1], [19, 4], [-20, 7], [3, -8], [7, 12]], snags: [[-20, -14], [20, -13], [-8, -10], [20, 10]] }),
    // SAFE KEEPING (act 2; Mikko 28.12.2026: "tehdään tänne sitten niitä kapinallisia ihmissaaritaisteluita"): people with
    // guns (gunmen.js), who want what is in the company's store. One keeps the door shut. Nobody says what is behind it. Whoever
    // stood there before has left what they had.
    // It is a harbour (as Nightfall is a village): sheds, an office, somebody's cottage, jetties; and the store in the middle of
    // it, boarded up. What is in there can be seen through the boards, if one looks.
    D('stores', 'Safe Keeping', [0, 15], [
        { id: 'gun', at: [3.5, 1.5], form: 'case', name: 'A watchman’s chair', look: 'A folding chair, a cup, and something under a grey coat. The cup is still warm.', once: { smg: 1 }, upTo: { rounds: 24 }, says: 'A machine pistol. He has scratched the days into it, and then stopped' },
        { id: 'grenades', at: [13.5, 4.5], form: 'grenade', name: 'Two grenades', look: 'Two grenades, on a saucer, on the harbour master’s table.', kit: { grenade: 2 }, says: 'I put the saucer back' },
        { id: 'tin', at: [-14.5, 8.5], form: 'case', name: 'A locker', look: 'A grey locker. “PROPERTY OF THE PERSON ON DUTY.”', once: { padded: 1 }, upTo: { bandage: 3, shells: 10 }, says: 'The person on duty was my size' },
        { id: 'fish', at: [11.5, -9.5], name: 'A fish box', look: 'A fish box, in the smokehouse. One of the fish rattles.', upTo: { rounds: 12, bandage: 2 }, says: 'The other fish are fish' },
    ], [
        ['leaver', -23, -2], ['lobber', -23, 8], ['rifleman', -22, -10], ['lobber', 22, -3], ['breacher', 23, 2],
        ['leaver', -7, -16], ['leaver', 5, -17], ['breacher', 3, -18],
    ], { village: true, at: [0, -1], people: true, north: true, dark: true, eyes: { far: 9 }, after: 120, on: 'They have finished talking. They come on, and they have not come to talk.', dig: true, boards: 3, waves: [[3, 2], [6, 3]],
        houses: [
            { called: 'store', box: [-5, 3, 5, 10], doors: [[0, 3]], windows: [] },
            { called: 'office', box: [9, 1, 15, 6], doors: [[9, 3], [12, 1]], windows: [[11, 1], [14, 1], [15, 4], [9, 5], [12, 6]] },
            { called: 'boats', box: [-17, 4, -11, 10], doors: [[-11, 7], [-14, 4]], windows: [[-16, 4], [-12, 4], [-17, 7], [-14, 10]] },
            { called: 'nets', box: [-16, -10, -10, -5], doors: [[-13, -5], [-10, -8]], windows: [[-15, -5], [-11, -5], [-16, -8], [-13, -10]] },
            { called: 'smoke', box: [8, -12, 14, -7], doors: [[11, -7]], windows: [[9, -7], [13, -7], [8, -9], [14, -10]] },
            { called: 'widow', box: [9, 11, 15, 15], doors: [[9, 13]], windows: [[9, 12], [11, 11], [13, 11], [12, 15]] },
        ],
        fences: [...[9, 10, 12, 13, 14, 15].map(x => [x, 9]), ...[9, 10].map(z => [17, z]), ...[-18, -17, -16, -13, -12, -11].map(x => [x, 13])],
        // (the store's door is boarded up; the rest is cargo, where it was put down)
        crates: [[-1, 2], [0, 2], [1, 2], [-8, -1], [-7, -1], [-8, -2], [5, -4], [6, -4], [6, -3], [-3, -7], [-2, -7], [2, -11], [18, -3], [18, -2], [-19, 1], [-20, 5], [7, 8]],
        ways: [[[0, 15], [6.8, 13], [7, 7], [6.6, 0], [0, -1.4]], [[0, 15], [-7.6, 12], [-8, 6], [-8, 1], [0, -1.4]], [[-8, 1], [-15, -1.4], [-24, -2], [-33, -2]], [[-19, -1.6], [-20, 7], [-33, 8]], [[6.6, 0], [15, -1.6], [23, -1]], [[0, -1.4], [0.4, -9], [-1, -18]], [[-13, -3.6], [-13, -1.4]], [[11.4, -5.6], [11.4, -1.6]]],
        scenery: [
            ['nameboard', 2.4, 16.4, 0, { text: 'SAFE KEEPING' }], ['campsign', -3, 1.7, 0, { w: 2.4, says: () => ['STORE', 'NOTHING IN HERE', 'IS YOURS'] }],
            ['jetty', -33, -2, 0, { long: 19 }], ['jetty', -33, 8, 0, { long: 16 }], ['dinghy', -47, 0.3, 1.6], ['dinghy', -43, -4.3, 1.5, { color: 0x6b5a50 }], ['dinghy', -44, 10.3, 1.7],
            ['lantern', -9.4, 2.4], ['lantern', 7.6, -1], ['lantern', -19, -3.6], ['lantern', 1.8, -6], ['lantern', 7.8, 14.6], ['lantern', 19.6, -0.4],
            ['bunks', 0, 8.8, 0, { n: 3 }], ['bunks', 0, 6, 0, { n: 3 }],
            ['campdesk', 12.6, 3.4], ['cabinets', 12.4, 5.4, Math.PI], ['ownbed', 13.4, 13.2, 0, { seed: 5 }], ['plaintable', 11.2, 13.6, 0, { w: 1.2 }], ['potstove', 13.4, -8.6],
            ['dinghy', -13, 6.2, 0, { over: true }], ['net', -20.4, -6, 0.3], ['net', -20.4, -13, -0.2], ['netpile', -9, -11.4], ['netpile', -20.4, 11], ['netpile', -12.4, -7.6],
            ['bollard', -23.4, -4.4], ['bollard', -23.4, 5.6], ['handcart', 3.4, -5.6, 0.6], ['barrels', 16.4, -6], ['bench', 7.4, 3.6, -Math.PI / 2], ['washline', 20.6, 12, Math.PI / 2], ['beds', 20.4, 6.6, 0, { n: 2 }], ['bucket', 16.6, 3], ['suitcase', -2.4, -2.6, 0.5], ['stump', 17.4, -13],
        ],
        barrels: [[-9, -4], [3, -8], [17, 3], [-18, 3], [7, 10], [-6, -12]], snags: [[-20, -17], [19, -16], [21, 15]] }),
].map(d => ({ ...d, foes: d.foes.map(([kind, x, z, face], i) => ({ id: `${['drone', 'turret', 'strider'].includes(kind) ? 'mach' : 'drill'}.${d.id}.${i}`, kind, home: [Math.floor(x) + 0.5, Math.floor(z) + 0.5], face, seed: 9001 + i * 7919, waits: true, ...(d.people && i < (d.waves ?? []).reduce((n, w) => n + w[1], 0) ? { later: true } : {}), yaw: Math.atan2((d.id === 'queue' ? (x < -10 ? -21 : 11) : kind === 'turret' ? x + face[0] : d.front[0]) - x, (d.id === 'queue' ? (x < -10 ? -780 : -778) : kind === 'turret' ? z + face[1] : d.front[1]) - z), ...(kind === 'great' ? { big: true } : {}) })) }));
// (each was set out round a middle of its own; here it is put on its island) ground: what is level and open there
const GROUNDS = { yard: [-14, -14, 14, 14], queue: [-27, -783, 15, -752], crowd: [-77, -798, -47, -768], guns: [-78, -847, -42, -811], swarm: [27, -812, 55, -776], closing: [18, -857, 62, -825], surveyor: [-29, -866, 11, -829], nightfall: [-25, -21, 25, 21], stores: [-24, -20, 24, 18] };
export const DRILLS = EXERCISES.map((d) => {
    const g = GROUNDS[d.id], m = moved(d.id, [Math.round((g[0] + g[2]) / 2), Math.round((g[1] + g[3]) / 2)]), { p, r } = m, [x0, z0, x1, z1] = r(g);
    return { ...d, ...builtOf(d.id, m, d), front: p(d.front), finds: findsOf(m, d.finds), at: p(d.at), foes: d.foes.map(f => ({ ...f, home: p(f.home) })), walls: d.walls.map(r), barrels: d.barrels.map(p), snags: d.snags.map(p), ...(d.booth ? { booth: d.booth.map(p) } : {}), ways: (d.ways ?? []).map(w => w.map(p)), scenery: (d.scenery ?? []).map(([kind, x, z, ...o]) => [kind, ...p([x, z]), ...o]), ground: { x0, z0, x1, z1 } };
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
export const slabsAt = (x, z) => PAVED.some(q => !q[4] && x > q[0] && x < q[2] && z > q[1] && z < q[3]);   // (laid with slabs — not only kept clear of fine grass, as a story's places are)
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
    if (kind === 'fight') l.stall = [l.landing[0] - 5, l.landing[1] - 5.5];   // (Cass, with what she sells: cass.js)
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
for (const A of ADVENTURES) for (const [of, floor] of [[A.land.paved, false], [A.land.floors, true]]) for (const q of of ?? []) PAVED.push([q[0] + A.at[0], q[1] + A.at[1], q[2] + A.at[0], q[3] + A.at[1], floor]);
const drill = (id, says) => { const d = DRILLS.find(o => o.id === id), g = d.ground; return islet(id, d.name, 'fight', [(g.x1 - g.x0) / 2, (g.z1 - g.z0) / 2], { to: d.front[1] + 2 - SPOTS[id][1], flats: [{ ...g, h: 2 }], paths: d.ways, drill: id, mark: 'heavy.' + id, says, woods: 0.6, ...(d.north ? { north: true, dark: true, coat: true, hour: 17.2, moon: 0.5 } : {}) }); };
const trial = (id, name, half, says, more = {}) => islet(id, name, 'puzzle', half, { set: 'trial', mark: 'trial.' + id, says, ...more });
// for two (src/duo): one waits for company, or somebody is lent
const two = (id, name, half, says, more = {}) => islet(id, name, 'two', half, { set: 'trial', two: true, mark: 'two.' + id, says, ...more });
const court = (id, name, says, half = [10.5, 11]) => islet(id, name, 'puzzle', half, { set: 'curious', mark: 'cur.' + id, says });
export const OUTER = [
    islet('farm', 'Low Farm', 'fight', [15, 16], { spit: 20, to: 8, mark: 'fight.farm', woods: 0.55, says: 'LOW FARM. A board on the beach says: “Two farmhouses. Nobody home, three times. Please take what you need from the crate.”' }),
    islet('well', 'Broken Well', 'fight', [13, 12], { spit: 24, to: 6, mark: 'fight.well', woods: 0.55, says: 'BROKEN WELL. A board on the beach says: “Two villages. One well. Please do not help.”' }),
    drill('yard', 'THE BREAKYARD. Something is being broken, up there, and then something else. It does not sound like work.'),
    drill('queue', 'THE QUEUE. Two lines of people, and a counter that is not open. Nobody looks round. There is a gap at the end of it, just your size.'),
    drill('crowd', 'THE CROWD. A great many people, standing in a ring, looking inwards. There is something in the middle of it.'),
    drill('guns', 'THE GUNS. Walls, and guns on posts between them. “They see eleven squares, and not through walls.” Somebody has written that on a stone, and got no further.'),
    drill('swarm', 'THE SWARM. Nine drones, asleep on the grass. One of them is dreaming.'),
    drill('closing', 'CLOSING TIME. A shop with nobody in it, and they are standing on three sides of it. They seem to be waiting until it has sold out.'),
    drill('surveyor', 'THE SURVEYOR. It stands at the far end of the field, as tall as a house, on four legs, and measures the grass. It has not come to you yet.'),
    drill('nightfall', 'NIGHTFALL. A village, with every door open and supper on the tables, and a little daylight left. They are all standing out in the fields, looking at their watches.'),
    drill('stores', 'SAFE KEEPING. “Bandits have been seen. They will want what is in the store. You need not trouble to look inside.” Whoever kept it before you has just got up. You have your coat on.'),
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
// (no tall grass round Cass, or over what lies about)
for (const l of OUTER) if (l.stall) PAVED.push([l.stall[0] - 2, l.stall[1] - 0.9, l.stall[0] + 2, l.stall[1] + 2.4]);
for (const d of [...DRILLS, ...WILDS]) for (const f of d.finds) PAVED.push([f.at[0] - 0.9, f.at[1] - 0.7, f.at[0] + 0.9, f.at[1] + 1.1]);
