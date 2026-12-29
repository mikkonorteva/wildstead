// An adventure island on the screen: whatever its file (maybe.js) says is there is put up, its people stand and walk in
// it, and one points, says what to do, and goes and does it. What follows from what is engine.js's; the panel is
// isle/verbs.js; words stand over heads (said.js). Nothing here knows of any one island.
//
//   const view = adventureView(A, { scene, groundAt, sea, me, words, layer, stuff, personOf, fixLook, whenPeople, babble, cue, show, has, mark, noted, notice, go, carry, home, boat })
//       go(at, run): one walks there, and then run() · carry(at): one is there, after a moment of dark · home(says): it is over
//       boom(at, reach): something goes up there
//   view.solids() · view.frame(seconds, now, here) · view.on() · view.targets() · view.point(t) · view.click(t, second) · view.key(k)
import * as THREE from 'three';
import { beamAt, isShown, story, VERBS } from './engine.js';
import { beam } from './beam.js';
import { castOf } from './cast.js';
import { putUp } from './props.js';
import { speechOf, voiceOf } from '../speech.js';
import { verbPanel } from '../isle/verbs.js';
import { colorOf, sayer } from '../said.js';
import { lamp } from '../lamps.js';
import { cityStuff, solidOf } from '../stuff.js';
import { glance } from '../lookout.js';

let houseStuff = null;   // (what houses are made of)
const LIGHTS = 5, HEAD = 1.95, SEATED = 1.6;

// How things stood when one was last there; and, on an island that keeps one (A.held), where in the world one was when the
// game was shut: there one is again when it is opened. Null: one is not kept anywhere.
const keptAs = (A) => 'wildstead.story.' + A.id, spotAs = (A) => keptAs(A) + '.at';
function lastOf(A, G) { try { const k = JSON.parse(localStorage.getItem(keptAs(A))); if (k && Array.isArray(k.has)) return { ...G.fresh(), ...k }; } catch { /* anew */ } return G.fresh(); }
export function keptIn(A) {
    if (!A.held) return null; let p = null; try { p = JSON.parse(localStorage.getItem(spotAs(A))); } catch { /* nowhere */ } if (!Array.isArray(p)) return null;
    const G = story(A), w = G.wakes(lastOf(A, G), p); return w && [A.at[0] + w[0], A.at[1] + w[1]];
}
export function adventureView(A, { scene, groundAt, sea, me, project, layer, stuff, personOf, fixLook, whenPeople, babble, cue, show, has, mark, noted = async () => {}, notice, go, carry, home, boat, boom = () => {}, myLook = () => null, wayTo = () => null, sight = () => true, arm = () => null, trade = async () => false, find = async () => false, raid = async () => null, left = () => {} }) {
    const G = story(A), [X, Z] = A.at, group = new THREE.Group(), fixed = [], lamps = [], ticks = [], toggled = [], movers = {};
    scene.add(group);
    const world = (p, y = 0) => [X + p[0], groundAt(X + p[0], Z + p[1]) + y, Z + p[1]];
    // The square metres that have a floor on them, or a slab, a rug, a step: whatever lies level and low (verdure.js grows round it).
    const covered = new Set(), va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), vn = new THREE.Vector3(), ve = new THREE.Vector3();
    const cover = (g) => { g.updateMatrixWorld(true); g.traverse((o) => {
        const p = o.isMesh && o.geometry?.attributes.position, idx = p && o.geometry.index; if (!p) return;
        for (let i = 0, n = idx ? idx.count : p.count; i + 2 < n; i += 3) {
            const at = (v, k) => v.fromBufferAttribute(p, idx ? idx.getX(i + k) : i + k).applyMatrix4(o.matrixWorld); at(va, 0); at(vb, 1); at(vc, 2);
            vn.subVectors(vb, va).cross(ve.subVectors(vc, va)); const area = vn.length() / 2; if (area < 0.03 || Math.abs(vn.y) < area * 1.8) continue;
            const low = va.y - groundAt(va.x, va.z); if (low < -0.3 || low > 0.7) continue;
            const m = Math.min(60, Math.ceil(Math.max(va.distanceTo(vb), vb.distanceTo(vc), vc.distanceTo(va)) / 0.45));
            for (let u = 0; u <= m; u++) for (let v = 0; v <= m - u; v++) { const a = u / m, b = v / m, c = 1 - a - b; covered.add(Math.floor(va.x * a + vb.x * b + vc.x * c) + ',' + Math.floor(va.z * a + vb.z * b + vc.z * c)); }
        }
    }); };
    // ---------- what stands there ----------
    const put = (kind, x, z, turn = 0, opts = {}) => {
        const r = putUp(kind, x, z, turn === 2 ? Math.PI : turn, opts, { mid: A.at, groundAt, sea, solid: (m) => solidOf(m, houseStuff ??= cityStuff()) });
        group.add(r.group); cover(r.group); for (const q of r.solids) fixed.push(q); ticks.push(...r.ticks); Object.assign(movers, r.movers);
        for (const l of r.lamps) lamps.push({ ...l, if: opts.if }); if (opts.if) toggled.push({ g: r.group, if: opts.if, solids: r.solids });
    };
    for (const [w, n, e, so] of A.land.paved ?? []) put('paving', (w + e) / 2, (n + so) / 2, 0, { w: e - w, d: so - n });
    for (const [kind, x, z, turn, opts] of A.scenery) put(kind, x, z, turn, opts ?? {});
    for (const P of Object.values(A.places)) for (const e of P.exits) if (e.sign !== false) put('exit', e.at[0], e.at[1] - 0.6, 0, { words: (e.sign ?? (e.name ?? A.places[e.to].name).replace(/^the /, '')).toUpperCase() });
    const lights = Array.from({ length: LIGHTS }, () => { const l = lamp(0xffc270, 0, 15, 1.5); group.add(l); return l; });
    // who is on the watch: a light on the ground that goes round (engine.js: A.watch), and what throws it
    const watch = (A.watch ?? []).map(w => { const l = { at: world(w.path[0], 2.6), power: 2.2, color: 0xfff0c0, if: w.if }; lamps.push(l); return { w, l, t: 0, b: beam(group, [X + w.from[0], groundAt(X + w.from[0], Z + w.from[2]) + w.from[1], Z + w.from[2]], w.r) }; });
    // ---------- the people ----------
    // one of the late: the same clothes, and the wall behind them to be seen through it
    const pale = (root) => root.traverse(o => { if (!o.isMesh) return; o.castShadow = false; o.material = [o.material].flat().map(m => { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.transparent = true; q.opacity = 0.62; if (q.emissive) { q.emissive.setHex(0x5f86b8); q.emissiveIntensity = 0.55; } return q; }); if (o.material.length === 1) o.material = o.material[0]; });
    const folk = {};
    for (const [id, P] of Object.entries(A.people)) { folk[id] = { at: null, yaw: 0, color: P.color ?? colorOf(id), voice: voiceOf(id, P.voice ?? {}), person: null }; whenPeople(() => { folk[id].person = personOf(fixLook(P.look === 'me' ? myLook() ?? {} : P.look), stuff); group.add(folk[id].person.root); if (P.ghost) pale(folk[id].person.root); }); }
    // somebody looks as one does oneself: whatever one puts on
    let same = JSON.stringify(myLook());
    function likeMe() {
        const look = myLook(), k = JSON.stringify(look); if (!look || k === same) return; same = k;
        for (const [id, P] of Object.entries(A.people)) if (P.look === 'me' && folk[id].person) { const was = folk[id].person, p = personOf(fixLook(look), stuff); p.root.position.copy(was.root.position); p.root.rotation.copy(was.root.rotation); p.root.visible = was.root.visible; group.remove(was.root); was.dispose(); group.add(p.root); folk[id].person = p; }
    }
    // (an extra is [x, z, yaw, sits, seed, when], or { seed, at: (s) => ({ at, yaw, sits, lies, rides, does, holds }) or null }: the same person, wherever they are by now)
    const mute = (A.extras ?? []).map((x) => { const [ex, ez, yaw, sits, seed, when] = Array.isArray(x) ? x : [0, 0, 0, false, x.seed], e = { at: null, yaw: 0, person: null, wants: Array.isArray(x) ? (q) => (!when || when(q) ? { at: [ex, ez], yaw, sits } : { at: null }) : (q) => x.at(q) ?? { at: null } }, n = (k) => Math.floor(Math.abs(Math.sin(seed * k)) * 97); whenPeople(() => { e.person = personOf(fixLook({ hair: n(1.3) % 7, hairColor: n(2.1) % 5, top: 3 + n(3.7) % 2, topColor: n(4.9) % 12, bottom: 0, bottomColor: n(5.3) % 6, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: n(6.1) % 5, lashes: seed % 2, ...(x.look ?? {}) }), stuff); group.add(e.person.root); }); return e; });
    for (const [id, V] of Object.entries(A.voices ?? {})) V.heard ??= voiceOf(id, V.voice ?? {});
    const headOf = (who) => { const f = folk[who], m = me(), V = A.voices?.[who]; if (V) return world(V.at, V.h ?? 1.6); if (who === 'me' && pose && m) { const r = m.person.root.position; return [r.x, r.y + (pose.lies ? 0.9 : SEATED), r.z]; } if (f?.at && f.hop > 0.5) { const r = f.person.root.position; return [r.x, r.y + SEATED, r.z]; } return who === 'me' || !f?.at ? (m ? [m.at[0], m.at[1] + HEAD, m.at[2]] : world([0, 0], HEAD)) : world(f.at, f.sits ? SEATED : HEAD); };
    // ---------- how things stand ----------
    let s = lastOf(A, G), whole = null, wrote = 0;   // whole: how things stand when the scene that is on is over. That is what is kept: left in the middle of it, it has happened all the same
    const store = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* it lasts as long as the page */ } };
    const keep = () => { store(keptAs(A), whole ?? s); stay(); }, stay = () => { if (A.held) { const p = here && G.held(whole ?? s) ? mine() : null; store(spotAs(A), p && p.map(v => Math.round(v * 10) / 10)); } };
    let verb = null, first = null, over = null, hot = null, busy = null, talking = null, asked = new Set(), here = false, place = null, last = null, going = null, come = null, cut = 0, ended = false, unseen = 0, hidden = false, seeing = null, shownAt = null, pose = null;
    const clear = () => { verb = null; first = null; };
    const F = A.fight ?? null; let raiding = false, isleWas = false; const doubt = {}, since = {}, tags = {};
    const know = () => { for (const [k, m] of Object.entries(A.from ?? {})) if (!!s[k] !== !!has(m)) s = { ...s, [k]: !!has(m) }; armed(); };
    // (where it may come to a fight, the weapon one has ready is among one's things: used with somebody, it is one)
    const armed = () => { if (!F) return; const a = arm(), had = s.has.includes('arm'); if (a && (!had || s.armName !== a)) s = { ...s, armName: a, has: had ? s.has : ['arm', ...s.has] }; else if (!a && had) s = { ...s, has: s.has.filter(i => i !== 'arm') }; };   // (what one has done elsewhere)
    function sync() { for (const t of toggled) { t.g.visible = !!t.if(s); for (const q of t.solids) { q.high ??= q.top; q.top = t.g.visible ? q.high : q.base; } } paint(); }
    function paint() {
        const target = over ?? hot, v = verb ?? (target ? G.verbFor(target) : null), plain = v === 'Walk to';
        panel.held(verb, target && !plain ? v : null);
        panel.sentence(busy ? '' : first ? (target === first && G.alone(verb, first) ? `${verb} ${G.nameOf(first, s)}` : G.sentence(verb, first, target !== first ? target : null, s)) : verb ? (target ? G.sentence(verb, target, null, s) : verb) : target ? G.sentence(v, target, null, s) : '', !!(target || first));
        panel.items(s.has.map(id => [id, G.nameOf(id, s), A.things[id].icon ?? id]), first);
    }
    // ---------- saying and doing ----------
    const words = sayer({ layer, project }); let epoch = 0;
    const speak = (who, text) => { const V = A.voices?.[who], f = V ? { color: V.color ?? colorOf(who), voice: V.heard } : folk[who], p = who === 'me' ? me()?.person : f?.person; return words.say(text, { color: f?.color, at: () => headOf(who), speak: (t) => { const speech = speechOf(t, { voice: f?.voice ?? voiceOf('me') }); p?.say?.(speech, (note, voice) => babble(note, voice, headOf(who), 1)); return speech; } }); };
    // who is there, and how they get to where they are to be (cast.js)
    const cast = castOf({ A, G, folk, mute, movers, group, world, wayTo: (a, b) => wayTo([X + a[0], Z + a[1]], [X + b[0], Z + b[1]])?.slice(1).map(q => [q[0] - X, q[1] - Z]) ?? null, state: () => s, away: (id) => raiding && !!F?.foes[id], stage: () => (raiding ? G.placeAt(...(mine() ?? [0, 0])) : !here ? null : seeing ? G.placeAt(...seeing) : place) });
    const pause = async (until, most, scene) => { const t0 = performance.now(); while (here && scene === epoch && cut !== scene && performance.now() - t0 < most * 1000 && !until()) await new Promise(r => setTimeout(r, 50)); };
    function doing(clip, seconds, hold = null) { const m = me(); if (!m) return; m.goal = null; m.route = null; m.then = null; m.doing = { clip, tool: hold, rate: 1, until: performance.now() + seconds * 1000 }; }
    // one step that is only to be seen
    async function shown(x, scene) {
        const skip = cut === scene;
        if (x.act) { const by = x.by ?? 'me', t = x.for ?? 1.4; if (skip) return; if (by === 'me') doing(x.act, t, x.hold); else cast.act(by, x.act, t, x.hold); await pause(() => false, t, scene); }
        if (x.walk) {
            const ids = [x.walk].flat(), m = mine() ?? [0, 0], { ways, long } = cast.plan(ids, x, m), at = ids.indexOf('me'); let there = at < 0;
            ids.forEach((id, i) => { if (id !== 'me') cast.lead(id, ways[i], x.pace ?? 1.6, skip); });
            if (!there) { pose = null; const to = ways[at].at(-1), w = world(to); if (skip) there = true; else go([w[0], w[2]], () => { there = true; }); }
            if (!x.on && !skip) await pause(() => there && ids.every(id => id === 'me' || cast.arrived(id)), long / (x.pace ?? 1.6) + 2.5, scene);
        }
        if ('lies' in x || 'rides' in x) { const was = pose; pose = x.lies ? { lies: x.lies, k: 0 } : x.rides ? { rides: x.rides, k: 0 } : null; if (!pose && was && me()) me().person.root.rotation.x = 0; if (skip) { if (pose) pose.k = 1; } else await pause(() => !pose || pose.k >= 1, 1.6, scene); }
        if ('see' in x) { seeing = x.see; const m = mine() ?? [0, 0], p = seeing ?? m, q = shownAt ?? m, cut = Math.hypot(p[0] - q[0], p[1] - q[1]) > 32; shownAt = seeing; if (seeing) show({ cut, at: world(seeing, x.y ?? 0.8), far: x.far ?? 26, up: x.up ?? 0.55, back: x.back ?? 0.84, turn: x.turn ?? 0 }); else if (place) look(cut); }
        if (x.wait) await pause(x.wait === 'cast' ? cast.still : () => false, x.wait === 'cast' ? x.most ?? 12 : x.wait, scene);
    }
    // oneself, lying or sitting in something: where main.js has just put one's figure, it is put another way
    const own = {};
    function mine1(seconds) {
        const m = me(), r = m?.person?.root; if (!r) return; if (own.quilt) own.quilt.visible = false; if (!pose || !here) { if (r.rotation.x) r.rotation.x = 0; return; }
        pose.k = Math.min(1, pose.k + seconds / 0.9); const k = pose.k * pose.k * (3 - 2 * pose.k), was = [m.at[0], m.at[1], m.at[2]]; m.doing = { clip: pose.lies ? 'Idle' : 'SitBench', rate: 1, until: performance.now() + 300 }; m.goal = null; m.route = null;
        cast.posed(r, was, m.yaw - Math.PI, pose, k); if (pose.lies) cast.cover(own, pose.lies, k);
    }
    async function perform(script) {
        if (whole) s = whole; whole = G.run(s, script); keep(); const mine = ++epoch; busy = true; paint(); let i = 0, brawl = false;
        for (; i < script.length; i++) {
            const x = script[i]; if (!here || mine !== epoch) break;
            if (x.say) { if (cut !== mine) await speak(x.who, x.say); continue; }   // (cut: the rest of the scene is not waited for)
            if (x.cue) { cue(x.cue); continue; }
            if (x.buy) { const sold = await trade(x.buy, x.for); if (sold === true) { cue('ui_find'); armed(); continue; } const no = G.steps(sold === 'has' ? x.owned ?? x.poor : x.poor, s)[0];   // (nobody is sold a second one of what they carry)
            if (no) await speak(no.who, no.say); break; }
            if (x.find) { await find(x.find, x.things); armed(); continue; }
            if (x.fight) { brawl = true; continue; }
            if (isShown(x)) { await shown(x, mine); if (!here || mine !== epoch) break; }
            if (x.get && talking && cut !== mine && folk[talking]?.at) await shown({ act: 'Give', by: talking, for: 1.2 }, mine);   // (what one is given is seen being given)
            s = G.apply(s, x); sync(); (x.boom ?? []).forEach(([bx, bz, r], n) => setTimeout(() => boom(world([bx, bz], 0.4), r), n * 170));
            if (x.carry) { going = null; pose = null; cast.free(); await carry(world(x.carry)); seeing = shownAt = null; cast.snap(); enter(true); }
            if (x.end) { i++; break; }
        }
        for (; i < script.length; i++) if (!script[i].say && !script[i].cue && mine === epoch) s = G.apply(s, script[i]);
        if (mine === epoch) { whole = null; keep(); cast.free(); if (pose && !s.over) pose = null; if (seeing && here && !s.over) { seeing = shownAt = null; look(true); } } sync(); if (mine === epoch) { busy = null; paint(); } if (s.over && here) finish(); else if (brawl && here && mine === epoch) brawlNow();
    }
    // ---------- a fight ----------
    const seers = () => { const m = mine(); return !m || !A.eyes ? [] : Object.keys(A.eyes).filter(id => { const f = folk[id]; return f.at && !f.lie && glance(f, m, { open: sight(world(f.at), me().at) }) > 0; }); };
    // From the beginning, as if one had never been here (what one has found and been given elsewhere is still so).
    function again() { clear(); talking = null; panel.talk(null); going = null; place = null; s = G.fresh(); keep(); know(); cast.snap(); sync(); if (here) enter(true); }
    const fighters = () => (F && (here || raiding) ? Object.keys(F.foes).filter(id => folk[id].at && folk[id].person) : []);
    // Those who fight are taken over by it from where they stand (main.js raid); the others run and hide. What came of it is the story's again.
    async function brawlNow(shot = null) {
        if (!F || raiding || !here) return;
        const m = mine(), saw = new Set(seers()), list = fighters().map(id => ({ id, kind: F.foes[id], name: G.nameOf(id, s), at: [X + folk[id].at[0], Z + folk[id].at[1]], yaw: folk[id].yaw, unaware: !saw.has(id) && Math.hypot(folk[id].at[0] - m[0], folk[id].at[1] - m[1]) > 7, lies: folk[id].lie > 0.5 }));
        if (!list.length) return;
        talking = null; panel.talk(null); clear(); raiding = true; s = { ...s, raid: true }; for (const id in doubt) doubt[id] = 0;
        const came = await raid(A, list, shot, () => { for (const o of list) folk[o.id].person.root.visible = false; });
        raiding = false; if (came === 'lost') { again(); return; }   // (one is dead: main.js died)
        s = { ...s, raid: false, turns: {} }; cast.snap(); sync();
        for (let i = 0; i < 60 && !here && isleWas; i++) await new Promise(r => setTimeout(r, 50));
        if (came && here) { armed(); perform(G.steps(F[came], s)); }
    }
    // who comes to notice one: a question over their heads, and then it is not one any more
    function wary(seconds) {
        const m = here && !raiding && !busy && !talking ? mine() : null, fast = (me()?.speed ?? 0) > 3;
        for (const [id, E] of Object.entries(A.eyes ?? {})) {
            const f = folk[id], on = m && f.at && !f.lie && (!E.if || E.if(s)), n = on ? glance(f, m, { open: sight(world(f.at), me().at), running: fast }) : 0;
            doubt[id] = m ? Math.max(0, Math.min(1, (doubt[id] ?? 0) + (n || -0.4) * seconds)) : 0; mark1(id, doubt[id]);
            if (doubt[id] >= 1) { doubt[id] = 0; mark1(id, 0); const p = me(); p.goal = null; p.route = null; p.then = null; going = null; clear(); cue('ui_click'); const e = epoch + 1; perform(G.steps(E.seen, s)).then(() => { if (E.then && here && !raiding && !busy && epoch === e) begin(E.then); }); return; }
        }
        if (m) for (const [id, R] of Object.entries(A.rounds ?? {})) { if (folk[id].moving) continue; const n = s.turns?.[id] ?? 0; since[id] = (since[id] ?? 0) + seconds; if (since[id] > R[n % R.length][3]) { since[id] = 0; s = { ...s, turns: { ...s.turns, [id]: (n + 1) % R.length } }; } }
    }
    function mark1(id, k) {
        let t = tags[id]; if (!t && k <= 0.02) return;
        if (!t) { t = tags[id] = Object.assign(document.createElement('div'), { textContent: '?' }); t.style.cssText = 'position:absolute;left:0;top:0;font:800 26px/1 system-ui;color:#ffe08a;text-shadow:0 1px 3px #000,0 0 8px #000;pointer-events:none;z-index:3'; layer.append(t); }
        const p = k > 0.02 && folk[id].at ? project(world(folk[id].at, HEAD + 0.55)) : null; t.style.display = p ? 'block' : 'none'; if (p) { t.style.opacity = String(Math.min(1, 0.25 + k)); t.style.transform = `translate(${p[0].toFixed(0)}px, ${p[1].toFixed(0)}px) translate(-50%, -100%) scale(${(0.7 + k * 0.7).toFixed(2)})`; }
    }
    // what is in a house is not to be seen from outside it, but through a door or a window
    const hid = (at) => { if (!F) return false; const [x, z] = [at[0] - X, at[2] - Z], m = me(); return F.houses.some(([[a, b, c, d]]) => x > a && x < c + 1 && z > b && z < d + 1) && !!m && !sight(at, m.at); };
    async function finish() {
        const now = has(A.mark); talking = null; cast.snap(); panel.talk(null); await new Promise(r => setTimeout(r, now ? 4200 : 1200));   // (it is looked at going)
        const more = A.leaves?.(s, has) ?? []; if (more.length) await noted(more);   // (what else of it is remembered, elsewhere)
        if (!now) await mark(A.mark, A.gift);   // (kept, and made much of: isle/finale.js)
        const end = G.val(A.end, s); s = G.fresh(); keep(); leave(); here = false; ended = true; panel.show(false); await home(end); sync();
    }
    // ---------- where one is, and where things are ----------
    const mine = () => { const m = me(); return m ? [m.at[0] - X, m.at[2] - Z] : null; };
    function enter(force = false) {   // the place one is in seen its own way; one that is not open yet lets nobody in
        const p = mine(); if (!p) return; const now = G.placeAt(...p);
        if (now && !G.isOpen(now, s)) { const P = A.places[now]; if (!busy) perform(G.steps([P.shut ?? 'This is not the way in.', { carry: G.val(P.back, s) }], s)); return; }
        if (now && (now !== place || force)) { place = now; last = null; come = now; unseen = -2; for (const o of watch) o.t = farFrom(o.w, p); look(); hot = null; paint(); }
    }
    const farFrom = (w, p) => { let best = 0, far = -1; for (let t = 0; t < 40; t += 0.5) { const b = beamAt(w, t), d = Math.hypot(b[0] - p[0], b[1] - p[1]); if (d > far) { far = d; best = t; } } return best; };   // (nobody comes in just under it)
    function watched(seconds) {
        unseen = busy || talking || !here ? Math.min(unseen, 0) : unseen + seconds; const m = here ? mine() : null;   // (a moment to be off again, after a talk)
        for (const o of watch) {
            const on = !!o.w.if(s); o.t += seconds; const b = beamAt(o.w, o.t), at = world(b, 0.09); o.l.at = [at[0], at[1] + 2.4, at[2]]; o.b.show(on, at);
            if (on && m && !busy && !talking && unseen > 1 && place === o.w.in && Math.hypot(m[0] - b[0], m[1] - b[1]) < o.w.r) { going = null; clear(); const p = me(); if (p) { p.goal = null; p.route = null; p.then = null; } perform(G.steps(A.caught, s)); }
        }
    }
    const midOf = (V) => (V.follow ? mine() ?? V.at : V.at);   // (follow: a place too large to be seen at once)
    function look(cut = false) { const V = A.places[place].view, at = world(midOf(V), V.y ?? 0.8); show({ cut, at, far: V.far, up: V.up ?? 0.6, back: V.back ?? 0.8, turn: V.turn ?? 0 }); }
    const personAt = (id) => folk[id].at ?? G.person(id, s).at;
    function spotOf(id) {
        if (A.people[id]) { const w = world(personAt(id)); return { at: w, r: 0.55, h: folk[id].sits ? 1.5 : 1.95 }; }
        const S = G.spots[id], y = S.at[2]; const w = world(S.at, y ?? 0); if (y === undefined) w[1] = Math.max(w[1], sea); return { at: w, r: S.r, h: S.h };
    }
    function standOf(id) {
        if (!A.people[id]) { const S = G.spots[id]; return S.exit ? S.exit.goal ?? S.exit.at : S.stand; }
        const p = personAt(id), m = mine() ?? [p[0], p[1] + 2], P = A.people[id], from = G.val(P.stand, s); if (from) return from;
        const sits = folk[id].sits, dx = sits ? Math.sin(folk[id].yaw) : m[0] - p[0], dz = sits ? Math.cos(folk[id].yaw) : Math.max(0.4, m[1] - p[1]), d = Math.hypot(dx, dz) || 1, far = sits ? 1.9 : 1.6; return [p[0] + dx / d * far, p[1] + dz / d * far];
    }
    function perhaps(v, a, b = null) {
        clear(); if (F && a === 'arm' && b && v === 'Use' && F.foes[b]) { paint(); brawlNow({ quiet: true }); return; }
        const goal = b && !s.has.includes(b) ? b : !s.has.includes(a) ? a : null;
        const now = () => {
            const m = me(); if (!m || !here || busy) return; if (goal && G.kindOf(goal) !== 'exit') { const [x, , z] = spotOf(goal).at; if (Math.hypot(x - m.at[0], z - m.at[2]) > 0.1) m.yaw = Math.atan2(-(x - m.at[0]), -(z - m.at[2])); }
            if (goal && G.spots[goal]?.boat && v !== 'Look at') { boat(); return; }
            const x = G.spots[goal]?.exit; if (x && v !== 'Look at') { if (x.carry) perform([{ carry: x.carry }]); return; }
            const r = G.act(A.eyes ? { ...s, seen: seers() } : s, v, a, b); if (r.talk) begin(r.talk); else perform(seenDoing(v, a, b, r.script));
        };
        paint(); if (!goal || v === 'Look at') { now(); return; }
        const to = standOf(goal), x = G.spots[goal]?.exit;
        if (x && !x.carry && last === goal) { last = null; perform([{ carry: x.goal }]); return; }   // (an exit asked for twice: there at once)
        last = x ? goal : null; const w = world(to); go([w[0], w[2]], now, !!x);
    }
    // what comes of what one does is seen being done: a hand put out, something handed over
    const seenDoing = (v, a, b, script) => (v === 'Look at' || v === 'Talk to' || v === 'Walk to' || !script.some(x => !x.say) || script.some(isShown) ? script : [{ act: v === 'Give' && A.people[b] ? 'Give' : 'Gather', for: 0.9 }, ...script]);
    async function begin(who) { talking = who; asked = new Set(); panel.talk([]); await perform(G.steps(A.people[who].talk.hello, s)); offer(who); }
    function offer(who) { if (talking !== who) return; if (!here || busy) { talking = null; panel.talk(null); paint(); return; } panel.talk(G.lines(s, who), asked); }
    async function say(id) {
        const who = talking; if (!who || busy) return; const mineSaid = G.lines(s, who).find(l => l[0] === id); if (!mineSaid) return; const r = G.ask(s, who, id);
        if (!r.script.some(x => x?.buy)) asked.add(id); panel.talk([]); await perform([{ who: 'me', say: mineSaid[1] }, ...r.script]);
        if (talking !== who) return; if (r.ends) { talking = null; panel.talk(null); paint(); } else offer(who);
    }
    function chosen(id, second = false) {
        if (words.on()) { words.next(); return; } if (busy || talking) return;
        if (second) { perhaps('Look at', id); return; }
        if (first) { if (id === first && G.alone(verb, first)) { perhaps(verb, first); return; } if (id === first || G.kindOf(id) === 'exit') { clear(); paint(); return; } perhaps(verb, first, id); return; }
        const v = G.kindOf(id) === 'exit' || G.spots[id]?.boat ? 'Walk to' : verb ?? G.verbFor(id);
        if (v === 'Give' && !s.has.includes(id)) { clear(); perform([{ who: 'me', say: 'I would have to have it first.' }]); return; }
        if (G.twoFor(v, id, s)) { verb = v; first = id; paint(); return; }
        perhaps(v, id);
    }
    const panel = verbPanel({ verbs: VERBS, verb: (v) => { if (busy || talking) return; first = null; verb = verb === v ? null : v; paint(); }, item: chosen, say, over: (id, quiet) => { over = id; if (!quiet) paint(); } });
    sync();
    function leave() { epoch++; pose = null; seeing = shownAt = null; cast.free(); cast.snap(); if (whole) { s = whole; whole = null; keep(); } words.clear(); busy = null; talking = null; clear(); hot = over = place = null; panel.talk(null); }

    return {
        solids: () => fixed, covers: () => covered, on: () => here, looksAway: () => here && !!seeing, sky: () => (here ? s.sky ?? A.sky?.(s) ?? null : null),
        wears: () => (here ? A.wears?.(s) ?? null : null),   // (what one has been given to wear, over one's own: values of a look)
        frame(seconds, now, isle) {
            group.visible = isle; if (!isle) ended = false; const h = isle && !!me() && !ended && !raiding; if (isleWas && !isle) left(); isleWas = isle;
            if (h !== here) { here = h; panel.show(here); if (here) { s = { ...s, sky: null }; if (s.raid) s = { ...s, raid: false }; know(); sync(); enter(true); if (s.over) finish(); } else leave(); }
            if (!isle) return;
            likeMe(); words.frame(); const mine0 = here ? mine() : null, stand0 = mine0 && [...mine0, me().at[1], me().yaw]; for (const t of ticks) t(s, now, seconds, stand0); if (!busy) enter(); if (come && !busy && !talking) { const q = G.enter(s, come); come = null; if (q.length) perform(q); }
            if (A.held && here && now - wrote > 2) { wrote = now; stay(); }
            if (F || A.eyes) wary(seconds); watched(seconds); { const p = me()?.person, hide = here && !!s.aboard && !s.over; if (p && hide !== hidden) { hidden = hide; p.root.visible = !hide; } }
            const m = mine() ?? [0, 0];
            cast.frame(seconds, m); mine1(seconds);
            // the lamps nearest to where one is are lights; the rest only glow
            const V = seeing ?? (place ? midOf(A.places[place].view) : m), L0 = seeing ?? m, close = lamps.filter(l => !l.if || l.if(s)).map(l => [Math.hypot(l.at[0] - X - (L0[0] + V[0]) / 2, l.at[2] - Z - (L0[1] + V[1]) / 2) - l.power * 3, l]).sort((a, b) => a[0] - b[0]);
            lights.forEach((L, i) => { const l = close[i]?.[1]; if (!l) { L.intensity = 0; return; } L.position.set(...l.at); L.color.setHex(l.color); L.intensity = l.power * 9; });
        },
        // one is kept here, and says so: whoever would row one off asks first (main.js: rowTo)
        stays() { if (!here || !G.held(s)) return false; if (!busy && !talking) { clear(); perform(G.steps(A.held.says, s)); } return true; },
        targets: () => (here && place ? G.there(s, place).map(id => ({ kind: 'story', key: 'story.' + id, id, name: G.nameOf(id, s), ...spotOf(id) })).filter(t => !hid(t.at)) : []),
        // (for a shot through one's own eyes: who could be hit, and what comes of it)
        fighters: () => fighters().map(id => ({ id, at: folk[id].person.root.position.toArray(), h: 1.7, r: 0.3, yaw: folk[id].yaw })), attacked: (shot) => brawlNow(shot), again,
        point(t) { const id = t?.kind === 'story' ? t.id : null; if (id !== hot) { hot = id; paint(); } },
        click(t, second = false) {
            if (!here) return false; if (words.on()) { words.next(); return true; } if (busy || talking) return true;
            if (t?.kind === 'story') { chosen(t.id, second); return true; }
            last = null; if (verb) { clear(); paint(); return !!t; } return false;
        },
        key(k) { if (!here) return false; if (words.on() && k === 'escape' && busy) { cut = epoch; words.next(); return true; } if (words.on() && ['escape', ' ', '.', 'enter'].includes(k)) { words.next(); return true; } if (k === 'escape') { if (talking && !busy) { if (G.lines(s, talking).some(l => l[0] === 'bye')) say('bye'); return true; } if (verb) { clear(); paint(); return true; } } return false; },
        debug: { G, state: () => s, set: (n) => { s = { ...G.fresh(), ...n }; keep(); sync(); }, chosen, verb: (v) => { verb = v; first = null; paint(); }, say, busy: () => !!busy, talking: () => talking, skip: () => words.next(), folk, cast, pose: () => pose, seeing: () => seeing, place: () => place, lamps, watch, ways: () => A.way },
    };
}
