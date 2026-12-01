// The village's register: what each of its people keeps in it — their house, the notes they left at others' doors,
// when they last read their own. It lasts — a house is there whether its owner is or not — and everyone who has the
// village open sees it change.
//
// In Kuukan it is what the app keeps in its space (kuukan.state, on the app's own item): each person's part of it is
// their own (setMine), which the server lets nobody else write. All of it is a few numbers and words — no file, no
// upload; taking a thing away takes its key away. Outside Kuukan (npm run dev) it is one piece of text in this
// browser, shared by its tabs, so that two windows side by side are two neighbours.
//
//   register.ready            a promise: what is kept has been read
//   register.me               who one is here (an id), or null for someone who can keep nothing
//   register.lasting          whether what is put is kept at all
//   register.people()         → Map of id → { name, data }: everyone's part
//   register.set(patch)       one's own part changed: { key: value } (null takes a key away)
//   register.houses()         → Map of owner → { name, house }
//   register.put(house|null)  one's own house, kept — or taken away
//   register.on(fn)           fn() when anything in it changed
const K = window.kuukan, LOCAL = 'kuukan-city.village', WHO = 'kuukan-city.me', OLD_LOCAL = 'kuukan-city.house', OLD_MINE = 'city-house';
// WHICH WORLD (Mikko 30.11.2026: "pitäisi nollata kaikki nyt jo, jotta voi sitten kunnolla testata alusta"): what
// everyone keeps is kept under the world it belongs to — its keys begin w<WORLD>_ — and only the world it is now is
// read. A new world is a new number: everyone begins again, with nothing — and nothing of a world before is kept
// ("en halua mitään vanhaa jäävän mihinkään"): whoever comes, everything of theirs that is not of this world is
// taken away for good (sweep). (1: the first world, whose keys had nothing before them.)
export const WORLD = 3;   // (3: begun again 1.12.2026 — Mikko: "saatko resetoitua pelin taas")
const PRE = WORLD === 1 ? '' : `w${WORLD}_`;
const ours = (data) => { if (!PRE) return data; const out = {}; for (const [k, v] of Object.entries(data || {})) if (k.startsWith(PRE)) out[k.slice(PRE.length)] = v; if (typeof data?.id === 'string') out.id = data.id; return out; };   // (id: whose part it is — the same in every world)
const theirs = (patch) => (PRE ? Object.fromEntries(Object.entries(patch).map(([k, v]) => [k === 'id' ? k : PRE + k, v])) : patch);

// What every kind of register has, of its people() and set().
function whole(reg) {
    const heard = [];
    reg.on = (fn) => { heard.push(fn); };
    reg.tell = () => { for (const fn of heard) { try { fn(); } catch (err) { console.error(err); } } };
    reg.houses = () => new Map([...reg.people()].filter(([, p]) => p.data.house).map(([id, p]) => [id, { name: p.name, house: p.data.house }]));
    reg.put = (house) => reg.set({ house: house ?? null });
    return reg;
}
const merged = (data, patch) => { const next = { ...data }; for (const [k, v] of Object.entries(patch)) { if (v === null || v === undefined) delete next[k]; else next[k] = v; } return next; };

// In Kuukan: the app's state in its space. Kuukan hands a page the state as { shared, mine, everyone: [{ name, data,
// me }] } (CardState.js stateView) — everyone's part, but not whose id is whose. So each writes their own id into
// their own part (data.id) with whatever else they put there, and that is how a house's owner is known to the
// others (a note is addressed to it). One's own part is known by its `me`, whatever it says.
function kept() {
    let view = { shared: {}, mine: {}, everyone: [] };
    const take = (v) => { if (v && typeof v === 'object') { view = v; reg.tell(); } };
    const reg = whole({
        get me() { return K.me?.id ? String(K.me.id) : null; },   // (asked each time: Kuukan says who one is a moment after the page begins)
        lasting: true,
        people: () => {
            const out = new Map(), me = reg.me;
            (view.everyone || []).forEach((p, i) => {
                const data = ours(p?.data), id = p?.me ? (me ?? 'me') : typeof data.id === 'string' && data.id !== me ? data.id : `#${i}`;
                if (!out.has(id)) out.set(id, { name: p?.name || 'Someone', data });
            });
            return out;
        },
        set: async (patch) => {
            const next = { ...ours(view.mine), ...patch }, left = Object.keys(next).filter(k => k !== 'id' && next[k] !== null && next[k] !== undefined);
            take(await K.state.setMine(theirs({ ...patch, id: left.length ? reg.me : null })));   // (with nothing else left, the id goes too: nothing is kept of one who keeps nothing)
        },
    });
    reg.ready = (async () => {
        for (let i = 0; i < 50 && !K.me; i++) await new Promise(r => setTimeout(r, 100));   // who one is: said by Kuukan soon after the page begins — waited for, or one's own house would not be known as one's own
        view = (await K.state.get()) || view;
        if (!Array.isArray(view.everyone)) throw new Error('the state is not in the shape this was written for');   // (throws where the app has no item to keep it on: see openRegister)
        K.state.on(take);
        // (sweep: of one's own part, whatever is not of this world, gone)
        const stale = PRE ? Object.keys(view.mine || {}).filter(k => k !== 'id' && !k.startsWith(PRE)) : [];
        if (stale.length) { try { take(await K.state.setMine(Object.fromEntries(stale.map(k => [k, null])))); } catch (err) { console.warn('the world before was not swept —', err?.message ?? err); } }
        // A house kept the old way — on the account alone, seen only while its owner was there — moves here, and its old key goes.
        try {
            const old = await K.mine?.get(OLD_MINE);
            if (typeof old === 'string' && WORLD === 1) { if (reg.me && !reg.houses().has(reg.me)) { try { await reg.put(JSON.parse(old)); } catch { /* not a house */ } } await K.mine.set(OLD_MINE, null); }
        } catch { /* a guest: nothing was kept */ }
    })();
    return reg;
}

// Outside Kuukan: this browser, each tab its own person.
function local() {
    let me = null;
    try { me = sessionStorage.getItem(WHO); if (!me) { me = 'local-' + Math.random().toString(36).slice(2, 8); sessionStorage.setItem(WHO, me); } } catch { /* no storage */ }
    const read = () => { try { return JSON.parse(localStorage.getItem(LOCAL) || '{}') || {}; } catch { return {}; } };
    try { localStorage.removeItem(OLD_LOCAL); } catch { /* none */ }
    if (PRE) try {   // (sweep, as in Kuukan: of everyone in this browser, whatever is not of this world — gone)
        const all = read();
        for (const [id, p] of Object.entries(all)) { const data = Object.fromEntries(Object.entries(p?.data || {}).filter(([k]) => k === 'id' || k.startsWith(PRE))); if (Object.keys(data).some(k => k !== 'id')) all[id] = { ...p, data }; else delete all[id]; }
        if (Object.keys(all).length) localStorage.setItem(LOCAL, JSON.stringify(all)); else localStorage.removeItem(LOCAL);
    } catch { /* not kept */ }
    const reg = whole({
        me, lasting: !!me, ready: Promise.resolve(),
        people: () => new Map(Object.entries(read()).map(([id, p]) => [id, { name: p?.name || 'Someone', data: ours(p?.data) }]).filter(([, p]) => Object.keys(p.data).some(k => k !== 'id'))),
        set: async (patch) => {
            const all = read(), data = merged(all[me]?.data || {}, theirs(patch));
            if (Object.keys(data).length) all[me] = { name: `Guest ${me.slice(-3)}`, data }; else delete all[me];
            try { if (Object.keys(all).length) localStorage.setItem(LOCAL, JSON.stringify(all)); else localStorage.removeItem(LOCAL); } catch { /* not kept */ }
            reg.tell();
        },
    });
    addEventListener('storage', (e) => { if (e.key === LOCAL || e.key === null) reg.tell(); });
    return reg;
}

// Nothing to keep it in (Kuukan, but the app has no item there, or its state cannot be read): what one puts is there
// until the window closes, and nobody else sees it.
function passing() {
    let data = {};
    const reg = whole({
        me: 'me', lasting: false, ready: Promise.resolve(),
        people: () => new Map(Object.keys(data).length ? [['me', { name: K?.me?.name ?? 'Me', data }]] : []),
        set: async (patch) => { data = merged(data, patch); reg.tell(); },
    });
    return reg;
}

export async function openRegister() {
    if (!K?.state) return local();
    const reg = kept();
    try { await reg.ready; return reg; } catch (err) { console.warn('the village is not kept here —', err?.message ?? err); return passing(); }
}
