// The ways of the home island (Mikko 28.12.2026: "Kotisaarella pitää olla jotain tapahtumia ja jos ei näyttele mukana,
// niin joutuu jopa laitokseen. Kepeä alku"): a bell at which everybody turns to the sea, and now and then something all
// of them come together for. One acts along, or one does not. Who is seen not to, once too often, or asks why, is
// thought to be tired — and is fetched, very kindly, to have a rest (adventure/release.js). Rules and words only: what
// of it is seen is customsview.js.
//
//   momentAt(now)        what is on by the island's clock, the same for everyone: { id, n, since } — id: 'bell' or one of MEETINGS — or null
//   standing(marks)      { seen, round, worry 0…FETCHED, bells, been, doubts } — worked out from the marks on one's sheet
//   choices(m, st)       what one can do just now: [[id, text]…]   (id: along… | odd… | why)
//   chosen(m, st, id, seenBy)   what comes of it: { marks, script: [[who, text]…] }   seenBy: who of the island sees it, or null
//   missed(st)           not come to a meeting: the same
//   boat(st, id, times)  the white boat's talk: { choices, script, taken }
//
// HOW IT IS KEPT, by marks: whole.seen (the bell heard once) · whole.b1…b3 (bells) · whole.r<round>.u<n>, .d<n> (thought more,
// less tired: the one take away the other) · whole.r<round>.gone (fetched: the next round begins) · whole.why.<who> (asked in a talk).
//
// WHAT KEEPS IT FAIR: the first bell asks nothing; the first time one does otherwise somebody shows how it is done; it is said
// in so many words what comes of the last time; nobody minds what nobody has seen; to do nothing is to act along (one's
// own feet turn); and whoever acts along a while is thought well again.
export const EVERY = 5 * 60000, TOLLS = 14000, CALL = 40000, MEETS = 150000, SEA = [-4, 190], FETCHED = 4, SIGHT = 26, CALM = 2;
export const MEET = { at: [-3.8, 44.8], r: 9, spots: { wren: [-6.7, 43.4], hollis: [-6.6, 46.3], juno: [-0.6, 46.4], tamsin: [-4.6, 41.6] } };
export const NAMES = { wren: 'Wren', hollis: 'Hollis', juno: 'Juno', tamsin: 'Tamsin' };

// What they come together for. ask: whose question it is; along: what is hoped for; odd: what is not.
export const MEETINGS = {
    thanks: {
        call: 'From the board by the pier, quite loud: “RESIDENTS! IT IS TIME FOR THE THANKS. BY THE PIER, PLEASE.”',
        open: [['juno', 'Is everybody here? Lovely. Who would like to begin?'], ['wren', 'I am thankful for the hedges.'], ['tamsin', 'I am thankful for Wren, who is thankful for the hedges.'], ['hollis', 'Same as last time.'], ['juno', 'Beautiful. And you?']],
        along: [['alongferry', 'I am thankful for the ferry.', [['juno', 'Oh! Nobody ever thinks of the ferry.']]], ['alongall', 'I am thankful for all of you.', [['wren', 'There, now I have to sit down.']]]],
        odd: [['oddnone', 'Nothing comes to mind.', [['juno', '…Nothing?'], ['wren', 'It will come, love. It is there. You have only put it down somewhere.']]]],
        why: [['juno', 'Why? So that we are thankful!'], ['hollis', 'It is quicker if you say hedges.']],
        close: [['juno', 'Thank you all for your thanks. That was the best one yet.']],
    },
    photo: {
        call: 'From the board by the pier, quite loud: “RESIDENTS! THE PHOTOGRAPH IS BEING TAKEN. PLEASE BE IN IT.”',
        open: [['juno', 'In you come. Closer. Everybody look as happy as you are!'], ['tamsin', 'Is my hair the same as in the last one?'], ['juno', 'It is exactly the same. Everything is. And… smile!']],
        along: [['alongsmile', 'I smile.', [['juno', 'Got it! You look just like yourself.']]]],
        odd: [['oddplain', 'I look the way I feel.', [['juno', 'Oh. We shall have to paint one in.'], ['tamsin', 'It is only a mouth. You only have to lift the ends.']]]],
        why: [['juno', 'For the wall! So that one can see that everybody is still here.'], ['wren', 'And that nobody ever was not.']],
        close: [['juno', 'Lovely. The same time next time!']],
    },
    birthday: {
        call: 'From the board by the pier, quite loud: “RESIDENTS! IT IS SOMEBODY’S BIRTHDAY. BRING YOUR VOICES.”',
        open: [['wren', 'There you are! Happy birthday, love!'], ['hollis', 'Many of them.'], ['juno', 'We have all been looking forward to it. How does it feel?']],
        along: [['alongthanks', 'Thank you! You remembered!', [['wren', 'We always do. Here, a bun with a light in it. Blow. …There.']]]],
        odd: [['oddnot', 'It is not my birthday.', [['hollis', '…'], ['wren', 'But there is a bun, love.'], ['juno', 'It says so on the list. The list has been very carefully made.']]]],
        why: [['wren', 'Because you were born! I suppose. One does not ask at a birthday.']],
        close: [['tamsin', 'And next time it is somebody else’s. It has been yours a good deal.']],
    },
};
const ORDER = Object.keys(MEETINGS);
// bell, bell, a meeting — and round again
export function momentAt(now) {
    const n = Math.floor(now / EVERY), since = now - n * EVERY, meets = ((n % 3) + 3) % 3 === 2;
    if (since >= (meets ? CALL + MEETS : TOLLS)) return null;
    return { id: meets ? ORDER[Math.floor(n / 3) % ORDER.length] : 'bell', n, since };
}

export function standing(marks) {
    let round = 0; while (marks[`whole.r${round}.gone`]) round++;
    const count = (k) => { let n = 0; while (marks[`whole.r${round}.${k}${n + 1}`]) n++; return n; }, up = count('u'), down = count('d');
    const asked = Object.keys(NAMES).filter(id => marks['whole.why.' + id]).length, bells = marks['whole.b3'] ? 3 : marks['whole.b2'] ? 2 : marks['whole.b1'] ? 1 : 0;
    return { seen: !!marks['whole.seen'], round, up, down, worry: Math.max(0, Math.min(FETCHED, up - down)), bells, been: round > 0, escaped: !!marks['story.release'], asked, doubts: up > 0 || round > 0 || asked > 0 };
}
const upMark = (st) => (st.worry >= FETCHED ? [] : [`whole.r${st.round}.u${st.up + 1}`]), downMark = (st) => (st.worry > 0 && st.worry < FETCHED ? [`whole.r${st.round}.d${st.down + 1}`] : []);
export const raised = upMark;
const bellMark = (st) => (st.bells < 3 ? [`whole.b${st.bells + 1}`] : []);

export function choices(m, st) {
    const why = st.bells >= 1 && (st.doubts || st.bells >= 3) ? [['why', 'Why?']] : [];
    if (m.id === 'bell') return st.seen ? [['along', 'Turn to the sea, like everybody.'], ['odd', 'Stay as I am.'], ...why] : [];
    const M = MEETINGS[m.id]; return [...M.along.map(a => a.slice(0, 2)), ...M.odd.map(a => a.slice(0, 2)), ...why];
}
// What is said to one who has been seen doing otherwise, the more tired one is thought to be. The board says it for everybody.
const SHOWN = {
    wren: ['Not like that, love. When it rings, we turn to the sea. Just for a moment. There is nothing to it.', 'Nobody minds, the first time or two.'],
    hollis: ['That was the bell. We all turn to the sea for it. Do as I do, that is what I do.', 'Nobody minds, the first time or two.'],
    juno: ['Oh, you missed it! When the bell goes, one turns to the sea. It is not in the leaflet, because everybody knows.', 'Nobody minds, the first time or two!'],
    tamsin: ['You are facing the wrong way, dear. At the bell it is the sea. Like putting a chair to a window.', 'Nobody minds, the first time or two.'],
};
const MINDED = ['Are you sleeping, love? You only have to say.', 'We were just talking about you. Only nice things.', 'It is no trouble to turn round. It is much more trouble not to.'];
export const BOARD = {
    2: 'The board by the pier has changed. “ONE OF US IS A LITTLE TIRED. BE NICE TO THEM.”',
    3: 'The board by the pier has changed. “ONCE MORE, AND SOMEBODY SHALL HAVE A LOVELY REST. THE BOAT IS READY.”',
    4: 'A ship’s bell, out on the water. Something white is coming in to the pier.',
};
export const WELL = 'The board by the pier has changed. “EVERYBODY IS WELL. THANK YOU.”';
const after = (st, of = MINDED.length) => MINDED[(st.up + st.round) % of];   // (the last of them is about the bell)

export function chosen(m, st, id, seenBy) {
    const M = MEETINGS[m.id], kind = id.startsWith('along') ? 'along' : id === 'why' ? 'why' : 'odd', bells = m.id === 'bell' ? bellMark(st) : [];
    if (kind === 'along') return { kind, marks: bells, script: M ? [...M.along.find(a => a[0] === id)[2], ...M.close] : [] };   // (whether it makes them easier: eased)
    if (!M && !seenBy) return { kind, marks: bells, script: [['me', kind === 'why' ? 'I say it out loud. There is nobody near enough to mind.' : 'I stay as I am. Nobody has seen it. Nothing happens. It is only a sea.']] };
    const marks = [...bells, ...upMark(st)], w = st.worry + 1;
    if (M) return { kind, marks, script: [...(kind === 'why' ? M.why : M.odd.find(a => a[0] === id)[2]), ...(w > 1 && w < FETCHED ? [['wren', after(st, 2)]] : []), ...M.close] };
    if (kind === 'why') return { kind, marks, script: [[seenBy, w === 1 ? 'Why what, dear?' : 'You did ask that before.'], ['me', w === 1 ? 'Why do we turn round?' : 'Nobody said.'], [seenBy, w === 1 ? 'Because it rang! …You do say things.' : 'No. We did not, did we. Never mind. It is a lovely evening, or morning.']] };
    if (w === 1) return { kind, marks, script: [...SHOWN[seenBy].map(t => [seenBy, t])] };
    return { kind, marks, script: [['me', w === 2 ? 'I stay as I am. It is surprisingly hard. My neck wants to go.' : 'They all look at the sea. They look at it so hard that I know they are looking at me.'], [seenBy, after(st)]] };
}
// Acted along so and so many times since: thought well again, a step.
export const eased = (st, times) => (times >= CALM ? downMark(st) : []);
export function missed(st, times) {   // (once is nothing; twice running is noticed)
    return times < 2 ? { marks: [], script: [['wren', 'We missed you just now, love. There was nearly cake.']] } : { marks: upMark(st), script: [['wren', 'We waited, you know. All of us. We stood there and waited, and looked happy.']] };
}

// ---------- the white boat ----------
const NO = [
    [['juno', 'No, of course not. The tired ones never are.'], ['wren', 'It is only a little rest, love. You will come back so well.']],
    [['hollis', 'I would go, if I were you. I did go. I think that I did.'], ['juno', 'There are cushions!']],
];
export const BOAT = { open: (st) => (st.been ? [['juno', 'There you are! And here they are, again. They have kept your cushion.']] : [['juno', 'There you are! We have been thinking of you, all of us together.'], ['juno', 'And we thought that you might like a little rest.']]), taken: [['me', 'My feet are on the planks already. I do not remember telling them.'], ['wren', 'Wave, everybody!']], fetched: [['me', 'They have come up to fetch me. There are four of them, in white, and they are very kind.']] };
export function boat(st, id = null, no = 0) {   // no: how often one has said no
    const list = [['go', 'Thank you. That is kind of you.'], ['no', 'I am not tired.'], ['where', 'Where does it go?']];
    if (id === null) return { choices: list, script: BOAT.open(st), taken: false };
    if (id === 'go') return { choices: [], script: [['juno', 'That is the spirit!'], ['wren', 'Wave, everybody!']], taken: true };
    if (id === 'where') return { choices: list, script: [['juno', 'Somewhere quiet. It is where one gets well.'], ['me', 'Well of what?'], ['juno', 'Exactly!']], taken: false };
    return no >= NO.length ? { choices: [], script: BOAT.taken, taken: true } : { choices: list, script: NO[no], taken: false };
}
export const goneMark = (st) => `whole.r${st.round}.gone`;
// Been out of there once: after that it is only ever “a little rest”, and nobody says how long.
export const RESTED = ['I have had a little rest. I do not know how long. My shoes are on the wrong feet.', 'I am quite well now. I say it aloud, to hear how it sounds. It sounds very well.'];

// ---------- what they say in their talks ----------
const BACK = { wren: 'There you are, love! And so rested! You look like a new person. Have a bun.', hollis: 'Back, are you. …Good. That is good. Did they still have the green blankets? Never mind. I do not know why I said that.', juno: 'Welcome to your fresh start! …Again! You look wonderful. Do not tell me about it. It is much nicer if one does not.', tamsin: 'Look at you. Dusted. I kept your chair just as it was, so you will not notice anything.' };
const TIRED = { wren: 'Come here, love, let me look at you. …Are you eating? Are you sleeping? Are you turning?', hollis: 'Morning. You want to watch it a bit, neighbour. Just at the bell. Just for the look of the thing.', juno: 'Hello! Nobody has said anything. If anybody does say anything, it was meant kindly.', tamsin: 'Sit down, dear. No, that one, the soft one. We are all being very soft with you this week.' };
const WHYS = {
    wren: ['Why does everybody turn to the sea?', 'Why, for the bell, love. And the bell is for turning. It goes round quite nicely, if you do not pick at it.'],
    hollis: ['Why do you walk round and round?', 'To see that it is all still… Now, why would you ask a man that. Not so loud. Wren worries.'],
    juno: ['Why are there spare shoes at every door?', 'For guests! We do not have guests. So they keep like new. Isn’t that clever?'],
    tamsin: ['Why does nobody say “yesterday”?', 'Say what, dear? …No. It does not ring a bell. And I would leave the bell out of it, if I were you.'],
};
// talk: one of the islanders' (folk.js), as npcs.js has them: how they greet one, and one thing more that can be asked, last of all
export function withCustoms(id, talk) {
    if (!WHYS[id] || !talk?.start) return talk;
    const say = talk.start.say, plain = (s, c) => (typeof say === 'function' ? say(s, c) : say);
    return { ...talk,
        start: { ...talk.start, say: (s, c) => { const st = standing(s.marks); return c.first ? plain(s, c) : st.worry >= 2 ? TIRED[id] : st.been && !st.up ? BACK[id] : plain(s, c); },
            options: [...talk.start.options, { label: WHYS[id][0], to: 'whole.why', if: (s) => standing(s.marks).doubts && !s.marks['whole.why.' + id], gives: { marks: ['whole.why.' + id] } }] },
        'whole.why': { say: WHYS[id][1], options: [{ label: 'I was only asking.', to: 'start' }] } };
}
// Asked why in a talk: each of them tells the others, once.
export const toldOf = (marks) => Object.keys(NAMES).filter(id => marks['whole.why.' + id] && !marks['whole.told.' + id]);

// ---------- second looks: what one sees once one has begun to wonder (answers.js) ----------
export const WONDER = {
    bench: ['Somebody has scratched a name off this bench. Very neatly. They have even sanded it.', 'There is a dip in the middle, from a great many sittings-down. The bench is quite new.'],
    birch: ['There is writing on this birch, after all. “I LIKE IT HERE.” Eleven times, in the same hand.'],
    oak: ['The brass tag on the oak says 14. The one on the inside of my collar says 21.'],
    cherry: ['The blossom comes down all day. In the evening I saw Hollis put it back.'],
    boat: ['The rope has been tied by somebody who hoped. I think that it was me.'],
    door: ['There is a spare pair of shoes by the door. They are my size. They are worn down on the left, like mine.'],
    cat: ['The cat does not turn round for the bell. Nobody has ever said a word to the cat.'],
    hen: ['The hen looks at me as if I might say it, and she might agree.'],
    wren: ['Wren is smiling. She was smiling before I looked, too, and there was nobody there.'],
    hollis: ['Hollis. He always walks the same way round. Today he stopped, half-way, and stood there with one foot in the air.'],
    juno: ['Juno. There is a mark on her sleeve where a number has been unpicked.'],
    tamsin: ['Tamsin. She has arranged the chairs so that every one of them can see me.'],
};
let wondering = false;
export const setWonder = (on) => { wondering = !!on; };
export const wonders = (kind) => (wondering ? WONDER[kind] ?? null : null);
