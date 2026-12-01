// Five texture-free vehicles. Local coordinates: nose +X, side +Z,
// height +Y. Dimensions include mirrors and the taxi lamp. These meshes use
// the same material tags and arrays as the city and its USD export.
import { Mesh, TAG } from './mesh.js';
import { buildUtilityCar } from './utility-cars.js';
import { wheelLayout } from './car-layout.js';

export const CAR_MODELS = Object.freeze([
    { id: 'taxi', name: 'City taxi', size: [4.65, 1.83, 1.5] },
    { id: 'sports', name: 'Sport coupe', size: [4.28, 1.88, 1.24] },
    { id: 'minivan', name: 'Kei van', size: [3.39, 1.55, 1.9] },
    { id: 'suv', name: 'Trail wagon', size: [4.20, 1.93, 1.98] },
    { id: 'truck', name: 'Flatbed truck', size: [5.60, 2.05, 2.35] },
]);
export function carModel(seed) {
    let h = Math.imul(((seed >>> 0) & 65535) + 7920, 0x9e3779b1);
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h ^= h >>> 13;
    // Plenty of everyday vans and taxis; the red coupe is less common.
    const n = (h >>> 0) / 4294967296;
    return CAR_MODELS[n < .5 ? 0 : n < .7 ? 1 : n < .84 ? 2 : n < .93 ? 3 : 4];
}

const INK = 0x20282b, GLASS = 0x35545c, RUBBER = 0x25272a, CHROME = 0xa9b1af;
const GREEN = 0x188b4c, YELLOW = 0xe2b738, WHITE = 0xe4e6df, RED = 0xb6292c, SILVER = 0xbfc6c6;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const shade = (c, f) => [16, 8, 0].reduce((n, shift) => n | Math.min(255, Math.round(((c >> shift) & 255) * f)) << shift, 0);

export function buildCar(mesh, prop, model = carModel(prop.seed), part = 'all') {
    if (model.id === 'suv' || model.id === 'truck') return buildUtilityCar(mesh, prop, model, part);
    let drawing = 'body';
    const { pos, dir, size: [L, W, H] } = prop, taxi = model.id === 'taxi', van = model.id === 'minivan', sport = model.id === 'sports';
    const paint = taxi ? GREEN : sport ? RED : SILVER;
    const at = ([x, z, y]) => [pos[0] + dir[0] * x * L - dir[1] * z * W, pos[1] + y * H, pos[2] + dir[1] * x * L + dir[0] * z * W];
    // Choose outward winding explicitly; Mesh.tri/quad store the reverse of
    // their input order. The same faces work in single-sided USD renderers.
    const face = (points, color, tag = TAG.metal, normal = [0, 0, 1]) => {
        if (part !== 'all' && part !== drawing) return;
        let p = points.map(at);
        const n = [dir[0] * normal[0] - dir[1] * normal[1], normal[2], dir[1] * normal[0] + dir[0] * normal[1]];
        const a = p[1].map((v, i) => v - p[0][i]), b = p[2].map((v, i) => v - p[0][i]);
        const dot = (a[1] * b[2] - a[2] * b[1]) * n[0] + (a[2] * b[0] - a[0] * b[2]) * n[1] + (a[0] * b[1] - a[1] * b[0]) * n[2];
        if (dot > 0) p.reverse();
        mesh.as(tag, () => { for (let i = 1; i < p.length - 1; i++) mesh.tri(p[0], p[i], p[i + 1], color); });
    };
    const box = (x, z, y, dx, dz, dy, color, tag = TAG.metal) => {
        const lo = [x - dx / 2, z - dz / 2, y], hi = [x + dx / 2, z + dz / 2, y + dy];
        for (let axis = 0; axis < 3; axis++) for (const sign of [-1, 1]) {
            const a = (axis + 1) % 3, b = (axis + 2) % 3, n = [0, 0, 0]; n[axis] = sign;
            const points = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => { const p = [...lo]; p[axis] = sign > 0 ? hi[axis] : lo[axis]; p[a] = u ? hi[a] : lo[a]; p[b] = v ? hi[b] : lo[b]; return p; });
            face(points, color, tag, n);
        }
    };
    // Body stations [length, half-width, shoulder height]. The coupe uses broad, straight
    // wedge panels, with a continuous waist and a low, raked greenhouse.
    const stations = van ? [[-.5,.37,.52],[-.46,.43,.55],[.30,.43,.55],[.44,.40,.48],[.5,.34,.40]]
        : taxi ? [[-.5,.36,.48],[-.46,.44,.54],[-.30,.45,.57],[.22,.45,.57],[.42,.43,.52],[.5,.36,.47]]
        : [[-.5,.39,.53],[-.46,.435,.60],[-.30,.45,.635],[-.12,.45,.635],[.16,.45,.62],[.29,.445,.56],[.43,.425,.46],[.5,.39,.405]];
    const section = x => {
        let i = 0; while (i < stations.length - 2 && stations[i + 1][0] < x) i++;
        return mix(stations[i], stations[i + 1], (x - stations[i][0]) / (stations[i + 1][0] - stations[i][0]));
    };
    const wheelR = sport ? .30 : van ? .255 : .295, wheelY = wheelR / H, wheels = van ? [-.31,.30] : [-.30,.29];
    const archR = wheelR + .035, archAt = x => {
        let bottom = .16;
        for (const c of wheels) { const d = (x - c) * L; if (Math.abs(d) <= archR) bottom = Math.max(bottom, wheelY + Math.sqrt(Math.max(0, archR ** 2 - d ** 2)) / H); }
        return bottom;
    };
    const cuts = [...stations.map(s => s[0])];
    for (const c of wheels) for (let i = 0; i <= 10; i++) cuts.push(c + Math.cos(i * Math.PI / 10) * archR / L);
    cuts.sort((a,b) => a-b);
    for (let i = 0; i < cuts.length - 1; i++) {
        if (cuts[i+1]-cuts[i] < 1e-9) continue;
        const a = section(cuts[i]), b = section(cuts[i+1]);
        // Faceted shoulders and bonnet, with a subtle crown along the middle.
        for (const side of [-1,1]) {
            face([[a[0],0,a[2]+.022],[b[0],0,b[2]+.022],[b[0],side*b[1]*.86,b[2]+.012],[a[0],side*a[1]*.86,a[2]+.012]], paint);
            face([[a[0],side*a[1]*.86,a[2]+.012],[b[0],side*b[1]*.86,b[2]+.012],[b[0],side*b[1],b[2]-.035],[a[0],side*a[1],a[2]-.035]], paint, TAG.metal, [0,side,1]);
            face([[a[0],side*a[1],a[2]-.035],[b[0],side*b[1],b[2]-.035],[b[0],side*b[1],Math.min(b[2]-.036,archAt(b[0]))],[a[0],side*a[1],Math.min(a[2]-.036,archAt(a[0]))]], shade(paint,.94), TAG.metal, [0,side,0]);
        }
    }
    for (const end of [-1,1]) {
        const [x,w,h] = section(end*.5);
        face([[x,-w,.16],[x,w,.16],[x,w,h-.035],[x,w*.86,h+.012],[x,0,h+.022],[x,-w*.86,h+.012],[x,-w,h-.035]], paint, TAG.metal, [end,0,0]);
    }
    // The cabin: sill and roof corners, front +X. Inset panes leave real
    // pillars, not a dark box with a roof balanced on it.
    const rear = van ? -.45 : sport ? -.37 : -.29, front = van ? .43 : sport ? .22 : .21;
    const roofRear = van ? -.43 : sport ? -.20 : -.20, roofFront = van ? .27 : sport ? .015 : .11;
    const sill = van ? .54 : sport ? .635 : .575, roof = taxi ? .91 : sport ? .935 : .99, bottomW = van ? .415 : sport ? .413 : .405, topW = van ? .365 : sport ? .34 : .33;
    // The chassis and cabin keep the existing two-level parked-car collision
    // shape. Decorative details do not create extra collision obstacles.
    mesh.solids.push(['box',pos[0],pos[2],dir[0],dir[1],L/2,W*.45,pos[1]+.18,pos[1]+sill*H]);
    const cabinX=(rear+front)*L/2;
    mesh.solids.push(['box',pos[0]+dir[0]*cabinX,pos[2]+dir[1]*cabinX,dir[0],dir[1],(front-rear)*L/2,bottomW*W,pos[1]+sill*H,pos[1]+roof*H]);
    const cabinSide = s => [[rear,s*bottomW,sill],[front,s*bottomW,sill],[roofFront,s*topW,roof-.025],[roofRear,s*topW,roof-.025]];
    const patch = (points, color, normal, margin=.08, tag=TAG.mirror) => {
        const [a,b,c,d] = points;
        const point = (u,v) => mix(mix(a,b,u),mix(d,c,u),v).map((x,i)=>x+normal[i]*.0015);
        face([point(margin,margin),point(1-margin,margin),point(1-margin,1-margin),point(margin,1-margin)],color,tag,normal);
    };
    for (const s of [-1,1]) {
        const q = cabinSide(s); face(q,paint,TAG.metal,[0,s,0]);
        const divider = sport ? .27 : van ? .63 : .47;
        const low = mix(q[0],q[1],divider), high = mix(q[3],q[2],divider);
        patch([q[0],low,high,q[3]],GLASS,[0,s,0]);
        patch([low,q[1],q[2],high],GLASS,[0,s,0]);
    }
    for (const end of [-1,1]) {
        const x = end>0?front:rear, r = end>0?roofFront:roofRear;
        const pane = [[x,-bottomW,sill],[x,bottomW,sill],[r,topW,roof-.025],[r,-topW,roof-.025]];
        face(pane,paint,TAG.metal,[end,0,.4]); patch(pane,GLASS,[end,0,.4],.075);
    }
    const roofEdge=[[roofRear,-topW,roof-.025],[roofFront,-topW,roof-.025],[roofFront,topW,roof-.025],[roofRear,topW,roof-.025]];
    if(sport){
        const crown=[[roofRear+.007,-topW+.012,roof],[roofFront-.007,-topW+.012,roof],[roofFront-.007,topW-.012,roof],[roofRear+.007,topW-.012,roof]];
        face(crown,paint);
        for(let i=0;i<4;i++){const j=(i+1)%4;face([roofEdge[i],roofEdge[j],crown[j],crown[i]],paint);}
    }else{
        face(roofEdge,paint);
        box((roofRear+roofFront)/2,0,roof-.025,roofFront-roofRear,topW*1.85,.025,paint);
    }


    // Tyres and inset alloy wheels: actual circles, including the back faces.
    let wheelIndex = 0;
    for (const x of wheels) for (const side of [-1,1]) {
        drawing = wheelIndex++;
        const z = side*.421, width = .17/W, steps = 16;
        const ring = (r, depth) => Array.from({length:steps},(_,i)=>{const a=i*Math.PI*2/steps;return [x+Math.cos(a)*r/L,z+side*depth,wheelY+Math.sin(a)*r/H];});
        const inner=ring(wheelR,-width/2), outer=ring(wheelR,width/2), lip=ring(wheelR*.79,width/2+.002);
        for(let i=0;i<steps;i++){const j=(i+1)%steps;
            const a=i*Math.PI*2/steps;
            face([inner[i],inner[j],outer[j],outer[i]],RUBBER,TAG.plain,[Math.cos(a),0,Math.sin(a)]);
            face([outer[i],outer[j],lip[j],lip[i]],0x323438,TAG.plain,[0,side,0]);
        }
        face(inner,RUBBER,TAG.plain,[0,-side,0]);
        face(lip,0x454a4e,TAG.metal,[0,side,0]);
        const rim = ring(wheelR*.69,width/2+.003), rimEdge=ring(wheelR*.78,width/2+.003);
        for(let i=0;i<steps;i++){const j=(i+1)%steps;face([rim[i],rim[j],rimEdge[j],rimEdge[i]],CHROME,TAG.metal,[0,side,0]);}
        for(let i=0;i<(sport?5:8);i++){
            const a=i*Math.PI*2/(sport?5:8), coords=(r,t)=>[x+Math.cos(a+t)*r/L,z+side*(width/2+.004),wheelY+Math.sin(a+t)*r/H];
            face([coords(wheelR*.17,-.4),coords(wheelR*.69,-.10),coords(wheelR*.69,.10),coords(wheelR*.17,.4)],CHROME,TAG.metal,[0,side,0]);
        }
        face(ring(wheelR*.18,width/2+.005),CHROME,TAG.metal,[0,side,0]);
    }
    drawing = 'body';
    // Bumpers, grille and plates. The lamps remain non-emissive parked lamps.
    const frontH = section(.5)[2], backH = section(-.5)[2];
    for(const end of [-1,1]){
        const height=end>0?frontH:backH;
        box(end*.493,0,.18,.014,section(end*.5)[1]*1.85,.075,sport?shade(paint,.85):CHROME);
        box(end*.502,0,.22,.003,.18,.075,WHITE,TAG.plain);
        if(end>0)box(.502,0,.32,.003,sport?.24:.25,sport?.055:.09,INK,TAG.plain);
        for(const s of [-1,1]) {
            const slim=sport&&end>0;
            box(end*.502,s*(slim?.255:.25),Math.max(.28,height-.14),.003,slim?.13:.15,sport?.045:.10,end>0?0xd6dfd7:0x962b29,TAG.plain);
            box(end*.504,s*(slim?.335:.33),Math.max(.28,height-.14),.003,slim?.02:.035,sport?.045:.10,0xc89845,TAG.plain);
        }
    }
    for(const s of [-1,1]){
        // Small wing mirrors, door handles, sills. All stay within the declared box.
        box(front-.025,s*.455,sill+.025,.065,.075,.05,paint);
        box(front-.029,s*.495,sill+.033,.04,.004,.028,GLASS,TAG.mirror);
        for(const x of sport?[-.20]:[-.22,.035])box(x,s*(bottomW+.013),sill-.055,.052,.009,.014,CHROME);
        box(0,s*.444,.17,.38,.014,.022,shade(paint,.66));
    }
    if(taxi){
        // Raised white belt, two diagonal yellow door blocks and roof beacon.
        for(const s of [-1,1]){
            box(0,s*.452,.455,.77,.006,.044,WHITE,TAG.plain);
            for(const x of [-.20,.03])face([[x,s*.456,.25],[x+.14,s*.456,.25],[x+.045,s*.456,.445],[x-.08,s*.456,.445]],YELLOW,TAG.plain,[0,s,0]);
            box(-.035,s*.459,.466,.10,.004,.019,0x234b3c,TAG.plain);
        }
        box(-.045,0,.913,.095,.23,.014,INK,TAG.plain);
        box(-.045,0,.927,.075,.19,.055,WHITE,TAG.plain);
        box(-.045,0,.982,.05,.12,.018,GREEN,TAG.plain);
    } else if(sport){
        // Flush pop-up lamp covers follow the bonnet; no oversized rear wing.
        for(const side of [-1,1]){
            const x=.325, a=section(x), b=section(x+.085);
            const cover=(w0,w1,offset,color)=>face([[x,side*w0,a[2]+offset],[x+.085,side*w0,b[2]+offset],[x+.085,side*w1,b[2]+offset-.003],[x,side*w1,a[2]+offset-.003]],color);
            cover(.18,.35,.020,INK);cover(.187,.343,.023,paint);
            // Straight black waist strip, slim sill and two-door shut line.
            for(let i=0;i<cuts.length-1;i++){
                if(cuts[i+1]-cuts[i]<1e-9)continue;
                const a=section(cuts[i]),b=section(cuts[i+1]);
                const ha=Math.min(.535,a[2]-.07),hb=Math.min(.535,b[2]-.07);
                const la=Math.max(ha-.013,archAt(a[0])),lb=Math.max(hb-.013,archAt(b[0]));
                if(la>=ha||lb>=hb)continue;
                face([[a[0],side*(a[1]+.001),la],[b[0],side*(b[1]+.001),lb],[b[0],side*(b[1]+.001),hb],[a[0],side*(a[1]+.001),ha]],INK,TAG.plain,[0,side,0]);
            }
            box(-.035,side*.452,.18,.43,.009,.025,INK,TAG.plain);
            box(-.18,side*.452,.39,.0025,.003,.22,shade(paint,.60));
            box(-.14,side*.453,.575,.045,.005,.021,INK,TAG.plain);
            // Recessed air intake ahead of the rear wheel, a separate dark insert.
            face([[-.23,side*.453,.46],[-.16,side*.453,.46],[-.16,side*.453,.56],[-.23,side*.453,.58]],INK,TAG.plain,[0,side,0]);
            box(-.23,side*.454,.51,.07,.003,.008,shade(paint,.85));
            box(-.504,side*.24,.40,.004,.21,.065,0x963a32,TAG.plain);
            box(-.506,side*.32,.40,.004,.045,.065,0xc78b40,TAG.plain);
            box(-.505,side*.33,.18,.015,.055,.04,INK,TAG.plain);
        }
        // Engine-cover louvers behind the rear glass, inset into the broad deck.
        for(let i=0;i<5;i++){
            const x=-.455+i*.015,h=section(x)[2]+.025;
            box(x,0,h,.009,.62,.006,INK,TAG.plain);
        }
    } else {
        // Sliding-door rail, vertical tail lamps and restrained blue side stripe.
        for(const s of [-1,1]){
            box(-.12,s*.432,.44,.57,.009,.012,INK,TAG.plain);
            box(-.18,s*.435,.29,.48,.006,.021,0x4f738b,TAG.plain);
            box(-.10,s*.437,.315,.25,.006,.012,0x8ea3ae,TAG.plain);
            box(-.08,s*.437,.55,.014,.009,.065,CHROME);
        }
        for(const s of [-1,1])box(-.503,s*.30,.27,.003,.055,.19,0x9e3331,TAG.plain);
    }
    return mesh;
}

// Same geometry as parked cars/export, split for driving. Wheel pivots are local
// axle centres; body and wheels can now move independently without duplicating a model.
export function buildCarParts(seed) {
    const model = carModel(seed), prop = { seed, pos: [0, 0, 0], dir: [0, -1], size: model.size };
    const body = buildCar(new Mesh(), prop, model, 'body');
    const wheels = wheelLayout(model.id, model.size).map((layout, index) => {
        const mesh = buildCar(new Mesh(), prop, model, index);
        for (let i = 0; i < mesh.position.length; i += 3) {
            mesh.position[i] -= layout.w;
            mesh.position[i + 1] -= layout.radius;
            mesh.position[i + 2] += layout.e;
        }
        return { mesh, ...layout };
    });
    return { body, wheels };
}
