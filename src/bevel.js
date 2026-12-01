// A box with its edges bevelled (Mikko 29.11.2026: "Beveleitä saa käyttää"): every edge cut back at forty-five degrees
// by so much, every corner a small three-sided facet — flat faces all of it, crisp, catching the light along its edges
// as a dressed stone does. Made once for each size and shared: callers that change it take a clone.
//
//   bevelBox(w, h, d, b?)   → a BufferGeometry, centred at the origin (position and normal: no uv)
//                              b: how much of each edge is cut away — by default a little, and never more than a
//                              quarter of the box's thinnest side (a slab of a few centimetres keeps its shape)
import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';

const made = new Map();
export function bevelBox(w, h, d, b = null) {
    const cut = Math.min(b ?? 0.035, Math.min(w, h, d) * 0.25);
    const k = `${w},${h},${d},${cut.toFixed(4)}`;
    if (made.has(k)) return made.get(k);
    let g;
    if (cut < 0.004) { g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.deleteAttribute('uv'); }   // (too thin to cut: as it is)
    else {
        const x = w / 2, y = h / 2, z = d / 2, pts = [];
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
            pts.push(new THREE.Vector3(sx * x, sy * (y - cut), sz * (z - cut)), new THREE.Vector3(sx * (x - cut), sy * y, sz * (z - cut)), new THREE.Vector3(sx * (x - cut), sy * (y - cut), sz * z));
        }
        g = new ConvexGeometry(pts);
        if (g.getAttribute('uv')) g.deleteAttribute('uv');
    }
    made.set(k, g);
    return g;
}
