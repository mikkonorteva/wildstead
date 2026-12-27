// The bodies of the village's own people (npcs.js) in the village: each where the clock says it is — walking its
// round, standing, sitting on a bench — with its name over it and the way to talk to it. While one talks with
// someone they stay where they are and turn to one; afterwards they catch their round up.
//
//   const folk = villagers({ scene, stuff, layer, spots, lane, project, talk })   talk(npc, at): asked to talk to one, who is now at [x, z]
//   folk.update(seconds)        each frame
//   folk.hold(id, face | null)  the one talked with stays, facing [x, z] — or goes on
//   folk.say(id, text, { mood }) the one talked with says it: heard as their own murmur, seen on their face (speech.js,
//                               face.js) — → the speech, for its letters as they come; mood: how they look meanwhile
//   folk.at(id)                 → [x, z] where they are now
//   folk.waved(at)              someone waved at [x, z]: those near who are standing wave back
// What they say unasked (npcs.js sayingOf) is shown over them for as long as it is said — and murmured, faintly, with
// their mouths going. Two of them standing in one place turn to one another.
import * as THREE from 'three';
import { whenPeople, personOf, clipOr } from './people.js';
import { fixLook } from './core/look.js';
import { FOLK, whereAt, sayingOf } from './npcs.js';
import { speechOf, voiceOf } from './speech.js';
import { colorOf } from './said.js';
import { facing } from './isle/odd.js';
import { ISLE } from './place.js';

const HEAD = 2.05, CATCH_UP = 3, TOGETHER = 3.2, SEEN = 9;   // how high over the feet a name is; how fast a round is caught up, m/s; how near two of them are together; how near a wave is seen, metres
const MOUTH = 1.5, UNASKED = 0.5, TURN = 9;   // how high over the feet a voice comes from; how loud what is said to nobody is (to one's face: 1); how fast they turn, of what is left a second

const NEAR = 34, HURRY = 4.6;   // called together, they walk where one can see it, and are simply nearer where one cannot: metres, metres a second
export function villagers({ scene, stuff, layer, spots, lane, project, talk, news = () => [], wants = () => false, babble = () => {}, ground = () => 0 }) {   // ground(x, z): how high they stand there   // babble(note, voice, at, loud): a syllable heard (heard.js said)   // wants(npcId): whether they have something for one (quests.js wantsOf): marked on their plate   // news(): what people have lately come by (npcs.js sayingOf)
    const bodies = new Map();
    let held = null;   // { id, face }
    let order = null;   // what all of them do just now, whatever their round (isle/customsview.js): { out: [x, z] | null: turned that way · but: one who is not · spots: { id: [x, z] } | null: come together there, facing mid (null: one another's side) · to: where one is }
    for (const npc of FOLK) {
        const plate = document.createElement('div'), name = document.createElement('span');
        plate.className = 'plate folk quiet'; name.className = 'plate-name'; name.textContent = `${npc.name}, ${npc.role}`;   // (quiet: no more than what they say, and a mark if they want one — their name when the pointer is on them)
        const said = document.createElement('div');
        said.className = 'said'; said.style.color = colorOf(npc.id);
        const mark = document.createElement('span');
        mark.className = 'plate-mark'; mark.textContent = '!'; mark.style.display = 'none';
        plate.append(said, mark, name);
        layer.append(plate);
        const body = { npc, plate, said, mark, asked: 0, saying: '', person: null, at: null, yaw: 0, still: false, voice: voiceOf(npc.id, { light: !!npc.look.lashes, ...npc.voice }) };
        bodies.set(npc.id, body);
        whenPeople(() => {
            body.person = personOf(fixLook(npc.look), stuff);
            scene.add(body.person.root);
        });
    }
    return {
        at: (id) => bodies.get(id)?.at ?? null,
        head: (id) => { const b = bodies.get(id); return b?.at ? [b.at[0], (b.high ?? 0) + (b.sat ? 1.55 : HEAD - 0.1), b.at[1]] : null; },   // (where words over them stand)
        all: () => [...bodies.values()].filter(b => b.at && !b.indoors).map(b => ({ npc: b.npc, at: b.at })),
        hot(id) { for (const b of bodies.values()) b.plate.classList.toggle('hot', b.npc.id === id); },   // the one the pointer is on: its name shown
        hold(id, face) {
            const was = held && bodies.get(held.id);
            held = id && face ? { id, face } : null;
            if (was && was.npc.id !== held?.id) { was.person?.say(null); was.person?.face?.feel('calm'); }   // (the talk is over: not another word of it, and their own face again)
        },
        say(id, text, { mood = null } = {}) {
            const body = bodies.get(id);
            if (!body) return null;
            const speech = speechOf(text, { voice: body.voice });
            body.telling = speech;
            body.person?.say(speech, (note, voice) => babble(note, voice, [body.at[0], MOUTH, body.at[1]], 1));
            if (mood) body.person?.face?.feel(mood);
            return speech;
        },
        order(what) { order = what; },
        waved(at) { for (const body of bodies.values()) if (body.person && body.still && body.at && Math.hypot(body.at[0] - at[0], body.at[1] - at[1]) < SEEN) body.wave = performance.now() + 2200; },
        update(seconds) {
            const now = Date.now(), out_ = order?.out ?? facing(now);   // (out: where they are all looking, for a moment — isle/odd.js)
            for (const body of bodies.values()) {
                const spot = order?.spots?.[body.npc.id], out = order?.but === body.npc.id ? order.to : out_, called = spot ?? null;
                const want = called ? { at: called, yaw: Math.atan2(-((order.mid ?? order.to)[0] - called[0]), -((order.mid ?? order.to)[1] - called[1])), move: 'Idle', speed: 0 } : whereAt(body.npc, now, spots, lane);
                if (called) { if (!body.away) body.away = true; if (!body.at) body.at = [...called]; }
                if (!want) continue;
                let move = want.move, speed = want.speed;
                if (!body.at) { body.at = [...want.at]; body.yaw = want.yaw; }
                if (held?.id === body.npc.id) {   // talked with: still, and turned to whoever it is
                    const dx = held.face[0] - body.at[0], dz = held.face[1] - body.at[1];
                    if (move !== 'Sit') { move = 'Idle'; if (dx || dz) body.yaw = Math.atan2(-dx, -dz); }
                    speed = 0;
                } else if (out) {
                    if (move !== 'Sit' || Math.hypot(want.at[0] - body.at[0], want.at[1] - body.at[1]) > 0.3) move = 'Idle';
                    body.yaw = move === 'Sit' ? want.yaw : Math.atan2(-(out[0] - body.at[0]), -(out[1] - body.at[1])); speed = 0;
                } else {
                    const dx = want.at[0] - body.at[0], dz = want.at[1] - body.at[1], far = Math.hypot(dx, dz);
                    if (body.away && far >= 0.3 && order?.to && Math.hypot(body.at[0] - order.to[0], body.at[1] - order.to[1]) > NEAR && far > 16) body.at = [want.at[0] + dx / far * -14, want.at[1] + dz / far * -14];   // (out of sight: most of the way is behind them)
                    if (body.away && far < 0.3 && !called) body.away = false;
                    if ((!body.away && far > (ISLE ? 12 : 40)) || far < 0.02) { body.at = [...want.at]; body.yaw = want.yaw; }
                    else {   // behind its round (it was talked with, or the page slept): it walks faster until it is there
                        const step = Math.min(far, (body.away ? HURRY : want.move === 'Walk' ? Math.max(want.speed, far > 1 ? CATCH_UP : want.speed) : CATCH_UP) * seconds);
                        body.at = [body.at[0] + dx * step / far, body.at[1] + dz * step / far];
                        if (far > 0.3) { body.yaw = Math.atan2(-dx, -dz); move = 'Walk'; speed = step / Math.max(seconds, 1e-3); } else body.yaw = want.yaw;
                    }
                }
                // gone in at their own door (isle/isle.js HOMES): not to be seen till they come out
                body.indoors = !!want.inside && held?.id !== body.npc.id && Math.hypot(want.at[0] - body.at[0], want.at[1] - body.at[1]) < 0.3;
                if (body.person) body.person.root.visible = !body.indoors;
                if (body.indoors) { body.still = false; body.saying = ''; body.said.style.display = 'none'; body.plate.style.display = 'none'; continue; }
                body.still = move === 'Idle';
                if (body.wave && (performance.now() > body.wave || move !== 'Idle')) body.wave = 0;
                if (body.wave) move = 'Wave';
                // which way they face: as their round has it — but two of them standing in one place, to one another. Turned to, not jumped to.
                let yaw = body.yaw;
                if (body.still && !out && !called && held?.id !== body.npc.id) {
                    let with_ = null, least = TOGETHER;
                    for (const o of bodies.values()) { if (o === body || !o.at || !o.still) continue; const d = Math.hypot(o.at[0] - body.at[0], o.at[1] - body.at[1]); if (d < least && d > 0.05) { least = d; with_ = o; } }
                    if (with_) yaw = Math.atan2(-(with_.at[0] - body.at[0]), -(with_.at[1] - body.at[1]));
                }
                const turn = yaw - (body.faced ?? yaw);
                body.faced = (body.faced ?? yaw) + Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, seconds * TURN);
                body.sat = move === 'Sit';
                if (move === 'Sit') { move = clipOr('SitBench', 'Sit'); body.faced = yaw; }   // (a seat faces one way)
                if (body.person) {
                    body.high = ground(body.at[0], body.at[1]);
                    body.person.root.position.set(body.at[0], body.high, body.at[1]);
                    body.person.root.rotation.y = body.faced;
                    {   // the one talked with looks at whoever it is, also from a seat that faces another way
                        const to = held?.id === body.npc.id ? Math.atan2(-(held.face[0] - body.at[0]), -(held.face[1] - body.at[1])) - body.faced : 0;
                        body.person.look(Math.atan2(Math.sin(to), Math.cos(to)));
                    }
                    body.person.move(move, { speed });
                    body.person.update(seconds);
                }
                const on = project([body.at[0], (body.high ?? 0) + HEAD, body.at[1]]);
                const near = [...bodies.values()].filter(o => o !== body && o.at && !o.indoors && Math.hypot(o.at[0] - body.at[0], o.at[1] - body.at[1]) < TOGETHER).map(o => o.npc.id);
                const saying = out || called || held?.id === body.npc.id || (body.telling && !body.telling.over()) || move === 'Walk' && near.length ? '' : sayingOf(body.npc, now, near, news()) ?? '';
                if (saying !== body.saying) {
                    body.saying = saying; body.said.textContent = saying; body.said.style.display = saying ? 'block' : 'none';
                    if (saying && body.person) body.person.say(speechOf(saying, { voice: body.voice }), (note, voice) => babble(note, voice, [body.at[0], MOUTH, body.at[1]], UNASKED));
                }
                if (now - body.asked > 1000) { body.asked = now; body.mark.style.display = wants(body.npc.id) ? '' : 'none'; }
                body.plate.style.display = on ? '' : 'none';
                if (on) body.plate.style.transform = `translate(${on[0].toFixed(1)}px, ${on[1].toFixed(1)}px) translate(-50%, -100%)`;
            }
        },
    };
}
