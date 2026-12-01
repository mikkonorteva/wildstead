// What lies out in the country (Mikko 29.11.2026: "RUTKASTI lisää mielenkiintoa kylän ulkopuolelle. kaikenmaailman
// raunioita ja tutkittavaa"): the leavings of the old town and of whoever came through since — a burnt farmhouse, a
// bus gone to rust, a camp somebody did not come back to, a pylon down across the grass, a wayside shrine, a
// watchtower, a dry well. Each is somewhere to walk to, to look at, and to go through: its caches are searched as a
// house's cupboards are (rummage.js — the same rules, the same few days before anything is there again).
// Rules and words only: nothing here knows about the screen (models/ruin.js builds them, main.js lets one at them).
//
//   ruinSites({ area: { x0, z0, x1, z1 }, fits(x, z, r) → the ground's height there | null, rand, most? })
//                              → [{ id, kind, at: [x, z], y, yaw, seed }]   never two within APART of each other
//   RUINS[kind]                → { name, r, caches: [{ kind, at: [x, z], r, h }], says: […] }   (its own space: x across, z to the front)
//   wallsOf(seed)              the farmhouse's walls as they stand: [{ x0, z0, x1, z1, h }]
//   solidsOf(site)             → what of it is in the way: [{ outline, base, top, box }]   (core/solids.js)
//   planOf(site)               → { key, pieces: [{ kind, at: [x, z], r, h, name }] }   as rummage.js wants it, in the world
//   lookAtRuin(site)           → what one sees, looking at it
//   cacheName(kind)            → what a cache is called
export const APART = 58;
const rngOf = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };

// The farmhouse's walls: a rectangle of stone 7 by 5, in stretches — each as high as the fire and the years left it,
// one of the front ones gone altogether (where the door was).
export function wallsOf(seed) {
    const r = rngOf(seed ^ 0x51f3), out = [], X = 3.5, Z = 2.5, T = 0.42;
    const run = (ax, az, bx, bz, n, door = -1) => {
        for (let i = 0; i < n; i++) {
            if (i === door) continue;
            const t0 = i / n, t1 = (i + 1) / n, h = r() < 0.2 ? 0.35 : 0.7 + r() * 2.1;
            const x0 = ax + (bx - ax) * t0, x1 = ax + (bx - ax) * t1, z0 = az + (bz - az) * t0, z1 = az + (bz - az) * t1;
            out.push({ x0: Math.min(x0, x1) - (az === bz ? 0 : T / 2), x1: Math.max(x0, x1) + (az === bz ? 0 : T / 2), z0: Math.min(z0, z1) - (az === bz ? T / 2 : 0), z1: Math.max(z0, z1) + (az === bz ? T / 2 : 0), h: +h.toFixed(2) });
        }
    };
    run(-X, Z, X, Z, 5, 1 + Math.floor(r() * 3)); run(-X, -Z, X, -Z, 5); run(-X, -Z, -X, Z, 4); run(X, -Z, X, Z, 4);
    return out;
}

const CACHES = {
    strongbox: 'A strongbox', trunk: 'A luggage hold', pack: 'A pack', junction: 'A junction box', offering: 'An offering bowl', locker: 'A locker', bucket: 'A well bucket', glovebox: 'A driver’s box',
};
export const cacheName = (kind) => CACHES[kind] ?? 'Something left';

export const RUINS = {
    farmhouse: { name: 'A burnt-out farmhouse', r: 5.2, often: 4,
        caches: [{ kind: 'strongbox', at: [1.9, -1.3], r: 0.45, h: 0.5 }, { kind: 'locker', at: [-2.4, -1.6], r: 0.45, h: 1.5 }],
        says: ['A farmhouse, burnt. The chimney stands and the roof does not. Whoever lived here left with the fire behind them, or did not leave.', 'Stone walls to the height of a child, black on the inside. A kettle is still on what was the stove.', 'A house, once. The grass has come in through the door and made itself at home.'] },
    wreck: { name: 'A wrecked bus', r: 4.4, often: 3,
        caches: [{ kind: 'trunk', at: [-3.25, 0.1], r: 0.55, h: 1.1 }, { kind: 'glovebox', at: [2.5, 0.75], r: 0.4, h: 1.3 }],
        says: ['A bus, on its rims, gone the colour of the earth. The board at the front still says where it was going: ORRERY CENTRAL.', 'A bus. Every window out, every seat still in rows, facing the way they were going.', 'A bus that stopped here and was not started again. Somebody has scratched a tally into the door: forty-one days.'] },
    camp: { name: 'An abandoned camp', r: 3.4, often: 4,
        caches: [{ kind: 'pack', at: [1.3, 0.9], r: 0.4, h: 0.5 }],
        says: ['A camp. The tent is down, the fire has been cold a long time, and the pack is still here. Nobody leaves a pack.', 'Somebody’s camp: a ring of stones, a bedroll gone to moss. They meant to come back to it.', 'A camp, tidy as a made bed, and abandoned. A cup hangs from a stick by the fire.'] },
    pylon: { name: 'A fallen pylon', r: 6.5, often: 3,
        caches: [{ kind: 'junction', at: [-4.6, 1.1], r: 0.4, h: 1.2 }],
        says: ['One of Orrery’s pylons, down across the grass like something shot. The wires it carried are long gone: somebody wanted them.', 'A pylon, fallen. Its feet are still bolted to the concrete: it broke at the knees.', 'Steel lattice, lying where it fell. It hums a little, if you stand close. It should not.'] },
    shrine: { name: 'A wayside shrine', r: 2.2, often: 3,
        caches: [{ kind: 'offering', at: [0, 0.95], r: 0.32, h: 0.4 }],
        says: ['A wayside shrine: a stone house the size of a birdbox, a lantern beside it. Older than Orrery, and it has outlasted it.', 'A small shrine. Somebody has swept it. There is nobody for a long way in any direction.', 'A shrine by what was once a road. A fresh sprig has been left in the bowl. Not by anyone from the village.'] },
    tower: { name: 'A watchtower', r: 3.2, often: 2,
        caches: [{ kind: 'locker', at: [1.5, -1.2], r: 0.45, h: 1.5 }],
        says: ['A watchtower, timber, leaning a little more each winter. Somebody watched from here for something. It is not written down for what.', 'A lookout on four legs, the ladder short of its bottom rungs. From up there one would see the Lantern’s hill.', 'A tower, hammered together in a hurry and standing longer than anyone meant it to.'] },
    well: { name: 'An old well', r: 2, often: 2,
        caches: [{ kind: 'bucket', at: [0.9, 0.5], r: 0.3, h: 0.45 }],
        says: ['A well, dry. A stone dropped in it takes a long time to say so.', 'An old well, its rope gone to threads. Somebody has scratched a face on the rim, smiling.', 'A well with a roof over it and nothing in it. Coins, people say. People say that of every well.'] },
};
export const KINDS = Object.keys(RUINS);

// Each kind has its share of them (often): the next one sought is always of the kind furthest short of its share, so
// that the big ones — which fit in fewer places — are not crowded out by the small.
export function ruinSites({ area, fits, rand, most = 60 }) {
    const out = [], weight = KINDS.reduce((n, k) => n + RUINS[k].often, 0), count = Object.fromEntries(KINDS.map(k => [k, 0]));
    for (let n = 0; n < most; n++) {
        const kind = KINDS.reduce((best, k) => (RUINS[k].often * (n + 1) / weight - count[k] > RUINS[best].often * (n + 1) / weight - count[best] ? k : best), KINDS[0]);
        for (let tries = 0; tries < 80; tries++) {
            const x = Math.round(area.x0 + rand() * (area.x1 - area.x0)), z = Math.round(area.z0 + rand() * (area.z1 - area.z0));
            const yaw = Math.floor(rand() * 16) / 16 * Math.PI * 2, seed = Math.floor(rand() * 0x7fffffff) + 1;
            if (out.some(o => Math.hypot(o.at[0] - x, o.at[1] - z) < APART)) continue;
            const y = fits(x, z, RUINS[kind].r);
            if (y === null || y === undefined) continue;
            out.push({ id: 'r' + (out.length + 1), kind, at: [x, z], y, yaw, seed });
            break;
        }
        count[kind]++;   // (found or not: its turn is had)
    }
    return out;
}

// A place of a ruin's own space, in the world: turned as the ruin is, and moved to where it stands.
export const inWorld = (site, [x, z]) => { const c = Math.cos(site.yaw), s = Math.sin(site.yaw); return [site.at[0] + x * c + z * s, site.at[1] - x * s + z * c]; };

const boxesOf = (site) => {
    if (site.kind === 'farmhouse') return [...wallsOf(site.seed).map(w => [w.x0, w.z0, w.x1, w.z1, w.h]), [-3.3, -2.3, -2.3, -1.3, 4.2]];
    if (site.kind === 'wreck') return [[-3.2, -1.2, 3.2, 1.2, 2.5]];
    if (site.kind === 'camp') return [[-1.9, -1.5, -0.2, -0.2, 0.7]];
    if (site.kind === 'pylon') return [[-5.6, -0.9, -4, 0.7, 1.3], [-4, -0.8, 6, 0.8, 1.1]];
    if (site.kind === 'shrine') return [[-0.6, -0.7, 0.6, 0.5, 1.5], [1.1, -0.2, 1.6, 0.3, 1.4]];
    if (site.kind === 'tower') return [[-1.25, -1.25, -0.95, -0.95, 6], [0.95, -1.25, 1.25, -0.95, 6], [-1.25, 0.95, -0.95, 1.25, 6], [0.95, 0.95, 1.25, 1.25, 6]];
    return [[-0.8, -0.8, 0.8, 0.8, 0.9]];
};
export function solidsOf(site) {
    return boxesOf(site).map(([x0, z0, x1, z1, top]) => {
        const outline = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(p => inWorld(site, p));
        return { outline, base: site.y - 0.5, top: site.y + top, box: [Math.min(...outline.map(p => p[0])), Math.min(...outline.map(p => p[1])), Math.max(...outline.map(p => p[0])), Math.max(...outline.map(p => p[1]))] };
    });
}
export const planOf = (site) => ({ key: `ruin.${site.id}.${site.kind}.${site.at[0]}.${site.at[1]}`, pieces: RUINS[site.kind].caches.map(c => ({ kind: c.kind, at: inWorld(site, c.at), r: c.r, h: c.h, name: cacheName(c.kind) })) });
export const lookAtRuin = (site) => { const says = RUINS[site.kind].says; return says[site.seed % says.length]; };
