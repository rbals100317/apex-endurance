import * as T from './three.module.js';
import {designRows,intakeOutline,designFor} from './vehicle-designs.mjs';
import {openingSurface} from './body-openings.mjs';
import {surface} from './vehicle-geometry.mjs';

// R1 body foundation: shape-preserving Hermite longitudinal stations + analytic
// shoulder cross-sections. Millimetre panel gaps share identical boundary normals.
const cache=new Map();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function stations(type,d){
 if(cache.has(type))return cache.get(type);
 const raw=designRows(type,d).sort((a,b)=>a[0]-b[0]);
 const rows=raw.filter((p,i)=>!i||p[0]-raw[i-1][0]>1e-5);
 const slopes=rows.map((r,i)=>r.map((_,k)=>{
  if(k===0)return 1;
  const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)];
  const left=i?(r[k]-a[k])/(r[0]-a[0]):(b[k]-r[k])/(b[0]-r[0]);
  const right=i<rows.length-1?(b[k]-r[k])/(b[0]-r[0]):left;
  return left*right<=0?0:2*left*right/(left+right);
 }));
 const out={rows,slopes};cache.set(type,out);return out;
}
export function bodyStation(type,d,z){
 const {rows,slopes}=stations(type,d);z=clamp(z,rows[0][0],rows.at(-1)[0]);let i=0;
 while(i<rows.length-2&&rows[i+1][0]<z)i++;
 const a=rows[i],b=rows[i+1],h=b[0]-a[0],t=(z-a[0])/h,t2=t*t,t3=t2*t;
 return a.map((v,k)=>k===0?z:(2*t3-3*t2+1)*v+(t3-2*t2+t)*h*slopes[i][k]+(-2*t3+3*t2)*b[k]+(t3-t2)*h*slopes[i+1][k]);
}
export function bodySkinPoint(type,d,side,z,t){
 const [,w,top,inner]=bodyStation(type,d,z);
 const cut=Math.max(.225,...[d.front,d.rear].map(ax=>{const dz=z-ax;return Math.abs(dz)<.468?.37+Math.sqrt(Math.max(0,.468**2-dz*dz)):.225;}));
 const shoulder=Math.max(top-.085,cut+.045),knee=.63;
 const c=designFor(type),angular=['audi','bmw','mustang','lambo'].includes(c.face),waist=Math.exp(-((z/.92)**4)),scallop=c.waist*.32;
 let x,y;
 if(t<=knee){const u=t/knee;y=cut+(shoulder-cut)*u;x=w-.035+.031*Math.sin(u*Math.PI*.92)-.009*u;
  x-=waist*scallop*Math.sin(u*Math.PI)**2;
  x+=(angular?.015:.005)*Math.exp(-(((u-.82)/.12)**2))*waist;}
 else {const u=(t-knee)/(1-knee),ease=u*u*(3-2*u);x=(w-.024)*(1-ease)+inner*ease;y=shoulder+(top-.049-shoulder)*ease+.035*Math.sin(u*Math.PI)**2;}
 return [side*x,y,z];
}
export function quarterSurfacePoint(type,d,side,z,y,lift=.004){
 let lo=0,hi=.70;for(let i=0;i<20;i++){const t=(lo+hi)/2;if(bodySkinPoint(type,d,side,z,t)[1]<y)lo=t;else hi=t;}
 const p=bodySkinPoint(type,d,side,z,(lo+hi)/2);return [p[0]+side*lift,y,z];
}
export function sculptedQuarter(group,paint,carbon,side,d,type,detail,start=-d.length/2,end=d.length/2){
 const steps=Math.max(8,Math.round((detail===1?140:detail===.5?64:28)*(end-start)/d.length)),cross=detail===1?28:detail===.5?14:7;
 // Add explicit wheel opening extrema to keep even distant silhouettes clear.
 const zs=Array.from({length:steps+1},(_,i)=>start+(end-start)*i/steps);
 for(const ax of [d.front,d.rear])for(const v of [ax-.468,ax,ax+.468])if(v>start&&v<end)zs.push(v);
 zs.sort((a,b)=>a-b);const verts=[],ix=[];
 for(let i=0;i<zs.length;i++)for(let j=0;j<=cross;j++){
  verts.push(bodySkinPoint(type,d,side,zs[i],j/cross));
  if(i<zs.length-1&&j<cross){const a=i*(cross+1)+j;const tri=[a,a+cross+1,a+1,a+1,a+cross+1,a+cross+2];if(side>0)for(let k=0;k<tri.length;k+=3)[tri[k+1],tri[k+2]]=[tri[k+2],tri[k+1]];ix.push(...tri);}
 }
 const shell=openingSurface(group,paint,verts,ix,[intakeOutline(type)],[2,1]);shell.name='R2 tensioned body skin';
 // Deep wheel wells are separate from the reflective exterior.
 for(const ax of [d.front,d.rear])if(ax>=start&&ax<=end){const points=[],indices=[],N=detail===1?48:20;
  for(let i=0;i<=N;i++){const a=i/N*Math.PI;for(const x of [d.width-.31,d.width-.008])points.push([side*x,.37+Math.sin(a)*.465,ax+Math.cos(a)*.465]);if(i<N){const k=i*2;indices.push(k,k+2,k+1,k+1,k+2,k+3);}}
  surface(group,carbon,points,indices).name='R1 recessed wheelhouse';
 }
 return shell;
}

// Shared analytic edge, used by bonnet/deck and their cowl seals. No independently
// interpolated panel edge can drift away from the quarter panel at a wheel arch.
export function deckPoint(type,d,u,z,rear=false){
 const c=designFor(type),L=d.length/2,[base,,wf,wr]=c.glass;
 const [, ,top,inner]=bodyStation(type,d,z);
 const t=clamp(rear?(z+L)/(wr-.08+L):(z-wf-.08)/(L-wf-.08),0,1);
 const center=rear?c.rearDeck-.045+(base-c.rearDeck+.01)*t:c.hood[0]+(c.hood[2]-c.hood[0])*t+.025*Math.sin(t*Math.PI);
 return [u*inner,top-.049+(center-top+.049)*(1-u*u),z];
}
export function upperBodyPoint(type,d,x,z,rear=false){
 const [,w,,inner]=bodyStation(type,d,z),side=Math.sign(x)||1;
 if(Math.abs(x)<=inner)return deckPoint(type,d,x/inner,z,rear);
 let lo=.63,hi=1;for(let i=0;i<24;i++){const t=(lo+hi)/2;if(Math.abs(bodySkinPoint(type,d,side,z,t)[0])>Math.abs(x))lo=t;else hi=t;}
 const p=bodySkinPoint(type,d,side,z,(lo+hi)/2);p[0]=side*Math.min(Math.abs(x),w-.024);return p;
}

// Trim follows the same curved body surface as its parent, including wheel crowns.
export function fittedTrim(group,material,type,d,x1,x2,z1,z2,{rear=false,lift=.002,steps=8}={}){
 const verts=[],indices=[];
 for(let j=0;j<=2;j++)for(let i=0;i<=steps;i++){
  const q=upperBodyPoint(type,d,x1+(x2-x1)*i/steps,z1+(z2-z1)*j/2,rear);q[1]+=lift;verts.push(q);
  if(i<steps&&j<2){const k=j*(steps+1)+i;indices.push(k,k+steps+1,k+1,k+1,k+steps+1,k+steps+2);}
 }
 const mesh=surface(group,material,verts,indices);mesh.name='R3 surface-fitted trim';return mesh;
}

