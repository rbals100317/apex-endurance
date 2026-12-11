import fs from 'node:fs';import {chromium} from 'playwright';import {spawn} from 'node:child_process';import assert from 'node:assert/strict';
const output=process.env.MODEL_OUTPUT||'../work/studio-review';fs.mkdirSync(output,{recursive:true});
const server=spawn(process.execPath,['scripts/serve.mjs'],{stdio:'inherit'});let browser;
const timeout=setTimeout(()=>{server.kill();process.exit(1);},600000);timeout.unref();
try{
 for(let i=0;i<50;i++){try{await fetch('http://127.0.0.1:4173');break;}catch{await new Promise(r=>setTimeout(r,100));}}
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const page=await browser.newPage({viewport:{width:1200,height:720}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4173/three.module.js');
 await page.setContent('<style>body{margin:0;background:#15191d}canvas{display:block}</style>');
 for(const type of (process.env.STUDIO_TYPES?process.env.STUDIO_TYPES.split(','):await page.evaluate(async()=>Object.keys((await import('/studio-assets.mjs')).studioCatalog))))for(const view of (process.env.MODEL_VIEWS||'front,rear,side').split(',')){
  const result=await page.evaluate(async({type,view,noShadows,surface})=>{
   const T=await import('/three.module.js'),{loadStudioCar,makeStudioCar}=await import('/studio-assets.mjs'),{studioEnvironment,contactShadow}=await import('/render-finish.mjs'),{setCockpitView,cockpitPose}=await import('/cockpit.mjs');
   await loadStudioCar(type);const car=makeStudioCar(type,0,{preview:true}),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});if(surface)car.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];o.material=mats.map(m=>{if(surface==='unlit')return new T.MeshBasicMaterial({color:m.color,map:m.map,side:T.DoubleSide,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest});m.normalMap=null;m.bumpMap=null;m.metalness=.1;m.roughness=.6;return m;});if(o.material.length===1)o.material=o.material[0];});renderer.setSize(1200,720);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
   document.body.replaceChildren(renderer.domElement);const scene=new T.Scene();scene.background=new T.Color(0x15191d);const environment=studioEnvironment(renderer);scene.environment=environment.texture;scene.add(car,new T.HemisphereLight(0xe1ebf5,0x1c2229,.8));
   for(const [position,power,color] of [[[3,6,5],3,0xffeddb],[[-5,4,-3],2,0xd5e8ff]]){const light=new T.DirectionalLight(color,power);light.position.set(...position);light.castShadow=true;light.shadow.mapSize.set(2048,2048);light.shadow.camera.left=light.shadow.camera.bottom=-5;light.shadow.camera.right=light.shadow.camera.top=5;light.shadow.camera.far=30;light.shadow.bias=-.0002;light.shadow.normalBias=.025;scene.add(light);}
   const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x20272e,roughness:.48,metalness:.15}));floor.rotation.x=-Math.PI/2;floor.position.y=-.01;floor.receiveShadow=true;scene.add(floor,contactShadow());const cam=new T.PerspectiveCamera(34,1200/720,.05,100);
   cam.position.set(...(view==='rear'?[-5,2.45,-6.2]:view==='side'?[8,1.4,.05]:[5,2.45,6.2]));cam.lookAt(0,.63,0);if(view==='cockpit'){setCockpitView(car,true);const pose=cockpitPose(car);cam.position.copy(pose.eye);cam.lookAt(pose.look);cam.fov=car.userData.cockpit.fov;cam.updateProjectionMatrix();}if(noShadows)car.traverse(o=>o.castShadow=false);renderer.render(scene,cam);
   const size=new T.Box3().setFromObject(car).getSize(new T.Vector3());
   const metrics={type,view,triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls,wheels:car.userData.wheels.length,edition:car.userData.studioEdition,size:size.toArray()};window.review={car,scene,renderer};return metrics;
  },{type,view,noShadows:process.env.REVIEW_NO_SHADOWS==='1',surface:process.env.REVIEW_SURFACE||''});
  assert.equal(result.wheels,4);assert.equal(result.edition,6);assert.ok(result.triangles<250000,'triangle budget');assert.ok(result.size[2]>4.4&&result.size[2]<5.7,'full-length body, no quantization clipping');assert.ok(result.size[1]>1&&result.size[1]<1.7,'roof height');console.log(JSON.stringify(result));await page.screenshot({path:output+'/'+type+'-'+view+'.jpg',type:'jpeg',quality:92,timeout:60000});
  await page.evaluate(()=>{window.review.renderer.dispose();window.review.renderer.forceContextLoss();});
 }
 assert.deepEqual(errors,[]);console.log('STUDIO_REVIEW_PASS');
}finally{await browser?.close();server.kill();clearTimeout(timeout);}
