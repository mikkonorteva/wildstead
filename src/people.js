// People (src/assets/people.glb — made in Blender, see people.json): someone as they look (core/look.js) — the parts
// they wear of the one model, painted by slot, on a skeleton of their own — and moving: walking, running, jumping and
// falling, under a glider, on a hook's line, sitting, aiming while they go, throwing, waving, cheering.
//
//   whenPeople(fn)               fn() once the model has come (at once if it has)
//   peopleHere()                 → whether it has
//   personOf(look, material)     → { root, bones, move(name, { speed, aiming, rate }), afresh(name, rate), once(name), hold(id, clip), update(seconds), dispose() }
//                                  rate: how much faster than it was made a clip (not a walk or a run) is played — a blow quickened
//                                  afresh: the clip it is doing begun again from its start (a blow struck again: it lands when it should)
//                                  hold: what is in the right hand (held.js) — null: nothing — as it sits while the body does `clip`
//                                  root faces −z, as everything in the city that looks somewhere does; feet at 0.
//                                  move: 'Idle', 'Walk', 'Run', 'Fall', 'Glide', 'Hang', 'Sit', 'Wave', 'Cheer' — crossfaded;
//                                  speed (m/s) sets the pace of a walk or a run; aiming lays the arms and head of 'Aim'
//                                  over the legs. once: 'Jump', 'Land', 'Throw' — played through, then back
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import peopleUrl from './assets/people.glb?url';
import { PEOPLE, partsOf, paletteOf } from './core/look.js';
import peopleJson from './assets/people.json';
import { holdOf } from './held.js';
import { heldMesh, dropHeld, heldJson } from './heldview.js';

// How fast the legs go for how fast one goes. One goes faster by longer strides more than by quicker ones: past the
// pace its walk or run was made at, the legs quicken only as the root of it, and no faster than so much — or a run in
// the town's games, at some thirteen metres a second, is a cartoon's whirl of legs. The steps heard (main.js) keep to
// the same: so many a second at the pace the move was made at, and as many more as its legs are quickened.
export const GAIT = { Walk: { speed: 1.25, steps: 1.8, least: 0.3, most: 1.5 }, Run: { speed: 4.5, steps: 2.8, least: 0.6, most: 1.25 } };
export const gaitScale = (name, speed) => { const g = GAIT[name] ?? GAIT.Walk; return Math.max(g.least, Math.min(g.most, Math.sqrt(Math.max(0, speed) / g.speed))); };
export const stepsPerSecond = (name, speed) => (GAIT[name] ?? GAIT.Walk).steps * gaitScale(name, speed);

let model = null;
const waiting = [];
const UPPER = /UpperArm|Forearm|Head/;   // the tracks of the arms and the head
const clips = new Map();
new GLTFLoader().load(peopleUrl, (gltf) => {
    model = gltf;
    for (const clip of gltf.animations) {
        clips.set(clip.name, clip);
        if (['Idle', 'Walk', 'Run'].includes(clip.name)) clips.set(`${clip.name}Legs`, new THREE.AnimationClip(`${clip.name}Legs`, clip.duration, clip.tracks.filter(t => !UPPER.test(t.name))));
        if (clip.name === 'Aim') clips.set('AimUpper', new THREE.AnimationClip('AimUpper', clip.duration, clip.tracks.filter(t => UPPER.test(t.name))));
    }
    for (const fn of waiting.splice(0)) { try { fn(); } catch (err) { console.error(err); } }
}, undefined, (err) => console.warn('people: none, then —', err?.message ?? err));
export const peopleHere = () => !!model;
export const hasClip = (name) => clips.has(name);   // whether the figure can do that (a clip may be newer than the model one has)
export const clipOr = (name, other) => (clips.has(name) ? name : other);
export function whenPeople(fn) { if (model) fn(); else waiting.push(fn); }
// When the blow of a clip lands, seconds from its start (people.json: impact_seconds) — what it does to the world is done then, not before.
export const clipSeconds = (name, otherwise = 1) => peopleJson.clips?.[name]?.seconds ?? otherwise;
export const impactOf = (name, otherwise = 0.3) => { const i = peopleJson.clips?.[name]?.impact_seconds; return Number.isFinite(i) ? i : Array.isArray(i) && Number.isFinite(i[0]) ? i[0] : otherwise; };

const ONE_SHOT = new Set(['Jump', 'Land', 'Throw']);
export function personOf(look, material) {
    const person = SkeletonUtils.clone(model.scene), want = new Set(partsOf(look)), palette = paletteOf(look), colors = PEOPLE.slots.map(s => new THREE.Color(palette[s]));
    const made = [];
    person.traverse((o) => {
        if (!o.isSkinnedMesh) return;
        o.visible = want.has(o.name);
        if (!o.visible) return;
        o.geometry = o.geometry.clone();   // its own colours; the shape is the model's
        const slot = o.geometry.attributes._slot, col = o.geometry.attributes.color;
        for (let v = 0; v < slot.count; v++) { const c = colors[slot.getX(v)] ?? colors[0]; col.setXYZ(v, c.r, c.g, c.b); }
        col.needsUpdate = true;
        o.material = material;
        o.frustumCulled = false;
        o.castShadow = true;
        made.push(o.geometry);
    });
    person.rotation.y = Math.PI;   // the model faces +z: turned to face −z
    const root = new THREE.Group();
    root.add(person);
    const bones = {};
    person.traverse((o) => { if (o.isBone) bones[o.name.replace(/[^A-Za-z]/g, '')] = o; });
    const mixer = new THREE.AnimationMixer(person), actions = new Map();
    const action = (name) => {
        if (!actions.has(name) && clips.has(name)) {
            const a = mixer.clipAction(clips.get(name));
            if (ONE_SHOT.has(name)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
            actions.set(name, a);
        }
        return actions.get(name) ?? null;
    };
    let base = null, baseName = '', aim = null, shot = null, inHand = null, handId = null, handClip = '';   // (the pace of the legs: gaitScale, above)
    const fade = 0.18;
    return {
        root, bones,
        move(name, { speed = 0, aiming = false, rate = 1 } = {}) {
            const legs = aiming && clips.has(`${name}Legs`) ? `${name}Legs` : name, next = action(legs);
            if (!next) return;
            if (legs !== baseName) {
                next.reset().setEffectiveWeight(1).fadeIn(fade).play();
                if (base) base.fadeOut(fade);
                base = next; baseName = legs;
            }
            next.timeScale = name === 'Walk' || name === 'Run' ? gaitScale(name, speed) : rate;
            const wantAim = aiming && clips.has('AimUpper');
            if (wantAim && !aim) { aim = action('AimUpper'); aim.reset().fadeIn(fade).play(); }
            else if (!wantAim && aim) { aim.fadeOut(fade); aim = null; }
        },
        afresh(name, rate = 1) { if (base && baseName === name) { base.reset().setEffectiveWeight(1).play(); base.timeScale = rate; } },
        once(name) {
            const a = action(name);
            if (!a) return;
            if (shot && shot !== a) shot.fadeOut(0.1);
            a.reset().setEffectiveWeight(1).fadeIn(0.08).play();
            shot = a;
            const done = (e) => { if (e.action === a) { a.fadeOut(0.2); mixer.removeEventListener('finished', done); if (shot === a) shot = null; } };
            mixer.addEventListener('finished', done);
        },
        hold(id, clip = baseName) {
            if (id !== handId) {
                if (inHand) { inHand.removeFromParent(); dropHeld(inHand); }
                handId = id; handClip = '';
                inHand = id && bones.ForearmR ? heldMesh(id) : null;
                if (inHand) bones.ForearmR.add(inHand);
            }
            if (inHand && clip !== handClip) { handClip = clip; const h = holdOf(id, clip, heldJson()); inHand.position.fromArray(h.position); inHand.quaternion.fromArray(h.quaternion); }
        },
        again() { const id = handId; handId = null; this.hold(id, handClip || baseName); },   // (the models have come: what is held, made again)
        update(seconds) { mixer.update(Math.min(0.1, seconds)); },
        dispose() { mixer.stopAllAction(); for (const g of made) g.dispose(); if (inHand) { inHand.removeFromParent(); dropHeld(inHand); } },
    };
}
