import { test } from 'node:test';
import assert from 'node:assert/strict';

test('what grows wild: mushrooms under trees, berries at the edges, nettles in the meadow — the same for everyone, back in a day', async () => {
    const { forageIn, FORAGE, soundPicked, pickedSet } = await import('../src/forage.js');
    const { THINGS } = await import('../src/things.js');
    const ground = (wood, meadow = true) => ({ wood: () => wood, wet: () => 0.5, meadow: () => meadow, clear: () => true });
    const all = (g) => { const out = []; for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) out.push(...forageIn(i, j, g)); return out; };
    const wood = all(ground(0.9)), edge = all(ground(0.3)), meadow = all(ground(0)), stone = all(ground(0, false));
    assert.ok(wood.length > 100 && wood.every(f => f.kind === 'mushrooms' || f.kind === 'rarecaps'), 'under the trees: mushrooms');
    // (and, seldom, something rare — only where each likes: the deepest woods, the wettest open ground)
    const rare = wood.filter(f => f.kind === 'rarecaps'), wet = all({ ...ground(0.2), wet: () => 0.8 }).filter(f => f.kind === 'rareherbs');
    assert.ok(rare.length > 0 && rare.length < wood.length * 0.1 && rare.every(f => FORAGE.kinds.rarecaps.things.some(([t]) => t === f.thing)), 'deep in the woods, now and then, something rare');
    assert.ok(wet.length > 0 && all(ground(0.9)).every(f => f.kind !== 'rareherbs'), 'on wet open ground, the rare herbs — and not under the trees');
    assert.ok(edge.length > 50 && edge.every(f => f.kind === 'berries'), 'at the edges: berries');
    assert.ok(meadow.length > 10 && meadow.length < wood.length && meadow.every(f => f.kind === 'nettles'), 'in the meadow: a few nettles');
    assert.equal(stone.length, 0, 'nothing where nothing grows');
    assert.equal(all({ ...ground(0.9), clear: () => false }).length, 0, 'nothing where something stands');
    for (const f of [...wood, ...edge, ...meadow]) assert.ok(THINGS[f.thing] && f.n >= 1 && f.id.length < 30, f.id);
    assert.deepEqual(forageIn(3, 7, ground(0.9)), forageIn(3, 7, ground(0.9)), 'the same, every time');
    // picked: gone till it grows back
    const now = 1e12, list = soundPicked([[wood[0].id, now - 1000], [wood[1].id, now - FORAGE.regrow - 1], ['x'], 'no'], now);
    assert.deepEqual(list.map(e => e[0]), [wood[0].id]);
    assert.ok(pickedSet(list, now).has(wood[0].id) && !pickedSet(list, now).has(wood[1].id));
});
