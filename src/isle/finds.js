// WHAT LIES ABOUT ON THE FIGHT ISLANDS (lands.js `finds`; Mikko 28.12.2026: weapons are collected or bought, not handed out):
// put there on the screen, and picked up. The heavy things are used on that island, by whoever is there; the rest is one's own.
//
//   const finds = findsView({ scene, groundAt, notice, cue, count, claim, grant, taken(land, find, mine) })
//   finds.targets(land id) · finds.kit(land id) → { rocket: 2, … } or null: the heavy things that have been taken up there
//   finds.all(land id): whether every heavy thing is · finds.left(land id, [{ id, left }]): what a fight that was run from has left of them
//   finds.gone(land id, find id): somebody else has taken it up · finds.again(land id): all of it lies there once more
import { kit, shade } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { heavyPart, makeHeavy } from '../heavy/heavy-models.js';
import { grenadeModel } from '../worksview.js';
import { DRILLS, WILDS } from './lands.js';
import { THINGS } from '../sheet.js';

const TIN = 0xc9b45e, CLOTH = 0xe8dcc0, WOOD = 0x8a6a48, IRON = 0x4c5560, GLASS = 0x5f7f5a, RAG = 0xe8dcc0, PAINT = '#5d7a8a';
export const LYING = Object.fromEntries([...DRILLS, ...WILDS].map(d => [d.id, d.finds]));
const FORMS = {
    tin(k) { k.box(-0.28, 0, -0.19, 0.28, 0.28, 0.19, TIN); k.box(-0.295, 0.28, -0.205, 0.295, 0.33, 0.205, shade(TIN, 1.15)); k.rod([-0.1, 0.36, 0], [0.1, 0.36, 0], 0.018, IRON, { n: 6 }); },
    case(k) { k.box(-0.5, 0, -0.18, 0.5, 0.2, 0.18, WOOD); k.box(-0.52, 0.2, -0.2, 0.52, 0.25, 0.2, shade(WOOD, 1.12)); for (const x of [-0.34, 0.34]) k.box(x - 0.04, 0, -0.19, x + 0.04, 0.26, 0.21, IRON); },
    bar(k) { k.rod([0, -0.1, 0], [0.12, 0.62, 0.05], 0.028, IRON, { n: 8 }); k.rod([0.12, 0.62, 0.05], [0.24, 0.7, 0.05], 0.028, IRON, { n: 8 }); },
    bottle(k) { for (const x of [-0.12, 0.12]) { k.lathe([[0, 0.055], [0.2, 0.055], [0.27, 0.022], [0.34, 0.022]], GLASS, { n: 10, x, z: 0, end: true }); k.rod([x, 0.33, 0], [x + 0.05, 0.43, 0.02], 0.018, RAG, { n: 6 }); } },
};
export function findsView({ scene, groundAt, notice, cue, count, claim, grant, taken }) {
    const lists = new Map();
    const shadowed = (g) => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
    function model(f) {
        const k = kit(['solid']);
        if (FORMS[f.form]) { FORMS[f.form](k); return shadowed(drawn(k).group); }
        k.box(-0.56, 0, -0.34, 0.56, 0.34, 0.34, WOOD); for (const x of [-0.42, 0.42]) k.box(x - 0.05, 0, -0.355, x + 0.05, 0.345, 0.355, shade(WOOD, 0.8)); k.box(-0.62, 0.34, -0.4, 0.62, 0.37, 0.4, CLOTH); k.box(-0.62, 0.16, 0.38, 0.62, 0.37, 0.41, CLOTH); const g = drawn(k).group, m = f.form === 'grenade' ? drawn(grenadeModel()).group : ['rocket', 'railgun'].includes(f.form) ? makeHeavy(f.form, PAINT) : heavyPart(f.form, PAINT);   // (on a box, with a cloth over it, so that it is seen in the grass)
        const big = { sentry: 0.5, gravity: 1.5, emp: 1.3, c4: 1.3, grenade: 1.4, airstrike: 1.2 }[f.form] ?? 0.9; m.position.y = f.form === 'sentry' ? 0.37 : 0.37 + 0.16 * big; m.rotation.y = 0.9; m.scale.multiplyScalar(big); g.add(m); return shadowed(g);
    }
    function listOf(land) {   // (made when one first comes there)
        if (!LYING[land]) return [];
        if (!lists.has(land)) lists.set(land, LYING[land].map((f) => { const at = [f.at[0], groundAt(...f.at), f.at[1]], g = model(f); g.position.set(...at); scene.add(g); return { f, at, g, off: false, left: f.kit ? { ...f.kit } : null }; }));
        return lists.get(land);
    }
    const many = (list) => list.map(([id, n]) => (n > 1 ? `${n} × ${THINGS[id].name.replace(/^An? /, '').toLowerCase()}` : THINGS[id].name.replace(/^./, c => c.toLowerCase()))).join(', ');
    let busy = false;
    async function take(land, o) {
        if (busy || o.off) return; busy = true;
        try {
            const { f } = o, got = [];
            if (f.once && !Object.keys(f.once).every(id => count(id)) && await claim(`find.${land}.${f.id}`, { things: f.once })) got.push(...Object.entries(f.once));   // (that is had once: after it there is only what goes with it)
            const short = Object.entries(f.upTo ?? {}).map(([id, n]) => [id, n - count(id) - (got.find(g => g[0] === id)?.[1] ?? 0)]).filter(([, n]) => n > 0);
            if (short.length) { if (await grant({ things: Object.fromEntries(short) })) got.push(...short); else if (!got.length) { notice('Not now. (It could not be kept: are you signed in, and somebody?)'); return; } }
            if (!f.kit && !got.length) { notice('Nothing in it that you have not got enough of already.'); return; }
            o.off = true; o.g.visible = false; cue(f.form === 'tin' || f.form === 'case' ? 'chest_open' : 'ui_find');
            notice(f.kit ? f.says + (/”$/.test(f.says) ? '' : '.') : `${f.says}. In your bag: ${many(got)}.`); taken(land, f, true);
        } finally { busy = false; }
    }
    const heavy = (land) => listOf(land).filter(o => o.f.kit);
    return {
        targets: (land) => listOf(land).filter(o => !o.off).map(o => ({ kind: 'puzzle', key: `find.${land}.${o.f.id}`, name: o.f.name, at: o.at, r: 0.6, h: 0.7, rows: [[o.f.form === 'case' || o.f.form === 'tin' ? 'Open it' : 'Take it', () => take(land, o)]], look: o.f.look })),
        kit(land) { const sum = {}; for (const o of heavy(land)) if (o.off) for (const [id, n] of Object.entries(o.left)) if (n > 0) sum[id] = (sum[id] ?? 0) + n; return Object.keys(sum).length ? sum : null; },
        here: (land) => { listOf(land); },   // (put there, when one is)
        all: (land) => heavy(land).length > 0 && heavy(land).every(o => o.off),
        left(land, now) { const have = Object.fromEntries((now ?? []).map(k => [k.id, k.left])); for (const o of heavy(land)) if (o.off) for (const id of Object.keys(o.left)) { const n = Math.min(o.f.kit[id], have[id] ?? 0); o.left[id] = n; have[id] = (have[id] ?? 0) - n; } },
        gone(land, id) { const o = listOf(land).find(q => q.f.id === id); if (o?.f.kit && !o.off) { o.off = true; o.g.visible = false; taken(land, o.f, false); } },
        again(land) { for (const o of listOf(land)) { o.off = false; o.g.visible = true; if (o.f.kit) o.left = { ...o.f.kit }; } },
    };
}
