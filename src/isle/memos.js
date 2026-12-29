// WHAT THE COMPANY WRITES DOWN (Mikko 29.12.2026: "puzzleissa pitäisi olla ehkä joku creepy company vihje aina kun
// läpäisee"): a puzzle is solved, there is the feast, and one of the bits of paper that come down has something typed on it.
// Nobody on the islands says a word about it, and nor does the game. Rules only (memoview.js lets it fall).
//
//   memoOf(mark)            → what was seen of one there, or null: not a puzzle
//   memoFor(mark, marks)    → { n, seen, more } — n: which of one's puzzles it is; more: what is added at some of them
//   fileOf(id)              → the number on one's file: always the same one ('3107')
// A new puzzle: one line here (test/memos.test.js asks for it). It is about what one has just done there, it is polite, it
// says less than it knows — and never that one is somebody special: they write to everybody.
const SEEN = {
    'cur.pond': 'We put the ice out in July, to see whether anybody would ask. You went across it without a word.',
    'cur.scales': 'The goose is one of ours. While you were weighing it, it was weighing you.',
    'cur.sizes': 'You have been returned to your usual size, as near as we can tell. Please do not measure yourself.',
    'cur.shade': 'You kept to the shade the whole way. We could see you perfectly well.',
    'cur.heads': 'The third head votes with us. It always has.',
    'cur.years': 'You were away for eleven minutes. Your clock at home will say something else. We have seen to the clock.',
    'pat.twin': 'One of the two of you was let go again. We are nearly sure that it was the right one.',
    'pat.echo': 'The ones who held the gates for you are still in there. They have asked after you.',
    'pat.door': 'Most people try the handle. You knocked, and then you waited to be told. That is very good.',
    'code.garden': 'Clean work. It is running on another island now. There are no plants on that one.',
    'code.numbers': 'You have understood the numbers. One of them is you.',
    'trial.crows': 'The fifth pole has been measured again. It still fits.',
    'trial.seek': 'While you were looking for the six of them, we had the rest of the island to ourselves. Thank you. We needed about that long.',
    'trial.rings': 'Well flown. Ours fly a little higher. You will not have noticed them.',
    'trial.lantern': 'Thank you for the light. We can see your window from here now.',
    'trial.sheep': 'Six of them went in by themselves, once they had been shown where. It is nearly always six. We are obliged to you for the demonstration.',
    'trial.egg': 'It is not an egg. Thank you for being so careful with it.',
    'trial.soup': 'You knew which drawer the spoons were in. We had moved them.',
    'trial.letters': 'Five delivered. The sixth house has been ready since Thursday.',
    'trial.goat': 'The goat writes to us once a week. It has nothing against you.',
    'trial.bees': 'They were shown a house, and they went in, and not one of them asked for a key. That is how it is done.',
    'trial.fog': 'You found all the bells. We only hung up four.',
    'trial.fish': 'The anvil was entered in your name. We thought that you would like to win.',
    'two.piano': 'One of you pulled a little harder than the other. We have written down which.',
    'two.dark': 'You held the light for one another, all the way over. We shall have to put you on different islands.',
    'two.wall': 'You told each other what you saw. We would rather that you did not.',
    'two.bell': 'Everybody within ten miles heard it. We were a good deal nearer.',
};
const MORE = {
    1: 'The company has noticed you.', 3: 'Your file has been moved to the other cabinet.', 5: 'There is no need to look round.', 8: 'You have begun to look round. That is quite all right.',
    11: 'We have not told your neighbours.', 14: 'Somebody else had this number before you.', 17: 'You sleep on your left side now. It used to be the right.', 20: 'You are doing just as well as the others did.', 24: 'Nearly ready.',
    27: 'Nothing more will be asked of you. Please stay at home.',
};
export const MEMOS = Object.keys(SEEN);
export const memoOf = (mark) => (Object.hasOwn(SEEN, mark) ? SEEN[mark] : null);
export function memoFor(mark, marks) {
    const seen = memoOf(mark); if (!seen) return null;
    const n = MEMOS.filter(m => m === mark || marks?.[m] === true).length;
    return { n, seen, more: MORE[n] ?? null };
}
export function fileOf(id) { let h = 2166136261; for (const c of String(id ?? '')) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return String(1000 + h % 9000); }
