// Rugged wagon and cab-over flatbed, in the same vertex-colour format as the city.
import { TAG } from './mesh.js';
import { wheelLayout } from './car-layout.js';
import { TRUCK_BED, deckHeight } from './truck-platform.js';

export function buildUtilityCar(mesh, prop, model, part = 'all') {
    const { pos, dir, size: [L,W,H] } = prop, truck=model.id==='truck';
    const paint=truck?0x528b9a:0xb99b68, roof=truck?0xdadbd2:0x344a43;
    const dark=0x29343a, rubber=0x22282a, glass=0x314e5a, steel=0x939f9c, light=0xe7dfbe;
    let drawing='body';
    const at=([e,w,h])=>[pos[0]+dir[0]*e*L-dir[1]*w*W,pos[1]+h*H,pos[2]+dir[1]*e*L+dir[0]*w*W];
    const face=(points,color,normal=[0,0,1],tag=TAG.metal)=>{
        if(part!=='all'&&part!==drawing)return;
        let p=points.map(at),n=[dir[0]*normal[0]-dir[1]*normal[1],normal[2],dir[1]*normal[0]+dir[0]*normal[1]];
        const a=p[1].map((v,i)=>v-p[0][i]),b=p[2].map((v,i)=>v-p[0][i]);
        if((a[1]*b[2]-a[2]*b[1])*n[0]+(a[2]*b[0]-a[0]*b[2])*n[1]+(a[0]*b[1]-a[1]*b[0])*n[2]>0)p.reverse();
        mesh.as(tag,()=>{for(let i=1;i<p.length-1;i++)mesh.tri(p[0],p[i],p[i+1],color)});
    };
    const box=(e,w,h,de,dw,dh,color,tag=TAG.metal)=>{
        const lo=[e-de/2,w-dw/2,h],hi=[e+de/2,w+dw/2,h+dh];
        for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
            const a=(axis+1)%3,b=(axis+2)%3,n=[0,0,0];n[axis]=sign;
            face([[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>{const q=[...lo];q[axis]=sign>0?hi[axis]:lo[axis];q[a]=u?hi[a]:lo[a];q[b]=v?hi[b]:lo[b];return q}),color,n,tag);
        }
    };
    // A chamfered section sweep, used for continuous body panels rather than stacked boxes.
    const sweep=(stations,color)=>{
        const section=([e,w,bottom,top])=>{const bevel=Math.min(.025,(top-bottom)*.24);return [[e,-w+.025,bottom],[e,w-.025,bottom],[e,w,bottom+bevel],[e,w,top-bevel],[e,w-.025,top],[e,-w+.025,top],[e,-w,top-bevel],[e,-w,bottom+bevel]]};
        const rings=stations.map(section);
        for(let i=0;i<rings.length-1;i++)for(let j=0;j<8;j++){
            const k=(j+1)%8,n=[0,(rings[i][j][1]+rings[i][k][1])/2,(rings[i][j][2]+rings[i][k][2])/2-(stations[i][2]+stations[i][3])/2];
            face([rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k]],color,n);
        }
        face(rings[0],color,[-1,0,0]);face(rings.at(-1),color,[1,0,0]);
    };
    // Solid chassis and a second solid just for the cab: the bed stays open above its floor.
    const deck=TRUCK_BED.height/H;
    mesh.solids.push(['box',pos[0],pos[2],dir[0],dir[1],L*.48,W*.43,pos[1]+.25,pos[1]+(truck?deckHeight({size:prop.size}):.53*H)]);
    const cabCentre=truck?.30:-.08,cabLength=truck?.34:.66,cabBase=truck?.43:.53;
    mesh.solids.push(['box',pos[0]+dir[0]*cabCentre*L,pos[2]+dir[1]*cabCentre*L,dir[0],dir[1],L*cabLength/2,W*.4,pos[1]+cabBase*H,pos[1]+H*.94]);
    // Ladder frame, axle housings and steps remain visible under the raised body.
    for(const side of [-1,1])box(-.02,side*.23,.12,.85,.045,.065,dark);
    const layout=wheelLayout(model.id,prop.size);
    for(const e of [layout[0].e/L,layout[2].e/L])box(e,0,layout[0].radius/H-.025,.035,.81,.05,dark);
    if(truck){
        sweep([[.105,.37,.29,.57],[.14,.425,.27,.60],[.43,.425,.28,.59],[.485,.39,.32,.55]],paint);
        // Open platform: wood planks, metal perimeter, low drop sides and hinges.
        box(-.19,0,deck-.045,.57,.88,.045,0x485553);
        for(let i=0;i<8;i++)box(-.19,-.385+i*.11,deck,.55,.106,.012,i%2?0x967d58:0xa58a61,TAG.wood);
        for(const s of [-1,1]){
            box(-.19,s*.442,deck+.012,.57,.025,.16,0x9eafa8);
            box(-.19,s*.455,deck+.04,.57,.008,.018,0x647970);
            box(-.19,s*.442,deck+.172,.58,.04,.018,0xc0cbc2);
            for(const e of [-.46,-.19,.08]){box(e,s*.461,deck+.012,.012,.014,.177,0x566d66);box(e,s*.47,deck-.035,.026,.02,.033,steel)}
            box(.22,s*.43,.22,.19,.10,.035,dark);
            box(-.02,s*.30,.15,.13,.14,.10,steel);
        }
        for(const e of [-.482,.10]){box(e,0,deck+.012,.018,.89,.16,0xa4b3a9);box(e,0,deck+.172,.026,.92,.018,steel)}
        // Headboard behind the cab, leaving the loading area visibly accessible.
        box(.10,0,deck+.19,.025,.90,.025,dark);
        for(const s of [-1,1])box(.10,s*.43,deck+.19,.025,.025,.22,dark);
        box(.10,0,deck+.39,.025,.89,.025,dark);
    }else{
        // High sills and broad, shallow bonnet; flat rear door ends before the spare tyre.
        sweep([[-.435,.38,.29,.53],[-.39,.435,.28,.56],[.20,.435,.28,.56],[.43,.405,.29,.53],[.48,.365,.32,.50]],paint);
        sweep([[.18,.39,.51,.565],[.40,.375,.49,.55],[.47,.34,.47,.52]],paint);
        for(const s of [-1,1]){box(-.10,s*.444,.23,.61,.07,.038,dark);box(-.09,s*.442,.47,.58,.008,.023,roof)}
    }
    // Cab glass sits inside broad pillars; clipped corners soften the silhouette.
    const back=truck?.115:-.405, front=truck?.465:.21, topBack=truck?.14:-.375, topFront=truck?.415:.115;
    const low=truck?.565:.555, high=truck?.94:.91, wb=truck?.415:.415, wt=truck?.365:.355;
    for(const s of [-1,1]){
        const panel=[[back,s*wb,low],[front,s*wb,low],[topFront,s*wt,high],[topBack,s*wt,high]];
        face(panel,paint,[0,s,0]);
        const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
        const pane=(a,b)=>{const lb=lerp(panel[0],panel[1],a),rb=lerp(panel[0],panel[1],b),lt=lerp(panel[3],panel[2],a),rt=lerp(panel[3],panel[2],b);face([lerp(lb,lt,.10),lerp(rb,rt,.10),lerp(rb,rt,.90),lerp(lb,lt,.90)].map(q=>[q[0],q[1]+s*.002,q[2]]),glass,[0,s,0],TAG.mirror)};
        if(truck)pane(.09,.91);else{pane(.06,.40);pane(.44,.66);pane(.70,.94)}
        box(truck?.22:-.08,s*(wb+.007),low-.05,.045,.012,.018,dark);
        if(!truck)box(-.26,s*(wb+.007),low-.05,.045,.012,.018,dark);
        // Door outline, mirror arms and squarer commercial mirrors.
        box(front-.05,s*.451,low+.045,.015,.10,.012,dark);
        box(front-.05,s*.485,low+.05,.045,.025,truck?.095:.04,dark);
        box(front-.051,s*.499,low+.057,.034,.003,truck?.075:.025,glass,TAG.mirror);
    }
    for(const end of [-1,1]){
        const lo=end>0?front:back,hi=end>0?topFront:topBack;
        face([[lo,-wb,low],[lo,wb,low],[hi,wt,high],[hi,-wt,high]],paint,[end,0,.3]);
        const b=low+.035,t=high-.035,blend=(v)=>(v-low)/(high-low),x=v=>lo+(hi-lo)*blend(v)+end*.002,w=v=>wb+(wt-wb)*blend(v)-.04;
        face([[x(b),-w(b),b],[x(b),w(b),b],[x(t),w(t),t],[x(t),-w(t),t]],glass,[end,0,.3],TAG.mirror);
        if(end>0){for(const s of [-1,1])box(lo+.003,s*.19,low+.03,.008,.15,.009,dark)}
    }
    sweep([[topBack-.012,wt+.012,high-.015,high+.025],[topFront+.012,wt+.012,high-.015,high+.025]],roof);
    // Fender arcs clear the round tyre instead of drawing wheels on top of a solid side panel.
    for(const wheel of layout){
        const e=wheel.e/L,s=Math.sign(wheel.w),r=wheel.radius,half=r+.075;
        for(let i=0;i<8;i++){
            const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
            const q=(angle,radius,w)=>[e+Math.cos(angle)*radius/L,w,(r+Math.sin(angle)*radius)/H];
            face([q(a,r+.025,s*.43),q(b,r+.025,s*.43),q(b,half,s*.46),q(a,half,s*.46)],dark,[0,s,1]);
            face([q(a,half,s*.46),q(b,half,s*.46),q(b,half,s*.40),q(a,half,s*.40)],dark,[0,s,1]);
        }
    }
    // Round headlights for the wagon; paired rectangular commercial lights for the truck.
    box(.483,0,truck?.32:.33,.022,.79,.085,dark);
    box(.496,0,truck?.415:.425,.008,.45,.105,truck?0xd3d7cd:dark);
    for(let i=0;i<5;i++)box(.501,-.18+i*.09,truck?.435:.44,.004,.023,.055,truck?dark:steel);
    for(const s of [-1,1]){
        if(truck){box(.492,s*.29,.405,.012,.14,.075,light,TAG.plain);box(.499,s*.355,.40,.012,.03,.04,0xd49343,TAG.plain)}
        else{
            const disc=(radius,x,color)=>face(Array.from({length:12},(_,i)=>[x,s*.29+Math.cos(i*Math.PI/6)*radius/W,.46+Math.sin(i*Math.PI/6)*radius/H]),color,[1,0,0],TAG.plain);
            disc(.115,.489,dark);disc(.087,.492,light);
            box(.49,s*.36,.39,.012,.04,.028,0xc7893c,TAG.plain);
        }
        box(truck?-.493:-.44,s*.32,truck?.28:.38,.018,.11,.07,0xa84d40,TAG.plain);
        if(truck)box(-.32,s*.42,.05,.08,.10,.14,rubber,TAG.plain);
    }
    box(truck?-.49:-.444,0,.21,.025,.80,.045,dark);
    box(.501,0,.34,.008,.14,.043,0xd5d6ca,TAG.plain);
    if(!truck){
        // Tailgate-mounted spare: the fifth wheel is fixed to the body.
        const ring=(x,r)=>Array.from({length:16},(_,i)=>[x,Math.cos(i*Math.PI/8)*r/W,.57+Math.sin(i*Math.PI/8)*r/H]);
        const a=ring(-.443,.34),b=ring(-.493,.34);for(let i=0;i<16;i++){const j=(i+1)%16;face([a[i],a[j],b[j],b[i]],rubber,[-1,0,0],TAG.plain)}
        face(b,rubber,[-1,0,0],TAG.plain);face(ring(-.495,.22),steel,[-1,0,0]);face(ring(-.497,.08),dark,[-1,0,0]);
        for(const s of [-1,1])box(-.12,s*.29,.945,.48,.025,.025,dark);
        for(const e of [-.31,.07])box(e,0,.925,.022,.62,.02,dark);
    }
    // Four independently animated road wheels. Axle locations share the physics definition.
    layout.forEach((wheel,index)=>{
        drawing=index;
        const e=wheel.e/L,w=wheel.w/W,r=wheel.radius,s=Math.sign(w),width=truck?.23:.27;
        const ring=(radius,side)=>Array.from({length:16},(_,i)=>[e+Math.cos(i*Math.PI/8)*radius/L,w+side/W,(r+Math.sin(i*Math.PI/8)*radius)/H]);
        const a=ring(r,-width/2),b=ring(r,width/2);
        for(let i=0;i<16;i++){const j=(i+1)%16;const n=[Math.cos(i*Math.PI/8),0,Math.sin(i*Math.PI/8)];face([a[i],a[j],b[j],b[i]],i%2?rubber:0x323937,n,TAG.plain)}
        face(a,rubber,[0,-1,0],TAG.plain);face(b,rubber,[0,1,0],TAG.plain);
        face(ring(r*.64,s*(width/2+.003)),steel,[0,s,0]);
        face(ring(r*.23,s*(width/2+.006)),dark,[0,s,0]);
        for(let i=0;i<6;i++){
            const angle=i*Math.PI/3,ce=e+Math.cos(angle)*r*.43/L,cy=(r+Math.sin(angle)*r*.43)/H;
            face(Array.from({length:6},(_,j)=>[ce+Math.cos(j*Math.PI/3)*.028/L,w+s*(width/2+.008)/W,cy+Math.sin(j*Math.PI/3)*.028/H]),dark,[0,s,0]);
        }
    });
    return mesh;
}
