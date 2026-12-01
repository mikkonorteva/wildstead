// The Deep drawn as a works and not a cave (deep.js; Mikko 29.11.: "osittain hitech, ei mitään perus fantasialuolaa"):
// its machines — the pumps of the pump hall, the generator of each floor — and its light. A floor without power is
// dark but for a red emergency lamp in each room, blinking; a cell put in its generator brings the light back room by
// room (the order: deep.js), a strip of it under each room's ceiling, and the pumps start working.
// Drawn into the vault's own group (vaultview.js): flat colours, edges bevelled, nothing soft.
//
//   deepDress(v, dressed, { add, box, mat, lit, glow, WALL })
//     → { group, update(state, seconds, time), lamps(state) → [[x, y, z, colour, strength]], share() → 0…1 lit, dispose() }
import * as THREE from 'three';

const C = { metal: 0x3d454b, metal2: 0x2a3034, steel: 0x66727c, brass: 0x9a7a44, ochre: 0xc9a227, black: 0x141618, glass: 0xc8d6cf, off: 0x1a1f23, red: 0xff3b2e, cyan: 0x7ff0ff, white: 0xe8f6ff };
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function deepDress(v, dressed, { box, mat, lit, glow, WALL }) {
    const group = new THREE.Group(), geos = [];
    const M = { metal: mat(lit(C.metal)), metal2: mat(lit(C.metal2)), steel: mat(lit(C.steel)), brass: mat(lit(C.brass)), ochre: mat(lit(C.ochre)), black: mat(lit(C.black)), glass: mat(glow(C.glass)), off: mat(lit(C.off)) };
    const cyl = (r, h, n = 12) => { const g = new THREE.CylinderGeometry(r, r, h, n); geos.push(g); return g; };
    const put = (to, geo, m, x, y, z, shadow = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = shadow; to.add(o); return o; };
    const cellOf = (k) => k.split(',').map(Number);
    // a machine stands with its back to the wall: a frame turned so that +z is the way it faces (out of the wall)
    const facing = (x, z) => { const [dx, dz] = N4.find(([dx, dz]) => v.cells.get(`${x + dx},${z + dz}`) === '#') ?? [0, -1]; const g = new THREE.Group(); g.position.set(x + 0.5, 0, z + 0.5); g.rotation.y = Math.atan2(-dx, -dz); group.add(g); return g; };

    // ---- the pumps: a tall housing ringed with flanges, a rod working up and down out of its top between two guides,
    // a crosshead on it; a gauge on its face; its pipe going back into the wall and up it into the ceiling
    const pumps = [];
    for (const [k, c] of v.cells) {
        if (c !== 'm') continue;
        const [x, z] = cellOf(k), f = facing(x, z);
        put(f, box(0.92, 0.12, 0.92), M.metal2, 0, 0.06, 0);
        put(f, box(0.94, 0.03, 0.94), M.ochre, 0, 0.135, 0, false);
        put(f, cyl(0.3, 1.3), M.metal, 0, 0.8, 0);
        for (const y of [0.22, 0.8, 1.4]) put(f, cyl(0.345, 0.07), M.steel, 0, y, 0);
        put(f, cyl(0.2, 0.18), M.metal2, 0, 1.54, 0);
        for (const s of [-1, 1]) put(f, cyl(0.03, 1.05, 6), M.steel, s * 0.24, 2.05, 0);
        put(f, box(0.56, 0.06, 0.1), M.steel, 0, 2.6, 0);
        const rod = new THREE.Group(); f.add(rod);
        put(rod, cyl(0.05, 0.8, 8), M.steel, 0, 1.95, 0); put(rod, box(0.52, 0.1, 0.14), M.brass, 0, 2.35, 0);
        const gauge = put(f, cyl(0.09, 0.04, 14), M.glass, 0, 1.08, 0.31, false); gauge.rotation.x = Math.PI / 2;
        const needle = put(f, box(0.014, 0.08, 0.012), M.black, 0, 1.08, 0.335, false);
        put(f, cyl(0.1, 0.05, 14), M.metal2, 0, 1.08, 0.3, false).rotation.x = Math.PI / 2;
        // the pipe: back into the wall, an elbow, up it into the ceiling
        put(f, cyl(0.09, 0.42, 10), M.steel, 0, 0.55, -0.32).rotation.x = Math.PI / 2;
        put(f, cyl(0.09, WALL - 0.55, 10), M.steel, 0, 0.55 + (WALL - 0.55) / 2, -0.46);
        for (const y of [1.6, 2.9]) put(f, box(0.26, 0.05, 0.08), M.metal2, 0, y, -0.47);
        pumps.push({ rod, needle, phase: (x * 0.7 + z * 1.3) % (Math.PI * 2) });
    }

    // ---- the generator: a squat cabinet, hazard-striped at its foot, two coils on its top, cables up into the dark;
    // in its face a slot the size of a power cell, and a lamp that blinks red while it is dead
    let gen = null;
    if (v.power) {
        const [x, z] = cellOf(v.power.at), f = facing(x, z);
        put(f, box(0.96, 0.14, 0.82), M.metal2, 0, 0.07, -0.02);
        for (let i = 0; i < 6; i++) put(f, box(0.12, 0.1, 0.02), i % 2 ? M.black : M.ochre, -0.375 + i * 0.15, 0.07, 0.39, false);
        put(f, box(0.86, 1.25, 0.62), M.metal, 0, 0.765, -0.08);
        put(f, box(0.62, 0.5, 0.03), M.metal2, 0, 1.0, 0.23);
        for (let i = 0; i < 4; i++) put(f, box(0.5, 0.025, 0.02), M.black, 0, 0.86 + i * 0.09, 0.25, false);   // (its vents)
        put(f, box(0.24, 0.42, 0.05), M.black, 0.26, 0.5, 0.23);
        const slot = put(f, box(0.14, 0.3, 0.03), M.off, 0.26, 0.5, 0.26, false);
        const lamp = put(f, box(0.1, 0.1, 0.05), M.off, -0.3, 1.25, 0.24, false);
        for (const s of [-1, 1]) { put(f, cyl(0.12, 0.46, 12), M.brass, s * 0.22, 1.62, -0.1); for (const y of [1.45, 1.62, 1.79]) put(f, cyl(0.14, 0.03, 12), M.metal2, s * 0.22, y, -0.1); }
        for (const s of [-0.28, 0, 0.28]) put(f, cyl(0.035, WALL - 1.39, 6), M.black, s, 1.39 + (WALL - 1.39) / 2, -0.36);
        gen = { slot, lamp, slotOn: mat(glow(C.cyan)), red: mat(glow(C.red)), cyan: mat(glow(C.cyan)), at: [x + 0.5, z + 0.5] };
    }

    // ---- each room: a red emergency lamp high on a wall, and a strip light under its ceiling (dark till the power comes)
    const rooms = (v.rooms ?? []).map((o) => {
        const lampOn = mat(glow(C.white)), lampOff = mat(lit(C.off)), redOn = mat(glow(C.red)), redOff = mat(lit(0x3a1512));
        const strip = new THREE.Group(); strip.userData.overhead = true; group.add(strip);
        const along = o.w >= o.d, long = Math.max(1, (along ? o.w : o.d) - 1.4), cx = o.x + o.w / 2, cz = o.z + o.d / 2;
        put(strip, box(along ? long : 0.16, 0.06, along ? 0.16 : long), M.metal2, cx, WALL - 0.38, cz, false);
        const tube = put(strip, box(along ? long - 0.1 : 0.08, 0.04, along ? 0.08 : long - 0.1), lampOff, cx, WALL - 0.43, cz, false);
        for (const s of [-1, 1]) put(strip, box(0.02, 0.34, 0.02), M.black, cx + (along ? s * long * 0.4 : 0), WALL - 0.18, cz + (along ? 0 : s * long * 0.4), false);
        // the emergency lamp: on the first stretch of the room's north wall that is a wall
        let red = null, redAt = null;
        for (let x = o.x; x < o.x + o.w && !red; x++) if (v.cells.get(`${x},${o.z - 1}`) === '#' && v.cells.get(`${x},${o.z}`) === '.') {
            put(group, box(0.28, 0.16, 0.1), M.metal2, x + 0.5, 2.75, o.z + 0.1);
            red = put(group, box(0.2, 0.1, 0.06), redOff, x + 0.5, 2.75, o.z + 0.16, false);
            redAt = [x + 0.5, 2.6, o.z + 0.5];
        }
        return { o, tube, lampOn, lampOff, red, redOn, redOff, redAt, centre: [cx, WALL - 0.6, cz], on: false };
    });
    const order = v.power?.order ?? rooms.map((o, i) => i);

    // the decor's own lamps and lines (vaultdecor.js): dimmed while there is no power
    const glows = dressed.children.filter(m => ['lamp', 'warm', 'line'].includes(m.userData.kind)).map(m => ({ m, was: m.material.color.clone() }));

    let since = null, lastShare = -1;   // seconds since the power came back (null: it has not)
    function update(state, seconds, time) {
        if (state.powered && since === null) since = state.poweredNow ? 0 : 1e6;   // (come down to a floor already lit: lit)
        if (!state.powered) since = null; else since += seconds;
        const n = since === null ? 0 : Math.min(rooms.length, Math.floor(since / 0.45) + 1);
        order.forEach((i, rank) => { const r = rooms[i]; if (!r) return; r.on = rank < n; r.tube.material = r.on ? r.lampOn : r.lampOff; if (r.red) r.red.material = !r.on && Math.sin(time * 3.2 + i) > -0.2 ? r.redOn : r.redOff; });
        const share = rooms.length ? n / rooms.length : 1;
        if (share !== lastShare) { lastShare = share; for (const g of glows) g.m.material.color.copy(g.was).multiplyScalar(0.12 + 0.88 * share); }
        if (gen) { gen.slot.material = state.powered ? gen.slotOn : M.off; gen.lamp.material = state.powered ? gen.cyan : Math.sin(time * 5) > 0 ? gen.red : M.off; }
        for (const p of pumps) { const run = since === null ? 0 : Math.min(1, since / 3); p.rod.position.y = run * 0.22 * Math.sin(time * 2.6 + p.phase); p.needle.rotation.z = run * (0.6 + 0.15 * Math.sin(time * 5 + p.phase)) - 0.8; }
    }
    // what lights the floor: the lit rooms' strips — or, while dark, the red lamps (the nearest few: main.js)
    const lamps = (origin) => {
        const [ox, oy, oz] = origin, out = [];
        for (const r of rooms) {
            if (r.on) out.push([ox + r.centre[0], oy + r.centre[1], oz + r.centre[2], 0xdff3ff, 14]);
            else if (r.redAt) out.push([ox + r.redAt[0], oy + r.redAt[1], oz + r.redAt[2], 0xff3b2e, 3.2]);
        }
        if (gen) out.push([ox + gen.at[0], oy + 1.4, oz + gen.at[1], lastShare > 0 ? 0x7ff0ff : 0xff3b2e, lastShare > 0 ? 6 : 2.5]);
        return out;
    };
    return { group, update, lamps, share: () => Math.max(0, lastShare), dispose() { for (const g of geos) g.dispose(); } };
}
