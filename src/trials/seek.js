// HIDE AND SEEK: six children, twelve things to hide in, and each who is found says where the next one is — in a riddle.
// Look in the wrong place too often and they all hide again, somewhere else. When the six are found there is still
// somebody giggling. Rules only (seekview.js draws it). Places are metres from the middle, z to the south.
export const KIDS = ['Pip', 'Wick', 'Nell', 'Bo', 'Tansy', 'Moss'];
export const PLACES = [
    { id: 'clock', name: 'A long-case clock', at: [-9.5, -7.5], says: 'has two hands, and has never clapped' },
    { id: 'table', name: 'A table', at: [-3.4, -8.6], says: 'has four legs, and has never been anywhere' },
    { id: 'jar', name: 'A very large jar', at: [3.2, -8], says: 'has a neck, and no head' },
    { id: 'corn', name: 'A stack of corn', at: [9.4, -7], says: 'is all ears, and has not heard a word' },
    { id: 'rake', name: 'A harrow', at: [-11, -1.2], says: 'has thirty teeth, and has never had breakfast' },
    { id: 'bed', name: 'A flower bed', at: [-5, -2.4], says: 'is a bed, and nobody has ever slept in it' },
    { id: 'boot', name: 'A giant boot', at: [5.4, -2], says: 'has a tongue, and could not tell you a thing' },
    { id: 'potatoes', name: 'A heap of potatoes', at: [11, -0.6], says: 'is full of eyes, and has not seen me' },
    { id: 'log', name: 'A hollow log', at: [-9.6, 5], says: 'has a bark, and has never bitten' },
    { id: 'umbrella', name: 'An umbrella', at: [-3.6, 4], says: 'only goes up when something else comes down' },
    { id: 'boat', name: 'A boat, upside down', at: [4, 4.6], says: 'has a bow, and not one arrow' },
    { id: 'hole', name: 'A hole', at: [10, 5.4], says: 'gets bigger the more is taken out of it' },
];
export const POST = [0.4, 0.6], MISSES = 3;
export function deal(random) { const o = PLACES.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { order: o.slice(0, KIDS.length), found: 0, misses: 0, done: false }; }
export const riddle = (s) => (s.found < KIDS.length ? PLACES[s.order[s.found]].says : null);
// One looks there → { s, what: 'child' | 'empty' | 'nobody' | 'hide' (once too often: they all hide again) }
export function look(s, place, random) {
    if (s.found >= KIDS.length) return { s, what: 'nobody' };
    if (s.order[s.found] === place) return { s: { ...s, found: s.found + 1 }, what: 'child' };
    if (s.order.slice(0, s.found).includes(place)) return { s, what: 'empty' };
    if (s.misses + 1 > MISSES) return { s: deal(random), what: 'hide' };
    return { s: { ...s, misses: s.misses + 1 }, what: 'nobody' };
}
export const lookBehind = (s) => (s.found === KIDS.length ? { ...s, done: true } : s);
