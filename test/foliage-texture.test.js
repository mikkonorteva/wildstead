import test from 'node:test';
import assert from 'node:assert/strict';
import { foliageMipmaps } from '../src/core/foliage-texture.js';

test('transparent white and matte-contaminated edges cannot produce a pale mip rim', () => {
    const n = 32, source = new Uint8Array(n * n * 4);
    for (let i = 0; i < n * n; i++) source.set([255, 255, 255, 0], i * 4);
    for (let y = 8; y < 24; y++) for (let x = 8; x < 24; x++) source.set([60, 110, 35, 253], (y * n + x) * 4);
    source.set([245, 245, 245, 110], (8 * n + 7) * 4);
    const before = source.slice(), levels = foliageMipmaps(source, n, n);
    assert.deepEqual(source, before, 'input is not modified');
    assert.equal(levels.length, 6);
    for (let i = 3; i < source.length; i += 4) assert.equal(levels[0].data[i], source[i], 'original alpha is retained');
    for (const level of levels) for (let i = 0; i < level.data.length; i += 4) {
        assert.ok(Math.abs(level.data[i] - 60) <= 1);
        assert.ok(Math.abs(level.data[i + 1] - 110) <= 1);
        assert.ok(Math.abs(level.data[i + 2] - 35) <= 1);
    }
    for (const level of levels.slice(0, 4)) {
        let visible = 0; for (let i = 3; i < level.data.length; i += 4) if (level.data[i] >= 255 * 0.42) visible++;
        assert.ok(Math.abs(visible / (level.width * level.height) - 0.25) < 0.025, 'cutout coverage survives minification');
    }
});

test('transparent and opaque rectangular maps remain valid through the full mip chain', () => {
    for (const alpha of [0, 255]) {
        const data = new Uint8Array(8 * 4 * 4); for (let i = 0; i < data.length; i += 4) data.set([110, 70, 40, alpha], i);
        const levels = foliageMipmaps(data, 8, 4);
        assert.deepEqual(levels.map(m => [m.width, m.height]), [[8,4],[4,2],[2,1],[1,1]]);
        for (const level of levels) for (let i = 3; i < level.data.length; i += 4) assert.equal(level.data[i], alpha);
    }
});
