import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPECIES, GESTURES, homesOf, animalOf, step, poseOf, scared, awake, sequenceOf } from '../src/animals.js';

const area = { x0: -100, z0: -100, x1: 100, z1: 100 }, anywhere = () => true;
const sound = (v) => (Array.isArray(v) ? v.every(sound) : Number.isFinite(v));

test('every kind is whole: a gesture it can do, a shape, sensible distances', () => {
    for (const [kind, sp] of Object.entries(SPECIES)) {
        assert.ok(GESTURES[sp.gesture], `${kind}: its gesture`);
        assert.ok(sp.shy < sp.wary, `${kind}: seen before it is fled from`);
        assert.ok(sp.run > sp.walk, `${kind}: runs faster than it walks`);
        assert.ok(sp.shape.body.length === 3 && sp.shape.head.length === 3, `${kind}: a body and a head`);
    }
});

test('where they live is the same every time', () => {
    const a = homesOf({ area, fits: anywhere, rand: sequenceOf(7) }), b = homesOf({ area, fits: anywhere, rand: sequenceOf(7) });
    assert.deepEqual(a, b);
    assert.equal(a.length, Object.values(SPECIES).reduce((n, sp) => n + sp.n * sp.band, 0));
    assert.equal(new Set(a.map(h => h.id)).size, a.length);
});

test('a kind that fits nowhere lives nowhere', () => {
    const homes = homesOf({ area, fits: (kind) => kind !== 'moose', rand: sequenceOf(3) });
    assert.ok(!homes.some(h => h.kind === 'moose'));
});

test('left alone for an hour of its day, each one stays near home and whole', () => {
    for (const kind of Object.keys(SPECIES)) {
        const rand = sequenceOf(11), a = animalOf({ id: kind, kind, home: [0, 0], seed: 12345 }), hour = SPECIES[kind].awake === 'night' ? 23 : 17;
        for (let i = 0; i < 3600 * 20; i++) {
            step(a, 0.05, { hour, free: anywhere, rand });
            if (i % 200 === 0) { const p = poseOf(a); assert.ok(sound([a.at, a.yaw, a.up, p.legs, p.head, p.tail, p.body, p.lift, p.drop, p.neck, p.ears, p.curl, p.wings]), `${kind}: a number that is not one (${a.state})`); }
        }
        assert.ok(Math.hypot(a.at[0], a.at[1]) < SPECIES[kind].range + 40, `${kind}: wandered off to ${a.at}`);
    }
});

test('the shy ones run from someone who walks up to them, and end up further off', () => {
    for (const kind of ['hare', 'fox', 'roe', 'squirrel']) {
        const rand = sequenceOf(5), a = animalOf({ id: kind, kind, home: [0, 0], seed: 99 }), threat = { at: [SPECIES[kind].shy * 0.7, 0], fast: false };
        let fled = false;
        for (let i = 0; i < 200; i++) { step(a, 0.05, { threat, hour: 17, free: anywhere, rand }); fled ||= a.state === 'flee'; }
        assert.ok(fled, `${kind}: did not run`);
        assert.ok(Math.hypot(a.at[0] - threat.at[0], a.at[1] - threat.at[1]) > SPECIES[kind].shy, `${kind}: still within reach`);
    }
});

test('seen from further off, it stops and looks — and a bold one looks, and does not run', () => {
    const rand = sequenceOf(5), roe = animalOf({ id: 'roe', kind: 'roe', home: [0, 0], seed: 4 });
    step(roe, 0.05, { threat: { at: [SPECIES.roe.wary * 0.9, 0], fast: false }, hour: 12, free: anywhere, rand });
    assert.equal(roe.state, 'alert');
    const bear = animalOf({ id: 'bear', kind: 'bear', home: [0, 0], seed: 4 });
    for (let i = 0; i < 40; i++) step(bear, 0.05, { threat: { at: [SPECIES.bear.shy * 0.8, 0], fast: false }, hour: 12, free: anywhere, rand });
    assert.equal(bear.state, 'stare');
});

test('a hedgehog curls; a crow takes off and comes down again', () => {
    const rand = sequenceOf(8), hog = animalOf({ id: 'h', kind: 'hedgehog', home: [0, 0], seed: 1 });
    step(hog, 0.05, { threat: { at: [1, 0], fast: false }, hour: 23, free: anywhere, rand });
    assert.equal(hog.state, 'curl');
    assert.ok(poseOf(hog).curl >= 0);
    const crow = animalOf({ id: 'c', kind: 'crow', home: [0, 0], seed: 1 });
    let high = 0;
    for (let i = 0; i < 400; i++) { step(crow, 0.05, { threat: i < 20 ? { at: [2, 0], fast: false } : null, hour: 12, free: anywhere, rand }); high = Math.max(high, crow.up); }
    assert.ok(high > 2, 'it never left the ground');
    for (let i = 0; i < 2000 && crow.state === 'fly'; i++) step(crow, 0.05, { hour: 12, free: anywhere, rand });
    for (let i = 0; i < 40; i++) step(crow, 0.05, { hour: 12, free: () => true, rand: () => 0.9 });
    assert.ok(crow.up < 0.01, `still ${crow.up} m up`);
});

test('out of its hours it goes home and lies down; a shot wakes and scatters', () => {
    const rand = sequenceOf(2), roe = animalOf({ id: 'roe', kind: 'roe', home: [0, 0], seed: 4 });
    assert.equal(awake('roe', 23), false);
    for (let i = 0; i < 400; i++) step(roe, 0.05, { hour: 23, free: anywhere, rand });
    assert.equal(roe.state, 'rest');
    scared(roe, [3, 0]);
    assert.equal(roe.state, 'flee');
});

test('one that is scared at the water runs along it, not into it, and does not stand there twitching', () => {
    const free = (x) => x < 10;   // (water from x = 10 on)
    for (const seed of [98, 99, 100, 101]) {
        const rand = sequenceOf(5), a = animalOf({ id: 'hare', kind: 'hare', home: [8, 0], seed });
        let turned = 0;
        for (let i = 0; i < 100; i++) { const was = a.yaw; step(a, 0.05, { threat: { at: [2, 0], fast: true }, hour: 12, free, rand }); assert.ok(a.at[0] < 10); turned += Math.abs(Math.atan2(Math.sin(a.yaw - was), Math.cos(a.yaw - was))); }
        assert.ok(Math.hypot(a.at[0] - 2, a.at[1]) > SPECIES.hare.shy, `still near, at ${a.at}`);
        assert.ok(turned < 9, `it turned ${turned.toFixed(1)} radians in five seconds`);
    }
    const a = animalOf({ id: 'hare', kind: 'hare', home: [0, 0], seed: 5 });   // nowhere to go: it keeps still
    let yaw = null, moved = 0;
    for (let i = 0; i < 100; i++) { step(a, 0.05, { threat: { at: [2, 0], fast: true }, hour: 12, free: (x, z) => Math.hypot(x, z) < 0.3, rand: Math.random }); if (yaw !== null) moved += Math.abs(a.yaw - yaw); yaw = a.yaw; }
    assert.ok(moved < 4, `cornered, it turned ${moved}`);
});
