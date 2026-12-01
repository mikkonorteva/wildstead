// What people put on the map themselves: pieces made of what they gathered — a length of fence, a crate, a bench, a
// lamp, a planter, a fire — set down on the ground, on a grid, where everyone then sees them and walks round them.
// Rules and data only: nothing here knows about the screen or three.js (placed.js draws them, main.js lets one
// put them down).
//
// Kept as houses are: each person's own pieces in their own part of the register (the key `placed`), so nobody can
// change another's, and one who leaves the village for good takes theirs along.
//   placed: [[thing id, x, z, quarter-turns-of-45° 0…7], …]   at most MOST of them a person
//
// WHERE a piece may go (whyNot): on open ground or on one's own plot — not in water, not on the lane or across
// anyone's gate, not on a plot that is not one's own, not on the storehouse's doorstep, not into another piece —
// and only within reach of where one stands (one builds where one is).
export const GRID = 0.5, MOST = 60, REACH = 12, EDGE = [-1150, -1100, 1150, 1100];   // metres: the grid; pieces a person; how far from oneself; the land there is — the whole of it (terrain.js WORLD): a homestead is out in the country (Mikko 30.11.2026, a hoe on his: "ounooou")

// The pieces: the thing one carries (things.js) → how much ground it takes [wide, deep] and how high it stands
// (solid: in the way, and stood on at its top; null: walked through).
export const PIECES = {
    fencing: { size: [2, 0.14], solid: 1.0 },
    crate: { size: [0.8, 0.8], solid: 0.8 },
    benchkit: { size: [1.5, 0.5], solid: 0.45 },
    lamppost: { size: [0.24, 0.24], solid: 2.7 },
    planter: { size: [1.1, 0.45], solid: 0.42 },
    firering: { size: [1.1, 1.1], solid: null },
    rack: { size: [1.8, 0.5], solid: 1.6 },
    trap: { size: [0.5, 0.5], solid: null },
    bait: { size: [0.8, 0.8], solid: null },
    tent: { size: [2.6, 3.0], solid: 1.4 },
};
export const snap = (v) => Math.round(v / GRID) * GRID;
const round = (v) => Math.round(v * 10) / 10;

// Pieces as they were kept, made sound: only what could have been put down.
export function soundPlaced(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    for (const p of raw) {
        if (!Array.isArray(p) || !PIECES[p[0]] || !Number.isFinite(p[1]) || !Number.isFinite(p[2])) continue;
        if (p[1] < EDGE[0] || p[1] > EDGE[2] || p[2] < EDGE[1] || p[2] > EDGE[3]) continue;
        out.push([p[0], round(p[1]), round(p[2]), ((Math.round(Number(p[3]) || 0) % 8) + 8) % 8]);
        if (out.length >= MOST) break;
    }
    return out;
}
// A piece as a place where something is done (things.js GROWS has acts for some of them): the name it is kept by
// on a sheet — the same for everyone, made of where it stands.
export const spotOf = (piece) => 'p' + ((Math.round(piece[1] * 10) + 2000) * 4096 + Math.round(piece[2] * 10) + 2000).toString(36);
// The ground a piece takes: its four corners.
export function outlineOf([id, x, z, q]) {
    const [w, d] = PIECES[id].size, a = q * Math.PI / 4, cos = Math.cos(a), sin = Math.sin(a);
    return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([lx, lz]) => [x + lx * cos + lz * sin, z - lx * sin + lz * cos]);
}
// What of a set of pieces is in the way of someone walking (core/solids.js shapes).
export function solidsOf(pieces, heightAt = () => 0) {   // heightAt(x, z): how high the ground is where a piece stands (terrain.js)
    return pieces.filter(p => PIECES[p[0]].solid).map((p) => { const outline = outlineOf(p), y = heightAt(p[1], p[2]); return { outline, base: y, top: y + PIECES[p[0]].solid, box: [Math.min(...outline.map(c => c[0])), Math.min(...outline.map(c => c[1])), Math.max(...outline.map(c => c[0])), Math.max(...outline.map(c => c[1]))] }; });
}

const inside = (o, x, z) => { let is = false; for (let p = 0, q = o.length - 1; p < o.length; q = p++) { const a = o[p], c = o[q]; if ((a[1] > z) !== (c[1] > z) && x < a[0] + ((z - a[1]) / (c[1] - a[1])) * (c[0] - a[0])) is = !is; } return is; };
const toLine = (x, z, a, b) => { const ex = b[0] - a[0], ez = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(x - a[0] - ex * u, z - a[1] - ez * u); };
const LANE = 3.4, GATE = 2.6, DOOR = 3, APART = 0.45, KEEP = 2.4, FEET = 0.7;
// Why nothing at all may be put on a patch of ground (spots: its middle and corners) — or null: something may.
export function whyNotGround(spots, world) {
    if (spots.some(([px, pz]) => world.net.zoneAt(px, pz)?.kind === 'water')) return 'Not in the water.';
    for (const plot of world.plots) {
        if (plot.id !== world.mine && spots.some(([px, pz]) => inside(plot.outline, px, pz))) return 'That plot is not yours.';
        if (plot.gate && spots.some(([px, pz]) => Math.hypot(px - plot.gate[0], pz - plot.gate[1]) < GATE)) return 'Not across a gate.';
    }
    for (let i = 0; i + 1 < world.lane.length; i++) if (spots.some(([px, pz]) => toLine(px, pz, world.lane[i], world.lane[i + 1]) < LANE)) return 'Not on the lane.';
    for (const l of world.landmarks ?? []) if (spots.some(([px, pz]) => inside(l.outline, px, pz) || Math.hypot(px - l.door[0], pz - l.door[1]) < DOOR)) return 'Not on its doorstep.';
    if ((world.keep ?? []).some(k => spots.some(([px, pz]) => Math.hypot(px - k[0], pz - k[1]) < KEEP))) return 'Leave that be: people gather there.';
    return null;
}
// Why a piece cannot go where it is asked to — or null: it can.
//   world: { net, plots, lane: [[x, z]…], landmarks, keep: [[x, z]…] what grows and lies about (left clear), mine: the id of one's own plot or null,
//            all: every piece there is, from: [x, z] where one stands, have: how many one has put down }
export function whyNot(piece, world) {
    const [id, x, z] = piece;
    if (!PIECES[id]) return 'That cannot be put down.';
    if (world.have >= MOST) return `You have put down ${MOST} things: take one back first.`;
    if (x < EDGE[0] || x > EDGE[2] || z < EDGE[1] || z > EDGE[3]) return 'That is past the edge of the land.';
    if (world.from && Math.hypot(x - world.from[0], z - world.from[1]) > REACH) return 'Too far: build where you stand.';
    if (world.from && PIECES[id].solid && Math.hypot(x - world.from[0], z - world.from[1]) < FEET + Math.max(...PIECES[id].size) / 2) return 'Not under your own feet.';
    const spots = [[x, z], ...outlineOf(piece)];
    if (world.heightAt && spots.some(([px, pz]) => world.heightAt(px, pz) !== world.heightAt(x, z))) return 'The ground is not level there.';
    const ground = whyNotGround(spots, world);
    if (ground) return ground;
    if (world.all.some(o => Math.hypot(o[1] - x, o[2] - z) < APART)) return 'Something stands there already.';
    return null;
}
