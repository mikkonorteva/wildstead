// Six puzzles (isle/riddles.js): every board has a way through it, none a short one, and every question one answer.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { search: '?isle' };
const R = await import('../src/isle/riddles.js');
const isle = await import('../src/isle/isle.js');
const { COURTS } = await import('../src/isle/lands.js');
// what it takes, in things done (a step costs nothing): or null, there is no way
function takes(rows, first, moves) {
    const G = String(R.find(rows, 'G')[0]), B = [[first]], done = new Set();
    for (let b = 0; b < B.length; b++) while (B[b]?.length) { const s = B[b].pop(), k = JSON.stringify(s); if (done.has(k)) continue; done.add(k); if (String(s.c) === G) return b; moves(s, (t, w) => (B[b + w] ??= []).push(t)); }
    return null;
}
const beside = (c, f) => { for (const w of R.WAYS) f([c[0] + w[0], c[1] + w[1]]); }, S = (rows) => R.find(rows, 'S')[0];
const square = (rows) => { assert.equal(rows.length, rows[0].length); for (const r of rows) assert.equal(r.length, rows.length); for (const c of 'SG') assert.equal(R.find(rows, c).length, 1); };

test('the Pond: each is crossed, each in more slides than the last or with more to push', () => {
    const slides = R.PONDS.map((p) => {
        square(p.rows); const key = (s) => s.me + '|' + s.blocks.join(';'), first = R.pondStart(p), seen = new Set([key(first)]); let q = [first];
        for (let n = 1; q.length; n++) { const next = []; for (const s of q) for (const w of R.WAYS) { const t = R.slide(p, s, w); if (t.fell || seen.has(key(t))) continue; if (t.done) return n; seen.add(key(t)); next.push(t); } q = next; }
        return null;
    });
    assert.deepEqual(slides, [8, 13, 12]);
});
test('the Years: there is a way, and not without a second acorn', () => {
    square(R.YEARS); const rows = R.YEARS, first = { c: S(rows), now: true, trees: 0, hand: 1 };
    const go = (but) => takes(rows, first, (s, add) => { beside(s.c, c => { if (R.yearsOpen(rows, c, s.now, s.trees)) add({ ...s, c }, 0); }); for (const a of R.yearsActs(rows, s)) if (a.do !== but) add(a.s, 1); });
    assert.equal(go(), 7); assert.equal(go('pick'), null); assert.equal(go('plant'), null); assert.equal(go('ring'), null);
});
test('the Sizes: eight cakes at the least, and never without one', () => {
    const rows = R.SIZES; square(rows);
    const go = (cakes) => takes(rows, { c: S(rows), k: 1 }, (s, add) => beside(s.c, c => { if (!R.fits(rows, c, s.k)) return; const x = rows[c[1]][c[0]], k = cakes.includes(x) ? R.CAKES[x] : s.k; add({ c, k }, k === s.k ? 0 : 1); }));
    assert.equal(go('xyz'), 8); assert.equal(go(''), null); assert.equal(go('z'), null);
});
test('the Shade: the lamp has to be swung, from more than one place', () => {
    const rows = R.SHADE, dark = [0, 1, 2, 3].map(f => R.shadeOf(rows, f)); square(rows);
    const go = (wheels) => takes(rows, { c: S(rows), f: 0 }, (s, add) => { beside(s.c, c => { if (!R.pillarAt(rows, c) && dark[s.f].has(String(c))) add({ ...s, c }, 0); }); if (rows[s.c[1]][s.c[0]] === 'L' && wheels.includes(String(s.c))) add({ ...s, f: (s.f + 1) % 4 }, 1); });
    const all = R.find(rows, 'L').map(String); assert.equal(go(all), 7); assert.equal(go([]), null);
    for (const one of all) assert.equal(go([one]), null, one);
});
test('the Shade: nobody gets out by walking anywhere, corners and all, without the lamp', () => {
    const rows = R.SHADE, dark = R.shadeOf(rows, 0), s0 = S(rows), G = R.find(rows, 'G')[0], N = 8, seen = new Set(), todo = [[(s0[0] + 0.5) * N, (s0[1] + 0.5) * N, s0]]; let out = false, n = 0;   // (an eighth of a square at a time, all eight ways)
    while (todo.length) {
        const [x, z, last] = todo.pop(), c = R.shadeStep(rows, dark, last, [(x + 0.01) / N, (z + 0.01) / N]); if (!c) continue;
        const k = `${x},${z},${c}`; if (seen.has(k)) continue; seen.add(k); n++;
        if (String(c) === String(G)) { out = true; break; }
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) { const q = [Math.floor((x + a + 0.01) / N), Math.floor((z + b + 0.01) / N)]; if (q[0] >= 0 && q[1] >= 0 && q[0] < rows.length && q[1] < rows.length && !R.pillarAt(rows, q)) todo.push([x + a, z + b, c]); }
    }
    assert.ok(n > 500); assert.equal(out, false);
    // a corner cut on a way that is dark anyhow is forgiven; from corner to corner through the light is not
    const r = ['...', '...', '...'], d = new Set(['0,0', '1,1', '0,1']);
    assert.deepEqual(R.shadeStep(r, d, [0, 0], [1.1, 0.9]), [0, 0]); assert.deepEqual(R.shadeStep(r, d, [0, 0], [1.1, 1.05]), [1, 1]); d.delete('0,1'); assert.equal(R.shadeStep(r, d, [0, 0], [1.4, 1.3]), null); assert.equal(R.shadeStep(r, d, [0, 0], [1.4, 0.5]), null);
});
test('the Committee: each sitting has one answer', () => {
    assert.deepEqual(R.SITTINGS.map(s => R.answersOf(s).map(a => a.k)), [[1], [2], [1]]);
});
test('the Scales: whichever goose it is, two weighings can find it', () => {
    const on = (n, l, r) => Array.from({ length: n }, (_, i) => (l.includes(i) ? -1 : r.includes(i) ? 1 : 0));
    for (let odd = 0; odd < 9; odd++) { const f = { odd, by: 1 }, a = R.weigh({ ...f, on: on(9, [0, 1, 2], [3, 4, 5]) }), g = a < 0 ? 0 : a > 0 ? 3 : 6, b = R.weigh({ ...f, on: on(9, [g], [g + 1]) }); assert.equal(b < 0 ? g : b > 0 ? g + 1 : g + 2, odd); }
    for (let odd = 0; odd < 4; odd++) for (const by of [-1, 1]) { const f = { odd, by }, a = R.weigh({ ...f, on: on(4, [0], [1]) }), b = R.weigh({ ...f, on: on(4, [0], [2]) }); assert.equal(a ? (b ? 0 : 1) : b ? 2 : 3, odd); }
});
test('their courts lie on dry land, each on its own island', () => {
    const at = Object.values(COURTS).map(c => (c.cell ? [c.x, c.z, c.x + c.n * c.cell, c.z + c.n * c.cell] : [c[0] - 5, c[1] - 3, c[0] + 5, c[1] + 3]));
    for (const [x0, z0, x1, z1] of at) for (const p of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) assert.ok(isle.shoreOf(...p) > 2, String(p));
    for (const a of at) for (const b of at) if (a !== b) assert.ok(a[0] > b[2] + 2 || b[0] > a[2] + 2 || a[1] > b[3] + 2 || b[1] > a[3] + 2);
});
