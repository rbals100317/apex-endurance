import * as T from './three.module.js';

// Shared surface kernel for open-wheel noses, sidepods, splitters and aerofoils.
// Local cubic tangents are limited to avoid bulges between tightly spaced stations.
function valueAt(rows,i,t,k){const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)];
 if(k===0)return a[0]+(b[0]-a[0])*t;
 const h=Math.max(.0001,b[0]-a[0]),d=(b[k]-a[k])/h;
 let m0=(b[k]-p[k])/Math.max(.0001,b[0]-p[0]),m1=(q[k]-a[k])/Math.max(.0001,q[0]-a[0]);
 if(Math.abs(d)<1e-8)m0=m1=0;else{if(m0*d<0)m0=0;if(m1*d<0)m1=0;const limit=3*Math.abs(d);m0=Math.sign(m0)*Math.min(Math.abs(m0),limit);m1=Math.sign(m1)*Math.min(Math.abs(m1),limit);}
 return (2*t**3-3*t*t+1)*a[k]+(t**3-2*t*t+t)*h*m0+(-2*t**3+3*t*t)*b[k]+(t**3-t*t)*h*m1;
}
function geometry(points,uv,indices){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;}
export function loftGeometry(sections,steps=24,divisions=3,{capStart=true,capEnd=true}={}){
 const rows=[];for(let i=0;i<sections.length-1;i++)for(let j=0;j<divisions;j++){const t=j/divisions;rows.push(sections[i].map((_,k)=>valueAt(sections,i,t,k)));}rows.push(sections.at(-1));
 const p=[],uv=[],ix=[],stride=steps+1,total=rows.at(-1)[0]-rows[0][0];
 for(const [z,w,y,h] of rows)for(let i=0;i<=steps;i++){const a=i/steps*Math.PI*2;p.push(Math.cos(a)*w,y+Math.sin(a)*h,z);uv.push(i/steps,(z-rows[0][0])/Math.max(.001,total));}
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<steps;i++){const a=j*stride+i;ix.push(a,a+1,a+stride,a+1,a+stride+1,a+stride);}
 // Duplicate cap rims so flat cut faces never pull the shell normals inward.
 for(const [row,enabled] of [[0,capStart],[rows.length-1,capEnd]])if(enabled){const [z,w,y,h]=rows[row],center=p.length/3;p.push(0,y,z);uv.push(.5,.5);const rim=p.length/3;
  for(let i=0;i<=steps;i++){const a=i/steps*Math.PI*2;p.push(Math.cos(a)*w,y+Math.sin(a)*h,z);uv.push(.5+Math.cos(a)*.5,.5+Math.sin(a)*.5);if(i<steps)row?ix.push(center,rim+i,rim+i+1):ix.push(center,rim+i+1,rim+i);}}
 const g=geometry(p,uv,ix),n=g.attributes.normal;
 // Weld only longitudinal seam normals, retaining intentionally hard cap edges.
 for(let j=0;j<rows.length;j++){const a=j*stride,b=a+steps,v=new T.Vector3().fromBufferAttribute(n,a).add(new T.Vector3().fromBufferAttribute(n,b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z);}return g;
}
export function wingGeometry({span=2,chord=.4,y=.3,z=2,angle=.08,sweep=.04,detail=1}={}){
 const N=detail===1?24:12,S=detail===1?14:7,p=[],uv=[],ix=[];
 for(let j=0;j<=S;j++){const v=j/S*2-1,tip=v*v,taper=1-.08*tip;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,u=(1-Math.cos(a))/2;
  const thickness=.075*chord*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1036*u**4)*5;
  const camber=.035*chord*Math.sin(u*Math.PI);p.push(v*span/2,y+Math.sign(Math.sin(a))*thickness+camber+u*angle+tip*.035,z+chord*taper*(.5-u)-sweep*tip);uv.push(u,j/S);
  if(j<S&&i<N){const a=j*(N+1)+i;ix.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1);}}}
 return geometry(p,uv,ix);
}

