// THE LETTERS: six houses with nothing on their doors, and six letters, of which one has no name on it. What is written on
// the backs of them, what stands in the yards and what three people let fall says whose is which — once.
// Rules only (lettersview.js draws it).
export const HOUSES = [
    { door: 'red', smoke: true, yard: 'boat', look: 'A red door, smoke from the chimney, and a boat in the yard that has not been to sea for years.' },
    { door: 'blue', smoke: true, yard: 'washing', look: 'A blue door, a fire going, and the washing out: two of everything.' },
    { door: 'green', smoke: false, yard: 'telescope', look: 'A green door. No fire, the curtains drawn in the middle of the day, and a telescope in the yard.' },
    { door: 'blue', smoke: true, yard: 'cabbages', look: 'A blue door, smoke from the chimney, and cabbages in very straight rows.' },
    { door: 'red', smoke: false, yard: 'piano', look: 'A red door. No fire. There is a piano in the yard, with a cloth over it, and the grass worn away in front of it.' },
    { door: 'green', smoke: false, yard: 'coat', look: 'A green door, no fire, no curtains. One coat on the line. It is my size.' },
];
export const LETTERS = [
    { id: 'ida', to: 'Ida Marrow', back: 'IDA MARROW. On the back: “I can see your fire from here. I am still not speaking to you.”' },
    { id: 'lark', to: 'Misses Lark', back: 'BOTH MISSES LARK. On the back: “One each. Do not fight.”' },
    { id: 'penny', to: 'Tobias Penny', back: 'TOBIAS PENNY. On the back: “Do not knock before dark. He is up all night, looking.”' },
    { id: 'quill', to: 'Mrs Quill', back: 'MRS QUILL. On the back: “With regard to your complaint about the noise next door.”' },
    { id: 'fenn', to: 'Old Fenn', back: 'OLD FENN. On the back: “Keep warm. You never do.”' },
    { id: 'none', to: 'No name', back: 'There is no name on this one. On the back: “Nobody lives there. Not yet.”' },
];
export const PEOPLE = [
    { id: 'angler', name: 'Somebody fishing', says: 'Ida and Old Fenn painted their doors out of the same pot. Then they fell out. Now there is as much village between them as there could be.' },
    { id: 'child', name: 'A child', says: 'Mrs Quill says if she hears that piano once more she will chop it up. She only has to lean over the fence.' },
    { id: 'sweeper', name: 'Somebody sweeping', says: 'Penny? Asleep. The Larks? Which one? … And nobody has gone in or out of a cold house with a green door for as long as I have swept here. Except the one with the glass, at night.' },
];
const beside = (h, thing) => [HOUSES[h - 1], HOUSES[h + 1]].some(o => o?.yard === thing);
// what is said, as it can be checked: where[letter] = house
export const CLUES = [
    (w) => HOUSES[w.ida].smoke, (w) => HOUSES[w.lark].yard === 'washing', (w) => HOUSES[w.penny].yard === 'telescope', (w) => beside(w.quill, 'piano'), (w) => !HOUSES[w.fenn].smoke,
    (w) => !HOUSES[w.none].smoke, (w) => HOUSES[w.ida].door === HOUSES[w.fenn].door, (w) => HOUSES[w.none].door === 'green',
];
export const right = (where) => LETTERS.every(l => where[l.id] !== undefined) && CLUES.every(c => c(where));
export function answers() {   // (every way of giving six letters to six houses that all of it holds of)
    const out = []; (function go(w, i) { if (i === LETTERS.length) { if (right(w)) out.push(w); return; } for (let h = 0; h < HOUSES.length; h++) if (!Object.values(w).includes(h)) go({ ...w, [LETTERS[i].id]: h }, i + 1); })({}, 0); return out;
}
