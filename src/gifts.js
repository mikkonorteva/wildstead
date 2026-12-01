// Giving: something one carries, or coins, handed to another of the village — face to face, or left at the letterbox
// of their house, whether or not they are here. It is how anything changes hands between people: a present, a debt
// paid, one side of a bargain struck over the fence. Rules only (character.js shows it, main.js lets one do it).
//
// Nobody can write another's part of the register — so a gift is kept in its GIVER's part, under who it is for, and
// is out of the giver's hands the moment it is given. The one it is for takes it into their own sheet when their
// window next sees it, and notes its id as taken (in their own part); the giver's window, seeing that, lets go of
// it; and the taker forgets an id once no gift bears it. Each step is one person's own write, so nothing is ever in
// two bags, whoever is here when. A gift for someone who has left the village for good comes back.
//   gifts: [[id, to, thing id | 'coins', n, when], …]   one's own, still on their way; at most MOST
//   taken: [id, …]                                       those of others' one has taken in
//
//   give(sheet, gifts, { to, thing, n, id, now }, me) → { sheet, gifts } | { refused: why }
//   waiting(me, people, taken) → what is on its way to one: [{ id, from, name, thing, n, at }]
//   take(sheet, taken, coming, now) → { sheet, taken }
//   settled(gifts, people) → { waiting: those still on their way, back: those whose person is gone }
//   pruned(taken, people) → the ids still worth remembering
import { THINGS, hand, countOf, coinsOf, spend } from './sheet.js';

export const MOST = 12, COINS = 'coins';
const idOk = (v) => typeof v === 'string' && /^[a-z0-9]{6,16}$/.test(v);
export const newId = (rand = Math.random) => Array.from({ length: 10 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(rand() * 36)]).join('');

export function soundGifts(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [], seen = new Set();
    for (const g of raw) {
        if (!Array.isArray(g) || !idOk(g[0]) || seen.has(g[0]) || typeof g[1] !== 'string' || !g[1]) continue;
        if (!(g[2] === COINS || THINGS[g[2]]) || !Number.isInteger(g[3]) || g[3] < 1 || g[3] > (g[2] === COINS ? 9999 : 99) || !Number.isFinite(g[4])) continue;
        seen.add(g[0]);
        out.push([g[0], g[1], g[2], g[3], Math.floor(g[4])]);
        if (out.length >= MOST) break;
    }
    return out;
}
export const soundTaken = (raw) => (Array.isArray(raw) ? [...new Set(raw.filter(idOk))].slice(-200) : []);
// As one would say it: "3 × Radishes", "A spade", "20 coins".
export const nameOf = (thing, n) => (thing === COINS ? (n === 1 ? '1 coin' : `${n} coins`) : n > 1 ? `${n} × ${THINGS[thing].name}` : THINGS[thing].name);

export function give(sheet, gifts, { to, thing, n = 1, id = newId(), now = Date.now() }, me = null) {
    if (!to || to === me) return { refused: 'That would be giving it to yourself.' };
    if (!Number.isInteger(n) || n < 1) return { refused: 'Give how many?' };
    if (gifts.length >= MOST) return { refused: `${MOST} things of yours are still on their way to people. Wait until some have been taken in.` };
    const next = JSON.parse(JSON.stringify(sheet));
    if (thing === COINS) {
        if (coinsOf(sheet, now) < n) return { refused: 'You have not that many coins.' };
        spend(next, n);
    } else {
        if (!THINGS[thing]) return { refused: 'That is not a thing one can give.' };
        if (countOf(sheet, thing) < n) return { refused: 'You do not carry that many.' };
        hand(next, thing, -n);
    }
    return { sheet: next, gifts: [...gifts, [id, to, thing, n, Math.floor(now)]] };
}
export function waiting(me, people, taken) {
    const out = [], had = new Set(taken);
    for (const [from, p] of people) {
        if (from === me) continue;
        for (const g of soundGifts(p.data?.gifts)) if (g[1] === me && !had.has(g[0])) out.push({ id: g[0], from, name: p.name, thing: g[2], n: g[3], at: g[4] });
    }
    return out.sort((a, b) => a.at - b.at);
}
export function take(sheet, taken, coming, now = Date.now()) {
    const next = JSON.parse(JSON.stringify(sheet));
    for (const g of coming) { if (g.thing === COINS) spend(next, -g.n); else hand(next, g.thing, g.n); }
    return { sheet: next, taken: soundTaken([...taken, ...coming.map(g => g.id)]) };
}
export function settled(gifts, people) {
    const waits = [], back = [];
    for (const g of gifts) {
        const p = people.get(g[1]);
        if (!p) back.push(g);
        else if (!soundTaken(p.data?.taken).includes(g[0])) waits.push(g);
    }
    return { waiting: waits, back };
}
export function pruned(taken, people) {
    const out = new Set();
    for (const [, p] of people) for (const g of soundGifts(p.data?.gifts)) out.add(g[0]);
    return taken.filter(id => out.has(id));
}
