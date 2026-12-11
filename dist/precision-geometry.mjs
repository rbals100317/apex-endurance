import * as T from './three.module.js';
const cache=new Map();
// A physical bevel radius, not a stretched unit-cube bevel. Flat face normals
// stay flat and edge normals follow the rounded surface across face seams.
export function precisionBox(width,height,depth){
 const dims=[width,height,depth].map(Math.abs),radius=Math.min(.018,Math.min(...dims)*.18),key=dims.map(v=>v.toFixed(4)).join(':');if(cache.has(key))return cache.get(key);
 const p=[],n=[],uv=[],ix=[],half=dims.map(v=>v/2),coords=half.map(h=>[-h,-h+radius,h-radius,h]);
 for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){const axes=[0,1,2].filter(i=>i!==axis),offset=p.length/3;
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=new T.Vector3();v.setComponent(axis,sign*half[axis]);v.setComponent(axes[0],coords[axes[0]][i]);v.setComponent(axes[1],coords[axes[1]][j]);const core=v.clone();for(let k=0;k<3;k++)core.setComponent(k,T.MathUtils.clamp(v.getComponent(k),-half[k]+radius,half[k]-radius));const normal=v.clone().sub(core).normalize();v.copy(core).addScaledVector(normal,radius);p.push(...v.toArray());n.push(...normal.toArray());uv.push(i/3,j/3);}
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){const a=offset+j*4+i,b=a+1,c=a+4,d=c+1,va=new T.Vector3().fromArray(p,a*3),vb=new T.Vector3().fromArray(p,b*3),vc=new T.Vector3().fromArray(p,c*3),out=vb.sub(va).cross(vc.sub(va)).getComponent(axis)*sign;if(out>0)ix.push(a,b,c,b,d,c);else ix.push(a,c,b,b,c,d);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.userData.bevelRadius=radius;cache.set(key,g);return g;
}

