import * as T from './three.module.js';
import {box,part,loft,tube,wing,curvedGlass,panel,oval,bake} from './vehicle-geometry.mjs';
import {shellShape,bodyStrip,buildCanopy,buildFascias,grid,skin,rounded,wall,loop} from './reference-surfaces.mjs';
import {referenceProfiles,referenceDimensions} from './reference-data.mjs';
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
function mesh(node,material,points,indices){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();return part(node,g,material);}
function topPatch(node,mat,S,outline,detail=1,lift=.012){
 const center=outline.reduce((v,p)=>[v[0]+p[0]/outline.length,v[1]+p[1]/outline.length],[0,0]),p=[],ix=[],N=outline.length>8?(detail===1?5:3):(detail===1?18:detail>=.5?10:5);
 for(let i=0;i<outline.length;i++){const a=outline[i],b=outline[(i+1)%outline.length];
  // Subdivide triangles in both axes to hug compound curvature.
  const start=p.length/3;for(let row=0;row<=N;row++)for(let col=0;col<=row;col++){const u=row/N,v=row?col/row:0,z=clamp(lerp(center[1],lerp(a[1],b[1],v),u),-S.L+.004,S.L-.004),x=clamp(lerp(center[0],lerp(a[0],b[0],v),u),-S.width(z)*S.edge+.004,S.width(z)*S.edge-.004);p.push(x,S.top(x,z)+lift+.006,S.surfaceZ(x,z));}
  for(let row=0;row<N;row++)for(let col=0;col<=row;col++){const q=start+row*(row+1)/2+col,r=start+(row+1)*(row+2)/2+col;ix.push(q,r,r+1);if(col<row)ix.push(q,q+1,r+1);}
 }
 return mesh(node,mat,p,ix);
}
function topLine(node,mat,S,points,r,detail,lift=.018){const samples=[];for(let i=0;i<points.length-1;i++)for(let k=0;k<8;k++){const x=lerp(points[i][0],points[i+1][0],k/8),z=lerp(points[i][1],points[i+1][1],k/8);samples.push([x,S.top(x,z)+lift,S.surfaceZ(x,z)]);}const end=points.at(-1);samples.push([end[0],S.top(...end)+lift,S.surfaceZ(...end)]);tube(node,mat,samples,r,detail*.35);}
function diskOnTop(node,mat,S,x,z,rx,rz,detail,lift=.012){const N=detail===1?32:16,outline=[];for(let i=0;i<N;i++){const ang=i/N*Math.PI*2;outline.push([x+Math.cos(ang)*rx,z+Math.sin(ang)*rz]);}topPatch(node,mat,S,outline,detail,lift);}
function lenses(p,a,d,S,m,detail){
 const {dark,lens,red,alloy}=m,L=S.L;
 for(const side of [-1,1]){const key=side>0?'Left':'Right',node=p['light'+key],z=L-(a.style==='groupc'||['vertical','audi','matrix','stack','teardrop','cayman','f1'].includes(a.lamp)?.40:.26),x=side*Math.min(d.width*.72,S.width(z+.20)*S.edge-.15);
  if(a.lamp==='blank')continue;
  const long=a.style==='groupc'||['vertical','audi','matrix','stack','teardrop','cayman','f1'].includes(a.lamp),hx=a.lamp==='cl'?.22:long?.14:.19,hz=long?.34:.20;
  const shape=rounded([[x-hx,z-hz],[x+hx*.75,z-hz*.86],[x+hx,z+hz*.70],[x+hx*.60,z+hz],[x-hx*.70,z+hz]],.16);
  topPatch(node,dark,S,shape.map(([x,z])=>[clamp(x,-S.width(z)+.018,S.width(z)-.018),z]),detail,.028);
  loop(node,m.carbon,shape,(x,z)=>[x,S.top(x,z)+.035,S.surfaceZ(x,z)],.003,detail);
  if(['twin','quad','f1'].includes(a.lamp)){const count=2;for(let i=0;i<count;i++){const xx=x+(i%2?1:-1)*hx*.46,zz=z+(count===4?(i<2?-.085:.085):0);diskOnTop(node,alloy,S,xx,zz,.069,.076,detail,.040);diskOnTop(node,lens,S,xx,zz,.048,.055,detail,.052);}}
  else if(a.lamp==='nissan'){diskOnTop(node,alloy,S,x,z,.093,.16,detail,.040);diskOnTop(node,lens,S,x,z,.071,.12,detail,.052);}
  else if(a.lamp==='cl'){for(const k of [-1,1])diskOnTop(node,lens,S,x+k*.093,z,.077,.12,detail,.052);}
  else if(a.lamp==='matrix'){for(let row=0;row<4;row++)for(const col of [-1,1])diskOnTop(node,lens,S,x+col*.048,z-.19+row*.105,.026,.036,detail,.052);}
  else if(a.lamp==='stack'){for(let k=0;k<3;k++)diskOnTop(node,lens,S,x,z-.18+k*.16,.075,.062,detail,.052);}
  else if(a.lamp==='teardrop'||a.lamp==='cayman'){diskOnTop(node,lens,S,x,z-.035,.078,.115,detail,.052);diskOnTop(node,lens,S,x-side*.035,z+.16,.038,.047,detail,.052);}
  else topLine(node,lens,S,[[x-hx*.55,z-.15],[x-hx*.6,z+.15],[x+hx*.6,z+.15]],.006,detail,.054);
  topPatch(node,m.optic,S,shape,detail,.064);
 }
 for(const side of [-1,1]){const x=side*d.width*.70,z=S.surfaceZ(x,-L)-.009,y=S.top(x,-L)-.08;if(a.style==='longtail')for(const dx of [-.075,.075])oval(p.rearBumper,red,[x+dx,y,S.surfaceZ(x+dx,-L)-.009],[.045,.045,.012]);else box(p.rearBumper,red,[x,y,z],[a.style==='gt'?.27:.20,.028,.018]);}
}
export function finishReferenceModel(model,type,c){
 const a=referenceProfiles[type];if(!a)return model;
 const u=model.userData,d=referenceDimensions(type),oldD=u.dimensions,paint=u.paint;
 u.dimensions=d;u.type=type;u.referenceEdition=3;u.referenceSource=a.source;u.surfaceEdition=4;
 paint.roughness=.27;paint.metalness=.24;paint.color.setHex(c.color);paint.side=T.DoubleSide;u.baseColor.setHex(c.color);u.trim.color.setHex(c.accent);model.name=c.name;
 const mat=(name,color,roughness=.35,metalness=.15)=>new T.MeshStandardMaterial({name,color,roughness,metalness,side:T.DoubleSide});
 const m={dark:mat('Recessed ducts',0x06090b,.85),carbon:mat('Satin aero',0x141c21,.55,.3),alloy:mat('Lamp reflector',0xaab4bb,.24,.82),accent:mat('Reference livery',c.accent,.32,.3),white:mat('Livery pinstripe',0xece9de,.38),glass:mat('Smoked glazing',0x102531,.16,.48),lens:mat('Period lamp lenses',0xf4f3dc,.13),red:mat('Rear lamps',0x9b1519,.16)};
 m.glass.transparent=true;m.glass.opacity=.64;m.glass.depthWrite=false;m.glass.metalness=.1;
 m.optic=mat('Moulded clear lamp covers',0xbacfd8,.10,.12);m.optic.transparent=true;m.optic.opacity=.20;m.optic.depthWrite=false;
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
   bodyStrip(p['fenderF'+corner],paint,a,d,S,side,frontEnd,L,detail,false,m);
   bodyStrip(p['fenderR'+corner],paint,a,d,S,side,-L,rearEnd,detail,false,m);
   bodyStrip(p['panel'+key],paint,a,d,S,side,rearEnd,frontEnd,detail,false,m);
   // Sill closes the cabin sides and joins the quarter shells without a floating rail.
   box(p['floor'+key],m.carbon,[side*(W-.12),.19,-.04],[.20,.055,d.length-.22]);
   const mirror=p['mirror'+key],mx=side*(W+.025),mz=bf-.20,my=base+.18;
   tube(mirror,m.carbon,[[side*(rw+.15),base+.04,mz],[side*(W-.07),my,mz]],.018,detail);oval(mirror,paint,[mx,my,mz],[.115,.048,.063]);box(mirror,m.glass,[mx,my,mz-.062],[.15,.044,.008]);
   if(detail===1&&numberMaterial){const label=grid(door,numberMaterial,10,6,(u,v)=>{const z=.12+(u-.5)*.35,point=S.sidePoint(z,.18+v*.45,side,-.006);return point;});const uv=label.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,side>0?1-uv.getX(i):uv.getX(i));}
   if(near){for(let k=0;k<(detail===1?6:3);k++){const z=d.front-.15+k*.065,x=side*W*.81;topPatch(p['fenderF'+corner],m.dark,S,[[x-.095,z-.009],[x+.095,z-.009],[x+.095,z+.009],[x-.095,z+.009]],.2,.007);}
    for(const z of [rearEnd+.06,frontEnd-.06])tube(door,m.dark,Array.from({length:17},(_,i)=>S.sidePoint(z,i/16,side,-.002)),.002,detail*.4);
   }
  }
  buildCanopy(p,a,d,S,m,paint,detail);
  if(near){tube(p.windscreen,m.carbon,[[.08,base+.016,bf+.014],[.22,H-.12,rf+.13]],.006,detail*.5);
   box(p.rollcage,m.carbon,[0,.26,(bf+br)/2],[(rw+.14)*2,.06,bf-br]);
   box(p.rollcage,m.dark,[0,base-.10,bf-.16],[(rw+.14)*2,.13,.23]);
   if(!u.cockpit){const sx=type==='mclarenf1gtr'?0:a.style==='gt'?.28:.16;box(p.rollcage,m.dark,[sx,.49,(rf+rr)/2-.10],[.32,.46,.22],[.12,0,0]);oval(p.rollcage,m.white,[sx,H-.16,(rf+rr)/2+.02],[.105,.125,.115]);}
  }
  if(a.scoop){part(p.roof,loft([[rr-.15,.095,H-.045,.046],[rf-.25,.125,H+.016,.037],[rf-.05,.11,H+.015,.032]],steps,div),paint);oval(p.roof,m.dark,[0,H+.016,rf-.035],[.09,.023,.009]);}
  if(a.fin)grid(p.engineCover,paint,24,2,(u,v)=>{const z=lerp(-L+.20,rr-.04,u);return[0,lerp(S.top(0,z)-.01,H-.01,v),z];});
  const [span,chord,wy]=a.wing,wz=-L+chord*.48+.015;
  for(const side of [-1,1]){
   tube(p.rearWing,m.carbon,type==='gt4_cayman'?[[side*.48,S.top(side*.48,wz+.20)-.015,S.surfaceZ(side*.48,wz+.20)],[side*.48,wy+.07,wz+.25],[side*.48,wy+.08,wz-.03],[side*.48,wy-.01,wz-.06]]:[[side*.48,S.top(side*.48,wz+.17)-.015,S.surfaceZ(side*.48,wz+.17)],[side*.48,wy-.04,wz+.06]],.024,detail);
   const key=side>0?'Left':'Right';panel(p['rearEndplate'+key],m.carbon,[[side*span/2,a.evo?.32:wy-.12,wz-chord*.50],[side*span/2,a.evo?.32:wy-.12,wz+chord*.51],[side*span/2,wy+.055,wz+chord*.51],[side*span/2,wy+.07,wz-chord*.50]]);
  }
  wing(p.rearWing,m.carbon,{span,chord,y:wy-.035,z:wz,angle:.025,sweep:.015,detail});
  if(a.evo){wing(p.rearFlap,m.carbon,{span:span*.97,chord:.21,y:wy+.012,z:wz-.16,angle:.02,detail});for(const side of [-1,1])panel(p['floor'+(side>0?'Left':'Right')],m.carbon,[[side*(W-.04),.14,-L+.1],[side*(W-.04),.14,L-.10],[side*(W-.04),.25,L-.18],[side*(W-.04),.25,-L+.2]]);}
  wing(p.frontWing,m.carbon,{span:W*1.94,chord:a.evo?.39:.20,y:.19,z:L-.11,angle:.008,sweep:.02,detail});
  buildFascias(p,a,d,S,m,paint,detail,type);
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
