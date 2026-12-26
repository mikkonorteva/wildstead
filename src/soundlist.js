// The sound files there are: { path: its address, or a loader of it }. The dev server has them all. A build has none —
// but for the home island's package, which has those the island can want (tools/kuukan-package.js puts its own list here).
export const FOUND = import.meta.env.DEV ? import.meta.glob('./assets/sounds/*.{ogg,mp3,wav,m4a,flac}', { query: '?url', import: 'default' }) : {};
