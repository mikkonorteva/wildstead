import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PEOPLE } from '../src/core/look.js';
import { faceOf, faceRig, CALM, MOODS } from '../src/face.js';

const data = fs.readFileSync(new URL('../src/assets/people.glb', import.meta.url));
const model = await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), '');
const base = model.scene.getObjectByName('base'), lashes = model.scene.getObjectByName('lashes');
const points = Float32Array.from(base.geometry.attributes.position.array), slots = Array.from(base.geometry.attributes._slot.array);
const of = (name) => slots.flatMap((s, v) => (s === PEOPLE.slots.indexOf(name) ? [v] : []));
const span = (list, from, k) => [Math.min(...list.map(v => from[3 * v + k])), Math.max(...list.map(v => from[3 * v + k]))];

test('the figure has a face one can find: a mouth, two eyes with a glint each, two brows — and at rest it is as it was made', () => {
    const rig = faceRig(points, slots);
    assert.ok(rig, 'a face');
    assert.deepEqual(rig.sides, [-1, 1]);
    assert.equal(rig.touched.length, of('mouth').length + of('eye').length + of('shine').length + 48, 'all of the mouth, the eyes, the glints, and the two brows');
    assert.equal(new Set(rig.touched).size, rig.touched.length);
    const calm = rig.pose(CALM, Float32Array.from(points));
    for (let i = 0; i < points.length; i++) assert.ok(Math.abs(calm[i] - points[i]) < 1e-6, 'nothing moved');
    assert.equal(faceRig(points, slots.map(() => 0)), null, 'no face in a shape with none painted on it');
});

test('a blink shuts the eyes to a line and takes the glints in; a mouth opens downwards, its corners where they were', () => {
    const rig = faceRig(points, slots), eyes = of('eye'), shine = of('shine'), mouth = of('mouth');
    const shut = rig.pose({ ...CALM, blink: 1 }, Float32Array.from(points));
    const [y0, y1] = span(eyes, points, 1), [s0, s1] = span(eyes, shut, 1), [z0, z1] = span(eyes, points, 2);
    assert.ok(s1 - s0 < (y1 - y0) * 0.12 && s0 > y0 && s1 < y1, 'a line, within where the eye was');
    for (const v of shine) assert.ok(shut[3 * v + 2] > z0 && shut[3 * v + 2] < z1 && shut[3 * v + 1] >= s0 - 1e-6 && shut[3 * v + 1] <= s1 + 1e-6, 'the glint inside the shut eye');
    for (const v of mouth) assert.equal(shut[3 * v + 1], points[3 * v + 1], 'a blink is not the mouth’s affair');

    const open = rig.pose({ ...CALM, open: 1 }, Float32Array.from(points)), half = span(mouth, points, 0)[1];
    assert.ok(span(mouth, points, 1)[0] - span(mouth, open, 1)[0] > 0.012, 'well open: more than a centimetre');
    assert.ok(span(mouth, open, 1)[1] - span(mouth, points, 1)[1] < 0.0015, 'and hardly upwards: the nose is there');
    for (const v of mouth) if (Math.abs(points[3 * v]) > half * 0.95) assert.ok(Math.abs(open[3 * v + 1] - points[3 * v + 1]) < 0.0015, 'the corners stay');
    for (const v of eyes) assert.equal(open[3 * v + 1], points[3 * v + 1]);

    const round = rig.pose({ ...CALM, open: 0.8, round: 1 }, Float32Array.from(points));
    assert.ok(span(mouth, round, 0)[1] < half * 0.65, 'a round mouth is a narrow one');
});

test('how they look: glad, stern, sad, surprised — each its own mouth and brows', () => {
    const rig = faceRig(points, slots), mouth = of('mouth'), brows = rig.touched.filter(v => slots[v] === PEOPLE.slots.indexOf('hair'));
    const corners = (p) => mouth.filter(v => Math.abs(points[3 * v]) > 0.03).reduce((s, v, _, all) => s + p[3 * v + 1] / all.length, 0), middle = (p) => mouth.filter(v => Math.abs(points[3 * v]) < 0.005).reduce((s, v, _, all) => s + p[3 * v + 1] / all.length, 0);
    const smile = (name) => { const p = rig.pose({ ...CALM, ...MOODS[name] }, Float32Array.from(points)); return corners(p) - middle(p); };
    assert.ok(smile('calm') > 0.008, 'made smiling a little');
    assert.ok(smile('glad') > smile('calm') * 1.3);
    assert.ok(Math.abs(smile('stern')) < 0.003, 'stern: a line');
    assert.ok(smile('sad') < -0.003, 'sad: turned down');
    const up = rig.pose({ ...CALM, ...MOODS.surprised }, Float32Array.from(points)), stern = rig.pose({ ...CALM, ...MOODS.stern }, Float32Array.from(points));
    for (const v of brows) assert.ok(up[3 * v + 1] > points[3 * v + 1] + 0.004, 'brows up');
    const inner = brows.filter(v => Math.abs(points[3 * v]) < 0.06), outer = brows.filter(v => Math.abs(points[3 * v]) > 0.09), drop = (list) => list.reduce((s, v) => s + (stern[3 * v + 1] - points[3 * v + 1]) / list.length, 0);
    assert.ok(inner.length && outer.length && drop(inner) < drop(outer) - 0.004, 'stern: the brows come down together at the nose');
    const eyes = of('eye');
    assert.ok(span(eyes, up, 1)[1] - span(eyes, up, 1)[0] > (span(eyes, points, 1)[1] - span(eyes, points, 1)[0]) * 1.1, 'eyes wide');
});

test('a face lives: it blinks by itself, the mouth opens to a syllable and shuts again, the lashes go with the lids', () => {
    const face = faceOf(model.scene), pos = base.geometry.attributes.position, mouth = of('mouth'), eyes = of('eye');
    assert.ok(face);
    const lowest = () => Math.min(...mouth.map(v => pos.getY(v))), tall = () => Math.max(...eyes.map(v => pos.getY(v))) - Math.min(...eyes.map(v => pos.getY(v)));
    const rest = lowest(), open = tall(), lashTop = Math.max(...Array.from({ length: lashes.geometry.attributes.position.count }, (_, v) => lashes.geometry.attributes.position.getY(v)));
    let shut = open, lashLow = lashTop;
    for (let i = 0; i < 60 * 8; i++) { face.update(1 / 60); shut = Math.min(shut, tall()); lashLow = Math.min(lashLow, Math.max(...Array.from({ length: lashes.geometry.attributes.position.count }, (_, v) => lashes.geometry.attributes.position.getY(v)))); }
    assert.ok(shut < open * 0.3, 'it blinked within eight seconds');
    assert.ok(lashLow < lashTop - 0.01, 'and the lashes came down with the lid');
    face.note({ vowel: 'a', stress: true });
    for (let i = 0; i < 4; i++) face.update(1 / 60);
    assert.ok(lowest() < rest - 0.008 && face.now().open > 0.5 && face.nod > 0.5, 'open at once');
    for (let i = 0; i < 40; i++) face.update(1 / 60);
    assert.ok(Math.abs(lowest() - rest) < 0.0005 && face.now().open < 0.01 && face.nod === 0, 'and shut again by itself');
    face.feel('surprised');
    for (let i = 0; i < 6; i++) face.update(1 / 60);
    assert.ok(face.now().wide > 0.5 && face.now().brow > 0.5);
    face.feel('calm');
    for (let i = 0; i < 120; i++) face.update(1 / 60);
    assert.ok(Math.abs(face.now().brow) < 0.02 && Math.abs(face.now().curve - 1) < 0.02);
});
