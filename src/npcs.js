// The people of the village who are not anyone's: who they are, where they are at what hour, what they say, and
// what they buy and sell. All of it is data and rules — nothing here knows about the screen (folk.js puts their
// bodies in the village, character.js their words on the screen).
//
// WHO THEY ARE (the story so far): the village stands on the edge of what was Orrery, a city that ran on one
// network. One night — the Quiet — the network stopped, and the people of the city were gone by morning; nobody
// knows where. The tower on the hill, the Lantern, was its last relay, and is dark. These few stayed, and call
// themselves the Kept: they keep their rounds, they do not seem to grow older, and they do not remember arriving.
// Money is coins (sheet.js): the old city's, and nobody here explains them — there is nothing to explain.
//
// HOW MUCH THEY SAY (known.js): to a newcomer they are a shopkeeper, a man who walks the lane and a mechanic, and what
// they want is berries, firewood and scrap. What the place is they tell someone they know — an errand done for
// them, and days gone by since the first hello (quests.js opensOf). Before that they turn the question, kindly —
// but a question put is remembered ('seen.ask.…'), and whoever keeps asking and looking is told sooner (known.js).
//
// WHERE: each has a day — [[hour, spot], …] by the village's own clock (the same for everyone, wherever they are),
// and walks from one spot to the next when its hour comes, along the lane. Where one is at a moment is worked out
// from the clock alone (whereAt), so everyone sees them in the same place and nothing has to be sent.
//
// WHAT THEY SAY: a talk is nodes — { say, options } — and an option leads to another node, may need something
// (if), may be a throw (check: a skill against what is needed — less for someone they like), and may change things
// (gives: liking, marks, things into the bag or out of it). What they think of one is kept on one's sheet
// (sheet.folk[id]: when first met, and how well liked, −5…5): they remember. Unasked, they say things too (barks),
// and to each other when they are together (CHATS) — by the clock as well, so everyone hears the same.
//
// WHAT THEY TRADE: stock — what they sell; buys — what they take (true: anything with a price), keen — what they
// pay more than most for; likes — what they are glad to be given. In all of these '#wood' is anything of that kind. Haggling is a throw of Trading, good for the day.
// Nobody buys everything, and nobody buys without end: of the same thing, each one sold to the same one today fetches
// less than the one before (GLUT) — by tomorrow they want it again.
import { throwFor, levelOf, AGAIN, THINGS, countOf, hand, spend, pricesOf, deal } from './sheet.js';
import { sameLine } from './isle/odd.js';
import { ISLE } from './place.js';
import { islanders, CHATS as ISLE_CHATS } from './isle/folk.js';
import { CURIOS } from './things.js';

import { hourOf } from './sky.js';
import { standOf, opensOf } from './quests.js';
import { daysKnown } from './known.js';
import { learnRecord, nextRecord } from './relics.js';
export { hourOf };   // the village's clock: hours, 0…24

const rounds = (spots, from, to, every) => { const day = []; for (let h = from, i = 0; h < to; h += every, i++) day.push([h, spots[i % spots.length]]); return day; };
const liked = (s, id) => s.folk[id]?.liking ?? 0;
// Act One (quests.js): when Wren can be pressed about the night of the Quiet — one has seen the lamp room and knows
// what the stone is, and she has not told yet; and when the storehouse key is worth asking her for.
const ready = (s) => !!s.marks['lamp.told'] && !!s.marks['count.iron'] && !s.marks['wren.told'];
const pressed = (s, now) => ready(s) && opensOf('winters', s, now);
const known = (s, id, days, now) => daysKnown(s, id, now) >= days;
// How many one carries of a kind of thing ('berry', 'wood', …) — and so many of them taken, the cheapest first.
export const carriedOf = (sheet, tag) => Object.entries(sheet.goods).reduce((n, [id, k]) => n + (THINGS[id]?.tags.includes(tag) ? k : 0), 0);
function takeOf(sheet, tag, n) {
    const ids = Object.keys(sheet.goods).filter(id => THINGS[id]?.tags.includes(tag)).sort((a, b) => (THINGS[a].price || 0) - (THINGS[b].price || 0));
    for (const id of ids) { const k = Math.min(n, sheet.goods[id] || 0); if (k > 0) { hand(sheet, id, -k); n -= k; } }
}
const wantsKey = (s) => !!s.marks['q.lamp'] && !s.done.store && !s.bag.includes('storekey') && !s.bag.includes('lantern') && !s.marks['lantern.known'];
// Whether a thing is among those named — by its own name, or by a kind it is of ('#kind').
export const among = (list, id) => Array.isArray(list) && list.some(x => x === id || (x[0] === '#' && THINGS[id]?.tags.includes(x.slice(1))));
const keenOn = (npc, id) => { for (const [k, v] of Object.entries(npc.keen ?? {})) if (among([k], id)) return v; return 1; };
// How many of a thing one has sold to someone today, and how much less the next fetches for it (kept on the sheet:
// done['sold.<who>.<thing>'] since when, tried[…] how many).
export const GLUT = { step: 0.1, least: 0.5 };
const soldKey = (npcId, id) => `sold.${npcId}.${id}`;
export const soldTo = (sheet, npcId, id, now = Date.now()) => { const k = soldKey(npcId, id), at = sheet.done[k]; return at && now - at < AGAIN ? sheet.tried[k] || 0 : 0; };
export const glutOf = (sold) => Math.max(GLUT.least, 1 - GLUT.step * sold);
function soldOne(sheet, npcId, id, now) {
    const k = soldKey(npcId, id), n = soldTo(sheet, npcId, id, now);
    for (const old of Object.keys(sheet.done)) if (old.startsWith('sold.') && now - sheet.done[old] >= AGAIN) { delete sheet.done[old]; delete sheet.tried[old]; }   // (yesterday's: forgotten)
    if (!n) sheet.done[k] = now;
    sheet.tried[k] = n + 1;
}
// Who in the village buys a thing at all (for the bag: "Wren buys it") — [names]
export const buyersOf = (id) => (THINGS[id]?.price ? FOLK.filter(f => f.buys && (f.buys === true || among(f.buys, id))).map(f => f.name) : []);

const VILLAGERS = [
    {
        id: 'wren', name: 'Wren', role: 'the shopkeeper', pace: 1.1, voice: { hz: 242, rate: 31 },   // (voice: the note she murmurs at, and how many letters a second — speech.js)
        look: { hair: 6, hairColor: 1, top: 2, topColor: 3, bottom: 3, bottomColor: 15, shoes: 1, shoeColor: 3, sole: 0, acc: 4, accColor: 2, skin: 1, lashes: 1 },
        day: [[0, 'bench.0'], [8, 'lane.30'], [9, 'bench.2'], [12, 'lane.60'], [13, 'bench.4'], [17, 'store.b'], [19, 'bench.0']],
        stock: ['bun', 'oil', 'rod', 'gloves', 'radish', 'turnip', 'beans', 'barley', 'cabbage', 'pumpkin'], buys: ['#food', '#herb', '#insect', '#hide', '#worn'],   // (Mikko 30.11.2026: "pitäisi miettiä mitä voi edes myydä" — a shopkeeper buys what she can sell on: what is eaten, what is worn)
        likes: ['truffle', '#jam'],
        barks: { any: ['Buns, oil, a rod if you fish. Coins only.', 'Eleven winters. Or twelve.', 'A coin is a coin. I do not ask whose face is on it.', 'Whatever you dig up, I will look at it.', 'Dig a pit by my bench and I will sell you the ladder to get out of it.'], night: ['The hill is darker than the sky tonight.', 'Sit, if you are staying up.', 'I do not sell anything that came out of the crater. Do not ask.'] },
        talk: {
            start: {
                say: (s, c) => c.first ? 'A new face! I am Wren. I carry things from door to door: buns, oil, a rod if you fish. Take any house that is standing empty — nobody will mind — and if you have hands, there is always something here to do with them.'
                    : s.marks['wren.told'] ? (standOf(s) === 'dark' ? 'There you are. The file is in the left pocket, if you are going up.' : 'You know the worst of me now, and you still came over. Sit.')
                    : pressed(s, c.now) ? 'You have been up the mast and down in the crater. It shows. Go on, then — ask.'
                    : ready(s) ? 'You have been up the mast and down in the crater. It shows. …Buns?'
                    : opensOf('brass', s, c.now) && !s.marks['q.brass'] ? 'There you are. …Has anyone told you that you are on the ledger? No. Nobody tells anybody anything here. Your name, the same as everyone’s: the hill had you down before you had finished saying hello.'
                    : s.marks['q.sweet'] && !s.marks['settle.wren'] ? 'Berries? Any kind. I am not proud.'
                    : s.done.store ? 'So the storehouse is open. I heard the hinges all the way from here.'
                        : liked(s, 'wren') > 0 ? 'There you are. Sit a while, if you like.' : 'Back again.',
                options: [
                    { label: 'Is there anything I can do for you?', to: 'sweet', if: (s) => !s.marks['q.sweet'] && !s.marks['settle.wren'], gives: { marks: ['q.sweet'] } },
                    { label: 'Here: berries for your buns.', to: 'sweetdone', if: (s) => !s.marks['settle.wren'] && carriedOf(s, 'berry') >= 4, gives: { takeTag: { tag: 'berry', n: 4 }, goods: { bun: 2 }, marks: ['q.sweet', 'settle.wren'], liking: 1 } },
                    { label: 'What ledger?', to: 'ledger', if: (s, now) => !s.marks['q.brass'] && opensOf('brass', s, now), gives: { marks: ['q.brass'] } },
                    { label: 'One line has been filed off the brass plate. Whose name was it?', to: 'filed', if: (s, now) => !!s.marks['lantern.read'] && !s.marks['brass.asked'] && opensOf('brass', s, now), gives: { marks: ['q.brass', 'brass.asked'] } },
                    { label: 'There is a brass plate on the door of the mast, with names on it.', to: 'filedearly', if: (s, now) => !!s.marks['lantern.read'] && !s.marks['brass.asked'] && !opensOf('brass', s, now), gives: { marks: ['seen.ask.plate'] } },
                    { label: 'Hollis wants the lantern from the storehouse. He sent me to ask you for the key.', to: 'keyhollis', if: (s) => wantsKey(s) && liked(s, 'wren') >= 1, gives: { bag: ['storekey'] } },
                    { label: 'Hollis wants the lantern from the storehouse. He sent me to ask you for the key.', to: 'keynot', if: (s) => wantsKey(s) && liked(s, 'wren') < 1 },
                    { label: 'The lens was unscrewed, Wren. And you own a screwdriver.', if: (s, now) => pressed(s, now), check: { skill: 'persuasion', need: 15 }, won: 'tell1', lost: 'notyet' },
                    { label: 'The lens was unscrewed, Wren. And you own a screwdriver.', to: 'toosoon', if: (s, now) => ready(s) && !pressed(s, now), gives: { marks: ['seen.ask.lens'] } },
                    { label: 'You know me by now. Tell me about the night of the Quiet.', to: 'tell1', if: (s, now) => pressed(s, now) && liked(s, 'wren') >= 3 },
                    { label: '(Set the lantern down between you, lit.)', to: 'lit', if: (s, now) => pressed(s, now) && s.bag.includes('lantern') && !!s.marks['lantern.filled'] },
                    { label: '(Fill the lantern with lamp oil, light it, and set it down between you.)', to: 'lit', if: (s, now) => pressed(s, now) && s.bag.includes('lantern') && !s.marks['lantern.filled'] && countOf(s, 'oil') >= 1, gives: { goods: { oil: -1 }, marks: ['lantern.filled'] } },
                    { label: 'Why would you leave it dark?', to: 'dark', if: (s) => !!s.marks['wren.told'] },
                    { label: 'Who lived here before us?', to: 'before' },
                    { label: 'What is in the old storehouse?', to: 'store', if: (s) => !s.done.store },
                    { label: 'That pack looks heavy. Let me take it to the bench for you.', to: 'kind', once: 'carried', gives: { liking: 1 } },
                    { label: 'I found this lantern in the storehouse.', to: 'lantern', if: (s) => s.bag.includes('lantern') && !s.marks['lantern.known'] },
                    { label: 'Whose coins are these?', to: 'coins' },
                    { label: 'How does anyone earn a living here?', to: 'living' },
                    { label: 'Goodbye.', to: null },
                ],
            },
            sweet: { say: 'Since you ask. I bake, the hedges are full, and my knees have opinions about hedges. Four handfuls of berries — any kind, I am not proud — and the first two buns out of the tin are yours. The hedges stand along the lane and behind the houses. They want a good eye and nothing else.', options: [{ label: 'Four handfuls. I will see what the hedges have.', to: 'start' }] },
            sweetdone: { say: '(She counts them, which takes a while, because she eats one in six.) Good. These are good. Here — two, still warm. …You picked the ripe ones and left the rest for next week. People who do that generally stay.', options: [{ label: 'Thank you, Wren.', to: 'start' }] },
            filedearly: { say: 'Is there. Old things have plates on them; it is how you know they are old. …Ask me about it when you have been here longer than a loaf of bread. Buns?', options: [{ label: 'Not just now.', to: 'start' }] },
            toosoon: { say: 'And you have been here since about Tuesday. …I am not saying no. I am saying there are things one tells a neighbour and does not tell a visitor, and you are still deciding which you are. Come and sit on the bench of an evening. Ask me again when the lane has got used to you.', options: [{ label: 'I am not going anywhere.', to: 'start' }] },
            before: {
                say: (s, c) => known(s, 'wren', 2, c.now) ? 'Orrery did. A city so wide you could not walk out of it in a day, and all of it listening to itself. Then one night it stopped — we call it the Quiet — and by morning there was nobody to ask. They left the houses standing. Build where an old one stands, if you like. They will not mind.'
                    : 'Other people. The houses were standing when I got here, and I have never met a house that minded who was in it. Build where an old one stands, if you like. There is a city down the valley, too — you will have seen it. Nobody goes.',
                options: [{ label: 'And you stayed?', to: 'kept', if: (s, now) => known(s, 'wren', 2, now) }, { label: 'I see.', to: 'start' }],
            },
            kept: { say: 'I do not remember deciding to. None of us do. We are the Kept — that is the only name we have for it. I had a round to walk, and I walked it.', options: [{ label: 'I see.', to: 'start' }] },
            kind: { say: 'Well! Nobody has offered that in a long time. Thank you. I will remember it.', options: [{ label: 'It was nothing.', to: 'start' }] },
            coins: { say: (s, c) => known(s, 'wren', 2, c.now) ? 'The city’s. It struck them by the million, and they are in every ditch and drawer between here and the hill. Nobody strikes them now, so there are only ever fewer — which is the one honest thing about them. The hill keeps a ledger of its own, mind, and it is not of coins.'
                : 'Old ones. Out of the ground, mostly, and out of drawers nobody came back for. Nobody makes them any more, so nobody argues over what one is worth. Dig, if you are short: the fields are full of them.', options: [{ label: 'Fair enough.', to: 'start' }] },
            living: { say: 'With your hands. Berries and mushrooms want nothing but a good eye. The pond wants a rod, the deadwood an axe, the trails a snare — I sell the rod, Juno the rest. Then bring me what you get. Hollis pays best for firewood, and Juno for anything that used to be a machine.', options: [{ label: 'Thank you.', to: 'start' }] },
            store: {
                say: 'Locked for as long as I have been walking past it. There was a key — it went from hand to hand, and the last hand was mine. I have never used it. It did not seem mine to use.',
                options: [
                    { label: 'Would you let me have the key?', if: (s) => !s.bag.includes('storekey'), check: { skill: 'persuasion', need: 14 }, won: 'key', lost: 'nokey', gives: { bag: ['storekey'], liking: 1 } },
                    { label: 'I will find another way in.', to: 'start' },
                ],
            },
            key: { say: 'You ask as if you mean to look after what is in there. Here. It is cold — it has been in my pocket for eleven winters.', options: [{ label: 'Thank you, Wren.', to: 'start' }] },
            nokey: { say: 'Not today. I do not know you well enough yet. Ask me again another day — or find your own way in, as the young ones do.', options: [{ label: 'Fair enough.', to: 'start' }] },
            lantern: { say: 'Then you have been inside. Show that to Hollis — he walks the lane, and he lit every one of them once. And do not light it near me, if it is all the same to you.', options: [{ label: 'I will.', to: 'start' }] },
            // Act One (quests.js). "A name in brass":
            ledger: { say: 'The Lantern’s. Up on the hill to the north-east — you cannot miss it, it is the only thing here taller than Hollis’s opinion of lamp oil. There is a brass plate on its door: names in columns, a number against each. Go and read it. I would not take my word for it either.', options: [{ label: 'I will go and look.', to: 'start' }] },
            filed: {
                say: 'Brass wears.',
                options: [
                    { label: 'The line began with a W.', to: 'filedw', if: (s) => !!s.marks['brass.w'], gives: { marks: ['brass.caught'] } },
                    { label: 'In one line? Down to the bolts? Wind does not use a file, Wren.', check: { skill: 'persuasion', need: 13 }, won: 'filedwon', lost: 'filedlost', gives: { marks: ['brass.caught'] } },
                    { label: 'If you say so.', to: 'filedend' },
                ],
            },
            filedw: { say: 'So you looked closer. Most people do not; most people are polite. …There are a great many names that begin with a W. Wilhelmina. Walter. Winter.', options: [{ label: 'Wren.', to: 'filedw2' }] },
            filedw2: { say: 'That one too, I am told. — Ask Hollis what he counts when he gets to the end of the lane. He will say forty-one, and then at least I shall not be the only one you are looking at like that.', options: [{ label: 'I will ask him.', to: 'start' }] },
            filedwon: { say: 'No. It does not. …It was a name, and somebody decided the hill had no business knowing it. That is all you are getting, and it is more than Hollis ever got. Go and ask him what he counts when he reaches the end of the lane. It will keep you both busy.', options: [{ label: 'I will ask him.', to: 'start' }] },
            filedlost: { say: 'And a shopkeeper does not answer every question she is asked, or she would have no time to sell buns. Ask Hollis what he counts when he reaches the end of the lane. He likes being asked. Buns?', options: [{ label: 'Not just now.', to: 'start' }] },
            filedend: { say: 'I do say so. …Ask Hollis what he counts when he reaches the end of the lane. He will say forty-one. There are forty lamps on it.', options: [{ label: 'I will ask him.', to: 'start' }] },
            // "The forty-first lamp": the key, for someone she has reason to like.
            keyhollis: { say: 'Hollis asked. In eleven winters Hollis has asked me for firewood and the time of day. …Here. It is cold; it has been in my pocket the whole while. If there is a lantern in there with a moon on its foot, he may hold it. Holding is free.', options: [{ label: 'Thank you, Wren.', to: 'start' }] },
            keynot: { say: 'Hollis asked? Hm. …I do not hand that key to people I do not know, whoever sent them. It is nothing against you. I do not know you yet, that is all. People here carry things for each other; that is mostly how it is done.', options: [{ label: 'Fair enough.', to: 'start' }] },
            // "Eleven winters": what she did on the night of the Quiet.
            notyet: { say: 'So does Juno. She owns forty. Go and accuse Juno, she will enjoy it. …That was not fair of me. But no: not today, and not to somebody I have known for the length of a bun.', options: [{ label: 'Another day, then.', to: 'start' }] },
            lit: { say: '(The flame is small, and it does not move at all. Wren looks at it the way people look at a relative.) Oh, that is not fair. …No. It is perfectly fair. Hollis told you I will not stand near it. Did he tell you why? Sit down.', options: [{ label: '(Sit.)', to: 'tell1' }] },
            tell1: { say: 'I was not a shopkeeper. I was the Lantern’s keeper: the one who carried that little flame up the hill every evening. The lens was my business. So I was the one who noticed when it began to turn the wrong way. A relay sends, you see. That night it had started to take.', options: [{ label: 'Take what?', to: 'tell2' }] },
            tell2: { say: 'People. Not their bodies — it has no use for those. The part that answers when you are called. It went through Orrery a street at a time, in order, like a census, and wherever it had been the windows stayed lit and nobody came to them. I stood in the lamp room and watched it come down the valley towards the lane. It was very tidy.', options: [{ label: 'And you stopped it.', to: 'tell3' }] },
            tell3: { say: 'Four screws. I had taken that lens out a hundred times to clean it; it was less than a minute’s work. The light closed like an eye, and that was the Quiet. I thought everybody would come back out. Instead everything it had finished stayed finished — and the few of us on the lane, whom it had only begun on, stayed begun.', options: [{ label: 'The Kept.', to: 'tell4' }] },
            tell4: { say: 'Half read in. That is why Hollis is never tired, and Juno never sleeps, and none of us remembers arriving: the remembering is up there in the brass, with a mark against each name: how much of that one the hill is holding. At every new moon it goes down the list again — and it writes every newcomer onto the plate, because writing names down is all it knows how to do. Yours is there, at the bottom. I am sorry. I did try to tell you on the first day.', options: [{ label: 'And the line that is filed off?', to: 'tell5' }] },
            tell5: { say: 'Mine. First on the plate — keepers went in first; it was thought an honour. Every new moon the hill writes me back in, and every new moon I go up with a file. Eleven winters. The lens is somewhere wet, behind a door that only opens from the inside, and that is all I will say of it: Hollis would light the thing out of love, and Juno out of curiosity, and I honestly cannot tell you which is worse. …So now you know what the three of us have been arguing about. Everyone who comes here ends up standing somewhere. Hear the other two out first.', options: [{ label: 'Thank you for telling me.', to: 'start', gives: { marks: ['wren.told', 'q.winters'], liking: 1 } }] },
            dark: {
                say: 'Because I saw it work. Hollis saw a light go out. Juno was under a floor with her head in a junction box. I saw a street of people stop in the middle of what they were saying, one house after the next, and the windows stay on. Whatever is on the far side of that, nobody was asked. …I know the stone is growing. Juno thinks I do not. I have walked out to it with a hammer every winter for eleven winters, and walked home again, because it is warm, and I am not certain it is not somebody. So: dark, for as long as dark lasts. It is not a good answer. It is the one where nobody else is taken while we think of a better.',
                options: [
                    { label: 'I stand with you. Leave it dark.', to: 'stood', if: (s) => standOf(s) !== 'dark', gives: { marks: ['stand.dark'], unmark: ['stand.light', 'stand.ask'], liking: 2 } },
                    { label: 'I need to think about it.', to: 'start' },
                ],
            },
            stood: { say: 'Then you can carry the file next new moon; my knees are not what the hill remembers. …Thank you. I did not think anyone would.', options: [{ label: 'Next new moon, then.', to: 'start' }] },
        },
    },
    {
        id: 'hollis', name: 'Hollis', role: 'the lamp keeper', pace: 0.9, voice: { hz: 116, rate: 24 },
        look: { hair: 1, hairColor: 4, top: 3, topColor: 8, bottom: 0, bottomColor: 13, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 0, skin: 0, lashes: 0 },
        day: [[0, 'bench.0b'], ...rounds(['lane.10', 'lane.50', 'bench.3', 'lane.90', 'lane.50', 'bench.1'], 6, 20.9, 1 / 3), [21, 'bench.0b']],
        buys: ['#wood', '#fuel', '#timber'], keen: { '#wood': 1.5, oil: 1.5, torch: 1.5 }, likes: ['oil'],
        barks: { any: ['End to end, and the big one last.', 'Mind the lane after dark.', 'I pay for firewood. And for oil, if there is any.', 'Forty-one lamps. I still count them.'], night: ['It hums, some nights. The hill.', 'On a full moon I light them early. I could not tell you why.', 'I have never once been tired. Is that not strange?'] },
        talk: {
            start: {
                say: (s, c) => c.first ? 'Mind the lane after dark. Nobody lights it now. I am Hollis — I used to.'
                    : s.marks['lamp.told'] ? (standOf(s) === 'light' ? 'Forty-one. And one evening, lit.' : 'Somebody closed it. I keep turning that over.')
                    : s.marks['lantern.known'] ? (s.marks['lantern.climbed'] ? 'You have been up. I can tell by your hands. Well?' : 'Keep that lantern dry. And — the lamp room. When you can.')
                    : s.marks['q.lamp'] ? 'Forty. And one. Have you found it?'
                    : s.marks['q.wood'] && !s.marks['settle.hollis'] ? 'Three armfuls. Dry, if the weather allows.' : 'Still walking, as you see.',
                options: [
                    { label: 'Can I do anything for you?', to: 'wood', if: (s) => !s.marks['q.wood'] && !s.marks['settle.hollis'], gives: { marks: ['q.wood'] } },
                    { label: 'Here: wood for the stove.', to: 'wooddone', if: (s) => !s.marks['settle.hollis'] && carriedOf(s, 'wood') >= 3, gives: { takeTag: { tag: 'wood', n: 3 }, goods: { torch: 1 }, marks: ['q.wood', 'settle.hollis'], liking: 1 } },
                    { label: 'Wren says I should ask what you count at the end of the lane.', to: 'count', if: (s, now) => !s.marks['q.lamp'] && !!s.marks['brass.asked'] && opensOf('lamp', s, now), gives: { marks: ['q.lamp'] } },
                    { label: 'Wren says I should ask what you count at the end of the lane.', to: 'early', if: (s, now) => !s.marks['q.lamp'] && !!s.marks['brass.asked'] && !opensOf('lamp', s, now), gives: { marks: ['seen.ask.count'] } },
                    { label: 'You keep saying forty-one lamps.', to: 'early', if: (s, now) => !s.marks['q.lamp'] && !s.marks['brass.asked'] && !opensOf('lamp', s, now), gives: { marks: ['seen.ask.count'] } },
                    { label: 'You keep saying forty-one lamps.', to: 'count', if: (s, now) => !s.marks['q.lamp'] && !s.marks['brass.asked'] && opensOf('lamp', s, now), gives: { marks: ['q.lamp'] } },
                    { label: 'The lens is gone from the lamp room. Four empty brackets, and the screws in a row on the floor.', to: 'told', if: (s) => !!s.marks['lantern.climbed'] && !!s.marks['lantern.known'] && !s.marks['lamp.told'], gives: { marks: ['lamp.told'], liking: 1 } },
                    { label: 'Wren told me what the Lantern was doing. Would you still light it?', to: 'light', if: (s) => !!s.marks['wren.told'] },
                    { label: 'You lit the lamps?', to: 'lamps' },
                    { label: 'Is this lantern one of yours?', if: (s, now) => s.bag.includes('lantern') && !s.marks['lantern.known'] && opensOf('lamp', s, now), check: { skill: 'lore', need: 12 }, won: 'known', lost: 'unknown', gives: { marks: ['lantern.known', 'q.lamp'], liking: 1 } },
                    { label: 'Is this lantern one of yours?', to: 'lanternearly', if: (s, now) => s.bag.includes('lantern') && !s.marks['lantern.known'] && !opensOf('lamp', s, now), gives: { marks: ['seen.ask.lantern'] } },
                    { label: 'Hold on — I will fill it with oil and light it for you.', to: 'knownlit', if: (s, now) => s.bag.includes('lantern') && !s.marks['lantern.known'] && opensOf('lamp', s, now) && countOf(s, 'oil') >= 1, gives: { goods: { oil: -1 }, marks: ['lantern.known', 'lantern.filled', 'q.lamp'], liking: 1 } },
                    { label: 'What is the Lantern, on the hill?', to: 'hill' },
                    { label: 'Goodbye.', to: null },
                ],
            },
            wood: { say: 'You could, since you offer. There is a stove by the bench at the top of the lane that nobody feeds, and I am out walking all day. Three armfuls of deadwood: there is a stand of it past the last fence, and kindling wants no axe. I have nothing to pay you with but a torch I dipped myself. It is a good torch.', options: [{ label: 'Three armfuls. I will bring them.', to: 'start' }] },
            wooddone: { say: '(He stacks it the way other people shelve books.) Dry. You took the standing dead and left the wet on the ground. — Here. Light it from the stove, not from a match; it sulks otherwise. …It is good to have somebody else on the lane of an evening.', options: [{ label: 'I will be about.', to: 'start' }] },
            early: { say: 'Do I? A habit. There are forty on the lane: count them yourself, it is a pleasant walk. …Ask me again some evening, when we have walked a few more of them.', options: [{ label: 'I will.', to: 'start' }] },
            lanternearly: { say: 'A lantern. Keep it dry. …I should like to look at it properly — some evening, when I know the hands it is in a little better. No offence meant.', options: [{ label: 'None taken.', to: 'start' }] },
            lamps: { say: (s, c) => known(s, 'hollis', 3, c.now) ? 'Every evening, end to end, and the big one on the hill last. Then came the Quiet: no oil, and no one to ask for it. I kept walking. A man needs his round.'
                : 'Every evening, end to end, and the big one on the hill last. Then the oil stopped coming, and there was no one to ask for more. I kept walking. A man needs his round.', options: [{ label: 'Thank you for telling me.', to: 'start' }] },
            hill: {
                say: (s, c) => known(s, 'hollis', 3, c.now) ? 'A relay, they called it. Everything Orrery said to itself went through it. We only ever saw the light. On the night of the Quiet it did not go out all at once — it went out the way an eye closes.'
                    : 'An old mast. There was a light on it once: the big one, lit last of all. It has been dark a good while now. You get used to a dark thing on a hill.',
                options: [{ label: 'Could it be lit again?', to: 'relit', if: (s, now) => known(s, 'hollis', 3, now) }, { label: 'I see.', to: 'start' }],
            },
            relit: { say: 'I have asked myself that every evening since. It would want oil, and a flame carried up from below, and someone who is not afraid of what it might say when it wakes.', options: [{ label: 'I will think about it.', to: 'start' }] },
            known: { say: 'Turn it over. There — the moon cut into the foot. That is no lane lamp. That is the one they carried up the hill to light the big one from. I thought it was gone with them. — Would you do an old man’s looking for him? Go up to the lamp room and see why the big one went dark. I have stood at the foot of that mast every evening for eleven winters and never once put a hand on the ladder.', options: [{ label: 'I will go up and look.', to: 'start' }] },
            unknown: { say: 'My eyes are not what they were, and you are holding it the wrong way for me to see. Bring it again another day. — Or put a flame in it. Lit, I would know that one across a field.', options: [{ label: 'I will.', to: 'start' }] },
            // Act One (quests.js). "The forty-first lamp":
            count: { say: 'Forty on the lane. I have walked it more times than there are numbers for, and it is forty. The forty-first is the big one on the hill: a lamp keeper does not stop counting a lamp because it is out. …It was never lit with a pole, you know. Somebody carried a flame up to it every evening, in a small lantern with a moon cut into the foot. I should like to hold that lantern once more. If it is anywhere, it is in the old storehouse — and Wren has had that key in her pocket for eleven winters, which tells you something about Wren’s pockets.', options: [{ label: 'I will look for it.', to: 'start' }] },
            knownlit: { say: '(The flame takes at once, as if it had been waiting.) There. The moon on the foot. That is no lane lamp: that is the one they carried up the hill to light the big one from. Look how steady. It never did flicker, that one. People used to say you could not tell a lie in front of it — which is the sort of thing people say. — Would you do an old man’s looking for him? Go up to the lamp room and see why the big one went dark. I have stood at the foot of that mast every evening for eleven winters and never once put a hand on the ladder.', options: [{ label: 'I will go up and look.', to: 'start' }] },
            told: { say: '(He is quiet for about the length of two lamps.) In a row. Then it did not close like an eye. Somebody closed it. …I have told people for eleven winters that it only wants oil. I have bought oil. — Two people in this village own a screwdriver. Juno has forty and loses one a week. Wren has one, and I have never known her lose anything. And Wren will not stand near that little lantern when it is lit. She says its light is unkind. It is the only unkind thing I have ever heard her say about a lamp.', options: [{ label: 'What will you do?', to: 'told2' }] },
            told2: { say: 'Walk my round. …And you might ask Juno what she hears under that field of hers. I never listened: listening is not my trade. Perhaps it ought to have been somebody’s.', options: [{ label: 'I will.', to: 'start' }] },
            light: {
                say: '(He thinks about it honestly, which takes a while.) Yes. …She says it was taking people. I say: look where they went. The windows stayed lit. Something in that city still turns one light on every night, in a different room each time, like a man looking for his keys. They are not gone. They are waiting on the far side of a door that we shut. Half of me is over there with them, and I should like to be one thing again, on either side. Light it, and let it finish. If that is a death, it is the only one any of us here is going to be offered.',
                options: [
                    { label: 'I stand with you. Light it.', to: 'stood', if: (s) => standOf(s) !== 'light', gives: { marks: ['stand.light'], unmark: ['stand.ask', 'stand.dark'], liking: 2 } },
                    { label: 'I need to think about it.', to: 'start' },
                ],
            },
            stood: { say: 'Then that is two of us, and the little lantern makes three. We have no lens, mind. But I have been patient for eleven winters; I find I am rather good at it.', options: [{ label: 'So am I.', to: 'start' }] },
        },
    },
    {
        id: 'juno', name: 'Juno', role: 'the mechanic', pace: 1.2, voice: { hz: 205, rate: 36 },
        look: { hair: 3, hairColor: 5, top: 0, topColor: 6, bottom: 3, bottomColor: 14, shoes: 0, shoeColor: 2, sole: 1, acc: 9, accColor: 5, skin: 2, lashes: 1 },
        day: [[0, 'store'], [10, 'lane.60'], [11, 'store'], [15, 'lane.90'], [16, 'store']],
        stock: ['picks', 'axe', 'snare', 'spade', 'hoe', 'sickle', 'pickaxe', 'crowbar', 'rounds', 'shells', 'rifle_rounds'], buys: ['#oldworld', '#tool', '#scrap', '#mineral', '#relic', '#rare', '#bone'], keen: { '#oldworld': 1.4 }, likes: ['core'],
        barks: { any: ['If it has wires in it, I want it.', 'Axes, snares, picks. I made the picks.', 'Do not throw anything away. Ever.', 'There is a machine under that field. I can hear it.', 'The grey crags past the fields were cut by somebody. Before Orrery. Take a pickaxe.', 'Dig anywhere here, four metres down: cable. The city has roots.'], night: ['Cores light up when the moon does. Have you seen?', 'Sky-iron. Bring me sky-iron and I will show you what a compass is for.', 'I do not sleep much. I am not sure I sleep at all.'] },
        talk: {
            start: {
                say: (s, c) => c.first ? 'Oh — hello. Juno. I mend things. Mostly things nobody remembers the use of. If you find anything with wires in it, I am the one to bring it to.'
                    : s.marks['count.iron'] ? 'It is still growing. I checked. I check quite a lot.' : s.marks['count.told'] ? 'A piece of the stone. Sky-iron, or the black glass. Please.' : s.marks['q.count'] ? 'Well? What are the two of them doing?'
                    : s.marks['q.hole'] && !s.marks['settle.juno'] ? 'Two pieces. Anything that used to be part of something.'
                    : liked(s, 'juno') > 1 ? 'You again! Good. Look at this.' : 'Found anything?',
                options: [
                    { label: 'Do you need a hand with anything?', to: 'hole', if: (s) => !s.marks['q.hole'] && !s.marks['settle.juno'], gives: { marks: ['q.hole'], bag: ['spade'] } },
                    { label: 'Here: two pieces of scrap.', to: 'holedone', if: (s) => !!s.marks['q.hole'] && !s.marks['settle.juno'] && carriedOf(s, 'scrap') >= 2, gives: { takeTag: { tag: 'scrap', n: 2 }, marks: ['settle.juno'], liking: 1 } },
                    { label: 'What is the machine under the field counting?', to: 'machine', if: (s, now) => !s.marks['q.count'] && opensOf('count', s, now), gives: { marks: ['q.count'], bag: ['earhorn'] } },
                    { label: 'What is under the east field?', to: 'machineearly', if: (s, now) => !s.marks['q.count'] && !opensOf('count', s, now), gives: { marks: ['seen.ask.machine'] } },
                    { label: 'I listened to both. The same beat — but the machine’s gaps grow longer, and the stone’s grow shorter.', to: 'told', if: (s, now) => !!s.marks['machine.heard'] && !!s.marks['crater.touched'] && !s.marks['count.told'] && (!!s.marks['q.count'] || opensOf('count', s, now)), gives: { marks: ['q.count', 'count.told'] } },
                    { label: 'Here: sky-iron, straight off the stone.', to: 'grown', if: (s) => !!s.marks['count.told'] && !s.marks['count.iron'] && countOf(s, 'skyiron') >= 1, gives: { goods: { skyiron: -1 }, marks: ['count.iron'], liking: 2 } },
                    { label: 'Here: a handful of the black glass from round the stone.', to: 'grown', if: (s) => !!s.marks['count.told'] && !s.marks['count.iron'] && countOf(s, 'tektite') >= 1, gives: { goods: { tektite: -1 }, marks: ['count.iron'], liking: 1 } },
                    { label: 'Wren told me what the Lantern was doing. What would you do with it?', to: 'ask', if: (s) => !!s.marks['wren.told'] },
                    { label: 'Can you make this memory core talk?', to: 'coreread', if: (s, now) => countOf(s, 'core') >= 1 && nextRecord(s, 0, now) !== null, gives: { goods: { core: -1 }, record: true, liking: 1 } },
                    { label: 'Can you make this memory core talk?', to: 'coreearly', if: (s, now) => countOf(s, 'core') >= 1 && nextRecord(s, 0, now) === null && daysKnown(s, 'juno', now) < 3, gives: { marks: ['seen.ask.core'] } },
                    { label: 'What are you listening to?', to: 'listen' },
                    { label: 'What is a memory core?', to: 'core' },
                    { label: 'What do you do with the scrap?', to: 'scrap' },
                    { label: 'Goodbye.', to: null },
                ],
            },
            hole: { say: 'Yes! Always. Scrap. The east field is full of old machines, and what is not in the field is under it. Here — a shovel. I have three and can only ever find this one. Bring me two pieces of anything that used to be part of something: wire, plate, I am not fussy. And dig where you like. The ground here comes up in blocks; you will see what I mean.', options: [{ label: 'Two pieces. I will dig.', to: 'start' }] },
            holedone: { say: 'Oh, that is a nice one. That is — hm. No. I do not know what that is, which is the best kind. Keep the shovel. I mean it: you will use it more than I do, and now I know who has it.', options: [{ label: 'Thank you, Juno.', to: 'start' }] },
            machineearly: { say: 'Old machines. Good scrap, if you have the patience. One of them still ticks, which is more than I can say for my clock. …There is something about it I want to show somebody. When I have worked out what it is I would be showing them.', options: [{ label: 'I will ask again.', to: 'start' }] },
            coreearly: { say: 'Talk? It is a thumb of glass. …Keep hold of it, though. I am building a thing. It is not built. Ask me when it is, and when I know you will not tell Wren what I used for the casing.', options: [{ label: 'I will keep it.', to: 'start' }] },
            listen: { say: (s, c) => known(s, 'juno', 3, c.now) ? 'Nothing. They have not played anything since the Quiet. But sometimes, near the hill, there is a sound in them like someone about to speak.'
                : 'Nothing, mostly. They are old. I like how quiet they make everything else.', options: [{ label: 'I see.', to: 'start' }] },
            core: { say: (s, c) => known(s, 'juno', 3, c.now) ? 'A piece of how Orrery remembered things. Most are empty. Some are not, and I cannot read those yet. Bring me any you dig up — I pay better than Wren, and I will tell you if one talks.'
                : 'Old glass, the size of a thumb, with a light in it some nights. They turn up in the ground. Bring me any you find — I pay better than Wren.', options: [{ label: 'I will look for them.', to: 'start' }] },
            scrap: { say: 'Tools, mostly. The wire in a snare was a city once. I like that better than leaving it in the ground.', options: [{ label: 'So do I.', to: 'start' }] },
            coreread: { say: '(She wires it to something that used to be a radio, and turns a screw a quarter at a time.) …There. Did you hear that? It is not a voice exactly; it is where a voice was. I have written down what I could. It is in your notes — read it somewhere with a chair. Bring me another, if the ground gives you one: four metres down the rock is full of cable, and the cores sit in the cable like eggs.', options: [{ label: 'I will read it.', to: 'start' }] },
            // Act One (quests.js). "Forty times apart":
            machine: { say: 'If I knew that, I would not have taken it apart forty times. Forty-one. It ticks. Slower every year — I have that written down somewhere, on something. What I want is a second opinion, and the only other thing for miles that keeps time is the stone in the crater, and Wren will not sell me so much as a bootlace if I say I am going out there. So you go. Here: put this to the casing in the field, then to the stone, and tell me what each of them is doing. It is an ear trumpet. I made it out of a funnel and a grudge.', options: [{ label: 'The field, then the crater. I will listen.', to: 'start' }] },
            told: { say: 'Shorter. You are sure. Not the same: shorter. (She has stopped moving, which she does not do.) Then one of them is counting down and the other is counting up, on one clock. Something is being poured out of the first and into the second. …I need a piece of that stone. A flake of sky-iron if you can chip one off; if not, a handful of the black glass round it — it came off the thing hot, it will remember the shape. And do not tell Wren what it is for. Tell her it is for a compass.', options: [{ label: 'A piece of the stone. I will bring it.', to: 'start' }] },
            grown: { say: '(She has it under a glass before you have finished the sentence.) …This was not smelted. Look at the grain: rings, like a tree. It grew. Round a hollow — and the hollow is — hold on — (she fetches a drawing, and holds the piece against it) — the hollow is the lens housing of the Lantern. To the hair. The drawings are stamped on the foot of the mast; I took a rubbing once, on a dare from myself.', options: [{ label: 'The stone is a seat for a lens.', to: 'grown2' }] },
            grown2: {
                say: (s) => 'It is a spare part. For the Lantern. And it came down the night BEFORE the Quiet — ask Hollis, he counts nights as well. It only missed the hill by two miles, which for a thing falling out of the sky is practically a doorstep delivery. '
                    + (s.marks['lamp.told'] ? 'And you tell me the old lens was unscrewed. So whatever sent this knew the lens was coming out before the hand that took it out did. I should very much like to meet the hand. Two people here own a screwdriver, and I know where all forty of mine were that night. Mostly.'
                        : 'Nobody posts a spare for a thing that is working. Somebody should go up that mast and look at the lamp room. Ask Hollis: the big lamp is his in every way but the paperwork.'),
                options: [{ label: 'You said it is counting up.', to: 'grown3' }],
            },
            grown3: { say: 'It is not finished growing. That is what the counting is. At the rate you heard — a few full moons. Fewer than I would like, and more than none. And when it is finished I do not think the Lantern is going to wait for anybody’s permission. Keep the trumpet. You hear better with it than I do; I only hear what I am expecting.', options: [{ label: 'I will keep listening.', to: 'start' }] },
            ask: {
                say: 'Take one screw out of four and you do not get a quarter of a lamp, you get a lamp that rattles. But the other way round works: seat the lens on ONE bracket. It cannot turn, so it cannot read anybody. It can only sit there, lit, and answer. Then we ask it. Where everyone is. Whether it can give back what it is holding. What it is counting. Wren wants it dark because of what it did, and Hollis wants it lit because of what he lost, and I seem to be the only one who wants to know what it IS. The stone goes on growing whichever of them wins. I would sooner have asked before it finishes than after.',
                options: [
                    { label: 'I stand with you. Wake it one notch, and ask it.', to: 'stood', if: (s) => standOf(s) !== 'ask', gives: { marks: ['stand.ask'], unmark: ['stand.light', 'stand.dark'], liking: 2 } },
                    { label: 'I need to think about it.', to: 'start' },
                ],
            },
            stood: { say: 'Good. Good! That is — I did not expect — good. I shall need the lens, a ladder, and somebody to hold the ladder who will not argue with me. I have one of the three.', options: [{ label: 'Which one?', to: 'stood2' }] },
            stood2: { say: 'The ladder.', options: [{ label: 'Of course.', to: 'start' }] },
        },
    },
    {   // THE FURNISHER (Mikko 30.11.2026: "Pitäisi ehkä olla jokin huonekalumyyjä. jolla on kaikenlaista. myös tosi
        // erikoista koristetta"): a stall of what goes in a house, by the lane — and every week one thing that is not
        // to be had anywhere else (curioOf). She sells; she does not buy back.
        id: 'tamsin', name: 'Tamsin', role: 'the furniture maker', pace: 1.0, voice: { hz: 288, rate: 28 },
        look: { hair: 5, hairColor: 2, top: 2, topColor: 11, bottom: 1, bottomColor: 3, shoes: 1, shoeColor: 4, sole: 0, acc: 2, accColor: 7, skin: 1, lashes: 1 },
        day: [[0, 'stall']],
        stock: (now) => ['f.table', 'f.dining', 'f.futon', 'f.tansu', 'f.shelf', 'f.shoes', 'f.lamp', 'f.plant', 'f.rug', 'f.crates', 'f.counter', 'f.cooler', 'f.armchair', 'f.screen', 'f.bonsai', 'f.stove', 'f.' + curioOf(now)],
        likes: ['#furniture', 'amber'],
        barks: { any: ['Chairs! Lamps! A bed you will not want to get out of!', 'Everything here was somebody else’s first. That is what makes it good.', 'This week I have something odd. I always have something odd.', 'Measure your room before you buy. Nobody does.', 'A house is four walls until you put a rug in it.'], night: ['The clock is going backwards again. I am told that is fine.', 'Mind the orb. It hums at night.'] },
        talk: {
            start: {
                say: (s, c) => c.first ? 'Tamsin. I furnish houses — yours, if you have one. Everything you see is for sale, and nothing you see do I buy back. I have a terrible memory for what I paid.'
                    : `Back! This week's odd one: ${THINGS['f.' + curioOf(c.now)].name.replace(/^An? /, '').toLowerCase()}.`,
                options: [
                    { label: 'What is the odd one this week?', to: 'curio' },
                    { label: 'Where do you get it all?', to: 'whence' },
                    { label: 'Goodbye.', to: null },
                ],
            },
            curio: { say: (s, c) => `${CURIO_SAYS[curioOf(c.now)]} It is here until the week is out — ${daysLeft(c.now)}. Then something else.`, options: [{ label: 'I see.', to: 'start' }] },
            whence: { say: 'Houses nobody came back to. Barns. Once, a whole train carriage of chairs, out past the crags — do not ask me how it got there; the track does not go there. I clean it all, and I mend what Juno will not.', options: [{ label: 'A train carriage of chairs.', to: 'start' }] },
        },
    },
];
export const FOLK = ISLE ? islanders(VILLAGERS, rounds) : VILLAGERS;   // (on the home island: the same people, another life)
// The furniture maker's odd one: one of CURIOS, a week each, the same week for everyone.
const WEEK = 7 * 86400000;
export const curioOf = (now = Date.now()) => CURIOS[Math.floor(now / WEEK) % CURIOS.length];
const daysLeft = (now) => { const d = Math.ceil((WEEK - (now % WEEK)) / 86400000); return d <= 1 ? 'one more day' : `${d} more days`; };
const CURIO_SAYS = {
    clock: 'A long-case clock. Keeps perfect time, backwards. I have tried it the other way round. It still goes backwards.',
    tanuki: 'The tanuki. Glazed, hat, bottle. He was outside a shop in a town that is not there any more. He has outlasted the town.',
    aquarium: 'Glassfish. Five, in a tank. They light the water themselves, so you will never need a lamp in that corner.',
    orb: 'An Orrery lamp. A light in a ring, on nothing. I have had it three weeks before and nobody could afford it. Somebody will.',
};
const stockOf = (npc, now) => (typeof npc.stock === 'function' ? npc.stock(now) : npc.stock || []);
export const folkOf = (id) => FOLK.find(f => f.id === id) ?? null;

// What they say to each other when two of them are in one place, a line every few seconds, round and round.
export const CHATS = ISLE ? ISLE_CHATS : [
    { of: ['wren', 'hollis'], lines: [['hollis', 'Forty-one again.'], ['wren', 'It is always forty-one, Hollis.'], ['hollis', 'One evening it will not be.'], ['wren', 'Did you sell the firewood?'], ['hollis', 'Burnt it.'], ['wren', 'Of course you did.'], ['hollis', 'Do you remember before your round?'], ['wren', 'No. Do not ask me that at night.']] },
    { of: ['wren', 'juno'], lines: [['juno', 'Anything with wires today?'], ['wren', 'Berries. Somebody found berries.'], ['juno', 'Berries do not have wires.'], ['wren', 'That is rather the good of them.'], ['juno', 'A core lit up last night.'], ['wren', 'Do not tell Hollis.']] },
];
const LINE = 5000, BARK_EVERY = 26000, BARK_FOR = 6000;
// What one of them is saying now, unasked — to another who is with them (withIds: who is), or to nobody: text, or null.
// news: what people of the village have lately come by — [{ who, kind: 'found' | 'read', id }] — which they talk of
// now and then instead: so one hears of the others even when the lane is empty.
const plainOf = (id) => THINGS[id].name.replace(/^./, c => c.toLowerCase());
const RUMOUR = {
    found: [(n) => `Did you hear? ${n.who} came by ${plainOf(n.id)}.`, (n) => `${n.who} found ${plainOf(n.id)}. I would not have thought there were any left.`, (n) => `Ask ${n.who} where they got ${plainOf(n.id)}. They will not say.`],
    read: [(n) => `${n.who} has been listening at things. It shows in the face.`, (n) => `${n.who} knows something they did not know yesterday. Ask.`],
};
export function sayingOf(npc, now, withIds = [], news = []) {
    const same = sameLine(now);   // (a day when they all say one thing: isle/odd.js)
    const chat = !same && CHATS.find(c => c.of.includes(npc.id) && c.of.some(o => o !== npc.id && withIds.includes(o)));
    if (chat) { const i = Math.floor(now / LINE) % (chat.lines.length + 3), line = chat.lines[i]; return line && line[0] === npc.id ? line[1] : null; }   // (three lines' worth of quiet before it begins again)
    const slot = Math.floor(now / BARK_EVERY), order = FOLK.indexOf(npc), h = hourOf(now), night = h >= 20 || h < 6;
    if (slot % FOLK.length !== order || now % BARK_EVERY > BARK_FOR) return null;   // one of them at a time
    if (same) return same;
    const lines = night && npc.barks.night ? [...npc.barks.night, ...npc.barks.any] : npc.barks.any, round = Math.floor(slot / FOLK.length);
    const told = news.filter(n => RUMOUR[n.kind] && (n.kind !== 'found' || THINGS[n.id]));
    if (told.length && round % 3 === 1) { const n = told[Math.floor(round / 3) % told.length], says = RUMOUR[n.kind]; return says[(round + order) % says.length](n); }   // every third thing said is of somebody
    return lines[round % lines.length];
}

// ---------- where ----------
// The way from one spot to another: to the lane, along it, and off it again. lane: [[x, z], …] along its middle.
// Nobody walks down the very middle of it: each of those who go about keeps to a line of their own, so far to one
// side (TRACK between one and the next) — passing each other as people do, and standing side by side where two of
// them stop at the same place, not in one another (Mikko 25.12.2026: "NPC ovat täysin samassa kohdassa").
const TRACK = 1;
const sideOf = (npc) => { const about = FOLK.filter(f => new Set(f.day.map(d => d[1])).size > 1), i = about.findIndex(f => f.id === npc.id); return i < 0 ? 0 : (i - (about.length - 1) / 2) * Math.min(TRACK, 2 / (about.length - 1 || 1)); };   // (never wider, all of them together, than a bridge)
const beside = (lane, i, side) => { const p = lane[Math.max(0, i - 1)], q = lane[Math.min(lane.length - 1, i + 1)], long = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [lane[i][0] - (q[1] - p[1]) / long * side, lane[i][1] + (q[0] - p[0]) / long * side]; };
function wayBetween(a, b, lane, side = 0) {
    const nearest = (p) => lane.reduce((best, q, i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return d < best.d ? { d, i } : best; }, { d: Infinity, i: 0 }).i;
    const ia = nearest(a), ib = nearest(b), mid = [];
    const on = (p, i) => (Math.hypot(lane[i][0] - p[0], lane[i][1] - p[1]) < 0.05 ? beside(lane, i, side) : p);   // (a spot that is the lane's own middle: one's own line, there)
    for (let i = ia; i !== ib; i += ia < ib ? 1 : -1) mid.push(beside(lane, i, side));
    return [on(a, ia), ...mid, beside(lane, ib, side), on(b, ib)].filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 0.05);
}
const ways = new Map();
// Where one of them is now: { at: [x, z], yaw, move: 'Walk' | 'Idle' | 'Sit', speed }. spots: { name: { at, yaw?, sit? } }.
export function whereAt(npc, now, spots, lane) {
    const h = hourOf(now), day = npc.day;
    let k = day.length - 1;
    for (let i = 0; i < day.length; i++) if (day[i][0] <= h) k = i;
    const here = spots[day[k][1]], from = spots[day[(k + day.length - 1) % day.length][1]];
    if (!here || !from) return null;
    const key = `${npc.id}:${day[(k + day.length - 1) % day.length][1]}>${day[k][1]}`;
    if (!ways.has(key)) ways.set(key, wayBetween(from.at, here.at, lane, sideOf(npc)));
    const way = ways.get(key);
    let gone = ((h - day[k][0] + 24) % 24) * 3600 * npc.pace;
    for (let i = 0; i + 1 < way.length; i++) {
        const a = way[i], b = way[i + 1], long = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (gone < long) return { at: [a[0] + (b[0] - a[0]) * gone / long, a[1] + (b[1] - a[1]) * gone / long], yaw: Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])), move: 'Walk', speed: npc.pace };
        gone -= long;
    }
    const last = way.length > 1 ? [way[way.length - 1][0] - way[way.length - 2][0], way[way.length - 1][1] - way[way.length - 2][1]] : [0, -1];
    return { at: way[way.length - 1], yaw: here.yaw ?? Math.atan2(-last[0], -last[1]), move: here.sit ? 'Sit' : 'Idle', speed: 0, ...(here.inside ? { inside: true } : {}) };
}

// ---------- what they say ----------
const saidKey = (npc, once) => `said.${npc}.${once}`, triedKey = (npc, node, i) => `talk.${npc}.${node}.${i}`, askedKey = (npc, node, i) => `asked.${npc}.${node}.${i}`.toLowerCase();
// What is heard at a node, and what can be answered: → { say, options: [{ index, label, check?: { skill, need }, waits? }] }
export function hear(sheet, npcId, nodeId, now = Date.now()) {
    const npc = folkOf(npcId), node = npc?.talk[nodeId];
    if (!node) return null;
    const first = !sheet.folk[npcId], say = typeof node.say === 'function' ? node.say(sheet, { first, now }) : node.say, options = [];
    node.options.forEach((o, index) => {
        if ((o.if && !o.if(sheet, now)) || (o.once && sheet.marks[saidKey(npcId, o.once)])) return;
        const tried = sheet.tried[triedKey(npcId, nodeId, index)], waits = o.check && tried && now - tried < AGAIN ? tried + AGAIN : 0;
        options.push({ index, label: o.label, ...(sheet.marks[askedKey(npcId, nodeId, index)] ? { asked: true } : {}), ...(o.check ? { check: { skill: o.check.skill, need: Math.max(2, o.check.need - liked(sheet, npcId)) } } : {}), ...(waits ? { waits } : {}) });
    });
    return { say, options };
}
// An answer given: → { sheet: as it is afterwards, to: the node it leads to (null: the talk is over), thrown?, levelled? }
export function answer(sheet, npcId, nodeId, index, now = Date.now(), die = undefined) {
    const heard = hear(sheet, npcId, nodeId, now), shown = heard?.options.find(o => o.index === index), o = folkOf(npcId)?.talk[nodeId]?.options[index];
    if (!shown || !o || shown.waits) return null;
    const next = JSON.parse(JSON.stringify(sheet)), mind = next.folk[npcId] = next.folk[npcId] || { met: now, liking: 0 };
    let thrown = null, to = o.to ?? null, won = true, levelled = false;
    if (o.check) {
        thrown = throwFor(sheet, o.check.skill, shown.check.need, die);
        won = thrown.won; to = won ? o.won : o.lost;
        next.xp[o.check.skill] = (next.xp[o.check.skill] || 0) + (won ? 2 : 1);
        levelled = levelOf(next.xp[o.check.skill]) > levelOf(sheet.xp[o.check.skill]);
        if (won) delete next.tried[triedKey(npcId, nodeId, index)]; else next.tried[triedKey(npcId, nodeId, index)] = now;
    }
    if (to !== null && /^[a-z0-9.]{1,40}$/.test(askedKey(npcId, nodeId, index))) next.marks[askedKey(npcId, nodeId, index)] = true;   // (asked: shown grey from now on — not a goodbye, which leads nowhere)
    if (won) {
        if (o.once) next.marks[saidKey(npcId, o.once)] = true;
        const g = o.gives || {};
        if (g.liking) mind.liking = Math.max(-5, Math.min(5, mind.liking + g.liking));
        for (const m of g.marks || []) next.marks[m] = true;
        for (const t of g.bag || []) if (!next.bag.includes(t)) next.bag.push(t);
        if (g.take) next.bag = next.bag.filter(t => !g.take.includes(t));
        if (g.takeTag) takeOf(next, g.takeTag.tag, g.takeTag.n);   // (so many of a kind of thing, whichever they are)
        if (g.coins) spend(next, -g.coins);
        for (const [t, n] of Object.entries(g.goods || {})) hand(next, t, n);   // (things one has many of: handed over, or handed to one)
        for (const m of g.unmark || []) delete next.marks[m];
        if (g.record) learnRecord(next, Math.floor(now / 1000), now, true);   // (something of the world before: relics.js)
    }
    return { sheet: next, to, thrown, levelled, skill: o.check?.skill ?? null };
}

// ---------- what they trade ----------
export const HAGGLE = 13;   // what haggling needs (less with someone who likes one)
const within = (at, now) => !!at && now - at < AGAIN;
export const haggled = (sheet, npcId, now = Date.now()) => within(sheet.done[`haggle.${npcId}`], now);
// What one of them has for one, and takes from one, each with its price for this one today:
// → { sells: [{ id, price, has }], takes: [{ id, price, has }], haggled, haggle: { need, waits } | null, gifts: [thing ids], gifted }
export function tradeWith(sheet, npcId, now = Date.now()) {
    const npc = folkOf(npcId);
    if (!npc || (!npc.stock && !npc.buys)) return null;
    const liking = liked(sheet, npcId), cut = haggled(sheet, npcId, now), price = (id) => pricesOf(sheet, id, liking, cut, keenOn(npc, id) * glutOf(soldTo(sheet, npcId, id, now)));
    const takes = (id) => !!THINGS[id]?.price && (npc.buys === true || among(npc.buys, id));
    const carried = [...sheet.bag, ...Object.keys(sheet.goods)], tried = sheet.tried[`haggle.${npcId}`];
    return {
        sells: stockOf(npc, now).map(id => ({ id, price: price(id).buy, has: countOf(sheet, id) })),
        takes: carried.filter(takes).map(id => ({ id, price: price(id).sell, has: countOf(sheet, id) })),
        haggled: cut, haggle: cut ? null : { need: Math.max(2, HAGGLE - liking), waits: within(tried, now) ? tried + AGAIN : 0 },
        gifts: carried.filter(id => countOf(sheet, id) && (THINGS[id].gift || among(npc.likes, id))), gifted: within(sheet.done[`gift.${npcId}`], now),
    };
}
// Bought from one of them, or sold to them — so many (n), one after another, each at its price as it then is (a deal
// teaches trading: the price may get better on the way): → { sheet, paid, levelled, n: how many it came to } or
// { refused: why } (not even one). It stops where the next would be refused: the coins run out, none left to sell.
export function trade(sheet, npcId, thingId, way, now = Date.now(), n = 1) {
    const shop = tradeWith(sheet, npcId, now), npc = folkOf(npcId);
    if (!shop || !(way === 'buy' ? shop.sells : shop.takes).some(t => t.id === thingId)) return { refused: 'not traded here' };
    const terms = { liking: liked(sheet, npcId), haggled: shop.haggled, now };
    let at = sheet, paid = 0, levelled = false, done = 0;
    for (let k = 0; k < Math.max(1, Math.floor(n)); k++) {
        const one = deal(at, thingId, way, { ...terms, keen: keenOn(npc, thingId) * (way === 'sell' ? glutOf(soldTo(at, npcId, thingId, now)) : 1) });
        if (one.refused) { if (!done) return one; break; }
        if (way === 'sell') soldOne(one.sheet, npcId, thingId, now);
        at = one.sheet; paid += one.paid; levelled ||= one.levelled; done++;
    }
    return { sheet: at, paid, levelled, n: done };
}
// Haggled with: a throw of Trading — won, and their prices are better for one until tomorrow; lost, and not asked again today.
export function haggle(sheet, npcId, now = Date.now(), die = undefined) {
    const shop = tradeWith(sheet, npcId, now);
    if (!shop?.haggle) return { refused: 'done' };
    if (shop.haggle.waits) return { refused: 'wait', until: shop.haggle.waits };
    const thrown = throwFor(sheet, 'trading', shop.haggle.need, die), next = JSON.parse(JSON.stringify(sheet));
    next.xp.trading = (next.xp.trading || 0) + (thrown.won ? 2 : 1);
    if (thrown.won) { next.done[`haggle.${npcId}`] = now; delete next.tried[`haggle.${npcId}`]; } else next.tried[`haggle.${npcId}`] = now;
    return { thrown, sheet: next, skill: 'trading', levelled: levelOf(next.xp.trading) > levelOf(sheet.xp.trading) };
}
// Something given to one of them: they like one the better for it (more for what they are glad of) — once a day.
export function give(sheet, npcId, thingId, now = Date.now()) {
    const shop = tradeWith(sheet, npcId, now) ?? { gifts: [], gifted: false }, npc = folkOf(npcId);
    const can = npc && countOf(sheet, thingId) && (THINGS[thingId]?.gift || among(npc.likes, thingId));
    if (!can) return { refused: 'not a gift' };
    if (shop.gifted || within(sheet.done[`gift.${npcId}`], now)) return { refused: 'wait' };
    const next = JSON.parse(JSON.stringify(sheet)), mind = next.folk[npcId] = next.folk[npcId] || { met: now, liking: 0 }, glad = among(npc.likes, thingId);
    hand(next, thingId, -1);
    mind.liking = Math.max(-5, Math.min(5, mind.liking + (glad ? 2 : 1)));
    next.done[`gift.${npcId}`] = now;
    return { sheet: next, glad };
}
// What one carries that could be given to this one (also to those who trade nothing).
export const giftsFor = (sheet, npcId) => { const npc = folkOf(npcId); return [...sheet.bag, ...Object.keys(sheet.goods)].filter(id => countOf(sheet, id) && (THINGS[id].gift || among(npc?.likes, id))); };
