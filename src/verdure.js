// WHAT GROWS LOW ON THE ISLANDS (Mikko 29.12.2026: "saarten grafiikkaa pitäisi yleisesti saada runsaammaksi ja kivemmaksi.
// On hieman tyhjää ja steriiliä vielä"): tussocks of grass, flowers, ferns, broad leaves, stones, and on the beaches
// what the sea leaves — large and plain enough to be seen from where one looks at an island. (The fine grass of
// lush.js is for close by.) The same for every island there is and will be: it follows from the island's own shape.
//
// It is not strewn evenly. It gathers where things meet: at the foot of a tree or a wall, along a path, where the
// grass ends and the sand begins; and in drifts out in the open, with calm ground between them.
// Rules only: nothing here knows about the screen.
//
//   growing(l, world)   a generator: a row of the island at a time (yields between them); returns [[kind, x, z, size, turn, colour], …]
//       world: { skin(x, z), shore(x, z), trail(x, z), wood(x, z), fresh(x, z), paved(x, z), trees: [[x, z, kind]], shrubs: [[x, z]],
//                walls: [[x0, z0, x1, z1]], keep: [[x, z, r]], share: 0…1 how much of it (a phone: less) }
//   KINDS               the names of all there is (verdureview.js draws each)
//   moodOf(l)           what an island's own flowers are: { flowers: [colour, …], tall, dry: 0…1 }
export const KINDS = ['tussock', 'daisies', 'spires', 'fern', 'leaves', 'reeds', 'marram', 'stone', 'pebbles', 'shells', 'weed', 'driftwood', 'petals', 'log'];

const hash = (x, z, s) => { let h = Math.imul(x | 0, 73856093) ^ Math.imul(z | 0, 19349663) ^ Math.imul(s | 0, 83492791); h = Math.imul(h ^ (h >>> 13), 0x5bd1e995); h = Math.imul(h ^ (h >>> 15), 0x27d4eb2d); return ((h ^ (h >>> 14)) >>> 0) / 4294967296; };
const sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
function field(x, z, size, seed) { const a = x / size, b = z / size, i = Math.floor(a), j = Math.floor(b), u = sm(a - i), v = sm(b - j); return (hash(i, j, seed) * (1 - u) + hash(i + 1, j, seed) * u) * (1 - v) + (hash(i, j + 1, seed) * (1 - u) + hash(i + 1, j + 1, seed) * u) * v; }

// Each island has flowers of its own, so that one is not the next. The cold ones up north have few, and dry grass.
const FLOWERS = [
    [0xfaf6e6, 0xf7d24c, 0xf29bb8], [0x8f86e8, 0xfaf6e6, 0xc49af0], [0xf0645a, 0xfaf6e6, 0xf7b24c], [0xf7d24c, 0xfaf6e6, 0xf0903c], [0xf29bb8, 0xd85c94, 0xfaf6e6], [0x6aa8ee, 0xfaf6e6, 0xf7d24c],
];
const TALL = [0xb07be0, 0xe8709c, 0x7f8cf0, 0xf4b8d0, 0xf3a052];
export function moodOf(l) {
    let n = 7; for (const c of l.id) n = Math.imul(n, 31) + c.charCodeAt(0) | 0;
    if (l.north || l.dark) return { flowers: [0xd9d4c2, 0xb9b08c], tall: 0x9a8f9c, dry: 0.75 };
    return { flowers: FLOWERS[l.id === 'home' ? 0 : Math.floor(hash(n, 1, 5) * FLOWERS.length)], tall: TALL[l.id === 'home' ? 0 : Math.floor(hash(n, 2, 5) * TALL.length)], dry: hash(n, 3, 5) * 0.3 };
}

export function* growing(l, world) {
    const out = [], { wide, deep, x0, z0 } = l, told = l.set === 'adventure', mood = moodOf(l), share = world.share ?? 1, N = wide * deep;
    // how near something that stands there is, 0…1; and where nothing can be
    const by = new Float32Array(N), shut = new Uint8Array(N);
    const ring = (x, z, r, most) => { for (let j = Math.max(0, Math.floor(z - r - z0)); j <= Math.min(deep - 1, z + r - z0); j++) for (let i = Math.max(0, Math.floor(x - r - x0)); i <= Math.min(wide - 1, x + r - x0); i++) { const d = Math.hypot(x0 + i + 0.5 - x, z0 + j + 0.5 - z), c = j * wide + i; if (d < r) by[c] = Math.max(by[c], most * (1 - d / r)); } };
    for (const [x, z] of world.trees) ring(x, z, 3.4, 1);
    for (const [x, z] of world.shrubs) ring(x, z, 1.9, 0.8);
    for (const [a, b, d, e] of world.walls) for (let j = Math.max(0, Math.floor(b - 1.6 - z0)); j <= Math.min(deep - 1, e + 1.6 - z0); j++) for (let i = Math.max(0, Math.floor(a - 1.6 - x0)); i <= Math.min(wide - 1, d + 1.6 - x0); i++) {
        const x = x0 + i + 0.5, z = z0 + j + 0.5, far = Math.hypot(Math.max(a - x, 0, x - d), Math.max(b - z, 0, z - e)), c = j * wide + i;
        if (far < 0.35) shut[c] = 1; else by[c] = Math.max(by[c], 0.75 * (1 - far / 1.8));
    }
    for (const [x, z, r] of world.keep) for (let j = Math.max(0, Math.floor(z - r - z0)); j <= Math.min(deep - 1, z + r - z0); j++) for (let i = Math.max(0, Math.floor(x - r - x0)); i <= Math.min(wide - 1, x + r - x0); i++) if (Math.hypot(x0 + i + 0.5 - x, z0 + j + 0.5 - z) < r) shut[j * wide + i] = 1;
    const level = (x, z) => l.flats.some(q => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);   // where something goes on: kept low and thin
    const of = (list, r) => list[Math.floor(r * list.length) % list.length];
    for (let j = 0; j < deep; j++) {
        yield;
        for (let i = 0; i < wide; i++) {
            const c = j * wide + i, ix = x0 + i, iz = z0 + j;
            if (shut[c]) continue;
            const h = (s) => hash(ix, iz, s), x = ix + 0.12 + 0.76 * h(1), z = iz + 0.12 + 0.76 * h(2), r = h(3) / share, shore = world.shore(x, z), turn = h(4) * 6.283, big = h(5);
            const add = (kind, size, colour = null, dx = 0, dz = 0) => out.push([kind, x + dx, z + dz, size, turn, colour]);
            if (shore < -0.4) {   // stones out in the shallows, a few together
                if (shore > -6 && field(ix, iz, 9, 61) > 0.68 && h(6) < 0.13) add('stone', 0.7 + big * big * 1.7);
                continue;
            }
            if (shore <= 0 || l.H[c] < 0 || world.paved(x, z)) continue;
            const skin = world.skin(x, z), trail = world.trail(x, z), fresh = world.fresh(x, z);
            if (fresh < 2.2 && fresh > 0 && skin !== 'path') { if (r < 0.34) { add(h(7) < 0.72 ? 'reeds' : 'leaves', 0.75 + big * 0.55); continue; } }
            if (skin === 'path') continue;
            if (skin === 'sand') {
                if (fresh < 6) continue;
                const edge = world.skin(x + 1.6, z) === null || world.skin(x - 1.6, z) === null || world.skin(x, z + 1.6) === null || world.skin(x, z - 1.6) === null;
                if (edge && r < 0.4) add('marram', 0.55 + big * 0.5);
                else if (shore > 2 && r < 0.035) add('marram', 0.5 + big * 0.4);
                else if (r < 0.07) add('pebbles', 0.6 + big * 0.7);
                else if (shore < 3 && h(8) < 0.05) add('shells', 0.8 + big * 0.5);
                else if (shore < 1.5 && h(8) < 0.13) add('weed', 0.7 + big * 0.8);
                else if (shore > 1.2 && shore < 3.6 && h(9) < 0.007) add('driftwood', 0.8 + big * 0.7);
                else if (h(9) > 0.994) add('stone', 0.35 + big * 0.5);
                continue;
            }
            const flat = level(x, z), near = by[c], wood = world.wood(x, z), way = trail > 0 && trail < 2.3 ? 1 - trail / 2.3 : 0;
            const drift = sm((field(x, z, 11, 21) * 0.65 + field(x, z, 4.2, 23) * 0.35 - 0.44) / 0.16);
            if (skin === 'rock') { if (r < 0.1) add('stone', 0.3 + big * 0.5); else if (r < 0.24) add('tussock', 0.3 + big * 0.25, mood.dry); continue; }
            if (flat) {
                // a yard, a field, a square one plays on: low, and thin, but not bare
                // (where a story is told nobody counts squares: there it is a meadow like any other, only not so tall)
                if (r > (told ? 0.13 + near * 0.7 + drift * 0.42 + way * 0.45 : 0.09 + near * 0.6 + drift * 0.2)) continue;
                if (h(7) < (told ? 0.72 : 0.8) || mood.dry > 0.5) add('tussock', (told ? 0.24 + big * 0.2 : 0.17 + big * 0.12) + near * 0.12, mood.dry); else add('daisies', (told ? 0.65 : 0.5) + big * 0.25, of(mood.flowers, field(x, z, 5, 37) * 0.999 * (0.8 + 0.4 * h(8))));
                continue;
            }
            const some = 0.1 + near * 0.8 + drift * 0.62 + way * 0.7 + sm((5.5 - shore) / 3) * 0.2 + wood * 0.25;
            if (r > some) continue;
            const kind = h(7), bloom = field(x, z, 7, 31);
            if (wood > 0.3 || near > 0.62) {   // under the trees
                if (kind < 0.4) add('fern', 0.6 + big * 0.55); else if (kind < 0.52) add('leaves', 0.55 + big * 0.35); else if (kind < 0.57) add('stone', 0.3 + big * 0.4); else if (kind < 0.578) add('log', 0.8 + big * 0.5); else add('tussock', 0.34 + big * 0.25, mood.dry * 0.5);
                continue;
            }
            if (bloom > 0.56 && kind < (mood.dry > 0.5 ? 0.12 : 0.5)) { add('daisies', 0.8 + big * 0.45, of(mood.flowers, field(x, z, 5, 37) * 0.999 * (0.8 + 0.4 * h(8)))); continue; }
            if (bloom < 0.36 && kind < (mood.dry > 0.5 ? 0.06 : 0.22)) { add('spires', 0.75 + big * 0.5, mood.tall); continue; }
            if (kind > 0.975) { add('stone', 0.28 + big * big * 0.7); continue; }
            if (kind > 0.93) { add('leaves', 0.5 + big * 0.35); continue; }
            if (way > 0.3 && kind > 0.8) { add('pebbles', 0.5 + big * 0.4); continue; }
            add('tussock', 0.36 + big * 0.34 + drift * 0.14, mood.dry);
        }
    }
    // the cherries let their petals fall
    for (const [x, z, kind] of world.trees) if (kind === 'cherry') for (let n = 0; n < 9; n++) { const a = hash(x * 10, z * 10, n) * 6.283, d = Math.sqrt(hash(x * 10, z * 10, n + 40)) * 4.4, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (world.shore(px, pz) > 0.5) out.push(['petals', px, pz, 1, a, null]); }
    return out;
}
