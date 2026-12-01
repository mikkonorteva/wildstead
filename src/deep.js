// The Deep (Mikko 29.11.2026: "rogue style dungeons … Ehkä se on tunnin aina sama"): Orrery's workings under the crater,
// gone down into a floor at a time — and never the same two hours running: each floor is cut out of the dark again by
// the hour (the same for everyone in that hour), rooms and the ways between them, a stair up where one came in and a
// stair down in the room furthest from it, caches against the walls, pillars holding up the bigger rooms. Five floors;
// at the bottom of the fifth, what Orrery kept.
// It is a vault (vault.js) like any other, made of the same letters, walked and drawn the same way (vaultview.js).
// Rules only: nothing here knows about the screen.
//
//   DEEP                        { floors, size }
//   hourOf(now)                 → the hour a floor is cut by
//   deepFloor(hour, floor)      → a vault's definition: { name, says, rows, caches: ['x,z'], depth, theme, rooms, power }
//                                 (power: the generator — 'x,z' — and the rooms in the order the light comes back to them)
//                                 hollows: [{ id, home: [x, z], seed }] — the Hollow that have come down here: more, the deeper
//                                 (Mikko 29.11.: "Holloweja pitää myös saada näihin"), never in the room one comes into
//                                 machines: [{ id, kind: 'turret' | 'drone', at: [x, z], face: [dx, dz] }] — Orrery's, asleep till
//                                 the power comes back: sentry guns on the walls (face: out of the wall), drones on their pads
//
// Not a cave (Mikko 29.11.: "osittain hitech, ei mitään perus fantasialuolaa"): a works left running — machines, pipes,
// a generator gone dead. A floor is dark but for its emergency lamps till a cell is put in its generator; then the
// light comes back room by room, nearest the generator first, and the machines start.
//   lootOf(hour, floor, at)     → { coins, things: { id: n } } — what a cache holds: more, and rarer, the deeper
export const DEEP = { floors: 5, size: 45, themes: ['pump', 'cable', 'counting', 'sorting', 'store'] };
export const hourOf = (now = Date.now()) => Math.floor(now / 3600000);

const rngOf = (seed) => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
const seedOf = (hour, floor, salt = 0) => { let h = Math.imul(hour ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(floor + 17, 0xc2b2ae35) ^ Math.imul(salt + 3, 0x27d4eb2f); h = Math.imul(h ^ (h >>> 13), 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };

export function deepFloor(hour, floor) {
    const N = DEEP.size, r = rngOf(seedOf(hour, floor)), grid = Array.from({ length: N }, () => Array(N).fill('#'));
    const rooms = [], want = 6 + Math.min(4, floor);
    for (let tries = 0; tries < 400 && rooms.length < want; tries++) {
        const w = 4 + Math.floor(r() * 6), d = 4 + Math.floor(r() * 6), x = 2 + Math.floor(r() * (N - w - 4)), z = 2 + Math.floor(r() * (N - d - 4));
        if (rooms.some(o => x < o.x + o.w + 2 && o.x < x + w + 2 && z < o.z + o.d + 2 && o.z < z + d + 2)) continue;
        rooms.push({ x, z, w, d, cx: x + Math.floor(w / 2), cz: z + Math.floor(d / 2) });
    }
    for (const o of rooms) for (let z = o.z; z < o.z + o.d; z++) for (let x = o.x; x < o.x + o.w; x++) grid[z][x] = '.';
    // the ways between them: each room joined to the nearest already joined (a tree of them), and a loop or two more
    const carve = (a, b) => {
        const elbowFirst = r() < 0.5, wide = r() < 0.25;
        const line = (x0, z0, x1, z1) => { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) { grid[z][x] = grid[z][x] === '#' ? '.' : grid[z][x]; if (wide && z + 1 < N - 1 && x + 1 < N - 1) { if (z0 === z1) grid[z + 1][x] = '.'; else grid[z][x + 1] = '.'; } } };
        if (elbowFirst) { line(a.cx, a.cz, b.cx, a.cz); line(b.cx, a.cz, b.cx, b.cz); } else { line(a.cx, a.cz, a.cx, b.cz); line(a.cx, b.cz, b.cx, b.cz); }
    };
    const joined = [rooms[0]], rest = rooms.slice(1);
    while (rest.length) {
        let best = null;
        for (const o of rest) for (const j of joined) { const dist = Math.abs(o.cx - j.cx) + Math.abs(o.cz - j.cz); if (!best || dist < best.dist) best = { o, j, dist }; }
        carve(best.j, best.o); joined.push(best.o); rest.splice(rest.indexOf(best.o), 1);
    }
    for (let k = 0; k < 2 && rooms.length > 3; k++) carve(rooms[Math.floor(r() * rooms.length)], rooms[Math.floor(r() * rooms.length)]);
    // pillars in the big rooms, two in from the walls
    for (const o of rooms) if (o.w >= 7 && o.d >= 7) for (const [px, pz] of [[o.x + 2, o.z + 2], [o.x + o.w - 3, o.z + 2], [o.x + 2, o.z + o.d - 3], [o.x + o.w - 3, o.z + o.d - 3]]) grid[pz][px] = '#';
    // the stair up: the first room, its south wall's middle — where one comes in, looking north
    // (a wall behind it — no way through where the stair is: in the first room that has such a place, the nearest its south wall's middle)
    const spotsIn = (o) => { const spots = []; for (let z = o.z + o.d - 1; z >= o.z; z--) for (let x = o.x; x < o.x + o.w; x++) if (grid[z][x] === '.' && grid[z + 1][x] === '#') spots.push([x, z, Math.abs(x - o.cx) + (o.z + o.d - 1 - z) * 2]); return spots.sort((a, b) => a[2] - b[2]); };
    const first = rooms.find(o => spotsIn(o).length) ?? rooms[0];
    let [ex, ez] = spotsIn(first)[0] ?? [first.cx, first.z + first.d - 1];
    grid[ez][ex] = 'E';
    // the room furthest from it, by the ways: the stair down there — or, on the last floor, what Orrery kept
    const far = (() => {
        const dist = new Map([[`${ex},${ez}`, 0]]), queue = [[ex, ez]];
        while (queue.length) { const [x, z] = queue.shift(), d = dist.get(`${x},${z}`); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz; if (grid[nz]?.[nx] && grid[nz][nx] !== '#' && !dist.has(`${nx},${nz}`)) { dist.set(`${nx},${nz}`, d + 1); queue.push([nx, nz]); } } }
        let best = rooms[1] ?? first, bestD = -1;
        for (const o of rooms) { const d = dist.get(`${o.cx},${o.cz}`) ?? -1; if (d > bestD) { best = o; bestD = d; } }
        return best;
    })();
    grid[far.cz][far.cx] = floor >= DEEP.floors ? 'R' : 'V';
    // caches against the walls of the other rooms
    const caches = [];
    for (const o of rooms) {
        if (o === first || caches.length >= 2 + floor) continue;
        if (r() > 0.75) continue;
        const spots = [];
        for (let x = o.x; x < o.x + o.w; x++) for (const z of [o.z, o.z + o.d - 1]) if (grid[z][x] === '.' && (grid[z - 1]?.[x] === '#' || grid[z + 1]?.[x] === '#')) spots.push([x, z]);
        if (!spots.length) continue;
        const [x, z] = spots[Math.floor(r() * spots.length)];
        grid[z][x] = 'U'; caches.push(`${x},${z}`);
    }
    // what one has to be able to get to: from the stair up, everything that matters
    const needed = () => [[ex, ez], [far.cx, far.cz], ...caches.map(k => k.split(',').map(Number)), ...(gen ? [gen] : [])];
    const allReached = () => { const want = needed(), seen = new Set([`${ex},${ez}`]), queue = [[ex, ez]]; while (queue.length) { const [x, z] = queue.shift(); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz, c = grid[nz]?.[nx]; if (c && c !== '#' && c !== 'm' && c !== 'N' && !seen.has(`${nx},${nz}`)) { seen.add(`${nx},${nz}`); queue.push([nx, nz]); } } } return want.every(([x, z]) => seen.has(`${x},${z}`) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => seen.has(`${x + dx},${z + dz}`))); };
    const byWall = (o) => { const spots = []; for (let z = o.z; z < o.z + o.d; z++) for (let x = o.x; x < o.x + o.w; x++) if (grid[z][x] === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dz]) => grid[z + dz][x + dx] === '#').length === 1 && (x === o.x || x === o.x + o.w - 1 || z === o.z || z === o.z + o.d - 1)) spots.push([x, z]); return spots; };
    // the generator: against a wall in a room half-way to the stair down — not the first, not the last
    let gen = null;
    {
        const order = rooms.filter(o => o !== first && o !== far).map(o => [o, Math.abs(o.cx - ex) + Math.abs(o.cz - ez)]).sort((a, b) => a[1] - b[1]);
        for (const [o] of [...order.slice(Math.floor(order.length / 3)), ...order]) {
            const spots = byWall(o).filter(([x, z]) => !caches.includes(`${x},${z}`));
            for (let i = 0; i < 6 && spots.length && !gen; i++) { const [x, z] = spots.splice(Math.floor(r() * spots.length), 1)[0]; grid[z][x] = 'N'; gen = [x, z]; if (!allReached()) { grid[z][x] = '.'; gen = null; } }
            if (gen) break;
        }
    }
    // the machines of the floor: on the pump hall, pumps standing along the walls of its rooms (never in a way through)
    const theme = DEEP.themes[(floor - 1) % DEEP.themes.length];
    if (theme === 'pump') for (const o of rooms) {
        if (o === first || o.w * o.d < 20) continue;
        const spots = byWall(o);
        for (let i = 0, put = 0; i < 12 && spots.length && put < 1 + Math.floor(o.w * o.d / 30); i++) {
            const [x, z] = spots.splice(Math.floor(r() * spots.length), 1)[0];
            if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => 'ENVURm'.includes(grid[z + dz][x + dx]))) continue;
            grid[z][x] = 'm';
            if (allReached()) put++; else grid[z][x] = '.';
        }
    }
    // the rooms, in the order the light comes back to them: by the ways, from the generator
    const lightOrder = (() => {
        if (!gen) return rooms.map((o, i) => i);
        const dist = new Map([[`${gen[0]},${gen[1]}`, 0]]), queue = [gen];
        while (queue.length) { const [x, z] = queue.shift(), d = dist.get(`${x},${z}`); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz; if (grid[nz]?.[nx] && !'#m'.includes(grid[nz][nx]) && !dist.has(`${nx},${nz}`)) { dist.set(`${nx},${nz}`, d + 1); queue.push([nx, nz]); } } }
        return rooms.map((o, i) => [i, dist.get(`${o.cx},${o.cz}`) ?? 999]).sort((a, b) => a[1] - b[1]).map(([i]) => i);
    })();
    // the Hollow: in twos and threes in the rooms away from the stair up — standing about among the machines
    const hollows = [];
    {
        const want = 1 + floor * 2, away = rooms.filter(o => o !== first && Math.abs(o.cx - ex) + Math.abs(o.cz - ez) > 8);
        for (let tries = 0; tries < 40 && hollows.length < want && away.length; tries++) {
            const o = away[Math.floor(r() * away.length)], n = Math.min(want - hollows.length, 1 + Math.floor(r() * 3));
            const open = []; for (let z = o.z + 1; z < o.z + o.d - 1; z++) for (let x = o.x + 1; x < o.x + o.w - 1; x++) if (grid[z][x] === '.') open.push([x, z]);
            for (let k = 0; k < n && open.length; k++) { const [x, z] = open.splice(Math.floor(r() * open.length), 1)[0]; if (hollows.some(h => h.home[0] === x + 0.5 && h.home[1] === z + 0.5)) continue; hollows.push({ id: `deep.${floor}.${hollows.length}`, home: [x + 0.5, z + 0.5], seed: Math.floor(r() * 1e9) }); }
        }
    }
    // the machines: a sentry gun or two high on the walls, drones on their pads — more, the deeper
    const machines = [];
    {
        const taken = new Set([...caches, ...(gen ? [`${gen[0]},${gen[1]}`] : []), ...hollows.map(h => `${Math.floor(h.home[0])},${Math.floor(h.home[1])}`)]);
        const away = rooms.filter(o => o !== first && Math.abs(o.cx - ex) + Math.abs(o.cz - ez) > 6);
        for (let k = 0, tries = 0; k < Math.min(4, floor) && tries < 30 && away.length; tries++) {
            const o = away[Math.floor(r() * away.length)], spots = byWall(o).filter(([x, z]) => !taken.has(`${x},${z}`) && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => 'NUm'.includes(grid[z + dz][x + dx])));
            if (!spots.length) continue;
            const [x, z] = spots[Math.floor(r() * spots.length)], [wx, wz] = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dz]) => grid[z + dz][x + dx] === '#');
            taken.add(`${x},${z}`); machines.push({ id: `deepm.${floor}.${machines.length}`, kind: 'turret', at: [x + 0.5, z + 0.5], face: [-wx, -wz] });
            k++;
        }
        for (let k = 0, tries = 0; k < Math.min(5, 1 + floor) && tries < 30 && away.length; tries++) {
            const o = away[Math.floor(r() * away.length)], open = [];
            for (let z = o.z + 1; z < o.z + o.d - 1; z++) for (let x = o.x + 1; x < o.x + o.w - 1; x++) if (grid[z][x] === '.' && !taken.has(`${x},${z}`)) open.push([x, z]);
            if (!open.length) continue;
            const [x, z] = open[Math.floor(r() * open.length)];
            taken.add(`${x},${z}`); machines.push({ id: `deepm.${floor}.${machines.length}`, kind: 'drone', at: [x + 0.5, z + 0.5], face: [0, 1] });
            k++;
        }
    }
    const names = ['the pump hall', 'the cable runs', 'the counting rooms', 'the sorting floor', 'the deep store'];
    return {
        name: `The Deep · ${floor} down · ${names[(floor - 1) % names.length]}`,
        says: 'Orrery\'s workings under the crater, cut out of the dark again every hour.',
        rows: grid.map(row => row.join('')), caches, depth: floor, theme,
        rooms: rooms.map(({ x, z, w, d }) => ({ x, z, w, d })), power: gen ? { at: `${gen[0]},${gen[1]}`, order: lightOrder } : null, hollows, machines,
        doors: {}, gives: floor >= DEEP.floors ? { coins: 60, things: { cell: 4 } } : { coins: 0 },
    };
}

// What a cache holds: what Orrery's people left — rounds, shells, cells, oil, coins; deeper, relay glass and guns.
const LOOT = [
    { id: 'rounds', n: [3, 8], from: 1 }, { id: 'shells', n: [2, 5], from: 1 }, { id: 'oil', n: [1, 2], from: 1 }, { id: 'cell', n: [1, 2], from: 1 },
    { id: 'torch', n: [1, 2], from: 1 }, { id: 'rifle_rounds', n: [2, 6], from: 2 }, { id: 'relay', n: [1, 1], from: 3 }, { id: 'firesteel', n: [1, 1], from: 3 },
    { id: 'pistol', n: [1, 1], from: 2, rare: 0.12 }, { id: 'smg', n: [1, 1], from: 3, rare: 0.08 }, { id: 'carbine', n: [1, 1], from: 4, rare: 0.08 }, { id: 'rifle', n: [1, 1], from: 5, rare: 0.1 },
];
export function lootOf(hour, floor, at) {
    const [x, z] = at.split(',').map(Number), r = rngOf(seedOf(hour, floor, x * 131 + z * 7)), things = {};
    const can = LOOT.filter(l => l.from <= floor);
    for (let k = 0; k < 2 + Math.floor(floor / 2); k++) {
        const l = can[Math.floor(r() * can.length)];
        if (l.rare && r() > l.rare * (1 + floor * 0.3)) continue;
        things[l.id] = (things[l.id] ?? 0) + l.n[0] + Math.floor(r() * (l.n[1] - l.n[0] + 1));
    }
    return { coins: 3 + Math.floor(r() * 6 * floor), things };
}
