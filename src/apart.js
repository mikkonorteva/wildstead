// What is one's own alone, kept apart from the village's register (register.js): the sheet, the store at home, the
// chart. The register is one piece of 64 KB for everyone together, and with all of this in it about a dozen people
// filled it — after which nobody's was kept any more. Here each has a place of their own: their Kuukan account
// (kuukan.mine), or for a guest, who has no account, the page's own storage.
//
// A value there is at most 4 KB as JSON, and there are at most 32 keys. A value that fits is kept as { w, v } (w: the
// world it is of); a longer one is cut into parts, written first, under names nothing is using — and only then its key
// says which they are: { w, p: [names] }. So a write that stops half way leaves what was there before.
//
// Not read is not the same as nothing kept: read() throws, and then nothing may be written (register.js unread).
export const PRIVATE = ['sheet', 'store', 'hotbar', 'chart', 'seen', 'picked', 'nest', 'eggs', 'deep'];
export const MOST = 4096, PARTS = Array.from({ length: 20 }, (_, i) => `part${i}`);
const MOVED = 'moved';   // (kept once everything has come here from the register: from then on what is here is what counts)

const waits = (ms) => new Promise(r => setTimeout(r, ms));
// fn tried again after each of the waits; the last failure is the caller's.
export async function tries(fn, pauses) {
    for (const ms of pauses) { try { return await fn(); } catch { await waits(ms); } }
    return fn();
}
// A text in pieces that each fit as a value of their own (as JSON a quote takes two).
export function pieces(text, most = MOST) {
    const out = [];
    for (let at = 0; at < text.length;) {
        let n = Math.min(most - 2, text.length - at);
        while (JSON.stringify(text.slice(at, at + n)).length > most) n = Math.floor(n * 0.9);
        out.push(text.slice(at, at + n)); at += n;
    }
    return out;
}

// box: { get(key), set(key, value | null) } — both may fail. world: the world it is of; what is of another is nothing.
export function keptApart({ box, world, reads = [400, 1200, 3000], writes = [500, 1500] }) {
    const texts = new Map(), parts = new Map();   // key → its value as JSON; key → the names of its parts
    let data = {}, moved = false;
    const put = (key, value) => tries(() => box.set(key, value), writes);
    return {
        get data() { return data; },
        get moved() { return moved; },
        has: (key) => texts.has(key),
        async read() {
            const old = [];
            for (const key of PRIVATE) {
                const raw = await tries(() => box.get(key), reads);
                if (raw === undefined || raw === null) continue;
                if (raw.w !== world) { old.push(key); continue; }
                let text = JSON.stringify(raw.v);
                if (Array.isArray(raw.p)) {
                    text = '';
                    for (const name of raw.p) { const piece = await tries(() => box.get(name), reads); if (typeof piece !== 'string') throw new Error(`a part of ${key} is missing`); text += piece; }
                    parts.set(key, raw.p);
                }
                data[key] = JSON.parse(text); texts.set(key, text);
            }
            moved = (await tries(() => box.get(MOVED), reads))?.w === world;
            // of another world, or a part nothing uses any more: gone (another time, if it will not go now)
            const used = new Set([...parts.values()].flat());
            for (const name of PARTS) if (!used.has(name) && (await box.get(name)) != null) old.push(name);
            for (const key of old) { try { await box.set(key, null); } catch { /* another time */ } }
        },
        async write(key, value) {
            const text = value === null || value === undefined ? null : JSON.stringify(value);
            if (text === (texts.get(key) ?? null)) return;   // (as it was: nothing to send)
            if (text === null) { await put(key, null); texts.delete(key); parts.delete(key); const { [key]: gone, ...rest } = data; data = rest; return; }
            const whole = { w: world, v: JSON.parse(text) };
            let names = null;
            if (JSON.stringify(whole).length <= MOST) await put(key, whole);
            else {
                const cut = pieces(text), used = new Set([...parts.values()].flat()), free = PARTS.filter(n => !used.has(n));
                if (cut.length > free.length) throw new Error('there is no more room for what you keep');
                names = free.slice(0, cut.length);
                for (let i = 0; i < cut.length; i++) await put(names[i], cut[i]);
                await put(key, { w: world, p: names });
            }
            if (names) parts.set(key, names); else parts.delete(key);
            texts.set(key, text); data = { ...data, [key]: whole.v };
        },
        async settle() { await put(MOVED, { w: world }); moved = true; },
    };
}

// A guest's: this page's own storage, under who they are — or null where the page has none.
export function pageBox(who, storage) {
    const name = (key) => `wildstead.${who}.${key}`;
    try { storage.setItem(name('try'), '1'); storage.removeItem(name('try')); } catch { return null; }
    return {
        get: async (key) => { const t = storage.getItem(name(key)); return t === null ? undefined : JSON.parse(t); },
        set: async (key, value) => { if (value === null) storage.removeItem(name(key)); else storage.setItem(name(key), JSON.stringify(value)); },
    };
}

// What the others see of someone's sheet, now that it is not in the register: where they stand on the Lantern, the
// signs they hold and the records they have found (quests.js tallyOf, relics.js recordsWith) — marks, and nothing else.
const SHOWN = /^(stand|sign|rec)\.[a-z0-9.]+$/;
export const shownOf = (sheet) => (sheet ? Object.keys(sheet.marks ?? {}).filter(k => sheet.marks[k] === true && SHOWN.test(k)).sort().join(' ') : null);
export const sheetOfShown = (shown) => ({ abilities: {}, marks: Object.fromEntries(String(shown).split(' ').filter(k => SHOWN.test(k)).map(k => [k, true])) });
