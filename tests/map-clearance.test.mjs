import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../dist/three.module.js';
import {preset,buildTrack} from '../dist/track.mjs';
import {roadClearance,clearBridgeHalfSpan,clearSceneryPosition} from '../dist/map-clearance.mjs';
import {keepTerrainBelowRoad} from '../dist/terrain-clearance.mjs';
import {terrainHeight} from '../dist/terrain.mjs';
test('Fuji gantry piers clear the pit lane and full building footprints clear adjacent roads',()=>{
 const track=buildTrack(preset('fuji')),s=track.length*.015,q=track.at(s),old=q.p.clone().addScaledVector(q.normal,-(q.width/2+5));
 assert.ok(roadClearance(track,old.x,old.z)<0,'regression reproduces a post inside the pit');
 const half=clearBridgeHalfSpan(track,s,q.width/2+5);assert.ok(half>q.width/2+5);
 for(const side of [-1,1]){const p=q.p.clone().addScaledVector(q.normal,side*half);assert.ok(roadClearance(track,p.x,p.z)>=3);}
 const world={track,ground:(x,z)=>terrainHeight(track,x,z)},p=clearSceneryPosition(world,q.p,q.normal,64);
 assert.ok(p);assert.ok(roadClearance(track,p.x,p.z)>=66);
});
test('triangulated terrain is lowered below the complete road and pit surfaces',()=>{
 const q={p:new T.Vector3(0,2,0),normal:new T.Vector3(1,0,0),width:10,bank:0};
 const track={width:10,samples:[q],pit:{width:6,points:[{...q,p:new T.Vector3(10,1,0)}]}};
 const p=[-30,8,-20,30,8,-20,30,8,20,-30,8,20],ix=[0,1,2,0,2,3];
 const result=keepTerrainBelowRoad(p,ix,track);assert.ok(result.adjusted>0);assert.equal(result.samples,10);
 const mesh=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3)).setIndex(ix),new T.MeshBasicMaterial({side:T.DoubleSide}));mesh.updateMatrixWorld();
 for(const x of [-5,-2,0,2,5,7,10,13]){const ray=new T.Raycaster(new T.Vector3(x,20,0),new T.Vector3(0,-1,0));const hit=ray.intersectObject(mesh)[0];assert.ok(hit);assert.ok(hit.point.y<=(x>=7?.601:1.601));}
});
