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
