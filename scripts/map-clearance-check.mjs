import assert from 'node:assert/strict';
import * as T from '../dist/three.module.js';
import {preset,buildTrack} from '../dist/track.mjs';
import {createLandscape} from '../dist/renewal-world.mjs';
import {trackFurniture} from '../dist/visuals.mjs';
import {pitScenery} from '../dist/motorsport.mjs';
import {circuitScenery} from '../dist/circuit-scenery.mjs';
import {addCircuitEnvironment} from '../dist/circuit-environment-v8.mjs';
import {RaceWeatherFX} from '../dist/weather-fx.mjs';
import {keepTerrainBelowRoad} from '../dist/terrain-clearance.mjs';
// Texture labels are irrelevant to this geometry-only clearance test.
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
const keys=['fuji','laguna','bathurst','spa','lemans','portimao','imola','roadamerica','redbull','monza','yas','nordschleife','silverstone','singapore'];
for(const key of keys){
 const data=preset(key),track=buildTrack(data),root=new T.Group(),world={data,track,root,center:track.center.clone(),settings:{quality:'performance',lighting:'night'},sceneryClearance:[],asphalt:new T.DataTexture(),asphaltRoughness:new T.DataTexture()};
 const span=Math.max(track.bounds.max.x-track.bounds.min.x,track.bounds.max.z-track.bounds.min.z)+1000;
 createLandscape(world,span);trackFurniture(world);pitScenery(world);circuitScenery(world);addCircuitEnvironment(world);new RaceWeatherFX(world);root.updateMatrixWorld(true);
 const terrain=root.getObjectByName('Continuous adaptive landscape').geometry;
 const correction=keepTerrainBelowRoad([...terrain.attributes.position.array],terrain.index.array,track);assert.equal(correction.adjusted,0,key+' terrain protrusion');
 const cells=new Map(),cell=24,matrix=new T.Matrix4(),entries=[];
 root.traverse(o=>{
  if(!o.isMesh||!o.geometry||o.name==='Roadside tree canopies')return;
  o.geometry.computeBoundingBox();const local=o.geometry.boundingBox;
  const count=o.isInstancedMesh?o.count:1;
  for(let i=0;i<count;i++){
   if(o.isInstancedMesh){o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld);}else matrix.copy(o.matrixWorld);
   const box=local.clone().applyMatrix4(matrix),size=box.getSize(new T.Vector3());
   if(Math.max(size.x,size.z)>190||size.y<.3)continue;
   const entry={o,index:i,box,matrix:matrix.clone(),inverse:matrix.clone().invert(),local};entries.push(entry);
   for(let x=Math.floor(box.min.x/cell);x<=Math.floor(box.max.x/cell);x++)for(let z=Math.floor(box.min.z/cell);z<=Math.floor(box.max.z/cell);z++){
    const k=x+','+z;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(entry);
   }
  }
 });
 const failures=[],probe=new T.Mesh(undefined,new T.MeshBasicMaterial({side:T.DoubleSide})),ray=new T.Raycaster();probe.matrixAutoUpdate=false;
 function sweep(q,width,label){for(const fraction of [-.4,0,.4]){
  const p=q.p.clone().addScaledVector(q.normal,width*fraction);p.y+=Math.sin(q.bank||0)*width*fraction+.8;
  for(const e of cells.get(Math.floor(p.x/cell)+','+Math.floor(p.z/cell))||[]){
   if(!e.box.containsPoint(p))continue;
   if(!e.local.containsPoint(p.clone().applyMatrix4(e.inverse)))continue;
   if(e.o.geometry.type!=='BoxGeometry'){probe.geometry=e.o.geometry;probe.matrixWorld.copy(e.matrix);ray.set(new T.Vector3(p.x,p.y-.65,p.z),new T.Vector3(0,1,0));ray.near=0;ray.far=2.2;if(!ray.intersectObject(probe).length)continue;}
   failures.push({label,s:Math.round(q.s??q.distance??0),name:e.o.name||e.o.geometry.type,part:e.o.parent?.name,instance:e.index});
  }
 }}
 for(let s=0;s<track.length;s+=7)sweep(track.at(s),track.widthAt(s),'road');
 for(let s=0;s<track.pit.length;s+=2)sweep(track.pit.atDistance(s),track.pit.width,'pit');
 console.log('MAP_CLEARANCE',JSON.stringify({key,trees:world.treeCount,terrainAdjusted:world.terrainStats.clearance.adjusted,objects:world.sceneryClearance.length,blockers:failures.slice(0,12)}));
 assert.deepEqual(failures,[],key+' blocked driving corridor');
 root.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[]))m.dispose();});
}
console.log('MAP_CLEARANCE_PASS: all road and pit corridors');
