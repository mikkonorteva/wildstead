// How someone looks: which of the parts of the people (src/assets/people.glb, see people.json) they wear, and in which
// colours — the same for everyone who sees them, said in a few numbers (lookKey) with where they are. Nothing here
// knows of a page or of three.js; src/people.js makes a person of it.
//
//   PEOPLE                     the parts, the slots a vertex is painted by, the palettes — as people.json says
//   FIELDS, MOST               what a look is made of, and how many of each there are to choose from
//   randomLook(rnd)            → a look, from a source of numbers 0…1 (rngOf a seed: a bot's, a stranger's)
//   fixLook(look)              → the same, within the rules (no cap in a bun; a cap or headphones, not both; under a
//                                helmet no glasses, cap or headphones)
//   lookKey(look) / keyLook(key)
//                              → a look as a word to send round, and back — keyLook gives null for what is no look
//   partsOf(look)              → the names of the parts to show
//   paletteOf(look)            → the colour of each slot: { skin, hair, top, top2, … } (sRGB hex)

export const PEOPLE = {
    slots: ['skin', 'hair', 'top', 'top2', 'bottom', 'bottom2', 'shoe', 'sole', 'acc', 'acc2', 'eye', 'shine', 'blush', 'mouth', 'string', 'chrome', 'outfitTrim', 'leather', 'canvas', 'wornMetal'],
    fixed: { eye: '#24231f', shine: '#d5d4c9', blush: '#dc9891', mouth: '#382823', string: '#f7f0e0', chrome: '#dcdee5', outfitTrim: '#c2a04f', leather: '#69503a', canvas: '#b0a58d', wornMetal: '#5b6259' },   // chrome: the band round a helmet
    hair: ['hair_swept', 'hair_short', 'hair_ponytail', 'hair_bob', 'hair_long', 'hair_curly', 'hair_bun'],
    top: ['top_hoodie', 'top_tee', 'top_jacket', 'top_sweater', 'top_shirt', 'top_village', 'top_wasteland', 'top_field', 'top_flannel'],
    bottom: ['bottom_jeans', 'bottom_skirt', 'bottom_shorts', 'bottom_cargo', 'bottom_utility', 'bottom_worn'],
    shoes: ['shoes_sneakers', 'shoes_boots', 'shoes_workboots'],
    acc: ['acc_glasses', 'acc_cap', 'acc_backpack', 'acc_headphones', 'acc_helmet'],
    palettes: {
        skin: ['#faccad', '#f5b88f', '#cc8f66', '#9e6b4c', '#6b452e'],
        hair: ['#1a120f', '#4c2914', '#944c1f', '#dba85c', '#9e9ea8', '#668cf2', '#f280b2'],
        cloth: ['#fa8561', '#4ca8a8', '#b899eb', '#66754c', '#f5c24c', '#2e3d6b', '#db4242', '#f2ede0', '#2b2b30', '#8cd9b8', '#66ade0', '#fa9e3d'],
        denim: ['#334c85', '#3d3d45', '#5c709e', '#856b4c'],
        sole: ['#59c7b2', '#fa8c9e', '#fad159', '#f2f2ed', '#4c8cf2', '#282c29'],
        shoe: ['#f7f5ed', '#2b2b30', '#db4242', '#855c38'],
    },
};
const BOTTOMS = [...PEOPLE.palettes.cloth, ...PEOPLE.palettes.denim];   // a bottom in any cloth, or denim
export const FIELDS = ['hair', 'hairColor', 'top', 'topColor', 'bottom', 'bottomColor', 'shoes', 'shoeColor', 'sole', 'acc', 'accColor', 'skin', 'lashes', 'blush'];
export const MOST = { hair: 7, hairColor: 7, top: 9, topColor: 13, bottom: 6, bottomColor: BOTTOMS.length, shoes: 3, shoeColor: 4, sole: 6, acc: 32, accColor: 12, skin: 5, lashes: 2, blush: 2 };
const TOPS = [...PEOPLE.palettes.cloth, '#868b90'];   // a top in any cloth, or in the company's grey: that one is given, not chosen (WORK)
const ACC = { glasses: 1, cap: 2, backpack: 4, headphones: 8, helmet: 16 };   // acc: a bit for each
const NO_CAP = new Set([2, 5, 6]);   // ponytail, curly, bun: a cap would sit in the hair

export function fixLook(look) {
    let acc = look.acc & 31;
    if (acc & ACC.helmet) acc &= ~(ACC.glasses | ACC.cap | ACC.headphones);   // shell covers these accessories
    if (acc & ACC.cap && (NO_CAP.has(look.hair) || acc & ACC.headphones)) acc &= ~ACC.cap;
    return { ...look, acc, blush: look.blush === 1 ? 1 : 0 };
}
export function randomLook(rnd) {
    const n = (k) => Math.min(k - 1, Math.floor(rnd() * k)), bottom = n(4), denimish = bottom === 0 || bottom === 3;
    const look = { hair: n(7), hairColor: rnd() < 0.12 ? 5 + n(2) : n(5), top: n(5), topColor: n(12), bottom, bottomColor: denimish && rnd() < 0.75 ? 12 + n(4) : n(12),
        shoes: rnd() < 0.75 ? 0 : 1, shoeColor: n(4), sole: n(5), acc: 0, accColor: n(12), skin: n(5), lashes: rnd() < 0.5 ? 1 : 0 };
    for (const bit of [ACC.glasses, ACC.cap, ACC.backpack, ACC.headphones]) if (rnd() < 0.18) look.acc |= bit;
    if (rnd() < 0.05) look.acc |= ACC.helmet;   // drawn last: every look drawn before the helmet came is the same as it was, but for it
    return fixLook(look);
}
export const lookKey = (look) => FIELDS.map(f => f === 'blush' ? (look.blush === 1 ? 1 : 0) : look[f]).join('.');
export function keyLook(key) {
    if (typeof key !== 'string' || key.length > 60) return null;
    const parts = key.split('.');
    // Saved 13-field looks predate optional blush; keep their clothes/colours intact.
    if (parts.length === FIELDS.length - 1) parts.push('0');
    if (parts.length !== FIELDS.length) return null;
    const look = {};
    for (let i = 0; i < FIELDS.length; i++) {
        if (!/^\d+$/.test(parts[i])) return null;
        const v = Number(parts[i]);
        if (!Number.isInteger(v) || v < 0 || v >= MOST[FIELDS[i]]) return null;
        look[FIELDS[i]] = v;
    }
    return fixLook(look);
}
export function partsOf(look) {
    const hair = PEOPLE.hair[look.hair], bottom = PEOPLE.bottom[look.bottom], shoes = PEOPLE.shoes[look.shoes];
    const helmet = !!(look.acc & ACC.helmet);
    const parts = ['base', PEOPLE.top[look.top], bottom, shoes];
    if (!helmet) parts.splice(1, 0, hair);
    if (!helmet && hair !== 'hair_bob' && hair !== 'hair_long') parts.push('ears');
    if (!helmet && look.lashes) parts.push('lashes');
    if (!helmet && look.blush === 1) parts.push('blush');
    if ((bottom === 'bottom_skirt' || bottom === 'bottom_shorts') && shoes === 'shoes_sneakers') parts.push('socks');
    PEOPLE.acc.forEach((name, i) => { if (look.acc & (1 << i)) parts.push(name); });
    return parts;
}
// A darker shade of a colour (sRGB hex), as the *2 slots are when not chosen.
function shade(hex, k) {
    const v = parseInt(hex.slice(1), 16), c = (s) => Math.max(0, Math.min(255, Math.round(((v >> s) & 255) * k))).toString(16).padStart(2, '0');
    return `#${c(16)}${c(8)}${c(0)}`;
}
export function paletteOf(look) {
    const { palettes: P } = PEOPLE, top = TOPS[look.topColor], bottom = BOTTOMS[look.bottomColor], acc = P.cloth[look.accColor];
    return { skin: P.skin[look.skin], hair: P.hair[look.hairColor], top, top2: shade(top, look.top === 8 ? 0.58 : 0.86), bottom, bottom2: shade(bottom, 0.8), shoe: P.shoe[look.shoeColor], sole: P.sole[look.sole], acc, acc2: shade(acc, 0.75), ...PEOPLE.fixed };
}

// Theme presets change clothes only. Existing appearance keys/indices stay stable.
export const OUTFITS = [
    { id: 'village', name: 'Village dweller', values: { top: 5, topColor: 3, bottom: 5, bottomColor: 15, shoes: 1, shoeColor: 3, sole: 5 } },
    { id: 'wasteland', name: 'Wasteland', values: { top: 6, topColor: 8, bottom: 4, bottomColor: 15, shoes: 2, shoeColor: 3, sole: 5 } },
    { id: 'field', name: 'Field jacket', backpack: true, values: { top: 7, topColor: 3, bottom: 5, bottomColor: 15, shoes: 2, shoeColor: 3, sole: 5 } },
    { id: 'flannel', name: 'Flannel', backpack: true, values: { top: 8, topColor: 6, bottom: 5, bottomColor: 12, shoes: 2, shoeColor: 3, sole: 5 } },
];
// The grey coat of those who work for the company (adventure/intake.js): over one's own clothes, for as long as the story says.
export const WORK = { top: 2, topColor: 12, bottom: 0, bottomColor: 13 };
export function wearOutfit(look, id) {
    const outfit = OUTFITS.find(o => o.id === id);
    if (!outfit) return fixLook(look);
    return fixLook({ ...look, ...outfit.values, acc: look.acc | (outfit.backpack ? 4 : 0) });
}
