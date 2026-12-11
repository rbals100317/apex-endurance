import * as T from './three.module.js';
import {part,box,oval,tube,panel,loft,bake} from './vehicle-geometry.mjs';
// Separate, batched hardware remains visible when the matching outer skin is lost.
export function mechanicalDetails(g,p,m,type,d,detail){
 const {carbon,alloy,black,trim}=m,formula=type==='formula',n=detail===1?6:3;
 // Far LOD keeps separate identities with compact silhouettes, not high-detail plumbing.
 if(detail<.5){box(p.engine,alloy,[0,.59,-1.08],[.55,.38,.65]);box(p.gearbox,alloy,[0,.38,-1.78],[.35,.28,.5]);for(const s of [-1,1]){box(p[s>0?'radiatorLeft':'radiatorRight'],alloy,[s*.54,.48,-.4],[.12,.35,.65]);box(p[s>0?'floorLeft':'floorRight'],carbon,[s*.67,.18,-.55],[.52,.045,2.4]);box(p.gearbox,alloy,[s*.4,.37,d.rear],[.8,.055,.055]);}box(p.exhaust,alloy,[0,.48,-2.06],[.12,.12,.5]);return;}
 const steel=alloy,copper=new T.MeshStandardMaterial({color:0x967453,metalness:.78,roughness:.43}),engine=p.engine,gear=p.gearbox;
 box(engine,steel,[0,.52,-1.08],[formula?.45:.64,.30,.66]);
 for(const s of [-1,1]){
  box(engine,carbon,[s*.19,.72,-1.07],[.18,.12,.66],[0,0,s*.20]);
  for(let i=0;i<n;i++){const z=-.79-i*.105;box(engine,steel,[s*.26,.56,z],[.085,.21,.032],[0,0,s*.35]);if(detail===1){part(engine,new T.CylinderGeometry(.016,.016,.025,6),trim,[s*.19,.794,z]);tube(p.exhaust,copper,[[s*.25,.56,z],[s*.38,.44,z-.08],[s*.34,.38,-1.64]],.022,.5);}}
  const rad=p[s>0?'radiatorLeft':'radiatorRight'];box(rad,steel,[s*.54,.48,-.40],[.11,.37,.69],[0,0,-s*.27]);box(rad,black,[s*.605,.48,-.4],[.015,.31,.59],[0,0,-s*.27]);
  for(let i=0;i<(detail===1?15:5);i++)box(rad,steel,[s*.62,.32+i*.021*(detail===1?1:3),-.4],[.012,.007,.56]);
  tube(rad,black,[[s*.5,.64,-.15],[s*.41,.69,-.6],[s*.22,.57,-.87]],.025,detail);tube(rad,steel,[[s*.52,.31,-.65],[s*.4,.29,-.83],[s*.21,.38,-1.17]],.021,detail);
  const floor=p[s>0?'floorLeft':'floorRight'];panel(floor,carbon,[[s*.35,.175,.8],[s*.95,.175,.57],[s*.98,.175,-1.65],[s*.38,.175,-1.95]]);tube(floor,carbon,[[s*.93,.2,.55],[s*.98,.2,-.1],[s*.97,.22,-1.62]],.025,detail);
  for(let k=0;k<(detail===1?5:2);k++)panel(floor,carbon,[[s*.48,.17,.45-k*.18],[s*.92,.17,.36-k*.18],[s*.89,.29,.34-k*.18],[s*.5,.28,.43-k*.18]]);
  tube(gear,steel,[[0,.37,d.rear],[s*.52,.37,d.rear],[s*.83,.37,d.rear]],.035,detail);oval(gear,black,[s*.62,.37,d.rear],[.09,.065,.065]);
  if(detail===1)for(let k=0;k<5;k++)part(gear,new T.TorusGeometry(.057,.009,5,12),steel,[s*(.59+k*.015),.37,d.rear],[1,1,1],[0,Math.PI/2,0]);
 }
 part(gear,loft([[-2.05,.12,.37,.13],[-1.85,.19,.38,.18],[-1.5,.21,.4,.18]],detail===1?24:10),steel);for(let i=0;i<(detail===1?9:3);i++)box(gear,carbon,[0,.56,-1.51-i*.055*(detail===1?1:3)],[.30,.028,.018]);
 // Intake plenum and individual induction runners; the cover can actually reveal these.
 box(engine,carbon,[0,.78,-1.12],[.26,.13,.50]);for(const s of [-1,1])for(let i=0;i<(detail===1?3:1);i++)tube(engine,steel,[[0,.78,-.94-i*.15],[s*.17,.81,-.94-i*.15],[s*.25,.68,-.94-i*.15]],.027,detail);
 tube(p.exhaust,copper,[[0,.4,-1.6],[0,.46,-1.9],[0,.58,-2.25]],.06,detail);
 if(!formula){
  const gt=type==='gt3';
  // Built once, shown only as this individual glazing panel takes damage.
  for(const [key,z,y] of [['windscreen',.78,gt?.94:.85],['rearWindow',-1.14,.91]]){
   const points=[];for(let ray=0;ray<9;ray++){const angle=ray*Math.PI*2/9,ox=.17,oy=y;points.push(ox,oy,z,ox+Math.cos(angle)*.17,oy+Math.sin(angle)*.10,z-.025,ox+Math.cos(angle)*.17,oy+Math.sin(angle)*.10,z-.025,ox+Math.cos(angle+.12)*.29,oy+Math.sin(angle+.12)*.17,z-.06);}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));const cracks=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc6e4eb,transparent:true,opacity:.8}));cracks.userData.cracks=true;cracks.visible=false;p[key].add(cracks);
  }
 }
}

