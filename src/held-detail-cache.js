// Lazy, optional detail assets. World callers never consult this cache.
export function createHeldDetailCache(load, onError = () => {}) {
    const models = new Map(), listeners = new Set();
    let state = 'idle', pending;
    const start = () => {
        if (state !== 'idle') return pending;
        state = 'loading';
        pending = Promise.resolve().then(load).then((nodes) => {
            for (const node of nodes) if (node?.name) models.set(node.name, node);
            state = 'ready';
            const callbacks = [...listeners]; listeners.clear();
            for (const fn of callbacks) { try { fn(); } catch (error) { onError(error); } }
        }, (error) => { state = 'failed'; listeners.clear(); onError(error); });
        return pending;
    };
    return {
        get(id) { start(); return models.get(id) ?? null; },
        subscribe(fn) {
            if (state === 'ready') queueMicrotask(fn);
            else if (state !== 'failed') listeners.add(fn);
            return () => listeners.delete(fn);
        },
        get state() { return state; },
        // Useful for a preload or validation; ordinarily get() starts the one request.
        ready: start,
    };
}
