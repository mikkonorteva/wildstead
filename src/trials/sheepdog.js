// THE SHEEPDOG: a field, a pen in the north of it, and seven of them. One is the dog oneself: they go away from one, and keep
// together. The paper says six. The seventh is hardly afraid, looks at one all the time, and has buttons.
// Rules only (sheepdogview.js draws it). Metres from the middle of the field, z to the south.
export const FIELD = { x: 12, z: 12 }, PEN = { x0: -4.2, x1: 4.2, z0: -11.6, z1: -6 }, GATE = 1.8, SHEEP = 6, ODD = 6;
export const FEAR = 5.2, FEAR_ODD = 2.1, FAST = 3.3, BARK = 9;
const STARTS = [[1, 3], [2.4, 2.2], [0.2, 4.6], [3.6, 3.8], [1.8, 5], [-1, 3.2], [3, 0.6]], R = 0.45;
export const fresh = () => STARTS.map(([x, z], i) => ({ x, z, vx: 0, vz: 0, yaw: i * 1.7, t: i * 2.3, odd: i === ODD, afraid: 0 }));
// what cannot be gone through: the fence round the pen, open in the middle of its south side
const WALLS = [[PEN.x0, PEN.z0, PEN.x0, PEN.z1], [PEN.x1, PEN.z0, PEN.x1, PEN.z1], [PEN.x0, PEN.z0, PEN.x1, PEN.z0], [PEN.x0, PEN.z1, -GATE, PEN.z1], [GATE, PEN.z1, PEN.x1, PEN.z1]];
const blocked = (x, z) => Math.abs(x) > FIELD.x - R || Math.abs(z) > FIELD.z - R || WALLS.some(([a, b, c, d]) => x > a - R && x < c + R && z > b - R && z < d + R);
export const penned = (s) => s.x > PEN.x0 && s.x < PEN.x1 && s.z > PEN.z0 && s.z < PEN.z1 - 0.2;
export const inside = (flock) => ({ sheep: flock.filter(s => !s.odd && penned(s)).length, odd: flock.some(s => s.odd && penned(s)) });
// A moment of it. dog: { x, z } or null (nobody in the field); bark: this moment
export function step(flock, dog, dt, bark = false) {
    return flock.map((s, i) => {
        const o = { ...s, t: s.t + dt }, dx = dog ? s.x - dog.x : 0, dz = dog ? s.z - dog.z : 0, d = dog ? Math.hypot(dx, dz) || 1e-6 : 1e9;
        const near = s.odd ? FEAR_ODD : FEAR, f = bark && d < BARK && !s.odd ? 1 : Math.max(0, 1 - d / near); o.afraid = Math.max(f, s.afraid - dt * (s.odd ? 2 : 0.9));
        let x = 0, z = 0;
        if (f > 0) { x += dx / d * (0.7 + f * 1.6); z += dz / d * (0.7 + f * 1.6); }
        let n = 0, mx = 0, mz = 0;
        for (const [j, q] of flock.entries()) if (j !== i) { const ax = s.x - q.x, az = s.z - q.z, far = Math.hypot(ax, az) || 1e-6; if (far < 1.15) { x += ax / far * (1.15 - far) * 2.4; z += az / far * (1.15 - far) * 2.4; } if (far < 7 && !q.odd && penned(q) === penned(s)) { n++; mx += q.x; mz += q.z; } }
        if (n && o.afraid > 0.05) { const ax = mx / n - s.x, az = mz / n - s.z, far = Math.hypot(ax, az); if (far > 1) { x += ax / far * 0.75; z += az / far * 0.75; } }
        // not afraid: a step now and then, and the grass; the odd one comes a little nearer instead, when nobody is by it
        if (o.afraid < 0.05) { if (s.odd) { if (d > 4.5 && d < 60) { x -= dx / d * 0.28; z -= dz / d * 0.28; } } else if (Math.sin(o.t * 0.7) > 0.8) { x += Math.sin(o.t * 0.31 + i) * 0.25; z += Math.cos(o.t * 0.27 + i * 2) * 0.25; } }
        const want = Math.hypot(x, z), most = s.odd ? 2.2 : FAST, k = want > 1e-6 ? Math.min(want * 1.5, most) / want : 0, ease = Math.min(1, dt * 6);
        o.vx = s.vx + (x * k - s.vx) * ease; o.vz = s.vz + (z * k - s.vz) * ease;
        if (!blocked(s.x + o.vx * dt, s.z + o.vz * dt)) { o.x += o.vx * dt; o.z += o.vz * dt; }
        else if (!blocked(s.x + o.vx * dt, s.z)) { o.x += o.vx * dt; o.vz = 0; }
        else if (!blocked(s.x, s.z + o.vz * dt)) { o.z += o.vz * dt; o.vx = 0; }
        else { o.vx = 0; o.vz = 0; }
        const v = Math.hypot(o.vx, o.vz), yaw = s.odd ? (dog ? Math.atan2(dx, dz) : s.yaw) : v > 0.12 ? Math.atan2(-o.vx, -o.vz) : s.yaw;   // (yaw 0 looks north)
        o.yaw = s.yaw + Math.atan2(Math.sin(yaw - s.yaw), Math.cos(yaw - s.yaw)) * Math.min(1, dt * 7); return o;
    });
}
