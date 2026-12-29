// The company's slip of paper (memos.js): after the feast it comes down like the rest of the confetti, lies at the edge of
// the view for a while and is gone — or at once, if one clicks it. Nothing waits for it.
//
//   const M = memoView({ cue, file: () => '3107' });   M.drop({ n, seen, more }) · M.on() · M.away()
const LIES = 17, FALLS = 2.6;   // seconds
const el = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
export function memoView({ cue = () => {}, file = () => '' }) {
    document.head.append(Object.assign(document.createElement('style'), { textContent: `
#memo { position: fixed; left: 26px; top: 46%; z-index: 38; box-sizing: border-box; width: min(330px, calc(100vw - 40px)); padding: 15px 20px 17px; color: #2b2622; background: #eee2c6; border: 0; border-radius: 1px; box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45); text-align: left; cursor: pointer; transform: rotate(-2.2deg); transition: opacity 0.7s; }
#memo[hidden] { display: none; } #memo.gone { opacity: 0; } #memo.falls { animation: memo-falls ${FALLS}s cubic-bezier(0.3, 0.1, 0.5, 1) both; }
@keyframes memo-falls { 0% { transform: translate(34vw, -80vh) rotate(64deg) rotateX(70deg) scale(0.3); } 28% { transform: translate(13vw, -52vh) rotate(-38deg) rotateX(-40deg) scale(0.5); } 55% { transform: translate(19vw, -26vh) rotate(26deg) rotateX(48deg) scale(0.72); } 80% { transform: translate(2vw, -7vh) rotate(-13deg) rotateX(-16deg) scale(0.94); } 100% { transform: rotate(-2.2deg); } }
#memo small { display: block; margin-bottom: 9px; padding-bottom: 7px; border-bottom: 1px solid #b3a27d; font: 600 11px/1.5 var(--mono); letter-spacing: 0.07em; text-transform: uppercase; color: #945532; }
#memo p { margin: 0; font: 15px/1.5 var(--mono); } #memo p + p { margin-top: 9px; font-weight: 700; }
body:is(.finale, .dying, .at-chart) #memo { visibility: hidden; }
@media (max-width: 760px) { #memo { left: 20px; top: auto; bottom: 214px; padding: 11px 15px 12px; } #memo p { font-size: 14px; } }
@media (max-height: 520px) { #memo { top: 52px; bottom: auto; left: 12px; width: 300px; padding: 9px 14px 10px; } #memo p { font-size: 13px; line-height: 1.4; } #memo small { margin-bottom: 5px; padding-bottom: 4px; } }
@media (prefers-reduced-motion: reduce) { #memo.falls { animation: none; } }` }));
    const box = el('div', ''); box.id = 'memo'; box.hidden = true; box.setAttribute('role', 'status'); document.body.append(box);
    let till = 0;
    const away = () => { clearTimeout(till); box.classList.add('gone'); till = setTimeout(() => { box.hidden = true; }, 700); };
    box.addEventListener('click', (e) => { e.stopPropagation(); cue('ui_map'); away(); });
    return {
        drop({ n, seen, more }) {
            clearTimeout(till); box.replaceChildren(el('small', '', `Fresh Start  ·  File ${file()}  ·  Note ${n}`), el('p', '', seen)); if (more) box.append(el('p', '', more));
            box.className = ''; box.hidden = false; void box.offsetWidth; box.className = 'falls'; setTimeout(() => { if (!box.hidden) cue('ui_map'); }, FALLS * 900); till = setTimeout(away, (FALLS + LIES) * 1000);
        },
        on: () => !box.hidden, away,
    };
}
