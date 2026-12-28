// The standing grass (src/lush.js) as one walks: laid out aside, a few patches a frame, and never missing meanwhile.
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// (the trees' models and pictures are not read here: only their names)
registerHooks({ load: (url, ctx, next) => (/\.(glb|png|jpe?g|webp|avif|ktx2|bin|hdr)(\?.*)?$/.test(url) ? { format: 'module', shortCircuit: true, source: `export default ${JSON.stringify(url)}` } : next(url, ctx)) });
const { lushView } = await import('../src/lush.js');

const eco = { groundAt: () => 1, wetAt: () => 0.2, dryAt: () => 0.1, woodAt: () => 0 };
const land = { has: () => false, at: () => 1, baseOf: () => 1, stuffAt: () => 'soil', skinAt: () => 0, heightAt: () => 1 };
const world = { plots: [], lane: [], landmarks: [], pond: null, lanes: [] };
const X = 400, Z = 400;   // out in the country

test('walking, there is grass round one in every frame, and it stays where it stands', (t) => {
    let now = 0; t.mock.method(performance, 'now', () => (now += 0.5));   // (every look at the clock half a millisecond: a slow machine)
    const lush = lushView({ eco, land, world }), tufts = lush.group.children.find(o => o.isInstancedMesh && o.geometry.attributes.position.count === 117);
    const step = (x) => { lush.update({ x, y: 20, z: Z + 15 }, [x, Z], true); return tufts.count; };
    let frames = 0; while (!step(X) && ++frames < 500); const many = tufts.count; assert.ok(many > 2000, `there is grass: ${many}`);
    const near = (x) => { const s = new Set(), a = tufts.instanceMatrix.array; for (let i = 0; i < tufts.count; i++) if (Math.hypot(a[i * 16 + 12] - x, a[i * 16 + 14] - Z) < 14) s.add(a[i * 16 + 12] + ',' + a[i * 16 + 14]); return s; };
    let least = Infinity, was = near(X), lost = 0;
    for (let x = X; x < X + 12; x += 0.1) { least = Math.min(least, step(x)); const is = near(x); for (const k of was) { const [a, b] = k.split(',').map(Number); if (Math.hypot(a - x, b - Z) < 13.5 && !is.has(k)) lost++; } was = is; }
    assert.ok(least > many * 0.7, `never cleared while it is laid out anew: ${least} of ${many}`); assert.equal(lost, 0, 'no tuft close by goes away');
});
