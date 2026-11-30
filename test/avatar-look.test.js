import test from 'node:test';
import assert from 'node:assert/strict';
import { FIELDS, randomLook, fixLook, lookKey, keyLook, partsOf } from '../src/core/look.js';

const legacy = '0.1.1.3.3.15.0.1.3.0.3.2.0';
test('saved legacy looks retain every original field and default blush off', () => {
    const look = keyLook(legacy);
    assert.ok(look);
    assert.deepEqual(FIELDS.slice(0, -1).map(f => look[f]), legacy.split('.').map(Number));
    assert.equal(look.blush, 0);
    assert.deepEqual(keyLook(lookKey(look)), look);
    assert.ok(!partsOf(look).includes('blush'));
});
test('blush survives persistence and is independent of lashes', () => {
    for (const lashes of [0, 1]) for (const blush of [0, 1]) {
        const look = { ...keyLook(legacy), lashes, blush };
        const restored = keyLook(lookKey(look));
        assert.deepEqual(restored, look);
        assert.equal(partsOf(restored).includes('blush'), !!blush);
        assert.equal(partsOf(restored).includes('lashes'), !!lashes);
    }
});
test('a visor preserves the head and blush while excluding overlapping glasses', () => {
    const look = fixLook({ ...keyLook(legacy), blush: 1, lashes: 1, acc: 16 | 1 | 2 | 8 });
    assert.equal(look.acc, 16 | 8);
    assert.equal(look.blush, 1);
    assert.ok(partsOf(look).includes('blush'));
    assert.ok(partsOf(look).includes('lashes'));
    assert.ok(partsOf(look).includes('hair_swept'));
    assert.ok(partsOf(look).includes('ears'));
    assert.ok(partsOf({ ...look, acc: 0 }).includes('blush'));
});
test('random/default looks are serious and malformed keys are rejected', () => {
    const look = randomLook(() => .4);
    assert.equal(look.blush, 0);
    assert.deepEqual(keyLook(lookKey(look)), look);
    assert.equal(lookKey({ ...look, blush: undefined }).split('.').at(-1), '0');
    for (const key of [legacy+'.2', legacy+'.-1', legacy+'.yes', legacy+'.', legacy+'.0.1', 'x', null]) {
        assert.equal(keyLook(key), null, String(key));
    }
});
