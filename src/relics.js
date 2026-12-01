// What is collected, and what it adds up to: the SIGNS cut into old things, the RECORDS — what is left of the world
// before, in the ground and in memory cores —, and the INSCRIPTIONS: rows of signs on things in the village, which
// can be read once every sign in them is known. Words and rules only (character.js shows the archive).
//
// WHAT IT ALL MEANS (the truth of the place; nobody is told it — it is put together from these):
//   Orrery was not only a city. It was the Orrery Array: the world's attempt to count a whole civilisation at
//   once, every person, all the way down — a measurement at the scale where measuring a thing changes it. The
//   geometry of its lens was not invented. It was copied off carved stones found at the site, nine thousand years
//   older than the design: the Old Stones. Nobody has said who cut them.
//   The village was the calibration sample: forty people and a pond, counted first, to have something to compare
//   the city to. Then the city was run — and the result arrived before the run. A thing counted that deep is tied
//   to every time it was ever counted: before and after came loose. A spare lens was delivered a night before the
//   old one was taken out. Stones older than the city show the city's machine. Tokens turn up for a line that was
//   never built. People are read in, and whoever is loose from their own time arrives at the one place every
//   tangled time shares — the sample, the village — remembering nothing, and already on the ledger.
//   Who sent the first stones is the last question. The signs, read together, are instructions, and they are
//   addressed to whoever lights the lamp.
//
//   SIGNS: [{ id, means, d: its shape (an SVG path on a 24 × 24 square, drawn as a line), where: where it is cut }]
//          kept on the sheet as marks 'sign.<id>'. Some are learnt at one place and nowhere else; at the Old
//          Stones any of them can be traced, one a day — so nobody is ever a throw of the die away from reading.
//   RECORDS: [{ id, deep, name, text }]  marks 'rec.<id>'. Which one turns up is chance: nobody finds them in the same order.
//
// NONE OF IT IS PRESSED ON ANYONE. It comes out slowly, to those who spend time in the village:
//   · a record comes up with a spade at most once a day, and the first ones are only odd — a ticket, a postcard, a
//     recipe (deep: 0). What begins to explain (deep: 1) is not found before one has had the first for three days;
//     what says it outright (deep: 2) not before seven.
//   · at a standing stone one sign is learnt a day, whichever stone it is.
//   · the archive shows what one has, and never how much there is still to find.
//
// AND NOBODY PUTS IT TOGETHER ALONE. The Array was built to be read by many at once:
//   · a head holds HOLD signs and no more (to learn another, one is let go). There are twelve.
//   · what is written is read with the signs of EVERYONE in the village together (readingOf) — by anyone who
//     holds at least one of its signs themselves. The whole of it wants three people at the least, who have not
//     all learnt the same ones.
//   · what anyone has found of the world before, everyone may read (recordsWith) — but nothing deeper than
//     what they have been here long enough to find themselves: a newcomer is not handed the end of it.
//   INSCRIPTIONS: [{ id, on: what it is cut into, signs: [ids], reads, at?: the place it stands (a monolith) }]
//
// THE MONOLITHS are the oldest of it: black slabs in the hills, set down where nobody would set a stone. Each has
// one line of the instructions — to a newcomer they are only strange stones; to someone who has been looking,
// each teaches one of its own three signs, and what it says is read with the village's signs like the rest.
export const SIGNS = [
    { id: 'count', means: 'count', d: 'M6 5V19M12 5V19M18 5V19M4 12H20', where: 'On the Lantern’s brass plate, over the column of numbers.' },
    { id: 'name', means: 'name', d: 'M12 4a8 8 0 1 0 .01 0M12 11a1 1 0 1 0 .01 0', where: 'Under the file marks on the brass plate.' },
    { id: 'kept', means: 'kept', d: 'M5 5H19V19H5ZM12 8a4 4 0 1 0 .01 0', where: 'On the Old Stones.' },
    { id: 'door', means: 'door', d: 'M7 20V10a5 5 0 0 1 10 0V20', where: 'On the frame of the old storehouse, among the locksmith’s marks.' },
    { id: 'water', means: 'water', d: 'M4 9q4-4 8 0t8 0M4 15q4-4 8 0t8 0', where: 'On the bottom of the pond.' },
    { id: 'before', means: 'before', d: 'M19 12H7M12 7l-5 5 5 5M21 5V19', where: 'It comes to one who stares into a fire.' },
    { id: 'after', means: 'after', d: 'M5 12H17M12 7l5 5-5 5M3 5V19', where: 'The stone in the crater shows it under a full moon.' },
    { id: 'send', means: 'send', d: 'M12 19V5M7 10l5-5 5 5M5 21H19', where: 'On the stone in the crater, warm to the finger.' },
    { id: 'watcher', means: 'the one who watches', d: 'M3 12q9-9 18 0q-9 9-18 0ZM12 10a2 2 0 1 0 .01 0', where: 'In the lamp of the Lantern, for less than a second.' },
    { id: 'light', means: 'light', d: 'M12 3V8M12 16V21M3 12H8M16 12H21M12 10a2 2 0 1 0 .01 0', where: 'On the empty brackets in the lamp room.' },
    { id: 'return', means: 'return', d: 'M18 12a6 6 0 1 1-2-4.5M16 3v5h5', where: 'A ring of mushrooms grows in the shape of it.' },
    { id: 'here', means: 'here', d: 'M12 3L21 12 12 21 3 12ZM12 9V15M9 12H15', where: 'On the casing of the machine in the field.' },
];
export const RECORDS = [
    { id: 'timetable', deep: 0, name: 'A bus timetable', text: 'ORRERY CENTRAL · LINE 4 · every twelve minutes. Somebody has written in the margin, small and careful: “There is no Line 4. I have taken it every day for six years.”' },
    { id: 'postcard', deep: 0, name: 'A postcard', text: 'A beach, striped umbrellas. “Weather perfect, sea a bit cold. They say the counting will not hurt and we shall not even notice. Back on the 14th. Love to the cat.”' },
    { id: 'form', deep: 1, name: 'A census form', text: 'FORM M-1 · VOLUNTARY CENSUS OF PERSONS. “You will be counted once. Counting is harmless and takes less than a second.” The box for NUMBER OF TIMES PREVIOUSLY COUNTED has been filled in by hand: 3.' },
    { id: 'photo', deep: 0, name: 'A photograph', text: 'A street party under paper lanterns. Behind it a tower, finished and lit. On the back, in pencil: “The day they broke ground.”' },
    { id: 'drawing', deep: 0, name: 'A child’s drawing', text: 'Wax crayon: a house, a sun, four people holding hands. Each of the four is labelled ME.' },
    { id: 'frontpage', deep: 2, name: 'Half a front page', text: 'ARRAY TEAM: STONES “NOT A WARNING”. “The carved stones found at the site show the installation exactly as designed. They have been dated to nine thousand years before the design. The team calls this ‘a remarkable coincidence of form’.”' },
    { id: 'memo', deep: 2, name: 'A memo', text: '“We did not invent the lens geometry. We copied it off the rocks. I want that written down somewhere before we switch on, in case it matters later who is asked.”' },
    { id: 'ticket', deep: 0, name: 'A cinema ticket', text: 'Screen 2, row F, one adult. The film is one everybody in the village can hum the tune of, and nobody can name.' },
    { id: 'voicemail', deep: 1, name: 'A voice in a core', text: '“It’s me. I’m out at the village — the test site, the little control group. Forty people and a pond. They counted us first so they would have something to compare the city to. Call me back. …It’s me. I’m out at the village—” It does not stop.' },
    { id: 'labnote', deep: 2, name: 'A page of lab notes', text: '“Run 0, calibration, village sample: stable. Run 1, city: result arrived before the run. Repeat: THE RESULT ARRIVED BEFORE THE RUN. We are checking the clocks.” Under it, in another pen: “It is not the clocks.”' },
    { id: 'letter', deep: 2, name: 'A letter, unfinished', text: '“They keep saying ‘quantum’ at the meetings as if it explained anything. What I understood is this: you cannot count a thing without touching it. This machine counts everything, all the way down. So it touches everything. All the way down. I asked what happens to a thing that has been touched that”' },
    { id: 'recipe', deep: 0, name: 'A recipe card', text: 'Plum cake, in two hands of writing: a young one, and the same one forty years on. Both are in fresh ink.' },
    { id: 'label', deep: 1, name: 'A shipping label', text: 'Scorched. CONTENTS: LENS, SPARE (1). SENDER: ORRERY ARRAY. RECIPIENT: ORRERY ARRAY. The date received is one day earlier than the date sent.' },
    { id: 'logbook', deep: 2, name: 'A page from a logbook', text: '“If you are reading this in the village, you were in the sample — or you are what is left of someone who was not. Either way you are the only part of the record that is still being written. Be careful what you finish.”' },
];
export const INSCRIPTIONS = [
    { id: 'plate', on: 'Round the rim of the Lantern’s brass plate', signs: ['count', 'name', 'kept'], reads: 'What is counted is named. What is named is kept.' },
    { id: 'frame', on: 'On the frame of the old storehouse, under the locksmith’s marks', signs: ['door', 'water', 'before'], reads: 'The door is under the water. It was opened before it was shut.' },
    { id: 'stone', on: 'On the stone in the crater', signs: ['send', 'after', 'before'], reads: 'Sent after. Arrived before.' },
    { id: 'casing', on: 'On the casing of the machine in the field', signs: ['count', 'here', 'kept'], reads: 'All of it is counted here. Here is what is kept.' },
    { id: 'crags', on: 'On the Old Stones, nine thousand years before anyone here could have cut it', signs: ['watcher', 'light', 'return'], reads: 'Whoever watches the light is returned to it.' },
    // the monoliths in the hills (at: the place — read once one has stood in front of it). One line each; in no order.
    { id: 'mono1', at: 'mono1', on: 'On a black monolith in the south-west hills', signs: ['here', 'water', 'door'], reads: 'Here, under the water, is the door.' },
    { id: 'mono2', at: 'mono2', on: 'On a black monolith below the Lantern', signs: ['after', 'light', 'name'], reads: 'After the light, a name.' },
    { id: 'mono3', at: 'mono3', on: 'On a black monolith near the crater', signs: ['before', 'send', 'watcher'], reads: 'Before any of it: send for the one who watches.' },
    { id: 'mono4', at: 'mono4', on: 'On a black monolith east of the fields', signs: ['count', 'kept', 'return'], reads: 'What is counted is kept — and returns.' },
    { id: 'all', on: 'All twelve, in the order they stand on the Old Stones', signs: SIGNS.map(s => s.id), reads: 'It is not a warning, and it is not a prayer. It is a set of instructions. They are addressed to whoever lights the lamp — and the last line of them is a name. It is the one on the brass plate with the brightest edges.' },
];

import { daysHere } from './known.js';
const DAY = 20 * 3600 * 1000, SETTLED = 2;   // (…and how many days one has been here before anything of the world before comes up at all)
const LATER = [0, 5 * 86400000, 12 * 86400000];   // (a day, as places give again; how long after one's first record the deeper ones begin to turn up)
export const signOf = (id) => SIGNS.find(s => s.id === id) ?? null;
export const knows = (sheet, signId) => !!sheet.marks[`sign.${signId}`];
export const signsOf = (sheet) => SIGNS.filter(s => knows(sheet, s.id));
export const recordsOf = (sheet) => RECORDS.filter(r => sheet.marks[`rec.${r.id}`]);
export const HOLD = 5;   // how many signs one head holds
// An inscription as someone sees it, read with the others of the village (others: [{ name, sheet }]):
//   known: for each of its signs — true (one holds it), the name of someone else who does, or false (nobody);
//   mine: how many of them one holds oneself; reads: what it says — when every sign is held by somebody, and one of them by oneself.
export function readingOf(sheet, inscription, others = []) {
    const known = inscription.signs.map(id => knows(sheet, id) || (others.find(o => knows(o.sheet, id))?.name ?? false)), mine = known.filter(k => k === true).length;
    return { known, mine, reads: mine >= 1 && known.every(Boolean) ? inscription.reads : null };
}
// How deep into what happened someone has been here long enough to see (RECORDS deep: 0…2).
export const depthOf = (sheet, now = Date.now()) => { const first = sheet.done['rec.first'] ?? now; return LATER.reduce((d, after, i) => (now - first >= after ? i : d), 0); };
// Everything of the world before that the village has, as one sees it: [{ record, by: who found it (null: oneself), shown }]
// — one's own, then the others' — theirs shown only as deep as one could have found oneself by now.
export function recordsWith(sheet, others = [], now = Date.now()) {
    const out = recordsOf(sheet).map(record => ({ record, by: null, shown: true })), had = new Set(out.map(r => r.record.id)), depth = depthOf(sheet, now);
    for (const o of others) for (const record of recordsOf(o.sheet)) if (!had.has(record.id)) { had.add(record.id); out.push({ record, by: o.name, shown: record.deep <= depth }); }
    return out;
}
// The row of signs on the thing that stands at a place (a monolith), or null.
export const rowAt = (spotId) => INSCRIPTIONS.find(i => i.at === spotId)?.signs ?? null;
// Whether what is written somewhere is in someone's archive: all of it — but a monolith's only once one has stood in front of it.
export const hasSeen = (sheet, inscription) => !inscription.at || !!sheet.marks[`at.${inscription.at}`];
export function forgetSign(sheet, id) { delete sheet.marks[`sign.${id}`]; return sheet; }
const pick = (left, luck) => (left.length ? left[((luck % left.length) + left.length) % left.length] : null);
// The next for someone — one they do not have, by chance (luck: any whole number) — or null: they have them all.
export const nextSign = (sheet, luck) => pick(SIGNS.filter(s => !knows(sheet, s.id)).map(s => s.id), luck);
// (of records: the shallowest there are still some of — and none deeper than one has been here long enough for)
export function nextRecord(sheet, luck, now = Date.now()) {
    if (daysHere(sheet, now) < SETTLED) return null;   // (the ground gives a newcomer potsherds, not papers)
    const left = RECORDS.filter(r => !sheet.marks[`rec.${r.id}`]), first = sheet.done['rec.first'] ?? now;
    const open = left.filter(r => now - first >= LATER[r.deep]), least = Math.min(...open.map(r => r.deep));
    return pick(open.filter(r => r.deep === least).map(r => r.id), luck);
}
// A sign learnt, a record come by: written on the sheet (changed in place). → its id, or null when there was nothing new.
//   learnSign(sheet, which, luck, now)   which: a sign's id (cut where one is: learnt there and then) or true (any not known: one a day)
//   learnRecord(sheet, luck, now, sure)  one a day — unless sure (a core made to talk: those are seldom enough)
export function learnSign(sheet, which, luck = 0, now = Date.now()) {
    if (signsOf(sheet).length >= HOLD) return null;   // (a head holds so many)
    if (which === true && sheet.done['sign.last'] && now - sheet.done['sign.last'] < DAY) return null;
    const id = which === true ? nextSign(sheet, luck) : knows(sheet, which) ? null : which;
    if (id) { sheet.marks[`sign.${id}`] = true; if (which === true) sheet.done['sign.last'] = now; }
    return id;
}
export function learnRecord(sheet, luck = 0, now = Date.now(), sure = false) {
    if (!sure && sheet.done['rec.last'] && now - sheet.done['rec.last'] < DAY) return null;
    const id = nextRecord(sheet, luck, now);
    if (id) { sheet.marks[`rec.${id}`] = true; sheet.done['rec.last'] = now; sheet.done['rec.first'] ??= now; }
    return id;
}
