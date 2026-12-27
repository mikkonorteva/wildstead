// What is heard in the village: all of it City's own sound (core/sound.js) — made, not recorded.
//   - the music: a lone steel-strung guitar in an empty country, a phrase and then a long silence (City's sneakSong),
//     over the place itself: wind, sparrows, a crow far off, insects by night (ambience — without its traffic);
//   - steps, faintly: one's own from under one, the others' from where they are;
//   - a weapon used: a gun's report as City's guns have theirs, a blow for what is swung.
//
//   const heard = hearing({ ear })      ear() → { at: [x, y, z], right: [x, z] } | null: where one stands, and which way is right on the screen
//   heard.frame(on, night, place, isle)  each frame: on — one is in the world; place: 'village' (its own cheerful tune:
//                                       tunes.js), 'wild' (the lone guitar: the woods and the country), 'fight' (neither);
//                                       isle: on the islands { land: which one, where: () → what guitar.js fitting asks } —
//                                       there the guitar has pieces to play, one of them for a fight
//   heard.steps(id, at, seconds, { own, lane })   each frame for each body that may be walking: at [x, y, z]; lane: on trodden earth, not grass
//   heard.forget(keep)                  the bodies no longer there (keep: a Set of the ids that are)
//   heard.fire(weaponId, at?)           a weapon used — where (null: in one's own hands)
//   heard.cue(id, at?)                  a sound by its name in tools/sounds/sounds.json — from its file if there is one
//                                       (soundfiles.js), else as it was made before (FALLBACK: one of City's cues), else nothing
//   heard.said(note, voice, at?, loud?) a syllable of somebody talking (speech.js: the note, in their voice) — from where they
//                                       are, or at one's own ear: nobody's words are a tongue one knows, only a murmur
//   heard.quiet(on), heard.isQuiet()    all of it off, and kept so in this browser
import { band, bandNow } from './adventure/band.js';
import { ambience, sneakSong, songNow, songOnce, footstep, pew, heard as cue, setQuiet, setWild, otherSong, babble, bell } from './core/sound.js';
import { villageSong } from './tunes.js';
import { PIECES, DONE, notesOf, nextPiece } from './guitar.js';
import { files } from './soundfiles.js';
import { stepsPerSecond } from './people.js';
import { WEAPONS } from './combat.js';

// Which of City's reports a weapon has, and how many shots a burst of it is heard as (its rounds, 70 ms apart).
const REPORT = { pistol: 'pistol', revolver: 'pistol', smg: 'smg', carbine: 'assault', rifle: 'rifle', shotgun: 'sniper' };
const STEP = { walk: 0.3, run: 0.55 };   // how hard a step is heard (City's: 0.6 and 1 — here faintly)
const KEPT = 'kuukan-city.quiet', MUSIC = 'kuukan-city.music';
// What each sound was before it had a file of its own (City's cues, core/sound.js) — what has none here is not heard until it has one.
const FALLBACK = { axe_chop: 'hit', log_cut: 'crash', tree_fall: 'crash', explosion: 'crash', explosion_big: 'crash', kick: 'clunk', body_thud: 'clunk', body_crash: 'crash', ui_find: 'chime', tick: 'tink', generator_start: 'zap', lever: 'clunk', block_push: 'clunk', stake: 'clunk', road_bend: 'tink',
    splash: 'tink', puzzle_step: 'chime', puzzle_done: 'chime', grow: 'chime', hedge_move: 'clunk', house_up: 'clunk',   // (new on the islands)
    block_earth: 'tink', block_stone: 'tink', block_wood: 'tink', block_glass: 'tink', block_remove: 'tink', hit_mark: 'hit', hit_flesh: 'hit', fish_bite: 'tink', swing: 'hit', hit: 'hit', tink: 'tink', clunk: 'clunk', crash: 'crash', chime: 'chime', zap: 'zap', firework: 'firework' };
// A weapon's own file, if it has one (else City's report: REPORT).
const SHOT_FILE = { pistol: 'gun_pistol', revolver: 'gun_pistol', smg: 'gun_smg', carbine: 'gun_carbine', rifle: 'gun_rifle', shotgun: 'gun_shotgun', crossbow: 'crossbow', sling: 'sling', arclance: 'arclance' };

export function hearing({ ear }) {
    let quiet = false, music = true;
    try { quiet = localStorage.getItem(KEPT) === '1'; music = localStorage.getItem(MUSIC) !== '0'; } catch { /* not kept here */ }
    setWild(true); setQuiet(quiet); files.quiet(quiet);
    // Nothing sounds before the page has been clicked or a key pressed (a browser's rule) — and what was asked for until
    // then would all be heard at once at that moment: so the steps and the shots wait for it.
    let woken = false;
    const wake = () => { woken = true; if (!quiet) files.wake(); removeEventListener('pointerdown', wake, true); removeEventListener('keydown', wake, true); };
    addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
    const going = new Map();   // id → { at, far, speed, side }
    const from = (at) => {   // → [metres off, to which side −1…1]
        const e = ear();
        if (!e) return null;
        const dx = at[0] - e.at[0], dz = at[2] - e.at[2], away = Math.hypot(dx, dz);
        return [away, away > 0.5 ? Math.max(-1, Math.min(1, (dx * e.right[0] + dz * e.right[1]) / away)) * 0.8 : 0];
    };
    let last = null, isleNow = null, bandRests = 0;
    const book = { land: null, fight: false, next(arrived) { last = nextPiece({ ...isleNow.where(), fight: book.fight }, last, arrived); return { id: last, notes: notesOf(PIECES[last]) }; } };
    return {
        once: (id) => { if (!music || quiet) return false; bandRests = performance.now() + 15000; band(false); sneakSong(true, 0, book); return songOnce(id, notesOf(id === 'done' ? DONE : PIECES[id])); },   // (a piece at once, over whatever is played)
        tune: () => (bandNow()?.on ? { band: bandNow() } : songNow()),   // (what the guitar is at, for whoever asks: a test)
        frame(on, night, place = 'wild', isle = null) {
            if (quiet) return;
            if (isle) { isleNow = isle; book.land = isle.land; book.fight = place === 'fight'; }
            // the music and the air of the place: from their files where they have them (soundfiles.js), else made as before
            const playMusic = on && music;
            const song = playMusic ? { village: 'music_village', wild: 'music_wild', fight: 'music_fight' }[place] ?? null : null, songFile = !!song && files.has(song) && woken;
            if (song === 'music_wild') { files.loop('music', null); files.phrases('phrase', songFile ? song : null); } else { files.phrases('phrase', null); files.loop('music', songFile ? song : null); }
            const air = on ? (night ? 'amb_night' : 'amb_day') : null, airFile = !!air && files.has(air) && woken;
            files.loop('ambience', airFile ? air : null, { fade: 4 });
            otherSong(!music || (on && (place === 'village' || songFile)));
            ambience(on && !airFile, night);
            const bandPlays = playMusic && !!isle?.tune && place !== 'fight' && performance.now() > bandRests;
            band(bandPlays, isle?.tune, night);
            sneakSong(playMusic && !bandPlays && (place === 'wild' || (!!isle && place === 'fight')) && !songFile, 0, isle ? book : null);
            villageSong(playMusic && place === 'village' && !songFile);
        },
        steps(id, at, seconds, { own = false, lane = false, surface = null } = {}) {   // surface: 'grass' | 'earth' | 'wood' | 'stone' | 'water' (else: the lane's, or grass)
            const s = going.get(id) ?? { at: [...at], far: 0, speed: 0, side: 1 };
            going.set(id, s);
            const d = Math.hypot(at[0] - s.at[0], at[2] - s.at[2]);
            s.at = [...at];
            if (d > 3 || quiet || !woken) { s.far = 0; return; }   // put somewhere else: not walked
            s.far += d; s.speed += ((seconds > 0 ? d / seconds : 0) - s.speed) * Math.min(1, seconds * 6);
            const run = s.speed > 3.4, stride = Math.max(0.5, s.speed / stepsPerSecond(run ? 'Run' : 'Walk', s.speed));
            if (s.far < stride) return;
            s.far = Math.min(s.far - stride, stride * 0.5); s.side = -s.side;   // (what is over a stride kept for the next — but never a step owed)
            const where = own ? [0, 0.12 * s.side] : from(at);
            if (where && !files.play('step_' + (surface ?? (lane ? 'earth' : 'grass')), { away: where[0], pan: where[1], gain: run ? 1 : 0.6 })) footstep(where[0], where[1], run ? STEP.run : STEP.walk, !lane);
        },
        forget(keep) { for (const id of going.keys()) if (!keep.has(id)) going.delete(id); },
        // One of City's cues, at one's own ear: 'hit' — one's own shot met somebody.
        cue(name, at = null) {
            if (quiet || !woken) return;
            const where = at ? from(at) : [0, 0]; if (!where) return;
            if (files.play(name, { away: where[0], pan: where[1] })) return;
            if (FALLBACK[name]) cue(FALLBACK[name], where[0], where[1]);
        },
        // A bell of such a note, from where it hangs.
        bell(hz, at = null, loud = 1) { if (quiet || !woken) return; const where = at ? from(at) : [0, 0]; if (where) bell(hz, where[0], where[1], loud); },
        said(note, voice, at = null, loud = 1) {
            if (quiet || !woken || !note.loud) return;
            const where = at ? from(at) : [0, 0]; if (!where) return;
            babble(where[0], where[1], { hz: voice.hz * 2 ** ((note.up ?? 0) / 12), vowel: note.vowel, loud: loud * note.loud * (note.stress ? 1.2 : 1) });
        },
        fire(weaponId, at = null) {
            const w = WEAPONS[weaponId], where = at ? from(at) : [0, 0];
            if (!w || !where || quiet || !woken) return false;
            const report = REPORT[weaponId], file = SHOT_FILE[weaponId], shots = w.burst ?? 1;
            if (file && files.has(file)) { for (let i = 0; i < shots; i++) setTimeout(() => files.play(file, { away: where[0], pan: where[1] }), i * 70); return true; }
            if (!report) { if (w.kind === 'melee' && !files.play('swing', { away: where[0], pan: where[1] })) cue('hit', where[0], where[1]); return w.kind === 'melee' || !!file; }   // (swung: the blow — a bow, a sling: when it has its file)
            for (let i = 0; i < shots; i++) setTimeout(() => pew(report, where[0], where[1]), i * 70);
            return true;
        },
        quiet(on) { quiet = !!on; setQuiet(quiet); files.quiet(quiet); if (!quiet && woken) files.wake(); if (quiet) { band(false); villageSong(false); files.loop('music', null); files.loop('ambience', null); files.phrases('phrase', null); } try { localStorage.setItem(KEPT, quiet ? '1' : '0'); } catch { /* not kept */ } },
        music: () => music,
        setMusic(on) {
            music = !!on;
            try { localStorage.setItem(MUSIC, music ? '1' : '0'); } catch { /* not kept here */ }
        },
        isQuiet: () => quiet,
    };
}
