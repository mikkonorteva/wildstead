// The home island's own story and its odd things (homestory.js), on the screen: put up, pointed at, and gone through in
// the home island's panel (homeverbs.js). As the adventure islands' view (adventure/view.js), but over an island that
// has a life of its own: how it stands is on one's sheet, and the people in it are the island's.
//
//   const tale = homeTale({ scene, groundAt, sea, me, words, mine, near, head, folkSay, marks, did, pay, finish, panel, cue, bell, babble, show, taken, wind })
//       mine(text): one's own words · near(t, reach, run): gone up to, and then · head(id), folkSay(id, text): the island's people
//       marks(): the marks on one's sheet, or null · did(names) · pay(n) · finish(mark, gives) · panel(): homeverbs.js · taken(x, z): somebody's ground
//       wind(hour | null): the sky at that hour, for now
//   .frame(seconds, now, here) · .solids() · .targets() · .click(t) · .key(k) → whether it was its · .has(id), .bag(), .act(verb, a, b)
import * as THREE from 'three';
import { story } from '../adventure/engine.js';
import { putUp, gnomeFigure } from '../adventure/props.js';
import { drawn } from '../models/draw.js';
import { kit } from '../models/kit.js';
import { colorOf } from '../said.js';
import { speechOf, voiceOf } from '../speech.js';
import { CARDS, CROAKS, DONE, HOME_STORY as A, SITES, TUNES, marksOf, stateOf, sung } from './homestory.js';

const GIFT = { coins: 80, things: { 'f.tanuki': 1 } }, SONG = 25, HOP = 0.45;
export function homeTale({ scene, groundAt, sea, me, words, mine, near, head, folkSay, marks, did, pay, finish, panel, cue, bell, babble, show, taken, wind }) {
    const G = story(A), group = new THREE.Group(), pend = new Set(), now = {}; scene.add(group);
    let s = stateOf([]), here = false, busy = false, talking = null, asked = new Set(), epoch = 0, cut = 0, sing = null, kept = 0, turned = 0, murmur = null;
    // ---------- where things are: moved aside, if somebody lives there ----------
    const moved = new Map();
    function clear([x, z]) {
        const key = x + ',' + z, was = moved.get(key); if (was && !taken(...was)) return was; let at = [x, z];
        for (let i = 0; i < 260 && taken(...at); i++) { const a = i * 2.4, r = 1.2 * Math.sqrt(i); const to = [x + Math.cos(a) * r, z + Math.sin(a) * r]; if (groundAt(...to) > sea + 0.3) at = to; }
        moved.set(key, at); return at;
    }
    const where = (p, y = 0) => { const [x, z] = clear(p); return [x, Math.max(groundAt(x, z), sea - 0.05) + y, z]; };
    const things = [], solids = [];
    const put = (kind, site, yaw, opts = {}) => { const r = putUp(kind, ...clear(site), yaw, opts, { mid: [0, 0], groundAt, sea }); group.add(r.group); things.push({ kind, site, yaw, opts, r }); solids.push(...r.solids); return r; };
    const post = put('letterbox', SITES.post, 0.2); put('skyhole', SITES.hole, 0); put('kindmachine', SITES.machine, -0.3); put('skyhandle', SITES.handle, 0.15, { turned: () => turned }); put('gnomesign', SITES.gnome0.map((v, i) => v + [0.95, -0.25][i]), -0.15, { words: (s) => (s.posted ? ['THERE WAS NEVER', 'AN ORNAMENT'] : s.dug ? ['REMOVED FOR', 'CLEANING'] : ['ORNAMENT', 'DO NOT CONVERSE']) });
    const frogs = SITES.pads.map((p, i) => { const r = put('frog', p, 0, { size: 1.05 + i * 0.32, pad: true }); r.group.position.y = sea + 0.06; return { g: r.group, y: sea + 0.06, hop: 9 }; }); { const r = put('frog', SITES.maestro, 0.25, { size: 1.8, tie: true }); frogs.maestro = { g: r.group, y: r.group.position.y, hop: 9 }; }
    // ---------- him ----------
    const gnome = new THREE.Group(), looks = new Map(); group.add(gnome); let over = null;   // (over: { at, y?, roll?, look? } — while a scene has him)
    function dress(look) { const key = JSON.stringify(look); if (!looks.has(key)) { const k = kit(['solid']); gnomeFigure(k, look); const g = drawn(k).group; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); looks.set(key, g); gnome.add(g); } for (const [q, g] of looks) g.visible = q === key; }
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); ring.visible = false; group.add(ring);
    const box = drawn((() => { const k = kit(['solid']); k.box(-0.14, 0, -0.14, 0.14, 0.26, 0.14, 0xb98d5a, { bevel: 0.02 }); return k; })()).group; box.visible = false; group.add(box);
    const placeOf = (id) => {
        if (id === 'gnome') { const p = G.person('gnome', s).at; return over?.at ?? (p ? where(p) : [0, 0, 0]); }
        const P = A.people[id], S = G.spots[id], w = where(SITES[id] && P ? SITES[id] : (P ?? S).at); if (/^frog/.test(id)) w[1] = sea + 0.06; return w;
    };
    const headOf = (who) => { if (who === 'air') { const p = placeOf('handle'); return [p[0], p[1] + 5, p[2] - 2]; } if (A.people[who].folk) { const h = head(who); return over && !over.look && Math.hypot(h[0] - over.at[0], h[2] - over.at[2]) > 8 ? [1.5, groundAt(1.5, 45) + 2.3, 45] : h; } const p = placeOf(who); return [p[0], p[1] + (who === 'gnome' ? (s.legged ? 1.75 : 1.2) : A.people[who].high + 0.25), p[2]]; };
    // ---------- how it stands ----------
    const learn = () => { s = { ...stateOf([...Object.keys(marks() ?? {}), ...pend], now) }; };
    let sending = false;
    async function keep() { const on = marks(); if (!on || sending) return; for (const m of [...pend]) if (on[m]) pend.delete(m); if (!pend.size) return; sending = true; try { await did([...pend].filter(m => m !== DONE)); } finally { sending = false; } }
    // ---------- moving things about ----------
    const tweens = new Set(), tween = (seconds, fn) => new Promise(done => tweens.add({ t: 0, seconds, fn, done, epoch }));
    const ease = (t) => t * t * (3 - 2 * t), walkTo = (to, seconds) => { const from = [...placeOf('gnome')]; return tween(seconds, (t) => { const x = from[0] + (to[0] - from[0]) * t, z = from[2] + (to[2] - from[2]) * t; over = { ...over, at: [x, Math.max(groundAt(x, z), sea), z], yaw: Math.atan2(to[0] - from[0], to[2] - from[2]), roll: Math.sin(t * seconds * 14) * 0.13 }; }); };
    const croak = (i, loud = 0.5) => { const f = i === 'maestro' ? frogs.maestro : frogs[i]; f.hop = 0; if (i !== 'maestro') bell(CROAKS[i], placeOf('frog' + i), loud); };
    const wait = (t) => tween(t, () => {});
    async function play(round) { sing = null; await wait(0.5); for (const i of TUNES[round]) { croak(i); await wait(0.62); } }
    const ACTS = {
        async dig() { const at = [...placeOf('gnome')]; for (let i = 0; i < 3; i++) { cue('pick_stone'); await tween(0.45, (t) => { over = { at: [at[0], at[1] - (i + t) * 0.42, at[2]], roll: Math.sin(t * 9) * 0.2 }; }); } over = null; },
        async dress() { cue('craft'); const at = [...placeOf('gnome')]; await tween(0.6, (t) => { over = { at: [at[0], at[1] + Math.sin(t * Math.PI) * 0.3, at[2]], yaw: t * Math.PI * 2 }; }); over = null; },
        async queue() { await walkTo([2.7, 0, 47.2], 2.6); over = { ...over, roll: 0, yaw: Math.PI }; },
        async fall() { const at = [...over?.at ?? placeOf('gnome')]; cue('animal_fall'); await tween(0.7, (t) => { over = { at, yaw: Math.PI, roll: ease(t) * 1.45 }; }); await wait(0.4); over = { at }; walkTo([-2, 0, 30], 4).then(() => { over = null; }); },
        async eat() { cue('eat'); await wait(0.3); },
        async throw() { const m = me(), p = [m.at[0], m.at[1], m.at[2]]; cue('swing'); await wait(0.9); box.visible = true; await tween(0.55, (t) => { box.position.set(p[0], p[1] + 9 - 7.1 * t * t, p[2]); }); await tween(0.35, (t) => { box.position.set(p[0] + t * 0.8, p[1] + 1.9 - 1.9 * t * t, p[2] + 0.3 * t); }); box.visible = false; },
        async fly() {
            const a = [...placeOf('gnome')], b = where(SITES.gnome3); cue('swing'); show({ at: [a[0], a[1] + 4.5, a[2]], far: 24, up: 0.42, back: 0.9 });
            const look = { bag: true }, top = [a[0] + (b[0] - a[0]) * 0.18, a[1] + 8.5, a[2] + (b[2] - a[2]) * 0.18];
            tween(6, (t) => { const e = ease(t); over = { look, at: [a[0] + (top[0] - a[0]) * e, a[1] + 8.5 * e, a[2] + (top[2] - a[2]) * e], roll: Math.sin(t * 16) * 0.08 }; }).then(() => { if (over) over = { look, at: top }; }); await wait(1.4);
        },
        async bump() { await wait(0.2); const at = [...over?.at ?? placeOf('gnome')]; for (const t of [...tweens]) if (t.seconds === 6) tweens.delete(t); cue('clunk'); ring.visible = true; ring.position.set(at[0], at[1] + 2.2, at[2]); ring.rotation.x = Math.PI / 2; tween(1.3, (t) => { ring.scale.setScalar(0.3 + t * 5); ring.material.opacity = 0.75 * (1 - t); if (t === 1) ring.visible = false; }); await tween(0.5, (t) => { over = { look: { bag: true }, at: [at[0], at[1] - Math.sin(t * Math.PI) * 0.7, at[2]], roll: Math.sin(t * 20) * 0.25 * (1 - t) }; }); },
        async drop() { const at = [...over?.at ?? placeOf('gnome')], b = where(SITES.gnome3); cue('swing'); tween(5, (t) => { over = { look: { bag: true }, at: [at[0] + (b[0] - at[0]) * t, at[1] + (b[1] - at[1]) * t + Math.sin(t * Math.PI) * 5, at[2] + (b[2] - at[2]) * t], roll: Math.sin(t * 30) * 0.3 }; }).then(() => { over = null; }); await wait(1.6); },
        async wrap() { cue('craft'); const at = [...placeOf('gnome')]; await tween(0.7, (t) => { over = { at, yaw: t * 14 }; }); over = null; },
        async gulp() { cue('door'); await tween(0.8, (t) => { post.group.scale.set(1 + Math.sin(t * 9) * 0.12 * (1 - t), 1 - Math.sin(t * 9) * 0.15 * (1 - t), 1 + Math.sin(t * 9) * 0.12 * (1 - t)); }); post.group.scale.setScalar(1); },
        async wind() { const from = new Date(Date.now() + 2 * 3600000), h = from.getUTCHours() + from.getUTCMinutes() / 60; cue('lever'); let told = -1; await tween(5.5, (t) => { turned = ease(t) * Math.PI * 6; const q = Math.round(ease(t) * 96) / 4; if (q !== told) { told = q; wind(t === 1 ? null : (h + q) % 24); } }); wind(null); turned = 0; },
        async song() { show(innerWidth < 600 ? { at: [3.4, sea + 0.4, -5.4], far: 27, up: 0.72, back: 0.7, turn: 0.55 } : { at: [2.6, sea + 0.4, -5], far: 15, up: 0.62, back: 0.78, turn: 0.55 }); await play(now._song ?? 0); sing = { round: now._song ?? 0, at: 0 }; },
        ...Object.fromEntries(CROAKS.map((_, i) => ['croak' + i, async () => { croak(i); await wait(0.25); }])),
    };
    // ---------- saying and doing ----------
    async function speak(who, text) {
        if (who === 'me') return mine(text); const P = A.people[who];
        if (P.folk && who !== 'air') return words.say(text, { color: colorOf(who), at: () => headOf(who), speak: (t) => folkSay(who, t) });
        const voice = voiceOf(who, P.voice ?? {}); if (who === 'maestro') croak('maestro');
        return words.say(text, { color: P.color ?? '#cfe6ff', at: () => headOf(who), speak: (t) => { const speech = speechOf(t, { voice }); murmur = { speech, voice, who, next: 0 }; return speech; } });
    }
    async function perform(script) {
        const own = ++epoch; busy = true; let i = 0;
        const does = (x) => { for (const [k, v] of Object.entries(x)) if (k[0] === '_') now[k] = v; for (const m of marksOf(x)) pend.add(m); if (x.pay) { pay(x.pay); now.coins = Math.max(0, (now.coins ?? 0) + x.pay); } if (x.win) { pend.add(DONE); finish(DONE, GIFT); } learn(); keep(); };
        for (; i < script.length; i++) {
            const x = script[i]; if (!here || own !== epoch) break;
            if (x.say) { if (cut !== own) await speak(x.who, x.say); continue; }
            if (x.cue) { cue(x.cue); continue; }
            if (x.act) { await ACTS[x.act]?.(); continue; }
            if (x.card) { const n = Math.floor((Date.now() / 3600000 + 2) / 24) % CARDS.length; cue('plate_click'); await speak('me', `“${CARDS[n]}”`); continue; }
            does(x);
        }
        for (; i < script.length; i++) { const x = script[i]; if (!x.say && !x.cue && !x.act && !x.card) does(x); }   // (left in the middle of it: it has happened all the same)
        if (own === epoch) { busy = false; if (!here) over = null; }
    }
    // The choir: one of them pointed at, while a tune is being asked for.
    async function conduct(i) {
        croak(i); const { round, at } = sing, r = sung(round, at, i); if (r === 'on') { sing.at++; return; } sing = null;
        if (r === 'wrong') { await perform(G.steps(['maestro: No, no, no. From the beginning. Watch the twig.'], s)); if (here && !busy) again(round); return; }
        if (r === 'round') { await perform(G.steps([round ? 'maestro: And now the difficult one. Breathe.' : 'maestro: Yes! And the second verse.'], s)); if (here && !busy) again(round + 1); return; }
        busy = true; await wait(0.4); for (const j of [0, 1, 2, 3, 4]) croak(j, 0.3); await wait(0.5);
        perform(G.steps(['!puzzle_done', 'maestro: …', 'maestro: That was it. That was what it was for.', ...(s.sung ? [] : [{ sung: true }, { pay: SONG }, `He has passed round my hat. There are ${SONG} coins in it, all of them wet.`])], s));
    }
    async function again(round) { busy = true; now._song = round; await play(round); busy = false; if (here) sing = { round, at: 0 }; }
    const kind = (id) => (A.things[id] || A.people[id] || G.spots[id] ? id : null);
    const FISH = /^(fish|minnow|perch|pike|carp|trout|bream|eel|roach)/;
    function act(verb, a, b = null, { name = null, tags = [] } = {}) {   // a, b: ids of the story's; a thing of the bag that is not: its name and tags
        const x = kind(a) ?? (tags.includes('fish') || FISH.test(a) ? '#fish' : '#any'), run = async () => {
            if (busy || talking || !here) return; learn(); now._with = name ?? undefined; s._with = now._with;
            const m = me(), goal = [b, a].find(i => i && !A.things[i] && kind(i)) ?? null; if (goal && m && !A.people[goal]?.folk) { const p = placeOf(goal); if (Math.hypot(p[0] - m.at[0], p[2] - m.at[2]) > 0.2) m.yaw = Math.atan2(-(p[0] - m.at[0]), -(p[2] - m.at[2])); }
            let r = G.act(s, verb, x, b); if (x === '#fish' && !(`Use #fish ${b}` in A.does)) r = G.act(s, verb, '#any', b);
            if (r.talk) begin(r.talk); else perform(r.script);
        };
        const goal = [b, a].find(i => i && !A.things[i] && kind(i)) ?? null; if (!goal || verb === 'Look at' || G.spots[goal]?.far) { run(); return; }
        const p = A.people[goal]?.folk ? head(goal) : placeOf(goal); near({ at: p, r: A.people[goal]?.folk ? 1 : goal === 'hole' ? 1.1 : 0.7 }, A.people[goal]?.folk ? 3.2 : 2.2, run);
    }
    async function begin(who) { talking = who; asked = new Set(); panel().talk([], null, say); await perform(G.hello(s, who)); offer(who); }
    function done() { talking = null; panel().talk(null); }
    function offer(who) { if (talking !== who) return; if (!here || busy) { done(); return; } learn(); panel().talk(G.lines(s, who), asked, say); }
    async function say(id) {
        const who = talking; if (!who || busy) return; const said = G.lines(s, who).find(l => l[0] === id); if (!said) return; const r = G.ask(s, who, id);
        asked.add(id); panel().talk([], null, say); await perform([{ who: 'me', say: said[1].replace(/^“(.*)”$/, '$1') }, ...r.script]);
        if (talking !== who) return; if (r.ends) done(); else offer(who);
    }
    function leave() { epoch++; words.clear(); busy = false; sing = null; if (talking) done(); over = null; tweens.clear(); ring.visible = box.visible = false; wind(null); turned = 0; for (const k of Object.keys(now)) delete now[k]; }
    const about = (id) => { const P = A.people[id]; if (P) return { at: placeOf(id), r: id === 'hole' ? 1.1 : id === 'gnome' ? 0.42 : 0.55, h: id === 'gnome' ? (s.legged ? 1.6 : 1) : P.high }; const S = G.spots[id]; return { at: placeOf(id), r: S.r, h: S.h }; };
    learn();
    return {
        solids: () => solids, trodden: () => [[SITES.hole, 1.7], [SITES.handle, 2.2], [SITES.machine, 1.2], [SITES.maestro, 1.3], [SITES.gnome0, 1.5], [SITES.gnome2, 1.1], [SITES.gnome3, 1.1]].flatMap(([p, r]) => { const [x, z] = clear(p), out = []; for (let i = Math.floor(x - r); i <= x + r; i++) for (let j = Math.floor(z - r); j <= z + r; j++) if (Math.hypot(i + 0.5 - x, j + 0.5 - z) < r) out.push(i + ',' + j); return out; }),   // (no grass there)
        on: () => here, busy: () => busy || !!talking, tick: () => learn(),
        has: (id) => s.has.includes(id), bag: () => s.has.map(id => ({ id, name: G.nameOf(id, s), icon: A.things[id].icon })), waits: (id) => (id === 'bunbag' ? 'click it again to eat the bun' : 'on what?'),
        act, coins: (n) => { if (!busy) now.coins = n; },
        frame(seconds, time, isHome) {
            group.visible = isHome; if (isHome !== here) { here = isHome; if (!here) leave(); else learn(); }
            if (!isHome) return;
            if (murmur) { const { speech, voice, who } = murmur, notes = speech.plan.notes, t = speech.time(); while (murmur.next < notes.length && notes[murmur.next].t <= t) babble(notes[murmur.next++], voice, headOf(who), 1); if (murmur.next >= notes.length || speech.cut() || !words.on()) murmur = null; }
            for (const t of [...tweens]) { t.t = Math.min(1, t.t + seconds / t.seconds); t.fn(t.t); if (t.t >= 1) { tweens.delete(t); t.done(); } }
            if (time - kept > 0.5) { kept = time; if (!busy) learn(); keep(); for (const t of things) { const [x, z] = clear(t.site); if (Math.hypot(t.r.group.position.x - x, t.r.group.position.z - z) > 0.01) { t.r.group.position.x = x; t.r.group.position.z = z; if (t.kind !== 'frog') t.r.group.position.y = groundAt(x, z); } } }
            for (const t of things) for (const f of t.r.ticks) f(s, time, seconds);
            const m = me(), p = G.person('gnome', s).at; gnome.visible = !!(over || p);
            if (gnome.visible) {
                const at = placeOf('gnome'); gnome.position.set(...at); const d = m ? Math.hypot(m.at[0] - at[0], m.at[2] - at[2]) : 99;
                dress(over?.look ?? { coat: !!s.coated && !s.gent, legs: !!s.legged && !s.gent, rod: !s.dug });
                const to = over?.yaw ?? (d < 4 && s.met ? Math.atan2(m.at[0] - at[0], m.at[2] - at[2]) : 0.1); gnome.rotation.set(0, over?.yaw !== undefined ? to : gnome.rotation.y + Math.atan2(Math.sin(to - gnome.rotation.y), Math.cos(to - gnome.rotation.y)) * Math.min(1, seconds * 7), over?.roll ?? 0);
            }
            for (const f of [...frogs, frogs.maestro]) { f.hop += seconds; const h = f.hop < HOP ? Math.sin(f.hop / HOP * Math.PI) : 0; f.g.position.y = f.y + h * 0.22; f.g.scale.set(1 + h * 0.12, 1 + h * 0.2, 1 + h * 0.12); }
            if (talking && !busy && m && A.people[talking]) { const q = placeOf(talking); if (Math.hypot(m.at[0] - q[0], m.at[2] - q[2]) > 7) done(); }
            if (sing && m && Math.hypot(m.at[0] - 2, m.at[2] + 4) > 20) sing = null;
        },
        targets: () => (here ? G.there(s).filter(id => !A.people[id]?.folk).map(id => ({ kind: 'curio', key: 'curio.' + id, id, name: G.nameOf(id, s), verb: G.verbFor(id), ...about(id) })) : []),
        click(t) {   // while somebody talks, or the choir waits for one: the click is its
            if (!here) return false; if (busy || talking) { if (words.on()) words.next(); return true; }
            if (sing && t?.kind === 'curio' && /^frog/.test(t.id)) { conduct(Number(t.id.slice(4))); return true; } if (sing && t) sing = null; return false;
        },
        key(k) { if (!here || !(busy || talking)) return false; if (words.on() && k === 'escape' && busy) { cut = epoch; words.next(); return true; } if (words.on() && ['escape', ' ', '.', 'enter'].includes(k)) { words.next(); return true; } if (k === 'escape' && talking && !busy) { say('bye'); return true; } return false; },
        debug: { G, state: () => s, act, say, sing: () => sing, conduct, busy: () => busy, talking: () => talking, pend, placeOf, over: () => over, lines: () => (talking ? G.lines(s, talking) : null) },
    };
}
