import {partsFor} from './vehicle-parts.mjs';
import {readCustom} from './custom-car.mjs';
import {PhotographicRenderer} from './photographic-renderer.mjs';
import * as T from './three.module.js';
import {makeCar} from './vehicles.mjs';
import {preloadStudioCars} from './studio-assets.mjs';
import {setCockpitView,cockpitPose} from './cockpit.mjs';
import {cars} from './track.mjs';
import {studioEnvironment,contactShadow} from './render-finish.mjs';
const cache=new Map();let selected='front',webGLUnavailable=false;
// Only build visible category cars. Preview meshes omit unused driving LODs.
export async function renderGarage(view=selected){
 if(!['front','rear','side','top','cockpit','exploded'].includes(view))view=selected;selected=view;
 const types=[...document.querySelectorAll('[data-car]')].filter(c=>!c.hidden).map(c=>c.dataset.car),missing=types.filter(type=>!cache.has(view+':'+type));
 show(types);if(!missing.length)return;if(webGLUnavailable){fallbackPreviews(types);return;}
 await preloadStudioCars(types).catch(error=>console.warn(error));
 let renderer,environment,finish;
 try{
  renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setSize(720,440);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  finish=new PhotographicRenderer(renderer);finish.setQuality('high');const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,720/440,.025,100);environment=studioEnvironment(renderer);scene.environment=environment.texture;
  scene.add(new T.HemisphereLight(0xc8dce8,0x28353c,.72));for(const [p,c,i] of [[[3,6,4],0xffedda,3.2],[[-4,3,-3],0xb9d0e1,1.6]]){const light=new T.DirectionalLight(c,i);light.position.set(...p);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.camera.left=light.shadow.camera.bottom=-5;light.shadow.camera.right=light.shadow.camera.top=5;light.shadow.bias=-.0002;scene.add(light);}
  const floor=new T.Mesh(new T.CircleGeometry(5,64),new T.MeshStandardMaterial({color:0x1d2b34,metalness:.24,roughness:.39}));floor.rotation.x=-Math.PI/2;floor.position.y=-.015;floor.receiveShadow=true;scene.add(floor,contactShadow());
  for(const type of missing){
   const model=makeCar(type,cars[type].color,0,{preview:true,custom:type==='custom_gt'?readCustom():null});scene.add(model);
   if(view==='exploded'){explodeCar(model);camera.fov=40;camera.position.set(6.4,5.0,7.5);camera.lookAt(0,.9,0);}
   else if(view==='cockpit'){setCockpitView(model,true);const pose=cockpitPose(model);camera.position.copy(pose.eye);camera.fov=model.userData.cockpit.fov;camera.lookAt(pose.look);model.userData.cockpit.update({type,spec:cars[type],speed:0,steering:0,pitState:'track'},1);}
   else if(view==='side'){camera.fov=31;camera.position.set(8.5,1.65,0);camera.lookAt(0,.68,0);}
   else if(view==='top'){camera.fov=34;camera.position.set(0,9.8,.01);camera.lookAt(0,0,0);}
   else{camera.fov=34;camera.position.set(4.65,2.5,view==='rear'?-6.0:6.0);camera.lookAt(0,.65,0);}
   camera.updateProjectionMatrix();finish.render(scene,camera);
   const canvas=document.createElement('canvas');canvas.width=720;canvas.height=440;canvas.getContext('2d').drawImage(renderer.domElement,0,0);cache.set(view+':'+type,canvas);scene.remove(model);
   const geometries=new Set();model.traverse(o=>{if(o.geometry)geometries.add(o.geometry);});for(const g of geometries)g.dispose();
  }
  show(types);
 }catch(e){console.warn('Garage previews unavailable',e);webGLUnavailable=true;fallbackPreviews(types);}finally{finish?.dispose();environment?.dispose();renderer?.dispose();renderer?.forceContextLoss();}
}
function show(types){const active=document.querySelector('[data-car].active')?.dataset.car,large=document.getElementById('garageDetailCanvas'),source=cache.get(selected+':'+active);if(large&&source){large.width=source.width;large.height=source.height;large.getContext('2d').drawImage(source,0,0);large.setAttribute('aria-label',cars[active].name+' 확대 모델');large.classList.add('ready');}else if(large){large.classList.remove('ready');}const caption=document.getElementById('garageDetailCaption');if(caption&&active)caption.textContent=cars[active].name+' · '+partsFor(active).length+'개 부품 어셈블리';for(const type of types){const source=cache.get(selected+':'+type),canvas=document.querySelector(`[data-car="${type}"] canvas`);if(!canvas)continue;if(!source){canvas.classList.remove('ready');continue;}canvas.width=source.width;canvas.height=source.height;canvas.getContext('2d').drawImage(source,0,0);canvas.classList.add('ready');canvas.setAttribute('aria-label',`${cars[type].name} · ${selected==='exploded'?'부품 분해도':selected==='cockpit'?'운전석':selected==='rear'?'뒷모습':selected==='side'?'옆모습':selected==='top'?'윗모습':'앞모습'}`);}}
export function explodeCar(model){const parts=model.userData.parts;for(const [key,nodes] of Object.entries(parts)){const n=nodes[0];if(n.userData.exploded)continue;n.userData.exploded=true;const left=key.endsWith('Left')||/[FR]L$/.test(key),right=key.endsWith('Right')||/[FR]R$/.test(key),side=left?1:right?-1:0;if(/^brake[FR][LR]$/.test(key)||['engine','gearbox','rollcage','halo'].includes(key))continue;if(['roof','engineCover','hood','windscreen','rearWindow'].includes(key))n.position.y+=key==='roof'?1.05:.7;else if(key==='frontWing'||key==='frontBumper'||key==='nose')n.position.z+=.8;else if(key==='rearWing')n.position.z-=.7;else if(key==='rearFlap')n.position.y+=.35;else if(side)n.position.x+=side*(key.startsWith('wheel')?.65:key.startsWith('floor')?.45:.8);else if(key==='rearBumper'||key==='diffuser'||key==='exhaust')n.position.z-=.65;}model.updateMatrixWorld(true);}

export function invalidateCustomPreview(){for(const key of cache.keys())if(key.endsWith(':custom_gt'))cache.delete(key);}

export function refreshGarageDetail(){show([...document.querySelectorAll('[data-car]')].filter(c=>!c.hidden).map(c=>c.dataset.car));}

function fallbackPreviews(types){
 for(const b of document.querySelectorAll('[data-garage-view]')){b.disabled=true;b.title='3D 시점 변경에는 그래픽 가속이 필요해요.';}
 for(const type of types){const key=selected+':'+type;if(cache.has(key))continue;const image=new Image();image.onload=()=>{const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;canvas.getContext('2d').drawImage(image,0,0);cache.set(key,canvas);show(types);const label=document.querySelector(`[data-car="${type}"] canvas`);label?.setAttribute('aria-label',cars[type].name+' 기본 사양 정지 렌더');};image.src='./assets/models/'+type+'.webp?v=3';}
}

