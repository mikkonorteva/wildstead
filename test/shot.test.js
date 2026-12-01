import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIGHTS, canShoot, coneOf, spray, hitOf, partOf, shotAt, pelletShare } from '../src/shot.js';
import { WEAPONS, FOES, PARTS, blowOf, foeOf, fighterOf, startFight, opened, whoseTurn } from '../src/combat.js';

const hollow = (id, x, z, more = {}) => ({ id, at: [x, 0, z], h: 1.8, r: 0.3, yaw: 0, ...more });   // faces −z at yaw 0
const eye = [0, 1.62, 10];   // ten metres south of the origin, looking north (−z)

test('shot: every gun can be shot through the eyes, and nothing else can', () => {
    for (const [id, w] of Object.entries(WEAPONS)) assert.equal(canShoot(id), w.kind === 'shot', id);
    for (const id of Object.keys(SIGHTS)) assert.ok(SIGHTS[id].aimed < SIGHTS[id].cone && SIGHTS[id].fov < 62, id);
});

test('shot: along the sights is truer than from the hip; moving, in the air, unpractised, wider', () => {
    const hip = coneOf('rifle'), aimed = coneOf('rifle', { aimed: true });
    assert.ok(aimed < hip / 5);
    assert.ok(coneOf('pistol', { moving: true }) > coneOf('pistol'));
    assert.ok(coneOf('pistol', { air: true }) > coneOf('pistol', { moving: true }));
    assert.ok(coneOf('pistol', { skill: 8 }) < coneOf('pistol', { skill: 0 }));
    // the spray stays within its cone
    for (let k = 0; k < 50; k++) {
        const w = spray([0, 0, -1], 0.05, Math.random(), Math.random());
        assert.ok(Math.abs(Math.hypot(...w) - 1) < 1e-9 && Math.acos(-w[2]) <= 0.05 + 1e-9);
    }
});

test('shot: the part of the body the line meets — head, torso, arms, legs — and the nearest of them first', () => {
    const at = (y) => hitOf(eye, normal([0, y - 1.62, -10]), [hollow('h', 0, 0)]);
    assert.equal(at(1.7).part, 'head');
    assert.equal(at(1.2).part, 'torso');
    assert.equal(at(0.5).part, 'legs');
    assert.equal(hitOf(eye, normal([0.27, 1.2 - 1.62, -10]), [hollow('h', 0, 0)]).part, 'arms', 'the side of it, seen from in front');
    assert.equal(partOf(hollow('h', 0, 0, { yaw: Math.PI / 2 }), [0, 1.2, 0.3]), 'arms', 'turned side on: its front is its side');
    assert.equal(hitOf(eye, normal([0, -0.4, -10]), [hollow('far', 0, -5), hollow('near', 0, 0)]).id, 'near');
    assert.equal(hitOf(eye, normal([1, 0, -10]), [hollow('h', 0, 0)]), null, 'wide of it');
    assert.equal(hitOf(eye, normal([0, -0.4, -10]), [hollow('h', 0, 0)], { reach: 5 }), null, 'out of reach');
    assert.equal(hitOf(eye, normal([0, -0.4, -10]), [hollow('h', 0, 0)], { solid: (x, y, z) => z < 5 && z > 4 }), null, 'a wall between');
    assert.equal(hitOf(eye, normal([0, -0.4, -10]), [hollow('h', 0, 0)], { solid: (x, y, z) => z < -1 }).id, 'h', 'a wall behind it is no matter');
});

test('shot: a shotgun is pellets — most of them on the part hit; a rifle along its sights hits where it is aimed', () => {
    let n = 0; const rand = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
    const close = shotAt('shotgun', { eye: [0, 1.62, 4], aim: normal([0, -0.42, -4]), targets: [hollow('h', 0, 0)], aimed: true, solid: () => false, rand });
    assert.equal(close.ways.length, SIGHTS.shotgun.pellets);
    assert.ok(close.hit && close.hit.pellets >= 4, `close to, most pellets hit (${close.hit?.pellets})`);
    assert.equal(pelletShare('shotgun', 2), 0.5); assert.equal(pelletShare('rifle', 1), 1);
    const sniped = shotAt('rifle', { eye: [0, 1.62, 60], aim: normal([0, 1.68 - 1.62, -60]), targets: [hollow('h', 0, 0)], aimed: true, skill: 5, solid: () => false, rand });
    assert.equal(sniped.hit?.part, 'head');
});

test('shot: what it does is what a hit in the fight does — and the fight it begins is one’s own to begin', () => {
    const foe = foeOf('hollow', { id: 'h1', at: [0, 0] });
    const head = blowOf({ wits: 3, might: 2 }, foe, WEAPONS.rifle, 'head', 30, () => 0.5), body = blowOf({ wits: 3, might: 2 }, foe, WEAPONS.rifle, 'torso', 30, () => 0.5);
    assert.ok(head.dmg > body.dmg && head.dmg >= FOES.hollow.hp, `a rifle in the head puts one down (${head.dmg})`);
    const sheet = { abilities: { might: 2, grit: 2, deft: 1, wits: 1, heart: 1 }, skills: {}, bag: ['pistol', 'rounds'], goods: { rounds: 5 }, marks: {}, xp: 0, level: 1 };
    let me;
    try { me = fighterOf(sheet, { id: 'me', name: 'You', at: [0, 5], weapon: 'pistol' }); } catch { me = { id: 'me', side: 'us', seq: 0, hp: 20, most: 20, ap: 0, apMost: 5, hurt: {}, guard: 0 }; }
    const quick = { ...foeOf('hollow', { id: 'h2', at: [1, 1] }), seq: 99 };
    const fight = startFight([me, foe, quick], { first: 'me' });
    assert.equal(whoseTurn(fight).id, 'me', 'who shot first goes first, however quick they are');
    const after = opened(fight, { by: 'me', at: 'h1', part: 'legs', dmg: 6, crit: true });
    assert.equal(after.fighters.h1.hp, FOES.hollow.hp - 6);
    assert.ok(after.fighters.h1.hurt.legs, 'a crippling shot to the legs');
    assert.equal(after.log.at(-1).opening, true);
    assert.ok(opened(fight, { by: 'me', at: 'h1', dmg: 999 }).fighters.h1.down);
    assert.equal(opened(fight, { by: 'me', at: null }).log.at(-1).kind, 'missed');
    assert.equal(fight.fighters.h1.hp, FOES.hollow.hp, 'the fight it was given is as it was');
    assert.ok(PARTS.head.times > PARTS.legs.times);
});

function normal(v) { const l = Math.hypot(...v); return v.map(n => n / l); }
