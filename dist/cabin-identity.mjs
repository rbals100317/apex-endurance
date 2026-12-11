import * as T from './three.module.js';
import {box,part,tube,panel} from './vehicle-geometry.mjs';
import {vehicleDesigns} from './vehicle-designs.mjs';
// Model-specific service controls are kept below the sight line and off the live display.
export function cabinIdentity(g,c,type,m){
 const {carbon,suede,metal}=m,face=vehicleDesigns[type]?.face;
 if(!face)return;
 const consoleX=type==='gt3_mustang'?-.08:type==='gt3_audi'?-.10:type==='gt3_mclaren'?-.16:-.14;
 const h=Math.min(c.eye[1]-.24,c.dash[1]-.13),z=c.dash[2]-.51;
 const housing=new T.Group();g.add(housing);housing.position.set(consoleX,h,z);housing.rotation.x=-.23;
 const rows=type==='gt3_mustang'?5:type==='gt3_mclaren'?3:4;
 box(housing,carbon,[0,0,0],[.18,.30,.040]);
 for(let i=0;i<rows;i++)for(const side of [-1,1]){
  const color=[0xc3a44a,0xa83930,0x587b8a,0x6d875c][i%4],mat=new T.MeshStandardMaterial({color,roughness:.55});
  part(housing,new T.CylinderGeometry(.010,.010,.015,12),mat,[side*.043,.11-i*.052,-.027],[1,1,1],[Math.PI/2,0,0]);
  if(type==='gt3_audi'||type==='gt3_mustang')tube(housing,metal,[[side*.043,.11-i*.052,-.04],[side*.043,.123-i*.052,-.055]],.003,.5);
 }
 // Recessed round demister outlets for the R8; horizontal slots on the 720S and Mustang.
 for(const x of [-.38,.59]){
  const y=c.dash[1]-.03;
  if(face==='audi')part(g,new T.TorusGeometry(.043,.008,6,24),metal,[x,y,c.dash[2]-.23],[1,1,1],[0,Math.PI,0]);
  else for(let k=0;k<4;k++)box(g,suede,[x,y-.020+k*.013,c.dash[2]-.24],[face==='mustang'?.16:.12,.005,.016]);
 }
 // Quick-release hub, stitched safety-webbing pads, pedal/master cylinder linkage.
 for(const side of [-1,1]){
  box(g,carbon,[c.eye[0]+side*.11,.80,c.eye[2]-.36],[.052,.16,.018],[.12,0,0]);
  for(let k=0;k<5;k++)box(g,metal,[c.eye[0]+side*.11,.74+k*.023,c.eye[2]-.346],[.033,.0015,.001]);
  tube(g,metal,[[c.eye[0]+side*.08,.34,.90],[c.eye[0]+side*.08,.29,1.08],[c.eye[0]+side*.08,.31,1.16]],.008,.5);
 }
 // Narrow dashboard seams follow each cockpit's moulding rather than floating labels.
 tube(g,carbon,[[-.60,c.dash[1]-.035,c.dash[2]-.12],[-.28,c.dash[1]-.015,c.dash[2]-.06],[.12,c.dash[1]-.015,c.dash[2]-.05],[.60,c.dash[1]-.04,c.dash[2]-.12]],.004,.5);
}

