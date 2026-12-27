// GOING, GOING: an island that is to be sold at noon. It is ten to twelve, and it always is. The catalogue says three
// things of it — a view, quiet, and good neighbours — and nobody may be sold what is not so: so one goes and sees to it
// that none of the three is. (What the parts of this file are: docs/adventures.md; how they are gone through: engine.js.)
import { duel } from './engine.js';
import { understudy } from './understudy.js';

const ready = (s) => !!(s.view && s.quiet && s.character);
// The auction: he praises what is not so any more, and one has to say so.
const PRAISE = [
    ['Lot one! An island with a view. People have wept at it.', 'They still do. Have a look through the telescope.'],
    ['With quiet! On a still morning one can hear the grass think.', 'Pardon? I cannot hear you for the tuba.'],
    ['And with good neighbours! Not one complaint in forty years.', 'There are two in the box. They are quite long.'],
];
const bidding = duel({
    who: 'noon', pairs: PRAISE, need: 3, knows: () => true,
    poor: ['Nine thousand!', 'I should like to complain about the chairs.'],
    good: ['One moment... Oh. Oh dear. That is struck out.', 'Is that what that is? Struck out. This was such a tidy page.'],
    bad: ['That is not an answer to anything in the catalogue.', 'Noted, and not written down.'],
    won: ['noon: Struck out. Then there is only... “Lot one. One island.” That is all it says.', 'vane: Without a view? Without quiet? I have nineteen better ones. I shall go and sit among them.', 'noon: Then I have no bidder. I must ask what I am bid, and I must take the first thing I am given. That is the law as well.', { bids: true }],
    lost: ['noon: Nobody is listening. I shall begin again. I am quite used to it.', 'He says something that is not so, and I say why it is not. It cannot be that hard.'],
});
const BOX = (s) => (s.character ? 'Two is enough. It is only a small island.' : s.amoryC && s.bellC ? ['They only just go in. One of them has an appendix.', '!plate_click', { lose: 'forms', character: true }, 'From the lane I hear two people shouting over a wall. It is the longest talk they have had in forty years.', 'It sounds as if they were enjoying it.'] : s.amoryC || s.bellC ? 'One complaint is an opinion. It wants the other side of the wall as well.' : 'An empty form is not a complaint. It is stationery.');
const FISHED = ['He opens one eye. He opens the other.', '!cat_meow', { lose: 'herring', quiet: true }, 'He comes out backwards, takes the herring, and goes down to the beach to see about the rest of them.', 'bo: In March I was in the middle of a note. Would you excuse me?', '!moose_call', 'bo: There. That was the end of it. And this is how it goes on!'];

// The door on the hill, with somebody behind it.
const DOOR = (s) => [
    ['I knock.', '!plate_click', 'door: Name?', 'I say my name.', 'door: You are not on until the next scene.', { knocks: 1 }],
    ['I open it, quickly.', '!door', 'Behind it is a hill, and the sea, and a door, and somebody in my clothes just going in.', '!door', 'I shut it. Behind me, a door shuts.', { knocks: 2 }],
    ['door: Will you please keep that closed! There are people in here being a sunrise.', 'At ten to twelve?', 'door: We are running a little behind.', { knocks: 3 }],
    ['door: We are all very pleased with you. Go away.'],
][Math.min(s.knocks ?? 0, 3)];
// What my understudy would do (understudy.js), in the order in which it goes best.
const HINTS = [
    [(s) => !s.button, 'There is a button on the beach. I would pick it up. One never knows what one will be asked for.'],
    [(s) => !s.told || (!s.character && !s.has.includes('forms')), 'I would have a word with the auctioneer about the law. And then I would ask for the forms.'],
    [(s) => !s.character && !s.amoryCross, 'She gives him a cake every week, and he is so grateful. I would take one out of that wall and show her where they go.'],
    [(s) => !s.character && !s.bellCross, 'There is paper under the cake on her table. I have read it. It rhymes. He ought to see it.'],
    [(s) => !s.character && !(s.amoryC && s.bellC), 'They are cross now, both of them. People who are cross like a form.'],
    [(s) => !s.character, 'Two complaints, filled in on both sides. There is a box for those on the green.'],
    [(s) => !s.quiet && !s.anchor, 'The lady with the boat has nothing to hold it with. What is there two thousand of here, and heavy?'],
    [(s) => !s.quiet, 'You have a herring, and there is a cat in the tuba. I would introduce them.'],
    [(s) => !s.view && !s.painted && !s.jumper && !s.has.includes('blue'), 'The painter is tired of that view. I would ask him for something horrid, and for a little blue while you are there.'],
    [(s) => !s.view && !s.painted && !s.jumper, 'That blue is just the blue that she needs for her knitting.'],
    [(s) => !s.view && !s.painted && !s.plan, 'He only wants what there is one of. I have never seen another jumper with three sleeves.'],
    [(s) => !s.view && !s.painted, 'The painter asked for something horrid. You have a drawing of it.'],
    [(s) => !s.view, 'A picture belongs where people look. They all look through that telescope.'],
    [(s) => !s.bids, 'I would go up to the auctioneer now. When he praises a thing, tell him what you have done to it.'],
    [() => true, 'You have a button. That is more than anybody else has offered.'],
];

export default {
    id: 'going', name: 'Going, Going', mark: 'story.going', tune: 'sold',
    says: 'GOING, GOING. It is a bright morning, ten minutes to twelve. A board on the beach says GOING. The board behind it says GOING. Then there is a post without a board.',
    hour: 11.83, weather: 'clear',   // (it is always then)
    gift: { coins: 120, things: { 'f.dining': 1 } },
    end: 'They have given you a deed, a kitchen table and 120 coins. You read the deed in the boat. “One island, sold for one button. View, quiet and good neighbours to be put back by the owner. The owner is included in the lot.”',
    // ---------- the land ----------
    at: [1590, -760],
    land: {
        seed: 7703, high: 1.4, woods: 0.8, rough: 4,
        blobs: [[0, 8, 34, 30], [-42, 8, 28, 26], [-28, -30, 28, 24], [44, -10, 30, 30], [4, 36, 24, 18]],
        from: [2, 36], to: [2, 12],
        hills: [{ at: [47, -17], r: 21, top: 9, high: 5 }],
        flats: [{ x0: -20, z0: -13, x1: 22, z1: 17, h: 2 }, { x0: -62, z0: -7, x1: -25, z1: 20, h: 1 }, { x0: -43, z0: -44, x1: -11, z1: -18, h: 2 }, { x0: -14, z0: 25, x1: 22, z1: 38, h: 1 }],
        bare: [[-24, -10, 26, 66], [-66, -2, -20, 46], [-48, -40, -6, -4], [22, -26, 66, 26]],
        ways: [[[2, 12], [-6, 9.6], [-14, 8.6], [-24, 10.4], [-31, 11]], [[-6, -6], [-13, -12], [-20, -20], [-26, -25]], [[2, 12], [9, 7.6], [17, 5.4], [26, 3], [34, -4], [41, -11]]],
        paved: [[-5, -8, 5, 0]],
        floors: [[-10, -8, 14, 12], [-56, -3, -28, 12], [-36, -40, -20, -24]],
        sands: [[4, 46, 22, 12]],
        groves: [[-36, -46, 9, 3], [-16, -44, 7, 3], [8, -22, 9, 4], [-52, -13, 9, 3]],
    },
    scenery: [
        // the beach
        ['nameboard', -4.6, 39.4, 0.1, { text: 'GOING' }], ['nameboard', -8.2, 36.9, 0.1, { text: 'GOING' }], ['nameboard', -11.6, 34.6, 0.1, {}], ['boatsign', 5.6, 47.4], ['skiff', 18.2, 50.6, 0.5], ['bucket', 13.4, 44], ['netpile', 17.6, 41.6], ['coatbutton', -1.8, 42.6, 0, { if: (s) => !s.button }], ['cat', 14.8, 44.5, 0.6, { if: (s) => s.quiet }],
        // the green
        ['podium', 0, -5, 0], ['saleboards', 0, -10.2, 0], ['garland', -11.6, -8.8, 0, { to: [11.6, -8.8] }], ['chairs', -5.6, 5, 0, { n: 4, rows: 3 }], ['chairs', 5.6, 5, 0, { n: 4, rows: 3 }], ['complaints', 10.5, -4.2, -0.2], ['flowers', -8, -6.4], ['flowers', 7, -7.4], ['crates', -13.4, -4.6, 0.4, { seed: 9 }], ['suitcase', 9.4, 2.4, 0.5], ['gnome', 13.6, -2.2, -0.3, { if: (s) => s.posted, wave: true }], ['gnomesign', 14.5, -2.5, -0.3, { if: (s) => s.posted, words: () => ['LOT TWO', 'NO RESERVE'] }],
        // the lane
        ['house', -51, -1.5, 0, { w: 8, d: 6, h: 3.4, wall: 0xf0dcc4, roof: 0xb0604a, door: 0x5f8f86, lit: 0, chimney: true }], ['house', -34, -1.5, 0, { w: 8, d: 6, h: 3.4, wall: 0xcfdce0, roof: 0x4f6a80, door: 0xb0604a, lit: 0 }],
        ['cakewall', -42.4, 6.5, Math.PI / 2, { w: 9 }], ['teatable', -49.2, 6.6], ['flowers', -54.6, 2.4], ['flowers', -47.6, 2.4], ['flowers', -37.4, 2.4], ['flowers', -30.8, 2.4], ['bench', -32.6, 5.4, 0],
        // the bandstand
        ['bandstand', -28, -35, 0], ['tuba', -25.9, -27.6, 0], ['chairs', -28, -21.4, 0, { n: 3, rows: 1 }], ['bench', -36.5, -26, 0.5], ['stump', -18, -28],
        // the hill
        ['telescope', 47, -19, 0], ['easel', 40.4, -13.4, 0.35], ['canvases', 37, -15.4, 0.2], ['bench', 51.4, -15.4, -0.3], ['palmsign', 43.8, -9.6, 0, { text: 'THE VIEW' }], ['stagedoor', 53.2, -19.4, -0.25],
    ],
    // ---------- the places ----------
    places: {
        beach: {
            name: 'the beach', area: [-22, 22, 30, 66], view: { at: [4.6, 44.8], far: 30, up: 0.58, back: 0.82 },
            enter: (s) => !s.came && [{ came: true }, 'GOING. And behind it, GOING. I hope I am not late for the third one.'],
            spots: {
                boards: { name: 'the boards', at: [-8.2, 36.9], r: 1.6, h: 1.8, stand: [-6.2, 40.6], look: 'GOING. GOING. The third post has two nails in it already, and somebody has left a hammer.', no: { Take: 'tove: Leave them, dear. That is the name of the place, as well.' } },
                button: { name: 'something on the sand', at: [-1.8, 42.6], r: 0.5, h: 0.4, stand: [-1.6, 44], verb: 'Take', if: (s) => !s.button, look: 'A coat button. I am missing one just like it.' },
                bucket: { name: 'the bucket', at: [13.4, 44], r: 0.45, h: 0.6, stand: [12.8, 45.8], look: (s) => (s.quiet ? 'Herring, and a cat looking at herring. Neither of them blinks.' : 'Herring. They are looking up as if they were waiting to be introduced.'), no: { Take: (s) => (s.anchor ? 'tove: You had yours, dear.' : ['tove: They are for swapping. What I want is an anchor.', { wantsAnchor: true }]) } },
                skiff: { name: (s) => (s.anchor ? 'the boat with a cake on a rope' : 'the boat that keeps leaving'), at: [18.2, 50.6], r: 1.8, h: 1, stand: [15.4, 47], look: (s) => (s.anchor ? 'It pulls at its rope. The cake does not notice.' : 'A small blue boat. It goes out a little, and is pulled in, and goes out a little.'), no: { Use: 'tove: It would only leave with you.' } },
                cat: { name: 'the cat', at: [14.8, 44.5], r: 0.4, h: 0.5, stand: [15, 46.2], if: (s) => s.quiet, look: 'He has got rid of March completely.', no: { Take: 'He lets me lift the front half.', 'Talk to': 'He says one word. It is a good one.' } },
                rowboat: { name: 'your rowing boat', at: [5.6, 47.4], r: 0.9, h: 1.4, stand: null, verb: 'Walk to', boat: true, look: 'The boat I came in. Somebody has tied a label to it: “Lot 2?”' },
            },
            exits: [{ to: 'green', at: [2, 33], goal: [2, 9] }],
        },
        green: {
            name: 'the green', area: [-21, -14, 24.5, 21.9], view: { at: [0.5, 1.6], far: 27, up: 0.6, back: 0.8 },
            enter: (s) => !s.seen && [{ seen: true }, 'Twenty-four chairs, and nobody in them. It is the best attended thing I have seen in weeks.'],
            spots: {
                norbert: { name: 'lot two', at: [13.6, -2.2], r: 0.45, h: 1, stand: [12.8, -0.4], if: (s) => s.posted, verb: 'Talk to', look: 'A garden ornament, with a ticket. “Lot two. One gnome. Has travelled.”', no: { Take: 'gnome: Not before the hammer! It has to look legal.', Open: 'gnome: I beg your pardon!', Use: 'gnome: I am not for use. I am for sale.' } },
                chairs: { name: 'the chairs', at: [-5.6, 5], r: 2.4, h: 0.9, stand: [-1.4, 6], look: 'There is a card on each of them: RESERVED. Every card is in the same handwriting.', no: { Use: 'I sit down. The auctioneer looks so happy that I get up again.' } },
                saleboards: { name: 'the large boards', at: [0, -10.2, 1], r: 3, h: 2, stand: [3.4, -7.4], look: 'GOING, GOING, and room for a third. It has been measured very carefully.' },
                box: { name: 'the complaints box', at: [10.5, -4.2], r: 0.6, h: 1.4, stand: [10.2, -2.2], look: (s) => (s.character ? 'Two complaints. It has never been so full. It looks a little taller.' : '“COMPLAINTS. We should love to hear them.” It is empty. A spider has moved in, and seems to have nothing to say against it.'), no: { Open: 'noon: It is not locked! It has never had to be.', Use: 'I call into it that the chairs are hard. It has a good echo. That is not a complaint, apparently.' } },
                trunk: { name: 'the lady’s small case', at: [9.4, 2.4], r: 0.45, h: 0.7, stand: [9, 4], look: 'A case with nineteen labels on it. Each is the name of an island. There is room for one more, and it has been dusted.', no: { Open: 'vane: They do not like the light.', Take: 'vane: One does not take. One acquires.' } },
            },
            exits: [{ to: 'beach', at: [2, 9.4], goal: [2, 36] }, { to: 'lane', at: [-11.4, 7], goal: [-31, 10.2] }, { to: 'bandstand', at: [-11.6, -10.6], goal: [-22.4, -22.6] }, { to: 'hill', at: [13, 4.4], goal: [38.4, -9] }],
        },
        lane: {
            name: 'the lane', area: [-68, -10, -21.1, 34], view: { at: [-41.4, 4.4], far: 27 },
            spots: {
                wall: { name: 'the garden wall', at: [-42.4, 6.5], r: 1.3, h: 1.4, stand: [-40.6, 8.4], look: (s) => (s.character ? 'There are two people at it, one on each side, telling each other everything.' : 'A low brown wall, very well laid. The stones are all round, and all the same size, and there are seeds in them.'), no: { Use: 'I lean on it. It smells faintly of caraway.' } },
                tin: { name: 'the cake tin', at: [-49.2, 6.6, 0.7], r: 0.5, h: 0.6, stand: [-49, 8.6], look: (s) => (s.poem ? 'A tin with a cake in it. It has a new lining: “Ode, on a Gate”.' : 'A cake, still warm, in a tin lined with paper. There is writing on the paper. It rhymes.'), no: { Open: 'It is open. It is cooling. The cake is not going to get any softer.' } },
                gate: { name: 'the two gates', at: [-42.4, 12.6], r: 1, h: 0.8, stand: [-42.4, 14.6], look: 'Two gates, side by side, both oiled, both shut. Each of them has a small sign: “Do not trouble yourself.”' },
            },
            exits: [{ to: 'green', at: [-29, 8.6], goal: [-9.6, 8.6] }],
        },
        bandstand: {
            name: 'the bandstand', area: [-50, -50, -8, -14.1], view: { at: [-28, -28.5], far: 26, up: 0.55, back: 0.84 },
            spots: {
                stand: { name: 'the bandstand', at: [-28, -35, 0.5], r: 3, h: 3, stand: [-29.6, -28.6], look: 'Room for a band of twelve. Eleven of them were asked to be somewhere quieter.' },
                tuba: { name: 'the tuba', at: [-25.9, -27.6], r: 0.6, h: 0.9, stand: [-25.6, -25.8], look: (s) => (s.quiet ? 'A tuba, warm from use. There is some cat hair on the high notes.' : 'A tuba, polished all over. Out of the top come two ears and the end of a tail.'), no: { Use: (s) => (s.quiet ? 'bo: I have only just got it back!' : 'I blow, a little. It purrs.'), Take: 'bo: It takes two to carry it. Three, at the moment.' } },
                sleeper: { name: 'the cat in the tuba', at: [-25.9, -27.6, 1], r: 0.45, h: 0.7, stand: [-25.6, -25.8], if: (s) => !s.quiet, look: 'He fits so well that one wonders which was made for which.', no: { Take: 'I get hold of the middle. There seems to be nothing but middle.', 'Talk to': 'One ear turns round, and turns back.', Open: 'bo: Never open a cat.' } },
            },
            exits: [{ to: 'green', at: [-19.4, -22.6], goal: [-8.6, -7.6] }],
        },
        hill: {
            name: 'the hill', area: [24.6, -46, 76, 26], view: { at: [44.2, -13.6], far: 26, up: 0.5, back: 0.87, y: 1.6 },
            enter: (s) => !s.wept && [{ wept: true }, 'Oh.', 'It really is a very good view.'],
            spots: {
                door: { name: 'the stage door', at: [53.2, -19.4], r: 0.9, h: 2.6, stand: [53, -17.2], look: 'A door, standing by itself on the grass. I walk all the way round it. On the back it says: KCAB.' },
                telescope: { name: 'the telescope', at: [47, -19], r: 0.7, h: 1.7, stand: [46.6, -17], look: (s) => (s.view ? 'I look through it. Gravel, as far as one can see, and over it a lid. I have to sit down for a moment.' : 'Sea, and light on the sea, and one sail that is exactly where a sail should be. “Certified view”, says a small brass plate.'), no: { Use: (s) => (s.view ? 'Once was enough.' : 'I turn it a little to the left. It is just as beautiful there. It is relentless.'), Take: 'It is screwed to the hill.' } },
                easel: { name: 'the easel', at: [40.4, -13.4], r: 0.7, h: 1.7, stand: [41.6, -11.6], look: (s) => (s.painted ? 'He has begun another. It is of the back of the easel. “There is so much out there”, he says.' : 'The sea, the light, the sail. The paint is still wet, and so are my eyes.'), no: { Take: (s) => (s.painted ? 'anselm: That one is not nearly horrid enough yet.' : 'anselm: Take one from the heap! Take ten!') } },
                canvases: { name: 'the heap of paintings', at: [37, -15.4], r: 0.9, h: 1.1, stand: [37.4, -13.2], look: 'The view. The view. The view, in rain. The view. Four hundred of them, and in one there is a gull.', no: { Take: 'Put in front of that telescope, one of these would make no difference at all.' } },
            },
            exits: [{ to: 'green', at: [36, -8.6], goal: [10.6, 6] }],
        },
    },
    // ---------- things that speak, and what one has done elsewhere (engine.js) ----------
    voices: { door: { at: [53.2, -19.4], h: 2.2, color: '#ffc9a0', voice: { hz: 176, rate: 36 } }, gnome: { at: [13.6, -2.2], h: 1.3, color: '#ffb39a', voice: { hz: 420 } } },
    from: { posted: 'home.gnome' },
    // ---------- the people ----------
    people: {
        double: understudy({ at: [-11.6, 1.2], yaw: 0.5, hints: HINTS, parts: ['It is being perfectly useful as it is.', 'It is just as described.', 'It is in the catalogue. I had better leave it.'] }),
        noon: {
            name: 'the auctioneer', at: [0, -6.3], yaw: 0, stand: [0, -2.6], voice: { hz: 142, rate: 36 }, color: '#ffd27a', look: { hair: 1, hairColor: 4, top: 4, topColor: 7, bottom: 0, bottomColor: 8, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 0, skin: 0, lashes: 0 },
            seen: 'He is holding a hammer the way other people hold a baby.',
            declines: (s) => (s.bids ? 'I should be obliged to take it. Please do not. Give me something one can put in a drawer.' : 'Not before the bidding, please. After it I am not allowed to refuse.'),
            talk: {
                hello: (s) => (s.bids ? 'noon: I have to take the first thing I am given. Do hurry, there is a wasp looking at me.' : ready(s) ? 'noon: I feel that something is not quite as it was. But one cannot put off noon.' : s.told ? 'noon: Ten to twelve! There is just time to look round.' : ['noon: Welcome, welcome! Do sit anywhere. There are twenty-four places, and one of them is yours.', 'noon: The sale is at noon. It is ten to twelve.']),
                lines: (s) => (s.duel ? bidding.lines(s) : [
                    ['what', 'What is being sold?', ['noon: The island! Lot one. There is no lot two, so I like to take my time over it.', 'noon: Do have a catalogue. It is only the one page, but every word of it is so.', '!ui_find', { told: true, get: 'catalogue' }], (o) => !o.told],
                    ['people', 'You cannot sell an island with people on it!', ['noon: Of course one can. They are in the catalogue, under “good neighbours”.'], (o) => o.told && !o.bids],
                    ['law', 'And if something in the catalogue is not so?', ['noon: Then I must strike it out! “Nobody shall be sold what is not so.” It is the only law we have, and I am very fond of it.', 'noon: A view, quiet, and good neighbours. I looked into them myself, at ten to twelve.', { law: true }], (o) => o.told && !o.law],
                    ['forms', 'Could I have a complaint form?', ['noon: A form! Oh, do! Nobody has ever... Here. Take several.', 'noon: It must be a neighbour, mind, and the neighbour must mean it. Then into the box.', { get: 'forms', forms: true }], (o) => o.law && !o.forms],
                    ['who', 'Who is going to buy it?', ['noon: We have the one bidder. One is plenty. It makes it so much easier to tell who has won.', 'noon: A Mr Pleasant sends his regrets. He always does. We have a drawer for them.'], (o) => !o.bids],
                    ['begin', 'It is noon.', (o) => ['noon: Is it? It is! Oh, how exciting. Ladies and gentlemen!', ...bidding.begin(o)], (o) => ready(o) && !o.bids],
                ]),
                held: (s) => !!s.duel,
                leave: 'I will look round.', bye: 'noon: Do! It is all still here.',
            },
        },
        vane: {
            name: 'the collector', at: (s) => (s.bids ? [11.6, 0.4] : [8, 1.2]), yaw: (s) => (s.bids ? 0.4 : Math.PI * 0.85), voice: { hz: 238, rate: 24 }, color: '#eeb0e4', look: { hair: 3, hairColor: 0, top: 2, topColor: 5, bottom: 1, bottomColor: 8, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 1 },
            seen: 'Gloves, and a small notebook. She looks at the island as one looks at a cake.',
            declines: (s) => (s.bids ? 'I have stopped collecting for today.' : 'There is more than one of those. I can tell.'),
            talk: {
                hello: (s) => (s.bids ? 'vane: Nineteen is a perfectly good number.' : s.metVane ? 'vane: You are standing in front of my island.' : ['vane: Do not tread on that, please. I shall be needing it.', 'That is the grass.', 'vane: Precisely.', { metVane: true }]),
                lines: [
                    ['many', 'Do you collect islands?', ['vane: I have nineteen. I keep them in the sea, where I can find them.', 'And what do you do with them?', 'vane: Do? I have them.'], (s) => !s.bids],
                    ['plan', 'What will you do with this one?', ['vane: I have had it drawn. There. The sea is taken away, and then gravel, and over everything a lid.', 'It is the most horrible drawing I have ever seen.', 'vane: Thank you. There is a label, too.', { sawPlan: true }], (s) => !s.bids && !s.plan],
                    ['swap', 'May I have that drawing?', ['vane: I never give. I swap. And only for a thing there is one of, in the whole world.', 'vane: One. Not a pair. I was once given a pair.', { swap: true }], (s) => s.sawPlan && !s.plan && !s.bids],
                ],
                leave: 'Excuse me.', bye: 'vane: Mind the grass.',
            },
        },
        amory: {
            name: 'Miss Amory', at: (s) => (s.character ? [-44.6, 7.4] : [-46.6, 7.2]), yaw: (s) => (s.character ? Math.PI / 2 : 0), voice: { hz: 256, rate: 29 }, color: '#ffa9b8', look: { hair: 6, hairColor: 4, top: 3, topColor: 0, bottom: 1, bottomColor: 2, shoes: 0, shoeColor: 2, sole: 0, acc: 1, accColor: 0, skin: 1, lashes: 1 },
            seen: (s) => (s.character ? 'She is purple in the face, and ten years younger.' : 'She is knitting without looking at it. It may be looking at her.'),
            declines: 'How sweet of you. I should only have to dust it.',
            talk: {
                hello: (s) => (s.character ? 'amory: Not now, dear, I am telling him about 1987!' : s.amoryCross ? 'amory: As a wall! As a WALL!' : s.metAmory ? 'amory: Hello again, dear. Everything is still lovely.' : ['amory: Good morning! Is it not a lovely morning? It says so in the catalogue.', { metAmory: true }]),
                lines: [
                    ['neighbour', 'What is your neighbour like?', ['amory: Mr Bell? A dear, dear man. I bake him a seed cake every week. Forty years! That is two thousand and eighty cakes.', 'amory: He has never said one word about them. I do sometimes wonder.', { cakes: true }], (s) => !s.amoryCross],
                    ['sleeves', 'That jumper has three sleeves.', ['amory: I began it before I knew who it was for. One should not close any doors.', 'amory: There is not another like it. It only wants a blue cuff, and I am quite out of blue.', { wantsBlue: true }], (s) => !s.jumper],
                    ['complain', 'Is there nothing you would like to complain about?', (s) => (s.amoryCross ? 'amory: Is there a form for it? A long one?' : 'amory: Here? What would one complain about? They would have to take down the box.'), (s) => !s.amoryC],
                    ['poems', 'What do you do with his poems?', ['amory: Oh, they are just the right size for a cake tin! I told him that I keep them where it is warm.', { tins: true }], (s) => s.knowsPoems && !s.character],
                ],
                leave: 'Good morning, then.', bye: (s) => (s.amoryCross ? 'amory: Is it?' : 'amory: Lovely!'),
            },
        },
        bell: {
            name: 'Mr Bell', at: (s) => (s.character ? [-40.2, 7.4] : [-37.6, 7.6]), yaw: (s) => (s.character ? -Math.PI / 2 : 0), voice: { hz: 118, rate: 26 }, color: '#a6cff5', look: { hair: 1, hairColor: 4, top: 3, topColor: 3, bottom: 0, bottomColor: 14, shoes: 2, shoeColor: 3, sole: 5, acc: 2, accColor: 3, skin: 2, lashes: 0 },
            seen: (s) => (s.character ? 'He has found his voice. It was under the other one.' : 'He has a trowel in one hand and a pencil behind each ear.'),
            declines: 'Very kind. I could not. No, really. I could not.',
            talk: {
                hello: (s) => (s.character ? 'bell: Seeds! For forty years! In my teeth!' : s.bellCross ? 'bell: There is butter on the third verse.' : s.metBell ? 'bell: Mind the wall. It is not quite dry.' : ['bell: Ah. Good morning. I am just finishing a wall.', 'bell: I have been just finishing it for forty years. The material keeps arriving.', { metBell: true }]),
                lines: [
                    ['neighbour', 'What is your neighbour like?', ['bell: Miss Amory? A saint. Every week she brings me a seed cake.', 'bell: I cannot bear seeds. Nobody can tell her that. So I put them to use.', 'He looks at the wall, and then very quickly at something else.', { wall: true }], (s) => !s.bellCross],
                    ['poems', 'What are the pencils for?', ['bell: I write her a poem, every Sunday. I put it under the door, and I run.', 'bell: She says that she keeps them where it is warm. I think of that a good deal.', { knowsPoems: true }], (s) => !s.bellCross],
                    ['complain', 'Is there nothing you would like to complain about?', (s) => (s.bellCross ? 'bell: I should want a form with a good deal of room on it.' : 'bell: I would not like to be a trouble to anybody. I should have to complain about that.'), (s) => !s.bellC],
                    ['strong', 'Is that wall strong?', ['bell: We had a storm in the spring that took the roof off the chapel. The wall got better.'], (s) => s.wall],
                ],
                leave: 'I will leave you to it.', bye: 'bell: Most kind.',
            },
        },
        bo: {
            name: 'the tuba player', at: [-28.2, -27.8], yaw: 0, voice: { hz: 96, rate: 25 }, color: '#ffb884', look: { hair: 5, hairColor: 2, top: 2, topColor: 6, bottom: 0, bottomColor: 8, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 3, lashes: 0 },
            seen: (s) => (s.quiet ? 'He is taking a breath. I take one too, to be safe.' : 'He is standing so still that a moth has taken him for furniture.'),
            declines: 'Not while my hands are shaking.',
            talk: {
                hello: (s) => (s.quiet ? ['!moose_call', 'bo: Did you like that one? There are more!'] : s.metBo ? 'bo: Sh.' : ['bo: Sh! He is asleep.', { metBo: true }]),
                lines: [
                    ['play', 'Why do you not play?', ['bo: There is a cat in it. He went in on the ninth of March, in the middle of a note.', 'bo: One does not wake a cat.', { catKnown: true }], (s) => !s.quiet],
                    ['loud', 'Is it loud?', ['bo: Loud? When I practised, they moved the sea back.', 'bo: This was not a quiet island, once. Then came the ninth of March, and then the catalogue.'], (s) => !s.quiet],
                    ['out', 'What would get him out?', ['bo: He is a cat of principle. So: a herring.', { wantsFish: true }], (s) => s.catKnown && !s.quiet],
                    ['more', 'Do you know anything soft?', ['bo: I know what it is. I have read about it.'], (s) => s.quiet],
                ],
                leave: 'I will be quiet, then.', bye: (s) => (s.quiet ? 'bo: WHAT?' : 'bo: Thank you.'),
            },
        },
        tove: {
            name: 'the angler', at: [11.8, 44.8], yaw: 0.2, voice: { hz: 208, rate: 23 }, color: '#a2ead9', look: { hair: 4, hairColor: 3, top: 0, topColor: 10, bottom: 3, bottomColor: 3, shoes: 1, shoeColor: 3, sole: 0, acc: 2, accColor: 4, skin: 1, lashes: 1 },
            seen: 'She has a rod, and a line, and no hook. It makes for a very relaxed sort of fishing.',
            declines: 'I have a bucket, dear. That is one thing more than I need already.',
            talk: {
                hello: (s) => (s.metTove ? 'tove: Hello, dear. They are not biting. I have not asked them to.' : ['tove: Hello, dear. Have you come to buy, or are you included?', { metTove: true }]),
                lines: [
                    ['fish', 'Could I have a herring?', ['tove: They are for swapping. My boat keeps leaving. It is the only one here that does.', 'tove: If you find me something for an anchor, dear. It must be heavy, and it must have given up.', { wantsAnchor: true }], (s) => !s.anchor],
                    ['hook', 'There is no hook on that line.', ['tove: It is quieter without. They jump into the bucket anyway. Out of politeness, I think.']],
                    ['sold', 'Does it not bother you to be sold?', ['tove: I have been sold twice. One hardly feels it. It is mostly paper.', 'tove: But they say that this one has a lid.']],
                ],
                leave: 'Good luck with the fish.', bye: 'tove: And you with yours, dear.',
            },
        },
        anselm: {
            name: 'the painter', at: [42.4, -13], yaw: -0.3, voice: { hz: 168, rate: 33 }, color: '#cdbdff', look: { hair: 0, hairColor: 1, top: 1, topColor: 9, bottom: 0, bottomColor: 15, shoes: 0, shoeColor: 0, sole: 1, acc: 0, accColor: 0, skin: 0, lashes: 0 },
            seen: (s) => (s.painted ? 'He is covered in grey, and beaming.' : 'There is blue on his hands, his shirt and his sandwich.'),
            declines: 'Is it beautiful? Then please, no.',
            talk: {
                hello: (s) => (s.painted ? 'anselm: Gravel! I dream of it!' : s.metAnselm ? 'anselm: It is still there. I keep checking.' : ['anselm: Do not say it. “What a lovely view.” I know. I have been up here for eleven years.', { metAnselm: true }]),
                lines: [
                    ['horrid', 'Could you not paint something else?', ['anselm: Something horrid! I would give anything! But I can only paint what is in front of me, and look at it!', 'anselm: Bring me one truly horrible thing to look at. I will paint it so that you never sleep again.', { wantsHorrid: true }], (s) => !s.painted],
                    ['blue', 'Have you any blue to spare?', ['anselm: Blue? Take it! Take it away! There is nothing else in the box!', '!ui_find', { get: 'blue', blue: true }], (s) => s.wantsBlue && !s.blue],
                    ['plate', 'What is the brass plate on the telescope?', ['anselm: A man comes at ten to twelve, looks through it, and writes “yes”.', 'anselm: He never looks past it. Nobody does. Whatever is in that telescope, that is the view.'], (s) => !s.view],
                    ['show', 'How does it feel to be exhibited?', ['anselm: One picture, seen by everybody who comes up here, and they all have to sit down. It is what one dreams of.'], (s) => s.view],
                ],
                leave: 'I will let you work.', bye: (s) => (s.painted ? 'anselm: Bring gravel!' : 'anselm: That is what they all say.'),
            },
        },
    },
    // ---------- what one can carry ----------
    things: {
        button: { name: 'the button', look: 'A coat button, with four holes. I am missing one just like it. It cannot be worth much to anybody else.', icon: '<circle cx="24" cy="24" r="15" fill="#b0566a"/><circle cx="24" cy="24" r="11" fill="#c9738a"/><g fill="#3a1c24"><circle cx="20" cy="20" r="2.3"/><circle cx="28" cy="20" r="2.3"/><circle cx="20" cy="28" r="2.3"/><circle cx="28" cy="28" r="2.3"/></g>' },
        catalogue: { name: 'the catalogue', look: (s) => `“Lot 1. One island, with ${[['view', 'a view'], ['quiet', 'quiet'], ['character', 'good neighbours']].map(([k, t]) => (s[k] ? `${t} (no longer so)` : t)).join(', ')}.” ${ready(s) ? 'Somebody should tell the auctioneer that it is noon.' : 'Every word of it is so. At the moment.'}`, icon: '<rect x="10" y="7" width="28" height="34" fill="#f4ecd8"/><rect x="14" y="11" width="20" height="4" fill="#b23a2e"/><path d="M14 21h20M14 27h20M14 33h13" stroke="#6b6257" stroke-width="2"/>' },
        forms: { name: (s) => (s.amoryC && s.bellC ? 'the two complaints' : s.amoryC || s.bellC ? 'one complaint and a form' : 'the complaint forms'), look: (s) => (s.amoryC && s.bellC ? 'Two complaints. They have both gone on to the back, and up the side.' : s.amoryC ? 'Miss Amory has filled in one of them, and underlined it until it tore.' : s.bellC ? 'Mr Bell has filled in one of them. It rhymes, but it is not a poem.' : '“I wish to complain about: ______.” The line is very short. They cannot have expected much.'), icon: '<rect x="13" y="6" width="25" height="32" fill="#e9d9a8"/><rect x="9" y="10" width="25" height="32" fill="#f7efd2"/><path d="M13 17h17M13 23h17M13 29h10" stroke="#a83f3c" stroke-width="2"/>' },
        cake: { name: 'the seed cake', look: 'A seed cake, from the bottom row. It has been in the wall since some time in the spring. I knock on it. It sounds occupied.', icon: '<path d="M8 22c0-5 32-5 32 0v11c0 5-32 5-32 0z" fill="#9a6b3c"/><ellipse cx="24" cy="22" rx="16" ry="4.6" fill="#c99a5a"/><g fill="#4a3420"><circle cx="17" cy="21" r="1.2"/><circle cx="24" cy="23" r="1.2"/><circle cx="30" cy="21" r="1.2"/><circle cx="15" cy="30" r="1.2"/><circle cx="27" cy="32" r="1.2"/></g>' },
        poem: { name: 'the baked poem', look: '“To A., who bakes. Your gate is green, your step is light...” After that there is a ring of butter, and it goes on about caraway.', icon: '<path d="M10 9l26-2 3 32-27 2z" fill="#e2bd7c"/><path d="M15 15l17-1M15 21l19-1M16 27l15-1M16 33l18-1" stroke="#6b4a24" stroke-width="1.8"/><circle cx="27" cy="25" r="8" fill="#c08a3c" opacity=".45"/>' },
        blue: { name: 'the tube of blue', look: 'Blue, the large size. He has written on it: “Not again.”', icon: '<path d="M17 12h14l4 27H13z" fill="#d7dde2"/><path d="M15.5 24h17l1.6 10H14z" fill="#2f6fc0"/><rect x="20" y="6" width="8" height="6" fill="#2f6fc0"/>' },
        jumper: { name: 'the jumper with three sleeves', look: 'It is very well made. One looks for the mistake, and there is none. There is a sleeve.', icon: '<path d="M16 10h16l9 10-5 5-4-4v20H16V21l-4 4-5-5z" fill="#c9573f"/><path d="M20 24h8l1 15h-7z" fill="#d97a5c"/><rect x="21" y="36" width="8" height="4" fill="#2f6fc0"/>' },
        plan: { name: 'the horrible drawing', look: '“The Island, Improved.” Gravel. A lid. A label. In one corner somebody has drawn a person, to show how small it will all look.', icon: '<rect x="7" y="10" width="34" height="28" fill="#cfd6d8"/><path d="M11 32h26" stroke="#5c6468" stroke-width="5"/><path d="M12 28c2-14 22-14 24 0" stroke="#5c6468" stroke-width="2.2" fill="none"/><circle cx="24" cy="15" r="1.6" fill="#5c6468"/>' },
        picture: { name: 'the horrid painting', look: 'I have a quick look, with one eye. He is a very great painter.', icon: '<rect x="7" y="9" width="34" height="30" fill="#8a5a34"/><rect x="11" y="13" width="26" height="22" fill="#6f7478"/><path d="M11 30l6-3 5 3 6-4 9 4v5H11z" fill="#45494c"/>' },
        herring: { name: 'the herring', look: 'It looks at me with great understanding.', icon: '<path d="M6 25c6-10 22-10 29 0-7 9-23 9-29 0z" fill="#9fb6c4"/><path d="M34 25l9-7v14z" fill="#7f98a8"/><circle cx="13" cy="23" r="1.8" fill="#1c2024"/><path d="M19 20c2 3 2 7 0 10" stroke="#6b8494" stroke-width="1.6" fill="none"/>' },
    },
    // ---------- what follows from what ----------
    does: {
        'Open door': DOOR, 'Use door': DOOR, 'Talk to door': DOOR, 'Take door': 'door: Put us DOWN!',
        'Talk to norbert': (s) => (s.metLot ? ['gnome: Going... going... Say it with me, Pockets. It is the third one that I like.'] : [{ metLot: true }, 'gnome: Shh. I am lot two.', 'Norbert! Who is going to buy you?', 'gnome: I have had an offer already. Nothing! I accepted at once.', 'gnome: They are taking me away on Thursday. I have not asked where to. One does not like to seem keen.']),
        'Take button': ['A coat button. I am missing one just like it.', '!pick_stone', { get: 'button', button: true }],
        'Take box': 'noon: You are very welcome to complain about it.', 'Use forms box': BOX,
        // the neighbours
        'Take wall': (s) => (s.has.includes('cake') ? 'One is as much as I can carry.' : s.character ? ['I take one out from between them. Neither of them notices.', { get: 'cake' }] : ['It comes out of the wall with a sound like a drawer. It is a seed cake.', '!ui_find', { get: 'cake' }]),
        'Take tin': (s) => (s.has.includes('poem') || s.poem ? 'There is another one under there. I have read enough.' : ['I lift the cake, and slide the paper out from under it. It is a poem. It is quite brown.', '!ui_find', { get: 'poem', poem: true }]),
        'Give cake amory': (s) => (s.amoryCross ? 'amory: Take it away! No, leave it. No. Take it away.' : ['amory: That is one of mine. That is the one from the fourteenth of April. Why is there mortar on it?', 'She looks at the wall. She looks at it for a long time, row by row. She is counting.', { amoryCross: true }, 'amory: Two thousand and eighty. He has made a WALL of me.']),
        'Give poem bell': ['bell: Where did you find... That is my handwriting. That is the one about the gate.', 'bell: There is a cake’s bottom on it. “Where it is warm.” Oh, it was warm. It was a hundred and eighty degrees!', { lose: 'poem', bellCross: true }],
        'Give forms amory': (s) => (s.amoryC ? 'amory: I have not finished being cross, but I have finished the form.' : s.amoryCross ? ['amory: Give me that. And the pencil. And turn round, dear, I do not want to be seen.', '!ui_click', { amoryC: true }, 'It takes both sides, and some of the table.'] : 'amory: But what should I put? “Everything is lovely”? I could put that.'),
        'Give forms bell': (s) => (s.bellC ? 'bell: Is there a second page?' : s.bellCross ? ['bell: I will be brief.', '!ui_click', { bellC: true }, 'He is not brief. He uses both pencils.'] : 'bell: Oh, I would not want to make a fuss. Please do not write down that I said so.'),
        'Give cake bell': 'bell: Ah. Would you put that back, please? Before anybody sees. It is holding up March.',
        'Give poem amory': 'amory: Yes, dear, those go under the cake. Shiny side up.',
        'Give forms bo': 'bo: I would complain about the cat, but he might read it.', 'Give forms tove': 'tove: What about, dear? I am sitting down.', 'Give forms anselm': 'anselm: “I wish to complain about: the view.” He would only think that I was joking.', 'Give forms vane': 'vane: I do not complain. I have things removed.', 'Give forms noon': (s) => (s.amoryC && s.bellC ? 'noon: Not to me! Into the box! Oh, I must not look.' : 'noon: Into the box, when there is something on them.'),
        // the quiet
        'Give cake tove': (s) => (s.anchor ? 'tove: One is enough, dear. Two, and the island would tip.' : ['tove: Now that has given up. That gave up a long time ago.', '!splash', { lose: 'cake', get: 'herring', anchor: true }, 'tove: Look at that. It has stopped leaving! Take a herring, dear. Take that one, he keeps staring.']),
        'Use cake skiff': (s) => (s.anchor ? 'It has one already.' : 'tove: Give it here, dear, there is a knot to this.'),
        'Give herring sleeper': FISHED, 'Use herring tuba': FISHED, 'Give herring bo': ['bo: Not to me! To him!', ...FISHED],
        'Give herring cat': 'He has one.', 'Give cake sleeper': 'The ears fold down. He knows about the cakes.',
        'Use button tuba': 'It would come out again at two hundred miles an hour, one day, and hit somebody.',
        // the view
        'Give blue amory': ['amory: Blue! That is wet, dear. Never mind, it will dry in the wool.', '!grow', { lose: 'blue', get: 'jumper', jumper: true }, 'amory: There. A blue cuff. You had better have it. I see now that it was not for anybody.'],
        'Give jumper vane': ['vane: Three sleeves. Is there another?', 'I should think not.', 'vane: Was there ever?', 'She has only just finished it, and she did not mean to begin.', { lose: 'jumper', get: 'plan', plan: true }, 'vane: One. In the whole world. Take the drawing. I have it by heart.'],
        'Give cake vane': 'vane: There are two thousand and seventy-nine others. I counted them as I came by.', 'Give button vane': 'vane: A button. There is always another button. That is what is wrong with buttons.', 'Give herring vane': 'vane: I see. And its twin is in the bucket.',
        'Give jumper bo': 'bo: One for each arm, and one for the cat. But I must keep my arms free.', 'Give jumper bell': 'bell: Did she... No. If I take it, there will be a jumper every week.', 'Give jumper anselm': 'anselm: That is wonderful. Take it away, I must not get used to it.',
        'Give plan anselm': ['anselm: What is... Is that gravel? Is that a LID?', 'anselm: Oh, that is horrible. Oh, that is really horrible. Hold it up. Higher. Do not smile.', 'He paints for some time. He whistles.', { lose: 'plan', get: 'picture', painted: true }, 'anselm: There! Do not look at it all at once.'],
        'Use picture telescope': ['It goes in front of the glass as if it had been measured for it. I look through, to make sure.', { lose: 'picture', view: true }, 'I am sorry that I did.', 'anselm: My first exhibition!'],
        'Give picture vane': 'vane: Where did you get that? That is exactly how I see it.', 'Give picture noon': 'noon: Oh! Oh, no. Please turn it round. Where was that going to hang?', 'Use plan telescope': 'It is too small. One can see the sea all round it, being beautiful.', 'Use blue telescope': 'There is nothing but blue in there already.',
        // the sale
        'Give button noon': (s) => (!s.bids ? 'noon: Is that a bid? Not before noon, please, or I should have to do it all again.' : ['noon: One button! I am bid one button. Do I hear two?', 'Nobody breathes. Behind the trees somebody plays something on a tuba, softly, for him.', 'noon: Going...', 'noon: Going...', 'That is what it is called, yes.', '!hammer', { sold: true, lose: 'button', end: true }, 'noon: GONE!']),
        'Give catalogue noon': 'noon: Keep it! I have two hundred. I had hoped for a crowd.',
    },
    // ---------- and when nothing does ----------
    no: {
        Give: 'Nobody there would take it.', nobody: 'It has nowhere to put it.', Open: 'It does not open.', Take: 'It is in the catalogue. I had better leave it.', 'Look at': 'It is just as described.', 'Talk to': 'It is keeping quiet. That is in the catalogue, too.', Use: 'It is being perfectly useful as it is.', with: 'I hold the one against the other. They are both polite about it.', had: 'I have that already.',
        person: { Open: 'I ask them to open up a little. They say that it is a lovely morning.', Take: 'That is what the auction is for.', Use: 'They are not that kind of neighbour.' },
    },
    way: ['Take button', 'noon > what law forms', 'bell > neighbour poems', 'amory > neighbour sleeves poems', 'Take wall', 'Give cake amory', 'Give forms amory', 'Take tin', 'Give poem bell', 'Give forms bell', 'Use forms box',
        'tove > fish', 'Give cake tove', 'bo > play out', 'Give herring sleeper', 'anselm > horrid blue', 'Give blue amory', 'vane > plan swap', 'Give jumper vane', 'Give plan anselm', 'Use picture telescope', 'SALE', 'Give button noon'],
    knots: { SALE: (s) => (s.bids || !ready(s) ? null : !s.duel ? 'noon > begin' : 'noon > r' + ((s.duel.n + (s.bout ?? 0)) % PRAISE.length)) },
};
