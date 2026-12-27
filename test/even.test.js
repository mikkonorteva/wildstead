import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location = { search: '?isle' };
const { blank, soundSheet, bonusOf, levelOf, ABILITIES, SKILLS, EVEN } = await import('../src/sheet.js');
const { fighterOf } = await import('../src/combat.js');

test('on the islands everybody is as able as everybody else, whatever an older sheet says', () => {
    const old = { ...blank(), abilities: { might: 5, deft: 5, wits: 2, charm: 2, grit: 2 }, xp: { aim: 90 }, bag: ['pistol'], marks: { 'isle.well': true } };
    const now = soundSheet(old), fresh = soundSheet(blank());
    assert.deepEqual(now.abilities, fresh.abilities);
    for (const a of ABILITIES) assert.equal(now.abilities[a.id], EVEN.ability);
    for (const k of SKILLS) assert.equal(bonusOf({ ...now, bag: [] }, k.id).total, bonusOf(fresh, k.id).total);
    assert.equal(levelOf(0), levelOf(500));
    const [a, b] = [now, fresh].map(s => fighterOf(s, { id: 'x', name: 'X', at: [0, 0] }));
    assert.deepEqual([a.hp, a.apMost, a.skill.aim], [b.hp, b.apMost, b.skill.aim]);
    assert.equal(now.xp.aim, 90, 'what was learnt is kept'); assert.ok(now.marks['isle.well'] && now.bag.includes('pistol'));
});
