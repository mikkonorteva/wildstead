import test from 'node:test';
import assert from 'node:assert/strict';
import { inTurns, colorOf } from '../src/said.js';
import { FOLK } from '../src/npcs.js';

test('what is said over a head is cut where sentences end, and nothing of it is lost', () => {
    assert.deepEqual(inTurns('Good morning.'), ['Good morning.']);
    const bare = (t) => t.replace(/\s+/g, '');
    let n = 0;
    for (const f of FOLK) for (const node of Object.values(f.talk)) for (const said of [node.say, node.again, node.first].flat().filter(t => typeof t === 'string')) {
        const turns = inTurns(said); n++;
        assert.equal(bare(turns.join('')), bare(said));
        for (const t of turns) assert.ok(t.length <= 260, `too long over a head: ${t}`);
    }
    assert.ok(n > 20, `only ${n} lines looked at`);
});
test('everybody keeps the colour of their words', () => { for (const f of FOLK) assert.equal(colorOf(f.id), colorOf(f.id)); assert.ok(new Set(FOLK.map(f => colorOf(f.id))).size >= 3); });
