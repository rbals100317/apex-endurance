import {vehicleDesigns} from './vehicle-designs.mjs';
import {cabinIdentity} from './cabin-identity.mjs';
import {attackCaption} from './aether-attack.mjs';
import {aetherCabin,aetherWheel} from './aether-model.mjs';
import {singleSeaterFit} from './cockpit-fit.mjs';
import {isGT3,gt3Models,isSingleSeater,isElectric,bodyConfig} from './vehicle-types.mjs';
import {engineProfiles} from './powertrain.mjs';
import * as T from './three.module.js';
import {buildCabin,wheelFace} from './cabin-structure.mjs';
import {box,oval,tube,panel,part,bake} from './vehicle-geometry.mjs';
const carbon=new T.MeshStandardMaterial({color:0x121619,roughness:.64,metalness:.18,side:T.DoubleSide});
const suede=new T.MeshStandardMaterial({color:0x090b0e,roughness:.98}),metal=new T.MeshStandardMaterial({color:0x666d70,metalness:.85,roughness:.35});
export const cabins={formula:{eye:[0,singleSeaterFit.formula.eye,-.12],wheel:[0,.805,.48],dash:[0,.82,.7],fov:76},hypercar:{eye:[.18,1.04,-.22],wheel:[.18,.78,.34],dash:[.18,.85,.61],fov:73},gt3:{eye:[.32,1.205,-.19],wheel:[.32,.84,.35],dash:[.32,1.02,.8],fov:72}};
cabins.gt3_lambo={eye:[.30,1.01,-.18],wheel:[.30,.69,.36],dash:[.30,.85,.75],fov:74};
cabins.gt3_bmw={eye:[.33,1.16,-.43],wheel:[.33,.83,.13],dash:[.33,1.00,.59],fov:72};
cabins.indycar={eye:[0,singleSeaterFit.indycar.eye,-.12],wheel:[0,.75,.43],dash:[0,.83,.67],fov:76};
cabins.formula_e={eye:[0,singleSeaterFit.formula_e.eye,-.12],wheel:[0,.76,.43],dash:[0,.83,.67],fov:77};
for(const type of ['gt3_ferrari','gt3_amg','gt3_aston','wec_ferrari','wec_toyota','wec_cadillac','wec_porsche','wec_bmw','gt3_mclaren','gt3_audi','gt3_mustang','custom_gt']){const c=bodyConfig(type),gt=isGT3(type),x=gt?.31:.18;cabins[type]={eye:[x,c.top-(gt?.195:.075),-.22],wheel:[x,c.top-.54,.31],dash:[x,c.top-.34,.70],fov:gt?73:75};}
cabins.aether={eye:[0,.925,-.23],wheel:[0,.71,.39],dash:[0,.67,.64],fov:79};
for(const [type,design] of Object.entries(vehicleDesigns)){const c=cabins[type],wf=design.glass[2];c.dash[1]=design.glass[0]-.045;c.dash[2]=wf-.21;c.wheel[1]=c.dash[1]-.20;c.wheel[2]=wf-.44;c.eye[2]=design.roof[2]-.44;}
export function createCockpit(type){
 const c=cabins[type],root=new T.Group(),fixed=new T.Group(),steering=new T.Group();root.name=type+' physical cockpit';root.add(fixed,steering);const closed=!isSingleSeater(type);
 if(type==='aether')aetherCabin(fixed,c,{carbon,suede,metal});else {buildCabin(fixed,c,type,{carbon,suede,metal});cabinIdentity(fixed,c,type,{carbon,suede,metal});}
 steering.position.set(...c.wheel);steering.rotation.order='YXZ';steering.rotation.x=-.15;
 if(type==='aether')aetherWheel(steering,{carbon,suede,metal});else wheelFace(steering,type,{carbon,suede,metal});
 // Gloved hands stay on the rotating wheel. Never place a helmet in the driver's eye.
 const gloves=new T.MeshStandardMaterial({color:0xc3c8c4,roughness:.91});for(const s of [-1,1]){oval(steering,gloves,[s*.19,-.006,-.032],[.037,.066,.044],[0,0,s*.13]);box(steering,suede,[s*.198,-.055,-.038],[.053,.055,.052],[0,0,s*.15]);}
 const hidden=[];const suit=new T.MeshStandardMaterial({color:0x273038,roughness:.93});
 oval(fixed,suit,[c.eye[0],.73,c.eye[2]-.19],[.20,.25,.15]);
 const head=new T.Group();root.add(head);oval(head,gloves,[c.eye[0],c.eye[1]-(closed?.04:.02),c.eye[2]-.19],[.15,closed?.14:.175,.17]);oval(head,new T.MeshStandardMaterial({color:0x101b24,metalness:.55,roughness:.16}),[c.eye[0],c.eye[1]+.01,c.eye[2]-.032],[.137,.05,.018]);hidden.push(head);
 for(const s of [-1,1])tube(fixed,suit,[[c.eye[0]+s*.17,.85,c.eye[2]-.17],[c.eye[0]+s*.24,.66,c.eye[2]+.17],[c.wheel[0]+s*.20,c.wheel[1]-.055,c.wheel[2]-.10]],.043);
 bake(fixed);bake(steering);
 let ctx=null,texture=null,screen=null;if(typeof document!=='undefined'){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;ctx=canvas.getContext('2d');texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:texture,toneMapped:false});const parent=isGT3(type)?fixed:steering,p=isGT3(type)?[...c.dash]:[0,.025,-.038];if(isGT3(type))p[2]-=.23;screen=part(parent,new T.PlaneGeometry(isGT3(type)?.3:.18,isGT3(type)?.15:.09),m,p,[1,1,1],[0,Math.PI,0]);screen.name='live gear speed rpm display';}
 const leds=[];for(let i=0;i<12;i++){const m=new T.MeshBasicMaterial({color:0x152128,toneMapped:false}),parent=isGT3(type)?fixed:steering,p=isGT3(type)?[c.dash[0]+(i-5.5)*.023,c.dash[1]+.087,c.dash[2]-.232]:[(i-5.5)*.025,.103,-.043];const o=box(parent,m,p,[.013,.009,.008]);leds.push(o);}
 let accumulator=1,displayState=null;
 function update(v,dt,displayVisible=true){steering.rotation.z=-(v.steering||0)*(isGT3(type)?2.05:1.55);if(!displayVisible){accumulator=1;return;}accumulator+=dt;if(accumulator<1/15)return;accumulator=0;const speed=Math.round(Math.abs(v.speed)*3.6),profile=type==='custom_gt'?engineProfiles[({v6:'gt3_ferrari',v8:'gt3_amg',v10:'gt3_lambo',v12:'custom_v12'})[v.spec.customEngine]||'gt3_ferrari']:engineProfiles[type],gear=v.gear??(v.speed<1?'N':Math.min(profile.gears.length,Math.floor(speed/(type==='formula'?43:50))+1)),band=type==='formula'?43:50,rpm=Number.isFinite(v.rpm)?Math.min(1,v.rpm/profile.redline):v.speed<1?.12:Math.min(1,.42+(speed%band)/band*.58),rpmReadout=Math.round(rpm*profile.redline/100)*100;if(displayState&&displayState.speed===speed&&displayState.gear===gear&&displayState.rpmReadout===rpmReadout&&displayState.pitState===v.pitState&&displayState.soc===Math.round((v.aether?.soc??1)*100)&&displayState.power===Math.round((v.aether?.outputPS||0)/10)&&displayState.attack===attackCaption(v))return;displayState={speed,gear,rpm,rpmReadout,pitState:v.pitState,soc:Math.round((v.aether?.soc??1)*100),power:Math.round((v.aether?.outputPS||0)/10),attack:attackCaption(v)};leds.forEach((o,i)=>o.material.color.setHex(i<rpm*12?(i<4?0x5cda87:i<8?0xf6d66f:0x6e9eff):0x10191b));if(!ctx)return;ctx.fillStyle='#050a0c';ctx.fillRect(0,0,512,256);ctx.fillStyle=v.attack?.active?'#ffb34e':'#bac6cb';ctx.font='500 22px sans-serif';ctx.textAlign='left';ctx.fillText(type==='aether'?attackCaption(v):isElectric(type)?'GEN3 / ELECTRIC':type==='indycar'?'IR-18 / AEROSCREEN':type==='formula'?'APX / HYBRID':'APX / RACE SYSTEMS',20,30);ctx.fillStyle='#f5f9fb';ctx.font='700 144px monospace';ctx.fillText(String(gear),26,171);ctx.font='600 62px monospace';ctx.textAlign='right';ctx.fillText(String(speed).padStart(3,'0'),487,125);ctx.font='24px sans-serif';ctx.fillText('KM/H',485,162);ctx.fillStyle=v.pitState==='track'?'#7dcbb5':'#f2bc66';ctx.textAlign='left';ctx.font='24px monospace';ctx.fillText(v.pitState==='track'?isElectric(type)?'RACE   '+Math.round((v.brakeInput||0)*100)+'% REGEN':type==='aether'?'PACK '+Math.round((v.aether?.soc??1)*100)+'%  '+Math.round(v.aether?.outputPS||0)+' PS':'RACE   '+rpmReadout+' RPM':'PIT   100 KM/H',22,225);texture.needsUpdate=true;}
 return {root,steering,hidden,eye:new T.Vector3(...c.eye),fov:c.fov,update,get displayState(){return displayState;},leds,screen};
}
export function setCockpitView(model,enabled){const u=model.userData;if(u.cockpitActive===enabled)return;u.cockpitActive=enabled;for(const o of u.hideInCockpit||[])o.visible=!enabled&&!o.userData.detached;if(u.cockpit)u.cockpit.root.visible=true;}
export function cockpitPose(model){model.updateMatrixWorld(true);const eye=model.userData.cockpit.eye.clone().applyMatrix4(model.matrixWorld),forward=new T.Vector3(0,-.032,1).transformDirection(model.matrixWorld),up=new T.Vector3(0,1,0).transformDirection(model.matrixWorld);return {eye,look:eye.clone().addScaledVector(forward,30),up};}

