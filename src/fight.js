// A fight, on the screen (the rules: combat.js — a turn at a time, on the metre squares of the ground). It begins
// when one of the Hollow gets to one (haunt.js), with those of them that are near — and with those of us who stand
// near enough (Mikko 30.11.2026: "Viholliset pitää olla että voi taistella yhdessä"): each of us their own turn.
//
// On one's turn: the squares one can still walk to are lit — a click on one goes there (a point a square): blue, those
// one could still shoot or strike from with what is left, amber the rest. A click on one of them MARKS it (Tab goes from
// one to the next): it is in the panel, with what to aim at, how carefully, and the chance and the cost of it; a
// second click on it, or F, does it — with a blow in hand one goes up to it first. The weapons one carries are along the
// bottom, a click takes another in hand (two points); Space ends the turn, and what is not spent is kept as guard.
// Then they come. When one side is down it is over: what was shot is gone from the bag, what was learnt is kept.
// One who is down is not dead (combat.js: "what that means comes later") — for now one comes to in the village.
//
// Together: the one who began it HOLDS it — throws every die (combat.js: rand), moves the Hollow, and tells the room
// what came of each thing done (the whole of the fight and what happened: { t: 'fight' }). The others in it do what
// they do on their own turn by telling the holder ({ t: 'fightDo' }) and seeing what came of it with everyone else;
// those near who are not in it see the Hollow go where the fight takes them. One who has had enough runs for it on
// their turn, and the rest fight on.
//
//   const fight = fighting({ scene, layer, horde, who, body, blocked, groundY, project, menu, notice, heard, over, draw, team })
//       body: one's own — at() → [x, y, z]; walk(places) → a promise; face([x, z]); strike(kind: 'melee' | 'shot' | 'throw'); stop()
//       menu(title, rows, e): the list of things to do, where the pointer is (main.js)
//       over(outcome: 'won' | 'lost' | 'fled'): told when it is done
//       team: { token, name() (as the others see one), room, mates() → [{ token, name, at: [x, z], sheet, held }], placeOf(token) → [x, z] | null } — or null: alone
//       fx: what is seen of a shot, a blow, a blast (fightfx.js) · place: what stands about there to be fought with (stageview.js) — or null: nothing does
//   fight.inHand() → the weapon one fights with · fight.on() · fight.begin(ids, shot) · fight.click(e, target, ground) · fight.hover(e, target, ground) · fight.key(k) → handled?
//       shot: the shot one began it with, through one's own eyes (shot.js) — { at: id | null, part, dmg, crit }: one goes first, and its hit is taken
//   fight.pick(e) → the id of the one of them the pointer is on: by its figure on the screen, or its name over its head
//   fight.frame() each frame (the names and bars over heads keep to them)
import * as THREE from 'three';
import { BANDAGE, PARTS, WEAPONS, WIELD, fighterOf, foeOf, startFight, opened, whoseTurn, reachOf, chanceOf, partingsOf, barrelChance, act, foeTurn, outcomeOf, shotsLeft, spentFromBag, clear, coverOf, watchOf, AIM, damageRange, skillPreview, kickPreview } from './combat.js';
import { ISLE } from './place.js';
import { REACTIONS, SKILLS, canDodge, intent, withinArc } from './tactics.js';
import { wayOf, BARREL, KICK, TOPPLE, inTheWay, stageOf } from './stage.js';
import { HEAVIES, SET_OFF, cellsOf, heavyWhy } from './heavyfight.js';
import { BOARD, DIG, GRENADE, PUNT, bankOf, boardWhy, digWhy, moreToCome, puntPath, shelterOf, withWorks, workAt } from './works.js';
import { BOARDS, ICONS, OFF, SPADE, heavyView } from './heavyfightview.js';
import { THINGS } from './sheet.js';
import { iconOf } from './icons.js';
import { fogCells, GADGETS, gadgetWhy, preyOf } from './invent/gadgets.js';
import { gadgetView } from './invent/gadgetview.js';
import { HOLLOW } from './hollows.js';
import { SIGHT } from './lookout.js';

const JOIN = 16, AWAY = 9, CALM = 25;   // how near the others of them (and of us) must be to be in it, metres; how far from all of them one must be to run for it; how long they then let one be, seconds
const TURN_WAIT = 45, LOST_HOLDER = 90;   // seconds the holder waits on one of us before their turn is ended for them; seconds without a word from the holder before one takes it the fight is gone
const keyOf = (c) => `${c[0]},${c[1]}`, mid = (c) => [c[0] + 0.5, c[1] + 0.5];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const wait = (seconds) => new Promise(done => setTimeout(done, seconds * 1000));
const most = (p, seconds) => Promise.race([p, wait(seconds)]);   // (what is shown is waited for — not for ever: whatever became of it, the fight goes on)
// What the people one fights say as they put it down. (What it means is found out later: nobody explains it.)
const BARKS = { yield: ['All right! All right. We only came for my sister.', 'Do not shoot. She is seven. She has a green ribbon.', 'I am putting it down. Look. Would you open that door, and look?', 'We were in there ourselves. In March.', 'Go on, then. You have got the coat for it.'] };
const nameOf = (id) => (id === 'fists' ? 'Fists' : THINGS[id]?.name ?? id);

export function fighting({ scene, layer, horde, who, body, blocked, groundY, project, menu, notice, heard, over, draw, team = null, hurt = null, fx, place = null, bright = () => 1 }) {   // hurt(): how much of one's health is gone as it begins, 0…1 (wounds carried from the last one: main.js) — or null: none is
    const self = team?.token ?? 'me';
    let fight = null, busy = false, reach = null, hot = null, gained = { melee: 0, aim: 0 }, downed = 0;
    let marked = null, sure = false, part = 'torso', aimedAt = 0, then = null;   // whom one has marked; whether one did it oneself (a click on it does it, then); where one aims, how carefully; what one does having got there
    let taken = 0;   // what one has lost since one's own last turn
    let holding = false, inIt = false, fid = null, heardAt = 0, chain = Promise.resolve(), turnTimer = null;
    const watched = new Map();   // fights near that one is not in: fid → { ids, chain }
    const tags = new Map();   // fighter id → its name and bar over its head
    const send = (extra) => team?.room.send({ t: 'fight', fid, holder: self, state: fight, ...extra });

    // — what is drawn on the ground: the squares one can go to, the one pointed at and the way to it, a ring under each who fights —
    const flat = new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2);
    const cells = new THREE.InstancedMesh(flat, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false }), 625);
    const way = new THREE.InstancedMesh(flat, new THREE.MeshBasicMaterial({ color: 0xb8f5ff, transparent: true, opacity: 0.55, depthWrite: false }), 24);
    // …and, red, the squares their arms are raised over: where they come down on their next turn (stage.js)
    const marks = new THREE.InstancedMesh(flat, new THREE.MeshBasicMaterial({ color: 0xff2f1f, transparent: true, opacity: 0.5, depthWrite: false, depthTest: false }), 200);
    // The thin cross stays visible against both movement colours and on grass.
    const slash = new THREE.PlaneGeometry(0.64, 0.075).rotateX(-Math.PI / 2);
    const danger = [-1, 1].map(side => {
        const mesh = new THREE.InstancedMesh(slash.clone().rotateY(side * Math.PI / 4),
            new THREE.MeshBasicMaterial({ color: 0xffd5aa, transparent: true, opacity: 0.87, depthWrite: false }), 200);
        mesh.renderOrder = 4; mesh.frustumCulled = false; mesh.visible = false;
        scene.add(mesh);
        return mesh;
    });
    // …and what a heavy weapon one is about to use would do something in (heavyfight.js)
    const aimed = new THREE.InstancedMesh(flat, new THREE.MeshBasicMaterial({ color: 0xffc26a, transparent: true, opacity: 0.5, depthWrite: false, depthTest: false }), 300);
    let aiming = null;   // which of them: chosen, and not used yet
    for (const m of [cells, way, marks, aimed]) { m.count = 0; m.frustumCulled = false; m.renderOrder = 3; m.visible = false; scene.add(m); }
    const ringShape = new THREE.RingGeometry(0.4, 0.5, 36).rotateX(-Math.PI / 2), rings = new Map();
    const ringOf = (id, mine) => {
        if (!rings.has(id)) { const r = new THREE.Mesh(ringShape, new THREE.MeshBasicMaterial({ color: mine ? 0x4de2ff : 0xff4f7b, transparent: true, opacity: 0.9, depthTest: false })); r.renderOrder = 5; scene.add(r); rings.set(id, r); }
        return rings.get(id);
    };
    const at4 = new THREE.Matrix4(), BLUE = new THREE.Color(0x4de2ff), AMBER = new THREE.Color(0xffa63d);
    function lay(mesh, list, up = 0.07) {
        mesh.count = Math.min(list.length, mesh.instanceMatrix.count);
        for (let i = 0; i < mesh.count; i++) { const [x, z] = mid(list[i]); at4.makeTranslation(x, groundY(x, z) + up, z); mesh.setMatrixAt(i, at4); }
        mesh.instanceMatrix.needsUpdate = true; mesh.visible = mesh.count > 0;
    }

    // — the panel: whose turn, how one is, what is in hand, what one carries —
    const hud = el('div'); hud.id = 'fight'; hud.style.display = 'none';
    const head = el('div', 'fight-head'), round = el('span', 'fight-round'), turnOf = el('span', 'fight-turn'), said = el('span', 'fight-said');
    head.append(round, turnOf, said);
    const bars = el('div', 'fight-bars'), hp = el('div', 'fight-hp'), hpFill = el('i'), hpText = el('b'), ap = el('div', 'fight-ap'), apText = el('b');
    { const bar = el('div', 'fight-bar'); bar.append(hpFill); hp.append(el('label', null, 'Health'), bar, hpText); }
    const pips = el('div', 'fight-pips'); ap.append(el('label', null, 'AP'), pips, apText);
    bars.append(hp, ap);
    const target = el('div', 'fight-target');
    const arms = el('div', 'fight-arms'), inHand = el('div', 'fight-hand');
    const doing = el('div', 'fight-do'), endB = el('button', 'fight-end'), watchB = el('button', 'fight-run fight-watch'), runB = el('button', 'fight-run', 'Run for it');
    endB.type = runB.type = watchB.type = 'button'; watchB.addEventListener('click', () => doAct({ kind: 'watch' })); endB.innerHTML = 'End turn <kbd>Space</kbd>';
    endB.addEventListener('click', () => endTurn()); runB.addEventListener('click', () => runFor());
    let tray = null;
    const defB = el('button', 'fight-run', 'Defend');
    defB.type = 'button';
    function toggleTray(which) {
        if (!mineNow()) return;
        tray = tray === which ? null : which;
        aiming = null;
        refresh();
    }
    defB.addEventListener('click', () => toggleTray('defend'));
    doing.append(runB, watchB, defB, endB);
    const carried = el('div', 'fight-carried'); carried.append(arms, inHand);
    hud.append(head, target, bars, carried, doing);
    const hint = el('div'); hint.id = 'fight-hint';
    const flash = el('div'); flash.id = 'fight-flash';
    document.body.append(hud, flash); layer.append(hint);

    const ground = (by = null) => withWorks(fight, blocked, by), hands = { get blocked() { return ground(me()); }, get pit() { return place?.pit; } };   // (as it is now: dug, built, broken — works.js)
    const mineNow = () => !!fight && inIt && !busy && whoseTurn(fight).id === self && !outcomeOf(fight);
    const me = () => fight.fighters[self];
    const mate = (id) => id !== self && fight?.fighters[id]?.side === 'us';
    function tagOf(f) {
        if (!tags.has(f.id)) { const t = el('div', 'fight-tag' + (f.side === 'us' ? ' us' : '')), bar = el('div', 'fight-bar'), fill = el('i'); bar.append(fill); t.append(el('span', null, f.id === self ? 'You' : f.side === 'us' ? f.name : f.name.replace(/^An? /, '')), bar); layer.append(t); tags.set(f.id, { t, fill }); }
        return tags.get(f.id);
    }
    let turnTold = null;
    function refresh() {
        if (!fight || !inIt) return;
        const m = me(), w = WEAPONS[m.weapon], whose = whoseTurn(fight), done = outcomeOf(fight);
        if (!mineNow()) tray = null;
        hud.classList.toggle('tactical', !!fight.tactics);
        defB.hidden = !fight.tactics;
        defB.disabled = !mineNow() || m.ap < 2;
        defB.textContent = tray === 'defend' ? 'Defend ▴' : 'Defend ▾';
        if (whose.id !== turnTold) {
            turnTold = whose.id;
            if (fight.tactics && whose.id === self) { part = 'torso'; aimedAt = 0; }
            if (whose.id === self && !done) heard.cue('fight_turn');
        }
        round.textContent = `Round ${fight.round}${moreToCome(fight) ? ` · next wave: ${fight.stage.waves[0].round}` : ''}`;
        turnOf.textContent = done ? 'Over' : whose.id === self ? 'Your turn' : whose.side === 'us' ? `${whose.name}’s turn` : 'Their turn';
        turnOf.className = 'fight-turn' + (whose.id === self && !done ? ' mine' : '');
        hpFill.style.width = `${Math.round(100 * m.hp / m.most)}%`; hpFill.className = m.hp / m.most < 0.34 ? 'low' : '';
        hpText.textContent = `${m.hp} / ${m.most}`;
        pips.replaceChildren(...Array.from({ length: m.apMost }, (_, i) => el('i', i < m.ap ? 'on' : '')));
        apText.textContent = whose.id === self ? `${m.ap}${m.freeStep ? ' + step' : ''}` : m.reaction ? REACTIONS[m.reaction].name : m.watch ? 'on watch' : m.guard ? `guard ${m.guard}` : '0';
        inHand.replaceChildren(el('b', null, nameOf(m.weapon)), el('span', null, `${w.kind === 'melee' ? 'a blow' : 'a shot'} ${w.dmg[0]}–${w.dmg[1]}${w.burst ? ` × ${w.burst}` : ''} · ${w.ap} points${w.ammo ? ` · ${m.ammo} ${THINGS[w.ammo].name.toLowerCase()}` : ''}${m.hurt.arms ? ' · arm hurt: aims worse' : ''}${m.hurt.legs ? ' · leg hurt: half pace' : ''}`));
        if (fight.tactics) {
            const status = [m.hurt.arms && 'Wounded arm', m.hurt.legs && 'Half pace'].filter(Boolean).join(' · ');
            inHand.lastChild.textContent = status || SKILLS[m.weapon]?.[3] || inHand.lastChild.textContent;
        }
        arms.replaceChildren(...m.arms.map((id) => {
            const b = el('button', 'fight-arm' + (id === m.weapon ? ' held' : '')), a = WEAPONS[id], left = a.ammo ? shotsLeft(m)[a.ammo] ?? 0 : null;
            b.type = 'button'; b.innerHTML = id === 'fists' ? '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 11c0-2 1-3 2.5-3S11 9 11 9V7.5C11 6 12 5 13.2 5s2.2 1 2.2 2.5V9c.4-.6 1-1 1.8-1 1.2 0 2 1 2 2.3V14c0 3.5-2.5 6-6 6h-1c-3.5 0-6.2-2.5-6.2-6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>' : iconOf(id);
            b.dataset.tooltip = `${nameOf(id)} — ${a.dmg[0]}–${a.dmg[1]}${a.burst ? ` × ${a.burst}` : ''}, ${a.ap} points${a.ammo ? `, ${left} left` : ''}${id === m.weapon ? '' : ` · ${WIELD} points to take in hand`}`;
            if (a.ammo) { b.append(el('em', left ? '' : 'none', String(left))); }
            b.disabled = !mineNow() || id === m.weapon || m.ap < WIELD;
            b.addEventListener('click', () => doAct({ kind: 'wield', weapon: id }));
            return b;
        }));
        if (m.bandages > 0) {
            const b = el('button', 'fight-arm'); b.type = 'button'; b.innerHTML = iconOf('bandage'); b.append(el('em', '', String(m.bandages)));
            b.dataset.tooltip = `Bandage — gives back ${BANDAGE.heals}, ${BANDAGE.ap} points`;
            b.disabled = !mineNow() || m.hp >= m.most || m.ap < BANDAGE.ap;
            b.addEventListener('click', () => doAct({ kind: 'bandage' })); arms.append(b);
        }
        // the heavy things one has picked up there: a click takes one up, a click on the ground uses it
        if (aiming && !mineNow()) aiming = null;
        for (const k of fight.stage?.kit ?? []) {
            const h = HEAVIES[k.id], b = el('button', 'fight-arm lent' + (aiming === k.id ? ' held' : '')); b.type = 'button'; b.innerHTML = ICONS[k.id]; b.append(el('em', k.left ? '' : 'none', String(k.left)));
            b.dataset.tooltip = `${h.name} — ${h.does}. ${h.ap} points, ${k.left} left`;
            b.disabled = !mineNow() || !k.left || m.ap < h.ap;
            b.addEventListener('click', () => { tray = null; aiming = aiming === k.id ? null : k.id; said.textContent = aiming ? `${h.name}: click where. (Again here: put it away.)` : ''; lay(aimed, []); refresh(); }); arms.append(b);
        }
        for (const [id, left, icon, tip] of [...(fight.stage?.dig ? [['dig', null, SPADE, 'Dig beside you: a trench to lie in, and its earth a bank on the far side']] : []), ...(fight.stage?.dig || fight.stage?.boards ? [['board', fight.stage.boards, BOARDS, 'Boards: something to get behind']] : [])]) {
            const b = el('button', 'fight-arm lent' + (aiming === id ? ' held' : '')); b.type = 'button'; b.innerHTML = icon; if (left !== null) b.append(el('em', left ? '' : 'none', String(left)));
            b.dataset.tooltip = `${WORK[id][2]} — ${WORK[id][0].ap} points. ${tip}`; b.disabled = !mineNow() || left === 0 || m.ap < WORK[id][0].ap;
            b.addEventListener('click', () => { tray = null; aiming = aiming === id ? null : id; said.textContent = aiming ? `${WORK[id][2]}: click a square beside you. (Again here: leave it.)` : ''; refresh(); }); arms.append(b);
        }
        for (const id of m.kit ?? []) {   // what one has invented (invent/gadgets.js)
            const G = GADGETS[id], used = G.once ? m.used?.includes(id) : m.sprung, b = el('button', 'fight-arm lent' + (aiming === id ? ' held' : '')); b.type = 'button'; b.innerHTML = iconOf(id);
            b.dataset.tooltip = `${G.name} — ${G.ap} points. ${G.does}${used ? (G.once ? '. Used: once a fight' : '. Once a turn') : ''}`; b.disabled = !mineNow() || used || m.ap < G.ap;
            b.addEventListener('click', () => { tray = null; aiming = aiming === id ? null : id; said.textContent = aiming ? `${G.name}: click one of the lit squares. (Again here: put it away.)` : ''; refresh(); }); arms.append(b);
        }
        if (fight.stage?.charges?.length) {
            const b = el('button', 'fight-arm lent'); b.type = 'button'; b.innerHTML = OFF; b.append(el('em', '', String(fight.stage.charges.length)));
            b.dataset.tooltip = `Set off the charges — ${SET_OFF} point`; b.disabled = !mineNow() || m.ap < SET_OFF; b.addEventListener('click', () => doAct({ kind: 'detonate' })); arms.append(b);
        }
        heavies.sync(fight.stage); lay(aimed, WORK[aiming] ? workRound() : GADGETS[aiming] ? gadgetRound() : []);
        endB.disabled = !mineNow(); runB.disabled = !mineNow();
        const eye = watchOf(m); watchB.style.display = !fight.tactics && w.kind === 'shot' ? '' : 'none'; watchB.disabled = !mineNow() || !!eye.refused;
        watchB.innerHTML = `Keep watch${eye.shots ? ` · ${eye.shots} ${eye.shots > 1 ? 'shots' : 'shot'}` : ''} <kbd>V</kbd>`; watchB.title = 'Ends your turn, gun up: you shoot at whichever of them comes near.';
        document.body.classList.toggle('fight-many', foesUp().length > 5);   // (a crowd: names only over the one marked and the one pointed at)
        if (!foeUp(marked) || (!sure && mineNow())) {
            const nearest = nearestFoe();
            if (fight.tactics && nearest !== marked) { part = 'torso'; aimedAt = 0; }
            marked = nearest; sure = false;
        }
        for (const f of Object.values(fight.fighters)) {
            const tag = tagOf(f);
            tag.t.classList.toggle('warning', !!(fight.tactics && f.plan && !f.down));
            tag.fill.style.width = `${Math.round(100 * f.hp / f.most)}%`;
            tag.t.classList.toggle('down', f.down); tag.t.classList.toggle('turn', f.id === whose.id && !done); tag.t.classList.toggle('marked', f.id === marked && !done);
            const ring = ringOf(f.id, f.side === 'us');
            ring.visible = !f.down; ring.material.opacity = f.id === whose.id || f.id === marked ? 0.95 : 0.4; if (f.side !== 'us') ring.material.color.setHex(f.id === marked ? 0xffc24a : 0xff4f7b);
        }
        showReach();
        showPlans(); showTarget();   // (what a blow would take is known once the squares are)
        draw();
        if (then && mineNow()) { const t = then; then = null; if (foeUp(t.target)) setTimeout(() => doAct(t), 0); }
    }
    // — the one marked: who it is, where to aim, how carefully, and what that comes to —
    // In a village one sees only what is to be seen from where one stands (or any of us does): the others are somewhere.
    const inSight = (f) => !fight.sight || f.side === 'us' || f.down || Object.values(fight.fighters).some(o => o.side === 'us' && !o.down && (Math.hypot(o.at[0] - f.at[0], o.at[1] - f.at[1]) < SIGHT.near || clear(o.at, f.at, ground())));
    const foeUp = (id) => { const f = fight?.fighters[id]; return !!f && f.side === 'them' && !f.down && inSight(f); };
    const foesUp = () => Object.values(fight.fighters).filter(f => f.side === 'them' && !f.down && inSight(f)).sort((a, b) => Math.hypot(a.at[0] - me().at[0], a.at[1] - me().at[1]) - Math.hypot(b.at[0] - me().at[0], b.at[1] - me().at[1]));
    const nearestFoe = () => foesUp()[0]?.id ?? null;
    function mark(id) { if (fight.tactics && id !== marked) { part = 'torso'; aimedAt = 0; } marked = id; sure = true; aimedAt = Math.min(aimedAt, AIM.most); refresh(); }
    function another(way = 1) { const l = foesUp(); if (!l.length) return; const i = l.findIndex(f => f.id === marked); mark(l[(i + way + l.length) % l.length].id); }
    const partName = (f, p) => (f.kind === 'strider' && p === 'head' ? 'Eye' : p === 'torso' ? 'Body' : PARTS[p].name);
    const blasts = () => (fight.stage?.bombs ?? []).flatMap(b => { const out = [], R = Math.ceil(GRENADE.reach); for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) if (Math.hypot(x, z) <= GRENADE.reach) out.push([b.at[0] + x, b.at[1] + z]); return out; });   // (where a grenade lies: it goes off there)
    const attacks = () => [...blasts(), ...Object.values(fight.fighters).filter(f => f.plan && !f.down && f.orderType !== 'rally' && f.side === 'them').flatMap(f => f.plan)];
    const redNow = () => new Set(attacks().map(keyOf));
    // what doing it would be now: { chance, ap, why?, action, first? (the square one goes to first, with a blow in hand) } or { refused }
    function shotNow(p = part, aimed = aimedAt) {
        const f = fight.fighters[marked], m = me(), c = chanceOf(fight, self, marked, p, { blocked, aimed }), action = { kind: 'attack', target: marked, part: p, aimed };
        if (!c.refused) return { ...c, action };
        if (c.refused !== 'too far' || !reach) return c;
        const w = WEAPONS[m.weapon], red = redNow(), cost = w.ap + (p === 'torso' ? 0 : 1) + aimed; let best = null;
        for (const r of reach.values()) {
            if (r.from === null || r.cost + cost > m.ap || Math.hypot(r.at[0] - f.at[0], r.at[1] - f.at[1]) > w.reach + 0.05) continue;
            const bad = (red.has(keyOf(r.at)) ? 1 : 0) + (fight.stage?.fire?.[keyOf(r.at)] ? 2 : 0);
            if (!best || bad < best.bad || (bad === best.bad && r.cost < best.r.cost)) best = { r, bad };
        }
        if (!best) return { refused: 'cannot strike' };
        const there = chanceOf(from(best.r.at), self, marked, p, { blocked, aimed });
        return there.refused ? c : { ...there, ap: there.ap + best.r.cost, action, first: best.r.at };
    }
    const from = (at, ap = me().ap) => ({ ...fight, fighters: { ...fight.fighters, [self]: { ...me(), at, ap } } });   // (as if one stood there)
    function fire() {
        if (!mineNow() || !foeUp(marked)) return;
        const s = shotNow();
        if (s.refused) { said.textContent = WHY[s.refused] ?? ''; return; }
        if (s.ap > me().ap) { said.textContent = WHY['not enough points']; return; }
        if (s.first) { then = s.action; doAct({ kind: 'move', to: s.first }); } else doAct(s.action);
    }
    function showTarget() {
        const f = fight.fighters[marked], on = mineNow(), many = foesUp().length;
        target.style.display = foeUp(marked) ? '' : 'none'; if (!foeUp(marked)) return;
        const button = (cls, html, run, off = false, tip = '') => { const b = el('button', cls); b.type = 'button'; b.innerHTML = html; b.disabled = !on || off; if (tip) b.title = tip; b.addEventListener('click', run); return b; };
        const name = el('div', 'fight-who'), fill = el('i'), bar = el('div', 'fight-bar'); bar.append(fill); fill.style.width = `${Math.round(100 * f.hp / f.most)}%`; fill.className = 'low';
        const ails = [f.hurt.legs && 'half pace', f.hurt.arms && 'aims worse', f.stun && 'off for a turn'].filter(Boolean).join(' · ');
        name.append(el('b', null, f.name.replace(/^An? /, '').replace(/^./, c => c.toUpperCase())), bar, el('span', null, `${f.hp} / ${f.most}${ails ? ' · ' + ails : ''}`));
        if (many > 1) name.append(button('fight-next', 'Next <kbd>Tab</kbd>', () => another()));
        const dear = (n) => { const c = shotNow(part, n); return !c.refused && c.ap > me().ap; };   // (aim one cannot pay for is let go of)
        while (on && aimedAt && dear(aimedAt)) aimedAt--;
        const s = shotNow(), plain = shotNow(part, 0), more = s.refused || plain.refused ? aimedAt * AIM.each : s.chance - plain.chance, rows = el('div', 'fight-parts');
        for (const p of Object.keys(PARTS)) { const c = shotNow(p); rows.append(button('fight-part' + (p === part ? ' held' : ''), `${partName(f, p)}<em>${c.refused ? '—' : c.chance + ' %'}</em>`, () => { part = p; sure = true; refresh(); }, false, { head: f.head ? `Hurts it most: ${f.head} times as much` : 'Half as much again, and often critical', legs: 'A good hit, and it walks at half pace', arms: 'A good hit, and it drops what it was about to do' }[p] ?? '')); }
        rows.append(button('fight-part aim' + (aimedAt ? ' held' : ''), `Aim${aimedAt ? ' +' + aimedAt : ''}<em>+${more} %</em>`, () => { aimedAt = aimedAt >= AIM.most || dear(aimedAt + 1) ? 0 : aimedAt + 1; refresh(); }, false, `Each point spent on it: ${AIM.each} in a hundred more`));
        const canKick = fight.stage && besideMe(f.at) && f.kind !== 'strider';
        if (canKick) rows.append(button('fight-part', `Kick it<em>${KICK.ap} pts</em>`, () => doAct({ kind: 'kick', target: marked }), me().ap < KICK.ap, 'Always lands, and throws it'));
        rows.append(s.refused ? button('fight-fire', `${WHY[s.refused] ?? s.refused}`, () => {}, true)
            : button('fight-fire', `${s.first ? 'Go and strike' : WEAPONS[me().weapon].kind === 'melee' ? 'Strike' : 'Shoot'} · ${s.chance} %<em>${s.ap} points${s.why?.cover ? ' · in cover' : ''}</em> <kbd>F</kbd>`, () => fire(), s.ap > me().ap, s.ap > me().ap ? WHY['not enough points'] : ''));
        if (!fight.tactics) { target.replaceChildren(name, rows); return; }

        const m = me(), w = WEAPONS[m.weapon], info = el('small', 'fight-intent', intent(f));
        if (f.plan) info.classList.add('danger');
        name.insertBefore(info, name.querySelector('button'));
        const actions = el('div', 'fight-parts'), attack = rows.lastElementChild;
        if (!s.refused) {
            const at = s.first ?? m.at, range = damageRange(m, f, part, Math.hypot(at[0] - f.at[0], at[1] - f.at[1]));
            const cover = s.why.shield ? ' · shield' : s.why.cover ? ' · cover' : '';
            attack.querySelector('em').textContent = range.join('–') + (w.burst ? ' × ' + Math.min(m.ammo, w.burst) : '') + ' dmg · ' + s.ap + ' AP' + cover;
        } else attack.textContent = ({ 'nothing to shoot': 'Out of ammo', 'no clear shot': 'Blocked', 'cannot strike': 'Out of reach' })[s.refused] ?? s.refused;
        actions.append(attack);
        const preview = (b, cells, tip) => {
            b.dataset.tooltip = tip;
            b.addEventListener('pointerenter', () => { if (!aiming && on) { lay(aimed, cells, 0.13); draw(); } });
            b.addEventListener('pointerleave', () => { if (!aiming) { lay(aimed, []); draw(); } });
        };
        const spec = SKILLS[m.weapon];
        if (spec) {
            const plan = skillPreview(fight, self, marked, blocked);
            const [label, cost, , tip] = spec;
            const extra = plan.refused === 'skill spent' ? 'used' : plan.refused === 'too far' ? 'out of reach' :
                plan.refused ?? ((plan.chance ? plan.chance + '% · ' : plan.victims.length > 1 ? plan.victims.length + ' foes · ' : '') + cost + ' AP');
            const b = button('fight-part skill', label + '<em>' + extra + '</em>', () => doAct(plan.action), !!plan.refused || cost > m.ap);
            preview(b, plan.victims?.map(o => o.at) ?? [], tip);
            actions.append(b);
        }
        if (canKick) {
            const b = rows.lastElementChild, push = kickPreview(fight, self, marked, blocked, place?.pit);
            const outcome = ({ one: 'collision', wall: 'wall', thing: 'obstacle', pit: 'pit' })[push?.into];
            b.innerHTML = 'Kick<em>' + KICK.ap + ' AP' + (outcome ? ' · ' + outcome : '') + '</em>';
            preview(b, push?.steps ?? [], 'Push the target away. A collision deals extra damage.');
            actions.append(b);
        }
        const label = (part === 'torso' ? 'Aim' : partName(f, part)) + (aimedAt ? ' +' + aimedAt : '');
        actions.append(button('fight-part' + (tray === 'aim' || aimedAt || part !== 'torso' ? ' held' : ''), label + (tray === 'aim' ? ' ▴' : ' ▾'), () => toggleTray('aim')));
        target.replaceChildren(name, actions);
        if (tray === 'aim') target.append(rows);
        if (tray === 'defend') {
            const choices = el('div', 'fight-parts reactions');
            const option = (title, cost, tip, choose, off) => {
                const b = button('fight-part', title + '<em>' + cost + '</em>', choose, off);
                b.dataset.tooltip = tip;
                choices.append(b);
                return b;
            };
            for (const mode of ['brace', 'dodge', ...(w.kind === 'melee' ? ['counter'] : [])]) {
                const r = REACTIONS[mode];
                option(r.name, r.ap + ' AP', r.tip, () => mode === 'dodge' ? toggleTray('dodge') : doAct({ kind: 'react', mode }), m.ap < r.ap || (mode === 'dodge' && ![...reach.values()].some(t => canDodge(fight, m, t.at, ground(m)))));
            }
            if (w.kind === 'shot') {
                const eye = watchOf(m), arc = wayOf(m.at, f.at);
                const cost = eye.shots ? eye.shots * w.ap + ' AP' : w.ap + ' AP';
                option('Watch', cost, 'Shoot when enemies move in any direction. Shortcut V.', () => doAct({ kind: 'watch' }), !!eye.refused);
                const b = option('Focus', cost, 'Full accuracy in the marked direction only.', () => doAct({ kind: 'watch', arc }), !!eye.refused);
                preview(b, [...reach.values()].filter(r => r.from !== null && withinArc(m.at, arc, r.at)).map(r => r.at), b.dataset.tooltip);
            }
            choices.append(el('small', null, 'Ends your turn'));
            target.append(choices);
        }
        if (tray === 'dodge') target.replaceChildren(el('div', 'fight-intent', 'Pick a lit tile to dodge into. This ends your turn. Esc to cancel.'));
    }
    // which of them the pointer is on: their name over their head, or their figure as it is seen — a small one within a
    // hand's breadth, a tall one all of it: its body, its legs, not the grass between them
    function pick(e) {
        if (!fight || !inIt) return null;
        const box = layer.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top; let best = null, named = null;
        for (const f of Object.values(fight.fighters)) {
            if (f.side !== 'them' || f.down || !inSight(f)) continue;
            const t = tags.get(f.id)?.t;
            if (t && t.style.display !== 'none') { const b = t.getBoundingClientRect(); if (e.clientX > b.left - 4 && e.clientX < b.right + 4 && e.clientY > b.top - 4 && e.clientY < b.bottom + 4 && (!named || f.id === marked)) named = f.id; }
            const w = positionOf(f.id); if (!w) continue;
            const tall = f.kind === 'great' ? 2.7 : f.kind === 'turret' ? 1.3 : f.kind === 'drone' ? 1.6 : 1.65, rods = horde.hull?.(f.id) ?? [[[w[0], w[1] + 0.25, w[2]], [w[0], w[1] + tall, w[2]], f.kind === 'great' ? 0.7 : 0.45]];
            for (const [a, b, thick] of rods) {
                const p = project(a), q = project(b), up = project([a[0], a[1] + 1, a[2]]); if (!p || !q || !up) continue;
                const metre = Math.max(8, Math.hypot(up[0] - p[0], up[1] - p[1]) * 1.25), l2 = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 || 1, u = Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / l2));
                const d = Math.hypot(p[0] + (q[0] - p[0]) * u - x, p[1] + (q[1] - p[1]) * u - y) / Math.max(13, thick * metre);
                if (d < 1 && (!best || d < best.d)) best = { id: f.id, d };
            }
        }
        return best?.id ?? named;
    }
    const showPlans = () => {
        const atRisk = [...new Map(attacks().map(c => [keyOf(c), c])).values()];
        marks.material.depthTest = !!fight.tactics;
        lay(marks, atRisk, 0.11);
        for (const mesh of danger) lay(mesh, fight.tactics ? atRisk : [], 0.12);
        if (fight.tactics && mineNow() && atRisk.some(c => keyOf(c) === keyOf(me().at))) {
            turnOf.textContent = 'Move off red';
        }
    };
    const worldNow = () => ({ blocked, rand: Math.random, dry: place?.dry ?? null, pit: place?.pit ?? null });
    // What of the place the pointer is on: a barrel, a dead tree — where it is on the screen, not on the ground behind it.
    const thingAt = (e) => {
        if (!fight?.stage) return null;
        const box = layer.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
        let best = null;
        for (const [kind, list, tall] of [['bomb', fight.stage.bombs ?? [], 0.5], ['barrel', fight.stage.barrels, 0.9], ['snag', fight.stage.snags, 2.4]]) for (const o of list) {
            const [cx, cz] = mid(o.at), g = groundY(cx, cz), a = project([cx, g, cz]), b = project([cx, g + tall, cz]);
            if (!a || !b) continue;
            const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1))), d = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y);
            const near = Math.max(12, Math.abs(b[1] - a[1]) * (kind === 'snag' ? 0.12 : 0.4), kind === 'bomb' ? 20 : 0);
            if (d < near && (!best || d < best.d)) best = { kind, id: o.id, at: o.at, d };
        }
        return best;
    };
    // where a click with one of the heavy ones would put it: the square of who is pointed at, or of the ground
    const toOf = (target, ground) => { const f = target && fight.fighters[target.key]; return f && !f.down ? [...f.at] : ground ? [Math.floor(ground[0]), Math.floor(ground[1])] : null; };
    const sights = { get blocked() { return ground(); }, clear: (a, b) => clear(a, b, ground()) };
    const WORK = { dig: [DIG, digWhy, 'Dig'], board: [BOARD, boardWhy, 'Barricade'] };   // (by hand: chosen like a thing lent, and done to a square beside one)
    const whyWork = (to) => WORK[aiming][1](fight, me(), to, hands);
    const workRound = () => [-1, 0, 1].flatMap(dx => [-1, 0, 1].map(dz => [me().at[0] + dx, me().at[1] + dz])).filter(c => !whyWork(c));
    const gadgetRound = () => { const out = [], n = GADGETS[aiming].far; for (let x = -n; x <= n; x++) for (let z = -n; z <= n; z++) { const c = [me().at[0] + x, me().at[1] + z]; if (!gadgetWhy(fight, me(), aiming, c, hands)) out.push(c); } return out; };
    const besideMe = (at) => Math.hypot(at[0] - me().at[0], at[1] - me().at[1]) <= KICK.reach;
    function showReach() {
        hot = null; lay(way, []); hint.style.display = 'none';
        if (!mineNow()) { reach = null; lay(cells, []); return; }
        reach = reachOf(fight, self, { blocked });
        const go = aiming ? [] : [...reach.values()].filter(r => r.from !== null && (tray !== 'dodge' || canDodge(fight, me(), r.at, ground(me())))), left = me().ap - WEAPONS[me().weapon].ap;
        lay(cells, go.map(r => r.at)); go.slice(0, cells.count).forEach((r, i) => cells.setColorAt(i, r.cost <= left ? BLUE : AMBER)); if (cells.instanceColor) cells.instanceColor.needsUpdate = true;
    }
    // where one in it stands: oneself, one of us (where they were last seen), one of them
    const positionOf = (id) => {
        if (id === self) return body.at();
        if (fight?.fighters[id]?.decoy) { const [x, z] = mid(fight.fighters[id].at); return [x, groundY(x, z), z]; }
        const w = mate(id) ? team?.placeOf(id) : horde.where(id);
        return w ? [w[0], groundY(w[0], w[1]), w[1]] : null;
    };
    function frame() {
        if (!fight) return;
        if (!holding && inIt && performance.now() - heardAt > LOST_HOLDER * 1000) { notice('No word from the others for a long while: whatever became of that fight, you are out of it.'); finishMine('fled'); return; }
        if (!inIt) return;
        const beat = 0.5 + 0.5 * Math.sin(performance.now() / 260);
        marks.material.opacity = fight.tactics ? 0.53 + 0.16 * beat : 0.26 + 0.24 * beat;   // (seen through the grass, and over one's own feet: it matters)
        const labels = [];
        for (const f of Object.values(fight.fighters)) {
            const where = positionOf(f.id);
            if (!where) continue;
            const ring = rings.get(f.id), unseen = fight.sight && !inSight(f);
            if (fight.sight && f.side === 'them') { horde.veil?.(f.id, unseen); if (ring) ring.visible = !unseen; }
            if (unseen) { const t = tags.get(f.id); if (t) t.t.style.display = 'none'; continue; }
            if (ring) { ring.position.set(where[0], groundY(where[0], where[2]) + 0.09, where[2]); ring.scale.setScalar(({ strider: 4.2, great: 1.7 }[f.kind] ?? 1) * (f.id === whoseTurn(fight).id || f.id === marked ? 1 + beat * 0.12 : 1)); }
            const tag = tags.get(f.id), p = project([where[0], where[1] + tallOf(f), where[2]]);
            if (!tag) continue;
            tag.t.style.display = p && !f.down ? 'flex' : 'none';
            if (p && !f.down) labels.push({ t: tag.t, x: p[0], y: p[1] });
        }
        // Keep adjacent name tags readable. Pack from the lowest tag upwards, without measuring DOM in the loop.
        if (fight.tactics) labels.sort((a,b) => b.y - a.y);
        for (const [i, label] of labels.entries()) {
            if (fight.tactics) for (let j = 0; j < i; j++) {
                const prev = labels[j];
                if (Math.abs(label.x - prev.x) < 70 && Math.abs(label.y - prev.y) < 31) label.y = prev.y - 31;
            }
            label.t.style.transform = 'translate(' + label.x.toFixed(0) + 'px, ' + label.y.toFixed(0) + 'px) translate(-50%, -100%)';
        }
    }
    function float(id, text, cls = '') {
        const where = positionOf(id), p = where && project([where[0], where[1] + 1.7, where[2]]);
        if (!p) return;
        const f = el('div', 'fight-float ' + cls, text);
        f.style.left = `${p[0].toFixed(0)}px`; f.style.top = `${p[1].toFixed(0)}px`;
        layer.append(f);
        setTimeout(() => f.remove(), 1300);
    }
    const heavies = heavyView({ scene, groundY, fx, cue: (n, at) => heard.cue(n, at), at: positionOf, body, self });
    const gadgets = gadgetView({ scene, groundY, bright });
    const tallOf = (f) => (f?.kind === 'strider' ? 5.4 : 2.05);
    const placeOf = (id) => { const w = positionOf(id); return w ? [w[0], w[2]] : null; };

    // — what happened, shown: each thing in its turn (the same for everyone in it: what the holder said happened) —
    async function play(events) {   // (a slip in the showing must not stop the fight: the turn would never pass)
        try { await show(events); if (fight) place?.works?.sync(fight.stage); } catch (err) { console.error('fight: showing what happened failed', err); refresh(); }
        if (fight) gadgets.sync(fight);
    }
    // Where on them something lands, in the world; and which way it came.
    const partAt = (id, part = 'torso') => { const p = positionOf(id), tall = { great: 1.65, strider: 3.4 }[fight.fighters[id]?.kind] ?? 1; return p && [p[0], p[1] + { head: 1.6, torso: 1.1, arms: 1.2, legs: 0.45 }[part] * tall, p[2]]; };
    const wayFrom = (a, b) => { const d = [b[0] - a[0], 0, b[2] - a[2]], l = Math.hypot(...d) || 1; return d.map(v => v / l); };
    const cellAt = (c, up = 0) => { const [x, z] = mid(c); return [x, groundY(x, z) + up, z]; };
    // More than a few of them: they come on together, and are not waited for one by one — only for whoever is about to
    // strike, or to be struck, and for all of them before one's own turn.
    const walking = new Map(), crowded = () => Object.values(fight.fighters).filter(f => f.side === 'them' && !f.down).length > 4;
    const arrived = async (...ids) => { for (const id of ids) if (walking.has(id)) { await walking.get(id); walking.delete(id); } };
    // What is dug, built, broken and thrown (works.js; drawn by worksview.js). → whether it was one of these
    async function worked(e, by, pause) {
        const W = place?.works, hand = () => { const p = positionOf(e.who); return p && [p[0], p[1] + 1.5, p[2]]; };
        if (e.kind === 'work' || e.kind === 'roof') { W?.show(e); if (e.kind === 'roof') said.textContent = 'The roof comes down.'; return true; }
        if (e.kind === 'heavy' && (e.weapon === 'grenade' || e.weapon === 'bottle')) {
            const to = cellAt(e.to); if (e.who === self) { body.face([to[0], to[2]]); await most(body.strike('throw'), 2); }
            await most(W?.show({ kind: 'threw', cell: e.to, what: e.weapon }, hand()) ?? wait(0.4), 1.5); return true;
        }
        if (e.kind === 'dug') {
            const at = mid(e.cell); if (e.who === self) { body.face(at); await most(body.strike('dig'), 2); } else await pause(0.4);
            heard.cue(e.built ? 'block_wood' : 'dig_earth', cellAt(e.cell)); return true;
        }
        if (e.kind === 'clawed') { horde.face(e.who, mid(e.cell)); await most(horde.strike(e.who), 0.7); return true; }
        if (e.kind === 'lobbed' || e.kind === 'threw') {
            horde.face(e.who, mid(e.cell)); await most(horde.throwing(e.who), 0.7); await most(W?.show(e, hand()) ?? wait(0.4), 1.5);
            if (e.kind === 'lobbed') { float(e.who, 'Catch!', 'heal'); said.textContent = 'A grenade. It goes off on their next turn: get clear of the red, or kick it away.'; } return true;
        }
        if (e.kind === 'punted') { if (e.who === self) { body.face(placeAt(W, e.id)); await most(body.strike('kick'), 1); } await most(W?.show(e) ?? wait(0.3), 1.2); refresh(); return true; }
        if (e.kind === 'smashed') { W?.show(e); return true; }
        if (e.kind === 'ranged') {
            const from = positionOf(e.who), to = cellAt(e.cell, 1.1); horde.face(e.who, mid(e.cell)); await most(horde.strike(e.who), 0.5);
            if (from) { const d = wayFrom(from, to); heard.fire('rifle', from); fx.shot([from[0] + d[0] * 0.75, from[1] + 1.35, from[2] + d[2] * 0.75], to, 'rifle', !!e.hit); } await pause(0.25); return true;
        }
        if (e.kind === 'arrived') {
            horde.hold(e.ids); { const p = positionOf(self); await most(horde.arrive?.(e.ids, [p[0], p[2]]) ?? null, 3); } said.textContent = e.left ? 'Here they come.' : 'Here come the last of them.'; if (!fight.fighters[e.ids[0]]?.people) heard.cue('hollow_notice', positionOf(e.ids[0]));
            for (const id of e.ids) float(id, '!', 'crit'); refresh(); await pause(0.8); return true;
        }
        if (e.kind === 'blast' && e.bomb) W?.show(e);
        return false;
    }
    const placeAt = (W, id) => { const p = W?.bombAt(id); return p ? [p[0], p[2]] : null; };
    async function show(events) {
        const quick = crowded() && events.some(e => fight.fighters[e.who]?.side === 'them'), pause = (seconds) => wait(quick ? seconds * 0.4 : seconds);   // (many of them: each blow is over sooner)
        // the last blow of all, if it is among these: seen from close by, and slowly
        const lastDown = outcomeOf(fight) === 'won' ? events.findLast(e => e.down && fight.fighters[e.at]?.side === 'them') : null, flung = [];
        const last = lastDown && (events.slice(0, events.indexOf(lastDown) + 1).findLast(e => e.kind === 'blast') ?? lastDown);
        let shotBy = null, wide = false;
        for (const e of events) {
            const by = fight.fighters[e.who];
            if (flung.length && !['harmed', 'thrown', 'climbed', 'lit', 'blast', 'over', 'work', 'roof', 'signal', 'smashed'].includes(e.kind)) await Promise.all(flung.splice(0));   // (those in the air come down first)
            if (last && !wide && inIt && (e === last || (e.kind === 'kicked' && e.at === last.at) || (e.kind === 'shotAt' && last.kind === 'blast') || (e.kind === 'struck' && last.kind === 'hit'))) {
                const there = last.kind === 'blast' ? cellAt(last.cell) : positionOf(last.at), from = positionOf(e.who ?? self);
                if (there && from) { fx.closeup(there, Math.hypot(there[0] - from[0], there[2] - from[2]) < 0.3 ? body.at() : from, 1.9, { posts: [...(fight.stage?.snags ?? []), ...(last.kind === 'blast' ? [] : fight.stage?.barrels ?? [])].map(o => mid(o.at)), far: fight.fighters[lastDown.at]?.kind === 'strider' ? 15 : last.kind === 'blast' ? 8.5 : fight.fighters[last.at]?.kind === 'great' ? 5.6 : 3.7 }); wide = true; }
            }
            if (walking.size) { if (e.kind === 'lands' || e.kind === 'blast' || (e.kind === 'turn' && fight.fighters[e.who]?.side === 'us')) await arrived(...walking.keys()); else if (!['moved', 'readied', 'turn', 'ended', 'burning', 'spent'].includes(e.kind)) await arrived(e.who, e.at); }
            if (fight.fighters[e.at]?.decoy && ['hit', 'harmed'].includes(e.kind)) { gadgets.struck(e.at, e.down); if (e.down) said.textContent = 'The scarecrow is down. He did very well.'; }
            if (e.kind === 'gadget') {
                const to = mid(e.cell);
                if (e.what === 'inv.boots') { heard.cue('trap_snap', positionOf(e.who)); if (e.who === self) { body.face(to); await most(body.fling(to, 0.62, 1.9), 1.5); heard.cue('jump_land', cellAt(e.cell)); } else await pause(0.6); }
                else {
                    if (e.who === self) { body.face(to); await most(body.strike('throw'), 1.2); } else await pause(0.4);
                    gadgets.sync(fight); heard.cue(e.what === 'inv.fog' ? 'empty_click' : 'block_wood', cellAt(e.cell)); if (e.who === self) said.textContent = e.what === 'inv.fog' ? 'It comes out all at once. In there, nobody finds you, except from beside.' : 'He unfolds. They look at him. They look at you. They look at him.'; await pause(0.5);
                }
                refresh();
            } else if (e.kind === 'cleared') { gadgets.sync(fight); said.textContent = 'The fog has blown over.'; }
            else if (await worked(e, by, pause)) { /* dug, built, broken, thrown: below */ }
            else if (await heavies.show(e, by)) { if (e.kind === 'set' || e.kind === 'called' || e.kind === 'spent' || e.kind === 'lands') refresh(); if (e.kind === 'called') said.textContent = `On its way: it comes down as the next round begins.`; if (e.kind === 'stunned') float(e.at, 'off for a turn', 'heal'); }
            else if (e.kind === 'woke') { if (inSight(by)) float(e.who, '!', 'crit'); else said.textContent = 'Somebody calls out, somewhere behind the walls.'; }
            else if (e.kind === 'signal') float(e.at, e.text, 'heal');
            else if (e.kind === 'technique') {
                const w = WEAPONS[by.weapon], shot = w.kind === 'shot';
                if (e.who === self) {
                    body.face(placeOf(e.at));
                    await most(body.strike(shot ? by.weapon === 'sling' ? 'throw' : 'shot' : 'melee'), 2);
                    gained[shot ? 'aim' : 'melee']++;
                }
                if (shot) {
                    heard.fire(by.weapon, e.who === self ? null : positionOf(e.who));
                    const a = positionOf(e.who), b = partAt(e.at, 'torso');
                    if (a && b) fx.shot((e.who === self && body.muzzle?.()) || [a[0], a[1] + 1.35, a[2]], b, by.weapon, true);
                }
                said.textContent = e.name + ' · ' + e.cells.length + (e.cells.length === 1 ? ' hit' : ' hits');
            }
            else if (e.kind === 'moved') {
                if (e.who === self) await body.walk(e.steps.map(mid));
                else if (by?.side === 'us') await pause(Math.min(2, 0.3 * e.steps.length));   // (one of us: they walk it themselves, and are seen to)
                else if (crowded()) { await arrived(e.who); walking.set(e.who, most(horde.go(e.who, e.steps.map(mid), HOLLOW.lurch * 1.7), 1 + e.steps.length)); await pause(0.12); }
                else await most(horde.go(e.who, e.steps.map(mid), by?.hurt.legs ? HOLLOW.shamble * 2 : HOLLOW.lurch), 2 + e.steps.length * 1.5);
            } else if (e.kind === 'hit' || e.kind === 'missed') {
                const w = by.own ?? WEAPONS[by.weapon], again = shotBy === e.who && (w.burst || e.rapid);   // (the next round of the same pull)
                shotBy = w.kind === 'shot' ? e.who : null;
                if (e.sure) { /* what came down on them: shown already (struck) */ }
                else if (again) heard.fire(by.weapon, e.who === self ? null : positionOf(e.who));
                else if (e.who === self) {
                    body.face(placeOf(e.at));
                    await most(body.strike(w.kind === 'melee' ? 'melee' : by.weapon === 'sling' ? 'throw' : 'shot'), 2);
                    if (w.kind === 'shot') heard.fire(by.weapon);
                    gained[w.kind === 'melee' ? 'melee' : 'aim'] += e.kind === 'hit' ? 1 : 0;
                } else if (by.side === 'us') { if (w.kind === 'shot') heard.fire(by.weapon, positionOf(e.who)); await pause(0.4); }
                else { horde.face(e.who, placeOf(e.at)); await most(horde.strike(e.who), quick ? 0.45 : 2); if (by.own?.gun) heard.fire(by.own.gun, positionOf(e.who)); }
                {   // …and seen: the flash, the round on its way, and what it does where it lands
                    const to = partAt(e.at, e.part), from = positionOf(e.who);
                    if (to && from) {
                        const way = wayFrom(from, to);
                        if (w.kind === 'shot') {
                            const m = (e.who === self ? body.muzzle?.() : by.people ? horde.muzzle?.(e.who) : null) ?? [from[0] + way[0] * 0.75, from[1] + 1.35, from[2] + way[2] * 0.75], side = (Math.random() < 0.5 ? -1 : 1) * 0.55;
                            fx.shot(m, e.kind === 'hit' ? to : [to[0] + way[0] * 4 - way[2] * side, groundY(to[0] + way[0] * 4, to[2] + way[2] * 4) + 0.03, to[2] + way[2] * 4 + way[0] * side], by.weapon ?? by.own?.gun ?? 'smg', e.kind === 'hit');
                        }
                        if (e.kind === 'hit') fx.hit(to, way, e.crit || e.down);
                        if (e.kind === 'hit' && e === lastDown) fx.slow(0.22, 1.5);
                    }
                }
                const at = fight.fighters[e.at];
                {   // …and said: what it did, and to whom — to oneself above all
                    const part = e.part === 'torso' ? 'body' : (PARTS[e.part]?.name ?? 'body').toLowerCase(), foe = (f) => f?.side === 'them' ? 'the ' + f.name.replace(/^(An?|The) /, '') : f?.name ?? 'somebody', coat = at?.armour.of ? THINGS[at.armour.of].name.replace(/^An? /, '').toLowerCase() : null;
                    if (e.at === self) { said.textContent = e.kind === 'missed' ? `${foe(by).replace(/^t/, 'T')} ${e.parting ? 'swings at your back' : by.people ? 'shoots at you' : 'swings at you'}, and misses.` : `${foe(by).replace(/^t/, 'T')} hits you${e.dmg || !coat ? `${e.crit ? ', hard' : ''}: −${e.dmg}${coat && e.soak > 0 ? `. Your ${coat} took ${e.soak}` : ''}` : `, and your ${coat} takes all of it`}.`; if (e.kind === 'hit') taken += e.dmg; }
                    else if (e.who === self) said.textContent = e.kind === 'missed' ? `You miss. (It was ${e.chance} %.)` : `You hit ${foe(at)} in the ${part}: −${e.dmg}${e.crit ? ', a critical hit' : ''}${e.lamed ? (e.lamed === 'legs' ? '. It goes at half pace now' : '. Its arms are hurt') : ''}${e.down ? (by.people || fight.fighters[e.at]?.people ? '. Down' : '. It is down') : e.soak > 1 ? `, and it shrugs off ${e.soak}` : ''}.`;
                }
                if (e.watching && e.who === self) said.textContent = `On watch: ${said.textContent}`;
                if (e.kind === 'missed') float(e.at, 'miss', 'miss');
                else {
                    float(e.at, `${e.crit ? 'CRIT  ' : ''}−${e.dmg}`, (e.crit ? 'crit ' : '') + (at?.side === 'us' ? 'mine' : ''));
                    if (e.at === self) { body.flinch?.(e.crit ? 1.5 : 1); flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on'); }
                    else if (at?.side !== 'us') { if (e.down) { horde.fall(e.at); if (e.who === self) downed++; const w8 = by.side === 'us' && e.kind === 'hit' ? placeOf(e.at) : null, way = w8 && wayFrom(positionOf(e.who), [w8[0], 0, w8[1]]), far = e.crit || w.dmg[1] > 12 ? 1.9 : 1.1, to = way && [w8[0] + way[0] * far, w8[1] + way[2] * far]; if (to && at.kind !== 'great' && !blocked(Math.floor(to[0]), Math.floor(to[1]), at.at)) horde.fling(e.at, to, { high: 0.4, long: 0.42, over: 'kick' }); } else horde.hurt(e.at, e.crit ? 1.5 : 1); }   // (put down: it goes the way the blow went)
                }
                refresh();
                await pause(e.who === self ? 0.38 : 0.55);
            } else if (e.kind === 'yielded') {
                horde.yield?.(e.who); const line = e.last ?? BARKS.yield[[...e.who].reduce((n, c) => n + c.charCodeAt(0), 0) % BARKS.yield.length]; float(e.who, 'gives up', 'heal'); said.textContent = `“${line}”`; refresh(); await pause(1.6);
            } else if (e.kind === 'watching') { if (e.who === self) said.textContent = `Gun up: ${e.shots} ${e.shots > 1 ? 'shots' : 'shot'} for whatever comes near.`; else float(e.who, 'on watch', 'heal'); refresh();
            } else if (e.kind === 'bandaged') { float(e.who, `+${e.heal}`, 'heal'); if (e.who === self) { heard.cue('skin_dress'); said.textContent = `Tied up: +${e.heal}.`; } refresh(); await pause(0.4);
            } else if (e.kind === 'kicked') {
                if (e.who === self) { body.face(placeOf(e.at)); await most(body.strike('kick'), 1); } else await pause(0.2);
                const to = partAt(e.at); if (to) fx.hit(to, wayFrom(positionOf(e.who), to));
                heard.cue(fight.stage ? 'kick' : 'hit_flesh', to);
            } else if (e.kind === 'shotAt') {
                const to = cellAt(e.cell, 0.5);
                if (e.who === self) { body.face([to[0], to[2]]); await most(body.strike('shot'), 2); } else await pause(0.3);
                heard.fire(by.weapon, e.who === self ? null : positionOf(e.who));
                const from = positionOf(e.who), way = wayFrom(from, to);
                fx.shot((e.who === self ? body.muzzle?.() : null) ?? [from[0] + way[0] * 0.75, from[1] + 1.35, from[2] + way[2] * 0.75], e.hit ? to : [to[0] + way[0] * 3 + way[2] * 0.7, groundY(to[0], to[2]) + 0.03, to[2] + way[2] * 3 - way[0] * 0.7], by.weapon, e.hit);
                if (!e.hit) { if (e.who === self) said.textContent = `You miss the barrel. (It was ${e.chance} %.)`; await pause(0.4); }
                refresh();
            } else if (e.kind === 'blast') {
                const at = cellAt(e.cell);
                if (flung.length && !e.n) await pause(0.22);   // (the next barrel, a moment after)
                if (!e.n) { fx.blast(at, e.reach); heard.cue('explosion', at); } else setTimeout(() => { fx.blast(at, e.reach); heard.cue('explosion', at); }, e.n * 90);
                place?.blast(e.id);
                if (e === last) setTimeout(() => fx.slow(0.25, 1.5), 160);   // (past the white of it)
                said.textContent = e.weapon ? '' : 'The barrel goes up.'; if (by?.id !== self) body.flinch?.(0.6);
            } else if (e.kind === 'harmed') {
                const at = fight.fighters[e.at], p = partAt(e.at);
                if (p) { if (e.by === 'fire') fx.burn(positionOf(e.at)); else if (e.by === 'tree' || e.by === 'crash' || e.by === 'rail') fx.hit(p, [0, 0, 0], e.by !== 'crash'); }
                if (e.dmg) float(e.at, `−${e.dmg}`, at?.side === 'us' ? 'mine' : '');
                if (e.at === self) { taken += e.dmg; flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on'); said.textContent = { fire: `You are burnt: −${e.dmg}.`, blast: `The blast catches you: −${e.dmg}.`, crash: `You come down hard: −${e.dmg}.`, tree: `The tree catches you: −${e.dmg}.`, roof: `The roof comes down on you: −${e.dmg}.`, gun: `The rifle finds you: −${e.dmg}.` }[e.by] ?? said.textContent; }
                else if (at?.side === 'them') { if (e.down) { horde.fall(e.at); if (whoseTurn(fight).side === 'us' || inIt) downed++; if (e.by === 'pit') said.textContent = 'Down the well with it. It is a long time falling.'; } else horde.hurt(e.at, 1.3); }
                if (e.at === self && e.by !== 'blast') body.flinch?.(1);
                if (e === last) fx.slow(0.25, 1.4);
                refresh();
                if (['fire', 'tree'].includes(e.by)) await pause(0.4);
            } else if (e.kind === 'thrown') {
                const f = fight.fighters[e.at], to = e.steps.length ? mid(e.steps.at(-1)) : null, hole = e.into === 'pit', blast = e.by === 'blast', long = blast ? 0.5 + 0.09 * e.steps.length : 0.26 + 0.09 * e.steps.length, high = blast ? 1.35 + 0.15 * e.steps.length : 0.55, over = blast ? 'blast' : 'kick';
                const landed = () => { const p = positionOf(e.at); if (p) fx.crash(p); heard.cue(hole ? 'great_smash' : e.into ? 'great_stomp' : 'jump_land', p); };
                if (to) flung.push(most((e.at === self ? body.fling(to, long, high, over) : f?.side === 'them' ? horde.fling(e.at, to, { high, long, hole, over }) : wait(long)).then(landed), 2.5));
                else if (e.into) landed();
            } else if (e.kind === 'climbed') { if (e.at === self) { said.textContent = 'You go over the rim, catch the rope, and climb out again.'; await Promise.all(flung.splice(0)); body.fling(mid(e.to), 0.4, 0.8); await pause(0.5); }
            } else if (e.kind === 'toppled') {
                if (e.who === self) { body.face([e.cell[0] + 0.5, e.cell[1] + 0.5]); await most(body.strike('kick'), 1); }
                place?.topple(e.id, e.dir); heard.cue('tree_fall', cellAt(e.cell)); await pause(0.72);
                for (const c of e.cells) if (Math.random() < 0.8) fx.crash(cellAt(c));
                fx.shake(0.3);
            } else if (e.kind === 'struck') {
                if (by.side === 'them') { const m = e.cells.reduce((s, c) => [s[0] + (c[0] + 0.5) / e.cells.length, s[1] + (c[1] + 0.5) / e.cells.length], [0, 0]); horde.face(e.who, m); await most(horde.strike(e.who, e.beam), quick ? 0.45 : 2); if (e.beam) heavies.light(horde.eye?.(e.who) ?? positionOf(e.who), e.cells); else fx.smash([m[0], groundY(...m), m[1]], e.great); }
                if (!e.hits) { float(e.who, 'nobody there', 'miss'); said.textContent = `${by.name.replace(/^An? /, 'The ')} strikes where you were.`; await pause(0.45); }
                refresh();
            } else if (e.kind === 'lit' || e.kind === 'burning') { if (fight.stage) place?.fire(fight.stage); if (e.kind === 'lit') heard.cue('fire_light', cellAt(e.cells[0]));
            } else if (e.kind === 'readied') { if (by.kind === 'strider') said.textContent = e.beam ? 'It is looking along the red squares. Not there, by its next turn.' : 'It lifts a foot. Not there, by its next turn.'; { const to = mid(e.cells[0]), there = walking.get(e.who); if (there) there.then(() => { if (fight) horde.face(e.who, to); }); else horde.face(e.who, to); } refresh();
            } else if (e.kind === 'fled' && e.who !== self) float(e.who, 'away', 'miss');
            else if (e.kind === 'turn' && e.who === self) { said.textContent = taken ? `You lost ${taken} since your last turn.` : ''; taken = 0; }
        }
        await Promise.all(flung.splice(0));
        while (wide && fx.close()) await pause(0.1);   // (the last of it, looked at to its end)
    }
    const WHY = { 'only once': 'Once a fight: that was it.', 'too far off': 'Too far off.', 'no digging here': 'The ground is too hard here.', 'skill spent': 'Already used this turn.', 'too heavy': 'Too heavy to move.', 'no bandage': 'No bandage left.', 'not hurt': 'You are not hurt.', 'too far': 'Too far off for a blow: get beside it.', 'cannot strike': 'Too far to reach and strike this turn.', 'out of range': 'Out of range.', 'nothing to shoot': 'Nothing left to shoot with that. Take something else in hand.', 'no clear shot': 'No clear shot: something is in the way.', 'not enough points': 'Not enough action points left this turn.', 'nobody': 'Nothing there.', 'none left': 'None of those left.', 'too close': 'Too close: it would have you too.', 'no room': 'No room for it there.', 'not by hand': 'Not by hand: shoot it, from well away.', 'cannot get there': 'You cannot get there this turn.' };

    // — the holder: what one of us did (oneself, or told by them), thrown for and told to all —
    async function holderAct(action, byId) {
        if (!fight || !holding || whoseTurn(fight).id !== byId) return;
        const done = act(fight, action, worldNow());
        if (done.refused) { if (byId === self) said.textContent = WHY[done.refused] ?? ''; else team?.room.send({ t: 'fightNo', fid, to: byId, why: done.refused }); return; }
        clearTimeout(turnTimer);
        busy = true; said.textContent = '';
        lay(cells, []); lay(way, []); hint.style.display = 'none';
        fight = done.fight;
        send({ events: done.events });
        refresh();
        await play(done.events);
        busy = false;
        if (byId === self && action.kind === 'flee') finishMine('fled');
        next();
    }
    // on one's own turn: done here (holding it), or told to the holder — and then seen with everyone
    async function doAct(action) {
        if (!mineNow()) return;
        tray = null; aiming = null; lay(aimed, []);
        if (holding) return holderAct(action, self);
        busy = true; said.textContent = '';
        lay(cells, []); lay(way, []); hint.style.display = 'none'; refresh();
        team.room.send({ t: 'fightDo', fid, by: self, action });
    }
    const endTurn = () => doAct({ kind: 'end' });
    // Whoever's turn it is now (the holder sees to it): one's own (the squares are lit, and one is waited for), one of
    // us (waited for — not for ever), or theirs (they do what they do).
    async function next() {
        if (!fight || !holding) return;
        const done = outcomeOf(fight);
        if (done) { send({ over: done }); refresh(); await wait(0.9); finishMine(done); holding = false; fight = null; fid = null; return; }
        const whose = whoseTurn(fight);
        if (whose.down) { holderAct({ kind: 'end' }, whose.id); return; }   // (put down on its own turn: by its own barrel, the fire)
        if (whose.side === 'us') {
            if (walking.size) { await arrived(...walking.keys()); if (!fight) return; }
            refresh();
            if (whose.id === self) { if (!inIt || (me().ap <= 0 && !me().freeStep)) holderAct({ kind: 'end' }, self); return; }
            clearTimeout(turnTimer);
            turnTimer = setTimeout(() => { if (fight && whoseTurn(fight).id === whose.id) holderAct({ kind: 'end' }, whose.id); }, TURN_WAIT * 1000);
            return;
        }
        busy = true; refresh();
        await wait(whose.unaware ? 0.01 : crowded() ? 0.04 : 0.25);
        if (!preyOf(fight, whose) && !whose.stun && !whose.unaware) float(whose.id, '?', 'miss');   // (there is nobody it can see)
        for (let todo = foeTurn(fight, { blocked }); todo.length;) {
            const action = todo.shift(), did = act(fight, action, worldNow());
            if (did.refused) { if (did.refused === 'over') break; continue; }
            fight = did.fight;
            send({ events: did.events });
            await play(did.events);
            refresh();
            if (outcomeOf(fight)) break;
            if (action.kind !== 'end' && whoseTurn(fight).down) todo = [{ kind: 'end' }];
            else if (action.kind === 'strike' && (!fight.tactics || whoseTurn(fight).kind === 'strider')) todo = foeTurn(fight, { blocked });   // (they are not where they were: thought out again)
        }
        busy = false;
        next();
    }
    function runFor() {
        if (!mineNow()) return;
        const here = mid(me().at), near = Math.min(...Object.values(fight.fighters).filter(f => f.side === 'them' && !f.down).map(f => Math.hypot(f.at[0] + 0.5 - here[0], f.at[1] + 0.5 - here[1])));
        if (near < AWAY) { said.textContent = `Too close to turn your back on: get ${AWAY} squares clear of them first.`; return; }
        const others = Object.values(fight.fighters).some(f => f.side === 'us' && f.id !== self && !f.down && !f.decoy);
        if (!others && holding) { send({ over: 'fled' }); finishMine('fled'); holding = false; fight = null; fid = null; return; }   // (the last of us: it is over)
        doAct({ kind: 'flee' });
    }
    function tidy() {
        place?.end(); aiming = null; tray = null; heavies.clear(); gadgets.clear();
        lay(cells, []); lay(way, []); lay(marks, []); danger.forEach(mesh => lay(mesh, [])); lay(aimed, []); hint.style.display = 'none'; hud.style.display = 'none';
        for (const r of rings.values()) { scene.remove(r); r.material.dispose(); } rings.clear();
        for (const { t } of tags.values()) t.remove(); tags.clear();
        document.body.classList.remove('fighting');
    }
    // It is over for oneself: one ran for it, was put down, or it is over for all (outcome: as the fight has it).
    async function finishMine(outcome) {
        if (!inIt) return;
        const f = fight, m = f.fighters[self], ids = [...Object.values(f.fighters).filter(x => x.side === 'them'), ...(f.stage?.waves ?? []).flatMap(w => w.fighters)].map(x => x.id);
        const mine = m.fled ? 'fled' : m.down ? 'lost' : outcome === 'won' ? 'won' : outcome;
        inIt = false; busy = false;
        tidy();
        if (!holding) { fight = null; fid = null; }
        if (outcome === 'won' || outcome === 'lost' || outcome === 'fled') { horde.free(ids, outcome === 'won' ? 0 : CALM); if (outcome !== 'won') horde.calm(60, CALM); }
        await who.fought({ shots: spentFromBag(m), xp: { melee: gained.melee + (m && WEAPONS[m.weapon].kind === 'melee' ? downed * 2 : 0), aim: gained.aim + (m && WEAPONS[m.weapon].kind !== 'melee' ? downed * 2 : 0) } });
        turnTold = null; if (mine === 'won') heard.cue('fight_won');
        over(mine, { downed, hp: m.hp, most: m.most, kit: f.stage?.kit ?? null });
        draw();
    }
    // The UI of being in it (the holder's, as it begins; one of us, as they are pulled in).
    function enter(text) {
        if (fight.stage) { place?.begin(); place?.works?.sync(fight.stage); }
        inIt = true; busy = true; gained = { melee: 0, aim: 0 }; downed = 0; taken = 0; marked = null; sure = false; part = 'torso'; aimedAt = 0; then = null;
        document.body.classList.add('fighting');
        hud.style.display = 'flex'; said.textContent = '';
        body.stop();
        notice(text);
        refresh();
    }

    // — what the room says of fights: one's own (the holder's word), one near that one is not in, one of us doing something —
    function hear(data) {
        if (data.t === 'fightDo') { if (holding && data.fid === fid && typeof data.by === 'string' && data.action?.kind) holderAct(data.action, data.by); return; }
        if (data.t === 'fightNo') { if (data.to === self && data.fid === fid) { busy = false; said.textContent = WHY[data.why] ?? ''; refresh(); } return; }
        if (data.t !== 'fight' || !data.state?.fighters || typeof data.fid !== 'string') return;
        if (holding && data.fid !== fid) return;   // (one fight at a time)
        const st = data.state, foes = Object.values(st.fighters).filter(f => f.side === 'them').map(f => f.id);
        if (data.fid !== fid) {
            if (!fight && st.fighters[self] && !st.fighters[self].down && !data.over) {   // pulled in: one of us now
                fid = data.fid; fight = st; holding = false; heardAt = performance.now(); chain = Promise.resolve();
                const holderName = st.fighters[data.holder]?.name ?? 'Somebody';
                horde.hold(foes);
                enter(`${holderName} is in a fight — and you are in it with them.`);
                body.walk([mid(st.fighters[self].at)]);
            } else {   // a fight near, not one's own: the Hollow in it go where it takes them
                let w = watched.get(data.fid);
                if (!w) { w = { ids: foes, chain: Promise.resolve() }; watched.set(data.fid, w); horde.hold(foes); }
                w.chain = w.chain.then(async () => {
                    for (const e of data.events ?? []) {
                        const f = st.fighters[e.who];
                        if (e.kind === 'moved' && f?.side === 'them') await horde.go(e.who, e.steps.map(mid), HOLLOW.lurch);
                        if (e.down && st.fighters[e.at]?.side === 'them') horde.fall(e.at);
                        if (e.kind === 'blast') { const at = cellAt(e.cell); fx.blast(at, e.reach); heard.cue('explosion', at); place?.blast(e.id); }
                        if (e.kind === 'toppled') place?.topple(e.id, e.dir);
                        if (e.kind === 'lit' || e.kind === 'burning') place?.fire(st.stage);
                    }
                    place?.works?.sync(st.stage);
                    if (data.over) { horde.free(foes, data.over === 'won' ? 0 : CALM); watched.delete(data.fid); }
                });
                return;
            }
        }
        heardAt = performance.now();
        const events = data.events ?? [];
        chain = chain.then(async () => {
            if (data.fid !== fid || !inIt) return;
            fight = data.state;
            await play(events);
            busy = false;   // (the holder's word, and all of it shown: one is where the fight is)
            refresh();
            if (fight.fighters[self]?.fled) { finishMine('fled'); return; }
            if (data.over) { await wait(0.9); finishMine(data.over); }
        });
    }
    team?.room.on(({ data }) => { if (data && (data.t === 'fight' || data.t === 'fightDo' || data.t === 'fightNo')) hear(data); });

    // (whoever makes this, to see what comes after: isle/complete.js) it is won, there and then — on one's own turn, if one holds it
    function win() {
        if (!mineNow() || !holding) return false;
        for (const f of Object.values(fight.fighters)) if (f.side === 'them') { f.hp = 0; f.down = true; }
        horde.free((fight.stage?.waves ?? []).flatMap(w => w.fighters).map(f => f.id), 0); if (fight.stage) fight.stage.waves = [];
        next(); return true;
    }
    return {
        on: () => !!fight && inIt,
        win,
        pick,
        frame,
        // It begins: with those of them (ids) that got to one, and any others of them near enough — and those of us who
        // are near enough (their sheets: the register; where they stand) — or with a shot of one's own.
        begin(ids, shot = null) {
            const sheet = who.sheet();
            if (fight || !sheet) return false;
            const at = body.at(), mine = [Math.floor(at[0]), Math.floor(at[2])], about = place?.stage([at[0], at[2]], 28), stage = about || ISLE ? stageOf(about ?? {}) : null, taken = new Set([keyOf(mine), ...inTheWay({ stage })]);
            if (stage) place?.begin();
            const free = (want) => {   // the square it is on — or the nearest to it that is free
                for (let r = 0; r < 5; r++) for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { const c = [want[0] + dx, want[1] + dz]; if (Math.max(Math.abs(dx), Math.abs(dz)) === r && !taken.has(keyOf(c)) && !withWorks({ stage }, blocked)(c[0], c[1])) { taken.add(keyOf(c)); return c; } }
                return null;
            };
            const all = [...new Set(about?.ids ?? [...ids, ...horde.around([at[0], at[2]], JOIN)])];   // (one of the exercises, isle/lands.js: all those of it, and nobody else)
            const them = all.map((id) => {
                const w = horde.where(id), cell = w && free([Math.floor(w[0]), Math.floor(w[1])]);
                return cell ? { ...foeOf(horde.kindOf?.(id) ?? 'hollow', { id, at: cell }), ...(about?.folk?.[id] ?? {}) } : null;   // (folk: whether they know of one yet, which way they look, their name)
            }).filter(Boolean);
            if (stage?.waves) stage.waves = stage.waves.map(w => ({ ...w, ids: w.ids.filter(id => them.some(f => f.id === id)) })).filter(w => w.ids.length);
            if (!them.length) { place?.end(); return false; }
            const us = (team?.mates() ?? []).filter(m => m.sheet && Math.hypot(m.at[0] - at[0], m.at[1] - at[2]) <= JOIN).map(m => {
                const cell = free([Math.floor(m.at[0]), Math.floor(m.at[1])]);
                return cell ? fighterOf(m.sheet, { id: m.token, name: m.name, at: cell, ...(m.held && WEAPONS[m.held] ? { weapon: m.held } : {}) }) : null;
            }).filter(Boolean);
            horde.hold(them.map(f => f.id));
            const held = who.held(), mineIs = fighterOf(sheet, { id: self, name: team?.name?.() ?? 'You', at: mine, ...(held ? { weapon: held } : {}) });
            if (hurt) mineIs.hp = Math.max(1, Math.round(mineIs.most * (1 - hurt())));
            fight = startFight([mineIs, ...us, ...them], { first: shot ? self : null, stage, tactics: ISLE ? { roles: about?.roles } : null });
            if (about?.sight) fight.sight = true;
            holding = true; fid = `${self}.${Date.now().toString(36)}`;
            if (shot && !shot.quiet) { fight = opened(fight, { by: self, ...shot, at: shot.at && fight.fighters[shot.at] ? shot.at : null }); if (shot.at) gained.aim += 1; }
            const machine = (f) => f.kind !== 'hollow' && f.kind !== 'great', great = them.filter(f => f.kind === 'great').length;   // (a great Hollow is a Hollow: City's big one — not a machine)
            const foesSay = about?.says ? about.says : them.some(machine) ? (them.length > 1 ? `${them.length} against you, and Orrery's machines among them.` : `${them[0].name}. Its eye has gone red.`)
                : great ? (them.length > 1 ? `${them.length} of the Hollow — and one of them three metres tall, in a work vest, roaring.` : 'A great Hollow: three metres of it, and it has seen you.')
                : them.length > 1 ? `${them.length} of the Hollow.` : 'One of the Hollow.';
            enter(about?.sight ? about.says : shot ? (shot.at ? `${shot.dmg ? `A hit — ${PARTS[shot.part]?.name.toLowerCase() ?? 'the body'}, ${shot.dmg}.` : 'A hit, and it shrugs it off.'} ` : (shot.killed ? 'One down. ' : 'A miss. ')) + (them.length > 1 ? `Now ${them.length} of them.` : 'Now it is coming.')
                : `${foesSay} ${us.length ? `${us.map(u => u.name).join(' and ')} ${us.length > 1 ? 'are' : 'is'} in it with you.` : about?.says ? '' : 'There is no walking away from this now.'}`);
            if (shot) gained.aim = shot.at ? 1 : 0;
            send({ events: [], start: true });
            Promise.all([body.walk([mid(mine)]), ...them.map(f => horde.go(f.id, [mid(f.at)], HOLLOW.lurch).then(() => horde.face(f.id, mid(mine))))]).then(() => { busy = false; next(); });
            return true;
        },
        // The pointer over the ground or one of them: what a click there would cost, and how likely.
        hover(e, target, spot) {
            for (const [id, { t }] of tags) t.classList.toggle('over', id === target?.key);
            for (const [id, r] of rings) if (id !== marked && id !== self && fight.fighters[id]?.side === 'them') { r.material.opacity = id === target?.key ? 0.95 : 0.4; r.material.color.setHex(id === target?.key ? 0xfff3d6 : 0xff4f7b); }
            if (!mineNow()) { hint.style.display = 'none'; return; }
            let text = '';
            if (WORK[aiming]) {
                const to = toOf(target, spot), why = to && whyWork(to), past = to && !why && aiming === 'dig' ? bankOf(fight, me(), to, hands) : null;
                lay(aimed, to && !why ? [to, ...(past ? [past] : [])] : workRound(), 0.12); draw();
                text = !to || why === 'too far' ? 'A square beside you' : why ? WHY[why] ?? why : aiming === 'dig' ? `Trench here${past ? ', and a bank past it' : ''} — ${DIG.ap} points` : `Barricade here — ${BOARD.ap} points`;
                hint.style.display = 'block'; const box = layer.getBoundingClientRect(); hint.textContent = text; hint.style.transform = `translate(${(e.clientX - box.left + 16).toFixed(0)}px, ${(e.clientY - box.top + 16).toFixed(0)}px)`;
                return;
            }
            if (GADGETS[aiming]) {
                const to = toOf(target, spot), why = to && gadgetWhy(fight, me(), aiming, to, hands);
                lay(aimed, !to || why ? gadgetRound() : aiming === 'inv.fog' ? fogCells(to) : [to], 0.12); draw();
                hint.style.display = 'block'; const box = layer.getBoundingClientRect(); hint.textContent = !to || why ? (why === 'no room' ? WHY[why] : 'One of the lit squares') : `${GADGETS[aiming].name} here — ${GADGETS[aiming].ap} points`; hint.style.transform = `translate(${(e.clientX - box.left + 16).toFixed(0)}px, ${(e.clientY - box.top + 16).toFixed(0)}px)`;
                return;
            }
            if (aiming) {
                const to = toOf(target, spot), why = to && heavyWhy(fight, me(), aiming, to, sights);
                lay(aimed, to && !(why && why !== 'no room') ? cellsOf(me(), aiming, to) : [], 0.12); draw();
                text = !to ? '' : why ? WHY[why] ?? why : `${HEAVIES[aiming].name} — ${HEAVIES[aiming].ap} points. Sure to land.`;
                hint.style.display = text ? 'block' : 'none';
                if (text) { const box = layer.getBoundingClientRect(); hint.textContent = text; hint.style.transform = `translate(${(e.clientX - box.left + 16).toFixed(0)}px, ${(e.clientY - box.top + 16).toFixed(0)}px)`; }
                return;
            }
            if (tray === 'dodge') return;
            const thing = target ? null : thingAt(e);
            if (thing) {
                if (hot) { hot = null; lay(way, []); }
                if (thing.kind === 'bomb') { const b = fight.stage.bombs.find(o => o.id === thing.id), near = besideMe(b.at), path = near ? puntPath(fight, me(), b, hands) : []; hot = 'bomb'; lay(way, path); draw(); text = near ? (path.length ? `Kick it away — ${PUNT.ap} point` : 'Nowhere to kick it from here') : 'A grenade. It goes off when the one who threw it has its turn. From beside it, you could kick it away.'; }
                else if (thing.kind === 'barrel') { const c = barrelChance(fight, self, thing.id, { blocked }); text = c.refused ? `A barrel. ${WHY[c.refused] ?? c.refused}` : `Shoot the barrel — ${c.chance} % · ${c.ap} points. It takes ${Math.floor(BARREL.reach)} squares round with it.`; }
                else text = besideMe(thing.at) ? `Push it over, away from you — ${TOPPLE.ap} points` : 'A dead tree. From beside it, it would go over.';
            } else if (target?.kind === 'hollow' && fight.fighters[target.key] && !fight.fighters[target.key].down) {
                const same = target.key === marked, was = marked; marked = target.key; const c = shotNow(same ? part : 'torso', same ? aimedAt : 0); marked = was;
                text = c.refused ? WHY[c.refused] ?? c.refused : `${c.chance} % · ${c.ap} points${c.why?.cover ? ' · in cover' : ''} — ${same && sure ? (c.first ? 'click to go and strike' : 'click again to do it') : 'click to mark it'}`;
                if (fight.tactics) text += ' · ' + intent(fight.fighters[target.key]);
                if (hot) { hot = null; lay(way, []); }
            } else if (spot) {
                const cell = [Math.floor(spot[0]), Math.floor(spot[1])], there = reach?.get(keyOf(cell));
                if (there?.from != null) {
                    if (hot !== keyOf(cell)) { hot = keyOf(cell); const path = []; for (let k = hot; k && reach.get(k).from !== null; k = reach.get(k).from) path.push(reach.get(k).at); lay(way, path); draw(); }
                    text = !there.cost ? 'Free step' : `${there.cost} ${there.cost === 1 ? 'point' : 'points'}`;
                    { const path = []; for (let k = keyOf(cell); k && reach.get(k).from !== null; k = reach.get(k).from) path.unshift(reach.get(k).at); const n = partingsOf(fight, self, path).length, seen = foesUp().filter(f => f.watch > 0).length; if (n) text += n > 1 ? ` · ${n} SWING AT YOUR BACK` : ' · IT SWINGS AT YOUR BACK'; if (seen) text += ' · somebody is on watch'; }
                    if (foeUp(marked) && WEAPONS[me().weapon].kind === 'shot') { const c = chanceOf(from(cell), self, marked, part, { blocked, aimed: aimedAt }); text += me().ap - there.cost < (c.ap ?? 0) ? ' · too far to shoot after' : c.refused ? ' · no shot from there' : ` · ${c.chance} % from there`; }
                    const low = workAt(fight, cell)?.k; if (low === 'trench' || low === 'crater') text += low === 'trench' ? ' · trench: hard to hit' : ' · crater: some shelter';
                    if (redNow().has(keyOf(cell))) text += ' · THEY STRIKE HERE NEXT';
                    else if (foesUp().some(f => f.own?.kind === 'shot' && coverOf(fight, f.at, { ...me(), at: cell }, ground()))) text += ' · cover';
                } else if (hot) { hot = null; lay(way, []); draw(); }
            }
            hint.style.display = text ? 'block' : 'none';
            if (text) { const box = layer.getBoundingClientRect(); hint.textContent = text; hint.style.transform = `translate(${(e.clientX - box.left + 16).toFixed(0)}px, ${(e.clientY - box.top + 16).toFixed(0)}px)`; }
        },
        click(e, target, spot) {
            if (!mineNow()) return;
            if (tray === 'dodge') {
                const to = toOf(target, spot);
                if (canDodge(fight, me(), to, ground(me()))) doAct({ kind: 'react', mode: 'dodge', to });
                return;
            }
            if (WORK[aiming]) {
                const to = toOf(target, spot), why = to && whyWork(to);
                if (!to || why) { said.textContent = why === 'too far' ? 'Beside you: one of the lit squares.' : WHY[why] ?? ''; return; }
                doAct({ kind: aiming, to }); return;
            }
            if (GADGETS[aiming]) {
                const to = toOf(target, spot), why = to && gadgetWhy(fight, me(), aiming, to, hands);
                if (!to || why) { said.textContent = why === 'no room' ? WHY[why] : 'One of the lit squares.'; return; }
                doAct({ kind: 'gadget', what: aiming, to }); return;
            }
            if (aiming) {
                const to = toOf(target, spot), why = to && heavyWhy(fight, me(), aiming, to, sights);
                if (!to || why) { said.textContent = WHY[why] ?? ''; return; }
                const weapon = aiming; aiming = null; lay(aimed, []); doAct({ kind: 'heavy', weapon, to }); return;
            }
            if (target?.kind === 'hollow' && fight.fighters[target.key] && !fight.fighters[target.key].down) {
                hint.style.display = 'none';
                if (target.key === marked && sure) fire(); else mark(target.key);
                return;
            }
            const thing = thingAt(e);
            if (thing) { doAct(thing.kind === 'bomb' ? { kind: 'punt', bomb: thing.id } : thing.kind === 'barrel' ? { kind: 'attack', barrel: thing.id } : { kind: 'topple', snag: thing.id }); return; }
            if (!spot) return;
            const cell = [Math.floor(spot[0]), Math.floor(spot[1])];
            if (reach?.get(keyOf(cell))?.from != null) doAct({ kind: 'move', to: cell });
        },
        // Left in the middle of it: over, and nothing comes of it (held: over for the others too).
        abandon() {
            if (!fight) return;
            const ids = [...Object.values(fight.fighters).filter(x => x.side === 'them'), ...(fight.stage?.waves ?? []).flatMap(w => w.fighters)].map(x => x.id);
            if (holding) send({ over: 'fled' });
            else if (inIt) team?.room.send({ t: 'fightDo', fid, by: self, action: { kind: 'flee' } });
            fight = null; fid = null; busy = false; holding = false; inIt = false; clearTimeout(turnTimer); tidy(); horde.free(ids, CALM);
        },
        key(k) { if (!fight || !inIt) return false; if (k === 'escape' && tray) { tray = null; refresh(); return true; } if (k === 'escape' && aiming) { aiming = null; said.textContent = ''; refresh(); return true; } if (k === ' ' || k === 'enter') { endTurn(); return true; } if (k === 'tab') { if (mineNow()) another(); return true; } if (k === 'f') { fire(); return true; } if (k === 'v') { if (mineNow() && !watchOf(me()).refused) doAct({ kind: 'watch' }); return true; } return ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k); },
        state: () => fight,
        inHand: () => (fight && inIt ? me().weapon : null),
        holding: () => holding,
        debug: () => ({ holding, inIt, busy, fid, mine: mineNow() }),
        act: (action) => doAct(action),   // (a test: what a click would do on one's turn)
    };
}
