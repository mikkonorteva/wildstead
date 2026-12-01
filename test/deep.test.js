import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEEP, hourOf, deepFloor, lootOf } from '../src/deep.js';
import { THINGS } from '../src/things.js';

const reach = (rows, from) => {   // the squares that can be walked to from a place
    const seen = new Set([from.join(',')]), queue = [from];
    while (queue.length) { const [x, z] = queue.shift(); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz, c = rows[nz]?.[nx]; if (c && c !== '#' && !seen.has(`${nx},${nz}`)) { seen.add(`${nx},${nz}`); queue.push([nx, nz]); } } }
    return seen;
};
const find = (rows, ch) => { const out = []; rows.forEach((row, z) => [...row].forEach((c, x) => { if (c === ch) out.push([x, z]); })); return out; };

test('the Deep: a floor is the same for everyone in an hour, and another the next hour', () => {
    const h = hourOf(Date.UTC(2026, 10, 29, 20, 15));
    assert.equal(hourOf(Date.UTC(2026, 10, 29, 20, 59)), h);
    assert.deepEqual(deepFloor(h, 2).rows, deepFloor(h, 2).rows);
    assert.notDeepEqual(deepFloor(h, 2).rows, deepFloor(h + 1, 2).rows);
    assert.notDeepEqual(deepFloor(h, 2).rows, deepFloor(h, 3).rows);
});

test('the Deep: every floor of many hours — one stair up, one stair down (or the prize at the bottom), all of it walkable from where one comes in', () => {
    let pumps = 0; const hollowsAt = [0, 0, 0, 0, 0, 0], machinesAt = [0, 0, 0, 0, 0, 0];
    for (let h = 490000; h < 490040; h++) for (let f = 1; f <= DEEP.floors; f++) {
        const fl = deepFloor(h, f), rows = fl.rows;
        assert.equal(rows.length, DEEP.size);
        const up = find(rows, 'E'), down = find(rows, 'V'), prize = find(rows, 'R');
        assert.equal(up.length, 1, `${h}/${f}: one stair up`);
        if (f < DEEP.floors) assert.equal(down.length, 1, `${h}/${f}: one stair down`); else assert.equal(prize.length, 1, `${h}/${f}: the prize`);
        assert.equal(rows[up[0][1] + 1][up[0][0]], '#', 'the stair up has a wall behind it');
        const walk = reach(rows.map(r => r.replace(/[mN]/g, '#')), up[0]);
        for (const t of [...down, ...prize, ...find(rows, 'U')]) assert.ok(walk.has(t.join(',')), `${h}/${f}: ${t} can be got to`);
        for (let x = 0; x < DEEP.size; x++) assert.ok(rows[0][x] === '#' && rows[DEEP.size - 1][x] === '#', 'walled round');
        assert.ok(fl.caches.length >= 1 && fl.caches.length <= 2 + f, `${h}/${f}: caches (${fl.caches.length})`);
        // the generator: one, against a wall, stood beside from somewhere one can walk to; the machines never in the way
        const gens = find(rows, 'N');
        assert.equal(gens.length, 1, `${h}/${f}: one generator`);
        assert.equal(fl.power.at, gens[0].join(','));
        assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => walk.has(`${gens[0][0] + dx},${gens[0][1] + dz}`)), `${h}/${f}: the generator can be got to`);
        assert.deepEqual([...fl.power.order].sort((a, b) => a - b), fl.rooms.map((o, i) => i), 'every room comes back to the light');
        if (f === 1) pumps += find(rows, 'm').length;
        // the Hollow: on open floor one can walk to, none in the room one comes into, more the deeper
        for (const ho of fl.hollows) { const [x, z] = ho.home.map(Math.floor); assert.equal(rows[z][x], '.', `${h}/${f}: a Hollow on the floor`); assert.ok(walk.has(`${x},${z}`)); assert.ok(Math.abs(x - up[0][0]) + Math.abs(z - up[0][1]) > 4, 'not on the stair'); }
        hollowsAt[f] += fl.hollows.length;
        // the machines: a gun on a wall with the floor before it, drones on open floor — never in the way, more the deeper
        for (const m of fl.machines) {
            const [x, z] = m.at.map(Math.floor);
            assert.equal(rows[z][x], '.', `${h}/${f}: ${m.kind} over open floor`); assert.ok(walk.has(`${x},${z}`));
            if (m.kind === 'turret') assert.equal(rows[z - m.face[1]][x - m.face[0]], '#', 'a sentry gun has its back to a wall');
        }
        machinesAt[f] += fl.machines.length;
    }
    assert.ok(pumps > 40 * 2, `the pump hall has its pumps (${pumps})`);
    assert.ok(machinesAt[1] >= 40 * 2 && machinesAt[5] > machinesAt[1] * 2, `more machines the deeper: ${machinesAt}`);
    assert.ok(hollowsAt[1] >= 40 * 2 && hollowsAt[5] > hollowsAt[1] * 2, `more Hollow the deeper: ${hollowsAt}`);
});

test('the Deep: a cache holds what can be carried — more, the deeper', () => {
    let shallow = 0, deep = 0;
    for (let h = 1; h < 60; h++) {
        const a = lootOf(h, 1, '5,5'), b = lootOf(h, 5, '5,5');
        for (const id of [...Object.keys(a.things), ...Object.keys(b.things)]) assert.ok(THINGS[id], id);
        shallow += a.coins + Object.values(a.things).reduce((s, n) => s + n, 0); deep += b.coins + Object.values(b.things).reduce((s, n) => s + n, 0);
        assert.deepEqual(lootOf(h, 3, '7,9'), lootOf(h, 3, '7,9'), 'the same for whoever opens it');
    }
    assert.ok(deep > shallow * 1.5, `${deep} against ${shallow}`);
});
