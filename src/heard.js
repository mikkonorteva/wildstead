// What is heard in the village: all of it City's own sound (core/sound.js) — made, not recorded.
//   - the music: a lone steel-strung guitar in an empty country, a phrase and then a long silence (City's sneakSong),
//     over the place itself: wind, sparrows, a crow far off, insects by night (ambience — without its traffic);
//   - steps, faintly: one's own from under one, the others' from where they are;
//   - a weapon used: a gun's report as City's guns have theirs, a blow for what is swung.
//
//   const heard = hearing({ ear })      ear() → { at: [x, y, z], right: [x, z] } | null: where one stands, and which way is right on the screen
//   heard.frame(on, night, place)       each frame: on — one is in the world; place: 'village' (its own cheerful tune:
//                                       tunes.js), 'wild' (the lone guitar: the woods and the country), 'fight' (neither)
//   heard.steps(id, at, seconds, { own, lane })   each frame for each body that may be walking: at [x, y, z]; lane: on trodden earth, not grass
//   heard.forget(keep)                  the bodies no longer there (keep: a Set of the ids that are)
//   heard.fire(weaponId, at?)           a weapon used — where (null: in one's own hands)
//   heard.cue(name)                     one of City's cues, here: 'hit'
//   heard.quiet(on), heard.isQuiet()    all of it off, and kept so in this browser
import { ambience, sneakSong, footstep, pew, heard as cue, setQuiet, setWild, otherSong } from './core/sound.js';
import { villageSong } from './tunes.js';
import { stepsPerSecond } from './people.js';
import { WEAPONS } from './combat.js';

// Which of City's reports a weapon has, and how many shots a burst of it is heard as (its rounds, 70 ms apart).
const REPORT = { pistol: 'pistol', revolver: 'pistol', smg: 'smg', carbine: 'assault', rifle: 'rifle', shotgun: 'sniper' };
const STEP = { walk: 0.3, run: 0.55 };   // how hard a step is heard (City's: 0.6 and 1 — here faintly)
const KEPT = 'kuukan-city.quiet';

export function hearing({ ear }) {
    let quiet = false;
    try { quiet = localStorage.getItem(KEPT) === '1'; } catch { /* not kept here */ }
    setWild(true); setQuiet(quiet);
    // Nothing sounds before the page has been clicked or a key pressed (a browser's rule) — and what was asked for until
    // then would all be heard at once at that moment: so the steps and the shots wait for it.
    let woken = false;
    const wake = () => { woken = true; removeEventListener('pointerdown', wake, true); removeEventListener('keydown', wake, true); };
    addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
    const going = new Map();   // id → { at, far, speed, side }
    const from = (at) => {   // → [metres off, to which side −1…1]
        const e = ear();
        if (!e) return null;
        const dx = at[0] - e.at[0], dz = at[2] - e.at[2], away = Math.hypot(dx, dz);
        return [away, away > 0.5 ? Math.max(-1, Math.min(1, (dx * e.right[0] + dz * e.right[1]) / away)) * 0.8 : 0];
    };
    return {
        frame(on, night, place = 'wild') { if (quiet) return; otherSong(on && place === 'village'); ambience(on, night); sneakSong(on && place === 'wild', 0); villageSong(on && place === 'village'); },
        steps(id, at, seconds, { own = false, lane = false } = {}) {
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
            if (where) footstep(where[0], where[1], run ? STEP.run : STEP.walk, !lane);
        },
        forget(keep) { for (const id of going.keys()) if (!keep.has(id)) going.delete(id); },
        // One of City's cues, at one's own ear: 'hit' — one's own shot met somebody.
        cue(name) { if (!quiet && woken) cue(name, 0, 0); },
        fire(weaponId, at = null) {
            const w = WEAPONS[weaponId], where = at ? from(at) : [0, 0];
            if (!w || !where || quiet || !woken) return false;
            const report = REPORT[weaponId];
            if (!report) { if (w.kind === 'melee') cue('hit', where[0], where[1]); return w.kind === 'melee'; }   // (swung: the blow — a bow, a sling: not heard yet)
            const shots = w.burst ?? 1;
            for (let i = 0; i < shots; i++) setTimeout(() => pew(report, where[0], where[1]), i * 70);
            return true;
        },
        quiet(on) { quiet = !!on; setQuiet(quiet); if (quiet) villageSong(false); try { localStorage.setItem(KEPT, quiet ? '1' : '0'); } catch { /* not kept */ } },
        isQuiet: () => quiet,
    };
}
