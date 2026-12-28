// EVERY HOUSE HAS THE SAME LOOK (Mikko 28.12.2026: "miksi kaikki talot ei noudata uutta kylän talojen hienoa lookkia.
// luulin että se on uusi talojen sääntö aina"): the houses of the home island (kithouse.js, island-house.js) are the way a
// house is drawn. Here are the other two kinds of them, made of the same pieces:
//
//   cellHouse(house, stateOf, { roof })  → { h, broken }: a house of squares (works.js: one fights in it, square by square),
//       as kithouse.js has one. house: { id, x0, z0, x1, z1 }; stateOf(x, z) → 'whole' | 'window' | 'broken' | 'gone' | null (a doorway)
//   standHouse({ w, d, h, … })           → h: one that only stands there (the adventure islands: props.js), its front to +z
//   meshOf(h, broken, opts)              → a Mesh (core/mesh.js) · split(mesh, y) → [what is under y, what is all over it]
import { KIT, LOOKS, LOOK_IDS, houseOf as kitOf, wallsOf, regularRoof, hashOf } from './kithouse.js';
import { kitMesh } from './kithouse-mesh.js';
import { TAG } from './core/mesh.js';

const LIP = 0.17, dot = (a, b) => a[0] * b[0] + a[1] * b[1];   // LIP: how far out of the middle of its squares a wall's face is

export function cellHouse(house, stateOf, { roof = true } = {}) {
    const { x0, z0, x1, z1 } = house, a = 0.5 - LIP, b = 0.5 + LIP, H = KIT.storey;
    const outline = [[x0 + a, z0 + a], [x1 + b, z0 + a], [x1 + b, z1 + b], [x0 + a, z1 + b]], walls = wallsOf(outline);
    const seed = Math.floor(hashOf('cells:' + house.id) * 2 ** 20), look = LOOK_IDS[seed % LOOK_IDS.length], L = LOOKS[look], palette = L.palettes[Math.floor(seed / 7) % L.palettes.length];
    const pieces = [], broken = new Set(), stubs = new Map(), byId = new Map(), put = (p) => { pieces.push(p); byId.set(p.id, p); return p; };
    const rows = [[x0, z0, 1, 0, x1 - x0 + 1], [x1, z0, 0, 1, z1 - z0 + 1], [x1, z1, -1, 0, x1 - x0 + 1], [x0, z1, 0, -1, z1 - z0 + 1]], doors = [];
    walls.forEach((w, i) => {
        const [x, z, dx, dz, n] = rows[i]; w.n = n; w.pw = 1;
        for (let k = 0; k < n; k++) {
            const c = [x + dx * k, z + dz * k], mid = [c[0] + 0.5, c[1] + 0.5], u = dot([mid[0] - w.a[0], mid[1] - w.a[1]], w.dir), s = stateOf(c[0], c[1]);
            const p = put({ id: `w${i}.0.${k}`, kind: s === null ? 'way' : s === 'window' || s === 'pane' ? 'window' : 'wall', side: i, row: 0, k, u0: Math.max(0, u - 0.5), u1: Math.min(w.len, u + 0.5), y0: 0, y1: H, c: [mid[0], H / 2, mid[1]], under: [], cell: c });
            if (s === 'window' || s === 'pane') { p.bay = { x: u, width: 0.84 }; p.open = s === 'window'; }
            if (s === null) doors.push(p);
            if (s === 'broken' || s === 'gone') { broken.add(p.id); stubs.set(p.id, s === 'broken' ? 0.62 : 0); }
        }
    });
    if (!doors.length) return null;
    const door = doors.find(p => walls[p.side].out[1] > 0.5) ?? doors[0], f = door.side, fw = walls[f]; door.kind = 'door';
    walls.forEach((w, i) => { const v = walls[(i + 3) % 4]; put({ id: `p${i}`, kind: 'post', at: w.a, c: [w.a[0], H / 2, w.a[1]], under: [], beside: [`w${i}.0.0`, `w${(i + 3) % 4}.0.${v.n - 1}`] }); if ([`w${i}.0.0`, `w${(i + 3) % 4}.0.${v.n - 1}`].some(q => broken.has(q))) broken.add(`p${i}`); });
    const { C, U, V, Lh, Wh, ridge } = regularRoof({ walls, outline, L, eave: H, storeys: 1, seed, pieces, put });
    const m = [fw.a[0] + fw.dir[0] * (door.u0 + door.u1) / 2, fw.a[1] + fw.dir[1] * (door.u0 + door.u1) / 2];
    put({ id: 'q', kind: 'porch', at: m, dir: fw.dir, out: fw.out, wide: 2.0, deep: 1.25, high: KIT.door.top + 0.42, c: [m[0] + fw.out[0] * 0.6, 2.3, m[1] + fw.out[1] * 0.6], under: [door.id] });
    if (!roof) for (const p of pieces) if (['roof', 'gable', 'chimney', 'porch'].includes(p.kind)) broken.add(p.id);
    if ([door.k - 1, door.k + 1].some(k => broken.has(`w${f}.0.${k}`))) broken.add('q');
    const h = { outline, look, palette, seed, island: true, free: false, walked: true, stubs, storeys: 1, storey: H, eave: H, ridge, front: f, walls, pieces, byId, home: { outline, ground: H - 0.22, seed, doors: [] }, frame: { C, U, V, Lh, Wh } };
    return { h, broken };
}

// w, d: how large; h: how high (two storeys over 4.4); wall, roof, door: colours; lean: where the door is, from the middle
export function standHouse({ w = 8, d = 6, h = 3.4, wall = null, roof = null, door = null, look = null, lean = 0, seed = 3 }) {
    const outline = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
    const own = seed * 2 + Math.round(w * 10) * 6, made = kitOf({ outline, height: h > 4.4 ? 6 : 3.6, style: { kind: 'house', seed: own, look: look ?? LOOK_IDS[(Math.round(w * 10) + Math.round(d * 10) + seed) % 3], doorAt: [lean, d / 2] } }, { front: 2, island: true });
    made.slim = true;   // (no veranda: people of the story stand at the door)
    made.palette = { ...made.palette, ...(wall !== null ? { wall, ...(made.look === 'board' ? { low: wall } : {}) } : {}), ...(roof !== null ? { roof } : {}), ...(door !== null ? { door } : {}) };
    return made;
}

export const meshOf = (h, broken = new Set(), opts = {}) => kitMesh(h, broken, opts);
// So many of its front windows with a light in them.
export function light(mesh, z, n, color = 0xffd98a) {
    for (let v = 0; v + 3 < mesh.color.length && n > 0; v++) {
        if (Math.floor(mesh.tag[v] + 0.0005) !== TAG.glass) continue;
        if (mesh.position[v * 3 + 2] > z) { for (let i = 0; i < 4; i++) mesh.color[v + i] = color; n--; }
        v += 3;
    }
}
// What is over y altogether, and the rest: the roof can be seen through while the walls stand.
export function split(mesh, y) {
    const low = [], high = [], P = mesh.position;
    for (let i = 0; i < mesh.index.length; i += 3) { const t = [mesh.index[i], mesh.index[i + 1], mesh.index[i + 2]]; (t.every(v => P[v * 3 + 1] >= y) ? high : low).push(...t); }
    return [low, high].map(index => { const at = new Map(), out = { position: [], color: [], uv: [], tag: [], index: [] }; for (const v of index) { let n = at.get(v); if (n === undefined) { n = out.color.length; at.set(v, n); out.position.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); out.color.push(mesh.color[v]); out.uv.push(mesh.uv[v * 2], mesh.uv[v * 2 + 1]); out.tag.push(mesh.tag[v]); } out.index.push(n); } return out; });
}
