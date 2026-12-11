import {intakeDuct,aeroStrut} from './body-refinement.mjs';
import {singleSeaterFit} from './cockpit-fit.mjs';
import * as T from './three.module.js';
import {part,box,oval,loft,panel,tube,wing,curvedGlass} from './vehicle-geometry.mjs';
import {buildHalo,buildAeroscreen} from './halo.mjs';
export function singleSeater(g,p,m,type,d,detail,hidden){
 const {paint,trim,carbon,black,alloy,brake}=m,ev=type==='formula_e',L=d.length/2;
 // Thick carbon survival cell and sculpted sidepods leave a real cockpit opening.
 part(g,loft([[-1.9,.28,.27,.10],[-.8,.35,.34,.17],[.2,.32,.39,.18],[.76,.26,.39,.13]],detail===1?32:16),paint);
 part(g,loft([[-2.14,.56,.18,.025],[-.6,.78,.18,.025],[.8,.6,.18,.025],[1.65,.17,.18,.025]],20),carbon);
 part(p.nose,loft(ev?[[.60,.29,.55,.12],[1.13,.24,.42,.09],[1.85,.11,.30,.05],[2.40,.055,.25,.025]]:[[.60,.27,.50,.11],[1.24,.21,.40,.08],[1.95,.14,.30,.055],[2.48,.11,.26,.025]],detail===1?32:16),paint);
 for(const side of [-1,1]){
  const pod=p[side>0?'panelLeft':'panelRight'];
  part(pod,loft(ev?[[-1.90,.20,.43,.16],[-1.05,.27,.56,.23],[-.3,.24,.54,.21],[.55,.16,.45,.11]]:[[-1.65,.12,.43,.16],[-1.0,.26,.58,.22],[-.3,.28,.60,.22],[.49,.24,.53,.15]],detail===1?28:14,3,{capEnd:false}),paint,[side*(ev?.51:.49),0,0]);
  intakeDuct(pod,{carbon,black},ev?(side>0?[.36,.65,.40,.53,.565,.16]:[-.65,-.36,.40,.53,.565,.16]):(side>0?[.30,.70,.45,.65,.515,.18]:[-.70,-.30,.45,.65,.515,.18]),detail);
  tube(pod,trim,[[side*.35,.69,.44],[side*.74,.67,.35],[side*.74,.48,-.9],[side*.47,.37,-1.7]],.014,detail);
  tube(g,carbon,[[side*.29,.59,.62],[side*.31,.78,.22],[side*.31,.81,-.39],[side*.29,.78,-.65]],.042,detail);
  for(const [z,axle] of [[d.front,'F'],[d.rear,'R']]){
   const susp=p['suspension'+axle+(side>0?'L':'R')];for(const y of [.33,.52]){aeroStrut(susp,carbon,[side*.22,y,z-.27],[side*.82,.37,z],detail);aeroStrut(susp,carbon,[side*.82,.37,z],[side*.22,y,z+.27],detail);}
   tube(susp,alloy,[[side*.22,.63,z-.13],[side*.79,.38,z]],.011,detail);
  }
  const mir=p[side>0?'mirrorLeft':'mirrorRight'];tube(mir,carbon,[[side*.29,.78,.35],[side*.58,.86,.40]],.015,detail);oval(mir,paint,[side*.62,.88,.4],[.13,.045,.07]);box(mir,alloy,[side*.62,.88,.337],[.18,.045,.006]);
  const flap=p[side>0?'frontFlapLeft':'frontFlapRight'],ep=p[side>0?'endplateLeft':'endplateRight'];
  if(ev){
   // GEN3 Evo's arrow-shaped, layered front body and rear wheel fairings.
   for(const [h,z] of [[.22,2.25],[.28,2.12]])panel(flap,paint,[[side*.08,h+.04,z+.15],[side*.80,h+.01,z-.14],[side*.72,h,z-.46],[side*.18,h+.02,z-.29]]);
   panel(ep,carbon,[[side*.80,.22,2.27],[side*.82,.44,2.06],[side*.82,.40,1.64],[side*.78,.21,1.71]]);
   const tail=p[side>0?'rearEndplateLeft':'rearEndplateRight'];part(tail,loft([[-2.39,.12,.35,.11],[-1.88,.16,.55,.24],[-1.38,.12,.67,.20],[-1.08,.05,.55,.12]],detail===1?24:12),paint,[side*.69,0,0]);
   tube(tail,trim,[[side*.67,.62,-1.17],[side*.78,.69,-1.53],[side*.77,.46,-2.28]],.012,detail);
  }else{
   const foil=wing(flap,paint,{span:.82,chord:.32,y:.25,z:2.24,angle:.045,detail});foil.position.x=side*.47;
   wing(ep,carbon,{span:.30,chord:.38,y:.34,z:2.10,angle:.10,detail}).position.x=side*.82;
   panel(ep,paint,[[side*.99,.2,2.46],[side*.99,.21,1.98],[side*.99,.44,2.00],[side*.99,.43,2.43]]);
   const bumper=p[side>0?'rearEndplateLeft':'rearEndplateRight'];panel(bumper,paint,[[side*.92,.25,-1.81],[side*.93,.56,-1.81],[side*.87,.60,-2.32],[side*.76,.27,-2.47]]);
   box(p.rearWing,carbon,[side*.30,.805,-2.16],[.045,.66,.12]);
  }
  if(detail===1)for(let k=0;k<6;k++)box(pod,black,[side*.57,.77-k*.016,-.59-k*.09],[.22,.012,.026]);
 }
 wing(p.frontWing,carbon,{span:ev?1.40:1.85,chord:.30,y:.20,z:2.27,angle:.025,detail});
 if(ev){
  // GEN3 has no conventional elevated rear wing: low twin rear aero planes.
  for(const side of [-1,1]){const o=wing(p.rearWing,carbon,{span:.49,chord:.44,y:.43,z:-2.23,angle:.06,detail});o.position.x=side*.56;}
  panel(p.rearFlap,trim,[[-.64,.47,-2.33],[.64,.47,-2.33],[.40,.54,-2.10],[-.40,.54,-2.10]]);
 }else{wing(p.rearWing,paint,{span:1.44,chord:.38,y:1.12,z:-2.19,angle:.07,detail});wing(p.rearFlap,carbon,{span:1.42,chord:.18,y:1.02,z:-2.32,angle:.08,detail});}
 part(p.engineCover,loft([[-2.16,.12,.48,.11],[-1.42,.22,.72,.24],[-.78,.20,.91,.29],[-.60,.12,1.04,.12]],detail===1?28:14),paint);
 panel(p.engineCover,carbon,[[0,.62,-2.13],[0,ev?.93:1.10,-1.12],[0,1.16,-.66],[0,.73,-.66]]);
 oval(p.engineCover,black,[0,1.12,-.51],[.092,.055,.008]);
 for(let k=-3;k<=3;k++)box(p.diffuser,carbon,[k*.16,.23,-2.15],[.014,.18,.50],[.16,0,0]);
 if(ev)buildHalo(p.halo,carbon,detail,type);else buildAeroscreen(p.halo,carbon,detail);
 const driver=new T.Group();g.add(driver);oval(driver,new T.MeshStandardMaterial({color:0xe2e7e8,roughness:.45}),[0,singleSeaterFit[type].helmet,-.26],[.16,.18,.17]);oval(driver,black,[0,singleSeaterFit[type].eye+.01,-.097],[.14,.05,.013]);hidden.push(driver);
 box(g,brake,[0,.46,-2.41],[.12,.06,.03]);
}
export function electricHardware(p,{alloy,carbon,black},detail){
 p.engine.clear();p.exhaust.clear();p.gearbox.clear();
 part(p.engine,new T.CylinderGeometry(.18,.18,.48,detail===1?28:12),alloy,[0,.46,-1.17],[1,1,1],[0,0,Math.PI/2]);box(p.engine,carbon,[0,.67,-1.06],[.46,.15,.43]);
 box(p.exhaust,carbon,[0,.36,-.66],[.48,.25,.73]);box(p.gearbox,alloy,[0,.37,-1.56],[.33,.25,.36]);
 const cable=new T.MeshStandardMaterial({color:0xe87b30,roughness:.56});for(const side of [-1,1]){tube(p.engine,cable,[[side*.16,.68,-.9],[side*.26,.64,-.74],[side*.23,.47,-.47]],.017,detail);box(p.exhaust,black,[side*.25,.41,-.54],[.02,.13,.4]);}
}

