import {skinPanel} from './attachment-finish-r3.mjs';
import {exhaustPorts} from './exhaust-layout-r2.mjs';
import * as T from './three.module.js';
import {part,box,oval,loft,tube,panel} from './vehicle-geometry.mjs';
import {designFor,vehicleDesigns} from './vehicle-designs.mjs';
import {bodyConfig,isSingleSeater} from './vehicle-types.mjs';
import {normalizeCustom} from './custom-car.mjs';
import {intakeDuct} from './body-refinement.mjs';
const bronze=new T.MeshStandardMaterial({name:'Heat-cycled exhaust titanium',color:0x8d7566,metalness:.85,roughness:.37});
const hose=new T.MeshStandardMaterial({name:'Reinforced coolant hose',color:0x172328,roughness:.78});
const spring=new T.MeshStandardMaterial({name:'Damper anodised adjuster',color:0xb28b43,metalness:.74,roughness:.32});
const red=new T.MeshStandardMaterial({name:'Harness and fire suppression',color:0x9f2920,roughness:.65});
function rod(g,m,a,b,r,detail){const av=new T.Vector3(...a),bv=new T.Vector3(...b),v=bv.clone().sub(av);const o=part(g,new T.CylinderGeometry(r,r,v.length(),detail===1?12:6),m,av.clone().lerp(bv,.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;}
function damper(g,a,b,m,detail){
 rod(g,m.alloy,a,b,.014,detail);const av=new T.Vector3(...a),bv=new T.Vector3(...b),start=av.clone().lerp(bv,.12),end=av.clone().lerp(bv,.77);rod(g,spring,start.toArray(),end.toArray(),.026,detail);
 if(detail===1){const v=end.clone().sub(start),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),points=[];for(let k=0;k<=80;k++){const t=k/80,ang=t*Math.PI*14,pt=new T.Vector3(Math.cos(ang)*.039,v.length()*t,Math.sin(ang)*.039).applyQuaternion(q).add(start);points.push(pt.toArray());}tube(g,m.alloy,points,.005,.25);}
 for(const at of [a,b])oval(g,m.black,at,[.026,.027,.026]);
}
export function refineHardware(g,p,type,d,m,detail,custom){
 const {carbon,alloy,black}=m;
 for(const s of [-1,1])for(const [axle,z] of [['F',d.front],['R',d.rear]]){
  const key=axle+(s>0?'L':'R'),sus=p['suspension'+key];
  if(detail>=.5){const open=isSingleSeater(type),a=[s*(open?.22:.52),open?.61:.72,z-.13],b=[s*(d.width-.17),.39,z];damper(sus,a,b,m,detail);rod(sus,alloy,[s*.26,.39,z-.15],[s*(d.width-.17),.39,z-.07],.012,detail);}
  const duct=p['brakeDuct'+(s>0?'Left':'Right')];if(axle==='F'&&isSingleSeater(type)){box(duct,carbon,[s*(d.width-.22),.39,z+.08],[.07,.18,.18]);if(detail===1)tube(duct,hose,[[s*(d.width-.22),.42,z+.10],[s*(d.width-.32),.34,z+.14]],.034,.5);}
 }
 if(!vehicleDesigns[type]){
  if(type==='aether'){for(const s of [-1,1]){const n=p['intake'+(s>0?'Left':'Right')];for(let i=0;i<7;i++)panel(n,carbon,[[s*.74,.38+i*.032,-.5],[s*.83,.40+i*.032,-.64],[s*.82,.411+i*.032,-.70],[s*.74,.39+i*.032,-.56]]);box(p['brakeDuct'+(s>0?'Left':'Right')],carbon,[s*.73,.39,1.67],[.09,.13,.20]);box(p['lightRear'+(s>0?'Left':'Right')],m.brake,[s*.71,.721,-2.50],[.22,.012,.014]);}box(p.frontBumper,carbon,[0,.21,2.48],[.68,.035,.09]);}
  return;
 }
 const c=designFor(type),cfg=bodyConfig(type),front=cfg.engineZ>0,flat=c.engine==='flat6',inline=c.engine==='i6',engineKind=type==='custom_gt'?normalizeCustom(custom).engine:c.engine;
 const count=engineKind==='v12'?6:engineKind==='v10'?5:engineKind==='v8'?4:inline?6:3;
 const y=flat?.43:front?.56:.48,z=cfg.engineZ,engine=p.engine;engine.clear();p.exhaust.clear();p.gearbox.clear();
 engine.userData.engineArchitecture=engineKind;
 const length=inline?.78:count*.115+.17,width=inline?.32:flat?.76:.58;
 part(engine,loft([[z-length/2,width*.39,y,.12],[z-length*.3,width*.5,y,.17],[z+length*.3,width*.5,y,.17],[z+length/2,width*.39,y,.12]],detail===1?24:12),alloy);
 for(const s of inline?[0]:[-1,1]){
  part(engine,loft([[z-length/2,.095,y+.17,.045],[z,.12,y+.18,.065],[z+length/2,.095,y+.17,.045]],detail===1?20:10),carbon,[s*(flat?.29:.17),0,0]);
  for(let i=0;i<(detail===1?count:2);i++){
   const zz=z-length*.36+i*(detail===1?length*.72/(count-1):length*.72),x=s*(flat?.33:.22);
   if(detail===1){part(engine,new T.CylinderGeometry(.011,.011,.008,6),alloy,[x,y+.245,zz]);tube(engine,hose,[[x,y+.245,zz],[x+s*.06,y+.25,zz],[s*.07,y+.27,z]],.006,.5);}
   rod(engine,alloy,[s*.05,y+.24,zz],[x,y+.14,zz],.032,detail);
   if(!inline)tube(p.exhaust,bronze,[[x,y+.03,zz],[s*.38,y-.04,zz],[s*.40,y-.12,z-.45]],.024,detail);
  }
 }
 box(engine,carbon,[0,y+.26,z],[inline?.19:.25,.09,length*.7]);
 // Compact turbo snails and intake plumbing for turbocharged powertrains only.
 const turbo=!['flat6','v10'].includes(engineKind)&&!['gt3_mustang','gt3_amg','wec_cadillac'].includes(type);
 if(detail>=.5&&turbo)for(const s of [-1,1]){
  part(engine,new T.TorusGeometry(.065,.027,6,16),alloy,[s*.37,y+.10,z-.12],[1,1,1],[0,Math.PI/2,0]);tube(engine,alloy,[[s*.37,y+.14,z-.12],[s*.42,y+.29,z+.16],[s*.12,y+.31,z+.25]],.033,detail);
 }
 const gearZ=flat?d.rear+.23:d.rear-.08;
 part(p.gearbox,loft([[gearZ-.40,.12,.37,.10],[gearZ-.08,.20,.38,.17],[gearZ+.30,.21,.38,.15]],detail===1?24:12),alloy);
 if(detail>=.5)for(let i=0;i<7;i++)box(p.gearbox,carbon,[0,.55,gearZ-.28+i*.075],[.26,.018,.012]);
 for(const s of [-1,1]){rod(p.gearbox,alloy,[0,.37,d.rear],[s*(d.width-.12),.37,d.rear],.027,detail);oval(p.gearbox,black,[s*.65,.37,d.rear],[.08,.055,.055]);}
 if(front)rod(p.gearbox,alloy,[0,.32,z-.35],[0,.32,d.rear],.034,detail);
 // Engine-specific routing, rear outlets or GT front-engine side exhausts.
 for(const port of exhaustPorts(type)){
  const dir=new T.Vector3(...port.direction),lip=new T.Vector3(...port.p),tail=lip.clone().addScaledVector(dir,-.072),s=Math.sign(port.p[0])||1;
  const sideExit=dir.x!==0,start=[s*.4,y-.12,z-.45];
  tube(p.exhaust,bronze,[start,[s*.44,.27,sideExit?-.42:-1.72],tail.toArray()],.037,detail);
  const out=part(p.exhaust,new T.CylinderGeometry(.050,.054,.14,detail===1?24:10,1,true),alloy,tail.toArray());out.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);
  // Dark bore is recessed, leaving a visible titanium rim and an open mouth.
  const bore=lip.clone().addScaledVector(dir,-.035);oval(p.exhaust,black,bore.toArray(),sideExit?[.004,.043,.043]:[.043,.043,.004]);
 }
 // Radiator fins sit behind actual air inlets. No rear-mounted engine on the Mustang.
 for(const s of [-1,1]){const rad=p['radiator'+(s>0?'Left':'Right')];rad.clear();rad.position.set(0,0,0);const rz=front?d.front+.39:-.61,rx=front?s*.35:s*.73;
  box(rad,alloy,[rx,.49,rz],[front?.49:.12,.33,front?.10:.54]);
  if(detail>=.5)for(let i=0;i<(detail===1?14:5);i++)box(rad,black,[rx,.35+i*(detail===1?.021:.065),rz+(front?.056:0)],[front?.44:.126,.008,front?.008:.49]);
  tube(rad,hose,[[rx,.62,rz],[s*.39,.61,z+.25],[s*.23,y+.07,z+.12]],.023,detail);
 }

}

export function refineOpenBody(g,p,type,d,m,detail){
 const {paint,trim,carbon,black,alloy}=m,ev=type==='formula_e',indy=type==='indycar';
 // Reshape the sidepod shoulders, undercuts and cooling lips for all three chassis.
 for(const s of [-1,1]){
  const pod=p[s>0?'panelLeft':'panelRight'];pod.clear();
  const rows=ev?[[-1.93,.12,.42,.11],[-1.15,.22,.53,.18],[-.32,.23,.52,.16],[.54,.14,.43,.085]]:indy?[[-1.64,.10,.39,.10],[-.92,.26,.53,.18],[-.14,.28,.57,.18],[.48,.25,.55,.11]]:[[-1.75,.09,.35,.075],[-1.1,.21,.43,.11],[-.55,.28,.55,.14],[.02,.29,.66,.11],[.40,.24,.70,.065]];
  const podSkin=part(pod,loft(rows,detail===1?40:16,4,{capEnd:false}),paint,[s*.52,0,0]);
  const frontZ=rows.at(-1)[0]+.012,y=rows.at(-1)[2],w=rows.at(-1)[1];intakeDuct(pod,{carbon,black},[s*.52-w*.87,s*.52+w*.87,y-.035,y+.045,frontZ,.16],detail);
  tube(pod,carbon,[[s*.31,.30,.61],[s*.67,.28,.29],[s*.72,.28,-.57],[s*.50,.29,-1.52]],.019,detail);
  if(!ev)tube(pod,trim,[[s*.34,y+.07,frontZ],[s*.78,y+.08,.12],[s*.76,.56,-.55],[s*.58,.39,-1.42]],.007,detail);
  if(detail>=.5)for(let i=0;i<(detail===1?10:4);i++){const t=i/(detail===1?9:3);skinPanel(pod,black,podSkin,[[s*.44,0,-.35-t*.65],[s*.67,0,-.35-t*.65],[s*.66,0,-.38-t*.65],[s*.44,0,-.38-t*.65]]);}
  if(ev){panel(pod,paint,[[s*.27,.61,.45],[s*.78,.50,.05],[s*.75,.52,-.9],[s*.42,.70,-1.1]]);panel(pod,carbon,[[s*.75,.21,.35],[s*.84,.23,-.85],[s*.72,.47,-1.12],[s*.62,.41,.1]]);}
 }
 // Segmented floor-edge vanes and fasteners have reduced LOD variants.
 if(detail>=.5)for(const s of [-1,1]){
  const floor=p[s>0?'floorLeft':'floorRight'];for(let i=0;i<(detail===1?5:2);i++){const z=.45-i*.24;panel(floor,carbon,[[s*.66,.18,z],[s*.93,.19,z-.08],[s*.96,.27,z-.13],[s*.71,.27,z-.045]]);}
  if(detail===1)for(const z of [-.48,-.20,.08,.37])part(g,new T.SphereGeometry(.006,6,4),alloy,[s*.315,.81,z]);
 }
 g.userData.designId=type+':v46:'+(ev?'gen3-arrow':indy?'ir18-aeroscreen':'ground-effect');
}

