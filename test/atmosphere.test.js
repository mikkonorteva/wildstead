import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { atmosphere, seaBreeze } from '../src/atmosphere.js';
import { skyOf } from '../src/sky.js';
import { coastMap } from '../src/isle/coastmap.js';
import { LANDS, TRAIL, shoreOf, skinOf } from '../src/isle/isle.js';

import { RUINS } from '../src/ruins.js';
import { ruinModel } from '../src/models/ruin.js';

const sky = (hour, weather = 'clear', moon = 0.5) => skyOf(0, { hour, weather, moon });
function daylight() {
    const scene = new THREE.Scene(), sun = new THREE.DirectionalLight(), hemi = new THREE.HemisphereLight();
    return { scene, sun, hemi, view: atmosphere(scene, sun, hemi) };
}

test('light follows the clock relative to the moving shadow target and blends at dusk', () => {
    const { scene, sun, view } = daylight();
    sun.target.position.set(550, 0, -180);
    view.apply(sky(14));
    assert.deepEqual(sun.position.clone().sub(sun.target.position).toArray(), [-105, 160, 52]);
    assert.equal(seaBreeze.value, 1);
    assert.equal(scene.fog.far, 288);
    view.apply(sky(16));
    assert.equal(seaBreeze.value, 0.5);
    view.apply(sky(18));
    assert.deepEqual(sun.position.clone().sub(sun.target.position).toArray(), [-138, 98, -84]);
    assert.equal(seaBreeze.value, 0);
    assert.equal(scene.fog.far, 248);
    view.frame(400);
    assert.ok(scene.fog.far > 400);
    view.frame(20);
    assert.equal(scene.fog.far, 248);
});

test('weather, moon and the underground background still control the scene', () => {
    const { scene, sun, view } = daylight();
    view.apply(sky(14));
    const clear = sun.intensity;
    view.apply(sky(14, 'rain'));
    assert.ok(sun.intensity < clear);
    view.apply(sky(14, 'mist'));
    assert.equal(scene.fog.far, 130);
    view.apply(sky(23));
    const full = sun.intensity;
    view.apply(sky(23, 'clear', 0));
    assert.ok(sun.intensity < full && full < clear);
    scene.background = new THREE.Color(0);
    view.frame(0);
    assert.equal(scene.children[0].visible, false);
    view.apply(sky(10));
    view.frame(0);
    assert.equal(scene.children[0].visible, true);
});

test('the shore paint follows the real paths and signed waterline on every island', () => {
    for (const land of LANDS) {
        const { data, w, h } = coastMap(land);
        const scale = w / land.wide;
        assert.equal(h, land.deep * scale);
        const line = land.id === 'home' ? TRAIL : land.ways[0];
        for (const [x, z] of line) {
            const i = Math.floor((x - land.x0) * scale), j = Math.floor((z - land.z0) * scale);
            assert.ok(data[(j * w + i) * 4] < 24, land.id);
        }
        for (let j = 0; j < h; j += 23) for (let i = 0; i < w; i += 19) {
            const x = land.x0 + (i + .5) / scale, z = land.z0 + (j + .5) / scale, p = (j * w + i) * 4;
            assert.equal(data[p + 1], Math.floor(Math.max(0, Math.min(255, 128 + shoreOf(x, z) * 16))));
            if (data[p + 2] === 255) assert.equal(skinOf(x, z), 'sand');
            if (data[p + 2] === 0) assert.notEqual(skinOf(x, z), 'sand');
        }
    }
});

test('rubble on the islands and in the village has finite geometry for shadow casting', () => {
    for (const kind of Object.keys(RUINS)) {
        const { meshes } = ruinModel({ kind, seed: 123 });
        assert.ok(meshes.solid.position.every(Number.isFinite), kind);
    }
});
