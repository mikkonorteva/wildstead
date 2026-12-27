// What people have built of blocks (blocks.js), as it is seen: every block a box on the half-metre grid, in the
// look of what it is made of — earth with grass on top, stone, sand, logs with their rings at the ends and bark
// along them, boards, dressed stone, brick, straw, glass, riveted sheet — each drawn on it as a picture that repeats
// once a metre (so a half block shows half of it, and a wall of them reads as one wall). A face against another
// block is not drawn; glass is seen through, and hides nothing behind it.
//
//   const view = builtView({ scene })
//   view.show(list)            list: [{ x, y, z, block, size, axis }] (half metres) — what is to be seen, all of it
//   view.meshes()              → what a ray may hit (main.js aims at it)
//   view.ghost(b | null, ok)   the block one is about to set down, drawn as its outline (ok: it can go there)
import * as THREE from 'three';
import { BLOCKS, BUILD, cellsOf } from './blocks.js';

import { ISLE } from './place.js';
import { cornerLight } from './block-light.js';

const G = BUILD.grid, PX = 128;
const hex = (c, k = 1) => { const r = Math.min(255, ((c >> 16) & 255) * k) | 0, g = Math.min(255, ((c >> 8) & 255) * k) | 0, b = Math.min(255, (c & 255) * k) | 0; return `rgb(${r},${g},${b})`; };
let seed = 1; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
// The pictures: a pattern, in a colour.
const DRAW = {
    soil: (g, c) => { g.fillStyle = hex(c); g.fillRect(0, 0, PX, PX); for (let i = 0; i < 260; i++) { g.fillStyle = hex(c, 0.75 + rnd() * 0.5); g.fillRect(rnd() * PX, rnd() * PX, 2 + rnd() * 4, 2 + rnd() * 3); } },
    grass: (g, c) => { g.fillStyle = hex(c); g.fillRect(0, 0, PX, PX); for (let i = 0; i < 420; i++) { g.strokeStyle = hex(c, 0.7 + rnd() * 0.6); g.lineWidth = 1.5; const x = rnd() * PX, y = rnd() * PX; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 4, y - 3 - rnd() * 5); g.stroke(); } },
    rough: (g, c) => { g.fillStyle = hex(c); g.fillRect(0, 0, PX, PX); for (let i = 0; i < 40; i++) { g.fillStyle = hex(c, 0.8 + rnd() * 0.4); g.beginPath(); g.ellipse(rnd() * PX, rnd() * PX, 6 + rnd() * 16, 5 + rnd() * 12, rnd() * 3, 0, 7); g.fill(); } g.strokeStyle = hex(c, 0.55); g.lineWidth = 1.5; for (let i = 0; i < 9; i++) { let x = rnd() * PX, y = rnd() * PX; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 30; y += (rnd() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); } },
    grain: (g, c) => { g.fillStyle = hex(c); g.fillRect(0, 0, PX, PX); for (let i = 0; i < 1600; i++) { g.fillStyle = hex(c, 0.82 + rnd() * 0.36); g.fillRect(rnd() * PX, rnd() * PX, 1.5, 1.5); } },
    pebbles: (g, c) => { g.fillStyle = hex(c, 0.75); g.fillRect(0, 0, PX, PX); for (let i = 0; i < 220; i++) { g.fillStyle = hex(c, 0.8 + rnd() * 0.5); g.beginPath(); g.ellipse(rnd() * PX, rnd() * PX, 2 + rnd() * 5, 2 + rnd() * 4, rnd() * 3, 0, 7); g.fill(); } },
    smooth: (g, c) => { g.fillStyle = hex(c); g.fillRect(0, 0, PX, PX); for (let i = 0; i < 30; i++) { g.strokeStyle = hex(c, 0.9 + rnd() * 0.2); g.lineWidth = 2 + rnd() * 4; const y = rnd() * PX; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + (rnd() - 0.5) * 12, 90, y + (rnd() - 0.5) * 12, PX, y); g.stroke(); } },
    bark: (g, c) => { g.fillStyle = hex(c); g.fillRect(0, 0, PX, PX); for (let i = 0; i < 46; i++) { g.strokeStyle = hex(c, 0.55 + rnd() * 0.8); g.lineWidth = 2 + rnd() * 5; const x = rnd() * PX; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (rnd() - 0.5) * 10, PX * 0.3, x + (rnd() - 0.5) * 10, PX * 0.7, x, PX); g.stroke(); } },
    rings: (g, c) => { g.fillStyle = hex(c); g.fillRect(0, 0, PX, PX); for (let r = 6; r < 62; r += 4 + rnd() * 4) { g.strokeStyle = hex(c, 0.78 + rnd() * 0.12); g.lineWidth = 1.5; g.beginPath(); g.arc(64 + (rnd() - 0.5) * 3, 64 + (rnd() - 0.5) * 3, r, 0, 7); g.stroke(); } g.strokeStyle = hex(c, 0.45); g.lineWidth = 7; g.strokeRect(2, 2, PX - 4, PX - 4); },
    boards: (g, c) => { for (let b = 0; b < 4; b++) { g.fillStyle = hex(c, 0.9 + rnd() * 0.2); g.fillRect(0, b * 32, PX, 32); for (let i = 0; i < 10; i++) { g.strokeStyle = hex(c, 0.8 + rnd() * 0.1); g.lineWidth = 1; const y = b * 32 + 3 + rnd() * 26; g.beginPath(); g.moveTo(0, y); g.lineTo(PX, y + (rnd() - 0.5) * 3); g.stroke(); } g.fillStyle = hex(c, 0.5); g.fillRect(0, b * 32, PX, 2); const n = rnd() * PX; g.fillRect(n, b * 32, 2, 32); } },
    ashlar: (g, c) => { g.fillStyle = hex(c, 0.7); g.fillRect(0, 0, PX, PX); for (let r = 0; r < 2; r++) for (let k = -1; k < 2; k++) { const x = k * 64 + (r % 2) * 32; g.fillStyle = hex(c, 0.92 + rnd() * 0.16); g.fillRect(x + 2, r * 64 + 2, 60, 60); } },
    bricks: (g, c) => { g.fillStyle = hex(0xcfc4b0, 0.85); g.fillRect(0, 0, PX, PX); for (let r = 0; r < 8; r++) for (let k = -1; k < 4; k++) { const x = k * 42 + (r % 2) * 21; g.fillStyle = hex(c, 0.85 + rnd() * 0.3); g.fillRect(x + 1.5, r * 16 + 1.5, 39, 13); } },
    straw: (g, c) => { g.fillStyle = hex(c, 0.85); g.fillRect(0, 0, PX, PX); for (let i = 0; i < 700; i++) { g.strokeStyle = hex(c, 0.75 + rnd() * 0.5); g.lineWidth = 1.2; const x = rnd() * PX, y = rnd() * PX; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y + 6 + rnd() * 8); g.stroke(); } g.fillStyle = hex(0x6b5030); g.fillRect(0, 40, PX, 3); g.fillRect(0, 88, PX, 3); },
    pane: (g, c) => { g.fillStyle = hex(c, 1.05); g.fillRect(0, 0, PX, PX); g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.moveTo(20, 100); g.lineTo(60, 20); g.lineTo(72, 20); g.lineTo(32, 100); g.fill(); g.strokeStyle = hex(0x6d7a80); g.lineWidth = 8; g.strokeRect(4, 4, PX - 8, PX - 8); },
    rivets: (g, c) => { g.fillStyle = hex(c); g.fillRect(0, 0, PX, PX); for (let i = 0; i < 18; i++) { g.fillStyle = hex(c, 0.9 + rnd() * 0.15); g.fillRect(rnd() * PX, rnd() * PX, 20 + rnd() * 30, 3); } g.strokeStyle = hex(c, 0.6); g.lineWidth = 3; g.strokeRect(1.5, 1.5, PX - 3, PX - 3); g.fillStyle = hex(c, 1.3); for (const p of [10, 64, 118]) for (const q of [10, 118]) { g.beginPath(); g.arc(p, q, 3, 0, 7); g.arc(q, p, 3, 0, 7); g.fill(); } },
};
// Same one-metre UVs and palette for whole and split pieces. Wider strokes
// carry through mipmaps at the distance where a house is normally seen.
if (ISLE) {
    const course = (g, c, cols, rows, mortar) => {
        g.fillStyle = hex(c, mortar); g.fillRect(0,0,PX,PX);
        const w = PX/cols, h = PX/rows;
        for (let j=0; j<rows; j++) for (let i=-1; i<cols; i++) {
            const x = (i + (j%2)*.5)*w, y = j*h;
            const tint = .91 + .17*rnd();
            g.fillStyle = hex(c,tint); g.fillRect(x+1,y+1,w-2,h-2);
            g.fillStyle = hex(c,tint*1.14); g.fillRect(x+1,y+1,w-2,2);
            g.fillStyle = hex(c,tint*.74); g.fillRect(x+1,y+h-4,w-2,3);
        }
    };
    DRAW.ashlar = (g,c) => course(g,c,2,3,.57);
    DRAW.bricks = (g,c) => course(g,c,3,6,.68);
    DRAW.boards = (g,c) => {
        for(let i=0;i<4;i++){
            const t=.92+.15*rnd(), y=i*32;
            g.fillStyle=hex(c,t); g.fillRect(0,y,PX,32);
            g.fillStyle=hex(c,t*1.14); g.fillRect(0,y,PX,2);
            g.fillStyle=hex(c,t*.59); g.fillRect(0,y+29,PX,3);
            g.fillStyle=hex(c,t*.87);
            for(let j=0;j<6;j++)g.fillRect(rnd()*106,y+4+rnd()*21,6+rnd()*32,1);
        }
    };
    DRAW.pane = (g,c) => {
        const glass=g.createLinearGradient(0,0,0,PX);
        glass.addColorStop(0, '#9bbec0'); glass.addColorStop(1,'#365460');
        g.fillStyle=glass; g.fillRect(0,0,PX,PX);
        g.fillStyle='#59422e';
        g.fillRect(61,0,6,PX); g.fillRect(0,39,PX,6);
        g.lineWidth=14; g.strokeStyle='#4b3629'; g.strokeRect(0,0,PX,PX);
        g.lineWidth=2; g.strokeStyle='#b48b60'; g.strokeRect(7,7,114,114);
    };
}
const TEX = new Map();
function texOf(pattern, color) {
    const key = pattern + color;
    if (TEX.has(key)) return TEX.get(key);
    const c = document.createElement('canvas'); c.width = c.height = PX;
    seed = (color ^ pattern.length * 7919) >>> 0 || 1;
    (DRAW[pattern] ?? DRAW.smooth)(c.getContext('2d'), color);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8;
    TEX.set(key, map); return map;
}
// The pictures of a block: its ends (top and bottom — or, a log lying, its two ends) and its sides.
const facesOf = (id) => {
    const b = BLOCKS[id], L = b.look;
    if (b.axis && L.pattern === 'bark') return { end: ['rings', L.top], side: ['bark', L.side] };
    if (id === 'earth') return { end: ['grass', L.top], side: ['soil', L.side], bottom: ['soil', L.side] };
    return { end: [L.pattern, L.top], side: [L.pattern, L.side] };
};
const MATS = new Map();
function matOf(id, part) {
    const key = id + part;
    if (MATS.has(key)) return MATS.get(key);
    const f = facesOf(id), [pattern, color] = f[part] ?? f.side, clear = !!BLOCKS[id].clear;
    const m = new THREE.MeshLambertMaterial({ vertexColors: ISLE, map: texOf(pattern, color), transparent: clear, opacity: clear ? 0.5 : 1, depthWrite: !clear, side: clear ? THREE.DoubleSide : THREE.FrontSide });
    MATS.set(key, m); return m;
}
// The six faces of a box: the way out, and the corners of it in order (counter-clockwise from outside).
const SIDES = [
    { n: [1, 0, 0], axis: 0, c: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] }, { n: [-1, 0, 0], axis: 0, c: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]] },
    { n: [0, 1, 0], axis: 1, c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] }, { n: [0, -1, 0], axis: 1, c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
    { n: [0, 0, 1], axis: 2, c: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]] }, { n: [0, 0, -1], axis: 2, c: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]] },
];
// (the picture on a face, in metres: across it and up it — for a log, its grain along its length)
const uvOf = (p, side, grainAxis) => {
    const [x, y, z] = p, a = side.axis;
    if (grainAxis === null || grainAxis === a) return a === 1 ? [x, z] : a === 0 ? [z, y] : [x, y];
    const along = [x, y, z][grainAxis], across = [x, y, z][[0, 1, 2].find(k => k !== a && k !== grainAxis)];
    return [across, along];
};

export function builtView({ scene }) {
    const group = new THREE.Group(); scene.add(group);
    const ghostBox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0x4de2ff, depthTest: false, transparent: true }));
    const ghostFill = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0x4de2ff, transparent: true, opacity: 0.18, depthWrite: false }));
    ghostBox.renderOrder = 12; ghostFill.renderOrder = 11; ghostBox.visible = ghostFill.visible = false; scene.add(ghostBox, ghostFill);
    function show(list) {
        for (const m of [...group.children]) { group.remove(m); m.geometry.dispose(); }
        const at = new Map();   // cell → the block in it
        for (const b of list) for (const c of cellsOf(b)) at.set(c, b);
        const buckets = new Map();   // material key → { pos, nor, uv, idx }
        for (const b of list) {
            const s = b.size, axisKey = BLOCKS[b.block].axis ? [1, 0, 2][b.axis] : null;   // (axis 0: up — the y axis; 1: along x; 2: along z)
            for (const side of SIDES) {
                // hidden: every cell over against this face is filled, by something one cannot see through (or by more of the same glass)
                let hidden = true;
                for (let i = 0; i < s && hidden; i++) for (let j = 0; j < s && hidden; j++) {
                    const off = [0, 0, 0], k = side.axis, others = [0, 1, 2].filter(q => q !== k);
                    off[k] = side.n[k] > 0 ? s : -1; off[others[0]] = i; off[others[1]] = j;
                    const o = at.get(`${b.x + off[0]},${b.y + off[1]},${b.z + off[2]}`);
                    if (!o || (BLOCKS[o.block].clear && o.block !== b.block)) hidden = false;
                }
                if (hidden) continue;
                const part = axisKey !== null ? (side.axis === axisKey ? 'end' : 'side') : side.axis === 1 ? (side.n[1] > 0 ? 'end' : 'bottom') : 'side';
                const key = b.block + '|' + part;
                if (!buckets.has(key)) buckets.set(key, { id: b.block, part, pos: [], nor: [], uv: [], idx: [], light: [] });
                const B = buckets.get(key), base = B.pos.length / 3;
                for (const c of side.c) {
                    const p = [(b.x + c[0] * s) * G, (b.y + c[1] * s) * G, (b.z + c[2] * s) * G];
                    if (ISLE) {
                        const light = BLOCKS[b.block].clear ? 1 : cornerLight(b, side, c, at);
                        B.light.push(light, light, light);
                    }
                    B.pos.push(...p); B.nor.push(...side.n); B.uv.push(...uvOf(p, side, axisKey));
                }
                B.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
            }
        }
        for (const B of buckets.values()) {
            const geo = new THREE.BufferGeometry();
            geo.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3));
            geo.setAttribute('normal', new THREE.Float32BufferAttribute(B.nor, 3));
            geo.setAttribute('uv', new THREE.Float32BufferAttribute(B.uv, 2));
            if (ISLE) geo.setAttribute('color', new THREE.Float32BufferAttribute(B.light, 3));
            geo.setIndex(B.idx); geo.computeBoundingSphere();
            const m = new THREE.Mesh(geo, matOf(B.id, B.part));
            m.castShadow = !BLOCKS[B.id].clear; m.receiveShadow = true;
            group.add(m);
        }
    }
    function ghost(b, ok = true) {
        if (!b) { ghostBox.visible = ghostFill.visible = false; return; }
        const s = b.size * G, c = [(b.x + b.size / 2) * G, (b.y + b.size / 2) * G, (b.z + b.size / 2) * G];
        for (const o of [ghostBox, ghostFill]) { o.visible = true; o.position.set(...c); o.scale.setScalar(s * 1.01); }
        const col = ok ? 0x4de2ff : 0xff4f7b; ghostBox.material.color.setHex(col); ghostFill.material.color.setHex(col);
    }
    return { group, show, ghost, meshes: () => group.children };
}
