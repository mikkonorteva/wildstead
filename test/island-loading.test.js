import test from 'node:test';
import assert from 'node:assert/strict';
import { playback, wakeOutput } from '../src/core/playback.js';

test('instruments share an output, a suspended device gets no frame-by-frame resume queue', async () => {
    const saved = globalThis.AudioContext;
    let opened = 0, requests = 0, ready;
    const active = new Promise(resolve => { ready = resolve; });
    globalThis.AudioContext = class {
        constructor() { opened++; this.state = 'suspended'; }
        resume() { requests++; return active; }
    };
    try {
        const first = playback();
        for (let frame = 0; frame < 100; frame++) {
            assert.equal(playback(), first);
            wakeOutput(first);
        }
        assert.equal(opened, 1);
        assert.equal(requests, 1);
        wakeOutput(first, true); // an actual gesture may unblock autoplay
        assert.equal(requests, 2);
        first.state = 'running';
        ready();
        await active;
        wakeOutput(first);
        assert.equal(requests, 2);
    } finally {
        if (saved) globalThis.AudioContext = saved;
        else delete globalThis.AudioContext;
    }
});

test('island chart covers every shore without sampling the whole ocean', async () => {
    globalThis.location = { search: '?isle' };
    const { ecoMap } = await import('../src/eco.js');
    const { LANDS } = await import('../src/isle/isle.js');
    let sampled = 0;
    const chart = ecoMap({ wetAt() { sampled++; return 0.5; }, woodAt: () => 1, dryAt: () => 0 });
    const { step, w, h, x0, z0, data } = chart;
    assert.ok(sampled > 0 && sampled < w * h / 5);
    for (const l of LANDS) {
        const i0 = Math.floor((l.x0 - x0) / step), j0 = Math.floor((l.z0 - z0) / step);
        const i1 = Math.ceil((l.x0 + l.wide - x0) / step), j1 = Math.ceil((l.z0 + l.deep - z0) / step);
        for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
            if (i >= 0 && j >= 0 && i < w && j < h) assert.equal(data[(j * w + i) * 4 + 2], 255, l.id);
        }
    }
});

test('remote terrain editing and undo keep the original heights without resampling the island', async () => {
    globalThis.location = { search: '?isle' };
    const { landOf } = await import('../src/terrain.js');
    const { LANDS } = await import('../src/isle/isle.js');
    const island = await import('../src/isle/isle.js');
    let reads = 0;
    const land = landOf({ isle: island }, { beyond(x,z) { reads++; return island.heightOf(x+.5,z+.5); } });
    const before = reads;
    for (const l of LANDS.slice(1)) {
        const [x,z] = l.landing.map(Math.floor), y = island.heightOf(x+.5,z+.5);
        assert.equal(land.baseAt(x,z), y);
        land.set(new Map([[x+','+z, 1]]));
        assert.equal(land.heightAt(x,z), y + 1);
        assert.equal(land.baseAt(x,z), y);
        land.set(new Map());
        assert.equal(land.heightAt(x,z), y);
    }
    assert.equal(reads, before);
});
