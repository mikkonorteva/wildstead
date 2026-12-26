// Two puzzles that are solved by writing a program (Mikko 26.12.2026: "Voisi olla myös jotain tietokonepuzzleja joissa
// pitää ihan oikeaa koodia käyttämällä tehdä jotain"). Real code (script.js). The function for the Numbers
// has to do for every message; the Gardener's mornings can be done one at a time, each by a program of its own, or all
// of them by one (Mikko 26.12.2026: "eikö riitä että läpäisen jokaisen erikseen").
//
//   THE GARDENER   a small machine with a watering can. It does what the program says, and nothing else; the garden is
//                  laid out anew on each of four mornings, and what is done stays done. Three gardens: a row, a bed, a maze.
//   THE NUMBERS    a station that sends messages nobody can read. One writes the function that reads them. Three
//                  ways they are sent, and nobody says which: there are two examples of each.
//
//   GARDENS  [{ name, text, start, mornings: [{ rows, at, way }] }]   rows: # hedge, o a dry flower
//   gardener(morning)  → { at, way, dry, left, world, … }: the machine, and what a program can ask of it
//   SENT  [{ text, start, right: fn, messages: [[sent, meant]] }] · heard(text, i) → { ok, lines, wrong } all of them read
// Rules only: codeview.js draws them.
import { program, drain, say, Fault } from './script.js';

export const N = 11, WAYS = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // north, east, south, west
const blank = () => Array.from({ length: N }, () => Array(N).fill('#'));
const done = (g) => g.map(r => r.join(''));
const seeded = (s) => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
const row = (flowers) => { const g = blank(), x = Math.floor((N - flowers.length) / 2); [...flowers].forEach((c, i) => { g[5][x + i] = c; }); return { rows: done(g), at: [x, 5], way: 1 }; };
const bed = (w, h, seed) => { const g = blank(), x = Math.floor((N - w) / 2), z = Math.floor((N - h) / 2), r = seeded(seed); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g[z + j][x + i] = r() < 0.32 ? 'o' : '.'; g[z + h - 1][x] = '.'; g[z][x + w - 1] = g[z + h - 1][x + w - 1] = 'o'; return { rows: done(g), at: [x, z + h - 1], way: 0 }; };
function maze(seed) {
    const g = blank(), r = seeded(seed), far = new Map([['1,9', 0]]), go = [[1, 9]]; g[9][1] = '.';
    while (go.length) { const [x, z] = go.at(-1), next = WAYS.map(([a, b]) => [x + a * 2, z + b * 2, x + a, z + b]).filter(([a, b]) => a > 0 && b > 0 && a < N && b < N && g[b][a] === '#'); if (!next.length) { go.pop(); continue; } const [a, b, c, d] = next[Math.floor(r() * next.length)]; g[b][a] = g[d][c] = '.'; far.set(a + ',' + b, go.length); go.push([a, b]); }
    const [end] = [...far].sort((a, b) => b[1] - a[1])[0], [x, z] = end.split(',').map(Number); g[z][x] = 'o';
    return { rows: done(g), at: [1, 9], way: 0 };
}
export const COMMANDS = [['forward()', 'one square on'], ['left()', 'turn left'], ['right()', 'turn right'], ['water()', 'water the flower it stands on'], ['wall()', 'true if there is a hedge ahead'], ['dry()', 'true if it stands on a dry flower'], ['if (…) { }', 'do this if it is true'], ['while (…) { }', 'do this for as long as it is true'], ['!', 'not: !wall() if there is no hedge'], ['print(…)', 'write something here']];
export const GARDENS = [
    { name: 'the row', text: 'Water every dry flower, on four mornings. Each morning the flowers are somewhere else. A morning that is done stays done: write a new program for the next one — or one so clever that it does for them all.',
        start: '// This waters one flower, some mornings.\nforward();\nif (dry()) {\n  water();\n}\n', mornings: ['.o.oo', '.oo.o.o.o', '...o', '.o....ooo.o'].map(row) },
    { name: 'the bed', text: 'Now a whole bed, and four mornings again: wide or narrow, long or short. The machine always begins in the lower left corner, looking up.',
        start: '// Up to the end — and then?\nwhile (!wall()) {\n  forward();\n  if (dry()) water();\n}\n', mornings: [bed(4, 5, 3), bed(7, 4, 11), bed(3, 7, 8), bed(8, 9, 5)] },
    { name: 'the maze', text: 'Somebody has let the hedges grow. There is one dry flower, a long way in, and on each of the four mornings a different way to it.',
        start: '// One flower. Somewhere.\nwhile (!dry()) {\n  forward();\n}\nwater();\n', mornings: [maze(21), maze(4), maze(77), maze(130)] },
];
export const MOVES = 900;   // how much it does in a morning before its battery is flat
export function gardener(m) {
    const g = { at: [...m.at], way: m.way, dry: new Set(), moves: 0, said: [], did: null }; let tank;
    m.rows.forEach((r, z) => [...r].forEach((c, x) => { if (c === 'o') g.dry.add(x + ',' + z); })); tank = g.dry.size;
    const ahead = () => [g.at[0] + WAYS[g.way][0], g.at[1] + WAYS[g.way][1]], hedge = ([x, z]) => (m.rows[z]?.[x] ?? '#') === '#';
    const act = (name, fn) => { const f = () => { if (++g.moves > MOVES) throw new Fault('Its battery is flat. It has been going round and round.'); g.did = name; fn(); }; f.acts = true; f.called = name; return f; };
    g.world = {
        forward: act('forward', () => { const to = ahead(); if (hedge(to)) { g.did = 'bump'; throw new Fault('It has driven into the hedge.'); } g.at = to; }),
        left: act('left', () => { g.way = (g.way + 3) % 4; }), right: act('right', () => { g.way = (g.way + 1) % 4; }),
        water: act('water', () => { if (!g.dry.delete(g.at + '')) { g.did = 'spill'; throw new Fault('There was no dry flower there. The can holds just enough for the flowers, and now it does not.'); } }),
        wall: () => hedge(ahead()), dry: () => g.dry.has(g.at + ''),
        print: (...a) => { if (g.said.length < 200) g.said.push(a.map(v => say(v)).join(' ')); },
    };
    g.done = () => g.dry.size === 0; g.tank = tank;
    return g;
}
// A morning gone through at once: null, or what went wrong.
export function morning(text, m) {
    const g = gardener(m);
    try { for (const _ of program(text, g.world).run()) if (g.done()) return null; } catch (e) { if (e instanceof Fault) return e; throw e; }
    return g.done() ? null : new Fault(left(g));
}
export const left = (g) => (g.dry.size === g.tank ? 'The program is over, and nothing has been watered.' : `The program is over, and ${g.dry.size === 1 ? 'one flower is' : `${g.dry.size} flowers are`} still dry.`);

// ---------- the Numbers ----------
const back = (s) => [...s].reverse().join('');
const added = (s, by) => [by, ...[...s].map(c => (c === ' ' ? 0 : c.charCodeAt(0) - 64) + by)];
// three times over, and in every one of them something else has gone wrong
function thrice(s, seed) {
    const r = seeded(seed), out = [[...s], [...s], [...s]];
    for (let i = 0; i < s.length; i++) if (r() < 0.62) { const k = Math.floor(r() * 3); let c; do c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(r() * 26)]; while (c === s[i]); out[k][i] = c; }
    return out.map(o => o.join(''));
}
const sent = (list, by) => list.map((s, i) => [by(s, i), s]);
export const SENT = [
    { text: 'The first band. A message is a piece of text.', start: 'function read(message) {\n  return message;\n}\n', messages: sent(['WELCOME HOME', 'THE FERRY IS CANCELLED', 'IT WAS CANCELLED BEFORE IT WAS BUILT', 'PLEASE SMILE AT THE GULLS', 'THE GULLS ARE COUNTING', 'HAVE A FRESH START'], back) },
    { text: 'The second band. A message is a list of numbers. A is the first letter of twenty-six.', start: 'function read(message) {\n  let text = \'\';\n  for (const n of message) {\n    text += n + \' \';\n  }\n  return text;\n}\n', messages: sent(['GOOD MORNING', 'ALL ISLANDS REPORT', 'ISLAND NINE HAS STOPPED ASKING', 'ISLAND TWELVE HAS STARTED', 'MOVE HER TO A LARGER ISLAND', 'TELL THEM SHE WON IT'], (s, i) => added(s, [3, 11, 7, 40, 0, 19][i])) },
    { text: 'The third band, and a storm in it. Each message comes three times over: a list of three texts.', start: 'function read(message) {\n  const [a, b, c] = message;\n  return a;\n}\n', messages: sent(['CAN YOU HEAR THIS', 'NOBODY READS THESE', 'THERE IS NO MAINLAND TO ROW TO', 'WE ONLY WANT TO KNOW HOW TO BEGIN AGAIN', 'SOMEBODY ON THE BEACH HAS LEARNT TO READ US', 'GOOD MORNING TO YOU'], (s, i) => thrice(s, 71 + i * 37)) },
];
export const SHOWN = 2;   // of the messages, so many with what was meant by them
// All of a band read by the function in `text`: { ok, read: [what it made of each, so far], wrong: which, fault }
export function heard(text, band, print = () => {}) {
    const read = [];
    try {
        const p = program(text, { print }); drain(p.run());
        if (!p.has('read')) return { ok: false, read, fault: new Fault('There should be a function called read, that is given a message and returns what it says.') };
        for (const [i, [msg, meant]] of SENT[band].messages.entries()) {
            const got = drain(p.call('read', [Array.isArray(msg) ? [...msg] : msg])); read.push(got);
            if (typeof got !== 'string') return { ok: false, read, wrong: i, fault: new Fault(got === undefined ? 'read did not return anything.' : `read returned ${say(got, 1)}. It should be a piece of text.`) };
            if (got.trimEnd() !== meant) return { ok: false, read, wrong: i };
        }
    } catch (e) { if (e instanceof Fault) return { ok: false, read, wrong: read.length, fault: e }; throw e; }
    return { ok: true, read };
}
