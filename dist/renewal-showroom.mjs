import * as T from './three.module.js';
import {makeCar} from './vehicles.mjs';
import {vehicleSpecs,categoryFor} from './vehicle-types.mjs';
import {preset} from './track.mjs';
import {readCustom} from './custom-car.mjs';
import {studioEnvironment,contactShadow} from './render-finish.mjs';
import {PhotographicRenderer} from './photographic-renderer.mjs';
const $=id=>document.getElementById(id);
const circuits=[['yas','YAS MARINA','아부다비 · 아랍에미리트'],['spa','SPA-FRANCORCHAMPS','스파 · 벨기에'],['redbull','RED BULL RING','슈필베르크 · 오스트리아'],['monza','MONZA','몬차 · 이탈리아'],['nordschleife','NORDSCHLEIFE','뉘르부르크 · 독일'],['silverstone','SILVERSTONE','실버스톤 · 영국'],['singapore','MARINA BAY','싱가포르']];
const carTypes=Object.keys(vehicleSpecs);
function mapSVG(key){const data=preset(key),p=data.points,x=p.map(p=>p.x),z=p.map(p=>p.z),minX=Math.min(...x),minZ=Math.min(...z),scale=92/Math.max(Math.max(...x)-minX,Math.max(...z)-minZ),w=(Math.max(...x)-minX)*scale,h=(Math.max(...z)-minZ)*scale;
 return `<svg viewBox="0 0 110 110" aria-hidden="true"><path d="${p.map((v,i)=>`${i?'L':'M'}${((v.x-minX)*scale+(110-w)/2).toFixed(2)},${((v.z-minZ)*scale+(110-h)/2).toFixed(2)}`).join('')}Z"/></svg>`;}
export function initLaunchpad(api){
 const root=document.createElement('section');root.id='launchpad';root.setAttribute('aria-label','APEX 주행 로비');
 root.innerHTML=`<div class="showroom-stage"><img id="showroomFallback" src="./assets/showroom-mclaren.webp" alt="McLaren 720S GT3 게임 모델 렌더"><canvas id="showroomCanvas" aria-label="선택 차량 3D 미리보기 · 드래그하여 회전"></canvas></div><div class="showroom-shade"></div>
 <div class="lobby-header"><a class="lobby-brand" href="#" aria-label="APEX 홈"><span class="apex-symbol">A</span>APEX<span class="lobby-brand-sub">CIRCUIT<br>STUDIO</span></a><nav aria-label="주 메뉴"><button id="lobbyGarage">차량 · 세팅</button><button id="lobbyEditor">서킷 에디터</button><button id="lobbyHelp">조작법</button></nav><span class="edition">REFINED / R3</span></div>
 <div class="lobby-title"><p class="eyebrow"><span></span> THE NEXT LAP IS YOURS</p><h1>CHASE<br>THE <em>APEX.</em></h1><p class="lobby-copy">빛이 바뀌고, 엔진이 깨어나는 순간.<br>당신만의 레이싱 라인을 찾아.</p><div class="lobby-actions"><button id="lobbyDrive" class="drive-button"><span class="play-icon"></span>주행 시작</button><button id="lobbyExplore" class="outline-button">서킷 둘러보기</button></div><p class="controls-note"><kbd>WASD</kbd> 주행 <span>·</span> <kbd>C</kbd> 시점 변경</p></div>
 <div class="model-meta"><span id="lobbyCategory">GT3 / GRAND TOURING</span><h2 id="lobbyCarName"></h2><div class="car-switch"><button id="previousCar" aria-label="이전 차량">‹</button><span id="carCounter"></span><button id="nextCar" aria-label="다음 차량">›</button><label class="sr-only" for="lobbyCarSelect">차량 선택</label><select id="lobbyCarSelect"></select></div><div class="model-caption">드래그하여 차량 회전</div><p id="graphicsMessage" role="status" hidden></p></div>
 <div class="circuit-dock"><div class="dock-heading"><div><span class="eyebrow">SELECT YOUR CIRCUIT</span><h2>오늘의 무대</h2></div><span id="selectedCircuitInfo"></span><button id="allCircuits">직접 서킷 설계</button></div><div id="lobbyCircuits" class="circuit-strip"></div></div>
 <div class="lobby-footer"><span>20 CARS <i>/</i> 7 REAL-WORLD CIRCUITS <i>/</i> YOUR OWN LINE</span><span>실제 서킷 기반의 근사 구현</span></div>`;
 document.body.append(root);document.body.classList.add('home-mode');
 $('lobbyCarSelect').innerHTML=carTypes.map(k=>`<option value="${k}">${vehicleSpecs[k].name}</option>`).join('');
 $('lobbyCircuits').innerHTML=circuits.map(([key,name,place])=>`<button class="circuit-card" data-circuit="${key}">${mapSVG(key)}<span><strong>${name}</strong><small>${place}</small></span><b class="track-check">✓</b></button>`).join('');
 let showroom,active=true,selected=api.state().car;
 function show(){root.inert=false;api.editor();root.hidden=false;active=true;document.body.classList.add('home-mode');update();showroom?.resize();}
 function hide(){root.inert=false;active=false;root.hidden=true;document.body.classList.remove('home-mode');}
 function update(){const s=api.state();selected=s.car;const spec=vehicleSpecs[selected];$('lobbyCarName').textContent=spec.name;$('lobbyCategory').textContent=categoryFor(selected).toUpperCase()+' / '+(selected==='custom_gt'?'YOUR BUILD':'RACE COLLECTION');$('carCounter').textContent=String(carTypes.indexOf(selected)+1).padStart(2,'0')+' / '+carTypes.length;$('lobbyCarSelect').value=selected;
 $('selectedCircuitInfo').textContent=s.name+' · '+(s.length/1000).toFixed(3)+' km';for(const b of root.querySelectorAll('[data-circuit]')){b.classList.toggle('selected',b.dataset.circuit===s.circuit);b.setAttribute('aria-pressed',String(b.dataset.circuit===s.circuit));}showroom?.setCar(selected);if(!showroom){$('showroomFallback').src='./assets/models/'+selected+'.webp?v=3';$('showroomFallback').alt=spec.name+' 기본 사양 게임 모델 정지 렌더';}}
 function selectCar(type){api.selectCar(type);update();}
 $('lobbyCarSelect').onchange=e=>selectCar(e.target.value);$('previousCar').onclick=()=>selectCar(carTypes[(carTypes.indexOf(selected)+carTypes.length-1)%carTypes.length]);$('nextCar').onclick=()=>selectCar(carTypes[(carTypes.indexOf(selected)+1)%carTypes.length]);
 for(const b of root.querySelectorAll('[data-circuit]'))b.onclick=()=>{api.selectCircuit(b.dataset.circuit);update();};
 $('lobbyDrive').onclick=()=>{if(api.launch())hide();};$('lobbyGarage').onclick=()=>{api.setup();root.inert=true;};$('lobbyEditor').onclick=$('allCircuits').onclick=()=>{hide();api.editor();};$('lobbyExplore').onclick=()=>{hide();api.preview();};$('lobbyHelp').onclick=()=>$('helpBtn').click();
 document.querySelector('.brand').addEventListener('click',e=>{e.preventDefault();show();});root.querySelector('.lobby-brand').onclick=e=>e.preventDefault();
 const home=document.createElement('button');home.textContent='차고';home.id='homeBtn';home.className='nav';document.querySelector('header nav').prepend(home);home.onclick=show;
 $('launchRace').addEventListener('click',()=>{if($('setupOverlay').classList.contains('hidden'))hide();});$('closeSetup').addEventListener('click',()=>{root.inert=false;update();});document.addEventListener('visibilitychange',()=>showroom?.resize());
 try{showroom=new Showroom($('showroomCanvas'),()=>active&&!document.hidden&&$('setupOverlay').classList.contains('hidden')&&$('helpOverlay').classList.contains('hidden'));$('showroomFallback').hidden=true;}
 catch(error){console.warn('3D showroom unavailable',error);$('showroomCanvas').hidden=true;$('graphicsMessage').hidden=false;$('graphicsMessage').textContent='3D 주행에는 그래픽 가속이 필요해요. 현재는 선택 차량 기본 사양의 정지 화면입니다.';root.querySelector('.model-caption').hidden=true;root.classList.add('webgl-unavailable');$('lobbyDrive').disabled=true;$('lobbyDrive').title='브라우저에서 그래픽 가속을 켠 뒤 새로고침해 주세요.';$('lobbyExplore').disabled=true;}
 update();return {show,hide,update};
}
export class Showroom{
 constructor(canvas,isActive){
  this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=.95;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.shadowMap.autoUpdate=false;
  this.scene=new T.Scene();this.scene.background=new T.Color(0x101317);this.scene.fog=new T.FogExp2(0x101317,.035);this.camera=new T.PerspectiveCamera(34,1,.05,150);this.environment=studioEnvironment(this.renderer);this.scene.environment=this.environment.texture;this.scene.add(new T.HemisphereLight(0xc9d9e8,0x141c20,.8));
  for(const [x,y,z,c,i] of [[-5,7,3,0xffead4,3.4],[5,4,-4,0xc8e2ff,2.5],[1,5,7,0xffffff,1.2]]){const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);l.castShadow=i>3;l.shadow.mapSize.set(2048,2048);l.shadow.camera.left=l.shadow.camera.bottom=-6;l.shadow.camera.right=l.shadow.camera.top=6;l.shadow.normalBias=.018;this.scene.add(l);}
  const floor=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({color:0x23282c,roughness:.36,metalness:.38}));floor.rotation.x=-Math.PI/2;floor.position.y=-.012;floor.receiveShadow=true;this.scene.add(floor,contactShadow());
  const ring=new T.Mesh(new T.RingGeometry(3.6,3.615,160),new T.MeshBasicMaterial({color:0x9caaab,transparent:true,opacity:.28}));ring.rotation.x=-Math.PI/2;ring.position.y=.002;this.scene.add(ring);
  const stripMaterial=new T.MeshBasicMaterial({color:0xf3e3cb,toneMapped:false});stripMaterial.color.multiplyScalar(1.8);for(let i=0;i<5;i++){const strip=new T.Mesh(new T.BoxGeometry(.035,.025,14),stripMaterial);strip.position.set(-6+i*3,6.5,0);this.scene.add(strip);}
  this.finish=new PhotographicRenderer(this.renderer);this.finish.setQuality('high');this.angle=.77;this.reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;this.offset=0;this.targetAngle=.77;this.isActive=isActive;this.last=0;
  let pointer;canvas.addEventListener('pointerdown',e=>{pointer=e.clientX;canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(pointer===undefined)return;this.targetAngle-=(e.clientX-pointer)*.008;pointer=e.clientX;});for(const type of ['pointerup','pointercancel'])canvas.addEventListener(type,()=>pointer=undefined);
  this.resize=()=>{const r=canvas.getBoundingClientRect();if(r.width<=0||r.height<=0)return;this.renderer.setSize(r.width,r.height,false);this.camera.aspect=r.width/r.height;this.camera.updateProjectionMatrix();this.dirty=true;};new ResizeObserver(this.resize).observe(canvas);this.resize();
  const frame=now=>{requestAnimationFrame(frame);if(!this.isActive()||!this.car)return;if(now-this.last<1000/40||!this.dirty&&Math.abs(this.targetAngle-this.angle)<.0003)return;this.last=now;this.angle+=(this.targetAngle-this.angle)*(this.reduceMotion?1:.09);const endurance=canvas.id==='endShowroom',distance=endurance?9.2:7.9;this.camera.position.set(Math.sin(this.angle)*distance,endurance?2.9:2.65,Math.cos(this.angle)*distance);this.camera.lookAt(0,.72,0);const r=canvas.getBoundingClientRect();this.camera.setViewOffset(r.width,r.height,-r.width*(canvas.id==='endShowroom'?.03:.16),0,r.width,r.height);this.finish.render(this.scene,this.camera);this.dirty=false;};requestAnimationFrame(frame);
 }
 setCar(type){if(this.type===type&&type!=='custom_gt')return;if(this.car){this.scene.remove(this.car);const geometries=new Set();this.car.traverse(o=>{if(o.geometry)geometries.add(o.geometry);});geometries.forEach(g=>g.dispose());for(const key of ['paint','trim','brake','attackLamp'])this.car.userData[key]?.dispose();}
  this.type=type;this.car=makeCar(type,vehicleSpecs[type].color,0,{preview:true,custom:type==='custom_gt'?readCustom():null});this.scene.add(this.car);this.dirty=true;this.renderer.shadowMap.needsUpdate=true;
 }
}

