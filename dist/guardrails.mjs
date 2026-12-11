import {grainMap} from './surface-finish.mjs';
import * as T from './three.module.js';
import {clamp,mod} from './track.mjs';
const smooth=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10);},maps=new WeakMap();
function circuitMap(track){if(maps.has(track))return maps.get(track);const N=512,values=[];for(let i=0;i<N;i++){const s=i/N*track.length;let turn=0;for(const shift of [-24,-12,0,12,24]){const a=track.at(s+shift-12).tangent,b=track.at(s+shift+12).tangent;turn+=mod(Math.atan2(b.x,b.z)-Math.atan2(a.x,a.z)+Math.PI,2*Math.PI)-Math.PI;}values.push(turn/120);}maps.set(track,values);return values;}
export function cornerExposure(track,s,side){const a=circuitMap(track),t=mod(s,track.length)/track.length*a.length,i=Math.floor(t),turn=a[i]*(1-t+i)+a[(i+1)%a.length]*(t-i);return smooth((turn*side-.002)/.009);}
export function barrierStyle(track,s,side){if(side===track.pit.side&&track.pit.inMainSpan(s))return 'wall';if(cornerExposure(track,s,side)<.22)return 'wall';return Math.floor(mod(s,track.length)/180)%3===0?'tyres':'absorber';}
export function barrierOffset(track,s,side){
 const base=(track.widthAt?.(s)??track.width)/2+(track.features?.runoff??6)+cornerExposure(track,s,side)*(track.features?.cornerRunoff??12),pit=track.pit;
 if(side!==pit.side||!pit.inMainSpan(s))return base;
 const t=mod(s-pit.start,track.length)/pit.span,ramp=smooth(t/.31)*smooth((1-t)/.35),garage=13.5*smooth(t/.34)*smooth((1-t)/.38);
 const outside=pit.baseOffset+(pit.offset-pit.baseOffset)*ramp+pit.width/2+1.15+garage,d=Math.abs(base-outside),blend=Math.max(0,.7-d);return Math.max(base,outside)+blend*blend/2.8;
}
export function barrierFrame(track,s,side){const q=track.at(s),p=q.p.clone().addScaledVector(q.normal,side*barrierOffset(track,s,side));return {...q,p};}
function meshStrip(rows,material,name){const p=[],ix=[];for(const row of rows)for(const a of row)p.push(...a);const M=rows[0].length;for(let i=0;i<rows.length-1;i++)for(let j=0;j<M-1;j++){const k=i*M+j;ix.push(k,k+M,k+1,k+1,k+M,k+M+1);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();const uv=[];let distance=0;for(let i=0;i<rows.length;i++){if(i)distance+=new T.Vector3(...rows[i][0]).distanceTo(new T.Vector3(...rows[i-1][0]));for(const point of rows[i])uv.push(distance*.55,point[1]*.55);}geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const mesh=new T.Mesh(geo,material);mesh.name=name;mesh.receiveShadow=true;return mesh;}
function roundedBlock(){const g=new T.BoxGeometry(1,1,1,4,4,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i),c=v.clone().clampScalar(-.39,.39),n=v.clone().sub(c).normalize().multiplyScalar(.11);v.copy(c).add(n);p.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();return g;}
export function createGuardrails(track,ground=null){
 const root=new T.Group();root.name='Circuit containment, impact barriers and debris fencing';
 const concreteGrain=grainMap('concrete');concreteGrain.colorSpace=T.SRGBColorSpace;const concrete=new T.MeshStandardMaterial({name:'Weathered circuit concrete',color:0xc1c3bb,map:concreteGrain,bumpMap:concreteGrain,bumpScale:.008,roughness:.93,side:T.DoubleSide}),red=new T.MeshStandardMaterial({color:0x9a3731,roughness:.7}),white=new T.MeshStandardMaterial({color:0xd1d6cf,roughness:.72}),rubber=new T.MeshStandardMaterial({color:0x1b2023,roughness:.98}),steel=new T.MeshStandardMaterial({color:0x555f66,metalness:.65,roughness:.5}),strap=new T.MeshStandardMaterial({color:0x242b30,roughness:.9});
 const n=Math.ceil(track.length/2),step=track.length/n,max=n*2,dummy=new T.Object3D();
 const absorbers=new T.InstancedMesh(roundedBlock(),white,max),ribs=new T.InstancedMesh(new T.BoxGeometry(.018,.024,1.83),strap,max*3),straps=new T.InstancedMesh(new T.BoxGeometry(.025,1.14,.065),strap,max*2),joints=new T.InstancedMesh(new T.BoxGeometry(.02,1.08,.025),steel,max),posts=new T.InstancedMesh(new T.CylinderGeometry(.055,.075,1,8),steel,max+2),feet=new T.InstancedMesh(new T.BoxGeometry(.32,.08,.42),concrete,max),tyres=new T.InstancedMesh(new T.TorusGeometry(.28,.12,6,16),rubber,max*12),tyreFace=new T.InstancedMesh(new T.BoxGeometry(.045,.82,1.96),rubber,max),bolts=new T.InstancedMesh(new T.SphereGeometry(.028,6,4),steel,max*2);
 const counts={absorber:0,rib:0,strap:0,joint:0,post:0,foot:0,tyre:0,tyreFace:0,bolt:0},wire=[],runoff=[],runoffIndices=[];let safetyZones=0;
 function put(mesh,k,q,side,x,y,z,scale=[1,1,1],rotX=0){dummy.position.copy(q.p).addScaledVector(q.normal,side*x).addScaledVector(q.tangent,z);dummy.position.y+=y;dummy.rotation.set(rotX,Math.atan2(q.tangent.x,q.tangent.z)+(side===1?Math.PI:0),0,'YXZ');dummy.scale.set(...scale);dummy.updateMatrix();mesh.setMatrixAt(k,dummy.matrix);}
 for(const side of [-1,1]){
  const walls=[],fenceRows=[];
  for(let i=0;i<=n;i++){
   const s=i*step,q=barrierFrame(track,s,side),mode=barrierStyle(track,s,side),back=mode==='wall'?0:1.35;
   const pt=(x,y)=>q.p.clone().addScaledVector(q.normal,side*x).add(new T.Vector3(0,y,0)).toArray();
   const foot=q.p.clone().addScaledVector(q.normal,side*(back+.35)),base=(ground?.(foot.x,foot.z)??q.p.y-.65)-q.p.y-.04;
   walls.push([pt(back,base),pt(back,1.13),pt(back+.48,1.13),pt(back+.58,base)]);
   fenceRows.push([pt(back+.42,1.15),pt(back+.42,3.8),pt(back+.05,4.3)]);
   // Continuous paved/gravel shoulder gives the outer corner barriers real run-off space.
   const main=track.at(s),inner=main.p.clone().addScaledVector(main.normal,side*((main.width??track.width)/2+Math.min(2.2,track.features?.runoff??2.2))),outer=q.p.clone();inner.y-=.13;outer.y-=.13;runoff.push(inner.toArray(),outer.toArray());if(i<n){const k=runoff.length-2;runoffIndices.push(k,k+2,k+1,k+1,k+2,k+3);}
   if(i===n)continue;
   const center=barrierFrame(track,s+step/2,side),cmode=barrierStyle(track,s+step/2,side);
   if(cmode==='absorber'){
    put(absorbers,counts.absorber,center,side,.57,.58,0,[1.14,1.16,step+.02]);absorbers.setColorAt(counts.absorber++,new T.Color(Math.floor(s/12)%2?0x9a3731:0xd1d6cf));
    for(const h of [.30,.58,.86])put(ribs,counts.rib++,center,side,-.006,h,0,[1,1,step/2]);for(const z of [-.7,.7])put(straps,counts.strap++,center,side,-.015,.58,z);
    safetyZones++;
   }else if(cmode==='tyres'){
    for(const along of [-.5,.5])for(const row of [.35,1])for(let level=0;level<3;level++)put(tyres,counts.tyre++,center,side,row,.18+level*.32,along,[1,1,1],Math.PI/2);
    put(tyreFace,counts.tyreFace++,center,side,.015,.48,0,[1,1,step/1.96]);for(const z of [-.75,.75])put(bolts,counts.bolt++,center,side,-.02,.78,z);safetyZones++;
   }else{put(joints,counts.joint++,center,side,-.006,.55,-step/2);}
   if(i%2===0){const x=back+.42,h=3.8-base;put(posts,counts.post++,q,side,x,(3.8+base)/2,0,[1,h,1]);put(posts,counts.post++,q,side,x-.185,4.05,0,[1,Math.hypot(.37,.5),1]);dummy.rotateZ(Math.atan2(.37,.5));dummy.updateMatrix();posts.setMatrixAt(counts.post-1,dummy.matrix);put(feet,counts.foot++,q,side,x,base+.05,0);}
  }
  const wall=meshStrip(walls,concrete,'Circuit concrete retaining wall');wall.castShadow=true;root.add(wall);
  // Dense wire mesh is a shared alpha texture, avoiding millions of individual wire meshes.
  const pixels=new Uint8Array(64*64*4);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const o=(y*64+x)*4,on=(x+y)%32<2||mod(x-y,32)<2;pixels[o]=pixels[o+1]=pixels[o+2]=125;pixels[o+3]=on?210:0;}
  const map=new T.DataTexture(pixels,64,64);map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
  const fence=meshStrip(fenceRows,new T.MeshStandardMaterial({map,transparent:true,alphaTest:.35,depthWrite:false,side:T.DoubleSide,roughness:.6,metalness:.5}),'High debris catch fence'),uv=[];for(let i=0;i<=n;i++)for(const h of [0,2.65,3.15])uv.push(i*step*1.7,h*1.7);fence.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));fence.castShadow=false;root.add(fence);
  // Horizontal tension cables and inward-canted upper extensions follow the closed loop.
  for(const h of [1.2,2.1,3.05,3.8,4.3])for(let i=0;i<n;i++){const a=fenceRows[i],b=fenceRows[i+1],k=h>3.8?2:1;for(const row of [a,b]){const p=[...row[k]];p[1]+=h-(k===2?4.3:3.8);wire.push(...p);}}
 }
 const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(runoff.flat(),3));rg.setIndex(runoffIndices);rg.computeVertexNormals();const surface=new T.Mesh(rg,new T.MeshStandardMaterial({color:0x858477,roughness:.98,side:T.DoubleSide}));surface.name='Circuit run-off apron';surface.receiveShadow=true;root.add(surface);
 const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(wire,3));const cables=new T.LineSegments(wg,new T.LineBasicMaterial({color:0x697478,transparent:true,opacity:.6}));root.add(cables);
 for(const [mesh,key] of [[absorbers,'absorber'],[ribs,'rib'],[straps,'strap'],[joints,'joint'],[posts,'post'],[feet,'foot'],[tyres,'tyre'],[tyreFace,'tyreFace'],[bolts,'bolt']]){mesh.count=counts[key];mesh.castShadow=key!=='rib'&&key!=='bolt';mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);}
 root.userData={...counts,safetyZones,step,kind:'race-circuit'};return root;
}

