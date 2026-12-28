// The people of an adventure island, and how they get about: nobody is suddenly there, and nobody is suddenly gone
// (Mikko 28.12.2026: "aina näkysi toiminta-animaatiota ja ihmiset eivät vain ilmestyisi/katoaisi"). Somebody who is to be
// elsewhere walks there; whoever comes from another place, or goes to one, comes and goes by the nearest door (A.doors,
// or the exits). What is not looked at just now is not waited for: there everybody is already where they are to be.
//
//   const cast = castOf({ A, G, folk, mute, movers, group, world, wayTo, state, stage })
//       folk: { id: { at, yaw, person, … } } · mute: [{ wants(s), person, … }] · movers: what can be sat in (props.js)
//       wayTo(a, b) → the points of a way round what stands there, or null · stage() → the place that is looked at, or null
//   cast.frame(seconds, one)  one: where one is oneself, [x, z]
//   cast.plan(ids, step, one) → { ways: [[…points], …], long }   where a { walk } step takes each of them
//   cast.lead(id, points, pace, there) · cast.arrived(id) · cast.act(id, clip, seconds, hold) · cast.free()   (as the story says, again)
//   cast.still() → nobody who is looked at is on their way · cast.snap()  everybody at once where they are to be
//   cast.cover(whose, lies, k)  their blanket, drawn up over them · cast.posed(root, stand, yaw, pose, k)   a figure on its way to lying down, or to a seat (k 0…1)
import * as THREE from 'three';

const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const ease = (k) => k * k * (3 - 2 * k);
// So far along a way of points: { at, dir, left: the points still to come }
export function onAlong(at, points, step) {
    let p = [...at], left = points, dir = null;
    while (left.length && step > 0) { const d = far(left[0], p); if (d > 1e-6) dir = [(left[0][0] - p[0]) / d, (left[0][1] - p[1]) / d]; if (d <= step) { p = [...left[0]]; step -= d; left = left.slice(1); } else { p = [p[0] + dir[0] * step, p[1] + dir[1] * step]; step = 0; } }
    return { at: p, dir, left };
}
// The door somebody comes and goes by: the nearest of a place (with to: the one least out of the way there), and with
// somebody to keep clear of, not right beside them.
export function doorBy(doors, p, clear = null, off = 6, to = null) { const cost = (d) => far(d, p) + (to ? far(d, to) : 0); const good = clear ? doors.filter(d => far(d, clear) >= off) : doors; return (good.length ? good : doors).reduce((best, d) => (!best || cost(d) < cost(best) ? d : best), null); }

export function castOf({ A, G, folk, mute, movers, group, world, wayTo, state, stage, away = () => false }) {   // away(id): somebody else moves them just now (a fight: view.js)
    const doorsOf = (place) => { const s = state(), all = A.doors ?? Object.values(A.places).flatMap(P => P.exits.filter(e => !e.if || e.if(s)).map(e => e.at)); return all.filter(d => G.placeAt(...d) === place); };
    const quilt = new THREE.CapsuleGeometry(0.34, 0.95, 3, 9).rotateX(Math.PI / 2).scale(1, 0.5, 1), QUILTS = [0x8aa0ac, 0x7f95a0, 0x9aa79c];
    const seat = new THREE.Vector3(), each = () => [...Object.entries(folk), ...mute.map((e, i) => ['~' + i, e])];
    let shown = null, snap = true, sought = 0;
    for (const [i, [, f]] of each().entries()) Object.assign(f, { lie: 0, hop: 0, led: null, act: null, way: null, late: null, moving: false, order: i });
    function posed(root, stand, yaw, pose, k) {
        root.rotation.order = 'YXZ'; let to, turn = yaw, tip = 0;
        if (pose.lies) { const [x, z, h, y = 0] = pose.lies; to = world([x, z], h); turn = y; tip = Math.min(1, Math.max(0, k * 1.5 - 0.35)); tip = ease(Math.min(1, tip)) * Math.PI / 2; }
        else { const [name, x, y, z, w = 0] = pose.rides, g = movers[name]; if (!g) return; g.updateWorldMatrix(true, false); to = g.localToWorld(seat.set(x, y, z)).toArray(); turn = w + g.rotation.y; }
        const hop = pose.rides ? 0.35 : 0.12; root.position.set(stand[0] + (to[0] - stand[0]) * k, stand[1] + (to[1] - stand[1]) * k + Math.sin(Math.PI * k) * hop, stand[2] + (to[2] - stand[2]) * k);
        root.rotation.set(tip, yaw + Math.atan2(Math.sin(turn - yaw), Math.cos(turn - yaw)) * Math.min(1, k * 2) + Math.PI, 0);
    }
    function cover(f, lies, k) {
        if (!f.quilt) { f.quilt = new THREE.Mesh(quilt, new THREE.MeshLambertMaterial({ color: QUILTS[(f.order ?? 0) % 3] })); f.quilt.castShadow = f.quilt.receiveShadow = true; group.add(f.quilt); }
        const [x, z, h, y = 0] = lies; f.quilt.visible = k > 0.5; f.quilt.position.set(...world([x - Math.sin(y) * 0.62, z - Math.cos(y) * 0.62], h + 0.06)); f.quilt.rotation.y = y; f.quilt.scale.setScalar(Math.max(0.01, (k - 0.5) * 2));
    }
    const keyOf = (W) => JSON.stringify([W.at, W.lies, W.rides]);
    const wantsOf = (id, f) => (away(id) ? { at: null } : id[0] === '~' ? f.wants(state()) : G.person(id, state()));
    function one(id, f, seconds, m, here) {
        const W = wantsOf(id, f), on = (p) => !!p && here !== null && G.placeAt(...p) === here, p = f.person; let goal = null, off = false;
        f.moving = false; if (f.led && !f.led.points.length && f.led.wants !== keyOf(W)) f.led = null;   // (the story wants something new of them)
        if (f.led) goal = null;
        else if (snap || away(id) || A.people[id]?.ghost || (!on(f.at) && !on(W.at))) { f.at = W.at ? [...W.at] : null; f.way = null; f.late = null; f.yaw = W.yaw ?? 0; f.lie = W.lies ? 1 : 0; f.hop = W.rides ? 1 : 0; }
        else if (!on(f.at)) {   // in by the door, one after the other
            f.late ??= (f.order % 9) * 0.4; f.late -= seconds; if (f.late > 0) { f.moving = true; if (p) p.root.visible = false; if (f.quilt) f.quilt.visible = false; return; }
            const d = doorBy(doorsOf(here), W.at, m, 4, f.at); f.at = [...(d ?? W.at)]; f.late = null; f.way = null; f.lie = f.hop = 0;
        } else if (!W.at && f.hop > 0) { f.at = null; f.hop = 0; f.way = null; }   // (gone from where one cannot walk away)
        else if (!on(W.at)) { const d = doorBy(doorsOf(here), f.at, null, 0, W.at); if (!d || far(d, f.at) < 0.1) { f.at = W.at ? [...W.at] : null; f.way = null; } else { goal = d; off = true; } }
        if (!f.at) { if (p) p.root.visible = false; if (f.quilt) f.quilt.visible = false; return; }
        if (!f.led && !goal) goal = W.at;
        const pose = f.led || off ? null : W, busy = f.act && performance.now() < f.act.until; if (f.act && !busy) f.act = null;
        // up first, and then off
        const must = f.led ? f.led.points.length > 0 : far(goal, f.at) > 0.05;
        if (f.lie > 0 && (must || !pose?.lies)) { f.lie = Math.max(0, f.lie - seconds / 0.8); f.moving = true; }
        else if (f.hop > 0 && (must || !pose?.rides) && f.posed?.rides) { f.hop = Math.max(0, f.hop - seconds / 0.7); f.moving = true; }
        let clip = 'Idle', speed = 0, want = W.yaw ?? f.yaw;
        if (!f.lie && !f.hop && must && !busy) {
            f.moving = true; let points = f.led?.points;
            if (!points) {
                const key = goal[0].toFixed(2) + ',' + goal[1].toFixed(2);
                if (f.way?.key !== key) { const long = far(goal, f.at); if (long > 2.5 && sought > 0) { points = []; } else { let r = null; if (long > 2.5) { sought++; r = wayTo(f.at, goal); } f.way = { key, points: [...(r?.slice(0, -1) ?? []), [...goal]], pace: long > 9 ? 2.5 : 1.6 }; } }
                points ??= f.way.points;
            }
            if (points.length) { speed = f.led?.pace ?? f.way.pace; const q = onAlong(f.at, points, speed * seconds); f.at = q.at; if (f.led) f.led.points = q.left; else f.way.points = q.left.length ? q.left : [[...goal]]; if (q.dir) want = Math.atan2(q.dir[0], q.dir[1]); clip = speed > 2.8 ? 'Run' : 'Walk'; }
        } else if (!must && pose?.lies) { f.posed = pose; f.moving ||= f.lie < 1; f.lie = Math.min(1, f.lie + seconds / 0.9); }
        else if (!must && pose?.rides) { f.posed = pose; f.moving ||= f.hop < 1; f.hop = Math.min(1, f.hop + seconds / 0.8); }
        if (f.led && !f.led.points.length && f.led.dir !== undefined) want = f.led.dir;
        f.sits = !!pose?.sits && !must && !busy; if (!p) return;
        p.root.visible = true; const near = far(m, f.at), to = Math.atan2(m[0] - f.at[0], m[1] - f.at[1]), still = clip === 'Idle' && !f.lie && !f.hop, mute1 = id[0] === '~';
        if (still && !f.sits && !pose?.does && !mute1 && near < 3.2 && !f.led && here !== null) want = to;
        f.yaw += Math.atan2(Math.sin(want - f.yaw), Math.cos(want - f.yaw)) * Math.min(1, seconds * 6); if (f.sits) f.yaw = W.yaw;
        if (!on(f.at) && !snap && (f.idle = (f.idle ?? f.order) + 1) % 6) return;   // (who is not looked at breathes now and then)
        if (!mute1) p.look?.(near < 6 && here !== null && !f.lie ? Math.max(-1, Math.min(1, Math.atan2(Math.sin(to - f.yaw), Math.cos(to - f.yaw)))) : 0);
        const does = still && !f.sits ? pose?.does : null, k = Math.max(f.lie, f.hop);
        p.move(busy && still ? f.act.clip : f.hop > 0.4 || f.sits ? 'SitBench' : does ?? clip, { speed }); p.hold?.(busy ? f.act.hold ?? null : pose?.holds ?? null, busy ? f.act.clip : does ?? clip);
        const stand = world(f.at, 0.04 + (W.high && W.at && far(W.at, f.at) < 0.3 ? W.high : 0));   // (high: on a stage)
        if (k > 0 && f.posed) posed(p.root, stand, f.yaw, f.lie > 0 ? { lies: f.posed.lies } : { rides: f.posed.rides }, ease(k));
        else { p.root.rotation.order = 'YXZ'; p.root.position.set(...stand); p.root.rotation.set(0, f.yaw + Math.PI, 0); }
        if (f.lie > 0.5 && f.posed?.lies) {   // (the blanket is drawn up)
            cover(f, f.posed.lies, f.lie);
        } else if (f.quilt) f.quilt.visible = false;
        p.update(on(f.at) ? seconds : seconds * 6);
    }
    return {
        posed, cover,
        frame(seconds, m) {
            const here = stage(); if (here !== shown) { shown = here; snap = true; } sought = 0;
            for (const [id, f] of each()) one(id, f, seconds, m, here); snap = false;
        },
        plan(ids, x, m) {
            const list = (v) => (v === undefined ? [] : Array.isArray(v[0]) || typeof v[0] === 'string' ? v : [v]), froms = list(x.from), here = stage(), n = ids.length; let long = 0;
            const ways = ids.map((id, i) => {
                const f = folk[id], side = (i - (n - 1) / 2) * 1.05, first = list(x.by)[0], aim = Array.isArray(first) ? first : m;
                let at = id === 'me' ? m : froms[i] ?? froms[0] ?? (f.at && G.placeAt(...f.at) === here ? f.at : doorBy(doorsOf(here), aim, m, 7) ?? aim);
                if (id !== 'me' && (froms.length || !f.at || G.placeAt(...f.at) !== here)) { f.at = [at[0] + (froms.length > 1 ? 0 : i * 0.9), at[1]]; at = f.at; f.lie = f.hop = 0; f.late = null; }
                const points = []; let p = at;
                for (const b of list(x.by)) {
                    let q;
                    if (b === 'me') { const a = Math.max(0.01, far(p, m)), d = [(p[0] - m[0]) / a, (p[1] - m[1]) / a]; q = [m[0] + d[0] * 1.2 - d[1] * side, m[1] + d[1] * 1.2 + d[0] * side]; if (a > 3) points.push(...(wayTo(p, q) ?? []).slice(0, -1)); }
                    else if (b === 'off') { const door = doorBy(doorsOf(here), m) ?? m, a = Math.max(0.01, far(door, m)), go = Math.min(a, 6.5), d = [(door[0] - m[0]) / a, (door[1] - m[1]) / a]; q = [m[0] + d[0] * go - d[1] * side, m[1] + d[1] * go + d[0] * side]; }
                    else { const a = Math.max(0.01, far(p, b)), d = [(b[0] - p[0]) / a, (b[1] - p[1]) / a]; q = [b[0] - d[1] * side, b[1] + d[0] * side]; }
                    points.push(q); p = q;
                }
                long = Math.max(long, [at, ...points].reduce((l, q, j, all) => (j ? l + far(q, all[j - 1]) : 0), 0)); return points;
            });
            return { ways, long };
        },
        lead(id, points, pace, there = false) { const f = folk[id]; f.led = { points: there ? [] : points, pace, wants: keyOf(wantsOf(id, f)) }; f.act = null; if (there) { f.at = [...points.at(-1)]; f.lie = f.hop = 0; } },
        arrived: (id) => !folk[id].led || !folk[id].led.points.length,
        act(id, clip, seconds, hold = null) { folk[id].act = { clip, hold, until: performance.now() + seconds * 1000 }; },
        free() { for (const [, f] of each()) f.led = null; },
        still: () => !each().some(([, f]) => f.moving),
        snap() { snap = true; },
    };
}
