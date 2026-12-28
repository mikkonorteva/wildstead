// The last mark on each island is the receipt. An exhibit in rooms is just where the owner
// put it. No inventory slot, trade, second reward or migration of an old character.
export const TROPHIES = [
    ['fight.farm', 'Low Farm', 'Last light at the farm', 'One window still lit. Nobody home, three times.'],
    ['fight.well', 'Broken Well', 'The bottomless bucket', 'You can hear the bucket touch water. The string is four inches long.'],
    ['heavy.queue', 'The Queue', 'Ticket No. 1', 'Please take a number. The first one is still good.'],
    ['heavy.crowd', 'The Crowd', 'Standing room', 'A little circle of strangers. They left a space for you.'],
    ['heavy.guns', 'The Guns', 'A quiet battery', 'Both barrels plugged with cork. The corks have been painted black.'],
    ['heavy.swarm', 'The Swarm', 'Number nine', 'Its wings are quite still. It seems to like the window.'],
    ['heavy.closing', 'Closing Time', 'Last orders', 'A polished counter bell. Ring once for assistance.'],
    ['heavy.surveyor', 'The Surveyor', 'Surveyor’s lamp', 'The great eye, rewired for domestic use. You can switch it on.'],
    ['cur.pond', 'The Pond', 'July in a jar', 'A piece of summer ice. The lid is warm to the touch.'],
    ['cur.scales', 'The Scales', 'A goose in gold', 'The little goose weighs exactly as much as the real one thinks it does.'],
    ['cur.sizes', 'The Sizes', 'The last slice', 'The plate gets a little smaller every time you put it down.'],
    ['cur.shade', 'The Shade', 'Night watch', 'A reading lamp with a very long reach. At last you have the switch.'],
    ['cur.heads', 'The Committee', 'A quorum', 'Two votes in favour. The third would like to know what for.'],
    ['cur.years', 'The Years', 'A century in a pot', 'Turn the little brass key beneath the pot to change the age of the tree.'],
    ['pat.twin', 'The Twin', 'Both gardens', 'Two trees, planted on the same day. One of them remembers rain.'],
    ['code.garden', 'The Gardener', 'The junior gardener', 'Set it out at home and ask it to bring in the ripe crops from your beds.'],
    ['code.numbers', 'The Numbers', 'Shortwave set', 'It picks up the harbour office. More stations come in as your collection grows.'],
    ['pat.echo', 'The Echo', 'The late mirror', 'Tap the glass. Give the other side a moment.'],
    ['pat.door', 'The Door', 'A door to keep', 'A brass key, a green door and enough sky for one.'],
    ['story.lost', 'Lost Property', 'Item nineteen', 'A small brown suitcase. The label has been written four times, each time in your handwriting.'],
    ['story.maybe', 'Port Maybe', 'The nine-fifteen', 'The S.S. Perhaps, on a small sea of her own. Every morning she faces the other way.'],
    ['story.going', 'Going, Going', 'The third board', 'GONE, it says. Under it is a very small hammer, in case you should change your mind.'],
    ['story.obliged', 'Much Obliged', 'The hero, small', 'You, with a ladle and an umbrella. The face has been left smooth, at the request of the household.'],
    ['story.rest', 'Rest Assured', 'The night bell', 'A brass bell for the night porter. It rings a little before one touches it.'],
    ['story.release', 'Early Release', 'Eleven nails', 'A small white boat with a door in the bottom, nailed shut. Somebody has counted the nails, and then counted them again.'],
    ['trial.crows', 'The Scarecrows', 'The fifth pole', 'Its button eyes follow you to the kettle and back. It means well.'],
    ['trial.seek', 'Hide and Seek', 'Seven pairs of shoes', 'Six belong to the children. The seventh pair is yours. You are not sure when you took it off.'],
    ['trial.rings', 'The Rings', 'Airmail', 'A small post drone, off duty. The letter under it is always for tomorrow.'],
    ['trial.lantern', 'The Lantern', 'An answer', 'Light it, and somebody far out to the north lights theirs.'],
    ['trial.sheep', 'The Sheepdog', 'Number seven', 'It has its coat over its arm. It would rather not talk about it.'],
    ['trial.egg', 'The Egg', 'The last one down', 'It is not to be shaken. It knocks when it wants something.'],
    ['trial.soup', 'The Soup', 'The second spoon', 'She has the other one. When hers is in use, this one is warm.'],
    ['trial.letters', 'The Letters', 'Return to sender', 'A letterbox with your name on it. It was painted some time ago.'],
    ['trial.goat', 'The Goat', 'The Professor', 'A goat on five bales of hay. It is not looking down. It is looking down on you.'],
    ['trial.bees', 'The Bees', 'No flowers, please', 'A house on legs, fully let. At night one can hear them moving the furniture.'],
    ['trial.fog', 'The Fog', 'The fifth bell', 'It rings when nobody is there. It has rung twice since you began to read this.'],
    ['trial.fish', 'The Fishing Match', 'The anvil', 'Ninety kilos, says the label. Caught by hand.'],
    ['heavy.yard', 'The Breakyard', 'Off the clock', 'A little workshop vice. The jaws still hold the very first bent nail.'],
    ['heavy.nightfall', 'Nightfall', 'The good spade', 'It has dug one hole. Some mornings it has earth on it again.'],
    ['two.piano', 'The Piano', 'For four hands', 'It plays when two people are in the room. It does not say which two.'],
    ['two.dark', 'The Dark', 'The other lamp', 'It goes on when you go to bed. Somebody is keeping it pointed at the floor for you.'],
    ['two.wall', 'The Neighbours', 'Good fences', 'A piece of the wall, with a hole in it. Do not look through it if somebody is looking back.'],
    ['two.bell', 'The Big Bell', 'One to call', 'A small bell with two ropes. One of them moves by itself, around ten.'],
    // the north (act 2): last, so that the numbers of the others stay as they were
    ['story.intake', 'Intake', 'Three ribbons', 'Blue, green and grey, on one spool. Somebody has used rather a lot of the grey.', true],
    ['story.fair', 'The Fair', 'Best in show', 'A marrow in a bonnet, forty-one kilos. It has nothing to ask. Now and then one catches oneself telling it things.', true],
    ['heavy.stores', 'Safe Keeping', 'The key to the store', 'It was on the inside of the door. Nobody has asked for it back.', true],
    ['story.hood', 'Good Neighbours', 'The ninth bowl', 'It stands on the table, and it is clean. There is always one more bowl, in case somebody should come.', true],
].map(([mark, island, name, note, north = false], i) => {
    const id = mark.split('.')[1];
    return { mark, island, name, note, id, kind: 'trophy_' + id, number: i + 1, north, fight: /^(fight|heavy)\./.test(mark) };
});
export const TROPHY_BY_MARK = new Map(TROPHIES.map(t => [t.mark, t]));
export const TROPHY_BY_KIND = new Map(TROPHIES.map(t => [t.kind, t]));
export const TROPHY_PIECES = Object.fromEntries(TROPHIES.map(t => [t.kind, { w: 0.72, d: 0.64, h: 1.16, solid: true }]));
export const earned = (marks) => TROPHIES.filter(t => marks?.[t.mark] === true);
// ACT 2 (Mikko 28.12.2026): the north. Three quarters of the home waters done, and a letter comes, the same for everybody
// (homestory.js: the letterbox); once it is read (NORTH) the sea chart has a second sheet. Till then nothing says that there is one.
export const NORTH = 'gnome.north';
export const HOMEWARD = TROPHIES.filter(t => !t.north), CALLED = Math.ceil(HOMEWARD.length * 0.75);
export const isCalled = (marks) => HOMEWARD.filter(t => marks?.[t.mark] === true).length >= CALLED;
export const known = (marks) => (marks?.[NORTH] === true || TROPHIES.some(t => t.north && marks?.[t.mark] === true) ? TROPHIES : HOMEWARD);   // those that one knows there are
export const displayedIn = (rooms, kind) => Object.keys(rooms).find(key => rooms[key].some(p => p[0] === kind));
export function whyNotDisplay(t, marks, rooms) {
    if (!t || marks?.[t.mark] !== true) return 'Finish the island first.';
    if (displayedIn(rooms, t.kind)) return 'Already on display at home.';
    return null;
}

// A pet picks one unfinished trip. It will stick by that pick until the player earns it.
export function petPick(marks, seed) {
    const left = known(marks).filter(t => !marks?.[t.mark]);
    return left.length ? left[Math.abs(Math.trunc(seed || 0)) % left.length] : null;
}

// A parcel from the ferry office. The counters follow the sheet even if nothing is on display.
const POST = [
    [1, 'Thank you for bringing a small part of the islands home. We have taken the liberty of sending a stand.'],
    [4, 'Your address has been shortened to “Home”. Your letters will find you just the same.'],
    [8, 'A parcel for the previous occupant arrived this morning. It was very nice of you to send it.'],
    [13, 'We have put your name on a seat on the ferry. We hope you like the view from the pier.'],
    [HOMEWARD.length, 'Everything safely delivered. Enclosed is your original ticket. Welcome to the island for the very first time.'],
];
export const postFor = (count) => POST.filter(([at]) => count >= at);
export function stationFor(count, dial) {
    const lines = [
        '“One, two. One, two. Good morning to all our new arrivals.”',
        '“Four parcels, four stands. Kindly set the table for five.”',
        '“Eight. Eight. If you can hear us, the tide is coming in.”',
        '“Thirteen seats reserved for tomorrow. The boat takes twelve.”',
        '“All returning passengers accounted for. One new arrival. Good morning.”',
    ];
    if (count < 1) return 'Only static.';
    const i = Math.abs(dial) % postFor(count).length;
    return 'CH ' + String(i + 1).padStart(2, '0') + '  ·  ' + lines[i];
}
