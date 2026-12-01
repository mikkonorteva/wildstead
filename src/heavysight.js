// The sight of a heavy one in hand (City's #heavySight, sightOn, SIGHTS — city_editor src/main.js, style.css): a
// reticle of its own for each, a ring round it for how far it is done (the megabomb's lock), what it says under it, and
// what to do. In the middle of the view through one's own eyes; at the pointer from above.
//
//   const sight = heavySight(parent)
//   sight.show(state | null, [x, y] on the screen)    state: heavyplay.js frame().sight
const SIGHTS = {
    megabomb: '<path d="M-22,-12 v-10 h10 M12,-22 h10 v10 M22,12 v10 h-10 M-12,22 h-10 v-10"/><circle r="1.6" class="dot"/>',
    mortar: '<path d="M0,-6 v-20 M0,6 v28 M-6,0 h-16 M6,0 h16"/><path d="M-5,12 h10 M-4,18 h8 M-3,24 h6 M-2,30 h4" class="thin"/><circle r="1.4" class="dot"/>',
    drone: '<circle r="10"/><path d="M-20,0 h8 M12,0 h8 M0,-20 v8"/>',
    bomber: '<circle r="10"/><path d="M-20,0 h8 M12,0 h8 M0,-20 v8"/>',
    throw: '<circle r="7"/><circle r="1.4" class="dot"/>',
};
const CSS = `
#heavySight { position: fixed; left: 0; top: 0; width: 120px; height: 120px; margin: -60px 0 0 -60px; z-index: 6; pointer-events: none; text-align: center; color: #fff; }
#heavySight[hidden] { display: none; }
#heavySight svg { width: 120px; height: 120px; overflow: visible; filter: drop-shadow(0 0 1.5px rgba(0, 0, 0, 0.9)); }
#heavySight svg .mark * { fill: none; stroke: rgba(255, 255, 255, 0.92); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#heavySight svg .mark .thin { stroke-width: 1; opacity: 0.8; }
#heavySight svg .mark .dash { stroke-dasharray: 3 3; }
#heavySight svg .mark .dot { fill: #fff; stroke: none; }
#heavySight svg .done { fill: none; stroke: #ffd257; stroke-width: 2.5; transform: rotate(-90deg); stroke-dasharray: 0 999; opacity: 0.9; }
#heavySight b { display: block; margin-top: -6px; font: 600 12px/1.2 system-ui, sans-serif; letter-spacing: 0.06em; text-shadow: 0 1px 2px #000; font-variant-numeric: tabular-nums; white-space: nowrap; }
#heavySight small { display: block; margin-top: 2px; font-size: 10px; opacity: 0.75; text-shadow: 0 1px 2px #000; white-space: nowrap; }
#heavySight.waiting svg .mark * { stroke: rgba(255, 255, 255, 0.35); }
#heavySight.waiting b { color: #ffcf5a; }
#heavySight.bad svg .mark * { stroke: #ff6a4d; }
#heavySight.bad b { color: #ff8a6d; }
#heavySight.lock svg .mark * { stroke: #ff4d3d; }
#heavySight.lock .done { stroke: #ff4d3d; }
#heavySight.lock b { color: #ff6a4d; }
body.heavy-aiming canvas { cursor: none; }
`;

export function heavySight(parent = document.body) {
    const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
    const box = document.createElement('div'); box.id = 'heavySight'; box.hidden = true; parent.append(box);
    let kind = '';
    const LENGTH = 2 * Math.PI * 34;
    function show(state, at) {
        document.body.classList.toggle('heavy-aiming', !!state);
        if (!state || !at) { box.hidden = true; return; }
        box.hidden = false;
        if (kind !== state.kind) { kind = state.kind; box.innerHTML = `<svg viewBox="-60 -60 120 120"><circle r="34" class="done"/><g class="mark">${SIGHTS[kind] ?? SIGHTS.throw}</g></svg><b></b><small></small>`; }
        box.style.left = `${at[0]}px`; box.style.top = `${at[1]}px`;
        box.firstChild.firstChild.style.strokeDasharray = `${(state.done * LENGTH).toFixed(1)} ${LENGTH.toFixed(1)}`;
        box.className = state.color;
        if (box.children[1].textContent !== state.word) box.children[1].textContent = state.word;
        if (box.children[2].textContent !== state.note) box.children[2].textContent = state.note;
    }
    return { show };
}
