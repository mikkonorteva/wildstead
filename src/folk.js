// The bodies of the village's own people (npcs.js) in the village: each where the clock says it is — walking its
// round, standing, sitting on a bench — with its name over it and the way to talk to it. While one talks with
// someone they stay where they are and turn to one; afterwards they catch their round up.
//
//   const folk = villagers({ scene, stuff, layer, spots, lane, project, talk })   talk(npc, at): asked to talk to one, who is now at [x, z]
//   folk.update(seconds)        each frame
//   folk.hold(id, face | null)  the one talked with stays, facing [x, z] — or goes on
//   folk.at(id)                 → [x, z] where they are now
//   folk.waved(at)              someone waved at [x, z]: those near who are standing wave back
// What they say unasked (npcs.js sayingOf) is shown over them for as long as it is said.
import * as THREE from 'three';
import { whenPeople, personOf, clipOr } from './people.js';
import { fixLook } from './core/look.js';
import { FOLK, whereAt, sayingOf } from './npcs.js';

const HEAD = 2.05, CATCH_UP = 3, TOGETHER = 3.2, SEEN = 9;   // how high over the feet a name is; how fast a round is caught up, m/s; how near two of them are together; how near a wave is seen, metres

export function villagers({ scene, stuff, layer, spots, lane, project, talk, news = () => [], wants = () => false }) {   // wants(npcId): whether they have something for one (quests.js wantsOf): marked on their plate   // news(): what people have lately come by (npcs.js sayingOf)
    const bodies = new Map();
    let held = null;   // { id, face }
    for (const npc of FOLK) {
        const plate = document.createElement('div'), name = document.createElement('span');
        plate.className = 'plate folk quiet'; name.className = 'plate-name'; name.textContent = `${npc.name}, ${npc.role}`;   // (quiet: no more than what they say, and a mark if they want one — their name when the pointer is on them)
        const said = document.createElement('div');
        said.className = 'said';
        const mark = document.createElement('span');
        mark.className = 'plate-mark'; mark.textContent = '!'; mark.style.display = 'none';
        plate.append(said, mark, name);
        layer.append(plate);
        const body = { npc, plate, said, mark, asked: 0, saying: '', person: null, at: null, yaw: 0, still: false };
        bodies.set(npc.id, body);
        whenPeople(() => {
            body.person = personOf(fixLook(npc.look), stuff);
            scene.add(body.person.root);
        });
    }
    return {
        at: (id) => bodies.get(id)?.at ?? null,
        all: () => [...bodies.values()].filter(b => b.at).map(b => ({ npc: b.npc, at: b.at })),
        hot(id) { for (const b of bodies.values()) b.plate.classList.toggle('hot', b.npc.id === id); },   // the one the pointer is on: its name shown
        hold(id, face) { held = id && face ? { id, face } : null; },
        waved(at) { for (const body of bodies.values()) if (body.person && body.still && body.at && Math.hypot(body.at[0] - at[0], body.at[1] - at[1]) < SEEN) body.wave = performance.now() + 2200; },
        update(seconds) {
            const now = Date.now();
            for (const body of bodies.values()) {
                const want = whereAt(body.npc, now, spots, lane);
                if (!want) continue;
                let move = want.move, speed = want.speed;
                if (!body.at) { body.at = [...want.at]; body.yaw = want.yaw; }
                if (held?.id === body.npc.id) {   // talked with: still, and turned to whoever it is
                    const dx = held.face[0] - body.at[0], dz = held.face[1] - body.at[1];
                    if (move !== 'Sit') { move = 'Idle'; if (dx || dz) body.yaw = Math.atan2(-dx, -dz); }
                    speed = 0;
                } else {
                    const dx = want.at[0] - body.at[0], dz = want.at[1] - body.at[1], far = Math.hypot(dx, dz);
                    if (far > 40 || far < 0.02) { body.at = [...want.at]; body.yaw = want.yaw; }
                    else {   // behind its round (it was talked with, or the page slept): it walks faster until it is there
                        const step = Math.min(far, (want.move === 'Walk' ? Math.max(want.speed, far > 1 ? CATCH_UP : want.speed) : CATCH_UP) * seconds);
                        body.at = [body.at[0] + dx * step / far, body.at[1] + dz * step / far];
                        if (far > 0.3) { body.yaw = Math.atan2(-dx, -dz); move = 'Walk'; speed = step / Math.max(seconds, 1e-3); } else body.yaw = want.yaw;
                    }
                }
                body.still = move === 'Idle';
                if (body.wave && (performance.now() > body.wave || move !== 'Idle')) body.wave = 0;
                if (body.wave) move = 'Wave';
                if (move === 'Sit') move = clipOr('SitBench', 'Sit');
                if (body.person) {
                    body.person.root.position.set(body.at[0], 0, body.at[1]);
                    body.person.root.rotation.y = body.yaw;
                    body.person.move(move, { speed });
                    body.person.update(seconds);
                }
                const on = project([body.at[0], HEAD, body.at[1]]);
                const near = [...bodies.values()].filter(o => o !== body && o.at && Math.hypot(o.at[0] - body.at[0], o.at[1] - body.at[1]) < TOGETHER).map(o => o.npc.id);
                const saying = held?.id === body.npc.id || move === 'Walk' && near.length ? '' : sayingOf(body.npc, now, near, news()) ?? '';
                if (saying !== body.saying) { body.saying = saying; body.said.textContent = saying; body.said.style.display = saying ? 'block' : 'none'; }
                if (now - body.asked > 1000) { body.asked = now; body.mark.style.display = wants(body.npc.id) ? '' : 'none'; }
                body.plate.style.display = on ? '' : 'none';
                if (on) body.plate.style.transform = `translate(${on[0].toFixed(1)}px, ${on[1].toFixed(1)}px) translate(-50%, -100%)`;
            }
        },
    };
}
