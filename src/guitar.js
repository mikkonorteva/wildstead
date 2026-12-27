// What the lone guitar plays on the islands: written pieces for the double-strung steel guitar of core/sound.js, which
// makes its own few phrases up as it goes. One is played now and then between those, with a long silence after (Mikko
// 26.12.2026: "kaipasin lisää tällä alkuperäisellä … kitarafiiliksellä"). Nobody else's tunes.
//
//   PIECES[id]             { name, q: seconds a step, loose: how unevenly the hand goes (0: a machine), bars: ['E2 - B3 E4 …', …], beat? }
//       a step: a note · notes together with + · - nothing · A4~G4 slid down (or up) to · *E5 a harmonic, a bell of a note
//   notesOf(piece, r)      → [{ t, n, loud, slide?, bell?, thump?, dull? }, …] in time: seconds from its start, the note as MIDI
//   fitting(where)         → the ids that suit a place, the one for arriving there first
//       where: { fight, away: on another island than the home one, night, house: at one's own, pier, odd: strange things have begun }
//   nextPiece(where, last, arrived, r)   → the id to play now: never the last one again, if there is another
export const PIECES = {
    tide: { name: 'Low Tide', q: 0.36, loose: 1, bars: ['E2 - B3 E4 F#4 - G4 -', 'F#4 - E4 - B3 - - -', 'C3 - G3 E4 F#4 - G4 -', 'B4 - - G4 F#4 - E4 -', 'G2 - D4 G4 A4 - B4 -', 'A4 - G4 - D4 - - -', 'A2 - E4 A4 B4 - G4 -', 'F#4~E4 - - - B3 - - -',
        'E2 - B3 E4 F#4 - G4 -', 'B4 - D5~B4 - - - G4 -', 'C3 - E4 G4 F#4 - E4 -', 'B2 - F#4 - D4 - B3 -', 'A2 - E4 - C4 - B3 -', 'B2 - D4~B3 - - - - -', 'E2 - B3 - E4 - - -', '*E5 - - - - - - -'] },
    porch: { name: "Somebody's Porch", q: 0.3, loose: 0.7, bars: ['G2 D3 B3 G3 D4 G3 B3 D3', 'G2 D3 B3+G4 G3 D4 G3 B3 -', 'C3 G3 E4 C4 G4 - E4 -', 'G2 D3 D4 - B3 - - -', 'E2 B2 G3 B3 E4 B3 G3 B2', 'C3 G3 E4 - G4 - A4 -', 'D3 A3 F#4 - A4~G4 - F#4 -', 'D3 A3 D4 - - - - -',
        'G2 D3 B3 D4 G4 - B4 -', 'B2 F#3 D4 F#4 B4 - A4 -', 'C3 G3 E4 G4 A4 - G4 -', 'G2 D3 B3 D4 G4 - D4 -', 'A2 E3 C4 E4 A4 - G4 -', 'D3 A3 F#4 - E4 - D4 -', 'G2 D3 B3 - D4 - G3 -', 'G2+G4 - - - *D5 - - -'] },
    nobody: { name: 'Nobody Came', q: 0.42, loose: 1.3, bars: ['A2 - - E4 - - C4 B3', 'A3 - - - - - - -', 'F2 - - C4 - - A3 -', 'E2 - - B3 - - - -', 'A2 - - E4 - A4 - G4', 'E4~D4 - - - C4 - - -', 'D3 - - A3 - F4 - E4', 'E2 - - D4~B3 - - - -',
        'F2 - C4 - A4 - G4 -', 'C3 - E4 - - - G3 -', 'D3 - A3 - F4 - E4 D4', 'E2 - B3 - G#4 - - -', 'A2 - - E4 - - C4 B3', 'A3 - - - - - - -', 'A2 - - - *E5 - - -'] },
    dusk: { name: 'Rowing at Dusk', q: 0.27, loose: 0.6, bars: ['D2 A3 D4 F#4 D4 A3', 'D2 A3 D4 A4 F#4 D4', 'B2 F#3 D4 F#4 D4 B3', 'B2 F#3 D4 B4 A4 F#4', 'G2 D4 G4 B4 G4 D4', 'G2 D4 G4 A4 G4 F#4', 'A2 E4 A4 - E4 C#4', 'A2 E4 - - A3 -', 'D2 A3 D4 F#4 D4 A3', 'D2 A3 D4 A4 B4 A4',
        'F#2 C#4 F#4 A4 F#4 C#4', 'B2 D4 F#4 B4 - F#4', 'G2 D4 G4 B4 D5 B4', 'E2 B3 E4 G4 - E4', 'A2 E4 C#4 A3 - -', 'D2 A3 D4 - - -', 'G2 D4 B3 - - -', 'A2 C#4 E4 G4~F#4 - -', 'D2 A3 D4 F#4 - -', 'D2+D4 - - *A4 - -'] },
    gulls: { name: 'What the Gulls Saw', q: 0.45, loose: 1.4, bars: ['E2 - - - F4 - E4 -', '- - B3 - - - - -', 'E2 - - - F4 - E4 -', 'A#3 - - - - - - -', '*B4 - - - *F5 - - -', 'F2 - C4 - E4 - - -', 'E2 - - - G4 - F4 -', 'D#4~E4 - - - - - - -', 'E2 - F3 - - - - -', 'B2 - F4 - - - D4 -', 'C3 - - - F#4 - - -', 'B3~A#3 - - - - - - -', 'E2 - - - F4 - - -', '*E5 - - - - - - -'] },
    lamp: { name: 'Lamp in the Window', q: 0.36, loose: 0.8, bars: ['C3 G3 E4 - G4 -', 'B2 G3 D4 - G4 -', 'A2 E3 C4 - E4 -', 'G2 D3 B3 - D4 -', 'F2 C3 A3 - C4 E4', 'E2 G3 C4 - G4 -', 'D3 A3 F4 - E4 -', 'G2 D3 D4 - - -', 'C3 G3 E4 - G4 -', 'B2 G3 D4 - B4 -', 'A2 E3 C4 - A4 -', 'G2 D3 B3 - G4 -', 'F2 C3 A3 - F4 E4', 'G2 D3 D4 - B3 -', 'C3 G3 C4 - - -', 'C3+E4 - - - *G5 -'] },
    run: { name: "Don't Run", q: 0.2, loose: 0.15, beat: true, bars: ['E2 E2 - E2 G2 - E2 -', 'E2 E2 - E2 A#2 - A2 -', 'E2 E2 - E2+B3 G2 - E2+E4 -', 'E2 E2 - E2+F4 A#2 - A2+E4 -', 'E2+G4 E2 - E2 G2+F#4 - E2 -', 'E2+E4 E2 - E2 A#2 - A2 -', 'C3 C3 - C3+E4 C3 - B2+D#4 -', 'B2 B2 - B2+F#4 B2 - A2+D#4 -',
        'E2+B4 E2 - E2 G2+A4 - E2+G4 -', 'E2 E2 - E2 A#2+E4 - A2 -', 'E2+B4 E2 - E2+D5 G2 - E2+B4 -', 'E2 E2 - E2 A#2+G4 - A2 -', 'C3+G4 C3 - C3 C3+E4 - C3 -', 'A2+C4 A2 - A2 A2+E4 - A2 -', 'B2+D#4 B2 - B2 B2+F#4 - B2 -', 'E2+E4 - - - - - - -'] },
};
// An island done (isle/finale.js): played at once, and through, and to nobody else's tune either.
export const DONE = { name: 'Well Done, You', q: 0.155, loose: 0.35, bars: ['G2 D3 G3 B3 D4 G4 B4 D5', 'C3+E4 G3 C4 E4 G4 - E4 G4', 'D3+F#4 A3 D4 F#4 A4 - D5 -', 'G2+B4 D3 G3 B3 D4 G4 B4 -', 'E2+B4 B3 E4 G4 B4 - D5~B4 -', 'C3+G4 G3 C4 E4 G4 A4 B4 -', 'D3+A4 A3 D4 F#4 A4 - G4 F#4',
    'G2+D3+G3+B3+D4+G4 - - - B4 - D5 -', 'G4 - - - *D5 - - -', '*G5 - - - - - - -'] };
const AT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function midi(s) {
    const m = /^([A-G])(#?)(\d)$/.exec(s);
    if (!m) throw new Error('not a note: ' + s);
    return AT[m[1]] + (m[2] ? 1 : 0) + (Number(m[3]) + 1) * 12;
}
export function notesOf(piece, r = Math.random) {
    const out = [];
    let t = 0;
    piece.bars.forEach((bar, b) => {
        const steps = bar.split(' ');
        steps.forEach((step, i) => {
            if (step !== '-') step.split('+').forEach((x, j) => {
                const [a, to] = x.replace('*', '').split('~'), n = midi(a), low = n < 50, hand = 0.88 + r() * 0.24;
                out.push({ t: t + j * 0.012 + r() * 0.03 * piece.loose, n, loud: (low ? (piece.beat ? 0.4 : 0.46) : 0.31) * hand, ...(x[0] === '*' ? { bell: true } : {}), ...(to ? { slide: midi(to) } : {}), ...(piece.beat && low ? { dull: 0.985 } : {}) });
            });
            if (piece.beat && i === 0 && b < piece.bars.length - 1) out.push({ t, thump: true, loud: 0.4 }, { t: t + 0.24, thump: true, loud: 0.25 });
            t += piece.q * (1 + (r() - 0.5) * 0.1 * piece.loose) + (i === steps.length - 1 && b % 4 === 3 ? 0.35 * piece.loose : 0);   // (a breath after every fourth bar)
        });
    });
    return out.sort((a, b) => a.t - b.t);
}
export function fitting({ fight = false, away = false, night = false, house = false, pier = false, odd = false } = {}) {
    if (fight) return ['run'];
    const strange = odd ? ['gulls'] : [];
    if (away) return ['dusk', night ? 'lamp' : 'nobody', 'gulls'];
    if (house) return night ? ['lamp', 'porch'] : ['porch', 'tide'];
    if (night) return ['lamp', 'nobody', ...strange];
    if (pier) return ['tide', 'nobody', 'dusk', ...strange];
    return ['tide', 'porch', 'dusk', ...strange];
}
export function nextPiece(where, last = null, arrived = false, r = Math.random) {
    const all = fitting(where), others = all.filter(id => id !== last), from = others.length ? others : all;
    return arrived ? from[0] : from[Math.floor(r() * from.length)];
}
