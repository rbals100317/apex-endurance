import {isGT3,gt3Models,isSingleSeater,bodyConfig} from './vehicle-types.mjs';
import * as T from './three.module.js';
import {part,box,oval,tube,panel,loft} from './vehicle-geometry.mjs';
const belt=new T.MeshStandardMaterial({color:0x99352d,roughness:.9}),red=new T.MeshStandardMaterial({color:0x9f3027,roughness:.5});
function cylinderBetween(g,material,a,b,r){const av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);const o=part(g,new T.CylinderGeometry(r,r,d.length(),10),material,av.clone().lerp(bv,.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;}
function duct(g,carbon,metal,p,r=.055){part(g,new T.CylinderGeometry(r,r,.22,20,1,true),carbon,p,[1,1,1],[Math.PI/2,0,0]);for(let k=0;k<8;k++)part(g,new T.TorusGeometry(r,.003,4,20),metal,[p[0],p[1],p[2]-.1+k*.028]);}
export function buildCabin(fixed,c,type,m){
 const {carbon,suede,metal}=m,gt=isGT3(type),closed=!isSingleSeater(type),sx=c.eye[0];
 box(fixed,carbon,[0,.33,-.02],[closed?1.43:.6,.10,1.76]);
 const seat=new T.Group();fixed.add(seat);seat.position.z=c.eye[2]+.22;
 // Bucket shell follows the cushion: tall shoulder wings, head restraints and thigh bolsters.
 part(seat,loft([[-.85,.23,.75,.38],[-.71,.25,.70,.34],[-.50,.28,.46,.14],[-.12,.22,.43,.09]],28),carbon,[sx,0,0]);
 oval(seat,suede,[sx,.49,-.38],[.22,.10,.36]);oval(seat,suede,[sx,.77,-.69],[.20,.33,.07],[.12,0,0]);
 for(const s of [-1,1]){oval(seat,suede,[sx+s*.225,.70,-.49],[.065,.22,.29]);oval(seat,carbon,[sx+s*.135,c.eye[1]-.10,-.68],[.050,.095,.17]);tube(seat,belt,[[sx+s*.10,1.04,-.67],[sx+s*.10,.79,-.58],[sx+s*.07,.55,-.32]],.023);tube(seat,belt,[[sx+s*.24,.51,-.43],[sx+s*.06,.55,-.32]],.025);}
 part(seat,new T.CylinderGeometry(.033,.033,.012,16),metal,[sx,.56,-.32]);
 // Ribbed footwell, pedal plate, column and cable loom remain beneath the sight line.
 for(const x of [sx-.08,sx+.08]){box(fixed,metal,[x,.40,.93],[.10,.15,.025],[-.25,0,0]);for(let i=0;i<4;i++)box(fixed,suede,[x,.35+i*.032,.912],[.07,.008,.006]);}
 cylinderBetween(fixed,carbon,[sx,c.wheel[1],c.wheel[2]+.05],[sx,.59,.83],.025);
 for(let k=0;k<4;k++)tube(fixed,k===0?red:carbon,[[sx-.2,.39,-.6],[sx-.22,.39,.25],[sx-.28,.56,.63]],.007,.5);
 if(!closed){
  for(const s of [-1,1]){part(fixed,loft([[-.62,.04,.70,.15],[-.18,.045,.77,.13],[.35,.04,.77,.10],[.65,.03,.70,.08]],18),carbon,[s*.285,0,0]);for(let k=0;k<4;k++)part(fixed,new T.TorusGeometry(.014,.003,4,12),metal,[s*.254,.78,-.38+k*.23],[1,1,1],[0,Math.PI/2,0]);}
  return;
 }
 // Sculpted dashboard, instrument binnacle and tall angled switch console.
 const dz=c.dash[2]-.70;
 part(fixed,loft([[.46+dz,.61,c.dash[1]-.09,.055],[.63+dz,.67,c.dash[1]-.055,.09],[.83+dz,.67,c.dash[1]-.04,.07],[.91+dz,.58,c.dash[1]-.09,.025]],30),suede);
 if(gt)box(fixed,carbon,[c.dash[0],c.dash[1],c.dash[2]-.19],[.36,.20,.065]);
 const console=new T.Group();fixed.add(console);console.position.set(-.14,c.dash[1]-.16,.42+dz);console.rotation.x=-.32;
 box(console,carbon,[0,0,0],[.23,.41,.055]);
 const shades=[0x48737b,0xb34130,0x7a885d,0xc8b771];for(let i=0;i<12;i++){const mat=new T.MeshStandardMaterial({color:shades[i%4],emissive:shades[i%4],emissiveIntensity:.2});box(console,mat,[(i%3-1)*.06,.14-Math.floor(i/3)*.082,-.032],[.032,.029,.012]);}
 part(console,new T.CylinderGeometry(.025,.025,.018,16),red,[.065,-.17,-.044],[1,1,1],[Math.PI/2,0,0]);
 for(const x of [gt?-.32:-.38,gt?.60:.56])duct(fixed,carbon,metal,[x,c.dash[1]-.015,.50+dz],gt?.052:.042);
 // Vehicle-shaped door liners and a solid rear bed are supplied by finishCabinShell.
 box(fixed,carbon,[-.43,.37,-.33],[.36,.075,.55]);for(let i=0;i<3;i++)box(fixed,metal,[-.52+i*.09,.414,-.33],[.01,.008,.45]);
 cylinderBetween(fixed,red,[-.48,.45,.05],[-.48,.45,-.4],.065);for(const z of [-.02,-.32])part(fixed,new T.TorusGeometry(.068,.008,5,20),metal,[-.48,.45,z]);
}
export function wheelFace(steering,type,m){
 const {carbon,suede,metal}=m,gt=isGT3(type);
 const points=type==='gt3_mustang'?[[-.14,.15],[-.205,.07],[-.205,-.07],[-.13,-.15],[.13,-.15],[.205,-.07],[.205,.07],[.14,.15]]:type==='gt3_mclaren'?[[-.15,.11],[-.21,.08],[-.20,-.09],[-.14,-.12],[.14,-.12],[.20,-.09],[.21,.08],[.15,.11]]:type==='gt3_audi'?[[-.16,.12],[-.21,.065],[-.20,-.10],[-.13,-.165],[.13,-.165],[.20,-.10],[.21,.065],[.16,.12]]:gt?[[-.16,.13],[-.20,.06],[-.19,-.11],[-.12,-.17],[.12,-.17],[.19,-.11],[.20,.06],[.16,.13]]:[[-.17,.11],[-.21,.07],[-.21,-.09],[-.15,-.13],[.15,-.13],[.21,-.09],[.21,.07],[.17,.11]];
 tube(steering,suede,points.map(([x,y])=>[x,y,0]).concat([[points[0][0],points[0][1],0]]),.024);
 const shape=new T.Shape();shape.moveTo(-.155,.11);shape.quadraticCurveTo(0,.07,.155,.11);shape.lineTo(.12,-.12);shape.quadraticCurveTo(0,-.155,-.12,-.12);shape.closePath();const geo=new T.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:true,bevelSize:.006,bevelThickness:.005,bevelSegments:2,steps:1,curveSegments:16});part(steering,geo,carbon,[0,0,-.018]);
 for(const s of [-1,1]){for(let k=0;k<4;k++){const mat=new T.MeshStandardMaterial({color:[0x497f8f,0xc8ad48,0xa9473a,0x63875d][k]});part(steering,new T.CylinderGeometry(.011,.011,.009,16),mat,[s*(.137-k*.005),.065-k*.045,-.032],[1,1,1],[Math.PI/2,0,0]);}box(steering,metal,[s*.153,-.01,.052],[.039,.18,.008]);}
 for(const [x,y,color] of (gt?[[-.064,.015,0xc55645],[.064,.015,0x76a878],[-.06,-.085,0xbca341],[.06,-.085,0x4f81b4]]:[[-.065,-.092,0xc8b150],[0,-.092,0x4e90b4],[.065,-.092,0x6ebba5]])){
  const ring=new T.MeshStandardMaterial({color});part(steering,new T.TorusGeometry(.025,.004,5,24),ring,[x,y,-.041]);part(steering,new T.CylinderGeometry(.017,.017,.013,12),suede,[x,y,-.041],[1,1,1],[Math.PI/2,0,0]);box(steering,metal,[x,y+.008,-.05],[.004,.015,.004]);
 }
}

