// The register and what is one's own kept apart from it (register.js, apart.js), against a stand-in for Kuukan that
// keeps the same limits and can be told to fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOST, PARTS, PRIVATE, pieces, shownOf, sheetOfShown } from '../src/apart.js';
import { blank, soundSheet, THINGS } from '../src/sheet.js';
import { tallyOf } from '../src/quests.js';
import { recordsWith, RECORDS, SIGNS } from '../src/relics.js';
import { fitOf, fighterOf } from '../src/combat.js';

const copy = (v) => JSON.parse(JSON.stringify(v));
function kuukan() {
    const people = {}, accounts = {}, windows = [], world = { people, accounts, failGet: 0, failMine: null, failState: null, puts: [] };
    const view = (who) => ({ shared: {}, mine: copy(people[who]?.data ?? {}), everyone: Object.entries(people).map(([id, p]) => ({ name: p.name, data: copy(p.data), me: id === who })) });
    world.window = (who, extra = {}) => {
        const w = { who, on: [], open: true };
        windows.push(w);
        const guest = who.startsWith('guest_');
        w.K = {
            me: { id: who, name: who },
            state: {
                get: async () => view(who),
                on: (fn) => w.on.push(fn),
                setMine: async (patch) => {
                    if (world.failState?.(patch)) throw new Error('A card keeps at most 64 KB');
                    const p = people[who] ??= { name: who, data: {} };
                    for (const [k, v] of Object.entries(copy(patch))) { if (v === null) delete p.data[k]; else p.data[k] = v; }
                    for (const o of windows) if (o.open) for (const fn of o.on) fn(view(o.who));
                    return view(who);
                },
            },
            mine: {
                get: async (key) => {
                    if (guest) return undefined;
                    if (world.failGet > 0) { world.failGet--; throw new Error('Could not read what is kept (503): try again'); }
                    w.kept ??= copy(accounts[who] ?? {});   // (read once a window, as AppWindow.js does)
                    return copy(w.kept[key] ?? null) ?? undefined;
                },
                set: async (key, value) => {
                    if (guest) throw new Error('Sign in to keep it');
                    if (world.failMine?.(key, value)) throw new Error('Not kept');
                    const mine = accounts[who] ??= {};
                    if (value !== null && JSON.stringify(value).length > 4096) throw new Error('At most 4096 bytes a value');
                    if (value !== null && !(key in mine) && Object.keys(mine).length >= 32) throw new Error('At most 32 keys an app');
                    for (const o of [mine, w.kept ?? {}]) { if (value === null) delete o[key]; else o[key] = copy(value); }
                    world.puts.push(key);
                    return true;
                },
            },
            ...extra,
        };
        return w;
    };
    return world;
}
let n = 0;
const quick = { reads: [1, 1, 1], writes: [1, 1] };
async function opened(w, storage = null) {
    globalThis.window = { kuukan: w.K, get localStorage() { if (!storage) throw new Error('SecurityError'); return storage; } };
    const { openRegister, WORLD } = await import(`../src/register.js?${++n}`);
    const reg = await openRegister(quick);
    reg.world = WORLD;
    return reg;
}
const own = (reg) => reg.people().get(reg.me)?.data ?? {};
const someone = (more = {}) => ({ ...blank(), ...more });
const quiet = async (fn) => { const was = console.warn; console.warn = () => {}; try { return await fn(); } finally { console.warn = was; } };

test('one’s own goes to one’s account, not to the village’s 64 KB', async () => {
    const k = kuukan(), reg = await opened(k.window('ann'));
    await reg.set({ sheet: someone({ marks: { 'stand.ask': true, 'talk.x': true } }), hotbar: ['torch', null, null, null, null] });
    await reg.set({ house: { plot: 'p1' } });
    const inState = Object.keys(k.people.ann.data).sort();
    assert.deepEqual(inState, ['id', 'w3_house', 'w3_seat', 'w3_shown']);
    assert.ok(own(reg).sheet && own(reg).house && own(reg).hotbar, 'and one has all of it in one’s own part');
    const again = await opened(k.window('ann'));
    assert.deepEqual(own(again).sheet, own(reg).sheet);
    const other = await opened(k.window('bob')), seen = other.people().get('ann').data;
    assert.equal(tallyOf([soundSheet(seen.sheet)]).leads, 'ask');
    assert.equal(soundSheet(seen.sheet).marks['talk.x'], undefined, 'no more of it than the village sees');
});

test('what was in the register comes over once, and is gone from there', async () => {
    const k = kuukan(), sheet = someone({ bag: ['basket'], done: { 'rec.first': 1 } });
    k.people.ann = { name: 'ann', data: { id: 'ann', w3_sheet: sheet, w3_store: { berries: 4 }, w3_house: { plot: 'p1' }, w3_eggs: 3 } };
    const reg = await opened(k.window('ann'));
    assert.deepEqual(own(reg).sheet, sheet); assert.equal(own(reg).eggs, 3); assert.ok(own(reg).house);
    assert.ok(!('w3_sheet' in k.people.ann.data) && !('w3_store' in k.people.ann.data) && !('w3_eggs' in k.people.ann.data));
    // an old window that saw no sheet and made a new one: it does not win over what has come over
    k.people.ann.data.w3_sheet = someone();
    const later = await opened(k.window('ann'));
    assert.deepEqual(own(later).sheet, sheet);
    assert.ok(!('w3_sheet' in k.people.ann.data));
});

test('a failed read is not a new beginning: nothing is written, and the next time all is there', async () => {
    const k = kuukan(), first = await opened(k.window('ann')), sheet = someone({ bag: ['basket'] });
    await first.set({ sheet });
    k.failGet = 1e9; k.puts.length = 0;
    const reg = await quiet(() => opened(k.window('ann')));
    assert.ok(reg.unread); assert.equal(own(reg).sheet, undefined);
    await assert.rejects(reg.set({ sheet: someone() }), /could not be read/);
    await assert.rejects(reg.set({ house: { plot: 'x' } }));
    assert.equal(k.puts.length, 0);
    k.failGet = 2;   // (twice only: it is asked again)
    const back = await opened(k.window('ann'));
    assert.equal(back.unread, null); assert.deepEqual(own(back).sheet, sheet);
});

test('a move that breaks half way loses nothing, and goes on another time', async () => {
    for (const breaks of ['account', 'register']) {
        const k = kuukan(), sheet = someone({ bag: ['basket'] });
        k.people.ann = { name: 'ann', data: { id: 'ann', w3_sheet: sheet, w3_eggs: 3 } };
        if (breaks === 'account') k.failMine = (key) => key === 'eggs'; else k.failState = (p) => p.w3_sheet === null;
        const reg = await quiet(() => opened(k.window('ann')));
        assert.deepEqual(own(reg).sheet, sheet, breaks); assert.equal(reg.unread, null);
        const more = someone({ bag: ['basket'], xp: { fishing: 9 } });
        await reg.set({ sheet: more });   // (played on meanwhile: kept where it was)
        k.failMine = k.failState = null;
        const later = await opened(k.window('ann'));
        assert.deepEqual(own(later).sheet, more, breaks); assert.equal(own(later).eggs, 3);
        assert.ok(!('w3_sheet' in k.people.ann.data));
    }
});

test('a thing given or put down changes in both places, or in neither', async () => {
    const k = kuukan(), reg = await opened(k.window('ann')), before = someone({ bag: ['basket'] }), after = someone();
    await reg.set({ sheet: before });
    k.failState = () => true;   // the register is full
    await assert.rejects(reg.set({ sheet: after, placed: [['x', 0, 0, 0]] }));
    assert.deepEqual(own(reg).sheet, before); assert.deepEqual(k.accounts.ann.sheet.v, before);
    k.failState = null; k.failMine = (key) => key === 'sheet';
    await assert.rejects(reg.set({ sheet: after, placed: [['x', 0, 0, 0]] }));
    assert.deepEqual(own(reg).sheet, before); assert.equal(k.people.ann.data.w3_placed, undefined);
    k.failMine = (key, v) => key === 'store' && v !== null;   // (two of one's own: the first goes back)
    await assert.rejects(reg.set({ sheet: after, store: { berries: 1 } }));
    assert.deepEqual(own(reg).sheet, before); assert.deepEqual(k.accounts.ann.sheet.v, before);
    k.failMine = null;
    await reg.set({ sheet: after, placed: [['x', 0, 0, 0]] });
    assert.deepEqual(own(reg).sheet, after); assert.equal(own(reg).placed.length, 1);
});

test('the biggest there can be fits: cut into parts, within the account’s limits', async () => {
    const k = kuukan(), reg = await opened(k.window('ann')), all = Object.keys(THINGS), big = someone();
    for (const id of all) { big.found.push(id); if (THINGS[id].many) big.goods[id] = 99; else big.bag.push(id); }
    for (let i = 0; i < 160; i++) { big.marks[`some.mark.of.${i}`] = true; big.done[`some.place.${i}`] = Date.now(); }
    const picked = Array.from({ length: 400 }, (_, i) => [`b-${i}_-${i}_3`, Date.now()]), chart = { seen: 'A'.repeat(2112), found: Array.from({ length: 400 }, (_, i) => `ruin${i}`) }, store = Object.fromEntries(all.map(id => [id, 999]));
    for (let i = 0; i < 6; i++) await reg.set({ sheet: { ...big, xp: { fishing: i } }, picked: picked.slice(i), chart: { ...chart, i }, store, nest: { took: [], at: i }, eggs: i, seen: i, deep: { hour: i, opened: [] }, hotbar: [null] });
    const back = await opened(k.window('ann'));
    assert.deepEqual(own(back).sheet, { ...big, xp: { fishing: 5 } }); assert.equal(own(back).picked.length, 395); assert.deepEqual(own(back).store, store);
    // a long write that stops half way leaves the one before
    k.failMine = (key) => key === 'sheet';
    await assert.rejects(back.set({ sheet: { ...big, xp: { fishing: 77 } } }));
    k.failMine = null;
    assert.equal(own(await opened(k.window('ann'))).sheet.xp.fishing, 5);
    for (const p of pieces('"'.repeat(9000))) assert.ok(JSON.stringify(p).length <= MOST);
    assert.ok(PRIVATE.length + PARTS.length + 2 <= 32);
});

test('an older window left open writes nothing over the newer one', async () => {
    const k = kuukan(), old = await opened(k.window('ann'));
    await old.set({ sheet: someone({ xp: { fishing: 1 } }) });
    assert.equal(old.unread, null);
    const now = await opened(k.window('ann'));
    await now.set({ sheet: someone({ xp: { fishing: 2 } }) });
    assert.match(old.unread, /another window/); assert.equal(now.unread, null);
    await assert.rejects(old.set({ sheet: someone({ xp: { fishing: 0 } }) }), /another window/);
    assert.equal(k.accounts.ann.sheet.v.xp.fishing, 2);
});

test('a guest’s is in the page’s own storage — or, where it has none, in the register as before', async () => {
    const kept = new Map(), storage = { getItem: (a) => kept.get(a) ?? null, setItem: (a, b) => kept.set(a, String(b)), removeItem: (a) => kept.delete(a) };
    const k = kuukan(), reg = await opened(k.window('guest_1'), storage), sheet = someone({ bag: ['basket'] });
    await reg.set({ sheet });
    assert.ok(!('w3_sheet' in k.people.guest_1.data));
    assert.deepEqual(own(await opened(k.window('guest_1'), storage)).sheet, sheet);
    const bare = await opened(k.window('guest_2'));
    await bare.set({ sheet });
    assert.ok('w3_sheet' in k.people.guest_2.data);
    assert.deepEqual(own(await opened(k.window('guest_2'))).sheet, sheet);
});

test('what the others see of a sheet: stands, signs and records', () => {
    const s = someone({ marks: { 'stand.light': true, [`sign.${SIGNS[0].id}`]: true, [`rec.${RECORDS[0].id}`]: true, 'did.rest': true } }), seen = soundSheet(sheetOfShown(shownOf(s)));
    assert.equal(tallyOf([seen]).count.light, 1);
    assert.equal(recordsWith(soundSheet(someone()), [{ name: 'Ann', sheet: seen }])[0].by, 'Ann');
    assert.deepEqual(Object.keys(seen.marks).length, 3);
    for (const x of [...SIGNS.map(v => `sign.${v.id}`), ...RECORDS.map(v => `rec.${v.id}`)]) assert.equal(shownOf({ marks: { [x]: true } }), x);
});

test('someone beside one in a fight is the same made from what they send as from their whole sheet', () => {
    const s = soundSheet({ ...someone({ xp: { melee: 20, aim: 12, fishing: 40 }, done: { 'fx.rested': Date.now(), 'some.place': 5 } }), bag: Object.keys(THINGS).filter(t => !THINGS[t].many), goods: Object.fromEntries(Object.keys(THINGS).filter(t => THINGS[t].many).map(t => [t, 7])) });
    assert.deepEqual(fighterOf(soundSheet(copy(fitOf(s))), { id: 'a', name: 'A', at: [0, 0] }), fighterOf(s, { id: 'a', name: 'A', at: [0, 0] }));
    assert.ok(JSON.stringify(fitOf(s)).length < 6000);
});

// ── Islands of their own: kuukan.room.state, of an app whose page says "12 home w3_claim" (w3_: the world of these tests) ──
function islands(max = 12) {
    const k = kuukan(), rooms = {}, on = [], roomOf = (code) => rooms[code] ??= { people: {}, members: new Set() };
    const refuse = (code) => { throw Object.assign(new Error(code), { code }); };
    k.rooms = rooms; k.writes = 0;
    k.enter = (who, code) => {
        const w = k.window(who), seat = { code, who, state: [], room: [], w };
        on.push(seat);
        const info = () => { const r = roomOf(seat.code); return { code: seat.code, kind: 'home', max, online: 1, members: r.members.size, member: r.members.has(who), limit: 131072 }; };
        const view = () => { const r = roomOf(seat.code); return { shared: {}, mine: copy(r.people[who]?.data ?? {}), everyone: Object.entries(r.people).map(([id, p]) => ({ id, name: p.name, data: copy(p.data), me: id === who })) }; };
        Object.assign(seat, { info, view });
        w.K.state = { ...w.K.state, setMine: async () => { throw new Error('not the item’s own state'); } };
        const heard = []; on.mine ??= [];
        on.mine.push({ who, heard });
        const set = w.K.mine.set;
        w.K.mine.on = (fn) => heard.push(fn);
        w.K.mine.set = async (key, value) => { const r = await set(key, value); for (const o of on.mine) if (o.who === who && o.heard !== heard) for (const fn of o.heard) fn(key, value); return r; };
        w.K.room = {
            info: async () => info(), on: (fn) => seat.room.push(fn), send() {},
            state: {
                get: async () => view(), on: (fn) => seat.state.push(fn),
                setMine: async (patch) => {
                    const r = roomOf(seat.code); k.writes++;
                    if (!r.members.has(who)) {
                        if ((patch.w3_claim ?? null) === null) refuse('not_member');
                        if (Object.values(rooms).some(o => o !== r && o.members.has(who))) refuse('has_home');
                        if (r.members.size >= max) refuse('full');
                        r.members.add(who);
                    }
                    const p = r.people[who] ??= { name: who, data: {} };
                    for (const [key, v] of Object.entries(copy(patch))) { if (v === null) delete p.data[key]; else p.data[key] = v; }
                    for (const o of on) if (o.code === seat.code) for (const fn of o.state) fn(o.view());
                    return view();
                },
            },
        };
        seat.go = (to) => { seat.code = to; for (const fn of seat.room) fn({ kind: 'room', info: info() }); for (const fn of seat.state) fn(view()); };
        return seat;
    };
    return k;
}
const CLAIM = [10, 20, 1, 16];

test('an island of one’s own: nothing is put there before one stakes ground, and then all of it at once', async () => {
    const k = islands(), at = k.enter('ann', 'aaaaaaaa'), reg = await opened(at.w);
    assert.equal(reg.room.member, false);
    await reg.set({ sheet: someone({ marks: { 'stand.ask': true } }), hold: 'torch' });
    assert.equal(k.writes, 0, 'who only looks in takes no place');
    assert.equal(own(reg).hold, 'torch'); assert.ok(own(reg).sheet);
    await reg.set({ claim: CLAIM });
    assert.equal(k.writes, 1);
    assert.deepEqual(Object.keys(k.rooms.aaaaaaaa.people.ann.data).sort(), ['id', 'w3_claim', 'w3_hold', 'w3_seat', 'w3_shown']);
    assert.equal(reg.room.member, true);
    await reg.set({ placed: [['stone', 1, 2, 0]] });
    assert.ok(k.rooms.aaaaaaaa.people.ann.data.w3_placed);
    const other = await opened(k.enter('bob', 'aaaaaaaa').w);
    assert.deepEqual(other.people().get('ann').data.claim, CLAIM);
});

test('a visitor: what would not stay is refused before anything is paid for it', async () => {
    const k = islands(), home = await opened(k.enter('ann', 'aaaaaaaa').w);
    await home.set({ sheet: someone({ bag: ['basket'] }), claim: CLAIM });
    const reg = await opened(k.enter('ann', 'bbbbbbbb').w), sheet = own(reg).sheet;
    assert.deepEqual(sheet.bag, ['basket'], 'one’s bag comes along');
    await assert.rejects(reg.set({ sheet: someone({ bag: [] }), placed: [['basket', 1, 2, 0]] }), /visitor on this island/);
    assert.deepEqual(own(reg).sheet, sheet); assert.equal(own(reg).placed, undefined);
    await assert.rejects(reg.set({ claim: CLAIM }), (err) => err.code === 'has_home' && /your own house is on another island/.test(err.message));
    assert.equal(own(reg).claim, undefined);
    await reg.set({ sheet: someone({ bag: ['basket', 'torch'] }) });
    assert.deepEqual(own(reg).sheet.bag, ['basket', 'torch'], 'what one finds goes home with one');
    assert.match(home.unread, /another window/, 'and the window left open at home keeps nothing over it');
    assert.equal(k.rooms.bbbbbbbb.people.ann, undefined);
});

test('a full island says so, and is still looked at', async () => {
    const k = islands(1), ann = await opened(k.enter('ann', 'aaaaaaaa').w);
    await ann.set({ claim: CLAIM });
    const bob = await opened(k.enter('bob', 'aaaaaaaa').w);
    await assert.rejects(bob.set({ claim: [50, 50, 1, 16] }), /this island is full/);
    assert.deepEqual(bob.people().get('ann').data.claim, CLAIM);
});

test('gone over to another island: the last one’s people are not on it', async () => {
    const k = islands(), at = k.enter('ann', 'aaaaaaaa');
    await (await opened(k.enter('bob', 'aaaaaaaa').w)).set({ claim: CLAIM });
    await (await opened(k.enter('cat', 'bbbbbbbb').w)).set({ claim: CLAIM });
    const reg = await opened(at.w);
    await reg.set({ hold: 'torch' });
    assert.deepEqual([...reg.people().keys()].sort(), ['ann', 'bob']);
    at.go('bbbbbbbb');
    assert.deepEqual([...reg.people().keys()], ['cat']);
    await reg.set({ claim: [40, 40, 1, 16] });
    assert.equal(reg.unread, null); assert.ok(k.rooms.bbbbbbbb.members.has('ann'));
});

test('the settled one’s seat left by a window before does not shut this one out', async () => {
    const k = islands(), first = await opened(k.enter('ann', 'aaaaaaaa').w);
    await first.set({ claim: CLAIM });
    const at = k.enter('ann', 'bbbbbbbb'), reg = await opened(at.w);
    at.go('aaaaaaaa');
    assert.equal(reg.unread, null);
    await reg.set({ placed: [['stone', 1, 2, 0]] });
    assert.ok(k.rooms.aaaaaaaa.people.ann.data.w3_placed);
});

test('what was there before, without a claim: thrown away it is not seen again, and nothing is written for it', async () => {
    const k = islands(), at = k.enter('ann', 'aaaaaaaa');
    k.rooms.aaaaaaaa = { people: { ann: { name: 'ann', data: { id: 'ann', w3_notes: { x: 1 } } } }, members: new Set() };
    const reg = await opened(at.w);
    assert.ok(own(reg).notes);
    await reg.set({ notes: null });
    assert.equal(own(reg).notes, undefined); assert.equal(k.writes, 0);
    await reg.set({ claim: CLAIM });
    assert.equal(k.rooms.aaaaaaaa.people.ann.data.w3_notes, undefined);
});

test('the rooms turned on: the house, the bag and the marks of before are all there, and another window of before is left', async () => {
    const k = islands(), item = k.window('ann'), before = await opened(item), sheet = someone({ bag: ['basket', 'torch'], marks: { 'maybe.done': true } });
    await before.set({ sheet, claim: CLAIM, homestead: { outline: [[1, 2]] }, placed: [['stone', 1, 2, 0]] });
    // Kuukan copies the parts into the first home, and those with a claim belong to it
    k.rooms.aaaaaaaa = { people: copy(k.people), members: new Set(['ann']) };
    const reg = await opened(k.enter('ann', 'aaaaaaaa').w);
    assert.equal(reg.room.member, true); assert.equal(reg.unread, null);
    assert.deepEqual(own(reg).sheet, sheet);
    for (const key of ['claim', 'homestead', 'placed']) assert.deepEqual(own(reg)[key], own(before)[key], key);
    await reg.set({ placed: [['stone', 1, 2, 0], ['stone', 3, 2, 0]] });
    assert.equal(k.rooms.aaaaaaaa.people.ann.data.w3_placed.length, 2);
    assert.equal(k.people.ann.data.w3_placed.length, 1, 'and the item’s own is as it was');
});
