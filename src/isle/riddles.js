// Six puzzles, each with an island of its own (lands.js; riddleview.js draws them and lets one at them). Asked for on 26.12.2026,
// having been through those of Patience: "nyt vaan ihan sikana lisää erilaisia puzzleja". Six, no two alike:
//
//   THE POND       frozen, in summer. Set off, one slides until something stops one. What one runs into goes on instead.
//   THE YEARS      a court seen in two years. A bell takes one from the one to the other: walls stand that will have
//                  fallen, and stones lie where nothing lay. An acorn put in the ground then is a tree now — and a tree breaks a wall.
//   THE SIZES      cakes: one makes one small, one makes one large, one puts one right. A hedge is stepped over, a mousehole gone through.
//   THE SHADE      a court to be crossed in the shadows of its pillars, and a lamp that can be swung round it.
//   THE COMMITTEE  stone heads, each with something to say, and one of them sitting on the key.
//   THE SCALES     nine geese, one heavier, two weighings. Then four, one of them wrong, and nobody says how.
// Rules only: nothing here knows about the screen. Every board has been gone through by a solver (test/riddles.test.js).
export const WAYS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const at = (rows, [u, v]) => rows[v]?.[u] ?? '#', same = (a, b) => a[0] === b[0] && a[1] === b[1];
export const find = (rows, c) => { const out = []; rows.forEach((r, v) => [...r].forEach((x, u) => { if (x === c) out.push([u, v]); })); return out; };

// ---------- the Pond ----------
// '#' a stone, '.' ice, 'o' a hole, 'B' a block of ice that slides as one does, 'G' the ring, 'S' where one comes on.
// goal 'me': one comes to rest on the ring · 'block': a block does.
export const pondStart = (pond) => ({ me: find(pond.rows, 'S')[0], blocks: find(pond.rows, 'B'), fell: false, done: false });
export function slide(pond, s, way) {
    const stone = (c) => at(pond.rows, c) === '#', block = (list, c) => list.findIndex(b => same(b, c));
    const go = (from, list, me) => { let c = from; for (;;) { const n = [c[0] + way[0], c[1] + way[1]]; if (stone(n)) return { c }; const b = block(list, n); if (b >= 0) return { c, into: b }; if (me && same(n, me)) return { c }; c = n; if (at(pond.rows, c) === 'o') return { c, hole: true }; } };
    let blocks = s.blocks.map(b => [...b]);
    const mine = go(s.me, blocks), moved = [];
    if (mine.hole) return { ...s, me: mine.c, fell: true, moved };
    // what one runs into goes on — and what that runs into, in its turn (and is gone, down a hole)
    for (let hit = mine.into, n = 0; hit !== undefined && n < 8; n++) {
        const from = blocks[hit], r = go(from, blocks.map((b, i) => (i === hit ? [-9, -9] : b)));
        if (same(from, r.c)) break;
        moved.push({ block: hit, to: r.c, gone: !!r.hole }); blocks[hit] = r.hole ? [-9, -9] : r.c; hit = r.into;
    }
    const ring = find(pond.rows, 'G')[0];
    return { me: mine.c, blocks, fell: false, done: pond.goal === 'me' ? same(mine.c, ring) : blocks.some(b => same(b, ring)), moved };
}

// ---------- the Years ----------
// '#' a wall in both years, 'c' one that has fallen since (a wall then, open now), 'f' where a pillar has come down (open
// then, shut now), 'b' a bell, '1'…'3' a bed of earth, 'A'…'C' the wall by that bed: open now if a tree stands in it;
// 'S' in, 'G' the lamp. trees: the beds with an acorn in them, a bit each. A tree is not walked through; an acorn is.
// One carries one acorn at the most — and what stands beside one, now, is an oak: it has more. That is the thought in it.
export const hasTree = (trees, bed) => !!(trees >> (bed - 1) & 1);
export function yearsOpen(rows, c, now, trees) {
    const x = at(rows, c);
    if (x === '#') return false;
    if (x === 'c') return now;
    if (x === 'f') return !now;
    if ('ABC'.includes(x)) return now && hasTree(trees, 'ABC'.indexOf(x) + 1);
    if ('123'.includes(x)) return !(now && hasTree(trees, +x));
    return true;
}
// What can be done where one stands: s = { c, now, trees, hand } → [{ do: 'ring' | 'plant' | 'dig' | 'pick', s }]
export function yearsActs(rows, s) {
    const x = at(rows, s.c), out = [];
    if (x === 'b') out.push({ do: 'ring', s: { ...s, now: !s.now } });
    if ('123'.includes(x) && !s.now) {
        if (s.hand && !hasTree(s.trees, +x)) out.push({ do: 'plant', s: { ...s, hand: 0, trees: s.trees | 1 << (+x - 1) } });
        if (!s.hand && hasTree(s.trees, +x)) out.push({ do: 'dig', s: { ...s, hand: 1, trees: s.trees & ~(1 << (+x - 1)) } });
    }
    if (s.now && !s.hand && WAYS.some(w => { const y = at(rows, [s.c[0] + w[0], s.c[1] + w[1]]); return '123'.includes(y) && hasTree(s.trees, +y); })) out.push({ do: 'pick', s: { ...s, hand: 1 } });
    return out;
}

// ---------- the Sizes ----------
// 0 small, 1 as one is, 2 large. 'h' a hedge: stepped over by the large. 'a' a mousehole: for the small. 'n' a door: not
// for the large. 'r' a grating: the small fall through it. 'x' 'y' 'z': the cakes that make one small, right, large.
const FITS = { '#': [], h: [2], a: [0], n: [0, 1], r: [1, 2] };
export const CAKES = { x: 0, y: 1, z: 2 };
export const fits = (rows, c, size) => { const x = at(rows, c); return FITS[x] ? FITS[x].includes(size) : true; };

// ---------- the Shade ----------
// Digits: pillars, so many squares of shadow long. 'p' a parasol: always in the shade; 'L' one with the lamp's wheel under
// it; 'S' in, 'G' out (both in the shade). from: which side the lamp stands on, one of WAYS.
export function shadeOf(rows, from) {
    const out = new Set(), [dx, dz] = WAYS[from];
    rows.forEach((r, v) => [...r].forEach((x, u) => { if ('pLSG'.includes(x)) out.add(`${u},${v}`); if (x >= '1' && x <= '9') for (let i = 1; i <= +x; i++) { const c = [u - dx * i, v - dz * i], y = at(rows, c); if (y === '#' || (y >= '1' && y <= '9')) break; out.add(c.join(',')); } }));
    return out;
}
export const pillarAt = (rows, c) => { const x = at(rows, c); return x === '#' || (x >= '1' && x <= '9'); };
// One goes from shadow to shadow over their sides, never from corner to corner. last: the square of shadow one was in; p: where
// one is, in squares ([2.5, 0.5]: the middle of the third) → the square of shadow one is in now, or null: in the light. The
// edge of the light is forgiven (EDGE of a square), and so a corner cut on the way round it.
const EDGE = 0.27;
export function shadeStep(rows, dark, last, p) {
    const c = p.map(Math.floor), is = (u, v) => dark.has(`${u},${v}`) && !pillarAt(rows, [u, v]);
    if (!last) return dark.has(String(c)) ? c : null;
    const du = c[0] - last[0], dv = c[1] - last[1], beside = Math.abs(du) + Math.abs(dv);
    if (dark.has(String(c)) && (beside < 2 || (Math.abs(du) === 1 && Math.abs(dv) === 1 && (is(c[0], last[1]) || is(last[0], c[1]))))) return c;
    const out = (i) => Math.max(0, last[i] - p[i], p[i] - last[i] - 1);
    return Math.hypot(out(0), out(1)) <= EDGE ? last : null;
}

// ---------- the Committee ----------
// says(k, t): what is claimed — k: under whom the key is, t: who tells the truth. rule(n): how many may be, of all.
export const HEADS = ['Ash', 'Birch', 'Cedar', 'Dogwood', 'Elm'];
export const SITTINGS = [
    { rule: 'Exactly one of these heads tells the truth.', ok: (n) => n === 1, heads: [
        ['The key is under me.', (k) => k === 0], ['The key is not under me.', (k) => k !== 1], ['The key is not under Ash.', (k) => k !== 0]] },
    { rule: 'Exactly one of these heads lies.', ok: (n, all) => n === all - 1, heads: [
        ['Birch lies.', (k, t) => !t[1]], ['The key is under Ash, or under me.', (k) => k === 0 || k === 1], ['Ash and Dogwood are two of a kind: both honest, or both liars.', (k, t) => t[0] === t[3]], ['The key is under Ash or Cedar.', (k) => k === 0 || k === 2]] },
    { rule: 'How many of these heads lie, nobody will say. The one with the key does.', ok: (n, all, k, t) => !t[k], heads: [
        ['The key is not under Birch.', (k) => k !== 1], ['Ash and Elm are both liars.', (k, t) => !t[0] && !t[4]], ['Birch and Dogwood are two of a kind.', (k, t) => t[1] === t[3]], ['Ash and Cedar are two of a kind.', (k, t) => t[0] === t[2]], ['Dogwood tells the truth.', (k, t) => t[3]]] },
];
export function answersOf(s) {   // every way it could be: [{ k, t }]
    const n = s.heads.length, out = [];
    for (let k = 0; k < n; k++) for (let m = 0; m < 1 << n; m++) { const t = Array.from({ length: n }, (_, i) => !!(m >> i & 1)); if (s.heads.every(([, f], i) => f(k, t) === t[i]) && s.ok(t.filter(Boolean).length, n, k, t)) out.push({ k, t }); }
    return out;
}

// ---------- the Scales ----------
export const FLOCKS = [{ n: 9, tries: 2, rule: 'NINE GEESE. ONE IS HEAVIER. TWO WEIGHINGS.' }, { n: 4, tries: 2, rule: 'FOUR GEESE. ONE IS WRONG: HEAVIER OR LIGHTER, WE FORGET. TWO WEIGHINGS.' }];
export const flockOf = (i, rand) => ({ i, odd: Math.floor(rand() * FLOCKS[i].n), by: i && rand() < 0.5 ? -1 : 1, used: 0, on: Array(FLOCKS[i].n).fill(0) });   // on: −1 the left pan, 1 the right, 0 neither
// Which side goes down: −1, 1 — or 0: level.
export const weigh = (f) => Math.sign(f.on.reduce((s, side, i) => s + side * (10 + (i === f.odd ? f.by : 0)), 0));

// ---------- the boards ----------
// (found by going through many thousands of them for those that ask the most of one: tools in the notes of 26.12.2026)
export const PONDS = [
    { goal: 'me', rows: ['.......', '..#....', '#.....#', '......G', '......#', '.#.....', '..#S..#'] },
    { goal: 'me', rows: ['.........', '.....o..#', '.##...o..', '...B.##o.', '.#.....#.', '.........', '.........', '..G#B...#', '....S...o'] },
    { goal: 'block', rows: ['...#...o.', '#G.......', '.....#...', '...B..#..', '#........', '......o..', '...B...o#', '.....#..#', 'o.#.S....'] },
];
export const SIZES = ['...aG#...', '.#.#a#.#.', '.rz.x#..y', '.#r###.#.', '.r.#.....', '.#.#.#.#.', 'yrxn.....', '.#.#a#.#.', 'x.zaS.z..'];
export const SHADE = ['33.2G3232', '...2....3', '3.3p....3', '....L.3p.', '.3.2L3...', '.Lp3...3.', '3...3...3', '..3.L33..', '...3S...3'];
export const YEARS = ['...#G..#.', 'c###B####', '.#2fbc.f.', '.#####c##', '...f...f.', 'f###.####', '.#1f...C.', 'A#.#####c', '...fSc3.b'];
