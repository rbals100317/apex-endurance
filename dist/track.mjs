import {vehicleSpecs} from './vehicle-types.mjs';
import {characteristics,profileValue} from './circuit-characteristics.mjs';
import {realPresets} from './real-circuits.mjs';
import {extraCircuits} from './new-circuits.mjs';
import {expandedCircuits} from './circuits-v8.mjs';
import {SampleIndex} from './sample-index.mjs';
import * as THREE from './three.module.js';
import {createPit} from './pit.mjs';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const mod=(v,n)=>((v%n)+n)%n;
export const presets={
 ...realPresets,
 ...extraCircuits,
 ...expandedCircuits,
 alpine:{name:'Alpine Valley',environment:'alpine',points:[[-420,180,12],[-420,-80,18],[-310,-230,38],[-100,-230,55],[20,-130,72],[170,-190,92],[320,-230,70],[420,-90,48],[330,20,30],[150,15,24],[130,160,18],[300,230,12],[70,290,8],[-200,260,8]]},
 speed:{name:'Velocity Ring',environment:'desert',points:[[-440,180,8],[-480,0,8],[-400,-200,10],[-180,-230,10],[160,-230,12],[400,-180,15],[470,0,15],[400,190,10],[150,230,8],[-180,230,8]]},
 coastal:{name:'Coastal Park',environment:'coast',points:[[-420,200,12],[-450,-60,14],[-340,-220,24],[-100,-230,30],[170,-230,40],[410,-180,48],[430,-50,30],[220,-40,20],[40,-10,12],[20,100,10],[210,150,12],[280,240,14],[-50,260,10]]}
};
export function preset(name){const p=presets[name]||presets.alpine;return {circuitKey:characteristics[name]?name:null,name:p.name,environment:p.environment,surface:p.surface||'asphalt',width:p.width||14,scale:1,points:p.points.map(([x,z,h])=>({x,z,h}))};}
export function sanitize(data){
 if(!data||!Array.isArray(data.points)||data.points.length<4||data.points.length>2048)throw Error('서킷에는 4~2048개의 지점이 필요해요.');
 const points=data.points.map(p=>{if(!p||![p.x,p.z,p.h].every(Number.isFinite)||Math.abs(p.x)>8000||Math.abs(p.z)>8000||p.h<0||p.h>800)throw Error('지점 좌표 또는 고도 범위가 올바르지 않아요.');return {x:p.x,z:p.z,h:p.h};});
 if(points.some((p,i)=>Math.hypot(p.x-points[(i+1)%points.length].x,p.z-points[(i+1)%points.length].z)<2))throw Error('지점 간 거리를 2 m 이상 띄워주세요.');
 return {circuitKey:characteristics[data.circuitKey]?data.circuitKey:null,name:String(data.name||'My Circuit').slice(0,40),surface:'asphalt',environment:['alpine','desert','coast'].includes(data.environment)?data.environment:'alpine',width:clamp(Number(data.width)||14,8,24),scale:clamp(Number(data.scale)||1,.5,2),points};
}
export function buildTrack(data){
 const pts=data.points.map(p=>new THREE.Vector3(p.x*data.scale,p.h,p.z*data.scale));
 const curve=new THREE.CatmullRomCurve3(pts,true,'centripetal');curve.arcLengthDivisions=Math.max(2400,pts.length*24);
 const N=Math.min(8192,Math.max(1200,Math.ceil(curve.getLength()/3))), vertices=curve.getSpacedPoints(N), samples=[];let length=0,maxGrade=0,minH=Infinity,maxH=-Infinity;
 for(let i=0;i<N;i++){
  const p=vertices[i], prev=vertices[(i-1+N)%N],next=vertices[(i+1)%N];
  if(i)length+=p.distanceTo(vertices[i-1]);
  const tangent=next.clone().sub(prev).normalize(),normal=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();
  const a=p.clone().sub(prev),b=next.clone().sub(p);const ah=Math.atan2(a.x,a.z),bh=Math.atan2(b.x,b.z);let d=mod(bh-ah+Math.PI,Math.PI*2)-Math.PI;
  const curvature=Math.abs(d)/Math.max(.1,(a.length()+b.length())/2);
  maxGrade=Math.max(maxGrade,Math.abs(tangent.y)/Math.max(.001,Math.hypot(tangent.x,tangent.z))*100);minH=Math.min(minH,p.y);maxH=Math.max(maxH,p.y);
  const verticalCurvature=2*(b.y/b.length()-a.y/a.length())/(a.length()+b.length());
  samples.push({p,tangent,normal,s:length,curvature,verticalCurvature});
 }
 length+=vertices[N-1].distanceTo(vertices[N]);
 const circuitKey=characteristics[data.circuitKey]?data.circuitKey:null,features=characteristics[circuitKey];
 for(const q of samples){q.width=features?profileValue(features.widths,q.s/length)*data.width/features.baseWidth:data.width;q.bank=features?profileValue(features.banks,q.s/length)*Math.PI/180:0;}
 const bounds=new THREE.Box3().setFromPoints(pts),center=bounds.getCenter(new THREE.Vector3());
 // Arc-length lookup avoids a full sample scan for every editor control point.
 const arc=curve.getLengths(),arcTotal=arc.at(-1),pointS=pts.map((_,i)=>{const u=i/pts.length*curve.arcLengthDivisions,j=Math.floor(u);return (arc[j]+(arc[j+1]-arc[j])*(u-j))*length/arcTotal;});
 function bracket(s){s=mod(s,length);let lo=0,hi=N-1;while(lo<hi){const m=(lo+hi+1)>>1;if(samples[m].s<=s)lo=m;else hi=m-1;}return lo;}
 function scalarAt(s,key){s=mod(s,length);const i=bracket(s),a=samples[i],b=samples[(i+1)%N],f=(s-a.s)/((i===N-1?length:b.s)-a.s);return a[key]+(b[key]-a[key])*f;}
 function at(s){s=mod(s,length);let lo=0,hi=N-1;while(lo<hi){const m=Math.ceil((lo+hi)/2);if(samples[m].s<=s)lo=m;else hi=m-1;}const a=samples[lo],b=samples[(lo+1)%N],f=(s-a.s)/((lo===N-1?length:b.s)-a.s);return {p:a.p.clone().lerp(b.p,f),tangent:a.tangent.clone().lerp(b.tangent,f).normalize(),normal:a.normal.clone().lerp(b.normal,f).normalize(),curvature:a.curvature+(b.curvature-a.curvature)*f,verticalCurvature:a.verticalCurvature+(b.verticalCurvature-a.verticalCurvature)*f,width:a.width+(b.width-a.width)*f,bank:a.bank+(b.bank-a.bank)*f,s};}
 const sampleIndex=new SampleIndex(samples);
 function nearest(x,z){const bi=sampleIndex.nearest(x,z);let best,bd=Infinity;for(const i of [mod(bi-1,N),bi]){const a=samples[i],b=samples[(i+1)%N],dx=b.p.x-a.p.x,dz=b.p.z-a.p.z,f=clamp(((x-a.p.x)*dx+(z-a.p.z)*dz)/(dx*dx+dz*dz||1),0,1),p=a.p.clone().lerp(b.p,f),d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;const ss=a.s+((i===N-1?length:b.s)-a.s)*f;best=at(ss);best.index=i;}}best.dist=Math.sqrt(bd);best.offset=(x-best.p.x)*best.normal.x+(z-best.p.z)*best.normal.z;best.p.y+=Math.sin(best.bank)*best.offset;return best;}
 let crosses=false;const ccw=(a,b,c)=>(c.z-a.z)*(b.x-a.x)>(b.z-a.z)*(c.x-a.x);
 const step=8;for(let i=0;i<N&&!crosses;i+=step){const a=samples[i].p,b=samples[(i+step)%N].p;for(let j=i+step*2;j<N;j+=step){if(i===0&&j>=N-step)continue;const c=samples[j].p,d=samples[(j+step)%N].p;if(ccw(a,c,d)!==ccw(b,c,d)&&ccw(a,b,c)!==ccw(a,b,d)){crosses=true;break;}}}
 const track={circuitKey,features,widthAt:s=>scalarAt(s,'width'),minWidth:Math.min(...samples.map(q=>q.width)),maxWidth:Math.max(...samples.map(q=>q.width)),curve,samples,length,bounds,center,maxGrade,minH,maxH,pointS,at,scalarAt,nearest,crosses,environment:data.environment,width:data.width,surface:'asphalt'};
 track.pit=createPit(track);track.surfaceAt=(x,z)=>{const main=nearest(x,z);if(main.dist<main.width/2-.6||!track.pit||!track.pit.contains(x,z))return main;const pit=track.pit.nearest(x,z);return pit.dist<track.pit.width/2+1.2&&pit.dist<main.dist?pit:main;};return track;
}
export const cars=vehicleSpecs;
// Scalar look-ahead avoids allocating 51 Vector3 objects per target calculation.
export function crestSpeed(track,s,spec){if(spec.downforce<.5)return spec.max;let target=spec.max;for(let d=0;d<=200;d+=12){const curvature=track.scalarAt(s+d,'verticalCurvature'),net=-curvature*(spec.aeroCoefficient?1.22:1)-(spec.aeroCoefficient??.00032)*(spec.downforce??1);if(net>0)target=Math.min(target,Math.sqrt(8.6/net+2*spec.brake*.65*d));}return target;}
export function cornerSpeed(track,s,spec,skill=1){let target=crestSpeed(track,s,spec);for(let d=0;d<=200;d+=12){const curvature=track.scalarAt(s+d,'curvature'),v=Math.sqrt(spec.grip/Math.max(curvature,.0001))*skill;target=Math.min(target,Math.sqrt(v*v+2*spec.brake*.72*d));}return target;}

