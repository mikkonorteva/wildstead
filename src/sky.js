// The sky over the village: the hour, the moon and the weather — worked out from the clock alone, so that it is the
// same night, the same moon and the same rain for everyone, wherever they are, and nothing has to be sent.
// Rules only: nothing here knows about the screen (main.js lights the village by it).
//
//   skyOf(now) → { hour, night, day, morning, moon, full, dark, weather: 'clear' | 'rain' | 'mist', rain, mist }
//   WHEN       the times a thing can be bound to (things.js: a thing's or an act's `when`), and how each is told of
export const hourOf = (now) => (((now / 3600000 + 2) % 24) + 24) % 24;   // the village's clock: hours, 0…24

// The moon, as it really is: a turn of it is 29.53 days, counted from a new moon long ago (6.1.2000 18:14 UTC).
export const TURN = 29.530588853 * 86400000, NEW_MOON = 947182440000;
export const cycleOf = (now) => Math.floor((now - NEW_MOON) / TURN);                    // which turn of the moon it is
export const moonOf = (now) => ((now - NEW_MOON) / TURN) % 1;                            // 0 new · 0.5 full · 1 new again
export const daysToNew = (now) => (1 - moonOf(now)) * TURN / 86400000;

// The weather: it holds for two hours at a time; about one spell in five is rain, one in eight mist.
const SPELL = 2 * 3600000;
const chance = (n) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const weatherOf = (now) => { const r = chance(Math.floor(now / SPELL)); return r < 0.2 ? 'rain' : r < 0.32 ? 'mist' : 'clear'; };

export function skyOf(now = Date.now(), over = {}) {   // over: { hour, moon, weather } said outright (to look at a night at noon)
    const hour = over.hour ?? hourOf(now), moon = over.moon ?? moonOf(now), weather = over.weather ?? weatherOf(now), night = hour >= 21 || hour < 5;
    return { hour, night, day: !night, morning: hour >= 5 && hour < 10, moon, full: Math.abs(moon - 0.5) < 0.06, dark: moon < 0.06 || moon > 0.94, weather, rain: weather === 'rain', mist: weather === 'mist' };
}
export const WHEN = { night: 'after dark', day: 'by day', morning: 'in the early morning', full: 'under a full moon', dark: 'at the dark of the moon', rain: 'in the rain', mist: 'in the mist' };
// How the sky is told of in a line: "Night · full moon · rain".
export function skyLine(sky) {
    const m = sky.moon, moon = sky.dark ? 'dark moon' : sky.full ? 'full moon' : m < 0.25 ? 'waxing crescent' : m < 0.5 ? 'waxing moon' : m < 0.75 ? 'waning moon' : 'waning crescent';
    return `${sky.night ? 'Night' : sky.morning ? 'Early morning' : sky.hour >= 18 ? 'Evening' : 'Day'} · ${moon} · ${sky.weather}`;
}
// How much daylight there is, 0 (night) … 1 (day): it comes and goes over three hours.
const ease = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const daylightOf = (sky) => ease(4.5, 7.5, sky.hour) * (1 - ease(19, 22, sky.hour));
