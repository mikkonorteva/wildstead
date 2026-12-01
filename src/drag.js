// A thing carried by the pointer from one place on the page to another (Mikko 30.11.2026: "saa raahattua mutta ei mene
// pikavalikkoon"): not the browser's own dragging — which lets go when what it was taken from, or what it is taken to,
// is drawn again under it, as the bag and the bar are every time the register says anything — but the pointer
// followed: a picture of the thing under it, the place it is over lit, and where it is let go asked of the page then.
// What can be let go onto says so: data-drop="…" (dock.js: 'slot:3').
//
//   carry(el, { picture: () => svg or text, drop: (zone: Element | null, at: Element | null) => void })
//     zone: the nearest [data-drop] under the pointer when it is let go — null: let go elsewhere
//   A press without a move is a click, as it was; one that moved is not (the click after it is swallowed).
const STEP = 6;
export function carry(el, { picture, drop }) {
    el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        const x0 = e.clientX, y0 = e.clientY;
        let ghost = null, over = null;
        const light = (zone) => { if (zone === over) return; over?.classList.remove('drop-over'); over = zone; over?.classList.add('drop-over'); };
        const move = (m) => {
            if (!ghost) {
                if (Math.hypot(m.clientX - x0, m.clientY - y0) < STEP) return;
                ghost = document.createElement('div'); ghost.className = 'drag-ghost'; ghost.innerHTML = picture();
                document.body.append(ghost); document.body.classList.add('carrying');
            }
            ghost.style.transform = `translate(${(m.clientX - 24).toFixed(0)}px, ${(m.clientY - 24).toFixed(0)}px)`;
            light(document.elementFromPoint(m.clientX, m.clientY)?.closest('[data-drop]') ?? null);
        };
        const up = (u) => {
            removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
            if (!ghost) return;
            ghost.remove(); document.body.classList.remove('carrying'); light(null);
            const swallow = (c) => { c.stopPropagation(); c.preventDefault(); };
            addEventListener('click', swallow, true); setTimeout(() => removeEventListener('click', swallow, true), 0);
            if (u.type === 'pointercancel') return;
            const at = document.elementFromPoint(u.clientX, u.clientY);
            drop(at?.closest('[data-drop]') ?? null, at);
        };
        addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
}
