// Clive (clive.js) as he is met: now and then he comes up to one and asks one small thing; and the white boat that he
// happens to be standing next to, when he has found one too thoughtful. And Tobias, once one has been where it goes.
// What one can answer is asked in the panel's place (homeverbs.js talk). The others go about their day meanwhile.
//
//   const watch = cliveView({ scene, groundAt, sea, me, folk, words, mine, panel, cue, notice, marks, did, fetch, rest, body, show, dry })
//       folk: the islanders (folk.js: at, head, say, order) · marks(): the marks on one's sheet, or null · did(names): kept on it
//       fetch(), rest(): taken away — to Early Release; or, once one has got out of there, only for a while · body(look): a person
//       dry(x, z): somebody can walk there
//   watch.frame(seconds, here, free, hour)   here: one is on the home island · free: nothing else is going on (the panel is there, nobody is talked with)
//   watch.busy()
import * as THREE from 'three';
import { putUp } from '../adventure/props.js';
import { colorOf } from '../said.js';
import { HOME_STORY, SITES } from './homestory.js';
import { BOAT, FETCHED, HEARS, NAMES, RESTED, SIGHT, WELL, answered, askedOf, boat, choices, eased, goneMark, heard, raised, setWonder, standing, visitOf } from './clive.js';

// FIRST, THEN: how long one is left alone before he comes, seconds of one's own time on the island; COMES: how long he tries; BY: how near he stands
const FIRST = 100, THEN = 260, AGAIN = 60, COMES = 45, BY = 2.3, THINK = 24, BERTH = [-7.6, 61.5], PIER = [-2.1, 45.8], WAY = [-4.1, 47.4], WAITS = [70, 140, 200];
export function cliveView({ scene, groundAt, sea, me, folk, words, mine, panel, cue, notice, marks, did, fetch, rest, body, show, dry }) {
    const pend = new Set(), waits = new Set();
    let here = false, busy = false, clock = 0, kept = 0, sending = false, epoch = 0;
    let alone = 0, due = FIRST, visits = 0, along = 0, coming = null, quiet = 0, choosing = null, over = null;   // coming: { spot, by, since } · over: what he heard one ask: { id, near }
    let ship = null, no = 0, waited = 0, last = -1, lastAsk = 0, held = null;
    const all = () => ({ ...marks() ?? {}, ...Object.fromEntries([...pend].map(m => [m, true])) }), stand = () => standing(all());
    const keep = (list) => { for (const m of list) pend.add(m); };
    async function send() { const on = marks(); if (!on || sending) return; for (const m of [...pend]) if (on[m]) pend.delete(m); if (!pend.size) return; sending = true; try { await did([...pend]); } finally { sending = false; } }
    const wait = (s) => new Promise(done => waits.add({ at: clock + s, done }));
    const far = (p) => { const m = me(); return m && p ? Math.hypot(m.at[0] - p[0], m.at[2] - p[1]) : Infinity; };
    const turnTo = (p) => { const m = me(); if (!m || !p) return; m.goal = null; m.yaw = Math.atan2(-(p[0] - m.at[0]), -(p[1] - m.at[2])); };
    const headOf = (id) => { const h = folk.head(id) ?? [PIER[0], groundAt(...PIER) + 2, PIER[1]]; return [h[0], h[1] + 0.5, h[2]]; };
    async function perform(script) {   // (who is not near enough to be heard says nothing)
        const own = epoch;
        for (const [who, text] of script) { if (own !== epoch) return; if (who !== 'me' && who !== 'clive' && far(folk.at(who)) > SIGHT) continue; await (who === 'me' ? mine(text) : words.say(text, { color: colorOf(who), at: () => headOf(who), speak: (t) => folk.say(who, t) })); }
    }
    // What one says: asked in the panel's place. → the choice, or null: one has said nothing
    function ask(list, seconds) {
        return new Promise((done) => {
            const end = (id) => { if (choosing !== it) return; choosing = null; panel().talk(null); done(id); }, it = choosing = { until: clock + seconds, end, list };
            panel().talk(list, null, (id) => { if (list.some(l => l[0] === id)) end(id); });
        });
    }
    async function lived(run) { if (busy) return; busy = true; const own = epoch; try { await run(() => own === epoch); } finally { if (own === epoch) busy = false; } }
    const look = ([x, z], away, turn = 0.35) => { held = { at: [x, Math.max(sea, groundAt(x, z)) + 1, z], far: away, up: 0.62, back: 0.8, turn }; show(held); };

    // ---------- he comes by ----------
    // Somewhere to stand by one, on his side of one, that he can walk straight to; null: not from where he is
    function spotBy() {
        const m = me(), from = folk.at('clive'); if (!m || !from) return null; const [x, z] = [m.at[0], m.at[2]], to = Math.atan2(from[0] - x, from[1] - z);
        for (const turn of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) {
            const p = [x + Math.sin(to + turn) * BY, z + Math.cos(to + turn) * BY], d = Math.hypot(from[0] - p[0], from[1] - p[1]), n = Math.ceil(Math.min(d, 34) / 0.8);
            let ok = dry(...p); for (let i = 1; ok && i < n; i++) ok = dry(p[0] + (from[0] - p[0]) / d * i * 0.8, p[1] + (from[1] - p[1]) / d * i * 0.8);
            if (ok) return p;
        }
        return null;
    }
    const visit = () => lived(async (still) => {
        const st = stand(), v = visitOf(st, visits), at = folk.at('clive'); turnTo(at); look([(at[0] + me().at[0]) / 2, (at[1] + me().at[2]) / 2], 9);
        await perform(v.open); if (!still()) return;
        const list = choices(v), id = await ask(list, THINK); if (!still()) return;
        const got = answered(v, st, id); keep(got.marks); visits++;
        await perform([...(id ? [['me', list.find(l => l[0] === id)[1]]] : []), ...got.script]); if (!still()) return;
        if (got.kind === 'along') { along++; const m = eased(stand(), along); if (m.length) { along = 0; keep(m); if (!stand().worry) await perform([['clive', WELL]]); } } else if (got.kind !== 'quiet') along = 0;
    }).then(() => { coming = null; alone = 0; due = THEN; });

    // ---------- the white boat ----------
    function dock() { if (ship) return; const r = putUp('whiteboat', ...BERTH, Math.PI / 2, {}, { mid: [0, 0], groundAt, sea }), g = new THREE.Group(); g.add(r.group); scene.add(g); ship = { g, r, t: 0 }; cue('boat_row'); notice(BOAT.come); waited = 0; no = 0; last = -1; }
    function cast() { if (!ship) return; scene.remove(ship.g); ship.g.traverse(o => { o.geometry?.dispose?.(); }); ship = null; }
    const taken = async (script) => { await perform(script); const st = stand(); keep([goneMark(st)]); await wait(1.2); for (let i = 0; i < 8 && pend.size; i++) { await send(); await wait(0.4); } along = 0; const out = st.escaped; epoch++; busy = false; cast(); if (out) { await rest(); mine(RESTED[st.round % RESTED.length]); } else fetch(); };
    const boarding = () => lived(async (still) => {
        const st = stand(); turnTo(folk.at('clive')); look([-5.4, 57.5], 25, -0.5); let step = boat(st);
        await perform(step.script);
        while (still()) {
            const id = await ask(step.choices, 30); if (!still()) return; if (id === null) { lastAsk = clock; return; }
            const said = step.choices.find(l => l[0] === id)[1]; step = boat(st, id, no); if (id === 'no') no++;
            await mine(said); if (!still()) return; if (step.taken) { await taken(step.script); return; }
            await perform(step.script);
        }
    });

    // ---------- Tobias, who has been given a new life ----------
    let tobias = null; const lit = new THREE.Group(); lit.visible = false; scene.add(lit);
    {   const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.16, 10).translate(0, 0.08, 0), new THREE.MeshLambertMaterial({ color: 0xf6efdc })), flame = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8).scale(1, 2, 1).translate(0, 0.22, 0), new THREE.MeshBasicMaterial({ color: 0xffd58a, toneMapped: false }));
        const cnv = document.createElement('canvas'); cnv.width = cnv.height = 64; const g = cnv.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,150,.9)'); r.addColorStop(0.3, 'rgba(255,180,90,.3)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cnv), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); halo.scale.setScalar(1.5); halo.position.y = 0.24; lit.add(wax, flame, halo); lit.userData = { flame, halo }; }
    function tobiasFrame(seconds, on, hour) {
        const P = HOME_STORY.people.tobias; if (on && !tobias) { tobias = { person: null }; body(P.look, (p) => { tobias.person = p; scene.add(p.root); }); }
        const p = tobias?.person; if (p) p.root.visible = on; lit.visible = on && (hour >= 19 || hour < 6); if (!on || !p) return;
        const [x, z] = SITES.tobias, y = groundAt(x, z), out = far([x, z]) < 5 ? [me().at[0], me().at[2]] : [x + 4, z + 20], to = Math.atan2(-(out[0] - x), -(out[1] - z));
        p.root.position.set(x, y, z); p.root.rotation.y += Math.atan2(Math.sin(to - p.root.rotation.y), Math.cos(to - p.root.rotation.y)) * Math.min(1, seconds * 6); p.move('Idle', { speed: 0 }); p.update(seconds);
        if (lit.visible) { lit.position.set(x + 0.55, groundAt(x + 0.55, z + 0.35), z + 0.35); const f = 1 + Math.sin(clock * 13) * 0.06 + Math.sin(clock * 7.3) * 0.08; lit.userData.flame.scale.set(1, f, 1); lit.userData.halo.material.opacity = 0.75 * f; }
    }

    function leave() { epoch++; busy = false; if (choosing) choosing.end(null); coming = null; over = null; alone = 0; due = FIRST; waited = 0; cast(); folk.order(null); }
    return {
        busy: () => busy, choosing: () => !!choosing,
        frame(seconds, isHere, free, hour = 12) {
            clock += seconds; for (const w of [...waits]) if (clock >= w.at) { waits.delete(w); w.done(); }
            if (isHere !== here) { here = isHere; if (!here) leave(); }
            tobiasFrame(seconds, here && standing(marks() ?? {}).escaped, hour);
            if (!here || !marks()) return;
            const st = stand(); let spot = null;
            if (clock - kept > 0.5) {
                kept = clock; send(); setWonder(st.doubts);
                const id = askedOf(all())[0]; if (id && over?.id !== id) over = { id, near: id === 'clive' || far(folk.at('clive')) < HEARS };   // (how near he is while one asks: not afterwards)
            }
            if (choosing && clock > choosing.until) choosing.end(null);
            quiet = free && !busy ? quiet + seconds : 0;
            if (!busy) held = null; else if (held && innerWidth < 761) show(held);   // (on a small screen the picture would go back to oneself)
            if (ship) { ship.t += seconds; const k = Math.max(0, 1 - ship.t / 9); ship.g.position.z = k * k * 60; for (const f of ship.r.ticks) f({}, clock, seconds); }
            const back = st.been && !all()[`whole.back${st.round}`];
            if (back) {   // home again: he is the first to say hello
                if (!coming && quiet > 1) { const p = spotBy(); if (p) coming = { spot: p, by: [me().at[0], me().at[2]], since: clock }; } spot = coming?.spot ?? null;
                const at = folk.at('clive'); if (quiet > 1.5 && far(at) < BY + 1.2) { keep([`whole.back${st.round}`]); lived(async () => { turnTo(at); look([(at[0] + me().at[0]) / 2, (at[1] + me().at[2]) / 2], 9); await perform(BOAT.back); }).then(() => { coming = null; }); } else if (quiet > 25) { keep([`whole.back${st.round}`]); coming = null; }
            } else if (st.worry >= FETCHED) {   // it comes, and waits, and is not going to go without one
                coming = null; if (!ship && !busy && quiet > 2) dock();
                if (ship) {
                    spot = PIER; if (free && !busy) waited += seconds;
                    if (ship.t > 7 && quiet > 0.6 && far(WAY) < 7 && clock - lastAsk > 7) { lastAsk = clock; boarding(); }
                    else if (!busy) { const i = WAITS.findLastIndex(w => waited > w); if (i > last) { last = i; if (i === 2) lived(() => taken(BOAT.fetched)); else notice(BOAT.waits[i]); } }
                }
            } else {
                if (over && quiet > 1.5) { const o = over; keep(['whole.told.' + o.id]); over = null; if (o.near) lived(async () => { const s = stand(); keep(raised(s)); along = 0; turnTo(folk.at('clive')); await perform(heard(s)); }); }
                if (free && !busy) alone += seconds;
                if (!coming && !busy && alone > due && quiet > 1) { due = alone + 1; const p = spotBy(); if (p) coming = { spot: p, by: [me().at[0], me().at[2]], since: clock }; }
                if (coming && !busy) {
                    if (far(coming.by) > 1.2) { const p = spotBy(); if (p) { coming.spot = p; coming.by = [me().at[0], me().at[2]]; } }
                    const at = folk.at('clive');
                    if (free && quiet > 0.5 && far(at) < BY + 0.8 && Math.hypot(at[0] - coming.spot[0], at[1] - coming.spot[1]) < 0.5) visit();
                    else if (clock - coming.since > COMES) { coming = null; alone = 0; due = AGAIN; }   // (one is busy, or gone: another time, and no harm in it)
                }
                spot = coming?.spot ?? null;
            }
            folk.order(spot && me() ? { spots: { clive: spot }, to: [me().at[0], me().at[2]] } : null);
        },
        debug: { stand, choose: (id) => choosing?.end(id), list: () => choosing?.list ?? null, come: () => { due = 0; alone = 1; }, state: () => ({ busy, quiet, alone, due, coming, over, ship: !!ship, waited, no, along, visits, pend: [...pend] }), keep },
    };
}
