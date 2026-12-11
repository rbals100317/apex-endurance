import * as T from './three.module.js';
import {part,tube} from './vehicle-geometry.mjs';
// Motorworks' shared-envelope approach, adapted to Endurance's detachable parts
// and three LOD levels. All adjoining skins sample the same boundary functions.
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const memo=fn=>{const values=new Map();return z=>{if(!values.has(z))values.set(z,fn(z));return values.get(z);};};
function normal(map,u,v){const e=.0001,a=new T.Vector3(...map(u+e,v)).sub(new T.Vector3(...map(u-e,v))),b=new T.Vector3(...map(u,v+e)).sub(new T.Vector3(...map(u,v-e)));return a.cross(b).normalize().toArray();}
export function grid(node,material,U,V,map){
 const p=[],n=[],uv=[],ix=[];
 for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){const u=i/U,v=j/V;p.push(...map(u,v));n.push(...normal(map,u,v));uv.push(u,v);if(i<U&&j<V){const k=i*(V+1)+j;ix.push(k,k+V+1,k+1,k+1,k+V+1,k+V+2);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return part(node,g,material);
}
export function rounded(points,amount=.16,steps=4){return points.flatMap((b,i)=>{const a=points[(i+points.length-1)%points.length],c=points[(i+1)%points.length],start=b.map((x,k)=>lerp(x,a[k],amount)),end=b.map((x,k)=>lerp(x,c[k],amount));return Array.from({length:steps+1},(_,j)=>{const t=j/steps;return b.map((x,k)=>(1-t)**2*start[k]+2*t*(1-t)*x+t*t*end[k]);});});}
export function skin(node,material,outline,holes,map,detail){
 const contours=[outline,...holes].map(loop=>loop.map(p=>new T.Vector2(...p))),points=contours.flat(),ix=T.ShapeUtils.triangulateShape(contours[0],contours.slice(1)),p=[],n=[],uv=[];
 const limit=detail===1?.075:detail>=.5?.14:.28,cache=new Map();
 const sample=q=>{const key=q.join(':');if(!cache.has(key))cache.set(key,{p:map(...q),n:normal(map,...q)});return cache.get(key);};
 function triangle(a,b,c,depth=0){const q=[a,b,c],s=q.map(sample),dist=s.map((x,i)=>x.p.reduce((v,n,k)=>v+(n-s[(i+1)%3].p[k])**2,0)),long=Math.max(...dist);
  if(long>limit*limit&&depth<12){const i=dist.indexOf(long),j=(i+1)%3,k=(i+2)%3,mid=q[i].map((n,x)=>(n+q[j][x])/2);triangle(q[i],mid,q[k],depth+1);triangle(mid,q[j],q[k],depth+1);}else for(let i=0;i<3;i++){p.push(...s[i].p);n.push(...s[i].n);uv.push(...q[i]);}
 }
 for(const tri of ix)triangle(...tri.map(i=>points[i].toArray()));
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const out=part(node,geo,material);out.userData.apertures=holes.length;return out;
}
export function loop(node,material,points,map,r=.004,detail=1){const samples=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],N=points.length<9?8:1;for(let j=0;j<N;j++)samples.push(map(lerp(a[0],b[0],j/N),lerp(a[1],b[1],j/N)));}samples.push(samples[0]);return tube(node,material,samples,r,detail*.4);}
export function wall(node,material,points,map,depth,detail){const center=points.reduce((v,p)=>v.map((x,k)=>x+p[k]/points.length),[0,0]);return grid(node,material,points.length,3,(u,v)=>{const q=clamp(u,0,1)*points.length,i=Math.min(points.length-1,Math.floor(q)),t=q-i,a=points[i],b=points[(i+1)%points.length];return map(lerp(center[0],lerp(a[0],b[0],t),1-v*.08),lerp(center[1],lerp(a[1],b[1],t),1-v*.08),v*depth);});}
function sampled(points,z){for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1];if(z<=b[0])return lerp(a[1],b[1],smooth((z-a[0])/(b[0]-a[0])));}return points.at(-1)[1];}
export function shellShape(a,d){
 const L=d.length/2,W=d.width,proto=a.style==='lmp',gt=['gt','longtail'].includes(a.style),edge=.88;
 const width=memo(z=>W*(1-(proto?.16:gt?.07:.018)*Math.exp(-(((z-.04)/.88)**2))-(z>0?(gt?.16:proto?.09:.045):gt?.10:.025)*(Math.abs(z)/L)**6));
 const surfaceZ=(x,z)=>z-(gt?.17:.095)*(Math.abs(x)/width(z))**2.6*smooth((z/L-.64)/.36)+(gt?.13:.065)*(Math.abs(x)/width(z))**2.6*smooth((-z/L-.68)/.32);
 const archAt=(z,w,r)=>{const c=r+.045,dist=Math.abs(z-w),join=c*.92,end=c+.075,base=.185;if(dist<=join)return r+.01+Math.sqrt(Math.max(0,c*c-dist*dist));if(dist>=end)return base;const t=(dist-join)/(end-join),h=r+.01+Math.sqrt(c*c-join*join),slope=-join/Math.sqrt(c*c-join*join);return Math.max(base,(2*t**3-3*t*t+1)*h+(t**3-2*t*t+t)*(end-join)*slope+(-2*t**3+3*t*t)*base);};
 const tyreRoof=memo(z=>Math.max(.185,archAt(z,d.front,a.radii?.[0]??.36),archAt(z,d.rear,a.radii?.[1]??.36)));
 const opening=memo(z=>a.coveredRear?Math.max(.185,archAt(z,d.front,a.radii?.[0]??.36)):tyreRoof(z));
 const stations=[[-L,a.deck-.09],[-L+.35,a.deck],[a.roof[5],a.roof[3]-.045],[a.roof[4],a.roof[3]-.045],[d.front,a.nose+.13],[L-.23,a.nose],[L,a.nose-.025]];
 const center=memo(z=>sampled(stations,z));
 const top=(x,z)=>{const w=width(z),t=clamp(Math.abs(x)/(w*edge),0,1),c=center(z),arch=opening(z),shoulder=Math.max(a.shoulder-(z>0?.21:.10)*(Math.abs(z)/L)**5,arch+.055),blend=smooth((t-.36)/.64);let y=lerp(c,shoulder,blend)+.024*Math.sin(t*Math.PI);
  if(proto&&z>a.roof[4])y-=.15*Math.exp(-(((t-.50)/.16)**2))*smooth((z-a.roof[4])/.38);
  // Covered tyres need clearance across their complete tread, not just at the lip.
  const tyre=tyreRoof(z);
  return lerp(y,Math.max(y,tyre+.038),smooth((t-.58)/.28));};
 const sidePoint=(z,v,side,depth=0)=>{const w=width(z),bottom=opening(z),topY=top(w*edge,z),theta=clamp(v,0,1)*Math.PI/2,hollow=(gt?.028:.016)*Math.exp(-((z/.8)**4))*Math.sin(theta*2)**2,flare=.065*smooth((bottom-.185)/.5)*(1-v)**3+(a.coveredRear?.065*Math.exp(-(((z-d.rear)/.55)**4))*(1-v)**2:0);return[side*(w*(.925+.075*Math.sin(theta)-.12*smooth((v-.58)/.42)+flare)-hollow-depth),lerp(bottom,topY,Math.sin(theta)),surfaceZ(w*edge,z)];};
 return{L,W,edge,width,top,opening,surfaceZ,sidePoint};
}
export function bodyStrip(node,paint,a,d,S,side,z0,z1,detail,center=false,materials=null){
 const N=Math.max(8,Math.ceil((z1-z0)*(detail===1?30:detail>=.5?15:7))),M=detail===1?16:8;
 const deck=grid(node,paint,N,M,(u,v)=>{const z=lerp(z0,z1,u),w=S.width(z)*S.edge,x=center?lerp(-.52,.52,v):side*lerp(.52,w,v);return[x,S.top(x,z),S.surfaceZ(x,z)];});
 if(center)return deck;
 const map=(u,v,depth=0)=>S.sidePoint(lerp(z0,z1,u),v,side,depth),intake=node.userData.partKey?.startsWith('panel')&&a.lamp!=='twin'&&materials,holes=intake?[rounded(a.lamp==='amg'?[[.72,.48],[.70,.70],[.94,.73],[.94,.49]]:[[.12,.27],[.13,.73],[.52,.78],[.46,.38]],.2,detail===1?4:2)]:[];
 if(holes.length){skin(node,paint,[[0,0],[1,0],[1,1],[0,1]],holes,map,detail);for(const hole of holes){wall(node,materials.carbon,hole,map,.065,detail);skin(node,materials.dark,hole,[],(u,v)=>map(u,v,.069),detail);loop(node,materials.carbon,hole,map,.0035,detail);}}
 else grid(node,paint,N,M,map);
 // Inner lip returns to the wheel tub, closing the paper-thin fender edge.
 grid(node,paint,N,3,(u,v)=>{const z=lerp(z0,z1,u),p=S.sidePoint(z,0,side);return[p[0]-side*.04*v,p[1]+.012*v,p[2]];});
 if(materials)grid(node,materials.carbon,N,5,(u,v)=>{const z=lerp(z0,z1,u),p=S.sidePoint(z,0,side);return[p[0]-side*(.04+.12*v),p[1]+.012+.025*Math.sin(v*Math.PI),p[2]];});
 return deck;
}
export function buildCanopy(p,a,d,S,m,paint,detail){
 const [rw,rf,rr,base,bf,br]=a.roof,H=d.height-(a.scoop?.055:.008),bw=rw+.17,segments=detail===1?24:12;
 const roof=(u,v)=>{const z=lerp(rr,rf,u),q=v*2-1;return[q*rw,H-.045+.018*Math.sin(u*Math.PI)+.027*(1-q*q),z];};
 const glass=(front,u,v)=>{const z0=front?bf:br,z1=front?rf:rr,q=u*2-1;return[q*lerp(bw,rw,v),lerp(base,H-.045,v)+.027*(1-q*q)*v*v+.012*Math.sin(v*Math.PI),lerp(z0,z1,v)+(front?1:-1)*.027*(1-q*q)*Math.sin(v*Math.PI)];};
 grid(p.roof,paint,segments,12,roof);
 for(const front of [true,false]){const node=front?p.windscreen:p.rearWindow,map=(u,v)=>glass(front,u,v);grid(node,m.glass,segments,12,map);loop(node,m.carbon,[[0,0],[1,0],[1,1],[0,1]],map,.008,detail);
  for(const side of [-1,1])tube(p.roof,paint,Array.from({length:17},(_,i)=>glass(front,side>0?1:0,i/16)),.020,detail*.6);
 }
 const roofSide=z=>z>rf?glass(true,1,(bf-z)/(bf-rf)):z<rr?glass(false,1,(z-br)/(rr-br)):roof((z-rr)/(rf-rr),1);
 for(const side of [-1,1]){const node=p['door'+(side>0?'Left':'Right')],map=(u,v,depth=0)=>{const z=lerp(br,bf,u),top=roofSide(z);return[side*(lerp(bw,top[0],v)+.012*Math.sin(v*Math.PI)-depth),lerp(base,top[1],v),z];},opening=rounded([[.13,.12],[.13,.87],[.90,.87],[.94,.12]],.10,3);
  skin(node,paint,[[0,0],[1,0],[1,1],[0,1]],[opening],map,detail);wall(node,m.carbon,opening,map,.012,detail);skin(node,m.glass,opening,[],(u,v)=>map(u,v,.009),detail);loop(node,m.carbon,opening,(u,v)=>map(u,v,.002),.004,detail);
  // Shoulder infill shares the canopy base and deck boundary, sealing daylight gaps.
  grid(node,paint,segments,5,(u,v)=>{const z=lerp(br,bf,u),x=side*lerp(bw,.52,v);return[x,lerp(base,S.top(side*.52,z),v),S.surfaceZ(x,z)];});
 }
 return{H,rw,rf,rr,base,bf,br};
}
export function buildFascias(p,a,d,S,m,paint,detail,type){
 for(const end of [-1,1]){const node=end>0?p.frontBumper:p.rearBumper,z=end*S.L,edge=S.sidePoint(z,1,1),corner=z-edge[2];
  const map=(q,v,depth=0)=>{const side=S.sidePoint(z,v,1),x=q*side[0],rise=S.top(x,z)-edge[1],y=side[1]+rise*smooth((v-.55)/.45),bulge=.025*Math.sin(v*Math.PI)*(1-q*q);return[x,y,z-corner*Math.abs(q)**2.6+end*(bulge-depth)];};
  const wide=type==='gt4_amg'?.66:type==='toyotagtone'?.24:.46;
  const holes=end>0?[rounded([[-wide,.18],[-wide*.93,.55],[wide*.93,.55],[wide,.18]],.16)]:[rounded([[-.66,.10],[-.64,.42],[.64,.42],[.66,.10]],.12)];
  if(end>0)for(const side of [-1,1])holes.push(rounded([[side*.69,.19],[side*.65,.52],[side*.86,.56],[side*.89,.20]],.16));
  skin(node,paint,[[-1,0],[1,0],[1,1],[-1,1]],holes,map,detail);
  for(const h of holes){wall(node,m.carbon,h,map,.075,detail);skin(node,m.dark,h,[],(q,v)=>map(q,v,.077),detail);loop(node,m.carbon,h,map,.003,detail);
   if(detail===1){const min=Math.min(...h.map(p=>p[0])),max=Math.max(...h.map(p=>p[0])),lo=Math.min(...h.map(p=>p[1])),hi=Math.max(...h.map(p=>p[1]));for(let q=min+.05;q<max-.04;q+=type==='gt4_amg'?.07:.11)tube(node,m.alloy,[map(q,lo+.045,.028),map(q,hi-.045,.028)],type==='gt4_amg'?.005:.0018,.25);}
  }
 }
}
