import test from 'node:test';
import assert from 'node:assert/strict';
import { RUINS, KINDS, APART, ruinSites, solidsOf, planOf, lookAtRuin, wallsOf, inWorld, cacheName } from '../src/ruins.js';
import { OUTDOORS, holdsOf, search, fresh } from '../src/rummage.js';
import { THINGS, blank } from '../src/sheet.js';

const rand = (seed) => { let s = seed; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
const sites = ruinSites({ area: { x0: -340, z0: -280, x1: 340, z1: 280 }, fits: (x, z) => (Math.hypot(x, z) < 80 ? null : 3), rand: rand(7) });

test('ruins: many of them, of every kind, none near another, none where they do not fit, the same each time', () => {
    assert.ok(sites.length >= 35, String(sites.length));
    for (const k of KINDS) assert.ok(sites.some(s => s.kind === k), k);
    for (const a of sites) { assert.ok(Math.hypot(...a.at) >= 80); assert.equal(a.y, 3); for (const b of sites) if (a !== b) assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) >= APART); }
    assert.deepEqual(ruinSites({ area: { x0: -340, z0: -280, x1: 340, z1: 280 }, fits: (x, z) => (Math.hypot(x, z) < 80 ? null : 3), rand: rand(7) }), sites);
});

test('ruins: each has its words, its caches within it, and what is in the way stands where it stands', () => {
    for (const k of KINDS) {
        const R = RUINS[k];
        assert.ok(R.name && R.says.length >= 3 && R.caches.length >= 1);
        for (const c of R.caches) { assert.ok(Math.hypot(...c.at) <= R.r, k + ': a cache outside it'); assert.ok(OUTDOORS.includes(c.kind), c.kind + ' is not gone through'); assert.notEqual(cacheName(c.kind), 'Something left'); }
    }
    for (const s of sites) {
        assert.ok(RUINS[s.kind].says.includes(lookAtRuin(s)));
        for (const b of solidsOf(s)) { assert.equal(b.outline.length, 4); assert.ok(b.top > s.y && b.base < s.y); for (const p of b.outline) assert.ok(Math.hypot(p[0] - s.at[0], p[1] - s.at[1]) <= RUINS[s.kind].r + 1.5, s.kind); }
    }
    const s = { at: [10, 20], yaw: Math.PI / 2 }, p = inWorld(s, [1, 0]);
    assert.ok(Math.abs(p[0] - 10) < 1e-9 && Math.abs(p[1] - 19) < 1e-9);
});

test('ruins: the farmhouse keeps a doorway, and its walls are the same for model and for walking', () => {
    for (const seed of [1, 77, 123456]) { const w = wallsOf(seed); assert.equal(w.length, 17); assert.deepEqual(wallsOf(seed), w); for (const a of w) assert.ok(a.h >= 0.3 && a.h <= 2.9 && a.x1 > a.x0 && a.z1 > a.z0); }
});

test('ruins: gone through as a house is — something in every one, real things, and not twice in a stretch', () => {
    for (const s of sites) {
        const plan = planOf(s), holds = holdsOf(plan, 5e12);
        assert.ok(holds.some(h => h?.thing), s.kind);
        for (const h of holds) if (h?.thing && h.thing !== 'coins') assert.ok(THINGS[h.thing], h.thing);
        let sheet = blank();
        assert.ok(fresh(sheet, plan, 0, 5e12));
        const got = search(sheet, plan, 0, 5e12);
        assert.ok(got && got.says);
        if (got.sheet) { sheet = got.sheet; assert.ok(!fresh(sheet, plan, 0, 5e12)); }
    }
    assert.notEqual(planOf(sites[0]).key, planOf(sites[1]).key);
});
