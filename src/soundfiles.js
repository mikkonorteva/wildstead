// SOUNDS THAT ARE FILES (Mikko 1.12.2026: "tee lataaja. näitä alkaa pikkuhiljaa tulla"): what is made elsewhere — in
// ComfyUI, from tools/sounds/sounds.json — and dropped into src/assets/sounds as <id>.ogg (or <id>-1.ogg, <id>-2.ogg … for
// takes of the same: one of them, at random, each time; .mp3 .wav .m4a .flac do as well). A sound that has a file is
// played from it; one that has none yet is left to whoever asked (heard.js: City's own, made in code — or nothing).
// So they can come one at a time, and each is heard the moment it is there.
//
//   files.has(id)                         → whether there is a file for it
//   files.play(id, { away, pan, gain, rate }) → whether it is played (false: no file — do what was done before)
//                                           away: metres off (fainter, and duller, the further); pan −1…1
//   files.loop(slot, id | null, { gain, fade })   one sound going round in a slot ('music', 'ambience'), faded across
//                                           to another, or out (null)
//   files.phrases(slot, id | null, { gain, gap: [least, most] seconds })  takes of it played now and then, silence between
//                                           (the lone guitar of the wild)
//   files.wake()                          let it sound (after the first click or key: a browser's rule)
//   files.quiet(on)                       all of it off
//   files.on() / files.setOn(bool)        whether the files are heard at all
//
// ONLY ON ONE'S OWN MACHINE, FOR NOW (Mikko 1.12.2026: "paluu vanhaan. pitää testailla isosti lokaalina ensin"): the
// files are found only by the dev server (npm run dev) — a build has none of them, and is heard as it always was —
// and even there only when asked for: ?sounds=files in the address, or Settings → Recorded sounds (kept in this browser).
const FOUND = import.meta.env.DEV ? import.meta.glob('./assets/sounds/*.{ogg,mp3,wav,m4a,flac}', { query: '?url', import: 'default' }) : {};   // (lazy: in a build this is nothing, and no file is in it)
const KEPT = 'kuukan-city.files';
let on = (() => { try { return new URLSearchParams(location.search).get('sounds') === 'files' || localStorage.getItem(KEPT) === '1'; } catch { return false; } })();
const TAKES = new Map();   // id → [a loader of its url, …]
for (const [path, url] of Object.entries(FOUND)) {
    const name = path.split('/').pop().replace(/\.[^.]+$/, ''), id = name.replace(/-\d+$/, '');
    if (!TAKES.has(id)) TAKES.set(id, []);
    TAKES.get(id).push(url);
}
// How loud each kind is, against the rest (the files are made loud; here they are set where they belong).
// (set against what is made in code: its air is very quiet — 0.07 — and so must these be; Mikko 1.12.2026: "totaalisen epätasapainossa")
const LEVELS = [[/^music_/, 0.12], [/^amb_thunder/, 0.18], [/^amb_/, 0.06], [/^step_|^jump_/, 0.07], [/^ui_/, 0.15], [/^gun_|^explosion|^mortar|^shell|^railgun|^rocket|^emp/, 0.5],
    [/^(hollow|great|bear|wolf|boar|deer|moose|fox|owl|crow|hare|dog|cat|hen|animal)_/, 0.22], [/./, 0.3]];
const levelOf = (id) => LEVELS.find(([re]) => re.test(id))[1];
// (and not too much at once: the same sound no sooner than this after itself; any creature's after any other's)
const lastAt = new Map(); let creatureAt = 0;
const CREATURE = /^(hollow|great|bear|wolf|boar|deer|moose|fox|owl|crow|hare|dog|cat|hen)_/;

let ctx = null, master = null, quiet = false;
const buffers = new Map();   // url → AudioBuffer | Promise
function context() {
    if (ctx) return ctx;
    const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = quiet ? 0 : 1; master.connect(ctx.destination);
    return ctx;
}
async function bufferOf(load) {
    if (buffers.has(load)) return buffers.get(load);
    const c = context(); if (!c) return null;
    const url = typeof load === 'function' ? await load() : load;
    const p = fetch(url).then(r => r.arrayBuffer()).then(a => c.decodeAudioData(a)).then(b => { buffers.set(load, b); return b; }, (err) => { console.warn('sound file —', url, err?.message ?? err); buffers.set(load, null); return null; });
    buffers.set(load, p);
    return p;
}
const pick = (id) => { const t = TAKES.get(id); return t?.length ? t[Math.floor(Math.random() * t.length)] : null; };
// (so far off: fainter as it goes, and duller — the high of it gone first)
function chain(c, { away = 0, pan = 0, gain = 1 }, id) {
    const g = c.createGain(); g.gain.value = gain * levelOf(id) / (1 + Math.max(0, away) / 9);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.max(900, 18000 / (1 + Math.max(0, away) / 12));
    const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
    g.connect(lp).connect(p).connect(master);
    return g;
}
export const files = {
    has: (id) => on && TAKES.has(id),
    ids: () => [...TAKES.keys()],
    on: () => on,
    found: () => TAKES.size > 0,
    setOn(v) { on = !!v; try { localStorage.setItem(KEPT, on ? '1' : '0'); } catch { /* not kept */ } if (!on) for (const slot of [...loops.keys()]) files.loop(slot, null); },
    play(id, opts = {}) {
        if (!on || !TAKES.has(id)) return false;
        if (quiet) return true;
        const t = performance.now();
        if (t - (lastAt.get(id) ?? 0) < (/^step_/.test(id) ? 120 : 250)) return true;
        if (CREATURE.test(id)) { if (t - creatureAt < 1500) return true; creatureAt = t; }
        lastAt.set(id, t);
        const c = context(); if (!c || c.state !== 'running') return true;   // (there is a file: not to be made instead — only not heard yet)
        const url = pick(id), at = c.currentTime;
        Promise.resolve(bufferOf(url)).then(b => {
            if (!b || quiet) return;
            const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = (opts.rate ?? 1) * (0.96 + Math.random() * 0.08);
            s.connect(chain(c, opts, id)); s.start(Math.max(at, c.currentTime));
        });
        return true;
    },
    loop(slot, id, { gain = 1, fade = 2.5 } = {}) {
        const L = loops.get(slot);
        if ((L?.id ?? null) === (id ?? null)) return;
        const c = context();
        if (L) { const g = L.gain; if (c) { g.gain.setTargetAtTime(0, c.currentTime, fade / 3); setTimeout(() => { try { L.source?.stop(); } catch { /* gone */ } }, fade * 1500); } clearTimeout(L.timer); loops.delete(slot); }
        if (!on || !id || !TAKES.has(id) || !c) return;
        const me = { id, gain: c.createGain(), source: null, timer: 0 };
        me.gain.gain.value = 0; me.gain.connect(master);
        loops.set(slot, me);
        Promise.resolve(bufferOf(pick(id))).then(b => {
            if (!b || loops.get(slot) !== me) return;
            const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(me.gain); s.start();
            me.source = s; me.gain.gain.setTargetAtTime(gain * levelOf(id), c.currentTime, fade / 3);
        });
    },
    phrases(slot, id, { gain = 1, gap = [18, 45] } = {}) {
        const L = loops.get(slot);
        if ((L?.id ?? null) === (id ?? null)) return;
        files.loop(slot, null);   // (whatever went round there: faded)
        if (!on || !id || !TAKES.has(id)) return;
        const me = { id, gain: null, source: null, timer: 0 };
        loops.set(slot, me);
        const next = (first) => {
            if (loops.get(slot) !== me) return;
            me.timer = setTimeout(() => { if (loops.get(slot) !== me) return; files.play(id, { gain }); next(false); }, (first ? 3 : gap[0] + Math.random() * (gap[1] - gap[0])) * 1000);
        };
        next(true);
    },
    level(slot, gain) { const L = loops.get(slot); if (L?.gain && ctx) L.gain.gain.setTargetAtTime(Math.max(0, gain) * levelOf(L.id), ctx.currentTime, 0.4); },
    wake() { const c = context(); if (c?.state === 'suspended') c.resume().catch(() => { /* not yet */ }); },
    quiet(on) { quiet = !!on; if (master && ctx) master.gain.setTargetAtTime(quiet ? 0 : 1, ctx.currentTime, 0.2); },
};
const loops = new Map();   // slot → { id, gain, source, timer }
