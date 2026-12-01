// What kind of tree each tree of the city is: its species, by where it grows and its own number.
//
// A tree is a point (see land.js): where it stands, how tall, how wide its crown, its number, its turn — and where
// it grows (`where`, said by whoever planted it):
//   street   along a street (streetside.js)          park     in a park, or a small one on a lot (land.js, yards.js)
//   place    on a square or the open ground of a block (ground.js, its planted places)
//   wild     the open ground left to grow (ground.js) garden   in the yard of a house (yards.js)
//   shrine   the great tree of a sacred grove (plots.js)
// The place is a subtropical volcanic island of the south of Japan, as Okinawa and the Satsunan islands are: on its
// slopes the evergreen broadleaf forest (sudajii, tabunoki, akagi, camphor) and Ryukyu pines; by its houses fukugi
// in the rows that break the wind, hibiscus and a banyan; along its streets and in its parks the coral tree (deigo),
// the tropical almond (momitamana) and banyans; at its sacred groves (utaki) a banyan, an akagi or a camphor; on its
// coasts Casuarina and the sea hibiscus (WHERE). A tree of none of them is a park's. And in its parks and on its
// squares cherries (sakura: the cherry of every park in Japan, Somei Yoshino, pale and in flower on bare wood) —
// planted as cherries are, together: a grove of them, or a row (GROVE).
// (Not here yet, for they are not branching trees and want generators of their own: palms — Livistona, Phoenix,
// coconut — cycads (sotetsu), pandanus, tree ferns (hego), banana and papaya; nor the banyan's aerial roots.)
//
// `real`: what a grown one is like where it grows, to tune `tree` towards and measure it by (tools/houdini/
// tree_variants.py): its height (m), its crown's width over its height, where its crown begins (a share of its height),
// the length of a leaf (m), and its habit in words. (From the common descriptions of each: floras, arboreta, the trees
// as they stand on Okinawa and the Amami islands.)
// SPECIES: for each, what the editor and the USD know of it — its name, its names in Japanese and Latin, how tall
// it grows, its leaf and bark colours from afar (and its flowers, where they are its look) — and `tree`: the
// parameters of the tree generator (BASE_TREE, a Houdini Python SOP: /work/sharing/pula/Treegen_python/
// base_tree_sop.py) that make one, over its own defaults. (BASE_TREE v2, 20.11.: its height is the whole tree's,
// crown and all — fit_height; its leaf_density is how many leaves at each node, up to 4; its trunk tapers little below
// the crown and fast in it.) Its leaf cards stand for sprays of leaves (tools/houdini/tree_variants.py measures each
// tree it makes).
// BASE_TREE v3 (20.11.): twigs on the outer two levels (twig_levels), and long thin branchlets that hang
// (twig_radius, twig_gravity, b_gravity) where a species' do — the Casuarina, the banyan, the sea hibiscus; stiff
// where they are not. Each species tuned for volume — branches enough to fill its crown — and then its leaves thinned so
// that light gets through: they cover some 55–62% of its crown seen from above and 50–65% from the side (a
// windbreak's fukugi more: 72% from above), measured as leaf discs of 0.35 × a leaf's length, in cells of 15 cm,
// within the crown's outline; at no more than about 250 000 faces a tree.
// tools/tree-species.mjs writes the whole of it as JSON (src/assets/trees/species.json), for the generator to make so
// many of each from (tools/houdini/tree_variants.py). The USD says each tree's species (primvars:species).
//
// Like everything in src/core this knows nothing of the page.

export const SPECIES = {
    fukugi: { name: 'Fukugi', ja: '福木', latin: 'Garcinia subelliptica', height: [7, 13], leaf: [0.1, 0.24, 0.07], bark: [0.4, 0.36, 0.3],
        real: { height: [8, 15], crown: [0.35, 0.55], base: [0.05, 0.2], leaf: [0.08, 0.14], habit: 'a narrow upright oval, dense to the ground; planted in rows round houses to break the wind' },
        tree: { twig_gravity: 0, height: 10, trunk_radius: 0.18, bottom_height: 0.12, crown_center: 0.45, lower_convexity: 0.5, upper_convexity: 0.5,
            bough_count: 40, bough_length: 0.18, bough_min: 0.5, bough_angle: 50, bough_angle_top: 30, bough_curving: 5, levels: 2, b_density: [7.2, 10.8, 10.8], b_angle: [45, 45, 40],
            twig_density: 14, twig_length: 0.27, leaf_size: 0.185, leaf_density: 1, leaf_spacing: 0.03, leaf_color: [0.1, 0.24, 0.07], bark_color: [0.4, 0.36, 0.3] } },
    gajumaru: { name: 'Banyan', ja: 'ガジュマル', latin: 'Ficus microcarpa', height: [8, 14], leaf: [0.12, 0.28, 0.08], bark: [0.42, 0.4, 0.36],
        real: { height: [8, 20], crown: [1.1, 1.8], base: [0.15, 0.3], leaf: [0.04, 0.08], habit: 'a broad spreading dome on a short massive trunk; aerial roots hang from its limbs' },
        tree: { b_gravity: [0, 25, 0], twig_gravity: 70, twig_radius: 0.005, leaf_start: 0.1, height: 11, trunk_radius: 0.5, flare: 1, flare_height: 1.2, trunk_lean: 6, bottom_height: 0.22, crown_center: 0.5, lower_convexity: 0.6, upper_convexity: 0.8,
            bough_count: 14, bough_length: 0.75, bough_angle: 70, bough_angle_top: 40, bough_curving: -5, bough_wind_angle: 12, levels: 2, b_density: [3.25, 5.2, 7.8],
            twig_density: 3.1, twig_length: 0.44, leaf_size: 0.272, leaf_density: 0.99, leaf_spacing: 0.03, leaf_color: [0.12, 0.28, 0.08], bark_color: [0.42, 0.4, 0.36] } },
    deigo: { name: 'Indian coral tree', ja: 'デイゴ', latin: 'Erythrina variegata', height: [7, 12], leaf: [0.22, 0.38, 0.12], bark: [0.5, 0.46, 0.4], blossom: [0.86, 0.12, 0.1],
        real: { height: [8, 15], crown: [0.9, 1.3], base: [0.25, 0.4], leaf: [0.1, 0.15], habit: 'spreading, open, on thick crooked limbs; bare in spring, under red flowers' },
        tree: { twig_gravity: 15, height: 9, trunk_radius: 0.3, trunk_wind_angle: 8, bottom_height: 0.3, crown_center: 0.6, lower_convexity: 0.5, upper_convexity: 0.6,
            bough_count: 10, bough_length: 0.75, bough_angle: 62, bough_angle_top: 45, bough_curving: 5, bough_wind_angle: 12, levels: 2, b_density: [3.6, 5.04, 7.2],
            twig_density: 9, twig_length: 0.396, leaf_size: 0.238, leaf_density: 0.75, leaf_spacing: 0.03, leaf_color: [0.22, 0.38, 0.12], bark_color: [0.5, 0.46, 0.4] } },
    bussouge: { name: 'Hibiscus', ja: '仏桑花', latin: 'Hibiscus rosa-sinensis', height: [2, 4], leaf: [0.14, 0.3, 0.08], bark: [0.4, 0.34, 0.28], blossom: [0.88, 0.1, 0.16],
        real: { height: [2, 5], crown: [0.7, 1.1], base: [0.05, 0.2], leaf: [0.06, 0.12], habit: 'a dense shrub or small tree, often clipped into hedges' },
        tree: { height: 3, trunk_radius: 0.05, bottom_height: 0.03, crown_center: 0.5, lower_convexity: 0.6, upper_convexity: 0.6,
            bough_count: 12, bough_length: 0.55, bough_angle: 55, bough_angle_top: 30, bough_curving: 0, levels: 2, b_density: [7.2, 10.8, 10.8],
            twig_density: 14, twig_length: 0.216, leaf_size: 0.135, leaf_density: 1.2, leaf_spacing: 0.025, leaf_color: [0.14, 0.3, 0.08], bark_color: [0.4, 0.34, 0.28] } },
    ohamabo: { name: 'Sea hibiscus', ja: 'オオハマボウ', latin: 'Hibiscus tiliaceus', height: [4, 8], leaf: [0.2, 0.36, 0.12], bark: [0.38, 0.33, 0.28], blossom: [0.95, 0.85, 0.3],
        real: { height: [4, 10], crown: [1.1, 1.6], base: [0.1, 0.3], leaf: [0.1, 0.15], habit: 'low and sprawling, its limbs reaching out and down over the shore' },
        tree: { b_gravity: [0, 30, 0], twig_gravity: 55, twig_radius: 0.006, leaf_start: 0.1, height: 6, trunk_radius: 0.2, trunk_lean: 15, trunk_wind_angle: 12, bottom_height: 0.2, crown_center: 0.45, lower_convexity: 0.5, upper_convexity: 0.6,
            bough_count: 10, bough_length: 0.7, bough_angle: 70, bough_angle_top: 45, bough_curving: -10, bough_wind_angle: 14, levels: 2, b_density: [4.5, 6.3, 9],
            twig_density: 10, twig_length: 0.36, leaf_size: 0.23, leaf_density: 1.2, leaf_spacing: 0.03, leaf_color: [0.2, 0.36, 0.12], bark_color: [0.38, 0.33, 0.28] } },
    momitamana: { name: 'Tropical almond', ja: 'モモタマナ', latin: 'Terminalia catappa', height: [10, 18], leaf: [0.2, 0.38, 0.1], bark: [0.4, 0.37, 0.33],
        real: { height: [10, 25], crown: [0.8, 1.2], base: [0.15, 0.35], leaf: [0.15, 0.25], habit: 'tiers of level branches (a pagoda), its big leaves bunched at their tips' },
        tree: { twig_gravity: 10, height: 14, trunk_radius: 0.35, bottom_height: 0.2, crown_center: 0.35, lower_convexity: 0.3, upper_convexity: -0.2,
            bough_count: 24, bough_group: 4, bough_length: 0.45, bough_angle: 88, bough_angle_top: 70, bough_curving: 0, adjust_top: 0.2, levels: 2, b_density: [4.5, 6.3, 9], b_angle: [60, 50, 45],
            twig_density: 8, twig_length: 0.45, leaf_start: 0.5, leaf_size: 0.338, leaf_density: 0.6, leaf_spacing: 0.03, leaf_color: [0.2, 0.38, 0.1], bark_color: [0.4, 0.37, 0.33] } },
    mokumao: { name: 'Casuarina', ja: 'モクマオウ', latin: 'Casuarina equisetifolia', height: [12, 20], leaf: [0.2, 0.3, 0.17], bark: [0.36, 0.3, 0.26],
        real: { height: [12, 30], crown: [0.35, 0.65], base: [0.2, 0.4], leaf: [0.15, 0.25], habit: 'an open, ragged cone of drooping, needle-like branchlets' },
        tree: { b_gravity: [5, 30, 0], twig_gravity: 130, twig_radius: 0.003, leaf_start: 0.05, height: 16, trunk_radius: 0.25, bottom_height: 0.3, crown_center: 0.3, lower_convexity: 0.3, upper_convexity: -0.2,
            bough_count: 40, bough_length: 0.25, bough_angle: 60, bough_angle_top: 40, bough_curving: -10, levels: 2, b_density: [4, 6, 6],
            twig_density: 7, twig_length: 1.2, twig_curving: -30, leaf_size: 0.18, leaf_density: 1.3, leaf_spacing: 0.03, leaf_droop: 30, leaf_color: [0.2, 0.3, 0.17], bark_color: [0.36, 0.3, 0.26] } },
    ryukyumatsu: { name: 'Ryukyu pine', ja: '琉球松', latin: 'Pinus luchuensis', height: [10, 18], leaf: [0.18, 0.3, 0.12], bark: [0.36, 0.28, 0.24],
        real: { height: [10, 25], crown: [0.55, 0.9], base: [0.35, 0.6], leaf: [0.12, 0.2], habit: 'its crown in the upper half, spreading and flat-topped with age, on a leaning trunk' },
        tree: { twig_levels: 1, height: 14, trunk_radius: 0.25, trunk_lean: 8, trunk_wind_angle: 10, trunk_wind_step: 4, bottom_height: 0.45, crown_center: 0.7, lower_convexity: 0.6, upper_convexity: 0.8,
            bough_count: 15, bough_group: 3, bough_length: 0.4, bough_angle: 75, bough_angle_top: 55, bough_curving: -6, bough_wind_angle: 12, levels: 2,
            b_density: [2.8, 4.2, 5.6], b_angle: [55, 45, 40], b_curving: [10, 15, 0], twig_density: 16, twig_length: 0.27,
            leaf_size: 0.285, leaf_density: 1.5, leaf_spacing: 0.025, leaf_angle: 30, leaf_droop: 0, leaf_color: [0.18, 0.3, 0.12], bark_color: [0.36, 0.28, 0.24] } },
    tabunoki: { name: 'Machilus', ja: 'タブノキ', latin: 'Machilus thunbergii', height: [10, 18], leaf: [0.14, 0.3, 0.09], bark: [0.38, 0.34, 0.3],
        real: { height: [10, 20], crown: [0.9, 1.2], base: [0.15, 0.3], leaf: [0.08, 0.15], habit: 'a broad, dense, glossy dome' },
        tree: { twig_gravity: 20, height: 14, trunk_radius: 0.4, bottom_height: 0.12, crown_center: 0.5, lower_convexity: 0.6, upper_convexity: 0.7,
            bough_count: 14, bough_length: 0.7, bough_angle: 62, bough_angle_top: 30, bough_curving: 5, levels: 2, b_density: [2.6, 4.16, 6.24],
            twig_density: 3.24, twig_length: 0.44, leaf_size: 0.356, leaf_density: 0.69, leaf_spacing: 0.03, leaf_color: [0.14, 0.3, 0.09], bark_color: [0.38, 0.34, 0.3] } },
    sudajii: { name: 'Castanopsis', ja: 'スダジイ', latin: 'Castanopsis sieboldii', height: [12, 20], leaf: [0.16, 0.3, 0.1], bark: [0.3, 0.27, 0.24],
        real: { height: [12, 25], crown: [0.9, 1.2], base: [0.1, 0.3], leaf: [0.05, 0.1], habit: 'a broad, very full, rounded crown — in bloom the slopes look like broccoli' },
        tree: { twig_gravity: 15, height: 16, trunk_radius: 0.45, bottom_height: 0.15, crown_center: 0.55, lower_convexity: 0.7, upper_convexity: 0.9,
            bough_count: 16, bough_length: 0.75, bough_angle: 60, bough_angle_top: 30, bough_curving: 5, levels: 2, b_density: [2.11, 3.38, 5.07],
            twig_density: 2.48, twig_length: 0.44, leaf_size: 0.314, leaf_density: 0.85, leaf_spacing: 0.03, leaf_color: [0.16, 0.3, 0.1], bark_color: [0.3, 0.27, 0.24] } },
    akagi: { name: 'Bishop wood', ja: 'アカギ', latin: 'Bischofia javanica', height: [14, 22], leaf: [0.16, 0.34, 0.1], bark: [0.42, 0.3, 0.24],
        real: { height: [12, 25], crown: [0.9, 1.2], base: [0.2, 0.35], leaf: [0.08, 0.15], habit: 'broad and spreading on a massive, buttressed trunk' },
        tree: { twig_gravity: 25, height: 18, trunk_radius: 0.6, flare: 0.6, flare_height: 1, bottom_height: 0.25, crown_center: 0.6, lower_convexity: 0.6, upper_convexity: 0.8,
            bough_count: 12, bough_length: 0.8, bough_angle: 62, bough_angle_top: 35, bough_curving: 5, bough_wind_angle: 10, levels: 2, b_density: [2.21, 3.09, 5.3],
            twig_density: 2.48, twig_length: 0.484, leaf_size: 0.387, leaf_density: 0.69, leaf_spacing: 0.03, leaf_color: [0.16, 0.34, 0.1], bark_color: [0.42, 0.3, 0.24] } },
    kusunoki: { name: 'Camphor tree', ja: '楠', latin: 'Cinnamomum camphora', height: [13, 20], leaf: [0.2, 0.36, 0.1], bark: [0.34, 0.28, 0.22],
        real: { height: [15, 30], crown: [1.0, 1.4], base: [0.15, 0.3], leaf: [0.06, 0.1], habit: 'a very broad spreading dome on wide low limbs; the oldest are enormous' },
        tree: { twig_gravity: 20, height: 17, trunk_radius: 0.85, flare: 0.8, flare_height: 1.2, bottom_height: 0.15, crown_center: 0.55, lower_convexity: 0.6, upper_convexity: 0.8,
            bough_count: 12, bough_length: 0.8, bough_angle: 68, bough_angle_top: 35, bough_curving: 5, bough_wind_angle: 10, levels: 2, b_density: [2.11, 2.96, 5.07],
            twig_density: 2.88, twig_length: 0.55, leaf_size: 0.342, leaf_density: 0.95, leaf_spacing: 0.03, leaf_color: [0.2, 0.36, 0.1], bark_color: [0.34, 0.28, 0.22] } },
    // (its `tree` a first guess, not yet made and measured as the others are; the editor has a tree of its own for it,
    // in flower: core/sakura.js)
    sakura: { name: 'Cherry', ja: '染井吉野', latin: 'Prunus × yedoensis', height: [6, 12], leaf: [0.2, 0.36, 0.12], bark: [0.25, 0.19, 0.17], blossom: [0.96, 0.85, 0.88],
        real: { height: [8, 15], crown: [1.0, 1.4], base: [0.15, 0.3], leaf: [0.08, 0.12], habit: 'a broad low dome on long limbs that fork low and reach out level; bare in spring under pale blossom' },
        tree: { twig_gravity: 10, height: 9, trunk_radius: 0.3, trunk_lean: 5, bottom_height: 0.22, crown_center: 0.55, lower_convexity: 0.5, upper_convexity: 0.7,
            bough_count: 9, bough_length: 0.8, bough_angle: 55, bough_angle_top: 35, bough_curving: 8, bough_wind_angle: 10, levels: 2, b_density: [4, 5.6, 8],
            twig_density: 10, twig_length: 0.35, leaf_size: 0.2, leaf_density: 0.9, leaf_spacing: 0.03, leaf_color: [0.2, 0.36, 0.12], bark_color: [0.25, 0.19, 0.17] } },
};

// The sets of them: the island's (what WHERE plants). (The trees of the north — birch, oak, maple — are not here: their
// look is kept in the tree generator's own preset library.)
export const SETS = { okinawa: ['fukugi', 'gajumaru', 'deigo', 'bussouge', 'ohamabo', 'momitamana', 'mokumao', 'ryukyumatsu', 'tabunoki', 'sudajii', 'akagi', 'kusunoki', 'sakura'] };

// What grows where, and how often: [species, weight].
export const WHERE = {
    street: [['deigo', 3], ['momitamana', 3], ['fukugi', 2], ['gajumaru', 1.5]],
    park: [['sakura', 7], ['gajumaru', 3], ['deigo', 2.5], ['momitamana', 2], ['akagi', 1.5], ['ohamabo', 1]],
    place: [['sakura', 3], ['gajumaru', 3], ['deigo', 2], ['momitamana', 2], ['akagi', 1.5]],
    wild: [['sudajii', 5], ['tabunoki', 3], ['ryukyumatsu', 2], ['akagi', 1], ['mokumao', 1], ['kusunoki', 0.5]],
    garden: [['fukugi', 4], ['bussouge', 3], ['gajumaru', 1.5], ['ryukyumatsu', 1], ['deigo', 1]],
    shrine: [['gajumaru', 4], ['akagi', 3], ['kusunoki', 2], ['fukugi', 1]],
};

// A number in 0…1 from a tree's own number: the same every time.
const draw = (seed) => { let h = Math.imul((seed | 0) ^ 0x5bd1e995, 0x9E3779B1); h = Math.imul(h ^ (h >>> 15), 0x85EBCA6B); h ^= h >>> 13; return (h >>> 0) / 4294967296; };

// What is planted together: where there are cherries they are a grove or a row of them. So a tree is one by the piece
// of ground it stands on — so many metres square, of its own park or square (group) — and not by its own number: every
// tree of the piece, or none; as many pieces as the species is weighted. (A tree that does not say where it stands: by
// its number, as with the others.)
export const GROVE = { sakura: 26 };
const piece = (tree, size) => tree.pos ? Math.imul(Math.floor(tree.pos[0] / size), 73856093) ^ Math.imul(Math.floor(tree.pos[2] / size), 19349663) ^ Math.imul(tree.group | 0, 83492791) : (tree.seed | 0) ^ 0x2545f491;

// The species of a tree: by where it grows — what is planted together by the piece of ground first, then its number
// choosing among the rest of what grows there.
export function speciesOf(tree) {
    let list = WHERE[tree.where] ?? WHERE.park, total = list.reduce((s, [, w]) => s + w, 0);
    for (const [name, w] of list.filter(([n]) => GROVE[n])) {
        if (draw(piece(tree, GROVE[name])) < w / total) return name;
        list = list.filter(([n]) => n !== name); total -= w;
    }
    let pick = draw(tree.seed) * total;
    for (const [name, w] of list) { if ((pick -= w) < 0) return name; }
    return list[list.length - 1][0];
}

// The whole of it, for the tree generator: { species: { name: { ...SPECIES[name] } }, where: WHERE }.
export const speciesTable = () => ({ version: 3, species: SPECIES, where: WHERE, sets: SETS, grove: GROVE });
