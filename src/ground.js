// What the ground is made of, and what lies in it: the rules of digging. Rules only — terrain.js knows the shape of
// the land and which block is which (land.stuffAt, land.topAt), main.js lets one dig, landmesh.js draws it.
//
//   STUFF[stuff]            → { name, tool: what it takes to move it, gives: what one carries away (a block of it) }
//   findAt(x, z, y, stuff)  → what lies in the block at a cell (x, z: its lowest corner) from y to y + 1:
//                             null (mostly) or { thing, n, says, tells?, record? } — thing 'coins': money, not a thing carried — — tells: it is a carving, and
//                             teaches a sign and a piece of the story; record: with it comes something of the
//                             world before (relics.js RECORDS: paper in the earth, a voice in the cables)
//
// What lies in a block is settled by where the block is and nothing else: the same for everyone, and there once.
// (Whether it is still there — whether anyone has dug so deep at that cell before — is the land's to say: topAt().fresh.)
// So the ground near the lane is dug out in time, and whoever wants to find things walks further, or digs deeper.
//
// Layers, from the top:
//   earth above the level ground (the hills): stones, and what people dropped;
//   earth below it: what Orrery threw away — and, deeper, what it ran on: the city's roots go under the fields;
//   rock: ore, quartz, shells turned to stone — and below four metres the cables again, laid through cut rock;
//   old stone (the heart of a crag): worked before there was an Orrery. Carvings: each tells something.
export const STUFF = {
    soil: { name: 'Earth', tool: 'spade', gives: 'sod' },
    rock: { name: 'Rock', tool: 'pickaxe', gives: 'rubble' },
    old: { name: 'Old stone', tool: 'pickaxe', gives: 'rubble' },
};

const hash = (x, z, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(y + 64, 1274126177) ^ Math.imul(s, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// [thing, how often among its fellows, how many, what is said of finding it]
const HILL = [['coins', 2, 2, 'Two old coins, green at the edges.'], ['pebble', 5, 2, 'Round stones, a long way from any river.'], ['flint', 4, 1, 'A nodule of flint, chalk-white outside.'], ['potsherd', 2, 1, 'The shovel rings on something glazed.'], ['wire', 1, 1, 'A root that is not a root: copper.']];
const UNDER = [['coins', 3, 6, 'A fistful of old coins, stuck together in the shape of the purse that held them.'], ['potsherd', 4, 1, 'A layer of broken plates. Somebody’s kitchen was here.'], ['scrap', 4, 1, 'Something flat and rusted comes up with the earth.'], ['wire', 4, 2, 'Cable, cut clean at both ends.'], ['token', 2, 1, 'A small brass disc, face up.'], ['flint', 2, 1, 'A nodule of flint.'], ['glass', 1, 1, 'A pane of glass, whole, lying flat as if it had been put down.'], ['circuit', 1, 1, 'A green board, lines too fine to follow.']];
const ROCK = [['flint', 4, 2, 'A seam of flint, and it shears off in plates.'], ['ore', 4, 1, 'A red-brown vein. It is heavy for its size.'], ['quartz', 3, 1, 'The pick opens a pocket of clear crystal.'], ['fossil', 2, 1, 'The rock splits along a shell.'], ['geode', 1, 1, 'A stone that sounds hollow when the pick touches it.']];
const ROOTS = [['wire', 4, 3, 'A duct, cut through the rock, and cable in it thick as an arm.'], ['circuit', 3, 1, 'A junction, sealed in the rock. It comes away in your hand.'], ['cell', 2, 1, 'Something in the duct is still warm.'], ['ore', 2, 1, 'A red-brown vein.'], ['core', 1, 1, 'At the back of the duct, a thumb of dark glass.']];
const OLD = [['carving', 3, 1, 'Under the rubble, a face of stone somebody smoothed — and cut into.', true], ['fossil', 3, 1, 'The old stone splits along a shell as long as a hand.'], ['geode', 2, 1, 'A hollow stone, set into the wall on purpose.'], ['amber', 1, 1, 'In a niche cut for it: a knot of amber.'], ['ore', 2, 1, 'A red-brown vein.']];

export function findAt(x, z, y, stuff) {
    const deep = y < 0, table = stuff === 'old' ? OLD : stuff === 'rock' ? (y < -4 ? ROOTS : ROCK) : deep ? UNDER : HILL;
    const chance = stuff === 'old' ? 0.42 : stuff === 'rock' ? (y < -4 ? 0.3 : 0.2) : deep ? 0.18 + 0.03 * Math.min(4, -y) : 0.1;
    if (hash(x, z, y, 1) >= chance) return null;
    let pick = hash(x, z, y, 2) * table.reduce((n, t) => n + t[1], 0);
    const record = (table === UNDER || table === ROOTS) && hash(x, z, y, 3) < 0.15;
    for (const [thing, often, n, says, tells] of table) { pick -= often; if (pick < 0) return { thing, n, says, ...(tells ? { tells: true } : {}), ...(record ? { record: true } : {}) }; }
    return null;
}
