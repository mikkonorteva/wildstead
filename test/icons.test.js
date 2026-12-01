import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THINGS } from '../src/things.js';
import { iconOf, drawingOf } from '../src/icons.js';

// SVG markup, read the way a browser would refuse it: every tag closed in order, every attribute quoted and named
// once, nothing but tags, colours that are colours and numbers that are numbers. → what is wrong with it, or null
const ELEMENTS = new Set(['svg', 'g', 'path', 'circle', 'ellipse']);
function wrongWith(svg) {
    const open = [], tokens = svg.match(/<[^>]*>|[^<]+/g) ?? [];
    if (!/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 24 24"/.test(svg)) return 'it does not begin as an svg on a 24 × 24 square';
    for (const token of tokens) {
        if (token[0] !== '<') { if (token.trim()) return `text outside a tag: ${token}`; continue; }
        const m = /^<(\/?)([a-z]+)((?:\s+[a-zA-Z-]+="[^"<>]*")*)\s*(\/?)>$/.exec(token);
        if (!m) return `not a tag: ${token.slice(0, 60)}`;
        const [, closing, name, attrs, selfClosing] = m;
        if (!ELEMENTS.has(name)) return `an element it does not use: ${name}`;
        if (closing) { if (open.pop() !== name) return `</${name}> closes what was not open`; continue; }
        const seen = new Set();
        for (const [, key, value] of attrs.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)) {
            if (seen.has(key)) return `${key} twice in <${name}>`;
            seen.add(key);
            if (/NaN|undefined|Infinity/.test(value)) return `${key}="${value}"`;
            if ((key === 'fill' || key === 'stroke') && !/^(none|#[0-9a-f]{6})$/.test(value)) return `${key} is not a colour: ${value}`;
            if (['cx', 'cy', 'r', 'rx', 'ry', 'stroke-width', 'opacity', 'fill-opacity'].includes(key) && !Number.isFinite(Number(value))) return `${key} is not a number: ${value}`;
            if (key === 'd' && !/^M[\d\s.,MmLlHhVvCcSsQqTtAaZz-]+$/.test(value)) return `a path that is not one: ${value.slice(0, 60)}`;
        }
        if (!selfClosing) open.push(name);
    }
    return open.length ? `<${open.join('>, <')}> never closed` : null;
}

test('every thing one can carry has a drawing of its own kind, and each is sound SVG', () => {
    const ids = Object.keys(THINGS);
    assert.ok(ids.length > 100);
    for (const id of ids) {
        assert.ok(drawingOf(id), `${id} has a drawing`);
        const svg = iconOf(id);
        assert.equal(typeof svg, 'string', id);
        assert.equal(wrongWith(svg), null, id);
        assert.equal(iconOf(id), svg, 'drawn once, and the same each time');
    }
    // far fewer drawings than things: what is the same thing in another colour shares one
    const drawings = new Set(ids.map(drawingOf));
    assert.ok(drawings.size >= 60 && drawings.size < ids.length / 1.5, `${drawings.size} drawings`);
    // an id nobody knows is still something to show
    assert.equal(drawingOf('no such thing'), null);
    assert.equal(wrongWith(iconOf('no such thing')), null);
});

test('one drawing, its own colour — and what is made is drawn as the way it was made, in the colour of what went into it', () => {
    assert.equal(drawingOf('berries'), drawingOf('currants'));
    assert.notEqual(iconOf('berries'), iconOf('currants'), 'the same berry in another colour');
    for (const [way, drawing] of [['dried', 'string'], ['jam', 'jar'], ['pie', 'pie'], ['grilled', 'skewer'], ['smoked', 'strip'], ['soup', 'bowl'], ['stew', 'pot'], ['tonic', 'vial'], ['plank', 'planks']]) {
        const made = Object.values(THINGS).filter(t => t.of && t.tags.includes(way));
        assert.ok(made.length >= 3, way);
        for (const t of made) assert.equal(drawingOf(t.id), drawing, t.id);
        assert.equal(new Set(made.map(t => iconOf(t.id))).size, made.length, `each ${way} thing in its own colour`);
    }
    assert.notEqual(drawingOf('jam.currants'), drawingOf('currants'));
});

test('a fine thing gives a little light; a thing of the old world is not quite where it is drawn', () => {
    for (const t of Object.values(THINGS)) assert.equal(/drop-shadow/.test(iconOf(t.id)), t.tier === 3, t.id);
    for (const id of ['core', 'relay', 'starseed', 'glassfish', 'tektite', 'skyiron']) assert.ok(/translate\(-\.7 0\)/.test(iconOf(id)), id);
    assert.ok(!/translate\(-\.7 0\)/.test(iconOf('berries')));
});
