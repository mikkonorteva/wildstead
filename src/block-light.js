// Match the time window of kit houses. Cells stay reserved in the original save
// while they mend, but only surviving blocks contribute to picking or collision.
import { BUILD, BLOCKS } from './blocks.js';

export function blockHit(block, blasts) {
    const half = block.size * 0.5;
    const x = (block.x + half) * BUILD.grid,
        y = (block.y + half) * BUILD.grid,
        z = (block.z + half) * BUILD.grid;
    return blasts.some(({ at, r }) => (x - at[0]) ** 2 + (0.8 * (y - at[1])) ** 2 + (z - at[2]) ** 2 < r * r);
}

// Contact colour at one vertex of an exposed face. Probe the three half-metre
// neighbours on the outer side, regardless of the size of the block they belong to.
export function cornerLight(b, side, corner, at) {
    const p = [b.x, b.y, b.z];
    const axis = side.axis,
        a = (axis + 1) % 3,
        c = (axis + 2) % 3;
    p[axis] += side.n[axis] > 0 ? b.size : -1;
    for (const i of [a, c]) p[i] += corner[i] ? b.size - 1 : 0;
    const opaque = () => {
        const neighbour = at.get(p.join(','));
        return neighbour && !BLOCKS[neighbour.block].clear ? 1 : 0;
    };
    const du = corner[a] ? 1 : -1,
        dv = corner[c] ? 1 : -1;
    p[a] += du;
    const l = opaque();
    p[c] += dv;
    const d = opaque();
    p[a] -= du;
    const r = opaque();
    return [1, 0.84, 0.71, 0.58][l && r ? 3 : l + d + r];
}
