// The Vaults (Mikko 29.11.2026: "ihan mietittyjä puzzle pulmia"): rooms Orrery sealed, each one made by hand round a
// single thought — gone down into from a stair somewhere in the country, and solved with what the game already has:
// a stone block pushed, a plate weighed down, earth dug through, a torch, a beam of light, a cell of power.
//
// A vault is a map of square metres, read from rows of letters (VAULTS below). It lies far from the village, a place
// of its own: who goes down is put there, and walks it by its own ground (heightAt: its walls are banks too high to
// climb, its floor level, a block one metre). How far one has got in it is one's own, and kept only while one is
// down there — come up, and it is as it was (as a shrine is). That it was solved is kept on one's sheet.
// Rules only: nothing here knows about the screen.
//
//   VAULTS[id]          { name, says, entrance: [x, z] (the stair, in the village's metres), rows, gives }
//   vaultOf(id)         → { id, cells: Map 'x,z' → letter, w, d, start: [x, z], …the VAULTS entry }
//   freshState(v)       → { blocks: [[x, z]], dug: Set, open: Set }   how it is when one comes down
//   heightAt(v, s, x, z)          the ground there (vault metres): 0 floor, 1 on a block, WALL a wall, a shut door, packed earth
//   push(v, s, [x, z], [dx, dz])  → the state with the block at [x, z] pushed a metre that way — or null: it does not go
//   drag(v, s, [x, z], [dx, dz])  → the state with the block at [x, z] pulled a metre that way — toward one standing beside it,
//                                   who steps back as it comes (that square must be floor) — or null: it does not come
//   pressed(v, s, me)             → whether each plate has weight on it (a block, or one standing there: me [x, z]) → Set 'x,z'
//   doorsOpen(v, s, me)           → Set 'x,z' of the doors open now
//   dig(v, s, [x, z])             → the state with that packed earth dug through — or null
//   light(v, s, [x, z])           → { state, said: 'lit' | 'wrong' | 'already' | 'done' } — a brazier lit: in the order the wall
//                                   gives (v.order), or all of them out again
//   standLevel(v, s, [x, z])      the height one stands at to reach the thing there: the highest floor beside it
//   mow(v, s, [x, z])             → the state with the hay of three metres square round there cut (a firebreak)
//   spark(v, s, [x, z], now)      → the state with the hay there set alight — or null: nothing there that burns
//   turn(v, s, [x, z])            → the state with that mirror turned the other way ('/' ↔ '\\')
//   beamOf(v, s)                  → { path: [[x, z, colour]], hit: colour | null } — the light from where it comes in, a
//                                   square at a time: a mirror turns it a quarter, the lens makes it amber, the wall
//                                   stops it; hit: what colour comes to the receiver
//   takeCell(v, s, [x, z]) · putCell(v, s, [x, z])   the one cell of power: taken up from where it is (where it lay, or a
//                                   relay), put into a relay (or back where it lay) → the state, or null: not so
//   fireOf(v, s, now)             → { burning: Set 'x,z', burnt: Set } — the fire as it has gone, by the meadow's own rule
//                                   (meadow.js spreadOf): fast through the hay, slower over the bridge's wood, not over
//                                   stone or what was cut. Kept on the state (s.fire) by whoever looks after it: a bridge
//                                   burnt is the chasm under it, and a brazier the fire came to is lit.
//   whyNotDig(v, s, [x, z], tools)  → why not, or null
//   ballWorld(v, s)               → { ground(x, z), wall(x, z, y) } — the ball's ground (physics.js), not one's own: through
//                                   a culvert it rolls, a stile stops it, the bowl falls away to the cup
//   inCup(v, at)                  whether the ball, at [x, y, z] (vault metres), has come to the cup
import { spreadOf, mowArea } from './meadow.js';
export const WALL = 4, DEEP = -6;
const key = (x, z) => `${x},${z}`;

export const VAULTS = {
    // The first: the plate holds the door — but only while something weighs on it. One's own weight will not do: one
    // has to go through the door. There is a block that would — behind a wall of packed earth.
    weighing: {
        name: 'The Weighing Room',
        says: 'A stair goes down under a lintel of black stone. Cut over it, the same marks as on the monoliths — and under them a picture: a square, sitting on a smaller square.',
        entrance: [-71, 49],
        gives: { coins: 15, things: { cell: 2 } },
        rows: [
            '#############',
            '#####...#####',
            '#####.R.#####',
            '######D######',
            '#...........#',
            '#...........#',
            '#....P......#',
            '#...........#',
            '#SSS........#',
            '#...#.......#',
            '#.B.#.......#',
            '#...#.......#',
            '#####..E..###',
            '#############',
        ],
        doors: { '6,3': ['5,6'] },   // which plates hold which door open
    },
    // The second: three braziers, lit in the order cut into the wall — the moon, the star, the sun. Wrongly, and all
    // three go out together. The sun's is up on a ledge two metres high: the block, pushed to the ledge's foot, is
    // the step up (the first vault's lesson, wanted again).
    lamps: {
        name: 'The Lamp Hall',
        says: 'A stair goes down under black stone, and the air coming up it smells of old smoke. Over the lintel three marks are cut: a crescent, a star, a ring with rays — and under them, a flame.',
        entrance: [-46, 74],
        gives: { coins: 20, things: { cell: 2, relay: 1 } },
        rows: [
            '#############',
            '#####...#####',
            '#####.R.#####',
            '#GGG##D######',
            '#.........HH#',
            '#.L.......HL#',
            '#.........HH#',
            '#...........#',
            '#.....L.....#',
            '#...........#',
            '#..B........#',
            '#...........#',
            '#####..ET.###',
            '#############',
        ],
        doors: { '6,3': 'lamps' },
        lamps: { '2,5': 'moon', '6,8': 'star', '11,5': 'sun' },
        order: ['moon', 'star', 'sun'],
        marks: { '1,3': 'moon', '2,3': 'star', '3,3': 'sun' },   // what is cut into the wall, left to right
    },
    // The third: a brazier behind bars across a chasm, that no torch can be put to — only fire, along an oiled fuse
    // strung over the chasm from the dry hay on this side. The bridge is wood, and stands in the hay: lit as it is,
    // the fire takes the bridge too, and the door that opens is on the far side of nothing. A firebreak cut round the
    // bridge's foot first — but not so wide that the fire's way to the fuse is cut with it.
    fuse: {
        name: 'The Long Fuse',
        says: 'A stair goes down under black stone into a smell of dry grass and old oil. Over the lintel, cut small: a flame, a line, and a bridge — the bridge struck through.',
        entrance: [-58, 92],
        gives: { coins: 25, things: { cell: 3, oil: 2 } },
        rows: [
            '###############',
            '######...######',
            '######.R.######',
            '#######D#######',
            '#........||...#',
            '#.......|Lh|..#',
            '#XXXXXWXXXfXXX#',
            '#XXXXXWXXXfXXX#',
            '#..hhhhhhhhh..#',
            '#..hhhhhhhhh..#',
            '#..hhhhhhhhh..#',
            '#.............#',
            '#####K.E.T#####',
            '###############',
        ],
        doors: { '7,3': 'lamps' },
        lamps: { '9,5': 'sun' },
        order: ['sun'],
        burns: { h: 1, f: 1, W: 0.55 },   // what burns, and how readily (as the meadow's hay)
    },
    // The fourth: a beam of Orrery's light comes in through the west wall; four mirrors, each turned one way or the
    // other; a lens that makes the light amber; a receiver that opens the door — for amber light only. The mirror the
    // beam meets first can send it straight down to the receiver: cold, it only flickers. The way is round the gallery,
    // through the lens, and back to that same mirror from the other side, which then sends it down amber.
    mirrors: {
        name: 'The Mirror Gallery',
        says: 'A stair goes down under black stone, and a thread of cold light lies across the bottom step. Cut over the lintel: a line that bends four times, and comes back to where it bent first.',
        entrance: [-30, 96],
        gives: { coins: 30, things: { cell: 3, relay: 2 } },
        rows: [
            '#############',
            '#####...#####',
            '#####.R.#####',
            '######D######',
            '#...........#',
            '#....M....M.#',
            '#...........#',
            '#.........Z.#',
            'Q....M....M.#',
            '#...........#',
            '#...........#',
            '#....O......#',
            '#####.E.#####',
            '#############',
        ],
        doors: { '6,3': 'beam' },
        emit: { at: '0,8', dir: [1, 0] },
        mirrors: { '5,8': '\\', '5,5': '\\', '10,5': '/', '10,8': '\\' },   // how each stands when one comes down: every one of them wrong
    },
    // The fifth: one cell of power, two doors that want it. The first door opens for the relay in the hall — or for
    // weight on the plate before it; the second only for the relay that is behind the first. The cell holds the first
    // door open while one goes through; taken out to be carried in, it lets it shut. What holds it instead is the block
    // that is in there: pushed out through the door and onto the plate.
    cells: {
        name: 'Two Doors, One Cell',
        says: 'A stair goes down under black stone. Over the lintel: two doors, cut side by side, and between them one small square, drawn twice — once in each.',
        entrance: [-14, 88],
        gives: { coins: 40, things: { cell: 4, arclance: 1 } },
        rows: [
            '#############',
            '#...#########',
            '#.R.#########',
            '##D##########',
            '#......######',
            '#.Y.B..######',
            '#......######',
            '####D########',
            '#...........#',
            '#.....P.....#',
            '#..C......Y.#',
            '#...........#',
            '#####.E.#####',
            '#############',
        ],
        doors: { '4,7': { relay: '10,10', plates: ['6,9'] }, '2,3': { relay: '2,5' } },
    },
};
// The letters: # wall · . floor · S packed earth (dug through with a spade or a pickaxe) · B a block of stone (on
// floor) · P a plate · D a door · R what the vault gives, on its stand · E the stair, up and out · H a ledge, two
// metres up · L a brazier · G marks cut in the wall · T a torch in a bracket · X a chasm · W a bridge of wood over it
// · h dry hay on the floor · f a fuse strung over the chasm · | bars · K a sickle in a rack · M a mirror · Z the lens
// · O the receiver · Q where the light comes in · Y a relay · C where the cell lies · U a cache · V a stair down · N a generator · m a machine (the Deep's: deep.js)
// · x a tile over the chasm that is not there (it looks like the rest of the floor: one steps on it, and goes down) · J a lever, a lamp
// over it (v.levers: their row; each pulled turns its own lamp and those either side of it; all lit, the door) — and a door
// held by a plate for so many seconds after one steps off it (doors: { timed: [plates], seconds }; s.until, s.now: main.js's clock)
// · b the dish the stone ball lies in · n a culvert: an arch low in a wall, the ball rolls through it and one does not · i a
// stile: a post in a gap, one slips by it sideways and the ball does not · q the bowl: a floor falling away to · o the cup —
// the ball in it holds its door (doors: 'cup'; s.cup)
const FLOOR = new Set(['.', 'B', 'P', 'R', 'E']);

const built = new Map();
export function vaultOf(id) {
    if (built.has(id)) return built.get(id);
    return VAULTS[id] ? vaultFrom(id, VAULTS[id]) : null;
}
// A vault made of a definition as VAULTS has them (a floor of the Deep: deep.js).
export function vaultFrom(id, V) {
    if (built.has(id)) return built.get(id);
    if (built.size > 40) built.delete(built.keys().next().value);
    const cells = new Map();
    let start = null;
    V.rows.forEach((row, z) => [...row].forEach((c, x) => { cells.set(key(x, z), c); if (c === 'E') start = [x, z]; }));
    const v = { id, ...V, cells, w: Math.max(...V.rows.map(r => r.length)), d: V.rows.length, start };
    built.set(id, v);
    return v;
}
// (a cell lying on the floor is in the way of nothing; a relay is a pedestal)
// The levers: their lamps as they are (s.levers: a bit each, lit) — pulled, a lever turns its own and the two either side.
export const leversLit = (v, s) => !!v.levers && (s.levers ?? v.levers.start) === (1 << v.levers.at.length) - 1;
export function pull(v, s, [x, z]) {
    const i = v.levers?.at.indexOf(key(x, z)) ?? -1;
    if (i < 0) return null;
    const n = v.levers.at.length, mask = (1 << i) | (i > 0 ? 1 << (i - 1) : 0) | (i < n - 1 ? 1 << (i + 1) : 0);
    return { ...s, levers: (s.levers ?? v.levers.start) ^ mask };
}
export function freshState(v) {
    const blocks = [];
    for (const [k, c] of v.cells) if (c === 'B') blocks.push(k.split(',').map(Number));
    return { blocks, dug: new Set(), lit: [], mown: new Set(), spark: null, fire: { burning: new Set(), burnt: new Set() }, mirrors: { ...(v.mirrors ?? {}) }, cell: [...v.cells].find(([, c]) => c === 'C')?.[0] ?? null };
}
const blockAt = (s, x, z) => s.blocks.some(b => b[0] === x && b[1] === z);
export function pressed(v, s, me = null) {
    const out = new Set();
    for (const [k, c] of v.cells) {
        if (c !== 'P') continue;
        const [x, z] = k.split(',').map(Number);
        if (blockAt(s, x, z) || (me && Math.floor(me[0]) === x && Math.floor(me[1]) === z)) out.add(k);
    }
    return out;
}
export function doorsOpen(v, s, me = null) {
    const down = pressed(v, s, me), out = new Set();
    for (const [door, plates] of Object.entries(v.doors ?? {})) {
        const held = plates === 'lamps' ? (s.lit ?? []).length === (v.order ?? []).length : plates === 'beam' ? beamOf(v, s).hit === 'amber'
            : plates === 'levers' ? leversLit(v, s)
            : plates === 'cup' ? !!s.cup
            : plates.timed ? plates.timed.every(p => down.has(p)) || (s.until?.[door] ?? 0) > (s.now ?? 0)
            : Array.isArray(plates) ? plates.every(p => down.has(p))
            : (!!plates.relay && s.cell === plates.relay) || (!!plates.plates && plates.plates.every(p => down.has(p)));   // (a relay with the cell in it — or weight on its plates)
        if (held || s.passed?.has(door) || (me && key(Math.floor(me[0]), Math.floor(me[1])) === door)) out.add(door);
    }   // (nor does it shut on one standing in it — nor on one who has been through it: whatever held it, it was got past, and nobody is shut in behind a door they opened. Mikko 30.11.2026: "saatoin jäädä jumiin shrinessä")
    return out;
}
// What a square metre is, as one walks: open floor, or something in the way (a wall, a shut door, earth not dug yet, a block).
function solid(v, s, x, z, open) {
    const c = v.cells.get(key(x, z));
    if (c === undefined || c === '#' || c === 'L' || c === 'G' || c === 'T' || c === '|' || c === 'K' || c === 'M' || c === 'Z' || c === 'O' || c === 'Q' || c === 'Y' || c === 'U' || c === 'N' || c === 'm' || c === 'J' || c === 'n' || c === 'q' || c === 'o') return 'wall';
    if (c === 'X' || c === 'f' || c === 'x' || (c === 'W' && s.fire?.burnt?.has(key(x, z)))) return 'chasm';
    if (c === 'H') return 'ledge';
    if (c === 'S' && !s.dug.has(key(x, z))) return 'wall';
    if (c === 'D' && !open.has(key(x, z))) return 'wall';
    if (blockAt(s, x, z)) return 'block';
    return null;
}
export function heightAt(v, s, x, z, me = null, open = doorsOpen(v, s, me)) {
    const ix = Math.floor(x), iz = Math.floor(z), what = solid(v, s, ix, iz, open);
    return what === 'wall' ? WALL : what === 'ledge' ? 2 : what === 'chasm' ? DEEP : what === 'block' ? 1 : 0;
}
// A block pushed a metre: into open floor (a plate is floor) that nothing else stands on — not into a wall, a shut door,
// earth, another block, the stand or the stair.
export function push(v, s, [x, z], [dx, dz], me = null) {
    if (!blockAt(s, x, z) || Math.abs(dx) + Math.abs(dz) !== 1) return null;
    const nx = x + dx, nz = z + dz, c = v.cells.get(key(nx, nz));
    if (c === 'R' || c === 'E' || solid(v, s, nx, nz, doorsOpen(v, s, me)) || (c !== 'S' && !FLOOR.has(c) && c !== 'D')) return null;
    if (me && Math.floor(me[0]) === nx && Math.floor(me[1]) === nz) return null;   // (not onto whoever stands there)
    return { ...s, blocks: s.blocks.map(b => (b[0] === x && b[1] === z ? [nx, nz] : b)) };
}
// A block pulled (Mikko 30.11.2026: "en voi vetää blokkeja. jos työnnän semmoisen seinään, niin en tiedä mitä tehdä"):
// it comes onto the square one stands on, and one steps back onto the square behind — both floor, nothing on them.
export function drag(v, s, [x, z], [dx, dz]) {
    if (!blockAt(s, x, z) || Math.abs(dx) + Math.abs(dz) !== 1) return null;
    const open = doorsOpen(v, s), px = x + dx, pz = z + dz, qx = px + dx, qz = pz + dz, c = v.cells.get(key(px, pz));
    if (c === 'R' || c === 'E' || solid(v, s, px, pz, open) || (c !== 'S' && !FLOOR.has(c) && c !== 'D')) return null;
    if (solid(v, s, qx, qz, open) || v.cells.get(key(qx, qz)) === undefined) return null;   // (one must have somewhere to step back to)
    return { ...s, blocks: s.blocks.map(b => (b[0] === x && b[1] === z ? [px, pz] : b)) };
}
export function whyNotDig(v, s, [x, z], tools = []) {
    if (v.cells.get(key(x, z)) !== 'S' || s.dug.has(key(x, z))) return 'Nothing there to dig.';
    if (!tools.some(t => t === 'spade' || t === 'pickaxe')) return 'Packed earth, hard as brick. A shovel would go through it.';
    return null;
}
export function dig(v, s, at, tools = ['spade']) {
    if (whyNotDig(v, s, at, tools)) return null;
    return { ...s, dug: new Set([...s.dug, key(at[0], at[1])]) };
}
export function standLevel(v, s, [x, z]) {
    let best = 0;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const h = heightAt(v, s, x + dx + 0.5, z + dz + 0.5); if (h < WALL && h > best) best = h; }
    return best;
}
export function light(v, s, [x, z]) {
    const glyph = v.lamps?.[key(x, z)], lit = s.lit ?? [];
    if (!glyph) return { state: s, said: 'none' };
    if (lit.length === v.order.length) return { state: s, said: 'done' };
    if (lit.includes(glyph)) return { state: s, said: 'already' };
    if (v.order[lit.length] !== glyph) return { state: { ...s, lit: [] }, said: 'wrong' };
    const next = [...lit, glyph];
    return { state: { ...s, lit: next }, said: next.length === v.order.length ? 'done' : 'lit' };
}
// The fire, in the vault's own metres: what burns is the hay (not cut), the fuse, the bridge's wood.
const burnsIn = (v, s) => ({
    grass: (x, z) => !!v.burns?.[v.cells.get(key(Math.floor(x), Math.floor(z)))], wet: () => 0,
    hay: (x, z) => v.burns?.[v.cells.get(key(Math.floor(x), Math.floor(z)))] ?? 0, gone: s.mown ?? new Set(), rainAt: () => false,
});
export function mow(v, s, at) {
    const cut = mowArea(at).filter(([x, z]) => v.cells.get(key(x, z)) === 'h' && !s.fire?.burnt?.has(key(x, z)) && !s.fire?.burning?.has(key(x, z)));
    if (!cut.length) return null;
    return { ...s, mown: new Set([...(s.mown ?? []), ...cut.map(([x, z]) => key(x, z))]) };
}
export function spark(v, s, [x, z], now) {
    const c = v.cells.get(key(x, z));
    if (!v.burns?.[c] || s.mown?.has(key(x, z)) || s.spark) return null;
    return { ...s, spark: [x, z, now] };
}
export function fireOf(v, s, now) {
    const burning = new Set(), burnt = new Set();
    if (!s.spark) return { burning, burnt };
    const since = (now - s.spark[2]) / 1000;
    for (const [k, c] of spreadOf(s.spark, burnsIn(v, s))) { if (since >= c.t + c.burn) burnt.add(k); else if (since >= c.t) burning.add(k); }
    return { burning, burnt };
}
// A brazier the fire has come to (beside it, burning or burnt): lit — and the state says so (s.lit).
export function firesLit(v, s) {
    const out = [];
    for (const [k, glyph] of Object.entries(v.lamps ?? {})) {
        const [x, z] = k.split(',').map(Number);
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => { const n = key(x + dx, z + dz); return s.fire?.burning?.has(n) || s.fire?.burnt?.has(n); })) out.push(glyph);
    }
    return out;
}
export function turn(v, s, [x, z]) {
    const k = key(x, z), now = s.mirrors?.[k];
    if (!now) return null;
    return { ...s, mirrors: { ...s.mirrors, [k]: now === '/' ? '\\' : '/' } };
}
export function beamOf(v, s) {
    const path = [];
    if (!v.emit) return { path, hit: null };
    let [x, z] = v.emit.at.split(',').map(Number), [dx, dz] = v.emit.dir, colour = 'cyan';
    for (let i = 0; i < 200; i++) {
        x += dx; z += dz;
        const k = key(x, z), c = v.cells.get(k);
        path.push([x, z, colour]);
        if (c === 'O') return { path, hit: colour };
        if (c === 'M') { const m = s.mirrors?.[k] ?? '/'; [dx, dz] = m === '/' ? [-dz, -dx] : [dz, dx]; continue; }
        if (c === 'Z') { colour = 'amber'; continue; }
        if (c === undefined || solid(v, s, x, z, new Set()) === 'wall' || solid(v, s, x, z, new Set()) === 'block') { path.pop(); return { path, hit: null }; }
    }
    return { path, hit: null };
}
export function takeCell(v, s, [x, z]) {
    const k = key(x, z);
    if (!s.cell || s.cell === 'carried' || s.cell !== k) return null;
    return { ...s, cell: 'carried' };
}
export function putCell(v, s, [x, z]) {
    const k = key(x, z), c = v.cells.get(k);
    if (s.cell !== 'carried' || (c !== 'Y' && c !== 'C')) return null;
    return { ...s, cell: k };
}
// The ball's ground. Not one's own: a culvert is floor to it, a stile a wall; the bowl (q, o) falls away to the cup from
// its edges, and the floor before a culvert is worn into a groove that runs it to the culvert's middle.
export const CUP_R = 0.32, BOWL = 0.42, BALL_R = 0.3;
function bowlOf(v) {
    if (v._bowl !== undefined) return v._bowl;
    const cup = [...v.cells].find(([, c]) => c === 'o');
    if (!cup) return (v._bowl = null);
    const [cx, cz] = cup[0].split(',').map(n => Number(n) + 0.5);
    let far = 0.6;
    for (const [k, c] of v.cells) if (c === 'q') { const [x, z] = k.split(',').map(Number); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) far = Math.max(far, Math.hypot(x + a - cx, z + b - cz)); }
    return (v._bowl = { at: [cx, cz], far });
}
export const bowlAt = (v, x, z) => { const b = bowlOf(v); return b ? -BOWL * Math.max(0, 1 - Math.hypot(x - b.at[0], z - b.at[1]) / b.far) : 0; };
export function ballWorld(v, s) {
    const open = doorsOpen(v, s);
    const ground = (x, z) => {
        const ix = Math.floor(x), iz = Math.floor(z), c = v.cells.get(key(ix, iz));
        if (c === 'q' || c === 'o') return bowlAt(v, x, z);
        if (c === 'n') return 0;
        if (c === 'i') return WALL;
        const h = heightAt(v, s, x, z, null, open);
        if (h !== 0) return h;
        // (the groove before a culvert: the floor falls a little toward the line through its middle)
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (v.cells.get(key(ix + dx, iz + dz)) === 'n') return 0.16 * Math.abs(dx ? z - iz - 0.5 : x - ix - 0.5);
        return 0;
    };
    // (it is as wide as it is: its edge meets the wall, not its middle)
    const wall = (x, z, y) => [[0, 0], [BALL_R, 0], [-BALL_R, 0], [0, BALL_R], [0, -BALL_R]].some(([a, b]) => ground(x + a, z + b) > y + 0.5);
    return { ground, wall };
}
export function inCup(v, at) {
    const b = bowlOf(v);
    return !!b && Math.hypot(at[0] - b.at[0], at[2] - b.at[1]) < CUP_R && at[1] < BALL_R + 0.2;
}
export const solved = (sheet, id) => !!sheet?.marks?.[`vault.${id}`];
