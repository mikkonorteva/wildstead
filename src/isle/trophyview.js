import { kit, shade } from '../models/kit.js';
import { TROPHY_MODELS } from '../models/trophies.js';
import { TROPHIES, displayedIn, earned, postFor } from './trophies.js';

const el = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
const portraits = new Map();
// A small orthographic still of the real mesh. Depth-test both sides of the kit's faces.
// One raster per design, no extra WebGL context, lights or animation loop in the character sheet.
function portrait(t) {
    const n = 256, canvas = el('canvas', 'keepsake');
    canvas.width = canvas.height = n;
    canvas.setAttribute('aria-hidden', 'true');
    const g = canvas.getContext('2d');
    if (!g) return canvas;
    if (portraits.has(t.kind)) {
        g.drawImage(portraits.get(t.kind), 0, 0);
        return canvas;
    }
    const k = kit();
    TROPHY_MODELS[t.kind](k, 1);
    const { position: p, index, color } = k.meshes.solid;
    const pixels = g.createImageData(n, n), depth = new Float32Array(n * n).fill(-Infinity);
    const v = [];
    for (let i = 0; i < p.length; i += 3) {
        const x = p[i], y = p[i + 1] - 0.53, z = p[i + 2], d = 0.34 * x + 0.94 * z;
        v.push([128 + 199 * (0.94 * x - 0.34 * z), 124 - 199 * (0.955 * y - 0.296 * d), 199 * (0.296 * y + 0.955 * d)]);
    }
    for (let i = 0; i < index.length; i += 3) {
        const [x, y, z] = v[index[i]], b = v[index[i + 1]], c = v[index[i + 2]];
        const dx = b[0] - x, dy = b[1] - y, dz = b[2] - z, ex = c[0] - x, ey = c[1] - y, ez = c[2] - z;
        const nx = dy * ez - dz * ey, ny = dz * ex - dx * ez, nz = dx * ey - dy * ex;
        if (Math.abs(nz) < 0.001) continue;
        const sun = Math.sign(nz) * (-0.48 * nx - 0.72 * ny + 0.5 * nz) / Math.hypot(nx, ny, nz);
        const col = shade(color[index[i]], 0.68 + 0.58 * Math.max(0, sun));
        const right = Math.min(n - 1, Math.max(x, b[0], c[0])), bottom = Math.min(n - 1, Math.max(y, b[1], c[1]));
        for (let j = Math.max(0, Math.ceil(Math.min(y, b[1], c[1]))); j <= bottom; j++) {
            for (let l = Math.max(0, Math.ceil(Math.min(x, b[0], c[0]))); l <= right; l++) {
                const u = ((l - x) * ey - (j - y) * ex) / nz, w = ((j - y) * dx - (l - x) * dy) / nz;
                if (u < 0 || w < 0 || u + w > 1) continue;
                const d = z + u * dz + w * ez, a = j * n + l;
                if (d <= depth[a]) continue;
                depth[a] = d;
                pixels.data.set([col >> 16, (col >> 8) & 255, col & 255, 255], 4 * a);
            }
        }
    }
    g.putImageData(pixels, 0, 0);
    portraits.set(t.kind, canvas);
    return canvas;
}

const serial = (n) => String(n).padStart(2, '0');
export function trophyDisplay({ marks, rooms, choice, select, place, recall }) {
    const won = earned(marks), letters = postFor(won.length);
    const book = el('div', 'trophy-book'), grid = el('div', 'trophy-grid'), detail = el('div', 'trophy-detail');
    book.append(grid, detail);
    detail.setAttribute('aria-live', 'polite');
    const buttons = new Map();
    function focus(t) {
        select(t?.kind ?? 'mail');
        for (const [key, b] of buttons) b.setAttribute('aria-pressed', String(key === t));
        detail.replaceChildren();
        if (!t) {
            detail.className = 'trophy-detail post';
            detail.append(el('small', '', 'Fresh Start  /  Island post'), el('h3', '', 'Dear resident,'));
            if (!letters.length) detail.append(el('p', '', 'We look forward to hearing from you after your first trip.'));
            if (won.length === TROPHIES.length) {
                const ticket = el('div', 'ferry-ticket');
                ticket.append(el('small', '', 'Fresh Start   ·   No. 0001'), el('strong', '', 'One way to Home'), el('small', '', 'Admit one   /   Used'));
                detail.append(ticket);
            }
            for (const [at, text] of [...letters].reverse()) detail.append(el('small', '', 'Delivery ' + serial(at)), el('p', '', text));
            return;
        }
        const owned = won.includes(t), room = displayedIn(rooms, t.kind);
        detail.className = 'trophy-detail' + (owned ? '' : ' locked');
        detail.append(el('small', '', serial(t.number) + ' / ' + serial(TROPHIES.length) + '   ·   ' + (t.fight ? 'Fight' : 'Puzzle')), portrait(t),
            el('h3', '', owned ? t.name : t.island), el('small', '', owned ? t.island + (room ? '   ·   On display' : '   ·   Collected') : 'Not yet collected'),
            el('p', '', owned ? t.note : 'Take the boat to ' + t.island + ' and ' + (t.fight ? 'win the fight' : 'solve the puzzle') + ' to bring this trophy home.'));
        if (owned && place) {
            const b = el('button', 'main', room ? 'Return to collection' : 'Display at home');
            b.type = 'button';
            b.onclick = () => room ? recall(t.kind) : place(t.kind);
            detail.append(b);
        }
    }
    for (const t of TROPHIES) {
        const owned = won.includes(t), visible = displayedIn(rooms, t.kind);
        const b = el('button', 'trophy-tile' + (owned ? '' : ' locked'));
        b.type = 'button';
        b.title = t.island + (owned ? ' · ' + t.name : '') + (visible ? ' · On display' : '');
        b.setAttribute('aria-label', b.title + (owned ? '' : ' · Locked'));
        b.append(el('small', '', serial(t.number)), portrait(t), el('span', '', t.island));
        if (visible) b.append(el('i', '', '◆'));
        b.onclick = () => focus(t);
        buttons.set(t, b);
        grid.append(b);
    }
    const mail = el('button', 'trophy-tile mail');
    mail.type = 'button';
    mail.append(el('div', 'envelope'), el('span', '', 'Island post · ' + letters.length));
    mail.onclick = () => focus(null);
    buttons.set(null, mail);
    grid.append(mail);
    focus(choice === 'mail' ? null : TROPHIES.find(t => t.kind === choice) ?? won[0] ?? TROPHIES[0]);
    return book;
}

let last;
export function trophyFound(t) {
    last?.remove();
    const card = el('div', 'trophy-found'), text = el('div', '');
    card.setAttribute('role', 'status');
    text.append(el('small', '', 'New trophy   ·   ' + t.island), el('strong', '', t.name), el('span', '', 'I  ›  Trophies'));
    card.append(portrait(t), text);
    document.body.append(card);
    last = card;
    setTimeout(() => card.remove(), 5500);
}
