// PORT MAYBE: a small harbour where it is always ten past nine in the evening, and the ferry that is cancelled every
// day at home lies at the quay. One makes it sail: it wants a captain, a light and a list. (What the parts of this file
// are: docs/adventures.md; how they are gone through: engine.js. Places are measured from the middle of the island,
// x to the east and z to the south.)
import { duel } from './engine.js';
import { understudy } from './understudy.js';

// What Mr Pleasant says, and what answers it — each answer is known by somebody else on the island.
const KIND = [
    ['What a brave coat. I could never wear anything so honest.', 'Thank you. I dressed for the company I expected.'],
    ['You have such a restful face. One hardly notices it.', 'How kind. I have the same trouble with your name.'],
    ['I do admire people who speak before they think. It must save so much time.', 'It does. Do borrow some, you have been talking all evening.'],
    ['We did enjoy your visit. It felt so much longer than it was.', 'I would have left sooner, but you were standing in the door.'],
    ['Do not worry about being lost. Some people are simply not worth finding.', 'And yet here you are again. You have followed me all evening.'],
];
const TEACH = { odile: 0, madge: 1, pim: 2, ossian: 3, ludo: 4 };
const bout = duel({
    who: 'pleasant', pairs: KIND, need: 3, knows: (s, i) => !!s['kind' + i],
    poor: ['Oh yes? Well. So are you.', 'I shall think of something on the way home.'],
    good: ['Oh. Oh, that was very nicely put.', 'How... thoughtful of you.'],
    bad: ['Bless you.', 'Never mind. It was a good try.'],
    won: ['pleasant: I see. No, no. I am quite all right. I only need to sit down.', 'pleasant: You had better come in. It would be rude to keep you standing.', '!mechanism', { beaten: true }],
    lost: ['pleasant: Do not take it to heart. You were charming, in your way.', { fought: true }, 'I need better answers than that. Somebody here must have had an evening to think of one.'],
});
const taught = (who, how) => ['kind', 'Mr Pleasant has been kind to me.', [`${who}: ${how}`, `${who}: Next time, say: “${KIND[TEACH[who]][1]}”`, { ['kind' + TEACH[who]]: true }], (s) => s.fought && !s.beaten && !s['kind' + TEACH[who]]];

// The wood: at each of its crossings three ways, a sign on each. Every sign has been moved one place to the right.
export const CROSSINGS = [['LIGHTHOUSE', 'HOTEL', 'HARBOUR'], ['HOTEL', 'HARBOUR', 'LIGHTHOUSE'], ['HARBOUR', 'LIGHTHOUSE', 'HOTEL']];
export const rightWay = (n) => (CROSSINGS[n].indexOf('HOTEL') + 2) % 3;
const signWords = (i) => (s) => (s.through ? 'HOTEL' : CROSSINGS[crossing(s)][i]);
const crossing = (s) => Math.min(s.wood, CROSSINGS.length - 1);
const take = (i) => (s) => {
    if (s.through) return i === 0 ? ['I know this one by now.', { carry: [-35, -27], to: 'hotel' }] : [{ carry: [-6.5, -5], to: 'street' }, 'Back on the street. The wood seems pleased.'];
    if (i !== rightWay(s.wood)) return [{ wood: 0, carry: [-6.5, -5], to: 'street' }, 'I am back on the street. The wood seems pleased.'];
    if (s.wood + 1 < CROSSINGS.length) return [{ wood: s.wood + 1, carry: [-9, -19], to: 'wood' }, s.wood ? 'Another crossing. I am getting somewhere, or the crossings are.' : 'Another crossing. Or the same one, in a better mood.'];
    return [{ wood: 0, through: true, carry: [-35, -27], to: 'hotel' }, 'A hotel! It looks closed. It looks as if it has practised.'];
};
const way = (i, side, at, stand) => ({ name: (s) => (s.through ? (i === 0 ? 'the way to the hotel' : 'a way back') : `the ${side} way`), at, r: 1.5, h: 1.6, stand, verb: 'Walk to', look: (s) => (s.through ? 'I have been that way.' : `The sign says ${CROSSINGS[crossing(s)][i]}.`) });

// The clock, once both of what it lacks are in it.
const STRIKE = ['!chime', { clock: true }, 'It is going! It strikes ten. It strikes twelve. It strikes twelve again. It has four years to make up.', 'I believe that was tomorrow.'];
const left = (s) => 3 - ['captain', 'light', 'list'].filter(k => s[k]).length;
const ready = (s) => left(s) === 0;

// The evening hangs on a cord. It has been pulled before.
const CORD = (s) => [
    ['I give it a pull. It clicks.', '!lever', { sky: 12.4, pulls: 1 }, 'Oh.', 'odile: Is it tomorrow? Is it TOMORROW?', 'From the tavern somebody shouts: “SHUT THAT! Some of us are having an evening!”', '!lever', { sky: null }, 'Click. Ten past nine.', 'odile: Ah. No. My mistake.'],
    ['I pull it twice, quickly.', '!lever', { sky: 5.6, pulls: 2 }, 'Pink. I do not think that anybody has ordered pink.', 'odile: That is not one of ours. That is from another island.', '!lever', { sky: null }, 'Click.'],
    ['!lever', { sky: 12.4 }, '!lever', { sky: null }, 'moon: Do you MIND?', '...Who said that?', 'moon: I had only just got comfortable. You would not do that in somebody’s bedroom.', { pulls: 3 }, 'I am so sorry.', 'moon: Good night.'],
    ['There is a knot in it now, higher up than I can reach.', 'moon: There is.'],
][Math.min(s.pulls ?? 0, 3)];
// What my understudy would do (understudy.js), in the order in which it goes best.
const HINTS = [
    [(s) => !s.told, 'I would ask the deckhand what she is waiting for. She has been waiting for that, too.'],
    [(s) => !s.clock && !s.cog && !s.has.includes('lidof') && !s.lid, 'That cake at the tavern stands on a wheel. It might as well stand on something else that is round and flat. The beach is where round, flat things go.'],
    [(s) => !s.clock && !s.cog && s.has.includes('lidof'), 'You are carrying a lid about. I would take it to the lady with the cake.'],
    [(s) => !s.clock && !s.clockPie && !s.has.includes('pie'), 'A clock wants a wheel, and it wants something heavy to pull it. What is the heaviest thing on the menu?'],
    [(s) => !s.clock, 'A wheel and a weight. I would go up the street and see what the time is.'],
    [(s) => !s.grubb && !s.has.includes('letter'), 'He sells everything tomorrow. Well, it has struck twelve now. I would ask him about the post.'],
    [(s) => !s.grubb, 'There is a lady at the tavern who does not remember where she was going. And you have a letter in your pocket. I do not like to say more.'],
    [(s) => !s.jamGiven && !s.has.includes('jam'), 'The man on the beach has everything that he needs, except on his toast. They sell that in the street.'],
    [(s) => !s.jamGiven, 'That jam is thick cut. I know somebody on a beach who would cry.'],
    [(s) => !s.captain, 'There is writing on the back of that ticket. I would let the captain read it.'],
    [(s) => !s.brave, 'The keeper minds the dark because it stays on. There is something in the wood that goes off and comes back. Take the jar.'],
    [(s) => !s.through, 'All the signs in the wood hang one post too far to the right. I counted the screw holes. I have a good deal of time.'],
    [(s) => !s.beaten, 'He has been kind to everybody here. I would go round and ask them what they wish they had answered.'],
    [(s) => !s.bulb && !s.has.includes('glove'), 'That lamp is as hot as an oven. The person to ask is somebody who has one.'],
    [(s) => !s.bulb, 'You have a glove. There is a light upstairs in the hotel. I shall be down here.'],
    [(s) => !s.light, 'The lamp belongs at the top of the lighthouse, and so does the keeper. I would give them to one another.'],
    [(s) => !s.list && !s.grubb, 'Somebody at the tavern ought to be on that list.'],
    [(s) => !s.list && !s.signedP, 'Three names, and you have two. Mr Pleasant finds it so hard to say no. I would ask him.'],
    [(s) => !s.list && !s.stamped, 'There is a stamp on the desk in the hotel. It is chained there, so the list will have to come along.'],
    [(s) => !s.list, 'That list is finished. The deckhand would like to know that.'],
    [() => true, 'Go and tell her that you are ready. This is the bit that I never get to do.'],
];

export default {
    id: 'maybe', name: 'Port Maybe', mark: 'story.maybe', tune: 'harbour',
    says: 'PORT MAYBE. It is evening here. A clock over the roofs says ten past nine, and does not seem in a hurry to say anything else.',
    hour: 21.17, moon: 0.5, weather: 'clear',   // (it is always then)
    gift: { coins: 120, things: { 'f.lamp': 1 } },
    end: 'The S.S. Perhaps sails for ten minutes, very beautifully, and puts in at a pier you know. The board there says: CANCELLED. In your pocket are 120 coins, and under your arm a lamp nobody will admit to having given you.',
    start: { wood: 0 },   // (how far into the wood one is)
    // ---------- the land ----------
    at: [1040, 990],
    land: {
        seed: 4211, high: 1.2, woods: 0.85, rough: 4,
        blobs: [[0, 12, 40, 32], [-34, 18, 28, 24], [38, -8, 26, 28], [-10, -26, 36, 26], [-46, -34, 24, 24], [-54, 2, 20, 22]],
        from: [0, 32], to: [0, 14],
        hills: [{ at: [42, -14], r: 20, top: 8, high: 5 }],
        flats: [{ x0: -20, z0: 24, x1: 26, z1: 37, h: 1 }, { x0: -45, z0: 10, x1: -21, z1: 33, h: 1 }, { x0: -20, z0: -8, x1: 20, z1: 13, h: 2 }, { x0: -20, z0: -36, x1: 3, z1: -15, h: 2 }, { x0: -61, z0: -47, x1: -32, z1: -20, h: 2 }, { x0: -64, z0: -8, x1: -47, z1: 12, h: 1 }],
        bare: [[-26, 14, 30, 62], [-60, 10, -18, 60], [-74, -10, -44, 40], [24, -16, 60, 20], [-62, -20, -30, -10], [-12, -14, 0, -8]],
        ways: [[[-2, 28], [-14, 27], [-26, 28]], [[-40, 26], [-47, 20], [-52, 9]], [[-6, 8], [-6.5, -4], [-9, -14], [-9, -24]], [[14, 8], [24, 5], [32, -2], [38, -9]], [[-9, -24], [-17, -30]], [[-9, -24], [-9, -36]], [[-9, -24], [-1, -30]], [[-33, -27], [-40, -27], [-46, -31]]],
        paved: [[-19, -1, 19, 11], [-12, 26, 27, 40], [-41, 17.6, -23.5, 30], [-56, -34.4, -36, -28]],
        floors: [[-53, -39, -39, -34], [-21.9, -28.1, -18.9, -25.1]],   // (no grass there)
        quays: [{ x0: -12, z0: 27, x1: 27, z1: 40, h: 1 }],   // (built out into the sea)
        sands: [[-57, 3, 13, 12]],
        groves: [[-20, -39, 5, 2.6], [-9, -40, 9, 2.6], [3, -39, 4, 2.6]],
    },
    // ---------- what stands there: [what, x, z, which way it looks (0: south, in quarter turns), { … }] ----------
    scenery: [
        ['quay', 7.5, 37.5, 0, { w: 39, d: 5 }], ['ferry', 20, 47.5, 0, { name: 'S.S. PERHAPS' }], ['gangway', 12, 38.5, 0], ['board', 4, 28, 0, { id: 'board' }],
        ['lamp', -7, 34], ['lamp', 17, 33], ['bollard', 8, 37.6], ['bollard', 16, 37.6], ['bollard', 24, 37], ['crates', 22, 29, 0.3, { seed: 4 }], ['barrels', -9, 28.5], ['netpile', -5, 37], ['bench', 9, 28.4], ['boatsign', 3, 38.5], ['skycord', -1.4, 34.6, 0, { text: 'NIGHT' }],
        // the tavern: its door shut, everybody outside
        ['house', -33, 14, 0, { w: 13, d: 7, h: 3.4, wall: 0xd9b88a, roof: 0x7a3f35, sign: 'THE CANCELLED FERRY', lit: 4, chimney: true, door: 0x4a6d5c }],
        ['oven', -28, 19.4], ['counter', -33, 19.2, 0, { w: 4.4 }], ['cakestand', -31.6, 19.2, 0, { if: (s) => !s.cog && !s.has.includes('cog') && !s.clockCog, y: 1.02 }], ['lidstand', -31.6, 19.2, 0, { if: (s) => s.cog, y: 1.02 }],
        ['table', -39, 24.5, 0, { mugs: 1 }], ['table', -26.5, 26, 0, { mugs: 2 }], ['table', -33, 27.5, 0, { mugs: 4 }], ['bench', -39, 23, 0], ['bench', -26.5, 24.4, 0], ['bench', -33, 26, 0], ['garland', -40, 18.2, 0, { to: [-26, 18.2] }], ['garland', -42, 29, 0, { to: [-24, 29] }], ['suitcase', -24.7, 25.3, 0.4], ['lamp', -43.5, 21],
        // the street
        ['clocktower', 0, -4, 0], ['house', 10.5, -4, 0, { w: 9, d: 6, h: 3.4, wall: 0xb9c7c4, roof: 0x35505c, sign: 'EVERYTHING, TOMORROW', shop: true, lit: 2, door: 0x7a3f35 }],
        ['house', -14, -4.5, 0, { w: 8, d: 6, h: 5.8, wall: 0xc9a59a, roof: 0x4f4a5e, lit: 1, door: 0x35505c }], ['house', 21, -3.5, 0, { w: 7, d: 6, h: 4.6, wall: 0xdcd2b6, roof: 0x7a3f35, lit: 1, door: 0x4f4a5e, chimney: true }],
        ['shelf', 7.6, 0.2, 0, { id: 'shelf' }], ['jam', 7.1, 0.2, 0, { if: (s) => !s.soldJam, y: 1.02 }], ['lamp', -7.5, 1.4], ['lamp', 15.5, 1.2], ['flowers', -11, -0.9], ['flowers', 18, 0.2], ['letterbox', -9.6, 1.2], ['posted', -9.6, 1.2, 0, { if: (s) => s.posted }], ['bench', -13, 8.5, 2],
        ['poster', 4.2, 0.1],
        // the wood
        ['sign3', -15, -29.2, 0.12, { words: signWords(0) }], ['sign3', -9, -33, 0, { words: signWords(1) }], ['sign3', -3, -29.2, -0.12, { words: signWords(2) }], ['fireflies', 0.5, -23.5], ['stump', -16.5, -22], ['skyhole', -20.4, -26.6], ['lantern', -9, -13.4],
        ['thicket', -30, -51, 0, { to: [-28, -12] }], ['thicket', -28, -12, 0, { to: [-44, -12] }], ['thicket', -44, -12, 0, { to: [-74, -14] }], ['thicket', -30, -51, 0, { to: [-32, -64] }],
        ['thicket', -24, -42, 0, { to: [6, -42] }], ['thicket', -25, -42, 0, { to: [-25, -14] }], ['thicket', 7, -42, 0, { to: [7, -14] }], ['thicket', -25, -13, 0, { to: [-12.5, -11.5] }], ['thicket', 7, -13, 0, { to: [-5, -11.5] }],
        // the hotel, its front open to whoever has been polite enough
        ['hotel', -46, -38, 0, { name: 'GRAND HOTEL PERHAPS' }], ['shutter', -46, -34.4, 0, { if: (s) => !s.beaten }], ['bulb', -51.2, -34.44, 0, { if: (s) => !s.bulb, y: 4.6 }], ['lamp', -38, -29.5], ['flowers', -53, -32.6], ['flowers', -39, -32.6],
        // the beach
        ['hut', -56, -3, 0], ['campfire', -52, 2.5], ['bottles', -59.5, 2.6], ['lid', -48.8, -1.6, 0, { if: (s) => !s.lid }], ['palmsign', -48.5, 6.4, 0, { text: 'NO, THANK YOU' }],
        // the lighthouse
        ['lighthouse', 45, -18, 0], ['bench', 38.5, -9.2, 0], ['lantern', 40.6, -9],
    ],
    // ---------- the places, each seen its own way: area [west, north, east, south] ----------
    places: {
        harbour: {
            name: 'the harbour', area: [-19, 21, 34, 60], view: { at: [8, 37], far: 33, turn: -0.7, up: 0.5, back: 0.86 },
            enter: (s) => !s.came && [{ came: true }, 'So this is where it is. At home it is cancelled every morning, and here it lies, freshly painted.', 'odile: Mind the paint! Or do not mind it. It has been dry for four years.'],
            spots: {
                cord: { name: 'the cord', at: [-1.4, 34.6, 0.9], r: 0.4, h: 0.9, stand: [-1.4, 36.1], look: (s) => ((s.pulls ?? 0) > 2 ? 'A cord, hanging down out of the evening, with a knot in it.' : 'A cord, hanging down out of the sky. There is a wooden acorn on the end, polished by many hands, and a sign beside it: NIGHT.') },
                ferry: { name: 'the ferry', at: [21, 45.5], r: 5, h: 3.6, stand: [14.5, 36], look: 'The S.S. Perhaps. Freshly painted. It has had the time.', no: { Take: 'I have only the one pair of pockets.' } },
                rope: { name: 'the rope across the gangway', at: [12, 37.7], r: 0.9, h: 1.2, stand: [12, 36], look: 'A rope across the gangway, and on it a small card: “Shortly.”', no: { Open: 'odile: Not without a captain, a light and a list. I am sorry. I am always sorry.', Use: 'odile: Not yet, please.', Take: 'odile: That rope is the only thing here that works.' } },
                board: { name: 'the board', at: [4, 28], r: 1.1, h: 2.1, stand: [4, 30], look: (s) => (ready(s) ? 'TODAY: DEPARTS. Somebody has had to look for the letters.' : !s.told ? 'TODAY’S DEPARTURE, 21:15 — CANCELLED. Under it, in smaller letters: “Kindly ask.”' : `TODAY’S DEPARTURE, 21:15 — CANCELLED. No ${[['captain', 'captain'], ['light', 'light'], ['list', 'list']].filter(([k]) => !s[k]).map(o => o[1]).join(', no ')}.`), no: { Use: 'I move the letters about. They spell CANCELLED again. It must be the habit.' } },
                nets: { name: 'the nets', at: [-5, 37], r: 1.2, h: 0.8, stand: [-4.4, 35], look: 'Nets, mended so many times that there are no holes left in them. They would hold water.' },
                rowboat: { name: 'your rowing boat', at: [3, 38.5], r: 0.9, h: 1.4, stand: null, verb: 'Walk to', boat: true, look: 'The boat I came in. It has been turned round for me. That is either kind or pointed.' },
            },
            exits: [{ to: 'street', at: [1.5, 24], goal: [1, 10] }, { to: 'tavern', at: [-15.5, 30.5], goal: [-23, 28.5] }],
        },
        tavern: {
            name: 'the tavern', area: [-48, 9, -19, 40], view: { at: [-33, 23], far: 27 },
            enter: (s) => !s.metMadge && !s.sat && [{ sat: true }, 'Nobody looks up. Then everybody does. Then they see that I am not the ferry.'],
            spots: {
                oven: { name: 'the oven', at: [-28, 19.4], r: 0.8, h: 1.6, stand: [-28, 21], look: (s) => (s.pie ? 'Empty, and still offended.' : 'A clay oven, and in it a pie. By the look of the pie, the oven has given up first.'), no: { Open: (s) => (s.pie ? 'There is nothing left in it but the heat.' : 'madge: Ask, and you may have it. Reach, and you may not.'), Take: 'madge: Ask, and you may have it. Reach, and you may not.' } },
                stand: { name: (s) => (s.cog ? 'a lid with a cake on it' : 'the cake stand'), at: [-31.6, 19.2, 1], r: 0.45, h: 0.7, stand: [-31.6, 20.9], look: (s) => (s.cog ? 'It does very well. It looks as if it had always wanted to be under a cake.' : 'A brass cake stand. It has teeth all the way round. Cake stands do not, as a rule, have teeth.') },
                others: { name: 'the people waiting', at: [-33, 26.4], r: 1.5, h: 1.5, stand: [-33, 29.4], look: 'They have been waiting so long that they have stopped looking at the sea.', no: { 'Talk to': ['They lift their mugs a little. That is all of it.'], Give: 'They have everything they need except a ferry.' } },
                suitcase: { name: 'the lady’s suitcase', at: [-24.7, 25.3], r: 0.5, h: 0.8, stand: [-24.6, 27], look: 'There is a label on it. It has been rained on until it says only “To”.', no: { Open: 'grubb: Please do not. It took me a year to get it shut.', Take: 'grubb: I can carry it myself, dear. That is what I have been practising for.' } },
                tavernsign: { name: 'the sign', at: [-33, 17.6, 3], r: 2.2, h: 0.9, stand: [-35, 21], look: 'THE CANCELLED FERRY. The paint of the second word is newer.' },
            },
            exits: [{ to: 'harbour', at: [-21, 30.5], goal: [-15, 31.5] }, { to: 'beach', at: [-44.5, 25.5], goal: [-52, 7] }],
        },
        street: {
            name: 'the main street', area: [-22, -11.4, 25, 21], view: { at: [1, 3.5], far: 29 },
            spots: {
                clock: { name: 'the clock', at: [0, -1.6], r: 1.3, h: 4.4, stand: [0, 1.6], look: (s) => (s.clock ? 'It is going. It has four years to make up, and is doing it at a run.' : s.clockOpen ? `Behind the little door ${s.clockCog ? 'a wheel that fits' : 'there is a gap where a wheel with teeth should be'}, and ${s.clockPie ? 'a pie, hanging' : 'a hook with nothing heavy on it'}.` : 'Ten past nine. The hands are holding very still, as if somebody might notice them. There is a little door at the foot of it.'), no: { Open: (s) => (s.clock ? 'Best not to interrupt it.' : ['!door', { clockOpen: true }, `It is not even locked. ${s.clockCog ? '' : 'There is a gap where a wheel with teeth should be. '}${s.clockPie ? '' : 'A chain ends in a hook, and nothing is hanging on it. It wants a weight.'}`]), Use: 'I say “tomorrow” to it, firmly. No.' } },
                shelf: { name: 'the shelf outside the shop', at: [8.2, 0.2], r: 0.9, h: 1.4, stand: [8, 2], look: (s) => (s.clock ? 'Every card has been turned over. “Yours.”' : 'String, soap, a kite, a jar. On each of them a card: “Reserved for tomorrow.”'), no: { Take: 'pim: Those are for tomorrow.' } },
                jam: { name: 'the marmalade', at: [7.1, 0.2, 1], r: 0.35, h: 0.5, stand: [7, 2], if: (s) => !s.soldJam, look: 'A jar of marmalade. The oranges on the label look as if they had somewhere to be.' },
                poster: { name: 'the poster', at: [4.2, 0.1, 0.6], r: 0.7, h: 1.6, stand: [4.2, 2], look: '“A FRESH START! Why go anywhere, when you could arrive?” Somebody has added a date in pencil. It is a good while ago.', no: { Take: 'It has been glued by somebody who meant it.' } },
                norbert: { name: 'the hat in the letterbox', at: [-9.6, 1.6, 0.85], r: 0.42, h: 0.6, stand: [-9.6, 3.2], if: (s) => s.posted, verb: 'Talk to', look: 'A small red hat, sticking out of the slot of the letterbox. It is breathing.', no: { Take: 'gnome: Leave go! I am stamped! It is an offence!', Open: 'gnome: Shut it, shut it, there is a draught.', Use: 'I push him in a little. “Thank you”, says the letterbox.' } },
                letterbox: { name: 'the letterbox', at: [-9.6, 1.2], r: 0.5, h: 1.5, stand: [-9.6, 3], look: 'Next collection: 21:15.', no: { Open: 'It is full to the lid. They have started posting them standing up.', Use: 'I have nothing to post. Nor has it anywhere to put it.' } },
            },
            exits: [{ to: 'harbour', at: [5, 14.5], goal: [1.5, 27] }, { to: 'wood', at: [-5, -5.6], goal: [-9, -18] }, { to: 'lighthouse', at: [22.5, 7.5], goal: [36, -5.5] }],
        },
        wood: {
            name: 'the wood', area: [-26, -44, 8, -11.5], view: { at: [-9, -26], far: 24 },
            spots: {
                left: way(0, 'left', [-16.5, -31], [-14.6, -27.8]), middle: way(1, 'middle', [-9, -35], [-9, -31.2]), right: way(2, 'right', [-1.5, -31], [-3.4, -27.8]),
                signs: { name: 'the signs', at: [-9, -33, 0.7], r: 0.7, h: 1.7, stand: [-9, -31], look: (s) => (s.through ? 'They mean well. They were told to.' : `${CROSSINGS[crossing(s)].join(', ')}, from left to right. Every post has four old screw holes in it, and every sign hangs one post to the right of the holes that fit it.`), no: { Take: 'They are screwed on. They have been unscrewed so often that they are quite good at it.' } },
                fireflies: { name: 'the fireflies', at: [0.5, -23.5, 0.6], r: 1.1, h: 1.6, stand: [-1.2, -22.4], look: 'Fireflies, a whole bush of them. They go on and off together, like people agreeing.', no: { Take: 'They go through my fingers. I would need something with a lid.' } },
                hole: { name: 'the hole', at: [-20.4, -26.6], r: 1.3, h: 0.5, stand: [-18.4, -25.6], look: 'A hole with a very neat edge. At the bottom of it is a round of blue sky, and somebody in my clothes, looking in.', no: { Use: 'I wave. We both feel silly.', Take: 'One cannot take a hole. One can only make it larger.', Open: 'It could hardly be more open.' } },
                stump: { name: 'the stump', at: [-16.5, -22], r: 0.7, h: 0.7, stand: [-15, -21], look: 'I count the rings. The last four are all the same one.' },
            },
            exits: [{ to: 'street', at: [-11.4, -14.4], goal: [-6.5, -4] }],
        },
        hotel: {
            name: 'the hotel', area: [-64, -50, -29, -12.5], open: (s) => s.through, back: [-6.5, -5], view: { at: [-46, -32.5], far: 29, up: 0.44, back: 0.9, y: 2.2 },
            enter: (s) => !s.beaten && !s.metHotel && [{ metHotel: true }, 'pleasant: Ah. You found it. I am so pleased for you.', 'pleasant: It is closed, of course. One does not like to say so to somebody who has walked so far.'],
            spots: {
                shutter: { name: 'the shutters', at: [-46, -34], r: 2, h: 2.6, stand: [-46, -31], if: (s) => !s.beaten, look: 'Shutters, all the way across. “Closed for your comfort.”', no: { Open: 'pleasant: It would only upset you.', Use: 'pleasant: Please. The shutters are doing their best.' } },
                window: { name: (s) => (s.bulb ? 'the dark window' : 'the light in the window'), at: [-51.2, -34.6, 4.4], r: 1, h: 1.5, stand: [-50.4, -31.4], look: (s) => (s.bulb ? 'Dark. It looks relieved.' : s.beaten ? 'A lamp as big as a bucket, on a little table by the window. That is no reading lamp. That is off a lighthouse.' : 'One window upstairs is lit so brightly that it throws a shadow of the wood. What does one read, by a light like that?') },
                desk: { name: 'the reception desk', at: [-46, -36.6], r: 1.4, h: 1.2, stand: [-46, -34.2], if: (s) => s.beaten, look: 'A guest book. The last guest came to stay the night. So did the ones before.' },
                stamp: { name: 'the stamp', at: [-44.9, -36.4, 1], r: 0.4, h: 0.6, stand: [-45, -34.2], if: (s) => s.beaten, look: 'A rubber stamp: APPROVED, WITH REGRET. It is chained to the desk.', no: { Take: 'It is chained to the desk. What wants stamping has to come to it.', Use: 'I stamp my hand. I feel approved, with regret.' } },
                keys: { name: 'the keys', at: [-47.6, -37.5, 1.2], r: 0.9, h: 1, stand: [-47.4, -34.2], if: (s) => s.beaten, look: 'Forty hooks and forty keys. Nobody has ever checked out.', no: { Take: 'pleasant: You are welcome to a room. For as long as you like. Longer, if anything.' } },
            },
            exits: [{ to: 'wood', name: 'the way back', at: [-33.2, -24.6], carry: [-9, -18] }],
        },
        beach: {
            name: 'the beach', area: [-72, -11.5, -45, 22], view: { at: [-54, 2], far: 24 },
            spots: {
                hut: { name: 'the hut', at: [-56, -3], r: 1.9, h: 2.6, stand: [-55, 0.2], look: 'Driftwood, sailcloth and a doormat. It is the best house on the island.', no: { Open: 'ludo: It is one room. You can see it from here.' } },
                bottles: { name: 'the bottles', at: [-59.5, 2.6], r: 0.8, h: 0.8, stand: [-58, 3.8], look: 'Bottles with messages in them. “Do you need help?” “Where are you?” On the back of each: “No, thank you.” “Here.”' , no: { Take: 'ludo: Leave those, I am behind with my answers.' } },
                lid: { name: 'the brass lid', at: [-48.8, -1.6], r: 0.6, h: 0.6, stand: [-49.4, 0], if: (s) => !s.lid, look: 'A round brass lid, off some ship. It is just the size of a large cake.' },
                fire: { name: 'the fire', at: [-52, 2.5], r: 0.7, h: 1, stand: [-52.6, 4.4], look: 'A signal fire. Somebody has hung a kettle over it, so that it does not give the wrong idea.' },
            },
            exits: [{ to: 'tavern', at: [-49.5, 13], goal: [-42.5, 25.5] }],
        },
        lighthouse: {
            name: 'the lighthouse', area: [25.1, -40, 66, 20.9], view: { at: [42, -14], far: 36, up: 0.34, back: 0.94, y: 4 },
            spots: {
                tower: { name: 'the lighthouse', at: [45, -18, 3], r: 2, h: 8, stand: [43, -13], look: (s) => (s.light ? 'It goes round and round, over the sea and the roofs and the sea. It has a great deal to look at.' : 'A lighthouse, dark from top to bottom. It looks like a tall person who has forgotten why they came.') },
                towerdoor: { name: 'the lighthouse door', at: [45, -15.4], r: 0.8, h: 2.1, stand: [44.4, -13.4], look: (s) => (s.light ? 'Open. There is a light on the stairs, going on and off.' : 'Open. Behind it are stairs, and behind the stairs it is very dark.'), no: { Open: 'It is open. It is what is inside that is shut.', Use: (s) => (s.light ? 'ossian: One at a time on the stairs, please. I am enjoying them.' : 'One hundred and twelve steps, in the dark, to a lamp that is not there. I go up four. I come down four.') } },
                view: { name: 'the view', at: [36, -16], r: 1.4, h: 1, stand: [37.4, -13.4], look: (s) => (s.light ? 'The beam goes out over the water, a long, long way. There is nothing out there for it to land on.' : 'The sea, all round. At home they said that one can see the mainland from here on a clear evening. It is a clear evening.') },
            },
            exits: [{ to: 'street', at: [33.6, -2.8], goal: [19, 7.5] }],
        },
    },
    // ---------- things that speak, and what one has done elsewhere (engine.js) ----------
    voices: { moon: { at: [-1.4, 34.6], h: 7, color: '#fff3c4', voice: { hz: 130, rate: 40 } }, hole: { at: [-20.4, -26.6], h: 1.2, color: '#a8e4ff', voice: { hz: 250 } }, gnome: { at: [-9.6, 1.5], h: 1.5, color: '#ffb39a', voice: { hz: 420 } } },
    from: { posted: 'home.gnome' },
    // ---------- the people ----------
    people: {
        double: understudy({ at: [-3, 30.4], yaw: 0.4, hints: HINTS, parts: ['It is better off where it is.', 'Those two have nothing to say to one another.', 'It is just what it looks like.'] }),
        odile: {
            name: 'the deckhand', at: [13.6, 36.6], yaw: -0.35, voice: { hz: 226, rate: 31 }, color: '#8fdcf0', look: { hair: 2, hairColor: 2, top: 3, topColor: 1, bottom: 3, bottomColor: 2, shoes: 1, shoeColor: 1, sole: 0, acc: 2, accColor: 1, skin: 2, lashes: 1 },
            seen: 'She has polished the rail so often that there is a dip in it.',
            declines: 'You are very kind. I am not allowed anything until we have sailed.',
            talk: {
                hello: (s) => (ready(s) ? 'odile: A captain, a light and a list! I had a speech for this. I have forgotten all of it.' : s.told ? 'odile: Good evening. Again, I mean. Still.' : ['odile: Good evening! The nine-fifteen is cancelled. I am so sorry.', 'odile: It is a lovely ship. You should see it leave. So should I.']),
                lines: [
                    ['sail', 'All aboard, then?', (s) => ['odile: All aboard! I have been practising that for four years.', 'pleasant: You do know where it goes?', 'To the mainland.', 'pleasant: How lovely. Do send us a card. Nobody ever has.', '!boat_row', { sailed: true, end: true }], ready, true],
                    ['why', 'Why is it cancelled?', ['odile: Three reasons. There is no captain, there is no light in the lighthouse, and there is no list of passengers.', 'odile: The captain is at the tavern. The lighthouse is up on the hill. And the list is here, but nobody is on it.', 'odile: Three names, and then the stamp. The stamp is at the hotel. Take it with you, there is a pencil on a string.', { told: true, get: 'list' }, 'I put my own name on it. That is one.'], (s) => !s.told],
                    ['long', 'How long have you been waiting?', ['odile: Since ten past nine.', 'And what is the time now?', 'odile: Ten past nine.']],
                    ['hotel', 'Where is the hotel?', ['odile: Through the wood, behind the street. The wood has signs in it.', 'odile: I would not go by the signs, exactly. But I would look at them.'], (s) => s.told && !s.through],
                    ['left', 'What do we still need?', (s) => 'odile: ' + [[!s.captain, 'A captain. He is at the tavern, not drinking.'], [!s.light, 'A light. The lamp went missing, and the keeper with it, nearly.'], [!s.list, 'The list, with three names and a stamp.']].filter(o => o[0]).map(o => o[1]).join(' '), (s) => s.told && !ready(s)],
                    taught('odile', 'He does that. He told me once that my rope was very well meant.'),
                ],
                leave: 'I will be back.', bye: (s) => (ready(s) ? 'odile: Do not be long. I mean it, this time.' : 'odile: So will we!'),
            },
        },
        madge: {
            name: 'the innkeeper', at: [-34, 18.2], yaw: 0, voice: { hz: 204, rate: 27 }, color: '#ffb39a', look: { hair: 6, hairColor: 4, top: 4, topColor: 4, bottom: 1, bottomColor: 3, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 1 },
            seen: 'Her sleeves are rolled up. They look as if they had been rolled up at birth.',
            declines: 'That is no use to me, love. I have only the four guests, and they do not leave.',
            talk: {
                hello: (s) => (s.metMadge ? 'madge: What will it be?' : ['madge: Sit anywhere. If somebody is sitting there, wait. No, do not wait. We have enough of those.', { metMadge: true }]),
                lines: [
                    ['pie', 'Could I have some of that pie?', ['madge: Some of it? It went in four years ago, love. It is past cutting.', 'madge: Take it all. Mind, it is hot. Here, have my glove, I will not be wanting it.', '!ui_find', { get: ['pie', 'glove'], pie: true }, 'It takes both my arms.'], (s) => !s.pie],
                    ['captain', 'What is wrong with the captain?', ['madge: He sailed from here once, at ten past nine to the second. Somebody was late. By one minute.', 'madge: He saw them on the quay, getting smaller. He has never got over how small.', { late: true }], (s) => !s.captain],
                    ['cog', 'That is an unusual cake stand.', ['madge: It rolled down from the clock tower, the night it stopped. I thought: well, that is a cake stand.', 'madge: You can have it if you find me something else that is round and flat. I will not have cake on a bare counter.', { swap: true }], (s) => !s.cog],
                    ['grubb', 'Who is the lady with the suitcase?', ['madge: Mrs Grubb. She was only passing through. She has forgotten through to where.'], (s) => !s.grubb],
                    taught('madge', 'Was he now? He said my soup was “just like soup”. I lay awake with that.'),
                ],
                leave: 'Nothing, thank you.', bye: 'madge: That we have plenty of.',
            },
        },
        captain: {
            name: 'the captain', at: (s) => (s.captain ? [16.4, 35.6] : [-39.4, 23]), yaw: (s) => (s.captain ? 0.3 : 0), sits: (s) => !s.captain, voice: { hz: 104, rate: 23 }, color: '#c9e58a', look: { hair: 1, hairColor: 4, top: 2, topColor: 1, bottom: 0, bottomColor: 2, shoes: 1, shoeColor: 1, sole: 0, acc: 2, accColor: 0, skin: 1, lashes: 0 },
            seen: (s) => (s.captain ? 'He is standing the way one stands on a ship, on a quay.' : 'He has a captain’s cap, a captain’s beard of the mind, and a glass of water.'),
            declines: (s) => (s.captain ? 'Stow it, whatever it is. I have a ship to look at.' : 'Give it to somebody who is going somewhere.'),
            talk: {
                hello: (s) => (s.captain ? 'captain: One minute late. That is all it was. One can sail with that.' : s.metCaptain ? 'captain: Still here. That is rather the point of me.' : ['captain: If it is about the ferry, I am not him.', { metCaptain: true }]),
                lines: [
                    ['are', 'Are you the captain?', 'captain: I was. Now I am a customer.', (s) => !s.captain],
                    ['sail', 'Would you sail the ferry again?', 'captain: No. I sail on time, and people are not on time, and then they are small. No.', (s) => !s.captain],
                    ['late', 'You left somebody behind.', ['captain: Who told you? No. Everybody told you.', 'captain: They held up their ticket. I can still see it. If I could know that they got over it...', 'captain: But I would have to see that ticket in my hand, and that is at the bottom of the sea with the rest of them.', { ticket: true }], (s) => s.late && !s.captain],
                    ['go', 'Where does the ferry go?', ['captain: Out.', 'And then?', 'captain: In.'], (s) => s.captain],
                ],
                leave: 'I will let you sit.', bye: (s) => (s.captain ? 'captain: On time, if you please!' : 'captain: Much obliged.'),
            },
        },
        grubb: {
            name: 'the lady with the suitcase', at: [-26.5, 24.4], yaw: 0, sits: true, voice: { hz: 262, rate: 25 }, color: '#f3b6dc', look: { hair: 3, hairColor: 4, top: 4, topColor: 6, bottom: 1, bottomColor: 5, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 0, skin: 0, lashes: 1 },
            seen: 'She sits very straight, with her hat on, as one does when it is nearly time.',
            declines: 'No, thank you, dear. I would only have to pack it.',
            talk: {
                hello: (s) => (s.grubb ? 'grubb: My sister! She has a balcony. Fancy forgetting a balcony.' : 'grubb: Is it time? No. It is all right. I only ask.'),
                lines: [
                    ['where', 'Where are you going?', ['grubb: Now, that is it. I knew it when I sat down.', 'grubb: Somebody was going to write to me about it. I expect the letter is with the post.', { post: true }], (s) => !s.grubb],
                    ['sign', 'Would you sign the passenger list?', (s) => (s.grubb ? 'grubb: I have, dear. Look, there I am.' : 'grubb: I would not like to put my name to something without knowing where it goes.'), (s) => s.told && !s.list],
                    ['wait', 'Do you not mind the waiting?', 'grubb: One gets so good at it. It would be a pity to stop just when one has the knack.'],
                ],
                leave: 'I will leave you to it.', bye: 'grubb: Do tell me if it is time.',
            },
        },
        pim: {
            name: 'the shopkeeper', at: [10.6, 0.4], yaw: 0, voice: { hz: 172, rate: 35 }, color: '#ffd27a', look: { hair: 5, hairColor: 1, top: 4, topColor: 3, bottom: 0, bottomColor: 4, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 0, skin: 3, lashes: 0 },
            seen: 'He has a pencil behind each ear. One of them is reserved.',
            declines: 'I could not possibly. I would have to put a card on it.',
            talk: {
                hello: (s) => (s.clock ? 'pim: It is tomorrow! It is tomorrow several times over!' : s.metPim ? 'pim: Not yet, I am afraid. How may I not help you?' : ['pim: Welcome! We have everything. You can have it tomorrow.', { metPim: true }]),
                lines: [
                    ['jam', 'May I have the marmalade?', (s) => (s.clock ? ['pim: You may! Take it! I have wanted to say that for years.', '!ui_find', { get: 'jam', soldJam: true }] : 'pim: Tomorrow, with pleasure.'), (s) => !s.soldJam],
                    ['when', 'When is it tomorrow?', 'pim: When the clock says so. The company is very firm about that. And the clock says ten past nine.', (s) => !s.clock],
                    ['post', 'Is there a letter for Mrs Grubb?', (s) => (s.clock ? ['pim: There is! It was to go out in the morning. It is morning somewhere, after all that.', '!ui_click', { get: 'letter', soldLetter: true }] : 'pim: There is. It goes out first thing tomorrow.'), (s) => s.post && !s.soldLetter],
                    ['clock', 'What happened to the clock?', ['pim: One night a wheel came off it and rolled away down the hill. Then a gentleman from the company took the weight, to have it looked at.', 'pim: He said we would hardly notice.'], (s) => !s.clock],
                    taught('pim', 'He told me that my shop was “full of ideas”. I had to close for the rest of the evening.'),
                ],
                leave: 'I am only looking.', bye: (s) => (s.clock ? 'pim: Buy something! No? Tomorrow, then!' : 'pim: That we do allow.'),
            },
        },
        ossian: {
            name: 'the lighthouse keeper', at: (s) => (s.light ? [42.4, -14] : [38.5, -9.2]), yaw: (s) => (s.light ? -0.4 : 0), sits: (s) => !s.light, voice: { hz: 138, rate: 28 }, color: '#b9c8ff', look: { hair: 0, hairColor: 3, top: 3, topColor: 8, bottom: 0, bottomColor: 1, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 0 },
            seen: (s) => (s.light ? 'He keeps looking up at it, and then at us, to see if we have seen.' : 'He sits as near the lantern as a person can without being a moth.'),
            declines: 'Is it bright? No? Then I had better not.',
            talk: {
                hello: (s) => (s.light ? 'ossian: Look at it! It goes all the way round!' : s.metOssian ? 'ossian: Who is it? Come into the light. There is room for one more.' : ['ossian: Do not stand over there, please. It is dark over there.', { metOssian: true }]),
                lines: [
                    ['why', 'Why is the lighthouse not lit?', ['ossian: The lamp is gone. A very polite gentleman took it to be inspected.', 'ossian: And I cannot go up without a lamp, because it is dark. And it is dark because I cannot go up.'], (s) => !s.light],
                    ['dark', 'A lighthouse keeper who is afraid of the dark?', ['ossian: Who else would want the job?', 'ossian: If I had something small to carry on the stairs. Not a flame, I would drop it. Something that is not afraid itself.', { small: true }], (s) => !s.brave],
                    ['lamp', 'What does the lamp look like?', 'ossian: Like a bucket full of noon. You would not miss it. Do not touch it with your hands.', (s) => !s.light && !s.bulb],
                    ['sea', 'What do you see from up there?', ['ossian: The sea, and then the sea. I write it in the book every night.', 'And the mainland?', 'ossian: I write that in the book, too. I write: not tonight.'], (s) => s.light],
                    taught('ossian', 'He came to see me, and said what a pleasure it was that I was still sitting down.'),
                ],
                leave: 'I must go on.', bye: 'ossian: Go where there are lamps!',
            },
        },
        ludo: {
            name: 'the castaway', at: [-53.6, 1.2], yaw: 0.5, voice: { hz: 156, rate: 32 }, color: '#9fe3c0', look: { hair: 4, hairColor: 2, top: 1, topColor: 5, bottom: 2, bottomColor: 4, shoes: 0, shoeColor: 0, sole: 0, acc: 0, accColor: 0, skin: 2, lashes: 0 },
            seen: 'Barefoot, sunburnt and in excellent spirits. It is evening. I do not know where he gets the sun.',
            declines: 'I want for nothing! Nearly.',
            talk: {
                hello: (s) => (s.metLudo ? 'ludo: Back again! You are not rescuing me, are you?' : ['ludo: Hello! Before you say anything: no.', 'ludo: I do not want to be rescued. I have only just got the place as I like it.', { metLudo: true }]),
                lines: [
                    ['how', 'How did you end up here?', ['ludo: I missed a ferry, by one minute! I stood on the quay and held up my ticket, and it went.', 'ludo: Best minute of my life. I have still got the ticket. It has never been punched.', { hasTicket: true }]],
                    ['tell', 'The captain has never got over it.', ['ludo: Oh, no. The poor man! Somebody should tell him.', 'ludo: Give him my ticket, he would know it. Only, I am fond of it. I would want something for it that the sea does not bring.', { wantsJam: true }], (s) => s.late && s.hasTicket && !s.jamGiven],
                    ['miss', 'Is there nothing you miss?', ['ludo: Nothing! I have the sea, and the sky, and toast.', 'ludo: ...Marmalade.', { wantsJam: true }], (s) => !s.jamGiven],
                    ['wood', 'Do you know the way through the wood?', ['ludo: I go there for firewood. The company moves the signs. Every one of them, one place to the right.', 'ludo: And the one that is furthest right goes round to the left. They are very fair about it.'], (s) => s.told && !s.through],
                    taught('ludo', 'He walked all the way out here to tell me that nobody was looking for me.'),
                ],
                leave: 'I will not rescue you, then.', bye: 'ludo: Very decent of you!',
            },
        },
        pleasant: {
            name: 'Mr Pleasant', at: (s) => (ready(s) ? [7.6, 33.4] : s.told ? (s.beaten ? [-42.2, -33.4] : [-43, -31.4]) : [7.2, 31.4]), yaw: (s) => (ready(s) ? 0.6 : -0.2), voice: { hz: 126, rate: 29 }, color: '#ff9fb0', look: { hair: 1, hairColor: 0, top: 4, topColor: 0, bottom: 0, bottomColor: 0, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 0 },
            seen: 'A suit with no creases in it anywhere. Not even where he bends.',
            declines: (s) => (s.beaten ? 'You keep it. You have earned something, after all.' : 'How thoughtful. No.'),
            talk: {
                hello: (s) => (ready(s) ? 'pleasant: Well! I came to wave. I have never had to wave before.' : s.beaten ? 'pleasant: Do look round. Mind the memories, they are for the guests.' : s.told ? (s.fought ? ['pleasant: You came back! How persistent. How are we going to entertain you?', ...bout.begin(s)] : ['pleasant: You found us! I am so sorry, we are closed. For your comfort.', 'Whose comfort?', 'pleasant: You sound tired. It suits you.', ...bout.begin(s)]) : ['pleasant: Good evening! I am Mr Pleasant. I look after the disappointments.', 'pleasant: If there is anything you need, do let me know, so that I can be sorry about it.']),
                lines: (s) => (s.duel ? bout.lines(s) : [
                    ['who', 'Are you from the company?', ['pleasant: I like to think that the company is from me.', 'pleasant: But I like to think all sorts of things. It passes the evening.']],
                    ['lamp', 'Is that the lamp from the lighthouse?', ['pleasant: It is being inspected.', 'What for?', 'pleasant: Light. We found some.', 'pleasant: Do take it, if you must. I have read everything here twice.'], (o) => o.beaten && !o.bulb],
                    ['sign', 'Would you like to come with us?', (o) => (o.signedP ? 'pleasant: I have signed, have I not? How impulsive of me.' : ['pleasant: I? On the ferry? Nobody has ever...', 'pleasant: It would be rude to refuse. If somebody were to give me the list.']), (o) => o.beaten && !o.list],
                    ['want', 'What does the company want with all this?', ['pleasant: To see how it goes.', 'And how does it go?', 'pleasant: Round, mostly.'], (o) => o.beaten],
                ]),
                held: (s) => !!s.duel,
                leave: 'Good evening.', bye: 'pleasant: Is it not? It always is.',
            },
        },
    },
    extras: [[-34, 26, 0, true, 3], [-32, 26, 0, true, 8]],   // (those who wait: [x, z, which way, sitting, seed])
    // ---------- what one can carry ----------
    things: {
        list: { name: (s) => (s.stamped ? 'the stamped list' : 'the passenger list'), look: (s) => `The passengers of the nine-fifteen. ${['I am on it', ...(s.grubb ? ['Mrs Grubb'] : []), ...(s.signedP ? ['Mr Pleasant, in very small letters'] : [])].join('; ')}.${s.stamped ? ' APPROVED, WITH REGRET.' : s.grubb && s.signedP ? ' Three names. Now the stamp.' : ' It wants three names, and a stamp.'}`, icon: '<rect x="11" y="6" width="26" height="36" fill="#eef1e6"/><path d="M15 12h12M15 19h18M15 25h18M15 31h18" stroke="#7d8a86" stroke-width="1.8"/><path d="M33 10l6 9" stroke="#d9a441" stroke-width="3"/>' },
        lidof: { name: 'the brass lid', look: 'Round, flat, and just the size of a large cake.', icon: '<ellipse cx="24" cy="27" rx="17" ry="8" fill="#a9772c"/><ellipse cx="24" cy="24" rx="17" ry="8" fill="#e2b45a"/><ellipse cx="24" cy="23" rx="5" ry="2.4" fill="#a9772c"/>' },
        cog: { name: 'the cake stand', look: 'A wheel, brass, with teeth. There are crumbs between them.', icon: '<path d="M24 7l3 5 6-2 1 6 6 1-2 6 5 3-5 3 2 6-6 1-1 6-6-2-3 5-3-5-6 2-1-6-6-1 2-6-5-3 5-3-2-6 6-1 1-6 6 2z" fill="#d9a441"/><circle cx="24" cy="26" r="5" fill="#14121c"/>' },
        pie: { name: 'the pie', look: 'It is heavier than it looks, and it looks heavy. There is a loop of crust on top, like a handle.', icon: '<path d="M7 25h34l-5 12H12z" fill="#7a5a3c"/><path d="M6 25c2-9 10-13 18-13s16 4 18 13z" fill="#c98f4e"/><path d="M20 12c0-6 8-6 8 0" stroke="#8a5a2c" stroke-width="3" fill="none"/>' },
        glove: { name: 'the oven glove', look: 'An oven glove, with a burn in the shape of a pie.', icon: '<path d="M14 40V20c0-9 14-10 15 0v5c1-5 8-5 8 0 0 6-5 7-6 15z" fill="#c2402c"/><path d="M14 35h17" stroke="#f2dca4" stroke-width="4"/>' },
        jam: { name: 'the marmalade', look: 'Marmalade. The card on it has been turned over: “Yours.”', icon: '<rect x="14" y="8" width="20" height="6" rx="1.5" fill="#d8cdb4"/><path d="M12 16h24v20a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#ef8f2a"/><rect x="12" y="22" width="24" height="10" fill="#f7f3e8"/><circle cx="24" cy="27" r="3.4" fill="#ef8f2a"/>' },
        letter: { name: 'the letter', look: 'To Mrs I. Grubb, by the ferry. It would be wrong to open it. I hold it up to a lamp. It is a thick envelope.', icon: 'letter' },
        jar: { name: 'the empty jar', look: 'A jar with a lid. Ludo has got the last of it out with a finger.', icon: '<rect x="14" y="8" width="20" height="6" rx="1.5" fill="#d8cdb4"/><path d="M12 16h24v20a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#7fa3b0" opacity=".55" stroke="#cfe6ee" stroke-width="1.6"/>' },
        flies: { name: 'the jar of fireflies', look: 'They go on. They go off. They seem to have decided to like it.', icon: '<rect x="14" y="8" width="20" height="6" rx="1.5" fill="#d8cdb4"/><path d="M12 16h24v20a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#33503e" stroke="#cfe6ee" stroke-width="1.6"/><g fill="#e9ff7a"><circle cx="19" cy="23" r="2.4"/><circle cx="29" cy="27" r="2.4"/><circle cx="21" cy="34" r="2.4"/><circle cx="30" cy="20" r="1.8"/></g>' },
        stub: { name: 'the old ticket', look: 'One ticket, 21:10, never punched. On the back is written, quite lately: “Best minute of my life. Thank you.”', icon: 'ticket' },
        bulb: { name: 'the lighthouse lamp', look: 'I look at it. I now see it on everything else as well.', icon: '<circle cx="24" cy="21" r="14" fill="#fff3b0"/><circle cx="24" cy="21" r="8" fill="#fff"/><rect x="18" y="34" width="12" height="8" fill="#a9772c"/>' },
    },
    // ---------- what follows from what ----------
    does: {
        'Use cord': CORD, 'Open cord': CORD, 'Take cord': 'I have hold of it. It is the evening that will not come along.', 'Talk to cord': (s) => ((s.pulls ?? 0) > 2 ? 'moon: I am asleep.' : 'It hangs there. It is not the talkative end.'),
        'Talk to hole': ['hole: Hello!', 'I was just going to say that.', 'hole: So was I!', 'We wait for one another. It is getting awkward.'],
        'Talk to norbert': (s) => (s.metPost ? ['gnome: Is it still ten past nine?', 'It is.', 'gnome: Good. Then I have not missed it.'] : [{ metPost: true }, 'gnome: Pockets! Do not turn round. I am in transit.', 'Norbert? You said that it had been ten past nine since Tuesday.', 'gnome: It has! I go with the next collection, and the next collection is at a quarter past.', 'I look at the clock over the roofs. I do not have the heart.']),
        'Take lid': ['ludo: Have it! The sea will bring me another. It is very generous.', '!ui_find', { get: 'lidof', lid: true }],
        'Take stand': (s) => (s.cog ? 'That one is holding a cake.' : s.has.includes('lidof') ? ['madge: Not until there is something under that cake.', { swap: true }] : ['madge: Hands off, there is a cake on that. Find me something else that is round and flat, and we will see.', { swap: true }]),
        'Use lidof stand': ['madge: Now, that is a proper plate. Take your wheel, love.', '!ui_find', { lose: 'lidof', get: 'cog', cog: true }], 'Give lidof madge': ['madge: Now, that is a proper plate. Take your wheel, love.', '!ui_find', { lose: 'lidof', get: 'cog', cog: true }],
        'Take jam': (s) => (s.clock ? ['pim: Do! Take it! I have wanted to say that for years.', '!ui_find', { get: 'jam', soldJam: true }] : 'pim: That is reserved for tomorrow, I am afraid.'),
        'Use cog clock': (s) => (s.clockPie ? ['It fits as if it had been missed.', { lose: 'cog', clockOpen: true, clockCog: true }, ...STRIKE] : ['It fits as if it had been missed. Crumbs and all.', '!mechanism', { lose: 'cog', clockOpen: true, clockCog: true }, 'It turns a little, and stops. There is nothing to pull it.']),
        'Use pie clock': (s) => (s.clockCog ? ['I hang the pie on the hook. The chain goes tight.', { lose: 'pie', clockOpen: true, clockPie: true }, ...STRIKE] : ['I hang the pie on the hook. The chain goes tight, and that is all. There is a wheel missing.', { lose: 'pie', clockOpen: true, clockPie: true }]),
        'Give letter grubb': ['grubb: For me? “Dear Ilse, the balcony is swept. Come whenever you like.” My sister! I was going to my sister!', { lose: 'letter', grubb: true }, 'grubb: Where is that list of yours? There. That is two names, is it not? Oh, I must do my hat.'],
        'Give list grubb': (s) => (s.grubb ? 'grubb: I am on it already, dear.' : 'grubb: I would not like to put my name to something without knowing where it goes.'),
        'Give jam ludo': ['ludo: Is that... It is. It is thick cut.', 'He does not say anything for some time.', { lose: 'jam', jamGiven: true, get: ['stub', 'jar'] }, 'ludo: Take my ticket to the captain. I have written on the back of it. And take the jar, I am a tidy man.'],
        'Give stub captain': ['captain: Twenty-one ten. Never punched. Where did you...', 'captain: “Best minute of my life. Thank you.”', 'He reads it several times. It is a short text.', { lose: 'stub', captain: true }, 'captain: Well. They must have been quite tall, all along. Tell the deckhand I am on my way. Tell her I am early.'],
        'Use jar fireflies': ['I hold it open and look the other way. One after another they go in, to see what the others are doing.', '!ui_find', { lose: 'jar', get: 'flies' }],
        'Give jar ossian': 'ossian: An empty jar. That is a jar full of dark, if you think about it. Please take it away.',
        'Give flies ossian': ['ossian: Oh! They go off!', 'ossian: ...And on again. They go off, and on again, and none of them minds.', { lose: 'flies', brave: true }, (s) => (s.has.includes('bulb') ? 'ossian: I could go up with these. If I had the lamp.' : 'ossian: I could go up with these. If there were a lamp to go up for.')],
        'Give bulb ossian': (s) => (s.brave ? ['ossian: That is it! That is noon! Wait here. No, do not wait. Yes, wait!', { lose: 'bulb', light: true }, '!chime', 'ossian: One hundred and twelve steps! I only shut my eyes for nine of them!'] : 'ossian: That is the lamp! But it goes at the top, and the stairs are dark. I would need something small to go up with first.'),
        'Give stub ossian': 'ossian: Not by sea. There is a great deal of dark in the sea.',
        'Take window': (s) => (s.bulb ? 'There is nothing left to take but the window.' : !s.beaten ? 'It is upstairs, behind the shutters, behind Mr Pleasant.' : 'Ow! It is as hot as an oven. I would need something on my hand.'),
        'Use glove window': (s) => (s.bulb ? 'It has been taken. By me.' : !s.beaten ? 'It is upstairs, behind the shutters, behind Mr Pleasant.' : ['Up the stairs, with the glove on, and my eyes nearly shut.', '!ui_find', { lose: 'glove', get: 'bulb', bulb: true }, 'Got it. The whole wood has gone dark. It sounds surprised.']),
        'Give list pleasant': (s) => (!s.beaten ? 'pleasant: A list! How organised. We would hate to spoil it with names.' : s.signedP ? 'pleasant: I have signed. I have been thinking about it ever since.' : ['pleasant: It would be rude to refuse.', '!ui_click', { signedP: true }, 'pleasant: There. I have never actually been on it. Do not tell anybody.']),
        'Use list stamp': (s) => (s.stamped ? 'Once is enough regret.' : !(s.grubb && s.signedP) ? `The list wants three names before it is stamped. It has ${1 + !!s.grubb + !!s.signedP}.` : ['!hammer', { stamped: true }, 'APPROVED, WITH REGRET. I feel both.']),
        'Give list odile': (s) => (s.stamped ? ['odile: Three names. And stamped! With regret, even. They never regret anything for just anybody.', { lose: 'list', list: true }, (o) => (ready(o) ? 'odile: Then that is everything. That is everything!' : 'odile: That is the list. Now we only want ' + [[!o.captain, 'a captain'], [!o.light, 'a light']].filter(q => q[0]).map(q => q[1]).join(' and ') + '.')] : 'odile: It wants three names, and the stamp from the hotel.'),
        'Give list captain': 'captain: Captains are not on the list. Captains are what the list is about.', 'Give list madge': 'madge: Somebody has to be here to say that it is cancelled, love.', 'Give list pim': 'pim: If I went, who would not sell anything?', 'Give list ossian': 'ossian: Over water? In the evening?', 'Give list ludo': 'ludo: I have told you. I am being left alone, and it took a lot of arranging.',
        'Give pie captain': 'captain: I know that pie. We came here at about the same time.', 'Give pie ludo': 'ludo: Is it for eating, or for the roof?', 'Give jam grubb': 'grubb: How kind. But I am sure there will be some where I am going.',
        'Walk to left': take(0), 'Walk to middle': take(1), 'Walk to right': take(2),
        'Use cog stand': 'That is where it came from.', 'Use jam jar': 'It has been that way round already.', 'Use pie ferry': 'As an anchor? They would never get away.', 'Use flies tower': 'ossian: They should go up with somebody. They should go up with me.', 'Use bulb tower': 'ossian: You cannot carry that up in the dark! Nobody can. Give it here, we must think.',
    },
    // ---------- and when nothing does ----------
    no: {
        Give: 'Nobody there would take it.', nobody: 'It has nowhere to put it.', Open: 'It does not open.', Take: 'It is better off where it is.', 'Look at': 'It is just what it looks like.', 'Talk to': 'It keeps its thoughts to itself.', Use: 'It does what it does without me.', with: 'Those two have nothing to say to one another.', had: 'I have that already.',
        person: { Open: 'One does not open people. One waits.', Take: 'I came with nobody, and I shall leave with a list.', Use: 'That is what the company would do.' },
    },
    // ---------- one way through it (the test goes it, and finds its way back to it from anywhere) ----------
    way: ['odile > why', 'Take lid', 'madge > pie', 'madge > captain', 'Give lidof madge', 'Use cog clock', 'Use pie clock', 'grubb > where', 'pim > jam', 'pim > post', 'Give letter grubb', 'ludo > how', 'Give jam ludo', 'Give stub captain', 'Use jar fireflies', 'Give flies ossian',
        'WOOD', 'pleasant > p0 p1 p0', 'odile > kind', 'madge > kind', 'pim > kind', 'ossian > kind', 'ludo > kind', 'WOOD', 'DUEL', 'Give list pleasant', 'Use list stamp', 'Use glove window', 'Give bulb ossian', 'Give list odile', 'odile > sail'],
    // (what the way above cannot say in one word: the next thing to do, or null when it is done)
    knots: {
        WOOD: (s) => (s.through ? null : 'Walk to ' + ['left', 'middle', 'right'][rightWay(s.wood)]),
        DUEL: (s) => (s.beaten ? null : !s.duel ? 'pleasant >' : 'pleasant > r' + ((s.duel.n + (s.bout ?? 0)) % KIND.length)),
    },
};
