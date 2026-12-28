// The lamps (src/lamps.js): the scene has the same number of lights whatever is lit — one more or less and every lit
// material is worked out again, and the picture stands still — and the few real ones go where they matter most.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as THREE from 'three';
import { lamp, lampsIn, REAL } from '../src/lamps.js';

const lights = (scene) => { let n = 0; scene.traverseVisible(o => { if (o.isLight) n++; }); return n; };
const lit = (scene) => { const l = []; scene.traverse(o => { if (o.isPointLight && o.intensity > 0) l.push(o); }); return l; };

test('lamps come and go, and the number of lights in the scene does not change', () => {
    const scene = new THREE.Scene(), lamps = lampsIn(scene); assert.equal(lights(scene), REAL);
    const some = Array.from({ length: 20 }, (_, i) => { const l = lamp(0xffffff, 5, 10, 2); l.position.set(i * 3, 0, 0); scene.add(l); return l; });
    lamps.frame([0, 0, 0]); assert.equal(lights(scene), REAL); assert.equal(lit(scene).length, REAL);
    assert.deepEqual(lit(scene).map(l => l.position.x).sort((a, b) => a - b), [0, 3, 6, 9, 12, 15, 18, 21], 'the nearest of them');
    for (const l of some) scene.remove(l);
    lamps.frame([0, 0, 0]); assert.equal(lights(scene), REAL); assert.equal(lit(scene).length, 0, 'out when taken away');
    some.forEach(l => l.dispose());
});
test('a lamp is lit where it stands, in its own colour, and out when what it is in is hidden', () => {
    const scene = new THREE.Scene(), lamps = lampsIn(scene), g = new THREE.Group(), l = lamp(0xff0000, 7, 14, 1.4);
    g.position.set(10, 0, 5); l.position.set(0, 2, 0); g.add(l); scene.add(g); lamps.frame([0, 0, 0]);
    const [r] = lit(scene); assert.deepEqual([r.position.toArray(), r.color.getHex(), r.intensity, r.distance, r.decay], [[10, 2, 5], 0xff0000, 7, 14, 1.4]);
    g.visible = false; lamps.frame([0, 0, 0]); assert.equal(lit(scene).length, 0);
    g.visible = true; l.intensity = 0; lamps.frame([0, 0, 0]); assert.equal(lit(scene).length, 0); l.dispose();
});
test('one that is never to go without is lit however many nearer there are', () => {
    const scene = new THREE.Scene(), lamps = lampsIn(scene), own = lamp(0x00ff00, 1, 13, 0); own.always = true; own.position.set(50, 0, 0); scene.add(own);
    const more = Array.from({ length: 12 }, () => { const l = lamp(0xffffff, 90); scene.add(l); return l; });
    lamps.frame([0, 0, 0]); assert.ok(lit(scene).some(l => l.color.getHex() === 0x00ff00)); [own, ...more].forEach(l => l.dispose());
});
test('nothing in the game adds a small light of its own', () => {
    const root = new URL('../src/', import.meta.url), bad = [];
    for (const f of readdirSync(root, { recursive: true }).map(String)) if (f.endsWith('.js') && !/(^|[\\/])(lamps|preview[\\/].*)\.js$/.test(f) && /new THREE\.(Point|Spot)Light\(/.test(readFileSync(new URL(f.replaceAll('\\', '/'), root), 'utf8'))) bad.push(f);
    assert.deepEqual(bad, []);
});
