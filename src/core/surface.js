// How each of the city's materials takes the light: how rough it is, and whether it is a metal. One table for the
// two that draw with it — the USD (core/usd.js writes these on every preview surface) and the editor's own PBR view
// (main.js), so that what is seen here is about what the export says.
//
// rough, metal: as a preview surface has them, 0–1. Anything not named here is a plain rough thing.
// grain, blotch, streak: for the editor's view only, nothing of it is written out — how much a surface is speckled
// close to (the stones of asphalt, the pores of concrete, the render of a wall), how much it varies from metre to
// metre (patches, weathering), and how much it is streaked downwards, as the rain leaves a wall — each as a share
// of its colour. See the noise in shading.js.

const PLAIN = { rough: 0.8, metal: 0, grain: 0, blotch: 0, streak: 0 };
const SURFACES = {
    prop_leaf: { rough: 0.9, metal: 0 },
    prop_display: { rough: 0.42, metal: 0 },
    mirror: { rough: 0.03, metal: 1 },
    glass: { rough: 0.1 },
    shop: { rough: 0.1 },
    water: { rough: 0.1 },
    metal: { rough: 0.4, metal: 1 },
    steel: { rough: 0.4, metal: 1 },
    shutter: { rough: 0.4 },
    wall: { grain: 0.05, blotch: 0.06, streak: 0.07 },
    asphalt: { grain: 0.2, blotch: 0.1 },
    concrete: { grain: 0.07, blotch: 0.13 },
    pavement: { grain: 0.07, blotch: 0.06 },
    // The walls and the roofs by their finish (see FINISHES in mesh.js); what is not said is as a wall, or a roof, is.
    wall_plaster: { rough: 0.85 }, wall_brick: { rough: 0.9 }, wall_tile: { rough: 0.35 }, wall_panel: { rough: 0.45 }, wall_panel_dark: { rough: 0.3, metal: 0.6 },
    wall_stone: { rough: 0.6 }, wall_boards: { rough: 0.75 }, wall_siding: { rough: 0.6 }, wall_corrugated: { rough: 0.45, metal: 1 }, wall_galvalume: { rough: 0.35, metal: 1 },
    roof_kawara: { rough: 0.45 }, roof_sheet: { rough: 0.6 }, roof_membrane: { rough: 0.9 },   // (a roof of sheet is painted: not bare metal)
    roof_akagawara: { rough: 0.84 }, roof_flattile: { rough: 0.25 }, roof_shingle: { rough: 0.86 }, roof_tin: { rough: 0.68 }, roof_slab: { rough: 0.87 },   // (old iron under paint and rust: not bare metal either)
};
// The pictures of each finish of the walls and the roofs (see FINISHES in mesh.js; tools/finish-v2.py makes them of
// generated pictures — the first set, which tools/finish-textures.mjs worked out, is kept in textures/finishes_v1):
// how many metres along and up one picture of it is, before it repeats. The USD finds them in FINISH_PICTURES, beside
// itself (src/assets/textures/finishes in the editor: copy it there); the editor lays the same pictures, made small
// (textures/finishes_web, tools/finish-web.py), on its own walls and roofs (shading.js, setFinishes).
export const FINISH_TILES = {
    plaster: [2, 2], brick: [1.92, 1.92], tile: [1.888, 1.872], panel: [2.4, 3], panel_dark: [3, 3], stone: [1.8, 1.8], boards: [1, 1.6], siding: [2, 1.68],
    corrugated: [0.608, 1], galvalume: [0.9, 1], cast: [3.6, 1.8], kawara: [1.2, 1.32], sheet: [0.9, 1], membrane: [4, 4],
    akagawara: [2.4, 2.4], flattile: [1.2, 1.12], shingle: [1.82, 1.092], tin: [3.648, 3.64], slab: [4, 4],
};
// The finishes that have colours of their own — one: red tiles in white plaster, which no one colour of a roof can
// be — have a fourth picture, <finish>_albedo.png (sRGB), its mean colour the one here (tools/roof-finishes.py
// brings every picture of a finish to it, so that a better picture changes nothing else). A roof of one is given
// this colour, or one near it — lighter, darker, faded —, and is drawn as its picture × (its colour / this one):
// the picture as it is where the roof's colour is this one. The others' pictures are grey — <finish>_detail.png —
// and take the whole of their colour from the roof: iron whatever it was painted, concrete as pale as it is.
export const FINISH_COLOURS = { akagawara: 0x925a46 };
export const FINISH_PICTURES = './textures/finishes/';
// The USD binds the glass by what it is: its names for the two (see materialOf in core/usd.js).
const ALIAS = { windows: 'glass', storefront: 'shop' };

export const surfaceOf = (name) => ({ ...PLAIN, ...SURFACES[name.split('_')[0]], ...SURFACES[ALIAS[name] ?? name] });
