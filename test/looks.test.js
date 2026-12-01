import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lookAtAnimal, lookAtHollow, lookAtFolk, lookAtPerson, lookAtBed, lookAtFurniture, lookAtDoor, lookAtBench, lookAtPiece, FURNISHED } from '../src/looks.js';
import { SPECIES } from '../src/animals.js';
import { HOME_PIECES } from '../src/home.js';
import { FOLK } from '../src/npcs.js';

test('every animal there is can be looked at, and what it is doing is said', () => {
    for (const kind of Object.keys(SPECIES)) { const said = lookAtAnimal(kind, 'idle'); assert.ok(said.length > 20 && said !== 'An animal.', kind); }
    assert.match(lookAtAnimal('hare', 'flee'), /going, fast/);
    assert.match(lookAtAnimal('roe', 'down'), /dead/);
    assert.equal(lookAtAnimal('unicorn', 'idle'), 'An animal.');
});

test('everything that stands in a house can be looked at', () => {
    for (const kind of Object.keys(HOME_PIECES)) assert.ok(FURNISHED.includes(kind), `${kind} has nothing said of it`);
    assert.match(lookAtFurniture('tansu', 'mine'), /Yours\.$/);
    assert.match(lookAtFurniture('tansu', 'Juniper'), /Juniper’s\.$/);
    assert.doesNotMatch(lookAtFurniture('tansu'), /Yours|’s\.$/);
});

test('the people of the village, the others who are here, the Hollow', () => {
    for (const npc of FOLK) assert.ok(lookAtFolk(npc.id, npc.name, npc.role).startsWith(npc.name), npc.id);
    assert.equal(lookAtFolk('nobody', 'Ash', 'the miller'), 'Ash, the miller.');
    assert.match(lookAtPerson('Juniper', 'A spear'), /Carrying a spear/);
    assert.doesNotMatch(lookAtPerson('Juniper'), /Carrying/);
    assert.match(lookAtHollow('hunt'), /coming for you/);
    assert.match(lookAtHollow('idle', 2), /not noticed/);
});

test('beds, doors, benches, pieces', () => {
    assert.match(lookAtBed(null, 0, false, null), /Bare/);
    assert.match(lookAtBed('Radishes', 3, true, null), /Your radishes, ripe/);
    assert.match(lookAtBed('Barley', 1, false, 'ripe in 3 h', false), /Somebody’s barley, up.*Ripe in 3 h\.$/);
    assert.notEqual(lookAtDoor('mine'), lookAtDoor(null));
    assert.match(lookAtDoor('Juniper'), /Juniper’s door/);
    assert.notEqual(lookAtDoor(null, true), lookAtDoor(null, false));
    assert.ok(lookAtBench().length > 10);
    assert.match(lookAtPiece('A lamp post', 'It lights the lane.', true), /^A lamp post, put here by you\. It lights the lane\.$/);
});
