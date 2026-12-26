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
import { seaBreeze } from './atmosphere.js';
import { COURSES, LEVEL } from './water.js';
import { ISLE } from './place.js';
import { LANDS, shoreOf } from './isle/isle.js';

const UNDER = 3;   // how far the sheet goes in under the bank, metres
const uniforms = { uWaterTime: { value: 0 }, uSpark: { value: 1 }, uSeaBreeze: seaBreeze };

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
    // (round the islands' own sheets: everything between their edges that is none of them)
    const edges = (a, n) => [...new Set([-OUT, OUT, ...LANDS.flatMap(l => [l[a], l[a] + l[n]])])].sort((p, q) => p - q), X = edges('x0', 'wide'), Z = edges('z0', 'deep');
    for (let j = 0; j + 1 < Z.length; j++) for (let i = 0; i + 1 < X.length; i++) if (!LANDS.some(l => X[i] >= l.x0 && X[i] < l.x0 + l.wide && Z[j] >= l.z0 && Z[j] < l.z0 + l.deep)) square(X[i], Z[j], X[i + 1], Z[j + 1]);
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
uniform float uWaterTime; uniform float uSpark; uniform float uSeaBreeze;
varying vec2 vFlow; varying float vShore; varying float vRate; varying float vFord; varying vec3 vWaterAt;
float wHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`)
            .replace('#include <color_fragment>', `#include <color_fragment>
{
    float T = uWaterTime, river = step(0.01, vRate), px = length(fwidth(vWaterAt.xz)) * 0.7 + 1e-4;
    vec2 p = mix(vWaterAt.xz, vFlow, river);
    float shore = vShore, tone = mix(shore, min(shore, 1.0), vFord);
    // Bands of shallow and deep water. Keep their edges crisp close by, wider than a pixel
    // in the distance. On a river the small waves follow the same current as the strokes.
    vec2 tile = p - vec2(T * vRate * .35, 0.0);
    float wave = sin(tile.x*.8 + T*.6 + sin(tile.y*.39)) + sin(tile.y*1.1 + tile.x*.4 - T*.32);
    float ripple = sin(tile.y*4.3 + sin(tile.x*1.7 + T*.32) + sin(tile.y*2.7 + T*.7));
    float detail = 1.0 - smoothstep(.3, 1.2, px);
    float edge = tone + .21 * wave + .085 * ripple * detail;
    vec3 deep = mix(vec3(.016,.145,.202), vec3(.012,.194,.296), uSeaBreeze);
    vec3 c = mix(vec3(.155,.62,.535), vec3(.042,.359,.395),
                 .46 * smoothstep(.75,2.1,edge) + .54 * smoothstep(1.38-px,1.45+px,edge));
    c = mix(c, deep, .42 * smoothstep(1.4,8.0,edge) + .58 * smoothstep(4.35-px,4.52+px,edge + .36 * wave));
    float lit = .32*step(.33,wave) + .26*step(1.12,wave) + .4*step(.84,ripple);
    c *= .93 + .14 * mix(.35, lit, detail);
    // strokes that run with the current: lanes across it, each at its own pace
    vec2 cell = vec2(5.2, 1.2);
    float lane = floor(p.y / cell.y);
    float pace = mix(0.2, vRate * (0.5 + 0.7 * wHash(vec2(lane, 3.0))), river);
    vec2 q = vec2((p.x - T * pace) / cell.x + wHash(vec2(lane, 9.0)) * 13.0, p.y / cell.y);
    vec2 id = floor(q), f = fract(q) - 0.5;
    float reach = 0.14 + 0.24 * wHash(id + 5.0);
    float r = length(vec2(max(abs(f.x) - reach, 0.0) * cell.x, f.y * cell.y));
    float stroke = (1.0 - smoothstep(0.07 - px, 0.07 + px, r)) * step(mix(0.9, 0.72, river), wHash(id)) * smoothstep(1.2 - px, 1.2 + px, shore);
    // the shore: a ring that follows the lap, broken — and the lap itself, white
    float ringAt = 1.5 + 0.4 * sin(T * 0.7 + p.x * 0.33);
    float ring = (1.0 - smoothstep(0.065 - px, 0.065 + px, abs(shore - ringAt))) * step(0.1, sin(p.x * 0.8 + T * 0.3 + 2.0 * sin(p.x * 0.21)));
    // a glint, now and then
    vec2 sc = vWaterAt.xz / 2.1, sid = floor(sc);
    float sh = wHash(sid + 71.0);
    vec2 sf = fract(sc) - 0.5 - (vec2(wHash(sid + 1.0), wHash(sid + 2.0)) - 0.5) * 0.6;
    float glint = (1.0 - smoothstep(0.085 - px / 2.1, 0.085 + px / 2.1, abs(sf.x) + abs(sf.y))) * step(0.955, sh) * step(0.5, sin(T * (1.6 + sh * 2.4) + sh * 50.0)) * step(1.0, shore);
    float foam = 1.0 - smoothstep(.09-px, .21+px, abs(edge - .17));
    float lap = (.32 + .67 * smoothstep(-.82,.38,wave)) * foam + .35 * ring;
    c = mix(c, vec3(.78,.97,.89), clamp(lap, 0.0, 1.0) * (1.0 - vFord));
    float grazing = pow(max(0.0, 1.0 - abs(normalize(cameraPosition - vWaterAt).y)), 3.0);
    vec3 reflected = mix(vec3(.26,.51,.69), vec3(.55,.82,1.0), uSeaBreeze);
    c = mix(c, reflected, grazing * .58);
    float stripe = smoothstep(.95,1.0,ripple) * smoothstep(.81,1.56,wave) * detail;
    c += vec3(.30,.31,.26) * (.27 * stroke + (.5 * stripe + glint) * uSpark);
    diffuseColor.rgb = c;
}`)
            .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);');
    };
    m.customProgramCacheKey = () => 'village-water-2';
    return m;
}

export function waterView() {
    const group = new THREE.Group(), stuff = waterStuff();
    if (ISLE) { const sea = new THREE.Mesh(seaSheet(), stuff); sea.receiveShadow = true; sea.frustumCulled = false; group.add(sea); }
    for (const c of COURSES) { const mesh = new THREE.Mesh(sheetOf(c), stuff); mesh.receiveShadow = true; mesh.frustumCulled = c.kind !== 'river'; group.add(mesh); }
    return { group, tick(seconds, day = 1) { uniforms.uWaterTime.value = (uniforms.uWaterTime.value + seconds) % 3600; uniforms.uSpark.value = day; } };
}
