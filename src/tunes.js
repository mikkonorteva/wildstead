import { playback, wakeOutput } from './core/playback.js';
// The village's own tune (Mikko 29.11.2026: "kylässä hieman hilpeämpi … henkinen", the lone guitar kept for the
// woods — heard.js): a small cheerful round in G, six quavers to the bar, as a village with a well and hens has it.
// A whistle has the tune; a harp picks the chords under it; a low string keeps the bar; a tambourine marks the
// middle of it. Played through, then a breath, then again — the second time the whistle an octave down with the
// harp answering above. Made as it plays, of oscillators: nothing recorded, and nobody else's tune.
//
//   villageSong(on)     on: one is in a village (and nothing else has the ear) — eased in and out
//   tuneOf()            the tune as written: { bars: [{ chord, notes: [[midi | null, quavers], …] }], quaver: seconds }
const QUAVER = 0.262;   // seconds
const CHORDS = { G: { bass: 43, tones: [59, 62, 67] }, C: { bass: 48, tones: [60, 64, 67] }, Em: { bass: 40, tones: [59, 64, 67] }, D: { bass: 50, tones: [57, 62, 66] }, Am: { bass: 45, tones: [60, 64, 69] } };
const R = null;
const BARS = [
    ['G', [[74, 2], [71, 1], [67, 2], [71, 1]]],
    ['G', [[74, 3], [76, 1], [74, 2]]],
    ['C', [[76, 2], [79, 1], [76, 2], [72, 1]]],
    ['G', [[74, 5], [R, 1]]],
    ['Em', [[71, 2], [76, 1], [79, 2], [78, 1]]],
    ['C', [[76, 3], [72, 1], [76, 2]]],
    ['D', [[74, 2], [78, 1], [81, 2], [78, 1]]],
    ['D', [[74, 4], [R, 2]]],
    ['G', [[79, 2], [78, 1], [79, 2], [83, 1]]],
    ['G', [[81, 1], [79, 1], [76, 1], [74, 3]]],
    ['C', [[76, 2], [79, 1], [84, 2], [83, 1]]],
    ['G', [[74, 4], [71, 2]]],
    ['Am', [[72, 2], [76, 1], [81, 2], [79, 1]]],
    ['D', [[78, 2], [76, 1], [74, 2], [69, 1]]],
    ['G', [[71, 1], [74, 1], [79, 1], [83, 2], [81, 1]]],
    ['G', [[79, 5], [R, 1]]],
];
export const tuneOf = () => ({ quaver: QUAVER, bars: BARS.map(([chord, notes]) => ({ chord, notes })) });
const REST = 4;   // bars of breath between two times through (the harp alone, softly)
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

let song = null;
function songOf(ctx) {
    const out = ctx.createGain(); out.gain.value = 0.0001;
    // a little room: one echo, dulled, fed back
    const echo = ctx.createDelay(1), back = ctx.createGain(), dull = ctx.createBiquadFilter(), wet = ctx.createGain();
    echo.delayTime.value = QUAVER * 1.5; back.gain.value = 0.28; dull.type = 'lowpass'; dull.frequency.value = 2400; wet.gain.value = 0.22;
    const dry = ctx.createGain();
    dry.connect(out); dry.connect(echo); echo.connect(dull); dull.connect(back); back.connect(echo); dull.connect(wet); wet.connect(out);
    out.connect(ctx.destination);
    const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.2), ctx.sampleRate);
    { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    return { ctx, out, dry, noise, going: false, step: 0, next: 0, timer: null };
}
// The whistle: a breathy pure note with a little waver that comes in after it has begun.
function whistle(s, n, t, long, loud) {
    const { ctx } = s, o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain(), vib = ctx.createOscillator(), by = ctx.createGain();
    o.type = 'sine'; o.frequency.value = hz(n); o2.type = 'triangle'; o2.frequency.value = hz(n) * 2; g2.gain.value = 0.12;
    vib.frequency.value = 5.2; by.gain.setValueAtTime(0, t); by.gain.linearRampToValueAtTime(hz(n) * 0.006, t + Math.min(0.3, long));
    vib.connect(by); by.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(loud, t + 0.035); g.gain.setTargetAtTime(loud * 0.8, t + 0.05, 0.12); g.gain.setTargetAtTime(0.0001, t + long * 0.92, 0.035);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(s.dry);
    for (const x of [o, o2, vib]) { x.start(t); x.stop(t + long + 0.3); }
}
// The harp, and the low string: plucked, dying away.
function pluck(s, n, t, loud, ring = 0.45) {
    const { ctx } = s, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = hz(n);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(loud, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
    o.connect(g); g.connect(s.dry); o.start(t); o.stop(t + ring + 0.05);
}
function tap(s, t, loud) {
    const { ctx } = s, b = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    b.buffer = s.noise; f.type = 'highpass'; f.frequency.value = 6500;
    g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    b.connect(f); f.connect(g); g.connect(s.dry); b.start(t); b.stop(t + 0.1);
}
// One bar set going at t: which time through it is (0, 1 — or 'rest').
function bar(s, index, t, turn) {
    const [name, notes] = BARS[index % BARS.length], chord = CHORDS[name], q = QUAVER, resting = turn === 'rest';
    pluck(s, chord.bass, t, resting ? 0.1 : 0.2, 0.9);
    if (!resting) pluck(s, chord.bass + 7, t + q * 3, 0.12, 0.6);
    const up = turn === 1 ? 12 : 0;   // (the second time through the harp answers above)
    [1, 2, 4, 5].forEach((at, i) => pluck(s, chord.tones[(i + (index % 2)) % 3] + up, t + q * at, resting ? 0.05 : 0.075, 0.5));
    if (resting) return;
    tap(s, t + q * 3, 0.035); if (index % 4 === 3) tap(s, t + q * 5, 0.025);
    let at = 0;
    for (const [n, long] of notes) { if (n !== null) whistle(s, n - (turn === 1 ? 12 : 0), t + q * at, q * long, turn === 1 ? 0.13 : 0.1); at += long; }
}
function songOn(s) {
    const t = s.ctx.currentTime, long = QUAVER * 6, round = BARS.length * 2 + REST * 2;
    if (!s.going) return;
    if (s.next < t) s.next = t + 0.08;
    while (s.next < t + 0.7) {
        const k = s.step % round;   // through; a breath; through again, lower; a breath
        if (k < BARS.length) bar(s, k, s.next, 0);
        else if (k < BARS.length + REST) bar(s, [0, 2, 0, 6][k - BARS.length], s.next, 'rest');
        else if (k < BARS.length * 2 + REST) bar(s, k - BARS.length - REST, s.next, 1);
        else bar(s, [0, 2, 0, 6][k - BARS.length * 2 - REST], s.next, 'rest');
        s.step++; s.next += long;
    }
}
const AC = typeof window !== 'undefined' ? window.AudioContext ?? window.webkitAudioContext : null;
let broken = false;
export function villageSong(on) {
    if (on && AC && !broken) {
        try {
            if (!song) { song = songOf(playback()); song.timer = setInterval(() => songOn(song), 200); }
            const { ctx } = song, t = ctx.currentTime;
            wakeOutput(ctx);
            if (!song.going) { song.going = true; song.next = 0; song.out.gain.cancelScheduledValues(t); song.out.gain.setTargetAtTime(0.28, t, 1.5); }
        } catch (err) { broken = true; console.warn('music: none to be had here —', err?.message ?? err); }
    } else if (song?.going) {
        const t = song.ctx.currentTime;
        song.going = false;
        song.out.gain.cancelScheduledValues(t); song.out.gain.setTargetAtTime(0.0001, t, 0.9);
    }
}
