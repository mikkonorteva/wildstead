// THE FORTY-FIRST LAMP — the first season (season.js). The village as it is, and a dark Lantern on the hill; Act One
// (quests.js) is its story. The world wakes when Wren has told someone what the Lantern was doing (the end of Act
// One: the stairs down, the lines of light, the Hollow abroad); someone is through when they have been to the bottom
// of the Deep and taken what was there.
import { DEEP } from '../deep.js';

const WEEK = 7 * 86400000;
export default {
    id: 'lantern',
    name: 'The forty-first lamp',
    start: Date.UTC(2026, 10, 30),  // (its first round: from when the world began again — register.js WORLD 2)
    longest: 8 * WEEK,              // a round goes on no longer than this, whether anyone gets through or not
    grace: 86400000,                // and after the first is through, a day for everyone else before it ends
    woke: (data) => !!data?.sheet?.marks?.['wren.told'],
    finale: (data) => Array.isArray(data?.deep?.opened) && data.deep.opened.includes(`${DEEP.floors}:prize`),
    keepsakes: ['lantern', 'storekey', 'earhorn'],   // (what is the round's own: kept, when it ends, as something to remember it by — not yet)
};
