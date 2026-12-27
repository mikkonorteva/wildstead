import { playback, wakeOutput } from './core/playback.js';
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
// ON THE HOME ISLAND they are what is heard (Mikko 26.12.2026: "nää luodut äänet on kyllö suht hyviä … joo, kiinnitä"):
// its package has them in it. The old village is heard as it always was: its package has none, and on the dev server they
// are off there until asked for — ?sounds=files in the address, or Settings → Recorded sounds. ?sounds=made: off, anywhere.
import { FOUND } from './soundlist.js';
import { LOUD } from './soundlevels.js';
import { seamless } from './seam.js';
import { ISLE } from './place.js';

const KEPT = 'kuukan-city.files';
let on = (() => { try { const asked = new URLSearchParams(location.search).get('sounds'); return asked ? asked === 'files' : ISLE || localStorage.getItem(KEPT) === '1'; } catch { return ISLE; } })();
const TAKES = new Map();   // id → [{ name, load: its url or a loader of it }, …]
for (const [path, url] of Object.entries(FOUND)) {
    const name = path.split('/').pop().replace(/\.[^.]+$/, ''), id = name.replace(/-\d+$/, '');
    if (!TAKES.has(id)) TAKES.set(id, []);
    TAKES.get(id).push({ name, load: url });
}
// What has no file yet, but one that will do till then (or for good).
const INSTEAD = { amb_beach: 'amb_river', step_sand: 'step_earth', boat_row: 'fish_cast', house_up: 'block_wood', stake: 'block_wood', road_bend: 'block_earth', body_thud: 'jump_land', body_crash: 'block_wood', tick: 'plate_click', tink: 'block_stone', clunk: 'lever',
    kick: 'jump_land', fight_won: 'ui_level', puzzle_step: 'ui_quest', puzzle_done: 'ui_find', hedge_move: 'gather', grow: 'ui_quest', robot_water: 'step_water' };
const fileOf = (id) => (TAKES.has(id) ? id : TAKES.has(INSTEAD[id]) ? INSTEAD[id] : null);
// How loud each is to be, as the ear has it (dB: an air over the whole of it, anything else at its loudest). Every file is
// measured (soundlevels.js) and set to this, so that no cat is louder than a gun. Kept low enough to leave the guitar be.
const LEVELS = [[/^explosion_big/, -16], [/^explosion/, -18], [/^gun_(rifle|shotgun)|^railgun/, -21], [/^rocket|^mortar|^gun_(carbine|smg)/, -22], [/^gun_|^great_|^sentry_burst|^emp/, -23], [/^arclance|^tree_fall|^shell/, -25],
    [/^amb_thunder/, -30], [/^amb_(night|pond)|^radio/, -48], [/^amb_/, -45], [/^drone_whine|^robot_drive/, -40], [/^step_/, -38], [/^jump_|^key_/, -36],
    [/^hollow_idle/, -31], [/^hollow_|^hit_flesh|^kick|^drone_weld|^crossbow/, -27], [/^(fox|owl|crow|deer|dog|cat|hen|animal|gull|goose)/, -32], [/^hare_/, -35],
    [/^ui_(find|level|quest)|^puzzle_|^fight_/, -29], [/^ui_/, -33], [/./, -30]];
const gainOf = (take) => Math.min(1, 10 ** ((LEVELS.find(([re]) => re.test(take.name))[1] - (LOUD[take.name] ?? -14)) / 20));
const FAR = /^explosion|^gun_|^railgun|^rocket|^mortar|^great_|^tree_fall|^amb_thunder|^shell/;   // (what is heard from far off)
// (and not too much at once: the same sound no sooner than this after itself; any creature's after any other's)
const lastAt = new Map(); let creatureAt = 0;
const CREATURE = /^(hollow|great|bear|wolf|boar|deer|moose|fox|owl|crow|hare|dog|cat|hen)_/;

let ctx = null, master = null, quiet = false, awake = false;   // awake: the page has been clicked (before that a browser lets nothing sound)
const buffers = new Map();   // name → AudioBuffer | Promise
function context() {
    if (ctx || !awake) return ctx;
    try { ctx = playback(); } catch { awake = false; return null; }
    if (!ctx) return null;
    master = ctx.createGain(); master.gain.value = quiet ? 0 : 1;
    const lid = ctx.createDynamicsCompressor(); lid.threshold.value = -8; lid.knee.value = 6; lid.ratio.value = 12; lid.attack.value = 0.002; lid.release.value = 0.2;   // (three blasts at once: held under)
    const level = ctx.createGain(); level.gain.value = 0.6;   // (a compressor makes all of it louder by itself, by 4.4 dB here: taken back)
    master.connect(lid).connect(level).connect(ctx.destination);
    return ctx;
}
// (A few common effects are decoded during boarding, one at a time. An air is let go of when it is over: a minute of one is a lot to keep.)
const packed = new Map();   // name → Promise of an ArrayBuffer
const fetched = (take) => { let p = packed.get(take.name); if (!p) { p = Promise.resolve(typeof take.load === 'function' ? take.load() : take.load).then(url => fetch(url)).then(r => { if (!r.ok) throw new Error('not there: ' + r.status); return r.arrayBuffer(); }); p.catch(() => {}); packed.set(take.name, p); } return p; };
let begun = false, warming = false;
async function ahead() {
    if (begun || quiet) return; begun = true;
    // Keep room for requests made by the player and the scene. The package
    // contains hundreds of variants, most of which are never used in a visit.
    const deadline = performance.now() + 3000;
    for (const id of ['step_grass', 'step_earth', 'step_wood', 'step_stone', 'boat_row', 'jump_land']) {
        if (!on || quiet || performance.now() > deadline) break;
        const take = TAKES.get(fileOf(id))?.[0];
        if (!take || buffers.has(take.name) || packed.has(take.name)) continue;
        await bufferOf(take);
    }
}
async function bufferOf(take) {
    if (buffers.has(take.name)) return buffers.get(take.name);
    const c = context(); if (!c) return null;
    const air = /^amb_(?!thunder)|^radio_|^drone_whine/.test(take.name);
    const p = fetched(take).then(a => { packed.delete(take.name); return c.decodeAudioData(a); }).then(b => {
        if (air) { const x = seamless(b.getChannelData(0), b.sampleRate, Math.min(2, b.duration / 6)), r = c.createBuffer(1, x.length, b.sampleRate); r.copyToChannel(x, 0); buffers.delete(take.name); return r; }
        buffers.set(take.name, b); return b;
    }).catch((err) => { console.warn('sound file —', take.name, err?.message ?? err); packed.delete(take.name); buffers.set(take.name, null); return null; });
    buffers.set(take.name, p);
    return p;
}
const pick = (id) => { const t = TAKES.get(fileOf(id)); return t?.length ? t[Math.floor(Math.random() * t.length)] : null; };
// (so far off: fainter as it goes, and duller — the high of it gone first)
function chain(c, { away = 0, pan = 0, gain = 1 }, take) {
    const g = c.createGain(); g.gain.value = gain * gainOf(take) / (1 + Math.max(0, away) / (FAR.test(take.name) ? 28 : 9));
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.max(900, 18000 / (1 + Math.max(0, away) / 12));
    const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
    g.connect(lp).connect(p).connect(master);
    return g;
}
export const files = {
    has: (id) => on && !!fileOf(id),
    own: (id) => on && TAKES.has(id),   // (a file of its own, not another's)
    ids: () => [...TAKES.keys()],
    on: () => on,
    found: () => TAKES.size > 0,
    setOn(v) { on = !!v; try { localStorage.setItem(KEPT, on ? '1' : '0'); } catch { /* not kept */ } if (!on) for (const slot of [...loops.keys()]) files.loop(slot, null); },
    play(id, opts = {}) {
        if (!on || !fileOf(id)) return false;
        if (quiet) return true;
        const t = performance.now();
        if (t - (lastAt.get(id) ?? 0) < (/^key_/.test(id) ? 50 : /^step_/.test(id) ? 120 : 250)) return true;
        if (CREATURE.test(id)) { if (t - creatureAt < 1500) return true; creatureAt = t; }
        lastAt.set(id, t);
        const c = context(); if (!c || c.state !== 'running') return true;   // (there is a file: not to be made instead — only not heard yet)
        const take = pick(id), at = c.currentTime;
        Promise.resolve(bufferOf(take)).then(b => {
            if (!b || quiet) return;
            const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = (opts.rate ?? 1) * (0.96 + Math.random() * 0.08);
            s.connect(chain(c, opts, take)); s.start(Math.max(at, c.currentTime));
        });
        return true;
    },
    loop(slot, id, { gain = 1, fade = 2.5 } = {}) {
        const L = loops.get(slot);
        if ((L?.id ?? null) === (id ?? null)) return;
        const c = context();
        if (L) { const g = L.gain; if (c && g) { g.gain.setTargetAtTime(0, c.currentTime, fade / 3); setTimeout(() => { try { L.source?.stop(); } catch { /* gone */ } }, fade * 1500); } clearTimeout(L.timer); loops.delete(slot); }
        if (!on || !id || !fileOf(id) || !c) return;
        const take = pick(id), me = { id, take, loud: gain, gain: c.createGain(), source: null, timer: 0 };
        me.gain.gain.value = 0; me.gain.connect(master);
        loops.set(slot, me);
        Promise.resolve(bufferOf(take)).then(b => {
            me.resolved = true;
            if (!b || loops.get(slot) !== me) return;
            const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(me.gain); s.start();
            me.source = s; me.gain.gain.setTargetAtTime(me.loud * gainOf(take), c.currentTime, fade / 3);
        });
    },
    phrases(slot, id, { gain = 1, gap = [18, 45] } = {}) {
        const L = loops.get(slot);
        if ((L?.id ?? null) === (id ?? null)) return;
        files.loop(slot, null);   // (whatever went round there: faded)
        if (!on || !id || !fileOf(id)) return;
        const me = { id, gain: null, source: null, timer: 0 };
        loops.set(slot, me);
        const next = (first) => {
            if (loops.get(slot) !== me) return;
            me.timer = setTimeout(() => { if (loops.get(slot) !== me) return; files.play(id, { gain }); next(false); }, (first ? 3 : gap[0] + Math.random() * (gap[1] - gap[0])) * 1000);
        };
        next(true);
    },
    level(slot, gain) { const L = loops.get(slot); if (!L?.gain || !ctx) return; L.loud = Math.max(0, gain); if (L.source) L.gain.gain.setTargetAtTime(L.loud * gainOf(L.take), ctx.currentTime, 0.4); },
    wake() { awake = true; wakeOutput(context(), true); },
    prepare() {
        if (!ctx || !on || quiet || begun) return;
        warming = true;
        ahead().finally(() => { warming = false; });
    },
    ready() {
        if (!ctx || quiet) return true;
        if (warming || ctx.state === 'suspended' || ctx.state === 'interrupted') return false;
        for (const loop of loops.values()) if (loop.take && !loop.resolved) return false;
        return true;
    },
    going: () => [...loops].map(([slot, L]) => [slot, L.take?.name ?? L.id, +(L.gain?.gain.value ?? 0).toFixed(4)]),   // (for a test)
    quiet(on) { quiet = !!on; if (master && ctx) master.gain.setTargetAtTime(quiet ? 0 : 1, ctx.currentTime, 0.2); },
};
const loops = new Map();   // slot → { id, gain, source, timer }
