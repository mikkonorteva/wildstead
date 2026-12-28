import { playback, wakeOutput } from '../core/playback.js';
// The adventure islands have a band (Mikko 27.12.2026: "voisi seikkailusaarille kehittää jonkun … henkisen musiikin?"):
// marimba, steel pan, squeezebox, a double bass, a small organ on the off-beats, hand drums and a shaker. Every island
// has a tune of its own, written down here, and nobody else's; made as it plays, of oscillators: nothing recorded.
//
//   TUNES[id]        { name, bpm, beats (to the bar), swing (0…0.33), groove, parts: { A: [[chord, bar], …], … }, form: [[part, lead, more?], …], night? }
//       a bar: its steps, evenly over it — a note · '-' it goes on · '.' nothing
//       lead: 'marimba' | 'pan' | 'box' (squeezebox) | 'whistle' | 'bells' | null (the band alone) · more: { up: an octave, two: a second voice under it }
//       night: the lead instead, when it is night there
//   eventsOf(tune, { night }) → [{ t, who, n?, long?, loud }, …] once through, in time · lengthOf(tune) seconds
//   band(on, id, night)       on an adventure island: its tune, a breath, and again · bandNow() for a test
//   roomOf(ctx) → s · strike(s, event, at): one sound of it (and for a page that makes a sample of a tune)
//
// To give a new island a tune: write it here, and say `tune: '<id>'` in the island's file.
const AT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function midi(s) { const m = /^([A-G])(#?)(\d)$/.exec(s); if (!m) throw new Error('not a note: ' + s); return AT[m[1]] + (m[2] ? 1 : 0) + (Number(m[3]) + 1) * 12; }
const KINDS = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], m6: [0, 3, 7, 9], '7b9': [0, 4, 7, 10, 13], dim: [0, 3, 6, 9] };
export function chordOf(name) { const m = /^([A-G]#?)(.*)$/.exec(name), root = AT[m[1][0]] + (m[1][1] ? 1 : 0); if (!KINDS[m[2]]) throw new Error('not a chord: ' + name); return { root, tones: KINDS[m[2]].map(k => (root + k) % 12) }; }

export const TUNES = {
    // Port Maybe: a harbour at ten past nine, for ever. Slow, warm, and up to something.
    harbour: { name: 'Ten Past Nine', bpm: 80, beats: 4, swing: 0.2, groove: 'lilt', parts: {
        A: [['Dm', 'A4 - D5 C5 A4 - F4 -'], ['Gm', 'G4 - A#4 A4 G4 - D4 -'], ['Dm', 'F4 - A4 - D4 - E4 F4'], ['A7', 'E4 - C#4 E4 A4 - - .'],
            ['Dm', 'A4 - D5 C5 A4 - D5 -'], ['A#', 'F5 - D5 - A#4 - C5 D5'], ['Gm', 'A#4 A4 G4 - D4 - G4 A#4'], ['A7', 'A4 - G4 E4 C#4 - - .']],
        Z: [['Dm', 'A4 - D5 C5 A4 - D5 -'], ['A#', 'F5 - D5 - A#4 - C5 D5'], ['A7b9', 'C#5 - A#4 - G4 - E4 C#4'], ['Dm', 'D4 - - - - . . .']],
        B: [['F', 'C5 - - A4 F4 - A4 C5'], ['C', 'E5 - - D5 C5 - G4 -'], ['Dm', 'D5 - F5 E5 D5 - A4 -'], ['A#', 'A#4 - D5 - F4 - - -'],
            ['Gm', 'G4 - A#4 D5 G5 - F5 D5'], ['Dm', 'F5 - E5 D5 A4 - - -'], ['A7b9', 'E5 - D5 C#5 A#4 - G4 -'], ['A7', 'A4 - - - . A4 B4 C#5']],
        V: [['Dm', '. . . . . . . .'], ['Gm', '. . . . . . . .'], ['Dm', '. . . . . . . .'], ['A7', '. . . . . . . .']] },
        form: [['V', null], ['A', 'marimba'], ['Z', 'marimba'], ['B', 'box'], ['A', 'whistle', { two: true }], ['Z', 'marimba', { two: true }]] },
    // Much Obliged: an island that is pleased with one, a day too soon.
    thanks: { name: 'Thursday Already', bpm: 108, beats: 4, swing: 0, groove: 'bounce', parts: {
        A: [['G', 'D5 - - B4 - - G4 A4'], ['G', 'B4 - - D5 - - B4 -'], ['C', 'E5 - - C5 - - G4 A4'], ['C', 'C5 - B4 A4 G4 - - .'],
            ['D7', 'A4 - - F#4 - - A4 B4'], ['D7', 'C5 - - A4 - - F#4 -'], ['G', 'B4 - D5 - G5 - E5 D5'], ['D7', 'A4 - B4 C5 A4 - D4 .']],
        Z: [['D7', 'A4 - - F#4 - - A4 B4'], ['D7', 'C5 - - E5 - - D5 C5'], ['G', 'B4 - G4 - D5 - B4 -'], ['G', 'G4 - - - . . . .']],
        B: [['Em', 'E5 - G5 - E5 - B4 -'], ['C', 'C5 - E5 - G5 - E5 -'], ['G', 'D5 - B4 - G4 - B4 D5'], ['D', 'A4 - - - F#4 - A4 -'],
            ['Em', 'G5 - F#5 E5 B4 - E5 -'], ['C', 'E5 - D5 C5 G4 - C5 -'], ['A7', 'C#5 - E5 - A4 - C#5 E5'], ['D7', 'D5 - - - . F#4 A4 C5']],
        V: [['G', '. . . . . . . .'], ['C', '. . . . . . . .'], ['D7', '. . . . . . . .'], ['G', '. . . . . . . .']] },
        form: [['V', null], ['A', 'pan'], ['Z', 'pan'], ['B', 'marimba'], ['A', 'pan', { two: true }], ['Z', 'pan'], ['V', null], ['B', 'box'], ['A', 'marimba', { two: true }], ['Z', 'pan', { two: true }]] },
    // Going, Going: ten to twelve, and everything must go.
    sold: { name: 'Sold to the Gull', bpm: 112, beats: 4, swing: 0.08, groove: 'oompah', parts: {
        A: [['Am', 'A4 C5 E5 C5 A4 - E4 -'], ['E7', 'G#4 B4 E5 B4 G#4 - E4 -'], ['Am', 'A4 C5 E5 A5 G5 F5 E5 D5'], ['E7', 'E5 - D5 B4 E4 - - .'],
            ['Dm', 'F5 - D5 A4 F4 - A4 D5'], ['Am', 'E5 - C5 A4 E4 - A4 C5'], ['E7', 'B4 D5 F5 E5 D5 B4 G#4 B4'], ['Am', 'A4 - E4 - A4 - . .']],
        B: [['C', 'G5 - E5 - C5 - E5 G5'], ['G7', 'F5 - D5 - B4 - G4 -'], ['G7', 'F5 E5 D5 - B4 - D5 F5'], ['C', 'E5 - C5 - G4 - - .'],
            ['F', 'A5 - F5 - C5 - F5 A5'], ['C', 'G5 - E5 C5 G4 - C5 E5'], ['B7', 'D#5 - F#5 - A5 - F#5 D#5'], ['E7', 'E5 - - - G#4 - B4 D5']],
        V: [['Am', '. . . . . . . .'], ['E7', '. . . . . . . .']] },
        form: [['V', null], ['A', 'box'], ['A', 'box', { two: true }], ['B', 'marimba'], ['A', 'box'], ['V', null], ['B', 'whistle'], ['A', 'box', { two: true }]] },
    // Rest Assured: a waltz for a house where nobody has gone, exactly.
    rest: { name: 'Room Seven', bpm: 96, beats: 3, swing: 0, groove: 'waltz', night: 'whistle', parts: {
        A: [['Em', 'B4 - E5 - G5 -'], ['Am', 'F#5 - E5 - C5 -'], ['B7', 'D#5 - F#5 - B4 -'], ['Em', 'G5 - E5 - B4 -'], ['C', 'C5 - E5 - G5 -'], ['G', 'D5 - B4 - G4 -'], ['F', 'F5 - C5 - A4 -'], ['B7', 'B4 - - - D#5 F#5']],
        Z: [['Em', 'B4 - E5 - G5 -'], ['Am', 'F#5 - E5 - C5 -'], ['B7', 'D#5 - F#5 - B4 -'], ['Em', 'E5 - B4 - G4 -'], ['F', 'A4 - C5 - F5 -'], ['B7', 'D#5 - C5 - B4 -'], ['Em', 'E4 - - - - -'], ['Em', '. . . . . .']],
        B: [['G', 'D5 - - B4 D5 G5'], ['D', 'F#5 - - D5 A4 -'], ['Em', 'E5 - - B4 G4 B4'], ['B7', 'D#5 - - - F#5 -'], ['C', 'E5 - G5 - E5 C5'], ['Am', 'C5 - E5 - C5 A4'], ['F', 'A4 - C5 - F5 -'], ['B7', 'D#5 - - - - .']],
        V: [['Em', '. . . . . .'], ['Em', '. . . . . .'], ['F', '. . . . . .'], ['B7', '. . . . . .']] },
        form: [['V', null], ['A', 'bells'], ['Z', 'bells'], ['B', 'box'], ['A', 'bells', { two: true }], ['Z', 'bells'], ['V', null], ['B', 'whistle', { two: true }], ['A', 'box'], ['Z', 'bells', { two: true }]] },
    // Early Release: a small waltz that is very kind to one. It has one wrong bar in it, and it always comes back to it.
    release: { name: 'Thank You for the Porridge', bpm: 78, beats: 3, swing: 0, groove: 'waltz', night: 'whistle', parts: {
        A: [['C', 'G4 - C5 - E5 -'], ['C', 'E5 - D5 - C5 -'], ['G7', 'B4 - D5 - F5 -'], ['G7', 'F5 - D5 - B4 -'], ['C', 'E5 - C5 - G4 -'], ['Am', 'A4 - C5 - E5 -'], ['Fm', 'G#4 - C5 - F5 -'], ['G7', 'D5 - - - . .']],
        Z: [['C', 'G4 - C5 - E5 -'], ['C', 'E5 - D5 - C5 -'], ['G7', 'B4 - D5 - F5 -'], ['G7', 'F5 - D5 - B4 -'], ['Fm', 'C5 - G#4 - F4 -'], ['Fm', 'F4 - G#4 - C5 -'], ['C', 'C5 - - - - -'], ['C', '. . . . . .']],
        B: [['Am', 'E5 - - C5 A4 -'], ['E7', 'D5 - - B4 G#4 -'], ['Am', 'C5 - E5 - A5 -'], ['Dm', 'F5 - - D5 A4 -'], ['Fm', 'G#4 - - - C5 -'], ['C', 'G4 - - - E5 -'], ['E7', 'G#4 - B4 - E5 -'], ['E7', 'D5 - - - . .']],
        V: [['Am', '. . . . . .'], ['Fm', '. . . . . .'], ['Am', '. . . . . .'], ['E7', '. . . . . .']] },
        form: [['A', 'bells'], ['Z', 'bells'], ['V', null], ['B', 'box'], ['A', 'bells', { two: true }], ['Z', 'bells']] },
    // The Fair: a band in the sun that has only the one tune, and is very fond of it.
    fair: { name: 'Every Ticket Wins', bpm: 116, beats: 4, swing: 0, groove: 'oompah', night: 'whistle', parts: {
        A: [['C', 'G4 C5 E5 C5 G5 - E5 -'], ['C', 'E5 C5 G4 C5 E5 - - -'], ['F', 'F5 E5 C5 E5 F5 - A5 -'], ['C', 'G5 - E5 - C5 - . .'], ['Dm', 'D5 E5 F5 E5 D5 - A4 -'], ['G7', 'B4 C5 D5 C5 B4 - G4 -'], ['C', 'C5 B4 C5 D5 E5 - G5 -'], ['C', 'C5 - - - - - . .']],
        B: [['Am', 'A4 - C5 - E5 - C5 -'], ['E7', 'B4 - G#4 - B4 - E5 -'], ['Am', 'C5 - - - A4 - - -'], ['G7', 'G4 - B4 - D5 - F5 -'], ['C', 'E5 - - - C5 - - -'], ['F', 'A4 - C5 - F5 - - -'], ['G7', 'D5 - B4 - G4 - B4 -'], ['C', 'C5 - - - . . . .']],
        V: [['C', '. . . . . . . .'], ['C', '. . . . . . . .'], ['G7', '. . . . . . . .'], ['C', '. . . . . . . .']] },
        form: [['V', null], ['A', 'whistle'], ['A', 'marimba'], ['B', 'box'], ['A', 'whistle', { two: true }]] },
    // Intake: something for a small band on a pier, when somebody important is expected. It is a little too slow for that.
    intake: { name: 'There Is Room for Everybody', bpm: 76, beats: 4, swing: 0, groove: 'lilt', night: 'whistle', parts: {
        A: [['F', 'A4 - C5 - F5 - C5 -'], ['F', 'A4 - - - C5 - - -'], ['A#', 'D5 - F5 - A#4 - D5 -'], ['F', 'C5 - - - - - . .'], ['Gm', 'A#4 - D5 - G4 - A#4 -'], ['C7', 'C5 - E5 - G4 - A#4 -'], ['Dm', 'A4 - F4 - D5 - A4 -'], ['Dm', 'A4 - - - - - . .']],
        B: [['Dm', 'D5 - - - F5 - - -'], ['Gm', 'D5 - - - A#4 - - -'], ['Dm', 'F4 - A4 - D5 - - -'], ['A7', 'C#5 - - - - - . .'], ['A#', 'F5 - - - D5 - - -'], ['Gm', 'A#4 - - - G4 - - -'], ['A7', 'A4 - C#5 - E5 - - -'], ['Dm', 'D5 - - - . . . .']],
        V: [['Dm', '. . . . . . . .'], ['Gm', '. . . . . . . .'], ['Dm', '. . . . . . . .'], ['A7', '. . . . . . . .']] },
        form: [['V', null], ['A', 'box'], ['B', 'bells'], ['V', null], ['A', 'box', { two: true }]] },
    // Good Neighbours: for a kitchen, after supper. It goes up at the end, as a question does.
    hood: { name: 'One More Bowl', bpm: 88, beats: 3, swing: 0.12, groove: 'waltz', night: 'whistle', parts: {
        A: [['G', 'D4 - G4 A4 B4 -'], ['Em', 'B4 A4 G4 - E4 -'], ['C', 'E4 - G4 B4 C5 A4'], ['G', 'B4 - - - . .'], ['G', 'D4 - G4 A4 B4 -'], ['Em', 'E5 D5 B4 G4 E4 -'], ['Am', 'C5 B4 A4 G4 E4 G4'], ['D7', 'F#4 - A4 - D5 -']],
        B: [['Em', 'E5 - - D5 B4 -'], ['C', 'C5 - - B4 G4 -'], ['G', 'B4 - D5 - G4 -'], ['D7', 'A4 - - - F#4 -'], ['Em', 'G4 - B4 - E5 -'], ['Am', 'E5 - C5 - A4 -'], ['B7', 'B4 - D#5 - F#5 -'], ['B7', 'A5 - - - . .']],
        V: [['G', '. . . . . .'], ['Em', '. . . . . .'], ['C', '. . . . . .'], ['D7', '. . . . . .']] },
        form: [['V', null], ['A', 'box'], ['B', 'whistle'], ['A', 'box', { two: true }], ['V', null], ['B', 'box']] },
    // Lost Property: music to wait to.
    counter: { name: 'Form Nine', bpm: 92, beats: 4, swing: 0.3, groove: 'lilt', parts: {
        A: [['F', 'C5 . A4 . F4 . A4 C5'], ['Dm', 'D5 . A4 . F4 . . .'], ['Gm', 'A#4 . G4 . D4 . G4 A#4'], ['C7', 'C5 . A#4 G4 E4 . . .'], ['F', 'A4 . C5 . F5 . E5 D5'], ['A#', 'D5 . A#4 . F4 . A#4 D5'], ['C7', 'C5 A#4 G4 E4 G4 . A#4 .'], ['F', 'A4 . F4 . F4 . . .']],
        B: [['A#', 'D5 - - F5 D5 - A#4 -'], ['F', 'C5 - - A4 F4 - C5 -'], ['G7', 'B4 - - D5 F5 - D5 B4'], ['C7', 'C5 - - - . G4 A4 A#4']],
        V: [['F', '. . . . . . . .'], ['C7', '. . . . . . . .']] },
        form: [['V', null], ['A', 'marimba'], ['B', 'whistle'], ['A', 'marimba', { two: true }], ['V', null], ['B', 'box'], ['A', 'bells'], ['V', null]] },
};

const near = (pc, about) => { let n = about - ((about - pc) % 12 + 12) % 12; if (about - n > 6) n += 12; return n; };   // the note of that name nearest to there
// the second voice: the chord's own note next under the tune's, not too close to it
const under = (n, tones) => { for (let k = n - 3; k > n - 11; k--) if (tones.includes((k % 12 + 12) % 12)) return k; return n - 12; };
export const lengthOf = (tune) => tune.form.reduce((s, [p]) => s + tune.parts[p].length, 0) * tune.beats * 60 / tune.bpm;
export function eventsOf(tune, { night = false, r = Math.random } = {}) {
    const out = [], beat = 60 / tune.bpm, long = beat * tune.beats, put = (t, who, loud, n, l) => out.push({ t: Math.max(0, t + (r() - 0.5) * 0.014), who, loud: loud * (0.88 + r() * 0.24), ...(n === undefined ? {} : { n }), ...(l === undefined ? {} : { long: l }) });
    const swung = (b) => { const whole = Math.floor(b + 1e-6), f = b - whole; return (whole + (f > 0 ? (f <= 0.5 ? f * (1 + tune.swing) : 0.5 * (1 + tune.swing) + (f - 0.5) * (1 - tune.swing)) : 0)) * beat; };   // (the off-beat, late)
    let t = 0, count = 0;
    tune.form.forEach(([part, wanted, more = {}], f) => {
        const lead = night && tune.night && wanted ? tune.night : wanted, bars = tune.parts[part];
        bars.forEach(([name, bar], b) => {
            const { root, tones } = chordOf(name), low = near(root, 41), fifth = near(tones[2], low + 5), comp = tones.slice(0, 4).map(k => near(k, 62)), last = b === bars.length - 1, g = tune.groove, hush = part === 'V' ? 0.8 : 1;
            const chord = (at, l, loud) => comp.forEach((n, i) => put(t + swung(at) + i * 0.004, 'organ', loud * hush, n, l));
            if (g === 'lilt') {   // the bass leaves the first beat to be thought of, now and then; the organ on the off-beats
                put(t, 'bass', 0.5, low, beat * 0.9); put(t + swung(1.5), 'bass', 0.36, fifth, beat * 0.45); put(t + swung(2), 'bass', 0.44, low, beat * 0.8); put(t + swung(3), 'bass', 0.36, last ? fifth : low + 12 > 52 ? fifth : low + 12, beat * 0.8);
                for (const q of [1, 3]) { chord(q, 0.13, 0.075); chord(q + 0.5, 0.07, 0.03); }
                put(t + swung(0), 'low', 0.3); put(t + swung(2), 'low', 0.26); put(t + swung(1), 'slap', 0.1); put(t + swung(3), 'slap', 0.11); put(t + swung(2.5), 'high', 0.13); put(t + swung(3.5), 'high', b % 2 ? 0.17 : 0.09); for (let q = 0; q < 4; q += 0.5) put(t + swung(q), 'shaker', q % 1 ? 0.045 : 0.025);
            } else if (g === 'bounce') {   // three, three and two
                put(t, 'bass', 0.5, low, beat * 0.8); put(t + swung(1.5), 'bass', 0.42, fifth, beat * 0.6); put(t + swung(3), 'bass', 0.42, low, beat * 0.5);
                for (const q of [0.5, 1.5, 2.5, 3.5]) chord(q, 0.1, 0.055);
                put(t, 'low', 0.3); put(t + swung(1.5), 'high', 0.2); put(t + swung(2), 'low', 0.18); put(t + swung(3), 'high', 0.18); put(t + swung(3.5), 'slap', 0.1); for (let q = 0; q < 4; q += 0.25) put(t + q * beat, 'shaker', q % 0.5 ? 0.02 : q % 1 ? 0.05 : 0.03); if (count % 4 === 3) for (const q of [2.5, 2.75, 3, 3.5]) put(t + q * beat, 'wood', 0.09);
            } else if (g === 'oompah') {
                put(t, 'bass', 0.52, low, beat * 0.55); put(t + swung(2), 'bass', 0.46, fifth, beat * 0.55); if (last) put(t + swung(3), 'bass', 0.4, low + 2, beat * 0.5);
                for (const q of [1, 3]) { chord(q, 0.12, 0.07); put(t + swung(q), 'slap', 0.12); } put(t, 'low', 0.3); put(t + swung(2), 'low', 0.26); if (b % 4 === 3) { put(t + swung(3.5), 'wood', 0.12); put(t + swung(3), 'wood', 0.1); }
            } else {   // a waltz
                put(t, 'bass', 0.46, b % 2 && part !== 'V' ? fifth : low, beat * 1.2); for (const q of [1, 2]) chord(q, 0.2, 0.045); put(t, 'low', 0.14); if (b % 2) put(t + beat * 2, 'shaker', 0.04); if (b % 8 === 7) put(t + beat * 2, 'wood', 0.06);
            }
            if (part === 'B' && lead !== 'box' && g !== 'waltz') comp.slice(0, 3).forEach(n => put(t, 'pad', 0.028, n, long * 0.96));
            const steps = bar.split(' '), step = tune.beats / steps.length;
            steps.forEach((s, i) => {
                if (s === '-' || s === '.' || !lead) return;
                let l = 1; while (steps[i + l] === '-') l++;
                const n = midi(s) + (lead === 'bells' || lead === 'whistle' ? 12 : 0), at = t + swung(i * step), till = t + swung((i + l) * step) - at, loud = (i * step) % 1 ? 0.84 : 1;
                put(at, lead, loud, n, till); if (more.two) put(at + 0.008, lead, loud * 0.55, under(n, tones), till);
            });
            t += long; count++;
        });
    });
    return out.sort((a, b) => a.t - b.t);
}

// ---------- the players ----------
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
export function roomOf(ctx, to = ctx.destination) {
    const out = ctx.createGain(), dry = ctx.createGain(), send = ctx.createGain(), room = ctx.createConvolver(), wet = ctx.createGain(), rate = ctx.sampleRate;
    const hall = ctx.createBuffer(2, Math.floor(rate * 1.7), rate); for (const c of [0, 1]) { const d = hall.getChannelData(c); let was = 0; for (let i = 0; i < d.length; i++) { const t = i / rate, k = 0.25 + 0.5 * Math.exp(-t * 3); was += ((Math.random() * 2 - 1) - was) * k; d[i] = was * Math.exp(-t * 3.6) * Math.min(1, t * 90); } }
    room.buffer = hall; wet.gain.value = 0.42; out.gain.value = 0.0001; dry.connect(out); send.connect(room); room.connect(wet); wet.connect(out); out.connect(to);
    const noise = ctx.createBuffer(1, Math.floor(rate * 0.5), rate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const seat = {}; for (const [who, pan, echo] of [['marimba', -0.25, 0.4], ['pan', 0.2, 0.5], ['box', 0.12, 0.35], ['whistle', -0.1, 0.6], ['bells', 0.15, 0.7], ['bass', 0, 0.06], ['organ', 0.38, 0.25], ['pad', -0.3, 0.5], ['low', -0.12, 0.2], ['high', -0.42, 0.25], ['slap', -0.36, 0.3], ['shaker', 0.5, 0.12], ['wood', 0.44, 0.5]]) { const p = ctx.createStereoPanner(), e = ctx.createGain(); p.pan.value = pan; e.gain.value = echo; p.connect(dry); p.connect(e); e.connect(send); seat[who] = p; }
    return { ctx, out, noise, seat };
}
function tone(s, to, type, f, t, loud, up, down, { glide = null, detune = 0 } = {}) {
    const o = s.ctx.createOscillator(), g = s.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune; if (glide) o.frequency.exponentialRampToValueAtTime(glide[0], t + glide[1]);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(loud, t + up); g.gain.exponentialRampToValueAtTime(0.0001, t + up + down); o.connect(g); g.connect(to); o.start(t); o.stop(t + up + down + 0.03);
}
function hiss(s, to, t, loud, long, kind, f, q = 0.8) {
    const b = s.ctx.createBufferSource(), v = s.ctx.createBiquadFilter(), g = s.ctx.createGain(); b.buffer = s.noise; v.type = kind; v.frequency.value = f; v.Q.value = q; g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.0001, t + long); b.connect(v); v.connect(g); g.connect(to); b.start(t, Math.random() * 0.2); b.stop(t + long + 0.02);
}
// reeds: held, a little apart from one another, through a box (loud: held at)
function reeds(s, to, n, t, long, loud, cents, dull) {
    const { ctx } = s, g = ctx.createGain(), v = ctx.createBiquadFilter(), f = hz(n); v.type = 'lowpass'; v.frequency.value = Math.min(9000, dull); v.Q.value = 0.6;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(loud, t + 0.035); g.gain.setTargetAtTime(loud * 0.82, t + 0.06, 0.15); const end = t + Math.max(0.07, long * 0.93); g.gain.setTargetAtTime(0.0001, end, 0.03);
    v.connect(g); g.connect(to); for (const c of cents) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; o.connect(v); o.start(t); o.stop(end + 0.2); }
}
const PLAY = {
    marimba(s, to, { n, loud }, t) { const f = hz(n), ring = Math.min(1.1, 260 / f + 0.28); tone(s, to, 'sine', f, t, 0.3 * loud, 0.003, ring); tone(s, to, 'sine', f * 3.93, t, 0.075 * loud, 0.002, ring * 0.28); tone(s, to, 'sine', f * 9.2, t, 0.022 * loud, 0.001, 0.05); hiss(s, to, t, 0.05 * loud, 0.018, 'bandpass', 1500); },
    pan(s, to, { n, loud }, t) { const f = hz(n); tone(s, to, 'sine', f, t, 0.24 * loud, 0.006, 0.75); tone(s, to, 'sine', f * 2.003, t, 0.12 * loud, 0.014, 0.5); tone(s, to, 'sine', f * 3.01, t, 0.05 * loud, 0.01, 0.24); tone(s, to, 'triangle', f * 4.02, t, 0.018 * loud, 0.004, 0.12); },
    bells(s, to, { n, loud }, t) { const f = hz(n); tone(s, to, 'sine', f, t, 0.15 * loud, 0.003, 1.5); tone(s, to, 'sine', f * 2.76, t, 0.03 * loud, 0.002, 0.5); tone(s, to, 'sine', f * 5.4, t, 0.012 * loud, 0.001, 0.16); },
    box(s, to, { n, long, loud }, t) { reeds(s, to, n, t, long, 0.071 * loud, [-7, 0, 8], hz(n) * 5); },
    whistle(s, to, { n, long, loud }, t) {
        const { ctx } = s, f = hz(n), o = ctx.createOscillator(), g = ctx.createGain(), w = ctx.createOscillator(), by = ctx.createGain(), end = t + Math.max(0.08, long * 0.94); o.type = 'sine'; o.frequency.value = f; w.frequency.value = 5.1; by.gain.setValueAtTime(0, t); by.gain.linearRampToValueAtTime(f * 0.007, t + Math.min(0.35, long)); w.connect(by); by.connect(o.frequency);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.095 * loud, t + 0.045); g.gain.setTargetAtTime(0.078 * loud, t + 0.07, 0.15); g.gain.setTargetAtTime(0.0001, end, 0.04); o.connect(g); g.connect(to); for (const x of [o, w]) { x.start(t); x.stop(end + 0.3); } hiss(s, to, t, 0.03 * loud, 0.07, 'bandpass', f * 2, 2);
    },
    bass(s, to, { n, long, loud }, t) { const f = hz(n); tone(s, to, 'triangle', f, t, 0.62 * loud, 0.008, Math.max(0.2, long * 1.5)); tone(s, to, 'sine', f * 2, t, 0.16 * loud, 0.006, 0.22); hiss(s, to, t, 0.06 * loud, 0.03, 'lowpass', 700); },
    organ(s, to, { n, long, loud }, t) { reeds(s, to, n, t, long, 0.55 * loud, [-4, 5], 1500); },
    pad(s, to, { n, long, loud }, t) { reeds(s, to, n, t, long, 0.68 * loud, [-6, 6], 900); },
    low(s, to, { loud }, t) { tone(s, to, 'sine', 118, t, loud, 0.003, 0.26, { glide: [74, 0.09] }); hiss(s, to, t, loud * 0.12, 0.02, 'lowpass', 900); },
    high(s, to, { loud }, t) { tone(s, to, 'sine', 262, t, loud * 0.8, 0.002, 0.16, { glide: [205, 0.05] }); hiss(s, to, t, loud * 0.2, 0.018, 'bandpass', 1300); },
    slap(s, to, { loud }, t) { tone(s, to, 'sine', 320, t, loud * 0.6, 0.001, 0.06); hiss(s, to, t, loud, 0.07, 'bandpass', 2100, 1.2); },
    shaker(s, to, { loud }, t) { hiss(s, to, t, loud, 0.05, 'highpass', 6200); },
    wood(s, to, { loud }, t) { tone(s, to, 'sine', 1180, t, loud, 0.001, 0.07); tone(s, to, 'sine', 2350, t, loud * 0.3, 0.001, 0.03); },
};
export const strike = (s, e, at) => PLAY[e.who](s, s.seat[e.who], e, at);

// ---------- on the island ----------
const LOUD = 0.34, BREATH = 9;   // how loud beside the guitar · seconds of nothing between two times through
let s = null, broken = false;
export const bandNow = () => (s ? { id: s.id, on: s.going, at: s.i, of: s.events?.length ?? 0, state: s.ctx.state } : null);
function onward(opening = false) {
    if (!s?.going) return;
    const t = s.ctx.currentTime; if (s.ctx.state !== 'running') return;
    if (!s.events) { s.events = eventsOf(TUNES[s.id], { night: s.night }); s.i = 0; s.from = Math.max(t + 0.1, s.next); }
    for (; s.i < s.events.length && s.from + s.events[s.i].t < t + (opening ? 1.9 : 0.7); s.i++) { const at = s.from + s.events[s.i].t; if (at > t - 0.05) strike(s, s.events[s.i], Math.max(at, t)); }   // (the page was asleep: what it missed is not all played at once)
    if (s.i >= s.events.length) { s.next = s.from + lengthOf(TUNES[s.id]) + BREATH; s.events = null; }
}
export function band(on, id = null, night = false) {
    if (broken) return;
    if (on && TUNES[id]) {
        try {
            if (!s) { const AC = window.AudioContext ?? window.webkitAudioContext; if (!AC) { broken = true; return; } s = { ...roomOf(playback()), going: false, next: 0 }; setInterval(onward, 200); }
            const t = s.ctx.currentTime; wakeOutput(s.ctx);
            if (s.id !== id || s.night !== night) { s.id = id; s.night = night; s.events = null; s.next = t + 1.2; }
            if (!s.going) { s.going = true; if (!s.events) s.next = Math.min(s.next, t + 1.5); else s.from += t - s.held; s.out.gain.cancelScheduledValues(t); s.out.gain.setTargetAtTime(LOUD, t, 0.9); }
            if (!s.events && s.next <= t + 1.5) onward(true);
        } catch (err) { broken = true; console.warn('music: none to be had here —', err?.message ?? err); }
    } else if (s?.going) { const t = s.ctx.currentTime; s.going = false; s.held = t; s.out.gain.cancelScheduledValues(t); s.out.gain.setTargetAtTime(0.0001, t, 0.5); }
}
