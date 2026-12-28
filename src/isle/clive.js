// Clive, an ordinary neighbour (Mikko 28.12.2026: "Ei mitään kelloja tai liian outoa. Kyläläiset eivät itsekään tiedä.
// Kylässä voisi olla kiertelevä companyn agentti joka valvoo että kaikki on ok", "Agentti siis itsekin näyttelee
// kyläläistä"). He is the company's, and plays one of the village: walks about, says hello, and now and then comes up to
// ask one small thing. Everybody else on the island is only who they are, and knows nothing. What one answers is noted;
// who is found too thoughtful, once too often, is offered a little rest (adventure/release.js). That he is the
// company's is never said, by him or by the game. Rules and words only: what is seen is cliveview.js.
//
//   CLIVE                him, as npcs.js has its people (isle/folk.js puts him among them)
//   standing(marks)      { round, asked, worry 0…FETCHED, been, escaped, doubts } — worked out from the marks on one's sheet
//   visitOf(st, n)       what he comes to ask this time (n: how many times today), one of VISITS
//   choices(v)           what one can answer: [[id, text]…]   (id: along… | odd… | why)
//   answered(v, st, id)  what comes of it: { kind, marks, script: [[who, text]…] }   id null: one has said nothing
//   boat(st, id, times)  the white boat's talk: { choices, script, taken }
//
// HOW IT IS KEPT, by marks: whole.n1…n7 (visits had) · whole.r<round>.u<n>, .d<n> (worried more, less: the one take away
// the other) · whole.r<round>.gone (fetched: the next round begins) · whole.why.<who> (asked in a talk) · whole.told.<who>.
//
// WHAT KEEPS IT FAIR: the first visit counts for nothing, and in it he says himself what the others answer; what is hoped
// for can always be told; before the last time he says in so many words what comes of it; to say nothing costs nothing;
// what he does not hear he does not know; and whoever answers nicely a while is thought well again.
export const FETCHED = 4, CALM = 2, HEARS = 12, SIGHT = 26;
export const NAMES = { wren: 'Wren', hollis: 'Hollis', juno: 'Juno', tamsin: 'Tamsin', clive: 'Clive' };

export function standing(marks) {
    let round = 0; while (marks[`whole.r${round}.gone`]) round++;
    const count = (k) => { let n = 0; while (marks[`whole.${k}${n + 1}`]) n++; return n; }, up = count(`r${round}.u`), down = count(`r${round}.d`), asked = count('n');
    return { round, up, down, asked, worry: Math.max(0, Math.min(FETCHED, up - down)), been: round > 0, escaped: !!marks['story.release'], doubts: up > 0 || round > 0 || asked >= 3 };
}
export const raised = (st) => (st.worry >= FETCHED ? [] : [`whole.r${st.round}.u${st.up + 1}`]);
export const eased = (st, times) => (times >= CALM && st.worry > 0 && st.worry < FETCHED ? [`whole.r${st.round}.d${st.down + 1}`] : []);
export const goneMark = (st) => `whole.r${st.round}.gone`;

// ---------- what he comes to ask ----------
const c = (t) => ['clive', t];
export const VISITS = [
    { id: 'long', open: [c('Hello, neighbour! Only me. I am asking everybody the same thing, the way neighbours do.'), c('Wren said “always”. Tamsin said “always”. Hollis said “let me think”, so we talked about that, and now he says “always”.'), c('How long would you say you have lived here?')],
        along: ['Always.', [c('“Always”! That is just what I would write. If I were writing.')]], odd: ['Since the other day.', [c('Ha! “The other day”! You will get the hang of it. Most people say “always”.')]], why: ['Why do you ask?', [c('No reason at all! I take an interest. In neighbours. Most people say “always”.')]] },
    { id: 'before', open: [c('Lovely weather. I was only passing.'), c('Tell me, do you ever think about where you lived before?')],
        along: ['No. It is nice here.', [c('It is, isn’t it! Quite right. One cannot live in two places.')]], odd: ['There was a blue door.', [c('A blue door. …No, I do not think that there was.')]], why: ['Do you, Clive?', [c('I? I have always been a neighbour. Next door. To wherever it was.')]] },
    { id: 'picture', open: [c('There you are! Would you stand just there a moment? It is for my album. I have an album. It is a hobby.'), c('And if you could look as if you had always stood there?')],
        along: ['I stand there.', [c('Got it! That goes straight on the wall. In my house. Which I have.')]], odd: ['I look the way I feel.', [c('Oh. …I will ask them to touch it up. Him. The man who does my album.')]], why: ['What is it really for?', [c('To remember you by! Not that you are going anywhere.')]] },
    { id: 'dream', open: [c('You look rested! Did you sleep well? I sleep well. We all do.'), c('Did you dream of anything?')],
        along: ['Nothing at all.', [c('The best kind! I had the very same one.')]], odd: ['Of a long white corridor.', [c('How long, would you say? …I only ask because I like corridors.')]], why: ['Why would you want to know that?', [c('Small talk! It is what one does. I have it from a very good list.')]] },
    { id: 'ferry', open: [c('No ferry again today. What a pity. Not that anybody minds!'), c('You would not have wanted to be on it, would you?')],
        along: ['What for? I live here.', [c('There. That is what I said that you would say.')]], odd: ['I would be the first on board.', [c('The first! My word. And so tidy a garden, too.')]], why: ['Where does it go, when it goes?', [c('Away, I should think. And then back. I do not know much about boats. Remember that I said so.')]] },
    { id: 'talk', open: [c('Between neighbours: has anybody said anything to you? About anything?')],
        along: ['Only “good morning”.', [c('Good morning! Splendid. One cannot go wrong with that.')]], odd: ['Should they have?', [c('No! No, no. They have nothing to say. I have asked them all.')]], why: ['Who wants to know?', [c('Me! Clive! From next door!')]] },
    { id: 'change', open: [c('I have been thinking, the way one does over a hedge.'), c('If you could change one thing on the island, what would it be?')],
        along: ['Nothing. It is perfect.', [c('You know, that is the commonest answer. It is nearly the only one.')]], odd: ['I would like to know what is out there.', [c('The sea is out there. And then it is the sea again. I could have told you that.')]], why: ['Can one change things?', [c('Curtains! One can change one’s curtains.')]] },
];
export const visitOf = (st, n = 0) => VISITS[st.asked < VISITS.length ? st.asked : (st.asked + n) % VISITS.length];
export const visitMark = (st) => (st.asked < VISITS.length ? [`whole.n${st.asked + 1}`] : []);
export const choices = (v) => [['along', v.along[0]], ['odd', v.odd[0]], ['why', v.why[0]]];
// The more worried he is, the harder he finds it to be only a neighbour. The third says what comes next.
export const MINDS = [null,
    'I shall not mention it to anybody. Whom would I mention it to? I am a neighbour.',
    'That is not the first one, is it? I am not counting. It is only that I notice.',
    'One more like that, and somebody might send the white boat for you, for a little rest. I have only heard about it. As a neighbour.',
    'Oh dear. …Well. I did say.'];
export const WELL = 'You are looking so much better! I can always tell.';
export function answered(v, st, id) {
    const marks = visitMark(st); if (id === null) return { kind: 'quiet', marks, script: [c('You are quiet today. Quiet is fine. One can live somewhere all one’s life, and hardly mention it.')] };
    const free = st.asked === 0 || id === 'along'; if (free) return { kind: id === 'along' ? 'along' : 'free', marks, script: v[id][1] };
    return { kind: id, marks: [...marks, ...raised(st)], script: [...v[id][1], c(MINDS[Math.min(FETCHED, st.worry + 1)])] };
}
// One has asked one of the others something, and he was near enough to hear.
export const heard = (st) => [c('I could not help hearing. One cannot, over a hedge.'), c(MINDS[Math.min(FETCHED, st.worry + 1)])];

// ---------- the white boat ----------
const NO = [
    [c('No, of course not. The tired ones never are.'), c('Think of it as a holiday! I would go myself, but I am needed here. For… the hedges.')],
    [c('I am asking you as a neighbour.'), c('The next time I shall not be asking as a neighbour.')],
];
export const BOAT = {
    come: 'Something white is coming in to the pier.', waits: ['The white boat is at the pier. Clive is standing next to it, admiring the view.', 'The white boat is still at the pier. Clive is waving. He has been waving for some time.'],
    open: (st) => (st.been ? [c('There it is again! They will have kept your cushion, I should think. How would I know.')] : [c('Well, look at that. A boat! What a surprise, for both of us.'), ['juno', 'Oh, are you going away? How lovely! I did not even know that we had a boat.'], c('They thought that you might like a little rest. I only happen to be standing here.')]),
    go: [c('That is the spirit! I will water your garden.'), ['wren', 'Have a lovely time, love! Send us a card!']],
    taken: [c('Gentlemen? …Thank you. Mind the step!'), ['me', 'There are four of them, in white. They are very kind about it.'], ['wren', 'Have a lovely time, love! Send us a card!']],
    fetched: [['me', 'Four people in white have come up from the pier. They are very kind. Clive is looking the other way.']],
    back: [c('Welcome home, neighbour! You look like a new person.'), ['juno', 'Did you have a nice holiday? I have never been on one!']],
};
export function boat(st, id = null, no = 0) {   // no: how often one has said no
    const list = [['go', 'Thank you. That is kind of you.'], ['no', 'I am not tired.'], ['where', 'Where does it go?']];
    if (id === null) return { choices: list, script: BOAT.open(st), taken: false };
    if (id === 'go') return { choices: [], script: BOAT.go, taken: true };
    if (id === 'where') return { choices: list, script: [c('Somewhere quiet. One gets well there, I have heard.'), ['me', 'Well of what?'], c('You see? That is just what I mean.')], taken: false };
    return no >= NO.length ? { choices: [], script: BOAT.taken, taken: true } : { choices: list, script: NO[no], taken: false };
}
// Got out of there once: after that it is only ever “a little rest”, and nobody says how long.
export const RESTED = ['I have had a little rest. I do not know how long. The milk has turned.', 'I am quite well now. I say it aloud, to hear how it sounds. It sounds very well.'];

// ---------- him, as one of the village ----------
const back = (label) => [{ label, to: 'start' }];
export const clive = (rounds) => ({
    id: 'clive', name: 'Clive', role: 'an ordinary neighbour', pace: 0.95, voice: { hz: 128, rate: 31 },
    look: { hair: 1, hairColor: 1, top: 4, topColor: 6, bottom: 0, bottomColor: 3, shoes: 1, shoeColor: 0, sole: 0, acc: 0, accColor: 0, skin: 0, lashes: 0 },
    day: [...rounds(['lane.70', 'bench.1b', 'lane.20', 'lane.60', 'bench.3b', 'lane.40'], 5.5, 22.9, 0.4), [23, 'lane.45']],
    barks: {
        any: ['Hello, neighbour!', 'What an ordinary day we are having.', 'I live here, too.', 'I like hedges. As one does.', 'Do not mind me. I am only passing. Again.'],
        night: ['I am only getting some air.', 'So many windows. And all of them so easy to see into.'],
    },
    talk: {
        start: {
            say: (s, k) => { const st = standing(s.marks); return k.first ? 'Hello, neighbour! I am Clive. I am an ordinary neighbour. I live here, in the ordinary way. And you are the new one! Nobody had told me. That is why I am so surprised.'
                : st.worry >= 3 ? 'Neighbour. A friendly word: say something nice the next time somebody asks. Anything. “Always” is good.' : st.worry === 2 ? 'Are you sleeping? You look like somebody who has been thinking.' : st.been && !st.up ? 'There you are! And rested! I would put you down as rested. If I put things down.' : 'Hello, neighbour! Ordinary weather we are having.'; },
            options: [
                { label: 'Where do you live, Clive?', to: 'live' },
                { label: 'What do you do all day?', to: 'day' },
                { label: 'Did you win, too?', to: 'won' },
                { label: 'What is it that you write down?', to: 'notes', if: (s) => standing(s.marks).doubts && !s.marks['whole.why.clive'] },
                { label: 'Goodbye.', to: null },
            ],
        },
        live: { say: 'Next door!', options: [{ label: 'Next door to whom?', to: 'whom' }, ...back('I see.')] },
        whom: { say: 'That is the one! You must come round some time. Not now. Not on any day that I can think of. But some time!', options: back('I will.') },
        day: { say: 'Oh, what everybody does. I walk about. I say hello. I lean on things. In the evening I sit down and say what a nice day it was, and I look round to see whether everybody else thinks so.', options: back('That sounds nice.') },
        won: { say: 'Win? …Yes! I won. Like everybody. There was a letter, and I was very surprised, for about as long as one is.', options: back('Congratulations.') },
        notes: { say: 'Recipes.', options: [{ label: 'It has my name on it.', to: 'name', gives: { marks: ['whole.why.clive'] } }, ...back('What a nice hobby.')] },
        name: { say: 'It is a recipe with you in it. …As a guest. At the table. What a very good eye you have, neighbour.', options: back('Never mind.') },
    },
});

// ---------- what the others say ----------
// They know nothing, and mind nothing: they like Clive, and repeat what he has told them.
const TIRED = { wren: 'Clive was asking after you, love. I said that you were quite all right. You are, aren’t you?', hollis: 'That Clive is worried about you. Decent fellow. He worries about everybody, now I think of it.', juno: 'Clive asked me how long you had lived here, and I said “always”. I do hope that was right!', tamsin: 'Clive tells me that you are tired, dear. Sit down. Such a thoughtful man.' };
const BACK = { wren: 'There you are, love! Did you have a nice holiday? Clive said that it was a holiday. Have a bun.', hollis: 'Back, are you? I had a look at your garden, now and then. Clive said that you might be a while.', juno: 'Welcome back! A whole holiday! I want to hear everything. …Oh. Well, some places are like that.', tamsin: 'Back already! You look well, dear. A bit thin. I will find you something soft to sit on.' };
const ASKS = {
    wren: ['Where did you live before, Wren?', 'Before? Goodness. Somewhere with a window, I should think. …Isn’t it funny, I can never find the end of that one. Have a bun, love.'],
    hollis: ['What did you do before you came here?', 'Worked, I suppose. One does. I have good hands for something, look at them. I never have found out what.'],
    juno: ['Have you ever seen anybody take the ferry?', 'I should think so! There is a whole drawer of tickets. …Nobody I have met. But then I have only met all of you!'],
    tamsin: ['Who is Clive?', 'Clive? He lives next door. …Not my next door. Somebody’s. He bought a chair from me once, and asked which way up it went. A lovely man.'],
};
// talk: one of the islanders' (folk.js), as npcs.js has them: how they greet one, and one thing more that can be asked, last of all
export function withClive(id, talk) {
    if (!ASKS[id] || !talk?.start) return talk;
    const say = talk.start.say, plain = (s, k) => (typeof say === 'function' ? say(s, k) : say);
    return { ...talk,
        start: { ...talk.start, say: (s, k) => { const st = standing(s.marks); return k.first ? plain(s, k) : st.worry >= 2 ? TIRED[id] : st.been && !st.up ? BACK[id] : plain(s, k); },
            options: [...talk.start.options, { label: ASKS[id][0], to: 'whole.why', if: (s) => standing(s.marks).doubts && !s.marks['whole.why.' + id], gives: { marks: ['whole.why.' + id] } }] },
        'whole.why': { say: ASKS[id][1], options: back('I was only wondering.') } };
}
export const askedOf = (marks) => Object.keys(NAMES).filter(id => marks['whole.why.' + id] && !marks['whole.told.' + id]);

// ---------- second looks: what one sees once one has begun to wonder (answers.js) ----------
export const WONDER = {
    clive: ['Clive. There is a label in the back of his jumper. “NEIGHBOUR, MEDIUM.”', 'Clive is admiring a hedge. He has been admiring it since I came, and he is admiring it in my direction.'],
    bench: ['Somebody has scratched a name off this bench. Very neatly. They have even sanded it.'],
    birch: ['There is writing on this birch, after all. “I LIKE IT HERE.” Eleven times, in the same hand.'],
};
let wondering = false;
export const setWonder = (on) => { wondering = !!on; };
export const wonders = (kind) => (wondering ? WONDER[kind] ?? null : null);
