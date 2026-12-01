// An animal's body (animals.js SPECIES: its shape is data), of boxes as the people are, and jointed where it moves:
// a spine that rears on the hips, four legs, a neck and a head on it, ears, a tail — or, a bird, a body that tips,
// a head, two wings. Each joint a group, each part one mesh of the village's lit stuff (models/draw.js LIT).
// As the people are made (Mikko 30.11.2026: "eläimet pitäisi myös tehdä samaan tapaan että on jalkoja, nivelet ja
// bevelit"): every box bevelled at its edges (bevel.js), and every leg two pieces — the upper from the body, the lower
// from a knee (before) or a hock (behind) — with a darker hoof or paw at its foot; the lower one folds as the leg comes forward.
//
//   rigOf(kind, seed) → { root, pose(p, up): set as animals.js poseOf says — up: how high off the ground it is, metres —,
//                         high, wide: how big a thing it is to point at, dispose() }
// It looks along +z (root.rotation.y: the way it faces).
import * as THREE from 'three';
import { LIT } from './draw.js';
import { SPECIES } from '../animals.js';
import { bevelBox } from '../bevel.js';

const rad = (deg) => (deg * Math.PI) / 180, DARK = 0x16120f;
const colour = new THREE.Color(), turn = new THREE.Matrix4(), euler = new THREE.Euler();
// One mesh of boxes: [{ at: [x, y, z], size: [w, h, d], color, turn?: [rx, ry, rz] }]
function meshOf(boxes, shadow = false) {
    const position = [], color = [];
    for (const b of boxes) {
        const g = bevelBox(b.size[0], b.size[1], b.size[2], Math.min(b.size[0], b.size[1], b.size[2]) * 0.2).clone();   // (bevelled as the people are: a little, by how big it is)
        turn.makeRotationFromEuler(euler.set(...(b.turn ?? [0, 0, 0]))).setPosition(b.at[0], b.at[1], b.at[2]);
        g.applyMatrix4(turn);
        colour.setHex(b.color);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { position.push(p.getX(i), p.getY(i), p.getZ(i)); color.push(colour.r, colour.g, colour.b); }
        g.dispose();
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, LIT);
    mesh.castShadow = shadow;
    return mesh;
}
const darker = (hex, k) => colour.setHex(hex).multiplyScalar(k).getHex();
const HOCK = 0.22;   // how far a hind leg is bent at rest: back from the hip to the hock, forward again to the foot
const joint = (parent, x, y, z, ...meshes) => { const g = new THREE.Group(); g.position.set(x, y, z); if (meshes.length) g.add(...meshes); parent.add(g); return g; };
const sequence = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

function four(sp, seed) {
    const S = sp.shape, [L, W, H] = S.body, [legL, legT] = S.leg, [hindL, hindT] = S.hind ?? S.leg, r = sequence(seed), male = seed % 2 === 0;
    const C = S.coats ? S.coats[Math.abs(seed) % S.coats.length] : null;   // (a dog, a cat: its own colours, by its seed)
    const coat = C?.[0] ?? S.coat, belly = C?.[1] ?? S.belly ?? coat, legc = C?.[2] ?? S.legs ?? coat, face = S.face ?? coat;
    const root = new THREE.Group(), whole = joint(root, 0, 0, 0), spine = joint(whole, 0, legL, -L / 2 + hindT), Z = L / 2 - hindT;   // the spine: turned on the hips; Z: from there to the middle of the body
    // the body: its coat over its belly, and what its kind has on it
    const body = [{ at: [0, H * 0.65, Z], size: [W, H * 0.7, L], color: coat }, { at: [0, H * 0.16, Z], size: [W * 0.92, H * 0.32, L * 0.96], color: belly }];
    if (S.rump) body.push({ at: [0, H * 0.62, Z - L / 2 - 0.004], size: [W * 0.8, H * 0.5, 0.012], color: S.rump });
    if (S.hump) body.push({ at: [0, H + S.hump / 2 - 0.02, Z + L * 0.24], size: [W * 0.78, S.hump, L * 0.34], color: coat });
    if (S.crest) body.push({ at: [0, H + 0.03, Z + L * 0.05], size: [0.05, 0.08, L * 0.8], color: S.crest });
    if (S.bib) body.push({ at: [0, H * 0.4, Z + L / 2 + 0.005], size: [W * 0.5, H * 0.16, 0.014], color: S.bib });
    if (S.spots) for (let i = 0; i < 16; i++) { const side = i % 3, z = Z + (r() - 0.5) * L * 0.8; body.push(side === 0 ? { at: [(r() - 0.5) * W * 0.7, H + 0.003, z], size: [0.05, 0.01, 0.05], color: S.spots } : { at: [(side === 1 ? 1 : -1) * (W / 2 + 0.003), H * (0.55 + r() * 0.35), z], size: [0.01, 0.05, 0.05], color: S.spots }); }
    if (S.spines) for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) body.push({ at: [j * W * 0.2 + (i % 2) * 0.012, H + 0.012 - Math.abs(j) * 0.012, Z + i * L * 0.13 - 0.01], size: [0.028, 0.045, 0.028], color: (i + j) % 2 ? S.spines : coat, turn: [-0.5, 0, j * 0.25] });
    spine.add(meshOf(body, true));
    // the legs: the fore ones go up with the spine when it rears; the hind ones stand. Each two pieces, jointed, a hoof or paw at its foot.
    const foot = darker(legc, 0.5);
    const leg = (parent, x, y, z, long, thick, hind) => {
        if (hind) long /= Math.cos(HOCK);   // (bent at rest, and still reaching the ground)
        const upper = long * 0.52, lower = long - upper, hoof = Math.min(0.06, lower * 0.2);
        const top = joint(parent, x, y, z, meshOf([{ at: [0, -upper / 2 + thick * 0.08, 0], size: [thick, upper + thick * 0.32, thick * 1.12], color: legc }], true));
        const knee = joint(top, 0, -upper, 0, meshOf([{ at: [0, -lower / 2, 0], size: [thick * 0.84, lower, thick * 0.96], color: legc }, { at: [0, -lower + hoof / 2, 0.004], size: [thick * 0.92, hoof, thick * 1.1], color: foot }], true));
        return { top, knee, hind };
    };
    const legs = [
        leg(spine, W / 2 - legT / 2, 0, L - hindT - legT / 2 - 0.01, legL, legT, false), leg(spine, -(W / 2 - legT / 2), 0, L - hindT - legT / 2 - 0.01, legL, legT, false),
        leg(whole, W / 2 - hindT / 2, legL, -L / 2 + hindT * 0.6, Math.max(legL, hindL * 0.92), hindT, true), leg(whole, -(W / 2 - hindT / 2), legL, -L / 2 + hindT * 0.6, Math.max(legL, hindL * 0.92), hindT, true),
    ];
    // the neck, and the head on it
    const [neckL, neckT, neckUp] = S.neck, [hl, hw, hh] = S.head, [sl, sw, sh] = S.snout, up = rad(neckUp);
    const neck = joint(spine, 0, H * 0.74, Z + L / 2 - neckT * 0.35, meshOf([{ at: [0, 0, neckL / 2], size: [neckT * 0.85, neckT, neckL + neckT * 0.5], color: coat }], true));
    const hc = [0, hh * 0.12, hl * 0.3], front = hc[2] + hl / 2, e = Math.max(0.012, hh * 0.15);
    const skull = [{ at: hc, size: [hw, hh, hl], color: face }, { at: [0, hc[1] - hh / 2 + sh / 2, front + sl / 2 - 0.004], size: [sw, sh, sl], color: S.snoutc ?? face },
        { at: [0, hc[1] - hh / 2 + sh * 0.72, front + sl], size: [sw * 0.5, sh * 0.42, 0.014], color: DARK },   // its nose
        { at: [hw / 2 + 0.001, hc[1] + hh * 0.16, hc[2] + hl * 0.14], size: [0.008, e, e], color: DARK }, { at: [-hw / 2 - 0.001, hc[1] + hh * 0.16, hc[2] + hl * 0.14], size: [0.008, e, e], color: DARK }];   // its eyes
    if (S.face && sp === SPECIES.badger) for (const x of [-1, 1]) skull.push({ at: [x * hw * 0.27, hc[1] + 0.003, hc[2] + 0.003], size: [hw * 0.2, hh, hl + 0.004], color: S.mask }, { at: [x * sw * 0.3, hc[1] - hh / 2 + sh + 0.002, front + sl * 0.4], size: [sw * 0.24, 0.006, sl * 0.8], color: S.mask });
    else if (S.mask) for (const x of [-1, 1]) skull.push({ at: [x * hw * 0.27, hc[1] + hh * 0.08, front + 0.004], size: [hw * 0.36, hh * 0.42, 0.01], color: S.mask }, { at: [x * (hw / 2 + 0.003), hc[1] + hh * 0.08, hc[2] + hl * 0.2], size: [0.008, hh * 0.42, hl * 0.5], color: S.mask });
    if (S.tusks) for (const x of [-1, 1]) skull.push({ at: [x * (sw / 2 + 0.008), hc[1] - hh / 2 + sh * 0.9, front + sl * 0.55], size: [0.02, 0.07, 0.02], color: S.tusks, turn: [0.3, 0, -x * 0.25] });
    if (S.antlers && male) for (const x of [-1, 1]) { const n = S.antlers; skull.push({ at: [x * (hw * 0.24 + n * 0.12), hc[1] + hh / 2 + n * 0.46, hc[2] - hl * 0.2], size: [0.022, n, 0.022], color: 0xcdbfa6, turn: [-0.15, 0, -x * 0.26] }, { at: [x * (hw * 0.24 + n * 0.16), hc[1] + hh / 2 + n * 0.62, hc[2] - hl * 0.2 + n * 0.2], size: [0.018, n * 0.5, 0.018], color: 0xcdbfa6, turn: [0.85, 0, -x * 0.2] }, ...(n > 0.25 ? [{ at: [x * (hw * 0.24 + n * 0.24), hc[1] + hh / 2 + n * 0.9, hc[2] - hl * 0.2 - n * 0.12], size: [0.018, n * 0.42, 0.018], color: 0xcdbfa6, turn: [-0.7, 0, -x * 0.3] }] : [])); }
    if (S.palms && male) for (const x of [-1, 1]) { const n = S.palms; skull.push({ at: [x * (hw / 2 + n * 0.2), hc[1] + hh * 0.62, hc[2] - hl * 0.25], size: [n * 0.4, 0.05, 0.06], color: 0xb9aa8e, turn: [0, 0, x * 0.3] }, { at: [x * (hw / 2 + n * 0.62), hc[1] + hh * 0.62 + n * 0.22, hc[2] - hl * 0.25], size: [n * 0.6, 0.04, n * 0.5], color: 0xb9aa8e, turn: [0, 0, x * 0.5] }, ...[-1, 0, 1].map(k => ({ at: [x * (hw / 2 + n * 0.86), hc[1] + hh * 0.62 + n * 0.42, hc[2] - hl * 0.25 + k * n * 0.19], size: [0.04, n * 0.24, 0.04], color: 0xb9aa8e, turn: [0, 0, x * 0.35] }))); }
    const head = joint(neck, 0, 0, neckL, meshOf(skull, true));
    head.rotation.order = 'YXZ';
    const [ew, eh, et, splay] = S.ear, ears = [1, -1].map(x => { const j = joint(head, x * hw * 0.34, hc[1] + hh / 2 - 0.005, hc[2] - hl * 0.28, meshOf([{ at: [0, eh / 2, 0], size: [ew, eh, et], color: S.earc ?? coat }])); j.rotation.z = -x * rad(splay); return j; });
    let tail = null;
    if (S.tail) { const [tl, tt, tup] = S.tail; tail = joint(spine, 0, H * 0.84, Z - L / 2 + 0.012, meshOf([{ at: [0, 0, -tl * 0.5], size: [tt, tt, tl], color: S.tailc ?? coat }, ...(S.tip ? [{ at: [0, 0, -tl * 0.86], size: [tt * 1.04, tt * 1.04, tl * 0.3], color: S.tip }] : [])], true)); tail.userData.up = rad(tup); }
    const reach = Math.max(legL, 0.2);
    function pose(p, high = 0) {
        whole.position.y = high + p.lift * reach - p.drop * legL * 0.86;
        spine.rotation.x = -p.body; spine.scale.y = 1 + p.breath + p.curl * 0.3;
        legs.forEach((l, i) => {   // the upper as it swings; the lower folding back as the leg comes forward, and straight again as it goes down
            const a = p.legs[i];
            l.top.rotation.x = -a + (l.hind ? HOCK : 0); l.top.scale.setScalar(1 - p.curl * 0.95);
            l.knee.rotation.x = (l.hind ? -2 * HOCK : 0) + Math.max(0, a) * 1.3;
        });
        neck.rotation.x = -(up + p.neck); neck.scale.setScalar(1 - p.curl * 0.8);
        head.rotation.set(up + p.neck - p.head[0], p.head[1], p.head[2]);
        ears.forEach((j) => { j.rotation.x = -p.ears * 0.45; });
        if (tail) tail.rotation.set(tail.userData.up + p.tail[0], p.tail[1], 0);
    }
    return { root, pose, high: legL + H + (neckUp > 30 ? neckL * Math.sin(up) + hh * 0.6 : hh * 0.2), wide: Math.max(L * 0.5, W) };
}

function bird(sp, seed = 0) {
    const C = sp.shape.coats ? sp.shape.coats[Math.abs(seed) % sp.shape.coats.length] : null, S = C ? { ...sp.shape, coat: C[0], wingc: C[1] } : sp.shape, [L, W, H] = S.body, [hl, hw, hh] = S.head, [bl, bw, bh] = S.beak, [span, chord] = S.wing, [tl, tw] = S.tail, [legL, legT] = S.leg, tilt = rad(S.tilt);
    const root = new THREE.Group(), whole = joint(root, 0, 0, 0), spine = joint(whole, 0, legL, 0);
    spine.add(meshOf([{ at: [0, H / 2, 0], size: [W, H, L], color: S.coat }, ...(S.belly ? [{ at: [0, H * 0.1, L * 0.12], size: [W * 0.86, H * 0.5, L * 0.74], color: S.belly }] : []), { at: [0, H * 0.55, -L / 2 - tl / 2 + 0.01], size: [tw, 0.02, tl], color: S.wingc }], true));
    const hc = [0, hh * 0.35, hl * 0.2], e = Math.max(0.012, hh * 0.2);
    const skull = [{ at: hc, size: [hw, hh, hl], color: S.coat }, { at: [0, hc[1] - hh * 0.1, hc[2] + hl / 2 + bl / 2 - 0.004], size: [bw, bh, bl], color: S.beakc }];
    if (S.comb) skull.push({ at: [0, hc[1] + hh / 2 + 0.02, hc[2] + 0.01], size: [0.02, 0.045, hl * 0.7], color: S.comb }, { at: [0, hc[1] - hh * 0.35, hc[2] + hl / 2 + 0.01], size: [0.02, 0.035, 0.02], color: S.comb });   // (a hen: her comb, her wattle)
    if (S.face) skull.push({ at: [0, hc[1], hc[2] + hl / 2 + 0.003], size: [hw * 0.9, hh * 0.8, 0.008], color: S.face }, ...[-1, 1].map(x => ({ at: [x * hw * 0.22, hc[1] + hh * 0.1, hc[2] + hl / 2 + 0.008], size: [e * 1.3, e * 1.3, 0.008], color: S.eyes })), ...[-1, 1].map(x => ({ at: [x * hw * 0.4, hc[1] + hh / 2 + 0.02, hc[2]], size: [0.03, 0.05, 0.03], color: S.wingc })));   // an owl: its face a disc, its eyes forward, its ear tufts
    else skull.push(...[-1, 1].map(x => ({ at: [x * (hw / 2 + 0.001), hc[1] + hh * 0.15, hc[2] + hl * 0.1], size: [0.006, e, e], color: 0x55555e })));
    const head = joint(spine, 0, H * 0.9, L / 2 - hl * 0.3, meshOf(skull, true));
    head.rotation.order = 'YXZ';
    const wings = [1, -1].map(x => joint(spine, x * W / 2, H * 0.86, L * 0.1, meshOf([{ at: [x * span / 2, 0, -chord * 0.25], size: [span, 0.018, chord], color: S.wingc }, { at: [x * span * 0.75, -0.004, -chord * 0.45], size: [span * 0.5, 0.014, chord * 0.7], color: S.coat }], true)));
    const legs = [1, -1].map(x => joint(whole, x * W * 0.24, legL, 0, meshOf([{ at: [0, -legL / 2, 0], size: [legT, legL, legT], color: S.beakc }, { at: [0, -legL + 0.006, legT * 1.5], size: [legT * 2.4, 0.012, legT * 4], color: S.beakc }])));
    function pose(p, high = 0) {
        const flying = 1 - p.fold;
        whole.position.y = high + p.lift * legL - p.drop * legL;
        spine.rotation.x = -tilt * p.fold - p.body + flying * 0.12;
        head.rotation.set(tilt * p.fold + p.body - p.head[0], p.head[1], p.head[2]);
        wings.forEach((j, i) => { const x = i ? -1 : 1; j.rotation.z = x * (p.fold * -1.45 + flying * p.wings); j.rotation.x = p.fold * 0.1; });
        legs.forEach((j) => { j.visible = flying < 0.5; });
    }
    return { root, pose, high: legL + Math.max(H, L * Math.sin(tilt)) + hh, wide: Math.max(W, L * 0.5) };
}

export function rigOf(kind, seed) {
    const sp = SPECIES[kind], rig = sp.rig === 'bird' ? bird(sp, seed) : four(sp, seed);
    rig.dispose = () => rig.root.traverse(o => o.geometry?.dispose());
    return rig;
}
