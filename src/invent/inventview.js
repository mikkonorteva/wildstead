// The inventions out in the world (rules and words: inventions.js): the workbench at home, what one sets up of them
// wherever one is, and three places on islands one has been on already that only one of them opens.
//
//   const V = inventView({ scene, groundAt, me, here, others, bright, count, marks, swap, claim, grant, idle, say, notice, cue, walkTo, near, fling, taken, notebook, make })
//       here(): the island one is on · others() → [[x, z], …] where the others stand · swap(takes, id, mark) → kept? · claim(mark, gives) → kept?
//       idle(): nothing else is going on · say(text): oneself, aloud · near(at, r, reach, run) · fling([x, y, z], long, high) · taken(x, z): somebody's ground · show(at, far): the view comes near
//   V.solids() · V.targets() · V.frame(seconds)
//   V.mix(a, b) → whether it was about them · V.use(id, target?) → whether it did anything
import * as THREE from 'three';
import { kit, shade } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { LANDS, SECRETS, WORKBENCH } from '../isle/isle.js';
import { hintFor, MADE, mix, notebook as pages, ODD, owed } from './inventions.js';
import { crowOf, fogOf } from './gadgetview.js';
import { THINGS } from '../things.js';

const WOOD = 0x9a734a, DARK = 0x5a4636, STONE = 0xa9a596, IRON = 0x4c5560, PAPER = 0xf4ecd6, COPPER = 0xb4703c;
export const PRIZES = {
    scarecrow: { gives: { coins: 120, things: { 'f.clock': 1 } }, says: '120 coins, and a long-case clock. A card: “Admitted: one guest, one coat. Counted: two. Nobody has complained.”' },
    fog: { gives: { coins: 120, things: { 'f.screen': 1 } }, says: '120 coins, a folding screen, and a logbook. The last page: “11:02, guest. 11:03, weather. 11:04, no guest, no weather. Nothing to report.”' },
    boots: { gives: { coins: 120, things: { 'f.armchair': 1 } }, says: '120 coins, and an armchair. A form: “If you are reading this, you are taller than we were told. Please correct your height below.”' },
};
const HIGH = 3.4, MIST_FOR = 24;

export function inventView(c) {
    const add = (k, at, yaw = 0, to = c.scene) => { const g = drawn(k).group; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.position.set(...at); g.rotation.y = yaw; to.add(g); return g; };
    const on = (x, z) => [x, c.groundAt(x, z), z], box = ([x, y, z], w, d, high) => ({ outline: [[x - w, z - d], [x + w, z - d], [x + w, z + d], [x - w, z + d]], base: y - 1, top: y + high, box: [x - w, z - d, x + w, z + d] });
    const sign = (text, w, h, [x, y, z]) => {
        const e = Object.assign(document.createElement('canvas'), { width: 512, height: Math.round(512 * h / w) }), g = e.getContext('2d'), rows = text.split('\n');
        g.fillStyle = '#efe3c6'; g.fillRect(0, 0, e.width, e.height); g.fillStyle = '#2f3a38'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(e.height * 0.5 / rows.length ** 0.85)}px Georgia, serif`; rows.forEach((r, i) => g.fillText(r, 256, e.height * (i + 0.53) / rows.length, 480));
        const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t })); m.position.set(x, y, z); c.scene.add(m); return m;
    };
    const land = (key) => LANDS.find(l => l.id === SECRETS[key][0]), done = (key) => !!c.marks()['sec.' + key], fixed = [];
    let busy = false, since = 0, clock = 0, beside = null;

    // ---- the workbench: not on anybody's ground ----
    const spot = WORKBENCH.find(p => !c.taken(...p)) ?? WORKBENCH[0], B = on(...spot);
    {
        const k = kit(['solid', 'glow']);
        for (let i = 0; i < 4; i++) k.box(-1, 0.84, -0.4 + i * 0.2, 1, 0.91, -0.215 + i * 0.2, shade(WOOD, 0.94 + (i % 2) * 0.1), { bevel: 0.012 });
        for (const x of [-0.92, 0.82]) for (const z of [-0.36, 0.26]) k.box(x, 0, z, x + 0.1, 0.84, z + 0.1, DARK); k.box(-0.92, 0.22, -0.34, 0.92, 0.27, 0.34, shade(WOOD, 0.8));
        for (const x of [-0.92, 0.84]) k.box(x, 0.9, -0.42, x + 0.08, 1.85, -0.34, DARK); k.box(-0.96, 1.05, -0.4, 0.96, 1.8, -0.36, shade(WOOD, 0.86), { bevel: 0.01 });
        k.rod([-0.7, 1.2, -0.33], [-0.7, 1.62, -0.33], 0.02, WOOD); k.box(-0.79, 1.6, -0.35, -0.61, 1.69, -0.29, IRON); k.rod([-0.4, 1.24, -0.33], [-0.4, 1.44, -0.33], 0.024, 0xb03c2c); k.rod([-0.4, 1.44, -0.33], [-0.4, 1.68, -0.33], 0.01, IRON);
        for (let i = 0; i < 5; i++) k.box(-0.16 + i * 0.11, 1.42 - i * 0.03, -0.35, -0.1 + i * 0.11, 1.66, -0.32, IRON); k.at({ x: 0.62, y: 1.45, z: -0.35, pitch: Math.PI / 2 }, () => k.lathe([[0, 0.13], [0.02, 0.15], [0.04, 0.1]], COPPER, { n: 14, end: true }));
        k.box(0.62, 0.91, 0.12, 0.9, 1.06, 0.36, IRON, { bevel: 0.02 }); k.box(0.62, 0.91, 0.38, 0.9, 1.06, 0.45, shade(IRON, 1.2), { bevel: 0.02 }); k.rod([0.76, 0.98, 0.45], [0.76, 0.98, 0.6], 0.02, IRON); k.rod([0.66, 0.98, 0.6], [0.86, 0.98, 0.6], 0.014, IRON);
        for (const s of [-1, 1]) k.at({ x: -0.38 + s * 0.13, y: 0.925, z: 0.12, roll: s * 0.06 }, () => k.box(-0.125, 0, -0.17, 0.125, 0.025, 0.17, PAPER)); for (let i = 0; i < 5; i++) k.box(-0.6, 0.957, 0.02 + i * 0.045, -0.44 + (i % 3) * 0.03, 0.961, 0.03 + i * 0.045, 0x5a6a72);
        k.on('glow', () => k.lump([0.36, 1.2, -0.08], 0.07, 0.09, 0xffd58a, 5, { sides: 8 })); k.rod([0.36, 0.91, -0.12], [0.36, 1.12, -0.1], 0.02, COPPER); k.lathe([[0.91, 0.09], [0.94, 0.09]], COPPER, { n: 10, x: 0.36, z: -0.12, end: true });
        add(k, B); fixed.push(box(B, 1, 0.42, 1.6));
    }
    // ---- The Years: a door for two persons ----
    const hut = {}; {
        const [, x, z] = SECRETS.scarecrow, at = hut.at = on(x, z), k = kit(['solid']);
        k.box(-1.3, 0, -1.1, 1.3, 2.3, -0.9, STONE, { bevel: 0.03 }); for (const s of [-1, 1]) k.box(Math.min(s * 1.3, s * 0.72), 0, -1.1, Math.max(s * 1.3, s * 0.72), 2.3, 1.1, shade(STONE, 0.95), { bevel: 0.03 }); k.box(-1.45, 2.3, -1.25, 1.45, 2.55, 1.25, shade(STONE, 0.82), { bevel: 0.05 }); k.box(-0.75, 0, -0.95, 0.75, 0.08, 1.05, shade(STONE, 0.7));
        add(k, at); const d = kit(['solid']); d.box(-0.74, 0, -0.07, 0.74, 2.3, 0.07, 0x5d7f80, { bevel: 0.02 }); for (const s of [-1, 1]) d.box(s * 0.36 - 0.2, 0.5, 0.06, s * 0.36 + 0.2, 1.8, 0.1, shade(0x5d7f80, 1.15), { bevel: 0.02 }); hut.door = add(d, [at[0], at[1], at[2] + 0.98]);
        sign('TWO PERSONS ONLY', 1.7, 0.26, [at[0], at[1] + 2.42, at[2] + 1.27]);
        hut.slabs = [-1.5, 1.5].map((dx) => { const p = on(x + dx, z + 2.9), s = kit(['solid']); s.lathe([[0, 0.62], [0.08, 0.62], [0.1, 0.56]], shade(STONE, 1.08), { n: 18, end: true }); for (const f of [-1, 1]) s.at({ x: f * 0.13, y: 0.1, z: 0 }, () => { s.box(-0.07, 0, -0.18, 0.07, 0.012, 0.04, DARK, { bevel: 0.004 }); s.box(-0.05, 0, 0.07, 0.05, 0.012, 0.17, DARK, { bevel: 0.004 }); }); return { at: p, g: add(s, p), low: 0 }; });
        fixed.push(box(at, 1.35, 1.12, 2.5)); hut.open = 0;
    }
    // ---- The Pond: a box that is being watched ----
    const post = {}; {
        const [, x, z] = SECRETS.fog; post.at = on(x, z); const p = on(x + 1.7, z - 0.9), k = kit(['solid']); k.rod([0, 0, 0], [0, 2.5, 0], 0.06, IRON); k.box(-0.2, 0, -0.2, 0.2, 0.1, 0.2, shade(IRON, 0.8)); add(k, p); fixed.push(box(p, 0.15, 0.15, 2.4));
        const e = kit(['solid']); e.box(-0.14, -0.13, -0.3, 0.14, 0.13, 0.22, 0xe9e6dc, { bevel: 0.03 }); e.rod([0, 0, 0.2], [0, 0, 0.34], 0.09, IRON, { n: 12 }); e.box(-0.17, 0.13, -0.2, 0.17, 0.16, 0.4, shade(0xe9e6dc, 0.85)); post.eye = add(e, [p[0], p[1] + 2.6, p[2]]); post.eye.rotation.order = 'YXZ';
        post.lens = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), new THREE.MeshBasicMaterial({ color: 0xff3a2a, toneMapped: false })); post.lens.position.set(0, 0, 0.345); post.eye.add(post.lens); fixed.push(box(post.at, 0.55, 0.42, 0.75));
    }
    // ---- The Shade: a pillar that is not worth the climb ----
    const pillar = {}; {
        const [, x, z] = SECRETS.boots, at = pillar.at = on(x, z), k = kit(['solid']); for (let i = 0; i < 4; i++) k.at({ y: i * HIGH / 4, yaw: (i % 2 ? 1 : -1) * 0.03 }, () => k.box(-1.25, 0, -1.25, 1.25, HIGH / 4 - 0.015, 1.25, shade(STONE, 0.9 + (i % 2) * 0.09), { bevel: 0.05 })); add(k, at); fixed.push(box(at, 1.25, 1.25, HIGH));
        sign('THERE IS NOTHING\nUP THERE', 1.5, 0.6, [at[0], at[1] + 1.6, at[2] + 1.28]);
    }
    // what each of them holds: a chest, its lid on a hinge
    const chest = ([x, y, z], yaw = 0) => { const k = kit(['solid']); k.box(-0.45, 0, -0.3, 0.45, 0.42, 0.3, WOOD, { bevel: 0.02 }); for (const s of [-0.32, 0.26]) k.box(s, 0, -0.31, s + 0.06, 0.43, 0.31, IRON); const g = add(k, [x, y, z], yaw), l = kit(['solid']); l.box(-0.47, 0, 0, 0.47, 0.16, 0.62, shade(WOOD, 1.1), { bevel: 0.03 }); for (const s of [-0.32, 0.26]) l.box(s, -0.01, -0.01, s + 0.06, 0.17, 0.635, IRON); l.box(-0.05, -0.08, 0.6, 0.05, 0.06, 0.65, COPPER); const lid = add(l, [0, 0.42, -0.31], 0, g); return { lid, at: [x, y, z], up: 0 }; };
    const chests = { scarecrow: chest([hut.at[0], hut.at[1] + 0.08, hut.at[2] + 0.45]), fog: chest(post.at), boots: chest([pillar.at[0], pillar.at[1] + HIGH, pillar.at[2] - 0.75]) };

    // ---- set up by oneself ----
    let crow = null, fogs = [], told = 0;
    const flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), nowhere = () => { if (crow) c.scene.remove(crow.g); crow = null; for (const f of fogs) f.f.gone(); fogs = []; };
    function stand(at, yaw) { if (crow) c.scene.remove(crow.g); crow = { g: crowOf(c.scene, at, yaw), at, land: c.here() }; c.cue('block_wood'); }
    function mist(at) { fogs.push({ f: fogOf({ scene: c.scene, bright: c.bright }, at, 3.4), at, left: MIST_FOR }); c.cue('empty_click'); }
    const fogged = (at) => fogs.some(f => f.left > 0 && flat(f.at, at) < 3.4), up = () => { const m = c.me(); return !!m && m.at[1] > pillar.at[1] + HIGH - 0.4 && flat(m.at, pillar.at) < 2; };
    const jump = () => { c.cue('trap_snap'); c.fling([pillar.at[0], pillar.at[1] + HIGH, pillar.at[2] + 0.45], 0.75, 1.7); };
    async function open(key) {
        if (busy) return;
        if (done(key)) { c.say('Empty. I have had what was in it.'); return; }
        if (key === 'fog' && !fogged(post.at)) { c.cue('ui_denied'); c.say(told++ % 2 ? 'I look away and try it from the side. It is not fooled.' : 'The lid snaps shut as I reach for it. The lens is looking straight at me.'); return; }
        busy = true;
        try { if (await c.claim('sec.' + key, PRIZES[key].gives)) { c.cue('chest_open'); c.cue('puzzle_done'); c.notice(`Inside: ${PRIZES[key].says}`); } else c.notice('It would not open. Try again in a moment.'); } finally { busy = false; }
    }

    // ---- made on the bench ----
    async function makeIt(id, takes) {
        if (busy) return; busy = true;
        try {
            c.cue('craft'); if (!await c.swap(takes, id, 'made.' + id.slice(4))) { c.notice('It would not hold together. Try again in a moment.'); return; }
            c.cue('puzzle_done'); c.say(MADE[id].said); c.notice(`Made: ${THINGS[id].name[0].toLowerCase()}${THINGS[id].name.slice(1)}. ${MADE[id].does}`);
        } finally { busy = false; }
    }
    const bench = (run) => c.near(B, 1.1, 2.6, run);
    return {
        solids: () => fixed,
        mix(a, b) {
            const m = mix(c.count, a, b, (id) => THINGS[id].tags); if (!m) return false;
            if (m.id && c.here()?.id !== 'home') c.say('That could work. It is a job for the workbench at home.'); else if (m.id) bench(() => makeIt(m.id, m.takes)); else c.say(m.says);
            return true;
        },
        use(id, t = null) {
            const m = c.me(), at = t?.key ?? ''; if (!m) return false;
            if (at === 'inv.bench') { bench(() => c.say(hintFor(id))); return true; }
            if (ODD[id]) return false;
            if (id === 'inv.boots') { if (at.startsWith('sec.boots')) c.near(pillar.at, 1.4, 3, jump); else if (m.on === 'ground') { m.vy = 11.5; m.on = 'air'; c.cue('trap_snap'); } return true; }
            const slab = /^sec\.slab(\d)/.exec(at), yaw = m.yaw + Math.PI, ahead = on(m.at[0] - Math.sin(m.yaw) * 1.2, m.at[2] - Math.cos(m.yaw) * 1.2);
            if (id === 'inv.scarecrow') {
                if (slab) { const s = hut.slabs[slab[1]]; c.near(s.at, 0.6, 1.9, () => { stand([s.at[0], s.at[1] + 0.1, s.at[2]], 0); c.say('Stand there. Look like somebody.'); }); }
                else if (crow) { c.scene.remove(crow.g); crow = null; c.cue('block_wood'); c.say('He folds up without a word. He is good like that.'); }
                else { stand(ahead, yaw); c.say(c.here()?.id === 'home' ? 'There. The gulls have gone to think about it.' : 'There. Now there are two of us.'); }
                return true;
            }
            if (id === 'inv.fog') { if (at.startsWith('sec.fog')) c.near(post.at, 0.8, 5, () => mist(post.at)); else { mist(on(m.at[0], m.at[2])); if (told++ % 3 === 0) c.say('I can hear everybody wondering where I am.'); } return true; }
            return false;
        },
        targets() {
            const l = c.here()?.id, out = [], t = (key, name, at, r, h, rows, look) => out.push({ kind: 'puzzle', key, name, at, r, h, rows, look });
            if (l === 'home') t('inv.bench', 'A workbench', B, 1.1, 1.3, [['Open the notebook', c.notebook]], 'A workbench. A vice, a few tools, and a notebook somebody has left open. Every page has a question mark on it. Two things from the bag might go together here.');
            if (crow && crow.land === c.here()) t('inv.crow', 'A folding scarecrow', crow.at, 0.5, 1.8, [['Take it down', () => { if (crow) { c.scene.remove(crow.g); crow = null; c.cue('block_wood'); } }]], 'He looks very like somebody. I keep almost saying good evening.');
            if (l === SECRETS.scarecrow[0]) {
                hut.slabs.forEach((s, i) => t('sec.slab' + i, 'A round slab', s.at, 0.62, 0.25, [['Stand on it', () => c.walkTo([s.at[0], s.at[2]])]], 'A round slab with two footprints on it. There is another one just like it.'));
                if (hut.open > 0.8) t('sec.scarecrow.box', 'A chest', [hut.at[0], hut.at[1], hut.at[2] + 0.9], 0.7, 0.9, [['Open it', () => open('scarecrow')]], 'A chest, on its own in a very small room.');
                else t('sec.scarecrow', 'A stone door', [hut.at[0], hut.at[1], hut.at[2] + 0.9], 0.8, 2.2, [['Knock', () => { c.cue('hit_mark'); c.say('“How many are you?” asks the sign, more or less. One, I am afraid.'); }]], 'A stone door. TWO PERSONS ONLY. There are two round slabs in front of it.');
            }
            if (l === SECRETS.fog[0]) {
                t('sec.fog.box', 'A box', post.at, 0.6, 0.7, [['Open it', () => open('fog')]], 'A box with a lid. It is not locked. It just does not like being opened while somebody is looking.');
                t('sec.fog.eye', 'A camera on a pole', [post.at[0] + 1.7, post.at[1], post.at[2] - 0.9], 0.3, 2.7, [['Wave', () => c.say('I wave. It nods. I wish it had not.')]], 'A camera on a pole. It turns when I do. It cannot see through a wall, I suppose, or through weather.');
            }
            if (l === SECRETS.boots[0]) {
                t('sec.boots', 'A pillar', pillar.at, 1.4, HIGH, [...(c.count('inv.boots') && !up() ? [['Jump up', jump, 'main']] : []), ['Try to climb it', () => c.say('It has been greased. Who greases a pillar with nothing on it?')]], 'A pillar. THERE IS NOTHING UP THERE, it says, in large and rather hurried letters.');
                t('sec.boots.box', 'Something on top of it', chests.boots.at, 0.6, 0.6, [['Open it', () => (up() ? open('boots') : c.say('I can see the lid from here. That is all I can do from here.'))]], 'There is something up there. It is chest-shaped.');
            }
            return out;
        },
        frame(seconds) {
            const m = c.me(), l = c.here(); clock += seconds; since += seconds; if (!m || !l) return;
            if (since > 2.5 && !busy && c.idle()) { since = 0; const o = owed(c.marks(), c.count)[0]; if (o) { busy = true; c.grant({ things: { [o]: 1 } }).then((ok) => { if (ok) { c.cue('ui_find'); c.notice(ODD[o].got); } }).finally(() => { busy = false; }); } }
            if ((crow && crow.land !== l)) nowhere();
            for (const f of fogs) { f.left -= seconds; if (f.left <= 0) f.f.end(); f.f.frame(seconds); } fogs = fogs.filter(f => !f.f.over);
            for (const [key, h] of Object.entries(chests)) { const want = done(key) ? 1 : 0; h.up += (want - h.up) * Math.min(1, seconds * 5); h.lid.rotation.x = -1.75 * h.up; }
            {   // near one of the places: seen from close by
                const key = Object.keys(SECRETS).find(k => SECRETS[k][0] === l.id && Math.hypot(m.at[0] - SECRETS[k][1], m.at[2] - SECRETS[k][2]) < 6.5) ?? null, p = { scarecrow: hut, fog: post, boots: pillar }[key]?.at;
                if (key && key !== beside) c.show([p[0], p[1] + 1, p[2] + 1.4], key === 'boots' ? 13 : 11); beside = key;
            }
            if (l.id === SECRETS.scarecrow[0]) {
                const people = [m.at, ...c.others().map(p => [p[0], 0, p.at(-1)]), ...(crow ? [crow.at] : [])]; let n = 0;
                for (const s of hut.slabs) { const down = people.some(p => flat(p, s.at) < 0.75); if (down) n++; if (down && s.low < 0.05 && !s.was) c.cue('plate_click'); s.was = down; s.low += ((down ? 1 : 0) - s.low) * Math.min(1, seconds * 8); s.g.position.y = s.at[1] - s.low * 0.06; }
                if (n === 2 && !hut.wide) { hut.wide = true; c.cue('vault_door'); c.notice('Something under the slabs counts to two. The door goes down into the ground.'); }
                if (done('scarecrow')) hut.wide = true; hut.open += ((hut.wide ? 1 : 0) - hut.open) * Math.min(1, seconds * 1.4); hut.door.position.y = hut.at[1] - hut.open * 2.28;
            }
            if (l.id === SECRETS.fog[0]) {
                const blind = fogged(post.at), e = post.eye.position, want = blind ? Math.sin(clock * 2.2) * 1.6 : Math.atan2(m.at[0] - e.x, m.at[2] - e.z), turn = Math.atan2(Math.sin(want - post.eye.rotation.y), Math.cos(want - post.eye.rotation.y));
                post.eye.rotation.y += turn * Math.min(1, seconds * 4); post.eye.rotation.x = blind ? 0.25 : Math.atan2(e.y - m.at[1] - 1.2, Math.max(1, Math.hypot(m.at[0] - e.x, m.at[2] - e.z))); post.lens.material.color.setHex(blind ? 0x6a5a3a : 0xff3a2a);
                if (blind && !post.was) c.say('It turns this way, and that way. It has lost me.'); post.was = blind;
            }
            if (l.id === SECRETS.boots[0] && m.on !== 'ground' && m.on !== 'air' && m.at[1] > pillar.at[1] + 0.9 && flat(m.at, pillar.at) < 2.3 && !m.flung) { m.strength = 0; m.on = 'air'; m.vy = 0; if (clock - (pillar.said ?? -9) > 5) { pillar.said = clock; c.say('It has been greased. Who greases a pillar with nothing on it?'); } }
        },
        pages: () => pages(c.marks(), c.count),
        debug: { B, hut, post, pillar, chests, open, up, crow: () => crow, fogs: () => fogs, land },
    };
}
