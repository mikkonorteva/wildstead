// The scarecrow and the fog (gadgets.js, inventions.js), seen: in a fight as the fight has them, and wherever else one
// sets them up.
//
//   crowModel() → what draw.js draws · fogOf({ scene, bright }) → { put(x, y, z, reach), frame(seconds), gone }
//   const G = gadgetView({ scene, groundY, bright })      bright(): how light the day is, 0…1
//   G.sync(fight) · G.struck(id, down) · G.clear()        in a fight
import * as THREE from 'three';
import { kit, shade } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { GADGETS } from './gadgets.js';

const WOOD = 0x8a6a48, STRAW = 0xe0c46a, COAT = 0x8a7650;
export function crowModel() {
    const k = kit(['solid']);
    k.rod([0, 0, 0], [0, 1.25, 0], 0.045, WOOD); k.rod([-0.3, 0, 0.12], [0, 0.55, 0], 0.03, WOOD); k.rod([0.3, 0, 0.12], [0, 0.55, 0], 0.03, WOOD);
    k.box(-0.23, 0.66, -0.12, 0.23, 1.34, 0.12, COAT, { bevel: 0.05 }); k.box(-0.29, 0.5, -0.15, 0.29, 0.76, 0.15, shade(COAT, 0.85), { bevel: 0.05 });
    k.rod([-0.76, 1.24, 0], [0.76, 1.24, 0], 0.035, WOOD);
    for (const s of [-1, 1]) { k.rod([s * 0.2, 1.24, 0], [s * 0.64, 1.22, 0], 0.09, COAT); for (let i = -1; i < 2; i++) k.rod([s * 0.62, 1.22, i * 0.05], [s * 0.85, 1.14 + i * 0.06, i * 0.08], 0.017, STRAW, { n: 4 }); }
    k.lathe([[1.37, 0.1], [1.45, 0.18], [1.6, 0.19], [1.72, 0.12]], 0xd9c08a, { n: 9, end: true }); k.lathe([[1.66, 0.34], [1.69, 0.34], [1.72, 0.18], [1.9, 0.11]], 0x4f4032, { n: 9, start: true, end: true });
    for (const x of [-0.07, 0.07]) k.box(x - 0.022, 1.53, 0.17, x + 0.022, 1.575, 0.2, 0x2b2622); k.box(-0.06, 1.45, 0.17, 0.06, 1.47, 0.2, 0x2b2622);
    return k;
}
export function crowOf(scene, [x, y, z], yaw = 0) { const g = drawn(crowModel()).group; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.position.set(x, y, z); g.rotation.set(0, yaw, 0, 'YXZ'); scene.add(g); return g; }

let soft = null;
const softly = () => { if (!soft) { const e = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), c = e.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [u, a] of [[0, 0.85], [0.35, 0.6], [0.7, 0.2], [1, 0]]) g.addColorStop(u, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 64, 64); soft = new THREE.CanvasTexture(e); } return soft; };
export function fogOf({ scene, bright = () => 1 }, [x, y, z], reach) {
    const group = new THREE.Group(), puffs = []; group.position.set(x, y, z); scene.add(group);
    for (let i = 0; i < 34; i++) {
        const a = i * 2.4, r = reach * Math.sqrt((i + 0.5) / 34), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softly(), transparent: true, depthWrite: false, opacity: 0 }));
        s.position.set(Math.cos(a) * r, 0.45 + (i * 0.37 % 1) * 1.5, Math.sin(a) * r); s.userData = { a, r, y: s.position.y, size: 2 + (i * 0.61 % 1) * 1.2 }; group.add(s); puffs.push(s);
    }
    let age = 0, going = 0;
    return {
        group, end() { if (!going) going = 0.001; }, get over() { return going >= 1; },
        frame(seconds) {
            age += seconds; if (going) going = Math.min(1, going + seconds / 1.6);
            const out = Math.min(1, age / 0.7), open = 1 - (1 - out) ** 3, light = Math.max(0.12, Math.min(1, bright()));
            for (const s of puffs) { const u = s.userData, a = u.a + age * 0.06; s.position.set(Math.cos(a) * u.r * open, u.y * (0.4 + 0.6 * open) + Math.sin(age * 0.5 + u.a) * 0.08 + going * 1.2, Math.sin(a) * u.r * open); s.scale.setScalar(u.size * (0.4 + 0.6 * open) * (1 + going * 0.6)); s.material.opacity = 0.62 * open * (1 - going); s.material.color.setRGB(0.93 * light, 0.95 * light, 0.98 * light); }
            if (going >= 1) this.gone();
        },
        gone() { going = 1; scene.remove(group); for (const s of puffs) s.material.dispose(); },
    };
}

export function gadgetView({ scene, groundY, bright }) {
    const crows = new Map(), fogs = new Map(); let last = 0, asked = 0;
    const at = (c) => [c[0] + 0.5, groundY(c[0] + 0.5, c[1] + 0.5), c[1] + 0.5];
    function run(now) {   // (only while there is something of it to be seen)
        asked = 0; const seconds = Math.min(0.1, (now - last) / 1000); last = now;
        for (const [k, f] of fogs) { f.frame(seconds); if (f.over) fogs.delete(k); }
        for (const c of crows.values()) { c.fall = Math.min(1, c.fall + (c.down ? seconds * 2.6 : 0)); c.shaken = Math.max(0, c.shaken - seconds * 1.8); c.g.rotation.x = -1.45 * c.fall ** 2 + Math.sin(now / 38) * 0.22 * c.shaken; }
        if (fogs.size || crows.size) asked = requestAnimationFrame(run);
    }
    const go = () => { if (!asked) { last = performance.now(); asked = requestAnimationFrame(run); } };
    return {
        sync(fight) {
            const want = new Set((fight.fog ?? []).map(g => g.at.join()));
            for (const g of fight.fog ?? []) if (!fogs.has(g.at.join())) { fogs.set(g.at.join(), fogOf({ scene, bright }, at(g.at), GADGETS['inv.fog'].reach)); go(); }
            for (const [k, f] of fogs) if (!want.has(k)) f.end();
            for (const f of Object.values(fight.fighters)) if (f.decoy) {
                if (!crows.has(f.id)) { const foe = Object.values(fight.fighters).filter(o => o.side === 'them' && !o.down).sort((a, b) => Math.hypot(a.at[0] - f.at[0], a.at[1] - f.at[1]) - Math.hypot(b.at[0] - f.at[0], b.at[1] - f.at[1]))[0]; crows.set(f.id, { g: crowOf(scene, at(f.at), foe ? Math.atan2(foe.at[0] - f.at[0], foe.at[1] - f.at[1]) : 0), fall: 0, shaken: 0.8, down: false }); go(); }
                crows.get(f.id).down = f.down;
            }
        },
        struck(id, down) { const c = crows.get(id); if (c) { c.shaken = 1; if (down) c.down = true; } },
        clear() { for (const c of crows.values()) scene.remove(c.g); crows.clear(); for (const f of fogs.values()) f.gone(); fogs.clear(); },
        debug: { crows, fogs },
    };
}
