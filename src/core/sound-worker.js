// What sound.js has made sample by sample, made off to one side: a thread of its own works out a gun's report, an
// engine's loop, the street's answer (sound-make.js), and hands back the numbers — the picture never waits for them.
//   asked: { id, what: 'shot' | 'engine' | 'street', args: what its maker takes }
//   answered: { id, parts: [Float32Array, …] } — or { id, error }

import { engineLoop, shotSound, streetEcho } from './sound-make.js';

const MAKERS = { shot: shotSound, engine: engineLoop, street: streetEcho };

self.onmessage = ({ data: { id, what, args } }) => {
    try {
        const made = MAKERS[what](...args), parts = Array.isArray(made) ? made : [made];
        self.postMessage({ id, parts }, parts.map(p => p.buffer));
    } catch (err) { self.postMessage({ id, error: String(err?.message ?? err) }); }
};
