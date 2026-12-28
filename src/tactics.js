// Island tactics. Only plain data goes into a fight, including planned cells and reactions.
// The host recomputes every attack from the same functions as the player's preview.
import { crossed, goesUp, harm, inTheWay, light, throwOne, wayOf } from './stage.js';
import { BOTTLE, GRENADE, lowAt, solidAt, splash, wear, workAt } from './works.js';

const key = c => c.join(',');
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const add = (a, b, n = 1) => [a[0] + n * b[0], a[1] + n * b[1]];
const alive = fight => Object.values(fight.fighters).filter(f => !f.down);
const atCell = (f, c) => key(f.at) === key(c);
const small = f => !f.fixed && f.kind !== 'great' && f.kind !== 'strider';
const refused = reason => ({ refused: reason });
export const ROLES = {
    brute: ['Brute', 'Charges in a straight line. Bait it into a barrel.'],
    hook: ['Grabber', 'Drags the first fighter in its lane. Step aside.'],
    spitter: ['Spitter', 'Lobs burning pitch. Leave the marked patch.'],
    caller: ['Screamer', 'Rallies nearby allies. Interrupt its cry.'],
    flank: ['Stalker', 'Circles to attack from the side.'],
    shield: ['Shield', 'Protects allies behind it. Flank it or hurt its arms.'],
    medic: ['Repair drone', 'Repairs a damaged machine instead of attacking.'],
    crawler: ['Crawler', 'Fast and low. Sweeps at your legs.'],
    bomber: ['Bomber', 'Throws grenades. They lie a turn: get clear, or kick them back.'],
    bottle: ['Firebug', 'Lights a bottle, then throws it. Hurt it first and it drops it.'],
    gunner: ['Rifleman', 'Its aim follows you. Get behind something, or down in a trench.'],
};
export function prepareTeam(fighters, { loan = false, roles = {} } = {}) {
    for (const f of fighters) {
        if (f.side === 'us') {
            f.apMost += 2;
            if (loan) {   // (or an island's own: { arms, shots, bandages, armour })
                f.loan = true;
                f.arms = [...(loan.arms ?? ['pistol', 'shotgun', 'axe', 'spear', 'crowbar'])];
                f.shots = { ...(loan.shots ?? { rounds: 24, shells: 8 }) };
                f.weapon = loan.first ?? 'shotgun'; f.ammo = f.shots[loan.ammo ?? 'shells']; f.bandages = loan.bandages ?? 2;
                if (loan.armour) f.armour = { of: 'padded', ...loan.armour };
            }
        } else if (Object.hasOwn(ROLES, roles[f.id])) {
            f.role = roles[f.id];
            f.name = ROLES[f.role][0];
            if (f.role === 'crawler') f.apMost += 2;
        }
    }
}

export function intent(f) {
    if (f.stun) return 'Stunned · skips next turn';
    if (f.pinned) return 'Pinned · cannot advance';
    if (f.plan) return ({
        rush: 'Charge · clear the lane or brace', grab: 'Hook · sidestep or brace', pitch: 'Fire · leave the red tiles',
        bottle: 'Fire bottle · hurt it first and it drops it', aim: 'Aims at you, wherever you go · get behind a wall, or down in a trench',
        rally: 'Rally · interrupt before allies gain 2 AP', sweep: 'Leg sweep · leave the red tiles',
    })[f.orderType] ?? (f.beam ? 'Beam · get behind a wall' : 'Strike · one step back, and it comes after you');
    if (f.people) return f.watch > 0 ? 'On watch · shoots at whoever moves' : f.grenades > 0 ? 'Throws grenades at whoever sits still' : f.kind === 'breacher' ? 'Comes close · deadly at arm’s length' : f.kind === 'rifleman' ? 'Shoots far · get behind something' : 'Shoots when it sees you · looks for your open side';
    if (f.hurt.arms && f.role === 'shield') return 'Guard broken';
    return ROLES[f.role]?.[1] ?? (f.fixed ? 'Fires on sight' : f.kind === 'drone' ? 'Closes to welding range' : f.kind === 'strider' ? 'Watch the ground for its next strike' : 'Closes in for a strike');
}

export function screened(fight, from, f) {
    if (f.side !== 'them') return false;
    return alive(fight).some(s => s.id !== f.id && s.role === 'shield' && !s.hurt.arms && !s.stun &&
        dist(s.at, f.at) < 2.5 && dist(from, s.at) + 0.6 < dist(from, f.at));
}

export const REACTIONS = {
    brace: { name: 'Brace', ap: 2, tip: 'Half damage and no knockback until your turn.' },
    dodge: { name: 'Dodge', ap: 2, tip: 'Pick an adjacent square. Evade one attack if the square stays free.' },
    counter: { name: 'Counter', ap: 2, tip: 'Strike back once against an adjacent attacker.' },
    intercept: { name: 'Intercept', ap: 3, tip: 'Hit and stop the first enemy entering melee reach.' },
};
export function canDodge(fight, f, to, blocked) {
    if (!Array.isArray(to) || to.length !== 2 || !to.every(Number.isInteger) || dist(f.at, to) > 1.5) return false;
    if (alive(fight).some(other => atCell(other, to)) || inTheWay(fight).has(key(to)) || blocked(...to, f.at)) return false;
    return to[0] === f.at[0] || to[1] === f.at[1] || (!blocked(to[0], f.at[1], f.at) && !blocked(f.at[0], to[1], f.at));
}
export function evade(fight, f, world, say) {
    if (f.reaction !== 'dodge' || !canDodge(fight, f, f.evadeTo, world.blocked)) return false;
    delete f.reaction;
    f.at = f.evadeTo;
    say({ kind: 'moved', who: f.id, steps: [f.at], ap: 0, dodge: true });
    crossed(fight, f, [f.at], world, say);
    return true;
}
export function retaliate(fight, f, attacker, say) {
    if (f.down || attacker.down || f.reaction !== 'counter' || dist(f.at, attacker.at) > 1.5) return;
    delete f.reaction;
    harm(fight, attacker, 4 + f.might, 'counter', say);
}
export function intercept(fight, moving, say) {
    const guard = alive(fight).find(f => f.side !== moving.side && f.reaction === 'intercept' && dist(f.at, moving.at) <= (f.weapon === 'spear' ? 2.5 : 1.5));
    if (!guard) return false;
    delete guard.reaction;
    harm(fight, moving, 3 + guard.might, 'intercept', say);
    moving.stopped = true;
    return true;
}

// The sector is a 90 degree fan. A focused watch gets full accuracy instead of the usual penalty.
export function withinArc(from, direction, cell) {
    const x = cell[0] - from[0], z = cell[1] - from[1];
    return x * direction[0] + z * direction[1] >= Math.abs(x * direction[1] - z * direction[0]);
}
export const SKILLS = {
    pistol:   ['Quick draw', 2, 1, 'One fast shot at −15% accuracy. Once per turn.'],
    revolver: ['Fan fire', 6, 3, 'Three fast shots at −15% accuracy.'],
    shotgun:  ['Blast', 5, 1, 'Hit a short cone and push enemies back two tiles.'],
    rifle:    ['Pierce', 7, 1, 'Pierce enemies in line up to the first wall.'],
    carbine:  ['Pierce', 6, 1, 'Pierce enemies in line up to the first wall.'],
    smg:      ['Suppress', 4, 3, 'Pin enemies in a cone for one turn.'],
    axe:      ['Cleave', 5, 0, 'Sweep a half circle in front of you.'],
    machete:  ['Cleave', 4, 0, 'Sweep a half circle in front of you.'],
    spear:    ['Set spear', 2, 0, 'End turn. Stop an approaching foe at spear range.'],
    crowbar:  ['Hook', 3, 0, 'Pull an enemy up to two tiles closer.'],
    fists:    ['Grapple', 3, 0, 'Interrupt and pin an adjacent small enemy.'],
    club:     ['Bash', 3, 0, 'Knock an enemy two tiles back.'],
    pickaxe:  ['Crack armour', 4, 0, 'Break two points of armour for this fight.'],
    sling:    ['Trip', 3, 1, 'Pin an enemy in place for one turn.'],
    crossbow: ['Pin bolt', 5, 1, 'Pin an enemy in place for one turn.'],
    arclance: ['Arc', 6, 1, 'Jump from the target to nearby enemies.'],
};
const power = { shotgun: 6, smg: 2, rifle: 11, carbine: 8, axe: 7, machete: 5, crowbar: 3, club: 4, fists: 2, pickaxe: 6, sling: 2, crossbow: 6, arclance: 8 };
const reach = { shotgun: 5, smg: 8, crowbar: 3.5 };
export function specialOf(fight, f, target, weapon, world) {
    const id = f.weapon, targetF = fight.fighters[target], spec = SKILLS[id];
    if (!fight.tactics || !spec || f.side !== 'us' || !targetF || targetF.down || targetF.side === f.side) return refused('nobody');
    const [name, ap, ammo, tip] = spec, action = { kind: 'special', target, weapon: id };
    if (id === 'spear') return { action: { kind: 'react', mode: 'intercept' }, ap, name, tip, victims: [] };
    if (f.usedSkill) return refused('skill spent');
    if (ammo && f.ammo < ammo) return refused('nothing to shoot');
    const from = f.at, to = targetF.at, distance = dist(from, to), limit = reach[id] ?? weapon.range ?? weapon.reach + 0.05;
    if (distance > limit) return refused('too far');
    if (!world.clear(from, to, world.blocked)) return refused('no clear shot');
    if (['fists', 'crowbar', 'sling', 'crossbow'].includes(id) && !small(targetF)) return refused('too heavy');
    const dx = (to[0] - from[0]) / distance, dz = (to[1] - from[1]) / distance;
    const victims = alive(fight).filter(o => {
        if (o.side === f.side) return false;
        if (o === targetF) return true;
        if (id === 'arclance') return dist(o.at, to) <= 3 && world.clear(to, o.at, world.blocked);
        if (dist(o.at, from) > limit || !world.clear(from, o.at, world.blocked)) return false;
        const x = o.at[0] - from[0], z = o.at[1] - from[1], dot = dx * x + dz * z, side = Math.abs(dx * z - dz * x);
        if (id === 'shotgun' || id === 'smg') return dot > 0 && side <= 0.52 * dot;
        if (id === 'axe' || id === 'machete') return dot >= 0;
        if (id === 'carbine' || id === 'rifle') return dot > 0 && side <= 0.49;
        return false;
    }).sort((a, b) => dist(b.at, from) - dist(a.at, from));
    return { action, ap, ammo, name, tip, victims, power: power[id] };
}

export function applySkill(fight, f, plan, world, say) {
    const id = f.weapon;
    f.ap -= plan.ap; if (plan.ammo) f.ammo -= plan.ammo; f.usedSkill = true;
    say({ kind: 'technique', who: f.id, at: plan.action.target, name: plan.name, cells: plan.victims.map(o => o.at) });
    for (const o of plan.victims) {
        if (id === 'pickaxe') o.armour.dt = Math.max(0, o.armour.dt - 2);
        if (small(o) && ['smg', 'sling', 'crossbow', 'fists'].includes(id)) {
            o.pinned = true;
            if (id === 'fists') o.plan = null;
        }
        harm(fight, o, plan.power, 'skill', say);
        if (o.down) continue;
        if (id === 'shotgun' || id === 'club') throwOne(fight, o, wayOf(f.at, o.at), 2, world, say, 'skill');
        if (id === 'crowbar' && dist(f.at, o.at) > 1.5) throwOne(fight, o, wayOf(o.at, f.at), Math.min(2, Math.max(...o.at.map((v, i) => Math.abs(v - f.at[i]))) - 1), world, say, 'skill');
    }
}

// The red tiles are a commitment. Neither a charge nor a hook can turn after being shown.
const offsets = [[0,0],[1,0],[0,1],[-1,0],[0,-1]];
function lane(from, to, length, blocked) {
    const n = Math.max(...to.map((v, i) => Math.abs(v - from[i])));
    const cells = [];
    for (let i = 1; i <= length; i++) {
        const c = from.map((v, j) => v + Math.round((to[j] - v) * i / n));
        if (blocked(...c, cells.at(-1) ?? from)) break;
        cells.push(c);
    }
    return cells;
}
// Whoever has taken aim at somebody keeps it on them as they go: the red line moves with them. What stands between stops it.
export function followAim(fight, world) {
    for (const f of alive(fight)) {
        const o = f.orderType === 'aim' && f.plan && f.mark ? fight.fighters[f.mark] : null;
        if (!o || o.down || key(o.at) === key(f.at) || dist(f.at, o.at) > 16) continue;
        const cells = lane(f.at, o.at, 14, (x, z) => world.blocked(x, z, null)); if (cells.length) f.plan = cells;
    }
}
export function roleTurn(fight, me, prey, world, reach) {
    const end = { kind: 'end' }, act = (orderType, cells) => [{ kind: 'ready', cells, orderType, ...(orderType === 'aim' ? { mark: prey.id } : {}) }, end];
    if (me.pinned && me.orderType === 'rush') return [end];
    if (me.plan && me.orderType) return [{ kind: 'resolve' }, end];
    if (!me.role || me.plan || me.stopped) return null;
    const d = dist(me.at, prey.at);
    // those who throw and shoot: to where they can, and no nearer than they must — and then they do
    const [least, most] = { bomber: [4, GRENADE.range], bottle: [4, BOTTLE.range], gunner: [5, 13] }[me.role] ?? [];
    if (most && fight.stage?.works && !me.pinned && !(me.role === 'bomber' && me.lobbed >= GRENADE.each)) {
        const sees = c => me.role !== 'gunner' || world.clear(c, prey.at, world.blocked);
        if (d > most || !sees(me.at)) {
            const fits = [...reach().values()].filter(r => r.cost && dist(r.at, prey.at) >= least && dist(r.at, prey.at) <= most && sees(r.at) && !fight.stage.fire[key(r.at)]).sort((a, b) => a.cost - b.cost)[0];
            if (fits) return [{ kind: 'move', to: fits.at }, ...(roleTurn(fight, { ...me, at: fits.at, pinned: true }, prey, world, reach) ?? [end])];
        }
    }
    if (me.role === 'medic') {
        const broken = alive(fight).filter(f => f.id !== me.id && f.side === me.side && ['turret', 'drone', 'strider'].includes(f.kind) &&
            f.hp < f.most && dist(me.at, f.at) <= 6 && world.clear(me.at, f.at, world.blocked)).sort((a, b) => a.hp - b.hp)[0];
        if (broken && !me.hurt.arms) return [{ kind: 'repair', target: broken.id }, end];
    }
    if (me.role === 'caller' && !me.called && alive(fight).some(f => f.id !== me.id && f.side === me.side && dist(f.at, me.at) <= 8)) return act('rally', [me.at]);
    if (me.role === 'bomber' && fight.stage?.bombs && d >= GRENADE.least && d <= GRENADE.range && (me.lobbed ?? 0) < GRENADE.each) {
        if (me.rested !== false) return [{ kind: 'lob', to: [...prey.at] }, end];   // (one, and a turn to find the next)
        return [{ kind: 'rest' }, end];
    }
    if (me.role === 'bottle' && fight.stage?.works && d >= BOTTLE.least && d <= BOTTLE.range) return act('bottle', [[0,0],[1,0],[0,1],[-1,0],[0,-1]].map(o => add(prey.at, o)));
    if (me.role === 'gunner' && d >= 2 && d <= 14 && world.clear(me.at, prey.at, world.blocked)) {
        const cells = lane(me.at, prey.at, 14, (x, z) => world.blocked(x, z, null));
        if (cells.some(c => atCell(prey, c))) return act('aim', cells);
    }
    if (me.role === 'spitter' && d >= 2 && d <= 10) return act('pitch', offsets.map(offset => add(prey.at, offset)));
    if (me.role === 'crawler' && d < 1.5) return act('sweep', [prey.at]);
    if ((me.role === 'brute' || me.role === 'hook') && d >= 1.5 && d <= (me.role === 'brute' ? 10 : 6) && !me.pinned) {
        const cells = lane(me.at, prey.at, me.role === 'brute' ? 10 : 6, world.blocked);
        if (cells.some(c => atCell(prey, c))) return act(me.role === 'brute' ? 'rush' : 'grab', cells);
    }
    if (me.role === 'flank' && !me.pinned && d > 2.5) {
        // Find the closest unoccupied angle away from its pack, avoiding known danger.
        const danger = new Set(alive(fight).flatMap(f => f.plan ?? []).map(key));
        const pack = alive(fight).filter(f => f.id !== me.id && f.side === me.side);
        const score = r => dist(r.at, prey.at) + (danger.has(key(r.at)) || fight.stage.fire[key(r.at)] ? 15 : 0)
            + pack.filter(f => dist(r.at, f.at) <= 2.5).length * 2;
        const best = [...reach().values()].map(r => ({ r, n: score(r) })).sort((a,b) => a.n - b.n)[0]?.r;
        if (best?.cost) {
            const steps = [{ kind: 'move', to: best.at }];
            if (dist(best.at, prey.at) <= 1.5) steps.push({ kind: 'ready', cells: [prey.at] });
            return [...steps, end];
        }
    }
    return null;
}

export function resolvePlan(fight, f, world, say) {
    const cells = f.plan, mode = f.orderType;
    if (!cells?.length || !mode || !f.role || f.side !== 'them') return refused('nobody');
    f.plan = null; delete f.orderType; f.ap = 0;
    const inside = c => alive(fight).find(o => o.id !== f.id && atCell(o, c));
    const signal = (at, text) => say({ kind: 'signal', at, text });
    if (mode === 'rally') {
        f.called = true;
        for (const o of alive(fight)) if (o.id !== f.id && o.side === f.side && dist(f.at, o.at) <= 8) { o.rallied = true; signal(o.id, '+2 AP'); }
        return null;
    }
    if (mode === 'bottle') { f.bottle = false; say({ kind: 'threw', who: f.id, cell: cells[0], what: 'bottle' }); splash(fight, cells[0], world, say); return null; }
    if (mode === 'aim') {   // (along the line it showed: earth and walls take it, and it goes over whoever is in the ground)
        for (const c of cells) {
            if (solidAt(fight, c)) { say({ kind: 'ranged', who: f.id, cell: c }); wear(fight, c, 5, world, say, { by: 'shot', way: wayOf(f.at, c) }); return null; }
            const o = inside(c), b = fight.stage.barrels.find(q => atCell(q, c));
            if (b) { say({ kind: 'ranged', who: f.id, cell: c, hit: true }); goesUp(fight, b.id, world, say); return null; }
            if (!o || (workAt(fight, c)?.k === 'trench' && dist(f.at, c) >= 2)) continue;
            if (evade(fight, o, world, say)) continue;
            say({ kind: 'ranged', who: f.id, cell: c, hit: true });
            harm(fight, o, 7, 'gun', say);
            return null;
        }
        say({ kind: 'ranged', who: f.id, cell: cells.at(-1) });
        return null;
    }
    if (mode === 'pitch' || mode === 'sweep') {
        for (const o of alive(fight)) {
            if (o.id === f.id || !cells.some(c => atCell(o, c))) continue;
            evade(fight, o, world, say);
            if (o.down || !cells.some(c => atCell(o, c))) continue;
            harm(fight, o, 5, mode === 'pitch' ? 'fire' : 'sweep', say);
            if (mode === 'sweep') { o.hurt.legs = true; retaliate(fight, o, f, say); }
        }
        if (mode === 'pitch') light(fight, cells[0], 1.1, world, say);
        signal(f.id, mode === 'pitch' ? 'Pitch' : 'Sweep');
        return null;
    }
    const rush = mode === 'rush', path = [], objects = inTheWay(fight);
    const flush = () => { if (path.length) say({ kind: 'moved', who: f.id, ap: 0, steps: path.splice(0) }); };
    signal(f.id, rush ? 'Charge' : 'Hook');
    for (const c of cells) {
        if (rush && solidAt(fight, c)) {   // (through earth and boards; a wall stops it, and does not like it)
            flush();
            const wall = workAt(fight, c).k === 'wall';
            wear(fight, c, wall ? 10 : 99, world, say, { by: 'body', way: wayOf(f.at, c) });
            harm(fight, f, wall ? 6 : 2, 'crash', say);
            if (wall || f.down || solidAt(fight, c)) break;
        }
        if (objects.has(key(c)) || world.blocked(...c, f.at)) {
            flush();
            const b = fight.stage.barrels.find(o => atCell(o, c));
            if (rush && b) goesUp(fight, b.id, world, say);
            else if (rush) harm(fight, f, 6, 'crash', say);
            break;
        }
        const victim = inside(c);
        if (victim) flush();
        if (victim && !evade(fight, victim, world, say)) {
            harm(fight, victim, rush ? 10 : 3, rush ? 'crash' : 'hook', say);
            if (!victim.down) {
                retaliate(fight, victim, f, say);
                if (f.down) break;
                if (rush) throwOne(fight, victim, wayOf(f.at, c), 3, world, say, 'charge');
                else {
                    const pull = cells.slice(0, cells.indexOf(c)).reverse().slice(0, 3);
                    if (pull.length && victim.reaction !== 'brace') {
                        const from = victim.at;
                        victim.at = pull.at(-1);
                        say({ kind: 'thrown', at: victim.id, from, steps: pull, by: 'hook' });
                        crossed(fight, victim, pull, world, say);
                    }
                }
            }
            break;
        }
        if (rush) {
            f.at = c; path.push(c);
            if (lowAt(fight, c) && workAt(fight, c).k === 'trench') { flush(); f.pinned = true; signal(f.id, 'Falls in!'); harm(fight, f, 5, 'crash', say); break; }
            const hits = [];
            crossed(fight, f, [c], world, e => hits.push(e));
            if (!f.down) world.reactions(f, e => hits.push(e));
            if (hits.length) { flush(); hits.forEach(say); }
            if (f.down || f.stopped) break;
        }
    }
    flush();
    return null;
}
