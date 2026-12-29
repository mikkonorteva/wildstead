// The small life of the islands (src/flutter.js): each where it belongs, and out of the way.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { search: '?isle' };
const isle = await import('../src/isle/isle.js');
const { growing, moodOf } = await import('../src/verdure.js');
const { settle, step, SMALL, MOST } = await import('../src/flutter.js');
const grown = (l) => { const g = growing(l, { skin: isle.skinOf, shore: isle.shoreOf, trail: isle.wayFar, wood: isle.woodOf, fresh: l.id === 'home' ? isle.freshFar : () => 60, paved: isle.pavedAt, trees: [], shrubs: [], walls: [], keep: [] }); for (;;) { const r = g.next(); if (r.done) return r.value; } };
const lives = (l, share = 1) => settle(l, grown(l), { shore: isle.shoreOf, share, trees: [[l.x0 + l.wide / 2, l.z0 + l.deep / 2, 'oak', 8, 3]] });
const home = isle.LANDS.find(l => l.id === 'home'), many = (list, k) => list.filter(c => c.kind === k).length;
const sand = (x, z) => isle.skinOf(x, z) === 'sand' && isle.shoreOf(x, z) > 0.3;
function run(life, more, seconds, dt = 0.1) { const all = []; for (let t = 0; t < seconds; t += dt) { const seen = []; const fled = step(life, { t: 500 + t, seconds: dt, eye: [0, 0], me: null, hour: 12, rain: false, groundAt: () => 1, sea: 0, sand, ...more }, (...p) => seen.push(p)); all.push({ seen, fled }); } return all; }

test('every island has some small life, never more than is drawn, and the cold ones no butterflies', () => {
    for (const l of isle.LANDS) {
        const list = lives(l), cold = moodOf(l).dry > 0.5;
        assert.ok(list.length > 2, `${l.id}: ${list.length}`);
        for (const c of list) assert.ok(SMALL.includes(c.kind) && c.at.every(Number.isFinite), l.id);
        for (const k of SMALL) assert.ok(many(list, k) <= 700 && MOST[k] > 0, `${l.id}: ${k}`);
        if (cold) assert.equal(many(list, 'butterfly') + many(list, 'gull') + many(list, 'firefly'), 0, l.id);
    }
    assert.ok(many(lives(home), 'butterfly') > 15 && many(lives(home), 'dragonfly') > 3 && many(lives(home), 'gull') > 2 && many(lives(home), 'crab') > 4);
    assert.ok(many(lives(home, 0.6), 'butterfly') < many(lives(home), 'butterfly'));
});
test('butterflies by day and when it is dry, fireflies by night, and all of it goes smoothly', () => {
    const near = lives(home).filter(c => Math.hypot(...c.at) < 40), kinds = (more) => new Set(run(near, more, 12).at(-1).seen.map(p => p[0]));
    assert.ok(kinds({ hour: 12 }).has('butterfly') && !kinds({ hour: 12 }).has('firefly'));
    assert.ok(!kinds({ hour: 12, rain: true }).has('butterfly'));
    assert.ok(kinds({ hour: 23 }).has('firefly') && !kinds({ hour: 23 }).has('butterfly'));
    const one = near.find(c => c.kind === 'butterfly'), eye = one.at; let was = null;
    for (const { seen } of run([one], { eye }, 60, 0.05)) { const [, x, y, z, ...rest] = seen[0]; assert.ok([x, y, z, ...rest].every(Number.isFinite)); if (was) assert.ok(Math.hypot(x - was[0], y - was[1], z - was[2]) < 0.4); was = [x, y, z]; assert.ok(Math.hypot(x - eye[0], z - eye[1]) < 7 && y > 1); }
});
test('a gull flies up when one comes near and comes back down; a crab keeps to the sand and digs itself in', () => {
    const gull = { ...lives(home).find(c => c.kind === 'gull' && !c.roams), up: false, k: 0, till: 1e9 };
    const up = run([gull], { eye: gull.at, me: gull.at }, 8);
    assert.equal(up.filter(f => f.fled.length).length, 1); assert.ok(up.at(-1).seen[0][2] > 4);
    let was = null; for (const { seen: [p] } of run([gull], { eye: gull.at, me: null, hour: 23 }, 80)) { if (was) assert.ok(Math.hypot(p[1] - was[1], p[2] - was[2], p[3] - was[3]) < 1.2); was = p; }
    const crab = lives(home).find(c => c.kind === 'crab'); run([crab], { eye: crab.at }, 60);
    assert.ok(sand(...crab.p) || Math.hypot(crab.p[0] - crab.at[0], crab.p[1] - crab.at[1]) < 0.01);
    const by = [crab.p[0] + 1, crab.p[1]]; for (let i = 0; i < 3; i++) run([crab], { eye: crab.at, me: [...crab.p] }, 4);
    assert.equal(crab.hid, 1); run([crab], { eye: crab.at, me: null }, 14); assert.ok(crab.hid < 1, 'out again'); assert.ok(by);
});
