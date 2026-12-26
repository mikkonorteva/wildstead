// The story one walks through: quests — each a thing somebody in the village wants or a question one has come to
// have, taken a step at a time, every step saying plainly what to do next and where.
// Rules and words only: nothing here knows about the screen (character.js shows the journal and what to do next).
//
// Nothing of a quest is kept by itself: where one is in it is read off the sheet — what one has been told, found,
// opened, heard (sheet.marks, sheet.bag, sheet.done) — so it cannot come apart from what one has really done, and
// what was done before anyone asked for it counts as done.
//
//   QUEST: { id, name, from: who it begins with, begun(sheet), about: what it is, as one would tell it,
//            steps: [{ id, do: what to do — said as one is told to —, where: how to find it, at?: the one of the
//                      village it is done with, done(sheet), note: what came of it }],
//            after: what one is left with, lead?: what to do to come by it — { do, where, at } }
//   journalOf(sheet)  → every quest begun: [{ quest, steps: [{ …step, done, now }], now: the step to take | null, done }]
//   nextOf(sheet, now) → what to do next: { quest, step } of the open quest furthest along; with none open,
//                       { quest: null, step: the lead to one not begun, whose teller is ready (opensOf) — or to
//                       live here a while, when none is yet }; with nothing left at all, null
//   changesOf(a, b)   → what happened to the journal between two sheets: [{ kind: 'begun' | 'step' | 'done', quest, step? }]
//   wantsOf(sheet, npcId) → whether one of the village has something for one: a quest to give, or a step that is done with them
//
// BEFORE ANY OF IT, ONE SETTLES IN. The village is a village first: each of the three has an errand anyone would
// have for a newcomer — berries, firewood, scrap — and nothing of what the place is. What they have kept to
// themselves they begin to say to someone they know: the errand done, and days gone by since the first hello
// (OPENS; known.js). Until then there is nothing to be told, and one is not told there is.
//
// ACT ONE — "The forty-first lamp". Three of the Kept, one dark Lantern, and a thing that came down in the hills the
// night before the Quiet. Each of the three wants something else done about it, each has kept something back, and
// by the end of it one has to stand with one of them (STANDS): where the whole village stands is seen by everyone.
import { THINGS } from './things.js';
import { daysKnown } from './known.js';
import { ISLE } from './place.js';
import { QUESTS as ISLE_QUESTS, WAIT as ISLE_WAIT } from './isle/folk.js';
const mark = (...names) => (s) => names.every(n => !!s.marks[n]);
const any = (...names) => (s) => names.some(n => !!s.marks[n]);

export const STANDS = {
    light: { name: 'Light it', with: 'hollis', says: 'Light the Lantern, and let it finish what it began.' },
    ask: { name: 'Ask it', with: 'juno', says: 'Wake it one notch — enough to answer, not enough to count.' },
    dark: { name: 'Leave it dark', with: 'wren', says: 'Leave it dark until the brass wears through.' },
};
export const standOf = (sheet) => Object.keys(STANDS).find(k => sheet.marks[`stand.${k}`]) ?? null;
// Where the village stands: how many for each — and the one most are for, or null when two are level (or nobody has chosen).
export function tallyOf(sheets) {
    const count = Object.fromEntries(Object.keys(STANDS).map(k => [k, 0]));
    for (const s of sheets) { const k = s && standOf(s); if (k) count[k]++; }
    const order = Object.keys(count).sort((a, b) => count[b] - count[a]);
    return { count, leads: count[order[0]] > count[order[1]] ? order[0] : null };
}

const carried = (s, tag) => Object.entries(s.goods).reduce((n, [id, k]) => n + (THINGS[id]?.tags.includes(tag) ? k : 0), 0);
// When one of them begins to say what they have kept to themselves: { quest id: (sheet, now) → whether }.
const knows = (s, id, days, now) => daysKnown(s, id, now) >= days;
const OPENS = {
    brass: (s, now) => !!s.marks['settle.wren'] && knows(s, 'wren', 2, now),
    lamp: (s, now) => !!s.marks['settle.hollis'] && knows(s, 'hollis', 3, now),
    count: (s, now) => !!s.marks['settle.juno'] && knows(s, 'juno', 3, now),
    winters: (s, now) => knows(s, 'wren', 7, now),
};
export const opensOf = (questId, sheet, now = Date.now()) => !OPENS[questId] || OPENS[questId](sheet, now);
// With nothing in hand and nobody ready to say more yet:
export const WAIT = ISLE ? ISLE_WAIT : { do: 'Nothing presses. Stay a while — the lane takes its time getting used to people.', where: 'Pick, fish, dig, build. Sit on a bench of an evening. Say hello when you pass.' };

export const QUESTS = ISLE ? ISLE_QUESTS : [
    {
        id: 'sweet', name: 'Something sweet', from: 'wren', begun: any('q.sweet', 'settle.wren'),
        lead: { do: 'Say hello to Wren, the shopkeeper.', where: 'She walks the lane with a pack on her back, and sits by the old storehouse towards evening.', at: 'wren' },
        about: 'Wren bakes, and her knees have opinions about hedges. She wants four handfuls of berries, any kind, and the first two buns out of the tin are yours.',
        steps: [
            { id: 'pick', do: 'Pick four handfuls of berries — any kind.', where: 'Hedges stand along the lane and behind the houses. They want a good eye and nothing else; if one is bare, another is not.',
                done: (s) => carried(s, 'berry') >= 4 || !!s.marks['settle.wren'], note: 'A pocketful, and purple fingers.' },
            { id: 'bring', do: 'Bring the berries to Wren.', where: 'Wren walks the lane by day and sits by the storehouse towards evening.', at: 'wren',
                done: mark('settle.wren'), note: 'She ate one in six while counting. The buns were still warm.' },
        ],
        after: 'You have had bread baked for you here. It is a small thing, and it is how most things in this village begin.',
    },
    {
        id: 'wood', name: 'Wood for the lane', from: 'hollis', begun: any('q.wood', 'settle.hollis'),
        lead: { do: 'Say hello to Hollis, who walks the lane.', where: 'He walks it from end to end all day, and sits on the first bench at night.', at: 'hollis' },
        about: 'There is a stove by the bench at the top of the lane that nobody feeds. Hollis is out walking all day, and asks for three armfuls of deadwood. He can pay with a torch he dipped himself.',
        steps: [
            { id: 'gather', do: 'Gather three armfuls of wood.', where: 'A stand of deadwood past the last fence. Kindling wants no axe; anything bigger does — Juno sells one.',
                done: (s) => carried(s, 'wood') >= 3 || !!s.marks['settle.hollis'], note: 'Dry, standing dead. The wet stayed on the ground.' },
            { id: 'bring', do: 'Bring the wood to Hollis.', where: 'On the lane, or on the first bench after dark.', at: 'hollis',
                done: mark('settle.hollis'), note: 'He stacked it the way other people shelve books, and said it was good to have somebody else on the lane of an evening.' },
        ],
        after: 'The stove at the top of the lane is lit tonight, and one of the people who walk past it is you.',
    },
    {
        id: 'hole', name: 'A hole in the ground', from: 'juno', begun: any('q.hole', 'settle.juno'),
        lead: { do: 'Say hello to Juno, the mechanic.', where: 'She keeps to the storehouse end of the lane, and walks out along it twice a day.', at: 'juno' },
        about: 'Juno wants scrap: two pieces of anything that used to be part of something. She has lent you a shovel — she has three, and can only ever find this one.',
        steps: [
            { id: 'dig', do: 'Find two pieces of scrap.', where: 'The east field is full of old machines: dig at one. Or put the shovel in the ground anywhere — it comes up in blocks, and people have left things in it.',
                done: (s) => carried(s, 'scrap') >= 2 || !!s.marks['settle.juno'], note: 'It came out of the ground looking as if it had been waiting to.' },
            { id: 'bring', do: 'Bring the scrap to Juno.', where: 'Juno keeps to the storehouse end of the lane, and walks out along it twice a day.', at: 'juno',
                done: mark('settle.juno'), note: 'She did not know what it was, which she says is the best kind. The shovel is yours.' },
        ],
        after: 'You have a shovel, and the ground here comes up in blocks. People have dug cellars, ponds, and one very ambitious hole.',
    },
    {
        id: 'brass', name: 'A name in brass', from: 'wren', begun: mark('q.brass'),
        lead: { do: 'Wren has something to tell you. Talk to her.', where: 'She walks the lane with a pack on her back, and sits by the old storehouse towards evening.', at: 'wren' },
        about: 'Wren says you were on the Lantern’s ledger before you had finished saying hello — your name, like everyone’s. She says the names are on a brass plate on the Lantern’s door, and that you need not take her word for it.',
        steps: [
            { id: 'read', do: 'Read the brass plate on the door of the Lantern.', where: 'The mast on the hill north-east of the lane — the tallest thing there is. Walk up; where the ground rises a metre, you hop it.',
                done: mark('lantern.read'), note: 'Your name is on it, and the brass around it is not new. Near the top one line has been filed away.' },
            { id: 'ask', do: 'Ask Wren whose name was filed off the plate.', where: 'Wren walks the lane by day and sits by the storehouse towards evening.', at: 'wren',
                done: mark('brass.asked'), note: 'She says brass wears. She also says to ask Hollis what he counts when he gets to the end of the lane.' },
        ],
        after: 'You are on a ledger nobody admits to keeping, next to a name somebody keeps removing. Hollis counts things. Start there.',
    },
    {
        id: 'lamp', name: 'The forty-first lamp', from: 'hollis', begun: mark('q.lamp'),
        lead: { do: 'Ask Hollis, the lamp keeper, what he counts.', where: 'He walks the lane from end to end all day, and sits on the first bench at night.', at: 'hollis' },
        about: 'There are forty lamps on the lane and Hollis counts forty-one: the last is the Lantern itself, dark for eleven winters. It was never lit with a pole — a small lantern was carried up the hill by hand, every evening. He would like to hold it once more.',
        steps: [
            { id: 'find', do: 'Find the lantern with a moon cut in its foot. Hollis thinks it is in the old storehouse.', where: 'The storehouse at the end of the lane is locked. Wren has carried its key for eleven winters, and gives it to people she has reason to like — carry her pack for her, bring her something sweet. Or pick the lock. Or use a shoulder.',
                done: (s) => s.bag.includes('lantern') || !!s.marks['lantern.known'], note: 'It was on a shelf by itself, under a cloth somebody had folded carefully.' },
            { id: 'show', do: 'Show the lantern to Hollis.', where: 'Hollis walks the lane from end to end all day, and sits on the first bench at night. If he cannot make it out, fill it with lamp oil and light it for him.', at: 'hollis',
                done: mark('lantern.known'), note: 'He knew it at once: the one they lit the big lamp from. He has asked you to go up and see why the big lamp went dark. He never could make himself look.' },
            { id: 'climb', do: 'Climb to the lamp room at the top of the Lantern and see why it went dark.', where: 'On the hill north-east of the lane. A strong arm gets up the mast; so does anyone wearing work gloves, by the service ladder — Wren sells gloves.',
                done: mark('lantern.climbed'), note: 'Where the lens should be there are four empty brackets, and the screws lying on the floor. Nothing broke. Somebody took their time.' },
            { id: 'tell', do: 'Tell Hollis what is missing from the lamp room.', where: 'On the lane, or on the first bench after dark.', at: 'hollis',
                done: mark('lamp.told'), note: '“Then it did not close like an eye. Somebody closed it.” Two people here own a screwdriver, he says: Juno has forty, and Wren has one.' },
        ],
        after: 'The Lantern did not fail. Its lens was taken out, carefully, by somebody with a screwdriver and time. Hollis has believed for eleven winters that it only wants oil.',
    },
    {
        id: 'count', name: 'Forty times apart', from: 'juno', begun: mark('q.count'),
        lead: { do: 'Ask Juno, the mechanic, about the machine under the field.', where: 'She keeps to the storehouse end of the lane, and walks out along it twice a day.', at: 'juno' },
        about: 'Juno hears a machine counting under the east field and has taken it apart forty times without learning what it counts. She wants a second opinion from the one thing nobody will go near for her: the stone in the crater. She has lent you an ear trumpet made from a funnel and a grudge.',
        steps: [
            { id: 'machine', do: 'Listen to the buried machine in the field.', where: 'East of the village, past the last fence: a grey casing half out of the ground. Put the ear trumpet to it — or trust your own ear, if you know old things.',
                done: mark('machine.heard'), note: 'A tick, a long gap, a tick. Slow as a clock winding down.' },
            { id: 'stone', do: 'Do the same to the stone in the crater.', where: 'West of the village, beyond the game trail, in the hills: a bowl of black glass. On a full-moon night a column of light stands over it.',
                done: mark('crater.touched'), note: 'The same beat as the machine — but every gap is a hair shorter than the last. And it is warm.' },
            { id: 'report', do: 'Tell Juno what the two of them are doing.', where: 'Juno keeps to the storehouse end of the lane, and walks out along it twice a day.', at: 'juno',
                done: mark('count.told'), note: 'One counts down and one counts up, on the same beat. Something is running out here and filling up there. She wants a piece of the stone.' },
            { id: 'iron', do: 'Bring Juno a piece of the stone: sky-iron, or a handful of the black glass.', where: 'In the crater. The glass lies all round the stone for the picking up; sky-iron has to be chipped off it, or sifted out with luck.', at: 'juno',
                done: mark('count.iron'), note: 'It was not smelted but grown, in rings, around a seat for a lens. It is a spare part for the Lantern — sent the night BEFORE the Quiet.' },
        ],
        after: 'The stone is a new lens for the Lantern, delivered two miles wide of the hill, a full day before the old lens was taken out. Something knew.',
    },
    {
        id: 'winters', name: 'Eleven winters', from: 'wren', begun: (s) => !!s.marks['q.winters'] || (!!s.marks['lamp.told'] && !!s.marks['count.iron']),
        about: 'The old lens was unscrewed and carried off. A new one was sent before that happened. Wren has one screwdriver, a pack that would hold a lens, eleven winters of refusing to sell Juno a lens-cloth — and a name she keeps filing off a brass plate.',
        steps: [
            { id: 'confront', do: 'Get Wren to tell you about the night of the Quiet.', where: 'She will not tell a stranger. Talk her round; or be someone she likes — carry her pack, bring her something sweet; or set the lantern down in front of her, lit. She says she never could lie in front of it.', at: 'wren',
                done: mark('wren.told'), note: 'The Lantern was reading the city in, name by name, and had got as far as the lane. She took the lens out with four turns of a screwdriver. The Kept are the people it had started on. And it has started on you.' },
            { id: 'stand', do: 'Hear the others out — then tell Hollis, Juno or Wren that you stand with them.', where: 'Hollis would light it and let it finish. Juno would wake it one notch and ask it. Wren would leave it dark. Each will say why, now that you know.',
                done: any('stand.light', 'stand.ask', 'stand.dark'), note: 'You have said where you stand. So has everyone else who came here: the journal shows how the village leans, and so, at night, does the hill.' },
        ],
        after: 'Three people have been arguing about one lamp for eleven winters, and now the village is arguing with them. The old lens is “somewhere wet, behind a door that only opens from the inside”. The rest waits for a full moon.',
    },
];

export function journalOf(sheet) {
    const out = [];
    for (const quest of QUESTS) {
        if (!quest.begun(sheet)) continue;
        let open = true;
        const steps = quest.steps.map((step) => { const done = open && step.done(sheet); if (!done) open = false; return { ...step, done }; });   // (a step counts once those before it do)
        const at = steps.findIndex(s => !s.done);
        if (at >= 0) steps[at].now = true;
        out.push({ quest, steps, now: at >= 0 ? steps[at] : null, done: at < 0 });
    }
    return out;
}
export function nextOf(sheet, now = Date.now()) {
    const all = journalOf(sheet), open = all.filter(j => !j.done);
    if (!open.length) {   // nothing in hand: whoever has something to ask of one — and when nobody has, nothing
        const unasked = QUESTS.filter(q => q.lead && !q.begun(sheet)), ready = unasked.find(q => opensOf(q.id, sheet, now));
        return ready ? { quest: null, step: ready.lead } : unasked.length ? { quest: null, step: WAIT } : null;   // (nobody ready to say more yet: one lives here meanwhile)
    }
    const best = open.sort((a, b) => b.steps.filter(s => s.done).length / b.steps.length - a.steps.filter(s => s.done).length / a.steps.length)[0];
    return { quest: best.quest, step: best.now };
}
export function changesOf(before, after) {
    const was = new Map((before ? journalOf(before) : []).map(j => [j.quest.id, j])), out = [];
    for (const j of journalOf(after)) {
        const old = was.get(j.quest.id);
        if (!old) { out.push({ kind: 'begun', quest: j.quest, step: j.now }); continue; }
        if (j.done && !old.done) out.push({ kind: 'done', quest: j.quest });
        else if (j.now && old.now && j.now.id !== old.now.id) out.push({ kind: 'step', quest: j.quest, step: j.now });
    }
    return out;
}
export function wantsOf(sheet, npcId, now = Date.now()) {
    const next = nextOf(sheet, now);
    if (next && !next.quest && next.step.at === npcId) return true;   // (the one to talk to next, when nothing is in hand — not everybody at once)
    return journalOf(sheet).some(j => j.now?.at === npcId) || (!!sheet.marks['wren.told'] && !standOf(sheet));
}
