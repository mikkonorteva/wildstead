// Words over a head: whoever talks has what they say standing over them, one sentence or two at a time, in a colour of
// their own — and nothing else on the screen is a conversation (Mikko 26.12.2026, of the first adventure island: "näin
// tän kaiken keskustelun pitää toimia ylipäätään! kaikkialla pelissä").
//
//   inTurns(text)          what is too long to be read over a head, cut where its sentences end → [text, …]
//   colorOf(id)            the colour somebody's words are in, always the same
//   const words = sayer({ layer, project })      layer: where on the page; project([x, y, z]) → [px, py] or null
//   await words.say(text, { color, at, speak })  at() → where the head is; speak(piece) → its speech (speech.js), or null
//                          → true when all of it was said, false when it was broken off
//   words.next()           read already: the next piece at once · words.clear() broken off · words.on() · words.frame()
export const MY_COLOR = '#ffffff';
const COLORS = ['#ffd27a', '#9fe3c0', '#ffb39a', '#b9c8ff', '#f3b6dc', '#c9e58a', '#8fdcf0'];
export function colorOf(id) { let h = 7; for (const c of String(id)) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return COLORS[h % COLORS.length]; }

const MOST = 130;   // letters over a head at once
export function inTurns(text, most = MOST) {
    const parts = String(text).trim().match(/[^.!?…]+[.!?…]*["”’)]*\s*|[.!?…]+["”’)]*\s*/g) ?? [], out = [];
    for (const p of parts) { if (out.length && (out.at(-1) + p).trim().length <= most) out[out.length - 1] += p; else out.push(p); }
    return out.map(p => p.trim()).filter(Boolean);
}
export const secondsOf = (text) => 1.1 + text.length * 0.058;   // (as long as it takes to read)

export function sayer({ layer, project, now = () => performance.now() }) {
    let mine = null;
    const place = () => {
        if (!mine) return;
        const { el, at } = mine, p = project(at());
        el.style.visibility = p ? '' : 'hidden'; if (!p) return;
        const w = el.offsetWidth, h = el.offsetHeight;
        el.style.transform = `translate(${Math.round(Math.max(8, Math.min(innerWidth - w - 8, p[0] - w / 2)))}px, ${Math.round(Math.max(8, p[1] - h))}px)`;
    };
    const drop = () => { if (!mine) return; mine.el.remove(); if (mine.speech && !mine.speech.over()) mine.speech.skip(); mine = null; };
    return {
        async say(text, { color = MY_COLOR, at, speak = () => null }) {
            if (mine) { mine.gone = true; drop(); }
            for (const piece of inTurns(text)) {
                const el = Object.assign(document.createElement('div'), { className: 'adv-said', textContent: piece }); el.style.color = color; layer.append(el);
                const one = mine = { el, at, next: false, gone: false, speech: speak(piece) }; place();
                const until = now() + 1000 * secondsOf(piece);
                while (now() < until && !one.next && !one.gone) await new Promise(r => setTimeout(r, 40));
                if (one.gone) return false;
                drop();
            }
            return true;
        },
        next() { if (mine) mine.next = true; },
        clear() { if (mine) { mine.gone = true; drop(); } },
        on: () => !!mine,
        frame: place,
    };
}
