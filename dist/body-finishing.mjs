import * as T from './three.module.js';
import {surface} from './vehicle-geometry.mjs';
const frit=new T.MeshStandardMaterial({name:'Ceramic glazing perimeter',color:0x101315,roughness:.48,side:T.DoubleSide});
// Curved laminated glazing with a thin opaque ceramic perimeter, not a flat sheet.
export function laminatedWindow(group,glass,corners,bulge=.04,detail=1,axis=2){
 const p=[],skin=[],border=[],N=detail===1?24:12,M=detail===1?16:8;
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  const u=i/N,v=j/M,a=new T.Vector3(...corners[0]).lerp(new T.Vector3(...corners[1]),u),b=new T.Vector3(...corners[3]).lerp(new T.Vector3(...corners[2]),u),q=a.lerp(b,v);q.setComponent(axis,q.getComponent(axis)+Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*bulge);p.push(q.toArray());
  if(j<M&&i<N){const k=j*(N+1)+i,target=i===0||i===N-1||j===0||j===M-1?border:skin;target.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);}
 }
 surface(group,glass,p,skin).castShadow=false;surface(group,frit,p,border);
}
// A swept, closed splitter follows the bumper planform and has a real rolled edge.
export function sweptSplitter(group,carbon,d,detail){
 const p=[],ix=[],N=detail===1?40:detail===.5?20:10;
 for(let i=0;i<=N;i++){const u=i/N*2-1,x=u*1.045,z=d.length/2+.065-.29*Math.abs(u)**3,y=.215+.014*u*u;for(const q of [[x,y,z],[x,y-.026,z-.008],[x,y-.025,z-.31],[x,y,z-.31]])p.push(q);if(i<N)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;ix.push(a,a+4,b,b,a+4,b+4);}}
 surface(group,carbon,p,ix);
}

