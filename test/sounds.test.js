import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { seamless } from '../src/seam.js';
import { LOUD } from '../src/soundlevels.js';

test('an air goes round without a gap: a faded end is cut, and the end runs into the beginning', () => {
    const rate = 8000, n = rate * 20, x = new Float32Array(n); let s = 1;
    for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; x[i] = (s / 2147483647 - 0.5) * (i > n - rate * 2 ? 0 : 1); }   // (noise, and two seconds of nothing)
    const y = seamless(x, rate, 2), rms = (a) => Math.sqrt(a.reduce((m, v) => m + v * v, 0) / a.length), usual = rms(y.subarray(rate * 5, rate * 9));
    assert.ok(y.length > rate * 15 && y.length < rate * 17);
    for (let t = 0; t + rate / 4 <= y.length; t += rate / 4) assert.ok(Math.abs(20 * Math.log10(rms(y.subarray(t, t + rate / 4)) / usual)) < 1.5, 'no dip at ' + t / rate);
    // what follows the last of it, in the file, is what it begins with
    const tone = Float32Array.from({ length: rate * 10 }, (_, i) => Math.sin(i * 0.01)), z = seamless(tone, rate, 2);
    assert.ok(Math.abs(z[0] - tone[z.length]) < 0.01);
});
test('every sound file is measured (tools/sounds/levels.py)', () => {
    const files = readdirSync(new URL('../src/assets/sounds/', import.meta.url)).filter(f => f.endsWith('.ogg')).map(f => f.slice(0, -4));
    assert.deepEqual(files.filter(f => !Number.isFinite(LOUD[f])), []);
    assert.equal(Object.keys(LOUD).length, files.length);
});
