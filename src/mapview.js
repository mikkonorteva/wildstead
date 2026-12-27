// The map (chart.js says what of the country one has seen): a card over the village, the country drawn flat on it —
// its heights in bands, its woods, its waters, the paths and the villages' walls, the old bridges — and over all one
// has not yet seen, the dark. The ruins one has come on are marked; one is the bright arrow.
// Drag to move it, the wheel to come nearer; M or Escape puts it away.
// And always, in the corner (Mikko 30.11.2026: "minimap pitäisi ainakin aina olla näkyvissä, niin näkee missä ei ole
// oltu vielä"): the same country round where one is, north up, the dark where one has not been — a tap opens the map.
// The stairs down (the vaults, the Deep: marks) are on both once one has come on them; filled once done.
//
//   const map = mapView({ eco, grid, villages, paths, sites, bridges, kinds, chart, me, marks })
//       grid: eco.js ecoMap (where the woods are); sites: ruins.js; kinds: RUINS; chart(): → { bits, found }; me(): → { at: [x, z], yaw } | null
//       marks(): → [{ at: [x, z], name, seen, done, hint: [x, z] | null }] — the stairs down (seen: one has come on it — been near enough to see the stair)
//   map.toggle() / map.close() → whether it was open / map.showing() / map.fresh()
//   map.mini(show) — each frame or so: the corner one drawn (or put away: down a stair, in a fight)
import { WILD } from './eco.js';
import { POND } from './village.js';
import { shoreFar } from './water.js';
import { CELL, WIDE, DEEP, seenCell, seenAt, areaOf } from './chart.js';

const DARK = '#05080d', AMBER = '#ffc24a', CYAN = '#4de2ff';
const hex = (n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
const LOW = hex(0x1c3f37), HIGH = hex(0x6f8a5c), WOOD = hex(0x0f2b24), WOOD_HIGH = hex(0x33543a), ROCK = hex(0x7b8187), WATER = hex(0x2a8fb8), WATER_DEEP = hex(0x1b6690), SAND = hex(0x8a8054);

//   finds(): → [{ at: [x, z], name, mine, by, gear }] — what one has come on and marked (rare growing things, the wheels), and what others share
//   share: { on() → bool, set(bool) } — whether one's own finds are shown to the others
export function mapView({ eco, grid, villages, paths, sites, bridges, kinds, chart, me, marks = () => [], finds = () => [], share = null, home = null }) {   // home(): one's own door, at once — from the map (Mikko 1.12.2026: not a button one presses by mistake)
    const card = document.createElement('div');
    card.id = 'chart'; card.className = 'card'; card.dataset.mode = 'wide'; card.style.overflow = 'hidden';
    card.innerHTML = '<div style="display:flex;align-items:baseline;gap:14px"><b style="font:700 18px var(--serif);letter-spacing:0.22em;color:var(--gold)">MAP</b><span id="chart-told" style="font:12px var(--mono);color:var(--dim);letter-spacing:0.06em"></span><span style="flex:1"></span><button type="button" id="chart-home" style="min-height:32px;padding:0 10px;font:600 11px var(--mono);letter-spacing:0.06em">GO HOME (H)</button><button type="button" id="chart-share" style="min-height:32px;padding:0 10px;font:600 11px var(--mono);letter-spacing:0.06em"></button><span style="font:11px var(--mono);color:var(--dim)">DRAG · WHEEL · M</span></div><canvas style="width:100%;height:min(68vh,640px);display:block;background:' + DARK + ';border:1px solid var(--edge2);box-sizing:border-box;cursor:grab;touch-action:none"></canvas>';
    document.body.appendChild(card);
    const canvas = card.querySelector('canvas'), told = card.querySelector('#chart-told'), ctx = canvas.getContext('2d');
    const shareButton = card.querySelector('#chart-share');
    const sayShare = () => { shareButton.hidden = !share; if (share) shareButton.textContent = share.on() ? 'FINDS: SHARED' : 'FINDS: MINE ONLY'; };
    shareButton.addEventListener('click', async () => { if (!share) return; try { await share.set(!share.on()); } catch { /* (not kept: it says so elsewhere) */ } sayShare(); });
    sayShare();
    const homeButton = card.querySelector('#chart-home'); homeButton.hidden = !home; homeButton.addEventListener('click', () => home?.());
    let base = null, fog = null, fogOf = -1, scale = 1.1, centre = [0, 0], open = false, timer = null;

    // The country, drawn once: a square of the picture to every `step` metres.
    function drawBase() {
        const { w, h, step, data, coast } = grid, pic = document.createElement('canvas');
        pic.width = w; pic.height = h;
        const g = pic.getContext('2d'), img = g.createImageData(w, h), high = new Float32Array(w * h);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!coast || coast[j * w + i]) high[j * w + i] = eco.groundAt(WILD.x0 + (i + 0.5) * step, WILD.z0 + (j + 0.5) * step);
        const band = (v) => Math.floor(Math.max(0, v) / 4);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
            const k = j * w + i, x = WILD.x0 + (i + 0.5) * step, z = WILD.z0 + (j + 0.5) * step, y = high[k], b = band(y), far = coast && !coast[k] ? -31 : shoreFar(x, z);
            const pond = Math.hypot((x - POND.at[0]) / POND.rx, (z - POND.at[1]) / POND.rz) < 1;
            let c;
            if (far < 0 || pond) c = far < -5 ? WATER_DEEP : WATER;
            else if (far < 2.5) c = SAND;
            else if (y > 66) c = ROCK;
            else { const t = Math.min(1, b / 9), wood = data[k * 4 + 2] > 128, a = wood ? WOOD : LOW, d = wood ? WOOD_HIGH : HIGH; c = [a[0] + (d[0] - a[0]) * t, a[1] + (d[1] - a[1]) * t, a[2] + (d[2] - a[2]) * t]; }
            // a line where the country steps up: its heights are read off the map
            const edge = far >= 0 && !pond && ((i + 1 < w && band(high[k + 1]) !== b) || (j + 1 < h && band(high[k + w]) !== b)) ? 0.72 : 1;
            img.data[k * 4] = c[0] * edge; img.data[k * 4 + 1] = c[1] * edge; img.data[k * 4 + 2] = c[2] * edge; img.data[k * 4 + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        return pic;
    }
    // The dark over what has not been seen: a square of it to every square of the chart.
    function drawFog(bits) {
        fog ??= Object.assign(document.createElement('canvas'), { width: WIDE, height: DEEP });
        const g = fog.getContext('2d'), img = g.createImageData(WIDE, DEEP);
        for (let j = 0; j < DEEP; j++) for (let i = 0; i < WIDE; i++) {
            const k = (j * WIDE + i) * 4, seen = seenCell(bits, i, j);
            // (the edge of what is known: a square not seen, beside one that is — a shade lighter, so that the dark has a rim)
            const rim = !seen && (seenCell(bits, i + 1, j) || seenCell(bits, i - 1, j) || seenCell(bits, i, j + 1) || seenCell(bits, i, j - 1));
            img.data[k] = rim ? 16 : 5; img.data[k + 1] = rim ? 38 : 8; img.data[k + 2] = rim ? 52 : 13; img.data[k + 3] = seen ? 0 : 255;
        }
        g.putImageData(img, 0, 0);
    }

    function paint() {
        if (!open) return;
        const ratio = Math.min(2, window.devicePixelRatio || 1), cw = Math.round(canvas.clientWidth * ratio), ch = Math.round(canvas.clientHeight * ratio);
        if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
        const area = country(ctx, cw, ch, centre, scale * ratio, ratio, true);
        const { found } = chart();
        told.textContent = `EXPLORED ${(area / 10000).toFixed(0)} HA · ${found.size} PLACE${found.size === 1 ? '' : 'S'} FOUND`;
    }
    // The country on a canvas: round `at`, s pixels a metre (names: the big map's labels) → how much of it has been seen, m²
    function country(ctx, cw, ch, at, s, ratio, names) {
        const { bits, found } = chart(), area = areaOf(bits);
        base ??= drawBase();
        if (fogOf !== area) { drawFog(bits); fogOf = area; }
        const px = (x) => cw / 2 + (x - at[0]) * s, pz = (z) => ch / 2 + (z - at[1]) * s, scale = s / ratio;
        ctx.fillStyle = DARK; ctx.fillRect(0, 0, cw, ch);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(base, px(WILD.x0), pz(WILD.z0), (WILD.x1 - WILD.x0) * s, (WILD.z1 - WILD.z0) * s);
        // what people made: the paths, the walls, the bridges
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.strokeStyle = '#d9b877'; ctx.lineWidth = Math.max(1.5 * ratio, 3 * s);
        for (const line of paths) { ctx.beginPath(); line.forEach((p, i) => (i ? ctx.lineTo(px(p[0]), pz(p[1])) : ctx.moveTo(px(p[0]), pz(p[1])))); ctx.stroke(); }
        for (const v of villages) {
            const o = v.wall.outline;
            ctx.beginPath(); o.forEach((p, i) => (i ? ctx.lineTo(px(p[0]), pz(p[1])) : ctx.moveTo(px(p[0]), pz(p[1])))); ctx.closePath();
            ctx.fillStyle = 'rgba(255, 194, 74, 0.16)'; ctx.fill(); ctx.strokeStyle = AMBER; ctx.lineWidth = Math.max(1.5 * ratio, 2 * s); ctx.stroke();
        }
        ctx.strokeStyle = '#e8edf2'; ctx.lineWidth = Math.max(2.5 * ratio, 5 * s); ctx.lineCap = 'butt';
        for (const b of bridges) { ctx.beginPath(); ctx.moveTo(px(b.at[0] - b.dir[0] * b.long / 2), pz(b.at[1] - b.dir[1] * b.long / 2)); ctx.lineTo(px(b.at[0] + b.dir[0] * b.long / 2), pz(b.at[1] + b.dir[1] * b.long / 2)); ctx.stroke(); }
        // the dark
        ctx.drawImage(fog, px(WILD.x0), pz(WILD.z0), WIDE * CELL * s, DEEP * CELL * s);
        // names, and what one has found
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const label = (text, x, y, color, size) => { ctx.font = `600 ${size * ratio}px Rajdhani, Bahnschrift, 'Segoe UI', sans-serif`; ctx.lineWidth = 3 * ratio; ctx.strokeStyle = 'rgba(5, 8, 13, 0.9)'; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y); };
        if (names) for (const v of villages) if (seenAt(bits, v.at[0], v.at[1])) label((v.name ?? 'HOME').toUpperCase(), px(v.at[0]), pz(v.at[1]), AMBER, 14);
        // the stairs down: a square with steps in it — gold once one has been to the bottom of it
        for (const m of marks()) {
            if (!m.seen) {   // (only heard of: a ring it lies somewhere in)
                if (!m.hint) continue;
                ctx.setLineDash([5 * ratio, 4 * ratio]); ctx.strokeStyle = AMBER; ctx.lineWidth = 1.4 * ratio;
                ctx.beginPath(); ctx.arc(px(m.hint[0]), pz(m.hint[1]), 32 * s, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
                if (names) label('?', px(m.hint[0]), pz(m.hint[1]), AMBER, 14);
                continue;
            }
            const x = px(m.at[0]), y = pz(m.at[1]), r = 6 * ratio;
            ctx.fillStyle = m.done ? AMBER : DARK; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
            ctx.strokeStyle = m.done ? DARK : AMBER; ctx.lineWidth = 1.6 * ratio; ctx.strokeRect(x - r, y - r, 2 * r, 2 * r);
            ctx.beginPath(); for (let i = 0; i < 3; i++) { const yy = y - r * 0.5 + i * r * 0.5; ctx.moveTo(x - r * 0.55 + i * r * 0.2, yy); ctx.lineTo(x + r * 0.55 - i * r * 0.2, yy); } ctx.stroke();
            if (names && scale > 0.9) label(m.name, x, y + 15 * ratio, AMBER, 11.5);
        }
        for (const site of sites) {
            if (!found.has(site.id)) continue;
            const x = px(site.at[0]), y = pz(site.at[1]), r = 5 * ratio;
            ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath();
            ctx.fillStyle = DARK; ctx.fill(); ctx.strokeStyle = CYAN; ctx.lineWidth = 1.6 * ratio; ctx.stroke();
            if (names && scale > 0.9) label(kinds[site.kind].name.replace(/^An? /, ''), x, y + 14 * ratio, '#b8f5ff', 11.5);
        }
        for (const f of finds()) {   // what one has come on, and marked: a leaf for what grows, a wheel for a wheel — the others' shared ones hollow
            const x = px(f.at[0]), y = pz(f.at[1]), r = (f.gear ? 6 : 4) * ratio, col = f.gear ? AMBER : '#8be39a';
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = f.mine ? col : DARK; ctx.fill(); ctx.strokeStyle = f.mine ? DARK : col; ctx.lineWidth = 1.5 * ratio; ctx.stroke();
            if (f.gear) { ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, Math.PI * 2); ctx.strokeStyle = f.mine ? DARK : col; ctx.stroke(); }
            if (names && scale > 1.4) label(f.mine ? f.name : `${f.name} · ${f.by}`, x, y + 12 * ratio, col, 10.5);
        }
        const m = me();
        if (m) {
            const x = px(m.at[0]), y = pz(m.at[1]), d = [-Math.sin(m.yaw), -Math.cos(m.yaw)], r = 9 * ratio;
            ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, Math.PI * 2); ctx.fillStyle = 'rgba(77, 226, 255, 0.16)'; ctx.fill();
            ctx.beginPath(); ctx.moveTo(x + d[0] * r, y + d[1] * r); ctx.lineTo(x - d[0] * r * 0.7 - d[1] * r * 0.62, y - d[1] * r * 0.7 + d[0] * r * 0.62); ctx.lineTo(x - d[0] * r * 0.3, y - d[1] * r * 0.3); ctx.lineTo(x - d[0] * r * 0.7 + d[1] * r * 0.62, y - d[1] * r * 0.7 - d[0] * r * 0.62); ctx.closePath();
            ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = DARK; ctx.lineWidth = 1.5 * ratio; ctx.stroke();
        }
        label('N', cw - (names ? 22 : 12) * ratio, (names ? 20 : 12) * ratio, '#7d91a3', names ? 13 : 11);
        return area;
    }

    // — the corner one: a tap on it opens the map —
    const mini = document.createElement('canvas'), mctx = mini.getContext('2d');
    mini.id = 'minimap'; mini.title = 'Map (M)'; mini.dataset.tooltip = 'The map — M';
    mini.addEventListener('click', () => view.toggle());
    document.body.appendChild(mini);
    let miniAt = 0;
    function drawMini(show) {
        mini.style.display = show && !open ? 'block' : 'none';
        if (!show || open) return;
        const now = performance.now(); if (now - miniAt < 200) return; miniAt = now;
        const ratio = Math.min(2, window.devicePixelRatio || 1), cw = Math.round(mini.clientWidth * ratio), ch = Math.round(mini.clientHeight * ratio);
        if (!cw) return;
        if (mini.width !== cw || mini.height !== ch) { mini.width = cw; mini.height = ch; }
        const m = me(); if (!m) return;
        country(mctx, cw, ch, m.at, 1.5 * ratio, ratio, false);
    }

    const hold = () => { centre = [Math.max(WILD.x0, Math.min(WILD.x1, centre[0])), Math.max(WILD.z0, Math.min(WILD.z1, centre[1]))]; };
    let drag = null;
    canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, c: [...centre] }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
    canvas.addEventListener('pointermove', (e) => { if (!drag) return; centre = [drag.c[0] - (e.clientX - drag.x) / scale, drag.c[1] - (e.clientY - drag.y) / scale]; hold(); paint(); });
    const drop = () => { drag = null; canvas.style.cursor = 'grab'; };
    canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
    canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const box = canvas.getBoundingClientRect(), mx = e.clientX - box.left - box.width / 2, mz = e.clientY - box.top - box.height / 2, at = [centre[0] + mx / scale, centre[1] + mz / scale];
        scale = Math.max(0.3, Math.min(5, scale * (e.deltaY < 0 ? 1.2 : 1 / 1.2)));
        centre = [at[0] - mx / scale, at[1] - mz / scale]; hold(); paint();
    }, { passive: false });

    const view = {
        showing: () => open,
        mini: drawMini,
        fresh: paint,
        close() { if (!open) return false; open = false; card.classList.remove('open'); clearInterval(timer); return true; },
        toggle() {
            if (view.close()) return;
            open = true; card.classList.add('open');
            const m = me(); if (m) centre = [m.at[0], m.at[1]];
            paint(); timer = setInterval(paint, 500);
        },
    };
    return view;
}
