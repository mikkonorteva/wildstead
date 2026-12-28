// EARLY RELEASE: a dark one (Mikko 27.12.2026: "tänne voisi laittaa jotain todella synkkiä saariakin. seikkailuteemalla …
// jäädä vangiksi ja pitää paeta … räjähteitä ja talojen hajoamisia"; 28.12.: "vetäisin kyllä vielä synkempään suuntaan …
// aina näkysi toiminta-animaatiota ja ihmiset eivät vain ilmestyisi/katoaisi"). The company has a place where people are
// kept until they have always lived there. Nobody is cruel, nobody smiles; they are calm, and they are sure. One's name
// is put in a tin, and some evenings somebody is released: the white boat goes out with them, and is back in ten minutes.
// Seventeen others are there from the first morning to the last boat, the same ones: in the row, in the bunks, in the
// quarry, on the benches of the boat (CROWD and Ned). With Tobias, Edda, Pim and oneself they are twenty-one.
// The place is made up, and so is all that is done in it: it has the marks of no real camp, and is to get none.
// What is never said outright stays unsaid. (What the parts of this file are: docs/adventures.md; the rules: engine.js.)
import { understudy } from './understudy.js';

// ---------- the hours ----------
const isNight = (s) => !!s.night, dark = (s) => s.night && !s.blown, day = (at) => (s) => (s.night ? null : at);
// ---------- who is there, and where they are by now ----------
const BEDS = [-53.2, -45, -36.8].flatMap(b => [-2.3, 0, 2.3].flatMap(d => [0, 1].map(u => [b + d, u]))).filter(([x]) => x !== -45);   // (that one is mine, and Ned's over it)
const bed = (x, u) => ({ at: [x + (u ? 0.4 : -0.4), -4.6], yaw: 0, lies: [x, -5.72, u ? 1.86 : 0.9, 0] });
const ROW = (i, s) => (i < 8 ? [(i - 3.5) * 2.1 - (s.sawGap ? 2.1 : 0), 4.4] : [(i - 11.5) * 2.1, 7]);   // (Tobias has the first place of the front row, till they close up)
const ring = (i) => { const a = i / 16 * Math.PI * 2 + 0.2, x = 0.6 + Math.cos(a) * 9.6, z = 8 + Math.sin(a) * 4.4; return { at: [x, z], yaw: Math.atan2(-10 - x, -14 - z) }; };
const SEATS = [-3.2, -2.2, -1.25, 1.25, 2.2, 3.1].flatMap(x => [-0.75, 0, 0.75].map(z => [x, z]));
const seat = (x, z, yaw = Math.PI / 2) => ({ at: [32 + x, -60.3], yaw: Math.PI, rides: ['whiteboat', x, 0.14, z, yaw] });
const quay = (i) => ({ at: [22.4 + (i % 8) * 2.5, -56.4 + (i > 7 ? 2 : 0)], yaw: Math.PI });
const WORK = [[-41, -45.4], [-38, -45.2], [-33.6, -45.2], [-30.8, -45.6]];
// one of the crowd, 0 … 15; 16 is Ned
// (Mikko 28.12.2026: "Joo, voi" — somebody can be lost there for good. Ned gives one up because he worries. Whether he
// is told something true after that is up to one: s.trust, and he comes along; without it he stays on the quay.)
function others(i, s) {
    if (i === 16 && !s.trust && (s.boards || s.away)) return { at: s.over ? null : [30.2, -54.6], yaw: Math.PI };   // (over: the mist has him)
    if (s.boards || s.away) return seat(...SEATS[i]);
    if (s.blown || s._out) return s.choice || s.outside ? (i === 16 ? { at: [30.2, -53.4], yaw: 0.4 } : quay(i)) : i === 16 ? { at: [-3.6, 6.4], yaw: 3.6 } : ring(i);
    if (s.night) { const b = i === 16 ? bed(-45, 1) : bed(...BEDS[i]); return s.woken ? { at: [b.at[0], -3.9], yaw: 0 } : b; }
    if (i === 16) return { at: [9.45 - (s.sawGap ? 2.1 : 0), 4.4], yaw: Math.PI };
    return i > 11 && s.sawCount ? { at: WORK[i - 12], yaw: Math.PI, does: 'Chop', holds: 'pickaxe' } : { at: ROW(i, s), yaw: Math.PI };
}
const CROWD = Array.from({ length: 16 }, (_, i) => ({ seed: 3 + i * 7, at: (s) => others(i, s) }));
// ---------- the evenings and the mornings ----------
const DOWN = [{ walk: 'me', by: [[-45, -4.7]] }, { lies: [-45, -5.72, 0.9, 0] }], later = (s) => ({ days: Math.min(3, (s.days ?? 0) + 1) });
const FIRST = [   // the evening that Tobias goes: it is seen, all of it
    'Everybody lies down in their clothes. I do as they do. The light goes out by itself.', { wait: 'cast', most: 9 }, ...DOWN,
    { lies: null }, 'I stand on my pillow. From there one can see over the wall, as far as the quay.',
    { _row: 'wait' }, { see: [33.4, -57.6], far: 23, up: 0.5, back: 0.88 }, { walk: 'fairweather', from: [43.6, -51], by: [[37.6, -57]], on: true }, { walk: 'tobias', from: [40.6, -50], by: [[36, -55], [33.2, -59.6]], pace: 1.4 },
    'tobias: Is it far?', 'harold: No.', { _row: 'on' }, { wait: 'cast', most: 4 }, 'fairweather: Good night, Twenty.', '!boat_row', { _row: 'out' }, { wait: 3 },
    { see: [37, -68], far: 33, up: 0.42, back: 0.9 }, 'He is singing. It is the song that the gramophone plays. He knows all the words.', { wait: 5 }, { gone: true }, 'Then I do not hear him. The lantern is out, too.', { wait: 3 },
    'Mr Fairweather looks at the water as one looks at a clock.', { _row: 'back' }, '!boat_row', { wait: 6 }, { see: [33.4, -58.6], far: 24, up: 0.5, back: 0.88 }, { wait: 5 }, 'After ten minutes the white boat is back. There is one man in it, and he is rowing.', 'It sits a good deal higher in the water.', { _row: null }, { wait: 1.5 }, { see: null }, 'I lie down again. In the bunk over mine somebody says it, asleep: “I have always lived here.”'];
const BED = (s) => (s.cell
    ? ['I lie down on the plank. It is as long as I am. I suppose that they measured.', { walk: 'me', by: [[-45, 41.4]] }, { lies: [-45.5, 40.4, 0.74, Math.PI / 2] }, { sky: 0.5 }, { wait: 2 }, { sky: null, night: false }, later, '!vault_door', { _door: true }, { walk: 'fairweather', from: [-41.2, 48], by: [[-41.2, 44.4]] }, { lies: null }, 'fairweather: Good morning. Have we thought it over? There is porridge.', { cell: false, _door: false }, { carry: [-43, 2.4], to: 'hut' },
        (o) => ((o.dug ?? 0) >= 2 && !o.trust && !o.sad && !o.sawNed ? [{ sawNed: true }, { see: [-41.5, 2.6], far: 17, up: 0.5, back: 0.87 }, { walk: 'ned', from: [-34.5, 3], by: ['me'], pace: 2.2 }, 'ned: Is it better now?', 'He really wants to know. He stands there and waits.', 'ned: You need not say it at once. I shall be in the yard.', { walk: 'ned', by: [[-34, 5.4]], pace: 1.8 }, { see: null }] : null)]
    : s.night ? ['I shut my eyes. I keep one ear open.', ...DOWN, { wait: 1 }, { night: false }, later, '!chime', { lies: null }, 'A bell. It is morning. It says so on the bell.', (o) => (o.dug && !o.sawNewSign ? [{ sawNewSign: true }, 'There is a new notice on the wall. The paint is still wet.'] : null)]
        : ['I am tired. I do not think that I did anything.', { night: true }, ...(s.gone ? [{ wait: 3 }, 'They come in, and lie down, and pull up their blankets. Nobody says good night. The steps of the tower creak, and the big light comes on.'] : FIRST)]);
// ---------- taken away: two of them come, and one is walked there ----------
const LED = (...then) => [{ walk: ['white', 'other'], by: ['me'], pace: 1.9 }, ...then, { walk: ['white', 'me', 'other'], by: ['off'] }];
const SHUT_IN = [{ carry: [-44, 43.4], to: 'cell' }, { _door: true }, { walk: ['white', 'other'], from: [[-42.4, 43.6], [-41.2, 43.4]], by: [[-41.2, 46], [-39.4, 50.4]] }, { _door: false }, '!vault_door'];
const ALONE = ['fairweather: No. Not yet. Then you shall have a little peace and quiet.', ...LED('white: Shall we?'), { cell: true }, ...SHUT_IN, 'It is very quiet in here. It is the first time today that nobody has asked me how long I have lived here.'];
const CAUGHT = (s) => ['tower: There you are.', 'The light stops. So do I.', ...LED(s.caught ? 'white: Good evening, Twenty-One. Is it the legs again?' : 'white: Good evening, Twenty-One. You are up.', 'other: It is quite all right. We walk people. It is what we do.'), { cell: true, caught: true }, ...SHUT_IN, s.caught ? 'I am getting to know this plank.' : 'They have given me a blanket. It is what frightens me most.'];
// ---------- the hole ----------
const SCOOP = [{ act: 'Gather', for: 1.6 }, '!dig_earth', { act: 'Gather', for: 1.6 }];
const DIG = (s) => (!s.night ? 'Not by day. They count the floor at noon.' : [
    ['I lift the end board. Under it there is a hole that somebody has begun, and a heap of earth that somebody has given up on.', '!dig_earth', ...SCOOP, { dug: 1 }, 'I go on where they left off.'],
    [...SCOOP, 'I dig until my hands belong to somebody else. “PROPERTY OF THE COMPANY”, says the spoon. I tell it that we all are.', { dug: 2 }, { walk: 'ned', by: [[-38.4, 0.4]] }, 'It is the boy with the suitcase. He is standing there in his socks.', 'ned: You are not asleep.', 'I say that I am nearly asleep.', 'ned: You will be ill. I shall tell them.', 'He says it as one says that one will fetch a blanket.', { walk: 'ned', by: [[-31, 8]], pace: 2 }, ...LED('white: Good evening, Twenty-One. We hear that you cannot sleep.', 'ned: Is that better?'), { cell: true, caught: true }, ...SHUT_IN, 'He was worried. I believe him. That is what is so dreadful about it.'],
    ['They have put two new nails into the board. The spoon takes them out again.', ...(s.trust ? [{ walk: 'ned', by: [[-38.4, 0.4]] }, 'ned: I am only standing here. If anybody comes, I shall say that I walk in my sleep.'] : []), ...SCOOP, 'It knocks on wood. It is a post, as thick as I am. I am under the tower.', 'And it stands on sand.', '!puzzle_step', { dug: 3 }],
    ['It is long enough. If I went on, I should only come out where everybody would say good evening.'],
][Math.min(s.dug ?? 0, 3)]);
const LAY = (s) => (!s.night ? 'Not by day. They count the floor at noon.' : (s.dug ?? 0) < 3 ? 'There is no hole to put it in yet. Not one that leads anywhere.'
    : [...SCOOP, 'I crawl, and push the lunch tin in front of me. It is the longest lunch of my life.', { lose: 'powder', laid: true }, '!block_wood', 'It stands against the post now, with a string hanging out of it. The string comes all the way back to the hut.']);
const LIGHT = (s) => (!s.laid ? 'It is my only match. It is not for looking at a floor.'
    : !s.night ? 'By day? With everybody singing on top of it?'
        : !s.woken ? 'There are seventeen people asleep along that wall. No. Not one step without them.'
            : !s.harold ? 'And then? The sea is where it has always been, and the only boat has a door in the bottom. Somebody has to see to that first.'
                : ['It is one match. He wanted a candle, the evening he got home.', { act: 'Gather', for: 1.4 }, '!fire_light', { lose: 'match', lit: true }, 'It takes.', 'We walk out, all of us, very quietly, in our socks. One does not run, Pim says. Then Pim runs.',
                    { _out: true }, { walk: 'me', by: [[-30, 8.4]] }, { wait: 'cast', most: 5 }, { carry: [2.2, 9.2], to: 'yard' }, 'The big light finds us. All nineteen of us, and Edda, on the grass.', 'tower: There you...', '!explosion_big', { blown: true, _out: null, boom: [[-15, -9, 5], [-17.5, -6, 3.6], [-9, -14, 4]] },
                    'The tower looks down, as if it had dropped something. Then it goes after it.', { down: true, boom: [[-12, -17, 4], [-21, -4, 4], [-30, -6, 4]] }, { wait: 2 }, 'The white wall lies down on its face, one piece after the other.', 'It is quite still. Edda counts us, with her finger.', 'edda: Twenty. ...Somebody is missing.', 'It is the first time that anybody has said so. We say his name, all of us, until it is not difficult any more.']);
// ---------- away ----------
const AWAY = (s) => ['harold: Mind the middle. It is nailed, but mind it.', { boards: true }, { walk: 'me', by: [[32.3, -59.8]], on: true }, { wait: 'cast', most: 13 }, { rides: ['whiteboat', 0.36, 0.14, -0.95, 0] },
    s.trust ? 'We get in, one after the other. It has never been so full, and it has never been so quiet.' : 'We get in, one after the other. Then there is one place left over.',
    s.edda ? 'Edda gets in last. She does not look at the door in the bottom. She puts her foot on it.' : 'Edda has not come. “Somebody has to be here on Monday,” she said, “for the coats.”',
    ...(s.trust ? ['Ned has his suitcase between his feet. He has still not looked what is in it. He says that he is saving it.']
        : [{ see: [31.2, -57.2], far: 19, up: 0.42, back: 0.91 }, 'Ned is still standing on the quay.', ...(s.edda ? ['edda: Ned.', 'He turns his head. He does know that it is him.'] : ['harold: Is he coming?']), 'ned: I have always lived here.', 'He says it as one says “no, thank you”.',
            s.sad ? 'I told him never to speak to me again. He looks as if he were wondering whether that counted.' : 'He asked me something once. I never did answer it.', { see: null }]),
    s.choice === 'in' ? 'Mr Fairweather sits among us, with a blanket round him. He asks where the boat is going. We do not know. He says that he has never asked before.' : s.choice === 'out' ? 'Mr Fairweather stands on the quay and waves. He waves until we cannot see him. I do not think that he can stop.' : 'Somewhere behind us Mr Fairweather is saying good night to everybody, one after the other. Nobody is there.',
    '!boat_row', { away: true, sky: 5.7 }, ...(s.trust ? [{ see: [36, -66], far: 33, up: 0.42, back: 0.9 }, { wait: 6 }]
        : [{ see: [31.4, -58], far: 27, up: 0.36, back: 0.93 }, { wait: 6 }, { see: [36, -56], far: 30, up: 0.2, back: 0.98, turn: Math.PI }, { wait: 3 }, 'He does not wave. He stands quite still.', { see: [34, -60], far: 74, up: 0.16, back: 0.99, turn: Math.PI }, { wait: 5 }, 'He goes on standing there, until there is more mist than boy.', { wait: 2 }]), 'Ten minutes go by.', '!boat_row', 'Nobody says anything. Then it is eleven.', { wait: 2 }, 'stern: Twelve.', { end: true }];
// ---------- what my understudy would do ----------
const HINTS = [
    [(s) => s.cell && !s.gotMatch, 'You are in the Quiet Room. Look at the wall. People have had a lot of time in here, and one of them has put something behind a brick.'],
    [(s) => s.cell, 'I would sleep on it. They let one out in the morning. It says PATIENCE on the door.'],
    [(s) => !s.gone, 'I would meet everybody. The man in the good coat is leaving tonight. When you are tired of it all, there is your bunk.'],
    [(s) => !s.coat, 'There is a coat on the washing line in the yard. I would ask Edda about it. By day: she irons.'],
    [(s) => !s.gotSpoon, 'Edda has been here for nine years. I would ask her if there is a way out. She will not say it twice.'],
    [(s) => (s.dug ?? 0) < 3, 'You have a spoon, and there is a loose board under the end bunk. It takes some nights. I would not trust anybody who worries about one.'],
    [(s) => !s.gotMatch, 'There is a match on this island, I am told. It is where nobody goes who does not have to. I would tell Mr Fairweather that I do not live here. And if the words will not come any more, I would talk to the tower at night. They fetch one at once.'],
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
    says: 'EARLY RELEASE. A white wall with flowers painted on it. Everybody there has always lived there. This is a darker island than the others.',
    hour: 8.4, moon: 0.5, weather: 'mist', sky: (s) => (s.night ? 0.5 : null),
    gift: { coins: 120, things: { 'f.stove': 1 } },
    // from the moment one has been let in there is no way off but the one that one makes
    held: { if: (s) => s.inside, says: (s) => (s.cell ? 'Home. I think of the way there. It begins on the other side of that door.' : s.blown ? 'Not in my boat. That was never seen again. There is the white one, and there are nineteen of us.' : 'Home. I know the way. It is only that they have put a wall across it, and my boat is still having its little service.'), wakes: (s) => (s.cell ? [-44, 44] : s.choice ? [16, -32] : s.blown ? [3, 10] : [-44, 9]) },
    leaves: (s, has) => (has('release.ned.came') || has('release.ned.stayed') ? [] : [s.trust ? 'release.ned.came' : 'release.ned.stayed']),   // (how it went the first time is how it went)
    end: (s) => (s.edda ? (s.trust ? 'Nineteen' : 'Eighteen') + ' of you, and Edda. She hung her coat on your fence, to dry, and it has your name in it now. A stove has come with the post, and 120 coins. Nobody has written from whom.'
        : (s.trust ? 'Nineteen' : 'Eighteen') + ' of you. As you rounded the point there was still a light in the yard: she had sat down on the step, to finish her row. A stove has come with the post, and 120 coins. Nobody has written from whom.'),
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
        ['boatsign', 9.4, 41.4], ['campgate', 1.2, 26, 0], ['campsign', -4.6, 32, 0.2, { w: 2.7, says: () => ['YOU MAY LEAVE', 'AS SOON AS YOU NO LONGER', 'WANT TO.'] }], ['campwall', -1.8, 26, 0, { to: [-21, 26], painted: true }], ['campwall', 4.2, 26, 0, { to: [21, 26], painted: true }], ['flowers', -5.4, 28], ['flowers', 7.6, 28], ['lamp', -8.4, 32], ['lamp', 10.4, 32], ['gramophone', 7.4, 35.4, -0.3], ['bench', -8.6, 38, 0.6],
        // the yard
        ['campwall', -21, -17, 0, { to: [-3, -17], falls: 0.9 }], ['campwall', -3, -17, 0, { to: [21, -17] }], ['campwall', -21, 25.4, 0, { to: [-21, 14] }], ['campwall', 21, 25.4, 0, { to: [21, 14] }], ['campwall', -21, 8, 0, { to: [-21, -17], falls: 0.5 }], ['campwall', 21, 8, 0, { to: [21, -17] }],
        ['watchtower', -15, -9], ['campbell', 7.4, -7.4], ['daysboard', -5.2, -8.8, 0.1], ['campsign', 13.6, -10.6, -0.25, { w: 2.9, says: () => ['QUESTIONS WILL BE ANSWERED', 'UNTIL THEY STOP.'] }], ['campsign', -12.6, 9.4, 0.3, { w: 2.6, says: () => ['THE WALL IS', 'FOR YOUR SAFETY.', 'PLEASE DO NOT ASK', 'FROM WHAT.'] }], ['campstand', 1.4, -8.4], ['campline', 14.2, -1.6, -0.5], ['deadcoat', 14.2, -1.6, -0.5, { if: (s) => s.gone }], ['lamp', -12, 13.6], ['lamp', 13, 16], ['crates', -17.2, 19.4, 0.3, { seed: 11 }], ['barrels', 17, -11.6],
        // the hut
        ['camproom', -45, -3, 0, { w: 23, d: 11, wall: 0x9fb0a6, falls: 0.35 }], ['bunks', -53.2, -6.6, 0, { n: 3 }], ['bunks', -45, -6.6, 0, { n: 3 }], ['bunks', -36.8, -6.6, 0, { n: 3 }], ['campsign', -49.2, 4.6, 0.12, { w: 2.7, says: (s) => (s.sawNewSign ? ['THE FLOOR IS FINISHED.', 'PLEASE DO NOT', 'IMPROVE IT.'] : ['ANYBODY FOUND MISSING', 'WILL BE ASKED', 'TO EXPLAIN.']) }], ['heater', -49.6, -1.4], ['looseboard', -36.4, -2.6], ['smallpicture', -40.9, -8.42], ['bench', -31, 6, 0.6], ['lamp', -29, 13],
        // the director's house
        ['camproom', 40, -4, 0, { w: 19, d: 10, wall: 0xf0dfc0, trim: 0x6f9fb0, falls: 0.7, carpet: true }], ['campdesk', 39, -3.4], ['cabinets', 46.4, -7.6], ['mailbag', 34.4, -6.8, 0.4], ['tinshelf', 32.4, -2, Math.PI / 2], ['directorbed', 47, -1.6], ['whitefence', 26, 14, 0, { to: [39, 14] }], ['whitefence', 43, 14, 0, { to: [58, 14] }], ['flowers', 34, 4], ['flowers', 45, 4], ['lamppole', 55, -10],
        // the quarry
        ['quarryface', -36, -50], ['powderhut', -20.6, -44, -0.5], ['handcart', -30, -35, 0.6], ['marble', -44, -36, 0.4, { seed: 5 }], ['marble', -26.4, -46.6, 0.8, { seed: 8 }], ['crates', -49, -31, 0.2, { seed: 3 }],
        // the quay behind
        ['quay', 32, -58.4, Math.PI, { w: 28, d: 5 }], ['whiteboat', 32, -62.9], ['campsign', 25.2, -52.8, 0.3, { w: 2.7, says: () => ['ESCAPES ARE CANCELLED', 'UNTIL EVERYBODY IS BACK.'] }], ['goodbyemat', 32, -56.8, 0, { y: 0.06 }], ['suitcase', 29.3, -53.6, 0.5, { if: (s) => s.trust && s.blown && !s.boards && !s.away }], ['bollard', 25, -59.4], ['bollard', 39, -59.4], ['lantern', 42.6, -56], ['netpile', 21.8, -55], ['crates', 25.6, -33, 0.5, { seed: 7 }], ['barrels', 40.6, -30],
        // the Quiet Room
        ['cellroom', -44, 42], ['plank', -46.4, 40.4], ['wornsign', -47.86, 43, Math.PI / 2, { now: ['SOLITUDE WILL CONTINUE', 'UNTIL YOU', 'FEEL AT HOME.'], was: ['BEATINGS WILL CONTINUE', 'UNTIL', 'MORALE IMPROVES.'] }],
    ],
    extras: CROWD,
    // where they come and go, if they come from somewhere else or go there
    doors: [[1.2, 28], [-18.8, 11], [18.8, 11], [-24.6, 11], [-27.4, -9.6], [24.2, 11], [55.8, -13.2], [-28.6, -23.4], [51.4, -22.6], [15, -31], [-38, 51]],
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
            enter: (s) => !s.came && [{ came: true }, 'There are flowers painted all along the wall. They are painted on this side.', 'Two people in white are very gentle with my boat.'],
            spots: {
                wall: { name: 'the painted flowers', at: [-10, 26.4], r: 2, h: 2.4, stand: [-9.4, 29.4], look: 'Every one of them has a face, and every face is looking at the boat.', no: { Take: 'They do not come off. Somebody has tried, with a fingernail.', Use: 'I smell one. Paint.' } },
                gate: { name: 'the gate', at: [1.2, 26.4], r: 1.4, h: 2.6, stand: [1.2, 29.4], look: 'A white gate. I look for the lock. There is none.', no: { Open: 'fairweather: One moment. One has to sign first.', Use: 'fairweather: One moment. One has to sign first.' } },
                horn: { name: 'the gramophone', at: [7.4, 35.4], r: 0.6, h: 1.5, stand: [6.6, 37.6], look: 'It plays the same eight bars. The record is not broken. It was made like that.', no: { Take: 'I lift the needle. It is much worse without. I put it back.', Use: 'I lift the needle. It is much worse without. I put it back.', Open: 'There is somebody’s name scratched inside the lid. It has been polished, but one can still feel it.' } },
                rowboat: { name: 'your rowing boat', at: [9.4, 41.4], r: 0.9, h: 1.4, stand: null, verb: 'Walk to', boat: true, look: 'My boat. I tied it with a good knot. Somebody is looking at the knot.' },
            },
            exits: [{ to: 'yard', at: [1.2, 27.6], goal: [1, 18], sign: false, if: () => false }],
        },
        yard: {
            name: 'the yard', area: [-21.4, -18, 21.4, 25.9], view: { at: [0.6, 2.4], far: 29, up: 0.58, back: 0.82 },
            open: (s) => s.inside && !s.cell, back: (s) => (s.cell ? [-44, 44] : [1, 34]), shut: 'fairweather: One moment. One has to sign first.',
            enter: (s) => (!s.counted ? [{ counted: true }, 'fairweather: Good morning.', 'one: I have always lived here.', 'two: I have always lived here.', 'It goes along the row, quite softly, like a cough in a church.', 'ned: I have always lived here.', 'He came yesterday. He has still got the suitcase in his hand.', 'Then it is my turn. Nobody looks round. They wait. They are very good at it.', { wait: 2 }, 'After an hour I say it, too. “I have always lived here.” It is only words.', 'fairweather: Thank you. Is anybody missing?', 'all: Nobody is missing.', { sawCount: true }]
                : s.gone && !s.night && !s.blown && !s.sawGap ? ['There is a gap in the front row, just as wide as a man.', 'fairweather: Good morning. Is anybody missing?', 'all: Nobody is missing.', { sawGap: true }, { wait: 'cast', most: 4 }, 'They take one step to the left, all of them. Now there is no gap.']
                : dark(s) && !s.beam && [{ beam: true }, 'The big light goes round the yard, and round again. It goes the same way every time. I could count it.']),
            spots: {
                tower: { name: 'the tower', at: [-15, -9], r: 1.8, h: 8, stand: [-11.6, -5], if: (s) => !s.blown, look: (s) => ((s.dug ?? 0) >= 3 ? 'I know something about it that it does not know.' : 'WELL-WISHER, it says on it. At night it has a light, and the light has somebody behind it.'), no: { Open: 'There is no door. There is a ladder, and it has been drawn up.', Use: 'I lean on it. It gives a little. That is not what one wants of a tower.' } },
                fallen: { name: 'what is left of the tower', at: [-9, -13], r: 2, h: 1.4, stand: [-6, -9], if: (s) => s.blown, look: 'It does not say WELL-WISHER any more. It says WELL.' },
                bell: { name: 'the bell', at: [7.4, -7.4], r: 0.7, h: 2.6, stand: [7.6, -4.8], look: 'It says MORNING on the one side. On the other side it says EVENING. There is nothing in between.', no: { Use: 'Everybody in the yard looks at the ground. I let go of the rope.', Open: 'It is as open as a bell can be.', Take: 'I should be heard.' } },
                chart: { name: 'the board', at: [-5.2, -8.8], r: 1.1, h: 2.2, stand: [-5, -6.2], look: (s) => (s.blown ? '“DAYS SINCE ANYBODY LEFT: 0.” Today it is true.' : s.gone ? '“DAYS SINCE ANYBODY LEFT: 0.” It was 0 yesterday, too. I had thought that it was a joke.' : '“DAYS SINCE ANYBODY LEFT: 0.” There is only the one hook, for only the one figure.'), no: { Take: 'The nought? It has been painted on.', Use: 'I look on the back of it. There is another 0 there, in case the first one should be worn out.' } },
                questions: { name: 'the notice', at: [13.6, -10.6, 1], r: 1.2, h: 1.2, stand: [12.6, -7.8], look: '“QUESTIONS WILL BE ANSWERED UNTIL THEY STOP.” I read it again. It does not say which of the two.', no: { 'Talk to': 'I have a question. I notice that I have stopped.' } },
                wallsign: { name: 'the notice about the wall', at: [-12.6, 9.4, 0.8], r: 1, h: 1.6, stand: [-11.4, 11.8], look: (s) => (s.blown ? '“THE WALL IS FOR YOUR SAFETY.” It is lying down. We are all quite safe.' : '“THE WALL IS FOR YOUR SAFETY. PLEASE DO NOT ASK FROM WHAT.” I had not been going to. Now I am.') },
                gatein: { name: 'the gate', at: [1.2, 25.4], r: 1.6, h: 2.4, stand: [1.2, 22.6], look: (s) => (s.blown ? 'The gate is still shut. There is no wall on either side of it.' : 'The gate, from the inside. There are no flowers on this side.'), no: { Take: 'It is the only thing here that nobody has tried to take.' } },
                coat: { name: 'the good coat', at: [14.2, -1.6, 1], r: 0.9, h: 1.6, stand: [12.6, 1], if: (s) => s.gone, look: (s) => ['It is a good coat, with a 20 on it. It is wet through. It smells of the sea.', !s.sandwich && 'There is a sandwich in the pocket. He was saving it for the journey.', { sandwich: true }], no: { Take: 'edda: Leave it. Somebody will be cold on Monday.', Open: 'There is a name sewn into it. And under that name another. And another.', Use: 'I button it. It seems the least that one can do.' } },
            },
            exits: [{ to: 'hut', at: [-18.6, 11], goal: [-30, 10], sign: 'BEDS', if: (s) => !s.blown }, { to: 'office', at: [18.6, 11], goal: [28, 11], sign: 'MR FAIRWEATHER', if: dark }, { to: 'jetty', at: [-2, -14.6], carry: [14, -31], name: 'the hole in the wall', sign: false, if: (s) => s.blown }],
        },
        hut: {
            name: 'the hut', area: [-66, -20, -21.5, 25.9], view: { at: [-44.4, -0.6], far: 26, up: 0.6, back: 0.8 },
            open: (s) => s.inside && !s.cell && !s.blown, back: (s) => (s.cell ? [-44, 44] : s.blown ? [3, 10] : [1, 34]), shut: (s) => (s.blown ? 'There is nobody in it any more. That was the idea.' : 'fairweather: One moment. One has to sign first.'),
            enter: (s) => !s.sawHut && [{ sawHut: true }, 'It has no roof. “It is on order,” says a notice. “Meanwhile, please enjoy the stars.”'],
            spots: {
                bunk: { name: 'my bunk', at: [-45, -6.6], r: 1.2, h: 1.6, stand: [-45, -3.8], verb: 'Use', look: 'Number Twenty-One. The mattress has a dent in it, just my size. I did not make it.', no: { Open: 'I turn down the blanket. There is a mint on the pillow.', Take: 'It is screwed to the floor. So is the pillow.' } },
                floor: { name: 'the loose board', at: [-36.4, -2.6], r: 0.9, h: 0.5, stand: [-36.4, -0.8], look: (s) => (s.laid ? 'There is a bit of string between the boards. One would have to know.' : (s.dug ?? 0) >= 3 ? 'Eleven metres, by spoon.' : s.gotSpoon ? 'It is the end board, under the end bunk, as she said.' : 'One of the boards has no nails in it. It has the holes.'), no: { Open: (s) => (s.gotSpoon ? 'I would need the spoon for that.' : 'I lift it with one finger. Earth. I let it down again, and look at the ceiling. There is no ceiling.'), Use: 'It creaks. I say “Pardon” for it.' } },
                stove: { name: 'the stove', at: [-49.6, -1.4], r: 0.7, h: 1.8, stand: [-48.4, 0.8], look: 'It is painted on the front to look as if there were a fire in it.', no: { Open: 'There is a notice in it: “THANK YOU FOR NOT NEEDING THIS.”', Use: 'I warm my hands at the painting. One gets into the habit.' } },
                notice: { name: 'the notice on the floor', at: [-49.2, 4.6, 0.8], r: 1.1, h: 1.4, stand: [-48.4, 7], look: (s) => (s.sawNewSign ? '“THE FLOOR IS FINISHED. PLEASE DO NOT IMPROVE IT.” Nobody has said anything to me about it. They look at me, and then at the notice.' : '“ANYBODY FOUND MISSING WILL BE ASKED TO EXPLAIN.”') },
                sleepers: { name: 'the others', at: [-53.2, -6.6], r: 1.6, h: 1.6, stand: [-53.2, -3.6], if: (s) => dark(s) && !s.woken, look: 'Seventeen people, asleep on their backs. Their lips are moving, all at the same time. I know the words.', no: { 'Talk to': 'one: ...always lived here...', Use: 'Not by myself. Edda would know how.' } },
                home: { name: 'a picture of home', at: [-40.9, -7.9, 0.9], r: 0.5, h: 0.8, stand: [-40.9, -4], look: 'A small picture of an island. It might be mine. I look at it until I am quite sure, and then it is a picture again.', no: { Take: 'It is screwed to the wall. Somebody has tried, with a spoon.', Use: 'I put it straight. In the morning it will be crooked again. I am not the only one who looks.', Open: 'There is a wall behind it.' } },
            },
            exits: [{ to: 'yard', at: [-24.4, 11], goal: [-13, 11] }, { to: 'quarry', at: [-27.4, -10], goal: [-30, -27], sign: 'WORK', if: (s) => !s.night }],
        },
        office: {
            name: 'the other lawn', area: [21.5, -20, 66, 25.9], view: { at: [40.6, 0.6], far: 28, up: 0.6, back: 0.8 },
            open: (s) => dark(s) && !s.cell, back: (s) => (s.cell ? [-44, 44] : s.blown ? [3, 10] : s.inside ? [12, 12] : [1, 34]), shut: (s) => (s.blown ? 'There is nothing left there to be afraid of.' : 'tower: That lawn is for later.'),
            enter: (s) => !s.seenOffice && [{ seenOffice: true }, 'His house has no lock on it. Nothing here has. I suppose that nobody has ever come by himself.', 'There is a light here, too. It has got its own pole.'],
            spots: {
                bedded: { name: 'Mr Fairweather, asleep', at: [47, -1.6], r: 1.2, h: 1.1, stand: [45, 0.6], look: 'He sleeps on his back, like all of them. His lips are moving, too. It is the same words.', no: { 'Talk to': 'fairweather: ...always lived here...', Take: 'And then what would I do with him?', Use: 'I pull up his blanket. I do not know why. I would do it again.', Open: 'No.' } },
                desk: { name: 'the desk', at: [39, -3.4], r: 1.2, h: 1.1, stand: [39, -1.2], look: ['There is a letter on it, from the company. It is very short. “IS ANYBODY MISSING?”', 'And his answer, ready for the post. “NOBODY IS MISSING.” Under it there is a pile of the same answer, with the dates left open.'], no: { Open: 'Pencils. They have all been sharpened down to the same length.', Take: 'I read it again. I leave it where it is. Somebody ought to find it.' } },
                drawer: { name: 'the drawer marked FRIDAY', at: [46.4, -7.6, 0.5], r: 0.8, h: 1, stand: [46, -5], verb: 'Open', look: 'A cabinet with a drawer for every day. SATURDAY has never been opened. The key is still taped to it.', no: { Take: 'The drawer? One might look into it first.' } },
                sack: { name: 'the mailbag', at: [34.4, -6.8], r: 0.7, h: 1.1, stand: [34.8, -4.4], verb: 'Open', look: 'A mailbag, quite full. “UNDELIVERABLE”, says the label. “ADDRESSEE HAS ALWAYS LIVED HERE.”', no: { Take: 'It is nine years of post. I can hardly lift it. I look for the names that I know.' } },
                tins: { name: 'the shelf of tins', at: [32.4, -2, 0.5], r: 0.8, h: 1.5, stand: [34.6, -1.4], look: 'A tin for every number. In each of them there is a card with a name on it, and whatever was in the pockets.', no: { Take: 'All of them? I cannot carry all of them. I say them over to myself, as many as I can.' } },
            },
            exits: [{ to: 'yard', at: [24.4, 11], goal: [13, 11] }, { to: 'jetty', at: [56, -13.4], goal: [48, -25], sign: 'TO THE QUAY' }],
        },
        quarry: {
            name: 'the quarry', area: [-66, -64, -3, -20.1], view: { at: [-34, -37], far: 25, up: 0.55, back: 0.84 },
            open: (s) => s.inside && !s.night && !s.cell, back: (s) => (s.cell ? [-44, 44] : s.blown ? [3, 10] : s.inside ? [-30, 9] : [1, 34]), shut: 'tower: No work after dark. You will tire yourself.',
            enter: (s) => !s.sawQuarry && [{ sawQuarry: true }, 'We take stones out of the hill, and put them on a cart. In the afternoon we put them back.'],
            spots: {
                face: { name: 'the hill', at: [-36, -48], r: 3, h: 4, stand: [-36, -42.4], look: 'It is exactly as large as it was yesterday. Every stone has been in my hands.', no: { Use: 'I take a stone out, and put it on the cart. It is surprising how quickly one feels useful.', Take: 'I take a stone out, and put it on the cart. It is surprising how quickly one feels useful.' } },
                shed: { name: 'the powder hut', at: [-20.6, -44], r: 1.2, h: 2.6, stand: [-22, -40.8], look: '“DANGER”, it says, and under it, smaller: “IF YOU ARE STILL WORRIED ABOUT SUCH THINGS.” Pim wears the key round his neck.', no: { Open: 'It is locked. Pim has the key.', Use: 'It is locked. Pim has the key.' } },
                cart: { name: 'the cart', at: [-30, -35], r: 1, h: 1.2, stand: [-29, -32.8], look: 'It has a bell on it, so that one can hear where one is.', no: { Use: 'I push it to the end, and back. It rings all the way.' } },
            },
            exits: [{ to: 'hut', at: [-28.6, -23.4], goal: [-27.6, 6] }],
        },
        jetty: {
            name: 'the quay behind', area: [4, -70, 66, -20.1], view: { at: [33, -48], far: 30, up: 0.55, back: 0.84 },
            open: (s) => s.night && !s.cell, back: (s) => (s.cell ? [-44, 44] : s.inside ? [12, 12] : [1, 34]), shut: 'tower: The quay is for people who are leaving.',
            enter: (s) => [s.blown && !s.outside && { outside: true }, !s.sawQuay && [{ sawQuay: true }, 'So this is where they leave from. Somebody has put out a mat. It says GOODBYE.']],
            spots: {
                whiteboat: { name: 'the white boat', at: [32, -61, 0.2], r: 2.6, h: 2, stand: [32, -58], look: (s) => (s.blown || s.harold ? 'He has put eleven nails into that door. He says that he counted.' : ['A clean white boat with cushions in it. In the middle of the bottom there is a door.', 'The hinges have been oiled.', { sawDoor: true }]), no: { Open: (s) => (s.harold ? 'It is nailed shut. That was the last time.' : 'I put my hand on the bolt. I take it away again.'), Use: (s) => (s.blown ? AWAY(s) : s.harold ? 'Not without the others.' : 'I am not getting into that.'), Take: 'By myself? There are seventeen people asleep over there.' } },
                cancelled: { name: 'the notice', at: [25.2, -52.8, 0.9], r: 1.2, h: 1.1, stand: [25.6, -50.2], look: '“ESCAPES ARE CANCELLED UNTIL EVERYBODY IS BACK.” I count on my fingers who is not back. I need both hands.' },
                deep: { name: 'the water', at: [18.8, -62, 0.1], r: 1.4, h: 0.6, stand: [20.4, -57.6], look: 'It goes down very quickly here. It is quite clear. I do not look for long.' },
            },
            exits: [{ to: 'office', at: [51.4, -22], goal: [55.4, -10.6], if: (s) => !s.blown }],
        },
        cell: {
            name: 'the Quiet Room', area: [-66, 26.1, -24.1, 64], view: { at: [-44, 41.6], far: 17, up: 0.72, back: 0.7 },
            open: (s) => !!s.cell, back: (s) => (s.blown ? [3, 10] : s.inside ? [-44, 9] : [1, 34]), shut: 'Not there. Not of my own free will.',
            spots: {
                plankbed: { name: 'the plank', at: [-46.4, 40.4], r: 0.9, h: 0.8, stand: [-45.4, 42.2], verb: 'Use', look: 'A plank, a blanket and a mint.', no: { Take: 'It is a part of the wall. By now, so am I.', Open: 'I look under it. Dust, and a second mint.' } },
                scratches: { name: 'the scratches on the wall', at: [-43.4, 39, 0.8], r: 0.9, h: 1, stand: [-43.4, 41.6], look: (s) => ['Days, in bundles of five. A great many. And lower down, very small:', '“THE TOWER STANDS ON SAND. T.”', { sand: true }, 'And under that: “THE THIRD BRICK IS A LIAR.”', !s.sawHand && 'I look at the rest of it. “I have always lived here. I have always lived here. I have...”', !s.sawHand && { sawHand: true }, 'I know that hand. It makes its l’s as I do. It makes everything as I do.'], no: { Use: 'I add one. It is what one does.' } },
                brick: { name: 'the third brick', at: [-41, 39, 0.6], r: 0.4, h: 0.6, stand: [-41.4, 41.4], look: (s) => (s.gotMatch ? 'An empty place behind a brick. It is the only thing here that belonged to him.' : 'It looks like the others. It looks a little too much like the others.'), no: { Use: 'I press it. It is not that kind of brick.' } },
                worn: { name: 'the notice on the wall', at: [-47.6, 43, 1.2], r: 0.8, h: 1.1, stand: [-45.6, 43], look: ['“SOLITUDE WILL CONTINUE UNTIL YOU FEEL AT HOME.”', 'The paint has come off here and there. There is an older notice under it: “BEATINGS WILL CONTINUE UNTIL MORALE IMPROVES.”', 'They have changed the wording.'], no: { Use: 'I rub at the paint with my thumb. A little more of the old one comes out. I stop.', Open: 'I rub at the paint with my thumb. A little more of the old one comes out. I stop.' } },
                door: { name: 'the door', at: [-41.2, 45, 0.2], r: 0.7, h: 2, stand: [-41.6, 43.6], look: 'There is no handle on this side. There is a small sign where the handle would be: “PATIENCE.”', no: { Open: 'It will be opened in the morning. It says so, in enamel. One has to sleep on it.', Use: 'I knock. “Come in,” says somebody outside.', 'Talk to': 'tower: Hush. It is the Quiet Room.' } },
                home2: { name: 'a picture of home', at: [-45.4, 39, 1], r: 0.4, h: 0.8, stand: [-44.8, 41.6], look: 'Somebody has drawn an island on the wall, with a nail. There is a house on it, and somebody in the door. They have gone over that part a great many times.', no: { Take: 'One would have to take the wall.', Use: 'I follow the shore with my finger, all the way round. It takes a while. That is what it is for.' } },
            },
            exits: [],
        },
    },
    voices: {
        tower: { at: [-15, -9], h: 9, color: '#ffe9a0', voice: { hz: 300, rate: 26 } },
        one: { at: [-5.25, 4.4], h: 2, color: '#c6d2dc', voice: { hz: 232, rate: 24 } }, two: { at: [-3.15, 4.4], h: 2, color: '#c6d2dc', voice: { hz: 150, rate: 24 } }, stern: { at: [38, -76], h: 2.6, color: '#a8e6b0', voice: { hz: 268, rate: 36 } },
        all: { at: [1, 5.6], h: 2.4, color: '#c6d2dc', voice: { hz: 200, rate: 22 } },
    },
    // ---------- the people ----------
    people: {
        double: understudy({ at: (s) => (s.away ? null : s.cell ? [-47.4, 44.2] : !s.blown ? [-55, 1.2] : s.outside || s.choice ? [22.4, -44] : [-5.4, 6.2]), yaw: 0.7, hints: HINTS, parts: ['I have always lived here.', 'I have ALWAYS lived here.', 'I have...'] }),
        fairweather: {
            name: 'Mr Fairweather', at: (s) => (!s.inside ? [3.4, 31.4] : s.blown ? (s.choice === 'in' ? (s.boards ? [32, -60.3] : [29.4, -53.6]) : s.choice === 'out' ? [41, -52.6] : [3.4, 4.6]) : s.night ? null : [1.4, -5]), yaw: 0.1, pose: (s) => (s.choice === 'in' && s.boards ? seat(0, 0.95, Math.PI) : s.choice === 'out' && s.away ? { does: 'Wave' } : {}), voice: { hz: 178, rate: 31 }, color: '#ffe08a',
            look: { hair: 1, hairColor: 4, top: 4, topColor: 5, bottom: 0, bottomColor: 5, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 0 },
            seen: (s) => (s.blown ? 'He is standing in his nightshirt, among the bricks. He looks at the place where the wall was. “I have always lived here,” he says. Not to me.' : 'A quiet man in a good cardigan. He looks at me as if I were just about to remember something, and he had all day.'),
            declines: 'Thank you. We shall put it in a tin.',
            talk: {
                hello: (s) => (s.blown ? ['fairweather: Good morning. Is anybody missing?', 'Nobody says that nobody is.', 'fairweather: ...Is it morning?'] : s.inside ? ['fairweather: And how long have you lived here, Twenty-One?', (s.days ?? 0) >= 3 && 'I had another answer. I look for it where I have always kept it.'] : s.metF ? 'fairweather: Now, where were we? Your name.' : [{ metF: true }, 'fairweather: There you are. We had begun to wonder. My name is Fairweather. I look after things here.']),
                lines: (s) => (s.blown ? [
                    ['why', 'Why did you do it?', 'fairweather: They were all so far from home when they came. And then, one morning, they were not.'],
                    ['who', 'Who told you to?', ['fairweather: There is a letter, every Monday. It asks if anybody is missing. I write back that nobody is.', 'And how long have YOU lived here?', 'fairweather: I have always...', 'He stops. One can see that nobody has ever asked him.']],
                    ['room', 'There is room in the boat.', ['fairweather: For me? But I have not been...', 'He looks for the word on his clipboard. He has not got a clipboard.', { choice: 'in' }, (o) => (o.edda ? 'Edda says nothing. She looks at him, and then at the hole in the wall, and then she nods.' : 'Pim opens his mouth, and shuts it again. Then he goes and fetches a blanket.'), { carry: [16, -32], to: 'jetty' }], null, true],
                    ['next', 'There is always a next boat.', ['fairweather: Of course. When?', 'I do not answer. I think that he has begun to count.', { choice: 'out' }, 'We go out where the wall was.', { carry: [16, -32], to: 'jetty' }], null, true],
                ] : s.inside ? [
                    ['when', 'When may I go home?', ['fairweather: As soon as you no longer want to. It is not a trick. Look at Twenty. He is leaving tonight.'], (o) => !o.gone],
                    ['tob', 'Where is Tobias?', ['fairweather: Who?', 'Number Twenty. He had a good coat.', 'fairweather: Nobody is missing. You said so yourself, this morning.'], (o) => o.gone && (o.days ?? 0) < 3],
                    ['since', 'Since yesterday.', ['fairweather: A great many people say that, at first.', 'He is not cross. It would be easier if he were.'], (o) => (o.days ?? 0) < 2],
                    ['song', 'What is that song?', ['all: Thank you for the porridge, thank you for the wall, thank you that there is nothing we are needing any more at all...', 'fairweather: They do that by themselves. We never taught it to them.'], (o) => (o.days ?? 0) < 1],
                    ['no', 'I do not live here.', ALONE, (o) => (o.days ?? 0) < 3, true],
                ] : [
                    ['mistake', 'I think that there has been a mistake.', ['fairweather: Yes. You were away. It is all in your file. But nobody is cross.']],
                    ['leave', 'I shall just go back to my boat.', ['fairweather: Of course. As soon as it has had its little service.', 'I look round. The two in white are rolling up my rope. They do it beautifully.']],
                    ['name', 'My name is...', ['fairweather: Oh, we shall not be needing that.', '!clunk', 'He writes it on a card, and puts the card into a tin, and shuts the lid. I feel it go.', 'fairweather: Twenty-One. And here, please. It only says that you came by yourself.', { act: 'Gather', for: 1.2 }, '“IT WAS MY OWN IDEA”, says the form. Somebody has signed it already. It is my signature.', { walk: ['white', 'other'], by: ['me'] }, 'white: Shall we?', { _gate: true }, { walk: ['white', 'me', 'other'], by: [[1.2, 27.6]] }, { inside: true, _gate: false }, '!vault_door', { carry: [1.2, 10.2], to: 'yard' }], null, true],
                ]),
                leave: (s) => (s.blown ? 'I have to go now.' : s.inside ? 'I have always lived here.' : 'One moment.'), bye: (s) => (s.blown ? 'fairweather: Of course. Yes. Good... what is it, now? Good something.' : s.inside ? ((s.days ?? 0) >= 3 ? ['He nods.', 'I did not decide to say that. It was the only one left.'] : 'fairweather: There. It did not hurt.') : 'fairweather: Take all the time that you like. We do.'),
            },
        },
        tobias: {
            name: 'Tobias', at: (s) => (s.gone ? null : s._row ? [33.2, -59.6] : [-9.45, 4.4]), yaw: Math.PI, pose: (s) => (s._row === 'on' || s._row === 'out' ? { rides: seat(-1.25, 0).rides } : {}), voice: { hz: 142, rate: 33 }, color: '#ffc48a',
            look: { hair: 1, hairColor: 2, top: 4, topColor: 9, bottom: 0, bottomColor: 3, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 1, lashes: 0 },
            seen: 'He has brushed his coat. It is a good coat, with a 20 on it. He is the only one here who looks at things as if he were going to tell somebody about them.',
            declines: 'You keep it! I am travelling light.',
            talk: {
                hello: (s) => (s.metT ? 'tobias: Not long now!' : [{ metT: true }, 'tobias: You are new. I am Tobias. I mean, Twenty. No: Tobias! I may say it again, from tonight. I am being released.']),
                lines: [
                    ['where', 'Where are you going?', ['tobias: Home! There is a white boat, with cushions. I have a sandwich for the journey.', 'He shows me the sandwich. It is a very good sandwich.']],
                    ['first', 'What will you do first?', ['tobias: Light a candle in the window. So that she can see that I am back.', 'tobias: I had a match put by for it. But I hid it so well that I cannot get at it. They only take one in THERE if one says that one does not live here. And I have been so careful.']],
                    ['others', 'Has anybody written to you, from outside?', ['tobias: No. They will be so busy, being at home.', 'He stops for a moment. Then he brushes his coat again.']],
                ],
                leave: 'Good luck, Tobias.', bye: 'tobias: And you. It will be your turn before you know it.',
            },
        },
        edda: {
            name: 'Edda', at: (s) => (s.blown ? (!s.edda ? [12, 7] : s.choice === undefined && !s.outside ? [-1.6, 8] : s.boards ? [31.6, -60.3] : [35.6, -54.2]) : s._out ? [-1.6, 8] : s.night ? [-50.4, 1.2] : [11.6, 1.6]), yaw: (s) => (s.night ? 0.5 : -0.5), pose: (s) => (s.edda && s.boards ? seat(-0.4, -0.95, 0) : {}), voice: { hz: 158, rate: 23 }, color: '#b8d8e8',
            look: { hair: 6, hairColor: 4, top: 3, topColor: 8, bottom: 1, bottomColor: 8, shoes: 0, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 1 },
            seen: 'An old woman with an iron. She has a 12 on her apron. She does not say it with the others, and nobody asks her to. I think that they are a little afraid of her.',
            declines: 'Hang it over there.',
            talk: {
                hello: (s) => (s.blown ? (s.edda ? 'edda: I had forgotten how much sky there is behind it.' : 'edda: Off with you. I shall sweep up.') : s.night ? 'edda: Softly. They worry so.' : s.metE ? 'edda: Well?' : [{ metE: true }, 'edda: Twelve. You need not say it to me. I iron.']),
                lines: (s) => (s.blown ? [['come', 'Are you coming?', s.edda ? 'edda: I am. I have somebody to see about some freckles.' : 'edda: Where to? There was never anybody there. Go on. You are letting the cold in.'], ['hands', 'Are you all right?', 'edda: Ask me in ten minutes.']] : [
                    ['long', 'How long have you been here?', ['edda: Nine years. There is nobody left who came with me.', 'Were they released?', 'She irons for a while.', 'edda: Yes.']],
                    ['coat', 'That is Tobias’s coat.', ['edda: It is Twenty’s coat. On Monday there will be a new Twenty.', 'edda: They always come back on the Saturday, the coats. I wash the salt out. Then I iron.', { coat: true }], (o) => o.gone && !o.night],
                    ['boat', 'Where does the white boat go?', ['edda: Ten minutes out.', 'And then?', 'edda: I was released once. Seven years ago. There is a door in the bottom of it.', 'edda: I am a good swimmer. There was nowhere to swim to but here.', { truth: true }], (o) => o.coat],
                    ['out', 'Is there another way out?', ['edda: There were three of us, once, and we dug. Under the end bunk, the board without nails. I am the one who is left.', 'She puts down the iron, and takes something out of her sleeve.', { get: 'spoon', gotSpoon: true }, '!ui_find', 'edda: It has a good edge. Dig at night. And do not tell me how it goes. I could not bear it twice.'], (o) => o.coat && !o.gotSpoon],
                    ['boy', 'That boy told them.', ['edda: He does. And then he lies awake until you are back in your bunk.', 'edda: Somebody ought to tell him something true. He has not had anything true since he came.'], (o) => (o.dug ?? 0) >= 2 && !o.trust && !o.night],
                    ['tonight', 'It is tonight. Will you wake the others?', (o) => (!o.harold ? 'edda: And who is to row? Harold? Then Harold has to know which side he is on. Ask me again when he does.' : !o.gotMatch ? 'edda: And what will you light it with? Your good looks?' : ['edda: All of them?', 'All of them.', { walk: 'edda', by: [[-51, -3.4], [-38.6, -3.4]], pace: 1.5 }, 'She goes from bunk to bunk, and says one word into each ear. She has ironed all of their coats. She knows what is sewn into them.', '!puzzle_step', { woken: true }, { wait: 'cast', most: 5 }, 'Seventeen people sit up, one after the other, like lamps. It was their names.', o.edda ? 'edda: I shall need my other shoes.' : 'edda: That is that. I shall stay and make the beds.']), (o) => o.night && o.laid && !o.woken],
                    ['you', 'Come with us.', ['edda: I told them that I had nobody. It was easier. After some years it is even true.', 'She looks at her hand, as if something ought to be in it.'], (o) => o.gotSpoon && !o.edda],
                ]),
                leave: 'I will leave you to it.', bye: 'edda: Mind the light.',
            },
        },
        pim: {
            name: 'Pim', at: (s) => (s.blown ? (s.boards ? [35.1, -60.3] : s.choice === undefined && !s.outside ? [6.6, 7.6] : [30.6, -52.4]) : s._out ? [6.6, 7.6] : s.night ? [-34.4, 1.4] : [-24.6, -38.4]), yaw: (s) => (s.night ? 0.2 : -0.4), pose: (s) => (s.boards ? seat(...SEATS[17]) : {}), voice: { hz: 268, rate: 36 }, color: '#a8e6b0',
            look: { hair: 3, hairColor: 1, top: 3, topColor: 6, bottom: 0, bottomColor: 2, shoes: 1, shoeColor: 3, sole: 5, acc: 2, accColor: 8, skin: 2, lashes: 0 },
            seen: 'He is thin, quick and nineteen at the most, and there is black powder in the lines of his hands. He listens before he answers. Not to me: behind me.',
            declines: 'Is it on the list? If it is not on the list, I have not seen it.',
            talk: {
                hello: (s) => (s.blown ? 'pim: Did you SEE it? I mean, I am sorry. I mean, did you SEE it?' : s.gotPowder ? 'pim: Forty-one letters. I am on the ninth.' : s.metP ? 'pim: Quick, before they look.' : [{ metP: true }, 'pim: Stand on THIS side of me. No. That side. I am Fourteen. Pim.']),
                lines: (s) => (s.blown ? [['ok', 'It was very well laid, Pim.', 'pim: It was the sand. She always said that it was the sand.']] : [
                    ['what', 'What are we digging for?', ['pim: Nothing. That is what I like about it. One day they dug for something, and it was a long hole, and then nobody would say what it was for.', 'pim: So I prefer nothing.'], (o) => !o.night],
                    ['powder', 'I need some of your powder.', ['pim: No! No. If I am good, I am out by the spring. Mr Fairweather has promised.', 'pim: And I think that I have a sister. She has not written. For three years. So perhaps I have not.'], (o) => !o.gotPowder],
                    ['sister', 'Tell me about your sister.', ['pim: Ilse. If there is an Ilse. She writes everything down. When we were small she wrote me letters from the other end of the table.', 'pim: So it is funny, that she should have stopped.'], (o) => o.metP && !o.gotPowder],
                    ['now', 'What will you do when you are out?', ['pim: Answer them. One a day. I shall begin with the first, or she will not understand the jokes.'], (o) => o.gotPowder],
                ]),
                leave: 'They are looking.', bye: 'pim: I have ALWAYS lived here! ...There. That was for them.',
            },
        },
        harold: {
            name: 'the man with the lantern', at: (s) => (s.boards || s._row ? [35.9, -60.3] : s.blown ? [35, -57.6] : s.night ? [36.4, -55] : null), yaw: (s) => (s.blown ? 0.3 : -0.3), pose: (s) => (s.boards || s._row ? { rides: ['whiteboat', 3.92, 0.18, 0, s.boards ? -Math.PI / 2 : Math.PI / 2] } : {}), voice: { hz: 112, rate: 25 }, color: '#e8b8a0',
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
        // He came yesterday. He is the kindest person on the island, and he tells them everything.
        ned: {
            name: 'the boy with the suitcase', at: (s) => others(16, s).at, yaw: (s) => others(16, s).yaw, pose: (s) => others(16, s), voice: { hz: 290, rate: 27 }, color: '#e6d3a8',
            look: { hair: 2, hairColor: 3, top: 1, topColor: 4, bottom: 0, bottomColor: 4, shoes: 1, shoeColor: 2, sole: 2, acc: 0, accColor: 0, skin: 0, lashes: 0 },
            seen: 'Seventeen, or so it says on his collar. He came yesterday. He holds on to an empty handle, as if the suitcase were still on it.',
            declines: 'Ought you to have that? I only ask. I worry.',
            talk: {
                hello: (s) => (s.blown ? (!s.trust ? 'ned: I only came to see that you got off all right.' : s.outside ? 'ned: It was in the tower, with everybody’s. It is a little singed.' : 'ned: Is it far, home? I think that I have been there.') : s.night ? (s.woken ? 'ned: She said Ned. I turned round, and it was me.' : s.trust ? 'ned: ...is it far...' : 'ned: ...always lived here...') : s.sad ? 'He looks at his shoes. He has been told not to speak.' : s.trust ? 'ned: I have not said anything to anybody. It is very tiring.' : (s.dug ?? 0) >= 2 ? 'ned: Is it better now?' : s.metN ? 'ned: Did you sleep? You look as if you had not slept.' : [{ metN: true }, 'ned: I have always lived here. I came yesterday.']),
                lines: (s) => (s.blown || s.woken ? [
                    ['case', 'What was in the suitcase?', ['ned: I never looked. I thought that somebody would tell me.']],
                    ['come', 'You are coming with us, Ned.', ['ned: They will be one short in the morning, as it is.', 'He says it very kindly.'], (o) => o.blown && !o.trust],
                ] : s.night ? [['wake', 'Ned?', s.trust ? 'He is not asleep. “I am not worrying,” he whispers. “I am only lying here.”' : 'He turns over. He pulls the blanket up, and then, with one hand, he pulls up mine.']] : s.sad ? [
                    ['sorry', 'I am sorry. You did not deserve that.', ['ned: I did not know whether I might answer.', 'He breathes out. I think that he has been holding it since then.', { sad: null }]],
                ] : [
                    ['both', 'It cannot be both.', ['ned: That is what I said, too. Yesterday.']],
                    ['case', 'Where is your suitcase?', ['ned: They are looking after it. Everything in it was mine. I should not have known what to do with it.']],
                    ['keep', 'Can you keep a secret?', ['ned: Yes.', 'He thinks.', 'ned: No. I would worry.'], (o) => (o.dug ?? 0) < 2],
                    ['told', 'Why did you tell them?', ['ned: You were digging in the floor. In the middle of the night, with a spoon. I thought: that person is ill.', 'ned: They are so good with people who are ill.'], (o) => (o.dug ?? 0) >= 2 && !o.trust],
                    ['better', 'Yes. I am better.', ['ned: Oh, good.', 'He is so glad that he has to hold on to something. There is only the handle.'], (o) => (o.dug ?? 0) >= 2 && !o.trust],
                    ['true', 'I dig because I want to go home.', ['ned: But we have always...', 'He looks at his hand. It is closed round a handle, and there is nothing on the handle.', 'ned: Is it far?', 'I say that I do not know. I think that it is the first true thing that anybody has told him here.', 'ned: I shall go on worrying. But I shall do it quietly.', { trust: true }, '!puzzle_step'], (o) => (o.dug ?? 0) >= 2 && !o.trust],
                    ['angry', 'Do not ever speak to me again.', ['ned: No. Of course.', 'He goes on standing there. I do not think that he knows where one goes, after that.', { sad: true }], (o) => (o.dug ?? 0) >= 2 && !o.trust, true],
                ]),
                leave: 'Sleep well.', bye: (s) => (s.sad ? 'He nods.' : !(s.blown || s.woken) ? 'ned: I shall look in on you.' : s.trust ? 'ned: I shall stay near you, if I may.' : 'ned: Mind the step.'),
            },
        },
        // The two who walk people.
        white: {
            name: 'one in white', at: (s) => (!s.inside ? [7.6, 42] : s.night && !s.blown ? null : s.choice || s.outside ? null : [16.6, 3.4]), yaw: (s) => (s.inside ? -0.9 : 1.4), voice: { hz: 126, rate: 24 }, color: '#e8f0f4',
            look: { hair: 1, hairColor: 0, top: 3, topColor: 7, bottom: 0, bottomColor: 7, shoes: 1, shoeColor: 0, sole: 0, acc: 0, accColor: 0, skin: 1, lashes: 0 },
            seen: 'All in white, and very clean hands. One could not say that they are strong. One could only say that one goes where they go.', declines: 'We only walk people.',
            talk: { hello: (s) => (s.blown ? 'white: Is anybody going somewhere? We could walk with you.' : s.inside ? 'white: Are you lost, Twenty-One? We can walk you.' : 'white: Do not mind us. It is only a little service.'), lines: (s) => [['hurt', s.blown ? 'Which way did you come from?' : 'Do you ever hurt anybody?', s.blown ? 'white: We were walked here. It is a long time ago. It was no trouble.' : 'white: Nobody has ever fallen.']], leave: 'No, thank you.', bye: 'white: Another time.' },
        },
        other: {
            name: 'the other one in white', at: (s) => (!s.inside ? [11.4, 42.6] : s.night && !s.blown ? null : s.choice || s.outside ? null : [18, 5]), yaw: (s) => (s.inside ? -0.9 : -1.4), voice: { hz: 214, rate: 24 }, color: '#dfe8ee',
            look: { hair: 5, hairColor: 1, top: 3, topColor: 7, bottom: 0, bottomColor: 7, shoes: 1, shoeColor: 0, sole: 0, acc: 0, accColor: 0, skin: 2, lashes: 1 },
            seen: 'All in white. She keeps step with the other one, even when they are standing still.', declines: 'We only walk people.',
            talk: { hello: 'other: Yes?', lines: [['two', 'Why are there two of you?', 'other: So that there is somebody on each side.']], leave: 'Nothing.', bye: 'other: That is quite all right.' },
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
        'Talk to tower': (s) => (dark(s) ? CAUGHT(s) : ['I say good morning to it.', 'tower: Good morning. How long have you lived here?']),
        'Open gatein': (s) => (s.blown ? 'I open it, and go through it, and come back. It is only manners.' : s.night ? 'In that light?' : ['It is not locked. It has never been locked.', { act: 'Gather', for: 0.9 }, { _gate: true }, { wait: 1.2 }, 'There is the path. There is the sea. Where my boat was, there is only the knot.', 'Nobody calls. Nobody so much as looks up. I wait for somebody to stop me.', { _gate: false }, { wait: 1 }, 'I shut it again. From the inside.']),
        'Use gatein': 'I put my hand on it. It moves a little. It would open.',
        'Open tins': (s) => (s.gotPhoto ? 'I have what I came for. I read some more of the names, all the same.' : ['Number 12. A thimble, and a photograph. I put the photograph into my pocket.', { get: 'photo', gotPhoto: true }, '!ui_find', 'And number 21. There is a card in it. I read it twice, with my finger, like a child. That is me. That was me. I take that, too.', { myName: true }]),
        'Use tins': (s) => (s.gotPhoto ? 'I put them straight. It is not much, but they are straight.' : 'I should have to open one.'),
        'Open drawer': (s) => (s.gotList ? 'It is empty. He will think that he has been very quick.' : ['It runs very smoothly. There is one sheet of paper in it.', { get: 'list', gotList: true }, '!ui_find', '“FRIDAY: 12, 14, 21. AND 3, WHO KNOWS TOO MUCH ABOUT BOATS.”']),
        'Use drawer': (s) => (s.gotList ? 'It is empty. I shut it so that it does not click.' : 'It wants to be opened.'),
        'Open sack': (s) => (s.gotLetters ? 'The rest are for people who are not here any more. I close it again. I close it well.' : ['Letters. Hundreds. One name comes again and again, in the same round hand.', { get: 'letters', gotLetters: true }, '!ui_find', '“To Pim.” “To Pim.” “To Pim, if he is still cross.”']),
        'Use sack': 'I should have to open it.',
        'Open brick': (s) => (s.gotMatch ? 'There is nothing in it but the shape of a match.' : ['It comes out in my hand. Behind it there is a match, with a bit of paper round it.', { get: 'match', gotMatch: true }, '!ui_find', '“FOR THE CANDLE. T.”']),
        'Take brick': (s) => (s.gotMatch ? 'I leave it where he left it.' : ['It comes out in my hand. Behind it there is a match, with a bit of paper round it.', { get: 'match', gotMatch: true }, '!ui_find', '“FOR THE CANDLE. T.”']),
        'Give letters pim': ['He looks at the first one. He turns it over. He looks at the last.', 'pim: “Dear Pim. They write that you have always lived there. Then who was it who broke my kite?”', 'He does not say anything for some time. When he does, it is in another voice.', 'pim: He told me that I had no sister. He was so nice about it that I believed him.', '!key_type', 'He takes the key from his neck, and goes into the powder hut, and comes out with my lunch tin.', { lose: 'letters', get: 'powder', gotPowder: true }, '!puzzle_step', 'pim: How much did you need? Well. It is all of it.'],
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
        Use: 'I do something useful with it. Nobody is any better off, and that seems to be right.', with: 'I hold the one against the other. Somebody looks up. I stop.', had: 'I have it. I do not hold it up to show.', 'Walk to': 'Not that way.',
        person: { Open: 'They have been opened quite enough.', Take: 'I hold out my hand. They look at it as if it were a long time ago.', Use: 'I put a hand on a shoulder. It is all bones, and it stays quite still.' },
    },
    way: ['fairweather > mistake name', 'tobias > where first', 'DUSK', 'DAWN', 'edda > coat boat out', 'fairweather > no', 'MATCH', 'DAWN', 'DUSK', 'DIG', 'DAWN', 'DUSK', 'DIG', 'Open sack', 'Open drawer', 'Open tins', 'Give photo edda', 'Give list harold', 'DAWN', 'Give letters pim', 'ned > true', 'DUSK', 'Use powder floor', 'edda > tonight', 'Use match floor', 'fairweather > room', 'Use whiteboat'],
    knots: {
        DUSK: (s) => (s.blown || !s.inside ? null : s.cell ? 'Use plankbed' : s.night ? null : 'Use bunk'), DAWN: (s) => (s.blown || !s.inside ? null : s.cell ? 'Use plankbed' : s.night ? 'Use bunk' : null),
        MATCH: (s) => (s.blown || !s.inside || s.gotMatch ? null : s.cell ? 'Open brick' : s.night ? 'Talk to tower' : 'Use bunk'),
        DIG: (s) => (s.blown || (s.dug ?? 0) >= 3 || !s.has.includes('spoon') || !s.night || s.cell ? null : 'Use spoon floor'),
    },
};
