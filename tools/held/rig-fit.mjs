import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
const dir=path.dirname(fileURLToPath(import.meta.url));
const repo=path.resolve(process.argv[2]??path.join(dir,'../..'));
const THREE=await import(pathToFileURL(path.join(repo,'node_modules/three/build/three.module.js')));
const {GLTFLoader}=await import(pathToFileURL(path.join(repo,'node_modules/three/examples/jsm/loaders/GLTFLoader.js')));
const data=fs.readFileSync(path.join(repo,'src/assets/people.glb'));
const gltf=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
const mixer=new THREE.AnimationMixer(gltf.scene),palm=new THREE.Vector3(0,.265,0),results={};
for(const [key,clip,time,dir] of [['Idle','Idle',0,null],['CarryGun','Idle',0,[0,-.6,1]],['CarryLongGun','Idle',0,[0,-.28,1]],['CarryTool','Idle',0,[0,.35,1]],['CarryUpright','Idle',0,[0,1,.15]],['CarrySling','Idle',0,[0,0,1]],['Aim','Aim',0,[0,0,1]],['Chop','Chop',.756,[0,-.75,1]],['Dig','Dig',.432,[0,-1,.18]],['Fish','Fish',0,[0,.2,1]],['Cast','Cast',0,[0,.2,1]]]){
 mixer.stopAllAction();const a=mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations,clip));a.play();mixer.setTime(time);gltf.scene.updateMatrixWorld(true);
 const bone=gltf.scene.getObjectByName('ForearmR')??gltf.scene.getObjectByName('Forearm.R');
 const left=gltf.scene.getObjectByName('ForearmL')??gltf.scene.getObjectByName('Forearm.L');
 if(!bone)throw new Error('Missing right forearm: '+gltf.scene.children.map(x=>x.name));
 const world=bone.getWorldQuaternion(new THREE.Quaternion());
 let q;
 if(!dir)q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI*.55);
 else {const z=new THREE.Vector3(...dir).normalize(),x=new THREE.Vector3(0,1,0).cross(z).normalize(),y=z.clone().cross(x).normalize();const wanted=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));q=world.invert().multiply(wanted);}
 results[key]={position:palm.toArray(),quaternion:q.toArray(),sample_clip:clip,sample_seconds:time,right_palm:bone.localToWorld(palm.clone()).toArray(),left_palm:left.localToWorld(palm.clone()).toArray()};
}
results.people_sha256=createHash('sha256').update(data).digest('hex');
fs.writeFileSync(path.join(dir,'rig-fit.json'),JSON.stringify(results,null,2)+'\n');console.log('Calibrated',Object.keys(results).length-1,'poses; people.glb',results.people_sha256);
