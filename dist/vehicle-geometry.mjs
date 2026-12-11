import {loftGeometry,wingGeometry} from './renewal-loft.mjs';
import {precisionBox} from './precision-geometry.mjs';
import * as T from './three.module.js';
const grilleMetal=new T.MeshStandardMaterial({name:'Dark anodised intake mesh',color:0x454b4d,roughness:.52,metalness:.68,side:T.DoubleSide});
const cube=new T.BoxGeometry(1,1,1),ball=new T.SphereGeometry(1,24,14),ballMid=new T.SphereGeometry(1,14,8),ballFar=new T.SphereGeometry(1,8,6);
export function part(g,geometry,material,p=[0,0,0],s=[1,1,1],r=[0,0,0]){const m=new T.Mesh(geometry,material);m.position.set(...p);m.scale.set(...s);m.rotation.set(...r);m.castShadow=m.receiveShadow=true;g.add(m);return m;}
export function box(g,m,p,s,r){let owner=g;while(owner&&owner.userData.modelDetail===undefined)owner=owner.parent;const detailed=(owner?.userData.modelDetail??1)===1;return detailed&&Math.min(...s)>.016?part(g,precisionBox(...s),m,p,[1,1,1],r):part(g,cube,m,p,s,r);}
export function oval(g,m,p,s,r){let owner=g;while(owner&&owner.userData.modelDetail===undefined)owner=owner.parent;const detail=owner?.userData.modelDetail??1;return part(g,detail===1?ball:detail>=.5?ballMid:ballFar,m,p,s,r);}
export function surface(g,material,points,indices){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geo.setIndex(indices);geo.computeVertexNormals();const normals=geo.attributes.normal;let axis=[0,0,0];for(let i=0;i<normals.count;i++){axis[0]+=Math.abs(normals.getX(i));axis[1]+=Math.abs(normals.getY(i));axis[2]+=Math.abs(normals.getZ(i));}const drop=axis.indexOf(Math.max(...axis)),uvAxes=[0,1,2].filter(i=>i!==drop);geo.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(p=>[p[uvAxes[0]],p[uvAxes[1]]]),2));return part(g,geo,material);}
export function panel(g,m,p){
 // Project to the dominant plane so pentagonal/hexagonal lamp and duct panels
 // retain all corners; the old quad-only indices silently discarded vertices.
 if(p.length===4)return surface(g,m,p,[0,1,2,0,2,3]);
 const normal=new T.Vector3();for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];normal.x+=(a[1]-b[1])*(a[2]+b[2]);normal.y+=(a[2]-b[2])*(a[0]+b[0]);normal.z+=(a[0]-b[0])*(a[1]+b[1]);}
 const n=[Math.abs(normal.x),Math.abs(normal.y),Math.abs(normal.z)],drop=n.indexOf(Math.max(...n)),axes=[0,1,2].filter(i=>i!==drop),outline=p.map(a=>new T.Vector2(a[axes[0]],a[axes[1]]));
 return surface(g,m,p,T.ShapeUtils.triangulateShape(outline,[]).flat());
}
export function tube(g,m,points,r=.02,detail=1){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return part(g,new T.TubeGeometry(curve,Math.max(8,Math.floor(points.length*5*detail)),r,detail<1?5:8,false),m);}
export function loft(sections,steps=24,divisions=3,options={}){return loftGeometry(sections,steps,divisions,options);}
export function wing(g,m,options={}){return part(g,wingGeometry(options),m);}
// Merge only static direct children; detached groups, wheel pivots and the cockpit stay separate.
export function bake(group){group.updateMatrix();const buckets=new Map();for(const child of [...group.children]){if(!child.isMesh||child.userData.unbatched)continue;let b=buckets.get(child.material);if(!b)buckets.set(child.material,b={p:[],n:[],uv:[],sources:[]});child.updateMatrix();const geo=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();geo.applyMatrix4(child.matrix);for(const v of geo.attributes.position.array)b.p.push(v);for(const v of geo.attributes.normal.array)b.n.push(v);if(geo.attributes.uv)for(const v of geo.attributes.uv.array)b.uv.push(v);else for(let i=0;i<geo.attributes.position.count*2;i++)b.uv.push(0);b.sources.push(child);geo.dispose();}for(const [mat,b] of buckets){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));b.sources.forEach(c=>group.remove(c));part(group,geo,mat);}return group;}
// True wheel openings: the lower edge follows tyre clearance rather than intersecting the tyres.
export function quarterPanels(g,m,side,{front,rear,length,width,height,waist:waistDepth=0,detail=1}){
 const p=[],ix=[],N=detail===1?112:40,rows=6;
 for(let i=0;i<=N;i++){const z=-length/2+length*i/N,ends=Math.pow(Math.abs(z)/(length/2),6),arch=Math.max(...[front,rear].map(w=>Math.exp(-(((z-w)/.57)**2)))),waist=(1-arch)*.045,x=side*(width-.18*ends-waist),bottom=Math.max(.235,...[front,rear].map(w=>Math.abs(z-w)<.455?.4+Math.sqrt(.455**2-(z-w)**2):.235)),top=Math.max(bottom+.055,height-.24*ends+arch*.045-(1-arch)*waistDepth),inner=side*.59,h=top-bottom;
 for(const q of [[x-side*.045,bottom,z],[x,bottom+h*.42,z],[x-side*.014,top-h*.18,z],[x-side*.07,top-.015,z],[x-side*.16,top+.012,z],[inner,top-.07,z]])p.push(q);
 if(i<N)for(let k=0;k<rows-1;k++){const a=i*rows+k;ix.push(a,a+rows,a+1,a+1,a+rows,a+rows+1);}}
 const o=surface(g,m,p,ix);o.material.side=T.DoubleSide;return o;
}
export function curvedGlass(g,m,bottomLeft,bottomRight,topRight,topLeft,bulge=.04){const p=[],ix=[],N=16;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const u=i/N,v=j/N,a=new T.Vector3(...bottomLeft).lerp(new T.Vector3(...bottomRight),u),b=new T.Vector3(...topLeft).lerp(new T.Vector3(...topRight),u),q=a.lerp(b,v);q.z+=Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*bulge;p.push(q.toArray());if(j<N&&i<N){const n=j*(N+1)+i;ix.push(n,n+1,n+N+1,n+1,n+N+2,n+N+1);}}return surface(g,m,p,ix);}
export function grille(g,m,p,size,detail=1){box(g,m,p,size);honeycomb(g,grilleMetal,p,size,detail);}
// Recessed honeycomb replaces chrome toaster-like bars in generic cooling mouths.
export function honeycomb(group,material,center,size,detail){
 if(detail!==1)return;const p=[],ix=[],r=Math.min(.029,size[1]/5),stepX=r*1.74,stepY=r*1.5;
 for(let row=0,y=-size[1]/2+r;y<size[1]/2-r*.75;y+=stepY,row++)for(let x=-size[0]/2+r+(row%2)*stepX/2;x<size[0]/2-r;x+=stepX){const start=p.length;for(let i=0;i<6;i++){const a=i*Math.PI/3;for(const radius of [r,r*.76])p.push([center[0]+x+Math.sin(a)*radius,center[1]+y+Math.cos(a)*radius,center[2]+size[2]/2+.002]);}for(let i=0;i<6;i++){const a=start+i*2,b=start+(i+1)%6*2;ix.push(a,b,a+1,a+1,b,b+1);}}
 if(p.length)surface(group,material,p,ix);
}

