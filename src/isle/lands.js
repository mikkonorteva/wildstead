// The other islands of the sea (isle.js has the home one): BROKEN WELL, where one fights, and PATIENCE, where one
// thinks (Mikko 26.12.2026: "haluaisin taistelu ja puzzlesaaren", "erilliset saaret siis"). Each lies in the same world
// as the home island, too far off to be seen from it, and is reached by the boat (main.js). Their land is worked out
// here, once, from a few round shapes and a noise: what isle.js then reads is what it has baked for the home island.
// Rules only: nothing here knows about the screen.
//
//   OUTER   [{ id, name, x0, z0, wide, deep, H, K, W, S, F, landing, boat, ways, flats, bare }]
//           H: heights, K: 0 grass 1 sand 2 rock, W: how thick the wood is (0…100), S: quarter metres to the shore at the
//           corners, F: fresh water (none); landing: where one steps ashore, boat: where it lies; flats: level ground
//           [{ x0, z0, x1, z1, h }]; bare: where no tree stands
//   WELL    what there is on Broken Well: ruins, foes, the crate, the sign, the strongbox
//   PLACES  where the puzzles of Patience are (puzzles.js has their rules)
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

function made({ id, name, box, blobs, seed, high = 1.5, hills = [], flats = [], bare = [], ways, woods, landing }) {
    const [x0, z0, wide, deep] = box, N = wide * deep, H = new Int8Array(N), K = new Uint8Array(N), W = new Uint8Array(N), F = new Uint8Array(N), S = new Int8Array((wide + 1) * (deep + 1));
    const coast = (x, z) => { const X = x + 6 * fbm(x, z, 40, seed) + 1.6 * fbm(x, z, 10, seed + 9), Z = z + 6 * fbm(x, z, 40, seed + 20) + 1.6 * fbm(x, z, 10, seed + 29); return blobs.reduce((f, e, i) => (i ? smax(f, ell(X, Z, e)) : ell(X, Z, e)), 0); };
    for (let j = 0; j <= deep; j++) for (let i = 0; i <= wide; i++) S[j * (wide + 1) + i] = Math.max(-124, Math.min(124, Math.round(coast(x0 + i, z0 + j) * 4)));
    for (let j = 0; j < deep; j++) for (let i = 0; i < wide; i++) {
        const x = x0 + i + 0.5, z = z0 + j + 0.5, c = j * wide + i, w = wide + 1, k = j * w + i, f = (S[k] + S[k + 1] + S[k + w] + S[k + w + 1]) / 16, beach = 3.6 + 1.6 * noise(x, z, 22, seed + 40);
        if (f <= 0) { H[c] = Math.round(-1 - Math.min(3, -f / 5)); K[c] = 1; continue; }
        if (f < beach) { K[c] = 1; continue; }
        let h = 0.6 + high * sm((f - beach) / 16) + 0.8 * Math.max(0, fbm(x, z, 26, seed + 50)) * sm((f - beach) / 14);
        for (const q of hills) h += q.high * sm((q.r - Math.hypot(x - q.at[0], z - q.at[1])) / (q.r - q.top));
        for (const q of flats) { const u = sm(1 - toRect(q, x, z) / 5); h = h * (1 - u) + q.h * u; }
        H[c] = Math.max(0, Math.round(h));
        W[c] = [...flats, ...bare].some(q => toRect(q, x, z) < 2) ? 0 : Math.round(100 * woods * sm((fbm(x, z, 24, seed + 60) - 0.1) / 0.5) * sm((f - beach) / 6));
    }
    let boat = [...landing]; for (let n = 0; n < 80 && coast(...boat) > -1.1; n++) boat = [boat[0], boat[1] + 0.5];   // (just afloat, straight out from the landing: they all look south)
    return { id, name, x0, z0, wide, deep, H, K, W, S, F, landing, boat, ways, flats, bare };
}

// ---------- Broken Well ----------
export const WELL = {
    sign: [753.5, 38], crate: [745.5, 36], box: [745, -43],
    ruins: [
        ['camp', 740, 9, 0.6, 11], ['wreck', 762, -2, 0.35, 23],
        ['farmhouse', 704, -19, 1.2, 4101], ['farmhouse', 716, -37, 2.9, 5207],
        ['farmhouse', 795, -18, -1.1, 6311], ['farmhouse', 783, -37, 0.3, 7703], ['well', 744, -34, 0, 31],
    ],
    // one by itself first; then two; then three; and at the well the big one, with another beside it
    foes: [
        ['a.0', 745, 3], ['b.0', 709, -28], ['b.1', 714, -26], ['c.0', 787, -26], ['c.1', 791, -29], ['c.2', 784, -28], ['d.0', 751, -39, true], ['d.1', 756.5, -36],
    ].map(([id, x, z, big], i) => ({ id: 'well.' + id, home: [x, z], seed: 7001 + i * 7919, ...(big ? { big: true } : {}) })),
    // what stands about to be fought with (stage.js): barrels nobody has come back for, and trees long dead — some of each where each lot of them is
    stage: {
        barrels: [[747, 0], [742, 6], [711, -23], [706, -30], [716, -30], [788, -24], [785, -32], [780, -25], [754, -42], [748, -39], [760, -34], [741, -29]],
        snags: [[741, 0], [750, 5], [705, -25], [794, -25], [781, -30], [757, -43], [747, -29]],
        hole: [[743, -35], [744, -35], [743, -34], [744, -34]],   // the well: one can go down it
    },
    pack: { crowbar: 1, machete: 1, pistol: 1, padded: 1, rounds: 24, bandage: 4 },   // what the crate has in it: each made up to so many
};
// ---------- Patience ----------
export const PLACES = {
    door: [-810, -4], dials: [-797, -19],
    twin: { axis: -852, north: -13, cell: 2, gap: 1.5 },
    echo: { x: -766, south: 13 },
    prints: { red: [-827, -25], yellow: [-805, -53.5] }, field: [-810, -35],
};
const T = PLACES.twin, E = PLACES.echo;
// ---------- Curiosity ----------
// where its courts are (riddles.js has their rules): the north-west corner of each, and how large a square of it is; one comes into each from the south
export const COURTS = {
    pond: { x: -67, z: 788, cell: 1.8, n: 9 }, years: { x: -67, z: 755, cell: 2, n: 9 },
    sizes: { x: 29, z: 787, cell: 2, n: 9 }, shade: { x: 29, z: 755, cell: 2, n: 9 },
    heads: [-10, 751], scales: [14, 819], tower: [-10, 784],
};
// the ground laid with slabs, where nothing grows: both gardens of the Twin, the court of the Echo, the stones one stands on, the dials and the doorstep
const PAVED = [[T.axis - 16.2, T.north - 0.6, T.axis + 16.2, T.north + 14.6], [E.x - 7, E.south - 32.6, E.x + 7, E.south + 0.4], ...[PLACES.prints.red, PLACES.prints.yellow, PLACES.door].map(([x, z]) => [x - 1.2, z - 1.2, x + 1.2, z + 1.2]), [PLACES.dials[0] - 2.2, PLACES.dials[1] - 0.6, PLACES.dials[0] + 2.2, PLACES.dials[1] + 1.6]];
for (const c of Object.values(COURTS)) if (c.cell) PAVED.push([c.x - 1.2, c.z - 1.2, c.x + c.n * c.cell + 1.2, c.z + c.n * c.cell + 1.2]);
PAVED.push([COURTS.heads[0] - 7, COURTS.heads[1] - 4, COURTS.heads[0] + 7, COURTS.heads[1] + 4], [COURTS.scales[0] - 6, COURTS.scales[1] - 3, COURTS.scales[0] + 6, COURTS.scales[1] + 3.4], [COURTS.tower[0] - 3.4, COURTS.tower[1] - 3.4, COURTS.tower[0] + 3.4, COURTS.tower[1] + 3.4]);
export const pavedAt = (x, z) => PAVED.some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3]);
export const OUTER = [
    made({ id: 'well', name: 'Broken Well', box: [650, -100, 200, 180], seed: 311, woods: 0.55, high: 1.6,
        blobs: [[750, -8, 66, 44, 0.1], [712, -22, 38, 32, 0.3], [790, -22, 38, 32, -0.3], [750, 22, 32, 30], [750, -36, 34, 24]],
        flats: WELL.ruins.map(([kind, x, z]) => { const r = kind === 'farmhouse' ? 6 : 4; return { x0: x - r, z0: z - r, x1: x + r, z1: z + r, h: 2 }; }).concat([{ x0: 742, z0: -46, x1: 758, z1: -30, h: 2 }]),
        // (the landing; and round each lot of them, so that a fight is seen and not a treetop)
        bare: [{ x0: 738, z0: 26, x1: 762, z1: 50 }, { x0: 733, z0: -8, x1: 759, z1: 19 }, { x0: 698, z0: -39, x1: 725, z1: -12 }, { x0: 774, z0: -40, x1: 801, z1: -13 }, { x0: 736, z0: -49, x1: 768, z1: -18 }],
        ways: [[[750, 44], [749, 30], [752, 16], [750, 2], [751, -12], [750, -29]], [[751, -10], [738, -17], [724, -22], [711, -27]], [[751, -12], [764, -18], [777, -23], [788, -26]]], landing: [750, 43] }),
    made({ id: 'patience', name: 'Patience', box: [-910, -100, 200, 180], seed: 523, woods: 0.8, high: 1.6,
        blobs: [[-810, -8, 72, 46], [-852, -6, 42, 36, 0.2], [-768, -4, 42, 40, -0.2], [-810, 24, 32, 28], [-810, -38, 46, 30]],
        hills: [{ at: [-810, -4], r: 17, top: 4, high: 3 }],
        flats: [{ x0: T.axis - 16.5, z0: T.north - 1, x1: T.axis + 16.5, z1: T.north + 16, h: 2 }, { x0: E.x - 7.5, z0: E.south - 33.5, x1: E.x + 7.5, z1: E.south + 2, h: 2 }, { x0: -830, z0: -56, x1: -790, z1: -24, h: 2 }],
        bare: [{ x0: -834, z0: -58, x1: -786, z1: 8 }, { x0: -818, z0: 8, x1: -802, z1: 50 }],
        ways: [[[-810, 44], [-811, 30], [-809, 18], [-810, 8], [-810, -2]], [[-809, 18], [-824, 14], [-838, 9], [-843.5, 2]], [[-809, 18], [-792, 18], [-776, 19], [-766, 14]], [[-810, -7], [-803, -14], [-798, -17]], [[-803, -14], [-816, -20], [-827, -25]]], landing: [-810, 43] }),
    made({ id: 'curiosity', name: 'Curiosity', box: [-110, 700, 200, 180], seed: 877, woods: 0.7, high: 1.6,
        blobs: [[-10, 786, 88, 60], [-58, 772, 34, 38], [40, 772, 34, 38], [-10, 830, 34, 28], [-10, 756, 40, 32]],
        flats: [...Object.values(COURTS).filter(c => c.cell).map(c => ({ x0: c.x - 2, z0: c.z - 2, x1: c.x + c.n * c.cell + 2, z1: c.z + c.n * c.cell + 4, h: 2 })), { x0: -18, z0: 746, x1: -2, z1: 757, h: 2 }, { x0: 7, z0: 815, x1: 21, z1: 824, h: 2 }, { x0: -15, z0: 779, x1: -5, z1: 789, h: 2 }],
        bare: [{ x0: -72, z0: 750, x1: -44, z1: 811 }, { x0: 24, z0: 750, x1: 52, z1: 811 }, { x0: -20, z0: 744, x1: 0, z1: 760 }, { x0: 5, z0: 813, x1: 23, z1: 826 }, { x0: -20, z0: 776, x1: 0, z1: 794 }, { x0: -20, z0: 824, x1: 0, z1: 860 }],
        ways: [[[-10, 846], [-11, 832], [-9, 818], [-10, 803], [-10, 789]], [[-9, 822], [0, 824], [13, 825]], [[-10, 806], [-28, 811], [-46, 809], [-58, 807]], [[-10, 806], [8, 810], [26, 809], [38, 808]], [[-14, 784], [-30, 781], [-45, 781], [-58, 776]], [[-6, 784], [10, 781], [26, 781], [38, 776]], [[-10, 779], [-9, 768], [-10, 758]]], landing: [-10, 845] }),
];
