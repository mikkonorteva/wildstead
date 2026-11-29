import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

for (const detail of [false,true]) {
const stem=detail?'held-fps':'held';
const bytes=fs.readFileSync(new URL('../src/assets/'+stem+'.glb',import.meta.url));
const info=JSON.parse(fs.readFileSync(new URL('../src/assets/'+stem+'.json',import.meta.url)));
const raw=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
const binStart=28+bytes.readUInt32LE(12);
const expected='shotgun pistol revolver smg carbine rifle crossbow arclance sling club spear axe pickaxe crowbar machete spade hoe rod torch'.split(' ').slice(0,detail?15:19);
function values(index){
 const a=raw.accessors[index],v=raw.bufferViews[a.bufferView],width={SCALAR:1,VEC3:3}[a.type];
 assert.ok(width);const offset=binStart+(v.byteOffset??0)+(a.byteOffset??0),rows=[];
 for(let i=0;i<a.count;i++)rows.push(Array.from({length:width},(_,k)=>a.componentType===5126?bytes.readFloatLE(offset+i*(v.byteStride??width*4)+k*4):bytes.readUInt32LE(offset+i*width*4+k*4)));
 return rows;
}
const load=async b=>new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
const held=await load(bytes);

test(stem+': complete root meshes, identity transforms, no textures, rigs, or normals',()=>{
 assert.equal(bytes.readUInt32LE(0),0x46546c67);assert.equal(bytes.readUInt32LE(8),bytes.length);
 assert.deepEqual(raw.scenes[0].nodes.map(i=>raw.nodes[i].name),expected);
 assert.deepEqual(Object.keys(info.items),expected);
 for(const key of ['textures','images','skins','animations'])assert.ok(!raw[key]?.length,key);
 for(const i of raw.scenes[0].nodes){const n=raw.nodes[i];assert.ok(Number.isInteger(n.mesh));for(const k of ['translation','rotation','scale','matrix','skin'])assert.equal(n[k],undefined);}
 for(const m of raw.meshes){assert.equal(m.primitives.length,1);assert.deepEqual(Object.keys(m.primitives[0].attributes).sort(),['COLOR_0','POSITION']);}
});

test(stem+': actual geometry meets triangle, bounds, colour, and non-degeneracy contracts',()=>{
 for(const rootIndex of raw.scenes[0].nodes){
  const root=raw.nodes[rootIndex],meta=info.items[root.name],vertices=[];let count=0;
  for(const n of [root,...(root.children??[]).map(i=>raw.nodes[i])].filter(n=>n.mesh!==undefined)){
   const p=raw.meshes[n.mesh].primitives[0],pos=values(p.attributes.POSITION),col=values(p.attributes.COLOR_0),ix=values(p.indices).flat();
   assert.equal(pos.length,col.length);assert.equal(ix.length%3,0);assert.ok(pos.length<ix.length,root.name+' uses shared vertices');count+=ix.length/3;vertices.push(...pos);
   for(const v of pos)assert.ok(v.every(Number.isFinite));
   for(const c of col)assert.ok(c.every(x=>Number.isFinite(x)&&x>=0&&x<=1));
   for(let k=0;k<ix.length;k+=3){
    for(const i of ix.slice(k,k+3))assert.ok(i>=0&&i<pos.length);
    const a=new THREE.Vector3(...pos[ix[k]]),b=new THREE.Vector3(...pos[ix[k+1]]),c=new THREE.Vector3(...pos[ix[k+2]]);
    assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-18,root.name+' degenerate triangle '+k/3);
   }
  }
  assert.equal(count,meta.triangles);if(detail&&root.name==='shotgun')assert.ok(count>=2500,'mid-poly shotgun detail');assert.ok(count>=100&&count<=(detail?9000:['rifle','arclance'].includes(root.name)?500:400));
  for(let k=0;k<3;k++){assert.ok(Math.abs(Math.min(...vertices.map(v=>v[k]))-meta.bounds_m.min[k])<1e-6);assert.ok(Math.abs(Math.max(...vertices.map(v=>v[k]))-meta.bounds_m.max[k])<1e-6);}
  const length=root.name==='sling'?-meta.bounds_m.min[1]:meta.bounds_m.max[2]-meta.bounds_m.min[2];
  assert.ok(Math.abs(length/meta.length_m-1)<.04,root.name+' scale');
 }
});

test(stem+': helper names survive Three loading via userData; glow is separately unlit',()=>{
 for(const id of expected){
  const o=held.scene.children.find(o=>o.name===id),meta=info.items[id];assert.ok(o?.isMesh,id);
  for(const key of meta.empties){const child=o.children.find(c=>c.userData.name===id+'.'+key);assert.ok(child&&!child.isMesh,id+'.'+key);}
  if(meta.hands===2)assert.ok(meta.empties.includes('left'));
  const glow=o.children.find(c=>c.userData.heldRole==='glow');assert.equal(Boolean(glow),meta.glow);
  if(glow){assert.ok(glow.material.isMeshBasicMaterial);assert.equal(glow.userData.name,id+'.glow');}
 }
});

test(stem+': gun bores are visible dark recesses, and the scope has a rear lens',()=>{
 for(const id of ['shotgun','pistol','revolver','smg','carbine','rifle']){
  const o=held.scene.getObjectByName(id),helper=o.children.find(c=>c.userData.name===id+'.muzzle');
  const ray=new THREE.Raycaster(helper.position.clone().add(new THREE.Vector3(0,0,.05)),new THREE.Vector3(0,0,-1));
  o.updateMatrixWorld(true);const hit=ray.intersectObject(o,false)[0];assert.ok(hit,id+' bore');
  assert.ok(hit.point.z<helper.position.z-.003,id+' inset');
  const col=o.geometry.attributes.color,i=hit.face.a;assert.ok(col.getX(i)<.02&&col.getY(i)<.02&&col.getZ(i)<.02,id+' black bore');
 }
 const rifle=held.scene.getObjectByName('rifle');
 const lensY=detail?.194:.195,lensZ=detail?-.065:-.056;
 const hit=new THREE.Raycaster(new THREE.Vector3(0,lensY,-.15),new THREE.Vector3(0,0,1)).intersectObject(rifle,false)[0];
 assert.ok(hit);assert.ok(Math.abs(hit.point.z-lensZ)<1e-5,'rear lens faces the eye');
});

test(stem+': holds attach exactly to the actual right palm through every intended animation',async()=>{
 const b=fs.readFileSync(new URL('../src/assets/people.glb',import.meta.url));
 assert.equal(createHash('sha256').update(b).digest('hex'),info.people_sha256,'rig version changed: recalibrate holds');
 const people=await load(b),bone=people.scene.getObjectByName('ForearmR'),mixer=new THREE.AnimationMixer(people.scene),palm=new THREE.Vector3(0,.265,0);
 assert.ok(bone?.isBone);
 for(const id of expected){
  const item=held.scene.children.find(o=>o.name===id).clone(true),meta=info.items[id];bone.add(item);
  assert.equal(meta.hold.bone,'Forearm.R');
  for(const clipName of new Set([...meta.clips,'Idle','Walk','Run'])){
   const fit=meta.holds[clipName]??meta.hold,q=new THREE.Quaternion(...fit.quaternion);assert.ok(Math.abs(q.length()-1)<1e-6);
   item.position.fromArray(fit.position);item.quaternion.copy(q);
   const clip=THREE.AnimationClip.findByName(people.animations,clipName);assert.ok(clip,clipName);
   mixer.stopAllAction();mixer.clipAction(clip).play();
   for(let f=0;f<=24;f++){mixer.setTime(clip.duration*f/25);people.scene.updateMatrixWorld(true);assert.ok(item.getWorldPosition(new THREE.Vector3()).distanceTo(bone.localToWorld(palm.clone()))<1e-7,id+' '+clipName);}
  }
  bone.remove(item);
 }
});

test(stem+': FPS closed surfaces face outward',()=>{
 if(!detail)return;
 for (const o of held.scene.children) {
 const p=o.geometry.attributes.position,ix=o.geometry.index.array;
 const parent=Array.from({length:p.count},(_,i)=>i);
 function find(i){while(parent[i]!==i)i=parent[i];return i;}
 for(let k=0;k<ix.length;k+=3)for(let j=0;j<3;j++)parent[find(ix[k+j])]=find(ix[k]);
 const groups=new Map();
 for(let k=0;k<ix.length;k+=3){const key=find(ix[k]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push([ix[k],ix[k+1],ix[k+2]]);}
 let closed=0;
 for(const faces of groups.values()){
  const edges=new Map();let volume=0;
  for(const f of faces){
   const a=new THREE.Vector3().fromBufferAttribute(p,f[0]),b=new THREE.Vector3().fromBufferAttribute(p,f[1]),c=new THREE.Vector3().fromBufferAttribute(p,f[2]);volume+=a.dot(b.cross(c))/6;
   for(let j=0;j<3;j++){const e=[f[j],f[(j+1)%3]].sort((a,b)=>a-b).join(',');edges.set(e,(edges.get(e)??0)+1);}
  }
  if([...edges.values()].every(n=>n===2)){closed++;assert.ok(volume>1e-15,'inside-out closed shell');}
 }
 assert.ok(closed>0,o.name+' finished on both sides');
 }
});

}
