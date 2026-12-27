// The menu and the boat share one hand-off to play. Count actual world
// renders, not elapsed timers: a blocked frame must never count as a good one.
export function settling(gl) {
    let fence = null, since = null, last = null, clean = 0, frames = 0;
    function reset() {
        if (fence) gl.deleteSync(fence);
        fence = since = last = null;
        clean = frames = 0;
    }
    function frame(now, ready) {
        if (!ready) { reset(); return false; }
        if (since === null) {
            since = now;
            // A submitted shader or texture upload can still be in the GPU queue.
            // Poll once per real frame, never block with finish() or readPixels().
            fence = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
            if (fence) gl.flush();
        }
        // Even a long stall just before hand-off needs fresh frames afterwards.
        if (last !== null && now - last > 1200 && frames >= 2 && clean) {
            since = now;
            frames = 0;
        }
        frames++;
        if (last !== null && now - last <= 100) clean++;
        else clean = 0;
        last = now;
        if (fence && now - since < 3000 && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return false;
        // A low frame rate shouldn't strand anyone in the menu.
        return frames >= 3 && ((clean >= 2 && now - since >= 120) || now - since >= 1400);
    }
    return { frame, reset };
}

export function boarding(panel, gl) {
    const title = panel.querySelector('h2'), label = panel.querySelector('[role=status]');
    const check = settling(gl);
    let resolve, timeout, began, arrived, earliest, stats = null, last = null;
    const say = s => { if (label.textContent !== s) label.textContent = s; };
    panel.addEventListener('cancel', e => e.preventDefault());
    addEventListener('keydown', e => {
        if (panel.open) { e.stopImmediatePropagation(); if (!e.metaKey && !e.ctrlKey) e.preventDefault(); }
    }, true);
    document.addEventListener('visibilitychange', () => { last = null; });
    function open(name, crossing = false) {
        began = performance.now();
        title.textContent = name;
        say(crossing ? 'Rowing ashore…' : 'Getting ready…');
        panel.showModal();
    }
    function wait(minimumMs = 0) {
        arrived = performance.now();
        earliest = arrived + minimumMs;
        return new Promise(done => {
            resolve = done;
            // A missing model must lead back to a usable menu, not an endless spinner.
            timeout = setTimeout(() => done(false), 45000);
        });
    }
    function close(success = true) {
        clearTimeout(timeout);
        resolve = null;
        check.reset();
        panel.close();
        last = performance.now();
        stats = success ? { place: title.textContent, loadMs: Math.round(last - began), controlAt: last, worstGapMs: 0, frames: 0 } : null;
    }
    function rendered(inPlace, ground, sound) {
        const now = performance.now();
        if (!panel.open) {
            if (stats && !document.hidden && (last ?? now) - stats.controlAt < 10000) {
                if (last !== null) stats.worstGapMs = Math.max(stats.worstGapMs, Math.round(now - last));
                last = now;
                stats.frames++;
            }
            return;
        }
        if (!resolve) return;
        // Audio can be denied by the browser or a sound file can be offline.
        const ready = sound || now - arrived >= 3500;
        say(!inPlace ? 'Finding your bearings…' : !ground ? 'Preparing the landscape…' : !ready ? 'Tuning in…' : 'Almost there…');
        if (check.frame(now, inPlace && ground && ready) && now >= earliest) {
            resolve(true);
            resolve = null;
            clearTimeout(timeout);
        }
    }
    return { open, wait, rendered, close, active: () => panel.open, report: () => stats && { ...stats } };
}
