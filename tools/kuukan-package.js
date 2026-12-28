// Kuukan City as a Kuukan package, Kuukan's own kind of file (a zip with index.html at its top):
//
//   npm run kuukan        →  dist/kuukan-city.kuukan
//   npm run kuukan:isle   →  dist/wildstead-island.kuukan   (the home island, src/isle: an app of its own beside the other, by its own title)
//
// Drop it onto a Kuukan canvas and open it; dropped again under the same title it updates the app already there.
// A package runs at an address of its own, so the build is the ordinary one with every path relative to the page.

import { readFileSync, writeFileSync, readdirSync, statSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { build } from 'vite';
import { zip } from './zip.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(root, 'dist', 'package');
const ISLE = process.argv.includes('isle');
const OUT = path.join(root, 'dist', ISLE ? 'wildstead-island.kuukan' : 'kuukan-city.kuukan');
const { version } = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));

// How many live on one island: '12 home w4_claim' gives every twelve who stake ground an island of their own (register.js
// ROOMS). On since 28.12.2026 (0.45.0): the island there was is copied into the first of them the first time it is opened.
const ROOMS = '12 home w4_claim';

// What Kuukan reads from the head: its version, and the line on its card.
const HEAD = [
    '<meta name="kuukan-app">',   // (Kuukan's mark: an app that opens no file — and so its room is the app's own item: everyone who has it open is in it together. Without it there is no room at all.)
    ...(ISLE && ROOMS ? [`<meta name="kuukan-players" content="${ROOMS}">`] : []),
    `<meta name="kuukan-app-version" content="${version}">`,
    `<meta name="description" content="${ISLE ? 'Wildstead Island: congratulations, you have won a new life on an island. Put your house where you like the view.' : 'Wildstead: a quiet village at the edge of an emptied world — and whatever waits beyond it.'}">`,
].map(t => `    ${t}`).join('\n');

// The recorded sounds: the island has them, but for those nothing on it can ask for (the old world's own, and the animals
// that are not there). The old village has none: it is heard as it always was.
const NOT_THERE = ['amb_deep', 'amb_vault', 'amb_monolith', 'amb_wheel', 'vault_door', 'cell_insert', 'generator_start', 'stairs_down', 'brazier_light', 'bear_*', 'wolf_*', 'boar_*', 'moose_*', 'grenade_*', 'stone_skip'];
const SOUNDS = ISLE ? `export const FOUND = import.meta.glob(${JSON.stringify(['./assets/sounds/*.ogg', ...NOT_THERE.map(n => `!./assets/sounds/${n}.ogg`)])}, { query: '?url', import: 'default', eager: true });` : 'export const FOUND = {};';

await build({
    root,
    base: './',
    configFile: false,
    logLevel: 'warn',
    plugins: [{ name: 'kuukan-sounds', enforce: 'pre', transform: (code, id) => (id.replaceAll('\\', '/').split('?')[0].endsWith('/src/soundlist.js') ? { code: SOUNDS, map: null } : null) }, { name: 'kuukan-head', transformIndexHtml: { order: 'pre', handler: (html) => (ISLE ? html.replace(/<title>[^<]*<\/title>/, '<title>Wildstead Island</title>') : html).replace('<head>', () => `<head>\n${HEAD}`) } }],
    define: ISLE ? { __ISLE__: 'true' } : {},
    build: { outDir: DIR, emptyOutDir: true, minify: true, modulePreload: false, chunkSizeWarningLimit: 4000, assetsInlineLimit: (file) => (file.endsWith('.ogg') ? false : undefined) },
});

const files = {};
const walk = (dir) => {
    for (const name of readdirSync(dir)) {
        const full = path.join(dir, name);
        if (statSync(full).isDirectory()) walk(full);
        else files[path.relative(DIR, full).split(path.sep).join('/')] = readFileSync(full);
    }
};
walk(DIR);
const page = String(files['index.html'] || '');
if (/(src|href)="\/(?!\/)/.test(page)) throw new Error('A path in index.html starts with /: a package needs them relative');

const packed = zip(files);
writeFileSync(OUT, packed);
rmSync(DIR, { recursive: true, force: true });
console.log(`${path.relative(root, OUT)}: ${(packed.length / 1048576).toFixed(2)} MB (${Object.keys(files).length} files), version ${version}`);
