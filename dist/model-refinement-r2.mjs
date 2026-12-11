import * as T from './three.module.js';
import {surface,part,box,tube,loft,panel} from './vehicle-geometry.mjs';
import {designFor} from './vehicle-designs.mjs';
import {quarterSurfacePoint,bodySkinPoint,deckPoint,upperBodyPoint} from './renewal-surface.mjs';

// Authored silhouette envelopes, not manufacturer CAD. Rake, roof crown and
// shoulder tension vary independently rather than scaling one common coupe.
export const silhouetteProfiles={
 porsche:{crown:.075,taper:.13,bow:.11,crease:.012,scallop:.020},
 lambo:{crown:.022,taper:.06,bow:.045,crease:.030,scallop:.028},
 bmw:{crown:.043,taper:.06,bow:.045,crease:.029,scallop:.012},
 ferrari:{crown:.052,taper:.13,bow:.095,crease:.015,scallop:.036},
 amg:{crown:.055,taper:.12,bow:.09,crease:.018,scallop:.025},
 aston:{crown:.058,taper:.11,bow:.095,crease:.018,scallop:.033},
 mclaren:{crown:.065,taper:.19,bow:.14,crease:.009,scallop:.052},
 audi:{crown:.035,taper:.07,bow:.055,crease:.028,scallop:.018},
 mustang:{crown:.032,taper:.04,bow:.035,crease:.035,scallop:.009},
 apex:{crown:.055,taper:.14,bow:.09,crease:.018,scallop:.040},
 prototype:{crown:.070,taper:.15,bow:.15,crease:.022,scallop:.045}
};
export function silhouetteFor(type){const c=designFor(type);return silhouetteProfiles[c.face]||silhouetteProfiles.prototype;}
export function roofPoint(type,u,v){
 const c=designFor(type),s=silhouetteFor(type),[top,width,front,rear]=c.roof;
 const taper=1-s.taper*(1-v)**2-.035*v*v;
 return [u*width*taper,top+s.crown*(1-u*u)+.014*Math.sin(v*Math.PI),rear+(front-rear)*v+s.bow*(1-u*u)*(2*v-1)];
}
function patch(group,material,fn,N,M,hint,glazing=false,trim=null){
 const points=[],body=[],border=[];
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  points.push(fn(i/N,j/M));
  if(i<N&&j<M){const a=j*(N+1)+i,target=glazing&&(i===0||i===N-1||j===0||j===M-1)?border:body;target.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1);}
 }
 const p=points,a=new T.Vector3(...p[1]).sub(new T.Vector3(...p[0])),b=new T.Vector3(...p[N+1]).sub(new T.Vector3(...p[0]));
 if(a.cross(b).dot(new T.Vector3(...hint))<0)for(const list of [body,border])for(let i=0;i<list.length;i+=3)[list[i+1],list[i+2]]=[list[i+2],list[i+1]];
 const mesh=surface(group,material,points,body);mesh.name=glazing?'R2 compound-curved glazing':'R2 continuous roof';
 if(glazing){mesh.castShadow=false;surface(group,trim,points,border).name='R2 flush window surround';}
 return mesh;
}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function refinedGreenhouse(g,p,c,m,type,detail,hidden,d){
 const {paint,carbon,glass,alloy}=m,[base,bw,wf,wr]=c.glass,[top,rw,rf,rr]=c.roof,s=silhouetteFor(type),N=detail===1?28:detail===.5?14:7,M=detail===1?16:8;
 patch(p.roof,paint,(u,v)=>roofPoint(type,u*2-1,v),N,M,[0,1,0]);
 // Solid headliner closes the roof from inside; paint and interior normals remain separate.
 patch(p.roof,carbon,(u,v)=>{const q=roofPoint(type,u*2-1,v);q[1]-=.018;return q;},Math.max(7,N/2),M,[0,-1,0]);
 const front=(u,v)=>{u=u*2-1;const a=[u*bw,base+.017*(1-u*u),wf+.035*(1-u*u)],b=roofPoint(type,u,1),q=lerp(a,b,v);q[2]+=.038*Math.sin(v*Math.PI)*(1-u*u);return q;};
 const rear=(u,v)=>{u=u*2-1;return lerp([u*bw,base,wr-.028*(1-u*u)],roofPoint(type,u,0),v);};
 patch(p.windscreen,glass,front,N,M,[0,.5,1],true,carbon);hidden.push(p.windscreen);
 patch(p.rearWindow,glass,rear,N,M,[0,.5,-1],true,carbon);hidden.push(p.rearWindow);
 // Curved cowl and rear-window bed join exact window and body edges.
 patch(p.hood,carbon,(u,v)=>lerp(front(u,0),deckPoint(type,d,u*2-1,wf+.08),v),N,4,[0,1,0]);
 patch(p.engineCover,paint,(u,v)=>lerp(rear(u,0),deckPoint(type,d,u*2-1,wr-.08,true),v),N,4,[0,1,0]);
 for(const side of [-1,1]){
  const door=p[side>0?'doorLeft':'doorRight'],win=new T.Group();door.add(win);hidden.push(win);
  const sideGlass=(u,v)=>{const a=[side*bw,base,wr+(wf-wr)*u],b=roofPoint(type,side,u),q=lerp(a,b,v);q[0]+=side*.018*Math.sin(u*Math.PI)*Math.sin(v*Math.PI);return q;};
  patch(win,glass,sideGlass,N,M,[side,0,0],true,carbon);
  patch(door,paint,(u,v)=>{const z=wr+(wf-wr)*u;return lerp(bodySkinPoint(type,d,side,z,1),sideGlass(u,0),v);},N,4,[0,1,0]);
  // A pillars follow the compound glass edge. A broad C pillar supplies a
  // continuous transition into each car's rear haunch instead of a tube cage.
  const edge=side>0?1:0;
  patch(g,paint,(u,v)=>front(edge-side*u*.026,v),3,M,[side*.5,.3,.6]);
  patch(g,paint,(u,v)=>sideGlass(1-u*.026,v),3,M,[side,.2,.2]);
  patch(p.engineCover,paint,(u,v)=>{const a=rear(side>0?1:0,v),q=[...a];q[0]+=side*(.045+.09*(1-v))*u;q[2]-=(c.face==='mustang'?.20:.12)*u;return q;},4,M,[side,.3,0]);
  tube(door,carbon,Array.from({length:13},(_,i)=>sideGlass(i/12,0)),.007,detail);
  if(detail>=.5){const split=c.prototype?.30:c.face==='mustang'?.27:.23;patch(win,carbon,(u,v)=>sideGlass(split+(u-.5)*.013,v),2,M,[side,0,0]);}
  // Compact sculpted mirror, with an actual recessed reflective rear face.
  const mirror=p[side>0?'mirrorLeft':'mirrorRight'],my=base+.105,mz=wf-.13;
  const mount=[side*(bw-.012),base-.008,mz-.07];
  box(mirror,carbon,[side*(bw-.006),base+.005,mz-.07],[.036,.041,.071]);
  tube(mirror,carbon,[mount,[side*(bw+.12),my-.018,mz-.015],[side*(bw+.22),my,mz]],.014,detail);
  mirror.userData.bodyMount=mount;
  part(mirror,loft([[mz-.085,.085,my,.028],[mz+.015,.12,my,.046],[mz+.105,.06,my,.026]],detail===1?24:12),paint,[side*(bw+.25),0,0]);
  panel(mirror,alloy,[[side*(bw+.16),my-.022,mz-.086],[side*(bw+.34),my-.022,mz-.086],[side*(bw+.34),my+.022,mz-.086],[side*(bw+.16),my+.022,mz-.086]]);
 }
 tube(p.windscreen,carbon,[[.28,base+.02,wf+.041],[.14,base+.065,wf+.025],[-.28,base+.08,wf+.018]],.006,detail);
 if(detail===1){const q=roofPoint(type,.16/rw,Math.max(.12,Math.min(.88,(-.20-rr)/(rf-rr))));box(p.roof,carbon,q,[.035,.014,.048]);tube(p.roof,carbon,[q,[q[0],q[1]+.21,q[2]-.05]],.0035,.5);p.roof.userData.antennaMount=q;}
 g.userData.greenhouseRevision=3;
}

export function raceFinish(g,p,m,type,d,detail){
 if(detail!==1)return;const c=designFor(type),{carbon,alloy,trim}=m,L=d.length/2;
 for(const side of [-1,1]){
  const door=p[side>0?'doorLeft':'doorRight'];
  const seam=[];for(let i=0;i<=15;i++){const t=i/15,z=c.door[0]+.08+(c.door[1]-c.door[0]-.16)*t;seam.push(quarterSurfacePoint(type,d,side,z,.29+.025*Math.sin(t*Math.PI),.004));}
  tube(door,carbon,seam,.0035,.5);
  // Flush quarter-turn bonnet latches and their retaining slots.
  const z=c.glass[2]+.16,x=side*c.hood[1]*.66,y=upperBodyPoint(type,d,x,z)[1]+.002;
  part(p.hood,new T.CylinderGeometry(.026,.026,.005,16),carbon,[x,y,z]);box(p.hood,alloy,[x,y+.004,z],[.026,.003,.006]);
  const zRear=-L+.21;
  part(p.engineCover,new T.CylinderGeometry(.024,.024,.006,16),carbon,[side*.65,upperBodyPoint(type,d,side*.65,zRear,true)[1]+.002,zRear]);
  // Bladed, closed endplates preserve their edge at shallow viewing angles.
  const ep=p[side>0?'rearEndplateLeft':'rearEndplateRight'];
  ep.scale.x=1;ep.userData.fabricatedThickness=.008;
  for(const child of [...ep.children])if(child.isMesh&&child.geometry.attributes.position.count<=8){const clone=child.clone();clone.geometry=child.geometry.clone();clone.position.x+=side*.008;ep.add(clone);}
 }
 // A fabric tow loop beneath the grille reads at trackside camera distance.
 const tow=p.frontBumper; tube(tow,trim,[[.24,.32,L+.045],[.24,.245,L+.12],[.31,.245,L+.12],[.31,.32,L+.045]],.010,.5);
 g.userData.finishRevision=2;
}

