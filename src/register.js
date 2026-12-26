// The village's register: what each of its people keeps in it — their house, the notes they left at others' doors,
// when they last read their own. It lasts — a house is there whether its owner is or not — and everyone who has the
// village open sees it change.
//
// In Kuukan it is what the app keeps in its space (kuukan.state, on the app's own item): each person's part of it is
// their own (setMine), which the server lets nobody else write. All of it is a few numbers and words — no file, no
// upload; taking a thing away takes its key away. Outside Kuukan (npm run dev) it is one piece of text in this
// browser, shared by its tabs, so that two windows side by side are two neighbours.
//
// What is one's own alone (apart.js PRIVATE: the sheet, the store, the chart…) is not in it but in a place of one's own;
// people() has it in one's own part all the same, and set() puts each thing where it belongs. Of someone else's sheet
// there is only what the village sees of it (shown).
//
//   register.ready            a promise: what is kept has been read
//   register.me               who one is here (an id), or null for someone who can keep nothing
//   register.lasting          whether what is put is kept at all
//   register.people()         → Map of id → { name, data }: everyone's part
//   register.set(patch)       one's own part changed: { key: value } (null takes a key away)
//   register.houses()         → Map of owner → { name, house }
//   register.put(house|null)  one's own house, kept — or taken away
//   register.on(fn)           fn() when anything in it changed
//   register.unread           why nothing of one's own can be kept now — it could not be read, or one is here in another window too — or null
import { ISLE } from './place.js';
import { PRIVATE, keptApart, pageBox, shownOf, sheetOfShown } from './apart.js';

const K = window.kuukan, LOCAL = ISLE ? 'kuukan-city.isle' : 'kuukan-city.village', WHO = 'kuukan-city.me', OLD_LOCAL = 'kuukan-city.house', OLD_MINE = 'city-house';
// WHICH WORLD (Mikko 30.11.2026: "pitäisi nollata kaikki nyt jo, jotta voi sitten kunnolla testata alusta"): what
// everyone keeps is kept under the world it belongs to — its keys begin w<WORLD>_ — and only the world it is now is
// read. A new world is a new number: everyone begins again, with nothing — and nothing of a world before is kept
// ("en halua mitään vanhaa jäävän mihinkään"): whoever comes, everything of theirs that is not of this world is
// taken away for good (sweep). (1: the first world, whose keys had nothing before them.)
export const WORLD = ISLE ? 4 : 3;   // (4: the home island, 26.12.2026)
// (3: begun again 1.12.2026 — Mikko: "saatko resetoitua pelin taas")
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
//
// One window at a time: what is one's own is read once, when the window opens, so an older window left open somewhere
// would write its old sheet over the new. Each window puts its own seat into one's part; one that sees a seat it does
// not know has been left for another, and keeps nothing more.
const UNREAD = 'What you keep here could not be read, so nothing is changed now. Close the village and open it again.';
const ELSEWHERE = 'You are here in another window now. Close this one, or open it again to go on here.';
function kept(pauses) {
    let view = { shared: {}, mine: {}, everyone: [] }, apart = null, failed = false, elsewhere = false, readFor, holding = 0;
    const seat = Math.random().toString(36).slice(2, 8), seats = new Set([seat]);
    const take = (v) => {
        if (!v || typeof v !== 'object') return;
        view = v;
        const sits = v.mine?.[PRE + 'seat'];
        if (apart && sits && !seats.has(sits)) elsewhere = true;
        if (!holding) reg.tell();
    };
    const reg = whole({
        get me() { return K.me?.id ? String(K.me.id) : null; },   // (asked each time: Kuukan says who one is a moment after the page begins)
        lasting: true,
        people: () => {
            const out = new Map(), me = reg.me;
            (view.everyone || []).forEach((p, i) => {
                const data = ours(p?.data), id = p?.me ? (me ?? 'me') : typeof data.id === 'string' && data.id !== me ? data.id : `#${i}`;
                if (p?.me) { if (apart) Object.assign(data, apart.data); } else if (typeof data.shown === 'string' && !data.sheet) data.sheet = sheetOfShown(data.shown);
                if (!out.has(id)) out.set(id, { name: p?.name || 'Someone', data });
            });
            if (apart && me && !out.has(me) && Object.keys(apart.data).length) out.set(me, { name: K.me?.name || 'Me', data: { ...apart.data } });
            return out;
        },
        get unread() { return failed || (readFor !== undefined && readFor !== reg.me) ? UNREAD : elsewhere ? ELSEWHERE : null; },
        set: (patch) => { const done = last.then(() => put(patch)); last = done.catch(() => {}); return done; },   // (one after another)
    });
    let last = Promise.resolve();
    // Into the register, of one's own part.
    async function open(patch) {
        const next = { ...ours(view.mine), ...patch }, left = Object.keys(next).filter(k => k !== 'id' && k !== 'seat' && next[k] !== null && next[k] !== undefined);
        take(await K.state.setMine(theirs({ ...patch, ...(apart ? { seat: left.length ? seat : null } : {}), id: left.length ? reg.me : null })));   // (with nothing else left, the id goes too: nothing is kept of one who keeps nothing)
    }
    // What changes in both places at once — a thing out of the bag and into the ground — goes into the register first
    // (that is where there may be no room), and when one's own does not follow, back out of it: nothing lost, nothing doubled.
    async function put(patch) {
        if (reg.unread) throw new Error(reg.unread);
        if (!apart) return open(patch);
        const own = Object.entries(patch).filter(([k]) => PRIVATE.includes(k)), all = Object.fromEntries(Object.entries(patch).filter(([k]) => !PRIVATE.includes(k)));
        const before = ours(view.mine), had = { ...apart.data }, done = [], both = Object.keys(all).length > 0;
        const shown = 'sheet' in patch ? shownOf(patch.sheet) : before.shown ?? null, news = shown !== (before.shown ?? null);
        holding++;
        try {
            if (both) await open(news ? { ...all, shown } : all);
            try { for (const [k, v] of own) { done.push(k); await apart.write(k, v); } }
            catch (err) {
                for (const k of done) { try { await apart.write(k, had[k] ?? null); } catch { /* as it is */ } }
                if (both) { try { await open(Object.fromEntries([...Object.keys(all), ...(news ? ['shown'] : [])].map(k => [k, before[k] ?? null]))); } catch { /* as it is */ } }
                throw err;
            }
            if (news && !both) { try { await open({ shown }); } catch { /* the others see it another time: it is tried with the next */ } }
        } finally { holding--; reg.tell(); }
    }
    // One's own, read — and what of it is still in the register (it all was, until 25.12.2026) brought over: copied, and
    // only then taken away there. Until all of that has gone through, the register is what counts (apart: null).
    async function comeApart() {
        const me = reg.me, box = !me ? null : me.startsWith('guest_') ? pageBox(me, pageStorage()) : typeof K.mine?.get === 'function' ? K.mine : null;
        readFor = me;
        if (!box) return;
        const mine = keptApart({ box, world: WORLD, ...pauses }), sits = view.mine?.[PRE + 'seat'];
        if (sits) seats.add(sits);
        apart = mine;
        if (Object.keys(ours(view.mine)).some(k => k !== 'id' && k !== 'seat')) { try { await open({}); } catch { /* with the next thing kept */ } }   // (this is the window now: said before it is read, so that another writes nothing after)
        try { await mine.read(); } catch (err) { console.warn('what is one’s own could not be read —', err?.message ?? err); failed = true; apart = null; return; }
        const here = ours(view.mine), over = PRIVATE.filter(k => here[k] !== undefined && here[k] !== null);
        try {
            if (!mine.moved) for (const k of over) await mine.write(k, here[k]);
            if (over.length || (mine.has('sheet') && here.shown === undefined)) await open({ ...Object.fromEntries(over.map(k => [k, null])), shown: shownOf(mine.data.sheet) });
            if (!mine.moved && mine.has('sheet')) await mine.settle();
        } catch (err) {
            console.warn('one’s own did not all come over —', err?.message ?? err);
            if (!mine.moved && over.length && over.some(k => ours(view.mine)[k] !== undefined)) apart = null;   // (still there: it goes on being kept there, and is brought another time)
        }
    }
    reg.ready = (async () => {
        for (let i = 0; i < 50 && !K.me; i++) await new Promise(r => setTimeout(r, 100));   // who one is: said by Kuukan soon after the page begins — waited for, or one's own house would not be known as one's own
        view = (await K.state.get()) || view;
        if (!Array.isArray(view.everyone)) throw new Error('the state is not in the shape this was written for');   // (throws where the app has no item to keep it on: see openRegister)
        await comeApart();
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

const pageStorage = () => { try { return window.localStorage; } catch { return null; } };   // (a page of no origin has none, and says so by throwing)
export async function openRegister(pauses = {}) {   // pauses: { reads, writes } — how long to wait before trying again (apart.js), for the tests
    if (!K?.state) return local();
    const reg = kept(pauses);
    try { await reg.ready; return reg; } catch (err) { console.warn('the village is not kept here —', err?.message ?? err); return passing(); }
}
