# How to make an adventure island

An adventure island is **one file** in `src/adventure/`, like `maybe.js` (Port Maybe, a harbour
at night) or `going.js` (Going, Going, a village by day). The file says what the land is
like, what stands on it, who lives there and what follows from what. The rest is done by:

| File | What it does |
|---|---|
| `engine.js` | the rules: verbs, the sentence line, scripts, talk, duels |
| `view.js` | the screen: walking, a view for each place, words over heads, lamps |
| `props.js` | the set pieces: houses, lamps, a lighthouse, a ferry, a hotel … |
| `test/adventure.test.js` | plays every island through, also at random, and says where it goes wrong |

The model is the classic point-and-click engine: rooms, objects with an answer for each verb, actors, an inventory,
small scripts and scenes that can be skipped. Only the idea: the code, the words and the pictures are our own.

## The steps

1. Copy `maybe.js`, give it a new `id`, `name`, `mark` (`story.<id>`) and `at` (the middle of the island, at least
   460 m from the others, inside `WILD` in `src/eco.js`).
2. Add it to the list in `index.js`. It is now on the sea chart, and the tests play it.
3. Add its trophy: a row in `src/isle/trophies.js` and a model in `src/models/trophies.js`.
4. Write the way through it in `way`, and run `npm test`.

## What the file says

Places are measured in metres from the middle of the island: x to the east, z to the south. Anything can be a value or
a function of how things stand, `(s) => …`.

**The island:** `says` (on arriving), `hour`, `moon`, `weather` (it is always then), `gift` (once, at the end),
`end` (what is said at home afterwards), `start` (how things stand to begin with).

**`land`**
- `blobs`: ellipses `[x, z, half width, half depth]` that together make the coast · `from`, `to`: the first path
- `hills`, `flats` (level ground for houses), `quays` (built out into the sea), `sands`, `groves` (dense trees)
- `ways`: paths · `paved`: stone paving · `floors`: only no grass · `bare`: no trees
- What grows low (grass, flowers, ferns, stones, what lies on the beach: `src/verdure.js`) comes by itself on every island, new
  ones too: it gathers along paths, walls and trees, and keeps off paths, paving, floors and out of houses. `north`/`dark`: dry, few flowers.
- The small life (`src/flutter.js`: butterflies, gulls, crabs, leaves on the wind; crows up north) comes by itself too, to what grows there.

**`scenery`:** `[what, x, z, turn, { … }]`. `what` is a name in `props.js`. `turn` is in radians; 2 means facing north.
`if: (s) => …` makes it come and go; `y` lifts it.

**`places`:** each is a room of its own.
- `area: [west, north, east, south]` · `view: { at, far, up, back, turn, y }`: where the camera looks and from where
- `enter`: a scene played on coming in. It must set something, so that it is played once.
- `open: (s) => …` with `back: [x, z]`: closed until then
- `spots`: what can be pointed at: `{ name, at, r, h, stand, look, no: { Open: … }, if, verb }`
- `exits`: `{ to, at, goal }` is walked, `{ to, at, carry }` is a moment of dark

**`people`:** `at`, `yaw`, `sits`, `look` (what they look like), `seen` (what Look at says), `voice`, `color` (of their
words), `declines` (when given something useless) and `talk: { hello, lines, leave, bye }`. A line is
`[id, what one says, script, when?, ends the talk?]`.

**`things`:** what can be carried, at most eight at once: `{ name, look, icon }` (the icon is a small SVG).

**`does`:** the puzzles. `'Use cog clock': script`, `'Give jam ludo': script`, `'Take lid': script`.

**`no`:** what is said when nothing comes of it. Every verb has an answer, always.

**`way`:** the steps that lead to the end, for the tests: `'Take lid'`, `'madge > pie captain'`, or a name in `knots`.

## Scripts

One of these, a list of them, or a function that gives them:

```js
'I say this myself.'
'madge: Somebody else says this.'
'!chime'                          // a sound
{ get: 'pie' }  { lose: 'pie' }
{ told: true }                    // from now on: s.told
{ carry: [x, z], to: 'street' }   // somewhere else, after a moment of dark
{ end: true }                     // the story is over
```

A click skips a line, Escape skips the rest of the scene.

## What makes a good one

- **Three jobs in any order**, and then one last thing. One is never stuck on a single puzzle.
- **No dead ends.** A thing that is needed cannot be used up. The tests try hundreds of random plays.
- **Every answer is known by somebody.** A puzzle is solved by talking and looking, not by trying everything.
- **A new view for each place**, with one thing in it that is remembered.
- **Wrong tries are worth it:** the funniest lines belong to what does not work.
- Lines of at most 170 letters. Our own names, people and jokes, nothing from other games.

A small island can also be a theatre: a single scene, like Lost Property.

## Odd things that every island can have

- **The understudy** (`understudy.js`): `people: { double: understudy({ at, yaw, hints, parts }) }`. Somebody in one's own clothes, who says what they would do next. `hints` is a list of `[(s) => still to do, 'what they say']` in the order things go best; the last one is `() => true`. Walk through `way` and read them: each has to be right for where one is.
- **Things that speak**: `voices: { door: { at: [x, z], h, color, voice } }`, and then `'door: words'` in any script.
- **The hour of the day** for the length of a scene: `{ sky: 12.4 }`, and `{ sky: null }` puts it back.
- **The hour that goes with how things stand**: `sky: (s) => (s.sheet ? 0.35 : null)` in the file itself (Rest Assured: night under the sheet).
- **People who are not always there**: an `at` that gives `null` just now. `ghost: true` lets the wall be seen through them. A sixth value in `extras`, `(s) => …`, does the same for the crowd.
- **What one has done elsewhere**: `from: { posted: 'home.gnome' }` makes `s.posted` true when that mark is on one's sheet. The tests play the island both ways.
- **A duel of anything** (`duel` in `engine.js`): faces (Much Obliged), or words passed on between two people (Rest Assured). In its lines `'augusta: …'` is somebody else's turn, and `'~…'` is told and not said.
- A gag wants three steps and an end: `[first, second, third, what is said ever after][Math.min(s.pulls ?? 0, 3)]`.
- **Its music**: `tune: '<id>'` in the island's file, beside its `mark`. The tune itself is written in `src/adventure/band.js` (`TUNES`): bars of notes with their chords, the parts, and who plays which. Every island has one of its own, and it must be our own: the tests check that the notes go with the chords, not whose tune it is.

## Dark islands

`dark: true` in the island's file marks it black on the sea chart and makes its finale a quiet one. Say in `says` that it is darker than the others. What is worst is better hinted at than told, everybody stays polite, and one can always stop and go on later: what one has done is kept, and the game opens again where one is. The places are made up: nothing in them is taken from real camps or prisons. Early Release (`release.js`) is the pattern.

## The north (act 2)

`north: true` puts an island on the second sheet of the sea chart (z from -2300 to -1100), which one gets with the letter: three quarters of the home waters done, and the letterbox looked at (`trophies.js` CALLED, NORTH). Its row in `trophies.js` has `true` at the end, and stands after all the others. Nothing at home speaks of it before. For trying it: the chart open, and `north` typed.

One is a hand there, not a hero, and what one does is work: it can be done by the rules, and rightly, and what came of it is seen later and somewhere else. The game says nothing about it; it remembers it (`leaves`). The far chimney (`farstack` in `farmprops.js`) is only ever seen from far away: only smoke, nothing told, no jokes there, and no marks of any real camp. `intake.js` is the pattern, `fair.js` the one with a puzzle in it and three ends, of which one is told beforehand which. What one has is used WITH something as soon as any `Use a b` names it, also if it has a `Use a` of its own (that is a second click on it); `alone: true` on a thing turns that off. Use and Give do the same between two things. What one is given to wear shows on one: `wears: (s) => (s.hired ? WORK : null)`, values of a look over one's own (`core/look.js`), only on that island and never kept. An extra may have a `look` of its own (parts of one: the people in white) and stand `high` (on a stage). `to` of flags and fences is a place on the island, not a distance.

- **Locked up:** `held: { if, says, wakes }`. While `if` holds, no boat, no H and no map leads off the island: the only way out is the story's own. `says` is what one says on trying, `wakes` where one is when the game is opened again and one cannot be where one was. The understudy must be within reach of every place one is kept in (`at` may be a function of `s`), and from everything one can do there must be a way on: the test goes through all of it.
- **Day and night:** a state of one's own (`s.night`), `sky: (s) => (s.night ? 0.5 : null)`, and `at`, `open` and `if` that ask for it.
- **Somebody on the watch:** `watch: [{ in: place, if, from: [x, height, z], r, speed, path: [[x, z], …] }]`, a light that goes round and round. Who stands in it is seen, and `caught` is the script of that. One is not seen while something is said or done.
- **A place that is shut:** `shut` is what is said there, `back` where one is taken (each may be a function of `s`).
- **Something goes up:** `{ boom: [[x, z, reach], …], blown: true }`, and after it `{ down: true }`. The walls and rooms of `campprops.js` with `falls: seconds` come down at `down`, the tower at `blown`. Come back to later, they lie where they fell.
- **Off in a boat with the others:** they ride in it, and one sits down oneself with `{ rides: [...] }` (below). `{ aboard: true }` only takes one's own figure out of sight until the end.

## What is seen (`cast.js`)

Nobody is suddenly there, and nobody is suddenly gone. Whoever is to be somewhere else walks there, and comes and goes by the door that leads there (`doors: [[x, z], …]` in the island's file, or else the exits). Nothing that matters happens only in words: show it.

These steps only show something. They keep nothing, so what has happened is still said with a flag of its own:

```js
{ act: 'Gather', by: 'edda', for: 1.6, hold: 'pickaxe' }   // a movement (by: oneself, if nobody is named)
{ walk: 'ned', by: [[x, z], …], from: [x, z], pace: 2 }    // walks there and is waited for (on: true: is not)
{ walk: ['white', 'me', 'other'], by: ['off'] }            // together, out by the nearest door; 'me' as a point: up to oneself
{ lies: [x, z, height, yaw] }   { rides: ['whiteboat', x, y, z, yaw] }   { lies: null }   // oneself: lies down, gets in, gets up
{ see: [x, z], far: 23, up: 0.5, back: 0.88 }   { see: null }   // the picture goes there, and back again
{ wait: 2 }   { wait: 'cast', most: 9 }                    // so long, or until everybody is where they are to be
```

- A person has the same by their state: `pose: (s) => ({ lies, rides, sits, does: 'Chop', holds: 'pickaxe' })`.
- One of the crowd: `extras: [{ seed, at: (s) => ({ at, yaw, lies, rides, sits, does, holds }) }]`, or `null` when they are nowhere.
- What can be sat in is a prop that says `c.mover('name', group)`. It may move: whoever sits in it goes along.
- `end` may be a function of `s`: whom one has brought along.

## Losing somebody

At a camp somebody can be left behind for good (Ned, in `release.js`).

- It follows from something one did or left undone, never from chance, and it can be put right until the last night.
- Somebody hints at it once, in passing (Edda: "Somebody ought to tell him something true."). Nobody warns.
- It is shown, and long enough. The escape succeeds all the same.
- Nobody says whether it was right. `leaves: (s, has) => ['release.ned.stayed']` gives the marks that stay on one's sheet when the story is over; another island may read them (the card in the letterbox: `isle/homestory.js`). The first time counts.

## People to fight, in the north

A fight island of the north is a row in `DRILLS` (`src/isle/lands.js`) with `north`, `dark` and `people`. Its foes are people with guns (`leaver`, `lobber`, `rifleman`, `breacher` in `src/combat.js`; how they think: `src/gunmen.js`; how they look: `src/models/folkrig.js`). They shoot at once, go round to one's open side, throw at whoever sits still, and give up when they are hurt enough: that counts as won. Those of a later wave are not seen till they run in. `crates` are things to be behind, and they are shot to pieces.

What one is told on the way in (`says`) and what is found afterwards need not agree. Nobody explains it.

## How a fight begins, and what one has to fight with

No bell, no desk, nothing lent and nothing handed out. This is so on every fight island, not only in villages.

- **It begins when they have seen one.** `eyes: { far, round, shut }` in the island's row: how far they see, whether to every side, or whether they are looking at something else. They do not see through walls. One who runs is noticed sooner. A shot begins it too.
- **Or it follows from what one does:** a thing with `begins: true` has been picked up (The Crowd), `all: true`: the last heavy thing has been taken (Closing Time), `after: 150`: so many seconds have gone by there (Nightfall, the sun). `on` is what is said then.
- **What lies about** is `finds`, and somebody left it there for a reason: `{ id, at, form, name, look, says }` with `kit` (heavy weapons, used on that island only), `once` (had once for all: a weapon, a coat) and `upTo` (made up to so many, each time the island begins). Put it where one can get at it before being seen; the tests check that. Each weapon lies on one island only.
- **Cass** is by the landing and sells the rest (`src/cass.js`).
- **It is a place first.** Nightfall is a village: seven houses, yards, fences, supper on the tables, and the fight happens to be there. In the island's row: `village: true` (the view goes with one), `houses: [{ called, box, doors, windows }]` (its look goes by its name), `fences`, `crates`, `ways` (the lanes), and `scenery` with the same set pieces as the adventures have (`src/adventure/props.js`), lanterns too. What is to be behind is what would stand there anyway. Safe Keeping is a harbour, made the same way. The other fight islands are to follow.
- **To see what comes after** without playing it: the sea chart open, and `admin` typed (`src/isle/complete.js`). There is a button then that does the island one is on, and in a fight wins it. What a story remembers of how it went is not made up by it. A gift is in one place only: `src/trials/gives.js`, or with the island itself.

## A village where it may come to a fight (`hood.js`)

People live there, and there is no bell. It may be talked through, gone round, or fought; the story goes on from whichever it was.

- **The ground:** a row in `VILLAGES` (`src/isle/lands.js`): its houses (walls that break, windows to see, shoot and climb through), fences, barrels, and who of the village can fight, with what.
- **Who notices one:** `eyes: { ida: { if, seen: script, then: 'ida' } }`. They see ahead of them and not through walls (`src/lookout.js`); one who runs is noticed sooner. What they do all day is their `at` and `pose`.
- **The fight:** `{ fight: true }` in a script begins it, or a shot does. `fight: { foes, barrels, says, won, fled }`. Those who have not noticed yet do not fight yet. A shot is heard across the whole village.
- **Weapons are found or bought:** `{ find: 'id', things: { pistol: 1 } }`, `{ buy: { shotgun: 1, shells: 6 }, for: 420, poor, owned }`. Nothing is lent, and nothing is handed out at the landing.

## Death

When one's health is gone one dies: "YOU DIED", and the island begins from its beginning (`died` in `src/main.js`). Its people stand where they stood, its walls are whole, its story has not begun. What one carries, and what one has done on other islands, stays. So there is no script for having lost.

## Every house looks the same way

All houses are made as those of the home island (`src/kithouse.js`, `src/island-house.js`). The prop `house` and the houses of the fight islands go through `src/cellhouse.js`. Do not draw a house of your own; choose its size, colours and `look` (`timber`, `board` or `stone`).
