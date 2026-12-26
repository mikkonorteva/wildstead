// THE EGG: a slope, and at the foot of it a nest with an egg in it. Six boulders come down, one after another, each in its
// own lane — and last of all another egg, which is wanted in the nest. A ramp sends what comes to one side; a crate
// stops one boulder, and then there is no crate; a rock stops everything. An egg stands a ramp, and nothing else.
// Rules only (eggview.js draws it). Squares: u from the west, v from the top of the slope down.
export const W = 9, D = 9, NEST = [4, 8], HAVE = { ramp: 3, crate: 1 };
export const ROCKS = [[5, 6], [5, 2], [6, 2], [2, 5], [7, 5], [5, 5]];   // (found by trying: four pieces are needed, and there are eight ways, all of one idea)
export const COMING = [4, 6, 2, 3, 3, 2, 6].map((lane, i, all) => ({ lane, kind: i === all.length - 1 ? 'egg' : 'boulder' }));
const same = (a, u, v) => a[0] === u && a[1] === v;
// What happens if they are let come now: for each { kind, path: [[u, v], …] (from v = -1), end: 'off' | 'nest' | 'rock' | 'crate' | 'broken', crate }
export function run(pieces, { rocks = ROCKS, coming = COMING } = {}) {
    let there = pieces.map((p, i) => ({ ...p, i }));
    return coming.map(({ lane, kind }) => {
        const path = [[lane, -1]]; let [u, v] = path[0];
        for (let n = 0; n < 40; n++) {
            const met = (x, y) => {   // what is in the way there
                if (rocks.some(r => same(r, x, y))) return { end: kind === 'egg' ? 'broken' : 'rock' };
                const c = there.find(p => p.kind === 'crate' && same(p.at, x, y)); if (!c) return null;
                if (kind === 'egg') return { end: 'broken' }; there = there.filter(p => p !== c); return { end: 'crate', crate: c.i };
            };
            let y = v + 1; if (y >= D) return { kind, path: [...path, [u, D]], end: 'off' };
            let m = met(u, y); if (m) return { kind, path, ...m };
            const ramp = there.find(p => p.kind === 'ramp' && same(p.at, u, y)); path.push([u, y]); v = y;
            if (same(NEST, u, v)) return { kind, path, end: 'nest' };
            if (!ramp) continue;
            u += ramp.dir; if (u < 0 || u >= W) return { kind, path: [...path, [u, v]], end: 'off' };
            m = met(u, v); if (m) return { kind, path, ...m };
            if (there.some(p => p.kind === 'ramp' && same(p.at, u, v))) return { kind, path, end: kind === 'egg' ? 'broken' : 'rock' };
            path.push([u, v]); if (same(NEST, u, v)) return { kind, path, end: 'nest' };
        }
        return { kind, path, end: 'off' };
    });
}
export const good = (o) => (o.end === 'nest') === (o.kind === 'egg');
export const done = (pieces, level) => run(pieces, level).every(good);
// Why a piece cannot be put there: a sentence, or null
export function whyNot(pieces, { kind, at: [u, v] }, rocks = ROCKS) {
    if (u < 0 || v < 0 || u >= W || v >= D) return 'That is not on the slope.';
    if (same(NEST, u, v)) return 'That is the nest.';
    if (rocks.some(r => same(r, u, v))) return 'There is a rock there already.';
    if (pieces.some(p => same(p.at, u, v))) return 'There is something there already.';
    if (pieces.filter(p => p.kind === kind).length >= HAVE[kind]) return kind === 'ramp' ? 'No ramps left. One could be taken back.' : 'That was the only crate.';
    return null;
}
// Every way with as few pieces as there are ways (for the tests, and for making the slope): whatever goes wrong first has to
// be met somewhere on its way, so a piece is tried on each square of that.
export function ways(level = {}, most = HAVE.ramp + HAVE.crate, have = HAVE, stop = 1e9) {
    const rocks = level.rocks ?? ROCKS, seen = new Set(), found = new Map(); let tries = 0;
    const key = (l) => l.map(p => p.kind[0] + p.at + (p.dir ?? '')).sort().join('|');
    (function go(list) {
        const k = key(list); if (seen.has(k) || tries > stop) return; seen.add(k); tries++;
        const bad = run(list, { rocks, coming: level.coming ?? COMING }).find(o => !good(o)); if (!bad) { found.set(k, list); return; }
        if (list.length >= most) return;
        for (const [u, v] of bad.path.slice(1)) {
            if (v >= D || u < 0 || u >= W || same(NEST, u, v) || list.some(p => same(p.at, u, v)) || rocks.some(r => same(r, u, v))) continue;
            if (list.filter(p => p.kind === 'ramp').length < have.ramp) for (const dir of [-1, 1]) go([...list, { kind: 'ramp', at: [u, v], dir }]);
            if (list.filter(p => p.kind === 'crate').length < have.crate) go([...list, { kind: 'crate', at: [u, v] }]);
        }
    })([]);
    return { found: [...found.values()], tries, all: tries <= stop };
}
