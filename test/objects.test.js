// The things of the village as they are built (src/models): each piece within the ground it takes, each place out in
// the wild built the same every time and as high as it says, every sign readable as lines.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kit } from '../src/models/kit.js';
import { PIECE_MODELS } from '../src/models/pieces.js';
import { WILD_MODELS } from '../src/models/wilds.js';
import { strokesOf } from '../src/models/signs.js';
import { PIECES } from '../src/placing.js';
import { SIGNS } from '../src/relics.js';
import { buildBenches } from '../src/benches.js';

// Where what is built stands: [x0, x1, y0, y1, z0, z1] of every layer but the light and the shade laid on the ground.
function extent(k) {
    const e = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
    for (const [layer, mesh] of Object.entries(k.meshes)) {
        if (layer === 'pool' || layer === 'shade') continue;
        for (let i = 0; i < mesh.position.length; i += 3) for (let a = 0; a < 3; a++) { e[a * 2] = Math.min(e[a * 2], mesh.position[i + a]); e[a * 2 + 1] = Math.max(e[a * 2 + 1], mesh.position[i + a]); }
    }
    return e;
}

test('every piece that can be put down is built, within the ground it takes, and about as high as it stands', () => {
    for (const id of Object.keys(PIECES)) {
        assert.ok(PIECE_MODELS[id], `${id} is built`);
        const k = kit(['solid']);
        PIECE_MODELS[id](k);
        const [x0, x1, , y1, z0, z1] = extent(k), [wide, deep] = PIECES[id].size, slack = 0.01;
        assert.ok(x0 >= -wide / 2 - slack && x1 <= wide / 2 + slack, `${id}: ${x0.toFixed(3)}…${x1.toFixed(3)} across, within ${wide}`);
        assert.ok(z0 >= -deep / 2 - slack && z1 <= deep / 2 + slack, `${id}: ${z0.toFixed(3)}…${z1.toFixed(3)} deep, within ${deep}`);
        if (PIECES[id].solid) assert.ok(y1 >= PIECES[id].solid - 0.05, `${id}: ${y1.toFixed(2)} high, solid to ${PIECES[id].solid}`);
        assert.ok(k.meshes.solid.index.length / 3 < 2500, `${id}: few enough triangles`);
    }
});

test('the places in the wild are built the same every time, and say truly how high they stand', () => {
    for (const kind of Object.keys(WILD_MODELS)) {
        const a = kit(['solid']), b = kit(['solid']), high = WILD_MODELS[kind](a);
        WILD_MODELS[kind](b);
        assert.deepEqual(a.meshes.solid.position, b.meshes.solid.position, `${kind} is the same twice`);
        assert.ok(Number.isFinite(high) && high > 0, `${kind}: ${high}`);
        const top = extent(a)[3];
        if (kind !== 'relay') assert.ok(Math.abs(top - high) < 0.6, `${kind}: says ${high.toFixed(2)}, stands ${top.toFixed(2)}`);   // (the Lantern's name hangs low, by its door)
    }
    const lantern = kit(['solid']);
    WILD_MODELS.relay(lantern);
    assert.ok(lantern.meshes.lamp?.index.length > 0, 'the Lantern has its glass, to be lit');
});

test('every sign reads as lines on its square', () => {
    for (const s of SIGNS) {
        const { lines, dots } = strokesOf(s.id);
        assert.ok(lines.length + dots.length > 0, s.id);
        for (const line of lines) for (const [x, y] of line) assert.ok(x >= 0 && x <= 24 && y >= 0 && y <= 24, `${s.id}: ${x}, ${y}`);
    }
});

test('the benches along the lane are where they were: two seats each, one mesh for all of them', () => {
    const plots = [0, 1, 2, 3, 4].map(id => ({ id, outline: [[id * 12, 0], [id * 12 + 10, 0], [id * 12 + 10, 10], [id * 12, 10]] }));
    const { group, seats, near } = buildBenches(plots);
    assert.equal(seats.length, 2);
    assert.deepEqual(seats[0].at, [12 + 1.4, -0.75]);
    assert.equal(seats[0].spots.length, 2);
    assert.equal(near(12 + 1.02, -0.75, 0.1)?.spot, seats[0].spots[0]);
    let meshes = 0;
    group.traverse(o => { if (o.isMesh) meshes++; });
    assert.equal(meshes, 1);
});
