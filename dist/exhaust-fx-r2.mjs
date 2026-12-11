import * as T from './three.module.js';
import {exhaustPorts} from './exhaust-layout-r2.mjs';
const layouts=new Map();
function flameGeometry(){
 const p=[],colors=[],ix=[],rings=[[0,.043],[.07,.066],[.23,.046],[.42,.023],[.56,.0005]],N=10;
 for(let j=0;j<rings.length;j++)for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,[z,r]=rings[j],fade=[.8,1,.6,.2,0][j];p.push(Math.cos(a)*r,Math.sin(a)*r,z);colors.push(fade,fade,fade);if(j<rings.length-1&&i<N){const k=j*(N+1)+i;ix.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);return g;
}
export class ExhaustFX{
 constructor(root,performance=false){
  this.limit=performance?48:96;this.root=root;this.dummy=new T.Object3D();this.pos=new T.Vector3();this.dir=new T.Vector3();this.forward=new T.Vector3(0,0,1);this.geom=flameGeometry();
  const material=color=>new T.MeshBasicMaterial({color,vertexColors:true,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  this.outer=new T.InstancedMesh(this.geom,material(0xff872c),this.limit);this.core=new T.InstancedMesh(this.geom,material(0x74bcff),this.limit);
  for(const mesh of [this.outer,this.core]){mesh.name='R2 pooled exhaust flame';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.count=0;mesh.userData.dynamic=true;root.add(mesh);}
 }
 update(vehicles,models,camera){
  let count=0;
  for(const v of vehicles){const e=v.exhaustFX,model=models[v.id];if(!e||e.flame<.015||!model||v.retired||v.cleared||v.finished||v.type==='formula_e'||Math.hypot(v.x-camera.position.x,v.z-camera.position.z)>100)continue;
   const exhaust=model.userData.parts.exhaust?.[0];if(!exhaust||exhaust.userData.detached||!exhaust.visible)continue;
   let ports=layouts.get(v.type);if(!ports){ports=exhaustPorts(v.type);layouts.set(v.type,ports);}exhaust.updateWorldMatrix(true,false);
   for(const port of ports){if(count===this.limit)break;
    this.pos.fromArray(port.p).applyMatrix4(exhaust.matrixWorld);this.dir.fromArray(port.direction).transformDirection(exhaust.matrixWorld);this.dummy.position.copy(this.pos).addScaledVector(this.dir,.006);this.dummy.quaternion.setFromUnitVectors(this.forward,this.dir);
    const flicker=.78+.22*Math.sin(e.clock*180+v.id*7)**2,strength=e.flame*flicker;
    this.dummy.scale.set(Math.sqrt(strength),Math.sqrt(strength),strength);this.dummy.updateMatrix();this.outer.setMatrixAt(count,this.dummy.matrix);
    this.dummy.scale.x*=.48;this.dummy.scale.y*=.48;this.dummy.scale.z*=.42;this.dummy.updateMatrix();this.core.setMatrixAt(count,this.dummy.matrix);count++;
   }
  }
  for(const mesh of [this.outer,this.core]){mesh.count=count;mesh.visible=count>0;if(count)mesh.instanceMatrix.needsUpdate=true;}
 }
 dispose(){this.geom.dispose();for(const m of [this.outer,this.core]){m.material.dispose();m.removeFromParent();}}
}

