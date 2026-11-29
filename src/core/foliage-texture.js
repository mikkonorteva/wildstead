// Cartoon foliage pixels: preserve alpha, extend interior colour through the transparent
// gutter, then build alpha-weighted, coverage-preserving mipmaps. Canvas readback
// clears invisible RGB, so file padding alone is not enough to prevent dark/white rims.
export function foliageMipmaps(data, w, h, cut = 0.42) {
    if (data.length !== w * h * 4) throw new Error('Foliage dimensions do not match pixels');
    const first = new Uint8Array(data), edge = cut * 255;
    const n = w * h, queue = new Uint32Array(n), filled = new Uint8Array(n);
    let read = 0, write = 0;
    for (let i = 0; i < n; i++) if (first[i * 4 + 3] >= 245) { filled[i] = 1; queue[write++] = i; }
    // An unusually translucent asset can still supply colour without becoming opaque.
    if (!write) for (let i = 0; i < n; i++) if (first[i * 4 + 3] > 0) { filled[i] = 1; queue[write++] = i; }
    const visit = (to, from) => {
        if (filled[to]) return;
        filled[to] = 1; queue[write++] = to;
        for (let c = 0; c < 3; c++) first[to * 4 + c] = first[from * 4 + c];
    };
    while (read < write) {
        const i = queue[read++], x = i % w;
        if (x) visit(i - 1, i);
        if (x + 1 < w) visit(i + 1, i);
        if (i >= w) visit(i - w, i);
        if (i + w < n) visit(i + w, i);
    }
    // how much of a picture is leaf with its edges drawn out so far (s): read off how many of its pixels are of each alpha
    const counts = (d) => { const c = new Float64Array(256); for (let i = 3; i < d.length; i += 4) c[d[i]]++; return c; };
    const shareOf = (c, s) => { let n = 0, all = 0; for (let a = 0; a < 256; a++) { all += c[a]; if (a * s >= edge) n += c[a]; } return n / all; };
    const want = shareOf(counts(first), 1), mipmaps = [{ data: first, width: w, height: h }];
    let raw = first, rw = w, rh = h;
    while (rw > 1 || rh > 1) {
        const W = Math.max(1, rw >> 1), H = Math.max(1, rh >> 1), out = new Uint8Array(W * H * 4);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            let r = 0, g = 0, b = 0, a = 0, pr = 0, pg = 0, pb = 0;
            for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
                const i = (Math.min(rh - 1, y * 2 + dy) * rw + Math.min(rw - 1, x * 2 + dx)) * 4, al = raw[i + 3];
                r += raw[i] * al; g += raw[i + 1] * al; b += raw[i + 2] * al; a += al; pr += raw[i]; pg += raw[i + 1]; pb += raw[i + 2];
            }
            const o = (y * W + x) * 4;
            if (a > 0) { out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; } else { out[o] = pr / 4; out[o + 1] = pg / 4; out[o + 2] = pb / 4; }
            out[o + 3] = a / 4;
        }
        let lo = 1, hi = 8;   // how much its edges are drawn out: as far as makes it as full as the whole
        const these = counts(out);
        for (let k = 0; k < 16; k++) { const s = (lo + hi) / 2; if (shareOf(these, s) < want) lo = s; else hi = s; }
        const kept = out.slice(0), s = (lo + hi) / 2;
        for (let i = 3; i < kept.length; i += 4) kept[i] = Math.min(255, kept[i] * s);
        mipmaps.push({ data: kept, width: W, height: H });
        raw = out; rw = W; rh = H;
    }
    return mipmaps;
}
