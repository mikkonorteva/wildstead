// MUCH OBLIGED: an island that thanks one, with a cake, a statue and a museum, for what one did on Thursday. It is
// Wednesday: the hall was free. One finds out what it was, from what they have put on show of it, and then goes up the
// mountain and does it. (What the parts of this file are: docs/adventures.md; how they are gone through: engine.js.)
import { duel } from './engine.js';
import { understudy } from './understudy.js';

const wed = (s) => !s.thursday, ready = (s) => s.has.includes('sugar') && s.has.includes('water') && s.has.includes('face');
// A duel of faces: each is answered with the one it deserves, and those are learnt from people.
const FACES = [
    ['~She pulls in both her cheeks, until they meet in the middle. It is the Lemon.', 'I pull the face of somebody who is tasting icing.', 'fSugar'],
    ['~Her eyebrows go up, and over, and do not come back. It is the Great Surprise.', 'I pull the face of a man who had said so all along.', 'fDoc'],
    ['~Her chin rises, and her nose, and all of her rises after it. It is the Duchess.', 'I pull the face of a soufflé, in March.', 'fPym'],
];
const pulling = duel({
    who: 'otti', pairs: FACES, need: 3, knows: (s, i) => !!s[FACES[i][2]],
    poor: ['I pull the face I always have.', 'I put out my tongue.'],
    good: ['otti: Ha! Who taught you that?', 'otti: Oh, that is good. That is quite horrid.'],
    bad: ['otti: I have seen that one on a cushion.', 'otti: Have you begun, dear?'],
    won: ['otti: Stop! Stop, my hip!', 'otti: It is yours. Jaw out. Eyes in. And now think of a bill.', 'I try it. A bird falls off the shed.', '!ui_find', { get: 'face', gotFace: true }, 'otti: Not here! Put it in your pocket. You will be wanting it.'],
    lost: ['otti: No, no. A sour face wants a sweet one. A surprised one wants somebody who knew. And what goes up...', 'otti: Go and look at people, dear. They leave their faces about everywhere.'],
});
const TEAR = (s) => (s.thursday ? 'mayor: One Thursday is enough, thank you.' : ready(s) ? ['mayor: You have the ladle! And the umbrella! And... yes. That is the face. You may stop now.', 'mayor: Ladies and gentlemen! It is Thursday!', '!hedge_move', { thursday: true }, 'He tears off the page. Everybody looks at the mountain. Then everybody remembers something that they have to do indoors.'] : 'mayor: Not yet! On Thursday you had a ladle with something in it, an umbrella with something in it, and that face. I will not have it said that we began too early.');
// Three things at once cure it; one alone only makes him proud of it.
const DOSE = (id, first) => (s) => {
    const n = ['did1', 'did2', 'did3'].filter(k => s[k]).length;
    return [...first, ...(n === 0 ? ['gerald: Thank you. I do not think that it... HIC!', 'One at a time they only make him proud of it.'] : n === 1 ? ['gerald: Oh. Oh, that is quite... hic.', 'That was a smaller one.'] : CURED)];
};
const CURED = ['Nothing happens.', 'It goes on not happening.', 'gerald: Oh.', 'gerald: It has stopped. I have had that since 1704, and it has stopped.', { cured: true }, '!puzzle_done', 'gerald: I am very much obliged.', 'You are welcome.', 'I look down. The square is empty. The banner has been folded. From the hall comes the sound of the ladies’ choir.', 'Nobody saw it at all.', 'Still. They did say thank you.', { end: true }];

const HINTS = [
    [(s) => !s.told, 'I would ask the mayor what it is that you have done. One ought to know, before one says “you are welcome”.'],
    [(s) => !s.remedies, 'There is a gentleman at the foot of the mountain, listening to it. I would ask him what is wrong with it, and then what one does about it.'],
    [(s) => !s.hero && !s.sawPrint, 'They have everything you used, in the museum. I would go and say that it is yours.'],
    [(s) => !s.hero && !s.plaster, 'That is not your footprint. I would ask the sculptor whose it is.'],
    [(s) => !s.hero, 'If the foot does not fit the print, I would see to the print. You have the plaster.'],
    [(s) => !s.tookLadle, 'You are the hero now. I would take the ladle. Heroes do.'],
    [(s) => !s.gotUmbrella && !s.tookDome, 'The lady with the soufflé wants something over it that is quiet. What do they keep under glass in that museum? I would leave that, and take the glass.'],
    [(s) => !s.gotUmbrella, 'That glass would go very nicely over a soufflé.'],
    [(s) => !s.wetted, 'An umbrella the right way up keeps water out. I would think about that, next to the fountain.'],
    [(s) => !s.scooped && !s.certGiven, 'She will not cut the cake for anybody who has not been thanked in writing. The mayor writes.'],
    [(s) => !s.scooped && !s.cut && !s.herald, 'The singer is stuck for a rhyme. I would listen to how people talk. That doctor, now. What was it that his family were?'],
    [(s) => !s.scooped && !s.cut && !s.song, 'Gerald. Herald. I would go and tell the singer.'],
    [(s) => !s.scooped && !s.cut && !s.filled, 'There is an empty line on that certificate, and a singer with the words for it.'],
    [(s) => !s.scooped && !s.cut, 'It is in order now. I would show it to the lady with the cake.'],
    [(s) => !s.scooped, 'She said a spoon. She did not say how large. I would hold out the ladle.'],
    [(s) => !s.gotFace && !(s.fSugar && s.fDoc && s.fPym), 'Ottoline has the face that you need. She pulls against one for it. First I would go and see how the others do theirs: the one with the cake, the one with the chart, the one with the soufflé.'],
    [(s) => !s.gotFace, 'Sour wants sweet. Surprised wants somebody who knew. And what goes up comes down. I would go and pull faces with Ottoline.'],
    [(s) => !s.thursday, 'You have it all. It only wants to be Thursday. There is a calendar in the square.'],
    [() => true, 'Up the mountain, and all three of them, one after the other. I shall watch from the boat.'],
];

export default {
    id: 'obliged', name: 'Much Obliged', mark: 'story.obliged', tune: 'thanks',
    says: 'MUCH OBLIGED. A banner across the beach says THANK YOU. Somebody has begun to clap. You look behind you, but there is nobody there.',
    hour: 17.3, weather: 'clear',   // (it is always then)
    gift: { coins: 120, things: { 'f.bonsai': 1 } },
    end: 'The mayor has left a small tree in the boat, with 120 coins and a card. “For next Thursday. It is in the almanac already.” You count your buttons. There is one more missing.',
    // ---------- the land ----------
    at: [1400, 510],
    land: {
        seed: 6121, high: 1.4, woods: 0.7, rough: 4,
        blobs: [[0, 8, 34, 30], [-44, 6, 30, 28], [-28, -34, 28, 24], [46, 2, 32, 30], [42, -36, 36, 32], [4, 36, 24, 18]],
        from: [2, 36], to: [2, 12],
        hills: [{ at: [42, -37], r: 27, top: 10, high: 11 }],
        flats: [{ x0: -21, z0: -13, x1: 23, z1: 17, h: 2 }, { x0: -62, z0: -6, x1: -25, z1: 20, h: 1 }, { x0: -45, z0: -47, x1: -11, z1: -20, h: 2 }, { x0: -14, z0: 25, x1: 22, z1: 38, h: 1 }, { x0: 29, z0: -7, x1: 64, z1: 19, h: 2 }],
        bare: [[-24, -14, 26, 66], [-66, -8, -20, 44], [-50, -48, -6, -4], [24, -60, 70, 30]],
        ways: [[[2, 12], [-8, 9.8], [-16, 8.8], [-26, 9.6], [-34, 9]], [[-8, 9.8], [-16, 0], [-18, -14], [-22, -24], [-25, -30]], [[2, 12], [12, 10.4], [22, 9], [32, 7], [41, 4], [42, -6]]],
        paved: [[-6, -9, 6, 1]],
        floors: [[-16, -11, 21, 12], [-54, -5, -32, 10], [-40, -44, -14, -26], [32, -5, 58, 10], [34, -46, 50, -24]],
        sands: [[4, 46, 22, 12]],
        groves: [[-40, -50, 9, 3], [-14, -46, 7, 3], [-58, -14, 9, 3], [62, 22, 8, 3]],
    },
    scenery: [
        // the beach
        ['banner', 2, 31, 0, { text: 'THANK YOU' }], ['boatsign', 5.6, 47.4], ['garland', -11, 33, 0, { to: [-2.6, 31] }], ['garland', 6.6, 31, 0, { to: [15, 33] }], ['crates', 15.4, 38, 0.3, { seed: 11 }], ['flowers', -4, 34.6], ['flowers', 8, 34.6], ['bench', -8.6, 39.4, 0.4],
        // the square
        ['house', -13.4, -9, 0, { w: 11, d: 6, h: 4.6, wall: 0xf0dcc4, roof: 0x5f8f86, door: 0xb23a2e, lit: 0, sign: 'TOWN HALL' }], ['house', 18, -9.4, 0, { w: 7.6, d: 5.6, h: 3.4, wall: 0xdfe4d0, roof: 0xb0604a, door: 0x4a6d8c, lit: 0, chimney: true }],
        ['herostatue', 0, -5.4, 0], ['fountain', -10.4, 2.4], ['calendar', 9.6, -7.2, -0.1], ['thankcake', 11, 2.4, -0.12], ['garland', -7.6, -4.6, 0, { to: [7.4, -4.6] }], ['flowers', -3.2, -3.4], ['flowers', 3.2, -3.4], ['crates', 17.6, 0.6, 0.3, { seed: 5 }], ['bench', -15.6, 4.6, 1.2],
        // the museum
        ['museum', -43, -1.4, 0], ['exhibit', -48.6, 0.6, 0, { what: 'ladle', label: 'THE LADLE' }], ['exhibit', -45, 0.6, 0, { what: 'button', label: 'THE BUTTON' }], ['exhibit', -41, 0.6, 0, { what: 'dome', label: 'THE HUSH' }], ['print', -37, 0.8, 0], ['bench', -52.4, 8, 0.6], ['flowers', -33.4, 3.4], ['gnome', -34.8, 5.6, -0.3, { if: (s) => s.posted, wave: true }], ['gnomesign', -33.9, 5.3, -0.3, { if: (s) => s.posted, words: () => ['THE HERO’S', 'COMPANION'] }],
        // the sculptor's yard
        ['house', -37, -43, 0, { w: 9, d: 5.6, h: 3.4, wall: 0xcfc6b4, roof: 0x6a6f7c, door: 0x7a553a, lit: 0 }], ['marble', -31.4, -37.6, 0.2], ['marble', -41.4, -33.4, -0.4, { seed: 9 }], ['herostatue', -26, -38.4, 0.1, { stout: 1.35, rough: true }], ['bucket', -28.4, -33.8], ['bench', -18.6, -34, 0], ['canvases', -34.6, -32.6, 0.3],
        // the foot of the mountain
        ['seismo', 35.6, 0.6], ['teatable', 51, 2.6], ['souffle', 51, 2.6], ['cord', 38.4, -6.6, 0, { to: [45.6, -6.6], text: 'OPEN THURSDAY', if: wed }], ['bench', 57.4, 5, -0.5], ['nameboard', 31.4, 8.6, 0.2, { text: 'GERALD' }], ['crates', 33, -3.6, 0.5, { seed: 7 }],
        // the top of it
        ['crater', 42, -37, 0],
    ],
    // a crowd, which has somewhere else to be on Thursday
    extras: [[-5.4, 7.2, 2.7, false, 3, wed], [-3.2, 8.8, 3.0, false, 8, wed], [6.2, 7.8, -2.8, false, 13, wed], [8, 9.4, -2.9, false, 21, wed], [-7.6, 9.6, 2.6, false, 34, wed], [14.4, 7.4, -2.5, false, 55, wed], [-50.6, 4.2, 2.9, false, 5, wed]],
    // ---------- the places ----------
    places: {
        beach: {
            name: 'the beach', area: [-22, 24, 28, 66], view: { at: [3.6, 41.2], far: 30, up: 0.55, back: 0.84 },
            enter: (s) => !s.came && [{ came: true }, 'THANK YOU.', 'Well. That is nice.', 'What for?'],
            spots: {
                banner: { name: 'the banner', at: [2, 31, 2.4], r: 3.6, h: 1.4, stand: [2, 34.2], look: 'THANK YOU, in letters as tall as my arm. The paint is dry. They have had it ready for some time.', no: { Take: 'lute: Leave it up! It has to be there on Thursday, so that you can have seen it.' } },
                rowboat: { name: 'your rowing boat', at: [5.6, 47.4], r: 0.9, h: 1.4, stand: null, verb: 'Walk to', boat: true, look: 'The boat I came in. There is a small brass plate on it already: “HE CAME IN THIS.” The “HE” has been put in with a pencil.' },
            },
            exits: [{ to: 'square', at: [2, 27.6], goal: [2, 10] }],
        },
        square: {
            name: 'the square', area: [-22, -15, 24, 23.9], view: { at: [0.6, 1], far: 27, up: 0.58, back: 0.82 },
            enter: (s) => (!s.seen ? [{ seen: true }, 'Everybody turns round. Everybody claps.', 'I bow. It seems to be the quickest way.', 'There is a statue. It is holding up a ladle. It is... Is that me?'] : s.thursday && !s.quietSquare && [{ quietSquare: true }, 'There is nobody here. It must be Thursday.']),
            spots: {
                statue: { name: 'the statue', at: [0, -5.4], r: 1.3, h: 5, stand: [0, -1.8], look: 'It is me, in bronze. I am holding up a ladle. In the other hand I have an umbrella, open, and the wrong way up. And I am pulling the most horrible face.', no: { Take: 'I am too heavy.', 'Talk to': 'I tell myself that I look well. I do not answer. I am still pulling that face.', Use: 'I stand the way it stands. Somebody claps.' } },
                fountain: { name: 'the fountain', at: [-10.4, 2.4], r: 1.6, h: 1.6, stand: [-9.6, 5], look: 'Water, going up, and changing its mind.', no: { Use: 'I drink from it. From the right side. That is of no use to anybody.', Take: 'It runs out between my fingers. I should want something to carry it in.' } },
                calendar: { name: 'the calendar', at: [9.6, -7.2], r: 1.2, h: 3, stand: [8.6, -4.8], look: (s) => (s.thursday ? 'THURSDAY. Under it, in small letters: “Hall: the ladies’ choir.”' : 'WEDNESDAY. Under it, in small letters: “Hall: many thanks.” One page further on it is Thursday. One can see it through the paper.') },
                cake: { name: 'the cake', at: [11, 2.4], r: 1.3, h: 2.8, stand: [10, 5], look: (s) => (s.scooped ? 'What is left of a very large cake. The part with me on it is in the ladle.' : 'A cake, taller than the people round it. On the top there is a small person made of sugar. It has a hat on.'), no: { Take: 'bruna: Hands!', Use: 'bruna: One does not use a cake. One waits for it.', Open: 'bruna: It is cut. One does not open a cake.' } },
                hall: { name: 'the town hall', at: [-13.4, -5.8], r: 1.6, h: 3.6, stand: [-13, -4], look: 'There is a list on the door. Wednesday: thanks. Thursday: choir. Friday: “Apologies, if any.”', no: { Open: 'It is set for two hundred. On every plate there is a small flag with my face on it. That face.' } },
            },
            exits: [{ to: 'beach', at: [2, 13.4], goal: [2, 34.6] }, { to: 'museum', at: [-17.4, 10.6], goal: [-34.6, 8.4] }, { to: 'yard', at: [-19.4, -2.6], goal: [-24.6, -29] }, { to: 'slope', name: 'the mountain', at: [20.6, 6.6], goal: [33.6, 6.4] }],
        },
        museum: {
            name: 'the museum', area: [-68, -10, -22.1, 34], view: { at: [-43, 1.8], far: 25, up: 0.5, back: 0.87 },
            enter: (s) => !s.toured && [{ toured: true }, 'It is all about me. There is a coat stand, with a card: “He would have hung it here.”'],
            spots: {
                ladle: { name: 'the Ladle', at: [-48.6, 0.6], r: 0.5, h: 1.5, stand: [-48.4, 2.6], if: (s) => !s.tookLadle, look: 'A ladle, as long as my leg. “With this.” That is all it says on the card.' },
                button: { name: 'the Button', at: [-45, 0.6], r: 0.5, h: 1.5, stand: [-44.8, 2.6], look: '“THE BUTTON. Lost on the way up.” I count mine. I have them all, but for the one that I had missing already.', no: { Take: 'odile: That was lost on Thursday. If you took it now, there would be nothing to find.', Use: 'It would fit. I had better not ask how.' } },
                dome: { name: 'the Hush', at: [-41, 0.6], r: 0.5, h: 1.9, stand: [-40.8, 2.6], if: (s) => !s.tookDome, look: '“THE HUSH THAT FELL.” They have it under a tall glass. I put my ear to it. It is very well kept.', no: { Open: 'odile: It would get out!' } },
                print: { name: 'the Footprint', at: [-37, 0.8], r: 0.8, h: 0.6, stand: [-36.8, 2.8], look: (s) => (s.hero ? 'My footprint. It has even got the stone in it that I have had in my shoe since Port Somewhere.' : '“THE HERO’S FOOTPRINT.” It is a very good footprint. It is a very large footprint.'), no: { Use: (s) => (s.hero ? 'It fits. I made sure of that.' : 'I step into it. There is room in there for my other foot as well.'), Take: 'It is one of the few things that one can only leave.' } },
                norbert: { name: 'the Hero’s Companion', at: [-34.8, 5.6], r: 0.45, h: 1, stand: [-35.2, 7.2], if: (s) => s.posted, verb: 'Talk to', look: 'A garden ornament, on a small plinth. “THE HERO’S COMPANION. Was there the whole time.”', no: { Take: 'gnome: I am an exhibit! One pays to see me!', Open: 'gnome: Not in front of the visitors.', Use: 'gnome: They have dusted me, Pockets. Twice. Do not spoil it.' } },
            },
            exits: [{ to: 'square', at: [-31, 9.6], goal: [-14.6, 9.4] }],
        },
        yard: {
            name: 'the sculptor’s yard', area: [-52, -56, -7, -15.1], view: { at: [-27.4, -34.6], far: 25, up: 0.52, back: 0.86 },
            spots: {
                next: { name: 'the new statue', at: [-26, -38.4], r: 1.3, h: 4.4, stand: [-25.6, -35.4], look: 'It is me again. I am a good deal wider. The face is the same.', no: { 'Talk to': 'I tell myself to eat less cake. It is a little late for one of us.', Take: 'hedda: He is not dry.' } },
                marble: { name: 'the marble', at: [-31.4, -37.6], r: 1.4, h: 1.8, stand: [-31, -35], look: 'On one of the blocks it says, in chalk: “IN HERE SOMEWHERE”.', no: { Open: 'hedda: That is what I do all day.' } },
                sacks: { name: 'the drawings', at: [-34.6, -32.6], r: 0.9, h: 0.8, stand: [-34, -30.8], look: 'Me, from the left. Me, from the right. Me, running. Me, being sorry. “We did not use that one”, says a note.' },
            },
            exits: [{ to: 'square', at: [-22.6, -26.4], goal: [-16.4, 0.4] }],
        },
        slope: {
            name: 'the foot of the mountain', area: [24.1, -12, 72, 32], view: { at: [44.6, -1.6], far: 27, up: 0.5, back: 0.87 },
            enter: (s) => !s.shook && [{ shook: true }, 'The ground jumps. A small stone rolls past, and stops, and seems embarrassed.'],
            spots: {
                gauge: { name: 'the instrument', at: [35.6, 0.6], r: 1, h: 1.6, stand: [35.8, 2.6], look: 'A pen, writing on a drum. It draws a straight line, and then it goes: hic.', no: { Use: 'I jump. It writes me down.', Take: 'doc: He would think that I had stopped listening.' } },
                souffle: { name: 'the soufflé', at: [51, 2.6, 0.7], r: 0.6, h: 1.4, stand: [50.8, 4.6], look: (s) => (s.gotUmbrella ? 'It stands under the glass, and is admired. I think that it has grown.' : 'It is under an umbrella, and it is higher than its dish by a hand. It trembles a little. So does she.'), no: { Take: 'tansy: Do not even LOOK at it quickly.', Open: 'tansy: One never opens a soufflé!', 'Talk to': 'I tell it that it is doing very well. It rises by a hair.' } },
                rope: { name: 'the red rope', at: [42, -6.6], r: 1.6, h: 1.2, stand: [42, -4.6], if: wed, look: '“OPEN THURSDAY.” Behind it a path goes up to the top. It has been swept.', no: { Open: 'doc: On Thursday! There has to be some order in a catastrophe.', Use: 'doc: On Thursday!', Take: 'It is all that there is between me and Thursday.' } },
            },
            exits: [{ to: 'square', at: [30.4, 6.8], goal: [17.6, 7] }, { to: 'rim', name: 'the top', at: [42, -7.4], carry: [42, -28.4], if: (s) => s.thursday }],
        },
        rim: {
            name: 'the top', area: [12, -66, 72, -12.1], open: (s) => s.thursday, back: [42, -3.6], view: { at: [42, -34], far: 24, up: 0.62, back: 0.78, y: 1.4 },
            enter: (s) => !s.up && [{ up: true }, 'On the way up a button comes off my coat. It rolls away down the mountain, towards the museum.', 'I had better not think about that.', 'gerald: Hic.', '!explosion', 'The whole island goes up a little, and comes down again.'],
            spots: {
                gerald: { name: 'Gerald', at: [42, -36, 2], r: 3.4, h: 2.4, stand: [42, -29.6], verb: 'Talk to', look: 'A mountain with its mouth open. It looks as people do who are holding their breath, and know that it will not help.', no: { Take: 'I would not know where to begin.', Open: 'He is open. That is half the trouble.' } },
                outlook: { name: 'the view', at: [32.6, -29, 1], r: 1.2, h: 1.6, stand: [34, -28], look: (s) => 'One can see it all from here: the banner, the statue, the cake. Everybody is indoors. I can hear them tuning up.' + (s.cured ? '' : '') },
            },
            exits: [{ to: 'slope', name: 'the way down', at: [48.4, -27.4], carry: [42, -3.4] }],
        },
    },
    voices: { gerald: { at: [42, -36], h: 4.6, color: '#ffb070', voice: { hz: 62, rate: 17 } }, gnome: { at: [-34.8, 5.6], h: 1.3, color: '#ffb39a', voice: { hz: 420 } } },
    from: { posted: 'home.gnome' },
    // ---------- the people ----------
    people: {
        double: understudy({ at: [11.4, 40.6], yaw: -0.3, hints: HINTS, parts: ['I have not done that yet.', 'That is nice. What for?', 'I had better not think about that.'] }),
        lute: {
            name: 'the ballad singer', at: [-5.4, 41], yaw: 0.3, voice: { hz: 188, rate: 28 }, color: '#a8e0a0', look: { hair: 2, hairColor: 3, top: 2, topColor: 4, bottom: 0, bottomColor: 8, shoes: 1, shoeColor: 2, sole: 0, acc: 1, accColor: 3, skin: 1, lashes: 0 },
            seen: 'He has a pencil behind his ear, and another in his mouth, and is looking for a pencil.',
            declines: 'Does it rhyme with anything? Then I cannot use it.',
            talk: {
                hello: (s) => (s.song ? 'lute: “...and like a HERALD!” I sing it all day. I sing it to the fish.' : s.metLute ? 'lute: How was the weather? I have thirty-nine verses about it. I should like to get it right.' : ['lute: “’Twas Thursday morning, cold and grey...” Was it grey?', 'I could not say.', 'lute: Too moved to speak. I will put that in.', { metLute: true }]),
                lines: [
                    ['song', 'Is that song about me?', ['lute: Forty verses! Thirty-nine of them are about the weather. The last is what you did.', 'And what did I do?', 'lute: Nobody has told me! They only said that it had to be long.']],
                    ['stuck', 'Are you stuck?', ['lute: “And up the hill went hero mine, to have a word with Gerald...” And there it stops. Nothing rhymes with Gerald. I have been here since the spring.', { stuck: true }], (s) => !s.song],
                    ['barrel', 'What about “barrelled”?', 'lute: I am not that kind of singer.', (s) => s.stuck && !s.song],
                    ['herald', 'Herald.', ['lute: Herald. Gerald. HERALD!', 'lute: “With ladle high, and brolly low, and horrid as a herald!” Oh, that is it. That is the whole of it!', '!puzzle_step', { song: true }, 'lute: If there is anything you want written, bring it here, while it lasts.'], (s) => s.stuck && s.herald && !s.song],
                ],
                leave: 'I will let you rhyme.', bye: 'lute: With what?',
            },
        },
        mayor: {
            name: 'the mayor', at: [4.6, -2], yaw: 0.2, voice: { hz: 148, rate: 34 }, color: '#ffd27a', look: { hair: 1, hairColor: 4, top: 4, topColor: 0, bottom: 0, bottomColor: 8, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 0, skin: 0, lashes: 0 },
            seen: 'He has a chain round his neck, a speech in each pocket, and tears in his eyes. He has had them there since breakfast.',
            declines: 'For me? But it is we who thank you! Put it away, or I shall begin again.',
            talk: {
                hello: (s) => (s.thursday ? 'mayor: Are you still here? It is Thursday! I am late for the choir. I am the second alto.' : s.metMayor ? 'mayor: Our hero! Ladies and gentlemen, our hero again!' : ['mayor: There you are! The very person! Ladies and gentlemen!', 'People clap. I look behind me.', 'mayor: What you did for us on Thursday! We shall never forget it!', { metMayor: true }]),
                lines: [
                    ['what', 'What did I do on Thursday?', ['mayor: So modest! You went up the mountain, and you saved us all from Gerald.', 'What day is it today?', 'mayor: Wednesday.', { told: true }], wed],
                    ['why', 'Then it has not happened yet!', ['mayor: The hall was free today. Tomorrow it is the ladies’ choir, and one does not move the ladies’ choir.', 'mayor: You have been in the almanac for two hundred years. “Thursday: a stranger, one button short.” We felt quite safe in ordering the cake.', { why: true }], (s) => s.told && !s.thursday],
                    ['if', 'And if I do not do it?', ['mayor: But you did! Look at the statue! It is bronze. One cannot argue with bronze.'], (s) => s.why && !s.thursday],
                    ['how', 'How did I do it?', ['mayor: How should I know? I was in the choir.', 'mayor: You had the ladle, and there was something in it. You had the umbrella, and there was something in that. And you had that face.'], (s) => s.told && !s.thursday],
                    ['cert', 'Could I have the thanks in writing?', ['mayor: The certificate! Of course! “To our hero, who on Thursday...” And then there is a line.', 'mayor: That is for the singer. He does the words. I only do the gratitude.', '!ui_find', { get: 'cert', certGiven: true }], (s) => s.told && !s.certGiven && !s.thursday],
                    ['open', 'When does the mountain open?', ['mayor: On Thursday. I tear off the page myself, as soon as you have what you had.'], (s) => s.told && !s.thursday],
                ],
                leave: 'You are welcome, I suppose.', bye: (s) => (s.thursday ? 'mayor: La la la la LA!' : 'mayor: Three cheers! No? Two, then. We will keep one.'),
            },
        },
        bruna: {
            name: 'the confectioner', at: [13.6, 4], yaw: -0.4, voice: { hz: 224, rate: 27 }, color: '#ffb0c8', look: { hair: 4, hairColor: 2, top: 0, topColor: 7, bottom: 1, bottomColor: 0, shoes: 0, shoeColor: 0, sole: 0, acc: 1, accColor: 7, skin: 2, lashes: 1 },
            seen: 'She is standing in front of the cake with her arms folded. The cake looks quite safe.',
            declines: 'Is it sugar? Then I do not want it near my cake.',
            talk: {
                hello: (s) => (s.scooped ? 'bruna: I made you out of sugar, and you ate yourself. I have seen everything now.' : s.metBruna ? 'bruna: Hands where I can see them.' : ['bruna: Hands where I can see them.', 'It is my cake.', 'bruna: That is what the mayor said, and the mayor’s wife, and the horse.', { metBruna: true }]),
                lines: [
                    ['cake', 'May I have some of the cake?', ['bruna: It is for the one who has been thanked. Have you been thanked?', 'I have hardly been anything else.', 'bruna: In writing?', { wantsCert: true }], (s) => !s.cut],
                    ['spoon', 'And now may I have some?', ['bruna: Hold out your spoon.'], (s) => s.cut && !s.scooped],
                    ['taste', 'Is it very sweet?', ['bruna: I ran out of flour on Monday. I was not going to stop because of flour.', 'She tastes the icing. Her eyes shut, and her whole face goes home.', { fSugar: true }]],
                    ['top', 'Who is that on the top?', 'bruna: You. I gave you a hat. You looked cold up there.', (s) => !s.scooped],
                ],
                leave: 'I am only looking.', bye: 'bruna: So was the horse.',
            },
        },
        odile: {
            name: 'the keeper of the museum', at: [-42.9, 3.2], yaw: 0, voice: { hz: 212, rate: 30 }, color: '#a6cff5', look: { hair: 6, hairColor: 0, top: 4, topColor: 3, bottom: 1, bottomColor: 8, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 0, skin: 0, lashes: 1 },
            seen: 'White gloves, and a bunch of keys. There are no doors here. She must like the sound.',
            declines: 'Is it from Thursday? Then it belongs here. If it is not from Thursday, I am afraid that it never happened.',
            talk: {
                hello: (s) => (s.hero ? 'odile: Our hero! You have stood on our floor! We shall have to rope that off.' : s.metOdile ? 'odile: Please do not touch anything. Not even if you have touched it.' : ['odile: Welcome to the Museum of Thursday. Four things, one bench, and a coat stand.', { metOdile: true }]),
                lines: [
                    ['what', 'What is all this?', ['odile: It is everything that was there. The Ladle. The Footprint. The Button, lost on the way up. And the Hush.', 'The Hush?', 'odile: It fell, afterwards. We caught it.', { tour: true }]],
                    ['mine', 'But these things are mine!', ['odile: So people say. They belong to the hero, and one knows the hero by the Footprint. If you would step this way?', 'I step into it. There is room in there for my other foot, and for lunch.', 'odile: I thought as much.', { sawPrint: true }], (s) => s.tour && !s.hero],
                    ['button', 'I have a button missing.', ['odile: That is careless of you. Where did you lose it?', 'I do not know yet.', 'odile: It says here: “On the way up.”']],
                    ['now', 'So may I take my things?', ['odile: They are yours! They have always been going to be yours!', 'odile: But do bring them back when you have finished. We open on Friday.'], (s) => s.hero && !(s.tookLadle && s.tookDome)],
                ],
                leave: 'I will look round.', bye: 'odile: You have already been. You were very moved.',
            },
        },
        hedda: {
            name: 'the sculptor', at: [-28.6, -36], yaw: 0.3, voice: { hz: 164, rate: 25 }, color: '#e8d6b0', look: { hair: 3, hairColor: 1, top: 1, topColor: 7, bottom: 0, bottomColor: 7, shoes: 2, shoeColor: 3, sole: 5, acc: 2, accColor: 7, skin: 3, lashes: 1 },
            seen: 'She is white from top to toe. When she stands still, one has to look for her.',
            declines: 'Hold it a little higher. No. I would only have to carve it.',
            talk: {
                hello: (s) => (s.metHedda ? 'hedda: Stand still. No. The way you stood.' : ['hedda: Do not move!', 'I do not move.', 'hedda: No. You did it better on Thursday.', { metHedda: true }]),
                lines: [
                    ['like', 'That statue does not look like me.', ['hedda: You were moving.', 'When?', 'hedda: Tomorrow.']],
                    ['face', 'What is that face I am pulling?', ['hedda: It is not yours. Nobody could tell me what you had looked like, so I took the best one on the island.', 'hedda: She sits over there. She can hold it for an hour. We had to turn the cows round.', { sawFace: true }]],
                    ['foot', 'Whose foot is that in the museum?', ['hedda: Mine. They wanted it by noon, and you were not here yet.', 'Could it be done again?', 'hedda: With the right foot in it? One pours it in, and steps, and thinks of something sad. Take a bag, I have plenty.', '!ui_find', { get: 'plaster', plaster: true }], (s) => s.sawPrint && !s.plaster],
                    ['next', 'What are you working on?', 'hedda: “Thursday, the First Anniversary.” You have put on a little weight. It suits you.'],
                ],
                leave: 'I will be going.', bye: 'hedda: That! That is how you went!',
            },
        },
        otti: {
            name: 'old Ottoline', at: [-18.6, -33.9], yaw: 0, sits: true, voice: { hz: 176, rate: 22 }, color: '#e6b4f0', look: { hair: 6, hairColor: 4, top: 3, topColor: 9, bottom: 1, bottomColor: 9, shoes: 0, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 1, lashes: 1 },
            seen: 'A small old lady with a kind, soft face. It is having a rest.',
            declines: 'I have no use for things, dear. I have this.',
            talk: {
                hello: (s) => (s.duel ? 'otti: Well? I am still holding this one.' : s.gotFace ? 'otti: Have you got it safe? It is not to be left where children can find it.' : s.metOtti ? 'otti: Come where I can see what you have got.' : ['otti: Come closer, dear. I want to see what you have got for a face.', 'She looks for some time.', 'otti: Well. It is somewhere to begin.', { metOtti: true }]),
                lines: (s) => (s.duel ? pulling.lines(s) : [
                    ['face', 'Is that your face on the statue?', ['otti: The Statue? That one is yours. I am only keeping it warm. But nobody gets it for nothing.', 'otti: You pull against me. Three good ones, and you may have it. A face is answered with the face that it deserves.', { rules: true }], (o) => !o.gotFace],
                    ['begin', 'Then I will pull faces with you.', (o) => ['otti: Sit up straight. Mind your teeth.', ...pulling.begin(o)], (o) => o.rules && !o.gotFace],
                    ['where', 'Where does one learn such faces?', ['otti: From people. They do not know that they are doing it. Ask them about what they love, and then look quickly.'], (o) => o.rules && !o.gotFace],
                    ['fright', 'Would it frighten a mountain?', 'otti: It frightened my husband for sixty years, and he was a mountain guide.'],
                ]),
                held: (s) => !!s.duel,
                leave: 'I will go and practise.', bye: 'otti: Not on the horse, dear.',
            },
        },
        doc: {
            name: 'the mountain doctor', at: [37.4, 2.4], yaw: -0.4, voice: { hz: 136, rate: 31 }, color: '#9fe0d6', look: { hair: 5, hairColor: 4, top: 4, topColor: 7, bottom: 0, bottomColor: 3, shoes: 1, shoeColor: 3, sole: 0, acc: 0, accColor: 0, skin: 4, lashes: 0 },
            seen: 'He has one ear on the ground. When he gets up, the other one is clean.',
            declines: 'Is it a measurement? No? Then it is only a thing.',
            talk: {
                hello: (s) => (s.metDoc ? 'doc: Ssh! Six... seven... There! He is as regular as a clock, poor fellow.' : ['doc: Ssh! Five... six... seven... There! Did you feel that?', 'My teeth felt it.', { metDoc: true }]),
                lines: [
                    ['wrong', 'What is wrong with the mountain?', ['doc: They all said: an eruption! A catastrophe! I have listened to him for thirty years, and I know what it is.', 'doc: He has the hiccups.', { hiccups: true }]],
                    ['cure', 'What does one do about hiccups?', ['doc: Science knows nothing. But my mother knew three things. A spoonful of sugar. Water, from the wrong side. And a good fright.', 'doc: All three, she said, and one after the other! One at a time, they only make him proud of it.', { remedies: true }], (s) => s.hiccups],
                    ['herald', 'Are you never wrong?', ['doc: In my family we have been heralds of doom for seven generations. A herald is wrong every day but one.', { herald: true }]],
                    ['laugh', 'What did they say, when you told them?', ['doc: They laughed. I said that the teapot would come off the shelf at four minutes past nine. And at four minutes past nine...', 'He does not go on. He only looks at me. It is the face of a man who had said so all along.', { fDoc: true }], (s) => s.hiccups],
                    ['name', 'Why is he called Gerald?', 'doc: It is what he says when he rolls over. It takes him about a week.'],
                ],
                leave: 'I will let you listen.', bye: 'doc: To him? He never says anything new.',
            },
        },
        tansy: {
            name: 'the lady with the soufflé', at: [53, 3.2], yaw: -0.5, voice: { hz: 268, rate: 25 }, color: '#ffd0a0', look: { hair: 3, hairColor: 2, top: 3, topColor: 1, bottom: 3, bottomColor: 1, shoes: 0, shoeColor: 2, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 1 },
            seen: 'She breathes in through her nose, and lets it out behind her, so as not to trouble the soufflé.',
            declines: 'Not near the soufflé, please. Not near anything. Could you hold it in the next field?',
            talk: {
                hello: (s) => (s.gotUmbrella ? 'tansy: Look at it! One can talk in front of it now! Hello! HELLO!' : s.metTansy ? 'tansy: Softly.' : ['tansy: Softly! On the outsides of your feet!', { metTansy: true }]),
                lines: [
                    ['what', 'What is under the umbrella?', ['tansy: A soufflé. It has been rising since Sunday. It is for the dinner.', 'tansy: And he throws ash on it! Every seven seconds! One flake, and it is an omelette.', { sawSouffle: true }], (s) => !s.gotUmbrella],
                    ['umbrella', 'Could I have the umbrella?', ['tansy: And who would keep the ash off? It would have to be something that lets the light in. And it must be quiet. It cannot bear a noise.', { wantsDome: true }], (s) => s.sawSouffle && !s.gotUmbrella],
                    ['fallen', 'Has it ever fallen?', ['tansy: Once. In March.', 'Her face shows me how it went. Up, and up, and up. Then a small pause. Then all of it, at once.', { fPym: true }]],
                    ['here', 'Why do you bake it next to a volcano?', 'tansy: It is the only oven on the island that is large enough.'],
                ],
                leave: 'I will go away slowly.', bye: 'tansy: Thank you. Mind the grass, it squeaks.',
            },
        },
    },
    // ---------- what one can carry ----------
    things: {
        plaster: { name: 'the bag of plaster', look: '“PLASTER, for feet and faces. Do not think of anything funny until dry.”', icon: '<path d="M12 13h24l3 27H9z" fill="#e8e2d4"/><path d="M12 13c4-5 20-5 24 0l-3 4H15z" fill="#cfc7b4"/><path d="M19 24c0-3 4-4 5-1s-1 9-3 9-2-5-2-8z" fill="#a89f8c"/><circle cx="27" cy="25" r="1.4" fill="#a89f8c"/><circle cx="29" cy="28" r="1.2" fill="#a89f8c"/>' },
        cert: { name: (s) => (s.filled ? 'the certificate, filled in' : 'the certificate'), look: (s) => (s.filled ? '“To our hero, who on Thursday, with ladle high, and brolly low, and horrid as a herald, did.” It is signed, and it rhymes.' : '“To our hero, who on Thursday...” And then comes an empty line. It is quite a short one.'), icon: '<rect x="8" y="9" width="32" height="27" fill="#f7efd2"/><rect x="11" y="12" width="26" height="21" fill="none" stroke="#c9a24a" stroke-width="1.5"/><path d="M15 18h18M15 23h18M15 28h9" stroke="#6b6257" stroke-width="1.8"/><circle cx="33" cy="33" r="5" fill="#b23a2e"/><path d="M30 37l-2 7 5-3 5 3-2-7z" fill="#b23a2e"/>' },
        ladle: { name: 'the Ladle', look: 'It is as long as my leg. It has held something once, or it is going to.', icon: '<path d="M38 7L22 30" stroke="#b9c4ca" stroke-width="4" stroke-linecap="round"/><path d="M7 30h20c0 9-4 13-10 13S7 39 7 30z" fill="#c9d2d8"/><ellipse cx="17" cy="30" rx="10" ry="3" fill="#87929a"/>' },
        sugar: { name: 'the ladle, full of sugar', look: 'Two and a half tiers of icing, and a small person in a hat, who looks surprised.', icon: '<path d="M38 7L22 30" stroke="#b9c4ca" stroke-width="4" stroke-linecap="round"/><path d="M7 30h20c0 9-4 13-10 13S7 39 7 30z" fill="#c9d2d8"/><path d="M7 30c1-9 5-6 7-10 4-5 6 3 8 4 3 1 4 3 5 6z" fill="#fff6ee"/><circle cx="13" cy="26" r="1.6" fill="#e58aa0"/><circle cx="20" cy="27" r="1.6" fill="#7fc3b4"/>' },
        dome: { name: 'the glass from the Hush', look: 'A tall glass, with nothing in it. There was nothing in it before, either, but it was a better kind.', icon: '<path d="M12 39V21c0-16 24-16 24 0v18z" fill="#cfeaf0" opacity=".75"/><path d="M16 35V22c0-6 3-9 6-10" stroke="#fff" stroke-width="2" fill="none"/><circle cx="24" cy="7" r="2.6" fill="#d9a441"/><rect x="9" y="38" width="30" height="4" fill="#6b4a34"/>' },
        umbrella: { name: 'the umbrella', look: 'A blue umbrella, grey with ash on the top. Underneath it is as clean as a Sunday.', icon: '<path d="M6 25C8 8 40 8 42 25c-4-4-8-4-12 0-4-4-8-4-12 0-4-4-8-4-12 0z" fill="#4a6d9c"/><path d="M24 11v27c0 5 7 5 7 0" stroke="#6b4a34" stroke-width="2.4" fill="none"/>' },
        water: { name: 'the umbrella, full of water', look: 'It holds a good deal, the wrong way up. I must remember not to be rained on.', icon: '<path d="M6 21c2 17 34 17 36 0z" fill="#4a6d9c"/><path d="M8 21h32c-1 4-4 5-7 4-3 3-7 3-9 0-3 3-6 3-9 0-3 1-6 0-7-4z" fill="#7fd0ea"/><path d="M24 36v-27c0-5 7-5 7 0" stroke="#6b4a34" stroke-width="2.4" fill="none"/>' },
        face: { name: 'the Face', look: 'I look at it in a spoon. I put it away again. My hands are shaking.', icon: '<circle cx="24" cy="24" r="17" fill="#f0c9a4"/><path d="M12 15l9 4M36 12l-8 5" stroke="#5a3a28" stroke-width="2.6"/><circle cx="17" cy="22" r="4.2" fill="#fff"/><circle cx="19" cy="22" r="1.7" fill="#22242c"/><path d="M27 21h8" stroke="#22242c" stroke-width="2.4"/><path d="M13 31c6-5 16-5 22 1-3 8-19 8-22-1z" fill="#5a1f28"/><path d="M22 34c0 9 8 9 8 1z" fill="#e0566a"/>' },
    },
    // ---------- what follows from what ----------
    does: {
        'Talk to norbert': (s) => (s.metCompanion ? 'gnome: I tell them that I held the ladle. You do not mind, Pockets?' : [{ metCompanion: true }, 'gnome: I was with you the whole time, Pockets! It says so on the card!', 'I do not remember that.', 'gnome: Neither do I! But they gave me a plinth.']),
        // the museum
        'Take ladle': (s) => (s.hero ? ['odile: Do sign the book. And the other book.', '!pick_stone', { get: 'ladle', tookLadle: true }, 'I have it. It is a very good ladle. I hold it up. Somebody claps.'] : 'odile: Do not touch! That was used by the hero!'),
        'Take dome': (s) => (s.hero ? ['I lift off the glass. The Hush goes out past me, and down to the square, and for a moment nobody is grateful.', { get: 'dome', tookDome: true }, 'odile: It will come back. It has to be here on Thursday.'] : 'odile: Do not touch! There is only the one Hush!'),
        'Use plaster print': (s) => (s.hero ? 'It is quite good enough.' : ['I pour it in, and I step in it, and I think of something sad. It is colder than one would expect.', '!step_earth', { lose: 'plaster', hero: true }, 'odile: What are you doing to the... Oh.', 'odile: It fits. It fits to the toe! Then it was you! It was you all the time!', 'odile: Do forgive me. Please take whatever is yours.']),
        'Use plaster next': 'hedda: He is quite wide enough.', 'Use plaster gerald': 'It would never go round.', 'Give plaster odile': 'odile: What is one to do with that? No, do not tell me. I shall look at the ceiling.',
        // the sugar
        'Give cert lute': (s) => (s.filled ? 'lute: It is finished! One does not touch it now. That is what finished means.' : s.song ? ['lute: Give it here! A short line, but I can write small.', 'He goes on round the edge, and a little way over the back.', '!ui_click', { filled: true }, 'lute: There. Now it is true, and it rhymes. That happens about once.'] : 'lute: I cannot fill in an ending that I have not got. Find me something that goes with Gerald.'),
        'Give cert bruna': (s) => (s.cut ? 'bruna: I have seen it. Hold out your spoon.' : s.filled ? ['bruna: “...and horrid as a herald, did.” Signed. Stamped. That is in order.', { cut: true, lose: 'cert' }, 'bruna: Well, then. Hold out your spoon.'] : 'bruna: “Who on Thursday...” And then there is nothing. I cannot cut a cake for nothing.'),
        'Give cert mayor': 'mayor: No, no! From me, to you! Shall I read it out again?', 'Give cert odile': 'odile: We have that one already. Behind glass. Yours is the one before it.', 'Give cert doc': 'doc: They never gave me one. And I was right about the teapot.',
        'Use ladle cake': (s) => (s.cut ? ['bruna: That is not a spoon. That is a boat.', 'bruna: But I did say it.', '!dig_earth', { lose: 'ladle', get: 'sugar', scooped: true }, 'It takes the top of the cake, and most of the middle, and me.'] : 'bruna: Put that down! It is larger than my head!'),
        'Give ladle bruna': (s) => (s.cut ? ['bruna: That is not a spoon. That is a boat.', 'bruna: But I did say it.', '!dig_earth', { lose: 'ladle', get: 'sugar', scooped: true }, 'It takes the top of the cake, and most of the middle, and me.'] : 'bruna: Put that down! It is larger than my head!'),
        'Use ladle statue': 'We compare ladles. They are the same ladle.', 'Use ladle fountain': 'I could carry a little water in it. But then where would the sugar go?', 'Use ladle gerald': 'gerald: Is there nothing in it? Hic.',
        'Give sugar bruna': 'bruna: I do not take cakes back. Not even in one piece.', 'Give sugar doc': 'doc: Not me! Him! And do not do it by halves.', 'Use sugar fountain': 'Then I should have lemonade, and no lemon.', 'Give sugar norbert': 'gnome: I am not to be fed. It is on the card.',
        // the water
        'Give dome tansy': (s) => (s.gotUmbrella ? 'tansy: One is perfect.' : ['tansy: Oh. Oh, that is just what it... Slowly. Slowly! Down. There.', '!plate_click', { lose: 'dome', get: 'umbrella', gotUmbrella: true }, 'It is quiet in there. One can see the soufflé relax.', 'tansy: Take the umbrella. It was only ever an umbrella.']),
        'Use dome souffle': 'tansy: Give it to me. My hands know it.', 'Give dome odile': 'odile: Without the Hush? That is only a glass.', 'Use dome gerald': 'It would have to be larger. And he would only steam it up.',
        'Use umbrella fountain': ['I open it, turn it over, and hold it under. The wrong side of an umbrella turns out to hold about a bath.', '!splash', { lose: 'umbrella', get: 'water', wetted: true }, 'Somebody claps. They know this part.'],
        'Give umbrella tansy': 'tansy: No, no. It has the glass now. It would think that it was going to rain.', 'Use umbrella gerald': 'gerald: Is it going to rain? Hic.', 'Use umbrella statue': 'I hold it the way the statue does. So that is how one does it. I wondered.',
        'Use water souffle': 'tansy: NO!', 'Give water doc': 'doc: From the wrong side! You have understood it perfectly.', 'Use water fountain': 'I pour some back. It seems only fair.',
        // the face
        'Use face statue': 'We look at each other. It is the first time that I have seen a statue give way.', 'Give face mayor': 'mayor: Yes! That is the... Oh. Oh dear. I must sit down.', 'Give face bruna': 'The icing slides a little on the cake.', 'Give face odile': 'odile: That is the one. Could you come and do it on Friday, between ten and four?', 'Give face hedda': 'hedda: Hold it. HOLD it. No, let go, I cannot look.', 'Give face otti': 'otti: Very nice, dear. A little more bill.', 'Give face doc': 'He writes down the time, and his hair.', 'Give face tansy': 'tansy: Turn it round! It can see you!', 'Give face lute': 'lute: Nothing rhymes with that.', 'Use face fountain': 'The water goes down again before it has come up.', 'Use face souffle': 'tansy: If you do that at it, I shall scream, and then where should we be?', 'Give face norbert': 'gnome: I have seen worse. I have seen a cat, from underneath.', 'Use face cake': 'The small person on the top turns its back. I am sure that it was facing this way.', 'Give face double': 'double: I have practised that one. I had to stop. I live alone.',
        // Thursday
        'Take calendar': TEAR, 'Use calendar': TEAR, 'Open calendar': TEAR,
        'Talk to gerald': (s) => (s.metGerald ? ['gerald: It is only a small... HIC! Excuse me.', 'Is there anything that helps?', 'gerald: I hold my breath. That is what the smoke is.'] : [{ metGerald: true }, 'Good morning.', 'gerald: Good... HIC! I am so sorry. Did that go over you?', 'A little.', 'gerald: They all think that I am angry. I am only so embarrassed.']),
        'Use gerald': 'I pat him on the back. It is a long way round, and it does not help.',
        'Use sugar gerald': (s) => [{ lose: 'sugar', did1: true }, 'gerald: Is that for me? With a little person on it? Hic. Thank you.', '!eat', DOSE('did1', [])({ ...s, did1: false })],
        'Use water gerald': (s) => [{ lose: 'water', did2: true }, 'I hold it for him, so that he has to drink from the far side. He gets some of it up his nose. He has a very large nose.', '!splash', DOSE('did2', [])({ ...s, did2: false })],
        'Use face gerald': (s) => [{ lose: 'face', did3: true }, 'I think of a bill. I look down into him, and I pull it.', 'gerald: AAAH!', '!explosion_big', 'I put it away. It does not quite go back in.', DOSE('did3', [])({ ...s, did3: false })],
    },
    // ---------- and when nothing does ----------
    no: {
        Give: 'Nobody there would take it.', nobody: 'It is very obliged to me, but it has no hands.', Open: 'It opens on Thursday.', Take: 'It will be mine on Thursday. I can wait.', 'Look at': 'I am told that I was very fond of it.', 'Talk to': 'It thanks me. No. That was somebody behind it.', Use: 'I do not think that this is how I did it.', with: 'I hold the one against the other. The almanac says nothing about it.', had: 'I have that already.',
        person: { Open: 'They open their arms. I had not meant that.', Take: 'They would come, too. They are that grateful.', Use: 'I shake their hand. They say that they will never wash it.' },
    },
    way: ['mayor > what cert', 'doc > wrong cure herald laugh', 'tansy > what umbrella fallen', 'odile > what mine', 'hedda > foot', 'Use plaster print', 'Take ladle', 'Take dome', 'Give dome tansy', 'Use umbrella fountain', 'lute > stuck herald', 'Give cert lute', 'Give cert bruna', 'Use ladle cake', 'bruna > taste', 'otti > face', 'FACES', 'Take calendar', 'Use sugar gerald', 'Use water gerald', 'Use face gerald'],
    knots: { FACES: (s) => (s.gotFace || !s.rules || !(s.fSugar && s.fDoc && s.fPym) ? null : !s.duel ? 'otti > begin' : 'otti > r' + ((s.duel.n + (s.bout ?? 0)) % FACES.length)) },
};
