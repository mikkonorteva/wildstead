import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PEOPLE, randomLook, partsOf } from '../src/core/look.js';

async function load(url) {
    const data = fs.readFileSync(url);
    return new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), '');
}
const old = await load(new URL('../art/avatars/people-v04-source.glb', import.meta.url));
const now = await load(new URL('../src/assets/people.glb', import.meta.url));
const mesh = (gltf, name) => gltf.scene.getObjectByName(name);

test('every existing animation track and bind matrix is identical', () => {
    assert.equal(now.animations.length, 22);
    assert.deepEqual(now.animations.map(c => c.name), old.animations.map(c => c.name));
    for (let i = 0; i < old.animations.length; i++) {
        const a = old.animations[i], b = now.animations[i];
        assert.equal(b.duration, a.duration);
        assert.equal(b.tracks.length, a.tracks.length);
        for (let j = 0; j < a.tracks.length; j++) {
            assert.equal(b.tracks[j].name, a.tracks[j].name);
            assert.deepEqual(b.tracks[j].times, a.tracks[j].times);
            assert.deepEqual(b.tracks[j].values, a.tracks[j].values);
        }
    }
    const a = mesh(old, 'base').skeleton, b = mesh(now, 'base').skeleton;
    assert.equal(b.bones.length, 13);
    assert.deepEqual(b.bones.map(o => o.name), a.bones.map(o => o.name));
    assert.deepEqual(b.boneInverses.map(m => m.elements), a.boneInverses.map(m => m.elements));
});
test('wardrobe and body geometry remain intact; all selected parts exist', () => {
    for (const name of [...PEOPLE.top, ...PEOPLE.bottom, ...PEOPLE.shoes, 'socks', 'acc_backpack'].filter(name => mesh(old, name))) {
        assert.deepEqual(mesh(now, name).geometry.attributes.position.array, mesh(old, name).geometry.attributes.position.array, name);
    }
    let seed = 1234;
    const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 150; i++) for (const name of partsOf({ ...randomLook(rnd), blush: i % 2 })) {
        assert.ok(mesh(now, name)?.isSkinnedMesh, name);
    }
});
test('blush is a separate head-skinned mesh and never drawn by base', () => {
    const base = mesh(now, 'base').geometry, blush = mesh(now, 'blush').geometry;
    for (const i of base.index.array) assert.notEqual(base.attributes._slot.getX(i), 12);
    assert.equal(blush.attributes.position.count, 48);
    for (let i = 0; i < blush.attributes.position.count; i++) {
        assert.equal(blush.attributes._slot.getX(i), 12);
        assert.equal(blush.attributes.skinIndex.getX(i), 2);
        assert.equal(blush.attributes.skinWeight.getX(i), 1);
    }
});
test('all hairstyles and head accessories follow the approved head scale', () => {
    for (const name of [...PEOPLE.hair, 'ears', 'acc_cap', 'acc_glasses', 'acc_headphones']) {
        const a = mesh(old, name).geometry.attributes.position, b = mesh(now, name).geometry.attributes.position;
        assert.equal(b.count, a.count);
        for (let i = 0; i < a.count; i++) {
            assert.ok(Math.abs(b.getX(i) - a.getX(i) * .88) < 3e-7, name+' width');
            assert.ok(Math.abs(b.getY(i) - (1.37 + (a.getY(i) - 1.37) * .93)) < 3e-7, name+' height');
            assert.ok(Math.abs(b.getZ(i) - a.getZ(i) * .91) < 3e-7, name+' depth');
        }
    }
});
test('skinning is finite for every clip, including hands and optional face parts', () => {
    const mixer = new THREE.AnimationMixer(now.scene), meshes = [];
    now.scene.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
    const v = new THREE.Vector3();
    for (const clip of now.animations) {
        mixer.stopAllAction(); mixer.clipAction(clip).play();
        for (const fraction of [0, .37, .83]) {
            mixer.setTime(clip.duration * fraction); now.scene.updateMatrixWorld(true);
            for (const o of meshes) {
                o.skeleton.update();
                for (let i = 0; i < o.geometry.attributes.position.count; i++) {
                    o.getVertexPosition(i, v);
                    assert.ok(Number.isFinite(v.x + v.y + v.z), clip.name+' '+o.name);
                    assert.ok(v.length() < 5, clip.name+' '+o.name+' exploded');
                }
            }
        }
    }
});

test('helmet has a full shell, while every reflective visor vertex stays in front', () => {
    const g = mesh(now, 'acc_helmet').geometry;
    let rear = false, crown = false, lens = 0;
    for (let i = 0; i < g.attributes.position.count; i++) {
        const slot = g.attributes._slot.getX(i);
        const x = g.attributes.position.getX(i), y = g.attributes.position.getY(i), z = g.attributes.position.getZ(i);
        if (slot === 15) {
            lens++;
            assert.ok(z > .22 && Math.abs(x) < .22);
            assert.ok(y > 1.49 && y < 1.60);
        }
        if (slot === 8 && z < -.1) rear = true;
        if (slot === 8 && y > 1.7) crown = true;
        assert.equal(g.attributes.skinIndex.getX(i), 2);
        assert.equal(g.attributes.skinWeight.getX(i), 1);
    }
    assert.ok(rear && crown && lens > 0);
});
