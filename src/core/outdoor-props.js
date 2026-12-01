import { TAG } from './mesh.js';
import { propKit, buildPlant } from './street-props.js';

const iron = 0x424943, timber = 0x997650, edge = 0x72563a, cream = 0xe5dfcf;
const tint = (hex, f) => [16,8,0].reduce((c,shift) => c | Math.min(255,Math.round(((hex>>>shift)&255)*f))<<shift,0);

// Everything is ordinary opaque geometry, except planter twigs which share the tree atlas.
// The local frame and seeded palette come from standIns; exports use these same builders.
export function buildOutdoor(kind, o) {
    const {mesh,at,box,long:L,wide:W,tall:H,full,pick,random,palette:P}=o;
    const {body,lathe,rod,face}=propKit(o);
    const tube=(a,b,r=.014,c=iron)=>rod(at(...a),at(...b),r,c,TAG.plain,full?6:4);
    const cyl=(x,w,rows,c,tag=TAG.plain,cap=true,n=full?12:6)=>lathe(x,w,rows,c,tag,n,cap);
    const block=(x,w,dx,dw,y0,y1,c,tag=TAG.plain)=>box(tag,x,w,dx,dw,y0,y1,c);
    const ball=(x,w,y,r,c,n=full?8:5)=>cyl(x,w,[[y-r*.72,r*.48],[y-r*.25,r],[y+r*.35,r*.94],[y+r*.72,r*.42]],c,TAG.plain,true,n);
    const slab=(x,w,dx,dw,y0,y1,c,tag=TAG.plain)=>body(x,w,[[y0,dx-.006,dw-.006],[y0+.006,dx,dw],[y1-.006,dx,dw],[y1,dx-.006,dw-.006]],.016,c,tag);

    if(kind==='table') {
        const wood=pick([0xb49770,0xa8825a,0x8c7052,0xc1ab88],3), frame=pick([0x394943,0x494b49,0x5b665b],4);
        cyl(0,0,full?[[.707,.267],[.715,.286],[.743,.286],[.75,.274]]:[[.71,.28],[.75,.28]],wood,TAG.wood);
        tube([0,0,.07],[0,0,.716],.027,frame);
        for(let j=0;j<4;j++) {const a=j*Math.PI/2+Math.PI/4;tube([0,0,.12],[Math.cos(a)*.235,Math.sin(a)*.235,.018],.018,frame);}
        for(const sign of [-1,1]) {
            const x=sign*.49;
            // A lightly splayed tubular frame and curved, open back rather than a solid upright slab.
            for(const z of [-.148,.148]) for(const s of [-1,1]) {
                tube([x+s*.155,z*1.10,.014],[x+s*.125,z,.435],.012,frame);
            }
            if(full) {
                for(let j=0;j<5;j++) block(x,-.146+j*.073,.167,.031,.429,.452,wood,TAG.wood);
                for(const z of [-.147,.147]) {
                    tube([x+sign*.125,z,.415],[x+sign*.174,z,.82],.011,frame);
                    tube([x-.12,z,.28],[x+.12,z,.28],.009,frame);
                }
                for(const y of [.59,.68,.77]) for(let j=0;j<3;j++) {
                    const z=-.17+j*.113, z1=z+.108;
                    const xx=v=>x+sign*(.158+.024*(1-(v/.18)**2)+(y-.7)*.08);
                    mesh.as(TAG.wood,()=>{
                        const a=at(xx(z),z,y),b=at(xx(z1),z1,y),c=at(xx(z1)+sign*.005,z1,y+.064),d=at(xx(z)+sign*.005,z,y+.064);
                        mesh.quad(a,b,c,d,wood); // double-sided city material keeps thin bent wooden slats inexpensive
                    });
                }
            } else {
                block(x,0,.17,.18,.43,.45,wood,TAG.wood);
                block(x+sign*.17,0,.014,.17,.59,.83,wood,TAG.wood);
            }
        }
        if(H<1.5)return;
        const cloth=pick([0x647b68,0xb39169,0x916f65,0x62778b,0xddd2b6],6), segments=full?16:8, radius=1.01;
        const ring=(r,y,sag=0)=>Array.from({length:segments},(_,i)=>{const a=i*Math.PI*2/segments;return at(Math.cos(a)*r,Math.sin(a)*r,y-(i%2)*sag);});
        const outer=ring(radius,H-.37,full?.035:0), middle=ring(.60,H-.14,full?.015:0), top=ring(.065,H-.018);
        mesh.as(TAG.fabric,()=>{
            for(let j=0;j<segments;j++) {
                const k=(j+1)%segments,c=tint(cloth,Math.floor(j/(full?2:1))%2?1:.91);
                mesh.quad(outer[j],outer[k],middle[k],middle[j],c);
                mesh.quad(middle[j],middle[k],top[k],top[j],c);
                if(full)mesh.quad(outer[k],outer[j],outer[j].map((v,i)=>v-(i===1?.065:0)),outer[k].map((v,i)=>v-(i===1?.065:0)),tint(c,.92));
            }
            mesh.fan(at(0,0,H-.005),top,cloth);
        });
        tube([0,0,.75],[0,0,H-.02],.018,timber);
        if(full) {
            cyl(0,0,[[H-.70,.032],[H-.62,.032]],edge);
            for(let j=0;j<8;j++) {
                const a=j*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
                tube([0,0,H-.055],[c*.60,s*.60,H-.153],.007,edge);
                tube([c*.60,s*.60,H-.153],[c*.994,s*.994,H-.38],.007,edge);
                tube([0,0,H-.66],[c*.57,s*.57,H-.175],.006,edge);
            }
        }
        return;
    }
    if(kind==='stall') {
        for(const x of [-L*.43,L*.43])for(const z of [-W*.39,W*.39])tube([x,z,.003],[x*.96,z*.96,.69],full?.025:.022,timber);
        block(0,0,L/2,W/2,.64,.69,timber,TAG.wood);
        block(0,-W*.39,L*.44,.021,.35,.39,edge,TAG.wood);
        if(full) {
            for(const z of [-W*.4,W*.4])block(0,z,L*.45,.022,.54,.64,edge,TAG.wood);
            for(let j=0;j<5;j++)block(0,-W*.28+j*W*.14,L*.43,.035,.23,.255,timber,TAG.wood);
        }
        const fruit=[0xa7533e,0xb69b46,0x809754,0xc18440];
        for(let k=0;k<4;k++) {
            const x=-L/2+(k+.5)*L/4, half=L/8-.018;
            block(x,0,half,W*.40,.69,.713,edge,TAG.wood);
            if(full)for(const z of [-W*.41,W*.41])block(x,z,half,.012,.71,.79,timber,TAG.wood);
            if(full)for(const a of [-1,1])block(x+a*half,0,.012,W*.41,.71,.79,timber,TAG.wood);
            if(full) {
                for(let j=0;j<4;j++) {
                    const px=x+(j%2-.5)*.115,pz=(Math.floor(j/2)-.5)*.22;
                    ball(px,pz,.78,.061,fruit[k],6);
                    tube([px,pz,.82],[px+.003,pz,.846],.005,edge);
                }
                block(x,W*.432,.055,.008,.73,.77,cream);
                face(x-.028,x+.028,.743,.75,W*.432+.009,edge);
            } else block(x,0,half-.018,W*.31,.715,.81,fruit[k]);
        }
        return;
    }
    if(kind==='crates') {
        const count=Math.round(H/.31),color=pick(P.crates,3);
        for(let j=0;j<count;j++) {
            const y=j*.31;
            block(0,0,L*.48,W*.48,y,y+.026,color);
            if(!full) {block(0,0,L/2,W/2,y+.026,y+.29,color);continue;}
            for(const x of [-L*.47,L*.47])for(const z of [-W*.45,W*.45])block(x,z,.016,.017,y+.025,y+.295,color);
            for(const h of [.07,.14,.27]) {
                for(const z of [-W*.48,W*.48])block(0,z,L/2,.009,y+h,y+h+.023,color);
                for(const x of [-L*.48,L*.48])block(x,0,.009,W/2,y+h,y+h+.023,color);
            }
            // Open gaps and two handholds; reinforcing vertical ribs are actual geometry.
            for(const x of [-L*.25,0,L*.25])for(const z of [-W*.48,W*.48])block(x,z,.009,.013,y+.027,y+.19,color);
            for(const z of [-W*.24,W*.24])for(const x of [-L*.48,L*.48])block(x,z,.013,.009,y+.027,y+.19,color);
        }
        return;
    }
    if(kind==='rack') {
        const rail=0x9baba8;
        for(const x of [-L*.46,L*.46]) {
            tube([x,0,.045],[x,0,H-.025],.017,rail);
            tube([x,-W*.44,.065],[x,W*.44,.065],.021,rail);
            if(full)for(const z of [-W*.36,W*.36])cyl(x,z,[[0,.032],[.045,.032]],iron,TAG.plain,true,6);
        }
        tube([-L*.46,0,H-.025],[L*.46,0,H-.025],.018,rail);
        for(let k=0;k<(full?5:4);k++) {
            const x=-L*.32+k*L*.64/(full?4:3), top=H-.18, low=top-.62-random(20+k)*.14,c=pick(P.clothes,30+k);
            const outline=[[-.07,top],[-.15,top-.07],[-.225,top-.22],[-.16,top-.26],[-.125,top-.17],[-.125,low],[.125,low],[.125,top-.17],[.16,top-.26],[.225,top-.22],[.15,top-.07],[.07,top]];
            // Garments hang perpendicular to the rail: the silhouette remains visible from either side.
            const front=outline.map(([z,y])=>at(x+.018,z,y)), back=outline.map(([z,y])=>at(x-.018,z,y));
            mesh.as(TAG.fabric,()=>{
                // Triangulate the concave shirt in its own 2D plane, rather than filling a fan over the sleeves.
                const tris=shirtTriangles;
                for(let i=0;i<tris.length;i+=3)for(const side of [front,back])mesh.tri(side[tris[i]],side[tris[i+1]],side[tris[i+2]],c);
                if(full)for(let i=0;i<outline.length;i++){const j=(i+1)%outline.length;mesh.quad(front[i],back[i],back[j],front[j],tint(c,.85));}
            });
            if(full) {tube([x,-.15,top-.065],[x,0,top+.035],.005,edge);tube([x,0,top+.035],[x,.15,top-.065],.005,edge);tube([x,0,top+.035],[x,0,H-.028],.005,rail);}
        }
        return;
    }
    if(kind==='board') {
        const chalk=pick(P.board,3), half=L*.43;
        for(const s of [-1,1]) {
            const z=y=>s*(W*.46*(1-y/H)+.018);
            const point=(x,y)=>at(x,z(y),y);
            mesh.as(TAG.plain,()=>mesh.quad(point(half,.17),point(-half,.17),point(-half,H-.065),point(half,H-.065),chalk));
            for(const x of [-half-.017,half+.017])tube([x,s*W*.48,.008],[x,s*.018,H-.008],.021,timber);
            for(const y of [.15,H-.05])tube([-half,z(y),y],[half,z(y),y],.018,timber);
            if(full) {
                const mark=(x0,x1,y0,y1,c)=>mesh.as(TAG.plain,()=>mesh.quad(at(x1,z(y0)+s*.002,y0),at(x0,z(y0)+s*.002,y0),at(x0,z(y1)+s*.002,y1),at(x1,z(y1)+s*.002,y1),c));
                mark(-.13,.13,.70,.714,cream);
                // A cup pictogram and menu strokes, deliberately no tiny fake lettering.
                mark(-.065,.045,.52,.61,cream);mark(.05,.078,.55,.60,cream);
                for(let j=0;j<3;j++){mark(-.14,.07-j*.018,.29+j*.055,.298+j*.055,cream);mark(.11,.14,.29+j*.055,.298+j*.055,0xb39c6a);}
            }
        }
        if(full)for(const x of [-half,half])tube([x,-W*.27,H*.48],[x,W*.27,H*.48],.007,iron);
        return;
    }
    if(kind==='drum') {
        const c=pick(P.drums,3),r=L*.48;
        cyl(0,0,full?[[.018,r*.94],[.04,r],[H-.04,r],[H-.018,r*.94]]:[[.015,r],[H-.015,r]],c);
        for(const y of [0,H*.32,H*.67,H-.035])cyl(0,0,[[y,r*.98],[y+.012,r*1.025],[y+.028,r*1.025],[y+.035,r*.98]],tint(c,.83),TAG.plain,false,full?16:6);
        if(full) {
            cyl(0,0,[[H-.018,r*.94],[H-.013,r*.94]],tint(c,.9));
            for(const x of [-.13,.12])cyl(x,0,[[H-.012,.026],[H,.026]],0x7e8881,TAG.metal,true,8);
            face(-.075,.075,H*.42,H*.56,r+.001,cream);
        }
        return;
    }
    if(kind==='gas') {
        const c=pick(P.gas,3),r=L*.46;
        cyl(0,0,[[.035,r*.78],[.10,r],[H*.69,r],[H*.79,r*.79],[H*.84,r*.36]],c,TAG.plain,true,full?16:8);
        cyl(0,0,[[0,r*.83],[.055,r*.83]],tint(c,.65),TAG.plain,false);
        cyl(0,0,[[H*.84,.026],[H-.035,.026]],0x9e8759,TAG.metal);
        if(full) {
            for(const s of [-1,1])block(s*r*.61,0,.018,.052,H*.78,H-.025,c);
            // Open guard ring leaves the valve visible and provides a carrying handle.
            lathe(0,0,[[H-.04,r*.75],[H,r*.75],[H,r*.58],[H-.04,r*.58]],c,TAG.plain,12);
            tube([-.054,0,H-.08],[.054,0,H-.08],.012,iron);
            face(-.06,.06,H*.42,H*.56,r+.001,cream);
        }
        return;
    }
    if(kind==='cone') {
        body(0,0,[[0,L*.49,W*.49],[.05,L*.49,W*.49],[.065,L*.43,W*.43]],.028,iron);
        const r=y=>.143-(y-.065)/(.7-.065)*.123;
        const heights=[.065,.26,.36,.46,.56,H-.018];
        for(let k=0;k<heights.length-1;k++)cyl(0,0,[[heights[k],r(heights[k])],[heights[k+1],r(heights[k+1])]],k%2?cream:0xc96d42,TAG.plain,false,full?12:6);
        lathe(0,0,[[H-.018,.023],[H,.023],[H,.012],[H-.026,.012]],0xc96d42,TAG.plain,full?12:6);
        return;
    }
    if(kind==='barrier') {
        for(const x of [-L*.40,L*.40]) {
            slab(x,0,.12,W*.48,0,.055,iron);
            tube([x,0,.045],[x,0,H-.03],.025,0xc9c8ba);
        }
        for(const [y0,y1] of [[.43,.58],[.70,.88]]) {
            block(0,0,L*.49,.037,y0,y1,cream);
            for(const s of [-1,1])for(let k=0;k<6;k++) {
                const x=-L*.46+k*L*.155,dx=L*.065;
                mesh.as(TAG.plain,()=>mesh.quad(at(x+dx,s*.038,y0),at(x,s*.038,y0),at(x+dx,s*.038,y1),at(x+2*dx,s*.038,y1),0xb35b42));
            }
        }
        if(full)for(const x of [-L*.40,L*.40]) {
            cyl(x,0,[[H-.065,.039],[H-.015,.039],[H,.025]],0xc99c4a,TAG.plain,true,8);
            for(const y of [.5,.79])face(x-.009,x+.009,y-.009,y+.009,.039,iron);
        }
        return;
    }
    if(kind==='postbox') {
        slab(0,0,L*.38,W*.38,0,.045,0x797d75,TAG.concrete);
        block(0,0,.055,.065,.04,.58,0x7b4239);
        const c=0xb85647;
        body(0,0,[[.55,L*.46,W*.46],[H-.10,L*.49,W*.49],[H-.025,L*.44,W*.44],[H,L*.40,W*.40]],.035,c);
        for(const x of [-L*.23,L*.23]) {
            face(x-.085,x+.085,H-.25,H-.21,W*.491,iron);
            block(x,W*.49,.09,.017,H-.21,H-.19,tint(c,1.12));
        }
        face(-.15,.15,.81,.98,W*.491,cream);
        if(full) {
            face(-.10,.10,.925,.947,W*.493,c);face(-.012,.012,.86,.925,W*.493,c);
            for(const x of [-L*.41,L*.41])block(x,W*.49,.008,.006,.61,H-.32,tint(c,.65));
            face(-.11,.11,.65,.69,W*.492,tint(c,.78));
        }
        return;
    }
    if(kind==='garbage') {
        const n=full?5:3;
        for(let j=0;j<n;j++) {
            const x=(j/(n-1)-.5)*(L-.4),z=(random(j+30)-.5)*W*.48,r=Math.min(.21,W*.25),h=H*(.66+random(j+40)*.28),c=pick(P.bags,j+70);
            const sides=full?9:6;
            const rows=[[0,r*.65],[h*.20,r],[h*.54,r*.99],[h*.76,r*.79],[h*.91,r*.13]];
            const rings=rows.map(([y,radius],k)=>Array.from({length:sides},(_,i)=>{
                const a=i*2*Math.PI/sides, wrinkle=1+(random(150+j*21+i)-.5)*.16;
                return at(x+Math.cos(a)*radius*wrinkle+Math.sin(k*.9+j)*r*.07,z+Math.sin(a)*radius*wrinkle,y);
            }));
            mesh.as(TAG.plain,()=>{for(let k=1;k<rings.length;k++)for(let i=0;i<sides;i++){
                const next=(i+1)%sides;mesh.quad(rings[k-1][i],rings[k-1][next],rings[k][next],rings[k][i],tint(c,1+(random(230+i+j*7)-.5)*.07));
            }});
            cyl(x,z,[[h*.88,.025],[h*.95,.035],[h,.016]],tint(c,.8),TAG.plain,true,5);
            if(full)for(let k=0;k<3;k++){const a=k*2.1;tube([x+Math.cos(a)*r*.65,z+Math.sin(a)*r*.65,h*.62],[x+Math.cos(a)*.025,z+Math.sin(a)*.025,h*.87],.004,tint(c,.86));}
        }
        // A loose net folded beside the bags, modelled as cords rather than an opaque green blanket.
        if(full)for(let j=0;j<6;j++) {
            const x=-L*.44+j*L*.176;
            tube([x,-W*.44,.018],[x,W*.44,.018],.005,0x63795c);
            tube([-L*.44,-W*.44+j*W*.176,.02],[L*.44,-W*.44+j*W*.176,.02],.005,0x63795c);
        }
        return;
    }
    if(kind==='planter') {
        const h=Math.min(.38,H*.55),c=pick(P.planter,3);
        // Four distinct walls with soil recessed below their rim.
        for(const z of [-W*.46,W*.46])block(0,z,L/2,.018,.035,h,c,TAG.wood);
        for(const x of [-L/2+.018,L/2-.018])block(x,0,.018,W/2,.035,h,c,TAG.wood);
        block(0,0,L/2-.025,W/2-.025,h-.065,h-.055,0x4a4131,TAG.earth);
        if(full)for(const z of [-W*.46-.019,W*.46+.019])for(const y of [h*.36,h*.68])block(0,z,L/2-.02,.001,y,y+.004,tint(c,.75),TAG.wood);
        if(full)for(const x of [-L*.32,L*.32]) {block(x,0,.045,W*.43,0,.06,iron);for(const z of [-W*.46,W*.46])block(x,z,.016,.023,.05,h-.025,iron);}
        const n=full?3:2;
        for(let j=0;j<n;j++) {
            const x=(j+.5)*L/n-L/2;
            buildPlant({...o,at:(e,w,y)=>at(e+x,w*.72,y),long:Math.min(.42,L/n*.85),tall:H*(.88+random(j+15)*.12),potHeight:h,container:false,random:k=>random(k+j*97)});
        }
    }
}

// Ear-clipped shirt outline, shared by all garments (outline indices above).
const shirtTriangles=[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,11,11,7,8,11,8,9,11,9,10];
