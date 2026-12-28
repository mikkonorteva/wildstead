// The sea chart: every island there is on one sheet, as it lies — chosen from by a click, and one is rowed there. A
// red mark is a fight, a blue one a puzzle, a violet one an adventure, a black one an adventure that is not for everybody, an orange one takes two; what one has done has a tick. (Mikko 26.12.2026: one fight or one puzzle to
// an island — so there are many, and a list of them in a menu would be long.)
//
// THE NORTH (act 2): the islands of it are on a sheet of their own, and nothing says that there is one before one has
// had the letter (trophies.js NORTH). (To see it at once, for whoever makes this: the chart open, and `north` typed; `admin`: complete.js.)
//
//   const sea = seaChart({ lands, here, done, go, north })
//       lands: isle.js LANDS (the home one first) · here(): the one one is on · done(mark) · go(land) · north: { open(): whether one has the second sheet, find(): it is come by }
//   sea.open() · sea.close() · sea.showing()
import { TROPHY_BY_MARK } from './trophies.js';

const PAPER = '#efe4c8', INK = '#3a3226', SEA = '#cfe0dc', SHOAL = [178, 211, 206], SAND = [232, 213, 160], GRASS = [150, 170, 104], WOOD = [104, 134, 84];
const COLD = { paper: '#dcdcd4', sea: '#bcc8cb' }, WATERS = { x0: -1690, x1: 1690, z0: -2300, z1: -1100 };   // (the second sheet: another paper, and all of its sea, however few islands are on it)
const LARGER = 2.6;   // (the islands are drawn so much larger than the sea between them)
const FIGHT = '<svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13M2.5 10.5l3 3M13.5 10.5l-3 3" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>';
const PUZZLE = '<svg viewBox="0 0 16 16"><path d="M5.2 6a2.8 2.8 0 1 1 4.1 2.5c-.9.5-1.3 1-1.3 1.9M8 13v.1" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>';
const STORY = '<svg viewBox="0 0 16 16"><path d="M2.6 3h10.8v7.4H8.2L5 13.4v-3H2.6z" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" fill="none"/></svg>';
const TWO = '<svg viewBox="0 0 16 16" fill="#fff"><circle cx="5" cy="5" r="2.3"/><circle cx="11" cy="5" r="2.3"/><path d="M1.4 13a3.6 3.6 0 0 1 7.2 0zM9.4 13a5 5 0 0 0-1-3.2A3.6 3.6 0 0 1 14.6 13z"/></svg>', MARKS = { fight: FIGHT, puzzle: PUZZLE, story: STORY, two: TWO }, SAID = { fight: 'a fight', puzzle: 'a puzzle', story: 'an adventure', two: 'for two' };
const PAW = '<svg viewBox="0 0 30 30" width="27" height="27" fill="#804427" style="position:absolute;top:8%;right:5%;transform:rotate(21deg)" aria-hidden="true"><ellipse cx="5" cy="12" rx="3" ry="4"/><ellipse cx="11" cy="6" rx="3" ry="4"/><ellipse cx="19" cy="6" rx="3" ry="4"/><ellipse cx="25" cy="12" rx="3" ry="4"/><path d="M5 22Q15 4 25 22Q26 29 18 26Q15 25 12 26Q4 29 5 22"/></svg>';
const DONE = '<svg viewBox="0 0 16 16"><path d="M3 8.5l3.4 3.4L13 4.8" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';

// One island as a small picture, a pixel to a metre.
function picture(l) {
    const c = Object.assign(document.createElement('canvas'), { width: l.wide, height: l.deep }), g = c.getContext('2d'), img = g.createImageData(l.wide, l.deep);
    for (let j = 0; j < l.deep; j++) for (let i = 0; i < l.wide; i++) {
        const k = j * l.wide + i, f = l.S[j * (l.wide + 1) + i] / 4, tint = f > 0 ? (l.K[k] === 1 ? SAND : l.W[k] > 30 ? WOOD : GRASS) : SHOAL;
        img.data.set([...tint, f > 0 ? 255 : f > -7 ? 210 * (1 + f / 7) : 0], k * 4);
    }
    g.putImageData(img, 0, 0);
    return c;
}
export function seaChart({ lands, here, done, go, paw = () => null, north = { open: () => false, find() {} }, admin = () => {} }) {
    const style = document.createElement('style');
    style.textContent = `
#seachart { padding: 12px 14px 14px; gap: 8px; width: fit-content; max-width: calc(100vw - 16px); max-height: calc(100vh - 16px); }
#seachart header { display: flex; align-items: baseline; gap: 18px; flex-wrap: wrap; } #seachart header b { font: 700 18px var(--serif); letter-spacing: 0.22em; color: var(--gold); }
#seachart header span { display: inline-flex; align-items: center; gap: 6px; font: 13px var(--read); color: var(--text); } #seachart header button { margin-left: auto; min-height: 34px; }
#seachart .dot { display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; flex: none; } #seachart .dot svg { width: 13px; height: 13px; }
#seachart .fight { background: #b23a2a; } #seachart .puzzle { background: #2f6f9f; } #seachart .story { background: #7a4f9f; } #seachart .two { background: #c0702a; } #seachart .dark { background: #1f1a26; box-shadow: 0 0 0 1.5px #8d7a9f; } #seachart .done { background: #3f8a4a; }
#seachart .sheets { display: inline-flex; gap: 6px; } #seachart .sheets[hidden] { display: none; } #seachart .sheets button { margin: 0; } #seachart .sheets button[aria-pressed="true"] { background: var(--gold); color: #16130c; }
#seachart .scroll { overflow: auto; } #seachart .scroll { flex: 0 1 auto; } #seachart .sheet { position: relative; width: clamp(960px, min(calc(100vw - 60px), calc((100vh - 100px) * 1.62)), 1560px); aspect-ratio: 1.62; } #seachart canvas { position: absolute; inset: 0; width: 100%; height: 100%; } #seachart canvas[hidden] { display: none; }
#seachart .sheet button { position: absolute; transform: translate(-50%, -50%); width: 11.8%; min-height: 0; padding: 0; box-sizing: content-box; border: 1.5px solid transparent; background: none; box-shadow: none; color: ${INK}; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; letter-spacing: 0; text-transform: none; cursor: pointer; }
#seachart .sheet button:hover:not(:disabled), #seachart .sheet button:focus-visible { border-color: ${INK}; border-radius: 8px; background: rgba(255, 255, 255, 0.28); color: ${INK}; box-shadow: none; }
#seachart .sheet button:disabled { opacity: 1; cursor: default; }
#seachart .sheet button span { display: inline-flex; align-items: center; gap: 5px; padding: 1px 6px 1px 2px; border-radius: 11px; background: rgba(239, 228, 200, 0.9); font: 700 14px var(--serif); white-space: nowrap; }
#seachart .sheet button em { font: 600 11px var(--read); color: #a0382a; background: rgba(239, 228, 200, 0.9); padding: 0 6px; border-radius: 8px; }`;
    document.head.append(style);
    const card = Object.assign(document.createElement('div'), { id: 'seachart', className: 'card' }); card.dataset.mode = 'wide';
    const dot = (kind, mark) => `<i class="dot ${kind}">${mark}</i>`;
    card.innerHTML = `<header><b>SEA CHART</b><div class="sheets" hidden><button type="button" aria-pressed="true">Home waters</button><button type="button" aria-pressed="false">The north</button></div><span>${dot('fight', FIGHT)}a fight</span><span>${dot('puzzle', PUZZLE)}a puzzle</span><span>${dot('story', STORY)}an adventure</span><span>${dot('dark', STORY)}a dark one</span><span>${dot('two', TWO)}for two</span><span>${dot('done', DONE)}done</span><button type="button" class="shut">Close</button></header><div class="scroll"><div class="sheet"><canvas width="2000" height="1235"></canvas><canvas width="2000" height="1235" hidden></canvas></div></div>`;
    document.body.append(card);
    const sheet = card.querySelector('.sheet'), W = 2000, D = 1235, mid = (l) => [l.x0 + l.wide / 2, l.z0 + l.deep / 2];
    const sheets = [...card.querySelectorAll('canvas')].map((canvas, n) => {
        const list = lands.filter(l => !!l.north === !!n), all = list.map(mid);
        return { canvas, list, cold: !!n, drawn: false, lo: n ? [WATERS.x0, WATERS.z0] : [0, 1].map(i => Math.min(...all.map(p => p[i]))), hi: n ? [WATERS.x1, WATERS.z1] : [0, 1].map(i => Math.max(...all.map(p => p[i]))) };
    });
    let on = sheets[0];
    // (where it lies, a little off the true: a hand drew it)
    const spot = (l, i, { lo, hi } = on) => { const [x, z] = mid(l), u = i ? Math.sin(i * 7.3) * 0.012 : 0, v = i ? Math.cos(i * 4.1) * 0.018 : 0; return [0.07 + (x - lo[0]) / (hi[0] - lo[0]) * 0.86 + u, 0.108 + (z - lo[1]) / (hi[1] - lo[1]) * 0.752 + v]; };
    const large = (l) => W / 3260 * LARGER * (l.id === 'home' || l.set === 'adventure' ? 0.62 : 1);   // pixels of the picture to a metre
    function draw(q) {
        const g = q.canvas.getContext('2d');
        g.fillStyle = q.cold ? COLD.paper : PAPER; g.fillRect(0, 0, W, D); g.fillStyle = q.cold ? COLD.sea : SEA; g.fillRect(16, 16, W - 32, D - 32); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(16, 16, W - 32, D - 32);
        g.lineWidth = 1; g.strokeStyle = 'rgba(58, 50, 38, 0.16)'; g.beginPath(); for (let i = 1; i < 10; i++) { g.moveTo(16 + (W - 32) * i / 10, 16); g.lineTo(16 + (W - 32) * i / 10, D - 16); } for (let j = 1; j < 7; j++) { g.moveTo(16, 16 + (D - 32) * j / 7); g.lineTo(W - 16, 16 + (D - 32) * j / 7); } g.stroke();
        q.list.forEach((l, i) => { const [u, v] = spot(l, i, q), k = large(l); g.drawImage(picture(l), u * W - l.wide * k / 2, v * D - l.deep * k / 2, l.wide * k, l.deep * k); });
        // which way is north
        g.save(); g.translate(1850, 1105); g.fillStyle = INK; g.beginPath(); g.moveTo(0, -44); g.lineTo(10, 0); g.lineTo(0, 44); g.lineTo(-10, 0); g.fill(); g.beginPath(); g.moveTo(-28, 0); g.lineTo(0, -7); g.lineTo(28, 0); g.lineTo(0, 7); g.fill(); g.font = '700 26px Georgia, serif'; g.textAlign = 'center'; g.fillText('N', 0, -50); g.restore();
        if (q.cold) { g.save(); g.fillStyle = 'rgba(58, 50, 38, 0.62)'; g.font = 'italic 600 30px Georgia, serif'; g.textAlign = 'center'; g.fillText('The rest of this sheet will be drawn when you are ready for it.', W / 2, 78); g.restore(); }
    }
    function fresh() {
        if (!north.open()) on = sheets[0]; tabs.hidden = !north.open(); tabs.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-pressed', String(sheets[n] === on)));
        if (!on.drawn) { draw(on); on.drawn = true; } for (const q of sheets) q.canvas.hidden = q !== on;
        for (const b of [...sheet.querySelectorAll('button')]) b.remove();
        on.list.forEach((l, i) => {
            const b = Object.assign(document.createElement('button'), { type: 'button' }), [u, v] = spot(l, i), at = here() === l, did = l.mark && done(l.mark);
            b.style.left = `${u * 100}%`; b.style.top = `calc(${v * 100}% + 9px)`; b.style.height = `calc(${(l.deep - 34) * large(l) / D * 100}% + 18px)`; b.dataset.land = l.id; b.disabled = at;
            b.innerHTML = `${at ? '<em>You are here</em>' : ''}<span>${l.kind ? dot(did ? 'done' : l.dark ? 'dark' : l.kind, did ? DONE : MARKS[l.kind]) : ''}${l.kind ? '' : '&nbsp;'}${l.name}</span>`;
            const picked = l.mark && !did && l.mark === paw();
            if (picked) b.insertAdjacentHTML('beforeend', PAW);
            const trophy = TROPHY_BY_MARK.get(l.mark);
            if (trophy) b.title = did ? 'Collected · ' + trophy.name : 'A trophy for your home';
            b.setAttribute('aria-label', `${l.name}${l.kind ? `, ${SAID[l.kind]}` : ''}${l.dark ? ', a dark one' : ''}${did ? ', done' : ''}${at ? ', you are here' : ''}${picked ? ', your pet’s pick' : ''}`);
            b.addEventListener('click', () => { close(); go(l); });
            sheet.append(b);
        });
    }
    const showing = () => card.classList.contains('open'), close = () => { card.classList.remove('open'); document.body.classList.remove('at-chart'); };
    const tabs = card.querySelector('.sheets'); tabs.querySelectorAll('button').forEach((b, n) => b.addEventListener('click', () => { on = sheets[n]; fresh(); }));
    let typed = '';
    function open() { if (document.pointerLockElement) document.exitPointerLock(); typed = ''; on = sheets[here()?.north ? 1 : 0]; fresh(); card.classList.add('open'); document.body.classList.add('at-chart'); const s = card.querySelector('.scroll'), b = sheet.querySelector('button:disabled'); if (b) { s.scrollLeft = b.offsetLeft - s.clientWidth / 2; s.scrollTop = b.offsetTop - s.clientHeight / 2; } }   // (a small screen: where one is, first)
    card.querySelector('header .shut').addEventListener('click', close);
    addEventListener('keydown', (e) => { if (!showing()) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); return; } if (!/^[a-z]$/i.test(e.key) || e.ctrlKey || e.metaKey) return; e.stopImmediatePropagation(); typed = (typed + e.key.toLowerCase()).slice(-5); if (typed === 'admin') { typed = ''; admin(); } if (!north.open()) { if (typed === 'north') Promise.resolve(north.find()).then(() => { if (showing()) { on = sheets[1]; fresh(); } }); } }, true);
    addEventListener('pointerdown', (e) => { if (showing() && !card.contains(e.target)) { e.stopImmediatePropagation(); close(); } }, true);
    return { open, close, showing };
}
