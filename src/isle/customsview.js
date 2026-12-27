// The ways of the home island (customs.js) as they are seen and gone through: the bell, and everybody turned to the sea;
// what they come together for by the pier; the white boat that fetches whoever is thought to be tired; and Tobias, once
// one has been where it goes. What one can do is asked in the panel's place (homeverbs.js talk); to say nothing is to act along.
//
//   const ways = customsView({ scene, groundAt, sea, me, folk, words, mine, panel, cue, bell, notice, marks, did, fetch, rest, body, show })
//       folk: the islanders (folk.js: at, head, say, order) · marks(): the marks on one's sheet, or null · did(names): kept on it
//       fetch(), rest(): taken away — to Early Release; or, once one has got out of there, only for a while · body(look): a person
//   ways.frame(seconds, here, free)   here: one is on the home island · free: nothing else is going on (the panel is there, nobody is talked with)
//   ways.busy()
import * as THREE from 'three';
import { putUp } from '../adventure/props.js';
import { colorOf } from '../said.js';
import { HOME_STORY, SITES } from './homestory.js';
import { BOARD, BOAT, CALL, FETCHED, MEET, MEETINGS, MEETS, NAMES, RESTED, SEA, SIGHT, TOLLS, WELL, boat, choices, chosen, eased, goneMark, missed, momentAt, raised, setWonder, standing, toldOf } from './customs.js';

const TOLL = 311, THINK = 14, BERTH = [-7.6, 61.5], ROWS = { wren: [-2, 48.4], hollis: [-6.2, 48.4], juno: [-2.1, 45.8], tamsin: [-6.1, 45.8] }, WAY = [-4.1, 47.4], WAITS = [70, 140, 200];
export function customsView({ scene, groundAt, sea, me, folk, words, mine, panel, cue, bell, notice, marks, did, fetch, rest, body, show }) {
    const pend = new Set(), waits = new Set();
    let here = false, free = false, busy = false, clock = 0, kept = 0, sending = false, epoch = 0, forced = null;
    let handled = -1, tolled = -1, called = -1, wanted = 0, along = 0, misses = 0, till = 0, turnedBut = null, spots = null, quiet = 0, choosing = null;
    let ship = null, no = 0, waited = 0, shy = 0, last = -1, lastAsk = 0;
    const all = () => ({ ...marks() ?? {}, ...Object.fromEntries([...pend].map(m => [m, true])) }), stand = () => standing(all());
    const keep = (list) => { for (const m of list) pend.add(m); };
    async function send() { const on = marks(); if (!on || sending) return; for (const m of [...pend]) if (on[m]) pend.delete(m); if (!pend.size) return; sending = true; try { await did([...pend]); } finally { sending = false; } }
    const wait = (s) => new Promise(done => waits.add({ at: clock + s, done }));
    const far = (p) => { const m = me(); return m ? Math.hypot(m.at[0] - p[0], m.at[2] - p[1]) : Infinity; };
    function witness() { let best = null, d = SIGHT; for (const f of folk.all()) if (NAMES[f.npc.id] && far(f.at) < d) { d = far(f.at); best = f.npc.id; } return best; }
    const turnTo = (p) => { const m = me(); if (!m) return; m.goal = null; m.yaw = Math.atan2(-(p[0] - m.at[0]), -(p[1] - m.at[2])); };
    const headOf = (id) => { const h = folk.head(id) ?? [MEET.at[0], groundAt(...MEET.at) + 2, MEET.at[1]]; return [h[0], h[1] + 0.5, h[2]]; };
    async function perform(script) {
        const own = epoch;
        for (const [who, text] of script) { if (own !== epoch) return; await (who === 'me' ? mine(text) : words.say(text, { color: colorOf(who), at: () => headOf(who), speak: (t) => folk.say(who, t) })); }
    }
    // What one does: asked in the panel's place. → the choice, or null: one has said nothing
    function ask(list, seconds) {
        return new Promise((done) => {
            const end = (id) => { if (choosing !== it) return; choosing = null; panel().talk(null); done(id); }, it = choosing = { until: clock + seconds, end, list };
            panel().talk(list, null, (id) => { if (list.some(l => l[0] === id)) end(id); });
        });
    }
    const told = (before) => { const w = stand().worry; if (w > before && BOARD[w]) { cue(w >= FETCHED ? 'radio_static' : 'plate_click'); notice(BOARD[w]); } else if (w < before && !w) notice(WELL); };
    async function lived(run) { if (busy) return; busy = true; const own = epoch; try { await run(() => own === epoch); } finally { if (own === epoch) busy = false; } }

    const look = ([x, z], away, turn = 0.35) => { held = { at: [x, Math.max(sea, groundAt(x, z)) + 1, z], far: away, up: 0.62, back: 0.8, turn }; show(held); };
    let held = null;   // (on a small screen the picture would go back to oneself: held there till it is over)

    // ---------- the bell ----------
    const rung = (m) => lived(async (still) => {
        const st = stand(); till = Math.max(till, clock + 5);
        if (!st.seen) {   // the first time: one's own feet know it already
            await wait(1.2); if (!still()) return; turnTo(SEA); till = clock + 5; await wait(4.6); if (!still()) return;
            keep(['whole.seen', 'whole.b1']); const by = witness();
            await perform([['me', 'My feet have turned me round. Everybody is looking at the sea.'], ...(by ? [[by, 'There. Isn’t that better?']] : [])]); return;
        }
        await wait(0.8); if (!still()) return; till = clock + THINK;
        const id = await ask(choices(m, st), THINK); if (!still()) return; const by = witness();
        if (id === null || id === 'along') { turnTo(SEA); till = clock + 3.4; }
        const did = chosen(m, st, id ?? 'along', by); keep(did.marks);
        if (did.kind === 'along') { await wait(3.2); if (still() && by) ease(); return; }
        along = 0; if (by && st.been && by !== 'hollis' && far(folk.at('hollis') ?? [999, 0]) < 34) { turnedBut = 'hollis'; }
        till = clock + 9; if (by) till = clock + 1.6; await wait(by ? 1.5 : 0.4); if (!still()) return; await perform(did.script);
        if (still() && turnedBut) { await mine('Hollis had not turned, either. He saw me see it.'); }
        turnedBut = null; if (still()) told(st.worry);
    });
    function ease() { const st = stand(); along++; const m = eased(st, along); if (m.length) { along = 0; keep(m); told(st.worry); } }

    // ---------- together, by the pier ----------
    const met = (m) => lived(async (still) => {
        const M = MEETINGS[m.id], st = stand(); turnTo(MEET.at); misses = 0; look(MEET.at, 15);
        await perform(M.open); if (!still()) return;
        const id = await ask(choices(m, st), THINK + 6); if (!still()) return;
        const got = chosen(m, st, id ?? M.along[0][0], 'wren'), said = choices(m, st).find(c => c[0] === (id ?? M.along[0][0]))[1]; keep(got.marks);
        if (m.id === 'photo') { cue('ui_find'); }
        await perform([['me', id ? said : 'I hear myself say it before I have thought of it. ' + said], ...got.script]); if (!still()) return;
        if (got.kind === 'along') ease(); else { along = 0; told(st.worry); }
    }).then(() => { spots = null; });

    // ---------- the white boat ----------
    function dock() {
        if (ship) return; const r = putUp('whiteboat', ...BERTH, Math.PI / 2, {}, { mid: [0, 0], groundAt, sea }), g = new THREE.Group(); g.add(r.group); scene.add(g); ship = { g, r, t: 0 };
        for (const [i, hz] of [523, 523, 392].entries()) wait(i * 0.7).then(() => bell(hz, [BERTH[0], 0, BERTH[1]], 0.8)); waited = 0; no = 0; last = -1;
    }
    function cast() { if (!ship) return; scene.remove(ship.g); ship.g.traverse(o => { o.geometry?.dispose?.(); }); ship = null; spots = null; }
    const taken = async (script) => { await perform(script); const st = stand(); keep([goneMark(st)]); await wait(1.2); for (let i = 0; i < 8 && pend.size; i++) { await send(); await wait(0.4); } along = 0; const out = st.escaped; epoch++; busy = false; cast(); if (out) { await rest(); mine(RESTED[st.round % RESTED.length]); } else fetch(); };
    const boarding = () => lived(async (still) => {
        const st = stand(); turnTo(ROWS.juno); look([-5.4, 57.5], 25, -0.5); let step = boat(st);
        await perform(step.script);
        while (still()) {
            const id = await ask(step.choices, 30); if (!still()) return; if (id === null) { lastAsk = clock; return; }
            const said = step.choices.find(c => c[0] === id)[1]; step = boat(st, id, no); if (id === 'no') no++;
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
        const [x, z] = SITES.tobias, y = groundAt(x, z), out = till > clock ? SEA : far([x, z]) < 5 ? [me().at[0], me().at[2]] : [x + 4, z + 20], to = Math.atan2(-(out[0] - x), -(out[1] - z));
        p.root.position.set(x, y, z); p.root.rotation.y += Math.atan2(Math.sin(to - p.root.rotation.y), Math.cos(to - p.root.rotation.y)) * Math.min(1, seconds * 6); p.move('Idle', { speed: 0 }); p.update(seconds);
        if (lit.visible) { lit.position.set(x + 0.55, groundAt(x + 0.55, z + 0.35), z + 0.35); const f = 1 + Math.sin(clock * 13) * 0.06 + Math.sin(clock * 7.3) * 0.08; lit.userData.flame.scale.set(1, f, 1); lit.userData.halo.material.opacity = 0.75 * f; }
    }

    function leave() { epoch++; busy = false; if (choosing) { const c = choosing; c.end(null); } till = 0; spots = null; turnedBut = null; misses = 0; waited = 0; cast(); folk.order(null); }
    return {
        busy: () => busy, choosing: () => !!choosing,
        frame(seconds, isHere, isFree, hour = 12) {
            clock += seconds; for (const w of [...waits]) if (clock >= w.at) { waits.delete(w); w.done(); }
            if (isHere !== here) { here = isHere; if (!here) leave(); }
            tobiasFrame(seconds, here && standing(marks() ?? {}).escaped, hour);
            if (!here || !marks()) return;
            free = isFree; const st = stand();
            if (clock - kept > 0.5) { kept = clock; send(); setWonder(st.doubts); }
            if (choosing && clock > choosing.until) choosing.end(null);
            quiet = free && !busy ? quiet + seconds : 0;
            if (!busy) held = null; else if (held && innerWidth < 761) show(held);
            if (ship) { ship.t += seconds; const k = Math.max(0, 1 - ship.t / 9); ship.g.position.z = k * k * 60; for (const f of ship.r.ticks) f({}, clock, seconds); }
            // back from there: they are all at the pier
            if (st.been && !all()[`whole.back${st.round}`] && quiet > 1.5) { keep([`whole.back${st.round}`]); spots = ROWS; lived(async (still) => { await wait(2); if (still() && witness()) await perform([['juno', 'Welcome home! Look at you. So rested!'], ['wren', 'We hardly knew that you were gone, love.']]); if (still()) spots = null; }); }
            // thought too tired: it comes, and waits, and is not going to go without one
            if (st.worry >= FETCHED) {
                if (!ship && !busy && quiet > 2) dock();
                if (ship) {
                    spots = ROWS; if (free && !busy) waited += seconds;
                    if (ship.t > 7 && quiet > 0.6 && far(WAY) < 7 && clock - lastAsk > 7) { lastAsk = clock; boarding(); }
                    else if (!busy) { const i = WAITS.findLastIndex(w => waited > w); if (i > last) { last = i; if (i === 2) { lived(() => taken(BOAT.fetched)); } else { cue('plate_click'); notice(i ? 'From the board by the pier, very warmly: “THE BOAT IS STILL WAITING. SO ARE ALL OF US.”' : 'From the board by the pier: “THE BOAT IS WAITING. THERE IS NO HURRY AT ALL.”'); } } }
                }
            } else {
                // asked why, in a talk: they tell one another
                const why = quiet > 3 && clock - shy > 20 ? toldOf(all())[0] : null; if (why) { shy = clock; keep(['whole.told.' + why, ...raised(st)]); told(st.worry); if (st.worry === 0) notice('Behind me, somebody says something to somebody else. They stop when I look round.'); }
                const m = forced ?? momentAt(Date.now());
                if (m?.id === 'bell') {
                    if (tolled !== m.n && m.since < 5000) { tolled = m.n; till = clock + TOLLS / 1000; for (let i = 0; i < 4; i++) wait(i * 1.7).then(() => { if (here) bell(TOLL, [1.5, 0, 45], 1); }); }
                    if (handled !== m.n && m.since < TOLLS - 6000 && quiet > 0.4) { handled = m.n; rung(m); }
                } else if (m) {
                    if (called !== m.n && m.since < CALL / 2) { called = m.n; wanted = 0; cue('radio_static'); notice(MEETINGS[m.id].call); bell(TOLL * 1.5, [1.5, 0, 45], 0.8); }
                    if (called === m.n && handled !== m.n) {
                        spots = MEET.spots; if (free) wanted += seconds;
                        const there = Object.entries(MEET.spots).every(([id, p]) => { const at = folk.at(id); return at && Math.hypot(at[0] - p[0], at[1] - p[1]) < 1; });
                        if (far(MEET.at) < MEET.r && quiet > 0.6 && (there || m.since > CALL)) { handled = m.n; met(m); }
                        else if (m.since > CALL + MEETS - 2000 && !busy) { handled = m.n; spots = null; if (wanted > 60 && quiet > 1) { misses++; const x = missed(st, misses); keep(x.marks); if (misses > 1) misses = 0; lived(async () => { if (witness()) await perform(x.script); told(st.worry); }); } }
                    }
                } else if (!busy) spots = null;
            }
            folk.order(me() ? { out: till > clock ? SEA : null, but: turnedBut, spots, mid: spots === ROWS ? null : MEET.at, to: [me().at[0], me().at[2]] } : null);
        },
        debug: { stand, choose: (id) => choosing?.end(id), list: () => choosing?.list ?? null, force: (m) => { forced = m && { since: 0, n: Math.floor(Math.random() * 1e6) + 7, ...m }; }, state: () => ({ busy, free, quiet, till: till - clock, spots: !!spots, ship: !!ship, waited, no, along, misses, pend: [...pend] }), keep },
    };
}
