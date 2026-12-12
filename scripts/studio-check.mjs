import fs from 'node:fs';
import {chromium} from 'playwright';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';
const openTypes=['gt3_bmw','gt3_amg','wec_porsche',...JSON.parse(fs.readFileSync('scripts/open-model-sources.json','utf8')).map(e=>e.type)];
const server=spawn(process.execPath,['scripts/serve.mjs'],{stdio:'inherit'});let browser;const errors=[];
const watchdog=setTimeout(()=>{server.kill();process.exit(1);},600000);watchdog.unref();
try{
 for(let i=0;i<50;i++){try{await fetch('http://127.0.0.1:4173');break;}catch{await new Promise(r=>setTimeout(r,100));}}
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4173/three.module.js');
 const checks=await page.evaluate(async()=>{
  const T=await import('/three.module.js'),{preloadStudioCars,studioCatalog}=await import('/studio-assets.mjs'),{makeCar,applyVehicleDamage,updateTyreVisuals}=await import('/vehicles.mjs'),{EnduranceSim}=await import('/endurance-sim.mjs'),{preset,buildTrack}=await import('/track.mjs');
  const {setCockpitView,cockpitPose}=await import('/cockpit.mjs');
  await preloadStudioCars();const results=[];
  for(const type of Object.keys(studioCatalog)){
   const car=makeCar(type,0xffffff,0),other=makeCar(type,0xffffff,1),size=new T.Box3().setFromObject(car).getSize(new T.Vector3());
   const outsideHidden=!car.userData.cockpit.root.visible;setCockpitView(car,true);const insideVisible=car.userData.cockpit.root.visible,pose=cockpitPose(car);const ray=new T.Raycaster(pose.eye,pose.look.clone().sub(pose.eye).normalize(),.05,3.5),occluder=ray.intersectObject(car,true).find(hit=>{for(let o=hit.object;o;o=o.parent)if(!o.visible||o===car.userData.cockpit.root)return false;const m=Array.isArray(hit.object.material)?hit.object.material[hit.face.materialIndex]:hit.object.material;return m&&!m.transparent&&m.opacity>.95;});const cockpitSightline={clear:!occluder,mesh:occluder?.object.name,distance:occluder?.distance};setCockpitView(car,false);const cockpitVisibility=outsideHidden&&insideVisible&&!car.userData.cockpit.root.visible&&pose.eye.toArray().every(Number.isFinite);
   const wheelGeometry=car.userData.wheels.map(w=>{const box=new T.Box3().setFromObject(w.userData.spin);return {hub:w.position.toArray(),size:box.getSize(new T.Vector3()).toArray(),offset:box.getCenter(new T.Vector3()).distanceTo(w.getWorldPosition(new T.Vector3()))};});
   const triangles=car.levels.map(({object})=>{let count=0;object.traverse(o=>{if(o.isMesh)count+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;});return count;});
   const sim=new EnduranceSim(buildTrack(preset('speed')),{car:type,count:0,difficulty:.9,duration:720,weather:'clear',compound:'medium',wearRate:1,steering:'easy',seed:42});
   car.userData.cockpit.update(sim.player,1/15,true);
   const first=car.userData.deformables[0],second=other.userData.deformables[0],untouched=Array.from(second.mesh.geometry.attributes.position.array);
   sim.player.damage.front=.55;sim.player.damageRevision++;sim.player.detached.hood=true;applyVehicleDamage(car,sim.player);updateTyreVisuals(car,sim.player);
   let finite=true;car.traverse(o=>{if(o.geometry)for(const v of o.geometry.attributes.position.array)if(!Number.isFinite(v))finite=false;});
   const independent=untouched.every((v,i)=>v===second.mesh.geometry.attributes.position.array[i]);
   results.push({type,cockpitSightline,wheelGeometry,edition:car.userData.studioEdition,size:size.toArray(),triangles,wheels:car.userData.wheels.length,spin:car.userData.animatedWheels.every(w=>w.userData.spin.children.length>0),finite,independent,detached:car.userData.parts.hood.every(p=>!p.visible),cockpit:!!car.userData.cockpit,cockpitVisibility});
  }return results;
 });
 console.log('STUDIO_MODEL_CHECKS',JSON.stringify(checks));
 assert.deepEqual(checks.map(c=>c.type).sort(),openTypes.sort());
 for(const c of checks){assert.equal(c.edition,10);assert.ok(c.cockpitSightline.clear,c.type+' cockpit forward visibility: '+c.cockpitSightline.mesh);assert.equal(c.wheels,4);for(const w of c.wheelGeometry){assert.ok(Math.abs(w.hub[0])>.6&&Math.abs(w.hub[2])>.7,c.type+' wheel placement');assert.ok(w.size[0]>.1&&w.size[0]<.7&&w.size[1]>.4&&w.size[1]<.9&&w.size[2]>.4&&w.size[2]<.9,c.type+' wheel dimensions');assert.ok(w.offset<.12,c.type+' wheel rotation centre');}assert.ok(c.spin&&c.finite&&c.independent&&c.detached&&c.cockpit&&c.cockpitVisibility,c.type);assert.ok(c.size[2]>4.0&&c.size[2]<5.7,c.type+' scale');assert.ok(c.size[1]>1&&c.size[1]<1.7,c.type+' height');assert.ok(c.triangles[0]<250000&&c.triangles[0]>c.triangles[1]*1.5&&c.triangles[1]>c.triangles[2]*1.5,c.type+' LOD budgets');}
 // The public catalogue must offer the exact input mesh and editable project
 // for every playable Blender model, including the explicitly labelled variants.
 await page.goto('http://127.0.0.1:4173/models.html');
 await page.waitForFunction(()=>document.querySelectorAll('#cards article').length>0);
 const links=await page.locator('#cards article').evaluateAll(cards=>cards.map(card=>{
  const [source,zip]=card.querySelectorAll('a');
  return {id:card.id,source:source.href,zip:zip.getAttribute('href')};
 }));
 const files=JSON.parse(fs.readFileSync('dist/assets/sources/index.json','utf8'));
 assert.deepEqual(links.map(v=>v.id).sort(),openTypes.sort());
 for(const {id,source,zip} of links){
  assert.equal(source,files[id].url,id+' source');
  assert.equal(zip,'./assets/sources/'+id+'.zip');
  assert.equal(fs.statSync('dist/'+zip).size,files[id].size,id+' ZIP');
 }
 assert.deepEqual(errors,[]);console.log('STUDIO_CHECK_PASS',links.length,'models and downloads');
}finally{await browser?.close();server.kill();clearTimeout(watchdog);}
