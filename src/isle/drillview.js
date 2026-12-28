// What stands on the islands of the heavier fights (lands.js DRILLS), on the screen: the walls one gets behind, the posts the
// guns are on — and at The Queue the counter they are queuing for. What lies about there is finds.js; how it begins, main.js.
//
// A village (scenery) has its set pieces from where the adventures have theirs: adventure/props.js.
//
//   const drills = drillView({ scene, groundAt, sea }) · drills.solids()
import { kit, shade } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { DRILLS } from './lands.js';
import { putUp } from '../adventure/props.js';
import { lamp } from '../lamps.js';

const WOOD = 0xb08a5e, PAPER = 0xf4ecd8, ORANGE = 0xe07a3a, IRON = 0x4c5560, WALL = 0xd9d2c2;
export function drillView({ scene, groundAt, sea }) {
    const solids = [];
    const add = (k, at, yaw = 0) => { const g = drawn(k).group; g.position.set(...at); g.rotation.y = yaw; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(g); return g; };
    const solid = (x0, z0, x1, z1, base, top) => solids.push({ outline: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], base: base - 1, top: base + top, box: [x0, z0, x1, z1] });
    for (const d of DRILLS) {
        for (const [kind, x, z, yaw = 0, opts = {}] of d.scenery) {
            const r = putUp(kind, x, z, yaw, opts, { mid: [0, 0], groundAt, sea }); scene.add(r.group); solids.push(...r.solids);
            for (const l of r.lamps) { const o = lamp(l.color, l.power * 9, 15, 1.5); o.position.set(...l.at); scene.add(o); }
            for (const t of r.ticks) t({}, 0, 0);
        }
        for (const [x0, z0, x1, z1] of d.walls) {
            const y = groundAt((x0 + x1) / 2, (z0 + z1) / 2), w = kit(['solid']);
            w.box(x0, y - 0.3, z0, x1, y + 2.3, z1, WALL); w.box(x0 - 0.06, y + 2.3, z0 - 0.06, x1 + 0.06, y + 2.42, z1 + 0.06, shade(WALL, 0.86)); w.box(x0 - 0.02, y + 0.25, z0 - 0.02, x1 + 0.02, y + 0.45, z1 + 0.02, ORANGE);
            add(w, [0, 0, 0]); solid(x0, z0, x1, z1, y, 2.42);
        }
        for (const f of d.foes) if (f.kind === 'turret') {
            const x = f.home[0] - f.face[0], z = f.home[1] - f.face[1], y = groundAt(x, z), p = kit(['solid']);
            p.box(-0.5, -0.3, -0.5, 0.5, 2.7, 0.5, WALL); p.box(-0.56, 2.7, -0.56, 0.56, 2.84, 0.56, IRON); p.box(-0.52, 0.25, -0.52, 0.52, 0.45, 0.52, ORANGE);
            add(p, [x, y, z]); solid(x - 0.5, z - 0.5, x + 0.5, z + 0.5, y, 2.8);
        }
        for (const [x, z] of d.booth ?? []) {
            const y = groundAt(x, z), b = kit(['solid']);
            b.box(-1.4, 0, -0.5, 1.4, 1.05, 0.5, PAPER); b.box(-1.5, 1.05, -0.6, 1.5, 1.12, 0.62, WOOD); b.box(-1.4, 1.12, -0.5, 1.4, 2.5, -0.42, shade(PAPER, 0.92)); b.box(-1.6, 2.5, -0.7, 1.6, 2.62, 0.8, ORANGE); b.box(-0.6, 1.5, -0.41, 0.6, 1.95, -0.39, IRON);
            for (const s of [-1.4, 1.4]) b.rod([s, 1.1, 0.5], [s, 2.5, 0.6], 0.04, IRON, { n: 6 });
            add(b, [x, y, z]); solid(x - 1.4, z - 0.5, x + 1.4, z + 0.5, y, 2.6);
        }
    }
    return { solids: () => solids };
}
