// THE SOUP: eight things on a table and a pot. Four of them make the soup, each at its own time; the grandmother tastes, and
// says how many were right, and how many were right but not then. Eight spoonfuls, and she wants another soup.
// Rules only (soupview.js draws it).
export const THINGS = [
    { id: 'onion', name: 'An onion', word: 'Onion', color: '#c98f4a', look: 'An onion. It is already crying.' },
    { id: 'carrot', name: 'A carrot', word: 'Carrot', color: '#e07a34', look: 'A carrot, pulled up this morning. By whom, it does not say.' },
    { id: 'bone', name: 'A bone', word: 'Bone', color: '#e6dcc4', look: 'A bone, very clean. From something with a great many like it.' },
    { id: 'salt', name: 'A bag of salt', word: 'Salt', color: '#9fc4d8', look: 'Salt. “From the bottom of our sea,” says the bag.' },
    { id: 'button', name: 'A button', word: 'Button', color: '#b0566a', look: 'A button off a coat. I am missing one like it.' },
    { id: 'candle', name: 'A candle end', word: 'Candle', color: '#f0d27a', look: 'A candle end. Somebody blew it out just now.' },
    { id: 'letter', name: 'A letter', word: 'Letter', color: '#f4ecd8', look: 'A letter, not opened. It is too thin to be good news.' },
    { id: 'rain', name: 'A jug of rain', word: 'Rain', color: '#5f93b8', look: 'A jug of rain. The label has a date on it, and it is next week’s.' },
];
export const LONG = 4, TRIES = 8;
export function deal(random) { const all = THINGS.map((_, i) => i); for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } return { secret: all.slice(0, LONG), pot: [], tried: [], done: false }; }
export const judge = (secret, pot) => { const just = pot.filter((q, i) => secret[i] === q).length; return { just, other: pot.filter(q => secret.includes(q)).length - just }; };
export const whyNot = (s, i) => (s.done ? 'She has had enough.' : s.pot.includes(i) ? 'That is in the pot already.' : s.pot.length >= LONG ? 'The pot is full.' : null);
export const fish = (s) => ({ ...s, pot: [] });   // (what is in it so far, out again)
// One thing more in the pot → { s, tasted: null | { just, other }, what: 'in' | 'right' | 'wrong' | 'over' }
export function put(s, i, random = Math.random) {
    if (whyNot(s, i)) return { s, tasted: null, what: 'no' };
    const pot = [...s.pot, i]; if (pot.length < LONG) return { s: { ...s, pot }, tasted: null, what: 'in' };
    const tasted = judge(s.secret, pot), tried = [...s.tried, { pot, ...tasted }];
    if (tasted.just === LONG) return { s: { ...s, pot: [], tried, done: true }, tasted, what: 'right' };
    if (tried.length >= TRIES) return { s: deal(random), tasted, what: 'over' };
    return { s: { ...s, pot: [], tried }, tasted, what: 'wrong' };
}
const N = ['None', 'One', 'Two', 'Three', 'Four'];
export function said({ just, other }) {
    if (just === LONG) return 'That is it. That is the one.';
    if (!just && !other) return 'None of that belongs in a soup, dear. That is quite useful to know.';
    const a = just ? `${N[just]} ${just === 1 ? 'is' : 'are'} just right.` : 'Nothing is just right.', b = other ? `${N[other]} ${other === 1 ? 'belongs' : 'belong'} in it, but not then.` : 'The rest does not belong in it.';
    return `${a} ${b}`;
}
