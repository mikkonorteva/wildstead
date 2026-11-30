// How one looks, chosen (Mikko 30.11.2026: "pitäisi olla character välilehti josta voi säätää oman lookin" — "city
// systeemissä on character editor joka tallentuu"): City's look menu, here — oneself turning in a little view of one's
// own, and rows to change it by: the hair and its colour, the top, the bottom, the shoes and their soles, what else one
// wears, the skin, the lashes; Shuffle for one made up. What is chosen is said to set(key) at once (main.js: worn, and
// kept on the Kuukan account as City keeps it — kuukan.mine 'look').
//
//   const ed = lookEditor({ key, set })   key: the look now (core/look.js lookKey)
//   ed.el                                  the element to put in the panel
//   ed.dispose()                           its view let go of (a WebGL context of its own)
import * as THREE from 'three';
import { PEOPLE, randomLook, fixLook, lookKey, keyLook, OUTFITS, wearOutfit } from './core/look.js';
import { personOf, whenPeople, peopleHere } from './people.js';

const NAMES = { hair: ['Swept', 'Short', 'Ponytail', 'Bob', 'Long', 'Curly', 'Bun'], top: ['Hoodie', 'Tee', 'Jacket', 'Sweater', 'Shirt', 'Village vest', 'Wasteland jacket', 'Field jacket', 'Flannel'], bottom: ['Jeans', 'Skirt', 'Shorts', 'Cargo', 'Utility', 'Patched jeans'], shoes: ['Sneakers', 'Boots', 'Work boots'], acc: ['Glasses', 'Cap', 'Backpack', 'Headphones', 'Helmet'] };
const W = 300, H = 380;

export function lookEditor({ key, set }) {
    let now = keyLook(key) ? key : lookKey(randomLook(Math.random)), person = null, raf = 0, turn = 0, last = performance.now(), gone = false;
    const el = document.createElement('div'); el.className = 'looks';
    const canvas = document.createElement('canvas'); canvas.className = 'looks-view'; canvas.width = W * 2; canvas.height = H * 2;
    const rows = document.createElement('div'); rows.className = 'looks-rows';
    el.append(canvas, rows);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, W / H, 0.1, 50);
    camera.position.set(0, 1.0, 5.0); camera.lookAt(0, 0.9, 0);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 2.4));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(2, 4, 5); scene.add(sun);
    const stuff = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    // (a disc of floor under one's feet, lit at its edge)
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.04, 32), new THREE.MeshLambertMaterial({ color: 0x1a222c })); disc.position.y = -0.02; scene.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.012, 4, 48), new THREE.MeshBasicMaterial({ color: 0x4de2ff, toneMapped: false })); rim.rotation.x = Math.PI / 2; scene.add(rim);

    const dress = (wave = false) => {
        if (gone || !peopleHere()) return;
        if (person) { scene.remove(person.root); person.dispose(); }
        person = personOf(keyLook(now), stuff);
        person.move('Idle');
        if (wave) person.once('Wave');
        scene.add(person.root);
    };
    const tick = () => {
        if (gone) return;
        const t = performance.now(), seconds = Math.min(0.1, (t - last) / 1000);
        last = t; turn += seconds * 0.6;
        if (person) { person.root.rotation.y = Math.PI + Math.sin(turn) * 0.9; person.update(seconds); }   // facing one, turning to and fro
        { const w = canvas.clientWidth || W, h = canvas.clientHeight || H; if (canvas.width !== w * 2 || canvas.height !== h * 2) { renderer.setPixelRatio(2); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); } }
        renderer.render(scene, camera);
        raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const choose = (look) => { now = lookKey(fixLook(look)); show(); dress(true); set(now); };
    const button = (text, tip, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; if (tip) b.dataset.tooltip = tip; b.addEventListener('click', fn); return b; };
    function show() {
        const look = keyLook(now), P = PEOPLE.palettes;
        const row = (title, ...parts) => { const r = document.createElement('div'); r.className = 'looks-row'; const h = document.createElement('div'); h.className = 'mail-from'; h.textContent = title; r.append(h, ...parts); return r; };
        const pick = (field, names) => {   // ‹ name ›
            const wrap = document.createElement('div'); wrap.className = 'looks-pick';
            const step = (by) => button(by < 0 ? '‹' : '›', by < 0 ? 'The one before' : 'The next', () => choose({ ...look, [field]: (look[field] + by + names.length) % names.length }));
            const name = document.createElement('b'); name.textContent = names[look[field]];
            wrap.append(step(-1), name, step(1));
            return wrap;
        };
        const swatches = (field, colors) => {
            const wrap = document.createElement('div'); wrap.className = 'looks-swatches';
            colors.forEach((c, i) => { const s = button('', null, () => choose({ ...look, [field]: i })); s.style.background = c; s.setAttribute('aria-label', c); s.classList.toggle('on', look[field] === i); wrap.append(s); });
            return wrap;
        };
        const chips = document.createElement('div'); chips.className = 'looks-chips';
        NAMES.acc.forEach((name, i) => { const on = !!(look.acc & (1 << i)), b = button(name, on ? `Take off the ${name.toLowerCase()}` : `Put on the ${name.toLowerCase()}`, () => choose({ ...look, acc: look.acc ^ (1 << i) })); b.classList.toggle('on', on); chips.append(b); });
        const lashes = button('Lashes', 'Lashes, or none', () => choose({ ...look, lashes: look.lashes ? 0 : 1 })); lashes.classList.toggle('on', !!look.lashes);
        const blush = button('Blush', 'Cheek blush on or off', () => choose({ ...look, blush: look.blush ? 0 : 1 }));
        blush.classList.toggle('on', !!look.blush); blush.setAttribute('aria-pressed', String(!!look.blush));
        lashes.setAttribute('aria-pressed', String(!!look.lashes));
        const skin = swatches('skin', P.skin), lashChip = document.createElement('div'); lashChip.className = 'looks-chips'; lashChip.append(lashes, blush);
        const outfits = document.createElement('div'); outfits.className = 'looks-chips';
        OUTFITS.forEach(o => outfits.append(button(o.name, 'Wear this outfit', () => choose(wearOutfit(look, o.id)))));
        rows.replaceChildren(
            row('Outfits', outfits),
            row('Hair', pick('hair', NAMES.hair), swatches('hairColor', P.hair)),
            row('Top', pick('top', NAMES.top), swatches('topColor', P.cloth)),
            row('Bottom', pick('bottom', NAMES.bottom), swatches('bottomColor', [...P.cloth, ...P.denim])),
            row('Shoes', pick('shoes', NAMES.shoes), swatches('shoeColor', P.shoe), swatches('sole', P.sole)),
            row('Wearing', chips, swatches('accColor', P.cloth)),
            row('Skin', skin, lashChip),
            (() => { const r = document.createElement('div'); r.className = 'looks-row'; r.append(button('Shuffle', 'Someone made up', () => choose(randomLook(Math.random)))); return r; })());
    }
    show();
    whenPeople(() => dress(true));
    return {
        el,
        dispose() {
            gone = true; cancelAnimationFrame(raf);
            person?.dispose(); stuff.dispose(); disc.geometry.dispose(); disc.material.dispose(); rim.geometry.dispose(); rim.material.dispose();
            renderer.dispose(); renderer.forceContextLoss();
        },
    };
}
