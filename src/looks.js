// What one sees, looking at a thing (Mikko 29.11.2026: "melkein jokaista pelin itemiä pitäisi pystyä katsomaan"):
// nearly everything one can point at has "Look" among what can be done with it, and this is what it says. Words
// only — main.js knows what was pointed at and asks here.
//
//   lookAtAnimal(kind, state)     an animal, and what it is doing
//   lookAtHollow(state)           one of the Hollow
//   lookAtFolk(id, name, role)    one of the village
//   lookAtPerson(name, holding)   another who is here (holding: a thing's name, or null)
//   lookAtBed(crop, stage, ripe, left, own)   a tilled bed, and what is in it
//   lookAtFurniture(kind, whose)  what stands in a house (whose: null nobody's, 'mine', or a name)
//   lookAtDoor(whose, inside)     the door of a house
//   lookAtBench() · lookAtPiece(name, note, own)
import { TROPHIES } from './isle/trophies.js';
import { ISLE } from './place.js';

const ANIMALS = {
    hare: 'A hare. All ears and hind legs: it is deciding whether you are worth running from.',
    squirrel: 'A squirrel, red going grey at the tail. It keeps a trunk between itself and you.',
    fox: 'A fox. It looks at you as if you were the one out of place.',
    tanuki: 'A tanuki: a round dog in a mask. It trots as if late for something.',
    badger: 'A badger, low and broad. Whatever it is digging for, it means to have.',
    hedgehog: 'A hedgehog. It snuffles along the ground and has not the least fear of you. Nobody hunts these.',
    roe: 'A roe deer. Small, quick, and never alone for long.',
    sika: 'A sika deer, spotted along the back. These bow to people. Nobody remembers who taught them.',
    moose: 'A moose. It is larger than seems reasonable, and it knows that it is.',
    bear: 'A bear. It has seen you. It has not made up its mind.',
    wolf: 'A wolf, lean and grey. Where there is one there are others.',
    dog: 'A dog, of no breed anyone could name. It looks at you as if it has been waiting.',
    cat: 'A cat, who was here first, and would like that understood.',
    hen: 'A hen, busy about the dirt, muttering to herself about all of it.',
    boar: 'A wild boar. All shoulder. It turns the ground over as it goes.',
    crow: 'A crow. It watches what you carry, not you.',
    owl: 'An owl, on its post. Its head turns further than a head should.',
};
const DOING = { rest: 'It is lying up.', graze: 'It is feeding.', idle: null, alert: 'It has heard something.', stare: 'It is watching you.', flee: 'It is going, fast.', fly: 'It is off.', down: 'It is dead.' };
export const lookAtAnimal = (kind, state) => [ANIMALS[kind] ?? 'An animal.', DOING[state] ?? null].filter(Boolean).join(' ');

const HOLLOW = ['One of the Hollow. It was somebody. The clothes are a decent person’s clothes, gone to rag.', 'One of the Hollow. It stands as a coat stands on a peg: nothing in it holding it up.', 'One of the Hollow. Its eyes have the light on in them and nobody home.'];
export const lookAtHollow = (state, n = 0) => `${HOLLOW[n % HOLLOW.length]} ${state === 'hunt' ? 'It is coming for you.' : state === 'roam' ? 'It is walking nowhere in particular.' : 'It has not noticed you. Only the head, they say, matters to them.'}`;

const FOLK = {
    wren: 'Wren, the shopkeeper. A pack that is taller than she is, and she has never once put it down to talk.',
    hollis: 'Hollis, the lamp keeper. A pole over his shoulder and oil on his cuffs. He counts the lamps as he passes them, every time.',
    juno: 'Juno, the mechanic. Burnt fingers, a loupe pushed up into the hair, and pockets that clink.',
};
export const lookAtFolk = (id, name, role) => FOLK[id] ?? `${name}, ${role}.`;
export const lookAtPerson = (name, holding = null) => `${name}. One of the village, as you are.${holding ? ` Carrying ${holding.replace(/^A /, 'a ').replace(/^An /, 'an ')}, ready to hand.` : ''}`;

const STAGES = ['just sown: nothing to see but a line in the soil', 'up: two leaves and a great deal of hope', 'well on, and filling out', 'ripe'];
export function lookAtBed(crop, stage, ripe, left, own = true) {
    if (!crop) return own ? 'A bed you tilled. Bare, dark, and waiting for seed.' : 'Somebody’s tilled bed, bare. Theirs to sow.';
    return `${own ? 'Your' : 'Somebody’s'} ${crop.toLowerCase()}, ${ripe ? 'ripe: ready to bring in' : STAGES[Math.max(0, Math.min(2, stage))]}.${!ripe && left ? ` ${left[0].toUpperCase()}${left.slice(1)}.` : ''}`;
}

const FURNITURE = {
    ...(ISLE ? Object.fromEntries(TROPHIES.map(t => [t.kind, t.island + '. ' + t.note])) : {}),
    cabinet: 'A steel cabinet, taller than you, the paint gone to rust at the foot. A hasp, and a padlock that has outlasted whoever had the key.',
    tansu: 'A chest of drawers, dark wood, iron handles worn bright where hands go.',
    shelf: 'Shelves. Books with their backs faded to one colour, jars, a row of things somebody thought worth keeping.',
    shoes: 'A shoe cupboard, by the door, where a house keeps its outdoors.',
    counter: 'Kitchen cupboards under a counter: a sink, two rings, a kettle with a dent in it.',
    cooler: 'A cold box. It hums. Whatever runs it has gone on running with nobody to ask it to.',
    crates: 'Crates, stacked and lettered. The lettering is nobody’s you know.',
    racks: 'Store racks, floor to ceiling, built by someone who expected a great deal to put on them.',
    table: 'A low table, cushions set round it, as if for people expected shortly.',
    dining: 'A kitchen table and two stools.',
    futon: 'A bed, on the floor, its head to the wall.',
    lamp: 'A paper lantern on the floor. It gives the room the colour of weak tea.',
    plant: 'A plant in a pot. Somebody waters it, or it has learnt to do without.',
    rug: 'A rug, worn thin in the middle where the table stands.',
    armchair: 'An armchair, the seat of it shaped by somebody who sat in it a long time.',
    stove: 'A cast-iron stove, the fire small in its window. The kettle on it is always nearly ready.',
    screen: 'A folding screen, four leaves of gold, and hills on them that go on from one leaf to the next.',
    bonsai: 'A bonsai: a whole old tree, kept no bigger than a cat by a great many patient people.',
    tanuki: 'A glazed tanuki, hat on, bottle in hand, very pleased with himself. Luck for the house, they say.',
    clock: 'A long-case clock. It ticks the right number of times. The hands go the wrong way round.',
    aquarium: 'Glassfish, five of them, pale as breath. The water is lit by nothing but them.',
    orb: 'A light that hangs in a brass ring, on nothing. It hums, if you put your ear close. Do not put your ear close.',
};
export const FURNISHED = Object.keys(FURNITURE);
export const lookAtFurniture = (kind, whose = null) => `${FURNITURE[kind] ?? 'Something of the house’s.'}${whose === 'mine' ? ' Yours.' : whose ? ` ${whose}’s.` : ''}`;

export function lookAtDoor(whose = null, inside = false) {
    if (whose === 'mine') return inside ? 'Your own door, from the inside. The village is on the other side of it.' : 'Your own door. It knows your hand.';
    if (whose) return `${whose}’s door. Their name is on the plate beside it. It is not locked: nobody here locks a door.`;
    return inside ? 'The door, from inside. It slides if you lean on it.' : 'The door of a house that is nobody’s now. Wood gone silver, a sill worn hollow. It slides if you lean on it.';
}
export const lookAtBench = () => 'A bench. Planks gone grey, and a dip in the middle from a great many sittings-down.';
export const lookAtPiece = (name, note, own) => `${name}${own ? ', put here by you' : ', put here by somebody of the village'}.${note ? ` ${note}` : ''}`;
