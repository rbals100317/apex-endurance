import * as T from './three.module.js';

// Static batches are non-indexed. computeVertexNormals() on them flattens every
// triangle, including an undamaged car on its first simulation frame. Weld only
// vertices that shared both position and shading normal before deformation;
// this preserves intentional panel creases while smoothing damaged curves.
export function updateDeformedNormals(record,restored=false){
 const {mesh,base,baseNormal}=record,geo=mesh.geometry;
 if(restored){geo.setAttribute('normal',baseNormal);return;}
 if(!record.normalGroups){
  const groups=new Int32Array(baseNormal.count),lookup=new Map();let count=0;
  for(let i=0;i<groups.length;i++){const key=[base[i*3],base[i*3+1],base[i*3+2],baseNormal.getX(i),baseNormal.getY(i),baseNormal.getZ(i)].map(v=>Math.round(v*1e5)).join(',');if(!lookup.has(key))lookup.set(key,count++);groups[i]=lookup.get(key);}
  record.normalGroups=groups;record.normalSums=new Float32Array(count*3);record.damageNormal=new T.BufferAttribute(new Float32Array(baseNormal.array.length),3);
 }
 const groups=record.normalGroups,sums=record.normalSums,normal=record.damageNormal,positions=geo.attributes.position.array,index=geo.index?.array;sums.fill(0);
 for(let i=0,n=index?.length??groups.length;i<n;i+=3){const a=index?index[i]:i,b=index?index[i+1]:i+1,c=index?index[i+2]:i+2,ai=a*3,bi=b*3,ci=c*3;
  const ux=positions[bi]-positions[ai],uy=positions[bi+1]-positions[ai+1],uz=positions[bi+2]-positions[ai+2],vx=positions[ci]-positions[ai],vy=positions[ci+1]-positions[ai+1],vz=positions[ci+2]-positions[ai+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  for(const vertex of [a,b,c]){const j=groups[vertex]*3;sums[j]+=nx;sums[j+1]+=ny;sums[j+2]+=nz;}
 }
 for(let i=0;i<groups.length;i++){const j=groups[i]*3,x=sums[j],y=sums[j+1],z=sums[j+2],length=Math.hypot(x,y,z);if(length>1e-9)normal.setXYZ(i,x/length,y/length,z/length);else normal.setXYZ(i,baseNormal.getX(i),baseNormal.getY(i),baseNormal.getZ(i));}
 normal.needsUpdate=true;geo.setAttribute('normal',normal);
}

