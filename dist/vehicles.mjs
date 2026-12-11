import {makeStudioCar} from './studio-assets.mjs';

import {additions,catalog} from './endurance-catalog.mjs';
import {photoProfiles} from './photo-profiles.mjs';
import {finishHeritage} from './heritage-body-e2.mjs';
import {finishEnduranceModel} from './endurance-models.mjs';

import {updateDeformedNormals} from './vehicle-deformation.mjs';

import {simplifyCarMaterials} from './low-spec.mjs';
import {paintFinish,rubberFinish,carbonFinish,glazingFinish} from './surface-finish.mjs';
import {wheelFaceDetail} from './wheel-detail.mjs';

import {modelDimensions,vehicleSpecs} from './vehicle-types.mjs';
import {partsFor,partDamage,partMissing} from './vehicle-parts.mjs';

import {compounds} from './conditions.mjs';
import * as T from './three.module.js';
import {part,box,bake} from './vehicle-geometry.mjs';

import {createCockpit} from './cockpit.mjs';
const carbon=carbonFinish(),rubber=rubberFinish(),alloy=new T.MeshStandardMaterial({color:0x30383f,metalness:.88,roughness:.31}),rotor=new T.MeshStandardMaterial({color:0x4c5054,metalness:.6,roughness:.58}),black=new T.MeshStandardMaterial({color:0x04070a,roughness:.87,side:T.DoubleSide}),glass=glazingFinish(),lamp=new T.MeshStandardMaterial({color:0xe2f3ff,emissive:0xb0d4f5,emissiveIntensity:1.4,toneMapped:false}),white=new T.MeshStandardMaterial({color:0xd5d9d8,roughness:.4});
export const dimensions=modelDimensions;
function wheel(x,z,type,detail,trim){const pivot=new T.Group(),spin=new T.Group(),brakes=new T.Group();pivot.add(brakes);brakes.name='Disc and caliper';pivot.position.set(x,.37,z);pivot.add(spin);const rotorFinish=detail===1?rotor.clone():rotor;if(detail===1){rotorFinish.emissive.setHex(0x912000);rotorFinish.emissiveIntensity=0;}const N=detail===1?64:detail===.5?24:12,r=.36,half=((z>0?.145:.17));
 // Rounded tyre cross section, open alloy barrel, visible brake rotor and central locking hub.
 const profile=[[.255,-half],[.31,-half],[.347,-half+.018],[r,-half+.055],[r,half-.055],[.347,half-.018],[.31,half],[.255,half]].map(p=>new T.Vector2(...p));part(spin,new T.LatheGeometry(new T.SplineCurve(profile).getPoints(detail===1?32:10),N),rubber,[0,0,0],[1,1,1],[0,0,Math.PI/2]);
 if(detail<1){for(const s of [-1,1])part(brakes,new T.RingGeometry(.07,.21,12),rotorFinish,[s*(half-.035),0,0],[1,1,1],[0,s*Math.PI/2,0]);box(brakes,trim,[half-.02,.04,-.15],[.04,.15,.082]);bake(brakes);for(const s of [-1,1]){part(spin,new T.TorusGeometry(.239,.012,4,detail===.5?24:12),alloy,[s*(half+.002),0,0],[1,1,1],[0,Math.PI/2,0]);wheelFaceDetail(spin,type,alloy,carbon,half,s,detail===.5?24:12,detail);}bake(spin);pivot.userData={spin,brakes,front:z>0,baseX:x,baseZ:z,tyreKey:(z>0?'F':'R')+(x>0?'L':'R')};return pivot;}
 part(spin,new T.CylinderGeometry(.244,.244,half*1.91,N,1,true),alloy,[0,0,0],[1,1,1],[0,0,Math.PI/2]);
 for(const s of [-1,1]){const rot=[0,Math.PI/2,0];part(spin,new T.TorusGeometry(.245,.012,5,N),alloy,[s*half,0,0],[1,1,1],rot);part(brakes,new T.RingGeometry(.07,.214,N),rotorFinish,[s*(half-.035),0,0],[1,1,1],[0,s*Math.PI/2,0]);wheelFaceDetail(spin,type,alloy,carbon,half,s,N);
 part(spin,new T.CylinderGeometry(.047,.047,.019,detail===1?12:6),trim,[s*(half+.018),0,0],[1,1,1],[0,0,Math.PI/2]);box(brakes,trim,[s*(half-.02),.04,-.15],[.04,.15,.082]);
 if(detail===1){part(spin,new T.TorusGeometry(.305,.005,4,48),(rubber),[s*(half+.003),0,0],[1,1,1],rot);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;part(brakes,new T.CircleGeometry(.0065,6),black,[s*(half-.028),Math.sin(a)*.183,Math.cos(a)*.183],[1,1,1],[0,s*Math.PI/2,0]);}}}
 bake(spin);bake(brakes);bake(pivot);const stripeMaterial=new T.MeshStandardMaterial({color:compounds.medium.color,roughness:.8}),stripes=[];for(const side of [-1,1])stripes.push(part(spin,new T.TorusGeometry(.313,.006,4,detail===1?48:20),stripeMaterial,[side*(half+.007),0,0],[1,1,1],[0,Math.PI/2,0]));const tread=new T.Group();spin.add(tread);for(const x of [-half*.55,0,half*.55])part(tread,new T.TorusGeometry(.358,.004,4,detail===1?48:20),black,[x,0,0],[1,1,1],[0,Math.PI/2,0]);tread.visible=false;pivot.userData={spin,brakes,stripeMaterial,tread,front:z>0,baseX:x,baseZ:z,rotorMaterial:rotorFinish,discTemperature:80,tyreKey:(z>0?'F':'R')+(x>0?'L':'R')};return pivot;}
export function makeCar(type,color,id=0,{preview=false,lowSpec=false,heritageBase=false}={}){
 if(!catalog[type])throw Error('Unsupported endurance vehicle: '+type);
 if(!heritageBase){const studio=makeStudioCar(type,id,{preview,lowSpec});if(studio)return studio;}
 if(additions[type]){const profile=additions[type],model=makeCar(profile.base,profile.color,id,{preview,lowSpec,heritageBase:true});finishHeritage(model,type,profile);finishEnduranceModel(model,type);if(lowSpec)simplifyCarMaterials(model);return model;}
 if(!dimensions[type])throw Error('Unsupported vehicle class: '+type);
 const lod=new T.LOD(),d=dimensions[type],paint=paintFinish(type,(id===0?vehicleSpecs[type].color:color)),trim=new T.MeshStandardMaterial({color:id===0?((0xb9c7cf)):color,metalness:.5,roughness:.29}),brake=new T.MeshStandardMaterial({color:0x650a09,emissive:0xff1e08,emissiveIntensity:.35,toneMapped:false}),parts={},levels=[],wheels=[],hideInCockpit=[];

 const detailLevels=lowSpec?[.5,.2]:[1,.5,.2];for(let level=0;level<(preview?1:detailLevels.length);level++){const g=new T.Group(),p={},detail=detailLevels[level],hidden=[];g.userData.modelDetail=detail;for(const key of partsFor(type).map(d=>d.key).filter(k=>!k.startsWith('wheel')&&!/^brake[FR][LR]$/.test(k))){p[key]=new T.Group();g.add(p[key]);(parts[key]??=[]).push(p[key]);}

  for(const definition of partsFor(type)){const node=p[definition.key];if(!node)continue;node.name=definition.name;node.userData.partKey=definition.key;if(definition.parent&&p[definition.parent])p[definition.parent].add(node);}

  bake(g);for(const group of Object.values(p))bake(group);g.traverse(o=>{if(o.isMesh&&o.material===glass)o.castShadow=false;});
  for(const s of [-1,1])for(const z of [d.front,d.rear]){const w=wheel(s*(((d.width-.145))),z,type,detail,trim),key='wheel'+(z>0?'F':'R')+(s>0?'L':'R');g.add(w);p[key]=w;w.userData.partKey=key;(parts[key]??=[]).push(w);const brakeKey=key.replace('wheel','brake');p[brakeKey]=w.userData.brakes;p[brakeKey].userData.partKey=brakeKey;(parts[brakeKey]??=[]).push(p[brakeKey]);if(level===0)wheels.push(w);}
  for(const [key,node] of Object.entries(p))node.userData.partKey=key;g.userData.parts=p;levels.push(g);hideInCockpit.push(...hidden);lod.addLevel(g,[0,65,200][level]);
 }
 const deformables=[];for(const g of levels)g.traverse(o=>{if(o.isMesh&&o.material===paint){o.geometry=o.geometry.clone();let owner=o;while(owner&&!owner.userData.partKey)owner=owner.parent;deformables.push({mesh:o,partKey:owner?.userData.partKey,base:new Float32Array(o.geometry.attributes.position.array),baseNormal:o.geometry.attributes.normal});}});
 const cockpit=id===0?createCockpit(type):null;if(cockpit){levels[0].add(cockpit.root);cockpit.root.visible=false;hideInCockpit.push(...(cockpit.hidden||[]));}
 lod.userData={type,dimensions:d,wheels,animatedWheels:Object.values(parts).flat().filter(p=>p.userData.spin),brake,paint,trim,parts,high:levels[0],mid:levels[1],far:levels.at(-1),lowSpec,deformables,damageRevision:-1,baseColor:paint.color.clone(),cockpit,hideInCockpit,cockpitActive:false};if(!heritageBase){if(photoProfiles[type])finishHeritage(lod,type,{...vehicleSpecs[type],color:id===0?vehicleSpecs[type].color:color,accent:photoProfiles[type].accent??0xe9eceb,number:photoProfiles[type].number??1});finishEnduranceModel(lod,type);}if(lowSpec&&!heritageBase)simplifyCarMaterials(lod);return lod;
}

export function applyVehicleDamage(model,v){const u=model.userData;if(u.damageRevision===v.damageRevision)return;u.damageRevision=v.damageRevision;u.paint.color.copy(u.baseColor).multiplyScalar(1-v.damage.body*.22);for(const [key,list] of Object.entries(u.parts))for(const p of list){p.userData.detached=partMissing(v,key);p.visible=!p.userData.detached&&!(u.cockpitActive&&u.hideInCockpit.includes(p));}for(const record of u.deformables){const {mesh,base,partKey}=record,pos=mesh.geometry.attributes.position,local=partDamage(v,partKey);if(!(v.damage.front+v.damage.rear+v.damage.left+v.damage.right+v.damage.body+local)){pos.array.set(base);pos.needsUpdate=true;updateDeformedNormals(record,true);continue;}for(let i=0;i<pos.count;i++){const x=base[i*3],y=base[i*3+1],z=base[i*3+2],front=Math.max(0,(z-1.1)/1.7),rear=Math.max(0,(-z-1.4)/1.2),side=x>0?v.damage.left:v.damage.right;pos.setXYZ(i,x*(1-side*.32*Math.max(0,Math.abs(x)-.35)),y-front*v.damage.front*.28+Math.sin(z*17+x*11)*(v.damage.body*.035+local*.055),z-front*v.damage.front*.78+rear*v.damage.rear*.55);}pos.needsUpdate=true;updateDeformedNormals(record);}for(const key of ['windscreen','rearWindow'])for(const group of u.parts[key]||[])for(const crack of group.children.filter(n=>n.userData.cracks))crack.visible=partDamage(v,key)>.18;for(const w of u.animatedWheels){const d=w.position.x>0?v.damage.left:v.damage.right;w.rotation.z=(w.position.x>0?-1:1)*d*.2;}}

export function updateTyreVisuals(model,v,dt=1/60){for(const w of model.userData.animatedWheels){const tyre=v.tyres?.[w.userData.tyreKey];if(!tyre)continue;const u=w.userData;if(u.rotorMaterial){const air=25,speed=Math.abs(v.speed||0);u.discTemperature=Math.min(1100,Math.max(air,(u.discTemperature??80)+(v.brakeInput||0)*speed*dt*1.8-((u.discTemperature??80)-air)*dt*(.016+speed*.00045)));u.rotorMaterial.emissiveIntensity=Math.max(0,(u.discTemperature-460)/500)**2*2.2;}const wear=Math.round(tyre.wear*500);if(w.userData.visualCompound!==tyre.compound||w.userData.visualWear!==wear){w.userData.visualCompound=tyre.compound;w.userData.visualWear=wear;w.userData.stripeMaterial?.color.setHex(compounds[tyre.compound].color).multiplyScalar(1-wear/500*.55);}if(w.userData.tread)w.userData.tread.visible=(['inter','wet'].includes(tyre.compound));w.scale.y=(w.userData.radiusScale??1)*(tyre.puncture?.72:1);w.position.y=(w.userData.restY??.37)*(tyre.puncture?.76:1);const bent=v.components?.['suspension'+w.userData.tyreKey]||0;w.rotation.z=(w.position.x>0?-1:1)*((w.position.x>0?v.damage.left:v.damage.right)*.2+bent*.18);}}

