// GOOD NEIGHBOURS: the fourth island of the north (act 2), and the first village that is not a stage for anything (Mikko
// 28.12.2026: "miten noista taistelualueista saisi jotenkin vähemmän lavastettuja? jagged alliance 2 malliksi. ihan kyliä").
// Eight who got away from the company live here. One is sent to bring them home. Nobody rings a bell: they have their own
// doings, one walks in, and what comes of it comes of who sees one, and what one says (view.js A.eyes, A.fight; lookout.js).
// THREE WAYS OUT, and none is put right or wrong (leaves: hood.…): they are fetched (fought); the paper gets its eight
// (their ribbons, in the box); or the company gets the book with the eleven other islands in it, and lets these be.
// Weapons are not lent: Cass sells them on the beach, there is one under a bed, and otherwise it is what one has.
import { doing } from './engine.js';
import { understudy } from './understudy.js';
import { WORK } from '../core/look.js';

// ---------- their doings: x, z, which way, seconds, what with ----------
const S = 0, N = Math.PI, E = Math.PI / 2, W = -Math.PI / 2;
const ROUNDS = {
    ida: [[2.4, 14.4, S, 13, null, 'rifle'], [-7.5, 5, W, 10, null, 'rifle'], [8, 3, E, 11, null, 'rifle']],
    tom: [[28, 5.2, E, 16, 'Chop', 'axe'], [18.6, 2.2, W, 9]],
    berit: [[-9.4, -8.2, S, 15, 'Craft'], [-12, -7.4, N, 9, 'Gather']],
    moss: [[5.5, -7.9, N, 18, 'Craft'], [4.6, -1, 0.3, 9]],
    ruth: [[18.4, -8.4, S, 15], [26, 0.6, -0.5, 16]],
};
// where they are when it has come to shooting; and after it, round the fire; and in the boat
const HIDE = { ruth: [23.4, 11.4], nell: [24.6, 12.3], arvid: [25.7, 11.2] };
const RING = { ida: [-4.6, 8.6], tom: [-3.2, 9.6], moss: [-1.4, 9.9], berit: [0.4, 9.2], jon: [1.4, 7.8], ruth: [-5.2, 7], nell: [-4.8, 5.2], arvid: [1.3, 5.9] }, FIRE = [-2, 7.2];
const SEAT = { arvid: [-3, -0.7], nell: [-3, 0.7], ruth: [-1.8, -0.7], jon: [-1.8, 0.7], moss: [-0.6, -0.7], berit: [-0.6, 0.7], tom: [0.6, -0.7], ida: [0.6, 0.7] }, EIGHT = Object.keys(SEAT), BOAT = [-11, 54.4];
const after = (id) => (s) => (s.aboard8 ? Object.assign([BOAT[0] + SEAT[id][0], 51.3, 0, 9], { pose: { rides: ['fetchboat', SEAT[id][0], 0.5, SEAT[id][1], E] } }) : s.won ? Object.assign([...RING[id], Math.atan2(FIRE[0] - RING[id][0], FIRE[1] - RING[id][1]), 9], { sits: true }) : s.raid && HIDE[id] ? [...HIDE[id], S, 9] : null);
const of = (id, still = null) => doing(still ? { [id]: [still] } : ROUNDS, id, after(id));

// ---------- what is told ----------
const STOP = (s) => (s.off ? ['ida: That is far enough.', { act: 'Wave', by: 'ida', for: 0.8 }] : ['ida: Coat. Stop there.', 'She does not raise her voice. She raises the other thing.']);
const SHOUT = (who, words) => [`${who}: ${words}`, { fight: true }];
const HANDS = 'Two people in white step out of the boat. They do not look about them.';
const COMES = [{ flag: true }, '!lever', { see: [-9, 48], far: 27, up: 0.42, back: 0.9 }, { wait: 1.2 }, { _boat: 'in' }, '!boat_row', { wait: 13.5 }, { _hands: true }, { wait: 1.2 }];   // (first the boat, and then those who were in it)
const GOES = [{ _hands: null }, { wait: 'cast', most: 5 }, { _boat: 'out' }, '!boat_row', { wait: 5 }, { see: null }];
const FLAG = (s) => (s.flag ? 'It is up.' : s.won ? TAKEN : s.box === 'ribbons' ? PAPER : s.box === 'book' ? BOOK : ['I have the line in my hand.', 'If I pull it, somebody comes. I have nothing to give them yet.']);
const PAPER = [
    ...COMES, HANDS, 'hand: Eight persons.', 'The other one opens the box, and takes out the ribbons, and lays them over an arm. They count them. They count them again, from the other end.', 'hand: Eight.', 'hand: Sign here.',
    'I sign. They have not once looked up at the village. There is smoke from two of the chimneys, and somebody is chopping wood.', ...GOES, 'It is not on the paper.', { end: true },
];
const BOOK = [
    ...COMES, HANDS, 'hand: Eight persons.', 'The other one has opened the box. The other one is reading.', { wait: 1.8 }, 'They read it standing up, the two of them, with their heads together, for a long time.', 'hand: This will do instead.',
    'hand: Leave those. Those are only eight.', ...GOES, 'They were in a hurry. One does not often see that.', { end: true },
];
const TAKEN = [
    ...COMES, HANDS, { walk: [...EIGHT], from: EIGHT.map((_, i) => [1 + (i % 2) * 1.1, 21 + i * 1.3]), by: [[-3, 34], [-9, 42], [-11.5, 48.6]], pace: 2.1, on: true }, { wait: 5 },
    'They come down the path by twos. Nell is helping Arvid. Nobody has told them to go by twos.', { wait: 'cast', most: 14 }, { aboard8: true }, { wait: 1 }, { wait: 'cast', most: 9 },
    'ida: You have a loose thread. There, on the sleeve.', 'ida: Mine started with that.', 'One of those in white has eight ribbons over an arm. They had brought them along. They are all grey.', ...GOES, 'The kitchen stove is still warm, when I go up to look. Somebody has turned the soup down.', { end: true },
];
const SOLD = (id, n, price, says) => [{ buy: { [id]: n }, for: price, poor: 'cass: That is not that many coins, love. Come back when it is.', owned: 'cass: You have one of those already, love. I should feel bad.' }, says];
const HINTS = [
    [(s) => !!s.flag, 'I would watch.'],
    [(s) => s.won || !!s.box, 'I would go down and pull up the flag. It is on the card.'],
    [(s) => s.has.includes('ribbons') || s.has.includes('book'), 'The tin box by the flagpole says RETURNS. It has a slot. I would see what goes in it.'],
    [(s) => !s.off && !s.in, 'They look at the coat first, and at me after that. I would take it off.'],
    [(s) => !s.in, 'I would let the one with the rifle see me. From in front, and walking.'],
    [(s) => !s.told, 'There is a woman who teaches in the house with the board. I would tell her why I have come.'],
    [() => true, 'It says eight persons on the paper. It does not say what a person is. There are eight nails over that board.'],
];
const PAPERICON = (c) => `<path d="M11 6h26v36H11z" fill="${c}"/><path d="M16 13h16M16 19h16M16 25h10" stroke="#8a7a5c" stroke-width="2"/>`;

export default {
    id: 'hood', name: 'Good Neighbours', mark: 'story.hood', tune: 'hood', dark: true, north: true,
    says: 'GOOD NEIGHBOURS. A path, some chimneys, and somebody chopping wood. The card says: “Eight persons, on loan. Please bring them home. There is no hurry. Put up the flag when they are ready.”',
    wears: (s) => (s.off ? null : WORK),
    hour: 17.4, moon: 0.6, weather: 'clear', sky: (s) => (s.flag ? 19 : null),
    gift: { coins: 140, things: { 'f.dining': 1, bandage: 2 } }, start: { has: ['order', 'coat'] }, from: { kept: 'heavy.stores', gunhad: 'hood.gun' },
    leaves: (s, has) => (['fetched', 'paper', 'book'].some(q => has('hood.' + q)) ? [] : [`hood.${s.won ? 'fetched' : s.box === 'book' ? 'book' : 'paper'}`]),
    end: (s) => (s.won ? 'Eight persons, brought home. They have sent a table for eight, which nobody needs any more, and 140 coins.' : s.box === 'book' ? 'There were eleven islands in the book. Most of them are quite near. A table for eight has come, and 140 coins, and a word of thanks.' : 'On the chart in the office the island has been painted over, in blue. A table for eight has come, and 140 coins.'),
    // ---------- the land ----------
    at: [1280, -1700],
    land: {
        seed: 6143, high: 1.4, woods: 0.6, rough: 4,
        blobs: [[1, 0, 47, 33], [-20, -8, 28, 24], [22, -6, 28, 24], [-1, 34, 25, 20]],
        from: [2, 36], to: [2, 20],
        flats: [{ x0: -31, z0: -16, x1: 32, z1: 19, h: 2 }, { x0: -18, z0: 30, x1: 14, z1: 40, h: 1 }],
        bare: [[-32, -17, 33, 22], [-20, 18, 24, 62]],
        ways: [[[2, 20], [2, 10], [0, 3]], [[-26, 2], [-10, 1.6], [6, 1.4], [28, 2]], [[-22.5, -1.6], [-22.4, 1.6]], [[-8.5, -2.6], [-8.4, 1.4]], [[5.5, -2.6], [5.5, 1.4]], [[18.5, -2.6], [18.5, 1.6]], [[2, 33], [-6, 39], [-11, 44]]],
        paved: [[-17, 41, -5, 52]], floors: [[-27, -9, -19, -2], [-14, -11, -4, -3], [2, -10, 9, -3], [14, -11, 24, -3], [-20, 9, -12, 16], [9, 9, 17, 16], [21, 9, 28, 15]],
        quays: [{ x0: -17, z0: 41, x1: -5, z1: 52, h: 1 }],
        sands: [[2, 44, 22, 9]],
        groves: [[-36, 6, 5, 6], [36, 4, 5, 7], [-8, -20, 9, 4], [12, -21, 9, 4]],
    },
    scenery: [
        // the beach
        ['boatsign', 9.4, 39], ['flagpole', -4, 38, 0, { if: (s) => !s.flag }], ['flagpole', -4, 38, 0, { up: true, if: (s) => !!s.flag }], ['tinbox', -6.2, 37.4, 0, { if: (s) => !s.box }], ['tinbox', -6.2, 37.4, 0, { full: true, if: (s) => !!s.box }],
        ['campsign', -8.8, 35.6, 0.2, { w: 2.8, says: () => ['WHEN THEY ARE READY,', 'PUT UP THE FLAG.', 'WE ARE NEVER FAR.'] }], ['quay', -11, 49.5, 0, { w: 12, d: 5 }], ['bollard', -14.6, 50.9], ['bollard', -7.4, 50.9], ['skiff', 13.4, 38.6, 0.5], ['crates', 10.8, 34.2, 0.2, { seed: 5 }], ['suitcase', 9.4, 35.2, 0.6], ['fetchboat', ...BOAT],
        // the lane
        ['campfire', ...FIRE], ['bench', -5.6, 5, 1.1], ['bench', 1.8, 5.6, -1.2], ['beds', -25, 5.4, 0, { n: 2 }], ['washline', 22.4, 5.8], ['stump', 28.9, 5.2, 0], ['bucket', 6.8, 4.6], ['flowers', -6.4, -2.3], ['flowers', 16, -2.3], ['lantern', 3.6, 17.6], ['lantern', -17, 1], ['lantern', 12, 0.4], ['nameboard', -0.6, 20.4, 0, { text: 'GOOD NEIGHBOURS' }],
        // in the houses
        ['ownbed', -25, -6.6, 0, { seed: 3 }], ['tinchest', -21.9, -7.5, 0, { if: (s) => !s.gun && !s.gunhad }], ['tinchest', -21.9, -7.5, 0, { open: true, if: (s) => !!(s.gun || s.gunhad) }],
        ['potstove', -12, -8.9], ['plaintable', -9.4, -7.1, 0, { w: 2.4 }],
        ['plaintable', 5.5, -8.9, 0, { w: 2.6, d: 0.7 }], ['jars', 5.5, -8.9, 0, { y: 0.78 }],
        ['askboard', 18.4, -9.8], ['eightribbons', 18.4, -9.7, 0, { y: 2.0, if: (s) => !s.ribbons }], ['plaintable', 16.1, -7.4, 0, { w: 1.3 }], ['bigbook', 16.1, -7.4, 0, { y: 0.78, if: (s) => !s.book }], ['bench', 20.4, -6.2, Math.PI],
        ['net', -16.4, 13.6], ['ownbed', 11.4, 12.4, 0, { seed: 8, tidy: true }], ['plaintable', 14, 13.4, 0, { w: 1.4 }],
    ],
    doors: [[2, 24.6], [2, 22.4], [-7.8, 51.6]],
    extras: [[-8.4, 48.4, 0.6, false, 730], [-7.2, 48.9, 0.4, false, 747]].map(([x, z, yaw, , seed]) => ({ seed, look: { hair: 1, top: 4, topColor: 7, bottom: 0, bottomColor: 7 }, at: (s) => (s._hands ? { at: [x, z], yaw } : null) })),
    voices: { hand: { at: [-9.6, 50.4], h: 2, color: '#e8eef0', voice: { hz: 160, rate: 26 } } },
    // ---------- if it comes to that ----------
    rounds: ROUNDS,
    eyes: {
        ida: { if: (s) => !s.in && !s.won, seen: STOP, then: 'ida' },
        tom: { if: (s) => !s.in && !s.off && !s.won, seen: SHOUT('tom', 'Coat! There is a coat in the lane!') },
        berit: { if: (s) => !s.in && !s.off && !s.won, seen: SHOUT('berit', 'Not in my kitchen. Ida! IDA!') },
        moss: { if: (s) => !s.in && !s.off && !s.won, seen: SHOUT('moss', 'Oh, no. No, no, no. COAT!') },
        ruth: { if: (s) => !s.in && !s.off && !s.won, seen: SHOUT('ruth', 'Ida. We have company. I mean, the company.') },
    },
    fight: {
        foes: { ida: 'rifleman', tom: 'leaver', berit: 'breacher', moss: 'lobber', jon: 'leaver' },
        says: 'It has come to that. You see only what can be seen from where you stand. Not all of them know yet.',
        // two corners of the walls, the doors, the windows (one can shoot and climb through those)
        houses: [
            [[-27, -9, -20, -3], [[-23, -3]], [[-27, -6], [-20, -6], [-25, -3]]],
            [[-14, -11, -5, -4], [[-9, -4], [-7, -11]], [[-12, -4], [-6, -4], [-5, -8]]],
            [[2, -10, 8, -4], [[5, -4]], [[2, -7], [7, -4], [4, -10]]],
            [[14, -11, 23, -4], [[18, -4], [22, -11]], [[15, -4], [21, -4], [14, -8], [23, -7]]],
            [[-20, 9, -13, 15], [[-16, 9]], [[-18, 9], [-13, 12]]],
            [[9, 9, 16, 15], [[12, 9]], [[14, 9], [9, 12], [12, 15]]],
            [[21, 9, 27, 14], [[21, 11]], [[23, 9], [25, 14]]],
        ],
        fences: [...Array.from({ length: 11 }, (_, i) => [-11 + i, 17]), ...Array.from({ length: 5 }, (_, i) => [5 + i, 17]), ...Array.from({ length: 6 }, (_, i) => [-29 + i, 3]), [-17, -2], [-17, -3], [-17, -4], [-17, -5], [11, -7], [11, -6], [11, -5], [11, -4], [18, 8], [18, 9], [18, 10], [18, 11]],
        crates: [[10, 4], [11, 4], [-10, 4], [25, -2]], barrels: [[10, -2], [-15, 4], [29, 9]],
        won: ['It is quiet. Somebody has put wood on the fire, as one does.', { won: true, in: false, raid: false }, 'They have all come out, also those who only hid. They have sat down round it, as if that were where one sits when it is over.', 'Nobody is dead. Berit has seen to that. She has seen to me as well, without being asked.', 'The flag is down on the beach.'],
        fled: [{ fled: true, in: false }, 'Nobody comes after me. I stop, and listen. Somebody is sweeping up glass.'],
    },
    // ---------- the places ----------
    places: {
        beach: {
            name: 'the beach', area: [-44, 23.6, 46, 74], view: { at: [2, 37], far: 24, up: 0.55, back: 0.84 },
            enter: (s) => !s.landed && [{ landed: true }, 'Their smoke goes straight up. They have not heard me.', 'I have a card in one pocket, and in the other one a flag to put up.'],
            spots: {
                flag: { name: 'the flag', at: [-4, 38], r: 0.6, h: 3, stand: [-3, 39.6], verb: 'Use', look: (s) => (s.flag ? '“READY.”' : 'A white flag, rolled up, on a line. It says READY on it, on the inside.'), no: { Take: 'It has to be here for when they are ready.', Open: 'It opens by itself, when it is up.' } },
                box: { name: 'the tin box', at: [-6.2, 37.4], r: 0.6, h: 1.4, stand: [-6.2, 39.2], look: (s) => (s.box ? 'RETURNS. There is something in it now.' : 'RETURNS. It has a slot, the size of a hand. There is a line on the card about it: “If anything is left over.”'), no: { Open: 'It is locked. One puts in. Others take out.', Take: 'It is on a post, and the post is in the island.', Use: (s) => (s.box ? 'It has what it wants.' : 'There is a slot. I should have to have something for it.') } },
                notice: { name: 'the notice', at: [-8.8, 35.6, 0.8], r: 1.1, h: 1.2, stand: [-8.4, 37.8], look: '“WHEN THEY ARE READY, PUT UP THE FLAG. WE ARE NEVER FAR.”' },
                goods: { name: 'Cass’s crates', at: [10.8, 34.2], r: 1.1, h: 1.5, stand: [10.4, 36.4], look: 'Oilcloth, and under the oilcloth straw, and in the straw things that one does not leave out in the rain.', no: { Open: 'cass: Ask, love. It is all in there somewhere.', Take: 'cass: One pays first. That is what makes it a shop.' } },
                rowboat: { name: 'your rowing boat', at: [9.4, 45.4], r: 0.9, h: 1.4, stand: null, verb: 'Walk to', boat: true, look: 'My boat. There is room in it for two, if the other one sits still.' },
            },
            exits: [{ to: 'village', at: [2, 24.6], goal: [2, 20.4], name: 'the village', sign: false }],
        },
        village: {
            name: 'the village', area: [-44, -34, 46, 23.4], view: { follow: true, at: [2, 12], far: 25, up: 0.66, back: 0.75 },
            spots: {
                fire: { name: 'the fire', at: [...FIRE, 0.2], r: 0.7, h: 0.9, stand: [-0.4, 8.6], look: (s) => (s.won ? 'It burns very well. It is the only thing that is moving.' : 'It is for sitting round. There is a pot-hook, and somebody’s knitting.') },
                washing: { name: 'the washing', at: [22.4, 5.8, 0.6], r: 2, h: 1.6, stand: [22.4, 7.4], look: 'Shirts, sheets, and a grey coat, cut up into dusters. I count four.', no: { Take: 'It is still wet.' } },
                chest: { name: 'the tin under the window', at: [-21.9, -7.5], r: 0.5, h: 0.6, stand: [-22.2, -6.2], verb: 'Open', look: (s) => (s.gun || s.gunhad ? 'Socks.' : 'A biscuit tin. It is heavier than biscuits.'), no: { Take: 'I would rather know what is in it.' } },
                bed: { name: 'the bed', at: [-25, -6.6], r: 0.9, h: 0.9, stand: [-23.8, -6.4], look: 'A quilt, out of what is left when one has cut up everything else.' },
                soup: { name: 'the soup', at: [-12, -8.9, 0.8], r: 0.6, h: 0.7, stand: [-11.4, -7.3], look: 'It is brown, and it has something green in it, and it smells of soup. I had forgotten that it does.', no: { Take: (s) => (s.in ? 'berit: Bowls are on the left. The left of the RIGHT.' : 'Not with these hands.'), Use: (s) => (s.in ? 'I have some. It is so hot that I have to think about it.' : 'I should have to be asked.') } },
                jars: { name: 'the jars', at: [5.5, -8.9, 0.6], r: 1.1, h: 0.7, stand: [5.4, -7.6], look: 'Jam, says the label. Jam, jam, jam, NOT JAM, jam.', no: { Take: 'I cannot read his threes from his jams.', Open: 'I open one. It is jam. I do not open another one.' } },
                board: { name: 'the blackboard', at: [18.4, -9.8, 0.6], r: 1.4, h: 1.2, stand: [18.6, -8], look: '“WHERE ARE WE? WHO SAYS SO? AND BEFORE THAT?” Underneath somebody has practised the question marks. The first ones lean over.', no: { Use: 'I write one, too. It takes me three goes.' } },
                ribbons: { name: 'the ribbons', at: [18.4, -9.7, 1.95], r: 1.2, h: 0.5, stand: [18.4, -8.1], if: (s) => !s.ribbons, verb: 'Look at', look: 'Eight nails, and on each of them a ribbon, cut through. Five grey ones, and three green.', no: { Use: 'I would have to take them down first.' } },
                book: { name: 'the thick book', at: [16.1, -7.4, 0.7], r: 0.5, h: 0.4, stand: [16.2, -6.1], if: (s) => !s.book, look: 'Names, in many hands. Beside each of them is an island, and how one gets there without being seen. There are eleven islands.', no: { Open: 'It opens by itself where it has been opened most. “Wilf,” it says. “Asks after an Etta.”', Use: 'It is for reading.' } },
                bed8: { name: 'the ninth bed', at: [11.4, 12.4], r: 0.9, h: 0.9, stand: [12.6, 11.4], look: 'It has been made for somebody. There is a card on the pillow: “FOR WHOEVER IS NEXT.”', no: { Use: 'I sit down on it. It is a very good bed. I get up again.' } },
                net: { name: 'the net', at: [-16.4, 13.6], r: 1.2, h: 1.7, stand: [-16.2, 12.2], look: 'It has more holes than a net needs. He says that it is for the wind.' },
            },
            exits: [{ to: 'beach', at: [2, 22.4], goal: [2, 27.4], name: 'the beach', sign: false }],
        },
    },
    // ---------- the people ----------
    people: {
        double: understudy({ at: [5.4, 33.4], yaw: 2.6, hints: HINTS, parts: ['I am only looking.', 'There is no hurry. It is on the card.', 'It is what the coat is for.'] }),
        cass: {
            name: 'Cass', at: [11.8, 36], yaw: -0.6, voice: { hz: 176, rate: 28 }, color: '#f2c58a', look: { hair: 5, hairColor: 4, top: 6, topColor: 9, bottom: 3, bottomColor: 3, shoes: 1, shoeColor: 2, sole: 0, acc: 2, accColor: 4, skin: 3, lashes: 1 },
            seen: 'She has a boat, and in the boat a chair, and from the chair she sells things. She looks at my pockets, one after the other.', declines: 'I only take coins. Coins do not remember anything.',
            talk: {
                hello: (s) => (s.flag ? 'cass: I did not see anything. I never do. It is bad for trade.' : 'cass: Buying? I have what floats ashore. You would be surprised what floats.'),
                lines: [
                    ['pistol', 'A pistol, and twelve rounds for it. (260 coins)', SOLD('pistol', 1, 260, 'cass: It pulls to the left. So did he.').map(x => (x.buy ? { ...x, buy: { pistol: 1, rounds: 12 } } : x))],
                    ['shotgun', 'A shotgun, and six shells. (420 coins)', SOLD('shotgun', 1, 420, 'cass: For ducks, love. I never ask which ducks.').map(x => (x.buy ? { ...x, buy: { shotgun: 1, shells: 6 } } : x))],
                    ['rounds', 'Twelve rounds. (80 coins)', SOLD('rounds', 12, 80, 'cass: Count them. I would.')],
                    ['shells', 'Six shells. (50 coins)', SOLD('shells', 6, 50, 'cass: Keep them dry. One of them has been in a fish.')],
                    ['bandage', 'Two bandages. (12 coins)', SOLD('bandage', 2, 12, 'cass: I sell more of those going up the path than coming down it.')],
                    ['who', 'Do you sell to them as well?', ['cass: I sell to whoever is on the beach. They had the first pick.', 'cass: They only took the one good one. Then they asked for seeds.']],
                    ['them', 'What are they like?', ['cass: They pay. They say good morning. They count the children’s beds, and there are no children.', 'cass: Neighbours, love. What are neighbours like?']],
                ],
                leave: 'Not today.', bye: 'cass: I am here till I am somewhere else.',
            },
        },
        ida: {
            name: 'Ida', ...of('ida'), voice: { hz: 188, rate: 24 }, color: '#f0a58a', look: { hair: 1, hairColor: 2, top: 7, topColor: 5, bottom: 4, bottomColor: 3, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 2, lashes: 1 },
            seen: (s) => (s.won ? 'She is looking at my sleeve.' : 'A hunting rifle, well kept, and a face that has been awake for a long time, and does not mind.'), declines: 'I have both hands full. That is on purpose.',
            talk: {
                hello: (s) => (s.won ? 'ida: Well. Go on, then.' : s.in ? 'ida: You are still here. Good. I like to know where people are.' : s.fled ? 'ida: You ran. It is the first sensible thing that I have seen a coat do.' : 'ida: Well?'),
                lines: (s) => (s.won ? [['why', 'Why did you not take the rounds out of my gun?', ['ida: You would only have had to buy them again.']], ['where', 'Do you know where the boat goes?', ['ida: Do you?', 'I say what it says on the card.', 'ida: Yes. That is what I used to say.']]] : [
                    ['look', 'I am only looking.', (q) => (q.off ? ['ida: Then look. Walk in front of me, where I can see both of your hands.', { in: true }, '!ui_click', 'ida: IT IS ALL RIGHT! IT IS ONLY SOMEBODY!'] : ['ida: In that coat one is always only looking.', 'ida: Take it off. Then ask me again.']), (q) => !q.in],
                    ['home', 'I have come to bring you home.', ['ida: We have had that. It had bunks in it.', { fight: true }], (q) => !q.in, true],
                    ['who', 'Who are you afraid of?', ['ida: Nobody comes here who is not sent. I was sent once. There were four of them on that island. They gave me soup.'], (q) => !!q.in],
                    ['coat', 'You had a coat like that.', ['ida: It is on the line. We needed dusters.'], (q) => !!q.in],
                    ['jon', 'Who sleeps in the house at the end?', ['ida: Jon. He has the nights. Let him be. He has only just learnt how.'], (q) => !!q.in],
                    ['store', 'Were you at the store? With the crates?', ['She looks at me for as long as it takes.', 'ida: That was you behind them.', 'ida: Berit’s sister was in there. Third bunk from the door. She is not in there now.'], (q) => !!(q.in && q.kept)],
                ]),
                leave: (s) => (s.in ? 'I shall look round a little more.' : 'I shall go back down.'), bye: (s) => (s.in || s.won ? 'ida: Do that.' : 'ida: Slowly.'),
            },
        },
        tom: {
            name: 'Tom', ...of('tom'), voice: { hz: 122, rate: 27 }, color: '#b7d08a', look: { hair: 5, hairColor: 1, top: 5, topColor: 8, bottom: 4, bottomColor: 12, shoes: 1, shoeColor: 2, sole: 0, acc: 0, accColor: 0, skin: 3, lashes: 0 },
            seen: 'He chops more wood than eight people can burn. It is stacked right up to the eaves.', declines: 'No, no. You keep it. That is how it works here.',
            talk: {
                hello: (s) => (s.won ? 'tom: I have left the axe by the stump. Somebody might want it.' : s.in ? 'tom: Hello! We do not get many. We get coats.' : 'tom: Have you seen Ida? You have to have seen Ida first.'),
                lines: [
                    ['wood', 'That is a great deal of wood.', ['tom: It is so as to hear it. Where I was, there was nothing that made a noise when one hit it.']],
                    ['long', 'How long have you been here?', ['tom: One winter, by the wood. Moss says two. He goes by the jam.']],
                    ['before', 'And before that?', ['tom: That is a very good question.', 'tom: Ruth says that one is to say so. It gives one time.']],
                ],
                leave: 'I shall let you get on.', bye: 'tom: Mind the chips.',
            },
        },
        berit: {
            name: 'Berit', ...of('berit'), voice: { hz: 204, rate: 31 }, color: '#f0b3c4', look: { hair: 6, hairColor: 3, top: 2, topColor: 2, bottom: 5, bottomColor: 6, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 1 },
            seen: 'There is a shotgun on the hook with the ladles. It is as clean as the ladles are.', declines: 'Is it food? Then put it down there. If it is not food, take it out of here.',
            talk: {
                hello: (s) => (s.won ? 'berit: Hold still. That wants washing.' : s.in ? 'berit: Shoes! Oh, never mind. Sit down. You are thin.' : 'berit: Out. Ida first, and then soup.'),
                lines: [
                    ['soup', 'What is in it?', ['berit: What there is. That is the whole of the recipe. At the other place it had a number.']],
                    ['bowls', 'There are nine bowls on the table.', ['berit: There is always one more bowl. One would look so foolish, otherwise, if somebody came.']],
                    ['sister', 'Have you any family?', (s) => (s.kept ? ['berit: A sister. Seven — no. She would be nineteen. She was seven when I saw her.', 'berit: We went to get her. Somebody had piled up crates. They were very good at it.', 'She goes on stirring. I look at the soup.'] : ['berit: A sister. She has a green ribbon. We are going to get her, when the nights are longer.'])],
                ],
                leave: 'I had better go.', bye: 'berit: Not without eating, you do not. Well. Next time.',
            },
        },
        moss: {
            name: 'Moss', ...of('moss'), voice: { hz: 146, rate: 36 }, color: '#a6c4e0', look: { hair: 3, hairColor: 0, top: 4, topColor: 6, bottom: 4, bottomColor: 4, shoes: 2, shoeColor: 1, sole: 0, acc: 1, accColor: 0, skin: 1, lashes: 0 },
            seen: 'Burnt eyebrows, and a pencil behind each ear.', declines: 'Oh! No. Not on that table. Not near the — no.',
            talk: {
                hello: (s) => (s.won ? 'moss: I had one left. I want you to know that I had one left.' : s.in ? 'moss: Do not lean on anything.' : 'moss: Oh. Oh dear. Have you been to Ida?'),
                lines: [
                    ['jam', 'What are you making?', ['moss: Jam. And also not jam. It is the same sugar.']],
                    ['label', 'How does one tell them apart?', ['moss: The label! And if one cannot read the label, by how one feels afterwards.']],
                    ['was', 'What did you do before?', ['moss: I counted. Boats out, and boats back. It was ever so easy. One only had to do the first half.']],
                ],
                leave: 'I shall not lean on anything.', bye: 'moss: Thank you. Shut the door GENTLY.',
            },
        },
        jon: {
            name: 'Jon', ...of('jon', Object.assign([-25, -5.4, N, 9], { pose: { lies: [-25, -5.75, 0.5, N] } })), voice: { hz: 104, rate: 20 }, color: '#c8c0e0', look: { hair: 0, hairColor: 0, top: 6, topColor: 3, bottom: 3, bottomColor: 12, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 4, lashes: 0 }, stand: (s) => (s.won ? null : [-23.8, -6.2]),
            seen: (s) => (s.won ? 'He is awake. He looks as if he had always known that he would be.' : 'He sleeps with his boots on, and one hand out over the edge of the bed. There is a pistol where the hand is.'), declines: 'He does not wake up. His fingers close, and open again.',
            talk: { hello: (s) => (s.won ? 'jon: I was asleep. Imagine that. I was really asleep.' : 'jon: …no, thank you. It is all so nice…'), lines: [['sorry', 'I am sorry.', (s) => (s.won ? ['jon: Yes. They always were, at mine, as well.'] : ['jon: …twenty past four…', 'He turns over.'])]], leave: 'Sleep well.', bye: (s) => (s.won ? 'He nods.' : 'I step on the only board that does not creak. It creaks.') },
        },
        ruth: {
            name: 'Ruth', ...of('ruth'), voice: { hz: 168, rate: 23 }, color: '#ffe0a0', look: { hair: 3, hairColor: 4, top: 7, topColor: 1, bottom: 5, bottomColor: 2, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 3, skin: 1, lashes: 1 },
            seen: 'Chalk on her sleeves up to the elbow. She waits when one has said something, in case there should be more.', declines: 'What is it for? I do not mean it unkindly. I ask everybody.',
            talk: {
                hello: (s) => (s.won ? 'ruth: You have a question. Go on. I shall not be here to ask later.' : s.in ? 'ruth: Come in. Sit where you like. Nobody has a number.' : 'ruth: Does Ida know that you are here?'),
                lines: (s) => (s.won ? [['q', 'Where will they take you?', ['ruth: Good. Who says so?', 'The card, I say.', 'ruth: And before that?', 'I do not know what to say. She nods, as if that were the right answer.']]] : [
                    ['teach', 'What do you teach here?', ['ruth: Asking. They could all do it once. One forgets how the voice goes up at the end.', 'ruth: Tom has got as far as “why”. He is fifty-one.']],
                    ['book', 'What is the book for?', ['ruth: It is everybody we have heard of, and where they are. If somebody comes and asks after somebody, we look.', 'ruth: It never leaves this room. We would sooner leave it ourselves.'], (q) => !!q.in],
                    ['sent', 'I have been sent to bring you home. All eight of you.', ['She takes off her glasses, and rubs them, and puts them on again.', 'ruth: Eight. They have got better at it. Last time it said six.', 'ruth: May I see it? Thank you. “Eight persons.” That is all that it says?', { told: true }, 'ruth: They are very exact. They fetch what is on the paper. In all those years I have never known them to look up from it.'], (q) => !!q.in && !q.told],
                    ['paper', 'What do they count, when they count persons?', ['ruth: Now THAT is a question.', 'She looks up, over the board. I look up, too.', 'ruth: Wrists.', { hinted: true }, 'ruth: Take them down, if you like. We only kept them so as to remember that they came off.'], (q) => !!q.told && !q.ribbons],
                ]),
                leave: 'I shall think about it.', bye: 'ruth: Do. It wears off, if one does not.',
            },
        },
        nell: {
            name: 'Nell', ...of('nell', Object.assign([-5.2, 5.1, 1.1, 9], { sits: true })), voice: { hz: 236, rate: 22 }, color: '#cfeaa8', look: { hair: 2, hairColor: 2, top: 0, topColor: 4, bottom: 4, bottomColor: 13, shoes: 0, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 1 },
            seen: 'Her lips are moving. She stops, starts again, and goes up at the end.', declines: 'Is it… for me? Did I do it right? “Is it for me?”',
            talk: {
                hello: (s) => (s.won ? 'nell: Did I… did I do something?' : 'nell: Is it… going to rain? No. Is it going to RAIN?'),
                lines: [
                    ['good', 'That was very good.', ['nell: Was it?', 'We both notice it at the same time. She puts her hand over her mouth.']],
                    ['hard', 'Is it hard?', ['nell: It is like stairs in the dark. One thinks that there is one more.']],
                    ['new', 'How long have you been out?', ['nell: Since the plums. I had a prize. It was a boat trip.']],
                ],
                leave: 'Goodbye, Nell.', bye: 'nell: Goodbye? No. That one does not go up.',
            },
        },
        arvid: {
            name: 'Arvid', ...of('arvid', [-16.4, 12.3, S, 9, 'Craft']), voice: { hz: 96, rate: 19 }, color: '#d8c8b0', look: { hair: 1, hairColor: 4, top: 6, topColor: 7, bottom: 3, bottomColor: 5, shoes: 1, shoeColor: 2, sole: 0, acc: 2, accColor: 7, skin: 1, lashes: 0 },
            seen: 'He ties a knot, and looks at it, and undoes it.', declines: 'Put it in the net. Everything else falls out of it.',
            talk: {
                hello: (s) => (s.won ? 'arvid: I had just got hold of the end of it.' : 'arvid: Mind the net. It is nearly begun.'),
                lines: [
                    ['net', 'What do you catch with it?', ['arvid: Nothing, so far. It is a great relief.']],
                    ['row', 'How did you get here?', ['arvid: Rowed. I had never done it. There was a man at the oars who did not say anything. So I said: move over.']],
                    ['hide', 'What do you do if somebody comes?', ['arvid: We old ones go into the bath-house, and hold our breath. Moss has worked out how long for. He has not told us.']],
                ],
                leave: 'I shall mind the net.', bye: 'arvid: They all say so.',
            },
        },
    },
    // ---------- the things ----------
    things: {
        order: { name: 'the card', look: ['“Eight persons, on loan. Please bring them home. There is no hurry.”', 'There is a tick already in the box for “Done with a smile”.'], icon: PAPERICON('#eef0ee') },
        coat: { name: (s) => (s.off ? 'my grey coat, rolled up' : 'my grey coat'), alone: true, look: (s) => (s.off ? 'Rolled up, it could be a blanket.' : 'It is warm. People stand up straighter when they see it. Here they might do something else.'), icon: '<path d="M16 7l8 4 8-4 8 9-5 5-2-2v23H15V19l-2 2-5-5z" fill="#868b90"/><path d="M24 11v31" stroke="#5f656a" stroke-width="2"/>' },
        arm: { name: (s) => s.armName ?? 'what I have ready', look: 'I have it ready. I hope that I look as if I had not.', icon: '<path d="M7 16h31v8H25l-3 5h-5l-3 11H7l4-16H7z" fill="#59636c"/><path d="M34 13h3v3h-3z" fill="#59636c"/>' },
        ribbons: { name: 'eight ribbons', look: 'Five grey ones, and three green. Each has been cut through once, on the slant, by somebody in a hurry.', icon: '<path d="M10 8v32M17 8v26M24 8v32M31 8v28M38 8v31" stroke="#9aa0a4" stroke-width="4"/><path d="M17 8v26M31 8v28" stroke="#5f9a6a" stroke-width="4"/>' },
        book: { name: 'the thick book', look: 'Names, and beside each of them an island. I shut it again.', icon: '<path d="M8 10h32v28H8z" fill="#7a3f35"/><path d="M11 13h29v22H11z" fill="#efe3c8"/><path d="M8 10h27v26H8z" fill="#8d4a3e"/>' },
    },
    does: {
        'Use coat': (s) => (s.flag ? 'It is too late to change.' : s.off ? [{ act: 'Gather', for: 0.8 }, { off: false }, 'I put it on again. One gets used to it so quickly.'] : [{ act: 'Gather', for: 0.8 }, { off: true }, 'I take it off, and roll it up. It is colder. I had not thought that I would notice.']),
        'Open coat': 'The name in the collar has been picked out.', 'Give coat ida': (s) => (s.off ? 'ida: Put it on the pile. No: keep it. You will need it to get off again.' : 'ida: Take it off first. Then we shall see who it was in.'), 'Give coat berit': 'berit: That is six dusters. Seven, with the pockets.', 'Give coat ruth': 'ruth: Do you want to give it to me, or do you want me to have it? They are two questions.',
        'Give order ruth': (s) => (s.told ? 'ruth: I have read it. It does not get longer.' : !s.in ? 'ruth: Ida first.' : ['She reads it, and then she looks on the back.', 'ruth: “Eight persons.” That is all that it says?', { told: true }, 'ruth: They are very exact. They fetch what is on the paper. I have never known them to look up from it.']),
        'Give order ida': (s) => (s.in ? 'ida: I know what it says. I have had one in my own pocket.' : ['ida: I know what it says. I have had one in my own pocket.', 'She gives it back to me.']), 'Give order tom': 'tom: Is that me? The third one?', 'Give order nell': 'She reads it with her finger. “Who is… persons?” she says.', 'Give order cass': 'cass: Eight. It was six last time. They are doing well.', 'Give order arvid': 'arvid: I have not got my glasses. They are at the other place.', 'Use order box': 'They have got one of those. They wrote it.',
        'Give arm ida': 'ida: No. You keep that. I only want to know that you know where it is.', 'Give arm cass': 'cass: I do not buy back, love. It gives people ideas.', 'Use arm cass': 'cass: I have sold you nothing that I am afraid of.', 'Use arm double': 'double: It does not say that in my part.', 'Use arm flag': 'They would come for that, too, I suppose. But it would not look tidy.', 'Use arm ruth': 'She looks at it, and then at me, and waits, in case there should be more.', 'Use arm nell': 'My arm will not do it. It is quite clear about that.', 'Use arm arvid': 'My arm will not do it. It is quite clear about that.',
        'Open chest': (s) => (s.gun || s.gunhad ? 'Socks.' : (s.seen?.length ?? 0) ? 'Somebody is looking. I look at the window, as one does.' : [{ act: 'Gather', for: 1 }, { gun: true }, { find: 'hood.gun', things: { pistol: 1, rounds: 8 } }, '!ui_find', 'Under the socks there is a pistol, in a cloth, and eight rounds in a matchbox.', 'I have it now. I put the socks back as they were.']),
        'Take ribbons': (s) => (s.told || s.won ? [{ act: 'Gather', for: 1.2 }, { ribbons: true, get: 'ribbons' }, '!ui_find', 'I take them down, one after the other. They weigh nothing. There are eight pale stripes on the wall.'] : (s.seen ?? []).includes('ruth') ? 'ruth: Those are ours. One can ask.' : s.in ? 'It would be easy. I think that I shall ask first.' : [{ act: 'Gather', for: 1.2 }, { ribbons: true, get: 'ribbons' }, '!ui_find', 'I take them down, one after the other. They weigh nothing. There are eight pale stripes on the wall.']),
        'Take book': (s) => (s.box ? 'The box is shut. I leave the book where it is.' : (s.seen ?? []).includes('ruth') ? 'ruth: That one stays in here.' : [{ act: 'Gather', for: 0.9 }, { book: true, get: 'book' }, '!clunk', 'It goes under the arm as if it had been made for it.', 'Nobody has said anything. Nobody has seen anything.']),
        'Give book ruth': (s) => [{ lose: 'book', book: false }, 'ruth: Thank you.', 'She puts it back where it was. She does not ask. It is the only time that I have known her not to.'], 'Give book cass': 'cass: Take that away from me, love. I mean it.', 'Give book ida': (s) => ['ida: Put that back.', 'She says it quite quietly.'],
        'Give ribbons ruth': 'ruth: No, no. They are paid for. You have them.', 'Give ribbons nell': 'She puts both of her hands behind her back.', 'Give ribbons ida': 'ida: Mine is the one with the knot in it. I had to use my teeth.',
        'Use ribbons box': (s) => (s.box ? 'It has what it wants.' : [{ act: 'Gather', for: 1 }, { lose: 'ribbons', box: 'ribbons' }, '!clunk', 'I put them in, one after the other, and count aloud. Eight.', 'It sounds like very little.']),
        'Use book box': (s) => (s.box ? 'It has what it wants.' : [{ act: 'Gather', for: 1 }, { lose: 'book', box: 'book' }, '!clunk', 'It only just goes through. Then it is gone, and I hear how deep the box is.']),
        'Use coat box': 'It would come back. It has been picked out already.', 'Use flag': FLAG, 'Open box': (s) => (s.box ? 'It is locked. What is in it is in it.' : 'It is locked. One puts in. Others take out.'),
        'Use bed': 'Somebody is using it.', 'Use fire': 'I warm my hands. They look like anybody’s.',
    },
    // ---------- and when nothing does ----------
    no: {
        Give: 'They look at it, and then at me.', nobody: 'It does not take it.', Open: 'It is not that kind of a thing.', Take: 'They have carried it here. I leave it where it is.', 'Look at': 'Somebody has mended it. Everything here has been mended by somebody.', 'Talk to': 'It does not answer. Somebody here would tell me that I had asked it wrongly.',
        Use: 'I try. It is made for hands that know it.', with: 'They have nothing to do with one another.', had: 'I have it with me.', 'Walk to': 'Not that way.',
        person: { Open: 'One does that with questions, I am told.', Take: 'That is what the card says.', Use: 'I put a hand on an arm. The arm goes away.' },
    },
    way: ['Use coat', 'ida > look', 'ruth > sent paper', 'Take ribbons', 'Use ribbons box', 'Use flag'],
    knots: {},
};
