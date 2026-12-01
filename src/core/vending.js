import { TAG } from './mesh.js';

// Opaque cabinet and recessed product card. Local e follows the street, +w faces the customer.
// The same builder is used by the city's near patches and its USD prototypes.
export function buildVending({ mesh, at, box, long, wide, tall, color, full }) {
    const L = long / 2, W = wide / 2, H = tall, front = W - 0.025;
    const ivory = 0xe8e5db, rubber = 0x242b2d, steel = 0xa4aaa6, recess = 0x354144;
    const face = (tag, x0, x1, y0, y1, w, tint, uv = null) => mesh.as(tag, () =>
        mesh.quad(at(x1, w, y0), at(x0, w, y0), at(x0, w, y1), at(x1, w, y1), tint, uv));
    const block = (tag, x0, x1, w0, w1, y0, y1, tint) =>
        box(tag, (x0 + x1) / 2, (w0 + w1) / 2, (x1 - x0) / 2, (w1 - w0) / 2, y0, y1, tint);
    // A lightly chamfered silhouette, with the front set behind its door trim.
    const shell = (x0, x1, w0, w1, y0, y1, bevel, tint) => {
        const ring = [[x0 + bevel, y0], [x1 - bevel, y0], [x1, y0 + bevel], [x1, y1 - bevel],
            [x1 - bevel, y1], [x0 + bevel, y1], [x0, y1 - bevel], [x0, y0 + bevel]];
        mesh.as(TAG.plain, () => {
            const cap = (w, reverse) => {
                for (let i = 1; i < ring.length - 1; i++) {
                    const a = ring[0], b = ring[i], c = ring[i + 1];
                    const p = [at(a[0], w, a[1]), at(b[0], w, b[1]), at(c[0], w, c[1])];
                    mesh.tri(p[0], p[reverse ? 2 : 1], p[reverse ? 1 : 2], tint);
                }
            };
            cap(w1, true); cap(w0, false);
            for (let i = 0; i < ring.length; i++) {
                const a = ring[i], b = ring[(i + 1) % ring.length];
                mesh.quad(at(a[0], w1, a[1]), at(b[0], w1, b[1]), at(b[0], w0, b[1]), at(a[0], w0, a[1]), tint);
            }
        });
    };
    const x0 = -L + 0.075, x1 = L - 0.075, y0 = H * 0.38, y1 = H - 0.22;
    if (!full) {
        block(TAG.plain, -L, L, -W, front - 0.025, 0.04, H, color);
        block(TAG.plain, -L + 0.025, L - 0.025, front - 0.02, front, y0 - 0.025, y1 + 0.025, ivory);
        face(TAG.prop_display, x0, x1, y0, y1, front + 0.001, 0xffffff, [1, 0, 0, 0, 0, 1, 1, 1]);
        face(TAG.plain, -L + 0.11, 0.17, 0.17, 0.35, front + 0.001, rubber);
        face(TAG.plain, 0.24, L - 0.08, 0.38, 0.64, front + 0.001, recess);
        return;
    }
    // Two rails and four feet: it sits on the pavement rather than disappearing into it.
    for (const x of [-L + 0.11, L - 0.11]) {
        block(TAG.metal, x - 0.045, x + 0.045, -W + 0.045, W - 0.08, 0.025, 0.09, rubber);
        for (const w of [-W + 0.10, W - 0.13]) block(TAG.plain, x - 0.05, x + 0.05, w - 0.045, w + 0.045, 0, 0.03, rubber);
    }
    shell(-L, L, -W, front - 0.05, 0.07, H, 0.026, color);
    // Door gasket, then the cream enamel surround. The display sits inside the opening.
    block(TAG.plain, -L + 0.025, L - 0.025, front - 0.045, front - 0.031, 0.10, H - 0.035, rubber);
    shell(-L + 0.034, L - 0.034, front - 0.029, front - 0.008, 0.115, H - 0.045, 0.018, color);
    for (const [a, b, c, d] of [[x0 - 0.025, x0, y0 - 0.025, y1 + 0.025], [x1, x1 + 0.025, y0 - 0.025, y1 + 0.025],
        [x0, x1, y0 - 0.025, y0], [x0, x1, y1, y1 + 0.025]]) block(TAG.plain, a, b, front - 0.005, W, c, d, ivory);
    // Keep this card in front of the door but behind the surround. No transparent glass layer.
    face(TAG.prop_display, x0, x1, y0, y1, front - 0.006, 0xffffff, [1, 0, 0, 0, 0, 1, 1, 1]);
    for (const x of [x0, x1]) block(TAG.plain, x - 0.004, x + 0.004, front - 0.006, W - 0.004, y0, y1, recess);
    // Shallow shelf lips and real raised selection keys align with the atlas's three rows.
    const dh = (y1 - y0) / 3;
    for (let r = 0; r < 3; r++) {
        const y = y0 + r * dh;
        block(TAG.metal, x0 + 0.005, x1 - 0.005, front - 0.003, W - 0.005, y + 0.052, y + 0.059, steel);
        for (let c = 0; c < 6; c++) {
            const x = x0 + (c + 0.5) * (x1 - x0) / 6;
            shell(x - 0.027, x + 0.027, front - 0.004, W - 0.003, y + 0.013, y + 0.030, 0.006, ivory);
        }
    }
    // Header badge, with a small geometric mark rather than invented tiny typography.
    shell(-L + 0.09, L - 0.09, front - 0.004, W - 0.004, H - 0.15, H - 0.072, 0.012, ivory);
    for (let i = 0; i < 3; i++) block(TAG.plain, -0.10 + i * 0.07, -0.065 + i * 0.07, W - 0.003, W, H - 0.13, H - 0.09, color);
    // Payment panel: display, coin slot, return lever, notes and change pocket.
    shell(0.225, L - 0.07, front - 0.004, W - 0.004, 0.37, 0.65, 0.012, recess);
    block(TAG.plain, 0.245, L - 0.09, W - 0.003, W, 0.58, 0.62, 0x81a79a);
    block(TAG.metal, 0.255, 0.28, W - 0.003, W, 0.49, 0.55, steel);
    face(TAG.plain, 0.265, 0.27, 0.496, 0.544, W + 0.0001, rubber);
    block(TAG.plain, 0.31, 0.35, W - 0.002, W, 0.50, 0.52, ivory);
    block(TAG.plain, 0.25, L - 0.095, W - 0.003, W, 0.405, 0.425, rubber);
    block(TAG.plain, 0.28, 0.37, front - 0.003, W - 0.002, 0.24, 0.30, recess);
    // Deep collection recess and a sloping flap, framed on all four sides.
    const a = -L + 0.115, b = 0.17, low = 0.17, high = 0.35;
    face(TAG.plain, a, b, low, high, front - 0.006, rubber);
    for (const [l, r, lo, hi] of [[a - 0.015, a, low, high], [b, b + 0.015, low, high], [a, b, low - 0.015, low], [a, b, high, high + 0.015]])
        block(TAG.plain, l, r, front - 0.005, W, lo, hi, ivory);
    mesh.as(TAG.plain, () => mesh.quad(at(b - 0.012, front - 0.003, low + 0.035), at(a + 0.012, front - 0.003, low + 0.035),
        at(a + 0.012, W - 0.005, high - 0.01), at(b - 0.012, W - 0.005, high - 0.01), 0x59615d));
    // Vent slots on the lower door; rear condenser slots stay inside the same bounding box.
    for (let i = 0; i < 5; i++) face(TAG.plain, -0.30, 0.12, 0.43 + i * 0.025, 0.438 + i * 0.025, front - 0.006, recess);
    for (let i = 0; i < 7; i++) mesh.as(TAG.plain, () => mesh.quad(at(0.29, -W - 0.0001, 0.28 + i * 0.035), at(0.29, -W - 0.0001, 0.292 + i * 0.035),
        at(-0.29, -W - 0.0001, 0.292 + i * 0.035), at(-0.29, -W - 0.0001, 0.28 + i * 0.035), recess));
}
