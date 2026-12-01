// What a document says of how its city is built and how it is written out.
//
// A setting is one of the few large levers, not every number of the
// generators. There are three groups of them, and they behave differently:
//   - city:   how the city is built. Changing one builds the buildings again
//             (and, for density, grows them again);
//   - export: what Export USD writes of the same city. Nothing is built again.
//   - view:   the light the city is looked at in — the sun, as Karma's Physical Sky has it (see sky.js). Nothing
//             is built again.
// They are kept in the document, in net.meta.settings — only those that are
// not at their default, so that a document says what it means and no more —
// and so travel with the file. Density is older than this file and stays
// where it was, in net.meta.density.
//
// Like everything in src/core this knows nothing of the page: the panel, a
// script and a tool driven from outside all read settingsOf(net) and write
// through setSetting(net, name, value).

// kind: 'share' (0…1), 'number' (min…max) or 'flag' (true or false).
export const SETTINGS = {
    density: { group: 'city', label: 'Density', kind: 'share', default: 0.5,
        hint: 'How closely the buildings that grow stand: the gaps between neighbours and between rows, the yards behind them, how far back from the street, how far into a block, how many lots are left empty' },
    age: { group: 'city', label: 'Old buildings', kind: 'share', default: 0.5,
        hint: 'How old the low buildings are. To the right more and more houses are of the fifties and sixties — boards, corrugated sheet and mortar under tiles — and more and more of them the old timber houses of a village, their posts and beams showing, slatted doors and windows under a small roof along the front; with old wooden blocks of flats among them, their galleries and stairs of steel outside, and more old shophouses among the small blocks. At the left the houses are new, and there are none of those' },
    islandRoofs: { group: 'city', label: 'Island roofs', kind: 'share', default: 0.5,
        hint: 'In a village on the terrain: how many of its roofs are an island\'s — red tiles in white plaster, old corrugated iron rusting through its paint, flat roofs of bare concrete — among the grey tiles, the glazed ones and the sheet. At the left none. A city has none of them' },
    roofClutter: { group: 'city', label: 'Roof equipment', kind: 'share', default: 0.5,
        hint: 'How much stands on the roofs: nothing but the stair heads at the left, twice the usual at the right' },
    bigRoof: { group: 'city', label: 'Large roof', kind: 'number', min: 300, max: 50000, step: 100, default: 1500, unit: 'm²',
        hint: 'A flat roof of this size or more is laid out in fields and left mostly bare, with its plant in a few yards; a smaller one is strewn' },
    hallRoofs: { group: 'city', label: 'Varied hall roofs', kind: 'flag', default: true,
        hint: 'Halls draw their roofs: flat, shed, sawtooth, a parking deck or a terrace. Off, every hall that is not told otherwise is roofed flat' },
    signage: { group: 'city', label: 'Signs and awnings', kind: 'share', default: 0.5,
        hint: 'How much the tenants put up along the streets: canopies with lit edges, awnings, signs standing out from the walls floor upon floor, lanterns, standing signs, vending machines, screens. At the left a shop has its one sign and no more' },
    signColours: { group: 'city', label: 'Sign colours', kind: 'share', default: 0.35,
        hint: 'How many colours the signs of one building are in. At the left white, and one colour to a building; in the middle a building keeps to two or three and much of it is white; at the right every tenant has any colour there is' },
    streetDetail: { group: 'city', label: 'Street detail', kind: 'share', default: 0.5,
        hint: 'How much of the small things a street has: gutters, grates and the lids of what runs under it, patches in the asphalt, tactile paving, the lines of a lane, guard rails, road signs, mirrors, bus stops, what the poles carry — and on the walls along it meters, letterboxes, pipes and door handles. None at the left, for a city seen from afar; twice the usual at the right' },
    sites: { group: 'city', label: 'Building sites', kind: 'share', default: 0.25,
        hint: 'How many of the larger blocks are still being built: a frame behind its scaffolding, a hoarding and a tower crane. None at the left, one in five at the right' },
    wires: { group: 'city', label: 'Poles and wires', kind: 'flag', default: true,
        hint: 'Utility poles along lanes and streets with their wires from pole to pole, and the wires over the railways with their masts. Off, a lane has lamp posts of its own' },
    props: { group: 'city', label: 'Loose things', kind: 'share', default: 0.5,
        hint: 'How much stands about: bicycles along the kerbs and against the walls, plants in pots by the doors, crates behind the kitchens, bins, cones. Each is a point to put a real one on, and a plain stand-in until then. None at the left (and none on the streets where Street detail is at its least)' },
    parkedCars: { group: 'city', label: 'Parked cars', kind: 'share', default: 0.5,
        hint: 'How full the car parks are, and how many cars stand along the kerbs of streets and avenues. Points to put real cars on, and plain stand-ins until then. None at the left' },
    openGround: { group: 'city', label: 'Squares and greens', kind: 'share', default: 0.5,
        hint: 'What is made of the ground nothing was built on: paved squares with trees and benches, playgrounds, lawns with paths, planted beds — and trees in clumps wherever there is room, in the blocks and out round the city. None at the left: the ground is there, and bare' },
    streetTrees: { group: 'city', label: 'Street trees', kind: 'flag', default: true,
        hint: 'Trees down the pavements of every avenue and along most streets' },
    turnEnds: { group: 'city', label: 'Turning places', kind: 'flag', default: true,
        hint: 'Where a lane or a street ends and no other goes on, a place to turn at its end: a turning circle, a widening across it, or a few bays to park in. Not on streets from a map' },
    walkways: { group: 'city', label: 'Alleys', kind: 'flag', default: true,
        hint: 'In a city that grows: to every house that stands back from the street a narrow alley on foot, winding between its neighbours out to the nearest street and joining the others on the way — paved, in steps where it climbs' },
    village: { group: 'city', label: 'Village on the terrain', kind: 'flag', default: false, said: true,   // (said: kept even when it is the default — a document that says nothing of it is asked, see liesOn in terrain.js)
        hint: 'Where there is a terrain. On, the place is a village built on it: its streets are cut into the ground and its houses stand on it, the ground about the houses is trodden earth, dry grass and moss, and what they leave is fields, greenhouses, small shrines, car parks let by the month. Off, a city: it stands as on level ground, paved, with its squares and greens, and a terrain is only the land that rises round about it' },
    yards: { group: 'city', label: 'Yards', kind: 'flag', default: true,
        hint: 'The ground between the buildings: forecourts, garden walls and hedges, fences, back alleys, and on empty lots car parks, waste ground and small parks' },
    exportLights: { group: 'export', label: 'Lights', kind: 'flag', default: true,
        hint: 'Write the points light comes from: lit windows, shop fronts, signs, street lamps, signals, beacons' },
    exportGlow: { group: 'export', label: 'Glowing points', kind: 'flag', default: true,
        hint: 'Write the lamps that show at night as points that glow in a render: the red lights for aircraft, the lamps along galleries and by doors, the heads of street lamps, the lamps of sites and signals' },
    exportCurves: { group: 'export', label: 'Rails and pipes', kind: 'flag', default: true,
        hint: 'Write whatever is long and thin as curves: rails, posts, poles and their wires, pipes, mullions, aerials' },
    exportTrees: { group: 'export', label: 'Stand-in trees', kind: 'flag', default: false,
        hint: 'Write the plain trees the editor shows as meshes too. The points to put real trees on are written either way' },
    sunAltitude: { group: 'view', label: 'Solar altitude', kind: 'number', min: 0, max: 90, step: 1, default: 45, unit: '°',
        hint: 'How high the sun stands, in degrees above the horizon. The same number as Solar Altitude of a Karma Physical Sky in Houdini' },
    sunAzimuth: { group: 'view', label: 'Solar azimuth', kind: 'number', min: 0, max: 360, step: 5, default: 0, unit: '°',
        hint: 'Where round the horizon the sun stands: 0 north, 90 east, 180 south, 270 west. The same number as Solar Azimuth of a Karma Physical Sky in Houdini' },
    skyLight: { group: 'view', label: 'Sky light', kind: 'number', min: 0, max: 200, step: 5, default: 100, unit: '%',
        hint: 'How much the sky, and the ground the sun lights, fill the shadows: 100 is a clear day. Lower, and they are darker against what the sun lights. It is the view here only: the sky written for Karma is Karma\'s own' },
    exposure: { group: 'view', label: 'Exposure', kind: 'number', min: -2, max: 2, step: 0.25, default: 0, unit: ' EV',
        hint: 'How light the view is, in stops: one more is twice the light. The view here only' },
    haze: { group: 'view', label: 'Haze', kind: 'number', min: 0, max: 100, step: 5, default: 30, unit: '%',
        hint: 'How much what is far off fades into the air, seen from the street. The view here only' },
    exportSky: { group: 'export', label: 'Sun and sky', kind: 'flag', default: false,
        hint: 'Write the sun and the sky into the file as the lights a Karma Physical Sky makes (/City/Sky), at the altitude and azimuth set under View. Leave it out when the scene in Houdini has a sky of its own' },
    exportCameras: { group: 'export', label: 'Cameras', kind: 'flag', default: true,
        hint: 'Write the cameras left in the city into the file, in /City/Cameras. They can be written by themselves as well: View → Cameras → Export USD' },
    exportNotes: { group: 'export', label: 'Notes', kind: 'flag', default: true,
        hint: 'Write the notes left about the city into the file, in /City/Notes: a prim where each one is, with what it says' },
    exportTraffic: { group: 'export', label: 'Traffic', kind: 'flag', default: false,
        hint: 'Write cars driving the streets into the file, as they drive (/City/Traffic/cars): points that move from frame to frame, to put real cars on — the same cars the same way every time' },
    trafficCars: { group: 'export', label: 'Traffic: cars', kind: 'number', min: 5, max: 200, step: 5, default: 40,
        hint: 'How many cars drive, spread over the whole city' },
    trafficSeconds: { group: 'export', label: 'Traffic: seconds', kind: 'number', min: 1, max: 60, step: 1, default: 10, unit: ' s',
        hint: 'How long they drive, at 24 frames a second from frame 1' },
    trafficLeft: { group: 'export', label: 'Traffic keeps left', kind: 'flag', default: false,
        hint: 'They keep to the left of the road, as in Japan or Britain, and not to the right' },
    exportHedgeLeaves: { group: 'export', label: 'Hedge leaves', kind: 'flag', default: true,
        hint: 'Write the hedges and the shrubs as the editor draws them: leaf cards of the picture the potted plants have (its alpha cut out), and not their boxes' },
    exportProps: { group: 'export', label: 'Prop instancers', kind: 'flag', default: true,
        hint: 'Write the loose things as a PointInstancer per kind, the plain models the editor shows as their prototypes (swap them for real ones). The points to put real ones on are written either way' },
};

// A value as the setting takes it, or undefined when it is not one.
function valid(spec, value) {
    if (spec.kind === 'flag') return typeof value === 'boolean' ? value : undefined;
    if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
    return spec.kind === 'share' ? Math.min(1, Math.max(0, value)) : Math.min(spec.max, Math.max(spec.min, value));
}
const kept = (net, name) => name === 'density' ? net.meta.density : net.meta.settings?.[name];

// Every setting of this document: what it says, and the default where it says nothing (or nothing that makes sense).
export function settingsOf(net) {
    return Object.fromEntries(Object.entries(SETTINGS).map(([name, spec]) => [name, valid(spec, kept(net, name)) ?? spec.default]));
}

// Sets one. The value is brought into range; a value that is the default is not kept at all (but for a setting that
// is `said`: what was chosen is kept either way, apart from nothing chosen yet). Returns what it now is.
export function setSetting(net, name, value) {
    const spec = SETTINGS[name];
    if (!spec) throw new Error(`Unknown setting: ${name}`);
    const next = valid(spec, value);
    if (next === undefined) throw new Error(`${name} takes ${spec.kind === 'flag' ? 'true or false' : 'a number'}`);
    if (name === 'density') { if (next === spec.default) delete net.meta.density; else net.meta.density = next; return next; }
    const rest = { ...net.meta.settings };
    if (next === spec.default && !spec.said) delete rest[name]; else rest[name] = next;
    if (Object.keys(rest).length) net.meta.settings = rest; else delete net.meta.settings;
    return next;
}
