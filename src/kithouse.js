// HOUSES OF PIECES (Mikko 30.11.2026: "tehdään talot alusta asti uusiksi, että ovat tuhottaviakin" — and "täysi random
// ei ole niin tärkeä": a few looks, not endless ones). A house is put together of pieces a metre or so across: its walls
// panel by panel (a plain one, one with a window, the one with the door), storey over storey; its corner posts; its roof
// strip by strip; the gables over its end walls; a chimney or a porch, as its look has. A blast takes out the pieces
// in it — and what stood on them comes down after: a wall's upper storey over a panel gone, the roof over a wall gone,
// all of it where too much of the wall under it is gone. What is broken is not kept anywhere: it is worked out from
// the blasts (where, how far, when — main.js keeps those), the same on every screen. Plain numbers only; how a house
// is drawn is kithouse-mesh.js.
//
//   KIT                          its measures, metres
//   LOOKS, LOOK_IDS              the looks a house can have: timber, board, stone
//   houseOf(building, { front }) → a house | null (non-kit buildings still use core/buildings.js)
//       building: { outline: [[x, z] ×4], height, style?: { seed, front?, look? } }; front: the index of the wall its door is in, or null
//       → { outline, look, palette, seed, storeys, storey, eave, ridge, front, walls: [{ a, b, len, dir, out, n, pw }],
//           pieces: [{ id, kind, side?, row?, k?, u0?, u1?, y0?, y1?, c: [x, y, z], under: [ids], … }], home }
//         kind: 'wall' | 'window' | 'door' (in a wall: side, row, k, u0, u1, y0, y1) | 'post' | 'roof' | 'gable' | 'chimney' | 'porch'
//         home: as core/buildings.js says a home is (home.js planOf: outline, ground, doors, seed)
//   brokenOf(house, blasts)      → a Set of the ids of its pieces that are down. blasts: [{ at: [x, y, z], r, key }]
//   frontOf(walls, toward)       → the index of the wall whose middle is nearest a place (the lane), or that looks most a way
import { area2, triangulate } from './core/mesh.js';
import { ISLE } from './place.js';

export const KIT = { panel: 1.2, storey: 2.95, wall: 0.12, plinth: 0.3, eave: 0.5, over: 0.32, roof: 0.13,
    door: { wide: 0.96, top: 2.05 }, window: { wide: 0.74, sill: 0.82, head: 1.92 }, ragged: 0.35, falls: 0.5 };
// Each look: its roof (hip: four slopes; gable: two, and gables at its ends), how steep (rise in a metre of run), what
// it has besides, where its windows go (every so many panels), and a few sets of colours, one of them a house's own.
export const LOOKS = {
    timber: { roof: 'hip', pitch: 0.5, every: 2, low: 1.0, extra: null, finish: { wall: 'plaster', low: 'boards', roof: 'kawara' },
        palettes: [
            { wall: 0xe8dfca, low: 0x4a3626, trim: 0x2f241c, roof: 0x3c4047, plinth: 0x8f8a80, door: 0x5a4030, glass: 0x9fb4bd },
            { wall: 0xd9cfb8, low: 0x5b4330, trim: 0x3a2b20, roof: 0x4b4a46, plinth: 0x7d786e, door: 0x6a4a32, glass: 0x9fb4bd },
            { wall: 0xefe8d6, low: 0x3c3a36, trim: 0x26221f, roof: 0x2f3a44, plinth: 0x9a9488, door: 0x3f3a33, glass: 0xa9bcc4 }] },
    board: { roof: 'gable', pitch: 0.42, every: 3, low: 0, extra: 'porch', finish: { wall: 'boards', low: 'boards', roof: 'tin' },
        palettes: [
            { wall: 0xb9a27e, low: 0xb9a27e, trim: 0xf0ead8, roof: 0x8e3b2e, plinth: 0x8f8a80, door: 0x3f5a6e, glass: 0x9fb4bd },
            { wall: 0x8fa38a, low: 0x8fa38a, trim: 0xefe9d9, roof: 0x3e5560, plinth: 0x7d786e, door: 0x8e3b2e, glass: 0x9fb4bd },
            { wall: 0xc7b48a, low: 0xc7b48a, trim: 0x5a4636, roof: 0x5e6b4a, plinth: 0x9a9488, door: 0x5a4636, glass: 0xa9bcc4 }] },
    stone: { roof: 'gable', pitch: 0.78, every: 2, low: 1.1, extra: 'chimney', finish: { wall: 'plaster', low: 'stone', roof: 'akagawara' },
        palettes: [
            { wall: 0xf0ebe0, low: 0x9a9488, trim: 0x4a4038, roof: 0xa4553c, plinth: 0x7d786e, door: 0x4a5a3a, glass: 0x9fb4bd },
            { wall: 0xe6dcc8, low: 0x8a8478, trim: 0x3a3430, roof: 0x8c4a36, plinth: 0x6f6a62, door: 0x6e3a2e, glass: 0x9fb4bd },
            { wall: 0xf4efe6, low: 0xa7a194, trim: 0x2f3a44, roof: 0x5d6064, plinth: 0x8f8a80, door: 0x2f3a44, glass: 0xa9bcc4 }] },
};
export const LOOK_IDS = Object.keys(LOOKS);

const add = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const hashOf = (text) => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };

export function wallsOf(outline) {
    const n = outline.length;
    const walls = outline.map((a, i) => { const b = outline[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, dir = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; return { a, b, len, dir, out: [dir[1], -dir[0]] }; });
    if (area2(outline) < 0) for (const w of walls) w.out = [-w.out[0], -w.out[1]];   // (out is out, whichever way round it was drawn: as home.js has it)
    return walls;
}
const square = (walls) => walls.length === 4 && walls.every((w, i) => Math.abs(dot(w.dir, walls[(i + 1) % 4].dir)) < 0.03);

export function frontOf(walls, { near = null, toward = null } = {}) {
    const ok = walls.map((w, i) => i).filter(i => walls[i].len >= 2.4);
    if (!ok.length) return walls.reduce((i, w, j) => w.len > walls[i].len ? j : i, 0);
    if (toward) return ok.reduce((best, i) => (dot(walls[i].out, toward) > dot(walls[best].out, toward) ? i : best), ok[0]);
    if (near) return ok.reduce((best, i) => (near(add(walls[i].a, walls[i].dir, walls[i].len / 2)) < near(add(walls[best].a, walls[best].dir, walls[best].len / 2)) ? i : best), ok[0]);
    return ok.reduce((best, i) => (walls[i].len > walls[best].len ? i : best), ok[0]);
}

// A convex polygon of [x, y, z] cut to where along (a unit way, level) it lies between u0 and u1, from origin.
function clip(poly, origin, along, u0, u1) {
    const at = (p) => (p[0] - origin[0]) * along[0] + (p[2] - origin[2]) * along[2];
    const cut = (pts, keep) => {
        const out = [];
        for (let i = 0; i < pts.length; i++) {
            const p = pts[i], q = pts[(i + 1) % pts.length], fp = keep(at(p)), fq = keep(at(q));
            if (fp >= 0) out.push(p);
            if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]); }
        }
        return out;
    };
    return cut(cut(poly, (u) => u - u0), (u) => u1 - u);
}
const middle = (pts) => pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length], [0, 0, 0]);

export function houseOf(building, { front = null, island = ISLE } = {}) {
    const outline = building?.outline;
    if (!outline || outline.length < 3 || outline.length > 16) return null;
    const walls = wallsOf(outline);
    const free = !square(walls) || walls.some(w => w.len < 2.4);
    if (free && (!island || building.style?.kind !== 'house' || walls.some(w => w.len < 0.4) || Math.abs(area2(outline)) < 1)) return null;
    const seed = building.style?.seed ?? Math.floor(hashOf(JSON.stringify(outline.map(p => p.map(v => Math.round(v * 10))))) * 2 ** 30);
    const look = LOOKS[building.style?.look] ? building.style.look : LOOK_IDS[seed % LOOK_IDS.length], L = LOOKS[look];
    const palette = L.palettes[Math.floor(seed / 7) % L.palettes.length];
    const storeys = (building.height ?? 3.6) > 5 ? 2 : 1, H = KIT.storey, eave = storeys * H;
    const f = walls[front]?.len >= 1.18 ? front : frontOf(walls);
    if (walls[f].len < KIT.door.wide) return null;
    const pieces = [], byId = new Map(), put = (p) => { pieces.push(p); byId.set(p.id, p); return p; };

    // The walls, panel by panel: the door in the middle of the front (a little to one side of it, as the house has it),
    // the windows every so many panels — never in a corner panel, nor beside the door.
    walls.forEach((w, i) => {
        w.n = Math.max(1, Math.round(w.len / KIT.panel));
        if (free && i === f && w.len / w.n < KIT.door.wide) w.n--; w.pw = w.len / w.n;
        const said = i === f && building.style?.doorAt, mid = said ? dot(sub(said, w.a), w.dir) : 0;   // (doorAt: a place its door is to be at, as near as its panels allow)
        if (said) { const off = (n) => Math.abs((Math.min(n - 1, Math.max(0, Math.floor(mid * n / w.len))) + 0.5) * w.len / n - mid); if (w.n > 2 && off(w.n - 1) < off(w.n) - 0.01) { w.n--; w.pw = w.len / w.n; } }
        const doorK = said ? Math.min(w.n - 1, Math.max(0, Math.floor(mid / w.pw))) : i === f ? Math.max(0, Math.min(w.n - 1, Math.floor((w.n - 1) / 2) + (w.n > 4 && seed % 2 ? 1 : 0))) : -1;
        for (let r = 0; r < storeys; r++) for (let k = 0; k < w.n; k++) {
            const mod = (v) => ((v % L.every) + L.every) % L.every, inner = k > 0 && k < w.n - 1;
            const window = inner && w.n >= 3 && (i === f ? mod(k - doorK) === 0 : mod(k - Math.floor((w.n - 1) / 2)) === 0) && !(r === 0 && Math.abs(k - doorK) === 1);   // (in step with the door, or with the middle of the wall)
            const kind = r === 0 && k === doorK ? 'door' : (window || (r > 0 && k === doorK)) ? 'window' : 'wall';
            const u0 = k * w.pw, u1 = (k + 1) * w.pw, y0 = r * H, y1 = (r + 1) * H, m = add(w.a, w.dir, (u0 + u1) / 2);
            put({ id: `w${i}.${r}.${k}`, kind, side: i, row: r, k, u0, u1, y0, y1, c: [m[0], (y0 + y1) / 2, m[1]], under: r ? [`w${i}.${r - 1}.${k}`] : [] });
        }
    });
    // Even the short island facades have room for a window. Store it on its
    // own wall panel so that damage and rebuilding use the same persistent ids.
    if (island) {
        const row = pieces.filter(p => p.side === f && p.row === 0);
        const door = row.find(p => p.kind === 'door'), u = (door.u0 + door.u1) / 2;
        for (const sign of [-1, 1]) {
            const clear = sign > 0 ? walls[f].len - u : u;
            if (clear < 2.05 || row.some(p => p.kind === 'window' && (p.u0 - u) * sign > 0)) continue;
            const x = u + sign * (KIT.door.wide / 2 + clear) / 2;
            const p = row[Math.floor(x / walls[f].pw)];
            if (p?.kind === 'wall') {
                p.kind = 'window';
                p.bay = { x, width: Math.min(clear - 1.39, look === 'board' ? 1.99 : 1.036) };
            }
        }
    }
    // The corner posts: down when the panels either side of them are.
    walls.forEach((w, i) => { const v = walls[(i + walls.length - 1) % walls.length]; put({ id: `p${i}`, kind: 'post', at: w.a, c: [w.a[0], eave / 2, w.a[1]], under: [], beside: [`w${i}.0.0`, `w${(i + walls.length - 1) % walls.length}.0.${v.n - 1}`] }); });

    const { C, U, V, Lh, Wh, ridge } = (free ? drawnRoof : regularRoof)({ walls, outline, L, eave, storeys, seed, pieces, put });
    const doorPiece = pieces.find(p => p.kind === 'door'), fw = walls[f];
    if ((L.extra === 'porch' || island) && doorPiece) {
        const m = add(fw.a, fw.dir, (doorPiece.u0 + doorPiece.u1) / 2);
        put({ id: 'q', kind: 'porch', at: m, dir: fw.dir, out: fw.out, wide: 2.0, deep: 1.25, high: KIT.door.top + 0.42, c: [m[0] + fw.out[0] * 0.6, 2.3, m[1] + fw.out[1] * 0.6], under: [doorPiece.id] });
    }

    // Its inside (home.js): the ground floor, its door where the door panel is.
    const ground = H - 0.22, dw = KIT.door.wide;
    const home = { outline: outline.map(p => [...p]), ground, seed, doors: doorPiece ? [{ p: fw.a, dir: fw.dir, out: fw.out, u0: (doorPiece.u0 + doorPiece.u1 - dw) / 2, u1: (doorPiece.u0 + doorPiece.u1 + dw) / 2, top: KIT.door.top }] : [] };
    return { outline, look, palette, seed, island, free, resident: building.style?.resident, storeys, storey: H, eave, ridge, front: f, walls, pieces, byId, home, frame: { C, U, V, Lh, Wh } };
}

export function regularRoof({ walls, outline, L, eave, storeys, seed, pieces, put }) {
    // The roof: its slopes, each a flat convex piece laid from its eave up, cut in strips along the eave as wide as the
    // panels under it. Gable: two slopes over the long walls, and the gables over the end walls. Hip: four slopes.
    const long = walls[0].len >= walls[1].len ? 0 : 1, U = walls[long].dir, V = walls[(long + 1) % 4].dir;
    const C = outline.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]), Lh = walls[long].len / 2, Wh = walls[(long + 1) % 4].len / 2;
    const P = (u, v, y) => [C[0] + U[0] * u + V[0] * v, y, C[1] + U[1] * u + V[1] * v], pitch = L.pitch, o = KIT.eave, ridge = eave + pitch * Wh;
    const sideAt = (way) => walls.reduce((best, w, i) => (dot(w.out, way) > dot(walls[best].out, way) ? i : best), 0);   // the wall that looks a way
    const under = (side, a, b) => { const w = walls[side], list = []; for (let k = 0; k < w.n; k++) if ((k + 1) * w.pw > a + 0.05 && k * w.pw < b - 0.05) list.push(`w${side}.${storeys - 1}.${k}`); return list; };
    const slopes = [];
    for (const s of [-1, 1]) {   // the two long slopes (over the walls that look ±V)
        const end = L.roof === 'gable' ? Lh + KIT.over : Lh + o, top = L.roof === 'gable' ? Lh + KIT.over : Math.max(0, Lh - Wh);
        const poly = top > 0.01 ? [P(-end, s * (Wh + o), eave - pitch * o), P(end, s * (Wh + o), eave - pitch * o), P(top, 0, ridge), P(-top, 0, ridge)] : [P(-end, s * (Wh + o), eave - pitch * o), P(end, s * (Wh + o), eave - pitch * o), P(0, 0, ridge)];
        slopes.push({ poly, along: [U[0], 0, U[1]], side: sideAt([V[0] * s, V[1] * s]), from: -end, to: end });
    }
    if (L.roof === 'hip') for (const s of [-1, 1]) {   // and the two ends
        const top = Math.max(0, Lh - Wh);
        slopes.push({ poly: [P(s * (Lh + o), -(Wh + o), eave - pitch * o), P(s * (Lh + o), Wh + o, eave - pitch * o), P(s * top, 0, ridge)], along: [V[0], 0, V[1]], side: sideAt([U[0] * s, U[1] * s]), from: -(Wh + o), to: Wh + o });
    }
    slopes.forEach((sl, j) => {
        const w = walls[sl.side], n = Math.max(1, Math.round((sl.to - sl.from) / KIT.panel)), step = (sl.to - sl.from) / n, origin = [C[0], 0, C[1]];
        // (where along its wall a strip lies: the wall's own u, from its corner a)
        const wallU = (t) => { const p = [C[0] + sl.along[0] * t, C[1] + sl.along[2] * t]; return dot(sub(p, w.a), w.dir); };
        for (let k = 0; k < n; k++) {
            const pts = clip(sl.poly, origin, sl.along, sl.from + k * step, sl.from + (k + 1) * step);
            if (pts.length < 3) continue;
            const a = wallU(sl.from + k * step), b = wallU(sl.from + (k + 1) * step);
            put({ id: `r${j}.${k}`, kind: 'roof', slope: j, side: sl.side, from: Math.min(a, b), to: Math.max(a, b), pts, c: middle(pts), under: under(sl.side, Math.min(a, b), Math.max(a, b)) });
        }
    });
    if (L.roof === 'gable') for (const s of [-1, 1]) {   // the gables: each over its end wall, in the panels of it
        const side = sideAt([U[0] * s, U[1] * s]), w = walls[side], tri = [P(s * Lh, -Wh, eave), P(s * Lh, Wh, eave), P(s * Lh, 0, ridge)];
        for (let k = 0; k < w.n; k++) {
            const a = add(w.a, w.dir, k * w.pw), along = [w.dir[0], 0, w.dir[1]], pts = clip(tri, [w.a[0], 0, w.a[1]], along, k * w.pw, (k + 1) * w.pw);
            if (pts.length >= 3 && Math.max(...pts.map(p => p[1])) > eave + 0.05) put({ id: `g${side}.${k}`, kind: 'gable', side, k, pts, c: middle(pts), under: [`w${side}.${storeys - 1}.${k}`], at: a });
        }
    }
    // What a look has besides: a chimney through the roof (stone), a porch over the door (board).
    if (L.extra === 'chimney') {
        const at = P(Lh * 0.45 * (seed % 2 ? 1 : -1), Wh * 0.35, 0), roofBelow = pieces.filter(p => p.kind === 'roof').reduce((best, p) => (Math.hypot(p.c[0] - at[0], p.c[2] - at[2]) < Math.hypot(best.c[0] - at[0], best.c[2] - at[2]) ? p : best));
        put({ id: 'c', kind: 'chimney', at: [at[0], at[2]], axis: U, low: eave + pitch * (Wh - Wh * 0.35) - 0.4, high: ridge + 0.75, c: [at[0], ridge, at[2]], under: [roofBelow.id] });
    }
    return { C, U, V, Lh, Wh, ridge };
}

// A drawn floor plan can turn back on itself. Clip convex ears separately so a
// roof course never bridges a courtyard. Each fragment rests on one real panel.
function drawnRoof({ outline, walls, eave, storeys, L, pieces, put }) {
    const U = walls.reduce((a, b) => (a.len >= b.len ? a : b)).dir,
        V = [-U[1], U[0]];
    const extent = (axis) => {
        const x = outline.map((q) => dot(q, axis));
        return [(Math.min(...x) + Math.max(...x)) / 2, (Math.max(...x) - Math.min(...x)) / 2];
    };
    const [u0, span] = extent(U),
        [v0, Wh] = extent(V);
    const C = add(add([0, 0], U, u0), V, v0),
        Lh = Math.hypot(span, Wh);
    const pitch = Math.min(L.pitch, 2.4 / Wh),
        ridge = eave + pitch * Wh;
    const origin = [C[0], 0, C[1]],
        across = [V[0], 0, V[1]],
        along = [U[0], 0, U[1]];
    const rise = ([x, , z]) => [x, ridge - pitch * Math.abs(x * V[0] + z * V[1] - v0), z];
    const top = pieces.filter((p) => p.row === storeys - 1);
    for (const panel of top) {
        const { side, k, u0: a, u1: b } = panel,
            w = walls[side];
        const d0 = dot(sub(w.a, C), V),
            step = dot(w.dir, V);
        const split = -d0 / step;
        const stops = split > a + 1e-6 && split < b - 1e-6 ? [a, split, b] : [a, b];
        for (let i = 1; i < stops.length; i++) {
            const base = stops.slice(i - 1, i + 1).map((u) => {
                const [x, z] = add(w.a, w.dir, u);
                return [x, eave, z];
            });
            const edge = base.map(rise);
            if (Math.max(edge[0][1], edge[1][1]) < eave + 1e-6) continue;
            const pts = [...base, edge[1], edge[0]];
            put({ id: 'g' + side + '.' + k + '.' + i, kind: 'gable', side, k, pts, c: middle(pts), under: [panel.id] });
        }
    }
    const ids = triangulate(outline),
        n = Math.ceil((2 * span) / KIT.panel),
        width = (2 * span) / n;
    for (let i = 0; i < ids.length; i += 3) {
        const tri = ids.slice(i, i + 3).map((j) => [outline[j][0], 0, outline[j][1]]);
        for (const slope of [0, 1]) {
            const half = clip(tri, origin, across, slope ? 0 : -Wh - 1, slope ? Wh + 1 : 0);
            if (half.length < 3) continue;
            for (let k = 0; k < n; k++) {
                const cut = clip(half, origin, along, k * width - span, (k + 1) * width - span);
                const pts = cut
                    .filter(([x, , z], j) => {
                        const a = cut[(j + 1) % cut.length];
                        return Math.hypot(a[0] - x, a[2] - z) > 1e-7;
                    })
                    .map(rise);
                if (pts.length < 3 || Math.abs(area2(pts.map(([x, , z]) => [x, z]))) < 1e-8) continue;
                const c = middle(pts),
                    dist = (p) => (p.c[0] - c[0]) ** 2 + (p.c[2] - c[2]) ** 2;
                const panel = top.reduce((a, b) => (dist(a) < dist(b) ? a : b));
                put({ id: 'r' + i + '.' + slope + '.' + k, kind: 'roof', slope, side: panel.side, pts, c, under: [panel.id] });
            }
        }
    }
    return { C, U, V, Lh, Wh, ridge };
}

// What of a house is down, after so many blasts: every piece within a blast's reach, and some a little past it (by a
// die of its own: a ragged edge, not a circle) — and then what stood on what is down: a panel over a panel gone, a strip
// of roof or a gable over a wall gone, the chimney with its roof, the porch with its door, a post with both panels by it;
// and all the roof, and what is on it, where most of the top of the walls is gone.
export function brokenOf(house, blasts = []) {
    const out = new Set();
    if (!house || !blasts.length) return out;
    for (const p of house.pieces) for (const b of blasts) {
        const d = Math.hypot(p.c[0] - b.at[0], (p.c[1] - b.at[1]) * 0.8, p.c[2] - b.at[2]);
        if (d < b.r || (d < b.r * (1 + KIT.ragged) && hashOf(p.id + '|' + b.key) < (b.r * (1 + KIT.ragged) - d) / (b.r * KIT.ragged))) { out.add(p.id); break; }
    }
    if (!out.size) return out;
    const top = house.pieces.filter(p => p.row === house.storeys - 1), roofless = top.filter(p => out.has(p.id)).length > top.length * KIT.falls;
    for (let pass = 0; pass < 4; pass++) for (const p of house.pieces) {
        if (out.has(p.id)) continue;
        if (p.under.some(id => out.has(id)) || (p.beside && p.beside.every(id => out.has(id))) || (roofless && ['roof', 'gable', 'chimney'].includes(p.kind))) out.add(p.id);
    }
    return out;
}
