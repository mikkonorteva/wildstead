// The animals of the country (animals.js), in it: each where it lives, doing what its kind does, drawn (models/
// animal.js) while one is near enough to see it. They are each one's own — not sent between those who are here: two
// people see foxes, not the same fox (what is hunted is one's own doing; the country is the same for everyone).
//
//   const beasts = fauna({ scene, homes, groundAt, free })   homes: animals.js homesOf
//   beasts.update(seconds, { centre: [x, z], threat: { at, fast } | null, hour })   each frame
//   beasts.all()        → those in sight: [{ id, kind, name, at: [x, y, z], r, h, down }] (to point at)
//   beasts.scare(at, far)   a loud thing: every one within so far runs
//   beasts.startle(id, from)   that one runs from [x, z] (it was shot at, and missed)
//   beasts.fell(id)     one of them taken: it lies where it fell, is gone in a while — and much later another lives there
//   beasts.near(kind?)  → the nearest of them (of a kind) to where one last was, for a test
import * as THREE from 'three';
import { SPECIES, animalOf, step, poseOf, scared } from './animals.js';
import { rigOf } from './models/animal.js';
import { LIT } from './models/draw.js';

const SEEN = 120, LIVE = 150;   // how far off one is drawn, and lives at all, metres
const GONE = 45, BACK = 900;   // how long one taken lies there, and how long until another has come to live in its place, seconds (by the clock: the country does not wait for one to walk)

export function fauna({ scene, homes, groundAt, free }) {
    const group = new THREE.Group(), all = homes.map(h => ({ a: animalOf(h), rig: null, y: null, fell: 0, roll: 0 }));
    scene.add(group);
    // an owl's post: a dead trunk, there by day too
    const snag = new THREE.BoxGeometry(0.16, 1, 0.16);
    for (const { a } of all) {
        const perch = SPECIES[a.kind].perch;
        if (!perch) continue;
        const post = new THREE.Mesh(snag, LIT.clone());
        post.material.vertexColors = false; post.material.color.setHex(0x4a3c2e);
        post.scale.y = perch; post.position.set(a.home[0], groundAt(a.home[0], a.home[1]) + perch / 2 - 0.02, a.home[1]); post.castShadow = true;
        group.add(post);
    }
    let centre = [0, 0];
    function update(seconds, { centre: c, threat = null, hour = 12 }) {
        centre = c;
        for (const one of all) {
            const { a } = one, sp = SPECIES[a.kind], off = Math.hypot(a.at[0] - c[0], a.at[1] - c[1]);
            if (off > LIVE) { if (one.rig) one.rig.root.visible = false; continue; }
            if (a.down) {
                const since = (performance.now() - one.fell) / 1000;
                if (since > BACK) { Object.assign(a, animalOf({ id: a.id, kind: a.kind, home: a.home, seed: a.seed + 1 })); one.y = null; one.roll = 0; }   // (another comes to live there, in time)
                else if (since > GONE) { if (one.rig) one.rig.root.visible = false; continue; }
            }
            step(a, seconds, { threat: threat && off < 90 ? threat : null, hour, free, rand: Math.random });
            const shown = off < SEEN && !(sp.hides && a.state === 'rest' && a.t > 1.5);
            if (!shown) { if (one.rig) one.rig.root.visible = false; continue; }
            if (!one.rig) { one.rig = rigOf(a.kind, a.seed); group.add(one.rig.root); }
            const ground = groundAt(a.at[0], a.at[1]);
            one.y = one.y === null ? ground : one.y + (ground - one.y) * Math.min(1, seconds * 12);
            one.rig.root.visible = true;
            one.roll += ((a.down ? 1.46 : 0) - one.roll) * Math.min(1, seconds * 9);   // (taken: over onto its side)
            one.rig.root.position.set(a.at[0], one.y + Math.sin(one.roll) * sp.shape.body[2] * 0.5, a.at[1]);
            one.rig.root.rotation.set(0, a.yaw, one.roll);
            one.rig.pose(poseOf(a), a.up);
        }
    }
    const told = () => all.filter(o => o.rig?.root.visible).map(({ a, rig, y }) => ({ id: a.id, kind: a.kind, name: SPECIES[a.kind].name, at: [a.at[0], (y ?? 0) + a.up, a.at[1]], r: Math.max(0.45, rig.wide), h: Math.max(0.5, rig.high), down: a.down, state: a.state }));
    const scare = (at, far) => { for (const { a } of all) if (Math.hypot(a.at[0] - at[0], a.at[1] - at[1]) < far) scared(a, at); };
    const startle = (id, from) => { const one = all.find(o => o.a.id === id); if (one) scared(one.a, from); };
    const fell = (id) => { const one = all.find(o => o.a.id === id); if (!one || one.a.down) return false; one.a.down = true; one.a.up = 0; one.a.state = 'down'; one.fell = performance.now(); return true; };
    const near = (kind = null) => all.filter(o => !kind || o.a.kind === kind).map(o => o.a).sort((p, q) => Math.hypot(p.at[0] - centre[0], p.at[1] - centre[1]) - Math.hypot(q.at[0] - centre[0], q.at[1] - centre[1]))[0] ?? null;
    return { group, update, all: told, scare, startle, fell, near, count: all.length };
}
