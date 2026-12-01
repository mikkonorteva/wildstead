# Sounds

Drop generated sounds here. The game picks them up by name (src/soundfiles.js) — no code to change.

- The name is the sound's `id` in `tools/sounds/sounds.json`: `axe_chop.ogg`, `amb_day.ogg`, `music_village.ogg`.
- Several takes of the same sound: `axe_chop-1.ogg`, `axe_chop-2.ogg`, … — one of them is played at random each time.
- `.ogg` is best (small); `.mp3`, `.wav`, `.m4a` and `.flac` work too.
- A sound with no file here is made as before (in code), or is not heard yet.
- Loops (`amb_*`, `music_village`, `music_fight`, `music_deep`) should loop without a seam.
- `music_wild` is played a take at a time, with a long silence between: short phrases, not a loop.
- Levels are set in the game (music quieter, steps quieter): make the files at full, clean level.
