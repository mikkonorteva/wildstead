// Every thing one can carry, with its drawing (icons.js) on the panel of the game: as it is in the bag (44 px in a
// slot), and as small as it is ever shown (24 px). ?big=96 shows them larger, to look at the drawing itself;
// ?only=a,b shows only those ids.
import { THINGS } from '../things.js';
import { iconOf, drawingOf } from '../icons.js';

const q = new URLSearchParams(location.search), big = Number(q.get('big')) || 0, only = q.get('only')?.split(',') ?? null;
const el = (tag, cls, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
const icon = (id, px) => { const s = el('span', 'icon'); s.style.width = s.style.height = px + 'px'; s.innerHTML = iconOf(id); return s; };
const GROUPS = [
    ['Berries', (t) => t.tags[0] === 'berry'], ['Mushrooms', (t) => t.tags[0] === 'mushroom'], ['Herbs and reeds', (t) => t.tags[0] === 'herb' || t.id === 'reeds' || t.id === 'bark'],
    ['Fish', (t) => t.tags[0] === 'fish' || t.id === 'glassfish'], ['Game', (t) => t.tags[0] === 'meat'], ['Small life', (t) => t.tags[0] === 'insect'], ['Wood', (t) => t.tags[0] === 'wood'],
    ['Stone', (t) => t.tags[0] === 'stone'], ['Dug up', (t) => t.tags[0] === 'relic'], ['Old world', (t) => t.tags[0] === 'scrap'], ['Seldom found', (t) => t.tags.includes('rare') && t.id !== 'glassfish'],
    ['Story', (t) => t.tags.includes('story')], ['Food and fuel', (t) => ['oil', 'bun', 'torch'].includes(t.id)],
    ...['dried', 'jam', 'pie', 'grilled', 'smoked', 'soup', 'stew', 'tonic', 'plank'].map(w => [`Made: ${w}`, (t) => t.tags.includes('made') && t.tags.includes(w)]),
    ['Tools', (t) => t.tags.includes('tool') || t.tags.includes('worn')], ['Put down', (t) => t.tags.includes('place')],
];
const sheet = document.getElementById('sheet'), shown = new Set();
if (big) document.body.classList.add('big');
for (const [title, is] of GROUPS) {
    const things = Object.values(THINGS).filter(t => !shown.has(t.id) && is(t) && (!only || only.includes(t.id)));
    if (!things.length) continue;
    const grid = el('div', 'grid');
    for (const t of things) {
        shown.add(t.id);
        const cell = el('div', 'cell'), slot = el('div', `slot t${t.tier ?? 1}${t.many ? '' : ' gear'}`), small = el('div', 'slot small');
        slot.append(icon(t.id, big || 44)); small.append(icon(t.id, 24));
        const name = el('div', 'name', t.name); name.append(el('small', '', `${t.id} · ${drawingOf(t.id)}`));
        cell.append(slot, small, name);
        grid.append(cell);
    }
    sheet.append(el('h2', '', `${title} — ${things.length}`), grid);
}
const left = Object.keys(THINGS).filter(id => !shown.has(id) && (!only || only.includes(id)));
if (left.length) { const grid = el('div', 'grid'); for (const id of left) { const cell = el('div', 'cell'), slot = el('div', 'slot'); slot.append(icon(id, big || 44)); cell.append(slot, el('div', 'name', id)); grid.append(cell); } sheet.append(el('h2', '', 'Others'), grid); }
document.title += ` · ${Object.keys(THINGS).length} things, ${new Set(Object.keys(THINGS).map(drawingOf)).size} drawings`;
