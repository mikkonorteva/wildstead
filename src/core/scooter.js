// Classic step-through scooter, built as continuous coachwork and real mesh wheels.
// Uses the city's colour/material arrays in both the viewport and USD export.
import { TAG } from './mesh.js';
import { sculptedMesh } from './sculpted-mesh.js';

export function buildScooter(mesh, prop, paint=0x8faeaa) {
    const {face,loft,tube,bridge}=sculptedMesh(mesh,prop,[1.78,.64,1.14]);
    const dark=0x272c2d,rubber=0x242729,trim=0xb9c2bd,seat=0x55483e,light=0xe9e2c8;
    // Bulbous rear engine cowling; a slim, open footboard joins the front shield.
    loft([[-.82,.10,.38,.52],[-.74,.21,.32,.63],[-.57,.255,.30,.70],[-.31,.245,.30,.72],[-.13,.19,.32,.70],[-.06,.13,.34,.59]],paint);
    loft([[-.20,.19,.265,.31],[.14,.205,.265,.31],[.35,.185,.29,.35]],paint);
    loft([[-.70,.14,.713,.744],[-.64,.20,.70,.79],[-.27,.195,.71,.80],[-.10,.155,.70,.765]],seat,TAG.plain,.5);
    // Saddle piping, passenger strap and rear grab rail.
    for(const s of [-1,1]){
        tube([-.65,.727,s*.19],[-.16,.735,s*.17],.008,0xb2a38a,TAG.plain,6);
        tube([-.72,.70,s*.16],[-.78,.76,s*.16],.012,trim);
    }
    tube([-.78,.76,-.16],[-.78,.76,.16],.012,trim);
    tube([-.38,.795,-.18],[-.38,.795,.18],.012,dark,TAG.plain,6);
    for(const z of [-.14,-.07,.07,.14])tube([-.08,.316,z],[.27,.316,z],.009,dark,TAG.plain,6);
    // Double-skinned curved legshield. Side wings flare around the rider's knees.
    const rows=[[.30,.15,.30],[.45,.225,.35],[.62,.235,.40],[.80,.205,.38],[.91,.15,.33]];
    const ring=(row,offset)=>{const [y,w,x]=row;return Array.from({length:9},(_,i)=>{const t=(i-4)/4;return [x-.075*t*t+offset,y,w*t];});};
    const fronts=rows.map(r=>ring(r,.026)),backs=rows.map(r=>ring(r,-.026));
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<8;i++){
        face([fronts[j][i],fronts[j][i+1],fronts[j+1][i+1],fronts[j+1][i]],paint,[1,0,0]);
        face([backs[j][i],backs[j+1][i],backs[j+1][i+1],backs[j][i+1]],paint,[-1,0,0]);
    }
    for(const i of [0,8])for(let j=0;j<rows.length-1;j++){
        face([fronts[j][i],fronts[j+1][i],backs[j+1][i],backs[j][i]],trim,[0,0,i===0?-1:1]);
        tube(fronts[j][i],fronts[j+1][i],.008,trim,TAG.metal,6);
    }
    for(const j of [0,rows.length-1])for(let i=0;i<8;i++)face([fronts[j][i],backs[j][i],backs[j][i+1],fronts[j][i+1]],paint,[0,j===0?-1:1,0]);
    // Raised central horn cover and a small badge on the forward face.
    loft([[.425,.033,.49,.76],[.448,.041,.52,.74],[.456,.024,.55,.71]],paint);
    for(let i=0;i<4;i++)tube([.46,.56+i*.026,-.022],[.46,.56+i*.026,.022],.005,dark,TAG.plain,6);
    tube([.405,.82,0],[.414,.82,0],.022,trim,TAG.metal,12);
    // Wheels: a rounded tyre section swept around the axle, with recessed alloy hubs.
    for(const x of [-.56,.56]){
        const profile=[[-.055,.153],[-.072,.178],[-.066,.205],[-.04,.22],[.04,.22],[.066,.205],[.072,.178],[.055,.153]];
        const rings=profile.map(([z,r])=>Array.from({length:24},(_,i)=>{const a=i*Math.PI/12;return [x+Math.cos(a)*r,.22+Math.sin(a)*r,z];}));
        for(let i=0;i<rings.length-1;i++)bridge(rings[i],rings[i+1],rubber,[x,.22,0],TAG.plain);
        for(const s of [-1,1]){
            tube([x,.22,s*.045],[x,.22,s*.061],.15,trim,TAG.metal,20);
            tube([x,.22,s*.062],[x,.22,s*.069],.087,0x72817f,TAG.metal,16);
            tube([x,.22,s*.070],[x,.22,s*.078],.035,trim,TAG.metal,12);
            for(let j=0;j<5;j++){const a=j*2*Math.PI/5;tube([x+Math.cos(a)*.112,.22+Math.sin(a)*.112,s*.062],[x+Math.cos(a)*.112,.22+Math.sin(a)*.112,s*.065],.014,dark,TAG.plain,6);}
        }
    }
    // Rounded front mudguard follows the tyre rather than a solid box above it.
    const fender=Array.from({length:15},(_,i)=>{
        const a=.10+(Math.PI-.20)*i/14;
        return [-1,-.7,0,.7,1].map(t=>{const r=.25+.025*(1-t*t);return [.56+Math.cos(a)*r,.22+Math.sin(a)*r,t*.105];});
    });
    for(let i=0;i<fender.length-1;i++)for(let j=0;j<4;j++){
        const q=[fender[i][j],fender[i+1][j],fender[i+1][j+1],fender[i][j+1]];
        face(q,paint,[q[0][0]-.56,q[0][1]-.22,q[0][2]]);
        face(q.map(p=>[p[0],p[1]-.012,p[2]]),dark,[.56-q[0][0],.22-q[0][1],-q[0][2]],TAG.plain);
    }
    tube([.56,.22,.085],[.39,.78,.085],.025,trim);
    tube([.38,.75,0],[.29,.97,0],.04,paint);
    // Cast handlebar housing, circular chrome-ring lamp, recessed lens.
    tube([.29,.955,-.19],[.29,.955,.19],.048,paint,TAG.metal,12);
    for(const s of [-1,1]){
        tube([.29,.955,s*.19],[.26,.955,s*.30],.027,dark,TAG.plain,12);
        tube([.315,.96,s*.18],[.315,.96,s*.285],.008,trim,TAG.metal,8);
        tube([.29,.985,s*.17],[.25,1.09,s*.25],.007,trim,TAG.metal,8);
        tube([.23,1.09,s*.25],[.25,1.09,s*.25],.047,paint,TAG.metal,16);
        tube([.227,1.09,s*.25],[.229,1.09,s*.25],.038,0x789293,TAG.mirror,16);
    }
    tube([.265,.97,0],[.36,.97,0],.073,paint,TAG.metal,20,.081);
    tube([.36,.97,0],[.377,.97,0],.083,trim,TAG.metal,24);
    tube([.378,.97,0],[.383,.97,0],.069,light,TAG.plain,24,.063);
    tube([.287,1.014,0],[.273,1.029,0],.032,dark,TAG.plain,12);
    // Rear lamp, engine cooling slots, exhaust and a discreet centre stand.
    tube([-.811,.58,0],[-.835,.58,0],.043,trim,TAG.metal,12);
    tube([-.836,.58,0],[-.842,.58,0],.034,0xa84134,TAG.plain,12);
    for(let i=0;i<5;i++)tube([-.55+i*.045,.49,.252],[-.55+i*.045,.56,.252],.007,dark,TAG.plain,6);
    tube([-.68,.23,.16],[-.31,.25,.16],.037,0x485052,TAG.metal,12);
    tube([-.72,.22,.16],[-.67,.23,.16],.018,dark,TAG.plain,10);
    for(const s of [-1,1])tube([-.07,.28,s*.10],[-.15,.028,s*.16],.012,dark,TAG.metal,8);
    return mesh;
}
