// One hardware output for the page. A new instrument doesn't need to open a
// new device. Don't enqueue resume() every frame while a browser is waiting
// for a user gesture or the OS to make the output available.
let output = null, pending = false, retryAt = 0;
export function playback() {
    const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!AC) return null;
    return output ??= new AC({ latencyHint: 'interactive' });
}
export function wakeOutput(ctx, gesture = false) {
    if (!ctx || (ctx.state !== 'suspended' && ctx.state !== 'interrupted')) return;
    if (!gesture && (pending || performance.now() < retryAt)) return;
    pending = true;
    retryAt = performance.now() + 1000;
    ctx.resume().catch(() => {}).finally(() => { pending = false; });
}
