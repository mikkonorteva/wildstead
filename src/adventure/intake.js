// INTAKE: the first island of the north (act 2; Mikko 28.12.2026: "olisiko nää ihmisfarmeja enemmänkin … pitäisi nähdä
// myös jotain loppukäsittelylaitoksia jonne epäkelvot viedään. Piipusta nousee vain savua"). One is a hand here now, as
// everybody is who had the letter. People come off a boat, and one ties a ribbon round their wrist: blue for whoever has
// nothing to ask, green for one question, grey for the same one twice. There are three doors.
// WHAT THE PUZZLE IS: one can do it by the card, and then it is right — or tie on whichever one likes, and that is written down. What it was that one did is seen in the night from
// the quay, and in the morning over the water. The game says nothing about it, here or later; it only remembers (leaves).
// A kind lie makes somebody READY. A true "no" makes them ask again. The one who had the bunk before had found that out.
// The place is made up; it has the marks of no real camp, and is to get none. Over there (farstack) only smoke is seen:
// nobody knows what it is, nobody jokes about it, and it is never explained. (docs/adventures.md; engine.js)
import { understudy } from './understudy.js';
import { WORK } from '../core/look.js';

const COME = ['posy', 'bram', 'wilf'], DOOR = { blue: [-8, -9.5], green: [0, -9.5], grey: [8, -9.5] };
const shift = (s) => COME.every(id => s[id]), works = (s) => !!s.grey && !shift(s), evening = (s) => shift(s) && !s.night && !s.day2;
// ---------- who stands where ----------
const place = (n) => [0.4, 6.2 + n * 1.9], before = (id, s) => COME.slice(0, COME.indexOf(id)).filter(q => !s[q]).length;
const inLine = (id) => (s) => (s[id] || s.day2 ? null : place(before(id, s)));
const BEDS = [-53.2, -45].flatMap(b => [-2.3, 0, 2.3].flatMap(d => [0, 1].map(u => [b + d, u]))).filter(([x, u]) => x !== -45 || u);   // (the lower one in the middle is mine)
const bed = ([x, u]) => ({ at: [x + (u ? 0.4 : -0.4), -4.6], yaw: 0, lies: [x, -5.72, u ? 1.86 : 0.9, 0] });
const GREYS = (s) => ['posy', 'wilf', 'bram'].filter(q => s[q] === 'grey'), SEAT = { posy: 0, wilf: 1, bram: 2 };   // (which of the three places in the boat is whose, if they were given that)
const cart = (i, s) => (s._cart === 'wait' ? { at: [(i - 1) * 1.5, -56.6 + (i % 2) * 0.9], yaw: Math.PI } : { at: [(i - 1) * 1.1, -60.2], yaw: Math.PI, rides: ['ropeferry', (i - 1) * 1.15, 0.46, 0.2, Math.PI] });
const riding = (q, s) => (s._cart && s[q] === 'grey' ? cart(SEAT[q], s) : null), aboard = (q, s) => (s._cart !== 'wait' && riding(q, s)?.rides ? { rides: riding(q, s).rides } : {});
const EXTRAS = [
    ...[0, 1, 2].map(i => ({ seed: 31 + i * 11, at: (s) => (shift(s) || s.day2 ? null : { at: place(3 - COME.filter(q => s[q]).length + i), yaw: Math.PI }) })),   // (for the afternoon)
    ...[1, 4, 6, 8, 9, 3, 7].map((b, i) => ({ seed: 60 + i * 9, look: WORK, at: (s) => (s.night ? bed(BEDS[b]) : i < 2 ? { at: [41.8 + i * 1.3, -0.6], yaw: 0, sits: true } : i < 4 ? { at: [-9.6 + i * 1.7, -52.6], yaw: -0.6 + i } : null) })),
    ...[0, 1, 2].map(i => ({ seed: 140 + i * 13, at: (s) => (!s._cart || GREYS(s).some(q => SEAT[q] === i) ? null : cart(i, s)) })),
];
// ---------- the ribbons ----------
const NAME = { posy: 'posy', bram: 'bram', wilf: 'wilf', etta: 'etta' };
const WANTS = { posy: (s) => s.pq && 'blue', bram: (s) => s.bq && 'green', wilf: (s) => s.wq, etta: (s) => s.eq };
const TIED = {
    posy: { blue: ['posy: Blue! It goes with the box.', 'She holds out her wrist as one holds it out for a bracelet.'], green: ['posy: Green! Is that better than blue?', 'I say that it is different.'], grey: ['posy: Oh. It does not go with anything.', 'She turns the box a little, so that it goes with the box.'] },
    bram: { blue: ['bram: Blue. Deep water, then.', 'He looks pleased. He looks at the door as one looks at a good place.'], grey: ['bram: That is the colour of the line. So that they do not see it.', 'He has stopped looking at the knot. He is looking at me.'], green: ['bram: Green. That is a fishing colour.', 'He looks at the knot. He would have tied it differently, but he is too polite to say so.'] },
    wilf: { blue: ['He lets me tie it. He is looking at the door, and he is smiling.'], green: ['wilf: Is it soup?', 'merriman: That is the same question, only shorter. We shall let it pass.'], grey: ['He takes off his hat to me. He puts it on again, and gives me his wrist.'] },
    etta: { blue: ['She thanks me. She has put up her hair for today.'], green: ['She turns her wrist, and looks at it from both sides.', 'etta: It is a good strong knot.'], grey: ['etta: That is my cold hand. Take the other one.', 'I take the other one.'] },
};
// …and when it is not the one that goes with what was said:
const OTHERWISE = { wilf: { blue: ['wilf: Is this the way that she went?', 'I tie it. He watches my hands, and not my face.'], green: ['wilf: Do I wait for her here, then?', 'I say that he waits somewhere else. He nods.'] } };
const STIR = ['I stir.', { act: 'Gather', for: 1.6 }, 'gus: Slower.', { act: 'Gather', for: 1.8 }, 'After a while one does not think of anything any more.', 'gus: That is it. You have got it. Keep that one, I have another.', { get: 'ladle', gotLadle: true }, '!ui_find'];
const tie = (colour, who) => (s) => {
    const want = WANTS[who](s), she = who === 'etta' || who === 'posy' ? 'She' : 'He';
    if (!s.told) return 'merriman: One moment, dear. First the coat, and then the card.';
    if (!s.grey) return 'merriman: Not before we have all three. Suppose that somebody were a grey one.';
    // Any ribbon, for anybody (Mikko 28.12.2026: "vapaampaa jaella näitä"). It is not refused; it is written down.
    const him = she === 'She' ? 'her' : 'him', heard = (who === 'wilf' && s.wa) || (who === 'etta' && s.ea);
    const said = !want ? [heard ? `merriman: You have not answered ${him}, dear. Well. It saves time.` : `merriman: You have not asked ${him} anything, dear. Well. It saves time.`]
        : want === colour ? [] : [colour === 'grey' ? 'merriman: Grey? That is not what it says on the card.' : want === 'grey' ? `merriman: ${she} asked twice, dear. I was standing here.` : 'merriman: That is not what it says on the card, dear.',
            'She looks at me for a moment. Then she writes something in a little book.', colour === 'grey' ? 'merriman: But it is your ribbon.' : 'merriman: You will know best. They all do, the first week.'];
    return [...said, { act: 'Gather', for: 1.3 }, ...(want !== colour && OTHERWISE[who]?.[colour] || TIED[who][colour]), { walk: who, by: [[DOOR[colour][0], -7.4], DOOR[colour]], pace: 1.7 }, { [who]: colour }, '!door',
        (o) => (who === 'etta' ? 'merriman: There. That was not difficult.' : shift(o) ? ['merriman: And that was the morning. The rest are for the afternoon, and that is somebody else.', 'merriman: You have a good hand for it. Eat something, dear, and go to bed early.'] : null)];
};
const RIBBON = (colour) => Object.fromEntries(Object.keys(NAME).map(who => [`Give ${colour} ${who}`, tie(colour, who)]));
// ---------- the night ----------
const DOWN = [{ walk: 'me', by: [[-45, -4.7]] }, { lies: [-45, -5.72, 0.9, 0] }];
const NIGHT = (s) => ['They are all in bed already. They sleep as people do who have had a good day.', { night: true }, ...DOWN, { wait: 2 }, 'I am nearly asleep. Then there are feet outside, and nobody talking.', { lies: null }, { walk: 'me', by: [[-41, 1.4]] },
    { _cart: 'wait' }, { see: [0, -57], far: 23, up: 0.34, back: 0.94 }, { wait: 2.4 },
    s.wilf === 'grey' ? 'There are three of them. One has a hat, and he is holding on to it.' : s.posy === 'grey' ? 'There are three of them. One has a cake box. She is holding it level.' : s.bram === 'grey' ? 'There are three of them. One is looking at the water, as one looks at a shop that is shut.' : 'There are three of them. I have not seen them before. Ribbons are tied on other days, too, and by other people.',
    'lorn: Mind the step.', { _cart: 'on' }, { wait: 'cast', most: 5 }, { wait: 1 }, ...(s.posy === 'grey' ? ['posy: Is this the prize?', 'lorn: Mind the step.'] : []), ...(s.wilf === 'grey' ? ['wilf: Have you seen my wife?', 'lorn: Mind the step.'] : []), ...(s.bram === 'grey' ? ['bram: Anything biting, over there?', 'He does not get an answer. He nods, as if he had.'] : []), { _cart: 'out' }, { wait: 3.5 }, 'Nobody rows. There is a rope, and it goes in by itself.',
    { see: [3, -84], y: 6, far: 46, up: 0.08, back: 0.996 }, { wait: 7 }, { see: null }, { _cart: null }, 'I go back to bed. The blanket is still warm.', ...DOWN, { wait: 1.6 }, { night: false, day2: true }, '!chime', { lies: null }, 'It is morning.',
    { see: [14, -120], y: 10, far: 60, up: 0.02, back: 1 }, { wait: 6 }, { see: null }];

const HINTS = [
    [(s) => !s.hired, 'You have a letter. I would take it to the stores, on the right. They give one a coat for it.'],
    [(s) => !s.told, 'The coat suits us. I would go and see Mrs Merriman now. She is standing by the ribbons.'],
    [(s) => !s.gotLadle && !s.opened, 'They are out of grey. Dot makes it out of old coats, and there is one in the third locker. It sticks. One would want something long to put behind the door. The cook has a ladle, and he likes to see people stir.'],
    [(s) => !s.opened, 'You have a ladle, and there is a locker that sticks. I would put the one behind the other.'],
    [(s) => !s.grey, 'That is Dot’s coat now. I mean, it is Dot’s to cut up.'],
    [(s) => works(s) && !s.wq, 'I would ask them, one after the other, if there is anything that they would like to know. Then it says on the card what they get. Nobody holds one’s hand, though. I should read that note first, the one that was in the coat.'],
    [(s) => works(s), 'You have heard them. It is only the ribbon now.'],
    [(s) => !s.day2, 'I would go to bed. It has been a long day, and it was only the morning.'],
    [(s) => !s.eq, 'There is one more. I would ask her what she would like to know. And I would think, before I answered.'],
    [(s) => !s.etta, 'She has asked. It is only the ribbon now.'],
    [() => true, 'I would go to Mrs Merriman and say that that is all.'],
];
const LEAVES = (s) => ['posy', 'bram', 'wilf', 'etta'].filter(q => s[q]).map(q => `intake.${q}.${s[q]}`);

export default {
    id: 'intake', name: 'Intake', mark: 'story.intake', tune: 'intake', dark: true, north: true,
    says: 'INTAKE. A long white shed with three doors. You have a letter, and they are expecting you. This is a darker island than the others.',
    wears: (s) => (s.hired ? WORK : null),
    hour: 9.2, moon: 0.5, weather: 'mist', sky: (s) => (s.night ? 0.6 : evening(s) ? 18.6 : s.day2 ? 7.4 : null),
    gift: { coins: 120, things: { 'f.armchair': 1 } }, start: { has: ['letter'] },
    leaves: (s, has) => (['blue', 'green', 'grey'].some(c => has('intake.wilf.' + c)) ? [] : LEAVES(s)),   // (how it went the first time is how it went)
    end: (s) => ((s.wilf === s.etta ? { green: 'Two green ribbons. On some island there is a yellow umbrella in a window, and two cups under it.', blue: 'Two blue ribbons. They have been put on the same boat, Mrs Merriman says. They were both so pleased.', grey: 'Two grey ribbons. By the evening one could not see any smoke at all.' }[s.wilf] ?? 'That was the last of them.'
        : s.wilf === 'grey' ? 'She did not get to know. By the evening one could not see any smoke at all.' : s.etta === 'grey' ? 'He did not get to know. He may still be asking. No: he had only the one question, and that was another one.' : 'They have been sent to different islands. It is not very far, Mrs Merriman says, from the one to the other.'))
        + ' An armchair has come with the post, and 120 coins. The coat is still yours.',
    // ---------- the land ----------
    at: [0, -1740],
    land: {
        seed: 4471, high: 1.2, woods: 0.35, rough: 4,
        blobs: [[0, 4, 34, 28], [-44, 2, 31, 26], [44, 2, 29, 26], [0, -34, 30, 24], [16, -16, 18, 14], [0, 39, 31, 20]],
        from: [1, 40], to: [1, 27],
        flats: [{ x0: -23, z0: -20, x1: 23, z1: 27, h: 2 }, { x0: -64, z0: -16, x1: -23, z1: 20, h: 2 }, { x0: 23, z0: -16, x1: 62, z1: 20, h: 2 }, { x0: -24, z0: 25, x1: 24, z1: 29, h: 2 }, { x0: -13, z0: 29, x1: 14, z1: 44, h: 1 }, { x0: -18, z0: -54, x1: 20, z1: -26, h: 1 }],
        bare: [[-23, -20, 23, 60], [-66, -20, -20, 24], [20, -20, 66, 24], [-26, -66, 30, -20]],
        ways: [[[1, 27], [1, 34]], [[-18, 11], [-26, 11], [-36, 9]], [[18, 11], [26, 11], [36, 8]], [[17, -8], [17, -18], [12, -30], [3, -46]]],
        paved: [[-12, -8, 12, 1], [-5, 26, 8, 30], [-11, -55.6, 12, -48]],
        floors: [[-57, -9, -33, 4], [30, -9, 50, 1], [-14, -61, 15, -48]],   // (no grass there)
        quays: [{ x0: -14, z0: -61, x1: 15, z1: -48, h: 1 }],
        sands: [[2, 53, 22, 10]],
        groves: [[58, 15, 5, 4], [-60, 16, 6, 3], [-19, -34, 4, 6]],
    },
    scenery: [
        // the landing
        ['boatsign', 9.4, 41.4], ['banner', 1.2, 26, 0, { w: 8.4, text: 'THERE IS ROOM FOR EVERYBODY', high: 4.3 }], ['whitefence', -3, 26, 0, { to: [-21, 26] }], ['whitefence', 5.4, 26, 0, { to: [21, 26] }], ['campsign', -6.2, 33, 0.2, { w: 2.7, says: () => ['NEW HANDS', 'TO THE RIGHT.', 'EVERYBODY ELSE', 'STRAIGHT ON.'] }], ['lamp', -8.4, 30], ['lamp', 10.4, 30], ['bench', -8.6, 39, 0.6], ['suitcase', -7.2, 40.6, 0.3], ['suitcase', -9.9, 38.4, 1.1], ['flowers', -5, 27.2], ['flowers', 7.4, 27.2],
        // the yard
        ['threedoors', 0, -10], ['ribbondesk', -4.3, 5.4], ['whitefence', -1.6, 7.6, 0, { to: [-1.6, 19] }], ['whitefence', 2.4, 7.6, 0, { to: [2.4, 19] }], ['whitefence', -21, 25.4, 0, { to: [-21, 14] }], ['whitefence', 21, 25.4, 0, { to: [21, 14] }], ['whitefence', -21, 8, 0, { to: [-21, -14] }], ['whitefence', 21, 8, 0, { to: [21, -6] }],
        ['campsign', -12.6, 4, 0.25, { w: 3.1, says: () => ['BLUE: NOTHING TO ASK.', 'GREEN: ASKS ONCE.', 'GREY: ASKS THE SAME', 'THING TWICE.'] }], ['campsign', 11.6, 6, -0.3, { w: 2.8, says: (s) => (s.day2 ? ['TODAY: 1', 'THANK YOU FOR', 'YOUR PATIENCE.'] : ['TODAY: 6', 'THANK YOU FOR', 'YOUR PATIENCE.']) }], ['lamp', -13, 14], ['lamp', 13, 15], ['umbrella', 0.8, 6.2, 0, { if: (s) => s.day2 && !s.etta }], ['crates', 16.6, 1, 0.3, { seed: 5 }], ['flowers', -4, -8.9], ['flowers', 4, -8.9],
        // the bunkhouse
        ['camproom', -45, -3, 0, { w: 23, d: 11, wall: 0xa8b4bb }], ['bunks', -53.2, -6.6, 0, { n: 3 }], ['bunks', -45, -6.6, 0, { n: 3 }], ['lockers', -37.6, -7.7], ['coatpegs', -41.3, 1.6, Math.PI, { n: 4 }], ['heater', -49.6, -1.4], ['smallpicture', -49.4, -8.42], ['bench', -33, 6.6, 0.6], ['lamp', -29, 13],
        // the stores, and the soup
        ['camproom', 40, -4, 0, { w: 19, d: 10, wall: 0xd9cdb0, trim: 0x8f9296 }], ['counter', 34.6, -4, 0, { w: 5 }], ['ribbonrack', 34.4, -8], ['souppot', 45.6, -7.4], ['bench', 42.4, -0.6], ['table', 42.4, 1.4], ['barrels', 48, -2.6], ['lamp', 29, 13], ['crates', 52.6, 1.6, 0.4, { seed: 9 }],
        // the quay behind, and what one sees from there
        ['quay', 0.5, -58.4, Math.PI, { w: 29, d: 5 }], ['ropeferry', 0, -65.2], ['farstack', 16, -232], ['campsign', -8.6, -52, 0.3, { w: 2.6, says: () => ['GREY RIBBONS ONLY.', 'ONE WAY.'] }], ['bollard', -5, -59.4], ['bollard', 5, -59.4], ['lantern', 8.8, -56], ['netpile', 11.6, -53], ['bench', -11.4, -48.6, 0.5],
    ],
    extras: EXTRAS,
    doors: [[1.2, 27.4], [1.2, 24.6], DOOR.blue, DOOR.green, DOOR.grey, [-18.8, 11], [18.8, 11], [17, -14], [-24.6, 11], [24.6, 11], [13.5, -31]],
    // ---------- the places ----------
    places: {
        pier: {
            name: 'the landing', area: [-24, 26.1, 26, 66], view: { at: [2.4, 38], far: 27, up: 0.52, back: 0.86 },
            enter: (s) => !s.came && [{ came: true }, 'It has got colder with every hour, and the sea has got quieter.', { see: [14, -120], y: 10, far: 60, up: 0.02, back: 1 }, { wait: 5 }, 'There is a chimney, a long way out. It is the first thing that one sees.', { see: null }],
            spots: {
                board: { name: 'the board', at: [-6.2, 33, 1], r: 1.2, h: 1.4, stand: [-5.6, 35.6], look: '“NEW HANDS TO THE RIGHT. EVERYBODY ELSE STRAIGHT ON.” There is a path worn into the ground. It goes straight on.' },
                welcome: { name: 'the banner', at: [1.2, 26.4, 3], r: 3, h: 1.2, stand: [1.2, 29.4], look: '“THERE IS ROOM FOR EVERYBODY.” It has been washed, and hung up again.' },
                cases: { name: 'the suitcases', at: [-7.2, 40.6], r: 0.6, h: 0.8, stand: [-5.8, 42], look: 'Two suitcases, side by side. There are holiday labels on them.', no: { Open: 'A swimming costume, a novel, a present for somebody. I close it again.', Take: 'Somebody is going to miss them. I should like to think so.' } },
                rowboat: { name: 'your rowing boat', at: [9.4, 41.4], r: 0.9, h: 1.4, stand: null, verb: 'Walk to', boat: true, look: 'My boat. Nobody has taken any notice of it.' },
            },
            exits: [{ to: 'yard', at: [1.2, 27.2], goal: [4.6, 21.4] }],
        },
        yard: {
            name: 'the yard', area: [-21.4, -18, 21.4, 25.9], view: { at: [0.6, 2], far: 27, up: 0.56, back: 0.83 },
            enter: (s) => (!s.sawYard ? [{ sawYard: true }, 'Six people are standing between two fences, and every one of them is looking forward to something.'] : s.day2 && !s.sawEtta ? [{ sawEtta: true }, 'There is only one this morning. She has a yellow umbrella. It is not raining.'] : null),
            spots: {
                blued: { name: 'the blue door', at: [-8, -9.6], r: 1, h: 2.6, stand: [-8, -7], look: 'Blue. Behind it one hears a boat being got ready, and somebody laughing.', no: { Open: 'It opens from the other side. I have no ribbon on.', Use: 'It opens from the other side. I have no ribbon on.' } },
                greend: { name: 'the green door', at: [0, -9.6], r: 1, h: 2.6, stand: [0, -7], look: 'Green. They go back, says the card. To a village, till they are ready.', no: { Open: 'It opens from the other side. I have no ribbon on.', Use: 'It opens from the other side. I have no ribbon on.' } },
                greyd: { name: 'the grey door', at: [8, -9.6], r: 1, h: 2.6, stand: [8, -7], look: 'Grey. It has the cleanest step of the three.', no: { Open: 'I put my hand on it. It is cold, and it hums a little. I take my hand away.', Use: 'I put my hand on it. It is cold, and it hums a little. I take my hand away.', 'Talk to': 'I knock. Nobody knocks back.' } },
                rules: { name: 'the notice', at: [-12.6, 4, 1], r: 1.4, h: 1.5, stand: [-11.4, 6.6], look: '“BLUE: NOTHING TO ASK. GREEN: ASKS ONCE. GREY: ASKS THE SAME THING TWICE.” That is all of it. It has been thought out by somebody who had plenty of time.' },
                desk: { name: 'the desk', at: [-4.3, 5.4], r: 0.9, h: 1.1, stand: [-4.3, 7.4], look: (s) => (s.grey ? 'Three rolls of ribbon, and a pair of scissors. It might be for presents.' : 'Two rolls of ribbon, and a round mark in the dust where a third one stood.'), no: { Take: 'merriman: You have yours, dear. Those are for the afternoon.' } },
                race: { name: 'the two fences', at: [2.4, 14], r: 0.8, h: 1, stand: [4.4, 14.6], look: 'They stand a little closer together at this end than at the other. One does not notice it when one is walking.', no: { Open: 'There is no gate in it. Nobody has ever asked for one.' } },
                today: { name: 'the board', at: [11.6, 6, 1], r: 1.2, h: 1.3, stand: [10.4, 8.4], look: (s) => (s.day2 ? '“TODAY: 1.” The number hangs on a hook.' : '“TODAY: 6.” The number hangs on a hook. The hook is worn.') },
            },
            exits: [{ to: 'pier', at: [5.2, 24.2], goal: [2.4, 32] }, { to: 'hut', at: [-18.8, 11.6], goal: [-35, 5.4] }, { to: 'stores', at: [18.8, 11.6], goal: [36, 3.8] }, { to: 'quay', at: [17, -8.6], goal: [6, -47] }],
        },
        hut: {
            name: 'the bunkhouse', area: [-66, -20, -21.6, 25], view: { at: [-44, -1.6], far: 22, up: 0.55, back: 0.84 },
            spots: {
                bunk: { name: 'my bunk', at: [-45, -6.4, 0.5], r: 1, h: 0.9, stand: [-45, -4.4], verb: 'Use', look: 'It has my name on it already. The paint is dry.', no: { Take: 'It is screwed to the floor. Everything that one might want to leave with is.', Open: 'I turn back the blanket. It has been warmed.' } },
                locker: { name: 'the third locker', at: [-37.6, -7.3], r: 0.45, h: 2, stand: [-37.6, -5.4], look: (s) => (s.opened ? 'Empty. There is a line of dust, just as wide as a coat.' : 'It sticks. The others are not locked either. Theirs only open.'), no: { Use: (s) => (s.opened ? 'There is nothing in it.' : 'I pull. It says something in tin, and stays shut.'), Take: 'All five of them, or none.' } },
                pegs: { name: 'the coats', at: [-41.3, 1.6, 0.9], r: 1.1, h: 1, stand: [-41.3, 3.6], look: 'Grey, grey, grey, grey. They hang as if they were waiting for the word.', no: { Take: 'I have got one. That was the point of the letter.' } },
                stove: { name: 'the stove', at: [-49.6, -1.4], r: 0.5, h: 1.2, stand: [-48.2, -0.4], look: 'It is warm. Everything here is seen to.' },
                picture: { name: 'the little picture', at: [-49.4, -8.3, 1.1], r: 0.4, h: 0.6, stand: [-49.4, -4.6], look: 'An island with a pond on it, and some houses. It might be mine. It might be any of them.', no: { Take: 'There is another one behind it. It is the same picture.' } },
            },
            exits: [{ to: 'yard', at: [-24.6, 11.6], goal: [-14, 11.6] }],
        },
        stores: {
            name: 'the stores', area: [21.6, -20, 66, 25], view: { at: [40, -2.2], far: 21, up: 0.55, back: 0.84 },
            spots: {
                rack: { name: 'the ribbons', at: [34.4, -7.8, 0.4], r: 1.3, h: 1.6, stand: [31.4, -2], look: (s) => (s.grey ? 'Blue, blue, blue, green. And a little grey again.' : 'Blue, blue, blue, green. Half a shelf is empty. There is a card on it: GREY.'), no: { Take: 'dot: Ask, and it shall be cut.' } },
                pot: { name: 'the pot of soup', at: [45.4, -7, 0.8], r: 0.8, h: 0.9, stand: [45.4, -5.2], look: 'Grey soup. It smells of very little, but a great deal of it.' },
                ladle: { name: 'the ladle', at: [45.7, -7.2, 1.7], r: 0.35, h: 0.6, stand: [45.6, -5.2], verb: 'Take', if: (s) => !s.gotLadle, look: 'A long one, of good steel. It would lift anything.', no: { Use: 'I should have to have it first. Or I stir with it where it is.' } },
                bench: { name: 'the table', at: [42.4, 1.4], r: 0.8, h: 0.9, stand: [42.4, 3.4], look: 'Two of the hands are eating. They look up, and they nod, and they look down. They do it together.', no: { 'Talk to': 'Is it good? They think about it. It is hot, says one of them. The other one says it, too.' } },
            },
            exits: [{ to: 'yard', at: [24.6, 11.6], goal: [14, 11.6] }],
        },
        quay: {
            name: 'the quay behind', area: [-34, -78, 34, -18.1], view: { at: [2, -52], y: 3.2, far: 25, up: 0.13, back: 0.99 },
            enter: (s) => !s.sawQuay && [{ sawQuay: true }, 'It is very quiet here. The rope is dripping.'],
            spots: {
                smoke: { name: 'the chimney', at: [7, -76, 9], r: 4, h: 7, stand: [3, -56.6], look: (s) => (s.day2 ? 'There is more smoke today.' : 'A long roof, a chimney, and smoke. It is too far away to hear anything.'), no: { Use: 'It is too far away.', Take: 'It is too far away.', Open: 'It is too far away.', 'Talk to': 'It is too far away.' } },
                ferry: { name: 'the flat ferry', at: [0, -64.6, 0.4], r: 2.8, h: 1.8, stand: [0, -59], look: ['White, and scrubbed, with two benches and a rail. It has no oars, and no engine, and no wheel.', 'It goes on a rope.'], no: { Use: 'I put one foot on it. It gives way a little, and the rope is tight at once. I take my foot back.', Take: 'It belongs to the other end.', Open: 'There is nothing to open. One stands on it, or one does not.' } },
                rope: { name: 'the rope', at: [0, -60.3, 0.4], r: 0.6, h: 1, stand: [1.2, -58.4], look: 'It goes out over the water, as straight as a line in a book. I cannot see where it ends.', no: { Use: 'I pull. After a while something at the other end pulls back. It is not angry. It is only checking.', Take: 'It is wet, and it is very long.' } },
                only: { name: 'the notice', at: [-8.6, -52, 0.8], r: 1.1, h: 1.2, stand: [-7.8, -49.6], look: '“GREY RIBBONS ONLY. ONE WAY.”' },
            },
            exits: [{ to: 'yard', at: [12.4, -47], goal: [16.6, -5] }],
        },
    },
    // ---------- the people ----------
    people: {
        double: understudy({ at: (s) => (s.night ? null : [12.6, 18.6]), yaw: 2.6, hints: HINTS, parts: ['Blue. Green. Grey.', 'It is only a ribbon.', 'Is there anything that you would like to know?'] }),
        merriman: {
            name: 'Mrs Merriman', at: (s) => (s.night ? null : [-4.3, 3.9]), yaw: 0.35, voice: { hz: 238, rate: 32 }, color: '#ffd9b0',
            look: { hair: 6, hairColor: 2, top: 3, topColor: 4, bottom: 1, bottomColor: 5, shoes: 0, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 1 },
            seen: 'A warm, quick woman with a pair of scissors on a ribbon. She knows everybody’s name, for as long as she needs it.', declines: 'You keep it, dear. You will need it.',
            talk: {
                hello: (s) => (!s.hired ? 'merriman: There you are! You will be the letter. Over to the stores, dear, on the right, and get something warm on. Then we can begin.'
                    : !s.told ? [{ told: true }, 'merriman: Oh, that is better. It might have been made for you.', 'merriman: It is quite simple. They come off the boat, you hear if there is anything that they would like to know, and you tie a ribbon round their wrist.', { get: ['card', 'blue', 'green'] }, '!ui_find', 'She gives me a card, some blue, and some green.', 'merriman: And we are out of grey! Dot will have some. Would you? They do not mind waiting. Look at them.']
                        : !s.grey ? 'merriman: Have you got the grey? No hurry. They have nowhere to be.' : works(s) ? 'merriman: Go on, dear. One after the other. If you are not sure, it is on the card.'
                            : !s.day2 ? 'merriman: That is today. Off to bed with you.' : !s.etta ? 'merriman: Good morning! Did you sleep? There is only the one. She came by herself.' : 'merriman: You see? One gets used to it. One only has to have slept.'),
                lines: [
                    ['what', 'What are they here for?', ['merriman: To be got ready, dear. The same as at home.', 'Ready for what?', 'merriman: Do you know, I have never asked.', 'She winds a bit of blue round her finger, and takes it off again.']],
                    ['green', 'Where do the green ones go?', 'merriman: Back to a village. There is a nice house, and neighbours, and all the time in the world. After a while they come again.', (o) => o.told],
                    ['blue', 'And the blue ones?', 'merriman: On! They are always so pleased.', (o) => o.told],
                    ['greys', 'And the grey ones?', ['merriman: Those are seen to.', 'She has not stopped smiling. She has only stopped moving.'], (o) => o.told],
                    ['smoke', 'What is that chimney?', 'merriman: That is not us, dear. That is over there.', (o) => o.sawQuay || o.came],
                    ['done', 'That is all of them.', ['merriman: So it is. A quiet week.', 'merriman: You will stay on, of course. The bunk is yours, and the coat. We shall send for you.', 'I look at what is left on the rolls. There is a great deal of blue. There is enough of the grey.', { see: [14, -120], y: 10, far: 60, up: 0.02, back: 1 }, { wait: 5 }, { end: true }], (o) => o.day2 && !!o.etta, true],
                ],
                leave: 'I will get on.', bye: 'merriman: Do, dear.',
            },
        },
        dot: {
            name: 'Dot', at: [34.6, -5.6], yaw: 0.2, voice: { hz: 196, rate: 27 }, color: '#d6e2b8',
            look: { hair: 5, hairColor: 4, top: 3, topColor: 10, bottom: 0, bottomColor: 4, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 3, skin: 2, lashes: 0 },
            seen: 'She has pins in her mouth, and talks round them. She looks at people’s shoulders.', declines: 'Is it for the shelf? Then it wants a label. If it has not got a label, it is yours.',
            talk: {
                hello: (s) => (!s.hired ? 'dot: Letter?' : s.told && !s.grey ? 'dot: What are we out of?' : 'dot: Does it pull across the back? No? They never do.'),
                lines: [
                    ['letter', 'Does everybody get this letter?', ['dot: Everybody who has settled in.', 'And if one does not come?', 'dot: Then one has not settled in.'], (o) => !o.hired],
                    ['grey', 'We are out of grey.', ['dot: Already? That went quickly.', 'dot: I make the grey myself, out of old coats. There is one in the third locker, over in the bunkhouse. Bring me that.', { asked: true }], (o) => o.told && !o.grey],
                    ['whose', 'Whose coat is it?', ['dot: His who had your bunk. He was very good with the ribbons. And then he began to ask.', 'Where is he now?', 'dot: Oh, they gave him a blue one, in the end. He has a house by the sea now, and a walk that he takes. He is quite happy. He will not be wanting the coat.', { whose: true }], (o) => o.asked],
                    ['smoke', 'What is that chimney?', ['dot: The laundry. I have always supposed that it was the laundry.', 'Do you get anything back from there?', 'She counts her pins.']],
                ],
                leave: 'Thank you, Dot.', bye: 'dot: Mind the collar.',
            },
        },
        gus: {
            name: 'the cook', at: [47.4, -5.6], yaw: -0.5, voice: { hz: 118, rate: 25 }, color: '#f0c0a0',
            look: { hair: 0, hairColor: 1, top: 3, topColor: 7, bottom: 0, bottomColor: 6, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 3, lashes: 0 },
            seen: 'A very large man, who stirs with his whole back.', declines: 'Does it go into soup? No? Then not here.',
            talk: {
                hello: (s) => (s.gotLadle ? 'gus: I have another one. I always have another one.' : 'gus: It is hot. That is what there is to say about it.'),
                lines: [
                    ['in', 'What is in it?', ['gus: Soup.']],
                    ['ladle', 'May I borrow the ladle?', 'gus: Whoever holds it stirs. Let me see you stir.', (o) => !o.gotLadle],
                    ['smoke', 'What is that chimney?', ['gus: The bakery. It must be. Somebody has to bake.', 'Does our bread come from there?', 'gus: No.', 'He goes on stirring.']],
                    ['sleep', 'Do you sleep well here?', 'gus: I sleep on that side. Away from the water.'],
                ],
                leave: 'I will let you stir.', bye: 'gus: Round and round.',
            },
        },
        lorn: {
            name: 'the man on the quay', at: (s) => (s._cart === 'out' ? [4.4, -58] : [4.6, -56.4]), yaw: (s) => (s._cart ? -2.2 : 0.4), voice: { hz: 102, rate: 23 }, color: '#b9c8d8',
            look: { hair: 1, hairColor: 4, top: 4, topColor: 8, bottom: 0, bottomColor: 8, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 8, skin: 1, lashes: 0 },
            seen: 'He stands with his back to the water. It has worn a groove into the planks where he does it.', declines: 'Not on my side.',
            talk: {
                hello: (s) => (s.day2 ? 'lorn: You were at the window.' : 'lorn: You are the new hand. This is not where you work.'),
                lines: [
                    ['do', 'What do you do here?', ['lorn: I say “mind the step”.', 'And then?', 'lorn: Then they have minded it.']],
                    ['who', 'Who pulls the rope?', ['lorn: I used to wave, the first year. To whoever it was.', 'And?', 'lorn: The rope stopped. Then it went on, a little faster. So I do not wave.']],
                    ['smoke', 'What is over there?', ['lorn: I have not asked.', 'He looks at my hands, to see what colour I am holding.', 'lorn: I would not ask twice.']],
                    ['hat', 'There was a man with a hat.', ['lorn: There was.', 'He bends down and does something to his boot. It takes him a long time.'], (o) => o.day2 && o.wilf === 'grey'],
                ],
                leave: 'I will go back.', bye: 'lorn: Yes. One can, from here.',
            },
        },
        // ---------- they who have come ----------
        posy: {
            name: 'the woman with the box', at: (s) => riding('posy', s)?.at ?? inLine('posy')(s), yaw: Math.PI, pose: (s) => aboard('posy', s), voice: { hz: 286, rate: 35 }, color: '#f4b8cc',
            look: { hair: 5, hairColor: 2, top: 1, topColor: 1, bottom: 1, bottomColor: 2, shoes: 0, shoeColor: 2, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 1 },
            seen: 'Her best dress, and a cake box, which she is holding level. She has held it level all the way.', declines: 'You are kind, but I have my hands full.',
            talk: {
                hello: 'posy: I won! I have never won anything before.',
                lines: [
                    ['ask', 'Is there anything that you would like to know?', [{ pq: true }, 'posy: No. I am sure that it has all been thought of.'], (o) => works(o) && !o.pq],
                    ['box', 'What is in the box?', 'posy: A cake. For whoever it was who chose me.'],
                    ['won', 'What did you win?', 'posy: It did not say! That is what is so nice about it.'],
                ], leave: 'Good luck.', bye: 'posy: I have had it already!',
            },
        },
        bram: {
            name: 'the man with the tackle', at: (s) => riding('bram', s)?.at ?? inLine('bram')(s), yaw: Math.PI, pose: (s) => aboard('bram', s), voice: { hz: 138, rate: 28 }, color: '#b8dcc0',
            look: { hair: 2, hairColor: 3, top: 4, topColor: 6, bottom: 0, bottomColor: 3, shoes: 1, shoeColor: 2, sole: 1, acc: 1, accColor: 6, skin: 1, lashes: 0 },
            seen: 'Pockets everywhere, and a hook in every one of them. He looks at the sea as one looks at a shop.', declines: 'Will it catch anything? No? Then no.',
            talk: {
                hello: 'bram: Good water, this. Very quiet.',
                lines: [
                    ['ask', 'Is there anything that you would like to know?', [{ bq: true }, 'bram: Only the one thing. Is there any fishing?'], (o) => works(o) && !o.bq],
                    ['fish', 'I believe that there is some fishing.', 'bram: That is all right, then.', (o) => o.bq],
                    ['quiet', 'Why is quiet water good?', 'bram: It means that there is something under it.'],
                ], leave: 'Good luck.', bye: 'bram: It is not luck. It is waiting.',
            },
        },
        wilf: {
            name: 'the old man with the hat', at: (s) => riding('wilf', s)?.at ?? inLine('wilf')(s), yaw: Math.PI, pose: (s) => aboard('wilf', s), voice: { hz: 152, rate: 24 }, color: '#e0d0b0',
            look: { hair: 1, hairColor: 4, top: 4, topColor: 3, bottom: 0, bottomColor: 5, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 2, skin: 0, lashes: 0 },
            seen: 'He holds on to his hat, although there is no wind. He looks at every woman who goes past, and then he looks at the next one.', declines: 'That is not mine. Is it hers?',
            talk: {
                hello: (s) => (s.wq === 'blue' ? 'wilf: At home. Well, well.' : s.wq === 'green' ? 'wilf: Soup would be nice.' : s.wq === 'grey' ? 'He opens his mouth, and looks at Mrs Merriman, and shuts it again.' : s.wa ? 'He is waiting for an answer.' : 'wilf: Good morning. She is only a little behind me.'),
                lines: [
                    ['ask', 'Is there anything that you would like to know?', [{ wa: true }, 'wilf: Yes, please. Have you seen my wife? She has a yellow umbrella.', 'Mrs Merriman has stopped cutting.'], (o) => works(o) && !o.wa],
                    ['yes', 'Yes. She is waiting for you at home. It is all right.', [{ wq: 'blue' }, 'wilf: Oh. Oh, that is good.', 'It goes out of his face, all at once, like a crease out of a sheet.', 'wilf: Then I have nothing to ask.'], (o) => o.wa && !o.wq],
                    ['no', 'No. I have not seen her.', [{ wq: 'grey' }, 'wilf: No. I see.', 'He turns his hat round, once.', 'wilf: Have you seen my wife?', 'merriman: Twice, dear.'], (o) => o.wa && !o.wq],
                    ['other', 'Ask me something else. Anything. Quickly.', [{ wq: 'green' }, 'wilf: Something else?', 'He looks at me for a long time. I think that he was a teacher, once.', 'wilf: What is for dinner?', 'Mrs Merriman looks at her card. She goes on cutting.'], (o) => o.wa && !o.wq],
                    ['hat', 'It is a good hat.', 'wilf: She chose it. So that she can find me.'],
                ], leave: 'One moment.', bye: 'wilf: I am not in a hurry. She walks slowly.',
            },
        },
        etta: {
            name: 'the woman with the umbrella', at: (s) => (s.day2 && !s.etta ? place(0) : null), yaw: Math.PI, voice: { hz: 212, rate: 27 }, color: '#f6dc7a',
            look: { hair: 6, hairColor: 4, top: 4, topColor: 2, bottom: 1, bottomColor: 3, shoes: 0, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 1 },
            seen: 'An old woman under a yellow umbrella. It can be seen from a long way off. I suppose that that is what it is for.', declines: 'Thank you. I have only the two hands, and one is for him.',
            talk: {
                hello: (s) => (s.eq === 'blue' ? 'etta: Then I am quite ready.' : s.eq === 'green' ? 'etta: I shall not ask again. I heard you.' : s.eq === 'grey' ? 'She looks at me very kindly. I think that she knows what I am holding.' : s.ea ? 'She waits. She is better at it than he was.' : 'etta: Good morning. I walk so slowly. I missed the boat.'),
                lines: [
                    ['ask', 'Is there anything that you would like to know?', [{ ea: true }, 'etta: Only if you have seen my husband. He has a hat, and he holds on to it.'], (o) => o.day2 && !o.ea],
                    ['yes', 'Yes. He is waiting for you at home. It is all right.', [{ eq: 'blue' }, 'etta: You are a good girl. Or a good boy. I have not got my glasses.', 'She folds up all her questions, and puts them away. One can see it.'], (o) => o.ea && !o.eq],
                    ['no', 'No. I have not seen him.', [{ eq: 'grey' }, 'etta: He is quite tall. Have you seen him?', 'merriman: That is twice, dear.'], (o) => o.ea && !o.eq],
                    ['back', 'He has gone back to a village. He got a green one.', [{ eq: 'green' }, 'etta: Then I should like a green one, too. Do I have to ask something?', 'You have.', 'etta: So I have.'], (o) => o.ea && !o.eq && o.wilf === 'green'],
                    ['on', 'He went on, yesterday. He got a blue one.', [{ eq: 'blue' }, 'etta: Was he pleased?', 'Very.', 'etta: Then that is where I am going.', 'merriman: We shall not count that one. It was about the same thing.'], (o) => o.ea && !o.eq && o.wilf === 'blue'],
                    ['look', 'I do not say anything. I look at the water.', [{ eq: 'blue' }, 'She looks where I am looking.', 'She looks for a long time.', 'etta: I see.', 'She has nothing more to ask.'], (o) => o.ea && !o.eq && o.wilf === 'grey'],
                    ['other', 'Ask me something else. Please.', [{ eq: 'green' }, 'etta: He said that somebody would say that. He writes everything down for me, on the umbrella.', 'It is true. It is written along the edge, in ink, on the inside.', 'etta: What is for dinner?'], (o) => o.ea && !o.eq && o.wilf !== 'green'],
                ], leave: 'One moment.', bye: 'etta: Take your time. I have mine with me.',
            },
        },
    },
    // ---------- what one can carry ----------
    things: {
        letter: { name: 'the letter', look: '“Dear neighbour. You have settled in so well.” It has my name on it. It looks as if my name had been put in last.', icon: '<path d="M7 12h34v25H7z" fill="#f4eedc"/><path d="M7 12l17 14 17-14" stroke="#b9a67c" stroke-width="2" fill="none"/><circle cx="24" cy="27" r="4" fill="#5b8fb8"/>' },
        card: { name: 'the card', look: ['“BLUE: NOTHING TO ASK. READY.”', '“GREEN: ASKS ONCE. NOT YET.”', '“GREY: ASKS THE SAME THING TWICE.” There is nothing written after that.'], icon: '<path d="M10 8h28v33H10z" fill="#f4eedc"/><path d="M15 15h7" stroke="#5b8fb8" stroke-width="4"/><path d="M15 24h7" stroke="#6fa06a" stroke-width="4"/><path d="M15 33h7" stroke="#8f9296" stroke-width="4"/><path d="M26 15h8M26 24h8" stroke="#8a7a5c" stroke-width="2"/>' },
        blue: { name: 'a blue ribbon', look: 'For whoever has nothing to ask.', icon: '<path d="M24 20c-10-12-18-2-14 4 3 4 10 1 14-4 10-12 18-2 14 4-3 4-10 1-14-4z" fill="#5b8fb8"/><path d="M23 21l-9 19 6-2 5-16zM25 21l9 19-6-2-5-16z" fill="#4a7aa0"/>' },
        green: { name: 'a green ribbon', look: 'For whoever has one question.', icon: '<path d="M24 20c-10-12-18-2-14 4 3 4 10 1 14-4 10-12 18-2 14 4-3 4-10 1-14-4z" fill="#6fa06a"/><path d="M23 21l-9 19 6-2 5-16zM25 21l9 19-6-2-5-16z" fill="#588a54"/>' },
        grey: { name: 'a grey ribbon', look: (s) => (s.day2 ? 'It is only a strip of an old coat.' : 'For whoever asks the same thing twice. It is still a little warm from the scissors.'), icon: '<path d="M24 20c-10-12-18-2-14 4 3 4 10 1 14-4 10-12 18-2 14 4-3 4-10 1-14-4z" fill="#8f9296"/><path d="M23 21l-9 19 6-2 5-16zM25 21l9 19-6-2-5-16z" fill="#74777b"/>' },
        ladle: { name: 'the ladle', look: 'As long as my arm. It does not bend.', icon: '<path d="M34 6l4 3-17 22-4-3z" fill="#c9ced6"/><path d="M8 28c0 9 14 13 17 4l-9-9c-5 0-8 2-8 5z" fill="#9aa3ad"/>' },
        oldcoat: { name: 'the old coat', look: 'A grey coat, like mine. It has a name in the collar, in neat red thread: “HOLLIS”.', icon: '<path d="M18 7h12l8 6-3 8-3-2v22H16V19l-3 2-3-8z" fill="#868b90"/><path d="M24 9v32" stroke="#5c6166" stroke-width="1.8"/><path d="M20 10h8" stroke="#b23a2e" stroke-width="2.4"/>' },
        note: { name: 'the note', look: ['“They may ask once. If they ask again, it is grey. So teach them to ask for something else.”', '“And never tell them that it is all right. It makes them ready.”'], icon: '<path d="M12 9l24 3-3 28-23-3z" fill="#e9e2cc"/><path d="M16 17l15 2M15 23l15 2M15 29l10 1" stroke="#5a5348" stroke-width="1.8"/>' },
    },
    // ---------- what follows from what ----------
    does: {
        'Give letter dot': ['She reads it right through, although she must have read a great many of them. They are all the same one.', { act: 'Give', by: 'dot', for: 1.2 }, 'dot: Arms up.', { lose: 'letter', hired: true }, '!craft', 'It is a grey coat, and it is warm. There is a name in the collar. It has been picked out, and under the holes there is mine.', 'dot: Now go and be useful.'],
        'Give letter merriman': 'merriman: That goes to the stores, dear. On the right. I only do wrists.', 'Give letter gus': 'gus: I had one of those. It said that there was soup.', 'Give letter lorn': 'He reads the first line. “Yes,” he says.',
        'Give letter posy': 'posy: I got one, too! Mine says that I have won.', 'Give letter wilf': 'wilf: That is not her handwriting.', 'Give letter bram': 'bram: No, no. I have read enough to get here.',
        'Take ladle': 'gus: Whoever holds it stirs. Let me see you stir.', 'Use ladle': (s) => (s.gotLadle ? 'I look for something that is stuck.' : STIR),
        'Use pot': (s) => (s.gotLadle ? 'I stir with a finger. It is hot. That is what there is to say about it.' : STIR), 'Use ladle pot': 'I have stirred. It is quite stirred.',
        'Take pot': 'gus: Bowl?', 'Open pot': 'It is open. It looks at me.',
        'Use ladle locker': (s) => (s.opened ? 'It is open.' : [{ act: 'Gather', for: 1.4 }, '!clunk', 'It gives, with a noise like a bell in a bucket.', { opened: true, lose: 'ladle', get: ['oldcoat', 'note'] }, '!ui_find', 'There is a grey coat in it, folded as one folds a flag. In the collar somebody has sewn “HOLLIS”.', 'There is a piece of paper in the pocket.', 'The ladle has gone down behind the lockers. I hear it for quite a while.']),
        'Open locker': (s) => (s.opened ? 'It is open, and it is empty.' : ['I pull. It says something in tin, and stays shut.', 'It wants something long behind it.']),
        'Give oldcoat dot': (s) => (!s.told ? 'dot: Put it back, till somebody asks me for grey. I do not cut for nothing.' : ['She looks into the collar.', 'dot: Yes. That is the one.', { act: 'Gather', by: 'dot', for: 1.6 }, { lose: 'oldcoat', get: 'grey', grey: true }, '!craft', 'It makes a great many ribbons. She keeps the bit with the name for last, and then she cuts that, too.', 'dot: There. Nothing is wasted.']),
        'Give oldcoat merriman': 'merriman: Oh, that old thing! To Dot, dear, to Dot.', 'Give oldcoat gus': 'gus: He used to stir very well.', 'Give oldcoat lorn': 'lorn: He came down here every evening, at the end. He stood just there.', 'Use oldcoat': 'I hold it up against myself. It would fit me. They all would.',
        'Give note merriman': 'I would not. I do not think that she would even be cross.', 'Give note dot': 'dot: Paper is not mine.', 'Give note wilf': 'He reads it twice. “It does not say where she is,” he says.', 'Give note etta': 'etta: I know that hand. That is how one writes when one is standing up.', 'Give note lorn': 'He reads it, and gives it back to me folded smaller.',
        'Give card posy': 'posy: How well they have organised it!', 'Give card bram': 'bram: Green looks all right.', 'Give card wilf': 'wilf: I have not got my glasses. She has them.', 'Give card etta': 'etta: I have not got my glasses. He has them.',
        ...RIBBON('blue'), ...RIBBON('green'), ...RIBBON('grey'),
        'Give blue lorn': 'lorn: Not here. That door is on the other side.', 'Give green lorn': 'lorn: Not here. That door is on the other side.', 'Give grey lorn': 'He takes a step back. There is not much quay behind him.',
        'Give grey merriman': 'merriman: On me? Dear, what a thing to say.', 'Give blue merriman': 'merriman: I do not need one. I am staff.', 'Give green merriman': 'merriman: I do not need one. I am staff.', 'Give grey dot': 'dot: I cut it. I do not wear it.', 'Give grey gus': 'He looks at it, and then he stirs for a long time.',
        'Give blue double': 'double: I have nothing to ask. You have. You should have the green one.', 'Give grey double': 'double: I only ever say what you say.', 'Give green double': 'double: What is my question? You have not given me one.',
        'Use blue ferry': 'It is the wrong colour, says the notice.', 'Use green ferry': 'It is the wrong colour, says the notice.', 'Use grey ferry': 'I hold it in my hand. The rope gives a little jerk. I put the ribbon away.',
        'Use bunk': (s) => (!s.hired ? 'It has my name on it. I shall have to ask about that.' : evening(s) ? NIGHT(s) : s.day2 ? 'I have only just got up. I do not feel as if I had.' : 'It is the middle of the morning, and there are people waiting.'),
    },
    // ---------- and when nothing does ----------
    no: {
        Give: 'They look at it, and then at my coat. It is not what the coat is for.', nobody: 'It does not take it.', Open: 'It is shut, and nobody has said that it should not be.', Take: 'It has its place. Everything here has.', 'Look at': 'It is clean, and it is practical.', 'Talk to': 'It does not answer. It is in good company.',
        Use: 'I do something useful with it. It is what the coat is for.', with: 'They do not go together. Somebody would have thought of it.', had: 'I have it. It is in the pocket of the coat.', 'Walk to': 'Not that way.',
        person: { Open: 'One asks them. It is on the card.', Take: 'I only do ribbons.', Use: 'I put a hand on an arm. It is quite all right, I am told.' },
    },
    way: ['Give letter dot', 'merriman > what', 'dot > grey whose', 'Use pot', 'Use ladle locker', 'Give oldcoat dot', 'posy > ask', 'Give blue posy', 'bram > ask', 'Give green bram', 'wilf > ask other', 'WILF', 'Use bunk', 'etta > ask back other yes', 'ETTA', 'merriman > done'],
    knots: { WILF: (s) => (s.wilf || !s.wq || !s.grey ? null : `Give ${s.wq} wilf`), ETTA: (s) => (s.etta || !s.eq || !s.day2 ? null : `Give ${s.eq} etta`) },
};
