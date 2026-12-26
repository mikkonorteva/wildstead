// Orrery's machines down in the Deep (deep.js machines; combat.js FOES drone and turret): asleep while a floor has no
// power — a drone on its pad, its rotors still; a sentry gun on its wall, its barrel hung down — and awake when it
// comes back: the drones lift off and go about the rooms, the guns sweep them. What they notice they come for (a
// drone, by the ways, as the Hollow do: hollows.js) or turn on (a gun, if it can see one), and then it is a fight
// (fight.js) — the same one, with the same calls, as for the Hollow (haunt.js): main.js keeps both in one horde.
// Flat colours, edges bevelled; lamps that are lit or not, nothing soft (Mikko: "ei softia muhjua").
//
//   const m = machinery({ scene, list, floorY, free, sees, heard, met })
//       list: [{ id, kind, at: [x, z], face: [dx, dz] }] in the world; floorY: the floor's height
//       free(x, z): whether a drone may be there; sees(from [x, z], to [x, z], far): nothing in the way, and near enough
//   m.update(seconds, { powered, prey: [x, z] | null, way, far })
//   — and what haunt.js answers: all · around · where · kindOf · hold · put · go · face · strike · hurt · fall · free · calm · near · dispose
import * as THREE from 'three';
import { bevelBox } from './bevel.js';
import { HOLLOW, hollowOf, stepHollow, calm as calmed, fell } from './hollows.js';
import { FOES } from './combat.js';

const C = { metal: 0x3d454b, metal2: 0x2a3034, steel: 0x66727c, ochre: 0xc9a227, black: 0x141618, off: 0x1a1f23, cyan: 0x7ff0ff, red: 0xff3b2e, flash: 0xffc46b };
const HOVER = 1.45, SEE = 9, LOCK = 0.7, WAKE = 1.6, BOOT = 3;   // a drone's height up, metres; how far a gun sees; how long it holds one in its sights before it is a fight; how long lifting off takes; how long after the power comes back before they are awake, seconds (one has time to get out of the way)
const wait = (seconds) => new Promise(done => setTimeout(done, seconds * 1000));

export function machinery({ scene, list, floorY, free, sees, heard = null, met = () => {} }) {
    const group = new THREE.Group(), geos = [], mats = [];
    scene.add(group);
    const lit = (c) => { const m = new THREE.MeshLambertMaterial({ color: c, flatShading: true }); mats.push(m); return m; };
    const glow = (c) => { const m = new THREE.MeshBasicMaterial({ color: c, toneMapped: false }); mats.push(m); return m; };
    const M = { metal: lit(C.metal), metal2: lit(C.metal2), steel: lit(C.steel), ochre: lit(C.ochre), black: lit(C.black), off: lit(C.off), cyan: glow(C.cyan), red: glow(C.red), flash: glow(C.flash), white: glow(0xffffff) };
    const cyl = (r, h, n = 10) => { const g = new THREE.CylinderGeometry(r, r, h, n); geos.push(g); return g; };
    const put = (to, geo, m, x, y, z, shadow = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = shadow; to.add(o); return o; };
    const box = (w, h, d) => bevelBox(w, h, d);

    // ---- a drone: a flat body on four arms, a rotor at the end of each, an eye in its front, a welder hung under it;
    // its pad on the floor, striped at two edges, its ring lit while the power is on
    function droneOf(m) {
        const pad = new THREE.Group(); pad.position.set(m.at[0], floorY, m.at[1]); group.add(pad);
        put(pad, box(0.82, 0.04, 0.82), M.metal2, 0, 0.02, 0);
        for (let i = 0; i < 5; i++) for (const s of [-1, 1]) put(pad, box(0.13, 0.012, 0.06), i % 2 ? M.black : M.ochre, -0.3 + i * 0.15, 0.046, s * 0.37, false);
        const ring = [put(pad, box(0.5, 0.01, 0.03), M.off, 0, 0.047, 0.16, false), put(pad, box(0.5, 0.01, 0.03), M.off, 0, 0.047, -0.16, false), put(pad, box(0.03, 0.01, 0.3), M.off, 0.25, 0.047, 0, false), put(pad, box(0.03, 0.01, 0.3), M.off, -0.25, 0.047, 0, false)];
        const body = new THREE.Group(); group.add(body);
        put(body, box(0.44, 0.13, 0.44), M.metal, 0, 0, 0);
        put(body, box(0.26, 0.06, 0.26), M.steel, 0, 0.09, 0);
        put(body, box(0.3, 0.05, 0.04), M.ochre, 0, 0, 0.222, false);
        const rotors = [];
        for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
            const arm = put(body, box(0.36, 0.035, 0.05), M.metal2, sx * 0.2, 0.03, sz * 0.2); arm.rotation.y = Math.atan2(sz, sx) * -1;
            put(body, cyl(0.03, 0.07, 8), M.steel, sx * 0.34, 0.06, sz * 0.34);
            const rotor = new THREE.Group(); rotor.position.set(sx * 0.34, 0.1, sz * 0.34); body.add(rotor);
            put(rotor, box(0.32, 0.01, 0.035), M.black, 0, 0, 0, false); put(rotor, box(0.035, 0.01, 0.32), M.black, 0, 0, 0, false);
            rotors.push(rotor);
        }
        for (const s of [-1, 1]) put(body, box(0.035, 0.035, 0.38), M.metal2, s * 0.14, -0.1, 0);
        const eye = put(body, box(0.13, 0.05, 0.03), M.off, 0, 0.01, 0.235, false);
        put(body, box(0.03, 0.16, 0.03), M.steel, 0, -0.13, 0.16);
        const tip = put(body, box(0.05, 0.05, 0.05), M.off, 0, -0.22, 0.16, false);
        const h = hollowOf({ id: m.id, home: m.at, seed: Math.floor(m.at[0] * 131 + m.at[1] * 17) });
        return { ...m, h, pad, ring, body, rotors, eye, tip, lift: 0, hit: 0, spin: 0 };
    }
    // ---- a sentry gun: a plate on the wall, an arm out of it, a yoke that turns and a housing that tips; its barrel,
    // the box of what it fires on its side, its eye over the barrel
    function turretOf(m) {
        const mount = new THREE.Group(); mount.position.set(m.at[0] - m.face[0] * 0.5, floorY + 2.3, m.at[1] - m.face[1] * 0.5); mount.rotation.y = Math.atan2(m.face[0], m.face[1]); group.add(mount);
        put(mount, box(0.46, 0.46, 0.06), M.metal2, 0, 0, 0.03);
        for (let i = 0; i < 4; i++) put(mount, box(0.09, 0.05, 0.02), i % 2 ? M.black : M.ochre, -0.15 + i * 0.1, -0.2, 0.065, false);
        put(mount, box(0.09, 0.09, 0.3), M.steel, 0, 0, 0.2);
        const yaw = new THREE.Group(); yaw.position.set(0, 0, 0.38); mount.add(yaw);
        put(yaw, box(0.36, 0.06, 0.12), M.metal2, 0, 0.13, 0); for (const s of [-1, 1]) put(yaw, box(0.05, 0.2, 0.1), M.metal2, s * 0.18, 0.04, 0);
        const tip = new THREE.Group(); yaw.add(tip);
        put(tip, box(0.28, 0.2, 0.4), M.metal, 0, 0, 0.06);
        put(tip, box(0.1, 0.13, 0.2), M.metal2, 0.19, 0, 0.02);
        const barrel = put(tip, cyl(0.035, 0.36, 8), M.steel, 0, -0.02, 0.42); barrel.rotation.x = Math.PI / 2;
        put(tip, cyl(0.05, 0.06, 8), M.metal2, 0, -0.02, 0.58).rotation.x = Math.PI / 2;
        const eye = put(tip, box(0.16, 0.06, 0.03), M.off, 0, 0.07, 0.272, false);
        const muzzle = put(tip, box(0.13, 0.13, 0.13), M.flash, 0, -0.02, 0.66, false); muzzle.visible = false;
        return { ...m, mount, yaw, tip, eye, muzzle, wake: 0, lock: 0, calm: 0, down: false, held: false, look: null, flashT: 0 };
    }
    const all = list.map(m => (m.kind === 'drone' ? droneOf(m) : turretOf(m)));
    const one = (id) => all.find(o => o.id === id) ?? null;
    const isDown = (o) => (o.kind === 'drone' ? o.h.down : o.down);
    const placeOf = (o) => (o.kind === 'drone' ? o.h.at : o.at);
    let time = 0, powered = false;

    // the turn of a gun toward a place in the world: its yoke about the wall's plumb line, its housing up or down
    function aimAt(o, at, seconds, y = floorY + 1.2) {
        const dx = at[0] - o.mount.position.x, dz = at[1] - o.mount.position.z, a = Math.atan2(dx, dz) - o.mount.rotation.y;
        const want = Math.atan2(Math.sin(a), Math.cos(a)), dist = Math.hypot(dx, dz), pitch = Math.atan2(o.mount.position.y - y, dist);
        o.yaw.rotation.y += (Math.max(-1.3, Math.min(1.3, want)) - o.yaw.rotation.y) * Math.min(1, seconds * 6);
        o.tip.rotation.x += (pitch - o.tip.rotation.x) * Math.min(1, seconds * 6);
    }
    let booted = 0;   // seconds since the power came back (each wakes a little after the last)
    function update(seconds, { powered: power = false, prey = null, way = null, far = null }) {
        time += seconds; booted = power ? booted + seconds : 0; powered = power;
        const reached = [];
        for (const [i, o] of all.entries()) {
            const on = power && (booted > BOOT + i * 0.4 || o.held), booting = power && !on;
            if (o.kind === 'drone') {
                const down = o.h.down, awake = on && !down;
                for (const r of o.ring) r.material = on ? M.cyan : M.off;
                o.lift += ((awake ? 1 : 0) - o.lift) * Math.min(1, seconds / WAKE * 3);
                o.spin += seconds * (awake ? 38 : 0) * Math.min(1, o.lift * 2);
                for (const [i, r] of o.rotors.entries()) r.rotation.y = o.spin * (i % 2 ? 1 : -1);
                if (o.walk) stride(o, seconds);
                else if (awake && !o.held && o.lift > 0.9 && stepHollow(o.h, seconds, { prey, free, way, far }) === 'met') reached.push(o.id);
                const y = down ? floorY + 0.12 : floorY + 0.12 + (HOVER - 0.12 + Math.sin(time * 2.2 + o.h.seed) * 0.05) * o.lift;
                o.body.position.set(o.h.at[0], o.body.position.y ? o.body.position.y + (y - o.body.position.y) * Math.min(1, seconds * (down ? 5 : 3)) : y, o.h.at[1]);
                o.body.rotation.y = o.h.yaw;
                o.body.rotation.z = down ? 0.35 : Math.sin(time * 1.7 + o.h.seed) * 0.03; o.body.rotation.x = down ? 0.2 : Math.min(0.25, o.h.speed * 0.06);
                o.eye.material = down ? M.off : booting ? (Math.sin(time * 9 + i) > 0 ? M.flash : M.off) : !on ? M.off : o.h.state === 'hunt' || o.held ? M.red : M.cyan;
                o.hit = Math.max(0, o.hit - seconds); o.tip.material = o.hit > 0 ? M.flash : M.off;
            } else {
                o.calm = Math.max(0, o.calm - seconds);
                const awake = on && !o.down;
                o.wake += ((awake ? 1 : 0) - o.wake) * Math.min(1, seconds * 1.5);
                o.flashT = Math.max(0, o.flashT - seconds); o.muzzle.visible = o.flashT > 0;
                if (o.down) { o.tip.rotation.x += (1.0 - o.tip.rotation.x) * Math.min(1, seconds * 4); o.eye.material = M.off; continue; }
                if (!awake) { o.tip.rotation.x += (0.9 - o.tip.rotation.x) * Math.min(1, seconds * 2); o.yaw.rotation.y *= 1 - Math.min(1, seconds * 2); o.eye.material = booting && Math.sin(time * 9 + i) > 0 ? M.flash : M.off; continue; }
                if (o.held) { if (o.look) aimAt(o, o.look, seconds); o.eye.material = M.red; continue; }
                const seen = prey && !o.calm && o.wake > 0.8 && sees(o.at, prey, SEE);
                if (seen) { aimAt(o, prey, seconds); o.lock += seconds; o.eye.material = Math.sin(time * 18) > 0 ? M.red : M.off; if (o.lock > LOCK) { o.lock = 0; reached.push(o.id); } }
                else { o.lock = 0; o.yaw.rotation.y = Math.sin(time * 0.7 + o.at[0]) * 0.9 * o.wake; o.tip.rotation.x += (0.15 - o.tip.rotation.x) * Math.min(1, seconds * 2); o.eye.material = M.cyan; }
            }
        }
        if (reached.length) met(reached);
    }
    // in a fight: a drone flies the places it was told, at its pace (a gun goes nowhere)
    function stride(o, seconds) {
        const h = o.h, w = o.walk;
        let left = w.pace * seconds;
        while (left > 0 && w.steps.length) {
            const to = w.steps[0], dx = to[0] - h.at[0], dz = to[1] - h.at[1], d = Math.hypot(dx, dz);
            if (d > 1e-3) h.yaw = Math.atan2(dx, dz);
            if (d <= left) { h.at = [to[0], to[1]]; left -= d; w.steps.shift(); } else { h.at = [h.at[0] + dx / d * left, h.at[1] + dz / d * left]; left = 0; }
        }
        h.speed = w.pace;
        if (!w.steps.length) { o.walk = null; h.speed = 0; w.done(); }
    }
    const stopWalk = (o) => { const w = o.walk; o.walk = null; w?.done(); };   // (a flight cut short is over: whoever waits on it is told)
    const nameOf = (o) => FOES[o.kind].name + (powered ? '' : o.kind === 'drone' ? ', asleep on its pad' : ', its barrel hung down');

    return {
        group, update,
        all: () => all.filter(o => !isDown(o)).map(o => o.kind === 'drone'
            ? { id: o.id, name: nameOf(o), at: [o.h.at[0], o.body.position.y - 0.2, o.h.at[1]], r: 0.35, h: 0.45, yaw: o.h.yaw, state: o.h.state }
            : { id: o.id, name: nameOf(o), at: [o.mount.position.x + Math.sin(o.mount.rotation.y) * 0.4, floorY + 2.08, o.mount.position.z + Math.cos(o.mount.rotation.y) * 0.4], r: 0.3, h: 0.44, yaw: o.mount.rotation.y, state: 'gun' }),
        // those that would join a fight: awake ones only (asleep, they take no part — till one wakes them with a shot)
        around: (at, far) => (powered ? all.filter(o => !isDown(o) && Math.hypot(placeOf(o)[0] - at[0], placeOf(o)[1] - at[1]) <= far).map(o => o.id) : []),
        where: (id) => { const o = one(id); return o ? [...placeOf(o)] : null; },
        standing: (id) => { const o = one(id); return !!o && !isDown(o); },
        kindOf: (id) => one(id)?.kind ?? null,
        hold(ids) { for (const id of ids) { const o = one(id); if (!o) continue; o.held = true; if (o.kind === 'drone') { o.h.speed = 0; o.h.state = 'idle'; o.lift = 1; } } },
        put(id, at) { const o = one(id); if (o?.kind === 'drone') o.h.at = [at[0], at[1]]; },
        go(id, steps, pace = HOLLOW.lurch) { const o = one(id); return o?.kind === 'drone' && steps.length ? new Promise(done => { o.walk = { steps: steps.map(s => [...s]), pace: Math.max(pace, 2.4), done }; }) : Promise.resolve(); },
        face(id, at) { const o = one(id); if (!o) return; if (o.kind === 'drone') o.h.yaw = Math.atan2(at[0] - o.h.at[0], at[1] - o.h.at[1]); else { o.look = [at[0], at[1]]; } },
        async strike(id) {
            const o = one(id);
            if (!o) return wait(0.3);
            if (o.kind === 'drone') { o.hit = 0.25; heard?.cue('drone_weld', [o.h?.at?.[0] ?? 0, 0, o.h?.at?.[1] ?? 0]); return wait(0.35); }
            for (let i = 0; i < 3; i++) setTimeout(() => { o.flashT = 0.05; }, i * 90);
            heard?.fire('smg', [o.mount.position.x, o.mount.position.y, o.mount.position.z]);
            return wait(0.4);
        },
        hurt(id) { const o = one(id); if (!o) return; heard?.cue('clunk'); const eye = o.eye; eye.material = M.white; },
        fall(id) { const o = one(id); if (!o || isDown(o)) return; if (o.kind === 'drone') { fell(o.h, performance.now()); stopWalk(o); } else o.down = true; o.held = false; heard?.cue('crash'); },
        free(ids, calm = 0) { for (const id of ids) { const o = one(id); if (!o) continue; o.held = false; stopWalk(o); o.look = null; if (calm) { if (o.kind === 'drone') calmed(o.h, calm); else o.calm = calm; } } },
        calm(far, seconds) { for (const o of all) { if (o.kind === 'drone') calmed(o.h, seconds); else o.calm = Math.max(o.calm, seconds); } },
        near: () => all.find(o => !isDown(o)) ?? null,
        dispose() { for (const o of all) stopWalk(o); scene.remove(group); for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); },
    };
}
