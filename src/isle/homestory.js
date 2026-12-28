// What there is of the adventures' kind on the home island (Mikko 27.12.2026: "Seikkailuihin vaan lisää erikoisuutta …
// kotisaarellakin kaikkea hauskaa"): an ornament who wants to get away, in four ways, and four things that stand about
// and are nobody's errand — a hole, a machine that says kind words, a handle, a choir. Written as an adventure's file is
// (docs/adventures.md) and gone through by the same rules (adventure/engine.js); hometale.js shows it, over the home
// island's own panel. Rules and words only.
//
// HOW IT IS KEPT: what has happened is on one's own sheet, as marks: gnome.<flag>, gnome.got.<thing>, gnome.gone.<thing>
// (stateOf, marksOf). What begins with _ is only for now. What the island's people say to it is theirs: MORE, added to
// their talk (folk.js) — it asks and gives by the same marks.
//
// THE WAY OUT: down (a spoon: Wren's holds up her shelf, and a fish is as long) → the ticket office · as a gentleman (a
// coat from Hollis, who wants his benches counted; two left legs from Tamsin) → there is no single · up (a paper bag, once
// the bun is eaten, held to what Juno says of the ferry) → it is only promises · by post (paper, a stamp, and the one
// address they cannot refuse).
import { THINGS, coinsOf } from '../sheet.js';

const carried = (s, tag) => Object.entries(s.goods).reduce((n, [id, k]) => n + (THINGS[id]?.tags.includes(tag) ? k : 0), 0);
export const PRE = 'gnome.';
export const DONE = 'home.gnome';
export function stateOf(marks, now = {}) {
    const s = { has: [], ...now }, gone = [];
    for (const m of marks) { if (m === DONE) s.posted = true; if (m === 'story.release') s.back = true; if (!m.startsWith(PRE)) continue; const [a, b] = m.slice(PRE.length).split('.'); if (a === 'got') s.has.push(b); else if (a === 'gone') gone.push(b); else s[a] = true; }
    s.has = s.has.filter(i => !gone.includes(i)); return s;
}
export function marksOf(step) {   // → the marks one step of a script leaves
    const out = [...[step.get ?? []].flat().map(i => `${PRE}got.${i}`), ...[step.lose ?? []].flat().map(i => `${PRE}gone.${i}`)];
    for (const [k, v] of Object.entries(step)) if (v === true && k[0] !== '_' && !['win', 'card', 'end'].includes(k)) out.push(PRE + k);
    return out;
}

// ---------- where it is ----------
export const SITES = { gnome0: [-8.4, 38.2], gnome1: [6.6, 47.6], gnome2: [0.5, 4], gnome3: [-27, -43], post: [-8.6, 50.6], hole: [-24, 10], machine: [7.4, 36.6], handle: [-31, -47], maestro: [2, -3.3], tobias: [1.8, 50.2], pads: [[-1, -6.6], [1.2, -7.6], [3.7, -7.8], [6.2, -7], [8.2, -5.4]] };
export const KEPT = [SITES.post, SITES.hole, SITES.machine, SITES.handle, SITES.maestro];   // (nobody builds over these)
export const stageOf = (s) => (s.flown ? 3 : s.gent ? 2 : s.dug ? 1 : 0);

export const CARDS = [
    'Dear Pockets. I am at a depot. It has a view. Do not tell them about the spoon. N.',
    'Dear Pockets. They have put me in a garden here. THERE IS A POND. N.',
    'Dear Pockets. I was in an auction. I went for nothing. I have never felt so free. N.',
    'Dear Pockets. It is ten past nine here. It has been ten past nine since Tuesday. N.',
    'Dear Pockets. I have met a gull in a cap. He says he knows you. He says you know what about. N.',
    'Dear Pockets. I caught a fish. I do not know which of us was more surprised. We write to each other now. N.',
    'Dear Pockets. I asked at the counter for the mainland. They laughed, and then they stopped laughing. N.',
    'Dear Pockets. Somebody here looks exactly like you. He walks off when I wave. N.',
    'Dear Pockets. I have found out where the ferry goes when it does not come. I shall not spoil it. N.',
    'Dear Pockets. Today I stood on a beach and nobody took me for an ornament. Then somebody put a flowerpot on me. N.',
];
export const KIND = ['YOU HAVE VERY GOOD KNEES.', 'NOBODY STANDS IN A FIELD QUITE LIKE YOU.', 'YOUR HOUSE IS EXACTLY THE RIGHT SIZE FOR YOUR HOUSE.', 'THE OTHERS SPEAK WARMLY OF YOU, AT REGULAR INTERVALS.', 'YOU SLEEP SO NICELY.', 'YOU HARDLY EVER LOOK UP. THANK YOU.', 'YOU WERE THE EASIEST TO CHOOSE.'];
export const WOUND = ['Would whoever is winding the sky please leave it as they found it. Thank you. Enjoy your morning.', 'That was Wednesday. We were saving that.', 'We can see you, you know. It is a very small hill, and you are holding a handle.', 'Please wind only in the direction of the arrow. We are sorry to hear that there is no arrow.'];
export const FROGS = ['A very small frog', 'A small frog', 'A frog', 'A large frog', 'The bass'], CROAKS = [494, 392, 330, 262, 196];
export const TUNES = [[2, 1, 0], [2, 1, 0, 3], [4, 2, 1, 0, 2]];

// The choir: what is to be sung in a round, and what comes of pointing at one of them. at: how far one has got in it
export function sung(round, at, i) { const t = TUNES[round]; return t[at] !== i ? 'wrong' : at + 1 < t.length ? 'on' : round + 1 < TUNES.length ? 'round' : 'done'; }

const icon = { spoon: '<path d="M33 8c5 3 5 10 1 14-3 3-7 3-9 2L13 40l-4-3 13-15c-1-3 0-7 3-10 3-3 6-5 8-4z" fill="#c9ced6"/><path d="M32 12c2 2 2 6-1 9" stroke="#8d95a0" stroke-width="1.6" fill="none"/>',
    coat: '<path d="M18 7h12l8 6-3 8-3-2v22H16V19l-3 2-3-8z" fill="#6b5a45"/><path d="M24 9v32" stroke="#43372a" stroke-width="1.8"/><path d="M20 20h2M20 27h2M20 34h2" stroke="#d9a441" stroke-width="2"/>',
    legs: '<path d="M14 7h6l-2 30h7v4H13z" fill="#9a7048"/><path d="M29 7h6l-2 30h7v4H28z" fill="#8a6242"/>',
    bunbag: '<path d="M12 14l3-4 4 3 5-3 5 3 4-3 3 4-2 28H14z" fill="#c49a66"/><circle cx="24" cy="29" r="7" fill="#e3b46a"/><path d="M20 27c2-3 6-3 8 0" stroke="#a8743a" stroke-width="1.6" fill="none"/>',
    paperbag: '<path d="M12 14l3-4 4 3 5-3 5 3 4-3 3 4-2 28H14z" fill="#c49a66"/><path d="M18 20l2 18M30 20l-2 18" stroke="#a37c4c" stroke-width="1.5"/>',
    hotair: '<path d="M24 5c10 0 15 7 15 14 0 9-8 14-12 18h-6C17 33 9 28 9 19 9 12 14 5 24 5z" fill="#c49a66"/><path d="M21 37h6l-2 6h-2z" fill="#a37c4c"/><path d="M16 14c2-3 5-4 8-4" stroke="#ecd0a4" stroke-width="2" fill="none"/>',
    paper: '<path d="M8 14l26-5 6 24-26 6z" fill="#b98d5a"/><path d="M8 14l16 10 10-15M14 39l10-15 16 9" stroke="#8d6638" stroke-width="1.4" fill="none"/>',
    stamp: '<path d="M11 8h26v32H11z" fill="#f4efe0"/><path d="M15 12h18v24H15z" fill="#6fa6b8"/><path d="M17 28h14l-3 4h-8zM22 27v-7l6 6z" fill="#fff"/>',
    parcel: '<path d="M8 16h32v24H8z" fill="#b98d5a"/><path d="M8 16l5-6h22l5 6z" fill="#cda36d"/><path d="M24 10v30M8 27h32" stroke="#efe6d2" stroke-width="2"/><path d="M20 10l4-7 4 7z" fill="#c2402c"/>' };

const gnomeSays = (s) => (s.flown ? 'Up was a mistake. One can see everything from up there, and it is not very much.' : s.gent ? 'Not a word about the legs.' : s.dug ? 'I followed the light. It was the light over the ticket office.' : s.met ? 'You again. Look at the view while you talk.' : 'Do not look at me. Look at the view.');
export const HOME_STORY = {
    id: 'home', name: 'Home', at: [0, 0], start: {},
    people: {
        gnome: {
            name: (s) => (s.met ? 'Norbert' : 'A garden ornament'), at: (s) => (s.packed || s.posted ? null : SITES['gnome' + stageOf(s)]), voice: { hz: 420 }, color: '#ffb39a',
            seen: (s) => (s.coated ? 'A gentleman, up to the knees.' : s.legged ? 'An ornament on two left legs. He leans.' : s.met ? 'Norbert. An ornament, for as long as anybody is watching.' : 'A garden ornament with a red hat and a fishing rod. There is no pond here. He looks as if he had noticed that, too.'),
            talk: {
                hello: (s) => `gnome: ${gnomeSays(s)}`,
                lines: (s) => [
                    ['who', 'Did you say something?', ['gnome: No.', 'gnome: …All right. Yes. Norbert. I am an ornament. It is a cover.', { met: true }], () => !s.met],
                    ['rod', 'What do you fish for here?', ['gnome: They gave me the rod. Look where the pond is. Now look where I am.', 'gnome: That is the kind of people we are dealing with.'], () => s.met && !s.dug],
                    ['down', s.asked ? 'What was it you needed?' : 'What are you doing here?', s.asked ? 'gnome: A spoon. A proper one. I do not want to talk about the toothpick.' : ['gnome: Leaving. I have been leaving for eleven years.', 'gnome: There is a tunnel. Forty metres, out past the beach. I have dug nine centimetres of it, with a toothpick.', 'gnome: You have pockets. Bring me a spoon.', { asked: true }], () => s.met && !s.dug],
                    ['ferry', s.coat ? 'A coat, and what else?' : 'What now?', s.coat ? 'gnome: To be taller. Legs, I believe, is how other people do it.' : ['gnome: I shall take the ferry.', 'The ferry is cancelled.', 'gnome: To ornaments, it is cancelled. I shall go as a gentleman. I need a long coat, and to be about a metre taller.', { coat: true }], () => s.dug && !s.gent],
                    ['up', s.up ? 'Hot air, you said?' : 'And the next plan?', s.up ? ['gnome: And something to keep it in. Paper is best.', 'gnome: There is more hot air on this island than anybody admits. Go to where it comes out.'] : ['gnome: Up.', 'Up?', 'gnome: I weigh less than I look. All it takes is hot air, and something to keep it in.', { up: true }], () => s.gent && !s.flown],
                    ['mail', s.mail ? 'What do I need, again?' : 'So that is that, then?', s.mail ? 'gnome: Brown paper. A stamp. And that you ask no questions.' : ['gnome: I have been a fool. What gets through, always, whatever the weather? The post.', 'gnome: Brown paper, a stamp, and somebody who asks no questions.', 'Where do you want to go?', 'gnome: That was a question.', { mail: true }], () => !!s.flown],
                    ['why', 'Why leave? It is lovely here.', ['gnome: It is. That is what I said to the one who asked before you. And he said it to the one before him.', 'gnome: Tell me something. Have you ever seen anything here get old?'], () => !!s.met],
                    ['years', 'Eleven years is a long time.', ['gnome: You would think so.', 'gnome: How long have you been here?', 'I came… it was the other day. I think.', 'gnome: Yes. That is what it is like.'], () => !!s.met],
                ],
                bye: 'gnome: I was never here. …I am always here. That is the whole trouble.', leave: 'I will leave you to it.',
            },
        },
        post: {
            name: 'A letterbox', at: SITES.post, voice: { hz: 150 }, color: '#ffe08a', high: 1.9,
            seen: (s) => (s.posted ? ['A letterbox. There is a card in it for me.', { card: true }] : 'A letterbox. Next collection: YES.'),
            talk: {
                hello: (s) => (s.has.includes('parcel') && s.stamped ? 'post: WHERE TO?' : s.posted ? 'post: ONE CARD. NO REPLIES.' : ['Hello?', 'post: PLEASE SPEAK INTO THE SLOT. NOBODY IS LISTENING.']),
                lines: (s) => (s.has.includes('parcel') && s.stamped ? [
                    ['main', '“To the mainland.”', ['!clunk', 'post: NO SUCH PLACE.', 'It has given me Norbert back, with a slip round his neck.']],
                    ['home', '“Home.”', ['!clunk', 'post: YOU ARE HOME.', 'It says it quite kindly. I take him out again.']],
                    ['away', '“Anywhere but here.”', ['!clunk', 'post: INSUFFICIENT POSTAGE.', 'gnome: There is always something.']],
                    ['back', '“Return to sender.”', ['post: …', 'post: ONE MOMENT.', 'post: THIS HAS NOT COME UP BEFORE.', { act: 'gulp' }, { lose: 'parcel' }, 'gnome: It is very dark in here, and I am very happy!', { win: true }, 'post: YOUR CHANGE.', '!ui_coins', 'Eighty coins, and something round in brown paper. On the label: “For the empty place.” It is a tanuki. He looks at the view.'], null, true],
                ] : [
                    ['who', 'Who empties you?', ['post: I HAVE NEVER BEEN EMPTIED.', 'post: I HAVE NEVER BEEN FULL.']],
                    ['ask', 'Is there anything for me?', s.posted ? [{ card: true }] : 'post: THERE WILL HAVE BEEN.'],
                    ['say', 'I would like to complain.', ['post: GOOD.', 'post: THANK YOU. WAS THERE ANYTHING ELSE?']],
                ]),
                bye: 'post: MIND THE FLAP.', leave: 'Never mind.',
            },
        },
        hole: {
            name: 'A hole', at: SITES.hole, voice: { hz: 230 }, color: '#8fdcf0', high: 0.7,
            seen: ['A hole, straight down, with a very neat edge. I look in.', 'There is somebody at the bottom of it, looking down a hole.'],
            talk: {
                hello: ['Hello?', 'hole: Hello! Are you the one who keeps looking in?'],
                lines: () => [
                    ['who', 'Who are you?', ['hole: I live here. Nice island. A house, a pond, a ferry that does not go. And you?', 'The same.', 'hole: Small world.']],
                    ['see', 'What are you doing down there?', ['hole: Down? I am up here. There is a hole, and I am looking into it, and there is somebody in it.', 'hole: Nice hair.', { _saw: true }]],
                    ['wave', 'Could you wave?', ['!swing', 'hole: There. …That is odd. The one in my hole just waved, too.', 'Something very large has just moved, high up behind me. I decide not to look round.'], (s) => !!s._saw],
                    ['shout', 'HELLO!', ['hole: HELLO!', 'It came from above. I do not think I like that.']],
                ],
                bye: ['hole: Goodbye!', 'hole: …Goodbye!', 'The second one was a little late.'], leave: 'I have to go.',
            },
        },
        machine: {
            name: 'A machine', at: SITES.machine, voice: { hz: 180 }, color: '#9fe3c0', high: 1.9,
            seen: (s) => (s.kind ? 'A machine that says kind words. It hums when I come near. It did not use to.' : 'A machine with one button and a slot. KIND WORDS · 1 COIN.'),
            talk: {
                hello: (s) => ((s._n ?? 0) >= KIND.length && !s.kind ? ['machine: THAT WAS ALL OF THEM.', 'machine: WOULD YOU LIKE TO SAY ONE TO ME?'] : s.kind ? 'machine: OH. IT IS YOU.' : 'machine: ONE COIN, PLEASE.'),
                lines: (s) => ((s._n ?? 0) >= KIND.length && !s.kind ? [
                    ['good', 'You are a very good machine.', 'machine: EVERYBODY SAYS THAT.'],
                    ['button', 'You have lovely buttons.', 'machine: I HAVE ONE BUTTON.'],
                    ['none', 'You do not have to earn them.', ['machine: …', 'machine: OH.', '!ui_coins', { pay: 9 }, { kind: true }, 'It has given me all my coins back, and two that were never mine.'], null, true],
                ] : [
                    ['how', 'How do you know such things?', ['machine: I HAVE A LIST.', 'machine: YOU ARE ON IT. IT IS A GOOD LIST.']],
                    ['true', 'Are they true?', ['machine: THEY ARE KIND. TRUE IS TWO COINS.', 'machine: NOBODY HAS EVER PUT IN TWO COINS.']],
                ]),
                bye: 'machine: YOU ARE LEAVING VERY WELL.', leave: 'I must be off.',
            },
        },
        maestro: {
            name: 'A frog in a bow tie', at: SITES.maestro, voice: { hz: 250 }, color: '#c9e58a', high: 0.75,
            seen: 'A frog in a bow tie. He is holding a very thin twig, and looks as if he had been let down by people.',
            talk: {
                hello: (s) => (s.sung ? 'maestro: Ah! The conductor.' : 'maestro: You are late. Everybody is late. Two of us are still tadpoles.'),
                lines: (s) => [
                    ['what', 'What are you all doing?', ['maestro: Rehearsing.', 'What for?', 'maestro: We have not been told.']],
                    ['join', s.sung ? 'Once more, from the top?' : 'May I join in?', s.sung ? ['maestro: From the top!', { _song: 0 }, { act: 'song' }] : ['maestro: Can you croak?', 'No.', 'maestro: Then you conduct. They sing it, and then you point at them, in the same order. Try not to look at the bass. He takes it personally.', { _song: 0 }, { act: 'song' }], null, true],
                    ['tie', 'I like the tie.', ['maestro: It came in the post. There was no tie on the list, and no list.', 'maestro: One does not ask. One wears it.']],
                ],
                bye: 'maestro: Quietly, please. We are about to pause.', leave: 'Do not let me stop you.',
            },
        },
        // Seen last in a white boat (adventure/release.js), and now a new neighbour: cliveview.js stands him there.
        tobias: {
            name: 'Tobias', at: (s) => (s.back ? SITES.tobias : null), voice: { hz: 142, rate: 33 }, color: '#ffc48a', high: 1.85,
            look: { hair: 1, hairColor: 2, top: 4, topColor: 9, bottom: 0, bottomColor: 3, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: 1, lashes: 0 },
            seen: ['Tobias. He has brushed his coat. Where the 20 was, there is a clean patch, a little darker than the rest.', 'He smiles at me as one smiles at anybody.'],
            talk: {
                hello: (s) => (s._tob ? 'tobias: Hello! Lovely day for it.' : [{ _tob: true }, 'tobias: Hello! I don’t think we have met. I am Tobias. I won, you know!']),
                lines: () => [
                    ['know', 'Tobias. It is me.', ['tobias: How nice! I am so bad with faces. Have you been here long?', 'He holds out his hand. It is quite warm.']],
                    ['candle', 'What is the candle for?', ['tobias: Do you know, I have no idea! It gets dark, and I find that I have lit one.', 'tobias: It has to stand where one can see it from the water. I am quite strict about that. Isn’t that funny?']],
                    ['match', 'You had a match put by for it.', ['tobias: …Did I?', 'He pats the pocket of his coat, twice, on the left. Then he looks at his hand.', 'tobias: What a nice coat this is. It was here when I came.']],
                    ['sandwich', 'How was the sandwich?', ['tobias: What sandwich?', 'tobias: …Cheese. Why did I say cheese?']],
                    ['song', 'I hum a bit of the song.', ['He hums the next bit. He does not seem to notice.', 'tobias: Catchy! Did you make that up?']],
                ],
                leave: 'Good to see you, Tobias.', bye: 'tobias: And you! We must do this again. For the first time!',
            },
        },
        ...Object.fromEntries([['wren', 'Wren', 'No, no, love. That looks as if you were in the middle of something.'], ['hollis', 'Hollis', 'I would only sit on it.'], ['juno', 'Juno', 'Lovely! Do you have a form for it?'], ['tamsin', 'Tamsin', 'I gave you that. Or I shall.'], ['clive', 'Clive', 'Is that what neighbours carry about? …I mean, of course it is. I have one just like it.']].map(([id, name, declines]) => [id, { folk: true, name, declines, at: [0, 0], talk: { hello: [], lines: [] } }])),
        air: { folk: true, name: 'Somebody', at: [0, 0], talk: { hello: [], lines: [] } },
    },
    things: {
        spoon: { name: 'A spoon', icon: icon.spoon, look: 'The spoon. There is only one on the island, and it has held up a shelf for years.' },
        coat: { name: 'A very long coat', icon: icon.coat, look: 'Hollis’s uncle’s coat. The pockets are where other people have knees.' },
        legs: { name: 'Two left legs', icon: icon.legs, look: 'The legs of a chair, both of them left. If I put them down side by side, they turn.' },
        bunbag: { name: 'A bun in a paper bag', icon: icon.bunbag, look: 'A paper bag. It would be of more use without the bun.' },
        paperbag: { name: 'A paper bag', icon: icon.paperbag, look: 'An empty paper bag, and a few crumbs. It wants filling.' },
        hotair: { name: 'A bag of hot air', icon: icon.hotair, look: 'Quite round, and pulling a little. If I hold it to my ear, it says that tomorrow looks very good.' },
        paper: { name: 'Brown paper', icon: icon.paper, look: 'Enough brown paper for a wardrobe, or for somebody small with a hat.' },
        stamp: { name: 'A stamp', icon: icon.stamp, look: 'A stamp with a very small ferry on it. When I look away, it has moved.' },
        parcel: { name: (s) => (s.stamped ? 'Norbert, stamped' : 'Norbert, in brown paper'), icon: icon.parcel, look: (s) => (s.stamped ? 'He is ready to go. He has never been so quiet.' : 'A parcel in a pointed hat. It is humming.'), no: { 'Talk to': 'gnome: Parcels do not talk. …Which way up am I?', Open: 'gnome: Shut that! There is a draught.' } },
    },
    places: { home: { name: 'home', area: [-150, -100, 150, 100], spots: {
        sign: { name: 'A small sign', at: [SITES.gnome0[0] + 0.95, SITES.gnome0[1] - 0.25], r: 0.45, h: 1, verb: 'Look at', look: (s) => (s.posted ? '“There has never been an ornament here.”' : s.dug ? '“This ornament has been removed for cleaning. Please enjoy the space.”' : '“Ornament. Do not converse.” I had not been going to.'), no: { Take: 'It says it may not be taken. It is written very small, underneath.', 'Talk to': 'It says not to. I feel foolish.' } },
        handle: { name: 'A handle', at: SITES.handle, r: 0.6, h: 2, stand: [SITES.handle[0] + 0.3, SITES.handle[1] + 1.2], verb: 'Look at', look: 'A handle, sticking up out of the top of the hill. There is a tag on it: “Staff only. Do not wind past Thursday.”', no: { Take: 'It is fastened to something. I think it is fastened to everything.', Open: 'It is not that sort of handle.', 'Talk to': 'I ask it what it does. It does not turn a hair.' } },
        ...Object.fromEntries(SITES.pads.map((at, i) => ['frog' + i, { name: FROGS[i], at, r: 0.55, h: 0.8, verb: 'Use', far: true, look: ['The very small one. She sings as if she had been asked not to.', 'A small frog, second from the end. She has the words written on her foot.', 'A frog. He is the tenor. He knows.', 'A large frog, with the face of somebody doing sums.', 'The bass. I felt that before I heard it.'][i], no: { Take: 'They come as a set.', Open: 'It opens by itself, now and then, and a note comes out.' } }])),
    }, exits: [] } },
    does: {
        'Use spoon gnome': ['gnome: Is that… silver?', 'Tin.', 'gnome: Do not spoil it.', { lose: 'spoon' }, { act: 'dig' }, { dug: true }, 'Norbert?', 'Nothing. Then, a good way off, in the direction of the ferry, somebody small, swearing.'],
        'Use coat gnome': (s) => [{ lose: 'coat' }, { coated: true }, { act: 'dress' }, 'gnome: How do I look?', 'Like a coat.', ...(s.legged ? [] : ['gnome: Then it is the height that is missing.']), after],
        'Use legs gnome': (s) => [{ lose: 'legs' }, { legged: true }, { act: 'dress' }, 'gnome: They are both left.', 'So was the chair.', ...(s.coated ? [] : ['gnome: Now something long, to go over them.']), after],
        'Open bunbag': [{ act: 'eat' }, 'I eat the bun. Somebody had to.', { lose: 'bunbag' }, { get: 'paperbag' }],
        'Use bunbag': [{ act: 'eat' }, 'I eat the bun. Somebody had to.', { lose: 'bunbag' }, { get: 'paperbag' }],
        'Use bunbag juno': 'It is full of bun. There is no room in it for anything else.',
        'Use paperbag juno': ['How are things with the ferry?', 'juno: The ferry! It is a lovely day for it, and we expect it directly, or at any rate tomorrow, weather permitting, and when has the weather not permitted—', 'I hold up the bag until it is quite round.', { lose: 'paperbag' }, { get: 'hotair' }, 'juno: …and that is a promise!'],
        'Use paperbag wren': 'It smells of buns again. It does not float.', 'Use paperbag hollis': 'Hollis breathes into it, to be polite. It is quite cool.', 'Use paperbag tamsin': 'She measures it, and gives it back.',
        'Use paperbag gnome': 'gnome: That is only air. I said hot.',
        'Use hotair gnome': ['gnome: Hold this. No. Let go of it. That is rather the point of it.', { lose: 'hotair' }, { act: 'fly' }, 'gnome: I can see everything! I can see the sea! I can see the end of the—', { act: 'bump' }, 'gnome: Ow.', 'He has stopped, in the middle of the air, as if there were something there.', 'gnome: It is only promises! They do not hold!', { act: 'drop' }, { flown: true }, 'He is coming down somewhere on the hill. Slowly, and with remarks.'],
        'Use paper gnome': (s) => (s.flown ? ['gnome: Mind the hat.', { act: 'wrap' }, { lose: 'paper' }, { get: 'parcel' }, { packed: true }, 'gnome: Which way up am I?'] : 'gnome: What is that for? I am going by other means.'),
        'Use stamp parcel': [{ lose: 'stamp' }, { stamped: true }, 'gnome: Was that your tongue?', 'It says “lick here”.', 'gnome: It says that on the stamp. You licked the hat.'],
        'Use stamp gnome': 'gnome: First the paper. Then the stamp. We are not savages.',
        'Use parcel post': (s) => (s.stamped ? { talk: 'post' } : ['It shuts its mouth.', 'post: NO STAMP, NO PARCEL.']),
        'Open post': (s) => (s.posted ? [{ card: true }] : ['It opens by itself, a crack.', 'post: OCCUPIED.']), 'Use post': (s) => (s.has.includes('parcel') && s.stamped ? { talk: 'post' } : s.posted ? [{ card: true }] : 'I have nothing to post. It looks at me as if I might think of something.'),
        'Use parcel hole': ['gnome: No.', 'I was only—', 'gnome: No.'], 'Use spoon hole': 'It is deep enough. It is, if anything, too deep.', 'Use hotair hole': 'It wants to go up. I know how it feels.',
        'Use #any hole': [{ act: 'throw' }, '!clunk', 'Ow!', 'hole: Ow!', (s) => `Something has fallen on my head. It is ${s._with ?? 'mine'}.`, 'hole: Somebody up here is throwing things!'],
        'Use hole': ['I put one foot in. A foot comes out of the sky.', 'I take it back.'], 'Open hole': 'It is as open as a thing can be.', 'Take hole': 'I would need somewhere to put it.',
        'Use machine': (s) => ((s._n ?? 0) >= KIND.length && !s.kind ? { talk: 'machine' } : (s.coins ?? 0) < 1 && !s.kind ? 'One coin, it says. I have not got one. It looks away, out of tact.' : [...(s.kind ? [] : [{ pay: -1 }, '!ui_coins']), `machine: ${KIND[(s._n ?? 0) % KIND.length]}`, { _n: (s._n ?? 0) + 1 }]),
        'Open machine': 'There is a small door at the back, with a small bed behind it. I shut it again.', 'Take machine': 'It says something kind about my back. It is right.',
        'Use #any machine': 'It only takes coins. It says so very nicely.',
        'Use handle': (s) => ['It is stiff. Then it is not.', { act: 'wind' }, '!radio_static', `air: ${WOUND[(s._w ?? 0) % WOUND.length]}`, { _w: (s._w ?? 0) + 1 }],
        'Use gnome': 'gnome: I beg your pardon.', 'Take gnome': (s) => (s.met ? 'gnome: Put me down. With dignity.' : 'He is heavier than he looks. I think he is holding on.'), 'Open gnome': 'gnome: That is a private matter.',
        'Use #any gnome': (s) => (s.met ? 'gnome: That will not get either of us off this island.' : 'He does not take it. Ornaments do not. His eyes moved, though.'),
        'Use #fish gnome': 'gnome: …For a moment there I felt like a real one. Take it away.',
        'Use tobias': 'I put a hand on his shoulder. He pats it, to be polite.', 'Take tobias': 'I would, if I knew where to.', 'Open tobias': 'tobias: Ha! You are a funny one. You will fit in here.', 'Use #any tobias': 'tobias: For me? No, you keep it. I have everything. I won!',
        'Use maestro': 'maestro: I am the one with the twig.', 'Take maestro': 'maestro: I have an engagement.', 'Open maestro': 'maestro: Ahem.', 'Use #any maestro': 'maestro: Is that an instrument? Then no.',
        ...Object.fromEntries(FROGS.flatMap((_, i) => [[`Use frog${i}`, { act: 'croak' + i }], [`Talk to frog${i}`, { act: 'croak' + i }], [`Use #any frog${i}`, 'It looks at it, and then, for some time, at me.']])),
    },
    no: {
        Give: 'I would have to have something to give.', Open: 'It does not open.', Take: 'It is better where it is.', 'Look at': 'It is what it looks like.', 'Talk to': 'It has nothing to add.', Use: 'I would not know how.',
        with: 'I hold the one against the other. No.', had: 'I have it already.', nobody: 'It does not want it.', person: {},
    },
    // The way out, for the test: what is got from the island's people is `folk:thing`
    way: ['gnome > who down', 'folk:spoon', 'Use spoon gnome', 'gnome > ferry', 'folk:coat', 'folk:legs', 'Use coat gnome', 'Use legs gnome', 'gnome > up', 'folk:bunbag', 'Open bunbag', 'Use paperbag juno', 'Use hotair gnome', 'gnome > mail', 'folk:paper', 'folk:stamp', 'Use paper gnome', 'Use stamp parcel', 'Use parcel post', 'post > main home away back'],
};
// Coat and legs both on: he goes to the counter.
function after(s) {
    return !s.coated || !s.legged ? null : [
        'gnome: Right. Watch how it is done.', { act: 'queue' },
        'gnome: One ticket, please. For a gentleman.', 'juno: Certainly, sir! Single, or return?', 'gnome: Single.', 'juno: Oh, we have no single. Nobody has ever asked for one.',
        'gnome: …Return, then.', 'juno: From here, and back to here. That will be nineteen coins. What a lovely beard!', 'gnome: I have no coins.', 'juno: Then it is twenty-nine.',
        { act: 'fall' }, { gent: true }, 'juno: Sir? You have left your legs, sir!', 'There he goes, coat and all. Up towards the pond.',
    ];
}

// ---------- what the island's people have to do with it: options for their talk, and what they say then ----------
const on = (...names) => (s) => names.every(n => (n[0] === '!' ? !s.marks[PRE + n.slice(1)] : !!s.marks[PRE + n])), got = (id) => ({ marks: [`${PRE}got.${id}`] });
const back = (label) => [{ label, to: 'start' }];
export const MORE = {
    wren: {
        options: [
            { label: 'Have you a spoon you could spare?', to: 'spoon', if: (s) => on('asked', '!got.spoon')(s) && carried(s, 'fish') < 1 },
            { label: 'This fish is exactly as long as your spoon.', to: 'spoondone', if: (s) => on('asked', '!got.spoon')(s) && carried(s, 'fish') >= 1, gives: { takeTag: { tag: 'fish', n: 1 }, ...got('spoon') } },
            { label: 'Do you have a paper bag?', to: 'paperbag', if: on('up', '!got.bunbag'), gives: got('bunbag') },
            { label: 'Where did the ornament by the path go?', to: 'whatgnome', if: on('dug', '!gent') },
        ],
        nodes: {
            spoon: { say: 'I have one spoon, love, and it is holding up the shelf. If you had something else that long, and that stiff… There are some in the pond.', options: back('Spoons?') },
            spoondone: { say: 'Oh! So it is. To the inch. It will start to smell by Thursday, but then it never quite is Thursday, is it? Here. Mind it, it is the only one.', options: back('I will.') },
            paperbag: { say: 'Only with a bun in it. I do not sell them empty. It would be like selling somebody the hole in a doughnut.', options: back('Then with a bun.') },
            whatgnome: { say: 'What ornament, dear? …There is a ring in the grass there, now you say it. How funny. Have a bun.', options: back('Never mind.') },
        },
    },
    hollis: {
        options: [
            { label: 'That is a very long coat on your peg.', to: 'coat', if: on('coat', '!got.coat') },
            { label: 'Do you ever buy anything, Hollis?', to: 'poor', if: on('mail', '!poor'), gives: { marks: [PRE + 'poor'] } },
            { label: 'Did a gentleman come past here?', to: 'gentleman', if: on('gent', '!flown') },
        ],
        nodes: {
            coat: { say: 'My uncle’s. He was longer than I am. You may borrow it, if you will settle something for me. I count the benches when I go round, and I get four. Every time. How many are there?', options: [{ label: 'Three.', to: 'coatno' }, { label: 'Four.', to: 'coatno' }, { label: 'Five.', to: 'coatyes', gives: got('coat') }, { label: 'Six.', to: 'coatno' }, { label: 'I will go and count.', to: null }] },
            coatno: { say: 'No, no. Walk round again, and do it slowly. I will wait. I am good at it.', options: back('All right.') },
            coatyes: { say: 'Five! …Then I was sitting on one of them when I counted. That has bothered me for years. Take the coat, take it.', options: back('Thank you, Hollis.') },
            poor: { say: 'What with? I have not had a coin since I came. It is wonderful. There is nothing to count but the benches.', options: back('Not one coin?') },
            gentleman: { say: 'Very long coat, very short stride? He raised his hat to me, and there was another hat under it.', options: back('That was him.') },
        },
    },
    juno: {
        options: [{ label: 'One stamp, please.', to: 'stamp', if: on('mail', '!got.stamp') }],
        nodes: {
            stamp: { say: (s) => `Of course! ${coinsOf(s) + 1} coins. …Oh. That is one more than you have. Isn’t it always the way?`, options: [{ label: 'What would it cost Hollis?', to: 'stamphollis', if: on('poor') }, { label: 'Is there anybody it is cheaper for?', to: 'stampwho', if: on('!poor') }, { label: 'I will come back.', to: 'start' }] },
            stampwho: { say: 'It is the same for everybody! One coin more than one has. It is only fair. I suppose it is cheapest for those who have nothing.', options: back('I suppose it is.') },
            stamphollis: { say: 'Hollis? He has no coins at all, bless him. So for Hollis it would be one.', options: [{ label: 'Then it is for Hollis.', to: 'stampyes', gives: got('stamp') }, { label: 'I see.', to: 'start' }] },
            stampyes: { say: 'How thoughtful of you! One coin. …And here is your change: one coin. Do tell him the ferry on it is only a drawing.', options: back('I will.') },
        },
    },
    tamsin: {
        options: [
            { label: 'What became of the other half of that chair?', to: 'legs', if: on('coat', '!got.legs'), gives: got('legs') },
            { label: 'Do you have any brown paper?', to: 'brownpaper', if: on('mail', '!got.paper'), gives: got('paper') },
        ],
        nodes: {
            legs: { say: 'It walked. No, it did. All I have left of it is two legs, and both of them are left ones. Have them, if you like. They only go in circles.', options: back('Two left legs. Thank you.') },
            brownpaper: { say: 'Everything here comes in it. I keep it all. I do not know what for, and I have stopped asking. This was round a wardrobe, so there is room.', options: back('Just what I need.') },
        },
    },
};
