import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PEOPLE, OUTFITS, wearOutfit, keyLook, lookKey, partsOf, paletteOf } from '../src/core/look.js';

test('wardrobe is append-only; old looks retain their original clothes and colours', () => {
    const old = keyLook('0.1.1.3.3.15.0.1.3.0.3.2.0');
    assert.deepEqual(partsOf(old), ['base','hair_swept','top_tee','bottom_cargo','shoes_sneakers','ears']);
    assert.equal(paletteOf(old).bottom, '#856b4c');
    assert.equal(paletteOf(old).top, '#66754c');
    assert.deepEqual(PEOPLE.top.slice(0,5), ['top_hoodie','top_tee','top_jacket','top_sweater','top_shirt']);
    assert.deepEqual(PEOPLE.bottom.slice(0,4), ['bottom_jeans','bottom_skirt','bottom_shorts','bottom_cargo']);
});
test('all four outfits persist and leave the face, hair and blush untouched', () => {
    const base = keyLook('2.4.1.3.3.15.0.1.3.0.3.4.1.1');
    assert.equal(OUTFITS.length,4);
    assert.ok(!OUTFITS.some(o => o.id === 'vault'));
    assert.equal(OUTFITS[0].name,'Village dweller');
    assert.equal(PEOPLE.top[5],'top_village');
    for (const preset of OUTFITS) {
        const look=wearOutfit(base,preset.id);
        assert.deepEqual(keyLook(lookKey(look)),look);
        for (const f of ['hair','hairColor','skin','lashes','blush']) assert.equal(look[f],base[f]);
        assert.equal(look.shoes,preset.values.shoes);
        assert.equal(paletteOf(look).sole,'#282c29');
        if (preset.backpack) assert.ok(partsOf(look).includes('acc_backpack'));
    }
});
test('runtime slot and wardrobe contracts include every new material and part', () => {
    const meta=JSON.parse(fs.readFileSync(new URL('../src/assets/people.json',import.meta.url),'utf8'));
    assert.deepEqual(meta.slots,PEOPLE.slots);
    assert.deepEqual(meta.fixed_colors,PEOPLE.fixed);
    assert.deepEqual(meta.palettes,PEOPLE.palettes);
    for (const key of ['top','bottom','shoes']) assert.deepEqual(meta.parts[key],PEOPLE[key]);
    const bytes=fs.readFileSync(new URL('../src/assets/people.glb',import.meta.url));
    const gltf=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
    const names=new Set(gltf.meshes.map(m=>m.name));
    for (const p of OUTFITS) for (const name of partsOf(wearOutfit(keyLook('0.0.0.0.0.0.0.0.0.0.0.0.0'),p.id))) assert.ok(names.has(name),name);
});
