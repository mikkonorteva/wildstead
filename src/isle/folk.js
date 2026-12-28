// The people of the home island, and the small things there are to do on it — words and rules only.
//
// WHO THEY ARE HERE: Fresh Start, a cheerful company, has settled a few people on an island each of them won. Nobody
// is in a hurry. The ferry is cancelled today; its ticket costs a little more than one has (fareOf) — always. Nobody
// remarks on it. What the company is for is nowhere said, here or in the code's words: it is only ever very pleased.
// Nothing odd is ever pointed out: it is there for whoever notices.
//
//   islanders(folk)   the village's people (npcs.js) as they are here: the same faces, voices and goods, another life
//   CHATS             what they say to each other
//   QUESTS, WAIT      their errands (quests.js has the shape), SIDES: the things nobody sets one (sides.js)
//   fareOf(coins)     what the ferry costs somebody with so many coins
//   ferryOf(now)      why it does not go today: a reason a day, the same for everyone
import { TROPHIES, earned } from './trophies.js';
import { THINGS, coinsOf } from '../sheet.js';
import { MORE } from './homestory.js';
import { clive, withClive } from './clive.js';

const carried = (s, tag) => Object.entries(s.goods).reduce((n, [id, k]) => n + (THINGS[id]?.tags.includes(tag) ? k : 0), 0);
const mark = (...names) => (s) => names.every(n => !!s.marks[n]);
const any = (...names) => (s) => names.some(n => !!s.marks[n]);
const back = (label = 'I see.') => [{ label, to: 'start' }];

export const fareOf = (coins) => (Math.floor(Math.max(0, coins) / 10) + 2) * 10 - 1;   // (nine to nineteen more than one has)
const REASONS = ['A little wind. Better safe than sorry!', 'The captain has a birthday. Many happy returns!', 'The sea is being cleaned.', 'Fog is expected. It may not come, but we are ready for it.', 'The ferry is being painted. You will love the colour.', 'So few passengers today. Why not stay in?', 'A seal is asleep on the gangway. We have not the heart.', 'It is such a lovely day here. Where would you go?'];
export const ferryOf = (now = Date.now()) => REASONS[Math.floor((now / 3600000 + 2) / 24) % REASONS.length];   // (a day by the island's clock: sky.js)

const HERE = {
    wren: {
        day: [[6.5, 'lane.30'], [9, 'bench.1'], [12, 'lane.60'], [13, 'bench.2'], [17, 'store.b'], [19, 'bench.0'], [22.5, 'home.wren']],
        barks: {
            any: ['Buns! Still warm, most of them.', 'What a lovely morning to start afresh.', 'The hedges are full this year. They are full every year.', 'If you catch a fish, I will buy it. If you catch two, come to supper.', 'Have you hung your curtains yet?'],
            night: ['Listen to that. Nothing at all.', 'I like to see the windows lit.'],
        },
        talk: {
            start: {
                say: (s, c) => (c.first ? 'You are the new one! Welcome, welcome. I am Wren, I keep the shop. Did they tell you that you won? Everybody here won. Put your house wherever you like the view, and take all the time you want about it.'
                    : s.marks['q.sweet'] && !s.marks['settle.wren'] ? 'Any luck with the berries? No hurry. They are not going anywhere, and neither am I.'
                        : (s.folk.wren?.liking ?? 0) > 0 ? 'There you are! Sit down a minute. The buns are cooling.' : 'Good to see you. Is the house coming along?'),
                options: [
                    { label: 'Is there anything I can do for you?', to: 'sweet', if: (s) => !s.marks['q.sweet'] && !s.marks['settle.wren'], gives: { marks: ['q.sweet'] } },
                    { label: 'Here: berries for your buns.', to: 'sweetdone', if: (s) => !s.marks['settle.wren'] && carried(s, 'berry') >= 4, gives: { takeTag: { tag: 'berry', n: 4 }, goods: { bun: 2 }, marks: ['q.sweet', 'settle.wren'], liking: 1 } },
                    { label: 'The ice I brought home won’t melt.', to: 'ice', if: mark('cur.pond') },
                    { label: 'Where is a good place for a house?', to: 'where' },
                    { label: 'What does one do here all day?', to: 'day' },
                    { label: 'What did you win, Wren?', to: 'won' },
                    { label: 'Goodbye.', to: null },
                ],
            },
            ice: { say: 'Oh, you found the pond! My mother used to put a piece in with the butter. I still have her piece. I still have her butter, too.', options: back('I’ll take a bun instead.') },
            sweet: { say: 'Since you ask! I would love some berries for the buns. Four handfuls, any kind. The bushes are along the paths and by the streams. The first two buns are yours, of course.', options: back('I will have a look.') },
            sweetdone: { say: 'Oh, these are lovely. And you left some for the birds, I can tell. Here, two, straight from the tin. Mind, they are hot.', options: back('Thank you, Wren.') },
            where: { say: 'By the pond, if you like blossom. Up on the hill, if you like weather. By the beach you hear the sea all night, and some people find that restful. You can always move it. Nobody has ever minded.', options: back('I will walk around a bit first.') },
            day: { say: 'Whatever you like! Dig a bed, plant something, catch something, burn something in a pan. Hollis goes round the paths. Juno minds the ferry. I bake. In the evening we sit down and say what a nice day it was. It always is.', options: back('That sounds nice.') },
            won: { say: 'All this! A house, a shop, the sea. There was a letter. I do not remember sending in for it, but I must have, mustn’t I? One does not win a thing one never asked for.', options: back('I suppose not.') },
        },
    },
    hollis: {
        role: 'the neighbour',
        day: [['round', ['lane.10', 'lane.50', 'bench.3', 'lane.90', 'lane.50', 'bench.4'], 6, 20.9, 1 / 3], [21, 'bench.0b'], [23, 'home.hollis']],
        barks: {
            any: ['Round the island and back. Keeps the knees honest.', 'Good soil here. You could plant a boot.', 'I had a different boat in mind, when they said island.', 'The tide goes out a long way, some days.', 'Lovely weather. Again.'],
            night: ['Count the lights out there. Go on. I get none.', 'You can hear the stream from here, if you hold your breath.'],
        },
        talk: {
            start: {
                say: (s, c) => (c.first ? 'Hollis. Next door, wherever you end up building. It is a small island: everybody is next door. If you want a hand with anything, I am the one walking past.'
                    : s.marks['q.wood'] && !s.marks['settle.hollis'] ? 'Found any wood? Dry stuff. The wet only sulks.'
                        : (s.folk.hollis?.liking ?? 0) > 0 ? 'Neighbour! Walk with me a bit.' : 'Morning. Or whatever it is.'),
                options: [
                    { label: 'Can I help you with anything?', to: 'wood', if: (s) => !s.marks['q.wood'] && !s.marks['settle.hollis'], gives: { marks: ['q.wood'] } },
                    { label: 'I brought you firewood.', to: 'wooddone', if: (s) => !s.marks['settle.hollis'] && carried(s, 'wood') >= 3, gives: { takeTag: { tag: 'wood', n: 3 }, goods: { torch: 1 }, marks: ['q.wood', 'settle.hollis'], liking: 1 } },
                    { label: 'Do you know this little tree?', to: 'tree', if: mark('cur.years') },
                    { label: 'How long have you been here?', to: 'long' },
                    { label: 'What is the best spot on the island?', to: 'spot' },
                    { label: 'Goodbye.', to: null },
                ],
            },
            tree: { say: 'I made the pot. Turn the key till the leaves go red. That was the year I came here. A good year for apples.', options: back('I’ll try it.') },
            wood: { say: 'If you are passing the wood on the cape, three armfuls of the dry stuff would see me through. My stove eats more than I do. I will give you a torch for it. I make them myself, and they mostly work.', options: back('Three armfuls. All right.') },
            wooddone: { say: 'Look at that, and stacked and all. You are a proper neighbour. Here is the torch. Come and sit by the stove when the evenings turn cold. They do not, much, but come anyway.', options: back('I will.') },
            long: { say: 'Oh, a while. I came on the ferry, same as you. I remember the ferry very well. Blue. …Or green. Anyway, I planted that cherry when I got here, and look at the size of it.', options: back('That is a big cherry.') },
            spot: { say: 'Up on the hill, first thing. You see all the way round. It is a good exercise: you walk up, you look for something, and then there is breakfast.', options: back('I will go up and look.') },
        },
    },
    juno: {
        role: 'the ferry clerk',
        day: [[6, 'store'], [10, 'lane.60'], [11, 'store'], [15, 'lane.90'], [16, 'store'], [23, 'home.juno']],
        barks: {
            any: ['No ferry today! Tomorrow looks very good.', 'Tools, seeds, tickets. Mostly tools.', 'Please do not feed the timetable.', 'Every day is a fresh start.', 'If you need a spade, I have a spade.'],
            night: ['The office is closed. I am just standing here.', 'Somebody has to mind the lamp.'],
        },
        talk: {
            start: {
                say: (s, c) => (c.first ? 'Welcome to your fresh start! I am Juno. Ferries, tickets, tools. If you are missing a spade or an axe, I am the one to ask. If you are missing anything else, give it a day or two.'
                    : s.marks['q.junk'] && !s.marks['settle.juno'] ? 'Any scrap? The sea brings it in. The sea is very generous.' : 'Hello again! All well with the house?'),
                options: [
                    { label: 'When does the ferry leave?', to: 'ferry' },
                    { label: 'I brought the radio back.', to: 'radio', if: mark('code.numbers') },
                    { label: 'I have every one of them. Is this my ticket?', to: 'ticket', if: s => earned(s.marks).length === TROPHIES.length },
                    { label: 'How much is a ticket?', to: 'fare' },
                    { label: 'Do you need a hand with something?', to: 'junk', if: (s) => !s.marks['q.junk'] && !s.marks['settle.juno'], gives: { marks: ['q.junk'] } },
                    { label: 'Here is some scrap for you.', to: 'junkdone', if: (s) => !s.marks['settle.juno'] && carried(s, 'scrap') >= 2, gives: { takeTag: { tag: 'scrap', n: 2 }, coins: 12, marks: ['q.junk', 'settle.juno'], liking: 1 } },
                    { label: 'Goodbye.', to: null },
                ],
            },
            ferry: { say: (s, c) => `Not today, I am afraid. ${ferryOf(c.now)} Tomorrow looks very good, though.`, options: back('Tomorrow, then.') },
            radio: { say: 'The harbour office! If you get me on there, do say hello. I’m always here when I’m on the radio. I miss hearing myself.', options: back() },
            ticket: { say: 'Oh, how lovely. You kept it! See that little punch mark? That’s the day you arrived. I’m so glad you could come.', options: back('Thank you, Juno.') },
            fare: { say: (s) => `${fareOf(coinsOf(s))} coins, one way. …Oh, you are a little short! Never mind. It is nice here, isn’t it?`, options: [{ label: 'It is.', to: 'start' }, { label: 'I will save up.', to: 'save' }] },
            save: { say: 'That is the spirit! The price does go up a little now and then. Everything does. You would not want to miss the cherries, anyway.', options: back('No, I suppose not.') },
            junk: { say: 'Bits of metal wash up on the shore, and I like the beach tidy. Bring me two and I will pay you for the trouble. If one of them has writing on it, you need not read it. It is only old writing.', options: back('I will keep an eye out.') },
            junkdone: { say: 'Splendid! Straight into the box. Twelve coins, with our thanks. The beach looks so much better already.', options: back('Glad to help.') },
        },
    },
    tamsin: {
        day: [[6.5, 'stall'], [22.5, 'home.tamsin']],
        barks: {
            any: ['Chairs! Lamps! A bed you will not want to get out of!', 'A house is four walls until you put a rug in it.', 'Measure your room before you buy. Nobody does.', 'This week I have something odd. I always have something odd.', 'Move it about until it feels like yours. That is the whole trick.'],
            night: ['A lamp in the window. That is all a house needs.', 'Everything looks better by candlelight. Even the prices.'],
        },
        whence: { say: 'It comes in on the ferry. …Well, it comes. I open up in the morning, and there it all is, dusted. I never ask. You do not ask a gift where it has been.', options: back('Very handy.') },
    },
};
// What the story of the ornament has them say (homestory.js), after what they say anyway: the answers already there keep their numbers (npcs.js).
const added = (talk, more) => (more ? { ...talk, ...more.nodes, start: { ...talk.start, options: [...talk.start.options, ...more.options] } } : talk);
export const islanders = (folk, rounds) => [...folk.map((f) => {
    const { whence, day, ...h } = HERE[f.id] ?? {};
    return { ...f, ...h, ...(day ? { day: day.flatMap(d => (d[0] === 'round' ? rounds(...d.slice(1)) : [d])) } : {}), talk: withClive(f.id, added(h.talk ?? { ...f.talk, ...(whence ? { whence } : {}) }, MORE[f.id])) };
}), clive(rounds)];

export const CHATS = [
    { of: ['wren', 'hollis'], lines: [['hollis', 'Nice day.'], ['wren', 'Isn’t it?'], ['hollis', 'Nicer than the last one?'], ['wren', 'The same, I think. Exactly the same.'], ['hollis', 'Well. That is nice too.'], ['wren', 'Have a bun, Hollis.']] },
    { of: ['wren', 'juno'], lines: [['wren', 'Did my flour come?'], ['juno', 'Tomorrow! Tomorrow looks very good.'], ['wren', 'It was there this morning, actually. By the door.'], ['juno', 'There you are, then!'], ['wren', 'But the ferry…'], ['juno', 'What lovely buns.']] },
];

export const WAIT = { do: 'Nothing presses. It is your island too.', where: 'Plant something, catch something, move the furniture about. Sit on a bench when the sun goes down.' };
export const QUESTS = [
    {
        id: 'sweet', name: 'Something sweet', from: 'wren', begun: any('q.sweet', 'settle.wren'),
        lead: { do: 'Say hello to Wren, who keeps the shop.', where: 'She is about on the paths by day, and on a bench in the evening.', at: 'wren' },
        about: 'Wren bakes, and would love four handfuls of berries. Any kind.',
        steps: [
            { id: 'pick', do: 'Pick four handfuls of berries.', where: 'Bushes grow along the paths and by the streams.', done: (s) => carried(s, 'berry') >= 4 || !!s.marks['settle.wren'], note: 'A pocketful, and purple fingers.' },
            { id: 'bring', do: 'Bring the berries to Wren.', where: 'On the paths by day, on a bench in the evening.', at: 'wren', done: mark('settle.wren'), note: 'The buns were still warm.' },
        ],
        after: 'Somebody here has baked for you.',
    },
    {
        id: 'wood', name: 'A neighbour’s stove', from: 'hollis', begun: any('q.wood', 'settle.hollis'),
        lead: { do: 'Say hello to Hollis, your neighbour.', where: 'He walks round the island all day long.', at: 'hollis' },
        about: 'Hollis has a stove that eats more than he does. Three armfuls of dry wood, and a torch for your trouble.',
        steps: [
            { id: 'gather', do: 'Gather three armfuls of wood.', where: 'Dead trees stand in the wood on the cape, and a few elsewhere. Kindling wants no axe.', done: (s) => carried(s, 'wood') >= 3 || !!s.marks['settle.hollis'], note: 'Dry, and light to carry.' },
            { id: 'bring', do: 'Bring the wood to Hollis.', where: 'Somewhere along the path, or on the bench by the pier after dark.', at: 'hollis', done: mark('settle.hollis'), note: 'He stacked it twice, to get it right.' },
        ],
        after: 'There is a place by a stove for you.',
    },
    {
        id: 'junk', name: 'A tidy beach', from: 'juno', begun: any('q.junk', 'settle.juno'),
        lead: { do: 'Ask Juno about the ferry.', where: 'By the board at the pier, nearly always.', at: 'juno' },
        about: 'Bits of metal wash up on the shore. Juno likes the beach tidy, and pays for two of them.',
        steps: [
            { id: 'find', do: 'Find two pieces of scrap.', where: 'Along the shore. The sea brings it in.', done: (s) => carried(s, 'scrap') >= 2 || !!s.marks['settle.juno'], note: 'One of them had writing on it.' },
            { id: 'bring', do: 'Bring them to Juno.', where: 'By the board at the pier.', at: 'juno', done: mark('settle.juno'), note: 'Straight into the box, without a look.' },
        ],
        after: 'The beach is tidy. By morning it will want doing again.',
    },
];
// In the order one is told of them, when they are level; ids are the marks' (side.<id>), some of them sides.js' own.
export const SIDES = [
    { id: 'roof', name: 'A place of your own', about: 'You may put your house anywhere on the island.',
        steps: [{ id: 'build', do: 'Choose a place, and build your house.', where: 'Press Build a house, and point at the ground you like best. You can move it later.', done: mark('did.house'), note: 'Four walls, and a door that is yours.' }],
        gives: { coins: 15, things: { bun: 1 } }, after: 'You live here now.' },
    { id: 'round', name: 'Round the island', about: 'It does not take long, and it is all worth seeing.',
        steps: [
            { id: 'bridge', do: 'Cross one of the bridges.', where: 'The path goes over both streams.', done: mark('did.bridge'), note: 'Small fish, going the other way.' },
            { id: 'hill', do: 'Go up the hill and look around.', where: 'At the north end. It is steepest from the sea.', done: mark('did.hill'), note: 'Sea, all the way round. Nothing else at all.' },
        ], gives: { coins: 10 }, after: 'You know your way about.' },
    { id: 'bed', name: 'Something growing', about: 'Anything will grow here, given a hoe and somebody to mind it.',
        steps: [
            { id: 'till', do: 'Till a bed.', where: 'With a hoe in hand, on open ground near your house. Juno sells hoes.', done: mark('did.till'), note: 'A square of turned earth.' },
            { id: 'sow', do: 'Sow something in it.', where: 'Click the bed. Wren sells radishes, turnips and beans.', done: mark('did.sow'), note: 'In it goes.' },
            { id: 'reap', do: 'Bring in what has grown.', where: 'It takes its time. A ripe bed says so when you point at it.', done: mark('did.reap'), note: 'More came out than went in.' },
        ], gives: { coins: 10, things: { beans: 3 } }, after: 'You have eaten something you grew.' },
    { id: 'fish', name: 'Something on the line', about: 'There are fish in the pond, in the streams and in the sea.',
        steps: [{ id: 'first', do: 'Catch a fish.', where: 'With a rod, by any water. Wren sells rods.', done: (s) => s.found.some(id => THINGS[id]?.tags.includes('fish')), note: 'It looked as surprised as you were.' }],
        gives: { coins: 12 }, after: 'Supper, or a friend for a cat.' },
    { id: 'sleep', name: 'A night’s sleep', about: 'The first night in a new house.',
        steps: [{ id: 'rest', do: 'Rest in your bed.', where: 'In your own house. Tamsin sells beds, if yours will not do.', done: mark('did.rest'), note: 'You slept very well. Everyone does here.' }],
        gives: { coins: 5, things: { bun: 1 } }, after: 'Rested, the hands are surer.' },
    { id: 'stray', name: 'Somebody at your heel', about: 'There is a dog asleep by Tamsin’s stall, and a cat or two about. Nobody owns them.',
        steps: [{ id: 'feed', do: 'Win one of them over.', where: 'A dog wants meat, fish or a bun; a cat wants fish.', done: mark('did.adopt'), note: 'It followed you home.' }],
        gives: { coins: 8, things: { bun: 2 } }, after: 'Somebody waits for you now.' },
    { id: 'pot', name: 'Something hot', about: 'A raw turnip is a hard thing to love.',
        steps: [{ id: 'cook', do: 'Cook a few meals.', where: 'Bag → Make. A fire helps.', done: (s) => (s.xp.cooking || 0) >= 5, note: 'Nobody was ill.' }],
        gives: { coins: 8, things: { mint: 2 } }, after: 'You can make a supper out of what is there.' },
];
