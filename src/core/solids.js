// What of the city is in the way of someone walking in it, beyond the streets and the plain shapes of the buildings:
// the things on the roofs and the parapets round them, the setbacks of a building, the piers of a bridge, the
// trunks, the posts, the machines by a shop door, the parked cars.
//
// Nothing is modelled twice for it. A Mesh notes the upright things as they are drawn (see mesh.js): every box,
// every drum, every thick upright line — and a builder says what else is solid: a mass of a building, the rim of a
// roof. solidsOf turns those notes into the shapes core/walk.js walks among:
//
//   { outline: [[x, z], …], base, top, box: [x0, z0, x1, z1] }
//       a prism: in the way from base to top, and stood on at its top.
//   { …, ring: true }   only its edge is in the way: a parapet, a rail. Stood on along that edge only.
//   { …, mass: true }   a mass of a building: with one of these, the building is its masses, not its outline.
//
// Pure data in, pure data out — no DOM, no three.js.

const LOW = 0.2, THIN = 0.05, ON = 0.35;   // lower than this, or thinner, is nothing to walk into; what stands within this of a top stands on it

const boxOf = (outline) => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of outline) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    return [x0, z0, x1, z1];
};
const within = (o, x, z) => {
    let inside = false;
    for (let p = 0, q = o.length - 1; p < o.length; q = p++) {
        const a = o[p], c = o[q];
        if ((a[1] > z) !== (c[1] > z) && x < a[0] + ((z - a[1]) / (c[1] - a[1])) * (c[0] - a[0])) inside = !inside;
    }
    return inside;
};
const ROUND = Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2; return [Math.cos(a) / Math.cos(Math.PI / 8), Math.sin(a) / Math.cos(Math.PI / 8)]; });

// The notes of one mesh (mesh.solids) as shapes. standing: keep of the boxes, drums and posts only those that stand
// on something — the ground, a mass, or another that is kept. That is for a building: what hangs on its walls (a
// balcony, a condenser, a canopy, a sign) is left out, so that a wall stays a wall to climb.
export function solidsOf(notes, { standing = false } = {}) {
    const kept = [], loose = [];
    for (const note of notes ?? []) {
        const kind = note[0];
        if (kind === 'mass' || kind === 'rim' || kind === 'plant') {   // (a plant floor on a roof: a mass, but its corners are not bevelled)
            const [, outline, base, top] = note;
            if (outline.length >= 3 && top > base) kept.push({ outline, base, top, box: boxOf(outline), ...(kind === 'rim' ? { ring: true } : { mass: true }) });
            continue;
        }
        let outline, base, top, at;
        if (kind === 'box') {
            const [, cx, cz, ax, az, hl, hw, y0, y1] = note;
            if (Math.max(hl, hw) < THIN) continue;
            outline = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, s]) => [cx + ax * hl * a - az * hw * s, cz + az * hl * a + ax * hw * s]);
            base = y0; top = y1; at = [cx, cz];
        } else if (kind === 'drum') {
            const [, cx, cz, r, y0, y1] = note;
            outline = ROUND.map(([x, z]) => [cx + x * r, cz + z * r]);
            base = y0; top = y1; at = [cx, cz];
        } else continue;
        if (!(top - base >= LOW)) continue;
        const shape = { outline, base, top, box: boxOf(outline) };
        if (!standing || base <= ON) kept.push(shape); else loose.push([shape, at]);
    }
    // What stands on what is kept is kept too — and what stands on that.
    for (let found = true, round = 0; found && loose.length && round < 6; round++) {
        found = false;
        for (let i = loose.length - 1; i >= 0; i--) {
            const [shape, at] = loose[i];
            if (!kept.some(k => !k.ring && Math.abs(k.top - shape.base) <= ON && at[0] >= k.box[0] && at[0] <= k.box[2] && at[1] >= k.box[1] && at[1] <= k.box[3] && within(k.outline, at[0], at[1]))) continue;
            kept.push(shape);
            loose.splice(i, 1);
            found = true;
        }
    }
    return kept;
}
