// The lamps of the place: every small light there is — a fire's, a street lamp's, a shot's, the one over a trophy —
// and the few real ones that are lent to them. A light more or less in the scene makes three work out every lit
// material again, and the picture stands still meanwhile (Mikko 28.12.2026: "jumituksia tulee aina kun läpäisee").
// So the scene has the same number of lights always (REAL), and nothing else may add one of its own:
//
//   const l = lamp(0xffd894, 20, 14, 1.4)   as new THREE.PointLight(colour, intensity, reach, decay): put it into a
//                                           group, move it, dim it. Out when it, or what it is in, is not to be seen
//   l.always = true                         (one that is never to go without)
//   const lamps = lampsIn(scene)            once
//   lamps.frame([x, y, z])                  each frame, just before drawing: the ones that matter most from there are lit
import * as THREE from 'three';

export const REAL = 8;
const all = new Set();

class Lamp extends THREE.Object3D {
    constructor(colour, power, reach, decay) { super(); this.isLamp = true; this.color = new THREE.Color(colour); this.intensity = power; this.distance = reach; this.decay = decay; this.always = false; all.add(this); }
    dispose() { all.delete(this); }   // (done with for good)
}
export const lamp = (colour = 0xffffff, power = 1, reach = 0, decay = 2) => new Lamp(colour, power, reach, decay);

// Whether it is in the scene, and nothing it stands in is hidden.
function shows(l, scene) { for (let o = l; o; o = o.parent) { if (!o.visible) return false; if (o === scene) return true; } return false; }
// How much it matters from so far: its strength, less the further off.
export const worth = (l, far) => (l.always ? Infinity : l.intensity / (1 + far * far));

export function lampsIn(scene) {
    const real = Array.from({ length: REAL }, () => { const l = new THREE.PointLight(0xffffff, 0, 1, 2); scene.add(l); return l; }), at = new THREE.Vector3();
    return {
        frame([x, y, z]) {
            const lit = [];
            for (const l of all) {
                if (!(l.intensity > 0) || !shows(l, scene)) continue;
                l.updateWorldMatrix(true, false); at.setFromMatrixPosition(l.matrixWorld);
                lit.push({ l, x: at.x, y: at.y, z: at.z, worth: worth(l, Math.hypot(at.x - x, at.y - y, at.z - z)) });
            }
            if (lit.length > REAL) lit.sort((a, b) => (b.worth === a.worth ? 0 : b.worth - a.worth));
            real.forEach((r, i) => {
                const s = lit[i]; if (!s) { r.intensity = 0; return; }
                r.position.set(s.x, s.y, s.z); r.color.copy(s.l.color); r.intensity = s.l.intensity; r.distance = s.l.distance; r.decay = s.l.decay;
            });
        },
        lit: () => real.filter(r => r.intensity > 0).length,
    };
}
