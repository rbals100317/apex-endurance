import * as T from './three.module.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mod=(v,n)=>((v%n)+n)%n;
const smooth=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10);};
export function createPit(track,maxSpan=230){
 // Keep the service area alongside start/finish. Search only a short local
 // window for gentler geometry; never relocate the pit elsewhere on the lap.
 const span=Math.min(maxSpan,track.length*.44),roadWidth=track.widthAt?.(0)??track.width,width=Math.min(6.4,roadWidth*.8),baseOffset=roadWidth/2-width/2,offset=roadWidth/2+width/2+2.5;
 let area=0;for(let i=0;i<track.samples.length;i++){const a=track.samples[i].p,b=track.samples[(i+1)%track.samples.length].p;area+=a.x*b.z-b.x*a.z;}
 const side=area>=0?-1:1;let start=-span*.49,best=Infinity;
 for(let k=0;k<=24;k++){const center=(k/24-.5)*span*.16,candidate=center-span*.49;let score=0;
  for(let i=0;i<=12;i++){const q=track.at(candidate+span*i/12);score+=q.curvature*q.curvature*1e4+Math.abs(q.tangent.y)*.45;if(i>2&&i<10){const candidatePoint=q.p.clone().addScaledVector(q.normal,side*offset),near=track.nearest(candidatePoint.x,candidatePoint.z),arcDistance=Math.min(mod(near.s-q.s,track.length),mod(q.s-near.s,track.length));if(arcDistance>35&&near.dist<track.width/2+width/2+3)score+=100;}}
  score+=Math.abs(center)/span*.3;
  if(score<best){best=score;start=candidate;}
 }
 const N=Math.max(180,Math.ceil(span)),points=[];
 for(let i=0;i<=N;i++){const t=i/N,s=start+span*t,q=track.at(s),ramp=smooth(t/.31)*smooth((1-t)/.35),lateral=side*(baseOffset+(offset-baseOffset)*ramp);points.push({p:q.p.clone().addScaledVector(q.normal,lateral),s,t,lateral});}
 let length=0;for(let i=0;i<=N;i++){if(i)length+=points[i].p.distanceTo(points[i-1].p);points[i].distance=length;const prev=points[Math.max(0,i-1)],next=points[Math.min(N,i+1)];points[i].tangent=i===0||i===N?track.at(points[i].s).tangent:next.p.clone().sub(prev.p).normalize();points[i].normal=new T.Vector3(-points[i].tangent.z,0,points[i].tangent.x).normalize();}
 if(length>245&&maxSpan>25)return createPit(track,maxSpan*.9);
 function atDistance(distance){distance=clamp(distance,0,length);let lo=0,hi=N-1;while(lo<hi){const m=Math.ceil((lo+hi)/2);if(points[m].distance<=distance)lo=m;else hi=m-1;}const a=points[lo],b=points[lo+1],f=clamp((distance-a.distance)/(b.distance-a.distance||1),0,1);return {p:a.p.clone().lerp(b.p,f),tangent:a.tangent.clone().lerp(b.tangent,f).normalize(),normal:a.normal.clone().lerp(b.normal,f).normalize(),s:mod(a.s+(b.s-a.s)*f,track.length),unwrappedS:a.s+(b.s-a.s)*f,t:a.t+(b.t-a.t)*f,distance,pit:true};}
 const bounds=new T.Box3().setFromPoints(points.map(q=>q.p)).expandByScalar(width/2+1.2);
 const contains=(x,z)=>x>=bounds.min.x&&x<=bounds.max.x&&z>=bounds.min.z&&z<=bounds.max.z;
 function nearest(x,z){let distance=0,dist=Infinity;for(let i=0;i<N;i++){const a=points[i],b=points[i+1],dx=b.p.x-a.p.x,dz=b.p.z-a.p.z,f=clamp(((x-a.p.x)*dx+(z-a.p.z)*dz)/(dx*dx+dz*dz||1),0,1),d=(a.p.x+dx*f-x)**2+(a.p.z+dz*f-z)**2;if(d<dist){dist=d;distance=a.distance+(b.distance-a.distance)*f;}}const best=atDistance(distance);best.dist=Math.sqrt(dist);best.offset=(x-best.p.x)*best.normal.x+(z-best.p.z)*best.normal.z;return best;}
 const box=points[Math.round(N*.49)],entry=mod(start,track.length),exit=mod(start+span,track.length),dividerStart=points[Math.ceil(N*.34)].distance,dividerEnd=points[Math.floor(N*.62)].distance;
 const relative=s=>{const d=mod(s-start,track.length);return d>track.length-1e-6?0:d;};const inMainSpan=s=>relative(s)<=span+1e-6;
 const half=Math.max(0,Math.floor(Math.min(box.distance-dividerStart-4,dividerEnd-box.distance-4)/6.6)),bays=Array.from({length:half*2+1},(_,i)=>box.distance+(i-half)*6.6),playerBay=half;
 return {bays,playerBay,points,start,span,side,width,baseOffset,offset,length,entry,exit,boxDistance:box.distance,box:atDistance(box.distance),dividerStart,dividerEnd,atDistance,nearest,contains,inMainSpan,
  // The curb is absent only where the branch crosses the road edge.
  mouthAt:s=>{const t=relative(s)/span;return t<.31||(t>.65&&t<=1+1e-8);},
  entryLane:side*baseOffset,exitLane:side*baseOffset};
}

