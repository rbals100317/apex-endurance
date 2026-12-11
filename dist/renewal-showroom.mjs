import * as T from './three.module.js';
import {makeCar} from './vehicles.mjs';
import {studioCatalog,loadStudioCar} from './studio-assets.mjs';
import {vehicleSpecs} from './vehicle-types.mjs';

import {studioEnvironment,contactShadow} from './render-finish.mjs';
import {PhotographicRenderer} from './photographic-renderer.mjs';
const $=id=>document.getElementById(id);
export class Showroom{
 constructor(canvas,isActive){
  this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=.95;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.shadowMap.autoUpdate=false;
  this.scene=new T.Scene();this.scene.background=new T.Color(0x101317);this.scene.fog=new T.FogExp2(0x101317,.035);this.camera=new T.PerspectiveCamera(34,1,.05,150);this.environment=studioEnvironment(this.renderer);this.scene.environment=this.environment.texture;this.scene.add(new T.HemisphereLight(0xc9d9e8,0x141c20,.8));
  for(const [x,y,z,c,i] of [[-5,7,3,0xffead4,3.4],[5,4,-4,0xc8e2ff,2.5],[1,5,7,0xffffff,1.2]]){const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);l.castShadow=i>3;l.shadow.mapSize.set(2048,2048);l.shadow.camera.left=l.shadow.camera.bottom=-6;l.shadow.camera.right=l.shadow.camera.top=6;l.shadow.normalBias=.025;l.shadow.bias=-.0002;l.shadow.camera.far=30;this.scene.add(l);}
  const floor=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({color:0x23282c,roughness:.36,metalness:.38}));floor.rotation.x=-Math.PI/2;floor.position.y=-.012;floor.receiveShadow=true;this.scene.add(floor,contactShadow());
  const ring=new T.Mesh(new T.RingGeometry(3.6,3.615,160),new T.MeshBasicMaterial({color:0x9caaab,transparent:true,opacity:.28}));ring.rotation.x=-Math.PI/2;ring.position.y=.002;this.scene.add(ring);
  const stripMaterial=new T.MeshBasicMaterial({color:0xf3e3cb,toneMapped:false});stripMaterial.color.multiplyScalar(1.8);for(let i=0;i<5;i++){const strip=new T.Mesh(new T.BoxGeometry(.035,.025,14),stripMaterial);strip.position.set(-6+i*3,6.5,0);this.scene.add(strip);}
  this.finish=new PhotographicRenderer(this.renderer);this.finish.setQuality('high');this.angle=.77;this.reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;this.offset=0;this.targetAngle=.77;this.isActive=isActive;this.last=0;
  let pointer;canvas.addEventListener('pointerdown',e=>{pointer=e.clientX;canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(pointer===undefined)return;this.targetAngle-=(e.clientX-pointer)*.008;pointer=e.clientX;});for(const type of ['pointerup','pointercancel'])canvas.addEventListener(type,()=>pointer=undefined);
  this.resize=()=>{const r=canvas.getBoundingClientRect();if(r.width<=0||r.height<=0)return;this.renderer.setSize(r.width,r.height,false);this.camera.aspect=r.width/r.height;this.camera.updateProjectionMatrix();this.dirty=true;};new ResizeObserver(this.resize).observe(canvas);this.resize();
  const frame=now=>{requestAnimationFrame(frame);if(!this.isActive()||!this.car)return;if(now-this.last<1000/40||!this.dirty&&Math.abs(this.targetAngle-this.angle)<.0003)return;this.last=now;this.angle+=(this.targetAngle-this.angle)*(this.reduceMotion?1:.09);const endurance=canvas.id==='endShowroom',distance=endurance?9.2:7.9;this.camera.position.set(Math.sin(this.angle)*distance,endurance?2.9:2.65,Math.cos(this.angle)*distance);this.camera.lookAt(0,.72,0);const r=canvas.getBoundingClientRect();this.camera.setViewOffset(r.width,r.height,-r.width*(canvas.id==='endShowroom'?.03:.16),0,r.width,r.height);this.finish.render(this.scene,this.camera);this.dirty=false;};requestAnimationFrame(frame);
 }
 async setCar(type){if((this.type===type&&this.requestedType===type))return;this.requestedType=type;const canvas=this.renderer.domElement,status=document.getElementById(canvas.id==='endShowroom'?'endGraphicsError':'graphicsMessage');canvas.dataset.modelState='loading';if(this.car){this.car.visible=false;this.dirty=true;}if(status){status.textContent='차량을 불러오는 중…';status.hidden=false;}try{if(studioCatalog[type])await loadStudioCar(type);}catch(error){if(this.requestedType!==type)return;canvas.dataset.modelState='failed';if(status)status.textContent='차량을 불러오지 못했어요. 다른 차량을 선택한 뒤 다시 시도해 주세요.';console.warn(error);return;}if(this.requestedType!==type)return;if(status)status.hidden=true;if(this.car){this.scene.remove(this.car);const geometries=new Set();this.car.traverse(o=>{if(o.geometry)geometries.add(o.geometry);});geometries.forEach(g=>g.dispose());for(const key of ['paint','trim','brake','attackLamp'])this.car.userData[key]?.dispose();}
  this.type=type;this.car=makeCar(type,vehicleSpecs[type].color,0,{preview:true,custom:(null)});this.scene.add(this.car);this.dirty=true;this.renderer.shadowMap.needsUpdate=true;canvas.dataset.modelState='ready';canvas.dataset.modelType=type;canvas.dataset.modelEdition=String(this.car.userData.studioEdition||5);
 }
}

