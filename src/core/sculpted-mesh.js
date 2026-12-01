// Small texture-free modelling tools. Coordinates are metres: front +X, up +Y.
import { TAG } from './mesh.js';

export function sculptedMesh(mesh, prop, reference = prop.size) {
    const { pos, dir, size } = prop;
    const at = p => {
        const x=p[0]*size[0]/reference[0], y=p[1]*size[2]/reference[2], z=p[2]*size[1]/reference[1];
        return [pos[0]+dir[0]*x-dir[1]*z,pos[1]+y,pos[2]+dir[1]*x+dir[0]*z];
    };
    const face = (points, color, normal, tag=TAG.metal) => {
        let p=points.slice();
        const a=p[1].map((v,i)=>v-p[0][i]),b=p[2].map((v,i)=>v-p[0][i]);
        const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
        if(n.reduce((s,v,i)=>s+v*normal[i],0)>0)p.reverse();
        p=p.map(at);
        mesh.as(tag,()=>{for(let i=1;i<p.length-1;i++){
            const u=p[i].map((v,k)=>v-p[0][k]),v=p[i+1].map((v,k)=>v-p[0][k]);
            if(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-10)mesh.tri(p[0],p[i],p[i+1],color);
        }});
    };
    const bridge=(a,b,color,centre,tag)=>a.forEach((p,i)=>{
        const j=(i+1)%a.length;
        face([p,a[j],b[j],b[i]],color,p.map((v,k)=>(v+a[j][k]+b[j][k]+b[i][k])/4-centre[k]),tag);
    });
    // Loft continuous, rounded rectangular sections: [x, half width, bottom, top].
    const loft=(sections,color,tag=TAG.metal,power=.65,steps=16)=>{
        const rings=sections.map(([x,w,lo,hi])=>Array.from({length:steps},(_,i)=>{
            const a=i*2*Math.PI/steps,s=Math.sin(a),c=Math.cos(a);
            return [x,(lo+hi)/2+Math.sign(s)*Math.abs(s)**power*(hi-lo)/2,Math.sign(c)*Math.abs(c)**power*w];
        }));
        for(let i=0;i<rings.length-1;i++)bridge(rings[i],rings[i+1],color,[(sections[i][0]+sections[i+1][0])/2,(sections[i][2]+sections[i][3]+sections[i+1][2]+sections[i+1][3])/4,0],tag);
        face(rings[0],color,[-1,0,0],tag);face(rings.at(-1),color,[1,0,0],tag);
    };
    const tube=(a,b,r,color,tag=TAG.metal,steps=10,r2=r)=>{
        const d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d),axis=d.map(v=>v/len);
        const ref=Math.abs(axis[1])>.9?[1,0,0]:[0,1,0];
        let u=[axis[1]*ref[2]-axis[2]*ref[1],axis[2]*ref[0]-axis[0]*ref[2],axis[0]*ref[1]-axis[1]*ref[0]];
        const ul=Math.hypot(...u);u=u.map(v=>v/ul);
        const v=[axis[1]*u[2]-axis[2]*u[1],axis[2]*u[0]-axis[0]*u[2],axis[0]*u[1]-axis[1]*u[0]];
        const ring=(p,radius)=>Array.from({length:steps},(_,i)=>p.map((x,k)=>x+radius*(u[k]*Math.cos(i*2*Math.PI/steps)+v[k]*Math.sin(i*2*Math.PI/steps))));
        const ra=ring(a,r),rb=ring(b,r2);
        bridge(ra,rb,color,a.map((v,i)=>(v+b[i])/2),tag);
        face(ra,color,axis.map(v=>-v),tag);face(rb,color,axis,tag);
    };
    return {face,loft,tube,bridge};
}
