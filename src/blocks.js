// BUILDING BLOCKS (Mikko 1.12.2026: "Pitäisi tehdä kyllä järeä määrä eri blokkeja, jotta voi rakentaa minetyylisesti …
// blokit voisi olla ihan oma kategoria ja esim kun kaataa puuta, niin se on samalla puublokki. materiaalit olisivat
// rinnakkain perus itemeitä ja blokkirakennuspalikoita" — "optio jakaa blokki 8 puolenmetrin palaan").
//
// A block is not a thing of its own: it is what some things ARE when they are put down. The oak timber a felled oak
// gives is oak in a recipe and an oak log in a wall; a block of earth dug out is earth to pile again. So each block
// here names the thing it is (things.js THINGS — which marks every such thing with `block` and the tag 'block', and
// makes for each its half: `half.<thing>`, eight to a block, for building finer).
//
// What is built is a layer of its own over the ground (terrain.js stays the ground: what is dug, the hills, the
// tunnels). Kept as houses are, each person's own in their own part of the register (the key `built`), on a grid of
// half metres: a whole block takes two of it each way (and stands on whole metres, with the ground), a half one.
// Rules and data only: nothing here knows about the screen, three.js, or what a thing is (no imports at all: things.js
// reads this, not the other way round).
//
//   BUILD                       { grid, most, reach }
//   BLOCKS[id]                  { code, thing, name, family, look: { top, side, bottom?, pattern }, axis?, clear? }
//                               code: two letters, how it is written down; axis: it lies one way (a log: its grain);
//                               clear: it is seen through (glass)
//   blockOfThing(thingId)       → the block a thing is, whole or half: { id, half } | null
//   packBuilt(list) / soundBuilt(raw)  what is built ↔ how it is kept: [{ x, y, z, block, size, axis }] (half metres)
//   cellsOf(b)                  → the half-metre cells it fills: ['x,y,z', …]
//   whyNotBlock(b, world)       → why it cannot go there, or null.  world: { taken: Set of cells, solid(x, y, z) → the ground
//                               is there (half metres), from: [x, y, z] where one stands (half metres), ok(x, z) → why not on the ground there, or null }
export const BUILD = { grid: 0.5, most: 4000, reach: 6 };   // metres a side of the finest; blocks a person; how far from oneself, metres

// Their colours as they are painted: top, sides (and the bottom, if not the sides'); pattern: what drawing is laid on them.
export const BLOCKS = {
    // the ground, dug out and put back up
    earth: { code: 'ea', thing: 'sod', name: 'Earth', family: 'ground', look: { top: 0x6f8f4a, side: 0x6b4f35, pattern: 'soil' } },
    stone: { code: 'st', thing: 'rubble', name: 'Rough stone', family: 'stone', look: { top: 0x8a8780, side: 0x7d7a73, pattern: 'rough' } },
    sand: { code: 'sa', thing: 'sand', name: 'Sand', family: 'ground', look: { top: 0xd8c690, side: 0xcdb983, pattern: 'grain' } },
    gravel: { code: 'gr', thing: 'gravel', name: 'Gravel', family: 'ground', look: { top: 0x9a948a, side: 0x8f897f, pattern: 'pebbles' } },
    clay: { code: 'cl', thing: 'clay', name: 'Clay', family: 'ground', look: { top: 0xa86e4f, side: 0x9c6547, pattern: 'smooth' } },
    // wood: as it comes off a felled tree — and sawn
    oaklog: { code: 'ol', thing: 'oak', name: 'Oak log', family: 'wood', axis: true, look: { top: 0xb08a5c, side: 0x5e4630, pattern: 'bark' } },
    pinelog: { code: 'pl', thing: 'pine', name: 'Pine log', family: 'wood', axis: true, look: { top: 0xc9a878, side: 0x6e4c30, pattern: 'bark' } },
    blacklog: { code: 'bl', thing: 'blackwood', name: 'Blackwood log', family: 'wood', axis: true, look: { top: 0x4a3a30, side: 0x2a2220, pattern: 'bark' } },
    planks: { code: 'pk', thing: 'plank', name: 'Planks', family: 'wood', look: { top: 0xb9955f, side: 0xb08c58, pattern: 'boards' } },
    pineplanks: { code: 'pp', thing: 'plank.pine', name: 'Pine planks', family: 'wood', look: { top: 0xd8b680, side: 0xd0ad78, pattern: 'boards' } },
    oakplanks: { code: 'op', thing: 'plank.oak', name: 'Oak planks', family: 'wood', look: { top: 0x9c7445, side: 0x936c40, pattern: 'boards' } },
    blackplanks: { code: 'bp', thing: 'plank.blackwood', name: 'Blackwood planks', family: 'wood', look: { top: 0x3c302a, side: 0x372b25, pattern: 'boards' } },
    // worked
    cutstone: { code: 'cs', thing: 'cutstone', name: 'Dressed stone', family: 'stone', look: { top: 0xb3aea4, side: 0xa9a499, pattern: 'ashlar' } },
    brick: { code: 'br', thing: 'brick', name: 'Brick', family: 'stone', look: { top: 0xa4553b, side: 0x9c4f36, pattern: 'bricks' } },
    bale: { code: 'ba', thing: 'bale', name: 'Hay bale', family: 'soft', axis: true, look: { top: 0xd8bf6a, side: 0xcbb05c, pattern: 'straw' } },
    glass: { code: 'gl', thing: 'glassblock', name: 'Glass', family: 'glass', clear: true, look: { top: 0xbfe6ee, side: 0xbfe6ee, pattern: 'pane' } },
    metal: { code: 'mt', thing: 'sheetmetal', name: 'Sheet metal', family: 'metal', look: { top: 0x8e979c, side: 0x7f878c, pattern: 'rivets' } },
};
const BY_CODE = new Map(Object.entries(BLOCKS).map(([id, b]) => [b.code, id]));
const BY_THING = new Map(Object.entries(BLOCKS).map(([id, b]) => [b.thing, id]));
export const HALF = 'half.';   // a half block's thing: 'half.' + the whole one's

export function blockOfThing(thingId) {
    const id = String(thingId);
    if (id.startsWith(HALF)) { const b = BY_THING.get(id.slice(HALF.length)); return b ? { id: b, half: true } : null; }
    const b = BY_THING.get(id);
    return b ? { id: b, half: false } : null;
}

// How it is kept: one string — 'b1' and then, ';' between them, 'x,y,z,cc,s' with an axis digit after s when it has
// one: x, y, z in half metres (base 36, below nought too), cc the block's code, s 1 (a half) or 2 (a whole block),
// the axis 0 up, 1 along x, 2 along z.
const n36 = (v) => v.toString(36), p36 = (s) => parseInt(s, 36);
export function packBuilt(list) {
    return 'b1' + (list.length ? '|' : '') + list.map(b => `${n36(b.x)},${n36(b.y)},${n36(b.z)},${BLOCKS[b.block].code},${b.size}${BLOCKS[b.block].axis ? b.axis ?? 0 : ''}`).join(';');
}
const LIMIT = 4600;   // half metres from the middle of the world, every way (the world is 2300 m across)
export function soundBuilt(raw) {
    if (typeof raw !== 'string' || !raw.startsWith('b1')) return [];
    const out = [], taken = new Set();
    for (const part of raw.slice(3).split(';')) {
        if (out.length >= BUILD.most) break;
        const f = part.split(','); if (f.length !== 5) continue;
        const [x, y, z] = f.slice(0, 3).map(p36), block = BY_CODE.get(f[3]), size = Number(f[4][0]), axis = f[4].length > 1 ? Number(f[4][1]) : 0;
        if (![x, y, z].every(v => Number.isInteger(v) && Math.abs(v) <= LIMIT) || !block || (size !== 1 && size !== 2) || ![0, 1, 2].includes(axis)) continue;
        const b = { x, y, z, block, size, axis: BLOCKS[block].axis ? axis : 0 };
        if (size === 2 && (x % 2 || y % 2 || z % 2)) continue;   // (a whole block stands on whole metres)
        const cells = cellsOf(b);
        if (cells.some(c => taken.has(c))) continue;   // (two in one place: the first)
        for (const c of cells) taken.add(c);
        out.push(b);
    }
    return out;
}
export function cellsOf(b) {
    const out = [];
    for (let i = 0; i < b.size; i++) for (let j = 0; j < b.size; j++) for (let k = 0; k < b.size; k++) out.push(`${b.x + i},${b.y + j},${b.z + k}`);
    return out;
}
export function whyNotBlock(b, { taken = new Set(), solid = () => false, from = null, ok = () => null } = {}) {
    if (!BLOCKS[b.block]) return 'Not something that can be built with.';
    if (b.size === 2 && (b.x % 2 || b.y % 2 || b.z % 2)) return 'A whole block keeps to whole metres.';
    const cells = cellsOf(b);
    if (cells.some(c => taken.has(c))) return 'Something is built there already.';
    if (cells.some(c => { const [x, y, z] = c.split(',').map(Number); return solid(x, y, z); })) return 'The ground is there.';
    if (from) { const mid = [b.x + b.size / 2, b.y + b.size / 2, b.z + b.size / 2]; if (Math.hypot(mid[0] - from[0], mid[1] - from[1], mid[2] - from[2]) * BUILD.grid > BUILD.reach) return 'Out of reach: closer.'; }
    return ok((b.x + b.size / 2) * BUILD.grid, (b.z + b.size / 2) * BUILD.grid);
}
