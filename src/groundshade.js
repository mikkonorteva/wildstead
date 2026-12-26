// Soft contact at the feet of houses, trunks, rocks and things people build. Draw their
// existing collision outlines in metres, once per change of neighbourhood or of its solids.
// This costs the ground one texture read and doesn't capture passing people or the sky.
import * as THREE from 'three';

export const shadeMap = { value: null }, shadeCentre = { value: new THREE.Vector3() };
const WIDTH = 192, SIZE = 768, STEP = 32;

export function groundShade(heightAt) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext('2d', { alpha: false });
    const map = new THREE.CanvasTexture(canvas);
    map.flipY = false;
    map.generateMipmaps = false;
    map.minFilter = THREE.LinearFilter;
    shadeMap.value = map;
    let solids = [], dirty = true;
    function follow(x, z) {
        const cx = STEP * Math.round(x / STEP), cz = STEP * Math.round(z / STEP);
        if (!dirty && cx === shadeCentre.value.x && cz === shadeCentre.value.y) return;
        dirty = false;
        shadeCentre.value.set(cx, cz, 1 / WIDTH);
        const scale = SIZE / WIDTH, x0 = cx - WIDTH / 2, z0 = cz - WIDTH / 2;
        ctx.setTransform(scale, 0, 0, scale, -x0 * scale, -z0 * scale);
        ctx.fillStyle = 'black';
        ctx.fillRect(x0, z0, WIDTH, WIDTH);
        const path = new Path2D();
        for (const { outline, base, top, box, ring } of solids) {
            if (ring || !box || !outline?.length || top - base < 0.18 || top - base > 40) continue;
            const [a, b, c, d] = box;
            if (c < x0 || d < z0 || a > x0 + WIDTH || b > z0 + WIDTH) continue;
            const ground = heightAt((a + c) / 2, (b + d) / 2);
            if (base > ground + 0.5 || top < ground - 0.1) continue;
            path.moveTo(...outline[0]);
            for (let i = 1; i < outline.length; i++) path.lineTo(...outline[i]);
            path.closePath();
        }
        ctx.lineJoin = 'round';
        for (const [width, tint] of [[1.8, '#151515'], [1.2, '#353535'], [0.7, '#646464'], [0.3, '#aaaaaa']]) {
            ctx.lineWidth = width;
            ctx.strokeStyle = tint;
            ctx.stroke(path);
        }
        ctx.fillStyle = '#cccccc';
        ctx.fill(path);
        map.needsUpdate = true;
    }
    return {
        follow,
        set(items) { solids = items; dirty = true; },
        invalidate() { dirty = true; },
    };
}
