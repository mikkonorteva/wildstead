// The others on the street, and what is said there.
//
// Each one who is on the street sends where they are about ten times a second (when it changed; every few seconds
// when it has not, so that who stops hearing someone lets them go), and how they look. Each of the others is drawn as
// the figure they are, walking as they walk, with their name over their head. What one says goes to all, and shows
// as a bubble over one's head for a few seconds — to those within earshot: on the street one reads only what is said
// near one; looking on from above, all of it. It is heard, too: a murmur in the voice one's look gives one (speech.js),
// one's mouth going with it.
//
//   const there = together({ room, scene, stuff, layer, mine })
//                 layer: the element the names and the bubbles are put in; mine(): { at, yaw, move, speed, look, hold, aim, person } — or null, not on the street
//                 babble(note, voice, at, loud): a syllable heard (heard.js said)
//   there.update(seconds, camera, canvas, first)   each frame → whether anything of it moves (draw again)
//   there.say(text)                                said by oneself
import { whenPeople, personOf } from './people.js';
import { keyLook } from './core/look.js';
import { speechOf, voiceOf } from './speech.js';
import * as THREE from 'three';
import { ISLE } from './place.js';   // (nobody's name is read from one island to the next)

const EARSHOT = 30, SILENT = 12000, HEAD = 2.0, LONGEST = 140;   // metres a bubble is read from; ms without a word from someone before they are let go; how high over the feet a name is; letters in what is said
const mm = (v) => Math.round(v * 100) / 100;

import { ONCE } from './acts.js';
import { HELD } from './held.js';

export function together({ room, scene, stuff, layer, mine, babble = () => {} }) {
    const peers = new Map(), at = new THREE.Vector3();
    // A name and a bubble over a head: two lines of text in the layer, put where the head is on the screen.
    const tagOf = (name, color) => {
        const tag = document.createElement('div'), bubble = document.createElement('div'), label = document.createElement('div');
        tag.className = 'person'; bubble.className = 'bubble'; label.className = 'name';
        label.textContent = name; label.style.setProperty('--hue', color || '#4ca8a8');
        bubble.hidden = true;
        tag.append(bubble, label);
        layer.append(tag);
        return { tag, bubble, label, until: 0 };
    };
    const speak = (tag, text) => { tag.bubble.textContent = text; tag.bubble.hidden = false; tag.until = performance.now() + 4000 + text.length * 70; };
    const voiced = (person, look, at, text) => person?.say?.(speechOf(text, { voice: voiceOf(look, { light: !!keyLook(look)?.lashes }) }), (note, voice) => { const p = at(); if (p) babble(note, voice, [p[0], p[1] + 1.5, p[2]], 0.8); });
    const own = tagOf(room.me.name, room.me.color);
    own.label.hidden = true;   // one knows one's own name

    const gone = (peer) => { const p = peers.get(peer); if (!p) return; if (p.person) { scene.remove(p.person.root); p.person.dispose(); } p.tag.tag.remove(); peers.delete(peer); };
    room.on(({ kind, from, data }) => {
        if (kind === 'leave') { gone(from.peer); return; }
        if (kind === 'moved') { for (const peer of [...peers.keys()]) gone(peer); sent = ''; return; }
        if (kind === 'join') { sent = ''; return; }   // to the one who came: where I am, at once
        if (data.t === 'say' && typeof data.text === 'string') { const p = peers.get(from.peer); if (p) { speak(p.tag, data.text.slice(0, LONGEST)); voiced(p.person, p.look, () => (peers.get(from.peer) === p ? p.at : null), data.text.slice(0, LONGEST)); } return; }
        if (data.t === 'do' && ONCE.has(data.name)) { peers.get(from.peer)?.person?.once(data.name); return; }   // something done once: a throw
        if (data.t !== 'pose') return;
        if (!data.pose) { gone(from.peer); return; }
        const pose = data.pose;
        if (!Array.isArray(pose.at) || pose.at.length !== 3 || !pose.at.every(Number.isFinite)) return;
        let p = peers.get(from.peer);
        if (!p) { p = { tag: tagOf(from.name ?? 'Guest', from.color), person: null, look: '', at: [...pose.at], yaw: pose.yaw || 0 }; peers.set(from.peer, p); }
        Object.assign(p, { to: pose.at, toYaw: Number(pose.yaw) || 0, move: String(pose.move || 'Idle'), speed: Number(pose.speed) || 0, hold: typeof pose.hold === 'string' && HELD[pose.hold] ? pose.hold : null, aim: !!pose.aim, heard: Date.now() });
        if (pose.look !== p.look && keyLook(pose.look)) {   // how they look: the figure made, or made again
            p.look = pose.look;
            whenPeople(() => {
                if (peers.get(from.peer) !== p) return;
                if (p.person) { scene.remove(p.person.root); p.person.dispose(); }
                p.person = personOf(keyLook(p.look), stuff);
                scene.add(p.person.root);
            });
        }
    });
    setInterval(() => { for (const [peer, p] of peers) if (Date.now() - p.heard > SILENT) gone(peer); }, 4000);

    // Where I am, to the others.
    let sent = '', sentAt = 0;
    setInterval(() => {
        const m = mine(), pose = m ? { at: m.at.map(mm), yaw: mm(m.yaw), move: m.move, speed: mm(m.speed), look: m.look, ...(m.hold ? { hold: m.hold } : null), ...(m.aim ? { aim: 1 } : null) } : null, text = JSON.stringify(pose);
        if (text === sent && (!pose || Date.now() - sentAt < 3000)) return;
        sent = text; sentAt = Date.now();
        room.send({ t: 'pose', pose });
    }, 100);
    addEventListener('pagehide', () => room.send({ t: 'pose', pose: null }));

    // A tag put over a head — or hidden: behind the eye, or off the screen.
    const place = (tag, x, y, z, camera, canvas, heard) => {
        const off = at.set(x, y + HEAD, z).distanceTo(camera.position);
        at.project(camera);
        const seen = !(ISLE && off > 260) && at.z > -1 && at.z < 1 && Math.abs(at.x) < 1.1 && Math.abs(at.y) < 1.2;
        tag.tag.style.display = seen ? '' : 'none';
        if (seen) tag.tag.style.transform = `translate(${((at.x + 1) / 2 * canvas.clientWidth).toFixed(1)}px, ${((1 - at.y) / 2 * canvas.clientHeight).toFixed(1)}px) translate(-50%, -100%)`;
        if (!tag.bubble.hidden && performance.now() > tag.until) tag.bubble.hidden = true;
        tag.bubble.style.visibility = heard ? '' : 'hidden';
    };
    return {
        peers,
        say(text) {
            const said = String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, LONGEST);
            if (!said || !mine()) return;
            speak(own, said);
            { const m = mine(); voiced(m.person, m.look, () => mine()?.at ?? null, said); }
            room.send({ t: 'say', text: said });
        },
        update(seconds, camera, canvas, first) {
            const m = mine();
            for (const p of peers.values()) {
                const k = Math.min(1, seconds * 10);
                for (let i = 0; i < 3; i++) p.at[i] += (p.to[i] - p.at[i]) * k;
                let turn = p.toYaw - p.yaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); p.yaw += turn * k;
                if (p.person) {
                    p.person.root.position.set(p.at[0], p.at[1], p.at[2]);
                    p.person.root.rotation.y = p.yaw;
                    p.person.move(p.move, { speed: p.speed, aiming: p.aim });
                    p.person.hold(p.hold ?? null, p.aim ? 'Aim' : p.move);
                    p.person.update(seconds);
                }
                place(p.tag, p.at[0], p.at[1], p.at[2], camera, canvas, !m || Math.hypot(p.at[0] - m.at[0], p.at[2] - m.at[2]) <= EARSHOT);
            }
            if (m && !first) place(own, m.at[0], m.at[1], m.at[2], camera, canvas, true);
            else { own.tag.style.display = 'none'; if (performance.now() > own.until) own.bubble.hidden = true; }
            return peers.size > 0 || !own.bubble.hidden;
        },
    };
}
