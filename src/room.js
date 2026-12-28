// The room: everyone who has the village open hears what the others send. In Kuukan it is the app's own room
// (window.kuukan.room: relayed by Kuukan to those who have the same app open, nothing kept); outside Kuukan, the
// other tabs of this browser (a BroadcastChannel) — enough to try it with two windows side by side.
//
//   room.me                 { peer, name, color }
//   room.send(data)         to all the others
//   room.on(fn)             fn({ kind: 'join' | 'leave' | 'message', from: { peer, name, color }, data })
//                           fn({ kind: 'moved' }): one is on another island now, and none of those heard before are here
const K = window.kuukan;

function local() {
    const COLOURS = ['#fa8561', '#4ca8a8', '#b899eb', '#f5c24c', '#66ade0', '#8cd9b8', '#db4242'];
    const peer = Math.random().toString(36).slice(2, 10), me = { peer, name: `Guest ${peer.slice(0, 3)}`, color: COLOURS[Math.floor(Math.random() * COLOURS.length)] };
    const heard = [], tell = (e) => { for (const fn of heard) { try { fn(e); } catch (err) { console.error(err); } } };
    let channel = null;
    try { channel = new BroadcastChannel('kuukan-city'); } catch { /* alone, then */ }
    if (channel) {
        channel.onmessage = ({ data: m }) => {
            if (!m?.from?.peer || m.from.peer === peer) return;
            if (m.kind === 'join' && !m.back) channel.postMessage({ kind: 'join', back: true, from: me });   // to the one who came: I am here
            tell({ kind: m.kind, from: m.from, data: m.data });
        };
        channel.postMessage({ kind: 'join', from: me });
        addEventListener('pagehide', () => channel.postMessage({ kind: 'leave', from: me }));
    }
    return { me, send: (data) => channel?.postMessage({ kind: 'message', from: me, data }), on: (fn) => heard.push(fn) };
}

function kuukan() {
    const me = { peer: 'me', get name() { return K.me?.name ?? 'Guest'; }, get color() { return K.me?.color ?? '#4ca8a8'; } };   // (asked each time: Kuukan says who one is a moment after the page begins)
    let first = null;   // (the island one came to: Kuukan says it only when it changes)
    try { K.room.info?.()?.then?.((i) => { first = i?.code ?? null; }, () => {}); } catch { /* no rooms */ }
    const moved = (fn) => { let code = null; return (info) => { const was = code ?? first; code = info?.code ?? null; if (was && code && was !== code) fn({ kind: 'moved', from: {}, data: {} }); }; };
    return {
        me,
        send: (data) => { try { K.room.send(data); } catch { /* the room is away */ } },
        on: (fn) => { const at = moved(fn); return K.room.on((e) => { if (e.kind === 'room') { at(e.info); return; } const from = e.who || e.from; if (from?.peer) fn({ kind: e.kind, from, data: e.data || {} }); }); },
    };
}

export const room = K?.room ? kuukan() : local();
