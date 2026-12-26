// The computer one writes a program into (codeview.js has what it is for): a panel down the left side, so that what the
// program does is seen beside it. What to do, what the machine understands, the program itself with its lines numbered —
// the line it is at is lit, the line something is wrong with is red — and what the machine says.
//
//   const t = terminal({ run, stop, next, typed })
//       run(text) · stop() · next(): go on to what comes after · typed(text): it has been changed
//   t.open({ title, text, code, paper, start }) · t.close() · t.showing()
//       paper: HTML of what there is to go by · start: the code it began with (Reset code)
//   t.busy(on) · t.line(n, 'at' | 'bad' | null) · t.say(text, 'bad' | 'good' | null) · t.paper(html)
//   t.strip([[name, ['done' | 'now' | '', …]], …])   how far one is, over the program: a mark for each garden, for each morning
//   t.finish(label)   it is done: the button that ran it goes on to what comes next (until the program is changed), so that
//       nobody runs the same again for want of seeing that it was right (Mikko 26.12.2026: "tää vaan pyörittää näitä samoja puzzleja")
const CSS = `
#terminal { position: fixed; left: 12px; top: 12px; bottom: 12px; z-index: 36; width: min(470px, calc(100vw - 24px)); box-sizing: border-box; display: none; flex-direction: column; gap: 9px; padding: 14px 16px; pointer-events: auto; color: #c9f2d5; background: #0b1610; border: 1px solid #2f5c42; box-shadow: 0 0 0 1px #000, 0 14px 44px rgba(0, 0, 0, 0.6); font: 14px/1.45 var(--read); }
#terminal.open { display: flex; }
#terminal header { display: flex; align-items: center; gap: 12px; } #terminal header b { flex: 1; font: 700 16px var(--serif); letter-spacing: 0.14em; text-transform: uppercase; color: #8dffb4; }
#terminal .what { color: #dcefe2; } #terminal .paper, #terminal .told { scrollbar-width: thin; scrollbar-color: #2f5c42 transparent; }
#terminal .paper { flex: 0 1 auto; min-height: 60px; overflow: auto; padding: 8px 10px; background: #0f2017; font: 12.5px/1.5 var(--mono); color: #a9d8b8; }
#terminal .paper dl { display: grid; grid-template-columns: max-content 1fr; gap: 1px 14px; margin: 0; } #terminal .paper dt { color: #8dffb4; } #terminal .paper dd { margin: 0; }
#terminal .paper p { margin: 0 0 6px; white-space: pre-wrap; overflow-wrap: anywhere; } #terminal .paper p:last-child { margin: 0; } #terminal .paper em { font-style: normal; color: #ffd36a; } #terminal .paper i { font-style: normal; color: #ff8f7d; }
#terminal .code { flex: 1 1 200px; min-height: 130px; display: flex; background: #050b07; border: 1px solid #2f5c42; } #terminal .code:focus-within { border-color: #8dffb4; }
#terminal .code pre { flex: none; width: 34px; margin: 0; padding: 9px 0; overflow: hidden; text-align: right; color: #4d7a5e; font: 13.5px/20px var(--mono); user-select: none; } #terminal .code pre span { display: block; padding-right: 7px; }
#terminal .code pre .at { color: #050b07; background: #ffd36a; } #terminal .code pre .bad { color: #fff; background: #c2402c; }
#terminal textarea { flex: 1; min-width: 0; margin: 0; padding: 9px 10px 9px 8px; border: 0; outline: 0; resize: none; background: none; color: #e6ffee; caret-color: #8dffb4; font: 13.5px/20px var(--mono); white-space: pre; overflow: auto; tab-size: 2; scrollbar-width: thin; scrollbar-color: #2f5c42 transparent; }
#terminal .told { min-height: 40px; max-height: 110px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; font: 13px/1.45 var(--mono); color: #a9d8b8; } #terminal .told.bad { color: #ffab9c; } #terminal .told.good { max-height: 190px; padding: 10px 12px; color: #ffe7a8; background: #2a2a12; border-left: 4px solid #ffd36a; font: 600 15px/1.45 var(--read); }
#terminal .strip { display: flex; flex-wrap: wrap; gap: 4px 18px; font: 12.5px/1.4 var(--mono); color: #7fae90; } #terminal .strip span { display: inline-flex; gap: 5px; align-items: center; } #terminal .strip i { width: 17px; height: 17px; box-sizing: border-box; border: 1px solid #2f5c42; border-radius: 50%; font: 700 11px/15px var(--mono); text-align: center; color: #06130b; } #terminal .strip .now { border-color: #ffd36a; box-shadow: 0 0 0 1px #ffd36a; } #terminal .strip .done { background: #8dffb4; border-color: #8dffb4; }
#terminal footer { display: flex; gap: 8px; align-items: center; } #terminal button { min-height: 38px; padding: 0 16px; font: 700 13px var(--serif); letter-spacing: 0.08em; text-transform: uppercase; color: #c9f2d5; background: #14291d; border: 1px solid #2f5c42; cursor: pointer; }
#terminal button:hover { border-color: #8dffb4; } #terminal button.main { color: #06130b; background: #8dffb4; border-color: #8dffb4; } #terminal button[hidden] { display: none; } #terminal .again { margin-left: auto; font-size: 11.5px; background: none; border-color: transparent; color: #7fae90; }
@media (max-width: 760px) { #terminal { top: auto; height: 62vh; } #terminal .what { font-size: 13px; } }
@media (min-width: 1000px) { body.at-terminal #notice { left: 500px; right: 200px; width: auto; max-width: none; margin: 0; transform: none; } }
body.at-terminal #bar, body.at-terminal #quest, body.at-terminal #corner { visibility: hidden; }`;
export function terminal({ run, stop, next, typed }) {
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
    const el = Object.assign(document.createElement('section'), { id: 'terminal' });
    el.innerHTML = '<header><b></b><button type="button" class="shut">Close</button></header><div class="what"></div><div class="paper"></div><div class="code"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Your program"></textarea></div><div class="strip"></div><div class="told" role="status"></div><footer><button type="button" class="main run">Run</button><button type="button" class="on" hidden>Run again</button><button type="button" class="again">Reset code</button></footer>';
    document.body.append(el);
    const $ = (q) => el.querySelector(q), code = $('textarea'), gutter = $('pre'), told = $('.told'), go = $('.run'), on = $('.on');
    let start = '', mark = null, busy = false, onward = null;
    const ends = (label) => { onward = label; go.textContent = label ?? (busy ? 'Stop' : 'Run'); on.hidden = !label; };
    const lines = () => { const n = code.value.split('\n').length; gutter.innerHTML = Array.from({ length: n }, (_, i) => `<span${mark?.n === i + 1 ? ` class="${mark.how}"` : ''}>${i + 1}</span>`).join(''); gutter.scrollTop = code.scrollTop; };
    const line = (n, how) => { mark = n ? { n, how } : null; for (const s of gutter.querySelectorAll('.at, .bad')) s.className = ''; if (mark) { const s = gutter.children[n - 1]; if (s) s.className = how; if (how === 'bad') { const y = (n - 1) * 20; if (y < code.scrollTop || y > code.scrollTop + code.clientHeight - 40) code.scrollTop = Math.max(0, y - 60); } } };
    const say = (t, how = null) => { told.textContent = t; told.className = 'told' + (how ? ' ' + how : ''); told.scrollTop = how ? 0 : told.scrollHeight; };
    const start_ = () => { if (busy) { stop(); return; } ends(null); line(null); run(code.value); };
    const goOn = () => { if (!busy && onward) { ends(null); next(); } else start_(); };
    const close = () => { if (!el.classList.contains('open')) return; if (busy) stop(); el.classList.remove('open'); document.body.classList.remove('at-terminal'); code.blur(); };
    go.addEventListener('click', goOn); on.addEventListener('click', start_); $('.shut').addEventListener('click', close);
    $('.again').addEventListener('click', () => { if (busy) stop(); ends(null); code.value = start; line(null); lines(); typed(start); say(''); });
    code.addEventListener('input', () => { ends(null); line(null); lines(); typed(code.value); }); code.addEventListener('scroll', () => { gutter.scrollTop = code.scrollTop; });
    const put = (t) => { if (!document.execCommand('insertText', false, t)) { code.setRangeText(t, code.selectionStart, code.selectionEnd, 'end'); code.dispatchEvent(new Event('input')); } };   // (so that undo knows of it)
    el.addEventListener('keydown', (e) => {   // (what is typed here is not walked by)
        e.stopPropagation();
        if (e.key === 'Escape') { close(); return; }
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); goOn(); return; }
        if (e.target !== code) return;
        if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); put('  '); }
        if (e.key === 'Enter') { e.preventDefault(); const before = code.value.slice(0, code.selectionStart), now = before.slice(before.lastIndexOf('\n') + 1); put('\n' + /^ */.exec(now)[0] + (/[{([]\s*$/.test(now) ? '  ' : '')); }
        if (e.key === '}' && code.selectionStart === code.selectionEnd) { const at = code.selectionStart, from = code.value.lastIndexOf('\n', at - 1) + 1, now = code.value.slice(from, at); if (/^ {2,}$/.test(now)) { e.preventDefault(); code.setSelectionRange(at - 2, at); put('}'); } }
    });
    for (const k of ['keyup', 'keypress', 'pointerdown', 'wheel']) el.addEventListener(k, (e) => e.stopPropagation());
    return {
        open(o) { $('header b').textContent = o.title; $('.what').textContent = o.text; $('.paper').innerHTML = o.paper; start = o.start; code.value = o.code; mark = null; lines(); code.scrollTop = 0; say(''); ends(null); el.classList.add('open'); document.body.classList.add('at-terminal'); if (document.pointerLockElement) document.exitPointerLock(); if (matchMedia('(pointer: fine)').matches) { code.focus(); code.setSelectionRange(code.value.length, code.value.length); } },
        close, showing: () => el.classList.contains('open'), line, say,
        busy(b) { busy = b; go.textContent = b ? 'Stop' : onward ?? 'Run'; go.classList.toggle('main', !b); code.readOnly = b; },
        paper: (html) => { $('.paper').innerHTML = html; }, finish: (label) => { ends(label); go.classList.add('main'); },
        strip: (rows) => { $('.strip').innerHTML = rows.map(([name, marks]) => `<span>${name} ${marks.map(m => `<i class="${m}">${m.startsWith('done') ? '✓' : ''}</i>`).join('')}</span>`).join(''); },
        code: () => code.value,
    };
}
