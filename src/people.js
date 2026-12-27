// People (src/assets/people.glb — made in Blender, see people.json): someone as they look (core/look.js) — the parts
// they wear of the one model, painted by slot, on a skeleton of their own — and moving: walking, running, jumping and
// falling, under a glider, on a hook's line, sitting, aiming while they go, throwing, waving, cheering.
//
//   whenPeople(fn)               fn() once the model has come (at once if it has)
//   peopleHere()                 → whether it has
//   personOf(look, material)     → { root, bones, face, move(name, { speed, aiming, rate }), afresh(name, rate), once(name), hold(id, clip), say(speech, hear), look(angle), update(seconds), dispose() }
//                                  rate: how much faster than it was made a clip (not a walk or a run) is played — a blow quickened
//                                  afresh: the clip it is doing begun again from its start (a blow struck again: it lands when it should)
//                                  hold: what is in the right hand (held.js) — null: nothing — as it sits while the body does `clip`
//                                  root faces −z, as everything in the city that looks somewhere does; feet at 0.
//                                  move: 'Idle', 'Walk', 'Run', 'Fall', 'Glide', 'Hang', 'Sit', 'Wave', 'Cheer' — crossfaded;
//                                  speed (m/s) sets the pace of a walk or a run; aiming lays the arms and head of 'Aim'
//                                  over the legs. once: 'Jump', 'Land', 'Throw' — played through, then back
//                                  face: the face, which blinks by itself (face.js) — null if the figure has none one can find
//                                  say(speech, hear): something said (speech.js speechOf) shown on the face as its clock has it —
//                                  the mouth at each syllable, the head dipping with the hard ones; hear(note, voice): each as it
//                                  is said, for whoever makes it heard. say(null): no more of it.
//                                  look(angle): the head turned so far to a side of the body, radians (as far as a neck goes) — 0: ahead
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import peopleUrl from './assets/people.glb?url';
import { PEOPLE, partsOf, paletteOf } from './core/look.js';
import peopleJson from './assets/people.json';
import { holdOf } from './held.js';
import { heldMesh, dropHeld, heldJson } from './heldview.js';
import { faceOf } from './face.js';
import { flail, flinch } from './tumble.js';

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
const NOD = 0.075, ACROSS = new THREE.Vector3(1, 0, 0), UPRIGHT = new THREE.Vector3(0, 1, 0), NECK = 1.15;   // how far a head dips with a word said hard, radians — about the line through the ears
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
    const face = faceOf(person), dip = new THREE.Quaternion(), undip = new THREE.Quaternion(), aside = new THREE.Quaternion();
    let said = null, dipped = false, lookTo = 0, looks = 0;   // said: { speech, hear, next: the note that comes next }
    const fade = 0.18, KICK = { seconds: 0.5, at: 0.42 }, bent = new THREE.Quaternion(), pointAt = new THREE.Vector3(), boxOf = new THREE.Box3(), part = new THREE.Box3(), back = new THREE.Matrix4(), to = new THREE.Matrix4();
    let time = 0, loose = 0, hitAt = 9, hitHard = 1;   // (thrown, or struck: tumble.js)
    let kicked = 9;   // seconds since it kicked: there is no clip of it — the leg is swung here, over whatever the body does
    return {
        root, bones, face,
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
        // Where the thing in hand points from, in the world: [x, y, z] — null: nothing in hand.
        muzzle() {
            if (!inHand) return null;
            root.updateMatrixWorld(true); back.copy(inHand.matrixWorld).invert(); boxOf.makeEmpty();
            let own = null;
            inHand.traverse((o) => { if (/\.muzzle$/.test(o.userData.name ?? '')) own = o; if (o.isMesh) { o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); boxOf.union(part.copy(o.geometry.boundingBox).applyMatrix4(to.multiplyMatrices(back, o.matrixWorld))); } });
            if (own) return own.getWorldPosition(pointAt).toArray();
            return inHand.localToWorld(pointAt.set(0, boxOf.max.y * 0.6, boxOf.max.z + 0.04)).toArray();
        },
        once(name) {
            if (name === 'Kick') { kicked = 0; return; }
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
        loosen(much) { loose = much; }, flinch(hard = 1) { hitAt = 0; hitHard = hard; },
        look(angle) { lookTo = Math.max(-NECK, Math.min(NECK, angle)); },
        say(speech, hear = null) { said = speech ? { speech, hear, next: 0 } : null; return speech; },
        update(seconds) {
            if (dipped) { bones.Head.quaternion.multiply(undip); dipped = false; }   // (what was laid on the head last time, off again: a clip need not write the head anew)
            mixer.update(Math.min(0.1, seconds));
            if (kicked < KICK.seconds) {
                kicked += seconds; const u = Math.min(1, kicked / KICK.seconds), k = u < KICK.at ? u / KICK.at : 1 - (u - KICK.at) / (1 - KICK.at), high = k * k * (3 - 2 * k);
                bones.ThighR?.quaternion.multiply(bent.setFromAxisAngle(ACROSS, -1.45 * high)); bones.ShinR?.quaternion.multiply(bent.setFromAxisAngle(ACROSS, 1.1 * Math.max(0, Math.sin(u * Math.PI * 2)) * (1 - high) + 0.05)); bones.Hips?.quaternion.multiply(bent.setFromAxisAngle(ACROSS, 0.22 * high));
            }
            time += seconds; flail(bones, time, loose); if (hitAt < 1) { hitAt += seconds / 0.4; flinch(bones, hitAt, hitHard); }
            if (said) {
                const t = said.speech.time(), notes = said.speech.plan.notes;
                if (!said.speech.cut()) for (; said.next < notes.length && notes[said.next].t <= t; said.next++) { const n = notes[said.next]; if (t - n.t < 0.2) { face?.note(n); said.hear?.(n, said.speech.voice); } }   // (a note long past — the page was away — is not said late)
                if (said.speech.over()) said = null;
            }
            face?.update(seconds);
            looks += (lookTo - looks) * Math.min(1, seconds * 7);
            const nod = NOD * (face?.nod ?? 0);
            if ((nod > 0.001 || Math.abs(looks) > 0.002) && bones.Head) { dip.setFromAxisAngle(ACROSS, nod).premultiply(aside.setFromAxisAngle(UPRIGHT, looks)); undip.copy(dip).invert(); bones.Head.quaternion.multiply(dip); dipped = true; }
        },
        dispose() { mixer.stopAllAction(); for (const g of made) g.dispose(); if (inHand) { inHand.removeFromParent(); dropHeld(inHand); } },
    };
}
