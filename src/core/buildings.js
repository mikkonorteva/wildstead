// A building from its outline and height.
//
// The variation comes from three things, in this order:
//   1. what the lot says — its area, its height and its shape pick a kind:
//      house, lowrise, midrise, tower or hall; a small building among tall
//      ones is a small block, not a house;
//   2. where it stands — a wall that looks onto a street gets the shop front,
//      the signs and the windows; a long wall of a narrow lot that looks onto
//      a neighbour is left blank, as party walls are;
//   3. a seed — everything else is drawn from a random sequence seeded by the
//      building's own id, so the same building is the same every time and its
//      neighbour is not.
// building.style may fix any of it by hand: { kind, seed, roof }.
//
// A block is a stack of floors that seldom stay the same from street to roof:
//   - the ground floor is a shop front (perhaps under a canopy), plain, drawn
//     back behind an arcade of columns, or open altogether: columns and a
//     core, with room to park or walk under the first floor;
//   - a base of a few shop floors is glazed and faced differently, each floor
//     with its own sign, and may be a podium the rest stands back on;
//   - the floor or two under the roof differ again, and the last is often no
//     ordinary floor at all: blank wall, louvres round the plant, or glass;
//   - the top may step back all round, once or step upon step, or lean back
//     from the street (the sky-exposure cut of Tokyo);
//   - or every floor is its own tenant, with its own glazing and its own sign.
//   - one of its walls — the front on the street, or another — is often painted
//     or tiled in a colour of its own;
//   - its flat roof is left grey or is coated against the rain: green above all,
//     as the roofs of Japan are, or red-brown, pale, blue, silver. (A house has
//     tiles of grey or brown, or glazed ones: blue, green, red.)
//
// A tall building (a tower, or a mid-rise of some thirty metres and more) has
// more to choose from, so that no two of them stand alike on a skyline:
//   - its plan need not be its lot's: corners cut off or rounded (to a drum,
//     when the radius is half the lot), notched to an L, a T, a Z or a cross,
//     one side narrower, a front that bows; on a podium the lot stays whole at
//     the foot and the shape begins above it;
//   - its top steps back all round in up to four steps, or on one side only,
//     or one end of it stops floors short of the other;
//   - it is faced in dark or pale metal, stone or bronze, glazed in any tint,
//     and may be glass from top to bottom, spandrels and all; a tower of homes
//     has balconies all the way round;
//   - fins stand off its glass, or piers run up between its bays, or its
//     corners are solid; a strip up its main front may show the core, or be a
//     shaft of glass; every so many floors one is given to machinery;
//   - it ends in a plant floor, two of them stacked, a storey of light, a
//     roof that slopes, or a mast; fins may run on past the roof, and a band
//     of light may go round its head.
// All of that is drawn from a second sequence of its own, so a low building
// is the same building it was before the tall ones learnt it.
// Along the street a building belongs to its tenants as much as to itself (see
// "the tenants" in block): each shop of the ground floor has its own sign over
// its glass, and perhaps a canopy with a lit edge and lamps under it, an awning
// of cloth, a row of lanterns, a lit sign standing on the pavement, a small one
// standing out from the wall, strips and bulbs of light, a vending machine by
// its door. Over the shops the tenants of the floors above hang their boards
// one upon another in a column that stands out from the wall, and put bands
// across the fronts of their floors; here and there a front carries a screen.
// Everything one tenant put up says the same number and is in that tenant's
// colours. How much of all this there is, the document says (signage) — and
// how many colours it is in (signColours): a building keeps to a few of its
// own, and many of its tenants to white, unless the document lets every
// tenant choose among all there are.
// At its foot a building is seen from close by (see "at the foot of the
// walls" in block). A shop's glass stands on a low riser between the posts of
// its frame, and beside it is the door — glass too, a single leaf or a pair,
// on many set back in a porch of its own, with the light over it. Many shops
// have a steel shutter: rolled up in its box over the glass, or down, where
// the shop is shut — then the shutter is all there is of it, its signs are
// dark and what stood on the pavement was taken in. The way into a building
// without shops is a doorway cut into the wall. Many buildings stand on a
// plinth. And on the walls are the small things (fittings — how many, the
// document says: streetDetail): handles on the doors, an entry phone and the
// letterboxes by the way in, the meters for electricity and gas on a side
// wall with their pipes, the ducts of air conditioners up a blind wall, a
// downpipe to the street.
//
// Higher up there is more of the same, and what gathers on a building that is
// lived and worked in. On the roofs along the street stand hoardings on their
// frames, lit by lamps on arms — some of them screens — or a name in letters a
// storey tall; near the head of an office tower the name is on the wall, and a
// blind wall that looks over its neighbours is let to whoever wants to be read
// from afar. A blind wall is also where the stair is: a window at every half
// landing, lit all night, as are the landings of a fire escape. A kitchen's
// duct climbs a back wall to past the roof. And a balcony is divided flat from
// flat by screens, has the outdoor unit of each flat's air conditioning on its
// slab and a pole under the slab above to dry the washing on — and on some of
// them the washing (not on a tower, where nobody may).
//
// Against its walls stand a lift or stair shaft that rises past the roof and
// a fire escape. Or its stair is open to the street (外階段): a bay cut into a
// street wall from the pavement to under the roof, the flights to and fro
// within it, and across its front, floor on floor, the parapet of the flight
// that climbs there — a band aslant, in the wall's own stuff. The roof ends in a parapet, a tall screen wall or a thick
// slab standing out over the walls, and is furnished from a menu until it is
// as crowded as the seed says: stair heads, tanks, rows of condensers,
// cooling towers, ducts, cabinets, solar arrays, planted patches, masts,
// hoardings.
//
// A large roof is not a small one with more on it. Strewn at the same rate it
// would be a carpet of hundreds of little things, where a real one is mostly
// bare, with its plant gathered in a few yards and whatever repeats standing
// in rows. So a roof of BIG_ROOF square metres or more is laid out instead:
// divided into fields along its long side, a seam between them; most fields
// left bare; the machinery in yards behind louvred screens, in rows; a solar
// array, a grid of rooflights or a planted roof each filling a field whole;
// stair heads every fifty metres or so; a duct from a yard along a seam; and
// everything square to the roof.
// A roof is large by what of it is free, not by what its plant floor covers:
// the strip round the crown of a tower is a narrow roof however long, and is
// strewn like one, and so is any roof too narrow or too crooked for whole
// fields to cover much of it. The roof of a tower's plant floor carries
// machinery of its own, round the circle where a helicopter lands if one does.
//
// Some blocks are not finished: a building site (see site, below) is the
// frame of as many storeys as are up, the lower ones behind scaffolding, with
// a hoarding round the lot and a tower crane. A building is one when it says
// so (style.site), and of the larger blocks as many as the city's setting has.
//
// High up, a roof carries buildings of its own as well, the more the higher
// it is (from some thirty metres): service houses — the machinery under a
// roof, louvred all round or walled with a band of louvres, a smaller box or
// a row of units on top — and on some buildings penthouses: walls, a row of
// windows down each side, a roof slab that stands out. On a large roof each
// takes most of a field; on a smaller one they stand among the rest.
//
// A hall is not always roofed flat (ROOF_TYPES):
//   - shed: a warehouse, under low gables of sheet metal side by side, with
//     translucent sheets, ridge ventilators and gutters in the valleys;
//   - sawtooth: a factory, its roof in teeth whose upright glass looks north;
//   - parking: a deck to park on, as over a shopping centre — the ramp under
//     its own roof, bays painted in rows either side of their aisles, lamps on
//     masts, perhaps a row under solar panels;
//   - terrace: a roof to walk on, as over a station — paving, planted beds,
//     lawns, a pergola, a pool, a pavilion;
//   - flat: as above.
// Which one is drawn from a third sequence, weighed by what the building is
// said to be (building.type, as OpenStreetMap's building=* has it): a place of
// work or storage is a shed or a sawtooth, a place to shop or travel from has
// a deck or a terrace, one that says nothing may be any. A hall under a shed
// or a sawtooth seldom has shop fronts, one under a deck or a terrace nearly
// always. building.style.roof asks for one by name, of any block: it gets it
// where its top allows — the two sloping ones need four corners and nothing
// standing on the roof.
//
// Three things are the document's to say (see settings.js), and reach a
// building through its context: how much stands on the roofs (roofClutter),
// from what size a roof is laid out in fields (bigRoof), and whether halls
// draw their roofs at all (hallRoofs).
//
// Windows are openings: the wall is cut round them and the glass stands back
// in its reveal, with a sill under it where the building has sills. Every
// pane is a card (see mesh.js) with its own number, so that a room map, or
// any picture, fits each one; so is every sign. A card also says which storey
// it is on and what is behind it — a home, an office, a shop, or nothing a
// room would stand for — and has a number of its own (pane, in mesh.js), so
// that the rooms, the curtains and the lights can be chosen where the glass
// is shaded. Only curtain walls stay
// flush. Rails, posts, pipes, mullions and aerials are curves, not faces.

import { hipRoof } from './hiproof.js';
import * as bz from './bezier.js';
import { PROFILES } from './network.js';
import { Mesh, area2, TAG, LIGHT, USE, SIGN, FINISH, join, lampColour, dripOf, lift } from './mesh.js';
import { FINISH_COLOURS } from './surface.js';
import { adFor } from './ads.js';
import { settingsOf } from './settings.js';
import { streetEdges } from './roads.js';
import { prop, PROP, STANDS } from './props.js';
import { buildVending } from './vending.js';

const WALLS = [0xd9d4c7, 0xc9c5bb, 0xe6e2d8, 0xb8b2a6, 0xa89f91, 0x8f8a84, 0xcfc3ae, 0x9c8572, 0x7c6f66, 0xd6d9dc, 0xb9c0c6, 0x70757a];
const TRIMS = [0xf0ede6, 0x4a4d52, 0x8a6f5a, 0xd9d4c7, 0x2f3236, 0xb9c0c6];
const HOUSE_WALLS = [0xe8e3d6, 0xdcd3c0, 0xcfc8b8, 0xf0ede6, 0xb9ad9a, 0x9a8f80, 0x7d756c];
// A house's era (house), what it is clad in by its era and how each cladding looks: its colours (none: the house's own), and
// its joints — which way they run, how far apart, how wide, how much darker than the face.
const HOMES = 0x40e5f00d;   // what a house asks about its era, its kind, its cladding, its door and its fence: a sequence of its own
const HOUSE_ERAS = [['60s', 14], ['80s', 34], ['00s', 32], ['20s', 20]];
const HOUSE_CLADS = { '60s': [['mortar', 4], ['boards', 3], ['corrugated', 2]], '80s': [['mortar', 3], ['tile', 3], ['siding', 3]], '00s': [['siding', 5], ['tile', 2], ['mortar', 1.5]], '20s': [['galvalume', 4], ['mortar', 3], ['siding', 1.5], ['boards', 1]] };
const CLAD = {
    mortar: { colors: null, finish: 'plaster' },
    boards: { colors: [0x6b5444, 0x5a4636, 0x7d6450, 0x3f3833, 0x8a7a66], way: 'across', pitch: 0.24, width: 0.025, dark: 0.7, finish: 'boards' },
    corrugated: { colors: [0xb9bcbd, 0x9fa6a4, 0x8d9a8f, 0xc9c2b0, 0x7f8b93, 0xa86a52], way: 'up', pitch: 0.2, width: 0.03, dark: 0.82, finish: 'corrugated' },
    tile: { colors: [0xd9cdb6, 0xc8b79d, 0xb59c80, 0xe3dccd, 0x9c8a78], way: 'across', pitch: 0.3, width: 0.018, dark: 0.86, finish: 'tile' },
    siding: { colors: [0xe9e4d8, 0xdcd6c6, 0xd5dbd8, 0xe6dccb, 0xcfd6dc, 0xb8b2a6, 0xd9cfc0], way: 'across', pitch: 0.42, width: 0.02, dark: 0.84, finish: 'siding' },
    galvalume: { colors: [0x3a3d40, 0x4a4e52, 0x9ea4a8, 0x2e3033, 0xbfc3c4, 0x5b544c], way: 'up', pitch: 0.45, width: 0.035, dark: 0.75, finish: 'galvalume' },
};
// What a house has besides (HOUSE_MORE, a sequence of its own): the colour of its window frames by its era, of its
// gutters, of the letterbox by its door.
const HOUSE_MORE = 0x71a2b3c5, HOUSE_HIP = 0x5e1f0c27;
// How often a house whose roof slopes both ways is hipped (寄棟) rather than gabled: one built before the 1990s, one after.
const HIP_SHARE = { old: 0.55, new: 0.35 };
// How often a house's roof slopes one way (片流れ), by when it was built: the newer, the more often.
const LEAN_SHARE = { '20s': 0.45, '60s': 0.1, '80s': 0.18, '00s': 0.35 };
const HOUSE_TRIMS = { '60s': [0x6b5444, 0x8a8f8c, 0xb9bec2], '80s': [0x5b4a3c, 0xb9bec2, 0xd8d3c4], '00s': [0xf0ede6, 0x565b61, 0xb9bec2], '20s': [0x2e3033, 0x565b61, 0xf0ede6] };
const HOUSE_GUTTERS = [0x5b4a3c, 0x8a8f8c, 0xd8d3c4, 0x3f3833, 0x6f7479], POSTBOXES = [0xa8382c, 0xb9bcbd, 0x2e3033, 0x4f6f4a, 0xd8d3c4];
const HOUSE_DOORS = { wood: [0x5a4636, 0x7d6450, 0x8a7a66, 0x6b5444], metal: [0x2e3033, 0x3f3833, 0xd8d3c4, 0x6f7479, 0x9ea4a8] };
const LEAN_ROOFS = [0x3a3d40, 0x4a4e52, 0x5b544c, 0x9ea4a8, 0x2e3033];   // the sheet metal of a roof that slopes one way
const FENCES = [0xb8b5ad, 0xa9a69e, 0xc9c4b8, 0x9c978d, 0xd6d0c2];   // a wall of concrete blocks
const GARAGE_BACK = 0x55585a, STEP = 0xb5b1a8;
const GALLERY_DOORS = [0x6f7479, 0x8f969a, 0x5a5f63, 0xb5b8b6, 0x7d6450, 0x4d5a66];   // the steel doors of flats along a gallery
const GALLERY_PANELS = [0x9aa3a8, 0xbfc5c8, 0x8c9a9e, 0xc9c4b8];   // a gallery's rail of metal panels
const STAIR_DARK = 0x2f3236;
const FUTONS = [0xf4f1e8, 0xffffff, 0xcfe0f2, 0xf2c9d4, 0x9db8d9, 0xe8d9a8, 0xd9a0a0, 0x7f9fc0];   // aired over a balcony's parapet
const POTS = [0x8a5a3a, 0x6f4a32, 0xb8b2a6, 0x3f4a3a];
const HOUSE_ROOFS = [0x3c4148, 0x4a4f57, 0x5a4a42, 0x2f3338, 0x44506a, 0x6b4a3a];
const GLASS = [0x2f3d4c, 0x34495c, 0x283440, 0x3a4a52, 0x41566b];
const BLINDS = [0xc9c6ba, 0xb5b8b6, 0xd8d3c4, 0x9aa7b0];
const ROOFS = [0x8c8f92, 0x7d8185, 0x9a9c98, 0x6f7a72, 0x85807a];
// What a flat roof is painted with against the rain, where it is not left grey: in Japan green above all — then
// red-brown, pale grey, blue, silver. [the shades of one, how often].
const ROOF_COATS = [[[0x4f8562, 0x5f9370, 0x457558, 0x7aa285, 0x4f8474, 0x5c8a56], 5], [[0x8f5444, 0x9a6252, 0x7d4a3f], 1.2], [[0xb9bcba, 0xc9cac4], 1.1], [[0x5f7f9c, 0x6e8fa8], 0.8], [[0xaab0b5, 0xb9bec2], 0.7]];
// The glazed tiles of a house's roof, where they are not grey or brown: blue above all, green, red.
const HOUSE_GLAZED = [0x2f5f8f, 0x3a6ea5, 0x35627a, 0x2f5f8f, 0x4f7a5a, 0x3f6a4f, 0x8f4a35, 0xa85f3f, 0x7a3f33];
// What a roof is of, beside the grey tiles, the seamed sheet and the membrane it would have been (FINISHES in
// mesh.js) — by a number of the building's own (ROOFING), so that nothing else of it changes. Where it would be
// tiled: the grey tiles still, or flat glazed ones in their colours, or thin sheets of fibre cement (fewer where the
// houses are old) — and in a village on its terrain, which is an island's (the setting Island roofs), red tiles in
// white plaster, and some under old iron for all that. Where it would be of sheet: the seamed sheet still, or old
// corrugated iron in whatever it was painted (red oxide and blue above all), rusting — the more the older the place,
// and most on the island. Where it is flat: its membrane, or on the island so often bare concrete. A finish that has
// colours of its own (FINISH_COLOURS in surface.js) is of its colour, a little lighter or darker; the others of one
// of theirs, as light or dark. was: 'tiles', 'sheet' or 'flat'; color: what it would have been.
const ROOFING = 0x7f4a7c15;
const FLAT_TILES = [0x2f5f8f, 0x35627a, 0x3f6a4f, 0x7a3f33, 0x33373d, 0x565b60, 0x6b4a3a, 0x8c8f8e];
const SHINGLES = [0x4a4d50, 0x5e5a54, 0x6f7a72, 0x3a3f46, 0x7a5a4a, 0x8f918c, 0x9a958a, 0x55606a];
const TIN_PAINTS = [0x804a3c, 0x804a3c, 0x7a4234, 0x4e6884, 0x4e6884, 0x5f7f96, 0x4f6f5a, 0x6a4a3a, 0x8f9496, 0x9aa09c];   // red oxide, blue, green, brown — or never painted
const SLAB_ROOF = 0xa09d94;   // bare concrete
const RIDGED = new Set([FINISH.kawara, FINISH.akagawara, FINISH.flattile, FINISH.shingle]);   // what has a ridge capped
function roofing(seed, context, was, color) {
    const r = sequence(seed ^ ROOFING), said = context?.settings, old = Math.max(0, oldOf(context)), island = said?.village ? (said.islandRoofs ?? 0.5) * 2 : 0;
    const what = weighted(r, (was === 'tiles' ? [['kawara', 4], ['flattile', 1.6], ['shingle', 2.2 - old], ['akagawara', 3 * island], ['tin', 1.8 * island]]
        : was === 'sheet' ? [['sheet', 3], ['tin', 0.9 + 1.5 * old + 4.6 * island]]
        : [['membrane', 3], ['slab', 2.5 * island]]).filter(([, weight]) => weight > 0));
    if (what === 'kawara' || what === 'sheet' || what === 'membrane') return { finish: FINISH[what], color };
    const colour = what === 'flattile' ? pick(r, FLAT_TILES) : what === 'shingle' ? pick(r, SHINGLES) : what === 'tin' ? pick(r, TIN_PAINTS) : what === 'slab' ? SLAB_ROOF : FINISH_COLOURS[what];
    return { finish: FINISH[what], color: what === 'flattile' || what === 'shingle' ? colour : shade(colour, range(r, 0.8, 1.08)) };
}
// What one wall of a building is painted or tiled in, when it is: the colours a street has here and there.
const WALL_PAINTS = [0xb5523f, 0xc8703f, 0xd9a441, 0xe3c96b, 0x3f6f9f, 0x7fa8c8, 0x2f7f78, 0x5f9a6a, 0x9fbf8a, 0xd98f86, 0x8a3a44, 0x6a5a9a, 0x3a4a6a, 0xe07f3f];
const COAT = 0x4cf5ad43;   // what a building asks about its paint: a sequence of its own, so that nothing else about it changes
const ACCENTS = [0xc8372d, 0xe0b23a, 0x2d6fb8, 0x2f8f5b, 0xf2f2ee, 0xd8632a, 0x1f1f22, 0xb83273];
const GREENS = [0x5d7f4f, 0x6f8f55, 0x4f6f4a, 0x8b6f52];
const OTHER_STYLES = { curtain: ['grid', 'punched', 'ribbon', 'slit'], ribbon: ['punched', 'curtain', 'grid', 'slit'], grid: ['curtain', 'ribbon', 'punched'], punched: ['ribbon', 'grid', 'slit'], balcony: ['punched', 'ribbon', 'slit'], slit: ['ribbon', 'curtain', 'punched'], loggia: ['punched', 'slit', 'ribbon'] };   // what a side that is not as the others has for windows instead
const BELT_DARK = 0x24272b;   // a floor of machinery that is a dark band round the building, as if set back
const PLANT = 0xbfc4c8, LOUVRE = 0x6f7479, FRAME = 0x565b61, SLAB = 0xd4d2cc, SOLAR = 0x1d2a47, SILVER = 0xb9bec2, FAN = 0x4d5257,
    SOFFIT = 0x6c6f73, PAVING = 0x85888a, COLUMN = 0xc4c2bb, CABINET = 0x8f9a94, TANK = 0xdfe3e0, PITCH = 0x4f7d5a, MARK = 0xe8c33a, PLINTH = 0x9a9c98, SKYLIGHT = 0x6f8fa6;
// What tall buildings are faced and glazed in besides: dark and pale metal, stone, bronze, glass of every tint.
const TALL_WALLS = [0x2b2f36, 0x3d4654, 0xe9e6de, 0xf2f0ea, 0x8a7460, 0x5c4a3e, 0xb9c0c6, 0x9aa3ab, 0xd8cbb2, 0x9c5a44, 0x1f2226, 0x6d7f8c, 0xc9c5bb];
const TALL_GLASS = [0x1e3a55, 0x2a4a5a, 0x23303a, 0x3f5568, 0x4a4032, 0x1b2a2e, 0x5a6f80, 0x2f3d4c, 0x16324a, 0x3a5a52];
const CROWN_LIGHTS = [0xf2f2ee, 0xffe2a8, 0x9fd0ff, 0xff6a4a, 0x7fe0c0], CROWN_ROOFS = [0xb9bec2, 0x3c4148, 0x5f8a80, 0x1d2a47, 0x8a6f5a];
// How each kind tends to be glazed: [style, weight].
const BEACON_FROM = 60, BEACON = 0xff2a1a;   // Japan asks for aircraft warning lights on what stands 60 m or more
const BEACON_TIERS = 105;   // and from here up a building has them round its walls on the way up as well
// The small lamps that only show (LIGHT.gallery and LIGHT.lamp): along a gallery, over a door, on the wall of a hall,
// round a helicopter's circle, along the hoarding of a site and for those who work on it.
const GLOW = { gallery: [0xe9f4ff, 0xe9f4ff, 0xe9f4ff, 0xffe2b0, 0xdfffe9], door: 0xffd9a0, yard: 0xf4f8ff, pad: 0x58f0a0, guard: 0xffa53a, work: 0xf4f8ff, escape: 0xdfffe9 };
const SMALL = 0x6a09e667;   // what the small lamps ask about themselves: a sequence of their own, so that nothing else changes for them
const TRIM = 0x3c6ef372;   // …and the lights along its edges, the same: a sequence of their own
const edgeColorOf = (seed) => pick(sequence(seed ^ TRIM ^ 0x7f4a7c15), EDGE_LIGHTS);   // a building's one colour for all its lights along edges
const EDGE_LIGHTS = [0xf2f6ff, 0xf2f6ff, 0xffe1b0, 0xffe1b0, 0x7fe9ff, 0x4f8dff, 0xffa54a, 0xff4436, 0x7dffb0];   // their colours: white and warm the most (no magenta: that is the colour of a picture gone missing)
// What tenants put up along the street. Their colours are those of advertising — loud, and few: a tenant has one of
// these and a second to go with it. Their trade decides what they hang out besides their sign.
const AD = 0x05a17ad5, AD_DARK = 0x16181c;
const AD_COLOURS = [0xff2a23, 0xff2a23, 0xe8112d, 0xff5a1f, 0xff8a00, 0xffc400, 0xffe600, 0xffe600, 0x39c45a, 0x00a651, 0x00b8a9, 0x00a8ff, 0x1668e3, 0x1b3fd6,
    0x7b3fe4, 0xff6f4f, 0x22c3c9, 0xffffff, 0xffffff, 0xfff1c9, AD_DARK];   // (no magenta: that is the colour of a picture gone missing)
const AD_SECONDS = [0xffffff, 0xffffff, 0xffffff, 0xffe600, 0xff2a23, 0xfff1c9, 0x00a8ff, 0x39c45a];
// What a building that keeps to a few colours chooses them from, and what its tenants have when they have none of them.
const AD_PALE = [0xffffff, 0xffffff, 0xfff1c9], AD_NEUTRALS = [0xffffff, 0xffffff, 0xffffff, 0xfff1c9, 0xfff1c9, AD_DARK];
const AD_BRIGHT = [...new Set(AD_COLOURS)].filter(c => !AD_NEUTRALS.includes(c));
const TRADES = [['shop', 4], ['eatery', 3], ['store', 1.5], ['parlour', 1.2]];
// …and of each trade, which kind of shop it is: said by the tenant's own number, so that nothing else drawn of it
// changes for it (shopKind).
export const SHOP_KINDS = { eatery: ['cafe', 'ramen', 'izakaya', 'bakery'], shop: ['clothes', 'flowers', 'grocer', 'books', 'pharmacy'], store: ['konbini'], parlour: ['pachinko', 'arcade'] };
export const shopKind = (trade, id) => { const list = SHOP_KINDS[trade] ?? SHOP_KINDS.shop, h = Math.imul((id | 0) ^ 0x5bd1e995, 0x27d4eb2d) >>> 0; return list[h % list.length]; };
// Every kind there is, in the one order: the place of a kind in it is what the glass of such a shop says of itself —
// the number of its pane is one that leaves that remainder by as many as there are kinds (looked), and by it the
// editor draws the shop behind the glass as a shop of that kind (ROOM_PARS in src/main.js).
export const SHOP_LOOKS = Object.values(SHOP_KINDS).flat();
const looked = (code, kind) => {
    const c = Math.round(code * 1000), k = SHOP_LOOKS.indexOf(kind), n = SHOP_LOOKS.length;
    return k < 0 ? code : (2 * (Math.min(Math.floor(497 / n) - 1, Math.floor((c >> 1) / n)) * n + k) + (c & 1)) / 1000;
};
// A number in 0…1 of a tenant's number and which of its choices is asked: what it puts out before its door.
const spill = (id, k) => { let h = Math.imul((id | 0) + 1 + k * 7919, 0x9E3779B1); h = Math.imul(h ^ (h >>> 15), 0x85EBCA6B); h ^= h >>> 13; return (h >>> 0) / 4294967296; };   // a shop; somewhere to eat or drink; a shop open all night, white and bright; a hall of games
const LANTERNS = [0xff3a26, 0xff3a26, 0xff3a26, 0xffe2b0, 0xfff4e0], DOWNLIGHTS = [0xfff0d6, 0xffe2b0, 0xf4f8ff];
const MACHINES = [0xf2f3f0, 0xf2f3f0, 0xd3202a, 0x1d4fae, 0x25282d, 0xe8c21e];
const SCREENS = [0xcfe6ff, 0xffffff, 0xffd9c2, 0xbfe9ff, 0xffe9a8], NAMES = [0xffffff, 0xffffff, 0xeaf4ff, 0xff2a23, 0x00a8ff, 0xffe600, 0x39c45a, 0xff8a00];
// What gathers on the floors above (see "what gathers" in block): asked of a sequence of its own as well.
const DETAIL = 0x0de7a11, AIR = 0x0a1c00d, FACES = 0x0fac35d, GALLERY = 0x6a11e27, BANDS = 0x0ba4d5e;   // AIR: what a building asks about its air conditioners; GALLERY: about its open gallery and its stair, and the small windows of a wall by its neighbour; FACES: about its corners, its floors without windows and how its sides differ
const ROUND = 0x0c7b1a2d;   // what a building asks about balconies that go round (see drums, roundEnds in block)
const OPEN_STAIR = 0x0a57a125;   // what a building asks about a stair open to the street (see openStair in block)
// What is at the foot of the walls (see "at the foot of the walls" in block): of another. How often a shop of each trade is
// shut behind its shutter, and the colours of shutters, of the small boxes on a wall and of the ducts up it.
const FITOUT = 0x0f17075, SHUT = { shop: 0.2, eatery: 0.1, parlour: 0.05 };
const SHUTTERS = [0xb9bcbd, 0xc9c6bd, 0x9ba1a4, 0x8d9a8f, 0xd6d3c9, 0x7f868c], BOXES = [0xd0d3d0, 0xc4c9c0, 0xb7bbbd, 0xe2e0d8], DUCTS = [0xdedbd0, 0xdedbd0, 0xc9c9c4, 0x8c8f90];
// The settings of a document that a building is built by (see settings.js): they reach it through its context.
export const BUILDING_SETTINGS = ['roofClutter', 'bigRoof', 'hallRoofs', 'sites', 'signage', 'signColours', 'streetDetail', 'props', 'age', 'village', 'islandRoofs'];
const STAIR_GLASS = [0x9fc7b0, 0xa9c4c9, 0xbfd0c0, 0x8fb5a6];   // the greenish glass of a stair lit by tubes
const STAIR_LAMPS = [0xe9f4ff, 0xe9f4ff, 0xf2f6e4, 0xffe2b0];   // the lamp over each landing of a stair open to the street
const LAUNDRY = [0xffffff, 0xffffff, 0xf4f1e8, 0xcfe0f2, 0xf2c9d4, 0x9db8d9, 0x4a5d7a, 0xe8d9a8, 0x7fb09a, 0xd9534a, 0x2f3338];
const STYLES = {
    lowrise: [['punched', 5], ['ribbon', 2.5], ['balcony', 2.5]],
    midrise: [['punched', 3], ['ribbon', 3], ['curtain', 1.5], ['balcony', 2.5]],
    tower: [['curtain', 5], ['ribbon', 2.5], ['grid', 2], ['punched', 1]],
    flats: [['balcony', 5], ['punched', 1.5], ['ribbon', 1]],   // a tower of homes
    hall: [['ribbon', 4], ['punched', 3], ['blank', 3]],
};
// What tends to stand on each kind of roof: [thing, weight].
const MENUS = {
    lowrise: [['condensers', 5], ['tank', 1.2], ['duct', 1], ['skylight', 0.6], ['green', 0.8], ['solar', 0.8], ['mast', 0.4], ['cabinet', 0.6]],
    midrise: [['condensers', 4], ['units', 3], ['tank', 1], ['cabinet', 1.2], ['duct', 1.5], ['cooling', 1], ['mast', 0.7], ['green', 0.6], ['solar', 0.5], ['skylight', 0.4]],
    hall: [['units', 4], ['condensers', 3], ['cooling', 2], ['duct', 2], ['solar', 2.5], ['skylight', 2], ['green', 1.2], ['court', 0.5], ['cabinet', 1]],
    tower: [['units', 3], ['cooling', 2], ['duct', 1.5], ['green', 1.5], ['cabinet', 1]],
    terrace: [['condensers', 3], ['green', 2], ['duct', 0.5]],
    house: [['outdoor', 2.5], ['heater', 1.6], ['vents', 2], ['tank', 0.3]],   // a house's flat roof (houseRoof)
};

// ---------- a seeded sequence ----------

export function hashSeed(text) {
    let h = 2166136261;
    for (const ch of String(text)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
}
function sequence(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];
const range = (r, lo, hi) => lo + r() * (hi - lo);
// The colour of a flat roof: the grey it would be, or — so often — a coat of paint, more or less faded.
const coated = (r, grey, often) => r() < often ? shade(pick(r, weighted(r, ROOF_COATS)), range(r, 0.9, 1.08)) : grey;
function weighted(r, options) {
    let at = r() * options.reduce((sum, o) => sum + o[1], 0);
    for (const [value, weight] of options) if ((at -= weight) <= 0) return value;
    return options.at(-1)[0];
}

// ---------- plan polygons: [[x, z], …], anticlockwise ----------

// The outline without doubled points or points on a straight line, turned anticlockwise.
export function tidy(outline) {
    let pts = outline.filter((p, i) => { const q = outline[(i + outline.length - 1) % outline.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05; });
    if (area2(pts) < 0) pts = [...pts].reverse();
    return pts.filter((p, i) => {
        const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
        return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 0.02 * Math.hypot(b[0] - a[0], b[1] - a[1]);
    });
}

// The outline moved inward by d, corner for corner — or null when it does not
// survive that (a wing narrower than 2d folds over itself).
export function inset(poly, d) {
    const n = poly.length, out = shift(poly, d);
    const before = area2(poly), after = area2(out);
    if (!(after > before * 0.12 && after < before)) return null;
    for (let i = 0; i < n; i++) {   // every wall must still run the way it did, and still be a wall
        const j = (i + 1) % n, ex = poly[j][0] - poly[i][0], ez = poly[j][1] - poly[i][1], fx = out[j][0] - out[i][0], fz = out[j][1] - out[i][1];
        if (ex * fx + ez * fz <= 0 || Math.hypot(fx, fz) < 0.5) return null;
    }
    return out;
}

// Every wall moved by d (inward; outward when negative) and joined to its neighbours again, whatever comes of it.
function shift(poly, d) {
    const n = poly.length, out = [];
    for (let i = 0; i < n; i++) {
        const a = poly[(i + n - 1) % n], b = poly[i], c = poly[(i + 1) % n];
        const l0 = Math.hypot(b[0] - a[0], b[1] - a[1]), l1 = Math.hypot(c[0] - b[0], c[1] - b[1]);
        const e0 = [(b[0] - a[0]) / l0, (b[1] - a[1]) / l0], e1 = [(c[0] - b[0]) / l1, (c[1] - b[1]) / l1];
        const p0 = [b[0] - e0[1] * d, b[1] + e0[0] * d], p1 = [b[0] - e1[1] * d, b[1] + e1[0] * d];
        const cross = e0[0] * e1[1] - e0[1] * e1[0];
        if (Math.abs(cross) < 1e-3) { out.push(p0); continue; }
        const t = ((p1[0] - p0[0]) * e1[1] - (p1[1] - p0[1]) * e1[0]) / cross;
        out.push(Math.abs(t) > 4 * Math.abs(d) + 1e-9 && d < 0 ? p0 : [p0[0] + e0[0] * t, p0[1] + e0[1] * t]);   // no spike at a sharp corner
    }
    return out;
}

// One wall moved inward by d, its two corners sliding along the walls beside
// it — the plan of a top that leans back from the street. Null when the
// neighbours are too short or run the wrong way for that.
export function pushEdge(poly, i, d) {
    const n = poly.length, j = (i + 1) % n, a = poly[i], b = poly[j];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), inward = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    const slide = (from, toward) => {
        const l = Math.hypot(toward[0] - from[0], toward[1] - from[1]);
        if (l < 1e-6) return null;
        const ux = (toward[0] - from[0]) / l, uz = (toward[1] - from[1]) / l, gain = ux * inward[0] + uz * inward[1];
        if (gain < 0.5 || d / gain > l * 0.6) return null;
        return [from[0] + (ux * d) / gain, from[1] + (uz * d) / gain];
    };
    const a2 = slide(a, poly[(i + n - 1) % n]), b2 = slide(b, poly[(j + 1) % n]);
    if (!a2 || !b2) return null;
    const out = [...poly];
    out[i] = a2; out[j] = b2;
    return out;
}

// Something smaller standing in the middle of the outline: the outline drawn in
// by about d where it can be, and otherwise a box along its long side that fits inside it.
function coreOf(poly, d) {
    for (const k of [1, 0.6, 0.35]) { const inner = inset(poly, d * k); if (inner) return inner; }
    return boxIn(poly, 0.7);
}

// A box along the outline's long side, about k of its length and width, that fits inside it — smaller if it must be.
function boxIn(poly, k) {
    const box = boxOf(poly), side = [-box.axis[1], box.axis[0]];
    for (const scale of [k, k * 0.8, k * 0.6, k * 0.4]) {
        const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [box.centre[0] + (box.axis[0] * a * box.long + side[0] * b * box.short) * scale / 2,
            box.centre[1] + (box.axis[1] * a * box.long + side[1] * b * box.short) * scale / 2]);
        if (corners.every(p => within(p, poly))) return tidy(corners);
    }
    return null;
}

function within(p, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const a = poly[i], b = poly[j];
        if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
}

// The tightest box round the outline that lies along one of its walls.
function boxOf(poly) {
    let best = null;
    for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (len < 0.5) continue;
        const ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
        let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
        for (const p of poly) {
            const u = p[0] * ux + p[1] * uz, v = -p[0] * uz + p[1] * ux;
            u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
        }
        const du = u1 - u0, dv = v1 - v0;
        if (best && du * dv >= best.long * best.short) continue;
        const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, centre = [cu * ux - cv * uz, cu * uz + cv * ux];
        best = du >= dv ? { axis: [ux, uz], long: du, short: dv, centre } : { axis: [-uz, ux], long: dv, short: du, centre };
    }
    best ??= { axis: [1, 0], long: 1, short: 1, centre: poly[0] };
    best.rect = poly.length === 4 && area2(poly) / 2 > best.long * best.short * 0.92;
    return best;
}

// ---------- the plans of tall buildings ----------

// A corner of an outline: the walls into it and out of it (unit vectors, and how long they are) and how far it turns.
function cornerOf(poly, i) {
    const n = poly.length, a = poly[(i + n - 1) % n], b = poly[i], c = poly[(i + 1) % n];
    const l0 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, l1 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1e-6;
    const e0 = [(b[0] - a[0]) / l0, (b[1] - a[1]) / l0], e1 = [(c[0] - b[0]) / l1, (c[1] - b[1]) / l1];
    return { b, e0, e1, l0, l1, turn: Math.atan2(e0[0] * e1[1] - e0[1] * e1[0], e0[0] * e1[0] + e0[1] * e1[1]) };
}
// The outline with some of its corners (which(i)) made into something else: points(corner) is what stands there instead.
const recorner = (poly, which, points) => poly.flatMap((p, i) => which(i) ? points(cornerOf(poly, i)) : [p]);
// Corners cut off, d from the corner along each wall.
const chamfered = (poly, which, d) => recorner(poly, which, ({ b, e0, e1 }) => [[b[0] - e0[0] * d, b[1] - e0[1] * d], [b[0] + e1[0] * d, b[1] + e1[1] * d]]);
// Corners rounded to a radius, in chords long enough to take a window.
const rounded = (poly, which, radius) => recorner(poly, which, ({ b, e0, e1, turn }) => {
    if (turn < 0.3) return [b];
    const reach = radius * Math.tan(turn / 2), n = Math.max(2, Math.round((radius * turn) / 2.9));
    const cx = b[0] - e0[0] * reach - e0[1] * radius, cz = b[1] - e0[1] * reach + e0[0] * radius;
    return Array.from({ length: n + 1 }, (_, k) => {
        const a = (turn * k) / n, dx = e0[0] * Math.cos(a) - e0[1] * Math.sin(a), dz = e0[1] * Math.cos(a) + e0[0] * Math.sin(a);
        return [cx + dz * radius, cz - dx * radius];
    });
});
// Corners notched out: a rectangle taken from each, so much (a share) of the walls either side of it.
const notched = (poly, which, share) => recorner(poly, which, ({ b, e0, e1, l0, l1 }) => {
    const d0 = l0 * share, d1 = l1 * share;
    return [[b[0] - e0[0] * d0, b[1] - e0[1] * d0], [b[0] - e0[0] * d0 + e1[0] * d1, b[1] - e0[1] * d0 + e1[1] * d1], [b[0] + e1[0] * d1, b[1] + e1[1] * d1]];
});
// One wall shortened, its ends drawn toward each other by those shares of it: a plan that narrows to that side.
function tapered(poly, i, fa, fb) {
    const j = (i + 1) % poly.length, a = poly[i], b = poly[j], out = [...poly];
    out[i] = [a[0] + (b[0] - a[0]) * fa, a[1] + (b[1] - a[1]) * fa];
    out[j] = [b[0] + (a[0] - b[0]) * fb, b[1] + (a[1] - b[1]) * fb];
    return out;
}
// One wall bowed: its corners draw back by sag along the walls beside it, and the wall swells out to where it stood.
function bowed(poly, i, sag) {
    const back = pushEdge(poly, i, sag);
    if (!back) return null;
    const a = back[i], b = back[(i + 1) % poly.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), out = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len];
    const n = Math.max(4, Math.round(len / 3)), arc = [];
    for (let k = 1; k < n; k++) { const u = k / n, s = sag * 4 * u * (1 - u); arc.push([a[0] + (b[0] - a[0]) * u + out[0] * s, a[1] + (b[1] - a[1]) * u + out[1] * s]); }
    return [...back.slice(0, i + 1), ...arc, ...back.slice(i + 1)];
}
// The part of an outline on one side of a line: where (p − o) · n is not negative. Null when nothing much is.
function halfOf(poly, o, n) {
    const out = [], side = (p) => (p[0] - o[0]) * n[0] + (p[1] - o[1]) * n[1];
    poly.forEach((p, i) => {
        const q = poly[(i + 1) % poly.length], sp = side(p), sq = side(q);
        if (sp >= 0) out.push(p);
        if ((sp >= 0) !== (sq >= 0)) { const k = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); }
    });
    const made = tidy(out);
    return made.length >= 3 ? made : null;
}
// The longest wall of an outline that looks the way `out` does, or -1.
const facing = (poly, out) => wallsOf(poly).reduce((best, w, i, all) => w.out[0] * out[0] + w.out[1] * out[1] > 0.9 && (best < 0 || w.len > all[best].len) ? i : best, -1);

// The plan of a tall building on its lot (see the top of the file): { outline, smooth } — smooth when it is
// made of many short walls — or null when the lot is left as it is. Only a plain four-sided lot is reshaped.
export function planOf(r, poly, kind) {
    if (poly.length !== 4 || poly.some((_, i) => { const turn = cornerOf(poly, i).turn; return turn < 1 || turn > 2.2; })) return null;
    const box = boxOf(poly), sides = poly.map((p, i) => Math.hypot(poly[(i + 1) % 4][0] - p[0], poly[(i + 1) % 4][1] - p[1]));
    const least = Math.min(...sides), longest = sides.indexOf(Math.max(...sides)), tower = kind === 'tower';
    const name = weighted(r, [['lot', tower ? 2.5 : 6], ['chamfer', least >= 13 ? (tower ? 2 : 1.5) : 0], ['round', least >= 13 ? (tower ? 2.4 : 1) : 0], ['notch', least >= 17 ? (tower ? 2 : 1.2) : 0],
        ['cross', tower && least >= 22 ? 0.8 : 0], ['taper', box.long >= 18 ? (tower ? 1 : 0.8) : 0], ['bow', box.long >= 18 && least >= 13 ? (tower ? 1.6 : 0.8) : 0]]);
    const some = (count) => { const first = Math.floor(r() * 4); return (i) => (i - first + 4) % 4 < count; };   // so many corners in a row, starting anywhere
    let made = null;
    if (name === 'chamfer') made = chamfered(poly, some(pick(r, [4, 4, 4, 2, 1])), Math.min(range(r, 2.2, 6), least * 0.3));
    else if (name === 'round') {   // as far round as the walls allow gives a drum, or a slab with round ends
        const fit = Math.min(...poly.map((_, i) => { const c = cornerOf(poly, i); return Math.min(c.l0, c.l1) / 2 / Math.tan(c.turn / 2); }));
        made = rounded(poly, some(pick(r, [4, 4, 4, 2, 2, 1])), fit * 0.98 * (r() < 0.45 ? 1 : range(r, 0.35, 0.8)));
    } else if (name === 'notch') {
        const form = weighted(r, [['L', 5], ['T', 2.5], ['Z', 2.5]]), first = Math.floor(r() * 4);
        made = notched(poly, (i) => i === first || (form === 'T' && i === (first + 1) % 4) || (form === 'Z' && i === (first + 2) % 4), range(r, 0.22, 0.36));
    } else if (name === 'cross') made = notched(poly, () => true, range(r, 0.2, 0.3));
    else if (name === 'taper') made = tapered(poly, pick(r, [longest, (longest + 2) % 4, (longest + 1) % 4]), range(r, 0.08, 0.3), range(r, 0, 0.3));
    else if (name === 'bow') {   // one long side, or both: the far one first, so that the near one is still where it was
        const both = r() < 0.35, one = pick(r, [longest, (longest + 2) % 4]), share = range(r, 0.07, 0.14);
        const sag = (i) => Math.min(Math.max(sides[i] * share, 1.8), least * 0.22);
        const hi = Math.max(one, (one + 2) % 4), lo = Math.min(one, (one + 2) % 4);
        if (both) { const far = bowed(poly, hi, sag(hi)); made = far && bowed(far, lo, sag(lo)); } else made = bowed(poly, one, sag(one));
    }
    made = made && tidy(made);
    // No wall so short that it is only a seam between two others (where two rounded corners all but meet): its ends become one point.
    for (let i = 0; made && i < made.length && made.length > 4; i++) {
        const j = (i + 1) % made.length;
        if (Math.hypot(made[j][0] - made[i][0], made[j][1] - made[i][1]) < 1.6) { made[i] = [(made[i][0] + made[j][0]) / 2, (made[i][1] + made[j][1]) / 2]; made.splice(j, 1); i--; }
    }
    return made && made.length >= 4 && area2(made) > area2(poly) * 0.5 ? { outline: made, smooth: name === 'round' || name === 'bow' } : null;
}

// ---------- what it stands beside ----------

const cellKey = (cx, cz) => cx * 73856093 ^ cz * 19349663;

// A lookup of where the streets are: (x, z, radius) → is there a road at ground level within the radius.
export function streetIndex(net) {
    const CELL = 12, cells = new Map();
    for (const seg of net.segments.values()) {
        if (PROFILES[seg.profile].kind !== 'road') continue;
        const curve = net.curve(seg);
        // A viaduct or a tunnel is not the street out front. On a terrain a street is on the ground wherever its owner says
        // it is (net.onGround: see lots.js), point by point: it climbs, and is no viaduct for being high.
        if (!net.onGround && (Math.abs(curve[0][1]) > 3 || Math.abs(curve[3][1]) > 3)) continue;
        for (const p of bz.sample(curve, Math.max(1, Math.ceil(bz.length(curve, 4) / 5)))) {
            if (net.onGround && !net.onGround(p)) continue;
            const k = cellKey(Math.floor(p[0] / CELL), Math.floor(p[2] / CELL));
            if (!cells.has(k)) cells.set(k, []);
            cells.get(k).push(p[0], p[2]);
        }
    }
    return (x, z, radius) => {
        for (let cx = Math.floor((x - radius) / CELL); cx <= Math.floor((x + radius) / CELL); cx++) {
            for (let cz = Math.floor((z - radius) / CELL); cz <= Math.floor((z + radius) / CELL); cz++) {
                const pts = cells.get(cellKey(cx, cz));
                for (let i = 0; pts && i < pts.length; i += 2) if (Math.hypot(pts[i] - x, pts[i + 1] - z) <= radius) return true;
            }
        }
        return false;
    };
}

// Whether a point in plan is in another building than the one numbered id, or within a hand of its walls: what
// the eaves of a roof keep out of (eavesOf). (id, x, z) → true or false.
function takenBy(net) {
    const CELL = 20, cells = new Map(), all = [...net.buildings.values()].filter(b => b.outline?.length >= 3);
    for (const b of all) {
        const xs = b.outline.map(p => p[0]), zs = b.outline.map(p => p[1]);
        for (let i = Math.floor(Math.min(...xs) / CELL); i <= Math.floor(Math.max(...xs) / CELL); i++)
            for (let j = Math.floor(Math.min(...zs) / CELL); j <= Math.floor(Math.max(...zs) / CELL); j++) { const k = cellKey(i, j); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(b); }
    }
    const near = (poly, x, z, d) => poly.some((a, i) => {
        const b = poly[(i + 1) % poly.length], ex = b[0] - a[0], ez = b[1] - a[1], l = ex * ex + ez * ez, t = l ? Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / l)) : 0;
        return Math.hypot(a[0] + ex * t - x, a[1] + ez * t - z) < d;
    });
    const inside = (poly, x, z) => { let k = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) k = !k; } return k; };
    return (id, x, z) => (cells.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []).some(b => b.id !== id && (inside(b.outline, x, z) || near(b.outline, x, z, 0.2)));
}
// How far the eaves of a roof over the corners a → b → c → d (a → b and c → d the long walls, u the way from d–a to
// b–c) reach out: over on the long sides, end at the ends — but no further than the wall where that would reach
// over a neighbour, whose roof it would cut into. → { ab, cd: over the long sides; a, b: past the ends by a and by b }.
function eavesOf(id, context, [a, b, c, d], u, over, end) {
    const taken = context?.taken, outAB = [u[1], -u[0]], outCD = [-u[1], u[0]], tight = 0.04;
    const clear = (p, q, out, o) => !taken || ![0.15, 0.5, 0.85].some(t => taken(id, p[0] + (q[0] - p[0]) * t + out[0] * o, p[1] + (q[1] - p[1]) * t + out[1] * o));
    return { ab: clear(a, b, outAB, over) ? over : tight, cd: clear(c, d, outCD, over) ? over : tight, b: clear(b, c, u, end) ? end : tight, a: clear(d, a, [-u[0], -u[1]], end) ? end : tight };
}

// What a building has around it: the streets (and edge: how far a place is from the edge of the nearest, negative on
// it — see streetEdges in roads.js), and whether its neighbourhood is a tall one
// (the buildings within about a hundred metres whose height is known average 16 m or more).
export function contextOf(net) {
    const CELL = 40, cells = new Map();
    for (const b of net.buildings.values()) {
        if (b.heightSource === 'default' || !b.outline.length) continue;
        const k = cellKey(Math.floor(b.outline[0][0] / CELL), Math.floor(b.outline[0][1] / CELL)), cell = cells.get(k) ?? [0, 0];
        cell[0] += b.height; cell[1]++;
        cells.set(k, cell);
    }
    const urban = (x, z) => {
        let sum = 0, count = 0;
        for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
            const cell = cells.get(cellKey(Math.floor(x / CELL) + dx, Math.floor(z / CELL) + dz));
            if (cell) { sum += cell[0]; count += cell[1]; }
        }
        return count >= 4 && sum / count >= 16;
    };
    const said = settingsOf(net);
    return { streets: streetIndex(net), edge: streetEdges(net), urban, taken: takenBy(net), settings: Object.fromEntries(BUILDING_SETTINGS.map(name => [name, said[name]])) };
}

// ---------- walls ----------

// A wall between two heights: p → q at the foot (y0), p2 → q2 at the head (y1).
// Usually they are the same and the wall is upright; under a leaning top the
// head is moved inward (lean, metres per metre of height) or cut short at an
// end (u0…u1 is the stretch that is whole all the way up).
function frame(p, q, p2 = p, q2 = q, y0 = 0, y1 = 1) {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6, dir = [(q[0] - p[0]) / len, (q[1] - p[1]) / len], out = [dir[1], -dir[0]];
    const inP = -((p2[0] - p[0]) * out[0] + (p2[1] - p[1]) * out[1]), inQ = -((q2[0] - q[0]) * out[0] + (q2[1] - q[1]) * out[1]);
    return { p, q, p2, q2, len, dir, out, y0, y1,
        lean: Math.abs(inP - inQ) < 0.05 ? inP / Math.max(1e-6, y1 - y0) : null,   // null: twisted, and left without openings
        u0: Math.max(0, (p2[0] - p[0]) * dir[0] + (p2[1] - p[1]) * dir[1]),
        u1: len - Math.max(0, -((q2[0] - q[0]) * dir[0] + (q2[1] - q[1]) * dir[1])) };
}
const wallsOf = (poly, top = poly, y0 = 0, y1 = 1) => poly.map((p, i) => frame(p, poly[(i + 1) % poly.length], top[i], top[(i + 1) % poly.length], y0, y1));
// A point of a wall: u metres along it, at height y, o metres out from its face.
const on = (w, u, y, o = 0) => {
    const k = o - (w.lean ?? 0) * (y - w.y0);
    return [w.p[0] + w.dir[0] * u + w.out[0] * k, y, w.p[1] + w.dir[1] * u + w.out[1] * k];
};
const endAt = (foot, head, w, y) => {
    const t = (y - w.y0) / Math.max(1e-6, w.y1 - w.y0);
    return [foot[0] + (head[0] - foot[0]) * t, y, foot[1] + (head[1] - foot[1]) * t];
};
// The wall itself between two heights, whatever its ends do.
const face = (mesh, w, ya, yb, color) => mesh.quad(endAt(w.p, w.p2, w, ya), endAt(w.q, w.q2, w, ya), endAt(w.q, w.q2, w, yb), endAt(w.p, w.p2, w, yb), color);
const band = (mesh, w, u0, u1, y0, y1, color, o = 0.04) => mesh.quad(on(w, u0, y0, o), on(w, u1, y0, o), on(w, u1, y1, o), on(w, u0, y1, o), color);
const panel = (mesh, w, u0, u1, y0, y1, color, o = 0.04) => { if (u1 - u0 > 0.2 && y1 - y0 > 0.2) band(mesh, w, u0, u1, y0, y1, color, o); };
const ringAt = (poly, y) => poly.map(p => [p[0], y, p[1]]);
const closed = (ring) => [...ring, ring[0]];
// A pane or a sign standing o proud of a wall: a card a whole picture fits.
const cardOn = (mesh, w, u0, u1, y0, y1, color, seed, o = 0.04, tag = TAG.glass) => {
    if (u1 - u0 > 0.2 && y1 - y0 > 0.2) mesh.as(tag, () => mesh.card(on(w, u0, y0, o), on(w, u1, y0, o), on(w, u1, y1, o), on(w, u0, y1, o), color, seed));
};
// A sign: a card of TAG.sign that says what kind of sign it is (SIGN, in mesh.js) and whose: a tenant's number, or 0
// for one that is nobody's and has a number of its own.
// advert: the advertisement it carries (ads.js), -1 for none. filler: a piece of a sign beside its picture — the
// sign's colour and no more, which takes no number from the building's cards (so that the rest keep theirs).
const signCard = (mesh, kind, tenant, a, b, c, d, color, seed, advert = -1, filler = false) => {
    const use = mesh.use, mat = mesh.mat, whose = mesh.tenant, cards = mesh.cards;
    mesh.use = kind; mesh.mat = TAG.sign; mesh.tenant = tenant; mesh.advert = advert;
    mesh.card(a, b, c, d, color, seed);
    mesh.use = use; mesh.mat = mat; mesh.tenant = whose; mesh.advert = -1;
    if (filler) mesh.cards = cards;
};
// Whose a sign is, to choose its advertisement by: its tenant's number, or for one that is nobody's a number of its own.
const whoseSign = (mesh, tenant) => tenant || (((mesh.seed ^ Math.imul(mesh.cards + 1, 0x9E3779B1)) >>> 11) % 2097151) + 1;
// The advertisement on a sign of a kind with so much room (see ads.js) — none where what is left of the sign would be
// too small to carry one.
const adOf = (mesh, kind, tenant, wide, high) => {
    const ad = adFor(kind, whoseSign(mesh, tenant), wide, high);
    return ad && ad.wide > 0.2 && ad.high > 0.2 ? ad : null;
};
// A sign flat on a wall, in the room from u0 to u1 and y0 to y1: shaped to the advertisement it carries (see ads.js) —
// as wide as the picture where the room is wider, as high where it is higher, in the middle of it; a strip along a
// front keeps its length, and is its own colour either side of the picture.
// ad: the advertisement, when it was chosen already (adOf) — and the room shaped to it. (On a wall that leans, the
// sign is higher up the slope than it rises.)
const signOn = (mesh, w, kind, tenant, u0, u1, y0, y1, color, seed, o = 0.04, ad = adOf(mesh, kind, tenant, u1 - u0, (y1 - y0) * Math.hypot(1, w.lean ?? 0))) => {
    if (!(u1 - u0 > 0.2 && y1 - y0 > 0.2)) return;
    if (!ad) return signCard(mesh, kind, tenant, on(w, u0, y0, o), on(w, u1, y0, o), on(w, u1, y1, o), on(w, u0, y1, o), color, seed);
    const rise = ad.high / Math.hypot(1, w.lean ?? 0), um = (u0 + u1) / 2, ym = (y0 + y1) / 2, a0 = um - ad.wide / 2, a1 = um + ad.wide / 2, b0 = ym - rise / 2, b1 = ym + rise / 2;
    if (ad.fill) for (const [p, q] of [[u0, a0], [a1, u1]]) if (q - p > 0.2) signCard(mesh, kind, tenant, on(w, p, y0, o), on(w, q, y0, o), on(w, q, y1, o), on(w, p, y1, o), color, seed, -1, true);
    signCard(mesh, kind, tenant, on(w, a0, b0, o), on(w, a1, b0, o), on(w, a1, b1, o), on(w, a0, b1, o), color, seed, ad.index);
};
// A board standing out from a wall at u, from o0 to o1 off its face: a sign on either side of it, the same on both, and
// its edges. It is shaped to its advertisement as a sign on the wall is: no further out than the picture is wide, and
// no higher than it is high — in the middle of its height, or, standing on the pavement, from the foot of it.
const boardOn = (mesh, w, kind, tenant, u, o0, o1, y0, y1, color, seed, thick = 0.1) => {
    const ad = adOf(mesh, kind, tenant, o1 - o0, y1 - y0), advert = ad ? ad.index : -1;
    if (ad) {
        o1 = o0 + ad.wide;
        if (kind === SIGN.stand) y1 = y0 + ad.high;
        else { const ym = (y0 + y1) / 2; y0 = ym - ad.high / 2; y1 = ym + ad.high / 2; }
    }
    const a = u - thick / 2, b = u + thick / 2;
    signCard(mesh, kind, tenant, on(w, a, y0, o0), on(w, a, y0, o1), on(w, a, y1, o1), on(w, a, y1, o0), color, seed, advert);
    signCard(mesh, kind, tenant, on(w, b, y0, o1), on(w, b, y0, o0), on(w, b, y1, o0), on(w, b, y1, o1), color, seed, advert);
    mesh.as(TAG.metal, () => {
        mesh.quad(on(w, a, y0, o1), on(w, b, y0, o1), on(w, b, y1, o1), on(w, a, y1, o1), FRAME);
        mesh.quad(on(w, a, y1, o1), on(w, b, y1, o1), on(w, b, y1, o0), on(w, a, y1, o0), FRAME);
        mesh.quad(on(w, b, y0, o1), on(w, a, y0, o1), on(w, a, y0, o0), on(w, b, y0, o0), FRAME);
    });
};
// Something long and thin by a wall, as a curve: from (u0, y0) to (u1, y1), o out from its face.
const lineOn = (mesh, w, u0, y0, u1, y1, o, width, color) => mesh.line([on(w, u0, y0, o), on(w, u1, y1, o)], width, color);
// A pier standing o proud of a wall, so wide either side of u: its face and its two cheeks.
const pier = (mesh, w, u, half, y0, y1, o, color) => {
    band(mesh, w, u - half, u + half, y0, y1, color, o);
    mesh.quad(on(w, u - half, y0), on(w, u - half, y0, o), on(w, u - half, y1, o), on(w, u - half, y1), color);
    mesh.quad(on(w, u + half, y0, o), on(w, u + half, y0), on(w, u + half, y1), on(w, u + half, y1, o), color);
};
// A colour so much darker (k < 1) or lighter.
const shade = (c, k) => (Math.min(255, Math.round(((c >> 16) & 255) * k)) << 16) | (Math.min(255, Math.round(((c >> 8) & 255) * k)) << 8) | Math.min(255, Math.round((c & 255) * k));
// The code of every card of a building in turn (see mesh.js): a number of its own, and whether its light is on
// at night — which it is with the chance given.
const paneSeeds = (seed) => {
    const chance = sequence(seed ^ 0x51ed270b);
    let n = 0;
    return (lit = 1) => (2 * (((Math.imul(++n, 2654435761) ^ seed) >>> 0) % 498) + (chance() < lit ? 1 : 0)) / 1000;
};

// One storey of a wall, from ya to yb, with its windows set back into it.
// holes: { y0, y1, depth, spans: [[u0, u1, panes]…], tone, seed, tag, jamb, sill, bars } — every span is an
// opening from y0 to y1 whose glass stands `depth` behind the face, in `panes` cards side by side. tone (a
// colour, or a function giving one) and seed() give each card its colour and its number; jamb is the colour
// of the reveal, sill that of a sill (null for none), bars how many glazing bars divide a pane.
// A span may be an opening of another kind than the rest — a door among windows, a shop of its own: then it
// says so itself (span.y0, span.y1, span.depth), and may fill its opening itself: span.inside(u0, u1, y0, y1,
// depth) is asked in place of the panes, and no sill is put under it.
function storeyWall(mesh, w, ya, yb, color, holes = null) {
    const P = (u, y, o = 0) => on(w, u, y, o), E = (foot, head, y) => endAt(foot, head, w, y), L = w.len;
    const spans = holes?.spans.filter(span => span[1] - span[0] > 0.3) ?? [];
    const y0 = holes ? Math.max(ya, holes.y0) : 0, y1 = holes ? Math.min(yb, holes.y1) : 0;
    if (!spans.length || y1 - y0 < 0.3) return mesh.quad(E(w.p, w.p2, ya), E(w.q, w.q2, ya), E(w.q, w.q2, yb), E(w.p, w.p2, yb), color, [L, ya, 0, ya, 0, yb, L, yb]);
    const footOf = (span) => Math.max(ya, span.y0 ?? y0), headOf = (span) => Math.min(yb, span.y1 ?? y1);
    if (spans.some(span => span.y0 !== undefined || span.y1 !== undefined)) {
        // Openings of different heights: the wall from foot to head between them, and under and over each.
        let edge = (y) => E(w.p, w.p2, y), from = 0;
        for (const span of [...spans, null]) {
            const to = span ? span[0] : L, next = span ? (y) => P(span[0], y) : (y) => E(w.q, w.q2, y);
            if (to - from > 0.01) mesh.quad(edge(ya), next(ya), next(yb), edge(yb), color, [L - from, ya, L - to, ya, L - to, yb, L - from, yb]);
            if (!span) break;
            const s0 = footOf(span), s1 = headOf(span), far = (y) => P(span[1], y);
            if (s0 - ya > 0.01) mesh.quad(next(ya), far(ya), far(s0), next(s0), color, [L - span[0], ya, L - span[1], ya, L - span[1], s0, L - span[0], s0], span.inside ? null : [dripOf(s0 - ya), dripOf(s0 - ya), dripOf(0), dripOf(0)]);
            if (yb - s1 > 0.01) mesh.quad(next(s1), far(s1), far(yb), next(yb), color, [L - span[0], s1, L - span[1], s1, L - span[1], yb, L - span[0], yb]);
            edge = far; from = span[1];
        }
    } else {
    // under the openings, piece by piece: under a window the rain runs down from its sill (dripOf); and over them, from end to end
    if (y0 - ya > 0.01) {
        const foot = dripOf(y0 - ya), sill = dripOf(0);
        let edge = (y) => E(w.p, w.p2, y), from = 0;
        for (const span of [...spans, null]) {
            const to = span ? span[0] : L, next = span ? (y) => P(span[0], y) : (y) => E(w.q, w.q2, y);
            if (to - from > 0.01) mesh.quad(edge(ya), next(ya), next(y0), edge(y0), color, [L - from, ya, L - to, ya, L - to, y0, L - from, y0]);
            if (!span) break;
            const far = (y) => P(span[1], y);
            mesh.quad(next(ya), far(ya), far(y0), next(y0), color, [L - span[0], ya, L - span[1], ya, L - span[1], y0, L - span[0], y0], span.inside ? null : [foot, foot, sill, sill]);
            edge = far; from = span[1];
        }
    }
    if (yb - y1 > 0.01) mesh.quad(E(w.p, w.p2, y1), E(w.q, w.q2, y1), E(w.q, w.q2, yb), E(w.p, w.p2, yb), color, [L, y1, 0, y1, 0, yb, L, yb]);
    // the piers between them, and beyond the first and the last
    let left = [E(w.p, w.p2, y0), E(w.p, w.p2, y1)], from = 0;
    for (const span of [...spans, null]) {
        const right = span ? [P(span[0], y0), P(span[0], y1)] : [E(w.q, w.q2, y0), E(w.q, w.q2, y1)], to = span ? span[0] : L;
        if (to - from > 0.01) mesh.quad(left[0], right[0], right[1], left[1], color, [L - from, y0, L - to, y0, L - to, y1, L - from, y1]);
        if (span) { left = [P(span[1], y0), P(span[1], y1)]; from = span[1]; }
    }
    }
    const { tone, seed, tag = TAG.glass, jamb = color, sill = null, bars = 0 } = holes;
    for (const span of spans) {
        const [u0, u1, panes = 1] = span, depth = span.depth ?? holes.depth, y0 = footOf(span), y1 = headOf(span);
        // Far off a window is folded flat (mesh.js, folds): its reveal to nothing, its glass out to the face, its sill
        // into the wall under it. (Not a door or a shop of its own: what it puts in its opening is not known here.)
        const flat = !span.inside;
        mesh.reveal([P(u0, y0), P(u1, y0), P(u1, y1), P(u0, y1)], [P(u0, y0, -depth), P(u1, y0, -depth), P(u1, y1, -depth), P(u0, y1, -depth)], jamb, flat);
        if (span.inside) { span.inside(u0, u1, y0, y1, depth); continue; }
        const each = (u1 - u0) / panes, face = P(u0, y0), back = P(u0, y0, -depth), out = [face[0] - back[0], 0, face[2] - back[2]];
        for (let k = 0; k < panes; k++) {
            const a = u0 + k * each, b = a + each;
            mesh.folded(() => out, () => mesh.as(tag, () => mesh.card(P(a, y0, -depth), P(b, y0, -depth), P(b, y1, -depth), P(a, y1, -depth), typeof tone === 'function' ? tone() : tone, seed())));
            if (k) mesh.line([P(a, y0, 0.02 - depth), P(a, y1, 0.02 - depth)], 0.07, FRAME);   // the mullion between two panes
            for (let i = 1; i <= bars; i++) { const u = a + (each * i) / (bars + 1); mesh.line([P(u, y0, 0.02 - depth), P(u, y1, 0.02 - depth)], 0.04, FRAME); }
        }
        if (sill !== null) {
            const to = new Map(), S = (u, y, o) => { const p = P(u, y, o), q = P(u, y0); to.set(p, [q[0] - p[0], q[1] - p[1], q[2] - p[2]]); return p; };   // each corner to the foot of the opening
            mesh.folded(p => to.get(p) ?? null, () => {
                mesh.quad(S(u0 - 0.06, y0, 0.1), S(u1 + 0.06, y0, 0.1), S(u1 + 0.06, y0, 0), S(u0 - 0.06, y0, 0), sill);
                mesh.quad(S(u0 - 0.06, y0 - 0.07, 0.1), S(u1 + 0.06, y0 - 0.07, 0.1), S(u1 + 0.06, y0, 0.1), S(u0 - 0.06, y0, 0.1), sill);
            });
        }
    }
}
// Whether a wall looks onto a street: there is one about `far` metres out from the middle of it.
const looksOnStreet = (w, streets, far = 7) => !streets || streets(w.p[0] + w.dir[0] * w.len / 2 + w.out[0] * far, w.p[1] + w.dir[1] * w.len / 2 + w.out[1] * far, far * 0.4 + 6.2);

// ---------- kinds ----------

// What the building is, before any of it is built: the tidy outline, its seed and its kind.
export function describe(building, context = null) {
    const outline = tidy(building.outline);
    if (outline.length < 3) return null;
    const seed = building.style?.seed ?? hashSeed(building.osmId ?? (building.lot ? `lot ${building.lot}` : `b${building.id}`));   // a grown building is its lot's, whatever its number
    const area = area2(outline) / 2, height = Math.max(2.5, building.height), box = boxOf(outline);
    const small = height <= 10.5 && area < 170 && !context?.urban?.(box.centre[0], box.centre[1]);
    const kind = building.style?.kind ?? (small ? 'house' : area > 2500 && height < 25 ? 'hall' : height > 60 ? 'tower' : height > 20 ? 'midrise' : 'lowrise');
    // Whether it is still being built: as it says, or — of the blocks large enough to need a crane — as many as the city's setting has.
    // Never by chance one of the landmarks of a city: what has a name of its own, or stands higher than SITE_TALLEST.
    const share = (context?.settings?.sites ?? 0) * SITE_SHARE, landmark = !!building.name || height > SITE_TALLEST;
    const site = building.style?.site ?? (share > 0 && !landmark && kind !== 'house' && kind !== 'hall' && area >= 150 && height >= 12 && sequence(seed ^ 0x5bd1e995)() < share);
    return { id: building.id ?? null, outline, seed, area, height, box, kind, site: site && kind !== 'house', roof: ROOF_TYPES.includes(building.style?.roof) ? building.style.roof : null, type: building.type ?? null };
}

// Which wall of a small building is its front: the one nearest the edge of a street (of two about as near, the
// longer); where that is not known, the longest of those on a street — or, with none, the longest.
function frontOf(walls, context) {
    if (context?.front) {   // (its owner said which way: the wall that looks most that way, of those a door fits in — Kuukan City build.js door)
        const f = context.front, ok = walls.map((w, i) => i).filter(i => walls[i].len >= 2.4);
        if (ok.length) return ok.reduce((best, i) => (walls[i].out[0] * f[0] + walls[i].out[1] * f[1] > walls[best].out[0] * f[0] + walls[best].out[1] * f[1] ? i : best), ok[0]);
    }
    const edge = context?.edge, near = edge ? walls.map(w => { if (w.len < 2.4) return Infinity; const p = on(w, w.len / 2, 0, 0.5); return edge(p[0], p[2]); }) : [];
    let front = near.findIndex(Number.isFinite);
    if (front >= 0) near.forEach((d, i) => { if (d < near[front] - 0.3 || (Math.abs(d - near[front]) <= 0.3 && walls[i].len > walls[front].len)) front = i; });
    else {
        const facing = walls.map(w => w.len >= 2.4 && looksOnStreet(w, context?.streets));
        front = walls.reduce((best, w, i) => facing[i] && (best < 0 || w.len > walls[best].len) ? i : best, -1);
        if (front < 0) front = walls.reduce((best, w, i) => w.len > walls[best].len ? i : best, 0);
    }
    return front;
}

// An old shophouse of two storeys, or three — on a narrow lot among the blocks of a town, its shop at the street.
// Some of the small blocks are one (shophouseOf); asked of a sequence of its own (SHOPHOUSE). It is one of two:
//   - machiya: of wood, dark boards, the shop's front open under a small tiled roof of its own along the street, a
//     curtain (noren) over the way in, or a lattice of slats, or a shutter down; upstairs low, behind slats or a
//     lattice; a tiled gable over it all.
//   - kanban: a wooden shophouse with a flat front put on it, of copper gone green or of mortar, standing up past the
//     roof behind it, a cornice at its head; ordinary windows upstairs.
// Its sides are by its neighbours, rendered or of corrugated sheet, and blind; its back has a window or two.
const SHOPHOUSE = 0x5b0b4a5e;
const SHOP_WOOD = [0x4a3a2e, 0x3d3129, 0x5a4636, 0x6b5444, 0x2f2a26], SHOP_PLASTER = [0xece6d8, 0xe2dccd, 0xd6cfbf, 0xc9c2b0];
const SHOP_FRONTS = [0x5f8f7f, 0x6f9a86, 0x4f7d6e, 0x8a6a4a, 0xb8b2a6, 0xa9a39a, 0xc9c2b0, 0xd9d2c2];   // copper gone green or brown, or mortar
const NOREN = [0x1f3a5f, 0x23324a, 0xf2efe6, 0x8a2a2a, 0x2a2a2a, 0x6a1f2a];
const shophouseOf = (spec, context) => spec.kind === 'lowrise' && !spec.site && !spec.roof && spec.box.rect && spec.height <= 9.5 && spec.area >= 35 && spec.area <= 230
    && sequence(spec.seed ^ SHOPHOUSE)() < (oldOf(context) > 0 ? 0.32 + 0.6 * oldOf(context) : 0.32 * (1 + oldOf(context)));   // (the older the city is said to be, the more of them: none in a new one, nearly all in an old)
function shophouse(mesh, { id, outline, seed, height, box }, context) {
    const s = sequence(seed ^ SHOPHOUSE);
    s();   // (the one that said it is one)
    const walls = wallsOf(outline), front = frontOf(walls, context), fw = walls[front], style = s() < 0.62 ? 'machiya' : 'kanban';
    const wood = pick(s, SHOP_WOOD), plaster = pick(s, SHOP_PLASTER), face = style === 'kanban' ? pick(s, SHOP_FRONTS) : wood, side = s() < 0.4 ? pick(s, CLAD.corrugated.colors) : plaster;
    const sideFinish = side === plaster ? FINISH.plaster : FINISH.corrugated, upstairsPlaster = style === 'machiya' && s() < 0.45;
    const rise = style === 'machiya' ? Math.min((box.short / 2) * Math.tan(range(s, 0.42, 0.55)), height * 0.3) : Math.min(range(s, 0.9, 1.6), height * 0.2);
    const eave = height - rise, floors = eave >= 7.6 ? 3 : 2, ground = Math.min(3.4, eave * (floors === 3 ? 0.4 : 0.55)), upper = (eave - ground) / (floors - 1);
    const yOf = (f) => f <= 0 ? 0 : ground + (f - 1) * upper;
    const glass = pick(s, GLASS), lit = paneSeeds(seed), shop = weighted(s, [['open', 4], ['lattice', 2], ['shutter', 1.5]]), noren = shop === 'open' && s() < 0.65 ? pick(s, NOREN) : null;
    const tiles = pick(s, HOUSE_ROOFS), top = style === 'kanban' ? height : eave;   // a kanban front stands up to the roof's ridge
    mesh.mat = TAG.wall;
    walls.forEach((w, i) => {
        const isFront = i === front, back = !isFront && Math.abs(w.out[0] * fw.out[0] + w.out[1] * fw.out[1]) > 0.9;
        for (let f = 0; f < floors; f++) {
            const y = yOf(f), h = yOf(f + 1) - y || upper;
            mesh.storey = f;
            let holes = null, color = isFront ? face : side;
            mesh.finish = isFront ? (style === 'kanban' ? (face < 0x900000 ? FINISH.panel : FINISH.plaster) : FINISH.boards) : sideFinish;
            if (isFront && f > 0 && upstairsPlaster) { color = plaster; mesh.finish = FINISH.plaster; }
            if (isFront && f === 0 && w.len >= 2.6) {   // the shop: its whole front
                mesh.use = USE.shop;
                holes = { depth: 0.25, tone: glass, seed: () => lit(0.85), jamb: wood, y0: 0.05, y1: ground - 0.55, tag: TAG.shop, spans: [Object.assign([0.35, w.len - 0.35, 1], { inside: (a, b, ya, yb, depth) => {
                    if (shop === 'shutter') {
                        const grey = pick(s, SHUTTERS);
                        mesh.as(TAG.shutter, () => mesh.quad(on(w, a, ya, -depth), on(w, b, ya, -depth), on(w, b, yb, -depth), on(w, a, yb, -depth), grey));
                        return;
                    }
                    const n = Math.max(2, Math.round((b - a) / 0.9)), each = (b - a) / n;   // sliding doors of glass in wooden frames
                    for (let k = 0; k < n; k++) cardOn(mesh, w, a + k * each, a + (k + 1) * each, ya, yb, glass, lit(0.85), -depth, TAG.shop);
                    for (let k = 0; k <= n; k++) mesh.line([on(w, a + k * each, ya, 0.02 - depth), on(w, a + k * each, yb, 0.02 - depth)], 0.06, wood);
                    mesh.line([on(w, a, ya + 0.9, 0.02 - depth), on(w, b, ya + 0.9, 0.02 - depth)], 0.04, wood);
                    if (shop === 'lattice') for (let u = a + 0.05; u < b; u += 0.07) mesh.line([on(w, u, ya, 0.03), on(w, u, yb, 0.03)], 0.025, wood);   // the slats before the glass
                } })] };
            } else if (isFront && f > 0) {   // upstairs: a long low window behind slats, or ordinary windows
                mesh.use = USE.flat;
                if (style === 'machiya') {
                    const a = 0.45, b = w.len - 0.45, y0 = y + 0.55, y1 = y + Math.min(h - 0.35, 1.45);
                    holes = { depth: 0.12, tone: glass, seed: () => lit(0.4), jamb: wood, y0, y1, spans: [[a, b, Math.max(1, Math.round((b - a) / 0.9))]] };
                    for (let u = a + 0.08; u < b; u += 0.11) mesh.line([on(w, u, y0, 0.03), on(w, u, y1, 0.03)], 0.04, upstairsPlaster ? plaster : wood);
                } else {
                    const n = Math.max(1, Math.round((w.len - 1) / 2)), each = (w.len - 1) / n;
                    holes = { depth: 0.15, tone: glass, seed: () => lit(0.4), jamb: 0xf0ede6, sill: SLAB, bars: 1, y0: y + 0.8, y1: y + Math.min(h - 0.4, 2), spans: Array.from({ length: n }, (_, k) => [0.5 + k * each + 0.25, 0.5 + (k + 1) * each - 0.25, 1]) };
                }
            } else if (back && f > 0 && w.len >= 3) {   // a window or two at the back
                mesh.use = USE.flat;
                holes = { depth: 0.12, tone: glass, seed: () => lit(0.4), jamb: side, y0: y + 0.9, y1: y + Math.min(h - 0.4, 2), spans: [[w.len / 2 - 0.6, w.len / 2 + 0.6, 1]] };
            }
            storeyWall(mesh, w, y, f === floors - 1 ? (isFront ? top : eave) : yOf(f + 1), color, holes);
        }
        mesh.finish = 0;
    });
    // Along the front: the small tiled roof over the shop (machiya), or the cornice at the head of the front (kanban); the curtain; a lantern.
    if (style === 'machiya') mesh.as(TAG.roof, () => {
        mesh.finish = FINISH.kawara;
        const y = ground + 0.05, a = -0.05, b = fw.len + 0.05;
        mesh.quad(on(fw, a, y - 0.35, 0.85), on(fw, b, y - 0.35, 0.85), on(fw, b, y + 0.25), on(fw, a, y + 0.25), tiles);
        mesh.quad(on(fw, a, y + 0.25), on(fw, b, y + 0.25), on(fw, b, y - 0.35, 0.85), on(fw, a, y - 0.35, 0.85), shade(wood, 0.8));
        mesh.finish = 0;
    });
    else mesh.as(TAG.concrete, () => {
        band(mesh, fw, -0.05, fw.len + 0.05, height - 0.35, height, shade(face, 1.08), 0.18);
        mesh.quad(on(fw, -0.05, height, 0.18), on(fw, fw.len + 0.05, height, 0.18), on(fw, fw.len + 0.05, height, -0.2), on(fw, -0.05, height, -0.2), shade(face, 1.08));
        band(mesh, fw, 0.2, fw.len - 0.2, ground + 0.1, ground + 0.5, shade(face, 0.9), 0.08);   // where the shop's name was painted
    });
    if (noren) mesh.as(TAG.fabric, () => {   // a curtain over the way in, cut in strips
        const mid = fw.len * range(s, 0.35, 0.65), width = Math.min(1.5, fw.len - 1), top = ground - 0.6, n = 3, each = width / n;
        for (let k = 0; k < n; k++) mesh.quad(on(fw, mid - width / 2 + k * each + 0.02, top - 0.7, 0.12), on(fw, mid - width / 2 + (k + 1) * each - 0.02, top - 0.7, 0.12), on(fw, mid - width / 2 + (k + 1) * each - 0.02, top, 0.12), on(fw, mid - width / 2 + k * each + 0.02, top, 0.12), noren);
        mesh.line([on(fw, mid - width / 2 - 0.1, top, 0.12), on(fw, mid + width / 2 + 0.1, top, 0.12)], 0.03, wood);
    });
    if (s() < 0.55) {   // a lantern by the door, lit — a red one where they drink
        const u = s() < 0.5 ? 0.6 : fw.len - 0.6, red = s() < 0.4;
        mesh.light(on(fw, u, Math.min(2.2, ground - 0.4), 0.3), [fw.out[0], 0, fw.out[1]], [0, 1, 0], 0.3, 0.45, red ? 0xff5a3a : GLOW.door, LIGHT.lamp);
    }

    // The roof: a tiled gable along the lot (machiya), or a roof that slopes back from behind the front (kanban).
    mesh.mat = TAG.roof;
    const k = Math.abs((outline[1][0] - outline[0][0]) * box.axis[0] + (outline[1][1] - outline[0][1]) * box.axis[1]) > box.long * 0.7 ? 0 : 1;
    const [a, b, c, d] = [0, 1, 2, 3].map(i => outline[(k + i) % 4]);   // a → b and c → d are the long walls
    const m1 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], m2 = [(d[0] + a[0]) / 2, (d[1] + a[1]) / 2];
    const len = Math.hypot(m1[0] - m2[0], m1[1] - m2[1]) || 1, u = [(m1[0] - m2[0]) / len, (m1[1] - m2[1]) / len], outAB = [u[1], -u[0]], outCD = [-u[1], u[0]];
    if (style === 'machiya') {
        const e = eavesOf(id, context, [a, b, c, d], u, 0.5, 0.35), dropOf = (o) => (o * rise) / (box.short / 2);
        const eaveAt = (p, along, out) => { const o = out === outAB ? e.ab : e.cd, end = along < 0 ? e.a : e.b; return [p[0] + u[0] * along * end + out[0] * o, eave - dropOf(o), p[1] + u[1] * along * end + out[1] * o]; };
        const ridge1 = [m1[0] + u[0] * e.b, height, m1[1] + u[1] * e.b], ridge2 = [m2[0] - u[0] * e.a, height, m2[1] - u[1] * e.a];
        mesh.finish = FINISH.kawara;
        for (const slope of [[eaveAt(a, -1, outAB), eaveAt(b, 1, outAB), ridge1, ridge2], [eaveAt(c, 1, outCD), eaveAt(d, -1, outCD), ridge2, ridge1]]) mesh.quad(...slope, tiles);
        mesh.line([ridge1, ridge2], 0.22, shade(tiles, 0.8));   // the ridge, capped
        mesh.finish = 0;
        mesh.as(TAG.wall, () => {
            mesh.finish = sideFinish;
            mesh.tri([b[0], eave, b[1]], [c[0], eave, c[1]], [m1[0], height, m1[1]], side);
            mesh.tri([d[0], eave, d[1]], [a[0], eave, a[1]], [m2[0], height, m2[1]], side);
            mesh.finish = 0;
        });
    } else {   // behind the front, down to the back
        const back = walls[(front + 2) % 4], hi = height - 0.3, lo = eave;
        const at = (p, y) => [p[0], y, p[1]], P = (w, uu) => [w.p[0] + w.dir[0] * uu, w.p[1] + w.dir[1] * uu];
        mesh.finish = FINISH.sheet;
        mesh.quad(at(P(back, 0), lo), at(P(back, back.len), lo), at(P(fw, 0), hi), at(P(fw, fw.len), hi), pick(s, LEAN_ROOFS));
        mesh.finish = 0;
        mesh.as(TAG.wall, () => {   // the sides up to it
            mesh.finish = sideFinish;
            for (const w of walls) if (w !== fw && w !== back) {
                const p0 = P(w, 0), p1 = P(w, w.len), d0 = (p0[0] - fw.p[0]) * fw.out[0] + (p0[1] - fw.p[1]) * fw.out[1], d1 = (p1[0] - fw.p[0]) * fw.out[0] + (p1[1] - fw.p[1]) * fw.out[1];
                const depth = Math.abs(back.p[0] * fw.out[0] + back.p[1] * fw.out[1] - (fw.p[0] * fw.out[0] + fw.p[1] * fw.out[1])) || 1, yAt = (dd) => lo + (hi - lo) * (1 + dd / depth);
                mesh.quad(at(p0, eave), at(p1, eave), at(p1, Math.min(hi, yAt(d1))), at(p0, Math.min(hi, yAt(d0))), side);
            }
            mesh.finish = 0;
        });
    }
}

// Buildings that are not blocks at all, known by what they are said to be (building.type, as OpenStreetMap's
// building=* has it) or by their name (specialOf):
//   shrine   a hall on a stone base under a deep roof of copper gone green or of bark, a rope over its doors, and
//            before it on the street side a torii gate, a stone path and a stone lantern either side of it;
//   temple   the same, its roof of dark tiles and no gate;
//   parking  a tower to park in, on a small lot: a tall box of ribbed metal, slots up it for the air, the door to
//            its lift at the street and the sign of a car park over it, lit;
//   canopy   a roof on columns and nothing else (building=roof) — and where its name says it sells fuel, its
//            pumps under it, lit, and the sign of its prices on a pole by the street.
// Each asked of a sequence of its own (SPECIAL), and none of them a building that is being built.
const SPECIAL = 0x51ec1a1;
const FUEL = /ENEOS|出光|apollo|shell|コスモ|cosmo|ガソリン|esso|mobil|キグナス|kygnus|fuel|petrol|JA-?SS/i;
function specialOf(building, spec) {
    if (spec.site) return null;
    const name = building.name ?? '', type = spec.type ?? '';
    if (type === 'temple' || /寺|temple/i.test(name)) return spec.area <= 1500 ? 'temple' : null;
    if (type === 'shrine' || /神社|神宮|稲荷|八幡宮|shrine/i.test(name)) return spec.area <= 900 && spec.height <= 18 ? 'shrine' : null;
    if (type === 'parking' && spec.area < 300 && spec.height >= 9) return 'parking';
    if (type === 'roof' || type === 'carport' || (FUEL.test(name) && spec.height <= 9)) return 'canopy';
    return null;
}
function special(mesh, what, spec, building, context) {
    const { outline, seed, height, box } = spec, s = sequence(seed ^ SPECIAL), walls = wallsOf(outline), front = frontOf(walls, context), fw = walls[front];
    const edge = context?.edge, clearOf = (o) => { if (!edge) return 3; const p = on(fw, fw.len / 2, 0, o); return edge(p[0], p[2]); };
    const lit = paneSeeds(seed), xz = (p) => [p[0], p[2]];
    if (what === 'shrine' || what === 'temple') {
        const temple = what === 'temple', base = Math.min(0.8, range(s, 0.4, 0.8)), hall = inset(outline, 0.35) ?? outline, eave = Math.min(height * 0.55, base + range(s, 3, 4.2));
        const wood = temple ? pick(s, [0x5a4636, 0x4a3a2e, 0x6b5444]) : s() < 0.45 ? pick(s, [0xb5452f, 0xc0503a]) : pick(s, [0x8a6a4a, 0x7d5f42, 0x9a7a58]);
        const roof = temple ? pick(s, [0x3c4148, 0x2f3338, 0x4a4f57]) : s() < 0.6 ? pick(s, [0x5f8f7f, 0x6f9a86, 0x4f7d6e]) : pick(s, [0x6b4a3a, 0x5a4032]);
        const stone = pick(s, [0xb8b4aa, 0xa9a59b, 0xc4c0b5]);
        mesh.as(TAG.concrete, () => {   // its stone base
            mesh.polygon(ringAt(outline, base), stone);
            for (const w of walls) face(mesh, w, 0, base, shade(stone, 0.9));
        });
        mesh.mat = TAG.wall;
        mesh.finish = FINISH.boards;
        wallsOf(hall).forEach((w) => {
            const facing = w.out[0] * fw.out[0] + w.out[1] * fw.out[1] > 0.9;
            const holes = facing && w.len >= 2.5 ? { depth: 0.2, tone: 0x2a2622, seed: () => lit(0.6), jamb: wood, y0: base + 0.05, y1: eave - 0.5, spans: [Object.assign([0.6, w.len - 0.6, 1], { inside: (a, b, ya, yb, depth) => {
                mesh.quad(on(w, a, ya, -depth), on(w, b, ya, -depth), on(w, b, yb, -depth), on(w, a, yb, -depth), 0x2a2622);   // the dark of it, behind a lattice
                for (let u = a + 0.12; u < b; u += 0.14) mesh.line([on(w, u, ya, 0.03 - depth), on(w, u, yb, 0.03 - depth)], 0.03, wood);
                for (let y = ya + 0.2; y < yb; y += 0.25) mesh.line([on(w, a, y, 0.04 - depth), on(w, b, y, 0.04 - depth)], 0.02, wood);
            } })] } : null;
            storeyWall(mesh, w, base, eave, wood, holes);
        });
        mesh.finish = 0;
        // The roof: from deep eaves up to a ridge, of copper or bark, or of tiles; its underside the wood of the hall.
        const brim = shift(hall, -range(s, 1.1, 1.6)), hb = boxOf(hall), crown = inset(hall, hb.short * 0.42) ?? inset(hall, hb.short * 0.3);
        mesh.as(TAG.roof, () => {
            mesh.finish = temple ? FINISH.kawara : roof < 0x600000 ? FINISH.sheet : FINISH.kawara;   // copper is sheet metal; bark in its courses is as tiles are
            const low = eave - 0.25;
            if (crown) {
                mesh.strip([...ringAt(brim, low), ringAt(brim, low)[0]], [...ringAt(crown, height), ringAt(crown, height)[0]], roof);
                mesh.polygon(ringAt(crown, height), roof);
                mesh.line(closed(ringAt(crown, height + 0.12)), 0.22, shade(roof, 0.8));   // the ridge, capped
            } else mesh.polygon(ringAt(brim, low), roof);
            mesh.finish = 0;
        });
        mesh.as(TAG.wood, () => mesh.strip([...ringAt(hall, eave), ringAt(hall, eave)[0]], [...ringAt(brim, eave - 0.3), ringAt(brim, eave - 0.3)[0]], shade(wood, 0.7)));   // under the eaves
        const hallFront = wallsOf(hall).find(w => w.out[0] * fw.out[0] + w.out[1] * fw.out[1] > 0.9) ?? fw;
        mesh.line([on(hallFront, 0.3, eave - 0.35, 0.3), on(hallFront, hallFront.len / 2, eave - 0.6, 0.3), on(hallFront, hallFront.len - 0.3, eave - 0.35, 0.3)], 0.12, 0xd9c48a);   // the rope over the doors
        mesh.as(TAG.wood, () => mesh.box(xz(on(hallFront, hallFront.len / 2, 0, 0.6)), hallFront.dir, 0.55, 0.3, base, base + 0.6, shade(wood, 0.85)));   // the box for offerings
        // Before it: a stone path to the street, a lantern either side, and — at a shrine — the gate.
        const clear = clearOf(0), reach = Math.max(1.5, Math.min(clear - 0.6, 6));
        mesh.as(TAG.pavement, () => mesh.quad(on(fw, fw.len / 2 - 0.8, 0.03, reach), on(fw, fw.len / 2 + 0.8, 0.03, reach), on(fw, fw.len / 2 + 0.8, 0.03, 0), on(fw, fw.len / 2 - 0.8, 0.03, 0), stone));
        for (const side of [-1, 1]) {
            const c = xz(on(fw, fw.len / 2 + side * 1.6, 0, Math.min(reach - 0.4, 1.4)));
            mesh.as(TAG.concrete, () => {
                mesh.box(c, fw.dir, 0.28, 0.28, 0, 0.35, stone);
                mesh.box(c, fw.dir, 0.12, 0.12, 0.35, 1.05, stone);
                mesh.box(c, fw.dir, 0.22, 0.22, 1.05, 1.4, shade(stone, 0.85));
                mesh.box(c, fw.dir, 0.34, 0.34, 1.4, 1.52, stone);
            });
            if (s() < 0.6) mesh.light([c[0], 1.22, c[1]], [fw.out[0], 0, fw.out[1]], [0, 1, 0], 0.18, 0.18, GLOW.door, LIGHT.lamp);
        }
        if (!temple && clear >= 2.4) {   // the torii
            const at = Math.min(reach - 0.3, 4), span = Math.min(3.4, Math.max(2.4, fw.len * 0.45)), tall = range(s, 3.6, 4.6), red = s() < 0.7;
            const paint = red ? pick(s, [0xc8402a, 0xd04a30, 0xb83a28]) : pick(s, [0x9a9890, 0xa9a59b]), cap = red ? 0x2a2522 : paint, mid = fw.len / 2;
            mesh.as(red ? TAG.wood : TAG.concrete, () => {
                for (const side of [-1, 1]) mesh.line([on(fw, mid + (side * span) / 2, 0, at), on(fw, mid + (side * span) / 2, tall, at)], 0.34, paint);
                mesh.box(xz(on(fw, mid, 0, at)), fw.dir, span / 2 + 0.35, 0.16, tall - 0.75, tall - 0.55, paint);   // nuki, the tie
                mesh.box(xz(on(fw, mid, 0, at)), fw.dir, span / 2 + 0.75, 0.22, tall, tall + 0.22, paint);   // shimaki
                mesh.box(xz(on(fw, mid, 0, at)), fw.dir, span / 2 + 0.9, 0.26, tall + 0.22, tall + 0.4, cap);   // kasagi, the lintel over it
            });
        }
        return;
    }
    if (what === 'parking') {
        const skin = pick(s, [0xc9cdd0, 0xb9c0c6, 0x9aa3ab, 0xe9e6de, 0x6d7f8c]), top = height;
        mesh.mat = TAG.wall;
        mesh.finish = FINISH.corrugated;
        walls.forEach((w, i) => {
            const door = i === front && w.len >= 3.4;
            const holes = door ? { depth: 0.6, tone: 0x2a2a2a, seed: () => lit(0.8), jamb: shade(skin, 0.8), y0: 0.02, y1: 2.35, spans: [Object.assign([w.len / 2 - 1.35, w.len / 2 + 1.35, 1], { inside: (a, b, ya, yb, depth) => {
                mesh.quad(on(w, a, ya, -depth), on(w, b, ya, -depth), on(w, b, yb, -depth), on(w, a, yb, -depth), 0x3a3c3e);   // the lift, and the turntable before it
                for (let k = 0; k < 8; k++) band(mesh, w, a + (k * (b - a)) / 8, a + ((k + 0.5) * (b - a)) / 8, yb + 0.02, yb + 0.18, 0xe8c33a, 0.02);   // stripes over the door
            } })] } : null;
            storeyWall(mesh, w, 0, top, skin, holes);
        });
        mesh.finish = 0;
        mesh.as(TAG.metal, () => { for (const w of walls) if (w.len > 2) for (let y = 4; y < top - 1.5; y += 2.3) band(mesh, w, 0.5, w.len - 0.5, y, y + 0.35, LOUVRE, 0.04); });   // slots for the air
        mesh.use = SIGN.board;
        mesh.as(TAG.sign, () => cardOn(mesh, fw, fw.len / 2 - 0.9, fw.len / 2 + 0.9, Math.min(top - 2.4, 3.2), Math.min(top - 0.6, 5), 0x1f5fbf, lit(1), 0.08, TAG.sign));   // the sign of a car park
        mesh.use = USE.flat;
        mesh.light(on(fw, fw.len / 2 + 1.7, 2.6, 0.15), [fw.out[0], 0, fw.out[1]], [0, 1, 0], 0.3, 0.3, s() < 0.5 ? GLOW.pad : 0xff4a3a, LIGHT.lamp);   // empty, or full
        mesh.as(TAG.roof, () => { mesh.finish = FINISH.membrane; mesh.polygon(ringAt(outline, top), pick(s, ROOFS)); mesh.finish = 0; });
        mesh.as(TAG.equipment, () => mesh.box(box.centre, box.axis, Math.min(2, box.long * 0.3), Math.min(1.4, box.short * 0.3), top, top + 2, PLANT, PLANT));   // its machinery
        return;
    }
    // A canopy: a roof on columns. Where it sells fuel, pumps under it and the sign of its prices by the street.
    const fuel = FUEL.test(building.name ?? '') || spec.type === 'fuel', colour = fuel ? pick(s, [0xd9302a, 0x2a8a4a, 0x1f5fbf, 0xe07f20, 0xe9e6de]) : pick(s, [SLAB, 0xe9e6de, FRAME]);
    const roofAt = Math.max(3.5, Math.min(height, 6)), slab = 0.6, columns = [];
    for (const w of walls) for (let k = 0, n = Math.max(1, Math.round(w.len / 9)); k < n; k++) columns.push(on(w, (k / n) * w.len, 0, -0.5));
    mesh.as(TAG.concrete, () => { for (const c of columns) mesh.box(xz(c), box.axis, 0.2, 0.2, 0, roofAt - slab, fuel ? 0xe9e6de : COLUMN); });
    mesh.as(TAG.roof, () => {
        mesh.finish = FINISH.membrane;
        mesh.polygon(ringAt(outline, roofAt), pick(s, ROOFS));
        mesh.polygon(ringAt(outline, roofAt - slab), shade(colour, 0.9), true);
        mesh.finish = 0;
    });
    mesh.as(TAG.metal, () => { for (const w of walls) { band(mesh, w, 0, w.len, roofAt - slab, roofAt, colour, 0); if (fuel) band(mesh, w, 0, w.len, roofAt - slab * 0.55, roofAt - slab * 0.35, 0xf6f4ec, 0.01); } });   // its fascia, striped where it sells fuel
    const lights = Math.max(2, Math.round((box.long * box.short) / 30));
    for (let k = 0; k < lights; k++) {
        const p = [box.centre[0] + box.axis[0] * (k / (lights - 1) - 0.5) * box.long * 0.7, box.centre[1] + box.axis[1] * (k / (lights - 1) - 0.5) * box.long * 0.7];
        mesh.light([p[0], roofAt - slab - 0.02, p[1]], [0, -1, 0], [box.axis[0], 0, box.axis[1]], 0.5, 0.5, GLOW.yard, LIGHT.lamp);
    }
    if (!fuel) return;
    const pumps = Math.max(1, Math.min(4, Math.round(box.long / 6)));
    mesh.as(TAG.equipment, () => {
        for (let k = 0; k < pumps; k++) {
            const c = [box.centre[0] + box.axis[0] * ((k + 0.5) / pumps - 0.5) * box.long * 0.8, box.centre[1] + box.axis[1] * ((k + 0.5) / pumps - 0.5) * box.long * 0.8];
            mesh.box(c, box.axis, 1.3, 0.45, 0, 0.2, 0xb8b4aa);   // the island
            mesh.box(c, box.axis, 0.45, 0.28, 0.2, 1.9, 0xf2f0ea);   // the pump
            mesh.box(c, box.axis, 0.46, 0.29, 1.5, 1.85, colour);
        }
    });
    const pole = on(fw, 0.6, 0, Math.min(Math.max(0.5, clearOf(0) - 0.6), 3));   // the sign of its prices by the street
    mesh.as(TAG.metal, () => mesh.box(xz(pole), fw.dir, 0.12, 0.12, 0, 4.2, FRAME));
    mesh.use = SIGN.board;
    mesh.as(TAG.sign, () => {
        const w = { ...fw, p: [pole[0] - fw.dir[0] * 0.6, pole[2] - fw.dir[1] * 0.6] };
        cardOn(mesh, w, 0, 1.2, 4.2, 6.2, colour, lit(1), 0.15, TAG.sign);
        cardOn(mesh, w, 0.1, 1.1, 4.4, 5.6, 0xf6f4ec, lit(1), 0.17, TAG.sign);
    });
    mesh.use = USE.flat;
}

// A house. What it asks of its seed it asks in the order it always did — and what it has learnt since (its era, its
// kind, how it is clad, its door, its garage, its fence) it asks of a sequence of its own (HOMES), so its windows,
// its balcony, its stilts and its roof are where they were wherever nothing new stands in their way.
//
// It is of an era, as the houses of a street in Tokyo are of every decade since the war, and is clad as houses of
// that era are (CLAD): in mortar, boards, corrugated sheet, tiles, siding, or — the newest — dark or silver metal
// in standing seams; the windows and the roof are of the era too. And it is one of four:
//   - a house as any other, its door under a small canopy over a step — and one in four with its garage in it,
//     behind a shutter at one end of its front;
//   - a narrow one on a narrow lot, three storeys under a roof that slopes one way or under none, behind a
//     parapet, with the car in under it — behind a shutter, or open, the door at the back of the bay;
//   - a shed, too small to live in: corrugated sheet, a roof that slopes one way, a sliding door.
// It may be painted otherwise at its foot, or have its front in boards above it. Many keep a wall of blocks or a
// fence along the street, with a gap at the gate.
// How old the city is said to be (the document's age) weighs the eras: in an old one most houses are of the sixties,
// in boards and sheet, and few are narrow ones of three storeys. (Some houses are not this at all: see apato and minka.)
//
// And it has what a house has besides, asked of a sequence of its own again (HOUSE_MORE), so that the rest of it is as
// it was: frames in its windows, and by its era small roofs of sheet over them, bars before some of the ground floor
// and rails before some upstairs; the caps of vents high on its walls; the concrete it stands on, with its vents; a
// board round it between its storeys; gutters under its eaves and pipes down from them, its ridge capped, a louvre
// in each gable; the meter, and its hot water — bottles of gas, a boiler on the wall or a tank beside it; the pipe
// up from its condenser; a letterbox by the door; and under its balcony brackets, over it washing or a futon.
const HIP_OVER = 0.45, HIP_PITCH = 0.62;   // a village house's hipped roof: how far its eaves stand out, and how steep it is
function house(mesh, { id, outline, seed, height, box, area }, context = null) {
    const r = sequence(seed), wall = pick(r, HOUSE_WALLS), dull = pick(r, HOUSE_ROOFS), glass = pick(r, GLASS);
    const coat = sequence(seed ^ COAT), roofed = roofing(seed, context, 'tiles', coat() < 0.3 ? pick(coat, HOUSE_GLAZED) : dull), tiles = roofed.color;
    const h = sequence(seed ^ HOMES), old = oldOf(context), drawn = weighted(h, erasBy(old));   // (old: how old the city is said to be — see oldOf)
    const narrow = box.rect && box.short <= 6.2 && box.long >= box.short * 1.35 && height >= 7.5;
    const type = area < 28 ? 'shed' : narrow && h() < 0.75 * (1 - 0.85 * Math.max(0, old)) ? 'pencil' : 'house';
    const era = type === 'pencil' && (drawn === '60s' || drawn === '80s') ? '00s' : drawn;   // a narrow house of three storeys is seldom old
    const clads = era === '60s' && old > 0 ? HOUSE_CLADS[era].map(([of, weight]) => [of, of === 'mortar' ? weight : weight * (1 + 1.5 * old)]) : HOUSE_CLADS[era];   // an old city's old houses: boards and sheet before mortar
    const clad = type === 'shed' ? (h() < 0.7 ? 'corrugated' : 'galvalume') : weighted(h, clads);
    const skin = CLAD[clad].colors ? pick(h, CLAD[clad].colors) : wall;
    const paint = type === 'shed' ? 'whole' : weighted(h, [['whole', 5.5], ['foot', 2], ['front', 2.5]]);
    const tiled = h() < 0.5, other = paint === 'foot' ? (tiled ? shade(skin, 0.72) : pick(h, CLAD.tile.colors)) : paint === 'front' ? (clad === 'boards' ? pick(h, HOUSE_WALLS) : pick(h, CLAD.boards.colors)) : skin;
    const otherFinish = paint === 'foot' ? (tiled ? CLAD[clad].finish : 'tile') : paint === 'front' ? (clad === 'boards' ? 'plaster' : 'boards') : CLAD[clad].finish;

    // A plain rectangle gets a gable; anything else a hip that follows its outline; some stay flat…
    // (Kuukan City: in a village — the oldest age there is — every house has a pitched roof, whatever shape was drawn.)
    const village = old >= 1;
    let gable = box.rect && (r() < 0.8 || village);
    let rise = 0, crown = null, hip = null;   // (hip: a village's roof over an outline that is no rectangle — see hiproof.js)
    if (gable) rise = Math.min((box.short / 2) * Math.tan(range(r, 0.38, 0.6)), height * 0.4);
    else if (r() < 0.75 || village) {
        const made = village ? hipRoof(shift(outline, -HIP_OVER)) : null;
        if (made && made.top > HIP_OVER + 0.5) {
            const pitch = Math.min(HIP_PITCH, height * 0.42 / (made.top - HIP_OVER));
            rise = pitch * (made.top - HIP_OVER);
            hip = { faces: made.faces, pitch };
        } else {
            const d = Math.min(2.4, box.short * 0.3);
            crown = inset(outline, d);
            if (crown) rise = Math.min(d * 0.65, height * 0.35);
        }
    }
    // …unless its era or its kind has it otherwise: a roof that slopes one way (lean), or none behind a parapet.
    const way = h();
    const lean = box.rect && (type === 'shed' || (type === 'pencil' && way < 0.55) || way < LEAN_SHARE[era]);   // (a roof that slopes one way, 片流れ: see LEAN_SHARE)
    const parapet = !lean && box.rect && ((type === 'pencil' && way < 0.85) || (era === '20s' && way < 0.62));
    if (lean) { gable = false; crown = null; rise = Math.min(box.short * Math.tan(range(h, 0.1, 0.24)), height * 0.3); }
    else if (parapet) { gable = false; crown = null; rise = Math.min(0.55, height * 0.1); }
    const eave = height - rise, floors = type === 'shed' ? 1 : Math.max(1, Math.round(eave / 2.8)), fh = eave / floors, bay = range(r, 2.2, 3.2), walls = wallsOf(outline);
    // Some stand on columns, the car under the first floor beside the stair.
    const stilts = floors >= 2 && r() < 0.22 * (1 - 0.8 * Math.max(0, old)), core = stilts ? boxIn(outline, 0.45) : null;   // (few of them in an old city)
    const windowed = { depth: range(r, 0.08, 0.2), jamb: r() < 0.5 ? wall : pick(r, [FRAME, 0xf0ede6]), sill: r() < 0.6 ? SLAB : null, bars: r() < 0.6 && era !== '20s' ? 1 : 0,
        tone: () => r() < 0.8 ? glass : pick(r, BLINDS), seed: ((code) => () => code(0.4))(paneSeeds(seed)) };

    const edge = context?.edge, front = frontOf(walls, context), fw = walls[front];   // its front (frontOf)
    const skinOf = (i, f) => paint === 'foot' && f === 0 ? { color: other, joints: null, finish: otherFinish }
        : paint === 'front' && i === front && f > 0 ? { color: other, joints: clad === 'boards' ? null : CLAD.boards, finish: otherFinish }
            : { color: skin, joints: CLAD[clad].way ? CLAD[clad] : null, finish: CLAD[clad].finish };
    const topSkin = skinOf(-1, floors - 1).color, topFinish = FINISH[skinOf(-1, floors - 1).finish];

    // Its door, and its garage. A shed has a sliding door in the middle of its front; a house on columns its door in its core.
    const wood = h() < (era === '60s' ? 0.8 : era === '80s' ? 0.5 : 0.25);
    const doorColor = type === 'shed' ? shade(skin, 0.88) : wood ? pick(h, HOUSE_DOORS.wood) : pick(h, HOUSE_DOORS.metal);
    let garage = null, door = null;
    if (type === 'shed') { const width = Math.min(1.8, fw.len - 0.6); if (width > 0.8) door = { u0: (fw.len - width) / 2, width, plain: true }; }
    else if (!stilts) {
        const want = type === 'pencil' ? h() < 0.8 : fw.len >= 6.8 && h() < 0.25, left = h() < 0.5, open = h() < 0.55, shutter = pick(h, SHUTTERS);
        if (want && fw.len >= 3.4) {
            const width = Math.min(2.7, fw.len - 0.6), beside = fw.len - width - 0.6 >= 1.15;   // room for a door beside it
            garage = { u0: left ? 0.3 : fw.len - 0.3 - width, width, open: type === 'pencil' && (!beside || open), shutter, deep: Math.min(2.6, (Math.abs(fw.dir[0] * box.axis[0] + fw.dir[1] * box.axis[1]) > 0.7 ? box.short : box.long) * 0.45) };
            garage.u1 = garage.u0 + width;
            if (beside) { const a = left ? garage.u1 + 0.2 : 0.3, b = left ? fw.len - 0.3 : garage.u0 - 0.2, width = type === 'pencil' ? 0.85 : 0.9; door = { u0: (a + b - width) / 2, width }; }
            else door = { u0: garage.u1 - 1.05, width: 0.85, back: true };   // at the back of the bay
        } else {
            const n = Math.floor((fw.len - 0.8) / bay), start = (fw.len - n * bay) / 2, k = Math.floor(h() * n), width = type === 'pencil' ? 0.85 : 0.9;
            const mid = n ? start + (k + 0.5) * bay : fw.len / 2;
            if (fw.len >= 1.6) door = { u0: Math.max(0.3, Math.min(fw.len - 0.3 - width, mid - width / 2)), width };
        }
    }
    if (door) door.u1 = door.u0 + door.width;
    const doorTop = Math.min(2.1, fh - 0.25);
    if (door && !door.back && !stilts && !garage?.open) mesh.homes.push({ outline: outline.map(p => [p[0], p[1]]), ground: fh, seed, doors: [{ p: [fw.p[0], fw.p[1]], dir: [...fw.dir], out: [...fw.out], u0: door.u0, u1: door.u1, top: doorTop }] });   // (Kuukan City: gone into — src/home.js)
    const doorIn = (w, color) => (u0, u1, y0, y1, depth) => {   // a door in its opening: the leaf, and its handle
        mesh.as(wood && type !== 'shed' ? TAG.wood : TAG.metal, () => mesh.quad(on(w, u0, y0, -depth), on(w, u1, y0, -depth), on(w, u1, y1, -depth), on(w, u0, y1, -depth), color));
        if (door.plain) mesh.line([on(w, (u0 + u1) / 2, y0, 0.01 - depth), on(w, (u0 + u1) / 2, y1, 0.01 - depth)], 0.03, shade(color, 0.7));   // where the two leaves meet
        mesh.line([on(w, u1 - 0.12, y0 + 0.95, 0.05 - depth), on(w, u1 - 0.12, y0 + 1.15, 0.05 - depth)], 0.03, SILVER);
        if (door.plain) return;
        const o = 0.012 - depth;
        mesh.line([on(w, u0, y0, o), on(w, u0, y1, o), on(w, u1, y1, o), on(w, u1, y0, o)], 0.06, wood ? shade(color, 0.7) : trim);   // its frame
        if (wood) for (const y of [y0 + 0.3, y0 + 1.05, y1 - 0.25]) mesh.line([on(w, u0 + 0.1, y, o), on(w, u1 - 0.1, y, o)], 0.03, shade(color, 0.72));   // the rails of its panels
        else mesh.as(TAG.metal, () => mesh.quad(on(w, u0 + 0.16, y0 + 0.45, o), on(w, u0 + 0.26, y0 + 0.45, o), on(w, u0 + 0.26, y1 - 0.3, o), on(w, u0 + 0.16, y1 - 0.3, o), shade(glass, 0.8)));   // a slit of dark glass in it
    };
    const garageIn = (w) => (u0, u1, y0, y1, depth) => {
        if (garage.open) {   // a bay open to the street, its back wall plain, perhaps the door in it
            mesh.as(TAG.concrete, () => mesh.quad(on(w, u0, y0, -depth), on(w, u1, y0, -depth), on(w, u1, y1, -depth), on(w, u0, y1, -depth), GARAGE_BACK));
            if (door?.back) mesh.as(wood ? TAG.wood : TAG.metal, () => mesh.quad(on(w, door.u0, y0, 0.02 - depth), on(w, door.u1, y0, 0.02 - depth), on(w, door.u1, Math.min(y1, 2.05), 0.02 - depth), on(w, door.u0, Math.min(y1, 2.05), 0.02 - depth), doorColor));
            return;
        }
        mesh.as(TAG.shutter, () => {   // a shutter, down: a sheet in slats
            mesh.quad(on(w, u0, y0, -depth), on(w, u1, y0, -depth), on(w, u1, y1, -depth), on(w, u0, y1, -depth), garage.shutter);
            for (let y = y0 + 0.22; y < y1 - 0.05; y += 0.22) band(mesh, w, u0, u1, y - 0.008, y + 0.008, shade(garage.shutter, 0.8), 0.01 - depth);
        });
        mesh.as(TAG.metal, () => band(mesh, w, u0 - 0.1, u1 + 0.1, y1, y1 + 0.32, garage.shutter, 0.14));   // the box it rolls up into
    };

    // The windows of the new houses are of more than one shape; the older ones' have their storm shutters boxed beside them.
    const shapes = era === '20s' || type === 'pencil', boxed = (era === '60s' || era === '80s') && type !== 'shed' && h() < 0.45 ? { color: h() < 0.5 ? pick(h, SHUTTERS) : shade(skin, 0.9), right: h() < 0.5 } : null;
    const canopy = era === '20s' ? FRAME : SLAB;

    // What it has besides (see above): opened is what opens in each wall, storey by storey, so that nothing is put over a window.
    const more = sequence(seed ^ HOUSE_MORE), bare = type === 'shed', opened = walls.map(() => []);
    const trim = pick(more, HOUSE_TRIMS[era]), gutter = pick(more, HOUSE_GUTTERS), foot = pick(more, FENCES), base = range(more, 0.28, 0.42);
    const brow = !bare && (era === '60s' || era === '80s') && more() < 0.5 ? pick(more, LEAN_ROOFS) : null;
    const grille = !bare && era !== '20s' && more() < 0.65, railed = !bare && floors >= 2 && era !== '60s' && more() < 0.5, belt = !bare && floors >= 2 && !stilts && (era === '80s' || era === '00s') && more() < 0.4;
    const free = (i, f, a, b) => opened[i][f]?.every(s => s[1] < a || s[0] > b) ?? true;
    let grilles = 0;
    const dress = (w, i, f, open, holes) => {
        const y = f * fh;
        opened[i][f] = open;
        if (bare) return;
        for (const s of open) {
            if (s.inside) continue;
            const a = s[0], b = s[1], y0 = Math.max(y, s.y0 ?? holes.y0), y1 = Math.min(y + fh, s.y1 ?? holes.y1), o = 0.015 - windowed.depth;
            mesh.line([on(w, a, y0, o), on(w, b, y0, o), on(w, b, y1, o), on(w, a, y1, o), on(w, a, y0, o)], 0.05, trim);   // its frame
            if (s.y0 !== undefined) continue;   // (a slit or a small square has no more)
            if (brow && more() < 0.75) mesh.as(TAG.metal, () => {   // a small roof of sheet over it
                mesh.quad(on(w, a - 0.12, y1 + 0.07, 0.3), on(w, b + 0.12, y1 + 0.07, 0.3), on(w, b + 0.12, y1 + 0.17), on(w, a - 0.12, y1 + 0.17), brow);
                band(mesh, w, a - 0.12, b + 0.12, y1 + 0.03, y1 + 0.07, shade(brow, 0.8), 0.3);
            });
            const what = more();
            if (f === 0 && grille && i !== front && grilles < 3 && b - a <= 2 && what < 0.6) {   // bars before a window of the ground floor
                grilles++;
                for (let n = Math.max(3, Math.round((b - a) / 0.14)), k = 0; k <= n; k++) { const u = a + ((b - a) * k) / n; mesh.line([on(w, u, y0 - 0.06, 0.05), on(w, u, y1 + 0.06, 0.05)], 0.025, trim); }
                for (const yb of [y0 + 0.12, y1 - 0.12]) mesh.line([on(w, a - 0.04, yb, 0.04), on(w, b + 0.04, yb, 0.04)], 0.03, trim);
            } else if (f > 0 && railed && what < 0.7) {   // a rail before one upstairs
                for (const yb of [y0 + 0.08, y0 + 0.5]) mesh.line([on(w, a - 0.05, yb, 0.02), on(w, a - 0.05, yb, 0.2), on(w, b + 0.05, yb, 0.2), on(w, b + 0.05, yb, 0.02)], 0.035, trim);
                for (let n = Math.max(2, Math.round((b - a) / 0.5)), k = 0; k <= n; k++) { const u = a - 0.05 + ((b - a + 0.1) * k) / n; mesh.line([on(w, u, y0 + 0.08, 0.2), on(w, u, y0 + 0.5, 0.2)], 0.025, trim); }
            }
        }
        // The cap of a vent high on the wall, where no window is.
        if (w.len > 1.5 && more() < 0.4 && free(i, f, w.len - 0.5, w.len - 0.1)) { const cap = more() < 0.5 ? SILVER : 0xe8e6e0; mesh.as(TAG.fittings, () => pier(mesh, w, w.len - 0.3, 0.08, y + fh - 0.55, y + fh - 0.39, 0.06, cap)); }
    };

    mesh.mat = TAG.wall;
    if (stilts) {
        mesh.as(TAG.concrete, () => {
            mesh.polygon(ringAt(outline, fh), SOFFIT, true);
            mesh.polygon(ringAt(outline, 0.05), PAVING);
            for (const p of inset(outline, 0.35) ?? outline) mesh.box(p, box.axis, 0.2, 0.2, 0, fh + 0.1, COLUMN);   // its head in the floor: not one face with the soffit
        });
        mesh.finish = FINISH[CLAD[clad].finish];
        for (const w of core ? wallsOf(core) : []) face(mesh, w, 0, fh, skin);
    }
    walls.forEach((w, i) => {
        const bays = w.len < 2.2 ? 0 : Math.floor((w.len - 0.8) / bay), start = (w.len - bays * bay) / 2;
        for (let f = stilts ? 1 : 0; f < floors; f++) {
            let spans = [];
            mesh.storey = f;
            for (let b = 0; b < bays; b++) if (r() >= 0.25) spans.push([start + b * bay + bay * 0.2, start + b * bay + bay * 0.8, 1]);   // not every bay has a window
            if (type === 'shed') spans = [];
            else if (shapes) spans = spans.map(([u0, u1]) => {   // a slit, a square, or as it was
                const c = (u0 + u1) / 2, t = h();
                return t < 0.4 ? Object.assign([c - 0.25, c + 0.25, 1], { y0: f * fh + 0.45, y1: f * fh + Math.min(fh - 0.35, 2.4) })
                    : t < 0.7 ? Object.assign([c - 0.5, c + 0.5, 1], { y0: f * fh + 1.1, y1: f * fh + Math.min(fh - 0.4, 2.1) }) : [u0, u1, 1];
            });
            if (i === front && f === 0) {   // the door, and the garage, take the place of what windows were there
                const taken = [door && !door.back ? [door.u0, door.u1] : null, garage ? [garage.u0, garage.u1] : null].filter(Boolean);
                spans = spans.filter(s => taken.every(([a, b]) => s[1] < a - 0.25 || s[0] > b + 0.25));
                if (door && !door.back) spans.push(Object.assign([door.u0, door.u1, 1], { y0: 0.03, y1: doorTop, depth: 0.12, inside: doorIn(w, doorColor) }));
                if (garage) spans.push(Object.assign([garage.u0, garage.u1, 1], { y0: 0.02, y1: Math.min(2.3, fh - 0.3), depth: garage.open ? garage.deep : 0.1, inside: garageIn(w) }));
                spans.sort((p, q) => p[0] - q[0]);
            }
            const holes = { ...windowed, y0: f * fh + 0.9, y1: f * fh + Math.min(fh - 0.4, 2.2), spans }, look = skinOf(i, f);
            mesh.finish = FINISH[look.finish];
            storeyWall(mesh, w, f * fh, (f + 1) * fh, look.color, holes);
            const open = spans.filter(s => s[1] - s[0] > 0.3);
            if (look.joints) joints(mesh, w, f * fh, (f + 1) * fh, open, holes.y0, holes.y1, look.joints, look.color);
            if (boxed) open.forEach((s, k) => {   // the box the storm shutters slide into, beside the window
                if (s.inside || s.y0 !== undefined) return;
                const wide = Math.min(0.5, (s[1] - s[0]) * 0.45), u = boxed.right ? s[1] + 0.03 : s[0] - 0.03 - wide;
                const room = boxed.right ? (open[k + 1]?.[0] ?? w.len) - (u + wide) : u - (open[k - 1]?.[1] ?? 0);
                if (room < 0.15) return;
                mesh.finish = FINISH.panel;
                pier(mesh, w, u + wide / 2, wide / 2, holes.y0 - 0.05, holes.y1 + 0.05, 0.11, boxed.color);
            });
            mesh.finish = 0;
            dress(w, i, f, open, holes);
        }
        if (r() < 0.3) lineOn(mesh, w, 0.2, 0, 0.2, eave, 0.06, 0.08, SILVER);   // a downpipe from the gutter
    });
    mesh.finish = 0;
    if (door && !door.back && !door.plain) mesh.as(TAG.concrete, () => {   // over the door a canopy, under it a step
        const a = door.u0 - 0.25, b = door.u1 + 0.25, y = doorTop + 0.22, out = era === '20s' ? 0.9 : 0.7;
        mesh.quad(on(fw, a, y, out), on(fw, b, y, out), on(fw, b, y), on(fw, a, y), canopy);
        mesh.quad(on(fw, a, y - 0.08), on(fw, b, y - 0.08), on(fw, b, y - 0.08, out), on(fw, a, y - 0.08, out), canopy);
        band(mesh, fw, a, b, y - 0.08, y, canopy, out);
        mesh.quad(on(fw, a, 0.15, 0.55), on(fw, b, 0.15, 0.55), on(fw, b, 0.15), on(fw, a, 0.15), STEP);
        band(mesh, fw, a, b, 0, 0.15, STEP, 0.55);
    });
    // A balcony upstairs on a wall that gets the sun, and the condenser by the wall below.
    const sunny = walls.findIndex(w => w.len >= 3.5 && w.out[1] > 0.5);
    let balcony = null, cooled = null;   // where they are, for what hangs on them (below)
    if (floors >= 2 && sunny >= 0 && r() < 0.45) {
        const w = walls[sunny], width = Math.min(w.len - 0.6, range(r, 2.2, 3.6)), u = (w.len - width) / 2;
        balcony = { w, u, width };
        mesh.as(TAG.concrete, () => mesh.quad(on(w, u, fh, 1), on(w, u + width, fh, 1), on(w, u + width, fh), on(w, u, fh), SLAB));
        for (const [y, thick] of [[1, 0.05], [0.66, 0.03], [0.33, 0.03]]) mesh.line([on(w, u, fh + y), on(w, u, fh + y, 1), on(w, u + width, fh + y, 1), on(w, u + width, fh + y)], thick, FRAME);
    }
    if (r() < 0.6) { const w = pick(r, walls), u = range(r, 0.5, Math.max(0.5, w.len - 0.5)), c = on(w, u, 0, 0.3); mesh.unit([c[0], c[2]], w.dir, 0.4, 0.16, 0, 0.7, PLANT); cooled = { w, u }; }
    {   // most leave a lamp on by the door
        const s = sequence(seed ^ SMALL), w = walls[Math.floor(s() * walls.length)], on_ = s() < 0.65, along = s();
        if (on_ && type !== 'shed') {
            const y = Math.min(2.1, eave - 0.3), right = door && door.u1 + 0.3 <= fw.len - 0.2;
            if (door?.back) mesh.light(on(fw, door.u0 - 0.25, y, 0.15 - garage.deep), [fw.out[0], 0, fw.out[1]], [0, 1, 0], 0.25, 0.25, GLOW.door, LIGHT.lamp);
            else if (door) mesh.light(on(fw, right ? door.u1 + 0.3 : door.u0 - 0.3, y, 0.15), [fw.out[0], 0, fw.out[1]], [0, 1, 0], 0.25, 0.25, GLOW.door, LIGHT.lamp);
            else if (w.len > 2) mesh.light(on(w, 0.6 + along * (w.len - 1.2), y, 0.15), [w.out[0], 0, w.out[1]], [0, 1, 0], 0.25, 0.25, GLOW.door, LIGHT.lamp);
        }
    }
    if (!bare) {   // what it has besides, by its walls and on them (see above)
        const xz = (p) => [p[0], p[2]], n = walls.length, back = (front + (n >> 1)) % n, side = (front + 1) % n, bw = walls[back], sw = walls[side];
        if (!stilts) walls.forEach((w, i) => {   // the concrete it stands on, and the vents in it
            const gaps = i !== front ? [] : [door && !door.back ? [door.u0 - 0.3, door.u1 + 0.3] : null, garage ? [garage.u0 - 0.12, garage.u1 + 0.12] : null].filter(Boolean).sort((p, q) => p[0] - q[0]);
            let from = 0;
            mesh.as(TAG.concrete, () => {
                for (const [a, b] of [...gaps, [w.len, w.len]]) {
                    if (a - from > 0.15) { band(mesh, w, from, a, 0, base, foot, 0.03); mesh.quad(on(w, from, base, 0.03), on(w, a, base, 0.03), on(w, a, base), on(w, from, base), foot); }
                    from = Math.max(from, b);
                }
            });
            if (i !== front) mesh.as(TAG.metal, () => { for (let u = 1.2; u < w.len - 0.8; u += 2.6) band(mesh, w, u - 0.18, u + 0.18, base * 0.35, base * 0.35 + 0.09, 0x3a3d40, 0.035); });
        });
        if (belt) { mesh.finish = FINISH.panel; for (const w of walls) band(mesh, w, 0, w.len, fh - 0.07, fh + 0.07, trim, 0.025); mesh.finish = 0; }   // a board round it between its storeys
        if (sw.len > 2 && more() < 0.8 && free(side, 0, sw.len - 0.75, sw.len - 0.4)) {   // the meter, and the pipe up to it
            const meter = pick(more, BOXES);
            mesh.as(TAG.fittings, () => pier(mesh, sw, sw.len - 0.58, 0.13, 1.15, 1.5, 0.09, meter));
            lineOn(mesh, sw, sw.len - 0.58, 0.1, sw.len - 0.58, 1.15, 0.04, 0.03, SILVER);
        }
        // Its hot water, by the wall at the back: bottles of gas by an old house, a tank by a new one, else a boiler on the wall.
        const hot = more(), clear = !(cooled?.w === bw && cooled.u < 2.3);
        if (bw.len > 2.4 && !stilts && clear) {
            if (era === '60s') { if (hot < 0.55) mesh.as(TAG.metal, () => { for (const u of [0.45, 0.8]) mesh.drum(xz(on(bw, u, 0, 0.2)), 0.14, 0.05, 1.1, 0xb9bcbd, 8); }); }
            else if (era !== '80s' && hot < 0.35 && !context?.taken?.(id, ...xz(on(bw, 0.5, 0, 0.75)))) mesh.as(TAG.equipment, () => {
                mesh.unit(xz(on(bw, 0.5, 0, 0.36)), bw.dir, 0.3, 0.3, 0.05, 1.85, 0xd9d6cc);
                mesh.unit(xz(on(bw, 1.4, 0, 0.24)), bw.dir, 0.4, 0.16, 0.05, 0.7, PLANT);
            });
            else if (hot < 0.8 && free(back, 0, 0.25, 0.8)) {
                mesh.as(TAG.equipment, () => mesh.unit(xz(on(bw, 0.52, 0, 0.13)), bw.dir, 0.22, 0.11, 0.85, 1.5, 0xe8e6e0));
                for (const u of [0.42, 0.52, 0.62]) lineOn(mesh, bw, u, 0.05, u, 0.85, 0.05, 0.025, SILVER);
            }
        }
        if (cooled && more() < 0.7) {   // the pipe from the condenser up to the room it cools
            const i = walls.indexOf(cooled.w), u = cooled.u + 0.3, up = floors >= 2 && !stilts && free(i, 1, u - 0.1, u + 0.1), duct = pick(more, DUCTS);
            if (u < cooled.w.len - 0.1 && free(i, 0, u - 0.1, u + 0.1)) lineOn(mesh, cooled.w, u, 0.5, u, (up ? fh : 0) + Math.min(fh - 0.4, 2.2), 0.05, 0.06, duct);
        }
        if (door && !door.back && !door.plain && more() < 0.55) {   // a letterbox by the door, on the other side from the lamp
            const u = door.u1 + 0.3 <= fw.len - 0.2 ? door.u0 - 0.3 : door.u1 + 0.3, red = pick(more, POSTBOXES);
            if (u > 0.15 && u < fw.len - 0.15 && free(front, 0, u - 0.15, u + 0.15)) mesh.as(TAG.fittings, () => pier(mesh, fw, u, 0.1, 1, 1.26, 0.1, red));
        }
        if (balcony) {
            const { w, u, width } = balcony, hung = more();
            for (const x of [u + 0.1, u + width - 0.1]) mesh.line([on(w, x, fh - 0.55, 0.02), on(w, x, fh - 0.03, 0.95)], 0.05, FRAME);   // the brackets under it
            if (hung < 0.5) {   // washing on a pole over it
                const yp = Math.min(eave - 0.15, fh + 1.8), a = u + 0.15, b = u + width - 0.15;
                mesh.line([on(w, a, yp, 0.75), on(w, b, yp, 0.75)], 0.03, SILVER);
                for (const x of [a + 0.05, b - 0.05]) mesh.line([on(w, x, yp, 0), on(w, x, yp, 0.78)], 0.03, FRAME);
                for (let x = a + range(more, 0.1, 0.4); x < b - 0.35;) {
                    const wide = Math.min(b - x, range(more, 0.3, 0.7)), drop = range(more, 0.4, 0.85), cloth = pick(more, LAUNDRY), at = x;
                    mesh.as(TAG.fabric, () => mesh.quad(on(w, at, yp - drop, 0.75), on(w, at + wide, yp - drop, 0.75), on(w, at + wide, yp, 0.75), on(w, at, yp, 0.75), cloth));
                    x += wide + range(more, 0.06, 0.4);
                }
            } else if (hung < 0.72) {   // a futon aired over its rail
                const wide = Math.min(width - 0.4, range(more, 1, 1.5)), a = u + 0.2 + more() * (width - 0.4 - wide), cloth = pick(more, FUTONS);
                mesh.as(TAG.fabric, () => {
                    mesh.quad(on(w, a, fh + 0.3, 1.04), on(w, a + wide, fh + 0.3, 1.04), on(w, a + wide, fh + 1.04, 1.04), on(w, a, fh + 1.04, 1.04), cloth);
                    mesh.quad(on(w, a + wide, fh + 0.5, 0.96), on(w, a, fh + 0.5, 0.96), on(w, a, fh + 1.04, 0.96), on(w, a + wide, fh + 1.04, 0.96), cloth);
                    mesh.quad(on(w, a, fh + 1.04, 1.04), on(w, a + wide, fh + 1.04, 1.04), on(w, a + wide, fh + 1.04, 0.96), on(w, a, fh + 1.04, 0.96), cloth);
                });
            }
        }
    }
    // A wall of blocks or a fence along the street, so far out as there is room for, its gate before the door.
    if (edge && type !== 'shed' && h() < 0.5) {
        const mid = on(fw, fw.len / 2, 0), clear = edge(mid[0], mid[2]), out = range(h, 0.8, 2.2), kind = weighted(h, [['block', 3], ['low', 2.5], ['rail', 1.5]]), color = pick(h, FENCES);
        const tall = kind === 'block' ? range(h, 1, 1.5) : kind === 'low' ? 0.5 : 0.12, d = Math.min(clear - 0.35, out);
        if (clear >= 1.3 && clear < 10 && [0, fw.len].every(u => { const p = on(fw, u, 0, d); return edge(p[0], p[2]) >= 0.25; })) {
            const gaps = [door && !door.back ? [door.u0 - 0.35, door.u1 + 0.35] : null, garage ? [garage.u0 - 0.2, garage.u1 + 0.2] : null, door?.back ? [garage.u0 - 0.2, garage.u1 + 0.2] : null].filter(Boolean).sort((p, q) => p[0] - q[0]);
            const runs = [];   // [from, to] in plan: along the front, and back to the house at either end
            let from = -0.06;
            for (const [a, b] of [...gaps, [fw.len + 0.06, fw.len + 0.06]]) { if (a - from > 0.3) runs.push([on(fw, from, 0, d), on(fw, a, 0, d)]); from = Math.max(from, b); }
            for (const u of [0.06, fw.len - 0.06]) runs.push([on(fw, u, 0, 0.12), on(fw, u, 0, d - 0.06)]);
            for (const [p, q] of runs) {
                const long = Math.hypot(q[0] - p[0], q[2] - p[2]);
                if (long < 0.2) continue;
                const axis = [(q[0] - p[0]) / long, (q[2] - p[2]) / long], c = [(p[0] + q[0]) / 2, (p[2] + q[2]) / 2];
                mesh.as(TAG.concrete, () => mesh.box(c, axis, long / 2, 0.07, 0, tall, color, shade(color, 1.06)));
                if (kind === 'block') continue;
                const top = kind === 'low' ? 1.15 : 1.1, rail = kind === 'low' ? FRAME : pick(h, [FRAME, 0xd8d3c4, 0x3f3833]);   // and a fence on it: posts and rails
                for (let k = 0, n = Math.max(1, Math.round(long / 1.6)); k <= n; k++) { const t = k / n; mesh.line([[p[0] + (q[0] - p[0]) * t, tall, p[2] + (q[2] - p[2]) * t], [p[0] + (q[0] - p[0]) * t, top, p[2] + (q[2] - p[2]) * t]], 0.04, rail); }
                for (const y of [top - 0.03, tall + 0.12]) mesh.line([[p[0], y, p[2]], [q[0], y, q[2]]], 0.03, rail);
            }
        }
    }

    mesh.mat = TAG.roof;
    let flatAt = null;   // the height of a flat roof, if it is one (houseRoof)
    const roofFinish = lean && (era === '20s' || type !== 'house') ? FINISH.sheet : gable || lean || crown || hip ? roofed.finish : FINISH.membrane;
    mesh.finish = topFinish;   // the walls under the roof, as the storey under them
    if (gable || lean) {
        // a → b and c → d are the long walls; the ridge of a gable runs between the middles of the short ones. A roof
        // that slopes one way is low over a → b and high over c → d.
        const k = Math.abs((outline[1][0] - outline[0][0]) * box.axis[0] + (outline[1][1] - outline[0][1]) * box.axis[1]) > box.long * 0.7 ? 0 : 1;
        const [a, b, c, d] = [0, 1, 2, 3].map(i => outline[(k + i) % 4]);
        const m1 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], m2 = [(d[0] + a[0]) / 2, (d[1] + a[1]) / 2];
        const len = Math.hypot(m1[0] - m2[0], m1[1] - m2[1]) || 1, u = [(m1[0] - m2[0]) / len, (m1[1] - m2[1]) / len];
        const outAB = [u[1], -u[0]], outCD = [-u[1], u[0]];
        if (lean) {
            const e = eavesOf(id, context, [a, b, c, d], u, 0.45, 0.3), slope = rise / box.short, metal = era === '20s' || type !== 'house' ? pick(h, LEAN_ROOFS) : tiles;
            const at = (p, along, end, out, o, y) => [p[0] + u[0] * along * end + out[0] * o, y, p[1] + u[1] * along * end + out[1] * o];
            const sheet = [at(a, -1, e.a, outAB, e.ab, eave - e.ab * slope), at(b, 1, e.b, outAB, e.ab, eave - e.ab * slope), at(c, 1, e.b, outCD, e.cd, height + e.cd * slope), at(d, -1, e.a, outCD, e.cd, height + e.cd * slope)];
            // A roof is as thick as what it is made of: its underside apart from its top, and an edge all round.
            const thick = metal === tiles ? 0.14 : 0.07, low = (p) => [p[0], p[1] - thick, p[2]];
            mesh.as(TAG.roof, () => {
                mesh.finish = roofFinish;
                mesh.quad(...sheet, metal);
                for (let i = 0; i < 4; i++) { const p = sheet[i], q = sheet[(i + 1) % 4]; mesh.quad(q, p, low(p), low(q), shade(metal, 0.8)); }
                mesh.finish = topFinish;
            });
            mesh.quad(...[3, 2, 1, 0].map(i => low(sheet[i])), SOFFIT);   // and under it
            if (type !== 'shed') pitched(mesh, seed, [sheet], [sheet[3], sheet[2]], { old: era === '60s' || era === '20s', context });
            if (!bare && more() < 0.85) {   // a gutter under its low eave, and a pipe down from it
                const y = sheet[0][1] - thick - 0.03, at = [b[0] - u[0] * 0.18, b[1] - u[1] * 0.18];
                mesh.line([[sheet[0][0], y, sheet[0][2]], [sheet[1][0], y, sheet[1][2]]], 0.1, gutter);
                mesh.line([[at[0] + outAB[0] * e.ab, y, at[1] + outAB[1] * e.ab], [at[0] + outAB[0] * 0.07, Math.min(y - 0.05, eave - 0.3), at[1] + outAB[1] * 0.07], [at[0] + outAB[0] * 0.07, 0, at[1] + outAB[1] * 0.07]], 0.06, gutter);
            }
            mesh.as(TAG.wall, () => {
                mesh.tri([b[0], eave, b[1]], [c[0], eave, c[1]], [c[0], height, c[1]], topSkin);
                mesh.tri([d[0], eave, d[1]], [a[0], eave, a[1]], [d[0], height, d[1]], topSkin);
                mesh.quad([c[0], eave, c[1]], [d[0], eave, d[1]], [d[0], height, d[1]], [c[0], height, c[1]], topSkin);
            });
            const high = walls[(k + 2) % 4];   // under the high eave a row of windows, as often as not
            if (type !== 'shed' && rise >= 0.9 && high.len > 2.4 && h() < 0.5) {
                mesh.storey = floors - 1;
                const n = Math.max(1, Math.round((high.len - 1.2) / 1.2)), each = (high.len - 1.2) / n;
                for (let j = 0; j < n; j++) cardOn(mesh, high, 0.6 + j * each + 0.04, 0.6 + (j + 1) * each - 0.04, eave + 0.15, height - 0.2, glass, windowed.seed(), 0.03);
            }
        } else {
            const e = eavesOf(id, context, [a, b, c, d], u, 0.45, 0.3), dropOf = (o) => (o * rise) / (box.short / 2);
            const eaveAt = (p, along, end, out, o) => [p[0] + u[0] * along * end + out[0] * o, eave - dropOf(o), p[1] + u[1] * along * end + out[1] * o];
            // Hipped (寄棟), about as often as gabled — the older the house the more often: its ridge shortened at either end
            // by as far as its slopes reach, a triangle of tiles down from each end of it (by a number of its own: HOUSE_HIP).
            const ridgeLong = Math.hypot(m1[0] - m2[0], m1[1] - m2[1]), hipped = sequence(seed ^ HOUSE_HIP)() < (era === '60s' || era === '80s' ? HIP_SHARE.old : HIP_SHARE.new);
            const inset = hipped ? Math.min(box.short / 2, ridgeLong * 0.45) : 0;
            const ridge1 = hipped ? [m1[0] - u[0] * inset, height, m1[1] - u[1] * inset] : [m1[0] + u[0] * e.b, height, m1[1] + u[1] * e.b];
            const ridge2 = hipped ? [m2[0] + u[0] * inset, height, m2[1] + u[1] * inset] : [m2[0] - u[0] * e.a, height, m2[1] - u[1] * e.a];
            const slopes = [[eaveAt(a, -1, e.a, outAB, e.ab), eaveAt(b, 1, e.b, outAB, e.ab), ridge1, ridge2], [eaveAt(c, 1, e.b, outCD, e.cd), eaveAt(d, -1, e.a, outCD, e.cd), ridge2, ridge1]];
            const ends = hipped ? [[slopes[0][1], slopes[1][0], ridge1], [slopes[1][1], slopes[0][0], ridge2]] : [];   // the hips: [eave, eave, ridge]
            const low = (p) => [p[0], p[1] - 0.12, p[2]];
            mesh.finish = roofFinish;
            for (const [e0, e1, r1, r2] of slopes) {   // each slope as thick as its tiles: its eave and its two verges, and under it
                mesh.quad(e0, e1, r1, r2, tiles);
                for (const [p, q] of hipped ? [[e0, e1]] : [[e0, e1], [e1, r1], [r2, e0]]) mesh.quad(q, p, low(p), low(q), shade(tiles, 0.8));
            }
            for (const [e0, e1, r] of ends) { mesh.tri(e0, e1, r, tiles); mesh.quad(e1, e0, low(e0), low(e1), shade(tiles, 0.8)); }
            mesh.finish = topFinish;
            for (const [e0, e1, r1, r2] of slopes) mesh.quad(low(r2), low(r1), low(e1), low(e0), SOFFIT);
            for (const [e0, e1, r] of ends) mesh.tri(low(r), low(e1), low(e0), SOFFIT);
            if (RIDGED.has(roofFinish)) {   // the ridge, capped — and its hips
                mesh.line([[ridge1[0], height + 0.04, ridge1[2]], [ridge2[0], height + 0.04, ridge2[2]]], 0.2, shade(tiles, 0.78));
                for (const [e0, e1, r] of ends) for (const p of [e0, e1]) mesh.line([[p[0], p[1] + 0.05, p[2]], [r[0], r[1] + 0.04, r[2]]], 0.16, shade(tiles, 0.78));
            }
            if (more() < 0.85) for (const [[e0, e1], at, o, out] of [[slopes[0], [b[0] - u[0] * 0.18, b[1] - u[1] * 0.18], e.ab, outAB], [slopes[1], [d[0] + u[0] * 0.18, d[1] + u[1] * 0.18], e.cd, outCD]]) {
                const y = e0[1] - 0.07;   // a gutter under each eave, and a pipe down from it by the corner
                mesh.line([[e0[0], y, e0[2]], [e1[0], y, e1[2]]], 0.1, gutter);
                mesh.line([[at[0] + out[0] * o, y, at[1] + out[1] * o], [at[0] + out[0] * 0.07, Math.min(y - 0.05, eave - 0.3), at[1] + out[1] * 0.07], [at[0] + out[0] * 0.07, 0, at[1] + out[1] * 0.07]], 0.06, gutter);
            }
            if (rise >= 0.9 && more() < 0.6 && !hipped) mesh.as(TAG.metal, () => {   // a louvre in each gable
                for (const w of [walls[(k + 1) % 4], walls[(k + 3) % 4]]) band(mesh, w, w.len / 2 - 0.2, w.len / 2 + 0.2, eave + rise * 0.4, eave + rise * 0.4 + 0.26, 0x4a4e52, 0.02);
            });
            if (!hipped) mesh.as(TAG.wall, () => {
                mesh.tri([b[0], eave, b[1]], [c[0], eave, c[1]], [m1[0], height, m1[1]], topSkin);
                mesh.tri([d[0], eave, d[1]], [a[0], eave, a[1]], [m2[0], height, m2[1]], topSkin);
            });
            if (r() < 0.3) panels(mesh, planeOf(pick(r, slopes)), 0.2, 0.78, 0.2, 0.8);   // solar panels on one slope
            let mast = null;
            if (r() < 0.4) mast = [(m1[0] + m2[0]) / 2 + u[0] * range(r, -1, 1), height, (m1[1] + m2[1]) / 2 + u[1] * range(r, -1, 1)];   // a television aerial on the ridge
            pitched(mesh, seed, slopes, [ridge1, ridge2], { mast, old: era === '60s' || era === '80s', deck: floors >= 2 && type === 'house', context });
        }
    } else if (parapet) {   // a flat roof behind a parapet, with a coping on it
        flatAt = eave + 0.02;
        const flat = roofing(seed, context, 'flat', coated(coat, pick(h, ROOFS), 0.3));
        mesh.finish = flat.finish;
        mesh.polygon(ringAt(outline, eave + 0.02), flat.color);
        mesh.finish = topFinish;
        for (const w of walls) {
            mesh.as(TAG.wall, () => {
                face(mesh, w, eave, height, topSkin);
                mesh.quad(on(w, w.len, eave, -0.18), on(w, 0, eave, -0.18), on(w, 0, height, -0.18), on(w, w.len, height, -0.18), shade(topSkin, 0.9));
            });
            mesh.as(TAG.concrete, () => mesh.quad(on(w, 0, height, 0.03), on(w, w.len, height, 0.03), on(w, w.len, height, -0.18), on(w, 0, height, -0.18), SLAB));
        }
    } else if (hip) {   // every wall's slope, from eaves that stand out past the walls up to the ridges
        mesh.finish = roofFinish;
        const up = (p) => [p[0], eave + hip.pitch * (p[2] - HIP_OVER), p[1]];
        mesh.as(TAG.roof, () => { for (const face of hip.faces) { if (face.length === 3) mesh.tri(...face.map(up), tiles); else mesh.quad(...face.map(up), tiles); } });
        const brim = shift(outline, -HIP_OVER), low = eave - hip.pitch * HIP_OVER;
        mesh.as(TAG.wood, () => mesh.strip([...ringAt(brim, low - 0.12), ringAt(brim, low - 0.12)[0]], [...ringAt(brim, low), ringAt(brim, low)[0]], shade(tiles, 0.7)));   // the edge of it
        mesh.as(TAG.wood, () => mesh.polygon(ringAt(brim, low - 0.12), shade(topSkin, 0.8), true));   // and what is seen of it from below
    } else if (crown) {
        mesh.finish = roofFinish;
        mesh.strip([...ringAt(outline, eave), ringAt(outline, eave)[0]], [...ringAt(crown, height), ringAt(crown, height)[0]], tiles);
        mesh.polygon(ringAt(crown, height), tiles);
        if (crown.length === outline.length) outline.forEach((p, i) => mesh.line([[p[0], eave + 0.03, p[1]], [crown[i][0], height + 0.03, crown[i][1]]], 0.16, shade(tiles, 0.78)));   // its hips, capped
        if (more() < 0.85) { mesh.line(closed(ringAt(outline, eave - 0.05)), 0.11, gutter); lineOn(mesh, walls[0], 0.15, 0, 0.15, eave - 0.05, 0.07, 0.06, gutter); }   // a gutter round it
        if (Math.abs(area2(crown)) / 2 >= 6) houseRoof(mesh, seed, crown, height, topSkin);   // and on its top what a flat roof has
    } else { const flat = roofing(seed, context, 'flat', coated(coat, pick(r, ROOFS), 0.5)); flatAt = height; mesh.finish = flat.finish; mesh.polygon(ringAt(outline, height), flat.color); }
    mesh.finish = 0;
    if (flatAt !== null && type !== 'shed') houseRoof(mesh, seed, outline, flatAt, topSkin);
}
// What stands on a house's flat roof: an outdoor unit or two, the solar water heater so many houses in Japan have, a
// vent or two — a few things, not a plant room. Its own sequence, so that nothing else of the house changes for it.
function houseRoof(mesh, seed, poly, y, wall) {
    mesh.as(TAG.equipment, () => place(mesh, sequence(seed ^ 0x6d2b79f5), poly, y, { menu: MENUS.house, density: 0.14, wall, roof: SLAB }));
}
// What stands on a pitched roof — of a house, a minka, an apato: the things a small roof in Japan has on it, a few
// to a roof, as the city says (roofClutter; at 0 none but its aerial). Its own sequence, so that nothing else of the
// house changes for it.
//   slopes: each [e0, e1, r1, r2] — its eave from e0 to e1, and up from there to r2 → r1 at its top (as the roofs
//           above make them); ridge: [p, q], where it is highest; mast: where its aerial stands on that, if it has one.
//   old: an old house — the solar water heater (太陽熱温水器) on it the more often, the panels of a new one the less;
//   deck: a house of two storeys in a town, that may dry its washing on a deck on the roof (物干し台).
// The aerials of a town all look the one way, to the one transmitter; their dishes the one way too, to the satellite.
export const PITCHED = { aerial: 0.3, yagi: 0.75, dish: 0.3, heater: 0.3, panels: 0.22, snow: 0.35, vent: 0.5, deck: 0.14 };
const PITCHED_SEED = 0x2e5bd1a7, TRANSMITTER = [Math.cos(2.4), Math.sin(2.4)], SATELLITE = [Math.cos(0.75), Math.sin(0.75)], DISH = 0xe4e4df;
// A slope as a plane: P(x, y, lift) — x metres along its eave from e0, y up it from the eave, lift off it.
function planeOf([e0, e1, r1, r2]) {
    const L = Math.hypot(e1[0] - e0[0], e1[1] - e0[1], e1[2] - e0[2]) || 1, e = [(e1[0] - e0[0]) / L, (e1[1] - e0[1]) / L, (e1[2] - e0[2]) / L];
    const up = [(r1[0] + r2[0] - e0[0] - e1[0]) / 2, (r1[1] + r2[1] - e0[1] - e1[1]) / 2, (r1[2] + r2[2] - e0[2] - e1[2]) / 2], along = up[0] * e[0] + up[1] * e[1] + up[2] * e[2];
    const g0 = [up[0] - e[0] * along, up[1] - e[1] * along, up[2] - e[2] * along], D = Math.hypot(...g0) || 1, g = g0.map(v => v / D);
    let n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
    if (n[1] < 0) n = n.map(v => -v);
    return { L, D, e, g, n, P: (x, y, lift = 0) => [0, 1, 2].map(k => e0[k] + e[k] * x + g[k] * y + n[k] * lift) };
}
// Solar panels over the part s0…s1 along a slope, t0…t1 up it: in their rows, on rails a little off it.
function panels(mesh, { L, D, P }, s0, s1, t0, t1) {
    const x0 = L * s0, x1 = L * s1, y0 = D * t0, y1 = D * t1, cols = Math.max(1, Math.floor((x1 - x0) / 1.0)), rows = Math.max(1, Math.floor((y1 - y0) / 1.65));
    const w = (x1 - x0) / cols, h = (y1 - y0) / rows;
    mesh.as(TAG.equipment, () => {
        mesh.quad(P(x0 - 0.04, y0 - 0.04, 0.06), P(x1 + 0.04, y0 - 0.04, 0.06), P(x1 + 0.04, y1 + 0.04, 0.06), P(x0 - 0.04, y1 + 0.04, 0.06), SILVER);   // the frames, between them
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
            const a = x0 + i * w + 0.02, b = x0 + (i + 1) * w - 0.02, c = y0 + j * h + 0.02, d = y0 + (j + 1) * h - 0.02;
            mesh.quad(P(a, c, 0.12), P(b, c, 0.12), P(b, d, 0.12), P(a, d, 0.12), SOLAR);
        }
    });
}
function pitched(mesh, seed, slopes, ridge, { mast = null, old = false, deck = false, context = null } = {}) {
    const r = sequence(seed ^ PITCHED_SEED), much = Math.min(2, Math.max(0, (context?.settings?.roofClutter ?? 0.5) * 2)), chance = (p) => r() < p * much;
    const planes = slopes.map(planeOf), used = planes.map(() => []);   // used: what of each slope is taken, [x0, x1] along it
    const room = (k, wide) => {   // where along slope k something so wide can go, clear of what is there
        const { L } = planes[k];
        for (let tries = 0; tries < 6; tries++) {
            const x = range(r, 0.45, Math.max(0.45, L - 0.45 - wide));
            if (x + wide <= L - 0.4 && used[k].every(([a, b]) => x + wide + 0.3 <= a || x >= b + 0.3)) { used[k].push([x, x + wide]); return x; }
        }
        return null;
    };
    const [p, q] = ridge, top = (s) => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s, p[2] + (q[2] - p[2]) * s];
    // Its aerial: a mast on the ridge, the aerial of the digital channels on it (a boom of short elements, looking to the
    // transmitter) or the old one of crossed bars; a wire or two to hold it; and now and then a dish.
    if (!mast && chance(PITCHED.aerial)) mast = planes.length === 1 && planes[0].D > 1.6 ? planes[0].P(planes[0].L * range(r, 0.3, 0.7), planes[0].D - 0.8) : top(range(r, 0.25, 0.75));   // (on a roof that slopes one way, back from its high eave)
    if (mast) mesh.as(TAG.metal, () => {
        const high = range(r, 1.9, 3.1), y = mast[1], tip = y + high, along = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, d = [(q[0] - p[0]) / along, (q[2] - p[2]) / along];
        mesh.line([[mast[0], y - 0.2, mast[2]], [mast[0], tip, mast[2]]], 0.045, FRAME);
        const boom = (h, long, n) => {
            const f = [TRANSMITTER[0] + range(r, -0.08, 0.08), TRANSMITTER[1] + range(r, -0.08, 0.08)], s = [-f[1], f[0]], at = (o) => [mast[0] + f[0] * o, h, mast[2] + f[1] * o];
            mesh.line([at(-long * 0.35), at(long * 0.65)], 0.025, SILVER);
            for (let i = 0; i < n; i++) { const o = -long * 0.35 + (long * i) / (n - 1), w = i === 0 ? 0.32 : 0.24 - (0.1 * i) / n, c = at(o); mesh.line([[c[0] - s[0] * w, h, c[2] - s[1] * w], [c[0] + s[0] * w, h, c[2] + s[1] * w]], 0.012, SILVER); }
        };
        if (r() < PITCHED.yagi) { boom(tip - 0.12, range(r, 1.2, 1.8), 8 + Math.floor(r() * 6)); if (r() < 0.35) boom(tip - 0.75, range(r, 0.9, 1.3), 6); }
        else for (const h of [tip - 0.2, tip - 0.5]) mesh.line([[mast[0] - d[0] * 0.55, h, mast[2] - d[1] * 0.55], [mast[0] + d[0] * 0.55, h, mast[2] + d[1] * 0.55]], 0.02, FRAME);
        for (const way of [-1, 1]) if (r() < 0.6) {   // its stays, down to the ridge either way — no further than it goes
            const end = way < 0 ? p : q, o = Math.min(1.7, Math.hypot(end[0] - mast[0], end[2] - mast[2]) - 0.15);
            if (o > 0.4) mesh.line([[mast[0], tip - 0.6, mast[2]], [mast[0] + d[0] * way * o, y - 0.25, mast[2] + d[1] * way * o]], 0.008, FRAME);
        }
        if (chance(PITCHED.dish)) {   // a dish on an arm off the mast, tilted up to the satellite
            const h = y + range(r, 0.6, 1.1), f = [SATELLITE[0], 0.55, SATELLITE[1]], fl = Math.hypot(...f), F = f.map(v => v / fl), c = [mast[0] + SATELLITE[0] * 0.32, h, mast[2] + SATELLITE[1] * 0.32];
            const side = [-SATELLITE[1], 0, SATELLITE[0]], upw = [F[1] * side[2] - F[2] * side[1], F[2] * side[0] - F[0] * side[2], F[0] * side[1] - F[1] * side[0]], R = range(r, 0.2, 0.27);
            const ring = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; ring.push([0, 1, 2].map(k => c[k] + side[k] * Math.cos(a) * R + upw[k] * Math.sin(a) * R)); }
            mesh.line([[mast[0], h - 0.05, mast[2]], c], 0.03, FRAME);
            mesh.fan([c[0] - F[0] * 0.06, c[1] - F[1] * 0.06, c[2] - F[2] * 0.06], ring, DISH);
            mesh.fan([c[0] - F[0] * 0.03, c[1] - F[1] * 0.03, c[2] - F[2] * 0.03], [...ring].reverse(), shade(DISH, 0.85));
            mesh.line([c, [c[0] + F[0] * 0.3, c[1] + F[1] * 0.3, c[2] + F[2] * 0.3]], 0.02, FRAME);   // the arm of its horn
        }
    });
    if (!planes.length) return;
    const one = () => Math.floor(r() * planes.length);
    // The solar water heater of an old house — its dark panel a little steeper than the roof, its white tank along the top;
    // or panels on a new one.
    const heat = chance(PITCHED.heater * (old ? 1.4 : 0.6)), lit = chance(PITCHED.panels * (old ? 0.4 : 1.2));
    if (heat) {
        const k = one(), pl = planes[k], { D, P } = pl, x = pl.D >= 2.4 ? room(k, 2.1) : null;
        if (x !== null) mesh.as(TAG.equipment, () => {
            const ya = Math.max(0.35, D * 0.3), yb = Math.min(D - 0.6, ya + 1.25), x1 = x + 2.1;
            mesh.quad(P(x, ya, 0.15), P(x1, ya, 0.15), P(x1, yb, 0.45), P(x, yb, 0.45), SOLAR);
            mesh.quad(P(x, yb, 0.42), P(x1, yb, 0.42), P(x1, ya, 0.12), P(x, ya, 0.12), FRAME);   // (its back: a little under it, not in it)
            const c = P(x + 1.05, yb + 0.2, 0.62);
            mesh.box([c[0], c[2]], [pl.e[0], pl.e[2]].map(v => v / (Math.hypot(pl.e[0], pl.e[2]) || 1)), 1.08, 0.2, c[1] - 0.2, c[1] + 0.2, TANK);
            for (const at of [x + 0.15, x1 - 0.15]) { mesh.line([P(at, ya, 0), P(at, ya, 0.15)], 0.04, FRAME); mesh.line([P(at, yb, 0), P(at, yb, 0.45)], 0.04, FRAME); mesh.line([P(at, yb + 0.2, 0), [P(at, yb + 0.2, 0)[0], c[1] - 0.2, P(at, yb + 0.2, 0)[2]]], 0.04, FRAME); }
        });
    }
    if (lit && !(heat && planes.length < 2)) {
        const k = heat && planes.length > 1 ? (used[0].length ? 1 : 0) : one(), pl = planes[k], wide = Math.min(pl.L - 1, range(r, 3, 7));
        const x = pl.D >= 2.2 && wide >= 2 ? room(k, wide) : null;
        if (x !== null) panels(mesh, pl, x / pl.L, (x + wide) / pl.L, 0.18, Math.min(0.85, 0.18 + range(r, 3.3, 5) / pl.D));
    }
    // A pipe or two through it, capped: the flue of the bath's boiler, a drain's vent.
    for (let n = 0, most = 1 + (r() < 0.3 ? 1 : 0); n < most; n++) if (chance(PITCHED.vent)) {
        const k = one(), pl = planes[k], x = room(k, 0.3);
        if (x === null) continue;
        const b = pl.P(x + 0.15, pl.D * range(r, 0.55, 0.8)), tall = range(r, 0.5, 0.9);
        mesh.as(TAG.metal, () => { mesh.line([[b[0], b[1] - 0.1, b[2]], [b[0], b[1] + tall, b[2]]], 0.09, SILVER); mesh.line([[b[0], b[1] + tall - 0.04, b[2]], [b[0], b[1] + tall + 0.08, b[2]]], 0.2, FRAME); });
    }
    // Snow stops along the eaves: a rail a little up each slope, that the snow does not slide off onto the street.
    if (chance(PITCHED.snow)) mesh.as(TAG.metal, () => {
        const rows = r() < 0.3 ? 2 : 1;
        for (const { L, D, P } of planes) for (let i = 0; i < rows; i++) { const y = Math.min(D * 0.5, 0.45 + i * 0.9); mesh.line([P(0.2, y, 0.07), P(L - 0.2, y, 0.07)], 0.035, FRAME); }
    });
    // A deck to dry the washing on, out over the roof on its posts: its floor level with the ridge or a little under it, a rail
    // round it, poles across it, and now and then the washing on them.
    if (deck && chance(PITCHED.deck)) {
        const k = one(), pl = planes[k], { D, P } = pl, wide = 2.6, x = D >= 2.8 ? room(k, wide) : null;
        if (x !== null) mesh.as(TAG.metal, () => {
            const ya = D * 0.3, yb = D * 0.95, floor = P(x, yb)[1] + 0.25, flat = (p) => [p[0], floor, p[2]];
            const corners = [P(x, ya), P(x + wide, ya), P(x + wide, yb), P(x, yb)], plan = corners.map(flat), mid = [(plan[0][0] + plan[2][0]) / 2, (plan[0][2] + plan[2][2]) / 2];
            const e2 = [pl.e[0], pl.e[2]].map(v => v / (Math.hypot(pl.e[0], pl.e[2]) || 1)), deep = Math.hypot(plan[3][0] - plan[0][0], plan[3][2] - plan[0][2]) / 2;
            mesh.box(mid, e2, wide / 2, deep, floor - 0.06, floor, SILVER, shade(SILVER, 0.82));
            for (const c of corners) mesh.line([c, flat(c)], 0.05, SILVER);
            const rail = plan.map(p => [p[0], floor + 0.95, p[2]]);
            mesh.line([...rail, rail[0]], 0.035, SILVER);
            for (const c of [plan[0], plan[1]]) mesh.line([c, [c[0], floor + 1.6, c[2]]], 0.04, SILVER);
            const poles = [0.35, 0.7].map(s => { const a = bz.lerp(plan[0], plan[3], s), b = bz.lerp(plan[1], plan[2], s); return [[a[0], floor + 1.55, a[2]], [b[0], floor + 1.55, b[2]]]; });
            for (const [a, b] of poles) mesh.line([a, b], 0.03, SILVER);
            if (r() < 0.6) mesh.as(TAG.fabric, () => {   // the washing
                const [a, b] = poles[r() < 0.5 ? 0 : 1], n = 2 + Math.floor(r() * 4);
                for (let i = 0; i < n; i++) {
                    const s0 = 0.08 + (i / n) * 0.84, s1 = s0 + 0.84 / n - 0.05, c0 = bz.lerp(a, b, s0), c1 = bz.lerp(a, b, s1), hang = range(r, 0.45, 0.85);
                    const cloth = pick(r, LAUNDRY);
                    mesh.quad([c0[0], c0[1] - hang, c0[2]], [c1[0], c1[1] - hang, c1[2]], c1, c0, cloth);
                    mesh.quad(c0, c1, [c1[0], c1[1] - hang, c1[2]], [c0[0], c0[1] - hang, c0[2]], cloth);
                }
            });
        });
    }
}

// The joints of a house's cladding over one storey of a wall, ya to yb (CLAD): lines across it or up it, a little
// darker than its face — or lighter, on a dark one — stopping at its openings (spans: from y0 to y1, unless a span
// says otherwise).
function joints(mesh, w, ya, yb, spans, y0, y1, { way, pitch, width, dark }, color) {
    const grey = (((color >> 16) & 255) + ((color >> 8) & 255) + (color & 255)) / 3, line = shade(color, grey < 90 ? 1.45 : dark), o = 0.02;
    const gap = (s) => [Math.max(ya, s.y0 ?? y0) - 0.04, Math.min(yb, s.y1 ?? y1) + 0.04];
    if (way === 'across') {
        for (let y = ya + pitch; y < yb - 0.05; y += pitch) {
            const cut = spans.filter(s => { const [g0, g1] = gap(s); return y > g0 && y < g1; }).map(s => [s[0] - 0.04, s[1] + 0.04]).sort((p, q) => p[0] - q[0]);
            let from = 0;
            for (const [a, b] of [...cut, [w.len, w.len]]) { if (a - from > 0.08) band(mesh, w, from, a, y - width / 2, y + width / 2, line, o); from = Math.max(from, b); }
        }
    } else {
        for (let u = pitch / 2; u < w.len - 0.05; u += pitch) {
            const cut = spans.filter(s => u > s[0] - 0.04 && u < s[1] + 0.04).map(gap).sort((p, q) => p[0] - q[0]);
            let from = ya;
            for (const [a, b] of [...cut, [yb, yb]]) { if (a - from > 0.08) band(mesh, w, u - width / 2, u + width / 2, from, a, line, o); from = Math.max(from, b); }
        }
    }
}

// How old the low buildings of a city are, as its document says (age, in settings.js): −1 new … 0 as ever … 1 old.
const oldOf = (context) => ((context?.settings?.age ?? 0.5) - 0.5) * 2;
// The eras houses are drawn from, by that: an old city's are of the sixties and the eighties, a new one's of this century.
const erasBy = (old) => !old ? HOUSE_ERAS : old > 0 ? [['60s', 14 * (1 + 12 * old)], ['80s', 34 * (1 + 1.5 * old)], ['00s', 32 * (1 - 0.9 * old)], ['20s', 20 * (1 - 0.95 * old)]]
    : [['60s', 14 * (1 + old)], ['80s', 34 * (1 + 0.7 * old)], ['00s', 32], ['20s', 20 * (1 - 1.5 * old)]];

// An old wooden block of flats of two storeys (木賃アパート), as they were built from the fifties to the seventies. Of
// the houses on a lot long enough for a row of rooms some are one — the more, the older the city is said to be (the
// document's age): one in five as ever, most of them in an old city, none in a new one. Asked of a sequence of its
// own (APATO), so that the houses that are not one are as they were.
//   - it is clad in corrugated sheet painted brown, in dark boards or in mortar, under a low gable of sheet metal or
//     of tiles;
//   - along one long side — the street's, where it has one — the doors of its flats open onto the ground below and a
//     gallery above: a floor on steel posts, a rail of bars or sheets, a lean-to roof over it, and a steel stair up
//     to it along its front, or one from either end. By every door a small window over the sink, the meter, a lamp;
//     and out there the washing machine, a pot, washing over the rail;
//   - on the other side every flat has its large window — upstairs behind a rail to lean on, a futon aired over it
//     or the washing on a pole under the eave — and its condenser at the foot of the wall;
//   - where the lot is deep enough there is a strip of yard on that side behind a wall of blocks, a fence of boards
//     on it.
// A low one has one storey (長屋, a row of rooms): no gallery and no stair, the doors under the lean-to roof.
// It stands inside its lot: the gallery and the stairs are in from the lot's edge, the house behind them.
const APATO = 0x0a9a7007, APATO_SHARE = 0.2, APATO_MOST = 0.3;
const APATO_TWO = 5, APATO_DEEP = 7.5;   // metres: from this height it has two storeys; and no deeper than this from front to back — the rest of a deep lot is its yard
const APATO_SHEET = [0x6a4a3c, 0x5c4034, 0x7a5a48, 0x4f3d35, 0x70685a, 0x7d8a80, 0x77838a, 0x8a6a52];   // corrugated sheet, painted — brown above all
const APATO_MORTAR = [0xcfc8b8, 0xb9ad9a, 0x9a8f80, 0xa8a294, 0xc4b8a0];
const APATO_STEEL = [0x6b3f30, 0x7a4a38, 0x4a3a34, 0x3f4a4a, 0x55616a, 0x8a8f8c];   // the paint of its stair and its rails, and the rust under it
const APATO_ROOFS = [0x3a3d40, 0x4a4e52, 0x5b544c, 0x4a5a66, 0x5f6f6a, 0x7a4a3a, 0x6a6d6c];
const APATO_DOORS = [0x5a4636, 0x7d6450, 0x8a7a66, 0x6b5444, 0x8f969a, 0x4d5a66, 0xb5b8b6, 0xb0553c];
const apatoShare = (context) => { const old = oldOf(context); return old <= 0 ? APATO_SHARE * (1 + old) : APATO_SHARE + (APATO_MOST - APATO_SHARE) * old; };
const apatoOf = (spec, context) => spec.kind === 'house' && spec.box.rect && spec.outline.length === 4 && spec.box.long >= 9.5 && spec.box.short >= (spec.height < APATO_TWO ? 4.6 : 5.6) && spec.box.short <= 14
    && spec.height >= 3.2 && spec.height <= 8.8 && sequence(spec.seed ^ APATO)() < apatoShare(context);
function apato(mesh, { id, outline, seed, height, box }, context) {
    const s = sequence(seed ^ APATO), det = sequence(seed ^ APATO ^ DETAIL), xz = (p) => [p[0], p[2]];
    s();   // (the one that said it is one)
    // The lot's two long walls: the gallery is along the one on the street, if either is — else along either.
    const lot = wallsOf(outline), k = Math.abs(lot[0].dir[0] * box.axis[0] + lot[0].dir[1] * box.axis[1]) > 0.7 ? 0 : 1, front = frontOf(lot, context);
    const gi = front % 2 === k ? front : k + (s() < 0.5 ? 0 : 2);
    const floors = height < APATO_TWO ? 1 : 2, G = 1, T = 0.85, D = floors === 2 ? G + T + 0.05 : G;   // how deep the gallery, the stair, and both
    const Y = Math.max(box.short >= 8.2 && s() < 0.7 ? 0.9 : 0, box.short - D - APATO_DEEP);        // …and the yard behind
    const inward = (w, d) => [[w.p[0] - w.out[0] * d, w.p[1] - w.out[1] * d], [w.q[0] - w.out[0] * d, w.q[1] - w.out[1] * d]];
    const body = outline.map(p => [...p]);
    [body[gi], body[(gi + 1) % 4]] = inward(lot[gi], D);
    [body[(gi + 2) % 4], body[(gi + 3) % 4]] = inward(lot[(gi + 2) % 4], Y);
    const walls = wallsOf(body), gw = walls[gi], bw = walls[(gi + 2) % 4], L = gw.len, deep = box.short - D - Y;
    // A low roof — but no storey higher than 3.1 m under it: what is over that is roof.
    const pitch = (deep / 2) * Math.tan(range(s, 0.28, 0.42)), rise = Math.max(0.45, Math.min(pitch, height - (floors === 2 ? 4.7 : 2.45)), height - 3.1 * floors), eave = height - rise, fh = eave / floors;
    const n = Math.max(2, Math.round(L / range(s, 3.3, 4.2))), each = L / n;   // its flats, side by side
    const clad = weighted(s, [['corrugated', 5], ['boards', 3.5], ['mortar', 1.5]]);
    const skin = clad === 'corrugated' ? pick(s, APATO_SHEET) : clad === 'boards' ? pick(s, CLAD.boards.colors) : pick(s, APATO_MORTAR);
    const look = clad === 'mortar' ? null : clad === 'boards' ? { ...CLAD.boards, way: s() < 0.6 ? 'up' : 'across' } : { ...CLAD.corrugated, pitch: 0.3 };
    const finish = FINISH[CLAD[clad].finish], steel = pick(s, APATO_STEEL), glass = pick(s, GLASS), jamb = pick(s, [SILVER, SILVER, 0x6b5444, 0xf0ede6]);
    const doorColor = pick(s, APATO_DOORS), wooden = HOUSE_DOORS.wood.includes(doorColor), lit = paneSeeds(seed), lamp = pick(s, GLOW.gallery);
    const tiled = s() < 0.3 + 0.6 * Math.max(0, oldOf(context)), roofWas = tiled ? pick(s, HOUSE_ROOFS) : pick(s, APATO_ROOFS), sheet = tiled ? pick(s, APATO_ROOFS) : roofWas, roofed = roofing(seed, context, tiled ? 'tiles' : 'sheet', roofWas), roofColor = roofed.color;   // (in an old city most of them under tiles)
    const windowed = { depth: 0.08, jamb, sill: null, bars: 1, tone: () => det() < 0.75 ? glass : pick(det, BLINDS), seed: () => lit(0.4) };
    const doorTop = Math.min(1.95, fh - 0.3), winTop = Math.min(fh - 0.3, 1.95);
    // Where along the gallery's wall the door of flat j is, and the small window over its sink: every other flat the other way round.
    const doorOf = (j) => j % 2 ? [(j + 1) * each - 1.2, (j + 1) * each - 0.4] : [j * each + 0.4, j * each + 1.2];
    const sinkOf = (j) => j % 2 ? [(j + 1) * each - 2.5, (j + 1) * each - 1.6] : [j * each + 1.6, j * each + 2.5];
    const windowOf = (j) => { const c = (j + 0.5) * each, half = Math.min(0.9, each / 2 - 0.5); return [c - half, c + half]; };   // the large one, on the other side

    mesh.mat = TAG.wall; mesh.use = USE.flat;
    for (const w of walls) for (let f = 0; f < floors; f++) {
        const y = f * fh, spans = [];
        mesh.storey = f;
        if (w === gw) for (let j = 0; j < n; j++) {
            const [d0, d1] = doorOf(j), [k0, k1] = sinkOf(j);
            const door = Object.assign([d0, d1, 1], { y0: y + 0.03, y1: y + doorTop, depth: 0.07, inside: (a, b, ya, yb, depth) => {   // the leaf, and its handle
                mesh.as(wooden ? TAG.wood : TAG.metal, () => mesh.quad(on(w, a, ya, -depth), on(w, b, ya, -depth), on(w, b, yb, -depth), on(w, a, yb, -depth), doorColor));
                const hu = j % 2 ? a + 0.1 : b - 0.1;
                mesh.line([on(w, hu, ya + 0.95, 0.04 - depth), on(w, hu, ya + 1.1, 0.04 - depth)], 0.03, SILVER);
            } });
            const sink = Object.assign([k0, k1, 1], { y0: y + 1.05, y1: y + winTop });
            spans.push(...(j % 2 ? [sink, door] : [door, sink]));
        } else if (w === bw) for (let j = 0; j < n; j++) spans.push(Object.assign([...windowOf(j), 2], { y0: y + (f ? 0.75 : 0.15), y1: y + winTop }));
        else if (w.len >= 3 && det() < 0.55) spans.push(Object.assign([w.len / 2 - 0.45, w.len / 2 + 0.45, 1], { y0: y + 1, y1: y + winTop }));   // an end: a window, or none
        const holes = { ...windowed, y0: y + 0.9, y1: y + winTop, spans };
        mesh.finish = finish;
        storeyWall(mesh, w, y, y + fh, skin, holes);
        if (look) joints(mesh, w, y, y + fh, spans, holes.y0, holes.y1, look, skin);
    }
    mesh.finish = 0;
    lineOn(mesh, bw, 0.15, 0, 0.15, eave, 0.06, 0.07, SILVER);   // a downpipe from the gutter

    // The gallery along the upper flats and the ground under it; its posts, up to the roof over it (from yl0 at the wall down to yl1, lo out).
    const rail = fh + 1.05, yl0 = eave - 0.06, yl1 = yl0 - 0.3, lo = G + 0.3, o = G - 0.04;
    mesh.as(TAG.concrete, () => {
        mesh.quad(on(gw, 0, 0.04, D), on(gw, L, 0.04, D), on(gw, L, 0.04), on(gw, 0, 0.04), STEP);   // paved, under it and under the stairs
        band(mesh, gw, 0, L, 0, 0.04, STEP, D);
        if (floors < 2) return;
        mesh.quad(on(gw, 0, fh, G), on(gw, L, fh, G), on(gw, L, fh), on(gw, 0, fh), PAVING);         // its floor
        mesh.quad(on(gw, 0, fh - 0.1), on(gw, L, fh - 0.1), on(gw, L, fh - 0.1, G), on(gw, 0, fh - 0.1, G), SOFFIT);
    });
    // The stairs: [where its foot is, which way it climbs]. A flight of plates between two strings, a landing at its head level with the gallery.
    const N = Math.max(10, Math.round(fh / 0.2)), riser = fh / N, tread = 0.25, run = (N - 1) * tread, land = 0.95;
    const two = L >= 2 * (run + land) + 2.4 && s() < 0.6, fromLeft = s() < 0.5;
    const stairs = floors < 2 ? [] : two ? [[0.25, 1], [L - 0.25, -1]] : [fromLeft ? [0.25, 1] : [L - 0.25, -1]];
    const gaps = stairs.map(([u, way]) => { const a = u + way * run, b = a + way * land; return [Math.min(a, b), Math.max(a, b)]; }).sort((p, q) => p[0] - q[0]);   // where the rail is open for them
    mesh.as(TAG.metal, () => {
        if (floors === 2) {
            band(mesh, gw, 0, L, fh - 0.14, fh + 0.02, steel, G);   // the steel the floor lies on
            mesh.quad(on(gw, 0, fh - 0.14), on(gw, 0, fh - 0.14, G), on(gw, 0, fh + 0.02, G), on(gw, 0, fh + 0.02), steel);
            mesh.quad(on(gw, L, fh - 0.14, G), on(gw, L, fh - 0.14), on(gw, L, fh + 0.02), on(gw, L, fh + 0.02, G), steel);
        }
        for (let j = 0; j <= n; j++) { const u = Math.min(L - 0.06, Math.max(0.06, j * each)); mesh.line([on(gw, u, 0, o), on(gw, u, yl0 + ((yl1 - yl0) * o) / lo, o)], 0.09, steel); }
        const o0 = G + 0.05, o1 = D;
        for (const [u, way] of stairs) {
            const at = (i) => u + way * i * tread, top = at(N - 1), end = top + way * land;
            for (let i = 1; i < N; i++) { const a = Math.min(at(i - 1), at(i)), b = Math.max(at(i - 1), at(i)); mesh.quad(on(gw, a, i * riser, o1), on(gw, b, i * riser, o1), on(gw, b, i * riser, o0), on(gw, a, i * riser, o0), steel); }
            mesh.quad(on(gw, Math.min(top, end), fh, o1), on(gw, Math.max(top, end), fh, o1), on(gw, Math.max(top, end), fh, G), on(gw, Math.min(top, end), fh, G), steel);
            for (const out of [o0, o1]) {
                mesh.line([on(gw, u, 0.02, out), on(gw, top, fh - riser, out)], 0.14, shade(steel, 0.85));   // a string
                mesh.line([on(gw, u, 0.95, out), on(gw, top, fh + 0.95 - riser, out), ...(out === o1 ? [on(gw, end, fh + 0.95, out), on(gw, end, fh + 0.95, G)] : [])], 0.05, steel);   // a handrail — the outer one on round the landing
                for (let i = 0; i < N; i += 3) mesh.line([on(gw, at(i), i * riser, out), on(gw, at(i), i * riser + 0.95, out)], 0.04, steel);
            }
            mesh.line([on(gw, u, 0.5, o1), on(gw, top, fh + 0.5 - riser, o1), on(gw, end, fh + 0.5, o1), on(gw, end, fh + 0.5, G)], 0.03, steel);
            for (const e of [top, end]) mesh.line([on(gw, e, 0, o1), on(gw, e, fh + 0.95, o1)], 0.08, steel);   // the posts under the landing
        }
        // The gallery's rail, open where a stair comes up: of bars, or of sheets.
        const sheets = s() < 0.3, panels = pick(s, GALLERY_PANELS);
        let from = 0;
        for (const [a, b] of floors === 2 ? [...gaps, [L, L]] : []) {
            if (a - from > 0.3) {
                mesh.line([on(gw, from, rail, o), on(gw, a, rail, o)], 0.05, steel);
                mesh.line([on(gw, from, fh + 0.12, o), on(gw, a, fh + 0.12, o)], 0.04, steel);
                if (sheets) band(mesh, gw, from + 0.04, a - 0.04, fh + 0.14, rail - 0.04, panels, o);
                else for (let m = Math.max(1, Math.round((a - from) / 0.28)), i = 0; i <= m; i++) { const at = from + ((a - from) * i) / m; mesh.line([on(gw, at, fh + 0.12, o), on(gw, at, rail, o)], 0.025, steel); }
            }
            from = Math.max(from, b);
        }
        if (floors === 2) for (const u of [0.03, L - 0.03]) for (const y of [rail, fh + 0.55, fh + 0.12]) mesh.line([on(gw, u, y, 0.03), on(gw, u, y, o)], y === rail ? 0.05 : 0.03, steel);   // and across its ends
        mesh.line([on(gw, -0.15, yl1 - 0.07, lo + 0.05), on(gw, L + 0.15, yl1 - 0.07, lo + 0.05)], 0.1, SILVER);   // the gutter of the roof over it
    });
    mesh.as(TAG.roof, () => {   // the roof over the gallery: a sheet leaning out from under the eave
        mesh.finish = FINISH.sheet;
        mesh.quad(on(gw, -0.15, yl1, lo), on(gw, L + 0.15, yl1, lo), on(gw, L + 0.15, yl0), on(gw, -0.15, yl0), sheet);
        mesh.quad(on(gw, -0.15, yl0 - 0.04), on(gw, L + 0.15, yl0 - 0.04), on(gw, L + 0.15, yl1 - 0.04, lo), on(gw, -0.15, yl1 - 0.04, lo), shade(sheet, 0.7));
        band(mesh, gw, -0.15, L + 0.15, yl1 - 0.04, yl1, shade(sheet, 0.8), lo);
        mesh.finish = 0;
    });
    // What every flat has by its door: a lamp, its meter — and what it keeps out there: the washing machine under the
    // window, a pot, and upstairs the washing over the rail.
    const meter = pick(det, BOXES);
    for (let f = 0; f < floors; f++) for (let j = 0; j < n; j++) {
        const y = f * fh, [d0, d1] = doorOf(j), [k0, k1] = sinkOf(j);
        if (det() < 0.8) mesh.light(on(gw, (d0 + d1) / 2, y + Math.min(fh - 0.12, doorTop + 0.2), 0.12), [gw.out[0], 0, gw.out[1]], [0, 1, 0], 0.2, 0.2, lamp, LIGHT.gallery);
        mesh.as(TAG.fittings, () => pier(mesh, gw, j % 2 ? d0 - 0.2 : d1 + 0.2, 0.11, y + 1.25, y + 1.55, 0.09, meter));
        if (det() < 0.45) mesh.as(TAG.equipment, () => mesh.box(xz(on(gw, (k0 + k1) / 2, 0, 0.32)), gw.dir, 0.3, 0.28, y + 0.03, y + 0.88, 0xe6e4dc, 0xd4d2ca));
        if (det() < 0.3) mesh.as(TAG.green, () => mesh.unit(xz(on(gw, j % 2 ? d1 + 0.2 : d0 - 0.2, 0, 0.2)), gw.dir, 0.15, 0.15, y + 0.03, y + 0.5, pick(det, POTS), false));
        if (f && det() < 0.4) {
            const wide = range(det, 0.6, 1.3), u = j * each + range(det, 0.2, Math.max(0.2, each - 0.2 - wide)), drop = range(det, 0.45, 0.75), cloth = pick(det, det() < 0.5 ? FUTONS : LAUNDRY);
            if (gaps.every(([a, b]) => u + wide < a - 0.1 || u > b + 0.1)) mesh.as(TAG.fabric, () => {
                band(mesh, gw, u, u + wide, rail - drop, rail + 0.02, cloth, G);
                mesh.quad(on(gw, u, rail + 0.02, G), on(gw, u + wide, rail + 0.02, G), on(gw, u + wide, rail + 0.02, G - 0.09), on(gw, u, rail + 0.02, G - 0.09), cloth);
                mesh.quad(on(gw, u + wide, rail - drop * 0.6, G - 0.09), on(gw, u, rail - drop * 0.6, G - 0.09), on(gw, u, rail + 0.02, G - 0.09), on(gw, u + wide, rail + 0.02, G - 0.09), cloth);
            });
        }
    }
    // The other side: upstairs a rail before every window, a futon over it or the washing on a pole under the eave; a condenser at the foot of the wall.
    for (let j = 0; j < n; j++) {
        const [u0, u1] = windowOf(j), a = u0 - 0.1, b = u1 + 0.1, y = fh + 0.75, what = det();
        if (floors === 2) mesh.as(TAG.metal, () => {
            for (const up of [0.05, 0.6]) mesh.line([on(bw, a, y + up, 0.02), on(bw, a, y + up, 0.3), on(bw, b, y + up, 0.3), on(bw, b, y + up, 0.02)], up > 0.3 ? 0.04 : 0.03, steel);
            for (let i = 0; i <= 6; i++) { const u = a + ((b - a) * i) / 6; mesh.line([on(bw, u, y + 0.05, 0.3), on(bw, u, y + 0.6, 0.3)], 0.025, steel); }
        });
        if (what < 0.3 && floors === 2) mesh.as(TAG.fabric, () => {
            const wide = Math.min(b - a - 0.2, range(det, 1, 1.4)), u = range(det, a + 0.1, b - 0.1 - wide), cloth = pick(det, FUTONS), top = y + 0.63;
            band(mesh, bw, u, u + wide, top - 0.6, top, cloth, 0.33);
            mesh.quad(on(bw, u, top, 0.33), on(bw, u + wide, top, 0.33), on(bw, u + wide, top, 0.12), on(bw, u, top, 0.12), cloth);
        });
        else if (what < 0.7) {
            const yp = eave - 0.22;
            mesh.line([on(bw, a - 0.1, yp, 0.5), on(bw, b + 0.1, yp, 0.5)], 0.03, SILVER);
            for (const u of [a, b]) mesh.line([on(bw, u, yp, 0), on(bw, u, yp, 0.52)], 0.03, steel);
            for (let u = a + range(det, 0.05, 0.4); u < b - 0.35;) {
                const wide = Math.min(b - u, range(det, 0.3, 0.75)), drop = range(det, 0.4, 0.95), cloth = pick(det, LAUNDRY), at = u;
                mesh.as(TAG.fabric, () => mesh.quad(on(bw, at, yp - drop, 0.5), on(bw, at + wide, yp - drop, 0.5), on(bw, at + wide, yp, 0.5), on(bw, at, yp, 0.5), cloth));
                u += wide + range(det, 0.06, 0.4);
            }
        }
        if (det() < 0.6) mesh.as(TAG.equipment, () => mesh.unit(xz(on(bw, j * each + 0.42, 0, 0.26)), bw.dir, 0.36, 0.15, 0.05, 0.65, PLANT));
    }
    // The yard behind: a wall of blocks along the lot's edge and back to the house at either end, a fence of boards on it.
    if (Y) {
        const ow = lot[(gi + 2) % 4], tall = range(s, 0.9, 1.3), blocks = pick(s, FENCES), boards = s() < 0.75 ? pick(s, CLAD.boards.colors) : null;
        for (const [p, q] of [[on(ow, 0, 0, -0.07), on(ow, ow.len, 0, -0.07)], [on(ow, 0.07, 0, -0.14), on(ow, 0.07, 0, -Y)], [on(ow, ow.len - 0.07, 0, -0.14), on(ow, ow.len - 0.07, 0, -Y)]]) {
            const long = Math.hypot(q[0] - p[0], q[2] - p[2]), axis = [(q[0] - p[0]) / long, (q[2] - p[2]) / long], c = [(p[0] + q[0]) / 2, (p[2] + q[2]) / 2];
            mesh.as(TAG.concrete, () => mesh.box(c, axis, long / 2, 0.07, 0, tall, blocks, shade(blocks, 1.06)));
            if (boards) mesh.as(TAG.wood, () => { mesh.finish = FINISH.boards; mesh.box(c, axis, long / 2, 0.02, tall, tall + 0.75, boards); mesh.finish = 0; });
        }
    }

    // The roof: a low gable along the house, close over the gallery's own roof on that side.
    mesh.mat = TAG.roof;
    const [a, b, c, d] = [0, 1, 2, 3].map(i => body[(gi + i) % 4]), u = gw.dir, outAB = gw.out, outCD = bw.out;   // a → b along the gallery, c → d along the other side
    const m1 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], m2 = [(d[0] + a[0]) / 2, (d[1] + a[1]) / 2];
    const e = { ...eavesOf(id, context, [a, b, c, d], u, 0.45, 0.35), ab: 0.12 }, dropOf = (over) => (over * rise) / (deep / 2), thick = tiled ? 0.12 : 0.07;
    const eaveAt = (p, along, end, out, over) => [p[0] + u[0] * along * end + out[0] * over, eave - dropOf(over), p[1] + u[1] * along * end + out[1] * over];
    const ridge1 = [m1[0] + u[0] * e.b, height, m1[1] + u[1] * e.b], ridge2 = [m2[0] - u[0] * e.a, height, m2[1] - u[1] * e.a];
    const slopes = [[eaveAt(a, -1, e.a, outAB, e.ab), eaveAt(b, 1, e.b, outAB, e.ab), ridge1, ridge2], [eaveAt(c, 1, e.b, outCD, e.cd), eaveAt(d, -1, e.a, outCD, e.cd), ridge2, ridge1]];
    const low = (p) => [p[0], p[1] - thick, p[2]];
    mesh.finish = roofed.finish;
    for (const [e0, e1, r1, r2] of slopes) {   // each slope as thick as what it is of: its eave and its two verges, and under it
        mesh.quad(e0, e1, r1, r2, roofColor);
        for (const [p, q] of [[e0, e1], [e1, r1], [r2, e0]]) mesh.quad(q, p, low(p), low(q), shade(roofColor, 0.8));
    }
    mesh.finish = finish;
    for (const [e0, e1, r1, r2] of slopes) mesh.quad(low(r2), low(r1), low(e1), low(e0), SOFFIT);
    mesh.as(TAG.wall, () => {
        mesh.tri([b[0], eave, b[1]], [c[0], eave, c[1]], [m1[0], height, m1[1]], skin);
        mesh.tri([d[0], eave, d[1]], [a[0], eave, a[1]], [m2[0], height, m2[1]], skin);
    });
    mesh.finish = 0;
    let mast = null;
    if (s() < 0.5) mast = [(m1[0] + m2[0]) / 2 + u[0] * range(s, -2, 2), height, (m1[1] + m2[1]) / 2 + u[1] * range(s, -2, 2)];   // a television aerial on the ridge
    pitched(mesh, seed, slopes, [ridge1, ridge2], { mast, old: true, context });
}

// An old house of a village, or of the back streets of a town (古民家, 町家, 長屋): of timber, as they were built before
// the war and for a while after it. Of the houses on a plain lot some are one — the more, the older the city is said
// to be (the document's age): one in eight as ever, nearly all of them in an old city, none in a new one. Asked of a
// sequence of its own (MINKA), so that the houses that are not one are as they were.
//   - its frame shows: posts a bay apart (some 1.8 m) and beams at every floor, dark; between them weathered
//     boards, or plaster, or boards below and plaster above — and often one side under corrugated sheet, rusting;
//     or all of it is under sheet, rusted or painted pale, patched storey by storey;
//   - along its front, over the ground floor, a small roof of its own (庇) on brackets, of tiles or of sheet;
//   - under that, bay by bay: the way in — a sliding door of slats over frosted glass — a window behind a lattice,
//     sliding doors of glass, doors of boards, plain wall; and on a wide one a place for the car, open, behind
//     doors of boards or behind a shutter of steel;
//   - a long one is as often a row of houses under one roof (長屋), a door to each;
//   - one in four is a shop: glass along its front, a curtain over the way in, its name on a board of wood standing
//     on the small roof, and that roof now and then an awning of canvas;
//   - upstairs is as often narrower than the ground floor, its front wall a metre or so back and the small roof
//     over all that is before it — a house is not a box;
//   - upstairs, low: windows behind a rail, or behind slats, or with the box their shutters slide into beside
//     them — and some with those shutters of boards drawn across; a blind of reeds over some;
//   - or, upstairs, a deck of wood out over the small roof to dry the washing on (物干し), a rail of slats or of
//     boards round it, glass doors onto it;
//   - a gable of tiles along the street, its eaves deep on beams that reach out under them, its ridge capped and
//     ended — or of painted sheet;
//   - and what gathers round it: pots along the front, a bench, a lamp and the letterbox by the door, the meter, the
//     condensers and the gas bottles by the walls, washing under the eave at the back.
// Not every one the same shape (each by a number of its own, so that nothing else of it changes for it — MINKA_FORMS):
//   - its gable to the street (妻入り), the gable white over a tie beam, a post up the middle of it, braces;
//   - a large one hipped below a small gable at either end (入母屋); others hipped all round (寄棟); others under a
//     roof that slopes one way, low, down to the street or to the back (片流れ), the wall at its high side up to it;
//   - at the back a lower part of one storey under a roof of its own that leans on the house (下屋);
//   - now and then a lookout on its ridge (望楼): a small room of windows under its own little hipped roof;
//   - upstairs, its front clad in corrugated sheet (as the shops of the 1920s were, 看板建築);
//   - under its eaves, on most, a gutter (雨樋) — zinc, brown plastic, or copper gone green — and a pipe down from it at
//     a back corner (MINKA_GUTTERS, by a number of its own);
//   - a wide one as often a cluster of two or three small houses side by side, wall to wall (MINKA_CLUSTER): each a
//     house of its own — its own height, its own roof, its own front — one of them as high as the whole, the others
//     as often of one storey, now and then standing a little back from the street.
// A low one has one storey. A house said to be higher than such a house is built is built no higher (MINKA_HIGH).
const MINKA = 0x31a4c0de, MINKA_SHARE = 0.12, MINKA_MOST = 0.92, MINKA_TWO = 5, MINKA_HIGH = 8.8;
// How often each shape is had, where a house can have it (see minka): gable to the street, hipped below a gable, a
// lower part at the back (and how deep), a lookout, a front of sheet upstairs.
const MINKA_FORMS = { tsuma: 0.35, irimoya: 0.4, wing: 0.4, wingDeep: [2, 3.2], tower: 0.07, sheetFront: 0.2, yosemune: 0.4, lean: 0.4, leanBack: 0.5 }, MINKA_FORM = 0x51a9e3b7;
// A cluster (see minka): how often a wide one is one, how wide it must be, how narrow a house of it may be, how wide
// for three of them.
const MINKA_CLUSTER = 0x6c1b2a57, CLUSTER = { share: 0.45, wide: 8.5, least: 3.6, three: 13 };
const MINKA_GUTTERS = { share: 0.7, colors: [0x8a8e8f, 0x9a9c98, 0x6f5a3e, 0x5a4a3a, 0x4f6b5f] }, MINKA_GUTTER = 0x6a7712c3;
const GABLE_WHITE = 0xe6e0d2, SHEET_FRONTS = [0x2f3a4a, 0x3d4a52, 0x55605a, 0x6b3f30, 0x77838a];
const MINKA_WOOD = [0x4a3a2e, 0x3d3129, 0x5a4636, 0x4f4338, 0x2f2a26, 0x5c5046];   // its timber, weathered
const MINKA_BOARDS = [0x5a4636, 0x6b5444, 0x4a3f36, 0x6a6258, 0x7d6c58, 0x3f3833, 0x7a7266];   // its boards: brown, or gone grey
const MINKA_PLASTER = [0xd8cdb5, 0xcbb994, 0xb9a47e, 0xe2dccd, 0xa89474, 0xc9c2b0];   // plaster, and earth
const MINKA_SHEET = [0x8a5a44, 0x7a4a3a, 0x6b3f30, 0x9a6a4a, 0x77838a, 0x7d8a80];   // corrugated sheet nailed over a wall
const MINKA_TINS = [0x8a5a44, 0x9a6a4a, 0xb8b0a0, 0xc9c2b0, 0x9fa6a4, 0xa8b0a6, 0x8d9a8f, 0xb59a84, 0xc4b8a8];   // a whole house under sheet: rusted, or painted pale
const MINKA_TILES = [0x3c4148, 0x4a4f57, 0x5a5f63, 0x2f3338, 0x5a4a42, 0x6a6e70];
const MINKA_TIN = [0x7a4a3a, 0x6b3f30, 0x4a5a66, 0x5f6f6a, 0x8a5a44, 0x3f4a55];   // a roof of sheet, painted
const MINKA_PAPER = [0xd9d2bd, 0xcfc8b0, 0xe2dccb, 0xbfb8a2], MINKA_STONE = 0x8f8a80, SUDARE = [0xc9b27c, 0xb89c6c, 0xd6c394];
const MINKA_AWNINGS = [0xb5532a, 0x8a2a2a, 0x2f4a3a, 0xd8cdb5, 0x23324a, 0xc9a04a], MINKA_SIGNS = [0xb08a55, 0xa37c4a, 0x8a6a42, 0xc9a56a], INK = 0x1e1a16;
const minkaShare = (context) => { const old = oldOf(context); return old <= 0 ? MINKA_SHARE * (1 + old) : MINKA_SHARE + (MINKA_MOST - MINKA_SHARE) * old; };
const minkaOf = (spec, context) => spec.kind === 'house' && spec.box.rect && spec.outline.length === 4 && spec.box.short >= 4.2 && spec.area >= 28 && spec.height >= 3.2
    && sequence(spec.seed ^ MINKA)() < minkaShare(context);
// An old house of a village (see above) — or, a wide one, a cluster of them: its front cut in two or three, each part
// back to the back of the lot (or a little back from the front), one as high as it is said to be, one of them of its
// own seed; what shape each was given is what any of them was (mesh.shape, and parts: how many).
function minka(mesh, spec, context) {
    const { outline: lot, seed, height: said } = spec, walls = wallsOf(lot), fi = frontOf(walls, context), W = walls[fi].len, deep = walls[(fi + 1) % 4].len;
    const c = sequence(seed ^ MINKA_CLUSTER);
    if (W < CLUSTER.wide || deep < 5 || c() >= CLUSTER.share) return minkaOne(mesh, spec, context);
    const n = W >= CLUSTER.three && c() < 0.5 ? 3 : 2, weights = Array.from({ length: n }, () => range(c, 0.4, 1)), sum = weights.reduce((a, b) => a + b, 0);
    const main = Math.floor(c() * n), [A, B, C, D] = [0, 1, 2, 3].map(i => lot[(fi + i) % 4]);
    const lerp = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
    const parts = [];
    for (let k = 0, t0 = 0; k < n; k++) {
        const t1 = k === n - 1 ? 1 : t0 + (CLUSTER.least + ((W - n * CLUSTER.least) * weights[k]) / sum) / W;
        const recess = k !== main && deep >= 6 && c() < 0.4 ? range(c, 0.3, 0.9) : 0, f = recess / deep;
        const R0 = lerp(D, C, t0), R1 = lerp(D, C, t1), F0 = lerp(lerp(A, B, t0), R0, f), F1 = lerp(lerp(A, B, t1), R1, f);
        const outline = [];
        [F0, F1, R1, R0].forEach((p, i) => { outline[(fi + i) % 4] = p; });
        const height = k === main ? said : said >= 5.4 && c() < 0.25 ? range(c, Math.max(5.2, said * 0.82), said) : Math.min(said, range(c, 3.6, 4.6));
        parts.push({ outline, height, seed: k === main ? seed : (seed ^ Math.imul(k + 1, 0x2545f491)) >>> 0 });
        t0 = t1;
    }
    const shape = { parts: n };
    parts.forEach((p, k) => {
        minkaOne(mesh, { ...spec, outline: p.outline, seed: p.seed, height: p.height }, context, { fi, joined: [k > 0, k < n - 1], others: parts.filter(o => o !== p).map(o => o.outline) });
        for (const [key, v] of Object.entries(mesh.shape)) shape[key] = shape[key] || v;
    });
    mesh.shape = shape;
}
// One house of the village. part: where it is one of a cluster — { fi: its front, joined: whether its end at the start
// of the front, and at its end, is against another of it, others: their outlines }.
function minkaOne(mesh, { id, outline: lot, seed, height: said }, context, part = null) {
    const s = sequence(seed ^ MINKA), det = sequence(seed ^ MINKA ^ DETAIL), form = sequence(seed ^ MINKA_FORM), xz = (p) => [p[0], p[2]], height = Math.min(said, MINKA_HIGH);
    s();   // (the one that said it is one)
    // Its shape (MINKA_FORMS): where it has a lower part at the back, the house itself is the lot less that.
    const fi = part ? part.fi : frontOf(wallsOf(lot), context), lotDeep = wallsOf(lot)[(fi + 1) % 4].len, lotW = wallsOf(lot)[fi].len, two = height >= MINKA_TWO;
    const tsuma = lotW >= 4.5 && lotW <= 10 && lotDeep >= lotW * 0.7 && form() < MINKA_FORMS.tsuma;
    const irimoya = !tsuma && lotW >= 8.5 && lotDeep >= 6.5 && form() < MINKA_FORMS.irimoya;
    const wingDeep = two && lotDeep >= 8.5 && form() < MINKA_FORMS.wing ? Math.min(range(form, ...MINKA_FORMS.wingDeep), lotDeep - 5.5) : 0;
    const towerAt = two && !part && lotW >= 5.5 && form() < MINKA_FORMS.tower ? range(form, 0.3, 0.7) : -1, sheetFront = two && form() < MINKA_FORMS.sheetFront ? pick(form, SHEET_FRONTS) : null;
    const yosemune = !tsuma && !irimoya && lotW >= 6 && form() < MINKA_FORMS.yosemune;   // hipped all round (寄棟)
    const lean = !tsuma && !irimoya && !yosemune && towerAt < 0 && form() < MINKA_FORMS.lean, leanBack = lean && form() < MINKA_FORMS.leanBack;   // one way (片流れ): down to the back, or to the street
    const rearOut = wallsOf(lot)[(fi + 2) % 4].out, outline = lot.map((p, i) => (i === (fi + 2) % 4 || i === (fi + 3) % 4 ? [p[0] - rearOut[0] * wingDeep, p[1] - rearOut[1] * wingDeep] : [...p]));
    const walls = wallsOf(outline), fw = walls[fi], rear = walls[(fi + 2) % 4], sides = [walls[(fi + 1) % 4], walls[(fi + 3) % 4]];
    // Of a cluster: its sides against the others (no window in them, nothing by them), its eaves kept off them.
    const joined = (w) => !!part && ((w === sides[1] && part.joined[0]) || (w === sides[0] && part.joined[1])), e0 = part?.joined[0] ? 0 : 0.1, e1 = part?.joined[1] ? 0 : 0.1;
    const roofs = part ? { ...context, taken: (i, x, z) => part.others.some(o => within([x, z], o)) || !!context?.taken?.(i, x, z) } : context;
    const W = fw.len, deep = sides[0].len, floors = height < MINKA_TWO ? 1 : 2;
    mesh.shape = { tsuma, irimoya, yosemune, lean, wing: wingDeep, lookout: towerAt >= 0, sheetFront: sheetFront !== null };   // (what shape it was given: for whoever asks)
    // Upstairs is as often narrower than the ground floor: its front wall so far back, the small roof over what is before it.
    const back = floors === 2 && deep >= 5.6 && s() < 0.65 ? range(s, 0.8, 1.4) : 0, span = deep - back, upOutline = outline.map(p => [...p]);
    for (const i of [fi, (fi + 1) % 4]) upOutline[i] = [outline[i][0] - fw.out[0] * back, outline[i][1] - fw.out[1] * back];
    const wallsUp = wallsOf(upOutline), uw = wallsUp[fi], of = (w, f) => f ? wallsUp[walls.indexOf(w)] : w;   // of: a wall as it is on a storey
    // The roof takes what the storeys leave: a ground floor of 2.3 to 2.9 m, a low one over it.
    const spanned = tsuma ? W : span, pitch = (spanned / 2) * Math.tan(range(s, 0.4, 0.52));   // (spanned: what the roof spans, eave to eave)
    const rise = Math.max(0.6, Math.min(pitch, height * 0.42, height - (floors === 2 ? 4.5 : 2.35)), height - (floors === 2 ? 5.7 : 3.1)), eave = height - rise;
    const ground = floors === 2 ? Math.min(2.9, Math.max(2.3, eave * 0.55)) : eave, upper = eave - ground, yOf = (f) => f ? ground : 0, hOf = (f) => f ? upper : ground;
    const wood = pick(s, MINKA_WOOD), style = weighted(s, [['boards', 4], ['half', 3], ['plaster', 2], ['tin', 2.5]]), boards = pick(s, MINKA_BOARDS), plaster = pick(s, MINKA_PLASTER), across = s() < 0.55;
    // One side under corrugated sheet, and blind — or the whole house under it, each storey of each wall a sheet of its own.
    const tin = style === 'tin' ? pick(s, MINKA_TINS) : s() < 0.3 ? pick(s, MINKA_SHEET) : null, tinSide = sides[s() < 0.5 ? 0 : 1];
    const sheeted = (w) => tin !== null && (style === 'tin' || w === tinSide), blind = (w) => joined(w) || (style !== 'tin' && tin !== null && w === tinSide);
    const patch = walls.map(() => [0, 1].map(() => style !== 'tin' ? tin : det() < 0.25 ? pick(det, MINKA_SHEET) : shade(tin, range(det, 0.86, 1.08))));
    const tiled = s() < 0.65 + 0.35 * Math.max(0, oldOf(context)), roofed = roofing(seed, context, tiled ? 'tiles' : 'sheet', tiled ? pick(s, MINKA_TILES) : pick(s, MINKA_TIN)), roofColor = roofed.color;   // (in an old city all of them)
    const glass = pick(s, GLASS), paper = pick(s, MINKA_PAPER), lit = paneSeeds(seed), nb = Math.max(2, Math.round(W / range(s, 1.7, 2.1))), bay = W / nb;
    // What a storey of a wall is of: its colour, its finish, its joints.
    const skinOf = (w, f) => sheetFront !== null && w === fw && f === 1 && !sheeted(w) ? [sheetFront, FINISH.corrugated, { ...CLAD.corrugated, pitch: 0.3 }]
        : sheeted(w) ? [patch[walls.indexOf(w)][f], FINISH.corrugated, { ...CLAD.corrugated, pitch: 0.3 }]
        : style === 'boards' || (style === 'half' && f === 0) ? [boards, FINISH.boards, { ...CLAD.boards, way: across ? 'across' : 'up' }] : [plaster, FINISH.plaster, null];
    const windowed = { depth: 0.1, jamb: wood, sill: null, bars: 1, tone: () => det() < 0.75 ? glass : pick(det, BLINDS), seed: () => lit(0.4) };
    const doorTop = Math.min(1.95, ground - 0.4);
    // The gutters under its eaves (MINKA_GUTTERS): along an eave from p to q (its corners, as built), out from the wall
    // that way; a pipe down from one end of it to the ground by the corner of the house there (at), where asked.
    const gs = sequence(seed ^ MINKA_GUTTER), guttered = gs() < MINKA_GUTTERS.share, gutterColor = pick(gs, MINKA_GUTTERS.colors);
    const gutter = (p, q, out, at = null, end = null) => {
        if (!guttered) return;
        const g = (e) => [e[0] + out[0] * 0.05, e[1] - 0.1, e[2] + out[1] * 0.05];
        mesh.line([g(p), g(q)], 0.09, gutterColor);
        if (at && end) { const e = g(end), c = [at[0] + out[0] * 0.08, at[1] + out[1] * 0.08]; mesh.line([e, [c[0], Math.min(e[1] - 0.05, e[1] - 0.3), c[1]], [c[0], 0, c[1]]], 0.06, gutterColor); }
    };

    // What fills an opening of the front. Slats: thin uprights so far apart, o out from the wall.
    const slatted = (w, a, b, ya, yb, o, every) => { for (let m = Math.max(2, Math.round((b - a) / every)), i = 0; i <= m; i++) { const u = a + ((b - a) * i) / m; mesh.line([on(w, u, ya, o), on(w, u, yb, o)], 0.03, wood); } };
    const entrance = (w) => (a, b, ya, yb, depth) => {   // the way in: a sliding door in two leaves, slats over frosted glass, boards at its foot
        const use = mesh.use;
        mesh.use = USE.plain;
        cardOn(mesh, w, a, b, ya + 0.55, yb, paper, lit(0.5), -depth);
        mesh.use = use;
        mesh.as(TAG.wood, () => mesh.quad(on(w, a, ya, -depth), on(w, b, ya, -depth), on(w, b, ya + 0.55, -depth), on(w, a, ya + 0.55, -depth), shade(wood, 1.2)));
        slatted(w, a, b, ya + 0.55, yb, 0.03 - depth, 0.14);
        for (const y of [ya + 0.55, ya + 1.25]) mesh.line([on(w, a, y, 0.03 - depth), on(w, b, y, 0.03 - depth)], 0.04, wood);
        mesh.line([on(w, (a + b) / 2, ya, 0.035 - depth), on(w, (a + b) / 2, yb, 0.035 - depth)], 0.07, wood);
    };
    const glazed = (w) => (a, b, ya, yb, depth) => {   // sliding doors of glass in wooden frames, boards at their foot
        const n = Math.max(2, Math.round((b - a) / 0.9)), each = (b - a) / n;
        for (let i = 0; i < n; i++) cardOn(mesh, w, a + i * each, a + (i + 1) * each, ya + 0.6, yb, glass, lit(0.4), -depth);
        mesh.as(TAG.wood, () => mesh.quad(on(w, a, ya, -depth), on(w, b, ya, -depth), on(w, b, ya + 0.6, -depth), on(w, a, ya + 0.6, -depth), shade(wood, 1.2)));
        for (let i = 0; i <= n; i++) mesh.line([on(w, a + i * each, ya, 0.03 - depth), on(w, a + i * each, yb, 0.03 - depth)], 0.06, wood);
        mesh.line([on(w, a, ya + 0.6, 0.03 - depth), on(w, b, ya + 0.6, 0.03 - depth)], 0.05, wood);
    };
    const shopIn = (w) => (a, b, ya, yb, depth) => {   // the window of a shop: glass from post to post
        const use = mesh.use;
        mesh.use = USE.shop;
        cardOn(mesh, w, a, b, ya, yb, glass, lit(0.85), -depth, TAG.shop);
        mesh.use = use;
        mesh.line([on(w, (a + b) / 2, ya, 0.03 - depth), on(w, (a + b) / 2, yb, 0.03 - depth)], 0.05, wood);
    };
    const boarded = (w, color) => (a, b, ya, yb, depth) => {   // doors of boards, battens across them
        mesh.as(TAG.wood, () => mesh.quad(on(w, a, ya, -depth), on(w, b, ya, -depth), on(w, b, yb, -depth), on(w, a, yb, -depth), color));
        const n = Math.max(2, Math.round((b - a) / 0.9));
        for (let i = 1; i < n; i++) mesh.line([on(w, a + ((b - a) * i) / n, ya, 0.02 - depth), on(w, a + ((b - a) * i) / n, yb, 0.02 - depth)], 0.04, shade(color, 0.65));
        for (const y of [ya + 0.3, yb - 0.3]) if (yb - ya > 0.9) mesh.line([on(w, a, y, 0.02 - depth), on(w, b, y, 0.02 - depth)], 0.05, shade(color, 0.75));
    };
    const rolled = (w, color) => (a, b, ya, yb, depth) => {   // a shutter of steel, down: a sheet in slats, the box it rolls up into over it
        mesh.as(TAG.shutter, () => {
            mesh.quad(on(w, a, ya, -depth), on(w, b, ya, -depth), on(w, b, yb, -depth), on(w, a, yb, -depth), color);
            for (let y = ya + 0.22; y < yb - 0.05; y += 0.22) band(mesh, w, a, b, y - 0.008, y + 0.008, shade(color, 0.8), 0.01 - depth);
        });
        mesh.as(TAG.metal, () => band(mesh, w, a - 0.06, b + 0.06, yb, yb + 0.28, color, 0.1));
    };
    // The ground floor of the front, bay by bay: [from, to, what]. A long one may be a row of houses, a door to each; else
    // it has the one way in, may be a shop, and a wide one that is none may keep two bays for the car.
    const row = W >= 9 && s() < 0.6 ? Math.max(2, Math.round(nb / 2.5)) : 1, shop = row === 1 && W >= 5 && s() < 0.25, e = Math.floor(s() * nb);
    const doors = new Set(row > 1 ? Array.from({ length: row }, (_, j) => Math.floor((j * nb) / row)) : [e]);
    const car = row === 1 && !shop && nb >= 4 && s() < 0.3 ? (e <= 1 ? nb - 2 : 0) : -1, shut = weighted(s, [['open', 3], ['boards', 2.5], ['steel', 2.5]]), steel = pick(s, SHUTTERS), fronts = [];
    for (let b = 0; b < nb; b++) {
        if (b === car) { fronts.push([b * bay, (b + 2) * bay, 'car']); b++; continue; }
        fronts.push([b * bay, (b + 1) * bay, doors.has(b) ? 'door' : shop ? 'shop' : weighted(s, [['lattice', 3.5], ['glass', 2], ['board', 1.5], ['wall', 1.2]])]);
    }
    const carIn = (w) => (a, b, ya, yb, depth) => shut === 'boards' ? boarded(w, shade(boards, 1.1))(a, b, ya, yb, depth) : shut === 'steel' ? rolled(w, steel)(a, b, ya, yb, depth)
        : mesh.as(TAG.concrete, () => mesh.quad(on(w, a, ya, -depth), on(w, b, ya, -depth), on(w, b, yb, -depth), on(w, a, yb, -depth), GARAGE_BACK));
    const groundSpans = fronts.map(([u0, u1, what]) => what === 'door' ? Object.assign([u0 + 0.12, u1 - 0.12, 1], { y0: 0.06, y1: doorTop, depth: 0.1, inside: shop ? glazed(fw) : entrance(fw) })
        : what === 'glass' ? Object.assign([u0 + 0.12, u1 - 0.12, 1], { y0: 0.06, y1: doorTop, depth: 0.1, inside: glazed(fw) })
        : what === 'shop' ? Object.assign([u0 + 0.1, u1 - 0.1, 1], { y0: 0.5, y1: doorTop, depth: 0.12, inside: shopIn(fw) })
        : what === 'board' ? Object.assign([u0 + 0.12, u1 - 0.12, 1], { y0: 0.06, y1: doorTop, depth: 0.08, inside: boarded(fw, shade(boards, 1.12)) })
        : what === 'car' ? Object.assign([u0 + 0.14, u1 - 0.14, 1], { y0: 0.03, y1: Math.min(2.25, ground - 0.35), depth: shut === 'open' ? Math.min(2.4, deep * 0.4) : 0.1, inside: carIn(fw) })
        : what === 'lattice' ? Object.assign([u0 + 0.2, u1 - 0.2, 2], { y0: 0.7, y1: doorTop }) : null).filter(Boolean);
    // The small roof along the front: from the upper wall (roofTop) down past the front of the ground floor to its eave
    // (hy0), no further out than the street lets it; roofAt: how high it is so far before the upper wall.
    const clear = context?.edge ? (() => { const p = on(fw, W / 2, 0, 0.3); return context.edge(p[0], p[2]); })() : Infinity;
    const pent = floors === 2, hOut = Math.max(0.35, Math.min(range(s, 0.65, 0.9), clear + 0.25)), slope = back ? 0.35 : 0.4, roofTop = !pent ? eave : back ? ground + 0.02 + slope * back : ground + 0.22;
    const hy0 = pent ? roofTop - slope * (back + hOut) : eave - 0.1, roofAt = (o) => roofTop - slope * Math.min(o, back + hOut);
    const canvas = shop && !back && s() < 0.4 ? pick(s, MINKA_AWNINGS) : null, hTin = !tiled || s() < 0.3 * (1 - 0.8 * Math.max(0, oldOf(context))), hColor = canvas ?? (hTin && tiled ? pick(s, MINKA_TIN) : roofColor);
    // Upstairs along the front: what is before the windows; the deck to dry washing on, over so many bays, glass doors onto it;
    // and which of the other bays have a window — or shutters of boards drawn across one.
    const low = upper < 2.15, before = floors < 2 || low ? 'slats' : weighted(s, [['rail', 3], ['slats', 2], ['box', 2], ['amado', 2.5]]), boxed = before === 'box' || before === 'amado';
    const decked = floors === 2 && !low && !shop && ground + Math.min(upper - 0.3, 1.95) - roofTop >= 1.5 && s() < 0.4, deckBays = Math.min(nb, s() < 0.6 ? 2 : 3), deckFrom = Math.floor(s() * (nb - deckBays + 1)), deckRail = s() < 0.5 ? 'slats' : 'boards';
    const wy0 = Math.max(ground + (before === 'slats' ? 0.5 : 0.4), roofTop + 0.16), wy1 = ground + Math.min(upper - 0.3, before === 'slats' ? 1.3 : 1.55), ups = [];
    for (let b = 0; floors === 2 && b < nb; b++) {
        if (decked && b >= deckFrom && b < deckFrom + deckBays) { ups.push(Object.assign([b * bay + 0.16, (b + 1) * bay - 0.16, 1], { y0: roofTop + 0.12, y1: ground + Math.min(upper - 0.3, 1.95), depth: 0.1, inside: glazed(uw), plain: true })); continue; }
        if (s() >= 0.8) continue;
        const u0 = b * bay + 0.16, u1 = (b + 1) * bay - (boxed ? 0.6 : 0.16);
        if (before === 'amado' && s() < 0.55) ups.push(Object.assign([u0, u1, 1], { y0: wy0, y1: wy1, depth: 0.05, inside: boarded(uw, shade(boards, 0.92)), plain: true, boxed }));
        else ups.push(Object.assign([u0, u1, 2], { y0: wy0, y1: wy1, boxed }));
    }
    if (floors === 2 && !ups.length) ups.push(Object.assign([Math.floor(nb / 2) * bay + 0.16, (Math.floor(nb / 2) + 1) * bay - 0.16, 2], { y0: wy0, y1: wy1 }));

    mesh.mat = TAG.wall; mesh.use = USE.flat;
    for (const w of walls) for (let f = 0; f < floors; f++) {
        const ww = of(w, f), y = yOf(f), h = hOf(f), [color, finish, joint] = skinOf(w, f), n = Math.max(1, Math.round(ww.len / bay)), each = ww.len / n;
        let spans = [];
        mesh.storey = f;
        if (w === fw) spans = f ? ups : groundSpans;
        else if (w === rear) { for (let b = 0; b < n; b++) if (det() < 0.5) spans.push([b * each + 0.3, (b + 1) * each - 0.3, 1]); }
        else if (!blind(w)) for (let b = 0; b < n; b++) if (det() < 0.28) spans.push(Object.assign([(b + 0.5) * each - 0.4, (b + 0.5) * each + 0.4, 1], { y0: y + 1, y1: y + Math.min(h - 0.3, 1.8) }));
        const holes = { ...windowed, y0: y + 0.9, y1: y + Math.min(h - 0.35, 1.9), spans };
        mesh.finish = finish;
        storeyWall(mesh, ww, y, y + h, color, holes);
        if (joint) joints(mesh, ww, y, y + h, spans, holes.y0, holes.y1, joint, color);
    }
    mesh.finish = 0;
    // The frame: a post at every bay and at the corners, a beam at every floor and under the eaves — but under sheet.
    mesh.as(TAG.wood, () => {
        for (const w of walls) {
            if (sheeted(w)) continue;
            for (let f = 0; f < floors; f++) {
                const ww = of(w, f), n = w === fw ? nb : Math.max(1, Math.round(ww.len / bay));
                if (sheetFront !== null && w === fw && f) continue;   // (a front of sheet: none over it)
                for (let k = 0; k <= n; k++) {
                    if (w === fw && !f && car >= 0 && k === car + 1) continue;   // none in the way of the car
                    pier(mesh, ww, Math.min(ww.len - 0.07, Math.max(0.07, (k * ww.len) / n)), 0.065, yOf(f), yOf(f) + hOf(f), 0.03, wood);
                }
            }
            if (floors === 2) band(mesh, w, 0, w.len, ground - 0.1, ground + (back ? 0 : 0.07), wood, 0.035);
            { const ww = of(w, floors - 1); band(mesh, ww, 0, ww.len, eave - 0.16, eave, wood, 0.035); }
        }
    });
    const ways = fronts.filter(f => f[2] === 'door');
    mesh.homes.push({ outline: lot.map(p => [p[0], p[1]]), ground, seed, doors: ways.map(([u0, u1]) => ({ p: [fw.p[0], fw.p[1]], dir: [...fw.dir], out: [...fw.out], u0: u0 + 0.12, u1: u1 - 0.12, top: doorTop })) });   // (Kuukan City: gone into — src/home.js)
    mesh.as(TAG.concrete, () => {   // the stones it stands on, and the step before every door
        for (const w of walls) if (w !== fw) band(mesh, w, 0, w.len, 0, 0.2, MINKA_STONE, 0.05);
        for (const [u0, u1] of ways) {
            mesh.quad(on(fw, u0 + 0.05, 0.1, 0.5), on(fw, u1 - 0.05, 0.1, 0.5), on(fw, u1 - 0.05, 0.1), on(fw, u0 + 0.05, 0.1), MINKA_STONE);
            band(mesh, fw, u0 + 0.05, u1 - 0.05, 0, 0.1, shade(MINKA_STONE, 0.9), 0.5);
        }
    });
    // Before the windows of the front: the lattice of the ground floor; upstairs a rail, slats, or the box of the shutters; a blind of reeds.
    for (const [u0, u1, what] of fronts) if (what === 'lattice') {
        mesh.line([on(fw, u0 + 0.14, 0.62, 0.07), on(fw, u1 - 0.14, 0.62, 0.07), on(fw, u1 - 0.14, doorTop + 0.08, 0.07), on(fw, u0 + 0.14, doorTop + 0.08, 0.07), on(fw, u0 + 0.14, 0.62, 0.07)], 0.06, wood);
        slatted(fw, u0 + 0.14, u1 - 0.14, 0.62, doorTop + 0.08, 0.07, 0.11);
    }
    for (const span of ups) {
        const [u0, u1] = span;
        if (span.boxed) mesh.as(TAG.wood, () => pier(mesh, uw, u1 + 0.24, 0.2, wy0 - 0.05, wy1 + 0.05, 0.1, shade(boards, 0.9)));
        if (span.plain) continue;
        if (before === 'rail') {
            for (const y of [wy0 - 0.05, wy0 + 0.45]) mesh.line([on(uw, u0 - 0.06, y, 0.02), on(uw, u0 - 0.06, y, 0.3), on(uw, u1 + 0.06, y, 0.3), on(uw, u1 + 0.06, y, 0.02)], y > wy0 ? 0.05 : 0.04, wood);
            for (let i = 0; i <= 4; i++) { const u = u0 - 0.06 + ((u1 - u0 + 0.12) * i) / 4; mesh.line([on(uw, u, wy0 - 0.05, 0.3), on(uw, u, wy0 + 0.45, 0.3)], 0.03, wood); }
        } else if (before === 'slats') slatted(uw, u0 - 0.04, u1 + 0.04, wy0 - 0.06, wy1 + 0.06, 0.05, 0.1);
        if (before !== 'slats' && det() < 0.25) { const reeds = pick(det, SUDARE), drop = range(det, 0.45, 0.8); mesh.as(TAG.fabric, () => band(mesh, uw, u0, u1, wy1 - (wy1 - wy0) * drop, wy1 + 0.04, reeds, 0.05)); }
    }
    // The small roof along the front, on a bracket at every post — over all that is before the upper wall, where that
    // stands back. A shop's is now and then an awning of canvas. (A house of one storey has none: its own eave is that
    // low, and reaches further out over the front.)
    if (pent) mesh.as(canvas !== null ? TAG.fabric : TAG.roof, () => {
        mesh.finish = canvas !== null ? 0 : hTin && tiled ? FINISH.sheet : roofed.finish;
        mesh.quad(on(fw, -e0, hy0, hOut), on(fw, W + e1, hy0, hOut), on(uw, W + e1, roofTop), on(uw, -e0, roofTop), hColor);
        band(mesh, fw, -e0, W + e1, hy0 - (canvas !== null ? 0.22 : 0.06), hy0, shade(hColor, 0.8), hOut);
        mesh.finish = 0;
    });
    if (pent && canvas === null) mesh.as(TAG.wood, () => mesh.quad(on(fw, -e0, roofAt(back) - 0.06), on(fw, W + e1, roofAt(back) - 0.06), on(fw, W + e1, hy0 - 0.06, hOut), on(fw, -e0, hy0 - 0.06, hOut), shade(wood, 1.1)));
    for (let k = 0; pent && k <= nb; k++) { const u = Math.min(W - 0.07, Math.max(0.07, k * bay)); mesh.line([on(fw, u, roofAt(back) - 0.5, 0.04), on(fw, u, hy0 - 0.08, hOut - 0.1)], canvas !== null ? 0.03 : 0.05, canvas !== null ? FRAME : wood); }
    if (back) mesh.as(TAG.wall, () => {   // the ends of what is under it, between the side walls of the ground floor and the roof
        for (const [w, i] of [[sides[0], (fi + 1) % 4], [sides[1], fi]]) {
            const [color, finish] = skinOf(w, 0), p = outline[i], q = upOutline[i];
            mesh.finish = finish;
            const [e0, e1] = w === sides[0] ? [p, q] : [q, p];   // along the wall, to face out
            mesh.tri([e0[0], ground, e0[1]], [e1[0], ground, e1[1]], [q[0], roofTop, q[1]], color);
        }
        mesh.finish = 0;
    });

    // A shop: its name on a board of wood standing on the small roof, a curtain over the way in.
    if (shop && pent && W >= 4 && ground + Math.min(upper - 0.2, 1.35) - Math.max(ground + 0.42, roofTop + 0.1) >= 0.5) {
        const wide = Math.min(2.6, W - 1.4), a = (W - wide) / 2, b = a + wide, y0 = Math.max(ground + 0.42, roofTop + 0.1), y1 = ground + Math.min(upper - 0.2, 1.35), o = back ? 0.34 : Math.min(0.34, hOut - 0.05), board = pick(s, MINKA_SIGNS);
        mesh.as(TAG.wood, () => mesh.quad(on(uw, a, y0, o), on(uw, b, y0, o), on(uw, b, y1, o), on(uw, a, y1, o), board));
        mesh.line([on(uw, a, y0, o), on(uw, b, y0, o), on(uw, b, y1, o), on(uw, a, y1, o), on(uw, a, y0, o)], 0.08, wood);
        mesh.line([on(uw, a - 0.12, y1 + 0.08, o), on(uw, b + 0.12, y1 + 0.08, o)], 0.11, shade(wood, 0.8));   // a little roof over it
        for (const u of [a + 0.1, b - 0.1]) { mesh.line([on(uw, u, y1, o), on(uw, u, y1, 0.02)], 0.04, wood); mesh.line([on(uw, u, y0, o), on(uw, u, roofAt(o), o)], 0.06, wood); }
        const high = (y1 - y0) * 0.62, n = Math.max(2, Math.min(5, Math.floor((wide - 0.3) / (high + 0.12)))), each = (wide - 0.3) / n;
        for (let k = 0; k < n; k++) {   // what is written on it: a few strokes of the brush to a character
            const c = a + 0.15 + (k + 0.5) * each, half = high * 0.42, ym = (y0 + y1) / 2, P = (du, dy) => on(uw, c + du * half, ym + dy * high / 2, o + 0.015), thick = high * 0.1, bar = range(det, 0.25, 0.6), kind = det();
            mesh.line([P(-1, bar), P(1, bar)], thick, INK);
            mesh.line([P(0, 1), P(0, kind < 0.5 ? -1 : -0.1)], thick, INK);
            if (kind < 0.5) { mesh.line([P(0, bar - 0.25), P(-0.9, -0.95)], thick, INK); mesh.line([P(0, bar - 0.25), P(0.9, -0.95)], thick, INK); }
            else { mesh.line([P(-0.8, -0.1), P(0.8, -0.1)], thick, INK); mesh.line([P(-0.8, -0.1), P(-0.8, -0.95), P(0.8, -0.95), P(0.8, -0.1)], thick, INK); }
        }
    }
    for (const [u0, u1] of ways) if (shop ? det() < 0.75 : det() < 0.08) {   // a curtain over the way in, cut in strips
        const cloth = pick(det, NOREN), a = u0 + 0.16, b = u1 - 0.16, n = 3, each = (b - a) / n, top = doorTop - 0.02;
        mesh.as(TAG.fabric, () => { for (let k = 0; k < n; k++) mesh.quad(on(fw, a + k * each + 0.02, top - 0.55, 0.06), on(fw, a + (k + 1) * each - 0.02, top - 0.55, 0.06), on(fw, a + (k + 1) * each - 0.02, top, 0.06), on(fw, a + k * each + 0.02, top, 0.06), cloth); });
        mesh.line([on(fw, a - 0.08, top, 0.06), on(fw, b + 0.08, top, 0.06)], 0.03, wood);
    }
    // The deck upstairs, out over the small roof: its floor on short posts, a rail round it, a pole for the washing, pots.
    if (decked) {
        const a = deckFrom * bay + 0.06, b = (deckFrom + deckBays) * bay - 0.06, yf = roofTop + 0.08, D = back ? Math.max(0.6, back - 0.08) : Math.max(0.6, Math.min(0.9, hOut)), yr = yf + 0.85, plank = shade(boards, 1.15);
        mesh.as(TAG.wood, () => {
            mesh.quad(on(uw, a, yf, D), on(uw, b, yf, D), on(uw, b, yf), on(uw, a, yf), plank);
            mesh.quad(on(uw, a, yf - 0.1), on(uw, b, yf - 0.1), on(uw, b, yf - 0.1, D), on(uw, a, yf - 0.1, D), shade(plank, 0.7));
            band(mesh, uw, a, b, yf - 0.1, yf, shade(plank, 0.8), D);
            for (const u of [a, b]) mesh.quad(on(uw, u, yf - 0.1), on(uw, u, yf - 0.1, D), on(uw, u, yf, D), on(uw, u, yf), shade(plank, 0.8));
            if (deckRail === 'boards') for (const [y0, y1] of [[yf + 0.12, yf + 0.4], [yf + 0.5, yf + 0.78]]) {
                band(mesh, uw, a, b, y0, y1, plank, D);
                for (const u of [a, b]) mesh.quad(on(uw, u, y0), on(uw, u, y0, D), on(uw, u, y1, D), on(uw, u, y1), plank);
            }
        });
        for (const u of [a + 0.05, (a + b) / 2, b - 0.05]) mesh.line([on(uw, u, yf - 0.1, D - 0.06), on(uw, u, roofAt(D - 0.06), D - 0.06)], 0.07, wood);
        mesh.line([on(uw, a, yr, 0.02), on(uw, a, yr, D), on(uw, b, yr, D), on(uw, b, yr, 0.02)], 0.06, wood);
        if (deckRail === 'slats') {
            slatted(uw, a, b, yf, yr, D, 0.15);
            for (const u of [a, b]) for (let o = 0.2; o < D - 0.05; o += 0.2) mesh.line([on(uw, u, yf, o), on(uw, u, yr, o)], 0.03, wood);
        }
        const pole = s() < 0.6, yp = yf + 1.8;
        for (const u of [a + 0.03, b - 0.03]) mesh.line([on(uw, u, yf, D - 0.03), on(uw, u, pole ? yp + 0.08 : yr, D - 0.03)], 0.06, wood);
        if (pole) {
            mesh.line([on(uw, a - 0.1, yp, D - 0.03), on(uw, b + 0.1, yp, D - 0.03)], 0.03, SILVER);
            for (let u = a + range(det, 0.15, 0.5); u < b - 0.4;) {
                const wide = Math.min(b - 0.1 - u, range(det, 0.3, 0.75)), drop = range(det, 0.4, 0.9), cloth = pick(det, LAUNDRY), at = u;
                mesh.as(TAG.fabric, () => mesh.quad(on(uw, at, yp - drop, D - 0.03), on(uw, at + wide, yp - drop, D - 0.03), on(uw, at + wide, yp, D - 0.03), on(uw, at, yp, D - 0.03), cloth));
                u += wide + range(det, 0.06, 0.4);
            }
        }
        for (let pots = Math.floor(det() * 4), i = 0; i < pots; i++) {
            const u = range(det, a + 0.2, b - 0.2), wide = range(det, 0.09, 0.14), tall = range(det, 0.25, 0.6), pot = pick(det, POTS), leaf = pick(det, GREENS);
            mesh.as(TAG.green, () => { mesh.unit(xz(on(uw, u, 0, D - 0.2)), uw.dir, wide, wide, yf, yf + 0.18, pot, false); mesh.unit(xz(on(uw, u, 0, D - 0.2)), uw.dir, wide * 1.25, wide * 1.25, yf + 0.18, yf + tall, leaf, false); });
        }
    }

    // What gathers round it.
    {
        const side = sides.find(w => !blind(w)) ?? sides.find(w => !joined(w));
        for (const [u0, u1] of ways) {
            const post = Math.min(W - 0.12, Math.max(0.12, det() < 0.5 ? u0 : u1));
            if (det() < 0.7) mesh.light(on(fw, post, Math.min(hy0 - 0.2, 2), 0.14), [fw.out[0], 0, fw.out[1]], [0, 1, 0], 0.22, 0.22, pick(det, [GLOW.door, GLOW.door, GLOW.escape]), LIGHT.lamp);
            if (det() < 0.5) { const box = pick(det, [0xa8382c, 0xa8382c, 0x4f6f4a, 0xb9bcbd]); mesh.as(TAG.fittings, () => pier(mesh, fw, post, 0.09, 1.02, 1.27, 0.11, box)); }   // the letterbox
        }
        if (side) { const meter = pick(det, BOXES); mesh.as(TAG.fittings, () => pier(mesh, side, 0.7, 0.12, 1.2, 1.55, 0.09, meter)); lineOn(mesh, side, 0.7, 0.2, 0.7, 1.2, 0.05, 0.03, SILVER); }   // the meter, and the pipe down from it
        if (!wingDeep && !guttered) lineOn(mesh, rear, 0.14, 0, 0.14, eave - 0.05, 0.07, 0.06, shade(SILVER, 0.8));   // a downpipe (where there is no gutter, see below)
        if (side && det() < 0.6) {   // the condenser, and its pipe up the wall
            const u = side.len * range(det, 0.45, 0.8), duct = pick(det, DUCTS);
            mesh.as(TAG.equipment, () => mesh.unit(xz(on(side, u, 0, 0.26)), side.dir, 0.36, 0.15, 0.05, 0.65, PLANT));
            lineOn(mesh, side, u + 0.3, 0.55, u + 0.3, back ? ground - 0.15 : Math.min(eave - 0.4, ground + 1.2), 0.04, 0.05, duct);
        }
        const other = sides.find(x => x !== side && !joined(x)) ?? (part ? null : side);
        if (floors === 2 && other && det() < 0.35) {   // another upstairs, on brackets
            const w = of(other, 1), u = w.len * range(det, 0.3, 0.7), y = ground + 0.3, duct = pick(det, DUCTS);
            mesh.as(TAG.equipment, () => mesh.unit(xz(on(w, u, 0, 0.24)), w.dir, 0.36, 0.15, y, y + 0.6, PLANT, false));
            for (const x of [u - 0.28, u + 0.28]) mesh.line([on(w, x, y - 0.4, 0.02), on(w, x, y, 0.4), on(w, x, y, 0.02)], 0.03, FRAME);
            lineOn(mesh, w, u + 0.3, y + 0.5, u + 0.3, Math.min(eave - 0.3, y + 1.4), 0.04, 0.05, duct);
        }
        const back0 = wingDeep ? wallsOf(lot)[(fi + 2) % 4] : rear;   // (the wall at the back: of the lower part, where it has one)
        if (det() < 0.45) mesh.as(TAG.metal, () => { for (const u of [0.55, 0.9]) if (u < back0.len - 0.3) mesh.drum(xz(on(back0, u, 0, 0.2)), 0.14, 0.05, 1.1, 0xb9bcbd, 8); });   // bottles of gas by the back wall
        const still = (u) => ['lattice', 'wall'].includes(fronts.find(f => u >= f[0] && u <= f[1])?.[2]);   // where nothing opens
        for (let pots = Math.floor(det() * 7), i = 0; i < pots; i++) {   // pots along the front — a tall plant among them
            const u = range(det, 0.3, W - 0.3), wide = range(det, 0.11, 0.17), tall = det() < 0.2 ? range(det, 1, 1.5) : range(det, 0.35, 0.8), pot = pick(det, POTS), leaf = pick(det, GREENS);
            if (!still(u)) continue;
            mesh.as(TAG.green, () => { mesh.unit(xz(on(fw, u, 0, 0.24)), fw.dir, wide, wide, 0, 0.22, pot, false); mesh.unit(xz(on(fw, u, 0, 0.24)), fw.dir, wide * 1.25, wide * 1.25, 0.22, tall, leaf, false); });
        }
        if (det() < 0.18) {   // a bench before the house
            const u = range(det, 0.9, Math.max(0.9, W - 0.9)), bench = shade(wood, 1.3);
            if (still(u - 0.6) && still(u + 0.6)) mesh.as(TAG.wood, () => { mesh.unit(xz(on(fw, u, 0, 0.42)), fw.dir, 0.65, 0.17, 0.3, 0.36, bench, false); for (const x of [u - 0.52, u + 0.52]) mesh.unit(xz(on(fw, x, 0, 0.42)), fw.dir, 0.04, 0.15, 0, 0.3, bench, false); });
        }
        if (floors === 2 && !decked && det() < 0.4 && !wingDeep) {   // washing on a pole under the eave at the back
            const yp = eave - 0.25, a = rear.len * 0.2, b = rear.len * 0.8;
            mesh.line([on(rear, a, yp, 0.45), on(rear, b, yp, 0.45)], 0.03, SILVER);
            for (const u of [a + 0.1, b - 0.1]) mesh.line([on(rear, u, yp, 0), on(rear, u, yp, 0.47)], 0.03, wood);
            for (let u = a + range(det, 0.1, 0.4); u < b - 0.35;) {
                const wide = Math.min(b - u, range(det, 0.3, 0.75)), drop = range(det, 0.4, 0.95), cloth = pick(det, LAUNDRY), at = u;
                mesh.as(TAG.fabric, () => mesh.quad(on(rear, at, yp - drop, 0.45), on(rear, at + wide, yp - drop, 0.45), on(rear, at + wide, yp, 0.45), on(rear, at, yp, 0.45), cloth));
                u += wide + range(det, 0.06, 0.4);
            }
        }
    }

    // One way (片流れ): a single slope, low, from the eave at its low side to its high side at the house's height; the walls
    // at its ends up to it, the wall at its high side too. Its low side the front, or the back (leanBack).
    if (lean) {
        mesh.mat = TAG.roof;
        const lo = leanBack ? 2 : 0, [a, b, c, d] = [0, 1, 2, 3].map(i => upOutline[(fi + lo + i) % 4]), wa = wallsUp[(fi + lo) % 4], wc = wallsUp[(fi + lo + 2) % 4];
        const u = wa.dir, ev = eavesOf(id, roofs, [a, b, c, d], u, 0.5, 0.35), fall = rise / span, thick = tiled ? 0.12 : 0.06;
        const P = (p, along, end, out, over, y) => [p[0] + u[0] * along * end + out[0] * over, y, p[1] + u[1] * along * end + out[1] * over];
        const Ea = P(a, -1, ev.a, wa.out, ev.ab, eave - ev.ab * fall), Eb = P(b, 1, ev.b, wa.out, ev.ab, eave - ev.ab * fall);
        const Hc = P(c, 1, ev.b, wc.out, ev.cd, height), Hd = P(d, -1, ev.a, wc.out, ev.cd, height);   // (its high edge at the house's height: the walls under it a little lower)
        const top = height - (ev.cd * (height - Ea[1])) / (span + ev.ab + ev.cd);
        const under = (p) => [p[0], p[1] - thick, p[2]];
        mesh.finish = roofed.finish;
        mesh.quad(Ea, Eb, Hc, Hd, roofColor);
        for (const [p, q] of [[Ea, Eb], [Eb, Hc], [Hc, Hd], [Hd, Ea]]) mesh.quad(q, p, under(p), under(q), shade(roofColor, 0.8));
        mesh.finish = 0;
        mesh.as(TAG.wood, () => mesh.quad(under(Hd), under(Hc), under(Eb), under(Ea), shade(wood, 1.1)));   // the boards under it
        mesh.as(TAG.wall, () => {   // the walls at its ends up to it, and the one at its high side
            const [cb, fb] = skinOf(walls[(fi + lo + 1) % 4], floors - 1), [ca, fa] = skinOf(walls[(fi + lo + 3) % 4], floors - 1), [ch, fh] = skinOf(walls[(fi + lo + 2) % 4], floors - 1);
            mesh.finish = fb; mesh.tri([b[0], eave, b[1]], [c[0], eave, c[1]], [c[0], top, c[1]], cb);
            mesh.finish = fa; mesh.tri([d[0], eave, d[1]], [a[0], eave, a[1]], [d[0], top, d[1]], ca);
            mesh.finish = fh; mesh.quad([c[0], eave, c[1]], [d[0], eave, d[1]], [d[0], top, d[1]], [c[0], top, c[1]], ch);
            mesh.finish = 0;
        });
        if (!sheeted(walls[(fi + lo + 2) % 4])) mesh.as(TAG.wood, () => band(mesh, wc, 0, wc.len, top - 0.16, top, wood, 0.035));   // a beam along the top of the high wall
        pitched(mesh, seed, [[Ea, Eb, Hc, Hd]], [Hd, Hc], { old: true, deck: false, context });
        gutter(Ea, Eb, wa.out, leanBack ? b : null, Eb);
    }
    // The roof: a gable along the front, its eaves deep — or its gable to the street (tsuma), or hipped below a small gable
    // at either end (irimoya). a → b, c → d: its eaves; the ridge between the middles of b → c and d → a. (One way: above.)
    if (!lean) {
    mesh.mat = TAG.roof;
    const k0 = tsuma ? 1 : 0, [a, b, c, d] = [0, 1, 2, 3].map(i => upOutline[(fi + k0 + i) % 4]), wa = wallsUp[(fi + k0) % 4], wc = wallsUp[(fi + k0 + 2) % 4];
    const u = wa.dir, outAB = wa.out, outCD = wc.out;
    const m1 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], m2 = [(d[0] + a[0]) / 2, (d[1] + a[1]) / 2];
    const ev = eavesOf(id, roofs, [a, b, c, d], u, 0.6, 0.4), front = !tsuma && ev.ab > 0.5 && !pent ? Math.max(0.6, Math.min(0.9, clear + 0.25)) : ev.ab, dropOf = (over) => (over * rise) / (spanned / 2), thick = tiled ? 0.12 : 0.06;
    const eaveAt = (p, along, end, out, over) => [p[0] + u[0] * along * end + out[0] * over, eave - dropOf(over), p[1] + u[1] * along * end + out[1] * over];
    const ridgeLen = Math.hypot(m1[0] - m2[0], m1[1] - m2[1]);
    // Hipped below a gable: the hips rise from the corners of the eaves to the foot of the gable, `dk` in from either end.
    const yk = eave + rise * 0.55, dk = irimoya ? Math.min(((yk - eave) * (spanned / 2)) / rise, ridgeLen * 0.3) : yosemune ? Math.min(spanned / 2, ridgeLen * 0.45) : 0;
    const ridge1 = irimoya || yosemune ? [m1[0] - u[0] * dk, height, m1[1] - u[1] * dk] : [m1[0] + u[0] * ev.b, height, m1[1] + u[1] * ev.b];
    const ridge2 = irimoya || yosemune ? [m2[0] + u[0] * dk, height, m2[1] + u[1] * dk] : [m2[0] - u[0] * ev.a, height, m2[1] - u[1] * ev.a];
    const Ea = eaveAt(a, -1, ev.a, outAB, front), Eb = eaveAt(b, 1, ev.b, outAB, front), Ec = eaveAt(c, 1, ev.b, outCD, ev.cd), Ed = eaveAt(d, -1, ev.a, outCD, ev.cd);
    const inward = (p, along, out) => [p[0] + u[0] * along * dk - out[0] * dk, yk, p[1] + u[1] * along * dk - out[1] * dk];
    const Pa = inward(a, 1, outAB), Pb = inward(b, -1, outAB), Pc = inward(c, -1, outCD), Pd = inward(d, 1, outCD);
    // The faces of it, each as its tiles lie: [e0, e1, r1, r2] — along an eave from e0 to e1, up to r2 → r1.
    const slopes = irimoya ? [[Ea, Eb, Pb, Pa], [Pa, Pb, ridge1, ridge2], [Ec, Ed, Pd, Pc], [Pc, Pd, ridge2, ridge1], [Eb, Ec, Pc, Pb], [Ed, Ea, Pa, Pd]]
        : [[Ea, Eb, ridge1, ridge2], [Ec, Ed, ridge2, ridge1]];
    const hips = yosemune ? [[Eb, Ec, ridge1], [Ed, Ea, ridge2]] : [];   // a yosemune's: a triangle of tiles down from each end of its ridge
    const edges = irimoya || yosemune ? [[Ea, Eb], [Eb, Ec], [Ec, Ed], [Ed, Ea]] : null;
    const under = (p) => [p[0], p[1] - thick, p[2]];
    mesh.finish = roofed.finish;
    for (const [e0, e1, r1, r2] of slopes) {   // each slope as thick as what it is of: its eave and its two verges
        mesh.quad(e0, e1, r1, r2, roofColor);
        if (!edges) for (const [p, q] of [[e0, e1], [e1, r1], [r2, e0]]) mesh.quad(q, p, under(p), under(q), shade(roofColor, 0.8));
    }
    for (const [e0, e1, r] of hips) mesh.tri(e0, e1, r, roofColor);
    if (edges) for (const [p, q] of edges) mesh.quad(q, p, under(p), under(q), shade(roofColor, 0.8));
    if (tiled) {   // the ridge, capped — tile on tile — and a tile stood up at either end of it; the hips capped too
        const dark = shade(roofColor, 0.8), top = height - 0.16;
        mesh.line([ridge1, ridge2], 0.26, dark);
        mesh.line([[ridge1[0], top + 0.14, ridge1[2]], [ridge2[0], top + 0.14, ridge2[2]]], 0.16, dark);
        for (const [r, way] of [[ridge1, -1], [ridge2, 1]]) mesh.unit([r[0] + u[0] * way * 0.07, r[2] + u[1] * way * 0.07], u, 0.07, 0.15, top - 0.12, top, dark, false);
        if (irimoya) for (const [p, q] of [[Ea, Pa], [Eb, Pb], [Ec, Pc], [Ed, Pd]]) mesh.line([[p[0], p[1] + 0.05, p[2]], [q[0], q[1] + 0.05, q[2]]], 0.18, dark);
        for (const [e0, e1, r] of hips) for (const p of [e0, e1]) mesh.line([[p[0], p[1] + 0.05, p[2]], [r[0], r[1] + 0.04, r[2]]], 0.18, dark);
    }
    mesh.finish = 0;
    mesh.as(TAG.wood, () => {   // the boards under it
        if (irimoya || yosemune) mesh.polygon([Ea, Eb, Ec, Ed].map(under), shade(wood, 1.1), true);
        else for (const [e0, e1, r1, r2] of slopes) mesh.quad(under(r2), under(r1), under(e1), under(e0), shade(wood, 1.1));
    });
    if (front >= 0.5) {   // the beams that reach out under the eave of the front, one from every post, and the one that lies along them
        const o = front * 0.72, y = eave - dropOf(o) - thick - 0.06;
        for (let k = 0; k <= nb; k++) { const at = Math.min(W - 0.07, Math.max(0.07, k * bay)); mesh.line([on(uw, at, eave - thick - 0.1, 0.02), on(uw, at, y, o + 0.1)], 0.07, wood); }
        mesh.line([on(uw, -ev.a * 0.5, y + 0.03, o), on(uw, W + ev.b * 0.5, y + 0.03, o)], 0.08, wood);
    }
    mesh.as(TAG.wall, () => {   // the gables, as the walls under them — of a hipped one, the small ones over its hips
        const endB = wallsUp[(fi + k0 + 1) % 4], endA = wallsUp[(fi + k0 + 3) % 4];
        const dressed = (w) => tsuma && w === uw;   // the gable to the street: white, over its timbers
        const [c1, f1] = dressed(endB) ? [GABLE_WHITE, FINISH.plaster] : skinOf(walls[(fi + k0 + 1) % 4], floors - 1), [c2, f2] = dressed(endA) ? [GABLE_WHITE, FINISH.plaster] : skinOf(walls[(fi + k0 + 3) % 4], floors - 1);
        if (irimoya) {
            mesh.finish = FINISH.plaster;
            mesh.tri(Pb, Pc, ridge1, GABLE_WHITE); mesh.tri(Pd, Pa, ridge2, GABLE_WHITE);
        } else if (!yosemune) {
            mesh.finish = f1; mesh.tri([b[0], eave, b[1]], [c[0], eave, c[1]], [m1[0], height, m1[1]], c1);
            mesh.finish = f2; mesh.tri([d[0], eave, d[1]], [a[0], eave, a[1]], [m2[0], height, m2[1]], c2);
        }
        mesh.finish = 0;
    });
    if (tsuma) {   // the gable to the street: its tie beam, a post up the middle to the ridge, braces out from it
        const peak = [m2[0], height - 0.2, m2[1]], at = (s0, y) => on(uw, s0, y, 0.03);
        mesh.line([at(0.05, eave - 0.05), at(W - 0.05, eave - 0.05)], 0.12, wood);
        mesh.line([at(W / 2, eave), [peak[0] + uw.out[0] * 0.03, peak[1], peak[2] + uw.out[1] * 0.03]], 0.1, wood);
        for (const s0 of [W * 0.2, W * 0.8]) mesh.line([at(s0, eave), at(W / 2, eave + (height - eave) * 0.55)], 0.07, wood);
        mesh.line([at(W * 0.12, eave + (height - eave) * 0.3), at(W * 0.88, eave + (height - eave) * 0.3)], 0.06, wood);
    }
    if (irimoya) {   // the little gables: a lattice over each, and the boards of their verges
        for (const [p, q, r] of [[Pb, Pc, ridge1], [Pd, Pa, ridge2]]) {
            const n = 5;
            for (let k = 1; k < n; k++) { const f = k / n, lo = [p[0] + (q[0] - p[0]) * f, p[1], p[2] + (q[2] - p[2]) * f], top = Math.min(r[1], p[1] + (r[1] - p[1]) * (1 - Math.abs(f - 0.5) * 2)); mesh.line([lo, [lo[0], top - 0.05, lo[2]]], 0.035, wood); }
            mesh.line([p, r, q], 0.12, shade(wood, 0.9));
        }
    }
    // A lookout on the ridge (望楼): a small room of windows, under its own little hipped roof.
    if (towerAt >= 0) {
        const at = [ridge2[0] + (ridge1[0] - ridge2[0]) * towerAt, ridge2[2] + (ridge1[2] - ridge2[2]) * towerAt], half = Math.min(1.25, spanned * 0.22, ridgeLen * 0.2);
        const y0 = eave + rise * 0.35, y1 = height + 1.9, side = [-u[1], u[0]];
        mesh.storey = floors;   // (its windows: of a storey over the top one)
        mesh.lookout = { at, half: half + 0.45 };   // (where it stands over the ridge: the house is as high as its ridge, the lookout over that)
        mesh.as(TAG.wall, () => { mesh.finish = FINISH.plaster; mesh.box(at, u, half, half, y0, y1, GABLE_WHITE, GABLE_WHITE); mesh.finish = 0; });
        const corner = (a0, s0) => [at[0] + u[0] * a0 + side[0] * s0, at[1] + u[1] * a0 + side[1] * s0];
        // A window across each side, in its frame: its walls turned as the house's are, that each looks out.
        let ring = [corner(-half, -half), corner(half, -half), corner(half, half), corner(-half, half)];
        if (Math.sign(area2(ring)) !== Math.sign(area2(lot))) ring = ring.reverse();
        mesh.use = USE.flat;
        for (const w of wallsOf(ring)) {
            cardOn(mesh, w, w.len * 0.12, w.len * 0.88, height + 0.6, y1 - 0.35, glass, lit(0.4), 0.02);
            mesh.line([on(w, w.len * 0.1, height + 0.58, 0.03), on(w, w.len * 0.9, height + 0.58, 0.03), on(w, w.len * 0.9, y1 - 0.33, 0.03), on(w, w.len * 0.1, y1 - 0.33, 0.03), on(w, w.len * 0.1, height + 0.58, 0.03)], 0.06, wood);
            for (const f of [0.35, 0.65]) mesh.line([on(w, w.len * f, height + 0.6, 0.03), on(w, w.len * f, y1 - 0.35, 0.03)], 0.04, wood);
        }
        const ov = 0.4, Y = y1, apex = y1 + 0.95, R = half * 0.35;
        const E = [corner(-half - ov, -half - ov), corner(half + ov, -half - ov), corner(half + ov, half + ov), corner(-half - ov, half + ov)].map(p => [p[0], Y - ov * 0.45, p[1]]);
        const r0 = [at[0] - u[0] * R, apex, at[1] - u[1] * R], r1 = [at[0] + u[0] * R, apex, at[1] + u[1] * R];
        mesh.as(TAG.roof, () => {
            mesh.finish = roofed.finish;
            mesh.quad(E[0], E[1], r1, r0, roofColor); mesh.quad(E[2], E[3], r0, r1, roofColor);
            mesh.tri(E[1], E[2], r1, roofColor); mesh.tri(E[3], E[0], r0, roofColor);
            mesh.finish = 0;
        });
        mesh.as(TAG.wood, () => mesh.polygon(E.map(p => [p[0], p[1] - 0.05, p[2]]), shade(wood, 1.1), true));
        if (tiled) mesh.line([r0, r1], 0.2, shade(roofColor, 0.8));
    }
    let mast = null;
    if (s() < 0.4) mast = [(m1[0] + m2[0]) / 2 + u[0] * range(s, -1, 1), height, (m1[1] + m2[1]) / 2 + u[1] * range(s, -1, 1)];   // a television aerial on the ridge
    if (towerAt >= 0) mast = null;
    pitched(mesh, seed, irimoya ? [slopes[1], slopes[3]] : slopes, [ridge1, ridge2], { mast, old: true, deck: floors === 2 && !irimoya, context });
    gutter(Ea, Eb, outAB, tsuma && !wingDeep ? b : null, Eb);
    gutter(Ec, Ed, outCD, tsuma || wingDeep ? null : d, Ed);
    }
    // A lower part at the back, of one storey, under a roof that leans on the house (下屋).
    if (wingDeep) {
        const [m3, l2, l3, m0] = [outline[(fi + 2) % 4], lot[(fi + 2) % 4], lot[(fi + 3) % 4], outline[(fi + 3) % 4]];
        const wing = wallsOf([m3, l2, l3, m0]), wy = Math.min(ground, 2.6), fall = 0.3, top = wy + wingDeep * fall + 0.1, over = 0.4;
        mesh.mat = TAG.wall;
        for (const w of wing.slice(0, 3)) {
            const [color, finish, joint] = skinOf(w === wing[1] ? rear : sides[w === wing[0] ? 0 : 1], 0), spans = w === wing[1] && w.len > 2.4 && det() < 0.7 ? [[w.len * 0.5 - 0.5, w.len * 0.5 + 0.5, 1]] : [];
            const holes = { ...windowed, y0: 1, y1: Math.min(wy - 0.3, 1.9), spans };
            mesh.finish = finish; mesh.storey = 0;
            storeyWall(mesh, w, 0, wy, color, holes);
            if (joint) joints(mesh, w, 0, wy, spans, holes.y0, holes.y1, joint, color);
        }
        mesh.finish = 0;
        mesh.as(TAG.wall, () => {   // its sides up to its roof
            for (const [w, high] of [[wing[0], true], [wing[2], false]]) {
                const [color, finish] = skinOf(sides[w === wing[0] ? 0 : 1], 0), p = w === wing[0] ? m3 : l3, q = w === wing[0] ? l2 : m0;
                mesh.finish = finish;
                mesh.tri([p[0], wy, p[1]], [q[0], wy, q[1]], high ? [p[0], top, p[1]] : [q[0], top, q[1]], color);
            }
            mesh.finish = 0;
        });
        mesh.as(TAG.concrete, () => { for (const w of wing.slice(0, 3)) band(mesh, w, 0, w.len, 0, 0.2, MINKA_STONE, 0.05); });
        mesh.mat = TAG.roof;
        const low = (p) => [p[0], p[1] - (tiled ? 0.12 : 0.06), p[2]];
        const dir = [(m0[0] - m3[0]) / Math.hypot(m0[0] - m3[0], m0[1] - m3[1]), (m0[1] - m3[1]) / Math.hypot(m0[0] - m3[0], m0[1] - m3[1])], out = [-rearOut[0], -rearOut[1]];
        const P = (p, along, o, y) => [p[0] + dir[0] * along + rearOut[0] * o, y, p[1] + dir[1] * along + rearOut[1] * o];
        const hi0 = P(m3, -0.25, 0, top), hi1 = P(m0, 0.25, 0, top), lo0 = P(m3, -0.25, wingDeep + over, wy - over * fall), lo1 = P(m0, 0.25, wingDeep + over, wy - over * fall);
        void out;
        mesh.finish = roofed.finish;
        mesh.quad(lo0, lo1, hi1, hi0, roofColor);
        mesh.quad(lo1, lo0, low(lo0), low(lo1), shade(roofColor, 0.8));
        mesh.finish = 0;
        mesh.as(TAG.wood, () => mesh.quad(low(hi0), low(hi1), low(lo1), low(lo0), shade(wood, 1.1)));
        if (guttered) gutter(lo0, lo1, rearOut, l3, lo1); else lineOn(mesh, wing[1], 0.14, 0, 0.14, wy - 0.1, 0.07, 0.06, shade(SILVER, 0.8));   // its gutter and downpipe
    }
}

// Furnishes a flat roof at height y until it is as crowded as `density` says.
// blocked: the plans of whatever stands on it already (the next mass up, a shaft against the wall).
// A building on a roof (see the top of the file). c: its middle in plan, axis: the way its long side runs, hl and hw: half its
// length and width. rooms: { glass, seed, use } makes it a penthouse — the colour of its glass, the code of each pane, what is
// behind them. low: no taller than a storey and nothing on it — for a roof that is itself well over the eaves.
function roofHouse(mesh, r, c, axis, hl, hw, y, { wall, roof, rooms = null, low = false }) {
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + axis[0] * a * hl - axis[1] * b * hw, c[1] + axis[1] * a * hl + axis[0] * b * hw]);
    if (rooms && !low) {
        const h = range(r, 3.1, 3.8), bay = range(r, 2.6, 3.6), use = mesh.use;
        mesh.as(TAG.wall, () => mesh.box(c, axis, hl, hw, y, y + h, wall, roof));
        mesh.as(TAG.concrete, () => mesh.box(c, axis, hl + 0.6, hw + 0.6, y + h, y + h + 0.25, SLAB, roof));
        mesh.use = rooms.use;
        wallsOf(corners).forEach((w, i) => {
            if (w.len < 3 || (i % 2 && r() < 0.5)) return;   // an end wall is as often blank
            const n = Math.max(1, Math.floor((w.len - 1) / bay)), each = (w.len - 1) / n;
            for (let k = 0; k < n; k++) cardOn(mesh, w, 0.75 + k * each, 0.25 + (k + 1) * each, y + 0.5, y + h - 0.45, rooms.glass, rooms.seed(), 0.03);
        });
        mesh.use = use;
        return;
    }
    const h = low ? range(r, 2.6, 3.2) : range(r, 3, 5.5), look = r(), extra = low ? 1 : r();
    if (look < 0.4) mesh.as(TAG.metal, () => mesh.box(c, axis, hl, hw, y, y + h, LOUVRE, roof));
    else {
        mesh.as(TAG.wall, () => mesh.box(c, axis, hl, hw, y, y + h, look < 0.8 ? wall : shade(wall, 0.85), roof));
        mesh.as(TAG.metal, () => { for (const w of wallsOf(corners)) if (w.len > 3) band(mesh, w, 0.6, w.len - 0.6, y + h * 0.5, y + h - 0.5, LOUVRE, 0.05); });
    }
    if (extra < 0.3 && hl > 3 && hw > 2.2) mesh.as(TAG.metal, () => mesh.box([c[0] + axis[0] * hl * 0.3, c[1] + axis[1] * hl * 0.3], axis, hl * 0.45, hw * 0.6, y + h, y + h + range(r, 1.2, 2.2), LOUVRE, roof));
    else if (extra < 0.65 && hw > 1.2) for (let n = Math.min(6, Math.floor((hl * 2 - 1.5) / 1.8)), k = 0; k < n; k++) {
        const d = (k - (n - 1) / 2) * 1.8;
        mesh.box([c[0] + axis[0] * d, c[1] + axis[1] * d], axis, 0.62, 0.48, y + h + 0.1, y + h + 1.7, PLANT, FAN);
    }
}

function furnish(mesh, r, poly, y, options) {
    mesh.as(TAG.equipment, () => {
        if (options.deck === 'parking') carPark(mesh, options.own, poly, y, options);
        else if (options.deck === 'terrace') roofGarden(mesh, options.own, poly, y, options);
        else {
            // What of it is free to stand things on. Where that is little, or fields would cover little of it, it is strewn.
            const free = Math.max(0, Math.abs(area2(poly)) / 2 - (options.blocked ?? []).reduce((sum, shape) => sum + Math.abs(area2(shape)) / 2, 0));
            if (free < (options.bigRoof ?? BIG_ROOF) || !layout(mesh, r, poly, y, { ...options, free })) place(mesh, r, poly, y, options);
        }
    });
}

// A large flat roof laid out in fields (see the top of the file). False, and nothing built, when its whole fields are too few to be most of it.
const BIG_ROOF = 1500;   // m², where the document does not say
function layout(mesh, r, poly, y, { blocked = [], menu, density, wall, roof, heads = 0, houses = 0, pent = null, low = false, free: open = Math.abs(area2(poly)) / 2 }) {
    const box = boxOf(poly), ax = box.axis, sd = [-ax[1], ax[0]];
    const at = (u, v) => [box.centre[0] + ax[0] * u + sd[0] * v, box.centre[1] + ax[1] * u + sd[1] * v];   // u along the roof, v across it, from its middle
    const local = (p) => [(p[0] - box.centre[0]) * ax[0] + (p[1] - box.centre[1]) * ax[1], (p[0] - box.centre[0]) * sd[0] + (p[1] - box.centre[1]) * sd[1]];
    const taken = (p) => blocked.some(shape => within(p, shape));
    // Bays of nine to twelve metres, two or three of them to a field along the roof and two across it.
    const bay = range(r, 9, 12), nu = Math.max(1, Math.round(box.long / (bay * (2 + Math.floor(r() * 2))))), nv = Math.max(1, Math.round(box.short / (bay * 2)));
    const du = box.long / nu, dv = box.short / nv, corners = blocked.flat().map(local), fields = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const u0 = -box.long / 2 + i * du, v0 = -box.short / 2 + j * dv;
        // Whole: all of it roof, and nothing standing on it.
        let whole = !corners.some(([u, v]) => u > u0 && u < u0 + du && v > v0 && v < v0 + dv);
        for (let a = 0; a <= 4 && whole; a++) for (let b = 0; b <= 4 && whole; b++) {
            const p = at(u0 + 1 + ((du - 2) * a) / 4, v0 + 1 + ((dv - 2) * b) / 4);
            whole = within(p, poly) && !taken(p);
        }
        fields.push({ i, j, u0, v0, u1: u0 + du, v1: v0 + dv, whole, use: null, head: false });
    }
    const free = () => fields.filter(f => f.whole && !f.use && !f.head), count = free().length;
    if (!count || count * du * dv < open * 0.45) return false;
    const take = (use) => { const list = free(); if (!list.length) return null; const f = list[Math.floor(r() * list.length)]; f.use = use; return f; };
    const beside = (f) => fields.find(g => g.whole && !g.use && !g.head && g.j === f.j && Math.abs(g.i - f.i) === 1);

    // ---- what each field is for: most of them nothing ----
    const weight = (name) => menu.find(m => m[0] === name)?.[1] ?? 0;
    let budget = density > 0 ? Math.max(1, Math.round(count * Math.min(0.42, 0.12 + density * 0.35))) : 0;   // a roof told to carry nothing has its seams and its stair heads
    for (let k = houses > 0 && density > 0 ? Math.min(6, Math.max(1, Math.round((open / 1000) * houses))) : 0; k > 0; k--) take('house');   // high up: buildings of its own, a field each
    for (let k = Math.min(5, Math.max(1, Math.round(Math.abs(area2(poly)) / 2 / 2500))); k > 0 && budget > 0; k--, budget--) take('yard');
    const others = [['solar', weight('solar') * 1.2], ['rooflights', weight('skylight') * 1.5], ['planted', weight('green')], ['court', du >= 25 && dv >= 15 ? weight('court') : 0]].filter(o => o[1] > 0);
    for (let courts = 0; budget > 0 && others.length; budget--) {
        const use = weighted(r, others), f = use === 'court' && courts++ ? null : take(use);
        if (f && use === 'solar' && budget > 1 && r() < 0.6) { const more = beside(f); if (more) { more.use = 'solar'; budget--; } }   // an array may run on over the next field
    }

    const P = (u, v, h) => { const p = at(u, v); return [p[0], y + h, p[1]]; };
    const stand = (u, v, halfU, halfV, h0, h1, color, top = color) => mesh.box(at(u, v), ax, halfU, halfV, y + h0, y + h1, color, top);
    const inside = (f, margin) => ({ u0: f.u0 + margin, u1: f.u1 - margin, v0: f.v0 + margin, v1: f.v1 - margin, u: (f.u0 + f.u1) / 2, v: (f.v0 + f.v1) / 2, hu: (f.u1 - f.u0) / 2 - margin, hv: (f.v1 - f.v0) / 2 - margin });
    // So many things a pitch apart, centred on a stretch from a to b: where each stands.
    const row = (a, b, pitch) => { const n = Math.max(1, Math.floor((b - a) / pitch) + 1); return Array.from({ length: n }, (_, k) => (a + b) / 2 + (k - (n - 1) / 2) * pitch); };

    // ---- the seams between the fields: a low upstand wherever the roof is ----
    const seamed = shade(roof, 1.12), edge = inset(poly, 0.6) ?? poly;
    const seam = (from, to) => {
        const len = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.ceil(len / 1.5), point = (k) => [from[0] + ((to[0] - from[0]) * k) / n, from[1] + ((to[1] - from[1]) * k) / n];
        const dir = [(to[0] - from[0]) / len, (to[1] - from[1]) / len];
        for (let k = 0, start = -1; k <= n + 1; k++) {
            const p = k <= n ? point(k) : null, on = !!p && within(p, edge) && !taken(p);
            if (on && start < 0) start = k;
            if (!on && start >= 0) {
                const a = point(start), b = point(k - 1), half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
                if (half > 1) mesh.box([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dir, half, 0.14, y, y + 0.16, seamed);
                start = -1;
            }
        }
    };
    for (let i = 1; i < nu; i++) seam(at(-box.long / 2 + i * du, -box.short / 2), at(-box.long / 2 + i * du, box.short / 2));
    for (let j = 1; j < nv; j++) seam(at(-box.long / 2, -box.short / 2 + j * dv), at(box.long / 2, -box.short / 2 + j * dv));

    // ---- stair heads, every fifty metres or so, each in the corner of a bare field ----
    for (let k = heads ? Math.min(8, Math.max(heads, Math.round(box.long / 50) * (box.short > 60 ? 2 : 1))) : 0; k > 0; k--) {
        const list = free(), f = list.length ? list[Math.floor(r() * list.length)] : null;
        if (!f) break;
        f.head = true;
        const long = range(r, 3, 4.8), wide = range(r, 2.4, 3.4), h = range(r, 2.6, 3.4), u = r() < 0.5 ? f.u0 + 1.6 + long / 2 : f.u1 - 1.6 - long / 2, v = r() < 0.5 ? f.v0 + 1.6 + wide / 2 : f.v1 - 1.6 - wide / 2, extra = r();
        stand(u, v, long / 2, wide / 2, 0, h, wall, roof);
        if (extra < 0.3) stand(u + long * 0.15, v, long * 0.3, wide * 0.32, h, h + 1.6, wall, roof);
        else if (extra < 0.5) { stand(u, v, 0.8, 0.8, h, h + 0.5, FRAME); mesh.drum(at(u, v), Math.min(1.1, wide / 2 - 0.3), y + h + 0.5, y + h + 2.3, TANK); }
    }

    for (const f of fields) {
        if (!f.whole) continue;
        if (f.use === 'house') {   // a service house or a penthouse, over most of the field
            const a = inside(f, range(r, 2, 4)), hl = a.hu * range(r, 0.55, 1), hw = a.hv * range(r, 0.6, 1);
            roofHouse(mesh, r, at(a.u, a.v), ax, hl, hw, y, { wall, roof, low, rooms: pent && r() < 0.6 ? pent : null });
        } else if (f.use === 'yard') {   // the plant, behind a louvred screen: rows of units, of cooling towers, of condensers
            const a = inside(f, range(r, 2, 3.5)), high = range(r, 2, 2.8), open = r() < 0.5 ? 0.6 : 1;
            stand(a.u, a.v, a.hu, a.hv, 0, 0.1, PLINTH);
            mesh.as(TAG.metal, () => {
                stand(a.u, a.v0, a.hu, 0.07, 0.1, high, LOUVRE); stand(a.u, a.v1, a.hu, 0.07, 0.1, high, LOUVRE);
                stand(a.u0, a.v, 0.07, a.hv, 0.1, high, LOUVRE); stand(a.u1, a.v - a.hv * (1 - open), 0.07, a.hv * open, 0.1, high, LOUVRE);   // …with a way in
            });
            for (const v of row(a.v0 + 2, a.v1 - 2, 3.3)) {
                const what = weighted(r, [['units', 5], ['cooling', 2.5], ['condensers', 2], ['none', 1]]), room = a.hu * 2 - 3, span = room * range(r, 0.55, 1), from = a.u0 + 1.5 + r() * (room - span);
                if (what === 'units') for (const u of row(from + 0.7, from + span - 0.7, 1.7)) stand(u, v, 0.62, 0.48, 0.2, 1.9, PLANT, FAN);
                else if (what === 'cooling') for (const u of row(from + 1.4, from + span - 1.4, 3.2)) { mesh.drum(at(u, v), 1.3, y + 0.3, y + 2.3, 0xc7c2b4); mesh.drum(at(u, v), 0.9, y + 2.3, y + 2.65, FAN); }
                else if (what === 'condensers') { const h = range(r, 0.8, 1.4); for (const u of row(from + 0.5, from + span - 0.5, 1.15)) mesh.unit(at(u, v), ax, 0.45, 0.2, y + 0.22, y + 0.22 + h, PLANT); }
            }
            const next = r() < 0.7 ? beside(f) : null;   // a duct out of it, along the seam into the bare field beside it
            if (next) {
                const toward = next.i > f.i ? 1 : -1, v = f.v0 + 1.4, start = toward > 0 ? a.u1 : a.u0, reach = (next.u1 - next.u0) * range(r, 0.45, 0.9);
                stand(start + (toward * reach) / 2, v, reach / 2, 0.3, 0.35, 0.9, SILVER);
                stand(start + toward * (reach + 0.7), v, 0.7, 0.55, 0.1, 1.5, PLANT, FAN);
            }
        } else if (f.use === 'solar') {   // an array: tables of panels in rows, all tilted the one way
            const a = inside(f, 1.6), table = range(r, 8, 12);
            for (let v = a.v0; v + 1.1 <= a.v1; v += 1.7) for (let u = a.u0; u + 2 <= a.u1; u += table + 0.5) {
                const end = Math.min(a.u1, u + table);
                mesh.quad(P(u, v, 0.25), P(end, v, 0.25), P(end, v + 1, 0.8), P(u, v + 1, 0.8), SOLAR);
            }
        } else if (f.use === 'rooflights') {   // long glazed ridges, or a grid of small rooflights
            const a = inside(f, 2.6), pitch = range(r, 5, 7.5);
            if (r() < 0.45) for (const v of row(a.v0 + 0.8, a.v1 - 0.8, pitch)) stand(a.u, v, a.hu, 0.8, 0, 0.6, FRAME, SKYLIGHT);
            else for (const u of row(a.u0 + 0.8, a.u1 - 0.8, pitch)) for (const v of row(a.v0 + 0.8, a.v1 - 0.8, pitch)) stand(u, v, 0.8, 0.8, 0, 0.45, FRAME, SKYLIGHT);
        } else if (f.use === 'planted') {   // a planted roof: two beds and the path between them
            const a = inside(f, range(r, 1.5, 3)), path = 0.9, bed = (a.hu - path) / 2, green = pick(r, GREENS);
            mesh.as(TAG.green, () => { for (const way of [-1, 1]) stand(a.u + way * (bed + path), a.v, bed, a.hv, 0, 0.3, PLINTH, green); });
        } else if (f.use === 'court') {   // a ball court behind its fence
            stand((f.u0 + f.u1) / 2, (f.v0 + f.v1) / 2, 10.5, 5.5, 0, 0.06, PITCH);
            const c = [(f.u0 + f.u1) / 2, (f.v0 + f.v1) / 2], post = (a, b, h) => P(c[0] + a * 10.7, c[1] + b * 5.7, h);
            for (const [[a0, b0], [a1, b1]] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) mesh.quad(post(a0, b0, 0), post(a1, b1, 0), post(a1, b1, 3), post(a0, b0, 3), 0x3f5f4a);
        } else if (!f.head && density > 0) {   // a bare field: now and then a row of vents, or a hatch
            const what = r();
            if (what < 0.22) { const v = range(r, f.v0 + 3, f.v1 - 3); for (const u of row(f.u0 + 4, f.u1 - 4, range(r, 2.4, 3.6))) mesh.drum(at(u, v), 0.3, y, y + 0.7, SILVER, 8); }
            else if (what < 0.32) stand(range(r, f.u0 + 3, f.u1 - 3), range(r, f.v0 + 3, f.v1 - 3), 0.5, 0.5, 0, 0.4, FRAME, SKYLIGHT);
        }
    }
    return true;
}
function place(mesh, r, poly, y, { blocked = [], menu, density, wall, roof, heads = 0, pent = null, low = false }) {
    const box = boxOf(poly), side = [-box.axis[1], box.axis[0]];
    // The roof as a grid of cells along its own long side; a cell is free when it and a walkway round it lie on the roof.
    const cell = Math.max(0.8, Math.max(box.long, box.short) / 90), nu = Math.floor(box.long / cell), nv = Math.floor(box.short / cell);
    if (nu < 2 || nv < 2) return;
    const at = (i, j) => [box.centre[0] + box.axis[0] * (i - nu / 2) * cell + side[0] * (j - nv / 2) * cell,
        box.centre[1] + box.axis[1] * (i - nu / 2) * cell + side[1] * (j - nv / 2) * cell];
    const free = new Uint8Array(nu * nv), pad = 0.7 / cell;
    let open = 0;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const corners = [at(i - pad, j - pad), at(i + 1 + pad, j - pad), at(i + 1 + pad, j + 1 + pad), at(i - pad, j + 1 + pad)], spots = [...corners, at(i + 0.5, j + 0.5)];
        if (corners.every(p => within(p, poly)) && !blocked.some(taken => spots.some(p => within(p, taken)))) { free[i * nv + j] = 1; open++; }
    }
    if (!open) return;
    let used = 0;
    const placed = [];
    // A clear spot of that size in metres, along the roof's long side or across it — or null when there is none left.
    const take = (long, wide) => {
        for (const turned of r() < 0.75 ? [false, true] : [true, false]) {
            const a = Math.max(1, Math.ceil((turned ? wide : long) / cell)), b = Math.max(1, Math.ceil((turned ? long : wide) / cell)), spots = [];
            for (let i = 0; i + a <= nu; i++) next: for (let j = 0; j + b <= nv; j++) {
                for (let di = 0; di < a; di++) for (let dj = 0; dj < b; dj++) if (!free[(i + di) * nv + j + dj]) continue next;
                spots.push(i * nv + j);
            }
            if (!spots.length) continue;
            const spot = spots[Math.floor(r() * spots.length)], i = Math.floor(spot / nv), j = spot % nv;
            for (let di = 0; di < a; di++) for (let dj = 0; dj < b; dj++) free[(i + di) * nv + j + dj] = 0;
            used += a * b;
            placed.push(at(i + a / 2, j + b / 2));
            return { c: placed.at(-1), axis: turned ? side : box.axis };
        }
        return null;
    };
    const along = (s, d) => [s.c[0] + s.axis[0] * d, s.c[1] + s.axis[1] * d];
    const things = {
        head() {   // the stair and lift head, often with the lift's machine room, a tank or a rod on top
            const long = range(r, 3, 4.8), wide = range(r, 2.4, 3.4), h = range(r, 2.6, 3.4), s = take(long + 0.8, wide + 0.8), extra = r();
            if (!s) return false;
            mesh.box(s.c, s.axis, long / 2, wide / 2, y, y + h, wall, roof);
            if (extra < 0.3) mesh.box(along(s, long * 0.15), s.axis, long * 0.3, wide * 0.32, y + h, y + h + 1.6, wall, roof);
            else if (extra < 0.6) { mesh.box(s.c, s.axis, 0.8, 0.8, y + h, y + h + 0.5, FRAME); mesh.drum(s.c, Math.min(1.1, wide / 2 - 0.3), y + h + 0.5, y + h + 2.3, TANK); }
            if (r() < 0.3) { const c = along(s, -long * 0.35); mesh.line([[c[0], y + h, c[1]], [c[0], y + h + 2.5, c[1]]], 0.05, FRAME); }
            return true;
        },
        house() {   // a building of its own: a service house, or a penthouse
            const long = range(r, 6, 13), wide = range(r, 4, 7), s = take(long + 1.2, wide + 1.2);
            if (s) roofHouse(mesh, r, s.c, s.axis, long / 2, wide / 2, y, { wall, roof, low, rooms: pent && r() < 0.5 ? pent : null });
            return !!s;
        },
        tank() {   // a water tank on its stand: a drum, or a panel tank
            const s = take(2.8, 2.8);
            if (!s) return false;
            mesh.box(s.c, s.axis, 0.95, 0.95, y, y + 0.9, FRAME);
            if (r() < 0.5) mesh.drum(s.c, 1.05, y + 0.9, y + range(r, 2.5, 3.3), TANK);
            else mesh.box(s.c, s.axis, 1.15, 0.9, y + 0.9, y + 2.7, TANK);
            return true;
        },
        heater() {   // a solar water heater, as on so many houses in Japan: a dark panel tilted to the sky on its legs, its white tank along the top
            const s = take(2.4, 1.8);
            if (!s) return false;
            const across = [-s.axis[1], s.axis[0]], p = (d, w, hh) => [s.c[0] + s.axis[0] * d + across[0] * w, y + hh, s.c[1] + s.axis[1] * d + across[1] * w];
            mesh.quad(p(-1, -0.7, 0.25), p(1, -0.7, 0.25), p(1, 0.45, 1.05), p(-1, 0.45, 1.05), SOLAR);
            const tank = p(0, 0.62, 0);
            mesh.box([tank[0], tank[2]], s.axis, 1.05, 0.2, y + 0.95, y + 1.38, TANK);
            for (const d of [-0.9, 0.9]) { mesh.line([p(d, -0.65, 0), p(d, -0.65, 0.25)], 0.04, FRAME); mesh.line([p(d, 0.45, 0), p(d, 0.45, 1.05)], 0.04, FRAME); }
            return true;
        },
        vents() {   // the stacks of a house's drains and its kitchen: a pipe or a few, capped
            const s = take(1.2, 1.2);
            if (!s) return false;
            for (let n = 1 + Math.floor(r() * 3), k = 0; k < n; k++) {
                const c = along(s, (k - (n - 1) / 2) * 0.35), top = y + range(r, 0.45, 1.0);
                mesh.drum(c, 0.06, y, top, SILVER, 8); mesh.drum(c, 0.1, top, top + 0.06, FRAME, 8);
            }
            return true;
        },
        cabinet() {   // the high-voltage cabinet
            const s = take(3, 2);
            if (s) mesh.box(s.c, s.axis, 1.1, 0.6, y, y + 2.2, CABINET);
            return !!s;
        },
        condensers() {   // a row of small air-conditioning units on a plinth
            const count = 2 + Math.floor(r() * 6), pitch = 1.15, s = take(count * pitch + 0.3, 1.4), h = range(r, 0.8, 1.4);
            if (!s) return false;
            mesh.box(s.c, s.axis, (count * pitch) / 2, 0.45, y, y + 0.12, PLINTH);
            for (let k = 0; k < count; k++) mesh.unit(along(s, (k - (count - 1) / 2) * pitch), s.axis, 0.45, 0.2, y + 0.12, y + 0.12 + h, PLANT);
            return true;
        },
        outdoor() {   // a house's: the outdoor unit of an air conditioner, or two, on a low stand
            const count = 1 + Math.floor(r() * 2), pitch = 1.0, s = take(count * pitch + 0.3, 1.1), h = range(r, 0.6, 0.8);
            if (!s) return false;
            mesh.box(s.c, s.axis, (count * pitch) / 2, 0.35, y, y + 0.1, PLINTH);
            for (let k = 0; k < count; k++) mesh.unit(along(s, (k - (count - 1) / 2) * pitch), s.axis, 0.4, 0.15, y + 0.1, y + 0.1 + h, PLANT);
            return true;
        },
        units() {   // large units with a fan on top
            const count = 1 + Math.floor(r() * 4), pitch = 1.6, s = take(count * pitch + 0.3, 1.8);
            if (!s) return false;
            for (let k = 0; k < count; k++) mesh.box(along(s, (k - (count - 1) / 2) * pitch), s.axis, 0.62, 0.48, y + 0.1, y + 1.8, PLANT, FAN);
            return true;
        },
        cooling() {   // cooling towers, in ones to threes
            const count = 1 + Math.floor(r() * 3), pitch = 3.2, s = take(count * pitch, 3.2);
            if (!s) return false;
            for (let k = 0; k < count; k++) { const c = along(s, (k - (count - 1) / 2) * pitch); mesh.drum(c, 1.3, y + 0.2, y + 2.2, 0xc7c2b4); mesh.drum(c, 0.9, y + 2.2, y + 2.55, FAN); }
            return true;
        },
        duct() {   // a run of duct on its supports
            const long = range(r, 4, 12), s = take(long, 1);
            if (s) mesh.box(s.c, s.axis, long / 2, 0.25, y + 0.35, y + 0.85, SILVER);
            return !!s;
        },
        solar() {   // rows of tilted panels
            const long = range(r, 4, 10), wide = range(r, 3, 7.5), s = take(long, wide);
            if (!s) return false;
            const across = [-s.axis[1], s.axis[0]];
            for (let v = -wide / 2 + 0.3; v + 1.1 <= wide / 2; v += 1.6) {
                const p = (d, w, h) => [s.c[0] + s.axis[0] * d + across[0] * w, y + h, s.c[1] + s.axis[1] * d + across[1] * w];
                mesh.quad(p(-long / 2 + 0.2, v, 0.25), p(long / 2 - 0.2, v, 0.25), p(long / 2 - 0.2, v + 1, 0.75), p(-long / 2 + 0.2, v + 1, 0.75), SOLAR);
            }
            return true;
        },
        green() {   // a planted bed or a deck
            const long = range(r, 3, 9), wide = range(r, 2.5, 6), s = take(long, wide);
            if (s) mesh.as(TAG.green, () => mesh.box(s.c, s.axis, long / 2 - 0.2, wide / 2 - 0.2, y, y + 0.3, PLINTH, pick(r, GREENS)));
            return !!s;
        },
        skylight() {
            const s = take(2.4, 2.4);
            if (s) mesh.box(s.c, s.axis, 0.8, 0.8, y, y + 0.45, FRAME, SKYLIGHT);
            return !!s;
        },
        mast() {   // a mobile-phone mast: a pole and its three antennas
            const s = take(1.4, 1.4), h = range(r, 5, 7);
            if (!s) return false;
            mesh.line([[s.c[0], y, s.c[1]], [s.c[0], y + h, s.c[1]]], 0.16, FRAME);
            for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; mesh.box([s.c[0] + Math.cos(a) * 0.35, s.c[1] + Math.sin(a) * 0.35], [-Math.sin(a), Math.cos(a)], 0.15, 0.05, y + h - 1.9, y + h - 0.2, TANK); }
            return true;
        },
        court() {   // a ball court behind its fence, as on a department store
            const s = take(22, 12);
            if (!s) return false;
            mesh.box(s.c, s.axis, 10.5, 5.5, y, y + 0.06, PITCH);
            const across = [-s.axis[1], s.axis[0]], corner = (a, b, h) => [s.c[0] + s.axis[0] * a * 10.7 + across[0] * b * 5.7, y + h, s.c[1] + s.axis[1] * a * 10.7 + across[1] * b * 5.7];
            for (const [[a0, b0], [a1, b1]] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) mesh.quad(corner(a0, b0, 0), corner(a1, b1, 0), corner(a1, b1, 3), corner(a0, b0, 3), 0x3f5f4a);
            return true;
        },
    };
    for (let i = 0; i < heads; i++) things.head();
    for (let misses = 0; used < open * density && misses < 6;) if (!things[weighted(r, menu)]()) misses++;
    // Pipes from one thing to the next, low over the roof: along its long side first, then across.
    for (let k = 1, runs = Math.floor(r() * 5); k < placed.length && k <= runs; k++) {
        const a = placed[k - 1], b = placed[k], d = (b[0] - a[0]) * box.axis[0] + (b[1] - a[1]) * box.axis[1];
        mesh.line([[a[0], y + 0.2, a[1]], [a[0] + box.axis[0] * d, y + 0.2, a[1] + box.axis[1] * d], [b[0], y + 0.2, b[1]]], 0.1, SILVER);
    }
}

// ---------- the roofs of halls ----------

// What a building may be roofed with: building.style.roof, and what buildBuilding says of each.
export const ROOF_TYPES = ['flat', 'shed', 'sawtooth', 'parking', 'terrace'];
// What OpenStreetMap calls a building (building.type) that is a place of work or storage, and one that is a place to shop or to travel from.
const INDUSTRIAL = new Set(['industrial', 'warehouse', 'hangar', 'manufacture', 'factory', 'depot', 'storage_tank', 'shed']);
const RETAIL = new Set(['retail', 'commercial', 'supermarket', 'mall', 'department_store', 'train_station', 'transportation', 'civic', 'public']);
const SHEET = [0x9aa3ab, 0x7d8a94, 0x5f6f7a, 0xb9bec2, 0x8a6f5a, 0x6f8a80, 0x4a5a6a, 0xc9c5bb, 0x4f7fa8, 0x5f8f6a, 0x9a5a48];   // sheet metal, as it is painted
const DECK = 0x55595d, LINES = 0xe9e9e4, TRANSLUCENT = 0xcdd6d8, LAMP = 0xfff1d6, WOOD = 0x8a6f52, WATER = 0x4f7f9a, TILES = [0xa9a49a, 0x9a9c98, 0xb5ada0, 0x8f8a84];

// A face turned to look the way n does, whichever way round its corners are given.
const UP = [0, 1, 0];
const looks = (a, b, c, n) => {
    const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    return (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] >= 0;
};
const quadTo = (mesh, n, a, b, c, d, color) => looks(a, b, c, n) ? mesh.quad(a, b, c, d, color) : mesh.quad(d, c, b, a, color);
const triTo = (mesh, n, a, b, c, color) => looks(a, b, c, n) ? mesh.tri(a, b, c, color) : mesh.tri(c, b, a, color);
// A wall from p to q that looks the way out does.
const wallTo = (p, q, out) => { const w = frame(p, q); return w.out[0] * out[0] + w.out[1] * out[1] >= 0 ? w : frame(q, p); };

// A four-cornered roof as a sheet: at(s, t) is the point s of the way along its long side and t of the way across it (0…1 each).
function sheetOf(top) {
    const box = boxOf(top), along = (i) => { const a = top[i], b = top[(i + 1) % 4]; return Math.abs((b[0] - a[0]) * box.axis[0] + (b[1] - a[1]) * box.axis[1]); };
    const i0 = along(0) >= along(1) ? 0 : 1, [A, B, C, D] = [0, 1, 2, 3].map(k => top[(i0 + k) % 4]);
    const unit = (p, q) => { const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / len, (q[1] - p[1]) / len]; };
    return { long: box.long, short: box.short, along: unit(A, B), across: unit(A, D),
        at: (s, t) => [(A[0] * (1 - s) + B[0] * s) * (1 - t) + (D[0] * (1 - s) + C[0] * s) * t, (A[1] * (1 - s) + B[1] * s) * (1 - t) + (D[1] * (1 - s) + C[1] * s) * t] };
}

// A warehouse roof: sheet metal in low gables side by side, their ridges along the building, with what a shed has on it —
// strips that let the light through, a ventilator along each ridge or a row of them, a gutter in every valley.
function shedRoof(mesh, r, top, y, { wall }) {
    const { at, long, short, along } = sheetOf(top);
    const spans = Math.max(1, Math.round(short / range(r, 18, 32))), wide = short / spans, rise = Math.min(4.5, (wide / 2) * range(r, 0.1, 0.22));
    const sheet = pick(r, SHEET), lit = r() < 0.65 ? range(r, 5, 9) : 0, vents = weighted(r, [['monitor', 2], ['drums', 2], ['none', 1.5]]), every = range(r, 8, 13);
    const P = (s, t, lift) => { const p = at(s, t); return [p[0], y + lift, p[1]]; };
    for (let k = 0; k < spans; k++) {
        const t0 = k / spans, t1 = (k + 1) / spans, tm = (t0 + t1) / 2;
        mesh.as(TAG.roof, () => {
            quadTo(mesh, UP, P(0, t0, 0), P(1, t0, 0), P(1, tm, rise), P(0, tm, rise), sheet);
            quadTo(mesh, UP, P(0, tm, rise), P(1, tm, rise), P(1, t1, 0), P(0, t1, 0), sheet);
        });
        triTo(mesh, [-along[0], 0, -along[1]], P(0, t0, 0), P(0, tm, rise), P(0, t1, 0), wall);   // the gables
        triTo(mesh, [along[0], 0, along[1]], P(1, t0, 0), P(1, tm, rise), P(1, t1, 0), wall);
        if (lit) for (let n = Math.max(1, Math.floor((long - 6) / lit)), i = 0; i < n; i++) {   // translucent sheets, from near the eaves to near the ridge
            const s0 = (3 + ((long - 6) * (i + 0.5)) / n - 0.6) / long, s1 = s0 + 1.2 / long;
            for (const [ta, tb] of [[t0 + (tm - t0) * 0.15, t0 + (tm - t0) * 0.85], [t1 - (t1 - tm) * 0.85, t1 - (t1 - tm) * 0.15]]) {
                const lift = (t) => rise * (1 - Math.abs(t - tm) / (tm - t0)) + 0.05;
                quadTo(mesh, UP, P(s0, ta, lift(ta)), P(s1, ta, lift(ta)), P(s1, tb, lift(tb)), P(s0, tb, lift(tb)), TRANSLUCENT);
            }
        }
        if (vents === 'monitor') mesh.box(at(0.5, tm), along, long * 0.44, 0.7, y + rise - 0.15, y + rise + 0.65, LOUVRE, sheet);
        else if (vents === 'drums') for (let n = Math.max(1, Math.round(long / every)), i = 0; i < n; i++) mesh.drum(at((i + 0.5) / n, tm), 0.45, y + rise - 0.1, y + rise + 0.7, SILVER, 8);
        mesh.line([P(0, tm, rise + 0.04), P(1, tm, rise + 0.04)], 0.3, shade(sheet, 0.85));   // the ridge capping
        if (k) mesh.line([P(0, t0, 0.06), P(1, t0, 0.06)], 0.4, FRAME);   // the valley gutter
    }
    for (const t of [0, 1]) mesh.line([P(0, t, 0), P(1, t, 0)], 0.2, FRAME);   // the eaves gutters
}

// A factory roof: teeth one after another, each a sheet-metal slope down from the head of an upright wall of glass. The glass
// looks as nearly north as the building lets it, away from the sun; where the factory works at night it is lit.
function sawtoothRoof(mesh, r, top, y, { wall, paneSeed }) {
    const { at, long, short, along, across } = sheetOf(top);
    const byLong = Math.abs(along[1]) >= Math.abs(across[1]) * 0.8, dir = byLong ? along : across, side = byLong ? across : along, length = byLong ? long : short;
    const teeth = Math.max(2, Math.round(length / range(r, 6.5, 10))), rise = range(r, 2.2, 3.4), sheet = pick(r, SHEET), tone = pick(r, [SKYLIGHT, 0x5a6f80, 0x8fa3ad]);
    const working = r() < 0.4, south = dir[1] > 0, glassOut = south ? [-dir[0], -dir[1]] : dir;   // south is +z
    const xz = (q, e) => byLong ? at(q, e) : at(e, q);   // q along the teeth, e along a ridge
    const P = (q, e, lift) => { const p = xz(q, e); return [p[0], y + lift, p[1]]; };
    for (let k = 0; k < teeth; k++) {
        const q0 = k / teeth, q1 = (k + 1) / teeth, head = south ? q0 : q1, foot = south ? q1 : q0;   // the glass stands at one, the slope comes down to the other
        mesh.as(TAG.roof, () => quadTo(mesh, UP, P(head, 0, rise), P(head, 1, rise), P(foot, 1, 0), P(foot, 0, 0), sheet));
        const w = wallTo(xz(head, 0), xz(head, 1), glassOut), panes = Math.max(1, Math.round(w.len / 5)), each = w.len / panes;
        mesh.as(TAG.frame, () => face(mesh, w, y, y + rise, FRAME));
        for (let i = 0; i < panes; i++) cardOn(mesh, w, i * each + 0.08, (i + 1) * each - 0.08, y + 0.45, y + rise - 0.18, tone, paneSeed(working ? 0.9 : 0), 0.03);
        triTo(mesh, [-side[0], 0, -side[1]], P(head, 0, 0), P(head, 0, rise), P(foot, 0, 0), wall);   // the ends of the tooth
        triTo(mesh, [side[0], 0, side[1]], P(head, 1, 0), P(head, 1, rise), P(foot, 1, 0), wall);
        mesh.line([P(foot, 0, 0.06), P(foot, 1, 0.06)], 0.35, FRAME);   // the gutter at its foot
    }
}

// What a deck or a terrace is laid out by: the box round the roof as u (along) and v (across) from its middle, and what is free of it.
function deckOf(mesh, poly, y, blocked, margin) {
    const box = boxOf(poly), ax = box.axis, sd = [-ax[1], ax[0]], edge = inset(poly, margin) ?? poly, solid = [...blocked];
    const at = (u, v) => [box.centre[0] + ax[0] * u + sd[0] * v, box.centre[1] + ax[1] * u + sd[1] * v];
    const free = (u, v) => { const p = at(u, v); return within(p, edge) && !solid.some(shape => within(p, shape)); };
    const rect = (u, v, hu, hv) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => at(u + a * hu, v + b * hv));
    return { box, ax, sd, at, free, rect, solid,
        P: (u, v, h) => { const p = at(u, v); return [p[0], y + h, p[1]]; },
        clear: (u, v, hu, hv) => [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]].every(([a, b]) => free(u + a * hu, v + b * hv)),
        stand: (u, v, hu, hv, h0, h1, color, top = color) => mesh.box(at(u, v), ax, hu, hv, y + h0, y + h1, color, top) };
}

// A roof to park on: the way up from below under its own roof, stair heads, and then rows of bays either side of an aisle,
// painted on the deck, with arrows down the aisles, lamps on masts between the rows, and over some rows a roof of solar panels.
function carPark(mesh, r, poly, y, { blocked = [], wall, heads = 0 }) {
    const { box, ax, P, free, clear, rect, solid, stand } = deckOf(mesh, poly, y, blocked, 1), L = box.long, S = box.short;
    const paint = (a, b, c, d) => mesh.as(TAG.paint, () => quadTo(mesh, UP, a, b, c, d, LINES));
    // The ramp: in a corner of the deck, its mouth looking down the building.
    for (let corners = [[1, 1], [-1, 1], [1, -1], [-1, -1]], first = Math.floor(r() * 4), k = 0; k < 4; k++) {
        const [a, b] = corners[(first + k) % 4];
        const u = a * (L / 2 - 10.5), v = b * (S / 2 - 5);
        if (L < 40 || !clear(u, v, 8.5, 3.8)) continue;
        mesh.as(TAG.concrete, () => stand(u, v, 8, 3.4, 0, 3.1, SLAB));
        quadTo(mesh, [-a * ax[0], 0, -a * ax[1]], P(u - a * 8.03, v - 2.8, 0), P(u - a * 8.03, v + 2.8, 0), P(u - a * 8.03, v + 2.8, 2.5), P(u - a * 8.03, v - 2.8, 2.5), 0x1f2226);
        solid.push(rect(u, v, 9, 4.4));
        break;
    }
    // Stair and lift heads, against the long edges.
    for (let k = Math.min(4, Math.max(1, heads, Math.round(L / 60))), tries = 0; k > 0 && tries < 24; tries++) {
        const b = r() < 0.5 ? 1 : -1, u = range(r, -L / 2 + 6, L / 2 - 6), v = b * (S / 2 - 3.4);
        if (!clear(u, v, 3, 2.6)) continue;
        mesh.as(TAG.wall, () => stand(u, v, 2.6, 2.2, 0, 3.3, wall, SLAB));
        mesh.as(TAG.concrete, () => stand(u, v - b * 3, 2.6, 0.9, 2.6, 2.75, SLAB));   // …and the canopy over its door
        solid.push(rect(u, v, 3.2, 2.8));
        k--;
    }
    // The bays: 2.5 m by 5, a row either side of an aisle of 6.5 — and such rows side by side for as wide as the deck is.
    const bay = 2.5, deep = 5, aisle = 6.5, module = deep * 2 + aisle, rows = Math.max(1, Math.floor((S - 2.4) / module)), v0 = -(rows * module) / 2;
    const u0 = -L / 2 + 7.5, count = Math.max(0, Math.floor((L - 15) / bay)), start = u0 + (L - 15 - count * bay) / 2;
    const covered = r() < 0.35 ? Math.floor(r() * rows * 2) : -1;   // which row stands under solar panels
    for (let j = 0; j < rows; j++) for (const [n, va, vb] of [[0, v0 + j * module, v0 + j * module + deep], [1, v0 + (j + 1) * module - deep, v0 + (j + 1) * module]]) {
        const marked = Array.from({ length: count + 1 }, (_, i) => { const u = start + i * bay; return free(u, va) && free(u, vb) && free(u, (va + vb) / 2); });
        marked.forEach((ok, i) => { const u = start + i * bay; if (ok) paint(P(u - 0.06, va, 0.02), P(u + 0.06, va, 0.02), P(u + 0.06, vb, 0.02), P(u - 0.06, vb, 0.02)); });
        const back = n ? vb : va;   // the line along the backs of the bays, where another row backs onto them
        if (n && j < rows - 1) for (let i = 0; i < count; i++) if (marked[i] && marked[i + 1]) paint(P(start + i * bay, back - 0.06, 0.02), P(start + (i + 1) * bay, back - 0.06, 0.02), P(start + (i + 1) * bay, back + 0.06, 0.02), P(start + i * bay, back + 0.06, 0.02));
        if (covered === j * 2 + n) for (let i = 0; i + 5 <= count; i += 5) {   // five bays to a table of panels, on a post at each end
            if (!marked.slice(i, i + 6).every(Boolean)) continue;
            const a = start + i * bay + 0.2, b = start + (i + 5) * bay - 0.2, low = n ? vb + 0.3 : va - 0.3, high = n ? va - 0.2 : vb + 0.2;
            quadTo(mesh, UP, P(a, low, 2.5), P(b, low, 2.5), P(b, high, 3.3), P(a, high, 3.3), SOLAR);
            for (const u of [a + 0.3, b - 0.3]) { mesh.line([P(u, back, 0), P(u, back, 2.62)], 0.14, FRAME); mesh.line([P(u, low, 2.45), P(u, high, 3.25)], 0.12, FRAME); }
        }
    }
    for (let j = 0; j < rows; j++) {
        const v = v0 + j * module + deep + aisle / 2, way = j % 2 ? -1 : 1;   // an arrow down each aisle, every thirty metres or so, one way and then the other
        for (let u = u0 + 12; u < L / 2 - 12; u += 30) {
            if (!free(u, v) || !free(u + way * 2.2, v)) continue;
            paint(P(u, v - 0.08, 0.02), P(u + way * 1.5, v - 0.08, 0.02), P(u + way * 1.5, v + 0.08, 0.02), P(u, v + 0.08, 0.02));
            mesh.as(TAG.paint, () => triTo(mesh, UP, P(u + way * 1.5, v - 0.4, 0.02), P(u + way * 2.3, v, 0.02), P(u + way * 1.5, v + 0.4, 0.02), LINES));
        }
        // Lamps: a mast between this row and the next (or at the edge of the last), a head out over the bays either side.
        const between = j < rows - 1 ? v0 + (j + 1) * module : rows === 1 ? v0 : null;
        if (between !== null) for (let u = u0 + 9; u < L / 2 - 9; u += 27) {
            if (!free(u, between)) continue;
            mesh.as(TAG.concrete, () => stand(u, between, 0.25, 0.25, 0, 0.6, SLAB));
            mesh.line([P(u, between, 0.6), P(u, between, 7.5)], 0.14, FRAME);
            for (const b of rows === 1 ? [1] : [-1, 1]) {
                mesh.line([P(u, between, 7.4), P(u, between + b * 1.3, 7.5)], 0.09, FRAME);
                mesh.light(P(u, between + b * 1.3, 7.37), [0, -1, 0], [ax[0], 0, ax[1]], 0.7, 0.28, LAMP, LIGHT.street);
            }
        }
    }
}

// A roof to walk on: paving in fields with paths between them, and on the fields planted beds, lawns, benches, a pergola,
// a pool, a pavilion.
function roofGarden(mesh, r, poly, y, { blocked = [], wall, heads = 0 }) {
    const { box, P, clear, stand } = deckOf(mesh, poly, y, blocked, 0.8), L = box.long, S = box.short;
    const size = range(r, 11, 17), nu = Math.max(1, Math.round(L / size)), nv = Math.max(1, Math.round(S / size)), du = L / nu, dv = S / nv, path = range(r, 1, 1.6);
    let pavilions = L * S > 2500 ? 2 : 1, stairs = heads ? Math.min(6, Math.max(heads, Math.round(L / 60))) : 0, pools = 1;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const u = -L / 2 + (i + 0.5) * du, v = -S / 2 + (j + 0.5) * dv, hu = du / 2 - path, hv = dv / 2 - path, what = r(), green = GREENS[Math.floor(r() * 3)];
        if (hu < 2 || hv < 2 || !clear(u, v, hu, hv)) continue;   // a field the edge of the roof cuts stays paved
        if (what < 0.26) {   // a planted bed behind its kerb, with shrubs
            mesh.as(TAG.concrete, () => stand(u, v, hu, hv, 0, 0.4, SLAB));
            mesh.as(TAG.green, () => {
                stand(u, v, hu - 0.25, hv - 0.25, 0.4, 0.5, green);
                for (let n = Math.round(hu * hv / 9), k = 0; k < n; k++) { const rad = range(r, 0.6, 1.3); mesh.drum(deckPoint(u + range(r, -1, 1) * (hu - 1.6), v + range(r, -1, 1) * (hv - 1.6)), rad, y + 0.5, y + 0.5 + rad * range(r, 0.9, 1.5), shade(green, range(r, 0.75, 1.05)), 7); }
            });
        } else if (what < 0.42) mesh.as(TAG.green, () => stand(u, v, hu, hv, 0, 0.12, green));   // a lawn
        else if (what < 0.5 && Math.min(hu, hv) >= 3) {   // a pergola: posts, beams and the slats across them
            const a = Math.min(hu, 6), b = Math.min(hv, 2.6);
            for (const s of [-1, 1]) {
                mesh.line([P(u - a, v + s * b, 2.6), P(u + a, v + s * b, 2.6)], 0.14, WOOD);
                for (let n = Math.max(1, Math.round((a * 2) / 3.2)), k = 0; k <= n; k++) mesh.line([P(u - a + (2 * a * k) / n, v + s * b, 0), P(u - a + (2 * a * k) / n, v + s * b, 2.6)], 0.12, WOOD);
            }
            for (let x = u - a + 0.3; x <= u + a - 0.3 + 1e-6; x += 0.7) mesh.line([P(x, v - b - 0.4, 2.7), P(x, v + b + 0.4, 2.7)], 0.07, WOOD);
            mesh.as(TAG.wood, () => stand(u, v, Math.min(a - 0.6, 1.2), 0.25, 0, 0.45, WOOD));   // and a bench under it
        } else if (what < 0.56 && pools > 0 && Math.min(hu, hv) >= 3) {   // a pool
            pools--;
            mesh.as(TAG.concrete, () => stand(u, v, hu * 0.8, hv * 0.8, 0, 0.35, SLAB));
            mesh.as(TAG.water, () => quadTo(mesh, UP, P(u - hu * 0.8 + 0.3, v - hv * 0.8 + 0.3, 0.36), P(u + hu * 0.8 - 0.3, v - hv * 0.8 + 0.3, 0.36), P(u + hu * 0.8 - 0.3, v + hv * 0.8 - 0.3, 0.36), P(u - hu * 0.8 + 0.3, v + hv * 0.8 - 0.3, 0.36), WATER));
        } else if (what < 0.64 && pavilions > 0 && hu >= 4 && hv >= 3) {   // a pavilion: solid, under a roof that stands out all round
            pavilions--;
            const a = Math.min(hu - 0.8, 5.5), b = Math.min(hv - 0.8, 3.5);
            mesh.as(TAG.wall, () => stand(u, v, a, b, 0, 3.2, wall));
            mesh.as(TAG.concrete, () => stand(u, v, a + 0.7, b + 0.7, 3.2, 3.45, SLAB));
        } else if (what < 0.72 && stairs > 0) {   // the way up
            stairs--;
            mesh.as(TAG.wall, () => stand(u - hu + 2.4, v - hv + 2, 2.4, 2, 0, 3.2, wall, SLAB));
        } else if (what < 0.9) {   // paving and no more, but for a bench or two along its edge
            for (let n = 1 + Math.floor(r() * 3), k = 0; k < n; k++) mesh.as(TAG.wood, () => stand(u + ((k - (n - 1) / 2) * hu * 1.2) / Math.max(1, n - 1 || 1), v + hv - 0.4, 0.9, 0.22, 0, 0.45, WOOD));
        }
    }
    function deckPoint(u, v) { const p = P(u, v, 0); return [p[0], p[2]]; }
}

// ---------- a building not yet built ----------

const SITE_SHARE = 0.2;   // of the blocks that could be, how many are being built when the setting is all the way up
const SITE_TALLEST = 120;   // metres: what stands higher is a landmark, and not a site by chance
const SITE = { steel: 0x8a4b3a, deck: 0xa9a59c, sheets: [0xd9dde0, 0xb9c7d3, 0xcfd4c8], tube: 0x9aa0a5, hoarding: 0xe9e9e6,
    cranes: [0xd8452f, 0xe0a52a, 0xe8e8e4], weight: 0x8f9296, stacks: [0x8a4b3a, 0xb09a72, 0x9aa0a5] };

// A lattice between two lines of points: a zigzag from one to the other and back, every so many metres.
function lattice(mesh, p0, p1, q0, q1, every, width, color) {
    const n = Math.max(2, Math.round(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) / every));
    const at = (a, b, s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
    mesh.line(Array.from({ length: n + 1 }, (_, i) => i % 2 ? at(q0, q1, i / n) : at(p0, p1, i / n)), width, color);
}

// A building site: as many storeys of the frame as have been put up — the lower ones behind the sheets of their
// scaffolding, the upper ones bare, floor on floor on steel columns — a hoarding round the lot with a gate in its
// longest side, what is to be built in next stacked on the top floor, and a tower crane through the middle of it
// all: a lattice mast, a jib and a counter-jib with its weight, a hook on its rope, and a red light on top.
function site(mesh, { outline, seed, height, box }) {
    const r = sequence(seed ^ 0x51ed270b), fh = range(r, 3.5, 4.1), storeys = Math.max(2, Math.round(height / fh));
    const done = Math.max(2, Math.round(storeys * range(r, 0.35, 0.9))), top = done * fh, wrapped = Math.max(0, done - 1 - Math.floor(r() * 3)), walls = wallsOf(outline);
    // The floors that are bare: a slab each, its edge, and the steel that carries it.
    mesh.as(TAG.concrete, () => {
        for (let k = wrapped; k <= done; k++) {
            mesh.polygon(ringAt(outline, k * fh), SITE.deck);
            mesh.polygon(ringAt(outline, k * fh - 0.25), shade(SITE.deck, 0.8), true);
            for (const w of walls) band(mesh, w, 0, w.len, k * fh - 0.25, k * fh, SITE.deck, 0);
        }
    });
    for (const w of walls) {
        const n = Math.max(1, Math.round(w.len / 6.5));
        for (let k = 0; k < n; k++) lineOn(mesh, w, (k * w.len) / n, wrapped * fh, (k * w.len) / n, top + 1.2, -0.3, 0.35, SITE.steel);   // columns, their ends standing up for the next storey
        for (let k = wrapped + 1; k <= done; k++) lineOn(mesh, w, 0, k * fh - 0.45, w.len, k * fh - 0.45, -0.3, 0.3, SITE.steel);
    }
    // The storeys below, behind their scaffolding: sheets, the tubes they hang on, and planks along the top.
    if (wrapped > 0) {
        const high = wrapped * fh + 1, sheet = pick(r, SITE.sheets);
        for (const w of walls) {
            mesh.as(TAG.plain, () => band(mesh, w, -0.9, w.len + 0.9, 0, high, sheet, 0.9));
            mesh.as(TAG.metal, () => mesh.polygon([on(w, 0, wrapped * fh, 0), on(w, w.len, wrapped * fh, 0), on(w, w.len + 0.9, wrapped * fh, 0.9), on(w, -0.9, wrapped * fh, 0.9)], SITE.tube));
            for (let u = 0, n = Math.max(1, Math.round(w.len / 3.6)); u <= n; u++) lineOn(mesh, w, (u * w.len) / n, 0, (u * w.len) / n, high + 0.2, 0.95, 0.05, SITE.tube);
            for (let y = fh; y < high; y += fh) lineOn(mesh, w, -0.9, y, w.len + 0.9, y, 0.95, 0.05, SITE.tube);
        }
    }
    // The hoarding, and the gate in its longest side.
    const gated = walls.reduce((best, w, i) => w.len > walls[best].len ? i : best, 0);
    mesh.as(TAG.metal, () => walls.forEach((w, i) => {
        const gate = i === gated && w.len > 10 ? [w.len / 2 - 3, w.len / 2 + 3] : null;
        for (const [u0, u1] of gate ? [[-1.6, gate[0]], [gate[1], w.len + 1.6]] : [[-1.6, w.len + 1.6]]) band(mesh, w, u0, u1, 0, 3, SITE.hoarding, 1.6);
    }));
    // What waits on the top floor.
    const side = [-box.axis[1], box.axis[0]];
    for (let k = 0, n = 2 + Math.floor(r() * 4); k < n; k++) {
        const c = [box.centre[0] + box.axis[0] * range(r, -0.3, 0.3) * box.long + side[0] * range(r, -0.3, 0.3) * box.short, box.centre[1] + box.axis[1] * range(r, -0.3, 0.3) * box.long + side[1] * range(r, -0.3, 0.3) * box.short];
        if (within(c, outline)) mesh.as(TAG.metal, () => mesh.box(c, r() < 0.5 ? box.axis : side, range(r, 1, 2.6), range(r, 0.4, 0.8), top, top + range(r, 0.3, 0.9), pick(r, SITE.stacks)));
    }
    // The crane.
    const colour = pick(r, SITE.cranes), c = boxIn(outline, 0.2) ? box.centre : outline[0], turn = r() * Math.PI * 2, way = [Math.cos(turn), Math.sin(turn)], across = [-way[1], way[0]];
    const head = top + range(r, 14, 22), foot = Math.max(0, top - 3 * fh), jib = Math.min(48, Math.max(24, box.long * 0.9)), tail = jib * 0.3;
    const corner = (a, b, y) => [c[0] + a * 0.8, y, c[1] + b * 0.8], legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    legs.forEach(([a, b], i) => {
        const [a2, b2] = legs[(i + 1) % 4];
        mesh.line([corner(a, b, foot), corner(a, b, head)], 0.14, colour);
        lattice(mesh, corner(a, b, foot), corner(a, b, head), corner(a2, b2, foot), corner(a2, b2, head), 1.6, 0.07, colour);
    });
    mesh.as(TAG.metal, () => {
        mesh.box(c, way, 1.1, 1.1, head, head + 1.3, colour);
        mesh.box([c[0] + way[0] * 1.2 + across[0] * 1.3, c[1] + way[1] * 1.2 + across[1] * 1.3], way, 0.9, 0.6, head - 0.6, head + 1.1, 0xe8e8e4);   // the cab
    });
    // The jib: two chords below, one above, laced together; the counter-jib behind, with its weight; a tie from the top of the head to each.
    const out = (s, y, e = 0) => [c[0] + way[0] * s + across[0] * e, head + 1.3 + y, c[1] + way[1] * s + across[1] * e], apex = out(0, 5.2);
    for (const e of [-0.6, 0.6]) { mesh.line([out(-tail, 0, e), out(jib, 0, e)], 0.12, colour); lattice(mesh, out(0, 0, e), out(jib, 0, e), out(0, 1.2), out(jib, 0.5), 2.2, 0.06, colour); }
    mesh.line([out(0, 1.2), out(jib, 0.5)], 0.12, colour);
    lattice(mesh, out(-tail, 0, -0.6), out(jib, 0, -0.6), out(-tail, 0, 0.6), out(jib, 0, 0.6), 2.2, 0.05, colour);
    mesh.line([out(0, 0), apex], 0.16, colour);
    mesh.line([out(jib * 0.62, 0.9), apex, out(-tail, 0)], 0.05, WIRE_ROPE);
    mesh.as(TAG.concrete, () => mesh.box([c[0] - way[0] * (tail - 1.2), c[1] - way[1] * (tail - 1.2)], way, 1.2, 0.7, head + 1.3 - 1.8, head + 1.3, SITE.weight));
    const reach = jib * range(r, 0.3, 0.85), hook = Math.min(head - 2, top + range(r, 2, 9));
    mesh.line([out(reach, -0.1), [out(reach, 0)[0], hook, out(reach, 0)[2]]], 0.03, WIRE_ROPE);
    mesh.as(TAG.metal, () => mesh.box([out(reach, 0)[0], out(reach, 0)[2]], way, 0.25, 0.2, hook - 0.5, hook, colour));
    mesh.light(apex, [0, 1, 0], [1, 0, 0], 0.3, 0.3, 0xff2a1a, LIGHT.beacon);
    mesh.light(out(jib, 0.6), [0, 1, 0], [1, 0, 0], 0.3, 0.3, 0xff2a1a, LIGHT.beacon);
    // The lamps that are left on: amber ones along the top of the hoarding, and white ones where the work is — under
    // the jib, on the cab, and at the corners of the floor that was reached.
    for (const w of walls) for (let n = Math.max(1, Math.round((w.len + 3.2) / 4.5)), k = 0; k < n; k++)
        mesh.light(on(w, -1.6 + ((k + 0.5) * (w.len + 3.2)) / n, 3.1, 1.6), [w.out[0], 0, w.out[1]], [0, 1, 0], 0.22, 0.22, GLOW.guard, LIGHT.lamp);
    for (const s of [0.35, 0.7]) mesh.light(out(jib * s, -0.25), [0, -1, 0], [way[0], 0, way[1]], 0.3, 0.3, GLOW.work, LIGHT.lamp);
    mesh.light([c[0] + way[0] * 1.2 + across[0] * 1.3, head + 1.25, c[1] + way[1] * 1.2 + across[1] * 1.3], [0, 1, 0], [way[0], 0, way[1]], 0.25, 0.25, GLOW.work, LIGHT.lamp);
    for (let i = 0, ring = inset(outline, 0.8) ?? outline, step = Math.ceil(ring.length / 4); i < ring.length; i += step) mesh.light([ring[i][0], top + 2.4, ring[i][1]], [0, -1, 0], [1, 0, 0], 0.3, 0.3, GLOW.work, LIGHT.lamp);
}
const WIRE_ROPE = 0x2b2d30;

function block(mesh, spec, context) {
    const { seed, area, height, kind } = spec;
    let { outline, box } = spec;
    const r = sequence(seed), streets = context?.streets;
    const { roofClutter = 0.5, bigRoof = BIG_ROOF, hallRoofs = true } = context?.settings ?? {};
    const t = sequence(seed ^ 0x3c6ef372);   // what only a tall building asks about itself, so that a low one stays what it was
    const lowWall = pick(r, WALLS), trim = pick(r, TRIMS), lowGlass = pick(r, GLASS), blind = pick(r, BLINDS), glass2 = pick(r, GLASS), grey = pick(r, ROOFS), accent = pick(r, ACCENTS);
    const coat = sequence(seed ^ COAT), roof = coated(coat, grey, kind === 'tower' ? 0.25 : kind === 'hall' ? 0.4 : 0.55);
    const tall = kind === 'tower' || (kind === 'midrise' && height >= 32);
    const wall = tall && t() < (kind === 'tower' ? 0.7 : 0.35) ? pick(t, TALL_WALLS) : lowWall;
    const glass = tall && t() < (kind === 'tower' ? 0.75 : 0.3) ? pick(t, TALL_GLASS) : lowGlass;

    // What it is roofed with: asked for by name, or — of a hall — drawn, by what the building is said to be.
    const own = sequence(seed ^ 0x7f4a7c15);
    const wished = spec.roof ?? (kind !== 'hall' || !hallRoofs ? 'flat' : spec.type === 'parking' ? 'parking'
        : weighted(own, INDUSTRIAL.has(spec.type) ? [['shed', 5], ['sawtooth', 2], ['flat', 2]] : RETAIL.has(spec.type) ? [['flat', 3], ['parking', 4], ['terrace', 1.5]]
            : [['flat', 3.5], ['shed', 2.5], ['sawtooth', 1.2], ['parking', 2], ['terrace', 0.8]]));
    const sloped = (wished === 'shed' || wished === 'sawtooth') && spec.box.rect;
    const commercial = r() < (kind !== 'hall' ? 0.7 : sloped ? 0.15 : wished === 'parking' || wished === 'terrace' ? 0.9 : 0.6);
    const ground = Math.min(height, commercial ? range(r, 3.8, 5) : 3.1);
    const wanted = kind === 'tower' ? range(r, 3.6, 4.2) : kind === 'hall' ? range(r, 4.5, 6) : range(r, 2.9, 3.6);
    const upper = Math.max(0, Math.round((height - ground) / wanted)), fh = upper ? (height - ground) / upper : 0, levels = upper + 1;
    const yOf = (f) => f <= 0 ? 0 : f >= levels ? height : ground + (f - 1) * fh;   // the floor of level f; level 0 is the ground floor

    // A tall building need not have the plan of its lot. One on a podium keeps the lot at its foot and takes its shape above it.
    const onPodium = kind === 'tower' && area > 900 && upper >= 12;
    // A block of flats of five storeys and more may have its balconies in bands round it, floor on floor (see banded,
    // below) — and then, as often as not, its corners rounded, the bands with them. Asked of a sequence of its own.
    const bs = sequence(seed ^ BANDS), bandWanted = !tall && !commercial && (kind === 'lowrise' || kind === 'midrise') && upper >= 4 && bs() < 0.4;
    const roundedPlan = () => {
        if (!box.rect || outline.length !== 4 || Math.min(box.long, box.short) < 10 || bs() >= 0.55) return null;
        const fit = Math.min(box.long, box.short) / 2;   // a rectangle's corners: as far round as half its shorter side
        const first = Math.floor(bs() * 4), count = bs() < 0.5 ? 4 : 2, made = rounded(outline, (i) => (i - first + 4) % 4 < count, Math.min(fit * 0.9, range(bs, 2.4, 4.5)));
        return made && made.length > 4 ? { outline: tidy(made), smooth: true } : null;
    };
    const shaped = tall && !onPodium ? planOf(t, outline, kind) : bandWanted ? roundedPlan() : null;
    let smooth = shaped?.smooth ?? false;   // a plan of many short walls: none of them is left blind on its own
    if (shaped) { outline = shaped.outline; box = boxOf(outline); }

    const base = wallsOf(outline);
    let front = base.map(w => w.len >= 2.4 && looksOnStreet(w, streets));
    // One that stands back from its street, behind a forecourt or the verge of a wide road, still turns its face to it.
    for (const far of [15, 24]) if (!front.some(Boolean)) front = base.map(w => w.len >= 2.4 && looksOnStreet(w, streets, far));
    if (!front.some(Boolean)) { const longest = base.reduce((best, w, i) => w.len > base[best].len ? i : best, 0); front = base.map((_, i) => i === longest); }
    const street = base.reduce((best, w, i) => front[i] && (best < 0 || w.len > base[best].len) ? i : best, -1);   // the main front
    const paneSeed = paneSeeds(seed);
    mesh.mat = TAG.wall;
    // Whether a wall of any of its masses looks the way one of its street walls does.
    const onFront = (w) => base.some((b, i) => front[i] && b.out[0] * w.out[0] + b.out[1] * w.out[1] > 0.85);
    const anySunny = base.some(w => w.len >= 5 && w.out[1] > 0.5);   // south is +z

    const bay = range(r, 2.4, 3.8), glazed = range(r, 0.45, 0.72), depth = range(r, 1.1, 1.5), mullion = range(r, 1.2, 2);
    const partyWalls = box.short < 11 && (kind === 'lowrise' || kind === 'midrise') && r() < 0.75;
    // How its windows sit in the wall: how deep, what lines the opening, whether there is a sill and a glazing bar.
    const reveal = range(r, 0.1, 0.3), jamb = pick(r, [wall, wall, trim, FRAME]), sill = r() < 0.5 ? trim : null, bars = r() < 0.4 ? 1 : 0, railing = r() < 0.5 ? 'solid' : 'bars';

    // ---- how the floors differ from one another ----
    // Shop floors at the foot, the main run of floors, a floor or two of another kind under the roof,
    // and last an attic that is no ordinary floor at all: blank, louvred, or all glass.
    const tenants = commercial && (kind === 'lowrise' || kind === 'midrise') && upper >= 2 && r() < 0.35;
    const baseFloors = !tenants && commercial && upper >= 3 && r() < 0.75 ? 1 + Math.floor(r() * Math.min(3, upper / 3)) : 0;
    const attic = upper < 5 ? 'none' : weighted(r, [['none', 1], ['blank', 3], ['louvre', 2], ['glass', 2.5]]);
    const atticAt = attic === 'none' ? levels : levels - 1, atticWall = r() < 0.5 ? trim : wall;
    const topFloors = !tenants && atticAt - 1 - baseFloors >= 3 && r() < 0.6 ? (upper >= 9 && r() < 0.5 ? 2 : 1) : 0;
    // A very tall one gives a floor to its machinery every so often on the way up: louvres between two ledges.
    const belts = new Set();
    if (kind === 'tower' && upper >= 18 && t() < 0.7) for (let pitch = 9 + Math.floor(t() * 8), f = baseFloors + pitch; f <= atticAt - topFloors - 3; f += pitch) belts.add(f);
    // More of the tall ones have such a floor — asked of a sequence of its own, as all of this is, so that what was
    // asked before is what it was: one somewhere up a building that had none, one over its shop floors — where its
    // weight is carried across —, and on a very tall one a second next to each. And it is not always louvres: it may
    // be nothing but wall, or a dark band round the building, as if the floor stood back.
    const v = sequence(seed ^ FACES), runTop = atticAt - topFloors;
    if (tall && !tenants && upper >= 9) {
        if (!belts.size && v() < 0.6) { const f = baseFloors + Math.round((runTop - baseFloors) * range(v, 0.35, 0.7)); if (f > baseFloors + 2 && f < runTop - 2) belts.add(f); }
        if (baseFloors && runTop - baseFloors > 5 && v() < 0.35) belts.add(baseFloors + 1);
        if (upper >= 24 && v() < 0.4) for (const f of [...belts]) if (f > baseFloors + 1 && f + 1 < runTop - 2) belts.add(f + 1);
    }
    const beltLook = weighted(v, [['louvre', 3], ['blank', 2.5], ['dark', 2.5]]);
    const mainLook = { style: weighted(r, STYLES[kind === 'tower' && !commercial ? 'flats' : kind]), glazed, wall };
    // A tall one's windows may be of two kinds more: 'slit' — narrow and tall, two to a bay, the wall between them
    // standing as piers — and 'loggia' — every bay set deep back in a frame of the wall, a balcony within it.
    const loggiaDeep = range(v, 0.9, 1.4), another = v();
    if (tall && !tenants) {
        if ((mainLook.style === 'punched' || mainLook.style === 'grid') && another < 0.4) mainLook.style = 'slit';
        else if ((mainLook.style === 'balcony' || mainLook.style === 'grid' || mainLook.style === 'ribbon') && another > 0.66) mainLook.style = 'loggia';
    }
    // The head of a tall one may be a band of wall with no window in it, two or three storeys of it under the roof.
    const headed = v(), crownFloors = tall && !tenants && upper >= 12 && headed < 0.3 ? (upper >= 22 && headed < 0.15 ? 3 : 2) : 0, crownFrom = crownFloors ? atticAt - crownFloors : Infinity;
    const crownWall = pick(v, [trim, 0xf0ede6, wall, shade(wall, 0.86)]);
    // Between slits the wall may stand out as piers, from over the shops to under the head. And a tall one of glass, or
    // of a grid, may have the edge of every floor standing out round it as a slab.
    const slitPiers = mainLook.style === 'slit' && v() < 0.7, slitOut = range(v, 0.22, 0.5);
    const slabbed = v(), slabs = tall && !tenants && ['curtain', 'ribbon', 'grid'].includes(mainLook.style) && slabbed < 0.3
        ? { out: range(v, 0.35, 0.7), thick: range(v, 0.3, 0.55), color: pick(v, [0xf0ede6, 0xf0ede6, trim, SLAB]) } : null;
    if (tall && mainLook.style === 'curtain' && t() < 0.5) mainLook.wall = shade(glass, 0.8);   // glass from top to bottom, spandrels and all
    const baseLook = { style: pick(r, ['ribbon', 'curtain', 'ribbon']), glazed: 0.8, wall: r() < 0.5 ? pick(r, WALLS) : wall };
    const baseSigns = Array.from({ length: baseFloors + 1 }, () => r() < 0.6 ? pick(r, ACCENTS) : null);
    const topLook = { style: pick(r, ['curtain', 'ribbon', 'punched', 'balcony']), glazed: Math.min(0.85, glazed + 0.18), wall: r() < 0.35 ? trim : wall };
    const floorLooks = !tenants ? null : Array.from({ length: levels }, () => ({ style: pick(r, ['punched', 'ribbon', 'curtain', 'covered', 'ribbon', 'punched']),
        glazed: range(r, 0.45, 0.8), wall, sign: r() < 0.55 ? pick(r, ACCENTS) : null }));
    const lookOf = (f) => floorLooks ? floorLooks[f] : f === 0 ? (baseFloors ? baseLook : mainLook) : f <= baseFloors ? baseLook : f >= atticAt - topFloors ? topLook : mainLook;
    const wallAt = (f) => f >= atticAt ? atticWall : f >= crownFrom ? crownWall : belts.has(f) ? trim : lookOf(f).wall;
    // One wall of many a building is painted or tiled in a colour of its own — its front on the street as often as
    // not, else another — and so is whatever of it looks the same way. Not where the walls are glass from top to bottom.
    let tinted = null;
    if (coat() < (kind === 'tower' ? 0.08 : kind === 'hall' ? 0.2 : 0.3) && mainLook.style !== 'curtain') {
        const long = base.map((_, i) => i).filter(i => base[i].len >= 4), i = street >= 0 && coat() < 0.45 ? street : long.length ? pick(coat, long) : -1;
        if (i >= 0) tinted = { out: base[i].out, color: pick(coat, WALL_PAINTS) };
    }
    const wallOn = (w, f) => tinted && f < atticAt && !belts.has(f) && (f > 0 || !commercial) && w.out[0] * tinted.out[0] + w.out[1] * tinted.out[1] > 0.97 ? tinted.color : wallAt(f);
    const courses = r() < 0.3, cornice = r() < 0.5;
    const ledges = [baseFloors ? baseFloors + 1 : 0, topFloors && !crownFloors ? atticAt - topFloors : 0, crownFloors ? crownFrom : 0, attic !== 'none' ? atticAt : 0, ...[...belts].flatMap(f => [f, f + 1])].filter(Boolean);   // levels with a ledge at their floor
    // What runs up a tall front: fins standing off the glass, piers between the bays, solid corners, or nothing…
    const plainFront = !tall || tenants || mainLook.style === 'balcony', glassy = mainLook.style === 'curtain' || mainLook.style === 'ribbon';
    const ribsAsked = plainFront ? 'none' : weighted(t, [['none', 4], ['fins', glassy ? 3.5 : 1], ['piers', mainLook.style === 'curtain' ? 1 : 3], ['corners', 2.5]]);
    const ribs = slitPiers && ribsAsked !== 'corners' ? 'slits' : ribsAsked;   // 'slits': a pier between every two slits (slitPiers)
    const rib = plainFront ? null : { color: pick(t, [trim, trim, FRAME, SILVER, 0xf0ede6, wall]), pitch: bay * (t() < 0.4 ? 0.5 : 1), width: range(t, 0.1, 0.22), out: range(t, 0.25, 0.6),
        pier: range(t, 0.45, 0.9), corner: range(t, 1.2, 2.4), rise: t() < 0.5 ? range(t, 2.5, 6) : 0 };
    // The corners of a building are solid as often as not — a tall one's more often, and wider: the windows stop
    // short of the ends of its walls. On a tall one they may be of another stuff than the wall, from above its shops
    // to its roof.
    const cornerIn = ribs === 'corners' ? rib.corner : kind === 'hall' || tenants ? 0 : v() < (tall ? 0.6 : 0.3) ? range(v, tall ? 1.4 : 0.8, tall ? 3.4 : 1.6) : 0;
    const cornerOf = (w) => cornerIn && (ribs === 'corners' || !smooth) && w.u1 - w.u0 > 2 * cornerIn + 3 ? cornerIn : 0;   // how much of either end of a wall is so — none of it where the plan is of many short walls: those have no corners
    const cornerWall = cornerIn && tall && v() < 0.5 ? pick(v, [trim, FRAME, SILVER, shade(wall, 0.82)]) : null;
    // And the sides of a tall one are not all alike. A wall is of one of four sides, by the way it looks: to the main
    // street (0), to the right of that (1), away from it (2), to the left (3). The side on the street is as the
    // building is; another may be
    //   'slot'  — blind, but for a strip of windows up its middle: where the core is
    //   'other' — of windows of another kind (OTHER_STYLES)
    //   'ends'  — its windows in the middle part of the wall only
    // — the back most often, the two flanks alike or one of them alone. Not a plan of many short walls: it has no sides.
    const sideRef = street >= 0 ? base[street].out : [-box.axis[1], box.axis[0]];
    const sideOf = (w) => { const along = w.out[0] * sideRef[0] + w.out[1] * sideRef[1], across = w.out[0] * sideRef[1] - w.out[1] * sideRef[0]; return along > 0.7 ? 0 : along < -0.7 ? 2 : across > 0 ? 1 : 3; };
    const sides = !tall || tenants ? null : (() => {
        const flank = weighted(v, [['main', 3], ['other', 3], ['ends', 2], ['slot', 1.2]]), back = weighted(v, [['main', 2], ['slot', 3.5], ['other', 2.5], ['ends', 1.5]]), one = v() < 0.3 ? (v() < 0.5 ? 1 : 3) : 0;
        return { looks: ['main', one === 3 ? 'main' : flank, back, one === 1 ? 'main' : flank], other: pick(v, OTHER_STYLES[mainLook.style] ?? ['punched']), glazed: range(v, 0.4, 0.62), slot: range(v, 0.2, 0.38), ends: range(v, 0.16, 0.3) };
    })();
    const sideLookOf = (w) => sides && !smooth && w.lean === 0 ? sides.looks[sideOf(w)] : 'main';
    const spanOf = (w, a, b) => {   // the part of a wall, a to b, that a side has its windows in
        const look = sideLookOf(w);
        if (look === 'slot' && b - a >= 7) { const half = Math.max(1.4, ((b - a) * sides.slot) / 2), mid = (a + b) / 2; return [mid - half, mid + half]; }
        if (look === 'ends') { const q = (b - a) * sides.ends; if (b - a - 2 * q >= 4) return [a + q, b - q]; }
        return [a, b];
    };
    // …and a strip up its main front that is not like the rest: the core showing through, or a shaft of glass.
    const stripeAsked = plainFront || street < 0 || t() > 0.3 ? null
        : { kind: mainLook.style === 'curtain' || t() < 0.5 ? 'core' : 'glass', width: range(t, 3, 6), at: range(t, 0.3, 0.7), color: pick(t, [trim, FRAME, shade(wall, 0.8)]) };
    // It may be on every side of the building (round) — up the middle of the others —, and one that had none may have
    // one up the middle of each: of glass, as wide as a good part of the wall (wide, a share of it), or the core.
    const shaft = v(), stripe = stripeAsked ? Object.assign(stripeAsked, { round: shaft < 0.35 })
        : !plainFront && street >= 0 && shaft > 0.72 ? { kind: mainLook.style === 'curtain' ? 'core' : 'glass', width: range(v, 3.5, 6), at: 0.5, color: pick(v, [trim, FRAME, shade(wall, 0.8)]), round: true, wide: mainLook.style === 'curtain' ? 0 : range(v, 0.22, 0.36) }
        : null;
    let stripeAt = null;   // where it stands, once the masses are known: a point of it on the ground and the way it looks
    const stripeOn = (w, a, b) => {   // the stretch of a wall it takes, or null
        if (!stripeAt || w.lean !== 0) return null;
        const same = w.out[0] * stripeAt.out[0] + w.out[1] * stripeAt.out[1], at = same >= 0.98 || (stripe.round && same <= -0.98) ? stripeAt.p : stripe.round && Math.abs(same) < 0.1 ? stripeAt.middle : null;
        if (!at) return null;
        const u = (at[0] - w.p[0]) * w.dir[0] + (at[1] - w.p[1]) * w.dir[1], half = stripe.width / 2;
        return u - half > a + 1.5 && u + half < b - 1.5 ? [u - half, u + half] : null;
    };

    // ---- who is in at night: the chance that a window of each floor is lit ----
    // An office goes dark a floor at a time; homes light up window by window; shops, and the bars and
    // restaurants at the foot and under the roof of a commercial building, stay lit the longest.
    const night = sequence(seed ^ 0x2f6e2b1), homes = !commercial || mainLook.style === 'balcony';
    // What is behind the glass of a floor (USE): shops at the foot of a commercial building, on the shop floors over them, where
    // every floor is a tenant's and in the bars and restaurants under its roof; otherwise homes, or offices.
    const useOf = (f) => (f === 0 ? commercial : tenants || f <= baseFloors || (commercial && f >= atticAt - topFloors && (topFloors > 0 || attic === 'glass'))) ? USE.shop
        : homes ? USE.flat : USE.office;
    const lights = Array.from({ length: levels + 1 }, (_, f) => {
        if (f === 0) return commercial ? 0.92 : 0.25;
        if (belts.has(f)) return 0;
        if (tenants) return Math.min(1, Math.max(0, range(night, -0.35, 1.1) + (f <= 2 ? 0.35 : 0)));   // every tenant keeps their own hours
        if (f <= baseFloors) return 0.9;
        if (commercial && f >= atticAt - topFloors && (topFloors > 0 || attic === 'glass')) return 0.88;
        if (homes) return range(night, 0.2, 0.5);
        const t = night();   // an office floor: dark, working late, or a few desks still lit
        return t < 0.6 ? 0 : t < 0.78 ? 0.95 : range(night, 0.08, 0.45);
    });

    // ---- the foot: what the ground floor is ----
    // 'arcade': the street wall drawn back behind a row of columns; 'open': columns and a core only, to park or walk under.
    const under = upper < 1 || kind === 'hall' ? 'none'
        : weighted(r, commercial ? [['none', 6], ['arcade', 3], ['open', 0.6]] : [['none', 5], ['open', 3], ['arcade', 0.4]]);
    let foot = null;
    if (under === 'arcade') {
        const d = Math.min(range(r, 2.2, 3.6), box.short * 0.3);
        foot = outline;
        base.forEach((_, i) => { if (front[i]) foot = pushEdge(foot, i, d) ?? foot; });
        if (foot === outline) foot = null;
    } else if (under === 'open') foot = boxIn(outline, range(r, 0.3, 0.5));

    // ---- the stack of masses ----
    const masses = [], add = (bottom, top, f0, f1, more = {}) => { if (f1 > f0) masses.push({ bottom, top, f0, f1, ...more }); };
    let body = outline, from = 0;
    if (foot) { add(foot, foot, 0, 1, { foot: under }); from = 1; }
    // A podium: the shop floors as wide as the lot, and the rest standing back on them.
    if (kind === 'tower' ? onPodium : kind === 'midrise' && baseFloors > 0 && area > 250 && r() < 0.4) {
        const inner = inset(outline, kind === 'tower' ? range(r, 4, 9) : range(r, 1.5, 3.5)), to = kind === 'tower' ? 3 + Math.floor(r() * 4) : baseFloors + 1;
        if (inner && to > from && to < levels - 1) { add(outline, outline, from, to); body = inner; from = to; }
    }
    if (onPodium && body !== outline) { const above = planOf(t, body, kind); if (above) { body = above.outline; smooth = above.smooth; } }
    const room = levels - from;   // the floors left for the body and whatever caps it
    const shape = kind === 'hall' || room < 4 ? 'plain' : weighted(r, kind === 'tower' ? [['plain', 2.5], ['setback', 3], ['tiers', 3], ['slant', 0.5], ['split', 2.5], ['side', 2]]
        : [['plain', 3.5], ['setback', 2.5], ['slant', 3], ['tiers', room >= 8 ? 1.5 : 0], ...(tall ? [['split', 1.5], ['side', 1.5]] : [])]);
    const caps = [], stepIn = (poly, d) => inset(poly, d) ?? inset(poly, d * 0.5);
    // Steps one upon another, k floors each, the last to the roof: next(ring) is the plan of the step above it.
    const stepped = (steps, k, next) => {
        for (let s = 0, ring = body; s < steps && (ring = next(ring)); s++) caps.push({ bottom: ring, top: ring, f0: levels - (steps - s) * k, f1: levels - (steps - s - 1) * k });
        if (caps.length) caps.at(-1).f1 = levels;
    };
    if (shape === 'setback') {   // the top floors step back all round
        const k = 1 + Math.floor(r() * Math.min(3, room / 4)), d = range(r, 1.5, 3.5), inner = stepIn(body, d);
        if (inner) caps.push({ bottom: inner, top: inner, f0: levels - k, f1: levels });
    } else if (shape === 'tiers') {   // …step upon step: two of them, and on a tower up to four
        const steps = kind === 'tower' ? 2 + Math.floor(t() * 3) : 2, k = Math.max(1, Math.floor((room * range(r, 0.12, 0.22) * 2) / steps)), d = range(r, 1.5, 4) * (steps > 2 ? 0.7 : 1);
        stepped(steps, k, (ring) => stepIn(ring, d));
    } else if (shape === 'slant' && street >= 0) {   // …or lean back from the street
        const lean = body === outline ? street : facing(body, base[street].out);
        const k = 1 + Math.floor(r() * Math.min(3, room / 3)), cut = lean < 0 ? null : pushEdge(body, lean, (k * fh) / range(r, 1.2, 1.6));
        if (cut) caps.push({ bottom: body, top: cut, f0: levels - k, f1: levels });
    } else if (shape === 'split') {   // …or one end of it stops floors short of the other
        const bb = boxOf(body), across = bb.short >= 16 && t() < 0.25, axis = across ? [-bb.axis[1], bb.axis[0]] : bb.axis, at = range(t, -0.18, 0.18) * (across ? bb.short : bb.long);
        const way = t() < 0.5 ? 1 : -1, k = Math.max(2, Math.floor(room * range(t, 0.1, 0.4)));
        const part = halfOf(body, [bb.centre[0] + axis[0] * at, bb.centre[1] + axis[1] * at], [axis[0] * way, axis[1] * way]);
        if (part && area2(part) > area2(body) * 0.25 && k < room - 1) caps.push({ bottom: part, top: part, f0: levels - k, f1: levels });
    } else if (shape === 'side') {   // …or step back on one side only, once or again
        const walls = wallsOf(body), wide = walls.map((_, i) => i).filter(i => walls[i].len >= 8), i = wide.length ? pick(t, wide) : -1;
        const steps = 1 + Math.floor(t() * 3), k = Math.max(1, Math.floor((room * range(t, 0.15, 0.4)) / steps)), d = Math.min(range(t, 2.5, 6), boxOf(body).short * 0.22);
        if (i >= 0) stepped(steps, k, (ring) => pushEdge(ring, i, d));
    }
    add(body, body, from, caps.length ? caps[0].f0 : levels, { trunk: true });
    for (const cap of caps) add(cap.bottom, cap.top, cap.f0, cap.f1);

    // ---- under the first floor ----
    if (foot) {
        mesh.mat = TAG.concrete;
        mesh.polygon(ringAt(outline, ground), SOFFIT, true);
        const size = range(r, 0.45, 0.7), gap = range(r, 4.5, 7);
        const post = (x, z, axis) => mesh.box([x, z], axis, size / 2, size / 2, 0, ground + 0.1, COLUMN);   // its head in the floor: not one face with the soffit
        if (under === 'arcade') base.forEach((w, i) => {
            if (!front[i]) return;
            const n = Math.max(1, Math.round((w.len - 0.8) / gap));
            for (let k = 0; k <= n; k++) { const c = on(w, 0.4 + (k * (w.len - 0.8)) / n, 0, -size / 2 - 0.05); post(c[0], c[2], w.dir); }
        });
        else {
            mesh.polygon(ringAt(outline, 0.05), PAVING);
            for (const p of inset(outline, size / 2 + 0.15) ?? []) post(p[0], p[1], box.axis);   // one at every corner
            const nu = Math.max(1, Math.round(box.long / gap)), nv = Math.max(1, Math.round(box.short / gap)), side = [-box.axis[1], box.axis[0]];
            for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {   // and a grid of them between
                if ((i === 0 || i === nu) && (j === 0 || j === nv)) continue;
                const du = (i / nu - 0.5) * (box.long - size - 0.3), dv = (j / nv - 0.5) * (box.short - size - 0.3);
                const p = [box.centre[0] + box.axis[0] * du + side[0] * dv, box.centre[1] + box.axis[1] * du + side[1] * dv];
                if (within(p, outline) && !within(p, foot)) post(p[0], p[1], box.axis);
            }
        }
    }

    // ---- what stands against its walls ----
    mesh.mat = TAG.wall;
    const trunk = masses.find(m => m.trunk), trunkWalls = trunk ? wallsOf(trunk.bottom) : [], blocked = [], xz = (p) => [p[0], p[2]];
    if (stripe && trunk) {
        const w = trunkWalls[facing(trunk.bottom, base[street].out)];
        if (w && stripe.wide) stripe.width = Math.max(stripe.width, Math.min(w.len * stripe.wide, w.len - 12));
        if (w && w.len >= stripe.width + 9) stripeAt = { p: xz(on(w, w.len * stripe.at, 0)), out: w.out, middle: [0, 1].map(i => trunk.bottom.reduce((sum, p) => sum + p[i], 0) / trunk.bottom.length) };
    }
    // Housing whose flats are along an open gallery (外廊下): on a wall off the street, and one the sun does not reach,
    // where there is such a one; with streets all round, on any but the main front. It is cut into the building, a
    // storey at a time: a parapet — solid, or a rail of panels — along its front, columns between the flats, and at the
    // back of each flat its steel door, the meter box beside it and a small window with a grille. At one end of it
    // as often as not is the stair, open to the air: the parapets of its landings stacked between the dark of it, and
    // its head over the roof. Asked of a sequence of its own (GALLERY), so nothing else about the building changes.
    const gs = sequence(seed ^ GALLERY);
    const galleryWall = () => {
        const main = street >= 0 ? base[street].out : [0, 0], off = trunkWalls.filter(w => w.len >= 8 && !onFront(w));
        const sides = off.length ? off : trunkWalls.filter(w => w.len >= 8 && w.out[0] * main[0] + w.out[1] * main[1] < 0.85), shady = sides.filter(w => w.out[1] <= 0.5);
        return (shady.length ? shady : sides).reduce((best, x) => !best || x.len > best.len ? x : best, null);
    };
    const gallery = (() => {
        const wanted = gs() < 0.55;
        if (!wanted || commercial || !trunk || tall || (kind !== 'lowrise' && kind !== 'midrise') || trunk.f1 - Math.max(1, trunk.f0) < 2) return null;
        const gw = galleryWall();
        if (!gw) return null;
        const deep = range(gs, 1.2, 1.6), stair = gw.len >= 14 && gs() < 0.65 ? (gs() < 0.5 ? 'left' : 'right') : null, wide = 2.8;
        const from = stair === 'left' ? 0.3 + wide + 0.4 : 0.3, to = stair === 'right' ? gw.len - 0.3 - wide - 0.4 : gw.len - 0.3;
        const doors = Math.min(14, Math.max(2, Math.round((to - from) / range(gs, 4.5, 7))));
        const g = { wall: gw, out: gw.out, p: gw.p, deep, stair, wide, from, to, doors, each: (to - from) / doors, f0: Math.max(1, trunk.f0), f1: trunk.f1,
            solid: gs() < 0.6, parapet: pick(gs, [trim, trim, SLAB, 0xf0ede6, shade(wall, 0.9)]), panel: pick(gs, GALLERY_PANELS), door: pick(gs, GALLERY_DOORS),
            floor: pick(gs, [SLAB, PAVING, 0xb5b1a8]), back: shade(wall, 0.96) };
        g.unit = (k) => [from + k * g.each + (k ? 0.2 : 0), from + (k + 1) * g.each - (k < doors - 1 ? 0.2 : 0)];
        // It goes on up a mass over the trunk whose wall is in the same plane — one that leans back from the street, or steps back on another side.
        for (const m of masses) if (m.f0 === g.f1 && wallsOf(m.bottom).some(w => w.lean === 0 && w.out[0] * gw.out[0] + w.out[1] * gw.out[1] > 0.99 && Math.abs((w.p[0] - gw.p[0]) * gw.out[0] + (w.p[1] - gw.p[1]) * gw.out[1]) < 0.05)) g.f1 = m.f1;
        if (stair) {   // the head of the stair over the roof, which the roof keeps clear of
            const s0 = stair === 'left' ? 0.3 : gw.len - 0.3 - wide, top = yOf(trunk.f1);
            mesh.box(xz(on(gw, s0 + wide / 2, 0, -(deep + 0.2) / 2)), gw.dir, wide / 2 + 0.15, (deep + 0.2) / 2, top, top + range(gs, 2.3, 2.8), g.parapet, roof);
            blocked.push([on(gw, s0 - 0.5, 0, -deep - 0.7), on(gw, s0 + wide + 0.5, 0, -deep - 0.7), on(gw, s0 + wide + 0.5, 0, 0.1), on(gw, s0 - 0.5, 0, 0.1)].map(xz));
        }
        return g;
    })();
    const onGallery = (w) => !!gallery && w.lean === 0 && w.out[0] * gallery.out[0] + w.out[1] * gallery.out[1] > 0.99
        && Math.abs((w.p[0] - gallery.p[0]) * gallery.out[0] + (w.p[1] - gallery.p[1]) * gallery.out[1]) < 0.05;
    // What a flat keeps out on its balcony, besides its washing: a futon aired over the front, a pot or two, the dish
    // for the satellite on the rail. Asked of the bands' sequence (bs), so that nothing else about the building changes.
    const keptOut = (w, u0, u1, y, out, solid) => {
        if (u1 - u0 < 1.6) return;
        if (kind !== 'tower' && bs() < 0.1) {   // a futon over the parapet, or over the rail — not out of a tower, where nobody may
            const wide = Math.min(u1 - u0 - 0.4, range(bs, 1, 1.4)), u = range(bs, u0 + 0.2, u1 - 0.2 - wide), cloth = pick(bs, FUTONS), top = y + (solid ? 1.13 : 1.12);
            mesh.as(TAG.fabric, () => {
                mesh.quad(on(w, u, top - 0.65, out + 0.03), on(w, u + wide, top - 0.65, out + 0.03), on(w, u + wide, top, out + 0.03), on(w, u, top, out + 0.03), cloth);
                mesh.quad(on(w, u, top, out + 0.03), on(w, u + wide, top, out + 0.03), on(w, u + wide, top, out - 0.17), on(w, u, top, out - 0.17), cloth);
            });
        }
        if (bs() < 0.15) { const c = on(w, range(bs, u0 + 0.3, u1 - 0.3), 0, out - 0.35); mesh.as(TAG.green, () => mesh.unit(xz(c), w.dir, 0.18, 0.18, y + 0.02, y + 0.55, pick(bs, POTS), false)); }
        if (bs() < 0.08) {   // a dish on the rail, looking up to the south-west
            const u = bs() < 0.5 ? u0 + 0.35 : u1 - 0.35, c = on(w, u, y + 1.35, out - 0.05), look = [-0.45 + w.out[0] * 0.3, 0.5, 0.75 + w.out[1] * 0.3], l = Math.hypot(...look);
            mesh.line([on(w, u, y + 1.05, out - 0.05), c], 0.03, SILVER);
            mesh.line([c, [c[0] + (look[0] / l) * 0.05, c[1] + (look[1] / l) * 0.05, c[2] + (look[2] / l) * 0.05]], 0.4, 0xe8e8e4);
        }
    };
    // Balconies in bands round a block of flats (bandWanted): on every floor over the ground, a slab standing out
    // round its walls — but the gallery's, and a neighbour's — joined at its corners, a parapet along it, solid or of
    // frosted glass on a rail; between the flats a screen, on the slab the outdoor units, and here and there a futon
    // aired over the parapet or a pot on it. Behind it the windows are doors to the balcony (see storey).
    const bands = (() => {
        if (!bandWanted || !trunk) return null;
        const ring = trunk.bottom, walls = wallsOf(ring), deep = range(bs, 1.2, 1.7), outer = shift(ring, -deep);
        const on = walls.map(w => w.lean === 0 && w.len >= 1 && w !== gallery?.wall && !(partyWalls && Math.abs(w.dir[0] * box.axis[0] + w.dir[1] * box.axis[1]) > 0.7 && !onFront(w)));
        if (!on.some(Boolean)) return null;
        const solid = bs() < 0.7, color = pick(bs, [SLAB, 0xf0ede6, trim, 0xe9e4d8]), panel = pick(bs, [0x9fb4bf, 0xb5c4cc, 0x8c9a9e]), f0 = Math.max(1, trunk.f0, baseFloors + 1), f1 = Math.min(trunk.f1, atticAt);
        return { walls, ring, outer, deep, on, solid, color, panel, f0, f1 };
    })();
    const onBand = (w) => !!bands && w.lean === 0 && bands.walls.some((b, i) => bands.on[i] && w.out[0] * b.out[0] + w.out[1] * b.out[1] > 0.99 && Math.abs((w.p[0] - b.p[0]) * b.out[0] + (w.p[1] - b.p[1]) * b.out[1]) < 0.05);
    if (bands) mesh.as(TAG.concrete, () => {
        const { walls, ring, outer, deep, on: has, solid, color, panel } = bands, n = ring.length, P3 = (p, y) => [p[0], y, p[1]];
        for (let f = bands.f0; f < bands.f1; f++) {
            const y = yOf(f), h = yOf(f + 1) - y;
            for (let i = 0; i < n; i++) {
                if (!has[i]) continue;
                const w = walls[i], j = (i + 1) % n, p0 = ring[i], p1 = ring[j];
                // Where the next wall along has no band, the band stops square with this wall's end.
                const o0 = has[(i + n - 1) % n] ? outer[i] : [p0[0] + w.out[0] * deep, p0[1] + w.out[1] * deep], o1 = has[j] ? outer[j] : [p1[0] + w.out[0] * deep, p1[1] + w.out[1] * deep];
                mesh.quad(P3(o0, y + 0.03), P3(o1, y + 0.03), P3(p1, y + 0.03), P3(p0, y + 0.03), color);   // the slab: its top (over the floor) and its edge and its underside
                mesh.quad(P3(p0, y - 0.18), P3(p1, y - 0.18), P3(o1, y - 0.18), P3(o0, y - 0.18), shade(color, 0.85));
                if (solid) {
                    mesh.quad(P3(o0, y - 0.18), P3(o1, y - 0.18), P3(o1, y + 1.1), P3(o0, y + 1.1), color);
                    const i0 = [o0[0] - w.out[0] * 0.14, o0[1] - w.out[1] * 0.14], i1 = [o1[0] - w.out[0] * 0.14, o1[1] - w.out[1] * 0.14];
                    mesh.quad(P3(i1, y), P3(i0, y), P3(i0, y + 1.1), P3(i1, y + 1.1), shade(color, 0.92));
                    mesh.quad(P3(o0, y + 1.1), P3(o1, y + 1.1), P3(i1, y + 1.1), P3(i0, y + 1.1), shade(color, 1.04));
                } else {
                    mesh.quad(P3(o0, y - 0.18), P3(o1, y - 0.18), P3(o1, y + 0.05), P3(o0, y + 0.05), color);
                    mesh.as(TAG.plain, () => mesh.quad(P3(o0, y + 0.1), P3(o1, y + 0.1), P3(o1, y + 1.0), P3(o0, y + 1.0), panel));
                    mesh.line([P3(o0, y + 1.05), P3(o1, y + 1.05)], 0.05, FRAME);
                }
                if (!has[(i + n - 1) % n]) mesh.quad(P3(p0, y - 0.18), P3(o0, y - 0.18), P3(o0, y + (solid ? 1.1 : 0.05)), P3(p0, y + (solid ? 1.1 : 0.05)), color);   // a square end
                if (!has[j]) mesh.quad(P3(o1, y - 0.18), P3(p1, y - 0.18), P3(p1, y + (solid ? 1.1 : 0.05)), P3(o1, y + (solid ? 1.1 : 0.05)), color);
                if (w.len < 3.5) continue;
                // A screen between two flats, every other bay, and what each flat keeps out there.
                const flats = Math.max(1, Math.round(w.len / (bay * 2))), each = w.len / flats, head = Math.min(h - 0.35, 2.3);
                for (let k = 0; k < flats; k++) {
                    const u0 = k * each, u1 = u0 + each;
                    if (k) mesh.quad(on(w, u0, y, 0.02), on(w, u0, y, deep - 0.15), on(w, u0, y + head, deep - 0.15), on(w, u0, y + head, 0.02), shade(panel, 1.1));
                    if (each >= 1.8 && bs() < 0.75) { const c = on(w, bs() < 0.5 ? u0 + 0.6 : u1 - 0.6, 0, deep - 0.45); mesh.as(TAG.equipment, () => mesh.unit(xz(c), w.dir, 0.4, 0.15, y + 0.06, y + 0.66, PLANT)); }
                    keptOut(w, u0, u1, y, deep, solid);
                }
            }
        }
    });
    // Many a building of a few storeys has its stair open to the street (外階段): a bay at one end of a wall on the
    // street, cut into the building from the pavement to under the roof. Its flights go to and fro within — the one
    // at the front up from a floor to the landing half way, the one behind it on up to the next floor — and along its
    // front, in the wall's own stuff, stands the parapet of the flight that climbs there: a band aslant across the bay
    // at every storey, one over another, and the dark of the stair between them. Not where there is a gallery (whose
    // stair that is) or balconies in bands, nor on a foot of columns or a podium. Asked of a sequence of its own
    // (OPEN_STAIR), so that a building without one is what it was; one that has it needs no fire escape, and no
    // stair's windows up a blind wall.
    const openStair = (() => {
        const os = sequence(seed ^ OPEN_STAIR);
        if (os() >= 0.6 || !trunk || trunk.f0 !== 0 || trunk.f1 < 3 || tall || gallery || bands || (kind !== 'lowrise' && kind !== 'midrise')) return null;
        const land = 0.95, run = range(os, 2.2, 2.6), wide = 2 * land + run, deep = range(os, 1.9, 2.2), end = 0.35;
        const main = street >= 0 ? base[street].out : [0, 0];
        const fronts = trunkWalls.filter(w => w.lean === 0 && onFront(w) && w.len >= wide + end + 3.2), offMain = fronts.filter(w => w.out[0] * main[0] + w.out[1] * main[1] < 0.85);
        if (!fronts.length) return null;
        const w = pick(os, offMain.length ? offMain : fronts), first = os() < 0.5, up = os() < 0.5 ? 1 : -1;
        // (the bay, and a room's depth behind it, is inside the building: its plan may be cut away there)
        const at = (left) => left ? end : w.len - end - wide, fits = (left) => [at(left) - 0.3, at(left) + wide + 0.3].every(u => within(xz(on(w, u, 0, -deep - 1.5)), trunk.bottom));
        const left = fits(first) ? first : fits(!first) ? !first : null;
        if (left === null) return null;
        const s0 = at(left), s1 = s0 + wide;
        const st = { wall: w, out: w.out, p: w.p, s0, s1, wide, deep, land, run, up, f1: trunk.f1, entry: up > 0 ? [s0, s0 + land] : [s1 - land, s1],
            door: pick(os, GALLERY_DOORS), lamp: pick(os, STAIR_LAMPS) };
        if (trunk === masses.at(-1) && os() < 0.6) {   // its head over the roof, which the roof keeps clear of
            const top = yOf(trunk.f1);
            mesh.box(xz(on(w, s0 + wide / 2, 0, -(deep + 0.2) / 2 - 0.03)), w.dir, wide / 2, (deep + 0.2) / 2, top, top + range(os, 2.3, 2.7), wallAt(trunk.f1 - 1), roof);
            blocked.push([on(w, s0 - 0.5, 0, -deep - 0.75), on(w, s1 + 0.5, 0, -deep - 0.75), on(w, s1 + 0.5, 0, 0.1), on(w, s0 - 0.5, 0, 0.1)].map(xz));
        }
        return st;
    })();
    const stairOn = (w, f) => openStair && f < openStair.f1 && w.lean === 0 && w.out[0] * openStair.out[0] + w.out[1] * openStair.out[1] > 0.99
        && Math.hypot(w.p[0] - openStair.p[0], w.p[1] - openStair.p[1]) < 0.05 ? openStair : null;
    // A wall by a neighbour (partyWalls) may have small windows high in it, in every other bay: a bathroom's, a stair's.
    const peeping = partyWalls && gs() < 0.5;
    const choose = (least, onStreet) => {   // a wall to stand something against: one off the street when there is one
        const sides = trunkWalls.filter(w => w.len >= least && !onFront(w) && w !== gallery?.wall && !onBand(w));
        if (sides.length) return pick(r, sides);
        const fronts = trunkWalls.filter(w => w.len >= least + 2 && !onBand(w) && w !== openStair?.wall);
        return fronts.length && r() < onStreet ? pick(r, fronts) : null;
    };
    // A lift or stair shaft standing out from a wall, from the ground to above the roof.
    if (trunk && kind !== 'hall' && trunk.f1 - trunk.f0 >= 3 && r() < 0.45) {
        const w = choose(4.5, 0.5);
        if (w) {
            const width = range(r, 2.4, 3.4), out = range(r, 0.5, 1.4), u = range(r, 0.3, w.len - width - 0.3), top = height + range(r, 1.5, 3.5), IN = 1.4;   // it serves every floor, however the top steps back
            const c = on(w, u + width / 2, 0, (out - IN) / 2), lowest = Math.max(1, trunk.f0);
            mesh.box(xz(c), w.dir, width / 2, (out + IN) / 2, 0, top, r() < 0.5 ? trim : pick(r, WALLS), roof);
            blocked.push([on(w, u - 0.3, 0, -IN - 0.5), on(w, u + width + 0.3, 0, -IN - 0.5), on(w, u + width + 0.3, 0, 0.1), on(w, u - 0.3, 0, 0.1)].map(xz));
            const face2 = frame(xz(on(w, u, 0, out)), xz(on(w, u + width, 0, out))), mid = width / 2, what = r();
            mesh.use = USE.plain; mesh.storey = lowest;   // no room behind this glass
            if (what < 0.4) for (let f = lowest; f < levels; f++) { mesh.storey = f; cardOn(mesh, face2, mid - 0.5, mid + 0.5, yOf(f) + 1.5, yOf(f) + 2.5, glass, paneSeed(1)); }   // a stair: a window at every half landing, lit all night
            else if (what < 0.7) cardOn(mesh, face2, mid - 0.45, mid + 0.45, yOf(lowest) + 0.3, height - 0.5, glass2, paneSeed());   // a lift behind glass
        }
    }
    // A fire escape: a landing at every floor and the flights between them, to and fro.
    if (trunk && (kind === 'lowrise' || kind === 'midrise') && trunk.f1 - Math.max(1, trunk.f0) >= 2 && r() < 0.45) {
        const w = choose(5, 0.4);
        if (w && !openStair) {
            const run = Math.min(w.len - 0.8, range(r, 3.8, 4.8)), deep = range(r, 1.0, 1.3), half = deep / 2, pad = 0.9, u = range(r, 0.4, w.len - run - 0.4);
            const f0 = Math.max(1, trunk.f0), f1 = trunk.f1, toGround = trunk.f0 <= 1 && !onFront(w);
            const ends = (f) => (f - f0) % 2 ? [u + run - pad, u + pad] : [u + pad, u + run - pad];   // where the flight up from floor f starts and ends
            const flight = (a, b, ya, yb) => mesh.quad(on(w, a, ya, half), on(w, a, ya, deep), on(w, b, yb, deep), on(w, b, yb, half), FRAME);
            const rise = (a, b, ya, yb) => { flight(a, b, ya, yb); lineOn(mesh, w, a, ya + 1, b, yb + 1, deep, 0.05, FRAME); };   // a flight and its handrail
            mesh.mat = TAG.metal;
            for (let f = f0; f < f1; f++) {
                const y = yOf(f);
                mesh.quad(on(w, u, y + 0.07, half), on(w, u + run, y + 0.07, half), on(w, u + run, y + 0.07), on(w, u, y + 0.07), SILVER);   // a little over the floor: a balcony's slab may be there
                mesh.light(on(w, u + run / 2, y + Math.min(2.3, fh - 0.3), 0.12), [w.out[0], 0, w.out[1]], [0, 1, 0], 0.22, 0.22, GLOW.escape, LIGHT.lamp);   // the lamp over every landing
                for (const e of [u, u + run - pad]) mesh.quad(on(w, e, y + 0.07, deep), on(w, e + pad, y + 0.07, deep), on(w, e + pad, y + 0.07, half), on(w, e, y + 0.07, half), SILVER);
                for (const [lift, thick] of [[1, 0.05], [0.5, 0.03], [0.05, 0.1]]) mesh.line([on(w, u, y + lift, 0.04), on(w, u, y + lift, deep), on(w, u + run, y + lift, deep), on(w, u + run, y + lift, 0.04)], thick, FRAME);
                if (f + 1 < f1) rise(...ends(f), y, yOf(f + 1));
            }
            if (toGround) rise(ends(f0)[1], ends(f0)[0], 0, yOf(f0));
            for (const e of [u, u + run]) for (const o of [0.04, deep]) mesh.line([on(w, e, toGround ? 0 : yOf(f0), o), on(w, e, yOf(f1 - 1) + 1.05, o)], 0.08, FRAME);
            mesh.mat = TAG.wall;
        }
    }

    // ---- the floors ----
    const pane = () => { const t = r(); return t < 0.72 ? glass : t < 0.92 ? blind : glass2; };   // some blinds are down
    const bays = (a, b, share) => {   // a window to every bay of the wall
        const n = Math.max(0, Math.floor((b - a - 1) / bay)), start = a + (b - a - n * bay) / 2;
        if (!n && tall && b - a >= 2.2) { const wide = (b - a - 0.5) * Math.max(share, 0.6); return [[(a + b - wide) / 2, (a + b + wide) / 2, 1]]; }   // a wall of a rounded or cut-off plan is shorter than a bay, and has its window all the same
        return Array.from({ length: n }, (_, k) => { const u = start + k * bay + (bay * (1 - share)) / 2; return [u, u + bay * share, 1]; });
    };
    const slitsIn = (a, b) => { const pitch = bay / 2, n = Math.max(1, Math.floor((b - a - 0.6) / pitch)); return { pitch, n, start: a + (b - a - n * pitch) / 2 }; };   // slits: two to a bay
    const curtain = (w, a, b, y, h, tone, lamp) => {   // glass from floor to floor, flush with the wall, a pane to every mullion
        const count = Math.max(1, Math.round((b - a - 0.24) / mullion)), each = (b - a - 0.24) / count;
        for (let k = 0; k < count; k++) cardOn(mesh, w, a + 0.12 + k * each, a + 0.12 + (k + 1) * each, y + 0.05, y + h - 0.45, tone, lamp());
        for (let k = 1; k < count; k++) lineOn(mesh, w, a + 0.12 + k * each, y + 0.05, a + 0.12 + k * each, y + h - 0.45, 0.07, 0.08, FRAME);
    };
    const canopy = commercial && under !== 'arcade' && r() < 0.5 ? pick(r, [accent, SLAB, FRAME, trim]) : null;
    const windowed = { depth: reveal, tone: pane, jamb, bars };
    let entered = false;

    // ---- the tenants ----
    // Whoever rents a shop, or a floor over the shops, puts up signs of their own. Each is a tenant: a number — the
    // same on everything they put up (see pane in mesh.js) — two colours and a trade. All of it is asked of a
    // sequence of its own, and its cards are counted aside, so that the building under the signs is the one it was.
    const ad = sequence(seed ^ AD), adCode = paneSeeds(seed ^ AD), much = (context?.settings?.signage ?? 0.5) * 2;
    const lots = (p) => ad() < p * much;   // with the chance p, as the document has it: never at its least, twice as often at its most
    let apart = 1 << 20;   // where the count of the cards made aside stands: far from the building's own, so that each still has a number of its own
    const aside = (fn) => { const n = mesh.cards; mesh.cards = apart; fn(); apart = mesh.cards; mesh.cards = n; };
    // …and the windows of the stair on a blind wall by themselves again: no sign put up before them changes their numbers.
    let stairApart = 3 << 19;
    const asideStair = (fn) => { const n = mesh.cards; mesh.cards = stairApart; fn(); stairApart = mesh.cards; mesh.cards = n; };
    let numbered = 0;
    const number = () => ((Math.imul(++numbered, 0x9E3779B1) ^ seed ^ AD) >>> 0) % 2097151 + 1;
    // How many colours all this is in, the document says too (signColours). At its most every tenant has any colour of
    // advertising, and a second as freely. Short of that a building keeps to a few colours of its own — one, two or
    // three — which its tenants choose among, when they do not have white; and only now and then one goes its own way.
    const vary = context?.settings?.signColours ?? 0.35, free = vary ** 3, pale = 0.55 - 0.3 * vary, house = [];
    for (let hue = sequence(seed ^ AD ^ 0x1f83d9ab), want = 1 + Math.round(vary * 2), tries = 0; house.length < want && tries < 12; tries++) { const c = pick(hue, AD_BRIGHT); if (!house.includes(c)) house.push(c); }
    const among = (list, t) => list[Math.min(list.length - 1, Math.floor(t * list.length))];
    const split = (t, share, first, rest) => t < free ? among(first, t / free) : (t - free) / (1 - free) < share ? among(rest, (t - free) / (1 - free) / share) : among(house, ((t - free) / (1 - free) - share) / (1 - share));
    const colourOf = (t) => split(t, pale, AD_COLOURS, AD_NEUTRALS);   // t: a number of the sequence — as many are asked however many colours there are
    const named = (c) => vary >= 0.75 || AD_PALE.includes(c) || c === 0xeaf4ff ? c : house[0];   // the colour of a name on a roof or a wall
    const tenant = () => {
        const colour = colourOf(ad()), other = split(ad(), 0.7, AD_SECONDS, AD_PALE), second = other !== colour ? other : colour === 0xffffff ? house[0] : 0xffffff;
        const id = number(), trade = weighted(ad, TRADES);
        return { id, colour, second, loud: colour === AD_DARK ? second : colour, trade, kind: shopKind(trade, id) };
    };
    const upstairs = [], tenantAt = (f) => upstairs[f] ??= tenant();   // who has a floor over the shops

    // ---- what gathers on the floors above ----
    // Asked of another sequence of its own, for the same reason.
    const det = sequence(seed ^ DETAIL), detCode = paneSeeds(seed ^ DETAIL);
    const washing = kind !== 'tower' && det() < 0.7;   // whether those who live here dry their washing on the balcony
    // On some, a row of small lights along the fronts of the balconies (LIGHT.trim), of one colour: asked of a sequence of its own.
    const balconyGlow = kind !== 'hall' && sequence(seed ^ TRIM ^ 0x1b873593)() < 0.3 ? edgeColorOf(seed) : null;
    // Balconies that go round. On some buildings of a few storeys every flat has a half drum before one window — the
    // window a door to it — the same on every floor, one over another up the wall (drums: so wide, before every
    // window or every second or third, or one stack of them alone; a parapet round it or rails, of a colour of its own,
    // and on many its edges painted another). And of the long balconies some have their ends rounded (roundEnds).
    // Asked of a sequence of its own (ROUND), so that a building without them is what it was.
    const rb = sequence(seed ^ ROUND), roundEnds = rb() < 0.3;
    // Only where the floors over the shops are all of a kind, their windows holes in the wall, and two of them at the least: a stack.
    const drums = (kind === 'lowrise' || kind === 'midrise') && !tenants && !floorLooks && mainLook.style === 'punched' && Math.min(atticAt - topFloors, crownFrom) - Math.max(1, baseFloors + 1) >= 2 && rb() < 0.3 ? {
        radius: range(rb, 0.95, 1.5), every: pick(rb, [1, 2, 2, 3, 0]), phase: Math.floor(rb() * 6), solid: rb() < 0.75,
        color: pick(rb, [SLAB, 0xf0ede6, trim, shade(wall, 0.55), shade(wall, 0.8), 0x3f4347, 0x4a4039, 0x2e3236]), edge: rb() < 0.6 ? pick(rb, ACCENTS) : null,
        f0: Math.max(1, baseFloors + 1), f1: Math.min(atticAt - topFloors, crownFrom) } : null;
    // The front of such a balcony, as points along its wall and out from it ([u, o], from the wall round and back to
    // it), drawn in by t: a half circle about a point of the wall, and a long one with its two corners rounded.
    const drumShape = (uc, R) => (t) => Array.from({ length: 11 }, (_, i) => [uc - (R - t) * Math.cos((Math.PI * i) / 10), (R - t) * Math.sin((Math.PI * i) / 10)]);
    const endsShape = (a, b, deep, round) => (t) => {
        const A = a + t, B = b - t, D = deep - t, rr = Math.max(0.05, round - t), pts = deep - round > 0.01 ? [[A, 0]] : [];
        for (let i = 0; i <= 5; i++) pts.push([A + rr - rr * Math.cos((Math.PI * i) / 10), D - rr + rr * Math.sin((Math.PI * i) / 10)]);
        for (let i = 5; i >= 0; i--) pts.push([B - rr + rr * Math.cos((Math.PI * i) / 10), D - rr + rr * Math.sin((Math.PI * i) / 10)]);
        if (deep - round > 0.01) pts.push([B, 0]);
        return pts;
    };
    // A balcony whose front is such a curve, its floor at y: the slab, and on it a parapet (solid) or rails; edge: the
    // colour its edges are painted — the slab's, and the top of the parapet or the handrail — where they are.
    const roundBalcony = (w, shape, y, solid, color, edge) => {
        const ring = (t, at) => shape(t).map(([u, o]) => on(w, u, at, o)), top = y + (solid ? 1.1 : 0.05);
        const lo = ring(0, y - 0.18), hi = ring(0, top), n = lo.length;
        mesh.as(TAG.concrete, () => {
            mesh.polygon(ring(0, y + 0.03), shade(color, 0.96));   // over the floor: a terrace below may lie just there
            mesh.polygon(lo, shade(color, 0.85), true);
            for (let i = 0; i + 1 < n; i++) mesh.quad(lo[i], lo[i + 1], hi[i + 1], hi[i], color);
            if (!solid) return;
            const il = ring(0.13, y + 0.03), ih = ring(0.13, top);
            for (let i = 0; i + 1 < n; i++) { mesh.quad(il[i + 1], il[i], ih[i], ih[i + 1], shade(color, 0.92)); mesh.quad(hi[i], hi[i + 1], ih[i + 1], ih[i], edge ?? shade(color, 1.04)); }
        });
        if (edge) mesh.as(TAG.plain, () => {   // painted: a band round the slab's edge, and one under the top of the parapet
            const band = (ya, yb) => { const p = ring(-0.012, ya), q = ring(-0.012, yb); for (let i = 0; i + 1 < n; i++) mesh.quad(p[i], p[i + 1], q[i + 1], q[i], edge); };
            band(y - 0.18, y + 0.04);
            if (solid) band(y + 0.98, y + 1.1);
        });
        if (!solid) for (const [lift, thick] of [[1.1, 0.05], [0.75, 0.03], [0.4, 0.03]]) mesh.line(ring(0, y + lift), thick, lift > 1 && edge ? edge : FRAME);
    };
    // The drums of one floor of a wall, before those of its windows (spans) whose stack this is: says the spans again, a drum's window now a door.
    const drumsOn = (w, spans, y) => spans.map((span, k) => {
        if (!(drums.every ? k % drums.every === drums.phase % drums.every : k === drums.phase % spans.length)) return span;
        const uc = (span[0] + span[1]) / 2, R = Math.min(Math.max(drums.radius, (span[1] - span[0]) / 2 + 0.15), bay / 2 - 0.06);
        if (R < 0.7 || uc - R < w.u0 + 0.15 || uc + R > w.u1 - 0.15) return span;
        roundBalcony(w, drumShape(uc, R), y, drums.solid, drums.color, drums.edge);
        return Object.assign([span[0], span[1], span[2]], { y0: y + 0.1, drum: [uc, R] });
    });
    let staired = !!openStair;   // whether a blind wall has been given the stair's windows (one with its stair open to the street has none)
    // The outdoor units of the air conditioning. Where the windows are windows of rooms — not a tower's, which is cooled
    // from its plant — nearly every room has a unit of its own, hung on the wall under its window: on most of the
    // windows, a few less of those to the street. Asked of a sequence of its own.
    const air = sequence(seed ^ AIR), cooled = kind === 'tower' || kind === 'hall' ? 0 : range(air, 0.7, 1), airLeft = air() < 0.5;
    const unitsOn = (w, y, spans, share) => {   // under the windows of a floor at y; says how many
        let hung = 0;
        for (const span of spans) for (let [u0, u1, count] = span, k = 0, each = (u1 - u0) / count; k < count; k++) {
            if (air() >= share || each < 0.9) continue;
            if (span.drum) {   // a room with a drum before it: its unit stands out there, by the wall
                const [uc, R] = span.drum, c = on(w, uc + (airLeft ? -1 : 1) * (R - 0.62), 0, 0.22);
                mesh.as(TAG.equipment, () => mesh.unit(xz(c), w.dir, 0.4, 0.15, y + 0.06, y + 0.66, PLANT));
                hung++;
                continue;
            }
            const from = u0 + k * each, c = on(w, each < 1.4 ? from + each / 2 : airLeft ? from + 0.45 : from + each - 0.45, 0, 0.2);
            mesh.as(TAG.equipment, () => mesh.unit(xz(c), w.dir, 0.4, 0.15, y + 0.2, y + 0.8, PLANT, false));
            hung++;
        }
        return hung;
    };
    // A balcony from a to b along a wall, its slab at y: the screens between one flat's part of it and the next, the outdoor
    // unit of each flat's air conditioning, a pole under the slab above to dry the washing on — and on some, the washing.
    // ends: how far in from either end of it they keep, where its ends are rounded.
    const balconyOf = (w, a, b, y, h, ends = 0) => {
        const n = Math.max(1, Math.round((b - a - 0.4) / (bay * 2))), each = (b - a - 0.4) / n, head = Math.min(h - 0.35, 2.3);
        for (let k = 0; k < n; k++) {
            const left = det() < 0.5, u0 = a + 0.2 + k * each + (k ? 0 : ends), u1 = a + 0.2 + (k + 1) * each - (k < n - 1 ? 0 : ends);
            if (k) mesh.as(TAG.concrete, () => mesh.quad(on(w, u0, y, 0.02), on(w, u0, y, depth), on(w, u0, y + head, depth), on(w, u0, y + head, 0.02), SLAB));
            if (each >= 1.6 && det() < 0.8) {
                const c = on(w, left ? u0 + 0.6 : u1 - 0.6, 0, depth - 0.32);
                mesh.as(TAG.equipment, () => mesh.unit(xz(c), w.dir, 0.4, 0.15, y + 0.06, y + 0.66, PLANT));
            }
            keptOut(w, u0, u1, y, depth, railing === 'solid');
            if (!washing || each < 2.2 || det() > 0.75) continue;
            const yp = y + Math.min(h - 0.45, 2.05), o = depth - 0.22;
            if (u1 - u0 > 0.8) mesh.line([on(w, u0 + 0.3, yp, o), on(w, u1 - 0.3, yp, o)], 0.03, SILVER);
            if (det() < 0.4) for (let u = u0 + (left ? 1.3 : 0.4), end = u1 - (left ? 0.4 : 1.3); u < end - 0.4;) {
                const wide = Math.min(end - u, range(det, 0.35, 0.9)), drop = range(det, 0.45, 1.0), cloth = pick(det, LAUNDRY);
                mesh.as(TAG.fabric, () => mesh.quad(on(w, u, yp - drop, o), on(w, u + wide, yp - drop, o), on(w, u + wide, yp, o), on(w, u, yp, o), cloth));
                u += wide + range(det, 0.08, 0.5);
            }
        }
    };
    // A kitchen's duct up a wall off the street, from over the shops to past the roof of what it climbs.
    if (trunk && commercial && (kind === 'lowrise' || kind === 'midrise') && det() < 0.3) {
        const sides = trunkWalls.filter(w => w.len >= 3 && w.lean === 0 && !onFront(w));
        if (sides.length) {
            const w = pick(det, sides), u = range(det, 0.5, w.len - 0.5), s = range(det, 0.17, 0.25), y0 = yOf(Math.max(1, trunk.f0)) + 0.4, y1 = yOf(trunk.f1) + range(det, 1, 1.8), c = on(w, u, 0, s + 0.07);
            if (y1 - y0 > 3) mesh.as(TAG.metal, () => {
                mesh.box(xz(c), w.dir, s, s, y0, y1, SILVER);
                mesh.box(xz(c), w.dir, s + 0.07, s + 0.07, y1, y1 + 0.14, SILVER);   // its cap
                for (let y = y0 + 1.2; y < y1 - 0.5; y += 2.4) mesh.line([on(w, u - s - 0.04, y, 0), on(w, u - s - 0.04, y, 2 * s + 0.12), on(w, u + s + 0.04, y, 2 * s + 0.12), on(w, u + s + 0.04, y, 0)], 0.04, FRAME);   // and the straps that hold it
            });
        }
    }
    // ---- at the foot of the walls ----
    // What is seen from the pavement — asked of one more sequence of its own, and the small things of yet another, so
    // that a shop keeps its door however many of those there are. fine: how many, as the document has it
    // (streetDetail); some(p): with the chance p, so many times over.
    const fit = sequence(seed ^ FITOUT), bits = sequence(seed ^ FITOUT ^ 0x5bd1e995), fine = (context?.settings?.streetDetail ?? 0.5) * 2, some = (p) => bits() < p * fine;
    const plinth = { on: fit() < 0.6 && kind !== 'hall', tall: range(fit, 0.3, 0.6), color: pick(fit, [shade(wall, 0.7), shade(wall, 0.58), 0x8f8f8c, 0x74777a, PLINTH]) };
    const stall = pick(fit, [FRAME, FRAME, trim, SLAB, shade(wall, 0.62)]);   // the riser a shop's glass stands on
    let openings = [];   // where the wall being built is open down to the ground: [[u0, u1], …]
    // The loose things before a front (see props.js) are asked of a sequence of their own again. loose: how many, as the
    // document has it (props). opened: what the openings of the wall being built are — { u0, u1, door, trade, shut } —
    // and before: where something stands before it already, [[u0, u1], …].
    const stuff = sequence(seed ^ FITOUT ^ 0x2545f491), loose = (context?.settings?.props ?? 0.5) * 2, strewn = (p) => stuff() < p * loose;
    let opened = [], before = [];
    // How one shop is fitted out: whether it is shut behind its shutter, the shutter's colour and whether a shop that
    // is open has one rolled up over its glass; whether its door is a pair of leaves, how far back it stands, and at which end.
    const fitOut = (trade) => ({ shut: fit() < (SHUT[trade] ?? 0), shutter: pick(fit, SHUTTERS), boxed: fit() < 0.7, pair: fit() < 0.45, porch: fit() < 0.35 ? 0.45 : 0, left: fit() < 0.5 });
    const dark = (code) => (Math.round(code * 1000) & ~1) / 1000;   // the code of a card, its light off
    // A small box on a wall: so wide either side of u, from y0 to y1, standing so far out.
    const boxOn = (w, u, half, y0, y1, deep, color) => mesh.as(TAG.fittings, () => {
        const c = on(w, u, 0, deep / 2);
        mesh.box([c[0], c[2]], w.dir, half, deep / 2, y0, y1, color);
        mesh.quad(on(w, u - half, y0), on(w, u + half, y0), on(w, u + half, y0, deep), on(w, u - half, y0, deep), color);
    });
    // What fills the opening of one shop (see storeyWall): behind a shutter nothing; else the glass on its riser, and —
    // where this is the opening its tenant comes in by — the door beside it, between the posts of its frame.
    const shopBay = (w, how, door, lamp) => (u0, u1, y0, y1, deep) => {
        const P = (u, y, o = 0) => on(w, u, y, o - deep), wide = u1 - u0, code = looked(lamp(), how.kind);   // the pane's number, made to say which kind of shop this is
        const sheet = (a, b, ya, yb, color, o = 0) => { if (b - a > 0.005 && yb - ya > 0.005) mesh.quad(P(a, ya, o), P(b, ya, o), P(b, yb, o), P(a, yb, o), color, [wide - (a - u0), ya, wide - (b - u0), ya, wide - (b - u0), yb, wide - (a - u0), yb]); };
        if (how.shut) {
            mesh.cards++;   // the pane behind it keeps its number, and so does every pane after it
            mesh.as(TAG.shutter, () => sheet(u0, u1, y0, y1, how.shutter));
            mesh.line([P(u0 + 0.03, y0 + 0.05, 0.03), P(u1 - 0.03, y0 + 0.05, 0.03)], 0.07, SILVER);   // the bar at its foot
            return;
        }
        const top = how.boxed ? y1 - 0.24 : y1;
        if (how.boxed) mesh.as(TAG.metal, () => {   // the box the shutter is rolled up in, over the glass
            mesh.quad(on(w, u0, top, -0.05), on(w, u1, top, -0.05), on(w, u1, y1, -0.05), on(w, u0, y1, -0.05), how.shutter);
            mesh.quad(P(u0, top), P(u1, top), on(w, u1, top, -0.05), on(w, u0, top, -0.05), how.shutter);
        });
        const post = 0.07, leaf = !door || wide < 1.7 ? 0 : how.pair && wide >= 3.2 ? 1.7 : 0.9;
        const da = how.left ? u0 + post : u1 - post - leaf, db = da + leaf, ga = !leaf ? u0 : how.left ? db + post : u0, gb = !leaf ? u1 : how.left ? u1 : da - post;
        // The glass of the whole opening — the pane, the door, the light over the door — is one picture of the shop behind
        // it: st across the opening and up it, from its foot to the head of the glass. (u runs from u1 to u0, as on a card.)
        const st = (a, b, ya, yb) => [(u1 - a) / wide, (u1 - b) / wide, (ya - y0) / (top - y0), (yb - y0) / (top - y0)];
        // The glass, on its riser: the pane this opening always was.
        mesh.as(TAG.shop, () => mesh.card(P(ga, y0 + 0.32), P(gb, y0 + 0.32), P(gb, top), P(ga, top), glass, code, st(ga, gb, y0 + 0.32, top)));
        mesh.as(TAG.frame, () => sheet(ga, gb, y0, y0 + 0.32, stall));
        mesh.line([P(ga, y0 + 0.32, 0.02), P(gb, y0 + 0.32, 0.02)], 0.05, FRAME);
        if (!leaf) return;
        // The door: a post either side of it, a head over it and glass over that; the leaf itself perhaps set back in a porch.
        const head = Math.min(top, y0 + 2.05), over = top - head > 0.45 ? head + 0.08 : top, back = how.porch;
        mesh.as(TAG.frame, () => {
            sheet(da - post, da, y0, top, FRAME); sheet(db, db + post, y0, top, FRAME);
            sheet(da, db, head, over, FRAME, -back);
            if (back) mesh.reveal([P(da, y0), P(db, y0), P(db, over), P(da, over)], [P(da, y0, -back), P(db, y0, -back), P(db, over, -back), P(da, over, -back)], stall);
        });
        aside(() => mesh.as(TAG.shop, () => {
            mesh.card(P(da, y0, -back), P(db, y0, -back), P(db, head, -back), P(da, head, -back), glass, code, st(da, db, y0, head));
            if (top - over > 0.3) mesh.card(P(da, over), P(db, over), P(db, top), P(da, top), glass, code, st(da, db, over, top));
        }));
        if (leaf > 1) mesh.line([P((da + db) / 2, y0, 0.02 - back), P((da + db) / 2, head, 0.02 - back)], 0.06, FRAME);
        if (how.trade) mesh.shops.push({ kind: how.kind, trade: how.trade, tenant: how.id, at: on(w, (da + db) / 2, y0, 0.05), out: [...w.out], along: [...w.dir], wide: leaf, open: true });   // where one comes in
        if (fine) for (const u of leaf > 1 ? [(da + db) / 2 - 0.09, (da + db) / 2 + 0.09] : [how.left ? db - 0.1 : da + 0.1])   // and what it is opened by
            mesh.line([P(u, y0 + 0.85, 0.05 - back), P(u, y0 + 1.3, 0.05 - back)], 0.03, SILVER);
    };
    // The plinth a wall stands on: along the foot of it, but for where it is open to the ground.
    const plinthOn = (w, gaps) => mesh.as(TAG.concrete, () => {
        const o = 0.03, y = plinth.tall, c = plinth.color;
        let from = -o;
        for (const [g0, g1] of [...[...gaps].sort((p, q) => p[0] - q[0]), [w.len + o, Infinity]]) {
            const to = g0, open = g0 <= w.len;
            if (to - from > 0.08) {
                band(mesh, w, from, to, 0, y, c, o);
                mesh.quad(on(w, from, y, o), on(w, to, y, o), on(w, to, y), on(w, from, y), c);
                if (from > 0) mesh.quad(on(w, from, 0), on(w, from, 0, o), on(w, from, y, o), on(w, from, y), c);
                if (open) mesh.quad(on(w, to, 0, o), on(w, to, 0), on(w, to, y), on(w, to, y, o), c);
            }
            from = Math.max(from, g1);
        }
    });
    // The small things on a wall at the street's level, once the wall is built. roof: how high the wall goes.
    const clutter = (w, isFront, blank, roof) => {
        if (!fine || w.len < 2.6) return;
        if (isFront) {   // a downpipe to the street, down the end of a low front
            if (kind === 'lowrise' && roof > 3 && some(0.3)) mesh.line([on(w, 0.14, roof - 0.1, 0.2), on(w, 0.14, 0.3, 0.2), on(w, 0.14, 0.1, 0.34)], 0.08, SILVER);
            return;
        }
        if (some(0.5)) {   // the meter for electricity near the end of a side wall, its conduit up the wall
            const u = w.len - 0.32, tone = pick(bits, BOXES), up = Math.min(roof - 0.3, range(bits, 3.2, 6.5));
            boxOn(w, u, 0.16, 1.2, 1.66, 0.14, tone);
            if (up > 2.2) mesh.line([on(w, u, 1.66, 0.05), on(w, u, up, 0.05)], 0.04, 0x8c8f90);
        }
        if (some(0.4)) {   // the meter for gas low down, and its pipe out of the ground
            const u = range(bits, 0.7, w.len - 1), tone = pick(bits, BOXES);
            boxOn(w, u, 0.14, 0.36, 0.68, 0.16, tone);
            mesh.line([on(w, u - 0.2, 0.04, 0.1), on(w, u - 0.2, 0.5, 0.1), on(w, u - 0.14, 0.5, 0.1)], 0.035, 0xb9a96a);
        }
        // Up a wall that has no windows, the ducts of the air conditioners of the floors above.
        if (blank && w.len >= 3.4) for (let n = some(0.5) ? 1 + Math.floor(bits() * 2.5) : 0, u = range(bits, 0.5, 1.4), k = 0; k < n && u < w.len - 1; k++) {
            const up = Math.min(roof - 0.5, ground + range(bits, 0.8, 0.8 + Math.max(0, roof - ground - 1.5)));
            if (up > 2) mesh.line([on(w, u, 0.45, 0.06), on(w, u, up, 0.06), on(w, u, up, 0)], 0.07, pick(bits, DUCTS));
            u += range(bits, 0.35, 1.6);
        }
    };
    // What a shop puts out before its glass, by its kind (and how much of it there is, the document's props): tables
    // and chairs before a café, a bakery, an izakaya — under a parasol now and then —, a stand of fruit or flowers
    // or books, a rail of clothes, and a board on its feet by the door of most. Its own number says what and where,
    // so that nothing else of the street changes for it. Never before the door.
    const outside = (bay) => {
        const s = (k) => spill(bay.id, k), wide = bay.u1 - bay.u0, door = bay.door ? (bay.left ? [bay.u0 - 0.1, bay.u0 + 1.2] : [bay.u1 - 1.2, bay.u1 + 0.1]) : null;
        const clear = (u, half) => !door || u + half < door[0] || u - half > door[1];
        const try_ = (what, u, o, half, dir) => { if (clear(u, half)) strewAt(what, u, o, half, dir, Math.floor(s(9 + u) * 65536)); };
        const glass = door ? (bay.left ? [door[1] + 0.1, bay.u1] : [bay.u0, door[0] - 0.1]) : [bay.u0, bay.u1];
        const mid = (glass[0] + glass[1]) / 2, room = glass[1] - glass[0];
        if (['cafe', 'bakery', 'izakaya'].includes(bay.kind) && room >= 1.5 && s(1) < 0.75 * loose) {
            const n = room >= 3.1 && s(2) < 0.6 ? 2 : 1;
            for (let i = 0; i < n; i++) try_(PROP.table, glass[0] + room * (i + 0.5) / n, 0.95, 0.66, w_.dir);
        }
        if (['grocer', 'flowers', 'books'].includes(bay.kind) && room >= 1.6 && s(3) < 0.85 * loose) try_(PROP.stall, mid, 0.5, 0.72, w_.dir);
        if (bay.kind === 'clothes' && room >= 1.4 && s(4) < 0.7 * loose) try_(PROP.rack, mid, 0.45, 0.62, w_.dir);
        if (door && s(5) < 0.55 * loose) { const u = bay.left ? door[1] + 0.35 : door[0] - 0.35; if (clear(u, 0.32)) strewAt(PROP.board, u, 0.5, 0.32, w_.dir, Math.floor(s(6) * 65536)); }
    };
    let w_ = null, strewAt = null;   // the wall the loose things are being put before, and how (see strew)
    // The loose things before a front: a plant in a pot beside a door, crates beside somewhere to eat, a bicycle left
    // before the glass or against the wall. Not built: points to put real ones on, on the pavement or on the forecourt.
    const strew = (w) => {
        if (!loose || w.len < 2.6) return;
        const room = (u, half) => u - half > 0.05 && u + half < w.len - 0.05 && !before.some(([p, q]) => u + half > p && u - half < q);
        const put = (what, u, o, half, dir) => {
            if (!room(u, half)) return;
            before.push([u - half, u + half]);
            const p = on(w, u, 0, o);
            p[1] = (context?.edge?.(p[0], p[2]) ?? 1) < 0.02 ? STANDS.pavement : STANDS.yard;
            mesh.props.push(prop(what, p, dir, Math.floor(stuff() * 65536)));
        };
        w_ = w;
        strewAt = (what, u, o, half, dir, own) => {   // as put, but with a number of its own, not the next of the street's
            if (!room(u, half)) return;
            before.push([u - half, u + half]);
            const p = on(w, u, 0, o);
            p[1] = (context?.edge?.(p[0], p[2]) ?? 1) < 0.02 ? STANDS.pavement : STANDS.yard;
            mesh.props.push(prop(what, p, dir, own));
        };
        const open = (u) => opened.some(b => u > b.u0 - 0.05 && u < b.u1 + 0.05), turned = () => stuff() < 0.5 ? w.dir : [-w.dir[0], -w.dir[1]];
        for (const bay of [...opened].sort((p, q) => p.u0 - q.u0)) {
            if (bay.door && !bay.shut) for (const u of [bay.u0 - 0.27, bay.u1 + 0.27]) if (strewn(0.3) && !open(u)) put(PROP.plant, u, 0.27, 0.24, w.dir);
            if (bay.trade === 'eatery' && strewn(0.3) && !open(bay.u1 + 0.26)) put(PROP.crates, bay.u1 + 0.26, 0.3, 0.27, w.dir);
            if (!bay.door && bay.u1 - bay.u0 >= 2.2 && strewn(0.14)) put(PROP.bicycle, (bay.u0 + bay.u1) / 2, 0.45, 0.95, turned());
            if (!bay.shut && bay.kind) outside(bay);
        }
        if (!commercial && w.len >= 4.6 && strewn(0.25)) for (let tries = 0; tries < 3; tries++) {
            const u = range(stuff, 1.1, w.len - 1.1);
            if (!opened.some(b => u > b.u0 - 1.3 && u < b.u1 + 1.3) && room(u, 0.95)) { put(PROP.bicycle, u, 0.42, 0.95, turned()); break; }
        }
    };

    // Vending machines side by side against a wall, from u on — where there is room for them between a and b.
    const machines = (w, u, n, a, b) => {
        if (u < a || u + n * 1.25 > b) return;
        before.push([u - 0.1, u + n * 1.25 + 0.1]);
        for (let i = 0; i < n; i++) {
            const wide = range(ad, 0.95, 1.2), deep = range(ad, 0.62, 0.78), tall = range(ad, 1.75, 1.9), body = pick(ad, MACHINES), uc = u + wide / 2, oc = deep / 2 + 0.03;
            // The same machine as stands about the streets (vending.js): its cabinet, and the picture of what it sells behind its glass.
            const d = [w.out[1], -w.out[0]], c0 = [w.p[0] + w.dir[0] * uc + w.out[0] * oc, w.p[1] + w.dir[1] * uc + w.out[1] * oc];   // along it, turned as a prop is: its front (+s) out to the street
            const spot = (e, s, h) => [c0[0] + d[0] * e + w.out[0] * s, h, c0[1] + d[1] * e + w.out[1] * s];
            buildVending({ mesh, at: spot, long: wide, wide: deep, tall, color: body, full: false,
                box: (tag, e, s, halfLong, halfWide, y0, y1, color, top = color) => { const c = spot(e, s, 0); mesh.as(tag, () => mesh.box([c[0], c[2]], d, halfLong, halfWide, y0, y1, color, top)); } });
            mesh.shops.push({ kind: 'vending', trade: null, tenant: 0, at: on(w, u + wide / 2, 0, deep + 0.35), out: [...w.out], along: [...w.dir], wide, open: true });
            u += wide + 0.05;
        }
    };
    // What one tenant hangs out besides the sign over the glass, along its stretch [ua, ub] of a shop front h high.
    const dress = (w, a, b, ua, ub, h, who, inner) => {
        const wide = ub - ua, off = (code) => who.shut ? dark(code) : code;   // off: of a shop that is shut, the sign unlit
        // Over the pavement: the building's own canopy where it has one, else what the tenant put up — a slab with a
        // lit edge, an awning of cloth, or nothing.
        const hung = under === 'arcade' || wide < 2 || h < 3.6 ? 'none' : canopy !== null ? 'slab'
            : weighted(ad, who.trade === 'eatery' ? [['awning', 5], ['slab', 1.5], ['none', 3.5 / much]] : who.trade === 'store' ? [['slab', 6], ['none', 4 / much]] : [['awning', 3], ['slab', 2.5], ['none', 4.5 / much]]);
        let edge = 0, lip = h - 0.95;   // how far out it reaches, and how low the lowest of it hangs
        if (hung === 'slab') {
            const deep = canopy !== null ? 1.3 : range(ad, 0.9, 1.5), body = canopy ?? pick(ad, [SLAB, FRAME, trim, SOFFIT]), tall = range(ad, 0.26, 0.42), u0 = ua + 0.04, u1 = ub - 0.04, top = h - 1.13;
            mesh.quad(on(w, u0, top, deep), on(w, u1, top, deep), on(w, u1, h - 0.95), on(w, u0, h - 0.95), body);
            mesh.quad(on(w, u0, top - tall), on(w, u1, top - tall), on(w, u1, top - tall, deep), on(w, u0, top - tall, deep), SOFFIT);
            mesh.quad(on(w, u0, top - tall), on(w, u0, top - tall, deep), on(w, u0, top, deep), on(w, u0, h - 0.95), body);
            mesh.quad(on(w, u1, top - tall, deep), on(w, u1, top - tall), on(w, u1, h - 0.95), on(w, u1, top, deep), body);
            signOn(mesh, w, SIGN.canopy, who.id, u0, u1, top - tall, top, ad() < 0.6 ? who.loud : who.second, off(adCode(0.8)), deep + 0.01);   // its edge: the name again, lit
            edge = deep; lip = top - tall;
            if (ad() < 0.75) {   // and lamps under it
                const n = Math.max(1, Math.round(wide / range(ad, 1.2, 1.8))), lamp = pick(ad, DOWNLIGHTS);
                if (!who.shut) for (let i = 0; i < n; i++) mesh.light(on(w, ua + ((i + 0.5) * wide) / n, lip - 0.02, deep * 0.55), [0, -1, 0], [w.out[0], 0, w.out[1]], 0.25, 0.25, lamp, LIGHT.lamp);
            }
        } else if (hung === 'awning') {
            const deep = range(ad, 0.9, 1.4), drop = Math.min(range(ad, 0.45, 0.7), h - 3.3), skirt = range(ad, 0.22, 0.32), cloth = ad() < 0.7 ? who.loud : who.second;
            const u0 = ua + 0.12, u1 = ub - 0.12, y1 = h - 0.95, y0 = y1 - drop;
            mesh.as(TAG.fabric, () => {
                mesh.quad(on(w, u0, y0, deep), on(w, u1, y0, deep), on(w, u1, y1, 0.05), on(w, u0, y1, 0.05), cloth);
                mesh.tri(on(w, u0, y0, deep), on(w, u0, y1, 0.05), on(w, u0, y0, 0.05), cloth);
                mesh.tri(on(w, u1, y0, deep), on(w, u1, y0, 0.05), on(w, u1, y1, 0.05), cloth);
            });
            signOn(mesh, w, SIGN.canopy, who.id, u0, u1, y0 - skirt, y0, cloth, off(adCode(0.3)), deep);   // the skirt along its edge, where the name is: lit on some
            mesh.line([on(w, u0, y0, deep), on(w, u1, y0, deep)], 0.04, FRAME);
            edge = deep; lip = y0 - skirt;
        }
        // A shop open all night is white, with a stripe of its colour.
        if (who.trade === 'store') signOn(mesh, w, SIGN.band, who.id, ua + 0.05, ub - 0.05, h - 0.42, h - 0.2, who.loud, adCode(0.95), 0.15);
        // Where there is eating and drinking, a row of lanterns: along the edge of the canopy, or under the sign.
        if (who.trade === 'eatery' && hung !== 'awning' && h >= 3.6 && wide >= 2 && lots(0.55)) {
            const o = edge ? edge + 0.2 : 0.3, top = edge ? lip + 0.25 : h - 0.92, gap = range(ad, 0.5, 0.8), n = Math.min(14, Math.floor((wide - 0.8) / gap) + 1), colour = pick(ad, LANTERNS), code = off(adCode(0.96));
            const s = 0.13, y0 = top - 0.36, from = ua + (wide - (n - 1) * gap) / 2;
            for (let i = 0; i < n; i++) {
                const u = from + i * gap;
                signCard(mesh, SIGN.lantern, who.id, on(w, u - s, y0, o + s), on(w, u + s, y0, o + s), on(w, u + s, top, o + s), on(w, u - s, top, o + s), colour, code);
                signCard(mesh, SIGN.lantern, who.id, on(w, u + s, y0, o - s), on(w, u - s, y0, o - s), on(w, u - s, top, o - s), on(w, u + s, top, o - s), colour, code);
                signCard(mesh, SIGN.lantern, who.id, on(w, u - s, y0, o - s), on(w, u - s, y0, o + s), on(w, u - s, top, o + s), on(w, u - s, top, o - s), colour, code);
                signCard(mesh, SIGN.lantern, who.id, on(w, u + s, y0, o + s), on(w, u + s, y0, o - s), on(w, u + s, top, o - s), on(w, u + s, top, o + s), colour, code);
            }
            if (n > 0) mesh.line([on(w, from - 0.3, top + 0.03, o), on(w, from + (n - 1) * gap + 0.3, top + 0.03, o)], 0.03, WIRE_ROPE);
        }
        // A hall of games wants to be seen: strips of light up either side of it, and bulbs in a row over its sign and under it.
        if (who.trade === 'parlour' && wide >= 2.5) {
            for (const u of [ua + 0.02, ub - 0.24]) signOn(mesh, w, SIGN.band, who.id, u, u + 0.22, 0.3, h - 0.9, who.second, off(adCode(0.95)), 0.09);
            const n = Math.min(24, Math.floor(wide / 0.45));
            if (!who.shut) for (let i = 0; i < n; i++) for (const y of [h - 0.1, h - 0.85])
                mesh.light(on(w, ua + ((i + 0.5) * wide) / n, y, 0.16), [w.out[0], 0, w.out[1]], [0, 1, 0], 0.22, 0.22, i % 2 ? who.second : who.loud, LIGHT.bulb);
        }
        // A sign standing out from the wall over the shop, to be read along the street: tall and narrow, as its picture
        // is, from over the door up past the foot of the floor above…
        if (h >= 3.6 && wide >= 2 && lots(0.3)) boardOn(mesh, w, SIGN.blade, who.id, ua + (inner ? 0 : 0.2), 0.16, 0.16 + range(ad, 0.55, 0.85), h - 0.82, h + 1.8, ad() < 0.5 ? who.second : who.loud, off(adCode(0.9)), 0.12);
        // …a lit one standing on the pavement before it…
        if (h >= 3 && wide >= 1.6 && lots(who.trade === 'eatery' ? 0.5 : who.trade === 'store' ? 0.15 : 0.35)) {
            const u = range(ad, ua + 0.5, ub - 0.5), o0 = range(ad, 0.45, 0.9), deep = range(ad, 0.4, 0.55), tall = range(ad, 0.9, 1.4);
            const face = ad() < 0.5 ? 0xf6f4ec : who.loud, code = adCode(0.9);
            if (!who.shut) {   // (a shop that is shut has taken it in)
                before.push([u - 0.45, u + 0.45]);
                boardOn(mesh, w, SIGN.stand, who.id, u, o0, o0 + deep, 0.14, 0.14 + tall, face, code, 0.14);
                for (const o of [o0 + 0.06, o0 + deep - 0.06]) mesh.line([on(w, u, 0, o), on(w, u, 0.14, o)], 0.05, FRAME);
            }
        }
        // …and a vending machine or two where one shop ends and the next begins.
        if (under !== 'arcade' && lots(0.14)) { const n = 1 + (ad() < 0.3 ? 1 : 0); machines(w, ua - (inner ? 0.55 : -0.1), n, a + 0.1, b - 0.1); }
    };
    // The shop front of one wall: who has which of its spans — one tenant the whole of it, or one every span or two (a hall
    // lets larger ones) — and over each tenant's glass the band with their sign. code: the number the front's one sign had
    // when there was only the one, which the first of them keeps. Returns, for every span, how its shop is fitted
    // out (see fitOut) and whether the span is the one its tenant comes in by: [[how, door], …].
    const shopFront = (w, a, b, h, shops, each, code) => {
        const whose = [];
        if (!much) {   // nothing but what the building itself put up
            signOn(mesh, w, SIGN.band, 0, a + 0.3, b - 0.3, h - 0.8, h - 0.15, accent, code, 0.12);
            if (canopy !== null && b - a > 2) mesh.quad(on(w, a + 0.15, h - 1.15, 1.3), on(w, b - 0.15, h - 1.15, 1.3), on(w, b - 0.15, h - 0.95), on(w, a + 0.15, h - 0.95), canopy);
            for (let k = 0; k < shops; k++) whose.push([fitOut(null), true]);
            return whose;
        }
        const whole = ad() < (baseFloors ? 0.45 : kind === 'hall' ? 0.3 : 0.18), most = kind === 'hall' ? 4 : 2;
        for (let k = 0; k < shops;) {
            const n = whole ? shops : Math.min(shops - k, 1 + Math.floor(ad() * most)), ua = a + 0.3 + k * each, ub = a + 0.3 + (k + n) * each, who = tenant(), inner = k > 0;
            Object.assign(who, fitOut(who.trade));
            const band = (said) => signOn(mesh, w, SIGN.band, who.id, ua + (inner ? 0.03 : 0), ub - (k + n < shops ? 0.03 : 0), h - 0.8, h - 0.15, who.trade === 'store' ? 0xf4f6f2 : who.colour, who.shut ? dark(said) : said, 0.12);
            if (inner) aside(() => band(adCode(0.93))); else band(code);
            aside(() => dress(w, a, b, ua, ub, h, who, inner));
            const door = k + Math.floor(fit() * n);   // which of its spans it comes in by
            for (let j = k; j < k + n; j++) whose.push([who, j === door]);
            k += n;
        }
        return whose;
    };
    // The openings of one floor of one wall — having drawn whatever stands proud of the wall there.
    // A storey of the gallery (see gallery): what is cut into the wall, and what stands in it.
    const peepOf = (w, f) => {   // the small windows high in a party wall: one in every other bay of an ordinary floor
        if (f < 1 || f >= atticAt || belts.has(f)) return null;
        const y = yOf(f), h = yOf(f + 1) - y, n = Math.floor((w.u1 - w.u0 - 1) / bay), start = w.u0 + (w.u1 - w.u0 - n * bay) / 2, spans = [];
        for (let k = 0; k < n; k += 2) spans.push([start + k * bay + bay / 2 - 0.3, start + k * bay + bay / 2 + 0.3, 1]);
        return spans.length ? { depth: 0.12, tone: glass2, seed: () => paneSeed(lights[f]), jamb: wall, bars: 0, y0: y + Math.min(1.55, h - 0.95), y1: y + Math.min(h - 0.3, 2.2), spans } : null;
    };
    const galleryStorey = (w, f, y, h) => {
        const g = gallery, spans = [];
        for (let k = 0; k < g.doors; k++) {
            const [u0, u1] = g.unit(k);
            spans.push(Object.assign([u0, u1, 1], { inside: (a, b, ya, yb, depth) => {   // a flat's front, at the back of the gallery
                mesh.quad(on(w, a, ya, -depth), on(w, b, ya, -depth), on(w, b, yb, -depth), on(w, a, yb, -depth), g.back);
                const o = 0.015 - depth, d0 = a + 0.45, d1 = Math.min(b - 0.3, d0 + 0.85), top = Math.min(yb - 0.1, ya + 2.05);
                mesh.as(TAG.metal, () => mesh.quad(on(w, d0, ya, o), on(w, d1, ya, o), on(w, d1, top, o), on(w, d0, top, o), g.door));
                mesh.line([on(w, d1 - 0.1, ya + 0.95, o + 0.04), on(w, d1 - 0.1, ya + 1.1, o + 0.04)], 0.03, SILVER);
                if (b - d1 > 0.6) mesh.as(TAG.metal, () => band(mesh, w, d1 + 0.12, d1 + 0.42, ya + 1.35, ya + 1.85, SILVER, o + 0.05));   // the meter box
                const w0 = d1 + 0.65, w1 = Math.min(b - 0.3, w0 + 1);
                if (w1 - w0 > 0.5) {   // the small window of the room by the door, behind its grille
                    cardOn(mesh, w, w0, w1, ya + 1.05, ya + 1.95, glass2, paneSeed(lights[f]), o);
                    for (let u = w0 + 0.12; u < w1 - 0.05; u += 0.12) mesh.line([on(w, u, ya + 1.05, o + 0.06), on(w, u, ya + 1.95, o + 0.06)], 0.015, SILVER);
                }
            } }));
        }
        if (g.stair) {
            const s0 = g.stair === 'left' ? 0.3 : w.len - 0.3 - g.wide, s1 = s0 + g.wide, mid = y + h / 2;
            spans.push(Object.assign([s0, s1, 1], { inside: (a, b, ya, yb, depth) => {   // the stair, open to the air: its flights in the dark of it
                mesh.quad(on(w, a, ya, -depth), on(w, b, ya, -depth), on(w, b, yb, -depth), on(w, a, yb, -depth), STAIR_DARK);
                mesh.line([on(w, a + 0.3, y + 0.05, -depth * 0.55), on(w, b - 0.3, mid, -depth * 0.55)], 0.14, g.parapet);
                mesh.line([on(w, b - 0.3, mid, -depth * 0.3), on(w, a + 0.3, y + h, -depth * 0.3)], 0.14, g.parapet);
                mesh.as(TAG.concrete, () => {   // the parapet of the landing half way up, and the edge of the one at the floor
                    band(mesh, w, a, b, mid - 0.15, mid + 1.0, g.parapet, 0.02);
                    band(mesh, w, a, b, y + 0.02, y + 0.3, g.parapet, 0.02);
                });
            } }));
        }
        spans.sort((p, q) => p[0] - q[0]);
        mesh.as(TAG.concrete, () => {   // the parapet along its front
            for (let k = 0; k < g.doors; k++) {
                const [u0, u1] = g.unit(k), top = y + 1.1;
                if (g.solid) {
                    band(mesh, w, u0, u1, y + 0.02, top, g.parapet, 0);
                    mesh.quad(on(w, u1, y + 0.02, -0.15), on(w, u0, y + 0.02, -0.15), on(w, u0, top, -0.15), on(w, u1, top, -0.15), shade(g.parapet, 0.9));
                    mesh.quad(on(w, u0, top, 0), on(w, u1, top, 0), on(w, u1, top, -0.15), on(w, u0, top, -0.15), shade(g.parapet, 1.04));
                } else {
                    band(mesh, w, u0, u1, y + 0.02, y + 0.15, g.parapet, 0);
                    mesh.as(TAG.metal, () => band(mesh, w, u0 + 0.05, u1 - 0.05, y + 0.2, y + 1.02, g.panel, -0.05));
                    mesh.line([on(w, u0, top, -0.05), on(w, u1, top, -0.05)], 0.05, FRAME);
                }
            }
        });
        return { depth: g.deep, tone: glass2, seed: () => paneSeed(lights[f]), jamb: g.floor, y0: y + 0.02, y1: y + h - 0.35, spans };
    };
    // A storey of the stair open to the street (see openStair): what stands in its bay from the floor at y up to head.
    // Along the bay t runs from the end where the floors are (and the way in from the pavement) to the landing half
    // way up at the other end; the flight at the front climbs that way, the one behind it back again.
    const stairStorey = (st, w, f, y, head) => {
        const { s0, s1, wide, deep, land, up } = st, h = yOf(f + 1) - y, top = f === st.f1 - 1, half = (deep - 0.1) / 2, T = 0.14, drop = 0.25, rail = 1.1;
        const P = (t, yy, o = 0) => on(w, up > 0 ? s0 + t : s1 - t, yy, o);
        const Q = (a, b, c, d, color) => up > 0 ? mesh.quad(a, b, c, d, color) : mesh.quad(b, a, d, c, color);   // (the other way round, the same face looks the same way)
        const skin = wallOn(w, f), dim = shade(skin, 0.5), tread = f ? 0xa9a6a0 : STEP, below = 0x6f6d69;
        const yA = y + (f ? 0.02 : 0.05), yB = y + h / 2, yC = y + h + 0.02, far = wide - land;
        // The bay itself: its back and its two sides, in the shade.
        mesh.quad(on(w, s0, y, -deep), on(w, s1, y, -deep), on(w, s1, head, -deep), on(w, s0, head, -deep), dim);
        mesh.quad(on(w, s0, y), on(w, s0, y, -deep), on(w, s0, head, -deep), on(w, s0, head), shade(skin, 0.62));
        mesh.quad(on(w, s1, y, -deep), on(w, s1, y), on(w, s1, head), on(w, s1, head, -deep), shade(skin, 0.62));
        // Faces level or aslant from (t0, y0) to (t1, y1), between o0 at the front and o1 behind it: looking up, or down.
        const upward = (t0, y0, t1, y1, o0, o1, color) => Q(P(t0, y0, o0), P(t1, y1, o0), P(t1, y1, o1), P(t0, y0, o1), color);
        const downward = (t0, y0, t1, y1, o0, o1, color) => Q(P(t0, y0, o1), P(t1, y1, o1), P(t1, y1, o0), P(t0, y0, o0), color);
        // A flight from (ta, ya) up to (tb, yb): a tread and a riser to every step, the slab under it, and its side to the well.
        const flight = (ta, ya, tb, yb, o0, o1, soffit, inner) => mesh.as(TAG.concrete, () => {
            const n = Math.max(2, Math.round((yb - ya) / 0.19)), go = (tb - ta) / n, rise = (yb - ya) / n;
            for (let k = 0; k < n; k++) {
                const t = ta + k * go, y0 = ya + k * rise, y1 = y0 + rise;
                if (go > 0) Q(P(t, y0, o1), P(t, y0, o0), P(t, y1, o0), P(t, y1, o1), shade(tread, 0.85));
                else Q(P(t, y0, o0), P(t, y0, o1), P(t, y1, o1), P(t, y1, o0), shade(tread, 0.85));
                upward(Math.min(t, t + go), y1, Math.max(t, t + go), y1, o0, o1, tread);
            }
            const [t0, y0, t1, y1] = ta < tb ? [ta, ya, tb, yb] : [tb, yb, ta, ya];
            if (soffit) downward(t0, y0 - drop, t1, y1 - drop, o0, o1, below);
            const o = inner ? o0 : o1, foot = (v) => soffit ? v - drop : y;   // the side of it that the well sees: of the one behind, its front; of the one at the front, its back — down to the ground where nothing is under it
            if (inner) Q(P(t0, foot(y0), o), P(t1, foot(y1), o), P(t1, y1 + 0.06, o), P(t0, y0 + 0.06, o), shade(skin, 0.7));
            else Q(P(t1, foot(y1), o), P(t0, foot(y0), o), P(t0, y0 + 0.06, o), P(t1, y1 + 0.06, o), shade(skin, 0.7));
        });
        // The parapet along the front from t0 to t1: from b0 … b1 up to c0 … c1, as thick as T, in the wall's own stuff.
        const parapet = (t0, t1, b0, b1, c0, c1) => {
            Q(P(t0, b0), P(t1, b1), P(t1, c1), P(t0, c0), skin);
            Q(P(t1, b1, -T), P(t0, b0, -T), P(t0, c0, -T), P(t1, c1, -T), shade(skin, 0.8));
            upward(t0, c0, t1, c1, 0, -T, shade(skin, 1.04));
        };
        mesh.as(TAG.concrete, () => {   // the landing at the floor, and the one half way up
            upward(0, yA, land, yA, 0, -deep, tread);
            if (f) downward(0, yA - drop, land, yA - drop, 0, -deep, below);
            if (top) return downward(0, head, wide, head, 0, -deep, below);   // under the roof: no further up
            upward(far, yB, wide, yB, 0, -deep, tread);
            downward(far, yB - drop, wide, yB - drop, 0, -deep, below);
        });
        mesh.as(TAG.metal, () => Q(P(0.1, yA, 0.015 - deep), P(0.88, yA, 0.015 - deep), P(0.88, Math.min(head - 0.1, yA + 2.02), 0.015 - deep), P(0.1, Math.min(head - 0.1, yA + 2.02), 0.015 - deep), st.door));   // the door of the floor
        mesh.light(P(land / 2, Math.min(head - 0.25, yA + 2.35), 0.12 - deep), [w.out[0], 0, w.out[1]], [0, 1, 0], 0.22, 0.22, st.lamp, LIGHT.lamp);   // and the lamp over it, on all night
        if (f) parapet(0, top ? wide : land, yA - drop, yA - drop, yA + rail, yA + rail);   // (at the pavement that is the way in; under the roof it runs on across the well)
        if (top) { mesh.line([P(land, yA + 1, -T), P(land, yA + 1, 0.04 - deep)], 0.04, FRAME); return; }   // the rail at the head of the stair
        flight(land, yA, far, yB, 0, -half, f > 0, false);
        flight(far, yB, land, yC, half - deep, -deep, true, true);
        parapet(land, far, f ? yA - drop : y, f ? yB - drop : y, yA + rail, yB + rail);
        parapet(far, wide, f ? yB - drop : y, f ? yB - drop : y, yB + rail, yB + rail);
        if (!f) Q(P(land, y, -T), P(land, y), P(land, yA + rail), P(land, yA + rail, -T), skin);   // the end of the parapet by the way in
        mesh.line([P(far, yB + 0.95, half - deep), P(land, yC + 0.95, half - deep)], 0.04, FRAME);   // the handrail of the flight behind
    };
    const storey = (w, isFront, f) => {
        const st = stairOn(w, f), holes = storeyOf(w, isFront, f, st);
        if (!st) return holes;
        const y = yOf(f), yb = yOf(f + 1);
        const span = Object.assign([st.s0, st.s1, 1], { y0: y, y1: f === st.f1 - 1 ? yb - 0.35 : yb, depth: 0.02, inside: (u0, u1, ya, head) => stairStorey(st, w, f, ya, head) });
        if (f === 0) { openings.push(st.entry); before.push([st.entry[0] - 0.3, st.entry[1] + 0.3]); }
        return holes ? { ...holes, spans: [...holes.spans, span].sort((p, q) => p[0] - q[0]) }
            : { depth: 0.02, tone: glass2, seed: () => paneSeed(lights[f]), jamb: wallOn(w, f), y0: y, y1: yb, spans: [span] };
    };
    const storeyOf = (w, isFront, f, st) => {
        const y = yOf(f), h = yOf(f + 1) - y, look = lookOf(f), lamp = () => paneSeed(lights[f]);
        if (gallery && f >= gallery.f0 && f < gallery.f1 && onGallery(w)) return galleryStorey(w, f, y, h);
        const solid = f > 0 ? cornerOf(w) : 0;   // solid corners: the windows stop short of the ends of the wall
        let a = w.u0 + solid, b = w.u1 - solid;
        if (st) { if (st.s0 - w.u0 < w.u1 - st.s1) a = Math.max(a, st.s1 + 0.3); else b = Math.min(b, st.s1 - st.wide - 0.3); }   // the stair's bay is not the floor's
        if (bands && f >= bands.f0 && f < bands.f1 && onBand(w)) return b - a < 1.2 ? null   // behind a band of balconies: glass doors to it
            : { ...windowed, seed: lamp, depth: 0.1, bars: 0, tone: glass, y0: y + 0.1, y1: y + h - 0.45, spans: b - a < 2.6 ? [[a + 0.3, b - 0.3, 1]] : bays(a, b, 0.8) };
        if (f === 0) {
            if (!(commercial && isFront)) {
                const spans = bays(a, b, glazed), main = street >= 0 && w.out[0] * base[street].out[0] + w.out[1] * base[street].out[1] > 0.95;
                if (main && spans.length && !entered) {   // the way in, where a window would have been: a glazed door under its own small canopy
                    entered = true;
                    // It stands back in a doorway of its own, cut into the wall.
                    const at = Math.floor(spans.length / 2), [u0] = spans.splice(at, 1)[0], top = Math.min(2.3, h - 0.4), wide = Math.min(1.5, b - 0.15 - u0), nook = 0.3, u1 = u0 + wide;
                    mesh.use = USE.plain; cardOn(mesh, w, u0, u1, 0.06, top, glass2, paneSeed(0.9), -nook, TAG.shop); mesh.use = useOf(0);
                    mesh.line([on(w, u0, 0.06, 0.03 - nook), on(w, u0, top, 0.03 - nook), on(w, u1, top, 0.03 - nook), on(w, u1, 0.06, 0.03 - nook)], 0.08, FRAME);
                    mesh.line([on(w, (u0 + u1) / 2, 0.06, 0.03 - nook), on(w, (u0 + u1) / 2, top, 0.03 - nook)], 0.06, FRAME);
                    mesh.quad(on(w, u0 - 0.3, top + 0.1, 0.9), on(w, u1 + 0.3, top + 0.1, 0.9), on(w, u1 + 0.3, top + 0.15), on(w, u0 - 0.3, top + 0.15), trim);
                    spans.splice(at, 0, Object.assign([u0, u1, 1], { y0: 0.06, y1: top, depth: nook, inside: () => {} }));
                    openings.push([u0, u1]);
                    opened.push({ u0, u1, door: true });
                    if (fine) {
                        for (const u of [(u0 + u1) / 2 - 0.09, (u0 + u1) / 2 + 0.09]) mesh.line([on(w, u, 0.95, 0.06 - nook), on(w, u, 1.4, 0.06 - nook)], 0.03, SILVER);
                        // Beside it, where the wall leaves room: the entry phone, and the letterboxes of those who live here.
                        const room = (spans[at + 1]?.[0] ?? b) - u1;
                        if (room >= 0.75 && some(0.8)) boxOn(w, u1 + 0.3, 0.09, 1.15, 1.45, 0.04, SILVER);
                        if (homes && room >= 1.7 && some(0.7)) {
                            const n = Math.min(4, Math.floor((room - 0.9) / 0.3)), rows = levels > 4 ? 3 : 2, from = u1 + 0.6, tone = pick(bits, BOXES);
                            boxOn(w, from + (n * 0.3) / 2, (n * 0.3) / 2, 0.85, 0.85 + rows * 0.24, 0.16, tone);
                            for (let k = 1; k < rows; k++) mesh.line([on(w, from, 0.85 + k * 0.24, 0.165), on(w, from + n * 0.3, 0.85 + k * 0.24, 0.165)], 0.015, FRAME);
                            for (let k = 1; k < n; k++) mesh.line([on(w, from + k * 0.3, 0.85, 0.165), on(w, from + k * 0.3, 0.85 + rows * 0.24, 0.165)], 0.015, FRAME);
                        }
                    }
                }
                return { ...windowed, seed: lamp, sill, y0: y + 0.9, y1: y + Math.min(Math.min(h, 3.1) - 0.45, 2.3), spans };
            }
            // A shop front: glass set back between piers, and over it what its tenants put up — their signs, and perhaps canopies over the pavement.
            const shops = Math.max(1, Math.floor((b - a - 0.6) / 4)), each = (b - a - 0.6) / shops;
            const whose = shopFront(w, a, b, h, shops, each, paneSeed(0.9));
            const spans = whose.map(([how, door], k) => Object.assign([a + 0.55 + k * each, a + 0.05 + (k + 1) * each, 1], { inside: shopBay(w, how, door, lamp), depth: how.shut ? 0.08 : undefined }));
            spans.forEach((span, k) => {
                if (span[1] - span[0] <= 0.3) return;
                openings.push([span[0], span[1]]);
                opened.push({ u0: span[0], u1: span[1], door: whose[k][1], trade: whose[k][0].trade, kind: whose[k][0].kind, id: whose[k][0].id ?? 0, left: !!whose[k][0].left, shut: whose[k][0].shut });
            });
            return { depth: reveal + 0.1, tone: glass, seed: lamp, tag: TAG.shop, jamb: FRAME, y0: 0.06, y1: h - 0.9, spans };
        }
        if (belts.has(f)) {   // a floor of machinery: louvres, a dark band from corner to corner, or nothing but wall
            if (beltLook === 'louvre') mesh.as(TAG.metal, () => panel(mesh, w, a + 0.25, b - 0.25, y + 0.35, y + h - 0.35, LOUVRE));
            else if (beltLook === 'dark') mesh.as(TAG.metal, () => panel(mesh, w, w.u0, w.u1, y + 0.16, y + h - 0.16, BELT_DARK, 0.02));
            return null;
        }
        if (f >= crownFrom && f < atticAt) return null;   // the head of it: nothing but wall
        if (f >= atticAt) {   // under the roof: louvres round the plant, a glass storey, or nothing but wall
            if (attic === 'louvre') mesh.as(TAG.metal, () => panel(mesh, w, a + 0.3, b - 0.3, y + 0.45, y + h - 0.35, LOUVRE));
            else if (attic === 'glass') curtain(w, a, b, y, h, glass2, lamp);
            return null;
        }
        const sunny = w.len >= 5 && w.out[1] > 0.5;
        // Balconies are for the walls that get the sun — but a tower of homes has them all the way round.
        let style = look.style === 'balcony' && kind !== 'tower' && !(sunny || (isFront && !anySunny)) ? 'punched' : look.style === 'covered' && !isFront ? 'punched' : look.style;
        // A side that is not as the others (sideLookOf), above the shop floors.
        const sideLook = f > baseFloors ? sideLookOf(w) : 'main';
        let glazedHere = look.glazed;
        if (sideLook === 'other' && look === mainLook) { style = sides.other; if (style === 'punched') glazedHere = sides.glazed; }
        else if (sideLook !== 'main') {
            if (sideLook === 'slot' && b - a >= 7 && style === 'balcony') style = 'punched';
            [a, b] = spanOf(w, a, b);
        }
        const gap = stripeOn(w, a, b), parts = gap ? [[a, gap[0]], [gap[1], b]] : [[a, b]];   // the wall either side of the strip up it
        if (gap && stripe.kind === 'glass') curtain(w, gap[0], gap[1], y, h, glass2, lamp);
        let holes = null;
        if (style === 'punched') {
            holes = { ...windowed, seed: lamp, sill, y0: y + 0.9, y1: y + Math.min(h - 0.45, 2.3), spans: parts.flatMap(([p, q]) => bays(p, q, glazedHere)) };
            if (drums && look === mainLook && f >= drums.f0 && f < drums.f1 && w.lean === 0 && (sunny || isFront)) holes.spans = drumsOn(w, holes.spans, y);   // on the walls that get the sun, and to the street
        }
        else if (style === 'grid') holes = { ...windowed, seed: lamp, depth: 0.45, jamb: trim, bars: 0, y0: y + 0.45, y1: y + h - 0.4,   // a deep grid of frame, a big pane in every square of it
            spans: parts.flatMap(([p, q]) => bays(p, q, 0.84)) };
        else if (style === 'ribbon') holes = { ...windowed, seed: lamp, depth: reveal * 0.6, bars: 0, y0: y + 0.9, y1: y + h - 0.5,   // a band of glass from end to end
            spans: parts.map(([p, q]) => [p + 0.5, q - 0.5, Math.max(1, Math.round((q - p - 1) / bay))]) };
        else if (style === 'slit') {   // narrow and tall, two to a bay
            holes = { ...windowed, seed: lamp, depth: Math.max(reveal, 0.22), bars: 0, y0: y + 0.35, y1: y + h - 0.4, spans: parts.flatMap(([p, q]) => {
                const { pitch, n, start } = slitsIn(p, q);
                return Array.from({ length: n }, (_, k) => [start + (k + 0.3) * pitch, start + (k + 0.7) * pitch, 1]);
            }) };
        } else if (style === 'loggia') {   // every bay deep in the frame of the wall: the glass at the back of it, a rail across its front
            holes = { ...windowed, seed: lamp, depth: loggiaDeep, bars: 0, tone: glass, y0: y + 0.12, y1: y + h - 0.6, spans: parts.flatMap(([p, q]) => bays(p, q, 0.86)) };
            for (const [u0, u1] of holes.spans) for (const [lift, thick] of [[1.05, 0.05], [0.6, 0.03]]) mesh.line([on(w, u0, y + lift, -0.05), on(w, u1, y + lift, -0.05)], thick, FRAME);
        }
        else if (style === 'curtain') for (const [p, q] of parts) curtain(w, p, q, y, h, glass, lamp);
        else if (style === 'covered') signOn(mesh, w, SIGN.board, much ? tenantAt(f).id : 0, a + 0.3, b - 0.3, y + 0.5, y + h - 0.3, much ? tenantAt(f).loud : look.sign ?? accent, paneSeed(Math.max(0.4, lights[f])), 0.1);   // a tenant who papered the whole floor
        else if (style === 'balcony') {   // glass behind, and a slab standing out from the wall behind its front or its rails
            holes = { ...windowed, seed: lamp, depth: 0.1, bars: 0, tone: glass, y0: y + 0.1, y1: y + h - 0.5, spans: [[a + 0.4, b - 0.4, Math.max(1, Math.round((b - a - 0.8) / bay))]] };
            const round = roundEnds ? Math.min(depth, (b - a - 0.4) / 2) : 0;   // its ends rounded: as far round as it stands out
            if (round) roundBalcony(w, endsShape(a + 0.2, b - 0.2, depth, round), y, railing === 'solid', SLAB, null);
            else mesh.as(TAG.concrete, () => {
                mesh.quad(on(w, a + 0.2, y + 0.03, depth), on(w, b - 0.2, y + 0.03, depth), on(w, b - 0.2, y + 0.03), on(w, a + 0.2, y + 0.03), SLAB);   // over the floor: a terrace below may lie just there
                if (railing !== 'solid') return;
                band(mesh, w, a + 0.2, b - 0.2, y, y + 1.1, SLAB, depth);
                mesh.quad(on(w, a + 0.2, y), on(w, a + 0.2, y, depth), on(w, a + 0.2, y + 1.1, depth), on(w, a + 0.2, y + 1.1), SLAB);
                mesh.quad(on(w, b - 0.2, y, depth), on(w, b - 0.2, y), on(w, b - 0.2, y + 1.1), on(w, b - 0.2, y + 1.1, depth), SLAB);
            });
            if (railing !== 'solid' && !round) for (const [lift, thick] of [[1.1, 0.05], [0.75, 0.03], [0.4, 0.03], [0.06, 0.12]])
                mesh.line([on(w, a + 0.2, y + lift), on(w, a + 0.2, y + lift, depth), on(w, b - 0.2, y + lift, depth), on(w, b - 0.2, y + lift)], thick, lift < 0.1 ? SLAB : FRAME);
            balconyOf(w, a, b, y, h, round * 0.75);
            if (balconyGlow) for (let g0 = a + 0.2 + round, g1 = b - 0.2 - round, n = Math.max(1, Math.round((g1 - g0) / 1.3)), k = 0; k <= n && g1 > g0; k++) mesh.light(on(w, g0 + ((g1 - g0) * k) / n, y + 1.12, depth + 0.02), [0, 0, 1], [0, 1, 0], 0.22, 0.22, balconyGlow, LIGHT.trim);
        }
        const sign = look.sign ?? (f <= baseFloors ? baseSigns[f] : null);   // a shop floor above the street has its own sign
        if (sign && isFront && style !== 'covered') signOn(mesh, w, SIGN.band, much ? tenantAt(f).id : 0, a + 0.3, b - 0.3, y + h - 0.55, y + h - 0.05, much ? tenantAt(f).colour : sign, paneSeed(lights[f] > 0.3 ? 0.92 : 0.25), 0.1);
        else if (!sign && isFront && style !== 'covered' && w.lean === 0 && (tenants || f <= baseFloors) && lots(0.5))   // and many a floor that had none has one now
            aside(() => signOn(mesh, w, SIGN.band, tenantAt(f).id, a + 0.3, b - 0.3, y + h - 0.55, y + h - 0.05, tenantAt(f).colour, adCode(lights[f] > 0.3 ? 0.92 : 0.3), 0.1));
        // Under the windows, the outdoor units of the rooms behind them (unitsOn).
        const hung = cooled && holes && w.lean === 0 && (style === 'punched' || style === 'ribbon') && !(isFront && f <= baseFloors)
            ? unitsOn(w, y, holes.spans, cooled * (isFront ? 0.8 : 1) * (style === 'ribbon' ? 0.6 : 1)) : 0;
        if (!isFront && w.lean === 0 && (kind === 'lowrise' || kind === 'midrise') && b - a > 2 && r() < 0.18) {   // a condenser hung on the wall
            const c = on(w, range(r, a + 0.6, b - 0.6), 0, 0.22);
            if (!hung) mesh.as(TAG.equipment, () => mesh.unit(xz(c), w.dir, 0.4, 0.16, y + 0.25, y + 0.85, PLANT));   // …where there are none under the windows
        }
        return holes;
    };

    // ---- flat roofs ----
    // The edge of the top one is a parapet, a wall tall enough to hide what stands behind it, or a thick slab standing out over the walls.
    const density = range(r, 0.3, 0.85) * roofClutter * 2, edge = weighted(r, [['parapet', 4], ['tall', 3], ['slab', 2.5]]);
    // High up a roof carries buildings of its own: how readily, and whether some of them are penthouses.
    const up = sequence(seed ^ 0x2c1b3c6d), high = height >= 60 ? 1 : height >= 28 ? 0.6 : 0;
    const pent = high && up() < (homes ? 0.8 : 0.4) ? { glass, seed: () => paneSeed(lights[levels - 1] || 0.3), use: useOf(levels - 1) } : null;
    const menuOf = (name) => high ? [...MENUS[name], ['house', high * 5]] : MENUS[name];
    const parapet = edge === 'tall' ? range(r, 1.3, 2.2) : edge === 'slab' ? 0.25 : range(r, 0.3, 1.1), over = range(r, 0.4, 0.9), thick = range(r, 0.5, 1.1);
    const flatRoof = (poly, y, options, crown = false) => {
        const rise = crown ? parapet : Math.min(parapet, 1.1), facing = crown ? wallAt(levels - 1) : wall;
        mesh.solids.push(['rim', poly.map(p => [p[0], p[1]]), y, y + (rise < 0.55 ? 1.05 : rise)]);   // the edge of the roof: its parapet, or the rail a low one gets
        let rim = poly;
        if (crown && edge === 'slab') {
            rim = shift(poly, -over);
            mesh.as(TAG.concrete, () => {
                mesh.strip(closed(ringAt(poly, y - thick)), closed(ringAt(rim, y - thick)), SOFFIT);
                for (const w of wallsOf(rim)) face(mesh, w, y - thick, y + rise, trim);
            });
        }
        mesh.as(options.deck === 'parking' ? TAG.asphalt : options.deck === 'terrace' ? TAG.pavement : TAG.roof, () => mesh.polygon(ringAt(rim, y), options.surface ?? roof));
        if (rim === poly) {   // the parapet: its face, and where it is high enough to have one, its coping and its back
            for (const w of wallsOf(poly)) face(mesh, w, y, y + rise, facing);
            const back = rise > 0.25 ? inset(poly, 0.22) : null;
            if (back) {
                mesh.as(TAG.concrete, () => mesh.strip(closed(ringAt(poly, y + rise)), closed(ringAt(back, y + rise)), SLAB));
                mesh.strip(closed(ringAt(back, y + rise)), closed(ringAt(back, y)), facing);
            }
        }
        if (rise < 0.55) {   // a low edge gets a rail: two runs round the roof, and a post every two metres
            const run = inset(poly, 0.3) ?? poly;
            for (const [lift, thick] of [[1.05, 0.05], [0.65, 0.03]]) mesh.line(closed(ringAt(run, y + lift)), thick, FRAME);
            for (const w of wallsOf(run)) for (let u = 0; u < w.len; u += 2) lineOn(mesh, w, u, y + (rim === poly ? rise : 0), u, y + 1.05, 0, 0.04, FRAME);
        }
        furnish(mesh, r, poly, y, { wall, roof, bigRoof, ...options });
    };

    masses.forEach((mass, m) => {
        const y0 = yOf(mass.f0), y1 = yOf(mass.f1), last = m === masses.length - 1;
        mesh.solids.push(['mass', mass.bottom.map(p => [p[0], p[1]]), y0, y1]);   // what is walked into, and stood on (see solids.js)
        mesh.storey = mass.f0; mesh.use = mass.foot === 'open' ? USE.plain : useOf(mass.f0);
        let door = mass.foot === 'open';
        wallsOf(mass.bottom, mass.top, y0, y1).forEach((w) => {
            const isFront = onFront(w);
            if (mass.foot === 'open') {   // the core under a building on columns: its door, and nothing else
                storeyWall(mesh, w, y0, y1, wall);
                if (door && isFront && w.len > 1.8) { cardOn(mesh, w, w.len / 2 - 0.6, w.len / 2 + 0.6, 0.05, Math.min(2.2, ground - 0.3), glass, paneSeed(), 0.04, TAG.shop); door = false; }
                return;
            }
            if (w.lean === 0) {   // ledges and courses run round an upright wall, windows or not
                const round = (f) => { const st = stairOn(w, f - 1); return st ? [[0, st.s0], [st.s1, w.len]] : [[0, w.len]]; };   // along the wall at the floor of level f, but for the bay of a stair open to the street
                for (const f of ledges) if (f > mass.f0 && f < mass.f1) for (const [u0, u1] of round(f)) band(mesh, w, u0, u1, yOf(f) - 0.12, yOf(f) + 0.12, trim, 0.14);
                if (courses) for (let f = Math.max(1, mass.f0); f < mass.f1; f++) for (const [u0, u1] of round(f)) band(mesh, w, u0, u1, yOf(f) - 0.08, yOf(f) + 0.08, trim, 0.08);
                if (last && cornice && edge !== 'slab') band(mesh, w, 0, w.len, y1 - 0.3, y1, trim, 0.18);
                if (!isFront && w.len > 3 && r() < 0.3) lineOn(mesh, w, 0.25, y0, 0.25, y1, 0.08, 0.1, SILVER);   // a downpipe
                const lo = yOf(Math.max(mass.f0, baseFloors + 1, 1));   // above the shop floors
                if (ribs === 'fins' && y1 - lo > 3) {   // fins: curves standing off the wall, perhaps on past the roof
                    const n = Math.max(1, Math.round(w.len / rib.pitch));
                    for (let k = 0; k < n; k++) lineOn(mesh, w, ((k + 0.5) * w.len) / n, lo, ((k + 0.5) * w.len) / n, y1 + (last ? rib.rise : 0), rib.out, rib.width, rib.color);
                } else if (ribs === 'piers' && y1 - lo > 3 && w.len > 3) {   // piers between the bays
                    const n = Math.max(0, Math.floor((w.len - 1) / bay)), start = (w.len - n * bay) / 2;
                    for (let k = 0; k <= n; k++) pier(mesh, w, start + k * bay, rib.pier / 2, lo, Math.min(y1, yOf(crownFrom)), 0.22, rib.color);
                }
                if (slabs) mesh.as(TAG.concrete, () => {   // the edge of every floor, standing out round the building
                    for (let f = Math.max(mass.f0, baseFloors + 1, 1); f <= Math.min(mass.f1, crownFrom); f++) {
                        const yb = yOf(f) + 0.05, ya = yb - slabs.thick, u0 = -slabs.out, u1 = w.len + slabs.out;
                        band(mesh, w, u0, u1, ya, yb, slabs.color, slabs.out);
                        mesh.quad(on(w, u0, yb, slabs.out), on(w, u1, yb, slabs.out), on(w, u1, yb), on(w, u0, yb), slabs.color);
                        mesh.quad(on(w, u0, ya), on(w, u1, ya), on(w, u1, ya, slabs.out), on(w, u0, ya, slabs.out), slabs.color);
                    }
                });
                if (cornerWall && cornerOf(w) && w.len > 2 * cornerIn + 3 && y1 - lo > 3) for (const u of [0, w.len - cornerIn]) band(mesh, w, u, u + cornerIn, lo, y1, cornerWall, 0.05);   // the solid corners, in their own stuff
                const core = stripe?.kind === 'core' ? stripeOn(w, w.u0, w.u1) : null, from = yOf(Math.max(mass.f0, 1));
                if (core && y1 - from > 1) pier(mesh, w, (core[0] + core[1]) / 2, stripe.width / 2, from, y1 + (last ? 1.4 : 0), 0.3, stripe.color);
            }
            const longways = Math.abs(w.dir[0] * box.axis[0] + w.dir[1] * box.axis[1]) > 0.7;
            const blindAsked = w.u1 - w.u0 < 2.4 || w.lean === null || (!isFront && ((partyWalls && longways) || (r() < 0.3 && !smooth)));   // too short, twisted, a party wall, or simply blind
            const blind = blindAsked && !onGallery(w), peep = blind && peeping && partyWalls && longways && w.lean === 0 && w.u1 - w.u0 >= 4;   // the gallery is never blind; a party wall may peep
            if (ribs === 'slits' && !blind && w.lean === 0 && sideLookOf(w) !== 'other') {   // a pier between every two slits, from over the shops to under the head
                const lo = yOf(Math.max(mass.f0, baseFloors + 1, 1)), hi = Math.min(y1, yOf(Math.min(crownFrom, atticAt - topFloors)));
                const solid = cornerOf(w), [a, b] = spanOf(w, w.u0 + solid, w.u1 - solid), gap = stripeOn(w, a, b);
                if (hi - lo > 3) for (const [p, q] of gap ? [[a, gap[0]], [gap[1], b]] : [[a, b]]) {
                    const { pitch, n, start } = slitsIn(p, q);
                    for (let k = 0; k <= n; k++) pier(mesh, w, start + k * pitch, pitch * 0.17, lo, hi, slitOut, rib.color);
                }
            }
            openings = []; opened = []; before = [];
            for (let f = mass.f0; f < mass.f1; f++) { mesh.storey = f; mesh.use = useOf(f); storeyWall(mesh, w, yOf(f), yOf(f + 1), wallOn(w, f), blind ? (peep ? peepOf(w, f) : null) : storey(w, isFront, f)); }
            if (mass.f0 === 0 && w.lean === 0) {   // what the wall has at its foot
                if (plinth.on) plinthOn(w, openings);
                clutter(w, isFront, blind, y1);
                if (isFront) strew(w);
            }
            // A blind wall off the street is where the stair is, as often as not: a window at every half landing, lit all
            // night. Or it is let to whoever wants to be read from afar: a painted board on its upper floors, with lamps over it when it is lit.
            if (blind && !isFront && mass.trunk && kind !== 'hall' && w.lean === 0 && w.u1 - w.u0 >= 3.5 && !(partyWalls && longways)) {
                const first = Math.max(1, mass.f0), last = Math.min(mass.f1, atticAt), storeyWas = mesh.storey, useWas = mesh.use;
                if (!staired && last - first >= 2 && det() < 0.6) {
                    staired = true;
                    const u = range(det, w.u0 + 0.8, w.u1 - 1.8), tint = pick(det, STAIR_GLASS);
                    mesh.use = USE.plain;
                    asideStair(() => {
                        for (let f = first; f < last; f++) {
                            const y = yOf(f) + 1.4;
                            mesh.storey = f;
                            cardOn(mesh, w, u, u + 1, y, y + 1, tint, detCode(0.96), 0.03);
                            mesh.line([on(w, u, y, 0.04), on(w, u + 1, y, 0.04), on(w, u + 1, y + 1, 0.04), on(w, u, y + 1, 0.04), on(w, u, y, 0.04)], 0.06, FRAME);
                        }
                    });
                } else if (commercial && w.u1 - w.u0 >= 6 && last - first >= 3 && lots(0.15)) aside(() => {
                    const width = Math.min(w.u1 - w.u0 - 1.2, range(ad, 3.5, 8)), u = range(ad, w.u0 + 0.6, w.u1 - 0.6 - width), y1 = yOf(last) - 0.6, y0 = Math.max(yOf(first) + 0.5, y1 - range(ad, 4, 9)), code = adCode(0.55);
                    mesh.storey = last - 1;
                    signOn(mesh, w, SIGN.board, number(), u, u + width, y0, y1, colourOf(ad()), code, 0.08);
                    if (Math.round(code * 1000) & 1) for (let n = Math.max(2, Math.round(width / 2.2)), k = 0; k < n; k++) {
                        const at = u + ((k + 0.5) * width) / n;
                        mesh.line([on(w, at, y1 + 0.1, 0.02), on(w, at, y1 + 0.3, 0.7)], 0.04, FRAME);
                        mesh.light(on(w, at, y1 + 0.3, 0.7), [-w.out[0] * 0.8, -0.6, -w.out[1] * 0.8], [0, 1, 0], 0.25, 0.25, 0xf4f8ff, LIGHT.lamp);
                    }
                });
                mesh.storey = storeyWas; mesh.use = useWas;
            }
        });
        const next = masses[m + 1];
        if (!mass.foot && next && next.bottom !== mass.top) flatRoof(mass.top, y1, { blocked: [next.bottom, ...blocked], menu: MENUS[kind === 'tower' ? 'tower' : 'terrace'], density: density * 0.7 });
    });

    // ---- the top ----
    const top = masses.at(-1).top;
    mesh.storey = levels; mesh.use = USE.plain;   // whatever is glazed up here has no room behind it
    // What a tall one ends in: the plant floor, two of them, a storey of light, a roof that slopes, a mast — or the roof and no more.
    const crown = kind === 'tower' ? weighted(t, [['plant', 3], ['stack', 2], ['lantern', 2], ['wedge', 1.6], ['spire', 2], ['none', 0.8]]) : tall ? weighted(t, [['none', 6], ['stack', 1.5], ['lantern', 1]]) : 'none';
    let plant = null;
    if (crown === 'plant' || crown === 'stack' || crown === 'spire') {   // the plant floor, drawn in from the edge, and where a helicopter may hover
        plant = coreOf(top, kind === 'tower' ? range(r, 3, 6) : range(t, 2.5, 4));
        if (plant) {
            let y = height + (kind === 'tower' ? range(r, 4, 7) : range(t, 3, 4.2)), pb = boxOf(plant);
            for (const w of wallsOf(plant)) face(mesh, w, height, y, LOUVRE);
            mesh.polygon(ringAt(plant, y), roof);
            mesh.solids.push(['plant', plant.map(p => [p[0], p[1]]), height, y]);   // stood on: where the helicopter lands
            const plantTop = y;
            let landing = false;
            const second = crown === 'plant' ? null : coreOf(plant, range(t, 1.5, 3));   // …and a smaller one on it
            if (second) {
                const y2 = y + range(t, 2, kind === 'tower' ? 5 : 3), facing2 = t() < 0.5 ? LOUVRE : wall;
                for (const w of wallsOf(second)) face(mesh, w, y, y2, facing2);
                mesh.polygon(ringAt(second, y2), roof);
                mesh.solids.push(['plant', second.map(p => [p[0], p[1]]), y, y2]);
                y = y2; pb = boxOf(second);
            }
            const radius = Math.min(6, pb.short * 0.36);
            if (crown === 'spire') {   // a mast, painted white and red as masts are, with its lights
                const tallness = range(t, 16, 42), c = pb.centre, at = (k) => [c[0], y + tallness * k, c[1]];
                mesh.box(c, pb.axis, 0.9, 0.9, y, y + 1.2, FRAME);
                for (const [k0, k1, width, color] of [[0, 0.5, 0.7, 0xf0ede6], [0.5, 0.82, 0.4, 0xd8452f], [0.82, 1, 0.14, 0xf0ede6]]) mesh.line([at(k0), at(k1)], width, color);
                for (const k of [0.5, 1]) mesh.light(at(k), [0, 1, 0], [0, 0, 1], 0.3, 0.3, BEACON, LIGHT.beacon);
            } else if (kind === 'tower' && radius >= 2.5 && r() < 0.7) {
                landing = true;
                mesh.pad = { at: [pb.centre[0], y, pb.centre[1]], radius, yaw: Math.atan2(-pb.axis[0], -pb.axis[1]) };   // where a helicopter may stand: on the H, along it
                const ring = (rad) => Array.from({ length: 25 }, (_, k) => { const a = (k / 24) * Math.PI * 2; return [pb.centre[0] + Math.cos(a) * rad, y + 0.05, pb.centre[1] + Math.sin(a) * rad]; });
                mesh.strip(ring(radius), ring(radius - 0.35), MARK);
                const s = radius * 0.42, bar = (du0, dv0, du1, dv1) => {
                    const p = (du, dv) => [pb.centre[0] + pb.axis[0] * du - pb.axis[1] * dv, y + 0.05, pb.centre[1] + pb.axis[1] * du + pb.axis[0] * dv];
                    mesh.quad(p(du0, dv0), p(du1, dv0), p(du1, dv1), p(du0, dv1), MARK);
                };
                bar(-s, -s, -s + 0.3, s); bar(s - 0.3, -s, s, s); bar(-s, -0.15, s, 0.15);   // H
                for (let k = 0; k < 8; k++) {   // and the lights round it
                    const a = ((k + 0.5) / 8) * Math.PI * 2;
                    mesh.light([pb.centre[0] + Math.cos(a) * (radius + 0.45), y + 0.15, pb.centre[1] + Math.sin(a) * (radius + 0.45)], [0, 1, 0], [0, 0, 1], 0.25, 0.25, GLOW.pad, LIGHT.lamp);
                }
            }
            // What stands on the plant floor's own roof, round whatever is on it: the box above, the foot of the mast, or the
            // circle a helicopter lands in and some room about it.
            {
                const c = boxOf(plant).centre, clear = landing ? radius + 3.5 : 1.6, foot = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + a * clear, c[1] + b * clear]);
                furnish(mesh, sequence(seed ^ 0x1b873593), plant, plantTop, { blocked: second ? [second] : crown === 'spire' || landing ? [foot] : [], menu: menuOf('tower'), density: density * 0.8, wall, roof, bigRoof, houses: high, pent, low: kind !== 'tower' });   // only a tower has the height for tall ones up here
            }
        }
    } else if (crown === 'lantern') {   // a storey of light over the roof, lit when all under it is dark
        plant = inset(top, range(t, 0.6, 1.8)) ?? coreOf(top, 3);
        if (plant) {
            const h = range(t, 4, kind === 'tower' ? 8.5 : 5.5), tone = pick(t, [glass2, glass, 0x6f8fa6]), back = t() < 0.5 ? trim : FRAME, lamp = () => paneSeed(0.95);
            for (const w of wallsOf(plant, plant, height, height + h)) { face(mesh, w, height, height + h, back); if (w.len > 1) curtain(w, 0, w.len, height, h + 0.4, tone, lamp); }
            mesh.as(TAG.roof, () => mesh.polygon(ringAt(plant, height + h), roof));
            furnish(mesh, sequence(seed ^ 0x1b873593), plant, height + h, { menu: menuOf('tower'), density: density * 0.7, wall, roof, bigRoof, houses: high, low: kind !== 'tower' });   // and on its roof, machinery and its houses
        }
    } else if (crown === 'wedge') {   // a roof that slopes, over a last storey that is tall at one side
        plant = (top.length === 4 ? inset(top, range(t, 0.5, 1.6)) : null) ?? boxIn(top, 0.78);
        if (plant?.length === 4) {
            const i = Math.floor(t() * 4), [a, b, c, d] = [0, 1, 2, 3].map(k => plant[(i + k) % 4]), walls = wallsOf(plant), deep = Math.hypot(c[0] - b[0], c[1] - b[1]);
            const lo = height + range(t, 0.6, 2.5), hi = Math.min(lo + deep * range(t, 0.25, 0.6), height + 16), side = t() < 0.5 ? LOUVRE : wallAt(levels - 1), P = (p, y) => [p[0], y, p[1]];
            face(mesh, walls[i], height, hi, side);
            face(mesh, walls[(i + 2) % 4], height, lo, side);
            mesh.quad(P(b, height), P(c, height), P(c, lo), P(b, hi), side);
            mesh.quad(P(d, height), P(a, height), P(a, hi), P(d, lo), side);
            mesh.as(TAG.roof, () => mesh.quad(P(a, hi), P(b, hi), P(c, lo), P(d, lo), pick(t, CROWN_ROOFS)));
        } else plant = null;
    }
    // The roof it asked for, where its top allows: a slope needs four corners and nothing standing on it, a deck room to turn a car, a terrace room to walk.
    const topArea = Math.abs(area2(top)) / 2, bare = !plant && !blocked.length && boxOf(top).rect;
    const roofed = (wished === 'shed' || wished === 'sawtooth') ? (bare ? wished : 'flat') : wished === 'parking' ? (topArea >= 900 ? wished : 'flat') : wished === 'terrace' ? (topArea >= 250 ? wished : 'flat') : 'flat';
    if (roofed === 'shed' || roofed === 'sawtooth') mesh.finishOf = (c, m) => m === TAG.roof ? FINISH.sheet : finishByColour(c, m);   // the roof of a hall that slopes is of sheet metal
    if (roofed === 'shed') shedRoof(mesh, own, top, height, { wall: wallAt(levels - 1) });
    else if (roofed === 'sawtooth') sawtoothRoof(mesh, own, top, height, { wall: wallAt(levels - 1), paneSeed });
    else flatRoof(top, height, { blocked: plant ? [plant, ...blocked] : blocked, menu: menuOf(kind), houses: high, pent, density, heads: kind === 'tower' ? (crown === 'none' ? 2 : 0) : area > 60 ? (area > 900 ? 2 : 1) : 0,
        ...(roofed === 'flat' ? {} : { deck: roofed, own, surface: roofed === 'parking' ? DECK : pick(own, TILES) }) }, true);
    mesh.finishOf = finishByColour;
    if (ribs === 'fins' && rib.rise) mesh.line(closed(ringAt(shift(top, -rib.out), height + rib.rise)), rib.width, rib.color);   // the fins that run on past the roof, tied at their heads
    if (tall && edge !== 'slab' && t() < (kind === 'tower' ? 0.3 : 0.1)) {   // a band of light round its head
        const light = pick(t, CROWN_LIGHTS), y1 = height + Math.min(parapet, 1.1) - 0.05;
        for (const w of wallsOf(top)) signOn(mesh, w, SIGN.other, 0, 0.05, w.len - 0.05, height - 0.55, y1, light, paneSeed(0.97), 0.24);
    }
    const small = sequence(seed ^ SMALL);
    if (height >= BEACON_FROM) {   // red lights to warn aircraft, on short posts at the corners of the roof (eight at most)
        const ring = inset(top, 0.6) ?? top, y = height + parapet + 0.5;
        for (let i = 0; i < ring.length; i += Math.ceil(ring.length / 8)) {
            mesh.line([[ring[i][0], height, ring[i][1]], [ring[i][0], y, ring[i][1]]], 0.06, FRAME);
            mesh.light([ring[i][0], y, ring[i][1]], [0, 1, 0], [0, 0, 1], 0.3, 0.3, BEACON, LIGHT.beacon);
        }
        // One taller still has them round its walls on the way up as well, every fifty metres or so: at the corners of whatever it is at that height.
        for (let n = height >= BEACON_TIERS ? Math.round(height / 50) - 1 : 0, k = 1; k <= n; k++) {
            const y = (height * k) / (n + 1), mass = masses.find(m => yOf(m.f0) <= y && y < yOf(m.f1)), tier = mass ? shift(mass.bottom, -0.3) : [];
            for (let i = 0; i < tier.length; i += Math.ceil(tier.length / 8)) mesh.light([tier[i][0], y, tier[i][1]], [0, 1, 0], [0, 0, 1], 0.3, 0.3, BEACON, LIGHT.beacon);
        }
    } else if (height >= 28 && kind !== 'hall' && small() < 0.4) {   // lower down nobody asks for one, and many a block has one all the same: on a pole at a corner of its roof
        const ring = inset(top, 1) ?? top, p = ring[Math.floor(small() * ring.length)], y = height + parapet + range(small, 2, 4.5);
        mesh.line([[p[0], height, p[1]], [p[0], y, p[1]]], 0.07, FRAME);
        mesh.light([p[0], y, p[1]], [0, 1, 0], [0, 0, 1], 0.3, 0.3, BEACON, LIGHT.beacon);
    }
    // Lights along its edges, as a city has at night: a row of small points round the rim of its roof, and on a tall one
    // rows up its corners too — of one colour, the building's; the taller it is, the likelier it has them.
    const glint = sequence(seed ^ TRIM), edgeColor = edgeColorOf(seed);
    if (kind !== 'hall' && height >= 14 && glint() < (height >= 60 ? 0.75 : height >= 30 ? 0.5 : 0.25)) {
        const color = edgeColor, rim = shift(top, 0.06), y = height + parapet + 0.04;
        rim.forEach((a, i) => {
            const b = rim[(i + 1) % rim.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(long / 1.4)), out = [(b[1] - a[1]) / (long || 1), -(b[0] - a[0]) / (long || 1)];
            for (let k = 0; k < n; k++) { const s = (k + 0.5) / n; mesh.light([a[0] + (b[0] - a[0]) * s, y, a[1] + (b[1] - a[1]) * s], [out[0], 0, out[1]], [0, 1, 0], 0.22, 0.22, color, LIGHT.trim); }
        });
        if (height >= 45 && glint() < 0.8) {   // up its corners: those where the wall turns, from the foot of its top mass to its rim
            const mass = masses.at(-1), y0 = mass ? yOf(mass.f0) + 3 : 3, every = Math.max(1, Math.ceil(rim.length / 8));
            for (let i = 0; i < rim.length; i += every) {
                const p = rim[i], q = rim[(i + rim.length - 1) % rim.length], r = rim[(i + 1) % rim.length];
                const turn = Math.abs(Math.atan2((p[0] - q[0]) * (r[1] - p[1]) - (p[1] - q[1]) * (r[0] - p[0]), (p[0] - q[0]) * (r[0] - p[0]) + (p[1] - q[1]) * (r[1] - p[1])));
                if (turn < 0.5) continue;   // a smooth wall: no corner to light
                for (let h = y0; h < height - 0.5; h += 2.4) mesh.light([p[0], h, p[1]], [0, 0, 1], [0, 1, 0], 0.22, 0.22, color, LIGHT.trim);
            }
        }
    }
    // …and on some taller ones bands round them at the floors, every few storeys: a ring of points at the foot of the floor.
    if (kind !== 'hall' && height >= 40 && glint() < 0.4) {
        const color = edgeColor, every = 3 + Math.floor(glint() * 6);
        for (const m of masses) for (let f = m.f0 + every; f < m.f1; f += every) {
            const ring = shift(m.bottom, 0.08), y = yOf(f);
            ring.forEach((a, i) => {
                const b = ring[(i + 1) % ring.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(long / 1.6));
                for (let k = 0; k < n; k++) { const s = (k + 0.5) / n; mesh.light([a[0] + (b[0] - a[0]) * s, y, a[1] + (b[1] - a[1]) * s], [0, 0, 1], [0, 1, 0], 0.22, 0.22, color, LIGHT.trim); }
            });
        }
    }
    // Housing with its flats along an open gallery: a lamp by every door, floor on floor, on all night — on a wall off
    // the street, and one the sun does not reach, where there is such a one; with streets all round, on any but the main front.
    if (homes && trunk && kind !== 'hall' && (small() < 0.6 || gallery)) {   // where there is a gallery (see above), by every door of it
        const w = gallery ? gallery.wall : galleryWall();
        if (w) {
            const colour = pick(small, GLOW.gallery), drawn = Math.min(14, Math.max(2, Math.round(w.len / range(small, 4.5, 7)))), n = gallery ? gallery.doors : drawn, f0 = Math.max(1, trunk.f0);
            const skip = Math.ceil(((trunk.f1 - f0) * n) / 320);   // a tower has more floors than lamps worth writing: every other floor then, or every third
            const at = (k) => gallery ? Math.min(gallery.unit(k)[1] - 0.2, gallery.unit(k)[0] + 1.65) : ((k + 0.5) * w.len) / n, out = gallery ? 0.15 - gallery.deep : 0.15;
            for (let f = f0; f < (gallery ? gallery.f1 : trunk.f1); f += skip) for (let k = 0; k < n; k++)
                mesh.light(on(w, at(k), yOf(f) + Math.min(2.45, fh - 0.35), out), [w.out[0], 0, w.out[1]], [0, 1, 0], 0.22, 0.22, colour, LIGHT.gallery);
        }
    }
    // By the door of what is no shop, a lamp; and on the walls of a hall, the lamps of its yard.
    if (kind === 'hall') {
        for (const w of base) if (w.len >= 12 && small() < 0.55) mesh.light(on(w, w.len / 2, Math.min(height - 0.4, 6), 0.3), [w.out[0], 0, w.out[1]], [0, 1, 0], 0.3, 0.3, GLOW.yard, LIGHT.lamp);
    } else if (!commercial && street >= 0) {
        const w = base[street];
        mesh.light(on(w, w.len * range(small, 0.25, 0.75), Math.min(2.7, ground - 0.25), 0.2), [w.out[0], 0, w.out[1]], [0, 1, 0], 0.25, 0.25, GLOW.door, LIGHT.lamp);
    }

    let ownSign = null;   // where along its main front the building would have hung a sign of its own
    let hoarded = false;   // whether a hoarding stands on its roof
    if (commercial && kind !== 'hall' && kind !== 'tower') {
        for (const w of wallsOf(top)) {   // hoardings along the street edges of the roof, on their posts
            if (!onFront(w) || w.len < 4) continue;
            // The building's own, as it always had; where it has none, perhaps one that a tenant put up. Some are in a tenant's colours now, and some are screens.
            let board = r() <= 0.3 ? { width: Math.min(w.len * 0.85, range(r, 5, 11)), tall: range(r, 3, 5.5), colour: pick(r, ACCENTS), code: paneSeed(0.85), whose: 0 } : null;
            if (board && much) {
                board.whose = number();
                if (ad() < 0.6) board.colour = colourOf(ad());
                if (ad() < 0.2) { board.colour = pick(ad, SCREENS); board.code = adCode(0.97); }
            } else if (!board && lots(0.2)) board = { width: Math.min(w.len * 0.85, range(ad, 5, 11)), tall: range(ad, 3, 5.5), colour: colourOf(ad()), code: adCode(0.85), whose: number(), extra: true };
            if (!board) continue;
            hoarded = true;
            // Its frame as large as the picture on it, and standing on the roof as the room for it did.
            const fit = adOf(mesh, SIGN.board, board.whose, board.width, board.tall), width = fit?.wide ?? board.width;
            const u0 = (w.len - width) / 2, y0 = height + parapet + 0.6, y1 = y0 + (fit?.high ?? board.tall);
            const put = () => signOn(mesh, w, SIGN.board, board.whose, u0, u0 + width, y0, y1, board.colour, board.code, -0.4, fit);
            if (board.extra) aside(put); else put();
            for (const k of [0.3, 0.7]) mesh.line([on(w, u0, y0 + (y1 - y0) * k, -0.6), on(w, u0 + width, y0 + (y1 - y0) * k, -0.6)], 0.08, FRAME);   // the rails of its frame
            if (much) for (let n = Math.max(2, Math.round(width / 2.5)), k = 0; k < n; k++) {   // and the lamps that shine on it, on their arms
                const u = u0 + ((k + 0.5) * width) / n;
                mesh.line([on(w, u, y1, -0.45), on(w, u, y1 + 0.2, 0.3)], 0.04, FRAME);
                mesh.light(on(w, u, y1 + 0.2, 0.3), [-w.out[0] * 0.8, -0.6, -w.out[1] * 0.8], [0, 1, 0], 0.25, 0.25, 0xf4f8ff, LIGHT.lamp);
            }
            mesh.as(TAG.metal, () => mesh.quad(on(w, u0 + width, y0, -0.5), on(w, u0, y0, -0.5), on(w, u0, y1, -0.5), on(w, u0 + width, y1, -0.5), FRAME));
            for (const u of [u0 + 0.3, u0 + width / 2, u0 + width - 0.3]) {
                mesh.line([on(w, u, height, -0.6), on(w, u, y1, -0.6)], 0.16, FRAME);
                mesh.line([on(w, u, height, -2.2), on(w, u, y1 - 0.5, -0.6)], 0.08, FRAME);   // and the stay behind it
            }
        }
        const shell = masses.find(m => m.bottom === outline && !m.foot);   // the part of it that stands on the street line
        if (shell && street >= 0 && r() < 0.35) {   // a sign standing out from the wall, floor upon floor
            const w = base[street], u = range(r, 0.3, Math.max(0.3, Math.min(1.2, w.len - 0.3)));
            const y0 = yOf(Math.max(1, shell.f0)) + 0.3, y1 = Math.min(yOf(shell.f1) - 0.5, y0 + range(r, 4, 12));
            if (y1 - y0 > 2) {
                const code = paneSeed();
                if (much) ownSign = u;   // the tenants hang theirs there, a board to a floor (below)
                else boardOn(mesh, w, SIGN.blade, 0, u + 0.05, 0.15, 1.05, y0, y1, accent, code);
            }
        }
    }
    // What the tenants of the floors over the shops hang out: their boards one upon another in a column standing out
    // from the wall, a board to a floor — of every floor where each floor is let by itself, of the shop floors, or of
    // the few floors over the street where the rest is offices; on a front that is wide, perhaps at either end.
    const shell = masses.find(m => m.bottom === outline && !m.foot);
    if (much && commercial && kind !== 'hall' && shell) aside(() => {
        const lo = Math.max(1, shell.f0), most = Math.min(shell.f1, atticAt);
        const hi = tenants ? most : baseFloors ? Math.min(most, baseFloors + 1) : kind === 'tower' ? 0 : Math.min(most, lo + 2 + Math.floor(ad() * 4));
        const out = range(ad, 0.6, 1.0), let1 = tenants || baseFloors > 0;
        base.forEach((w, i) => {
            if (!front[i] || w.len < 3 || hi <= lo) return;
            const sure = i === street && ownSign !== null;
            if (!sure && !lots(tenants ? 0.85 : baseFloors ? 0.6 : 0.35)) return;
            const near = () => range(ad, 0.25, Math.min(0.9, w.len / 2)), ends = [sure ? ownSign : ad() < 0.5 ? near() : w.len - near()];
            if (w.len > 9 && lots(0.3)) ends.push(ends[0] < w.len / 2 ? w.len - near() : near());
            for (const u of ends) {
                let from = null, to = null;
                for (let f = lo; f < hi; f++) {
                    if (lookOf(f).style === 'balcony' || belts.has(f) || (!let1 && ad() < 0.2)) continue;
                    const who = let1 ? tenantAt(f) : tenant(), y0 = yOf(f) + 0.12, y1 = yOf(f + 1) - 0.12;
                    mesh.storey = f;
                    boardOn(mesh, w, SIGN.blade, who.id, u, 0.2, 0.2 + out, y0, y1, ad() < 0.75 ? who.loud : who.second, adCode(lights[f] > 0.3 ? 0.92 : 0.4), 0.12);
                    from ??= y0; to = y1;
                }
                if (from === null) continue;
                for (const y of [from, to]) mesh.line([on(w, u, y, 0), on(w, u, y, 0.23 + out)], 0.06, FRAME);   // the arms that hold it, and the post down its edge
                mesh.line([on(w, u, from, 0.23 + out), on(w, u, to, 0.23 + out)], 0.05, FRAME);
            }
        });
        // A screen on the main front of one that is tall or let floor by floor, some floors high.
        if (street >= 0 && (tall || tenants) && ribs !== 'fins' && lots(tall ? 0.16 : 0.1)) {
            const w = base[street], f0 = Math.max(1, shell.f0), f1 = Math.min(shell.f1, atticAt, f0 + 2 + Math.floor(ad() * 3));
            const width = Math.min(w.len - 1.2, range(ad, 5, 12)), u0 = range(ad, 0.6, Math.max(0.6, w.len - width - 0.6)), y0 = yOf(f0) + 0.3, y1 = yOf(f1) - 0.3;
            if (f1 - f0 >= 2 && width >= 4) {
                mesh.storey = f0;
                mesh.as(TAG.metal, () => {
                    band(mesh, w, u0 - 0.15, u0 + width + 0.15, y0 - 0.15, y1 + 0.15, FRAME, 0.3);
                    mesh.quad(on(w, u0 - 0.15, y1 + 0.15), on(w, u0 - 0.15, y1 + 0.15, 0.3), on(w, u0 + width + 0.15, y1 + 0.15, 0.3), on(w, u0 + width + 0.15, y1 + 0.15), FRAME);
                    mesh.quad(on(w, u0 - 0.15, y0 - 0.15, 0.3), on(w, u0 - 0.15, y0 - 0.15), on(w, u0 + width + 0.15, y0 - 0.15), on(w, u0 + width + 0.15, y0 - 0.15, 0.3), FRAME);
                    mesh.quad(on(w, u0 - 0.15, y0 - 0.15), on(w, u0 - 0.15, y0 - 0.15, 0.3), on(w, u0 - 0.15, y1 + 0.15, 0.3), on(w, u0 - 0.15, y1 + 0.15), FRAME);
                    mesh.quad(on(w, u0 + width + 0.15, y0 - 0.15, 0.3), on(w, u0 + width + 0.15, y0 - 0.15), on(w, u0 + width + 0.15, y1 + 0.15), on(w, u0 + width + 0.15, y1 + 0.15, 0.3), FRAME);
                });
                signOn(mesh, w, SIGN.board, number(), u0, u0 + width, y0, y1, pick(ad, SCREENS), adCode(0.97), 0.34);
            }
        }
        mesh.storey = 0;
    });
    // On the roof of some, a name in letters as tall as a storey, on the frame that holds them; and near the head of
    // one that is tall and full of offices, the name again on the wall.
    if (much && commercial && kind !== 'hall' && street >= 0) aside(() => {
        const main = base[street].out, w = wallsOf(top).filter(x => x.len >= 6 && x.out[0] * main[0] + x.out[1] * main[1] > 0.85).reduce((best, x) => !best || x.len > best.len ? x : best, null);
        if (!w) return;
        if (!hoarded && lots(kind === 'tower' ? 0.3 : tall ? 0.22 : 0.12)) {
            const s = kind === 'tower' ? range(ad, 1.8, 3.2) : range(ad, 1.2, 2.2), gap = s * 0.22, n = Math.min(3 + Math.floor(ad() * 5), Math.floor((w.len - 1) / (s + gap)));
            const whose = number(), colour = named(pick(ad, NAMES)), lit = ad() < 0.92 ? 1 : 0, span = n * s + (n - 1) * gap, u0 = (w.len - span) / 2, y0 = height + parapet + 0.5, y1 = y0 + s;
            if (n >= 2) {
                mesh.storey = levels;
                for (let k = 0; k < n; k++) signOn(mesh, w, SIGN.board, whose, u0 + k * (s + gap), u0 + k * (s + gap) + s, y0, y1, colour, adCode(lit), -0.3, null);   // letters: the name itself, no picture
                for (const y of [y0 + s * 0.15, y1 - s * 0.15]) mesh.line([on(w, u0 - 0.3, y, -0.42), on(w, u0 + span + 0.3, y, -0.42)], 0.1, FRAME);
                for (let posts = Math.max(2, Math.round(span / 3)), k = 0; k <= posts; k++) {
                    const u = u0 + (span * k) / posts;
                    mesh.line([on(w, u, height, -0.45), on(w, u, y1, -0.45)], 0.12, FRAME);
                    mesh.line([on(w, u, height, -2), on(w, u, y1 - 0.4, -0.45)], 0.07, FRAME);
                }
            }
        }
        if (tall && !homes && masses.at(-1).bottom === masses.at(-1).top && lots(kind === 'tower' ? 0.45 : 0.18)) {
            const high = range(ad, 1.8, 3.6), width = Math.min(w.len - 2, high * range(ad, 1.6, 3.2)), u = ad() < 0.5 ? 1 : w.len - 1 - width;
            mesh.storey = levels - 1;
            if (width >= 3) signOn(mesh, w, SIGN.board, number(), u, u + width, height - 0.7 - high, height - 0.7, named(pick(ad, NAMES)), adCode(0.92), 0.25);
        }
    });
    // By the door of a building that has no shops, a vending machine or two all the same.
    if (much && !commercial && kind !== 'hall' && under === 'none' && street >= 0 && base[street].len > 6 && lots(0.2)) aside(() => {
        const w = base[street], n = 1 + (ad() < 0.35 ? 1 : 0);
        mesh.storey = 0;
        machines(w, ad() < 0.5 ? range(ad, 0.3, 1.2) : w.len - range(ad, 2.7, 3.4), n, 0.1, w.len - 0.1);
    });
    return roofed;
}

// Adds one building to the mesh. context: contextOf(net), or null when it stands alone.
// Returns its description — with roof now what it was roofed with (ROOF_TYPES; null for a house), and form: 'apato' or 'minka' where it
// is one of the old ones (else null) — or null when its outline is not a shape.
export function buildBuilding(mesh, building, context = null) {
    if (building.style?.front) context = { ...(context ?? {}), front: building.style.front };   // (which way its door looks, where its owner said: frontOf)
    const spec = describe(building, context);
    if (!spec) return null;
    mesh.seed = spec.seed; mesh.cards = 0; mesh.storey = 0; mesh.use = USE.flat;   // what its cards say of themselves starts here
    const flat = roofing(spec.seed, context, 'flat', 0).finish;   // what a flat roof of it is of, where nothing else says
    mesh.finish = 0; mesh.finishOf = flat === FINISH.membrane ? finishByColour : (c, m) => m === TAG.roof && Math.max(c >> 16 & 255, c >> 8 & 255, c & 255) - Math.min(c >> 16 & 255, c >> 8 & 255, c & 255) < 24 ? flat : finishByColour(c, m); mesh.pad = null;   // (bare concrete is grey: a roof painted is under its membrane)
    const from = mesh.color.length, lit = mesh.lightKind.length, faces = mesh.index.length, solids = mesh.solids.length;
    const what = specialOf(building, spec);   // a shrine, a temple, a tower to park in, a canopy
    spec.form = spec.site || what ? null : apatoOf(spec, context) ? 'apato' : minkaOf(spec, context) ? 'minka' : null;   // an old one of its kind: a block of flats of wood, a house of a village
    spec.roof = spec.site ? (site(mesh, spec), null) : what ? (special(mesh, what, spec, building, context), null) : spec.form === 'apato' ? (apato(mesh, spec, context), null)
        : spec.form === 'minka' ? (minka(mesh, spec, context), null) : spec.kind === 'house' ? (house(mesh, spec, context), null) : shophouseOf(spec, context) ? (shophouse(mesh, spec, context), null) : block(mesh, spec, context);
    if (!spec.site && spec.kind !== 'house') bevelCorners(mesh, from, faces, mesh.solids.slice(solids).filter(solid => solid[0] === 'mass'));
    roomsBehind(mesh, from, lit);
    mesh.finish = 0; mesh.finishOf = null;
    spec.pad = mesh.pad; mesh.pad = null;   // the landing on its roof, if it has one: { at, radius, yaw }
    return spec;
}
// What a wall or a roof of a building is finished in (FINISH, see mesh.js) when the builder did not say: by its
// colour, so that a building is the same on every side and two of one colour are of one stuff. A red-brown is
// brick; a dark one panels; a loud one painted render; the rest of them tiled, rendered, panelled or of stone, by
// which colour it is. A roof is waterproofed, flat, or tiled where it slopes (the houses say which).
const finishes = new Map();
function finishByColour(color, mat) {
    if (mat === TAG.roof) return FINISH.membrane;
    let f = finishes.get(color);
    if (f !== undefined) return f;
    const r = ((color >> 16) & 255) / 255, g = ((color >> 8) & 255) / 255, b = (color & 255) / 255, luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const loud = Math.max(r, g, b) - Math.min(r, g, b), t = (Math.imul((color ^ 0x9e3779b9) >>> 0, 0x85ebca6b) >>> 0) / 4294967296;
    f = r / Math.max(b, 0.02) > 1.35 && r > g && luma < 0.5 && loud < 0.4 ? FINISH.brick : luma < 0.22 ? FINISH.panel_dark : loud > 0.3 ? FINISH.plaster
        : t < 0.34 ? FINISH.tile : t < 0.62 ? FINISH.plaster : t < 0.82 ? FINISH.panel : FINISH.stone;
    finishes.set(color, f);
    return f;
}

// The corners of a building are not knife edges: the big ones — where two long upright walls of one of its masses
// meet at something like a right angle — are cut off a little, so that there is a narrow face there to catch the
// light. It is done to what has been built, not while building: every face with an edge straight up such a corner
// is drawn back along its own wall (the walls, and the parapet standing on them), and the gap is closed with a face
// of its own, in the wall's colour and material. Nothing else moves, and no number is drawn for it: a building is
// otherwise what it was. A corner with something of either wall in the way — an opening that starts right at it —
// is left as it is.
const BEVEL = {
    cut: 0.12,      // metres drawn back along each wall
    least: 2.5,     // the walls that meet are at least this long, and the mass this high
    lo: 0.6, hi: 2.2,   // and turn this much where they meet, radians: 35° … 126°
    clear: 0.05,    // nothing else of either wall begins this near the cut
    above: 2.5,     // what stands on the walls, so far above the mass, is cut with them: a parapet
};
function bevelCorners(mesh, from, faces, masses) {
    const P = mesh.position, index = mesh.index, eps = 1e-5, { cut } = BEVEL;
    for (const [, outline, y0, y1] of masses) {
        if (outline.length < 3 || y1 - y0 < BEVEL.least) continue;
        let area = 0;
        outline.forEach((a, i) => { const b = outline[(i + 1) % outline.length]; area += a[0] * b[1] - b[0] * a[1]; });
        for (let i = 0; i < outline.length; i++) {
            const { b: c, e0, e1, l0, l1, turn } = cornerOf(outline, i), bend = area > 0 ? turn : -turn, top = y1 + BEVEL.above;
            if (bend < BEVEL.lo || bend > BEVEL.hi || l0 < BEVEL.least || l1 < BEVEL.least) continue;
            // Which wall a point by the corner is on: 1 the one that leaves it, -1 the one that comes into it, 0 neither.
            const sideOf = (v) => {
                const dx = P[v * 3] - c[0], dz = P[v * 3 + 2] - c[1], far = Math.hypot(dx, dz);
                if (far < eps) return 0;
                if (Math.abs(dx * e1[1] - dz * e1[0]) < 1e-4 * Math.max(1, far) && dx * e1[0] + dz * e1[1] > 0) return 1;
                if (Math.abs(dx * e0[1] - dz * e0[0]) < 1e-4 * Math.max(1, far) && dx * e0[0] + dz * e0[1] < 0) return -1;
                return 0;
            };
            const onLine = (v) => Math.abs(P[v * 3] - c[0]) < eps && Math.abs(P[v * 3 + 2] - c[1]) < eps;
            const move = new Map(), strips = [];
            for (let t = faces; t < index.length; t += 3) {
                const tri = [index[t], index[t + 1], index[t + 2]], on = tri.filter(onLine);
                if (on.length !== 2) continue;
                const ya = Math.min(P[on[0] * 3 + 1], P[on[1] * 3 + 1]), yb = Math.max(P[on[0] * 3 + 1], P[on[1] * 3 + 1]), side = sideOf(tri.find(v => !on.includes(v)));
                if (!side || yb - ya < 1e-4 || ya < y0 - eps || yb > top + eps) continue;
                const mapped = tri.some(v => mesh.uv[v * 2] || mesh.uv[v * 2 + 1]);   // a wall says how far along it a point is: that moves too
                for (const v of on) move.set(v, { side, mapped });
                strips.push({ ya, yb, side, color: mesh.color[on[0]], mat: Math.floor(mesh.tag[on[0]] + 1e-6) });
            }
            if (!move.size) continue;
            // Something else of these walls in the way — the edge of an opening, in the material the walls are of — and the corner is left.
            const stuff = new Set(strips.map(s => s.mat));
            let free = true;
            for (let v = from; v < mesh.color.length && free; v++) {
                const y = P[v * 3 + 1];
                if (y < y0 - eps || y > top + eps || !stuff.has(Math.floor(mesh.tag[v] + 1e-6)) || Math.hypot(P[v * 3] - c[0], P[v * 3 + 2] - c[1]) > cut + BEVEL.clear) continue;
                if (sideOf(v)) free = false;
            }
            if (!free) continue;
            for (const [v, { side, mapped }] of move) {
                const e = side > 0 ? e1 : e0;
                P[v * 3] += e[0] * cut * side; P[v * 3 + 2] += e[1] * cut * side;
                if (mapped) mesh.uv[v * 2] -= cut * side;
            }
            // The face across the corner, a piece for every piece of wall that was drawn back: those of the wall that leaves it, and of the other where that one has none.
            const mine = strips.filter(s => s.side > 0), a = [c[0] - e0[0] * cut, c[1] - e0[1] * cut], b = [c[0] + e1[0] * cut, c[1] + e1[1] * cut], advert = mesh.advert;
            mesh.advert = -1;
            for (const s of [...mine, ...strips.filter(s => s.side < 0 && !mine.some(m => m.ya < s.yb - eps && m.yb > s.ya + eps))]) {
                mesh.as(s.mat, () => mesh.quad([a[0], s.ya, a[1]], [b[0], s.ya, b[1]], [b[0], s.yb, b[1]], [a[0], s.yb, a[1]], s.color));
            }
            mesh.advert = advert;
        }
    }
}

// The rooms behind the windows. A room is wider than many a pane: the panes of a row between mullions, or two windows
// close together, look into the one room — and a narrow window into a room some metres wide, of which it shows the
// middle. So the panes of a room share the one picture (st across the room, as a shop's glass does its opening's —
// see shopBay), the one number (which room it is) and the one light, on or off: a room is lit or dark, not half and
// half — the first of its panes says which, and the others give a point of light, or none, to suit. Its st up the pane are
// its own: a room is as high as its window. Whoever draws the room (the editor, a room map) finds it from the st.
const ROOM = 3.2;       // metres: as wide as a room is at the least
const ROOM_MOST = 5;    // and as wide as the panes of one room go at the most — of an office's, OFFICE_MOST: an open floor
const OFFICE_MOST = 8;
const ROOM_GAP = 1.1;   // panes no further apart than this along a wall can be the one room's
function roomsBehind(mesh, from, fromLight) {
    const P = mesh.position, U = mesh.uv, T = mesh.tag, at = (v) => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], key2 = (p) => p.map(x => Math.round(x * 1000)).join();
    const rows = new Map();
    for (let v = from; v + 3 < mesh.color.length; v++) {
        if (Math.floor(T[v] + 0.0005) !== TAG.glass || T[v + 1] !== T[v] || T[v + 2] !== T[v] || T[v + 3] !== T[v]) continue;
        if (U[v * 2] !== 1 || U[v * 2 + 1] !== 0 || U[v * 2 + 2] !== 0 || U[v * 2 + 3] !== 0 || U[v * 2 + 4] !== 0 || U[v * 2 + 5] !== 1 || U[v * 2 + 6] !== 1 || U[v * 2 + 7] !== 1) continue;
        if (((mesh.pane[v] >>> 8) & 7) === USE.plain) { v += 3; continue; }   // a stair, a lift: no room
        const a = at(v), b = at(v + 1), c = at(v + 2), wide = Math.hypot(a[0] - b[0], a[2] - b[2]);
        if (wide < 1e-3 || Math.abs(a[1] - b[1]) > 1e-3) { v += 3; continue; }
        const dir = [(a[0] - b[0]) / wide, (a[2] - b[2]) / wide], off = b[0] * dir[1] - b[2] * dir[0];   // along the wall, and how far out of it
        const row = [Math.round(dir[0] * 200), Math.round(dir[1] * 200), Math.round(off * 20), Math.round(b[1] * 20), Math.round(c[1] * 20), mesh.pane[v] & 255].join();
        const s = b[0] * dir[0] + b[2] * dir[1];
        if (!rows.has(row)) rows.set(row, []);
        rows.get(row).push({ v, s0: s, s1: s + wide, centre: key2([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2]) });
        v += 3;
    }
    const lights = new Map(), gone = new Set();   // the light of a lit pane, by where it is (see card in mesh.js); those to take away
    for (let l = fromLight; l < mesh.lightKind.length; l++) if (mesh.lightKind[l] === LIGHT.window) lights.set(key2([mesh.lightPosition[l * 3], mesh.lightPosition[l * 3 + 1], mesh.lightPosition[l * 3 + 2]]), l);
    for (const panes of rows.values()) {
        panes.sort((p, q) => p.s0 - q.s0);
        const rooms = [];
        for (const p of panes) {
            const room = rooms.at(-1);
            if (room && p.s0 - room.s1 <= ROOM_GAP && p.s1 - room.s0 <= (((mesh.pane[room.panes[0].v] >>> 8) & 7) === USE.office ? OFFICE_MOST : ROOM_MOST)) { room.panes.push(p); room.s1 = Math.max(room.s1, p.s1); }
            else rooms.push({ panes: [p], s0: p.s0, s1: p.s1 });
        }
        rooms.forEach((room, k) => {
            // As wide as a room, about the middle of its panes — but no further than half way to the next room along.
            const more = Math.max(0, ROOM - (room.s1 - room.s0)) / 2, left = k ? (rooms[k - 1].s1 + room.s0) / 2 : -Infinity, right = k + 1 < rooms.length ? (room.s1 + rooms[k + 1].s0) / 2 : Infinity;
            const f0 = Math.max(left, room.s0 - more), f1 = Math.min(right, room.s1 + more), width = f1 - f0;
            const said = Math.round((T[room.panes[0].v] - TAG.glass) * 1000), first = said >> 1, on = said & 1;   // its number, and whether its light is on: all of its panes'
            for (const { v, s0, s1, centre } of room.panes) {
                const ua = (s1 - f0) / width, ub = (s0 - f0) / width;
                U[v * 2] = ua; U[v * 2 + 2] = ub; U[v * 2 + 4] = ub; U[v * 2 + 6] = ua;
                const was = Math.round((T[v] - TAG.glass) * 1000) & 1, tag = TAG.glass + (first * 2 + on) / 1000;
                for (let j = 0; j < 4; j++) T[v + j] = tag;
                const l = lights.get(centre);
                if (l !== undefined) { if (on) mesh.lightCard[l] = first; else gone.add(l); }
                else if (on && !was) {   // its light on now, as the room's is: the point a lit pane gives (see card in mesh.js)
                    const a = at(v), b = at(v + 1), c = at(v + 2), d = at(v + 3);
                    const along = a.map((x, i) => x - b[i]), upward = d.map((x, i) => x - a[i]), w = Math.hypot(...along), h = Math.hypot(...upward);
                    const n = [along[1] * upward[2] - along[2] * upward[1], along[2] * upward[0] - along[0] * upward[2], along[0] * upward[1] - along[1] * upward[0]], len = Math.hypot(...n);
                    if (len > 1e-9) mesh.light(a.map((x, i) => (x + c[i]) / 2), n.map(x => x / len), upward.map(x => x / h), w, h, lampColour(first), LIGHT.window, first);
                }
            }
        });
    }
    if (!gone.size) return;
    // The lights of the panes whose room is dark, taken away.
    const keep = (list, n) => { let k = fromLight * n; for (let l = fromLight; l * n < list.length; l++) if (!gone.has(l)) for (let j = 0; j < n; j++) list[k++] = list[l * n + j]; list.length = k; };
    for (const [list, n] of [[mesh.lightPosition, 3], [mesh.lightNormal, 3], [mesh.lightUp, 3], [mesh.lightSize, 2], [mesh.lightColor, 1], [mesh.lightKind, 1], [mesh.lightCard, 1]]) keep(list, n);
}

// All of them as one mesh in typed arrays (see join in mesh.js); its parts say which triangles are which
// building's and what it turned out to be: { id, kind, seed, roof, site, from, to }, from and to into the index.
// cache: a Map the caller keeps from one call to the next, so that only the buildings that changed are built
// again. What a building looks like also depends on the streets beside it: empty the cache when those change.
// (It depends on the document's settings too, but those the cache sees for itself.)
//
// baseOf: (building) → the height of the ground it stands on (a terrain's: see terrain.js, siteOf), each built at 0
// and lifted onto it. footOf: (building) → how far under that its foundation goes, where the ground falls away
// under it (see footing; terrain.js, footOf). proxy: each only a plain block as high as it is, its outline straight up and a flat top —
// quick to build, for shaping a place before it is looked at.
export function buildBuildings(net, cache = null, { baseOf = null, footOf = null, apronOf = null, proxy = false } = {}) {
    const context = proxy ? null : contextOf(net), meshes = [], labels = [], said = context ? Object.values(context.settings) : ['proxy'];
    for (const building of net.buildings.values()) {
        const base = baseOf?.(building) ?? 0, foot = footOf?.(building) ?? 0, apron = (foot > 0 && apronOf?.(building)) || null;
        const key = cache && JSON.stringify([building.outline, building.height, building.style ?? 0, building.osmId ?? 0, building.type ?? 0, said, base, foot, apron]);
        let made = cache?.get(building.id);
        if (!made || made.key !== key) {
            const mesh = new Mesh(), spec = proxy ? proxyBuilding(mesh, building) : buildBuilding(mesh, building, context);
            if (foot > 0 && spec) footing(mesh, spec, foot, proxy, apron);
            lift(mesh, base);
            const pad = spec?.pad ? { ...spec.pad, at: [spec.pad.at[0], spec.pad.at[1] + base, spec.pad.at[2]] } : null;
            made = { key, mesh, kind: spec?.kind ?? null, seed: spec?.seed ?? 0, roof: spec?.roof ?? null, site: !!spec?.site, pad, base };
            cache?.set(building.id, made);
        }
        meshes.push(made.mesh);
        labels.push({ id: building.id, kind: made.kind, seed: made.seed, roof: made.roof, site: made.site, ...(made.pad ? { pad: made.pad } : {}) });
    }
    if (cache) for (const id of [...cache.keys()]) if (!net.buildings.has(id)) cache.delete(id);
    return join(meshes, labels);
}

// What a building stands on where the ground falls away under it, from its floor (at 0) down so far: a wall of stone
// or of concrete under its walls, a little proud of them — or, under a house whose ground lies well below it, as
// often posts of concrete with a beam on them and braces between, the floor seen from under. (Its own sequence,
// FOOT: nothing else of the building changes for it.) apron: the paving before its front and the steps up to it, as
// the ground was cut for them (terrain.js, apronOf) — or none.
const FOOT = 0x0f007f00, FOOT_STONE = [0x8f8a80, 0x7d786e, 0x9a9488, 0x6f6a62], FOOT_CAST = [0xa9a69e, 0xb8b5ad, 0x9c978d], FOOT_PAVING = [0xb5b1a8, 0xa9a69e, 0x9c978d, 0xbdb8ac];
export function footing(mesh, spec, depth, plain = false, apron = null) {
    const outline = spec.outline ?? null;
    if (!outline || outline.length < 3 || !(depth > 0)) return;
    const s = sequence((spec.seed ?? 0) ^ FOOT), walls = wallsOf(outline), stone = s() < 0.45, color = stone ? pick(s, FOOT_STONE) : pick(s, FOOT_CAST), piles = !plain && spec.kind === 'house' && depth > 1.6 && s() < 0.4;
    const mat = mesh.mat, finish = mesh.finish;
    if (piles) {
        mesh.as(TAG.concrete, () => {
            mesh.polygon(ringAt(outline, -0.02), SOFFIT, true);
            for (const w of walls) band(mesh, w, -0.03, w.len + 0.03, -0.32, 0, color, 0.03);   // the beam under the walls
            for (const w of walls) for (let n = Math.max(1, Math.round(w.len / 2.6)), k = 0; k < n; k++) { const p = on(w, (k * w.len) / n, 0, -0.14); mesh.box([p[0], p[2]], w.dir, 0.14, 0.14, -depth, -0.3, color); }
        });
        for (const w of walls) for (let n = Math.max(1, Math.round(w.len / 2.6)), k = 0; k < n; k++) {   // braces from post to post
            const a = (k * w.len) / n, b = ((k + 1) * w.len) / n, low = Math.max(-depth + 0.3, -2.4);
            if (depth > 1.2) mesh.line(k % 2 ? [on(w, a, low, -0.14), on(w, b, -0.4, -0.14)] : [on(w, a, -0.4, -0.14), on(w, b, low, -0.14)], 0.08, shade(color, 0.85));
        }
    } else {
        if (!plain) mesh.as(TAG.concrete, () => mesh.polygon(ringAt(outline, -0.01), shade(color, 0.92)));   // the slab it stands on: the floor of what is open under it (an arcade, a way through)
        mesh.mat = TAG.wall; mesh.finish = plain ? 0 : stone ? FINISH.stone : FINISH.cast;
        for (const w of walls) {
            mesh.quad(on(w, -0.05, -depth, 0.05), on(w, w.len + 0.05, -depth, 0.05), on(w, w.len + 0.05, 0, 0.05), on(w, -0.05, 0, 0.05), color);
            mesh.quad(on(w, -0.05, 0, 0.05), on(w, w.len + 0.05, 0, 0.05), on(w, w.len, 0), on(w, 0, 0), shade(color, 1.08));   // the ledge at its head
        }
    }
    mesh.mat = mat; mesh.finish = finish;
    // And before its front, where the street passes near: paving from its wall out to the street's edge, level with the
    // house — a narrow way along the houses, each stretch its own. Where the street lies too far under both its ends
    // to step up onto it, steps at one end, along the street's edge: the lowest by the street, the paving cut for them.
    if (!plain && apron) {
        // (It stands a little out over the street's edge: its face before the kerb there, not in one plane with it.)
        const [A, B, , A2] = apron.outline, len = Math.hypot(B[0] - A[0], B[1] - A[1]), reach = Math.hypot(A2[0] - A[0], A2[1] - A[1]), clear = reach + 0.04, steps = apron.steps;
        // Measured from the end the steps are at (u, along the wall) and out from the wall (o); turned: whether that is
        // the other way round than the walls are, and every face to be given the other way round with it.
        const from = steps?.end ? B : A, way = steps?.end ? -1 : 1, d = [((B[0] - A[0]) / len) * way, ((B[1] - A[1]) / len) * way], n = [(A2[0] - A[0]) / reach, (A2[1] - A[1]) / reach];
        const turned = Math.sign(d[0] * n[1] - d[1] * n[0]) !== Math.sign(walls[0].dir[0] * walls[0].out[1] - walls[0].dir[1] * walls[0].out[0]);
        const P = (u, o, y) => [from[0] + d[0] * u + n[0] * o, y, from[1] + d[1] * u + n[1] * o];
        const quad = (p0, p1, p2, p3, c) => turned ? mesh.quad(p3, p2, p1, p0, c) : mesh.quad(p0, p1, p2, p3, c);
        const top = (u0, u1, o0, o1, y, c) => quad(P(u0, o1, y), P(u1, o1, y), P(u1, o0, y), P(u0, o0, y), c);
        const face = (u0, u1, o, y0, y1, c) => quad(P(u0, o, y0), P(u1, o, y0), P(u1, o, y1), P(u0, o, y1), c);          // one that looks out, to the street
        const riser = (u, o0, o1, y0, y1, c) => quad(P(u, o0, y0), P(u, o1, y0), P(u, o1, y1), P(u, o0, y1), c);          // one that looks back along the wall, to u = 0
        const far = (u, o0, o1, y0, y1, c) => quad(P(u, o1, y0), P(u, o0, y0), P(u, o0, y1), P(u, o1, y1), c);            // one that looks on along it
        const y = apron.y, slab = pick(s, FOOT_PAVING), run = steps ? steps.run : 0, inner = steps ? clear - steps.wide : clear, low = Math.min(-depth, y - (steps?.drop ?? 0) - 0.4);
        mesh.as(TAG.pavement, () => {
            top(0, len, 0, inner, y, slab);
            if (steps) top(run, len, inner, clear, y, slab);
        });
        mesh.as(TAG.concrete, () => {
            face(run, len, clear, low, y, color);
            far(len, 0, clear, low, y, color);
            riser(0, 0, inner, low, y, color);
            if (!steps) return;
            const tone = shade(color, 1.06);
            for (let k = 0; k + 1 < steps.n; k++) {   // each step: its tread, its riser, its end to the street — and the paving's edge beside it
                const u0 = k * steps.tread, u1 = u0 + steps.tread, yk = y - steps.drop + (k + 1) * steps.rise;
                top(u0, u1, inner, clear, yk, tone);
                riser(u0, inner, clear, k ? yk - steps.rise : low, yk, color);
                face(u0, u1, clear, low, yk, color);
                face(u0, u1, inner, yk, y, color);
            }
            riser(run, inner, clear, y - steps.rise, y, color);
        });
    }
}

// A building as a plain block: its walls straight up from its outline, a flat top, all of it one solid mass.
export const PROXY = { wall: 0xc9c4b8, top: 0x8f8a80 };
export function proxyBuilding(mesh, building) {
    const outline = tidy(building.outline);
    if (outline.length < 3) return null;
    const ring = area2(outline) < 0 ? [...outline].reverse() : outline, top = Math.max(2.5, building.height ?? 10);
    mesh.as(TAG.wall, () => ring.forEach((p, i) => {
        const q = ring[(i + 1) % ring.length];
        mesh.quad([p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], top, q[1]], [p[0], top, p[1]], PROXY.wall);
    }));
    mesh.as(TAG.roof, () => mesh.polygon(ring.map(p => [p[0], top, p[1]]), PROXY.top));
    mesh.solids.push(['mass', ring.map(p => [p[0], p[1]]), 0, top]);
    return { kind: 'proxy', seed: 0, roof: null, site: false, pad: null };
}
