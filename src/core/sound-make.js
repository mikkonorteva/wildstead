// The heavy sounds, made once, sample by sample, before they are wanted: the engines of the cars and the scooters as
// loops, each gun's report, and the street that answers a shot. sound.js plays them (an engine's loops crossfaded by
// its revs and its throttle, a shot through the street's echo); here is only the making — numbers in, samples out:
// no Web Audio and no DOM, so that node can test it.
//
// An engine is made as one is heard: each cylinder firing in its turn — the burst of gas let out of it a short, hard
// knock — no two firings quite alike, and one cylinder a little stronger than the rest (that is what makes an idle
// lumpy); the knocks run down the exhaust, which rings at its own length, and through the silencer, which takes the
// edge off more when it is closed than when it is opened up; the box of the car booms at a few notes of its own; the
// combustion rasps, the intake roars under throttle, the valves tick. A car is four cylinders, a scooter one — a
// thump at idle, a buzz flat out — in a short, thin pipe. Lifted off at speed, now and then it pops.
//
// A shot as it is heard on a street: the crack of the bullet going faster than sound (rifles), the blast — a wall of
// pressure, at once, and the suck after it (the shape of a real blast wave) —, the boom of it in the chest, the gas
// hissing out, and the action working; the brass falling on the road after. The street answers: the house fronts on
// either side flutter it back and forth, buildings further off send it back late and dull, and a long tail rolls away
// darker and darker.

// ---------- the parts ----------

// A random row of numbers that is the same every time from the same seed.
export function rng(seed = 1) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
// A filter (as the cookbook has them): lowpass, highpass, bandpass (0 dB at its middle), peaking.
class Biquad {
    constructor(type, hz, q, rate, db = 0) { this.x1 = this.x2 = this.y1 = this.y2 = 0; this.set(type, hz, q, rate, db); }
    set(type, hz, q, rate, db = 0) {
        const w = 2 * Math.PI * Math.min(Math.max(hz, 5), rate * 0.45) / rate, cs = Math.cos(w), al = Math.sin(w) / (2 * q), A = Math.pow(10, db / 40);
        let b0, b1, b2, a0, a1, a2;
        if (type === 'lowpass') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
        else if (type === 'highpass') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
        else if (type === 'bandpass') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
        else { b0 = 1 + al * A; b1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cs; a2 = 1 - al / A; }
        this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
        return this;
    }
    run(x) {
        const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
        this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
        return y;
    }
}
const rms = (d, from = 0, to = d.length) => { let s = 0; for (let i = from; i < to; i++) s += d[i] * d[i]; return Math.sqrt(s / Math.max(1, to - from)); };
const peak = (d) => { let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); return m; };
export { rms, peak };

// ---------- engines ----------
//
// rpms: the revs a loop is made at (sound.js crossfades between the two nearest and plays them faster or slower);
// pipe: metres of exhaust; formants: [Hz, Q, how loud] of the body; muffler: the silencer's lowpass, shut … open;
// rasp, intake: [Hz, how loud]; pulse: seconds a firing's knock lasts at idle; imbalance: how much one cylinder
// differs from the next; jitter: how much one firing differs from the next; pops: lifted off, how often it pops.
export const ENGINE_KINDS = {
    car: {
        cyl: 4, idle: 850, red: 6200, rpms: [850, 1400, 2300, 3600, 5500],
        pipe: 2.7, reflect: -0.55, pipeDamp: 2200, pulse: 0.0012,
        formants: [[92, 1.4, 1.0], [205, 2.2, 0.55], [480, 2.6, 0.32], [1150, 3, 0.16]],
        muffler: [700, 2400], thrum: 0.9, rasp: [1700, 0.22], intake: [620, 0.28], tick: 0.035,
        imbalance: 0.1, jitter: 0.07, pops: 0.05, level: 0.24,
    },
    scooter: {
        cyl: 1, idle: 1700, red: 8200, rpms: [1700, 3200, 5000, 7400],
        pipe: 1.15, reflect: -0.62, pipeDamp: 3600, pulse: 0.0008,
        formants: [[150, 1.6, 0.7], [390, 2.4, 0.6], [980, 3, 0.4], [2400, 3.4, 0.2]],
        muffler: [1300, 4200], thrum: 0.75, rasp: [3000, 0.38], intake: [880, 0.22], tick: 0.07,
        imbalance: 0, jitter: 0.13, pops: 0.08, level: 0.22,
    },
    tank: {   // a big diesel: twelve cylinders, low and slow, a clatter to it
        cyl: 12, idle: 650, red: 2600, rpms: [650, 1100, 1700, 2500],
        pipe: 3.6, reflect: -0.5, pipeDamp: 1500, pulse: 0.0018,
        formants: [[58, 1.3, 1.0], [140, 2.0, 0.6], [330, 2.4, 0.35], [800, 3, 0.15]],
        muffler: [480, 1500], thrum: 1.1, rasp: [1200, 0.3], intake: [400, 0.35], tick: 0.06,
        imbalance: 0.08, jitter: 0.05, pops: 0, level: 0.3,
    },
    rotor: {   // a helicopter: two blades beating the air, a turbine under them
        cyl: 2, idle: 300, red: 360, rpms: [300, 330, 360],
        pipe: 6, reflect: -0.3, pipeDamp: 900, pulse: 0.011,
        formants: [[70, 1.0, 1.0], [170, 1.5, 0.6], [620, 2, 0.25], [2600, 3, 0.12]],
        muffler: [900, 2800], thrum: 1.4, rasp: [2600, 0.12], intake: [3200, 0.12], tick: 0,
        imbalance: 0.15, jitter: 0.02, pops: 0, level: 0.34,
    },
};
export const LOOP_SECONDS = 1.2;
export const ENGINE_LOADS = [0.15, 1];   // lifted off, and opened up: a loop of each

// The revs an engine turns at, going so fast (m/s) with so much throttle (0…1). A car through its gears, as it is
// driven: gently, it is taken up a gear as soon as it will pull it and cruises low; opened up, it is held in each
// gear high, and drops back as the next is taken; pulling away, the clutch lets it rev before the car follows. A
// scooter has no gears — its belt holds the revs high under throttle and lets them fall when it is shut.
const GEAR_RPM = [670, 365, 238, 170, 126, 98];   // revs for each m/s, in each gear
export function rpmOf(kind, speed, load = 0.3) {
    const v = Math.abs(speed), L = Math.max(0, Math.min(1, load)), E = ENGINE_KINDS[kind] ?? ENGINE_KINDS.car;
    if (kind === 'rotor') return E.idle + (E.red - E.idle) * L;   // the blades held at speed; the pitch of them, the load
    if (kind === 'tank') return v < 0.3 ? E.idle + L * 700 : E.idle + 300 * L + (E.red - 500 - E.idle) * Math.min(1, v / 11) * (0.55 + 0.45 * L);   // no gears to hear: it climbs as it goes
    if (kind === 'scooter') {
        const pull = Math.min(1, v / 16);
        return L > 0.3 ? 4600 + 2600 * pull * (0.55 + 0.45 * L) : E.idle + 2300 * pull * (0.4 + L);
    }
    if (v < 0.4) return E.idle + L * 900;   // standing: blipped
    const least = 1250 + 1600 * L, most = E.red - 400;
    let rpm = v * GEAR_RPM[0];
    for (const r of GEAR_RPM) { if (v * r < least) break; rpm = v * r; }   // the highest gear that pulls it
    return Math.max(Math.min(rpm, most), E.idle + 1100 * L * Math.max(0, 1 - v / 6));   // the clutch, pulling away
}
// How much of each of the loops at rpms is heard at rpm: the two either side of it, crossfaded by how far between
// them it is (as the ear hears pitch: by ratio) — and how fast each is played to sound at rpm.
export function rpmMix(rpms, rpm) {
    const out = rpms.map(r => ({ weight: 0, rate: rpm / r }));
    if (rpm <= rpms[0]) { out[0].weight = 1; return out; }
    if (rpm >= rpms[rpms.length - 1]) { out[rpms.length - 1].weight = 1; return out; }
    for (let i = 0; i < rpms.length - 1; i++) if (rpm < rpms[i + 1]) {
        const f = Math.log(rpm / rpms[i]) / Math.log(rpms[i + 1] / rpms[i]);
        out[i].weight = Math.cos(f * Math.PI / 2); out[i + 1].weight = Math.sin(f * Math.PI / 2);   // equal power: the loops are not in step
        break;
    }
    return out;
}

// One loop of an engine at so many revs and so much throttle: a Float32Array at rate that goes round without a seam.
export function engineLoop(kind, rpm, load, rate = 48000, seed = 7) {
    const E = ENGINE_KINDS[kind] ?? ENGINE_KINDS.car, R = rng(seed * 7919 + Math.round(rpm) * 31 + Math.round(load * 100));
    const cycle = 120 / rpm, cycles = Math.max(3, Math.round(LOOP_SECONDS / cycle)), L = Math.round(cycles * cycle * rate);
    const warm = Math.round(0.4 * rate), F = Math.round(0.09 * rate), N = warm + L + F;
    const kick = new Float32Array(N), burn = new Float32Array(N), tick = new Float32Array(N);
    const strong = Array.from({ length: E.cyl }, () => 1 + E.imbalance * (R() * 2 - 1));
    const step = cycle / E.cyl, width = E.pulse * Math.sqrt(E.idle / rpm), hot = 0.3 + 0.7 * load;
    const lumpy = E.jitter * (1.4 - 0.6 * Math.min(1, rpm / (E.idle * 3)));   // an idle is rougher than revs
    const knock = (at, a, w, burnT) => {   // a firing's knock: up at once, and away
        const n0 = Math.round(at * rate);
        for (let i = 0, n = Math.round(w * 7 * rate); i < n && n0 + i < N; i++) {
            if (n0 + i < 0) continue;
            const s = i / rate / w;
            kick[n0 + i] += a * s * Math.exp(1 - s);
        }
        for (let i = 0, n = Math.round(burnT * 6 * rate); i < n && n0 + i < N; i++) if (n0 + i >= 0) burn[n0 + i] += a * Math.exp(-i / (burnT * rate));
    };
    for (let k = 0; ; k++) {
        const t = k * step;
        if (t * rate >= N) break;
        const c = k % E.cyl;
        let a = strong[c] * (1 + lumpy * (R() * 2 - 1)) * hot;
        if (load < 0.5 && R() < 0.03 * (1 - load)) a *= 0.35;   // a weak one, lifted off
        knock(t + (R() * 2 - 1) * 0.00009, a, width, 0.004 + 0.003 * (1 - load));
        const v = Math.round((t + step * 0.37) * rate);   // the valves, between
        if (v < N) tick[v] += 0.6 + 0.4 * R();
        if (load < 0.5 && rpm > E.idle * 1.8 && R() < E.pops * (1 - load)) knock(t + step * (0.4 + 0.3 * R()), 0.9 + 0.6 * R(), width * 0.5, 0.012);   // afterfire: a pop down the pipe
    }
    const fire = (rpm / 60) * (E.cyl / 2), open = E.muffler[0] + (E.muffler[1] - E.muffler[0]) * load * (0.75 + 0.25 * Math.min(1, rpm / E.red));
    const D = Math.max(2, Math.round(2 * E.pipe / 343 * rate)), ring = new Float32Array(D);
    const pipeLp = Math.exp(-2 * Math.PI * E.pipeDamp / rate);
    const forms = E.formants.map(([hz, q, g]) => ({ f: new Biquad('bandpass', hz, q, rate), g }));
    const muffle = [new Biquad('lowpass', open, 0.75, rate), new Biquad('lowpass', open * 1.6, 0.6, rate)];
    const thrum = new Biquad('lowpass', fire * 1.7, 1.1, rate), thrum2 = new Biquad('lowpass', fire * 1.7, 0.7, rate);
    const rasp = new Biquad('bandpass', E.rasp[0] * (0.8 + 0.4 * load), 0.9, rate), raspLp = new Biquad('lowpass', E.rasp[0] * 2.4, 0.7, rate);
    const intake = new Biquad('bandpass', E.intake[0] * (0.75 + 0.6 * rpm / E.red), 1.3, rate);
    const tickF = new Biquad('bandpass', 4200 + R() * 1200, 3, rate);
    const dc = new Biquad('highpass', 22, 0.7, rate), top = new Biquad('lowpass', 9000, 0.7, rate);
    const out = new Float32Array(N);
    let lp = 0, burnLp = 0, ringAt = 0;
    const intakeGain = E.intake[1] * load * (0.3 + 0.7 * Math.min(1, rpm / E.red));
    for (let n = 0; n < N; n++) {
        // down the pipe: the knock, and its echo off the open end, inverted and dulled
        const back = ring[ringAt];
        lp = back + (lp - back) * pipeLp;
        const p = kick[n] + E.reflect * lp;
        ring[ringAt] = p; ringAt = (ringAt + 1) % D;
        let body = p * 0.22;
        for (const { f, g } of forms) body += f.run(p) * g;
        const muffled = muffle[1].run(muffle[0].run(body));
        const low = thrum2.run(thrum.run(kick[n])) * E.thrum * 2.2;
        burnLp += (burn[n] - burnLp) * 0.02;
        const noise = R() * 2 - 1;
        const rough = raspLp.run(rasp.run(noise * burn[n])) * E.rasp[1] * (0.35 + 0.65 * load) * 6;
        const roar = intake.run(noise) * intakeGain * (0.55 + 0.45 * Math.min(1, burnLp * 3)) * 1.6;
        const ticks = tickF.run(tick[n] * (R() * 2 - 1)) * E.tick * 4;
        out[n] = top.run(dc.run(muffled * 1.6 + low + rough + roar + ticks));
    }
    // round: the end crossfaded into what came before the start
    const loop = new Float32Array(L);
    for (let i = 0; i < L; i++) loop[i] = out[warm + i];
    for (let i = 0; i < F; i++) { const w = i / F; loop[i] = out[warm + i] * w + out[warm + L + i] * (1 - w); }
    // so loud: more opened up, more revs — the same for every loop of a kind, whatever the filters made of it
    const want = E.level * (0.55 + 0.45 * load) * (0.8 + 0.2 * Math.min(1, rpm / E.red)), has = rms(loop) || 1;
    let k = want / has;
    for (let i = 0; i < L; i++) loop[i] = Math.tanh(loop[i] * k * 1.3) / 1.3;   // the very tops of the pops rounded
    return loop;
}

// ---------- the guns ----------
//
// snap: seconds of the powder's crack — the whole band at once, gone in a few milliseconds; bark: [Hz, seconds] of
// the bang itself, the hard middle of a gun's report; blast: seconds of the blast wave's push; body, sub: [Hz,
// seconds] of the boom and the thump under it; gas: [Hz, seconds] of the gas hissing out after; crack: how loud the
// bullet's crack is (supersonic: the rifles); mech: [[seconds after, how loud]] of the action working; brass: seconds
// until the case lands on the road (0: none heard); drive: how hard the report is driven into its ceiling — as a
// microphone next to a gun is: flat-topped, loud, hard.
export const SHOTS = {
    pistol: { snap: 0.0035, bark: [1600, 0.015], blast: 0.0011, body: [165, 0.018], sub: [74, 0.028], gas: [2400, 0.014], crack: 0, mech: [[0.05, 0.22], [0.075, 0.14]], brass: 0.42, drive: 5 },
    smg: { snap: 0.0028, bark: [1900, 0.011], blast: 0.0009, body: [182, 0.015], sub: [80, 0.022], gas: [2800, 0.01], crack: 0, mech: [[0.028, 0.16]], brass: 0, drive: 5 },
    assault: { snap: 0.004, bark: [1400, 0.019], blast: 0.0014, body: [138, 0.022], sub: [64, 0.034], gas: [2600, 0.018], crack: 0.8, mech: [[0.035, 0.15]], brass: 0, drive: 6 },
    rifle: { snap: 0.0045, bark: [1200, 0.025], blast: 0.0019, body: [116, 0.028], sub: [56, 0.045], gas: [2200, 0.024], crack: 0.9, mech: [[0.1, 0.2], [0.15, 0.14]], brass: 0.55, drive: 6.5 },
    sniper: { snap: 0.0055, bark: [1000, 0.034], blast: 0.0028, body: [88, 0.04], sub: [46, 0.065], gas: [1800, 0.034], crack: 1, mech: [[0.5, 0.24], [0.66, 0.2]], brass: 0.95, drive: 7 },
};
export const SHOT_VARIANTS = 3;

// A struck bit of metal: its few partials, not in tune, each dying at its own rate.
function metal(d, at, rate, R, loud, base, long) {
    const n0 = Math.round(at * rate);
    const parts = [[1, 1, 1], [2.76, 0.55, 0.6], [5.4, 0.3, 0.35], [8.9, 0.15, 0.2]].map(([r, g, l]) => [base * r * (0.97 + R() * 0.06), g, long * l]);
    for (const [hz, g, l] of parts) {
        if (hz > rate * 0.45) continue;
        const w = 2 * Math.PI * hz / rate, ph = R() * 6.28;
        for (let i = 0, n = Math.round(l * 5 * rate); i < n && n0 + i < d.length; i++) d[n0 + i] += loud * g * Math.sin(ph + w * i) * Math.exp(-i / (l * rate));
    }
    for (let i = 0, n = Math.round(0.0015 * rate); i < n && n0 + i < d.length; i++) d[n0 + i] += loud * 0.7 * (R() * 2 - 1) * (1 - i / n);   // the click of it
}
// One shot of a gun, dry (the street is sound.js's): a Float32Array at rate, its loudest at 0.97.
export function shotSound(gun, rate = 48000, variant = 0) {
    const S = SHOTS[gun] ?? SHOTS.pistol, R = rng(1013 + variant * 7717 + gun.length * 131);
    const tail = Math.max(0.3, S.sub[1] * 6 + 0.05, ...S.mech.map(([at]) => at + 0.12), S.brass ? S.brass + 0.35 : 0);
    const N = Math.round(tail * rate), blast = new Float32Array(N), after = new Float32Array(N);
    const v = 1 + (R() - 0.5) * 0.06;   // no two shots quite alike
    const lead = S.crack ? 0.0016 : 0, b0 = Math.round(lead * rate);
    // the crack: an N, up at once and down through nothing to as far below, in a third of a millisecond
    if (S.crack) {
        const d = Math.round(0.00032 * rate * v);
        for (let i = 0; i <= d; i++) blast[i] += S.crack * 1.1 * (1 - 2 * i / d);
    }
    // the powder going off: the whole band at once, and gone
    const snapHp = new Biquad('highpass', 900, 0.6, rate);
    for (let i = 0, n = Math.round(S.snap * 6 * rate); i < n && b0 + i < N; i++) blast[b0 + i] += snapHp.run(R() * 2 - 1) * 1.6 * Math.exp(-i / rate / S.snap);
    // the bang: the hard middle of it, a little longer — what makes it a gun's and not a door's
    const barkBp = new Biquad('bandpass', S.bark[0] * v, 0.55, rate), barkBp2 = new Biquad('bandpass', S.bark[0] * v * 2.3, 0.8, rate);
    for (let i = 0, n = Math.round(S.bark[1] * 6 * rate); i < n && b0 + i < N; i++) {
        const t = i / rate, x = R() * 2 - 1, env = Math.exp(-t / S.bark[1]) * (1 - Math.exp(-t / 0.0004));
        blast[b0 + i] += (barkBp.run(x) * 3.2 + barkBp2.run(x) * 1.6) * env;
    }
    // the blast: the push, and the suck after it
    const T = S.blast * v, b = 1.6;
    for (let i = 0, n = Math.round(T * 9 * rate); i < n && b0 + i < N; i++) { const t = i / rate; blast[b0 + i] += 0.9 * (1 - t / T) * Math.exp(-b * t / T); }
    // the boom, and the thump under it — falling a little as they die
    for (const [[hz, long], loud] of [[S.body, 0.5], [S.sub, 0.6]]) {
        let ph = 0;
        for (let i = 0, n = Math.round(long * 6 * rate); i < n && b0 + i < N; i++) {
            const t = i / rate, f = hz * v * (1 - 0.18 * Math.min(1, t / long));
            ph += 2 * Math.PI * f / rate;
            blast[b0 + i] += loud * Math.sin(ph) * Math.exp(-t / long) * (1 - Math.exp(-t / 0.0006));
        }
    }
    // the gas: a hiss through a wide band, and a snap of the highest of it at the very start
    const band = new Biquad('bandpass', S.gas[0] * v, 0.7, rate), snap = new Biquad('highpass', 4500, 0.7, rate);
    for (let i = 0, n = Math.round(S.gas[1] * 7 * rate); i < n && b0 + i < N; i++) {
        const t = i / rate, x = R() * 2 - 1;
        blast[b0 + i] += band.run(x) * 0.7 * Math.exp(-t / S.gas[1]) + snap.run(x) * 0.8 * Math.exp(-t / 0.0016);
    }
    // driven into its ceiling: flat-topped, loud and hard (a knee much sharper than tanh's)
    const soft = new Biquad('lowpass', 16000, 0.7, rate), clip = (x) => x / Math.pow(1 + Math.pow(Math.abs(x), 4), 0.25);
    const hit = S.snap * 2.2;   // only the hit is driven so hard; what rings on after it dies away as it would
    for (let i = 0; i < N; i++) { const t = Math.max(0, i - b0) / rate; blast[i] = clip(soft.run(blast[i]) * (1 + (S.drive - 1) * Math.exp(-t / hit))); }
    // the action, and the brass bouncing on the road
    for (const [at, loud] of S.mech) metal(after, at * v, rate, R, loud * 0.5, 1900 + R() * 900, 0.012);
    if (S.brass) for (const [later, loud] of [[0, 0.07], [0.09 + R() * 0.03, 0.04], [0.16 + R() * 0.04, 0.02]]) metal(after, S.brass + later, rate, R, loud, 4800 + R() * 1400, 0.03);
    const made = new Float32Array(N), top = peak(blast) || 1;
    for (let i = 0; i < N; i++) made[i] = (blast[i] / top) * 0.97 + after[i];
    const all = peak(made);
    if (all > 0.97) for (let i = 0; i < N; i++) made[i] *= 0.97 / all;
    return made;
}

// ---------- the street ----------
//
// What a street sends back of a shot, for each ear — as a downtown street throws a rifle's report about: the house
// fronts either side, close, fluttering it back and forth (each pass a little later and duller than the last); the
// towers further off slapping it back, loud and distinct, one after another, and those echoes answered again
// further down the street; and the tail of it all, which thickens for a moment and then rolls away, the highs going
// first. [left, right].
export function streetEcho(rate = 48000, seconds = 2.8, seed = 3) {
    const R = rng(seed), N = Math.round(seconds * rate), ears = [new Float32Array(N), new Float32Array(N)];
    const burst = (d, at, loud, dull) => {   // a reflection: a short smear of noise, dulled by how far it went
        const n0 = Math.round(at * rate), n = Math.round((0.0015 + dull * 0.012) * rate);
        let lp = 0;
        const k = Math.exp(-2 * Math.PI * (9000 / (1 + dull * 6)) / rate);
        for (let i = 0; i < n && n0 + i < N; i++) { const x = (R() * 2 - 1) * (1 - i / n); lp = x + (lp - x) * k; d[n0 + i] += lp * loud * (1 + dull * 0.5); }
    };
    ears.forEach((d, ch) => {
        const wide = 14 + R() * 8, first = (ch ? 5 : 8) / 343, pass = (2 * wide) / 343;   // a street so wide; one ear nearer its own side
        for (let k = 0; k < 14; k++) burst(d, first + k * pass * (1 + (R() - 0.5) * 0.06) + (k % 2 ? pass * 0.5 * (ch ? 0.92 : 1.08) : 0), 0.62 * Math.pow(0.74, k), k * 0.35);
        // the towers: a slap each, the nearer ones loud and still sharp, the further ones later, fainter and duller
        for (let k = 0; k < 6; k++) { const at = 0.11 + k * 0.13 + R() * 0.09; burst(d, at, (0.5 - k * 0.06) * (0.8 + R() * 0.4), 0.9 + k * 0.45 + R()); }
        for (let k = 0; k < 3; k++) burst(d, 0.5 + R() * 0.8, 0.08 + R() * 0.08, 3 + R() * 3);   // …answered again, further down
        // the tail
        let lp = 0;
        for (let i = 0; i < N; i++) {
            const t = i / rate, x = R() * 2 - 1, k = Math.exp(-2 * Math.PI * Math.max(500, 7000 * Math.exp(-t / 0.55)) / rate);
            lp = x + (lp - x) * k;
            d[i] += lp * 0.24 * (1 - Math.exp(-t / 0.05)) * Math.exp(-t * 6.9 / 1.5);   // −60 dB in 1.5 s
        }
    });
    return ears;
}
