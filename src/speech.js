// How somebody's words are said. Nobody here speaks a tongue one knows: what one hears of them is a murmur — a note
// for every syllable, in a voice that is theirs alone — while the words come letter by letter where they are read
// (as it is in the games this is like). Only the rules are here: what is heard is made in core/sound.js (said),
// what moves on a face in face.js, and people.js keeps the two in step with a speech's clock.
//
//   voiceOf(key, { light, hz, rate })   → { hz, rate }: the same one always in the same voice
//                                                 light: the higher of the two registers; the rest: said outright (npcs.js)
//   planOf(text, { rate })      → { text, long, at: [seconds until letter i is shown], notes: [{ t, i, vowel, up, stress, loud }] }
//                                 up: semitones off the voice's own note; stress: said harder;
//                                 loud: 1 at the start of a line, 0 once it has been heard long enough (HEARD): a long one
//                                 goes on in silence, the mouth and the letters without the voice
//   shownAt(plan, t)            → how many letters are shown t seconds in
//   speechOf(text, { voice })   → { plan, voice, time(), shown(), over(), cut(), skip() } — begun now, by the clock
//                                 skip(): all of it shown at once, and no more of it said (cut(): whether it was)

export const RATE = 30;   // letters a second
const GAP = 0.1;   // two notes are never nearer each other than this, seconds: a few soft ones, not a rattle
const HEARD = [0.9, 1.4];   // seconds into a line its voice begins to fade, and is gone (Mikko 25.12.2026: "ei pidä olla kovin pitkä kun puhutaan pitkä lause")
// what is waited after a mark, seconds: a breath
const PAUSE = { ',': 0.1, ';': 0.14, ':': 0.14, '.': 0.24, '!': 0.24, '?': 0.28, '…': 0.3, '—': 0.16, '–': 0.12 };
const ENDS = new Set(['.', '!', '?', '…']);
const VOWEL = { a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', y: 'i', ä: 'a', å: 'o', ö: 'o', á: 'a', à: 'a', é: 'e', è: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u' };
const isLetter = (ch) => ch.toLowerCase() !== ch.toUpperCase();

const hash = (text) => { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// The voice somebody has: from who they are, the same every time — or as it is said outright.
export function voiceOf(key, { light = false, hz = null, rate = null } = {}) {
    const h = hash(String(key)), a = (h & 1023) / 1023, c = ((h >>> 20) & 1023) / 1023;
    return { hz: hz ?? Math.round(light ? 215 + a * 90 : 108 + a * 60), rate: rate ?? Math.round(RATE * (0.9 + c * 0.2)) };
}

// When each letter comes, and the notes under them: one where each syllable has its vowel — a word with none (“Mm”,
// “Shh”) hums once, a figure is said — never two closer than a mouth can make them. The tune is the sentence's: it
// begins a little high and comes down, each syllable off it by what its own letters make of it (the same words the
// same tune, always); the end of a question goes up, of a shout up and hard, of anything else down.
export function planOf(text, { rate = RATE } = {}) {
    text = String(text ?? '');
    const step = 1 / Math.max(4, rate), at = new Array(text.length), notes = [];
    let t = 0, sentence = 0, inSentence = 0, wordAt = -1, wordNotes = 0, wordLong = 0, lastNote = -Infinity;
    const note = (i, vowel, stress) => {
        if (at[i] - lastNote < GAP) return;
        lastNote = at[i];
        const before = i > 0 ? text.charCodeAt(i - 1) : 32;
        notes.push({ t: at[i], i, vowel, stress, sentence, nth: inSentence++, off: ((before * 7 + text.charCodeAt(i) * 13) % 7 - 3) * 0.55 });
        wordNotes++;
    };
    const endWord = () => {   // a word that had no vowel in it: hummed, where it began
        if (wordAt >= 0 && !wordNotes && wordLong > 0) note(wordAt, 'u', false);
        wordAt = -1; wordNotes = 0; wordLong = 0;
    };
    for (let i = 0; i < text.length; i++) {
        const ch = text[i], code = text.charCodeAt(i), low = ch.toLowerCase();
        at[i] = t;
        if (isLetter(ch)) {
            if (wordAt < 0) { wordAt = i; wordNotes = 0; wordLong = 0; }
            wordLong++;
            const before = i > 0 ? text[i - 1].toLowerCase() : ' ';
            if (VOWEL[low] && !VOWEL[before]) {
                const word = text.slice(wordAt).match(/^[\p{L}'’]+/u)?.[0] ?? '', shout = word.length > 1 && word === word.toUpperCase();
                note(i, VOWEL[low], shout || (wordNotes === 0 && word.length >= 5));
            }
        } else {
            if (ch !== "'" && ch !== '’') endWord();
            if (ch >= '0' && ch <= '9') note(i, 'e', false);
        }
        if (code >= 0xD800 && code <= 0xDBFF) continue;   // (half of a sign: it comes with its other half)
        t += ch === ' ' ? step * 0.6 : step;
        const next = text[i + 1];
        if (PAUSE[ch] && next !== undefined && !PAUSE[next] && next !== '”' && next !== '"') t += PAUSE[ch];
        if (ENDS.has(ch) && (next === undefined || next === ' ')) { sentence++; inSentence = 0; }
    }
    endWord();
    // the tune of each sentence, now that one knows how it ends
    const lastOf = new Map();
    for (const n of notes) lastOf.set(n.sentence, n);
    const endOf = (n) => { for (let i = n.i; i < text.length; i++) if (ENDS.has(text[i])) return text[i]; return '.'; };
    for (const n of notes) {
        let up = Math.max(-2, 1.5 - n.nth * 0.35) + n.off;
        if (lastOf.get(n.sentence) === n) { const end = endOf(n); up = end === '?' ? 5 : end === '!' ? 3 : -2.5; if (end === '!') n.stress = true; }
        n.up = Math.round(up * 100) / 100;
        n.loud = t <= HEARD[1] + 0.3 ? 1 : Math.round(Math.max(0, Math.min(1, (HEARD[1] - n.t) / (HEARD[1] - HEARD[0]))) * 100) / 100;   // (one hardly longer than that is heard to its end)
        delete n.off; delete n.nth; delete n.sentence;
    }
    return { text, long: t + 0.12, at, notes };
}

export function shownAt(plan, t) {
    let low = 0, high = plan.at.length;   // the first letter that is not shown yet
    while (low < high) { const mid = (low + high) >> 1; if (plan.at[mid] <= t) low = mid + 1; else high = mid; }
    return low;
}

// Something being said, from now on: its letters and its notes as the clock has them. skip(): all of it at once, said.
export function speechOf(text, { voice = voiceOf(text), rate = voice.rate ?? RATE, now = () => performance.now() } = {}) {
    const plan = planOf(text, { rate }), begun = now();
    let done = false;
    const time = () => (done ? plan.long : Math.min(plan.long, (now() - begun) / 1000));
    return { plan, voice, time, shown: () => (done ? plan.text.length : shownAt(plan, time())), over: () => done || time() >= plan.long, cut: () => done, skip() { done = true; } };
}
