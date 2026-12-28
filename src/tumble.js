// Somebody thrown through the air (Mikko 27.12.2026: "jengi lennellä räjähdyksistä"): over they go, arms and legs
// anyhow, down on their back, once more off the ground, and there they lie — and one who is still up gets up again.
// Numbers only; what is turned is given to it. Everything goes round the hips, not round the feet.
//
//   const t = tumbleOf({ from: [x, z], to, long, high, strong, dead, hips, floor(x, z) })
//       strong: heels over head on the way; dead: does not get up (its own clip lays it down: hollow.js) ; hips: how high they are
//   t.stay = true: it stays lying where it came down (one is dead)
//   t.step(seconds) → true: it is over · t.at → [x, z] · t.landed · t.down → on the ground, lying or getting up
//   t.place(root, yaw)   puts and turns it · t.loose → how much the limbs fly about, 0…1
//   flail(bones, time, much, seed)   …and they do: laid over whatever clip the body plays, after its mixer
import * as THREE from 'three';

const LIE = 0.42, RISE = 0.5, HOP = 0.17, UP = new THREE.Vector3(0, 1, 0), LOW = 0.24;
const ease = (u) => u * u * (3 - 2 * u);
const turn = new THREE.Quaternion(), facing = new THREE.Quaternion(), arm = new THREE.Vector3(), axis = new THREE.Vector3();

export function tumbleOf({ from, to, long, high, strong = false, dead = false, hips = 0.85, floor }) {
    const d = [to[0] - from[0], to[1] - from[1]], l = Math.hypot(...d) || 1, across = [d[1] / l, -d[0] / l];
    const whole = (dead ? 0 : Math.PI / 2) + (strong ? Math.PI * 2 : 0), f0 = floor(...from), f1 = floor(...to);
    let t = 0;
    const T = { at: [...from], landed: false, down: false, loose: 0, tip: 0, y: f0, hip: hips,
        step(seconds) {
            t += seconds;
            const main = 0.86;   // (so far in the air; the rest it slides, off the ground once more)
            if (t < long) {
                const u = t / long; T.at = from.map((v, i) => v + (to[i] - v) * u * main); T.y = f0 + (f1 - f0) * u + 4 * high * u * (1 - u);
                T.tip = whole * (strong ? u : ease(Math.min(1, u * 1.15))); T.loose = Math.min(1, u * 5); T.hip = hips + ((dead ? hips : hips * LOW) - hips) * ease(u);
                return false;
            }
            T.landed = true; T.down = true; T.tip = whole; T.hip = dead ? hips : hips * LOW;
            const h = (t - long) / HOP;
            if (h < 1) { T.at = from.map((v, i) => v + (to[i] - v) * (main + (1 - main) * h)); T.y = f1 + (strong ? 0.8 : 0.4) * h * (1 - h); T.loose = 0.5 * (1 - h); return false; }
            T.at = [...to]; T.y = floor(...to); T.loose = 0;
            if (dead) return true;
            const r = (t - long - HOP - LIE) / RISE;
            if (r < 0 || T.stay) return false;
            const u = ease(Math.min(1, r));
            T.tip = whole - Math.PI / 2 * u; T.hip = hips * (LOW + (1 - LOW) * u);
            return r >= 1;
        },
        place(root, yaw) {
            turn.setFromAxisAngle(axis.set(across[0], 0, across[1]), T.tip); facing.setFromAxisAngle(UP, yaw);
            root.quaternion.copy(turn).multiply(facing);
            arm.set(0, hips, 0).applyQuaternion(root.quaternion);
            root.position.set(T.at[0] - arm.x, T.y + T.hip - arm.y, T.at[1] - arm.z);
        } };
    return T;
}

const LIMBS = [['UpperArmL', 1.5, 11, 0], ['UpperArmR', 1.5, 12.5, 2], ['ForearmL', 0.9, 14, 1], ['ForearmR', 0.9, 13, 3], ['ThighL', 1.0, 9.5, 0.7], ['ThighR', 1.0, 10.5, 3.6], ['ShinL', 0.8, 12, 1.9], ['ShinR', 0.8, 11, 4.4], ['Head', 0.45, 9, 0.4]];
const SIDEWAYS = new THREE.Vector3(1, 0, 0), bend = new THREE.Quaternion();
export function flail(bones, time, much, seed = 0) {
    if (much <= 0) return;
    for (const [name, wide, fast, at] of LIMBS) {
        const s = Math.sin(time * fast + at + seed * 1.7) * wide * much;
        bones[name]?.quaternion.multiply(bend.setFromAxisAngle(SIDEWAYS, name.startsWith('Shin') ? Math.abs(s) : s));
    }
}
// Hit, and not thrown: back from it, and up again. u: 0…1 of it gone by.
export function flinch(bones, u, much = 1) {
    if (u >= 1) return;
    const k = Math.sin(Math.min(1, u * 1.1) * Math.PI) * (1 - u * 0.5) * much;
    bones.Hips?.quaternion.multiply(bend.setFromAxisAngle(SIDEWAYS, -0.42 * k)); bones.Head?.quaternion.multiply(bend.setFromAxisAngle(SIDEWAYS, 0.5 * k));
    bones.UpperArmL?.quaternion.multiply(bend.setFromAxisAngle(SIDEWAYS, -0.8 * k)); bones.UpperArmR?.quaternion.multiply(bend.setFromAxisAngle(SIDEWAYS, -0.6 * k));
}
