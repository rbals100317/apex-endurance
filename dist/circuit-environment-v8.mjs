import * as T from './three.module.js';
import {barrierOffset,cornerExposure} from './guardrails.mjs';

const styles={
 fuji:{light:0x7b8d61,dark:0x455d42,trees:1.25,mountains:.35,accent:0xca3c32},
 laguna:{light:0xc7b88c,dark:0x998968,trees:.24,mountains:.23,accent:0x296e9b},
 portimao:{light:0xb3a77b,dark:0x877e55,trees:.38,mountains:.2,accent:0xd44535},
 bathurst:{light:0xa1a278,dark:0x64704c,trees:.7,mountains:.2,accent:0xdaa93d},
 roadamerica:{light:0x7c9763,dark:0x405b37,trees:1.4,mountains:.06,accent:0x278267},
 imola:{light:0x8e9c68,dark:0x526847,trees:1.0,mountains:.15,accent:0xc74331},
 lemans:{light:0x90a16f,dark:0x587047,trees:1.05,mountains:.04,accent:0x367db4},
 spa:{light:0x8a9a65,dark:0x465d3d,trees:1.5,mountains:.25,accent:0xc64c36},
 redbull:{light:0x9eac74,dark:0x5a7145,trees:.65,mountains:1.05,accent:0xce3e32},
 yas:{light:0xb7a589,dark:0x93836e,trees:.25,mountains:.04,accent:0x31b8bd},
 singapore:{light:0x7f8c71,dark:0x556151,trees:.25,mountains:.02,accent:0x4b83ae},
 monza:{light:0x8d9e6d,dark:0x506342,trees:1.3,mountains:.06,accent:0xc63732},
 silverstone:{light:0x96a471,dark:0x60714a,trees:.5,mountains:.03,accent:0x34789a},
 nordschleife:{light:0x839660,dark:0x3f5735,trees:1.6,mountains:.3,accent:0xbb4035}
};
export function landscapeStyle(track){return styles[track.circuitKey]||{light:0x829465,dark:0x4c6243,trees:1,mountains:.5,accent:0xb73432};}
const material=(color)=>new T.MeshStandardMaterial({color,roughness:.85});
function grainTexture(){const n=128,p=new Uint8Array(n*n*4);let seed=921;for(let i=0;i<n*n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=150+(seed%80);p.set([v,v*.94,v*.79,255],i*4);}const map=new T.DataTexture(p,n,n);map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;return map;}
function label(text,color='#f2f0dd',background='#17292c'){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=192;const c=canvas.getContext('2d');
 if(background){c.fillStyle=background;c.fillRect(0,0,1024,192);}c.fillStyle=color;c.font='bold 88px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,512,101,980);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map,side:T.DoubleSide,transparent:!background,alphaTest:.1,roughness:.9});
}

// Higher-resolution ground along the circuit fills gaps in the distant terrain
// grid, especially around the Corkscrew, Raidillon and mountain hairpins.
export function circuitGroundBand(world,extent){
 const {track,root}=world,p=[],colors=[],ix=[],style=landscapeStyle(track),dark=new T.Color(style.dark),light=new T.Color(style.light),steps=[0,3,8,16,28,45,65,90,extent];
 for(const side of [-1,1]){
  const begin=p.length/3,rows=Math.ceil(track.length/7),cols=steps.length;
  for(let i=0;i<=rows;i++){
   const q=track.at(i/rows*track.length);
   for(const step of steps){const off=side*(q.width/2+2+step),v=q.p.clone().addScaledVector(q.normal,off),y=world.ground(v.x,v.z);p.push(v.x,y+.02,v.z);const c=dark.clone().lerp(light,.5+.13*Math.sin(v.x*.024)*Math.cos(v.z*.021));colors.push(c.r,c.g,c.b);}
  }
  for(let i=0;i<rows;i++)for(let j=0;j<cols-1;j++){const k=begin+i*cols+j;ix.push(k,k+cols,k+1,k+1,k+cols,k+cols+1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));mesh.name='Conforming trackside terrain';mesh.receiveShadow=true;root.add(mesh);return mesh;
}

export function addCircuitEnvironment(world){
 const {track,root}=world,key=track.circuitKey,style=landscapeStyle(track),group=new T.Group();group.name='Edition 8 circuit facilities';root.add(group);
 const cube=new T.BoxGeometry(1,1,1),steel=material(0x596165),concrete=material(0xb4b4a4),dark=material(0x293235),white=material(0xe0e1d4),accent=material(style.accent),glass=new T.MeshStandardMaterial({color:0x526d78,roughness:.32,metalness:.25});
 const box=(g,m,x,y,z,w,h,d)=>{const mesh=new T.Mesh(cube,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;};
 const placements=[];
 function place(s,side,extra=20,radius=14){
  const q=track.at(s),p=q.p.clone().addScaledVector(q.normal,side*(barrierOffset(track,s,side)+extra));
  const n=track.surfaceAt(p.x,p.z);if(n.pit||n.dist<n.width/2+radius)return null;
  const g=new T.Group();g.position.set(p.x,world.ground(p.x,p.z),p.z);g.rotation.y=Math.atan2(q.tangent.x,q.tangent.z)+(side<0?Math.PI:0);group.add(g);placements.push({x:p.x,z:p.z,clearance:n.dist-n.width/2,radius});return g;
 }
 // Gravel remains outside the white lines and never covers a pit entrance.
 const gp=[],guv=[],gi=[];
 for(const side of [-1,1])for(let s=0;s<track.length;s+=7){
  if(cornerExposure(track,s,side)<.18||track.pit.inMainSpan(s))continue;
  const row=[];let safe=true;
  for(const ds of [0,7]){const q=track.at(s+ds);for(const off of [q.width/2+3,Math.max(q.width/2+3.2,barrierOffset(track,s+ds,side)-.6)]){const v=q.p.clone().addScaledVector(q.normal,side*off),n=track.surfaceAt(v.x,v.z);if(n.pit||n.dist<n.width/2+1)safe=false;row.push([v.x,q.p.y+Math.sin(q.bank)*side*off-.08,v.z,off*.6,(s+ds)*.6]);}}
  if(!safe)continue;const k=gp.length/3;for(const v of row){gp.push(...v.slice(0,3));guv.push(...v.slice(3));}gi.push(k,k+2,k+1,k+1,k+2,k+3);
 }
 const gravelGeo=new T.BufferGeometry();gravelGeo.setAttribute('position',new T.Float32BufferAttribute(gp,3));gravelGeo.setAttribute('uv',new T.Float32BufferAttribute(guv,2));gravelGeo.setIndex(gi);gravelGeo.computeVertexNormals();const grain=grainTexture(),gravel=new T.Mesh(gravelGeo,new T.MeshStandardMaterial({color:key==='laguna'?0xc5b28c:0xc8b997,map:grain,bumpMap:grain,bumpScale:.025,roughness:1,side:T.DoubleSide}));gravel.name='Corner gravel beds';gravel.receiveShadow=true;group.add(gravel);
 // Corner names help orientation without adding HUD panels.
 const corners=(track.features?.corners||[]).filter((c,i,a)=>i===0||c.t-a[i-1].t>.035);
 for(const c of corners){const s=c.t*track.length-85,q=track.at(s),ahead=track.at(s+45),turn=q.tangent.z*ahead.tangent.x-q.tangent.x*ahead.tangent.z,side=turn>0?1:-1,g=place(s,side,4,2);if(!g)continue;
  for(const x of [-2.2,2.2])box(g,steel,x,1.3,0,.12,2.6,.12);
  const sign=new T.Mesh(new T.PlaneGeometry(6.8,1.28),label(c.number+'  '+c.name.toUpperCase()));sign.position.y=2.5;sign.rotation.y=side>0?Math.PI:0;g.add(sign);
 }
 // Covered seating, walkways, marshal huts and paddock service buildings.
 const spectator=[],dummy=new T.Object3D();
 for(const [index,f] of [.08,.31,.61,.88].entries()){
  const side=index%2?1:-1,g=place(f*track.length,side,32,24);if(!g)continue;
  for(let row=0;row<8;row++){box(g,row%2?concrete:dark,row*1.15,1+row*.58,0,1.2,.4,42);for(let col=0;col<32;col++){if((col+row+index)%7===0)continue;spectator.push({g,p:new T.Vector3(row*1.15,1.75+row*.58,(col-15.5)*1.2),tone:(row*31+col*17+index*61)%360});}}
  for(const z of [-20,-7,7,20]){box(g,steel,9,4.5,z,.25,9,.25);box(g,steel,-1,3.8,z,.18,7.6,.18);}const roof=box(g,white,4,8.5,0,13,.25,46);roof.rotation.z=.06;box(g,accent,-2.4,8.2,0,.25,.8,46);box(g,concrete,4,.2,0,13,.4,46);
 }
 group.updateMatrixWorld(true);const people=new T.InstancedMesh(new T.CapsuleGeometry(.18,.42,2,5),material(0xffffff),spectator.length);
 spectator.forEach((r,i)=>{dummy.position.copy(r.p).applyMatrix4(r.g.matrixWorld);dummy.rotation.set(0,r.g.rotation.y,0);dummy.scale.set(1,1,1);dummy.updateMatrix();people.setMatrixAt(i,dummy.matrix);people.setColorAt(i,new T.Color().setHSL(r.tone/360,.42,.35));});people.name='Corner grandstand spectators';root.add(people);
 for(let i=0;i<9;i++){const g=place((i+.4)/9*track.length,i%2?1:-1,7,5);if(!g)continue;box(g,concrete,0,.25,0,5,.5,4);box(g,white,0,1.8,0,4,3,3);box(g,glass,0,2.35,-1.52,3.4,1,.04);box(g,accent,0,3.5,0,5,.25,4);box(g,steel,2.3,3.2,0,.12,6.4,.12);box(g,white,2.8,5.8,0,1,.6,.08);}
 const paddock=place(-130,track.pit.side,65,30);if(paddock){box(paddock,concrete,0,.15,0,55,.3,110);for(let i=0;i<5;i++){box(paddock,white,12,3,(i-2)*19,9,6,15);box(paddock,glass,7.45,3.8,(i-2)*19,.1,1.5,12);box(paddock,accent,12,6.1,(i-2)*19,10,.2,16);box(paddock,dark,-10,2,(i-2)*19,5,4,13);box(paddock,white,-10,2.2,(i-2)*19+8,5,4.4,3);}}
 function bridge(f,text){const q=track.at(f*track.length),g=new T.Group();g.position.copy(q.p);g.rotation.y=Math.atan2(q.tangent.x,q.tangent.z);group.add(g);const half=q.width/2+5;for(const x of [-half,half])box(g,concrete,x,5.2,0,1.1,10.4,3);box(g,dark,0,10.1,0,half*2+2,2.1,4);for(const z of [-2.05,2.05]){const face=new T.Mesh(new T.PlaneGeometry(half*2,1.8),label(text));face.position.set(0,10.15,z);g.add(face);}}
 if(key==='lemans')bridge((corners.find(c=>/Dunlop/i.test(c.name))?.t||.04),'LE MANS  /  ENDURANCE');
 if(key==='fuji'){
  const n=96,rings=36,p=[],col=[],ix=[],rock=new T.Color(0x7c8991),snow=new T.Color(0xe6e7df);
  for(let j=0;j<=rings;j++)for(let i=0;i<=n;i++){const t=j/rings,a=i/n*Math.PI*2,r=2200*(1-t)**.82*(1+.035*Math.sin(a*7)),h=1750*t+Math.sin(a*17)*20*Math.sin(t*Math.PI);p.push(world.center.x-5000+Math.cos(a)*r,track.minH-100+h,world.center.z-4200+Math.sin(a)*r);const c=rock.clone().lerp(snow,T.MathUtils.smoothstep(t+.025*Math.sin(a*11),.67,.77));col.push(c.r,c.g,c.b);if(j<rings&&i<n){const k=j*(n+1)+i;ix.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ix);geo.computeVertexNormals();group.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})));
  bridge(.015,'FUJI SPEEDWAY');
 }
 if(key==='bathurst'){const g=place(.43*track.length,1,90,30);if(g){const sign=new T.Mesh(new T.PlaneGeometry(95,9),label('MOUNT PANORAMA','#eeead8',null));sign.position.y=10;sign.rotation.y=-Math.PI/2;g.add(sign);}}
 if(key==='portimao'){const g=place(.01*track.length,track.pit.side,100,20);if(g){box(g,white,0,10,0,12,20,12);box(g,glass,0,24,0,22,8,18);box(g,accent,0,29,0,25,1,21);for(let i=0;i<4;i++)box(g,steel,-9+i*6,24,-9.1,.3,8,.2);}}
 group.userData={edition:8,placements,gravelTriangles:gi.length/3,grandstandSpectators:spectator.length,cornerSigns:corners.length};world.circuitEnvironment=group;return group;
}
