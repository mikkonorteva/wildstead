// THE HEAVY ONES (Mikko 30.11.2026: "test weapons pitäis sisältää myös esim mortar ja megabomb ja dronet … löytyy siis
// citystä jo" — and "cityssä on kaikki jo"): City's own, and used as City has them (city_editor src/main.js HEAVY_HANDS,
// mortarButton, paintOn, sightOn): what they are (heavy/rules.js), how they look and go off (heavy/heavy-look.js), and
// how they are handled —
//   megabomb  hold the button on a place until it is painted · it comes down a few seconds later
//   mortar    a click sets it down before one · it turns to where one points, the wheel sets the angle of its tube, a
//             click fires (three shells) · the right button takes it up. Its arc is shown, and where it comes down.
//   drone     a click sends it, flown from its own eye: the mouse steers, W faster, S slower · a click blows it up · the
//             right button drops it (City's droneButton, dronesOn, pilotView, steerDrone)
//   bomber    a click sends it up: W A S D fly it, Space up, Shift down, the mouse looks · a click drops a bomb where the
//             ring is · the right button brings it down (City's bomberButton, flyBomber, dropBomb, bombLands)
// None is used up: each is ready again after its wait. What a blast does to what is about is the caller's (boom).
//
//   const heavy = heavyPlay({ scene, groundY, boom(id, at, reach), say(text) })
//   heavy.press(id, me, to)    the button down — me: { at: [x, y, z], look: [x, y, z] the way the view looks }, to: [x, y, z] pointed at (on the ground) or null
//   heavy.piloting()           whether one is flying a drone (its view, the mouse and the keys are its)
//   heavy.keys                 a Set of the keys held for it: 'w' 'a' 's' 'd' ' ' 'shift'
//   heavy.steer(dx, dy)        the mouse moved while flying
//   heavy.view(camera)         the camera put in the drone one flies → whether it was
//   heavy.release(id)          the button let go
//   heavy.alt(id)              the right button → whether it did something
//   heavy.wheel(id, dy)        the wheel → whether it took it (the mortar's angle, while one stands at it)
//   heavy.frame(seconds, id, me, to) → { busy: anything going on, sight: what the sight says (or null) — { kind, word,
//                              note, done: 0…1, color: '' | 'waiting' | 'bad' | 'lock' } }
//   heavy.end()                all of one's own taken back (put away)
//   heavy.left(id)             seconds before it is ready again
//   HEAVIES                    the ids
import { HEAVY } from './heavy/rules.js';
import { heavyLook, flier, headTo, drop, markRing, boomOf, droneOf, mortarOf, looksOn, puffAt, guideArc, guideRing, guideOff } from './heavy/heavy-look.js';

export const HEAVIES = ['megabomb', 'mortar', 'drone', 'bomber'];
const G = 9.81, COLOR = '#ff6a3d', GREEN = '#9ff07a', RED = '#ff4d3d';
// City's words for each (HEAVY_HANDS does): the first of them is said under the sight before it is used.
export const HEAVY_DOES = {
    megabomb: 'hold the button on a place until it is painted · it comes down a few seconds later',
    mortar: 'click sets it down before you · point to aim it, the wheel sets the angle of its tube, click fires · the right button takes it up',
    drone: 'click sends the drone · fly it with the mouse, W faster, S slower · click blows it up · the right button drops it',
    bomber: 'click sends it up · W A S D fly it, Space up, Shift down, the mouse looks · a click drops a bomb where the ring is · the right button brings it down',
};

export function heavyPlay({ scene, groundY, boom = () => {}, say = () => {}, walkNow = () => null, sound = () => {} }) {   // sound(id, at): heard (soundfiles.js — a mortar's thunk, a shell coming down)
    scene.add(heavyLook);
    const live = [], ready = new Map(), now = () => performance.now() / 1000;
    const left = (id) => Math.max(0, (ready.get(id) ?? 0) - now());
    const used = (id) => ready.set(id, now() + HEAVY[id].wait);
    const ground = (x, z) => groundY(x, z);
    const blast = (id, at, reach, kind = 'large') => { boomOf(at, reach, COLOR, kind); boom(id, at, reach); };
    const farSaid = (from, at) => { if (!at || !from) return 'nothing there'; const d = Math.hypot(at[0] - from[0], at[2] - from[2]); return d < 1000 ? `${Math.round(d)} m` : `${(d / 1000).toFixed(1)} km`; };

    // ---- what flies: shells and bombs, falling, and going off where they come down
    const shells = [];
    function shoot(id, p, v, reach, part = 'mortar') { const o = flier(part, COLOR); o.position.set(...p); headTo(o, v); shells.push({ obj: o, p: [...p], v: [...v], reach, id, puff: 0 }); }
    // The way a shell goes from at with v until it meets the ground: [points, where] (City's wayOf).
    function wayOf(at, v, most = 14) {
        const points = [[...at]], p = [...at], u = [...v], dt = 0.04;
        for (let t = 0; t < most; t += dt) {
            u[1] -= G * dt;
            const next = p.map((x, k) => x + u[k] * dt), floor = ground(next[0], next[2]);
            if (next[1] <= floor) { const to = [next[0], floor, next[2]]; points.push(to); return [points, to]; }
            p[0] = next[0]; p[1] = next[1]; p[2] = next[2];
            if (points.length < 158 && (points.length < 4 || t % 0.08 < dt)) points.push([...p]);
        }
        return [points, null];
    }

    // ---- the mortar (City's mortarButton, takeMortar, tipMortar, mortarsOn): one's own, set down before one
    let mortar = null;   // { at, yaw, elev, shells, next, object }
    const mortarWay = (yaw, elev) => [Math.sin(yaw) * Math.cos(elev), Math.sin(elev), Math.cos(yaw) * Math.cos(elev)];
    const mortarMouth = (m) => { const d = mortarWay(m.yaw, m.elev); return [m.at[0] + d[0] * 0.75, m.at[1] + 0.3 + d[1] * 0.75, m.at[2] + d[2] * 0.75]; };
    const nearMortar = (me) => !!mortar && !!me && Math.hypot(me.at[0] - mortar.at[0], me.at[2] - mortar.at[2]) < HEAVY.mortar.near;
    const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
    function lay(object, at, dir) {   // its model on the ground, its tube along dir
        object.position.set(at[0], at[1] + 0.25, at[2]);
        object.userData.tube.rotation.set(Math.asin(Math.max(-1, Math.min(1, dir[1]))), Math.atan2(-dir[0], -dir[2]), 0, 'YXZ');
    }
    function mortarButton(me, to) {
        const m = HEAVY.mortar;
        if (!mortar) {   // set it down a stride before one, turned to where one points
            if (left('mortar') > 0) { say(`Mortar: ready in ${Math.ceil(left('mortar'))} s`); return; }
            const yaw = to ? yawTo(me.at, to) : 0, ahead = [me.at[0] + Math.sin(yaw) * 1.1, 0, me.at[2] + Math.cos(yaw) * 1.1];
            ahead[1] = ground(ahead[0], ahead[2]);
            mortar = { at: ahead, yaw, elev: 1.05, shells: m.shells, next: 0, object: mortarOf(COLOR) };
            lay(mortar.object, mortar.at, mortarWay(mortar.yaw, mortar.elev));
            say('Mortar set — point to aim it, the wheel sets the angle, click fires.');
            return;
        }
        if (!nearMortar(me)) { say('Go back to the mortar to fire it.'); return; }
        if (now() < mortar.next) return;
        mortar.next = now() + m.every;
        const from = mortarMouth(mortar), d = mortarWay(mortar.yaw, mortar.elev);
        shoot('mortar', from, d.map(x => x * m.speed), m.reach);
        puffAt(from); sound('mortar_fire', from);
        if (--mortar.shells <= 0) { used('mortar'); const was = mortar; setTimeout(() => { if (mortar === was) takeMortar(true); }, 900); }
        else say(`${mortar.shells} shell${mortar.shells > 1 ? 's' : ''} left`);
    }
    function takeMortar(spent = false) {
        if (!mortar) return;
        if (!spent && mortar.shells < HEAVY.mortar.shells) used('mortar');   // some fired: what is left goes with it
        drop(mortar.object); mortar = null;
    }
    function tipMortar(by) { const m = HEAVY.mortar; mortar.elev = Math.max(m.low, Math.min(m.high, mortar.elev + by)); }

    // ---- the megabomb (City's startPaint, stopPaint, paintOn): the button held on a place until it is painted
    let painting = null;   // { since, at, object }
    const stopPaint = () => { if (!painting) return; drop(painting.object); painting = null; };
    function paintOn(me, to) {
        if (!painting) return;
        const m = HEAVY.megabomb, far = to && me ? Math.hypot(to[0] - me.at[0], to[2] - me.at[2]) : 0, off = painting.at && to ? Math.hypot(to[0] - painting.at[0], to[2] - painting.at[2]) : 0;
        if (!to || off > Math.max(m.hold, far * 0.2)) { painting.since = now(); painting.at = to; drop(painting.object); painting.object = to ? markRing(to, 1.5, COLOR) : null; return; }   // moved off it: begun again
        painting.at ??= to;
        const k = Math.min(1, (now() - painting.since) / m.paint);
        if (!painting.object) painting.object = markRing(to, 1.5, COLOR);
        painting.object.position.set(to[0], to[1] + 0.08, to[2]); painting.object.scale.setScalar(1 + k * (m.reach / 1.5 - 1) * 0.35);
        if (k < 1) return;
        const spot = [...painting.at];
        stopPaint();
        used('megabomb');
        live.push({ id: 'megabomb', kind: 'mark', at: spot, t: 0, ring: markRing(spot, m.reach, '#ff3b2f') });
        say('Megabomb: locked. Get clear.');
    }

    // ---- the drones (City's drones, pilot): flown from their own eye — the one flown is one's view, one's mouse, one's keys
    const drones = new Map();   // id → { id, kind, at, yaw, pitch, object, until, bombs?, bombAt?, v? }
    let pilot = null, count = 0;
    const keys = new Set();
    const t = () => now();
    const sight = (from, way, far) => walkNow()?.sight?.(from, way, far) ?? null;   // (a wall, a house: what it flies into)
    const floorAt = (x, z, y) => { const g = walkNow()?.ground?.(x, z, y); return Number.isFinite(g) ? g : ground(x, z); };
    const facing = (me) => { const l = me.look ?? [0, 0, -1]; return { yaw: Math.atan2(-l[0], -l[2]), pitch: Math.asin(Math.max(-1, Math.min(1, l[1]))) }; };
    function droneButton(me) {
        if (pilot) { const d = drones.get(pilot); if (d) { pilot = null; drones.delete(d.id); drop(d.object); blast('drone', d.at, HEAVY.drone.reach); } return; }
        if (left('drone') > 0) { say(`Drone: ready in ${Math.ceil(left('drone'))} s`); return; }
        const f = facing(me), level = [-Math.sin(f.yaw), -Math.cos(f.yaw)], id = 'drone' + count++, at = [me.at[0] + level[0] * 1.2, me.at[1] + 2, me.at[2] + level[1] * 1.2];
        drones.set(id, { id, kind: 'drone', at, yaw: f.yaw, pitch: Math.max(-0.3, f.pitch), object: droneOf(COLOR), until: t() + HEAVY.drone.lasts });
        pilot = id; keys.clear();
        used('drone');
        say('Flying the drone — the mouse steers, W faster, S slower, a click blows it up, the right button drops it.');
    }
    function bomberButton(me) {
        if (pilot) { const d = drones.get(pilot); if (d?.kind === 'bomber') dropBomb(d); return; }
        if (left('bomber') > 0) { say(`Bomber drone: ready in ${Math.ceil(left('bomber'))} s`); return; }
        const f = facing(me), id = 'bomber' + count++, at = [me.at[0], me.at[1] + 2.8, me.at[2]];
        drones.set(id, { id, kind: 'bomber', at, yaw: f.yaw, pitch: -0.8, object: droneOf(COLOR), until: t() + HEAVY.bomber.lasts, bombs: HEAVY.bomber.bombs, bombAt: 0, v: [0, 3, 0] });
        pilot = id; keys.clear();
        used('bomber');
        say('Flying the bomber — W A S D fly it, Space up, Shift down, the mouse looks · a click drops a bomb where the ring is · the right button brings it down.');
    }
    function dropBomb(d) {
        const m = HEAVY.bomber;
        if (d.bombs <= 0) { say('No bombs left — the right button brings it down.'); return; }
        if (t() - d.bombAt < m.every) return;
        d.bombs--; d.bombAt = t();
        shoot('bomber', [d.at[0], d.at[1] - 0.6, d.at[2]], [d.v[0], Math.min(0, d.v[1]) - 1, d.v[2]], m.reach);
    }
    function bombLands(d) {   // where a bomb let go now would come down: as a shell falls, from under the bomber, as it goes
        const dt = 0.05;
        let at = [d.at[0], d.at[1] - 0.6, d.at[2]], v = [d.v[0], Math.min(0, d.v[1]) - 1, d.v[2]];
        for (let k = 0; k < 8; k += dt) {
            v = [v[0], v[1] - G * dt, v[2]];
            const next = at.map((x, i) => x + v[i] * dt), floor = floorAt(next[0], next[2], at[1] + 0.5);
            if (next[1] <= floor) return [next[0], floor, next[2]];
            at = next;
        }
        return null;
    }
    function flyBomber(d, seconds) {
        const m = HEAVY.bomber, k = d.id === pilot ? keys : new Set(), ahead = (k.has('w') ? 1 : 0) - (k.has('s') ? 1 : 0), right = (k.has('d') ? 1 : 0) - (k.has('a') ? 1 : 0), up = (k.has(' ') ? 1 : 0) - (k.has('shift') ? 1 : 0);
        const sn = Math.sin(d.yaw), c = Math.cos(d.yaw), level = ahead || right ? m.speed / Math.hypot(ahead, right) : 0;
        const want = [(-sn * ahead + c * right) * level, up * m.climb, (-c * ahead - sn * right) * level], ease = Math.min(1, seconds * 2.5);   // it gathers way and loses it, as a drone does
        d.v = d.v.map((v, i) => v + (want[i] - v) * ease);
        const speed = Math.hypot(...d.v), step = speed * seconds;
        if (step > 1e-4 && sight(d.at, d.v.map(v => v / speed), step + 1.2)) d.v = [0, 0, 0];   // a wall: it stops short of it
        const next = d.at.map((v, i) => v + d.v[i] * seconds), floor = floorAt(next[0], next[2], next[1] + 0.5);
        next[1] = Math.min(floor + m.high, Math.max(floor + m.low, next[1]));
        d.at = next;
        d.pitch = Math.min(-0.15, d.pitch);   // it looks down, more or less
    }
    function downDrone(d) { drones.delete(d.id); drop(d.object); boomOf(d.at, 1.5, null, 'small'); if (pilot === d.id) pilot = null; }   // it falls out of the air with a pop, and harms nobody
    function dropDrone() { const d = pilot && drones.get(pilot); if (d) downDrone(d); }
    function dronesOn(seconds) {
        for (const d of [...drones.values()]) {
            if (d.kind === 'bomber') {
                flyBomber(d, seconds);
                if (t() >= d.until) { downDrone(d); continue; }
            } else {
                const k = d.id === pilot ? keys : new Set(), m = HEAVY.drone, speed = k.has('w') ? m.fast : k.has('s') ? m.speed * 0.45 : m.speed;
                const level = Math.cos(d.pitch), way = [-Math.sin(d.yaw) * level, Math.sin(d.pitch), -Math.cos(d.yaw) * level], step = speed * seconds;
                const hit = sight(d.at, way, step + 0.3), next = d.at.map((v, i) => v + way[i] * step), floor = floorAt(next[0], next[2], d.at[1] + 0.5);
                if (hit || next[1] <= floor + 0.2 || t() >= d.until) { const at = hit ?? [next[0], floor, next[2]]; drones.delete(d.id); drop(d.object); if (pilot === d.id) pilot = null; blast('drone', at, m.reach); continue; }
                d.at = next;
            }
            d.object.position.set(...d.at);
            d.object.visible = d.id !== pilot;   // (not in its own eye: the view is from it)
            d.object.rotation.set(0, d.yaw, 0, 'YXZ');
            (d.object.userData.rotors ?? []).forEach((r, i) => { r.rotation.y += (i % 2 ? -1 : 1) * seconds * 70; });
        }
    }
    function view(camera) {   // the view from the drone one flies, in place of one's own
        const d = pilot && drones.get(pilot);
        if (!d) return false;
        camera.position.set(d.at[0], d.at[1] - 0.05, d.at[2]);
        camera.rotation.set(d.pitch, d.yaw, 0, 'YXZ');
        return true;
    }
    function steer(dx, dy) { const d = drones.get(pilot); if (!d) return; const by = 0.0023; d.yaw -= dx * by; d.pitch = Math.max(-1.3, Math.min(1.1, d.pitch - dy * by)); }

    function press(id, me, to) {
        if (!me) return;
        if (id === 'mortar') mortarButton(me, to);
        else if (id === 'megabomb') { if (left(id) > 0) say(`Megabomb: ready in ${Math.ceil(left(id))} s`); else painting = { since: now(), at: null, object: null }; }
        else if (id === 'drone') droneButton(me);
        else if (id === 'bomber') bomberButton(me);
    }
    function release(id) { if (id === 'megabomb') stopPaint(); }
    function alt(id) {
        if (pilot) { dropDrone(); return true; }
        if (id === 'mortar' && mortar) { takeMortar(); say('Mortar taken up.'); return true; }
        return false;
    }
    let lastMe = null;
    function wheel(id, dy) { if (id !== 'mortar' || !nearMortar(lastMe)) return false; tipMortar(dy > 0 ? -0.025 : 0.025); return true; }
    function end() { stopPaint(); takeMortar(); dropDrone(); keys.clear(); guideOff(); }

    // ---- what the sight says (City's sightOn), and the arc and the ring on the ground
    function sightOf(id, me, to) {
        if (!id || !me) { guideOff(); return null; }
        let word = '', note = '', done = 0, color = '';
        const wait = left(id), flown = pilot && drones.get(pilot);
        if (flown?.kind === 'bomber') {
            const land = bombLands(flown);
            guideArc(null); guideRing(land, HEAVY.bomber.reach, GREEN);
            done = Math.max(0, (flown.until - t()) / HEAVY.bomber.lasts);
            word = `${flown.bombs} ${flown.bombs === 1 ? 'bomb' : 'bombs'} · ${Math.round(flown.at[1] - (land?.[1] ?? flown.at[1]))} m up · ${Math.ceil(flown.until - t())} s`;
            return { kind: 'drone', word, note: 'click: drop a bomb · right button: bring it down', done, color, flying: true };
        }
        if (flown) {
            guideOff();
            done = Math.max(0, (flown.until - t()) / HEAVY.drone.lasts);
            word = `${keys.has('w') ? HEAVY.drone.fast : keys.has('s') ? Math.round(HEAVY.drone.speed * 0.45) : HEAVY.drone.speed} m/s · ${Math.ceil(flown.until - t())} s`;
            return { kind: 'drone', word, note: 'click: blow it up · right button: drop it', done, color, flying: true };
        }
        if (id === 'mortar' && mortar) {
            const [points, at] = wayOf(mortarMouth(mortar), mortarWay(mortar.yaw, mortar.elev).map(x => x * HEAVY.mortar.speed)), deg = Math.round((mortar.elev * 180) / Math.PI);
            const onMe = at && Math.hypot(at[0] - me.at[0], at[2] - me.at[2]) < HEAVY.mortar.reach;   // (it would come down on oneself: said in red)
            guideArc(points, onMe ? RED : GREEN); guideRing(at, HEAVY.mortar.reach, onMe ? RED : GREEN);
            word = `${deg}° · ${at ? farSaid(me.at, at) : 'too far to see'} · ${mortar.shells} left`;
            if (onMe) color = 'bad';
            if (!nearMortar(me)) { word = 'go back to the mortar'; color = 'bad'; note = ''; }
            else note = onMe ? 'it would come down on you · the wheel: flatter' : 'the wheel: angle · click: fire · right button: take it up';
        } else if (wait > 0) {
            guideOff(); word = `ready in ${Math.ceil(wait)} s`; color = 'waiting';
        } else if (id === 'mortar') {
            const yaw = to ? yawTo(me.at, to) : 0, spot = [me.at[0] + Math.sin(yaw) * 1.1, 0, me.at[2] + Math.cos(yaw) * 1.1];
            spot[1] = ground(spot[0], spot[2]);
            guideArc(null); guideRing(spot, 0.5, GREEN); word = 'set it down here'; note = 'click: set it down';
        } else if (id === 'megabomb') {
            guideArc(null); guideRing(painting ? null : to, HEAVY.megabomb.reach, '#ff6a4d');
            word = farSaid(me.at, to);
            if (painting) { done = Math.min(1, (now() - painting.since) / HEAVY.megabomb.paint); word = done >= 1 ? 'LOCKED' : `locking ${Math.round(done * 100)} %`; color = 'lock'; }
        } else { guideOff(); word = id === 'bomber' ? 'send it up' : 'send it'; }
        if (!note) note = wait > 0 ? '' : HEAVY_DOES[id].split(' · ')[0];
        return { kind: id, word, note, done, color };
    }

    function frame(seconds, id = null, me = null, to = null) {
        const dt = Math.min(seconds, 0.05);
        lastMe = me;
        paintOn(me, to);
        dronesOn(dt);
        if (mortar) {   // one's own turned to where one points while one stands at it (City: with one's look)
            if (id === 'mortar' && nearMortar(me) && to && Math.hypot(to[0] - mortar.at[0], to[2] - mortar.at[2]) > 1.5) { let d = yawTo(mortar.at, to) - mortar.yaw; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; mortar.yaw += d * Math.min(1, seconds * 8); }
            lay(mortar.object, mortar.at, mortarWay(mortar.yaw, mortar.elev));
        }
        for (let i = live.length - 1; i >= 0; i--) {
            const e = live[i], w = HEAVY[e.id];
            e.t += dt;
            if (e.kind === 'mark') {   // the megabomb: the ring, a whistle, and down
                if (e.t > w.fall - 1.6 && !e.bomb) e.bomb = flier('megabomb', COLOR);
                if (e.bomb) { const k = Math.min(1, (e.t - (w.fall - 1.6)) / 1.6); e.bomb.position.set(e.at[0], e.at[1] + 260 * (1 - k * k) + 1.4, e.at[2]); }
                if (e.t >= w.fall) { blast('megabomb', e.at, w.reach, 'mega'); drop(e.ring); drop(e.bomb); live.splice(i, 1); }
            }
        }
        for (let i = shells.length - 1; i >= 0; i--) {   // what is in the air: falls, turned along its way, and goes off where it comes down
            const s = shells[i];
            s.v[1] -= G * dt;
            if (s.v[1] < 0 && !s.whistled) { s.whistled = true; sound('shell_whistle', s.p); }   // (over the top of its arc: coming down)
            for (let k = 0; k < 3; k++) s.p[k] += s.v[k] * dt;
            s.obj.position.set(...s.p); headTo(s.obj, s.v);
            if ((s.puff += dt) > 0.12) { s.puff = 0; puffAt(s.p); }
            const g = ground(s.p[0], s.p[2]);
            if (s.p[1] <= g) { blast(s.id, [s.p[0], g, s.p[2]], s.reach); drop(s.obj); shells.splice(i, 1); }
        }
        looksOn(seconds);
        const sight = sightOf(id, me, to);
        return { busy: live.length + shells.length + drones.size > 0 || !!mortar || !!painting || !!sight, sight };
    }
    return { press, release, alt, wheel, frame, end, left, keys, steer, view, piloting: () => !!pilot && drones.has(pilot) };
}
