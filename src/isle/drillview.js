// What stands on the islands where heavy weapons are lent (lands.js DRILLS), on the screen: on each a desk with what is lent for it and a
// bell, the walls one gets behind, the posts the guns are on — and at The Queue the counter they are queuing for. What
// is done at a desk is told to main.js: begin(id).
//
//   const drills = drillView({ scene, groundAt, notice, begin, done(id) → whether it has been won before })
//   drills.solids() · drills.targets()
import { kit, shade } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { heavyPart, makeHeavy } from '../heavy/heavy-models.js';
import { HEAVIES } from '../heavyfight.js';
import { DRILLS } from './lands.js';
import { grenadeModel } from '../worksview.js';

const WOOD = 0xb08a5e, PAPER = 0xf4ecd8, ORANGE = 0xe07a3a, IRON = 0x4c5560, WALL = 0xd9d2c2, BRASS = 0xc9a03a;
export const SAYS = {
    stores: 'SAFE KEEPING. “Bandits have been seen. They will want what is in the store. Please do not let them open the door. You need not trouble to look inside.”',
    nightfall: 'NIGHTFALL. “You have three rounds of daylight. Please dig. They will come in three parties, and they do not mind walls as much as one would like.”',
    yard: 'THE BREAKYARD. “Step aside when the Brute charges. Try to get something between it and you. Weapons and rounds are on the house.”',
    queue: 'THE QUEUE. “Twelve of our guests have been waiting for the counter to open. Kindly close it.”',
    crowd: 'THE CROWD. “Please stand in the middle. They will come to you.”',
    guns: 'THE GUNS. “They see eleven squares, and not through walls. What you are lent does not mind walls.”',
    swarm: 'THE SWARM. “Nine drones. Let them come close. It is easier when they are close.”',
    closing: 'CLOSING TIME. “They will come from three sides. You may arrange the furniture first.”',
    surveyor: 'THE SURVEYOR. “Where it is going to look, the ground turns red. We advise not being there. It does not see through walls.”',
};
export const lentOf = (kit) => Object.entries(kit).map(([id, n]) => `${HEAVIES[id].name === HEAVIES[id].name.toUpperCase() ? HEAVIES[id].name : HEAVIES[id].name.toLowerCase()} × ${n}`).join(', ');
export function drillView({ scene, groundAt, notice, begin, done }) {
    const solids = [], at3 = (x, z) => [x, groundAt(x, z), z];
    const add = (k, at, yaw = 0) => { const g = drawn(k).group; g.position.set(...at); g.rotation.y = yaw; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(g); return g; };
    const solid = (x0, z0, x1, z1, base, top) => solids.push({ outline: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], base: base - 1, top: base + top, box: [x0, z0, x1, z1] });
    const desks = DRILLS.map((d) => {
        const at = at3(d.desk[0] + 0.5, d.desk[1] + 0.5), k = kit(['solid']);
        k.box(-0.42, 0, -0.3, 0.42, 0.78, 0.3, shade(PAPER, 0.96)); k.box(-0.48, 0.78, -0.36, 0.48, 0.84, 0.36, WOOD); k.box(-0.42, 0.55, 0.3, 0.42, 0.7, 0.31, ORANGE);
        k.lathe([[0.84, 0.09], [0.87, 0.09], [0.91, 0.075], [0.94, 0.03]], BRASS, { n: 12, x: 0.32, z: 0.18, end: true });
        k.rod([-0.44, 0, -0.28], [-0.44, 2.5, -0.28], 0.035, IRON, { n: 6 }); k.box(-0.44, 1.75, -0.29, 0.5, 2.5, -0.27, ORANGE);   // (a flag, to be seen from far off)
        k.box(-0.3, 2.02, -0.268, 0.36, 2.1, -0.262, PAPER); k.box(-0.3, 2.2, -0.268, 0.2, 2.28, -0.262, PAPER);
        add(k, at);
        const [first] = Object.keys(d.kit), m = first === 'grenade' ? drawn(grenadeModel()).group : ['rocket', 'railgun'].includes(first) ? makeHeavy(first, '#e07a3a') : heavyPart(first, '#e07a3a');   // (what is lent, laid on it)
        m.position.set(at[0] - 0.1, at[1] + 0.95, at[2]); m.rotation.y = Math.PI / 2; m.scale.multiplyScalar(first === 'sentry' ? 0.5 : 0.8); m.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(m);
        solid(at[0] - 0.48, at[2] - 0.36, at[0] + 0.48, at[2] + 0.36, at[1], 0.9);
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
        return { d, at };
    });
    return {
        solids: () => solids,
        targets: () => desks.map(({ d, at }) => ({ kind: 'puzzle', key: 'drill.' + d.id, name: d.name, at, r: 0.75, h: 1.6,
            rows: [[done(d.id) ? 'Do it again' : 'Ring the bell and begin', () => begin(d.id)], ['Read the card', () => notice(`${SAYS[d.id]} Lent for it: ${lentOf(d.kit)}. Please return them.`)]],
            look: `A desk with a bell on it. Lent: ${lentOf(d.kit)}.${done(d.id) ? ' You have done this one.' : ''}` })),
    };
}
