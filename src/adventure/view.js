// An adventure island on the screen: whatever its file (maybe.js) says is there is put up, its people stand and walk in
// it, and one points, says what to do, and goes and does it. What follows from what is engine.js's; the panel is
// isle/verbs.js; words stand over heads (said.js). Nothing here knows of any one island.
//
//   const view = adventureView(A, { scene, groundAt, sea, me, words, layer, stuff, personOf, fixLook, whenPeople, babble, cue, show, has, mark, notice, go, carry, home, boat })
//       go(at, run): one walks there, and then run() · carry(at): one is there, after a moment of dark · home(says): it is over
//       boom(at, reach): something goes up there
//   view.solids() · view.frame(seconds, now, here) · view.on() · view.targets() · view.point(t) · view.click(t, second) · view.key(k)
import * as THREE from 'three';
import { beamAt, story, VERBS } from './engine.js';
import { beam } from './beam.js';
import { putUp } from './props.js';
import { speechOf, voiceOf } from '../speech.js';
import { verbPanel } from '../isle/verbs.js';
import { colorOf, sayer } from '../said.js';

const LIGHTS = 5, HEAD = 1.95, SEATED = 1.6;

// How things stood when one was last there; and, on an island that keeps one (A.held), where in the world one was when the
// game was shut: there one is again when it is opened. Null: one is not kept anywhere.
const keptAs = (A) => 'wildstead.story.' + A.id, spotAs = (A) => keptAs(A) + '.at';
function lastOf(A, G) { try { const k = JSON.parse(localStorage.getItem(keptAs(A))); if (k && Array.isArray(k.has)) return { ...G.fresh(), ...k }; } catch { /* anew */ } return G.fresh(); }
export function keptIn(A) {
    if (!A.held) return null; let p = null; try { p = JSON.parse(localStorage.getItem(spotAs(A))); } catch { /* nowhere */ } if (!Array.isArray(p)) return null;
    const G = story(A), w = G.wakes(lastOf(A, G), p); return w && [A.at[0] + w[0], A.at[1] + w[1]];
}
export function adventureView(A, { scene, groundAt, sea, me, project, layer, stuff, personOf, fixLook, whenPeople, babble, cue, show, has, mark, notice, go, carry, home, boat, boom = () => {}, myLook = () => null }) {
    const G = story(A), [X, Z] = A.at, group = new THREE.Group(), fixed = [], lamps = [], ticks = [], toggled = [];
    scene.add(group);
    const world = (p, y = 0) => [X + p[0], groundAt(X + p[0], Z + p[1]) + y, Z + p[1]];
    // ---------- what stands there ----------
    const put = (kind, x, z, turn = 0, opts = {}) => {
        const r = putUp(kind, x, z, turn === 2 ? Math.PI : turn, opts, { mid: A.at, groundAt, sea });
        group.add(r.group); for (const q of r.solids) fixed.push(q); ticks.push(...r.ticks);
        for (const l of r.lamps) lamps.push({ ...l, if: opts.if }); if (opts.if) toggled.push({ g: r.group, if: opts.if, solids: r.solids });
    };
    for (const [w, n, e, so] of A.land.paved ?? []) put('paving', (w + e) / 2, (n + so) / 2, 0, { w: e - w, d: so - n });
    for (const [kind, x, z, turn, opts] of A.scenery) put(kind, x, z, turn, opts ?? {});
    for (const P of Object.values(A.places)) for (const e of P.exits) if (e.sign !== false) put('exit', e.at[0], e.at[1] - 0.6, 0, { words: (e.sign ?? (e.name ?? A.places[e.to].name).replace(/^the /, '')).toUpperCase() });
    const lights = Array.from({ length: LIGHTS }, () => { const l = new THREE.PointLight(0xffc270, 0, 15, 1.5); group.add(l); return l; });
    // who is on the watch: a light on the ground that goes round (engine.js: A.watch), and what throws it
    const watch = (A.watch ?? []).map(w => { const l = { at: world(w.path[0], 2.6), power: 2.2, color: 0xfff0c0, if: w.if }; lamps.push(l); return { w, l, t: 0, b: beam(group, [X + w.from[0], groundAt(X + w.from[0], Z + w.from[2]) + w.from[1], Z + w.from[2]], w.r) }; });
    // ---------- the people ----------
    // one of the late: the same clothes, and the wall behind them to be seen through it
    const pale = (root) => root.traverse(o => { if (!o.isMesh) return; o.castShadow = false; o.material = [o.material].flat().map(m => { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.transparent = true; q.opacity = 0.62; if (q.emissive) { q.emissive.setHex(0x5f86b8); q.emissiveIntensity = 0.55; } return q; }); if (o.material.length === 1) o.material = o.material[0]; });
    const folk = {};
    for (const [id, P] of Object.entries(A.people)) { folk[id] = { at: null, yaw: 0, color: P.color ?? colorOf(id), voice: voiceOf(id, P.voice ?? {}), person: null }; whenPeople(() => { folk[id].person = personOf(fixLook(P.look === 'me' ? myLook() ?? {} : P.look), stuff); group.add(folk[id].person.root); if (P.ghost) pale(folk[id].person.root); }); }
    const mute = (A.extras ?? []).map(([x, z, yaw, sits, seed, when]) => { const e = { at: [x, z], yaw, sits, when, person: null }, n = (k) => Math.floor(Math.abs(Math.sin(seed * k)) * 97); whenPeople(() => { e.person = personOf(fixLook({ hair: n(1.3) % 7, hairColor: n(2.1) % 5, top: 3 + n(3.7) % 2, topColor: n(4.9) % 12, bottom: 0, bottomColor: n(5.3) % 6, shoes: 1, shoeColor: 1, sole: 0, acc: 0, accColor: 0, skin: n(6.1) % 5, lashes: seed % 2 }), stuff); group.add(e.person.root); }); return e; });
    for (const [id, V] of Object.entries(A.voices ?? {})) V.heard ??= voiceOf(id, V.voice ?? {});
    const headOf = (who) => { const f = folk[who], m = me(), V = A.voices?.[who]; if (V) return world(V.at, V.h ?? 1.6); return who === 'me' || !f?.at ? (m ? [m.at[0], m.at[1] + HEAD, m.at[2]] : world([0, 0], HEAD)) : world(f.at, f.sits ? SEATED : HEAD); };
    // ---------- how things stand ----------
    let s = lastOf(A, G), whole = null, wrote = 0;   // whole: how things stand when the scene that is on is over. That is what is kept: left in the middle of it, it has happened all the same
    const store = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* it lasts as long as the page */ } };
    const keep = () => { store(keptAs(A), whole ?? s); stay(); }, stay = () => { if (A.held) { const p = here && G.held(whole ?? s) ? mine() : null; store(spotAs(A), p && p.map(v => Math.round(v * 10) / 10)); } };
    let verb = null, first = null, over = null, hot = null, busy = null, talking = null, asked = new Set(), here = false, place = null, last = null, going = null, come = null, cut = 0, ended = false, unseen = 0, hidden = false;
    const clear = () => { verb = null; first = null; };
    const know = () => { for (const [k, m] of Object.entries(A.from ?? {})) if (!!s[k] !== !!has(m)) s = { ...s, [k]: !!has(m) }; };   // (what one has done elsewhere)
    function sync() { for (const t of toggled) { t.g.visible = !!t.if(s); for (const q of t.solids) { q.high ??= q.top; q.top = t.g.visible ? q.high : q.base; } } paint(); }
    function paint() {
        const target = over ?? hot, v = verb ?? (target ? G.verbFor(target) : null), plain = v === 'Walk to';
        panel.held(verb, target && !plain ? v : null);
        panel.sentence(busy ? '' : first ? G.sentence(verb, first, target !== first ? target : null, s) : verb ? (target ? G.sentence(verb, target, null, s) : verb) : target ? G.sentence(v, target, null, s) : '', !!(target || first));
        panel.items(s.has.map(id => [id, G.nameOf(id, s), A.things[id].icon ?? id]), first);
    }
    // ---------- saying and doing ----------
    const words = sayer({ layer, project }); let epoch = 0;
    const speak = (who, text) => { const V = A.voices?.[who], f = V ? { color: V.color ?? colorOf(who), voice: V.heard } : folk[who], p = who === 'me' ? me()?.person : f?.person; return words.say(text, { color: f?.color, at: () => headOf(who), speak: (t) => { const speech = speechOf(t, { voice: f?.voice ?? voiceOf('me') }); p?.say?.(speech, (note, voice) => babble(note, voice, headOf(who), 1)); return speech; } }); };
    async function perform(script) {
        if (whole) s = whole; whole = G.run(s, script); keep(); const mine = ++epoch; busy = true; paint(); let i = 0;
        for (; i < script.length; i++) {
            const x = script[i]; if (!here || mine !== epoch) break;
            if (x.say) { if (cut !== mine) await speak(x.who, x.say); continue; }   // (cut: the rest of the scene is not waited for)
            if (x.cue) { cue(x.cue); continue; }
            s = G.apply(s, x); sync(); (x.boom ?? []).forEach(([bx, bz, r], n) => setTimeout(() => boom(world([bx, bz], 0.4), r), n * 170));
            if (x.carry) { going = null; await carry(world(x.carry)); enter(true); }
            if (x.end) { i++; break; }
        }
        for (; i < script.length; i++) if (!script[i].say && !script[i].cue && mine === epoch) s = G.apply(s, script[i]);
        if (mine === epoch) { whole = null; keep(); } sync(); if (mine === epoch) { busy = null; paint(); } if (s.over && here) finish();
    }
    async function finish() {
        const now = has(A.mark); talking = null; panel.talk(null); await new Promise(r => setTimeout(r, now ? 4200 : 1200));   // (it is looked at going)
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
    function look() { const V = A.places[place].view, at = world(V.at, V.y ?? 0.8); show({ at, far: V.far, up: V.up ?? 0.6, back: V.back ?? 0.8, turn: V.turn ?? 0 }); }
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
        clear(); const goal = b && !s.has.includes(b) ? b : !s.has.includes(a) ? a : null;
        const now = () => {
            const m = me(); if (!m || !here || busy) return; if (goal && G.kindOf(goal) !== 'exit') { const [x, , z] = spotOf(goal).at; if (Math.hypot(x - m.at[0], z - m.at[2]) > 0.1) m.yaw = Math.atan2(-(x - m.at[0]), -(z - m.at[2])); }
            if (goal && G.spots[goal]?.boat && v !== 'Look at') { boat(); return; }
            const x = G.spots[goal]?.exit; if (x && v !== 'Look at') { if (x.carry) perform([{ carry: x.carry }]); return; }
            const r = G.act(s, v, a, b); if (r.talk) begin(r.talk); else perform(r.script);
        };
        paint(); if (!goal || v === 'Look at') { now(); return; }
        const to = standOf(goal), x = G.spots[goal]?.exit;
        if (x && !x.carry && last === goal) { last = null; perform([{ carry: x.goal }]); return; }   // (an exit asked for twice: there at once)
        last = x ? goal : null; const w = world(to); go([w[0], w[2]], now, !!x);
    }
    async function begin(who) { talking = who; asked = new Set(); panel.talk([]); await perform(G.steps(A.people[who].talk.hello, s)); offer(who); }
    function offer(who) { if (talking !== who) return; if (!here || busy) { talking = null; panel.talk(null); paint(); return; } panel.talk(G.lines(s, who), asked); }
    async function say(id) {
        const who = talking; if (!who || busy) return; const mineSaid = G.lines(s, who).find(l => l[0] === id); if (!mineSaid) return; const r = G.ask(s, who, id);
        asked.add(id); panel.talk([]); await perform([{ who: 'me', say: mineSaid[1] }, ...r.script]);
        if (talking !== who) return; if (r.ends) { talking = null; panel.talk(null); paint(); } else offer(who);
    }
    function chosen(id, second = false) {
        if (words.on()) { words.next(); return; } if (busy || talking) return;
        if (second) { perhaps('Look at', id); return; }
        if (first) { if (id === first || G.kindOf(id) === 'exit') { clear(); paint(); return; } perhaps(verb, first, id); return; }
        const v = G.kindOf(id) === 'exit' || G.spots[id]?.boat ? 'Walk to' : verb ?? G.verbFor(id);
        if (v === 'Give' && !s.has.includes(id)) { clear(); perform([{ who: 'me', say: 'I would have to have it first.' }]); return; }
        if (G.twoFor(v, id, s)) { verb = v; first = id; paint(); return; }
        perhaps(v, id);
    }
    const panel = verbPanel({ verbs: VERBS, verb: (v) => { if (busy || talking) return; first = null; verb = verb === v ? null : v; paint(); }, item: chosen, say, over: (id, quiet) => { over = id; if (!quiet) paint(); } });
    sync();
    function leave() { epoch++; if (whole) { s = whole; whole = null; keep(); } words.clear(); busy = null; talking = null; clear(); hot = over = place = null; panel.talk(null); }

    return {
        solids: () => fixed, on: () => here, sky: () => (here ? s.sky ?? A.sky?.(s) ?? null : null),
        frame(seconds, now, isle) {
            group.visible = isle; if (!isle) ended = false; const h = isle && !!me() && !ended;
            if (h !== here) { here = h; panel.show(here); if (here) { s = { ...s, sky: null }; know(); sync(); enter(true); if (s.over) finish(); } else leave(); }
            if (!isle) return;
            words.frame(); const mine0 = here ? mine() : null, stand0 = mine0 && [...mine0, me().at[1], me().yaw]; for (const t of ticks) t(s, now, seconds, stand0); if (!busy) enter(); if (come && !busy && !talking) { const q = G.enter(s, come); come = null; if (q.length) perform(q); }
            if (A.held && here && now - wrote > 2) { wrote = now; stay(); }
            watched(seconds); { const p = me()?.person, hide = here && !!s.aboard && !s.over; if (p && hide !== hidden) { hidden = hide; p.root.visible = !hide; } }
            const m = mine() ?? [0, 0];
            for (const [id, f] of Object.entries(folk)) {
                const p = f.person, W = G.person(id, s); if (!W.at) { f.at = null; if (p) p.root.visible = false; continue; } if (p) p.root.visible = true; f.to = W.at; if (!f.at || (!f.walks && Math.hypot(f.at[0] - W.at[0], f.at[1] - W.at[1]) > 9)) f.at = [...W.at]; if (!p) continue;
                const dx = W.at[0] - f.at[0], dz = W.at[1] - f.at[1], d = Math.hypot(dx, dz); let clip = 'Idle', speed = 0, want = W.yaw;
                if (d > 0.05) { speed = 1.6; const k = Math.min(1, speed * seconds / d); f.at = [f.at[0] + dx * k, f.at[1] + dz * k]; want = Math.atan2(dx, dz); clip = 'Walk'; }
                f.sits = W.sits && clip === 'Idle'; const near = Math.hypot(m[0] - f.at[0], m[1] - f.at[1]), to = Math.atan2(m[0] - f.at[0], m[1] - f.at[1]); if (clip === 'Idle' && !f.sits && near < 3.2 && here) want = to;
                f.yaw += Math.atan2(Math.sin(want - f.yaw), Math.cos(want - f.yaw)) * Math.min(1, seconds * 6); if (f.sits) f.yaw = W.yaw;
                p.look?.(near < 6 && here ? Math.max(-1, Math.min(1, Math.atan2(Math.sin(to - f.yaw), Math.cos(to - f.yaw)))) : 0);
                p.move(f.sits ? 'SitBench' : clip, { speed }); p.root.position.set(...world(f.at, 0.04)); p.root.rotation.y = f.yaw + Math.PI; p.update(seconds);
            }
            for (const e of mute) if (e.person) { e.person.root.visible = !e.when || !!e.when(s); if (!e.person.root.visible) continue; e.person.move(e.sits ? 'SitBench' : 'Idle', {}); e.person.root.position.set(...world(e.at, 0.04)); e.person.root.rotation.y = e.yaw + Math.PI; e.person.update(seconds); }
            // the lamps nearest to where one is are lights; the rest only glow
            const V = place ? A.places[place].view.at : m, close = lamps.filter(l => !l.if || l.if(s)).map(l => [Math.hypot(l.at[0] - X - (m[0] + V[0]) / 2, l.at[2] - Z - (m[1] + V[1]) / 2) - l.power * 3, l]).sort((a, b) => a[0] - b[0]);
            lights.forEach((L, i) => { const l = close[i]?.[1]; if (!l) { L.intensity = 0; return; } L.position.set(...l.at); L.color.setHex(l.color); L.intensity = l.power * 9; });
        },
        // one is kept here, and says so: whoever would row one off asks first (main.js: rowTo)
        stays() { if (!here || !G.held(s)) return false; if (!busy && !talking) { clear(); perform(G.steps(A.held.says, s)); } return true; },
        targets: () => (here && place ? G.there(s, place).map(id => ({ kind: 'story', key: 'story.' + id, id, name: G.nameOf(id, s), ...spotOf(id) })) : []),
        point(t) { const id = t?.kind === 'story' ? t.id : null; if (id !== hot) { hot = id; paint(); } },
        click(t, second = false) {
            if (!here) return false; if (words.on()) { words.next(); return true; } if (busy || talking) return true;
            if (t?.kind === 'story') { chosen(t.id, second); return true; }
            last = null; if (verb) { clear(); paint(); return !!t; } return false;
        },
        key(k) { if (!here) return false; if (words.on() && k === 'escape' && busy) { cut = epoch; words.next(); return true; } if (words.on() && ['escape', ' ', '.', 'enter'].includes(k)) { words.next(); return true; } if (k === 'escape') { if (talking && !busy) { if (G.lines(s, talking).some(l => l[0] === 'bye')) say('bye'); return true; } if (verb) { clear(); paint(); return true; } } return false; },
        debug: { G, state: () => s, set: (n) => { s = { ...G.fresh(), ...n }; keep(); sync(); }, chosen, verb: (v) => { verb = v; first = null; paint(); }, say, busy: () => !!busy, talking: () => talking, skip: () => words.next(), folk, place: () => place, lamps, watch, ways: () => A.way },
    };
}
