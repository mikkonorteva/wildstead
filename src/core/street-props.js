import { TAG } from './mesh.js';

// Small street objects, in the same local frame as standIns: +w is the front.
// Profiles keep the silhouette at distance; near detail adds hardware, not extra materials.
const dark = 0x303736, ivory = 0xe5e2d7;
export function propKit({ mesh, at, box }) {
    const face = (x0, x1, y0, y1, w, color, tag = TAG.plain) => mesh.as(tag, () =>
        mesh.quad(at(x1, typeof w === 'function' ? w(y0) : w, y0), at(x0, typeof w === 'function' ? w(y0) : w, y0), at(x0, typeof w === 'function' ? w(y1) : w, y1), at(x1, typeof w === 'function' ? w(y1) : w, y1), color));
    // Horizontal chamfered rectangle, CCW in plan. Rows are [height, halfX, halfW].
    const body = (x, w, rows, bevel, color, tag = TAG.plain, cap = true) => {
        const rings = rows.map(([h, X, W]) => {
            const b = Math.min(bevel, X * .4, W * .4);
            return (b > 0 ? [[-X+b,-W],[X-b,-W],[X,-W+b],[X,W-b],[X-b,W],[-X+b,W],[-X,W-b],[-X,-W+b]] : [[-X,-W],[X,-W],[X,W],[-X,W]]).map(([e,z]) => at(x+e,w+z,h));
        });
        mesh.as(tag, () => {
            for (let k=1;k<rings.length;k++) for(let i=0;i<rings[k].length;i++) {
                const j=(i+1)%rings[k].length; mesh.quad(rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i],color);
            }
            if(cap) mesh.fan(at(x,w,rows.at(-1)[0]),rings.at(-1),color);
        });
    };
    const lathe = (x,w,rows,color,tag=TAG.plain,n=12,cap=false) => mesh.as(tag,()=>{
        const rings=rows.map(([h,r])=>Array.from({length:n},(_,i)=>at(x+Math.cos(i*2*Math.PI/n)*r,w+Math.sin(i*2*Math.PI/n)*r,h)));
        for(let k=1;k<rings.length;k++) for(let i=0;i<n;i++) {
            const j=(i+1)%n; mesh.quad(rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i],color);
        }
        if(cap) mesh.fan(at(x,w,rows.at(-1)[0]),rings.at(-1),color);
    });
    const rod = (a,b,r,color,tag=TAG.wood,n=6) => {
        const delta=b.map((v,i)=>v-a[i]), length=Math.hypot(...delta), d=delta.map(v=>v/length);
        const side=Math.abs(d[1])<.9?[d[2],0,-d[0]]:[1,0,0], sl=Math.hypot(...side), u=side.map(v=>v/sl);
        const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
        const ring=p=>Array.from({length:n},(_,i)=>p.map((c,k)=>c+r*(u[k]*Math.cos(i*2*Math.PI/n)+v[k]*Math.sin(i*2*Math.PI/n))));
        const A=ring(a),B=ring(b);
        mesh.as(tag,()=>{for(let i=0;i<n;i++){const j=(i+1)%n;mesh.quad(A[j],A[i],B[i],B[j],color);}mesh.fan(b,[...B].reverse(),color);});
    };
    return {face,body,lathe,rod,box};
}

export function buildBin(o) {
    const {mesh,at,box,long:L,wide:W,tall:H,color,full}=o, {body,face,rod}=propKit(o);
    body(0,.015,[[full?.065:0,L*.37,W*.32],[H-.11,L*.46,W*.43]],full?.025:0,color);
    body(0,0,[[H-.12,L*.5,W*.5],[H-.075,L*.5,W*.5],[H-.045,L*.46,W*.46]],full?.025:0,dark);
    if(!full)return;
    // Wheels run across the back axle; their outer faces stay inside the placement box.
    for(const sign of [-1,1]) {
        rod(at(sign*(L*.5-.065),-W*.30,.085),at(sign*(L*.5-.012),-W*.30,.085),.085,0x242927,TAG.plain,12);
        rod(at(sign*(L*.5-.013),-W*.30,.085),at(sign*(L*.5-.008),-W*.30,.085),.029,0x8b9690,TAG.metal,10);
        box(TAG.plain,sign*L*.28,-W*.44,.035,.025,H-.11,H,color);
        box(TAG.plain,sign*L*.36,W*.34,.015,.018,0,.13,dark);
    }
    // A grippable front lip and a separate rear handle, with daylight underneath.
    box(TAG.plain,0,W*.465,.12,.017,H-.10,H-.066,color);
    box(TAG.plain,0,-W*.465,.14,.017,H-.025,H,dark);
    for(const x of [-L*.32,L*.32]) box(TAG.plain,x,-W*.43,.013,.018,.19,H-.19,color);
    const front=y=>.015+W*(.32+.11*(y-.065)/(H-.175))+.002;
    face(-.09,.09,H*.55,H*.7,front,ivory);
    face(-.055,.055,H*.61,H*.65,y=>front(y)+.001,0x56715e);
}

export function buildCabinet(o) {
    const {mesh,at,box,long:L,wide:W,tall:H,color,full}=o, {body,face}=propKit(o);
    body(0,0,[[0,L/2,W/2],[.12,L/2,W/2]],.018,0x96968e,TAG.concrete);
    body(0,-.015,[[.12,L/2-.025,W/2-.035],[H-.055,L/2-.025,W/2-.035]],full?.022:0,color);
    body(0,0,[[H-.055,L/2,W/2],[H-.025,L/2,W/2],[H,L/2-.025,W/2-.025]],full?.02:0,color);
    const front=W/2-.043;
    face(-L/2+.05,L/2-.05,.16,H-.09,front,dark);
    if(!full) {face(-L/2+.06,-.006,.17,H-.10,front+.002,color);face(.006,L/2-.06,.17,H-.10,front+.002,color);return;}
    for(const sign of [-1,1]) {
        const x=sign*L*.235;
        body(x,front-.005,[[.175,L*.235-.014,.013],[H-.105,L*.235-.014,.013]],.008,color);
        for(const y of [.3,H-.24]) box(TAG.metal,sign*(L/2-.065),front+.015,.014,.012,y,y+.08,0x8f9791);
        box(TAG.plain,sign*.045,front+.015,.018,.004,H*.46,H*.57,dark);
        box(TAG.metal,sign*.045,front+.029,.009,.01,H*.48,H*.55,0xc2c7bd);
        // Dark recess with folded metal louvres, rather than lines painted on the door.
        face(x-.13,x+.13,.26,.43,front+.009,dark);
        for(let k=0;k<5;k++) {
            const y=.28+k*.03;
            mesh.as(TAG.plain,()=>mesh.quad(at(x+.137,front+.012,y),at(x-.137,front+.012,y),at(x-.137,front+.029,y+.017),at(x+.137,front+.029,y+.017),color));
        }
    }
    // A legible electrical warning mark, not pseudo-text.
    const x=-L*.235, y=H*.72, w=front+.01;
    mesh.as(TAG.plain,()=>mesh.tri(at(x-.075,w,y-.05),at(x,w,y+.075),at(x+.075,w,y-.05),0xd7b85c));
    mesh.as(TAG.plain,()=>{
        mesh.tri(at(x+.016,w+.001,y+.044),at(x-.022,w+.001,y-.005),at(x+.012,w+.001,y-.005),dark);
        mesh.tri(at(x-.012,w+.001,y+.002),at(x+.022,w+.001,y+.002),at(x-.016,w+.001,y-.036),dark);
    });
    face(L*.12,L*.34,H*.7,H*.76,front+.01,ivory);
}

export function buildRecycle(o) {
    const {mesh,at,box,long:L,wide:W,tall:H,colors,full}=o, {body,face,lathe}=propKit(o);
    for(let k=0;k<2;k++) {
        const x=(k-.5)*L*.5, X=L*.235, Z=W*.48, color=colors[k];
        if(!full) {
            body(x,0,[[.02,X*.91,Z*.88],[H*.75,X,Z]],0,color);
            body(x,0,[[H*.75,X,Z],[H,.08,.08]],0,ivory);
            mesh.as(TAG.plain,()=>mesh.fan(at(x,0,H+.001),Array.from({length:8},(_,i)=>at(x+Math.cos(i*Math.PI/4)*.066,Math.sin(i*Math.PI/4)*.066,H+.001)),dark));
            continue;
        }
        body(x,0,[[.02,X*.91,Z*.88],[H*.75,X,Z]],full?.035:.015,color);
        body(x,0,[[0,X*.92,Z*.9],[.05,X*.94,Z*.92]],.025,dark);
        // Shoulder has a real opening: connect the rectangular rim to a circular throat.
        const n=full?16:8, radius=.068, top=H-.012, low=H*.75;
        const outside=[],inside=[];
        for(let i=0;i<n;i++) {
            const a=i*2*Math.PI/n, c=Math.cos(a),s=Math.sin(a), scale=1/Math.max(Math.abs(c)/X,Math.abs(s)/Z);
            outside.push(at(x+c*scale,s*scale,low));inside.push(at(x+c*radius,s*radius,top));
        }
        mesh.as(TAG.plain,()=>{for(let i=0;i<n;i++){const j=(i+1)%n;mesh.quad(outside[i],outside[j],inside[j],inside[i],ivory);}});
        lathe(x,0,[[top,.068],[H,.075],[H,.086],[H-.012,.09]],color,TAG.plain,n);
        lathe(x,0,[[top,.068],[H-.10,.061]],dark,TAG.plain,n,true);
        if(!full)continue;
        const front=y=>Z*(.88+.12*(y-.02)/(H*.75-.02))+.002;
        face(x-.08,x+.08,H*.48,H*.65,front,ivory);
        const f=y=>front(y)+.001;
        // Can and bottle silhouettes distinguish the two streams without another image.
        if(k===0) {face(x-.026,x+.026,H*.515,H*.61,f,color);face(x-.032,x+.032,H*.61,H*.62,f,color);}
        else {face(x-.024,x+.024,H*.515,H*.59,f,color);face(x-.011,x+.011,H*.59,H*.625,f,color);}
        face(x-.05,x+.05,.11,.129,front,dark);
    }
}

// Same four birch twig regions used by the city's hedges; v=0 is the top of the source image.
const TWIGS=[[.40,.70,.2,.6],[.70,1,.2,.6],[.40,.70,.6,1],[.70,1,.6,1]];
export function buildPlant(o) {
    const {mesh,at,long:L,tall:H,color,full,random}=o, {lathe,rod}=propKit(o);
    const pot=o.potHeight ?? Math.min(.4,H*.38), r=L*.43, n=full?16:6;
    if(o.container !== false) {
        lathe(0,0,full ? [[.015,r*.68],[pot*.12,r*.72],[pot*.88,r*.96],[pot*.89,r],[pot,r],[pot,r*.84],[pot*.84,r*.82]] : [[0,r*.68],[pot,r],[pot,r*.84],[pot*.84,r*.82]],color,TAG.concrete,n);
        if(full)lathe(0,0,[[0,r*.66],[.015,r*.68]],color,TAG.concrete,n,true);
        lathe(0,0,[[pot*.83,r*.81],[pot*.835,r*.81]],0x453e2f,TAG.earth,n,true);
    }
    const base=pot*.83, stemTop=Math.max(base+.025,H*.87);
    rod(at(0,0,base),at(.015,0,stemTop),Math.min(.014,L*.035),0x7b694d,TAG.wood,full?7:4);
    const count=full?15:7;
    for(let i=0;i<count;i++) {
        const t=i/(count-1), a=i*2.39996+random(40)*6.28;
        const start=base+(H-base)*(.08+.52*t), len=(H-base)*(.50-.16*t);
        const spread=L*(.64-.32*t), root=[Math.cos(a)*L*.025,Math.sin(a)*L*.025,start];
        const tip=[Math.cos(a)*spread,Math.sin(a)*spread,Math.min(H,start+len)];
        if(full)rod(at(...root),at(...root.map((v,k)=>v+(tip[k]-v)*.55)),.004,0x7b694d,TAG.wood,5);
        const width=L*(.76-.22*t), ux=-Math.sin(a),uz=Math.cos(a);
        const [u0,u1,v0,v1]=TWIGS[Math.floor(random(i+70)*4)];
        const points=[at(root[0]-ux*width/2,root[1]-uz*width/2,root[2]),at(root[0]+ux*width/2,root[1]+uz*width/2,root[2]),
            at(tip[0]+ux*width/2,tip[1]+uz*width/2,tip[2]),at(tip[0]-ux*width/2,tip[1]-uz*width/2,tip[2])];
        mesh.as(TAG.prop_leaf,()=>mesh.quad(...points,0xffffff,[u0,v1,u1,v1,u1,v0,u0,v0]));
    }
}
