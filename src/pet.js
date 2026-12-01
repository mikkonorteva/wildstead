// A DOG OF ONE'S OWN: a stray by the market corner, won over with something to eat — and from then on at one's heel:
// trotting after one, catching up at a run when one has gone on, sitting when one stops, lying down when one stays,
// nosing about, its tail going when one is near. One's own is kept on one's part of the register (pet: { name, seed,
// stay? }); everyone sees everyone's following them. How it moves and what it does next is here; how it looks is
// animals.js (SPECIES.dog, poseOf) and models/animal.js. Rules only.
//
//   DOG                              how near it keeps, when it follows, how fast, when it is lost and comes back
//   dogOf(seed, at)                  → a dog where it is: { kind, seed, at: [x, z], yaw, t, gait, speed, state, still, wag }
//   dogStep(d, seconds, world)       what it does for so long. world: { owner: [x, z] | null, stay: bool, free(x, z) →
//                                    whether it can stand there, rand() } → 'lost' when it is too far from its owner (to be put by them)
//   nameOf(seed)                     a name, as a dog would have one; names: all of them
export const DOG = { keep: 1.8, follow: 3.4, walk: 2.4, run: 6.8, lost: 28, sit: 1.2, lie: 16 };
// a cat follows as it pleases: further behind, later, and more slowly — but it comes
export const CAT = { keep: 2.6, follow: 7, walk: 1.4, run: 5, lost: 34, sit: 0.8, lie: 9 };
const KIND = { dog: DOG, cat: CAT };
export const NAMES = ['Moss', 'Pippa', 'Rook', 'Bramble', 'Tuppence', 'Juniper', 'Biscuit', 'Nell', 'Otto', 'Wisp', 'Pepper', 'Fennel'];
export const nameOf = (seed) => NAMES[Math.abs(Math.floor(seed)) % NAMES.length];

export const dogOf = (seed, at, kind = 'dog') => ({ kind, seed, at: [...at], yaw: 0, t: 0, gait: 0, speed: 0, state: 'idle', still: 0, wag: 0, until: 0, stuck: 0 });

const turnTo = (d, want, by) => { let a = want - d.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); d.yaw += Math.max(-by, Math.min(by, a)); };
const into = (d, state) => { if (d.state !== state) { d.state = state; d.t = 0; } };

export function dogStep(d, seconds, { owner = null, stay = false, free = () => true, rand = Math.random }) {
    const DOG = KIND[d.kind] ?? KIND.dog;   // (a cat's own ways)
    d.t += seconds;
    const far = owner ? Math.hypot(owner[0] - d.at[0], owner[1] - d.at[1]) : 0;
    d.wag = owner ? Math.max(0, Math.min(1, 1.2 - far / 8)) : 0.15;
    if (owner && far > DOG.lost && !stay) return 'lost';
    const going = owner && !stay && (far > DOG.follow || (d.speed > 0 && far > DOG.keep));
    if (going) {
        // on towards a step short of one's owner, at a run when far behind
        const want = d.speed > DOG.walk ? (far > DOG.follow ? DOG.run : DOG.walk) : (far > 7 ? DOG.run : DOG.walk);
        d.speed += (want - d.speed) * Math.min(1, seconds * 4);
        const dir = Math.atan2(owner[0] - d.at[0], owner[1] - d.at[1]);
        let step = Math.min(d.speed * seconds, far - DOG.keep * 0.8), moved = false;
        for (const off of [0, 0.6, -0.6, 1.2, -1.2]) {   // straight on, or round what is in the way
            const a = dir + off, nx = d.at[0] + Math.sin(a) * step, nz = d.at[1] + Math.cos(a) * step;
            if (free(nx, nz)) { d.at = [nx, nz]; turnTo(d, a, seconds * 8); moved = true; break; }
        }
        if (moved) { d.gait += step; d.stuck = 0; } else { d.stuck += seconds; d.speed *= 0.5; if (d.stuck > 2.5) return 'lost'; }
        into(d, 'idle'); d.still = 0;
        return null;
    }
    // still: it turns to its owner, sits, and lies down in the end — and now and then noses about
    d.speed = Math.max(0, d.speed - seconds * 8);
    if (d.speed > 0.05) { d.gait += d.speed * seconds; return null; }
    d.speed = 0; d.still += seconds;
    if (owner) turnTo(d, Math.atan2(owner[0] - d.at[0], owner[1] - d.at[1]), seconds * 2.5);
    if (d.state === 'sniff') { if (d.t > 3) into(d, 'sit'); return null; }
    if (d.still > DOG.lie) into(d, 'rest');
    else if (d.still > DOG.sit) { if (d.state !== 'sit' && d.state !== 'rest') into(d, 'sit'); if (d.state === 'sit' && d.t > 5 && rand() < seconds * 0.12) into(d, 'sniff'); }
    return null;
}
