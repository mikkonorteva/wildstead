// People as they are moved in a fight (haunt.js), with the same words as the Hollow's rig (hollow.js): somebody of
// people.js with a gun in hand. There is no clip of falling or of giving up: the body is laid down here, and one who
// has put their gun down goes on their knees.
//   folkRig(seed, kind) → { root, high, wide, play, once, lie, rise, layIn, loosen, flinch, hips, update, yield }
import * as THREE from 'three';
import { personOf, peopleHere } from '../people.js';
import { randomLook, fixLook } from '../core/look.js';
import { FOES } from '../combat.js';

const STUFF = new THREE.MeshLambertMaterial({ vertexColors: true });
const DRAB = [1, 3, 5, 6];   // (what they wear has been slept in: the darker of the cloths)
export const folkReady = () => peopleHere();
export function folkRig(seed, kind, own = null) {   // own: a look, of somebody one has met
    let n = seed >>> 0; const rand = () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; }, look = fixLook(own ?? { ...randomLook(rand), hairColor: seed % 5, top: [5, 6, 7, 8][(seed >> 2) % 4], bottom: [3, 4, 5][(seed >> 4) % 3], shoes: 1 + seed % 2, shoeColor: 1 + (seed % 2) * 2, topColor: DRAB[seed % DRAB.length], bottomColor: DRAB[(seed >> 3) % DRAB.length] });
    const person = personOf(look, STUFF), root = new THREE.Group(), inner = new THREE.Group(), gun = FOES[kind]?.weapon.gun ?? 'pistol';
    person.root.rotation.y = Math.PI; inner.add(person.root); root.add(inner);   // (a person looks to −z, and those of a horde to +z)
    let name = '', speed = 0, down = false, over = 0, long = 0.55, gave = false, up = 0, knees = 0;
    const set = () => { if (gave) { person.move('SitBench'); person.hold(null); return; } person.move(name === 'Lurch' ? 'Run' : name === 'Shamble' ? 'Walk' : 'Idle', { speed, aiming: up > 0 || name === 'Idle' }); person.hold(gun, up > 0 || name === 'Idle' ? 'Aim' : person.clip ?? 'Run'); };
    return {
        root, high: 1.7, wide: 0.42, big: false, hips: 0.85,
        play(clip, { rate = 1 } = {}) { if (down) return; name = clip; speed = (clip === 'Lurch' ? 4 : 1.3) * rate; },
        once(clip) { if (down) return 0; if (clip === 'Die') { down = true; over = 0; return long; } if (clip === 'Attack') up = 1.1; if (clip === 'Throw') person.once('Throw'); return 0.4; },
        lie() { down = true; over = 1; },
        layIn(seconds) { long = Math.max(0.15, seconds); },
        loosen: (much) => person.loosen(much), flinch: (hard) => person.flinch(hard),
        rise() { down = false; over = 0; gave = false; up = 0; knees = 0; long = 0.55; inner.rotation.x = 0; inner.position.y = 0; person.loosen(0); },
        yield() { gave = true; },
        muzzle: () => (gave ? null : person.muzzle()),
        update(seconds) {
            up = Math.max(0, up - seconds); set();
            if (down) { over = Math.min(1, over + seconds / long); const u = over * over * (3 - 2 * over); inner.rotation.x = -u * Math.PI / 2 * 0.98; inner.position.y = u * 0.16; }
            else if (gave) { knees = Math.min(1, knees + seconds / 0.6); inner.position.y = -0.36 * knees * knees * (3 - 2 * knees); }   // (to the knees: there is no clip of it — a seat, let down till the shins are gone)
            person.update(seconds);
        },
        dispose() { person.dispose?.(); },
    };
}
