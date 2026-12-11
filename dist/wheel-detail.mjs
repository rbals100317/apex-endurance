import * as T from './three.module.js';
import {part,surface} from './vehicle-geometry.mjs';
const decals=new Map();
function sidewall(type){
 if(decals.has(type))return decals.get(type);if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');if(!x?.save||!x.rotate)return null;
 x.clearRect(0,0,512,512);x.fillStyle='#b9bdba';x.textAlign='center';x.font='600 24px sans-serif';
 for(const [label,start] of [['APEX RACING',-.55],['RADIAL  /  COMPETITION',Math.PI-.75]]){let a=start;for(const letter of label){x.save();x.translate(256+Math.sin(a)*222,256-Math.cos(a)*222);x.rotate(a);x.fillText(letter,0,7);x.restore();a+=.115;}}
 x.fillStyle='#8c9294';x.font='16px monospace';x.fillText(type==='indycar'?'ROAD / STREET':type==='formula_e'?'ELECTRIC RACE':'MOTORSPORT',256,75);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const material=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.93,polygonOffset:true,polygonOffsetFactor:-1});decals.set(type,material);return material;
}
function blade(group,material,side,half,a,r0,r1,spread){
 const points=[];for(const x of [side*(half+.006),side*(half-.008)])for(const [r,t] of [[r0,-.007],[r1,spread-.006],[r1,spread+.006],[r0,.007]])points.push([x,Math.sin(a)*r+Math.cos(a)*t,Math.cos(a)*r-Math.sin(a)*t]);
 surface(group,material,points,[0,1,2,0,2,3,4,7,6,4,6,5,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0]);
}
export function wheelFaceDetail(spin,type,alloy,carbon,half,side,N,detail=1){
 const rot=[0,side*Math.PI/2,0];
 if(type==='formula'){
  // Contemporary F1 aero cover, recessed centre-lock and narrow cooling ring.
  part(spin,new T.RingGeometry(.059,.233,N),carbon,[side*(half+.006),0,0],[1,1,1],rot);
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2;blade(spin,alloy,side,half-.012,a,.208,.23,.003);}
 }else{
  const pairs=type==='indycar'?6:type.startsWith('wec_')||type==='hypercar'?7:type==='gt3_amg'?6:type==='aether'?7:5;
  for(let k=0;k<pairs;k++){const a=k/pairs*Math.PI*2;blade(spin,alloy,side,half,a,.055,.135,0);for(const branch of [-1,1])blade(spin,alloy,side,half,a,.13,.234,(type==='gt3_mclaren'?.022:type==='gt3_mustang'?.044:type==='gt3_audi'?.027:.032)*branch+(type==='gt3_mclaren'?.016:0));}
 }
 if(detail===1)part(spin,new T.TorusGeometry(.066,.006,5,32),alloy,[side*(half+.011),0,0],[1,1,1],[0,Math.PI/2,0]);
 if(detail===1&&type!=='formula'){for(let i=0;i<5;i++){const a=i/5*Math.PI*2;part(spin,new T.SphereGeometry(.008,6,4),alloy,[side*(half+.014),Math.sin(a)*.061,Math.cos(a)*.061]);}part(spin,new T.CylinderGeometry(.006,.006,.027,8),carbon,[side*(half-.002),.205,.07],[1,1,1],[0,0,Math.PI/2]);}
 const decal=detail===1?sidewall(type):null;if(decal)part(spin,new T.RingGeometry(.284,.343,N),decal,[side*(half+.009),0,0],[1,1,1],rot);
}

