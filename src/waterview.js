// The waters, as they are seen (water.js says where they lie): one flat sheet over each, at the water's level, and
// drawn on it — in flat colours with edges, nothing blurred (as the grass is) — what water does:
//   three tones by how far out one is: the shallows pale, the deep dark, the line between them wandering a little;
//   a white lap at the shore that comes and goes, and one thin ring further out that follows it, broken;
//   short strokes that run with the current (faster in some lanes than in others) — on a lake, slow ripples adrift;
//   and now and then a glint, by day.
// A ford is pale right across: one sees where the river can be waded.
//
//   const water = waterView()     water.group: what to add to the scene;  water.tick(seconds, day): each frame
import * as THREE from 'three';
import { COURSES, LEVEL } from './water.js';
import { ISLE } from './place.js';
import { LANDS, shoreOf } from './isle/isle.js';

const UNDER = 3;   // how far the sheet goes in under the bank, metres
const uniforms = { uWaterTime: { value: 0 }, uSpark: { value: 1 }, uShallow: { value: new THREE.Color(0x7fd0cf) }, uMid: { value: new THREE.Color(0x45a3bd) }, uDeep: { value: new THREE.Color(0x2f7ca6) }, uLight: { value: new THREE.Color(0xa4e2e6) }, uFoam: { value: new THREE.Color(0xf4fcff) } };

function sheetOf(course) {
    const L = course.line, pos = [], flow = [], shore = [], rate = [], ford = [], index = [], y = LEVEL - course.sink;
    const fordAt = () => 0;   // (a place where it is waded: none yet — the shader keeps it pale right across)
    const put = (x, z, along, across, sh, f) => { pos.push(x, y, z); flow.push(along, across); shore.push(sh); rate.push(course.rate); ford.push(f); return pos.length / 3 - 1; };
    const side = (k) => { const a = L[Math.max(0, k - 1)], b = L[Math.min(L.length - 1, k + 1)], n = Math.hypot(b.x - a.x, b.z - a.z) || 1; return [-(b.z - a.z) / n, (b.x - a.x) / n]; };
    const rows = L.map((p, k) => {
        const n = side(k), inner = Math.max(p.hw * 0.4, p.hw - 3), f = fordAt(p.x, p.z);
        return [[-(p.hw + UNDER), -UNDER], [-inner, p.hw - inner], [0, p.hw], [inner, p.hw - inner], [p.hw + UNDER, -UNDER]].map(([o, sh]) => put(p.x + n[0] * o, p.z + n[1] * o, p.s, o, sh, f));
    });
    for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < 4; i++) index.push(rows[k][i], rows[k + 1][i + 1], rows[k + 1][i], rows[k][i], rows[k][i + 1], rows[k + 1][i + 1]);
    course.caps.forEach((cap, e) => {   // a rounded end: half a round of the same rings
        if (!cap) return;
        const k = e ? L.length - 1 : 0, p = L[k], n = side(k), t = e ? [n[1], -n[0]] : [-n[1], n[0]], inner = Math.max(p.hw * 0.4, p.hw - 3), N = 12, row = rows[k];
        let was = [row[2], e ? row[3] : row[1], e ? row[4] : row[0]];   // (the middle, the inner ring, the edge — on the side the round starts from)
        const s0 = e ? 1 : -1;
        for (let i = 1; i <= N; i++) {
            const a = (i / N) * Math.PI, c = Math.cos(a) * s0, s = Math.sin(a), dir = [n[0] * c + t[0] * s, n[1] * c + t[1] * s];
            const now = i === N ? [row[2], e ? row[1] : row[3], e ? row[0] : row[4]] : [row[2], put(p.x + dir[0] * inner, p.z + dir[1] * inner, p.s, 0, p.hw - inner, 0), put(p.x + dir[0] * (p.hw + UNDER), p.z + dir[1] * (p.hw + UNDER), p.s, 0, -UNDER, 0)];
            index.push(was[0], was[1], now[1], was[1], was[2], now[2], was[1], now[2], now[1]);
            was = now;
        }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setAttribute('aFlow', new THREE.Float32BufferAttribute(flow, 2));
    g.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 1));
    g.setAttribute('aRate', new THREE.Float32BufferAttribute(rate, 1));
    g.setAttribute('aFord', new THREE.Float32BufferAttribute(ford, 1));
    g.setIndex(index);
    g.computeBoundingSphere();
    return g;
}

// The home island's: the sea from the shore to the sky, and the streams and the pond with it — one level, one sheet;
// a square metre at a time near the shores (so the lap follows them), one great square round it all further out.
function seaSheet() {
    const pos = [], shore = [], index = [], OUT = 6000, FAR = 40;
    const put = (x, z, sh) => { pos.push(x, LEVEL, z); shore.push(sh); return shore.length - 1; };
    for (const { x0, z0, wide, deep } of LANDS) {
    const ids = new Map();
    const at = (i, j) => { const k = j * (wide + 1) + i; let id = ids.get(k); if (id === undefined) ids.set(k, id = put(x0 + i, z0 + j, -shoreOf(Math.min(x0 + i, x0 + wide - 1e-3), Math.min(z0 + j, z0 + deep - 1e-3)))); return id; };
    for (let j = 0; j < deep; j++) for (let i = 0; i < wide; i++) {
        if (shoreOf(x0 + i + 0.5, z0 + j + 0.5) > UNDER) continue;   // (well in under the land)
        const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
        index.push(a, d, b, a, c, d);
    }
    }
    const far = (x, z) => put(x, z, FAR), square = (a, b, c, d) => { const p = far(a, b), q = far(c, b), r = far(a, d), s = far(c, d); index.push(p, s, q, p, r, s); };
    // (round the islands' own sheets, which lie side by side from west to east: what is north and south of them all, and between them)
    const row = [...LANDS].sort((a, b) => a.x0 - b.x0), Z0 = Math.min(...row.map(l => l.z0)), Z1 = Math.max(...row.map(l => l.z0 + l.deep));
    square(-OUT, -OUT, OUT, Z0); square(-OUT, Z1, OUT, OUT);
    let from = -OUT; for (const l of row) { const to = l.x0 + l.wide; square(from, Z0, l.x0, Z1); if (l.z0 > Z0) square(l.x0, Z0, to, l.z0); if (l.z0 + l.deep < Z1) square(l.x0, l.z0 + l.deep, to, Z1); from = to; }
    square(from, Z0, OUT, Z1);
    const g = new THREE.BufferGeometry(), n = shore.length, zero = (k) => new THREE.Float32BufferAttribute(new Float32Array(n * k), k), up = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) up[i * 3 + 1] = 1;
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(up, 3));
    g.setAttribute('aFlow', zero(2)); g.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 1)); g.setAttribute('aRate', zero(1)); g.setAttribute('aFord', zero(1));
    g.setIndex(index); g.computeBoundingSphere();
    return g;
}

function waterStuff() {
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    m.shadowSide = THREE.FrontSide;
    m.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nattribute vec2 aFlow;\nattribute float aShore;\nattribute float aRate;\nattribute float aFord;\nvarying vec2 vFlow;\nvarying float vShore;\nvarying float vRate;\nvarying float vFord;\nvarying vec3 vWaterAt;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlow = aFlow; vShore = aShore; vRate = aRate; vFord = aFord; vWaterAt = (modelMatrix * vec4(position, 1.0)).xyz;');
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', `#include <common>
uniform float uWaterTime; uniform float uSpark; uniform vec3 uShallow; uniform vec3 uMid; uniform vec3 uDeep; uniform vec3 uLight; uniform vec3 uFoam;
varying vec2 vFlow; varying float vShore; varying float vRate; varying float vFord; varying vec3 vWaterAt;
float wHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`)
            .replace('#include <color_fragment>', `#include <color_fragment>
{
    float T = uWaterTime, river = step(0.01, vRate), px = length(fwidth(vWaterAt.xz)) * 0.7 + 1e-4;
    vec2 p = mix(vWaterAt.xz, vFlow, river);
    float shore = vShore, tone = mix(shore, min(shore, 1.0), vFord);
    // the tones: pale shallows, the deep dark, the lines between them wandering
    float wander = 0.38 * sin(p.x * 0.5 + T * 0.55) + 0.2 * sin(p.x * 1.6 - T * 0.8);
    vec3 c = mix(uShallow, uMid, smoothstep(1.8 - px, 1.8 + px, tone + wander));
    c = mix(c, uDeep, smoothstep(5.4 - px, 5.4 + px, tone + wander * 1.7));
    // strokes that run with the current: lanes across it, each at its own pace
    vec2 cell = vec2(5.2, 1.2);
    float lane = floor(p.y / cell.y);
    float pace = mix(0.2, vRate * (0.5 + 0.7 * wHash(vec2(lane, 3.0))), river);
    vec2 q = vec2((p.x - T * pace) / cell.x + wHash(vec2(lane, 9.0)) * 13.0, p.y / cell.y);
    vec2 id = floor(q), f = fract(q) - 0.5;
    float reach = 0.14 + 0.24 * wHash(id + 5.0);
    float r = length(vec2(max(abs(f.x) - reach, 0.0) * cell.x, f.y * cell.y));
    float stroke = (1.0 - smoothstep(0.07 - px, 0.07 + px, r)) * step(mix(0.9, 0.72, river), wHash(id)) * smoothstep(1.2 - px, 1.2 + px, shore);
    c = mix(c, uLight, stroke);
    // the shore: a ring that follows the lap, broken — and the lap itself, white
    float ringAt = 1.5 + 0.4 * sin(T * 0.7 + p.x * 0.33);
    float ring = (1.0 - smoothstep(0.065 - px, 0.065 + px, abs(shore - ringAt))) * step(0.1, sin(p.x * 0.8 + T * 0.3 + 2.0 * sin(p.x * 0.21)));
    c = mix(c, uLight, ring * (1.0 - vFord));
    float lap = 0.42 + 0.2 * sin(p.x * 1.1 + T * 1.4) + 0.1 * sin(p.x * 2.9 - T * 2.0);
    c = mix(c, uFoam, 1.0 - smoothstep(lap - px, lap + px, shore));
    // a glint, now and then
    vec2 sc = vWaterAt.xz / 2.1, sid = floor(sc);
    float sh = wHash(sid + 71.0);
    vec2 sf = fract(sc) - 0.5 - (vec2(wHash(sid + 1.0), wHash(sid + 2.0)) - 0.5) * 0.6;
    float glint = (1.0 - smoothstep(0.085 - px / 2.1, 0.085 + px / 2.1, abs(sf.x) + abs(sf.y))) * step(0.955, sh) * step(0.5, sin(T * (1.6 + sh * 2.4) + sh * 50.0)) * step(1.0, shore);
    c = mix(c, uFoam, glint * uSpark);
    diffuseColor.rgb = c;
}`)
            .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);');
    };
    m.customProgramCacheKey = () => 'village-water-1';
    return m;
}

export function waterView() {
    const group = new THREE.Group(), stuff = waterStuff();
    if (ISLE) { const sea = new THREE.Mesh(seaSheet(), stuff); sea.receiveShadow = true; sea.frustumCulled = false; group.add(sea); }
    for (const c of COURSES) { const mesh = new THREE.Mesh(sheetOf(c), stuff); mesh.receiveShadow = true; mesh.frustumCulled = c.kind !== 'river'; group.add(mesh); }
    return { group, tick(seconds, day = 1) { uniforms.uWaterTime.value = (uniforms.uWaterTime.value + seconds) % 3600; uniforms.uSpark.value = day; } };
}
