import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

test('real handView uses FPS models while world/remote meshes remain lightweight',async()=>{
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
 const server=await createServer({root,configFile:false,logLevel:'error',server:{middlewareMode:true},appType:'custom'});
 const pending=[];const original=GLTFLoader.prototype.load;
 // Keep actual GLTF parsing and actual view logic; only replace HTTP with local file reads.
 GLTFLoader.prototype.load=function(url,onLoad,onProgress,onError){
  const filename=path.basename(String(url).split('?')[0]);
  const bytes=fs.readFileSync(path.join(root,'src/assets',filename));
  const task=this.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'').then(onLoad,onError);
  pending.push(task);return undefined;
 };
 const settle=async()=>{await Promise.resolve();for(let i=0;i<pending.length;i++)await pending[i];await Promise.resolve();};
 const triangles=(group,id)=>{let n=0;group.children.find(o=>o.name===id).traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});return n;};
 try{
  const api=await server.ssrLoadModule('/src/heldview.js');await settle();
  assert.equal(pending.length,1,'world load alone does not download FPS pack');
  assert.equal(triangles(api.heldMesh('shotgun'),'shotgun'),314);
  const view=api.handView();let captured;
  const renderer={autoClear:true,shadowMap:{autoUpdate:true},clearDepth(){},render(scene){captured=scene;}};
  const shown=()=>{view.render(renderer);let result;captured.traverse(o=>{if(o.userData.held)result=o;});return result;};
  view.show('pistol');assert.equal(shown().userData.detail,undefined,'world fallback before async load');
  // Switching while the pack is in flight must refresh the new selection, not the old one.
  view.show('axe');await settle();
  assert.equal(view.now(),'axe');assert.equal(shown().userData.detail,'fps');
  assert.equal(triangles(shown(),'axe'),982);
  view.show('shotgun');assert.equal(triangles(shown(),'shotgun'),4062);
  assert.equal(triangles(api.heldMesh('shotgun'),'shotgun'),314,'remote clone is still low-poly');
  view.show('rod');assert.equal(shown().userData.detail,undefined);assert.equal(triangles(shown(),'rod'),196);
  view.show('arclance');const arc=shown();let glow;
  arc.traverse(o=>{if(o.userData.heldRole==='glow')glow=o;});assert.ok(glow?.material.isMeshBasicMaterial);
  view.sights(true);view.update(.18,{});assert.ok(Number.isFinite(view.sighted()));
  assert.equal(renderer.autoClear,true);assert.equal(renderer.shadowMap.autoUpdate,true);
  assert.equal(pending.length,2,'one world and one FPS download');
 }finally{GLTFLoader.prototype.load=original;await server.close();}
});
