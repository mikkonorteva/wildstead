import { test } from 'node:test';
import assert from 'node:assert/strict';

// A house of eight metres by six, its door in the middle of the side that looks to −z.
const HOME = { outline: [[0, 0], [8, 0], [8, 6], [0, 6]], ground: 3, seed: 7, doors: [{ p: [0, 0], dir: [1, 0], out: [0, -1], u0: 3.55, u1: 4.45, top: 2 }] };

test('what stands in a house: inside its walls, not across one, the door kept clear, and not in what else stands there', async () => {
    const { planOf, whyNotIn, HOME_PIECES } = await import('../src/home.js');
    const plan = planOf(HOME), P = HOME_PIECES.tansu, at = (x, z, yaw = 0, kind = 'tansu') => ({ kind, at: [x, z], yaw, w: HOME_PIECES[kind].w, d: HOME_PIECES[kind].d, h: HOME_PIECES[kind].h });
    assert.ok(plan && plan.pieces.length > 0);
    assert.equal(whyNotIn(plan, at(-0.5, 3)), 'Not through the wall.');
    assert.equal(whyNotIn(plan, at(4, 0.5)), 'Keep the door clear.');
    const free = [[1, 1], [6.5, 1], [1.2, 2.5], [6.8, 2.5]].map(([x, z]) => at(x, z)).find(p => !whyNotIn(plan, p, []));
    assert.ok(free, 'somewhere in the house a chest of drawers stands');
    assert.equal(whyNotIn(plan, { ...free }, [{ ...free, seed: 1 }]), 'Something stands there.');
    const rug = [[2, 2], [5.5, 2], [2, 4], [5.5, 4], [4, 3]].map(([x, z]) => at(x, z, 0, 'rug')).find(p => !whyNotIn(plan, p, []));
    assert.ok(rug, 'somewhere a rug lies');
    assert.equal(whyNotIn(plan, rug, [{ ...at(rug.at[0], rug.at[1]), seed: 1 }]), null, 'a rug lies under anything');
    assert.ok(P.w > 0);
});

test('furnishing kept: made sound, drawn of, and fitted again to a house that has changed — what has no room goes back', async () => {
    const { soundRooms, piecesOf, keptOf, refit, ROOMS } = await import('../src/furnish.js');
    const { planOf } = await import('../src/home.js');
    const raw = { house: [['table', 2, 2, 0, 5], ['nonsense', 1, 1, 0, 1], ['lamp', 'x', 1, 0], ['rug', 2.004, 2.006, 1.5708, 9]], homestead: 'no', garden: [] };
    const s = soundRooms(raw);
    assert.deepEqual(Object.keys(s), ['house']);
    assert.deepEqual(s.house, [['table', 2, 2, 0, 5], ['rug', 2, 2.01, 1.57, 9]]);
    assert.equal(soundRooms({ house: Array.from({ length: 200 }, () => ['lamp', 1, 1, 0, 1]) }).house.length, ROOMS.most);
    // a house's own, taken over: every piece of it still stands where it stood
    const plan = planOf(HOME), list = keptOf(plan.pieces);
    assert.equal(list.length, plan.pieces.length);
    assert.equal(refit(plan, list).out.length, 0, 'the seed’s own furnishing fits the house it was made for');
    assert.deepEqual(piecesOf(list).map(p => p.kind), plan.pieces.map(p => p.kind));
    // the house made smaller: what stood in the part that is gone has to go
    const small = planOf({ ...HOME, outline: [[0, 0], [4.6, 0], [4.6, 6], [0, 6]], doors: [{ p: [0, 0], dir: [1, 0], out: [0, -1], u0: 1.8, u1: 2.7, top: 2 }] });
    const far = [['tansu', 7, 3, 0, 1], ...list.filter(p => p[1] < 4)];
    const fit = refit(small, far);
    assert.ok(fit.out.includes('tansu') && !fit.kept.some(p => p[1] === 7), 'out past the new wall: back in the bag');
});
