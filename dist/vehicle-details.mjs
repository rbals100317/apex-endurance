import {bodyConfig} from './vehicle-types.mjs';
import {ventedHood} from './body-refinement.mjs';
import * as T from './three.module.js';
import {part,box,oval,panel,tube,surface,loft,wing} from './vehicle-geometry.mjs';
// Close-range hardware follows the reviewed rear/three-quarter references.
// Geometry is attached to the matching detachable assembly before batching.
export function gtHood(group,paint,carbon,black,detail){
 const vents=[{u1:.24,u2:.73,z1:1.10,z2:1.62},{u1:-.73,u2:-.24,z1:1.10,z2:1.62}];
 ventedHood(group,{paint,carbon,black},[[.78,.58,.84],[1.10,.58,.77],[1.62,.58,.64],[2.26,.42,.48]],vents,detail);
}
function fastener(g,mat,p,rotation=[0,0,0]){part(g,new T.CylinderGeometry(.009,.009,.004,6),mat,p,[1,1,1],rotation);}
export function addVehicleDetails(g,p,m,type,detail){
 const {carbon,alloy,black,paint,trim,lamp}=m;
 if(type==='formula'){
  if(detail!==1)return;
  // Central DRS actuator, hinge line and lower beam wing; no false active DRS simulation.
  part(p.rearWing,loft([[-2.51,.025,1.43,.02],[-2.32,.044,1.47,.04],[-2.08,.018,1.42,.016]],12),carbon);
  tube(p.rearWing,alloy,[[0,1.46,-2.34],[0,1.37,-2.49]],.008);
  for(const s of [-1,1]){
   tube(p.rearWing,alloy,[[s*.72,1.36,-2.47],[s*.72,1.43,-2.43]],.007);
   for(const z of [-2.18,-2.42])fastener(p.rearWing,trim,[s*.86,1.41,z]);
   for(const z of [-1.85,1.75]){
    // Brake inlet at the upright, with a deep opening and a collar around the duct.
    const duct=new T.Group();p['suspension'+(z>0?'F':'R')+(s>0?'L':'R')].add(duct);part(duct,loft([[z-.14,.075,.4,.1],[z+.02,.09,.44,.115],[z+.14,.07,.46,.08]],12),carbon,[s*.69,0,0]);
    oval(duct,black,[s*.69,.46,z+.146],[.051,.062,.007]);
    for(const y of [.36,.53])oval(p['suspension'+(z>0?'F':'R')+(s>0?'L':'R')],alloy,[s*.84,y,z],[.027,.027,.027]);
   }
   const pod=p[s>0?'panelLeft':'panelRight'];for(let k=0;k<8;k++)fastener(pod,alloy,[s*(.71-k*.016),.51-k*.008,-.9-k*.07]);
  }
  wing(p.rearWing,carbon,{span:1.4,chord:.19,y:.68,z:-2.31,angle:.08});
 }else{
  const gt=type==='gt3';
  // Sculpted swan-neck GT supports versus the broad endurance-car wing pylons.
  if(gt)for(const s of [-1,1]){
   const shape=new T.Shape();shape.moveTo(-2.1,.8);shape.bezierCurveTo(-1.98,.92,-1.66,1.34,-1.82,1.54);shape.bezierCurveTo(-1.91,1.65,-2.13,1.6,-2.23,1.48);shape.lineTo(-2.18,1.46);shape.bezierCurveTo(-2.06,1.54,-1.93,1.54,-1.91,1.47);shape.bezierCurveTo(-1.87,1.25,-2.16,.94,-2.18,.8);shape.closePath();
   const geo=new T.ExtrudeGeometry(shape,{depth:.036,bevelEnabled:false,curveSegments:detail===1?16:6});
   // Shape x is longitudinal z; extrusion becomes lateral x.
   geo.applyMatrix4(new T.Matrix4().set(0,0,1,s*.56-.018,0,1,0,0,1,0,0,0,0,0,0,1));part(p.rearWing,geo,carbon);
  }
  if(!gt){const top=bodyConfig(type).top;
   // Rectangular twin-channel roof scoop rather than the former small oval bubble.
   part(p.roof,loft([[-.83,.13,top+.035,.045],[-.44,.2,top+.065,.055],[-.23,.21,top+.05,.05]],24),paint);
   box(p.roof,black,[0,top+.05,-.218],[.35,.105,.014]);box(p.roof,carbon,[0,top+.05,-.205],[.014,.11,.018]);
   for(const s of [-1,1]){
    const side=p['fenderF'+(s>0?'L':'R')];
    panel(side,black,[[s*.43,.69,1.17],[s*.63,.75,1.09],[s*.74,.87,1.8],[s*.52,.65,1.94]]);
    tube(side,paint,[[s*.58,.74,1.04],[s*.67,.95,1.35],[s*.77,.99,1.65],[s*.84,.89,1.95]],.034,detail);
    panel(side,carbon,[[s*.62,.74,1.09],[s*.7,.85,1.26],[s*.65,.68,1.47],[s*.54,.64,1.4]]);
   }
  }
  if(detail!==1)return;
  const amber=new T.MeshStandardMaterial({color:0xf0ac38,emissive:0xff8500,emissiveIntensity:.7}),tow=new T.MeshStandardMaterial({color:0xe54c39,roughness:.6});
  // Recessed fuel couplings, side position LEDs, mirror glass borders, quick-release pins.
  for(const s of [-1,1]){
   const side=p[s>0?'panelLeft':'panelRight'];
   part(side,new T.TorusGeometry(.047,.008,5,20),alloy,[s*.961,.83,-.93],[1,1,1],[0,s*Math.PI/2,0]);
   part(side,new T.CircleGeometry(.039,20),black,[s*.959,.83,-.93],[1,1,1],[0,s*Math.PI/2,0]);
   for(let k=0;k<3;k++)part(side,new T.CircleGeometry(.017,10),gt?lamp:amber,[s*1.006,.64-k*.055,.64],[1,1,1],[0,s*Math.PI/2,0]);
   for(const z of [1.05,1.88])fastener(p.hood,alloy,[s*.46,.84-(z-.78)*.245,z]);
   for(let k=0;k<7;k++)fastener(side,alloy,[s*1.012,.28,-.75+k*.19],[0,0,Math.PI/2]);
   tube(g,carbon,[[s*.72,.88,.72],[s*.78,.98,.68],[s*.96,1.025,.65]],.009);
  }
  // Rear mesh outlet, actual recessed exhaust bores, and red tow loop visible behind the car.
  box(p.rearBumper,black,[0,.48,gt?-2.33:-2.48],[gt?1.35:1.5,.18,.025]);
  for(let i=-8;i<=8;i++)box(p.rearBumper,alloy,[i*.075,.48,gt?-2.349:-2.499],[.006,.15,.004]);
  part(p.frontWing,new T.TorusGeometry(.045,.009,6,24),tow,[gt?.35:.16,.32,gt?2.37:2.51]);
  part(p.rearBumper,new T.TorusGeometry(.045,.009,6,24),tow,[-.38,.41,gt?-2.38:-2.53]);
 }
}

