// What every island for two is played on: one state, stepped by one of the two screens and said to the other ten times
// a second, and whoever one has with one — a person, or Tuesday, on loan. A new one is a file of rules and a file for the
// screen (as the trials': trials/stage.js), and a line in each of lands.js, trophies.js (two) and main.js.
//
// The rules (R): fresh() → the state (small, plain: it is sent whole) · step(s, dt, P, acts)   P: where the two are
//   [{ x, z } | null, …] from the middle of the island, acts: [[side, what, …more]] · done(s)
//   helper(s, side, P, mem, dt) → { to: [x, z], act?: [what, …], face?: [x, z] }   what Tuesday does (and the tests, for both)
//   What happens is written down with note(s, name, …) — both screens hear of it once each.
//
//   const D = duoOf('piano', c, R, { on: { name(…) {} } })
//   D.s() the state · D.side one's own: 0 or 1 · D.ready whether there are two · D.other() where the other is, or null
//   D.act(what, …more) · D.solve(says, gives, what) · D.say(text) Tuesday says · D.mem Tuesday's own mind · D.outside(view)
import { stageOf } from '../trials/stage.js';
export const note = (s, name, ...more) => { s.n = (s.n ?? 0) + 1; (s.log ??= []).push([s.n, name, ...more]); if (s.log.length > 10) s.log.shift(); };
const LOOK = { hair: 2, hairColor: 5, top: 4, topColor: 5, bottom: 1, bottomColor: 5, shoes: 0, shoeColor: 5, sole: 0, acc: 2, accColor: 5, skin: 2, lashes: 0 }, PACE = 2.9;
export function duoOf(id, c, R, { on = {}, start = [1.5, 6] } = {}) {
    const T = stageOf(id, c, 'two.' + id), C = c.company; let s = R.fresh(), acts = [], seen = 0, bot = null, joined = null, tick = 0, was = false;
    const local = (p) => p && { x: p[0] - T.X, z: p[2] - T.Z };
    const body = { x: start[0], z: start[1], yaw: 0, going: 0, person: null };
    C.on((d) => {
        if (!T.local()) return;
        if (d?.s && d.id === id && !C.leads()) { const fresh = joined !== C.mate()?.token; joined = C.mate()?.token ?? null; s = d.s; const last = s.n ?? 0; if (fresh || last < seen) seen = last; }
        if (d?.act && d.id === id && C.leads() && Array.isArray(d.act)) acts.push([1, ...d.act.slice(0, 5)]);
    });
    const D = {
        T, side: 0, ready: false, mem: {}, s: () => s,
        other: () => { const m = C.mate(); return m ? local(m.at) : bot ? { x: body.x, z: body.z } : null; },
        act(...what) { if (D.side) C.send({ id, act: what }); else acts.push([0, ...what]); },
        again() { if (D.side) D.act('again'); else { s = { ...R.fresh(), n: (s.n ?? 0) + 1, log: [] }; note(s, 'again'); D.mem = {}; } },
        solve: (...a) => T.solve(...a), lent: () => !!bot,
        say: (text) => T.say(text, 'tuesday', () => T.at(body.x, 2, body.z), body.person, 180),
        put(x, z) { body.x = x; body.z = z; },
        outside: (v) => T.outside({
            ...v,
            frame(seconds, now, one) {
                const mate = one ? C.mate() : null; bot = one && !mate && C.lent() ? body : null;
                D.side = mate && !C.leads() ? 1 : 0; D.ready = !!(one && (mate?.at || bot));
                if (D.ready && !was && !D.side && R.done(s)) D.again();   // (somebody has come who was not there when it was done)
                was = D.ready;
                if (D.ready && !D.side) {
                    const P = [one, D.other()];
                    if (bot) {
                        const w = R.helper(s, 1, P, D.mem, seconds) ?? {}, to = w.to ?? [body.x, body.z], dx = to[0] - body.x, dz = to[1] - body.z, far = Math.hypot(dx, dz), by = Math.min(far, (w.pace ?? PACE) * seconds);
                        if (far > 0.02) { body.x += dx / far * by; body.z += dz / far * by; } body.going += ((far > 0.05 ? by / Math.max(seconds, 0.001) : 0) - body.going) * Math.min(1, seconds * 10);
                        const f = w.face ?? (far > 0.1 ? to : null); if (f) { const want = Math.atan2(-(f[0] - body.x), -(f[1] - body.z)); body.yaw += Math.atan2(Math.sin(want - body.yaw), Math.cos(want - body.yaw)) * Math.min(1, seconds * 9); }
                        if (w.act) acts.push([1, ...w.act]); if (w.say) D.say(w.say);
                    }
                    if (acts.some(a => a[1] === 'again')) { acts = []; D.again(); }
                    let left = Math.min(seconds, 0.25), a = acts; acts = []; while (left > 1e-4) { const dt = Math.min(0.05, left); R.step(s, dt, P, a); a = []; left -= dt; }
                    if (mate && (tick += seconds) > 0.1) { tick = 0; C.send({ id, s }); }
                }
                for (const e of s.log ?? []) if (e[0] > seen) { seen = e[0]; on[e[1]]?.(...e.slice(2)); }
                if (!body.person && bot) { body.person = c.person(LOOK); if (body.person) T.group.add(body.person.root); }
                if (body.person) { body.person.root.visible = !!bot; if (bot) { body.person.root.position.set(...T.at(body.x, v.floor?.(body.x, body.z) ?? 0.02, body.z)); body.person.root.rotation.y = body.yaw; body.person.move(body.going > 0.4 ? 'Walk' : 'Idle', { speed: Math.max(0.6, body.going) }); body.person.update(seconds); } }
                v.frame(seconds, now, one);
            },
            targets(one) { if (bot) T.target('tuesday', 'Tuesday, on loan', [body.x, 0, body.z], 0.45, 1.85, [['Talk to Tuesday', () => D.say(v.chat?.() ?? 'I am here until I am wanted back.')]], 'He came with a receipt. He is holding it.'); v.targets(one); },
            debug: { ...v.debug, D, state: () => s, set: (n) => { s = n; }, body },
        }),
    };
    return D;
}
