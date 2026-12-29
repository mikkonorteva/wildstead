// The page: the village seen from above, and oneself dropped onto its street to walk there — seen from above,
// or through one's own eyes. What is seen is built by src/core from the data in village.js.
import * as THREE from 'three';
import { boarding } from './arrival.js';
import { soundPrepared } from './core/sound.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { seedWorld } from './village.js';
import { wallView } from './walls.js';
import { routeOf } from './route.js';
import { buildFences } from './fences.js';
import { buildGarden } from './garden.js';
import { loadTrees, plantTrees, aimTrees } from './trees.js';
import { buildRoads } from './core/roads.js';
import { buildBuildings } from './core/buildings.js';
import { solidsOf } from './core/solids.js';
import { walkOf } from './core/walk.js';
import { keyLook, lookKey, randomLook, fixLook, WORK } from './core/look.js';
import { lookEditor } from './lookview.js';
import { CLAIM, rectOf, claimsOf, claimAt, whyNotClaim } from './claims.js';
import { ribbonOf, densify, gravel } from './ribbon.js';
import { coinsOf, paceOf, CARRY } from './sheet.js';
import { SEASON } from './seasons/index.js';
import { worldOf, happened, noted, soundSeasons } from './season.js';
import { FORAGE, forageIn, soundPicked, pickedSet } from './forage.js';
import { PROFILES } from './core/network.js';
import { whenPeople, personOf, clipOr, impactOf, clipSeconds, peopleHere } from './people.js';
import { inHandOf, isGun } from './held.js';
import { handView, whenHeld } from './heldview.js';
import { cityStuff, solidOf, strandsOf, tubeView, loadFinishes, loadSoil, cutHouse, openDoor, cutDepth } from './stuff.js';
import { grassy, loadGrass, grassEco } from './grass.js';
import { room } from './room.js';
import { together } from './together.js';
import { houseBuilder } from './build.js';
import { openRegister } from './register.js';
import { mailbox } from './mail.js';
import { ACTS } from './acts.js';
import { dock, TAB_ICONS } from './dock.js';
import { fauna } from './fauna.js';
import { rangeView } from './rangeview.js';
import { trackView } from './tracks.js';
import { BLOCKS, BUILD, HALF, blockOfThing, packBuilt, soundBuilt, cellsOf, whyNotBlock } from './blocks.js';
import { builtView } from './builtview.js';
import { blockHit } from './block-light.js';
import { files as soundFiles } from './soundfiles.js';
import { FISHING, waterAt, biteIn, fishView } from './fishing.js';
import { SPECIES, homesOf, sequenceOf, animalOf, step as animalStep, poseOf as animalPose } from './animals.js';
import { THIEF, shinyOf, soundNest, nestWith, heldIn, mayCome, legsOf, thiefOf, thiefStep, run, shoo, scatter, poseState } from './thief.js';
import { rigOf } from './models/animal.js';
import { dogOf, dogStep, nameOf, NAMES as PET_NAMES } from './pet.js';
import { heavyPlay, HEAVIES, HEAVY_DOES } from './heavyplay.js';
import { heavySight } from './heavysight.js';
import { houseOf, brokenOf, wallsOf, frontOf as kitFrontOf } from './kithouse.js';
import { kitMesh } from './kithouse-mesh.js';
import { iconOf } from './icons.js';
import { BANDAGE, WEAPONS, FOES, fighterOf, fitOf, foeOf, blowOf, farOf, clear } from './combat.js';
import { SIGHTS, EYE_FOV, canShoot, shotAt, pelletShare } from './shot.js';
import { character } from './character.js';
import { PLACES } from './sheet.js';
import { villagers } from './folk.js';
import { adventureView, keptIn } from './adventure/view.js';
import { homeVerbs } from './isle/homeverbs.js';
import { homeTale } from './isle/hometale.js';
import { giftLine } from './isle/answers.js';
import { ADVENTURES } from './adventure/index.js';
import { sayer, colorOf } from './said.js';
import { speechOf, voiceOf } from './speech.js';
import { buildBenches } from './benches.js';
import { buildWild } from './wild.js';
import { GROWS, THINGS } from './sheet.js';
import * as placing from './placing.js';
import { FIRE, litUntil, lighting, fuelOf, whyNotLight, burnsFor } from './fires.js';
import * as farming from './farming.js';
import * as rummage from './rummage.js';
import * as looks from './looks.js';
import { haunt } from './haunt.js';
import { machinery } from './deepmachines.js';
import { keeping } from './keeper.js';
import { SHRINE, shrineDef, shrineSites } from './shrines.js';
import { hollowHomes } from './hollows.js';
import { fighting } from './fight.js';
import { bedMesh, cropMesh, bedGhost } from './models/crops.js';
import { levelOf } from './sheet.js';
import { pieceOf, paintGhost, blockGhost, furnitureGhost } from './placed.js';
import { soundRooms, piecesOf, keptOf, refit, ROOMS } from './furnish.js';
import { finale } from './isle/finale.js';
import { memoFor, fileOf } from './isle/memos.js';
import { memoView } from './isle/memoview.js';
import { NORTH, known, TROPHY_BY_MARK, TROPHY_BY_KIND, whyNotDisplay, displayedIn, earned, stationFor, postFor, petPick } from './isle/trophies.js';
import { POND } from './village.js';
import { worksView } from './worksview.js';
import { tumbleOf } from './tumble.js';
import { fromVillage, LAND, WORLD, landOf, soundLand, summed, changedLand, whyNotLand, soundHoles, summedHoles, changedHoles, whyNotHole } from './terrain.js';
import { landView } from './landmesh.js';
import { CRATER, LANTERN, CRAGS, MONOLITHS } from './village.js';
import { STUFF, findAt } from './ground.js';
import { SPOTS } from './wild.js';
import { skyOf } from './sky.js';
import { skyView } from './far.js';
import { groundShade } from './groundshade.js';
import { tallyOf, wantsOf } from './quests.js';
import { soundSheet } from './sheet.js';
import { TAG, Mesh, join } from './core/mesh.js';
import { trunk } from './core/land.js';
import { ecoOf, ecoMap, WALK, WILD, ringOf, wildSurface, settledFar, wildHeight } from './eco.js';
import { RUINS, ruinSites, solidsOf as ruinSolids, planOf as ruinPlan, lookAtRuin, inWorld as ruinWorld } from './ruins.js';
import { ruinModel } from './models/ruin.js';
import { shoreFar, deepSolids, deckAt, onBridge, BRIDGES, COURSES, LEVEL as WATER_LEVEL } from './water.js';
import { ISLE } from './place.js';
import { cliveView } from './isle/cliveview.js';
import { seatsToday, setCame, resident, isOdd, ODDS } from './isle/odd.js';
import { oddView } from './isle/oddview.js';
import * as isle from './isle/isle.js';
import { DRILLS, VILLAGES, WELL, WILDS } from './isle/lands.js';
import { seaChart } from './isle/seachart.js';
import { codeView, GIFTS as CODE_GIFTS } from './isle/codeview.js';
import { lostView, GIFT as LOST_GIFT } from './isle/lostview.js';
import { ADMIN, completeButton, givenFor } from './isle/complete.js';
import { PARCEL } from './isle/puzzles.js';
import { GIVES } from './trials/gives.js';
import { drillView } from './isle/drillview.js';
import { glance } from './lookout.js';
import { findsView } from './isle/finds.js';
import { strider } from './strider.js';
import { fightFx } from './fightfx.js';
import { stageView } from './stageview.js';
import { BARREL } from './stage.js';
import { shoreThings } from './isle/shores.js';
import { patienceView } from './isle/puzzleview.js';
import { scarecrowsView } from './trials/scarecrowsview.js';
import { seekView } from './trials/seekview.js';
import { ringsView } from './trials/ringsview.js';
import { lanternView } from './trials/lanternview.js';
import { sheepdogView } from './trials/sheepdogview.js';
import { eggView } from './trials/eggview.js';
import { soupView } from './trials/soupview.js';
import { lettersView } from './trials/lettersview.js';
import { goatView } from './trials/goatview.js';
import { beesView } from './trials/beesview.js';
import { fogView } from './trials/fogview.js';
import { fishingView } from './trials/fishingview.js';
import { companyOf } from './duo/company.js';
import { companyView } from './duo/companyview.js';
import { inventView } from './invent/inventview.js';
import { MADE as INVENTED, odd as isOddThing } from './invent/inventions.js';
import { pianoView } from './duo/pianoview.js';
import { darkView } from './duo/darkview.js';
import { wallView as nextDoorView } from './duo/wallview.js';
import { bellView } from './duo/bellview.js';
import { riddleView, GIFTS as RIDDLE_GIFTS } from './isle/riddleview.js';
import { boardsModel, boardModel } from './models/boards.js';
import { ferryOf } from './isle/folk.js';
import { bridgeModel } from './models/bridge.js';
import { waterView } from './waterview.js';
import { soundChart, keptChart, reveal, areaOf } from './chart.js';
import { mapView } from './mapview.js';
import { daylightOf } from './sky.js';
import { drawn, geometryOf, LIT as LIT_STUFF } from './models/draw.js';
import { bouldersOf, boulderSolids, boulderMeshes, seat as seatBoulder, underBoulder } from './boulders.js';
import { kit } from './models/kit.js';
import { HOME_MODELS } from './models/home.js';
import { curioOf } from './npcs.js';
import { wildView } from './wildland.js';
import { lushView, hayAt } from './lush.js';
import { verdureView } from './verdureview.js';
import { flutterView } from './flutterview.js';
import { DEEP, hourOf, deepFloor, lootOf } from './deep.js';
import { VAULTS, vaultOf, vaultFrom, freshState, heightAt as vaultHeight, push as vaultPush, pressed as vaultPressed, doorsOpen as vaultDoors, dig as vaultDig, whyNotDig as whyNotVaultDig, light as vaultLight, standLevel, mow as vaultMow, spark as vaultSpark, fireOf as vaultFire, firesLit, turn as vaultTurn, beamOf, takeCell, putCell, pull as vaultPull, drag as vaultDrag, leversLit, ballWorld, inCup, bowlAt, WALL as WALL_V, DEEP as DEEP_V } from './vault.js';
import { vaultView, stairOf } from './vaultview.js';
import { KINDS as BODY_KINDS, bodyOf, step as physicsStep, shove, pushedBy, latestBodies, leftAt } from './physics.js';
import { physicsView } from './physicsview.js';
import { MEADOW, soundCells, mowArea, mowing, cutNow as mownNow, whyNotMow, whyNotBurn, fireNow } from './meadow.js';
import { meadowView } from './meadowview.js';
import { weatherOf } from './sky.js';
import { hearing } from './heard.js';
import { planOf, solidsOf as homeSolids, insideOf, whyNotIn, HOME_PIECES, LOW as WALL_LOW } from './home.js';
import { homeView } from './homeview.js';
import { lamp, lampsIn } from './lamps.js';
import { sectionOf } from './core/roads.js';
import * as bz from './core/bezier.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view'), hint = $('hint'), eyeButton = $('eye'), sayInput = $('say');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
const arrival = boarding($('arrival'), renderer.getContext());
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcfe3ee);

// From above: a camera turned about what it looks at, as a 3D program's view is (Houdini's): the left button tumbles,
// the middle one pans, the right one dollies in and out — and so does the wheel, towards what is under the pointer.
// Through one's own eyes: a camera at eye height, turned by the mouse.
const above = new THREE.PerspectiveCamera(40, 1, 0.5, 6000), eye = new THREE.PerspectiveCamera(62, 1, 0.05, 3000), droneEye = new THREE.PerspectiveCamera(70, 1, 0.1, 3000);   // (droneEye: the view from a drone one flies — heavyplay.js)
above.position.set(72, 66, 72);
let camera = above;
const controls = new OrbitControls(above, canvas);
controls.target.set(0, 0, 0);
controls.maxPolarAngle = Math.PI * 0.46;
controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.PAN };   // (as on a Kuukan canvas: a drag with the right button — or the middle one — lets the view off; the wheel brings it nearer)
controls.minDistance = 3; controls.maxDistance = 900;
controls.zoomToCursor = true;
controls.addEventListener('change', draw);
controls.screenSpacePanning = false;   // (the view is let off along the ground, not up into the sky)
let looking = false;   // the view being turned or let off by hand just now
controls.addEventListener('start', () => { looking = true; });
controls.addEventListener('end', () => { looking = false; });

const hemi = new THREE.HemisphereLight(0xdcecff, 0x8a8f78, 1.6);
// Under the ground one sees by what one carries: a little light at the eye — more of it, and warmer, with a torch in the bag.
const caveLight = lamp(0xffdcae, 0, 13, 0); caveLight.always = true;   // (no falling off with nearness: a wall at arm’s length is lit as the rest is — flat, not a glare; it only gives out at its reach)
const lamps = lampsIn(scene);   // (the only small lights there are: lamps.js)
let caveTorch = false;
scene.add(hemi); scene.add(caveLight);
const sun = new THREE.DirectionalLight(0xfff1dc, 3.2);
sun.position.set(-120, 180, 90);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -140, right: 140, top: 140, bottom: -140, near: 1, far: 600 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
scene.add(sun, sun.target);
// Move both ends together, keeping the direction set by the current hour.
function aimSun(x, z) {
    const sx = Math.round(x / 20) * 20, sz = Math.round(z / 20) * 20;
    const target = sun.target.position;
    if (target.x === sx && target.z === sz) return;
    sun.position.x += sx - target.x;
    sun.position.z += sz - target.z;
    target.set(sx, 0, sz);
    sun.target.updateMatrixWorld();
}

const stuff = cityStuff();
function show(built) {
    if (built?.index?.length) scene.add(solidOf(built, stuff));
    if (built?.curveCount?.length) scene.add(strandsOf(built));
}
const loadFinishesJob = loadFinishes(renderer).then(draw, (err) => console.warn('finishes: none, then —', err?.message ?? err));
const loadGrassJob = loadGrass(renderer).then(draw, (err) => console.warn('grass: plain, then —', err?.message ?? err));
const loadSoilJob = loadSoil(renderer).then(draw, (err) => console.warn('lanes: plain, then —', err?.message ?? err));

const { net, plots, fences, landmarks, lane, ground, villages, paths } = seedWorld();   // the first village and the others, their walls and the paths between them
// The ground far and wide — with a hole where the land is (terrain.js, landmesh.js draws that: it is dug into).
const grassShape = new THREE.Shape([[-5000, -5000], [5000, -5000], [5000, 5000], [-5000, 5000]].map(p => new THREE.Vector2(...p)));
grassShape.holes.push(new THREE.Path([[WILD.x0, -WILD.z1], [WILD.x0, -WILD.z0], [WILD.x1, -WILD.z0], [WILD.x1, -WILD.z1]].map(p => new THREE.Vector2(...p))));   // (the land and the country round it: eco.js, wildland.js)
const grassFlat = new THREE.ShapeGeometry(grassShape).rotateX(-Math.PI / 2);
grassFlat.setAttribute('grass', new THREE.Float32BufferAttribute(new Float32Array(grassFlat.attributes.position.count).fill(1), 1));
const grass = new THREE.Mesh(grassFlat, grassy(new THREE.MeshLambertMaterial({ color: 0x8fae6b })));
grass.receiveShadow = true;
if (!ISLE) scene.add(grass);   // (round the island there is the sea)
const roads = buildRoads(net), fenced = buildFences(fences), housesCache = new Map();
show(roads); show(roads.fine); show(roads.furniture); show(fenced);
// The land: level where the village stands, hills in blocks of a metre round it — and dug and piled by whoever likes (terrain.js).
// Out in it: the crater, and the hill the Lantern stands on.
const villageWorld = { plots, lane, landmarks, pond: POND, flat: SPOTS.filter(s => !['crater', 'relay', 'stones', 'monolith'].includes(s[1])).map(s => [s[2], s[3]]),
    ...(ISLE ? { isle } : {}),
    lanes: [...villages.slice(1).map(v => ({ line: v.lane, reach: 6 })), ...paths.map(p => ({ line: p, reach: 2.5 }))] };   // what stands on level ground
// THE HOLE (Mikko 1.12.2026: "kuoppa" — quests.js has had "one very ambitious hole" in it from the first): a pit by the
// village, four metres down with a stair cut into its side, dug by nobody who will say so — earth all the way down, and
// everyone's digging in it adds up (terrain.js). Dug HOLE.through deep anywhere in it, it goes through: into the Deep.
// Where: the nearest place to the middle of the lane with room for it, its stair on the side towards the lane.
const toFence = (x, z, { a, b }) => { const ex = b[0] - a[0], ez = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(x - a[0] - ex * u, z - a[1] - ez * u); };
const HOLE = ISLE ? null : (() => {
    const mid = lane[Math.floor(lane.length / 2)];
    const avoid = [{ at: CRATER.at, r: CRATER.r + 14 }, { at: LANTERN.at, r: 26 }, ...CRAGS.map(c => ({ at: c.at, r: c.r + 8 })), ...MONOLITHS.map(m => ({ at: m, r: 12 })), { at: POND.at, r: Math.max(POND.rx, POND.rz) + 10 }, ...SPOTS.map(s => ({ at: [s[2], s[3]], r: 10 })), ...Object.values(VAULTS).filter(V => V.entrance).map(V => ({ at: V.entrance, r: 12 }))];
    const wall = villages[0].wall.outline, wallEdges = wall.map((p, i) => ({ a: p, b: wall[(i + 1) % wall.length] }));
    const inWall = (x, z) => { let is = false; for (let p = 0, q = wall.length - 1; p < wall.length; q = p++) { const A = wall[p], C = wall[q]; if ((A[1] > z) !== (C[1] > z) && x < A[0] + ((z - A[1]) / (C[1] - A[1])) * (C[0] - A[0])) is = !is; } return is; };
    for (const inside of [true, false]) for (let r = 14; r < 90; r += 2) for (let k = 0; k < 24; k++) {   // (inside the village's wall if there is room, else outside it)
        const a = k / 24 * Math.PI * 2 + r * 0.37, cx = mid[0] + Math.cos(a) * r, cz = mid[1] + Math.sin(a) * r;
        const tx = mid[0] - cx, tz = mid[1] - cz, d = Math.abs(tx) > Math.abs(tz) ? [Math.sign(tx), 0] : [0, Math.sign(tz)];   // (towards the lane: where the stair is)
        const along = [-d[1], d[0]], inward = [-d[0], -d[1]], o = [Math.round(cx - along[0] * 2 - inward[0] * 2), Math.round(cz - along[1] * 2 - inward[1] * 2)];
        const cell = (i, j) => [o[0] + along[0] * i + inward[0] * j, o[1] + along[1] * i + inward[1] * j];
        const pit = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) pit.push([...cell(i, j), 4]);
        const cells = [...pit, [...cell(0, -1), 3], [...cell(0, -2), 2], [...cell(0, -3), 1]];
        const around = []; for (let i = -3; i < 7; i++) for (let j = -5; j < 7; j++) around.push(cell(i, j));
        if (around.some(([x, z]) => x < LAND.x0 + 8 || z < LAND.z0 + 8 || x > LAND.x0 + LAND.wide - 8 || z > LAND.z0 + LAND.deep - 8 || fromVillage(x + 0.5, z + 0.5, villageWorld) < 6 || net.zoneAt(x + 0.5, z + 0.5)?.kind === 'water')) continue;
        if (around.some(([x, z]) => avoid.some(v => Math.hypot(x + 0.5 - v.at[0], z + 0.5 - v.at[1]) < v.r))) continue;
        if (pit.some(([x, z]) => fromVillage(x + 0.5, z + 0.5, villageWorld) < 10 || fences.some(f => toFence(x + 0.5, z + 0.5, f) < 9))) continue;   // (out in the open: not against a yard's wall)
        if (around.some(([x, z]) => inWall(x + 0.5, z + 0.5) !== inside || wallEdges.some(e => toFence(x + 0.5, z + 0.5, e) < 4))) continue;   // (nor across the village's own)
        const centre = (c) => [c[0] + 0.5, c[1] + 0.5];
        return { cells, pit: pit.map(c => [c[0], c[1]]), mid: centre(cell(1.5, 1.5)), sign: centre(cell(2, -2)), back: centre(cell(0, -4)), through: 11 };
    }
    return null;
})();
const land = landOf({ ...villageWorld, mounds: [LANTERN], craters: [CRATER], crags: CRAGS, pits: HOLE ? [{ cells: HOLE.cells }] : [] }, { beyond: (x, z) => Math.round(wildHeight(x + 0.5, z + 0.5)) });   // (past the village: the country's own lie, a metre at a time — editable everywhere)
const benches = buildBenches(plots, ISLE ? seatsToday(isle.SEATS) : [], land.surfaceAt);
scene.add(benches.group);
const landSeen = landView(land), shade = groundShade(land.heightAt);
scene.add(landSeen.group);
const wild = buildWild({ heightAt: land.surfaceAt });   // what grows and lies about the village: gathered from (below)
// The sky: the hour, the moon and the weather, the same for everyone (sky.js) — or as the address says (?hour=23&moon=0.5&weather=rain).
const skyAsked = (() => { const a = new URLSearchParams(location.search), n = (k) => (a.has(k) && Number.isFinite(Number(a.get(k))) ? Number(a.get(k)) : undefined), over = { hour: n('hour'), moon: n('moon'), weather: ['clear', 'rain', 'mist'].includes(a.get('weather')) ? a.get('weather') : undefined }; for (const k of Object.keys(over)) if (over[k] === undefined) delete over[k]; return over; })();
let hourHere = null;   // (an island where it is always the same time: adventure/)
const skyNow = () => skyOf(Date.now(), hourHere ? { ...hourHere, ...Object.fromEntries(Object.entries(skyAsked).filter(([, v]) => v !== undefined)) } : skyAsked);
scene.add(wild.group);
// The whole of it as it is of itself (eco.js): the country round the land, and where the woods are — and so where
// the trees stand, on the land and off it. One walks on the land and a little way out into the country (WALK).
// The ruins of the country (ruins.js): scattered well out of the villages, on ground near enough level, away from the
// water and from what else stands out there. Found before the woods are, so that no tree stands in one.
const ruins = (() => {
    const ground = (x, z) => (ringOf(x, z) === -1 ? land.surfaceAt(x, z) : wildSurface(x, z));
    const yards = plots.map(p => { const xs = p.outline.map(q => q[0]), zs = p.outline.map(q => q[1]); return [Math.min(...xs) - 34, Math.min(...zs) - 34, Math.max(...xs) + 34, Math.max(...zs) + 34]; });
    const others = [...(HOLE ? [{ at: HOLE.mid, r: 10 }] : []), { at: CRATER.at, r: CRATER.r + 14 }, { at: LANTERN.at, r: 22 }, ...CRAGS.map(c => ({ at: c.at, r: c.r + 8 })), ...MONOLITHS.map(m => ({ at: m, r: 9 })), ...wild.spots.map(w => ({ at: w.at, r: 7 }))];
    const fits = (x, z, r) => {
        if (yards.some(b => x > b[0] && z > b[1] && x < b[2] && z < b[3]) || settledFar(x, z) < 12 + r || shoreFar(x, z) < r + 5) return null;
        if (Math.hypot((x - POND.at[0]) / (POND.rx + r + 6), (z - POND.at[1]) / (POND.rz + r + 6)) < 1 || net.zoneAt(x, z)?.kind === 'water') return null;
        if (others.some(o => Math.hypot(x - o.at[0], z - o.at[1]) < o.r + r)) return null;
        let lo = Infinity, hi = -Infinity;
        for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI * 2, d = i === 8 ? 0 : r, y = ground(x + Math.cos(a) * d, z + Math.sin(a) * d); lo = Math.min(lo, y); hi = Math.max(hi, y); }
        return hi - lo > 1.1 ? null : ground(x, z);
    };
    const sites = ISLE ? WILDS.flatMap(w => w.ruins.map((r, i) => [w.id + '.' + i, ...r])).map(([id, kind, x, z, yaw, seed]) => ({ id, kind, at: [x, z], y: land.surfaceAt(x, z), yaw, seed })) : ruinSites({ area: { x0: -340, z0: -280, x1: 340, z1: 280 }, fits, rand: sequenceOf(20261201) });
    const group = new THREE.Group();
    for (const s of sites) { const g = drawn(ruinModel(s)).group; g.position.set(s.at[0], s.y, s.at[1]); g.rotation.y = s.yaw; group.add(g); s.plan = ruinPlan(s); }
    return { sites, group, solids: sites.flatMap(ruinSolids), met: new Set() };
})();
scene.add(ruins.group);
// The shrines (shrines.js — Mikko 30.11.: "Näitä pitäisi olla vain tosi paljon enemmän"): stairs down all over the
// country, flat ground, away from the villages, the waters, the ruins and the landmarks, apart from one another. The
// Weighing Room stays by the village, the first; the other four made by hand go to the nearest of the places, and the
// rest are the ones cut by rule. (None of them on the island.)
if (ISLE) for (const V of Object.values(VAULTS)) V.entrance = [-9000, 9000];
else {
    const ground = (x, z) => (ringOf(x, z) === -1 ? land.surfaceAt(x, z) : wildSurface(x, z));
    const yards = plots.map(p => { const xs = p.outline.map(q => q[0]), zs = p.outline.map(q => q[1]); return [Math.min(...xs) - 30, Math.min(...zs) - 30, Math.max(...xs) + 30, Math.max(...zs) + 30]; });
    const others = [...(HOLE ? [{ at: HOLE.mid, r: 14 }] : []), ...ruins.sites.map(s => ({ at: s.at, r: RUINS[s.kind].r + 10 })), { at: CRATER.at, r: CRATER.r + 18 }, { at: LANTERN.at, r: 26 }, ...CRAGS.map(c => ({ at: c.at, r: c.r + 10 })), ...MONOLITHS.map(m => ({ at: m, r: 10 })), { at: VAULTS.weighing.entrance, r: 40 }];
    const fits = (x, z) => {
        if (yards.some(b => x > b[0] && z > b[1] && x < b[2] && z < b[3]) || settledFar(x, z) < 22 || shoreFar(x, z) < 9) return false;
        if (Math.hypot((x - POND.at[0]) / (POND.rx + 10), (z - POND.at[1]) / (POND.rz + 10)) < 1 || net.zoneAt(x, z)?.kind === 'water' || others.some(o => Math.hypot(x - o.at[0], z - o.at[1]) < o.r)) return false;
        let lo = Infinity, hi = -Infinity;
        for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI * 2, d = i === 8 ? 0 : 3, y = ground(x + Math.cos(a) * d, z + Math.sin(a) * d); lo = Math.min(lo, y); hi = Math.max(hi, y); }
        return hi - lo < 0.9;
    };
    const sites = shrineSites({ fits, rand: sequenceOf(20261137), n: SHRINE.count + 4, apart: 55, area: { x0: -320, z0: -260, x1: 320, z1: 260 } }).sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));
    ['lamps', 'fuse', 'mirrors', 'cells'].forEach((id, i) => { if (sites[i]) VAULTS[id].entrance = sites[i]; });
    sites.slice(4).forEach((at, i) => { VAULTS['g' + i] = { ...shrineDef(i), entrance: at }; });
}
// The waters (water.js): the river, the beck and the lakes — and the deep of them, which nobody walks into.
const waters = waterView(), deepWater = deepSolids();
scene.add(waters.group);
for (const g of BRIDGES) { const m = drawn(ISLE ? boardsModel(g) : bridgeModel(g)).group; m.position.set(g.at[0], 0, g.at[1]); m.rotation.y = Math.atan2(-g.dir[1], g.dir[0]); scene.add(m); }   // where a path crosses: the old town's bridge
if (ISLE) { const b = drawn(boardModel()).group, [x, z] = isle.OFFICE; b.position.set(x, land.surfaceAt(x, z), z); b.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(b); }   // the ferry's board, by the pier
const DEEP_STAIR = [CRATER.at[0] + CRATER.r + CRATER.rim + 3, CRATER.at[1]];   // (the Deep: a stair down by the crater's rim)
const ECO_KEEP = [...(HOLE ? [{ at: HOLE.mid, r: 7 }] : []), { at: DEEP_STAIR, r: 6.5 }, ...Object.values(VAULTS).map(V => ({ at: V.entrance, r: 5 })), { at: CRATER.at, r: CRATER.r + 8 }, { at: LANTERN.at, r: 12 }, ...CRAGS.map(c => ({ at: c.at, r: c.r + 3 })), ...ruins.sites.map(s => ({ at: s.at, r: RUINS[s.kind].r + 2.5 }))];
const eco = ecoOf({ land, world: villageWorld, monoliths: MONOLITHS, keep: ECO_KEEP });
// The boulders of the country (boulders.js): fields of them where the old rock comes near the surface, and big lone
// ones out in the open all over the country. Not on the villages or the ways between, not in the water, not on a
// place anyone has dug; gone round, not through — and nothing grows in them.
const boulders = bouldersOf({
    groundAt: eco.groundAt, woodAt: eco.woodAt, wetAt: eco.wetAt,
    trees: [...eco.trees.land, ...eco.trees.wild].map(t => [t.pos[0], t.pos[2]]),
    keep: [...ECO_KEEP, ...(ISLE ? isle.HOMES.map(h => ({ at: h.at, r: 7 })) : []), ...wild.spots.map(w => ({ at: w.at, r: 4 })), ...MONOLITHS.map(m => ({ at: [m[0], m[1]], r: 4 })), { at: POND.at, r: Math.max(POND.rx, POND.rz) + 3 }],
    free: (x, z, r) => ISLE ? r < 1.6 && shoreFar(x, z) > r && shoreFar(x, z) < 9 && isle.heightOf(x, z) >= 3 && isle.trailFar(x, z) > 6 : x > WILD.x0 + 40 && x < WILD.x1 - 40 && z > WILD.z0 + 40 && z < WILD.z1 - 40 && settledFar(x, z) > r + 6 && shoreFar(x, z) > r + 2
        && (ringOf(x, z) !== -1 || (fromVillage(x, z, villageWorld) > r + 5 && land.heightAt(x, z) === land.baseAt(x, z))),
    near: [LAND.x0 - 200, LAND.z0 - 200, LAND.x0 + LAND.wide + 200, LAND.z0 + LAND.deep + 200],
    far: [WILD.x0, WILD.z0, WILD.x1, WILD.z1],
});
for (let i = eco.shrubs.length - 1; i >= 0; i--) if (underBoulder(boulders, eco.shrubs[i].pos[0], eco.shrubs[i].pos[2], 0.4)) eco.shrubs.splice(i, 1);
let boulderSolidsNow = boulderSolids(boulders);
const boulderGroup = new THREE.Group(), boulderTiles = new Map();   // key → the mesh of a tile of them
function drawBoulders(keys = null) {
    for (const { key, mesh } of boulderMeshes(boulders)) {
        if (keys && !keys.has(key)) continue;
        const was = boulderTiles.get(key);
        if (was) { boulderGroup.remove(was); was.geometry.dispose(); }
        const m = new THREE.Mesh(geometryOf(mesh), LIT_STUFF);
        m.castShadow = true; m.receiveShadow = true;
        boulderGroup.add(m); boulderTiles.set(key, m);
    }
}
drawBoulders();
scene.add(boulderGroup);
// The land dug, piled or blown away under one: it sits down on the ground as it now is.
function settleBoulders() {
    const moved = new Set();
    for (const b of boulders) {
        if (ringOf(b.at[0], b.at[2]) > 0) continue;   // (only the land and the country next to it ever change)
        const was = b.at[1];
        seatBoulder(b, eco.groundAt);
        if (Math.abs(b.at[1] - was) > 0.01) moved.add(`${Math.floor(b.at[0] / 160)},${Math.floor(b.at[2] / 160)}`);
    }
    if (!moved.size) return false;
    drawBoulders(moved);
    boulderSolidsNow = boulderSolids(boulders);
    return true;
}
// The vault one has gone down into (vault.js) — or null: one is in the country. Down there its own map is the ground.
let vaultIn = null;
const groundY = (x, z) => (vaultIn ? vaultFloor(x, z) : ISLE ? Math.max(eco.groundAt(x, z), deckAt(x, z)) : eco.groundAt(x, z)), edgeWalk = () => { if (!ISLE) return [WILD.x0 + 30, WILD.z0 + 30, WILD.x1 - 30, WILD.z1 - 30]; const l = hereOn(); return [l.x0 + 2, l.z0 + 2, l.x0 + l.wide - 2, l.z0 + l.deep - 2]; };
// On the islands nobody has heard of Orrery: what it left was the company's.
const plainly = (text) => (ISLE ? text.replace(/ORRERY CENTRAL/g, 'FRESH START').replace(/(^|[.!?:] )Orrery/g, '$1The company').replace(/an Orrery/g, 'a company').replace(/An Orrery/g, 'A company').replace(/Orrery/g, 'the company') : text);
if (ISLE) for (const t of Object.values(THINGS)) { t.name = plainly(t.name); if (t.note) t.note = plainly(t.note); }
let onLand = isle.LANDS[0];
const hereOn = () => (onLand = (me && isle.landAt(me.at[0], me.at[2])) || onLand);   // the island one is on (the one last been on, over the sea)
const away = () => ISLE && hereOn().id !== 'home';   // (one walks anywhere in the country: from village to village)
const walls = wallView(villages, groundY);
show(walls.mesh);
const wildSeen = wildView(land);
scene.add(wildSeen.group);
const lush = lushView({ eco, land, world: villageWorld });   // the shrubs, the flowers, the grass that stands up (lush.js)
scene.add(lush.group);
// What grows low on the island one is on, seen from where one looks at it (verdure.js): begun anew on each.
const verdure = ISLE ? verdureView({ groundAt: (x, z) => eco.groundAt(x, z), sea: WATER_LEVEL }) : null;
if (verdure) scene.add(verdure.group);
const flutter = ISLE ? flutterView({ groundAt: (x, z) => eco.groundAt(x, z), sea: WATER_LEVEL }) : null;   // and the small life that likes it there (flutter.js)
if (flutter) scene.add(flutter.group);
let lived = null;
function flutterFrame(seconds, sky) {
    if (!flutter || vaultIn) return;
    const g = verdure.grown(), at = camera === eye ? eye.position : controls.target;
    if (g && g !== lived) { lived = g; const l = g.l, on = (t) => t.pos[0] > l.x0 && t.pos[2] > l.z0 && t.pos[0] < l.x0 + l.wide && t.pos[2] < l.z0 + l.deep; flutter.settle(l, g.list, { shore: isle.shoreOf, share: matchMedia('(pointer: coarse)').matches ? 0.6 : 1, trees: eco.trees.land.filter(on).map(t => [t.pos[0], t.pos[2], t.kind, t.height, t.radius]) }); }
    for (const [kind, [x, z]] of flutter.frame({ seconds, eye: [at.x, at.z], me: me ? [me.at[0], me.at[2]] : null, hour: sky.hour, rain: !!sky.rain, sand: (x, z) => isle.skinOf(x, z) === 'sand' && isle.shoreOf(x, z) > 0.3 })) if (soundFiles.own(kind === 'crow' ? 'crow_caw' : 'gull')) heard.cue(kind === 'crow' ? 'crow_caw' : 'gull', [x, 2, z]);
}
let greened = '', greenAt = 0;
function verdureFrame(now) {
    if (!verdure || vaultIn) return;
    if (now - greenAt > 700 && villageWalk) {
        greenAt = now;
        const l = hereOn(), near = (x, z) => x > l.x0 && z > l.z0 && x < l.x0 + l.wide && z < l.z0 + l.deep;
        const things = [homeTold, patience, curious, drills, lost, programs, ...trials.values(), ...tales.values()].filter(Boolean).flatMap(o => o.solids?.() ?? []);
        const walls = [...restood, ...things].map(s => s.box).filter(b => b && near((b[0] + b[2]) / 2, (b[1] + b[3]) / 2) && Math.max(b[2] - b[0], b[3] - b[1]) > 0.7 && Math.max(b[2] - b[0], b[3] - b[1]) < 30);
        const covers = tales.get(l.id)?.covers();   // (where a floor lies, or a rug, or a slab: verdure.js keeps off it)
        const key = l.id + walls.length + ',' + (covers?.size ?? '');
        if (key !== greened && realTrees) {
            greened = key;
            const on = (list) => list.filter(t => near(t.pos[0], t.pos[2])), way = (x, z) => isle.wayFar(x, z);
            verdure.show(l, { skin: isle.skinOf, shore: isle.shoreOf, trail: way, wood: isle.woodOf, fresh: l.id === 'home' ? isle.freshFar : () => 60, paved: covers ? (x, z) => isle.slabsAt(x, z) || covers.has(Math.floor(x) + ',' + Math.floor(z)) : isle.pavedAt, walls,
                trees: on(eco.trees.land).map(t => [t.pos[0], t.pos[2], t.kind]), shrubs: on(eco.shrubs).map(t => [t.pos[0], t.pos[2]]), share: matchMedia('(pointer: coarse)').matches ? 0.6 : 1,
                keep: [[...l.landing, 3], [...l.boat, 7], ...(l.id === 'home' ? [[-4, 64, 6], [-4, 76, 7], ...isle.GATHER.map(g => [g[2], g[3], 0.8])] : [])] });
            verdure.bare(grassGone);
        }
    }
    verdure.frame(arrival.active() ? 30 : 5);   // (while one is being rowed ashore there is time for it)
}
let ecoGrid = null;   // (what grows where, on a grid: the grass reads it, and the map)
setTimeout(() => { ecoGrid = ecoMap(eco); grassEco(ecoGrid); draw(); }, 50);   // (what grows where, for the grass: worked out once the village is on the screen)
const ecoTrunks = new Mesh();   // the trunks of the trees one can walk among: gone round, not through
for (const t of [...eco.trees.land, ...eco.trees.wild]) trunk(ecoTrunks, t);
const far = skyView({ scene, hemi, sun, crater: CRATER, lantern: LANTERN, lamp: wild.lamp });
far.apply(skyNow());
setInterval(() => { far.apply(skyNow()); draw(); }, 20000);   // (it changes slowly)
// The gardens: laid again when a house came or went (each is laid round the house on its plot).
const gardens = new THREE.Group();
scene.add(gardens);
let garden = null, realTrees = false;
let felledNow = new Map();   // the trees cut down, and not grown back yet: id ('l' + i of eco.trees.land, 'w' + i of the wild) → when (see FELL, below)
let yielded = new Set();   // the trees that made room for a house on the island: gone while it stands there, back when it is moved (treesYield)
const standing = (list, p) => (felledNow.size || yielded.size ? list.filter((t, i) => !felledNow.has(p + i) && !yielded.has(p + i)) : list);
const treeGroup = new THREE.Group();
scene.add(treeGroup);
function showGarden() {
    for (const o of [...gardens.children]) { gardens.remove(o); o.traverse(c => c.geometry?.dispose()); }
    garden = buildGarden({ net, plots, landmarks: [...landmarks, ...wild.clear], heightAt: land.surfaceAt, real: realTrees, around: false });
    if (garden.index.length) gardens.add(solidOf(garden, stuff));
    if (realTrees) { plantTrees(treeGroup, [...garden.treePoints, ...standing(eco.trees.land, 'l')]); lush.plant([...garden.bushPoints, ...eco.shrubs.filter(b => !byHouse(b.pos[0], b.pos[2], 0.6)), ...wild.shrubs], garden.beds); }
}
// Nothing grows up through a floor: a tree whose trunk is in a house or right against it makes room, and a bush.
function byHouse(x, z, near) {
    if (!ISLE) return false;
    for (const h of homes) for (const w of h.plan.walls) {
        const ex = w.b[0] - w.a[0], ez = w.b[1] - w.a[1], u = Math.max(0, Math.min(1, ((x - w.a[0]) * ex + (z - w.a[1]) * ez) / (ex * ex + ez * ez || 1)));
        if (Math.hypot(x - w.a[0] - ex * u, z - w.a[1] - ez * u) < near || insideOf(h.plan, x, z)) return true;
    }
    return false;
}
let yieldKey = '';
function treesYield() {
    if (!ISLE) return;
    const key = homes.map(h => h.plan.walls.map(w => w.a.join()).join(' ')).sort().join('|');
    if (key === yieldKey) return;
    yieldKey = key; yielded = new Set();
    for (const [p, list] of [['l', eco.trees.land], ['w', eco.trees.wild]]) list.forEach((t, i) => { if (byHouse(t.pos[0], t.pos[2], 1.5)) yielded.add(p + i); });
    ecoTrunks.solids = [];
    for (const [p, list] of [['l', eco.trees.land], ['w', eco.trees.wild]]) list.forEach((t, i) => { if (!yielded.has(p + i)) trunk(ecoTrunks, t); });
    showGarden();
    if (realTrees) plantTrees(wildTrees, standing(eco.trees.wild, 'w'), { far: [35, 70, 160, 360], casting: 2 });
}
showGarden();
// The real trees (trees.js), once their models have come: until then the plain ones stand.
const wildTrees = new THREE.Group();
scene.add(wildTrees);
const loadTreesJob = loadTrees(Math.min(8, renderer.capabilities.getMaxAnisotropy())).then(() => { realTrees = true; showGarden(); plantTrees(wildTrees, standing(eco.trees.wild, 'w'), { far: [35, 70, 160, 360], casting: 2 }); draw(); }, (err) => console.warn('trees: the plain ones, then —', err?.message ?? err));
// Keep the first use of textured trees and ground behind the menu.
let sceneryReady = false;
Promise.allSettled([loadFinishesJob, loadGrassJob, loadSoilJob, loadTreesJob]).then(() => { sceneryReady = true; draw(); });

// The houses: built again when one of them changed (the cache keeps the others as they were).
const houses = new THREE.Group();
scene.add(houses);
// Someone at home: the windows of a house are lit while its owner is in the village.
const LIT = 0xffd98a;
let atHome = () => new Set();   // → the ids of the buildings whose owners are here (set once the builder is)
// The insides of the houses (home.js): every home one can go into, as its builder said it is (core/buildings.js, mesh.homes).
let homes = [];   // [{ id: its building, plan, height }]
const houseDepth = cutDepth(), indoors = homeView({ scene });
let furnishOn = false;   // (what people keep in their houses: once the register is there — furnish.js, refurnish)
// (a house of pieces with a panel of its ground floor down: a way through its wall there — walked through, and seen through from inside)
function brokenThrough(plan, made) {
    for (const p of made.kit.pieces) {
        if (p.row !== 0 || !made.broken.has(p.id)) continue;
        const w = plan.walls[p.side];
        if (!w) continue;
        w.gaps.push({ u0: Math.max(w.uA + 0.02, p.u0), u1: Math.min(w.uB - 0.02, p.u1), top: plan.ground, broken: true });
    }
    for (const w of plan.walls) w.gaps.sort((a, b) => a.u0 - b.u0);
    plan.key += '!' + [...made.broken].sort().join(',');
}
function readHomes() {
    homes = [];
    for (const [id, made] of housesCache) for (const home of made.mesh.homes ?? []) { const plan = planOf(home), base = net.buildings.get(id)?.base ?? 0; if (plan && made.kit && made.broken.size) brokenThrough(plan, made); if (plan) { if (base) { plan.base = base; plan.key += '@' + base; } homes.push({ id, plan, height: net.buildings.get(id)?.height ?? 4, base }); } }
    // (a wall another home stands against: nothing of the other is cut away with it, and no window is in it)
    for (const h of homes) for (const w of h.plan.walls) { const p = [w.a[0] + w.dir[0] * w.len / 2 + w.out[0] * 0.5, w.a[1] + w.dir[1] * w.len / 2 + w.out[1] * 0.5]; w.joined = homes.some(o => o !== h && insideOf(o.plan, p[0], p[1])); }
    // (a house its owner has furnished themselves: what they keep stands in it — furnish.js; and where the house is
    // not as it was, what no longer has room in it goes back into its owner's bag)
    for (const h of furnishOn ? homes : []) {
        const own = roomsOfHome(h);
        if (!own) continue;
        let list = own.list;
        if (own.mine) { const fit = refit(h.plan, list); if (fit.out.length) { list = fit.kept; refitOut(own.which, fit.kept, fit.out); } }
        h.plan.pieces = piecesOf(list);
        h.plan.key += '#' + hashOf(JSON.stringify(list));
    }
    indoors.forget(new Set(homes.map(h => h.plan.key)));
    // (no grass comes up through a floor: a house out on a homestead stands in the meadow)
    houseCells = new Set();
    for (const { mesh } of housesCache.values()) if (mesh?.apron) for (const cell of mesh.apron) houseCells.add(cell);
    for (const h of homes) {
        const xs = h.plan.walls.flatMap(w => [w.a[0], w.b[0]]), zs = h.plan.walls.flatMap(w => [w.a[1], w.b[1]]);
        for (let x = Math.floor(Math.min(...xs)) - 1; x <= Math.max(...xs); x++) for (let z = Math.floor(Math.min(...zs)) - 1; z <= Math.max(...zs); z++) {
            if ([[0.5, 0.5], [0, 0], [1, 0], [0, 1], [1, 1]].some(([u, v]) => insideOf(h.plan, x + u, z + v))) houseCells.add(x + ',' + z);
        }
    }
    setTimeout(bareGrass, 0);
    treesYield();
}
let houseCells = new Set();
// ONE'S OWN HOUSE, FURNISHED (furnish.js; Mikko 30.11.2026 "koristelemaan omaa asuntoa rajusti"): of each house, whose
// it is and which of theirs (the village's or the homestead's), and what they keep standing in it — or null: as its seed has it.
const hashOf = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const whichOf = (s) => (String(s.house.plot).startsWith('claim:') ? 'homestead' : 'house');
function roomsOfHome(h) {
    const s = reg ? builder.standing().find(b => b.id === h.id) : null;
    if (!s) return null;
    const which = whichOf(s), list = soundRooms(reg.people().get(s.owner)?.data.rooms)[which];
    return list ? { which, list, mine: !!s.own } : null;
}
const myRooms = () => soundRooms(reg?.me ? reg.people().get(reg.me)?.data.rooms : null);
const mineWhich = (home) => { const s = builder.standing().find(b => b.id === home?.id); return s?.own ? whichOf(s) : null; };
// What stands in one's own house as a list to keep: one's own — or, the first time anything in it is changed, what its seed put there.
const listOfHome = (home) => myRooms()[mineWhich(home)] ?? keptOf(home.plan.pieces);
let refitting = false;
async function refitOut(which, kept, out) {
    if (refitting) return;
    refitting = true;
    const things = {};
    for (const kind of out) if (kind !== 'cabinet' && !TROPHY_BY_KIND.has(kind)) things['f.' + kind] = (things['f.' + kind] ?? 0) + 1;   // (the old town's steel cabinet is not carried away: where it has no room, it is gone)
    await waitFor(0);
    const done = await who.stow(things, { rooms: { ...myRooms(), [which]: kept } });
    refitting = false;
    if (done && out.some(kind => TROPHY_BY_KIND.has(kind))) {
        notice('The house has changed. Displaced trophies are back in your collection.' + (Object.keys(things).length ? ' Other furniture is in your bag.' : ''));
    } else if (done && Object.keys(things).length) notice(`The house is not as it was: ${out.length === 1 ? 'one thing no longer had room in it' : out.length + ' things no longer had room in it'} — in your bag now.`);
}
async function keepRooms(home, list, things = {}) {
    const which = mineWhich(home);
    if (!which || !reg?.me) return false;
    const rooms = { ...myRooms(), [which]: list };
    if (Object.keys(things).length) return who.stow(things, { rooms });
    try { await reg.set({ rooms }); return true; } catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return false; }
}
let roomsSeen = '';
function refurnish(again = false) {   // the register changed: anyone's furnishing with it?
    if (!reg) return;
    furnishOn = true;
    const now = JSON.stringify([...reg.people()].map(([id, p]) => [id, p.data.rooms ?? null]));
    if (now === roomsSeen && !again) return;
    roomsSeen = now;
    readHomes(); restand(); draw();
}
const turnsOf = (yaw) => [Math.PI / 2, -Math.PI / 2, Math.PI].map(d => yaw + d);
async function turnPiece(t) {
    const home = t.home, list = listOfHome(home), p = list[t.i];
    if (!p || p[0] !== t.piece) return;
    const others = piecesOf(list.filter((_, n) => n !== t.i)), P = HOME_PIECES[p[0]];
    for (const yaw of turnsOf(p[3])) {
        const why = whyNotIn(home.plan, { kind: p[0], at: [p[1], p[2]], yaw, w: P.w, d: P.d, h: P.h }, others);
        if (why) continue;
        if (await keepRooms(home, list.map((q, n) => (n === t.i ? [q[0], q[1], q[2], Math.round(yaw * 100) / 100, q[4]] : q)))) refurnish(true);
        return;
    }
    notice('There is no room to turn it where it is. Move it first.');
}
async function bagPiece(t, then = null) {
    const home = t.home, list = listOfHome(home), p = list[t.i];
    if (!p || p[0] === 'cabinet') { notice('Bolted to the floor. It stays.'); return false; }
    if (t.piece !== p[0]) return false;
    const trophy = TROPHY_BY_KIND.get(p[0]);
    const done = await keepRooms(home, list.filter((_, n) => n !== t.i), trophy ? {} : { ['f.' + p[0]]: 1 });
    if (!done) return false;
    refurnish(true);
    if (then) then(p);
    else if (trophy) notice(trophy.name + ' — back in your collection.');
    else notice(`${THINGS['f.' + p[0]].name} — in your bag. Set it down again from there.`);
    return true;
}
// A house may have moved or been taken down. The owner can still recover an exhibit.
async function recallTrophy(kind) {
    const rooms = myRooms(), which = displayedIn(rooms, kind), trophy = TROPHY_BY_KIND.get(kind);
    if (!ISLE || !trophy || !which || !reg?.me) return false;
    rooms[which] = rooms[which].filter(p => p[0] !== kind);
    try { await reg.set({ rooms }); }
    catch (err) { notice('Not kept: ' + err.message); return false; }
    refurnish(true);
    notice(trophy.name + ' — back in your collection.');
    return true;
}
async function setExhibit(t, setting, text) {
    const list = listOfHome(t.home), piece = list[t.i];
    if (!piece || piece[0] !== t.piece || !TROPHY_BY_KIND.has(t.piece)) return;
    if (!await keepRooms(t.home, list.map((p, i) => i === t.i ? [...p.slice(0, 4), setting] : p))) return;
    refurnish(true);
    heard.cue(t.piece === 'trophy_numbers' ? 'radio_static' : 'plate_click', t.at);
    notice(text);
}
function exhibitActions(t, rows, near) {
    const trophy = TROPHY_BY_KIND.get(t.piece);
    if (!trophy || !ISLE) return;
    const action = (label, run) => rows.push([label, near(run), 'main']);
    if (trophy.id === 'echo') action('Tap the glass', () => {
        heard.cue('plate_click', t.at);
        notice('You tap the glass.');
        setTimeout(() => {
            if (cutNow?.id !== t.home.id) return;
            heard.cue('plate_click', t.at);
            notice('Someone taps back.');
        }, 1550);
    });
    if (trophy.id === 'closing') action('Ring for service', () => {
        heard.cue('puzzle_step', t.at);
        notice('“Thank you for waiting. You are first in the queue.”');
    });
    if (t.whose !== 'mine' || !who.sheet()?.marks[trophy.mark]) return;
    const setting = t.plan.pieces[t.i].seed;
    if (trophy.id === 'garden') action('Bring in the ripe crops', () => reapAt(myFields().map(([x, z]) => [x, z])));
    if (trophy.id === 'surveyor' || trophy.id === 'shade') {
        const on = setting % 2;
        action(on ? 'Switch off' : 'Switch on', () => setExhibit(t, on ? 0 : 1, on ? 'Lights out.' : 'A pool of warm light.'));
    }
    if (trophy.id === 'door') action(setting % 2 ? 'Open the door' : 'Close the door', () =>
        setExhibit(t, setting % 2 ? 0 : 1, setting % 2 ? 'The weather is fine on the other side.' : 'The latch clicks.'));
    if (trophy.id === 'years') {
        const next = (Math.abs(setting) + 1) % 3;
        action('Turn the brass key', () => setExhibit(t, next, ['Its first spring.', 'Twenty summers.', 'A hundred years old today.'][next]));
    }
    if (trophy.id === 'numbers') {
        const count = earned(who.sheet().marks).length, stations = postFor(count).length;
        action('Tune the radio', () => {
            const next = (setting + 1) % stations;
            setExhibit(t, next, stationFor(count, next));
        });
    }
}
const homeAt = (x, z) => homes.find(h => insideOf(h.plan, x, z)) ?? null;
// THE HOUSES OF PIECES (kithouse.js, kithouse-mesh.js — Mikko 30.11.2026: "tehdään talot alusta asti uusiksi, että
// ovat tuhottaviakin"): rectangles and drawn island houses use the kit. The village landmarks
// still use the City builder (core/buildings.js). What a blast
// has taken out of them is worked out from the blasts (craters: their sixth, how far they reach into a house), the
// same on every screen; for now it is all put up again in a while (BLASTS.mend), as the trees grow again.
const BLASTS = { mend: 20 * 60000 };
const keptBuildings = new Set(landmarks.map(l => l.building).filter(id => id != null));
const cityCache = new Map(), kitCache = new Map();
const kitFront = (b) => {   // the wall its door is in: the way its owner said, or the one nearest the lane
    const walls = wallsOf(b.outline);
    const mid = b.outline.reduce((s, p) => [s[0] + p[0] / b.outline.length, s[1] + p[1] / b.outline.length], [0, 0]);
    if (b.style?.front) return kitFrontOf(walls, { toward: b.style.front });
    const inside = (o, x, z) => { let k = false; for (let i = 0, j = o.length - 1; i < o.length; j = i++) if ((o[i][1] > z) !== (o[j][1] > z) && x < o[i][0] + (o[j][0] - o[i][0]) * (z - o[i][1]) / (o[j][1] - o[i][1])) k = !k; return k; };
    const plot = plots.find(p => inside(p.outline, mid[0], mid[1]));   // (the gate of the plot it stands on: its front is to the street)
    return kitFrontOf(walls, plot?.gate ? { near: (p) => Math.hypot(plot.gate[0] - p[0], plot.gate[1] - p[1]) } : {});
};
let blastsNow = [], blastsKey = '';
function blastsSaid() {   // → [{ at: [x, y, z], r, key }]: the blasts that still have a house's pieces down
    const out = [], now = Date.now();
    for (const p of reg ? reg.people().values() : []) for (const c of cratersOf(p.data.craters)) if (Number.isFinite(c[4]) && Number.isFinite(c[5]) && c[5] > 0 && c[5] <= 20 && now - c[4] < BLASTS.mend) out.push({ at: [c[0], groundY(c[0], c[1]), c[1]], r: c[5], key: c[0] + ',' + c[1] + ',' + c[4] });
    return out;
}
function kitHouse(id, b) {   // → its cache entry, made again only when it changed (or what is down of it did)
    if (keptBuildings.has(id)) return null;
    const base = b.base ?? 0, foot = b.foot ?? 0, front = kitFront(b), house = houseOf(b, { front });
    if (!house) return null;
    const near = blastsNow.filter(bl => Math.hypot(bl.at[0] - house.frame.C[0], bl.at[2] - house.frame.C[1]) < bl.r * 1.4 + house.frame.Lh + 2).map(bl => ({ ...bl, at: [bl.at[0], bl.at[1] - base, bl.at[2]] }));
    const broken = brokenOf(house, near), key = JSON.stringify([b.outline, b.height, b.style ?? 0, front, base, foot, [...broken].sort()]);
    let made = kitCache.get(id);
    if (!made || made.key !== key) {
        const mesh = kitMesh(house, broken, { foot, ground: (x, z) => (homeAt(x, z) ? 0 : groundY(x, z) - base) });
        if (base) for (let i = 1; i < mesh.position.length; i += 3) mesh.position[i] += base;
        made = { key, mesh, kind: 'house', seed: house.seed, roof: null, site: false, pad: null, base, kit: house, broken };
        kitCache.set(id, made);
    }
    return made;
}
function showHouses() {
    for (const o of [...houses.children]) { houses.remove(o); o.traverse(c => c.geometry?.dispose()); }
    const rest = new Map(), kits = [], labels = [];
    for (const [id, b] of net.buildings) { const made = kitHouse(id, b); if (made) { kits.push(made.mesh); labels.push({ id, kind: 'house', seed: made.seed }); } else rest.set(id, b); }
    for (const id of [...kitCache.keys()]) if (!net.buildings.has(id) || rest.has(id)) kitCache.delete(id);
    const cityNet = Object.create(net); cityNet.buildings = rest;
    const city = buildBuildings(cityNet, cityCache, { baseOf: (b) => b.base ?? 0, footOf: (b) => b.foot ?? 0 }), lit = atHome();   // (a house out on a homestead stands where the ground is: build.js base, foot)
    housesCache.clear();
    for (const [id, made] of cityCache) housesCache.set(id, made);
    for (const [id, made] of kitCache) housesCache.set(id, made);
    readHomes();
    for (const built of [city, kits.length ? join(kits, labels) : null]) {
        if (!built) continue;
        for (const part of built.parts) {
            if (!lit.has(part.id)) continue;
            for (let i = part.from; i < part.to; i++) { const v = built.index[i]; if (Math.floor(built.tag[v] + 0.0005) === TAG.glass) built.color[v] = LIT; }
        }
        if (built.index.length) { const mesh = solidOf(built, stuff); mesh.customDepthMaterial = houseDepth; houses.add(mesh); }   // (its shadow cut open as it is: stuff.js)
        if (built.curveCount.length) houses.add(strandsOf(built));
    }
}
// What the blasts have done to the houses, looked at again when anyone's blasts change, and now and then (what is mended).
// Only the blasts within reach of a house count for it (Mikko 1.12.2026: "nykii ihan hulluna jos ampuu mortarilla ja
// siitä tulee kuoppa"): a shell in an open field makes a pit, and leaves every house — and what is walked into — as it was.
function showBlasts(force = false) {
    const now = blastsSaid(), frames = [...kitCache.values()].map(m => m.kit.frame);
    const reaches = (bl) => frames.some(f => Math.hypot(bl.at[0] - f.C[0], bl.at[2] - f.C[1]) < bl.r * 1.4 + f.Lh + 2);
    const k = now.filter(reaches).map(b => b.key).sort().join('|');
    const changedBlocks = ISLE && (now.length !== blastsNow.length || now.some((b, i) => b.key !== blastsNow[i].key));
    blastsNow = now;
    if (changedBlocks && builtTaken.size) showBuilt(true);
    if (k === blastsKey && !force) return;
    blastsKey = k;
    showHouses(); restand(); draw();
}
showHouses();

// What is walked on and into: the streets; of each house its walls, and what stands on it; the fences and the things of the street.
// Worked out again when a house was built, changed or taken away.
let stallSolids = [], stallCells = new Set();   // what stands at the furniture maker's stall (below): walked round
let worksBare = new Set();
let stagePlace = null, stageBare = new Set();   // what stands about to be fought with, and where the grass burnt (stageview.js)
const trials = new Map();   // the trials' own things, by their islands (src/trials)
let homeTold = null;   // the home island's own story (isle/hometale.js)
let watch = null;   // and Clive, an ordinary neighbour, and the white boat (isle/cliveview.js)
let shores = null, patience = null, curious = null;   // the other islands' own things (isle/shores.js, isle/puzzleview.js)
let drills = null, finds = null, drillMachines = null, surveyor = null, drillNow = null;   // …and those with heavy weapons (isle/drillview.js)
let restood = [], walk = null, villageWalk = null, placedAll = [];   // placedAll: every piece put on the map, [{ owner, piece }] (below)
let builtSolidsNow = [], builtCells = new Set();   // (what is built of blocks, in the way: showBuilt — here, before anything stands; and the square metres it stands on, where no grass comes up)
function restand() {
    const stood = { solids: [], built: new Set() };
    for (const mesh of [roads, roads.fine, roads.furniture, fenced, garden, ecoTrunks, walls.mesh]) if (mesh?.solids?.length) stood.solids.push(...solidsOf(mesh.solids));
    stood.solids.push(...wild.solids);   // the hedges, the logs, the machines: gone round, not through
    stood.solids.push(...boulderSolidsNow);   // the boulders: gone round — or climbed
    stood.solids.push(...ruins.solids);  // and what is left of the old town, out in the country
    stood.solids.push(...deepWater);     // and the deep water
    stood.solids.push(...placing.solidsOf(placedAll.map(a => a.piece), land.surfaceAt));   // what people put there themselves
    stood.solids.push(...stallSolids);   // and the furniture maker's stall
    stood.solids.push(...builtSolidsNow);   // and what people have built of blocks (blocks.js)
    for (const o of [shores, homeTold, patience, curious, drills, stagePlace, ...trials.values()]) if (o) stood.solids.push(...o.solids());
    const housed = new Set(homes.map(h => h.id));   // gone into: its walls, its doorways and what is in it stand for it, not its outline
    for (const [id, made] of housesCache) {
        let of = solidsOf(made.mesh.solids, { standing: true });
        if (housed.has(id)) {   // …and what the house itself has standing in a doorway (the leaf, its frame) is not in the way: the door is open
            const doors = homes.filter(h => h.id === id).flatMap(h => h.plan.doors);
            const inWay = (s, d) => { let u0 = Infinity, u1 = -Infinity, o0 = Infinity, o1 = -Infinity; for (const p of s.outline) { const u = (p[0] - d.at[0]) * d.dir[0] + (p[1] - d.at[1]) * d.dir[1], o = (p[0] - d.at[0]) * d.out[0] + (p[1] - d.at[1]) * d.out[1]; u0 = Math.min(u0, u); u1 = Math.max(u1, u); o0 = Math.min(o0, o); o1 = Math.max(o1, o); } return u1 > -d.wide / 2 - 0.3 && u0 < d.wide / 2 + 0.3 && o1 > -0.6 && o0 < 0.45; };
            of = of.filter(s => !doors.some(d => inWay(s, d)));
        }
        if (of.some(s => s.mass) || housed.has(id)) stood.built.add(id);
        stood.solids.push(...of);
    }
    for (const h of homes) stood.solids.push(...homeSolids(h.plan, h.height).map(sd => (h.base ? { ...sd, base: sd.base + h.base, top: sd.top + h.base } : sd)));   // (a house up on its homestead: its walls and what stands in it up with it)
    shade.set(stood.solids); restood = stood.solids;
    villageWalk = walkOf(net, { ...stood, terrain: groundY, caves: (x, z) => land.cavesAt(x, z) });
    if (!vaultIn) walk = villageWalk;
}
restand();

// Oneself: how one looks is the look kept on the Kuukan account (the same as in City), or the one kept in this
// browser, or one drawn by chance and kept from then on.
const LOOK_KEPT = 'kuukan-city.look';
// The same person rows to every island. Use the local look immediately,
// then accept the account look once unless the player edited it meanwhile.
function myLook() {
    if (lookNow) return lookNow;
    try { lookNow = localStorage.getItem(LOOK_KEPT); } catch { /* not kept here */ }
    if (!keyLook(lookNow)) lookNow = lookKey(randomLook(Math.random));
    try { localStorage.setItem(LOOK_KEPT, lookNow); } catch { /* not kept */ }
    const mine = window.kuukan?.mine;
    if (mine?.get) Promise.resolve().then(() => mine.get('look')).then(key => {
        if (!lookEdited && keyLook(key)) wearLook(key, false);
    }).catch(() => { /* offline: keep the local appearance */ });
    return lookNow;
}
// A look chosen (the sheet's Look tab, lookview.js): worn at once — the others see it with where one is — and kept: in
// this browser, and on the Kuukan account as City keeps it (a moment after the last change, not at every click).
let lookNow = null, lookSaving = 0, lookEdited = false;
function wearLook(key, save = true) {
    if (!keyLook(key)) return;
    lookNow = key;
    try { localStorage.setItem(LOOK_KEPT, key); } catch { /* not kept here */ }
    if (save) {
        lookEdited = true;
        clearTimeout(lookSaving);
        lookSaving = setTimeout(() => { window.kuukan?.mine?.set?.('look', key)?.catch?.(() => {}); }, 900);
    }
    showLook();
}
// What one has on: one's own clothes, and over them what a story has given one (adventure/: wears). Nothing of that is kept.
let given = null;
const wornKey = (key) => (given ? lookKey(fixLook({ ...keyLook(key), ...given })) : key);
function wearGiven(values) { if (JSON.stringify(values) === JSON.stringify(given)) return; given = values; if (me) showLook(); }
function showLook() {
    const key = wornKey(myLook()); if (!me || me.lookKey === key) return;
    const was = me.person, person = personOf(keyLook(key), personStuff);
    person.root.position.copy(was.root.position); person.root.rotation.y = was.root.rotation.y; person.root.visible = was.root.visible;
    scene.remove(was.root); was.dispose(); scene.add(person.root);
    me.person = person; me.lookKey = key;
    person.move(me.move ?? 'Idle');
}
const personStuff = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const TALL = 1.85;   // how much room one takes, feet to crown
const PACE = 2.3, RUN = 5.2, DROP = 7, NEAR = 17, EYE = 1.62, TURN = 1.9;   // m/s on foot and in a hurry; how high one is dropped from, metres; how near the view from above comes for it, metres; how high the eyes are; radians a second the arrows turn one
let me = null, first = false, last = performance.now();
// The others on the street, and what is said there (together.js).
const there = together({ room, scene, stuff: personStuff, layer: $('people'), babble: (note, voice, at, loud) => heard.said(note, voice, at, loud), mine: () => me && { at: me.at, yaw: me.yaw, move: me.move, speed: me.speed, look: me.lookKey, hold: me.hand ?? null, aim: performance.now() < (me.aimUntil ?? 0), person: me.person } });
// What one has in hand before one's own eyes (heldview.js), and the weapon one has ready (asked of the sheet now and then, not every frame).
const hand = handView();
let readyIs = null, readyAsked = 0, handKey = 0;
const reach = rangeView({ scene, groundAt: (x, z) => groundY(x, z) });   // how far what is in hand carries
whenHeld(() => { me?.person.again(); draw(); });
room.on(() => draw());
const held = new Set(), ray = new THREE.Raycaster(), groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), ahead = new THREE.Vector3();

// Where on the ground a place of the screen is — [x, z], or null: on none of it.
function groundAt(e) {
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1), camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    if (first) {   // through one's own eyes: the first of the ground the look goes into — down at one's feet, the side of a bank ahead, the wall of a tunnel
        for (let t = 0.3; t < 16; t += 0.1) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (inGround(x, y, z)) return [x, z]; }
        return null;
    }
    if (vaultIn && d.y < -1e-4) {   // down there: along the look from the top of its walls to the bottom of its chasms (the country's heights are far over it)
        const top = vaultIn.origin[1] + WALL_V, end = (o.y - (vaultIn.origin[1] + DEEP_V - 1)) / -d.y;
        for (let t = Math.max(0, (o.y - top - 0.5) / -d.y); t < end; t += 0.05) { const x = o.x + d.x * t, z = o.z + d.z * t, g = groundY(x, z); if (o.y + d.y * t <= g && g < top - 0.01) return [x, z]; }   // (through the walls: nobody walks on them, and what was meant is the floor they stand in front of)
        return null;
    }
    if (d.y < -1e-4) {   // along the look, down to the first block it goes into
        const here = me?.at[1] ?? 0, end = (o.y - Math.min(LAND.low, here - 60)) / -d.y;   // (from over the highest anything stands near one, to under the deepest)
        for (let t = Math.max(0, (o.y - Math.max(LAND.top, here + 45)) / -d.y); t < end; t += 0.2) { const x = o.x + d.x * t, z = o.z + d.z * t; if (o.y + d.y * t <= groundY(x, z)) return [x, z]; }
    }
    return ray.ray.intersectPlane(groundPlane, hit) ? [hit.x, hit.z] : null;
}
// Whether a place in the air is in the ground: under its top, and not in a hollow of it (terrain.js).
const inGround = (x, y, z) => y <= groundY(x, z) && !land.hollowAt(Math.floor(x) - LAND.x0, Math.floor(z) - LAND.z0, Math.floor(y));
// What the middle of the view is on, through one's own eyes: the block the look goes into and the last it went
// through before — { hit: [x, z, y], before: [x, z, y] | null, at: [x, z] } — or null: nothing within reach.
function lookBlock(far = 7, pointer = null) {   // pointer: [clientX, clientY] — from above, the block under the pointer (its side, too)
    if (pointer) { const box = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((pointer[0] - box.left) / box.width) * 2 - 1, -((pointer[1] - box.top) / box.height) * 2 + 1), camera); }
    else ray.setFromCamera(new THREE.Vector2(0, 0), camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    let before = null;
    for (let t = 0.04; t < far; t += 0.04) {
        const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t, cell = [Math.floor(x), Math.floor(z), Math.floor(y)];
        if (inGround(x, y, z)) {
            let b = before;
            if (b && (b[0] !== cell[0]) + (b[1] !== cell[1]) + (b[2] !== cell[2]) > 1) {   // (stepped across a corner: of the cells beside the one hit, toward the one before, the open one)
                const beside = [0, 1, 2].filter(k => b[k] !== cell[k]).sort((p, q) => Math.abs([d.x, d.z, d.y][q]) - Math.abs([d.x, d.z, d.y][p])).map(k => { const c = [...cell]; c[k] = b[k]; return c; });
                b = beside.find(c => !land.solidAt(c[0] - LAND.x0, c[1] - LAND.z0, c[2])) ?? beside[0];
            }
            return { hit: cell, before: b, at: [x, z] };
        }
        before = cell;
    }
    return null;
}
// A ring on the ground: where one would land, where one is going.
const ring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.5, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffc531, depthTest: false, transparent: true, opacity: 0.9 }));
ring.renderOrder = 12; ring.visible = false;
scene.add(ring);
// One's own house (build.js): a free plot chosen, its outline drawn, built as every other house is.
const spot = new THREE.Vector3();
let told = 0;
let aloud = null;   // (while one looks at something: what is said of it is said by oneself — homeverbs)
const notice = (text) => { if (aloud?.(text)) return; $('notice').textContent = text; clearTimeout(told); told = setTimeout(() => { $('notice').textContent = ''; }, Math.max(6000, 2500 + String(text).length * 70)); };   // (there as long as it takes to read)
const registry = openRegister();
function project(p) { if (ISLE && spot.set(p[0], p[1], p[2]).distanceTo(camera.position) > 260) return null; spot.set(p[0], p[1], p[2]).project(camera); return spot.z > -1 && spot.z < 1 ? [(spot.x + 1) / 2 * canvas.clientWidth, (1 - spot.y) / 2 * canvas.clientHeight] : null; }   // a place in the village → where it is on the screen, or null behind the eye
// Who one is (the sheet), and the places where something is tried: each has a plate over it, and is gone about from near it.
// What the body is seen doing while its owner gathers, makes, eats or gives (the clips of people.glb; one that is not there is simply not done).
// Building and digging are quick (Mikko 29.11.: no waiting on a slow swing): the clip is played so much faster that
// its blow lands `hit` seconds after the click, and it is done once through. → the act for acting(): { clip, rate, hit, seconds }
const QUICK = { dig: 0.2, put: 0.12 };
function quickly(clip, hit) { const rate = Math.max(1, impactOf(clip) / hit); return { clip, rate, hit: impactOf(clip) / rate, seconds: clipSeconds(clip) / rate }; }
function acting(what, act) {   // (act: the act of a place being done — its clip, and whether it is done once)
    if (!me || me.on !== 'ground' || me.doing?.spot) return;
    if (what === 'eat' || what === 'give') { const clip = what === 'eat' ? 'Eat' : 'Give'; me.person.once(clip); room.send({ t: 'do', name: clip }); draw(); return; }
    me.goal = null; ringAt(null);
    if (act?.once) { me.person.once(act.clip); room.send({ t: 'do', name: act.clip }); draw(); return; }
    const clip = what === 'make' ? 'Craft' : act?.clip ?? 'Gather';
    const rate = act?.rate ?? 1;
    me.doing = { clip, tool: act?.tool ?? null, rate, hit: act?.hit ?? impactOf(clip, 0.17) / rate, until: performance.now() + (act?.seconds ?? 2.6) * 1000 };
    me.person.afresh(clip, rate);
    draw();
}
// Whatever is said to somebody's face, by them or by oneself, stands over the head it comes from (said.js).
const words = sayer({ layer: $('build'), project }), myVoice = voiceOf('me');
const headNow = () => (me ? [me.at[0], me.at[1] + 1.95, me.at[2]] : [0, 2, 0]);
function sayMine(text) { const speech = speechOf(text, { voice: myVoice }); me?.person?.say?.(speech, (note, voice) => heard.said(note, voice, headNow(), 1)); return speech; }
const who = character({ cue: (id) => { if (ISLE) heard.cue(id); }, registry, speaks: { say: (whose, text, how) => (whose === 'me' ? words.say(text, { at: () => headNow(), speak: sayMine }) : words.say(text, { color: colorOf(whose), at: () => folk.head(whose) ?? headNow(), speak: (t) => folk.say(whose, t, how) })), next: () => words.next(), clear: () => words.clear() }, panel: $('sheet'), button: $('me'), quest: $('quest'), notice, acting, sky: skyNow, recallTrophy, place: (id) => startPlacing(id), placing: () => placingNow?.id ?? null, menu: (name, rows, e) => showMenu(name, rows, e), onBar: { usable: (t) => usable(t), has: (t) => barNow().includes(t), at: (t) => barNow().indexOf(t), putAt: (t, i) => { if (i < 0) return; const b = barNow().map(x => (x === t ? null : x)); b[i] = t; keepBar(b); }, put: (t) => { const b = barNow(); if (b.includes(t)) return; const i = b.indexOf(null); b[i >= 0 ? i : HOTBAR - 1] = t; keepBar(b); notice(`${plainName(t)}: on the bar, at ${((i >= 0 ? i : HOTBAR - 1) + 1) % 10}.`); } }, looks: () => lookEditor({ key: me?.lookKey ?? lookNow, set: wearLook }), stop: () => stopPlacing(), tell: (text) => { if (me) there.say(text); } });
// How fast what one carries lets one go (sheet.js paceOf): worked out again when the sheet changes, not every frame.
let ladenOf = null, ladenWas = 1;
const ladenNow = () => { const s = who.sheet(); if (s && s !== ladenOf) { ladenOf = s; const p = CARRY.slows ? paceOf(s) : 1; if ((p < 1) !== (ladenWas < 1)) setTimeout(() => bar.fresh(), 0); ladenWas = p; } return ladenWas; };
const NEAR_PLACE = 7;
// The places where something is tried (the storehouse): walked up to, and looked at from the door.
function visitPlace(l) {
    if (!me) { notice('Drop in and walk up to it.'); return; }
    if (Math.hypot(me.at[0] - l.door[0], me.at[2] - l.door[1]) > NEAR_PLACE) { me.doing = null; me.seatGoal = null; head(l.door); me.then = { place: l.id }; draw(); return; }
    who.visit(l.id);
}
// The village's own people (npcs.js): the spots their days are made of, their bodies, and talking with them from near.
let newsNow = [];   // what people have lately come by: the village talks of it (npcs.js sayingOf)
// THE FURNISHER'S STALL (npcs.js tamsin): beside the lane, a little off it, on ground that is nobody's plot — and what
// she has out stands round her: a rug, a chair, a lamp, a screen behind, and the week's odd one (curioOf) in the middle.
const STALL = ISLE ? isle.STALL_AT : (() => {
    const inside = (o, x, z) => { let is = false; for (let p = 0, q = o.length - 1; p < o.length; q = p++) if ((o[p][1] > z) !== (o[q][1] > z) && x < o[p][0] + ((z - o[p][1]) / (o[q][1] - o[p][1])) * (o[q][0] - o[p][0])) is = !is; return is; };
    const near = (o, x, z, d) => inside(o, x, z) || o.some((a, i) => { const b = o[(i + 1) % o.length], ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t) < d; });
    // (the lane is plots both sides nearly all the way: towards its far end first, by Wren and Juno — a corner of a market)
    const shares = Array.from({ length: 41 }, (_, i) => i * 2.5).sort((a, b) => Math.abs(a - 93) - Math.abs(b - 93));
    for (const share of shares) for (const off of [6.5, 7.5, 8.5, 10]) {
        const i = Math.round((lane.length - 1) * share / 100), a = lane[Math.max(0, i - 1)], b = lane[Math.min(lane.length - 1, i + 1)], p = lane[i];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, along = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
        for (const side of [1, -1]) {
            const out = [-along[1] * side, along[0] * side], at = [p[0] + out[0] * off, p[1] + out[1] * off];
            const corners = [[-2.8, -1.0], [2.8, -1.0], [2.8, 2.4], [-2.8, 2.4], [0, 0.7]].map(([u, v]) => [at[0] + along[0] * u + out[0] * v, at[1] + along[1] * u + out[1] * v]);
            if (corners.some(([x, z]) => plots.some(pl => near(pl.outline, x, z, 0.8)) || landmarks.some(lm => near(lm.outline, x, z, 1.5)) || lane.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.8))) continue;
            return { at, along, face: [-out[0], -out[1]] };
        }
    }
    return null;
})();
const stall = new THREE.Group(); scene.add(stall);
let stallOf = null;
function showStall() {
    if (!STALL || stallOf === curioOf()) return;
    stallOf = curioOf();
    for (const o of [...stall.children]) { stall.remove(o); o.traverse(c => c.geometry?.dispose()); }
    const k = kit(['solid', 'glow']), yaw = Math.atan2(STALL.face[0], STALL.face[1]), { at, along, face } = STALL, back = [-face[0], -face[1]];
    const put = (kind, u, v, turn = 0, seed = 11) => {
        const x = at[0] + along[0] * u + back[0] * v, z = at[1] + along[1] * u + back[1] * v, P = HOME_PIECES[kind];
        k.at({ x, y: groundY(x, z), z, yaw: yaw + turn }, () => HOME_MODELS[kind](k, seed));
        if (P.solid) { const t = [Math.cos(yaw + turn), -Math.sin(yaw + turn)], n = [-t[1], t[0]], o = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + t[0] * a * P.w / 2 + n[0] * b * P.d / 2, z + t[1] * a * P.w / 2 + n[1] * b * P.d / 2]); stallSolids.push({ outline: o, base: groundY(x, z), top: groundY(x, z) + P.h, box: [Math.min(...o.map(p => p[0])), Math.min(...o.map(p => p[1])), Math.max(...o.map(p => p[0])), Math.max(...o.map(p => p[1]))] }); }
    };
    stallSolids = [];
    put('rug', 0, 0.6, 0, 5);
    put('screen', 0, 1.8, 0, 3);
    put(stallOf, 0, 0.9, 0, 7);
    put('armchair', -1.9, 0.6, 0.5, 4); put('lamp', -2.3, 1.6, 0, 2);
    put('bonsai', 1.9, 0.7, -0.3, 6); put('stove', 2.2, 1.8, -0.2, 8);
    stall.add(drawn(k).group);
    stallCells = new Set(); for (let u = -3; u <= 3; u += 0.5) for (let v = -0.6; v <= 2.6; v += 0.5) { const x = at[0] + along[0] * u + back[0] * v, z = at[1] + along[1] * u + back[1] * v; stallCells.add(Math.floor(x) + ',' + Math.floor(z)); }   // (no grass through the rug)
    setTimeout(bareGrass, 0);
    stall.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
    restand(); draw();
}
setTimeout(showStall, 0);   // (once everything it draws with is there)
setInterval(showStall, 60000);   // (a new week: another odd one out)
const spots = { store: { at: landmarks[0]?.door ?? isle.OFFICE }, ...(STALL ? { stall: { at: [STALL.at[0] + STALL.face[0] * 0.4, STALL.at[1] + STALL.face[1] * 0.4] } } : {}) };
if (landmarks[0]) {   // (and a second place at the storehouse door, a couple of steps along its wall: two of them there at once do not stand in one another)
    const l = landmarks[0], c = l.outline.reduce((s, p) => [s[0] + p[0] / l.outline.length, s[1] + p[1] / l.outline.length], [0, 0]), d = [l.door[0] - c[0], l.door[1] - c[1]], n = Math.hypot(...d) || 1;
    spots['store.b'] = { at: [l.door[0] - d[1] / n * 1.9 + d[0] / n * 0.5, l.door[1] + d[0] / n * 1.9 + d[1] / n * 0.5] };
}
benches.seats.forEach((s, i) => { spots[`bench.${i}`] = { at: s.spots[0], yaw: s.yaw, sit: true }; spots[`bench.${i}b`] = { at: s.spots[1], yaw: s.yaw, sit: true }; });
for (const share of [10, 30, 50, 60, 90]) spots[`lane.${share}`] = { at: lane[Math.round((lane.length - 1) * share / 100)] };
if (ISLE) Object.assign(spots, isle.spotsOf(benches.seats));   // (where the island's people spend their days)
const NEAR_FOLK = 4;
const folk = villagers({ scene, stuff: personStuff, layer: $('build'), spots, lane, project, ground: groundY, babble: (note, voice, at, loud) => heard.said(note, voice, at, loud), news: () => newsNow, wants: (id) => { const s = who.sheet(); return !!s && wantsOf(s, id); }, talk: (npc, at) => talkTo(npc, at) });
function talkTo(npc, at) {
    {
        if (!me) { notice('Drop in and walk up to them.'); return; }
        if (me.at[1] > groundY(me.at[0], me.at[2]) + 1.2) { notice('Come down first.'); return; }   // (up on something — not merely higher up a slope than they are)
        if (Math.hypot(me.at[0] - at[0], me.at[2] - at[1]) > NEAR_FOLK) {   // not near: one walks up, stopping a step short
            const dx = me.at[0] - at[0], dz = me.at[2] - at[1], far = Math.hypot(dx, dz), to = [at[0] + dx / far * 1.6, at[1] + dz / far * 1.6];
            me.doing = null; me.seatGoal = null; head(to); me.then = { folk: npc.id };   // (and talks when there)
            draw();
            return;
        }
        who.talk(npc.id).then((began) => { if (!began) return; folk.hold(npc.id, [me.at[0], me.at[2]]); me.goal = null; ringAt(null); const dx = at[0] - me.at[0], dz = at[1] - me.at[2]; if (dx || dz) me.yaw = Math.atan2(-dx, -dz); talkView(at); draw(); });   // turned to them, and the view brought in over one's shoulder
    }
}
who.ended(() => { folk.hold(null); talkView(null); });
// The view for a talk: the two of them from the side, small enough that there is room over each head for what it says
// (said.js), and what one can answer under them, their face rather than one's own — from the side nothing stands in the way of, and the nearer one of the
// two if either will do. Afterwards the view is back where it was.
let viewWas = null;
function talkView(at) {
    if (!me) { viewWas = null; return; }
    if (!at) { if (viewWas) { above.position.copy(viewWas.from); controls.target.copy(viewWas.to); controls.update(); } above.clearViewOffset(); viewWas = null; me.cine = false; draw(); return; }
    if (first) return;
    const dx = me.at[0] - at[0], dz = me.at[2] - at[1], far = Math.hypot(dx, dz) || 1, d = [dx / far, dz / far], mid = [(me.at[0] + at[0]) / 2, (me.at[2] + at[1]) / 2];
    viewWas ??= { from: above.position.clone(), to: controls.target.clone() };
    me.cine = true; me.near = false;
    const back = 6.4 * Math.max(1, 1.05 / Math.max(0.4, canvas.clientWidth / canvas.clientHeight)), from = [mid[0], me.at[1] + 1.45, mid[1]];   // (the ground they stand on: not always the village's level)
    const sides = [1, -1].map((s) => {
        const to = new THREE.Vector3((-d[1] * s + d[0] * 0.38) * back * 0.94, 1.15, (d[0] * s + d[1] * 0.38) * back * 0.94), long = to.length(), seen = walk.sight(from, [to.x / long, to.y / long, to.z / long], long);
        const clear = seen ? Math.max(1.6, Math.hypot(seen[0] - from[0], seen[1] - from[1], seen[2] - from[2]) - 0.35) : long;
        return { to: to.multiplyScalar(clear / long), clear: clear / long, near: Math.hypot(viewWas.from.x - from[0] - to.x, viewWas.from.z - from[2] - to.z) };
    }).sort((a, b) => (Math.abs(a.clear - b.clear) > 0.08 ? b.clear - a.clear : a.near - b.near));
    controls.target.set(...from); above.position.set(...from).add(sides[0].to);
    controls.minDistance = 1; controls.update(); controls.minDistance = 3;
    above.setViewOffset(canvas.clientWidth, canvas.clientHeight, 0, Math.round(canvas.clientHeight * 0.06), canvas.clientWidth, canvas.clientHeight);
}
// ---- doing things with the world (Mikko 30.11.2026: "lyödä miekalla vaikka puuta tms. tai jump johonkin … looktoweriin
// voisi kiivetä yms. maailma on aika ontto kun siellä ei oikein voi tehdä mitään")
//
// TREES: every tree of the land and the country, by a name that is the same for everyone (its place in eco's lists). A
// tree is cut down with a blade — an axe in three blows, a machete in five, anything else with an edge in seven; not
// with a fist, not with a gun — and comes down away from one, and gives its wood. What is cut is kept on one's part of
// the register (felled: [[id, when]]), and everyone's together is what is gone: a stump, till it grows back (FELL.regrow).
const TREES = [...eco.trees.land.map((t, i) => ({ id: 'l' + i, t })), ...eco.trees.wild.map((t, i) => ({ id: 'w' + i, t }))];
const FELL = { regrow: 12 * 3600000, kept: 60, blow: 0.85 };
const treeName = (t) => (t.kind === 'oak' ? 'An oak' : t.kind === 'birch' ? 'A birch' : t.kind === 'cherry' ? 'A cherry tree' : 'A tree');
const lookAtTree = (t, tool) => `${treeName(t)}, some ${Math.round(t.height)} metres of it.${tool && hitsWith(tool) ? ` The ${plainName(tool)} would have it down in ${hitsWith(tool)} good blows.` : ' An axe would have it down — or a blade, given time.'}`;
const hitsWith = (id) => (id === 'axe' ? 3 : id === 'machete' ? 5 : WEAPONS[id]?.kind === 'melee' && id !== 'fists' ? 7 : 0);
function cutter() { const h = who.held(); if (h && hitsWith(h)) return h; return ['axe', 'machete'].find(id => who.count(id)) ?? h ?? null; }
function felledWord() {   // → id → { at: when, yaw: which way it fell (radians), cut: its trunk cut up and carried off }
    const out = new Map(), now = Date.now();
    for (const p of reg ? reg.people().values() : []) for (const e of Array.isArray(p.data.felled) ? p.data.felled : []) if (Array.isArray(e) && typeof e[0] === 'string' && Number.isFinite(e[1]) && now - e[1] < FELL.regrow && (out.get(e[0])?.at ?? 0) <= e[1]) out.set(e[0], { at: e[1], yaw: Number.isFinite(e[2]) ? e[2] : null, cut: !!e[3] || !!out.get(e[0])?.cut });
    return out;
}
// What is left of a tree cut down (Mikko 30.11.2026: "pitäisi ehkä jäädä runko vain"): its stump, and its trunk lying
// the way it fell, the crown gone — till it grows back.
const stumps = new THREE.Group(); scene.add(stumps);
const STUMP = new THREE.CylinderGeometry(0.26, 0.32, 0.4, 9), STUMP_TOP = new THREE.CylinderGeometry(0.24, 0.24, 0.02, 9), BARK = new THREE.MeshLambertMaterial({ color: 0x5a4330, flatShading: true }), CUT = new THREE.MeshLambertMaterial({ color: 0xd3b27a, flatShading: true });
const fallYaw = (id) => { let h = 7; for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 2654435761); return ((h >>> 0) / 4294967296) * Math.PI * 2; };   // (one cut before the way it fell was kept)
const logLong = (t) => Math.min(t.height, 14) * 0.62;
function logOf(t) {   // the trunk, as a group about the tree's foot: lying along +z from it (turned to the way it fell)
    const g = new THREE.Group(), long = logLong(t);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, long, 8), BARK); trunk.position.y = long / 2 + 0.4; trunk.castShadow = trunk.receiveShadow = true;
    const end = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.02, 8), CUT); end.position.y = -long / 2 - 0.005; trunk.add(end);
    for (const [y, a] of [[0.35, 0.7], [0.62, -0.9], [0.8, 0.4]]) { const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.7, 5), BARK); stub.position.set(Math.sin(a) * 0.32, (y - 0.5) * long, Math.cos(a) * 0.32); stub.rotation.set(Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9); trunk.add(stub); }   // (the boughs, lopped)
    g.add(trunk);
    return { group: g, trunk };
}
const fallingNow = new Set();   // (coming down this moment: its trunk is the falling one, not yet the lying one)
let felledKey = '', felledLooked = 0;
function drawStumps() {
    for (const o of [...stumps.children]) { stumps.remove(o); o.traverse(m => { if (m.geometry && m.geometry !== STUMP && m.geometry !== STUMP_TOP) m.geometry.dispose(); }); }
    for (const tr of TREES) {
        const f = felledNow.get(tr.id);
        if (!f || yielded.has(tr.id)) continue;
        const s = new THREE.Mesh(STUMP, BARK), top = new THREE.Mesh(STUMP_TOP, CUT); s.position.set(tr.t.pos[0], tr.t.pos[1] + 0.2, tr.t.pos[2]); top.position.y = 0.21; s.add(top); s.castShadow = true; stumps.add(s);
        if (fallingNow.has(tr.id) || f.cut) continue;   // (cut up and carried off: only the stump)
        const yaw = f.yaw ?? fallYaw(tr.id), log = logOf(tr.t);
        log.group.position.set(tr.t.pos[0], groundY(tr.t.pos[0] + Math.sin(yaw) * logLong(tr.t) / 2, tr.t.pos[2] + Math.cos(yaw) * logLong(tr.t) / 2) + 0.12, tr.t.pos[2]);
        log.group.rotation.set(Math.PI / 2, 0, 0); log.group.rotation.y = 0; log.group.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), yaw);   // (laid down along +z, then turned the way it fell)
        log.trunk.position.y = logLong(tr.t) / 2 + 0.4;
        stumps.add(log.group);
    }
    draw();
}
function showFelled(force = false) {
    const f = felledWord();
    for (const [id, e] of felledNow) if (!f.has(id) && Date.now() - e.at < 60000) f.set(id, e);   // (one's own, just cut: before the register has said so)
    const k = [...f].map(([id, e]) => id + (e.cut ? '/' : '')).sort().join(',');
    if (k === felledKey && !force) return;
    const landWas = [...felledNow.keys()].filter(id => id[0] === 'l').sort().join(','), wildWas = [...felledNow.keys()].filter(id => id[0] === 'w').sort().join(',');
    felledKey = k; felledNow = f;
    if (realTrees) {
        if (force || landWas !== [...f.keys()].filter(id => id[0] === 'l').sort().join(',')) plantTrees(treeGroup, [...(garden?.treePoints ?? []), ...standing(eco.trees.land, 'l')]);
        if (force || wildWas !== [...f.keys()].filter(id => id[0] === 'w').sort().join(',')) plantTrees(wildTrees, standing(eco.trees.wild, 'w'), { far: [35, 70, 160, 360], casting: 2 });
    }
    drawStumps();
}
// One walks up to it, and strikes: the blows at the pace of the swing, the tree down after the last (me.doing.fell).
function fellAt(tr) {
    if (!me) return;
    const [tx, , tz] = tr.t.pos, far = Math.hypot(me.at[0] - tx, me.at[2] - tz);
    if (far > 1.7) { const d = [(me.at[0] - tx) / (far || 1), (me.at[2] - tz) / (far || 1)]; me.doing = null; me.seatGoal = null; head([tx + d[0] * 1.15, tz + d[1] * 1.15]); me.then = { run: () => fellAt(tr) }; return; }
    me.yaw = Math.atan2(-(tx - me.at[0]), -(tz - me.at[2]));
    const tool = cutter(), n = tool ? hitsWith(tool) : 0;
    if (!n) { me.person.once?.('Throw'); heard.cue('axe_chop'); notice(tool ? `Not with the ${plainName(tool)}. A blade, or better an axe.` : 'You thump the bark with your fist. The tree does not notice. An axe would — or a blade, given time.'); return; }
    me.doing = { clip: 'Chop', rate: tool === 'axe' ? 1 : 1.25, fell: { tr, tool, left: n, next: performance.now() + FELL.blow * 1000 * 0.8 } };
    me.person.afresh?.('Chop', me.doing.rate);
}
const falling = [];   // the trees coming down now: { id, group, crown, t, axis } — a trunk and a crown, about their foot
// WHAT GROWS WILD (forage.js): the mushrooms, the berries, the nettles round where one is — drawn within REACH of one,
// pointed at, picked by hand. Gone for oneself (picked) till it grows again.
const FORAGE_REACH = 36, forageGroup = new THREE.Group(); scene.add(forageGroup);
const FORAGE_STUFF = (() => {
    const m = (color) => new THREE.MeshLambertMaterial({ color, flatShading: true });
    return { stem: new THREE.CylinderGeometry(0.018, 0.026, 0.08, 6), cap: new THREE.ConeGeometry(0.065, 0.045, 7), tall: new THREE.ConeGeometry(0.045, 0.09, 6), bush: new THREE.IcosahedronGeometry(0.24, 0), berry: new THREE.IcosahedronGeometry(0.032, 0), leaf: new THREE.ConeGeometry(0.05, 0.3, 4),
        white: m(0xe8dfc8), brown: m(0x8a5a36), ink: m(0x5e5866), green: m(0x3f6a34), nettle: m(0x4f8a3c), mint: m(0x6fbf6a), mats: { berries: m(0xc0392b), currants: m(0x3a2a5a), rosehips: m(0xe0602c) } };
})();
const RARE_GLOW = { geo: new THREE.SphereGeometry(0.05, 8, 6), mat: new THREE.MeshBasicMaterial({ color: 0xc8fff0, transparent: true, opacity: 0.8 }) };
function forageModel(f) {
    const g = new THREE.Group(), F = FORAGE_STUFF, r = (k) => { let h = 0; for (const ch of f.id) h = Math.imul(h ^ ch.charCodeAt(0), 2654435761) + k; return ((h >>> 0) % 1000) / 1000; };
    const add = (geo, mat, x, y, z, rx = 0, rz = 0, s = 1) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.scale.setScalar(s); o.castShadow = true; g.add(o); };
    if (FORAGE.kinds[f.kind]?.rare) { const glow = new THREE.Mesh(RARE_GLOW.geo, RARE_GLOW.mat); glow.position.y = 0.42; g.add(glow); }   // (something rare: a faint light over it, to be seen from a way off)
    if (f.kind === 'mushrooms' || f.kind === 'rarecaps') for (let i = 0; i < Math.max(1, f.n); i++) { const a = r(i) * 6.28, d = i ? 0.08 + r(i + 9) * 0.07 : 0, s = (0.8 + r(i + 3) * 0.5) * 1.9, x = Math.cos(a) * d * 1.6, z = Math.sin(a) * d; add(F.stem, F.white, x, 0.04 * s, z, 0, 0, s); add(f.thing === 'inkcaps' ? F.tall : F.cap, f.thing === 'inkcaps' ? F.ink : F.brown, x, (0.08 + (f.thing === 'inkcaps' ? 0.04 : 0.02)) * s, z, 0, 0, s); }
    else if (f.kind === 'berries') { add(F.bush, F.green, 0, 0.16, 0); g.children[0].scale.set(1, 0.72, 1); for (let i = 0; i < 7; i++) { const a = r(i) * 6.28, up = 0.1 + r(i + 5) * 0.16; add(F.berry, F.mats[f.thing] ?? F.mats.berries, Math.cos(a) * 0.2, up, Math.sin(a) * 0.2); } }
    else for (let i = 0; i < 5; i++) { const a = r(i) * 6.28; add(F.leaf, f.thing === 'mint' ? F.mint : F.nettle, Math.cos(a) * 0.05, 0.19, Math.sin(a) * 0.05, Math.sin(a) * 0.35, -Math.cos(a) * 0.35, (0.8 + r(i + 2) * 0.4) * 1.45); }   // (bigger than they are: found in the grass, not lost in it)
    g.rotation.y = r(99) * 6.28;
    return g;
}
const forageGround = { wood: (x, z) => eco.woodAt(x, z), wet: (x, z) => eco.wetAt(x, z), meadow: (x, z) => lush.grassAt(x, z),
    clear: (x, z) => shoreFar(x, z) > 1 && !homeAt(x, z) && !onLane(x, z) && !roadCells.has(`${Math.floor(x)},${Math.floor(z)}`) && !bedKeys.has(`${Math.floor(x)},${Math.floor(z)}`) && freeAt(x, z) !== null };
const forageCells = new Map();   // 'i,j' → what grows there (worked out once)
let forageShown = new Map(), forageAt = null, forageKey = '', foragePickedNow = new Set();
const myPicked = () => soundPicked(reg?.me ? reg.people().get(reg.me)?.data.picked : null);
function forageNear() {   // → what grows near one, not picked by one
    if (!me || vaultIn) return [];
    const C = FORAGE.cell, i0 = Math.floor((me.at[0] - FORAGE_REACH) / C), i1 = Math.floor((me.at[0] + FORAGE_REACH) / C), j0 = Math.floor((me.at[2] - FORAGE_REACH) / C), j1 = Math.floor((me.at[2] + FORAGE_REACH) / C);
    const gone = new Set([...pickedSet(myPicked()), ...foragePickedNow]), out = [];
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const k = i + ',' + j;
        if (!forageCells.has(k)) forageCells.set(k, forageIn(i, j, forageGround));
        for (const f of forageCells.get(k)) if (!gone.has(f.id) && Math.hypot(f.at[0] - me.at[0], f.at[1] - me.at[2]) < FORAGE_REACH) out.push(f);
    }
    return out;
}
let forageList = [];
function forageFrame() {
    if (!me) return;
    if (forageAt && Math.hypot(me.at[0] - forageAt[0], me.at[2] - forageAt[1]) < 3 && forageKey === String(myPicked().length + foragePickedNow.size)) return;
    forageAt = [me.at[0], me.at[2]]; forageKey = String(myPicked().length + foragePickedNow.size);
    forageList = forageNear();
    const want = new Set(forageList.map(f => f.id));
    for (const [id, g] of forageShown) if (!want.has(id)) { forageGroup.remove(g); forageShown.delete(id); }
    for (const f of forageList) if (!forageShown.has(f.id)) { const g = forageModel(f); g.position.set(f.at[0], groundY(f.at[0], f.at[1]), f.at[1]); forageGroup.add(g); forageShown.set(f.id, g); }
    draw();
}
async function pickForage(f) {
    if (!me) return;
    const far = Math.hypot(me.at[0] - f.at[0], me.at[2] - f.at[1]);
    if (far > 1.3) { const d = [(me.at[0] - f.at[0]) / (far || 1), (me.at[2] - f.at[1]) / (far || 1)]; me.doing = null; me.seatGoal = null; head([f.at[0] + d[0] * 0.8, f.at[1] + d[1] * 0.8]); me.then = { run: () => pickForage(f) }; return; }
    me.yaw = Math.atan2(-(f.at[0] - me.at[0]), -(f.at[1] - me.at[2]));
    acting('gather', quickly('Gather', QUICK.put));
    foragePickedNow.add(f.id); forageAt = null; forageFrame(); heard.cue('gather');
    const done = await who.forage(f.thing, f.n, { picked: [...myPicked(), [f.id, Date.now()]].slice(-FORAGE.kept) });
    if (!done) { foragePickedNow.delete(f.id); forageAt = null; return; }
    notice(`Picked: ${f.n > 1 ? f.n + ' × ' : ''}${plainName(f.thing)}.`);
    bar.fresh();
}
// THE VILLAGE'S OWN (Mikko 30.11.2026: "koiria pitää olla enemmänkin. ja kissoja. ja kylässä myös kanoja"): dogs
// asleep by the market corner, cats in the yards, hens about two of the houses — each about its own home, as the
// country's animals are (animals.js step), shying from someone who runs at them. A dog or a cat can be won over with
// something to eat (a dog: meat, fish, a bun or an egg; a cat: fish), and then it is one's own (pet: { id, kind,
// name, seed, stay? }) — it follows one about (pet.js), everyone sees it at its owner's heel, and the stray it was is
// not lying by the stalls any more. One at a time. The hens lay: one egg a day each, near where they keep.
const CRITTERS = (() => {
    const out = [], at = (x, z) => [Math.round(x * 10) / 10, Math.round(z * 10) / 10], houses = plots.filter(p => p.building != null);
    if (ISLE) isle.STRAYS.forEach(([id, kind, x, z], i) => out.push({ id, kind, home: [x, z], seed: 5 + i * 13 }));
    const yard = (p, back = 0.55) => { const c = p.outline.reduce((s, q) => [s[0] + q[0] / p.outline.length, s[1] + q[1] / p.outline.length], [0, 0]); return at(c[0] + (c[0] - p.gate[0]) * back, c[1] + (c[1] - p.gate[1]) * back); };
    if (STALL) [[-3.6, 1.2], [3.8, 0.3], [0.6, -2.4]].forEach(([u, v], i) => out.push({ id: 'd' + i, kind: 'dog', home: at(STALL.at[0] + STALL.along[0] * u + STALL.face[0] * v, STALL.at[1] + STALL.along[1] * u + STALL.face[1] * v), seed: 11 + i * 7 }));
    [2, 7, 12, 19, 26].forEach((k, i) => { const p = houses[k % Math.max(1, houses.length)]; if (p) out.push({ id: 'c' + i, kind: 'cat', home: at(p.gate[0] + (yard(p, 0)[0] - p.gate[0]) * 0.3, p.gate[1] + (yard(p, 0)[1] - p.gate[1]) * 0.3), seed: 5 + i * 13 }); });
    [4, 15].forEach((k, f) => { const p = houses[k % Math.max(1, houses.length)]; if (p) for (let i = 0; i < 4; i++) { const y = yard(p); out.push({ id: `h${f}${i}`, kind: 'hen', home: at(y[0] + (i % 2) * 1.6 - 0.8, y[1] + Math.floor(i / 2) * 1.6 - 0.8), seed: 3 + f * 10 + i }); } });
    return out;
})();
const critters = CRITTERS.map(c => ({ ...c, a: animalOf(c), rig: null }));
const crittersGroup = new THREE.Group(); scene.add(crittersGroup);
const crittersRand = sequenceOf(20261130);
const petsSeen = new Map();   // owner → { pet, d: its state (pet.js), rig }
const petOfData = (raw) => (raw && typeof raw === 'object' && typeof raw.id === 'string' && (raw.kind === 'dog' || raw.kind === 'cat') ? { id: raw.id, kind: raw.kind, name: String(raw.name ?? nameOf(raw.seed ?? 0)).slice(0, 24), seed: Number.isFinite(raw.seed) ? raw.seed : 1, stay: !!raw.stay } : null);
const myPet = () => petOfData(reg?.me ? reg.people().get(reg.me)?.data.pet : null);
const takenStrays = () => new Set(reg ? [...reg.people().values()].map(p => petOfData(p.data.pet)?.id).filter(Boolean) : []);
const crittersFree = (x, z, from = null) => dryAt(x, z, from) && !homeAt(x, z);
let petBark = 0, pawMark = null;
function crittersFrame(seconds) {
    const hidden = !!vaultIn;
    crittersGroup.visible = !hidden;
    if (hidden || !me) return;
    const now = performance.now() / 1000, hour = skyNow().hour, taken = takenStrays(), threat = { at: [me.at[0], me.at[2]], fast: (me.speed ?? 0) > PACE * 1.3 };
    for (const c of critters) {
        const far = Math.hypot(c.home[0] - me.at[0], c.home[1] - me.at[2]), show = far < 90 && !taken.has(c.id);
        if (!show) { if (c.rig) c.rig.root.visible = false; continue; }
        if (!c.rig) { c.rig = rigOf(c.kind, c.seed); crittersGroup.add(c.rig.root); }
        c.rig.root.visible = true;
        animalStep(c.a, Math.min(seconds, 0.1), { threat, hour: Math.max(8, Math.min(18, hour)), free: crittersFree, rand: crittersRand });   // (they keep the village's hours: about in the day, never hidden)
        c.a.wag = c.kind === 'dog' && far < 4 ? 0.6 : 0;
        const y = groundY(c.a.at[0], c.a.at[1]);
        c.rig.root.position.set(c.a.at[0], 0, c.a.at[1]); c.rig.root.rotation.y = c.a.yaw;
        c.rig.pose(animalPose(c.a), y + (c.a.up ?? 0));
    }
    // everyone's own: at their heel
    const owners = [];
    if (reg?.me && me) owners.push([reg.me, [me.at[0], me.at[2]]]);
    for (const o of keep.others()) { if (o.place !== 'world' || !o.reg) continue; const at = poseOf(o); if (at) owners.push([o.reg, at]); }
    const seen = new Set();
    for (const [owner, at] of owners) {
        const pet = petOfData(reg.people().get(owner)?.data.pet);
        if (!pet) continue;
        seen.add(owner);
        let e = petsSeen.get(owner);
        if (!e || e.pet.id !== pet.id) { if (e) { crittersGroup.remove(e.rig.root); e.rig.dispose(); } const home = CRITTERS.find(c => c.id === pet.id)?.home ?? at; e = { pet, d: dogOf(pet.seed, [at[0] - 1.5, at[1] - 1.5], pet.kind), rig: rigOf(pet.kind, pet.seed) }; if (Math.hypot(home[0] - at[0], home[1] - at[1]) < 20) e.d.at = [...home]; crittersGroup.add(e.rig.root); petsSeen.set(owner, e); }
        e.pet = pet;
        const lost = dogStep(e.d, Math.min(seconds, 0.1), { owner: at, stay: pet.stay, free: (x, z) => freeAt(x, z) !== null, rand: crittersRand });
        if (lost === 'lost') { e.d.at = [at[0] - 1.2, at[1] - 1.2]; e.d.speed = 0; e.d.stuck = 0; }   // (left behind: it finds its way — and is there)
        e.d.wag = Math.max(e.d.wag, e.petted && now < e.petted ? 1.4 : 0);
        const y = groundY(e.d.at[0], e.d.at[1]);
        e.rig.root.position.set(e.d.at[0], 0, e.d.at[1]); e.rig.root.rotation.y = e.d.yaw;
        e.rig.pose(animalPose(e.d), y);
    }
    for (const [owner, e] of petsSeen) if (!seen.has(owner)) { crittersGroup.remove(e.rig.root); e.rig.dispose(); petsSeen.delete(owner); }
    // a dog of one's own, out at night before the world has woken: it knows something one does not
    const mine = reg?.me ? petsSeen.get(reg.me) : null;
    if (mine?.pet.kind === 'dog' && skyNow().night && !awake() && now > petBark) {
        if (petBark) notice(ISLE ? `${mine.pet.name} pricks up both ears. Out beyond the pier, something sounds very like a ferry.` : `${mine.pet.name} stands stiff-legged, staring up at the hill where the Lantern is, and growls at nothing you can see.`);
        petBark = now + 90 + crittersRand() * 120;
    }
}
// the hens' eggs: one a day each, near where she keeps — found, it is one's own (picked, as what grows wild: forage.js)
const DAY = 86400000;
function eggsNear() {
    if (!me || vaultIn) return [];
    const day = Math.floor(Date.now() / DAY), gone = pickedSet(myPicked()), out = [];
    for (const c of CRITTERS) {
        if (c.kind !== 'hen' || Math.hypot(c.home[0] - me.at[0], c.home[1] - me.at[2]) > 40) continue;
        const id = `egg.${c.id}.${day}`;
        if (gone.has(id) || foragePickedNow.has(id)) continue;
        const h = (c.seed * 7919 + day * 104729) % 1000 / 1000, a = h * 6.28, r = 0.8 + h * 1.6;
        out.push({ id, at: [c.home[0] + Math.cos(a) * r, c.home[1] + Math.sin(a) * r] });
    }
    return out;
}
const eggsGroup = new THREE.Group(); scene.add(eggsGroup);
const EGG = new THREE.SphereGeometry(0.045, 8, 6), EGG_STUFF = new THREE.MeshLambertMaterial({ color: 0xf2ead8, flatShading: true });
let eggsShown = '';
function eggsFrame() {
    const list = eggsNear(), k = list.map(e => e.id).join(',');
    if (k === eggsShown) return list;
    eggsShown = k; eggsGroup.clear();
    for (const e of list) { const o = new THREE.Mesh(EGG, EGG_STUFF); o.scale.set(1, 1.3, 1); o.position.set(e.at[0], groundY(e.at[0], e.at[1]) + 0.05, e.at[1]); o.castShadow = true; eggsGroup.add(o); }
    draw();
    return list;
}
let eggsList = [];
async function pickEgg(e) {
    if (!me) return;
    const far = Math.hypot(me.at[0] - e.at[0], me.at[2] - e.at[1]);
    if (far > 1.3) { const d = [(me.at[0] - e.at[0]) / (far || 1), (me.at[2] - e.at[1]) / (far || 1)]; me.doing = null; me.seatGoal = null; head([e.at[0] + d[0] * 0.8, e.at[1] + d[1] * 0.8]); me.then = { run: () => pickEgg(e) }; return; }
    acting('gather', quickly('Gather', QUICK.put));
    foragePickedNow.add(e.id);
    const found = (reg.people().get(reg.me)?.data.eggs ?? 0) + 1;
    if (!(await who.forage('egg', 1, { picked: [...myPicked(), [e.id, Date.now()]].slice(-FORAGE.kept), eggs: found }))) { foragePickedNow.delete(e.id); return; }
    await who.did(['did.egg', ...(found >= 5 ? ['did.eggs5'] : [])]);
    notice(found === 1 ? 'An egg, still warm, tucked where she thought nobody would look.' : `An egg. That is ${found} you have found.`);
    bar.fresh();
}
// a stray won over: what it will eat, held out
const FEEDS = { dog: (id) => ['meat', 'fish', 'baked', 'egg'].some(t => THINGS[id]?.tags.includes(t)), cat: (id) => !!THINGS[id]?.tags.includes('fish') };
async function adopt(c, offered = null) {
    if (myPet()) { notice(`You have ${myPet().name} already. One is all the trouble anybody needs.`); return; }
    const sheet = who.sheet(), food = offered && FEEDS[c.kind](offered) ? offered : sheet ? [...sheet.bag, ...Object.keys(sheet.goods)].find(id => FEEDS[c.kind](id) && who.count(id)) : null;
    if (!food) { notice(c.kind === 'cat' ? 'The cat looks at your empty hand, and then at you, and then away. A fish would do it.' : 'It sniffs your empty hand, politely. Something to eat would go a long way — meat, a fish, a bun.'); return; }
    const far = Math.hypot(me.at[0] - c.a.at[0], me.at[2] - c.a.at[1]);
    if (far > 1.8) { const d = [(me.at[0] - c.a.at[0]) / (far || 1), (me.at[2] - c.a.at[1]) / (far || 1)]; me.doing = null; me.seatGoal = null; head([c.a.at[0] + d[0] * 1.2, c.a.at[1] + d[1] * 1.2]); me.then = { run: () => adopt(c, offered) }; return; }
    acting('give');
    const name = nameOf(c.seed + (reg?.me?.length ?? 0));
    if (!(await who.stow({ [food]: -1 }, { pet: { id: c.id, kind: c.kind, name, seed: c.seed } }))) return;
    await who.did(['did.adopt', ...(c.kind === 'cat' ? ['did.cat'] : [])]);
    notice(c.kind === 'cat' ? `The cat eats the ${plainName(food).toLowerCase()} without hurrying, washes, and then — as if it had been its idea — follows you. You call it ${name}.` : `It eats the ${plainName(food).toLowerCase()} in one go, looks up at you, and decides. ${name} is yours now — and follows you everywhere.`);
}
async function petSet(patch) { const p = myPet(); if (!p) return; try { await reg.set({ pet: patch === null ? null : { ...p, ...patch } }); } catch { /* not kept */ } }
// THE HEAVY ONES (heavyplay.js — handled as City handles them: Mikko 30.11.2026 "cityssä on kaikki jo"): made ready
// from the bar or the bag; then the button, held or clicked, the right button and the wheel are theirs, and the sight
// (heavysight.js) says what each would do, where one points — in the middle of the view through one's own eyes, at the
// pointer from above. Right button with nothing of its own to do, or Esc: put away. What a blast does: the Hollow within it down, the animals within it down and every one far round off at a run, and oneself
// thrown off one's feet if one stood too near.
let heavyNow = null;
const heavy = heavyPlay({ scene, groundY: (x, z) => groundY(x, z), walkNow: () => walk, say: (text) => notice(text), sound: (name, at) => heard.cue(name, at), boom: (id, at, reach) => {
    heard.cue(id === 'megabomb' ? 'explosion_big' : 'explosion', at);
    if (horde && (prowling() || vaultIn)) for (const h of horde.all()) if (Math.hypot(h.at[0] - at[0], h.at[2] - at[2]) < reach) horde.fall(h.id);
    if (beasts) { for (const b of beasts.all()) if (!b.down && Math.hypot(b.at[0] - at[0], b.at[2] - at[2]) < reach * 0.8) beasts.fell(b.id); beasts.scare([at[0], at[2]], id === 'megabomb' ? 300 : 120); }
    if (!vaultIn) blastWorld(id, at, reach);
    if (me) { const d = Math.hypot(me.at[0] - at[0], me.at[2] - at[2]); if (d < reach * 0.6) { me.vy = Math.max(me.vy ?? 0, 7 * (1 - d / (reach * 0.6)) + 2); me.on = 'air'; notice('The blast takes your feet out from under you.'); } }
    draw();
} });
const heavyLeft = (id) => heavy.left(id);
// What a blast does to the world, kept (so that everyone has it): a crater dug in the ground (craters: [[x, z, r,
// depth, when]] — summed with what everyone dug: showLand), the trees about it down (felled, as an axe does them,
// their trunks lying away from it), the houses in it torn open (its sixth: how far into a house — THE HOUSES OF PIECES).
const BLAST_PIT = { megabomb: [7, 3, 14, 13], mortar: [2.2, 1, 3, 2.6], drone: [2.4, 1, 3, 2.8], bomber: [1.8, 1, 2.5, 2.0] };   // [radius, depth, trees within, how far into a house, metres — all of it within that, some a little past it: kithouse.js brokenOf]
const CRATERS_KEPT = 40;
function craterCells([x, z, r, depth]) {   // → [[ix, iz, by]] in the land's own cells: deepest in the middle
    const out = [];
    for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz++) {
        const cx = Math.floor(x) + dx, cz = Math.floor(z) + dz, d = Math.hypot(cx + 0.5 - x, cz + 0.5 - z);
        if (d > r) continue;
        const by = -Math.round(depth * (1 - (d / r) ** 2) + 0.35);
        if (by < 0 && !onLane(cx + 0.5, cz + 0.5) && !homeAt(cx + 0.5, cz + 0.5) && shoreFar(cx + 0.5, cz + 0.5) > 1) out.push([cx, cz, by]);
    }
    return out;
}
const cratersOf = (raw) => (Array.isArray(raw) ? raw.filter(c => Array.isArray(c) && [0, 1, 2, 3].every(i => Number.isFinite(c[i])) && c[2] <= 8 && c[3] <= 4).slice(-CRATERS_KEPT) : []);
async function blastWorld(id, at, reach) {
    const [r, depth, treesWithin, into] = BLAST_PIT[id] ?? BLAST_PIT.mortar, now = Date.now(), mine = reg?.me ? reg.people().get(reg.me)?.data : null;
    if (!mine) return;
    const craters = [...cratersOf(mine.craters), [Math.round(at[0] * 10) / 10, Math.round(at[2] * 10) / 10, r, depth, now, into]].slice(-CRATERS_KEPT);
    const down = TREES.filter(tr => !felledNow.has(tr.id) && !yielded.has(tr.id) && Math.hypot(tr.t.pos[0] - at[0], tr.t.pos[2] - at[2]) < treesWithin).map(tr => [tr.id, now, Math.round(Math.atan2(tr.t.pos[0] - at[0], tr.t.pos[2] - at[2]) * 100) / 100]);
    const felled = [...(Array.isArray(mine.felled) ? mine.felled : []).filter(e => Array.isArray(e) && now - e[1] < FELL.regrow), ...down].slice(-FELL.kept);
    const downBefore = [...kitCache.values()].reduce((n, k) => n + k.broken.size, 0);
    for (const [tid, when, yaw] of down) felledNow.set(tid, { at: when, yaw });
    try { await reg.set({ craters, ...(down.length ? { felled } : {}) }); } catch { return; }
    if (down.length) { felledKey = ''; showFelled(true); }
    showLand();
    showBlasts();   // (the register has told of it already, as a rule: done then, not twice)
    const downNow = [...kitCache.values()].reduce((n, k) => n + k.broken.size, 0);
    if (downNow > downBefore) notice(downNow - downBefore > 40 ? 'Walls and roofs come down in it.' : 'It tears a hole in a house.');
}
function readyHeavy(id) {
    if (!who.count(id)) return;
    heavyNow = heavyNow === id ? null : id;
    if (heavyNow) { stopPlacing(); who.ready(null); notice(`${plainName(heavyNow)}: ${HEAVY_DOES[heavyNow]}`); }
    else heavy.end();
    bar.fresh();
}
const putHeavyAway = () => { if (!heavyNow) return; heavyNow = null; heavy.end(); sight.show(null); bar.fresh(); draw(); };
const sight = heavySight(document.body);
let heavySaid = '', wasFlying = false;
// Where one points with it: the ground in the middle of the view (through one's own eyes), or under the pointer.
const heavyTarget = () => { const c = first ? middle() : pointerAt ? { clientX: pointerAt[0], clientY: pointerAt[1] } : null, g = c ? groundAt(c) : null; return g ? [g[0], groundY(g[0], g[1]), g[1]] : null; };
const sightPlace = () => { if (first) { const b = canvas.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; } return pointerAt; };
function heavyFrame(seconds) {
    const on = heavyNow && me && !menuOpen() && !who.showing(), f = heavy.frame(seconds, on ? heavyNow : null, me ? { at: me.at } : null, on ? heavyTarget() : null);
    sight.show(f.sight, f.sight?.flying ? (() => { const b = canvas.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; })() : sightPlace());
    const flying = heavy.piloting();
    if (wasFlying && !flying) { pilotHeld = false; if (!first && document.pointerLockElement === canvas) document.exitPointerLock(); }
    wasFlying = flying;
    const said = f.sight ? f.sight.word : '';
    if (said !== heavySaid) { heavySaid = said; bar.fresh(); }
    return f.busy;
}
canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !heavyNow || !me || menuOpen() || (first && !locked())) return;
    const to = heavyTarget(), d = first ? eye.getWorldDirection(new THREE.Vector3()) : null;
    const look = d ? [d.x, d.y, d.z] : to ? (() => { const dx = to[0] - me.at[0], dz = to[2] - me.at[2], l = Math.hypot(dx, dz) || 1; return [dx / l, 0, dz / l]; })() : null;   // (from above: towards where one points)
    heavy.press(heavyNow, { at: me.at, look }, to);
    if (heavy.piloting() && document.pointerLockElement !== canvas) canvas.requestPointerLock?.();   // (a drone flown: the mouse is its)
    bar.fresh(); draw();
});
// A drone flown (City's pilot): the mouse steers it, and its keys are its — not one's own feet's; Esc, the mouse given
// back, drops it; and when it is gone, the mouse is given back (from above).
document.addEventListener('mousemove', (e) => { if (heavy.piloting() && locked()) { heavy.steer(e.movementX, e.movementY); e.stopImmediatePropagation(); } }, true);
const PILOT_KEYS = new Set(['w', 'a', 's', 'd', ' ', 'shift']);
addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (heavy.piloting() && PILOT_KEYS.has(k) && !(e.target instanceof HTMLInputElement)) { heavy.keys.add(k); held.clear(); e.preventDefault(); e.stopImmediatePropagation(); } }, true);
addEventListener('keyup', (e) => heavy.keys.delete(e.key.toLowerCase()), true);
let pilotHeld = false;
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement === canvas) pilotHeld = heavy.piloting(); else if (pilotHeld && heavy.piloting()) { heavy.alt(heavyNow); pilotHeld = false; } });
addEventListener('pointerup', (e) => { if (e.button === 0 && heavyNow) heavy.release(heavyNow); });
addEventListener('wheel', (e) => { if (heavyNow && heavy.wheel(heavyNow, e.deltaY)) { e.preventDefault(); e.stopImmediatePropagation(); draw(); } }, { capture: true, passive: false });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && heavyNow && !menuOpen() && document.activeElement?.tagName !== 'INPUT') putHeavyAway(); });
function fellFrame(seconds) {
    const now = performance.now();
    if (now - felledLooked > 3000) { felledLooked = now; showFelled(); showClaims(); showRoads(); showBlasts(); showPlotSigns(); if (beasts) showTrapped(); noteFinds(); showBuilt(); }   // (the others' cutting, and what has grown back)
    const f = me?.doing?.fell;
    if (f && now >= f.next) {
        f.left--; f.next = now + FELL.blow * 1000; heard.cue('axe_chop');
        if (f.left <= 0) { me.doing = null; if (f.log) logCut(f.log); else treeDown(f.tr, f.tool); }
    }
    for (let i = falling.length - 1; i >= 0; i--) {
        const fl = falling[i]; fl.t += seconds;
        const u = Math.min(1, fl.t / 1.5), a = u * u * Math.PI / 2;   // (slow, then all at once)
        fl.group.rotation.set(0, 0, 0); fl.group.rotateOnAxis(fl.axis, a);
        if (u >= 1 && !fl.landed) { fl.landed = true; heard.cue('tree_fall'); }
        if (fl.landed) fl.crown.scale.setScalar(Math.max(0.001, 1 - (fl.t - 1.5) / 0.45));   // (the crown goes to pieces as it lands: what is left is the trunk)
        if (fl.t > 2.0) { scene.remove(fl.group); fl.group.traverse(o => { if (o.geometry && o.geometry !== STUMP) o.geometry.dispose(); }); falling.splice(i, 1); fallingNow.delete(fl.id); drawStumps(); }
    }
    if (falling.length) draw();
}
async function treeDown(tr, tool) {
    const id = tr.id, t = tr.t, now = Date.now();
    const away = [t.pos[0] - me.at[0], t.pos[2] - me.at[2]], d = Math.hypot(...away) || 1, yaw = Math.round(Math.atan2(away[0], away[1]) * 100) / 100;   // it comes down away from one
    const mine = (reg?.me ? reg.people().get(reg.me)?.data.felled : null) ?? [];
    reg?.set({ felled: [...(Array.isArray(mine) ? mine : []).filter(e => Array.isArray(e) && now - e[1] < FELL.regrow), [id, now, yaw]].slice(-FELL.kept) })?.catch?.(() => {});
    fallingNow.add(id);
    felledNow = new Map([...felledNow, [id, { at: now, yaw }]]); felledKey = ''; showFelled(true);
    const tall = Math.min(t.height, 14), log = logOf(t), g = new THREE.Group();
    g.position.set(t.pos[0], t.pos[1] + 0.12, t.pos[2]); g.add(log.group);
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(Math.max(1.2, Math.min(3, t.radius ?? tall * 0.3)), 0), new THREE.MeshLambertMaterial({ color: t.kind === 'cherry' ? 0xe8a6bf : 0x5f7f3c, flatShading: true }));
    crown.position.y = logLong(t) + 0.4 + 0.8; crown.castShadow = true; log.group.add(crown);
    scene.add(g);
    falling.push({ id, group: g, crown, t: 0, axis: new THREE.Vector3(away[1] / d, 0, -away[0] / d) });
    notice('Timber — it goes over with a long tearing crack, and the ground jumps. Its trunk lies there: click it and cut it up for its wood.');
    await who.grant({ things: { bark: 1 } });
}
// THE LOG (Mikko 30.11.2026: "jos kaataa puun, niin sen voi muuntaa materiaaliksi"): what was felled lies where it fell
// until somebody cuts it up — with an axe, or a blade given time — and carries off its wood: more of it the bigger the
// tree was, oak of an oak. Then only the stump is left, till it all grows back.
const WOOD_OF = (t) => (t.kind === 'oak' ? 'oak' : t.kind === 'pine' ? 'pine' : 'wood');
const woodIn = (t) => Math.max(2, Math.round(logLong(t) * 0.75));
function logs() {   // → the logs lying near: [{ tr, at: its middle }]
    if (!me) return [];
    const out = [];
    for (const tr of TREES) {
        const f = felledNow.get(tr.id);
        if (!f || f.cut || fallingNow.has(tr.id)) continue;
        const yaw = f.yaw ?? fallYaw(tr.id), half = logLong(tr.t) / 2 + 0.4, at = [tr.t.pos[0] + Math.sin(yaw) * half, tr.t.pos[2] + Math.cos(yaw) * half];
        if (Math.hypot(at[0] - me.at[0], at[1] - me.at[2]) < 40) out.push({ tr, at, yaw });
    }
    return out;
}
function cutLogAt(l) {
    if (!me) return;
    const far = Math.hypot(me.at[0] - l.at[0], me.at[2] - l.at[1]);
    if (far > 2.2) { const d = [(me.at[0] - l.at[0]) / (far || 1), (me.at[2] - l.at[1]) / (far || 1)]; me.doing = null; me.seatGoal = null; head([l.at[0] + d[0] * 1.4, l.at[1] + d[1] * 1.4]); me.then = { run: () => cutLogAt(l) }; return; }
    me.yaw = Math.atan2(-(l.at[0] - me.at[0]), -(l.at[1] - me.at[2]));
    const tool = cutter(), n = tool ? hitsWith(tool) : 0;
    if (!n) { notice(tool ? `Not with the ${plainName(tool)}. An axe — or a blade, given time.` : 'Bare hands will not cut a trunk. An axe would.'); return; }
    me.doing = { clip: 'Chop', rate: tool === 'axe' ? 1 : 1.25, fell: { log: l, tool, left: n + 1, next: performance.now() + FELL.blow * 1000 * 0.8 } };
    me.person.afresh?.('Chop', me.doing.rate);
}
async function logCut(l) {
    const id = l.tr.id, now = Date.now(), mine = (reg?.me ? reg.people().get(reg.me)?.data.felled : null) ?? [], f = felledNow.get(id);
    const thing = WOOD_OF(l.tr.t), n = woodIn(l.tr.t);
    felledNow = new Map([...felledNow, [id, { ...f, cut: true }]]); felledKey = ''; drawStumps();
    heard.cue('log_cut');
    if (!(await who.stow({ [thing]: n }, { felled: [...(Array.isArray(mine) ? mine : []).filter(e => Array.isArray(e) && now - e[1] < FELL.regrow), [id, f?.at ?? now, f?.yaw ?? 0, 1]].slice(-FELL.kept) }))) return;
    notice(`Cut up and stacked: ${n} × ${plainName(thing)} — in your bag, under To build.`);
    bar.fresh();
}
// A thing kicked (physics.js): from beside it, away from one — a ball high and far, a barrel rolling, a boulder hardly.
function kickBody(b) {
    const K = BODY_KINDS[b.kind], dx = b.at[0] - me.at[0], dz = b.at[2] - me.at[2], d = Math.hypot(dx, dz) || 1;
    if (d > K.r + 1.4) { me.doing = null; me.seatGoal = null; head([b.at[0] - dx / d * (K.r + 0.7), b.at[2] - dz / d * (K.r + 0.7)]); me.then = { run: () => kickBody(b) }; return; }
    me.yaw = Math.atan2(-dx, -dz); me.person.once?.('Throw');
    const v = b.kind === 'ball' ? 10 : b.kind === 'barrel' ? 5.5 : 1.6, up = b.kind === 'ball' ? 4 : 0.6;
    setTimeout(() => { b.mine = true; shove(b, [dx / d * v, dz / d * v], up); tellBody(b); heard.cue('kick'); draw(); }, 220);
}
// A LEAP (me.leap): from where one is to a place within reach — over a fence, up onto a bank, down off one — along an arc,
// the land not asked on the way. It is how a ladder is climbed too: a few straight legs of it, each with its own clip.
//   me.leap = { segs: [{ from, to, dur, arc, clip? }], i, t, done? }
const LEAP = { far: 5, up: 2.2 };   // (up two blocks: Mikko 30.11.2026 "voisi hypätä korkeammalle ehkä. jopa kaksi blokkia")
// Where a jump to [x, z] comes down: on the ground — or on top of what is built there (blocks.js), the highest of it one could jump up onto.
function landAt(x, z) {
    let top = null;
    for (const b of builtAll) { const x0 = b.x * BUILD.grid, z0 = b.z * BUILD.grid, w = b.size * BUILD.grid, t = b.y * BUILD.grid + w; if (x >= x0 && x < x0 + w && z >= z0 && z < z0 + w && t <= (me?.at[1] ?? 0) + LEAP.up + 0.01 && (top === null || t > top)) top = t; }
    const g = groundY(x, z);
    return top !== null && top > g + 0.05 ? { y: top, built: true } : { y: g, built: false };
}
function leapWhy(to) {
    const land0 = landAt(to[0], to[1]), y = land0.y, d = Math.hypot(to[0] - me.at[0], to[1] - me.at[2]), rise = y - me.at[1];
    if (rise > LEAP.up) return 'Too high to jump up onto.';
    if (d > LEAP.far + (rise < -1 ? 2 : 0)) return 'Too far to jump from here. Closer.';
    if (!land0.built && freeAt(to[0], to[1]) === null) return 'Nowhere to land there.';   // (on top of a block: it is what is landed on)
    // along the arc: nothing in the way of it — a wall, a shut door, a house (Mikko 30.11.2026: "pystyin hyppäämään oven läpi") — and down in a vault, no leaping a drop
    const arc = Math.max(0, rise) + 0.75 + d * 0.06, under = groundY(me.at[0], me.at[2]);
    for (let u = 0.08; u < 0.97; u += 0.04) {
        const x = me.at[0] + (to[0] - me.at[0]) * u, z = me.at[2] + (to[1] - me.at[2]) * u, yb = me.at[1] + (y - me.at[1]) * u + 4 * arc * u * (1 - u), g = groundY(x, z);
        if (g > yb - 0.05 || walk?.blocked(x, z, yb + 0.1) || walk?.blocked(x, z, yb + 1.2)) return 'Something is in the way of the jump.';
        if (vaultIn && g < Math.min(under, y) - 1) return 'Not over a drop like that.';
    }
    return null;
}
function leapTo(to, landY = null) {
    if (!me || me.leap) return false;
    const y = landY ?? landAt(to[0], to[1]).y, d = Math.hypot(to[0] - me.at[0], to[1] - me.at[2]), rise = y - me.at[1];
    if (landY === null) { const why = leapWhy(to); if (why) { notice(why); return false; } }
    me.perch = null; me.goal = null; me.route = null; me.doing = null; me.then = null; ringAt(null); showRoute();
    me.yaw = Math.atan2(-(to[0] - me.at[0]), -(to[1] - me.at[2]));
    me.leap = { segs: [{ from: [...me.at], to: [to[0], y, to[1]], dur: 0.42 + d * 0.07 + Math.max(0, -rise) * 0.05, arc: Math.max(0, rise) + 0.75 + d * 0.06 }], i: 0, t: 0 };
    return true;
}
function leapBody(seconds) {
    const L = me.leap, s = L.segs[L.i];
    L.t += seconds;
    const u = Math.min(1, L.t / s.dur), lift = s.arc ? 4 * s.arc * u * (1 - u) : 0;
    const at = [s.from[0] + (s.to[0] - s.from[0]) * u, s.from[1] + (s.to[1] - s.from[1]) * u + lift, s.from[2] + (s.to[2] - s.from[2]) * u];
    if (u >= 1) { L.i++; L.t = 0; if (L.i >= L.segs.length) { me.leap = null; L.done?.(); return { at: [...s.to], vy: 0, on: 'ground', held: false, strength: me.strength }; } }
    return { at, vy: s.arc ? (u < 0.5 ? 1 : -1) : 0, on: s.arc ? 'air' : 'ground', held: false, strength: me.strength };
}
// A WATCHTOWER (ruins.js tower): its ladder on its east side, its floor five metres up. Climbed, one stands up there —
// and sees: the chart filled in a long way round (chart.js reveal) — till one climbs down, or jumps.
const TOWER_FLOOR = 5.14, TOWER_SEES = 300;
function climbTower(site) {
    if (!me || me.leap) return;
    const foot = ruinWorld(site, [2.05, 0]);
    if (Math.hypot(me.at[0] - foot[0], me.at[2] - foot[1]) > 0.7) { me.doing = null; me.seatGoal = null; head(foot); me.then = { run: () => climbTower(site) }; return; }
    const rung = ruinWorld(site, [1.55, 0]), top = ruinWorld(site, [0.35, 0]), y0 = site.y, y1 = site.y + TOWER_FLOOR + 0.14, mid = ruinWorld(site, [0, 0]);
    me.yaw = Math.atan2(-(mid[0] - me.at[0]), -(mid[1] - me.at[2]));
    me.goal = null; me.route = null; me.doing = null; me.then = null; ringAt(null);
    me.leap = { segs: [
        { from: [...me.at], to: [rung[0], y0, rung[1]], dur: 0.35, arc: 0, clip: 'Walk' },
        { from: [rung[0], y0, rung[1]], to: [rung[0], y1 - 0.2, rung[1]], dur: 2.8, arc: 0, clip: 'Hang' },
        { from: [rung[0], y1 - 0.2, rung[1]], to: [top[0], y1, top[1]], dur: 0.55, arc: 0.35, clip: 'Jump' },
    ], i: 0, t: 0, done: () => perchOn(site, [top[0], y1, top[1]]) };
}
function perchOn(site, at) {
    me.perch = { site, at };
    const n = reveal(chart.bits, site.at[0], site.at[1], TOWER_SEES);
    if (n) chartDirty = true;
    notice(n ? `From up here the country lies open for a long way round — the map has filled in, ${Math.round(n * 400 / 10000)} hectares of it. The Lantern's hill, the woods, the roofs of other places.` : 'From up here the country lies open. Nothing you had not seen.');
}
function climbDown() {
    const P = me?.perch; if (!P || me.leap) return;
    const site = P.site, rung = ruinWorld(site, [1.55, 0]), foot = ruinWorld(site, [2.05, 0]), y0 = site.y, y1 = site.y + TOWER_FLOOR + 0.14;
    me.perch = null;
    me.leap = { segs: [
        { from: [...me.at], to: [rung[0], y1 - 0.2, rung[1]], dur: 0.5, arc: 0.2, clip: 'Jump' },
        { from: [rung[0], y1 - 0.2, rung[1]], to: [rung[0], y0, rung[1]], dur: 2.2, arc: 0, clip: 'Hang' },
        { from: [rung[0], y0, rung[1]], to: [foot[0], groundY(foot[0], foot[1]), foot[1]], dur: 0.35, arc: 0, clip: 'Walk' },
    ], i: 0, t: 0 };
}
function jumpDown() {
    const P = me?.perch; if (!P || me.leap) return;
    const out = ruinWorld(P.site, [0, -3.4]), y = groundY(out[0], out[1]);
    me.perch = null;
    me.leap = { segs: [{ from: [...me.at], to: [out[0], y, out[1]], dur: 0.95, arc: 0.6 }], i: 0, t: 0, done: () => notice('Down, and hard — your knees will remember that.') };
}
const perchRows = () => [['Climb down', climbDown, 'main'], ['Jump down', jumpDown]];
// The places that give something (wild.js): gathered from beside them (from the menu: openMenu).
const NEAR_WILD = 16, REACH_WILD = 3.2;
function lookAt(w) {
    if (!me) return;
    if (Math.hypot(me.at[0] - w.at[0], me.at[2] - w.at[1]) > REACH_WILD) {   // not beside it: one walks up, stopping a step short, and looks when there
        const dx = me.at[0] - w.at[0], dz = me.at[2] - w.at[1], far = Math.hypot(dx, dz), to = [w.at[0] + dx / far * 1.8, w.at[1] + dz / far * 1.8];
        me.doing = null; me.seatGoal = null; head(to); me.then = w; draw();
        return;
    }
    who.gather(w);
}
setInterval(() => { if (!document.hidden) draw(); }, 400);   // they go on with their day when nobody else moves: looked in on now and then
const mail = mailbox({ registry, plots, scene, panel: $('mail'), notice, redraw: () => draw(), parcel: (owner, name) => who.giveTo({ id: owner, name }), letter: { waits: () => !!homeTold?.letter(), read: () => homeTold.readLetter() } });
let letterWaits = false;   // (the island's own story has a letter for one: said on the house's plate)
// The plots a house may be built on: the village's — and the homesteads (claims.js), one's own to build on, everyone's
// for their houses to stand on. On a homestead a house stands where the ground is: its floor on the highest ground
// under it, a footing down to the lowest.
const homesteadPlots = () => claimsNow().map(c => ({ id: 'claim:' + c.owner, outline: [[c.rect.x0, c.rect.z0], [c.rect.x1, c.rect.z0], [c.rect.x1, c.rect.z1], [c.rect.x0, c.rect.z1]], homestead: true, own: c.owner === reg?.me, ...(ISLE ? { centred: true } : {}) }));
function standOf(outline) {
    const xs = outline.map(p => p[0]), zs = outline.map(p => p[1]);
    let hi = -Infinity, lo = Infinity;
    for (let x = Math.floor(Math.min(...xs)); x < Math.max(...xs); x++) for (let z = Math.floor(Math.min(...zs)); z < Math.max(...zs); z++) { const h = groundY(x + 0.5, z + 0.5); hi = Math.max(hi, h); lo = Math.min(lo, h); }
    if (!Number.isFinite(hi)) return { base: 0, foot: 0 };
    return { base: Math.round(hi * 10) / 10, foot: Math.round((hi - lo) * 10) / 10 };
}
// Two houses one may have (Mikko 30.11.2026: "eikai kylä talo nyt lähtenyt?"): one in the village, on a plot — and one on
// one's homestead. Each its own builder (build.js), kept under its own key; `builder` is the two of them as one: what is
// being drawn is whichever is drawing, what is done is done to it.
// WHAT A HOUSE COSTS (Mikko 30.11.2026: "ehkä toisen talon rakentaminen vaatii puuta" — "kyläänhän piti olla aina
// mahdollista rakentaa"): a house in the village stands for nothing, always; one out on a homestead is built of what
// one brings — timber for its walls (by how big it is, and how many floors) and stone for its footing, carried there.
// A house changed, or moved, costs nothing more.
const HOUSE_COST = (house) => { const o = house.outline; let a = 0; for (let i = 0, j = o.length - 1; i < o.length; j = i++) a += (o[j][0] + o[i][0]) * (o[j][1] - o[i][1]); const area = Math.abs(a) / 2, floors = house.height > 4 ? 2 : 1; return { wood: Math.ceil(area * floors * 0.4), stone: Math.ceil(area / 10) }; };
const WOODS = ['wood', 'pine', 'oak', 'blackwood'];
function houseFee(house, other) {   // → { things: what it takes from the bag } | { why }
    if (!other()) return { things: {} };
    const c = HOUSE_COST(house), things = {};
    let left = c.wood;
    for (const id of WOODS) { const k = Math.min(left, who.count(id)); if (k > 0) { things[id] = -k; left -= k; } }
    const stone = who.count('rubble');
    if (left > 0 || stone < c.stone) return { why: `A house out here is built of what you bring: ${c.wood} wood and ${c.stone} stone. You have ${c.wood - left} wood and ${stone} stone. Fell trees and cut them up; dig stone out of a bank.` };
    things.rubble = -c.stone;
    return { things, cost: c };
}
const payFor = (other) => async (house) => {
    const fee = houseFee(house, other);
    if (fee.why) { notice(fee.why); return false; }   // (refused: the house stays drawn, to be built when there is enough)
    if (!Object.keys(fee.things).length) return true;
    if (!(await who.stow(fee.things))) return false;
    notice(`Built of ${fee.cost.wood} wood and ${fee.cost.stone} stone.`);
    return true;
};
const houseArgs = (more) => ({ net, standOf, scene, registry, dressed: () => { mail.dress([...(villageBuilder?.standing() ?? []), ...(steadBuilder?.standing() ?? [])].filter(s => !isle.isResident(s.owner))); relight(); }, layer: $('build'), linkInput: $('build-link'), notice, groundAt, ...more,
    focus: (plot) => {   // the view brought to a plot: looking at the middle of it from where it was looked from, near enough to draw on
        const c = plot.outline.reduce((s, p) => [s[0] + p[0] / plot.outline.length, s[1] + p[1] / plot.outline.length], [0, 0]), from = above.position.clone().sub(controls.target).setLength(42);
        controls.target.set(c[0], plot.homestead ? groundY(c[0], c[1]) : 0, c[1]);
        above.position.copy(controls.target).add(from);
        controls.update();
    },
    project,
    changed: (final) => { showHouses(); if (final) { showGarden(); restand(); } draw(); } });
let villageBuilder = null, steadBuilder = null;
villageBuilder = houseBuilder(houseArgs({ plots, key: 'house', button: ISLE ? document.createElement('button') : $('house') }));
steadBuilder = houseBuilder(houseArgs({ ...(ISLE ? { registry: registry.then(r => Object.create(r, { people: { value: () => new Map([...residentsNow(r).map(([id, name, data]) => [id, { name, data }]), ...r.people()]) } })) } : {}), pay: payFor(() => !ISLE), plots: () => homesteadPlots(), key: 'homestead', button: ISLE ? $('house') : document.createElement('button') }));   // (on the island it is one's only house, and it costs nothing)
const builder = {
    get ready() { return villageBuilder.ready; },
    drawing: () => (steadBuilder.mode() ? steadBuilder : villageBuilder),
    mode: () => villageBuilder.mode() ?? steadBuilder.mode(),
    mine: () => villageBuilder.mine(), stead: () => steadBuilder.mine(),
    draft: () => builder.drawing().draft(), standing: () => [...villageBuilder.standing(), ...steadBuilder.standing()],
    choose: () => villageBuilder.choose(), start: (id) => villageBuilder.start(id), startStead: () => steadBuilder.start(steadBuilder.mine() ? undefined : 'claim:' + reg?.me),
    done: () => builder.drawing().done(), cancel: () => builder.drawing().cancel(), remove: () => builder.drawing().remove(),
    floors: (n) => builder.drawing().floors(n), relook: () => builder.drawing().relook(), turnDoor: () => builder.drawing().turnDoor(), link: (t) => builder.drawing().link(t),
    free: () => [...villageBuilder.free(), ...steadBuilder.free()], plotOf: (id) => villageBuilder.plotOf(id) ?? steadBuilder.plotOf(id),
    move: (i, to) => builder.drawing().move(i, to), insert: (i) => builder.drawing().insert(i), theirs: () => [...villageBuilder.theirs(), ...steadBuilder.theirs()],
    update: () => { villageBuilder.update(); steadBuilder.update(); },
};
// FREE PLOTS, SIGNED (Mikko 1.12.2026: "kylässä joku selkeä käyttis että voi sen oman talon tajuta rakentaa"): every
// plot along the lane that nobody has built on has a little board by its gate — FREE PLOT — so that the houses that
// stand there are seen for what they are: the village's, waiting. Pointed at, it offers to build one's own house on
// that plot. Shown to one who has no house in the village yet; once one has, they come down.
const SIGN_LOOK = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#d9b47a'; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = '#6b4a2a'; g.lineWidth = 10; g.strokeRect(5, 5, 246, 118);
    g.fillStyle = '#e0a93a'; g.fillRect(14, 14, 228, 10);
    g.fillStyle = '#3a2614'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 34px Georgia, serif'; g.fillText('FREE PLOT', 128, 60);
    g.font = 'italic 19px Georgia, serif'; g.fillText('build your house here', 128, 98);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const wood = new THREE.MeshLambertMaterial({ color: 0x6b4a2a }), face = new THREE.MeshLambertMaterial({ map });
    return { wood, board: [wood, wood, wood, wood, face, face] };
})();
const SIGN_MOST = 80;
const signPosts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 1.3, 0.11).translate(0, 0.65, 0), SIGN_LOOK.wood, SIGN_MOST);
const signBoards = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 0.7, 0.06).translate(0, 1.62, 0), SIGN_LOOK.board, SIGN_MOST);
for (const m of [signPosts, signBoards]) { m.count = 0; m.castShadow = true; m.frustumCulled = false; scene.add(m); }
let plotSigns = [], plotSignsKey = '', plotSignsReady = false;   // [{ plot, at: [x, y, z], yaw }] — (not before whose house is whose is read: no sign up for a moment over one's own)
function showPlotSigns() {
    const want = plotSignsReady && !vaultIn && !!villageBuilder && !builder.mine() && builder.mode() !== 'edit';
    const free = want ? villageBuilder.free() : [];
    const key = free.join('|');
    if (key === plotSignsKey) return;
    plotSignsKey = key;
    plotSigns = [];
    for (const id of free) {
        const plot = plots.find(p => p.id === id);
        if (!plot || plotSigns.length >= SIGN_MOST) continue;
        const o = plot.outline, [a, b] = o, c = o.reduce((s, p) => [s[0] + p[0] / o.length, s[1] + p[1] / o.length], [0, 0]);
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
        let n = [-u[1], u[0]]; if ((c[0] - a[0]) * n[0] + (c[1] - a[1]) * n[1] < 0) n = [-n[0], -n[1]];   // (in: toward its middle)
        const g = plot.gate ?? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], x = g[0] + u[0] * 1.5 + n[0] * 0.9, z = g[1] + u[1] * 1.5 + n[1] * 0.9;
        plotSigns.push({ plot, at: [x, groundY(x, z), z], yaw: Math.atan2(u[0], u[1]) });   // (its faces along the lane, both ways: read by whoever comes up it, from either end)
    }
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
    plotSigns.forEach((s, i) => { m.compose(new THREE.Vector3(...s.at), q.setFromAxisAngle(up, s.yaw), one); signPosts.setMatrixAt(i, m); signBoards.setMatrixAt(i, m); });
    for (const k of [signPosts, signBoards]) { k.count = plotSigns.length; k.instanceMatrix.needsUpdate = true; }
    draw();
}
{ const ready = () => { plotSignsReady = true; plotSignsKey = '-'; showPlotSigns(); }; builder.ready.then(ready, ready); }
// One's house begun on a plot of the village (a sign's, a plot right-clicked): or moved there, if one has one.
function buildOnPlot(plot) {
    if (!builder.start(plot.id)) { notice('Not on that plot.'); return; }
    notice(builder.mine() ? 'Your house, on this plot — the same look. Done keeps it here; what stood in it waits in your bag.' : 'Your house, on this plot. Drag its corners to shape it, choose its floors and look — then Done.');
}
// The free plots shown all at once (the house button, the dock's Home with no home yet).
function chooseHouse() {
    if (builder.mode()) return;
    if (ISLE) { if (!myClaim()) siteHouse(); else builder.startStead(); return; }
    builder.choose();
    notice('The gold lines are the free plots along the lane — each has a FREE PLOT sign by its gate. Pick one: Build here, then draw your house on it.');
}
// Who is here: each tells the others whose house theirs is, so that its windows are lit for them too.
const here = new Map();   // peer → owner
let myself = null, litNow = '';
atHome = () => new Set(builder.standing().filter(s => s.id != null && (s.own || [...here.values()].includes(s.owner) || (isle.isResident(s.owner) && (h => h >= 17 && h < 23.5)(skyNow().hour)))).map(s => s.id));
function relight() { const now = [...atHome()].sort().join(); if (now === litNow) return; litNow = now; showHouses(); draw(); }
registry.then((r) => { const mineNow = r.me ? r.people().get(r.me)?.data : null; if (mineNow?.house?.plot && String(mineNow.house.plot).startsWith('claim:') && !mineNow.homestead) r.set({ homestead: mineNow.house, house: null })?.catch?.(() => {}); });   // (a homestead's house first kept as one's house: it is the homestead's)
registry.then((r) => { myself = r.me; if (myself) room.send({ t: 'here', owner: myself }); });
room.on(({ kind, from, data }) => {
    if (kind === 'join') { if (myself) room.send({ t: 'here', owner: myself }); return; }
    if (kind === 'leave') { if (here.delete(from.peer)) relight(); return; }
    if (data?.t === 'here' && typeof data.owner === 'string') { here.set(from.peer, data.owner); relight(); }
});
$('house').addEventListener('click', (e) => { if (siting) endSiting(); else if (builder.mode()) builder.cancel(); else if (ISLE && builder.stead()) showMenu('Your place', homesteadRows(), e); else chooseHouse(); });
for (const b of document.querySelectorAll('[data-floors]')) b.addEventListener('click', () => builder.floors(Number(b.dataset.floors)));
$('relook').addEventListener('click', () => builder.relook());
$('build-door').addEventListener('click', () => builder.turnDoor());
$('build-done').addEventListener('click', () => builder.done());
$('build-cancel').addEventListener('click', () => builder.cancel());
$('build-remove').addEventListener('click', () => builder.remove());
// The way round what is in the way (route.js): where one can stand, and how high — not in a wall, a house, the water.
// (Down in a vault: its walls are ground too high to climb, a metre at a time — so a place is free only where one's whole
// body is clear of them: through a gap a metre wide, by its middle; and not along the lip of a chasm.)
const vaultFree = (x, z) => { const y = groundY(x, z); for (const [a, b] of [[0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]]) if (Math.abs(groundY(x + a, z + b) - y) > 1.05) return null; return y; };
// (a cell with a hollow one can stand in — a doorway, a tunnel: walked through at its floor, not over the top of what is over it)
// Where a beast sets its foot (animals.js free): not in what stands in the way, not in the water — out of it, if it is in it — and not over a drop.
const dryAt = (x, z, from = null) => {
    if (freeAt(x, z) === null) return false;
    const dry = shoreFar(x, z);
    if (dry < 0.9 && !(ISLE && deckAt(x, z) > 0) && !(from && dry > shoreFar(from[0], from[1]))) return false;
    const dx = from ? x - from[0] : 0, dz = from ? z - from[1] : 0, d = Math.hypot(dx, dz);
    return d < 1e-5 || Math.abs(groundY(x + dx / d * 0.9, z + dz / d * 0.9) - groundY(x, z)) < 1.15;
};
const freeAt = (x, z) => { if (vaultIn) return vaultFree(x, z); if (net.zoneAt(x, z)?.kind === 'water') return null; const cave = land.cavesAt(x, z)[0]; const y = cave ? Math.min(cave[0], groundY(x, z)) : groundY(x, z); return walk && walk.blocked(x, z, y + 0.05) ? null : y; };
// A bend of the way is cut short only where the straight line on to the next one is open: round a door post one walks
// the whole bend, or one is caught on the post.
const clearTo = (a, b) => { const far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, reach = Math.min(far, 2.5), n = Math.ceil(reach / 0.2); for (let s = 1; s <= n; s++) { const u = reach * s / n / far; if (freeAt(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u) === null) return false; } return true; };
// …and into a house, or out of one, by its door: to the step before it, over the threshold, and on.
function wayTo(from, to) {
    const A = homeAt(from[0], from[1]), B = homeAt(to[0], to[1]), find = (a, b) => routeOf(a, b, { free: freeAt, most: 60000 });
    if (A === B) return find(from, to);
    const doorOf = (home, by) => home.plan.doors.reduce((best, d) => Math.hypot(d.at[0] - by[0], d.at[1] - by[1]) < Math.hypot(best.at[0] - by[0], best.at[1] - by[1]) ? d : best);
    const out = [from];
    let at = from;
    const leg = (next) => { const r = find(at, next); if (!r) return false; out.push(...r.slice(1)); at = next; return true; };
    if (A) { const d = doorOf(A, to); if (!leg(d.inAt)) return null; out.push(d.outAt); at = d.outAt; }
    if (B) { const d = doorOf(B, at); if (!leg(d.outAt)) return null; out.push(d.inAt); at = d.inAt; }
    return leg(to) ? out : null;
}
function head(to, { hurry = false } = {}) {
    const route = wayTo([me.at[0], me.at[2]], to);
    me.route = route ? route.slice(1) : [to];   // (no way found: straight at it, as before)
    me.goal = me.route[0]; me.stuck = 0; me.hurry = hurry; me.onTop = false;
    ringAt(to); showRoute();
}
const ROUTE = { wide: 0.07, dash: 0.42, gap: 0.26 };
const routeGoing = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x4de2ff, transparent: true, opacity: 0.85, depthWrite: false }));
routeGoing.renderOrder = 4; routeGoing.frustumCulled = false; scene.add(routeGoing);
function dashes(mesh, pts) {
    const pos = [];
    if (pts && pts.length > 1) {
        let gone = 0;
        for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1], b = pts[i], long = Math.hypot(b[0] - a[0], b[1] - a[1]); if (long < 1e-4) continue;
            const u = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], n = [-u[1] * ROUTE.wide, u[0] * ROUTE.wide];
            for (let d = 0; d < long;) {
                const inDash = gone % (ROUTE.dash + ROUTE.gap), left = inDash < ROUTE.dash ? ROUTE.dash - inDash : ROUTE.dash + ROUTE.gap - inDash, run = Math.max(0.01, Math.min(left, long - d));   // (never less than a centimetre: it always gets on)
                if (inDash < ROUTE.dash) {
                    const p = [a[0] + u[0] * d, a[1] + u[1] * d], q = [a[0] + u[0] * (d + run), a[1] + u[1] * (d + run)], yp = groundY(p[0], p[1]) + 0.06, yq = groundY(q[0], q[1]) + 0.06;
                    pos.push(p[0] + n[0], yp, p[1] + n[1], q[0] + n[0], yq, q[1] + n[1], q[0] - n[0], yq, q[1] - n[1], p[0] + n[0], yp, p[1] + n[1], q[0] - n[0], yq, q[1] - n[1], p[0] - n[0], yp, p[1] - n[1]);
                }
                d += run; gone += run;
            }
        }
    }
    mesh.geometry.dispose();
    mesh.geometry = new THREE.BufferGeometry();
    mesh.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    mesh.visible = pos.length > 0;
}
let routeShown = 0;
function showRoute() { routeGoing.visible = false; routeShown = performance.now(); if (!me?.route?.length) beads.count = 0; draw(); }
// THE WAY, as it is shown (Mikko 30.11.2026: "pitäisi saada myös path hienommaksi"): beads of light along it, drifting
// on toward where one is going — faint at one's feet, brighter ahead — and at its end a ring that breathes.
const BEADS = 220, BEAD_GAP = 0.5, BEAD_C = new THREE.Color(0x4de2ff), BEAD_DIM = new THREE.Color(0x1b4f5c), bead = new THREE.Object3D();
const beads = new THREE.InstancedMesh(new THREE.CircleGeometry(0.09, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false, toneMapped: false }), BEADS);   // (over the grass, not lost in it)
beads.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(BEADS * 3), 3);
beads.count = 0; beads.frustumCulled = false; beads.renderOrder = 4; scene.add(beads);
const wayY = (x, z) => (freeAt(x, z) ?? groundY(x, z)) + 0.05;   // (through a doorway: on its floor, not over its lintel)
function routeFrame(now) {
    const pts = me?.route?.length ? [[me.at[0], me.at[2]], ...me.route] : null;
    let n = 0;
    if (pts) {
        const lens = []; let total = 0;
        for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(l); total += l; }
        let seg = 0, before = 0;
        for (let s = (now / 1000 * 1.2) % BEAD_GAP + 0.25; s < total && n < BEADS; s += BEAD_GAP) {
            while (seg < lens.length - 1 && s > before + lens[seg]) { before += lens[seg]; seg++; }
            if (s < 0.7) continue;   // (not over one's own feet)
            const u = lens[seg] ? (s - before) / lens[seg] : 0, a = pts[seg], b = pts[seg + 1], x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, far = s / total;
            bead.position.set(x, wayY(x, z), z); bead.scale.setScalar(0.75 + 0.55 * far); bead.updateMatrix(); beads.setMatrixAt(n, bead.matrix);
            beads.setColorAt(n, BEAD_C.clone().lerp(BEAD_DIM, 1 - Math.min(1, s / 1.4) * (0.4 + 0.6 * far)));
            n++;
        }
    }
    beads.count = n; beads.instanceMatrix.needsUpdate = true; if (beads.instanceColor) beads.instanceColor.needsUpdate = true;
    if (ring.visible && me?.route) { const w = ring.userData.wide ?? 1, k = Math.sin(now / 1000 * 4); ring.scale.setScalar(w * (1 + 0.07 * k)); ring.material.opacity = 0.75 + 0.2 * k; }
    if (!menuOpen()) { aimMark.visible = false; arcDots.visible = false; if (buildNow?.tool !== 'land' && !siting) claimGhost.visible = false; }
}
// Where a click of the right button on the ground points (Mikko: "oikea nappi pitäisi näyttää joku tähtäin"): a mark
// there while its list is open — and, from one to it, the arc one would jump along (cyan: it can be; red: it cannot).
const AIM_C = new THREE.MeshBasicMaterial({ color: 0x4de2ff, transparent: true, opacity: 0.95, depthTest: false, toneMapped: false });
const aimMark = new THREE.Group();
{ const r = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.32, 32).rotateX(-Math.PI / 2), AIM_C); aimMark.add(r); for (let k = 0; k < 4; k++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.01, 0.045), AIM_C); const a = k * Math.PI / 2; bar.position.set(Math.cos(a) * 0.48, 0, Math.sin(a) * 0.48); bar.rotation.y = -a; aimMark.add(bar); } const dot = new THREE.Mesh(new THREE.CircleGeometry(0.045, 10).rotateX(-Math.PI / 2), AIM_C); aimMark.add(dot); }
aimMark.traverse(o => { o.renderOrder = 13; }); aimMark.visible = false; scene.add(aimMark);
const ARC_N = 28, arcDots = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, toneMapped: false }), ARC_N);
arcDots.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(ARC_N * 3), 3);
arcDots.renderOrder = 13; arcDots.frustumCulled = false; arcDots.visible = false; scene.add(arcDots);
function showAim(to) {
    if (!to || !me) { aimMark.visible = arcDots.visible = false; return null; }
    const y = landAt(to[0], to[1]).y;
    aimMark.position.set(to[0], y + 0.04, to[1]); aimMark.visible = true;
    const why = leapWhy(to), d = Math.hypot(to[0] - me.at[0], to[1] - me.at[2]), rise = y - me.at[1], arc = Math.max(0, rise) + 0.75 + d * 0.06, c = new THREE.Color(why ? 0xff6b6b : 0x4de2ff);
    for (let i = 0; i < ARC_N; i++) {
        const u = (i + 1) / (ARC_N + 1);
        bead.position.set(me.at[0] + (to[0] - me.at[0]) * u, me.at[1] + 0.1 + (y - me.at[1]) * u + 4 * arc * u * (1 - u), me.at[2] + (to[1] - me.at[2]) * u); bead.scale.setScalar(1); bead.updateMatrix();
        arcDots.setMatrixAt(i, bead.matrix); arcDots.setColorAt(i, c);
    }
    arcDots.instanceMatrix.needsUpdate = true; arcDots.instanceColor.needsUpdate = true; arcDots.visible = true;
    AIM_C.color.set(why ? 0xff6b6b : 0x4de2ff);
    draw();
    return why;
}
function ringAt(at, wide = 1) { ring.visible = !!at; if (at) { ring.position.set(at[0], groundY(at[0], at[1]) + 0.06, at[1]); ring.scale.setScalar(wide); ring.userData.wide = wide; ring.material.opacity = 0.9; } draw(); }

// What people have put on the map themselves (placing.js): everyone's pieces drawn, and gone round. One's own are put
// down from the bag — the piece follows the pointer over the ground, on the grid, lit by whether it may go there; a
// click sets it down, R turns it, Escape ends it — and taken back up from beside them.
const placedGroup = new THREE.Group();
scene.add(placedGroup);
let reg = null, placedKey = '[]', placingNow = null, putting = false;   // placingNow: { id, q, ghost, at, why }
const myPieces = () => (reg?.me ? placing.soundPlaced(reg.people().get(reg.me)?.data.placed) : []);
// The fires (fires.js): each burning or not by everyone's lightings of it — its flames, its embers' glow and the light
// it lays round it shown or not — and whether one stands in the light of one that burns (the Hollow keep off).
const everyonesLit = () => (reg ? [...reg.people().values()].map(p => p.data.lit) : []);
const myLit = () => (reg?.me ? reg.people().get(reg.me)?.data.lit : []);
const fireUntil = (piece) => litUntil(placing.spotOf(piece), everyonesLit());
let byFire = false, firesLooked = 0;
// A fire lights what is round it as light does (Mikko: "valo tietty voi olla luonnollinen valo"): a real light at each
// of the few burning nearest the eye — the ground, the grass, whoever sits by it lit by it, each as it faces — and not
// a pool painted on the ground. (lamps.js: never a light of one's own.)
const FIRE_LIGHTS = 4, FIRE_GLOW = 7, fireLights = Array.from({ length: FIRE_LIGHTS }, (_, i) => { const light = lamp(0xff9a4c, 0, 14, 1.4); scene.add(light); return { light, on: false, seed: i * 1.7 }; });
function fireLightsFrame(now) {   // each frame: the lights of the fires, flickering a little — the light, not a blur of it
    for (const f of fireLights) {
        const t = now / 1000 + f.seed, want = f.on && f.still ? (f.power ?? 10) : f.on ? FIRE_GLOW * (0.86 + 0.08 * Math.sin(t * 7.3) + 0.06 * Math.sin(t * 13.1 + 1.2)) : 0;
        f.light.intensity = want;
    }
}
function lightFires() {
    if (vaultIn) { let lamps = vaultIn.view.lampsNow(vaultIn.s); if (vaultIn.deep && me) { const d = (l) => (l[0] - me.at[0]) ** 2 + (l[2] - me.at[2]) ** 2; lamps = lamps.sort((a, b) => d(a) - d(b)); } fireLights.forEach((f, i) => { const l = lamps[i]; f.on = !!l; f.still = true; f.power = l?.[4] ?? null; if (l) { f.light.position.set(l[0], l[1], l[2]); f.light.color.setHex(l[3] ?? 0x8ff3ff); } }); byFire = false; return; }
    for (const f of fireLights) { f.still = false; f.power = null; f.light.color.setHex(0xff9a4c); }
    const lit = everyonesLit(), now = Date.now(), burning = [];
    for (const g of placedGroup.children) {
        if (!g.userData.spot) continue;
        const on = litUntil(g.userData.spot, lit, now) > now, parts = g.userData.parts ?? {};
        for (const k of ['fire', 'glow']) if (parts[k]) parts[k].visible = on;
        if (parts.pool) parts.pool.visible = false;   // (lit by its light now: fireLights)
        if (on) burning.push(g);
    }
    for (const [x, z] of meadowFire.burning) {   // (a few points of the grass burning, apart from each other, as fires of their own)
        if (burning.length >= FIRE_LIGHTS * 3) break;
        if (burning.every(g => Math.hypot(g.position.x - x, g.position.z - z) > 6)) burning.push({ position: new THREE.Vector3(x + 0.5, eco.groundAt(x + 0.5, z + 0.5), z + 0.5) });
    }
    const c = me ? { x: me.at[0], z: me.at[2] } : { x: controls.target.x, z: controls.target.z };
    burning.sort((a, b) => Math.hypot(a.position.x - c.x, a.position.z - c.z) - Math.hypot(b.position.x - c.x, b.position.z - c.z));
    fireLights.forEach((f, i) => { const g = burning[i]; f.on = !!g; if (g) f.light.position.set(g.position.x, g.position.y + 0.55, g.position.z); });
    byFire = !!me && placedAll.some(a => a.piece[0] === 'firering' && Math.hypot(a.piece[1] - me.at[0], a.piece[2] - me.at[2]) < FIRE.safe && litUntil(placing.spotOf(a.piece), lit, now) > now);
}
async function lightFire(t) {
    const s = who.sheet(), until = fireUntil(t.piece), why = s ? whyNotLight(s, until) : 'First: who are you?';
    if (why) { notice(why); return; }
    const fuel = fuelOf(s);
    if (!await who.put(fuel, -1, { lit: lighting(myLit(), placing.spotOf(t.piece)) })) return;
    acting('make', quickly('Craft', QUICK.put)); heard.cue('fire_light');
    lightFires(); draw();
    notice(`It catches. ${THINGS[fuel].name.replace(/^An? /, '').replace(/^./, c => c.toUpperCase())} on it, and it will burn through the evening.`);
}
// Camp made by a fire that burns: a rest as in a bed, for a share of one's own (sheet.js rest), sitting by it, facing it.
async function campAt(t) {
    if (fight?.on()) return;
    if (!(fireUntil(t.piece) > Date.now())) { notice('Light it first. Nobody sleeps well by cold ashes.'); return; }
    const hayBed = who.count('hay') >= FIRE.bedOf;   // (a bed of hay laid by the fire, if one carries it: nearly as good as a bed)
    if (hayBed && !await who.put('hay', -FIRE.bedOf)) return;
    if (!await who.rest(hayBed ? FIRE.hayBed : FIRE.camp)) return;
    heard.cue('sleep');
    const dx = me.at[0] - t.piece[1], dz = me.at[2] - t.piece[2], d = Math.hypot(dx, dz) || 1, spot = [t.piece[1] + dx / d * 1.1, t.piece[2] + dz / d * 1.1];
    me.goal = null; me.seatGoal = null; me.then = null; ringAt(null);
    me.doing = { clip: clipOr('Sit', 'Idle'), spot, yaw: Math.atan2(spot[0] - t.piece[1], spot[1] - t.piece[2]), rest: true };
    $('dark').classList.add('on'); setTimeout(() => $('dark').classList.remove('on'), 1500);
    notice(hayBed ? `You lay a bed of hay by the fire. Rest here counts for ${Math.round(FIRE.hayBed * 100)} % of what your own bed would give — and nothing comes into its light.` : `You make camp by the fire. Rest here counts for ${Math.round(FIRE.camp * 100)} % of what your own bed would give (a bed of hay would make it ${Math.round(FIRE.hayBed * 100)} %) — and nothing comes into its light.`);
    draw();
}
// ---- the vaults (vault.js, vaultview.js): their stairs in the country; going down into one, and what is done there
// ---- light physics (physics.js, physicsview.js): loose things in the country — boulders on the hillsides, barrels
// at the ruins, a ball or two on the green — that roll, bounce and are walked into; the same everywhere, put where
// they are by the land alone. Kicked by one, the others are told how it went (room: 'body'), and it goes so for them too.
const physicsWorld = { ground: (x, z) => groundY(x, z), wall: (x, z, y) => (!vaultIn && !!walk?.blocked(x, z, y)) || groundY(x, z) > y + 0.5 };
const bodies = (() => {
    const out = [], h = (n, k) => { let v = Math.imul(n + 1, 2654435761) ^ Math.imul(k + 7, 40503); v = Math.imul(v ^ (v >>> 15), 2246822519); return ((v ^ (v >>> 13)) >>> 0) / 4294967296; };
    const grass = (x, z) => lush.grassAt(x, z) && lush.grassAt(x + 1, z) && lush.grassAt(x - 1, z) && lush.grassAt(x, z + 1) && lush.grassAt(x, z - 1);
    const steep = (x, z) => Math.hypot(eco.groundAt(x + 1, z) - eco.groundAt(x - 1, z), eco.groundAt(x, z + 1) - eco.groundAt(x, z - 1)) / 2;
    // boulders: where a hillside is steep enough for one to have rolled and stopped, apart from each other
    for (let k = 0; k < 900 && out.filter(b => b.kind === 'boulder').length < 14; k++) {
        const x = -140 + h(k, 1) * 280, z = -95 + h(k, 2) * 190, s = steep(x, z);
        if (s < 0.12 || s > 0.55 || !grass(x, z) || out.some(b => Math.hypot(b.at[0] - x, b.at[2] - z) < 14) || underBoulder(boulders, x, z, 1.2)) continue;
        out.push(bodyOf('boulder.' + k, 'boulder', [x, eco.groundAt(x, z), z]));
    }
    // barrels: one at each of the ruins near the village, left by whoever went through it last
    ruins.sites.slice().sort((a, b) => Math.hypot(...a.at) - Math.hypot(...b.at)).slice(0, 12).forEach((s, i) => {
        const a = h(i, 5) * 6.283, d = 3 + h(i, 6) * 2, x = s.at[0] + Math.cos(a) * d, z = s.at[1] + Math.sin(a) * d;
        out.push(bodyOf('barrel.' + i, 'barrel', [x, eco.groundAt(x, z), z]));
    });
    // two balls on the grass by the pond
    if (ISLE) { const [x, z] = [isle.ARRIVE[0] + 7, isle.ARRIVE[1] - 10]; out.push(bodyOf('ball.0', 'ball', [x, eco.groundAt(x, z), z])); }   // (one on the beach)
    else for (const [i, a] of [[0, 2.2], [1, 2.9]]) { const x = POND.at[0] + Math.cos(a) * (POND.rx + 4), z = POND.at[1] + Math.sin(a) * (POND.rz + 4); out.push(bodyOf('ball.' + i, 'ball', [x, eco.groundAt(x, z), z])); }
    return out;
})();
// One thing carried (a ball, a barrel: not a boulder), held before one; thrown the way one looks — or where one
// clicked, from above — or put down. What one moved is kept where it comes to rest (the register: bodies), and the
// latest of everyone's word on each is where it is for all.
const LIFTED = new Set(['ball', 'barrel']), THROW = { ball: 12, barrel: 5.5 };
let carried = null, bodiesSaving = 0;
const bodiesWord = () => latestBodies(reg ? [...reg.people().values()].map(p => p.data.bodies) : []);
function placeBodies() {   // where everyone last left each: there, if that is newer than what one has
    for (const [id, x, y, z, at] of bodiesWord().values()) {
        const b = bodyById.get(id);
        if (!b || b === carried || !b.still || (b.savedAt ?? 0) >= at) continue;
        b.at = [x, y, z]; b.savedAt = at;
    }
    bodiesDrawn?.sync(bodies);
}
function keepBodies() {   // what one moved, now at rest: kept
    clearTimeout(bodiesSaving);
    bodiesSaving = setTimeout(() => {
        if (!reg?.me) return;
        let mine = reg.people().get(reg.me)?.data.bodies ?? [];
        const now = Date.now();
        for (const b of bodies) if (b.mine && b.still && b !== carried) { mine = leftAt(mine, b, now); b.savedAt = now; b.mine = false; }
        reg.set({ bodies: mine })?.catch?.(() => {});
    }, 1200);
}
function liftBody(b) {
    if (carried || !LIFTED.has(b.kind)) return;
    carried = b; b.still = true; b.v = [0, 0, 0]; b.mine = true; bar.fresh();
    notice(b.kind === 'ball' ? 'A ball in your hands. Click to throw it — or put it away (below) to set it down.' : 'A barrel in your arms, and heavy. Click to throw it, if you can call it that.');
}
function throwBody(dir) {
    const b = carried;
    if (!b) return;
    carried = null;
    const v = THROW[b.kind], up = b.kind === 'ball' ? 3 : 2;
    b.at = [b.at[0] + dir[0] * 0.3, b.at[1], b.at[2] + dir[2] * 0.3];
    b.v = [dir[0] * v, dir[1] * v + up, dir[2] * v]; b.still = false; b.calm = 0; b.mine = true;
    me.person.once('Throw'); room.send({ t: 'do', name: 'Throw' });
    tellBody(b); bar.fresh(); draw();
}
function putBodyDown() { const b = carried; if (!b) return; carried = null; b.still = false; b.calm = 0; b.v = [0, 0, 0]; tellBody(b); }
const bodiesDrawn = physicsView(scene);
bodiesDrawn.sync(bodies);
const bodyById = new Map(bodies.map(b => [b.id, b]));
const bodyTold = new Map();   // (a kick told the others no oftener than so often)
function tellBody(b) { const t = performance.now(); if (t - (bodyTold.get(b.id) ?? 0) < 120) return; bodyTold.set(b.id, t); room.send({ t: 'body', id: b.id, at: b.at.map(v => Math.round(v * 100) / 100), v: b.v.map(v => Math.round(v * 100) / 100) }); }
room.on(({ data }) => {
    if (data?.t !== 'body') return;
    const b = bodyById.get(data.id);
    if (!b || !Array.isArray(data.at) || !Array.isArray(data.v) || ![...data.at, ...data.v].every(Number.isFinite)) return;
    b.at = data.at.slice(0, 3); b.v = data.v.slice(0, 3); b.still = false; b.calm = 0;
    draw();
});
// Each frame: one walking into a thing moves it (and does not go through it); what moves is moved on; what strikes
// hard is heard; a boulder rolling into one of the Hollow knocks it down.
function physicsFrame(seconds) {
    fellFrame(seconds);
    forageFrame();
    crittersFrame(seconds);
    eggsList = eggsFrame();
    if (carried && me) {   // held before one, at the chest: a step ahead of where one looks
        const yaw = first ? me.look.yaw : me.yaw, K = BODY_KINDS[carried.kind];
        carried.at = [me.at[0] - Math.sin(yaw) * (0.55 + K.r), me.at[1] + (carried.kind === 'ball' ? (first ? 1.3 : 1.15) : 0.75), me.at[2] - Math.cos(yaw) * (0.55 + K.r)];
    }
    if (me && !fight?.on()) {
        for (const b of bodies) {
            if (b === carried) continue;
            const K = BODY_KINDS[b.kind], dx = b.at[0] - me.at[0], dz = b.at[2] - me.at[2], d = Math.hypot(dx, dz);
            if (d > K.r + 0.45 || me.at[1] > b.at[1] + K.r * 0.9 || me.at[1] + 1.7 < b.at[1] - K.r) continue;
            const push = me.on === 'ground' ? pushedBy(b, me.at, me.wish, me.speed ?? 0) : null;
            if (push) { b.mine = true; const run = b.kind === 'ball' && (me.speed ?? 0) > PACE * 1.3; shove(b, run ? push.map(v => v * 1.7) : push, run ? 2.2 : 0); tellBody(b); }   // (run into a ball: it is kicked, up as well)
            const over = K.r + 0.32 - d;
            if (over > 0 && d > 1e-4) me.at = [me.at[0] - dx / d * over, me.at[1], me.at[2] - dz / d * over];   // (one does not walk through it)
        }
    }
    const wasStill = new Set(bodies.filter(b => b.still).map(b => b.id));
    const hits = physicsStep(bodies, physicsWorld, Math.min(seconds, 0.05));
    if (bodies.some(b => b.mine && b.still && !wasStill.has(b.id))) keepBodies();   // (come to rest: kept where it is)
    for (const e of hits) if (e.speed > 3) heard.cue(e.hit === 'ground' ? 'body_thud' : 'body_crash');
    if (horde && !fight?.on()) for (const b of bodies) {
        if (b.still || Math.hypot(b.v[0], b.v[2]) < 3 || b.kind === 'ball') continue;
        for (const h of horde.all()) if (Math.hypot(h.at[0] - b.at[0], h.at[2] - b.at[2]) < BODY_KINDS[b.kind].r + 0.4) horde.fall(h.id);
    }
    bodiesDrawn.sync(bodies);
}
// THE WORLD AS IT TURNS (Mikko 30.11.2026: "peli alkaa todella normaalisti omassa kylässä, ja muuttuu edetessä
// pikkuhiljaa vain oudommaksi" — "multiplayer world pitäisi olla kaikille sama"): until something happens, the
// country is only the country — no stairs going down, no lines of light over them, no Hollow in the woods. What
// happens is the season's own (season.js, seasons/: what wakes the world, what ends a round of it), and once it has
// happened to anyone it has happened to the world: the same for everyone, until the round is over and the world is
// ordinary again. (?stage=2: as if it had — on one's own screen only.)
const STAGE_ASKED = (() => { try { const v = new URLSearchParams(location.search).get('stage'); return v === null ? null : Number(v); } catch { return null; } })();
let worldIs = null, worldAt = 0, awakeIs = false;
function world() {   // → season.js worldOf: the round, and how far into it the world is — worked out at most once a second
    const now = performance.now();
    if (worldIs && now - worldAt < 1000) return worldIs;
    worldAt = now;
    const was = worldIs;
    worldIs = worldOf(reg ? [...reg.people()].map(([id, p]) => [id, p.name, p.data]) : [], SEASON, Date.now());
    const up = STAGE_ASKED !== null ? STAGE_ASKED >= 2 : worldIs.stage !== 'ordinary';
    if (up !== awakeIs || (was && (was.cycle !== worldIs.cycle || was.stage !== worldIs.stage))) { const before = was; awakeIs = up; setTimeout(() => wake(before && reg && STAGE_ASKED === null ? before : null), 0); }
    return worldIs;
}
const awake = () => { world(); return awakeIs; };
const prowling = () => ISLE || awake();   // whether the Hollow are about (on the islands: always, where they are — isle/lands.js WELL)
// What happens to oneself that the round is made of (the season says what: woke, finale) — noted on one's own part,
// once, the moment it happens: in the round it happened in.
let mineWas = null;
function noteSeason() {
    const data = reg?.me ? reg.people().get(reg.me)?.data : null;
    if (!data) return;
    const now = { woke: SEASON.woke(data), finale: SEASON.finale(data) };
    if (!mineWas) { mineWas = now; return; }   // (what was so already when one came: not a moment that happened now)
    const did = happened(mineWas, now, { woke: (o) => o.woke, finale: (o) => o.finale });
    mineWas = now;
    if (!did.length) return;
    const w = world(), at = Date.now();
    let list = soundSeasons(data.seasons);
    if (!list.length && w.cycle === 0 && SEASON.woke(data) && !did.includes('woke')) list = noted(list, SEASON.id, 0, 'woke', SEASON.start);   // (one who woke it before rounds were kept)
    for (const k of did) list = noted(list, SEASON.id, w.cycle, k, at);
    reg.set({ seasons: list })?.catch?.(() => {});
    worldAt = 0;
}
const stairsDrawn = [];   // (the stairs down: hidden until then)
// …all but the first (Mikko 1.12.2026: "en ole vielä käynyt yhdessäkään"): the Weighing Room's stair is there from the
// beginning, by the village — a taste of what is under the country before the world wakes. The rest, and the Deep, wait.
const OPEN_FROM_START = new Set(['weighing', 'deep']);
const DEEP_EARLY = 2;   // (the Deep before the world wakes: its first two floors — the stair further down stays shut till then, and with it what is at the bottom)
const stairOpen = (id) => awake() || OPEN_FROM_START.has(id);
for (const w of wild.spots) if (w.kind === 'mushrooms') w.group.visible = false;
function wake(before) {   // before: the world as it was a moment ago — when it changed while one was here, it is told
    for (const s of stairsDrawn) s.visible = awakeIs || OPEN_FROM_START.has(s.userData.vault);
    for (const w of wild.spots) if (w.kind === 'mushrooms') w.group.visible = awakeIs;   // (a ring of mushrooms: one of the strange things)
    beamsKey = null; placeBeams();
    const w = worldIs;
    if (before && w) {
        if (w.cycle !== before.cycle) notice('A morning like any other. The hills are only hills. Whatever was out there has gone back where it came from — or was never there. Your house is where you left it.');
        else if (w.stage === 'awake' && before.stage === 'ordinary') notice('The ground shudders, once, everywhere at the same moment. Out in the hills, lines of cold light stand up into the sky.');
        else if (w.stage === 'ending' && before.stage !== 'ending') notice(`Somebody has been all the way down${w.finaleBy ? ' — ' + w.finaleBy : ''}. The lights over the hills flicker. It will not last long now.`);
    }
    draw();
}
const VAULT_AT = (id) => [2600 + Object.keys(VAULTS).indexOf(id) * 120, -300, 2600];   // (far from everything, and deep under it: a place of its own — nothing of the country comes through its floor, and no sun)
const EMPTY_NET = { segments: new Map(), buildings: new Map(), zones: new Map(), curve: () => null, zoneAt: () => null };
{ const s = stairOf(); s.position.set(DEEP_STAIR[0], eco.groundAt(DEEP_STAIR[0], DEEP_STAIR[1]), DEEP_STAIR[1]); s.scale.setScalar(1.25); s.userData.vault = 'deep'; s.visible = OPEN_FROM_START.has('deep'); stairsDrawn.push(s); scene.add(s); }
// Over each stair down whose bottom one has not yet got to, a thin line of cold light, straight up: seen from a hill a long
// way off, lost in the air further than that (the fog) — the last of the way to it is walked toward it.
const BEAM_HIGH = 46, beams = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, BEAM_HIGH, 0.2), new THREE.MeshBasicMaterial({ color: 0x5fd9e8, toneMapped: false }), Object.keys(VAULTS).length + 1);
beams.frustumCulled = false; beams.count = 0; scene.add(beams);
let beamsKey = '';
function placeBeams() {
    if (!awake()) { beams.count = 0; beamsKey = ''; return; }   // (nothing to see yet: THE WORLD AS IT TURNS)
    const done = Object.keys(VAULTS).filter(id => who.sheet()?.marks['vault.' + id]), k = done.join(',');
    if (k === beamsKey && beams.count) return;
    beamsKey = k; let n = 0; const m4 = new THREE.Matrix4();
    for (const [id, V] of Object.entries(VAULTS)) { if (done.includes(id)) continue; m4.makeTranslation(V.entrance[0], eco.groundAt(V.entrance[0], V.entrance[1]) + 3 + BEAM_HIGH / 2, V.entrance[1]); beams.setMatrixAt(n++, m4); }
    beams.count = n; beams.instanceMatrix.needsUpdate = true;
}
for (const [id, V] of Object.entries(VAULTS)) { const s = stairOf(); s.position.set(V.entrance[0], eco.groundAt(V.entrance[0], V.entrance[1]), V.entrance[1]); s.userData.vault = id; s.visible = OPEN_FROM_START.has(id); stairsDrawn.push(s); scene.add(s); }
// Where one is in the vault, in its own metres; its ground there.
const vaultLocal = (x, z) => [x - vaultIn.origin[0], z - vaultIn.origin[2]];
const meLocal = () => (me ? vaultLocal(me.at[0], me.at[2]) : null);
function vaultFloor(x, z) { const [lx, lz] = vaultLocal(x, z); return vaultIn.origin[1] + vaultHeight(vaultIn.v, vaultIn.s, lx, lz, meLocal()); }
function enterVault(id, { deep = null, arrive = 'E', back = null } = {}) {
    if (vaultIn || !me || fight?.on()) return;
    heard.cue('stairs_down');
    const def = deep ? deepFloor(deep.hour, deep.floor) : null, v = deep ? vaultFrom(`deep.${deep.hour}.${deep.floor}`, def) : vaultOf(id), origin = deep ? [4000, -300, 4000 + deep.floor * 90] : VAULT_AT(id), view = vaultView(v, origin);
    if (placingNow) stopPlacing();
    scene.add(view.group);
    document.body.classList.add('in-vault');   // (the names of the village's folk, far over one's head, not shown)
    vaultIn = { id, v, s: freshState(v), origin, view, back: back ?? [...me.at], pushT: 0, taken: !!who.sheet()?.marks['vault.' + id], deep };
    if (deep) deepHollows(def, origin, deep.hour);
    if (deep) { vaultIn.s.opened = deepOpened(deep.hour, deep.floor); vaultIn.taken = vaultIn.s.opened.has('prize'); vaultIn.s.powered = vaultIn.s.opened.has('power'); }
    homeBall(vaultIn);
    vaultIn.walk = walkOf(EMPTY_NET, { terrain: (x, z) => vaultFloor(x, z) });
    walk = vaultIn.walk;
    const down = arrive === 'V' ? [...v.cells].find(([, c]) => c === 'V')?.[0].split(',').map(Number) : null;
    const beside = down ? ([[0, 1], [1, 0], [-1, 0], [0, -1]].map(([dx, dz]) => [down[0] + dx, down[1] + dz]).find(([x, z]) => v.cells.get(`${x},${z}`) === '.') ?? down) : null;
    me.at = beside ? [origin[0] + beside[0] + 0.5, origin[1], origin[2] + beside[1] + 0.5] : [origin[0] + v.start[0] + 0.5, origin[1], origin[2] + v.start[1] - 0.4]; me.vy = 0; me.on = 'ground'; me.goal = null; me.route = null; me.doing = null; ringAt(null);
    me.yaw = 0; if (me.look) me.look = { yaw: 0, pitch: 0 };
    $('dark').classList.add('on'); setTimeout(() => $('dark').classList.remove('on'), 900);
    if (!first) { controls.target.set(me.at[0], me.at[1] + 1, me.at[2] - 3); above.position.set(me.at[0] + 4, me.at[1] + 13, me.at[2] + 8); controls.update(); }
    lightFires();
    notice(deep ? `${v.name}. ${deep.floor === 1 ? 'Dark, and it goes down a long way. The stair up is behind you.' : arrive === 'V' ? 'Back up a floor.' : deep.floor === DEEP.floors ? 'The bottom. Whatever Orrery kept, it kept here.' : 'Further down. The air is colder.'}${vaultIn.s.powered || arrive === 'V' ? '' : ' Only the red emergency lamps: somewhere on this floor a generator has gone dead.'} (It is cut anew on the hour.)` : `${v.name}. ${vaultIn.taken ? 'You have been down here before: its stand is empty.' : 'The stair goes up behind you, whenever you want it.'}`);
    draw();
}
// The Deep a floor at a time: the one one is on let go of, the next one cut and gone into (back: where one came down from, in the country).
function deepTo(floor, arrive) {
    const back = vaultIn?.back, hour = vaultIn?.deep?.hour ?? hourOf();
    if (vaultIn) { scene.remove(vaultIn.view.group); vaultIn.view.dispose(); vaultIn = null; walk = villageWalk; }
    deepHorde?.dispose(); deepHorde = null; deepMachines?.dispose(); deepMachines = null;
    enterVault('deep', { deep: { hour: hourOf() === hour ? hour : hourOf(), floor }, arrive, back });
}
// What of the Deep one has opened this hour (the register: deep — { hour, opened: ['floor:x,z' | 'floor:prize'] }).
const deepWord = () => { const d = reg?.me ? reg.people().get(reg.me)?.data.deep : null; return d && d.hour === hourOf() && Array.isArray(d.opened) ? d : { hour: hourOf(), opened: [] }; };
const deepOpened = (hour, floor) => new Set(hour === hourOf() ? deepWord().opened.filter(e => typeof e === 'string' && e.startsWith(floor + ':')).map(e => e.slice(String(floor).length + 1)) : []);
function deepMark(floor, what) { const d = deepWord(); reg?.set({ deep: { hour: d.hour, opened: [...d.opened, `${floor}:${what}`].slice(-80) } })?.catch?.(() => {}); }
function leaveVault() {
    if (!vaultIn) return;
    const back = vaultIn.back, wasDeep = !!vaultIn.deep;
    scene.remove(vaultIn.view.group); vaultIn.view.dispose();
    deepHorde?.dispose(); deepHorde = null; deepMachines?.dispose(); deepMachines = null;
    vaultIn = null; walk = villageWalk;
    document.body.classList.remove('in-vault');
    if (wasDeep) far.apply(skyNow());   // (the light of the sky again)
    me.at = [back[0], eco.groundAt(back[0], back[2]), back[2] - 1.2]; me.vy = 0; me.on = 'ground'; me.goal = null; me.doing = null; ringAt(null);
    $('dark').classList.add('on'); setTimeout(() => $('dark').classList.remove('on'), 900);
    if (!first) { controls.target.set(me.at[0], me.at[1] + 1, me.at[2]); above.position.set(me.at[0] + 6, me.at[1] + 14, me.at[2] + 12); controls.update(); }
    lightFires(); draw();
}
// The stone ball (shrines.js ball): in its dish when one comes down, and whenever it is called back to it. It rolls as
// the loose things of the country roll (physics.js), on its own ground (vault.js ballWorld): walked into, it goes; run
// into, it goes the faster; it does not go through one. In the cup, it stays — and the door it holds is open.
function homeBall(V) {
    const dish = [...V.v.cells].find(([, c]) => c === 'b')?.[0].split(',').map(Number);
    V.ball = dish ? bodyOf('vault.ball', 'stoneball', [dish[0] + 0.5, 0, dish[1] + 0.5]) : null;
}
function ballFrame(V, seconds, [lx, lz]) {
    const b = V.ball, K = BODY_KINDS.stoneball;
    if (V.s.cup) return;
    const ly = me.at[1] - V.origin[1], dx = b.at[0] - lx, dz = b.at[2] - lz, d = Math.hypot(dx, dz);
    if (d < K.r + 0.45 && ly < b.at[1] + K.r * 0.9 && ly + 1.7 > b.at[1] - K.r && !fight?.on()) {
        const push = me.on === 'ground' ? pushedBy(b, [lx, ly, lz], me.wish, me.speed ?? 0) : null;
        if (push) shove(b, (me.speed ?? 0) > PACE * 1.3 ? push.map(v => v * 1.35) : push);   // (run into, it is sent)
        const over = K.r + 0.32 - d;
        if (over > 0 && d > 1e-4) me.at = [me.at[0] - dx / d * over, me.at[1], me.at[2] - dz / d * over];
    }
    const hits = physicsStep([b], ballWorld(V.v, V.s), Math.min(seconds, 0.05));
    for (const e of hits) if (e.speed > 1.4) heard.cue('body_thud');
    if (inCup(V.v, b.at)) {
        const o = [...V.v.cells].find(([, c]) => c === 'o')[0].split(',').map(n => Number(n) + 0.5);
        b.at = [o[0], bowlAt(V.v, o[0], o[1]) - 0.12, o[1]]; b.v = [0, 0, 0]; b.still = true;
        V.s = { ...V.s, cup: true }; heard.cue('ui_find');
        notice('The ball drops into the cup with a knock you feel in your feet — and somewhere a door rolls back.');
    } else if (b.at[1] < -3) { homeBall(V); notice('Gone, down into the dark — and a moment after, a rumble in the walls, and the ball rolls back into its dish.'); }
}
// A block pulled toward one (vault.js drag): from the side of it one is nearest — walked to first, square to that side —
// the block comes onto one's square, and one steps back a metre.
function pullBlock([bx, bz]) {
    const V = vaultIn; if (!V || !me) return;
    const [lx, lz] = meLocal();
    const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => vaultDrag(V.v, V.s, [bx, bz], d)).sort((a, b) => Math.hypot(bx + a[0] + 0.5 - lx, bz + a[1] + 0.5 - lz) - Math.hypot(bx + b[0] + 0.5 - lx, bz + b[1] + 0.5 - lz));
    if (!sides.length) { notice('It will not come that way: there must be floor to step back onto, behind you.'); return; }
    const d = sides[0], stand = [bx + d[0] + 0.5, bz + d[1] + 0.5];
    if (Math.floor(lx) !== bx + d[0] || Math.floor(lz) !== bz + d[1]) { me.doing = null; me.seatGoal = null; head([V.origin[0] + stand[0], V.origin[2] + stand[1]]); me.then = { run: () => pullBlock([bx, bz]) }; return; }
    const next = vaultDrag(V.v, V.s, [bx, bz], d); if (!next) return;
    V.s = next; me.person.once?.('Give');
    me.yaw = Math.atan2(d[0], d[1]);   // (facing the block, stepping back from it)
    const from = [...me.at], to = [V.origin[0] + stand[0] + d[0], from[1], V.origin[2] + stand[1] + d[1]];
    me.leap = { segs: [{ from, to, dur: 0.35, arc: 0, clip: 'Walk' }], i: 0, t: 0 };
    me.goal = null; me.route = null;
}
// Each frame down there: a block pushed by walking into it — straight at it, and for a moment (as one leans on a
// thing before it gives) — and the doors, the plates and the blocks drawn as they are.
const PUSH_AFTER = 0.3;
const DEEP_DARK = new THREE.Color(0x05070a);
function vaultFrame(seconds) {
    if (!vaultIn || !me) return;
    if (vaultIn.deep) {   // (no sky down there: only what the floor's power lights, and what one carries)
        hemi.intensity = 0.12 + 0.55 * vaultIn.view.lit(); sun.intensity = 0; caveTorch = who.count('torch') > 0; scene.background = DEEP_DARK; scene.fog.color.copy(DEEP_DARK);
        vaultIn.lampT = (vaultIn.lampT ?? 0) + seconds; if (vaultIn.lampT > 0.4) { vaultIn.lampT = 0; lightFires(); }
        if (deepHorde) { const ways = deepWays(), prey = fight && !fight.on() && !byFire ? [me.at[0], me.at[2]] : null; deepHorde.update(seconds, { centre: [me.at[0], me.at[2]], prey, night: false, ...ways }); deepMachines?.update(seconds, { powered: !!vaultIn.s.powered, prey, ...ways }); }
    }   // (no sky down there)
    const V = vaultIn, [lx, lz] = meLocal(), w = me.wish;
    let leaning = null;
    if (w && me.on === 'ground' && !me.doing) {
        const card = Math.abs(w[0]) > Math.abs(w[1]) * 1.6 ? [Math.sign(w[0]), 0] : Math.abs(w[1]) > Math.abs(w[0]) * 1.6 ? [0, Math.sign(w[1])] : null;
        if (card) { const bx = Math.floor(lx + card[0] * 0.75), bz = Math.floor(lz + card[1] * 0.75); if (V.s.blocks.some(b => b[0] === bx && b[1] === bz)) leaning = [bx, bz, card]; }
    }
    if (leaning) {
        V.pushT += seconds;
        if (V.pushT >= PUSH_AFTER) {
            const next = vaultPush(V.v, V.s, [leaning[0], leaning[1]], leaning[2], [lx, lz]);
            V.pushT = 0;
            if (next) { V.s = next; me.person.once?.('Give'); }
        }
    } else V.pushT = 0;
    { const k = `${Math.floor(lx)},${Math.floor(lz)}`; if (V.v.cells.get(k) === 'D' && !V.s.passed?.has(k)) V.s = { ...V.s, passed: new Set([...(V.s.passed ?? []), k]) }; }   // (a door one stands in is one one has been through: open to one from then on — vault.js doorsOpen)
    if (V.ball) ballFrame(V, seconds, [lx, lz]);
    if (V.s.spark && performance.now() - (V.fireLooked ?? 0) > 200) {   // the fire as it has gone: the bridge burnt is chasm, a brazier it came to is lit
        V.fireLooked = performance.now();
        const fire = vaultFire(V.v, V.s, Date.now()), lit = firesLit(V.v, { ...V.s, fire });
        if (lit.length !== (V.s.lit ?? []).length && lit.length) notice('The fire runs out along the fuse over the chasm — and on the far side, behind the bars, the brazier takes it.');
        V.s = { ...V.s, fire, lit: V.v.burns ? lit : V.s.lit };
        if (fire.burning.size !== V.burningWas) { V.burningWas = fire.burning.size; lightFires(); }
    }
    if (me.at[1] < V.origin[1] - 1.6) {   // down into the chasm: one comes to at the foot of the stair
        { const [lx, lz] = meLocal().map(Math.floor), k = `${lx},${lz}`; if (V.v.cells.get(k) === 'x') V.s = { ...V.s, crumbled: new Set([...(V.s.crumbled ?? []), k]) }; }   // (the square that gave way: gone, and seen to be)
        me.at = [V.origin[0] + V.v.start[0] + 0.5, V.origin[1], V.origin[2] + V.v.start[1] - 0.4]; me.vy = 0; me.on = 'ground';
        $('dark').classList.add('on'); setTimeout(() => $('dark').classList.remove('on'), 900);
        notice('A long way down, and dark. You come to at the foot of the stair, sore all over.');
    }
    {   // a plate that holds its door so many seconds after one is off it: while it is weighed, the time starts again
        const now = performance.now() / 1000;
        V.s.now = now;
        for (const [door, wants] of Object.entries(V.v.doors ?? {})) {
            if (!wants?.timed) continue;
            const down = vaultPressed(V.v, V.s, meLocal());
            if (wants.timed.every(p => down.has(p))) { V.s.until = { ...(V.s.until ?? {}), [door]: now + wants.seconds }; V.ticking = door; }
            else if (V.ticking === door) {
                const left = (V.s.until?.[door] ?? 0) - now;
                if (left > 0 && Math.ceil(left) !== V.tick) { V.tick = Math.ceil(left); heard.cue('tick'); if (V.tick === wants.seconds) notice(`A ticking, from the door. ${wants.seconds} seconds — run.`); }
                if (left <= 0) { V.ticking = null; V.tick = null; }
            }
        }
    }
    if (V.v.emit) {   // the light: what comes to the receiver, told when it changes
        const hit = beamOf(V.v, V.s).hit;
        if (hit !== V.hitWas) { if (hit === 'cyan') notice('The light reaches the ring — and it only flickers, cold. Not that colour.'); V.hitWas = hit; }
    }
    const open = vaultDoors(V.v, V.s, [lx, lz]), down = vaultPressed(V.v, V.s, [lx, lz]);
    if (V.wasOpen !== open.size) { V.wasOpen = open.size; if (open.size) notice(down.size && !V.s.blocks.some(b => down.has(b.join(','))) ? 'The door sinks into the floor — while you stand there.' : 'The door sinks into the floor, and stays down.'); }
    V.view.update(V.s, open, down, seconds, { taken: V.taken, torchTaken: V.torchTaken, sickleTaken: V.sickleTaken, inside: first, ball: V.ball });
    const litNow = (V.s.lit ?? []).length;
    if (V.litWas !== litNow) { V.litWas = litNow; lightFires(); }
}
// What down there can be pointed at: the packed earth, the blocks, the plates, the stand, the stair up.
function vaultTargets() {
    const V = vaultIn, out = [], [ox, oy, oz] = V.origin;
    for (const [k, c] of V.v.cells) {
        const [x, z] = k.split(',').map(Number), at = [ox + x + 0.5, oy, oz + z + 0.5];
        if (c === 'S' && !V.s.dug.has(k)) out.push({ kind: 'vault', what: 'earth', cell: [x, z], key: 'v.' + k, name: 'Packed earth', at, r: 0.55, h: 3 });
        if (c === 'P') out.push({ kind: 'vault', what: 'plate', cell: [x, z], key: 'v.' + k, name: 'A plate in the floor', at, r: 0.45, h: 0.1 });
        if (c === 'L') { const g = V.v.lamps[k], up = standLevel(V.v, V.s, [x, z]); out.push({ kind: 'vault', what: 'brazier', cell: [x, z], key: 'v.' + k, name: `A brazier · ${g === 'moon' ? 'the crescent' : g === 'star' ? 'the star' : 'the ring with rays'}${(V.s.lit ?? []).includes(g) ? ', burning' : ''}`, at: [at[0], oy + (V.v.cells.get(`${x - 1},${z}`) === 'H' ? 2 : 0), at[2]], r: 0.5, h: 1.4 }); }
        if (c === 'G' && V.v.marks?.[k]) out.push({ kind: 'vault', what: 'marks', cell: [x, z], key: 'v.' + k, name: 'Marks cut in the wall', at: [at[0], oy + 1.6, at[2] + 0.4], r: 0.5, h: 1 });
        if (c === 'h') out.push({ kind: 'vault', what: 'hay', cell: [x, z], key: 'v.' + k, name: V.s.fire?.burnt?.has(k) ? 'Burnt ground' : V.s.mown?.has(k) ? 'Stubble' : 'Dry hay', at, r: 0.5, h: 0.6 });
        if (c === 'K' && !V.sickleTaken) out.push({ kind: 'vault', what: 'sickle', cell: [x, z], key: 'v.' + k, name: 'A sickle in a rack', at: [at[0], oy + 1.1, at[2] - 0.5], r: 0.4, h: 0.8 });
        if (c === 'N') out.push({ kind: 'vault', what: 'generator', cell: [x, z], key: 'v.' + k, name: V.s.powered ? 'The generator, running' : 'A generator, dead', at, r: 0.6, h: 1.9 });
        if (c === 'b') out.push({ kind: 'vault', what: 'dish', cell: [x, z], key: 'v.' + k, name: 'A dish in the floor, ringed with brass', at, r: 0.4, h: 0.1 });
        if (c === 'n') out.push({ kind: 'vault', what: 'culvert', cell: [x, z], key: 'v.' + k, name: 'An arch low in the wall', at, r: 0.45, h: 0.8 });
        if (c === 'i') out.push({ kind: 'vault', what: 'stile', cell: [x, z], key: 'v.' + k, name: 'A stile: a post in a gap', at, r: 0.45, h: 1.5 });
        if (c === 'o') out.push({ kind: 'vault', what: 'cup', cell: [x, z], key: 'v.' + k, name: V.s.cup ? 'The cup, the ball in it' : 'A cup in the floor', at: [at[0], oy - 0.4, at[2]], r: 0.4, h: 0.3 });
        if (c === 'J') out.push({ kind: 'vault', what: 'lever', cell: [x, z], key: 'v.' + k, name: 'A lever, a lamp over it', at: [at[0], at[1], at[2]], r: 0.35, h: 1.4 });
        if (c === 'm') out.push({ kind: 'vault', what: 'pump', cell: [x, z], key: 'v.' + k, name: V.s.powered ? 'A pump, working' : 'A pump, still', at, r: 0.45, h: 2.6 });
        if (c === 'U') out.push({ kind: 'vault', what: 'cache', cell: [x, z], key: 'v.' + k, name: V.s.opened?.has(k) ? 'A cache, opened' : 'A cache', at, r: 0.5, h: 0.7 });
        if (c === 'V') out.push({ kind: 'vault', what: 'down', cell: [x, z], key: 'v.' + k, name: 'A stair, going down', at, r: 0.6, h: 0.4 });
        if (c === 'Y') out.push({ kind: 'vault', what: 'relay', cell: [x, z], key: 'v.' + k, name: V.s.cell === k ? 'A relay, the cell in it' : 'A relay, empty', at, r: 0.5, h: 1.5 });
        if (c === 'C' && (V.s.cell === k || V.s.cell === 'carried')) out.push({ kind: 'vault', what: 'cellspot', cell: [x, z], key: 'v.' + k, name: V.s.cell === k ? 'A power cell' : 'Where the cell lay', at, r: 0.4, h: 0.5 });
        if (c === 'M') out.push({ kind: 'vault', what: 'mirror', cell: [x, z], key: 'v.' + k, name: 'A mirror on a pedestal', at, r: 0.5, h: 1.9 });
        if (c === 'Z') out.push({ kind: 'vault', what: 'lens', cell: [x, z], key: 'v.' + k, name: 'A lens of amber glass', at, r: 0.45, h: 1.6 });
        if (c === 'O') out.push({ kind: 'vault', what: 'receiver', cell: [x, z], key: 'v.' + k, name: 'A ring of metal on a pedestal', at, r: 0.45, h: 1.6 });
        if (c === 'W') out.push({ kind: 'vault', what: 'bridge', cell: [x, z], key: 'v.' + k, name: V.s.fire?.burnt?.has(k) ? 'Where the bridge was' : 'A bridge of planks and rope', at, r: 0.5, h: 0.3 });
        if (c === 'T' && !V.torchTaken) out.push({ kind: 'vault', what: 'torch', cell: [x, z], key: 'v.' + k, name: 'A torch in a bracket', at: [at[0], oy + 1.2, at[2] - 0.5], r: 0.4, h: 0.9 });
        if (c === 'R') out.push({ kind: 'vault', what: 'stand', cell: [x, z], key: 'v.' + k, name: V.taken ? 'An empty stand' : 'A stand, and something on it', at, r: 0.45, h: 1.4 });
        if (c === 'E') out.push({ kind: 'vault', what: 'stair', cell: [x, z], key: 'v.' + k, name: 'The stair up', at: [at[0], oy, at[2] + 0.4], r: 0.6, h: 1.2 });
    }
    if (V.ball) out.push({ kind: 'vault', what: 'ball', key: 'vault.ball', name: V.s.cup ? 'The ball, in its cup' : 'A ball of stone', at: [ox + V.ball.at[0], oy, oz + V.ball.at[2]], r: 0.4, h: 0.7 });
    V.s.blocks.forEach(([x, z], i) => out.push({ kind: 'vault', what: 'block', cell: [x, z], key: 'vb.' + i, name: 'A block of stone', at: [ox + x + 0.5, oy, oz + z + 0.5], r: 0.55, h: 1 }));
    return out;
}
const nearCell = (t, far = 2.4) => Math.hypot(me.at[0] - t.at[0], me.at[2] - t.at[2]) < far;
function vaultMenu(t, rows) {
    const go = (fn) => () => { if (nearCell(t, t.kind === 'stair' ? 4 : 2.4)) fn(); else notice('Go to it first.'); };
    if (t.kind === 'stair') {
        rows.push(['Go down', go(() => (t.id === 'deep' ? enterVault('deep', { deep: { hour: hourOf(), floor: 1 } }) : enterVault(t.id)))]);
        rows.push(['Look', () => notice(t.id === 'deep' ? 'A stair under a heavy lintel, going down into the crater\'s rock — and the air coming up it cold, and moving. Orrery\'s workings: five floors, they say, and never the same twice. Take a torch.' : VAULTS[t.id].says + (who.sheet()?.marks['vault.' + t.id] ? ' You have been down there.' : ''))]);
        return;
    }
    const V = vaultIn;
    if (t.what === 'earth') {
        rows.push(['Dig through', go(async () => {
            const tools = ['spade', 'pickaxe'].filter(id => who.count(id)), why = whyNotVaultDig(V.v, V.s, t.cell, tools);
            if (why) { notice(why); return; }
            const act = quickly('Dig', QUICK.dig); acting('gather', { ...act, tool: tools[0] }); await waitFor(act.hit);
            if (vaultIn === V) V.s = vaultDig(V.v, V.s, t.cell, tools) ?? V.s;
        })]);
        rows.push(['Look', () => notice('Earth, packed in to fill a doorway, long ago. Whatever was let through here once was not meant to be again.')]);
    }
    if (t.what === 'brazier') {
        rows.push(['Light it', go(() => {
            if (!who.count('torch')) { notice('Nothing to light it with. There was a torch in a bracket by the stair.'); return; }
            if (!nearCell(t, 1.45)) { notice('Out of reach.'); return; }
            const level = standLevel(V.v, V.s, t.cell), meUp = me.at[1] - V.origin[1];
            if (Math.abs(meUp - level) > 0.7) { notice(level > meUp ? 'Out of reach: it stands up on the ledge. Something to climb on would do it.' : 'From up here you cannot get the torch to it.'); return; }
            const r = vaultLight(V.v, V.s, t.cell);
            V.s = r.state; acting('make', quickly('Craft', QUICK.put));
            notice(r.said === 'wrong' ? 'It catches — and every flame in the hall gutters, and goes out together. That was not the order.' : r.said === 'done' ? 'The third catches. Somewhere ahead, stone grinds on stone.' : r.said === 'already' ? 'It burns already.' : 'It catches, and its mark on the wall burns with it.');
            lightFires();
        })]);
    }
    if (t.what === 'hay') {
        rows.push(['Cut it', go(async () => {
            const tool = ['sickle', 'machete'].find(id => who.count(id));
            if (!tool) { notice('It wants a sickle — there was one in a rack by the stair.'); return; }
            const next = vaultMow(V.v, V.s, t.cell);
            if (!next) { notice('Nothing there to cut.'); return; }
            const act = quickly('Chop', QUICK.dig); acting('gather', { ...act, tool }); await waitFor(act.hit);
            if (vaultIn === V) V.s = next;
        })]);
        rows.push(['Set it alight', go(() => {
            if (!who.count('torch')) { notice('Nothing to light it with: there was a torch in a bracket by the stair.'); return; }
            const next = vaultSpark(V.v, V.s, t.cell, Date.now());
            if (!next) { notice(V.s.spark ? 'It is burning already — or burnt.' : 'That will not catch.'); return; }
            V.s = next; acting('make', quickly('Craft', QUICK.put)); notice('It catches, and runs.');
        })]);
    }
    if (t.what === 'cache') rows.push(['Open it', go(async () => {
        const k = `${t.cell[0]},${t.cell[1]}`;
        if (V.s.opened?.has(k)) { notice('Empty. Somebody — you — got here first.'); return; }
        const loot = lootOf(V.deep.hour, V.deep.floor, k);
        acting('gather', { clip: 'Gather', seconds: 0.8 });
        if (!await who.grant(loot)) return;
        V.s = { ...V.s, opened: new Set([...(V.s.opened ?? []), k]) }; deepMark(V.deep.floor, k);
        notice(`In it: ${[loot.coins ? `${loot.coins} coins` : null, ...Object.entries(loot.things).map(([id, n]) => (n > 1 ? `${n} × ` : '') + THINGS[id].name.replace(/^An? /, '').toLowerCase())].filter(Boolean).join(', ')}.`);
    })]);
    if (t.what === 'generator') {
        if (V.s.powered) rows.push(['Look', () => notice('It hums, and the floor hums with it. The cell in its slot glows; the lights are on as far as its cables go.')]);
        else if (who.count('cell') > 0) rows.push(['Put a cell in', go(async () => {
            acting('give');
            if (!await who.put('cell', -1)) return;
            V.s = { ...V.s, powered: true, poweredNow: true }; deepMark(V.deep.floor, 'power'); heard.cue('generator_start');
            notice(V.v.machines?.length ? 'The cell clicks home. A whine, rising — the lights come back a room at a time, the pumps begin to work — and somewhere, amber eyes blinking, Orrery’s machines are waking up.' : 'The cell clicks home. A whine, rising — and the lights come back, a room at a time, and somewhere the pumps begin to work.');
            setTimeout(() => { if (vaultIn === V) heard.cue('ui_find'); }, 2600);
        })]);
        else rows.push(['Look', () => notice('Dead. In its face a slot the size of a power cell, and a lamp blinking red. A cell would wake it — there may be one in a cache.')]);
    }
    if (t.what === 'lever') rows.push(['Pull it', go(() => {
        const n = vaultPull(V.v, V.s, t.cell); if (!n) return;
        const was = leversLit(V.v, V.s); V.s = n; acting('make', quickly('Craft', QUICK.put)); heard.cue('lever');
        if (!was && leversLit(V.v, V.s)) { heard.cue('ui_find'); notice('Every lamp on the row lit at once — and somewhere a door rolls back.'); }
    })]);
    if (t.what === 'pump') rows.push(['Look', () => notice(V.s.powered ? 'Its rod working up and down, the needle of its gauge trembling. Whatever it pumps, it is pumping it still.' : 'A pump of Orrery’s, standing still. The needle of its gauge on nothing.')]);
    if (t.what === 'down') rows.push(V.deep.floor >= DEEP_EARLY && !awake() ? ['Go down — it is shut', () => notice('The stair goes on down, and a shutter of black brass is drawn across it. Something below has not woken yet. Not yet.'), 'dim'] : ['Go down', go(() => deepTo(V.deep.floor + 1, 'E'))]);
    if (t.what === 'relay' || t.what === 'cellspot') {
        if (V.s.cell === 'carried') rows.push([t.what === 'relay' ? 'Put the cell in' : 'Put it down', go(() => { const n = putCell(V.v, V.s, t.cell); if (!n) return; V.s = n; acting('give'); bar.fresh(); notice(t.what === 'relay' ? 'It seats with a click, and the socket lights.' : 'Put down where it lay.'); })]);
        else if (V.s.cell === `${t.cell[0]},${t.cell[1]}`) rows.push(['Take the cell', go(() => { const n = takeCell(V.v, V.s, t.cell); if (!n) return; V.s = n; acting('gather', { clip: 'Gather', seconds: 0.6 }); bar.fresh(); notice('A cell of Orrery\'s power, warm, the size of a fist. You have only the one.'); })]);
        if (t.what === 'relay') rows.push(['Look', () => notice('A relay: a socket the size of a cell, and the lines in the floor running from it to a door.')]);
    }
    if (t.what === 'mirror') rows.push(['Turn it', go(() => { V.s = vaultTurn(V.v, V.s, t.cell) ?? V.s; acting('make', quickly('Craft', QUICK.put)); })]);
    if (t.what === 'mirror') rows.push(['Look', () => notice('A plate of silvered metal on a pivot, turned a quarter one way or the other. Where the light meets it, it goes on at a right angle.')]);
    if (t.what === 'lens') rows.push(['Look', () => notice('A block of amber glass, warm to the touch. Light that goes through it comes out the colour of it.')]);
    if (t.what === 'receiver') rows.push(['Look', () => notice('A ring of dark metal, its inside cut with the same lines as the door. Lines of amber, not of cold blue.')]);
    if (t.what === 'sickle') rows.push(['Take it', go(async () => { if (who.count('sickle') || who.count('machete')) { notice('You have something to cut with already.'); return; } if (await who.put('sickle', 1)) { V.sickleTaken = true; notice('A sickle, its edge kept keen by somebody.'); } })]);
    if (t.what === 'bridge') rows.push(['Look', () => notice('Planks lashed between two ropes, over a drop you cannot see the bottom of. Dry, old, and standing in the hay.')]);
    if (t.what === 'marks') rows.push(['Look', () => notice('Three marks cut in the wall, left to right: a crescent, a star, a ring with rays. Each of the braziers has one of them cut into it.')]);
    if (t.what === 'torch') rows.push(['Take it', go(async () => { if (who.count('torch')) { notice('You have a torch already.'); return; } if (await who.put('torch', 1)) { V.torchTaken = true; notice('A pitch torch, left here for whoever came down.'); } })]);
    if (t.what === 'block') rows.push(['Pull it', () => pullBlock(t.cell)]);
    if (t.what === 'block') rows.push(['Look', () => notice('A block of stone a metre square, a mark cut in its top: a square on a smaller square. Walk into it to push it; pull it from beside it.')]);
    if (t.what === 'ball') rows.push(['Look', () => notice(V.s.cup ? 'Sat in its cup, and the door it held open stays open.' : 'A ball of stone, a band of cold light round it: heavy, and round as an eye. Walk into it to roll it — run into it to send it.')]);
    if (t.what === 'dish') {
        if (!V.s.cup) rows.push(['Call the ball back', go(() => { homeBall(V); heard.cue('block_push'); notice('A grinding in the walls, and the ball comes rolling back into its dish.'); })]);
        rows.push(['Look', () => notice('A shallow dish in the floor, ringed with brass: where the ball lies when it is called back.')]);
    }
    if (t.what === 'culvert') rows.push(['Look', () => notice('An arch low in the wall, its lip lit: the ball would go through it. You would not.')]);
    if (t.what === 'stile') rows.push(['Look', () => notice('A post standing in a gap in the wall: room either side of it for you, sideways — not for the ball.')]);
    if (t.what === 'cup') rows.push(['Look', () => notice(V.s.cup ? 'The ball sits in it. The lines round it are lit.' : 'The floor of that room falls away on every side to a cup at its middle. There is no way in — for you.')]);
    if (t.what === 'plate') rows.push(['Look', () => notice('A plate of metal set into the floor, that gives a little under the foot. The cut lines on the walls run to it.')]);
    if (t.what === 'stand') {
        if (!V.taken) rows.push(['Take it', go(async () => {
            const g = V.v.gives;
            if (V.deep) { if (await who.grant(g)) { V.taken = true; V.s = { ...V.s, opened: new Set([...(V.s.opened ?? []), 'prize']) }; deepMark(V.deep.floor, 'prize'); acting('give'); notice(`What Orrery kept at the bottom: ${g.coins} coins and ${g.things.cell} cells of its power. In an hour the Deep is cut again, and there will be another.`); } return; }
            if (await who.claim('vault.' + V.id, g)) { V.taken = true; acting('give'); notice(`${Object.entries(g.things ?? {}).map(([id, n]) => (n > 1 ? `${n} × ` : '') + THINGS[id].name.replace(/^An? /, '').toLowerCase()).join(', ')}, and ${g.coins} coins left with them. ${V.v.name}: solved.`); }
            else { V.taken = true; notice('Empty. You took what it held before.'); }
        })]);
        rows.push(['Look', () => notice(V.taken ? 'A stand of black stone. Whatever was kept on it is yours now.' : 'A stand of black stone, and on it a cell of Orrery\'s power, turning slowly in the air above it.')]);
    }
    if (t.what === 'stair') {
        if (V.deep && V.deep.floor > 1) rows.push(['Climb up a floor', go(() => deepTo(V.deep.floor - 1, 'V'))]);
        else rows.push(['Climb out', go(leaveVault)]);
        if (!V.deep) rows.push(['Start over', go(() => { V.s = freshState(V.v); homeBall(V); V.litWas = -1; V.burningWas = -1; lightFires(); notice('Everything grinds back to where it was. The fires are out; the hay stands again; the bridge is whole.'); })]);
    }
}
function showPlaced() {
    const all = [];
    for (const [owner, p] of reg.people()) for (const piece of placing.soundPlaced(p.data.placed)) all.push({ owner, piece });
    const key = JSON.stringify(all);
    if (key === placedKey) return;
    placedKey = key; placedAll = all;
    for (const o of [...placedGroup.children]) { placedGroup.remove(o); o.traverse(c => c.geometry?.dispose()); }
    for (const { piece } of all) { const g = pieceOf(piece[0]); g.position.set(piece[1], land.surfaceAt(piece[1], piece[2]), piece[2]); g.rotation.y = piece[3] * Math.PI / 4; if (piece[0] === 'firering') g.userData.spot = placing.spotOf(piece); placedGroup.add(g); }
    lightFires();
    restand();
    if (placingNow) aimPlacing(placingNow.aimed);
    draw();
}
// The fields (farming.js): everyone's beds drawn, and what stands in each as old as it is by the clock — looked at
// again every little while, since a crop comes up whether or not anyone does anything. One's own are tilled with a
// hoe in hand and sown with a crop in hand (the bed pointed at lights up, as a piece does), and reaped from their menu.
const fieldsGroup = new THREE.Group();
scene.add(fieldsGroup);
let fieldsAll = [], fieldsKey = '';   // fieldsAll: every bed there is, [{ owner, bed, stage: -1 bare … 3 ripe }]
const myFields = () => (reg?.me ? farming.soundFields(reg.people().get(reg.me)?.data.fields) : []);
function showFields(again = false) {
    const all = [], now = Date.now();
    for (const [owner, p] of reg.people()) for (const bed of farming.soundFields(p.data.fields)) all.push({ owner, bed, stage: farming.stageOf(bed, now)?.stage ?? -1 });
    const key = JSON.stringify(all.map(a => [a.bed[0], a.bed[1], a.bed[2], a.stage]));
    if (key === fieldsKey && !again) return;
    const was = new Set(fieldsAll.map(a => a.bed[0] + ',' + a.bed[1])), is = new Set(all.map(a => a.bed[0] + ',' + a.bed[1]));
    fieldsKey = key; fieldsAll = all;
    fieldsGroup.clear();   // (their shapes are shared, and kept: models/crops.js)
    for (const { bed, stage } of all) {
        const x = bed[0] + 0.5, z = bed[1] + 0.5, y = [[0.5, 0.5], [0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]].reduce((s, [u, v]) => s + groundY(bed[0] + u, bed[1] + v), 0) / 5;   // (on the ground as it is drawn: out on a homestead it is the country's own, and slopes — its mean)
        const soil = bedMesh(); soil.position.set(x, y, z); fieldsGroup.add(soil);
        if (stage < 0) continue;
        const crop = cropMesh(bed[2], stage); crop.position.set(x, y, z); crop.rotation.y = ((bed[0] * 7 + bed[1] * 13) & 1) * Math.PI; fieldsGroup.add(crop);
    }
    bedKeys = is; bareGrass();   // (no grass comes up through a bed)
    if (placingNow) aimPlacing(placingNow.aimed);
    bar.fresh();
    draw();
}
setInterval(() => { if (reg && fieldsAll.some(a => a.stage >= 0 && a.stage < 3)) showFields(); }, 10000);
// The meadow worked and burnt (meadow.js): no grass where there is a bed, or it was mown or burnt (and has not grown
// again), or it burns; the fires everyone set, as they go, drawn (meadowview.js); and the Hollow that one walks into.
// (and none grows on the stairs down into the vaults)
const STAIR_CELLS = Object.values(VAULTS).flatMap(V => { const out = []; for (let dx = -2; dx <= 1; dx++) for (let dz = -1; dz <= 2; dz++) out.push((Math.floor(V.entrance[0]) + dx) + ',' + (Math.floor(V.entrance[1]) + dz)); return out; });
let bedKeys = new Set(), grassGone = new Set(), meadowFire = { burning: [], burnt: new Set() }, meadowLooked = 0;
const everyones = (k) => (reg ? [...reg.people().values()].map(p => p.data[k]) : []);
const myOwn = (k) => (reg?.me ? reg.people().get(reg.me)?.data[k] : []);
const hayHere = (x, z) => hayAt(x, z, eco.dryAt(x, z)) * (1 - eco.wetAt(x, z) * 0.8);
const meadowEnv = () => ({ grass: (x, z) => lush.grassAt(x, z), wet: (x, z) => eco.wetAt(x, z), hay: hayHere, gone: new Set([...bedKeys, ...mownNow(everyones('mown'))]), rainAt: (t) => weatherOf(t) === 'rain' });
const meadowDrawn = meadowView(scene, (x, z) => eco.groundAt(x, z));
function bareGrass() {
    const is = new Set([...STAIR_CELLS, ...(HOLE ? HOLE.cells.map(c => c[0] + ',' + c[1]) : []), ...roadCells, ...builtCells, ...houseCells, ...(ISLE && oddLooked ? oddThings.trodden() : []), ...(homeTold?.trodden() ?? []), ...stallCells, ...bedKeys, ...mownNow(everyones('mown')), ...stageBare, ...worksBare, ...meadowFire.burnt, ...meadowFire.burning.map(([x, z]) => `${x},${z}`)]);
    const changed = [...grassGone, ...is].filter(k => grassGone.has(k) !== is.has(k));
    grassGone = is;
    if (changed.length) { lush.bare(is, [...new Set(changed)].map(k => k.split(',').map(Number))); verdure?.bare(is); }
}
function meadowFrame(now) {
    if (reg && now - meadowLooked > 1000) {
        meadowLooked = now;
        meadowFire = fireNow(everyones('blaze'), meadowEnv());
        meadowDrawn.show(meadowFire);
        bareGrass();
        if (meadowFire.burning.length && horde && !fight?.on()) {   // the Hollow caught in it go down
            const on = new Set(meadowFire.burning.map(([x, z]) => `${x},${z}`));
            for (const h of horde.all()) if (on.has(`${Math.floor(h.at[0])},${Math.floor(h.at[2])}`)) horde.fall(h.id);
        }
    }
    return meadowDrawn.frame(now);
}
const meadowWorld = (tool) => ({ from: me ? [me.at[0], me.at[2]] : null, grass: (x, z) => lush.grassAt(x, z), gone: grassGone, rain: skyNow().rain, tool });
const fieldWorld = () => ({ mine: myFields(), all: fieldsAll.map(a => a.bed), from: me ? [me.at[0], me.at[2]] : null,
    soil: (x, z) => land.topAt(x + 0.5, z + 0.5).stuff === 'soil',
    taken: (cx, cz) => placedAll.some(a => Math.hypot(a.piece[1] - cx, a.piece[2] - cz) < 0.5 + Math.max(...placing.PIECES[a.piece[0]].size) / 2) || [...(garden?.trees ?? []), ...eco.trees.land.map(t => [t.pos[0], t.pos[2]])].some(t => Math.hypot(t[0] - cx, t[1] - cz) < 0.9),
    ground: (cx, cz) => placing.whyNotGround([[cx, cz], [cx - 0.5, cz - 0.5], [cx + 0.5, cz - 0.5], [cx + 0.5, cz + 0.5], [cx - 0.5, cz + 0.5]], placeWorld()) });
// One's own beds, from their menu: reaped — what was ripe carried off, the beds left bare —, sown, or changed.
async function reapAt(cells) {
    const done = farming.reaped(myFields(), cells, Date.now(), levelOf(who.sheet()?.xp.foraging || 0));
    if (!done.beds) { notice('Nothing there is ripe yet.'); return; }
    if (!await who.reap(done.got, done.fields, done.beds)) return;
    acting('gather', { clip: 'Gather' });
    notice(`Brought in: ${Object.entries(done.got).map(([crop, n]) => `${n} × ${plainName(crop)}`).join(', ')}. ${done.beds > 1 ? 'The beds are' : 'The bed is'} bare again: one of them back in the ground, and there are more.`);
}
async function sowAt(cell, crop) {
    const why = farming.whyNotSow(cell, crop, fieldWorld());
    if (why) { notice(why); return; }
    if (await who.put(crop, -1, { fields: farming.sown(myFields(), cell, crop) })) acting('gather', { clip: 'Gather' });
}
async function farmSet(fields, said = null) { if (await who.put('hoe', 0, { fields: fields.length ? fields : null }) && said) notice(said); }
// What everyone has done to the land, added up — and the blocks that changed drawn again.
const myLand = () => (reg?.me ? soundLand(reg.people().get(reg.me)?.data.land) : []);
const myHoles = () => (reg?.me ? soundHoles(reg.people().get(reg.me)?.data.holes) : []);   // the blocks one has taken out from under the ground (terrain.js)
// The trees of the country where it has become a piece of the land: stood on its blocks, not on the country's slope.
function settleTrees(pieces) {
    const at = new Set(pieces.map(([cx, cz]) => cx + ',' + cz));
    let moved = false;
    for (const t of eco.trees.wild) { const cx = Math.floor((Math.floor(t.pos[0]) - LAND.x0) / land.CH), cz = Math.floor((Math.floor(t.pos[2]) - LAND.z0) / land.CH); if (!at.has(cx + ',' + cz)) continue; t.pos[1] = land.surfaceAt(t.pos[0], t.pos[2]); moved = true; }
    if (moved && realTrees) plantTrees(wildTrees, standing(eco.trees.wild, 'w'), { far: [35, 70, 160, 360], casting: 2 });
}
let fightDug = [];   // what is dug in a fight (worksview.js): here only, and filled in again after
function showLand() {
    const cells = land.set(summed([fightDug, ...[...reg.people().values()].map(p => soundLand(p.data.land)), ...[...reg.people().values()].flatMap(p => cratersOf(p.data.craters)).map(craterCells)]), summedHoles([...reg.people().values()].map(p => soundHoles(p.data.holes))));
    if (!cells.length) return;
    landSeen.update(cells); shade.invalidate(); showHole(true);
    if (cells.made?.length) { wildSeen.rebuild(cells.made); settleTrees(cells.made); }
    if (settleBoulders()) restand();   // (the country made a piece of the land there: drawn as blocks, its trees stood on them)
    lush.forget(cells); verdure?.moved(cells.map(([ix, iz]) => [LAND.x0 + ix, LAND.z0 + iz]));
    if (fieldsAll.length) showFields(true);   // (a bed lies on the land, wherever that now is)
    if (placingNow) aimPlacing(placingNow.aimed);
    draw();
}
const landWorld = () => ({ settled: settledFar, wet: (x, z) => shoreFar(x, z) < 0.6, land, net, plots, lane, landmarks, keep: wild.spots.map(w => w.at), pieces: placedAll.map(a => a.piece), trees: [...(garden?.trees ?? []), ...eco.trees.land.map(t => [t.pos[0], t.pos[2]])], rocks: boulders, from: buildNow ? null : (me?.at ?? null), mine: myLand(), tools: ['spade', 'pickaxe'].filter(t => who.has(t)) });
// Where the village stands on the Lantern (quests.js): everyone's own word, counted — it shows on the hill and on the horizon.
function showStand() { far.lean(tallyOf([...reg.people().values()].map(p => soundSheet(p.data.sheet))).leads); far.apply(skyNow()); }
function showNews() {
    const out = [], since = Date.now() - 3 * 86400000;
    for (const [, p] of reg.people()) for (const n of Array.isArray(p.data.news) ? p.data.news : []) if (Array.isArray(n) && n[0] > since && (n[1] === 'found' || n[1] === 'read')) out.push({ at: n[0], who: String(p.name).slice(0, 24), kind: n[1], id: n[2] });
    newsNow = out.sort((a, b) => b.at - a.at).slice(0, 6);
}
registry.then((r) => { reg = r; steadBuilder.resync(); placeBodies(); r.on(() => placeBodies()); showLand(); showPlaced(); showFields(); showNews(); showStand(); who.settle(); r.on(() => { showLand(); showPlaced(); showFields(); showNews(); showStand(); refurnish(); noteSeason(); showBlasts(); bar.fresh(); who.settle(); }); refurnish(); noteSeason(); showBlasts(); });
const placeWorld = () => ({ net, plots, lane, landmarks, keep: wild.spots.map(w => w.at), mine: builder.standing().find(s => s.own)?.house.plot ?? null,
    all: placedAll.map(a => a.piece), from: me ? [me.at[0], me.at[2]] : null, have: myPieces().length, heightAt: land.heightAt });
function stopPlacing() {
    if (!placingNow) return;
    scene.remove(placingNow.ghost); placingNow.ghost.traverse(c => c.geometry?.dispose());
    placingNow = null;
    say(); draw();
}
function startPlacing(id) {
    if (HEAVIES.includes(id)) { readyHeavy(id); return; }   // (the heavy ones are made ready, not put down: heavyplay.js)
    stopPlacing();
    if (!me) { notice('Drop in first: you build where you stand.'); return; }
    const farm = THINGS[id]?.tags.includes('till') ? 'till' : THINGS[id]?.tags.includes('mow') ? 'mow' : id === 'torch' ? 'burn' : farming.CROPS[id] ? 'sow' : null;   // a hoe: beds are tilled; a crop: one's bare beds are sown with it
    const trophy = ISLE && id.startsWith('f.') ? TROPHY_BY_KIND.get(id.slice(2)) : null;
    if (trophy) {
        const why = whyNotDisplay(trophy, who.sheet()?.marks, myRooms());
        if (why) { notice(why); return; }
    }
    const furn = (trophy || THINGS[id]?.tags.includes('furniture')) ? id.slice(2) : null;
    const by = id === 'sod' || id === 'rubble' ? 1 : THINGS[id]?.tags.includes('dig') ? -1 : 0, ghost = furn ? furnitureGhost(furn) : farm ? bedGhost() : by ? blockGhost() : pieceOf(id, 'no');   // by: a block of the land set down (1) or dug away (-1) — or a piece put on it (0)
    ghost.visible = false;
    if (farm === 'mow') ghost.scale.set(3, 1, 3);   // (a stroke of it takes three metres square)
    scene.add(ghost);
    placingNow = { id, by, farm, furn, trophy, yaw: null, q: 0, ghost, at: null, aimed: null, why: furn ? 'Point at the floor of your house.' : 'Point at the ground.' };
    say(); draw();
}
function aimPlacing(at) { aimPlacingGround(at); if (placingNow?.by < 0) aimBuiltDig(placingNow); }   // (a spade, a pickaxe: what is built, if it is what is pointed at)
function aimPlacingGround(at) {
    const p = placingNow;
    if (!p) return;
    p.aimed = at;
    if (p.furn) { aimFurniture(p, at); return; }
    if (p.by) {   // the land: the block pointed at — the top one of its place, or (through one's own eyes) whichever the look goes into: out of the side of a bank, the wall of a pit, the floor or the roof of a tunnel (terrain.js: a hollow)
        // (from above too, Mikko 30.11.2026: "en voi tehdä ovia koska en voi asetella blokkeja ylös": the block under the pointer, side and all —
        // a block is set against the face of the one pointed at, and dug out of the side of a wall)
        const ptr = p.pointer ?? pointerAt, seen = first ? lookBlock(9) : ptr ? lookBlock(camera.position.distanceTo(new THREE.Vector3(...me.at)) + 14, ptr) : null;
        const aim = seen ? (p.by < 0 ? seen.hit : seen.before ?? seen.hit) : !first && at ? [Math.floor(at[0]), Math.floor(at[1]), null] : null;
        p.at = aim ? [aim[0], aim[1]] : null; p.level = null; p.float = null;
        if (seen) p.aimed = seen.at;
        p.ghost.visible = !!p.at;
        { const fill = p.ghost.getObjectByName('fill'), frame = p.ghost.getObjectByName('frame'); if (fill && frame) { fill.visible = !first; frame.visible = first; } }   // (through one's own eyes: the edges of the block only — the whole of it would fill the view)
        if (p.at) {
            const h = land.heightAt(p.at[0] + 0.5, p.at[1] + 0.5), ix = p.at[0] - LAND.x0, iz = p.at[1] - LAND.z0, inside = land.inWorld(ix, iz);
            // a block under the ground: one with ground over it — or the top one where the ground is lower only for what was taken out beneath
            if (inside && p.by < 0 && ((aim[2] !== null && aim[2] < h - 1) || land.piledAt(ix, iz) > h)) p.level = Math.min(aim[2] ?? h - 1, h - 1);
            if (inside && p.by > 0 && ((aim[2] !== null && aim[2] < h && land.hollowAt(ix, iz, aim[2])) || land.takenAt(ix, iz, h))) p.level = aim[2] !== null && aim[2] < h ? aim[2] : h;
            if (inside && p.by > 0 && p.level === null && aim[2] !== null && aim[2] > h) p.float = aim[2];   // up in the air, against the side of another: over a doorway
        }
        if (p.at && p.float !== null) {
            p.why = whyNotFloat(p.at, p.float);
            p.ghost.position.set(p.at[0] + 0.5, p.float + 0.5, p.at[1] + 0.5);
            if (p.told !== '') { p.told = ''; say(); }
            p.why = p.why ?? claimWhy(p.at); paintGhost(p.ghost, p.why ? 'no' : 'ok');
        } else if (p.at && p.level !== null) {
            p.why = whyNotHole([p.at[0], p.at[1], p.level], p.by, { ...landWorld(), holes: myHoles() });
            p.ghost.position.set(p.at[0] + 0.5, p.level + 0.5, p.at[1] + 0.5);
            const b = land.blockAt(p.at[0] + 0.5, p.at[1] + 0.5, p.level), told = p.by < 0 ? `${STUFF[b.stuff].name}${b.fresh ? ', never dug' : ''}${p.level < 0 ? ` · ${-p.level} m down` : ''}` : '';
            if (told !== p.told) { p.told = told; say(); }
            p.why = p.why ?? claimWhy(p.at); paintGhost(p.ghost, p.why ? 'no' : 'ok');
        } else if (p.at) {
            const h = land.heightAt(p.at[0] + 0.5, p.at[1] + 0.5);
            p.why = whyNotLand(p.at, p.by, landWorld());
            p.ghost.position.set(p.at[0] + 0.5, p.by > 0 ? h + 0.5 : h - 0.5, p.at[1] + 0.5);
            const top = land.topAt(p.at[0] + 0.5, p.at[1] + 0.5), told = p.by < 0 ? `${STUFF[top.stuff].name}${top.fresh ? ', never dug' : ''}${top.y < 0 ? ` · ${-top.y} m down` : ''}` : '';
            if (told !== p.told) { p.told = told; say(); }
            p.why = p.why ?? claimWhy(p.at); paintGhost(p.ghost, p.why ? 'no' : 'ok');
        }
        if (p.why !== p.whyWas || !!p.at !== p.atWas) { p.whyWas = p.why; p.atWas = !!p.at; bar.fresh(); }   // (why not, said where one is looking: in hand)
        draw();
        return;
    }
    if (p.farm) {   // a bed: the square metre pointed at — to be tilled, or sown
        p.at = at ? [Math.floor(at[0]), Math.floor(at[1])] : null;
        p.ghost.visible = !!p.at;
        if (p.at) {
            p.why = p.farm === 'mow' ? whyNotMow(p.at, meadowWorld(true)) : p.farm === 'burn' ? whyNotBurn(p.at, meadowWorld(true)) : p.farm === 'till' ? farming.whyNotTill(p.at, fieldWorld()) : farming.whyNotSow(p.at, p.id, fieldWorld());
            p.ghost.position.set(p.at[0] + 0.5, land.heightAt(p.at[0] + 0.5, p.at[1] + 0.5) + 0.01, p.at[1] + 0.5);
            p.why = p.why ?? claimWhy(p.at); paintGhost(p.ghost, p.why ? 'no' : 'ok');
        }
        draw();
        return;
    }
    p.at = at ? [placing.snap(at[0]), placing.snap(at[1])] : null;
    p.ghost.visible = !!p.at;
    if (p.at) {
        p.why = placing.whyNot([p.id, p.at[0], p.at[1], p.q], placeWorld());
        p.ghost.position.set(p.at[0], land.surfaceAt(p.at[0], p.at[1]) + 0.02, p.at[1]); p.ghost.rotation.y = p.q * Math.PI / 4;
        p.why = p.why ?? claimWhy(p.at); paintGhost(p.ghost, p.why ? 'no' : 'ok');
    }
    draw();
}
// HOMESTEADS (claims.js; Mikko 30.11.2026: "pelaajalla voi olla paikka kylässä ja maastossa"): everyone's, as the
// register has them; one's own staked or moved from the list on the ground; each drawn — four stakes and a line round,
// amber for one's own — and nothing dug, built, tilled or set down on another's.
const LAND_BOUNDS = { x0: WORLD.x0, z0: WORLD.z0, wide: WORLD.x1 - WORLD.x0, deep: WORLD.z1 - WORLD.z0 };   // (anywhere in the world)
const settledAway = (x, z) => (x >= LAND.x0 && x < LAND.x0 + LAND.wide && z >= LAND.z0 && z < LAND.z0 + LAND.deep ? Infinity : settledFar(x, z));   // (another village, or the way between: not one's own village's land)
const playersNow = (r) => (r ? [...r.people()].map(([id, p]) => [id, p.name, p.data]) : []);
const residentsNow = (r = reg) => (ISLE ? isle.residents(standOf, claimsOf(playersNow(r), LAND_BOUNDS)) : []);   // (the islanders' houses, as if they had built them)
const claimsNow = () => claimsOf([...residentsNow(), ...playersNow(reg)], LAND_BOUNDS);
const myClaim = () => (reg?.me ? claimsNow().find(c => c.owner === reg.me) ?? null : null);
function claimWhy(at) {
    if (!at || vaultIn) return null;
    const x = Number.isInteger(at[0]) ? at[0] + 0.5 : at[0], z = Number.isInteger(at[1]) ? at[1] + 0.5 : at[1], c = claimAt(claimsNow(), x, z);
    return c && c.owner !== reg?.me ? `That is ${c.name}’s ${ISLE ? 'place' : 'homestead'}.` : null;
}
const claimWorld = () => ({ bounds: LAND_BOUNDS, plots, lane: ISLE ? [] : lane, landmarks, water: (x, z) => net.zoneAt(x, z)?.kind === 'water' || shoreFar(x, z) < 0.6, settled: settledAway, claims: claimsNow(), ...(ISLE ? { common: isle.commonWhy } : {}) });
const whyNotClaimHere = (at) => (!reg?.me ? 'Sign in to Kuukan to stake ground.' : whyNotClaim(at, { ...claimWorld(), owner: reg.me }));
async function stakeClaim(at) {
    const why = whyNotClaimHere(at); if (why) { notice(why); return; }
    const had = myClaim();
    try { await reg.set({ claim: [at[0], at[1], Date.now(), CLAIM.size] }); } catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return; }
    heard.cue('stake'); showClaims(true);
    notice(had ? 'Staked again, here: your homestead is this ground now. What you built on the old one stands where it is.' : `Staked: ${CLAIM.size} metres square, yours. Dig, build, till as you like — nobody else may.`);
}
// PLACING ONE'S HOUSE (the home island; Mikko 26.12.2026: "alussa pitäisi olla kiireetöntä oman talon sijoittelua", "ehkä
// minne vaan"): there are no plots. Build a house, point at the ground: the house as it would stand goes with the
// pointer, its ground round it — green where it may be, red where not —, a click puts it there, and it is drawn on as
// any house is (build.js). Moved the same way, with everything in it.
let siting = null;   // { at, why } while one is choosing
// The odd things of the island (isle/odd.js, oddview.js): when one came is noted once, on one's sheet; the first day has none.
const oddThings = ISLE ? oddView({ scene, groundAt: (x, z) => groundY(x, z), shoreOf: shoreFar, free: (x, z, from) => dryAt(x, z, from) && !homeAt(x, z),
    seen: (p) => { const at = project(p); return !!at && at[0] > -20 && at[1] > -20 && at[0] < canvas.clientWidth + 20 && at[1] < canvas.clientHeight + 20; },
    personOf: () => { const look = peopleHere() && me && keyLook(me.lookKey); return look ? personOf(look, personStuff) : null; } }) : null;
let oddLooked = 0, cameNoted = false;
function oddFrame(seconds, now) {
    if (!oddThings) return;
    if (now - oddLooked > 2000) {
        oddLooked = now;
        const s = who.sheet(), at = s?.done['isle.came'];
        setCame(at);
        if (s && !at && !cameNoted) { cameNoted = true; who.stamp('isle.came').then(ok => { cameNoted = !!ok; }, () => { cameNoted = false; }); }
        relight();   // (the islanders' windows: lit at dusk, dark when they sleep)
    }
    oddThings.frame(seconds, { me: me && !away() ? [me.at[0], me.at[2]] : null, hour: skyNow().hour, house: builder.stead()?.outline ?? null, others: folk.all().map(f => f.at), out: !!me && !vaultIn && !homeAt(me.at[0], me.at[2]) && !builder.mode() && !siting && !buildNow && !fight?.on() });
}
if (ISLE) document.body.classList.add('isle');
let sitDown = null;
const SITE_HOUSE = { ok: new THREE.MeshLambertMaterial({ color: 0xf2e6c8, transparent: true, opacity: 0.62, depthWrite: false }), no: new THREE.MeshLambertMaterial({ color: 0xd9604a, transparent: true, opacity: 0.5, depthWrite: false }) };
function siteHouse() {
    const why = !reg?.me ? 'Sign in to Kuukan to build here.' : null; if (why) { notice(why); return; }
    if (first) setFirst(false);
    if (buildNow) stopBuilding();
    siting = { at: null, why: null }; $('house').textContent = 'Cancel'; document.body.classList.add('siting');
    if (me) { const off = controls.object.position.clone().sub(controls.target); if (off.length() < 34) { controls.object.position.copy(controls.target).add(off.setLength(34)); controls.update(); } }   // (from further off: one is choosing among places)
    notice(builder.stead() ? 'Point at the ground where you would rather live, and click. Everything in the house goes with it.' : 'Point at the ground where you would like to live, and click. Take your time: you can move it later.');
}
function endSiting() { siting = null; document.body.classList.remove('siting'); claimGhost.visible = false; $('house').textContent = builder.stead() ? 'My house' : 'Build a house'; draw(); }
function siteAim(to) {
    if (!to) { claimGhost.visible = false; siting.at = null; draw(); return; }
    const at = [Math.round(to[0]), Math.round(to[1])], had = myClaim(), size = had?.size ?? CLAIM.size, why = whyNotClaim(at, { ...claimWorld(), owner: reg.me }, size);
    siting = { at, why };
    showClaimGhost(at, !why, size);
    const now = builder.stead(), c = had?.at ?? at, o = now ? now.outline.map(p => [p[0] - c[0], p[1] - c[1]]) : [[-4, -3], [4, -3], [4, 3], [-4, 3]], high = now?.height ?? 3;
    const xs = o.map(p => p[0]), zs = o.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), m = (z0 + z1) / 2;
    const shape = new THREE.Shape([[z0, 0], [z1, 0], [z1, high], [m, high + (z1 - z0) * 0.32], [z0, high]].map(([u, v]) => new THREE.Vector2(-u, v)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x0, 0, 0), body = new THREE.Mesh(geo, why ? SITE_HOUSE.no : SITE_HOUSE.ok);
    body.position.set(at[0], standOf(o.map(p => [p[0] + at[0], p[1] + at[1]])).base, at[1]); body.renderOrder = 12;
    claimGhost.add(body); draw();
}
async function siteHere(to) {
    siteAim(to);
    if (!siting.at) return;
    if (siting.why) { notice(siting.why); return; }
    const at = siting.at, had = myClaim(), house = builder.stead(), patch = { claim: [at[0], at[1], had?.when ?? Date.now(), had?.size ?? CLAIM.size] };
    if (had && house) {
        const dx = at[0] - had.at[0], dz = at[1] - had.at[1], outline = house.outline.map(p => [p[0] + dx, p[1] + dz]), s = standOf(outline), { base, foot, ...look } = house, rooms = myRooms();
        patch.homestead = { ...look, outline, ...(s.base ? { base: s.base } : {}), ...(s.foot > 0.05 ? { foot: s.foot } : {}) };
        if (rooms.homestead) patch.rooms = { ...rooms, homestead: rooms.homestead.map(([kind, x, z, ...rest]) => [kind, x + dx, z + dz, ...rest]) };
    }
    endSiting();
    try { await reg.set(patch); } catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return; }
    heard.cue('house_up'); showClaims(true); steadBuilder.resync(); endSiting();
    if (had && house) { notice('There. Everything is where you left it, only somewhere else.'); return; }
    if (builder.startStead()) notice('This is your place. Drag the corners to shape the house, choose its floors and look, then Done.');
}
canvas.addEventListener('pointermove', (e) => { if (siting) siteAim(groundAt(e)); });
canvas.addEventListener('pointerdown', (e) => { sitDown = siting && e.button === 0 ? [e.clientX, e.clientY] : null; }, true);
canvas.addEventListener('pointerup', (e) => { if (!siting || !sitDown) return; const still = Math.hypot(e.clientX - sitDown[0], e.clientY - sitDown[1]) <= 6; sitDown = null; if (still) { e.stopImmediatePropagation(); siteHere(groundAt(e)); } }, true);
addEventListener('keydown', (e) => { if (siting && e.key === 'Escape') { e.stopImmediatePropagation(); endSiting(); } }, true);
// What one's homestead offers (its stakes, its sign): its house — built, or changed — and the ground itself.
function homesteadRows() {
    const has = !!builder.stead();
    return [
        [has ? 'Change the house' : 'Build a house here', () => { if (!builder.startStead()) notice('No room for a house there.'); }, 'main'],
        ...(() => {   // the ground grown a step, for coins — if it fits where it is
            const c = myClaim(); if (!c) return [];
            const next = CLAIM.sizes[CLAIM.sizes.indexOf(c.size) + 1]; if (!next) return [];
            const cost = CLAIM.cost[next], why = whyNotClaim(c.at, { ...claimWorld(), owner: reg.me }, next), coins = who.sheet() ? coinsOf(who.sheet()) : 0;
            const label = `Grow it to ${next} × ${next} m — ${cost} coins`;
            if (why) return [[`${label} — ${why.replace(/\.$/, '').toLowerCase()}`, () => notice(why), 'dim']];
            if (coins < cost) return [[`${label} — you have ${coins}`, () => notice(`It costs ${cost} coins to stake so much more ground. You have ${coins}.`), 'dim']];
            return [[label, async () => { if (!(await who.grant({ coins: -cost }))) return; try { await reg.set({ claim: [c.at[0], c.at[1], c.when, next] }); } catch { return; } showClaims(true); heard.cue('clunk'); notice(`The stakes moved out: ${next} metres square of it now, yours.`); }]];
        })(),
        ...(ISLE && has ? [['Move the house', () => siteHouse()]] : []),
        ...(has ? [['Take the house down', () => { steadBuilder.start(); steadBuilder.remove(); notice('Taken down. The ground is bare again — what you built of blocks stands.'); }, 'dim']] : []),
        ['Give up this ground', () => giveUpClaim(), 'danger'],
    ];
}
async function giveUpClaim() { try { await reg.set({ claim: null }); } catch { return; } showClaims(true); notice('The stakes pulled up. The ground is anyone’s again — what you built on it still stands.'); }
const claimDrawn = new THREE.Group(); scene.add(claimDrawn);
const STAKE = new THREE.BoxGeometry(0.16, 1.3, 0.16), STAKE_TOP = new THREE.BoxGeometry(0.24, 0.12, 0.24), WOOD = new THREE.MeshLambertMaterial({ color: 0x7a5a36, flatShading: true });
const MINE_C = new THREE.MeshBasicMaterial({ color: 0xffc24a, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }), THEIRS_C = new THREE.MeshBasicMaterial({ color: 0x8fd8e8, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false });
function edgeOf(rect, mat, group, lift = 0.05) {   // the line round: a slat a metre long at a time, on the ground as it lies
    const pts = [];
    for (let x = rect.x0; x < rect.x1; x++) pts.push([x + 0.5, rect.z0, 1, 0], [x + 0.5, rect.z1, 1, 0]);
    for (let z = rect.z0; z < rect.z1; z++) pts.push([rect.x0, z + 0.5, 0, 1], [rect.x1, z + 0.5, 0, 1]);
    const geo = new THREE.BoxGeometry(1, 0.03, 0.06), m = new THREE.InstancedMesh(geo, mat, pts.length), o = new THREE.Object3D();
    pts.forEach(([x, z, ax], i) => { o.position.set(x, groundY(x, z) + lift, z); o.rotation.set(0, ax ? 0 : Math.PI / 2, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.renderOrder = 3; m.frustumCulled = false; group.add(m);
}
let claimsKey = '', claimsLooked = 0;
function showClaims(force = false) {
    const all = claimsNow().filter(c => !isle.isResident(c.owner)), k = all.map(c => c.owner + c.at.join(',')).join(';');
    if (k === claimsKey && !force) return;
    claimsKey = k;
    for (const o of [...claimDrawn.children]) { claimDrawn.remove(o); if (o.isInstancedMesh) o.geometry.dispose(); }
    for (const p of signPlates) p.el.remove(); signPlates = [];
    for (const c of all) {
        const mine = c.owner === reg?.me, mat = mine ? MINE_C : THEIRS_C;
        for (const [x, z] of [[c.rect.x0, c.rect.z0], [c.rect.x1, c.rect.z0], [c.rect.x0, c.rect.z1], [c.rect.x1, c.rect.z1]]) {
            const y = groundY(x, z), s = new THREE.Mesh(STAKE, WOOD), top = new THREE.Mesh(STAKE_TOP, mine ? MINE_C : THEIRS_C);
            s.position.set(x, y + 0.65, z); s.castShadow = true; top.position.y = 0.7; s.add(top); claimDrawn.add(s);
        }
        edgeOf(c.rect, mat, claimDrawn);
        // its sign: a post and a board at the middle of its front, and its name over it (Mikko 30.11.2026: "kukaan ei tajua
        // painaa jotain paalua. pitää olla joku tontin ikoni josta selkeästi avautuu menu")
        const sx = (c.rect.x0 + c.rect.x1) / 2, sz = c.rect.z1, sy = groundY(sx, sz), post = new THREE.Mesh(STAKE, WOOD), board = new THREE.Mesh(SIGN_BOARD, WOOD), band = new THREE.Mesh(SIGN_BAND, mine ? MINE_C : THEIRS_C);
        post.position.set(sx, sy + 0.65, sz); post.scale.y = 1.25; board.position.set(sx, sy + 1.45, sz + 0.06); band.position.set(sx, sy + 1.45, sz + 0.12); post.castShadow = board.castShadow = true;
        claimDrawn.add(post, board, band);
        const plate = document.createElement('div'); plate.className = 'plate' + (mine ? ' own' : ''); plate.textContent = ISLE ? (mine ? 'My place' : `${c.name}’s place`) : mine ? 'My homestead' : `${c.name}’s homestead`;
        if (mine) { const b = document.createElement('button'); b.type = 'button'; b.className = 'plate-go'; b.textContent = ISLE ? '⋯' : 'Homestead ⋯'; b.addEventListener('click', (e) => { e.stopPropagation(); showMenu(ISLE ? 'Your place' : 'Your homestead', homesteadRows(), e); }); plate.append(b); }
        $('build').append(plate); signPlates.push({ el: plate, at: [sx, sy + 2.2, sz] });
    }
    draw();
}
const SIGN_BOARD = new THREE.BoxGeometry(1.3, 0.55, 0.08), SIGN_BAND = new THREE.BoxGeometry(1.1, 0.08, 0.02);
let signPlates = [];   // [{ el, at }]: the names over the homesteads' signs, put where they are on the screen each frame
const extraPlates = [];   // (and others' that stand: the Hole's)
function signFrame() {
    for (const p of [...signPlates, ...extraPlates]) {
        const near = me && Math.hypot(p.at[0] - me.at[0], p.at[2] - me.at[2]) < 70, at = near && !vaultIn ? project(p.at) : null;
        p.el.style.display = at ? '' : 'none';
        if (at) p.el.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px) translate(-50%, -100%)`;
    }
}
const claimGhost = new THREE.Group(); claimGhost.visible = false; scene.add(claimGhost);
const GHOST_OK = new THREE.MeshBasicMaterial({ color: 0x4de2ff, transparent: true, opacity: 0.8, depthTest: false, toneMapped: false }), GHOST_NO = new THREE.MeshBasicMaterial({ color: 0xff6b6b, transparent: true, opacity: 0.8, depthTest: false, toneMapped: false });
function showClaimGhost(at, ok, size = CLAIM.size) {
    for (const o of [...claimGhost.children]) { claimGhost.remove(o); o.geometry?.dispose(); }
    edgeOf(rectOf(at, size), ok ? GHOST_OK : GHOST_NO, claimGhost, 0.08);
    claimGhost.children.forEach(o => { o.renderOrder = 13; });
    claimGhost.visible = true; draw();
}
// THE WAYS' EDGES: the village's lanes and the paths between the villages (core/roads.js draws them, crisp) thinned
// out into the grass at their sides (ribbon.js) — so that they sit in the country.
// (Mikko 30.11.2026, of the first of it: "kadut on vähän outoja vielä" — each piece of a lane had its own band, square
// at its ends: at a joint a step, where the lane narrowed a corner, and at a crossing a band laid over the other lane.
// Now: the pieces that run on into each other are one band, its width eased from one to the next over some metres,
// and nothing of it lies on a lane's own surface.)
{
    const lanes = [...net.segments.values()].filter(s => s.profile === 'lane');
    const halfOf = (seg) => (seg.width ?? PROFILES.lane.width) / 2;
    const ptsOf = new Map(lanes.map(seg => [seg.id, bz.sample(net.curve(seg), Math.max(4, Math.ceil(bz.length(net.curve(seg), 8) / 1.5))).map(p => [p[0], p[2], halfOf(seg)])]));
    // (a node by where it is: two lanes are laid end to end without a node between them as often as with one)
    const spot = (id) => { const p = net.nodes.get(id).pos; return Math.round(p[0] * 2) + ',' + Math.round(p.at(-1) * 2); };
    const ends = new Map(lanes.map(seg => [seg.id, [spot(seg.a), spot(seg.b)]]));
    const at = new Map();   // where → the lanes that end there
    for (const seg of lanes) for (const n of ends.get(seg.id)) { if (!at.has(n)) at.set(n, []); at.get(n).push(seg); }
    const done = new Set(), lines = [];
    for (const first of lanes) {
        if (done.has(first.id)) continue;
        done.add(first.id);
        let pts = [...ptsOf.get(first.id)];
        const ids = new Set([first.id]);   // (the lanes it is of: keep, below)
        // on from either end, while the way goes straight on through a node only two lanes meet at
        for (const fromEnd of [true, false]) {
            let node = ends.get(first.id)[fromEnd ? 1 : 0];
            for (;;) {
                const here = at.get(node) ?? [], next = here.length === 2 ? here.find(s => !done.has(s.id)) : null;
                if (!next) break;
                done.add(next.id); ids.add(next.id);
                const [na, nb] = ends.get(next.id), p = na === node ? ptsOf.get(next.id) : [...ptsOf.get(next.id)].reverse();
                pts = fromEnd ? [...pts, ...p.slice(1)] : [...[...p].reverse().slice(0, -1), ...pts];
                node = na === node ? nb : na;
            }
        }
        // a change of width eased over some metres either side of where it changes
        const eased = pts.map((p, i) => { let s = 0; for (let k = i - 4; k <= i + 4; k++) s = Math.max(s, pts[Math.max(0, Math.min(pts.length - 1, k))][2] * (1 - Math.abs(k - i) / 5) + p[2] * (Math.abs(k - i) / 5)); return [p[0], p[1], s, Math.min(p[2], pts[Math.max(0, i - 1)][2], pts[Math.min(pts.length - 1, i + 1)][2])]; });   // [x, z, as wide as it is drawn here, as wide as the lane is (where it changes, the narrower: nothing left between)]
        eased.of = ids; lines.push(eased);
    }
    // where a lane's own surface is (with a little of its edge to spare): nothing of the bands
    const surfaces = lanes.map(seg => { const l = ptsOf.get(seg.id), h = halfOf(seg), xs = l.map(p => p[0]), zs = l.map(p => p[1]); return { id: seg.id, l, h, box: [Math.min(...xs) - h, Math.min(...zs) - h, Math.max(...xs) + h, Math.max(...zs) + h] }; });
    const keep = (x, z, line) => {   // (another lane's: its own is under it already)
        for (const s of surfaces) {
            if (line?.of?.has(s.id) || x < s.box[0] || x > s.box[2] || z < s.box[1] || z > s.box[3]) continue;
            for (let i = 1; i < s.l.length; i++) {
                const a = s.l[i - 1], b = s.l[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
                if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < s.h - 0.15) return 0;
            }
        }
        return 1;
    };
    const m = ribbonOf(lines, { feather: 1.1, inset: 0.05, solid: false, color: 0xb7a37f, most: 0.85, keep, ground: (x, z) => groundY(x, z), lift: 0.09 });
    if (m) scene.add(m);
}
// ROADS one lays oneself (Mikko 30.11.2026: "rakentelemaan teitä tänne"): from the list on the ground, "Lay a road from
// here", then a click for every bend — on to the next, as far as one likes — and done from the hand (Put away). Kept on
// one's part of the register (roads: [[[x, z], …], …]), everyone's drawn alike: gravel in the middle, thinning out at
// its sides. Not over the water, nor across another's homestead.
const ROAD = { half: 1.1, feather: 0.9, most: 40, points: 400, leg: 40, color: 0xd9c8a4 };
let roadDraft = null, roadsKey = '', roadsDrawn = null, roadPreview = null, roadCells = new Set();   // roadCells: the square metres a road lies on ('x,z'): no grass comes up through it (lush.js bare)
const soundRoads = (raw) => (Array.isArray(raw) ? raw.filter(r => Array.isArray(r) && r.length >= 2 && r.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))).slice(0, ROAD.most) : []);
const myRoads = () => (reg?.me ? soundRoads(reg.people().get(reg.me)?.data.roads) : []);
function showRoads(force = false) {
    const all = reg ? [...reg.people().values()].flatMap(p => soundRoads(p.data.roads)) : [], k = JSON.stringify(all);
    if (k === roadsKey && !force) return;
    roadsKey = k;
    if (roadsDrawn) { scene.remove(roadsDrawn); roadsDrawn.geometry.dispose(); }
    roadsDrawn = ribbonOf(all, { half: ROAD.half, feather: ROAD.feather, color: ROAD.color, ground: (x, z) => groundY(x, z), lift: 0.04, map: gravel() });
    roadCells = new Set(); for (const r of all) for (const [x, z] of densify(r, 0.5)) for (let a = -ROAD.half; a <= ROAD.half; a += 0.5) for (let b = -ROAD.half; b <= ROAD.half; b += 0.5) if (a * a + b * b <= ROAD.half * ROAD.half) roadCells.add(Math.floor(x + a) + ',' + Math.floor(z + b));
    bareGrass();
    if (roadsDrawn) scene.add(roadsDrawn);
    draw();
}
function roadWhy(at) {
    if (!at) return 'Point at the ground.';
    if (net.zoneAt(at[0], at[1])?.kind === 'water' || shoreFar(at[0], at[1]) < 0.6) return 'Not across the water: a bridge is another thing.';
    const c = claimAt(claimsNow(), at[0], at[1]); if (c && c.owner !== reg?.me) return `That is ${c.name}’s ${ISLE ? 'place' : 'homestead'}.`;
    const last = roadDraft?.pts.at(-1); if (last && Math.hypot(at[0] - last[0], at[1] - last[1]) > ROAD.leg) return `A bend at most every ${ROAD.leg} metres: closer.`;
    if (myRoads().reduce((n, r) => n + r.length, 0) + (roadDraft?.pts.length ?? 0) >= ROAD.points) return 'You have laid all the road you may. Take some up first.';
    return null;
}
function startRoad(at) {
    if (myRoads().length >= ROAD.most) { notice(`You have laid ${ROAD.most} roads. Take one up first.`); return; }
    roadDraft = { pts: [[Math.round(at[0] * 10) / 10, Math.round(at[1] * 10) / 10]] };
    notice('Laying a road: click where it bends, and on — put it away (below) when it is done.');
    bar.fresh(); previewRoad(at);
}
function previewRoad(to) {
    if (roadPreview) { scene.remove(roadPreview); roadPreview.geometry.dispose(); roadPreview = null; }
    if (!roadDraft) return;
    const pts = to ? [...roadDraft.pts, to] : roadDraft.pts;
    roadPreview = ribbonOf([pts], { half: ROAD.half, feather: 0.3, color: to && roadWhy(to) ? 0xff6b6b : 0x4de2ff, ground: (x, z) => groundY(x, z), lift: 0.06 });
    if (roadPreview) { roadPreview.material.opacity = 0.55; scene.add(roadPreview); }
    draw();
}
function bendRoad(at) {
    const why = roadWhy(at); if (why) { notice(why); return; }
    roadDraft.pts.push([Math.round(at[0] * 10) / 10, Math.round(at[1] * 10) / 10]);
    heard.cue('road_bend'); previewRoad(null); bar.fresh();
}
async function finishRoad() {
    const d = roadDraft; roadDraft = null; previewRoad(null);
    if (!d || d.pts.length < 2) { bar.fresh(); return; }
    try { const all = myRoads(); if (d.replace !== undefined && all[d.replace]) all[d.replace] = d.pts; else all.push(d.pts); await reg.set({ roads: all.slice(-ROAD.most) }); } catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); }
    bar.fresh(); showRoads(true);
    const long = d.pts.reduce((n, p, i) => n + (i ? Math.hypot(p[0] - d.pts[i - 1][0], p[1] - d.pts[i - 1][1]) : 0), 0);
    notice(`A road laid: ${Math.round(long)} metres of it.`);
}
// THE CROW THAT STEALS (thief.js — Mikko 1.12.2026: "Keksitään jotain kepeää ja kivaa ja hauskaa act 1"): out in
// the open by day it comes down beside one, eyes the bag, and — unless shooed — takes the shiniest thing in it and is
// off home with it, a flight at a time, waiting each time for one to catch up. Its tree is a dead one a way out of the
// village (NEST, the same for everyone); what it took is up there (one's `nest`), with the village's own lost things
// the first time anyone looks — to give back, each to whose it is.
const NEST = (() => {
    const mid = lane[Math.floor(lane.length / 2)], rand = sequenceOf(20261202);
    const trees = [...eco.trees.land, ...eco.trees.wild].filter(t => Math.hypot(t.pos[0] - mid[0], t.pos[2] - mid[1]) < 140);
    const keepOff = [...ECO_KEEP, ...(HOLE ? [{ at: HOLE.mid, r: 10 }] : []), ...wild.spots.map(w => ({ at: w.at, r: 4 }))];
    for (let n = 0; n < 500; n++) {
        const a = rand() * Math.PI * 2, r = ISLE ? 20 + rand() * 70 : 70 + rand() * 45, x = mid[0] + Math.cos(a) * r, z = mid[1] + Math.sin(a) * r;
        if (settledFar(x, z) < 14 || shoreFar(x, z) < 8 || net.zoneAt(x, z)?.kind === 'water' || fromVillage(x, z, villageWorld) < 14) continue;
        if (keepOff.some(k => Math.hypot(x - k.at[0], z - k.at[1]) < k.r + 4) || boulders.some(b => Math.hypot(x - b.at[0], z - b.at[2]) < b.r + 3) || trees.some(t => Math.hypot(x - t.pos[0], z - t.pos[2]) < 2.5)) continue;
        if (n < 350 && eco.woodAt(x, z) < 0.15) continue;   // (at the edge of a wood, if it can be)
        const ys = [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].map(([dx, dz]) => eco.groundAt(x + dx, z + dz));
        if (Math.max(...ys) - Math.min(...ys) > 1.2) continue;
        return { at: [x, z], high: 3.1 };
    }
    return { at: [mid[0] + 90, mid[1]], high: 3.1 };
})();
const nestLook = (() => {
    const g = new THREE.Group(), bark = new THREE.MeshLambertMaterial({ color: 0x5c5046, flatShading: true }), twig = new THREE.MeshLambertMaterial({ color: 0x3a2e22, flatShading: true });
    const y = eco.groundAt(NEST.at[0], NEST.at[1]), H = NEST.high;
    const box = (w, h, d, mat, at, rot = [0, 0, 0]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(...at); m.rotation.set(...rot); m.castShadow = true; g.add(m); return m; };
    box(0.36, H + 0.7, 0.36, bark, [0, (H + 0.7) / 2, 0], [0.03, 0.4, -0.04]);   // the trunk, dead, its top broken off
    box(0.13, 1.5, 0.13, bark, [0.45, H - 0.7, 0.05], [0, 0, -0.75]); box(0.11, 1.2, 0.11, bark, [-0.38, H - 0.2, -0.1], [0.2, 0, 0.85]); box(0.08, 0.7, 0.08, bark, [0.1, H + 0.9, 0.25], [0.5, 0, 0.2]);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.3, 0.24, 9), twig); bowl.position.set(0, H + 0.02, 0); bowl.castShadow = true; g.add(bowl);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(0.62, 0.05, 0.05, twig, [Math.cos(a) * 0.36, H + 0.1 + (i % 3) * 0.035, Math.sin(a) * 0.36], [0.25 * (i % 2 ? 1 : -1), a + 1.2, 0.15]); }
    const glint = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), new THREE.MeshBasicMaterial({ color: 0xffe08a, toneMapped: false })); glint.position.set(0.12, H + 0.2, 0.05); g.add(glint);
    g.position.set(NEST.at[0], y, NEST.at[1]);
    scene.add(g);
    return { g, glint, y };
})();
const myNest = () => soundNest(reg?.me ? reg.people().get(reg.me)?.data.nest : null);
const glintsInNest = () => { const s = who.sheet(); return heldIn(myNest()) > 0 || (!!s && !s.marks['crow.nest']); };
let thiefNow = null, thiefRig = null, thiefCarry = null, thiefOut = 0, thiefLooked = 0, thiefCawed = 0;
const thiefGroup = new THREE.Group(); scene.add(thiefGroup);
const thiefIdle = () => !!me && !away() && !vaultIn && me.at[1] > land.baseAt(me.at[0], me.at[2]) - 1.5 && !cutNow && !buildNow && !fishingNow && !heavyNow && !fight?.on() && !who.resting() && !!reg?.me && !!who.sheet() && (h => h >= 7 && h < 19)(skyNow().hour);
function comeThief() {
    if (thiefNow || !me) return false;
    const a = Math.random() * Math.PI * 2;
    thiefNow = thiefOf({ at: [me.at[0] + Math.cos(a) * THIEF.from, me.at[2] + Math.sin(a) * THIEF.from], seed: 7 });
    if (!thiefRig) {
        thiefRig = rigOf('crow', 7); thiefRig.root.scale.setScalar(1.5); thiefGroup.add(thiefRig.root);   // (a big one: it has done well for itself)
        thiefCarry = new THREE.Mesh(new THREE.OctahedronGeometry(0.055), new THREE.MeshBasicMaterial({ color: 0xffe08a, toneMapped: false })); thiefGroup.add(thiefCarry);
    }
    return true;
}
const compassTo = (to) => { const a = Math.atan2(to[0] - me.at[0], -(to[1] - me.at[2])); return ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]; };
const cawAt = (c) => { const now = performance.now(); if (now - thiefCawed < 2500) return; thiefCawed = now; heard.cue('crow_caw', [c.at[0], groundY(c.at[0], c.at[1]) + c.up, c.at[1]]); };
async function thiefTakes(c) {
    c.state = 'grab';   // (while it is being kept: thief.js does nothing with it)
    const thing = shinyOf(who.sheet(), { held: who.held() });
    if (!thing) { c.state = 'snatch'; shoo(c, [me.at[0], me.at[2]]); thiefLooked = performance.now() + 15 * 60000; notice('The crow puts its head in your bag, finds nothing it likes, and leaves, unimpressed.'); return; }
    if (!(await who.put(thing, -1, { nest: nestWith(myNest(), thing) }))) { c.state = 'snatch'; shoo(c, [me.at[0], me.at[2]]); return; }
    c.thing = thing;
    run(c, legsOf(c.at, NEST.at, { free: (x, z) => net.zoneAt(x, z)?.kind !== 'water' && shoreFar(x, z) > 1.5 && !homeAt(x, z) }));
    cawAt(c); bar.fresh();
    notice(`The crow has taken your ${plainName(thing).toLowerCase()}! It is off with it — after it. It waits for you each time it comes down.`);
}
function thiefSaid(c, ev) {
    if (ev === 'landed') { cawAt(c); notice('A crow has come down beside you. It is looking at your bag, not at you. (Shoo it — or see what it does.)'); }
    else if (ev === 'took') thiefTakes(c);
    else if (ev === 'perched' || ev === 'off') cawAt(c);
    else if (ev === 'lost') notice(`You have lost the crow. It went off ${compassTo(NEST.at)} with your ${plainName(c.thing).toLowerCase()} — crows keep to one tree, and come back to it.`);
    else if (ev === 'home' && Math.hypot(NEST.at[0] - me.at[0], NEST.at[1] - me.at[2]) < 60) { cawAt(c); notice(`It has gone up into a dead tree, to a nest in the top of it. Your ${plainName(c.thing).toLowerCase()} is up there now.`); }
}
function thiefFrame(seconds) {
    if (!me) return;
    nestLook.glint.visible = !vaultIn && glintsInNest();
    if (nestLook.glint.visible) { nestLook.glint.rotation.y += seconds * 2; nestLook.glint.scale.setScalar(0.8 + 0.4 * Math.abs(Math.sin(performance.now() / 300))); }
    if (!thiefNow) {
        if (!thiefIdle()) return;
        thiefOut += seconds;
        const now = performance.now();
        if (now < thiefLooked) return;
        thiefLooked = now + 5000;
        const nest = myNest();
        if (!mayCome(nest, { out: thiefOut })) return;
        if (nest.at && Math.random() > THIEF.tries * 5 / THIEF.looks) return;   // (looked every five seconds: so likely, every two minutes)
        comeThief();
        return;
    }
    const c = thiefNow;
    thiefRig.root.visible = !vaultIn; thiefCarry.visible = !vaultIn && !!c.thing;
    if (vaultIn) return;   // (it waits)
    const ev = thiefStep(c, Math.min(seconds, 0.1), { me: [me.at[0], me.at[2]], nest: NEST });
    if (ev) thiefSaid(c, ev);
    if (c.state === 'gone') { thiefNow = null; thiefRig.root.visible = false; thiefCarry.visible = false; return; }
    const y = (c.state === 'nest' ? nestLook.y : groundY(c.at[0], c.at[1])) + c.up;
    thiefRig.root.position.set(c.at[0], 0, c.at[1]); thiefRig.root.rotation.y = c.yaw;
    thiefRig.pose(animalPose(poseState(c)), y);
    thiefCarry.position.set(c.at[0] + Math.sin(c.yaw) * 0.2, y + 0.2, c.at[1] + Math.cos(c.yaw) * 0.2); thiefCarry.rotation.y += seconds * 4;
}
function shooThief() {
    if (!thiefNow || !me) return;
    if (shoo(thiefNow, [me.at[0], me.at[2]])) { act('wave'); cawAt(thiefNow); thiefLooked = performance.now() + 10 * 60000; notice('Shoo! It goes, complaining, to think it over somewhere else. It will be back another day.'); }
    else notice('It has what it came for. A shout is nothing to it now.');
}
// Up the tree, and into the nest: what it took, back — and, the first time, what it took from the village before one came.
async function rummageNest() {
    const s = who.sheet();
    if (!s) { notice('Sign in to Kuukan to be someone here.'); return; }
    const nest = myNest(), first = !s.marks['crow.nest'], things = {};
    for (const [id, n] of nest.took) things[id] = (things[id] ?? 0) + n;
    if (first) for (const id of ['sock', 'thimble', 'spring']) things[id] = 1;
    if (!Object.keys(things).length) { notice('Twigs, a ring-pull, a blue thread, and a great deal of nerve. Nothing of yours.'); return; }
    acting('gather');
    if (!(await who.grant({ coins: first ? 14 : 0, things, mark: first ? 'crow.nest' : null }, { nest: { took: [], at: nest.at, back: Date.now() } }))) return;
    if (thiefNow) scatter(thiefNow, [me.at[0], me.at[2]]);
    heard.cue('crow_caw', [NEST.at[0], nestLook.y + NEST.high, NEST.at[1]]); bar.fresh();
    const yours = nest.took.map(([id, n]) => `${n > 1 ? n + ' × ' : 'your '}${plainName(id).toLowerCase()}`).join(', ');
    notice(first ? `Up the tree, in the nest: ${yours ? yours + ', ' : ''}fourteen old coins, a grey sock, a silver thimble, and a bright spring off nothing in particular. The village’s, those last — somebody will be glad of each. The crow watches from a branch and says something rude.`
        : `Up the tree, in the nest: ${yours}. Yours again. The crow says something rude about it.`);
}
// What was the village's, given back to whose it is (things.js: sock, thimble, spring).
const LOST = {
    hollis: ['sock', '“My third sock.” Hollis holds it up to the light, satisfied. “People ask why a man needs three. People have never walked this lane in January.” He presses some coins on you and will not hear no.'],
    wren: ['thimble', 'Wren puts the thimble straight on, though she is not sewing. “I have blamed Juno for this for a year,” she says. “Now I shall have to un-blame her, and she will enjoy it.” She pays you for your trouble.'],
    juno: ['spring', 'Juno holds the spring up to one eye. “That’s it. That’s the one.” She does not say what it is off. She pays you, and gives the crow’s tree a long look.'],
};
async function giveBack(npcId) {
    const [id, says] = LOST[npcId];
    if (!who.count(id)) return;
    if (!(await who.grant({ coins: 8, things: { [id]: -1 }, mark: 'lost.' + id }))) return;
    acting('give'); heard.cue('ui_coins'); bar.fresh();
    notice(says + ' (+8 coins)');
}
// THE HOLE, drawn: a sign at its edge — its depth on it, kept up as it is dug — and, once it goes through, the dark at the bottom.
const holeLook = (() => {
    if (!HOLE) return null;
    const g = new THREE.Group(), y = groundY(HOLE.sign[0], HOLE.sign[1]);
    const post = new THREE.Mesh(STAKE, WOOD), board = new THREE.Mesh(SIGN_BOARD, WOOD);
    post.position.set(HOLE.sign[0], y + 0.65, HOLE.sign[1]); post.scale.y = 1.25; board.position.set(HOLE.sign[0], y + 1.45, HOLE.sign[1]); board.lookAt(HOLE.mid[0], y + 1.45, HOLE.mid[1]); board.rotateY(Math.PI);
    post.castShadow = board.castShadow = true; g.add(post, board);
    const dark = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.04, 0.86), new THREE.MeshBasicMaterial({ color: 0x030405 })); dark.visible = false; g.add(dark);
    scene.add(g);
    const plate = document.createElement('div'); plate.className = 'plate hole-plate'; $('build').append(plate);
    extraPlates.push({ el: plate, at: [HOLE.sign[0], y + 2.3, HOLE.sign[1]] });
    return { g, dark, plate, depth: 0, through: false, cell: null };
})();
showHole();   // (as it lies before anyone has dug: four metres)
function showHole(fresh = false) {
    if (!holeLook) return;
    let depth = 0, cell = null;
    for (const [x, z] of HOLE.pit) { const d = -land.heightAt(x + 0.5, z + 0.5); if (d > depth) { depth = d; cell = [x + 0.5, z + 0.5]; } }
    const was = holeLook.through;
    holeLook.depth = depth; holeLook.cell = cell; holeLook.through = depth >= HOLE.through;
    holeLook.plate.textContent = `THE HOLE · ${depth} m · ${holeLook.through ? 'THROUGH' : 'DO NOT STOP'}`;
    holeLook.dark.visible = holeLook.through;
    if (holeLook.through) holeLook.dark.position.set(cell[0], land.heightAt(cell[0], cell[1]) + 0.025, cell[1]);
    if (holeLook.through && !was && fresh && me && Math.hypot(cell[0] - me.at[0], cell[1] - me.at[2]) < 12) { heard.cue('stairs_down'); notice('The shovel goes through into nothing. Cold air comes up out of the hole, and a hum, from a long way down. Something is under the village.'); }
}
function climbDownHole() {
    if (!holeLook?.through) return;
    const [x, z] = holeLook.cell;
    if (Math.hypot(me.at[0] - x, me.at[2] - z) > 2.4 || Math.abs(me.at[1] - land.heightAt(x, z)) > 1.6) { notice('Get down to it first: it is at the very bottom.'); return; }
    enterVault('deep', { deep: { hour: hourOf(), floor: 1 }, back: [HOLE.back[0], 0, HOLE.back[1] + 1.2] });
}
const holeSays = () => holeLook.through
    ? `THE HOLE. ${holeLook.depth} m. THROUGH. Underneath, in yet another hand: “Told you.” Cold air comes up out of it, and a hum.`
    : `THE HOLE. ${holeLook.depth} m. DO NOT STOP. Underneath, in other hands: “Whose is this?” — “Nobody’s.” — “Then keep going.” Earth all the way down, they say. Bring a shovel.`;
// WHAT IS HEARD ROUND ONE (soundfiles.js — Mikko 1.12.2026: the sounds made in ComfyUI): the woods, the water near,
// the rain and its thunder, a fire one sits by, the Deep, a vault, a wheel turning, a monolith — each going round in a
// slot of its own, louder the nearer; what is under one's feet; and what the animals and the village's own say.
let soundLooked = 0;
const saidBy = new Map();   // an animal's id → { state, at } — what it last said, and when
const SAYS = {   // a state an animal has just come into → what it says (and how often, at most)
    flee: { hare: 'hare_flee', squirrel: 'hare_flee', fox: 'hare_flee', tanuki: 'hare_flee', badger: 'hare_flee', roe: 'deer_alarm', sika: 'deer_alarm', boar: 'boar_squeal', moose: 'moose_call', crow: 'crow_caw' },
    fly: { crow: 'crow_caw', owl: 'owl_hoot' },
    stare: { bear: 'bear_growl', wolf: 'wolf_snarl', boar: 'boar_grunt', moose: 'moose_call' },
    charge: { bear: 'bear_roar', wolf: 'wolf_snarl', boar: 'boar_squeal', moose: 'moose_call' },
    gesture: { wolf: 'wolf_howl', owl: 'owl_hoot', boar: 'boar_grunt', moose: 'moose_call', fox: 'fox_call', crow: 'crow_caw' },
    down: { '*': 'animal_fall' },
};
let villageSaid = 0, gullAt = 0;
function soundscape(now) {
    if (!started || heard.isQuiet() || now - soundLooked < 600 || !me) return;
    soundLooked = now;
    const x = me.at[0], z = me.at[2], sky = skyNow(), F = soundFiles;
    // the woods by day, the water near, the weather
    const woods = !vaultIn && !sky.night && eco.woodAt(x, z) > 0.5;
    F.loop('woods', woods ? 'amb_forest' : null, { fade: 4 }); F.level('ambience', woods || vaultIn ? 0 : 1);   // (one bed of air at a time: the woods instead of the open day)
    const pond = Math.hypot((x - POND.at[0]) / POND.rx, (z - POND.at[1]) / POND.rz), shore = shoreFar(x, z);
    const water = vaultIn || ISLE ? null : pond < 3 ? 'amb_pond' : shore < 30 ? 'amb_river' : null;
    if (ISLE) {   // the pond, a stream, or else the sea — and the gulls over it, by day
        const by = Math.hypot(x - isle.POND_AT[0], z - isle.POND_AT[1]), fresh = away() ? 60 : isle.freshFar(x, z), of = by < 22 ? ['amb_pond', 1 - Math.max(0, by - 10) / 12] : fresh < 9 ? ['amb_river', 1 - fresh / 9] : shore < 45 ? ['amb_beach', 1 - shore / 45] : [null, 0];
        F.loop('water', of[0], { fade: 3 }); if (of[0]) F.level('water', Math.max(0.12, of[1]));
        if (now > gullAt) { if (gullAt && !sky.night && shore < 40 && F.own('gull')) heard.cue('gull', [x + (Math.random() - 0.5) * 30, 0, z + (Math.random() - 0.5) * 30]); gullAt = now + 15000 + Math.random() * 45000; }
    } else { F.loop('water', water, { fade: 3 }); } if (water) F.level('water', water === 'amb_pond' ? Math.max(0.2, 1 - (pond - 1) / 2) : Math.max(0.15, 1 - shore / 30));
    F.loop('weather', !vaultIn && sky.rain ? 'amb_rain' : null, { fade: 5 });
    if (!vaultIn && sky.rain && Math.random() < 0.012) heard.cue('amb_thunder');
    // where one is: the Deep, a vault, by a fire, by a wheel, by a monolith
    const wheel = TURNING.map(g => Math.hypot(g.at[0] - x, g.at[1] - z)).reduce((a, b) => Math.min(a, b), Infinity);
    const mono = wild.spots.filter(w => w.kind === 'monolith').map(w => Math.hypot(w.at[0] - x, w.at[1] - z)).reduce((a, b) => Math.min(a, b), Infinity);
    const place = vaultIn ? (vaultIn.deep ? 'amb_deep' : 'amb_vault') : byFire ? 'amb_fire' : ISLE && fight?.on() && SWARM.some(f => horde.standing(f)) ? 'drone_whine' : ISLE && hereOn().id === 'numbers' && soundFiles.own('radio_static') ? 'radio_static' : wheel < 70 ? 'amb_wheel' : mono < 25 ? 'amb_monolith' : null;
    F.loop('place', place, { fade: 2.5 });
    if (place === 'amb_wheel') F.level('place', Math.max(0.1, 1 - wheel / 70)); else if (place === 'amb_monolith') F.level('place', Math.max(0.15, 1 - mono / 25));
    // what the animals say, as they go about it
    if (beasts && !vaultIn) for (const b of beasts.all()) {
        const d = Math.hypot(b.at[0] - x, b.at[2] - z); if (d > 70) continue;
        const was = saidBy.get(b.id), state = b.down ? 'down' : b.state;
        if (was?.state === state) continue;
        const id = SAYS[state]?.[b.kind] ?? SAYS[state]?.['*'];
        saidBy.set(b.id, { state, at: was?.state === state ? was.at : now });
        if (id && (!was || now - was.at > 9000) && (state !== 'gesture' || Math.random() < 0.25)) { heard.cue(id, b.at); saidBy.get(b.id).at = now; }
    }
    // the village's own: a dog, a cat, the hens — now and then, the nearest of them
    if (now > villageSaid && critters?.length) {
        villageSaid = now + 20000 + Math.random() * 40000;
        const near = critters.filter(c => c.rig?.root.visible).map(c => ({ c, d: Math.hypot(c.a.at[0] - x, c.a.at[1] - z) })).filter(o => o.d < 30).sort((a, b) => a.d - b.d)[0];
        if (near) heard.cue({ dog: 'dog_bark', cat: 'cat_meow', hen: 'hen_cluck' }[near.c.kind] ?? null, [near.c.a.at[0], 0, near.c.a.at[1]]);
    }
}
// What is under one's feet: a stone floor down below, a built block (its stuff), a house's floor, the water, the lane, or grass.
function underFoot() {
    if (vaultIn) return 'stone';
    const x = me.at[0], z = me.at[2], y = me.at[1];
    const under = builtAt.get(`${Math.floor(x / BUILD.grid)},${Math.round(y / BUILD.grid) - 1},${Math.floor(z / BUILD.grid)}`);
    if (under) { const f = BLOCKS[under.block].family; return f === 'wood' ? 'wood' : f === 'ground' || f === 'soft' ? 'earth' : 'stone'; }
    const home = homeAt(x, z); if (home && y >= (home.plan.base ?? 0) - 0.05 && y < (home.plan.base ?? 0) + 0.5) return 'wood';
    if (ISLE && deckAt(x, z) > 0) return 'wood';
    if (shoreFar(x, z) < 0.3) return 'water';
    if (ISLE) { const skin = isle.freshFar(x, z) < 0.1 && !away() ? 'water' : { sand: 'sand', rock: 'stone', path: 'earth' }[isle.skinOf(x, z)]; if (skin) return skin; }
    if (onLane(x, z) || roadCells.has(`${Math.floor(x)},${Math.floor(z)}`)) return 'earth';
    return 'grass';
}
// WHAT THE GROUND GIVES, DUG (blocks.js — Mikko 1.12.2026: more kinds of block): earth is earth and rock is stone —
// but the earth by the water is sand, and under it, two down and more, clay; and in the crater, the gravel it threw.
const cellHash = (x, z, y) => { let h = Math.imul(x * 73856093 ^ z * 19349663 ^ y * 83492791, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
function groundGives(top, at) {
    const given = STUFF[top.stuff].gives;
    if (given !== 'sod' || !top.natural) return given;
    const x = at[0] + 0.5, z = at[1] + 0.5;
    if (Math.hypot(x - CRATER.at[0], z - CRATER.at[1]) < CRATER.r + 2) return 'gravel';
    const shore = shoreFar(x, z), pond = Math.hypot((x - POND.at[0]) / (POND.rx + 4), (z - POND.at[1]) / (POND.rz + 4)) < 1;
    if (shore < 5 || pond) return top.y <= -2 && cellHash(at[0], at[1], top.y) < 0.6 ? 'clay' : 'sand';
    if (top.y <= -3 && cellHash(at[0], at[1], top.y) < 0.25) return 'clay';
    return given;
}
// BUILDING WITH BLOCKS (blocks.js, builtview.js — Mikko 1.12.2026: "joku ihan build mode"): Build (N) takes up whatever
// one carries that is a block; a box shows where it would go, against the face of a block or on the ground; a click
// sets it down, the right button takes one of one's own up again (back into the bag), the middle one picks up what a
// block is made of to build with. Q: whole blocks or half ones (a whole one is split for it, if there are no halves
// left); R: which way a log lies. Kept as `built` on one's own part of the register.
const builtLook = builtView({ scene });
let builtKey = '', builtAll = [], buildNow = null;   // buildNow: { tool, thing, axis, aim }   // buildNow: { thing, axis, aim: { put, take } }
const myBuilt = () => (reg?.me ? soundBuilt(reg.people().get(reg.me)?.data.built) : []);
function showBuilt(force = false) {
    if (!reg) return;
    const raws = [...reg.people().values()].map(p => p.data?.built).filter(r => typeof r === 'string'), key = raws.join('#');
    if (key === builtKey && !force) return;
    builtKey = key;
    const all = [], taken = new Set();
    for (const r of raws) for (const b of soundBuilt(r)) { const cells = cellsOf(b); if (cells.some(c => taken.has(c))) continue; for (const c of cells) taken.add(c); if (!ISLE || !blockHit(b, blastsNow)) all.push(b); }
    builtAll = all; builtTaken = taken;
    builtAt = new Map(); for (const b of all) for (const c of cellsOf(b)) builtAt.set(c, b);
    builtLook.show(all);
    builtCells = new Set(); for (const b of all) { const x = b.x * BUILD.grid, z = b.z * BUILD.grid, y = b.y * BUILD.grid; if (y > land.heightAt(x + 0.01, z + 0.01) + 0.6) continue; for (let i = 0; i < b.size; i++) for (let k = 0; k < b.size; k++) builtCells.add(Math.floor(x + i * BUILD.grid) + ',' + Math.floor(z + k * BUILD.grid)); }   // (what stands on the ground: no grass up through it)
    bareGrass();
    // what is in the way: each column of blocks of one footprint, as one prism from its foot to its top
    const cols = new Map();
    for (const b of all) { const k = `${b.x},${b.z},${b.size}`; if (!cols.has(k)) cols.set(k, []); cols.get(k).push([b.y, b.y + b.size]); }
    builtSolidsNow = [];
    for (const [k, runs] of cols) {
        const [x, z, s] = k.split(',').map(Number), x0 = x * BUILD.grid, z0 = z * BUILD.grid, x1 = (x + s) * BUILD.grid, z1 = (z + s) * BUILD.grid;
        runs.sort((a, b) => a[0] - b[0]);
        let cur = null;
        const out = (r) => builtSolidsNow.push({ outline: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], base: r[0] * BUILD.grid, top: r[1] * BUILD.grid, box: [x0, z0, x1, z1] });
        for (const r of runs) { if (cur && r[0] <= cur[1]) cur[1] = Math.max(cur[1], r[1]); else { if (cur) out(cur); cur = [...r]; } }
        if (cur) out(cur);
    }
    restand(); draw();
}
let builtTaken = new Set(), builtAt = new Map();   // builtAt: a cell → the block in it
const carriedBlocks = () => { const s = who.sheet(); if (!s) return []; return Object.keys(s.goods).filter(id => s.goods[id] > 0 && blockOfThing(id)).sort((a, b) => Object.keys(BLOCKS).indexOf(blockOfThing(a).id) - Object.keys(BLOCKS).indexOf(blockOfThing(b).id) || (THINGS[a].half ? 1 : 0) - (THINGS[b].half ? 1 : 0)); };
const palette = document.createElement('div'); palette.id = 'palette'; palette.hidden = true; document.body.append(palette);
function freshPalette() {
    if (!buildNow || buildNow.tool !== 'blocks') { palette.hidden = true; return; }
    const list = carriedBlocks();
    palette.hidden = false;
    palette.replaceChildren(...list.map(id => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'pal' + (id === buildNow.thing ? ' on' : '');
        b.innerHTML = iconOf(id); const n = document.createElement('span'); n.textContent = who.count(id); b.append(n);
        b.dataset.tooltip = plainName(id);
        b.addEventListener('click', (ev) => { ev.stopPropagation(); buildNow.thing = id; freshPalette(); bar.fresh(); buildAim(); });
        return b;
    }));
}
function startBuilding(tool = 'blocks') {
    if (!me || vaultIn) { notice(vaultIn ? 'Not down here.' : 'Drop in first.'); return; }
    if (placingNow) stopPlacing(); if (fishingNow) stopFishing(); if (roadDraft) finishRoad();
    if (first) setFirst(false);
    held.clear(); me.goal = null; me.route = null; ringAt(null); showRoute();   // (one stands where one is: the view goes about by itself)
    buildNow = { tool: null, thing: carriedBlocks()[0] ?? null, axis: 0, aim: null };
    document.body.classList.add('build-editor');
    setTool(tool);
    notice('Build editor. The view is free: W A S D move it, Space and Shift up and down, drag to turn it, the wheel to come nearer. Tools above: Blocks · Remove · Road · Land · Dig (1–5). Esc or N: done.');
}
// The editor's tools (Mikko 1.12.2026: the road and the homestead out of the right button's list, into here):
//   blocks: what blocks.js builds · road: lay one, reshape one of one's own · land: one's homestead, staked or moved · dig: the ground itself
const TOOLS = [['blocks', 'Blocks'], ['remove', 'Remove'], ['road', 'Road'], ['land', 'Land'], ['dig', 'Dig']];   // (Remove: Mikko 1.12.2026 "build tilassa pitäisi olla remove")
const toolbar = document.createElement('div'); toolbar.id = 'tools'; toolbar.hidden = true; document.body.append(toolbar);
function freshTools() {
    toolbar.hidden = !buildNow;
    if (!buildNow) return;
    toolbar.replaceChildren(...TOOLS.map(([id, label], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tool' + (buildNow.tool === id ? ' on' : ''); b.textContent = `${i + 1} ${label}`; b.addEventListener('click', (ev) => { ev.stopPropagation(); setTool(id); }); return b; }));
}
function setTool(tool) {
    if (!buildNow) return;
    const was = buildNow.tool;
    if (was === 'road') { if (roadDraft) finishRoad(); if (roadEdit) finishEdit(true); }
    if (was === 'dig' && placingNow) stopPlacing();
    claimGhost.visible = false; builtLook.ghost(null);
    if (tool === 'dig') {
        const digger = ['spade', 'pickaxe'].find(id => who.count(id));
        if (!digger) { notice('Nothing to dig with: a shovel, or a pickaxe.'); tool = was ?? 'blocks'; }
        else startPlacing(digger);
    }
    if (tool === 'blocks' && !buildNow.thing) notice('You carry nothing to build with. Blocks are dug (a shovel, a pickaxe), felled (an axe — the logs), sawn into planks, or made: dressed stone, brick, a hay bale, glass, sheet metal.');
    buildNow.tool = tool;
    freshTools(); freshPalette(); bar.fresh(); buildAim(); draw();
}
function stopBuilding() {
    if (roadDraft) finishRoad(); if (roadEdit) finishEdit(true); if (buildNow?.tool === 'dig' && placingNow) stopPlacing(); claimGhost.visible = false;
    buildNow = null; buildHeld.clear(); freshTools(); document.body.classList.remove('build-editor'); builtLook.ghost(null); freshPalette(); bar.fresh();
    if (me) {
        me.person.root.visible = !first;
        // built round where one stood: up onto the top of it
        let top = null;
        for (const b of builtAll) { const x0 = b.x * BUILD.grid, z0 = b.z * BUILD.grid, w = b.size * BUILD.grid, y0 = b.y * BUILD.grid; if (me.at[0] > x0 - 0.25 && me.at[0] < x0 + w + 0.25 && me.at[2] > z0 - 0.25 && me.at[2] < z0 + w + 0.25 && me.at[1] < y0 + w && me.at[1] + 1.8 > y0) top = Math.max(top ?? -Infinity, y0 + w); }
        for (let again = 0; top !== null && again < 40; again++) { let higher = null; for (const b of builtAll) { const x0 = b.x * BUILD.grid, z0 = b.z * BUILD.grid, w = b.size * BUILD.grid, y0 = b.y * BUILD.grid; if (me.at[0] > x0 - 0.25 && me.at[0] < x0 + w + 0.25 && me.at[2] > z0 - 0.25 && me.at[2] < z0 + w + 0.25 && top < y0 + w && top + 1.8 > y0) higher = Math.max(higher ?? -Infinity, y0 + w); } if (higher === null) break; top = higher; }
        if (top !== null) { me.at = [me.at[0], top, me.at[2]]; me.vy = 0; me.on = 'ground'; }
        me.framing = true;
    }
    draw();
}   // (the view back to oneself)
// THE BUILD EDITOR'S VIEW (Mikko 1.12.2026: "ihan erillinen build editor, että voisi vapaalla kameralla vain rakentaa helposti ilman avataria"):
// the keys move the view itself — along the ground the way it looks, and up and down — faster the further back it is.
const buildHeld = new Set();
function buildCamera(seconds) {
    if (!buildNow || first) return;
    const on = (...keys) => keys.some(k => buildHeld.has(k)) ? 1 : 0;
    const go = on('w', 'arrowup') - on('s', 'arrowdown'), side = on('d', 'arrowright') - on('a', 'arrowleft'), up = on(' ') - on('shift');
    if (!go && !side && !up) return;
    above.getWorldDirection(ahead);
    const flat = Math.hypot(ahead.x, ahead.z) || 1, fx = ahead.x / flat, fz = ahead.z / flat, away = above.position.distanceTo(controls.target), v = (4 + away * 0.9) * seconds;
    const dx = (fx * go - fz * side) * v, dz = (fz * go + fx * side) * v, dy = up * v * 0.7;
    controls.target.x += dx; controls.target.y += dy; controls.target.z += dz; above.position.x += dx; above.position.y += dy; above.position.z += dz;
    controls.update(); buildAim(); draw();
}
function buildHalf() {   // whole blocks, or half ones, of the same
    const b = blockOfThing(buildNow.thing), whole = BLOCKS[b.id].thing, half = HALF + whole;
    buildNow.thing = b.half ? whole : half;
    if (!who.count(buildNow.thing) && !(buildNow.thing === half && who.count(whole))) { buildNow.thing = b.half ? half : whole; notice(b.half ? 'No whole blocks of it left.' : 'None of it to cut into halves.'); }
    freshPalette(); bar.fresh(); buildAim();
}
let buildPointer = null;
canvas.addEventListener('pointermove', (e) => { buildPointer = { clientX: e.clientX, clientY: e.clientY }; });
canvas.addEventListener('pointerdown', (e) => { if (buildNow && e.button === 1) { e.preventDefault(); buildAim(first ? middle() : e); buildPick(); } }, true);
// Where it would go, and which block would come up: what the ray from the pointer meets first — a block's face, or the ground.
function buildAim(e = null) {
    if (!buildNow || !me) return;
    const ev = e ?? (first ? middle() : buildPointer);
    if (!ev) return;
    if (buildNow.tool === 'remove') { const h = builtUnder(ev); buildNow.aim = { take: h?.block ?? null, why: h && !h.mine ? 'That is somebody else’s. It is theirs to take up.' : null }; builtLook.ghost(h?.block ?? null, false); draw(); return; }
    if (buildNow.tool !== 'blocks') { toolAim(ev); return; }
    if (!buildNow.thing) { builtLook.ghost(null); return; }
    const g = groundAt(ev), hits = ray.intersectObjects(builtLook.meshes(), false), hit = hits[0] ?? null;
    const whole = !THINGS[buildNow.thing].half, s = whole ? 2 : 1, cam = camera.position;
    const gDist = g ? Math.hypot(g[0] - cam.x, land.surfaceAt(g[0], g[1]) - cam.y, g[1] - cam.z) : Infinity;
    let put = null, take = null;
    if (hit && hit.distance <= gDist + 0.01) {
        const n = hit.face.normal, p = hit.point, out = [p.x + n.x * 0.2, p.y + n.y * 0.2, p.z + n.z * 0.2], inn = [p.x - n.x * 0.1, p.y - n.y * 0.1, p.z - n.z * 0.1];
        const cell = (v) => Math.floor(v / BUILD.grid);
        put = s === 2 ? { x: Math.floor(out[0]) * 2, y: Math.floor(out[1]) * 2, z: Math.floor(out[2]) * 2 } : { x: cell(out[0]), y: cell(out[1]), z: cell(out[2]) };
        const key = `${cell(inn[0])},${cell(inn[1])},${cell(inn[2])}`;
        take = builtAll.find(b => cellsOf(b).includes(key)) ?? null;
    } else if (g) {   // on the ground: as low as the ground under it goes — sunk into a slope at its high side, never hung over it at its low one
        const cx = s === 2 ? Math.floor(g[0]) : Math.floor(g[0] / BUILD.grid) * BUILD.grid, cz = s === 2 ? Math.floor(g[1]) : Math.floor(g[1] / BUILD.grid) * BUILD.grid, w = s * BUILD.grid;
        const low = Math.min(...[[0, 0], [w, 0], [0, w], [w, w], [w / 2, w / 2]].map(([a, b]) => groundY(cx + a + (a ? -0.02 : 0.02), cz + b + (b ? -0.02 : 0.02))));
        const y = s === 2 ? Math.floor(low + 0.25) * 2 : Math.floor((low + 0.12) * 2);
        put = { x: Math.round(cx / BUILD.grid), y, z: Math.round(cz / BUILD.grid) };
    }
    if (put) Object.assign(put, { block: blockOfThing(buildNow.thing).id, size: s, axis: BLOCKS[blockOfThing(buildNow.thing).id].axis ? buildNow.axis : 0 });
    buildNow.aim = { put, take };
    const why = put ? buildWhy(put) : 'Point at the ground, or at a block.';
    buildNow.aim.why = why;
    builtLook.ghost(put, !why);
    draw();
}
function buildWhy(b) {
    const ok = (x, z) => {
        if (shoreFar(x, z) < 0.3 || Math.hypot((x - POND.at[0]) / POND.rx, (z - POND.at[1]) / POND.rz) < 1) return 'Not on the water.';
        if (onLane(x, z)) return 'Not on the lane.';
        if (homeAt(x, z)) return 'Not inside a house.';
        const c = claimAt(claimsNow(), x, z); if (c && c.owner !== reg?.me) return `That is ${c.name}’s ${ISLE ? 'place' : 'homestead'}.`;
        const plot = plots.find(p => { const o = p.outline; let is = false; for (let i = 0, j = o.length - 1; i < o.length; j = i++) if ((o[i][1] > z) !== (o[j][1] > z) && x < o[i][0] + ((z - o[i][1]) / (o[j][1] - o[i][1])) * (o[j][0] - o[i][0])) is = !is; return is; });
        if (plot && builder.mine()?.plot !== plot.id) return 'That plot is not yours.';
        return null;
    };
    const why = ISLE && blockHit(b, blastsNow) ? 'Wait for the damage here to mend.' : whyNotBlock(b, { taken: builtTaken, ok });   // (the ground is no bar: a block sunk into a slope, or set against a bank, is a block in the earth — as one would build)   // (no reach: the build editor builds wherever its view is)
    if (why) return why;
    return null;   // (one's own figure is no bar in the build editor: it is put back on top of whatever was built round it, after — stopBuilding)
}
let building = false;
async function buildPut() {
    const a = buildNow?.aim;
    if (!a?.put || building) return;
    if (a.why) { notice(a.why); return; }
    const thing = buildNow.thing, half = !!THINGS[thing].half, mine = myBuilt();
    if (mine.length >= BUILD.most) { notice(`You have built ${BUILD.most} blocks: take some up first.`); return; }
    let more = {};
    if (!who.count(thing)) {   // (half blocks, and none left: a whole one cut for them)
        const whole = THINGS[thing].half;
        if (!half || !who.count(whole)) { notice('You have none of it left.'); return; }
        if (!(await who.grant({ things: { [whole]: -1, [thing]: 8 } }))) return;   // (one write: nothing lost between)
    }
    building = true;
    acting('gather', quickly('Dig', QUICK.put));
    const done = await who.put(thing, -1, { built: packBuilt([...mine, a.put]) });
    building = false;
    if (!done) return;
    heard.cue({ ground: 'block_earth', wood: 'block_wood', glass: 'block_glass', soft: 'block_earth' }[BLOCKS[a.put.block].family] ?? 'block_stone');
    showBuilt(true); freshPalette();
    if (buildNow && !who.count(thing) && !(half && who.count(THINGS[thing].half))) { const next = carriedBlocks()[0]; if (next) buildNow.thing = next; else { stopBuilding(); notice('That was the last of what you had to build with.'); return; } freshPalette(); }
    bar.fresh(); buildAim();
}
async function buildTake() {
    const t = buildNow?.aim?.take;
    if (!t || building) { if (buildNow && !t) notice('Point at a block to take it up.'); return; }
    return takeBlock(t);
}
async function takeBlock(t) {
    if (building) return false;
    const mine = myBuilt(), i = mine.findIndex(b => b.x === t.x && b.y === t.y && b.z === t.z && b.size === t.size && b.block === t.block);
    if (i < 0) { notice('That is somebody else’s. It is theirs to take up.'); return false; }
    const thing = t.size === 2 ? BLOCKS[t.block].thing : HALF + BLOCKS[t.block].thing;
    mine.splice(i, 1);
    building = true;
    acting('gather', quickly('Dig', QUICK.put));
    const done = await who.put(thing, 1, { built: packBuilt(mine) });
    building = false;
    if (!done) return false;
    heard.cue('block_remove'); showBuilt(true); freshPalette(); bar.fresh(); if (buildNow) buildAim(); else if (placingNow) aimPlacing(placingNow.aimed);
    return true;
}
// The built block under the pointer — nearer than the ground behind it — and whether it is one's own: { block, mine } | null.
function builtUnder(ev) {
    if (!ev || !builtAll.length) return null;
    const g = groundAt(ev), hit = ray.intersectObjects(builtLook.meshes(), false)[0];
    if (!hit) return null;
    const cam = camera.position;
    if (g && Math.hypot(g[0] - cam.x, groundY(g[0], g[1]) - cam.y, g[1] - cam.z) < hit.distance - 0.05) return null;
    const n = hit.face.normal, q = [hit.point.x - n.x * 0.1, hit.point.y - n.y * 0.1, hit.point.z - n.z * 0.1].map(v => Math.floor(v / BUILD.grid));
    const block = builtAt.get(q.join(','));
    if (!block) return null;
    return { block, mine: myBuilt().some(b => b.x === block.x && b.y === block.y && b.z === block.z && b.size === block.size && b.block === block.block) };
}
// A spade or a pickaxe at a block one built (Mikko 1.12.2026: "en voi hakuttaa omia blokkeja"): it comes up, back into the bag.
function aimBuiltDig(p) {
    const ptr = p.pointer ?? pointerAt, ev = first ? middle() : ptr ? { clientX: ptr[0], clientY: ptr[1] } : null;
    const hit = builtUnder(ev);
    p.builtHit = hit;
    if (!hit) { if (!buildNow || buildNow.tool === 'dig') builtLook.ghost(null); return; }
    const b = hit.block, c = [(b.x + b.size / 2) * BUILD.grid, (b.y + b.size / 2) * BUILD.grid, (b.z + b.size / 2) * BUILD.grid];
    const far = !buildNow && Math.hypot(c[0] - me.at[0], c[1] - (me.at[1] + 1), c[2] - me.at[2]) > LAND.reach + 1;
    p.why = !hit.mine ? 'That is somebody else’s. It is theirs to take up.' : far ? 'Too far: closer.' : null;
    if (p.ghost) p.ghost.visible = false;
    builtLook.ghost(b, !p.why);
}
function buildPick() {   // the middle button: what that block is made of, to build with — if one carries any
    const t = buildNow?.aim?.take; if (!t) return;
    const whole = BLOCKS[t.block].thing, want = t.size === 2 ? whole : HALF + whole;
    const have = [want, want === whole ? HALF + whole : whole].find(id => who.count(id));
    if (!have) { notice(`You carry no ${BLOCKS[t.block].name.toLowerCase()}.`); return; }
    buildNow.thing = have; if (BLOCKS[t.block].axis) buildNow.axis = t.axis;
    freshPalette(); bar.fresh(); buildAim();
}
// What of the built is under the pointer, nearer than the ground — after groundAt has cast its ray: [x, z] on its face, or null.
// WALKING ON TOP OF WHAT IS BUILT (Mikko 1.12.2026: "hiirellä kävely ei tunnista näitä rakennettuja blokkeja. hyppää heti
// vaan alas"): from where one stands on top of blocks, to a place on the same level of tops — along them (half-metre
// squares, a block's top under each and room over it for one's head), not down to the ground and round. → whether it did.
function walkOnTop(to, { hurry = false } = {}) {
    if (!me || vaultIn) return false;
    const G = BUILD.grid, level = Math.round(me.at[1] / G);   // (in half metres: what one stands on)
    if (Math.abs(level * G - me.at[1]) > 0.08 || !builtAt.size) return false;
    const stand = (i, k) => builtAt.has(`${i},${level - 1},${k}`) && ![0, 1, 2, 3].some(u => builtAt.has(`${i},${level + u},${k}`));
    const from = [Math.floor(me.at[0] / G), Math.floor(me.at[2] / G)], goal = [Math.floor(to[0] / G), Math.floor(to[1] / G)];
    if (!stand(...from) || !stand(...goal)) return false;
    const key = (c) => c[0] + ',' + c[1], came = new Map([[key(from), null]]), queue = [from];
    let found = null;
    for (let n = 0; queue.length && n < 6000; n++) {
        const c = queue.shift();
        if (c[0] === goal[0] && c[1] === goal[1]) { found = c; break; }
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
            const nx = [c[0] + dx, c[1] + dz];
            if (came.has(key(nx)) || !stand(...nx) || (dx && dz && (!stand(c[0] + dx, c[1]) || !stand(c[0], c[1] + dz)))) continue;
            came.set(key(nx), c); queue.push(nx);
        }
    }
    if (!found) return false;
    const cells = []; for (let c = found; c; c = came.get(key(c))) cells.unshift(c);
    const pts = cells.slice(1).map(c => [(c[0] + 0.5) * G, (c[1] + 0.5) * G]).filter((p, i, a) => i === a.length - 1 || i === 0 || (a[i + 1][0] - p[0]) * (p[1] - a[i - 1][1]) !== (a[i + 1][1] - p[1]) * (p[0] - a[i - 1][0]));   // (only where it turns)
    pts.push([to[0], to[1]]);
    me.route = pts; me.goal = me.route[0]; me.stuck = 0; me.hurry = hurry; me.seatGoal = null; me.onTop = true;
    ringAt(to); showRoute();
    return true;
}
function builtPointAt() {
    const hit = ray.intersectObjects(builtLook.meshes(), false)[0];
    if (!hit || hit.face.normal.y < 0.5) return null;   // (its top: what is stood on)
    return [hit.point.x, hit.point.z];
}
// What the other tools point at: the road's next bend (Road), the homestead's ground as it would lie (Land); digging is
// placing's own (a spade or a pickaxe taken up: aimPlacing — with no reach while the editor is open).
function toolAim(ev) {
    const to = groundAt(ev);
    if (buildNow.tool === 'road') { if (roadDraft) previewRoad(to); return; }
    if (buildNow.tool === 'land') {
        if (!to) { claimGhost.visible = false; return; }
        const at = [Math.round(to[0]), Math.round(to[1])], had = myClaim(), size = had?.size ?? CLAIM.size;
        const why = !reg?.me ? 'Sign in to Kuukan to stake ground.' : whyNotClaim(at, { ...claimWorld(), owner: reg.me }, size);
        buildNow.aim = { land: at, why }; showClaimGhost(at, !why, size);
    }
}
// A click in the editor, by the tool — and the right button.
function buildClick(e) {
    const tool = buildNow.tool;
    if (tool === 'blocks') { buildAim(e); buildPut(); return; }
    if (tool === 'remove') { buildAim(e); const a = buildNow.aim; if (a?.why) notice(a.why); else if (a?.take) takeBlock(a.take); else notice('Point at a block of yours.'); return; }
    if (tool === 'dig') { if (placingNow) { aimPlacing(groundAt(e)); putDown(); } return; }
    const to = groundAt(e); if (!to) return;
    if (tool === 'road') {
        if (roadEdit) { roadEditClick(to); return; }
        if (roadDraft) { bendRoad(to); return; }
        const ri = roadNear(to);
        if (ri >= 0) reshapeRoad(ri); else startRoad(to);
        return;
    }
    if (tool === 'land') { toolAim(e); const a = buildNow.aim; if (a?.why) notice(a.why); else if (a?.land) stakeClaim(a.land); }
}
function buildRight(e) {
    const tool = buildNow.tool;
    if (tool === 'blocks') { buildAim(e); buildTake(); return; }
    const to = groundAt(e); if (!to) return;
    if (tool === 'road' && !roadEdit && !roadDraft) { const ri = roadNear(to); if (ri >= 0) showMenu('Your road', [['Reshape it', () => reshapeRoad(ri)], ['Lay it on from its end', () => layRoadOn(ri, to)], ['Take it up', () => takeUpRoad(ri), 'danger']], e); return; }
    if (tool === 'land') { const c = myClaim(); if (c && to[0] >= c.rect.x0 && to[0] < c.rect.x1 && to[1] >= c.rect.z0 && to[1] < c.rect.z1) showMenu('Your homestead', homesteadRows(), e); }
}
function buildFrame(seconds = 1 / 60) { if (buildNow && first) buildAim(middle()); if (buildNow && me) me.person.root.visible = false; buildCamera(seconds); }   // (the build editor: without one's figure in the way)
canvas.addEventListener('pointermove', () => { if (buildNow && !first) buildAim(); });
// A ROAD CHANGED, AFTER (Mikko 1.12.2026: "teiden rakennus pitäisi olla jotenkin muokattavissa jälkikäteen"): one of
// one's own roads reshaped — its bends shown as handles: dragged to move one, a click on the road for a new bend there,
// the right button on a bend to take it out; put away, it is kept so (Escape: as it was). Or laid on further from
// whichever end is nearer, as a road is laid.
let roadEdit = null;   // { i, pts, drag, grabbed }
const roadHandles = new THREE.Group(); scene.add(roadHandles);
const HANDLE = { geo: new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24), bend: new THREE.MeshBasicMaterial({ color: 0x4de2ff, depthTest: false, transparent: true, opacity: 0.9 }), end: new THREE.MeshBasicMaterial({ color: 0xffc24a, depthTest: false, transparent: true, opacity: 0.9 }) };
const roadPointWhy = (at) => (net.zoneAt(at[0], at[1])?.kind === 'water' || shoreFar(at[0], at[1]) < 0.6 ? 'Not across the water.' : (c => (c && c.owner !== reg?.me ? `That is ${c.name}’s ${ISLE ? 'place' : 'homestead'}.` : null))(claimAt(claimsNow(), at[0], at[1])));
const legsFine = (pts) => pts.every((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) <= ROAD.leg);
function reshapeRoad(i) {
    const r = myRoads()[i]; if (!r) return;
    if (first) setFirst(false);
    roadDraft = null; roadEdit = { i, pts: r.map(p => [...p]), drag: -1, grabbed: false };
    previewEdit();
    notice('Reshaping the road: drag a bend to move it · click the road for a new bend · right-click a bend to take it out · put it away when done (Escape: as it was).');
    bar.fresh();
}
function previewEdit() {
    if (roadPreview) { scene.remove(roadPreview); roadPreview.geometry.dispose(); roadPreview = null; }
    for (const c of [...roadHandles.children]) roadHandles.remove(c);
    if (!roadEdit) { draw(); return; }
    roadPreview = ribbonOf([roadEdit.pts], { half: ROAD.half, feather: 0.3, color: 0x4de2ff, ground: (x, z) => groundY(x, z), lift: 0.07 });
    if (roadPreview) { roadPreview.material.opacity = 0.45; scene.add(roadPreview); }
    roadEdit.pts.forEach((p, i) => { const m = new THREE.Mesh(HANDLE.geo, i === 0 || i === roadEdit.pts.length - 1 ? HANDLE.end : HANDLE.bend); m.position.set(p[0], groundY(p[0], p[1]) + 0.12, p[1]); m.renderOrder = 12; roadHandles.add(m); });
    draw();
}
function handleAt(e) {
    const box = canvas.getBoundingClientRect(), mx = e.clientX - box.left, my = e.clientY - box.top;
    let best = -1, bd = 24;
    roadEdit.pts.forEach((p, i) => { const s = project([p[0], groundY(p[0], p[1]), p[1]]); if (!s) return; const d = Math.hypot(s[0] - mx, s[1] - my); if (d < bd) { bd = d; best = i; } });
    return best;
}
canvas.addEventListener('pointerdown', (e) => {
    if (!roadEdit || first) return;
    const i = handleAt(e);
    roadEdit.grabbed = false;
    if (i < 0) return;
    if (e.button === 0) { roadEdit.drag = i; roadEdit.grabbed = true; controls.enabled = false; e.stopImmediatePropagation(); }
    else if (e.button === 2) { e.stopImmediatePropagation(); if (roadEdit.pts.length > 2 && legsFine(roadEdit.pts.filter((_, n) => n !== i))) { roadEdit.pts.splice(i, 1); heard.cue('tink'); previewEdit(); } else notice(roadEdit.pts.length > 2 ? 'Without that bend the stretch would be too long: add another first.' : 'A road is two ends at the least. Take it up instead.'); }
}, true);
canvas.addEventListener('pointermove', (e) => {
    if (!roadEdit || roadEdit.drag < 0) return;
    const to = groundAt(e); if (!to || roadPointWhy(to)) return;
    const pts = roadEdit.pts.map(p => [...p]); pts[roadEdit.drag] = [Math.round(to[0] * 10) / 10, Math.round(to[1] * 10) / 10];
    if (!legsFine(pts)) return;
    roadEdit.pts = pts; previewEdit();
});
addEventListener('pointerup', () => { if (roadEdit && roadEdit.drag >= 0) { roadEdit.drag = -1; controls.enabled = true; } });
function roadEditClick(to) {   // a click on the road: a bend there
    if (!roadEdit || !to || roadEdit.grabbed) { if (roadEdit) roadEdit.grabbed = false; return; }
    const P = roadEdit.pts; let best = null;
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], ex = b[0] - a[0], ez = b[1] - a[1], u = Math.max(0, Math.min(1, ((to[0] - a[0]) * ex + (to[1] - a[1]) * ez) / (ex * ex + ez * ez || 1))), d = Math.hypot(to[0] - a[0] - ex * u, to[1] - a[1] - ez * u); if (d < ROAD.half + 0.9 && (!best || d < best.d)) best = { i, d, at: [a[0] + ex * u, a[1] + ez * u] }; }
    if (!best) { notice('Click on the road itself for a bend there — or drag the bends you have.'); return; }
    if (myRoads().reduce((n, r) => n + r.length, 0) + 1 > ROAD.points) { notice('You have laid all the road you may.'); return; }
    P.splice(best.i, 0, [Math.round(best.at[0] * 10) / 10, Math.round(best.at[1] * 10) / 10]);
    heard.cue('road_bend'); previewEdit();
}
async function finishEdit(keep = true) {
    const ed = roadEdit; roadEdit = null; controls.enabled = true; previewEdit();
    bar.fresh();
    if (!ed || !keep) { if (ed) notice('The road as it was.'); return; }
    const all = myRoads(); if (!all[ed.i]) return;
    all[ed.i] = ed.pts;
    try { await reg.set({ roads: all }); } catch (err) { notice('Not kept: ' + (err?.message ?? 'it could not be saved')); return; }
    showRoads(true); notice('The road, as you have it now.');
}
function layRoadOn(i, from) {   // on from whichever end is nearer
    const r = myRoads()[i]; if (!r) return;
    const pts = Math.hypot(from[0] - r[0][0], from[1] - r[0][1]) < Math.hypot(from[0] - r.at(-1)[0], from[1] - r.at(-1)[1]) ? [...r].reverse() : [...r];
    roadEdit = null; roadDraft = { pts: pts.map(p => [...p]), replace: i };
    notice('Laying it on: click where it bends, and on — put it away (below) when it is done.');
    bar.fresh(); previewRoad(null);
}
async function takeUpRoad(i) { const all = myRoads(); all.splice(i, 1); try { await reg.set({ roads: all }); } catch { return; } showRoads(true); notice('Taken up. The grass will have it back.'); }
const roadNear = (at) => myRoads().findIndex(r => r.some((p, i) => i && (() => { const a = r[i - 1], ex = p[0] - a[0], ez = p[1] - a[1], u = Math.max(0, Math.min(1, ((at[0] - a[0]) * ex + (at[1] - a[1]) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(at[0] - a[0] - ex * u, at[1] - a[1] - ez * u) < ROAD.half + 0.6; })()));
// A block put up in the air (aimPlacing: p.float): against another — beside it, on it, or hung under it (a lintel over
// a door, a roof closed over one's head: Mikko 30.11.2026 "blokkien asettelu liian rajoittunutta vielä"), however much
// nothing is under it. The ground's own rules as for any block put — but over one's own square, if it is over one's head.
function whyNotFloat([x, z], y) {
    const ix = x - LAND.x0, iz = z - LAND.z0;
    if (!land.inWorld(ix, iz)) return 'That is past the edge of the world.';
    if (y + 1 > land.ceilAt(ix, iz)) return 'No higher than that.';
    if (![[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].some(([dx, dz, dy]) => land.solidAt(ix + dx, iz + dz, y + dy))) return 'Nothing to hold it up: set it against another block.';
    if (me && !buildNow) {
        if (Math.hypot(x + 0.5 - me.at[0], z + 0.5 - me.at[2]) > LAND.reach + 0.5 || Math.abs(y + 0.5 - (me.at[1] + 1)) > 4.5) return 'Too far: build where you stand.';
        if (Math.floor(me.at[0]) === x && Math.floor(me.at[2]) === z && y < me.at[1] + 1.9) return 'Not where you stand.';
    }
    return whyNotLand([x, z], 1, { ...landWorld(), from: null });
}
// Clicks one after another, each where it was pointed: none lost while the one before is being kept (Mikko 30.11.2026:
// "jos painaa kaksi kertaa peräkkäin niin se toinen painallus ei rekisteröidy") — they wait their turn, a few at most.
const putQueue = [];
// A piece of furniture, set down: on the floor of one's own house, where it fits (home.js whyNotIn). From above, the
// floor pointed at — the floor of the house, where it is up on its homestead, not the ground under it.
function floorAt(home, at) {
    if (first || !pointerAt || !home?.plan.base) return at;
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((pointerAt[0] - box.left) / box.width) * 2 - 1, -((pointerAt[1] - box.top) / box.height) * 2 + 1), camera);
    const o = ray.ray.origin, d = ray.ray.direction, k = d.y ? (home.plan.base - o.y) / d.y : -1;
    return k > 0 ? [o.x + d.x * k, o.z + d.z * k] : at;
}
function aimFurniture(p, at) {
    let home = at ? homeAt(at[0], at[1]) : null;
    if (home) { at = floorAt(home, at); home = homeAt(at[0], at[1]) ?? home; }
    p.at = at ? [Math.round(at[0] * 10) / 10, Math.round(at[1] * 10) / 10] : null; p.home = home;
    p.ghost.visible = !!p.at && !!home;
    if (home && p.yaw === null) { const w = home.plan.walls[0]; p.yaw = Math.atan2(-w.dir[1], w.dir[0]); }   // (square to the house)
    const F = HOME_PIECES[p.furn], yaw = (p.yaw ?? 0) + (p.q % 4) * Math.PI / 2;
    p.why = !p.at ? 'Point at the floor of your house.' : !home ? 'Indoors: in a house of your own.' : !mineWhich(home) ? 'Not in somebody else’s house.'
        : home.plan.pieces.length >= ROOMS.most ? 'There is no more room for furniture.'
        : whyNotIn(home.plan, { kind: p.furn, at: p.at, yaw, w: F.w, d: F.d, h: F.h }, home.plan.pieces);
    if (p.ghost.visible) { p.ghost.position.set(p.at[0], (home.plan.base ?? 0) + 0.03, p.at[1]); p.ghost.rotation.y = yaw; paintGhost(p.ghost, p.why ? 'no' : 'ok'); }
    if (p.why !== p.whyWas) { p.whyWas = p.why; bar.fresh(); }
    draw();
}
async function putFurniture(p) {
    const home = p.home;
    if (!home || !mineWhich(home)) return false;
    const kept = listOfHome(home);
    if (kept.length >= ROOMS.most) { notice('There is no more room for furniture.'); return false; }
    if (p.trophy) {
        const why = whyNotDisplay(p.trophy, who.sheet()?.marks, myRooms());
        if (why) { notice(why); stopPlacing(); return false; }
    }
    const yaw = Math.round(((p.yaw ?? 0) + (p.q % 4) * Math.PI / 2) * 100) / 100;
    const seed = p.trophy ? (p.setting ?? 1) : Math.floor(Math.random() * 2 ** 30) + 1;
    const list = [...kept, [p.furn, p.at[0], p.at[1], yaw, seed]];
    putting = true;
    const done = await keepRooms(home, list, p.trophy ? {} : { [p.id]: -1 });
    putting = false;
    if (!done) return false;
    acting('make', quickly('Gather', QUICK.put));
    refurnish(true);
    notice(`${p.trophy?.name ?? THINGS[p.id].name} — set down.`);
    if (placingNow === p) { if (!p.trophy && who.count(p.id) > 0) aimPlacing(p.aimed); else stopPlacing(); }
    return true;
}
async function putDown() {
    const p = placingNow;
    if (!p) return false;
    if (putting || putQueue.length) { if (putQueue.length < 8) putQueue.push({ p, aimed: p.aimed, pointer: pointerAt }); return false; }
    p.pointer = pointerAt;
    let done = await putDownNow();
    while (putQueue.length) {
        const q = putQueue.shift();
        if (placingNow !== q.p) { putQueue.length = 0; break; }
        q.p.pointer = q.pointer; q.p.aimed = q.aimed;
        done = await putDownNow();
    }
    p.pointer = null;
    return done;
}
async function putDownNow() {
    const p = placingNow;
    if (p?.by < 0 && !putting) { aimPlacing(p.aimed); if (p.builtHit) { if (p.why) { notice(p.why); return false; } return takeBlock(p.builtHit.block); } }   // (a block one built: taken up, back into the bag)
    if (!p?.at || putting) return false;
    aimPlacing(p.aimed);   // (asked again: one may have walked since it was pointed at)
    if (p.why) { notice(p.why); return false; }
    if (p.furn) return putFurniture(p);
    if (p.by) {   // a block of the land: set down from what one carries, or dug into it
        if (p.by < 0) {   // dug: the block is carried away — and whatever lay in it, if nobody dug so deep here before
            const under = p.level !== null && p.level !== undefined, top = under ? land.blockAt(p.at[0] + 0.5, p.at[1] + 0.5, p.level) : land.topAt(p.at[0] + 0.5, p.at[1] + 0.5), block = groundGives(top, p.at), find = top.fresh ? findAt(p.at[0], p.at[1], top.y, top.stuff) : null;
            if (who.count(block) >= 99) { notice(`You cannot carry more ${block === 'sod' ? 'earth' : 'stone'}: put some down.`); return false; }
            const mine = under ? null : changedLand(myLand(), p.at, -1, { level: top.natural ? top.y : null });   // (what was piled there leaves no mark when it is taken away again)
            putting = true;
            const clip = p.id === 'spade' ? 'Dig' : 'Chop';
            heard.cue(top.stuff === 'soil' ? 'dig_earth' : 'pick_stone');   // (a pickaxe is swung, whatever it bites into; a spade is thrust)
            const act = quickly(clip, QUICK.dig);
            acting('gather', act);   // the blow struck now, and the block goes when it lands
           
            const done = under ? await who.dug(block, find, undefined, { holes: changedHoles(myHoles(), [p.at[0], p.at[1], p.level], -1) }) : await who.dug(block, find, mine.length ? mine : null);   // (under the ground: the block alone is taken out, and what is over it stays)
            putting = false;
            if (!done) { if (me) me.doing = null; return false; }
            if (find) notice(`${find.says} ${find.thing === 'coins' ? `${find.n} ${find.n === 1 ? 'coin' : 'coins'}` : THINGS[find.thing].name + (find.n > 1 ? ' × ' + find.n : '')}.${done.sign ? ` A sign is cut in it: “${done.sign.means}”.` : ''}${done.record ? ` And with it, ${done.record.name.replace(/^./, c => c.toLowerCase())} — it is in your archive.` : ''}${done.fragment ? ` — “${done.fragment}”` : ''}`);
            if (placingNow === p) aimPlacing(p.aimed);
            return true;
        }
        if (!who.count(p.id)) { stopPlacing(); notice('You carry no more of it.'); return false; }
        if (p.float !== null && p.float !== undefined) {
            const h = land.heightAt(p.at[0] + 0.5, p.at[1] + 0.5), up = p.float - h + 1;
            const raised = changedLand(myLand(), p.at, up, { stone: p.id === 'rubble' });
            let holes = myHoles(); for (let y = h; y < p.float; y++) holes = changedHoles(holes, [p.at[0], p.at[1], y], -1);
            putting = true;
            const act = quickly('Dig', QUICK.put); acting('gather', act);
            const set = await who.put(p.id, -1, { land: raised, holes });
            putting = false;
            if (!set) { if (me) me.doing = null; return false; }
            if (placingNow === p) { if (!who.count(p.id)) { stopPlacing(); notice(`Put up. That was your last block of ${p.id === 'sod' ? 'earth' : 'stone'}.`); } else aimPlacing(p.aimed); }
            return true;
        }
        const mine = changedLand(myLand(), p.at, 1, { stone: p.id === 'rubble' }), filled = p.level !== null && p.level !== undefined;
        putting = true;
        const act = quickly('Dig', QUICK.put);
        acting('gather', act);
       
        const set = filled ? await who.put(p.id, -1, { holes: changedHoles(myHoles(), [p.at[0], p.at[1], p.level], 1) }) : await who.put(p.id, -1, { land: mine.length ? mine : null });   // (a hollow filled: the block put back)
        putting = false;
        if (!set) { if (me) me.doing = null; return false; }
        if (placingNow === p) { if (!who.count(p.id)) { stopPlacing(); notice(`Put down. That was your last block of ${p.id === 'sod' ? 'earth' : 'stone'}.`); } else aimPlacing(p.aimed); }
        return true;
    }
    if (p.farm === 'mow') { heard.cue('mow'); }
    if (p.farm === 'mow') {   // a stroke of the sickle: three metres square of the meadow cut, and its hay — more of it where the meadow had gone to hay
        putting = true;
        const act = quickly('Chop', QUICK.dig);
        acting('gather', { ...act, tool: p.id });
        await waitFor(act.hit);
        const cells = mowArea(p.at).filter(([x, z]) => lush.grassAt(x + 0.5, z + 0.5) && !grassGone.has(`${x},${z}`));
        const hay = Math.max(1, Math.round(cells.reduce((sum, [x, z]) => sum + 0.2 + 0.8 * hayHere(x + 0.5, z + 0.5), 0) / 2.5));
        const done = cells.length ? await who.put('hay', hay, { mown: mowing(myOwn('mown'), cells) }) : false;
        putting = false;
        if (!done) { if (me) me.doing = null; return false; }
        bareGrass(); notice(`Hay × ${hay}. ${who.count('hay')} in your bag.`);
        if (placingNow === p) aimPlacing(p.aimed);
        return true;
    }
    if (p.farm === 'burn') {   // the torch put to the grass: a spark, and the fire goes where the grass takes it (meadow.js)
        putting = true;
        acting('gather', quickly('Gather', QUICK.put));
        const done = await who.put('torch', 0, { blaze: soundCells([[p.at[0], p.at[1], Date.now()], ...soundCells(myOwn('blaze'), MEADOW.blazes)], MEADOW.blazes) });
        putting = false;
        if (!done) { if (me) me.doing = null; return false; }
        meadowLooked = 0;
        stopPlacing();
        notice('It catches. Stand clear: it goes where the grass takes it — fast through the hay, slow through the green, and not over what is mown.');
        return true;
    }
    if (p.farm) {   // a bed tilled (the hoe stays in hand), or sown with one of what one carries
        putting = true;
        const act = quickly(p.farm === 'till' ? 'Dig' : 'Gather', QUICK.dig);
        acting('gather', act);
        await waitFor(act.hit);
        const done = p.farm === 'till' ? await who.put(p.id, 0, { fields: farming.tilled(myFields(), p.at) }) : await who.put(p.id, -1, { fields: farming.sown(myFields(), p.at, p.id) });
        putting = false;
        if (!done) { if (me) me.doing = null; return false; }
        if (placingNow === p) { if (p.farm === 'sow' && !who.count(p.id)) { stopPlacing(); notice('Sown. That was the last of them.'); } else aimPlacing(p.aimed); }
        return true;
    }
    putting = true;
    const piece = [p.id, p.at[0], p.at[1], p.q], done = await who.put(p.id, -1, { placed: [...myPieces(), piece], ...(p.id === 'firering' ? { lit: lighting(myLit(), placing.spotOf(piece)) } : null) });   // (a fire ring is built with its wood laid ready, and lit)
    putting = false;
    if (!done) return false;
    acting('make', quickly('Craft', QUICK.put));
    if (placingNow === p) { if (who.count(p.id) > 0) aimPlacing(p.aimed); else { stopPlacing(); notice('Put down. That was the last one you carried.'); } }
    return true;
}
canvas.addEventListener('pointermove', (e) => { if (placingNow && !first) aimPlacing(groundAt(e)); });
// A piece of one's own, taken back up (from its menu).
async function takeUp(t) {
    if (!t || putting) return false;
    const mine = myPieces(), i = mine.findIndex(p => p.every((v, n) => v === t[n]));
    if (i < 0) return false;
    putting = true;
    const left = mine.filter((_, n) => n !== i), done = await who.put(t[0], 1, { placed: left.length ? left : null });
    putting = false;
    return done;
}

function say() {
    document.body.classList.toggle('walking', !!me);
    document.body.classList.toggle('first', !!me && first);
    eyeButton.textContent = first ? 'From above' : 'First person';
    hint.textContent = me && first ? 'W A S D to walk · mouse to look · click: what you point at, or what you hold · V from above' : '';   // (walking from above needs no telling: one clicks where to go — and what one has in hand, the bar says)
    bar.fresh();
}
function setFirst(on) {
    first = !!on && !!me;
    document.body.classList.toggle('first', first);
    if (menuOpen()) closeMenu();
    if (!first) light(null);   // (what the middle of the view pointed at: the pointer says it now)
    camera = first ? eye : above;
    controls.enabled = !first;
    if (me) { me.person.root.visible = !first; me.goal = null; ringAt(null); if (first) me.look = { yaw: me.yaw, pitch: 0 }; }
    if (!first && document.pointerLockElement === canvas) document.exitPointerLock();
    say(); draw();
}
function leave() {
    if (!me) return;
    map?.close(); chartKept = 0; keepChart();
    if (fight?.on()) fight.abandon();   // (gone from the village in the middle of it: it is simply over)
    stopPlacing();
    scene.remove(me.person.root);
    me.person.dispose();
    me = null;
    setFirst(false);
    controls.enablePan = true;
    ringAt(null);
}
async function dropAt(x, z, { fall = true } = {}) {   // fall: from a little way up (dropped in from the corner), or standing there already
    const at = walk.start(x, z);
    whenPeople(() => {
        const look = wornKey(myLook());
        leave();
        const person = personOf(keyLook(look), personStuff);
        scene.add(person.root);
        me = { person, look: null, lookKey: look, move: fall ? 'Fall' : 'Idle', speed: 0, at: fall ? [at[0], at[1] + DROP, at[2]] : at, vy: 0, on: fall ? 'air' : 'ground', jumped: false, yaw: 0, goal: null, route: null, stuck: 0, near: true, framing: true };
        me.look = { yaw: 0, pitch: 0 };
        last = performance.now();
        say(); draw();
    });
}

// (No leaving the world by a button or by Escape, and no dropping oneself in anywhere from a figure in the corner —
// Mikko 1.12.2026: one is where one walked to. A test still lands where it likes: ?drop=x,z.)
eyeButton.addEventListener('click', () => setFirst(!first));

// What the body does besides walking (acts.js): for a while, once, or — on a bench — for as long as it stays.
const REACH = 3;   // how near a bench is one that is sat on at once, metres
// Lain down in a bed (sheet.js rest): one's own, or one in a house nobody has — another's is theirs. One stays there
// until one moves; got up — or come back to the village after leaving from it — what one learns next counts double.
async function restOn(t) {
    if (t.whose && t.whose !== 'mine') { notice(`${t.whose}’s bed. Find one of your own, or one nobody has.`); return; }
    if (fight?.on()) return;
    const own = t.whose === 'mine';
    if (!await who.rest(own)) return;
    me.goal = null; me.seatGoal = null; me.then = null; ringAt(null);
    me.doing = { clip: clipOr('Sit', 'Idle'), spot: [t.at[0], t.at[2]], yaw: t.plan.pieces[t.i].yaw, rest: true };
    $('dark').classList.add('on'); setTimeout(() => $('dark').classList.remove('on'), 1500);
    notice(ISLE ? (own ? 'You lie down in your own bed. Stay as long as you like.' : 'Nobody’s bed, and it will do.') : own ? 'You lie down in your own bed. Stay as long as you like — or leave from here: the longer you rest, the more of what you learn next counts double.' : 'Nobody’s bed, and it will do. Rest here counts for half of what your own bed would give.');
    draw();
}
// Now and then: what is so just now that the errands about the place ask after (sides.js), told to one's sheet — and
// whether one has got up from a bed.
let aboutLooked = 0, rising = false;
const SOUTHWELL = villages.find(v => v.name === 'Southwell'), TARN = COURSES.find(c => c.id === 'tarn');
function aboutFrame(now) {
    if (!me || !reg?.me || now - aboutLooked < 3000 || fight?.on() || vaultIn) return;
    aboutLooked = now;
    const names = [], f = myFields(), x = me.at[0], z = me.at[2], ha = areaOf(chart.bits) / 10000;
    if (f.length) names.push('did.till');
    if (f.some(b => b[2])) names.push('did.sow');
    if (f.length >= 3) names.push('did.beds3');
    if (builder.standing().some(b => b.own)) names.push('did.house');
    if (chart.found.size >= 1) names.push('did.ruin1');
    if (chart.found.size >= 5) names.push('did.ruin5');
    if (onBridge(x, z)) names.push('did.bridge');
    if (ISLE && me.at[1] > 6.5) names.push('did.hill');
    if (SOUTHWELL && Math.hypot(x - SOUTHWELL.at[0], z - SOUTHWELL.at[1]) < 55) names.push('did.southwell');
    if (TARN && TARN.line.some(p => Math.hypot(x - p.x, z - p.z) < p.hw + 14)) names.push('did.tarn');
    if (ha >= 40) names.push('did.chart40');
    if (ha >= 150) names.push('did.chart150');
    who.did(names);
    caveTorch = who.count('torch') > 0;
    if (!me.doing?.rest && !rising && who.resting()) { rising = true; who.rise().then((r) => { if (r) notice(ISLE ? 'You get up, rested.' : r.gained > 0 ? `Rested. The next ${r.pool} things you learn count double.` : `You get up. Rested as you can be: the next ${r.pool} things you learn count double.`); }).finally(() => { rising = false; }); }
}
function sitOn(found) { me.goal = null; me.seatGoal = null; ringAt(null); me.doing = { clip: clipOr('SitBench', 'Sit'), spot: found.spot, yaw: found.seat.yaw }; }
function act(id) {
    const a = ACTS.find(x => x.id === id);
    if (!me || !a || me.on !== 'ground') return false;
    if (a.once) { me.person.once(a.clip); room.send({ t: 'do', name: a.clip }); draw(); return true; }
    if (a.seat) { const found = benches.near(me.at[0], me.at[2], REACH); if (!found) { notice('Sit on a bench: there are some along the lane.'); return false; } sitOn(found); draw(); return true; }
    me.goal = null; ringAt(null);
    me.doing = { clip: a.clip, until: performance.now() + a.seconds * 1000 };
    if (a.id === 'wave') folk.waved([me.at[0], me.at[2]]);   // those of the village who see it wave back
    draw();
    return true;
}
// The bar under the view (dock.js): what one can do, a kind to a button — gestures, what works the land, weapons,
// food, the bag — and over it what one has in hand, with the way to put it away.
const plainName = (id) => THINGS[id].name.replace(/^An? /, '').replace(/^./, c => c.toUpperCase());
const carriedNow = () => { const s = who.sheet(); return s ? [...s.bag, ...Object.keys(s.goods)] : []; };
// THE HOTBAR (dock.js slots; Mikko 30.11.2026: "joo" to a bar of 1–0 in place of the trays): ten squares, each a thing
// to have to hand — a weapon (readied or put away), a tool (taken in hand to dig, till, mow, set down, sow), food (one
// eaten). Kept on one's part of the register (hotbar: [id | null] × 10), so it is the same wherever one comes in; till
// it is arranged, arranged for one: weapons, then tools, then food. What one comes by later goes into the first empty
// square of itself; what has run out stays where it was, dim, till there is more of it.
const HOTBAR = 5;   // (Mikko 1.12.2026: "tooleja ei tarvii olla näin montaa esillä" — five to hand, as the hit games keep it; the rest is in the bag)
const toolish = (t) => THINGS[t]?.tags.includes('dig') || THINGS[t]?.tags.includes('place') || THINGS[t]?.tags.includes('till') || THINGS[t]?.tags.includes('mow') || t === 'torch' || !!farming.CROPS[t];
const usable = (t) => !!THINGS[t] && (!!WEAPONS[t] || toolish(t) || !!THINGS[t].eat || HEAVIES.includes(t) || t === 'rod');
let barKnown = null, barLocal = null;   // barLocal: the bar as one last set it here (the register's word on it comes after)   // what one carried when the bar was first drawn: only what comes after it is put on by itself
function barNow() {
    const raw = barLocal ?? (reg?.me ? reg.people().get(reg.me)?.data.hotbar : null);
    const kept = Array.isArray(raw) && raw.length >= HOTBAR ? raw.slice(0, HOTBAR).map(t => (typeof t === 'string' && THINGS[t] ? t : null)) : null;
    const carriedHere = carriedNow().filter(usable);
    let out = kept;
    if (!out) {
        const order = [...carriedHere.filter(t => WEAPONS[t]), ...carriedHere.filter(t => !WEAPONS[t] && toolish(t)), ...carriedHere.filter(t => !WEAPONS[t] && !toolish(t))];
        out = [...new Set(order)].slice(0, HOTBAR); while (out.length < HOTBAR) out.push(null);
    }
    if (who.sheet()) {
        if (!barKnown) barKnown = new Set(carriedHere);
        const fresh = carriedHere.filter(t => !barKnown.has(t) && !out.includes(t));
        for (const t of carriedHere) barKnown.add(t);
        if (fresh.length) { out = [...out]; for (const t of fresh) { const i = out.indexOf(null); if (i >= 0) out[i] = t; } keepBar(out); }
    }
    return [...out];
}
function keepBar(slots) { barLocal = slots.slice(0, HOTBAR); if (reg?.me) reg.set({ hotbar: slots.slice(0, HOTBAR) })?.catch?.(() => {}); setTimeout(() => bar.fresh(), 60); }
function slotOf(t) {
    const n = who.count(t), w = WEAPONS[t], shots = w?.ammo ? who.count(w.ammo) : null;
    return { label: plainName(t), icon: iconOf(t), n: w?.ammo ? shots : THINGS[t].many ? n : null, on: who.held() === t || placingNow?.id === t, off: n ? null : 'none left',
        note: w && !toolish(t) ? (w.ammo && !shots ? 'Nothing to shoot' : who.held() === t ? 'Ready · again to put it away' : 'Ready it') : THINGS[t].eat ? 'Eat one' : THINGS[t].tags.includes('dig') ? 'Dig with it' : THINGS[t].tags.includes('till') ? 'Till a bed' : THINGS[t].tags.includes('mow') ? 'Mow the meadow for hay' : t === 'torch' ? 'Set the grass alight' : farming.CROPS[t] ? 'Sow it' : 'Set it down' };
}
function useSlot(i) { useThing(barNow()[i]); }
function useThing(t) {
    if (!t || !me) return;
    if (!who.count(t)) { notice(`No ${plainName(t).toLowerCase()} left.`); return; }
    if (HEAVIES.includes(t)) { readyHeavy(t); return; }
    if (t === 'rod') { if (fishingNow) stopFishing(); else startFishing(); bar.fresh(); return; }   // (a rod: taken in hand, to cast — fishing.js)
    if (toolish(t)) { if (placingNow?.id === t) stopPlacing(); else startPlacing(t); bar.fresh(); return; }   // (a tool first, though it is a weapon too: a pickaxe digs, a machete mows — Mikko 30.11.2026: "en voi enää hakata hakuilla")
    if (WEAPONS[t]) { who.ready(who.held() === t ? null : t).then(() => { bar.fresh(); readyAsked = 0; }); return; }   // (asked again at once: its reach is shown — rangeview.js)
    if (THINGS[t].eat) who.eat(t).then((ok) => { if (ok) heard.cue('eat'); bar.fresh(); });
}
const bar = dock({
    root: $('acts'),
    groups: [
        { id: 'gestures', label: 'Gestures', key: 'g', icon: TAB_ICONS.gestures, side: 'left', items: () => ACTS.map(a => ({ label: a.label, mark: a.key, run: () => act(a.id) })) },
        { id: 'book', label: 'Bag · Map · Journal · Build', key: 'tab', icon: TAB_ICONS.bag, run: () => toggleBook() },   // (all the rest behind one: the book — below)
    ],
    slots: { count: HOTBAR, items: () => barNow().map(t => t && slotOf(t)), use: (i) => useSlot(i), put: (i, t) => { if (!usable(t)) { notice('That is not something to have to hand.'); return; } const b = barNow().map(x => (x === t ? null : x)); b[i] = t; keepBar(b); }, swap: (i, j) => { const b = barNow(); [b[i], b[j]] = [b[j], b[i]]; keepBar(b); }, clear: (i) => { const b = barNow(); b[i] = null; keepBar(b); },
        menu: (i, e) => { const t = barNow()[i]; if (!t) return; const it = slotOf(t); showMenu(plainName(t), [[it.note.replace(/ ·.*/, ''), () => useSlot(i), 'main'], ['Take it off the bar', () => { const b = barNow(); b[i] = null; keepBar(b); }], ['Look', () => notice(THINGS[t].note)]], e); } },
    status: () => (me && ladenWas < 1 ? { icon: iconOf('crate'), name: 'Heavy-laden', note: 'Slower, and no running · leave some of it at home', tab: 'bag', open: () => who.open() } : null),   // (said whatever is in hand: Mikko 30.11.2026)
    hand: () => {
        if (!me) return null;
        if (buildNow) {
            const T = buildNow.tool;
            if (T === 'blocks' && buildNow.thing) return { icon: iconOf(buildNow.thing), name: `Blocks · ${plainName(buildNow.thing)}${BLOCKS[blockOfThing(buildNow.thing).id].axis ? ' · ' + ['upright', 'along', 'across'][buildNow.axis] : ''}`, note: `Click: set down · right-click: take up · middle: pick · Q: ${THINGS[buildNow.thing].half ? 'whole' : 'half'} blocks${BLOCKS[blockOfThing(buildNow.thing).id].axis ? ' · R: turn it' : ''}`, away: () => stopBuilding() };
            if (T === 'remove') return { icon: iconOf('pickaxe'), name: 'Remove', note: 'Click a block of yours: it comes up, back into your bag', away: () => stopBuilding() };
            if (T === 'road' && roadEdit) return { icon: iconOf('rubble'), name: `Road · reshaping · ${roadEdit.pts.length} bends`, note: 'Drag a bend · click the road for another · right-click a bend to take it out · Enter: done', away: () => finishEdit(true) };
            if (T === 'road' && roadDraft) return { icon: iconOf('rubble'), name: `Road · laying · ${roadDraft.pts.length} ${roadDraft.pts.length === 1 ? 'point' : 'points'}`, note: 'Click where it bends · Enter: done', away: () => finishRoad() };
            if (T === 'road') return { icon: iconOf('rubble'), name: 'Road', note: 'Click the ground to lay one · click one of yours to reshape it · right-click it for more', away: () => stopBuilding() };
            if (T === 'land') return { icon: iconOf('sod'), name: myClaim() ? 'Land · your homestead' : 'Land', note: `${myClaim() ? 'Click to move it here' : `Click to stake ${CLAIM.size} × ${CLAIM.size} m`} · right-click it: grow it, build on it, give it up`, away: () => stopBuilding() };
            if (T === 'dig' && placingNow) return { icon: iconOf(placingNow.id), name: `Dig · ${plainName(placingNow.id)}`, note: 'Click a block of the ground to cut it out', away: () => stopBuilding() };
            return { icon: iconOf('rubble'), name: 'Build editor', note: 'Pick a tool above', away: () => stopBuilding() };
        }
        if (fishingNow) return { icon: iconOf('rod'), name: fishingNow.phase === 'bite' ? 'A bite!' : 'Fishing', note: fishingNow.phase === 'bite' ? 'Click — now!' : fishingNow.phase === 'wait' ? `Waiting, on ${fishingNow.water.name} · click to reel in` : `Click the water to cast · within ${FISHING.reach} m`, away: () => { stopFishing(); bar.fresh(); } };
        if (heavyNow) return { icon: iconOf(heavyNow), name: `${plainName(heavyNow)} in hand`, note: heavySaid ? `${heavySaid} · Esc: put away` : HEAVY_DOES[heavyNow].split(' · ')[0], away: () => putHeavyAway() };
        if (roadEdit) return { icon: iconOf('rubble'), name: `Reshaping a road · ${roadEdit.pts.length} bends`, note: 'Drag a bend · click the road for another · right-click a bend to take it out', away: () => finishEdit(true) };
        if (roadDraft) return { icon: iconOf('rubble'), name: `Laying a road · ${roadDraft.pts.length} ${roadDraft.pts.length === 1 ? 'point' : 'points'}`, note: 'Click where it bends · put away to finish it', away: () => finishRoad() };
        if (vaultIn?.s.cell === 'carried') return { icon: iconOf('cell'), name: 'A power cell, carried', note: 'Put it into a relay — or back where it lay', away: () => notice('Put it into a relay, or back where it lay: it is not yours to keep.') };
        if (carried) return { icon: iconOf(carried.kind === 'ball' ? 'pebble' : 'crate'), name: carried.kind === 'ball' ? 'A ball in your hands' : 'A barrel in your arms', note: 'Click to throw it · put it away to set it down', away: () => { putBodyDown(); bar.fresh(); } };
        const p = placingNow;
        if (p) return { icon: iconOf(p.trophy ? 'crate' : p.id), away: () => stopPlacing(),
            name: p.by < 0 ? `Digging · ${plainName(p.id)}` : p.by ? `${p.id === 'rubble' ? 'Stone' : 'Earth'} in hand × ${who.count(p.id)}` : `${p.trophy?.name ?? plainName(p.id)} in hand`,
            note: p.by && p.why ? `Not here: ${p.why}` : p.by && !p.at ? 'Point at a block — its side or its top' : p.by < 0 ? `Click a block to cut it out${p.told ? ' · ' + p.told : ''}` : p.by ? 'Click the side or top of a block to set one against it — quick clicks all count' : p.farm === 'till' ? `Click the ground to till a bed · ${myFields().length} of ${farming.MOST}` : p.farm === 'sow' ? 'Click a bare bed of yours to sow it' : p.farm === 'mow' ? 'Click the meadow to cut it · its hay is yours' : p.farm === 'burn' ? 'Click the grass to set it alight' : p.furn ? (p.why && p.at ? `Not here: ${p.why}` : 'Click the floor of your house · R turns it') : 'Click to put it down · R turns it' };
        const w = who.held();
        if (w) return { icon: iconOf(w), name: `${plainName(w)} ready`, note: 'For when it comes to a fight', away: () => { who.ready(null).then(() => bar.fresh()); } };
        return null;
    },
});
// EVERYTHING BY VERBS (isle/homeverbs.js; Mikko 26.12.2026: "perus hommailu on kuitenkin keskustelua ja seikkailua,
// niin tämä on mahdollisimman luonteva käyttis"): the panel of the adventure islands, here over everything that can be
// done anyway, on every island ("Paneelin pitää olla default"). It gives way to whatever has controls of its own: a fight, building, a rod or a tool in hand, a book open.
const sayMyself = (text) => words.say(text, { at: () => headNow(), speak: sayMine });
const nearTo = (t, reach, run) => { const far = Math.hypot(me.at[0] - t.at[0], me.at[2] - t.at[2]) || 1; if (far <= reach) { run(); return; } me.doing = null; me.seatGoal = null; head([t.at[0] + (me.at[0] - t.at[0]) / far * (t.r + 0.8), t.at[2] + (me.at[2] - t.at[2]) / far * (t.r + 0.8)]); me.then = { run }; };
const rowLike = (t, is) => { const r = rowsFor(t).rows.find(x => is.test(x[0])); return r ? r[1] : null; };
function withThing(id, t) {   // one of one's things used with what stands there
    if (inventing && (isOddThing(id) || t.key === 'inv.bench')) return () => { if (!inventing.use(id, t)) sayMyself(t.kind === 'folk' ? 'They look at it, and then at me, and are very polite.' : 'Not here. It wants a workbench.'); };
    if (taleHas(id, t)) return taleWith('Use', id, t);
    if ((t.kind === 'tree' || t.kind === 'log') && hitsWith(id)) return () => (who.held() === id ? Promise.resolve() : who.ready(id)).then(() => (t.kind === 'tree' ? fellAt(t.tr) : cutLogAt(t.log)));
    if (t.kind === 'furniture' && t.piece === 'cabinet' && rummage.FORCE[id]) { const does = rummage.FORCE[id].does; return rowLike(t, new RegExp(`^${does}`)); }
    if (t.kind === 'bed' && farming.CROPS[id]) return rowLike(t, new RegExp(`^Sow ${plainName(id)}$`));
    return giveThing(id, t, true);
}
// The island's own story and its odd things (isle/hometale.js): what is carried of it, and what stands there of it.
const taleHas = (id, t) => !!homeTold && (homeTold.has(id) || t.kind === 'curio');
const taleWith = (verb, id, t) => (t.kind === 'curio' || t.kind === 'folk' ? () => homeTold.act(verb, id, t.kind === 'folk' ? t.npc.id : t.id, homeTold.has(id) ? {} : { name: plainName(id).toLowerCase(), tags: THINGS[id].tags ?? [] }) : null);
function makeHomeTold() {
    homeTold = homeTale({ scene, groundAt: groundY, sea: WATER_LEVEL, me: () => me, words, mine: sayMyself, near: nearTo, panel: () => home,
        head: (id) => { const h = folk.head(id); return h ? [h[0], h[1] + 0.5, h[2]] : [isle.OFFICE[0], groundY(...isle.OFFICE) + 2.2, isle.OFFICE[1]]; }, folkSay: (id, text) => folk.say(id, text),
        marks: () => who.sheet()?.marks ?? null, did: (names) => who.did(names), finish: keepMark, pay: async (n) => { for (let i = 0; i < 8 && !await who.grant({ coins: n }); i++) await waitFor(0.6); },
        cue: (n) => heard.cue(n), bell: (hz, at, loud) => heard.bell(hz, at, loud), babble: (note, voice, at, loud) => heard.said(note, voice, at, loud), show: (how) => { showing = how; },
        taken: (x, z) => !!claimAt(claimsNow(), x, z), wind: (hour) => { if (hour === wound) return; wound = hour; far.apply(skyNow()); draw(); } });
    for (const s of homeTold.solids()) villageWalk?.put(s);
}
// Clive, and what comes of what one tells him (isle/cliveview.js).
function watchFrame(seconds) {
    if (!home || !walk) return;
    watch ??= cliveView({ scene, groundAt: groundY, sea: WATER_LEVEL, me: () => me, folk, words, mine: sayMyself, panel: () => home, cue: (n) => heard.cue(n), notice,
        dry: (x, z) => deckAt(x, z) > 0 || (isle.shoreOf(x, z) > 0.8 && isle.freshFar(x, z) > 0.4 && !homeAt(x, z)), marks: () => who.sheet()?.marks ?? null, did: (names) => who.did(names), body: (look, then) => whenPeople(() => then(personOf(fixLook(look), personStuff))),
        fetch: () => rowTo(isle.LANDS.find(l => l.id === 'release')), rest: () => rowTo({ ...isle.LANDS[0], name: 'A little rest' }), show: (how) => { showing = how; } });
    watch.frame(seconds, !!me && !goingHome && !vaultIn && hereOn().id === 'home', home.on() && !homeTold.busy() && !arrival.active() && !homeAt(me.at[0], me.at[2]) && !me.cine, skyNow().hour);
}
function giveThing(id, t, using = false) {
    if (isOddThing(id) && t.kind === 'person') return () => sayMyself('I would sooner keep that one. Everybody has to find their own.');
    if (taleHas(id, t)) return taleWith(using ? 'Use' : 'Give', id, t);
    if (t.kind === 'folk') {
        const npc = t.npc.id; if (LOST[npc]?.[0] === id) return rowLike(t, /^Give back/);
        return () => nearTo(t, 3.2, () => { const at = folk.at(npc); if (at && me) me.yaw = Math.atan2(-(at[0] - me.at[0]), -(at[1] - me.at[2])); words.say(giftLine(npc), { color: colorOf(npc), at: () => { const h = folk.head(npc) ?? headNow(); return [h[0], h[1] + 0.5, h[2]]; }, speak: (x) => folk.say(npc, x) }); });
    }
    if (t.kind === 'person') return () => who.giveTo({ id: t.owner, name: t.name }, id);
    if (t.kind === 'critter' && t.critter.kind !== 'hen' && FEEDS[t.critter.kind](id)) return () => adopt(t.critter, id);
    if (t.kind === 'critter' || t.kind === 'pet' || t.kind === 'animal') return () => sayMyself(using ? 'It would rather I did not.' : 'It has a good sniff at it, and gives it back.');
    return null;
}
const home = !ISLE ? null : homeVerbs({
    rowsFor: (t) => rowsFor(t), primaryOf: (rows) => primaryOf(rows), menu: (name, rows, e) => showMenu(name, rows, e), say: sayMyself,
    aloud: (is, run) => { aloud = (text) => { if (!is(text)) return false; sayMyself(text); return true; }; try { run(); } finally { aloud = null; } },
    bag: () => {
        const told = homeTold?.on() ? homeTold.bag() : []; if (!who.sheet()) return told;
        const first5 = barNow(), have = [...new Set(carriedNow())].filter(t => THINGS[t] && who.count(t));
        return [...told, ...[...first5.filter(t => t && have.includes(t)), ...have.filter(t => !first5.includes(t))].map((id) => { const i = first5.indexOf(id), w = WEAPONS[id], n = w?.ammo ? who.count(w.ammo) : THINGS[id].many ? who.count(id) : null; return { id, name: plainName(id), icon: iconOf(id), n, on: who.held() === id, key: i >= 0 ? String(i + 1) : null }; })];
    },
    mix: (a, b) => !!inventing?.mix(a, b),
    use: (id) => { if (INVENTED[id] && inventing?.use(id)) return; if (usable(id)) useThing(id); else aloud === null && home.look(id); },
    tale: { has: (id) => !!homeTold?.on() && homeTold.has(id), busy: () => homeTold.busy(), act: (...a) => homeTold.act(...a) },
    waits: (id) => (homeTold?.has(id) ? homeTold.waits(id) : INVENTED[id] ? 'click it again to use it' : THINGS[id].eat ? 'click it again to eat it' : hitsWith(id) ? `click it again to ${toolish(id) ? 'take it in hand' : who.held() === id ? 'put it away' : 'ready it'}` : usable(id) ? null : 'on what?'),
    withThing: (id, t) => withThing(id, t), give: (id, t) => giveThing(id, t),
    note: (id) => home.look(id),
    tools: [['Gestures', TAB_ICONS.gestures, () => bar.toggle('gestures'), 'left'], ['Say', TAB_ICONS.say, () => sayNow(), 'left'], ['Bag & map', TAB_ICONS.bag, () => toggleBook()]],
});
if (home) home.look = (id) => { const text = THINGS[id].note ?? THINGS[id].name; if (/\b(you|your)\b/i.test(text)) notice(`${plainName(id)}. ${text}`); else sayMyself(text); };
let homeSeen = 0;
function verbsFrame(now) {
    if (!home) return;
    home.show(!!me && !first && !vaultIn && !trialNow()?.flying?.() && !tale() && !lost?.on() && !programs?.debug?.desk?.showing?.() && !fight?.on() && !buildNow && !placingNow && !fishingNow && !heavyNow && !roadEdit && !roadDraft && !carried && !siting && !builder.mode() && !who.showing() && !bookOpenTab() && !document.body.classList.contains('starting'));
    if (home.on() && now - homeSeen > 400) { homeSeen = now; home.fresh(); }
}
$('view').addEventListener('pointerdown', () => { bar.close(); });   // (a click on the village: the tray is done with)
// The animals of the country (animals.js, fauna.js): each kind where it likes to live — in the woods, at their edge,
// in the open, by the water — and none of them in the village. Made once the village stands (what is in their way
// is what is in one's own: walk).
let beasts = null, beastHomes = [];
function makeBeasts() {
    const KEEP = 16, yards = plots.map(p => { const xs = p.outline.map(q => q[0]), zs = p.outline.map(q => q[1]); return [Math.min(...xs) - KEEP, Math.min(...zs) - KEEP, Math.max(...xs) + KEEP, Math.max(...zs) + KEEP]; });   // (so far from anyone's plot)
    const village = (x, z) => yards.some(b => x > b[0] && z > b[1] && x < b[2] && z < b[3]);
    const fits = (kind, x, z, beside = false) => {
        if (village(x, z) || freeAt(x, z) === null) return false;
        if (shoreFar(x, z) < 1.5 || (ISLE && !isle.GENTLE.includes(kind))) return false;   // (nothing on the home island that could hurt one)
        if (beside) return true;   // (one of a band, by the first of it)
        const where = SPECIES[kind].where, wood = eco.woodAt(x, z);
        return where === 'wood' ? wood > 0.55 : where === 'edge' ? wood > 0.12 && wood < 0.6 : where === 'wet' ? eco.wetAt(x, z) > 0.3 && wood < 0.8 : wood < 0.12;
    };
    beastHomes = homesOf({ area: { x0: -340, z0: -280, x1: 340, z1: 280 }, fits, rand: sequenceOf(20261129) });
    return fauna({ scene, homes: beastHomes, groundAt: groundY, free: (x, z, from = null) => !village(x, z) && dryAt(x, z, from) });
}
// The Hollow (hollows.js, haunt.js): in the woods, well away from the village — a few to a place. They come for one
// who gets near; what happens when one of them gets there is the fight (fight.js).
let horde = null, wildHorde = null, deepHorde = null, deepMachines = null;
// Who is here, and who keeps the Hollow of the country moving for everyone (keeper.js — Mikko 30.11.: "Viholliset pitää
// olla että voi taistella yhdessä"): the keeper moves them toward whoever is nearest and says where they are, five
// times a second; everyone else sees them where it says. One of them put down by anyone is down for all.
const placeNow = () => (vaultIn ? (vaultIn.deep ? `deep:${vaultIn.deep.hour}:${vaultIn.deep.floor}` : `vault:${vaultIn.id}`) : 'world');
const fitNow = () => { const s = who.sheet?.(); return s ? fitOf(s) : null; };
const keep = keeping({ room, mine: () => me && { at: me.at.map(v => Math.round(v * 100) / 100), reg: reg?.me ?? null, held: who.held?.() ?? null, place: placeNow(), fighting: !!fight?.on(), fit: fitNow() } });
const poseOf = (o) => { const p = there.peers.get(o.peer); return p ? [p.to[0], p.to[2]] : o.at ? [o.at[0], o.at[2]] : null; };
// those of us out in the country who could be come for (oneself among them, when one could be): [{ token, at: [x, z] }]
function preyNow() {
    const out = [];
    if (me && !vaultIn && !fight?.on() && !byFire && me.at[1] < groundY(me.at[0], me.at[2]) + 2.5 && !land.roomAt(me.at[0], me.at[2], me.at[1] + 0.05)) out.push({ token: keep.token, at: [me.at[0], me.at[2]] });
    for (const o of keep.others()) { const at = o.place === 'world' && !o.fighting ? poseOf(o) : null; if (at) out.push({ token: o.token, at }); }
    return out;
}
let hollowWord = new Map(), hollowTold = 0, preyWas = [];
function wildFrame(seconds, now) {
    const centre = me ? [me.at[0], me.at[2]] : [controls.target.x, controls.target.z];
    const prey = preyWas = preyNow(), centres = [centre, ...keep.others().filter(o => o.place === 'world').map(poseOf).filter(Boolean)];
    const nearest = (h) => { let best = null, d = Infinity; for (const p of prey) { const k = Math.hypot(p.at[0] - h.at[0], p.at[1] - h.at[1]); if (k < d) { d = k; best = p.at; } } return best; };
    if (keep.keeps()) {
        horde.update(seconds, { centre, centres, prey: nearest, night: skyNow().night });
        if (keep.others().length && now - hollowTold > 200) { hollowTold = now; room.send({ t: 'hollows', list: wildHorde.snapshot(centres) }); }
    } else horde.update(seconds, { centre, centres, follow: hollowWord, night: skyNow().night });
}
// one of them got to somebody (the keeper's word): oneself — the fight is on — or one of the others, told so
function wildMet(ids) {
    const to = new Map();
    for (const id of ids) {
        const w = wildHorde.where(id); if (!w) continue;
        let best = null, d = Infinity;
        for (const p of preyWas) { const k = Math.hypot(p.at[0] - w[0], p.at[1] - w[1]); if (k < d) { d = k; best = p.token; } }
        if (best) to.set(best, [...(to.get(best) ?? []), id]);
    }
    for (const [token, list] of to) if (token === keep.token) hollowsMet(list); else room.send({ t: 'met', to: token, ids: list });
}
room.on(({ data }) => {
    if (!data || !wildHorde) return;
    if (data.t === 'hollows' && Array.isArray(data.list) && !keep.keeps()) hollowWord = new Map(data.list.filter(r => Array.isArray(r) && r.length >= 7 && typeof r[0] === 'string').map(r => [r[0], { at: [r[1], r[2]], yaw: r[3], speed: r[4], state: r[5], down: !!r[6] }]));
    if (data.t === 'met' && data.to === keep.token && Array.isArray(data.ids)) hollowsMet(data.ids.filter(id => typeof id === 'string'));
    if (data.t === 'fell' && typeof data.id === 'string' && !data.id.startsWith('deep')) { wildHorde.fall(data.id); if (data.id.startsWith('mach.surveyor')) surveyor?.fall(data.id); else if (data.id.startsWith('mach.')) drillMachines?.fall(data.id); }
    if (data.t === 'raid' && !fight?.on()) { const v = VILLAGES.find(o => o.id === data.id); if (v) wildHorde.again(v.foes.map(f => f.id)); }
    if (data.t === 'drill' && DRILLS.some(d => d.id === data.id) && !fight?.on()) drillAgain(data.id, false);
    if (data.t === 'found' && typeof data.id === 'string' && me && hereOn().id === data.land) finds?.gone(data.land, data.id);   // (a heavy thing: whoever takes it up has it for all who are there)
});
// (horde: the one the fight and the shots know — the Hollow of the country, or down in the Deep those of the floor one is on)
function makeHorde() {
    const KEEP = 45, yards = plots.map(p => { const xs = p.outline.map(q => q[0]), zs = p.outline.map(q => q[1]); return [Math.min(...xs) - KEEP, Math.min(...zs) - KEEP, Math.max(...xs) + KEEP, Math.max(...zs) + KEEP]; });   // (so far from anyone's plot: none of them at a village's fences)
    const out = (x, z) => !yards.some(b => x > b[0] && z > b[1] && x < b[2] && z < b[3]);
    const fits = (x, z, beside = false) => out(x, z) && freeAt(x, z) !== null && (beside || eco.woodAt(x, z) > 0.5);
    wildHorde = haunt({ sound: (n, at) => heard.cue(n, at), scene, homes: ISLE ? [...WILDS.flatMap(w => w.foes), ...DRILLS.flatMap(d => d.foes).filter(f => f.id.startsWith('drill.')), ...VILLAGES.flatMap(v => v.foes)] : hollowHomes({ area: { x0: -340, z0: -280, x1: 340, z1: 280 }, fits, rand: sequenceOf(20261130) }), groundAt: groundY, free: (x, z) => out(x, z) && freeAt(x, z) !== null, met: (ids) => wildMet(ids) });
    // (deep.* — a Hollow of the Deep; deepm.* — one of its machines: deepmachines.js)
    const of = (id) => (String(id).startsWith('mach.surveyor') ? surveyor : String(id).startsWith('mach.') ? drillMachines : String(id).startsWith('deepm.') ? deepMachines : String(id).startsWith('deep.') ? deepHorde : wildHorde), here = () => (vaultIn?.deep ? [deepHorde, deepMachines] : [wildHorde, drillMachines, surveyor]).filter(Boolean);
    return {
        count: wildHorde.count, update: (seconds, opts) => wildHorde.update(seconds, opts), kindOf: (id) => of(id)?.kindOf?.(id) ?? 'hollow', standing: (id) => of(id)?.standing?.(id) ?? true, hull: (id) => of(id)?.hull?.() ?? null, eye: (id) => of(id)?.eye?.() ?? null,
        all: () => here().flatMap(o => o.all()), around: (at, far) => here().flatMap(o => o.around(at, far)), near: () => here()[0]?.near() ?? null, calm: (far, seconds) => { for (const o of here()) o.calm(far, seconds); },
        where: (id) => of(id)?.where(id) ?? null, put: (id, at) => of(id)?.put(id, at), face: (id, at) => of(id)?.face(id, at), hurt: (id, hard) => of(id)?.hurt(id, hard),
        throwing: (id) => of(id)?.throwing?.(id) ?? waitFor(0.3), go: (id, steps, pace) => of(id)?.go(id, steps, pace) ?? Promise.resolve(), strike: (id, beam) => of(id)?.strike(id, beam) ?? waitFor(0.3), fling: (id, to, how) => of(id)?.fling?.(id, to, how) ?? Promise.resolve(),
        yield: (id) => of(id)?.yield?.(id), veil: (id, on) => of(id)?.veil?.(id, on), arrive: (ids, from) => wildHorde.arrive(ids, from), muzzle: (id) => of(id)?.muzzle?.(id) ?? null,
        fall: (id) => { if (String(id).startsWith('deep') && vaultIn?.deep) deepDowned.add(`${vaultIn.deep.hour}.${id}`); else if (!String(id).startsWith('deep')) room.send({ t: 'fell', id }); of(id)?.fall(id); },   // (one of the country's: down for everyone)
        hold: (ids) => { for (const id of ids) of(id)?.hold([id]); }, free: (ids, calm) => { for (const id of ids) of(id)?.free([id], calm); },
    };
}
// The Hollow down in the Deep: those of the floor one is on (deep.js), but those put down this hour stay down (till the hour turns the floor over).
const deepDowned = new Set();
function deepHollows(def, origin, hour) {
    deepHorde?.dispose(); deepHorde = null; deepMachines?.dispose(); deepMachines = null;
    if (!horde) return;
    const homes = def.hollows.filter(h => !deepDowned.has(`${hour}.${h.id}`)).map(h => ({ ...h, home: [origin[0] + h.home[0], origin[2] + h.home[1]] }));
    const free = (x, z) => !!vaultIn && [[0.26, 0], [-0.26, 0], [0, 0.26], [0, -0.26]].every(([a, b]) => { const [lx, lz] = vaultLocal(x + a, z + b); return vaultHeight(vaultIn.v, vaultIn.s, lx, lz, null) === 0; });
    deepHorde = haunt({ sound: (n, at) => heard.cue(n, at), scene, homes, groundAt: groundY, free, met: (ids) => hollowsMet(ids) });
    deepHorde.calm(1e9, 6);   // (come down the stair: a breath first — they take no notice of one for a few seconds)
    // what can see what down there: a line from one to the other over nothing but floor, and not too long
    const sees = (a, b, far) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > far) return false; for (let t = 0.3; t < d; t += 0.25) { const [lx, lz] = vaultLocal(a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d); if (vaultHeight(vaultIn.v, vaultIn.s, lx, lz, null) !== 0) return false; } return true; };
    deepMachines = machinery({ heard, scene, list: def.machines.filter(m => !deepDowned.has(`${hour}.${m.id}`)).map(m => ({ ...m, at: [origin[0] + m.at[0], origin[2] + m.at[1]] })), floorY: origin[1], free, sees, heard, met: (ids) => hollowsMet(ids) });
    deepMachines.calm(0, 6);
}
// How they find one down there: by the ways — the squares one can stand on, counted out from where one is (again when one moves to another)
function deepWays() {
    const V = vaultIn, [mx, mz] = meLocal().map(Math.floor), k = `${mx},${mz}`;
    if (V.flowAt !== k) {
        V.flowAt = k; V.flow = new Map([[k, 0]]);
        const queue = [[mx, mz]];
        while (queue.length) { const [x, z] = queue.shift(), d = V.flow.get(`${x},${z}`); if (d >= 40) continue; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nk = `${x + dx},${z + dz}`; if (!V.flow.has(nk) && vaultHeight(V.v, V.s, x + dx + 0.5, z + dz + 0.5, null) === 0) { V.flow.set(nk, d + 1); queue.push([x + dx, z + dz]); } } }
    }
    const cellOf = (h) => vaultLocal(h.at[0], h.at[1]).map(Math.floor);
    return {
        far: (h) => { const [x, z] = cellOf(h), d = V.flow.get(`${x},${z}`); return d === undefined ? Infinity : d + 0.5; },
        way: (h) => {
            const [x, z] = cellOf(h), d = V.flow.get(`${x},${z}`);
            if (d === undefined || d <= 1) return [me.at[0], me.at[2]];
            let best = null;
            for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = V.flow.get(`${x + dx},${z + dz}`); if (n !== undefined && (!best || n < best[2])) best = [x + dx, z + dz, n]; }
            return best ? [V.origin[0] + best[0] + 0.5, V.origin[2] + best[1] + 0.5] : [me.at[0], me.at[2]];
        },
    };
}
// The fight (fight.js): it is on when one of them gets to one — or when one goes for one of them first.
let fight = null;
const waitFor = (seconds) => new Promise(done => setTimeout(done, seconds * 1000));
const fightBody = {
    at: () => me.at,
    stop() { me.goal = null; me.route = null; me.then = null; me.seatGoal = null; me.doing = null; held.clear(); ringAt(null); showRoute(); },
    walk: (places) => new Promise((done) => {
        if (!me || !places.length) { done(); return; }
        upAgain();
        const last = places[places.length - 1];
        if (Math.hypot(last[0] - me.at[0], last[1] - me.at[2]) < 0.05) { done(); return; }
        let told = false;
        const there = () => { if (told) return; told = true; if (me) { me.at[0] = last[0]; me.at[2] = last[1]; me.goal = null; me.route = null; showRoute(); } done(); };
        me.route = places.map(p => [...p]); me.goal = me.route[0]; me.stuck = 0; me.hurry = true; me.seatGoal = null; me.doing = null; me.then = { run: there };
        setTimeout(there, 1500 + places.length * 700);   // (whatever came of the walking, the fight goes on)
    }),
    face(at) { upAgain(); if (me && at) me.yaw = Math.atan2(me.at[0] - at[0], me.at[2] - at[1]); },
    async strike(kind) {
        if (!me) return;
        if (kind === 'melee') { me.doing = { clip: 'Chop', until: performance.now() + 800 }; room.send({ t: 'do', name: 'Chop' }); await waitFor(0.5); }
        else if (kind === 'dig') { const act = quickly('Dig', 0.4); me.doing = { ...act, until: performance.now() + act.seconds * 1000 }; room.send({ t: 'do', name: 'Dig' }); await waitFor(act.hit); }
        else if (kind === 'kick') { me.person.once('Kick'); room.send({ t: 'do', name: 'Kick' }); await waitFor(0.21); }
        else if (kind === 'throw') { me.person.once('Throw'); room.send({ t: 'do', name: 'Throw' }); await waitFor(0.35); }
        else { me.aimUntil = performance.now() + 950; await waitFor(0.42); }
        draw();
    },
    muzzle: () => me?.person.muzzle() ?? null,
    // thrown there (stage.js), through the air: flungFrame
    // over: heels over head (a blast), or on one's back (a kick) — told when one is down; one gets up by oneself (tumble.js)
    fling: (to, long, high, over = null) => new Promise((done) => { if (!me) { done(); return; } fightBody.stop(); me.flung = { from: [...me.at], to: [to[0], groundY(to[0], to[1]), to[1]], t: 0, long, high, done, over: over && !first ? tumbleOf({ from: [me.at[0], me.at[2]], to, long, high, strong: over === 'blast', hips: 0.86, floor: groundY }) : null }; setTimeout(done, long * 1000 + 1500); }),
    flinch: (hard) => { if (!me?.flung) me?.person.flinch(hard); },
};
function upAgain() {   // on one's feet, wherever one came down
    const f = me?.flung; if (!f?.over) return;
    me.at = [...f.to]; me.flung = null; me.on = 'ground'; me.person.loosen(0); me.person.root.rotation.set(0, me.yaw, 0); me.person.root.position.set(...me.at); f.done();
}
function flungFrame(seconds) {
    const f = me?.flung;
    if (!f) return;
    if (f.over) {
        const o = f.over, was = o.landed, up = o.step(seconds);
        me.at = [o.at[0], o.y, o.at[1]]; me.vy = 0; me.on = 'ground'; me.person.loosen(o.loose);
        if (o.landed && !was) f.done();
        if (up) {
            upAgain();   // (thrown out of the picture, or in behind the panel: the view comes after one)
            const p = project([me.at[0], me.at[1] + 1, me.at[2]]), w = canvas.clientWidth, h = canvas.clientHeight, panel = document.getElementById('fight')?.getBoundingClientRect();
            if (!first && (!p || p[0] < w * 0.06 || p[0] > w * 0.94 || p[1] < h * 0.08 || p[1] > (panel?.height ? panel.top : h) - 12)) me.framing = true;
        } else o.place(me.person.root, me.yaw);
        return;
    }
    f.t += seconds;
    const u = Math.min(1, f.t / f.long);
    me.at = f.from.map((v, i) => v + (f.to[i] - v) * u + (i === 1 ? 4 * f.high * u * (1 - u) : 0));
    me.vy = 0;
    if (u >= 1) { me.flung = null; me.on = 'ground'; f.done(); }
    me.person.root.position.set(...me.at);
}
// What is seen of a fight (fightfx.js), and what stands about to be fought with, where there is any (Broken Well).
const fx = fightFx({ scene, groundY, sight: (from, aim, far) => walk?.sight(from, aim, far) ?? null });
const HOLE_CELLS = new Set(WELL.stage.hole.map(c => c.join(',')));
function makeStage() {
    if (!ISLE || stagePlace || !villageWalk) return stagePlace;
    stagePlace = stageView({ scene, groundAt: groundY, items: { barrels: [...WILDS.flatMap(w => w.stage.barrels), ...DRILLS.flatMap(d => d.barrels), ...VILLAGES.flatMap(v => v.stage.barrels)], snags: [...WILDS.flatMap(w => w.stage.snags), ...DRILLS.flatMap(d => d.snags)] }, put: (s) => villageWalk?.put(s), take: (s) => villageWalk?.take(s),
        dry: (x, z) => lush.grassAt(x + 0.5, z + 0.5) && skyNow().rain !== true, pit: (x, z) => HOLE_CELLS.has(`${x},${z}`), bare: (cells) => { stageBare = cells; bareGrass(); },
        works: worksView({ scene, groundAt: (x, z) => eco.groundAt(x, z), fx, cue: (n, at) => heard.cue(n, at), places: [...WILDS.map(w => w.stage), ...DRILLS, ...VILLAGES.map(v => v.stage)], put: (s) => villageWalk?.put(s), take: (s) => villageWalk?.take(s), dig: (cells) => { fightDug = cells; if (reg) showLand(); }, bare: (cells) => { worksBare = cells; bareGrass(); } }) });
    // (on an island with a fight of its own: what heavy things one has picked up there, and who is in it)
    const { stage } = stagePlace;
    stagePlace.stage = (at, far) => {
        if (raidNow) {   // (a village: all of those of it, each with what they know so far)
            const v = raidNow.v, b = stage(v.at, 48);
            return { barrels: b?.barrels ?? [], snags: [], ...stagePlace.works.at(v.at, 60), ids: raidNow.list.map(f => f.id), folk: Object.fromEntries(raidNow.list.map(f => [f.id, { name: f.name, yaw: f.yaw, ...(f.unaware ? { unaware: true } : {}), ...(f.lies ? { lies: true } : {}) }])), sight: true, says: v.says };
        }
        const s = stage(at, far), d = DRILLS.find(o => o.id === isle.landAt(...at)?.drill);
        if (!d) return s && { ...s, roles: { 'farm.1': 'flank', 'farm.2': 'crawler', 'well.d.1': 'hook' } };
        drillNow = d;
        const built = stagePlace.works.at(d.at, 40);
        const roles = Object.fromEntries(d.foes.map((f, i) => [f.id, d.roles?.[i] ?? ({
            'mach.swarm.7': 'medic', 'drill.closing.13': 'brute', 'drill.closing.14': 'caller',
        })[f.id]]));
        return { barrels: (s?.barrels ?? []).filter(b => Math.hypot(b.at[0] - d.at[0], b.at[1] - d.at[1]) < (d.village ? 34 : 24)), snags: s?.snags ?? [], ...built, dig: !!d.dig, boards: d.boards ?? 0, waves: d.waves ? d.waves.map(([round, n], i) => { const at = d.waves.slice(0, i).reduce((sum, w) => sum + w[1], 0); return { round, ids: d.foes.slice(at, at + n).map(f => f.id) }; }) : null, kit: finds?.kit(d.id) ?? null, roles, ids: d.foes.map(f => f.id).filter(id => horde.standing(id)), says: d.on };
    };
    return stagePlace;
}
// A FIGHT THAT COMES OF WHAT ONE DOES IN A VILLAGE (adventure/view.js brawlNow): those of the story who fight are taken over
// from where they stand, each with their own face, and given back when it is over. → 'won' | 'lost' | 'fled', or null: none came of it
let raidNow = null;
const raidIds = (v) => v.foes.map(f => f.id);
async function raid(A, list, shot, taken) {
    const v = VILLAGES.find(o => o.id === A.id);
    if (!fight || fight.on() || raidNow || !wildHorde || !me || !makeStage()) return null;
    if (!who.sheet()) { notice('Not yet: you are not somebody here. (Are you signed in?)'); return null; }
    const mine = list.map(f => ({ ...f, id: `raid.${v.id}.${f.id}` })); room.send({ t: 'raid', id: v.id });
    wildHorde.again(raidIds(v)); for (const f of mine) wildHorde.stand(f.id, f.at, f.yaw);
    me.goal = null; me.route = null; me.then = null; ringAt(null); showRoute(); if (first) setFirst(false);
    for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r));
    taken(); if (menuOpen()) closeMenu(); bar.close(); showing = null;
    return new Promise((done) => {
        raidNow = { v, list: mine, done };
        const at = shot?.at ? `raid.${v.id}.${shot.at}` : null;
        if (!fight.begin(mine.map(f => f.id), shot ? { ...shot, at } : null)) { raidNow = null; wildHorde.again(raidIds(v)); done(null); }
    });
}
async function raidOver(outcome) {
    const { v, done } = raidNow, dark = outcome !== 'fled';
    if (outcome === 'lost') { await died(() => { wildHorde.again(raidIds(v)); raidNow = null; done(outcome); }); return; }
    if (dark) { await waitFor(1.6); blackout.classList.add('on'); await waitFor(1.1); }
    wildHorde.again(raidIds(v)); raidNow = null; done(outcome); await waitFor(0.6);
    if (dark) blackout.classList.remove('on');
}
// Whether one sees from there to there: only whole walls are in the way (works.js), and not where there is a window.
const seesTo = (a, b) => { const S = stagePlace?.works; return !S || clear([Math.floor(a[0]), Math.floor(a[2])], [Math.floor(b[0]), Math.floor(b[2])], (x, z) => S.shut(x, z)); };
// THE FIGHTS WITH HEAVY WEAPONS (isle/lands.js DRILLS): each on its own island. Nobody rings for it (Mikko 28.12.2026:
// "taistelukelloja pitäisi välttää"): it begins when they have seen one, or of what one does there. Till then they wait where they were put.

function makeDrills(l = hereOn()) {
    if (drills || !l.drill) return;
    drills = drillView({ scene, groundAt: groundY, sea: WATER_LEVEL });
    for (const s of drills.solids()) villageWalk?.put(s);
    surveyor = strider({ scene, home: DRILLS.find(d => d.id === 'surveyor').foes[0], groundAt: groundY, cue: (n, at) => heard.cue(n, at) });
    drillPower();
}
function drillPower() {   // the drones and the guns, new: on their pads, their barrels hung down
    drillMachines?.dispose();
    const list = DRILLS.flatMap(d => d.foes).filter(f => f.kind === 'drone' || f.kind === 'turret').map(f => ({ id: f.id, kind: f.kind, at: f.home, face: f.face }));
    drillMachines = machinery({ scene, heard, list, floorY: groundY(...list[0].at), free: (x, z) => freeAt(x, z) !== null, sees: () => false });
}
function makeFinds() {
    finds ??= findsView({ scene, groundAt: groundY, notice, cue: (n) => heard.cue(n), count: (id) => who.count(id), claim: who.claim, grant: who.grant,
        taken: (land, f, mine) => { bar.fresh(); if (mine && f.kit) room.send({ t: 'found', land, id: f.id }); const d = DRILLS.find(o => o.id === land); if (mine && d && f.kit && (f.begins || (d.all && finds.all(land)))) setTimeout(() => drillBegin(land), f.begins ? 900 : 1600); } });
}
// The island as it was before anybody came: they stand where they stood, and what lay about lies there.
function drillAgain(id, tell = true) {
    const d = DRILLS.find(o => o.id === id);
    wildHorde?.again(d.foes.map(f => f.id));
    if (id === 'surveyor') surveyor?.again(); else if (d.foes.some(f => f.id.startsWith('mach.')) && drills) drillPower();
    stagePlace?.again(); finds?.again(id); wary = { id, heed: {}, on: 0, still: 0, won: false };
    if (tell) room.send({ t: 'drill', id });
}
const DRILL_VIEW = { stores: [5, 38, 0.78, 0.62], yard: [5.5, 32, 0.76, 0.65] };
function drillView3(id) {   // the view: over the whole of it, wherever one was when it began — and oneself clear of the panel
    const d = DRILLS.find(o => o.id === id), [x, , z] = me.at; if (d.village) { showing = { at: [x, groundY(x, z), z + 2.5], far: 36, up: 0.8, back: 0.6 }; return; }   // (a village is too large to be seen whole: what is round one, and then it goes with one)
    const V = DRILL_VIEW[id], many = [0, 1].map(i => d.foes.reduce((n, f) => n + f.home[i], 0) / d.foes.length);
    showing = V ? { at: [d.at[0] + 0.5, groundY(x, z), d.at[1] + V[0]], far: V[1], up: V[2], back: V[3] } : id === 'crowd' ? { at: [x, groundY(x, z), z + 4], far: 36 } : { at: [(x + many[0]) / 2, groundY(x, z), (z + many[1]) / 2 + 3], far: Math.min(48, Math.max(36, 26 + Math.hypot(x - many[0], z - many[1]) * 0.9)), up: 0.72, back: 0.69 };
}
async function drillBegin(id) {
    if (!me || !fight || fight.on() || starting || hereOn().drill !== id || !who.sheet()) return;
    starting = true;
    try {
        me.goal = null; me.route = null; me.then = null; ringAt(null); showRoute(); held.clear();
        if (menuOpen()) closeMenu(); bar.close(); if (first) setFirst(false);
        heard.cue('hollow_notice', me.at); drillView3(id); await waitFor(0.6);
        if (me && !fight.on() && hereOn().drill === id) fight.begin(DRILLS.find(o => o.id === id).foes.map(f => f.id));
    } finally { starting = false; }
}
let starting = false, wary = { id: null, heed: {}, on: 0, still: 0, won: false };   // heed: how near each is to having noticed one · on: seconds one has been about there · still: seconds they leave one be
function waryFrame(seconds) {
    const d = me && ISLE ? DRILLS.find(o => o.id === hereOn().drill) : null;
    if (!d) return;
    if (wary.id !== d.id) wary = { id: d.id, heed: {}, on: 0, still: 0, won: false };
    if (fight?.on() || starting || goingHome || arrival.active() || wary.won || document.body.classList.contains('dying') || !who.sheet()) return;
    if (keep.others().some(o => o.fighting && o.place === 'world' && poseOf(o) && Math.hypot(poseOf(o)[0] - me.at[0], poseOf(o)[2] - me.at[2]) < 60)) return;   // (somebody is at it already)
    const E = d.eyes, one = [me.at[0], me.at[2]], g = d.ground;
    wary.still = Math.max(0, wary.still - seconds);
    if (one[0] > g.x0 && one[0] < g.x1 && one[1] > g.z0 && one[1] < g.z1 + 2) wary.on += seconds;
    if (d.after && wary.on > d.after && !wary.still) { drillBegin(d.id); return; }
    if (E.shut || wary.still) return;
    const eye = [me.at[0], me.at[1] + 1.4, me.at[2]];
    for (const f of d.foes) {
        const h = horde?.standing(f.id) && !f.later ? horde.where(f.id) : null; if (!h || Math.hypot(h[0] - one[0], h[1] - one[1]) > (E.far ?? 12)) { delete wary.heed[f.id]; continue; }
        const from = [h[0], groundY(h[0], h[1]) + 1.5, h[1]], way = eye.map((v, i) => v - from[i]), l = Math.hypot(...way) || 1;
        const open = !walk.sight(from, way.map(v => v / l), l - 0.4), n = glance({ at: h, yaw: f.yaw }, one, { open, running: me.speed > 3, reach: E.far, round: E.round });
        wary.heed[f.id] = Math.max(0, (wary.heed[f.id] ?? 0) + (n || -0.4) * seconds);
        if (wary.heed[f.id] >= 1) { wary.heed = {}; drillBegin(d.id); return; }
    }
}
const DRILL_GIFTS = { yard: ['lamp', 'a lantern'], nightfall: ['crates', 'a stack of crates'], queue: ['armchair', 'an armchair'], crowd: ['tanuki', 'a glazed tanuki'], guns: ['screen', 'a folding screen'], swarm: ['orb', 'an Orrery lamp'], closing: ['stove', 'a cast-iron stove'], surveyor: ['clock', 'a long-case clock'], stores: ['futon', 'a bed'] };
async function drillWon(d) {
    wary.won = true;   // (whoever gets up again there lets one be, until one comes back another time)
    const again = marked('heavy.' + d.id), coins = d.id === 'surveyor' ? 200 : 60, [thing, name] = DRILL_GIFTS[d.id];
    if (!again) { await keepMark('heavy.' + d.id, { coins, things: { ['f.' + thing]: 1, bandage: 2 } }); heard.cue('ui_find'); }
    notice(`${d.name}: done. ${again ? 'You have had what there is to have for it.' : `In your bag: ${name}, ${coins} coins and two bandages.`}${d.id === 'stores' ? ' In all the noise the boards have come loose. There are bunks in there, twelve of them, all made. To one of them somebody has tied a green ribbon.' : ''}`);
}
// Nightfall: the afternoon goes as the rounds go, and by the last of them it is night.
const DUSK = [18.4, 18.4, 19, 19.7, 20.3, 20.7, 21, 21.3, 21.5, 21.7, 22];
const NOON = 17.1;   // …and before them, while one goes through the cottage, the last of the light
let duskNow = NOON;
function duskFrame(seconds) {
    if (hereOn().id !== 'nightfall') { duskNow = NOON; return; }
    const on = fight?.on() ? fight.state() : null, want = on ? DUSK[Math.min(on.round, DUSK.length - 1)] : wary.won ? duskNow : NOON + (DUSK[0] - NOON) * Math.min(1, wary.id === 'nightfall' ? wary.on / DRILLS.find(d => d.id === 'nightfall').after : 0), was = duskNow;
    if (want < duskNow) duskNow = want; else duskNow = Math.min(want, duskNow + seconds * 0.25);
    if (Math.round(was * 50) !== Math.round(duskNow * 50)) hourOn(hereOn());
}
function drillFrame(seconds) {
    if (!drills) return;
    const on = fight?.on() ? fight.state()?.fighters : null, near = !!me && !!hereOn().drill;
    if (!near) return;
    drillMachines.update(seconds, { powered: !!on && Object.keys(on).some(id => id.startsWith('mach.') && !id.startsWith('mach.surveyor')) });
    const s = on?.['mach.surveyor.0']; surveyor.plan(!!s?.plan); surveyor.update(seconds, !!s);
}
// A barrel shot through one's own eyes, and no fight on: what is near it is down, or knows of one now. → those still up that heard
function barrelUp(id) {
    const b = stagePlace?.up().find(o => o.id === id);
    if (!b) return [];
    stagePlace.blast(id); fx.blast(b.at, BARREL.reach); heard.cue('explosion', b.at);
    for (const h of horde.all()) if (!h.big && Math.hypot(h.at[0] - b.at[0], h.at[2] - b.at[2]) <= BARREL.reach) { horde.fall(h.id); const d = [h.at[0] - b.at[0], h.at[2] - b.at[2]], l = Math.hypot(...d) || 1, to = [h.at[0] + d[0] / l * 2.5, h.at[2] + d[1] / l * 2.5]; if (!fightBlocked(Math.floor(to[0]), Math.floor(to[1]), null)) horde.fling(h.id, to, { high: 1.2, long: 0.5 }); }
    for (const o of stagePlace.up()) if (o.kind === 'barrel' && Math.hypot(o.at[0] - b.at[0], o.at[2] - b.at[2]) <= BARREL.reach) setTimeout(() => barrelUp(o.id), 220);
    return horde.around([b.at[0], b.at[2]], 18);
}
const fightBlocked = (x, z, from) => { const y = freeAt(x + 0.5, z + 0.5); return y === null || (!!from && Math.abs(y - groundY(from[0] + 0.5, from[1] + 0.5)) > 1.1); };   // (a block up or down is a step, as it is on foot; two are a wall)
function makeFight() {
    // those of us who may be in it with one: out in the country, as one is, and not in a fight of their own (their sheet: the register)
    const team = {
        token: keep.token, room, name: () => room.me.name,
        mates: () => (vaultIn ? [] : keep.others().filter(o => o.place === 'world' && !o.fighting && o.reg && reg).map(o => ({ token: o.token, name: o.name, at: poseOf(o), sheet: soundSheet(o.fit ?? reg.people().get(o.reg)?.data.sheet), held: o.held })).filter(m => m.at && m.sheet)),
        placeOf: (token) => { const o = keep.byToken(token); return o ? poseOf(o) : null; },
    };
    return fighting({ scene, layer: $('build'), horde, who, body: fightBody, blocked: fightBlocked, groundY, project, menu: showMenu, notice, heard, draw, over: fightOver, team, fx, place: makeStage(), bright: dayBright, hurt: ISLE ? () => hurtNow / HURT.most : null });
}
// A shot through one's own eyes, with the gun one has ready (shot.js): where it goes is where it goes. What it hits
// is hurt as a hit in a fight hurts; and then it is a fight — one's own to begin: one goes first. A shot that puts
// one down for good with none of the others near enough to hear it is no fight at all.
let sightsOn = false, shotReady = 0, scoped = false;
const SHOT_WAIT = { shotgun: 0.9, rifle: 1.1, crossbow: 1.4, smg: 0.4, revolver: 0.6, carbine: 0.5, arclance: 1, sling: 0.9 };   // seconds before it can be fired again
const hitMark = () => { const c = $('cross'); c.classList.add('hit'); setTimeout(() => c.classList.remove('hit'), 220); };
async function fireShot() {
    const id = readyIs, weaponShot = id, w = WEAPONS[id], now = performance.now(), sheet = who.sheet();
    if (!me || !sheet || !canShoot(id) || now < shotReady) return false;
    if (w.ammo && !who.count(w.ammo)) { heard.cue('empty_click'); notice(`Nothing to shoot from it: no ${THINGS[w.ammo]?.name.replace(/^An? /, '').toLowerCase() ?? w.ammo} left.`); shotReady = now + 700; return false; }
    shotReady = now + (SHOT_WAIT[id] ?? 0.55) * 1000;
    const mine = fighterOf(sheet, { id: 'me', name: 'You', at: [0, 0], weapon: id }), aimed = hand.sighted() > 0.6, s = SIGHTS[id];
    const from = eye.position.toArray(), aim = eye.getWorldDirection(new THREE.Vector3()).toArray();
    const targets = horde && (prowling() || vaultIn) ? horde.all().map(h => ({ id: h.id, at: h.at, h: h.h ?? 1.8, r: h.big ? 0.6 : 0.3, yaw: h.yaw ?? 0 })) : [];
    // (and what is hunted: an animal in the sights is shot at as a Hollow is — Mikko 30.11.2026 "FPS tähtäys ei toimi metsästykseen")
    const game = !vaultIn && beasts ? beasts.all().filter(b => !b.down && SPECIES[b.kind].yields) : [];
    const folkHere = tale()?.fighters?.() ?? [];   // (in a village: those of the story who would fight)
    for (const f of folkHere) targets.push({ ...f, id: 'folk:' + f.id });
    for (const b of stagePlace?.up() ?? []) if (b.kind === 'barrel') targets.push({ id: 'barrel:' + b.id, at: b.at, h: 0.92, r: 0.33, yaw: 0 });
    for (const b of game) targets.push({ id: 'beast:' + b.id, at: b.at, h: b.h, r: b.r, yaw: 0 });
    const solid = (x, y, z) => inGround(x, y, z) || (y < groundY(x, z) + 2.4 && !!walk?.blocked(x, z, groundY(x, z) + 0.05));
    const { hit } = shotAt(id, { eye: from, aim, targets, aimed, moving: (me.speed ?? 0) > 0.3, air: me.on !== 'ground', skill: mine.skill.aim, solid });
    hand.fire(); heard.fire(id);   // (City's report of it)
    if (id === 'rifle') setTimeout(() => heard.cue('reload'), 450);   // (the bolt worked)
    me.look.pitch = Math.min(1.45, me.look.pitch + s.kick * (aimed ? 0.6 : 1)); me.look.yaw += (Math.random() - 0.5) * s.kick * 0.6;   // it kicks: up, and a little aside
    me.aimUntil = now + 700;
    const spent = w.ammo ? who.put(w.ammo, -1) : Promise.resolve();   // (one gone, whatever came of it — out of the bag before a fight counts what is left)
    const near = () => horde ? horde.around([me.at[0], me.at[2]], 16) : [];   // those that heard it
    const loud = !!THINGS[id]?.tags.includes('gun');
    if (game.length && !String(hit?.id ?? '').startsWith('beast:')) beasts.scare(loud ? [me.at[0], me.at[2]] : hit?.at ? [hit.at[0], hit.at[2]] : [me.at[0], me.at[2]], loud ? 110 : 9);   // (missed, or it was something else: they heard it)
    if (String(hit?.id ?? '').startsWith('beast:')) {   // an animal: the shot went in — and then the throw, as with any hunt (character.js)
        const b = game.find(o => 'beast:' + o.id === hit.id), sp = SPECIES[b.kind], at = [b.at[0], b.at[2]];
        hitMark(); heard.cue('hit_mark');
        await spent;
        const done = await who.hunt({ name: sp.name, need: sp.need, far: Math.hypot(at[0] - me.at[0], at[1] - me.at[2]), yields: sp.yields, aware: b.state, shot: { weapon: id, part: hit.part } });
        if (done.refused === undefined) { if (done.won) beasts.fell(b.id); else beasts.wound(b.id, [me.at[0], me.at[2]]); }   // (it went in: hurt, it runs — and bleeds — or, one that fights, it comes)
        beasts.scare(loud ? [me.at[0], me.at[2]] : at, loud ? 110 : 9);
        bar.fresh(); draw();
        return true;
    }
    if (folkHere.length && (loud || String(hit?.id ?? '').startsWith('folk:')) && !String(hit?.id ?? '').startsWith('barrel:')) {   // it is heard, or it went in: and then it is on
        const id = String(hit?.id ?? '').startsWith('folk:') ? hit.id.slice(5) : null; let shot = { at: null };
        if (id) { hitMark(); heard.cue('hit_mark'); if (hit.at) fx.hit([...hit.at], aim, hit.part === 'head'); const f = foeOf(ADVENTURES.find(A => A.id === hereOn().id).fight.foes[id], { id, at: [0, 0] }), blow = blowOf(mine, f, w, hit.part, hit.d); shot = { at: id, part: hit.part, dmg: Math.min(f.hp - 1, Math.round(blow.dmg * pelletShare(weaponShot, hit.pellets))), crit: blow.crit }; }
        await waitFor(0.4); await spent; tale()?.attacked(shot); return true;
    }
    if (String(hit?.id ?? '').startsWith('barrel:')) {
        hitMark();
        const awake = barrelUp(hit.id.slice(7));
        await spent; await waitFor(0.8);
        if (awake.length) hollowsMet(awake, { at: null, killed: true });
        return true;
    }
    if (hit?.at) fx.hit([...hit.at], aim, hit.part === 'head');
    if (!hit) {
        const heard = near();
        if (!heard.length) { notice('A miss.'); return true; }
        await waitFor(0.4);
        await spent;
        hollowsMet(heard, { at: null });
        return true;
    }
    hitMark(); horde.hurt(hit.id); heard.cue('hit_mark');
    const foeKind = horde.kindOf?.(hit.id) ?? 'hollow';
    const blow = blowOf(mine, foeOf(foeKind, { id: hit.id, at: [0, 0] }), w, hit.part, hit.d), dmg = Math.round(blow.dmg * pelletShare(id, hit.pellets));
    const shot = { at: hit.id, part: hit.part, dmg, crit: blow.crit };
    await waitFor(0.4);   // (the hit seen, before what comes of it)
    await spent;
    if (dmg >= FOES[foeKind].hp) {   // down, with one shot
        horde.fall(hit.id);
        const heard = near().filter(h => h !== hit.id);
        if (!heard.length) { notice(`${hit.part === 'head' ? 'In the head. ' : ''}It goes down, and stays down.`); return true; }
        hollowsMet(heard, { at: null, killed: true });
        return true;
    }
    hollowsMet([hit.id], shot);
    return true;
}
function hollowsMet(ids, shot = null) {
    if (!fight || fight.on() || starting || !me || !who.sheet() || builder.mode()) return;
    if (ISLE && hereOn().drill && !vaultIn) drillView3(hereOn().drill);
    if (placingNow) stopPlacing();
    if (first) setFirst(false);
    light(null);   // (what the middle of the view was on, no longer)
    if (menuOpen()) closeMenu();
    bar.close();
    const more = ids.flatMap(id => { const w = horde.where(id); return w ? horde.around(w, 12) : []; });   // (and those that stand with them)
    fight.begin([...new Set([...ids, ...more])], shot);
}
const blackout = document.createElement('div'); blackout.id = 'blackout'; document.body.append(blackout);
// DEATH (Mikko 28.12.2026: "pitäisi esitellä ihan kuolemakin täällä. saari alkaa alusta esim jos health menee loppuun"):
// on the islands one dies when one's health is gone. It is said, plainly; and then the island begins from its beginning, as
// if one had never set foot on it: everybody stands where they stood, what fell stands again, and its story is not begun.
// What one has with one, and what one has done on other islands, is still so; rounds that are shot are shot.
const grave = document.createElement('div'); grave.id = 'grave'; blackout.append(grave);
async function died(last = null) {   // last: a village's fight has its own way to say it (raidOver)
    const l = hereOn(), d = l.drill ? DRILLS.find(o => o.id === l.drill || o.id === l.id) ?? drillNow : null, wild = WILDS.find(w => w.id === l.id);
    document.body.classList.add('dying'); if (me && !me.flung) { fightBody.fling([me.at[0] + Math.sin(me.yaw) * 0.8, me.at[2] + Math.cos(me.yaw) * 0.8], 0.42, 0.3, 'kick'); } if (me?.flung?.over) me.flung.over.stay = true;   // (down, and one stays down)
    await waitFor(1.9); blackout.classList.add('on'); await waitFor(1.2);
    grave.replaceChildren(Object.assign(document.createElement('b'), { textContent: 'YOU DIED' }), Object.assign(document.createElement('span'), { textContent: `${l.name} begins again.` })); blackout.classList.add('dead');
    hurtNow = 0; if (d) drillAgain(d.id); else if (wild) { wildHorde?.again(wild.foes.map(f => f.id)); finds?.again(wild.id); }
    stagePlace?.again(); await dropAt(...l.landing, { fall: false });
    await waitFor(3); blackout.classList.remove('dead'); await waitFor(0.6);
    document.body.classList.remove('dying'); if (last) last(); else tales.get(l.id)?.again(); await waitFor(0.3); blackout.classList.remove('on');
}
async function fightOver(outcome, { downed, hp, most, kit = null }) {
    bar.fresh();
    if (ISLE && hereOn().drill && outcome === 'fled') { finds?.left(hereOn().drill, kit); wary.still = 12; wary.heed = {}; }   // (what was shot is shot; they leave one be for a breath)
    if (ISLE) {   // what one took is carried on from it, and heals as any wound does (hurtFrame) — or with a bandage
        hurtNow = HURT.most * (outcome === 'lost' ? 0.5 : 1 - hp / most); hurtLast = performance.now();
        if (outcome === 'lost') {
            if (raidNow) await raidOver(outcome); else await died();
            return;
        }
    }
    if (raidNow) { await raidOver(outcome); return; }
    if (outcome === 'won' && ISLE && hereOn().drill && drillNow) { drillWon(drillNow); return; }
    if (outcome === 'won' && ISLE && WILDS.some(w => w.id === hereOn().id && !w.foes.some(f => horde.standing(f.id))) && !marked(hereOn().mark)) {   // (all of them, for the first time)
        const well = hereOn().id === 'well'; await keepMark(hereOn().mark, { coins: 60, things: { bandage: 2 } }); heard.cue('ui_find');
        notice(`${hereOn().name}: done. In your bag: 60 coins and two bandages.${well ? ' And nobody is standing over the strongbox behind the well now.' : ''}`); return;
    }
    if (outcome === 'won') { notice(downed > 1 ? `${downed} of them down, and none left standing. You are still on your feet.` : 'It is down, and it stays down. You are still on your feet.'); return; }
    if (outcome === 'fled') { notice('You are clear of them. They will not be long remembering.'); return; }
    // down, and not dead: one comes to in the village (what it costs one: to come) — or, down in the Deep, at the top of its stair
    blackout.classList.add('on');
    await waitFor(1.1);
    if (vaultIn) { leaveVault(); await waitFor(0.5); blackout.classList.remove('on'); notice('You come to at the top of the Deep’s stair, in the open air, with the taste of iron in your mouth. Something dragged you up the steps. Nothing says what.'); return; }
    const mine = builder.mine?.(), plot = mine ? plots.find(p => p.id === mine.plot) : null, at = plot ? plot.gate : lane[Math.floor(lane.length / 2)];
    await dropAt(at[0], at[1], { fall: false });
    await waitFor(0.5);
    blackout.classList.remove('on');
    notice('You come to in the village, on your back, with the sky going round. Somebody carried you in. Nobody says who.');
}
// An animal hunted (character.js hunt): the shot is heard, the throw is shown — and it falls, or it is off; a gun
// clears the country for a long way round, a bowstring only what stood beside it.
async function huntAt(b) {
    if (!me || !beasts) return;
    const sp = SPECIES[b.kind], at = [b.at[0], b.at[2]], from = [me.at[0], me.at[2]];
    me.goal = null; me.route = null; ringAt(null); showRoute();
    const done = await who.hunt({ name: sp.name, need: sp.need, far: Math.hypot(at[0] - from[0], at[1] - from[1]), yields: sp.yields, aware: b.state }, (weapon) => {
        heard.fire(weapon);
        const clip = WEAPONS[weapon].kind === 'melee' ? 'Chop' : 'Throw';
        if (me) { me.yaw = Math.atan2(from[0] - at[0], from[1] - at[1]); me.person.once(clip); room.send({ t: 'do', name: clip }); }
        draw();
    });
    if (done.refused !== undefined) { if (done.refused) notice(done.refused); return; }
    const loud = WEAPONS[done.weapon].kind === 'shot' && !!THINGS[done.weapon]?.tags.includes('gun');
    if (done.won) beasts.fell(b.id); else beasts.startle(b.id, from);
    beasts.scare(loud ? from : at, loud ? 110 : 9);
    bar.fresh();
    draw();
}
// THE CARCASS (Mikko 1.12.2026: "metsästyksessä pitäisi kyllä mennä eläimen luo keräämään nahat yms."): what was
// brought down lies where it fell, and gives nothing till one walks over, kneels and skins and dresses it — its pelt,
// its meat, an antler. Left there, it is gone in a while (fauna.js LIES).
let dressing = null;
async function dressAt(b) {
    if (!me || !beasts || dressing) return;
    const sp = SPECIES[b.kind], at = [b.at[0], b.at[2]], far = Math.hypot(me.at[0] - at[0], me.at[2] - at[1]);
    if (far > 1.9) { const d = [(me.at[0] - at[0]) / (far || 1), (me.at[2] - at[1]) / (far || 1)]; me.doing = null; me.seatGoal = null; head([at[0] + d[0] * 1.2, at[1] + d[1] * 1.2]); me.then = { run: () => dressAt(b) }; return; }
    me.goal = null; me.route = null; ringAt(null); showRoute();
    me.yaw = Math.atan2(-(at[0] - me.at[0]), -(at[1] - me.at[2]));
    const knife = who.count('skinner') > 0, takes = knife ? 1.2 : 2.4;   // (an antler knife: half the time, and a little more off it)
    const doing = me.doing = { clip: 'Gather', until: performance.now() + (takes + 0.2) * 1000 }; heard.cue('skin_dress');
    room.send({ t: 'do', name: 'Gather' });
    dressing = b.id;
    try {
        await waitFor(takes);
        if (!me || me.doing !== doing || Math.hypot(me.at[0] - at[0], me.at[2] - at[1]) > 2.4) { notice('You leave it lying there. It will not lie there for ever.'); return; }
        const things = {};
        for (const [thing, n] of sp.yields) things[thing] = (things[thing] ?? 0) + n;
        if (knife && Math.random() < 0.5) things[sp.yields[0][0]] += 1;
        if (!(await who.grant({ things }))) return;
        beasts.dress(b.id);
        notice(`Skinned and dressed: ${sp.yields.map(([thing, n]) => (n > 1 ? `${n} × ${plainName(thing).toLowerCase()}` : THINGS[thing].name.toLowerCase())).join(' and ')} — in your bag.`);
        bar.fresh(); draw();
    } finally { dressing = null; }
}
// SIGN, AND WHAT FIGHTS BACK (Mikko 1.12.2026: jäljitys, verijälki, vaaralliset eläimet): what the animals leave on
// the ground (tracks.js), followed; and a bear met too close, a boar hurt, wolves at their hours — they come at one
// (animals.js CHARGES), and a blow of theirs is a share of one's strength gone (HURT). It comes back by itself, given
// time; all of it gone, one comes to in the village, as from a fight lost — or at one's own camp, if one has made one.
const sign = trackView({ scene, groundAt: (x, z) => groundY(x, z) });
const HURT = { most: 8, heals: 30, worn: { plate: 0.7, padded: 0.35, furcoat: 0.45 } };   // what one can take; seconds a point of it takes to come back; what each thing worn takes off a blow
const MAULS = {
    bear: ['The bear is on you — a blow like a door slammed in your face.', 'It rears, and comes down on you.'],
    wolf: ['Teeth at your leg — and there are more of them in the trees.', 'One of them has your sleeve. The others are circling.'],
    boar: ['It takes you at the knees, all tusk and weight.', 'Back it comes, head down.'],
    moose: ['A hoof the size of a plate, and you under it.', 'It does not stop for you. It goes over you.'],
};
let hurtNow = 0, hurtLast = 0;
const hurtVeil = document.createElement('div'); hurtVeil.id = 'hurt'; document.body.append(hurtVeil);
function mauled({ kind, harm }) {
    if (!me || vaultIn || fight?.on()) return;
    const off = Object.entries(HURT.worn).reduce((n, [id, k]) => n + (who.count(id) ? k : 0), 0);
    hurtNow = Math.min(HURT.most, hurtNow + Math.max(0.3, harm - off));
    hurtLast = performance.now();
    heard.cue('hit_flesh'); hand.kick?.();
    hurtVeil.classList.remove('flash'); void hurtVeil.offsetWidth; hurtVeil.classList.add('flash');
    const says = MAULS[kind] ?? ['It strikes you.'];
    if (hurtNow >= HURT.most) { hurtNow = 0; downedInWild(kind); return; }
    notice(`${says[Math.floor(Math.random() * says.length)]}${hurtNow > HURT.most * 0.6 ? ' You cannot take much more of this.' : ''}`);
}
// How one is, when one is not well (the island): so much of one's health left — and a bandage, if one has any.
const health = document.createElement('div'); health.id = 'health'; health.hidden = true;
health.innerHTML = '<label>Health</label><div class="fight-bar"><i></i></div><b></b><button type="button"></button>';
document.body.append(health);
health.querySelector('button').addEventListener('click', async () => {
    const most = healthMost();
    if (!who.count('bandage') || fight?.on() || !await who.grant({ things: { bandage: -1 } })) return;
    hurtNow = Math.max(0, hurtNow - HURT.most * BANDAGE.heals / most); heard.cue('skin_dress'); acting('gather', { clip: 'Gather', seconds: 0.8 }); healthShown = '';
});
const healthMost = () => 15 + (who.sheet()?.abilities.grit ?? 1) * 5;   // (combat.js fighterOf)
let healthShown = '';
function healthFrame() {
    const most = healthMost(), now = Math.max(1, Math.round(most * (1 - hurtNow / HURT.most))), n = who.count('bandage'), show = !!me && now < most && !fight?.on(), key = show ? `${now}/${most}/${n}` : 'off';
    if (key === healthShown) return;
    healthShown = key; health.hidden = !show; if (!show) return;
    health.querySelector('i').style.width = `${Math.round(100 * now / most)}%`; health.querySelector('i').className = now / most < 0.34 ? 'low' : '';
    health.querySelector('b').textContent = `${now} / ${most}`; const b = health.querySelector('button'); b.hidden = !n; b.textContent = `Bandage · ${n}`;
}
const CHARTED = { admin: async () => { if (marked(ADMIN)) adminAway = !adminAway; else { adminAway = false; for (let k = 0; k < 8 && !marked(ADMIN); k++) { await who.did([ADMIN]); if (!marked(ADMIN)) await waitFor(0.4); } } notice(adminAway ? 'Complete: put away.' : 'Complete: on every island that is not done yet, at the right.'); }, lands: isle.LANDS, here: () => hereOn(), done: (m) => marked(m), go: (l) => rowTo(l), paw: () => pawMark, north: { open: () => marked(NORTH) || !!hereOn()?.north, find: async () => { for (let k = 0; k < 8 && !marked(NORTH); k++) { await who.did([NORTH]); if (!marked(NORTH)) await waitFor(0.4); } } } };   // (the sea chart: isle/seachart.js)
// THE OTHER ISLANDS (isle/lands.js): rowed to, in the dark of a moment; what each of them has is set up once one is there.
async function rowTo(l) {
    if (!me || goingHome || arrival.active() || fight?.on() || tales.get(hereOn().id)?.stays()) return;   // (stays: one is locked up, and no boat, no H and no map leads out)
    goingHome = true;
    try {
        if (carried) putBodyDown();
        if (first) setFirst(false);
        held.clear();
        me.goal = me.route = null;
        arrival.open(l.name || 'Wildstead Island', true);
        heard.cue('boat_row');
        showing = null;
        landSeen.prepare(...l.landing);
        await waitFor(1); if (soundFiles.own('boat_row')) heard.cue('boat_row');
        makePatience(l); makeCurious(l); makeTrial(l); makePrograms(l); makeStory(l); makeTale(l); makeDrills(l);
        if (l.kind === 'fight') { makeFinds(); makeStage()?.again(); if (!keep.others().some(o => { const at = o.place === 'world' ? poseOf(o) : null; return at && isle.landAt(at[0], at[2]) === l; })) { if (l.drill) drillAgain(l.drill, false); else finds.again(l.id); } }   // (whoever comes there alone finds it as it was)
        await dropAt(l.landing[0] + (l.two ? (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random()) : 0), l.landing[1], { fall: false }); hourOn(l);   // (two who come together do not stand in one another)
        // Cut under black. Flying the camera through the archipelago here
        // would bring every intermediate island into view and load its mesh.
        if (me) {
            const off = controls.object.position.clone().sub(controls.target);
            controls.target.set(me.at[0], me.at[1] + 0.8, me.at[2]);
            controls.object.position.copy(controls.target).add(off.setLength(Math.min(16, off.length())));
            controls.update();
        }
        soundLooked = -Infinity;
        if (me && l.id !== 'home' && l.set !== 'adventure') showing = { at: [me.at[0], me.at[1] + 1, me.at[2] - 8], far: 40, up: 0.72, back: 0.7 };
        const ready = await arrival.wait(600);
        notice(ready ? shores?.arrived(l) ?? l.says ?? '' : 'The landing is taking longer than usual.');
    } finally { arrival.close(); goingHome = false; draw(); }
}
// An island is done: one is let see what one has done, and then it is made much of (isle/finale.js).
let feast = null;
const HOUSED = [...DRILLS, ...VILLAGES].flatMap(d => d.houses ?? d.stage?.houses ?? []);
function readyFeast() {
    feast ??= finale({ scene, me: () => me, cue: (n, at) => heard.cue(n, at), song: () => heard.once('done'), nameOf: (id) => plainName(id),
        view: { get: () => ({ from: above.position.clone(), to: controls.target.clone() }), put: (w) => { controls.maxPolarAngle = Math.PI * 0.46; above.clearViewOffset(); above.position.copy(w.from); controls.target.copy(w.to); controls.update(); draw(); },
            set: (from, to) => { controls.maxPolarAngle = Math.PI * 0.56; above.position.set(from[0], Math.max(from[1], groundY(from[0], from[2]) + 0.5), from[2]); controls.target.set(...to); controls.update(); draw(); } },
        clear: (from, aim, far) => {
            const hit = walk.sight(from, aim, far), open = hit ? Math.hypot(hit[0] - from[0], hit[1] - from[1], hit[2] - from[2]) : far;
            // (a house that one can fight in is walls as high as one, for a shot; its roof is not in anybody's way — but a camera is not to be under it)
            const under = (x, z) => HOUSED.some(h => x > h.x0 - 0.3 && x < h.x1 + 1.3 && z > h.z0 - 0.3 && z < h.z1 + 1.3); if (under(from[0], from[2])) return open;
            for (let r = 0.5; r < open; r += 0.4) if (under(from[0] + aim[0] * r, from[2] + aim[2] * r)) return r - 0.5;
            return open;
        },
        cheer: () => { if (!me) return; me.doing = { clip: 'Cheer', until: performance.now() + 2400 }; } });
    return feast;
}
// What is first seen when an island is done, made ready while nothing goes on: the first time a thing is drawn costs a frame.
let feastMade = false;
function warmFeast() {
    if (feastMade || !ISLE || !me) return; feastMade = true;
    setTimeout(async () => { for (const o of readyFeast().sample()) { await renderer.compileAsync(o, camera, scene); if (!o.parent) o.traverse(m => m.geometry?.dispose()); } }, 4000);
}
async function celebrate(mark, gives) {
    const trophy = TROPHY_BY_MARK.get(mark); if (!ISLE || !trophy) return;
    await waitFor(1.7); for (let i = 0; i < 40 && me && (me.cine || fight?.on() || goingHome || trialNow()?.flying?.()); i++) await waitFor(0.25); if (!me) return;
    if (first) setFirst(false); if (menuOpen()) closeMenu(); bar.close(); ringAt(null); showRoute(); showing = null;
    readyFeast();
    const said = $('notice').textContent; await feast.play(trophy, gives, [earned(who.sheet()?.marks).length, known(who.sheet()?.marks).length], !!hereOn().dark); if (said) notice(said);
    const memo = memoFor(mark, who.sheet()?.marks); if (memo) waitFor(1.2).then(() => { if (me) (slip ??= memoView({ cue: (n) => heard.cue(n), file: () => fileOf(reg?.me ?? '') })).drop(memo); });   // (a puzzle: what the company has to say to it — memos.js)
}
let slip = null;
const patMarks = new Set(), marked = (id) => patMarks.has(id) || !!who.sheet()?.marks[id];
const keepMark = async (id, gives) => {
    patMarks.add(id);
    for (let i = 0; i < 6 && !who.sheet()?.marks[id]; i++) {
        if (await who.claim(id, gives)) { await celebrate(id, gives); return; }
        await waitFor(1);   // busy keeping something else
    }
};
// Complete (isle/complete.js): what is to be done here is done
let adminAway = false;
const complete = ISLE ? completeButton({ allowed: () => !!me && !adminAway && marked(ADMIN), land: hereOn, done: marked, fighting: () => !!fight?.on(), busy: () => !!me?.cine || ['finale', 'at-chart'].some(c => document.body.classList.contains(c)) || menuOpen() || !!raidNow && !fight?.on(), win: () => { if (!fight.win()) notice('When it is your turn.'); },
    finish: async (l) => { const d = l.drill && DRILLS.find(o => o.id === l.drill); if (d) await drillWon(d); else await keepMark(l.mark, givenFor(l, { trials: GIVES, riddles: RIDDLE_GIFTS, code: CODE_GIFTS, parcel: PARCEL, lost: LOST_GIFT, stories: ADVENTURES })); } }) : null;
function makePatience(l = hereOn()) {
    if (patience || l.set !== 'patience') return;
    const pale = new Map(), stuffOf = (o) => { if (!o) return personStuff; if (!pale.has(o)) pale.set(o, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, opacity: o, emissive: 0x8fb6c9, emissiveIntensity: 0.55, depthWrite: true })); return pale.get(o); };
    patience = patienceView({ scene, groundAt: groundY, me: () => me, show: (at, far) => { showing = { at, far }; }, notice, cue: (n) => heard.cue(n),
        body: (o) => { const look = peopleHere() && me && keyLook(me.lookKey); return look ? personOf(look, stuffOf(o)) : null; },
        put: (s) => villageWalk?.put(s), take: (s) => villageWalk?.take(s),
        has: marked, mark: keepMark,
        goto: (at, yaw, pitch, keyhole = false) => { document.body.classList.toggle('keyhole', keyhole); me.at = [at[0], groundY(...at), at[1]]; me.goal = null; me.route = null; me.then = null; ringAt(null); showRoute(); if (!first) { setFirst(true); stoodAt = [...at]; } else if (stoodAt) stoodAt = [...at]; me.yaw = yaw; me.look = { yaw, pitch }; }, peering: () => first });
    for (const s of patience.solids()) villageWalk?.put(s);
}
const whiteOut = () => { blinked.style.transition = 'none'; blinked.style.opacity = 1; requestAnimationFrame(() => requestAnimationFrame(() => { blinked.style.transition = 'opacity 0.5s'; blinked.style.opacity = 0; })); };
const setDown = (at, yaw) => { if (!me) return; me.at = [at[0], groundY(...at), at[1]]; me.vy = 0; me.yaw = yaw; me.goal = null; me.route = null; me.then = null; ringAt(null); showRoute(); };
function makeCurious(l = hereOn()) {
    if (curious || l.set !== 'curious') return;
    curious = riddleView({ scene, groundAt: groundY, me: () => me, show: (at, far) => { showing = { at, far }; }, notice, cue: (n) => heard.cue(n), put: (s) => villageWalk?.put(s), take: (s) => villageWalk?.take(s), has: marked, mark: keepMark,
        blink: whiteOut, carry: setDown, grow: (times) => { sizeNow = times; } });
    for (const s of curious.solids()) villageWalk?.put(s);
}
// Company for the islands that take two (src/duo): who waits, who comes along, and who is with one there.
let inventing = null;   // the inventions out in the world (invent/inventview.js)
function makeInventing() {
    if (inventing || !ISLE || !homeTold) return;
    inventing = inventView({ scene, groundAt: groundY, me: () => me, here: () => (me ? hereOn() : null), others: () => keep.others().filter(o => o.place === 'world').map(poseOf).filter(Boolean), bright: dayBright, count: (id) => who.count(id), marks: () => who.sheet()?.marks ?? {},
        swap: (...a) => who.swap(...a), claim: async (mark, gives) => { for (let i = 0; i < 5; i++) { if (await who.claim(mark, gives)) return true; if (who.sheet()?.marks[mark]) return false; await waitFor(0.6); } return false; }, grant: (gives) => who.grant(gives), idle: () => !!who.sheet() && !fight?.on() && !me.cine && !goingHome && !who.showing(),
        say: sayMyself, notice, cue: (n) => heard.cue(n), walkTo: (to) => { me.doing = null; me.seatGoal = null; me.then = null; head(to); }, near: (at, r, reach, run) => nearTo({ at, r }, reach, run),
        fling: (to, long, high) => { me.goal = null; me.route = null; me.then = null; ringAt(null); showRoute(); me.flung = { from: [...me.at], to, t: 0, long, high, done: () => heard.cue('jump_land'), over: null }; }, taken: (x, z) => !!claimAt(claimsNow(), x, z), notebook: () => who.notebook(inventing.pages), show: (at, far) => { showing = { at, far }; } });
    for (const s of inventing.solids()) villageWalk?.put(s);
}
const dayBright = () => Math.max(0, Math.min(1, (hemi.intensity - 0.3) / 1.3));
let company = null, companyShown = null;
function makeCompany() {
    if (company || !ISLE) return;
    company = companyOf({ room, token: keep.token, here: () => (me && !goingHome && hereOn().two ? hereOn().id : null), poseOf: (peer) => there.peers.get(peer)?.to ?? null,
        go: (id) => rowTo(isle.LANDS.find(l => l.id === id)), tell: (...what) => companyShown?.told(...what) });
    companyShown = companyView({ C: company, scene, groundAt: groundY, lands: isle.LANDS, done: marked, here: () => (me ? hereOn() : null), notice, cue: (n) => heard.cue(n), go: rowTo, menu: (name, rows, e) => showMenu(name, rows, e),
        idle: () => !!me && !first && !vaultIn && !goingHome && !fight?.on() && !buildNow && !placingNow && !fishingNow && !siting && !builder.mode() && !who.showing() && !sea?.showing() });
    for (const s of companyShown.solids()) villageWalk?.put(s);
}
// Things bought with coins → true, false (not that many), or 'has' (nobody is sold a second weapon of what they carry) · somebody's words, over their head
const deal = async (things, coins) => { const s = who.sheet(); if (Object.keys(things).some(id => WEAPONS[id] && who.count(id))) return 'has'; if (!s || coinsOf(s) < coins) return false; for (let i = 0; i < 5; i++) { if (await who.grant({ coins: -coins, things })) { bar.fresh(); return true; } await waitFor(0.5); } return false; };
const speakAs = (text, id, at, person, hz) => words.say(text, { color: colorOf(id), at, speak: (piece) => { const s = speechOf(piece, { voice: voiceOf(id, { hz, rate: 32 }) }); if (person?.say) person.say(s, (note, voice) => heard.said(note, voice, at(), 1)); return s; } });
// The trials (src/trials): each its own rules and its own view, all of them lent the same things. A new one: a line here.
const TRIALS = { crows: scarecrowsView, seek: seekView, rings: ringsView, lantern: lanternView, sheep: sheepdogView, egg: eggView, soup: soupView, letters: lettersView, goat: goatView, bees: beesView, fog: fogView, fish: fishingView, piano: pianoView, dark: darkView, wall: nextDoorView, bell: bellView }, trialNow = () => (ISLE && me ? trials.get(hereOn().id) ?? null : null);
function makeTrial(l = hereOn()) {
    if (l.set !== 'trial' || trials.has(l.id)) return;
    if (l.two) makeCompany();
    const v = TRIALS[l.id]({ scene, groundAt: groundY, sea: WATER_LEVEL, company, me: () => me, canvas, camera: () => camera, first: () => first, notice, cue: (n) => heard.cue(n), put: (s) => villageWalk?.put(s), take: (s) => villageWalk?.take(s), has: marked, mark: keepMark,
        show: (at, far, more) => { showing = { at, far, ...more }; }, blink: whiteOut, carry: setDown, unclick: () => { downAt = null; },
        along: (points, then) => { me.doing = null; me.seatGoal = null; me.route = points; me.goal = points[0]; me.stuck = 0; me.hurry = false; me.onTop = true; me.then = then ? { run: then } : null; ringAt(points.at(-1)); showRoute(); },
        bell: (hz, at, loud) => heard.bell(hz, at, loud), haze: () => scene.fog?.color ?? null,
        mutter: (text) => sayMyself(text), person: (look) => (peopleHere() ? personOf(fixLook(look), personStuff) : null), mine: () => keyLook(me.lookKey), trees: (x, z, r) => eco.trees.land.filter(t => Math.hypot(t.pos[0] - x, t.pos[2] - z) < r),
        speak: speakAs });
    trials.set(l.id, v); for (const s of v.solids()) villageWalk?.put(s);
}
let lost = null;   // the island where a story is gone through by verbs (isle/lostview.js)
function makeStory(l = hereOn()) {
    if (lost || l.set !== 'story') return;
    lost = lostView({ scene, groundAt: groundY, me: () => me, project, layer: $('build'), stuff: personStuff, personOf, fixLook, whenPeople, babble: (note, voice, at, loud) => heard.said(note, voice, at, loud), cue: (n) => heard.cue(n), show: (at, far) => { showing = { at, far, up: 0.62, back: 0.785 }; }, has: marked, mark: keepMark, notice,
        go: (at, run) => { me.doing = null; me.seatGoal = null; if (Math.hypot(me.at[0] - at[0], me.at[2] - at[1]) < 0.7) { me.goal = null; me.route = null; me.then = null; ringAt(null); showRoute(); run(); return; } head(at); me.then = { run }; } });
    for (const s of lost.solids()) villageWalk?.put(s);
}
// The adventure islands (adventure/): each from a file of its own, all of them gone through the same way.
const tales = new Map(), tale = () => (lost?.on() ? lost : [...tales.values()].find(v => v.on()) ?? null);
function makeTale(l = hereOn()) {
    if (l.set !== 'adventure' || tales.has(l.id)) return;
    const dark = async (run) => { blackout.classList.add('on'); await waitFor(0.45); await run(); await waitFor(0.25); blackout.classList.remove('on'); draw(); };
    const v = adventureView(ADVENTURES.find(A => A.id === l.id), { scene, groundAt: groundY, sea: WATER_LEVEL, me: () => me, project, layer: $('build'), stuff: personStuff, personOf, fixLook, whenPeople, babble: (note, voice, at, loud) => heard.said(note, voice, at, loud), cue: (n) => heard.cue(n),
        show: (how) => { showing = how; }, has: marked, mark: keepMark, noted: async (names) => { for (let i = 0; i < 8 && !names.every(marked); i++) { await who.did(names); if (!names.every(marked)) await waitFor(0.6); } }, notice, boat: () => (sea ??= seaChart(CHARTED)).open(), boom: (at, reach) => { fx.blast(at, reach); heard.cue('explosion', at); },
        go: (at, run, hurry = false) => { me.doing = null; me.seatGoal = null; const d = Math.hypot(me.at[0] - at[0], me.at[2] - at[1]); if (d < 0.7) { me.goal = null; me.route = null; me.then = null; ringAt(null); showRoute(); run(); return; } head(at, { hurry: hurry || d > 9 }); me.then = { run }; },
        carry: (at) => dark(() => { me.at = [at[0], groundY(at[0], at[2]), at[2]]; me.vy = 0; me.goal = null; me.route = null; me.then = null; ringAt(null); showRoute(); }),
        wayTo: (a, b) => routeOf(a, b, { free: freeAt, most: 9000 }), myLook: () => (me ? keyLook(me.lookKey) : null), home: async (says) => { await rowTo(isle.LANDS[0]); notice(says); },
        sight: seesTo, raid, left: () => { if (!fight?.on()) stagePlace?.again(); }, arm: () => { const s = who.sheet(); if (!s) return null; const w = who.held?.() && WEAPONS[who.held()] ? who.held() : fighterOf(s, { id: 'me', name: '', at: [0, 0] }).weapon; return w === 'fists' ? null : THINGS[w]?.name.replace(/^An? /, 'my ') ?? null; },
        trade: deal,
        find: async (mark, things) => { for (let i = 0; i < 5; i++) { if (await who.claim(mark, { things })) { bar.fresh(); return true; } if (marked(mark)) return false; await waitFor(0.5); } return false; } });
    if (l.id && VILLAGES.some(o => o.id === l.id)) makeStage();
    tales.set(l.id, v); for (const s of v.solids()) villageWalk?.put(s);
}
let wound = null;   // (the sky, wound on by hand: isle/hometale.js)
function hourOn(l) { const A = l?.set === 'adventure' ? ADVENTURES.find(o => o.id === l.id) : null, now = wound !== null ? { hour: wound } : l?.id === 'nightfall' ? { hour: Math.round(duskNow * 50) / 50, moon: 0.45, weather: 'clear' } : l?.hour !== undefined ? { hour: l.hour, moon: l.moon, weather: l.weather ?? 'clear' } : A?.hour === undefined ? null : { hour: tales.get(l.id)?.sky() ?? A.hour, moon: A.moon, weather: A.weather }; if (JSON.stringify(now) !== JSON.stringify(hourHere)) { hourHere = now; far.apply(skyNow()); } }
let programs = null;   // the two islands where one writes a program (isle/codeview.js)
function makePrograms(l = hereOn()) {
    if (programs || l.set !== 'code') return;
    programs = codeView({ scene, groundAt: groundY, me: () => me, show: (at, far) => { showing = { at, far }; }, notice, cue: (n) => heard.cue(n), has: marked, mark: keepMark });
    for (const s of programs.solids()) villageWalk?.put(s);
}
const blinked = document.createElement('div'); blinked.style.cssText = 'position:fixed;inset:0;background:#fffdf4;opacity:0;pointer-events:none;z-index:4'; document.body.append(blinked);
let sizeNow = 1, sea = null;   // how large one is (the cakes of The Sizes) · the sea chart, once looked at
let stoodAt = null;   // where one was made to look through one's own eyes: walked off, one is seen from above again
// The view from above goes once to where the whole of something is seen (a puzzle one steps into) — and is let go as soon as it is taken by hand.
let showing = null;
// On a small screen the panel covers much of the picture's foot: what is looked at goes to the middle of what is left
// (Mikko 26.12.2026: "kaipa voi korjata puhelinkäyttiksenkin").
const smallScreen = () => canvas.clientWidth < 761 || canvas.clientHeight < 481;
let lifted = 0, liftTo = 0, liftSeen = 0, lookedFrom = null;
function liftView(seconds, now) {
    if (!ISLE || me?.cine) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (now - liftSeen > 200) {
        liftSeen = now; let covered = 0;
        if (me && !first && smallScreen()) for (const e of document.querySelectorAll('.adv-panel.on, #fight')) { const r = e.getBoundingClientRect(); if (r.height) covered = Math.max(covered, h - r.top); }
        liftTo = Math.min(h * 0.3, covered / 2);
        // (a narrow picture is soon walked out of, and there is no F to press: it comes after one — not after a look round by hand)
        if (me && !first && smallScreen() && !fight?.on()) {
            if (looking || !lookedFrom) lookedFrom = [...me.at];
            else if (!showing && !me.framing && Math.hypot(me.at[0] - lookedFrom[0], me.at[2] - lookedFrom[2]) > 1) { const p = project([me.at[0], me.at[1] + 1, me.at[2]]); if (!p || p[0] < w * 0.14 || p[0] > w * 0.86 || p[1] < h * 0.16 || p[1] > (h - covered) * 0.92) me.framing = true; }
        }
    }
    lifted = Math.abs(liftTo - lifted) < 0.6 ? liftTo : lifted + (liftTo - lifted) * Math.min(1, seconds * 6);
    const v = above.view, is = v?.enabled ? v.offsetY : 0, y = Math.round(lifted);
    if (is === y && (!y || v.fullWidth === w && v.fullHeight === h)) return;
    if (y) above.setViewOffset(w, h, 0, y, w, h); else above.clearViewOffset();
    draw();
}
function showFrame(seconds) {
    if (!showing) return;
    if (!me || first || looking || me.cine) { showing = null; return; }
    me.framing = false;
    const { at, far: wanted, up = 0.82, back = 0.57, turn = 0, cut = false } = showing, far = wanted * Math.min(1.5, Math.max(1, 1.1 / above.aspect, 1 / (1 - 2 * liftTo / canvas.clientHeight))), bx = Math.sin(turn) * back, bz = Math.cos(turn) * back, k = cut ? 1 : Math.min(1, seconds * 3), step = (v, x, y, z) => { v.x += (x - v.x) * k; v.y += (y - v.y) * k; v.z += (z - v.z) * k; };
    step(controls.target, at[0], at[1], at[2]); step(above.position, at[0] + far * bx, at[1] + far * up, at[2] + far * bz); controls.update();
    if (Math.hypot(above.position.x - at[0] - far * bx, above.position.y - at[1] - far * up, above.position.z - at[2] - far * bz) < 0.3) showing = null;
}
// …and out of it again: a step any way, the button, or Escape (Mikko 26.12.2026: "oli vaikea päästä siitä avainnäkymästä pois").
function stepBack() { if (!stoodAt) return; stoodAt = null; document.body.classList.remove('peering'); setFirst(false); }
$('stepback').addEventListener('click', (e) => { e.stopPropagation(); stepBack(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && stoodAt && !menuOpen()) { e.stopImmediatePropagation(); stepBack(); } }, true);
document.addEventListener('pointerlockchange', () => { if (stoodAt && document.pointerLockElement !== canvas) stepBack(); });   // (with the mouse taken, Escape only gives it back)
function isleFrame(seconds, now) {
    feast?.frame(seconds); showFrame(seconds); liftView(seconds, now);
    if (!shores && walk) { shores = shoreThings({ scene, groundAt: groundY, here: hereOn, notice, cue: (n) => heard.cue(n), claim: who.claim, over: rowTo, trade: deal, speak: speakAs, person: (look) => (peopleHere() ? personOf(fixLook(look), personStuff) : null), chart: () => (sea ??= seaChart(CHARTED)).open(), guarded: () => horde?.around(WELL.box, 32).some(h => h === 'well.d.0') ?? false }); for (const s of shores.solids()) villageWalk?.put(s); }
    if (!homeTold && walk) makeHomeTold(); if (homeTold) { homeTold.coins(coinsOf(who.sheet() ?? { purse: null })); homeTold.frame(seconds, now / 1000, !!me && !vaultIn && !fight?.on() && hereOn().id === 'home'); if (homeTold.letter() !== letterWaits) { letterWaits = !letterWaits; mail.again(); } watchFrame(seconds); }
    if (walk) { makeCompany(); company.frame(); companyShown.frame(); makeInventing(); inventing?.frame(seconds); }
    makePatience();
    patience?.frame(seconds, now / 1000, !!me && hereOn().set === 'patience');
    if (hereOn().kind === 'fight') { makeFinds(); finds.here(hereOn().id); } makeDrills(); waryFrame(seconds); drillFrame(seconds); duskFrame(seconds); shores?.frame(seconds, me?.at);
    makeCurious(); curious?.frame(seconds, now / 1000, !!me && hereOn().set === 'curious');
    makeTrial(); for (const [id, v] of trials) v.frame(seconds, now / 1000, !!me && hereOn().id === id);
    makePrograms(); programs?.frame(seconds, now / 1000, !!me && hereOn().set === 'code');
    verbsFrame(now); hourOn(me ? hereOn() : null); makeTale(); for (const [id, v] of tales) v.frame(seconds, now / 1000, !!me && started && hereOn().id === id); if (me) wearGiven(tales.get(hereOn().id)?.wears() ?? (hereOn().coat ? WORK : null));
    makeStory(); lost?.frame(seconds, now / 1000, !!me && hereOn().set === 'story');
    if (me && Math.abs(me.person.root.scale.y - sizeNow) > 1e-3) me.person.root.scale.setScalar(me.person.root.scale.y + (sizeNow - me.person.root.scale.y) * Math.min(1, seconds * 5));
    if (stoodAt && (!first || !me)) stoodAt = null;
    if (stoodAt && Math.hypot(me.at[0] - stoodAt[0], me.at[2] - stoodAt[1]) > 0.35) stepBack();
    document.body.classList.toggle('peering', !!stoodAt);
    document.body.classList.toggle('abroad', away());
    healthFrame(); complete?.frame();
}
function hurtFrame(seconds) {
    if (hurtNow > 0 && performance.now() - hurtLast > 4000) hurtNow = Math.max(0, hurtNow - seconds / HURT.heals);
    const v = (hurtNow / HURT.most) * 0.75;
    if (Math.abs(v - (hurtFrame.v ?? 0)) > 0.01) { hurtFrame.v = v; hurtVeil.style.opacity = v.toFixed(2); }
}
async function downedInWild(kind) {
    if (ISLE) { await died(); return; }
    blackout.classList.add('on');
    await waitFor(1.1);
    const camp = campOf();
    if (camp) { await dropAt(camp[0], camp[1], { fall: false }); await waitFor(0.5); blackout.classList.remove('on'); notice(`You come to by your own tent, stiff, and cold, and alive. How you got here you do not know. The ${kind === 'wolf' ? 'wolves' : SPECIES[kind]?.name.replace(/^An? /, '').toLowerCase() ?? 'thing'} did not follow.`); return; }
    const mine = builder.mine?.(), plot = mine ? plots.find(p => p.id === mine.plot) : null, at = plot ? plot.gate : lane[Math.floor(lane.length / 2)];
    await dropAt(at[0], at[1], { fall: false });
    await waitFor(0.5);
    blackout.classList.remove('on');
    notice('You come to in the village, on your back, bandaged by somebody who did not stay to be thanked. Out there, something has the taste of you now.');
}
function followTrail(tr) {
    if (!me) return;
    const to = tr.newest, d = Math.hypot(to[0] - me.at[0], to[1] - me.at[2]);
    if (d < 2) { notice(tr.what === 'blood' ? 'The blood stops here. Look about you.' : 'The tracks end here — it was standing just where you are.'); return; }
    me.doing = null; me.then = null; me.seatGoal = null; head(to);
    notice(tr.what === 'blood' ? 'You follow the blood, drop by drop.' : `You follow the ${SPECIES[tr.kind].name.replace(/^An? /, '').toLowerCase()}'s tracks, to where they are freshest.`);
}
function trailSays(tr) {
    const name = SPECIES[tr.kind].name.replace(/^An? /, '').toLowerCase(), age = (performance.now() - tr.t) / 60000;
    if (tr.what === 'blood') return `Blood, bright on the grass — the ${name} you hit. ${age < 3 ? 'Still wet. It is not far.' : 'Drying. It went on a while.'}`;
    return `${/^[aeiou]/.test(name) ? 'An' : 'A'} ${name}'s prints, ${['roe', 'sika', 'moose', 'boar'].includes(tr.kind) ? 'the cloven hoof' : 'pad and toes'}. ${age < 2 ? 'Fresh: the grass is still coming up in them.' : age < 8 ? 'A few minutes old.' : 'Going cold.'} Follow them, and they lead to it.`;
}
// THE TENT (Mikko 1.12.2026: "Leiri. Nuotion ja teltan pystyttämällä voisi viettää yön metsässä"): a bed of one's own
// wherever it is pitched — rest in it is as good as at home — and where one comes to if the country gets the better of one.
const myPlaced = (id) => placedAll.filter(a => a.piece[0] === id && !!reg?.me && a.owner === reg.me);
// FISHING (fishing.js): the rod taken in hand; a cast to water near enough; the float, until something takes it; a
// moment to strike, and a throw of one's Fishing. Walking off, or putting it away, reels it in.
const floatView = fishView(scene);
let fishingNow = null;   // { phase: 'aim' | 'wait' | 'bite', at, water, biteAt, until }
function startFishing() {
    if (!me || vaultIn) return;
    if (placingNow) stopPlacing();
    fishingNow = { phase: 'aim' };
    notice(`The rod in hand. Click the water — the pond, the river, a lake — within ${FISHING.reach} m to cast.`);
}
function stopFishing() { fishingNow = null; floatView.clear(); }
const rodTip = () => [me.at[0] - Math.sin(me.yaw) * 0.7, me.at[1] + 1.7, me.at[2] - Math.cos(me.yaw) * 0.7];
async function fishClick(to) {
    const f = fishingNow;
    if (!f || !me) return;
    if (f.phase === 'wait') { floatView.clear(); f.phase = 'aim'; notice('You reel in. The bait is still on it.'); bar.fresh(); return; }
    if (f.phase === 'bite') {
        f.phase = 'strike'; floatView.clear();
        me.person.once?.('Throw');
        const got = await who.landFish(f.water, skyNow());
        if (fishingNow === f) f.phase = 'aim';
        if (got) { heard.cue(got.won ? 'fish_catch' : 'fish_lost'); notice(got.won ? `${THINGS[got.got].name} — ${THINGS[got.got].note}` : 'It fights, and the line goes slack. Gone.'); }
        bar.fresh(); draw();
        return;
    }
    if (f.phase !== 'aim') return;
    const water = to ? waterAt(to[0], to[1]) : null;
    if (!to || !water) { notice('That is not water. Cast onto the water.'); return; }
    if (Math.hypot(to[0] - me.at[0], to[1] - me.at[2]) > FISHING.reach) { notice(`Too far to cast: ${FISHING.reach} m at the most. Go nearer the water.`); return; }
    me.goal = null; me.route = null; ringAt(null); showRoute();
    me.yaw = Math.atan2(-(to[0] - me.at[0]), -(to[1] - me.at[2]));
    me.person.once?.('Throw');
    floatView.cast(rodTip(), to, water.y); heard.cue('fish_cast');
    Object.assign(f, { phase: 'wait', at: [...to], water, biteAt: performance.now() + biteIn(skyNow()) * 1000, from: [me.at[0], me.at[2]] });
    bar.fresh(); draw();
}
function fishFrame(seconds) {
    const f = fishingNow;
    if (!f) return;
    if (!me || vaultIn) { stopFishing(); return; }
    if (f.phase === 'wait' || f.phase === 'bite') {
        if (Math.hypot(me.at[0] - f.from[0], me.at[2] - f.from[1]) > 2.5) { floatView.clear(); f.phase = 'aim'; notice('You reel in as you go.'); bar.fresh(); return; }
        const now = performance.now();
        if (f.phase === 'wait' && now > f.biteAt) { f.phase = 'bite'; f.until = now + FISHING.window * 1000; heard.cue('fish_bite'); bar.fresh(); }
        else if (f.phase === 'bite' && now > f.until) { floatView.clear(); f.phase = 'aim'; notice('Too slow — the float bobs back up, and the bait is gone.'); bar.fresh(); return; }
    }
    floatView.frame(seconds, rodTip(), f.phase);
}
// FAR PAST THE HILLS (Mikko 1.12.2026: "Löytöretket … far past the hills, something is still turning"): three wheels of
// black brass at the far edges of the country, sunk to their axles in the hills — turning, all of them together, by the
// clock everyone shares. What is to be done at one, and learnt there, is things.js GROWS.gear.
const TURNING = ISLE ? [] : [{ id: 'gear1', at: [820, -600], face: 0.6 }, { id: 'gear2', at: [-840, 520], face: 2.1 }, { id: 'gear3', at: [150, 860], face: -0.4 }];
const turningGroup = new THREE.Group(); scene.add(turningGroup);
{
    const brass = new THREE.MeshStandardMaterial({ color: 0x5e4a26, metalness: 0.7, roughness: 0.42 }), dark = new THREE.MeshStandardMaterial({ color: 0x2c2418, metalness: 0.6, roughness: 0.6 });
    const rim = new THREE.TorusGeometry(4.2, 0.42, 10, 48), tooth = new THREE.BoxGeometry(0.42, 0.7, 0.62), spoke = new THREE.BoxGeometry(0.34, 8.1, 0.3), hub = new THREE.CylinderGeometry(0.8, 0.8, 1.1, 16).rotateX(Math.PI / 2), axle = new THREE.CylinderGeometry(0.32, 0.32, 3.2, 10).rotateX(Math.PI / 2);
    for (const g of TURNING) {
        const stand = new THREE.Group(), wheel = new THREE.Group();
        wheel.add(new THREE.Mesh(rim, brass), new THREE.Mesh(hub, dark));
        for (let i = 0; i < 90; i++) { if (i === 0) continue; const a = i / 90 * Math.PI * 2, t = new THREE.Mesh(tooth, brass); t.position.set(Math.cos(a) * 4.85, Math.sin(a) * 4.85, 0); t.rotation.z = a - Math.PI / 2; wheel.add(t); }   // (ninety, and one gap)
        for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(spoke, dark); s.rotation.z = i / 3 * Math.PI; wheel.add(s); }
        stand.add(wheel, new THREE.Mesh(axle, dark));
        stand.position.set(g.at[0], groundY(g.at[0], g.at[1]) + 2.2, g.at[1]); stand.rotation.y = g.face;   // (sunk to below its axle)
        stand.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        turningGroup.add(stand); g.wheel = wheel;
    }
}
function turningFrame() {   // the same tooth up on every wheel at once: by the shared clock
    if (!me || vaultIn) { turningGroup.visible = false; return; }
    turningGroup.visible = true;
    const a = (Date.now() / 1000) * 0.06;
    for (const g of TURNING) if (Math.abs(g.at[0] - me.at[0]) < 400 && Math.abs(g.at[1] - me.at[2]) < 400) g.wheel.rotation.z = -a;
}
// FINDS (Mikko 1.12.2026: "Löydetyt paikat merkittäisiin omaan karttaan, jonka voisi jakaa muille"): something rare
// come on, or a wheel, is marked on one's own map (the key `finds`: [[thing, x, z]]) — and on the others', if one shares
// them (the key `sharefinds`), with one's name.
const FINDS_KEPT = 80;
const findsOf = (data) => (Array.isArray(data?.finds) ? data.finds.filter(f => Array.isArray(f) && f.length === 3 && (THINGS[f[0]] || f[0] === 'gear') && Number.isFinite(f[1]) && Number.isFinite(f[2])) : []);
function noteFinds() {
    if (!me || !reg?.me || vaultIn) return;
    const have = findsOf(reg.people().get(reg.me)?.data), seen = [];
    for (const f of forageList) if (FORAGE.kinds[f.kind]?.rare && Math.hypot(f.at[0] - me.at[0], f.at[1] - me.at[2]) < 14) seen.push([f.thing, Math.round(f.at[0]), Math.round(f.at[1])]);
    for (const g of TURNING) if (Math.hypot(g.at[0] - me.at[0], g.at[1] - me.at[2]) < 40) seen.push(['gear', g.at[0], g.at[1]]);
    const fresh = seen.filter(s => !have.some(h => h[0] === s[0] && Math.abs(h[1] - s[1]) < 3 && Math.abs(h[2] - s[2]) < 3));
    if (!fresh.length) return;
    reg.set({ finds: [...have, ...fresh].slice(-FINDS_KEPT) })?.catch?.(() => {});
    notice(fresh[0][0] === 'gear' ? 'A wheel of brass in the hill, turning. Marked on your map.' : `${THINGS[fresh[0][0]].name} — and it does not grow just anywhere. Marked on your map, to come back to.`);
    map?.fresh?.();
}
function findsForMap() {
    if (!reg) return [];
    const out = [];
    for (const [owner, p] of reg.people()) {
        const mine = owner === reg.me;
        if (!mine && !p.data?.sharefinds) continue;
        for (const [thing, x, z] of findsOf(p.data)) out.push({ at: [x, z], name: thing === 'gear' ? 'A turning wheel' : THINGS[thing].name, mine, by: p.name ?? 'someone', gear: thing === 'gear' });
    }
    return out;
}
// EYES IN THE DARK (Mikko 1.12.2026: "Yöllä metsässä liikkuu jotain, mikä tekisi siitä jännittävää"): by a fire, out in the
// country, at night — a pair of eyes at the edge of its light, then another; they blink, and are gone when one goes to them.
const EYES = { most: 3, near: 9, from: 15, to: 25 };
const eyeLook = { geo: new THREE.SphereGeometry(0.055, 6, 4), mat: new THREE.MeshBasicMaterial({ color: 0xffd36a, fog: false, toneMapped: false }) };
const eyesGroup = new THREE.Group(); scene.add(eyesGroup);
const eyesNow = [];
function eyesFrame(seconds) {
    const want = !!me && !vaultIn && skyNow().night && byFire && Math.hypot(me.at[0], me.at[2]) > 140;
    const now = performance.now();
    for (let i = eyesNow.length - 1; i >= 0; i--) {
        const e = eyesNow[i], age = (now - e.born) / 1000, d = me ? Math.hypot(e.at[0] - me.at[0], e.at[2] - me.at[2]) : 0;
        if (!want || age > e.life || d < EYES.near) { eyesGroup.remove(e.g); eyesNow.splice(i, 1); continue; }
        const blink = (age % e.every) < 0.13;
        e.g.scale.set(1, blink ? 0.1 : 1, 1);
        if (me) e.g.lookAt(me.at[0], e.at[1], me.at[2]);
    }
    if (want && eyesNow.length < EYES.most && Math.random() < seconds * 0.2) {
        const a = Math.random() * Math.PI * 2, d = EYES.from + Math.random() * (EYES.to - EYES.from), x = me.at[0] + Math.cos(a) * d, z = me.at[2] + Math.sin(a) * d;
        const g = new THREE.Group(); for (const s of [-1, 1]) { const o = new THREE.Mesh(eyeLook.geo, eyeLook.mat); o.position.x = s * 0.11; g.add(o); }
        const at = [x, groundY(x, z) + 0.45 + Math.random() * 0.4, z];
        g.position.set(at[0], at[1], at[2]); eyesGroup.add(g);
        eyesNow.push({ g, at, born: now, life: 5 + Math.random() * 6, every: 2 + Math.random() * 2 });
    }
}
const campOf = () => { const t = myPlaced('tent')[0], r = t ? t.piece[3] * Math.PI / 4 : 0; return t ? [t.piece[1] + Math.sin(r) * 2.4, t.piece[2] + Math.cos(r) * 2.4] : null; };   // (before its door)
async function sleepInTent(piece) {
    if (fight?.on() || !me) return;
    if (!await who.rest(1)) return;
    heard.cue('tent'); setTimeout(() => heard.cue('sleep'), 1200);
    me.goal = null; me.seatGoal = null; me.then = null; ringAt(null);
    const r = piece[3] * Math.PI / 4, spot = [piece[1] + Math.sin(r) * 1.7, piece[2] + Math.cos(r) * 1.7];   // (in its doorway, looking out)
    me.doing = { clip: clipOr('Sit', 'Idle'), spot, yaw: r, rest: true };
    $('dark').classList.add('on'); setTimeout(() => $('dark').classList.remove('on'), 1500);
    const byFireNow = byFire;
    notice(`You crawl in and lace the flap shut. Rest here is as good as in your own bed.${byFireNow ? ' The fire ticks outside; nothing comes into its light.' : ' Outside, the country goes about its night without you. A fire would keep it further off.'}`);
    draw();
}
// BAIT (Mikko 1.12.2026: "Syötillä saisi houkuteltua karhun tai villisian"): every bait pile put down draws what likes
// it — bear, boar, fox, badger, tanuki, wolf — from as far as 120 m, in their hours (fauna.js LURED, animals.js step).
const luresNow = () => placedAll.filter(a => a.piece[0] === 'bait').map(a => [a.piece[1], a.piece[2]]);
// TRAPS (Mikko 1.12.2026: "Ansoja voisi virittää riistapolulle ja kiertää kokemassa aamuisin"): a spring trap set out in
// the country holds something after a while — sooner the nearer it is to where something small lives (animals.js homes:
// hare, fox, squirrel, tanuki, badger) — and what it holds is seen lying in it from a way off. Checked, it gives what that
// animal gives, and is set again. Where nothing runs, it holds nothing, however long it is left.
const TRAP = { least: 1, most: 6, near: 90, small: ['hare', 'fox', 'squirrel', 'tanuki', 'badger'] };
const unitOf = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
function trapState(piece) {
    const spot = placing.spotOf(piece), set = who.sheet()?.done['trap.' + spot] ?? null;
    const near = beastHomes.filter(h => TRAP.small.includes(h.kind)).map(h => ({ kind: h.kind, d: Math.hypot(h.home[0] - piece[1], h.home[1] - piece[2]) })).filter(o => o.d < TRAP.near).sort((a, b) => a.d - b.d)[0] ?? null;
    if (!set) return { spot, set: null, prey: near?.kind ?? null, caught: false };
    const hours = (TRAP.least + unitOf(spot + set) * (TRAP.most - TRAP.least)) * (near ? 0.6 + near.d / TRAP.near : 1);
    return { spot, set, prey: near?.kind ?? null, caught: !!near && Date.now() > set + hours * 3600000, ready: set + hours * 3600000 };
}
async function checkTrap(piece) {
    if (!me) return;
    const st = trapState(piece), key = 'trap.' + st.spot;
    me.doing = { clip: 'Gather', until: performance.now() + 1300 };
    me.yaw = Math.atan2(me.at[0] - piece[1], me.at[2] - piece[2]);
    if (!st.set) { if (await who.stamp(key)) notice(st.prey ? 'You bend the sapling down and set the loop. Something small runs here — come back in a few hours. Morning is best.' : 'You set it. But you see no sign of anything running here: a trap by tracks does better.'); return; }
    if (!st.caught) { notice(st.prey ? 'Nothing yet. The loop hangs as you left it. Give it a few hours more.' : 'Nothing, and nothing has been near it. Move it to where something runs — where its tracks are.'); return; }
    heard.cue('trap_snap');
    const yields = Object.fromEntries(SPECIES[st.prey].yields ?? [['game', 1]]);
    if (!await who.stamp(key, Date.now(), yields)) return;
    notice(`${SPECIES[st.prey].name} in the loop. You take ${Object.entries(yields).map(([id, n]) => (n > 1 ? `${n} × ${plainName(id).toLowerCase()}` : THINGS[id].name.toLowerCase())).join(' and ')}, and set it again.`);
    showTrapped(); bar.fresh(); draw();
}
// …and what each of one's traps holds, lying in it (a sight from a way off: worth the walk).
const trappedGroup = new THREE.Group(); scene.add(trappedGroup);
let trappedKey = '';
function showTrapped() {
    const held = myPlaced('trap').map(a => ({ piece: a.piece, st: trapState(a.piece) })).filter(o => o.st.caught);
    const key = held.map(o => o.st.spot + o.st.prey).join('|');
    if (key === trappedKey) return;
    trappedKey = key;
    for (const c of [...trappedGroup.children]) { trappedGroup.remove(c); c.traverse(o => o.geometry?.dispose()); }
    for (const { piece, st } of held) {
        const rig = rigOf(st.prey, Math.floor(unitOf(st.spot) * 1e6)), sp = SPECIES[st.prey];
        rig.pose(animalPose({ kind: st.prey, t: 0, seed: 1, down: true, state: 'down', gait: 0, speed: 0, up: 0, at: [0, 0], yaw: 0 }), 0);
        rig.root.position.set(piece[1] + 0.05, groundY(piece[1], piece[2]) + sp.shape.body[2] * 0.5, piece[2] + 0.1);
        rig.root.rotation.set(0, unitOf(st.spot + 'y') * 6.28, 1.46);
        trappedGroup.add(rig.root);
    }
    draw();
}
// WHAT ONE POINTS AT: the village's people, the places one gathers at, the storehouse, a bench, a piece put down —
// each a standing shape (a cylinder) the pointer's ray is tried against; the nearest it meets is lit (a ring under it
// and its name by the pointer), and clicked, it gives the things one can do with it (openMenu). The ground, clicked,
// is walked to.
const NEAR_PIECE = 2.6;
const hoverName = document.createElement('div'); hoverName.id = 'hover-name'; $('build').append(hoverName);
const actMenu = document.createElement('div'); actMenu.id = 'act-menu'; document.body.append(actMenu);   // (over everything: over the bag too, a thing of which is right-clicked)
addEventListener('pointerdown', (e) => { if (menuOpen() && !actMenu.contains(e.target) && e.target !== canvas) closeMenu(); }, true);   // (a click anywhere else: done with it)
const glow = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4de2ff, transparent: true, opacity: 0.85, depthTest: false }));
glow.renderOrder = 6; glow.visible = false; scene.add(glow);
// The Hollow (and down there Orrery's machines) to point at: out in the country while they are about, and in a vault always.
const hollowTargets = () => (horde?.all() ?? []).map(h => ({ kind: 'hollow', key: h.id, name: h.name, at: h.at, r: h.r, h: h.h, hollow: h }));
function targets() {
    if (vaultIn) return [...vaultTargets(), ...hollowTargets()];   // (and not only what is the vault's: a fight down there is clicked at them too)
    const out = [];
    if (me && !vaultIn) for (const c of claimsNow()) { if (isle.isResident(c.owner) || Math.hypot(c.at[0] - me.at[0], c.at[1] - me.at[2]) > 60) continue; const mine = c.owner === reg?.me; { const sx = (c.rect.x0 + c.rect.x1) / 2, sz = c.rect.z1; out.push({ kind: 'claim', key: 'claim.' + c.owner + '.sign', claim: c, name: mine ? 'Your homestead' : `${c.name}’s homestead`, at: [sx, groundY(sx, sz), sz], r: 0.75, h: 1.8 }); } [[c.rect.x0, c.rect.z0], [c.rect.x1, c.rect.z0], [c.rect.x0, c.rect.z1], [c.rect.x1, c.rect.z1]].forEach(([x, z], i) => out.push({ kind: 'claim', key: 'claim.' + c.owner + '.' + i, claim: c, name: mine ? 'Your homestead' : `${c.name}’s homestead`, at: [x, groundY(x, z), z], r: 0.35, h: 1.4 })); }
    for (const c of critters) if (c.rig?.root.visible && crittersGroup.visible) out.push({ kind: 'critter', key: 'critter.' + c.id, name: SPECIES[c.kind].name, at: [c.a.at[0], groundY(c.a.at[0], c.a.at[1]), c.a.at[1]], r: c.kind === 'dog' ? 0.45 : 0.3, h: c.kind === 'dog' ? 0.75 : 0.4, critter: c });
    for (const [owner, e] of petsSeen) out.push({ kind: 'pet', key: 'pet.' + owner, name: owner === reg?.me ? e.pet.name : `${e.pet.name} · ${reg.people().get(owner)?.name ?? 'someone'}’s`, at: [e.d.at[0], groundY(e.d.at[0], e.d.at[1]), e.d.at[1]], r: 0.45, h: 0.7, pet: e, mine: owner === reg?.me });
    for (const e of eggsList) out.push({ kind: 'egg', key: 'egg.' + e.id, name: 'A hen’s egg', at: [e.at[0], groundY(e.at[0], e.at[1]), e.at[1]], r: 0.2, h: 0.15, egg: e });
    for (const f of forageList) out.push({ kind: 'forage', key: 'forage.' + f.id, name: `${THINGS[f.thing].name}${f.n > 1 ? ' · ' + f.n : ''}`, at: [f.at[0], groundY(f.at[0], f.at[1]), f.at[1]], r: f.kind === 'berries' ? 0.35 : 0.25, h: f.kind === 'berries' ? 0.4 : 0.3, forage: f });
    for (const l of logs()) out.push({ kind: 'log', key: 'log.' + l.tr.id, name: `${treeName(l.tr.t).replace(/^An? /, 'A felled ')} · ${woodIn(l.tr.t)} × ${plainName(WOOD_OF(l.tr.t)).toLowerCase()}`, at: [l.at[0], groundY(l.at[0], l.at[1]), l.at[1]], r: 0.5, h: 0.7, log: l });
    if (me) for (const tr of TREES) { const dx = tr.t.pos[0] - me.at[0], dz = tr.t.pos[2] - me.at[2]; if (dx * dx + dz * dz > 1600 || felledNow.has(tr.id) || yielded.has(tr.id)) continue; out.push({ kind: 'tree', key: 'tree.' + tr.id, tr, name: treeName(tr.t), at: [tr.t.pos[0], tr.t.pos[1], tr.t.pos[2]], r: 0.55, h: Math.min(6, tr.t.height * 0.55) }); }
    if (me) for (const b of bodies) { if (b === carried || Math.hypot(b.at[0] - me.at[0], b.at[2] - me.at[2]) > 40) continue; const r = BODY_KINDS[b.kind].r; out.push({ kind: 'body', key: 'body.' + b.id, body: b, name: b.kind === 'ball' ? 'A ball' : b.kind === 'barrel' ? 'A barrel' : 'A boulder', at: [b.at[0], b.at[1] - r, b.at[2]], r: r + 0.08, h: r * 2 }); }
    if (stairOpen('deep') || vaultIn) out.push({ kind: 'stair', key: 'stair.deep', id: 'deep', name: 'The Deep', at: [DEEP_STAIR[0], eco.groundAt(DEEP_STAIR[0], DEEP_STAIR[1]), DEEP_STAIR[1]], r: 1.8, h: 3.4 });
    for (const [id, V] of Object.entries(VAULTS)) if (vaultIn || stairOpen(id)) out.push({ kind: 'stair', key: 'stair.' + id, id, name: V.name, at: [V.entrance[0], eco.groundAt(V.entrance[0], V.entrance[1]), V.entrance[1]], r: 1.5, h: 3 });
    for (const { npc, at } of folk.all()) out.push({ kind: 'folk', key: 'folk.' + npc.id, name: `${npc.name}, ${npc.role}`, at: [at[0], ISLE ? groundY(at[0], at[1]) : 0, at[1]], r: 0.55, h: 1.85, npc });
    for (const w of wild.spots) if (w.kind !== 'mushrooms' || awake()) out.push({ kind: 'spot', key: 'spot.' + w.id, name: GROWS[w.kind].name, at: [w.at[0], w.y, w.at[1]], r: w.kind === 'crater' ? 3.2 : w.kind === 'relay' ? 2.2 : w.kind === 'fish' ? 1 : 1.5, h: Math.min(w.high, 6), w });
    if (me) for (const s of plotSigns) if (Math.hypot(s.at[0] - me.at[0], s.at[2] - me.at[2]) < 60) out.push({ kind: 'freeplot', key: 'freeplot.' + s.plot.id, name: 'Free plot · build your house here', at: s.at, r: 0.6, h: 2, plot: s.plot });
    if (ISLE) out.push({ kind: 'board', key: 'board', name: 'The ferry’s board', at: [isle.OFFICE[0], groundY(...isle.OFFICE), isle.OFFICE[1]], r: 1, h: 2.4 });
    for (const l of landmarks) { const c = l.outline.reduce((s, p) => [s[0] + p[0] / l.outline.length, s[1] + p[1] / l.outline.length], [0, 0]); out.push({ kind: 'place', key: 'place.' + l.id, name: PLACES[l.id].name, at: [c[0], 0, c[1]], r: 4.6, h: l.height + 1.5, l }); }
    if (me) for (const s of ruins.sites) {   // the ruins near enough to matter, and what in each is gone through (ruins.js)
        if (Math.hypot(s.at[0] - me.at[0], s.at[1] - me.at[2]) > 90) continue;
        const R = RUINS[s.kind], sheet = who.sheet();
        out.push({ kind: 'ruin', key: 'ruin.' + s.id, name: R.name.replace(/^An? /, '').replace(/^./, c => c.toUpperCase()), at: [s.at[0], s.y, s.at[1]], r: Math.min(R.r * 0.7, 3), h: 2.2, back: R.r * 2, site: s });
        s.plan.pieces.forEach((p, i) => out.push({ kind: 'cache', key: 'cache.' + s.id + '.' + i, name: p.name.replace(/^An? /, '').replace(/^./, c => c.toUpperCase()) + (sheet && !rummage.fresh(sheet, s.plan, i) ? ' · gone through' : ''), at: [p.at[0], s.y, p.at[1]], r: Math.max(0.5, p.r + 0.15), h: p.h + 0.25, plan: s.plan, i, site: s }));
    }
    if (prowling()) out.push(...hollowTargets());
    if (ISLE) { if (homeTold?.on()) out.push(...homeTold.targets()); if (shores) out.push(...shores.targets()); if (companyShown) out.push(...companyShown.targets()); if (inventing) out.push(...inventing.targets()); if (patience && hereOn().set === 'patience') out.push(...patience.targets(() => performance.now() / 1000)); if (curious && hereOn().set === 'curious') out.push(...curious.targets()); if (trialNow()) out.push(...trialNow().targets()); if (finds && !fight?.on()) out.push(...finds.targets(hereOn().id)); if (programs && hereOn().set === 'code') out.push(...programs.targets()); for (const v of tales.values()) if (v.on()) out.push(...v.targets()); if (lost?.on()) out.push(...lost.targets()); }
    if (me && thiefNow && thiefRig?.root.visible) { const c = thiefNow, y = (c.state === 'nest' ? nestLook.y : groundY(c.at[0], c.at[1])) + c.up; out.push({ kind: 'thief', key: 'thief', name: c.thing ? `A crow · it has your ${plainName(c.thing).toLowerCase()}` : 'A crow · eyeing your bag', at: [c.at[0], y, c.at[1]], r: 0.45, h: 0.45, crow: c }); }
    if (me && Math.hypot(NEST.at[0] - me.at[0], NEST.at[1] - me.at[2]) < 90) out.push({ kind: 'nest', key: 'nest', name: glintsInNest() ? 'A crow’s nest · something glints in it' : 'A crow’s nest', at: [NEST.at[0], nestLook.y, NEST.at[1]], r: 0.6, h: NEST.high + 0.5 });
    if (me && holeLook && Math.hypot(HOLE.sign[0] - me.at[0], HOLE.sign[1] - me.at[2]) < 90) { out.push({ kind: 'hole', key: 'hole.sign', name: `The Hole · ${holeLook.depth} m`, at: [HOLE.sign[0], groundY(HOLE.sign[0], HOLE.sign[1]), HOLE.sign[1]], r: 0.7, h: 2 }); if (holeLook.through) out.push({ kind: 'hole', key: 'hole.down', name: 'A crack into the dark', at: [holeLook.cell[0], land.heightAt(holeLook.cell[0], holeLook.cell[1]), holeLook.cell[1]], r: 0.6, h: 0.5 }); }
    if (me && !vaultIn) for (const g of TURNING) if (Math.hypot(g.at[0] - me.at[0], g.at[1] - me.at[2]) < 70) out.push({ kind: 'turning', key: 'turning.' + g.id, name: 'A turning wheel', at: [g.at[0], groundY(g.at[0], g.at[1]), g.at[1]], r: 4.6, h: 4, gear: g });
    if (me && beasts && !vaultIn) for (const tr of sign.near(beasts.marks(), [me.at[0], me.at[2]], 16)) {   // a trail: tracks, or blood (tracks.js)
        const age = (performance.now() - tr.t) / 60000, fresh = age < 2 ? 'fresh' : age < 8 ? 'a few minutes old' : 'going cold';
        out.push({ kind: 'trail', key: 'trail.' + tr.id + '.' + tr.what, name: `${tr.what === 'blood' ? 'Blood' : 'Tracks'} · ${SPECIES[tr.kind].name.replace(/^An? /, '').toLowerCase()} · ${fresh}`, at: tr.at, r: 0.6, h: 0.25, trail: tr });
    }
    for (const b of beasts?.all() ?? []) {   // (with a weapon ready, its chance said with its name, as the sights would: CHANCES)
        const sp = SPECIES[b.kind], ready = who.held(), pct = ready && sp.yields && me && !b.down ? who.huntChance({ need: sp.need, far: Math.hypot(b.at[0] - me.at[0], b.at[2] - me.at[2]), aware: b.state }) : null;
        if (b.dressed) continue;
        out.push({ kind: 'animal', key: 'animal.' + b.id, name: pct !== null ? `${b.name} · ${pct}%` : b.down && sp.yields ? `${b.name} · down` : b.name, at: b.at, r: b.r, h: b.h, beast: b });
    }
    { const now = Date.now(); for (const a of fieldsAll) { const g = farming.stageOf(a.bed, now), x = a.bed[0] + 0.5, z = a.bed[1] + 0.5; out.push({ kind: 'bed', key: 'bed.' + a.bed[0] + ',' + a.bed[1], name: g ? `${THINGS[g.crop].name} · ${g.ripe ? 'ripe' : farming.leftOf(g.left)}` : 'A tilled bed', at: [x, land.heightAt(x, z), z], r: 0.5, h: g ? 0.25 + g.stage * 0.2 : 0.2, bed: a.bed, grown: g, own: !!reg?.me && a.owner === reg.me }); } }
    for (const [peer, p] of there.peers) { const owner = here.get(peer), name = owner && reg?.people().get(owner)?.name; if (name && p.at) out.push({ kind: 'person', key: 'person.' + peer, name, at: [p.at[0], p.at[1], p.at[2]], r: 0.5, h: 1.85, owner }); }   // the others on the street: to give something to
    if (cutNow && lift < 0.3) {   // what stands in the house one is in (rummage.js)
        const plan = cutNow.plan, sheet = who.sheet(), whose = whoseHome(cutNow);
        plan.pieces.forEach((p, i) => {
            const called = rummage.NAMES[p.kind] ?? MORE_NAMES[p.kind] ?? THINGS['f.' + p.kind]?.name ?? TROPHY_BY_KIND.get(p.kind)?.name;
            if (!called) return;
            const searched = rummage.SEARCHED.includes(p.kind), front = [Math.sin(p.yaw), Math.cos(p.yaw)], reach = p.d / 2 + 0.5;
            out.push({ kind: 'furniture', piece: p.kind, key: 'in.' + i, name: called.replace(/^An? /, '').replace(/^./, c => c.toUpperCase()) + (p.kind === 'cabinet' ? (whose ? '' : sheet && rummage.opened(sheet, plan) ? ' · open, empty' : ' · locked') : '') + (searched && !whose && sheet && !rummage.fresh(sheet, plan, i) ? ' · gone through' : searched && whose === 'mine' && ARMOURY ? ' · test armoury' : ''), at: [p.at[0], plan.base ?? groundY(p.at[0], p.at[1]), p.at[1]], r: Math.max(0.3, Math.min(p.w, p.d) / 2 + 0.08), h: p.kind === 'rug' ? 0.03 : Math.max(0.35, p.h), i, plan, searched, whose, home: cutNow,
                stand: searched ? [p.at[0] + front[0] * reach, p.at[1] + front[1] * reach] : null });
        });
    }
    if (me) for (const home of homes) {   // the doors of the houses near one: to go in by, and out
        const whose = whoseHome(home);
        home.plan.doors.forEach((d, i) => {
            if (Math.hypot(d.at[0] - me.at[0], d.at[1] - me.at[2]) > 45) return;
            out.push({ kind: 'door', key: 'door.' + home.id + '.' + i, name: whose === 'mine' ? 'My door' : whose ? `${whose}’s door` : 'A door', at: [d.at[0], groundY(d.at[0], d.at[1]), d.at[1]], r: Math.max(0.45, d.wide / 2), h: d.top, home, door: d, whose });
        });
    }
    benches.seats.forEach((s, i) => out.push({ kind: 'bench', key: 'bench.' + i, name: 'A bench', at: [s.at[0], s.y ?? 0, s.at[1]], r: 0.95, h: 1, seat: s }));
    for (const a of placedAll) { const P = placing.PIECES[a.piece[0]]; out.push({ kind: 'piece', key: 'piece.' + a.piece.join(','), name: THINGS[a.piece[0]].name.replace(/^An? /, '') + (a.piece[0] === 'firering' ? (u => u ? ` · ${burnsFor(u)}` : ' · cold')(fireUntil(a.piece)) : ''), at: [a.piece[1], land.surfaceAt(a.piece[1], a.piece[2]), a.piece[2]], r: Math.max(0.5, Math.max(...P.size) / 2), h: Math.max(0.6, P.solid ?? 0.5), piece: a.piece, own: !!reg?.me && a.owner === reg.me }); }
    return out;
}
// The one the pointer's ray meets first: → a target, or null.
function pickAt(e) {
    if (!me || placingNow || builder.mode()) return null;
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1), camera);
    const o = ray.ray.origin, d = ray.ray.direction, ground = groundAt(e), groundFar = ground ? Math.hypot(ground[0] - o.x, groundY(ground[0], ground[1]) - o.y, ground[1] - o.z) : Infinity;
    let best = null;
    for (const t of targets()) {
        // the ray against an upright cylinder: where it comes within r of the axis, and whether that is within its height
        const ox = o.x - t.at[0], oz = o.z - t.at[2], a = d.x * d.x + d.z * d.z, b = 2 * (ox * d.x + oz * d.z), c = ox * ox + oz * oz - t.r * t.r, disc = b * b - 4 * a * c;
        if (a < 1e-9 || disc < 0) continue;
        for (const s of [(-b - Math.sqrt(disc)) / (2 * a), (-b + Math.sqrt(disc)) / (2 * a)]) {
            if (s <= 0) continue;
            const y = o.y + d.y * s;
            if (y < t.at[1] - 0.2 || y > t.at[1] + t.h) continue;
            if (s > groundFar + 0.5) continue;   // (behind a hill, or under the ground one is pointing at)
            if (first && s > FIRST_REACH) continue;   // (through one's own eyes: what is within a few steps)
            if (!best || s + (t.back ?? 0) < best.s) best = { s: s + (t.back ?? 0), t };   // (back: a ruin gives way to what stands in it)
            break;
        }
        if (!best || best.t !== t) {   // or its top, seen from above
            if (d.y < -1e-4) { const s = (t.at[1] + t.h - o.y) / d.y, x = o.x + d.x * s - t.at[0], z = o.z + d.z * s - t.at[2]; if (s > 0 && !(first && s > FIRST_REACH) && x * x + z * z <= t.r * t.r && s <= groundFar + 0.5 && (!best || s + (t.back ?? 0) < best.s)) best = { s: s + (t.back ?? 0), t }; }
        }
    }
    return best?.t ?? null;
}
// In a fight: the one of them the pointer is on, by its figure as it is seen (fight.js pick), not by a post round where it stands.
const foeAt = (e) => { const id = fight.pick(e), t = id && hollowTargets().find(h => h.key === id); return t ?? null; };
// Through one's own eyes (Mikko 29.11.2026: "first personissa pitäisi myös pystyä käyttämään hakkuja yms … FPS
// interaktiot ei toimi muutenkaan"): the middle of the view is the pointer. What it is on is lit and named; a click
// opens what can be done with it (the mouse is let go for the list, and taken again after) — or, with something in
// hand, digs, tills, sows or sets down there.
const FIRST_REACH = 9;
let fakeLock = false;   // (for the tests: a headless browser gives no mouse to take)
const locked = () => fakeLock || document.pointerLockElement === canvas;
const middle = () => { const box = canvas.getBoundingClientRect(); return { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 }; };
let firstLooked = 0;
function firstFrame(now) {
    if (!me || !first || now - firstLooked < 90 || menuOpen() || fight?.on() || who.showing()) return;
    firstLooked = now;
    const c = middle();
    if (placingNow) { light(null); aimPlacing(groundAt(c)); return; }
    if (heavyNow) { light(null); return; }   // (the sight says what is pointed at: heavyFrame)
    const t = pickAt(c);
    light(t, c);
    if (t && t.kind !== 'folk') { const box = canvas.getBoundingClientRect(); hoverName.style.transform = `translate(${(box.width / 2 + 18).toFixed(0)}px, ${(box.height / 2 + 14).toFixed(0)}px)`; }
}
let hovered = null;
function light(t, e) {
    if ((t?.key ?? null) === (hovered?.key ?? null) && (!t || !e)) return;
    hovered = t;
    document.body.classList.toggle('hovering', !!t);
    glow.visible = !!t;
    if (t) { glow.position.set(t.at[0], t.at[1] + 0.06, t.at[2]); glow.scale.setScalar(t.r + 0.25); }
    folk.hot(t?.kind === 'folk' ? t.npc.id : null);
    hoverName.style.display = t && t.kind !== 'folk' ? 'block' : 'none';   // (one of the village: the name is over them)
    if (t) { hoverName.textContent = t.name; const main = primaryOf(rowsFor(t).rows); if (main) hoverName.append(Object.assign(document.createElement('span'), { className: 'hover-do', textContent: main[0] })); }
    draw();
}
let pointerAt = null;   // (where the pointer is over the view: the block under it, for setting down and digging — aimPlacing)
canvas.addEventListener('pointermove', (e) => { pointerAt = [e.clientX, e.clientY]; if (roadDraft && !menuOpen()) previewRoad(groundAt(e)); }, true);
canvas.addEventListener('pointerdown', (e) => { pointerAt = [e.clientX, e.clientY]; }, true);
canvas.addEventListener('pointermove', (e) => {
    if (e.buttons || menuOpen() || first) return;   // (through one's own eyes the middle of the view points: firstFrame)
    if (fight?.on()) { const foe = foeAt(e); light(null, e); hoverName.style.display = 'none'; document.body.classList.toggle('hovering', !!foe); fight.hover(e, foe, groundAt(e)); return; }
    const t = pickAt(e);
    home?.point(t);
    if (tale()) { tale().point(t); if (t?.kind === 'story') { light(null); document.body.classList.add('hovering'); return; } }   // (an adventure: what a click would do is said in its panel)
    light(t, e);
    if (t && t.kind !== 'folk') { const box = canvas.getBoundingClientRect(); hoverName.style.transform = `translate(${(e.clientX - box.left + 16).toFixed(0)}px, ${(e.clientY - box.top + 14).toFixed(0)}px)`; }
});
canvas.addEventListener('pointerleave', () => { if (!menuOpen() && !first) light(null); });
// The things one can do with what one clicked on — each walks one up to it first, if one is not beside it.
const menuOpen = () => actMenu.style.display === 'flex';
function closeMenu() { actMenu.style.display = 'none'; light(null); }
function rowsFor(t) {
    const rows = [];
    if (t.kind === 'curio') { rows.push([t.verb, () => homeTold.act(t.verb, t.id), 'main']); if (t.verb !== 'Look at') rows.push(['Look at', () => homeTold.act('Look at', t.id)]); return { name: t.name, rows }; }
    if (t.kind === 'stair' || t.kind === 'vault') { vaultMenu(t, rows); return { name: t.name, rows }; }
    if (t.kind === 'body') {
        const b = t.body, near = Math.hypot(me.at[0] - b.at[0], me.at[2] - b.at[2]) < BODY_KINDS[b.kind].r + 1.6;
        if (LIFTED.has(b.kind)) rows.push(['Pick up', () => { if (near) liftBody(b); else notice('Go to it first.'); }]);
        rows.push(['Kick it', () => kickBody(b)]);
        rows.push(['Look', () => notice(b.kind === 'ball' ? 'A ball of leather panels, sewn by somebody who meant it to last. Run into it.' : b.kind === 'barrel' ? 'A barrel, empty, and dry inside. It would roll if it were not so square about the middle. Push it; lift it.' : 'A boulder that came down the hill a long time ago and stopped. It would go on, given a push where the ground falls away — and woe to whatever is under it.')]);
        return { name: t.name, rows };
    }
    const walkHere = () => { me.doing = null; me.seatGoal = null; me.then = null; head([t.at[0] + (me.at[0] - t.at[0]) / (Math.hypot(me.at[0] - t.at[0], me.at[2] - t.at[2]) || 1) * (t.r + 0.8), t.at[2] + (me.at[2] - t.at[2]) / (Math.hypot(me.at[0] - t.at[0], me.at[2] - t.at[2]) || 1) * (t.r + 0.8)]); };
    const look = (text) => rows.push(['Look', () => notice(text)]);   // (nearly everything can be looked at: looks.js)
    if (t.kind === 'folk') rows.push(['Talk', () => { const at = folk.at(t.npc.id); if (at) talkTo(t.npc, [...at]); }]);
    if (t.kind === 'folk' && LOST[t.npc.id] && who.count(LOST[t.npc.id][0])) rows.push([`Give back the ${LOST[t.npc.id][0]}`, () => { const at = folk.at(t.npc.id); if (at && Math.hypot(me.at[0] - at[0], me.at[2] - at[1]) < 3) giveBack(t.npc.id); else { walkHere(); me.then = { run: () => giveBack(t.npc.id) }; } }, 'main']);
    if (t.kind === 'folk') look(looks.lookAtFolk(t.npc.id, t.npc.name, t.npc.role));
    if (t.kind === 'thief') { const c = t.crow; if (['come', 'eye', 'snatch'].includes(c.state)) rows.push(['Shoo it', () => shooThief(), 'main']); else if (c.state === 'wait') rows.push(['Go after it', () => head([c.at[0], c.at[1]], { hurry: true }), 'main']); look(c.thing ? `A crow, with your ${plainName(c.thing).toLowerCase()} in its beak. It looks extremely pleased with itself.` : 'A crow. It is looking at your bag, not at you.'); }
    if (t.kind === 'nest') { const near = (run) => () => { if (Math.hypot(me.at[0] - NEST.at[0], me.at[2] - NEST.at[1]) <= 2.4) run(); else { walkHere(); me.then = { run }; } }; rows.push(['Climb up and look in', near(() => rummageNest()), 'main']); look('A dead tree, and in the top of it a crow’s nest the size of a hat — twigs, wire, and a great deal of nerve.' + (glintsInNest() ? ' Something in it glints.' : '')); }
    if (t.kind === 'hole' && t.key === 'hole.sign') rows.push(['Read the sign', () => notice(holeSays()), 'main']);
    if (t.kind === 'hole' && t.key === 'hole.down') rows.push(['Climb down into the dark', () => climbDownHole(), 'main'], ['Look', () => notice('A crack in the floor of the Hole, a hand wide and getting wider. Cold air comes up it, and a hum. Somewhere under the village there is a great deal of room.')]);
    if (t.kind === 'spot') rows.push(['Look closer', () => lookAt(t.w)]);
    if (t.kind === 'spot' && t.w.kind === 'monolith') rows.push(['Read the marks', () => readMonolith(t.w)]);
    if (t.kind === 'place') rows.push(['Look', () => visitPlace(t.l)]);
    if (t.kind === 'animal' && SPECIES[t.beast.kind].yields && !t.beast.down) rows.push(['Hunt', () => huntAt(t.beast)]);
    if (t.kind === 'animal' && SPECIES[t.beast.kind].yields && t.beast.down && !t.beast.dressed) rows.push(['Skin and dress it', () => dressAt(t.beast), 'main']);
    if (t.kind === 'animal') look(looks.lookAtAnimal(t.beast.kind, t.beast.down ? 'down' : t.beast.state));
    if (t.kind === 'hollow') look(/^(deepm|mach)/.test(t.key) ? `${t.name}.` : looks.lookAtHollow(t.hollow.state, t.key.length));   // (one of Orrery's machines: what it is is in its name)
    if (t.kind === 'door') {
        const inside = !!cutNow && cutNow.id === t.home.id, d = t.door;
        rows.push([inside ? 'Go out' : 'Go in', () => { me.doing = null; me.seatGoal = null; me.then = null; doorUsed = { key: t.home.plan.key, until: performance.now() + 20000 }; const [first, second] = inside ? [d.inAt, d.outAt] : [d.outAt, d.inAt]; if (Math.hypot(me.at[0] - first[0], me.at[2] - first[1]) < 0.6) head(second); else { head(first); me.then = { run: () => { if (me) head(second); } }; } }]);   // (to the door, and through it)
        look(looks.lookAtDoor(t.whose, inside));
    }
    if (t.kind === 'bed') look(looks.lookAtBed(t.grown ? THINGS[t.grown.crop].name : null, t.grown?.stage ?? 0, !!t.grown?.ripe, t.grown && !t.grown.ripe ? `ripe in ${farming.leftOf(t.grown.left)}` : null, t.own));
    if (t.kind === 'bed' && t.own) {
        const cell = [t.bed[0], t.bed[1]], at = [cell[0] + 0.5, cell[1] + 0.5];
        const near = (run) => () => { if (Math.hypot(me.at[0] - at[0], me.at[2] - at[1]) <= farming.REACH) run(); else { walkHere(); me.then = { run }; } };   // (done from beside it: one walks up first)
        if (t.grown?.ripe) {
            const ripe = farming.ripeNear(myFields(), at);
            rows.push(['Harvest', near(() => reapAt([cell]))]);
            if (ripe.length > 1) rows.push([`Harvest all that is ripe here (${ripe.length})`, near(() => reapAt(farming.ripeNear(myFields(), at)))]);
        } else if (t.grown) rows.push(['Pull it up', near(() => farmSet(farming.cleared(myFields(), cell), 'Pulled up. The bed is bare again.'))]);
        else for (const crop of Object.keys(farming.CROPS).filter(c => who.count(c))) rows.push([`Sow ${plainName(crop)}`, near(() => sowAt(cell, crop))]);
        if (!t.grown) rows.push(['Let it go to grass', near(() => farmSet(farming.untilled(myFields(), cell))), 'dim']);
    }
    if (t.kind === 'turning') rows.push(['Go up to it', () => { if (Math.hypot(me.at[0] - t.gear.at[0], me.at[2] - t.gear.at[1]) < 9) who.gather({ id: t.gear.id, kind: 'gear' }); else { walkHere(); me.then = { run: () => who.gather({ id: t.gear.id, kind: 'gear' }) }; } }, 'main']);
    if (t.kind === 'trail') rows.push(['Follow the trail', () => followTrail(t.trail), 'main'], ['Look', () => notice(trailSays(t.trail))]);
    if (t.kind === 'freeplot') rows.push(['Build your house here', () => buildOnPlot(t.plot), 'main'], ['Look', () => notice('Nobody has built on this plot yet. What stands on it is the village’s, waiting — it makes way for your house when you build.')]);
    if (t.kind === 'claim' && t.claim.owner === reg?.me) rows.push(...homesteadRows());
    if (t.kind === 'claim') { rows.push(['Look', () => notice(t.claim.owner === reg?.me ? 'A stake of yours, at a corner of your ground: twenty metres square of it, yours to dig, build on and till.' : `A stake at a corner of ${t.claim.name}’s ground. What is inside the line is theirs to dig and build on.`), t.claim.owner === reg?.me ? undefined : 'main']); }
    if (t.kind === 'ruin' && t.site.kind === 'tower') rows.push([me?.perch?.site === t.site ? 'Climb down' : 'Climb the ladder', () => (me?.perch?.site === t.site ? climbDown() : climbTower(t.site))]);
    if (t.kind === 'ruin') look(plainly(lookAtRuin(t.site)));
    if (t.kind === 'critter') {
        const c = t.critter;
        if (c.kind !== 'hen') rows.push([c.kind === 'cat' ? 'Hold out a fish' : 'Hold out something to eat', () => adopt(c), 'main']);
        look(looks.lookAtAnimal(c.kind, c.a.state));
    }
    if (t.kind === 'pet') {
        const e = t.pet, p = e.pet;
        rows.push([`Pet ${p.name}`, () => { e.petted = performance.now() / 1000 + 3; acting('give'); notice(p.kind === 'cat' ? `${p.name} allows it, and purrs, and then has had enough.` : `${p.name} leans into your hand, all of it wagging.`); }, 'main']);
        if (t.mine) {
            if (ISLE && !away()) rows.push(['Let ' + p.name + ' pick an island', () => {
                const pick = petPick(who.sheet()?.marks, p.seed);
                pawMark = pick?.mark ?? null;
                e.petted = performance.now() / 1000 + 3;
                notice(pick ? `${p.name} puts a paw on ${pick.island}. There’s a print on the sea chart now.` : p.name + ' lies down on the chart. Home, then.');
            }]);
            rows.push([p.stay ? 'Come along' : 'Stay here', () => petSet({ stay: !p.stay })]);
            rows.push(['Call it something else', () => { const i = PET_NAMES.indexOf(p.name), next = PET_NAMES[(i + 1) % PET_NAMES.length]; petSet({ name: next }); notice(`${next}, then. It seems not to mind.`); }]);
            rows.push([`Let ${p.name} go`, () => { petSet(null); notice(`${p.name} trots back to where it came from, without looking round. It will remember you.`); }, 'dim']);
        }
    }
    if (t.kind === 'egg') rows.push(['Pick it up', () => pickEgg(t.egg), 'main']);
    if (t.kind === 'forage') { rows.push(['Pick', () => pickForage(t.forage), 'main']); look(THINGS[t.forage.thing].note); }
    if (t.kind === 'log') { const tool = cutter(), ready = !!tool && tool === who.held(); rows.push([tool && hitsWith(tool) ? `Cut it up · ${plainName(tool)}` : 'Cut it up', () => cutLogAt(t.log), 'main']); rows.push(['Look', () => notice(`${treeName(t.log.tr.t)}, felled. Cut up, it would be ${woodIn(t.log.tr.t)} × ${plainName(WOOD_OF(t.log.tr.t)).toLowerCase()}.${ready ? '' : ' An axe makes short work of it.'}`)]); }
    if (t.kind === 'tree') {
        const tool = cutter(), ready = !!tool && tool === who.held();
        rows.push([tool && hitsWith(tool) ? `Fell it · ${plainName(tool)}` : 'Strike it', () => fellAt(t.tr), ready ? 'main' : undefined]);
        rows.push(['Look', () => notice(lookAtTree(t.tr.t, tool)), ready ? undefined : 'main']);
    }
    if (t.kind === 'cache') {
        const near = (run) => () => { if (Math.hypot(me.at[0] - t.at[0], me.at[2] - t.at[2]) <= t.r + 1.4) run(); else { walkHere(); me.then = { run }; } };
        rows.push(['Search', near(() => searchAt(t))]);
        look(plainly(lookAtRuin(t.site)));
    }
    if (t.kind === 'furniture') {
        const near = (run) => () => { if (Math.hypot(me.at[0] - t.at[0], me.at[2] - t.at[2]) <= t.r + 1.25) run(); else { if (t.stand) { me.doing = null; me.seatGoal = null; me.then = null; head(t.stand); } else walkHere(); me.then = { run }; } };   // (from beside it: one walks up first)
        if (t.piece === 'cabinet' && !t.whose) {   // the locked cabinet of an old house (rummage.js force)
            const sheet = who.sheet(), open = !!sheet && rummage.opened(sheet, t.plan), tools = Object.keys(rummage.FORCE).filter(id => who.count(id));
            if (!open) for (const tool of tools) rows.push([rummage.FORCE[tool].does, near(() => forceAt(t, tool))]);
            if (!open && !tools.length) rows.push(['Try the door', near(() => notice('Locked. It wants lockpicks, or a crowbar and a strong back.'))]);
        }
        if (t.searched && t.whose === 'mine') { if (ARMOURY) rows.push(['Take the test weapons', near(() => armAt(t))]); }   // (for now: to try the fighting)
        else if (t.searched) rows.push(['Search', near(() => searchAt(t))]);
        else if (rummage.LOOKED.includes(t.piece)) rows.push(['Look closer', near(() => { const seen = rummage.lookAt(t.plan, t.i); if (seen) notice(seen); })]);
        if (t.piece === 'futon') rows.unshift(['Rest', near(() => restOn(t))]);
        if (t.whose === 'mine' && STORE_PIECES.includes(t.piece)) rows.unshift(['Open your store', near(() => who.openStore()), 'main']);   // (what one keeps at home: character.js showStore)
        exhibitActions(t, rows, near);
        if (t.whose === 'mine' && t.piece !== 'cabinet') {   // one's own house: furnished as one likes (furnish.js)
            rows.push(['Turn it', () => turnPiece(t)]);
            rows.push(['Move it', () => bagPiece(t, (p) => { startPlacing('f.' + p[0]); if (placingNow) { placingNow.yaw = p[3]; placingNow.setting = p[4]; } })]);
            rows.push([TROPHY_BY_KIND.has(t.piece) ? 'Return to collection' : 'Put it in your bag', () => bagPiece(t)]);
        }
        look(looks.lookAtFurniture(t.piece, t.whose));
    }
    if (t.kind === 'person') rows.push(['Give something', () => who.giveTo({ id: t.owner, name: t.name })]);
    if (t.kind === 'person' && companyShown) { const o = keep.others().find(p => 'person.' + p.peer === t.key); if (o) rows.push(['Go somewhere together', () => companyShown.together(o.token, t.name), 'main']); }
    if (t.kind === 'person') { const hold = reg?.people().get(t.owner)?.data.hold; look(looks.lookAtPerson(t.name, typeof hold === 'string' && THINGS[hold] ? THINGS[hold].name : null)); }
    if (t.kind === 'bench') look(looks.lookAtBench());
    if (t.kind === 'piece') look(looks.lookAtPiece(THINGS[t.piece[0]].name, THINGS[t.piece[0]].note, t.own));
    if (t.kind === 'puzzle') { for (const [label, run] of t.rows) rows.push([label, () => { if (Math.hypot(me.at[0] - t.at[0], me.at[2] - t.at[2]) <= t.r + 1.3) run(); else { walkHere(); me.then = { run }; } }]); look(t.look); }
    if (t.kind === 'board') rows.push(['Read it', () => notice(`TODAY’S FERRY: cancelled. ${ferryOf()} Tomorrow looks very good!${resident(reg?.people().get(reg.me)?.name || 'you')}`)]);
    if (t.kind === 'bench') rows.push(['Sit', () => { const found = benches.near(t.seat.spots[0][0], t.seat.spots[0][1], 1.2); if (!found) return; if (Math.hypot(found.spot[0] - me.at[0], found.spot[1] - me.at[2]) < REACH) sitOn(found); else { me.doing = null; me.then = null; me.seatGoal = found; head(found.spot); } }]);
    if (t.kind === 'piece' && t.piece[0] === 'firering') {
        const near = (fn) => () => { if (Math.hypot(me.at[0] - t.piece[1], me.at[2] - t.piece[2]) < NEAR_PIECE) fn(); else { notice('Go to it first.'); walkHere(); } };
        if (fireUntil(t.piece) > Date.now()) rows.push(['Make camp', near(() => campAt(t))]);
        else rows.push(['Light the fire', near(() => lightFire(t))]);
    }
    if (t.kind === 'piece' && t.piece[0] === 'trap' && t.own) rows.push(['Check the trap', () => { if (Math.hypot(me.at[0] - t.piece[1], me.at[2] - t.piece[2]) < NEAR_PIECE) checkTrap(t.piece); else { walkHere(); me.then = { run: () => checkTrap(t.piece) }; } }, 'main']);
    if (t.kind === 'piece' && t.piece[0] === 'tent' && t.own) rows.push(['Sleep in the tent', () => { if (Math.hypot(me.at[0] - t.piece[1], me.at[2] - t.piece[2]) < NEAR_PIECE + 1) sleepInTent(t.piece); else { walkHere(); me.then = { run: () => sleepInTent(t.piece) }; } }, 'main']);
    if (t.kind === 'piece') {
        if (GROWS[t.piece[0]]) rows.push(['Use', () => { if (Math.hypot(me.at[0] - t.piece[1], me.at[2] - t.piece[2]) < NEAR_PIECE) who.gather({ id: placing.spotOf(t.piece), kind: t.piece[0] }); else { walkHere(); me.then = { piece: t.piece }; } }]);
        if (t.own) rows.push(['Take back', () => takeUp(t.piece), 'danger']);
    }
    if (t.kind === 'hollow') rows.push(['Attack', () => { if (Math.hypot(me.at[0] - t.at[0], me.at[2] - t.at[2]) > 70) { notice('Too far off to start anything.'); return; } hollowsMet([t.key]); }]);
    rows.push(['Walk here', walkHere, 'dim']);
    return { name: t.name, rows };
}
// The list of it (the right button, a long press): the first of it — what a click does — marked.
function openMenu(t, e) {
    const { name, rows } = rowsFor(t), main = primaryOf(rows);
    if (me?.perch) rows.unshift(...perchRows().map(r => [r[0], r[1]]));   // (up a tower: down first — but a click on the thing does the thing)
    showMenu(name, rows.map(r => (r === main ? [r[0], r[1], 'main'] : r)), e, t);
}
// What a click on it does: the row marked so (a tree with an axe in hand: fell it) — or the first that is not only a look.
const primaryOf = (rows) => rows.find(r => r[2] === 'main') ?? rows.find(r => r[0] !== 'Look' && r[2] !== 'dim' && r[0] !== 'Walk here') ?? rows.find(r => r[0] === 'Look') ?? null;
function doPrimary(t) { const main = primaryOf(rowsFor(t).rows); if (main && me) { main[1](); draw(); } }
// A list of things to do, where the pointer is: [[label, run, class?], …].
function showMenu(name, rows, e, t = null) {
    actMenu.replaceChildren();
    const title = document.createElement('div'); title.className = 'act-title'; title.textContent = name; actMenu.append(title);
    let parted = false;
    for (const item of rows) {
        if (item?.row) {   // a row of small ones: Walk · Run · Jump
            const line = document.createElement('div'); line.className = 'act-row';
            for (const [label, run, cls, , tip] of item.row) {
                const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (cls) b.className = cls; if (tip) b.dataset.tooltip = tip;
                b.addEventListener('click', (ev) => { ev.stopPropagation(); actMenu.style.display = 'none'; light(null); if (first) canvas.requestPointerLock?.(); if (me) run(); draw(); });
                line.append(b);
            }
            actMenu.append(line);
            continue;
        }
        const [label, run, cls, hover] = item;
        if (cls === 'danger' && !parted) { parted = true; const sep = document.createElement('div'); sep.className = 'act-sep'; actMenu.append(sep); }   // (what cannot be undone: apart, at the bottom)
        const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (cls) b.className = cls;
        if (cls === 'danger') {   // asked twice: the first click only asks
            b.addEventListener('click', (ev) => { if (b.dataset.sure) return; ev.stopImmediatePropagation(); b.dataset.sure = '1'; b.textContent = `${label} — click again to be sure`; }, true);
        }
        if (hover) { b.addEventListener('pointerenter', () => hover(true)); b.addEventListener('pointerleave', () => hover(false)); b.addEventListener('focus', () => hover(true)); b.addEventListener('blur', () => hover(false)); }   // (what it would do, shown while it is pointed at)
        if (cls === 'main') b.append(Object.assign(document.createElement('span'), { className: 'act-click', textContent: 'click' }));
        b.addEventListener('click', (ev) => { ev.stopPropagation(); actMenu.style.display = 'none'; light(null); if (first) canvas.requestPointerLock?.(); if (me) run(); draw(); });
        actMenu.append(b);
    }
    const box = canvas.getBoundingClientRect();
    actMenu.style.display = 'flex';
    const x = Math.min(e.clientX - box.left + 8, box.width - actMenu.offsetWidth - 8), y = Math.min(e.clientY - box.top + 8, box.height - actMenu.offsetHeight - 8);
    actMenu.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`;
    if (t) light(t);
    hoverName.style.display = 'none';   // (the menu says its name)
}
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen()) { closeMenu(); e.stopImmediatePropagation(); } }, true);
// From above, a click that was not a drag: one goes there. Through one's own eyes, a click takes the mouse to look with.
// Clicked twice — the second soon after the first, and near it — one runs there (as with Shift held).
let downAt = null, lastClick = null;
// The buttons with a gun ready, through one's own eyes: the right looks along the sights while it is held, the left is
// the trigger. A button pressed while another is held comes as a move, not as a press (as City reads them: its
// mouseButtons) — so what is down is read off every word of the pointer, and a shot can be fired along the sights.
let buttonsDown = 0;
function gunButtons(e) {
    const buttons = e.buttons ?? 0, fresh = buttons & ~buttonsDown;
    buttonsDown = buttons;
    if (!(buttons & 2)) sightsOn = false;
    if (!me || !first || !locked() || menuOpen() || fight?.on() || placingNow || !canShoot(readyIs)) return;
    if (fresh & 2) sightsOn = true;
    if (fresh & 1) {   // the trigger — at what the middle of the view is on, unless that is someone or something to speak to or use
        const t = sightsOn ? null : pickAt(middle());
        if (!t || t.kind === 'hollow') { downAt = null; fireShot(); }
    }
}
canvas.addEventListener('pointerdown', (e) => {
    downAt = e.button === 0 ? [e.clientX, e.clientY] : null;
    gunButtons(e);
    if (e.button === 2 && first) e.preventDefault();
});
canvas.addEventListener('pointermove', gunButtons);
addEventListener('pointerup', gunButtons);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
// The quick menu (Mikko 30.11.2026: "oikeasta napista pitäisi tulla joku quick menu"): the right button let go where
// it went down (a drag with it moves the view), or a finger held still — everything that can be done with what is
// there: with a thing, its list; with the ground, walking, running, jumping there.
{
    let rightAt = null, holdTimer = 0, heldAt = null;
    canvas.addEventListener('pointerdown', (e) => {
        if (e.button === 2) { rightAt = [e.clientX, e.clientY]; if (first && !canShoot(readyIs)) { quickMenu(middle(), true); rightAt = null; } }
        if (e.pointerType === 'touch' && e.isPrimary) { heldAt = [e.clientX, e.clientY]; clearTimeout(holdTimer); holdTimer = setTimeout(() => { if (heldAt) { downAt = null; quickMenu({ clientX: heldAt[0], clientY: heldAt[1] }); heldAt = null; } }, 550); }
    });
    canvas.addEventListener('pointermove', (e) => { if (heldAt && Math.hypot(e.clientX - heldAt[0], e.clientY - heldAt[1]) > 10) { heldAt = null; clearTimeout(holdTimer); } });
    addEventListener('pointerup', (e) => {
        heldAt = null; clearTimeout(holdTimer);
        if (e.button !== 2 || !rightAt) return;
        const still = Math.hypot(e.clientX - rightAt[0], e.clientY - rightAt[1]) < 6; rightAt = null;
        if (still && e.target === canvas) quickMenu(e);
    });
}
function quickMenu(e, fromEyes = false) {
    if (buildNow) { if (!roadEdit) buildRight(fromEyes ? middle() : e); return; }   // (building: the right button is the tool's — a road's bends take it themselves)
    if (heavyNow) { if (!heavy.alt(heavyNow)) putHeavyAway(); bar.fresh(); return; }   // (the right button: the heavy one's own — the mortar taken up — or put away)
    if (!me || fight?.on() || builder.mode() || placingNow || who.showing() || roadEdit) return;
    if (fromEyes) document.exitPointerLock?.();
    const t = pickAt(e);
    if (tale() && (!t || t.kind === 'story')) { tale().click(t, true); return; }   // (an adventure: the right button looks)
    if (homeTold?.click(t)) return;
    if (t && home?.click(t, e, true)) return;   // (by verbs: the right button looks)
    if (t) { openMenu(t, e); return; }
    const to = groundAt(e), rows = me.perch ? perchRows() : [], hop = builtPointAt() ?? to;   // (a jump: onto a block's top, if that is what is pointed at)
    if (to && !me.perch) {
        // (Mikko 1.12.2026: "koko rakenne pitäisi miettiä hyväksi"): the ways of going there in one row — the road and the
        // homestead are the build editor's now (Build: Road, Land), and home is H
        const why = showAim(hop);
        rows.push({ row: [['Walk', () => { me.doing = null; me.then = null; me.seatGoal = null; if (!(hop !== to && walkOnTop(hop))) head(to); }], ['Run', () => { me.doing = null; me.then = null; me.seatGoal = null; if (!(hop !== to && walkOnTop(hop, { hurry: true }))) head(to, { hurry: true }); }],
            why ? ['Jump', () => notice(why), 'dim', null, why] : ['Jump', () => leapTo(hop)]] });
    }
    if (to && !vaultIn && !me.perch) {   // a free plot in the village: one's house built on it — or moved to it
        const plot = plots.find(p => { const o = p.outline; let is = false; for (let i = 0, j = o.length - 1; i < o.length; j = i++) if ((o[i][1] > to[1]) !== (o[j][1] > to[1]) && to[0] < o[i][0] + ((to[1] - o[i][1]) / (o[j][1] - o[i][1])) * (o[j][0] - o[i][0])) is = !is; return is; });
        if (plot && builder.free().includes(plot.id) && !builder.mode()) rows.unshift([builder.mine() ? 'Move your house to this plot' : 'Build your house on this plot', () => buildOnPlot(plot), 'main']);
    }
    if (ISLE && to && !vaultIn && !me.perch && !builder.stead() && !away()) {   // the island: no house yet — one's house, on this very ground
        const why = !reg?.me ? 'Sign in to Kuukan to build here.' : whyNotClaim([Math.round(to[0]), Math.round(to[1])], { ...claimWorld(), owner: reg.me }, myClaim()?.size ?? CLAIM.size);
        rows.unshift(why ? [`Build a house here — ${why.replace(/\.$/, '').toLowerCase()}`, () => notice(why), 'dim'] : ['Build a house here', () => { if (first) setFirst(false); siteHere(to); }, 'main']);
    }
    // (no Go home here: pressed by mistake too often — Mikko 1.12.2026. It is H, and the dock's Home)
    if (rows.length) showMenu(to ? 'Here' : 'There', rows, e);
}
// HOME, AT ONCE (Mikko 30.11.2026: "pitää kyllä olla pikapaluu omaan kotiin"): a moment's dark, and one is at one's own
// door — the house in the village, or the one on the homestead (of two: which, asked). Not out of a fight, nor up out
// of a vault: one climbs out first.
let goingHome = false;
async function goHome(which = null, e = null) {
    if (!me || goingHome) { if (!me) notice('Drop in first.'); return; }
    if (away()) { rowTo(isle.LANDS[0]); return; }
    if (fight?.on()) { notice('Not now: not in the middle of this.'); return; }
    if (vaultIn) { notice('Climb out first. Home is up there.'); return; }
    const mine = homes.filter(h => mineWhich(h));
    if (!mine.length) { chooseHouse(); return; }   // (no home yet: where one could have one — Mikko 1.12.2026)
    const kinds = [...new Set(mine.map(h => mineWhich(h)))];
    if (!which && kinds.length > 1) { showMenu('Go home', [['The house in the village', () => goHome('house')], ['The house on the homestead', () => goHome('homestead')]], e ?? { clientX: innerWidth / 2 - 90, clientY: innerHeight / 2 - 60 }); return; }
    const h = mine.find(o => mineWhich(o) === (which ?? kinds[0])), d = h.plan.doors[0], to = d.outAt;
    goingHome = true;
    if (carried) putBodyDown();
    if (me.perch) climbDown();
    blackout.classList.add('on');
    await waitFor(0.7);
    me.at = [to[0], groundY(to[0], to[1]), to[1]]; me.vy = 0; me.on = 'ground'; me.goal = null; me.route = null; me.then = null; me.seatGoal = null; me.doing = null; me.leap = null;
    me.yaw = Math.atan2(-d.out[0], -d.out[1]);   // (facing the door)
    ringAt(null); showRoute();
    { const off = controls.object.position.clone().sub(controls.target), flat = Math.hypot(off.x, off.z) || 8;   // (the view: from out in front of the door, as far off as it was)
      controls.target.set(me.at[0], me.at[1] + 0.8, me.at[2]); controls.object.position.set(me.at[0] + d.out[0] * flat, me.at[1] + 0.8 + Math.max(3, off.y), me.at[2] + d.out[1] * flat); controls.update(); }
    await waitFor(0.25);
    blackout.classList.remove('on');
    goingHome = false;
    notice(!ISLE && (which === 'homestead' || (!which && kinds[0] === 'homestead')) ? 'Home: the homestead.' : 'Home.');
    draw();
}
canvas.addEventListener('pointerup', (e) => {
    if (!me || !downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6 || builder.mode()) return;   // (a house being drawn: the clicks are its)
    if (fight?.on()) { if (menuOpen()) { closeMenu(); return; } fight.click(e, foeAt(e), groundAt(e)); return; }   // (in a fight: the clicks are its)
    if (first) {
        if (menuOpen()) { closeMenu(); canvas.requestPointerLock?.(); return; }
        if (!locked()) { canvas.requestPointerLock?.(); return; }   // (the first click takes the mouse to look with)
        if (carried) { const d = eye.getWorldDirection(new THREE.Vector3()); throwBody([d.x, d.y, d.z]); return; }
        const c = middle();
        if (heavyNow) return;   // (the button is the heavy one's: pressed and let go — heavyplay.js)
        if (buildNow) { buildClick(c); return; }
        if (fishingNow) { fishClick(groundAt(c)); return; }
        if (placingNow) { aimPlacing(groundAt(c)); putDown(); return; }
        const t = pickAt(c);
        if (tale()?.click(t)) return;
        if (t) doPrimary(t);   // (the right button, or a long press: all of it — quickMenu)
        return;
    }
    if (carried) { const to = groundAt(e); if (to) { const dx = to[0] - me.at[0], dz = to[1] - me.at[2], d = Math.hypot(dx, dz) || 1; throwBody([dx / d * 0.85, 0.35, dz / d * 0.85]); } return; }   // carried: thrown that way
    if (heavyNow && !menuOpen()) return;   // one of the heavy ones ready: the button is its (heavyplay.js press)
    if (buildNow && !menuOpen()) { buildClick(e); return; }   // building: the click is the tool's
    if (fishingNow && !menuOpen()) { fishClick(groundAt(e)); return; }   // a rod in hand: the click casts, strikes, or reels in
    if (placingNow) { aimPlacing(groundAt(e)); putDown(); return; }   // a piece in hand: the click sets it down
    if (roadEdit && !menuOpen()) { roadEditClick(groundAt(e)); return; }
    if (roadDraft && !menuOpen()) { const to = groundAt(e); if (to) bendRoad(to); return; }   // a road being laid: a bend where one clicks
    if (menuOpen()) { closeMenu(); return; }
    const target = pickAt(e);
    if (tale()?.click(target)) return;
    if (homeTold?.click(target)) { draw(); return; }
    if (home?.click(target, e)) { draw(); return; }
    if (target) { doPrimary(target); return; }   // a click does the first thing (Mikko 30.11.2026: vasen klikkaus = pääteko); the right button lists the rest
    const to = groundAt(e);
    const now = performance.now(), twice = !!lastClick && now - lastClick.when < 400 && Math.hypot(e.clientX - lastClick.x, e.clientY - lastClick.y) < 30;
    lastClick = { when: now, x: e.clientX, y: e.clientY };
    if (to) {
        const seat = benches.near(to[0], to[1], 1.1);   // a bench clicked: one goes and sits on it
        me.doing = null; me.then = null; me.seatGoal = seat;
        const top = seat ? null : builtPointAt();   // (on top of what is built, and one is up there too: along its tops)
        if (!(top && walkOnTop(top, { hurry: e.shiftKey || twice }))) head(seat ? seat.spot : to, { hurry: e.shiftKey || twice });
    }
});
document.addEventListener('mousemove', (e) => {
    if (!me || !first || document.pointerLockElement !== canvas) return;
    const k = 0.0023 * eye.fov / EYE_FOV;   // (along the sights, the view narrowed: the mouse turns one as much less)
    me.look.yaw -= e.movementX * k;
    me.look.pitch = Math.max(-1.45, Math.min(1.45, me.look.pitch - e.movementY * k));
});
const DOCK_KEYS = { g: 'gestures' };   // (the rest: the book's — toggleBook, openPage)   // the bar's kinds (dock.js)
const KEYS = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'shift']);
const sayNow = () => { document.body.classList.add('saying'); sayInput.focus(); };
sayInput.addEventListener('blur', () => document.body.classList.remove('saying'));
sayInput.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') { there.say(sayInput.value); sayInput.value = ''; sayInput.blur(); draw(); }
    else if (e.key === 'Escape') { sayInput.value = ''; sayInput.blur(); }
});
addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement) return;   // written into a field: its own
    const k = e.key.toLowerCase();
    if (fight?.on()) { if (fight.key(k)) e.preventDefault(); return; }   // (in a fight: Space ends one's turn, and one does not walk)
    if (tale()?.key(k)) { e.preventDefault(); return; }
    if (homeTold?.key(k)) { e.preventDefault(); return; }
    if (home?.key(k)) { e.preventDefault(); return; }
    if (buildNow && k === 'enter' && (roadDraft || roadEdit)) { if (roadDraft) finishRoad(); else finishEdit(true); return; }
    if (me && k === 'enter') { if (document.pointerLockElement === canvas) document.exitPointerLock(); held.clear(); sayNow(); e.preventDefault(); return; }
    if (k === 'escape' && map?.close()) return;   // the map first
    if (k === 'escape' && bar.close()) return;   // an open tray first
    if (me && k === 'm' && !e.repeat) { if (document.pointerLockElement === canvas) document.exitPointerLock(); if (bookOpenTab() === 'map') closeBook(); else openPage('map'); return; }
    if (placingNow && k === 'escape') { stopPlacing(); return; }
    if (placingNow && k === 'r' && !e.repeat) { placingNow.q = (placingNow.q + 1) % 8; aimPlacing(placingNow.aimed); return; }
    if (k === 'escape' && buildNow) { stopBuilding(); return; }
    if (buildNow && /^[1-5]$/.test(k) && !e.repeat) { setTool(TOOLS[Number(k) - 1][0]); return; }
    if (buildNow && k === 'q' && !e.repeat && buildNow.tool === 'blocks') { buildHalf(); return; }
    if (buildNow && k === 'r' && !e.repeat && buildNow.tool === 'blocks') { buildNow.axis = (buildNow.axis + 1) % 3; buildAim(); bar.fresh(); return; }
    if (k === 'escape' && fishingNow) { stopFishing(); bar.fresh(); return; }
    if (k === 'escape' && roadEdit) { finishEdit(false); return; }
    if (k === 'escape') { if (builder.mode()) builder.cancel(); else if (document.pointerLockElement !== canvas && !heavyNow) startMenu.open('pause'); return; }   // (with the mouse taken, Escape gives it back first; with nothing else to put away, the menu)
    if (me && k === 'v' && !e.repeat && !buildNow) { setFirst(!first); return; }
    if (me && k === 'f' && !e.repeat && !first) { me.framing = true; return; }   // the view brought back to oneself
    if (me && !e.repeat && bar.open() === 'gestures' && ACTS.some(a => a.key === k)) { bar.close(); act(ACTS.find(a => a.key === k).id); return; }   // (the gestures' tray open: its numbers are its own)
    if (me && !e.repeat && /^[0-9]$/.test(k) && !builder.mode() && !who.showing()) { useSlot((Number(k) + 9) % 10); return; }   // 1–0: the hotbar
    if (me && !e.repeat && k === 'tab') { e.preventDefault(); toggleBook(); return; }
    if (me && !e.repeat && (k === 'q' || k === 'e') && bookOpenTab() && !buildNow) { pageBook(k === 'e' ? 1 : -1); return; }
    if (me && !e.repeat && !builder.mode() && (k === 'b' || k === 'i' || k === 'j')) { const want = k === 'j' ? 'journal' : 'bag'; if (bookOpenTab() === want) closeBook(); else openPage(want); return; }
    if (me && !e.repeat && k === 'h' && !who.showing()) { goHome(); return; }
    if (me && !e.repeat && k === 'n' && !who.showing()) { if (buildNow) stopBuilding(); else { closeBook(); startBuilding(); } return; }
    if (me && !e.repeat && !builder.mode() && DOCK_KEYS[k] && (!who.showing() || who.showing() === 'sheet' && DOCK_KEYS[k] === 'bag')) { if (document.pointerLockElement === canvas) document.exitPointerLock(); bar.toggle(DOCK_KEYS[k]); return; }   // (the mouse given back: the tray is clicked in)
    if (me && KEYS.has(k)) { (buildNow ? buildHeld : held).add(k); e.preventDefault(); }   // (building: they move the view, not oneself)
});
addEventListener('keyup', (e) => { held.delete(e.key.toLowerCase()); buildHeld.delete(e.key.toLowerCase()); });
addEventListener('blur', () => held.clear());

// Kept off the walls of the ground — a bank cut square, the wall of a pit or of a tunnel: the land stops a walker at
// the wall itself (core/walk.js: a point), and an eye there looks through it. A wall: ground at the height of one's
// middle a hand's breadth away (a slope one can walk up is never that steep).
const OFF = 0.3;
function offWalls(at) {
    let [x, y, z] = at;
    if (!land.has(x, z)) return at;   // (only where the world has been made a piece of the land: its banks and pits)
    const wall = (px, pz) => (Math.floor(px) !== Math.floor(x) || Math.floor(pz) !== Math.floor(z)) && inGround(px, y + 0.95, pz);
    const east = wall(x + OFF, z), west = wall(x - OFF, z);
    if (east && !west) x = Math.floor(x + OFF) - OFF; else if (west && !east) x = Math.floor(x) + OFF;
    const south = wall(x, z + OFF), north = wall(x, z - OFF);
    if (south && !north) z = Math.floor(z + OFF) - OFF; else if (north && !south) z = Math.floor(z) + OFF;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {   // the corner of a wall, come at aslant: off it the shorter way
        const px = x + sx * OFF * 0.72, pz = z + sz * OFF * 0.72;
        if (Math.floor(px) === Math.floor(x) || Math.floor(pz) === Math.floor(z) || !inGround(px, y + 0.95, pz)) continue;
        const inX = sx > 0 ? px - Math.floor(px) : Math.floor(x) - px, inZ = sz > 0 ? pz - Math.floor(pz) : Math.floor(z) - pz;
        if (inX < inZ) x -= sx * inX; else z -= sz * inZ;
    }
    return x === at[0] && z === at[2] ? at : [x, y, z];
}
// One frame of walking: the keys go the way the view looks — or one goes on to where one clicked —, the body goes
// where the village lets it, and the view goes with it.
function walkOn(seconds) {
    const on = (...keys) => keys.some(k => held.has(k)) ? 1 : 0;
    const go = on('w', 'arrowup') - on('s', 'arrowdown');
    let right, fx, fz, fast = held.has('shift');
    if (first) {
        me.look.yaw -= (on('arrowright') - on('arrowleft')) * TURN * seconds;
        right = on('d') - on('a'); fx = -Math.sin(me.look.yaw); fz = -Math.cos(me.look.yaw);
    } else {
        above.getWorldDirection(ahead);
        const flat = Math.hypot(ahead.x, ahead.z) || 1;
        right = on('d', 'arrowright') - on('a', 'arrowleft'); fx = ahead.x / flat; fz = ahead.z / flat;
    }
    let dx = fx * go - fz * right, dz = fz * go + fx * right;
    if (dx || dz || held.has(' ')) me.doing = null;   // moving ends whatever was being done
    if (dx || dz) { me.seatGoal = null; me.then = null; if (me.goal) { me.goal = null; me.route = null; ringAt(null); showRoute(); } }
    else if (me.goal) {   // on towards where one clicked, a bend of the way at a time: there, or given up on when something is in the way for a while
        dx = me.goal[0] - me.at[0]; dz = me.goal[1] - me.at[2]; fast = me.hurry;
        if (me.route?.length > 1 && (Math.hypot(dx, dz) < 0.15 || (Math.hypot(dx, dz) < 0.6 && !me.onTop && clearTo([me.at[0], me.at[2]], me.route[1])))) { me.route.shift(); me.goal = me.route[0]; me.stuck = 0; dx = me.goal[0] - me.at[0]; dz = me.goal[1] - me.at[2]; }
        else if ((Math.hypot(dx, dz) < 0.25 && !(me.route?.length > 1)) || me.stuck > 0.7) { me.route = null; showRoute(); const seat = me.seatGoal, then = me.then; me.goal = null; me.seatGoal = null; me.then = null; dx = dz = 0; ringAt(null); if (then?.run) then.run(); else if (then?.place) { const l = landmarks.find(x => x.id === then.place); if (l && Math.hypot(me.at[0] - l.door[0], me.at[2] - l.door[1]) <= NEAR_PLACE) who.visit(l.id); } else if (then?.folk) { const at = folk.at(then.folk); if (at) talkTo(folk.all().find(b => b.npc.id === then.folk).npc, [...at]); } else if (then?.piece) { if (Math.hypot(then.piece[1] - me.at[0], then.piece[2] - me.at[2]) < NEAR_PIECE + 0.6) who.gather({ id: placing.spotOf(then.piece), kind: then.piece[0] }); } else if (then && Math.hypot(then.at[0] - me.at[0], then.at[1] - me.at[2]) < REACH_WILD) who.gather(then); if (seat && Math.hypot(seat.spot[0] - me.at[0], seat.spot[1] - me.at[2]) < REACH) sitOn(seat); }
    }
    const laden = ladenNow(), far = Math.hypot(dx, dz), speed = far ? (fast && laden >= 1 ? RUN : PACE * laden) : 0, was = me.on, from = me.at;   // (heavy-laden: slower, and no running — sheet.js CARRY)
    if (far) { const step = Math.min(speed * seconds, me.goal ? far : Infinity); dx *= step / far; dz *= step / far; }
    let hop = false;
    { const s = Math.hypot(dx, dz); me.wish = far && s > 1e-6 ? [dx / s, dz / s] : null; }   // (which way one is trying to go: a block in a vault is pushed that way)
    if (far && me.on === 'ground' && !vaultIn) { const step = Math.hypot(dx, dz) || 1, ax = me.at[0] + dx / step * 0.55, az = me.at[2] + dz / step * 0.55, room = land.roomAt(me.at[0], me.at[2], me.at[1] + 0.05), rise = room ? Math.max(...land.cavesAt(ax, az).map(c => c[0] - me.at[1]).filter(r => r < 1.05), -9) : groundY(ax, az) - me.at[1]; if (rise > 0.6 && rise < 1.05 && (!room || room.ceil - me.at[1] >= rise + TALL)) { hop = true; me.jumped = false; } }
    if (me.perch && far && !me.leap) climbDown();   // (to walk off a tower is to climb down it first)
    const body = me.leap ? leapBody(seconds) : me.perch ? { at: [...me.perch.at], vy: 0, on: 'ground', held: false, strength: me.strength } : walk.move({ at: me.at, vy: me.vy, on: me.on, held: me.jumped, strength: me.strength }, dx, dz, seconds, { jump: (held.has(' ') && !trialNow()?.still?.()) || hop, fast });
    if (trialNow()?.keep) body.at = trialNow().keep(from, body.at, seconds);   // (carrying something with somebody)
    Object.assign(me, { at: body.at, vy: body.vy, on: body.on, jumped: hop ? false : body.held, strength: body.strength });
    if (!vaultIn) { const E = edgeWalk(); me.at = [Math.max(E[0], Math.min(E[2], me.at[0])), me.at[1], Math.max(E[1], Math.min(E[3], me.at[2]))]; }   // (so far out into the country, and no further)
    if (!vaultIn) me.at = offWalls(me.at);
    if (vaultIn) { const f = vaultFloor(me.at[0], me.at[2]); if (f < 2 && me.at[1] < f) { me.at = [me.at[0], f, me.at[2]]; me.vy = 0; me.on = 'ground'; } }
    else {
        const floor = groundY(me.at[0], me.at[2]), room = me.at[1] < floor ? land.roomAt(me.at[0], me.at[2], me.at[1] + 0.05) : null;
        if (room) { if (me.at[1] + TALL > room.ceil) { me.at = [me.at[0], Math.max(room.floor, room.ceil - TALL), me.at[2]]; if (me.vy > 0) me.vy = 0; } }   // in a hollow of the ground: its roof is not gone through
        else if (me.at[1] < floor) { me.at = [me.at[0], floor, me.at[2]]; me.vy = 0; me.on = 'ground'; }   // (a block set down where one stood: one stands on it)
    }
    if (me.goal) me.stuck = Math.hypot(me.at[0] - from[0], me.at[2] - from[2]) < speed * seconds * 0.25 ? me.stuck + seconds : 0;
    if (first) me.yaw = me.look.yaw;
    if (me.doing?.until && performance.now() > me.doing.until) me.doing = null;
    if (me.doing?.spot) { me.at = [me.doing.spot[0], me.at[1], me.doing.spot[1]]; me.yaw = me.doing.yaw; }   // seated: where the seat is, looking the way it looks
    else if (far) { let turn = Math.atan2(-dx, -dz) - me.yaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); me.yaw += turn * Math.min(1, seconds * 12); }
    const p = me.person;
    p.root.position.set(me.at[0], me.at[1], me.at[2]);
    p.root.rotation.y = me.yaw;
    if (was === 'ground' && me.on === 'air' && me.vy > 0) p.once('Jump');
    if (was === 'air' && me.on === 'ground') { p.once('Land'); heard.cue('jump_land'); }
    me.move = me.leap ? (me.leap.segs[me.leap.i]?.clip ?? (me.on === 'ground' ? 'Walk' : 'Fall')) : me.on === 'ground' ? (speed && !me.perch ? (fast ? 'Run' : 'Walk') : me.doing?.clip ?? 'Idle') : 'Fall'; me.speed = me.perch ? 0 : speed;
    const aiming = performance.now() < (me.aimUntil ?? 0);
    p.move(me.move, { speed, aiming, rate: me.doing && me.doing.clip === me.move ? me.doing.rate ?? 1 : 1 });
    {   // what is in the hand: seen by the others on the figure, by oneself before one's eyes
        const t = performance.now();
        if (t - readyAsked > 400) { readyAsked = t; readyIs = who.held(); }
        if (fight?.on()) { const w = fight.inHand(); readyIs = w === 'fists' ? null : w; }   // (in a fight: what one fights with is seen in the hand)
        reach.frame(seconds, me.at, readyIs && WEAPONS[readyIs] && !vaultIn && !fight?.on() && !builder.mode() ? farOf(readyIs) : null);
        me.hand = inHandOf({ placing: placingNow?.id ?? null, doing: me.doing, aiming, ready: readyIs, cave: !!land.roomAt(me.at[0], me.at[2], me.at[1] + 0.05), torch: caveTorch });
        if (!first || !canShoot(readyIs) || fight?.on()) sightsOn = false;
        hand.sights(sightsOn);
        if (sightsOn) me.aimUntil = Math.max(me.aimUntil ?? 0, t + 250);   // (seen by the others too: the arms up)
        p.hold(me.hand, aiming ? 'Aim' : me.move);
        hand.show(first ? me.hand : null);
        {
            const s = first ? hand.sighted() : 0, fov = EYE_FOV + ((SIGHTS[readyIs]?.fov ?? EYE_FOV) - EYE_FOV) * s * s * (3 - 2 * s);
            if (Math.abs(fov - eye.fov) > 0.01) { eye.fov = fov; eye.updateProjectionMatrix(); }
            document.body.classList.toggle('sighted', s > 0.6);
            scoped = s > 0.85 && !!SIGHTS[readyIs]?.scope; document.body.classList.toggle('scoped', scoped);
        }
        const key = Math.max(me.doing?.until && !me.doing.spot ? me.doing.until : 0, me.aimUntil ?? 0);
        if (key > handKey) { if (aiming && isGun(me.hand)) hand.kick(); else hand.swing(me.doing?.hit); }
        handKey = key;
        if (first) hand.update(seconds, { moving: me.on === 'ground' ? speed / PACE : 0, camera: eye, lights: { hemi, sun }, dim: land.roomAt(me.at[0], me.at[2], me.at[1] + 0.05) ? 0.3 : 1 });
    }
    p.update(seconds);
    if (first) {
        eye.position.set(me.at[0], me.at[1] + EYE, me.at[2]);
        eye.rotation.set(me.look.pitch, me.look.yaw, 0, 'YXZ');
        return;
    }
    if (me.cine || builder.mode()) return;   // (a talk: the view is where the talk put it; a house being drawn: where the builder put it)
    // The view from above is not tied to the body: it is where one leaves it. Only just come (dropped in) or asked
    // for (F) does it glide to where one is — in towards it the first time — and then it lets go: when it is there and
    // one stands on the ground, or as soon as it is taken by hand.
    if (looking) { me.framing = false; me.near = false; }
    if (!me.framing) return;
    const follow = Math.min(1, seconds * 5), tx = me.at[0] - controls.target.x, ty = me.at[1] + 1 - controls.target.y, tz = me.at[2] - controls.target.z;
    controls.target.x += tx * follow; controls.target.y += ty * follow; controls.target.z += tz * follow;
    above.position.x += tx * follow; above.position.y += ty * follow; above.position.z += tz * follow;
    if (!me.near && me.on === 'ground' && Math.hypot(tx, ty, tz) < (speed ? 0.8 : 0.03)) me.framing = false;   // (on the move: as soon as it has caught up — it does not walk along)
    if (me.near) {
        const far = above.position.distanceTo(controls.target);
        if (far <= NEAR + 0.2) me.near = false;
        else above.position.sub(controls.target).multiplyScalar(1 + (NEAR / far - 1) * Math.min(1, seconds * 3)).add(controls.target);
    }
    controls.update();
}

// The house one is in, or at the door of: its door stands open and its inside is drawn (homeview.js) — and in it, seen
// from above, it is looked into: its roof and the walls before the eye are not drawn (stuff.js). The cut comes down
// over the house as one goes in, and goes back up as one leaves.
// Going through a house (rummage.js): the cupboards of a house that is nobody's can be searched — another's are left
// shut, and one's own one knows. A small glint stands over each one has yet to go through.
const STORE_PIECES = ['tansu', 'shelf', 'crates', 'racks', 'shoes', 'counter'];   // what one keeps things in, at home
const MORE_NAMES = { lamp: 'A lantern', plant: 'A plant', rug: 'A rug' };   // (what stands in a house and is only looked at: rummage.js names the rest)
const whoseHome = (home) => { const s = builder.standing().find(b => b.id === home.id); return s ? (s.own ? 'mine' : s.name || 'someone') : null; };
async function searchAt(t) {
    if (!me) return;
    if (Math.hypot(me.at[0] - t.at[0], me.at[2] - t.at[2]) > t.r + 1.6) { notice('You cannot get to it from here.'); return; }
    if (t.whose) { notice(t.whose === 'mine' ? 'Your own. You know what is in it: nothing you did not put there.' : `This is ${t.whose}’s house. You leave it shut.`); return; }
    me.doing = { clip: 'Gather', until: performance.now() + 1300 };
    me.yaw = Math.atan2(me.at[0] - t.at[0], me.at[2] - t.at[2]);
    heard.cue('chest_open');
    const got = await who.rummage(t.plan, t.i);
    if (got) notice(got.says);
    showGlints(true); bar.fresh(); draw();
}
async function forceAt(t, tool) {
    if (!me) return;
    me.doing = { clip: 'Craft', until: performance.now() + 1600 };
    me.yaw = Math.atan2(me.at[0] - t.at[0], me.at[2] - t.at[2]);
    const got = await who.forceOpen(t.plan, tool);
    if (got) notice(got.says);
    showGlints(true); bar.fresh(); draw();
}
// (the test weapons in one's own cupboards: the old village's only — Mikko 27.12.2026 "poistetaan myös test weapons omasta talosta"; on the islands weapons are found, and bought of Juno)
const ARMOURY = !ISLE;
async function armAt(t) {
    if (!me) return;
    me.doing = { clip: 'Gather', until: performance.now() + 1300 };
    me.yaw = Math.atan2(me.at[0] - t.at[0], me.at[2] - t.at[2]);
    const got = await who.arm();
    if (got !== null) notice(got ? 'Every weapon there is, something to wear against a blow, plenty for each of them to shoot — and every tool, a stack of every block, and all that is put down, to build and camp with. (For trying things: this is not how they will be come by.)' : 'You have all of it already.');
    showGlints(true); bar.fresh(); draw();
}
const glints = new THREE.Group(); scene.add(glints);
const glintMap = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), soft = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    soft.addColorStop(0, 'rgba(255,255,255,1)'); soft.addColorStop(0.18, 'rgba(255,236,170,0.85)'); soft.addColorStop(0.5, 'rgba(255,200,90,0.16)'); soft.addColorStop(1, 'rgba(255,200,90,0)');
    g.fillStyle = soft; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = 'rgba(255,246,214,0.9)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(32, 6); g.lineTo(32, 58); g.moveTo(6, 32); g.lineTo(58, 32); g.stroke();
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; return map;
})();
const glintLook = new THREE.SpriteMaterial({ map: glintMap, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
let glintsOf = '';   // which house, and which stretch of days, the glints are of
function showGlints(again = false) {
    const whose = cutNow && lift < 0.3 ? whoseHome(cutNow) : 'none', sheet = !whose || whose === 'mine' ? who.sheet() : null, of = sheet ? cutNow.plan.key + '|' + rummage.stretchOf() + '|' + whose : '';
    const lacks = ARMOURY && sheet && whose === 'mine' ? rummage.lacking(sheet).length > 0 : false;
    if (of === glintsOf && !again) return;
    glintsOf = of;
    glints.clear();
    if (!sheet) return;
    cutNow.plan.pieces.forEach((p, i) => {
        if (whose === 'mine' ? !(lacks && rummage.SEARCHED.includes(p.kind)) : p.kind === 'cabinet' ? rummage.opened(sheet, cutNow.plan) : !rummage.fresh(sheet, cutNow.plan, i)) return;
        const s = new THREE.Sprite(glintLook);
        s.position.set(p.at[0], groundY(p.at[0], p.at[1]) + Math.min(p.h, WALL_LOW + 0.5) + 0.22, p.at[1]); s.userData.turn = (p.seed % 628) / 100; s.renderOrder = 6;
        glints.add(s);
    });
    draw();
}
// Out in the country: a glint over each cache of a ruin one is near and has not been through — and, the first time
// one comes on a ruin, word of what it is.
const ruinGlints = new THREE.Group(); scene.add(ruinGlints);
let ruinGlintsOf = '';
function showRuinGlints() {
    const sheet = me ? who.sheet() : null, near = sheet ? ruins.sites.filter(s => Math.hypot(s.at[0] - me.at[0], s.at[1] - me.at[2]) < 38) : [];
    for (const s of near) if (!ruins.met.has(s.id) && Math.hypot(s.at[0] - me.at[0], s.at[1] - me.at[2]) < RUINS[s.kind].r + 9) { ruins.met.add(s.id); chartDirty = true; chartKept = 0; notice('You have come on ' + RUINS[s.kind].name.replace(/^A/, 'a') + '.'); }
    const open = near.flatMap(s => s.plan.pieces.map((p, i) => (rummage.fresh(sheet, s.plan, i) ? [s, p, i] : null)).filter(Boolean)), of = open.map(([s, , i]) => s.id + '.' + i).join('|');
    if (of === ruinGlintsOf) return;
    ruinGlintsOf = of;
    ruinGlints.clear();
    for (const [s, p, i] of open) { const g = new THREE.Sprite(glintLook); g.position.set(p.at[0], s.y + p.h + 0.3, p.at[1]); g.userData.turn = (s.seed + i * 211) % 628 / 100; g.renderOrder = 6; ruinGlints.add(g); }
    draw();
}
// The chart (chart.js): what one has seen of the country, and the ruins one has come on — one's own, kept in the
// register; and the map that shows it (mapview.js: M). Seen as one goes: everything within a little of where one is.
let chart = soundChart(null), chartRead = false, chartDirty = false, chartKept = 0, chartLooked = 0, map = null;
ruins.met = chart.found;
function keepChart(now = performance.now()) { if (!chartDirty || !chartRead || !reg?.me) return; chartDirty = false; chartKept = now; reg.set({ chart: keptChart(chart) })?.catch?.(() => { chartDirty = true; }); }
function chartFrame(now) {
    if (vaultIn) return;   // (down in a vault: nothing of the country is found)
    if (!chartRead && reg?.me) { chart = soundChart(reg.people().get(reg.me)?.data.chart); ruins.met = chart.found; chartRead = true; chartDirty = true; }
    if (!me || now - chartLooked < 400) return;
    chartLooked = now;
    if (reveal(chart.bits, me.at[0], me.at[2])) chartDirty = true;
    // a stair down come on: on the map from now on
    for (const s of STAIRS.filter(s => stairOpen(s.id))) if (!chart.found.has(s.key) && Math.hypot(s.at[0] - me.at[0], s.at[1] - me.at[2]) < 22) { chart.found.add(s.key); chartDirty = true; chartKept = 0; notice(`A stair going down, under a heavy lintel: ${s.name}. It is on your map now.`); }
    if (chartDirty && now - chartKept > 25000) keepChart(now);
}
// the stairs down, for the map: the vaults' (done: one has had what was at the bottom) and the Deep's
const STAIRS = [...Object.entries(VAULTS).map(([id, V]) => ({ key: 'st.' + id, id, at: V.entrance, name: V.name })), { key: 'st.deep', id: 'deep', at: DEEP_STAIR, name: 'The Deep' }];   // (key: in the chart's found, as the ruins are)
const hintOf = (s) => { const h = (s.at[0] * 92821 + s.at[1] * 68917) | 0, a = (h % 628) / 100, d = 8 + (Math.abs(h) % 17); return [s.at[0] + Math.cos(a) * d, s.at[1] + Math.sin(a) * d]; };   // (roughly: never quite where it is)
const stairMarks = () => STAIRS.filter(s => stairOpen(s.id)).map(s => ({ at: s.at, name: s.name, seen: chart.found.has(s.key), done: s.id !== 'deep' && !!who.sheet()?.marks['vault.' + s.id], hint: chart.found.has('h.' + s.id) ? hintOf(s) : null }));
// The marks cut on a monolith (Mikko 30.11.: monoliths tell the way): read up close, they are a map of a sort — the
// nearest stair down one has not yet come on, which way and how far; on one's map, a ring it lies somewhere inside.
const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
function readMonolith(w) {
    if (!me) return;
    if (Math.hypot(me.at[0] - w.at[0], me.at[2] - w.at[1]) > 5) { notice('Too far off to make out the marks. Go up to it.'); return; }
    if (!awake()) { acting('gather', { clip: 'Gather', seconds: 0.8 }); notice('Marks, cut deep, older than anything in the village. Whatever they are a map of, it is not there to be found. Not yet, something in you says.'); return; }
    const left = STAIRS.filter(s => !chart.found.has(s.key) && Math.hypot(s.at[0] - w.at[0], s.at[1] - w.at[1]) > 40).sort((a, b) => Math.hypot(a.at[0] - w.at[0], a.at[1] - w.at[1]) - Math.hypot(b.at[0] - w.at[0], b.at[1] - w.at[1]));
    if (!left.length) { notice('The marks are a map of a sort — and every stair on it you have stood at already.'); return; }
    const s = left[0], dx = s.at[0] - w.at[0], dz = s.at[1] - w.at[1], far = Math.hypot(dx, dz);
    const way = COMPASS[(Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) + 8) % 8], how = far < 90 ? 'not far' : far < 200 ? 'a good walk' : 'a long way';
    acting('gather', { clip: 'Gather', seconds: 0.8 });
    if (!chart.found.has('h.' + s.id)) { chart.found.add('h.' + s.id); chartDirty = true; chartKept = 0; }
    notice(`The marks are a map of a sort, cut by Orrery's people: a square with steps in it, ${how} to the ${way}. A ring is on your map now — it is somewhere in that, and over it a line of light.`);
}
const mapNow = () => { if (!ecoGrid) return null; map ??= mapView({ home: () => { map?.close(); freshBook(); goHome(); }, finds: findsForMap, share: { on: () => !!(reg?.me && reg.people().get(reg.me)?.data.sharefinds), set: (v) => reg.set({ sharefinds: !!v }) }, eco, grid: ecoGrid, villages, paths, sites: ruins.sites, bridges: BRIDGES, kinds: RUINS, chart: () => chart, me: () => (me ? { at: [me.at[0], me.at[2]], yaw: first ? me.look?.yaw ?? me.yaw ?? 0 : me.yaw ?? 0 } : null), marks: stairMarks }); return map; };
const openMap = () => mapNow()?.toggle();
// THE BOOK (Mikko 1.12.2026: "ottaa mallia hittipeleistä … valikot on smart eikä levällään"): all that is not to hand
// behind one button (Tab) — as a Zelda's pause screen, an Animal Crossing's phone: its pages Bag · Map · Journal · Build ·
// Settings along the top of whichever is open, Q and E to turn them, B M J N straight to theirs, Tab or Esc to shut it.
// Home is on the map (and H).
const BOOK = [['bag', 'Bag', 'B'], ['map', 'Map', 'M'], ['journal', 'Journal', 'J'], ['build', 'Build', 'N'], ['settings', 'Settings', '']];
let bookLast = 'bag', bookKey = '';
const bookBar = document.createElement('div'); bookBar.id = 'book'; bookBar.hidden = true; document.body.append(bookBar);
function bookOpenTab() {
    if (map?.showing?.()) return 'map';
    const w = who.showing();
    if (w === 'sheet' || w === 'store') return 'bag';
    if (w === 'journal' || w === 'archive') return 'journal';
    if (startMenu?.isOpen?.() && started) return 'settings';
    return null;
}
function closeBook() { if (who.showing()) who.close(); if (map?.showing?.()) map.close(); if (startMenu?.isOpen?.() && started) startMenu.close(); freshBook(); }
function openPage(id) {
    if (!me) return;
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    closeBook();
    if (id === 'build') { startBuilding(); return; }
    bookLast = id;
    if (id === 'bag') { heard.cue('ui_open'); who.open(); }
    else if (id === 'map') { heard.cue('ui_map'); openMap(); }
    else if (id === 'journal') who.journal();
    else if (id === 'settings') { startMenu.open('pause'); startMenu.settings(); }
    freshBook();
}
function toggleBook() { if (bookOpenTab()) closeBook(); else openPage(bookLast); }
function pageBook(by) {
    const pages = BOOK.map(b => b[0]).filter(id => id !== 'build'), cur = pages.indexOf(bookOpenTab());
    openPage(pages[(cur + by + pages.length) % pages.length]);
}
function freshBook() {
    const at = bookOpenTab(), key = at ?? '';
    if (key === bookKey) return;
    bookKey = key; bookBar.hidden = !at; document.body.classList.toggle('book-open', !!at);
    if (!at) return;
    bookBar.replaceChildren(...BOOK.map(([id, label, k]) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'page' + (id === at ? ' on' : '');
        b.innerHTML = `${label}${k ? `<span>${k}</span>` : ''}`;
        b.addEventListener('click', (ev) => { ev.stopPropagation(); openPage(id); });
        return b;
    }), Object.assign(document.createElement('div'), { className: 'page-turn', textContent: 'Q ‹ › E · Tab: close' }));
}
// The corner, put away while one is on the street: its one button opens it, and a click on the village shuts it.
$('menu').addEventListener('click', () => $('corner').classList.toggle('open'));
$('view').addEventListener('pointerdown', () => $('corner').classList.remove('open'));
// The view is kept by one: let off with a drag as ever, but not far (Mikko 29.11.2026: "pitää rajoittaa kuinka kauas
// hahmosta voi pannata") — past TETHER it is drawn back, softly; nor is it taken up higher than FAR. What is beyond
// that one walks to.
const TETHER = 42, FAR_VIEW = 120;
function tether(seconds) {
    if (!me || first || builder.mode() || me.cine || buildNow) { controls.maxDistance = 900; return; }   // (building: the view is free — the build editor)
    controls.maxDistance = FAR_VIEW; if (tale()?.looksAway?.()) { if (ring.visible) ringAt(null); return; }   // (a scene somewhere else on the island is looked at)
    const dx = controls.target.x - me.at[0], dz = controls.target.z - me.at[2], d = Math.hypot(dx, dz);
    if (d <= TETHER) return;
    const back = (d - TETHER) * Math.min(1, seconds * 9) / d;
    controls.target.x -= dx * back; controls.target.z -= dz * back; above.position.x -= dx * back; above.position.z -= dz * back;
    controls.update();
}
function glintFrame() {
    showGlints(); showRuinGlints();
    if (!glints.children.length && !ruinGlints.children.length) return false;
    const now = performance.now() / 1000;
    for (const s of ruinGlints.children) { const beat = 0.5 + 0.5 * Math.sin(now * 2.1 + s.userData.turn); s.scale.setScalar(0.2 + beat * 0.14); }
    for (const s of glints.children) { const beat = 0.5 + 0.5 * Math.sin(now * 2.1 + s.userData.turn); s.scale.setScalar(0.16 + beat * 0.12); }
    return true;
}
let doorUsed = null;   // { key: the plan of the house whose door one is going through, until }
let cutNow = null, lift = 0;   // the home cut open; how far above where it will be the cut still is, metres
function homeFrame(seconds) {
    const at = me ? [me.at[0], me.at[2]] : null, under = at ? homeAt(at[0], at[1]) : null, inside = under && me.at[1] < (under.plan.base ?? 0) + 2 ? under : null;   // (in it: below its own ceiling — a house on a homestead stands on its base, up where the ground is)
    // (a door is shut until one is right at it — or has said one is going in by it, and is on the way: the door's own menu)
    if (doorUsed && performance.now() > doorUsed.until) doorUsed = null;
    const near = inside ?? (at ? homes.find(h => h.plan.doors.some(d => Math.hypot(d.at[0] - at[0], d.at[1] - at[1]) < (doorUsed?.key === h.plan.key ? 2.6 : 1.3))) ?? null : null);
    const want = inside && !first ? inside : null;   // (through one's own eyes a house is a house: roof and all)
    if (want) {
        if (cutNow?.plan.key.split('#')[0] !== want.plan.key.split('#')[0]) lift = want.height - WALL_LOW + 0.6;   // (#: what stands in it — furnished again, it is the same house)   // (by its key: the plans are made again whenever a house changes)
        cutNow = want; lift = Math.max(0, lift - seconds * (want.height + 1) / 0.4);
    } else if (cutNow) { lift += seconds * (cutNow.height + 1) / 0.4; if (lift > cutNow.height - WALL_LOW + 0.6) { cutNow = null; lift = 0; } }
    const c = camera.position, down = indoors.frame({ open: near?.plan ?? null, cut: cutNow?.plan ?? null, eye: [c.x, c.y, c.z], at });
    { const b = cutNow?.plan.base ?? 0; cutHouse(cutNow && down ? cutNow.plan.walls.map((w, i) => ({ a: w.a, b: w.b, high: (down[i] ? WALL_LOW : cutNow.plan.ground) + lift + b, reach: w.joined ? 0.1 : 1.3 })) : null, lift + b); }   // (a house on its base: cut from its own floor)
    openDoor(near && at ? { ...near.plan.doors.reduce((best, d) => Math.hypot(d.at[0] - at[0], d.at[1] - at[1]) < Math.hypot(best.at[0] - at[0], best.at[1] - at[1]) ? d : best), base: near.plan.base ?? 0 } : null);   // (base: the floor of a house up on its homestead)
}

// What is heard (heard.js): the guitar and the place while one is in the village; steps — one's own, the village's
// people's, the others' — faintly, on earth where the lanes are and on grass elsewhere.
const laneLines = [...net.segments.values()].map(seg => { const curve = net.curve(seg); return { line: bz.sample(curve, 16), half: sectionOf(seg).half, box: bz.bounds(curve) }; });
const toLine = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const onLane = (x, z) => laneLines.some(l => x > l.box[0] - l.half && x < l.box[2] + l.half && z > l.box[1] - l.half && z < l.box[3] + l.half && l.line.some((p, i) => i && toLine(x, z, l.line[i - 1], p) <= l.half));
// Whether a place is in a village, to the ear: within a little of anyone's plot (the village's tune there; the guitar beyond).
const villageYards = plots.map(p => { const xs = p.outline.map(q => q[0]), zs = p.outline.map(q => q[1]); return [Math.min(...xs) - 22, Math.min(...zs) - 22, Math.max(...xs) + 22, Math.max(...zs) + 22]; });
const inVillage = (x, z) => villageYards.some(b => x > b[0] && z > b[1] && x < b[2] && z < b[3]);
let started = false;   // (nothing is heard till the start menu is gone: its click is what lets a browser sound at all)
const heard = hearing({ ear: () => { if (!me) return null; const m = camera.matrixWorld.elements, long = Math.hypot(m[0], m[2]) || 1; return { at: me.at, right: [m[0] / long, m[2] / long] }; } });
// On the islands the guitar has pieces to play (guitar.js), by where one is.
const SWARM = ISLE ? DRILLS.find(d => d.id === 'swarm').foes.map(f => f.id) : [];
const guitarAt = ISLE ? { get land() { return hereOn().id; }, get tune() { const l = hereOn(); return l.set === 'story' ? 'counter' : l.set === 'adventure' ? ADVENTURES.find(A => A.id === l.id)?.tune ?? null : null; }, where: () => { const c = myClaim(), [x, , z] = me.at, pier = isle.DECKS.find(d => d.kind === 'pier').at; return { away: away(), night: skyNow().night, house: !!c && !away() && x > c.rect.x0 - 6 && x < c.rect.x1 + 6 && z > c.rect.z0 - 6 && z < c.rect.z1 + 6, pier: Math.hypot(x - pier[0], z - pier[1]) < 24, odd: ODDS.some(id => isOdd(id)) }; } } : null;
function hearAll(seconds) {
    heard.frame(!!me && started, skyNow().night, fight?.on() ? 'fight' : me && inVillage(me.at[0], me.at[2]) ? 'village' : 'wild', guitarAt);
    if (!me) return;
    const ids = new Set(['me']);
    if (me.on === 'ground') heard.steps('me', me.at, seconds, { own: true, lane: onLane(me.at[0], me.at[2]), surface: underFoot() });
    for (const { npc, at } of folk.all()) { ids.add('folk.' + npc.id); heard.steps('folk.' + npc.id, [at[0], 0, at[1]], seconds, { lane: onLane(at[0], at[1]) }); }
    for (const [peer, p] of there.peers) { if (!p.at) continue; ids.add('peer.' + peer); heard.steps('peer.' + peer, p.at, seconds, { lane: onLane(p.at[0], p.at[2]) }); }
    heard.forget(ids);
}
{
    const b = $('sound'), say = () => { b.textContent = heard.isQuiet() ? 'Sound off' : 'Sound on'; };
    b.addEventListener('click', () => { heard.quiet(!heard.isQuiet()); say(); });
    say();
}

function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    above.aspect = w / h;
    above.updateProjectionMatrix();
    eye.aspect = w / h; droneEye.aspect = w / h; droneEye.updateProjectionMatrix();
    hand.size(w / h);
    eye.updateProjectionMatrix();
    draw();
}
// Drawn when something changed — and every frame while one is on the street (the figure breathes).
let asked = false;
function draw() {
    if (asked) return;
    asked = true;
    requestAnimationFrame((now) => {
        asked = false;
        const real = Math.min(0.05, (now - last) / 1000), seconds = fx.pace(real);   // (held for a moment as a blow lands: fightfx.js)
        last = now;
        if (me) walkOn(seconds);
        flungFrame(seconds); fx.frame(seconds, real); stagePlace?.frame(seconds, now, me ? [[me.at[0], me.at[2]], ...(fight?.on() ? Object.values(fight.state().fighters).filter(f => f.side === 'them' && !f.down).map(f => horde.where(f.id)).filter(Boolean) : [])] : []);
        { const under = me ? (vaultIn?.deep || land.roomAt(me.at[0], me.at[2], me.at[1] + 0.05)) : null, want = under ? (caveTorch ? 3.6 : 1.9) : 0; caveLight.intensity += (want - caveLight.intensity) * Math.min(1, seconds * 5); if (me) caveLight.position.set(me.at[0], me.at[1] + 1.45, me.at[2]); }
        homeFrame(seconds);
        glintFrame();
        if (now - (placeBeams.at ?? 0) > 2500) { placeBeams.at = now; placeBeams(); }
        chartFrame(now); mapNow()?.mini(!!me && !vaultIn && !fight?.on() && !builder.mode()); tether(seconds); firstFrame(now); aboutFrame(now); if (now - firesLooked > 2000) { firesLooked = now; lightFires(); } fireLightsFrame(now); meadowFrame(now); vaultFrame(seconds); physicsFrame(seconds);
        waters.tick(seconds, daylightOf(skyNow()));
        hearAll(seconds);
        if (heavyFrame(seconds)) draw();
        if (there.update(seconds, camera, canvas, first) || me) draw();
        builder.update(); signFrame();
        folk.update(seconds); words.frame();
        oddFrame(seconds, now);
        if (!beasts && walk) beasts = makeBeasts();
        if (!horde && walk) { horde = makeHorde(); fight = makeFight(); }
        keep.frame(now);
        if (wildHorde) wildHorde.group.visible = prowling();
        if (horde && prowling()) wildFrame(seconds, now);
        if (ISLE) isleFrame(seconds, now);
        if (fight?.on()) fight.frame();
        if (beasts) {
            const struck = beasts.update(seconds, { centre: me ? [me.at[0], me.at[2]] : [controls.target.x, controls.target.z], threat: me && !vaultIn ? { at: [me.at[0], me.at[2]], fast: (me.speed ?? 0) > PACE * 1.3, safe: byFire } : null, hour: skyNow().hour, lures: luresNow() });
            for (const s of struck) mauled(s);
            if (me) { const sh = who.sheet(); sign.frame(now, [me.at[0], me.at[2]], beasts.marks(), { keen: !!sh && Date.now() - (sh.done['fx.tracks'] ?? 0) < 2 * 3600000 }); }
        }
        freshBook(); thiefFrame(seconds); hurtFrame(seconds); fishFrame(seconds); turningFrame(); eyesFrame(seconds); buildFrame(seconds); soundscape(now);
        { const c = camera === eye ? eye.position : controls.target; far.tick(seconds, now, [c.x, c.y, c.z], camera.position.distanceTo(c)); }
        tubeView(camera, canvas.clientHeight);
        aimTrees(camera, now);
        routeFrame(now);   // (the way, as one goes: what is left of it)
        { const f = me ? me.at : [controls.target.x, 0, controls.target.z]; aimSun(f[0], f[2]); }
        { const focus = me ? [me.at[0], me.at[2]] : [controls.target.x, controls.target.z], c = camera.position; lush.update(c, focus, !vaultIn && Math.hypot(c.x - focus[0], c.z - focus[1]) < 48 && c.y < (me ? me.at[1] : controls.target.y) + 40); }
        verdureFrame(now); flutterFrame(seconds, skyNow());
        const flown = heavy.view(droneEye) || !!trialNow()?.view?.(droneEye);
        const centre = flown ? droneEye.position : camera === eye ? eye.position : controls.target;
        if (!vaultIn) shade.follow(centre.x, centre.z);
        const steady = flown ? null : fx.look(camera);
        if (ISLE && !vaultIn) landSeen.follow((flown ? droneEye : camera).position, scene.fog?.far ?? 300);
        lamps.frame([centre.x, centre.y, centre.z]);
        renderer.render(scene, flown ? droneEye : camera);
        steady?.();
        if (first && me && !scoped && !flown) hand.render(renderer);   // (through a scope one sees what it sees, not the gun)
        // The real destination view, including the hand, shadows, music and
        // new vegetation, has to run before control is returned to the player.
        if (arrival.active()) {
            const framed = me && (first || !me.framing || above.position.distanceTo(controls.target) < NEAR + 5);
            arrival.rendered(!!me, framed && sceneryReady && lush.ready() && (!verdure || (verdure.ready() && verdure.on() === hereOn())), heard.isQuiet() || (soundFiles.ready() && soundPrepared()));
        } else { arrival.rendered(); warmFeast(); }
    });
}
addEventListener('resize', size);
controls.update();
say();
size();

// ?drop=x,z in the address: on the street there at once (&first: through one's own eyes; &look=degrees: facing so; &go=x,z: walking there).
const asks = new URLSearchParams(location.search), pair = (name) => { const p = asks.get(name)?.split(',').map(Number); return p?.length === 2 && p.every(Number.isFinite) ? p : null; };
if (pair('drop')) dropAt(...pair('drop')).then(() => whenPeople(() => {
    if (!me) return;
    if (asks.has('first')) setFirst(true);
    if (asks.has('look')) me.yaw = me.look.yaw = Number(asks.get('look')) * Math.PI / 180 || 0;
    if (pair('go') && !first) head(pair('go'));
}));
// …and otherwise one is in the village from the first, standing: at one's own house if one has one, else in the
// middle of the lane. (?above: not — the view from above, nobody in it.)
else if (!asks.has('above')) (async () => {
    try { await builder.ready; } catch { /* no house kept: the lane, then */ }
    if (me) return;
    // (shut in somewhere when the game was closed: there one is again — Mikko 28.12.2026: "miksi sieltä pitää päästä pois?")
    if (ISLE && !(reg?.me && !who.sheet())) for (const A of ADVENTURES) {
        const at = keptIn(A), l = at && isle.LANDS.find(o => o.id === A.id); if (!l) continue;
        landSeen.prepare(...at); await dropAt(at[0], at[1], { fall: false }); hourOn(l);   // (its people come once one is there oneself: one of them is dressed as one is)
        whenPeople(() => { if (!me) return; const off = controls.object.position.clone().sub(controls.target); controls.target.set(me.at[0], me.at[1] + 0.8, me.at[2]); controls.object.position.copy(controls.target).add(off.setLength(Math.min(16, off.length()))); controls.update(); });
        return;
    }
    const mine = builder.mine?.(), plot = mine ? plots.find(p => p.id === mine.plot) : null, at = plot ? plot.gate : ISLE ? isle.ARRIVE : lane[Math.floor(lane.length / 2)];
    await dropAt(at[0], at[1], { fall: false });
})();

// THE START MENU (Mikko 1.12.2026: "alkumenu jossa on pelin nimi ja Start/continue/settings"): over the village as it
// is this moment, its name and the way in — Start for one who has nobody here yet (and then who one is), Continue for
// one who has; Settings. Escape brings it back while one plays (Continue goes on). Not over a test (?drop, ?above).
const startMenu = (() => {
    const el = document.createElement('div'); el.id = 'start'; el.hidden = true;
    el.innerHTML = `<div class="start-card">
        <div class="start-name">Wildstead</div>
        <div class="start-line">${ISLE ? 'Congratulations! You have won a new life on an island. Put your house where you like the view, and take all the time you want.' : 'A quiet village at the edge of an emptied world. Build a house, tend a field, get to know the lane.'}</div>
        <div class="start-hint">${ISLE ? 'The ferry is cancelled today.' : 'But the lamps never rust, something walks the woods at night — and far past the hills, something is still turning.'}</div>
        <div class="start-main"><button type="button" data-go="in" class="start-first">…</button><button type="button" data-go="settings">Settings</button></div>
        <div class="start-settings" hidden>
            <div class="start-head">Settings</div>
            <button type="button" data-go="sound"></button>
            <button type="button" data-go="music"></button>
            <button type="button" data-go="eye"></button>
            <button type="button" data-go="files" hidden></button>
            <button type="button" data-go="back">Back</button>
            <div class="start-stats" hidden></div>
        </div>
    </div>`;
    document.body.append(el);
    const main = el.querySelector('.start-main'), settings = el.querySelector('.start-settings'), first0 = el.querySelector('.start-first');
    const sound = el.querySelector('[data-go="sound"]'), view = el.querySelector('[data-go="eye"]');
    let mode = 'start';
    const fresh = () => {
        const stat = arrival.report(), info = el.querySelector('.start-stats');
        info.hidden = !stat;
        if (stat) info.textContent = `${stat.place} · Loaded in ${(stat.loadMs / 1000).toFixed(1)} s · Longest frame in the first 10 s: ${stat.worstGapMs} ms`;
        const someone = !!who.sheet();
        first0.textContent = mode === 'pause' || someone ? 'Continue' : 'Start';
        sound.textContent = `Sound: ${heard.isQuiet() ? 'off' : 'on'}`;
        el.querySelector('[data-go="music"]').textContent = heard.isQuiet() ? 'Music: muted with sound' : heard.music() ? 'Music: on' : 'Music: off';
        el.querySelector('[data-go="music"]').disabled = heard.isQuiet();
        view.textContent = `View: ${first ? 'first person' : 'from above'}`;
        const rec = el.querySelector('[data-go="files"]'); rec.hidden = ISLE || !soundFiles.found(); rec.textContent = `Recorded sounds: ${soundFiles.on() ? 'on' : 'off'} (testing)`;   // (only where there are files: the dev server)
    };
    const show = (part) => { main.hidden = part !== 'main'; settings.hidden = part !== 'settings'; fresh(); (part === 'main' ? first0 : sound).focus({ preventScroll: true }); };
    const close = async () => {
        if (arrival.active()) return;
        if (!started) {
            arrival.open(ISLE ? 'Wildstead Island' : 'Wildstead');
            // Let the browser paint the loading screen before making the first sound.
            await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
            started = true;
            soundLooked = -Infinity;
            soundFiles.prepare();
            draw();
            const ready = await arrival.wait();
            arrival.close(ready);
            if (!ready) {
                started = false;
                el.querySelector('.start-hint').textContent = 'The world did not finish loading. Please try again.';
                return;
            }
        }
        el.hidden = true; document.body.classList.remove('starting');
        draw();
        if (mode === 'start' && !who.sheet()) who.open();   // new here: who one is, first
    };
    el.addEventListener('click', (e) => {
        const go = e.target.closest('button')?.dataset.go;
        if (go === 'in') close();
        else if (go === 'settings') show('settings');
        else if (go === 'back') show('main');
        else if (go === 'sound') { heard.quiet(!heard.isQuiet()); $('sound').textContent = heard.isQuiet() ? 'Sound off' : 'Sound on'; fresh(); }
        else if (go === 'music') { heard.setMusic(!heard.music()); fresh(); draw(); }
        else if (go === 'eye') { if (me) setFirst(!first); fresh(); }
        else if (go === 'files') { soundFiles.setOn(!soundFiles.on()); fresh(); }
    });
    // While it is up, the keys are its own: Enter goes in, Escape goes back (or in again, paused); nothing walks.
    addEventListener('keydown', (e) => {
        if (el.hidden) return;
        e.stopImmediatePropagation();
        if (started && e.key === 'Tab') { e.preventDefault(); close(); return; }   // (the book's Settings page: Tab shuts the book, Q and E turn it)
        if (started && (e.key === 'q' || e.key === 'e')) { pageBook(e.key === 'e' ? 1 : -1); return; }
        if (e.key === 'Enter' && !settings.hidden) return;
        if (e.key === 'Enter') { e.preventDefault(); close(); }
        else if (e.key === 'Escape') { if (!settings.hidden) show('main'); else if (mode === 'pause') close(); }
    }, true);
    registry.then(() => setTimeout(fresh, 0), () => {});
    return {
        open(how = 'start') {
            mode = how; el.hidden = false; document.body.classList.add('starting');
            if (document.pointerLockElement) document.exitPointerLock();
            held.clear(); if (menuOpen()) closeMenu();
            show('main');
            if (how === 'start') { const t = setInterval(() => { if (el.hidden) clearInterval(t); else fresh(); }, 400); }   // (who one is comes when the register does)
        },
        isOpen: () => !el.hidden,
        close: () => { if (!el.hidden) close(); },
        settings: () => show('settings'),
    };
})();
if (pair('drop') || asks.has('above')) started = true;
else startMenu.open('start');

// For looking at it from outside (a test, the console): the same things the page itself does.
window.kuukanCity = { verdure, flutter, loading: arrival.report, home, watch: () => watch, inventing: () => inventing, company: () => companyShown?.debug, told: () => homeTold, trial: (id) => trials.get(id)?.debug, lost: () => lost, tales, tune: () => heard.tune(), sea: () => sea, programs: () => programs?.debug, fx, stage: () => stagePlace, row: (id) => rowTo(isle.LANDS.find(l => l.id === id)), patience: () => patience?.debug, curious: () => curious?.debug, drill: { begin: (id) => drillBegin(id), again: (id) => drillAgain(id), machines: () => drillMachines, surveyor: () => surveyor }, shores: () => shores, finds: () => finds, wary: () => wary, hurt: (v) => (v === undefined ? hurtNow : (hurtNow = v)), over: () => fightOver, odd: () => oddThings?.now(), critters: () => critters, dryAt: (x, z, from) => dryAt(x, z, from), crow: { come: () => comeThief(), now: () => thiefNow && { ...thiefNow }, nest: () => NEST, mine: myNest, rummage: rummageNest, shoo: shooThief, out: (s) => { thiefOut = s; thiefLooked = 0; } }, hole: { at: () => HOLE, now: () => holeLook && { depth: holeLook.depth, through: holeLook.through, cell: holeLook.cell }, down: climbDownHole }, THREE, myHoles, boulders, blast: (x, z, id = "mortar") => blastWorld(id, [x, groundY(x, z), z], 0), felled: () => ({ now: [...felledNow], falling: [...fallingNow], fl: falling.map(f => f.t), logs: logs().map(l => l.tr.id) }), hand, leapWhy: (x, z) => (me ? leapWhy([x, z]) : null), nearTree: () => { if (!me) return null; let best = null, bd = Infinity; for (const tr of TREES) { if (felledNow.has(tr.id)) continue; const d = Math.hypot(tr.t.pos[0] - me.at[0], tr.t.pos[2] - me.at[2]); if (d < bd) { bd = d; best = tr; } } return best && { id: best.id, at: best.t.pos, far: bd }; }, physics: { bodies: () => bodies.map(b => ({ id: b.id, kind: b.kind, at: b.at.map(v => +v.toFixed(2)), v: b.v.map(v => +v.toFixed(2)), still: b.still })), shove: (id, vx, vz) => { const b = bodyById.get(id); if (b) shove(b, [vx, vz]); return !!b; } }, vault: { enter: (id) => enterVault(id), leave: () => leaveVault(), list: () => Object.entries(VAULTS).map(([id, V]) => [id, (V.kinds ?? []).join('+')]), rowsOf: () => vaultIn?.v.rows, deep: (floor = 1) => (vaultIn ? deepTo(floor, 'E') : enterVault('deep', { deep: { hour: hourOf(), floor } })), do: (key, label) => { const t = vaultTargets().find(o => o.key === key); if (!t) return 'no target'; const rows = []; vaultMenu(t, rows); const row = rows.find(r => r[0] === label); if (!row) return rows.map(r => r[0]).join('|'); row[1](); return 'done'; }, rows: () => vaultIn?.v && [...vaultIn.v.cells].filter(([, c]) => 'EVURNm'.includes(c)).map(([k, c]) => c + k).join(' '), kick: (vx, vz) => { if (!vaultIn?.ball) return false; shove(vaultIn.ball, [vx, vz]); return true; }, ballTo: (x, z) => { if (!vaultIn?.ball) return false; vaultIn.ball.at = [x, BODY_KINDS.stoneball.r, z]; vaultIn.ball.v = [0, 0, 0]; vaultIn.ball.still = true; return true; }, stand: (x, z, yaw = 0) => { if (!vaultIn) return false; me.at = [vaultIn.origin[0] + x, vaultIn.origin[1], vaultIn.origin[2] + z]; me.vy = 0; me.on = 'ground'; me.yaw = yaw; if (me.look) me.look.yaw = yaw; return true; }, state: () => vaultIn && { id: vaultIn.id, blocks: vaultIn.s.blocks, dug: [...vaultIn.s.dug], open: [...vaultDoors(vaultIn.v, vaultIn.s, meLocal())], me: meLocal(), taken: vaultIn.taken, levers: vaultIn.v.levers ? { at: vaultIn.v.levers.at, bits: vaultIn.s.levers ?? vaultIn.v.levers.start } : null, crumbled: [...(vaultIn.s.crumbled ?? [])], doors: vaultIn.v.doors, ball: vaultIn.ball && { at: vaultIn.ball.at.map(n => +n.toFixed(2)), still: vaultIn.ball.still }, cup: !!vaultIn.s.cup, deep: vaultIn.deep, opened: [...(vaultIn.s.opened ?? [])], hemi: hemi.intensity, cave: +caveLight.intensity.toFixed(2) } }, spotOf: placing.spotOf, meadow: { hay: (x, z) => hayHere(x, z), grass: (x, z) => lush.grassAt(x, z), wet: (x, z) => eco.wetAt(x, z), fire: () => ({ burning: meadowFire.burning.length, burnt: meadowFire.burnt.size }) }, first: { fake: (on) => { fakeLock = !!on; }, set: setFirst, see: () => { const c = middle(); return { target: pickAt(c)?.name ?? null, ground: groundAt(c), placing: placingNow ? { at: placingNow.at, why: placingNow.why } : null, locked: document.pointerLockElement === canvas }; }, look: (yaw, pitch) => { me.look = { yaw, pitch }; } }, world: () => { worldAt = 0; return world(); }, stall: () => STALL, lane: () => lane, targets, road: { lay: (pts) => reg.set({ roads: [...myRoads(), pts] }).then(() => showRoads(true)), mine: myRoads, reshape: reshapeRoad, edit: () => roadEdit && { ...roadEdit }, click: (x, z) => roadEditClick([x, z]), finish: finishEdit }, sounds: () => soundFiles, build: { start: () => startBuilding(), stop: () => stopBuilding(), now: () => buildNow && { thing: buildNow.thing, axis: buildNow.axis, why: buildNow.aim?.why ?? null, put: buildNow.aim?.put ?? null, take: buildNow.aim?.take ?? null }, all: () => builtAll, mine: myBuilt, half: () => buildHalf(), pick: (id) => { if (buildNow) { buildNow.thing = id; freshPalette(); } } }, greats: () => wildHorde?.greats() ?? [], fishing: { start: () => startFishing(), click: (x, z) => fishClick([x, z]), now: () => fishingNow && { ...fishingNow }, water: waterAt }, beasts: () => beasts, rowsOf: (key) => { const t = targets().find(o => o.key === key); return t ? rowsFor(t).rows.map(r => r[0]) : null; }, doRow: (key, label) => { const t = targets().find(o => o.key === key), row = t && rowsFor(t).rows.find(r => r[0] === label); if (!row) return false; row[1](); return true; }, rooms: () => myRooms(), ruins, camera, chart: () => chart, map: () => map, water: { BRIDGES, COURSES, shoreFar, level: WATER_LEVEL }, horde: () => horde, monolith: (i = 0) => { const w = wild.spots.filter(s => s.kind === 'monolith')[i]; if (w && me) { me.at = [w.at[0] + 2, groundY(w.at[0] + 2, w.at[1] + 1), w.at[1] + 1]; readMonolith(w); } return w ? [w.at[0], w.at[1]] : null; }, keep: () => ({ token: keep.token, keeper: keep.keeper(), others: keep.others().map(o => ({ token: o.token, place: o.place, fighting: o.fighting })) }), wildHollows: () => wildHorde?.snapshot([[me.at[0], me.at[2]]]).slice(0, 400), deepHollows: () => deepHorde?.all().map(h => ({ id: h.id, at: h.at.map(v => +v.toFixed(1)), state: h.state })) ?? null, deepMachines: () => deepMachines?.all().map(h => ({ id: h.id, name: h.name, at: h.at.map(v => +v.toFixed(1)), state: h.state })) ?? null, fight: () => fight, farm: { mine: myFields, all: () => fieldsAll, age: (hours) => farmSet(myFields().map(b => (b[2] ? [b[0], b[1], b[2], b[3] - hours * 3600000] : b))) }, beasts: () => beasts, renderer, scene, project, controls, head, heard, homes: () => homes, sky: skyNow, news: () => newsNow, land, myLand, place: { start: startPlacing, aim: aimPlacing, put: putDown, stop: stopPlacing, take: takeUp, now: () => placingNow, all: () => placedAll, mine: myPieces }, net, plots, ground, walk: () => walk, builder, mail, here, act, benches, who, landmarks, folk, spots, wild, dropAt, leave, setFirst, there, room, me: () => me, hold: (k, on = true) => { if (on) held.add(k); else held.delete(k); draw(); } };
