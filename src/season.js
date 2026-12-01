// SEASONS (Mikko 30.11.2026: "maailman reset aina läpipääsyn jälkeen — omat kamat ja talo tietty säilyy", "juoni on
// irrallinen moduuli ja sen voi vaihtaa — hieman kuin Fortniten seasonit"). The village and everything one has in it
// stays; the story is a module of its own (seasons/), one at a time, and it goes round: it begins ordinary, something
// happens to someone and the world wakes — for everyone — and when someone has been all the way through, the end
// comes, and after it the world is ordinary again: the next round of the same season, or the next season.
//
// Where it is kept: nowhere of its own. Anyone may write what an app keeps in common, so the world is not written
// down — it is worked out, the same on every screen, from what each person keeps of their own: the moments things
// happened to them (seasons: [{ id, cycle, woke?, finale? }, …] on their part of the register — one for each round
// something happened to them in: a round's end is worked out from it for as long as there are rounds after it). The
// first to wake the world in a round woke it; the first through it ended it.
//
// A season (seasons/*.js) says:
//   { id, name, start: when its first round began (ms), longest: how long a round lasts at most (ms), grace: how long
//     after someone is through the end takes (ms), woke(data) → whether what happened to someone wakes the world,
//     finale(data) → whether they are through, keepsakes: [thing ids that are the round's own] }
//     (data: a person's part of the register, as it is — sheet and all)
//
//   soundSeasons(raw)                 → [{ id, cycle, woke?, finale? }] — what someone kept, made sound (KEPT of them, the latest)
//   noted(list, id, cycle, what, at)  → the list with that moment in it (the first time only)
//   worldOf(people, season, now)      → { season, cycle, startedAt, endsAt, stage, wokeBy, wokeAt, finaleBy, finaleAt }
//                                       people: [[owner, name, data], …]; stage: 'ordinary' | 'awake' | 'ending'
//   happened(before, after, season)   → which of 'woke', 'finale' became true for someone between two of their datas
export const STAGES = ['ordinary', 'awake', 'ending'];
const ROUNDS = 1000, KEPT = 24;   // (how many rounds back it is worked out from: far more than will ever be; how many of one's own rounds are kept)

function soundOne(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !Number.isInteger(raw.cycle) || raw.cycle < 0) return null;
    const out = { id: raw.id.slice(0, 40), cycle: raw.cycle };
    for (const k of ['woke', 'finale']) if (Number.isFinite(raw[k]) && raw[k] > 0) out[k] = Math.floor(raw[k]);
    return out;
}
export const soundSeasons = (raw) => (Array.isArray(raw) ? raw.map(soundOne).filter(Boolean).slice(-KEPT) : []);
export function noted(list, id, cycle, what, at) {
    const out = soundSeasons(list), i = out.findIndex(r => r.id === id && r.cycle === cycle);
    if (i >= 0 && out[i][what]) return out;
    if (i >= 0) out[i] = { ...out[i], [what]: Math.floor(at) }; else out.push({ id, cycle, [what]: Math.floor(at) });
    return out.slice(-KEPT);
}

export function worldOf(people, season, now = Date.now()) {
    // what happened, round by round: the earliest of each
    const woke = new Map(), finale = new Map();
    const first = (map, cycle, at, who) => { const had = map.get(cycle); if (!had || at < had.at) map.set(cycle, { at, who }); };
    for (const [owner, name, data] of people) {
        const list = soundSeasons(data?.seasons).filter(r => r.id === season.id);
        for (const r of list) { if (r.woke) first(woke, r.cycle, r.woke, name ?? owner); if (r.finale) first(finale, r.cycle, r.finale, name ?? owner); }
        if (!list.some(r => r.cycle === 0) && season.woke(data ?? {}) && !list.length) first(woke, 0, season.start, name ?? owner);   // (from before rounds were kept: it happened in the first)
    }
    // which round it is: each ends when its end has come after someone got through, or when it has gone on as long as a round goes
    let cycle = 0, startedAt = season.start;
    for (; cycle < ROUNDS; cycle++) {
        const f = finale.get(cycle), endsAt = Math.min(f ? f.at + season.grace : Infinity, startedAt + season.longest);
        if (now < endsAt) break;
        startedAt = endsAt;
    }
    const f = finale.get(cycle), w = woke.get(cycle), endsAt = Math.min(f ? f.at + season.grace : Infinity, startedAt + season.longest);
    const stage = f && f.at <= now ? 'ending' : w && w.at <= now ? 'awake' : 'ordinary';
    return { season: season.id, name: season.name, cycle, startedAt, endsAt, stage, wokeBy: w?.who ?? null, wokeAt: w?.at ?? null, finaleBy: f?.who ?? null, finaleAt: f?.at ?? null };
}

export function happened(before, after, season) {
    const out = [];
    for (const k of ['woke', 'finale']) if (!season[k](before ?? {}) && season[k](after ?? {})) out.push(k);
    return out;
}
