// EARLY RELEASE: a dark one (Mikko 27.12.2026: "tänne voisi laittaa jotain todella synkkiä saariakin. seikkailuteemalla …
// jäädä vangiksi ja pitää paeta … räjähteitä ja talojen hajoamisia"). The company has a place for those who are not
// grateful yet. Everybody there is kind. One's boat is taken in for a service, one's name is put in a tin, and every
// evening somebody is released: the white boat goes out full, and is back in ten minutes.
// The place is made up, and so is all that is done in it: it has the marks of no real camp, and is to get none.
// What is never said outright stays unsaid. (What the parts of this file are: docs/adventures.md; the rules: engine.js.)
import { understudy } from './understudy.js';

// ---------- the hours ----------
const isNight = (s) => !!s.night, dark = (s) => s.night && !s.blown, day = (at) => (s) => (s.night ? null : at);
const FIRST = [   // the evening that Tobias goes
    'fairweather: Good night, everybody! And good JOURNEY, Number Twenty!', '!boat_row', 'I hear oars. Somebody is singing, out on the water. It is Tobias. He knows all the words.',
    'Then I do not hear him.', 'I lie and count. After ten minutes the white boat comes back. It sits a good deal higher in the water.', { gone: true }];
const BED = (s) => (s.cell
    ? ['I lie down on the plank. It is as long as I am. I suppose that they measured.', { cell: false, night: false }, '!vault_door', 'fairweather: Good morning! Have we thought it over? Splendid! There is porridge.', { carry: [-44, 9], to: 'hut' }]
    : s.night ? ['I shut my eyes. I keep one ear open.', { night: false }, '!chime', 'A bell. It is morning. It says so on the bell.']
        : ['I lie down in my clothes. Everybody does. The light goes out by itself.', { night: true }, ...(s.gone ? ['The wooden steps of the tower creak. Then the big light comes on.'] : FIRST)]);
const ALONE = ['fairweather: Oh dear. Then you shall have a little peace and quiet, to find out what is the matter with you.', { cell: true }, '!vault_door', { carry: [-44, 44], to: 'cell' }, 'It is very quiet in here. It is the first time today that nobody has asked me how I am.'];
const CAUGHT = (s) => ['tower: THERE you are!', 'The light stops. So do I.', s.caught ? 'tower: We were worried about you. Again.' : 'tower: We were so worried! You might have hurt yourself.', { cell: true, caught: true }, '!vault_door', { carry: [-44, 44], to: 'cell' }, s.caught ? 'I am getting to know this plank.' : 'They have given me a blanket. It is what frightens me most.'];
// ---------- the hole ----------
const DIG = (s) => (!s.night ? 'Not by day. They count the floor at noon.' : [
    ['I lift the end board. Under it there is a hole that somebody has begun, and a heap of earth that somebody has given up on.', '!dig_earth', { dug: 1 }, 'I go on where they left off.'],
    ['!dig_earth', 'I dig until my hands belong to somebody else. “PROPERTY OF THE COMPANY”, says the spoon. I tell it that we all are.', { dug: 2 }],
    ['!dig_earth', 'The spoon knocks on wood. It is a post, as thick as I am. I am under the tower.', 'And it stands on sand.', '!puzzle_step', { dug: 3 }],
    ['It is long enough. If I went on, I should only come out where everybody would say good evening.'],
][Math.min(s.dug ?? 0, 3)]);
const LAY = (s) => (!s.night ? 'Not by day. They count the floor at noon.' : (s.dug ?? 0) < 3 ? 'There is no hole to put it in yet. Not one that leads anywhere.'
    : ['I crawl, and push the lunch tin in front of me. It is the longest lunch of my life.', { lose: 'powder', laid: true }, '!block_wood', 'It stands against the post now, with a string hanging out of it. The string comes all the way back to the hut.']);
const LIGHT = (s) => (!s.laid ? 'It is my only match. It is not for looking at a floor.'
    : !s.night ? 'By day? With everybody singing on top of it?'
        : !s.woken ? 'There are eighteen people asleep along that wall. No. Not one step without them.'
            : !s.harold ? 'And then? The sea is where it has always been, and the only boat has a door in the bottom. Somebody has to see to that first.'
                : ['It is one match. He wanted a candle, the evening he got home.', '!fire_light', { lose: 'match', lit: true }, 'It takes.', 'We walk out, all of us, very quietly, in our socks. One does not run, Pim says. Then Pim runs.',
                    { carry: [2.2, 9.2], to: 'yard' }, 'The big light finds us. All nineteen of us, on the grass.', 'tower: THERE you...', '!explosion_big', { blown: true, boom: [[-15, -9, 5], [-17.5, -6, 3.6], [-9, -14, 4]] },
                    'The tower looks down, as if it had dropped something. Then it goes after it.', { down: true, boom: [[-12, -17, 4], [-21, -4, 4], [-30, -6, 4]] }, 'The white wall lies down on its face, one piece after the other.', 'It is quite still. I look at them all, one after the other.', 'Nobody is smiling. I have never seen anything so beautiful.']);
// ---------- away ----------
const AWAY = (s) => ['harold: Mind the middle. It is nailed, but mind it.', 'We get in. It has never been so full, and it has never been so quiet.',
    s.edda ? 'Edda gets in last. She does not look at the door in the bottom. She puts her foot on it.' : 'Edda does not get in. “Somebody has to be here on Monday,” she says, “for the coats.”',
    s.choice === 'in' ? 'Mr Fairweather sits in the bow, with a blanket round him. After an hour he asks where the boat is going. We do not know. He says that he has never asked before.' : s.choice === 'out' ? 'Mr Fairweather stands on the quay and waves. He waves until we cannot see him. I do not think that he can stop.' : 'Somewhere behind us Mr Fairweather is saying good night to everybody, one after the other. Nobody is there.',
    { aboard: true }, '!boat_row', { away: true, sky: 5.7 }, 'aboard: Ten minutes go by.', '!boat_row', 'aboard: Nobody says anything. Then it is eleven.', 'stern: Twelve.', { end: true }];
// ---------- what my understudy would do ----------
const HINTS = [
    [(s) => s.cell && !s.gotMatch, 'You are in the Quiet Room. Look at the wall. People have had a lot of time in here, and one of them has put something behind a brick.'],
    [(s) => s.cell, 'I would sleep on it. They let one out in the morning. It says PATIENCE on the door.'],
    [(s) => !s.gone, 'I would meet everybody. The man in the good coat is leaving tonight. When you are tired of it all, there is your bunk.'],
    [(s) => !s.coat, 'There is a coat on the washing line in the yard. I would ask Edda about it. By day: she irons.'],
    [(s) => !s.gotSpoon, 'Edda has been here for nine years. I would ask her if there is a way out. She will not say it twice.'],
    [(s) => (s.dug ?? 0) < 3, 'You have a spoon, and there is a loose board under the end bunk. It takes a night. It does not take more than one, if one is not proud of one’s hands.'],
    [(s) => !s.gotMatch, 'There is a match on this island, I am told. It is where nobody goes who does not have to. I would tell Mr Fairweather that I am NOT happy.'],
    [(s) => !s.seenOffice && !(s.gotLetters && s.gotList), 'He keeps everything in his house, over on the other lawn. He sleeps well. But mind the lights at night: they go round, and round, and one can count them.'],
    [(s) => !s.gotLetters, 'There is a mailbag by his desk. I would see for whom it is.'],
    [(s) => !s.gotList, 'His cabinet has a drawer marked FRIDAY. I would look into it.'],
    [(s) => !s.gotPowder, 'Pim lays the charges in the quarry, by day. He would do anything for a letter. So give him his.'],
    [(s) => !s.laid, 'A lunch tin of powder, and a hole under a tower. I am only an understudy, but I would put the one into the other. At night.'],
    [(s) => !s.harold, 'Harold rows the white boat. At night he stands on the quay behind the house. He ought to see that list. He is on it.'],
    [(s) => !s.woken, 'They are asleep. Edda is not, she never is. I would tell her that it is tonight.'],
    [(s) => !s.blown, 'You have a match. The string comes out under the end bunk. I shall be right behind you. I always am.'],
    [() => true, 'The white boat, behind his house. Or what was his house. Over the wall, it is lying down. I shall come with the next one.'],
];

export default {
    id: 'release', name: 'Early Release', mark: 'story.release', tune: 'release', dark: true,
    says: 'EARLY RELEASE. A white wall with flowers painted on it. Somebody is playing a gramophone. This is a darker island than the others.',
    hour: 8.4, moon: 0.5, weather: 'mist', sky: (s) => (s.night ? 0.5 : null),
    gift: { coins: 120, things: { 'f.stove': 1 } },
    // from the moment one has been let in there is no way off but the one that one makes
    held: { if: (s) => s.inside, says: (s) => (s.cell ? 'Home. I think of the way there. It begins on the other side of that door.' : s.blown ? 'Not in my boat. That was never seen again. There is the white one, and there are nineteen of us.' : 'Home. I know the way. It is only that they have put a wall across it, and my boat is still having its little service.'), wakes: (s) => (s.cell ? [-44, 44] : s.choice ? [16, -32] : s.blown ? [3, 10] : [-44, 9]) },
    end: (s) => (s.edda ? 'Nineteen of you, and Edda. She hung her coat on your fence, to dry, and it has your name in it now. A stove has come with the post, and 120 coins. Nobody has written from whom.'
        : 'Nineteen of you. As you rounded the point there was still a light in the yard: she had sat down on the step, to finish her row. A stove has come with the post, and 120 coins. Nobody has written from whom.'),
    // ---------- the land ----------
    at: [1260, 2040],
    land: {
        seed: 9127, high: 1.3, woods: 0.55, rough: 4,
        blobs: [[0, 4, 34, 28], [-44, 4, 31, 28], [44, 2, 29, 28], [-34, -40, 30, 22], [32, -38, 28, 20], [10, -16, 18, 12], [0, 39, 31, 20], [-44, 44, 20, 17]],
        from: [1, 40], to: [1, 27],
        flats: [{ x0: -23, z0: -20, x1: 23, z1: 27, h: 2 }, { x0: -64, z0: -16, x1: -23, z1: 20, h: 2 }, { x0: 23, z0: -16, x1: 62, z1: 20, h: 2 }, { x0: -24, z0: 25, x1: 24, z1: 29, h: 2 }, { x0: -13, z0: 29, x1: 14, z1: 44, h: 1 }, { x0: -56, z0: 34, x1: -32, z1: 53, h: 2 }, { x0: -56, z0: -54, x1: -14, z1: -26, h: 1 }, { x0: 12, z0: -52, x1: 54, z1: -24, h: 1 }],
        bare: [[-23, -20, 23, 60], [-66, -20, -20, 24], [20, -20, 66, 24], [-60, -60, -10, -20], [8, -66, 58, -20], [-58, 30, -30, 56]],
        ways: [[[1, 27], [1, 34]], [[-18, 11], [-26, 11], [-36, 9]], [[18, 11], [26, 11], [36, 8]], [[-28, 6], [-27, -10], [-29, -24], [-34, -32]], [[52, 6], [55, -8], [48, -22], [38, -34], [33, -46]]],
        paved: [[-15, -2, 15, 12], [-5, 26, 8, 30], [20, -55.6, 45, -46]],
        floors: [[-57, -9, -33, 4], [-49, 38, -39, 46], [30, -9, 50, 1], [-20, -16, 20, -12], [-48, -50, -20, -32]],
        quays: [{ x0: 18, z0: -61, x1: 46, z1: -48, h: 1 }],
        sands: [[2, 53, 22, 10], [-34, -40, 15, 9]],
        groves: [[60, 14, 5, 7], [-60, 22, 7, 3], [16, -28, 5, 3], [-4, -30, 4, 6]],
    },
    scenery: [
        // the landing
        ['boatsign', 9.4, 41.4], ['campgate', 1.2, 26, 0], ['campwall', -1.8, 26, 0, { to: [-21, 26], painted: true }], ['campwall', 4.2, 26, 0, { to: [21, 26], painted: true }], ['flowers', -5.4, 28], ['flowers', 7.6, 28], ['lamp', -8.4, 32], ['lamp', 10.4, 32], ['gramophone', 7.4, 35.4, -0.3], ['bench', -8.6, 38, 0.6],
        // the yard
        ['campwall', -21, -17, 0, { to: [-3, -17], falls: 0.9 }], ['campwall', -3, -17, 0, { to: [21, -17] }], ['campwall', -21, 25.4, 0, { to: [-21, 14] }], ['campwall', 21, 25.4, 0, { to: [21, 14] }], ['campwall', -21, 8, 0, { to: [-21, -17], falls: 0.5 }], ['campwall', 21, 8, 0, { to: [21, -17] }],
        ['watchtower', -15, -9], ['campbell', 7.4, -7.4], ['smileboard', -5.2, -8.8, 0.1], ['campstand', 1.4, -8.4], ['campline', 14.2, -1.6, -0.5], ['deadcoat', 14.2, -1.6, -0.5, { if: (s) => s.gone }], ['lamp', -12, 13.6], ['lamp', 13, 16], ['crates', -17.2, 19.4, 0.3, { seed: 11 }], ['barrels', 17, -11.6],
        // the hut
        ['camproom', -45, -3, 0, { w: 23, d: 11, wall: 0x9fb0a6, falls: 0.35 }], ['bunks', -54, -6.6, 0, { n: 3 }], ['bunks', -45, -6.6, 0, { n: 3 }], ['bunks', -36.4, -6.6, 0, { n: 2 }], ['heater', -49.6, -1.4], ['looseboard', -36.4, -2.6], ['smallpicture', -40.6, -8.42], ['bench', -31, 6, 0.6], ['lamp', -29, 13],
        // the director's house
        ['camproom', 40, -4, 0, { w: 19, d: 10, wall: 0xf0dfc0, trim: 0x6f9fb0, falls: 0.7, carpet: true }], ['campdesk', 39, -3.4], ['cabinets', 46.4, -7.6], ['mailbag', 34.4, -6.8, 0.4], ['tinshelf', 32.4, -2, Math.PI / 2], ['directorbed', 47, -1.6], ['whitefence', 26, 14, 0, { to: [39, 14] }], ['whitefence', 43, 14, 0, { to: [58, 14] }], ['flowers', 34, 4], ['flowers', 45, 4], ['lamppole', 55, -10],
        // the quarry
        ['quarryface', -36, -50], ['powderhut', -20.6, -44, -0.5], ['handcart', -30, -35, 0.6], ['marble', -44, -36, 0.4, { seed: 5 }], ['marble', -26.4, -46.6, 0.8, { seed: 8 }], ['crates', -49, -31, 0.2, { seed: 3 }],
        // the quay behind
        ['quay', 32, -58.4, Math.PI, { w: 28, d: 5 }], ['whiteboat', 32, -65], ['goodbyemat', 32, -56.8, 0, { y: 0.06 }], ['bollard', 25, -59.4], ['bollard', 39, -59.4], ['lantern', 42.6, -56], ['netpile', 21.8, -55], ['crates', 25.6, -33, 0.5, { seed: 7 }], ['barrels', 40.6, -30],
        // the Quiet Room
        ['cellroom', -44, 42], ['plank', -46.4, 40.4],
    ],
    extras: [
        ...[-7, -3.4, 0.2, 3.8, 7.4].flatMap((x, i) => [[x, 4.4, Math.PI, false, 3 + i * 7, (s) => !s.night], [x + 0.7, 7.2, Math.PI, false, 5 + i * 11, (s) => !s.night]]),
        ...[[-9, 5.5, 2.4], [-6.4, 8.4, 2.6], [-3, 10.8, 2.9], [5.2, 10.6, -2.9], [8.8, 7.6, -2.6], [11.4, 4.4, -2.3], [-11.6, 9.6, 2.2]].map(([x, z, yaw], i) => [x, z, yaw, false, 4 + i * 9, (s) => s.blown && s.choice === undefined]),
        ...[[26, -52, 3], [28.6, -50.6, 2.7], [36.4, -51.4, -2.8], [38.8, -53, 3.1], [34.4, -49.4, 2.9]].map(([x, z, yaw], i) => [x, z, yaw, false, 4 + i * 9, (s) => s.blown && !s.away]),
    ],
    // ---------- who is looking ----------
    watch: [
        { in: 'yard', if: dark, from: [-15, 8.6, -9], r: 2.5, speed: 3.3, path: [[-11, 1], [-3, 13], [8, 16], [13, 8], [5, 0], [-4, 6]] },
        { in: 'office', if: dark, from: [55, 5.4, -10], r: 2.3, speed: 2.9, path: [[28, 12], [36, 6], [50, 8], [53, -4], [42, -1], [33, 9]] },
        { in: 'jetty', if: dark, from: [55, 5.4, -10], r: 2.5, speed: 3.1, path: [[48, -24], [36, -28], [24, -36], [30, -44], [43, -38]] },
    ],
    caught: CAUGHT,
    // ---------- the places ----------
    places: {
        pier: {
            name: 'the landing', area: [-24, 26.1, 26, 66], view: { at: [2.4, 38], far: 27, up: 0.52, back: 0.86 },
            open: (s) => !s.inside, back: (s) => (s.cell ? [-44, 44] : s.blown ? [3, 10] : [-44, 9]), shut: (s) => (s.blown ? 'I would only be let in again. I go round, to where the wall was.' : 'fairweather: There you are! We kept your bed.'),
            enter: (s) => !s.came && [{ came: true }, 'There are flowers painted all along the wall. They are painted on this side.'],
            spots: {
                wall: { name: 'the painted flowers', at: [-10, 26.4], r: 2, h: 2.4, stand: [-9.4, 29.4], look: 'Every one of them has a face, and every face is looking at the boat.', no: { Take: 'They do not come off. Somebody has tried, with a fingernail.', Use: 'I smell one. Paint.' } },
                gate: { name: 'the gate', at: [1.2, 26.4], r: 1.4, h: 2.6, stand: [1.2, 29.4], look: 'A white gate. The bolt is on this side, too. There is one on every side.', no: { Open: 'fairweather: One moment! One has to be welcomed first.', Use: 'fairweather: One moment! One has to be welcomed first.' } },
                horn: { name: 'the gramophone', at: [7.4, 35.4], r: 0.6, h: 1.5, stand: [6.6, 37.6], look: 'It plays the same eight bars. The record is not broken. It was made like that.', no: { Take: 'I lift the needle. It is much worse without. I put it back.', Use: 'I lift the needle. It is much worse without. I put it back.', Open: 'There is somebody’s name scratched inside the lid. It has been polished, but one can still feel it.' } },
                rowboat: { name: 'your rowing boat', at: [9.4, 41.4], r: 0.9, h: 1.4, stand: null, verb: 'Walk to', boat: true, look: 'My boat. I tied it with a good knot. Somebody is looking at the knot.' },
            },
            exits: [{ to: 'yard', at: [1.2, 27.6], goal: [1, 18], sign: false, if: () => false }],
        },
        yard: {
            name: 'the yard', area: [-21.4, -18, 21.4, 25.9], view: { at: [0.6, 2.4], far: 29, up: 0.58, back: 0.82 },
            open: (s) => s.inside && !s.cell, back: (s) => (s.cell ? [-44, 44] : [1, 34]), shut: 'fairweather: One has to be welcomed first!',
            enter: (s) => (!s.counted ? [{ counted: true }, 'fairweather: Good morning, everybody! How are we?', 'all: HAPPY!', 'fairweather: That was twenty. There are twenty-one of us now. We shall wait.', 'We wait.', 'It begins to rain a little, and stops. After an hour I notice that I am happy.', 'fairweather: THERE we are!']
                : dark(s) && !s.beam && [{ beam: true }, 'The big light goes round the yard, and round again. It goes the same way every time. I could count it.']),
            spots: {
                tower: { name: 'the tower', at: [-15, -9], r: 1.8, h: 8, stand: [-11.6, -5], if: (s) => !s.blown, look: (s) => ((s.dug ?? 0) >= 3 ? 'I know something about it that it does not know.' : 'WELL-WISHER, it says on it. At night it has a light, and the light has somebody behind it.'), no: { Open: 'There is no door. There is a ladder, and it has been drawn up.', Use: 'I lean on it. It gives a little. That is not what one wants of a tower.', 'Talk to': 'tower: HELLO! ARE WE HAPPY?' } },
                fallen: { name: 'what is left of the tower', at: [-9, -13], r: 2, h: 1.4, stand: [-6, -9], if: (s) => s.blown, look: 'It does not say WELL-WISHER any more. It says WELL.' },
                bell: { name: 'the bell', at: [7.4, -7.4], r: 0.7, h: 2.6, stand: [7.6, -4.8], look: 'It says MORNING on the one side. On the other side it says EVENING. There is nothing in between.', no: { Use: 'Everybody in the yard looks at the ground. I let go of the rope.', Open: 'It is as open as a bell can be.', Take: 'I should be heard.' } },
                chart: { name: 'the board', at: [-5.2, -8.8], r: 1.1, h: 2.2, stand: [-5, -6.2], look: (s) => (s.blown ? '“SMILES TODAY: 0 OF 21.”' : s.gone ? '“SMILES TODAY: 19 OF 20. RELEASED: 1. HOW LUCKY!”' : '“SMILES TODAY: 20 OF 21.” Somebody has drawn a small arrow, and it points at me.'), no: { Use: 'There is a piece of chalk on a string. The string is just too short to write anything but a number.' } },
                coat: { name: 'the good coat', at: [14.2, -1.6, 1], r: 0.9, h: 1.6, stand: [12.6, 1], if: (s) => s.gone, look: (s) => ['It is a good coat, with a 20 on it. It is wet through. It smells of the sea.', !s.sandwich && 'There is a sandwich in the pocket. He was saving it for the journey.', { sandwich: true }], no: { Take: 'edda: Leave it. Somebody will be cold on Monday.', Open: 'There is a name sewn into it. And under that name another. And another.', Use: 'I button it. It seems the least that one can do.' } },
            },
            exits: [{ to: 'hut', at: [-18.6, 11], goal: [-30, 10], sign: 'BEDS', if: (s) => !s.blown }, { to: 'office', at: [18.6, 11], goal: [28, 11], sign: 'MR FAIRWEATHER', if: dark }, { to: 'jetty', at: [-2, -14.6], carry: [14, -31], name: 'the hole in the wall', sign: false, if: (s) => s.blown }],
        },
        hut: {
            name: 'the hut', area: [-66, -20, -21.5, 25.9], view: { at: [-44.4, -0.6], far: 26, up: 0.6, back: 0.8 },
            open: (s) => s.inside && !s.cell && !s.blown, back: (s) => (s.cell ? [-44, 44] : s.blown ? [3, 10] : [1, 34]), shut: (s) => (s.blown ? 'There is nobody in it any more. That was the idea.' : 'fairweather: One has to be welcomed first!'),
            enter: (s) => !s.sawHut && [{ sawHut: true }, 'It has no roof. “It is on order,” says a notice. “Meanwhile, please enjoy the stars.”'],
            spots: {
                bunk: { name: 'my bunk', at: [-45, -6.6], r: 1.2, h: 1.6, stand: [-45, -3.8], verb: 'Use', look: 'Number Twenty-One. The mattress has a dent in it, just my size. I did not make it.', no: { Open: 'I turn down the blanket. There is a mint on the pillow.', Take: 'It is screwed to the floor. So is the pillow.' } },
                floor: { name: 'the loose board', at: [-36.4, -2.6], r: 0.9, h: 0.5, stand: [-36.4, -0.8], look: (s) => (s.laid ? 'There is a bit of string between the boards. One would have to know.' : (s.dug ?? 0) >= 3 ? 'Eleven metres, by spoon.' : s.gotSpoon ? 'It is the end board, under the end bunk, as she said.' : 'One of the boards has no nails in it. It has the holes.'), no: { Open: (s) => (s.gotSpoon ? 'I would need the spoon for that.' : 'I lift it with one finger. Earth. I let it down again, and look at the ceiling. There is no ceiling.'), Use: 'It creaks. I say “Pardon” for it.' } },
                stove: { name: 'the stove', at: [-49.6, -1.4], r: 0.7, h: 1.8, stand: [-48.4, 0.8], look: 'It is painted on the front to look as if there were a fire in it.', no: { Open: 'There is a notice in it: “THANK YOU FOR NOT NEEDING THIS.”', Use: 'I warm my hands at the painting. One gets into the habit.' } },
                sleepers: { name: 'the others', at: [-54, -6.6], r: 1.6, h: 1.6, stand: [-54, -3.6], if: (s) => dark(s) && !s.woken, look: 'Eighteen people, asleep on their backs, with their hands on the blanket. All of them are smiling. It must hurt, after a time.', no: { 'Talk to': 'If I wake one of them, they will say “HAPPY!” One does it in one’s sleep. Edda would know how.', Use: 'Not by myself. Edda would know how.' } },
                home: { name: 'a picture of home', at: [-40.6, -7.9, 0.9], r: 0.5, h: 0.8, stand: [-40.6, -4], look: 'A small picture of an island. It might be mine. I look at it until I am quite sure, and then it is a picture again.', no: { Take: 'It is screwed to the wall. Somebody has tried, with a spoon.', Use: 'I put it straight. In the morning it will be crooked again. I am not the only one who looks.', Open: 'There is a wall behind it.' } },
            },
            exits: [{ to: 'yard', at: [-24.4, 11], goal: [-13, 11] }, { to: 'quarry', at: [-27.4, -10], goal: [-30, -27], sign: 'WORK', if: (s) => !s.night }],
        },
        office: {
            name: 'the other lawn', area: [21.5, -20, 66, 25.9], view: { at: [40.6, 0.6], far: 28, up: 0.6, back: 0.8 },
            open: (s) => dark(s) && !s.cell, back: (s) => (s.cell ? [-44, 44] : s.blown ? [3, 10] : s.inside ? [12, 12] : [1, 34]), shut: (s) => (s.blown ? 'There is nothing left there to be afraid of.' : 'tower: That lawn is for LATER!'),
            enter: (s) => !s.seenOffice && [{ seenOffice: true }, 'His house has no lock on it. I suppose that nobody has ever come here by himself.', 'There is a light here, too. It has got its own pole.'],
            spots: {
                bedded: { name: 'Mr Fairweather, asleep', at: [47, -1.6], r: 1.2, h: 1.1, stand: [45, 0.6], look: 'He sleeps on his back, and he is smiling. I wait for it to stop. It does not stop.', no: { 'Talk to': 'fairweather: ...how many?... all of them... thank you...', Take: 'And then what would I do with him?', Use: 'I pull up his blanket. I do not know why. I would do it again.', Open: 'No.' } },
                desk: { name: 'the desk', at: [39, -3.4], r: 1.2, h: 1.1, stand: [39, -1.2], look: ['There is a letter on it, from the company. It is very short. “HOW MANY?”', 'And his answer, ready for the post. “ALL OF THEM. IT IS A PLEASURE.”'], no: { Open: 'Pencils. They have all been sharpened down to the same length.', Take: 'I read it again. I leave it where it is. Somebody ought to find it.' } },
                drawer: { name: 'the drawer marked FRIDAY', at: [46.4, -7.6, 0.5], r: 0.8, h: 1, stand: [46, -5], verb: 'Open', look: 'A cabinet with a drawer for every day. SATURDAY has never been opened. The key is still taped to it.', no: { Take: 'The drawer? One might look into it first.' } },
                sack: { name: 'the mailbag', at: [34.4, -6.8], r: 0.7, h: 1.1, stand: [34.8, -4.4], verb: 'Open', look: 'A mailbag, quite full. “UNDELIVERABLE”, says the label. “ADDRESSEE TOO HAPPY.”', no: { Take: 'It is nine years of post. I can hardly lift it. I look for the names that I know.' } },
                tins: { name: 'the shelf of tins', at: [32.4, -2, 0.5], r: 0.8, h: 1.5, stand: [34.6, -1.4], look: 'A tin for every number. In each of them there is a card with a name on it, and whatever was in the pockets.', no: { Take: 'All of them? I cannot carry all of them. I say them over to myself, as many as I can.' } },
            },
            exits: [{ to: 'yard', at: [24.4, 11], goal: [13, 11] }, { to: 'jetty', at: [56, -13.4], goal: [48, -25], sign: 'TO THE QUAY' }],
        },
        quarry: {
            name: 'the quarry', area: [-66, -64, -3, -20.1], view: { at: [-34, -37], far: 25, up: 0.55, back: 0.84 },
            open: (s) => s.inside && !s.night && !s.cell, back: (s) => (s.cell ? [-44, 44] : s.blown ? [3, 10] : s.inside ? [-30, 9] : [1, 34]), shut: 'tower: No work after dark! You will tire yourself!',
            enter: (s) => !s.sawQuarry && [{ sawQuarry: true }, 'We take stones out of the hill, and put them on a cart. In the afternoon we put them back.'],
            spots: {
                face: { name: 'the hill', at: [-36, -48], r: 3, h: 4, stand: [-36, -42.4], look: 'It is exactly as large as it was yesterday. Every stone has been in my hands.', no: { Use: 'I take a stone out, and put it on the cart. It is surprising how quickly one feels useful.', Take: 'I take a stone out, and put it on the cart. It is surprising how quickly one feels useful.' } },
                shed: { name: 'the powder hut', at: [-20.6, -44], r: 1.2, h: 2.6, stand: [-22, -40.8], look: '“DANGER”, it says, and somebody has put a smile under it. Pim wears the key round his neck.', no: { Open: 'It is locked. Pim has the key.', Use: 'It is locked. Pim has the key.' } },
                cart: { name: 'the cart', at: [-30, -35], r: 1, h: 1.2, stand: [-29, -32.8], look: 'It has a bell on it, so that one can hear that it is a cheerful cart.', no: { Use: 'I push it to the end, and back. It rings all the way.' } },
            },
            exits: [{ to: 'hut', at: [-28.6, -23.4], goal: [-27.6, 6] }],
        },
        jetty: {
            name: 'the quay behind', area: [4, -70, 66, -20.1], view: { at: [33, -48], far: 30, up: 0.55, back: 0.84 },
            open: (s) => s.night && !s.cell, back: (s) => (s.cell ? [-44, 44] : s.inside ? [12, 12] : [1, 34]), shut: 'tower: The quay is for people who are LEAVING!',
            enter: (s) => [s.blown && !s.outside && { outside: true }, !s.sawQuay && [{ sawQuay: true }, 'So this is where they leave from. Somebody has put out a mat. It says GOODBYE.']],
            spots: {
                whiteboat: { name: 'the white boat', at: [32, -61, 0.2], r: 2.6, h: 2, stand: [32, -57.4], look: (s) => (s.blown || s.harold ? 'He has put eleven nails into that door. He says that he counted.' : ['A clean white boat with cushions in it. In the middle of the bottom there is a door.', 'The hinges have been oiled.', { sawDoor: true }]), no: { Open: (s) => (s.harold ? 'It is nailed shut. That was the last time.' : 'I put my hand on the bolt. I take it away again.'), Use: (s) => (s.blown ? AWAY(s) : s.harold ? 'Not without the others.' : 'I am not getting into that.'), Take: 'By myself? There are eighteen people asleep over there.' } },
                deep: { name: 'the water', at: [18.8, -62, 0.1], r: 1.4, h: 0.6, stand: [20.4, -57.6], look: 'It goes down very quickly here. It is quite clear. I do not look for long.' },
            },
            exits: [{ to: 'office', at: [51.4, -22], goal: [55.4, -10.6], if: (s) => !s.blown }],
        },
        cell: {
            name: 'the Quiet Room', area: [-66, 26.1, -24.1, 64], view: { at: [-44, 41.6], far: 17, up: 0.72, back: 0.7 },
            open: (s) => !!s.cell, back: (s) => (s.blown ? [3, 10] : s.inside ? [-44, 9] : [1, 34]), shut: 'Not there. Not of my own free will.',
            spots: {
                plankbed: { name: 'the plank', at: [-46.4, 40.4], r: 0.9, h: 0.8, stand: [-45.4, 42.2], verb: 'Use', look: 'A plank, a blanket and a mint.', no: { Take: 'It is a part of the wall. By now, so am I.', Open: 'I look under it. Dust, and a second mint.' } },
                scratches: { name: 'the scratches on the wall', at: [-43.4, 39, 0.8], r: 0.9, h: 1, stand: [-43.4, 41.6], look: ['Days, in bundles of five. A great many. And lower down, very small:', '“THE TOWER STANDS ON SAND. T.”', { sand: true }, 'And under that: “THE THIRD BRICK IS A LIAR.”'], no: { Use: 'I add one. It is what one does.' } },
                brick: { name: 'the third brick', at: [-41, 39, 0.6], r: 0.4, h: 0.6, stand: [-41.4, 41.4], look: (s) => (s.gotMatch ? 'An empty place behind a brick. It is the only thing here that belonged to him.' : 'It looks like the others. It looks a little too much like the others.'), no: { Use: 'I press it. It is not that kind of brick.' } },
                door: { name: 'the door', at: [-41.2, 45, 0.2], r: 0.7, h: 2, stand: [-41.6, 43.6], look: 'There is no handle on this side. There is a small sign where the handle would be: “PATIENCE!”', no: { Open: 'It will be opened in the morning. It says so, in enamel. One has to sleep on it.', Use: 'I knock. “COME IN!” says somebody outside.', 'Talk to': 'tower: SHHH! It is the Quiet Room!' } },
                home2: { name: 'a picture of home', at: [-45.4, 39, 1], r: 0.4, h: 0.8, stand: [-44.8, 41.6], look: 'Somebody has drawn an island on the wall, with a nail. There is a house on it, and somebody in the door. They have gone over that part a great many times.', no: { Take: 'One would have to take the wall.', Use: 'I follow the shore with my finger, all the way round. It takes a while. That is what it is for.' } },
            },
            exits: [],
        },
    },
    voices: {
        tower: { at: [-15, -9], h: 9, color: '#ffe9a0', voice: { hz: 300, rate: 26 } },
        aboard: { at: [33, -69], h: 2.6, color: '#ffffff', voice: {} }, stern: { at: [31, -69], h: 2.6, color: '#a8e6b0', voice: { hz: 268, rate: 36 } },
        all: { at: [1, 5.6], h: 2.4, color: '#c6d2dc', voice: { hz: 200, rate: 22 } },
    },
    // ---------- the people ----------
    people: {
        double: understudy({ at: (s) => (s.away ? null : s.cell ? [-47.4, 44.2] : !s.blown ? [-55, 1.2] : s.outside || s.choice ? [22.4, -44] : [-5.4, 6.2]), yaw: 0.7, hints: HINTS, parts: ['I am happy to be here.', 'I am happy to be here!', 'I am...'] }),
        fairweather: {
            name: 'Mr Fairweather', at: (s) => (!s.inside ? [3.4, 31.4] : s.blown ? (s.away && s.choice === 'in' ? null : s.choice === 'in' ? [29.4, -55] : s.choice === 'out' ? [41, -52.6] : [3.4, 4.6]) : s.night ? null : [1.4, -5]), yaw: 0.1, voice: { hz: 178, rate: 31 }, color: '#ffe08a',
            look: { hair: 1, hairColor: 4, top: 4, topColor: 5, bottom: 0, bottomColor: 5, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 0 },
            seen: (s) => (s.blown ? 'He is standing in his nightshirt, among the bricks. He is smiling. I look closer, and it is not a smile. It is only how his face has set.' : 'A tidy man with a clipboard. He smiles with all of his teeth, and he has a great many. His eyes are doing something else.'),
            declines: 'How thoughtful! We shall put it in a tin.',
            talk: {
                hello: (s) => (s.blown ? ['fairweather: Good evening, everybody! What a lovely bang!', 'Nobody says HAPPY.', 'fairweather: ...everybody?'] : s.inside ? 'fairweather: And how are we today?' : s.metF ? 'fairweather: Now, where were we? Your name.' : [{ metF: true }, 'fairweather: There you are! We have been SO looking forward to you. Fairweather. I am the Director of Gladness.']),
                lines: (s) => (s.blown ? [
                    ['why', 'Why did you do it?', 'fairweather: Nobody was ever unhappy here for long.'],
                    ['who', 'Who told you to?', ['fairweather: There is a letter, every Monday. It asks how many. I write back: all of them.', 'And what does the company do with it?', 'fairweather: Do you know, nobody has ever asked.', 'He thinks about it. One can see that it is a new thing for him.']],
                    ['room', 'There is room in the boat.', ['fairweather: For me? But I have not been...', 'He looks for the word on his clipboard. He has not got a clipboard.', { choice: 'in' }, (o) => (o.edda ? 'Edda says nothing. She looks at him, and then at the hole in the wall, and then she nods.' : 'Pim opens his mouth, and shuts it again. Then he goes and fetches a blanket.'), { carry: [16, -32], to: 'jetty' }], null, true],
                    ['next', 'There is always a next boat.', ['fairweather: Oh, good. When?', 'I do not answer. I think that he has begun to count.', { choice: 'out' }, 'We go out where the wall was.', { carry: [16, -32], to: 'jetty' }], null, true],
                ] : s.inside ? [
                    ['when', 'When may I go home?', ['fairweather: As soon as you do not want to! It is as easy as that. Number Twenty is leaving tonight. Look at him!'], (o) => !o.gone],
                    ['tob', 'Where is Tobias?', ['fairweather: Released!', 'Where to?', 'fairweather: He did not write. They are always so busy, when they are happy.'], (o) => o.gone],
                    ['song', 'What was that song?', ['fairweather: You do not know it? All together, please!', 'all: Thank you for the porridge, thank you for the wall, thank you that there is nothing we are needing any more at all!', 'The last line does not fit the tune. It has been made to.']],
                    ['happy', 'I am very happy here.', ['fairweather: Are you? Truly? Oh, that IS good news. I shall write it down.', 'He writes it down. I wish that I had not said it.']],
                    ['no', 'I am NOT happy.', ALONE, null, true],
                ] : [
                    ['mistake', 'I think that there has been a mistake.', ['fairweather: There has! You were not grateful. It is all in your file. But nobody is cross.']],
                    ['leave', 'I shall just go back to my boat.', ['fairweather: Of course! As soon as it has had its little service. It looked so tired.', 'I look round. Two men are being very gentle with my boat.']],
                    ['name', 'My name is...', ['fairweather: Oh, we shall not be needing THAT!', '!clunk', 'He writes it on a card, and puts the card into a tin, and shuts the lid. I feel it go.', 'fairweather: Number Twenty-One! Isn’t that nice? Two whole digits, and all your own!', { inside: true }, '!vault_door', { carry: [1.2, 10.2], to: 'yard' }], null, true],
                ]),
                leave: (s) => (s.blown ? 'I have to go now.' : s.inside ? 'I must get on with being happy.' : 'One moment.'), bye: (s) => (s.blown ? 'fairweather: Of course. Yes. Good... what is it, now? Good something.' : s.inside ? 'fairweather: THAT is the spirit!' : 'fairweather: Take all the time that we have!'),
            },
        },
        tobias: {
            name: 'Tobias', at: (s) => (s.gone ? null : [-9.4, 1.6]), yaw: 0.5, voice: { hz: 142, rate: 33 }, color: '#ffc48a',
            look: { hair: 1, hairColor: 2, top: 4, topColor: 9, bottom: 0, bottomColor: 3, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 1, lashes: 0 },
            seen: 'He has brushed his coat. It is a good coat, with a 20 on it. He is the only one here who smiles with his eyes.',
            declines: 'You keep it! I am travelling light.',
            talk: {
                hello: (s) => (s.metT ? 'tobias: Not long now!' : [{ metT: true }, 'tobias: You are new! I am Tobias. I mean, Twenty. No: Tobias! I may say it again, from tonight. I am being released!']),
                lines: [
                    ['where', 'Where are you going?', ['tobias: Home! There is a white boat, with cushions. I have a sandwich for the journey.', 'He shows me the sandwich. It is a very good sandwich.']],
                    ['first', 'What will you do first?', ['tobias: Light a candle in the window. So that she can see that I am back.', 'tobias: I had a match put by for it. But I hid it so well that I cannot get at it. One only gets in THERE by complaining, and I have got nothing to complain about!']],
                    ['others', 'Has anybody written to you, from outside?', ['tobias: No. They must be ever so happy.', 'He stops for a moment. Then he brushes his coat again.']],
                ],
                leave: 'Good luck, Tobias.', bye: 'tobias: And you! It will be your turn before you know it!',
            },
        },
        edda: {
            name: 'Edda', at: (s) => (s.blown ? (!s.edda ? [12, 7] : s.choice === undefined ? [-1.6, 8] : s.away ? null : [35.6, -54.6]) : s.night ? [-50.4, 1.2] : [11, 1.8]), yaw: (s) => (s.night ? 0.5 : -0.5), voice: { hz: 158, rate: 23 }, color: '#b8d8e8',
            look: { hair: 6, hairColor: 4, top: 3, topColor: 8, bottom: 1, bottomColor: 8, shoes: 0, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 1 },
            seen: 'An old woman with an iron. She has a 12 on her apron. She does not smile, and nobody asks her to. I think that they are a little afraid of her.',
            declines: 'Hang it over there.',
            talk: {
                hello: (s) => (s.blown ? (s.edda ? 'edda: I had forgotten how much sky there is behind it.' : 'edda: Off with you. I shall sweep up.') : s.night ? 'edda: Softly. The walls have ears, and the ears have clipboards.' : s.metE ? 'edda: Well?' : [{ metE: true }, 'edda: Twelve. You need not smile at me. I iron.']),
                lines: (s) => (s.blown ? [['come', 'Are you coming?', s.edda ? 'edda: I am. I have somebody to see about some freckles.' : 'edda: Where to? There was never anybody there. Go on. You are letting the cold in.'], ['hands', 'Are you all right?', 'edda: Ask me in ten minutes.']] : [
                    ['long', 'How long have you been here?', ['edda: Nine years. There is nobody left who came with me.', 'Were they released?', 'She irons for a while.', 'edda: Yes.']],
                    ['coat', 'That is Tobias’s coat.', ['edda: It is Twenty’s coat. On Monday there will be a new Twenty.', 'edda: They always come back on the Saturday, the coats. I wash the salt out. Then I iron.', { coat: true }], (o) => o.gone && !o.night],
                    ['boat', 'Where does the white boat go?', ['edda: Ten minutes out.', 'And then?', 'edda: I was released once. Seven years ago. There is a door in the bottom of it.', 'edda: I am a good swimmer. There was nowhere to swim to but here.', { truth: true }], (o) => o.coat],
                    ['out', 'Is there another way out?', ['edda: There were three of us, once, and we dug. Under the end bunk, the board without nails. I am the one who is left.', 'She puts down the iron, and takes something out of her sleeve.', { get: 'spoon', gotSpoon: true }, '!ui_find', 'edda: It has a good edge. Dig at night. And do not tell me how it goes. I could not bear it twice.'], (o) => o.coat && !o.gotSpoon],
                    ['tonight', 'It is tonight. Will you wake the others?', (o) => (!o.harold ? 'edda: And who is to row? Harold? Then Harold has to know which side he is on. Ask me again when he does.' : !o.gotMatch ? 'edda: And what will you light it with? Your smile?' : ['edda: All of them?', 'All of them.', 'She goes from bunk to bunk. She puts a hand over each mouth, and says something, and takes the hand away.', 'Nobody makes a sound. Eighteen people take off their smiles, and fold them, and put them under the pillow.', '!puzzle_step', { woken: true }, o.edda ? 'edda: I shall need my other shoes.' : 'edda: That is that. I shall stay and make the beds.']), (o) => o.night && o.laid && !o.woken],
                    ['you', 'Come with us.', ['edda: I told them that I had nobody. It was easier. After some years it is even true.', 'She looks at her hand, as if something ought to be in it.'], (o) => o.gotSpoon && !o.edda],
                ]),
                leave: 'I will leave you to it.', bye: 'edda: Mind the light.',
            },
        },
        pim: {
            name: 'Pim', at: (s) => (s.blown ? (s.choice === undefined ? [6.6, 7.6] : s.away ? null : [30.6, -52.4]) : s.night ? [-34.4, 1.4] : [-24.6, -38.4]), yaw: (s) => (s.night ? 0.2 : -0.4), voice: { hz: 268, rate: 36 }, color: '#a8e6b0',
            look: { hair: 3, hairColor: 1, top: 3, topColor: 6, bottom: 0, bottomColor: 2, shoes: 1, shoeColor: 3, sole: 5, acc: 2, accColor: 8, skin: 2, lashes: 0 },
            seen: 'He is thin, quick and nineteen at the most, and there is black powder in the lines of his hands. He listens before he answers. Not to me: behind me.',
            declines: 'Is it on the list? If it is not on the list, I have not seen it.',
            talk: {
                hello: (s) => (s.blown ? 'pim: Did you SEE it? I mean, I am sorry. I mean, did you SEE it?' : s.gotPowder ? 'pim: Forty-one letters. I am on the ninth.' : s.metP ? 'pim: Quick, before they look.' : [{ metP: true }, 'pim: Stand on THIS side of me. No. That side. I am Fourteen. Pim.']),
                lines: (s) => (s.blown ? [['ok', 'It was very well laid, Pim.', 'pim: It was the sand. She always said that it was the sand.']] : [
                    ['what', 'What are we digging for?', ['pim: Nothing. That is what I like about it. One day they dug for something, and it was a long hole, and then nobody would say what it was for.', 'pim: So I prefer nothing.'], (o) => !o.night],
                    ['powder', 'I need some of your powder.', ['pim: No! No. If I am good, I am out by the spring. Mr Fairweather has promised.', 'pim: And my sister is waiting. She has not written. She will have lost the address. For three years.'], (o) => !o.gotPowder],
                    ['sister', 'Tell me about your sister.', ['pim: Ilse. She writes everything down. When we were small she wrote me letters from the other end of the table.', 'pim: So it is funny, that she should have stopped.'], (o) => o.metP && !o.gotPowder],
                    ['now', 'What will you do when you are out?', ['pim: Answer them. One a day. I shall begin with the first, or she will not understand the jokes.'], (o) => o.gotPowder],
                ]),
                leave: 'They are looking.', bye: 'pim: HAPPY! There. That was for them.',
            },
        },
        harold: {
            name: 'the man with the lantern', at: (s) => (s.away ? null : s.blown ? [35, -57.6] : s.night ? [36.4, -55] : null), yaw: (s) => (s.blown ? 0.3 : -0.3), voice: { hz: 112, rate: 25 }, color: '#e8b8a0',
            look: { hair: 0, hairColor: 1, top: 4, topColor: 8, bottom: 0, bottomColor: 8, shoes: 1, shoeColor: 1, sole: 0, acc: 1, accColor: 8, skin: 3, lashes: 0 },
            seen: 'A big man in a coat with WELL-WISHER on the back. He holds the lantern so that it shines on everything but himself.',
            declines: 'No, no. I am not to take anything. I only row.',
            talk: {
                hello: (s) => (s.blown ? 'harold: She is ready. I am ready. Say when.' : s.harold ? 'harold: Eleven nails. I had only ever counted minutes.' : s.metH ? 'harold: I still have not seen you, Twenty-One.' : [{ metH: true }, 'harold: Who is... Oh. It is late, Twenty-One. I have not seen you.']),
                lines: (s) => (s.blown ? [['sure', 'Is she safe?', 'harold: She was never safe. But she will float.']] : [
                    ['row', 'You row the white boat.', ['harold: I row. I sit with my back to them. One does, when one rows.', 'harold: I do not look round. I count to a hundred, and then she is light.'], (o) => !o.harold],
                    ['why', 'Why do you do it?', ['harold: They came and said that somebody had to hold the lantern. And whoever holds the lantern does not get released.', 'harold: I had a number, too. One keeps it. Inside the coat.'], (o) => !o.harold],
                    ['door', 'What is that door in the bottom for?', 'He looks at the lantern for a long time. “Ventilation,” he says.', (o) => o.sawDoor && !o.harold],
                    ['seats', 'How many does she take?', ['harold: Twenty at a pinch. If they sit close. If nobody opens anything.'], (o) => o.harold],
                ]),
                leave: 'You have not seen me.', bye: 'harold: Seen whom?',
            },
        },
    },
    // ---------- what one can carry ----------
    things: {
        spoon: { name: 'the spoon', look: 'A tablespoon. One edge of it is as sharp as a knife. Three people have worn their thumbs into the handle.', icon: '<path d="M30 6c6 0 10 6 8 13-1 5-5 8-9 8l-2-1L12 43l-4-4 16-16c-2-8 0-17 6-17z" fill="#b9c4ca"/><path d="M31 10c3 1 5 5 3 9" stroke="#eef3f5" stroke-width="2" fill="none"/>' },
        match: { name: 'the match', look: 'One match. There was a note round it: “FOR THE CANDLE. T.”', icon: '<path d="M10 40L32 14" stroke="#d8b070" stroke-width="4" stroke-linecap="round"/><ellipse cx="34" cy="11" rx="5" ry="6.4" transform="rotate(40 34 11)" fill="#b23a2e"/>' },
        letters: { name: 'Pim’s letters', look: 'Forty-one letters, all to Pim, all in the same round hand. Nobody has opened them. Somebody has numbered them.', icon: '<path d="M7 16h30v20H7z" fill="#efe4c8"/><path d="M7 16l15 12 15-12" stroke="#a8906a" stroke-width="2" fill="none"/><path d="M11 12h30v20" stroke="#d8c8a4" stroke-width="3" fill="none"/><path d="M20 12v24" stroke="#b23a2e" stroke-width="2.4"/>' },
        list: { name: 'Friday’s list', look: '“FRIDAY: 12, 14, 21. AND 3, WHO KNOWS TOO MUCH ABOUT BOATS.” Twenty-One is me.', icon: '<path d="M11 6h26v37H11z" fill="#f2ead2"/><path d="M16 14h16M16 21h16M16 28h16" stroke="#6b5a45" stroke-width="2.4"/><path d="M16 36h12" stroke="#b23a2e" stroke-width="3"/>' },
        photo: { name: 'a photograph', look: 'A girl of six or so, squinting at the sun. She has a great many freckles. On the back: “For Mama. So you do not forget.” It was in tin number 12.', icon: '<path d="M8 9h32v31H8z" fill="#f4f0e4"/><path d="M12 13h24v20H12z" fill="#8a9aa0"/><circle cx="24" cy="22" r="5" fill="#e8c8a8"/><path d="M15 33c1-6 17-6 18 0z" fill="#b0566a"/>' },
        powder: { name: 'my lunch tin', look: 'It says “LUNCH” on it. It is a good deal heavier than lunch, and it does not like to be shaken.', icon: '<path d="M7 17h34v23H7z" fill="#7a8a94"/><path d="M7 17l4-6h26l4 6z" fill="#93a3ad"/><path d="M18 11c0-6 12-6 12 0" stroke="#52606a" stroke-width="3" fill="none"/><path d="M14 24h20v9H14z" fill="#efe4c8"/><path d="M36 17c4-3 2-7 7-9" stroke="#d8b070" stroke-width="2.4" fill="none"/>' },
    },
    // ---------- what follows from what ----------
    does: {
        'Use bunk': BED, 'Use plankbed': BED,
        'Use spoon floor': DIG, 'Use powder floor': LAY, 'Use match floor': LIGHT,
        'Talk to horn': 'It says that it is a lovely day. It has been saying so for years.',
        'Talk to bell': 'I should be answered.',
        'Open tins': (s) => (s.gotPhoto ? 'I have what I came for. I read some more of the names, all the same.' : ['Number 12. A thimble, and a photograph. I put the photograph into my pocket.', { get: 'photo', gotPhoto: true }, '!ui_find', 'And number 21. There is a card in it. I read it twice, with my finger, like a child. That is me. That was me. I take that, too.', { myName: true }]),
        'Use tins': (s) => (s.gotPhoto ? 'I put them straight. It is not much, but they are straight.' : 'I should have to open one.'),
        'Open drawer': (s) => (s.gotList ? 'It is empty. He will think that he has been very quick.' : ['It runs very smoothly. There is one sheet of paper in it.', { get: 'list', gotList: true }, '!ui_find', '“FRIDAY: 12, 14, 21. AND 3, WHO KNOWS TOO MUCH ABOUT BOATS.”']),
        'Use drawer': (s) => (s.gotList ? 'It is empty. I shut it so that it does not click.' : 'It wants to be opened.'),
        'Open sack': (s) => (s.gotLetters ? 'The rest are for people who are not here any more. I close it again. I close it well.' : ['Letters. Hundreds. One name comes again and again, in the same round hand.', { get: 'letters', gotLetters: true }, '!ui_find', '“To Pim.” “To Pim.” “To Pim, if he is still cross.”']),
        'Use sack': 'I should have to open it.',
        'Open brick': (s) => (s.gotMatch ? 'There is nothing in it but the shape of a match.' : ['It comes out in my hand. Behind it there is a match, with a bit of paper round it.', { get: 'match', gotMatch: true }, '!ui_find', '“FOR THE CANDLE. T.”']),
        'Take brick': (s) => (s.gotMatch ? 'I leave it where he left it.' : ['It comes out in my hand. Behind it there is a match, with a bit of paper round it.', { get: 'match', gotMatch: true }, '!ui_find', '“FOR THE CANDLE. T.”']),
        'Give letters pim': ['He looks at the first one. He turns it over. He looks at the last.', 'pim: “Dear Pim. I suppose that you are too happy to write.”', 'He does not say anything for some time. When he does, it is in another voice.', 'pim: Mr Fairweather told me that she had forgotten.', '!key_type', 'He takes the key from his neck, and goes into the powder hut, and comes out with my lunch tin.', { lose: 'letters', get: 'powder', gotPowder: true }, '!puzzle_step', 'pim: How much did you need? Well. It is all of it.'],
        'Give list harold': ['He holds it to the lantern. He reads as one reads who has not had to for a long time.', 'harold: Three. That is me. That was me, before I had a lantern.', 'harold: I thought that it was for always. If I did not look round.', 'He puts the lantern down, and it shines on him. He is only a man.', { lose: 'list', harold: true }, '!hammer', '!hammer', '!puzzle_step', 'harold: Eleven nails. That door is a floor now. Bring them. Bring all of them, and I will row, and I will row FACING them.'],
        'Give photo edda': ['She wipes her hands before she takes it.', 'edda: I had forgotten that she had freckles.', 'She looks at it until it is too dark to see. Then she goes on looking.', { lose: 'photo', edda: true }, '!puzzle_step', 'edda: She will be fifteen. She will be so angry with me. Oh, I hope that she is angry with me.'],
        'Give spoon edda': 'edda: No. I have done my nine years with it.', 'Give spoon pim': 'pim: Is it for soup? Tell me that it is for soup.', 'Give spoon fairweather': 'I would have to be mad. I put it back into my sleeve.', 'Give powder fairweather': 'fairweather: Lunch! How sensible! No, no, you eat it.', 'Give powder pim': 'pim: I do not want it back!', 'Give powder edda': 'edda: Not next to the iron.', 'Give powder harold': 'harold: You had better not stand so near the lantern.',
        'Give match edda': 'edda: He showed me that match every night for a month. You keep it.', 'Give match pim': 'pim: Not HERE!', 'Give match harold': 'harold: That was his. He asked me, on the way, if it was far.', 'Give match tobias': 'tobias: You found it!',
        'Give list edda': 'edda: Twelve. So I am tired of ironing at last. Show it to Harold.', 'Give list pim': (s) => (s.gotPowder ? 'pim: Friday. He said the spring.' : ['pim: Friday? That is not me. He said the spring. There will be another Fourteen.', 'He does not look at it again. It is not a list that he is waiting for.']), 'Give list fairweather': 'I would only be telling him that his filing works.',
        'Give photo pim': 'pim: That is not Ilse. Ilse has not got freckles. I think.', 'Give photo harold': 'harold: That is Twelve’s girl. I rowed Twelve once. She was the only one who ever came back.', 'Give letters edda': 'edda: They are for the boy. Oh, the poor boy.', 'Give letters harold': 'harold: I carry the sack. I did not know that there was anything in it. I did not ask.', 'Give letters fairweather': 'fairweather: Ah, those! We did not want him to be upset.',
        'Give spoon harold': 'harold: They used to dig, in the end hut. I did not see that, either.',
        'Use spoon bunk': 'I scratch a line into the wood. There are a great many already.', 'Use spoon plankbed': 'It is oak. The spoon and I look at each other.', 'Use spoon door': 'The lock is on the other side. They have thought of spoons.', 'Use spoon scratches': 'I write my number. I cross it out. I cannot think what to put instead.', 'Use spoon tower': 'From up here one would be seen. From down there...', 'Use spoon wall': 'Paint, and under it more paint, and under that a name.',
        'Use match stove': 'There is no fire in it. It is only painted. I am not going to waste his match on a painting.', 'Use match powder': 'Not in my HANDS.', 'Use match whiteboat': 'It would be a pity. We need it.', 'Use powder tower': 'In the middle of the yard, in that light? It has to come from below.', 'Use powder shed': 'It has only just come out of there.',
    },
    // ---------- and when nothing does ----------
    no: {
        Give: 'They look at it, and then behind me. It is safer not to want anything here.', nobody: 'It does not take it. Nothing here takes anything while one is looking.', Open: 'It is shut. It is shut very kindly.', Take: 'It is counted. Everything here is counted.', 'Look at': 'It is clean. Everything is so clean.', 'Talk to': 'I say good morning to it. It is the least worrying talk that I have had today.',
        Use: 'I do something useful with it. Nobody is any better off, and that seems to be right.', with: 'I hold the one against the other. A window opens somewhere. I stop.', had: 'I have it. I do not hold it up to show.', 'Walk to': 'Not that way.',
        person: { Open: 'They have been opened quite enough.', Take: 'I hold out my hand. They look at it as if it were a long time ago.', Use: 'I put a hand on a shoulder. It is all bones, and it stays quite still.' },
    },
    way: ['fairweather > mistake name', 'tobias > where first', 'DUSK', 'DAWN', 'edda > coat boat out', 'fairweather > no', 'Look at scratches', 'Open brick', 'DAWN', 'DUSK', 'DIG', 'Open sack', 'Open drawer', 'Open tins', 'Give photo edda', 'Give list harold', 'DAWN', 'Give letters pim', 'DUSK', 'Use powder floor', 'edda > tonight', 'Use match floor', 'fairweather > room', 'Use whiteboat'],
    knots: {
        DUSK: (s) => (s.blown || !s.inside ? null : s.cell ? 'Use plankbed' : s.night ? null : 'Use bunk'), DAWN: (s) => (s.blown || !s.inside ? null : s.cell ? 'Use plankbed' : s.night ? 'Use bunk' : null),
        DIG: (s) => (s.blown || (s.dug ?? 0) >= 3 || !s.has.includes('spoon') || !s.night || s.cell ? null : 'Use spoon floor'),
    },
};
