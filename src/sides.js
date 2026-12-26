// Things to do about the place (Mikko 29.11.2026: "pitäisi saada sidequesteja, esim oman pellon tekemisestä,
// kalastuksesta … ja muutenkin kaikenmaailman sidequesteja"): small errands nobody sets one — a bed dug and sown, a
// fish caught, the river crossed, a ruin gone through, a night slept — each a step or two, each with something for
// it at the end. They are in the journal under their own heading, and the one nearest done is what the journal says
// to do when nothing of the story presses.
// As the quests are (quests.js), nothing of them is kept by itself: each is read off the sheet — what one has
// learnt (xp), found, and done (marks: `did.…`, set when the thing happens: main.js worldMarks, sheet.js rest).
// What one is given for one is given once, and that it was given is a mark (`side.<id>`).
//
//   SIDES: [{ id, name, about, steps: [{ id, do, where, done(sheet), note }], gives: { coins?, things?: { id: n } }, after }]
//   sidesOf(sheet)     → [{ side, steps: [{ …step, done, now }], now: the step to take | null, done, paid }]
//   sideNext(sheet)    → the one to be about next: { side, step } (the nearest done of those open) | null
//   rewarded(sheet)    → { sheet: with whatever is owed handed over, got: [{ side, text }] }   (got empty: nothing owed)
//   givesText(gives)   → "12 coins, 3 × beans"
import { THINGS, hand, spend } from './sheet.js';
import { ISLE } from './place.js';
import { SIDES as ISLE_SIDES } from './isle/folk.js';

const mark = (...names) => (s) => names.every(n => !!s.marks[n]);
const learnt = (skill, n) => (s) => (s.xp[skill] || 0) >= n;
const foundOf = (tag) => (s) => s.found.some(id => THINGS[id]?.tags.includes(tag));

export const SIDES = ISLE ? ISLE_SIDES : [
    { id: 'bed', name: 'A bed of your own', about: 'The ground here will grow anything, given a hoe and somebody to mind it.',
        steps: [
            { id: 'till', do: 'Till a bed.', where: 'With a hoe in hand (Tools), on open ground near your house. Juno sells hoes.', done: mark('did.till'), note: 'A square of turned earth. It looks like a promise.' },
            { id: 'sow', do: 'Sow something in it.', where: 'Click the bed: whatever you carry that grows can go in. Wren sells radishes, turnips, beans.', done: mark('did.sow'), note: 'In, and watered by nothing but hope.' },
            { id: 'reap', do: 'Bring in what has grown.', where: 'It takes its time. A ripe bed says so when you point at it.', done: mark('did.reap'), note: 'More came out than went in. That is the whole of farming.' },
        ], gives: { coins: 10, things: { beans: 3 } }, after: 'You have eaten something you grew.' },
    { id: 'beds', name: 'A proper patch', about: 'One bed feeds a mouse. Three feed a person.',
        steps: [{ id: 'three', do: 'Have three beds tilled at once.', where: 'Side by side keeps them easy to mind.', done: mark('did.beds3'), note: 'Three in a row, as straight as you could manage.' }],
        gives: { coins: 12, things: { barley: 3 } }, after: 'From the lane it looks like somebody lives here.' },
    { id: 'fish', name: 'Something on the line', about: 'The pond has perch, and the river has whatever the river has.',
        steps: [
            { id: 'first', do: 'Catch a fish.', where: 'With a rod, at the jetty on the pond. Wren sells rods.', done: foundOf('fish'), note: 'It looked as surprised as you were.' },
            { id: 'more', do: 'Keep at it until it comes easier.', where: 'A few more casts: the hand learns what the head cannot.', done: learnt('fishing', 8), note: 'You have stopped striking too soon.' },
        ], gives: { coins: 12, things: { oil: 1 } }, after: 'You know the pond’s moods a little.' },
    { id: 'wood', name: 'Standing dead', about: 'Winter is a long way off, and the woodpile says so.',
        steps: [{ id: 'cut', do: 'Cut wood until the axe sits right in your hands.', where: 'Deadwood stands past the fences. Anything bigger than kindling wants an axe.', done: learnt('woodcutting', 6), note: 'Split clean, most of it.' }],
        gives: { coins: 8, things: { flint: 1 } }, after: 'You can tell dry wood by the sound of it.' },
    { id: 'roof', name: 'A roof', about: 'Nobody will mind if you take a plot. That is how the lane filled up.',
        steps: [{ id: 'build', do: 'Build a house, or take one that stands empty.', where: 'Any plot along the lane with a FREE PLOT sign by its gate — or Home, at the bottom, shows them all.', done: mark('did.house'), note: 'Four walls, and a door that is yours to shut.' }],
        gives: { coins: 15 }, after: 'You have an address, of a kind.' },
    { id: 'sleep', name: 'A night’s sleep', about: 'A bed is for lying in. Even here.',
        steps: [{ id: 'rest', do: 'Rest in a bed.', where: 'Your own, in your own house — or one in a house nobody has. Click the bed.', done: mark('did.rest'), note: 'You did not dream of the hill. You think.' }],
        gives: { coins: 5, things: { bun: 1 } }, after: 'Rested, the hands are surer. Leave from your bed and you come back the better for it.' },
    { id: 'ruins', name: 'What the old town left', about: 'Out past the fences there is more of Orrery lying about than anyone has counted.',
        steps: [
            { id: 'one', do: 'Come on a ruin out in the country.', where: 'Walk out. A farmhouse, a bus, a camp — they stand in the open, and a glint marks what has not been gone through.', done: mark('did.ruin1'), note: 'Somebody lived here, or stopped here, or meant to come back.' },
            { id: 'five', do: 'Find five of them.', where: 'The map (M) keeps the ones you have found. They lie well apart.', done: mark('did.ruin5'), note: 'Five. Each one somebody’s last ordinary day.' },
        ], gives: { coins: 14, things: { picks: 1 } }, after: 'You have begun to read the country.' },
    { id: 'salvage', name: 'Through the cupboards', about: 'The houses nobody has are full of what nobody took.',
        steps: [{ id: 'six', do: 'Go through what the old houses and the ruins hold, six times.', where: 'Cupboards, drawers, crates, packs. Not in anybody’s own house.', done: learnt('salvage', 6), note: 'You have learnt where people hide things: where everybody does.' }],
        gives: { coins: 8, things: { torch: 1 } }, after: 'You look at a room differently now.' },
    { id: 'wend', name: 'Over the Wend', about: 'The river runs south of the village, and the old town’s bridge still stands on the Southwell path.',
        steps: [
            { id: 'bridge', do: 'Cross the old bridge.', where: 'Out by the south gate and along the path. The river is not waded.', done: mark('did.bridge'), note: 'Concrete, rust, and the water going by underneath as if nothing had happened.' },
            { id: 'south', do: 'Go on to Southwell.', where: 'The path leads to its gate.', done: mark('did.southwell'), note: 'Another lane, other fences, the same hill on the wrong side.' },
        ], gives: { coins: 10 }, after: 'The far bank is country you have walked in.' },
    { id: 'tarn', name: 'Still water', about: 'Juno says there is a lake north of the hill that never has a ripple on it. Juno says a number of things.',
        steps: [{ id: 'find', do: 'Find Mirror Tarn.', where: 'North and a little east, beyond the Lantern’s hill. Half an hour on foot.', done: mark('did.tarn'), note: 'It has ripples. Small ones.' }],
        gives: { coins: 10, things: { quartz: 1 } }, after: 'You have stood at its edge and seen the hill upside down.' },
    { id: 'chart', name: 'The lie of the land', about: 'The map knows only where you have been.',
        steps: [
            { id: 'some', do: 'See forty hectares of the country.', where: 'Walk where the map (M) is dark.', done: mark('did.chart40'), note: 'The dark has drawn back a little.' },
            { id: 'more', do: 'See a hundred and fifty.', where: 'Further. Over the river, round the lakes, up to the other villages.', done: mark('did.chart150'), note: 'You could draw it from memory, nearly.' },
        ], gives: { coins: 20, things: { torch: 1 } }, after: 'You know where you live.' },
    { id: 'hands', name: 'Made, not bought', about: 'Most of what the village has, somebody here made.',
        steps: [{ id: 'make', do: 'Make things until it comes easier.', where: 'Bag → Make: what you can make shows there, and what each wants.', done: learnt('crafting', 6), note: 'The third one was better than the first.' }],
        gives: { coins: 8, things: { wire: 2 } }, after: 'You look at scrap and see what it could be.' },
    { id: 'pot', name: 'Something hot', about: 'A raw turnip is a hard thing to love.',
        steps: [{ id: 'cook', do: 'Cook a few meals.', where: 'Bag → Make. A fire helps: sit by one first.', done: learnt('cooking', 5), note: 'Nobody was ill.' }],
        gives: { coins: 8, things: { mint: 2 } }, after: 'You can make a supper out of what is there.' },
    { id: 'stray', name: 'A friend at the market', about: 'There is always a dog asleep by the stalls at the end of the lane. Nobody owns it. Wren feeds it, when she remembers.',
        steps: [{ id: 'feed', do: 'Win over one of the village’s strays.', where: 'A dog wants meat, fish or a bun; a cat wants fish. Hold it out.', done: mark('did.adopt'), note: 'It followed you home. That is how it works.' }],
        gives: { coins: 8, things: { bun: 2 } }, after: 'Somebody waits for you now.' },
    { id: 'eggs', name: 'Eggs for the pan', about: 'The hens lay wherever they like, and whoever finds the eggs keeps them. Wren pays for them, a little.',
        steps: [{ id: 'egg', do: 'Find an egg.', where: 'Where the hens are, by the houses. One a day, each hen, if you look.', done: mark('did.egg'), note: 'Warm, and slightly accusing.' },
            { id: 'eggs', do: 'Find five.', where: 'They keep laying. You keep looking.', done: mark('did.eggs5'), note: 'Five. You have learnt where they hide them.' }],
        gives: { coins: 10, things: { egg: 2 } }, after: 'The hens know your step now.' },
    { id: 'mouser', name: 'A mouser for Juno', about: 'Juno says something has been at the cables in the store. Something with teeth and a tail.',
        steps: [{ id: 'cat', do: 'Have a cat of your own.', where: 'The village has cats. A cat can be won over with fish — and only with fish.', done: mark('did.cat'), note: 'It sat on Juno’s bench all afternoon. The cables are fine.' }],
        gives: { coins: 12, things: { wire: 2 } }, after: 'Juno has stopped finding teeth marks.' },
    { id: 'stand', name: 'Standing your ground', about: 'The Hollow keep to the woods. The woods are where most things worth having are.',
        steps: [{ id: 'fight', do: 'Come through a fight or two.', where: 'They come for whoever gets near. Have something in your hands first (Weapons).', done: (s) => (s.xp.melee || 0) + (s.xp.aim || 0) >= 4, note: 'Your hands shook afterwards, not during.' }],
        gives: { coins: 12, things: { rounds: 4 } }, after: 'You know now that they go down.' },
];

export function sidesOf(sheet) {
    return SIDES.map((side) => {
        let open = true;
        const steps = side.steps.map((step) => { const done = open && step.done(sheet); if (!done) open = false; return { ...step, done }; });
        const at = steps.findIndex(s => !s.done);
        if (at >= 0) steps[at].now = true;
        return { side, steps, now: at >= 0 ? steps[at] : null, done: at < 0, paid: !!sheet.marks[`side.${side.id}`] };
    });
}
export function sideNext(sheet) {
    const open = sidesOf(sheet).filter(j => !j.done);
    if (!open.length) return null;
    const best = open.sort((a, b) => b.steps.filter(s => s.done).length / b.steps.length - a.steps.filter(s => s.done).length / a.steps.length)[0];
    return { side: best.side, step: best.now };
}
export const givesText = (gives) => [gives.coins ? `${gives.coins} coins` : null, ...Object.entries(gives.things ?? {}).map(([id, n]) => (n > 1 ? `${n} × ` : '') + THINGS[id].name.replace(/^An? /, '').toLowerCase())].filter(Boolean).join(', ');
export function rewarded(sheet) {
    const owed = sidesOf(sheet).filter(j => j.done && !j.paid);
    if (!owed.length) return { sheet, got: [] };
    const next = JSON.parse(JSON.stringify(sheet)), got = [];
    for (const { side } of owed) {
        next.marks[`side.${side.id}`] = true;
        if (side.gives.coins) spend(next, -side.gives.coins);
        for (const [id, n] of Object.entries(side.gives.things ?? {})) hand(next, id, n);
        got.push({ side, text: givesText(side.gives) });
    }
    return { sheet: next, got };
}
