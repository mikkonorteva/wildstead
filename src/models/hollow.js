// A Hollow, drawn (src/assets/zombie.glb — made in Blender, see zombie.json): one mesh of plain boxes on the people's
// bones, painted by slot from its own washed-out palettes, with its six moves: Idle, Shamble, Lurch, Attack, Hit, Die.
//
//   whenHollows(fn)      fn() once the models have come (at once if they have)
//   hollowRig(seed, big) → (big: City's big one — src/assets/behemoth.glb, behemoth.json: three metres of it, stooped, in a
//                          hi-vis vest and a hard hat; its own moves — Stomp, Charge, Smash, Roar — played for the
//                          Hollow's Shamble, Lurch, Attack; and Roar, when it first sees one)
//                        → { root, high, wide, play(name, { rate }), once(name) → seconds it takes, lie(), update(seconds), dispose() }
//                          root faces +z (turn it by atan2(dx, dz) to face along [dx, dz]); feet at 0.
//                          play: a move that goes round — Idle, Shamble, Lurch; once: Attack, Hit (then back to what it
//                          was doing), Die (and it stays down); lie(): down already, without the falling
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import zombieUrl from '../assets/zombie.glb?url';
import ZOMBIE from '../assets/zombie.json';
import behemothUrl from '../assets/behemoth.glb?url';
import { PEOPLE } from '../core/look.js';
import { flail, flinch } from '../tumble.js';

let model = null, bigModel = null;
const waiting = [], clips = new Map(), bigClips = new Map();
const both = () => { if (!model || !bigModel) return; for (const fn of waiting.splice(0)) { try { fn(); } catch (err) { console.error(err); } } };
new GLTFLoader().load(zombieUrl, (gltf) => { model = gltf; for (const clip of gltf.animations) clips.set(clip.name, clip); both(); }, undefined, (err) => console.warn('hollows: none, then —', err?.message ?? err));
new GLTFLoader().load(behemothUrl, (gltf) => { bigModel = gltf; for (const clip of gltf.animations) bigClips.set(clip.name, clip); both(); }, undefined, (err) => { console.warn('hollows: no big ones, then —', err?.message ?? err); bigModel = { failed: true }; both(); });
export function whenHollows(fn) { if (model && bigModel) fn(); else waiting.push(fn); }
const BIG_MOVES = { Shamble: 'Stomp', Lurch: 'Charge', Attack: 'Smash' };   // (the big one's own moves, for the Hollow's)

const STUFF = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85, metalness: 0 });
const pick = (list, n) => list[n % list.length];
const darker = (hex, by) => new THREE.Color(hex).multiplyScalar(by);
// The colours of one of them, by slot: skin, clothes and hair from the palettes, by its seed.
function coloursOf(seed) {
    const P = ZOMBIE.palettes, top = pick(P.top, seed >>> 3), bottom = pick(P.bottom, seed >>> 7);
    const by = { skin: new THREE.Color(pick(P.skin, seed)), hair: new THREE.Color(pick(P.hair, seed >>> 11)), top: new THREE.Color(top), top2: darker(top, 0.72), bottom: new THREE.Color(bottom), bottom2: darker(bottom, 0.75), shoe: new THREE.Color(pick(P.shoe, seed >>> 13)) };
    for (const [slot, hex] of Object.entries(ZOMBIE.fixed_colors)) by[slot] = new THREE.Color(hex);
    return PEOPLE.slots.map(s => by[s] ?? null);
}
const ONCE = new Set(['Attack', 'Hit', 'Die', 'Smash', 'Swipe', 'Roar']);

export function hollowRig(seed, big = false) {
    if (big && (!bigModel || bigModel.failed)) big = false;
    const body = SkeletonUtils.clone((big ? bigModel : model).scene), colours = big ? [] : coloursOf(seed), made = [], CLIPS = big ? bigClips : clips, moveOf = (name) => (big ? BIG_MOVES[name] ?? name : name);
    body.traverse((o) => {
        if (!o.isSkinnedMesh && !o.isMesh) return;
        o.geometry = o.geometry.clone();   // its own colours; the shape is the model's
        const slot = o.geometry.attributes._slot, col = o.geometry.attributes.color;
        if (slot && col && colours.length) { for (let v = 0; v < slot.count; v++) { const c = colours[slot.getX(v)]; if (c) col.setXYZ(v, c.r, c.g, c.b); } col.needsUpdate = true; }
        o.material = STUFF; o.frustumCulled = false; o.castShadow = true;
        made.push(o.geometry);
    });
    const root = new THREE.Group();
    root.add(body);
    const tall = 0.94 + (seed % 13) / 100;   // (no two quite of a height)
    body.scale.setScalar(tall);
    const bones = {}; body.traverse((o) => { if (o.isBone) bones[o.name.replace(/[^A-Za-z]/g, '')] = o; });
    let time = 0, loose = 0, hitAt = 9, hitHard = 1;
    const mixer = new THREE.AnimationMixer(body), actions = new Map();
    const action = (asked) => {
        const name = moveOf(asked);
        if (!actions.has(name) && CLIPS.has(name)) {
            const a = mixer.clipAction(CLIPS.get(name));
            if (ONCE.has(name)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
            actions.set(name, a);
        }
        return actions.get(name) ?? null;
    };
    let base = null, baseName = '', shot = null, down = false;
    return {
        root, high: (big ? 3.0 : 1.75) * tall, wide: big ? 0.85 : 0.42, big,
        play(name, { rate = 1 } = {}) {
            if (down) return;
            const next = action(name);
            if (!next) return;
            if (name !== baseName) {
                next.reset().setEffectiveWeight(1).fadeIn(0.22).play();
                if (base) base.fadeOut(0.22);
                base = next; baseName = name;
                next.time = ((seed % 97) / 97) * next.getClip().duration;   // (not all in step)
            }
            next.timeScale = rate;
        },
        once(name) {
            const a = action(name);
            if (!a || down) return 0;
            if (shot && shot !== a) shot.fadeOut(0.1);
            a.reset().setEffectiveWeight(1).fadeIn(0.08).play();
            shot = a;
            if (name === 'Die') { down = true; if (base) base.fadeOut(0.15); return a.getClip().duration; }
            const done = (e) => { if (e.action === a) { a.fadeOut(0.2); mixer.removeEventListener('finished', done); if (shot === a) shot = null; } };
            mixer.addEventListener('finished', done);
            return a.getClip().duration;
        },
        lie() { const a = action('Die'); if (!a) return; mixer.stopAllAction(); a.reset().play(); a.time = a.getClip().duration; down = true; mixer.update(0); },
        // thrown (tumble.js): how much its limbs fly about · in: it is on its back, dead, within so many seconds · flinch: struck, and not thrown
        loosen(much) { loose = much; },
        layIn(seconds) { if (down && shot) shot.timeScale = Math.max(1, (shot.getClip().duration - shot.time) / Math.max(0.15, seconds)); },
        flinch(hard = 1) { hitAt = 0; hitHard = hard; },
        hips: (big ? 1.25 : 0.8) * tall,
        rise() { down = false; loose = 0; mixer.stopAllAction(); base = null; baseName = ''; shot = null; },
        update(seconds) { mixer.update(Math.min(0.1, seconds)); time += seconds; flail(bones, time, loose, seed % 7); if (hitAt < 1) { hitAt += seconds / 0.42; flinch(bones, hitAt, hitHard); } },
        dispose() { mixer.stopAllAction(); for (const g of made) g.dispose(); },
    };
}
