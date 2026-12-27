// Company: the islands that take two (Mikko 27.12.2026: "pitäisi tehdä myös rutkasti 'it takes two' saaria.
// kotisaarella pitäisi pystyä odottamaan ja pyytää muita mukaan"). One waits for somebody, or asks somebody; whoever
// comes along is rowed over with one. On an island for two everybody is paired with somebody who is there: everyone
// works it out the same from what everyone says, with nobody asked (as keeper.js does). Who has nobody can have
// somebody lent (TUESDAY), who steps back as soon as a person comes. Nothing here knows about the screen.
//
//   const C = companyOf({ room, token, here, poseOf, go, tell, now? })
//       token: one's own (keeper.js) · here(): the id of the island for two one is on, or null · poseOf(peer) → [x, y, z] or null
//       go(land): be rowed there · tell(what, name, land): something to be said — 'came', 'left', 'no', 'silent'
//   C.wait(land) C.stop() C.waiting()       to wait for company for an island (its id)
//   C.asks() → [{ token, name, land, me }]  who waits, or has asked me (me: true)
//   C.ask({ token }, land) · C.along(ask) · C.not(ask)
//   C.lend(on) C.lent()                     Tuesday
//   C.mate() → { token, peer, name, at } or null · C.leads(): whether it is one's own screen that decides
//   C.send(data) to one's mate · C.on(fn(data)) from them · C.frame()
export const TUESDAY = 'Tuesday', QUIET = 5000, BEAT = 1000, ANSWER = 5000;

// all: [{ token, land, with }] → Map token → token
export function pairsOf(all) {
    const out = new Map(), list = [...all].filter(a => a.land).sort((a, b) => (a.token < b.token ? -1 : 1)), by = new Map(list.map(a => [a.token, a]));
    const free = (t) => by.has(t) && !out.has(t), tie = (a, b) => { out.set(a, b); out.set(b, a); };
    for (const mutual of [true, false]) for (const a of list) { const b = by.get(a.with); if (b && b !== a && free(a.token) && free(b.token) && b.land === a.land && (!mutual || b.with === a.token)) tie(a.token, b.token); }
    for (const a of list) { if (!free(a.token)) continue; const b = list.find(o => o !== a && o.land === a.land && free(o.token)); if (b) tie(a.token, b.token); }
    return out;
}
// Which of two decides: who either of them says it is — if they say different things, the first by token —, or who has been there longer.
export function leadOf(a, b) {
    const ok = (t) => t === a.token || t === b.token, first = a.token < b.token ? a.token : b.token;
    if (ok(a.lead) && ok(b.lead)) return a.lead === b.lead ? a.lead : first;
    if (ok(a.lead)) return a.lead; if (ok(b.lead)) return b.lead;
    return Math.abs((a.age ?? 0) - (b.age ?? 0)) > 3 ? ((a.age ?? 0) > (b.age ?? 0) ? a.token : b.token) : first;
}
export function companyOf({ room, token, here, poseOf, go, tell, now = () => Date.now() }) {
    const others = new Map(), asked = new Map(), turned = new Map(), fns = [];
    let land = null, since = 0, mate = null, lead = null, waits = null, lent = false, told = 0, quiet = true, going = null, met = null, metName = 'They';
    const age = () => (land ? (now() - since) / 1000 : 0), mine = () => ({ token, land, with: mate, lead, age: age() });
    // who one is, said once a second — and once more when there is nothing left to say
    function say(force = false) {
        const wait = waits ?? (land && !mate ? land : null), idle = !wait && !land; if (idle && quiet && !force) return;
        quiet = idle; told = now(); room.send({ t: 'duo', ...mine(), wait });
    }
    const peerOf = (t) => [...others.values()].find(o => o.token === t);
    room.on(({ kind, from, data }) => {
        if (kind === 'leave') { others.delete(from.peer); return; }
        if (kind === 'join') { say(true); return; }
        if (typeof data?.t !== 'string' || !data.t.startsWith('duo')) return;
        const str = (v) => (typeof v === 'string' && v.length < 40 ? v : null);
        if (data.t === 'duo') { if (str(data.token)) others.set(from.peer, { peer: from.peer, name: from.name ?? 'Guest', token: data.token, land: str(data.land), with: str(data.with), lead: str(data.lead), age: Number(data.age) || 0, wait: str(data.wait), at: now() }); return; }
        if (data.to !== token || !str(data.by)) return;
        const name = from.name ?? 'Guest';
        if (data.t === 'duoAsk' && str(data.land)) { asked.set(data.by, { token: data.by, name, land: data.land, me: true, at: now() }); turned.delete(data.by); return; }
        if (data.t === 'duoGo') {   // they come along: yes — if one still waits for it, or has asked them
            const same = data.land === waits || data.land === land || going?.land === data.land && going.to === data.by; if (!same || mate) { room.send({ t: 'duoNo', to: data.by, by: token }); return; }
            waits = null; going = null; mate = data.by; room.send({ t: 'duoYes', to: data.by, by: token, land: data.land }); tell('came', name, data.land); if (land !== data.land) go(data.land); say(true); return;
        }
        if (data.t === 'duoYes' && going && going.to === data.by) { waits = null; const l = going.land; going = null; mate = data.by; asked.delete(data.by); if (land !== l) go(l); say(true); return; }
        if (data.t === 'duoNo' && going?.to === data.by) { going = null; asked.delete(data.by); tell('no', name); return; }
        if (data.t === 'duoPlay' && data.by === mate) for (const fn of fns) fn(data.d);
    });
    return {
        wait(l) { waits = l; say(true); }, stop() { waits = null; say(true); }, waiting: () => waits,
        ask(o, l) { going = { to: o.token, land: l, at: now(), asked: true }; room.send({ t: 'duoAsk', to: o.token, by: token, land: l }); },
        asks() {
            const out = [...asked.values()]; for (const o of others.values()) if (o.wait && !asked.has(o.token) && turned.get(o.token) !== o.wait) out.push({ token: o.token, name: o.name, land: o.wait, me: false });
            return out;
        },
        along(a) { going = { to: a.token, land: a.land, at: now() }; room.send({ t: 'duoGo', to: a.token, by: token, land: a.land }); },
        not(a) { if (a.me) { asked.delete(a.token); room.send({ t: 'duoNo', to: a.token, by: token }); } turned.set(a.token, a.land); },
        land: () => land, lend(on) { lent = on; }, lent: () => lent && !mate,
        mate() { const o = land && mate ? peerOf(mate) : null; return o && o.land === land ? { token: o.token, peer: o.peer, name: o.name, at: poseOf(o.peer) } : null; },
        leads: () => lead !== null && lead === token,
        send(d) { if (mate) room.send({ t: 'duoPlay', to: mate, by: token, d }); }, on: (fn) => fns.push(fn),
        frame() {
            const t = now(), l = here();
            if (l !== land) { land = l; since = t; lead = null; lent = false; if (l) waits = null; if (!l && !going) mate = null; say(true); }
            for (const [peer, o] of others) if (t - o.at > QUIET) others.delete(peer);
            for (const [k, a] of asked) if (t - a.at > 60000) asked.delete(k);
            if (going && t - going.at > (going.asked ? 60000 : ANSWER)) { const o = going; going = null; asked.delete(o.to); tell(o.asked ? 'silent' : 'no', peerOf(o.to)?.name ?? 'They'); }
            if (land) {
                const all = [mine(), ...others.values()], p = pairsOf(all).get(token) ?? null, o = p && peerOf(p), was = mate;
                if (o) { if (was !== p) lead = null; mate = p; lead = leadOf(mine(), o); if (met !== p) { met = p; tell('here', o.name, land); say(true); } }
                else if (t - since > 6000 || met) { if (met) tell('left', metName, land); mate = null; lead = null; met = null; }   // (who has said they are coming is given a moment to land)
                if (o) metName = o.name;
            } else met = null;
            if (t - told > BEAT) say();
        },
        debug: { mine, others: () => [...others.values()], going: () => going },
    };
}
