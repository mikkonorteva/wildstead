// The way to somewhere one clicked: round what is in the way, not into it — found on a grid of half-metre squares
// (A*: the shortest it can find, a step to any of the eight round each square), then pulled straight wherever a
// straight line will do, so that one walks it as a person would, not as a draughtsman. Rules only: what is in the way,
// and how high the ground is, the page says (free).
//
//   routeOf(from, to, { free, step, most, rise }) → [[x, z], …] from `from` to `to` (both included), or null: no way
//     free(x, z) → the height one would stand at there, or null where one cannot stand (a wall, water, a house)
//     step: the size of a square, metres; most: how many squares to look at before giving up; rise: the highest
//     step up (or down) between one square and the next that is walked, not climbed
//   along(route, at) → what is left of a route from a place on it: the points still ahead

const SQRT2 = Math.SQRT2;
export function routeOf(from, to, { free, step = 0.5, most = 40000, rise = 1.05 } = {}) {
    const cell = (p) => [Math.round(p[0] / step), Math.round(p[1] / step)], key = (i, j) => i * 73856093 ^ j * 19349663;
    const [si, sj] = cell(from), [ti, tj] = cell(to);
    const heights = new Map(), heightAt = (i, j) => { const k = `${i},${j}`; if (!heights.has(k)) heights.set(k, free(i * step, j * step)); return heights.get(k); };
    if (heightAt(ti, tj) === null) return null;
    const startY = heightAt(si, sj) ?? free(from[0], from[1]) ?? 0;
    heights.set(`${si},${sj}`, startY);
    // the open squares, nearest the end first (a binary heap of [estimate, i, j])
    const heap = [], push = (n) => { heap.push(n); let c = heap.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
    const guess = (i, j) => { const dx = Math.abs(i - ti), dz = Math.abs(j - tj); return (Math.max(dx, dz) + (SQRT2 - 1) * Math.min(dx, dz)); };
    const cost = new Map([[key(si, sj), 0]]), came = new Map(), shut = new Set();
    push([guess(si, sj), si, sj]);
    let looked = 0, found = false;
    while (heap.length && looked < most) {
        const [, i, j] = pop(), k = key(i, j);
        if (shut.has(k)) continue;
        shut.add(k); looked++;
        if (i === ti && j === tj) { found = true; break; }
        const y = heightAt(i, j), g = cost.get(k);
        for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
            if (!di && !dj) continue;
            const ni = i + di, nj = j + dj, nk = key(ni, nj);
            if (shut.has(nk)) continue;
            const ny = heightAt(ni, nj);
            if (ny === null || Math.abs(ny - y) > rise) continue;
            if (di && dj && (heightAt(i + di, j) === null || heightAt(i, j + dj) === null)) continue;   // (not across the corner of what is in the way)
            const ng = g + (di && dj ? SQRT2 : 1) + Math.abs(ny - y) * 0.5;   // (a step up is a little further than a step along)
            if (ng < (cost.get(nk) ?? Infinity)) { cost.set(nk, ng); came.set(nk, [i, j]); push([ng + guess(ni, nj), ni, nj]); }
        }
    }
    if (!found) return null;
    const cells = [[ti, tj]];
    for (let c = came.get(key(ti, tj)); c; c = came.get(key(c[0], c[1]))) cells.unshift(c);
    const pts = cells.map(([i, j]) => [i * step, j * step]);
    pts[0] = [from[0], from[1]]; pts[pts.length - 1] = [to[0], to[1]];
    // pulled straight: from each point, on to the furthest one a straight line reaches without meeting anything
    const straight = (a, b) => {
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (step * 0.5));
        let y = free(a[0], a[1]) ?? startY;
        for (let s = 1; s <= n; s++) { const p = [a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n], h = free(p[0], p[1]); if (h === null || Math.abs(h - y) > rise) return false; y = h; }
        return true;
    };
    const out = [pts[0]];
    for (let a = 0; a < pts.length - 1;) {
        let b = pts.length - 1;
        while (b > a + 1 && !straight(pts[a], pts[b])) b--;
        out.push(pts[b]); a = b;
    }
    return out;
}
// What is still ahead on a route, from somewhere near it: the points beyond the stretch one is on.
export function along(route, at) {
    let best = 0, near = Infinity;
    for (let i = 0; i + 1 < route.length; i++) {
        const a = route[i], b = route[i + 1], ex = b[0] - a[0], ez = b[1] - a[1], u = Math.max(0, Math.min(1, ((at[0] - a[0]) * ex + (at[1] - a[1]) * ez) / (ex * ex + ez * ez || 1)));
        const d = Math.hypot(at[0] - a[0] - ex * u, at[1] - a[1] - ez * u);
        if (d < near) { near = d; best = i; }
    }
    return route.slice(best + 1);
}
