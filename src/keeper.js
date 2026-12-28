// Who keeps what is shared and alive (Mikko 30.11.2026: "Viholliset pitää olla että voi taistella yhdessä"): the Hollow
// of the country are one lot for everyone, not each one's own — so somebody has to move them. That is the one who has
// been here longest (and, between two who came the same moment, the one whose token sorts first): everyone works it out
// the same from what everyone says, with nobody asked. They go — the next longest takes it on.
//
// Each one says, about once a second, who they are here: a token of their own (the room names nobody to themselves),
// when they came, where they are, their part of the register (for their sheet), what they have in hand, whether they
// are in a fight. That is also how a fight knows who stands near enough to be in it with one (fight.js).
//
//   const keep = keeping({ room, mine })     mine() → { at: [x, y, z], reg, held, place, fighting, fit } | null
//   keep.token                               one's own
//   keep.frame(now)                          each frame (says itself now and then; forgets who has gone quiet)
//   keep.others()                            → [{ peer, token, name, since, at, reg, held, place, fighting, fit }]
//   keep.byToken(token)                      → one of them, or null
//   keep.keeper() → token · keep.keeps() → whether it is oneself
const QUIET = 6000;   // ms without a word before one is taken to have gone

export function keeping({ room, mine }) {
    const token = Math.random().toString(36).slice(2, 10), since = Date.now();
    const others = new Map();   // peer → what they last said
    let fitTold = null, fitAt = 0;
    function tell(whole = false) {   // whole: one's fitness for a fight too (mine().fit) — said to who comes, when it has changed, and now and then
        const m = mine(), fit = m?.fit ?? null, now = performance.now(), says = JSON.stringify(fit), fresh = whole || says !== fitTold || now - fitAt > 15000;
        if (fresh) { fitTold = says; fitAt = now; }
        room.send({ t: 'keep', token, since, at: m?.at ?? null, reg: m?.reg ?? null, held: m?.held ?? null, place: m?.place ?? null, fighting: !!m?.fighting, ...(fresh ? { fit } : {}) });
    }
    room.on(({ kind, from, data }) => {
        if (kind === 'leave') { others.delete(from.peer); return; }
        if (kind === 'moved') { others.clear(); tell(true); return; }
        if (kind === 'join') { tell(true); return; }
        if (data?.t !== 'keep' || typeof data.token !== 'string' || !Number.isFinite(data.since)) return;
        others.set(from.peer, { peer: from.peer, name: from.name ?? 'Guest', token: data.token, since: data.since, at: Array.isArray(data.at) ? data.at : null, reg: data.reg ?? null, held: data.held ?? null, place: data.place ?? null, fighting: !!data.fighting, fit: data.fit === undefined ? others.get(from.peer)?.fit ?? null : data.fit, seen: performance.now() });
    });
    let told = 0;
    const keeper = () => {
        let best = { token, since };
        for (const o of others.values()) if (o.since < best.since || (o.since === best.since && o.token < best.token)) best = o;
        return best.token;
    };
    return {
        token,
        frame(now = performance.now()) {
            if (now - told > 1000) { told = now; tell(); }
            for (const [peer, o] of others) if (now - o.seen > QUIET) others.delete(peer);
        },
        tell,
        others: () => [...others.values()],
        byToken: (t) => [...others.values()].find(o => o.token === t) ?? null,
        keeper,
        keeps: () => keeper() === token,
    };
}
