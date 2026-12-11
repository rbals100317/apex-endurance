import * as T from './three.module.js';
import {barrierOffset} from './guardrails.mjs';

const randomSeed=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
// Separate linear height/roughness channels avoid treating sRGB aggregate as
// physical height. Mipmaps and capped anisotropy prevent distant road shimmer.
export function roadDetailMaps(renderer,size=256){
 const rand=randomSeed(2417),heights=new Uint8Array(size*size*4),rough=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const r=rand(),coarse=Math.sin(x*.17)*Math.cos(y*.13),i=(y*size+x)*4;
  const h=100+r*54+coarse*8,rr=207+r*40-coarse*9;
  heights[i]=heights[i+1]=heights[i+2]=h;rough[i]=rough[i+1]=rough[i+2]=rr;heights[i+3]=rough[i+3]=255;
 }
 const make=data=>{const map=new T.DataTexture(data,size,size);map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());map.needsUpdate=true;return map;};
 return {height:make(heights),roughness:make(rough)};
}
function grassGeometry(){
 const p=[],colors=[],ix=[];
 for(let k=0;k<3;k++){
  const a=k*Math.PI/3,dx=Math.cos(a),dz=Math.sin(a),base=p.length/3;
  for(const [w,h,lean] of [[-.18,0,0],[.18,0,0],[-.10,.48,.09],[.10,.48,.09],[0,1,.23]]){p.push(w*dx+lean,h,w*dz);colors.push(.43+h*.30,.49+h*.27,.32+h*.18);}
  ix.push(base,base+1,base+2,base+1,base+3,base+2,base+2,base+3,base+4);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
export function addCircuitDetail(world){
 const {root,track,data,settings}=world,low=settings.quality==='performance',desert=data.environment==='desert',urban=track.circuitKey==='singapore',random=randomSeed(82624);
 const group=new T.Group();group.name='R2 circuit surface detail';group.userData.dynamic=true;root.add(group);
 const maxGrass=urban?0:desert?(low?600:1800):(low?2200:7000),maxMarbles=low?900:2600;
 const grass=new T.InstancedMesh(grassGeometry(),new T.MeshStandardMaterial({name:'R2 tapered verge grass',color:desert?0x9d9167:0x91a96f,vertexColors:true,roughness:1,side:T.DoubleSide}),maxGrass);
 const pebbles=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({name:'R2 rubber marbles',color:0x25292a,roughness:.96}),maxMarbles);
 const dummy=new T.Object3D();let blades=0,stones=0;
 for(let i=0;i<maxGrass*3&&blades<maxGrass;i++){
  const s=random()*track.length,q=track.at(s),side=random()>.5?1:-1,offset=barrierOffset(track,s,side)+1.5+random()*14;
  const p=q.p.clone().addScaledVector(q.normal,side*offset),nearest=track.surfaceAt(p.x,p.z);
  if(nearest.pit||nearest.dist<(nearest.width??track.width)/2+5)continue;
  dummy.position.set(p.x,world.ground(p.x,p.z)-.015,p.z);const h=.18+random()*.45;dummy.scale.set(.55+random()*.8,h,.55+random()*.8);dummy.rotation.set(0,random()*Math.PI,0);dummy.updateMatrix();grass.setMatrixAt(blades++,dummy.matrix);
 }
 for(let i=0;i<maxMarbles;i++){
  const s=random()*track.length,q=track.at(s),side=random()>.5?1:-1;
  if(track.pit.mouthAt(s)&&side===track.pit.side)continue;
  const off=side*((q.width??track.width)/2-.35-random()*.7),v=q.p.clone().addScaledVector(q.normal,off);
  dummy.position.set(v.x,v.y+Math.sin(q.bank||0)*off+.047,v.z);dummy.rotation.set(random()*2,random()*6,random()*2);dummy.scale.set(.012+random()*.025,.006+random()*.008,.018+random()*.035);dummy.updateMatrix();pebbles.setMatrixAt(stones++,dummy.matrix);
 }
 grass.count=blades;pebbles.count=stones;grass.receiveShadow=true;pebbles.receiveShadow=true;group.add(grass,pebbles);
 for(const inst of [grass,pebbles]){inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();}
 group.userData.counts={grass:blades,marbles:stones};return group;
}

