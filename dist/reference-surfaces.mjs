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
 const contour=a.contour?.map(row=>[row[0]*L,...row.slice(1)]);
 const sampleColumn=(z,col)=>sampled(contour.map(row=>[row[0],row[col]]),z);
 const width=memo(z=>W*(contour?sampleColumn(z,1):1-(a.waist??(proto?.16:gt?.07:.018))*Math.exp(-(((z-.04)/.88)**2))-(z>0?(gt?.16:proto?.09:.045):gt?.10:.025)*(Math.abs(z)/L)**6));
 const surfaceZ=(x,z)=>z-(a.noseRound??(gt?.17:.095))*(Math.abs(x)/width(z))**2.6*smooth((z/L-.64)/.36)+(gt?.13:.065)*(Math.abs(x)/width(z))**2.6*smooth((-z/L-.68)/.32);
 const archAt=(z,w,r)=>{const c=r+.045,dist=Math.abs(z-w),join=c*.92,end=c+.075,base=.185;if(dist<=join)return r+.01+Math.sqrt(Math.max(0,c*c-dist*dist));if(dist>=end)return base;const t=(dist-join)/(end-join),h=r+.01+Math.sqrt(c*c-join*join),slope=-join/Math.sqrt(c*c-join*join);return Math.max(base,(2*t**3-3*t*t+1)*h+(t**3-2*t*t+t)*(end-join)*slope+(-2*t**3+3*t*t)*base);};
 const tyreRoof=memo(z=>Math.max(.185,archAt(z,d.front,a.radii?.[0]??.36),archAt(z,d.rear,a.radii?.[1]??.36)));
 const opening=memo(z=>a.coveredRear?Math.max(.185,archAt(z,d.front,a.radii?.[0]??.36)):tyreRoof(z));
 const stations=[[-L,a.deck-.09],[-L+.35,a.deck],[a.roof[5],a.roof[3]-.045],[a.roof[4],a.roof[3]-.045],[d.front,a.nose+.13],[L-.23,a.nose],[L,a.nose-.025]];
 const center=memo(z=>contour?sampleColumn(z,2):sampled(stations,z)),shoulderAt=memo(z=>contour?sampleColumn(z,3):a.shoulder-(z>0?.21:.10)*(Math.abs(z)/L)**5);
 const top=(x,z)=>{const w=width(z),t=clamp(Math.abs(x)/(w*edge),0,1),c=center(z),arch=opening(z),shoulder=Math.max(shoulderAt(z),arch+.055),blend=smooth((t-.29)/.71);let y=lerp(c,shoulder,blend)+.018*Math.sin(t*Math.PI);
  if((proto||a.style==='gtp')&&z>a.roof[4])y-=(proto?.18:.08)*Math.exp(-(((t-.52)/.17)**2))*smooth((z-a.roof[4])/.38);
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
 const map=(u,v,depth=0)=>S.sidePoint(lerp(z0,z1,u),v,side,depth),intake=node.userData.partKey?.startsWith('panel')&&materials&&a.intake?.length,holes=intake?[rounded(a.intake,.16,detail===1?4:2)]:[];
 if(holes.length){skin(node,paint,[[0,0],[1,0],[1,1],[0,1]],holes,map,detail);for(const hole of holes){wall(node,materials.carbon,hole,map,.065,detail);skin(node,materials.dark,hole,[],(u,v)=>map(u,v,.069),detail);loop(node,materials.carbon,hole,map,.0035,detail);}}
 else grid(node,paint,N,M,map);
 // Inner lip returns to the wheel tub, closing the paper-thin fender edge.
 grid(node,paint,N,3,(u,v)=>{const z=lerp(z0,z1,u),p=S.sidePoint(z,0,side);return[p[0]-side*.04*v,p[1]+.012*v,p[2]];});
 if(materials)grid(node,materials.carbon,N,5,(u,v)=>{const z=lerp(z0,z1,u),p=S.sidePoint(z,0,side);return[p[0]-side*(.04+.12*v),p[1]+.012+.025*Math.sin(v*Math.PI),p[2]];});
 return deck;
}
export function buildCanopy(p,a,d,S,m,paint,detail){
 const [rw,rf,rr,base,bf,br]=a.roof,H=d.height-(a.scoop?.055:.008),bw=rw+.17,segments=detail===1?24:12;
 const crown=a.canopyRound??.045,roofEdge=H-crown-.035;
 const roof=(u,v)=>{const z=lerp(rr,rf,u),q=v*2-1,w=rw*(1-.055*Math.cos(u*Math.PI*2));return[q*w,roofEdge+crown*Math.sin(clamp(u,0,1)*Math.PI)+.035*(1-q*q),z];};
 const glass=(front,u,v)=>{const z0=front?bf:br,z1=front?rf:rr,q=u*2-1,t=clamp(v,0,1),curve=front?(a.glassCurve??.82):(a.rearCurve??.86),rise=Math.sin(Math.pow(t,curve)*Math.PI/2),width=lerp(bw,rw*.945,rise),wrap=(front?1:-1)*.13*(1-q*q)*(1-t);return[q*width,lerp(base,roofEdge,rise)+.035*(1-q*q)*t,lerp(z0,z1,v)+wrap];};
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
export function fasciaMap(S,end){const z=end*S.L,edge=S.sidePoint(z,1,1),corner=z-edge[2];return(q,v,depth=0)=>{const side=S.sidePoint(z,v,1),x=q*side[0],rise=S.top(x,z)-edge[1],y=side[1]+rise*smooth((v-.55)/.45),bulge=.025*Math.sin(v*Math.PI)*(1-q*q);return[x,y,z-corner*Math.abs(q)**2.6+end*(bulge-depth)];};}
function fasciaHoles(a,end){
 const k=a.face;
 if(end<0){
  if(a.style==='gt'){
   const lower=[[-.76,.04],[-.58,.36],[.58,.36],[.76,.04]],upper=k==='mustang'?[[-.91,.59],[-.91,.89],[.91,.89],[.91,.59]]:k==='911'?[[-.73,.51],[-.66,.69],[.66,.69],[.73,.51]]:k==='m4'?[[-.60,.46],[-.59,.63],[.59,.63],[.60,.46]]:[[-.82,.46],[-.77,.72],[.77,.72],[.82,.46]];
   return [lower,upper].map(p=>rounded(p,.10));
  }
  if(['groupc','gtp','longtail'].includes(a.style))return [rounded([[-.82,.07],[-.76,.66],[.76,.66],[.82,.07]],.08)];
  return [rounded([[-.84,.05],[-.77,.62],[-.40,.68],[0,.48],[.40,.68],[.77,.62],[.84,.05]],.10)];
 }
 const symmetric=shape=>[-1,1].map(s=>shape.map(([x,y])=>[s*x,y]));
 let h;
 if(k==='m4')h=[...symmetric([[.055,.13],[.29,.12],[.38,.84],[.29,.95],[.055,.93]]),...symmetric([[.58,.15],[.89,.17],[.86,.52],[.61,.51]])];
 else if(k==='mhybrid')h=symmetric([[.025,.17],[.54,.19],[.63,.70],[.51,.89],[.025,.83]]);
 else if(k==='amg')h=[[[-.66,.22],[-.61,.73],[-.37,.94],[.37,.94],[.61,.73],[.66,.22]],...symmetric([[.73,.12],[.91,.15],[.88,.39],[.71,.40]])];
 else if(k==='vantage')h=[[[-.83,.57],[-.57,.12],[.57,.12],[.83,.57],[.42,.85],[-.42,.85]]];
 else if(k==='r8')h=[[[-.60,.62],[-.43,.12],[.43,.12],[.60,.62],[.42,.81],[-.42,.81]],...symmetric([[.68,.12],[.91,.14],[.90,.58],[.66,.58]])];
 else if(k==='mustang')h=[[[-.62,.76],[-.56,.52],[.56,.52],[.62,.76]],[[-.56,.09],[-.48,.36],[.48,.36],[.56,.09]],...symmetric([[.70,.12],[.91,.12],[.90,.40],[.70,.38]])];
 else if(k==='huracan')h=[[[-.50,.09],[-.34,.45],[.34,.45],[.50,.09]],...symmetric([[.55,.13],[.91,.17],[.79,.65],[.46,.57]])];
 else if(k==='720')h=[[[-.77,.08],[-.70,.56],[.70,.56],[.77,.08]]];
 else if(['prototype','cadillac','499p','oreca','r18','919','919evo','gtone'].includes(k))h=symmetric([[.37,.10],[.87,.12],[.84,.71],[.50,.70]]);
 else if(k==='clr')h=[[[-.39,.55],[-.33,.86],[.33,.86],[.39,.55]],[[-.66,.09],[-.58,.34],[.58,.34],[.66,.09]]];
 else if(['787b','962','r92'].includes(k))h=[[[-.49,.08],[-.46,.42],[.46,.42],[.49,.08]],...symmetric([[.67,.08],[.92,.09],[.91,.37],[.67,.37]])];
 else if(k==='c9')h=[[[-.60,.08],[-.49,.59],[.49,.59],[.60,.08]]];
 else if(k==='xjr9')h=[[[-.66,.10],[-.62,.41],[.62,.41],[.66,.10]]];
 else h=[[[-.49,.12],[-.44,.62],[.44,.62],[.49,.12]],...symmetric([[.64,.14],[.90,.17],[.86,.57],[.62,.55]])];
 return h.map(points=>rounded(points,['huracan','m4','mustang','mhybrid'].includes(k)?.08:.18));
}
export function buildFascias(p,a,d,S,m,paint,detail,type){
 for(const end of [-1,1]){const node=end>0?p.frontBumper:p.rearBumper,map=fasciaMap(S,end),holes=fasciaHoles(a,end);
  skin(node,paint,[[-1,0],[1,0],[1,1],[-1,1]],holes,map,detail);
  for(const h of holes){wall(node,m.carbon,h,map,.075,detail);skin(node,m.dark,h,[],(q,v)=>map(q,v,.077),detail);loop(node,m.carbon,h,map,.003,detail);
   if(detail===1&&end>0){const min=Math.min(...h.map(p=>p[0])),max=Math.max(...h.map(p=>p[0])),lo=Math.min(...h.map(p=>p[1])),hi=Math.max(...h.map(p=>p[1]));if(a.face==='amg')for(let q=min+.06;q<max-.05;q+=.075)tube(node,m.alloy,[map(q,lo+.06,.028),map(q,hi-.12,.028)],.004,.25);else for(let v=lo+.08;v<hi-.05;v+=.13)tube(node,m.carbon,[map(min+.07,v,.042),map(max-.07,v,.042)],.003,.25);}
  }
 }
}
