// The bar under the view (Mikko 29.11.2026: "action menu … sieltä pääsee asevalikkoon tai gestures"; 30.11.: "Hiiri-
// käyttöliittymää ja koko alamenua pitäisi saada modernimmaksi" — a hotbar in place of the trays of tools, weapons and
// food): in its middle ten squares, 1 to 0, each holding a thing one carries — a weapon readied, a tool taken in hand,
// food eaten, at a key or a click; dragged from the bag onto them, from one to another, or off the bar to empty one.
// Either side of them the other menus, a picture each (the gestures' tray, the bag, the map, the journal). Over it all
// what one has in hand, with the way to put it away always there to be seen (one is never in a mode one cannot see
// the way out of). The screen only: what a thing does, the page says (main.js).
//
//   const bar = dock({ root, groups, hand, slots })
//     groups: [{ id, label, key, icon?: svg, side?: 'left', items?: () => [item], none?, run?: () => … }]
//             — a kind with no items() is done at once (the bag: it opens the sheet); one with items opens its tray
//     item:   { label, note?, icon?: an svg (icons.js), n?: how many, mark?: a key or a word in its corner,
//               on?: it is the one in hand, off?: why it cannot be done now, run: () => … }
//     hand:   () => { icon?, name, note?, away: () => … } | null — what one has in hand
//     status: () => { name, note, tab?, open } | null — how one is (heavy-laden): said under what is in hand, or in its place —
//             never hidden by it — and the tab it has to do with marked
//     slots:  { count, items: () => [item | null], use(i), put(i, thingId), swap(i, j), clear(i), menu?(i, event) }
//             (a thing is carried onto a square by the pointer — drag.js — and lands where data-drop says 'slot:i')
//   bar.fresh()       drawn again: what one carries, or has in hand, changed
//   bar.toggle(id)    a kind's tray opened — or shut, if it was the open one
//   bar.close()       → whether a tray was open (and is shut now)
//   bar.open()        → the id of the tray open, or null
import { carry } from './drag.js';
const el = (tag, cls, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
const drawn = (svg, cls) => Object.assign(el('span', cls), { innerHTML: svg });

export function dock({ root, groups, hand, slots = null, status = () => null }) {
    const tray = el('div', 'dock-tray'), chip = el('div', 'dock-hand'), row = el('div', 'dock-row'), squares = el('div', 'dock-slots'), tabs = new Map();
    let open = null;
    const tab = (g) => {
        const b = el('button', 'dock-tab' + (g.icon ? ' pictured' : ''));
        b.type = 'button'; b.dataset.tooltip = `${g.label} (${g.key.toUpperCase()})`; b.setAttribute('aria-label', g.label);
        if (g.icon) b.append(drawn(g.icon, 'dock-tab-icon')); else b.append(el('span', '', g.label));
        b.append(el('span', 'dock-key', g.key.toUpperCase()));
        b.addEventListener('click', () => toggle(g.id));
        tabs.set(g.id, b);
        return b;
    };
    const left = groups.filter(g => g.side === 'left').map(tab), right = groups.filter(g => g.side !== 'left').map(tab);
    row.append(...left, ...(slots ? [squares] : []), ...right);
    root.replaceChildren(tray, chip, row);

    function drawSlots() {
        if (!slots) return;
        const items = slots.items();
        squares.replaceChildren();
        for (let i = 0; i < slots.count; i++) {
            const it = items[i], b = el('button', 'dock-slot' + (it ? '' : ' empty') + (it?.on ? ' on' : '') + (it?.off ? ' off' : ''));
            b.type = 'button'; b.dataset.slot = String(i);
            b.dataset.tooltip = it ? `${it.label}${it.off ? ' — ' + it.off : it.note ? ' — ' + it.note : ''}` : 'Empty — drag something here from the bag';
            b.append(el('span', 'dock-slot-key', String((i + 1) % 10)));
            if (it?.icon) b.append(drawn(it.icon, 'dock-icon'));
            else if (it) b.append(el('span', 'dock-slot-word', it.label.slice(0, 3)));
            if (it?.n != null) b.append(el('span', 'dock-n', String(it.n)));
            b.dataset.drop = 'slot:' + i;
            b.addEventListener('click', () => { if (it) { open = null; slots.use(i); fresh(); } });
            b.addEventListener('contextmenu', (e) => { e.preventDefault(); if (it) slots.menu?.(i, e); });
            if (it) carry(b, { picture: () => it.icon ?? it.label, drop: (zone, at) => {
                if (zone?.dataset.drop?.startsWith('slot:')) { const j = Number(zone.dataset.drop.slice(5)); if (j !== i) slots.swap(i, j); }
                else if (!at?.closest('#acts')) slots.clear(i);   // (let go off the bar: the square is emptied)
                fresh();
            } });
            squares.append(b);
        }
    }
    function fresh() {
        const st = status(), h = hand() ?? (st ? { icon: st.icon, name: st.name, note: st.note, away: st.open, label: 'Bag' } : null);
        chip.replaceChildren(); chip.classList.toggle('on', !!h);
        if (h) {
            const away = el('button', 'dock-away', h.label ?? 'Put away');
            away.type = 'button'; away.addEventListener('click', () => { h.away(); fresh(); });
            const said = el('div', 'dock-said');
            said.append(el('b', '', h.name), el('span', '', h.note ?? ''));
            if (st && st.name !== h.name) said.append(el('span', 'dock-warn', `${st.name} — ${st.note.split(' · ')[0].toLowerCase()}`));   // (how one is, under what one holds)
            chip.append(...(h.icon ? [drawn(h.icon, 'dock-icon')] : []), said, away);
        }
        chip.classList.toggle('warn', !!st && h?.name === st.name);
        for (const [id, b] of tabs) b.classList.toggle('warn', !!st && st.tab === id);
        for (const [id, b] of tabs) b.classList.toggle('on', id === open);
        drawSlots();
        const g = groups.find(x => x.id === open);
        tray.replaceChildren(); tray.classList.toggle('on', !!g);
        if (!g) return;
        const items = g.items();
        if (!items.length) tray.append(el('div', 'dock-none', g.none ?? 'Nothing.'));
        for (const it of items) {
            const b = el('button', 'dock-item' + (it.on ? ' on' : '') + (it.icon ? '' : ' plain'));
            b.type = 'button'; b.disabled = !!it.off; b.dataset.tooltip = it.off ?? it.note ?? it.label;
            if (it.icon) b.append(drawn(it.icon, 'dock-icon'));
            b.append(el('span', 'dock-label', it.label));
            if (it.note) b.append(el('span', 'dock-note', it.off ?? it.note));
            if (it.n != null) b.append(el('span', 'dock-n', String(it.n)));
            if (it.mark) b.append(el('span', 'dock-mark', it.mark));
            b.addEventListener('click', () => { open = null; it.run(); fresh(); });
            tray.append(b);
        }
    }
    function toggle(id) {
        const g = groups.find(x => x.id === id);
        if (!g) return;
        if (!g.items) { open = null; fresh(); g.run(); return; }
        open = open === id ? null : id;
        fresh();
    }
    const close = () => { if (!open) return false; open = null; fresh(); return true; };
    fresh();
    return { fresh, toggle, close, open: () => open };
}

// The pictures of the menus either side of the squares: line drawings, in the colour of the text.
const line = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const TAB_ICONS = {
    gestures: line('<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5"/><path d="M14 10.5V5.5a1.5 1.5 0 0 1 3 0V13"/><path d="M8 11.5 6.6 10a1.6 1.6 0 0 0-2.4 2.1L8 17a6 6 0 0 0 4.8 2.5H13a4 4 0 0 0 4-4V12"/>'),
    bag: line('<path d="M8 7V5.5a4 4 0 0 1 8 0V7"/><rect x="4.5" y="7" width="15" height="13.5" rx="2.5"/><path d="M8.5 13h7"/><path d="M8.5 13v2.5h7V13"/>'),
    map: line('<path d="M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20z"/><path d="M9 4v13.5"/><path d="M15 6.5V20"/>'),
    build: line('<path d="M12 3.5 20 8v8.5l-8 4.5-8-4.5V8z"/><path d="M4 8l8 4.5L20 8"/><path d="M12 12.5v8.5"/>'),
    home: line('<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 9.5V19h11V9.5"/><path d="M10.5 19v-5h3v5"/>'),
    say: line('<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-7L7.5 20v-3.500H5A1.5 1.5 0 0 1 3.500 15V7A1.5 1.5 0 0 1 5 5.500z"/><path d="M8 9.500h8"/><path d="M8 12.500h5"/>'),
    journal: line('<path d="M5.5 4.5h10a3 3 0 0 1 3 3v12h-10a3 3 0 0 1-3-3z"/><path d="M5.5 16.5a3 3 0 0 1 3-3h10"/><path d="M9.5 8h5"/>'),
};
