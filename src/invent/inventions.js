// INVENTIONS (Mikko 27.12.2026: "crafting olisi hyvä jos sille keksii suurempaa käyttöä"). Some islands have one odd
// thing each, that is to be had nowhere else. Put together with something ordinary on the workbench at home, it makes
// a thing with a use in a fight, a use on some island one has been on already, and a use at home. No list of what goes
// with what: one tries, and the notebook on the bench keeps what worked — and hints at what might.
// Rules and words only; what a fight does with them is gadgets.js, what is seen is benchview.js and secretsview.js.
//
//   ODD, MADE, NAMES        the things themselves (things.js puts them among the others)
//   mix(have, a, b)         have(id) → how many one carries → { id, takes: { thing: n } } | { says } | null: neither of them is odd
//   hintFor(id)             what one thinks, having put it on the bench alone
//   owed(marks, have)       the odd things of islands that are done, which one has neither got nor made anything of
//   notebook(marks, have)   → [{ id, name, known, text, where }]
export const ODD = {
    'odd.coat': { name: 'A scarecrow’s coat', note: 'Tweed, straw in both sleeves. It has been worn by nobody for a long time, and it has kept the shape of him.', from: 'trial.crows', island: 'The Scarecrows', got: 'On the fourth pole somebody has left a coat for you.' },
    'odd.fog': { name: 'A jar of fog', note: 'You held the jar up and it went in by itself. Now and then it leans against the glass.', from: 'trial.fog', island: 'The Fog', got: 'A little of the fog has stayed in an empty jar. You put it in your bag.' },
    'odd.spring': { name: 'A goat’s spring', note: 'A steel spring, as long as a hand. The goat had it under one hoof, and seems to think you need it more.', from: 'trial.goat', island: 'The Goat', got: 'On the lawn lies a spring, still warm from a hoof. You put it in your bag.' },
};
export const MADE = {
    'inv.scarecrow': { name: 'A folding scarecrow', of: 'odd.coat', with: { tag: 'wood', n: 2 }, note: 'Two sticks, a coat and a hat it seems to have brought itself. In a fight they go for it before they go for you.',
        said: 'Two sticks for the bones, and it stands up. It is a very good likeness. Of whom, I could not say.', hint: 'A coat, and nobody in it. It wants bones: a couple of good sticks.',
        does: 'In a fight: they go for it first. Also good for company.', where: 'The Years', place: 'On The Years there is a door for two persons.' },
    'inv.fog': { name: 'Fog on a ring', of: 'odd.fog', with: { tag: 'scrap', n: 1 }, note: 'Pull the ring, and nobody sees you until it has blown over. You do not see much of them either.',
        said: 'A bit of scrap makes a ring, and the ring makes a lid. The fog goes quiet when it sees it.', hint: 'It would be out of the jar in a moment, if the lid had something to pull. A bit of scrap, bent into a ring.',
        does: 'In a fight: nobody finds you in it. Pull the ring where something is looking.', where: 'The Pond', place: 'On The Pond there is a box that does not like to be alone with you. It is being watched.' },
    'inv.boots': { name: 'Spring boots', of: 'odd.spring', with: { id: 'gloves', n: 1 }, note: 'They are a pair of work gloves. You wear them on your feet. It is better not to think about it.',
        said: 'Gloves, spring, feet. They are boots now, and I would rather nobody asked.', hint: 'It wants something to push against and something to hold on with. Work gloves, perhaps. Wren sells them.',
        does: 'In a fight: over walls, over them, out of a corner. Anywhere else: up.', where: 'The Shade', place: 'On The Shade there is a pillar that says it is not worth the climb.' },
};
export const ALL = Object.keys(MADE);
const madeOf = (odd) => ALL.find(id => MADE[id].of === odd);
const SILLY = {
    'odd.coat|food': 'Straw, tweed and lunch. No.', 'odd.coat|tool': 'He would only lose it.', 'odd.coat|weapon': 'I am not arming a coat.', 'odd.coat|fibre': 'More straw? It has all the straw it needs.', 'odd.coat|worn': 'One coat at a time.',
    'odd.fog|food': 'Now it is damp food.', 'odd.fog|weapon': 'I would only miss in a new way.', 'odd.fog|light': 'A light in a fog in a jar. It would look lovely. It would do nothing.', 'odd.fog|worn': 'I would never find them again.', 'odd.fog|fuel': 'It does not burn. It looks hurt that I tried.',
    'odd.spring|food': 'It bounces. It is still not better food.', 'odd.spring|wood': 'A stick that jumps. I have been hit by one of those.', 'odd.spring|weapon': 'It would go off. In every direction.', 'odd.spring|scrap': 'Two bits of metal. The goat had already thought of that.', 'odd.spring|fish': 'It did that by itself, when it was alive.',
};
const NOTHING = ['They look at each other. Nothing happens.', 'I turn it round and try again. No.', 'It nearly fits. That is the worst kind.', 'Somebody cleverer would see it at once. Or see that there is nothing to see.'];
let turn = 0;
export const odd = (id) => !!ODD[id] || !!MADE[id];
export function mix(have, a, b, tagsOf = () => []) {
    if (!odd(a) && !odd(b)) return null;
    if (ODD[a] && ODD[b]) return { says: a === 'odd.coat' || b === 'odd.coat' ? 'He would jump, or vanish. Either way I should have to explain it.' : 'A fog with a spring in it is a cloud, and I have nowhere to keep one.' };
    if (MADE[a] || MADE[b]) return { says: 'It is finished. I know when to stop. I have just learnt it.' };
    const [o, x] = ODD[a] ? [a, b] : [b, a], id = madeOf(o), want = MADE[id].with, tags = tagsOf(x);
    if (want.id ? want.id === x : tags.includes(want.tag)) return have(x) >= want.n ? { id, takes: { [o]: 1, [x]: want.n } } : { says: `That is it. But I would need ${want.n === 2 ? 'two' : want.n} of them.` };
    for (const t of tags) if (SILLY[`${o}|${t}`]) return { says: SILLY[`${o}|${t}`] };
    return { says: NOTHING[turn++ % NOTHING.length] };
}
export const hintFor = (id) => (ODD[id] ? MADE[madeOf(id)].hint : MADE[id] ? 'It is finished. It only wants an occasion.' : 'An ordinary thing on a bench. It wants something odd beside it.');
export const owed = (marks, have) => Object.keys(ODD).filter(o => marks[ODD[o].from] && !marks['made.' + madeOf(o).slice(4)] && !have(o) && !have(madeOf(o)));
export function notebook(marks, have) {
    return ALL.map((id) => {
        const m = MADE[id], known = !!marks['made.' + id.slice(4)] || !!have(id), o = ODD[m.of];
        return { id, name: known ? m.name : '· · ·', known, text: known ? m.does : have(m.of) ? m.hint : `A page with a drawing of something from ${o.island}, and a question mark.`, where: known ? (marks['sec.' + id.slice(4)] ? `${m.where}: done.` : m.place) : null };
    });
}
