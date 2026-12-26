// Which place the game is in: the old village (as it always was), or the home island (src/isle) — asked for with
// ?isle in the address while it is being made. Everything that is laid out differently there asks here, and nothing
// of the village changes for it (Mikko 26.12.2026: "voitaisin tehdä nyt tämä aloitussaari ja siellä oleskelu").
/* global __ISLE__ */   // (__ISLE__: the island's own package — tools/kuukan-package.js isle)
export const ISLE = (typeof __ISLE__ !== 'undefined' && __ISLE__) || typeof location !== 'undefined' && new URLSearchParams(location.search).has('isle');
