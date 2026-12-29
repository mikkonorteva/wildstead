// The panel of an adventure island: the verbs, the sentence they make, and what one has on one — in place of the bar
// at the bottom; while one talks with somebody, what one can say. (The old way: a verb, then a thing, then another.)
//
//   const panel = verbPanel({ verbs, verb(v), item(id, second), say(id), over(id), cells?, tools? })
//       cells: how many squares, or () → how many (16: two rows of small ones; what does not fit is behind the last of them) · tools: [[label, svg, run, 'left' | 'right']…] beside the sentence
//   panel.show(on) · panel.sentence(text, live) · panel.held(verb, by): the verb pressed in · panel.items([[id, name, svg?, { n, on, key }?]…], chosen)
//   panel.talk([[id, text]…] | null) · panel.el · showPurse(n): the coins one has, at the right of every panel (character.js tells it)
const I = (body) => `<svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
const ICONS = {
    ticket: I('<path d="M7 15h34v6a3.5 3.5 0 0 0 0 7v6H7v-6a3.5 3.5 0 0 0 0-7z" fill="#f2dca4"/><path d="M31 15v19" stroke="#b08d4a" stroke-width="1.6" stroke-dasharray="3 2.4"/>'),
    coat: I('<path d="M17 7l7 5 7-5 9 6-3 11-4-2v19H15V22l-4 2-3-11z" fill="#a8485a"/><path d="M24 12v29" stroke="#6b2632" stroke-width="1.8"/><path d="M17 7l7 9 7-9" stroke="#6b2632" stroke-width="2" fill="none"/>'),
    button: I('<circle cx="24" cy="24" r="14" fill="#d9a441"/><circle cx="24" cy="24" r="10.5" fill="#f0c564"/><path d="M24 17v14M19 27c1 3 9 3 10 0M21 20h6" stroke="#8a6320" stroke-width="2" fill="none" stroke-linecap="round"/>'),
    umbrella: I('<path d="M6 24C8 13 16 8 24 8s16 5 18 16c-3-3-7-3-9 0-3-3-6-3-9 0-3-3-6-3-9 0-2-3-6-3-9 0z" fill="#7d8fb5"/><path d="M24 24v13a4.5 4.5 0 0 1-9 0" stroke="#c98f4e" stroke-width="3" fill="none" stroke-linecap="round"/>'),
    letter: I('<rect x="7" y="13" width="34" height="23" rx="1.5" fill="#f5eedb"/><path d="M7 14l17 13 17-13" stroke="#b9a77c" stroke-width="2" fill="none"/><circle cx="24" cy="27" r="3.6" fill="#c2402c"/>'),
    token: I('<circle cx="24" cy="24" r="14" fill="#e07a3a"/><circle cx="24" cy="24" r="10" fill="none" stroke="#fbe3c6" stroke-width="2"/><path d="M24 18v12M18 24h12" stroke="#fbe3c6" stroke-width="2.6"/>'),
    photo: I('<rect x="11" y="7" width="26" height="34" fill="#f7f3e8"/><rect x="14" y="10" width="20" height="22" fill="#4f5f7c"/><rect x="16" y="20" width="16" height="10" fill="#8fa6c8"/><circle cx="24" cy="18" r="3.8" fill="#efc9a4"/>'),
    form: I('<rect x="11" y="6" width="26" height="36" fill="#eef1e6"/><path d="M15 13h18M15 18h18M15 23h12" stroke="#7d8a86" stroke-width="1.8"/><path d="M15 34h18" stroke="#c2402c" stroke-width="1.6"/>'),
    signed: I('<rect x="11" y="6" width="26" height="36" fill="#eef1e6"/><path d="M15 13h18M15 18h18M15 23h12" stroke="#7d8a86" stroke-width="1.8"/><path d="M15 36h18" stroke="#c2402c" stroke-width="1.6"/><path d="M16 34c3-7 5-6 5-2s4-4 5-3 1 4 6-1" stroke="#23427a" stroke-width="2" fill="none" stroke-linecap="round"/>'),
};
// What is in one's purse, in every panel there is (and while one talks: a shop is a talk). n: null — nobody yet.
const COIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#d9a441"/><circle cx="12" cy="12" r="6.4" fill="#f0c564"/><path d="M12 8.6v6.8" stroke="#8a6320" stroke-width="2.2" stroke-linecap="round"/></svg>';
let purse = null; const purses = new Set();
const paintPurse = (el) => { el.hidden = purse == null; el.lastChild.textContent = purse ?? ''; el.setAttribute('aria-label', `${purse} ${purse === 1 ? 'coin' : 'coins'}`); el.title = purse === 1 ? 'Coin' : 'Coins'; };
export function showPurse(n) { if (n === purse) return; const was = purse; purse = n; for (const el of purses) { paintPurse(el); if (was != null && n != null) el.animate?.([{ color: n > was ? '#ffe08a' : '#ff9a7a' }, {}], { duration: 1400, easing: 'ease-in' }); } }
export function verbPanel({ verbs, verb, item, say, over = () => {}, cells = 8, tools = [] }) {
    const style = document.createElement('style');
    style.textContent = `
.adv-panel { position: fixed; left: 50%; bottom: 14px; transform: translateX(-50%); z-index: 33; box-sizing: border-box; width: min(860px, calc(100vw - 24px)); display: none; padding: 9px 14px 12px; background: #14121c; border: 2px solid #4a3c66; border-radius: 10px; box-shadow: 0 8px 30px rgba(0, 0, 0, 0.55); }
body.adventure .adv-panel.on { display: block; } body.adventure #bar, body.adventure #house, body.adventure #quest { display: none; } body.adventure.fighting .adv-panel { display: none; }
.adv-panel .adv-sentence { min-height: 25px; margin-bottom: 8px; text-align: center; font: 700 18px/25px var(--read); color: #a9b8d8; } .adv-panel .adv-sentence.live { color: #fff; }
.adv-panel .adv-rows { display: grid; grid-template-columns: minmax(300px, 5fr) 6fr; gap: 14px; }
.adv-panel .adv-verbs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; } .adv-panel .adv-bag { display: grid; grid-template-columns: repeat(8, 1fr); gap: 5px; align-content: stretch; }
.adv-panel button { min-height: 0; padding: 0; margin: 0; border: 1px solid transparent; border-radius: 6px; background: none; box-shadow: none; cursor: pointer; letter-spacing: 0; text-transform: none; }
.adv-panel .adv-verbs button { height: 38px; color: #c79bf0; font: 700 18px var(--read); } .adv-panel .adv-verbs button:hover, .adv-panel .adv-verbs button.by { color: #ffe08a; } .adv-panel .adv-verbs button.held { color: #ffe08a; background: #33284a; border-color: #ffe08a; }
.adv-panel .adv-bag button, .adv-panel .adv-bag i { display: grid; place-items: center; min-width: 0; height: 81px; background: #211c2e; border: 1px solid #3b3152; border-radius: 6px; } .adv-panel .adv-bag svg { width: min(46px, 90%); height: 46px; } .adv-panel .adv-bag button:hover { border-color: #ffe08a; background: #2c2440; } .adv-panel .adv-bag button.held { border-color: #ffe08a; background: #43345f; }
.adv-panel .adv-bag.small button, .adv-panel .adv-bag.small i { position: relative; height: 38px; } .adv-panel .adv-bag.small svg { width: 28px; height: 28px; } .adv-panel .adv-bag button.ready { border-color: #ffc24a; box-shadow: inset 0 0 0 1px #ffc24a; }
.adv-panel .adv-bag b { position: absolute; right: 3px; bottom: 1px; font: 700 10.5px/12px var(--mono); color: #fff; text-shadow: 0 1px 2px #000, 0 0 3px #000; } .adv-panel .adv-bag em { position: absolute; left: 3px; top: 1px; font: 600 9px/11px var(--mono); font-style: normal; color: #8d7fae; } .adv-panel .adv-bag .more { color: #c79bf0; font: 700 17px var(--read); }
.adv-panel .adv-tools { position: absolute; top: 6px; display: flex; gap: 5px; } .adv-panel .adv-tools.left { left: 14px; } .adv-panel .adv-tools.right { right: 14px; }
.adv-panel .adv-tools button { display: flex; align-items: center; gap: 5px; height: 30px; padding: 0 9px 0 7px; color: #a99bc4; font: 600 13px var(--read); background: #1d1928; border-color: #3b3152; } .adv-panel .adv-tools button:hover { color: #ffe08a; border-color: #ffe08a; } .adv-panel .adv-tools svg { width: 18px; height: 18px; }
.adv-panel.talking .adv-tools button { display: none; } .adv-panel .adv-coins { display: flex; align-items: center; gap: 5px; height: 30px; padding: 0 4px; color: #d8cdea; font: 700 14px var(--mono); } .adv-panel .adv-coins[hidden] { display: none; } .adv-panel .adv-coins svg { width: 17px; height: 17px; }
.adv-panel .adv-sentence { margin: 0 80px 8px; } .adv-panel .adv-talk { padding-right: 76px; } .adv-panel.tooled .adv-sentence { margin: 0 190px 8px; min-height: 28px; line-height: 28px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.adv-panel .adv-talk { display: grid; gap: 1px; min-height: 81px; align-content: center; } .adv-panel .adv-talk button { padding: 5px 10px; color: #c79bf0; font: 600 16.5px/21px var(--read); text-align: left; } .adv-panel .adv-talk button.asked { color: #7d6d94; } .adv-panel .adv-talk button:hover { color: #ffe08a; background: #251f35; }
@media (max-width: 760px) { .adv-panel.tooled .adv-sentence { margin: 0 100px 8px; font-size: 15px; } .adv-panel .adv-coins { gap: 3px; padding: 0 2px; font-size: 13px; } .adv-panel .adv-tools button span { display: none; } .adv-panel .adv-tools button { padding: 0 6px; } .adv-panel .adv-rows { grid-template-columns: 1fr; gap: 8px; } .adv-panel .adv-bag:not(.small) button, .adv-panel .adv-bag:not(.small) i { height: 42px; } .adv-panel .adv-bag:not(.small) svg { height: 34px; } .adv-panel .adv-verbs button { height: 32px; font-size: 16px; } }
@media (max-height: 480px) {
    .adv-panel { bottom: 6px; padding: 5px 12px 7px; } .adv-panel .adv-tools { top: 4px; } .adv-panel .adv-tools button, .adv-panel .adv-coins { height: 26px; } .adv-panel.tooled .adv-sentence { min-height: 26px; line-height: 26px; margin-bottom: 4px; font-size: 16px; }
    .adv-panel .adv-verbs button, .adv-panel .adv-bag.small button, .adv-panel .adv-bag.small i { height: 32px; } .adv-panel .adv-bag:not(.small) button, .adv-panel .adv-bag:not(.small) i { height: 69px; } .adv-panel .adv-bag.small svg { width: 25px; height: 25px; }
}`;
    document.head.append(style);
    const el = Object.assign(document.createElement('div'), { className: 'adv-panel' }), line = Object.assign(document.createElement('div'), { className: 'adv-sentence' }), rows = Object.assign(document.createElement('div'), { className: 'adv-rows' });
    const words = Object.assign(document.createElement('div'), { className: 'adv-verbs' }), pockets = Object.assign(document.createElement('div'), { className: 'adv-bag' }), talk = Object.assign(document.createElement('div'), { className: 'adv-talk' });
    rows.append(words, pockets); el.append(line, rows, talk); document.body.append(el); talk.hidden = true; talk.style.display = 'none';
    const buttons = new Map(verbs.map(v => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: v }); b.addEventListener('click', () => verb(v)); words.append(b); return [v, b]; }));
    const squares = () => (typeof cells === 'function' ? cells() : cells); pockets.classList.toggle('small', squares !== cells && typeof cells === 'function' || cells > 8); el.classList.toggle('tooled', tools.length > 0);
    for (const side of ['left', 'right']) { const row = Object.assign(document.createElement('div'), { className: 'adv-tools ' + side }); for (const [label, svg, run, where = 'right'] of tools) if (where === side) { const b = Object.assign(document.createElement('button'), { type: 'button', innerHTML: `${svg}<span>${label}</span>` }); b.setAttribute('aria-label', label); b.addEventListener('click', (e) => { e.stopPropagation(); run(); }); row.append(b); } if (side === 'right') { const c = Object.assign(document.createElement('div'), { className: 'adv-coins', innerHTML: `${COIN}<span></span>` }); c.setAttribute('role', 'img'); purses.add(c); paintPurse(c); row.prepend(c); } if (row.children.length) el.append(row); }
    let had = '', page = 0, last = [], picked = null;
    return {
        el,
        show(on) { el.classList.toggle('on', on); document.body.classList.toggle('adventure', !!document.querySelector('.adv-panel.on')); },
        sentence(text, live = false) { if (line.textContent !== text) line.textContent = text; line.classList.toggle('live', live); },
        held(v, by = null) { for (const [k, b] of buttons) { b.classList.toggle('held', k === v); b.classList.toggle('by', !v && k === by); } },
        items(list, chosen = null) {
            last = list; picked = chosen; const all = squares(), many = list.length > all, room = many ? all - 1 : all, pages = Math.ceil(list.length / room) || 1; page %= pages; const shown = list.slice(page * room, (page + 1) * room);
            const now = JSON.stringify([shown, many, all]);   // (made anew only when what one has is another: a button made anew under the pointer loses its click)
            if (now !== had) {
                had = now; over(null, true);
                pockets.replaceChildren(...shown.map(([id, name, icon, more]) => { const b = Object.assign(document.createElement('button'), { type: 'button', innerHTML: (icon ?? '').startsWith('<svg') ? icon : (icon ?? '').startsWith('<') ? I(icon) : ICONS[icon ?? id] }); if (more?.n != null) b.append(Object.assign(document.createElement('b'), { textContent: more.n })); if (more?.key) b.append(Object.assign(document.createElement('em'), { textContent: more.key })); b.classList.toggle('ready', !!more?.on); b.setAttribute('aria-label', name); b.dataset.item = id;
                    b.addEventListener('click', () => item(id, false)); b.addEventListener('contextmenu', (e) => { e.preventDefault(); item(id, true); }); b.addEventListener('pointerenter', () => over(id)); b.addEventListener('pointerleave', () => over(null)); return b; }), ...Array.from({ length: Math.max(0, room - shown.length) }, () => document.createElement('i')));
                if (many) { const b = Object.assign(document.createElement('button'), { type: 'button', className: 'more', textContent: `${page + 1}/${pages}` }); b.setAttribute('aria-label', 'More of what is in the bag'); b.addEventListener('click', () => { page++; this.items(last, picked); }); pockets.append(b); }
            }
            for (const b of pockets.querySelectorAll('button')) b.classList.toggle('held', b.dataset.item === chosen);
        },
        talk(list, asked = null) {   // (asked: what one has said already — paler)
            const on = !!list; rows.style.display = on ? 'none' : ''; talk.style.display = on ? '' : 'none'; line.style.display = on ? 'none' : ''; el.classList.toggle('talking', on); if (!on) return;
            line.textContent = '';
            talk.replaceChildren(...list.map(([id, text]) => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text }); b.classList.toggle('asked', !!asked?.has(id)); b.addEventListener('click', () => say(id)); return b; }));
        },
    };
}
