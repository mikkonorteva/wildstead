// The animals of the country (animals.js), in it: each where it lives, doing what its kind does, drawn (models/
// animal.js) while one is near enough to see it. They are each one's own — not sent between those who are here: two
// people see foxes, not the same fox (what is hunted is one's own doing; the country is the same for everyone).
//
//   const beasts = fauna({ scene, homes, groundAt, free })   homes: animals.js homesOf
//   beasts.update(seconds, { centre: [x, z], threat: { at, fast, safe } | null, hour, lures })   each frame
//                       → what struck one this frame: [{ id, kind, harm }] (animals.js CHARGES)
//                       lures: [[x, z], …] — bait put down (main.js): what likes it comes to it, in its hours
//   beasts.wound(id, from)   a shot went in and did not drop it: off, bleeding (animals.js wounded)
//   beasts.marks()      what they left on the ground: prints, droppings, blood — [{ x, z, yaw, kind, id, t, what }] (tracks.js)
//   beasts.all()        → those in sight: [{ id, kind, name, at: [x, y, z], r, h, down }] (to point at)
//   beasts.scare(at, far)   a loud thing: every one within so far runs
//   beasts.startle(id, from)   that one runs from [x, z] (it was shot at, and missed)
//   beasts.fell(id)     one of them taken: it lies where it fell, is gone in a while — and much later another lives there
//   beasts.dress(id)    the one lying there skinned and dressed (what it yields carried off): gone in a moment
//   beasts.near(kind?)  → the nearest of them (of a kind) to where one last was, for a test
import * as THREE from 'three';
import { SPECIES, animalOf, step, poseOf, scared, wounded } from './animals.js';
import { rigOf } from './models/animal.js';
import { LIT } from './models/draw.js';

const SEEN = 120, LIVE = 150;   // how far off one is drawn, and lives at all, metres
const MARKS = 1600;   // what is left on the ground, kept (the oldest go first)
export const LURED = new Set(['bear', 'boar', 'fox', 'badger', 'tanuki', 'wolf']);   // what comes to bait
const LIES = 600, DRESSED = 1.2, BACK = 900;   // how long one taken lies there undressed, how long after it is dressed, and how long until another has come to live in its place, seconds (by the clock: the country does not wait for one to walk)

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
    const marks = [];
    const mark = (one, what, yaw = one.a.yaw) => { const s = (one.side = -(one.side || 1)), sp = SPECIES[one.a.kind], w = what === 'print' ? (sp.shape.body[1] * 0.35) * s : 0; marks.push({ x: one.a.at[0] + Math.cos(yaw) * w, z: one.a.at[1] - Math.sin(yaw) * w, yaw, kind: one.a.kind, id: one.a.id, t: performance.now(), what }); if (marks.length > MARKS) marks.splice(0, marks.length - MARKS); };
    function update(seconds, { centre: c, threat = null, hour = 12, lures = [] }) {
        centre = c;
        const struck = [];
        for (const one of all) {
            const { a } = one, sp = SPECIES[a.kind], off = Math.hypot(a.at[0] - c[0], a.at[1] - c[1]);
            if (off > LIVE) { if (one.rig) one.rig.root.visible = false; continue; }
            if (a.down) {
                const since = (performance.now() - one.fell) / 1000;
                if (since > BACK) { Object.assign(a, animalOf({ id: a.id, kind: a.kind, home: a.home, seed: a.seed + 1 }), { dressed: false }); one.y = null; one.roll = 0; }   // (another comes to live there, in time)
                else if (a.dressed ? (performance.now() - one.dressed) / 1000 > DRESSED : since > LIES) { if (one.rig) one.rig.root.visible = false; continue; }
            }
            const was = [...a.at], wasState = a.state, wasDown = a.down;
            const lure = LURED.has(a.kind) ? lures.reduce((best, l) => { const d = Math.hypot(l[0] - a.at[0], l[1] - a.at[1]); return d < 120 && (!best || d < best.d) ? { at: l, d } : best; }, null) : null;
            step(a, seconds, { threat: threat && off < 90 ? threat : null, hour, free, rand: Math.random, lure: lure?.at ?? null });
            if (a.struck) { struck.push({ id: a.id, kind: a.kind, harm: a.struck }); a.struck = 0; }
            if (a.down && !wasDown) { one.fell = performance.now(); if (a.bled) mark(one, 'blood'); }   // (bled out, where it got to)
            // what it leaves behind it: its feet, every stride; blood, hurt; its droppings, now and then, where it grazed or lay
            if (SPECIES[a.kind].rig === 'four' && !SPECIES[a.kind].pet && !a.down) {
                one.walked = (one.walked ?? 0) + Math.hypot(a.at[0] - was[0], a.at[1] - was[1]);
                const stride = Math.max(0.5, Math.min(2, (SPECIES[a.kind].shape.leg?.[0] ?? 0.2) * 2.2));
                if (one.walked > stride) { one.walked = 0; mark(one, 'print'); }
                if (a.bleed !== undefined) { one.bled = (one.bled ?? 0) + Math.hypot(a.at[0] - was[0], a.at[1] - was[1]); if (one.bled > 1.1) { one.bled = 0; mark(one, 'blood', Math.random() * 6.28); } }
                if (a.state !== wasState && (a.state === 'graze' || a.state === 'rest') && Math.random() < 0.3) mark(one, 'scat', Math.random() * 6.28);
            }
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
        return struck;
    }
    const told = () => all.filter(o => o.rig?.root.visible).map(({ a, rig, y }) => ({ id: a.id, kind: a.kind, name: SPECIES[a.kind].name, at: [a.at[0], (y ?? 0) + a.up, a.at[1]], r: Math.max(0.45, rig.wide), h: Math.max(0.5, rig.high), down: a.down, dressed: !!a.dressed, state: a.state, bleeding: a.bleed !== undefined && !a.down }));
    const wound = (id, from) => { const one = all.find(o => o.a.id === id); if (one) wounded(one.a, from); };
    const scare = (at, far) => { for (const { a } of all) if (Math.hypot(a.at[0] - at[0], a.at[1] - at[1]) < far) scared(a, at); };
    const startle = (id, from) => { const one = all.find(o => o.a.id === id); if (one) scared(one.a, from); };
    const fell = (id) => { const one = all.find(o => o.a.id === id); if (!one || one.a.down) return false; one.a.down = true; one.a.up = 0; one.a.state = 'down'; one.fell = performance.now(); return true; };
    const dress = (id) => { const one = all.find(o => o.a.id === id); if (!one || !one.a.down || one.a.dressed) return false; one.a.dressed = true; one.dressed = performance.now(); return true; };
    const near = (kind = null) => all.filter(o => !kind || o.a.kind === kind).map(o => o.a).sort((p, q) => Math.hypot(p.at[0] - centre[0], p.at[1] - centre[1]) - Math.hypot(q.at[0] - centre[0], q.at[1] - centre[1]))[0] ?? null;
    return { group, update, all: told, scare, startle, fell, dress, wound, near, marks: () => marks, count: all.length };
}
