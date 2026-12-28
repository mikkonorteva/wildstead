// A house of pieces (kithouse.js), drawn as the City's own Mesh is (core/mesh.js: a colour at every corner, its
// material in its tag — so that the roof is cut away over one who is in it, its door opens, its windows light up at
// night, as every other house's do: stuff.js). What is down is not drawn; where a wall panel was, a stub of it is left,
// broken off and burnt along its top, and what it was lies about on the ground.
//
//   kitMesh(house, broken, { foot }) → a Mesh: the house standing at 0 (its caller lifts it onto its ground), with its
//       home (mesh.homes, home.js) — foot: how far its plinth goes down where the ground falls away under it;
//       ground(x, z): the ground there, from its floor (what came down lies on it)
import { Mesh, TAG, FINISH, triangulate } from './core/mesh.js';
import { islandBays, dressHouse } from './island-house.js';
import { shade } from './models/kit.js';
import { KIT, LOOKS, hashOf } from './kithouse.js';

const CHAR = 0x2a2521, FLOOR = 0x5e4a36, SOFFIT = 0x6b5440;

export function kitMesh(house, broken = new Set(), { foot = 0, ground = () => 0 } = {}) {
    const mesh = new Mesh(), L = LOOKS[house.look], C = house.palette, T = KIT.wall, H = house.storey;
    const bays = house.island ? islandBays(house, broken) : null;
    // A pitched face of the roof, its tiles laid along the eaves and up the slope — face by face, as the City's roofs
    // are (mesh.tri: lie); mesh.polygon would lay them in plan, east and south, askew on a house turned any other way.
    const pitched = (pts, color) => { const tris = triangulate(pts.map(q => [q[0], q[2]])); for (let i = 0; i < tris.length; i += 3) mesh.tri(pts[tris[i]], pts[tris[i + 1]], pts[tris[i + 2]], color); };
    const fin = (name) => FINISH[name] ?? 0;
    const P = (w, u, y, d) => [w.a[0] + w.dir[0] * u - w.out[0] * d, y, w.a[1] + w.dir[1] * u - w.out[1] * d];
    // A block in a wall: along it from u0 to u1, up it from y0 to y1, into it from d0 (its outer face) to d1.
    const slab = (w, u0, u1, y0, y1, d0, d1, color, top = color) => {
        if (u1 - u0 < 0.005 || y1 - y0 < 0.005) return;
        mesh.quad(P(w, u0, y0, d0), P(w, u1, y0, d0), P(w, u1, y1, d0), P(w, u0, y1, d0), color);
        mesh.quad(P(w, u1, y0, d1), P(w, u0, y0, d1), P(w, u0, y1, d1), P(w, u1, y1, d1), shade(color, 0.96));
        mesh.quad(P(w, u0, y1, d0), P(w, u1, y1, d0), P(w, u1, y1, d1), P(w, u0, y1, d1), top);
        mesh.quad(P(w, u0, y0, d1), P(w, u1, y0, d1), P(w, u1, y0, d0), P(w, u0, y0, d0), shade(color, 0.8));
        const cap = bays && mesh.finish && d0 === 0 ? 0.012 : d0;
        mesh.quad(P(w, u0, y0, d1), P(w, u0, y0, cap), P(w, u0, y1, cap), P(w, u0, y1, d1), shade(color, 0.9));
        mesh.quad(P(w, u1, y0, cap), P(w, u1, y0, d1), P(w, u1, y1, d1), P(w, u1, y1, cap), shade(color, 0.9));
    };
    // A wall's own: its lower band (where the look has one) and the rest, each in its own finish.
    const walling = (w, u0, u1, y0, y1, low) => {
        const cut = low ? Math.min(y1, Math.max(y0, L.low)) : y0;
        if (cut > y0) { mesh.finish = fin(L.finish.low); slab(w, u0, u1, y0, cut, 0, T, C.low); }
        if (bays && house.look === 'board' && y1 > cut) {
            // The boards on each side of an opening line up across panel boundaries.
            const pitch = w.pw / 5;
            for (let k = Math.floor(u0 / pitch); k * pitch < u1; k++) {
                const a = Math.max(u0, k * pitch), b = Math.min(u1, (k + 1) * pitch);
                const paint = house.resident === 'juno' ? 0x63918a : C.wall;
                slab(w, a, b, cut, y1, -0.009 * (k % 2), T, shade(paint, 0.94 + 0.107 * hashOf(house.seed + ':' + k)));
            }
        } else if (y1 > cut) { mesh.finish = fin(L.finish.wall); slab(w, u0, u1, cut, y1, 0, T, C.wall); }
        mesh.finish = 0;
    };
    const chunk = (x, z, size, color, seed) => {   // a piece of what was, on the ground
        const a = hashOf(seed + 'a') * Math.PI, axis = [Math.cos(a), Math.sin(a)];
        const y = Math.min(0, ground(x, z));   // (on the ground where it fell — down in a crater, if there is one there)
        mesh.as(TAG.concrete, () => mesh.bevelled([x, z], axis, size * (0.7 + hashOf(seed + 'l')), size * (0.4 + hashOf(seed + 'w') * 0.5), y, y + size * (0.35 + hashOf(seed + 'h') * 0.4), color, shade(color, 1.06)));
    };
    const rubble = (p, color, n) => {   // what came down of a piece, about the foot of where it stood (out from the house, mostly)
        const w = p.side != null ? house.walls[p.side] : null;
        for (let i = 0; i < n; i++) {
            const s = p.id + ':' + i, out = 0.3 + hashOf(s + 'o') * 1.6, along = (hashOf(s + 'u') - 0.5) * 1.4;
            const base = w ? [p.c[0] + w.out[0] * out + w.dir[0] * along, p.c[2] + w.out[1] * out + w.dir[1] * along] : [p.c[0] + (hashOf(s + 'x') - 0.5) * 2.4, p.c[2] + (hashOf(s + 'z') - 0.5) * 2.4];
            chunk(base[0], base[1], 0.22 + hashOf(s + 's') * 0.32, hashOf(s + 'c') < 0.25 ? CHAR : color, s);
        }
    };

    // The floor, and the plinth all round under the walls (down to its foot where the ground falls away).
    mesh.as(TAG.wood, () => mesh.polygon(house.outline.map(p => [p[0], 0.012, p[1]]), FLOOR));
    mesh.finish = fin('stone');
    mesh.as(TAG.wall, () => { house.walls.forEach((w, i) => {
        let from = -0.06; const plinth = (a, b, high) => slab(w, a, b, -Math.max(0.15, foot), high, -0.05, T + 0.02, C.plinth);
        if (house.walked) for (const p of house.pieces.filter(p => p.side === i && (p.kind === 'door' || p.kind === 'way')).sort((a, b) => a.u0 - b.u0)) { const mid = (p.u0 + p.u1) / 2, half = KIT.door.wide / 2; plinth(from, mid - half, KIT.plinth); plinth(mid - half, mid + half, 0.02); from = mid + half; }   // (one walks in and out: no sill in the way)
        plinth(from, w.len + 0.06, KIT.plinth);
    }); });
    mesh.finish = 0;

    // The walls, panel by panel.
    const ww = KIT.window.wide, dw = KIT.door.wide;
    mesh.as(TAG.wall, () => {
        for (const p of house.pieces) {
            if (!['wall', 'window', 'door', 'way'].includes(p.kind)) continue;
            const w = house.walls[p.side], low = p.row === 0 && L.low > 0, mid = (p.u0 + p.u1) / 2;
            if (broken.has(p.id)) {
                if (p.row === 0) {   // a stub of it left, broken off, burnt along its top
                    const least = house.stubs?.get(p.id) ?? 0.12, h1 = least + hashOf(p.id + 'h1') * 0.7 * (least ? 1 : 0.3), h2 = least + hashOf(p.id + 'h2') * 0.7 * (least ? 1 : 0.3),   // (stubs: what is left of it to be behind)
                        cut = p.u0 + (p.u1 - p.u0) * (0.35 + hashOf(p.id + 'c') * 0.3);
                    for (const [a, b, h] of [[p.u0, cut, h1], [cut, p.u1, h2]]) slab(w, a, b, 0, h, 0, T, low ? C.low : C.wall, CHAR);
                }
                rubble(p, low ? C.low : C.wall, p.row === 0 ? 3 : 2);
                continue;
            }
            if (bays && p.kind !== 'door' && p.kind !== 'way') {
                // A wide bay may straddle a joint. Rebuild the remaining wall when a support falls.
                const window = bays[p.side].find(b => b.row === p.row && b.right > p.u0 && b.left < p.u1);
                if (!window) walling(w, p.u0, p.u1, p.y0, p.y1, low);
                else {
                    const sill = p.y0 + 0.76, head = p.y0 + 2.155;
                    walling(w, p.u0, p.u1, p.y0, sill, low);
                    walling(w, p.u0, p.u1, head, p.y1, low);
                    walling(w, p.u0, Math.max(p.u0, window.left), sill, head, low);
                    walling(w, Math.min(p.u1, window.right), p.u1, sill, head, low);
                }
            } else if (p.kind === 'wall') walling(w, p.u0, p.u1, p.y0, p.y1, low);
            else {
                const way = p.kind === 'door' || p.kind === 'way', wide = way ? dw : ww, o0 = mid - wide / 2, o1 = mid + wide / 2;
                const y0 = p.y0 + (way ? 0 : KIT.window.sill), y1 = p.y0 + (way ? KIT.door.top : KIT.window.head);
                walling(w, p.u0, p.u1, p.y0, y0, low); walling(w, p.u0, p.u1, y1, p.y1, low);
                walling(w, p.u0, o0, y0, y1, low); walling(w, o1, p.u1, y0, y1, low);
                mesh.as(TAG.wood, () => {   // its frame, a little proud of the wall
                    slab(w, o0 - 0.06, o1 + 0.06, y1, y1 + 0.07, -0.04, T * 0.5, C.trim);
                    slab(w, o0 - 0.06, o0, y0, y1, -0.03, T * 0.5, C.trim); slab(w, o1, o1 + 0.06, y0, y1, -0.03, T * 0.5, C.trim);
                    if (p.kind === 'window') { slab(w, o0 - 0.08, o1 + 0.08, y0 - 0.06, y0, -0.07, T * 0.6, C.trim); slab(w, mid - 0.025, mid + 0.025, y0, y1, T * 0.4, T * 0.6, C.trim); }
                    else if (!bays) slab(w, o0, o1, p.y0, y1, T * 0.35, T * 0.65, C.door);   // the door itself (stuff.js opens it: openDoor)
                });
                if (p.kind === 'window') mesh.as(TAG.glass, () => mesh.quad(P(w, o0, y0, T * 0.5), P(w, o1, y0, T * 0.5), P(w, o1, y1, T * 0.5), P(w, o0, y1, T * 0.5), C.glass));
            }
            if (p.row === 0 && house.storeys > 1) mesh.as(TAG.wood, () => slab(w, p.u0, p.u1, H - 0.08, H + 0.08, -0.05, 0, C.trim));   // the band between the storeys
        }
    });

    // The corner posts.
    mesh.as(TAG.wood, () => { for (const p of house.pieces) if (p.kind === 'post') { if (broken.has(p.id)) { rubble(p, C.trim, 1); continue; } const w = house.walls[+p.id.slice(1)]; mesh.bevelled(p.at, w.dir, 0.11, 0.11, -0.05, house.eave + 0.05, C.trim); } });

    // The roof: each strip a slab of its own, its tiles on top, the boards under, its edges; a cap along the ridge.
    const t = KIT.roof;
    for (const p of house.pieces) {
        if (p.kind !== 'roof') continue;
        if (broken.has(p.id)) { rubble({ ...p, c: [p.c[0], 0, p.c[2]] }, C.roof, 2); continue; }
        const top = p.pts.map(q => [q[0], q[1] + t, q[2]]);
        mesh.finish = bays && !house.free ? 0 : fin(L.finish.roof);
        mesh.as(TAG.roof, () => pitched(top, C.roof));
        mesh.finish = 0;
        mesh.as(TAG.wood, () => {
            mesh.polygon(p.pts, SOFFIT, true);
            p.pts.forEach((q, i) => { const r = p.pts[(i + 1) % p.pts.length]; mesh.quad(q, r, top[(i + 1) % top.length], top[i], shade(C.roof, 0.72)); });
        });
        const ridge = top.filter(q => q[1] > house.ridge + t - 0.01);
        if (p.slope === 0 && ridge.length === 2) {
            const m = [(ridge[0][0] + ridge[1][0]) / 2, (ridge[0][2] + ridge[1][2]) / 2], len = Math.hypot(ridge[1][0] - ridge[0][0], ridge[1][2] - ridge[0][2]);
            if (len > 0.05) mesh.as(TAG.roof, () => mesh.bevelled(m, [(ridge[1][0] - ridge[0][0]) / len, (ridge[1][2] - ridge[0][2]) / len], len / 2, 0.15, house.ridge + t - 0.06, house.ridge + t + 0.1, shade(C.roof, 0.85)));
        }
    }
    // The gables: the wall over each end, up under the roof.
    mesh.as(TAG.wall, () => {
        mesh.finish = fin(L.finish.wall);
        for (const p of house.pieces) {
            if (p.kind !== 'gable') continue;
            if (broken.has(p.id)) { rubble({ ...p, c: [p.c[0], 0, p.c[2]] }, C.wall, 1); continue; }
            const w = house.walls[p.side], fan = (d, color) => { const q = p.pts.map(v => [v[0] - w.out[0] * d, v[1], v[2] - w.out[1] * d]); for (let i = 1; i + 1 < q.length; i++) mesh.tri(q[0], q[i], q[i + 1], color); };
            fan(0, C.wall); fan(T, shade(C.wall, 0.96));
        }
        mesh.finish = 0;
    });
    // What the look has besides.
    for (const p of house.pieces) {
        if (p.kind === 'chimney') {
            if (broken.has(p.id)) { rubble({ ...p, c: [p.at[0], 0, p.at[1]] }, C.low, 3); continue; }
            mesh.finish = fin('stone');
            mesh.as(TAG.wall, () => { mesh.bevelled(p.at, p.axis, 0.32, 0.3, p.low, p.high, C.low); mesh.bevelled(p.at, p.axis, 0.38, 0.36, p.high, p.high + 0.12, shade(C.low, 0.8)); });
            mesh.finish = 0;
        }
        if (p.kind === 'porch') {
            if (broken.has(p.id)) { rubble({ ...p, side: null, c: [p.c[0], 0, p.c[2]] }, C.trim, 2); continue; }
            if (bays) continue;
            const at = (u, o, y) => [p.at[0] + p.dir[0] * u + p.out[0] * o, y, p.at[1] + p.dir[1] * u + p.out[1] * o], hw = p.wide / 2;
            mesh.as(TAG.wood, () => { for (const s of [-1, 1]) { const q = at(s * (hw - 0.1), p.deep - 0.1, 0); mesh.bevelled([q[0], q[2]], p.dir, 0.06, 0.06, 0, p.high - 0.2, C.trim); } });
            const pts = [at(-hw, 0, p.high), at(hw, 0, p.high), at(hw, p.deep, p.high - 0.32), at(-hw, p.deep, p.high - 0.32)], top = pts.map(q => [q[0], q[1] + 0.08, q[2]]);
            mesh.finish = fin(L.finish.roof);
            mesh.as(TAG.roof, () => pitched(top, C.roof));
            mesh.finish = 0;
            mesh.as(TAG.wood, () => { mesh.polygon(pts, SOFFIT, true); pts.forEach((q, i) => { const r = pts[(i + 1) % 4]; mesh.quad(q, r, top[(i + 1) % 4], top[i], shade(C.roof, 0.72)); }); });
        }
    }
    if (bays) mesh.as(TAG.wood, () => dressHouse(house, mesh, broken, bays, ground));
    mesh.homes.push(house.home);
    return mesh;
}
