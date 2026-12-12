import * as T from './three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.mjs';
import {MeshoptDecoder} from './vendor/meshopt_decoder.mjs';
import {partsFor} from './vehicle-parts.mjs';
import {createCockpit} from './cockpit.mjs';
import {referenceDimensions} from './reference-data.mjs';

export const studioCatalog=Object.freeze({
 wec_ferrari:{name:'Ferrari 499P',author:'vecarz / MattDoesBlender',license:'CC BY 4.0'},
 porsche962:{name:'Porsche 962C',author:'vecarz / JUST GAME',license:'CC BY 4.0'},
 gt3_lambo:{name:'Lamborghini Huracán GT3 EVO2',author:'Dave Love SketchFab',license:'CC BY 4.0'},
 gt3_mclaren:{name:'McLaren 720S GT3 · Evo adaptation',author:'Dave Love SketchFab / APEX',license:'CC BY 4.0'},
 wec_bmw:{name:'BMW M Hybrid V8',author:'vecarz / JUST GAME',license:'CC BY 4.0'},
 wec_cadillac:{name:'Cadillac V-Series.R',author:'cesco123',license:'CC BY 4.0'},
 gt3_ferrari:{name:'Ferrari 296 GT3',author:'Dave Love SketchFab',license:'CC BY 4.0'},
 gt3_aston:{name:'Aston Martin Vantage GT3',author:'Design Studio Poland',license:'CC BY 4.0'},
 gt4_amg:{name:'Mercedes-AMG GT4',author:'vecarz / MattDoesBlender',license:'CC BY-NC-SA 4.0'},
 mercedesclr:{name:'Mercedes-Benz CLR',author:'Dave Love SketchFab / Carreras',license:'CC BY 4.0'},
 gt3_mustang:{name:'Mustang GT3-77',author:'toddeppe / MattDoesBlender',license:'CC BY 4.0'},
 toyotagtone:{name:"Low Poly Toyota Gt One TS020",author:"The_Nuke_Remolacha",license:'CC BY 4.0'},
 peugeot9x8:{name:"9X8no Sponsor",author:"Vif-Argent",license:'CC BY 4.0'},
 mclaren650:{name:"Mc Laren 650S GT3",author:"bukhtawer.durrani",license:'CC BY 4.0'},
 mazda_rx7:{name:"1991 Mazda RX-7 IMSA GTO",author:"nathanc213",license:'CC BY 4.0'},
 alfa33:{name:"Alfa Romeo - Tipo 33 TT 12",author:"mrDiG",license:'CC BY 4.0'},
 dome_rl80:{name:"Dome Zero RL80 - 童夢-零 Dōmu Zero",author:"danyelon",license:'CC BY 4.0'},
 toyota7:{name:"1969 Toyota 7 Race Car",author:"andrew1234645",license:'CC BY 4.0'},
 ferrari458gt2:{name:'Ferrari 458 Italia GT2',author:'Steven B',license:'CC BY-SA 4.0 (adaptation)'},
 porsche919evo:{name:'Porsche 919 Hybrid Evo · adapted aero',author:'mudkipz321 / APEX adaptation',license:'CC BY 4.0'},
 audi_r8_lmp:{name:'Audi R8 LMP',author:'andrew1234645',license:'CC BY 4.0'},
 lambo_rsv:{name:'Lamborghini Murciélago R-SV GT1',author:'All-Wide',license:'CC BY 4.0'},
 gt3_bmw:{name:'BMW M4 GT3 EVO',author:'Ddiaz Design',license:'CC BY-NC-SA 4.0'},
 gt3_amg:{name:'Mercedes-AMG GT3',author:'Vecarz / VTX / toddeppe',license:'CC BY-NC-SA 4.0'},
 gt3:{name:"Porsche 911 GT3 R (2019)",author:"mrDiG",license:'CC BY 4.0'},
 gt3_audi:{name:"Audi R8 LMS GT3 (2019)",author:"mrDiG",license:'CC BY 4.0'},
 audi_r18:{name:"Audi R18 e-tron quattro (2012)",author:"Godheim",license:'CC BY 4.0'},
 porschegt1:{name:"Porsche 911 GT1-98",author:"VoxelWolves",license:'CC BY 4.0'},
 porsche919:{name:"Porsche 919 Hybrid (2017)",author:"mudkipz321",license:'CC BY 4.0'},
 gt4_cayman:{name:'Porsche 718 Cayman GT4 RS · Clubsport-inspired',author:'Khetog',license:'CC BY 4.0'},
 mazda787b:{name:'Mazda 787B · game livery',author:'Roxy',license:'CC BY 4.0'},
 wec_porsche:{name:'Porsche 963',author:'kilianhoffmann13',license:'CC BY 4.0'}
});
const loaded=new Map(),pending=new Map(),failures=new Map();
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export function studioStatus(type){return loaded.has(type)?'ready':pending.has(type)?'loading':failures.has(type)?'failed':'unloaded';}
export async function loadStudioCar(type){
 if(!studioCatalog[type])return null;if(loaded.has(type))return loaded.get(type);if(pending.has(type))return pending.get(type);
 const request=Promise.all(['high','mid','far'].map(async lod=>{
  const {scene}=await loader.loadAsync(new URL('./assets/studio/'+type+'-'+lod+'.glb',import.meta.url).href);
  scene.updateMatrixWorld(true);return scene;
 })).then(levels=>{loaded.set(type,levels);failures.delete(type);return levels;}).catch(error=>{failures.set(type,error);throw error;}).finally(()=>pending.delete(type));
 pending.set(type,request);return request;
}
export async function preloadStudioCars(types=Object.keys(studioCatalog)){
 const results=await Promise.allSettled([...new Set(types)].filter(t=>studioCatalog[t]).map(loadStudioCar));
 if(results.some(r=>r.status==='rejected'))throw Error('차량 모델을 불러오지 못했어요. 연결을 확인하고 다시 시도해 주세요.');
}

export function makeStudioCar(type,id,{preview=false,lowSpec=false}={}){
 const templates=loaded.get(type);if(!templates)return null;
 const lod=new T.LOD(),parts={},levels=[],wheels=[],animatedWheels=[],deformables=[],hidden=[],materialCache=new Map();
 const paint=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.27,metalness:.12}),brake=new T.MeshStandardMaterial({color:0xaa0808,emissive:0xff1608});
 const cloneMaterial=source=>{if(materialCache.has(source))return materialCache.get(source);const m=source.clone();
  // The R18's shared body atlas is tagged BLEND in the source. It is opaque
  // vehicle paint: restore depth writes so rear surfaces cannot cover the skin.
  if(type==='audi_r18'){m.transparent=false;m.opacity=1;m.depthWrite=true;m.alphaTest=.05;m.side=T.DoubleSide;}
  m.envMapIntensity=.72;if(m.map){m.map.colorSpace=T.SRGBColorSpace;m.map.anisotropy=4;}
  if(/paint|livery/i.test(m.name)){m.roughness=Math.max(.22,Math.min(.38,m.roughness));m.metalness=Math.min(.3,m.metalness);}
  if(m.transparent){m.depthWrite=false;m.side=T.DoubleSide;}
  materialCache.set(source,m);return m;};
 const chosen=preview?[0]:lowSpec?[1,2]:[0,1,2];
 for(const [level,sourceIndex] of chosen.entries()){
  const g=new T.Group(),p={},source=templates[sourceIndex];g.userData.modelDetail=[1,.5,.2][sourceIndex];
  for(const def of partsFor(type)){const group=new T.Group();group.name=def.name;group.userData.partKey=def.key;p[def.key]=group;(parts[def.key]??=[]).push(group);}
  for(const def of partsFor(type)){const parent=p[def.parent]||g;parent.add(p[def.key]);}
  const pivots={};source.traverse(o=>{if(/^WHEEL_[LR][FR]$/.test(o.name))pivots[o.name]=o;});
  for(const [name,pivot] of Object.entries(pivots)){
   const key=name.at(-1)+name.at(-2),w=p['wheel'+key],position=new T.Vector3().setFromMatrixPosition(pivot.matrixWorld),spin=new T.Group();
   w.position.copy(position);w.add(spin);w.userData={partKey:'wheel'+key,spin,front:key[0]==='F',baseX:position.x,baseZ:position.z,restY:position.y,radiusScale:1,tyreKey:key};
   animatedWheels.push(w);if(level===0)wheels.push(w);
  }
  source.traverse(o=>{if(!o.isMesh)return;let ancestor=o,hub=null;while(ancestor){if(pivots[ancestor.name]){hub=ancestor.name;break;}ancestor=ancestor.parent;}
   let key=hub?'wheel'+hub.at(-1)+hub.at(-2):o.userData.apexPart;
   if(!key){let a=o;while(a&&!a.userData.apexPart)a=a.parent;key=a?.userData.apexPart;}
   if(key==='steer')key='rollcage';if(!p[key])key='rollcage';
   const geometry=o.geometry.clone();
   // Float arrays keep the existing local-damage normal updater independent of glTF quantization.
   for(const attribute of ['position','normal']){const a=geometry.attributes[attribute];if(a){const data=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){data[i*3]=a.getX(i);data[i*3+1]=a.getY(i);data[i*3+2]=a.getZ(i);}geometry.setAttribute(attribute,new T.BufferAttribute(data,3));}}
   geometry.applyMatrix4(o.matrixWorld);
   if(hub){const position=p[key].position;geometry.translate(-position.x,-position.y,-position.z);}
   // The credited 963 reduction leaves the painted skin intersecting its carbon backing.
   // Give that outer skin a 3 mm clearance; retain the original UVs and hard edges.
   if(type==='wec_porsche'&&/paint_(primary|secondary|accent)/.test(o.material.name)){
    const a=geometry.attributes.position,n=geometry.attributes.normal;for(let i=0;i<a.count;i++)a.setXYZ(i,a.getX(i)+n.getX(i)*.003,a.getY(i)+n.getY(i)*.003,a.getZ(i)+n.getZ(i)*.003);geometry.computeBoundingBox();geometry.computeBoundingSphere();
   }
   const materials=Array.isArray(o.material)?o.material.map(cloneMaterial):cloneMaterial(o.material),mesh=new T.Mesh(geometry,materials);mesh.name=o.name;mesh.castShadow=!o.material.transparent;mesh.receiveShadow=true;
   (hub?p[key].userData.spin:p[key]).add(mesh);
   if(!hub&&!['rollcage','windscreen','rearWindow','roof'].includes(key))deformables.push({mesh,partKey:key,base:new Float32Array(geometry.attributes.position.array),baseNormal:geometry.attributes.normal.clone()});
  });
  // Brake parts are children of wheel hubs in the damage graph, but do not spin.
  for(const key of ['FL','FR','RL','RR']){const b=p['brake'+key],w=p['wheel'+key];if(b&&w)b.position.copy(w.position).multiplyScalar(-1);}
  g.userData.parts=p;levels.push(g);lod.addLevel(g,level===0?0:sourceIndex===2?150:48);
  hidden.push(p.windscreen,p.rearWindow,p.roof);
 }
 // Authored assets already contain their cabin. The supplemental live dashboard
 // belongs only to the first-person camera, never the showroom or chase view.
 const cockpit=id===0?createCockpit(type):null;if(cockpit){levels[0].add(cockpit.root);cockpit.root.visible=false;hidden.push(...(cockpit.hidden||[]));}
 const dimensions={...referenceDimensions(type)};
 if(wheels.length){dimensions.front=wheels.find(w=>w.userData.front).position.z;dimensions.rear=wheels.find(w=>!w.userData.front).position.z;}
 lod.name=studioCatalog[type].name;lod.userData={type,studioEdition:10,modelEdition:2,referenceEdition:3,photoEdition:5,dimensions,paint,trim:paint,brake,baseColor:paint.color.clone(),parts,wheels,animatedWheels,deformables,damageRevision:-1,high:levels[0],mid:levels[1],far:levels.at(-1),lowSpec,cockpit,hideInCockpit:hidden,cockpitActive:false,assetCredit:studioCatalog[type]};
 return lod;
}
