// The shores of the other islands (lands.js), on the screen: the boats one rows over in, by the landing of each with a fight
// on it Cass and what she sells (cass.js), and on Broken Well a strongbox behind the well. The fighting there is the country's
// own (haunt.js, fight.js); what lies about is finds.js; the puzzles are puzzleview.js's and riddleview.js's.
//
//   const shores = shoreThings({ scene, groundAt, here, notice, cue, claim, guarded, over, chart, person, speak, trade })
//       here(): the island one is on (isle.js LANDS) · claim(mark, gives): character.js · trade(things, coins) → true, false, 'has' · speak, person: main.js
//       guarded(): whether something still stands over the strongbox · over(land): one is rowed there · chart(): the sea chart, to choose from (seachart.js)
//   shores.frame(seconds, where one is) · shores.solids() · shores.targets() → [{ kind: 'puzzle', key, name, at, r, h, rows, look }] (as puzzleview.js's: pointed at, gone up to, done)
import { kit, shade } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { LANDS } from './isle.js';
import { WELL } from './lands.js';
import { CASS, GOODS, GREETS, MORE } from '../cass.js';
import { LEVEL } from '../water.js';

const HULL = 0x3f7f86, INSIDE = 0xc9a878, OAR = 0xb08a5e, WOOD = 0x8a6a48, IRON = 0x4c5560, BAND = 0xe07a3a, CLOTH = 0x5f7d78;
function boatModel() {
    const k = kit(['solid']), ring = (y, w, l) => [[-w, -l * 0.55], [-w * 0.98, l * 0.25], [-w * 0.55, l * 0.75], [0, l], [w * 0.55, l * 0.75], [w * 0.98, l * 0.25], [w, -l * 0.55], [w * 0.8, -l * 0.85], [-w * 0.8, -l * 0.85]].reverse().map(([x, z]) => [x, y, z]);
    k.loft([ring(-0.2, 0.42, 1.35), ring(0.1, 0.62, 1.62), ring(0.42, 0.72, 1.8)], HULL, { start: true });
    k.loft([ring(0.42, 0.72, 1.8), ring(0.46, 0.64, 1.7), ring(0.02, 0.5, 1.42)], INSIDE, { end: true });
    for (const z of [-0.85, 0.05, 0.85]) k.box(z > 0.5 ? -0.5 : -0.62, 0.24, z - 0.12, z > 0.5 ? 0.5 : 0.62, 0.29, z + 0.12, shade(OAR, 0.95));
    for (const s of [-1, 1]) { k.rod([s * 0.35, 0.36, -1.1], [s * 0.55, 0.5, 1.0], 0.025, OAR, { n: 6 }); k.box(s * 0.55 - 0.02, 0.44, 0.95, s * 0.55 + 0.02, 0.6, 1.4, OAR); }
    return k;
}
const HOME = 'Home. Nobody asks where you have been. Your bed has been made.';
export function shoreThings({ scene, groundAt, here, notice, cue, claim, guarded, over, chart, person, speak, trade }) {
    const put = (k, at, yaw = 0) => { const g = drawn(k).group; g.position.set(...at); g.rotation.y = yaw; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(g); return g; };
    const boats = LANDS.map(l => { const at = [l.boat[0], LEVEL + 0.08, l.boat[1]]; put(boatModel(), at, l.id === 'home' ? 0 : Math.PI); return { l, at }; });
    const at = ([x, z]) => [x, groundAt(x, z), z], stalls = LANDS.filter(l => l.stall).map(l => ({ l, at: at(l.stall), greet: 0 })), box = at(WELL.box);
    for (const c of stalls) {   // (hers: crates under an oilcloth, and a chair)
        const k = kit(['solid']); k.box(-1.5, 0, -0.45, -0.5, 0.62, 0.45, WOOD); k.box(-0.5, 0, -0.4, 0.3, 0.5, 0.4, shade(WOOD, 0.9)); k.box(-1.3, 0.62, -0.35, -0.7, 1.05, 0.35, shade(WOOD, 1.1));
        k.box(-1.36, 1.05, -0.42, -0.64, 1.09, 0.44, CLOTH); k.box(-1.36, 0.8, 0.4, -0.64, 1.07, 0.44, CLOTH); k.box(-0.42, 0.5, -0.3, 0.2, 0.53, 0.42, shade(CLOTH, 0.92));
        for (const x of [0.8, 1.25]) for (const z of [-0.5, -0.05]) k.rod([x, 0, z], [x, z < -0.3 ? 0.95 : 0.45, z], 0.022, IRON, { n: 6 }); k.box(0.78, 0.43, -0.52, 1.27, 0.47, -0.03, BAND); k.box(0.78, 0.62, -0.53, 1.27, 0.95, -0.49, BAND);
        put(k, c.at, 0.25);
    }
    { const k = kit(['solid']); k.box(-0.42, 0, -0.32, 0.42, 0.6, 0.32, IRON); k.box(-0.36, 0.06, 0.32, 0.36, 0.54, 0.35, shade(IRON, 1.25)); k.rod([0.12, 0.3, 0.34], [0.12, 0.3, 0.4], 0.07, BAND, { n: 10 }); put(k, box); }
    const square = ([x, y, z], r) => ({ outline: [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], base: y - 1, top: y + 0.8, box: [x - r, z - r, x + r, z + r] });
    // Cass is on whichever of them one is on.
    let cass = null, now = null, dealing = false;
    const by = (c) => [c.at[0] + 0.35, groundAt(c.at[0] + 0.35, c.at[2] + 1), c.at[2] + 1], says = (c, text) => { now = c; const [x, y, z] = by(c); speak(text, 'cass', () => [x, y + 1.95, z], cass, CASS.hz); };
    async function buy(c, [, , things, price, line]) {
        if (dealing) return; dealing = true;
        try { const sold = await trade(things, price); if (sold === true) cue('ui_find'); says(c, sold === true ? line : sold === 'has' ? CASS.owned : CASS.poor); } finally { dealing = false; }
    }
    async function openBox() {
        if (guarded()) { notice('Not with that standing over it.'); return; }
        if (await claim('well.box', { coins: 150, things: { revolver: 1, rounds: 18, bandage: 3 } })) { cue('chest_open'); notice('150 coins, a revolver, rounds and bandages — and a form, filled in: “Village A: none. Village B: none. Well: unchanged. Repeat tomorrow.”'); } else notice('Empty. The form in the lid says: “Repeat tomorrow.”');
    }
    return {
        boats, arrived: (l) => l.says ?? HOME,
        solids: () => [...stalls.map(c => square([c.at[0] - 0.6, c.at[1], c.at[2]], 0.75)), square(box, 0.42)],
        frame(seconds, me) {
            const land = here(), c = stalls.find(o => o.l === land); if (cass) cass.root.visible = !!c; if (!c) return;
            if (!cass) { cass = person(CASS.look); if (!cass) return; scene.add(cass.root); }
            const [x, y, z] = by(c), near = me && Math.hypot(me[0] - x, me[2] - z) < 7; cass.root.position.set(x, y, z); cass.root.rotation.y = near ? Math.atan2(me[0] - x, me[2] - z) : 0.3; cass.move('Idle'); cass.update(seconds);
        },
        targets() {
            const land = here(), out = [], t = (key, name, p, r, h, rows, look) => out.push({ kind: 'puzzle', key: 'shore.' + key, name, at: p, r, h, rows, look });
            for (const b of boats) if (b.l === land) t('boat', 'A rowing boat', [b.at[0], b.at[1], b.at[2]], 1.5, 1, [['Look at the sea chart', chart], ...(land.id === 'home' ? [] : [['Row home', () => over(LANDS[0])]])], land.id === 'home' ? 'A rowing boat, tied to the ferry’s pier, with a chart in it. Nobody has said you may not.' : 'The boat you came in. It has been turned round for you.');
            for (const c of stalls) if (c.l === land) t('cass', 'Cass', by(c), 0.5, 1.8, [['Talk to Cass', () => says(c, GREETS[c.greet++ % GREETS.length])], ...[...GOODS, ...MORE].map(g => [`Buy: ${g[1].replace(/^A /, 'a ').replace(/^./, q => q.toLowerCase())} · ${g[3]} coins`, () => buy(c, g)])], CASS.seen);
            if (land?.id === 'well') t('box', 'A strongbox', box, 0.7, 0.8, [['Open it', openBox]], 'A strongbox, behind the well. The dust in front of it is very much walked on.');
            return out;
        },
    };
}
