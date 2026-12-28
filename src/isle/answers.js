// What one says on the home island, asked to do a thing with something: of nearly everything there is something to be
// said when it is looked at, and a reason why it cannot be opened, taken or talked to. One's own words, over one's own
// head (said.js). Words only: which verb a row of the menu belongs to, and which line comes, are worked out here too —
// nothing here knows about the screen (homeverbs.js does).
//
//   verbOf(t, label)            which of the verbs what can be done with it (main.js rowsFor) goes under
//   shortName(t)                what it is called in the sentence: 'the pond', 'birch', 'Hollis'
//   lookLine(t, day)            what one sees, or null: then what looks.js says will do
//   refusal(verb, t, day)       why not
//   giftLine(who, day)          what one of the island's people says to a present · mixLine(a, t, day) two things that do not go together
//   asMine(text)                whether a text can be said aloud by oneself (it does not talk to 'you')
import { dayOf, isOdd, turnedToday } from './odd.js';
import { wonders } from './clive.js';

const RULES = [
    [/sea chart/, 'Use'],
    [/^(Look|Read)/, 'Look at'],
    [/^(Talk|Pet |Buy: )/, 'Talk to'],
    [/^(Give|Hold out)/, 'Give'],
    [/^(Go in|Go out|Go down|Search|Open|Try the door)/, 'Open'],
    [/^(Pick$|Pick up|Pick it up|Take|Harvest|Pull it up|Put it in your bag|Return to collection|Cut it up|Skin)/, 'Take'],
];
export function verbOf(t, label) {
    if (t.kind === 'furniture' && t.piece === 'cabinet' && !/^Look/.test(label)) return 'Open';   // (however one gets into it)
    return RULES.find(([r]) => r.test(label))?.[1] ?? 'Use';
}
const NAMED = new Set(['person', 'pet', 'door', 'claim', 'stair', 'place']);
export function shortName(t) {
    if (t.kind === 'folk') return t.npc?.name ?? t.name.split(',')[0];
    const n = t.name;
    if (/^An? /.test(n)) { const s = n.replace(/^An? /, ''); return s[0].toLowerCase() + s.slice(1); }
    if (/^(The|My|Your) /.test(n)) return n[0].toLowerCase() + n.slice(1);
    return NAMED.has(t.kind) ? n : n[0].toLowerCase() + n.slice(1);
}
export const asMine = (text) => !/\b(you|your|yours|yourself)\b/i.test(text);

// The kind of it these words are kept under: a tree by its tree, an animal by its animal.
export function kindOf(t) {
    if (t.kind === 'tree') return ({ oak: 'oak', birch: 'birch', cherry: 'cherry' })[t.tr?.t.kind] ?? 'tree';
    if (t.kind === 'body') return t.body.kind;
    if (t.kind === 'critter') return t.critter.kind;
    if (t.kind === 'animal') return t.beast.down ? 'down' : t.beast.kind;
    if (t.kind === 'folk') return t.npc.id;
    if (t.kind === 'puzzle') return t.key.replace(/^shore\./, '');
    return t.kind;
}
const LOOK = {
    oak: ['An oak. It was here before the houses. It has the look of having been asked to leave.', 'The oak. Good for shade, and for standing under while thinking of something to do.', 'There is a small brass tag on the oak. It says 14.'],
    birch: ['A birch, peeling a little. I know how it feels.', 'A birch. The bark comes off like old paper. Nothing is written on it. I did check.', 'All the birches here are exactly the same age.'],
    cherry: ['A cherry tree, in flower. It was in flower when I came, too.', 'Cherry blossom. It falls all day, and there is never less of it.', 'I have not seen a single cherry on it. Nobody else has mentioned it.'],
    tree: ['A tree. It is doing well.', 'Leaves, trunk, roots. All present.'],
    ball: ['A ball. Somebody sewed it to last, and then left it on a beach.', 'It is never quite where I left it.'],
    barrel: ['A barrel. Empty. It would like to be rolled somewhere.', 'It smells of herring, and of better days.'],
    boulder: ['A boulder. It came down the hill once and has been resting ever since.', 'Too heavy for me. Not too heavy for the hill.'],
    bench: ['A bench, with a dip in the middle from a great many sittings-down.', 'Somebody has sat here for a long time, waiting for a ferry.', 'A good bench. It asks nothing.'],
    boat: ['A rowing boat. There is a chart in it, and nobody has said I may not.', 'It is tied with a very loose knot. As if somebody hoped.'],
    egg: ['An egg. Warm still. The hen is pretending not to know.', 'One egg. Breakfast, if I am quick.'],
    hen: ['A hen, muttering about everything.', 'She looks at me with one eye, and then, to be fair, with the other.'],
    cat: ['A cat. She was here first, and would like that understood.', 'The cat is looking at something just behind me. There is nothing there.'],
    dog: ['A dog. It looks as if it has been waiting. Not for me, necessarily. But I will do.', 'Good dog. I can tell from here.'],
    hare: ['A hare. All ears. It is deciding whether I am worth running from.', 'It sits very still, in case I have not noticed it.'],
    squirrel: ['A squirrel. It keeps a tree between us.', 'It is burying something. It will never find it again.'],
    hedgehog: ['A hedgehog, going about its evening.', 'It is not in the least afraid of me. I am a little hurt.'],
    fox: ['A fox. It looks at me as if I were the one out of place.', 'It went the same way before. The very same way.'],
    tanuki: ['A tanuki: a round dog in a mask, late for something.', 'I think it lives under Tamsin’s house. I think Tamsin knows.'],
    roe: ['A roe deer. How did it get to an island?', 'It lifts its head, looks at me, and goes on eating. I pass, then.'],
    crow: ['A crow. It is not looking at me. It is looking at my pockets.', 'It has the air of keeping a list.'],
    owl: ['An owl. Its head turns further than a head should.', 'It blinks one eye at a time.'],
    down: ['It is not getting up again.'],
    wren: ['Wren, who keeps the shop. I have never seen her put that pack down.', 'Wren. If the island has it, she sells it. If it does not, she is expecting some.'],
    hollis: ['Hollis, my neighbour. Lovely man. He counts the lamps every night, and it is always the same number.', 'Hollis. He waves before I do. Every time.'],
    juno: ['Juno, at the ferry. She has a timetable. It has one word on it.', 'Juno has been ferry clerk for years. I do not think she has ever seen a ferry.'],
    tamsin: ['Tamsin, with half a chair under one arm.', 'Tamsin makes furniture. She sat me down once and measured me. I never heard what for.'],
    clive: ['Clive, an ordinary neighbour. He told me so himself.', 'Clive. He looks at me, and then at his sleeve, and moves his lips.', 'I have never seen which house Clive goes home to.'],
    claim: ['A stake, and a line. On this side it is somebody’s.', 'It is a very straight line for such a round island.'],
    trail: ['Tracks. Somebody was in less of a hurry than I am.'],
};
// What the odd things of the island (odd.js) do to what one sees, on their day.
const ODDLY = {
    bench: (now) => (turnedToday(now) ? ['The benches are the other way round today. Nobody has said anything, so I will not either.', 'It faced the sea before. I am nearly sure.'] : null),
    door: (now, t) => (isOdd('prints', now) && t.whose === 'mine' ? ['Wet footprints, once round the house. Mine are dry.'] : null),
    wren: (now) => (isOdd('same', now) ? ['She said the same thing to the last person. The very same.'] : null),
};
const REFUSE = {
    'Give': { any: ['I would have to have something to give, first.', 'Give it what?'] },
    'Open': {
        folk: ['I would not know where to begin.', 'People open up in their own time.'], tree: ['It is shut. It is a tree.', 'There is no handle on it.'], animal: ['No. Just no.', 'I will leave it as it was made.'],
        bench: ['There is nothing in it. It is all bench.'], board: ['There is a small keyhole in the frame. I do not have a small key.'], boat: ['It is open. That is how one gets in.'], ball: ['Then it would not be a ball.'], barrel: ['It is empty. I can hear it being empty.'], boulder: ['Somebody has tried. There is a scratch on it.'],
        any: ['It does not open.', 'There is nothing about it to open.', 'I pull at it a little. No.'],
    },
    'Take': {
        folk: ['We have only just met.', 'They live here. They all say so.'], tree: ['Not in one piece.', 'It is holding on, and there are more roots than hands.'], animal: ['It would not like that, and it is quicker than I am.', 'It is not mine to take.'],
        bench: ['Then where would people sit?', 'It is screwed down. From underneath.'], board: ['It is the only news we get.'], boat: ['It will not fit in my bag. I would rather sit in it.'], barrel: ['I can lift it, or I can carry it off. Not both.'], boulder: ['No. My back has spoken.'], door: ['The house needs it more than I do.'],
        any: ['I do not need it that badly.', 'It is better where it is.', 'It does not come loose.'],
    },
    'Talk to': {
        tree: ['Hello, tree.', 'It is a good listener. It has nothing to add.'], animal: ['Hello. — Nothing. It is thinking about it.', 'I say something friendly. It says nothing, in a friendly way.'],
        bench: ['We sit in silence. It suits us.'], board: ['“Is there a ferry today?” — No.'], boat: ['“Take me somewhere.” It bobs.'], ball: ['It is a good ball. I tell it so.'], boulder: ['It has heard it all before.'], door: ['Hello? … Nobody.', 'I say hello to the door. It seems polite.'], spot: ['I say a word to it. Things grow better for it, they say.'],
        any: ['I have nothing to say to it, and it has nothing to say to me.', 'It does not answer. I would have been worried if it did.'],
    },
    'Use': {
        folk: ['That would not be very neighbourly.', 'I think one is meant to ask.'], tree: ['What with? My bare hands?', 'I lean on it for a bit. There. Used.'], animal: ['It has its own plans.', 'It does not work like that.'], person: ['They would rather be asked.'],
        any: ['I would not know how.', 'Nothing happens. I look round to see if anybody saw.', 'I cannot think of a use for it.'],
    },
    'Look at': { any: ['It is what it looks like.', 'Nothing out of the ordinary. I look again, to be sure.'] },
};
const GIFTS = {
    wren: ['That is kind, and I could not possibly. I would only sell it back to you.', 'Keep it. You will want it the moment it is mine.'],
    hollis: ['For me? No, no. You will be needing it, wherever you are going. … Not that you are going anywhere.', 'You are too good. Put it away before I say yes.'],
    juno: ['I cannot take gifts, love. It is in the rules. It is the only rule in them.', 'Is it a ferry? No? Then keep it, love.'],
    tamsin: ['Now where would I put that? No, do not tell me. I have thought of four places already.', 'Keep it. But if it ever breaks, bring it to me.'],
    clive: ['For me? Do neighbours do that? …Yes. They do. No, thank you!', 'How very neighbourly. I should have to write that down. In my head.'],
    any: ['For me? I could not possibly.'],
};
const MIX = ['I hold the one against the other. No.', 'Those two have nothing to say to each other.', 'I can see how it might work, if both of them were something else.', 'No. It would only spoil them both.'];

const FAMILY = { oak: 'tree', birch: 'tree', cherry: 'tree', critter: 'animal' };
const familyOf = (t) => (['folk'].includes(t.kind) ? 'folk' : t.kind === 'critter' || t.kind === 'pet' || t.kind === 'animal' || t.kind === 'thief' ? 'animal' : FAMILY[kindOf(t)] ?? t.kind);
const turn = new Map();   // (asked again, one gets the next of them; the first of them is another every day)
function next(key, list, now) { const n = turn.get(key) ?? dayOf(now); turn.set(key, n + 1); return list[((n % list.length) + list.length) % list.length]; }

export function lookLine(t, now = Date.now()) {
    const k = kindOf(t), odd = ODDLY[k]?.(now, t), list = odd ?? LOOK[k];
    if (!odd) { const more = wonders(k); if (more) return next(`look.${k}.more`, [...more, ...(LOOK[k] ?? [])], now); }   // (one has begun to wonder: clive.js)
    return list ? next(`look.${k}${odd ? '.odd' : ''}`, list, now) : null;
}
export function refusal(verb, t, now = Date.now()) {
    const R = REFUSE[verb] ?? REFUSE.Use, k = kindOf(t), f = familyOf(t), at = R[k] ? k : R[f] ? f : 'any';
    return next(`${verb}.${at}`, R[at], now);
}
export const giftLine = (who, now = Date.now()) => next('gift.' + who, GIFTS[who] ?? GIFTS.any, now);
export const mixLine = (now = Date.now()) => next('mix', MIX, now);
export const ALL_WORDS = [...Object.values(LOOK).flat(), ...Object.values(REFUSE).flatMap(o => Object.values(o).flat()), ...MIX];
export const LOOKED_AT = Object.keys(LOOK), REFUSED = Object.keys(REFUSE);
