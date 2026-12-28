// CASS: she has a boat, and in the boat a chair, and from the chair she sells things — on every beach where one may come to
// want them (Mikko 28.12.2026: "aseitakaan ei anneta aina noin vaan, vaan ne pitää kerätä/ostaa"). In Good Neighbours she is
// one of the story's own people (adventure/hood.js); by the landings of the fight islands she stands on her own (isle/shores.js).
export const CASS = {
    hz: 176, rate: 28, color: '#f2c58a', look: { hair: 5, hairColor: 4, top: 6, topColor: 9, bottom: 3, bottomColor: 3, shoes: 1, shoeColor: 2, sole: 0, acc: 2, accColor: 4, skin: 3, lashes: 1 },
    seen: 'She has a boat, and in the boat a chair, and from the chair she sells things. She looks at my pockets, one after the other.',
    poor: 'That is not that many coins, love. Come back when it is.', owned: 'You have one of those already, love. I should feel bad.',
};
// [id, what it is, the things of it, coins, what she says to it]
export const GOODS = [
    ['pistol', 'A pistol, and twelve rounds for it', { pistol: 1, rounds: 12 }, 260, 'It pulls to the left. So did he.'],
    ['shotgun', 'A shotgun, and six shells', { shotgun: 1, shells: 6 }, 420, 'For ducks, love. I never ask which ducks.'],
    ['rounds', 'Twelve rounds', { rounds: 12 }, 80, 'Count them. I would.'],
    ['shells', 'Six shells', { shells: 6 }, 50, 'Keep them dry. One of them has been in a fish.'],
    ['bandage', 'Two bandages', { bandage: 2 }, 12, 'I sell more of those going up the path than coming down it.'],
];
// …and on the beaches of the fight islands, for whoever has come with nothing at all
export const MORE = [
    ['padded', 'A padded coat', { padded: 1 }, 40, 'There is a hole in it already. That is luck, that is. They never hit the same place.'],
    ['crowbar', 'A crowbar', { crowbar: 1 }, 18, 'It opens things, love. I leave it at that.'],
];
export const GREETS = [
    'Buying? I have what floats ashore. You would be surprised what floats.', 'Oh, it is you. It is always you, or somebody very like you.',
    'I was here first, love. I am always here first.', 'Go on up, if you like. I shall be here. I am here till I am somewhere else.',
];
