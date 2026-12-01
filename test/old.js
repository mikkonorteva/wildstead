// Someone who has been in the village a long time — so that what keeps its distance from a newcomer (known.js)
// is not in the way of a test that is about something else. known: also met the three long ago, and has done
// each of them the errand they ask of anyone.
import { blank } from '../src/sheet.js';
export function old(known = true) {
    const s = blank();
    s.done['here.since'] = 1;
    if (known) for (const id of ['wren', 'hollis', 'juno']) { s.folk[id] = { met: 1, liking: 0 }; s.marks[`settle.${id}`] = true; }
    return s;
}
