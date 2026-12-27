// The other islands (isle/lands.js) and the puzzles of three of them (isle/puzzles.js): every place on dry ground, every puzzle with a way through it.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { search: '?isle' };
const isle = await import('../src/isle/isle.js');
const { OUTER, SPOTS, WILDS, PACK, PLACES, DRILLS } = await import('../src/isle/lands.js');
const { WILD } = await import('../src/eco.js');
const P = await import('../src/isle/puzzles.js');
const { THINGS } = await import('../src/sheet.js');
const { ADVENTURES } = await import('../src/adventure/index.js');
const C = await import('../src/combat.js');

test('the islands, apart from one another, each on the grid the ground is made in — one fight or one puzzle to each', () => {
    const { x0, z0, x1, z1 } = WILD, mid = (l) => [l.x0 + l.wide / 2, l.z0 + l.deep / 2];
    assert.equal(isle.LANDS[0].id, 'home'); assert.equal(new Set(OUTER.map(l => l.id)).size, OUTER.length); assert.equal(new Set(OUTER.map(l => l.mark)).size, OUTER.length);
    assert.deepEqual(OUTER.map(l => l.id).sort(), [...Object.keys(SPOTS), ...ADVENTURES.map(A => A.id)].sort());
    for (const l of OUTER) {
        assert.ok(l.kind === 'fight' ? !!l.drill !== WILDS.some(w => w.id === l.id) : ['patience', 'curious', 'trial', 'code', 'story', 'adventure'].includes(l.set), l.id); assert.ok(l.says && l.name && l.mark, l.id);
        assert.ok((l.x0 + 150) % 20 === 0 && (l.z0 + 100) % 20 === 0 && l.wide % 20 === 0 && l.deep % 20 === 0, l.id);
        assert.ok(l.x0 >= x0 && l.z0 >= z0 && l.x0 + l.wide <= x1 && l.z0 + l.deep <= z1, l.id);
        assert.ok(isle.shoreOf(...l.landing) > 1 && isle.shoreOf(...l.boat) < 0, l.id); assert.ok(Math.hypot(l.boat[0] - l.landing[0], l.boat[1] - l.landing[1]) < 12, l.id);
        if (l.crate) assert.ok(isle.shoreOf(...l.crate) > 1.5, l.id);
        for (let i = 0; i < l.wide; i++) for (const j of [0, l.deep - 1]) assert.ok(isle.shoreOf(l.x0 + i + 0.5, l.z0 + j + 0.5) < -7, l.id);   // (the sea all round it, to the edge of what is made)
        for (let j = 0; j < l.deep; j++) for (const i of [0, l.wide - 1]) assert.ok(isle.shoreOf(l.x0 + i + 0.5, l.z0 + j + 0.5) < -7, l.id);
        for (const m of isle.LANDS) if (m !== l) { const [a, b] = mid(l), [c, d] = mid(m); assert.ok(Math.hypot(a - c, b - d) > 450, l.id + ' ' + m.id); }
    }
    assert.equal(isle.landAt(400, 250), null); assert.ok(isle.heightOf(400, 250) < 0);
    assert.ok(isle.commonWhy(...SPOTS.farm)); assert.equal(isle.landAt(0, 0).id, 'home');
});
test('the two with nothing lent: what stands there is on dry land, they do not see one step ashore, and the crate holds real things', () => {
    for (const w of WILDS) {
        const l = OUTER.find(o => o.id === w.id);
        for (const [kind, x, z] of w.ruins) assert.ok(isle.shoreOf(x, z) > 5 && isle.landAt(x, z) === l, w.id + kind);
        for (const f of w.foes) { assert.ok(isle.shoreOf(...f.home) > 4, f.id); assert.ok(Math.hypot(f.home[0] - l.landing[0], f.home[1] - l.landing[1]) > 32, f.id); }
        for (const at of [...w.stage.barrels, ...w.stage.snags, ...(w.box ? [w.box] : [])]) assert.ok(isle.shoreOf(...at) > 2, w.id + at);
    }
    for (const id of Object.keys(PACK)) assert.ok(THINGS[id], id);
});
test('the exercises: each on level, dry ground, nobody standing in a wall or in another, and the desk clear of them', () => {
    for (const d of DRILLS) {
        const inWall = (x, z) => d.walls.some(([a, b, c, e]) => x >= a && x < c && z >= b && z < e), had = new Set(), deskH = isle.heightOf(Math.floor(d.desk[0]), Math.floor(d.desk[1]));
        for (const f of d.foes) { const k = f.home.map(Math.floor); assert.ok(isle.shoreOf(...f.home) > 3, f.id); assert.equal(isle.heightOf(...k), deskH, f.id); assert.ok(!inWall(...f.home), f.id); assert.ok(!had.has(k + ''), f.id); had.add(k + ''); assert.ok(Math.hypot(f.home[0] - d.desk[0], f.home[1] - d.desk[1]) > 5, f.id); }
        assert.ok(isle.shoreOf(...d.desk) > 3, d.id); assert.ok(!inWall(...d.desk)); assert.equal(isle.landAt(...d.desk).drill, d.id);
    }
});
test('the Twin, the Echo and the Door: their courts and the field lie on their islands', () => {
    const T = PLACES.twin, half = T.gap + P.SIZE * T.cell, on = (id, x, z) => assert.ok(isle.shoreOf(x, z) > 2 && isle.landAt(x, z).id === id, id + ' ' + x + ',' + z);
    for (const x of [T.axis - half, T.axis + half]) for (const z of [T.north, T.north + P.SIZE * T.cell]) on('twin', x, z);
    for (const x of [-6.5, 6.5]) for (const z of [0, -32]) on('echo', PLACES.echo.x + x, PLACES.echo.south + z);
    for (const at of [PLACES.door, PLACES.dials, PLACES.prints.red, PLACES.prints.yellow, PLACES.field]) on('door', ...at);
});
// the shortest way both to their marks, walked by the rules themselves
function through(g) {
    const key = s => s.me + '|' + s.twin, first = P.twinAtStart(), seen = new Set([key(first)]); let q = [first], n = 0;
    while (q.length) { const next = []; for (const s of q) { if (s.done) return n; for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const to = [s.me[0] + d[0], s.me[1] + d[1]]; if (P.cellIn(P.GARDENS[g][0], to) === '#') continue; const t = P.twinStep(g, s, to); if (t.fell || seen.has(key(t))) continue; seen.add(key(t)); next.push(t); } } q = next; n++; }
    return null;
}
test('the Twin: each garden has a way through, each longer than the last — and never by walking straight', () => {
    const steps = P.GARDENS.map((_, g) => through(g)); assert.deepEqual(steps, [12, 22, 36]);
    for (const pair of P.GARDENS) for (const rows of pair) { assert.equal(rows.length, P.SIZE); for (const r of rows) assert.equal(r.length, P.SIZE); }
    assert.equal(P.twinStep(0, { ...P.twinAtStart(), me: [3, 5] }, P.START).twin[1], P.START[1]);
});
// the Echo, walked at a walk: where one is at each moment, and whether what one comes to is open then
function court(path) {
    const at = (t) => { if (t < 0) return null; for (let i = 1; i < path.length; i++) if (path[i][0] >= t) { const [t0, a] = path[i - 1], [t1, b] = path[i], u = (t - t0) / (t1 - t0 || 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; } return path.at(-1)[1]; };
    const stayed = new Set(); let was = at(0);
    for (let t = 0; t <= path.at(-1)[0]; t += 0.05) {
        const me = at(t), many = P.echoesFor(me), open = P.gatesOpen(P.pressed([me, ...Array.from({ length: many }, (_, i) => at(t - P.DELAY * (i + 1)))].map(b => b && P.inCourt(b) ? b : null)), stayed);
        open.forEach((o, i) => { if (o && P.GATES[i].stays) stayed.add(i); });
        for (const [i, g] of P.GATES.entries()) if ((was[1] - g.z) * (me[1] - g.z) < 0 && !open[i]) return 'shut ' + i;
        was = me;
    }
    return 'through';
}
test('the Echo: with a plan one gets through, and without one one does not', () => {
    const { a, b, c, d, e } = P.PLATES;
    const plan = [[0, [0, -0.5]], [3, a], [7, a], [10, [0, -8.3]], [12.5, [0, -8.3]], [14, [0, -10]], [17, b], [20, b], [25, c], [29, c], [32, [0, -17]], [33, [0, -19]], [36, d], [40, d], [44.5, e], [48, e], [51, [0, -26]], [52.5, [0, -26]], [54, [0, -28]]];
    assert.equal(court(plan), 'through');
    assert.equal(court([[0, [0, -0.5]], [20, [0, -31]]]), 'shut 0');
    assert.equal(court([...plan.slice(0, 6), [20, [0, -20]]]), 'shut 1');
});
test('the View: from its own place each heap is its sign, and from a few steps aside it is not', () => {
    const eye = [0, 3, 0], to = [0, 0, -14], out = P.strewn('house', eye, to, 5), flat = (p, o) => { const d = o[2] - p[2]; return [(p[0] - o[0]) / d, (p[1] - o[1]) / d]; };
    const ends = P.SIGNS.house.flatMap(([a, b, c, d]) => [[a, b], [c, d]]), near = (o) => out.filter(s => { const [x, y] = flat(s.a, o); return P.SIGNS.house.some(([u0, v0, u1, v1]) => { const X = x / 0.15, Y = (y - -0.4 / 14) / 0.15, l = Math.hypot(u1 - u0, v1 - v0); return Math.abs((u1 - u0) * (Y - v0) - (v1 - v0) * (X - u0)) / l < 0.05; }); }).length;
    assert.ok(ends.length); assert.equal(near(eye), out.length); assert.ok(near([3, 3, 0]) < out.length / 2);
    for (const s of Object.values(P.VIEWS)) assert.ok(P.SIGNS[s]);
    assert.ok(P.isRead(P.VIEWS) && !P.isRead({ red: 'tree', yellow: 'star', blue: 'fish' }));
});
test('a bandage in a fight: it costs points, gives back so much and no more, and is gone from the bag', () => {
    const at = { id: 'me', side: 'us', at: [0, 0], hp: 20, most: 25, ap: 0, apMost: 8, seq: 9, might: 2, wits: 1, skill: { melee: 0, aim: 0 }, weapon: 'fists', ammo: null, arms: ['fists'], shots: { rounds: 3 }, bandages: 1, armour: { dt: 0, dr: 0 }, guard: 0, hurt: {}, down: false };
    const f = C.startFight([at, C.foeOf('hollow', { id: 'h', at: [9, 9] })]), r = C.act(f, { kind: 'bandage' }), me = r.fight.fighters.me;
    assert.equal(me.hp, 25); assert.equal(me.ap, 8 - C.BANDAGE.ap); assert.deepEqual(C.shotsLeft(me), { bandage: 0, rounds: 3 });
    assert.equal(C.act(r.fight, { kind: 'bandage' }).refused, 'no bandage'); assert.equal(C.act(C.startFight([{ ...at, hp: 25 }, C.foeOf('hollow', { id: 'h', at: [9, 9] })]), { kind: 'bandage' }).refused, 'not hurt');
});
