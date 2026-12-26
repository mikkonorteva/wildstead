// What a body can do besides walking: the list everything else is made from — the buttons, the keys, what the
// others are shown. Each is a clip the figure has (assets/people.json):
//   seconds: done for so long, standing (a loop);  once: done once, over whatever else the body does;
//   seat: done on a seat (benches.js) for as long as one stays — the nearest one, walked to when it is near.
// Moving ends any of them. More of them come here: what one holds, what one works at, what it does to one.
export const ACTS = [
    { id: 'wave', label: 'Wave', key: '1', clip: 'Wave', seconds: 2.4 },
    { id: 'cheer', label: 'Cheer', key: '2', clip: 'Cheer', seconds: 2.4 },
    { id: 'sit', label: 'Sit', key: '3', clip: 'Sit', seat: true },
];
export const ONCE = new Set(['Kick', ...ACTS.filter(a => a.once).map(a => a.clip), 'Throw', 'Eat', 'Give', 'Cast']);   // (Throw: a thing thrown — a ball, a barrel — is one, though it is no gesture of its own)   // (and what is done once while one eats, gives, casts a line: main.js acting)
