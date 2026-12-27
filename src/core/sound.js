import { playback, wakeOutput } from './playback.js';
// The sound of the tag (core/guns.js) and of everything else on the street: each gun's shot, a bolt meeting a
// wall, what is heard of a hit and a tag, the blasts, the heavy weapons, the engines. Nothing is recorded — every
// sound is made: the small ones as they are wanted, of a few parts at once, as the real thing is heard; the heavy
// ones — a gun's report, an engine's loops, the street that answers a shot — once, sample by sample, before they are
// wanted (sound-make.js), in a thread of their own (sound-worker.js). No tunes. All of it goes through the town — an echo off the houses; the shots and the
// engines through the street's own (streetEcho) — and is pressed together at the end so that a burst is loud
// without breaking up, and held under the top so that nothing clips.
//
// What is fired far off is fainter, duller, more echo than shot, comes a moment late — sound is slow — and from
// the side it is on.

import { ENGINE_KINDS, ENGINE_LOADS, engineLoop, rpmOf, rpmMix, shotSound, SHOT_VARIANTS, streetEcho } from './sound-make.js';
import SoundWorker from './sound-worker.js?worker&inline';

const AC = typeof window !== 'undefined' ? (window.AudioContext ?? window.webkitAudioContext) : null;

// ---------- what the sounds are made in ----------

// What is made sample by sample, and a hall given to the thing that echoes in it, each cost a part of a frame — and
// several at once, as when the first sound of all is wanted, a tenth of a second and more: the picture stands still.
// So each is a chore of its own, done one at a time when nothing else wants the time (or within a quarter of a
// second, if nothing ever lets up). What waits for one is silent until it is done: an echo, a moment late.
const chores = [];
export const soundPrepared = () => !chores.length;
let choring = false;
const idle = (f) => typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 250 }) : setTimeout(f, 40);
function chore(...fs) {
    chores.push(...fs);
    if (choring) return;
    choring = true;
    const run = () => {
        const f = chores.shift();
        if (!f) { choring = false; return; }
        try { f(); } catch (err) { console.warn('sound: a part of it not made —', err?.message ?? err); }
        idle(run);
    };
    idle(run);
}
// A hall for what echoes in it (a convolver), in two chores: the hall worked out, then given to it.
function hallFor(node, make) { let made = null; chore(() => { made = make(); }, () => { node.buffer = made; }); }

// The heavy ones are not made here at all where that can be helped: a thread of their own works them out
// (sound-worker.js), one after another as they are asked for, and only the numbers come back — the picture does not
// wait for them, however many are wanted at once and however fine the samples. Where there is no such thread to be
// had — or it falls over, or a page's rules forbid it — they are chores here as they were, and what was asked of it
// and not yet answered with them.
//   ask(what, args): a promise of the parts ([Float32Array, …])
const MAKERS = { shot: shotSound, engine: engineLoop, street: streetEcho };
const asked = new Map();
let hand = null, handless = typeof Worker !== 'function', askedN = 0, answered = false;
const partsOf = (made) => Array.isArray(made) ? made : [made];
const madeHere = (what, args, to) => chore(() => to.done(partsOf(MAKERS[what](...args))));
function dropHand(err) {   // no thread after all: everything it owed is made here
    if (handless) return;
    handless = true;
    console.warn('sound: made in the page\'s own thread —', err?.message ?? err ?? 'no thread of its own to be had');
    try { hand?.terminate(); } catch { /* gone already */ }
    hand = null;
    for (const [id, to] of asked) { asked.delete(id); madeHere(to.what, to.args, to); }
}
function ask(what, args) {
    return new Promise((done) => {
        const to = { what, args, done };
        if (!handless && !hand) {
            try {
                hand = new SoundWorker();
                hand.onmessage = ({ data: { id, parts, error } }) => {
                    const to = asked.get(id);
                    answered = true;
                    if (!to) return;
                    asked.delete(id);
                    if (error) { console.warn('sound: a part of it not made —', error); return; }
                    to.done(parts);
                };
                hand.onerror = (event) => { event.preventDefault?.(); dropHand(event); };
                hand.onmessageerror = dropHand;
                setTimeout(() => { if (!answered) dropHand('it never answered'); }, 6000);   // (a page may let it be made and never run)
            } catch (err) { dropHand(err); }
        }
        if (handless) { madeHere(what, args, to); return; }
        const id = ++askedN;
        asked.set(id, to);
        try { hand.postMessage({ id, what, args }); } catch (err) { dropHand(err); }
    });
}

// The town's answer: a second and a half of dying noise, with the slap of two near walls in it — each ear its own.
function echoOf(ctx, seconds = 1.6) {
    const rate = ctx.sampleRate, n = Math.floor(rate * seconds), made = ctx.createBuffer(2, n, rate);
    for (let ch = 0; ch < 2; ch++) {
        const d = made.getChannelData(ch), slaps = ch ? [0.14, 0.21, 0.37] : [0.11, 0.27, 0.33];
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2) * 0.4;
        slaps.forEach((at, k) => {
            const from = Math.floor(at * rate), long = Math.floor(0.012 * rate);
            for (let i = 0; i < long && from + i < n; i++) d[from + i] += (Math.random() * 2 - 1) * (1 - i / long) * (0.9 - k * 0.22);
        });
    }
    return made;
}
function noiseOf(ctx) {
    const made = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = made.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return made;
}
// How a sound is roughened: pushed into a curve that flattens its tops. grit: 0…1.
const curves = new Map();
function curveOf(grit) {
    const key = Math.round(grit * 10);
    if (!curves.has(key)) {
        const made = new Float32Array(1024), drive = 1 + key * 0.6, top = Math.tanh(drive);
        for (let i = 0; i < made.length; i++) made[i] = Math.tanh(((i / (made.length - 1)) * 2 - 1) * drive) / top;
        curves.set(key, made);
    }
    return curves.get(key);
}
// Everything a sound needs, made in a context: { ctx, out: where it goes, wet: into the echo, noise }.
export function rigOf(ctx) {
    const squash = ctx.createDynamicsCompressor(), out = ctx.createGain(), wet = ctx.createGain(), town = ctx.createConvolver(), after = ctx.createGain();
    squash.threshold.value = -16; squash.knee.value = 8; squash.ratio.value = 5; squash.attack.value = 0.003; squash.release.value = 0.14;
    out.gain.value = 0.85;
    after.gain.value = 1.25;   // pressed together, and then as loud as it will go
    const guard = ctx.createDynamicsCompressor();   // and held under the top: nothing clips
    guard.threshold.value = -1.5; guard.knee.value = 0; guard.ratio.value = 20; guard.attack.value = 0.001; guard.release.value = 0.12;
    out.connect(squash); squash.connect(after); after.connect(guard); guard.connect(ctx.destination);
    hallFor(town, () => echoOf(ctx));
    wet.gain.value = 0.55;
    wet.connect(town); town.connect(squash);
    // The street echo is used only by shots and engines. Start it on demand.
    let streetIn;
    function streetSend() {
        if (streetIn) return streetIn;
        const street = ctx.createConvolver();
        streetIn = ctx.createGain();
        streetIn.gain.value = 0.2;
        streetIn.connect(street); street.connect(squash);
        ask('street', [ctx.sampleRate]).then(([left, right]) => chore(() => {
            const ir = ctx.createBuffer(2, left.length, ctx.sampleRate);
            ir.copyToChannel(left, 0); ir.copyToChannel(right, 1); street.buffer = ir;
        }));
        return streetIn;
    }
    const punch = ctx.createGain();   // a shot's own hit: past the squeeze, straight to the guard — as hard as it will go
    punch.gain.value = 1; punch.connect(after);
    const rig = { ctx, out, wet, streetSend, punch, noise: noiseOf(ctx), shots: new Map(), bank: new Map() };
    return rig;
}

// ---------- the parts of a sound ----------

const up = (param, t, peak, long, attack = 0.002) => { param.setValueAtTime(0.0001, t); param.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack); param.exponentialRampToValueAtTime(0.0001, t + Math.max(long, attack + 0.005)); };
// A tone that goes from a pitch to another.
function tone({ ctx }, to, t, wave, from, end, long, loud, detune = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = wave; o.detune.value = detune;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + long);
    up(g.gain, t, loud, long);
    o.connect(g); g.connect(to);
    o.start(t); o.stop(t + long + 0.05);
}
// A soft note that swells in and dies away slowly: two voices a hair apart, so that it breathes.
function swell({ ctx }, to, t, hz, long, loud, attack = 0.12) {
    for (const [wave, cents, share] of [['sine', 0, 1], ['triangle', 7, 0.35]]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = wave; o.frequency.value = hz; o.detune.value = cents;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(loud * share, t + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t + long);
        o.connect(g); g.connect(to);
        o.start(t); o.stop(t + long + 0.05);
    }
}
// A tone shaken by another, less and less: the ring of a ray gun.
function ring({ ctx }, to, t, from, end, ratio, depth, long, loud) {
    const car = ctx.createOscillator(), mod = ctx.createOscillator(), by = ctx.createGain(), g = ctx.createGain();
    car.frequency.setValueAtTime(from, t); car.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + long);
    mod.frequency.setValueAtTime(from * ratio, t); mod.frequency.exponentialRampToValueAtTime(Math.max(20, end * ratio), t + long);
    by.gain.setValueAtTime(from * depth, t); by.gain.exponentialRampToValueAtTime(1, t + long);
    mod.connect(by); by.connect(car.frequency);
    up(g.gain, t, loud, long);
    car.connect(g); g.connect(to);
    car.start(t); mod.start(t); car.stop(t + long + 0.05); mod.stop(t + long + 0.05);
}
// Noise through a filter: a crack, a hiss, a tail.
function hiss({ ctx, noise }, to, t, long, hz, loud, kind = 'bandpass', toHz = null, q = 0.9) {
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = noise; n.loop = true;
    f.type = kind; f.Q.value = q;
    f.frequency.setValueAtTime(hz, t);
    if (toHz) f.frequency.exponentialRampToValueAtTime(toHz, t + long);
    up(g.gain, t, loud, long, 0.001);
    n.connect(f); f.connect(g); g.connect(to);
    n.start(t, Math.random() * 0.9); n.stop(t + long + 0.05);
}
// A struck thing — a can, a lid, a latch — ringing in its own few partials (not in tune with each other: that is what
// makes it metal and not a note), each dying away at its own rate. parts: [[Hz, how loud, seconds], …].
function struck({ ctx }, to, t, parts, k = 1) {
    for (const [hz, loud, long] of parts) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = hz * k;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, loud), t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + long);
        o.connect(g); g.connect(to);
        o.start(t); o.stop(t + long + 0.05);
    }
}
// Where the parts of one sound go: roughened, dulled by how far off it is, to the side it is on — and into the echo.
function voice(rig, loud, { away = 0, pan = 0, echo = 0.2, grit = 0.3 } = {}) {
    const { ctx, out, wet } = rig, into = ctx.createGain(), rough = ctx.createWaveShaper(), dull = ctx.createBiquadFilter(), level = ctx.createGain(), send = ctx.createGain();
    rough.curve = curveOf(grit); rough.oversample = '2x';
    dull.type = 'lowpass'; dull.frequency.value = Math.max(450, 17000 / (1 + away / 35));
    level.gain.value = loud / (1 + away / 28);
    into.connect(rough); rough.connect(dull); dull.connect(level);
    if (ctx.createStereoPanner) { const side = ctx.createStereoPanner(); side.pan.value = Math.max(-1, Math.min(1, pan)) * 0.85; level.connect(side); side.connect(out); } else level.connect(out);
    send.gain.value = Math.min(1.2, echo * (1 + away / 120));   // far off, the town is more of what one hears
    level.connect(send); send.connect(wet);
    return into;
}

// ---------- the guns ----------
//
// Each as a real one is heard in a street, not as a toy's (sound-make.js, shotSound): the crack, the blast, the boom
// in the chest, the action, the brass on the road — and the street answering it (streetEcho). A few of each made, one
// taken at random and played a little higher or lower: no two shots quite the same.
// Many short knocks of noise scattered over a while: grit and gravel falling, glass, sparks. n of them, so high, so loud.
function crackle({ ctx, noise }, to, t, long, n, hz, loud, q = 3) {
    for (let i = 0; i < n; i++) {
        const at = t + Math.pow(Math.random(), 1.6) * long, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), short = 0.004 + Math.random() * 0.012;
        s.buffer = noise; f.type = 'bandpass'; f.Q.value = q; f.frequency.value = hz * (0.6 + Math.random() * 0.9);
        up(g.gain, at, loud * (0.3 + Math.random() * 0.7) * (1 - (at - t) / (long * 1.2)), short, 0.0007);
        s.connect(f); f.connect(g); g.connect(to);
        s.start(at, Math.random() * 0.9); s.stop(at + short + 0.02);
    }
}
// loud: how loud, near; echo: how much of the street is heard with it.
const GUNS = {
    pistol: { loud: 0.85, echo: 0.55 },
    smg: { loud: 0.75, echo: 0.45 },
    assault: { loud: 0.9, echo: 0.65 },
    rifle: { loud: 1, echo: 0.8 },
    sniper: { loud: 1.1, echo: 0.85 },
};
function shotPut(rig, id, v, d) {   // a report's numbers, as a sound to be played
    const { ctx } = rig, b = ctx.createBuffer(1, d.length, ctx.sampleRate);
    b.copyToChannel(d, 0);
    if (!rig.shots.has(id)) rig.shots.set(id, []);
    return rig.shots.get(id)[v] = b;
}
function shotOf(rig, id, v) {   // one of a gun's few reports: made when first wanted, if not before
    if (!rig.shots.has(id)) {
        // Only prepare alternate takes for a weapon that actually uses synthesis.
        for (let i = 0; i < SHOT_VARIANTS; i++) if (i !== v)
            ask('shot', [id, rig.ctx.sampleRate, i]).then(([d]) => {
                if (!rig.shots.get(id)?.[i]) shotPut(rig, id, i, d);
            });
    }
    return rig.shots.get(id)?.[v] ?? shotPut(rig, id, v, shotSound(id, rig.ctx.sampleRate, v));
}
function shot(rig, id, t, k, away, pan) {
    const G = GUNS[id], s = rig.ctx.createBufferSource();
    s.buffer = shotOf(rig, id, Math.floor(Math.random() * SHOT_VARIANTS)); s.playbackRate.value = k;
    s.connect(voice({ ...rig, out: rig.punch, wet: rig.streetSend() }, G.loud, { away, pan, echo: G.echo, grit: 0 }));
    s.start(t);
}
// What else is heard. zap: a bolt meeting a wall. hit: one's own bolt met somebody. hurt: one was hit. out: one is
// tagged. tag: one tagged somebody. back: in the game again. hot: the gun is too hot. All of it as dry and plain as
// it would be: no tunes.
const CUES = {
    zap: { loud: 0.32, echo: 0.3, grit: 0.4, make(rig, to, t, k) { hiss(rig, to, t, 0.025, 2200 * k, 0.9, 'bandpass', 900, 1.4); tone(rig, to, t, 'sine', 220 * k, 90, 0.05, 0.6); crackle(rig, to, t + 0.01, 0.12, 5, 3000, 0.25); } },
    hit: { loud: 1.1, echo: 0.04, grit: 0.1, make(rig, to, t, k) { hiss(rig, to, t, 0.005, 5200 * k, 0.8, 'highpass'); hiss(rig, to, t + 0.003, 0.03, 900 * k, 0.6, 'lowpass', 300, 0.8); } },
    hurt: { loud: 0.6, echo: 0.1, grit: 0.4, make(rig, to, t, k) { hiss(rig, to, t, 0.09, 420 * k, 1.1, 'lowpass', 120, 0.8); hiss(rig, to, t, 0.02, 2200 * k, 0.35, 'bandpass', null, 1.2); hiss(rig, to, t + 0.03, 0.18, 700, 0.25, 'lowpass', 200, 0.7); } },   // struck: a blow to the body, no tone
    out: { loud: 0.65, echo: 0.5, grit: 0.4, make(rig, to, t) {
        tone(rig, to, t, 'sine', 95, 32, 0.5, 1.2); hiss(rig, to, t, 0.4, 900, 0.7, 'lowpass', 90, 0.6);
        tone(rig, to, t + 0.05, 'sine', 3600, 3580, 1.6, 0.05);   // the ring in one's ears after it
    } },
    tag: { loud: 0.45, echo: 0.2, grit: 0.2, make(rig, to, t, k) { hiss(rig, to, t, 0.006, 4800 * k, 0.9, 'highpass'); hiss(rig, to, t + 0.004, 0.05, 600 * k, 0.8, 'lowpass', 180, 0.8); hiss(rig, to, t + 0.09, 0.006, 4400, 0.5, 'highpass'); } },
    back: { loud: 0.35, echo: 0.3, grit: 0.1, make(rig, to, t, k) { hiss(rig, to, t, 0.5, 250 * k, 0.6, 'bandpass', 1600, 1.1); hiss(rig, to, t + 0.35, 0.08, 500, 0.4, 'lowpass', 160, 0.8); } },   // a rush of air, and feet set down
    // Big things: a deep rumble that swells (a beam coming down, a well opening).
    roar: { loud: 0.9, echo: 1.1, grit: 0.6, make(rig, to, t, k) { tone(rig, to, t, 'sine', 48 * k, 38 * k, 1.8, 1.0); hiss(rig, to, t, 1.8, 260 * k, 1.0, 'lowpass', 90, 0.7); crackle(rig, to, t + 0.2, 1.4, 14, 1800, 0.25); } },
    // A blast: the crack, the body of it, the push one feels, the town rolling it back for seconds, and what falls after.
    boom: { loud: 1, echo: 1.2, grit: 0.7, make(rig, to, t, k) {
        hiss(rig, to, t, 0.02, 3000 * k, 1.2, 'highpass');
        hiss(rig, to, t, 0.7, 2600 * k, 1.2, 'lowpass', 160, 0.6);
        tone(rig, to, t, 'sine', 70 * k, 24, 1.3, 1.6);
        tone(rig, to, t + 0.01, 'sine', 120 * k, 40, 0.5, 0.8);
        hiss(rig, to, t + 0.06, 3.2, 500, 0.6, 'lowpass', 50, 0.5);
        crackle(rig, to, t + 0.25, 1.8, 26, 2200, 0.3);
    } },
    smoke: { loud: 0.5, echo: 0.3, grit: 0.2, make(rig, to, t, k) { tone(rig, to, t, 'sine', 140 * k, 60, 0.1, 0.9); hiss(rig, to, t, 0.05, 1500, 0.8, 'bandpass', 700); hiss(rig, to, t + 0.04, 3.2, 3000 * k, 0.6, 'bandpass', 1400, 0.5); } },
    pin: { loud: 0.4, echo: 0.08, grit: 0.1, make(rig, to, t, k) { hiss(rig, to, t, 0.014, 3600 * k, 1.6, 'bandpass', null, 3); hiss(rig, to, t + 0.05, 0.022, 5200 * k, 1.1, 'bandpass', null, 4); hiss(rig, to, t + 0.11, 0.018, 2800, 0.9, 'bandpass', null, 3); } },
    tink: { loud: 0.4, echo: 0.2, grit: 0.1, make(rig, to, t, k) { hiss(rig, to, t, 0.05, 2400 * k, 1.8, 'bandpass', 2200, 5); hiss(rig, to, t, 0.012, 900, 0.9, 'bandpass', null, 2); } },
    spray: { loud: 0.15, echo: 0.06, grit: 0, make(rig, to, t, k) { hiss(rig, to, t, 0.26, 6200 * k, 0.8, 'highpass', 5000); } },
    shake: { loud: 0.22, echo: 0.08, grit: 0.1, make(rig, to, t, k) { [0, 0.07, 0.16].forEach((later) => hiss(rig, to, t + later, 0.025, 3000 * k, 0.7, 'bandpass', null, 6)); } },
    // Royale and the games: a box forced open, a thing taken, a heal, the zone closing, the drop, the end.
    chest: { loud: 0.5, echo: 0.22, grit: 0.25, make(rig, to, t, k) {   // a latch snapping, the lid creaking up, coming to rest against its hinge
        hiss(rig, to, t, 0.006, 3600 * k, 0.9, 'bandpass', null, 5); hiss(rig, to, t + 0.025, 0.006, 2900 * k, 0.6, 'bandpass', null, 5);
        hiss(rig, to, t + 0.06, 0.32, 380 * k, 0.35, 'bandpass', 720 * k, 9);
        hiss(rig, to, t + 0.36, 0.07, 500, 0.6, 'lowpass', 150, 0.8); struck(rig, to, t + 0.36, [[410, 0.08, 0.12], [1180, 0.04, 0.08]], k);
    } },
    // Cars meeting: the thump of it, the metal giving, and glass and bits after.
    crash: { loud: 0.85, echo: 0.5, grit: 0.6, make(rig, to, t, k) {
        tone(rig, to, t, 'sine', 95 * k, 40, 0.25, 1.2);
        hiss(rig, to, t, 0.18, 1800 * k, 1.0, 'bandpass', 900, 1.2);
        hiss(rig, to, t + 0.02, 0.35, 3200, 0.5, 'bandpass', 1600, 3);
        crackle(rig, to, t + 0.05, 0.5, 22, 4500, 0.4, 6);
    } },
    clunk: { loud: 0.55, echo: 0.15, grit: 0.2, make(rig, to, t, k) {   // a can let go inside the machine: down the chute, into the tray, and rolling to a stop
        hiss(rig, to, t, 0.12, 1800 * k, 0.12, 'bandpass', 900, 2);
        hiss(rig, to, t + 0.14, 0.05, 380, 0.9, 'lowpass', 130, 0.8); struck(rig, to, t + 0.14, [[1240, 0.12, 0.22], [2930, 0.07, 0.15], [5100, 0.04, 0.08]], k);
        struck(rig, to, t + 0.27, [[1240, 0.05, 0.12], [2930, 0.03, 0.08]], k); hiss(rig, to, t + 0.27, 0.03, 500, 0.3, 'lowpass', 200);
        hiss(rig, to, t + 0.31, 0.35, 2600 * k, 0.05, 'bandpass', 1800, 3);
    } },
    firework: { loud: 0.55, echo: 0.9, grit: 0.2, make(rig, to, t, k) { tone(rig, to, t, 'sine', 95 * k, 42, 0.28, 0.9); hiss(rig, to, t, 0.16, 1500 * k, 0.7, 'lowpass', 260, 0.7); crackle(rig, to, t + 0.18, 0.9, 26, 4200, 0.3, 6); } },   // one of them bursting, a way off: a thud, and the paper of it crackling
    chime: { loud: 0.4, echo: 0.4, grit: 0, make(rig, to, t) { swell(rig, to, t, 659, 0.9, 0.22, 0.01); swell(rig, to, t + 0.32, 523, 1.1, 0.22, 0.01); } },   // a shop's door: the chime it really has
    pickup: { loud: 0.35, echo: 0.06, grit: 0.05, make(rig, to, t, k) { hiss(rig, to, t, 0.1, 1600 * k, 0.5, 'bandpass', 3200, 0.9); hiss(rig, to, t + 0.08, 0.008, 2400 * k, 0.6, 'bandpass', null, 4); hiss(rig, to, t + 0.085, 0.03, 600, 0.35, 'lowpass', 250); } },   // taken up and put away: a rustle, a small knock
    healed: { loud: 0.4, echo: 0.2, grit: 0.05, make(rig, to, t, k) { hiss(rig, to, t, 0.5, 400 * k, 0.5, 'lowpass', 1400, 0.7); hiss(rig, to, t + 0.05, 0.12, 2400 * k, 0.15, 'bandpass', 1200, 1.2); hiss(rig, to, t + 0.32, 0.4, 900, 0.3, 'lowpass', 300, 0.7); } },   // a bandage torn and pressed on, a breath let out
    start: { loud: 0.5, echo: 0.8, grit: 0.2, make(rig, to, t) { swell(rig, to, t, 55, 2.2, 0.3, 0.4); swell(rig, to, t, 82.5, 2.0, 0.18, 0.5); hiss(rig, to, t + 0.3, 1.6, 120, 0.4, 'lowpass', 400, 0.6); } },
    wave: { loud: 0.45, echo: 0.8, grit: 0.2, make(rig, to, t) { swell(rig, to, t, 49, 1.8, 0.3, 0.3); hiss(rig, to, t, 1.5, 180, 0.5, 'lowpass', 70, 0.6); } },
    ring: { loud: 0.5, echo: 0.8, grit: 0.3, make(rig, to, t, k) { swell(rig, to, t, 62 * k, 1.6, 0.3, 0.6); hiss(rig, to, t, 1.4, 200, 0.5, 'bandpass', 900, 1.5); } },
    drop: { loud: 0.5, echo: 0.5, grit: 0.2, make(rig, to, t, k) { hiss(rig, to, t, 1.8, 300 * k, 0.9, 'bandpass', 1400, 0.6); } },
    win: { loud: 0.5, echo: 0.8, grit: 0, make(rig, to, t) { for (const hz of [131, 196, 262]) swell(rig, to, t, hz, 2.6, 0.16, 0.5); } },
    build: { loud: 0.45, echo: 0.2, grit: 0.2, make(rig, to, t, k) { hiss(rig, to, t, 0.06, 700 * k, 0.9, 'bandpass', 380, 2); hiss(rig, to, t, 0.04, 260 * k, 0.8, 'lowpass', 120, 0.8); struck(rig, to, t, [[320, 0.1, 0.1], [870, 0.05, 0.06]], k); hiss(rig, to, t + 0.07, 0.012, 3400, 0.4, 'bandpass', null, 6); } },   // a board set down and knocked home
    shatter: { loud: 0.55, echo: 0.35, grit: 0.3, make(rig, to, t, k) { hiss(rig, to, t, 0.3, 6000 * k, 0.9, 'highpass', 2500); crackle(rig, to, t, 0.6, 30, 5000, 0.6, 6); tone(rig, to, t, 'sine', 110, 50, 0.1, 0.5); } },
    hot: { loud: 0.4, echo: 0.15, grit: 0.2, make(rig, to, t) { hiss(rig, to, t, 0.7, 5500, 0.7, 'highpass', 2500); crackle(rig, to, t + 0.1, 0.6, 6, 4000, 0.3, 8); } },
    // The heavy weapons: a rocket leaving its tube, a mortar's thunk, the railgun charging and loosing, a bomb whistling
    // down, an EMP's thud and the sparks of it.
    launch: { loud: 0.85, echo: 0.8, grit: 0.5, make(rig, to, t, k) { hiss(rig, to, t, 0.03, 2500, 1.1, 'bandpass', null, 0.6); tone(rig, to, t, 'sine', 90 * k, 40, 0.25, 1.1); hiss(rig, to, t + 0.02, 1.2, 600 * k, 0.9, 'bandpass', 2200, 0.7); } },
    mortar: { loud: 0.8, echo: 0.9, grit: 0.4, make(rig, to, t, k) { tone(rig, to, t, 'sine', 85 * k, 38, 0.3, 1.3); hiss(rig, to, t, 0.12, 1400 * k, 0.9, 'lowpass', 300, 0.8); hiss(rig, to, t + 0.01, 0.04, 2600, 0.4, 'bandpass', null, 8); } },
    charge: { loud: 0.4, echo: 0.1, grit: 0.4, make(rig, to, t, k) { hiss(rig, to, t, 1.1, 300 * k, 0.6, 'bandpass', 3200, 4); tone(rig, to, t, 'sine', 60, 110, 1.1, 0.4); } },
    rail: { loud: 0.95, echo: 1.0, grit: 0.8, make(rig, to, t, k) { hiss(rig, to, t, 0.006, 6000, 1.3, 'highpass'); hiss(rig, to, t, 0.25, 4200 * k, 0.9, 'highpass', 1800); tone(rig, to, t, 'sine', 100 * k, 36, 0.3, 1.3); crackle(rig, to, t + 0.02, 0.5, 18, 5000, 0.5, 5); hiss(rig, to, t + 0.05, 1.4, 700, 0.35, 'lowpass', 90); } },
    whistle: { loud: 0.45, echo: 0.6, grit: 0.1, make(rig, to, t, k) { tone(rig, to, t, 'sine', 1500 * k, 500 * k, 2.2, 0.35); hiss(rig, to, t, 2.2, 1400 * k, 0.4, 'bandpass', 500, 6); } },
    // The megabomb: a crack that shakes the windows, then a long, low roll that goes on and on down every street.
    megaboom: { loud: 1, echo: 1.4, grit: 0.8, make(rig, to, t, k) {
        hiss(rig, to, t, 0.04, 2500 * k, 1.3, 'highpass');
        hiss(rig, to, t, 1.4, 2000 * k, 1.3, 'lowpass', 120, 0.6);
        tone(rig, to, t, 'sine', 55 * k, 18, 3.2, 1.9);
        tone(rig, to, t + 0.02, 'sine', 90 * k, 28, 1.4, 1.1);
        hiss(rig, to, t + 0.1, 6.5, 380, 0.85, 'lowpass', 40, 0.5);
        hiss(rig, to, t + 0.6, 5, 160, 0.5, 'lowpass', 35, 0.5);
        crackle(rig, to, t + 0.4, 4, 70, 2000, 0.35);
    } },
    emp: { loud: 0.7, echo: 0.6, grit: 0.7, make(rig, to, t, k) { tone(rig, to, t, 'sine', 70 * k, 30, 0.5, 1.2); hiss(rig, to, t, 0.08, 3000, 0.8, 'highpass'); crackle(rig, to, t + 0.03, 1.2, 40, 4200, 0.45, 4); } },
};

// One of them, made in a rig: at a time, so far off and to such a side (−1…1, left to right).
export function sound(rig, name, { away = 0, pan = 0, at = rig.ctx.currentTime } = {}) {
    const what = GUNS[name] ?? CUES[name];
    if (!what) return;
    const t = at + Math.min(1.5, away / 343) + 0.004;   // sound is slow: what is far off is heard late
    if (GUNS[name]) { shot(rig, name, t, 1 + (Math.random() - 0.5) * 0.06, away, pan); return; }
    what.make(rig, voice(rig, what.loud, { away, pan, echo: what.echo, grit: what.grit }), t, 1 + (Math.random() - 0.5) * 0.09);
}

// ---------- heard ----------

let rig = null, quiet = false, broken = false;
export function setQuiet(on) { quiet = !!on; if (quiet) { mood(false); sneakSong(false); ambience(false); } }
function play(name, away = 0, pan = 0) {
    if (quiet || broken || !AC || away > 600) return;
    try {
        rig ??= rigOf(playback());
        wakeOutput(rig.ctx);
        sound(rig, name, { away, pan });
    } catch (err) { broken = true; console.warn('sound: none to be had here —', err?.message ?? err); }
}
// A gun fired, so many metres off, to such a side.
export function pew(id, away = 0, pan = 0) { if (GUNS[id]) play(id, away, pan); }
// A bell of such a note, so far off, to such a side: it goes on for a while.
export function bell(hz, away = 0, pan = 0, loud = 1) {
    if (quiet || broken || !AC || away > 200) return;
    try {
        rig ??= rigOf(playback()); wakeOutput(rig.ctx);
        const to = voice(rig, 0.3 * loud, { away, pan, echo: 0.7, grit: 0.03 }), long = 3.4 * (262 / hz) ** 0.45;
        struck(rig, to, rig.ctx.currentTime + Math.min(0.5, away / 343) + 0.004, [[hz * 0.5, 0.22, long], [hz, 0.6, long * 0.85], [hz * 1.19, 0.16, long * 0.5], [hz * 2, 0.24, long * 0.42], [hz * 2.98, 0.12, long * 0.24], [hz * 4.1, 0.08, 0.3]]);
    } catch (err) { broken = true; console.warn('sound: none to be had here —', err?.message ?? err); }
}
// A bolt ending on something, so far off.
export function zap(away = 0, pan = 0) { if (away < 150) play('zap', away, pan); }
// 'hit', 'hurt', 'out', 'tag', 'back', 'hot' (CUES).
export function blip(what) { if (CUES[what]) play(what); }
// Any of CUES, so far off, to such a side: 'boom', 'smoke', 'pin', 'tink', 'chest', 'pickup', 'healed', 'start', 'wave', 'ring', 'drop', 'win', 'build', 'shatter', 'launch', 'mortar', 'charge', 'rail', 'whistle', 'emp'.
export function heard(what, away = 0, pan = 0) { if (CUES[what]) play(what, away, pan); }

// ---------- what hums over the streets: the drones, heard where they are ----------
//
// Each drone near enough is heard from where it is, as a head hears it — left or right, ahead or behind, above
// (an HRTF panner: best in headphones) — and as far off as it is: fainter, duller, more of the town's echo in it, and
// duller still with a house between. Its rotors: three saws a hair apart (the four props never quite together: a slow
// beating) and an octave of buzz over them, the air they push (noise), and a flutter. A bomb drone whines higher and
// is heard further; a bomber is lower and heavier. Coming nearer it is a little higher, going away lower (as sound
// is); hovering over somebody it works harder; brought down, it winds down as it falls. Only the nearest few at once.
//
// whirs(list), each frame: [{ id, at: [x, y, z] metres from one's head (x right, y up, −z ahead), kind: 'drone' |
// 'bomber' | 'bomb', busy, hidden: a wall between, fall: seconds falling (or null) }]. Not told for half a second
// (the page hidden, the game over), they fall silent by themselves.
const HUMS = { drone: { hz: 112, loud: 0.34, air: 0.5, hear: 150 }, bomber: { hz: 78, loud: 0.42, air: 0.55, hear: 170 }, bomb: { hz: 235, loud: 0.42, air: 0.7, hear: 220 } };
const HUMS_AT_ONCE = 6, BOMBS_AT_ONCE = 3;
const hums = new Map();
let humTold = 0, humWatch = null;
const seedOf = (id) => { let h = 2166136261; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
function humOf(rig, id, kind) {
    const { ctx, out, wet, noise } = rig, H = HUMS[kind], hz = H.hz * (0.92 + seedOf(id) * 0.16);   // no two alike
    const mix = ctx.createGain(), body = ctx.createBiquadFilter(), air = ctx.createBufferSource(), airBand = ctx.createBiquadFilter(), airGain = ctx.createGain();
    const dull = ctx.createBiquadFilter(), flutter = ctx.createGain(), wobble = ctx.createOscillator(), wobbleBy = ctx.createGain(), level = ctx.createGain(), send = ctx.createGain(), place = ctx.createPanner();
    const oscs = [[1, 'sawtooth', 0.2], [1.011, 'sawtooth', 0.18], [0.992, 'sawtooth', 0.16], [2.004, 'square', 0.05]].map(([r, wave, g]) => {
        const o = ctx.createOscillator(), gain = ctx.createGain();
        o.type = wave; o.frequency.value = hz * r; gain.gain.value = g;
        o.connect(gain); gain.connect(mix); o.start();
        return { o, r };
    });
    body.type = 'lowpass'; body.frequency.value = hz * 14; body.Q.value = 1.1;
    air.buffer = noise; air.loop = true; airBand.type = 'bandpass'; airBand.frequency.value = hz * 9; airBand.Q.value = 0.8; airGain.gain.value = H.air * 0.35;
    air.connect(airBand); airBand.connect(airGain); airGain.connect(dull); air.start(0, Math.random() * 0.9);
    mix.connect(body); body.connect(dull);
    dull.type = 'lowpass'; dull.frequency.value = 9000;
    wobble.frequency.value = 7 + seedOf(id + 'w') * 5; wobbleBy.gain.value = 0.18; flutter.gain.value = 0.82;
    wobble.connect(wobbleBy); wobbleBy.connect(flutter.gain); wobble.start();
    dull.connect(flutter); flutter.connect(level);
    level.gain.value = 0.0001;
    place.panningModel = 'HRTF'; place.distanceModel = 'inverse'; place.refDistance = 7; place.rolloffFactor = 1; place.maxDistance = 10000;
    level.connect(place); place.connect(out);
    send.gain.value = 0.1; level.connect(send); send.connect(wet);
    return { id, kind, hz, oscs, steady: [...oscs.map(x => x.o), air, wobble], level, dull, send, place, airBand, last: null, near: null, quietSince: 0 };
}
export const humsNow = () => [...hums.values()].map(h => ({ id: h.id, kind: h.kind, loud: h.level.gain.value, hz: h.oscs[0].o.frequency.value, dull: h.dull.frequency.value, near: h.near }));   // (to look at)
function placeAt(p, at, t) {
    if (p.positionX) { p.positionX.setTargetAtTime(at[0], t, 0.03); p.positionY.setTargetAtTime(at[1], t, 0.03); p.positionZ.setTargetAtTime(at[2], t, 0.03); }
    else p.setPosition(at[0], at[1], at[2]);
}
function humEnd(h) {
    for (const o of h.steady) try { o.stop(); } catch { /* gone */ }
    h.place.disconnect(); h.send.disconnect();
    hums.delete(h.id);
}
export function whirs(list = []) {
    if (!AC || broken) return;
    const told = performance.now();
    if (list.length) humTold = told;
    if (quiet) list = [];
    if (list.length && !rig) try { rig = rigOf(playback()); } catch (err) { broken = true; console.warn('sound: none to be had here —', err?.message ?? err); return; }
    if (!rig) return;
    const ctx = rig.ctx, t = ctx.currentTime;
    if (list.length) wakeOutput(ctx);
    // The nearest few — one heard already a little preferred, so that two at the same distance do not trade places.
    const by = (x) => Math.hypot(...x.at) - (hums.has(x.id) ? 15 : 0);
    const nearest = (kind, n) => list.filter(x => (x.kind === 'bomb') === (kind === 'bomb') && HUMS[x.kind] && by(x) < HUMS[x.kind].hear).sort((a, b) => by(a) - by(b)).slice(0, n);
    const now = [...nearest('drone', HUMS_AT_ONCE), ...nearest('bomb', BOMBS_AT_ONCE)], keep = new Set(now.map(x => x.id));
    for (const x of now) {
        let h = hums.get(x.id);
        if (h && h.kind !== x.kind) { humEnd(h); h = null; }
        if (!h) { h = humOf(rig, x.id, x.kind); hums.set(x.id, h); }
        h.quietSince = 0;
        const H = HUMS[x.kind], away = Math.hypot(...x.at), seconds = h.last ? Math.max(0.001, (told - h.last) / 1000) : 0;
        // Coming nearer, a little higher; going away, lower.
        const closing = h.near != null && seconds > 0 ? (away - h.near) / seconds : 0;
        h.closing = (h.closing ?? 0) * 0.85 + Math.max(-60, Math.min(60, closing)) * 0.15;
        h.near = away; h.last = told;
        const fall = Number.isFinite(x.fall) ? x.fall : null, down = fall == null ? 1 : Math.max(0.28, 1 - fall * 0.32);
        const pitch = (343 / (343 + h.closing)) * (x.busy ? 1.1 : 1) * down;
        for (const { o, r } of h.oscs) o.frequency.setTargetAtTime(h.hz * r * pitch, t, 0.08);
        h.airBand.frequency.setTargetAtTime(h.hz * 9 * pitch, t, 0.08);
        placeAt(h.place, x.at, t);
        h.dull.frequency.setTargetAtTime(Math.max(260, (x.hidden ? 900 : 9000) / (1 + away / 70)), t, 0.12);   // the air takes the highs; a house more
        const loud = H.loud * (x.hidden ? 0.5 : 1) * (fall == null ? 1 : Math.max(0, 1 - fall / 3.5)) * (x.busy ? 1.2 : 1);
        h.level.gain.setTargetAtTime(Math.max(0.0001, loud), t, 0.15);
        h.send.gain.setTargetAtTime(Math.min(0.6, 0.08 + away / 220), t, 0.2);   // far off, more of the town's echo
    }
    for (const h of [...hums.values()]) {
        if (keep.has(h.id)) continue;
        if (!h.quietSince) { h.quietSince = told; h.level.gain.setTargetAtTime(0.0001, t, 0.25); h.last = null; h.near = null; }
        else if (told - h.quietSince > 1500) humEnd(h);
    }
    if (hums.size) humWatch ??= setInterval(() => {   // nobody telling: silence, and when all are gone, no more watching
        if (performance.now() - humTold > 500) whirs([]);
        if (!hums.size) { clearInterval(humWatch); humWatch = null; }
    }, 300);
}

// ---------- the town itself: what is always to be heard ----------
//
// A city is never quiet. Under everything a low hum — traffic streets away, machines on the roofs — that swells and
// sinks as the traffic does; a breath of wind now and then; and, every so often, something of its own from somewhere
// round about, and all of it calm: by day sparrows in a tree, now and then a crow far off; a wind bell under somebody's
// eaves; by night fewer of them, insects in the green. Under it, now and then, a guitar somewhere (guitarOf). All of
// it under what happens close by. ambience(on, night): each frame, on foot.
let town = null, townGuitar = null, wild = false;
export function setWild(on) { wild = !!on; }
// Another tune has the ear (Kuukan City: the village's own, tunes.js): the town's guitar keeps its phrases to itself
// meanwhile — two musics at once is one too many (Mikko 1.12.2026).
let elsewhere = false;
export function otherSong(on) { elsewhere = !!on; }   // (Kuukan City: a village in an emptied country — no traffic swells under it)
function townOf(ctx) {
    const { out, wet, noise } = rig, master = ctx.createGain();
    master.gain.value = 0.0001; master.connect(out);
    const send = ctx.createGain(); send.gain.value = 0.25; master.connect(send); send.connect(wet);
    const steady = [];
    // the hum: two noises, low, one each side — steady: a hum that rose and fell slowly was the sea, not a town
    for (const [side, hz] of [[-0.7, 140], [0.7, 170]]) {
        const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner();
        n.buffer = noise; n.loop = true; f.type = 'lowpass'; f.frequency.value = hz; f.Q.value = 0.5; f2.type = 'lowpass'; f2.frequency.value = hz * 2.2;
        g.gain.value = 0.4; p.pan.value = side;
        n.connect(f); f.connect(f2); f2.connect(g); g.connect(p); p.connect(master);
        n.start(0, Math.random() * 0.9); steady.push(n);
    }
    // the traffic of the streets about: a band of noise that swells as cars go by out of sight
    {
        const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        n.buffer = noise; n.loop = true; f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 0.6; g.gain.value = 0.0001;
        n.connect(f); f.connect(g); g.connect(master); n.start(0, Math.random() * 0.9); steady.push(n);
        var traffic = g, trafficBand = f;
    }
    // the things of the town go through a way of their own (at their own level, not the hum's), faded with it
    const bus = ctx.createGain(), busWet = ctx.createGain(); bus.connect(out); busWet.connect(wet);
    // ...and a guitar, somewhere: the lone steel-strung one of Sneak's music, in its room (guitarOf), without the wind
    // and the strings that come in when one is noticed — only its few notes and its long silences
    if (townGuitar?.ctx !== ctx) townGuitar = guitarOf(ctx);   // made once, and kept from one walk to the next: only its level comes and goes
    const guitar = townGuitar;
    return { master, send, bus, busWet, guitar, steady, traffic, trafficBand, next: { swell: 0, event: 0, phrase: 0 }, night: false, going: false };
}
// The things of the town, now and then, from a side and a distance of their own.
function townEvent(rig, night) {
    const ctx = rig.ctx, t = ctx.currentTime + 0.05, pan = Math.random() * 1.6 - 0.8, away = 30 + Math.random() * 120, pick = Math.random();
    const by = { ...rig, out: town.bus, wet: town.busWet };   // through the town's own way, so they fade with it
    if (!night && pick < 0.15) {   // a crow, on a roof well off: a rough 'kaa' or two, falling at the end — another answering further off now and then
        const caws = 1 + Math.floor(Math.random() * 2), hz = 480 + Math.random() * 120, crow = voice(by, 0.3, { away: away + 50, pan, echo: 0.8, grit: 0 });
        for (let i = 0; i < caws; i++) caw(rig, crow, t + i * (0.45 + Math.random() * 0.1), hz);
        if (Math.random() < 0.4) { const to2 = voice(by, 0.2, { away: away + 110, pan: -pan, echo: 0.9, grit: 0 }); for (let i = 0; i < 2; i++) caw(rig, to2, t + 1.6 + i * 0.45, hz * 0.94); }
        return;
    }
    if (pick < 0.55) {
        const to = voice(by, 1.0, { away, pan, echo: 0.6, grit: 0.05 });   // far off: voice dulls and lowers it
        if (night) for (let i = 0; i < 20; i++) chirp(rig, to, t + i * 0.24 + Math.random() * 0.05, 4400 + Math.random() * 300, 0.05, 0.05);   // insects in the green, a while
        else for (let i = 0, n = 4 + Math.floor(Math.random() * 6); i < n; i++) chirp(rig, to, t + i * (0.09 + Math.random() * 0.22), 3800 + Math.random() * 1400);   // sparrows in a tree
    } else furin(rig, voice(by, 0.25, { away: 12 + Math.random() * 25, pan, echo: 0.5, grit: 0 }), t);   // a wind bell under somebody's eaves, stirred
}
// A wind bell (furin): a small cup of glass struck by its clapper as the paper under it catches the wind — a few
// strokes, close or far apart, each ringing in its own few partials (struck), high and clear.
function furin(rig, to, t) {
    const k = 0.9 + Math.random() * 0.25;
    for (let i = 0, n = 2 + Math.floor(Math.random() * 5), at = t; i < n; i++, at += 0.25 + Math.random() * 0.9)
        struck(rig, to, at, [[2350, 0.05, 1.6], [3410, 0.03, 1.1], [5230, 0.018, 0.6], [6890, 0.008, 0.35]], k * (0.98 + Math.random() * 0.04));
}

function caw({ ctx, noise }, to, t, hz) {   // a crow: a hoarse voice through the shape of an open throat, dropping at the end — not a shriek: the edge taken off it, the throat wide
    const o = ctx.createOscillator(), n = ctx.createBufferSource(), mix = ctx.createGain(), soft = ctx.createBiquadFilter(), f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(hz, t); o.frequency.linearRampToValueAtTime(hz * 1.03, t + 0.08); o.frequency.exponentialRampToValueAtTime(hz * 0.8, t + 0.32);
    n.buffer = noise; n.loop = true;
    const ng = ctx.createGain(); ng.gain.value = 0.35; n.connect(ng); ng.connect(mix); o.connect(mix);
    soft.type = 'lowpass'; soft.frequency.value = 2200; soft.Q.value = 0.5; mix.connect(soft);
    f1.type = 'bandpass'; f1.frequency.value = 1050; f1.Q.value = 1.4; f2.type = 'bandpass'; f2.frequency.value = 1600; f2.Q.value = 1.8;
    soft.connect(f1); soft.connect(f2); f1.connect(g); f2.connect(g); g.connect(to);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.05); g.gain.setValueAtTime(0.35, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
    o.start(t); n.start(t, Math.random() * 0.9); o.stop(t + 0.4); n.stop(t + 0.4);
}
function chirp({ ctx }, to, t, hz, long = 0.06, loud = 0.06) {   // a small bird: a quick slide up and down
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(hz * 0.8, t); o.frequency.exponentialRampToValueAtTime(hz * 1.15, t + long * 0.4); o.frequency.exponentialRampToValueAtTime(hz * 0.9, t + long);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    o.connect(g); g.connect(to); o.start(t); o.stop(t + long + 0.02);
}
// Told each frame; not told for half a second (a hidden tab draws no frames), it falls silent by itself. Silent a few
// seconds, it is taken down altogether — nothing left running — and made again on the next walk.
let townTold = 0, townWatch = null, townWoken = 0;
const GUITAR = 0.3;   // how loud the town's guitar is (Sneak's plays at 0.5), under everything
export function ambience(on, night = false) {
    if (!AC || broken) return;
    if (on && !quiet) {
        try { rig ??= rigOf(playback()); } catch (err) { broken = true; return; }
        const ctx = rig.ctx, t = ctx.currentTime, now = performance.now();
        townTold = now;
        if (ctx.state === 'suspended') {   // not yet let to sound (before the first click or key): asked now and then, not every frame
            if (now - townWoken > 1000) { townWoken = now; wakeOutput(ctx); }
            return;
        }
        town ??= townOf(ctx);
        if (!town.going) {
            town.going = true; town.night = night;
            town.master.gain.setTargetAtTime(night ? 0.045 : 0.07, t, 1.2); town.bus.gain.setTargetAtTime(1, t, 0.3); town.busWet.gain.setTargetAtTime(1, t, 0.3); town.guitar.out.gain.setTargetAtTime(GUITAR, t, 2); warmGuitar(ctx);
            townWatch ??= setInterval(() => {
                if (town?.going && performance.now() - townTold > 500) ambience(false);
                if (!town) { clearInterval(townWatch); townWatch = null; }
            }, 300);
        }
        if (town.night !== night) { town.night = night; town.master.gain.setTargetAtTime(night ? 0.045 : 0.07, t, 2); }
        const n = town.next;
        if (now > n.swell) {   // a car or two out of sight, a lull: faint, and slow to come and go
            n.swell = now + 5000 + Math.random() * 7000;
            town.traffic.gain.setTargetAtTime(wild ? 0.0001 : (night ? 0.025 : 0.06) * Math.random(), t, 3);
            town.trafficBand.frequency.setTargetAtTime(380 + Math.random() * 300, t, 3);
        }
        if (!n.phrase) n.phrase = now + 4000 + Math.random() * 4000;
        else if (now > n.phrase) {   // the guitar: a phrase, then a long silence; not while a game's own music plays
            let long = 4;
            if (!music?.going && !song?.going && !elsewhere) long = phrase(town.guitar, t + 0.05) - t;
            n.phrase = now + (long + (night ? 8 : 4) + Math.random() * 8) * 1000;
        }
        if (!n.event) n.event = now + 4000 + Math.random() * 6000;
        else if (now > n.event) { n.event = now + (night ? 12000 : 7000) + Math.random() * (night ? 20000 : 14000); townEvent(rig, night); }
    } else if (town?.going) {
        const tw = town, t = rig.ctx.currentTime;
        tw.going = false;
        for (const g of [tw.master.gain, tw.bus.gain, tw.busWet.gain, tw.guitar.out.gain]) g.setTargetAtTime(0.0001, t, 0.6);
        setTimeout(() => {
            if (town !== tw || tw.going) return;
            for (const o of tw.steady) try { o.stop(); } catch { /* gone */ }
            for (const g of [tw.master, tw.send, tw.bus, tw.busWet]) g.disconnect();   // (the guitar stays, silent: townGuitar)
            town = null;
        }, 4000);
    }
}

// ---------- footsteps ----------
//
// A step as a shoe makes it on a street: the heel coming down — a dull knock, more felt than heard — the grit under
// it ticking, and the sole scuffing off a moment later; on grass none of the knock, only the blades brushed. Each a
// little different (no two steps alike), harder running, hardly anything crouched. One's own from close under one;
// another's from where they are, fainter and duller the further off (heardAt), as anything else in the street is.
//   footstep(away, pan, hard, soft): metres off and to which side (−1…1); hard 0…1 (a crouch 0.25, a walk 0.6, a run 1);
//   soft: on grass
const STEP_LOUD = 0.4;   // (it was 0.55: under the rest)
export function footstep(away = 0, pan = 0, hard = 0.6, soft = false) {
    if (quiet || broken || !AC || away > 45) return;
    try {
        rig ??= rigOf(playback());
        wakeOutput(rig.ctx);
        const k = 0.85 + Math.random() * 0.3, h = Math.max(0.1, Math.min(1, hard));
        const to = voice(rig, STEP_LOUD * (0.5 + 0.5 * h), { away, pan, echo: 0.06, grit: 0.05 }), t = rig.ctx.currentTime + Math.min(0.2, away / 343) + 0.004;
        if (soft) {   // grass: brushed, no knock
            hiss(rig, to, t, 0.09 * k, 900 * k, 0.5 * h, 'lowpass', 500, 0.7);
            hiss(rig, to, t + 0.01, 0.07, 3200 * k, 0.22 * h, 'bandpass', 2000, 0.8);
        } else {
            hiss(rig, to, t, 0.035 * k, 420 * k, 0.95 * h, 'lowpass', 180, 0.8);              // the heel's knock
            hiss(rig, to, t, 0.012, 2600 * k, 0.32 * h, 'bandpass', null, 1.4);                // …and the grit under it
            if (h > 0.5) crackle(rig, to, t + 0.004, 0.03, 3, 3800 * k, 0.12 * h, 5);          // a stone or two, harder going
            hiss(rig, to, t + 0.055 + 0.03 * Math.random(), 0.05 * k, 1500 * k, 0.14 * h, 'bandpass', 900, 0.8);   // the sole scuffing off
        }
    } catch (err) { broken = true; console.warn('sound: none to be had here —', err?.message ?? err); }
}

// ---------- a word said ----------
//
// Nobody here speaks a tongue one knows: what is heard of somebody talking is a small quick chatter — a high little
// voice at their own height, a mouth opening to each syllable's vowel, a tick of breath before it. (Chosen by ear of
// three, Mikko 25.12.2026; how long of a line is heard at all: speech.js HEARD.)
//   babble(away, pan, { hz, vowel, loud }): hz — the voice's note; vowel: 'a' | 'e' | 'i' | 'o' | 'u'; loud: 1 as it is
//   said to one's face, more for a word said hard
const MOUTHS = { a: [790, 1240], e: [520, 1860], i: [330, 2240], o: [470, 900], u: [350, 740] };   // the two hollows of a mouth at each vowel, Hz
const SAY_LOUD = 0.063, SMALL = 1.2;   // SMALL: how much smaller than a grown head the one it sounds in is
let throat = null;   // the wave of the voice itself, made once: { ctx, wave }
export function spoken(rig, { away = 0, pan = 0, hz = 200, vowel = 'a', loud = 1, at = rig.ctx.currentTime } = {}) {
    const { ctx } = rig, t = at + 0.004, long = loud > 1 ? 0.11 : 0.085, [f1, f2] = MOUTHS[vowel] ?? MOUTHS.a;
    if (throat?.ctx !== ctx) { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) im[i] = 1 / i ** 1.6; throat = { ctx, wave: ctx.createPeriodicWave(re, im) }; }
    const to = voice(rig, SAY_LOUD * loud, { away, pan, echo: 0.05, grit: 0 }), o = ctx.createOscillator(), breath = ctx.createGain();
    o.setPeriodicWave(throat.wave);
    o.frequency.setValueAtTime(hz * 1.75, t); o.frequency.exponentialRampToValueAtTime(hz * 1.62, t + long);
    breath.gain.setValueAtTime(0.0001, t); breath.gain.linearRampToValueAtTime(1, t + 0.018); breath.gain.linearRampToValueAtTime(0.0001, t + long);
    o.connect(breath);
    for (const [f, q, by] of [[f1 * SMALL, 2, 1], [f2 * SMALL, 3, 0.45]]) {
        const hollow = ctx.createBiquadFilter(), g = ctx.createGain();
        hollow.type = 'bandpass'; hollow.Q.value = q; hollow.frequency.setValueAtTime(f * 0.75, t); hollow.frequency.exponentialRampToValueAtTime(f, t + 0.03);   // (the mouth opening)
        g.gain.value = by; breath.connect(hollow); hollow.connect(g); g.connect(to);
    }
    hiss(rig, to, t, 0.016, 2600, 0.12, 'bandpass', null, 1);
    o.start(t); o.stop(t + long + 0.02);
}
export function babble(away = 0, pan = 0, how = {}) {
    if (quiet || broken || !AC || away > 30) return;
    try {
        rig ??= rigOf(playback());
        wakeOutput(rig.ctx);
        spoken(rig, { ...how, away, pan });
    } catch (err) { broken = true; console.warn('sound: none to be had here —', err?.message ?? err); }
}

// ---------- engines: the cars, heard where they are ----------
//
// A car near enough is heard as its engine and its tyres. The engine is made of loops (sound-make.js, engineLoop):
// each kind's at a few revs, lifted off and opened up, made a few at a time the first time a kind is wanted; a car
// plays the two nearest its revs, faster or slower to be at them, and crossfades between lifted off and opened up as
// its throttle goes — through its gears (rpmOf), so that it climbs and drops back as a car does; a scooter's belt
// holds its revs up under throttle. No two cars alike: each its own few revs higher or lower, and its body booming at
// a note of its own. Under it the tyres on the road, a rumble and a hiss, louder the faster; a scooter's belt whines.
// From where it is (an HRTF panner): fainter and duller off, and coming nearer a little higher, going away lower.
// One's own from just before one. The nearest few at once; not told for half a second, they fall silent by themselves.
//   engines(list), each frame: [{ id, at: [x, y, z] metres from one's head (x right, y up, −z ahead) — or null, one's own —,
//   speed: m/s, load: 0…1 (the throttle), kind: 'car' | 'scooter' }]
const ENGINES_AT_ONCE = 5, ENGINE_HEAR = 110, ENGINE_LOUD = 0.7;   // all of them a little quieter than they were made: under the rest
const engineVoices = new Map();
let engineTold = 0, engineWatch = null;
// The loops of a kind, asked for the first time the kind is wanted (ask: no frame waits for them): null until all are there.
function bankOf(rig, kind) {
    let bank = rig.bank.get(kind);
    if (!bank) {
        const E = ENGINE_KINDS[kind], ctx = rig.ctx, rate = Math.max(22050, ctx.sampleRate / 2);   // nothing in an engine above a few kHz: made at half the rate, in half the time
        bank = { ready: false, loops: E.rpms.map(() => []) };
        rig.bank.set(kind, bank);
        let left = E.rpms.length * ENGINE_LOADS.length;
        E.rpms.forEach((rpm, i) => ENGINE_LOADS.forEach((load, j) => ask('engine', [kind, rpm, load, rate]).then(([d]) => {
            try {
                const b = ctx.createBuffer(1, d.length, rate);
                b.copyToChannel(d, 0); bank.loops[i][j] = b;
                if (!--left) bank.ready = true;
            } catch (err) { console.warn('sound: no engines to be had —', err?.message ?? err); }
        })));
    }
    return bank.ready ? bank : null;
}
function engineOf(rig, id, kind, bank, own) {
    const { ctx, out, noise } = rig, seed = seedOf(id), E = ENGINE_KINDS[kind];
    const mix = ctx.createGain(), body = ctx.createBiquadFilter(), dull = ctx.createBiquadFilter(), level = ctx.createGain(), place = ctx.createPanner(), send = ctx.createGain();
    body.type = 'peaking'; body.frequency.value = 140 + seed * 700; body.Q.value = 1.3; body.gain.value = (seedOf(id + 'b') - 0.35) * 9;   // its body's own note
    const loops = bank.loops.map(row => row.map(buffer => {
        const s = ctx.createBufferSource(), g = ctx.createGain();
        s.buffer = buffer; s.loop = true; g.gain.value = 0;
        s.connect(g); g.connect(mix); s.start(0, Math.random() * buffer.duration);
        return { s, g };
    }));
    // the tyres: a rumble and a hiss off the road
    const rumble = ctx.createBufferSource(), rumbleLp = ctx.createBiquadFilter(), rumbleG = ctx.createGain(), hiss = ctx.createBufferSource(), hissBand = ctx.createBiquadFilter(), hissG = ctx.createGain();
    rumble.buffer = noise; rumble.loop = true; rumbleLp.type = 'lowpass'; rumbleLp.frequency.value = 170 + seed * 90; rumbleLp.Q.value = 0.9; rumbleG.gain.value = 0;
    hiss.buffer = noise; hiss.loop = true; hissBand.type = 'bandpass'; hissBand.frequency.value = 1100 + seed * 500; hissBand.Q.value = 0.6; hissG.gain.value = 0;
    rumble.connect(rumbleLp); rumbleLp.connect(rumbleG); rumbleG.connect(mix); hiss.connect(hissBand); hissBand.connect(hissG); hissG.connect(mix);
    rumble.start(0, Math.random() * 0.9); hiss.start(0, Math.random() * 0.9);
    const steady = [...loops.flat().map(l => l.s), rumble, hiss];
    let whine = null;
    if (kind === 'scooter') {   // its belt, whining with the wheel
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.value = 300; g.gain.value = 0;
        o.connect(g); g.connect(mix); o.start(); steady.push(o);
        whine = { o, g };
    }
    mix.connect(body); body.connect(dull);
    dull.type = 'lowpass'; dull.frequency.value = 9000; dull.Q.value = 0.6;
    dull.connect(level); level.gain.value = 0.0001;
    place.panningModel = 'HRTF'; place.distanceModel = 'inverse'; place.refDistance = 5; place.rolloffFactor = 1; place.maxDistance = 10000;
    level.connect(place); place.connect(out);
    send.gain.value = 0.08; level.connect(send); send.connect(rig.streetSend());
    return { id, kind, E, seed, own, loops, rumbleG, hissG, whine, level, dull, send, place, steady, rpm: E.idle, load: 0.2, near: null, last: null, closing: 0, quietSince: 0 };
}
function engineEnd(e) { for (const o of e.steady) try { o.stop(); } catch { /* gone */ } e.place.disconnect(); e.send.disconnect(); engineVoices.delete(e.id); }
export function engines(list = []) {
    if (!AC || broken) return;
    const told = performance.now();
    if (list.length) engineTold = told;
    if (quiet) list = [];
    if (list.length && !rig) try { rig = rigOf(playback()); } catch (err) { broken = true; return; }
    if (!rig) return;
    const ctx = rig.ctx, t = ctx.currentTime;
    if (list.length) wakeOutput(ctx);
    const by = (x) => (x.at ? Math.hypot(...x.at) : 0) - (engineVoices.has(x.id) ? 10 : 0);
    const now = list.filter(x => !x.at || Math.hypot(...x.at) < ENGINE_HEAR).sort((a, b) => by(a) - by(b)).slice(0, ENGINES_AT_ONCE), keep = new Set();
    for (const x of now) {
        const kind = ENGINE_KINDS[x.kind] ? x.kind : 'car';
        let e = engineVoices.get(x.id);
        if (e && e.kind !== kind) { engineEnd(e); e = null; }
        if (!e) {
            const bank = bankOf(rig, kind);
            if (!bank) continue;   // its loops not made yet: in a moment
            e = engineOf(rig, x.id, kind, bank, !x.at); engineVoices.set(x.id, e);
        }
        keep.add(x.id);
        e.quietSince = 0;
        const E = e.E, seconds = e.last ? Math.min(0.25, Math.max(0.001, (told - e.last) / 1000)) : 0, away = x.at ? Math.hypot(...x.at) : 0;
        // Coming nearer, a little higher; going away, lower.
        const closing = x.at && e.near != null && seconds > 0 ? (away - e.near) / seconds : 0;
        e.closing = e.closing * 0.85 + Math.max(-50, Math.min(50, closing)) * 0.15;
        e.near = x.at ? away : null; e.last = told;
        const speed = Math.abs(x.speed ?? 0), load = Math.max(0, Math.min(1, x.load ?? 0.3));
        e.load += (load - e.load) * (seconds ? Math.min(1, seconds * 7) : 1);
        const want = rpmOf(kind, speed, e.load) * (0.95 + e.seed * 0.1);
        e.rpm += (want - e.rpm) * (seconds ? Math.min(1, seconds * (kind === 'scooter' ? 4 : 8)) : 1);
        const pitch = 343 / (343 + e.closing), mix = rpmMix(E.rpms, e.rpm), f = Math.max(0, Math.min(1, (e.load - ENGINE_LOADS[0]) / (ENGINE_LOADS[1] - ENGINE_LOADS[0])));
        const on = Math.sin(f * Math.PI / 2), off = Math.cos(f * Math.PI / 2);
        e.loops.forEach((row, i) => row.forEach(({ s, g }, j) => {
            g.gain.setTargetAtTime(mix[i].weight * (j ? on : off), t, 0.06);
            s.playbackRate.setTargetAtTime(mix[i].rate * pitch, t, 0.04);
        }));
        e.rumbleG.gain.setTargetAtTime(Math.min(1, speed / 22) * 0.55, t, 0.15);
        e.hissG.gain.setTargetAtTime(Math.min(1, speed / 28) * 0.22, t, 0.15);
        if (e.whine) { e.whine.o.frequency.setTargetAtTime((180 + speed * 55) * pitch, t, 0.08); e.whine.g.gain.setTargetAtTime(Math.min(1, speed / 8) * 0.012 * (0.4 + 0.6 * e.load), t, 0.1); }
        placeAt(e.place, x.at ?? [0, -0.6, -1.4], t);
        e.dull.frequency.setTargetAtTime(e.own ? (kind === 'scooter' ? 9000 : 3800) : Math.max(500, 10000 / (1 + away / 45)), t, 0.15);   // in one's own car, the cabin between
        e.level.gain.setTargetAtTime((e.own ? 0.26 : 0.5) * (0.75 + 0.25 * e.load) * ENGINE_LOUD, t, 0.12);
        e.send.gain.setTargetAtTime(Math.min(0.55, (e.own ? 0.03 : 0.08) + away / 160), t, 0.2);
    }
    for (const e of [...engineVoices.values()]) {
        if (keep.has(e.id)) continue;
        if (!e.quietSince) { e.quietSince = told; e.level.gain.setTargetAtTime(0.0001, t, 0.25); e.last = null; e.near = null; }
        else if (told - e.quietSince > 1500) engineEnd(e);
    }
    if (engineVoices.size || list.length) engineWatch ??= setInterval(() => {
        if (performance.now() - engineTold > 500) engines([]);
        if (!engineVoices.size) { clearInterval(engineWatch); engineWatch = null; }
    }, 300);
}
export const enginesNow = () => [...engineVoices.values()].map(e => ({ id: e.id, kind: e.kind, rpm: Math.round(e.rpm), load: +e.load.toFixed(2), loud: +e.level.gain.value.toFixed(3), near: e.near }));   // (to look at)

// ---------- Sneak: the blind ones, heard where they are ----------
//
// A blind one is heard before it is seen: now and then a breath drawn in and let out through a throat gone wrong —
// a wet, knocking rattle (noise through a narrow band, beaten quickly on and off) over a low groan — from where it is,
// as a head hears it, fainter and duller the further off. After somebody, it breathes quicker, harder and higher.
// rasps(list), each frame: [{ id, at: [x, y, z] metres from one's head (x right, y up, −z ahead), busy }].
const RASP_HEAR = 45, RASPS_AT_ONCE = 4;
const raspNext = new Map();
function raspOf(rig, at, busy, seed) {
    const { ctx, out, wet, noise } = rig, t = ctx.currentTime + 0.02, long = busy ? 0.55 + seed * 0.2 : 0.9 + seed * 0.5, away = Math.hypot(...at);
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), knock = ctx.createGain(), beat = ctx.createOscillator(), beatBy = ctx.createGain();
    const groan = ctx.createOscillator(), groanLow = ctx.createBiquadFilter(), groanGain = ctx.createGain(), env = ctx.createGain(), dull = ctx.createBiquadFilter(), place = ctx.createPanner(), send = ctx.createGain();
    src.buffer = noise; src.loop = true;
    band.type = 'bandpass'; band.Q.value = 5;
    const lo = (busy ? 900 : 620) * (0.85 + seed * 0.3);
    band.frequency.setValueAtTime(lo, t); band.frequency.linearRampToValueAtTime(lo * 1.5, t + long * 0.45); band.frequency.linearRampToValueAtTime(lo * 0.8, t + long);   // in, and out
    beat.type = 'square'; beat.frequency.setValueAtTime((busy ? 30 : 19) + seed * 6, t); beat.frequency.linearRampToValueAtTime((busy ? 24 : 14) + seed * 4, t + long);
    beatBy.gain.value = 0.5; knock.gain.value = 0.5;   // on and off: 0 … 1
    beat.connect(beatBy); beatBy.connect(knock.gain);
    src.connect(band); band.connect(knock); knock.connect(env);
    groan.type = 'sawtooth'; groan.frequency.setValueAtTime((busy ? 92 : 68) + seed * 14, t); groan.frequency.linearRampToValueAtTime((busy ? 80 : 58) + seed * 10, t + long);
    groanLow.type = 'lowpass'; groanLow.frequency.value = 380; groanGain.gain.value = 0.35;
    groan.connect(groanLow); groanLow.connect(groanGain); groanGain.connect(env);
    const loud = busy ? 1.3 : 0.9;
    env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(loud, t + 0.07); env.gain.setValueAtTime(loud, t + long * 0.6); env.gain.exponentialRampToValueAtTime(0.0001, t + long);
    dull.type = 'lowpass'; dull.frequency.value = Math.max(500, 7000 / (1 + away / 12));
    place.panningModel = 'HRTF'; place.distanceModel = 'inverse'; place.refDistance = 3; place.rolloffFactor = 1.2; place.maxDistance = 10000;
    placeAt(place, at, t);
    env.connect(dull); dull.connect(place); place.connect(out);
    send.gain.value = Math.min(0.5, 0.1 + away / 90); dull.connect(send); send.connect(wet);
    for (const o of [src, beat, groan]) { o.start(t, o === src ? Math.random() * 0.9 : 0); o.stop(t + long + 0.05); }
    groan.onended = () => { place.disconnect(); send.disconnect(); };
}
export function rasps(list = []) {
    if (!AC || broken || quiet) return;
    const near = list.filter(x => Math.hypot(...x.at) < RASP_HEAR).sort((a, b) => Math.hypot(...a.at) - Math.hypot(...b.at)).slice(0, RASPS_AT_ONCE);
    if (!near.length) return;
    try { rig ??= rigOf(playback()); } catch (err) { broken = true; console.warn('sound: none to be had here —', err?.message ?? err); return; }
    wakeOutput(rig.ctx);
    const now = performance.now();
    for (const x of near) {
        const seed = seedOf(x.id), when = raspNext.get(x.id);
        if (when === undefined) { raspNext.set(x.id, now + 300 + Math.random() * 2500); continue; }   // first heard: not all at once
        if (now < when) continue;
        raspOf(rig, x.at, !!x.busy, seed);
        raspNext.set(x.id, now + (x.busy ? 1000 + Math.random() * 900 : 2600 + Math.random() * 3200));
    }
    if (raspNext.size > 64) raspNext.clear();
}

// ---------- Sneak: music under it ----------
//
// An empty town gone to weeds: a lone steel-strung guitar of the high, bright, small kind — each note a double string,
// plucked (a string made as a real one sounds: a burst of noise going round a loop that dulls it a little each time),
// in a room. A few notes and long silences between, slow and uneven as a hand is; a low open string under them now and
// then; a note slid down to the next; a bell-like harmonic. Minor, open, hollow. Wind under it all. Noticed, a low
// bowed string swells in under it; hunted, it turns to a tremolo of two strings a semitone apart over a heartbeat, and
// the guitar picks one low note over and over. sneakSong(on, tense): on while one plays; tense 0…1 (1: they are after
// one) — eased into, both ways. book: written pieces to play between the phrases (bookOn).
const SCALE = [40, 47, 52, 55, 57, 59, 62, 64, 66, 67, 69, 71, 74];   // E minor, open: E2 B2 E3 G3 A3 B3 D4 E4 F#4 G4 A4 B4 D5
const SONG_CHORDS = [   // bass, and what the tune keeps to over it
    { bass: 40, tones: [52, 55, 59, 64, 67, 71] },        // E minor
    { bass: 48, tones: [52, 55, 59, 64, 67, 71] },        // C major 7
    { bass: 43, tones: [55, 59, 62, 66, 67, 74] },        // G
    { bass: 45, tones: [52, 57, 59, 64, 69, 71] },        // A minor 9
    { bass: 47, tones: [54, 59, 62, 64, 66, 71] },        // B minor 7 (sus)
];
let song = null;
const strings = new Map();
function stringOf(ctx, n, dull = 0.996) {   // a plucked string, made once: [buffer, its period's length]
    const key = `${n}:${dull}`;
    if (strings.has(key)) return strings.get(key);
    const rate = ctx.sampleRate, f = hz(n), N = Math.max(2, Math.floor(rate / f - 0.5)), long = Math.floor(rate * (n < 50 ? 4.5 : 3.2));
    const made = ctx.createBuffer(1, long, rate), d = made.getChannelData(0);
    let last = 0;
    for (let i = 0; i < N; i++) { const v = Math.random() * 2 - 1; last = last * 0.35 + v * 0.65; d[i] = last; }   // the pluck: a burst, a little softened (a thumb, not a pick)
    for (let i = N; i < long; i++) d[i] = dull * 0.5 * (d[i - N] + (i > N ? d[i - N - 1] : 0));
    const fade = Math.floor(rate * 0.25);
    for (let i = 0; i < fade; i++) d[long - 1 - i] *= i / fade;   // (a low string has not died away by its end: let go of, not cut)
    const made2 = [made, N];
    strings.set(key, made2);
    return made2;
}
// The guitar in its room: what a note goes into (into), and out of it to the ears (out, silent until turned up).
// Sneak's music plays it (songOf), and the town, now and then, on foot (ambience).
function guitarOf(ctx) {
    const out = ctx.createGain(), room = ctx.createConvolver(), wet = ctx.createGain(), dry = ctx.createGain(), body = ctx.createBiquadFilter(), bright = ctx.createBiquadFilter(), into = ctx.createGain();
    out.gain.value = 0.0001; out.connect(ctx.destination); into.gain.value = 0.35;   // the guitar: well under everything
    hallFor(room, () => longEcho(ctx, 4.5)); wet.gain.value = 0.55; dry.gain.value = 0.8;
    body.type = 'peaking'; body.frequency.value = 210; body.Q.value = 1.2; body.gain.value = 5;          // the box of it
    bright.type = 'peaking'; bright.frequency.value = 2600; bright.Q.value = 0.9; bright.gain.value = 3;  // the steel
    into.connect(body); body.connect(bright); bright.connect(dry); bright.connect(wet); dry.connect(out); wet.connect(room); room.connect(out);
    const slap = ctx.createDelay(1), back = ctx.createGain();   // and the far wall, once or twice
    slap.delayTime.value = 0.41; back.gain.value = 0.28; bright.connect(slap); slap.connect(back); back.connect(slap); back.connect(wet);
    return { ctx, out, into, dry, wet, chord: 0 };
}
// Every string the guitar has made before it is wanted, one at a time with time between: all at once they cost a frame.
function warmGuitar(ctx) {
    const todo = [...new Set([...SCALE, ...SONG_CHORDS.flatMap(c => [c.bass, ...c.tones])])].filter(n => !strings.has(`${n}:0.996`));
    const next = () => { const n = todo.shift(); if (n === undefined) return; stringOf(ctx, n); setTimeout(next, 80); };
    setTimeout(next, 80);
}
function songOf(ctx) {
    const { out, into, dry, wet } = guitarOf(ctx);
    // Wind: noise, low, through a band that wanders.
    const wind = ctx.createBufferSource(), band = ctx.createBiquadFilter(), windGain = ctx.createGain(), gust = ctx.createOscillator(), gustBy = ctx.createGain();
    wind.buffer = noiseOf(ctx); wind.loop = true; band.type = 'bandpass'; band.frequency.value = 420; band.Q.value = 0.7; windGain.gain.value = 0.08;
    gust.frequency.value = 0.07; gustBy.gain.value = 260; gust.connect(gustBy); gustBy.connect(band.frequency);
    wind.connect(band); band.connect(windGain); windGain.connect(out); wind.start(); gust.start();
    // Noticed: a low bowed string, two a hair apart, a slow bow.
    const bowed = ctx.createGain(), bowFilter = ctx.createBiquadFilter(), bowSway = ctx.createOscillator(), bowSwayBy = ctx.createGain(), bowing = ctx.createGain();
    bowFilter.type = 'lowpass'; bowFilter.frequency.value = 520; bowFilter.Q.value = 0.8; bowed.gain.value = 0.0001; bowing.gain.value = 0.75;
    bowSway.frequency.value = 0.18; bowSwayBy.gain.value = 0.25; bowSway.connect(bowSwayBy); bowSwayBy.connect(bowing.gain);   // the bow, harder and softer
    const bows = [[hz(40), -4], [hz(40), 5], [hz(52), 2]].map(([f, d]) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(bowFilter); o.start(); return o; });
    bowFilter.connect(bowing); bowing.connect(bowed); bowed.connect(dry); bowed.connect(wet); bowSway.start();
    // Hunted: two strings a semitone apart, trembling fast.
    const shake = ctx.createGain(), shakeFilter = ctx.createBiquadFilter(), trem = ctx.createOscillator(), tremBy = ctx.createGain(), shakeLevel = ctx.createGain();
    shakeFilter.type = 'lowpass'; shakeFilter.frequency.value = 900; shake.gain.value = 0.5; shakeLevel.gain.value = 0.0001;
    trem.frequency.value = 9; tremBy.gain.value = 0.5; trem.connect(tremBy); tremBy.connect(shake.gain);
    const shakes = [[hz(52), 0], [hz(53), 0], [hz(41), 3]].map(([f, d]) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(shakeFilter); o.start(); return o; });
    shakeFilter.connect(shake); shake.connect(shakeLevel); shakeLevel.connect(dry); shakeLevel.connect(wet); trem.start();
    const t = ctx.currentTime;
    return { ctx, out, into, dry, bowed, shakeLevel, steady: [wind, gust, bowSway, trem, ...bows, ...shakes], tense: 0, chord: 0, next: t + 1.2, beat: t + 1, timer: null, going: false };   // (wet: the room, in guitarOf)
}
// A note: the double string, plucked so loud, at t; slid to another note after a while, if so.
function pluck(s, n, t, loud, { slide = null, dull = 0.996 } = {}) {
    const { ctx } = s, [buffer, N] = stringOf(ctx, n, dull), rate = hz(n) * (N + 0.5) / ctx.sampleRate;
    for (const [k, later, share] of [[1, 0, 1], [1.0025, 0.006 + Math.random() * 0.01, 0.7]]) {   // two strings to the note, never quite together
        const src = ctx.createBufferSource(), g = ctx.createGain(), at = t + later;
        src.buffer = buffer; src.playbackRate.setValueAtTime(rate * k, at);
        if (slide) { src.playbackRate.setValueAtTime(rate * k, at + slide.after); src.playbackRate.exponentialRampToValueAtTime(rate * k * 2 ** ((slide.to - n) / 12), at + slide.after + 0.18); }
        g.gain.value = loud * share;
        src.connect(g); g.connect(s.into); src.start(at);
    }
}
function harmonic(s, n, t, loud = 0.06) {   // a bell of a note: touched, not pressed
    const { ctx } = s, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = hz(n);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    o.connect(g); g.connect(s.into); o.start(t); o.stop(t + 2.7);
}
function thump(s, t, loud) {   // a heartbeat: felt more than heard
    const { ctx } = s, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.16);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); g.connect(s.dry); o.start(t); o.stop(t + 0.25);
}
// A phrase: the bass, perhaps, then a few notes of the chord and the scale between, slow and uneven; then nothing a while.
function phrase(s, t) {
    const c = SONG_CHORDS[s.chord % SONG_CHORDS.length], r = Math.random;
    s.chord += r() < 0.7 ? 1 : 0;
    let at = t;
    if (r() < 0.75) { pluck(s, c.bass, at, 0.5); at += 0.5 + r() * 0.5; }
    const kind = r();
    if (kind < 0.35) {   // a slow roll up through the chord
        const from = Math.floor(r() * 2), n = 3 + Math.floor(r() * 3);
        for (let i = 0; i < n; i++) { pluck(s, c.tones[Math.min(c.tones.length - 1, from + i)], at, 0.32 - i * 0.02); at += 0.32 + r() * 0.35; }
    } else if (kind < 0.7) {   // a high note again and again, and a line falling away under it
        const top = c.tones[c.tones.length - 1], line = SCALE.filter(x => x < top && x >= 59).reverse();
        for (let i = 0; i < 3 + Math.floor(r() * 2); i++) {
            pluck(s, top, at, 0.26); at += 0.4 + r() * 0.2;
            pluck(s, line[Math.min(line.length - 1, i)], at, 0.3); at += 0.55 + r() * 0.35;
        }
    } else {   // a few notes of the scale, the last slid down to the next one
        const start = 5 + Math.floor(r() * 6);
        for (let i = 0; i < 2 + Math.floor(r() * 3); i++) { pluck(s, SCALE[start - i], at, 0.3); at += 0.6 + r() * 0.6; }
        const n = SCALE[start - 3] ?? 59, to = SCALE[start - 4] ?? 57;
        pluck(s, n, at, 0.32, { slide: { after: 0.45, to } }); at += 1.4;
    }
    if (r() < 0.3) harmonic(s, SCALE[9 + Math.floor(r() * 4)] + 12, at + 0.4);
    return at + 2.5 + r() * 6;   // and then silence, a good while
}
// Written pieces (Kuukan City's islands: guitar.js), if there is a book of them: { land, fight, next(arrived) → { id, notes } }.
// One is played through; then a silence, a few phrases made up as ever, and another. A fight has its own at once, over
// and over, and stops whatever was being played; somewhere new, the next one is not long in coming.
function bookOn(s, t) {
    const b = s.book, fight = !!b.fight;
    if (s.fight !== fight) { const was = s.fight; s.fight = fight; s.piece = null; s.phrases = fight || was === undefined ? 0 : 1; s.next = t + (fight ? 0.3 : was ? 4 : 2.5); s.arrived = !was; }
    if (s.land !== b.land) { if (s.land !== undefined && !fight) { s.arrived = true; s.phrases = 0; if (!s.piece) s.next = Math.min(s.next, t + 2.5); } s.land = b.land; }
    // Prepare the opening under the loading screen, preserving the original
    // time of the first note. Later phrases keep their short rolling window.
    const opening = s.arrived && !s.piece && !s.phrases && s.next < t + 3;
    if (!s.piece && (opening || s.next < t + 1)) {
        const at = Math.max(s.next, t + 0.05);
        if (s.phrases > 0) { s.phrases--; s.next = phrase(s, at) + Math.random() * 5; return; }
        const { id, notes } = b.next(s.arrived);
        s.arrived = false; s.piece = { id, notes, at, i: 0 };
    }
    const p = s.piece;
    if (!p) return;
    for (; p.i < p.notes.length && p.at + p.notes[p.i].t < t + (opening ? 3.2 : 1.2); p.i++) {
        const x = p.notes[p.i], at = p.at + x.t;
        if (at < t - 0.1) continue;   // (the page was asleep: what it missed is not all played at once)
        if (x.thump) thump(s, Math.max(at, t), x.loud);
        else if (x.bell) harmonic(s, x.n, Math.max(at, t), 0.09);
        else pluck(s, x.n, Math.max(at, t), x.loud, { slide: x.slide ? { after: 0.45, to: x.slide } : null, dull: x.dull ?? 0.996 });
    }
    if (p.i < p.notes.length) return;
    s.next = p.at + p.notes[p.notes.length - 1].t + (fight ? 1.6 : s.arrived ? 6 : 11 + Math.random() * 12);
    s.phrases = fight || s.arrived ? 0 : 2 + Math.floor(Math.random() * 2);   // (come somewhere new while it was played: that place's own soon)
    s.piece = null;
}
// One piece at once, whatever was being played (an island is done: isle/finale.js): what comes after it is as ever.
export function songOnce(id, notes) { if (quiet || !song?.going || song.ctx.state !== 'running') return false; song.piece = { id, notes, at: song.ctx.currentTime + 0.15, i: 0 }; return true; }
export const songNow = () => (song?.going ? { piece: song.piece?.id ?? null, note: song.piece?.i ?? 0, next: +(song.next - song.ctx.currentTime).toFixed(1), phrases: song.phrases ?? null, land: song.land ?? null, running: song.ctx.state } : null);
function songOn(s) {
    if (!s.going) return;
    const t = s.ctx.currentTime;
    if (s.book && s.tense < 0.15) { if (s.ctx.state === 'running') bookOn(s, t); return; }
    if (s.tense >= 0.85) {   // hunted: one low note picked over and over, a heartbeat under it
        if (s.next < t) s.next = t + 0.05;
        while (s.next < t + 1) { pluck(s, Math.random() < 0.8 ? 40 : 41, s.next, 0.42, { dull: 0.985 }); s.next += 0.27; }
        if (s.beat < t) s.beat = t + 0.05;
        while (s.beat < t + 1) { thump(s, s.beat, 0.5); thump(s, s.beat + 0.24, 0.32); s.beat += 0.86; }
    } else while (s.next < t + 1.5) s.next = phrase(s, Math.max(s.next, t + 0.05));
}
export function sneakSong(on, tense = 0, book = null) {
    if (on && !quiet && !broken && AC) {
        try {
            // A guitar doesn't need the weapons bank, street reflections or gun worker.
            const ctx = song?.ctx ?? playback(), t = ctx.currentTime;
            wakeOutput(ctx);
            if (!song) { song = songOf(ctx); song.timer = setInterval(() => songOn(song), 250); }
            if (!song.going) { song.going = true; song.out.gain.cancelScheduledValues(t); song.out.gain.setTargetAtTime(0.5, t, 1.2); }
            song.book = book;
            const k = Math.max(0, Math.min(1, tense)), was = song.tense;
            song.tense = k;
            if (k >= 0.85 && was < 0.85) { song.next = t + 0.05; song.beat = t + 0.05; }   // found: at once
            if (Math.abs(k - (song.said ?? -1)) > 0.02) {
                song.said = k;
                song.bowed.gain.setTargetAtTime(k > 0.15 && k < 0.85 ? 0.05 + k * 0.1 : k >= 0.85 ? 0.08 : 0.0001, t, 0.8);
                song.shakeLevel.gain.setTargetAtTime(k >= 0.85 ? 0.07 : 0.0001, t, k >= 0.85 ? 0.3 : 1.5);
                if (was >= 0.85 && k < 0.85) song.next = t + 3;   // lost them: a breath, then the guitar as it was
            }
            songOn(song);
        } catch (err) { console.warn('music: none to be had here —', err?.message ?? err); }
    } else if (song?.going) {
        const s = song, ctx = s.ctx, t = ctx.currentTime;
        s.going = false;
        s.out.gain.cancelScheduledValues(t); s.out.gain.setTargetAtTime(0.0001, t, 1);
        setTimeout(() => { if (song === s && !s.going) { clearInterval(s.timer); for (const o of s.steady) try { o.stop(); } catch { /* gone */ } s.out.disconnect(); song = null; } }, 4500);
    }
}

// ---------- the drones' city: music under it ----------
//
// While Blackout is on: slow, dark synthesizer weather — a low drone that breathes, a pad of wide, detuned saws whose
// filter swells open and shut as each chord comes, a far-off high note now and then in a long echo, and a hiss of rain
// under it all. Made as it plays, of the same few parts as everything else here; no tune, and quiet under the guns.
// mood(true) fades it in, mood(false) out; setQuiet stops it too.
const CHORDS = [[38, 45, 50, 53, 57], [34, 41, 50, 53, 58], [31, 43, 46, 50, 57], [33, 40, 45, 52, 55], [36, 43, 48, 51, 55]];   // MIDI: D minor 9, B♭ maj, G minor 9, A minor 7, C minor
const HIGH = [69, 72, 74, 77, 81, 76];
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
let music = null;
const echoes = new Map();   // made once for each length (and rate): each is seconds of noise worked out by hand
function longEcho(ctx, seconds = 7) {   // a hall far bigger than the street's echo
    const rate = ctx.sampleRate, key = `${seconds}:${rate}`;
    if (echoes.has(key)) return echoes.get(key);
    const n = Math.floor(rate * seconds), made = ctx.createBuffer(2, n, rate);
    for (let ch = 0; ch < 2; ch++) { const d = made.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2) * (i < rate * 0.04 ? i / (rate * 0.04) : 1); }
    echoes.set(key, made);
    return made;
}
function musicOf(ctx) {
    const out = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), hall = ctx.createConvolver();
    out.gain.value = 0.0001; dry.gain.value = 0.55; wet.gain.value = 0.9;
    hallFor(hall, () => longEcho(ctx));
    dry.connect(out); wet.connect(hall); hall.connect(out); out.connect(ctx.destination);
    const into = ctx.createGain(); into.connect(dry); into.connect(wet);
    // The drone: two saws an octave apart on D, a little apart, through a low filter that a slow wave opens and shuts.
    const low = ctx.createBiquadFilter(), lowGain = ctx.createGain(), sway = ctx.createOscillator(), swayBy = ctx.createGain();
    low.type = 'lowpass'; low.frequency.value = 140; low.Q.value = 3; lowGain.gain.value = 0.16;
    sway.frequency.value = 0.05; swayBy.gain.value = 70; sway.connect(swayBy); swayBy.connect(low.frequency); sway.start();
    const drones = [[hz(26), -6], [hz(38), 5], [hz(38), -9]].map(([f, d]) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(low); o.start(); return o; });
    low.connect(lowGain); lowGain.connect(into);
    // Rain: noise, high and soft, through a band that drifts.
    const rain = ctx.createBufferSource(), band = ctx.createBiquadFilter(), rainGain = ctx.createGain();
    rain.buffer = noiseOf(ctx); rain.loop = true; band.type = 'bandpass'; band.frequency.value = 2600; band.Q.value = 0.6; rainGain.gain.value = 0.022;
    rain.connect(band); band.connect(rainGain); rainGain.connect(dry); rain.start();
    // A long echo for the high notes.
    const delay = ctx.createDelay(2), back = ctx.createGain(), delayOut = ctx.createGain();
    delay.delayTime.value = 0.82; back.gain.value = 0.55; delayOut.gain.value = 0.5;
    delay.connect(back); back.connect(delay); delay.connect(delayOut); delayOut.connect(wet);
    return { ctx, out, into, delay, steady: [...drones, sway, rain], chord: 0, nextChord: ctx.currentTime + 0.5, nextHigh: ctx.currentTime + 9, timer: null };
}
// A chord: each note two saws a few cents apart, the filter over them swelling open as a brass section does, then closing.
function chordAt(m, notes, t, long) {
    const { ctx } = m, filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    filter.type = 'lowpass'; filter.Q.value = 4;
    filter.frequency.setValueAtTime(300, t); filter.frequency.linearRampToValueAtTime(1500 + Math.random() * 700, t + long * 0.35); filter.frequency.linearRampToValueAtTime(420, t + long);
    gain.gain.setValueAtTime(0.0001, t); gain.gain.linearRampToValueAtTime(0.05, t + 2.6); gain.gain.setValueAtTime(0.05, t + long - 1); gain.gain.linearRampToValueAtTime(0.0001, t + long + 3);
    filter.connect(gain); gain.connect(m.into);
    const vib = ctx.createOscillator(), vibBy = ctx.createGain();
    vib.frequency.value = 5.2; vibBy.gain.setValueAtTime(0, t); vibBy.gain.linearRampToValueAtTime(9, t + 3); vib.connect(vibBy);
    vib.start(t); vib.stop(t + long + 3.2);
    for (const n of notes) for (const d of [-8, 7]) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = d; vibBy.connect(o.detune);
        o.connect(filter); o.start(t); o.stop(t + long + 3.2);
    }
}
function highAt(m, n, t) {   // a far-off note: a soft triangle, mostly its echo
    const { ctx } = m, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = hz(n);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.03, t + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 5);
    o.connect(g); g.connect(m.delay); g.connect(m.into); o.start(t); o.stop(t + 5.2);
}
function musicOn(m) {   // what is to come in the next few seconds, set going
    const t = m.ctx.currentTime, long = 11;
    while (m.nextChord < t + 4) { chordAt(m, CHORDS[m.chord % CHORDS.length], m.nextChord, long); m.chord++; m.nextChord += long - 1.5; }
    while (m.nextHigh < t + 4) { highAt(m, HIGH[Math.floor(Math.random() * HIGH.length)], m.nextHigh); m.nextHigh += 7 + Math.random() * 12; }
}
export function mood(on) {
    if (on && !quiet && !broken && AC) {
        if (music?.going) return;
        try {
            rig ??= rigOf(playback());
            const ctx = rig.ctx;
            wakeOutput(ctx);
            if (!music) { music = musicOf(ctx); musicOn(music); music.timer = setInterval(() => musicOn(music), 1000); }
            const g = music.out.gain; g.cancelScheduledValues(ctx.currentTime); g.setValueAtTime(Math.max(0.0001, g.value), ctx.currentTime); g.linearRampToValueAtTime(0.35, ctx.currentTime + 4);   // under the guns
            music.going = true;
        } catch (err) { console.warn('music: none to be had here —', err?.message ?? err); }
    } else if (music?.going || (music && (quiet || !on))) {
        const m = music, ctx = m.ctx;
        if (!m.going) return;
        m.going = false;
        const g = m.out.gain; g.cancelScheduledValues(ctx.currentTime); g.setValueAtTime(Math.max(0.0001, g.value), ctx.currentTime); g.linearRampToValueAtTime(0.0001, ctx.currentTime + 3);
        setTimeout(() => { if (music === m && !m.going) { clearInterval(m.timer); for (const o of m.steady) try { o.stop(); } catch { /* gone */ } m.out.disconnect(); music = null; } }, 3400);
    }
}
