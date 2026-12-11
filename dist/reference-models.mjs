import * as T from './three.module.js';
import {box,part,loft,tube,wing,curvedGlass,panel,oval,bake} from './vehicle-geometry.mjs';
import {referenceProfiles,referenceDimensions} from './reference-data.mjs';
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
function mesh(node,material,points,indices){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();return part(node,g,material);}
function sampled(points,t){for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1];if(t<=b[0]){let k=clamp((t-a[0])/(b[0]-a[0]),0,1);k=k*k*(3-2*k);return lerp(a[1],b[1],k);}}return points.at(-1)[1];}
function bfFor(a){return a.roof[4]+.02;}
function shellShape(a,d){
 const L=d.length/2,W=d.width,proto=a.style==='lmp',gt=a.style==='gt'||a.style==='longtail';
 const width=z=>W*(1-(proto?.25:gt?.115:.055)*Math.exp(-1*((z-.05)/(proto?.91:.80))**2)-(z>0?(gt?.30:proto?.12:.055):(proto?.015:gt?.16:.045))*(Math.abs(z)/L)**8);
 const center=z=>sampled([[-L,a.deck-.08],[-L+.34,a.deck],[-1.15,a.deck],[.0,a.roof[3]-.06],[.80,a.roof[3]-.05],[d.front,a.nose+.08],[L-.25,a.nose],[L,a.nose-.045]],z);
 const top=(x,z)=>{const outer=width(z),t=clamp(Math.abs(x)/outer,0,1),arch=Math.max(Math.exp(-1*((z-d.front)/.48)**2),Math.exp(-1*((z-d.rear)/.50)**2)),shoulder=a.shoulder-(z>0?(gt?.20:.30):.12)*(Math.abs(z)/L)**5;
  const crown=Math.max(shoulder,...[d.front,d.rear].map((w,i)=>(2*(a.radii?.[i]??.36)+.105)*Math.exp(-1*((z-w)/.48)**2))),blend=clamp((t-.42)/.38,0,1);let y=lerp(center(z),crown,blend)-.035*Math.max(0,(t-.84)/.16);
  if(proto&&z>bfFor(a))y-=.28*Math.exp(-1*((t-.54)/.15)**2)*clamp((z-bfFor(a))/.30,0,1);
  if(gt){y+=.035*Math.sin(clamp((z+L)/(2*L),0,1)*Math.PI)*(1-t*t);y-=.10*clamp((t-.88)/.12,0,1)*(1-arch);}
  return lerp(y,Math.max(y,opening(z)+.028),clamp((t-.48)/.33,0,1));
 };
 const opening=z=>Math.max(.19,...[d.front,...(a.coveredRear?[]:[d.rear])].map((w,i)=>{const r=a.radii?.[i]??.36,c=r+.032;return Math.abs(z-w)<c?r+.01+Math.sqrt(c*c-(z-w)**2):.19;}));
 return {L,W,width,top,opening};
}
// A continuous deck and returned wheel arches, split into damage assemblies.
// The same sampled surface is also used by paint, lamp lenses and fasteners.
function bodyStrip(node,paint,a,d,S,side,z0,z1,detail,center=false){
 const N=Math.max(6,Math.round((z1-z0)*(detail===1?26:detail>=.5?13:6))),M=detail===1?12:6,p=[],ix=[],rows=M+1+(center?0:3);
 for(let i=0;i<=N;i++){const z=lerp(z0,z1,i/N),w=S.width(z),edge=S.top(w,z),bottom=S.opening(z);
  for(let j=0;j<=M;j++){const x=center?lerp(-Math.min(.52,w),Math.min(.52,w),j/M):side*lerp(Math.min(.52,w),w,j/M);p.push(x,S.top(x,z),z);}
  if(!center){p.push(side*(w+.012),Math.min(edge-.012,Math.max(bottom+.014,edge-.075)),z,side*(w-.009),bottom,z,side*(w-.075),bottom+.009,z);}
  if(i<N)for(let j=0;j<rows-1;j++){const b=i*rows+j;side<0&&!center?ix.push(b,b+rows,b+1,b+1,b+rows,b+rows+1):ix.push(b,b+1,b+rows,b+1,b+rows+1,b+rows);}
 }
 return mesh(node,paint,p,ix);
}
function topPatch(node,mat,S,outline,detail=1,lift=.012){
 const center=outline.reduce((v,p)=>[v[0]+p[0]/outline.length,v[1]+p[1]/outline.length],[0,0]),p=[],ix=[],N=outline.length>8?(detail===1?5:3):(detail===1?18:detail>=.5?10:5);
 for(let i=0;i<outline.length;i++){const a=outline[i],b=outline[(i+1)%outline.length];
  // Subdivide triangles in both axes to hug compound curvature.
  const start=p.length/3;for(let row=0;row<=N;row++)for(let col=0;col<=row;col++){const u=row/N,v=row?col/row:0,z=clamp(lerp(center[1],lerp(a[1],b[1],v),u),-S.L+.004,S.L-.004),x=clamp(lerp(center[0],lerp(a[0],b[0],v),u),-S.width(z)+.004,S.width(z)-.004);p.push(x,S.top(x,z)+lift+.006,z);}
  for(let row=0;row<N;row++)for(let col=0;col<=row;col++){const q=start+row*(row+1)/2+col,r=start+(row+1)*(row+2)/2+col;ix.push(q,r,r+1);if(col<row)ix.push(q,q+1,r+1);}
 }
 return mesh(node,mat,p,ix);
}
function topLine(node,mat,S,points,r,detail,lift=.018){const samples=[];for(let i=0;i<points.length-1;i++)for(let k=0;k<8;k++){const x=lerp(points[i][0],points[i+1][0],k/8),z=lerp(points[i][1],points[i+1][1],k/8);samples.push([x,S.top(x,z)+lift,z]);}const end=points.at(-1);samples.push([end[0],S.top(...end)+lift,end[1]]);tube(node,mat,samples,r,detail*.35);}
function diskOnTop(node,mat,S,x,z,rx,rz,detail,lift=.012){const N=detail===1?32:16,outline=[];for(let i=0;i<N;i++){const ang=i/N*Math.PI*2;outline.push([x+Math.cos(ang)*rx,z+Math.sin(ang)*rz]);}topPatch(node,mat,S,outline,detail,lift);}
function lenses(p,a,d,S,m,detail){
 const {dark,lens,red,alloy}=m,L=S.L;
 for(const side of [-1,1]){const key=side>0?'Left':'Right',node=p['light'+key],z=L-(a.style==='groupc'||['vertical','audi','matrix','stack','teardrop','cayman','f1'].includes(a.lamp)?.40:.26),x=side*Math.min(d.width*.77,S.width(z+.20)-.15);
  if(a.lamp==='blank')continue;
  const long=a.style==='groupc'||['vertical','audi','matrix','stack','teardrop','cayman','f1'].includes(a.lamp),hx=a.lamp==='cl'?.22:long?.14:.19,hz=long?.34:.20;
  const shape=[[x-hx,z-hz],[x+hx*.75,z-hz*.86],[x+hx,z+hz*.70],[x+hx*.60,z+hz],[x-hx*.70,z+hz]];
  topPatch(node,dark,S,shape.map(([x,z])=>[clamp(x,-S.width(z)+.018,S.width(z)-.018),z]),detail,.028);
  if(['twin','quad','f1'].includes(a.lamp)){const count=2;for(let i=0;i<count;i++){const xx=x+(i%2?1:-1)*hx*.46,zz=z+(count===4?(i<2?-.085:.085):0);diskOnTop(node,alloy,S,xx,zz,.069,.076,detail,.040);diskOnTop(node,lens,S,xx,zz,.048,.055,detail,.052);}}
  else if(a.lamp==='nissan'){diskOnTop(node,alloy,S,x,z,.093,.16,detail,.040);diskOnTop(node,lens,S,x,z,.071,.12,detail,.052);}
  else if(a.lamp==='cl'){for(const k of [-1,1])diskOnTop(node,lens,S,x+k*.093,z,.077,.12,detail,.052);}
  else if(a.lamp==='matrix'){for(let row=0;row<4;row++)for(const col of [-1,1])diskOnTop(node,lens,S,x+col*.048,z-.19+row*.105,.026,.036,detail,.052);}
  else if(a.lamp==='stack'){for(let k=0;k<3;k++)diskOnTop(node,lens,S,x,z-.18+k*.16,.075,.062,detail,.052);}
  else if(a.lamp==='teardrop'||a.lamp==='cayman'){diskOnTop(node,lens,S,x,z-.035,.078,.115,detail,.052);diskOnTop(node,lens,S,x-side*.035,z+.16,.038,.047,detail,.052);}
  else topLine(node,lens,S,[[x-hx*.55,z-.21],[x-hx*.6,z+.18],[x+hx*.6,z+.18]],.012,detail,.064);
 }
 for(const side of [-1,1]){const x=side*d.width*.76;if(a.style==='longtail')for(const dx of [-.075,.075])oval(p.rearBumper,red,[x+dx,a.deck-.04,-L-.008],[.045,.045,.012]);else box(p.rearBumper,red,[x,a.deck-.075,-L-.006],[a.style==='gt'?.34:.22,.035,.02]);}
}
export function finishReferenceModel(model,type,c){
 const a=referenceProfiles[type];if(!a)return model;
 const u=model.userData,d=referenceDimensions(type),oldD=u.dimensions,paint=u.paint;
 u.dimensions=d;u.type=type;u.referenceEdition=3;u.referenceSource=a.source;
 paint.color.setHex(c.color);paint.side=T.DoubleSide;u.baseColor.setHex(c.color);u.trim.color.setHex(c.accent);model.name=c.name;
 const mat=(name,color,roughness=.35,metalness=.15)=>new T.MeshStandardMaterial({name,color,roughness,metalness,side:T.DoubleSide});
 const m={dark:mat('Recessed ducts',0x06090b,.85),carbon:mat('Satin aero',0x141c21,.55,.3),alloy:mat('Lamp reflector',0xaab4bb,.24,.82),accent:mat('Reference livery',c.accent,.32,.3),white:mat('Livery pinstripe',0xece9de,.38),glass:mat('Smoked glazing',0x102531,.16,.48),lens:mat('Period lamp lenses',0xf4f3dc,.13),red:mat('Rear lamps',0x9b1519,.16)};
 m.lens.emissive.setHex(0xe9f1ff);m.lens.emissiveIntensity=.6;m.red.emissive.setHex(0xef2312);m.red.emissiveIntensity=.5;
 let numberMaterial=null;
 if(typeof document!=='undefined'){const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle='#eeeade';ctx.fillRect(0,0,256,256);ctx.fillStyle='#131b20';ctx.font='italic 900 174px Arial';ctx.textAlign='center';ctx.fillText(String(c.number),128,193);const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;numberMaterial=new T.MeshStandardMaterial({map,roughness:.6,side:T.DoubleSide});}
 const S=shellShape(a,d),{L,W}=S,H=d.height-(a.scoop?.055:.008),[rw,rf,rr,base,bf,br]=a.roof;
 for(const {object:g} of model.levels){
  const p=g.userData.parts,detail=g.userData.modelDetail,near=detail>=.5,steps=detail===1?48:near?24:12,div=detail===1?6:3,groups=new Set(Object.values(p));
  // Remove donor bodywork and decorative children, keep part identity and wheel mechanics.
  for(const [key,node] of Object.entries(p)){if(/^(wheel|brake[FR])/.test(key))continue;node.position.set(0,0,0);node.rotation.set(0,0,0);node.scale.set(1,1,1);for(const child of [...node.children])if(!groups.has(child))node.remove(child);}
  for(const child of [...g.children])if(child!==u.cockpit?.root&&!groups.has(child))g.remove(child);
  for(const w of Object.values(p).filter(n=>n.userData.spin)){
   const front=w.userData.front,side=Math.sign(w.userData.baseX),z=front?d.front:d.rear,x=side*a.track[front?0:1]/2;
   const r=a.radii?.[front?0:1]??.36;w.position.set(x,r+.01,z);w.scale.set(1,r/.36,r/.36);w.userData.baseX=x;w.userData.baseZ=z;w.userData.restY=r+.01;w.userData.radiusScale=r/.36;
  }
  bodyStrip(p.hood,paint,a,d,S,1,bf,L,detail,true);
  bodyStrip(p.engineCover,paint,a,d,S,1,-L,br,detail,true);
  bodyStrip(p.roof,paint,a,d,S,1,br,bf,detail,true);
  box(p.diffuser,m.carbon,[0,.17,-.02],[W*1.78,.05,d.length-.10]);
  for(const side of [-1,1]){
   const key=side>0?'Left':'Right',corner=side>0?'L':'R',door=p['door'+key],frontEnd=d.front-.44,rearEnd=d.rear+.45;
   bodyStrip(p['fenderF'+corner],paint,a,d,S,side,frontEnd,L,detail);
   bodyStrip(p['fenderR'+corner],paint,a,d,S,side,-L,rearEnd,detail);
   bodyStrip(p['panel'+key],paint,a,d,S,side,rearEnd,frontEnd,detail);
   // Sill closes the cabin sides and joins the quarter shells without a floating rail.
   box(p['floor'+key],m.carbon,[side*(W-.12),.19,-.04],[.20,.055,d.length-.22]);
   const bw=rw+.17,pillar=a.style==='gt'||a.style==='longtail'?.28:.16;
   curvedGlass(door,m.glass,[side*bw,base,bf-.03],[side*bw,base,br+pillar],[side*rw,H-.055,rr+.02],[side*rw,H-.055,rf-.02],side*.005);
   panel(p.roof,paint,[[side*bw,base,br],[side*bw,base,br+pillar],[side*rw,H-.055,rr+.02],[side*rw,H-.055,rr-.03]]);
   tube(door,paint,[[side*bw,base,bf],[side*rw,H-.04,rf],[side*rw,H-.04,rr],[side*bw,base,br]],.025,detail);
   tube(door,m.carbon,[[side*bw,base+.012,bf-.03],[side*bw,base+.012,br+.05]],.010,detail);
   if(near){tube(door,m.carbon,[[side*(rw+.01),H-.05,rr+.20],[side*bw,base,br+.35]],.011,detail);box(door,m.carbon,[side*(bw+.009),base+.12,(bf+br)/2],[.012,.013,.18]);}
   const mirror=p['mirror'+key],mx=side*(W+.025),mz=bf-.20,my=base+.18;
   tube(mirror,m.carbon,[[side*(rw+.15),base+.04,mz],[side*(W-.12),my,mz]],.018,detail);oval(mirror,paint,[mx,my,mz],[.115,.048,.063]);box(mirror,m.glass,[mx,my,mz-.062],[.15,.044,.008]);
   // Side inlet is a recessed black face with a returned lip, on the side surface.
   const intakeZ=a.style==='gt'&&type==='gt4_amg'?.78:-.74;
   if(type!=='porsche962'){const ix=side*(S.width(intakeZ)+.004),iy=.49;panel(p['panel'+key],m.dark,[[ix,iy-.105,intakeZ-.29],[ix,iy-.12,intakeZ+.30],[ix,iy+.12,intakeZ+.19],[ix,iy+.16,intakeZ-.25]]);
    tube(p['panel'+key],paint,[[ix,iy-.105,intakeZ-.29],[ix,iy+.16,intakeZ-.25],[ix,iy+.12,intakeZ+.19]],.022,detail);
   }
   if(detail===1&&numberMaterial){const nz=.12,nx=side*(Math.max(S.width(nz-.175),S.width(nz+.175))+.024);part(door,new T.PlaneGeometry(.35,.30),numberMaterial,[nx,.47,nz],[1,1,1],[0,side*Math.PI/2,0]);}
   if(near){for(let k=0;k<(detail===1?6:3);k++){const z=d.front-.15+k*.065,x=side*W*.81;topPatch(p['fenderF'+corner],m.dark,S,[[x-.095,z-.009],[x+.095,z-.009],[x+.095,z+.009],[x-.095,z+.009]],.2,.007);}
    tube(door,m.dark,[[side*S.width(frontEnd-.08),.30,frontEnd-.08],[side*S.width(.3),.48,.3],[side*S.width(rearEnd+.1),.30,rearEnd+.1]],.004,detail);
   }
  }
  // Compound curved glazing and a closed roof cap; no exterior roll-cage overlay.
  curvedGlass(p.windscreen,m.glass,[-rw-.17,base,bf],[rw+.17,base,bf],[rw,H-.05,rf],[-rw,H-.05,rf],.05);
  part(p.roof,loft([[rr-.07,rw*.90,H-.055,.025],[rr+.10,rw*.98,H-.045,.038],[(rr+rf)/2,rw,H-.035,.035],[rf-.10,rw*.98,H-.045,.038],[rf+.04,rw*.91,H-.05,.022]],steps,div),paint);
  curvedGlass(p.rearWindow,m.glass,[rw+.17,base,br],[-rw-.17,base,br],[-rw,H-.06,rr],[rw,H-.06,rr],-.035);
  for(const z of [bf,br])tube(z===bf?p.windscreen:p.rearWindow,m.carbon,[[-rw-.17,base+.004,z],[0,base+.015,z],[rw+.17,base+.004,z]],.014,detail);
  if(near)tube(p.windscreen,m.carbon,[[.08,base+.02,bf+.015],[.22,H-.12,rf+.13]],.008,detail);
  if(a.scoop){part(p.roof,loft([[rr-.15,.095,H-.045,.046],[rf-.25,.125,H+.016,.037],[rf-.05,.11,H+.015,.032]],steps,div),paint);oval(p.roof,m.dark,[0,H+.016,rf-.035],[.09,.023,.009]);}
  if(a.fin)panel(p.engineCover,paint,[[0,a.deck,-L+.20],[0,H-.01,-L+.20],[0,H-.01,rr-.04],[0,a.deck,br-.05]]);
  const [span,chord,wy]=a.wing,wz=-L+chord*.48+.015;
  for(const side of [-1,1]){
   tube(p.rearWing,m.carbon,type==='gt4_cayman'?[[side*.48,a.deck-.01,wz+.20],[side*.48,wy+.07,wz+.25],[side*.48,wy+.08,wz-.03],[side*.48,wy-.01,wz-.06]]:[[side*.48,a.deck-.01,wz+.17],[side*.48,wy-.04,wz+.06]],.024,detail);
   const key=side>0?'Left':'Right';panel(p['rearEndplate'+key],m.carbon,[[side*span/2,a.evo?.32:wy-.12,wz-chord*.50],[side*span/2,a.evo?.32:wy-.12,wz+chord*.51],[side*span/2,wy+.055,wz+chord*.51],[side*span/2,wy+.07,wz-chord*.50]]);
  }
  wing(p.rearWing,m.carbon,{span,chord,y:wy-.035,z:wz,angle:.025,sweep:.015,detail});
  if(a.evo){wing(p.rearFlap,m.carbon,{span:span*.97,chord:.21,y:wy+.012,z:wz-.16,angle:.02,detail});for(const side of [-1,1])panel(p['floor'+(side>0?'Left':'Right')],m.carbon,[[side*(W-.04),.14,-L+.1],[side*(W-.04),.14,L-.10],[side*(W-.04),.25,L-.18],[side*(W-.04),.25,-L+.2]]);}
  wing(p.frontWing,m.carbon,{span:W*1.94,chord:a.evo?.39:.20,y:.19,z:L-.11,angle:.008,sweep:.02,detail});
  // Paint surrounds the intake opening; the cavity stays dark.
  box(p.frontBumper,m.dark,[0,.33,L-.015],[type==='toyotagtone'?.36:type==='gt4_amg'?1.20:.78,.16,.028]);
  box(p.frontBumper,paint,[0,.225,L-.02],[W*1.5,.04,.065]);
  if(type==='gt4_amg')for(let k=-7;k<=7;k++)box(p.frontBumper,m.alloy,[k*.071,.33,L+.004],[.013,.14,.012]);
  if(type==='mercedesclr'){box(p.frontBumper,m.alloy,[0,.35,L+.006],[.59,.014,.015]);part(p.frontBumper,new T.TorusGeometry(.055,.006,5,24),m.alloy,[0,.35,L+.016]);for(let k=0;k<3;k++){const a0=k*Math.PI*2/3;tube(p.frontBumper,m.alloy,[[0,.35,L+.02],[Math.sin(a0)*.048,.35+Math.cos(a0)*.048,L+.02]],.004,detail);}}
  // Returned front/rear faces close the shell; keep actual cooling apertures open.
  for(const end of [-1,1]){
   const node=end>0?p.frontBumper:p.rearBumper,z=end*L+end*.002,N=detail===1?64:28,points=[],indices=[];
   for(let i=0;i<=N;i++){const x=lerp(-S.width(end*L),S.width(end*L),i/N),top=S.top(x,end*L);for(const y of [.19,.25,.41,top])points.push(x,Math.min(y,top),z);}
   for(let i=0;i<N;i++)for(let row=0;row<3;row++){const x=lerp(-S.width(end*L),S.width(end*L),(i+.5)/N),holeWidth=type==='toyotagtone'?.36:type==='gt4_amg'?1.20:.78;if(end>0&&row===1&&Math.abs(x)<holeWidth/2)continue;if(end>0&&a.style==='lmp'&&Math.abs(x)>.27&&Math.abs(x)<.56)continue;const b=i*4+row;indices.push(b,b+4,b+1,b+1,b+4,b+5);}
   mesh(node,paint,points,indices);
  }
  lenses(p,a,d,S,m,detail);
  if(near){for(let k=-3;k<=3;k++)box(p.diffuser,m.carbon,[k*.20,.23,-L+.23],[.012,.15,.48],[.10,0,0]);box(p.engine,m.dark,[0,.47,-.95],[.65,.30,.68]);for(const side of [-1,1]){box(p['radiator'+(side>0?'Left':'Right')],m.alloy,[side*.60,.45,-.7],[.05,.25,.40]);for(const z of [d.front,d.rear])tube(p['suspension'+(z>0?'F':'R')+(side>0?'L':'R')],m.carbon,[[side*.28,.34,z-.18],[side*.76,.37,z],[side*.28,.34,z+.18]],.013,detail);part(p.exhaust,new T.CylinderGeometry(.037,.04,.15,12,1,true),m.alloy,[side*.30,.32,-L+.055],[1,1,1],[Math.PI/2,0,0]);}}
  // Variant-specific paint geometry stays on its owning body panel.
  if(type==='mazda787b'){
   for(const side of [-1,1]){
    topPatch(p.hood,m.accent,S,[[side*.03,L-.03],[side*.50,L-.03],[side*.46,1.34],[side*.03,.96]],detail);
    topPatch(p['fenderF'+(side>0?'L':'R')],m.accent,S,[[side*.56,L-.04],[side*.86,L-.09],[side*.90,1.48],[side*.56,1.06]],detail);
    topPatch(p.engineCover,m.accent,S,[[side*.05,-L+.03],[side*.50,-L+.03],[side*.50,br-.04],[side*.05,br-.35]],detail);
    if(near)for(const z of [1.18,1.60,2.02])topLine(p.hood,m.white,S,[[side*.04,z-.20],[side*.49,z+.20]],.006,detail);
   }
  }else if(type==='jaguarxjr9'){topPatch(p.hood,m.accent,S,[[-.43,bf+.05],[.43,bf+.05],[.43,L-.02],[-.43,L-.02]],detail);for(const side of [-1,1])topPatch(p['fenderR'+(side>0?'L':'R')],m.accent,S,[[side*.56,-L+.03],[side*(W-.10),-L+.03],[side*(W-.05),d.rear+.38],[side*.56,d.rear+.38]],detail);}
  else if(type==='porsche919'||type==='porsche919evo'){const red=mat('919 factory red',0xbf1d29,.33);for(const side of [-1,1]){topPatch(p.hood,red,S,[[side*.10,bf+.05],[side*.29,bf+.05],[side*.36,L-.03],[side*.19,L-.03]],detail);topPatch(p['fenderF'+(side>0?'L':'R')],m.dark,S,[[side*.58,L-.09],[side*.87,L-.10],[side*.88,d.front-.38],[side*.58,d.front-.38]],detail);}}
  else if(type==='toyotagtone')topPatch(p.hood,m.white,S,[[-.51,L-.03],[.51,L-.03],[.39,L-.64],[-.39,L-.64]],detail);
  else if(type==='nissanr92cp'){topPatch(p.hood,m.white,S,[[-.48,bf+.02],[.48,bf+.02],[.48,L-.44],[-.48,L-.44]],detail);const nr=mat('Nissan roof red',0xb82826,.35);for(const child of p.roof.children)if(child.isMesh&&child.material===paint)child.material=nr;for(const side of [-1,1])topPatch(p['fenderF'+(side>0?'L':'R')],nr,S,[[side*.59,d.front-.10],[side*.88,d.front-.10],[side*.88,d.front+.10],[side*.59,d.front+.10]],detail);}
  else if(type==='porsche962'){topPatch(p.hood,m.accent,S,[[-.5,bf+.03],[.5,bf+.03],[.5,L-.4],[-.5,L-.4]],detail);for(const side of [-1,1])topLine(p.hood,m.white,S,[[side*.49,bf+.03],[side*.49,L-.4]],.012,detail);}
  else topPatch(p.hood,m.accent,S,[[-.08,bf+.04],[.08,bf+.04],[.08,L-.03],[-.08,L-.03]],detail);
  for(const node of Object.values(p))if(!node.userData.spin&&!/^brake/.test(node.userData.partKey||''))bake(node);
  g.traverse(o=>{if(o.material===m.glass)o.castShadow=false;});
 }
 if(u.cockpit){const oldEye=u.cockpit.eye.clone(),eye=new T.Vector3(type==='mclarenf1gtr'?0:a.style==='gt'?.28:.16,H-.10,(rf+rr)/2+.10),scale=(H-.10)/oldEye.y;u.cockpit.root.scale.y=scale;u.cockpit.root.position.x=eye.x-oldEye.x;u.cockpit.root.position.z=eye.z-oldEye.z;u.cockpit.eye.copy(eye);}
 // Body damage still operates on the rebuilt surfaces in finishEnduranceModel.
 u.modelEdition=2;return model;
}
