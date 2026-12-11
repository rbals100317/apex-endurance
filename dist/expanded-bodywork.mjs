import {ventedHood} from './body-refinement.mjs';
import * as T from './three.module.js';
import {part,box,oval,loft,panel,tube,grille,wing} from './vehicle-geometry.mjs';
import {bodyConfig} from './vehicle-types.mjs';
export function newGT3Lights(p,side,type,d,m,detail){
 const {carbon,black,lamp,trim,brake}=m,L=d.length/2,light=p[side>0?'lightLeft':'lightRight'];
 if(type==='gt3_ferrari'){
  panel(light,carbon,[[side*.56,.75,L-.11],[side*.93,.78,L-.31],[side*.91,.68,L-.07],[side*.58,.67,L-.02]]);
  tube(light,lamp,[[side*.58,.73,L-.08],[side*.74,.75,L-.19],[side*.90,.75,L-.27]],.013,detail);
  grille(p.frontWing,black,[side*.66,.39,L-.002],[.50,.23,.035],detail);
  panel(p[side>0?'panelLeft':'panelRight'],black,[[side*1.022,.39,-.65],[side*1.025,.83,-.67],[side*.99,.89,-.23],[side*1.02,.47,-.14]]);
  tube(p.rearBumper,brake,[[side*.30,.78,-L-.014],[side*.75,.78,-L+.01],[side*.86,.71,-L+.04]],.012,detail);
 }else{
  const amg=type==='gt3_amg',y=amg?.79:.81;
  panel(light,carbon,[[side*.53,y+.06,L-.008],[side*.91,y+.09,L-.12],[side*.95,y-.055,L-.055],[side*.60,y-.075,L+.025]]);tube(light,lamp,[[side*.56,y+.035,L+.024],[side*.72,y+.07,L+.03],[side*.91,y+.02,L-.01]],.012,detail);
  for(const x of [.68,.82])oval(light,lamp,[side*x,y-.005,L+.038],[.045,.035,.012]);
  if(amg){
   panel(p.frontWing,black,[[side*.03,.31,L+.04],[side*.50,.35,L+.03],[side*.53,.63,L+.015],[side*.03,.69,L+.025]]);
   if(detail>=.5)for(let k=0;k<7;k++)box(p.frontWing,trim,[side*(.06+k*.064),.49,L+.047],[.014,.29,.012]);
  }else{panel(p.frontWing,black,[[side*.02,.27,L+.035],[side*.76,.36,L+.015],[side*.66,.64,L+.01],[side*.02,.58,L+.03]]);if(detail>=.5)for(let k=0;k<5;k++)box(p.frontWing,carbon,[side*.34,.33+k*.055,L+.043],[.58,.012,.01]);}
  panel(p['fenderF'+(side>0?'L':'R')],black,[[side*1.024,.49,.75],[side*1.022,.84,.77],[side*1.02,.83,.36],[side*1.024,.47,.41]]);
  tube(p.rearBumper,brake,[[side*.17,.80,-L-.02],[side*.70,.82,-L+.01],[side*.92,.73,-L+.05]],.014,detail);
 }
}
export function newGT3Hood(p,type,d,{paint,black,carbon},detail){
 const front=type!=='gt3_ferrari',L=d.length/2,y=front?.82:.69;
 ventedHood(p.hood,{paint,black,carbon},[[.76,.58,y+.04],[1.14,.64,y+.035],[1.72,.60,y-.02],[L-.02,.42,y-.12]],[{u1:.27,u2:.77,z1:.97,z2:1.60},{u1:-.77,u2:-.27,z1:.97,z2:1.60}],detail);
}
export function newGT3Details(g,p,type,d,{paint,trim,carbon,black,alloy},detail){
 const c=bodyConfig(type),L=d.length/2;
 for(const side of [-1,1]){
  // Curved swan-neck supports carry the full-width GT wing.
  tube(p.rearWing,carbon,[[side*.56,.82,-L+.31],[side*.56,1.50,-L+.35],[side*.56,1.54,-L+.10],[side*.56,1.43,-L+.06]],.025,detail);
  for(let k=0;k<(detail===1?8:3);k++)box(p['fenderF'+(side>0?'L':'R')],black,[side*.82,.99,d.front-.21+k*(detail===1?.056:.15)],[.20,.012,.022]);
  if(type==='gt3_ferrari')tube(p[side>0?'panelLeft':'panelRight'],paint,[[side*.99,.87,-.15],[side*1.04,.77,-.53],[side*.99,.45,-.77]],.028,detail);
 }
 part(p.engineCover,loft([[-L+.07,.70,.77,.045],[-1.75,.72,.84,.06],[-1.12,.59,.89,.045]],24),paint);
 if(type==='gt3_ferrari')for(let k=0;k<(detail===1?9:4);k++)box(p.engineCover,black,[0,.92,-1.0-k*(detail===1?.075:.17)],[.70,.014,.025]);
 if(detail===1){for(const side of [-1,1]){part(p.hood,new T.CylinderGeometry(.018,.018,.008,12),alloy,[side*.46,.84,1.65]);part(p[side>0?'panelLeft':'panelRight'],new T.TorusGeometry(.05,.009,6,24),trim,[side*(d.width+.01),.78,-.90],[1,1,1],[0,Math.PI/2,0]);}}
}
export function prototypeLights(p,side,type,d,m,detail){
 const {black,carbon,lamp,brake}=m,L=d.length/2,light=p[side>0?'lightLeft':'lightRight'];
 const cad=type==='wec_cadillac',ferrari=type==='wec_ferrari';
 // Lamp clusters are embedded into distinct cut-out front faces.
 panel(light,carbon,[[side*.66,.86,L-.12],[side*.95,.88,L-.20],[side*.97,.47,L-.015],[side*.71,.48,L+.006]]);
 if(cad){for(const x of [.76,.86])tube(light,lamp,[[side*x,.50,L+.015],[side*(x+.015),.70,L-.07],[side*(x+.035),.86,L-.16]],.012,detail);}
 else if(ferrari){for(const y of [.57,.65,.73])tube(light,lamp,[[side*.73,y,L+.013-(y-.57)*.4],[side*.91,y+.025,L-.04-(y-.57)*.4]],.011,detail);}
 else{for(const x of [.75,.86])for(const y of [.59,.70,.81])oval(light,lamp,[side*x,y,L-.02-(y-.59)*.6],[.033,.028,.014]);}
 tube(p.rearBumper,brake,[[side*.16,.74,-L-.017],[side*.64,.74,-L+.01],[side*.93,cad?.64:.74,-L+.045]],.012,detail);
}
export function prototypeDetails(g,p,type,d,{paint,trim,carbon,black,alloy},detail){
 const c=bodyConfig(type),L=d.length/2,ferrari=type==='wec_ferrari',cad=type==='wec_cadillac';
 part(p.hood,loft([[.76,.34,.69,.06],[1.25,.37,.63,.075],[1.92,.31,.48,.065],[L,.21,.37,.045]],detail===1?32:16),paint);
 // Deep ducts between the central nose and independent front wheel arches.
 for(const side of [-1,1]){
  panel(p.hood,black,[[side*.40,.65,.92],[side*.63,.78,1.28],[side*.60,.65,1.87],[side*.34,.46,2.12]]);
  panel(p['fenderF'+(side>0?'L':'R')],carbon,[[side*.61,.85,1.08],[side*.90,.96,1.04],[side*.91,.95,1.35],[side*.66,.87,1.42]]);
  for(let k=0;k<(detail===1?7:3);k++)box(p['fenderF'+(side>0?'L':'R')],black,[side*.78,.977,1.10+k*(detail===1?.043:.10)],[.23,.012,.018]);
  const pod=p[side>0?'panelLeft':'panelRight'];panel(pod,black,[[side*1.005,.31,-.84],[side*1.015,.72,-.75],[side*.99,.78,-.19],[side*1.005,.35,-.29]]);
  tube(pod,trim,[[side*.99,.78,-.17],[side*1.03,.68,-.60],[side*.98,.34,-.88]],.012,detail);
  panel(p.frontWing,carbon,[[side*.79,.28,L+.03],[side*1.03,.37,L-.15],[side*1.02,.43,L-.55],[side*.88,.31,L-.34]]);
 }
 part(p.roof,loft([[-1.05,.13,c.top+.04,.05],[-.60,.16,c.top+.08,.07],[-.26,.15,c.top+.07,.065]],detail===1?24:12),paint);
 panel(p.roof,black,[[-.12,c.top+.04,-.24],[-.12,c.top+.13,-.24],[.12,c.top+.13,-.24],[.12,c.top+.04,-.24]]);
 panel(p.engineCover,paint,[[0,.63,-L+.07],[0,c.top+.02,-1.48],[0,c.top+.11,-.72],[0,.76,-.72]]);
 if(ferrari){wing(p.rearWing,paint,{span:1.90,chord:.18,y:.86,z:-L+.12,angle:.025,detail});for(const side of [-1,1])tube(p.engineCover,trim,[[side*.44,.86,-1.08],[side*.45,.79,-1.74],[side*.66,.76,-L+.04]],.015,detail);}
 if(cad)for(const side of [-1,1])panel(p.engineCover,trim,[[side*.13,.86,-1.03],[side*.35,.86,-1.05],[side*.80,.76,-L+.10],[side*.60,.74,-L+.12]]);
}
export function prototypeHardware(p,type,{alloy,carbon,black},detail){
 const v8=type==='wec_cadillac',cylinders=v8?4:3,z=-1.13,hot=new T.MeshStandardMaterial({color:0x997659,roughness:.46,metalness:.75}),hv=new T.MeshStandardMaterial({color:0xe58032,roughness:.55});p.engine.clear();p.exhaust.clear();
 box(p.engine,alloy,[0,.51,z],[.56,.32,.76]);for(const side of [-1,1]){
  box(p.engine,carbon,[side*.19,.71,z],[.19,.13,.70],[0,0,side*.25]);
  for(let k=0;k<(detail<.5?2:cylinders);k++){const dz=z+.24-k*(v8?.16:.22);tube(p.engine,alloy,[[side*.12,.76,dz],[side*.28,.73,dz],[side*.29,.58,dz]],.025,detail);tube(p.exhaust,hot,[[side*.27,.53,dz],[side*.39,.38,dz],[side*.37,.39,-1.85]],.021,detail);}
  if(!v8){oval(p.engine,alloy,[side*.40,.44,-1.70],[.11,.13,.12]);tube(p.engine,black,[[side*.40,.44,-1.7],[side*.45,.67,-1.5],[side*.26,.78,-1.09]],.04,detail);}
  const out=-2.41;part(p.exhaust,new T.CylinderGeometry(.05,.06,.20,detail===1?20:8,1,true),alloy,[side*.34,.65,out],[1,1,1],[Math.PI/2,0,0]);oval(p.exhaust,black,[side*.34,.65,out-.103],[.042,.042,.005]);
  tube(p.engine,hv,[[side*.12,.44,-.76],[side*.30,.39,-.63],[side*.34,.34,.30]],.014,detail);
 }
 part(p.engine,new T.CylinderGeometry(.12,.12,.41,detail===1?24:10),alloy,[0,.33,-.66],[1,1,1],[0,0,Math.PI/2]);
}

