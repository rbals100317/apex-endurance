import * as T from './three.module.js';
import {terrainHeight,hillNoise} from './terrain.mjs';
import {landscapeStyle} from './circuit-environment-v8.mjs';
import {createAdaptiveTerrain} from './terrain-mesh-v8.mjs';
import {barrierOffset} from './guardrails.mjs';
import {registerClearScenery} from './map-clearance.mjs';

const palettes={
 golden:{top:0x6d91ba,horizon:0xf1d2ae,sun:0xffd4a4,ground:0x546b46,strength:3.3,ambient:.85,elevation:.23},
 day:{top:0x4f87bf,horizon:0xd7e7ed,sun:0xfff5e4,ground:0x607952,strength:3.5,ambient:.95,elevation:.75},
 dusk:{top:0x253752,horizon:0xc39090,sun:0xedc6c2,ground:0x354b48,strength:1.7,ambient:.7,elevation:.12},
 night:{top:0x020713,horizon:0x182b41,sun:0xb9d4ff,ground:0x111c23,strength:.2,ambient:.32,elevation:.45}
};
export const skyFragment=`varying vec3 vDir;uniform vec3 top,horizon,sunColor,sunDir;uniform float time,night,rain;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float n=0.,a=.52;for(int i=0;i<5;i++){n+=noise(p)*a;p=mat2(1.6,-1.2,1.2,1.6)*p;a*=.49;}return n;}
void main(){vec3 d=normalize(vDir);float h=max(d.y,0.),s=max(dot(d,sunDir),0.);vec3 c=mix(horizon,top,pow(h,.48));
c+=sunColor*(pow(s,14.)*.16+pow(s,160.)*.36+smoothstep(.99975,.99992,s)*5.)*(1.-rain)*(1.-night*.86);
vec2 uv=d.xz/max(.09,d.y)*.75+vec2(time*.001,0.);float cover=smoothstep(.49-rain*.19,.75-rain*.16,fbm(uv));float edge=fbm(uv+sunDir.xz*.14);
vec3 cloud=mix(vec3(.54,.60,.67),vec3(1.,.97,.91),edge);cloud=mix(cloud,vec3(.07,.09,.14),night*.96);c=mix(c,cloud,cover*smoothstep(.02,.20,h)*.86);
c=mix(c,mix(vec3(.36,.41,.46),vec3(.025,.04,.065),night),rain*.64);
float stars=step(.9994,hash(floor(d.xz/max(.12,h)*1100.)))*smoothstep(.15,.40,h);c+=stars*night*(1.-cover)*(1.-rain)*.7;
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export function atmosphere(world,settings){
 const p=palettes[settings.lighting]||palettes.golden,night=settings.lighting==='night';world.lightingProfile=p;
 world.scene.background=new T.Color(p.horizon);world.scene.fog=new T.FogExp2(p.horizon,.00022);
 world.hemi.color.set(p.top);world.hemi.groundColor.set(p.ground);world.hemi.intensity=p.ambient;world.sun.color.set(p.sun);world.sun.intensity=p.strength;
 const direction=new T.Vector3(-.8,p.elevation,.6).normalize();world.sunDirection=direction;
 const sky=new T.Mesh(new T.SphereGeometry(12000,32,16),new T.ShaderMaterial({name:'R1 atmospheric sky',side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color(p.top)},horizon:{value:new T.Color(p.horizon)},sunColor:{value:new T.Color(p.sun)},sunDir:{value:direction},time:{value:0},night:{value:night?1:0},rain:{value:0}},vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:skyFragment}));sky.frustumCulled=false;world.root.add(sky);world.sky=sky;
 // Capture this same sky into one prefiltered environment. Paint and sunlight agree.
 const environmentScene=new T.Scene(),copy=sky.clone();copy.scale.setScalar(.001);environmentScene.add(copy);
 const ground=new T.Mesh(new T.SphereGeometry(11,24,12),new T.MeshBasicMaterial({color:p.ground,side:T.BackSide}));ground.scale.y=.001;ground.position.y=-.05;environmentScene.add(ground);
 world.environmentTarget?.dispose();const pmrem=new T.PMREMGenerator(world.renderer);world.environmentTarget=pmrem.fromScene(environmentScene,.04,.01,100);world.scene.environment=world.environmentTarget.texture;pmrem.dispose();ground.geometry.dispose();ground.material.dispose();
}
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function leafTexture(){const N=128,a=new Uint8Array(N*N*4),random=rng(944);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=(x/N-.5)*2,v=(y/N-.5)*2,r=Math.sqrt(u*u+v*v*.85),i=(y*N+x)*4,n=random();const k=r<.87+Math.sin(Math.atan2(v,u)*13)*.08&&n>.10;a[i]=a[i+1]=a[i+2]=155+n*95;a[i+3]=k?255:0;}
 const t=new T.DataTexture(a,N,N);t.needsUpdate=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t;}
export function createLandscape(world,span){
 const {track,data,root}=world,desert=data.environment==='desert',random=rng(8210),performanceMode=world.settings.quality==='performance',style=landscapeStyle(track);
 world.ground=(x,z)=>terrainHeight(track,x,z);createAdaptiveTerrain(world,span,style,performanceMode);
 // Layered alpha-cutout foliage, shared instance geometry; no sphere-shaped trees.
 const count=Math.round(Math.min(performanceMode?2800:6000,(performanceMode?.22:.48)*track.length+400)*style.trees),leaf=new T.MeshStandardMaterial({map:leafTexture(),alphaTest:.48,side:T.DoubleSide,roughness:1,color:0x42633b});
 const leaves=new T.InstancedMesh(new T.PlaneGeometry(1,1),leaf,count*9),trunks=new T.InstancedMesh(new T.CylinderGeometry(.12,.24,1,6),new T.MeshStandardMaterial({color:0x675447,roughness:1}),count),dummy=new T.Object3D();let used=0;
 for(let i=0;i<count*12&&used<count;i++){
  let x,z;
  if(i%5!==0){const distance=random()*track.length,q=track.at(distance),side=random()<.5?-1:1,offset=barrierOffset(track,distance,side)+28+random()**1.5*160;x=q.p.x+q.normal.x*side*offset;z=q.p.z+q.normal.z*side*offset;}
  else{x=world.center.x+(random()-.5)*span;z=world.center.z+(random()-.5)*span;}
  const q=track.surfaceAt(x,z);if(q.dist>750)continue;
  const h=(desert?4:7)+random()*8,width=h*.53;
  if(!registerClearScenery(world,x,z,width*.7,6))continue;
  const y=world.ground(x,z);dummy.position.set(x,y+h*.36,z);dummy.scale.set(1,h*.72,1);dummy.rotation.set(0,0,0);dummy.updateMatrix();trunks.setMatrixAt(used,dummy.matrix);
  for(let j=0;j<9;j++){const tier=Math.floor(j/3),a=(j%3)/3*Math.PI;dummy.position.set(x+Math.sin(j*2.4)*width*.12,y+h*(.53+tier*.17),z+Math.cos(j*2.4)*width*.12);dummy.rotation.set(.10,a+random()*.2,0);dummy.scale.set(width*(1-tier*.18),h*.51,1);dummy.updateMatrix();leaves.setMatrixAt(used*9+j,dummy.matrix);leaves.setColorAt(used*9+j,new T.Color().setHSL(desert?.22:.28+random()*.04,.18+random()*.12,.35+random()*.13));}used++;
 }
 world.treeCount=used;trunks.name='Roadside tree trunks';leaves.name='Roadside tree canopies';trunks.count=used;leaves.count=used*9;leaves.castShadow=!performanceMode;leaves.receiveShadow=true;trunks.castShadow=true;root.add(trunks,leaves);
 const mountains=new T.PlaneGeometry(span*3.5,span*3.5,112,112);mountains.rotateX(-Math.PI/2);const m=mountains.attributes.position,mc=[];const strength=style.mountains;
 for(let i=0;i<m.count;i++){const x=m.getX(i),z=m.getZ(i),r=Math.hypot(x,z),fade=T.MathUtils.smoothstep(r,span*.55,span*.95),a=Math.atan2(z,x),h=fade*(200+110*Math.sin(a*7)**2+hillNoise(x*.45,z*.45)*6)*strength; m.setXYZ(i,x+world.center.x,Math.max(0,track.minH-12)-25+h,z+world.center.z);const c=new T.Color(desert?0xa28d72:0x66736c).lerp(new T.Color(0xdce1db),Math.max(0,(h-260)/180));mc.push(c.r,c.g,c.b);}
 mountains.setAttribute('color',new T.Float32BufferAttribute(mc,3));mountains.computeVertexNormals();root.add(new T.Mesh(mountains,new T.MeshStandardMaterial({vertexColors:true,roughness:1})));
 if(data.environment==='coast'){const water=new T.Mesh(new T.PlaneGeometry(span*4,span*4),new T.MeshPhysicalMaterial({color:0x387c91,roughness:.21,metalness:.1,clearcoat:1}));water.rotation.x=-Math.PI/2;water.position.set(world.center.x,-12,world.center.z);root.add(water);}
}
export function asphaltTexture(renderer){
 const size=512,a=new Uint8Array(size*size*4),random=rng(4251);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4,grain=random(),speck=random();const v=89+grain*29+(speck>.972?30:0)+Math.sin(y*.065)*3+Math.sin(x*.039)*Math.cos(y*.027)*5;a[i]=v;a[i+1]=v+1;a[i+2]=v+3;a[i+3]=255;}
 const t=new T.DataTexture(a,size,size);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t;
}

