import * as T from './three.module.js';
import {part,box,panel,tube,surface,loft} from './vehicle-geometry.mjs';
// Continuous shared-vertex bonnet skin with real omitted vent cells. The return,
// cavity walls, recessed floor and slats belong to the removable bonnet assembly.
export function ventedHood(group,{paint,carbon,black},rows,vents,detail=1,pointFn=null){
 const steps=detail===1?10:detail===.5?5:3,xs=new Set([-1,1]),zs=new Set(rows.map(r=>r[0]));
 for(let i=0;i<=steps*2;i++)xs.add(-1+i/steps);
 for(let i=0;i<rows.length-1;i++)for(let j=1;j<=steps;j++)zs.add(rows[i][0]+(rows[i+1][0]-rows[i][0])*j/steps);
 for(const v of vents){xs.add(v.u1);xs.add(v.u2);zs.add(v.z1);zs.add(v.z2);}
 const us=[...xs].sort((a,b)=>a-b),zz=[...zs].sort((a,b)=>a-b);
 function point(u,z,lower=0){if(pointFn){const p=pointFn(u,z);p[1]-=lower;return p;}let i=0;while(i<rows.length-2&&rows[i+1][0]<z)i++;const a=rows[i],b=rows[i+1],t=(z-a[0])/(b[0]-a[0]),w=a[1]+(b[1]-a[1])*t,y=a[2]+(b[2]-a[2])*t;const center=(a[3]??a[2]+.026)+((b[3]??b[2]+.026)-(a[3]??a[2]+.026))*t;return [u*w,y+(center-y)*(1-u*u)-lower,z];}
 const vertices=[],ix=[];for(const z of zz)for(const u of us)vertices.push(point(u,z));
 for(let j=0;j<zz.length-1;j++)for(let i=0;i<us.length-1;i++){
  const u=(us[i]+us[i+1])/2,z=(zz[j]+zz[j+1])/2;if(vents.some(v=>u>v.u1&&u<v.u2&&z>v.z1&&z<v.z2))continue;
  const a=j*us.length+i;ix.push(a,a+us.length,a+1,a+1,a+us.length,a+us.length+1);
 }
 const skin=surface(group,paint,vertices,ix);skin.userData.ventedHood=true;
 // Rolled outer rim gives the sheet a visible edge from low and exploded views.
 const rim=[...us.map(u=>point(u,zz[0])),...zz.slice(1).map(z=>point(1,z)),...us.slice(0,-1).reverse().map(u=>point(u,zz.at(-1))),...zz.slice(1,-1).reverse().map(z=>point(-1,z))];
 for(let i=0;i<rim.length;i++){const a=rim[i],b=rim[(i+1)%rim.length];panel(group,paint,[a,b,[b[0],b[1]-.03,b[2]],[a[0],a[1]-.03,a[2]]]);}
 for(const v of vents){const depth=.065,edge=[point(v.u1,v.z1),point(v.u2,v.z1),point(v.u2,v.z2),point(v.u1,v.z2)],floor=edge.map(p=>[p[0],p[1]-depth,p[2]]);const cavity=panel(group,black,floor);cavity.userData.ventDepth=depth;
  for(let i=0;i<4;i++)panel(group,carbon,[edge[i],edge[(i+1)%4],floor[(i+1)%4],floor[i]]);
  tube(group,carbon,[...edge,edge[0]],.005,detail);
  for(let k=1;k<=(detail===1?6:3);k++){const z=v.z1+(v.z2-v.z1)*k/(detail===1?7:4),a=point(v.u1+.02,z,.029),b=point(v.u2-.02,z,.029);box(group,carbon,[(a[0]+b[0])/2,(a[1]+b[1])/2,z],[Math.abs(b[0]-a[0]),.012,.023],[-.15,0,0]);}
 }
 return skin;
}
export function intakeDuct(group,{carbon,black},bounds,detail=1){
 const [x1,x2,y1,y2,z,depth]=bounds,front=[[x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z]],cx=(x1+x2)/2,cy=(y1+y2)/2,rear=front.map(([x,y])=>[cx+(x-cx)*.76,cy+(y-cy)*.78,z-depth]);
 for(let i=0;i<4;i++)panel(group,carbon,[front[i],front[(i+1)%4],rear[(i+1)%4],rear[i]]);const floor=panel(group,black,rear);floor.userData.intakeDepth=depth;tube(group,carbon,[...front,front[0]],.009,detail);return floor;
}
export function aeroStrut(group,material,a,b,detail=1){
 const av=new T.Vector3(...a),bv=new T.Vector3(...b),direction=bv.clone().sub(av),length=direction.length(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),direction.normalize()),matrix=new T.Matrix4().compose(av,q,new T.Vector3(1,1,1));
 const geometry=loft([[0,.008,0,.005],[length*.12,.023,0,.006],[length*.88,.019,0,.006],[length,.008,0,.005]],detail===1?16:8,2);geometry.applyMatrix4(matrix);return part(group,geometry,material);
}
export function curvedBodyPatch(group,paint,points,side,detail=1){
 const n=detail===1?16:detail===.5?8:4,vertices=[],ix=[],[a,b,c,d]=points.map(p=>new T.Vector3(...p));
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/n,q=a.clone().lerp(b,u).lerp(d.clone().lerp(c,u),v);q.x+=side*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*.035;q.y+=Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*.018;vertices.push(q.toArray());if(i<n&&j<n){const k=j*(n+1)+i;ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);}}
 const mesh=surface(group,paint,vertices,ix);mesh.userData.curvedBodyPatch=true;return mesh;
}

