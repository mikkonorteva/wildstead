// A letterbox at every house that is someone's: whoever comes by can leave its owner a few words, and the owner
// finds them there whenever they next come — nobody has to be in the village at the same time.
//
// A note is kept in the part of the register that is its WRITER's (nobody can write another's part): there, under
// the id of the one it is for — so one note from each person to each house, written over by the next one. The
// writer can take it back; the owner marks what they have read (seen: a time, in their own part). Notes for a house
// that is no longer there are taken away by their writers' windows as they come by, and an owner's "seen" goes with
// their house: nothing is left of any of it. It is a note on a door, not a letter: what the register keeps, anyone
// with the village open could read — the box says so.
//
//   const mail = mailbox({ registry, plots, scene, panel, notice, redraw, parcel, letter })   letter: { waits(), read() }, one that is from nobody in the village (the island's story); parcel(owner, name): something is to be given to that house's owner (gifts.js)
//   mail.dress(standing)   the houses that now stand — [{ owner, name, house, own, plate }] — each given its box, and its plate the way to it
//   mail.notesFor(owner)   → [{ from, name, text, at }], the newest first
//   mail.write(owner, text), mail.read(): what the panel's buttons do
import * as THREE from 'three';

const LONGEST = 140, MOST = 12;   // a note's letters; how many houses one can have a note at, at a time
const two = (n) => String(n).padStart(2, '0');
const dated = (at) => { const d = new Date(at); return `${two(d.getDate())}.${two(d.getMonth() + 1)}.${d.getFullYear()} ${two(d.getHours())}:${two(d.getMinutes())}`; };
const el = (tag, cls, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };

export function mailbox({ registry, plots, scene, panel, notice, redraw, parcel = null, letter = null }) {
    let register = null, standing = [], open = null, tidying = false;
    registry.then((r) => { register = r; });
    const boxes = new THREE.Group();
    scene.add(boxes);
    const stuff = { post: new THREE.MeshLambertMaterial({ color: 0x6b533a }), box: new THREE.MeshLambertMaterial({ color: 0xc8483a }), flag: new THREE.MeshLambertMaterial({ color: 0xffc531 }) };
    const shape = { post: new THREE.BoxGeometry(0.07, 1, 0.07), box: new THREE.BoxGeometry(0.24, 0.2, 0.4), flag: new THREE.BoxGeometry(0.03, 0.22, 0.12) };

    const mine = () => (register?.me && register.people().get(register.me)?.data) || {};
    const sound = (n) => n && typeof n.text === 'string' && n.text.length > 0 && n.text.length <= LONGEST && Number.isFinite(n.at);
    function notesFor(owner) {
        const out = [];
        if (register) for (const [from, p] of register.people()) { const n = p.data.notes?.[owner]; if (from !== owner && sound(n)) out.push({ from, name: p.name, text: n.text, at: n.at }); }
        return out.sort((a, b) => b.at - a.at);
    }
    const unread = () => { const seen = mine().seen ?? 0; return notesFor(register.me).filter(n => n.at > seen).length; };

    // The box: a post inside the gate with a red box on it — and its flag up, on one's own, when there is something new in it.
    function boxAt(plot, flag) {
        const [fa, fb, , ba] = plot.outline, long = Math.hypot(fb[0] - fa[0], fb[1] - fa[1]), u = [(fb[0] - fa[0]) / long, (fb[1] - fa[1]) / long], deep = Math.hypot(ba[0] - fa[0], ba[1] - fa[1]), v = [(ba[0] - fa[0]) / deep, (ba[1] - fa[1]) / deep];
        const g = new THREE.Group(), post = new THREE.Mesh(shape.post, stuff.post), box = new THREE.Mesh(shape.box, stuff.box);
        post.position.y = 0.5; box.position.y = 1.08;
        g.add(post, box);
        if (flag) { const f = new THREE.Mesh(shape.flag, stuff.flag); f.position.set(0.14, 1.2, 0.1); g.add(f); }
        g.position.set(plot.gate[0] + u[0] * 1.15 + v[0] * 0.45, 0, plot.gate[1] + u[1] * 1.15 + v[1] * 0.45);
        g.rotation.y = Math.atan2(v[0], v[1]) + Math.PI;   // its mouth to the lane
        g.traverse(o => { o.castShadow = true; });
        return g;
    }

    // What one's own part holds that is of no house any more, taken away: notes for houses that went, and "seen" without a house of one's own.
    async function tidy() {
        if (tidying || !register?.me || !register.lasting) return;
        const data = mine(), owners = new Set(standing.map(s => s.owner)), patch = {};
        if (data.notes) {
            const kept = Object.fromEntries(Object.entries(data.notes).filter(([to]) => owners.has(to)));
            if (Object.keys(kept).length !== Object.keys(data.notes).length) patch.notes = Object.keys(kept).length ? kept : null;
        }
        if (data.seen != null && !owners.has(register.me)) patch.seen = null;
        if (!Object.keys(patch).length) return;
        tidying = true;
        try { await register.set(patch); } catch { /* another time */ } finally { tidying = false; }
    }

    function dress(list) {
        standing = list;
        for (const o of [...boxes.children]) boxes.remove(o);
        if (!register) return;
        const waits = !!letter?.waits(), fresh = register.me && list.some(s => s.own) ? unread() + waits : 0;
        for (const s of list) {
            const plot = plots.find(p => p.id === s.house.plot);
            if (plot) boxes.add(boxAt(plot, s.own && fresh > 0));
            if (!register.me || (!s.own && !register.lasting)) continue;
            const b = el('button', 'plate-go plate-mail' + (s.own && fresh ? ' new' : ''), s.own ? (fresh ? `Letterbox · ${fresh}` : 'Letterbox') : 'Leave a note');
            b.type = 'button';
            b.addEventListener('click', () => show(s.owner));
            s.plate.querySelector('.plate-mail')?.remove();   // (dressed again — by the other builder, the village's or the homestead's: one letterbox to a house)
            s.plate.append(b);
        }
        if (open && !list.some(s => s.owner === open)) close(); else if (open) show(open);
        tidy();
        redraw();
    }

    // ---------- the panel ----------
    function close() { open = null; panel.replaceChildren(); panel.classList.remove('open'); }
    function show(owner) {
        const s = standing.find(x => x.owner === owner);
        if (!s) return close();
        const typed = open === owner ? panel.querySelector('input')?.value : null, had = open === owner && document.activeElement === panel.querySelector('input');
        open = owner;
        panel.replaceChildren();
        panel.classList.add('open');
        const row = el('div', 'mail-row'), shut = el('button', '', 'Close');
        shut.type = 'button'; shut.addEventListener('click', close);
        if (s.own) {
            const notes = notesFor(owner), seen = mine().seen ?? 0, waits = !!letter?.waits();
            panel.append(el('div', 'mail-title', notes.length || waits ? 'Your letterbox' : 'Your letterbox is empty'));
            if (waits) {
                const item = el('div', 'mail-note new'), b = el('button', 'main', 'Read the letter'); item.append(el('div', 'mail-text', 'A letter. There is no sender on it.')); panel.append(item);
                b.type = 'button'; b.addEventListener('click', () => { close(); letter.read(); }); row.append(b);
            }
            for (const n of notes) {
                const item = el('div', 'mail-note' + (n.at > seen ? ' new' : ''));
                item.append(el('div', 'mail-from', `${n.name} · ${dated(n.at)}`), el('div', 'mail-text', n.text));
                panel.append(item);
            }
            if (notes.some(n => n.at > seen)) { const b = el('button', 'main', 'Mark as read'); b.type = 'button'; b.addEventListener('click', read); row.append(b); }
        } else {
            const old = mine().notes?.[owner], input = el('input');
            panel.append(el('div', 'mail-title', `A note for ${s.name}`), el('div', 'mail-small', 'A note on a door, not a sealed letter: others in the village could read it.'));
            input.type = 'text'; input.maxLength = LONGEST; input.placeholder = 'A few words…'; input.autocomplete = 'off';
            input.value = typed ?? (sound(old) ? old.text : '');
            input.addEventListener('keydown', (e) => { if (e.key === 'Enter') write(owner, input.value); else if (e.key === 'Escape') close(); });
            panel.append(input);
            const send = el('button', 'main', sound(old) ? 'Change the note' : 'Leave it'); send.type = 'button'; send.addEventListener('click', () => write(owner, input.value));
            row.append(send);
            if (sound(old)) { const back = el('button', '', 'Take it back'); back.type = 'button'; back.addEventListener('click', () => write(owner, '')); row.append(back); }
            if (had) input.focus();
            if (parcel) { const g = el('button', '', 'Give something'); g.type = 'button'; g.addEventListener('click', () => { close(); parcel(owner, s.name); }); row.append(g); }   // (gifts.js: left for them, whether or not they are here)
        }
        row.append(shut);
        panel.append(row);
    }

    // A note left at a house — or, with no words, taken back.
    async function write(owner, text) {
        if (!register?.me || owner === register.me) return false;
        const words = String(text ?? '').trim().slice(0, LONGEST), notes = { ...(mine().notes || {}) };
        if (words) notes[owner] = { text: words, at: Date.now() }; else delete notes[owner];
        if (Object.keys(notes).length > MOST) { notice(`You have notes at ${MOST} houses already — take one back first.`); return false; }
        try { await register.set({ notes: Object.keys(notes).length ? notes : null }); } catch (err) { notice('The note was not left: ' + (err?.message ?? 'it could not be saved')); return false; }
        notice(words ? 'Your note is in the letterbox.' : 'The note is taken back.');
        close();
        return true;
    }
    async function read() {
        try { await register.set({ seen: Date.now() }); } catch (err) { notice('Not marked: ' + (err?.message ?? 'it could not be saved')); }
    }

    return { dress, again: () => dress(standing), notesFor, write, read, show, close, unread: () => (register?.me ? unread() : 0) };
}
