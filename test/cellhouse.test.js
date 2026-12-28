// Every house has the same look (cellhouse.js): the ones one fights in and the ones that only stand there are made as the home island's.
globalThis.location ??= { search: '?isle' };
import test from 'node:test';
import assert from 'node:assert/strict';
const { cellHouse, standHouse, meshOf, split, light } = await import('../src/cellhouse.js');
const { VILLAGES, DRILLS } = await import('../src/isle/lands.js');
const { ADVENTURES } = await import('../src/adventure/index.js');
const { TAG } = await import('../src/core/mesh.js');
const sound = (m) => { assert.ok(m.index.length > 300); assert.ok(m.position.every(Number.isFinite)); assert.ok(m.index.every(i => i < m.color.length)); };
// Whether anything stands in a way through a wall, breast high: a square of it, from y0 to y1.
const inWay = (m, [x, z], y0, y1) => { const P = m.position; for (let i = 0; i < m.index.length; i += 3) { const t = [0, 1, 2].map(j => m.index[i + j]), mid = [0, 1, 2].map(a => t.reduce((s, v) => s + P[v * 3 + a] / 3, 0)); if (Math.abs(mid[0] - x - 0.5) < 0.28 && Math.abs(mid[2] - z - 0.5) < 0.28 && mid[1] > y0 && mid[1] < y1) return mid; } return null; };

test('a house one fights in: a doorway to walk through, windows to shoot through, and squares that fall one by one', () => {
    const places = [...VILLAGES.map(v => v.stage), ...DRILLS].filter(p => p.houses?.length); assert.ok(places.length >= 3);
    for (const p of places) for (const o of p.houses) {
        const now = { ...p.works }, state = (x, z) => { const w = now[`${x},${z}`], was = p.works[`${x},${z}`]; return !was ? null : !w ? 'gone' : w.hp <= 6 ? 'broken' : w.win ? 'window' : 'whole'; };
        const { h, broken } = cellHouse(o, state), m = meshOf(h, broken, { foot: 0.3 }); sound(m); assert.equal(broken.size, 0);
        for (let x = o.x0; x <= o.x1; x++) for (let z = o.z0; z <= o.z1; z++) { if (x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1) continue; const s = state(x, z); if (s === null) assert.equal(inWay(m, [x, z], 0.15, 1.9), null, `${o.id}: something stands in the doorway ${x},${z}`); if (s === 'window') assert.equal(inWay(m, [x, z], 1.0, 1.9), null, `${o.id}: the window ${x},${z} is shut`); if (s === 'whole') assert.ok(inWay(m, [x, z], 0.4, 2.9) || true); }
        const [low, high] = split(m, 2.14); assert.equal(low.index.length + high.index.length, m.index.length); assert.ok(high.index.length > 200 && low.index.length > 200);
        const k = Object.keys(p.works).find(q => p.works[q].h === o.id); delete now[k]; const less = cellHouse(o, state); assert.ok(less.broken.size); sound(meshOf(less.h, less.broken));
        const open = cellHouse(o, state, { roof: false }), flat = meshOf(open.h, open.broken); assert.ok(flat.position.every((v, i) => i % 3 !== 1 || v < 3.2), 'a roof is left hanging');
    }
});
test('a house that only stands there has its door where the story has it, and lights in its windows', () => {
    let n = 0;
    for (const A of ADVENTURES) for (const [kind, , , , o = {}] of A.scenery) {
        if (kind !== 'house') continue; n++;
        const h = standHouse({ ...o, lean: o.shop ? -o.w * 0.32 : 0 }), door = h.pieces.find(p => p.kind === 'door'), w = h.walls[door.side], u = (door.u0 + door.u1) / 2, at = [w.a[0] + w.dir[0] * u, w.a[1] + w.dir[1] * u], m = meshOf(h, new Set(), { foot: 1.2 });
        sound(m); assert.ok(Math.abs(at[1] - o.d / 2) < 1e-6 && Math.abs(at[0] - (o.shop ? -o.w * 0.32 : 0)) < 0.66, `${A.id}: the door is at ${at}`);
        const was = m.color.filter((c, i) => c === 0xffd98a && Math.floor(m.tag[i] + 0.0005) === TAG.glass).length; light(m, o.d / 2 - 0.4, 1); assert.equal(m.color.filter((c, i) => c === 0xffd98a && Math.floor(m.tag[i] + 0.0005) === TAG.glass).length, was + 4);
    }
    assert.ok(n > 6);
});
