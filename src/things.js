import { ISLE } from './place.js';
import { MADE, ODD } from './invent/inventions.js';
import { BLOCKS, HALF } from './blocks.js';   // (the building blocks: what of these things is one)
// Everything one can carry, where it comes from and what it can be made into — as data, and most of it by rule.
//
// A THING: { name, note, price?, many?, tags: [...], tier?, gift?, eat?: { hours, bonus: { skill: n }, felt },
//            bonus?: { skill: n } — while it is carried }
//   many: carried in numbers (goods); else one of it, in the bag.   tags: what it is — recipes and buyers ask by tag.
//   tier: 1 common · 2 good · 3 fine — a better throw finds a better thing, and what is made of it is better too.
//
// There are three layers, and only the first is written out by hand:
//   1. RAW — what is gathered, each family a few kinds (FAMILIES), and the few things that are simply there (PLAIN).
//   2. PROCESSES — a way of making that works on a whole family: "smoked" on any fish or meat, "dried" on any berry,
//      mushroom or herb… Each raw thing it fits gives one made thing and one recipe. So a new kind of fish is one
//      line, and is at once also smoked fish, fish soup, and whatever is thought of next.
//   3. FIXED — tools and other single things, their recipes asking for ingredients by tag ("any wood": of what was
//      gathered — or, with made: true, of what was made: "any plank").
//
// A RECIPE: { id, makes, needs: [{ id | tag, n }], skill, need, by: the process it came of, or null }
// when: a thing found only at some hour, moon or weather (sky.js WHEN) — it is there for nobody otherwise.
// What grows where: GROWS (a kind of place → the skill, the tool, and what it yields at which tier).
const plain = (name) => name.replace(/^An? /, '').replace(/^./, c => c.toLowerCase());

// ---------- 1. raw ----------
// family: [tag, …tags shared], kinds: [id, name, tier, price, note]
const FAMILIES = [
    { tag: 'berry', also: ['plant', 'food'], gift: true, eat: (t) => ({ hours: 0.5, bonus: { foraging: t.tier > 2 ? 2 : 1 }, felt: 'Sharp on the tongue. Your eyes feel quicker.' }), kinds: [
        ['berries', 'Hedge berries', 1, 2, 'Sweet, a little sharp.'],
        ['currants', 'Blackcurrants', 2, 4, 'They stain everything, and are worth it.'],
        ['rosehips', 'Rosehips', 2, 4, 'From the roses nobody planted.'],
        ['dewberries', 'Dewberries', 2, 5, 'Only there while the grass is wet.', 'rain'],
        ['nightberries', 'Nightberries', 3, 8, 'Only ripe after dark. They taste of cold air.', 'night'] ] },
    { tag: 'mushroom', also: ['plant', 'food'], kinds: [
        ['mushrooms', 'Wood mushrooms', 1, 3, 'Brown caps from under the trees. Good fried.'],
        ['inkcaps', 'Ink caps', 2, 5, 'Black by evening. Pick them in the morning.', 'morning'],
        ['rainbells', 'Rain bells', 2, 6, 'Up within the hour when it rains, gone by the next.', 'rain'],
        ['lampcaps', 'Lamp caps', 3, 9, 'They give a little light, and nobody knows why.', 'night'],
        ['moonmorels', 'Moon morels', 3, 12, 'They come up under a full moon, and are slime by noon.', 'full'] ] },
    { tag: 'herb', also: ['plant'], kinds: [
        ['nettles', 'Nettles', 1, 2, 'They sting, then they feed you.'],
        ['mint', 'Wild mint', 1, 3, 'You smell it before you see it.'],
        ['herbs', 'Moonwort', 2, 5, 'Pale leaves that turn to face the hill.'],
        ['glassmint', 'Glass mint', 3, 9, 'Leaves like thin ice. Only before the sun is on it.', 'morning'],
        ['ghostfern', 'Ghost fern', 3, 10, 'Nearly clear. It grows only over buried cable, and shows only in mist.', 'mist'] ] },
    { tag: 'fish', also: ['food'], gift: true, kinds: [
        ['fish', 'A pond perch', 1, 5, 'Good eating, and good to give.'],
        ['roach', 'A roach', 1, 4, 'Small, silver, many bones.'],
        ['pike', 'A pike', 2, 9, 'It looked at you the whole way in.'],
        ['tench', 'A tench', 2, 8, 'Slow, green-gold. It feeds when the rain stirs the mud.', 'rain'],
        ['eel', 'A silver eel', 3, 14, 'It came up from deeper than the pond is. Only on moonless nights.', 'dark'],
        ['moonbream', 'A moon bream', 3, 15, 'It rises to a full moon as if it were called.', 'full'],
        ['lanterneye', 'A lantern-eye', 3, 16, 'One of its eyes gives light. It comes up only after dark.', 'night'] ] },
    { tag: 'meat', also: ['food'], kinds: [
        ['game', 'A hare', 1, 8, 'Snared on the trail.'],
        ['pheasant', 'A pheasant', 2, 12, 'The feathers alone are worth keeping.'],
        ['woodcock', 'A woodcock', 2, 11, 'It flies only as the light comes.', 'morning'],
        ['grouse', 'A wood grouse', 3, 16, 'Heavy, and very hard to come by.'],
        ['venison', 'A haunch of meat', 2, 14, 'Deer, boar — whatever it was, it feeds a house for days.'] ] },
    // what is grown (farming.js): each its own seed — one in a tilled bed is two or three out of it
    { tag: 'crop', also: ['plant', 'food'], eat: (t) => ({ hours: 1 + t.tier, bonus: { strongarm: 1 }, felt: 'Plain, and filling. You could carry a good deal after this.' }), kinds: [
        ['radish', 'Radishes', 1, 1, 'Up in ten minutes, near enough. Sharp, and gone in two bites. Put one back in a tilled bed and there are more.'],
        ['turnip', 'Turnips', 1, 2, 'An hour in the ground. Nobody dreams of them, and everybody eats them.'],
        ['beans', 'Runner beans', 1, 3, 'Three hours up a pole that is not there.'],
        ['barley', 'Barley', 2, 3, 'Half a day to turn gold. Bread, beer, and something for the hens nobody has.'],
        ['cabbage', 'Cabbages', 2, 5, 'Half a day and half a night in the ground, and heavy as a head.'],
        ['pumpkin', 'Pumpkins', 2, 9, 'A whole day of lying there getting rounder.'] ] },
    { tag: 'wood', also: ['fuel'], kinds: [
        ['wood', 'Firewood', 1, 3, 'Cut and split. Someone is always short of it.'],
        ['pine', 'Pine logs', 1, 3, 'Resin on your hands for a week.'],
        ['oak', 'Oak timber', 2, 6, 'Slow to cut and slow to burn.'],
        ['blackwood', 'Blackwood', 3, 11, 'From trees that grew up through the roofs of Orrery.'] ] },
    { tag: 'scrap', also: ['oldworld', 'metal'], kinds: [
        ['scrap', 'Old-world scrap', 1, 6, 'Wire, glass, a metal nobody can name.'],
        ['wire', 'Copper wire', 1, 5, 'A city was strung on this.'],
        ['glass', 'Sheet glass', 2, 9, 'Unbroken. That is the strange part.'],
        ['circuit', 'A circuit board', 2, 11, 'Lines too fine to follow with the eye.'],
        ['cell', 'A power cell', 3, 18, 'Still faintly warm.'] ] },
    { tag: 'insect', also: ['small'], kinds: [
        ['beetle', 'A stag beetle', 1, 3, 'Armoured, slow, offended.'],
        ['moth', 'A dusk moth', 1, 3, 'Grey and soft, and drawn to any light at all.', 'night'],
        ['dragonfly', 'A dragonfly', 2, 6, 'Still for one second in ten.', 'day'],
        ['firefly', 'A firefly', 2, 6, 'It answers a lamp, blink for blink.', 'night'],
        ['glassbee', 'A glass bee', 3, 13, 'You can see the flower through it. It flies only in mist.', 'mist'],
        ['lunamoth', 'A luna moth', 3, 14, 'Pale green, as wide as a hand. Only a full moon brings it.', 'full'] ] },
    { tag: 'stone', also: ['mineral'], kinds: [
        ['pebble', 'River pebbles', 1, 1, 'Smooth. Good for skipping.'],
        ['flint', 'Flint', 1, 3, 'Strike two together in the dark.'],
        ['quartz', 'Rain quartz', 2, 7, 'Washed out of the bank when it pours.', 'rain'],
        ['tektite', 'Crater glass', 2, 9, 'Black glass, thrown out when the thing came down.'],
        ['skyiron', 'Sky-iron', 3, 22, 'Heavier than iron, and it does not rust. One side of it is always faintly warm.'],
        ['ore', 'Red ore', 2, 7, 'Out of the rock, heavy for its size. Juno will know what to do with it.'],
        ['fossil', 'A stone shell', 2, 10, 'A shell, turned to stone. The sea was here once — or something was.'],
        ['geode', 'A geode', 3, 17, 'Plain as a potato until it is cracked. Inside, a small cave of violet teeth.'] ] },
    // what comes up with a spade: things people left in the ground (ground.js)
    { tag: 'relic', also: ['dug'], kinds: [
        ['potsherd', 'A potsherd', 1, 2, 'Glazed on one side. Somebody ate off this.'],
        ['token', 'A transit token', 2, 8, 'Brass. ORRERY · LINE 4 · GOOD FOR ONE JOURNEY. There is no line here, and never a station.'],
        ['carving', 'A carved stone', 3, 20, 'Cut by a hand, in rock older than Orrery: a circle on a hill, and lines going into it from every side.'] ] },
];
const PLAIN = {
    lantern: { name: 'An old lantern', note: 'Its glass is whole. It has not been lit for a long time.', tags: ['story'] },
    earhorn: { name: 'Juno’s ear trumpet', note: 'A funnel, a length of hose, and a grudge. Put to an old thing, it tells you what the thing is doing. Lore +1 while you carry it.', bonus: { lore: 1 }, tags: ['story'] },
    storekey: { name: 'The storehouse key', note: 'Heavy, and cold. Wren carried it for eleven winters.', tags: ['story'] },
    oil: { name: 'A flask of lamp oil', note: 'Clear, and it smells of nothing. Lamps want it.', price: 12, many: true, tags: ['fuel'] },
    bun: { name: 'A sweet bun', note: 'Still warm, somehow. Good to give.', price: 4, many: true, gift: true, tags: ['food', 'baked'] },
    egg: { name: 'A hen’s egg', note: 'Still warm. Laid where she pleased, as usual.', price: 3, many: true, gift: true, tags: ['food', 'raw', 'egg'] },
    // seldom found: what a twenty turns up
    truffle: { name: 'A night truffle', note: 'Black, and warm to the hand.', price: 16, many: true, gift: true, tags: ['rare', 'food'], tier: 3 },
    glassfish: { name: 'A glass fish', note: 'You can see the pond through it. It hums, very faintly.', price: 22, many: true, tags: ['rare', 'oldworld'], tier: 3 },
    pelt: { name: 'A pelt', note: 'Soft, and warm. Someone will want it before the snow.', price: 12, many: true, gift: true, tags: ['raw', 'hide'], tier: 2 },   // (of what is hunted: animals.js)
    leather: { name: 'A tanned hide', note: 'Bark-tanned on a rack, supple, and it will not rot. Coats, packs, a tent.', price: 30, many: true, gift: true, tags: ['raw', 'hide', 'leather'], tier: 3 },   // (a pelt and bark, on a drying rack: GROWS.rack)
    antler: { name: 'A shed antler', note: 'Lighter than it should be.', price: 16, many: true, tags: ['rare', 'bone'], tier: 3 },
    reeds: { name: 'Pond reeds', note: 'Hollow, and they whistle when they dry.', price: 2, many: true, tags: ['plant', 'fibre', 'raw'], tier: 1 },
    starseed: { name: 'A star seed', note: 'A bead of light in a husk of black glass. Whichever way you set it down, it turns to face the Lantern.', price: 40, many: true, tags: ['rare', 'oldworld'], tier: 3 },
    relay: { name: 'A relay shard', note: 'A splinter of the Lantern’s own glass. It is cold in the hand, and colder when the moon is up.', price: 20, many: true, tags: ['rare', 'oldworld'], tier: 3 },
    rubble: { name: 'A block of stone', note: 'A metre of rock, cut square. Set down, it is ground that takes a pickaxe to move: a wall, a step, a terrace.', price: 0, many: true, tags: ['place', 'block'] },
    hay: { name: 'An armful of hay', note: 'Cut meadow, dried where it lay. It catches at a spark, and a bed of it by a fire sleeps nearly as well as a bed.', price: 1, many: true, tags: ['fuel', 'raw', 'hay'], tier: 1 },
    // (more of the ground, to build with — blocks.js: dug where it lies, by the water and in the crater)
    sand: { name: 'A block of sand', note: 'A metre of it, damp enough to hold its shape. Glass begins here.', price: 1, many: true, tags: ['raw', 'block'], tier: 1 },
    gravel: { name: 'A block of gravel', note: 'River stones, a metre of them. A road wants it; so does a wall\'s footing.', price: 1, many: true, tags: ['raw', 'block'], tier: 1 },
    clay: { name: 'A block of clay', note: 'Red, cold and heavy. Fired, it is brick.', price: 2, many: true, tags: ['raw', 'block'], tier: 1 },
    sod: { name: 'A block of earth', note: 'A metre of the hill, cut square. Put it down, and the ground there is that much higher.', price: 0, many: true, tags: ['place', 'block'] },
    bark: { name: 'Curled bark', note: 'Catches from a single spark.', price: 2, many: true, tags: ['fuel', 'raw'], tier: 1 },
    amber: { name: 'A knot of amber', note: 'Something small is caught in it. It is not an insect.', price: 18, many: true, tags: ['rare', 'oldworld'], tier: 3 },
    core: { name: 'A memory core', note: 'A thumb of dark glass. A light moves in it when the moon is up.', price: 30, many: true, tags: ['rare', 'oldworld'], tier: 3 },
    // what the crow took from the village before ever one came (thief.js — main.js: its nest): each somebody's, to give back
    sock: { name: 'Hollis’s third sock', note: 'Grey wool, darned at the heel more than once. He has two feet and has never said why he needs three. It is his.', tags: ['story', 'lost'] },
    thimble: { name: 'Wren’s silver thimble', note: 'Dented, polished thin, and too small for anyone’s finger but hers. She has blamed Juno for it for a year.', tags: ['story', 'lost'] },
    spring: { name: 'Juno’s favourite spring', note: 'A coil of bright wire off nothing in particular. Juno has been looking for it with all forty screwdrivers.', tags: ['story', 'lost'] },
};

// ---------- 2. processes ----------
// { id, of: [family tags], take: how many of the thing itself, with: [{ tag | id, n }] besides, skill, need (for
//   tier 1; +2 a tier), name(base) → the made thing's name, worth: its price over what went into it, note, gift,
//   eat(base) → what eating it does, legacy: { base id: the id it has always had } }
const up = (n, t) => n + (t.tier > 2 ? 1 : 0);
const PROCESSES = [
    { id: 'dried', of: ['berry', 'mushroom', 'herb'], take: 2, with: [], skill: 'cooking', need: 7, worth: 1.4, note: 'Dried on a string. Keeps all winter.',
        name: (b) => `Dried ${plain(b.name)}`,
        eat: (b) => ({ hours: b.tier, bonus: { [b.tags[0] === 'berry' ? 'foraging' : b.tags[0] === 'mushroom' ? 'lore' : 'cooking']: up(1, b) }, felt: 'Chewy, and stronger than fresh.' }) },
    { id: 'jam', of: ['berry'], take: 3, with: [], skill: 'cooking', need: 9, worth: 1.6, gift: true, note: 'A jar of it. Good to give.',
        name: (b) => `${b.name.replace(/s$/, '')} jam`.replace('Hedge berrie', 'Hedge-berry').replace('Nightberrie', 'Nightberry'),
        eat: (b) => ({ hours: 2, bonus: { persuasion: up(1, b) }, felt: 'Sweet. It is hard to be short with anyone after this.' }) },
    { id: 'pie', of: ['berry'], take: 3, with: [{ id: 'bun', n: 1 }], skill: 'cooking', need: 9, worth: 1.6, gift: true, note: 'Good to give.', legacy: { berries: 'pie' },
        name: (b) => (b.id === 'berries' ? 'A berry pie' : `A ${plain(b.name).replace(/s$/, '')} pie`.replace('nightberrie', 'nightberry')),
        eat: (b) => ({ hours: 1 + b.tier, bonus: { persuasion: 1, trading: up(1, b) }, felt: 'Sweet. It is hard to be short with anyone after this.' }) },
    { id: 'grilled', of: ['mushroom'], take: 1, with: [{ tag: 'wood', n: 1 }], skill: 'cooking', need: 8, worth: 1.5, note: 'Done over a small fire.',
        name: (b) => `Grilled ${plain(b.name)}`,
        eat: (b) => ({ hours: 1, bonus: { foraging: 1, lore: up(1, b) }, felt: 'Smoke and earth. You notice more.' }) },
    { id: 'smoked', of: ['fish', 'meat'], take: 1, with: [{ tag: 'wood', n: 1 }], skill: 'cooking', need: 8, worth: 1.6, gift: true, note: 'Keeps for a week; never lasts that long.', legacy: { fish: 'smoked' },
        name: (b) => `Smoked ${plain(b.name)}`,
        eat: (b) => ({ hours: 1 + b.tier, bonus: b.tags[0] === 'fish' ? { strongarm: 1, woodcutting: up(1, b) } : { hunting: 1, strongarm: up(1, b) }, felt: 'Salt and smoke. Your arms feel ready for work.' }) },
    { id: 'soup', of: ['fish'], take: 1, with: [{ tag: 'herb', n: 1 }], skill: 'cooking', need: 10, worth: 1.7, gift: true, note: 'Thin, hot, and better than it looks.',
        name: (b) => `${b.name.replace(/^An? /, '').replace(/^./, c => c.toUpperCase())} soup`,
        eat: (b) => ({ hours: 3, bonus: { fishing: up(1, b), crafting: 1 }, felt: 'Warm hands. Steady hands.' }) },
    { id: 'stew', of: ['meat'], take: 1, with: [{ tag: 'mushroom', n: 1 }, { tag: 'herb', n: 1 }], skill: 'cooking', need: 12, worth: 1.7, gift: true, note: 'A whole evening in a pot.', legacy: { game: 'stew' },
        name: (b) => (b.id === 'game' ? 'Hunter’s stew' : `${b.name.replace(/^An? /, '').replace(/^./, c => c.toUpperCase())} stew`),
        eat: (b) => ({ hours: 3 + b.tier, bonus: { strongarm: 2, woodcutting: 2, fishing: 1, hunting: up(1, b) }, felt: 'Warm all the way down. You could work until dark.' }) },
    { id: 'tonic', of: ['herb'], take: 2, with: [{ tag: 'berry', n: 1 }], skill: 'cooking', need: 11, worth: 1.8, note: 'Pale, and faintly lit from inside.', legacy: { herbs: 'tonic' },
        name: (b) => `${b.name.replace(/s$/, '')} tonic`,
        eat: (b) => ({ hours: 1, felt: 'Cold, then very clear. For a moment the hill seems nearer.',
            bonus: { nettles: { strongarm: 2, woodcutting: 1 }, mint: { persuasion: 2, trading: 1 }, herbs: { lore: 2, salvage: 2, foraging: 2 }, ghostfern: { lore: 3, salvage: 3 } }[b.id] }) },
    { id: 'plank', of: ['wood'], take: 2, with: [], skill: 'crafting', need: 8, worth: 1.5, note: 'Straight, which nothing else here is.', legacy: { wood: 'plank' }, tags: ['timber'],
        name: (b) => (b.id === 'wood' ? 'A planed plank' : `${b.name.replace(/ (logs|timber)$/, '')} planks`) },
];

// ---------- 3. fixed ----------
const FIXED = [
    { id: 'snare', thing: { name: 'A snare', note: 'Wire that does not rust. Needed to hunt.', price: 20, tags: ['tool'] }, needs: [{ tag: 'scrap', n: 1 }], skill: 'crafting', need: 10 },
    { id: 'rod', thing: { name: 'A fishing rod', note: 'Cane, and a line finer than anyone here could spin. Needed to fish.', price: 24, tags: ['tool'] }, needs: [{ tag: 'wood', n: 2 }, { tag: 'scrap', n: 1 }], skill: 'crafting', need: 12 },
    { id: 'axe', thing: { name: 'A felling axe', note: 'The head is older than the handle. Needed to cut wood — and a blow: 4–9, and your Might.', price: 28, tags: ['tool', 'weapon'] }, needs: [{ tag: 'scrap', n: 2 }, { tag: 'wood', n: 1 }], skill: 'crafting', need: 13 },
    { id: 'picks', thing: { name: 'A set of picks', note: 'Lockwork +2 while you carry it.', price: 30, bonus: { lockwork: 2 }, tags: ['tool'] }, needs: [{ tag: 'scrap', n: 3 }], skill: 'crafting', need: 14 },
    { id: 'gloves', thing: { name: 'Work gloves', note: 'Strongarm +1 while you carry them.', price: 16, bonus: { strongarm: 1 }, tags: ['worn'] }, needs: [{ id: 'nettles', n: 4 }], skill: 'crafting', need: 11 },
    { id: 'basket', thing: { name: 'A nettle basket', note: 'Foraging +1 while you carry it.', price: 18, bonus: { foraging: 1 }, tags: ['tool'] }, needs: [{ id: 'nettles', n: 3 }, { tag: 'wood', n: 1 }], skill: 'crafting', need: 10 },
    { id: 'lure', thing: { name: 'A copper lure', note: 'It turns in the water like something alive. Fishing +1 while you carry it.', price: 22, bonus: { fishing: 1 }, tags: ['tool'] }, needs: [{ id: 'wire', n: 2 }], skill: 'crafting', need: 12 },
    { id: 'whistle', thing: { name: 'A bone whistle', note: 'Birds answer it. Hunting +1 while you carry it.', price: 30, bonus: { hunting: 1 }, tags: ['tool'] }, needs: [{ id: 'antler', n: 1 }], skill: 'crafting', need: 13 },
    { id: 'lens', thing: { name: 'A reading lens', note: 'Ground from old glass. Lore +1 while you carry it.', price: 34, bonus: { lore: 1 }, tags: ['tool', 'oldworld'] }, needs: [{ id: 'glass', n: 2 }, { id: 'wire', n: 1 }], skill: 'crafting', need: 14 },
    { id: 'charm', thing: { name: 'A moon charm', note: 'Made of amber and antler. Persuasion +1 while you carry it.', price: 60, bonus: { persuasion: 1 }, tags: ['worn'] }, needs: [{ id: 'amber', n: 1 }, { id: 'antler', n: 1 }], skill: 'crafting', need: 15 },
    { id: 'reader', thing: { name: 'A core reader', note: 'It ticks near anything of the old city. Lore +1 and Salvage +2 while you carry it.', price: 80, bonus: { lore: 1, salvage: 2 }, tags: ['tool', 'oldworld'] }, needs: [{ id: 'core', n: 1 }, { id: 'circuit', n: 1 }, { tag: 'scrap', n: 2 }], skill: 'crafting', need: 16 },
    // what a hunt gives, made into something (Mikko 1.12.2026: "Nahan voisi parkita kuivaustelineessä, ja siitä saisi lämpimät vaatteet talveen, repun lisätilaa tai kauppatavaraa. Sarvista tulisi työkaluja ja koristeita")
    { id: 'furcoat', thing: { name: 'A fur coat', note: 'Pelts on a leather back: warm through a winter in the hills. Teeth and claws lose something on it, and so does a blow.', price: 90, tags: ['worn', 'armour'] }, needs: [{ id: 'pelt', n: 3 }, { id: 'leather', n: 1 }], skill: 'crafting', need: 12 },
    { id: 'pack', thing: { name: 'A leather pack', note: 'Straps, and room in it. You carry twenty more.', price: 70, tags: ['tool'] }, needs: [{ id: 'leather', n: 2 }, { id: 'reeds', n: 2 }], skill: 'crafting', need: 11 },
    { id: 'skinner', thing: { name: 'An antler knife', note: 'Flint in an antler grip. A carcass skinned and dressed in half the time — and a little more comes off it.', price: 40, tags: ['tool'] }, needs: [{ id: 'antler', n: 1 }, { id: 'flint', n: 1 }], skill: 'crafting', need: 10 },
    { id: 'carving', thing: { name: 'An antler carving', note: 'A hare, or a moon, or both at once. Somebody in the village will pay well for it.', price: 55, many: true, gift: true, tags: ['art'] }, needs: [{ id: 'antler', n: 1 }], skill: 'crafting', need: 13 },
    { id: 'torch', thing: { name: 'A pitch torch', note: 'Burns an evening.', price: 9, many: true, tags: ['light', 'fuel'] }, needs: [{ id: 'pine', n: 1 }, { id: 'oil', n: 1 }], skill: 'crafting', need: 8 },
    // what is put down on the map (placing.js): made of what was gathered, and it stays where it was set
    { id: 'compass', thing: { name: 'A sky-iron compass', note: 'The needle does not point north. Salvage +1 and Foraging +1 while you carry it.', price: 70, bonus: { salvage: 1, foraging: 1 }, tags: ['tool', 'oldworld'] }, needs: [{ id: 'skyiron', n: 1 }, { id: 'glass', n: 1 }], skill: 'crafting', need: 15 },
    { id: 'firesteel', thing: { name: 'A fire steel', note: 'Sky-iron on flint: a spark every time. Cooking +1 while you carry it.', price: 40, bonus: { cooking: 1 }, tags: ['tool'] }, needs: [{ id: 'skyiron', n: 1 }, { id: 'flint', n: 2 }], skill: 'crafting', need: 12 },
    { id: 'net', thing: { name: 'A reed net', note: 'Light enough to swing at a moth. Foraging +1 while you carry it.', price: 14, bonus: { foraging: 1 }, tags: ['tool'] }, needs: [{ id: 'reeds', n: 4 }, { id: 'bark', n: 1 }], skill: 'crafting', need: 9 },
    { id: 'pickaxe', thing: { name: 'A pickaxe', note: 'Breaks rock a block at a time. Needed to quarry — and for anything under the earth that is not earth.', price: 26, tags: ['tool', 'dig', 'weapon'] }, needs: [{ tag: 'scrap', n: 2 }, { tag: 'wood', n: 2 }], skill: 'crafting', need: 13 },
    { id: 'spade', thing: { name: 'A shovel', note: 'Cuts the earth into blocks, a metre at a time, as deep as there is earth. Needed to dig.', price: 14, tags: ['tool', 'dig'] }, needs: [{ tag: 'scrap', n: 1 }, { tag: 'wood', n: 1 }], skill: 'crafting', need: 9 },
    { id: 'sickle', thing: { name: 'A sickle', note: 'Cuts the meadow down to a lawn, three metres square at a stroke, and gives you the hay of it. What is cut is a firebreak, too.', price: 10, tags: ['tool', 'mow'] }, needs: [{ tag: 'scrap', n: 1 }, { tag: 'wood', n: 1 }], skill: 'crafting', need: 7 },
    { id: 'hoe', thing: { name: 'A hoe', note: 'Turns a square metre of earth into a bed. Whatever is put in a bed comes back as more of itself, by and by.', price: 12, tags: ['tool', 'till'] }, needs: [{ tag: 'scrap', n: 1 }, { tag: 'wood', n: 1 }], skill: 'crafting', need: 8 },
    { id: 'fencing', thing: { name: 'A length of fence', note: 'Two metres of it. Put it down where you want a line drawn.', price: 8, many: true, tags: ['place', 'built'] }, needs: [{ tag: 'plank', n: 2, made: true }], skill: 'crafting', need: 9 },
    { id: 'crate', thing: { name: 'A crate', note: 'Nailed square. Stood on, sat on, stacked against a wall.', price: 7, many: true, tags: ['place', 'built'] }, needs: [{ tag: 'plank', n: 2, made: true }], skill: 'crafting', need: 8 },
    { id: 'benchkit', thing: { name: 'A bench', note: 'For two, and a view. Put it down facing something.', price: 12, many: true, tags: ['place', 'built'] }, needs: [{ tag: 'plank', n: 3, made: true }], skill: 'crafting', need: 11 },
    { id: 'lamppost', thing: { name: 'A lamp post', note: 'A strip of cold light on a pole. It needs no wire: nobody asks why.', price: 30, many: true, tags: ['place', 'built', 'light'] }, needs: [{ tag: 'scrap', n: 2 }, { id: 'oil', n: 1 }], skill: 'crafting', need: 13 },
    { id: 'planter', thing: { name: 'A planter', note: 'A box of earth, and something pale already coming up in it.', price: 9, many: true, tags: ['place', 'built'] }, needs: [{ tag: 'plank', n: 1, made: true }, { tag: 'herb', n: 2 }], skill: 'crafting', need: 9 },
    // building blocks, worked (blocks.js): what a wall is made of when it is meant to stand
    { id: 'cutstone', n: 2, thing: { name: 'Dressed stone', note: 'Rough stone squared with a chisel, two blocks of it from one. A wall that will outlast you.', price: 3, many: true, tags: ['block'] }, needs: [{ id: 'rubble', n: 1 }], skill: 'crafting', need: 8 },
    { id: 'brick', n: 4, thing: { name: 'Bricks', note: 'Clay, fired by a fire — a block of them a metre each way.', price: 3, many: true, tags: ['block'] }, needs: [{ id: 'clay', n: 2 }, { tag: 'fuel', n: 1 }], skill: 'crafting', need: 9 },
    { id: 'bale', thing: { name: 'A hay bale', note: 'Hay, packed and bound. Warm to lean on, and it can be built with.', price: 4, many: true, tags: ['block'] }, needs: [{ id: 'hay', n: 6 }], skill: 'crafting', need: 5 },
    { id: 'glassblock', thing: { name: 'A glass block', note: 'Sheet glass, set in a frame a metre square. Light comes through; nothing else does.', price: 20, many: true, tags: ['block'] }, needs: [{ id: 'glass', n: 2 }], skill: 'crafting', need: 11 },
    { id: 'sheetmetal', thing: { name: 'Sheet metal', note: 'Old-world panels riveted into a block. It rings when it is knocked.', price: 18, many: true, tags: ['block'] }, needs: [{ tag: 'scrap', n: 3 }], skill: 'crafting', need: 10 },
    { id: 'rack', thing: { name: 'A drying rack', note: 'Poles lashed in a frame. Stretch a pelt on it with bark, and it comes off leather.', price: 14, many: true, tags: ['place', 'built'] }, needs: [{ tag: 'wood', n: 3 }, { id: 'reeds', n: 2 }], skill: 'crafting', need: 8 },
    { id: 'trap', thing: { name: 'A spring trap', note: 'Wire, and a sapling bent to it. Set it where something runs — by its tracks — and come back in the morning.', price: 16, many: true, tags: ['place', 'built'] }, needs: [{ id: 'wire', n: 1 }, { tag: 'wood', n: 1 }], skill: 'crafting', need: 9 },
    { id: 'bait', thing: { name: 'A bait pile', note: 'Meat and berries, gone a little high. Bears, boar, foxes and wolves come to it, in their hours — wait for them downwind.', price: 6, many: true, tags: ['place', 'built'] }, needs: [{ tag: 'meat', n: 1 }, { tag: 'berry', n: 2 }], skill: 'cooking', need: 6 },
    { id: 'tent', thing: { name: 'A tent', note: 'Leather over poles. A bed of your own wherever you pitch it — and where you come to, if the country gets the better of you.', price: 120, many: true, tags: ['place', 'built'] }, needs: [{ id: 'leather', n: 2 }, { tag: 'wood', n: 3 }], skill: 'crafting', need: 12 },
    { id: 'firering', thing: { name: 'A fire ring', note: 'Stones, and wood laid ready. It burns as long as it stands.', price: 8, many: true, tags: ['place', 'built', 'light'] }, needs: [{ tag: 'wood', n: 3 }], skill: 'crafting', need: 7 },
    // what one fights with, and in (combat.js: WEAPONS, ARMOUR) — made of what is to hand; one of the old world's, of what is left of it
    { id: 'club', thing: { name: 'A club', note: 'A length of oak, heavier at one end. A blow: 2–6, and your Might.', price: 6, tags: ['weapon'] }, needs: [{ tag: 'wood', n: 2 }], skill: 'crafting', need: 6 },
    { id: 'spear', thing: { name: 'A spear', note: 'Flint bound to a straight pole. Reaches a step further than an arm. A blow: 3–8, and your Might.', price: 14, tags: ['weapon'] }, needs: [{ tag: 'wood', n: 1 }, { id: 'flint', n: 1 }], skill: 'crafting', need: 9 },
    { id: 'sling', thing: { name: 'A sling', note: 'Reeds, plaited. It throws pebbles further than an arm does. A shot: 2–5.', price: 10, tags: ['weapon'] }, needs: [{ id: 'reeds', n: 3 }], skill: 'crafting', need: 8 },
    { id: 'crossbow', thing: { name: 'A crossbow', note: 'A stave of wood, a string of wire, a trigger of scrap. A shot: 6–12; it wants bolts.', price: 250, scrap: 8, tags: ['weapon'] }, needs: [{ tag: 'wood', n: 2 }, { id: 'wire', n: 2 }, { tag: 'scrap', n: 1 }], skill: 'crafting', need: 14 },
    { id: 'bolts', n: 6, thing: { name: 'Crossbow bolts', note: 'Short, flint-headed. Six to a making.', price: 2, many: true, tags: ['ammo'] }, needs: [{ tag: 'wood', n: 1 }, { id: 'flint', n: 1 }], skill: 'crafting', need: 9 },
    { id: 'arclance', thing: { name: 'An arc lance', note: 'Something of Orrery\'s, made to do one thing again. It spends a cell a shot. A shot: 8–16.', price: 3000, scrap: 20, tags: ['weapon', 'oldworld'] }, needs: [{ id: 'circuit', n: 1 }, { id: 'cell', n: 1 }, { id: 'wire', n: 2 }, { tag: 'scrap', n: 2 }], skill: 'crafting', need: 16 },
    { id: 'padded', thing: { name: 'A padded coat', note: 'Quilted with reeds. A blow loses 1, and then a sixth of what is left.', price: 22, tags: ['worn', 'armour'] }, needs: [{ id: 'reeds', n: 4 }, { id: 'nettles', n: 2 }], skill: 'crafting', need: 10 },
    { id: 'plate', thing: { name: 'Scrap plate', note: 'Panels of an old machine, wired over the chest. A blow loses 3, and then a quarter of what is left.', price: 40, tags: ['worn', 'armour'] }, needs: [{ tag: 'scrap', n: 4 }, { id: 'wire', n: 1 }], skill: 'crafting', need: 13 },
    { id: 'oil', needs: [{ tag: 'meat', n: 1 }, { tag: 'herb', n: 1 }], skill: 'cooking', need: 12 },
    { id: 'bun', needs: [{ tag: 'berry', n: 2 }, { tag: 'fuel', n: 1 }], skill: 'cooking', need: 9 },
];

// ---------- put together ----------
export const THINGS = {}, RECIPES = [];
const families = new Map();   // tag → the family's raw things
for (const f of FAMILIES) {
    for (const [id, name, tier, price, note, when] of f.kinds) {
        const t = THINGS[id] = { id, name, note, price, many: true, tier, tags: [f.tag, ...f.also, 'raw'] };
        if (when) t.when = when;
        if (f.gift) t.gift = true;
        if (f.eat) t.eat = f.eat(t);
    }
    families.set(f.tag, f.kinds.map(k => THINGS[k[0]]));
}
for (const [id, t] of Object.entries(PLAIN)) THINGS[id] = { id, ...t };
const nominal = (need) => (need.id ? THINGS[need.id].price : Math.min(...Object.values(THINGS).filter(t => t.tags.includes(need.tag) && t.price).map(t => t.price))) * need.n;
for (const p of PROCESSES) for (const tag of p.of) for (const base of families.get(tag)) {
    const id = p.legacy?.[base.id] ?? `${p.id}.${base.id}`, needs = [{ id: base.id, n: p.take }, ...p.with];
    THINGS[id] = { id, name: p.name(base), note: `Made. ${p.note}`, price: Math.round(needs.reduce((n, x) => n + nominal(x), 0) * p.worth + 2), many: true, tier: base.tier, tags: ['made', p.id, ...(p.tags ?? []), ...(p.eat ? ['food'] : [])], of: base.id };
    if (p.gift) THINGS[id].gift = true;
    if (p.eat) THINGS[id].eat = p.eat(base);
    RECIPES.push({ id, makes: id, needs, skill: p.skill, need: p.need + 2 * (base.tier - 1), by: p.id });
}
// What is not made here, only found: what Orrery left — its guns and what they fire, and a few of its tools
// (where they are found, and how they are come by: not yet — see combat.js WEAPONS).
const FOUND = [
    { id: 'crowbar', name: 'A crowbar', note: 'Older than the village, and it has opened most of it. A blow: 3–7, and your Might.', price: 18, tags: ['tool', 'weapon'] },
    { id: 'machete', name: 'A machete', note: 'Meant for brush — and the meadow, as a sickle is. A blow: 4–9, and your Might.', price: 24, tags: ['tool', 'weapon', 'mow'] },
    { id: 'pistol', name: 'A service pistol', note: 'Orrery issued these. It fires handgun rounds. A shot: 5–10.', price: 800, mend: 90, scrap: 15, tags: ['weapon', 'gun', 'oldworld'] },
    { id: 'revolver', name: 'A revolver', note: 'Six chambers, and it does not jam. Handgun rounds. A shot: 7–13.', price: 1000, mend: 110, scrap: 18, tags: ['weapon', 'gun', 'oldworld'] },
    { id: 'smg', name: 'A machine pistol', note: 'Three rounds a pull, wherever they go. Handgun rounds. A shot: 4–8, three times.', price: 2000, mend: 160, scrap: 27, tags: ['weapon', 'gun', 'oldworld'] },
    { id: 'shotgun', name: 'A pump shotgun', note: 'Shells. Close to, nothing stands up to it; further off, less of it lands. A shot: 8–18.', price: 1400, mend: 140, scrap: 23, tags: ['weapon', 'gun', 'oldworld'] },
    { id: 'carbine', name: 'A carbine', note: 'Short, light, and Orrery made a great many. Rifle rounds. A shot: 8–15, far.', price: 2200, mend: 180, scrap: 30, tags: ['weapon', 'gun', 'oldworld'] },
    { id: 'rifle', name: 'A hunting rifle', note: 'A scope on it, and a long way to see through. Rifle rounds. A shot: 12–22, very far.', price: 2500, mend: 220, scrap: 37, tags: ['weapon', 'gun', 'oldworld'] },
    { id: 'bandage', name: 'A bandage', note: 'Clean, and rolled by somebody who had done it before. In a fight or after one: it gives back 8.', price: 6, many: true, tags: ['medicine'] },
    { id: 'rounds', name: 'Handgun rounds', note: 'For a pistol, a revolver, a machine pistol.', price: 8, many: true, tags: ['ammo', 'oldworld'] },
    { id: 'shells', name: 'Shotgun shells', note: 'Red, and heavy for their size.', price: 10, many: true, tags: ['ammo', 'oldworld'] },
    { id: 'rifle_rounds', name: 'Rifle rounds', note: 'For a carbine or a rifle.', price: 14, many: true, tags: ['ammo', 'oldworld'] },
];
// (Mikko 30.11.2026: "aseet pitäisi olla ainakin todella kalliita": a gun is worth a great deal — and nobody in the
// village buys one as a gun: Juno gives what its metal is worth (scrap). mend: what it was priced at before, by which
// its rust and the throw to mend it are reckoned; mending also wants a cell, for its works.)
// How a gun is come by (Mikko 29.11.2026): not bought new — found seized with rust in a locked cabinet of an old house
// (rummage.js force), and mended: scrap, oil, and a throw of Crafting. A throw that fails wastes scrap, not the gun.
export const GUNS = ['pistol', 'revolver', 'smg', 'shotgun', 'carbine', 'rifle'];
for (const id of GUNS) { const gun = FOUND.find(f => f.id === id); FOUND.push({ id: `rusted_${id}`, name: gun.name.replace(/^A /, 'A rusted '), note: 'Seized solid, and red to the touch. Scrap, oil and a steady hand would have it shooting again.', price: Math.round(gun.mend / 5), many: true, tags: ['rusted', 'oldworld'] }); }
for (const f of FOUND) THINGS[f.id] = { found: true, ...f };
if (ISLE) for (const [id, t] of Object.entries({ ...ODD, ...MADE })) THINGS[id] = { id, name: t.name, note: t.note, tags: ['odd', 'story'] };   // (one of each: never sold, never stolen, and not made by a throw)
// What stands in a house (home.js HOME_PIECES), carried: taken up out of one's own house, or bought (Mikko 30.11.2026:
// "pitäisi pystyä koristelemaan omaa asuntoa rajusti") — f.<kind>, set down again in one's own house (furnish.js).
// The heavy ones (heavyplay.js — City's, brought here: Mikko 30.11.2026 "test weapons pitäis sisältää myös mortar ja
// megabomb ja dronet"): for trying, from the test armoury; nobody here buys one but for its metal.
for (const [id, name, note] of [
    ['megabomb', 'A megabomb beacon', 'Point it at the ground and hold it there. Something very large answers, a few seconds later.'],
    ['mortar', 'A mortar', 'A tube on a plate. Set down, it throws three shells high over whatever is between, and down where you said.'],
    ['drone', 'A drone bomb', 'Four rotors and a charge. It flies where you send it, and does not come back.'],
    ['bomber', 'A bomber drone', 'It flies over the place you send it to, and lets go of six small bombs on the way.'],
]) THINGS[id] = { id, name, note, price: 1500, scrap: 40, tags: ['heavy', 'oldworld'] };
export const FURNITURE = {
    table: { name: 'A low table', note: 'Cushions round it, and tea on it.', price: 40 },
    tansu: { name: 'A chest of drawers', note: 'Paulownia, light, and it keeps out the damp.', price: 70 },
    shelf: { name: 'Shelves', note: 'Books, jars, what was found.', price: 50 },
    lamp: { name: 'A floor lantern', note: 'Paper round a small light.', price: 25 },
    plant: { name: 'A house plant', note: 'It wants water, and a window.', price: 15 },
    shoes: { name: 'A shoe cupboard', note: 'By the door, where shoes come off.', price: 30 },
    counter: { name: 'Kitchen cupboards', note: 'A sink, two rings, a kettle.', price: 120 },
    cooler: { name: 'A cold box', note: 'It hums. What is in it keeps.', price: 150 },
    dining: { name: 'A kitchen table', note: 'A table and two stools.', price: 60 },
    futon: { name: 'A bed', note: 'A futon, rolled up by day if one is tidy.', price: 45 },
    crates: { name: 'Crates', note: 'For what has no other place.', price: 12 },
    racks: { name: 'Store racks', note: 'Steel shelving, bolted together.', price: 35 },
    rug: { name: 'A rug', note: 'Woven, and warm underfoot.', price: 30 },
    armchair: { name: 'An armchair', note: 'Somewhere to sit that is not the floor. Some here think it soft.', price: 90 },
    stove: { name: 'A cast-iron stove', note: 'A window of fire in the room, and a kettle always nearly ready.', price: 220 },
    screen: { name: 'A folding screen', note: 'Four leaves, gold, with hills on them. It hides what it is put before.', price: 140 },
    bonsai: { name: 'A bonsai', note: 'Older than the village. It has been kept small on purpose, by a lot of people in turn.', price: 160 },
    tanuki: { name: 'A tanuki, glazed', note: 'Hat, bottle, belly, a grin. Luck for the house, they say — and he does look pleased with himself.', price: 280, tier: 2 },
    clock: { name: 'A long-case clock', note: 'It keeps good time. Backwards. Nobody has managed to say why, or which way it is right.', price: 400, tier: 3 },
    aquarium: { name: 'A tank of glassfish', note: 'Five of them, pale as breath, and they light the water themselves.', price: 650, tier: 3 },
    orb: { name: 'An Orrery lamp', note: 'A light that hangs in a brass ring, on nothing. Orrery made a few. They do not go out.', price: 1800, tier: 3 },
};
// What the furniture maker has in that is not to be had every week (npcs.js tamsin): one at a time, by the week.
export const CURIOS = ['clock', 'tanuki', 'aquarium', 'orb'];
for (const [kind, f] of Object.entries(FURNITURE)) THINGS['f.' + kind] = { id: 'f.' + kind, ...f, many: true, tags: ['furniture'] };
for (const f of FIXED) {
    if (f.thing) THINGS[f.id] = { id: f.id, ...f.thing };
    RECIPES.push({ id: f.id, makes: f.id, needs: f.needs, skill: f.skill, need: f.need, by: null, ...(f.n ? { n: f.n } : {}) });   // (n: how many one making gives)
}
// BUILDING BLOCKS (blocks.js): every thing that is a block marked so (`block`, and the tag) — and for each its half,
// eight to a whole one, for building finer (split and joined again: sheet.js splitBlock, joinHalves).
for (const [bid, b] of Object.entries(BLOCKS)) {
    const t = THINGS[b.thing];
    if (!t) throw new Error(`block ${bid}: no thing ${b.thing}`);
    t.block = bid; if (!t.tags.includes('block')) t.tags = [...t.tags, 'block'];
    THINGS[HALF + b.thing] = { id: HALF + b.thing, name: `${b.name}, half-blocks`, note: `Half a metre a side: eight of them make a whole block of ${b.name.toLowerCase()} again. For finer building.`, price: Math.round((t.price ?? 0) / 8 * 10) / 10, many: true, tags: ['block', 'half'], block: bid, half: b.thing };
}
for (const id of GUNS) RECIPES.push({ id: `mend_${id}`, makes: id, needs: [{ tag: 'scrap', n: 2 }, { id: 'oil', n: 1 }, { id: 'cell', n: 1 }, { id: `rusted_${id}`, n: 1 }], skill: 'crafting', need: 12 + Math.round(THINGS[id].mend / 40), by: null, mends: `rusted_${id}` });   // (mends: listed only to one who has the rusted thing)
// The processes, as they are told of: { id, says } — "Smoked: any fish or meat + any wood".
export const WAYS = PROCESSES.map(p => ({ id: p.id, skill: p.skill, says: `${p.id[0].toUpperCase()}${p.id.slice(1)}: ${p.take > 1 ? p.take + ' of ' : ''}any ${p.of.join(' or ')}${p.with.map(w => ` + ${w.n > 1 ? w.n + ' ' : ''}${w.tag ? 'any ' + w.tag : plain(THINGS[w.id].name)}`).join('')}` }));
export const tagged = (tag) => Object.values(THINGS).filter(t => t.tags.includes(tag));
export const plainName = (id) => plain(THINGS[id].name);

// ---------- what is done where ----------
// A kind of place, and everything one can do at it (acts) — the first is what it is for, the others what else
// someone with other skills would think of. Each act is done once a day at each place of the kind.
//   act: { id, do: what the button says, skill, need — or sure: true (it cannot fail) —, tool?: must be carried,
//          gives: 'yield' (what the place yields, by how good the throw: yields — or the act's own list, from) | { thing, n } | nothing,
//          when?: it can only be done then (sky.js WHEN), tells?: winning it brings a piece of the story (story.js),
//          fx?: what it does to one for a while (sheet.js FX), mark?: remembered for good, clip: what the body does,
//          sign?: winning it teaches a sign (relics.js) — that one, or (true) one not known yet,
//          won, lost: what is said of it }
const yieldsOf = (tag) => families.get(tag).map(t => t.id);
export const GROWS = {
    berries: { name: 'A berry hedge', thing: 'berries', yields: yieldsOf('berry'), acts: [
        { id: 'main', do: 'Pick berries', skill: 'foraging', need: 8, gives: 'yield', clip: 'Gather', lost: 'Mostly leaves, and the birds have had the rest.' },
        { id: 'under', do: 'Search under the hedge', skill: 'salvage', need: 11, gives: { thing: 'wire', n: 1 }, clip: 'Dig', won: 'The roots have grown through something. You work a length of wire free.', lost: 'Roots, stones, and a great many ants.' },
        { id: 'bugs', do: 'Turn over the leaves', skill: 'foraging', need: 9, gives: 'yield', from: ['beetle', 'firefly', 'glassbee'], clip: 'Gather', lost: 'Everything with legs has already left.' },
        { id: 'shade', do: 'Rest in its shade', sure: true, fx: 'rested', clip: 'SitBench', won: 'You sit a while with your back to the hedge. The village goes on without you, quite well.' } ] },
    mushrooms: { name: 'A ring of mushrooms', thing: 'mushrooms', yields: yieldsOf('mushroom'), rare: 'truffle', acts: [
        { id: 'main', do: 'Gather mushrooms', skill: 'foraging', need: 10, gives: 'yield', clip: 'Gather', lost: 'Every one you touch is soft through.' },
        { id: 'ring', after: 3, far: "You stand in a ring of mushrooms. It is a very good ring. A crow watches.", sign: 'return', do: 'Step into the ring', skill: 'lore', need: 12, tells: true, fx: 'ringed', clip: 'Idle', won: 'The ring is a perfect circle, and under it, you are suddenly sure, is something round. You know where to look for things today.', lost: 'You stand in a ring of mushrooms. Nothing happens. A crow watches.' } ] },
    herbs: { name: 'A patch of herbs', thing: 'nettles', yields: yieldsOf('herb'), acts: [
        { id: 'main', do: 'Gather herbs', skill: 'foraging', need: 10, gives: 'yield', clip: 'Gather', lost: 'You are stung, and have nothing to show for it.' },
        { id: 'smell', do: 'Breathe it in', sure: true, fx: 'cleared', clip: 'Idle', won: 'Mint, and something colder under it. Your head clears.' } ] },
    fish: { name: 'The pond', thing: 'fish', yields: yieldsOf('fish'), rare: 'glassfish', acts: [
        { id: 'main', do: 'Fish', skill: 'fishing', need: 11, tool: 'rod', gives: 'yield', clip: 'Fish', lost: 'The float does not move once.' },
        { id: 'reeds', do: 'Cut reeds', skill: 'foraging', need: 8, gives: { thing: 'reeds', n: 2 }, clip: 'Gather', won: 'An armful of reeds, dripping.', lost: 'They are rooted deeper than they look, and you nearly go in.' },
        { id: 'bank', do: 'Pick over the bank', skill: 'foraging', need: 7, gives: 'yield', from: ['pebble', 'flint', 'quartz'], clip: 'Gather', lost: 'Mud to the wrist, and nothing in it.' },
        { id: 'flies', do: 'Wait for a dragonfly', skill: 'hunting', need: 11, when: 'day', gives: 'yield', from: ['dragonfly', 'glassbee'], clip: 'Idle', lost: 'It lands on your hat, and leaves when you look up.' },
        { id: 'gaze', after: 3, far: "Your own face, and a cloud going over it. The pond is deeper in the middle than it looks.", sign: 'water', do: 'Look into the water', skill: 'lore', need: 13, tells: true, mark: 'pond.seen', fx: 'cleared', clip: 'Idle', won: 'Under your own face there are straight lines on the bottom, and a row of small dark squares. The pond is lying in something that was built.', lost: 'Your own face, and a cloud.' },
        { id: 'stone', do: 'Skip a stone', sure: true, clip: 'Throw', once: true, won: 'Four skips. Five, if you are counting generously.' } ] },
    game: { name: 'A game trail', thing: 'game', yields: yieldsOf('meat').filter(id => id !== 'venison'),   // (what a snare holds: not a deer)
         rare: 'antler', acts: [
        { id: 'main', do: 'Set a snare', skill: 'hunting', need: 13, tool: 'snare', gives: 'yield', clip: 'Gather', lost: 'The snare is sprung, and empty.' },
        { id: 'tracks', do: 'Read the tracks', skill: 'hunting', need: 10, fx: 'tracks', clip: 'Gather', won: 'Hare, twice this morning, and something heavier that kept to the edge. You know where they run.', lost: 'Something walked here. That much you can say.' } ] },
    wood: { name: 'A stand of deadwood', thing: 'wood', yields: yieldsOf('wood'), rare: 'amber', acts: [
        { id: 'main', do: 'Cut wood', skill: 'woodcutting', need: 10, tool: 'axe', gives: 'yield', clip: 'Chop', lost: 'The axe sticks, and the log has rot in the heart.' },
        { id: 'kindling', do: 'Gather kindling', skill: 'foraging', need: 7, gives: { thing: 'wood', n: 1 }, clip: 'Gather', won: 'An armful of dry branches: a fire’s worth.', lost: 'Everything on the ground is wet through.' },
        { id: 'bark', do: 'Peel bark', skill: 'crafting', need: 9, gives: { thing: 'bark', n: 2 }, clip: 'Craft', won: 'It comes away in long curls.', lost: 'It crumbles in your fingers.' } ] },
    scrap: { name: 'A buried machine', thing: 'scrap', yields: yieldsOf('scrap'), rare: 'core', acts: [
        { id: 'main', do: 'Dig for scrap', skill: 'salvage', need: 12, gives: 'yield', clip: 'Dig', lost: 'Rust, and more rust under it.' },
        { id: 'pry', do: 'Pry off a panel', skill: 'strongarm', need: 14, gives: { thing: 'glass', n: 1 }, clip: 'Chop', won: 'The panel shrieks and lets go. Behind it, a pane of glass without a scratch.', lost: 'It does not give. It was built to outlast you.' },
        { id: 'listen', after: 3, far: "With an ear to the casing: something in there ticks, now and then. Old machines settle, like old houses.", sign: 'here', do: 'Listen to it', skill: 'lore', need: 13, tells: true, mark: 'machine.heard', fx: 'cleared', clip: 'Idle', won: 'With an ear to the casing: a tick, a long gap, a tick. It is counting. It has been counting since the Quiet.', lost: 'Wind in a hollow thing.' },
        { id: 'horn', sign: 'here', do: 'Put the ear trumpet to it', sure: true, tool: 'earhorn', tells: true, mark: 'machine.heard', clip: 'Idle', won: 'Through the trumpet it is as plain as a clock: a tick, a long gap, a tick. You count the gaps against your own pulse. Each is a little longer than the last. It is counting down — and it has not many numbers left.' } ] },
    // Outside the village: where something came down in the hills, a night before the Quiet.
    crater: { name: 'The crater', thing: 'flint', yields: ['flint', 'tektite', 'skyiron'], rare: 'starseed', acts: [
        { id: 'main', do: 'Sift the black glass', skill: 'salvage', need: 11, gives: 'yield', clip: 'Dig', lost: 'Slag and cinders. Your hands are black to the wrist.' },
        { id: 'chip', do: 'Chip at the stone', skill: 'strongarm', need: 15, gives: { thing: 'skyiron', n: 1 }, clip: 'Chop', won: 'A flake the size of a thumb rings off it. It is heavier than your whole hand.', lost: 'It rings like a bell, and keeps every grain of itself.' },
        { id: 'hand', after: 3, far: "A stone, warm on one side, as stones are that have had the sun. The black glass round it crunches underfoot.", sign: 'send', do: 'Put your hand on it', skill: 'lore', need: 13, tells: true, fx: 'humming', mark: 'crater.touched', clip: 'Idle', won: 'It is warm. Under the warmth something goes on and off, very slowly — the same count as the machine in the field. This did not fall. It was sent.', lost: 'A stone, warm on one side. You feel a little foolish.' },
        { id: 'horn', sign: 'send', do: 'Put the ear trumpet to the stone', sure: true, tool: 'earhorn', tells: true, fx: 'humming', mark: 'crater.touched', clip: 'Idle', won: 'The same beat as the machine in the field: tick, gap, tick. But here every gap is a hair shorter than the last. It is counting up. The stone is warm against the rim of the trumpet, and for a moment you are quite sure it has noticed being listened to.' },
        { id: 'pocket', do: 'Pick up a handful of the black glass', sure: true, gives: { thing: 'tektite', n: 1 }, clip: 'Gather', won: 'It lies all round the stone in drops and splinters, as if something had been poured. You take the piece that looks most like it meant to be a shape.' },
        { id: 'sing', after: 3, far: "Under a full moon the whole bowl shines like a plate. If there is a sound, it is lower than you can hear. You stay longer than you meant to.", sign: 'after', do: 'Listen to it sing', sure: true, when: 'full', tells: true, fx: 'humming', mark: 'crater.sung', clip: 'Idle', won: 'Under a full moon it is not quiet at all: one long note, lower than hearing. And from its hill, across the whole dark valley, the Lantern answers — once.' } ] },
    // The Lantern on its hill: Orrery's last relay, dark since the Quiet.
    relay: { name: 'The Lantern', thing: 'wire', yields: ['wire', 'circuit', 'cell'], rare: 'relay', acts: [
        { id: 'main', do: 'Search the foot of the tower', skill: 'salvage', need: 13, gives: 'yield', clip: 'Dig', lost: 'Cable, cut clean, every end of it. Somebody was thorough.' },
        { id: 'climb', after: 3, far: "You get a third of the way up before the mast makes it clear how much of it there is. From here: the village, small, and the hills. Whatever is at the top has been dark a long time.", sign: 'light', do: 'Climb the mast to the lamp room', skill: 'strongarm', need: 14, tells: true, fx: 'cleared', mark: 'lantern.climbed', clip: 'Idle', won: 'The lamp room. Where the lens should hang there are four empty brackets, and four screws lying on the floor in a row, where somebody set them down. Nothing is broken. From up here: the village, small; the crater, a black eye in the hills; and far off Orrery, every window dark but one — and that one is not where it was last night.', lost: 'Half-way up a rung turns in your hand. You come down slower than you went up.' },
        { id: 'ladder', after: 3, sign: 'light', do: 'Go up by the service ladder, in gloves', sure: true, tool: 'gloves', tells: true, fx: 'cleared', mark: 'lantern.climbed', clip: 'Idle', won: 'The rungs are cable-thin, and cold enough to keep a little of whoever touches them. In gloves it is only a long climb. Where the lens should hang there are four empty brackets, and four screws lying on the floor in a row, where somebody set them down. Nothing is broken. From up here: the village, small; the crater, a black eye in the hills; and far off Orrery, every window dark but one — and that one is not where it was last night.' },
        { id: 'plate', after: 2, far: "Brass, bolted to the door, gone green at the edges. Columns of small cutting: names, perhaps, with a number against each. The door has not been opened in a long time.", sign: 'count', do: 'Read the brass plate on the door', sure: true, tells: true, mark: 'lantern.read', clip: 'Idle', won: 'Brass, bolted to the door: names in columns, a number against each. Every number is thirty, or less. Yours is the last. The brass around it is not new — but the cutting is: its edges are still bright. Near the top, one whole line has been filed away, down to the bolts. Over the column of numbers stands a sign that is not a letter.' },
        { id: 'closer', after: 2, sign: 'name', do: 'Look closer at the filed line', skill: 'lore', need: 12, mark: 'brass.w', clip: 'Idle', won: 'Filed, and not once: scratches over scratches, some bright, some gone green. Under them the first letter is still there, if you let the light come from the side. A W.', lost: 'File marks. Somebody leaned into it.' },
        { id: 'watch', after: 3, far: "The lamp is dark. You watch it anyway. The moon is very bright, and the hill is very quiet.", sign: 'watcher', do: 'Watch the lamp', sure: true, when: 'full', tells: true, mark: 'lantern.lit', clip: 'SitBench', won: 'The lamp is dark, as it has been since the Quiet. You watch it anyway. Then, once, for less than a second, it is not dark.' } ] },
    // The Old Stones: a standing stone at the foot of each crag (village.js CRAGS), cut all over with signs.
    stones: { name: 'A standing stone', thing: 'flint', yields: ['pebble', 'flint', 'fossil'], acts: [
        { id: 'main', after: 2, far: "Cuts in the stone, as deep as a knuckle, in rows. Older than the lane, by the lichen. Your finger follows one round and comes away cold.", do: 'Trace a sign with a finger', sure: true, sign: true, clip: 'Idle', won: 'The cuts are as deep as a knuckle, and older than anything else you have touched here. You follow one round until your hand knows it.' },
        { id: 'study', after: 2, do: 'Study how the signs stand together', skill: 'lore', need: 13, sign: true, tells: true, fx: 'cleared', clip: 'Idle', won: 'They are not pictures. They stand in rows, and the rows repeat with one sign changed — like a thing being explained slowly, to somebody who was expected.', lost: 'Rows of cuts. Lichen has had its own ideas about half of them.' },
        { id: 'foot', do: 'Search round its foot', skill: 'foraging', need: 9, gives: 'yield', clip: 'Gather', lost: 'Moss, and a beetle that resents you.' } ] },
    // The monoliths (village.js MONOLITHS): each with one row of signs, read together like everything else that is written.
    monolith: { name: 'A black monolith', thing: 'flint', yields: [], acts: [
        { id: 'main', after: 2, far: 'A slab of black stone, taller than you, standing where nobody would stand a stone. One face has a row of marks cut into it. Moss grows on everything else out here. It does not grow on this.', do: 'Look at what is cut into it', sure: true, sign: 'row', visits: true, clip: 'Idle', won: 'Three signs in a row, cut as clean as if it had been done this morning — and there is no telling what morning that was. You copy the row down. It is in your archive.' },
        { id: 'touch', after: 3, do: 'Put a hand flat on it', skill: 'lore', need: 12, tells: true, fx: 'humming', clip: 'Idle', won: 'Cold, as deep as you can feel. Then, once, not. Somewhere on the far side of the valley something answers — and it is not an echo, because it comes first.', lost: 'Cold stone. Your hand leaves no print on it at all.' } ] },
    // What people have put down themselves (placing.js): some of it does something for whoever comes by.
    firering: { name: 'A fire', thing: 'wood', yields: [], acts: [
        { id: 'main', do: 'Sit by the fire', sure: true, fx: 'fireside', clip: 'SitBench', won: 'You sit until your knees are hot and your back is cold. Whatever you cook next will be the better for it.' },
        { id: 'stare', after: 3, far: "It is a fire. It is a very good fire.", sign: 'before', do: 'Stare into it', skill: 'lore', need: 12, tells: true, clip: 'SitBench', won: 'A long time passes. When you look up you are remembering something, clearly — and it is not a thing that happened to you.', lost: 'It is a fire. It is a very good fire.' } ] },
    // FAR PAST THE HILLS (Mikko 1.12.2026: "Löytöretket … far past the hills, something is still turning"): at the far edges
    // of the country, three wheels of black brass, each sunk to its axle in a hill — and turning, together (main.js TURNING).
    gear: { name: 'A turning wheel', thing: 'skyiron', yields: ['skyiron', 'wire'], acts: [
        { id: 'main', do: 'Watch it turn', sure: true, tells: true, mark: 'turning.seen', clip: 'Idle', won: 'A wheel of black brass taller than a house, sunk to its axle in the hill — and turning. A tooth comes up out of the grass every few breaths, and another goes down. There is no water here, and no wind. It turns anyway.' },
        { id: 'teeth', do: 'Count its teeth', skill: 'lore', need: 12, tells: true, mark: 'turning.counted', clip: 'Idle', won: 'Ninety teeth — and one gap where a tooth should be, coming up out of the earth once a turn. Every wheel you have seen has the same gap, at the same moment. Something is waiting for it to come round.', lost: 'You lose count at forty. It does not.' },
        { id: 'scrape', do: 'Scrape at the brass', skill: 'salvage', need: 13, gives: { thing: 'skyiron', n: 1 }, clip: 'Dig', won: 'A curl of metal comes away under the flint. It is warm, and far heavier than it looks.', lost: 'The flint skates off it. Not a mark.' },
        { id: 'ear', do: 'Lay your ear to the axle', skill: 'lore', need: 14, tells: true, fx: 'humming', mark: 'turning.heard', clip: 'Idle', won: 'Down in the hill, under the grinding, something else is turning too: bigger, slower, further off. All the wheels turn with it. Far past the hills, something is being wound — and it is nearly wound.', lost: 'Grinding, and the cold of the hill. Nothing else.' } ] },
    rack: { name: 'A drying rack', thing: 'leather', yields: [], acts: [
        { id: 'main', do: 'Tan a pelt (a pelt, and bark)', skill: 'crafting', need: 8, takes: { pelt: 1, bark: 1 }, often: true, gives: { thing: 'leather', n: 1 }, clip: 'Craft', won: 'Scraped, stretched, rubbed with bark-water, and left to the wind. It comes off the frame as leather.', lost: 'It tears at the edge. You will want to start it again, more gently.' },
        { id: 'scrape', do: 'Scrape the frame clean', sure: true, clip: 'Craft', won: 'An hour with a flint, and the poles come up pale again. The next hide will take the bark better for it.' } ] },
    planter: { name: 'A planter', thing: 'nettles', yields: yieldsOf('herb'), acts: [
        { id: 'main', do: 'Pick what has come up', skill: 'foraging', need: 7, gives: 'yield', clip: 'Gather', lost: 'Not ready. A day more.' },
        { id: 'tend', do: 'Tend it', sure: true, fx: 'rested', clip: 'Gather', won: 'You pull three weeds and move a snail to somebody else’s planter. It is the best ten minutes of the day.' } ] },
    benchkit: { name: 'A bench', thing: 'wood', yields: [], acts: [
        { id: 'main', do: 'Sit a while', sure: true, fx: 'rested', clip: 'SitBench', won: 'Somebody carried this here and set it down facing just this way. They were right.' },
        { id: 'watch', do: 'Watch who goes by', skill: 'persuasion', need: 9, fx: 'cleared', clip: 'SitBench', won: 'Three people, one dog that belongs to nobody, and Hollis, twice. You know a little more about all of them.', lost: 'Nobody goes by.' } ] },
    lamppost: { name: 'A lamp post', thing: 'moth', yields: [], acts: [
        { id: 'main', do: 'Catch what comes to the light', skill: 'foraging', need: 10, when: 'night', gives: 'yield', from: ['moth', 'firefly', 'lunamoth'], clip: 'Gather', lost: 'They are quicker than they look, and you are louder than you think.' },
        { id: 'read', do: 'Stand in its light', sure: true, when: 'night', fx: 'cleared', clip: 'Idle', won: 'A circle of cold light, and the dark standing all round it at a polite distance. You think very clearly here.' } ] },
};
// What a place gives for a throw that did it by so much (over: total − need), the die deciding among equals.
// sky: the hour, moon and weather it is done under (sky.js) — what is bound to another is not there (null: all is);
// from: the act's own list, when it has one.
export function yieldOf(kind, over, die, sky = null, from = null) {
    const g = GROWS[kind], list = from ?? g.yields, tier = over >= 8 ? 3 : over >= 4 ? 2 : 1, there = (id) => !sky || !THINGS[id].when || !!sky[THINGS[id].when];
    for (let t = tier; t >= 1; t--) { const of = list.filter(id => THINGS[id].tier === t && there(id)); if (of.length) return of[die % of.length]; }
    for (const id of list) if (there(id)) return id;   // (nothing at or under the tier: whatever of it is there at all)
    return null;
}
