// Finding company, on the screen (company.js): a bench for two by the home pier, where one says where one would like to
// go and waits — going about the island meanwhile —, and one line at the foot of the screen that says who is waiting, who
// asks, and what can be done about it. No list, no lobby.
//
//   const V = companyView({ C, scene, groundAt, lands, done, here, idle, menu, notice, cue })
//       lands: isle.js LANDS · done(mark) · here(): the island one is on, or null · idle(): nothing else is going on
//       go(land) one is rowed there · menu(name, rows, { clientX, clientY })
//   V.solids() · V.targets() · V.frame() · V.together(token, name)   what one can ask somebody · V.told(what, name, land)
import { kit, shade } from '../models/kit.js';
import { drawn } from '../models/draw.js';
import { TWO_BENCH } from '../isle/isle.js';
import { TUESDAY } from './company.js';

const CSS = `#company { position: fixed; left: 50%; bottom: 172px; transform: translateX(-50%); z-index: 32; display: none; align-items: center; gap: 10px; max-width: calc(100vw - 20px); box-sizing: border-box; padding: 7px 8px 7px 16px; border-radius: 12px; background: rgba(8, 13, 20, 0.9); border: 1px solid rgba(255, 201, 77, 0.5); color: #fff3d6; font: 600 15px/1.3 var(--read); }
#company.on { display: flex; } #company button { min-height: 40px; padding: 4px 13px; white-space: nowrap; border: 1px solid rgba(255, 255, 255, 0.25); border-radius: 9px; background: none; color: #fff3d6; font: 600 14px/1.2 var(--read); cursor: pointer; } #company button.go { background: #ffc94d; border-color: #ffc94d; color: #1d1a12; }
body.at-chart #company, body.talking #company, body.fighting #company, body.finale #company, body.starting #company { display: none; }
@media (max-width: 760px) { #company { bottom: 204px; width: calc(100vw - 20px); flex-wrap: wrap; justify-content: flex-end; padding: 7px 8px; gap: 6px; font-size: 14px; } #company span { flex: 1 1 100%; } #company button { min-height: 36px; } }
@media (max-height: 500px) { #company { bottom: 136px; padding: 3px 6px 3px 12px; } #company button { min-height: 32px; } }`;
export function companyView({ C, scene, groundAt, lands, done, here, idle, go, menu, notice, cue }) {
    const twos = lands.filter(l => l.two), byId = new Map(twos.map(l => [l.id, l])), [bx, bz] = TWO_BENCH, by = groundAt(bx, bz);
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
    const pill = Object.assign(document.createElement('div'), { id: 'company' }), words = document.createElement('span'); pill.append(words); document.body.append(pill);
    let shown = '', loan = null, last = { clientX: innerWidth / 2, clientY: innerHeight / 2 }, since = 0; addEventListener('pointerdown', (e) => { last = { clientX: e.clientX, clientY: e.clientY }; }, true);
    {   // two halves of a bench that do not quite match, and a sign
        const k = kit(['solid']), A = 0x3f8a86, B = 0xd9803c; for (const [x0, x1, c] of [[-0.92, -0.02, A], [0.02, 0.92, B]]) { for (let i = 0; i < 3; i++) k.box(x0, 0.42, -0.2 + i * 0.16, x1, 0.47, -0.06 + i * 0.16, shade(c, 0.95 + i * 0.05), { bevel: 0.01 }); for (let i = 0; i < 2; i++) k.box(x0, 0.62 + i * 0.18, -0.3, x1, 0.76 + i * 0.18, -0.25, c, { bevel: 0.01 }); for (const x of [x0 + 0.06, x1 - 0.12]) { k.box(x, 0, 0.18, x + 0.06, 0.42, 0.24, 0x5a4636); k.box(x, 0, -0.32, x + 0.06, 0.95, -0.26, 0x5a4636); } }
        k.box(1.35, 0, -0.34, 1.43, 1.75, -0.26, 0x5a4636); k.box(1.0, 1.3, -0.26, 1.78, 1.72, -0.22, 0xefe3c6, { bevel: 0.01 }); for (const x of [1.22, 1.56]) { k.lathe([[1.36, 0.01], [1.36, 0.075], [1.5, 0.05]], x < 1.4 ? A : B, { n: 8, x, z: -0.2, end: true }); k.lump([x, 1.58, -0.2], 0.055, 0.055, x < 1.4 ? A : B, 3, { sides: 8 }); }
        const g = drawn(k).group; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.position.set(bx, by, bz); g.rotation.y = 0.35; scene.add(g);
    }
    const nameOf = (l) => `${l.name}${done(l.mark) ? ' · done' : ''}`, over = (l) => go(l);
    const along = (a) => { C.along(a); cue('ui_quest'); notice(`You call to ${a.name}.`); };
    const lent = (l) => { loan = l.id; C.stop(); over(l); };
    function choose(l) {
        menu(l.name, [['Wait for somebody to come along', () => { C.wait(l.id); cue('ui_quest'); notice(`You are waiting for company for ${l.name}. Everybody who is here can see it. You need not sit still.`); }, 'main'], [`Take ${TUESDAY} along, on loan`, () => lent(l)]], last);
    }
    function open() { const asks = C.asks().filter(a => byId.has(a.land)); menu('Islands for two', [...asks.map(a => [`Go along with ${a.name} · ${byId.get(a.land).name}`, () => along(a), 'main']), ...twos.map(l => [nameOf(l), () => choose(l)])], last); }
    function say(text, buttons) {
        const key = text + buttons.map(b => b[0]).join('|'); if (key === shown) return; shown = key; pill.classList.toggle('on', !!text); words.textContent = text; for (const b of pill.querySelectorAll('button')) b.remove();
        buttons.forEach(([t, run], i) => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: t, className: i ? '' : 'go' }); b.addEventListener('click', (e) => { e.stopPropagation(); run(); }); pill.append(b); });
    }
    return {
        solids: () => [{ outline: [[bx - 1, bz - 0.4], [bx + 1, bz - 0.4], [bx + 1, bz + 0.4], [bx - 1, bz + 0.4]], base: by - 1, top: by + 0.9, box: [bx - 1, bz - 0.4, bx + 1, bz + 0.4] }],
        targets: () => (here()?.id !== 'home' ? [] : [{ kind: 'puzzle', key: 'shore.two', name: 'A bench for two', at: [bx, by, bz], r: 1, h: 1.1, rows: [['Ask for company', open]], look: 'A bench for two. The halves do not match, and only one of them is worn.' }]),
        together: (token, name) => menu(`With ${name}`, twos.map(l => [nameOf(l), () => { C.ask({ token }, l.id); notice(`You ask ${name} along to ${l.name}. They have a minute to make up their mind.`); }]), last),
        told(what, name, land) {
            const l = byId.get(land);
            if (what === 'came') { cue('fight_won'); notice(`${name} comes along. Somebody has already untied the boat.`); }
            if (what === 'no') notice(`${name} would rather not, just now.`); if (what === 'silent') notice(`No answer from ${name}. They may not have heard.`);
            if (what === 'here') setTimeout(() => { if (here() === l && C.mate()) notice(`${name} is here with you.`); }, performance.now() - since < 4000 ? 5500 : 300);
            if (what === 'left' && here() === l) notice(`${name} has gone. Everything is as the two of you left it.`);
        },
        frame() {
            const l = here(); if (l !== this.was) { this.was = l; since = performance.now(); } if (loan && C.land() === loan) { C.lend(true); loan = null; }
            if (!l || !idle()) { say('', []); return; }
            if (l.two) { if (C.mate() || C.lent() || performance.now() - since < 3500) say('', []); else say('It takes two. At home they can see that you are waiting.', [[`Ask for ${TUESDAY}`, () => C.lend(true)]]); return; }
            const a = C.asks().find(o => byId.has(o.land));
            if (a && l.id === 'home') say(`${a.name} ${a.me ? 'asks you along' : 'is waiting for company'} · ${byId.get(a.land).name}`, [['Go along', () => along(a)], ['Not now', () => C.not(a)]]);
            else if (C.waiting() && l.id === 'home') { const w = byId.get(C.waiting()); say(`Waiting for company · ${w.name}`, [[`Take ${TUESDAY}`, () => lent(w)], ['Stop waiting', () => C.stop()]]); }
            else { if (C.waiting()) C.stop(); say('', []); }
        },
        debug: { C, open, choose, pill, lent: (id) => lent(byId.get(id)) },
    };
}
