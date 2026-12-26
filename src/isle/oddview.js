// The odd things of the home island (odd.js) that are to be seen: wet feet's prints round one's house in the morning,
// a light out on the water after dark, and somebody some way off who is dressed exactly as one is.
//
//   const odd = oddView({ scene, groundAt, shoreOf, free, seen, personOf })
//       free(x, z, from): whether one can stand there · seen([x, y, z]): whether it is on the screen · personOf(): somebody who looks as oneself — or null
//   odd.frame(seconds, { me: [x, z] | null, hour, house: outline | null, others: [[x, z], …], out })   out: one is out of doors, and nothing else is going on
import * as THREE from 'three';
import { isOdd, printsRound, ASKED } from './odd.js';

const LIGHT = [-32, 1.6, 98], NEAR = 42, BACK = 70;
const FIGURE = { from: 23, to: 33, shy: 13, pace: 2.6, stays: 50, most: 3, wait: [45, 150] };
const drawnOn = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export function oddView({ scene, groundAt, shoreOf, free, seen, personOf }) {
    // the prints of shoes: a sole and a heel
    let prints = null, printsOf = '', trodden = [];   // trodden: the cells they go over, where the grass is walked down ('x,z')
    function layPrints(house) {
        const key = house ? JSON.stringify(house) : '';
        if (key === printsOf) return;
        printsOf = key; trodden = [];
        if (prints) { scene.remove(prints); prints.geometry.dispose(); prints.material.map.dispose(); prints.material.dispose(); prints = null; }
        const steps = house ? printsRound(house, shoreOf) : [];
        if (!steps.length) return;
        const map = drawnOn(32, 64, g => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(16, 22, 10, 18, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(16, 53, 8, 9, 0, 0, 7); g.fill(); });
        prints = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.15, 0.36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, color: 0x2b2a22, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), steps.length);
        const o = new THREE.Object3D();
        steps.forEach((s, i) => { o.position.set(s.x, groundAt(s.x, s.z) + 0.04, s.z); o.rotation.y = s.yaw + Math.PI; o.updateMatrix(); prints.setMatrixAt(i, o.matrix); });
        prints.frustumCulled = false; prints.renderOrder = 2;
        trodden = [...new Set(steps.map(s => Math.floor(s.x) + ',' + Math.floor(s.z)))];
        scene.add(prints);
    }
    // the light: a lamp, its glow, and what of it lies on the water
    const glow = drawnOn(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,226,170,1)'); r.addColorStop(0.25, 'rgba(255,200,120,.45)'); r.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
    const shine = { map: glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false };
    const light = new THREE.Group(), halo = new THREE.Sprite(new THREE.SpriteMaterial(shine)), wake = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 15).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial(shine));
    halo.scale.setScalar(5); wake.position.set(0, 0.12 - LIGHT[1], -6);
    light.add(halo, wake); light.position.set(...LIGHT); light.visible = false; scene.add(light);
    let lit = 0, shy = false;
    function lightFrame(seconds, me, hour) {
        const on = isOdd('light') && (hour >= 19.5 || hour < 5), far = me ? Math.hypot(me[0] - LIGHT[0], me[1] - LIGHT[2]) : Infinity;
        shy = on && (far < NEAR || (shy && far < BACK));   // (come near the water's end, and it goes out — till one has gone away again)
        lit += ((on && !shy ? 1 : 0) - lit) * Math.min(1, seconds * (shy ? 6 : 0.6));
        light.visible = lit > 0.01;
        halo.material.opacity = lit; wake.material.opacity = lit * 0.45;
    }
    // the one dressed as oneself: stands some way off, turned to one; walks off if one comes near; is not there when one looks again
    let who = null, times = 0, wait = ASKED ? 4 : FIGURE.wait[0];
    const gone = () => { scene.remove(who.person.root); who.person.dispose(); who = null; wait = FIGURE.wait[0] + Math.random() * (FIGURE.wait[1] - FIGURE.wait[0]); };
    const isSeen = (at) => { const y = groundAt(at[0], at[1]); return seen([at[0], y + 1.6, at[1]]) || seen([at[0], y, at[1]]); };
    function placeFor(me, others) {
        for (let n = 0; n < 24; n++) {
            const a = Math.random() * Math.PI * 2, r = FIGURE.from + Math.random() * (FIGURE.to - FIGURE.from), at = [me[0] + Math.cos(a) * r, me[1] + Math.sin(a) * r];
            if (shoreOf(at[0], at[1]) > 1.2 && free(at[0], at[1], null) && !isSeen(at) && !others.some(o => Math.hypot(o[0] - at[0], o[1] - at[1]) < 12)) return at;
        }
        return null;
    }
    function figureFrame(seconds, me, others, out) {
        const on = isOdd('figure') && out && !!me;
        if (!who) {
            if (!on || times >= FIGURE.most || (wait -= seconds) > 0) return;
            const at = placeFor(me, others), person = at && personOf();
            if (!person) { wait = 5; return; }
            who = { person, at, age: 0, met: false, away: 0, leaves: false, stuck: 0 }; times++;
            scene.add(person.root);
        }
        if (!on) { gone(); return; }
        const dx = me[0] - who.at[0], dz = me[1] - who.at[1], far = Math.hypot(dx, dz) || 1, now = isSeen(who.at);
        who.age += seconds; who.met ||= now; who.away = now ? 0 : who.away + seconds;
        if (who.away > 0.6 && (who.met || who.age > FIGURE.stays)) { gone(); return; }
        who.leaves ||= far < FIGURE.shy;
        let yaw = Math.atan2(-dx, -dz), pace = 0;
        if (who.leaves) {
            const to = [who.at[0] - dx / far * FIGURE.pace * seconds, who.at[1] - dz / far * FIGURE.pace * seconds];
            yaw += Math.PI;
            if (free(to[0], to[1], who.at)) { who.at = to; pace = FIGURE.pace; who.stuck = 0; } else if ((who.stuck += seconds) > 1.5) { gone(); return; }   // (nowhere further to go)
        }
        who.person.root.position.set(who.at[0], groundAt(who.at[0], who.at[1]), who.at[1]); who.person.root.rotation.y = yaw;
        who.person.move(pace ? 'Walk' : 'Idle', { speed: pace }); who.person.update(seconds);
    }
    return {
        frame(seconds, { me, hour, house, others = [], out = true }) {
            layPrints(isOdd('prints') && (ASKED || (hour >= 5 && hour < 14)) ? house : null);
            lightFrame(seconds, me, hour);
            figureFrame(seconds, me, others, out);
        },
        trodden: () => trodden,
        now: () => ({ prints: prints?.count ?? 0, light: lit, figure: who && { at: who.at, leaves: who.leaves, met: who.met } }),
    };
}
