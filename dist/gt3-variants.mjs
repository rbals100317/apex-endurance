import {ventedHood} from './body-refinement.mjs';
import {newGT3Lights,newGT3Hood,newGT3Details} from './expanded-bodywork.mjs';
import * as T from './three.module.js';
import {part,box,oval,loft,panel,tube,grille,wing} from './vehicle-geometry.mjs';
import {gt3Models} from './vehicle-types.mjs';
// Original procedural approximations based on manufacturer reference photos.
export function variantLights(p,side,type,d,m,detail){
 if(['gt3_ferrari','gt3_amg','gt3_aston'].includes(type))return newGT3Lights(p,side,type,d,m,detail);
 const {carbon,black,lamp,brake,trim}=m,s=side,z=d.length/2;
 const light=p[s>0?'lightLeft':'lightRight'];
 if(type==='gt3_lambo'){
  const pts=[[s*.54,.64,z-.10],[s*.91,.80,z-.48],[s*.92,.68,z-.10],[s*.72,.60,z+.005]];
  panel(light,carbon,pts);tube(light,lamp,[[s*.59,.65,z-.09],[s*.75,.70,z-.23],[s*.87,.74,z-.36]],.012,detail);
  for(const a of [0,.14]){const x=.66+a; tube(light,lamp,[[s*x,.655+a*.17,z-.09-a*.6],[s*(x+.04),.69+a*.17,z-.18-a*.6],[s*(x+.10),.68+a*.17,z-.12-a*.6]],.01,detail);}
  panel(p.frontWing,black,[[s*.13,.26,z+.027],[s*.88,.29,z-.08],[s*.76,.52,z-.04],[s*.35,.49,z+.03]]);
  tube(p.frontWing,carbon,[[s*.17,.25,z+.055],[s*.37,.50,z+.04],[s*.89,.27,z-.06]],.024,detail);
  panel(p[s>0?'panelLeft':'panelRight'],black,[[s*1.008,.3,-.96],[s*1.015,.75,-.9],[s*.99,.77,-.48],[s*1.01,.37,-.59]]);
  tube(p.rearBumper,brake,[[s*.33,.76,-z-.012],[s*.65,.78,-z+.01],[s*.91,.73,-z+.07]],.018,detail);
 }else{
  panel(light,black,[[s*.49,.83,z+.008],[s*.91,.85,z-.04],[s*.94,.70,z-.03],[s*.51,.70,z+.017]]);
  for(const x of [.61,.81]){tube(light,lamp,[[s*(x-.04),.815,z+.025],[s*x,.72,z+.03],[s*(x+.04),.815,z+.025]],.012,detail);oval(light,lamp,[s*(x+.022),.77,z+.024],[.028,.028,.012]);}
  const kidney=[[s*.055,.27,z+.035],[s*.29,.25,z+.035],[s*.41,.69,z+.03],[s*.33,.85,z+.024],[s*.07,.86,z+.026]];
  panel(p.frontWing,black,kidney);tube(p.frontWing,trim,[...kidney,kidney[0]],.017,detail);
  if(detail>=.5)for(let k=0;k<5;k++)box(p.frontWing,carbon,[s*.22,.34+k*.095,z+.049],[.24,.009,.012]);
  grille(p.frontWing,black,[s*.74,.43,z+.017],[.36,.27,.025],detail);
  tube(p.rearBumper,brake,[[s*.23,.87,-z-.015],[s*.72,.88,-z+.02],[s*.91,.78,-z+.06],[s*.66,.77,-z+.04]],.016,detail);
  panel(p['fenderF'+(s>0?'L':'R')],black,[[s*1.02,.42,.81],[s*1.022,.84,.8],[s*.99,.90,.57],[s*1.01,.39,.55]]);
 }
}
export function variantHood(p,type,d,m,detail){
 if(['gt3_ferrari','gt3_amg','gt3_aston'].includes(type))return newGT3Hood(p,type,d,m,detail);
 const L=d.length/2,bmw=type==='gt3_bmw',y=bmw?.88:.75;
 ventedHood(p.hood,m,[[.76,.60,y],[1.12,.65,y-.01],[1.72,.61,y-.10],[L-.02,.43,y-(bmw?.10:.23)]],[{u1:.25,u2:.76,z1:1.0,z2:1.58},{u1:-.76,u2:-.25,z1:1.0,z2:1.58}],detail);
}
export function variantDetails(g,p,type,d,m,detail){
 if(['gt3_ferrari','gt3_amg','gt3_aston'].includes(type))return newGT3Details(g,p,type,d,m,detail);
 const {paint,trim,carbon,black,alloy}=m,c=gt3Models[type],bmw=type==='gt3_bmw',L=d.length/2;
 // Each model has its own load-bearing wing support silhouette.
 for(const s of [-1,1]){
  panel(p.rearWing,carbon,[[s*.58,.8,-L+.3],[s*.58,1.43,-L+.3],[s*.58,1.52,-L+.04],[s*.58,1.42,-L+.02],[s*.58,.8,-L+.22]]);
  if(detail===1){part(p[s>0?'panelLeft':'panelRight'],new T.TorusGeometry(.05,.008,6,24),alloy,[s*1.012,.81,-.92],[1,1,1],[0,s*Math.PI/2,0]);for(let i=0;i<6;i++)box(p['fenderF'+(s>0?'L':'R')],black,[s*.83,bmw?1.055:.94,d.front-.18+i*.06],[.20,.012,.024]);}
 }
 if(!bmw){
  // Hexagonal scoop, louvred engine cover and STO-derived dorsal fin.
  part(p.roof,loft([[-.9,.13,c.top+.06,.045],[-.43,.17,c.top+.11,.075],[-.12,.17,c.top+.10,.08]],12),paint);
  panel(p.roof,black,[[-.13,c.top+.06,-.106],[-.14,c.top+.14,-.106],[-.07,c.top+.18,-.106],[.07,c.top+.18,-.106],[.14,c.top+.14,-.106],[.13,c.top+.06,-.106]]);
  panel(p.engineCover,carbon,[[0,.86,-2.05],[0,1.12,-1.62],[0,c.top+.10,-.69],[0,.85,-.69]]);
  for(let k=0;k<(detail===1?10:5);k++)box(p.engineCover,black,[0,.94-k*.01,-1.12-k*(detail===1?.07:.14)],[.73,.016,.03]);
 }else{
  // Flat boot, high shoulder and M-inspired blue/red stripe inserts.
  part(p.engineCover,loft([[-L+.08,.73,.85,.04],[-1.92,.76,.90,.045],[-1.4,.66,.95,.035]],20),paint);
  for(const [x,color] of [[-.33,0x4daddc],[-.20,0x274796],[-.07,0xd94848]]){const mat=new T.MeshStandardMaterial({color,roughness:.36});panel(p.hood,mat,[[x,.918,.88],[x+.09,.918,.88],[x+.18,.837,2.05],[x+.09,.837,2.05]]);}
 }
}
export function gt3Mechanics(g,p,type,d,m,detail){
 const c=gt3Models[type],{carbon,alloy,black}=m,bmw=c.engineZ>0,inline=type==='gt3_bmw',lambo=type==='gt3_lambo';
 p.engine.clear();p.exhaust.clear();
 const engine=p.engine,z=c.engineZ,y=bmw?.59:lambo?.56:.44;
 box(engine,alloy,[0,y,z],[inline?.37:.66,bmw?.37:.26,bmw?.85:.58]);
 const cylinders=type==='gt3_amg'||type==='gt3_aston'?4:bmw?6:lambo?5:3;
 for(let i=0;i<(detail<.5?2:cylinders);i++)for(const s of inline?[0]:[-1,1]){
  const dz=z+.28-i*(bmw?.12:lambo?.13:.22);
  box(engine,carbon,[s*.22,y+.18,dz],[inline?.30:.19,.12,.085],[0,0,inline?0:s*.3]);
  if(detail===1)tube(engine,alloy,[[s*.24,y+.07,dz],[s*.31,y+.16,dz],[0,y+.24,dz]],.025,.5);
 }
 if(bmw){oval(engine,alloy,[.30,.61,z+.12],[.13,.14,.13]);tube(engine,black,[[.32,.62,z+.12],[.42,.63,z+.47],[.40,.52,1.83]],.05,detail);}
 for(const s of [-1,1]){
  const tailZ=-d.length/2-.04,tailX=lambo?s*.22:bmw?s*.71:s*.13,tailY=lambo?.63:.31;
  part(p.exhaust,new T.CylinderGeometry(.057,.06,.18,detail===1?18:8,1,true),alloy,[tailX,tailY,tailZ+.08],[1,1,1],[Math.PI/2,0,0]);oval(p.exhaust,black,[tailX,tailY,tailZ-.015],[.047,.047,.006]);
  tube(p.exhaust,alloy,[[s*.26,y,z-.15],[s*.42,.32,-1.8],[tailX,tailY,tailZ+.14]],.035,detail);
  if(bmw)p[s>0?'radiatorLeft':'radiatorRight'].position.z=2.1;
 }
 if(p.rollcage)p.rollcage.scale.y=(c.top-.07)/1.36;
}

