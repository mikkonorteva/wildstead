// The Lost Property Office (Mikko 26.12.2026: "pitäisi olla myös adventure islandeja"): a story one goes through by
// saying what to do — a verb, a thing, perhaps another thing. All that is said and all the rules are here, as plain
// data; the picture is lostview.js, the panel of verbs verbs.js. One's suitcase is on the shelf, with one's name on
// it. The clerk wants three things for it: the ticket, a likeness, and the word of somebody who knows one.
//
// There is no wrong thing to do here: whatever one does, there is still a way to the end (test/lost.test.js goes
// through every state there is).
//
//   fresh() → a state · bag(s) → what one has on one · there(s) → what there is to point at
//   nameOf(id, s) · verbFor(id): what a click does with no verb chosen · twoFor(verb, id): whether it wants a second thing
//   sentence(verb, a, b, s) → 'Use umbrella with letterbox'
//   act(s, verb, a, b) → { s, script, talk } script: [who, text] said · ['do', what] seen to happen, in order
//   asks(s, who) → [[id, what one can say]…] · ask(s, who, id) → { s, script, over }
//   solved(s)
export const VERBS = ['Give', 'Open', 'Take', 'Look at', 'Talk to', 'Use'];
const PEOPLE = new Set(['clerk', 'man', 'gull']);
const NAMES = {
    clerk: 'clerk', man: 'gentleman', gull: 'gull', bench: 'bench', stand: 'coat stand', booth: 'photograph booth', postbox: 'letterbox', forms: 'pad of forms', pen: 'pen on a chain', bell: 'bell', shelves: 'lost things', case: 'suitcase',
    coat: 'coat', button: 'brass button', ticket: 'ticket', umbrella: 'umbrella', form: 'Form 9', letter: 'letter', token: 'token', photo: 'photograph',
};
const ITEMS = ['ticket', 'coat', 'button', 'umbrella', 'letter', 'token', 'photo', 'form'];
// where each of the things is: 'me' is in one's own pockets
export const fresh = () => ({ coat: 'stand', button: 'coat', ticket: 'nest', up: 61, umbrella: 'shelf', happy: false, letter: 'box', token: 'letter', photo: 'booth', form: 'pad', signed: false, man: 'bench', nineteen: false, case: 'shelf', asked: false });
export const bag = (s) => ITEMS.filter(i => s[i] === 'me');
export const there = (s) => ['clerk', 'man', 'gull', 'bench', 'stand', 'booth', 'postbox', 'forms', 'pen', 'bell', 'shelves', ...(s.case === 'open' ? [] : ['case']), ...(s.coat === 'me' ? [] : ['coat'])];
export const nameOf = (id, s) => (id === 'form' && s?.signed ? 'signed Form 9' : NAMES[id] ?? id);
export const verbFor = (id) => (PEOPLE.has(id) && id !== 'gull' ? 'Talk to' : 'Look at');
export const twoFor = (verb, id, s) => verb === 'Give' || (verb === 'Use' && s[id] === 'me' && id !== 'ticket');
export const sentence = (verb, a, b, s) => (!a ? verb : `${verb} ${nameOf(a, s)}${twoFor(verb, a, s) ? ` ${verb === 'Give' ? 'to' : 'with'}${b ? ' ' + nameOf(b, s) : ' …'}` : ''}`);
export const solved = (s) => s.case === 'open';

const LOOK = {
    clerk: () => 'He is very neat. He has the look of a man who has been told to expect me.',
    man: (s) => (s.man === 'counter' ? 'Standing up, he is a good deal taller than he was sitting down.' : s.happy ? 'He is a new man. The same new man, on the same bench.' : 'He is waiting. He is extremely good at it.'),
    gull: (s) => (s.ticket === 'nest' ? 'She has a nest on the lamp: a bottle top, a teaspoon, and a paper ticket. It is the metal she keeps looking at.' : 'She is sitting on a brass button. I have never seen a gull so pleased.'),
    bench: (s) => (s.coat === 'bench' ? 'A coat is keeping the gentleman\u2019s place. Nobody would dare.' : 'A brass plate says: \u201cFor those who are waiting. Please do not get up.\u201d'),
    stand: (s) => (s.coat === 'stand' ? 'One coat, and one hook too many.' : 'An empty coat stand. It looks cold.'),
    booth: () => '\u201cYOUR LIKENESS. One token. Please do not smile. We will tell you when.\u201d',
    postbox: (s) => (s.letter === 'box' ? 'There is one letter in it, and it has my name on. The slot is long and thin, and my hand is neither.' : 'Empty. I have had my post.'),
    forms: () => '\u201cForm 9: Statement of a Person Who Knows You. To be signed at the counter, by them, not by you.\u201d',
    pen: () => 'It is on a chain. The chain is on the counter. They have lost pens before.',
    bell: () => '\u201cRing once for attention.\u201d Underneath, in smaller letters: \u201cYou have our attention.\u201d',
    shelves: (s) => `Gloves, one of each. A glass eye. A wedding cake. A jar labelled \u201cTuesday\u201d.${s.umbrella === 'shelf' ? ' An umbrella, number 61.' : ''}`,
    case: (s) => (s.case === 'counter' ? 'My suitcase. It is lighter than I remember. I do not remember it.' : 'A brown suitcase, number 19. It has my name on the label, in my handwriting.'),
    coat: (s) => (s.button === 'coat' ? 'A good wool coat, my size. The top button is brass, and hanging by a thread.' : 'A good wool coat, short of one button.'),
    button: () => 'Brass, with a small anchor on it. It shines.',
    ticket: (s) => `It says ${s.up}. Nobody has marked which way up it goes.`,
    umbrella: () => 'Black, with a long curved handle. A hook, really, with an umbrella on the end.',
    form: (s) => (s.signed ? '\u201cI have known this person for as long as I can remember.\u201d Signed, with a flourish.' : 'There is a line for the name of somebody who knows me. It is a very long line.'),
    letter: () => 'It is addressed to me, here, today. The postmark is from last week. Something in it rattles.',
    token: () => 'Fresh Start. Good for one likeness.',
    photo: () => 'It is me. I am asleep, in my own bed, at home. It has been taken from the ceiling.',
};
const TAKE = {
    clerk: 'I do not think he comes off.', man: 'He would lose his place.', gull: 'She sees my hand coming, and looks forward to it.', bench: 'It is bolted down. So, I think, is he.',
    stand: 'I came for a suitcase. I am not starting on furniture.', booth: 'I have nowhere to put it.', postbox: 'It is set in concrete. The post is taken seriously here.', pen: 'It comes with me as far as the chain does. That is not far.',
    bell: 'The clerk puts one finger on it, and looks at me until I let go.', shelves: '\u201cNot without a number,\u201d says the clerk, without looking up.',
};
const OPEN = {
    clerk: 'He is a closed book.', man: 'He opens up by himself, if one talks to him.', gull: 'She opens. She is all beak.', booth: 'There is a curtain. Behind it, a stool, a slot, and a very small dark window.',
    postbox: 'It is locked. The letter is only just out of reach.', shelves: 'The jar labelled \u201cTuesday\u201d? I would rather not.', umbrella: 'Not here. It is bad luck, and there is a wedding cake.', bell: 'It is a bell. There is a smaller bell in it.',
};
const NO = {
    'Give': ['I would like to keep it.', 'That is very kind of me, but no.', 'I do not think that is wanted.'],
    'Open': ['It does not open.', 'It is as open as it gets.'],
    'Take': ['I had better leave that here.', 'Somebody would only hand it in again.'],
    'Use': ['That does nothing at all.', 'I cannot see how.', 'They do not go together. I did try.'],
    'Talk to': ['It has nothing to say.', 'I feel I am doing all the work here.'],
};
const pick = (list, ...by) => { let h = 7; for (const c of by.join('|')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return list[h % list.length]; };

export function act(state, verb, a, b = null) {
    const s = { ...state }, script = [], me = (t) => script.push(['me', t]), clerk = (t) => script.push(['clerk', t]), man = (t) => script.push(['man', t]), does = (what) => script.push(['do', what]);
    const done = (more = {}) => ({ s, script, ...more }), no = () => { me(pick(NO[verb] ?? NO.Use, a, b ?? '')); return done(); };
    const mine = (id) => s[id] === 'me', pair = (x, y) => (a === x && b === y) || (verb === 'Use' && a === y && b === x);
    for (const id of [a, b]) if (ITEMS.includes(id) && !mine(id) && !(id === 'coat' && there(s).includes(id))) return no();   // (what one does not have)
    if (verb === 'Look at') { me(LOOK[a](s)); return done(); }
    if (verb === 'Talk to') {
        if (a === 'clerk' || a === 'man') return done({ talk: a });
        if (a === 'gull') { me('Good morning.'); script.push(['gull', s.ticket === 'nest' ? 'Ha. Ha. Ha.' : 'Ha.']); me(s.ticket === 'nest' ? 'She was looking at my buttons.' : 'I think we are friends.'); return done(); }
        if (a === 'case') { me('Hello? \u2026 I do not know what I expected.'); return done(); }
        return no();
    }
    if (verb === 'Take') {
        if (mine(a)) { me('I have it already.'); return done(); }
        if (a === 'coat') { if (s.coat === 'bench') { me('It is keeping his place. I would not dare.'); return done(); } s.coat = 'me'; does('take'); me('It is exactly my size. The top button is only just holding on.'); return done(); }
        if (a === 'forms') { if (s.form !== 'pad') { me('One is enough. I have only the one life to be known in.'); return done(); } s.form = 'me'; does('take'); me('Form 9. In case somebody knows me.'); return done(); }
        if (a === 'case') { if (s.case === 'counter') return end(s, script, does, me); clerk('Ticket, likeness, statement.'); s.asked = true; return done(); }
        if (TAKE[a]) { me(TAKE[a]); return done(); }
        return no();
    }
    if (verb === 'Open') {
        if (a === 'coat') { if (s.button !== 'coat') { me('It is open. There is nothing to close it with.'); return done(); } s.button = 'me'; does('take'); me('I undo the top button, and it comes off in my hand. Brass. It shines.'); return done(); }
        if (a === 'letter') { s.letter = 'read'; s.token = 'me'; does('take'); me('\u201cDear guest. Here is your token. Sit up straight. We are so looking forward to seeing you again.\u201d'); me('Again?'); return done(); }
        if (a === 'case') { if (s.case === 'counter') return end(s, script, does, me); me('It is on his side of the counter.'); return done(); }
        if (a === 'postbox' && s.letter !== 'box') { me('Locked, and empty.'); return done(); }
        if (OPEN[a]) { me(OPEN[a]); return done(); }
        return no();
    }
    // Give, and Use
    if (verb === 'Use' && a === 'ticket' && !b) { s.up = s.up === 61 ? 19 : 61; does('paper'); me(`I turn it the other way up. Now it says ${s.up}.`); return done(); }
    if (verb === 'Use' && !b) {
        if (a === 'bell') { does('bell'); clerk('Yes?'); me('You were standing right there.'); clerk('And you rang. I thought it went very well.'); return done(); }
        if (a === 'booth') { me(s.token === 'me' ? 'It wants a token. I have a token.' : 'I sit down. A slot asks for a token. I get up again.'); if (s.token === 'me') return photo(s, script, does, me); return done(); }
        if (a === 'bench') { me('There is room. But then I would be waiting too, and I have seen how that goes.'); return done(); }
        if (a === 'pen') { me(s.form === 'me' && !s.signed ? 'I sign Form 9 myself.' : 'I write my name on the counter. There are a good many names there already.'); if (s.form === 'me' && !s.signed) { clerk('You cannot know yourself. Not officially.'); does('paper'); clerk('Here is a clean one.'); } return done(); }
        if (a === 'forms') return act(state, 'Take', 'forms');
        if (a === 'case' || a === 'coat') return act(state, a === 'case' ? 'Open' : 'Take', a);
        if (a === 'clerk' || a === 'man') return act(state, 'Talk to', a);
        if (a === 'postbox') { me('My hand goes in as far as the knuckles. The letter is a little past the knuckles.'); return done(); }
        return no();
    }
    if (a === b) return no();
    const to = b, giving = (x) => a === x && mine(x);
    if (pair('button', 'gull') && mine('button')) { s.button = 'gull'; s.ticket = 'me'; does('gull'); me('She drops the ticket to make room for it. Number 61. I think.'); return done(); }
    if (pair('umbrella', 'postbox') && mine('umbrella')) { if (s.letter !== 'box') { me('There is nothing left to hook.'); return done(); } s.letter = 'me'; does('take'); me('The handle goes in, and comes out with my letter. The gull looks away, out of respect.'); return done(); }
    if (pair('token', 'booth') && mine('token')) return photo(s, script, does, me);
    if ((pair('form', 'pen') || pair('form', 'man')) && mine('form')) {
        if (s.signed) { me('It is signed already. Beautifully.'); return done(); }
        if (b === 'pen' || a === 'pen') { if (s.man !== 'counter') return act(state, 'Use', 'pen'); }
        if (!s.happy) { man('I should like to help. But I am not myself without my umbrella, so it would not count.'); return done(); }
        if (s.man !== 'counter') { man('Gladly! But the pen is at the counter, and if I get up, I lose my place.'); return done(); }
        s.signed = true; does('paper'); man('\u201cI have known this person for as long as I can remember.\u201d'); man('That is quite true. I remember this morning very well.'); return done();
    }
    if (pair('coat', 'bench') && mine('coat')) {
        if (!s.happy) { man('And who is this supposed to be? I am not going anywhere without my umbrella.'); me('I pick the coat up again.'); return done(); }
        s.coat = 'bench'; s.man = 'counter'; does('now'); man('A coat! Of course. That is the custom.'); man('Then I shall stretch my legs. As far as the counter.'); return done();
    }
    if (pair('coat', 'stand') && mine('coat')) { s.coat = 'stand'; does('now'); me('Back where it was.'); return done(); }
    if (pair('coat', 'man') && mine('coat')) { man('Not for me, thank you. A coat may keep a place, though. That is the custom.'); return done(); }
    if (to === 'man' || (verb === 'Use' && a === 'man')) {
        const what = a === 'man' ? b : a;
        if (what === 'umbrella' && mine('umbrella')) { const again = s.happy; s.umbrella = 'man'; s.happy = true; does('now'); man(again ? 'Back again! I hardly had time to miss it.' : 'My umbrella! Sixty-one! I had the number by heart, and then I had it by nothing.'); if (!again) man('If there is ever anything I can sign for you \u2026'); return done(); }
        if (what === 'photo') { man('You look peaceful. Who is that standing by the door?'); me('There is nobody standing by the door.'); man('No. Of course not.'); return done(); }
        man('Very kind. But it is not what I am waiting for.'); return done();
    }
    if (to === 'clerk' || (verb === 'Use' && a === 'clerk')) {
        const what = a === 'clerk' ? b : a;
        if (what === 'ticket' && mine('ticket')) {
            if (s.up === 61) {
                if (s.umbrella !== 'shelf') { clerk('Sixty-one has been collected. By you. I was there.'); return done(); }
                s.umbrella = 'me'; does('take'); clerk('Sixty-one. One umbrella, gentleman\u2019s, black.'); me('That is not mine.'); clerk('It is your ticket. Do keep the stub.'); return done();
            }
            if (s.nineteen) { clerk('Nineteen. Yes. We have done that part.'); return done(); }
            s.nineteen = s.asked = true; clerk('Nineteen. One suitcase, brown.'); does('stamp'); clerk('That is the ticket.'); return all();
        }
        if (what === 'photo' && mine('photo')) { s.photo = 'clerk'; s.asked = true; does('stamp'); clerk('A very good likeness. Most people come out awake.'); return all(); }
        if (what === 'form' && mine('form')) {
            if (!s.signed) { clerk('It wants a signature. Not yours.'); return done(); }
            s.form = 'clerk'; s.asked = true; does('stamp'); clerk('So you are known. How nice for you.'); return all();
        }
        if (what === 'umbrella') { clerk('We have only just got rid of it.'); return done(); }
        if (what === 'token') { clerk('For the booth. I am not allowed to be amused.'); return done(); }
        clerk('Are you handing that in, or only showing me?'); me('Only showing you.'); return done();
    }
    if (to === 'gull') { me(a === 'token' ? 'She bites it, to see if it is real, and gives it back. It is not brass.' : 'She looks at it, and then at me, with pity. She likes brass.'); return done(); }
    if (to === 'case' || a === 'case') { me('It is on his side of the counter.'); return done(); }
    return no();

    function all() {
        if (s.nineteen && s.photo === 'clerk' && s.form === 'clerk') { s.case = 'counter'; s.ticket = 'clerk'; does('case'); clerk('Ticket, likeness, statement. One suitcase. Thank you for waiting.'); return done(); }
        const left = [!s.nineteen && 'the ticket', s.photo !== 'clerk' && 'a likeness', s.form !== 'clerk' && 'a statement'].filter(Boolean);
        clerk(left.length === 2 ? `That leaves ${left[0]} and ${left[1]}.` : `That leaves ${left[0]}.`); return done();
    }
}
function photo(s, script, does, me) {
    s.token = 'used'; s.photo = 'me'; does('flash'); me('I sit up straight. I do not smile. It waits until I blink.'); does('take'); me('That is not \u2026 That is me, asleep. At home. From above.');
    return { s, script };
}
function end(s, script, does, me) {
    s.case = 'open'; does('open');
    me('My own clothes, folded the way I fold them.'); me('And on top of them, a postcard, in my handwriting.');
    me('\u201cIf you are reading this, you have done it again. Do not give the gull the other button.\u201d'); does('end');
    return { s, script };
}

// ---------- what one can say to them ----------
const TALK = {
    clerk: [
        ['case', 'That suitcase has my name on it.', (s) => !s.asked, (s) => { s.asked = true; return [['clerk', 'Then you will want it back. Everybody does, at first.'], ['clerk', 'Three things. The ticket, a likeness, and the word of somebody who knows you.']]; }],
        ['again', 'What was it you needed?', (s) => s.asked && s.case === 'shelf', (s) => [['clerk', `${[!s.nineteen && 'The ticket', s.photo !== 'clerk' && 'a likeness', s.form !== 'clerk' && 'a signed statement, Form 9'].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase())}.`]]],
        ['ticket', 'I do not have a ticket.', (s) => s.asked && s.ticket === 'nest', () => [['clerk', 'Nobody does. The gull files them.'], ['me', 'The gull works here?'], ['clerk', 'She was here first.']]],
        ['likeness', 'Where would I get a likeness?', (s) => s.asked && s.photo === 'booth', () => [['clerk', 'The booth, over there. It takes a token.'], ['me', 'And where do I get a token?'], ['clerk', 'They come by post. Yours will have come.']]],
        ['known', 'Nobody here knows me.', (s) => s.asked && !s.signed, () => [['clerk', 'The gentleman on the bench has been here the longest. He must know somebody.'], ['clerk', 'He signs here, at the counter. The pen does not travel.']]],
        ['man', 'What is he waiting for?', (s) => !s.happy, () => [['clerk', 'An umbrella. It is on the shelf behind me.'], ['me', 'Then why not give it to him?'], ['clerk', 'He has forgotten the number. It would not be fair on the umbrella.']]],
        ['place', 'What is this place?', () => true, () => [['clerk', 'Everything anybody has ever lost. Keys. Gloves. A Tuesday.'], ['me', 'And do people come for it?'], ['clerk', 'They come. It is remembering what for that they find difficult.']]],
        ['bye', 'I will be back.', () => true, () => [['clerk', 'You generally are.']]],
    ],
    man: [
        ['wait', 'Have you been waiting long?', (s) => !s.happy, () => [['man', 'What year have they told you it is?'], ['me', '\u2026'], ['man', 'Then no. Not long.']]],
        ['lost', 'What have you lost?', (s) => !s.happy, () => [['man', 'My umbrella. I can see it from here. I had a ticket, but a gull took an interest in it.'], ['man', 'It was a number that looked well either way up.']]],
        ['know', 'Would you sign that you know me?', (s) => !s.signed, (s) => (s.happy ? [['man', 'With pleasure! Bring the paper. And the pen, if it could come here.'], ['me', 'It is on a chain.'], ['man', 'Ah. Then there is the matter of my place.']] : [['man', 'I would. But I am not myself without my umbrella.']])],
        ['place', 'Why not just get up?', (s) => s.man === 'bench', () => [['man', 'And lose my place? A place belongs to whoever is in it.'], ['man', 'Or to their coat. A coat will do. I came without one, that was my mistake.']]],
        ['borrow', 'Might I borrow the umbrella for a minute?', (s) => s.umbrella === 'man' && s.letter === 'box', (s) => { s.umbrella = 'me'; return [['man', 'For a minute. I shall count.'], ['do', 'take']]; }],
        ['legs', 'How are the legs?', (s) => s.man === 'counter', () => [['man', 'Marvellous. There are two of them. I had quite forgotten.']]],
        ['bye', 'I will let you wait.', () => true, () => [['man', 'Very good of you.']]],
    ],
};
export const asks = (s, who) => TALK[who].filter(([, , when]) => when(s)).map(([id, text]) => [id, text]);
export function ask(state, who, id) {
    const s = { ...state }, found = TALK[who].find(t => t[0] === id && t[2](s));
    if (!found) return { s, script: [], over: true };
    return { script: [['me', found[1]], ...found[3](s)], s, over: id === 'bye' };
}
