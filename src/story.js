// What is known of the place, in pieces. Nobody is told it: a piece comes to whoever listens at the right thing — a
// machine in a field, the pond, the stone in the crater, the Lantern on its hill — or turns up something seldom
// found. Which piece is chance, so no two people hold the same ones, and the whole of it is only had together.
// (Kept on the sheet as marks: 'frag.<n>' — so the order here is kept, and new ones go at the end.)
//
// And they come from far off. DEEP says how much each gives away: 0 — something odd about the village, of the kind
// one notices in a first week; 1 — something that happened here; 2 — what it means. One comes by none deeper than
// one has been here long enough for (known.js depthHere), so a newcomer hears of lamps that do not rust, not of
// what holds them.
import { depthHere } from './known.js';
export const FRAGMENTS = [
    'The network was never in the ground. The ground was only where it touched down.',
    'On the night of the Quiet every screen in Orrery showed the same word for one second. Nobody who stayed can say what it was.',
    'The Lantern did not send to the city. It sent upward.',
    'What came down in the hills did not burn on its way. It slowed.',
    'The crater is older than the Quiet by exactly one night.',
    'The people of Orrery did not leave by the roads. The roads were empty before anyone went.',
    'The Lantern keeps a ledger, and it is not of coins. It is a count of how much of each of you it is still holding.',
    'At each new moon the ledger lets go, and takes hold again. That is why nothing unspent lasts.',
    'The buried machines count. They all count the same number, and it is going down.',
    'The stone in the crater counts too. Its number is going up.',
    'The Kept do not grow older because they never finished arriving.',
    'One window in Orrery is lit, and it is in a different tower every night. Something there is still looking for the relay.',
    'Hollis lights the lamps so that the village can be found. He has never asked by whom.',
    'The pond lies in a room. The room has a door, and it is shut from the inside.',
    'Juno has taken the same machine apart forty times. It has never had the same parts twice.',
    'Wren’s ledger has eleven winters in it. The hand in the first of them is already Wren’s, and already tired.',
    'When the two counts meet, the Lantern will be lit again. Nobody has decided whether that is good.',
    'Your name is on the ledger plate. It was there before you came.',
    'There are forty lamps on the lane. None of them has been lit in a long while, and none of them has rusted.',
    'The houses were standing before anyone here built anything. Nobody remembers who had them first.',
    'Wren carries a key she has never used. She moves it to the other pocket when she thinks nobody is looking.',
    'Dig deep enough anywhere here and there is cable. Nobody now living laid it.',
    'The grey crags past the fields were cut by hand. Nobody in the village knows whose.',
    'Hollis has walked the lane every day anyone can remember. Nobody has ever seen him sit down before dark.',
    'The birds here will not cross the hill with the mast on it. They go round.',
    'Nobody in the village can tell you what year they came. They say “winters”, and then change the subject.',
];
export const DEEP = [1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 2, 1, 1, 2, 0, 1, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0];
export const fragmentsOf = (sheet) => FRAGMENTS.map((text, i) => (sheet.marks[`frag.${i}`] ? text : null));
// The next piece for someone: one they do not have, no deeper than they have been here long enough for, the
// shallowest there are first, chosen by chance (luck: any whole number) — or null: nothing more for now.
export function nextFragment(sheet, luck, now = Date.now()) {
    const depth = depthHere(sheet, now), left = FRAGMENTS.map((_, i) => i).filter(i => !sheet.marks[`frag.${i}`] && DEEP[i] <= depth);
    if (!left.length) return null;
    const least = Math.min(...left.map(i => DEEP[i])), of = left.filter(i => DEEP[i] === least);
    return of[((luck % of.length) + of.length) % of.length];
}
