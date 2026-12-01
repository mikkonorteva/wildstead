// A place out in the wild (models/wilds.js) built into the group the village stands it in (wild.js), drawn as
// models/draw.js draws things — and how high it stands.
//   grown(g, kind, arg?, lamp?) → its height; lamp: the material for its 'lamp' layer, if it has one (the Lantern's glass)
//   (and g.userData.shrubs: where leaves are to grow on it, in its own space — [x, y, z, rx, ry] each — if anywhere)
import { kit } from './kit.js';
import { WILD_MODELS } from './wilds.js';
import { drawn } from './draw.js';

export function grown(g, kind, arg = undefined, lamp = null) {
    const k = kit(['solid']), high = WILD_MODELS[kind](k, arg);
    for (const mesh of [...drawn(k, { lamp }).group.children]) g.add(mesh);
    if (k.shrubs) g.userData.shrubs = k.shrubs;
    return high;
}
