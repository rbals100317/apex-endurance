import * as T from './three.module.js';
import {part,box,panel,tube} from './vehicle-geometry.mjs';
import {isSingleSeater} from './vehicle-types.mjs';
// Construction-time projection only; no per-frame ray casting or new materials.
export function skinPanel(group,material,skin,points,lift=.002){
 skin.updateWorldMatrix(true,false);group.updateWorldMatrix(true,false);
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),fitted=[];
 for(const p of points){const world=group.localToWorld(new T.Vector3(...p));ray.set(new T.Vector3(world.x,3,world.z),down);const hit=ray.intersectObject(skin,false)[0];if(!hit)return null;const q=group.worldToLocal(hit.point.clone());q.y+=lift;fitted.push(q.toArray());}
 (group.userData.skinAnchors??=[]).push(...fitted);
 return panel(group,material,fitted);
}
function beamWorld(group,material,a,b,r=.024){
 const av=group.worldToLocal(a.clone()),bv=group.worldToLocal(b.clone()),v=bv.clone().sub(av);
 if(v.length()<.006)return;
 const mesh=part(group,new T.CylinderGeometry(r,r,v.length()+.018,8),material,av.clone().lerp(bv,.5).toArray());mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
}
export function finishMounts(g,p,type,{carbon},detail){
 g.updateMatrixWorld(true);
 if(isSingleSeater(type)){
  for(const side of [-1,1]){
   if(type!=='formula_e'){
    const local=new T.Vector3(side*(type==='formula'?.33:.30),type==='formula'?.44:.49,type==='formula'?-2.22:-2.16),foot=p.rearWing.localToWorld(local);
    const ray=new T.Raycaster(new T.Vector3(side*.07,2,foot.z),new T.Vector3(0,-1,0));
    const target=[p.engineCover,...g.children.filter(o=>o.isMesh)],hit=ray.intersectObjects(target,true)[0];
    if(hit){beamWorld(p.rearWing,carbon,hit.point,foot,.031);(p.rearWing.userData.assemblyAnchors??=[]).push(hit.point.toArray());}
   }
   const flap=p['frontFlap'+(side>0?'Left':'Right')];
   if(type==='formula')for(let k=1;k<(detail===1?4:2);k++){
    // Each slotted aerofoil has a physical mounting tab, without sealing its air gap.
    tube(flap,carbon,[[side*.80,.225,2.66],[side*.80,.225+k*.053,2.67-k*.125]],.012,detail);
   }
   else if(type==='indycar')tube(flap,carbon,[[side*.73,.20,2.29],[side*.73,.25,2.24]],.016,detail);
   else tube(flap,carbon,[[side*.50,.20,2.27],[side*.50,.28,2.04]],.016,detail);
   if(type==='formula_e')box(p.rearFlap,carbon,[side*.56,.47,-2.23],[.038,.085,.13]);
  }
 }else if(type==='aether'){
  for(const side of [-1,1]){
   const word=side>0?'Left':'Right',pod=p['panel'+word];
   // Short folded returns connect the side blade to the sill and door shoulder.
   panel(pod,carbon,[[side*.49,.62,.55],[side*.84,.74,.12],[side*.81,.34,.12],[side*.67,.30,.53]]);
   panel(pod,carbon,[[side*.99,.82,-.78],[side*.58,.62,-.93],[side*.56,.51,-.94],[side*.96,.28,-.91]]);
   box(p.rearWing,carbon,[side*.48,.69,-1.93],[.12,.085,.16]);
  }
 }else if(p.rearWing.userData.bodyMounts){
  // Custom aero scaling changes the pylon foot location; bridge it to the actual deck.
  for(const local of p.rearWing.userData.bodyMounts){
   const foot=p.rearWing.localToWorld(new T.Vector3(...local)),ray=new T.Raycaster(new T.Vector3(foot.x,2,foot.z),new T.Vector3(0,-1,0));
   const hit=ray.intersectObjects([p.engineCover,p.fenderRL,p.fenderRR],true)[0];
   if(hit){beamWorld(p.rearWing,carbon,hit.point,foot,.034);(p.rearWing.userData.assemblyAnchors??=[]).push(hit.point.toArray());}
  }
 }
 g.userData.attachmentsRevision=3;
}

