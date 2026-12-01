// How long someone has been in the village, and how long each of its people has known them. Everything that is
// strange about the place keeps its distance from a newcomer and comes nearer with time: the Kept do not tell a
// stranger what they are, the ground does not give up its papers to someone who came yesterday, and what one
// overhears at a machine or a stone is at first only odd. The village is a village first.
// Read off the sheet (sheet.folk[id].met, sheet.done['here.since']) — nothing is kept for it besides.
//
// TIME IS NOT THE ONLY WAY IN. Someone who gets wind of it and goes looking is let nearer for it: every strange
// thing one has gone and looked at oneself, every question one has put that was turned aside (marks 'seen.…'),
// counts as a day — here, and with each of the village's people one has met. So nothing is pushed at anyone who
// only lives here; and nobody who has caught on is made to wait.
export const DAY = 86400000;
// When one came: the first of anything remembered — the making of the sheet, or the first of the village's people met.
export const sinceOf = (sheet) => Math.min(sheet.done['here.since'] ?? Infinity, ...Object.values(sheet.folk).map(f => (Number.isFinite(f?.met) ? f.met : Infinity)));
export const cluesOf = (sheet) => Object.keys(sheet.marks).filter(k => k.startsWith('seen.')).length;
export const daysHere = (sheet, now = Date.now()) => { const since = sinceOf(sheet); return (Number.isFinite(since) ? Math.max(0, (now - since) / DAY) : 0) + cluesOf(sheet); };
export const daysKnown = (sheet, npcId, now = Date.now()) => { const met = sheet.folk[npcId]?.met; return Number.isFinite(met) ? Math.max(0, (now - met) / DAY) + cluesOf(sheet) : 0; };
// How far into what happened here one is let, by how long one has been here: 0 (it is only odd), 1 (it begins to
// explain itself), 2 (it is said outright). after: the days at which 1 and 2 begin.
export const depthHere = (sheet, now = Date.now(), after = [3, 8]) => { const d = daysHere(sheet, now); return d >= after[1] ? 2 : d >= after[0] ? 1 : 0; };
