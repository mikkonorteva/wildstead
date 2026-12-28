// REST ASSURED: a boarding house for the living and for the late, who have shared it for years without being introduced.
// One finds one's own name on a new stone, by mistake, and has to find out whose it should have been. A bedsheet with two
// holes in it, over one's head, is all that lies between the one side and the other (s.sheet): the living are gone then,
// the late are at home, and it is night. (What the parts of this file are: docs/adventures.md; the rules: engine.js.)
import { duel } from './engine.js';
import { understudy } from './understudy.js';

const table = (s) => s.sheet && !s.seance;   // (at the round table one sees both)
const living = (at, seat = null) => (s) => (s.seance && seat ? seat : table(s) || (s.seance && !seat) ? null : at);
const late = (at, seat = null) => (s) => (s.seance ? seat : !s.sheet || s.recut === 2 ? null : at);
// At the table one is asked to pass on what they say. One passes on something else that is also true, and that one has been told.
const PASSED = [
    ['quill: Tell her that nobody could eat her soup!', '“She says that she has never got your soup right, and that there is nobody else she could ask.”', 'kSoup'],
    ['augusta: Tell her that she has let my curtains go to rack and ruin!', '“She says that she has never seen such small stitches as yours, in her curtains.”', 'kCurtains'],
    ['quill: Tell her that it is MY house, and that there is no room for her in it!', '“She says that your key is on its hook, and that it is dusted on Fridays.”', 'kKey'],
];
const passing = duel({
    who: 'quill', pairs: PASSED, need: 3, knows: (s, i) => !!s[PASSED[i][2]],
    poor: ['I say it exactly the way it was said.', 'I say that it looks like rain.'],
    good: ['~It goes quiet. It is a better sort of quiet than before.', '~Somebody looks at the tablecloth. Somebody else looks at the same place.'],
    bad: ['~The table goes up on one side, and comes down again.', '~The candle goes out. I light it. It gives me a look.'],
    won: ['quill: She said that?', 'augusta: Did she.', 'For some time there is nothing but the candle.', 'quill: It is too much salt, isn’t it? In the soup.', 'augusta: It is too little time, child.', '!puzzle_step', { signed: true, seance: false, get: 'book' }, 'They sign the book, one above the other. It is the same pen, and for a moment it is the same hand.'],
    lost: ['quill: I knew it!', 'augusta: I said so!', 'They have both got up. It is the first thing that they have done together.', { seance: false }, 'I had better find out what they are fond of. I ought to ask them one at a time.'],
});
const SHEET = (s) => (s.sheet
    ? [{ sheet: false, seance: false, duel: null }, '!step_grass', s.off ? 'I take it off. Morning.' : ['I take it off. It is morning, and it has been the whole time.', { off: true }]]
    : [{ sheet: true, seance: false, duel: null }, '!owl_hoot', s.worn ? 'I put it on. Night.' : ['I put it over my head. There are two holes in it, and they are just where I need them.', { worn: true }, 'It is night. It was not night a moment ago. And there are people here, who were not here either.', 'Nobody screams. I am rather hurt.']]);
const LINEN = ['I take it off the line. It is dry, and it smells of soap, and a little of 1906.', { get: 'sheet', hadSheet: true }, (s) => (s.sheet ? null : 'nan: That is Number Seven’s. Put it over your head, dear, and see for yourself. Everybody ought to, once.')];
const TUNE = (s) => (s.heardName ? 'parrot: Wilfred Plum! Wilfred Plum! Rent on Friday!' : !s.sheet ? ['I hum it. The parrot puts its head on one side.', 'parrot: You are NOT Number Seven! Number Seven wears white!'] : ['I hum it, from under the sheet. The parrot opens one eye, and then the other, and then its whole beak.', 'parrot: Number Seven! Number Seven! WILFRED PLUM! Wipe your feet, Wilfred Plum!', '!puzzle_step', { heardName: true }, 'Wilfred Plum. I had better not lose that. It has been lost once.']);
const TABLE = (s) => (s.signed ? 'It is only a table now. There are two cups on it.' : s.seance ? { talk: 'quill' } : s.wordQ && s.wordA ? ['I sit down between two empty chairs, and light the candle, and pull the sheet half over my head.', { seance: true, sheet: true }, '!door', 'With the one eye I can see the one, and with the other I can see the other.', 'augusta: Tell her to sit up straight.', 'quill: Tell her that I AM sitting up straight!'] : 'A round table, and two chairs. One sits here when one would like a word with somebody. I should need two people who would.');

const HINTS = [
    [(s) => !s.needs, 'I would ask the man with the spade why it is you on that stone. I should be in a hurry to know. It is me as well, in a way.'],
    [(s) => !s.hadSheet, 'He says that Hob has the chisel, and that Hob is late. You cannot talk to the late dressed like that. There is a sheet on the line in the kitchen garden, with two holes in it.'],
    [(s) => !s.worn, 'I have a sheet of my own. One puts it over one’s head. That is, one uses it.'],
    [(s) => !s.metHob, 'With the sheet on, I would go and see that mason. He lives in the churchyard. In a manner of speaking.'],
    [(s) => !s.planted && !s.peasGiven, 'It says PEAS on his stone, and he cannot change it without the chisel. So I would make it true. Somebody in the kitchen garden has peas. She is counting them. I would keep asking how many.'],
    [(s) => !s.planted, 'Rest in peas. I would put them where it says.'],
    [(s) => !s.gotChisel, 'His stone is right now. I would go to Hob, under the sheet, and ask again.'],
    [(s) => !s.tune, 'Number Seven is out on the point at night, waiting for a boat. He has lost his name, but I hear him humming.'],
    [(s) => !s.heardName, 'That parrot knows everybody that ever lodged here. It would know the tune. But it goes by looks as well, and whose sheet is that?'],
    [(s) => !s.named, 'Wilfred Plum! I would go out to the point and tell him. I should want to know, if I were he.'],
    [(s) => !(s.wordQ && s.wordA), 'Two landladies have to sign that book. One is there by day, and the other by night. I would ask each of them if she had a word to say to the other.'],
    [(s) => !s.signed && !(s.kSoup && s.kCurtains && s.kKey), 'They both want a word. Before I sat down between them, I would know something kind about each. Ask the one about her soup, and the other about her nights. And there is a key by the door.'],
    [(s) => !s.signed, 'The round table, in front of the house. And I would not pass on what they say. I would pass on what they mean.'],
    [(s) => !(s.hasChisel && s.hasBook), 'The chisel, and the book. The man with the spade wants both of them, by day.'],
    [(s) => !s.recut, 'He has it all. I would ask him to put it right.'],
    [() => true, 'There is one person who has not seen that stone yet. I would put the sheet on. I shall wait here. I am not good at goodbyes.'],
];

export default {
    id: 'rest', name: 'Rest Assured', mark: 'story.rest', tune: 'rest',
    says: 'REST ASSURED. Board and lodging, with a view of the churchyard. There is mist on the water, and a bell somewhere. They seem to have been expecting you.',
    hour: 7.4, moon: 0.5, weather: 'mist', sky: (s) => (s.sheet ? 0.35 : null),   // (it is always morning; and always night)
    gift: { coins: 120, things: { 'f.futon': 1 } },
    end: 'The ticket was a return. It is forty years old, and the sea does not seem to mind. Mrs Quill has sent a bed after you, and 120 coins: Number Seven is paid up for ever.',
    // ---------- the land ----------
    at: [-1440, 1540],
    land: {
        seed: 7309, high: 1.5, woods: 0.8, rough: 4,
        blobs: [[0, 6, 32, 28], [-40, 4, 30, 26], [40, 3, 28, 26], [-27, -37, 26, 22], [2, 38, 22, 18], [-8, -20, 20, 15]],
        from: [1, 36], to: [1, 14],
        flats: [{ x0: -18, z0: -15, x1: 20, z1: 18, h: 2 }, { x0: -58, z0: -12, x1: -22, z1: 17, h: 2 }, { x0: 22, z0: -12, x1: 58, z1: 17, h: 2 }, { x0: -12, z0: 26, x1: 16, z1: 40, h: 1 }, { x0: -42, z0: -48, x1: -14, z1: -24, h: 2 }],
        bare: [[-20, -16, 22, 60], [-60, -14, -18, 26], [20, -14, 60, 26], [-46, -52, -10, -18]],
        ways: [[[1, 14], [0.4, 6], [0, -2], [1.4, -5]], [[1, 12.6], [-9, 9.6], [-20, 8.6], [-30, 7.6]], [[1, 12.6], [11, 9], [21, 7], [31, 5.6]], [[-29, 7.6], [-32.4, -4], [-32, -15], [-28.6, -26], [-27, -32]]],
        paved: [[-3, -4.6, 7, -2.2]],
        floors: [[-6, -13, 13, 7], [-56, -10, -26, 12], [30, -9, 54, 12], [-36, -44, -18, -30]],
        sands: [[2, 48, 20, 11]],
        groves: [[-14, -26, 8, 4], [24, -22, 9, 4], [-58, 16, 8, 3], [56, -14, 8, 3]],
    },
    scenery: [
        // the landing
        ['boatsign', 4.6, 49], ['nameboard', -3.4, 36.6, 0.15, { text: 'REST ASSURED' }], ['lantern', 3.6, 36.4], ['bench', -8.4, 41.6, 0.5], ['netpile', 12.4, 41.2], ['crates', 13.6, 37, 0.4, { seed: 6 }], ['gnome', 8.8, 39.4, -0.4, { if: (s) => s.posted, wave: true }], ['gnomesign', 9.8, 39.1, -0.4, { if: (s) => s.posted, words: () => ['ORNAMENT,', 'FULL BOARD'] }],
        // the house
        ['house', 2, -9.6, 0, { w: 16, d: 7, h: 5.8, wall: 0xb8bcc4, roof: 0x4c5260, door: 0x6b3a4a, lit: 1, sign: 'REST ASSURED', chimney: true }], ['parrot', -7.6, -1.4, 0.5], ['seancetable', 10, 4.6], ['flowers', -2.6, -4.8], ['flowers', 6.6, -4.8], ['lamp', -4.8, 5.6], ['bench', -11.6, -3, 0.9],
        // the churchyard
        ['chapel', -47, -5, 0.2], ['yew', -53, 6, 0, { s: 1.1 }], ['oldstones', -40.6, -4.6, 0, { n: 5, seed: 4, w: 9, d: 2.4 }], ['oldstones', -44, 4.6, 0.1, { n: 4, seed: 9, w: 8, d: 2.2 }], ['grave', -36, 2.2, 0.06, { words: ['HERE LIES', (s) => (s.recut ? 'WILFRED PLUM' : 'YOU'), (s) => (s.recut ? 'HOME' : 'GONE TO BED'), (s) => (s.recut ? 'AT LAST' : 'ROOM 7')], tone: 0xdedcd2 }], ['grave', -28.4, -1.6, -0.1, { words: ['HOB', 'MASON', 'REST IN', 'PEAS'], peas: true }], ['railings', -24, -9, 0, { to: [-24, 4] }], ['railings', -24, 12, 0, { to: [-40, 14] }], ['lantern', -25, 10], ['bench', -49.4, 11.4, 1.2],
        // the kitchen garden
        ['washline', 39, -5.6], ['beds', 47.6, 1.6, 0], ['bench', 32.6, 0.6, 0.3], ['peabowl', 34.6, 1.7, 0.3], ['bucket', 44, 7.4], ['hut', 52.4, -8.4, -0.3], ['lantern', 28.6, 8.4],
        // the point
        ['suitcase', -23.2, -36.2, 0.3], ['bench', -26, -37, 0.1], ['lantern', -30.4, -36], ['stump', -35, -40], ['oldstones', -36, -30, 0.2, { n: 2, seed: 14, w: 4, d: 1 }],
        // what one has over one's head
        ['bedsheet', 0, 0],
    ],
    // ---------- the places ----------
    places: {
        pier: {
            name: 'the landing', area: [-26, 24, 30, 66], view: { at: [2.4, 42], far: 28, up: 0.55, back: 0.84 },
            enter: (s) => !s.came && [{ came: true }, 'It is very quiet. Even the gulls are whispering.'],
            spots: {
                board: { name: 'the notice', at: [-3.4, 36.6], r: 1, h: 1.7, stand: [-3, 38.6], look: '“REST ASSURED. Baths on Tuesdays. No whistling after ten. The late are asked to be so quietly.”' },
                rowboat: { name: 'your rowing boat', at: [4.6, 49], r: 0.9, h: 1.4, stand: null, verb: 'Walk to', boat: true, look: 'The boat I came in. Somebody has put a hot-water bottle in it.' },
                norbert: { name: 'the ornament', at: [8.8, 39.4], r: 0.45, h: 1, stand: [8.2, 41], if: (s) => s.posted, verb: 'Talk to', look: 'A garden ornament with a suitcase. It has got a key round its neck, with an 8 on it.', no: { Take: 'gnome: I have paid until Sunday, Pockets.', Open: 'gnome: One knocks!', Use: 'gnome: Not before breakfast.' } },
            },
            exits: [{ to: 'house', at: [1, 28.6], goal: [1, 13] }],
        },
        house: {
            name: 'the house', area: [-19, -20, 20.9, 23.9], view: { at: [1.4, 0.6], far: 26, up: 0.52, back: 0.86 },
            enter: (s) => !s.sawHouse && [{ sawHouse: true }, 'There are eight windows. In seven of them somebody has just stepped back.'],
            spots: {
                parrot: { name: 'the parrot', at: [-7.6, -1.4], r: 0.6, h: 2.2, stand: [-6.6, 0.8], verb: 'Talk to', look: 'A green parrot with a very old face. A small plate on the stand says: “NIGHT PORTER. SINCE 1866.”', no: { Take: 'parrot: Hands off the staff!', Open: 'It opens its beak. There is nothing in there but gossip.', Use: 'It looks at my finger as if it were a small tip.' } },
                round: { name: 'the round table', at: [10, 4.6], r: 1, h: 1.3, stand: [10, 7], look: 'A round table with a red cloth, a candle, and two chairs that do not look at each other.', no: { Open: 'It has no drawer. It has a knock, on the underside.', Take: 'It goes up a little, by itself, and then it thinks better of it.' } },
                hook: { name: 'the key on the hook', at: [5, -5.6, 1.4], r: 0.4, h: 0.6, stand: [4.8, -3.6], look: (s) => ['A key, on a hook by the door. “AUGUSTA”, says the label. There is dust on the hook, and on the label. There is none on the key.', { kKey: true }, 'Somebody takes it down and wipes it. Every Friday, says a small list.'], no: { Take: 'It has been wiped every Friday for thirty years. I should be found out by Friday.', Use: 'It fits the front door. I hang it up again, exactly as it was.' } },
                door: { name: 'the front door', at: [2, -5.9], r: 0.9, h: 2.2, stand: [2, -3.4], look: 'There is a mat. It says WELCOME on the one side. Somebody has turned it over, and it says WELCOME on that side too.', no: { Open: (s) => (s.sheet ? 'I walk into it. I had thought that I would go through.' : 'It opens. Seven pairs of slippers stand in the hall, and four of them are cold.'), Use: 'I wipe my feet. The parrot nods.' } },
            },
            exits: [{ to: 'pier', at: [1, 15.4], goal: [1, 33] }, { to: 'yard', at: [-15.6, 8.8], goal: [-27, 7.6] }, { to: 'garden', at: [17.6, 7.4], goal: [30, 5.4] }],
        },
        yard: {
            name: 'the churchyard', area: [-68, -20, -19.1, 30], view: { at: [-37, 2.6], far: 26, up: 0.52, back: 0.86 },
            enter: (s) => !s.sawStone && [{ sawStone: true }, 'There is a new stone. “HERE LIES...”', 'Me?', 'I feel my pulse. I have one. It is rather quick.'],
            spots: {
                stone: { name: 'the new stone', at: [-36, 2.2], r: 0.8, h: 1.7, stand: [-35.6, 5], look: (s) => (s.recut ? '“HERE LIES WILFRED PLUM. HOME AT LAST.” It is very good work. One can still see a little of me underneath.' : '“HERE LIES YOU. GONE TO BED. ROOM 7.” It is a nice stone. I do not want it.'), no: { Take: 'It weighs more than I do. For now.', 'Talk to': 'I say my name to it. It has got it already.', Use: 'I lie down in front of it, to see. It is a very good length. I get up again.', Open: 'No, thank you.' } },
                hobgrave: { name: 'the mason’s grave', at: [-28.4, -1.6], r: 0.8, h: 1.7, stand: [-28, 1.4], look: (s) => (s.planted ? '“HOB, MASON. REST IN PEAS.” And he does. They have come up beautifully.' : '“HOB, MASON. REST IN PEAS.” Somebody has tried to turn the S into something else, and has given up.'), no: { Take: 'It is the only bad stone in the churchyard. It would be missed.', Open: 'hob: Do you MIND?', Use: 'I pat the earth. It is good soil. Something ought to grow in it.' } },
                chapel: { name: 'the chapel', at: [-46.3, -1.4], r: 1.2, h: 3, stand: [-45.4, 1.2], look: 'A very small chapel. The notice on the door says: “Services at eleven, and at eleven.”', no: { Open: 'It is locked by day. By night, too, but then one can hear the choir.' } },
                yew: { name: 'the yew', at: [-53, 6], r: 1.2, h: 4, stand: [-51, 8], look: 'It is older than the chapel. It is older than the island, says the label, and will not discuss it.' },
            },
            exits: [{ to: 'house', at: [-22.4, 8.2], goal: [-13.4, 9.4] }, { to: 'point', at: [-32, -14], goal: [-28.6, -27.4] }],
        },
        garden: {
            name: 'the kitchen garden', area: [21, -20, 68, 30], view: { at: [40, 1.6], far: 26, up: 0.52, back: 0.86 },
            spots: {
                linen: { name: 'the sheet with two holes', at: [39, -5.6, 1.2], r: 0.9, h: 1.6, stand: [39, -3], if: (s) => !s.hadSheet, verb: 'Look at', look: 'A white sheet. There is a 7 sewn into the corner. And there are two holes in it, side by side, about as far apart as my eyes.', no: { Open: 'It is as open as a sheet can be.' } },
                washing: { name: 'the washing', at: [42, -5.6, 1.2], r: 0.8, h: 1.6, stand: [42, -3], look: 'Sheets, a pillowcase, and one very long nightshirt. The pegs move along a little, when they think that I am not looking.', no: { Take: 'I have no use for a nightshirt. I have not been invited to stay. Not in so many words.', Use: 'I straighten a corner. It straightens it back.' } },
                beds: { name: 'the vegetable beds', at: [47.6, 3], r: 2.4, h: 1, stand: [46.4, 7.2], look: 'Cabbages, beans, leeks. There is a label in every row. Under the leeks it says “LEEKS”, and under that, in another hand, “I PREFER ONIONS. A.”', no: { Take: 'They are for the soup. I have heard about the soup.' } },
                bowl: { name: 'the bowl of peas', at: [34.6, 1.7, 0.4], r: 0.45, h: 0.5, stand: [35, 3.6], if: (s) => !s.peasGiven, look: 'A great many peas, and all of them have been counted.', no: { Take: (s) => (s.sheet ? 'I take one. It is back in the bowl before I have shut my hand.' : 'nan: Put it back! That was two thousand and six!'), Use: 'I stir them a little. That was not kind of me.' } },
            },
            exits: [{ to: 'house', at: [25, 6.6], goal: [14.4, 8] }],
        },
        point: {
            name: 'the point', area: [-56, -62, -4, -20.1], view: { at: [-27, -35], far: 24, up: 0.5, back: 0.87 },
            enter: (s) => !s.sawPoint && [{ sawPoint: true }, 'One can hear a long way out here. There is nothing to hear.'],
            spots: {
                trunk: { name: 'the suitcase', at: [-23.2, -36.2], r: 0.6, h: 0.8, stand: [-22.8, -34.2], look: 'An old suitcase. There are two letters on it: W. P. Or, if one turns it over, d. M. I do not think that one turns it over.', no: { Open: 'It is packed. A clean collar, a toothbrush, and a book with a ticket in it, as a bookmark. I shut it again.', Take: 'It has been standing here for so long that it has a mark round it. It would be a pity.' } },
                sea: { name: 'the sea', at: [-27, -44, 0.4], r: 2.4, h: 1.2, stand: [-27, -39.6], look: (s) => (s.sheet ? 'It is black, and there is a road of moon on it. Nobody is coming along it.' : 'Mist, and under the mist there is water. Under the water it is somebody else’s island.') },
            },
            exits: [{ to: 'yard', at: [-28.8, -24], goal: [-32.6, -11] }],
        },
    },
    voices: { parrot: { at: [-7.6, -1.4], h: 2.4, color: '#a6f08a', voice: { hz: 380, rate: 40 } }, gnome: { at: [8.8, 39.4], h: 1.3, color: '#ffb39a', voice: { hz: 420 } } },
    from: { posted: 'home.gnome' },
    // ---------- the people ----------
    people: {
        double: understudy({ at: [-10.4, 45], yaw: 0.5, hints: HINTS, parts: ['There must have been some mistake.', 'I am only here for the morning.', 'I have never felt better.'] }),
        // the living
        moss: {
            name: 'the sexton', at: living([-33.2, 3.6]), yaw: -0.4, voice: { hz: 118, rate: 24 }, color: '#c8dca0', look: { hair: 1, hairColor: 4, top: 2, topColor: 3, bottom: 0, bottomColor: 8, shoes: 1, shoeColor: 3, sole: 5, acc: 2, accColor: 8, skin: 1, lashes: 0 },
            seen: 'He is leaning on a spade. The spade seems to be used to it.',
            declines: 'Is it for in, or for on top?',
            talk: {
                hello: (s) => (s.recut ? 'moss: A good stone, that. I cut it myself. Twice.' : s.metMoss ? 'moss: Feeling all right?' : ['moss: Ah. You will be Number Seven.', 'I have only just come.', 'moss: That is what they all say.', { metMoss: true }]),
                lines: [
                    ['why', 'Why is my name on that stone?', ['moss: Somebody has been late in Number Seven for forty years. Nobody knows his name, and a stone has to have a name on it.', 'moss: And then your booking came. For Number Seven. With a name on it.', 'I did not book!', 'moss: No? It was very neatly written.', { why: true }], (s) => !s.recut],
                    ['change', 'Could you take it off again?', ['moss: I could. I should want three things. The right name, to put there. The lodgers’ book, signed by the landlady. And the good chisel.', 'moss: Old Hob has got the chisel. He taught me. He is over there.', 'He points at a grave.', { needs: true }], (s) => s.why && !s.recut],
                    ['peas', 'What happened to Hob’s stone?', ['moss: I was eight. It was my first. I had learnt all the letters but one.'], (s) => s.why],
                    ['cut', 'Here is all of it. Will you put it right?', ['moss: Wilfred Plum. P, L, U, M. That is a good short one. Stand back.', '!hammer', '!hammer', 'He takes me off, a letter at a time. It tickles.', '!block_stone', { recut: 1 }, 'moss: There. Do you want the bits?', 'I put them in my pocket. One never knows.', 'moss: Somebody should tell him. I would do it myself, but I am always asleep.'], (s) => s.hasChisel && s.hasBook && s.named && !s.recut],
                    ['still', 'What is it that you still want?', (s) => `moss: ${[!s.named && 'The name.', !s.hasBook && 'The book, signed.', !s.hasChisel && 'The chisel.'].filter(Boolean).join(' ')} And a cup of tea.`, (s) => s.needs && !s.recut && !(s.hasChisel && s.hasBook && s.named)],
                ],
                leave: 'I must be going.', bye: 'moss: No hurry. There never is.',
            },
        },
        quill: {
            name: 'the landlady', at: living([-0.6, -2.4], [8.5, 4.6]), yaw: (s) => (s.seance ? Math.PI / 2 : 0.2), sits: (s) => s.seance, stand: (s) => (s.seance ? [10, 7] : null), voice: { hz: 230, rate: 32 }, color: '#ffc9a0', look: { hair: 6, hairColor: 1, top: 4, topColor: 1, bottom: 1, bottomColor: 8, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 1 },
            seen: 'She has a duster in the one hand and a bill in the other, and holds them both the same way.',
            declines: 'If it is not the rent, you may keep it.',
            talk: {
                hello: (s) => (s.duel ? 'quill: Well? What does she say?' : s.seance ? 'quill: I am sitting up STRAIGHT. You may tell her.' : s.signed ? 'quill: She came last night and stirred the soup. I did not see her. But it is better.' : s.metQuill ? 'quill: Have you wiped your feet?' : ['quill: Number Seven! You are up early. Most of them do not come down at all.', { metQuill: true }]),
                lines: (s) => (s.duel ? passing.lines(s) : s.seance ? [['begin', 'I shall pass it on. One at a time, please.', (o) => ['quill: Good! Then you can begin with THIS.', ...passing.begin(o)]]] : [
                    ['seven', 'Who lives in Number Seven?', ['quill: Nobody. But he is very quiet, and he makes his own bed. I do not see why I should give him up only because he is late.']],
                    ['book', 'Would you sign the lodgers’ book for me?', ['quill: I would. And then there would be HER name over mine. There always is, in the morning.', 'quill: Augusta. My husband’s mother. She had the house before me, and she is late, and she has not stopped.', { askedQ: true }], (o) => !o.signed],
                    ['word', 'Is there anything you would like to say to her?', ['quill: To Augusta? There is a WORD that I should like to have with her!', { wordQ: true }, 'quill: But she is never there when I am. It is just like her.'], (o) => o.askedQ && !o.signed],
                    ['soup', 'What is for dinner?', ['quill: Soup. It is her soup. I have made it for thirty years, and it is not right, and there is nobody I can ask.', 'She looks at the ladle for some time.', { kSoup: true }]],
                ]),
                held: (s) => !!s.duel,
                leave: (s) => (s.seance ? 'One moment. I have to find my other eye.' : 'I will not keep you.'), bye: (s) => (s.seance ? 'quill: I have waited for thirty years. I can wait for an eye.' : 'quill: Breakfast is at eight. The other breakfast is at eight as well.'),
            },
        },
        nan: {
            name: 'Nan', at: living([32.6, 0.66]), yaw: 0.3, sits: true, voice: { hz: 196, rate: 21 }, color: '#f4e08a', look: { hair: 6, hairColor: 4, top: 3, topColor: 2, bottom: 1, bottomColor: 5, shoes: 0, shoeColor: 1, sole: 0, acc: 1, accColor: 8, skin: 0, lashes: 1 },
            seen: 'She is ninety-seven. Her hands go on shelling peas by themselves, while the rest of her has a look at me.',
            declines: 'Is it a pea? Then I do not know where I should put it.',
            talk: {
                hello: (s) => (s.metNan ? 'nan: Sit down, dear. Not there. He is sitting there.' : ['nan: Three thousand and eleven. Three thousand and twelve. Good morning, dear. Three thousand and...', { metNan: true }]),
                lines: [
                    ['many', (s) => ['How many have you got?', 'How many was that?', 'And how many is it now?'][s.asks ?? 0], (s) => ((s.asks ?? 0) < 2 ? [['nan: Three thousand and... You have made me lose count. Never mind. One. Two. Three.', 'nan: Four hundred and six. No. Five hundred and... Oh, bother. One. Two.'][s.asks ?? 0], { asks: (s.asks ?? 0) + 1 }] : ['nan: Nine. Eleven. Four.', 'nan: Take them! Take them away! I have been counting those peas since I was seventy!', '!ui_find', { asks: 3, peasGiven: true, get: 'peas' }, 'nan: Oh, that is better. Now, how many beans are there?']), (s) => !s.peasGiven],
                    ['see', 'Who is sitting there?', ['nan: One of the late. I see them quite well, without my glasses. With them, I see the wallpaper.', 'nan: You have to have a sheet, at your age. They are shy.']],
                    ['holes', 'What made the holes in that sheet?', 'nan: Moths. Two of them. They were very fond of each other.', (s) => !s.hadSheet],
                    ['augusta', 'Did you know Augusta?', ['nan: Know her? She is in my room every night, looking for the scissors.', 'nan: She and the girl have never had a cross word. That is what is the matter with them. They have never had any word.']],
                ],
                leave: 'I will leave you to it.', bye: 'nan: Mind the step. And mind the man on it.',
            },
        },
        // the late
        hob: {
            name: 'the late mason', at: late([-30.6, 0.8]), yaw: 0.4, ghost: true, voice: { hz: 92, rate: 22 }, color: '#b8d4ff', look: { hair: 5, hairColor: 4, top: 5, topColor: 7, bottom: 5, bottomColor: 7, shoes: 2, shoeColor: 1, sole: 5, acc: 0, accColor: 0, skin: 0, lashes: 0 },
            seen: 'A large man, whom one can see the railings through. He has a chisel behind his ear.',
            declines: 'My hand goes through it. It is nothing personal.',
            talk: {
                hello: (s) => (s.gotChisel ? 'hob: They tickle, you know. When they climb.' : s.planted ? 'hob: Do you see this? Do you SEE this? It is coming up!' : s.metHob ? 'hob: Well? Have you read it? Did you laugh?' : ['hob: New, are you?', 'I am only visiting.', 'hob: That is a very old sheet, for a visitor.', { metHob: true }]),
                lines: [
                    ['chisel', 'I need your chisel.', (s) => (s.planted ? ['hob: Rest in peas. And so I do. Now it is not a mistake any more. Now it is a description.', 'He takes the chisel from behind his ear. It gets heavier as it comes across.', '!block_stone', { gotChisel: true, get: 'chisel' }, 'hob: Tell the boy that it is with an E, and an A, and a C. No. Do not tell him. He was eight.'] : ['hob: I cut every stone in this churchyard, and never a letter wrong. And who cut mine? READ it!', 'hob: Nobody has this chisel from me until that is right!', 'But I cannot put it right without the chisel.', 'hob: No. I have had thirty years to think about that.', { hobAsks: true }]), (s) => !s.gotChisel],
                    ['like', 'Do you like peas?', 'hob: I never minded them. I only never thought that they would be the last word.'],
                    ['seven', 'Do you know the one in Number Seven?', ['hob: Him on the point, with the suitcase? He cannot lie down. He has nothing to lie under. He sits out there and hums.']],
                    ['stone', 'What do you think of my stone?', 'hob: Good lettering. The boy has come on. It is a pity that you are using it already.', (s) => !s.recut],
                ],
                leave: 'I will let you rest.', bye: 'hob: In what?',
            },
        },
        augusta: {
            name: 'the late landlady', at: late([3.6, -2.2], [11.5, 4.6]), yaw: (s) => (s.seance ? -Math.PI / 2 : 0.1), sits: (s) => s.seance, stand: (s) => (s.seance ? [10, 7] : null), ghost: true, voice: { hz: 150, rate: 26 }, color: '#d2c2ff', look: { hair: 6, hairColor: 4, top: 4, topColor: 8, bottom: 1, bottomColor: 8, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 8, skin: 0, lashes: 1 },
            seen: 'She is all in black. One can see the door through her, and she stands in front of it all the same.',
            declines: 'I have everything that I could carry. That is, I have nothing. One gets used to it.',
            talk: {
                hello: (s) => (s.seance ? 'augusta: Do not talk to me. Talk to HER. I am not speaking to her.' : s.signed ? 'augusta: More time. I told her so. She let it stand until nine. One might almost eat it.' : s.metAugusta ? 'augusta: You are treading on the night porter’s hour.' : ['augusta: No visitors after ten.', 'I am in Number Seven.', 'augusta: You are not. He is thinner. But you have his sheet. Wipe your feet.', { metAugusta: true }]),
                lines: (s) => (s.seance ? [['straight', 'You have to let me begin with her.', 'augusta: Naturally. She always has to be first.']] : [
                    ['book', 'Would you sign the lodgers’ book for me?', ['augusta: I sign it every night. And every morning SHE has written under it, as though it were her house!', { askedA: true }], (o) => !o.signed],
                    ['word', 'Is there anything you would like to say to her?', ['augusta: My son’s wife? I should like a WORD with that young woman.', { wordA: true }, 'augusta: There is a table for that. But one has to have somebody in the middle, with one foot on either side.'], (o) => o.askedA && !o.signed],
                    ['night', 'What do you do at night?', ['augusta: I go round. I try the doors. I look in on her.', 'augusta: She sits up, and mends my curtains. She thinks that nobody knows. I have never seen such small stitches.', { kCurtains: true }, 'She looks at the wall for some time. Then she looks through it.']],
                    ['late', 'What is it like, being late?', 'augusta: One is not late. Everybody else is early.'],
                ]),
                leave: 'Good night.', bye: (s) => (s.seance ? 'augusta: It is the middle one who has to talk. I thought that was understood.' : 'augusta: It will do.'),
            },
        },
        plum: {
            name: (s) => (s.named ? 'Wilfred Plum' : 'the lodger in number seven'), at: late([-26, -36.95]), yaw: 0.1, sits: true, ghost: true, voice: { hz: 170, rate: 23 }, color: '#bfeee6', look: { hair: 1, hairColor: 1, top: 4, topColor: 10, bottom: 0, bottomColor: 5, shoes: 1, shoeColor: 3, sole: 0, acc: 0, accColor: 0, skin: 1, lashes: 0 },
            seen: 'A thin, polite young man. He has moved over on the bench, although there is room for four.',
            declines: 'That is very kind. But I have only the one suitcase.',
            talk: {
                hello: (s) => (s.recut ? 'plum: Is it... Have they put it up?' : s.named ? 'plum: Plum. Wilfred Plum. How do you do? I have been practising.' : s.metPlum ? 'plum: Hello again. Is it Friday?' : ['plum: Oh! Excuse me. Is this seat... No. It is I who am in it.', { metPlum: true }]),
                lines: [
                    ['who', 'Who are you?', ['plum: That is just it. I had it when I went up to bed. And in the morning I was late, and I had not got it any more.', 'plum: One looks under the pillow, of course. One looks everywhere.', { asksName: true }], (s) => !s.named],
                    ['tune', 'What is that you are humming?', ['plum: Am I? It is what I always whistled, on the stairs, when I came home. The porter used to let me in by it.', 'He hums it again. It goes round, and does not quite come to an end.', '!chime', { tune: true, get: 'tune' }, 'Now I have got it as well. It will not go away.'], (s) => s.asksName && !s.tune],
                    ['name', 'You are Wilfred Plum.', ['plum: Wilfred...', 'plum: Plum. Oh. Oh, yes. That is me. That is me all over.', '!puzzle_step', { named: true, lose: 'tune' }, 'He says it several times. It gets a little more solid each time, and so does he.'], (s) => s.heardName && !s.named],
                    ['wait', 'What are you waiting for?', ['plum: The boat home. I took a return, you see. But I was late for it.']],
                    ['lie', 'Would you not rather lie down?', 'plum: Under your name? I could not possibly. You will be wanting it.', (s) => !s.recut],
                    ['rest', 'There is a stone up there with your name on it.', ['plum: With all of it? The P, too?', 'All of it. And “home”.', 'He gets up. He picks up the suitcase, and puts it down again.', 'plum: I shall not need that, shall I. But there is a ticket in the book. It is a return, and I never used the second half. Would you?', '!ui_find', 'He goes up the path, towards the churchyard. He is humming it. This time it comes to an end.', { recut: 2 }, 'I wait a little. Then I take off the sheet.', { sheet: false }, '!puzzle_done', 'It is morning. It is really very quiet.', { end: true }], (s) => s.recut === 1, true],
                ],
                leave: 'I will leave you to your view.', bye: 'plum: It was very nice to be asked.',
            },
        },
    },
    // ---------- what one can carry ----------
    things: {
        sheet: { alone: true, name: 'the sheet', look: 'A white sheet, with a 7 in the corner and two holes in the middle. I use it by putting it over my head. I take it off in the same way.', icon: '<path d="M10 43V21C10 1 38 1 38 21v22l-5-4-4 4-5-4-5 4-4-4z" fill="#f6f2e6"/><rect x="16" y="17" width="5" height="7" fill="#22242c"/><rect x="26" y="17" width="5" height="7" fill="#22242c"/>' },
        peas: { name: 'the peas', look: 'They have all been counted. Nobody knows how many there are.', icon: '<path d="M8 26h32c-1 10-7 15-16 15S9 36 8 26z" fill="#4a6d8c"/><g fill="#8ccc5a"><circle cx="15" cy="24" r="4"/><circle cx="23" cy="22" r="4.4"/><circle cx="32" cy="24" r="4"/><circle cx="19" cy="17" r="3.8"/><circle cx="28" cy="16" r="3.8"/><circle cx="23" cy="11" r="3.4"/></g>' },
        chisel: { name: 'the good chisel', look: 'It is very cold, and very sharp, and has a small H on it. It has never spelt anything wrong.', icon: '<path d="M9 40L27 18l4 4L12 41z" fill="#b9c4ca"/><path d="M26 17l6 6 9-11-5-5z" fill="#8a5a36"/><path d="M25 16l8 8" stroke="#5a4030" stroke-width="3"/>' },
        tune: { name: 'the tune', look: 'I hum it. It goes up, and round the corner, and stops on the stairs. I cannot get rid of it.', icon: '<path d="M18 36V11l19-4v25" stroke="#bfeee6" stroke-width="3.6" fill="none"/><ellipse cx="13" cy="37" rx="6" ry="4.4" fill="#bfeee6"/><ellipse cx="32" cy="33" rx="6" ry="4.4" fill="#bfeee6"/>' },
        book: { name: 'the lodgers’ book', look: '“Number Seven: signed out.” Under it there are two names in black ink, and one of them is a little paler.', icon: '<path d="M8 9h29l3 3v29H11l-3-3z" fill="#6b3a4a"/><path d="M11 38h28v3H11z" fill="#f2ead2"/><path d="M14 16h18v9H14z" fill="#e8d9a8"/><path d="M17 20h12" stroke="#6b3a4a" stroke-width="2"/>' },
    },
    // ---------- what follows from what ----------
    does: {
        'Use sheet': SHEET, 'Take linen': LINEN, 'Use linen': LINEN,
        'Talk to parrot': (s) => (s.heardName ? 'parrot: Wilfred Plum! Rent on Friday!' : s.sheet ? ['parrot: Number Seven! Late again! Wipe your feet!', 'Do you know my name?', 'parrot: Sing it! Sing it! No song, no key!'] : ['parrot: Good morning! Room and name!', 'Do you know who was in Number Seven?', 'parrot: Know him when I SEE him! Know him when I HEAR him!']),
        'Talk to norbert': (s) => (s.sheet ? 'gnome: Oh, it is you, Pockets. That sheet does nothing for you.' : s.metGnome ? 'gnome: Number Eight. It has got a view of Number Seven.' : [{ metGnome: true }, 'gnome: Full board, Pockets! And they are all so quiet!', 'Which side are you on?', 'gnome: I am an ornament. Both sides have agreed to go round me.']),
        // the chisel
        'Use peas hobgrave': (s) => ['I put them in, one at a time, all along the front, where it says.', { lose: 'peas', planted: true }, '!grow', 'They come up. They come up at once. I suppose that they had been waiting.', s.sheet ? 'hob: Well, I’ll be...' : 'The earth gives a small, pleased sort of sigh.'],
        'Use peas stone': 'It does not say anything about peas on mine. I should like to keep it that way.', 'Use peas beds': 'There is one row with nothing in it. But the label says “NO”.', 'Give peas hob': (s) => ['hob: Not to me! Down THERE! Where it SAYS!'], 'Give peas nan': 'nan: Oh no, you don’t.', 'Give peas quill': 'quill: In the soup? She never put peas in the soup. I do not think.', 'Give peas parrot': 'parrot: Do I LOOK like a pigeon?', 'Give peas augusta': 'augusta: Onions.', 'Give peas moss': 'moss: Peas. P, E, A... Is that how it goes?',
        'Give chisel moss': ['moss: That is it. That is the one. He used to rap my fingers with it.', { lose: 'chisel', hasChisel: true }, 'He wipes his eyes. He says that it is the stone dust. He has not begun yet.'],
        'Use chisel stone': 'I could make it say HERE LIES YO. I do not think that it would help.', 'Use chisel hobgrave': 'It is right now. I am not going to touch it.', 'Give chisel hob': 'hob: Not to me. To the boy.', 'Use chisel trunk': 'It is not even locked.', 'Use chisel hook': 'No. It is somebody’s.',
        // the name
        'Give tune parrot': TUNE, 'Use tune parrot': TUNE, 'Give tune plum': 'plum: Yes, that is how it goes. You do the corner better than I do.', 'Give tune hob': 'hob: That is him. Every night. I have asked him if he knows another.', 'Give tune augusta': 'augusta: No whistling after ten.', 'Give tune nan': 'nan: That is a stairs tune, dear. Four up, and round. You ask the porter.', 'Give tune quill': 'quill: I hear that on the stairs, sometimes. I have never minded it.', 'Give tune moss': 'moss: Don’t. I shall have it all day.',
        // the book
        'Use round': TABLE, 'Talk to round': 'I knock. It knocks.',
        'Give book moss': ['moss: Quill. And... Quill. Well, now. I have never seen the two of them on one page.', { lose: 'book', hasBook: true }, 'moss: That is in order. It is more than in order.'],
        'Give book quill': 'quill: You keep it, till the stone is right. I only wanted to look at it again.', 'Give book augusta': 'augusta: Her name is under mine. It looks quite well there.',
        'Give sheet nan': 'nan: I shall have my own soon enough, dear.', 'Give sheet plum': 'plum: Do keep it. It suits you. That is, it does not, but it is kind of you to try.', 'Give sheet quill': 'quill: It was on the line. I would have ironed it.', 'Give sheet moss': 'moss: Not yet.', 'Give sheet parrot': 'parrot: Lights OUT!', 'Give sheet double': 'My understudy takes one out of a pocket. It has got holes painted on it.', 'Use sheet washing': 'They hang there, and look at each other through the holes.', 'Use sheet stone': 'I am not going to tuck it in.',
    },
    // ---------- and when nothing does ----------
    no: {
        Give: 'I do not know which side of the house it belongs to.', nobody: 'I hold it out. It is not taken. But I have the feeling that somebody has said thank you.', Open: 'I should not like to wake anybody.', Take: 'It belongs to the house. The house has not made up its mind to whom it belongs.', 'Look at': 'It has been here longer than I have. I shall try to keep it that way.', 'Talk to': 'It does not answer. That is a relief, here.', Use: 'I would rather not. One does not know who has got hold of the other end.', with: 'I try the one with the other. Something goes “ahem”.', had: 'I have it already.',
        person: { Open: 'I am sure that they are quite full.', Take: 'They are staying. That is rather the point of the place.', Use: 'We shake hands. One of the hands is cold, and I am not sure that it is theirs.' },
    },
    way: ['OUT', 'moss > why change', 'Take linen', 'nan > many many many', 'quill > soup book word', 'Look at hook', 'Use peas hobgrave', 'UNDER', 'hob > chisel', 'plum > who tune', 'Give tune parrot', 'plum > name', 'augusta > book word night', 'Use round', 'SEANCE', 'OUT', 'Give chisel moss', 'Give book moss', 'moss > cut', 'UNDER', 'plum > rest'],
    knots: {
        UNDER: (s) => (s.sheet ? null : s.has.includes('sheet') ? 'Use sheet' : 'Take linen'), OUT: (s) => (s.sheet ? 'Use sheet' : null),
        SEANCE: (s) => (s.signed || !s.seance || !(s.kSoup && s.kCurtains && s.kKey) ? null : !s.duel ? 'quill > begin' : 'quill > r' + ((s.duel.n + (s.bout ?? 0)) % PASSED.length)),
    },
};
