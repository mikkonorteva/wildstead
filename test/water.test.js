import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES, BRIDGES, LEVEL, shoreFar, onBridge, carved, deepSolids } from '../src/water.js';
import { settled } from '../src/village.js';
import { LAND } from '../src/terrain.js';
import { wildHeight, topOfCell } from '../src/eco.js';

test('the waters keep clear of the land people dig and of every village', () => {
    for (let x = LAND.x0; x <= LAND.x0 + LAND.wide; x += 2) for (const z of [LAND.z0, LAND.z0 + LAND.deep]) assert.ok(shoreFar(x, z) > 8);
    for (let z = LAND.z0; z <= LAND.z0 + LAND.deep; z += 2) for (const x of [LAND.x0, LAND.x0 + LAND.wide]) assert.ok(shoreFar(x, z) > 8);
    for (const v of settled().villages) for (const p of v.wall.outline) assert.ok(shoreFar(p[0], p[1]) > 25, 'a wall by the water: ' + v.id);
});

test('the river comes by the village, and a path that meets it has a bridge: no path goes into a lake', () => {
    const wend = COURSES.find(c => c.id === 'wend');
    assert.ok(wend.line.some(p => Math.hypot(p.x, p.z - 100) < 60), 'it is seen from the village');
    assert.ok(BRIDGES.length >= 1);
    for (const g of BRIDGES) { assert.ok(Math.abs(Math.hypot(...g.dir) - 1) < 1e-9 && g.long > 20 && g.long < 60); for (const s of [-1, 1]) assert.ok(shoreFar(g.at[0] + g.dir[0] * s * g.long / 2, g.at[1] + g.dir[1] * s * g.long / 2) > 1.5, 'its end is on the bank'); }
    for (const line of settled().paths) for (let i = 0; i + 1 < line.length; i++) for (let t = 0; t <= 1; t += 0.02) {
        const x = line[i][0] + (line[i + 1][0] - line[i][0]) * t, z = line[i][1] + (line[i + 1][1] - line[i][1]) * t;
        if (shoreFar(x, z) < 0) assert.ok(onBridge(x, z), 'a path in the water at ' + Math.round(x) + ',' + Math.round(z));
    }
});

test('the country is cut to the water: deep in the middle, untouched far off', () => {
    const wend = COURSES.find(c => c.id === 'wend'), mid = wend.line.find(p => p.x > -300 && p.x < 300);
    assert.ok(carved(5, mid.x, mid.z) < LEVEL - 1.5);
    assert.ok(Math.round(wildHeight(mid.x, mid.z)) <= -2);
    assert.equal(carved(12, 0, -600), 12);
    assert.equal(carved(40, mid.x, mid.z), carved(0, mid.x, mid.z), 'the bed is the bed whatever stood there');
    assert.ok(topOfCell(Math.floor(mid.x / 2) * 2, Math.floor(mid.z / 2) * 2, 2) <= -2);
});

test('the deep water is in the way — and a bridge is walked over', () => {
    const solids = deepSolids(), inside = (o, x, z) => { let is = false; for (let p = 0, q = o.length - 1; p < o.length; q = p++) { const a = o[p], c = o[q]; if ((a[1] > z) !== (c[1] > z) && x < a[0] + ((z - a[1]) / (c[1] - a[1])) * (c[0] - a[0])) is = !is; } return is; };
    assert.ok(solids.length > 300);
    for (const s of solids.filter(s => s.top > 5)) { assert.equal(s.outline.length, 4); assert.ok(s.base < LEVEL - 3); for (const p of s.outline) assert.ok(shoreFar(p[0], p[1]) < -0.4, 'a wall of water on dry land'); }
    for (const g of BRIDGES) for (let al = -g.long / 2 + 0.3; al < g.long / 2; al += 1) { const x = g.at[0] + g.dir[0] * al, z = g.at[1] + g.dir[1] * al; assert.ok(!solids.some(s => s.top > 0 && inside(s.outline, x, z)), 'something stands on the deck'); assert.ok(solids.some(s => Math.abs(s.top + 0.02) < 1e-9 && inside(s.outline, x, z)), 'the deck is there to stand on'); }
    const mid = COURSES[0].line[150];
    assert.ok(onBridge(mid.x, mid.z, 6) || solids.some(s => inside(s.outline, mid.x, mid.z)));
});
