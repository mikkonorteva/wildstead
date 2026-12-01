// What grows in the village and what is trodden in it: a tree or two in each yard, bushes at the back fence,
// stepping stones from the gate to the house, and trees loosely round the whole of it. Built into a Mesh as
// src/core builds everything; the same every time (it is seeded by the plots).
//   const garden = buildGarden({ net, plots, real })   real: the trees are drawn as trees (trees.js) — here only their
//                     trunks to walk round; garden.treePoints says where each stands ({ pos, height, radius, seed, turn }),
//                     and the bushes are drawn as shrubs (lush.js): garden.bushPoints ({ pos, size, seed });
//                     garden.beds: where flowers grow in beds round the houses ([x, z] each, lush.js)
// Each plot's garden is laid round the house that now stands on it — whichever that is, the old one or its owner's
// own — so it is built again when a house comes or goes. A plot with no house is left bare.
import { Mesh, TAG } from './core/mesh.js';
import { tree, trunk } from './core/land.js';
import * as bz from './core/bezier.js';

const GARDEN = { stone: 0xb8b0a0, pale: 0xc9c2b2, step: 0.78, fromHouse: 2.6, fromEdge: 1.6, fromPath: 1.6, fromLane: 9, fromPlot: 3.5, around: 70 };

const rng = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const inside = (p, poly) => {
    let hit = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const a = poly[i], b = poly[j];
        if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < a[0] + (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1])) hit = !hit;
    }
    return hit;
};
const toLine = (p, a, b) => {   // how far p is from the stretch a…b, and where on it is nearest
    const dx = b[0] - a[0], dz = b[1] - a[1], len2 = dx * dx + dz * dz, u = len2 ? Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len2)) : 0;
    const q = [a[0] + dx * u, a[1] + dz * u];
    return { dist: Math.hypot(p[0] - q[0], p[1] - q[1]), point: q };
};
const toEdge = (p, poly) => poly.reduce((best, a, i) => { const t = toLine(p, a, poly[(i + 1) % poly.length]); return t.dist < best.dist ? t : best; }, { dist: Infinity, point: poly[0] });

// A flat stone, a little out of true: six or seven sides, lying just proud of the grass.
function stone(mesh, c, r, turn, rand) {
    const n = 6 + (rand() < 0.4 ? 1 : 0), y = 0.03;
    const ring = Array.from({ length: n }, (_, i) => { const a = turn - (i / n) * Math.PI * 2, out = r * (0.82 + 0.3 * rand()); return [c[0] + Math.cos(a) * out, y, c[1] + Math.sin(a) * out * 0.8]; });
    mesh.polygon(ring, rand() < 0.5 ? GARDEN.stone : GARDEN.pale);
}

export function buildGarden({ net, plots, landmarks = [], heightAt = () => 0, real = false, around = true }, mesh = new Mesh()) {   // around: the trees round the village too (eco.js plants those now)
    const points = [], bushes = [], beds = [], plant = (t) => { points.push(t); if (real) trunk(mesh, t); else tree(mesh, t); };   // heightAt(x, z): the ground where a tree round the village stands (terrain.js)
    const lanes = [...net.segments.values()].map(seg => net.curve(seg));
    const paths = [];
    for (const plot of plots) {
        const house = [...net.buildings.values()].find(b => inside(b.outline.reduce((s, p) => [s[0] + p[0] / b.outline.length, s[1] + p[1] / b.outline.length], [0, 0]), plot.outline)) ?? null;
        if (!house) continue;
        const rand = rng(plot.id * 7919 + 3), outline = house.outline.map(p => [p[0], p.length > 2 ? p[2] : p[1]]);
        // The stones: from just inside the gate to the wall nearest it.
        const door = toEdge(plot.gate, outline).point, long = Math.hypot(door[0] - plot.gate[0], door[1] - plot.gate[1]);
        if (long > 1.2) {
            const u = [(door[0] - plot.gate[0]) / long, (door[1] - plot.gate[1]) / long];
            mesh.as(TAG.pavement, () => {
                for (let d = 0.5; d < long - 0.35; d += GARDEN.step) {
                    const side = (rand() - 0.5) * 0.16;
                    stone(mesh, [plot.gate[0] + u[0] * d - u[1] * side, plot.gate[1] + u[1] * d + u[0] * side], 0.3 + rand() * 0.06, rand() * 6.28, rand);
                }
            });
            paths.push([plot.gate, door]);
        }
        // The trees of the yard: tried here and there, kept where there is room for one.
        const [fa, fb, bb, ba] = plot.outline, at = (s, t) => [(fa[0] + (fb[0] - fa[0]) * s) * (1 - t) + (ba[0] + (bb[0] - ba[0]) * s) * t, (fa[1] + (fb[1] - fa[1]) * s) * (1 - t) + (ba[1] + (bb[1] - ba[1]) * s) * t];
        const stand = [], room = (p, apart) => !inside(p, outline) && toEdge(p, outline).dist > GARDEN.fromHouse && toEdge(p, plot.outline).dist > GARDEN.fromEdge
            && toLine(p, plot.gate, door).dist > GARDEN.fromPath && stand.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > apart);
        const wanted = 1 + (rand() < 0.55 ? 1 : 0);
        for (let tries = 0; tries < 30 && stand.length < wanted; tries++) {
            const p = at(0.1 + rand() * 0.8, 0.1 + rand() * 0.8);
            if (!room(p, 5)) continue;
            stand.push(p);
            const fruit = rand() < 0.35;   // a small round one, as an apple tree is
            plant({ kind: fruit ? 'cherry' : undefined, pos: [p[0], 0, p[1]], height: fruit ? 3.4 + rand() * 0.8 : 5 + rand() * 2.5, radius: fruit ? 1.9 + rand() * 0.4 : 2.1 + rand() * 0.9, seed: plot.id * 31 + stand.length, turn: rand() * 360 });
        }
        // Bushes along the back fence.
        for (let s = 0.12 + rand() * 0.1; s < 0.9; s += 0.16 + rand() * 0.2) {
            const p = at(s, 0.93 - rand() * 0.03);
            if (inside(p, outline) || toEdge(p, outline).dist < 1.2 || stand.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 2.2)) continue;
            const bush = { pos: [p[0], -0.35, p[1]], height: 1.5 + rand() * 0.5, radius: 0.85 + rand() * 0.35, seed: plot.id * 53 + Math.round(s * 100), turn: rand() * 360 };
            if (real) bushes.push({ pos: [p[0], 0, p[1]], size: bush.radius * 2.2, seed: bush.seed }); else tree(mesh, bush);
        }
        // Flowers in beds along the walls of the house: along most of its sides, a little out from the wall, not across the path.
        const sow = rng(plot.id * 104729 + 11);
        outline.forEach((a, i) => {
            const b = outline[(i + 1) % outline.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]);
            if (long < 2 || sow() > 0.7) return;
            const u = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], out = [u[1], -u[0]], mid = [(a[0] + b[0]) / 2 + out[0] * 0.1, (a[1] + b[1]) / 2 + out[1] * 0.1], away = inside(mid, outline) ? -1 : 1;
            for (let d = 0.45; d < long - 0.45; d += 0.42) for (const off of [0.55, 0.95]) {
                const p = [a[0] + u[0] * d + out[0] * off * away + (sow() - 0.5) * 0.2, a[1] + u[1] * d + out[1] * off * away + (sow() - 0.5) * 0.2];
                if (toLine(p, plot.gate, door).dist < 1.1 || !inside(p, plot.outline) || sow() < 0.18) continue;
                beds.push(p);
            }
        });
    }
    // Round the village: trees wherever no plot and no lane is, thicker further out.
    const rand = rng(4711), xs = plots.flatMap(p => p.outline.map(q => q[0])), zs = plots.flatMap(p => p.outline.map(q => q[1])), stand = [];
    const x0 = Math.min(...xs) - 34, x1 = Math.max(...xs) + 34, z0 = Math.min(...zs) - 30, z1 = Math.max(...zs) + 30;
    for (let tries = 0; around && tries < 900 && stand.length < GARDEN.around; tries++) {
        const p = [x0 + rand() * (x1 - x0), z0 + rand() * (z1 - z0)];
        if (plots.some(plot => inside(p, plot.outline) || toEdge(p, plot.outline).dist < GARDEN.fromPlot)) continue;
        if (landmarks.some(l => inside(p, l.outline) || toEdge(p, l.outline).dist < 5)) continue;
        if (lanes.some(c => bz.nearest(c, [p[0], 0, p[1]], 24).dist < GARDEN.fromLane)) continue;
        if (stand.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 4.5)) continue;
        stand.push(p);
        plant({ pos: [p[0], heightAt(p[0], p[1]), p[1]], height: 6 + rand() * 5, radius: 2.4 + rand() * 1.6, seed: 900 + stand.length, turn: rand() * 360 });
    }
    mesh.trees = stand;   // where the trees round the village stand: the ground is not dug from under them
    mesh.treePoints = points; mesh.bushPoints = bushes; mesh.beds = beds;
    return mesh;
}
