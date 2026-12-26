// The shores of the other islands (lands.js), on the screen: the boats one rows over in, and on Broken Well what stands
// by the landing (a sign, and a crate of what one will want) and by the well (a strongbox). The fighting there is the
// country's own (haunt.js, fight.js); the puzzles of the other island are puzzleview.js's.
//
//   const shores = shoreThings({ scene, groundAt, here, notice, cue, count, claim, grant, guarded, over })
//       here(): the island one is on (isle.js LANDS) · count(thing) · claim(mark, gives), grant(gives): character.js
//       guarded(): whether something still stands over the strongbox · over(land): one is rowed there
//   shores.solids() · shores.targets() → [{ kind: 'puzzle', key, name, at, r, h, rows, look }] (as puzzleview.js's: pointed at, gone up to, done)
import { kit, shade } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { LANDS } from './isle.js';
import { STORM, WELL } from './lands.js';
import { LEVEL } from '../water.js';
import { THINGS } from '../sheet.js';

const HULL = 0x3f7f86, INSIDE = 0xc9a878, OAR = 0xb08a5e, WOOD = 0x8a6a48, PAPER = 0xf4ecd8, IRON = 0x4c5560, BAND = 0xe07a3a;
function boatModel() {
    const k = kit(['solid']), ring = (y, w, l) => [[-w, -l * 0.55], [-w * 0.98, l * 0.25], [-w * 0.55, l * 0.75], [0, l], [w * 0.55, l * 0.75], [w * 0.98, l * 0.25], [w, -l * 0.55], [w * 0.8, -l * 0.85], [-w * 0.8, -l * 0.85]].reverse().map(([x, z]) => [x, y, z]);
    k.loft([ring(-0.2, 0.42, 1.35), ring(0.1, 0.62, 1.62), ring(0.42, 0.72, 1.8)], HULL, { start: true });
    k.loft([ring(0.42, 0.72, 1.8), ring(0.46, 0.64, 1.7), ring(0.02, 0.5, 1.42)], INSIDE, { end: true });
    for (const z of [-0.85, 0.05, 0.85]) k.box(z > 0.5 ? -0.5 : -0.62, 0.24, z - 0.12, z > 0.5 ? 0.5 : 0.62, 0.29, z + 0.12, shade(OAR, 0.95));
    for (const s of [-1, 1]) { k.rod([s * 0.35, 0.36, -1.1], [s * 0.55, 0.5, 1.0], 0.025, OAR, { n: 6 }); k.box(s * 0.55 - 0.02, 0.44, 0.95, s * 0.55 + 0.02, 0.6, 1.4, OAR); }
    return k;
}
const SAYS = {
    well: 'BROKEN WELL. A board on the beach says: “Two villages. One well. Please do not help.”',
    patience: 'PATIENCE. A lawn, a hill, and on the hill a door with no house. A card on the beach says: “Take as long as you need. Others have.”',
    curiosity: 'CURIOSITY. A tall lighthouse, unlit, in the middle of the island. A card on the beach says: “Six things to be worked out. There is no hurry, and no reason.”',
    heavy: 'HEAVY WEATHER. A board on the beach says: “Six exercises. What you need is lent to you at each desk. Ring when you are ready: they have been asked to wait.”',
    home: 'Home. Nobody asks where you have been. Your bed has been made.',
};
export function shoreThings({ scene, groundAt, here, notice, cue, count, claim, grant, guarded, over }) {
    const put = (k, at, yaw = 0) => { const g = drawn(k).group; g.position.set(...at); g.rotation.y = yaw; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(g); return g; };
    const boats = LANDS.map(l => { const at = [l.boat[0], LEVEL + 0.08, l.boat[1]]; put(boatModel(), at, l.id === 'home' ? 0 : Math.PI); return { l, at }; });
    const at = ([x, z]) => [x, groundAt(x, z), z], sign = at(WELL.sign), crate = at(WELL.crate), other = at(STORM.crate), box = at(WELL.box);
    { const k = kit(['solid']); for (const x of [-0.7, 0.7]) k.rod([x, -0.3, 0], [x, 1.75, 0], 0.06, WOOD); k.box(-0.95, 0.8, 0.04, 0.95, 1.7, 0.1, PAPER); k.box(-0.95, 1.5, 0.1, 0.95, 1.7, 0.115, BAND); for (const y of [1.32, 1.17, 1.02]) k.box(-0.75, y, 0.1, y < 1.1 ? 0.2 : 0.72, y + 0.05, 0.112, IRON); put(k, sign); }
    for (const crate_ of [crate, other]) { const k = kit(['solid']); k.box(-0.6, 0, -0.4, 0.6, 0.62, 0.4, WOOD); k.box(-0.64, 0.62, -0.44, 0.64, 0.72, 0.44, shade(WOOD, 1.12)); for (const x of [-0.42, 0.42]) k.box(x - 0.05, 0, -0.42, x + 0.05, 0.74, 0.42, IRON); k.box(-0.3, 0.2, 0.4, 0.3, 0.48, 0.415, BAND); put(k, crate_, 0.25); }
    { const k = kit(['solid']); k.box(-0.42, 0, -0.32, 0.42, 0.6, 0.32, IRON); k.box(-0.36, 0.06, 0.32, 0.36, 0.54, 0.35, shade(IRON, 1.25)); k.rod([0.12, 0.3, 0.34], [0.12, 0.3, 0.4], 0.07, BAND, { n: 10 }); put(k, box); }
    const square = ([x, y, z], r) => ({ outline: [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], base: y - 1, top: y + 0.8, box: [x - r, z - r, x + r, z + r] });
    const words = (list) => list.map(([id, n]) => `${THINGS[id].name.replace(/^An? /, '').toLowerCase()}${n > 1 ? ` × ${n}` : ''}`).join(', ');
    async function openCrate() {
        const short = Object.entries(WELL.pack).map(([id, n]) => [id, n - count(id)]).filter(([, n]) => n > 0);
        if (!short.length) { notice('“One set each, please.” You have all of it already.'); return; }
        if (!await grant({ things: Object.fromEntries(short) })) { notice('Not now. (It could not be kept: are you signed in, and somebody?)'); return; }
        cue('chest_open'); notice(`Inside, packed in clean straw: ${words(short)}. A card: “We hope you will not need these.”`);
    }
    async function openBox() {
        if (guarded()) { notice('Not with that standing over it.'); return; }
        if (await claim('well.box', { coins: 150, things: { revolver: 1, rounds: 18, bandage: 3 } })) { cue('chest_open'); notice('150 coins, a revolver, rounds and bandages — and a form, filled in: “Village A: none. Village B: none. Well: unchanged. Repeat tomorrow.”'); } else notice('Empty. The form in the lid says: “Repeat tomorrow.”');
    }
    return {
        boats, arrived: (l) => SAYS[l.id],
        solids: () => [square(crate, 0.55), square(other, 0.55), square(box, 0.42), square([sign[0], sign[1], sign[2]], 0.5)],
        targets() {
            const land = here(), out = [], t = (key, name, p, r, h, rows, look) => out.push({ kind: 'puzzle', key: 'shore.' + key, name, at: p, r, h, rows, look });
            for (const b of boats) if (b.l === land) t('boat', 'A rowing boat', [b.at[0], b.at[1], b.at[2]], 1.5, 1, LANDS.filter(l => l !== b.l).map(l => [l.id === 'home' ? 'Row home' : `Row to ${l.name}`, () => over(l)]), land.id === 'home' ? 'A rowing boat, tied to the ferry’s pier. Nobody has said you may not.' : 'The boat you came in. It has been turned round for you.');
            if (land?.id === 'well') {
                t('sign', 'A sign', sign, 0.9, 1.8, [['Read it', () => notice('BROKEN WELL. “In this village there are two villages, and one well. We would like to know what happens. Kindly take what you need from the crate. Fighting is done in turns.”')]], 'A clean new sign, in a cheerful colour.');
                t('crate', 'A crate', crate, 0.8, 0.9, [['Open it', openCrate]], 'A crate, stencilled: FOR OUR GUESTS.');
                t('box', 'A strongbox', box, 0.7, 0.8, [['Open it', openBox]], 'A strongbox, behind the well. The dust in front of it is very much walked on.');
            }
            if (land?.id === 'heavy') t('crate', 'A crate', other, 0.8, 0.9, [['Open it', openCrate]], 'A crate, stencilled: FOR OUR GUESTS.');
            return out;
        },
    };
}
