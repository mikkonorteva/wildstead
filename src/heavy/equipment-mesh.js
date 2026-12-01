// Shared construction language for the heavy equipment: bevelled panels and machined openings.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// (City's own lighting, there: here the village's light as it is — Kuukan City, from city_editor 30.11.2026)
const lit = (material) => material;

const finishes = new Map();
function finish(key, color, roughness, metalness) {
    if (!finishes.has(key)) {
        const m = lit(new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive: color, emissiveIntensity: .025 }));
        m.shared = true;
        finishes.set(key, m);
    }
    return finishes.get(key);
}
const common = {
    frame: finish('frame', 0x3d4b57, .48, .35), rubber: finish('rubber', 0x27323b, .92, .03),
    steel: finish('steel', 0x7b8994, .32, .5), inset: finish('inset', 0x09151c, .72, .2),
    ceramic: finish('ceramic', 0xd6c8a4, .6, .15), lens: finish('lens', 0x1d7a88, .16, .48),
};

// Animated pieces have their own rigid batch; stationary pieces merge by material role.
export class EquipmentMesh {
    constructor() { this.parts = new Map(); this.nodes = new Map(); this.node = 'root'; }
    part(name, at = [0, 0, 0], parent = 'root') {
        if (name !== 'root') this.nodes.set(name, { at, parent });
        this.node = name; return this;
    }
    add(g, role, at = [0, 0, 0], rotation = [0, 0, 0]) {
        g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation)));
        g.translate(...at);
        const flat = g.index ? g.toNonIndexed() : g;
        if (flat !== g) g.dispose();
        for (const key of Object.keys(flat.attributes)) if (!['position', 'normal'].includes(key)) flat.deleteAttribute(key);
        const key = this.node + ':' + role;
        if (!this.parts.has(key)) this.parts.set(key, []);
        this.parts.get(key).push(flat);
    }
    panel(outline, width, role, x = 0, bevel = .002) {
        const b = Math.min(bevel, width / 4);
        const shape = new THREE.Shape(outline.map(([z,y]) => new THREE.Vector2(-z,y)));
        const g = new THREE.ExtrudeGeometry(shape, { depth: width - 2*b, bevelEnabled: b > 0,
            bevelThickness: b, bevelSize: b, bevelSegments: 2, steps: 1, curveSegments: 1 });
        g.translate(0,0,-width/2+b); g.rotateY(Math.PI/2); this.add(g,role,[x,0,0]);
    }
    box(at, size, role, bevel = .002, rotation = [0,0,0]) {
        const [w,h,l] = size, b = Math.min(bevel,w/4,h/4,l/4);
        const shape = new THREE.Shape([[-l/2+b,-h/2+b],[l/2-b,-h/2+b],[l/2-b,h/2-b],[-l/2+b,h/2-b]].map(p=>new THREE.Vector2(...p)));
        const g = new THREE.ExtrudeGeometry(shape, { depth:w-2*b, bevelEnabled:b>0, bevelThickness:b,
            bevelSize:b, bevelSegments:2, steps:1, curveSegments:1 });
        g.translate(0,0,-w/2+b); g.rotateY(Math.PI/2); this.add(g,role,at,rotation);
    }
    cyl(at,r,length,role,axis='z',tip=r,n=16) {
        this.add(new THREE.CylinderGeometry(tip,r,length,n,1),role,at,
            axis==='z'?[Math.PI/2,0,0]:axis==='x'?[0,0,Math.PI/2]:[0,0,0]);
    }
    lathe(at,points,role,axis='y',n=20) {
        this.add(new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),n),role,at,
            axis==='z'?[Math.PI/2,0,0]:axis==='x'?[0,0,Math.PI/2]:[0,0,0]);
    }
    ring(at,r,bore,length,role,axis='z',n=20) {
        const b=Math.min(.002,length*.2);
        this.lathe(at,[[bore,-length/2],[r-b,-length/2],[r,-length/2+b],[r,length/2-b],[r-b,length/2],[bore,length/2],[bore,-length/2]],role,axis,n);
    }
    torus(at,r,tube,role,rotation=[0,0,0],n=24,cross=6) {
        this.add(new THREE.TorusGeometry(r,tube,cross,n),role,at,rotation);
    }
    sphere(at,r,role,n=20,rows=12,scale=[1,1,1]) {
        const g=new THREE.SphereGeometry(r,n,rows);g.scale(...scale);this.add(g,role,at);
    }
    strut(a,b,r,role,n=10) {
        const from=new THREE.Vector3(...a), to=new THREE.Vector3(...b), dir=to.clone().sub(from);
        const g=new THREE.CylinderGeometry(r,r,dir.length(),n);
        g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()));
        this.add(g,role,from.add(to).multiplyScalar(.5).toArray());
    }
    vents(z,y,count,step,width,h=.02) {
        for(let i=0;i<count;i++)for(const s of [-1,1])this.box([s*width/2,y,z-i*step],[.0015,h,.005],'inset',.0004,[-.22,0,0]);
    }
    bolts(zs,y,width,r=.003) {
        for(const z of zs)for(const s of [-1,1]) {
            this.cyl([s*width/2,y,z],r,.0016,'steel','x',r,8);
            this.box([s*(width/2+.001),y,z],[.0005,.0008,r*1.5],'inset',0);
        }
    }
    grip(z=0,y=0,x=0) {
        this.panel([[z+.03,y+.025],[z-.015,y+.02],[z-.01,y-.025],[z+.015,y-.09],[z+.05,y-.085],[z+.04,y-.025]],.036,'frame',x,.003);
        for(const s of [-1,1]) {
            this.panel([[z+.025,y+.004],[z-.003,y-.012],[z+.023,y-.073],[z+.041,y-.069]],.003,'rubber',x+s*.019,.0006);
            for(let i=0;i<4;i++)this.box([x+s*.021,y-.022-i*.012,z+.016+i*.004],[.0015,.002,.025],'frame',.0004);
        }
        this.box([x,y-.085,z+.033],[.043,.012,.043],'rubber',.002);
    }
    screen(at,w,h) {
        const [x,y,z]=at;
        this.box([x,y,z],[w,h,.009],'rubber',.003);
        this.box([x,y,z+.005],[w-.008,h-.008,.002],'inset',.0005);
        this.box([x,y,z+.0065],[w-.016,h-.016,.001],'lens',.0002);
        for(let i=0;i<3;i++)this.box([x-w*.24,y+h*(.2-i*.18),z+.0074],[w*(.22+i*.09),.0015,.0006],'glow',0);
        this.box([x+w*.27,y,z+.0074],[.0015,h*.55,.0006],'ceramic',0);
    }
    finish() {
        const batches=[];
        for(const [key,list] of this.parts) {
            const merged=mergeGeometries(list,false);list.forEach(g=>g.dispose());
            // Lathe axis poles can repeat vertices. Strip zero-area triangles once at build time.
            const p=merged.attributes.position, n=merged.attributes.normal, positions=[],normals=[];
            const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
            for(let i=0;i<p.count;i+=3) {
                a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
                if(b.sub(a).cross(c.sub(a)).lengthSq()<=1e-22)continue;
                for(let j=0;j<3;j++){positions.push(p.getX(i+j),p.getY(i+j),p.getZ(i+j));normals.push(n.getX(i+j),n.getY(i+j),n.getZ(i+j));}
            }
            merged.dispose();
            const geometry=new THREE.BufferGeometry();
            geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
            geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
            geometry.computeBoundingBox();geometry.computeBoundingSphere();
            const [node,role]=key.split(':');batches.push({node,role,geometry});
        }
        return {batches,nodes:[...this.nodes]};
    }
}

// A supplied material belongs to the caller. Colours create one instance-local glow material.
export function assembleEquipment(built, data, id, glow) {
    const root=new THREE.Group(), nodes=new Map([['root',root]]);
    root.name=data.label;root.userData={design:id,muzzle:[...data.muzzle],sight:[...data.sight],hold:data.hold};
    for(const [name,{at,parent}] of built.nodes){const node=new THREE.Group();node.name=name;node.position.fromArray(at);nodes.get(parent).add(node);nodes.set(name,node);}
    const energy=glow?.isMaterial?glow:new THREE.MeshBasicMaterial({color:glow??0x64d6dd});
    for(const {node,role,geometry} of built.batches) {
        const material=role==='glow'?energy:role==='shell'?finish('shell:'+data.finish,data.finish,.38,.35):role==='lens'&&data.lens?finish('lens:'+data.lens,data.lens,.16,.48):common[role];
        const mesh=new THREE.Mesh(geometry,material);mesh.name=`${id}:${node}:${role}`;
        mesh.userData.role=role;mesh.castShadow=role!=='glow';mesh.receiveShadow=role!=='glow';nodes.get(node).add(mesh);
    }
    root.userData.glow=energy;
    for(const key of ['head','eye','light','blink','flame','lock'])if(nodes.has(key))root.userData[key]=nodes.get(key);
    if(nodes.has('rotor0'))root.userData.rotors=[0,1,2,3].map(i=>nodes.get('rotor'+i));
    return root;
}
