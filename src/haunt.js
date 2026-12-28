// The Hollow of the country (hollows.js), in it: each where it keeps, standing about or wandering, drawn (models/
// hollow.js) while one is near enough to see it — and coming for one who is noticed. When one of them gets to its
// prey, `met` is told (main.js: the fight is on, fight.js), and those in the fight are then moved by the fight, not
// by themselves.
//
//   const horde = haunt({ scene, homes, groundAt, free, met })     homes: hollows.js hollowHomes
//   horde.update(seconds, { centre: [x, z], prey: [x, z] | null, night })   each frame
//       shared (keeper.js) — the keeper: centres: everyone's [x, z] (alive near any of them), prey: (h) → the nearest of them, or null;
//       everyone else: follow: Map id → { at, yaw, speed, state, down } (what the keeper last said: they go where it says)
//   horde.snapshot(centres) → [[id, x, z, yaw, speed, state, down]] — what the keeper says of those near anyone
//   horde.all()            → those in sight and up: [{ id, name, at: [x, y, z], r, h }] (to point at)
//   horde.around(at, far)  → the ids of those up within so far of [x, z]
//   horde.where(id)        → [x, z]
//   — for a fight —
//   horde.hold(ids)        those are in a fight: they do nothing of themselves until let go
//   horde.put(id, at)      it stands at [x, z]
//   horde.go(id, steps, pace) → a promise: it has walked through those places [[x, z], …]
//   horde.face(id, at) · horde.strike(id) → a promise: the blow has landed · horde.hurt(id) · horde.fall(id)
//   horde.fling(id, [x, z], { high, long, hole }) → a promise: thrown there through the air, it has come down (hole: down it, and gone)
//   horde.free(ids, calm)  the fight is over: those still up are on their own again, and let one be for so many seconds
//   horde.near()           → the nearest of them to where one last was, for a test
import * as THREE from 'three';
import { HOLLOW, GREAT, GONE, hollowOf, stepHollow, calm as calmed, fell, risen } from './hollows.js';
import { whenHollows, hollowRig } from './models/hollow.js';
import { tumbleOf } from './tumble.js';
import { folkRig, folkReady } from './models/folkrig.js';
import { FOES } from './combat.js';

const SEEN = 130, LIVE = 170;   // how far off one is drawn, and lives at all, metres

export function haunt({ scene, homes, groundAt, free, met = () => {}, sound = () => {} }) {   // sound(id, at): heard (soundfiles.js)
    const group = new THREE.Group(), all = homes.map(h => ({ h: hollowOf(h), rig: null, y: null, held: false, waits: !!h.waits, later: !!h.later, comes: !!h.later, look: h.look ?? null, veiled: false, face: h.yaw ?? null, walk: null, fling: null, over: null, lift: 0 }));
    scene.add(group);
    const folk = (h) => !!FOES[h.kind]?.people;
    for (const o of all) if (o.face !== null) o.h.yaw = o.face;
    let ready = false, centre = [0, 0];
    whenHollows(() => { ready = true; });
    const one = (id) => all.find(o => o.h.id === id) ?? null;

    function update(seconds, { centre: c, centres = null, prey = null, night = false, way = null, far = null, follow = null }) {
        centre = c;
        const now = performance.now(), reached = [], near = centres?.length ? centres : [c];
        for (const o of all) {
            const { h } = o, off = Math.min(...near.map(p => Math.hypot(h.at[0] - p[0], h.at[1] - p[1])));
            if (off > LIVE) { if (o.rig) o.rig.root.visible = false; continue; }
            if (follow && !o.walk && !o.held) {   // (not one's own to move: where the keeper says it is)
                const r = follow.get(h.id);
                if (r) {
                    if (r.down && !h.down) { fell(h, now); o.rig?.once('Die'); }
                    else if (!r.down && h.down) { Object.assign(h, { down: false, state: 'idle' }); o.rig?.rise(); o.y = null; }
                    const k = Math.min(1, seconds * 8);
                    h.at = [h.at[0] + (r.at[0] - h.at[0]) * k, h.at[1] + (r.at[1] - h.at[1]) * k]; h.yaw = r.yaw; h.speed = r.down ? 0 : r.speed; h.state = r.down ? 'down' : r.state;
                }
            }
            if (h.down) {
                if (!follow && risen(h, now)) { o.rig?.rise(); o.y = null; }
                else if ((now - h.fellAt) / 1000 > GONE) { if (o.rig) o.rig.root.visible = false; continue; }
            }
            if (o.over) tumbling(o, seconds);
            else if (o.fling) flying(o, seconds);
            else if (o.walk) stride(o, seconds);
            else if (!o.held && !o.waits && !follow && stepHollow(h, seconds, { prey: typeof prey === 'function' ? prey(h) : prey, night, free, way, far }) === 'met') reached.push(h.id);
            if (off > SEEN || o.later || o.veiled || !(folk(h) ? folkReady() : ready)) { if (o.rig) o.rig.root.visible = false; continue; }
            if (!o.rig) { o.rig = folk(h) ? folkRig(h.seed, h.kind, o.look) : hollowRig(h.seed, h.big); group.add(o.rig.root); if (h.down) o.rig.lie(); }
            const at3 = [h.at[0], o.y ?? 0, h.at[1]];
            if (folk(h)) { /* (they make no such noises) */ }
            else if (h.state === 'hunt' && !o.roared) { o.roared = true; if (h.big) o.rig.once('Roar'); sound(h.big ? 'great_roar' : 'hollow_notice', at3); }   // (it sees one: a snarl — a big one roars)
            else if (h.state !== 'hunt') o.roared = false;
            if (!h.down && off < 45 && !folk(h)) {
                o.groan = (o.groan ?? 4 + (h.seed % 13)) - seconds;
                if (o.groan <= 0) { o.groan = 9 + Math.random() * 16; if (!h.big) sound('hollow_idle', at3); }
                if (h.big && h.speed > 0.4) { o.stomp = (o.stomp ?? 0) - seconds; if (o.stomp <= 0) { o.stomp = h.speed > 2 ? 0.45 : 0.8; sound('great_stomp', at3); } }
            }
            const ground = groundAt(h.at[0], h.at[1]);
            o.y = o.y === null ? ground : o.y + (ground - o.y) * Math.min(1, seconds * 12);
            o.rig.root.visible = true;
            o.rig.root.position.set(h.at[0], o.y + o.lift, h.at[1]);
            o.rig.root.rotation.set(o.fling ? -o.fling.tip : 0, h.yaw, 0, 'YXZ');
            if (o.over) o.over.place(o.rig.root, h.yaw);
            if (!h.down) {
                const N = h.big ? GREAT : HOLLOW;
                if (h.speed > (h.big ? 2.2 : 1.6)) o.rig.play('Lurch', { rate: Math.max(0.6, h.speed / (h.big ? 3.7 : N.lurch)) });
                else if (h.speed > 0.05) o.rig.play('Shamble', { rate: Math.max(0.5, Math.min(1.6, h.speed / (h.big ? 1.2 : N.shamble))) });
                else o.rig.play('Idle');
            }
            o.rig.update(seconds);
        }
        if (reached.length) met(reached);
    }
    // In a fight: along the places it was told to walk through, at its pace.
    function stride(o, seconds) {
        const { h } = o, w = o.walk;
        let left = w.pace * seconds;
        while (left > 0 && w.steps.length) {
            const to = w.steps[0], dx = to[0] - h.at[0], dz = to[1] - h.at[1], far = Math.hypot(dx, dz);
            if (far > 1e-3) h.yaw = Math.atan2(dx, dz);
            if (far <= left) { h.at = [to[0], to[1]]; left -= far; w.steps.shift(); } else { h.at = [h.at[0] + dx / far * left, h.at[1] + dz / far * left]; left = 0; }
        }
        h.speed = w.pace;
        if (!w.steps.length) { o.walk = null; h.speed = 0; w.done(); }
    }
    // Thrown (stage.js): through the air to where it comes down, tipped over backwards on the way — or down a hole, and gone.
    function flying(o, seconds) {
        const f = o.fling, h = o.h;
        f.t += seconds;
        const u = Math.min(1, f.t / f.long);
        h.at = [f.from[0] + (f.to[0] - f.from[0]) * u, f.from[1] + (f.to[1] - f.from[1]) * u];
        o.lift = 4 * f.high * u * (1 - u); f.tip = Math.sin(u * Math.PI) * 0.95; h.speed = 0;
        if (u < 1) return;
        if (f.hole && f.t < f.long + 0.7) { const s = f.t - f.long; o.lift = -9 * s * s; f.tip = -s * 2; if (!f.landed) { f.landed = true; f.done(); } return; }
        if (f.hole) { h.fellAt = performance.now() - (GONE + 1) * 1000; o.lift = 0; o.rig.root.visible = false; }   // (nothing of it lies there)
        o.lift = 0; o.fling = null; f.done();
    }
    // …or heels over head, and lies there, and gets up if it can (tumble.js)
    function tumbling(o, seconds) {
        const t = o.over, h = o.h, was = t.landed, over = t.step(seconds);
        h.at = [...t.at]; h.speed = 0; o.y = t.y; o.lift = 0; o.rig?.loosen(t.loose);
        if (t.landed && !was) o.landed?.();
        if (over) { o.over = null; o.rig?.loosen(0); }
    }
    const settle = (o) => { if (!o.over) return; o.landed?.(); o.h.at = [...o.goes]; o.over = null; o.rig?.loosen(0); };   // (told to go somewhere before it is up)
    const wait = (seconds) => new Promise(done => setTimeout(done, seconds * 1000));
    const stopWalk = (o) => { const w = o.walk; o.walk = null; w?.done(); };   // (a walk cut short is over: whoever waits on it is told)

    return {
        group, update, count: all.length, dispose() { for (const o of all) stopWalk(o); scene.remove(group); },
        snapshot: (centres) => all.filter(o => centres.some(p => Math.hypot(o.h.at[0] - p[0], o.h.at[1] - p[1]) < LIVE)).map(({ h }) => [h.id, Math.round(h.at[0] * 100) / 100, Math.round(h.at[1] * 100) / 100, Math.round(h.yaw * 100) / 100, Math.round(h.speed * 100) / 100, h.state, h.down ? 1 : 0]),
        all: () => all.filter(o => o.rig?.root.visible && !o.h.down).map(({ h, rig, y }) => ({ id: h.id, name: folk(h) ? FOES[h.kind].name : h.big ? GREAT.name : HOLLOW.name, at: [h.at[0], y ?? 0, h.at[1]], r: h.big ? 0.9 : 0.5, h: rig.high, yaw: h.yaw, state: h.state, big: !!h.big })),
        kindOf: (id) => { const h = one(id)?.h; return h && folk(h) ? h.kind : h?.big ? 'great' : 'hollow'; },
        yield(id) { const o = one(id); if (!o || o.h.down) return; stopWalk(o); o.gave = true; o.h.speed = 0; o.rig?.yield?.(); },   // (one of the people puts it down, and sits there)
        muzzle: (id) => one(id)?.rig?.muzzle?.() ?? null,
        greats: () => all.filter(o => o.h.big).map(o => [...o.h.at]),   // (where the big ones are: for a test)   // (what it is, in a fight: combat.js FOES)
        around: (at, far) => all.filter(o => !o.h.down && Math.hypot(o.h.at[0] - at[0], o.h.at[1] - at[1]) <= far).sort((p, q) => Math.hypot(p.h.at[0] - at[0], p.h.at[1] - at[1]) - Math.hypot(q.h.at[0] - at[0], q.h.at[1] - at[1])).map(o => o.h.id),
        where: (id) => { const o = one(id); return o ? [...o.h.at] : null; },
        standing: (id) => { const o = one(id); return !!o && !o.h.down; },
        // (those who wait to be begun with — isle/lands.js DRILLS —: up again, each where it was put)
        again(ids) { for (const id of ids) { const o = one(id); if (!o) continue; stopWalk(o); if (o.h.down || o.gave) o.rig?.rise(); o.gave = false; o.later = o.comes; o.veiled = false; Object.assign(o.h, { at: [...o.h.home], yaw: o.face ?? o.h.yaw, down: false, state: 'idle', speed: 0, to: null }); o.y = null; o.lift = 0; o.fling = null; settle(o); o.over = null; o.h.at = [...o.h.home]; o.held = false; } },
        hold(ids) { for (const id of ids) { const o = one(id); if (o) { o.held = true; o.h.speed = 0; o.h.state = 'idle'; } } },
        // (people who come later are not to be seen till then: they run in, out of the trees, from the side away from `from`)
        arrive(ids, from) { return Promise.all(ids.map((id) => { const o = one(id); if (!o?.later) return null; o.later = false; const h = o.h.home, d = [h[0] - from[0], h[1] - from[1]], n = Math.hypot(...d) || 1; o.held = true; o.h.at = [h[0] + d[0] / n * 7, h[1] + d[1] / n * 7]; return this.go(id, [h], HOLLOW.lurch * 1.3); })); },
        // (somebody of a village, there where they were: it is the fight that moves them now — again() takes them off)
        stand(id, at, yaw) { const o = one(id); if (!o) return; o.later = false; o.held = true; o.y = null; Object.assign(o.h, { at: [...at], yaw, speed: 0 }); },
        veil(id, on) { const o = one(id); if (o) o.veiled = !!on; },   // (behind a wall, from where one is)
        put(id, at) { const o = one(id); if (o) { o.h.at = [at[0], at[1]]; o.h.speed = 0; } },
        go(id, steps, pace = HOLLOW.lurch) { const o = one(id); if (o) settle(o); return o && steps.length ? new Promise(done => { o.walk = { steps: steps.map(s => [...s]), pace, done }; }) : Promise.resolve(); },
        // over: heels over head (a blast), or on its back (a kick, a blow); told when it is down — it gets up by itself
        fling(id, to, { high = 0.7, long = 0.42, hole = false, over = null } = {}) { const o = one(id); if (!o?.rig) return Promise.resolve(); stopWalk(o);
            if (over && !hole) return new Promise((done) => { settle(o); const dead = o.h.down; if (dead) o.rig.layIn(long); o.goes = [...to]; let told = false; o.landed = () => { if (!told) { told = true; done(); } }; o.over = tumbleOf({ from: [...o.h.at], to: [...to], long, high, strong: over === 'blast' && !o.h.big, dead, hips: o.rig.hips, floor: groundAt }); }); return new Promise(done => { o.fling = { t: 0, from: [...o.h.at], to: [...to], high, long, hole, tip: 0, done }; }); },
        face(id, at) { const o = one(id); if (o) o.h.yaw = Math.atan2(at[0] - o.h.at[0], at[1] - o.h.at[1]); },
        strike(id) { const o = one(id); if (!o?.rig) return wait(0.3); o.rig.once('Attack'); if (folk(o.h)) return wait(0.42); sound(o.h.big ? 'great_smash' : 'hollow_attack', [o.h.at[0], o.y ?? 0, o.h.at[1]]); return wait(o.h.big ? 0.8 : 0.45); },   // (the blow comes down at about 0.45 s: zombie.json — a big one's both fists, later)   // (the blow comes down at about 0.45 s: zombie.json)
        hurt(id, hard = 1) { const o = one(id); if (!o?.rig || o.over) return; o.rig.once('Hit'); o.rig.flinch(hard); },
        throwing(id) { const o = one(id); if (!o?.rig) return wait(0.3); o.rig.once(folk(o.h) ? 'Throw' : 'Attack'); return wait(0.4); },
        fall(id) { const o = one(id); if (!o || o.h.down) return; fell(o.h, performance.now()); stopWalk(o); o.rig?.once('Die'); if (!folk(o.h)) sound('hollow_die', [o.h.at[0], o.y ?? 0, o.h.at[1]]); },
        free(ids, calm = 0) { for (const id of ids) { const o = one(id); if (!o) continue; o.held = false; stopWalk(o); if (calm) calmed(o.h, calm); } },
        calm(far, seconds) { for (const o of all) if (Math.hypot(o.h.at[0] - centre[0], o.h.at[1] - centre[1]) < far) calmed(o.h, seconds); },
        near: () => all.filter(o => !o.h.down).map(o => o.h).sort((p, q) => Math.hypot(p.at[0] - centre[0], p.at[1] - centre[1]) - Math.hypot(q.at[0] - centre[0], q.at[1] - centre[1]))[0] ?? null,
    };
}
