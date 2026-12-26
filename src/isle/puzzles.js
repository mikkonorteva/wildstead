// The puzzles of Patience (lands.js has the island; puzzleview.js draws them and lets one at them). Mikko 26.12.2026:
// "pitää olla oikeasti mielenkiintoisia puzzleja. enemmän kuin raahaa kivi tähän". Each is a thought to be found, and
// nothing on the screen says what it is:
//
//   THE TWIN    a garden of hedges and, beyond a line, another. Somebody dressed as oneself stands in the other, and does
//               what one does, mirrored — but its hedges are not one's own: walked into one, it stands still while one
//               goes on, and that is how the two are brought to their marks together. Three gardens, each harder.
//   THE ECHO    a court where one is seen again: so many seconds behind, somebody pale walks where one walked. What it
//               stands on is stood on. One gate held open by oneself; two plates at once; then two of them, and one's own
//               way through planned before it is walked.
//   THE VIEW    bars on poles, all over a field: a heap from everywhere — and a sign from one place. Three signs, three places.
//   THE DOOR    with all three lamps lit, one knocks, and is asked to wait. Knocked again, or walked off: from the start.
// Rules only: nothing here knows about the screen.

// ---------- the Twin ----------
// [mine, the twin's]: rows from the north, both counted (u, v) from the line between them: a step is the same step in both.
export const SIZE = 7, START = [3, 6], GOAL = [3, 0];
export const GARDENS = [
    [['....#..', '.......', '.......', '.......', '..#..#.', '.......', '#.....#'], ['.......', '....#..', '...#...', '#.#....', '...#...', '.#.....', '.......']],
    [['.......', '...#..#', '#...#..', '...###.', '.......', '.......', '.##....'], ['#......', '#o###..', '..o...o', '..#.#..', '.....#.', '.o#.##.', '......#']],
    [['#......', '..#..##', '.#.#...', '.....##', '###...#', '....#.#', '.#....#'], ['....o..', '#.##...', '#....#.', '#####o.', '.......', '..#...#', '#...#..']],
];
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
export const cellIn = (rows, [u, v]) => (u < 0 || v < 0 || u >= SIZE || v >= SIZE ? '#' : rows[v][u]);
export const twinAtStart = () => ({ me: [...START], twin: [...START], fell: false, done: false });
// One has stepped to the cell `to` beside one's own: what the twin does. On one's start again, both begin again.
export function twinStep(garden, s, to) {
    if (same(to, START)) return twinAtStart();
    const [mine, its] = GARDENS[garden];
    if (cellIn(mine, to) === '#') return s;
    if (s.fell) return { ...s, me: to };
    let twin = [s.twin[0] + to[0] - s.me[0], s.twin[1] + to[1] - s.me[1]], c = cellIn(its, twin);
    if (c === '#') twin = s.twin;
    const fell = c === 'o';
    return { me: to, twin, fell, done: !fell && same(to, GOAL) && same(twin, GOAL) };
}

// ---------- the Echo ----------
// The court, metres: x from its middle, z from its open side (less: further in). plates: within PLATE of one's middle.
export const DELAY = 8, PLATE = 1, COURT = { half: 6.5, deep: 32 };
export const PLATES = { a: [-4.2, -4.5], b: [-4.5, -13.5], c: [4.5, -13.5], d: [-4.5, -20.2], e: [4.5, -24.2] };
export const GATES = [{ z: -9, needs: ['a'] }, { z: -18, needs: ['b', 'c'], stays: true }, { z: -27, needs: ['d', 'e'], echoes: 2 }];
export const GATE_HALF = 1.3;
export const inCourt = ([x, z]) => Math.abs(x) < COURT.half && z < 0 && z > -COURT.deep;
// How many of oneself there are beside oneself: two once one is in the last chamber's reach.
export const echoesFor = ([, z]) => (z < GATES[1].z ? 2 : 1);
export const pressed = (bodies) => new Set(Object.entries(PLATES).filter(([, p]) => bodies.some(b => b && Math.max(Math.abs(b[0] - p[0]), Math.abs(b[1] - p[1])) < PLATE)).map(([id]) => id));
// Which gates stand open (stayed: those that once open stay so).
export const gatesOpen = (down, stayed = new Set()) => GATES.map((g, i) => stayed.has(i) || g.needs.every(p => down.has(p)));

// ---------- the View ----------
const ring = (n, r, turn) => Array.from({ length: n }, (_, i) => { const a = turn + i / n * Math.PI * 2; return [Math.sin(a) * r, 1 + Math.cos(a) * r]; }), star = ring(5, 1.02, 0);
export const SIGNS = {   // strokes, across −1…1 and up 0…2
    house: [[-0.8, 0, -0.8, 1.05], [0.8, 0, 0.8, 1.05], [-0.8, 0, 0.8, 0], [-1, 0.95, 0, 2], [0, 2, 1, 0.95]],
    boat: [[-1, 0.5, -0.55, 0], [-0.55, 0, 0.55, 0], [0.55, 0, 1, 0.5], [-1, 0.5, 1, 0.5], [0, 0.5, 0, 2], [0, 2, 0.85, 0.75], [0, 0.75, 0.85, 0.75]],
    hourglass: [[-0.75, 0, 0.75, 0], [-0.75, 2, 0.75, 2], [-0.75, 0, 0.75, 2], [0.75, 0, -0.75, 2]],
    tree: [[0, 0, 0, 0.6], [-0.9, 0.6, 0.9, 0.6], [-0.9, 0.6, 0, 2], [0.9, 0.6, 0, 2]],
    fish: [[-1, 1, -0.2, 1.65], [-0.2, 1.65, 0.55, 1], [0.55, 1, -0.2, 0.35], [-0.2, 0.35, -1, 1], [0.55, 1, 1, 1.6], [1, 1.6, 1, 0.4], [1, 0.4, 0.55, 1]],
    star: [0, 1, 2, 3, 4].map(i => [...star[i], ...star[(i + 2) % 5]]),
};
export const FACES = Object.keys(SIGNS);
export const VIEWS = { red: 'boat', yellow: 'house', blue: 'hourglass' };   // what each heap is, seen from its place
export const isRead = (dials) => Object.entries(VIEWS).every(([c, sign]) => dials[c] === sign);
// A sign cut up and strewn along the lines of sight from `eye` towards `to`: [{ a: [x, y, z], b, thick }]. From the eye —
// and nowhere else — the pieces are the sign again: each is as much larger as it is further off.
export function strewn(sign, eye, to, seed = 1, { size = 0.15, low = -0.4, near = 0.62, deep = 0.8 } = {}) {
    const fx = to[0] - eye[0], fz = to[2] - eye[2], d = Math.hypot(fx, fz), f = [fx / d, fz / d], right = [-f[1], f[0]], unit = d * size, out = [];
    let r = seed >>> 0 || 1; const rand = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
    let n = 0;
    for (const [u0, v0, u1, v1] of SIGNS[sign]) {
        const parts = Math.hypot(u1 - u0, v1 - v0) > 1.5 ? 3 : 2;
        for (let i = 0; i < parts; i++) {
            const k = near + deep * (((n++ * 0.618) + rand() * 0.25) % 1), at = (t) => { const u = (u0 + (u1 - u0) * t) * unit, v = low + (v0 + (v1 - v0) * t) * unit; return [eye[0] + (f[0] * d + right[0] * u) * k, eye[1] + v * k, eye[2] + (f[1] * d + right[1] * u) * k]; };
            out.push({ a: at(i / parts - 0.012), b: at((i + 1) / parts + 0.012), thick: 0.0095 * d * k });
        }
    }
    return out;
}

// ---------- the Door ----------
export const WAIT = 20, STILL = 0.35;   // seconds; how far one can shift one's feet
export const SAYS = [[0, '“Thank you for knocking. Somebody will be with you shortly. Please wait.”'], [7, '“Your visit is important to us.”'], [14, '“You are number one in the queue.”']];
export const LOST = '“Thank you for your patience. You have lost your place in the queue.” (You moved. Knock again, and stand still.)';
export const UNLIT = ['Nobody comes.', 'You knock. Nobody comes. A card in the frame says: BACK IN 5 MINUTES. It has gone brown.', 'Somebody has scratched lines into the paint, in fives. You stop counting at four hundred.', 'Still nobody.'];
// One knocks: → a wait begun (again); each moment after: what is said, or that the place is lost, or that it opens.
export const knocked = (now, at) => ({ since: now, at: [...at], told: 0 });
export function waited(w, now, at) {
    if (Math.hypot(at[0] - w.at[0], at[1] - w.at[1]) > STILL) return { lost: true };
    const s = now - w.since;
    if (s >= WAIT) return { open: true };
    const told = SAYS.filter(([t]) => s >= t).length;
    return told > w.told ? { wait: { ...w, told }, say: SAYS[told - 1][1] } : { wait: w };
}

// What one is left with for each lamp on the hill (Mikko 26.12.2026, having solved one: "en saanut siitä kai mitään") — a
// moment after it comes on; one who lit it before there was anything finds it on coming back. The door has its own parcel.
export const GIFTS = {
    twin: { gives: { coins: 40, things: { 'f.armchair': 2 } }, says: 'In your bag: two armchairs, exactly alike, and 40 coins. The label says: “For both of you.”' },
    echo: { gives: { coins: 40, things: { 'f.stove': 1 } }, says: 'In your bag: a cast-iron stove, still warm, and 40 coins. Somebody pale has put it there.' },
    view: { gives: { coins: 40, things: { 'f.screen': 1 } }, says: 'In your bag: a folding screen, gold, with hills on it, and 40 coins. From one place, exactly, the hills are a face.' },
};
