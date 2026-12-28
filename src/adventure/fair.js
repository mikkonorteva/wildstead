// THE FAIR: the second island of the north (act 2; intake.js has the first). A sunny show with a band, pies and marrows,
// and four small front gardens with somebody sitting in each: the class for the best settled resident. They are judged
// by the same card as the pies are. They think that it is a competition, and so it is.
// WHAT THE PUZZLE IS: the first prize is a boat trip, and Marigold is going to win it. Her brother asks one not to let
// her. The rules say what a winner has to be, and nowhere what kind of a thing. So the fourth chair is for a marrow.
// THREE WAYS OUT, and none is put right or wrong: the marrow goes, or Marigold does, or Jonty stops asking and goes
// instead of her (leaves: fair.blue.…). What the prize is, nobody says, and nobody has had a card.
// Those two from Intake are here, if one gave them something to be here with. (docs/adventures.md; engine.js)
import { understudy } from './understudy.js';
import { WORK } from '../core/look.js';

const WHITE = 7;
const PENS = [34, 40.2, 46.4, 52.6], PZ = -5.4, SEAT = PZ - 0.35;
const ready = (s) => !!(s.entered && s.moved && s.dressed), favourite = (s) => (ready(s) ? 'marrow' : s.calm ? 'jonty' : 'marigold');
const wins = (id) => (s) => (!s.blue ? null : s.blue === id ? 'blue' : (id === 'marigold' || (id === 'jonty' && s.blue === 'marigold')) ? 'green' : null);
const sitsIn = (id, x) => ({ at: (s) => (s.blue === id ? (s._boat ? [0, -62.4] : s.eve ? null : [x, SEAT]) : [x, SEAT]), yaw: 0, sits: (s) => !(s.blue === id && s._boat), pose: (s) => (s.blue === id && s._boat ? { rides: ['prizeboat', 0, 0.5, 0.1, Math.PI] } : {}) });
const NOBODY = { marrow: 'the marrow', marigold: 'Marigold', jonty: 'Jonty' };

// ---------- the judging ----------
const goes = (x) => ({ walk: 'tweddle', by: [[x, -1.6]], pace: 1.5 }), ASKS = 'tweddle: Is there anything that you would like to know?';
const FIRST = (s) => (s.calm ? ['jonty: No, thank you. It is all so nice.', 'He says it just as she says it. Marigold turns her head.', 'tweddle: Twenty.'] : ['jonty: Yes. Where did our mother go?', 'The card says one, and he has asked it. He is marked down very kindly.', 'tweddle: Eleven.']);
const JUDGING = (s) => [
    s.blue ? null : 'Mr Tweddle puts his callipers in his top pocket, and washes his hands. The band stops in the middle of something.', { see: [43, -4], far: 19, up: 0.4, back: 0.91 }, goes(PENS[0]), ASKS,
    'marigold: No, thank you. It is all so nice.', { act: 'Gather', by: 'tweddle', for: 1.2 }, s.calm ? 'tweddle: Nineteen and a half. She asked for the salt, in March.' : 'tweddle: Nineteen. She asked for the salt, in March.', goes(PENS[1]), ASKS, FIRST(s), goes(PENS[2]), ASKS, 'The old man in number three is asleep.', 'tweddle: Fifteen. He dreams.',
    goes(PENS[3]), ...(ready(s) ? ['He stops.', 'He looks for a long time. He presses with his thumb. He puts his ear against it, and listens.', ASKS, { wait: 1.6 }, 'Nobody says anything. A wasp goes by.', 'tweddle: Take your time.', { wait: 2.4 }, 'He waits for a whole minute. Then he takes off his hat.', 'tweddle: Thirty years I have done this.', 'tweddle: Twenty. Out of twenty. Never a word.'] : ['The fourth chair is empty. He lifts his hat to it, and marks it down as withdrawn.']),
    { blue: favourite(s) }, '!puzzle_done', `pym: First: ${{ marrow: 'number four. Geraldine', marigold: 'number one. Marigold', jonty: 'number two. Jonty' }[favourite(s)]}!`, 'Everybody claps. They clap very well. They stop all at once.', { see: null },
    ...PRIZE(favourite(s)),
];
const PRIZE = (who) => [
    { carry: [6.4, -46.4], to: 'quay' }, { eve: true, _boat: 'wait' }, { see: [0, -57], far: 24, up: 0.3, back: 0.95 }, { wait: 1.6 }, 'It is evening. The band has come down to the water, and plays something slow.',
    ...(who === 'marrow' ? ['Four people in white have carried her aboard, chair and all. One of them asks whether she is comfortable. She does not complain.', 'barnaby: Wave, Geraldine!', 'He waves for both of them.'] : who === 'marigold' ? ['She goes aboard as one goes up to a stage. She sits down, and puts her hands on her knees.', 'marigold: Goodbye! It is all so nice!'] : ['He goes aboard without looking round. He sits down, and puts his hands on his knees.', 'marigold: That is my brother! That is my brother there!', 'He does not turn his head. It would have cost him half a mark.']),
    { _boat: 'out' }, '!boat_row', { wait: 4 }, 'Nobody rows.', { see: [-20, -86], y: 5, far: 52, up: 0.12, back: 0.99 }, { wait: 7 }, 'One can see the lamp for a long time. Then one can see a lamp that one has only been looking at.', { _boat: null, gone: true }, { see: null },
    who === 'marrow' ? 'Mr Tweddle has something in his eye.' : 'They are folding up the chairs already.',
];

const HINTS = [
    [(s) => !s.gone && !s.plea, 'They are all so happy. I would talk to somebody who is not. There is one in pen number two.'],
    [(s) => !s.gone && !s.met, 'There is a fourth pen, and nobody in it. I would ask Miss Pym, at the desk, what one needs to be entered.'],
    [(s) => !s.gone && !s.card, 'I would ask the judge what he looks for. And then I would ask myself who has all that.'],
    [(s) => !s.gone && !s.willing, 'Somebody large, and quiet, and settled, who has nothing to ask. I have seen one like that in the marquee. Her name is on the table.'],
    [(s) => !s.gone && !s.signed, 'Barnaby has said yes. Now it wants his name on the form.'],
    [(s) => !s.gone && !s.entered, 'It is signed. It goes back to Miss Pym.'],
    [(s) => !s.gone && !s.greased && !s.honest, 'She weighs forty-one kilos. There is a cart behind the pens, but it screams. One would want butter. Mrs Treacle has butter, and she likes to be told how her scones are. She is always told the same.'],
    [(s) => !s.gone && !s.greased, 'You have butter, and there is a wheel that screams.'],
    [(s) => !s.gone && !s.moved, 'The cart is quiet. I would go and fetch her. Barnaby will want to come along.'],
    [(s) => !s.gone && !s.dressed && !s.has.includes('bonnet'), 'The residents wear something on their heads, on a day like this. One can win a bonnet at the tombola. One can win anything there, but it is always a bonnet. And the man there is thirsty.'],
    [(s) => !s.gone && !s.dressed, 'You have a bonnet. It is not for you.'],
    [(s) => !s.gone, 'She is ready. I would tell Mr Tweddle so.'],
    [() => true, 'I would go and see who is still sitting there.'],
];
const MARROW = { name: 'the marrow', look: (s) => (s.dressed ? 'She has something about her, in that bonnet. She looks as if she were about to agree with one.' : 'Forty-one kilos, and not a mark on her. She lies there as if she had never wanted to be anywhere else.'), no: { Use: 'She does not need to be of use. That is what is so good about her.', Open: 'barnaby: One does not open her!', Take: 'I get my arms round her. That is as far as it goes.', 'Talk to': 'Is there anything that you would like to know? She lets the question go by. She does it beautifully.' } };
const DRESS = [{ act: 'Give', for: 1.2 }, { lose: 'bonnet', dressed: true }, '!puzzle_step', 'I tie it under what I decide is her chin.', (s) => (s.moved ? 'She looks like somebody’s aunt. She looks like everybody’s aunt.' : 'barnaby: Oh. Oh, now she looks like Mother.')];
const FETCH = (s) => (s.moved ? 'She is where she ought to be.' : !s.willing ? 'barnaby: Leave her be! She has had a long summer.' : !s.greased ? 'She weighs forty-one kilos. She wants something with wheels, and something with wheels that does not scream.' : !s.entered ? 'barnaby: Is it all in order with the lady at the desk? I should not like her to be sent back in front of everybody.'
    : ['barnaby: Mind her end! Mind her other end!', { act: 'Gather', for: 1.4 }, { carry: [49.4, 0.6], to: 'pens' }, { moved: true }, '!puzzle_step', 'We wheel her across. People take off their hats. One says that she is looking well.', 'We sit her up in the fourth chair. She stays exactly as we put her. It is more than I can say of the others.', s.dressed ? null : 'She looks a little bare, next to the rest.']);

export default {
    id: 'fair', name: 'The Fair', mark: 'story.fair', tune: 'fair', dark: true, north: true,
    says: 'THE FAIR. Flags, a band, and a prize for the best of everything. This is a darker island than the others. It does not look it.',
    wears: (s) => (s.hand ? WORK : null),
    hour: 13.6, moon: 0.4, weather: 'clear', sky: (s) => (s.eve ? 19.5 : null),
    gift: { coins: 120, things: { 'f.plant': 1 } }, from: { hand: 'story.intake', wg: 'intake.wilf.green', wb: 'intake.wilf.blue', wy: 'intake.wilf.grey', eg: 'intake.etta.green', eb: 'intake.etta.blue', ey: 'intake.etta.grey' },
    leaves: (s, has) => (Object.keys(NOBODY).some(q => has('fair.blue.' + q)) || !s.blue ? [] : [`fair.blue.${s.blue}`]),
    end: (s) => ({ marrow: 'Barnaby has sent a stamp along with her, in case she should want to write.', marigold: 'Next year it will be Jonty. Everybody says so. He has come on so well.', jonty: 'There is a new one in number two already. She likes the chair.' }[s.blue] ?? 'It was a lovely day.') + ' A house plant has come with the post, and 120 coins. It asks for very little.',
    // ---------- the land ----------
    at: [-640, -1700],
    land: {
        seed: 9127, high: 1.4, woods: 0.55, rough: 4,
        blobs: [[0, 2, 36, 29], [-46, 1, 29, 25], [45, 0, 33, 25], [2, -36, 29, 24], [-22, -20, 18, 16], [0, 39, 29, 20], [28, 24, 16, 12], [28, -19, 15, 13]],
        from: [1, 40], to: [1, 26],
        flats: [{ x0: -24, z0: -22, x1: 24, z1: 27, h: 2 }, { x0: -66, z0: -17, x1: -24, z1: 20, h: 2 }, { x0: 24, z0: -17, x1: 64, z1: 20, h: 2 }, { x0: -13, z0: 27, x1: 14, z1: 44, h: 1 }, { x0: -18, z0: -54, x1: 20, z1: -26, h: 1 }],
        bare: [[-24, -22, 24, 60], [-68, -20, -20, 24], [20, -20, 68, 24], [-30, -66, 32, -22]],
        ways: [[[1, 26], [1, 34]], [[-17, 10], [-26, 10], [-37, 7]], [[17, 10], [26, 9], [42, 5]], [[8, -14], [8, -22], [6, -34], [3, -46]]],
        paved: [[-11, -53.6, 12, -46]],
        floors: [[-57, -11, -33, 5], [29, -9, 60, 5], [-14, -60, 15, -46], [-16, -14, 18, 11]],
        quays: [{ x0: -14, z0: -60, x1: 15, z1: -47, h: 1 }],
        sands: [[2, 53, 22, 10]],
        groves: [[60, 16, 5, 4], [-62, 15, 6, 4], [-20, -36, 6, 6], [25, -34, 5, 6]],
    },
    scenery: [
        // the landing
        ['boatsign', 9.4, 41.4], ['banner', 1.2, 25.4, 0, { w: 10.4, text: 'EVERYBODY WINS, ONE AT A TIME', high: 4.4 }], ['bunting', -4, 25.4, 0, { to: [-19, 26.8] }], ['bunting', 6.4, 25.4, 0, { to: [21.4, 26.8] }], ['bunting', -9, 40, 0, { to: [-7.6, 28] }], ['bunting', 11.6, 40, 0, { to: [10, 28] }], ['lamp', -7.6, 31], ['lamp', 10.6, 31], ['flowers', -4.6, 26.8], ['flowers', 7, 26.8], ['bench', -8.6, 36, 0.6],
        // the show ground
        ['bandstand', 0, -8], ['judgetable', -9.4, 4], ['rosettes', -13.4, 0.4, 0.3], ['tombola', 11.4, 3.4, -0.15], ['oldhat', 12.7, 3.2, 0.4, { y: 0.8, if: (s) => !!(s.wb || s.wy) && !s.wg }], ['shutumbrella', 11.9, 3.55, -0.1, { y: 0.8, if: (s) => !!(s.eb || s.ey) && !s.eg }],
        ['bunting', -19, -11, 0, { to: [-6, -12], high: 4 }], ['bunting', 6, -12, 0, { to: [19, -11], high: 4 }], ['bunting', -20, -6, 0, { to: [-20, 10] }], ['bunting', 20.4, -6, 0, { to: [20.4, 8] }], ['chairs', -3.6, 5.4, 0, { n: 4, rows: 2 }], ['flowers', -5.4, -3.4], ['flowers', 5.4, -3.4], ['bench', -16.6, 14, 0.5], ['bench', 15.8, 13.4, -0.5], ['umbrella', 15.2, 13, 0, { if: (s) => !!(s.wg && s.eg) }], ['lamp', -18, 9], ['lamp', 18.4, 7.6], ['campsign', 5.8, 15, -0.2, { w: 2.9, says: () => ['PLEASE DO NOT PUT', 'IDEAS INTO', 'THE EXHIBITS.'] }], ['table', 14.8, -3.4], ['barrels', -17.4, -8],
        // the marquee
        ['marquee', -45, -3.4, 0, { w: 20, d: 12, color: 0xd98a6a }], ['marrow', -45, -5.6, 0, { if: (s) => !s.moved }], ['counter', -51.4, -5, 0, { w: 4.4 }], ['scones', -51.9, -4.85, 0, { y: 1.02 }], ['urn', -50.6, -4.95, 0, { y: 1.02 }], ['cakestand', -53, -4.95, 0, { y: 1.02 }], ['teatable', -38.6, -5.2], ['cakestand', -38.2, -5.3, 0, { y: 0.78 }], ['crates', -37.4, -8, 0.3, { seed: 12 }], ['campsign', -47.8, 0.9, 0.15, { w: 2.5, says: () => ['PRODUCE', 'JUDGED: COLOUR,', 'FIRMNESS, TEMPER.'] }], ['bunting', -55, -9, 0, { to: [-35, -9], high: 4.3 }], ['lamp', -33.4, 8],
        // the pens
        ['pen', PENS[0], PZ, 0, { n: 1, door: 0xc9574a, won: wins('marigold') }], ['pen', PENS[1], PZ, 0, { n: 2, door: 0x4f86b4, won: wins('jonty') }], ['pen', PENS[2], PZ, 0, { n: 3, door: 0x4a6d5c, won: () => null }], ['pen', PENS[3], PZ, 0, { n: 4, door: 0x8a6aa8, won: (s) => (s.moved || s.eve ? wins('marrow')(s) : 'grey') }], ['marrow', PENS[3], SEAT, 0, { up: true, if: (s) => !!s.moved && !s.eve }],
        ['campsign', 30.2, -1.2, 0.35, { w: 3.1, says: () => ['BEST SETTLED', 'RESIDENT', 'FIRST PRIZE:', 'A BOAT TRIP'] }], ['handcart', 57.2, 0.2, 0.5], ['bunting', 31, -8.2, 0, { to: [56, -8.2], high: 4 }], ['bench', 38.4, 6.4, Math.PI], ['lamp', 28.6, 12],
        // the water behind
        ['quay', 0.5, -57.4, Math.PI, { w: 29, d: 5 }], ['prizeboat', 0, -63], ['farstack', 58, -300], ['bollard', -5, -58.4], ['bollard', 5, -58.4], ['lantern', 8.6, -55], ['bunting', 6, -59, 0, { to: [14, -53] }], ['banner', 12, -48.6, Math.PI + 0.5, { w: 5, text: 'WELL DONE', high: 3.4 }], ['flowers', -4.6, -55.4], ['flowers', 4.6, -55.4], ['bench', -11.4, -51.6, 0.6],
    ],
    extras: [
        ...[0, 1, 2, 3, 4].map(i => ({ seed: 210 + i * 17, at: (s) => (s.eve && !s._boat ? null : s.eve ? { at: [-11 + i * 1.3, -53.4 - (i % 2) * 0.9], yaw: Math.PI - 0.7 } : { at: [Math.cos(3.5 + i * 0.6) * 2.6, -8 + Math.sin(3.5 + i * 0.6) * 2.6], yaw: Math.PI / 2 - (3.5 + i * 0.6) + Math.PI, high: 0.5 }) })),
        ...[[-5.1, 5.2], [-3.2, 5.2], [-4.2, 6.6]].map((p, i) => ({ seed: 320 + i * 11, at: (s) => (s.eve ? null : { at: p, yaw: Math.PI, sits: true }) })),
        ...[[-42.4, 0.4, 2.6], [35.4, 0.6, Math.PI], [47, 0.8, 2.9], [4.4, 8.4, 0.8], [13.4, -2.4, 0.6]].map(([x, z, yaw], i) => ({ seed: 400 + i * 19, at: (s) => (s.eve ? (s._boat ? { at: [4.6 + i * 1.5, -53.2 - (i % 2) * 1.1], yaw: Math.PI + 0.2 } : null) : { at: [x, z], yaw }) })),
        ...[[-2.4, -57.6], [2.4, -57.6], [-1.5, -56.4], [1.5, -56.4]].map(([x, z], i) => ({ seed: 460 + i * 7, look: { hair: 1, top: 4, topColor: WHITE, bottom: 0, bottomColor: WHITE }, at: (s) => (s.eve && s._boat ? { at: [x, z], yaw: x < 0 ? 2.2 : -2.2 } : null) })),
        { seed: 511, at: () => ({ at: [PENS[2], SEAT], yaw: 0, sits: true }) },
        ...[0, 1].map(i => ({ seed: 531 + i * 8, at: (s) => (s.wg && s.eg ? { at: [15.4 + i * 0.85, 13.3 - i * 0.42], yaw: -0.5, sits: true } : null) })),
    ],
    doors: [[1.2, 26.6], [1.2, 24], [-17.4, 10], [17.4, 10], [8, -15], [-25, 10], [25, 9.4], [9, -32]],
    // ---------- the places ----------
    places: {
        pier: {
            name: 'the landing', area: [-26, 26.1, 40, 66], view: { at: [2.4, 38], far: 27, up: 0.5, back: 0.87 },
            enter: (s) => !s.came && [{ came: true }, 'Music! Somebody is playing the tuba as if nothing had ever happened.'],
            spots: {
                welcome: { name: 'the banner', at: [1.2, 26.4, 3.2], r: 3, h: 1.2, stand: [1.2, 29.4], look: '“EVERYBODY WINS, ONE AT A TIME.” The flags on it are new. The poles have been used before.' },
                rowboat: { name: 'your rowing boat', at: [9.4, 41.4], r: 0.9, h: 1.4, stand: null, verb: 'Walk to', boat: true, look: 'My boat. Somebody has tied a flag to it.' },
            },
            exits: [{ to: 'ground', at: [1.2, 27.2], goal: [3.4, 20.4] }],
        },
        ground: {
            name: 'the show ground', area: [-22, -20, 22, 25.9], view: { at: [0, 2.6], far: 27, up: 0.52, back: 0.85 },
            enter: (s) => !s.sawGround && [{ sawGround: true }, 'It is a lovely day, and everybody is having it.'],
            spots: {
                stand: { name: 'the bandstand', at: [0, -8, 0.5], r: 3, h: 3, stand: [0, -2.6], look: 'Five of them, and one tune. When they get to the end of it they look at each other, and begin again.', no: { 'Talk to': 'They nod at me, in time.', Use: 'I conduct for a little. It makes no difference to them.' } },
                board: { name: 'the rosettes', at: [-13.4, 0.4, 0.9], r: 1.5, h: 1.5, stand: [-12.6, 2.6], look: '“FIRST. SECOND. OTHERS.” Blue, green and grey. I have tied those colours before.', no: { Take: 'They are for tomorrow. There is always one for tomorrow.' } },
                ideas: { name: 'the notice', at: [5.8, 15, 1], r: 1.3, h: 1.3, stand: [4.8, 17.2], look: '“PLEASE DO NOT PUT IDEAS INTO THE EXHIBITS.” There is a picture of a hand, with a line through it.' },
                drum: { name: 'the drum', at: [10.6, 3.4, 0.9], r: 0.6, h: 0.9, stand: [10.6, 5.4], verb: 'Use', look: 'It goes round, and it is full of tickets. They are all the same colour.', no: { Open: 'cuthbert: One turns it. One does not look into it.', Take: 'cuthbert: It is screwed down. We had a winner, once, who wanted to choose.' } },
                prizes: { name: 'the prizes', at: [12.6, 3.4, 0.8], r: 0.6, h: 0.6, stand: [12.8, 5.4], look: 'Jars, a bear with one eye, a jar with an eye in it. No: that is a marble.', no: { Take: 'cuthbert: One wins them. It is not the same.' } },
                hat: { name: 'a hat', at: [12.7, 3.2, 0.9], r: 0.28, h: 0.4, stand: [12.8, 5.4], if: (s) => !!(s.wb || s.wy) && !s.wg, look: (s) => (s.wb ? 'A good hat. I know that hat. He is not going to need it, says the label. He is so well.' : 'A good hat. I know that hat. There is a grey thread on it.'), no: { Take: 'I leave it. She has to be able to find it.' } },
                brolly: { name: 'a yellow umbrella', at: [11.9, 3.6, 0.85], r: 0.4, h: 0.3, stand: [12, 5.4], if: (s) => !!(s.eb || s.ey) && !s.eg, look: 'A yellow umbrella, shut. There is writing along the edge, on the inside. Somebody has tried to wash it out.', no: { Take: 'cuthbert: That is third prize. It has been third prize for a week.' } },
                pair: { name: 'two on one bench', at: [15.8, 13.2, 0.4], r: 1, h: 1.3, stand: [14, 15], if: (s) => !!(s.wg && s.eg), look: 'An old man with a hat, and an old woman with a yellow umbrella. A green ribbon each. The card says: “PAIRS. NOT YET.” They look very well.', no: { 'Talk to': '“What is for dinner?” says he, quite loudly. She squeezes his hand twice. Neither of them looks at me. They could not have thanked me better.', Take: 'They are where they want to be. I have not seen that here before.' } },
            },
            exits: [{ to: 'pier', at: [5.4, 24], goal: [2.4, 32] }, { to: 'tent', at: [-17.6, 10.6], goal: [-38, 5] }, { to: 'pens', at: [17.6, 10.6], goal: [36, 3.4] }, { to: 'quay', at: [8.4, -13.6], goal: [6, -45] }],
        },
        tent: {
            name: 'the marquee', area: [-70, -22, -22.1, 25], view: { at: [-45, -1.6], far: 22, up: 0.52, back: 0.85 },
            spots: {
                marrow: { ...MARROW, at: [-45, -5.6, 0.8], r: 0.95, h: 0.9, stand: [-44.4, -3.4], if: (s) => !s.moved },
                scone: { name: 'the scones', at: [-51.9, -4.8, 1], r: 0.4, h: 0.4, stand: [-51.6, -3], verb: 'Take', look: 'Seven scones. There were eight this morning. Somebody has put the eighth into a flowerpot.' },
                urn: { name: 'the tea urn', at: [-50.6, -4.9, 1], r: 0.4, h: 0.7, stand: [-50.4, -3], look: 'It holds sixty cups. It ticks.', no: { Use: 'treacle: Ask, dear, and I pour. It bites.', Take: 'It is hot, and it holds sixty cups.' } },
                cakes: { name: 'the other cakes', at: [-38.6, -5.2, 0.7], r: 0.7, h: 0.8, stand: [-38.6, -3], look: 'Each has a card. “COLOUR 8. FIRMNESS 9. TEMPER 10. ASKS FOR NOTHING.”', no: { Take: 'They have been judged. One does not eat what has been judged.' } },
                classes: { name: 'the notice', at: [-47.8, 0.9, 1], r: 1.1, h: 1.2, stand: [-46.6, 2.8], look: '“PRODUCE. JUDGED: COLOUR, FIRMNESS, TEMPER.” I did not know that a pie had a temper. I look at the pies. They do not seem to mind.' },
            },
            exits: [{ to: 'ground', at: [-24.4, 10.6], goal: [-13, 10.6] }],
        },
        pens: {
            name: 'the residents', area: [22.1, -20, 70, 25], view: { at: [44, -2.4], far: 23, up: 0.48, back: 0.87 },
            enter: (s) => (!s.sawPens ? [{ sawPens: true }, 'Four small front gardens, with a front door each, and nothing behind it.', 'There is a chair in every one, and somebody sitting in it. They smile when one looks at them. It goes on for exactly as long as one looks.'] : null),
            spots: {
                fourth: { name: 'pen number four', at: [PENS[3], PZ, 0.3], r: 1.5, h: 1.6, stand: [PENS[3], -1.8], look: (s) => (s.gone ? 'It has been swept.' : s.moved ? 'She fills it. It might have been made for her.' : 'An empty chair, and a grey rosette on the fence. The seat is still a little pressed in.'), no: { Use: 'I do not sit down in it. I had been going to. I do not know why.', Open: 'There is no gate. One goes in, and that is all.' } },
                marrowup: { ...MARROW, at: [PENS[3], SEAT, 0.4], r: 0.5, h: 1.6, stand: [PENS[3], -2.6], if: (s) => !!s.moved && !s.eve },
                third: { name: 'the old man in number three', at: [PENS[2], SEAT, 0.4], r: 0.55, h: 1.3, stand: [PENS[2], -2.4], look: 'He is asleep. His lips are moving. I bend down to hear. He is counting houses.', no: { 'Talk to': '“Eleven,” he says, without waking. “There were eleven.”', Take: 'He is where he sits.', Use: 'I put his blanket straight. He says thank you to somebody else.' } },
                cart: { name: 'the cart', at: [57.2, 0.2, 0.4], r: 1.1, h: 0.9, stand: [55.4, 1.4], verb: 'Use', look: (s) => (s.greased ? 'It goes without a sound now. It smells of toast.' : 'A flat cart, for the heavy classes. One wheel is quite dry.'), no: { Open: 'It is a cart. It is all open.', Take: (s) => (s.greased ? 'I shall take it along when I know what for.' : 'I give it a push. It screams. All of them look round, and smile.') } },
                prize: { name: 'the board', at: [30.2, -1.2, 1], r: 1.4, h: 1.5, stand: [31.4, 1], look: '“BEST SETTLED RESIDENT. FIRST PRIZE: A BOAT TRIP.” It does not say where to. Somebody has asked that, underneath, in pencil. It has been rubbed out, but one can still feel it.' },
                front: { name: 'the front doors', at: [37.1, -7.4, 1], r: 0.7, h: 1.6, stand: [37.2, -1.8], look: 'Painted, with a real knob. I look behind. There is a plank holding it up.', no: { Open: 'It is nailed to the wall. The wall is nailed to a plank.', 'Talk to': 'I knock. “Come in!” calls everybody, all along the row.' } },
            },
            exits: [{ to: 'ground', at: [24.6, 10.6], goal: [13, 10.6] }],
        },
        quay: {
            name: 'the water behind', area: [-36, -78, 36, -20.1], view: { at: [3, -57], y: 2.6, far: 25, up: 0.27, back: 0.96 },
            enter: (s) => !s.sawQuay && !s.eve && [{ sawQuay: true }, 'A white boat, with flowers on it. It is moored with a ribbon.'],
            spots: {
                boat: { name: 'the prize', at: [0, -61.6, 0.4], r: 2, h: 2.2, stand: [0, -57.6], if: (s) => !s.eve, look: ['A white boat, with an arch of flowers over one chair. The flowers are paper. They will do for next year, too.', 'There are no oars. I look for them for some time.'], no: { Use: 'I am a hand. It is for the winner.', Take: 'It is moored with a ribbon, and I still do not take it. I notice that.', Open: 'There is a locker. In it are a great many folded blankets, all alike.' } },
                well: { name: 'the banner', at: [12, -48.6, 2.4], r: 2, h: 1, stand: [9.6, -49.4], look: '“WELL DONE.” One reads it from the boat. From here one only sees the back of it.' },
                far: { name: 'the horizon', at: [12, -76, 5], r: 4, h: 5, stand: [6, -55.4], look: (s) => (s.eve ? 'It is getting dark. I cannot see a lamp.' : 'Sea. And a long way off to the right a little smoke, very thin, as if somebody were being careful with it.'), no: { Use: 'It is too far away.', Take: 'It is too far away.', Open: 'It is too far away.', 'Talk to': 'It is too far away.' } },
            },
            exits: [{ to: 'ground', at: [10.6, -46.6], goal: [8, -11.4] }],
        },
    },
    // ---------- the people ----------
    people: {
        double: understudy({ at: [17, 18.4], yaw: 2.4, hints: HINTS, parts: ['Everybody wins.', 'It is a lovely day.', 'No, thank you. It is all so nice.'] }),
        pym: {
            name: 'Miss Pym', at: (s) => (s.eve && s._boat ? [-6.4, -54.4] : [-9.4, 2.6]), yaw: (s) => (s.eve && s._boat ? 2.6 : 0.2), voice: { hz: 226, rate: 34 }, color: '#c9dcf4',
            look: { hair: 6, hairColor: 1, top: 3, topColor: 5, bottom: 1, bottomColor: 4, shoes: 0, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 1, lashes: 1 },
            seen: 'A thin young woman with four pencils in her hair. She writes everything down, and then she writes down that she has.', declines: 'Is it an entry? Then it wants a form. If it is not an entry, I have not seen it.',
            talk: {
                hello: (s) => (s.gone ? 'pym: All done! The class is closed. I have written it down.' : !s.met ? [{ met: true }, 'pym: You are the hand from Intake. Good. We are one short.', 'pym: There are four pens for the residents, and there are only three in them. Number four has been withdrawn. It looks so bad in the photograph.', { act: 'Give', by: 'pym', for: 1.2 }, { get: 'form' }, '!ui_find', 'pym: Here is a form. Find me a fourth.'] : s.entered ? 'pym: Number four is on the list. She has only to be in her chair, and to look decent.' : s.signed ? 'pym: Have you got it filled in?' : 'pym: Have you found one? Anybody who is settled.'),
                lines: [
                    ['what', 'What does one have to be?', ['pym: Settled! It says so on the form. “The entry shall be settled. The entry shall be quiet, and of good weight. The entry shall have nothing to ask.”', 'Does it say that it has to be a person?', 'She reads it from the beginning, with one finger.', 'pym: No. Do you know, nobody has ever asked.', { rules: true }], (o) => !o.gone],
                    ['fourth', 'What happened to number four?', ['pym: Withdrawn.', 'By whom?', 'She takes a pencil out of her hair, and looks at the point. She puts it back.', 'pym: He asked to see the form.'], (o) => !o.gone],
                    ['year', 'How long have you done this?', 'pym: It is my first year! It says here that it is my ninth, but I should have remembered that.'],
                ],
                leave: 'I will look for one.', bye: 'pym: Before the tea is cold!',
            },
        },
        tweddle: {
            name: 'Mr Tweddle', at: (s) => (s.eve ? (s._boat ? [6, -55.6] : [40.6, 0.4]) : [40.6, 0.4]), yaw: (s) => (s.eve && s._boat ? Math.PI + 0.4 : 0.3), voice: { hz: 112, rate: 24 }, color: '#e8d6a8',
            look: { hair: 1, hairColor: 4, top: 4, topColor: WHITE, bottom: 0, bottomColor: 8, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 8, skin: 0, lashes: 0 },
            seen: 'The judge. A white coat, a soft hat, and a pair of callipers, which he keeps warm in his hand. He looks at people as one looks at bread.', declines: 'I am not allowed to accept anything. I have been offered jam. I was very firm.',
            talk: {
                hello: (s) => (s.gone ? (s.blue === 'marrow' ? 'tweddle: I shall retire. One does not see that twice.' : 'tweddle: A good year. A clean, quiet year.') : ready(s) ? ['tweddle: Is that number four?', 'He has seen her from here. He speaks quite low.', 'tweddle: Who is that?'] : 'tweddle: I am told that there will be four. I can wait. I have only the pies behind me.'),
                lines: [
                    ['how', 'What do you look for?', [{ card: true }, 'He shows me his card. It is the same card for everything.', 'tweddle: Colour. Firmness. Temper. And then I ask them if there is anything that they would like to know. That one is worth the most.', 'And the pies?', 'tweddle: The pies do very well there.'], (o) => !o.gone],
                    ['prize', 'Where does the boat go?', ['tweddle: On.', 'He is not hiding anything. He looks as if he had opened a drawer, and there had been nothing in it.'], (o) => !o.gone],
                    ['last', 'Who won last year?', ['tweddle: A Mrs Hale. A beautiful entry. Two fine children, and she did not ask after them once.', 'From here one can see pen number one, and pen number two.'], (o) => !!o.plea && !o.gone],
                    ['begin', (o) => ({ marrow: 'All four are ready, Mr Tweddle.', jonty: 'You can begin. (Jonty is going to win.)', marigold: 'You can begin with three. (Marigold is going to win.)' }[favourite(o)]), JUDGING, (o) => !o.gone && !o.eve && !!o.plea && !!o.card, true],
                ],
                leave: 'I will let you look.', bye: 'tweddle: I never do anything else.',
            },
        },
        barnaby: {
            name: 'Barnaby', at: (s) => (s.eve && s._boat ? [-3.4, -55.6] : s.moved ? [54.2, -1.4] : [-42.2, -5.4]), yaw: (s) => (s.eve && s._boat ? 2.8 : s.moved ? -0.5 : -0.2), voice: { hz: 134, rate: 27 }, color: '#cfe6a4',
            look: { hair: 2, hairColor: 2, top: 4, topColor: 6, bottom: 0, bottomColor: 3, shoes: 1, shoeColor: 2, sole: 1, acc: 1, accColor: 3, skin: 2, lashes: 0 },
            seen: 'A round man with earth under his nails. He has one hand on her all the time, as one has on a horse.', declines: 'Is it for her? She has everything. That is what she is like.',
            talk: {
                hello: (s) => (s.gone ? (s.blue === 'marrow' ? 'barnaby: She did not look back once. That is the way to do it. …She has got her cushion, has she?' : 'barnaby: Third. Behind a pie. She has taken it better than I have.') : s.moved ? 'barnaby: Look at her! In a garden of her own!' : 'barnaby: Forty-one kilos! Do not say it so loud. She knows.'),
                lines: [
                    ['her', 'Tell me about her.', ['barnaby: Geraldine. From a seed as big as my nail. I sing to her in the mornings, and at night I tell her what there was.', 'And what does she say?', 'barnaby: That is what is so good about her.'], (o) => !o.gone],
                    ['win', 'Will she win?', ['barnaby: Never. It always goes to the pies. She has the colour, she has the firmness, and you will not find a better temper. And they give it to a pie.'], (o) => !o.gone && !o.moved],
                    ['enter', 'There is another class. She has nothing to ask, has she?', ['barnaby: Her? No! Never has.', 'barnaby: What, with the people?', 'It does not say that one may not.', 'He looks at her. He wipes a bit of dust off her with his sleeve.', 'barnaby: She has always been wasted on produce.', { willing: true }], (o) => !!o.met && !!o.plea && !o.willing && !o.gone],
                    ['trip', 'The first prize is a boat trip.', ['barnaby: She has never been anywhere!', 'He thinks about it.', 'barnaby: They will bring her back, will they?', 'I look at the marrow. The marrow does not say anything. It is very good at it.'], (o) => !!o.willing && !o.gone],
                    ['card', 'Do you think that she will write?', ['barnaby: She is not much of a one for writing.', 'He keeps looking at the water, though.'], (o) => !!o.gone && o.blue === 'marrow'],
                ],
                leave: 'She is a fine marrow.', bye: 'barnaby: Marrow, he says. Did you hear that, Geraldine?',
            },
        },
        treacle: {
            name: 'Mrs Treacle', at: [-52.4, -6.2], yaw: 0.1, voice: { hz: 248, rate: 31 }, color: '#f6c8b0',
            look: { hair: 6, hairColor: 4, top: 1, topColor: 2, bottom: 1, bottomColor: 1, shoes: 0, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 1, lashes: 1 },
            seen: 'A large, floury woman. She watches people chew.', declines: 'No, no. I give, dear. That is my side of the table.',
            talk: {
                hello: (s) => (s.honest ? 'treacle: Dry! I have been saying it to myself all day. Dry! It is like a window.' : s.ate ? 'treacle: Well? How was it?' : 'treacle: Take one, dear! Take a scone. Everybody says that they are lovely.'),
                lines: [
                    ['tea', 'May I have a cup of tea?', [{ act: 'Give', by: 'treacle', for: 1.2 }, { get: 'tea' }, '!ui_find', 'treacle: Mind, it is hot. It was hot yesterday, too.'], (o) => !o.has.includes('tea') && !o.has.includes('ticket') && !o.has.includes('bonnet') && !o.dressed && !o.gone],
                    ['lovely', 'It was lovely.', ['treacle: Lovely.', 'She smiles, and something in her sits down again.', 'treacle: Yes. That is what they say.'], (o) => !!o.ate && !o.honest],
                    ['dry', 'It was dry.', ['It gets very quiet. Somebody puts down a cup.', 'treacle: Dry.', 'treacle: Thirty-one years. Thirty-one years, and nobody—', 'She takes hold of my face with both her hands. They smell of flour.', 'treacle: They ARE dry! I thought that it was me!', { act: 'Give', by: 'treacle', for: 1.2 }, { honest: true, get: 'butter' }, '!ui_find', 'treacle: Butter. That is what they want. Take some along. Tell people things!'], (o) => !!o.ate && !o.honest],
                    ['row', 'Do you know those who sit over there?', ['treacle: The Hale children! I say children. They used to run in and out here, and ask what was in everything.', 'treacle: She does not ask any more. She says that it is lovely.']],
                ],
                leave: 'I will leave you to it.', bye: 'treacle: Come back hungry!',
            },
        },
        cuthbert: {
            name: 'the tombola man', at: [10.2, 1.9], yaw: 0, voice: { hz: 168, rate: 36 }, color: '#f8b8b0',
            look: { hair: 0, hairColor: 3, top: 2, topColor: 1, bottom: 0, bottomColor: 4, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 1, skin: 3, lashes: 0 },
            seen: 'A small man with a very large voice. When nobody is looking at him he puts it down, and rubs his throat.', declines: 'Is it a prize? Put it on the pile! Everything is a prize!',
            talk: {
                hello: (s) => (s.tea ? 'cuthbert: EVERY TICKET WINS! …That is better. That is much better.' : 'cuthbert: Every ticket wins. I used to be able to shout it.'),
                lines: [
                    ['ticket', 'May I have a ticket?', ['cuthbert: Every ticket w— no. It has gone. I have been shouting since the spring.', 'cuthbert: If I had a cup of something hot, I would give you one for nothing.'], (o) => !o.tea],
                    ['what', 'What does one win?', ['cuthbert: Something!', 'Yes, but what?', [ 'cuthbert: Something GOOD!'], 'There is a pause. He looks left, and right.', 'cuthbert: It is bonnets. It is nearly always bonnets.']],
                    ['you', 'What did you win?', ['cuthbert: Me? This! I came for the day, and I had a ticket, and I won the tombola.', 'When was that?', 'cuthbert: That was the day.']],
                ],
                leave: 'Good luck.', bye: 'cuthbert: It does not need it! Every ticket wins!',
            },
        },
        // ---------- they who are in it ----------
        marigold: {
            name: 'Marigold', ...sitsIn('marigold', PENS[0]), voice: { hz: 276, rate: 29 }, color: '#ffe08a',
            look: { hair: 5, hairColor: 3, top: 3, topColor: 2, bottom: 1, bottomColor: 2, shoes: 0, shoeColor: 2, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 1 },
            seen: (s) => (s.gone ? 'There is a green rosette on her fence. She keeps looking at it, and then at her hands.' : 'She sits as one sits for a photograph. There is not a crease in her. She has been here since the morning, and there is not a crease in the chair, either.'), declines: 'How kind! Would you put it where it does not show?',
            talk: {
                hello: (s) => (s.gone ? (s.blue === 'jonty' ? 'marigold: My brother won! He has never won anything!' : ['marigold: Green.', 'She says it as if it were a word in another language.']) : 'marigold: Good afternoon! Is it not lovely?'),
                lines: [
                    ['ask', 'Is there anything that you would like to know?', ['marigold: No, thank you. It is all so nice.', 'She says it before I have got to the end.'], (o) => !o.gone],
                    ['trip', 'Do you know where the boat goes?', ['marigold: On!', 'And what is there?', 'marigold: I am sure that it has all been thought of.', 'For a moment she looks at pen number two. Then she looks as if she had not.'], (o) => !o.gone],
                    ['mother', 'Your mother won last year.', ['marigold: She was so pleased.', 'Has she written?', 'marigold: She was so pleased.'], (o) => !!o.plea && !o.gone],
                    ['after', 'It is a nice green.', ['marigold: What is wrong with me?', 'In the next garden Jonty holds on to his chair with both hands.', 'jonty: Nothing. Nothing is. Ask another one.', 'She thinks. One can see it. It is like somebody feeling for a stair in the dark.', { wait: 1.5 }, 'marigold: …Where did Mother go?', 'Nobody knows what to say to that. It is the best thing that I have heard all day.', { end: true }], (o) => !!o.gone && o.blue === 'marrow', true],
                    ['left', 'Do you miss him?', ['marigold: Who?', 'She looks at pen number two. There is a chair in it.', { wait: 1.5 }, 'marigold: Somebody ought to sit there. It is such a nice chair.', { end: true }], (o) => !!o.gone && o.blue === 'jonty', true],
                ],
                leave: 'Have a nice day.', bye: 'marigold: I always do!',
            },
        },
        jonty: {
            name: 'Jonty', ...sitsIn('jonty', PENS[1]), voice: { hz: 158, rate: 30 }, color: '#a8d0f0',
            look: { hair: 0, hairColor: 3, top: 3, topColor: 8, bottom: 0, bottomColor: 4, shoes: 1, shoeColor: 2, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 0 },
            seen: (s) => (s.calm && !s.gone ? 'His hands are on his knees. There is not a crease in him.' : 'Her brother. The same nose. He has picked all the paint off one arm of his chair.'), declines: 'Not to me. If they see that I have got something they will ask me what it is.',
            talk: {
                hello: (s) => (s.gone ? (s.blue === 'marrow' ? 'jonty: A marrow. A MARROW.' : 'jonty: She waved. Did you see? She waved at all of them.') : s.calm ? 'jonty: Good afternoon. Is it not lovely?' : !s.plea ? [{ plea: true }, 'jonty: Keep smiling, and do not look at me. Are you a hand?', 'jonty: That is my sister, in number one. She is going to win. Our mother won last year.', 'jonty: She went off in that boat, and she waved, and we have not had a card. Not one.', 'jonty: Do not let her win. Please.'] : 'jonty: Smile. He is looking.'),
                lines: [
                    ['how', 'How does one not win?', ['jonty: One asks something. I ask all the time. I have been second to last for three years.', 'And she?', 'jonty: I have tried. I say, “Ask me anything, Goldie.” She says that it is all so nice.', 'jonty: Somebody would have to be better at it than she is. There is nobody better.'], (o) => !o.gone && !o.calm],
                    ['number', 'Who was in number four?', ['jonty: A schoolteacher. He wanted to see what was written about him.', 'jonty: They took him round the back, in the middle of the pies. The band played a bit louder.'], (o) => !o.gone && !o.calm],
                    ['instead', 'Could you win it? Instead of her?', ['He stops picking at the paint.', 'jonty: I should have to have nothing to ask.', 'He looks at the water for some time.', 'jonty: Then I should see where Mother is, at least. …I can do it. I have watched her do it for years.', 'He puts his hands on his knees. He smiles. It goes on for exactly as long as I look.', { calm: true }], (o) => !o.gone && !o.calm && !!o.card],
                    ['stay', 'No. Go on asking. I will think of something else.', ['It takes him a moment to come back.', 'jonty: What? …Yes. Yes. What time is it? What is that on your shoe? Why is there a band?', { calm: false }], (o) => !o.gone && !!o.calm],
                    ['plan', 'What about a marrow?', ['jonty: What about a marrow?', { wait: 1.2 }, 'He looks at pen number four. He looks at the marquee. For the first time today it is a real smile, and he has to put his hand over it.'], (o) => !o.gone && !o.calm && !!o.willing],
                    ['yes', 'Forty-one kilos.', ['jonty: She beat my sister by one point!', 'He laughs until he has to hold on to the fence. Then he looks across, at number one, and stops.', 'jonty: Go and talk to her. She has never been second. I do not think that she knows what one does.'], (o) => !!o.gone && o.blue === 'marrow'],
                    ['after', 'I am sorry.', ['jonty: What for? She won.', 'He puts his hands on his knees.', 'Is there anything that you would like to know, Jonty?', { wait: 1.5 }, 'jonty: No, thank you. It is all so nice.', { end: true }], (o) => !!o.gone && o.blue === 'marigold', true],
                ],
                leave: 'I have to go on smiling.', bye: (s) => (s.calm ? 'jonty: Have a lovely day.' : 'jonty: So have I.'),
            },
        },
    },
    // ---------- what one can carry ----------
    things: {
        form: { name: 'the form', look: ['“The entry shall be settled. The entry shall be quiet, and of good weight. The entry shall have nothing to ask.”', 'And at the bottom: “Signed, by whoever will miss it.”'], icon: '<path d="M11 6h26v36H11z" fill="#f4eedc"/><path d="M16 13h16M16 19h16M16 25h10" stroke="#8a7a5c" stroke-width="2"/><path d="M16 35h16" stroke="#4f86b4" stroke-width="2"/>' },
        signed: { name: 'the form, signed', look: '“Name: Geraldine. Age: one summer. Occupation: none. Anything to ask: no.” And Barnaby’s name, with a smudge of earth.', icon: '<path d="M11 6h26v36H11z" fill="#f4eedc"/><path d="M16 13h16M16 19h16M16 25h10" stroke="#8a7a5c" stroke-width="2"/><path d="M16 35c3-6 5 3 8-2s4 3 8-1" stroke="#4d6a2c" stroke-width="2.4" fill="none"/>' },
        tea: { name: 'a cup of tea', look: 'It is brown, and it is very hot. Those are the two things that one can say about it.', icon: '<path d="M10 18h22v12a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8z" fill="#f2eee2"/><path d="M32 21h4a5 5 0 0 1 0 10h-4" stroke="#f2eee2" stroke-width="3" fill="none"/><path d="M12 20h18" stroke="#8a5a34" stroke-width="3"/><path d="M17 13c-2-3 2-4 0-7M25 13c-2-3 2-4 0-7" stroke="#c9ced6" stroke-width="1.8" fill="none"/>' },
        ticket: { name: 'a ticket', look: 'Number 212. On the back it says “WINNER”, in print.', icon: '<path d="M7 16h34v5a3 3 0 0 0 0 6v5H7v-5a3 3 0 0 0 0-6z" fill="#e98a7a"/><path d="M15 24h18" stroke="#fbf0d4" stroke-width="4"/>' },
        bonnet: { name: 'a straw bonnet', look: 'A straw bonnet, with a blue band and four cloth flowers. It is for somebody with a very large head, or with nothing but head.', icon: '<ellipse cx="24" cy="31" rx="19" ry="7" fill="#e3c06a"/><path d="M12 30c0-14 24-14 24 0z" fill="#edd088"/><path d="M12 29c6 4 18 4 24 0" stroke="#4f86b4" stroke-width="4" fill="none"/><circle cx="31" cy="27" r="3" fill="#d9574a"/>' },
        butter: { name: 'some butter', look: 'Half a pound, in paper. It is the first thing here that has gone soft in the sun.', icon: '<path d="M9 22l22-7 9 6v11l-22 7-9-6z" fill="#f4d978"/><path d="M9 22l9 6 22-7M18 28v11" stroke="#d9b64a" stroke-width="1.8" fill="none"/>' },
    },
    // ---------- what follows from what ----------
    does: {
        'Give form barnaby': (s) => (!s.willing ? 'barnaby: What is it for? She is entered. She is third table on the left.' : ['He reads it out to her, very slowly. Then he signs.', { act: 'Give', by: 'barnaby', for: 1.2 }, { lose: 'form', get: 'signed', signed: true }, '!ui_find', 'barnaby: “By whoever will miss it.” Well. That is me.']),
        'Give form marigold': 'marigold: I have had mine! I had nothing to put in it.', 'Give form jonty': 'jonty: It is no good filling in another one of us. It wants somebody better than her.', 'Give form pym': 'pym: It is empty. I can see that from here. I have a trained eye.', 'Give form tweddle': 'tweddle: To Miss Pym. I only do the outsides.', 'Give form treacle': 'treacle: Me? Settled? I have been on my feet since the spring!', 'Give form cuthbert': 'cuthbert: Quiet, it says. No.',
        'Use form marrow': 'I lay it on her. She does not sign. Barnaby would have to do it.', 'Use form fourth': 'A form does not fill a chair. It is only how one is allowed to.', 'Give form double': 'double: I am down already. Under your name.',
        'Give signed pym': ['She reads it with one finger.', 'pym: Settled… quiet… good weight… nothing to ask.', 'pym: She sounds lovely.', { lose: 'signed', entered: true }, '!hammer', 'She stamps it. The stamp says “PERSON”.', 'pym: Get her into her chair. And put something on her head, in this sun. They all have to look decent.'],
        'Give signed tweddle': 'tweddle: To Miss Pym! I must not know their names. It makes it harder to press them.', 'Give signed jonty': 'He reads it. He reads it again. He gives it back to me very fast, as if it were hot.', 'Give signed marigold': 'marigold: Geraldine. What a settled name.',
        'Take scone': (s) => (s.honest ? 'treacle: Not that one! Wait for the next lot!' : s.ate ? 'I have had one. I am still having it.' : [{ act: 'Gather', for: 1.4 }, { ate: true }, 'I eat a scone. It is like biting into a cushion from which somebody got up a long time ago.', 'treacle: How is it?', 'She wants to know. It is quite odd. I had nearly forgotten what that looks like.']),
        'Use scone': 'I knock on the table with it. It is a good strong scone.',
        'Give tea cuthbert': [{ act: 'Give', for: 1.2 }, { lose: 'tea', tea: true }, 'He drinks it all at once. It must hurt.', 'cuthbert: EVERY TICKET WINS!', 'Two people at the far end of the island look up.', { act: 'Give', by: 'cuthbert', for: 1.2 }, { get: 'ticket' }, '!ui_find', 'cuthbert: Here! Number 212! That is a lovely number!'],
        'Give tea jonty': 'jonty: What is in it?', 'Give tea marigold': 'marigold: How lovely. She holds it, and does not drink. She is waiting to be told.', 'Give tea barnaby': 'barnaby: She does not take it. She takes rain.', 'Give tea treacle': 'treacle: No, no, dear, that is yours.', 'Give tea tweddle': 'tweddle: I am not allowed to accept anything. …What kind is it? No. No.', 'Give tea pym': 'pym: Is it an entry?', 'Use tea': 'I drink a little. It is hot, and it is brown.', 'Use tea marrow': 'barnaby: Not on her roots! She has none, but it is the thought.',
        'Give ticket cuthbert': 'cuthbert: In the drum with it, and turn!', 'Use drum': (s) => (s.has.includes('ticket') ? 'It wants my ticket first.' : 'cuthbert: One wants a ticket. That is the only difficult part.'),
        'Use ticket drum': [{ act: 'Gather', for: 1.2 }, { _drum: true }, '!lever', 'cuthbert: Round she goes! Where will she stop! What will it be!', { wait: 1.6 }, { _drum: null, lose: 'ticket', get: 'bonnet' }, '!ui_find', 'cuthbert: A BONNET!', 'He is truly surprised. I do not know how he does it.'],
        'Use bonnet marrow': DRESS, 'Give bonnet marrow': DRESS, 'Use bonnet marrowup': DRESS, 'Give bonnet marrowup': DRESS, 'Use bonnet': 'I put it on. Somebody at the next table marks me down as “nearly”. I take it off again.',
        'Give bonnet barnaby': (s) => (s.willing ? 'barnaby: On her! Not on me!' : 'barnaby: It would suit Geraldine.'), 'Give bonnet marigold': 'marigold: I have one at home. I have everything at home.', 'Give bonnet jonty': 'jonty: Do I look settled in it?', 'Give bonnet cuthbert': 'cuthbert: Winners do not bring things back!', 'Use bonnet third': 'I lay it over his eyes. “Twelve,” he says. I take it off again.',
        'Use cart': (s) => (s.moved ? 'It has done its day’s work.' : s.greased ? FETCH(s) : [{ act: 'Gather', for: 1 }, '!poor', 'It screams. All along the row they turn their heads, and smile. I put it down again.']),
        'Use butter cart': (s) => (s.greased ? 'It has had its butter.' : [{ act: 'Gather', for: 1.4 }, { lose: 'butter', greased: true }, '!puzzle_step', 'I do both the wheels, and the little one in front. It goes round without a word.', 'The cart is settled now.']),
        'Use butter scone': 'treacle: Yes! Yes! That is what I mean!', 'Give butter treacle': 'treacle: I have more. I have had it all the time. I never dared.', 'Give butter tweddle': 'tweddle: Firmness… four. No. No, I cannot place that.', 'Use butter marrow': 'barnaby: She shines by herself!',
        'Use marrow': FETCH, 'Take marrow': (s) => (s.willing && s.greased && s.entered ? FETCH(s) : 'I get my arms round her. That is as far as it goes.'), 'Use marrowup': 'She is sitting. She sits better than any of us.',
        'Walk to rowboat': (s) => (s.gone ? 'I can go in a moment. Somebody is still sitting there.' : 'I could go. They would find another hand. That is what bothers me.'),
    },
    // ---------- and when nothing does ----------
    no: {
        Give: 'They admire it, and hand it back. Everybody here is very good at admiring.', nobody: 'It does not take it. It has been judged already.', Open: 'It does not open. It is only there to be looked at.', Take: 'It belongs to the show.', 'Look at': 'It is lovely. I have begun to say that, too.', 'Talk to': 'It does not answer. Eighteen out of twenty.',
        Use: 'I do not know what that would be good for. Nobody else seems to wonder.', with: 'They do not go together. They would still get a rosette.', had: 'I have it already.', 'Walk to': 'Not that way.',
        person: { Open: 'One is not to put ideas into them. It says so.', Take: 'They stay in their places. It is what they are here for.', Use: 'I press an arm gently. I have seen how it is done, and I wish that I had not.' },
    },
    way: ['jonty > how', 'pym > what', 'tweddle > how', 'barnaby > enter', 'Give form barnaby', 'Give signed pym', 'Take scone', 'treacle > dry tea', 'Give tea cuthbert', 'Use ticket drum', 'Use butter cart', 'Use marrow', 'Use bonnet marrowup', 'DRESSED', 'STAY', 'tweddle > begin', 'LAST'],
    knots: {
        DRESSED: (s) => (s.eve || s.dressed || !s.has.includes('bonnet') ? null : `Use bonnet ${s.moved ? 'marrowup' : 'marrow'}`), STAY: (s) => (!s.eve && s.calm ? 'jonty > stay' : null),
        LAST: (s) => (!s.gone || s.over ? null : s.blue === 'marigold' ? 'jonty > after' : s.blue === 'jonty' ? 'marigold > left' : 'marigold > after'),
    },
};
