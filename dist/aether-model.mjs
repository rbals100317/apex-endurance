import {skinPanel} from './attachment-finish-r3.mjs';
import * as T from './three.module.js';
import {part,box,oval,tube,panel,loft,surface,wing} from './vehicle-geometry.mjs';
import {sweptSplitter} from './body-finishing.mjs';
const gold=new T.MeshPhysicalMaterial({name:'AETHER satin gold titanium',color:0xc7a45e,metalness:.82,roughness:.30,clearcoat:.55});
const titanium=new T.MeshStandardMaterial({name:'AETHER titanium and magnesium hardware',color:0x798188,metalness:.85,roughness:.37});
const orange=new T.MeshStandardMaterial({name:'1000V insulated HV cable',color:0xbd612c,roughness:.55});
const canopyGlass=new T.MeshPhysicalMaterial({name:'AETHER laminated smoked canopy',color:0x92adbb,roughness:.065,metalness:0,ior:1.52,clearcoat:1,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide});
function sample(rows,z){let j=0;while(j<rows.length-2&&rows[j+1][0]<z)j++;const a=rows[Math.max(0,j-1)],b=rows[j],c=rows[j+1],d=rows[Math.min(rows.length-1,j+2)],t=(z-b[0])/(c[0]-b[0]);return b.map((v,k)=>k===0?z:.5*(2*v+(-a[k]+c[k])*t+(2*a[k]-5*v+4*c[k]-d[k])*t*t+(-a[k]+3*v-3*c[k]+d[k])*t*t*t));}
// Independent fender pods leave real daylight through the sculpted side tunnels.
function fender(group,side,axle,rows,paint,carbon,detail){
 const N=detail===1?64:detail===.5?28:14,M=detail===1?20:8,p=[],ix=[],edge=[];
 for(let i=0;i<=N;i++){const z=rows[0][0]+(rows.at(-1)[0]-rows[0][0])*i/N,[,top,inside]=sample(rows,z),dz=z-axle,cut=Math.abs(dz)<.414?.37+Math.sqrt(.414**2-dz*dz):.23;
  const profile=[[side*inside,top-.13,z],[side*.76,top-.02,z],[side*.88,top,z],[side*1.025,top-.035,z],[side*1.045,Math.max(cut+.01,top-.19),z],[side*1.02,cut,z]],curve=new T.CatmullRomCurve3(profile.map(a=>new T.Vector3(...a)),false,'centripetal');
  for(let j=0;j<=M;j++){const q=curve.getPoint(j/M);q.x=side*Math.min(1.045,Math.abs(q.x));p.push(q.toArray());}edge.push([side*1.026,top-.034,z]);if(i<N)for(let j=0;j<M;j++){const a=i*(M+1)+j;ix.push(a,a+M+1,a+1,a+1,a+M+1,a+M+2);}
 }
 surface(group,paint,p,ix);tube(group,gold,edge.filter((_,i)=>i%(detail===1?5:2)===0),.0065,detail);
 const liner=[],li=[];for(let i=0;i<=32;i++){const a=i/32*Math.PI;for(const x of [.65,1.02])liner.push([side*x,.37+Math.sin(a)*.412,axle+Math.cos(a)*.412]);if(i<32){const k=i*2;li.push(k,k+2,k+1,k+1,k+2,k+3);}}surface(group,carbon,liner,li);
 if(detail===1)for(let k=0;k<5;k++){const z=axle-.24+k*.09,[,top]=sample(rows,z);panel(group,carbon,[[side*.73,top+.002,z],[side*.95,top+.002,z],[side*.94,top-.006,z+.029],[side*.74,top-.006,z+.029]]);}
}
function noseShoulder(group,side,paint,detail){
 const rows=[[1.02,.29,.65,.61,.75],[1.22,.265,.61,.65,.79],[1.53,.21,.53,.66,.82],[1.91,.15,.43,.63,.75],[2.25,.095,.34,.56,.62],[2.50,.055,.29,.47,.44]],N=detail===1?48:20,M=detail===1?14:6,p=[],ix=[];
 for(let j=0;j<=N;j++){const z=1.02+(2.50-1.02)*j/N,[,inner,y,outer,top]=sample(rows,z);for(let i=0;i<=M;i++){const u=i/M;p.push([side*(inner+(outer-inner)*u),y+(top-y)*u+.016*Math.sin(u*Math.PI),z]);if(j<N&&i<M){const k=j*(M+1)+i;ix.push(k,k+1,k+M+1,k+1,k+M+2,k+M+1);}}}surface(group,paint,p,ix);
 tube(group,gold,rows.map(([z,inner,y])=>[side*(inner+.025),y+.014,z]),.006,detail);
}
function canopy(p,carbon,detail,hidden){
 const rows=[[-.88,.15,.70,.16],[-.65,.34,.66,.39],[-.20,.40,.66,.49],[.28,.35,.65,.41],[.76,.24,.64,.19],[1.03,.10,.63,.045]],N=detail===1?56:24,M=detail===1?36:16,points=[],ix=[];
 for(let j=0;j<=N;j++){const z=-.88+1.91*j/N,[,w,y,h]=sample(rows,z);for(let i=0;i<=M;i++){const a=i/M*Math.PI;points.push([Math.cos(a)*w,Math.min(1.143,y+Math.sin(a)*h),z]);if(j<N&&i<M){const k=j*(M+1)+i;ix.push(k,k+1,k+M+1,k+1,k+M+2,k+M+1);}}}
 const glass=surface(p.windscreen,canopyGlass,points,ix);glass.castShadow=false;hidden.push(p.windscreen,p.rearWindow);
 for(const side of [-1,1]){tube(p.roof,gold,rows.map(([z,w,y])=>[side*w,y+.004,z]),.010,detail);tube(p.roof,carbon,rows.map(([z,w,y,h])=>[side*.019,Math.min(1.127,y+h-.018),z]),.012,detail);}
 for(const z of [-.77,.67]){const [,w,y,h]=sample(rows,z),arc=[];for(let i=0;i<=18;i++){const a=i/18*Math.PI;arc.push([Math.cos(a)*w,y+Math.sin(a)*h-.004,z]);}tube(p.roof,carbon,arc,.013,detail);tube(p.roof,gold,arc,.0045,detail);}
 // Tiny rear window exposes the engine bay without enlarging the passenger cell.
 const rear=panel(p.rearWindow,canopyGlass,[[-.28,.82,-.88],[.28,.82,-.88],[.36,.73,-1.38],[-.36,.73,-1.38]]);rear.castShadow=false;
}
function drivetrain(p,d,m,detail){
 const {carbon,black}=m,N=detail===1?16:8;
 // Four rows of four cylinders, four cam covers and separate quad turbo units.
 box(p.engine,titanium,[0,.48,-1.21],[.62,.30,.77]);
 for(const bank of [-1.5,-.5,.5,1.5]){const x=bank*.17;box(p.engine,carbon,[x,.68,-1.20],[.13,.10,.78],[0,0,-Math.sign(bank)*.18]);for(let k=0;k<(detail===1?4:2);k++){const z=-.91-k*(detail===1?.18:.36);part(p.engine,new T.CylinderGeometry(.044,.048,.12,N),titanium,[x,.59,z]);if(detail===1){part(p.engine,new T.CylinderGeometry(.012,.012,.017,6),gold,[x,.742,z]);tube(p.exhaust,titanium,[[x,.54,z],[Math.sign(bank)*.42,.45,z],[Math.sign(bank)*.48,.44,bank<0?-1.67:-.91]],.020,.5);}}}
 for(let k=1;k<=4;k++){const side=k%2?1:-1,z=k<3?-.91:-1.67,node=p['turbo'+k];part(node,new T.TorusGeometry(.087,.037,6,N),titanium,[side*.48,.52,z],[1,1,1],[0,Math.PI/2,0]);part(node,new T.CylinderGeometry(.064,.064,.12,N),black,[side*.53,.52,z],[1,1,1],[0,0,Math.PI/2]);tube(node,titanium,[[side*.48,.58,z],[side*.42,.75,z-.08],[side*.25,.75,-1.2]],.037,detail);}
 part(p.gearbox,loft([[-2.30,.12,.38,.12],[-1.97,.21,.40,.17],[-1.58,.25,.43,.19]],detail===1?28:12),titanium);
 for(const side of [-1,1]){tube(p.gearbox,titanium,[[0,.37,d.rear],[side*.82,.37,d.rear]],.034,detail);for(const axle of ['F','R']){
  const key=axle+(side>0?'L':'R'),z=axle==='F'?d.front:d.rear,node=p['motor'+key];part(node,new T.CylinderGeometry(.128,.14,.23,N),titanium,[side*.52,.38,z],[1,1,1],[0,0,Math.PI/2]);part(node,new T.CylinderGeometry(.112,.112,.015,N),gold,[side*.65,.38,z],[1,1,1],[0,0,Math.PI/2]);tube(node,orange,[[side*.50,.50,z],[side*.42,.28,z*.55],[side*.38,.25,0]],.012,detail);
  for(const y of [.30,.52])tube(p['suspension'+key],carbon,[[side*.25,y,z-.18],[side*.84,.37,z],[side*.25,y,z+.18]],.017,detail);tube(p['suspension'+key],titanium,[[side*.80,.38,z],[side*.36,.64,z-.15]],.015,detail);if(detail>=.5){tube(p['suspension'+key],gold,[[side*.36,.64,z-.15],[side*.2,.64,z-.35]],.024,detail);for(let i=0;i<5;i++)part(p['suspension'+key],new T.TorusGeometry(.035,.005,4,12),titanium,[side*(.22+i*.028),.64,z-.33+i*.03],[1,1,1],[Math.PI/2,0,-side*.7]);}
 }}
 box(p.battery,titanium,[0,.235,-.10],[1.10,.13,1.55]);for(let i=0;i<(detail===1?10:4);i++){const z=-.76+i*(detail===1?.145:.36);box(p.battery,black,[0,.306,z],[1,.015,.018]);}for(const side of [-1,1]){box(p.inverter,titanium,[side*.31,.33,-.78],[.26,.18,.24]);for(let i=0;i<5;i++)box(p.inverter,carbon,[side*.31,.43+i*.001,-.87+i*.04],[.23,.02,.01]);}
 for(const side of [-1,1]){const rad=p[side>0?'radiatorLeft':'radiatorRight'];box(rad,titanium,[side*.68,.45,-.40],[.11,.34,.62],[0,0,-side*.28]);for(let i=0;i<(detail===1?16:5);i++)box(rad,black,[side*.745,.30+i*(detail===1?.020:.06),-.40],[.018,.008,.56]);tube(rad,black,[[side*.64,.56,-.17],[side*.54,.66,-.7],[side*.25,.53,-.95]],.023,detail);}
 for(const side of [-1,1]){part(p.exhaust,new T.CylinderGeometry(.052,.057,.24,N,1,true),titanium,[side*.16,.64,-2.40],[1,1,1],[Math.PI/2,0,0]);oval(p.exhaust,black,[side*.16,.64,-2.525],[.044,.044,.006]);}
}
export function aetherModel(g,p,m,d,detail,hidden){
 const {paint,carbon,black,brake,lamp,attackLamp}=m;
 // Every exposed skin is authored for this concept; no GT3 cabin or generic body shell.
 // The old closed loft crossed the driver's legs/steering column. The cabin is
 // now an open tub: separate sidewalls and a low floor, with no top skin/cap.
 part(g,loft([[-2.48,.43,.34,.14],[-1.77,.40,.39,.17],[-.83,.44,.44,.19]],detail===1?48:20,4,{capEnd:false}),paint);
 part(g,loft([[1.03,.28,.37,.13],[1.54,.20,.32,.10],[2.55,.07,.24,.035]],detail===1?48:20,4,{capStart:false}),paint);
 for(const side of [-1,1]){const wall=p[side>0?'doorLeft':'doorRight'];panel(wall,carbon,[[side*.40,.31,-.81],[side*.40,.31,1.02],[side*.31,.63,1.02],[side*.42,.64,-.81]]);panel(wall,paint,[[side*.45,.29,-.81],[side*.36,.29,1.02],[side*.32,.63,1.02],[side*.44,.64,-.81]]);}
 panel(p.rollcage,carbon,[[-.39,.312,-.81],[.39,.312,-.81],[.30,.312,1.03],[-.30,.312,1.03]]);
 part(p.hood,loft([[.76,.32,.61,.08],[1.15,.27,.55,.085],[1.90,.16,.38,.05],[2.57,.04,.26,.025]],detail===1?40:18,4),paint);tube(p.hood,gold,[[0,.696,.78],[0,.64,1.12],[0,.43,1.85],[0,.288,2.55]],.006,detail);
 sweptSplitter(p.frontWing,carbon,{...d,length:d.length-.13},detail);wing(p.frontWing,carbon,{span:1.93,chord:.29,y:.19,z:2.35,sweep:.22,angle:.03,detail});
 canopy(p,carbon,detail,hidden);
 for(const side of [-1,1]){
  const word=side>0?'Left':'Right',suffix=side>0?'L':'R',pod=p['panel'+word];noseShoulder(p.hood,side,paint,detail);
  fender(p['fenderF'+suffix],side,d.front,[[.66,.59,.57],[.95,.87,.61],[1.23,.95,.64],[1.58,.94,.65],[2.04,.85,.63],[2.52,.56,.46]],paint,carbon,detail);
  fender(p['fenderR'+suffix],side,d.rear,[[-2.51,.61,.56],[-2.05,.91,.62],[-1.63,.96,.65],[-1.08,.86,.58],[-.77,.62,.48]],paint,carbon,detail);
  // Sculpted side vent: folded returns join the blade, sill and recessed radiator.
  part(pod,loft([[-1.24,.11,.38,.09],[-.68,.14,.34,.08],[.1,.12,.33,.065],[.66,.05,.32,.035]],20),carbon,[side*.81,0,0]);
  panel(pod,paint,[[side*.49,.62,.55],[side*.84,.74,.12],[side*.99,.82,-.78],[side*.58,.62,-.93]]);tube(pod,gold,[[side*.49,.63,.55],[side*.84,.75,.12],[side*.99,.83,-.78]],.009,detail);
  panel(pod,carbon,[[side*.96,.28,-.91],[side*.92,.64,-.64],[side*.77,.60,.08],[side*.67,.27,.53]]);tube(pod,gold,[[side*.96,.29,-.91],[side*.91,.34,-.36],[side*.67,.28,.53]],.008,detail);
  part(p['door'+word],loft([[-.74,.035,.69,.07],[-.25,.045,.69,.085],[.40,.04,.66,.08],[.72,.025,.62,.04]],20),paint,[side*.43,0,0]);tube(p['door'+word],gold,[[side*.44,.74,-.72],[side*.46,.74,-.25],[side*.44,.70,.40],[side*.33,.67,.76]],.008,detail);
  const end=p['endplate'+word];panel(end,paint,[[side*1.035,.18,2.54],[side*1.04,.27,1.94],[side*1.035,.72,1.97],[side*.995,.46,2.51]]);tube(end,gold,[[side*1.035,.19,2.54],[side*1.04,.27,1.94],[side*1.035,.72,1.97]],.007,detail);
  const floor=p['floor'+word];panel(floor,carbon,[[side*.30,.17,1.1],[side*1.025,.17,.65],[side*1.035,.18,-2.20],[side*.34,.17,-2.25]]);tube(floor,gold,[[side*1.005,.18,.65],[side*1.005,.19,-1.88],[side*.90,.22,-2.43]],.007,detail);
  const light=p['light'+word];tube(light,carbon,[[side*.25,.37,2.47],[side*.60,.40,2.45],[side*.96,.49,2.31]],.034,detail);tube(light,lamp,[[side*.27,.375,2.497],[side*.60,.415,2.477],[side*.95,.50,2.342]],.012,detail);if(detail===1)tube(light,lamp,[[side*.28,.35,2.492],[side*.61,.385,2.47],[side*.94,.47,2.341]],.005,detail);
  if(detail===1){for(let j=0;j<4;j++){const x=.56+j*.09;oval(light,lamp,[side*x,.413+j*.020,2.477-j*.032],[.025,.009,.010]);}tube(p['brakeDuct'+word],carbon,[[side*.74,.38,2.16],[side*.71,.36,1.86],[side*.66,.39,1.57]],.039,.5);}
  if(attackLamp)tube(light,attackLamp,[[side*.28,.342,2.492],[side*.61,.377,2.47],[side*.94,.462,2.341]],.004,detail);
  const mirror=p['mirror'+word];tube(mirror,carbon,[[side*.43,.70,.38],[side*.67,.75,.48],[side*.86,.80,.56]],.015,detail);part(mirror,loft([[.48,.06,.80,.025],[.57,.11,.80,.04],[.70,.08,.80,.035]],16),paint,[side*.89,0,0]);box(mirror,titanium,[side*.89,.80,.477],[.16,.041,.006]);
  // Swan-neck supports and high, thin endplates sit within the 1.15 m envelope.
  tube(p.rearWing,carbon,[[side*.48,.67,-1.93],[side*.48,1.02,-2.01],[side*.48,1.07,-2.27],[side*.48,1.02,-2.40]],.025,detail);
  panel(p['rearEndplate'+word],paint,[[side*1.025,.91,-2.51],[side*1.025,.97,-1.96],[side*1.025,1.12,-2.01],[side*1.025,1.10,-2.55]]);tube(p['rearEndplate'+word],gold,[[side*1.025,.97,-1.96],[side*1.025,1.12,-2.01],[side*1.025,1.10,-2.55]],.007,detail);
  tube(p.rearBumper,brake,[[side*.28,.73,-2.51],[side*.73,.73,-2.49],[side*.96,.67,-2.42]],.014,detail);tube(p.rearBumper,gold,[[side*.48,.42,-2.54],[side*.97,.44,-2.47],[side*1.02,.70,-2.34]],.007,detail);
  // Rear buttresses carry canopy shoulders into the engine deck.
  part(p.engineCover,loft([[-2.40,.05,.65,.055],[-1.58,.09,.74,.075],[-.84,.07,.81,.07]],detail===1?24:12),paint,[side*.43,0,0]);tube(p.engineCover,gold,[[side*.25,.84,-.77],[side*.44,.82,-1.21],[side*.49,.72,-2.14]],.009,detail);
 }
 wing(p.rearWing,carbon,{span:2.05,chord:.42,y:1.025,z:-2.29,angle:.045,sweep:.035,detail});wing(p.rearFlap,paint,{span:1.97,chord:.12,y:1.06,z:-2.45,angle:.04,detail});tube(p.rearWing,gold,[[-1.02,1.053,-2.08],[0,1.03,-2.05],[1.02,1.053,-2.08]],.0065,detail);
 const deckSkin=part(p.engineCover,loft([[-2.44,.32,.64,.07],[-1.75,.36,.71,.09],[-1.18,.32,.76,.045],[-.85,.22,.79,.025]],24),paint);
 if(detail>=.5)for(let k=0;k<(detail===1?10:5);k++)for(const side of [-1,1]){const z=-1.02-k*(detail===1?.10:.20);skinPanel(p.engineCover,black,deckSkin,[[side*.07,0,z-.012],[side*.29,0,z-.012],[side*.29,0,z+.012],[side*.07,0,z+.012]]);}
 panel(p.diffuser,carbon,[[-.96,.19,-1.85],[.96,.19,-1.85],[1.01,.40,-2.58],[-1.01,.40,-2.58]]);for(const x of [-.90,-.55,-.22,.22,.55,.90])panel(p.diffuser,carbon,[[x,.18,-1.85],[x,.19,-2.58],[x,.55,-2.58],[x,.29,-1.85]]);tube(p.diffuser,gold,[[-.98,.41,-2.593],[0,.34,-2.593],[.98,.41,-2.593]],.007,detail);
 if(detail>=.5)for(const side of [-1,1]){const hinge=p.rearFlap;part(hinge,new T.CylinderGeometry(.025,.025,.09,12),titanium,[side*.77,1.066,-2.42],[1,1,1],[0,0,Math.PI/2]);tube(p.rearWing,titanium,[[side*.64,.97,-2.17],[side*.64,1.065,-2.43]],.008,detail);}
 drivetrain(p,d,m,detail);
}
export function aetherCabin(fixed,c,m){
 const {carbon,suede}=m;
 part(fixed,loft([[-.78,.20,.63,.26],[-.59,.24,.53,.18],[-.27,.23,.37,.08],[.22,.18,.34,.05]],32),carbon);
 oval(fixed,suede,[0,.43,-.35],[.20,.065,.30]);oval(fixed,suede,[0,.67,-.66],[.18,.23,.055],[.16,0,0]);
 for(const side of [-1,1]){
  oval(fixed,carbon,[side*.21,.84,-.67],[.056,.08,.13]);tube(fixed,gold,[[side*.16,.87,-.65],[side*.17,.59,-.52],[side*.075,.49,-.27]],.014);
  part(fixed,loft([[-.71,.055,.56,.12],[-.25,.07,.57,.12],[.40,.065,.58,.13],[.75,.04,.55,.08]],24),carbon,[side*.34,0,0]);tube(fixed,gold,[[side*.32,.69,-.66],[side*.36,.70,-.15],[side*.35,.70,.42],[side*.24,.63,.79]],.006);
  for(let k=0;k<6;k++){const z=-.23+k*.115;box(fixed,carbon,[side*.31,.71,z],[.08,.026,.072]);part(fixed,new T.CylinderGeometry(.012,.012,.012,12),k%2?gold:titanium,[side*.31,.728,z]);}
  tube(fixed,carbon,[[side*.34,.39,-.78],[side*.34,.44,.80]],.025);
 }
 for(const x of [-.22,-.11,0,.11,.22])box(fixed,titanium,[x,.322,.56],[.007,.006,.78]);
 // Low wrap-around dash stays below the central eye and carries twin defroster ducts.
 part(fixed,loft([[.42,.27,.64,.04],[.64,.32,.65,.055],[.83,.26,.61,.025]],32),suede);tube(fixed,gold,[[-.30,.68,.60],[0,.70,.65],[.30,.68,.60]],.006);
 for(const x of [-.075,.075]){box(fixed,titanium,[x,.35,.94],[.09,.13,.024],[-.2,0,0]);for(let k=0;k<4;k++)box(fixed,suede,[x,.31+k*.025,.923],[.07,.008,.005]);}
 tube(fixed,carbon,[[0,c.wheel[1],c.wheel[2]+.03],[0,.46,.79]],.022);
 part(fixed,new T.CylinderGeometry(.035,.035,.015,16),gold,[0,.49,-.27]);
}
export function aetherWheel(steering,m){
 const {carbon,suede}=m,shape=new T.Shape();shape.moveTo(-.17,.105);shape.quadraticCurveTo(0,.14,.17,.105);shape.lineTo(.15,-.11);shape.quadraticCurveTo(0,-.17,-.15,-.11);shape.closePath();
 part(steering,new T.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:true,bevelSize:.007,bevelThickness:.005,bevelSegments:3,curveSegments:20}),carbon,[0,0,-.017]);
 for(const side of [-1,1]){tube(steering,suede,[[side*.17,.10,0],[side*.205,.055,0],[side*.205,-.065,0],[side*.155,-.13,0]],.025);tube(steering,gold,[[side*.17,.10,-.025],[side*.186,.045,-.025],[side*.186,-.06,-.025],[side*.155,-.12,-.025]],.0045);box(steering,titanium,[side*.16,0,.05],[.04,.17,.009]);for(let k=0;k<4;k++)part(steering,new T.CylinderGeometry(.010,.010,.010,12),k%2?gold:titanium,[side*.138,.065-k*.044,-.034],[1,1,1],[Math.PI/2,0,0]);}
 for(const x of [-.06,0,.06]){part(steering,new T.TorusGeometry(.020,.0035,6,24),gold,[x,-.097,-.038]);part(steering,new T.CylinderGeometry(.014,.014,.010,16),suede,[x,-.097,-.04],[1,1,1],[Math.PI/2,0,0]);}
}

