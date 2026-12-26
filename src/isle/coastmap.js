// The shore and paths on one island. R = distance to a path in 1/64 m, G = signed
// distance inland, B = sand coverage. The tracks are the same polylines as in isle.js.
// Rasterise just the strip on either side of each segment, even on the long home trail.
import { TRAIL, SPUR } from './isle.js';

export function coastMap(land) {
    const { x0, z0, wide, deep, H, K, S } = land;
    const scale = land.id === 'home' ? 4 : 2, w = wide * scale, h = deep * scale;
    const data = new Uint8Array(w * h * 4).fill(255);
    const lines = land.id === 'home' ? [TRAIL, SPUR] : land.ways;
    for (const line of lines) for (let i = 1; i < line.length; i++) {
        const [ax, az] = line[i - 1], [bx, bz] = line[i], dx = bx - ax, dz = bz - az;
        const xStart = Math.max(0, Math.floor((Math.min(ax, bx) - x0 - 4) * scale));
        const xEnd = Math.min(w, Math.ceil((Math.max(ax, bx) - x0 + 4) * scale));
        const zStart = Math.max(0, Math.floor((Math.min(az, bz) - z0 - 4) * scale));
        const zEnd = Math.min(h, Math.ceil((Math.max(az, bz) - z0 + 4) * scale));
        const len2 = dx * dx + dz * dz || 1;
        for (let j = zStart; j < zEnd; j++) for (let k = xStart; k < xEnd; k++) {
            const x = (k + 0.5) / scale + x0 - ax, z = (j + 0.5) / scale + z0 - az;
            const u = Math.max(0, Math.min(1, (x * dx + z * dz) / len2)), p = (j * w + k) * 4;
            data[p] = Math.min(data[p], Math.sqrt((x - dx * u) ** 2 + (z - dz * u) ** 2) * 64);
        }
    }
    const sand = new Uint8Array(H.length);
    for (let i = 0; i < H.length; i++) sand[i] = H[i] < 0 || K[i] === 1;
    const row = wide + 1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const x = (i + 0.5) / scale, z = (j + 0.5) / scale, ix = Math.floor(x), iz = Math.floor(z);
        const u = x - ix, v = z - iz, k = iz * row + ix, p = (j * w + i) * 4;
        const depth = (S[k] * (1-u) + S[k+1] * u) * (1-v) + (S[k+row] * (1-u) + S[k+row+1] * u) * v;
        data[p + 1] = Math.max(0, Math.min(255, 128 + depth * 4));
        let total = 0;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
            const sx = Math.floor(x + a * 0.43), sz = Math.floor(z + b * 0.43);
            total += sx < 0 || sx >= wide || sz < 0 || sz >= deep ? 1 : sand[sz * wide + sx];
        }
        data[p + 2] = Math.round(255 * total / 9);
    }
    return { data, w, h };
}
