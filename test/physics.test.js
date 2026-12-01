import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, bodyOf, step, shove, pushedBy } from '../src/physics.js';

// a world: flat at 0 for x < 0, a slope falling to the east beyond, a wall at x = 12
const world = { ground: (x) => (x < 0 ? 0 : -0.25 * x), wall: (x) => x > 12 };
const flat = { ground: () => 0, wall: (x, z) => x > 5 || x < -5 || z > 5 || z < -5 };
const run = (bodies, w, seconds) => { const all = []; for (let t = 0; t < seconds; t += 1 / 60) all.push(...step(bodies, w, 1 / 60)); return all; };

test('physics: dropped, a ball bounces and comes to rest on the ground; a boulder barely bounces', () => {
    const ball = bodyOf('b', 'ball', [-3, 2, 0]), rock = bodyOf('r', 'boulder', [-1, 2, 0]);
    ball.still = rock.still = false;
    let highest = 0, landed = false;
    for (let t = 0; t < 6; t += 1 / 60) { step([ball, rock], flat, 1 / 60); if (ball.at[1] <= KINDS.ball.r + 0.01) landed = true; else if (landed) highest = Math.max(highest, ball.at[1]); }
    assert.ok(highest > 0.6, `it bounced (${highest.toFixed(2)} m)`);
    assert.ok(ball.still && Math.abs(ball.at[1] - KINDS.ball.r) < 0.05, 'and lies on the ground');
    assert.ok(rock.still && Math.abs(rock.at[1] - KINDS.boulder.r) < 0.05);
});

test('physics: on a slope a boulder rolls away downhill, faster and faster, until a wall stops it', () => {
    const rock = bodyOf('r', 'boulder', [1, -0.25, 0]);
    shove(rock, [0.2, 0]);
    run([rock], world, 3);
    assert.ok(rock.at[0] > 4 && rock.v[0] > 2, `downhill (${rock.at[0].toFixed(1)} m, ${rock.v[0].toFixed(1)} m/s)`);
    const hits = run([rock], world, 8);
    assert.ok(rock.at[0] <= 12.01, 'not through the wall');
    assert.ok(hits.some(h => h.hit === 'wall'), 'it struck it');
    assert.notDeepEqual(rock.turn, [0, 0, 0, 1], 'it rolled, and is drawn turned');
});

test('physics: a ball kicked into another passes its speed on; walking into a boulder hardly moves it', () => {
    const a = bodyOf('a', 'ball', [-4, 0, 0]), b = bodyOf('b', 'ball', [-2, 0, 0]);
    shove(a, [4, 0]);
    run([a, b], flat, 0.6);
    assert.ok(!b.still && b.v[0] > 1.5 && a.v[0] < b.v[0], `struck, it goes on (${b.v[0].toFixed(2)} m/s) and the kicker slows`);
    const rock = bodyOf('r', 'boulder', [0, 0, 0]), ball = bodyOf('c', 'ball', [0, 0, 3]);
    const toRock = pushedBy(rock, [-0.9, 0, 0], [1, 0], 2.3), toBall = pushedBy(ball, [0, 0, 2.6], [0, 1], 2.3);
    assert.ok(toRock && toBall && Math.hypot(...toBall) > 4 * Math.hypot(...toRock), 'a ball flies, a boulder creeps');
    assert.equal(pushedBy(rock, [-0.9, 0, 0], [0, 1], 2.3), null, 'walking past it: nothing');
    assert.equal(pushedBy(rock, [-3, 0, 0], [1, 0], 2.3), null, 'too far off');
});

test('physics: what is still is left alone, and what stops goes still', () => {
    const b = bodyOf('b', 'barrel', [0, 0, 0]);
    assert.deepEqual(step([b], flat, 1 / 60), []);
    shove(b, [2, 0]);
    run([b], flat, 4);
    assert.ok(b.still && b.at[0] > 0.3 && b.at[0] < 2, `slid a little, and stopped (${b.at[0].toFixed(2)} m)`);
});

test('physics: where things were left is kept — the latest word on each, whoever said it', async () => {
    const { soundBodies, latestBodies, leftAt, BODIES_KEPT } = await import('../src/physics.js');
    const b = bodyOf('ball.0', 'ball', [1, 0, 2]);
    let mine = leftAt([], b, 100);
    assert.deepEqual(mine, [['ball.0', 1, 0.22, 2, 100]]);
    b.at = [5, 0.22, 5]; mine = leftAt(mine, b, 200);
    assert.equal(mine.length, 1, 'the newest of each');
    const theirs = [['ball.0', 9, 0.22, 9, 150], ['barrel.1', 3, 0.38, 3, 50]];
    const latest = latestBodies([mine, theirs]);
    assert.deepEqual(latest.get('ball.0'), ['ball.0', 5, 0.22, 5, 200]);
    assert.deepEqual(latest.get('barrel.1'), ['barrel.1', 3, 0.38, 3, 50]);
    assert.deepEqual(soundBodies([['x', 1, 2, 'a', 4], 'no', ['y', 1, 2, 3, -1]]), []);
    let many = []; for (let i = 0; i < 60; i++) many = leftAt(many, { id: 'b' + i, at: [i, 0, 0] }, i + 1);
    assert.equal(many.length, BODIES_KEPT);
});
