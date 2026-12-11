import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const output=process.env.CIRCUIT_OUTPUT||'../work/circuit-review';fs.mkdirSync(output,{recursive:true});
const server=spawn(process.execPath,['scripts/serve.mjs'],{stdio:'inherit'});let browser;
const watchdog=setTimeout(()=>{server.kill();process.exit(1);},900000);watchdog.unref();
try{
 for(let i=0;i<80;i++){try{await fetch('http://127.0.0.1:4173');break;}catch{await new Promise(r=>setTimeout(r,100));}}
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1200,height:760}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(180000);
 await page.goto('http://127.0.0.1:4173',{waitUntil:'networkidle'});
 assert.equal(await page.locator('#endCircuit option').count(),14);
 await page.evaluate(async()=>{document.getElementById('enduranceLobby').style.display='none';const c=document.createElement('canvas');c.id='circuitReview';c.style.cssText='position:fixed;inset:0;width:1200px;height:760px;z-index:999999';document.body.append(c);const {World}=await import('/world.mjs');window.circuitReviewWorld=new World(c,()=>{});});
 for(const key of (process.env.CIRCUIT_KEYS||'fuji,laguna,bathurst,spa,lemans,portimao,imola,roadamerica,redbull,monza,yas,nordschleife,silverstone,singapore').split(',')){
  const metrics=await page.evaluate(async key=>{const {preset,buildTrack}=await import('/track.mjs'),w=window.circuitReviewWorld,d=preset(key),t=buildTrack(d);w.build(t,d,{lighting:'day',quality:'high',weather:'clear'});w.mode='idle';w.renderer.setPixelRatio(1);w.renderer.setSize(1200,760,false);w.camera.aspect=1200/760;w.camera.fov=48;w.camera.updateProjectionMatrix();const f={fuji:.08,laguna:.57,bathurst:.4,spa:.12,lemans:.025,portimao:.01}[key]??.2,q=t.at(t.length*f);w.camera.position.copy(q.p).addScaledVector(q.normal,70).addScaledVector(q.tangent,-100);w.camera.position.y+=55;w.camera.lookAt(q.p.clone().addScaledVector(q.tangent,65));w.shadowFollow(q.p,true);w.sky.position.copy(w.camera.position);w.renderer.render(w.scene,w.camera);const info=w.circuitEnvironment.userData;return {key,trees:w.treeCount,obstacleFootprints:w.sceneryClearance.length,allFootprintsClear:w.sceneryClearance.every(p=>p.clearance>=p.radius+p.margin),terrainAdjusted:w.terrainStats.clearance.adjusted,length:t.length,elevation:t.maxH-t.minH,crosses:t.crosses,placements:info?.placements.length||0,clear:info?.placements.every(p=>p.clearance>=p.radius)??true,gravelTriangles:info?.gravelTriangles||0,spectators:info?.grandstandSpectators||0,triangles:w.renderer.info.render.triangles,calls:w.renderer.info.render.calls};},key);
  assert.equal(metrics.allFootprintsClear,true,key+' complete obstacle footprint');assert.equal(metrics.crosses,false,key+' crossing');assert.equal(metrics.clear,true,key+' scenery on road');assert.ok(metrics.placements>5,key+' facilities');assert.ok(metrics.gravelTriangles>0,key+' gravel');assert.ok(metrics.spectators>400,key+' grandstands');assert.ok(metrics.triangles>10000,key+' rendered world');
  console.log('CIRCUIT_REVIEW',JSON.stringify(metrics));await page.locator('#circuitReview').screenshot({path:output+'/'+key+'.jpg',type:'jpeg',quality:88,timeout:120000});
 }
 assert.deepEqual(errors,[]);console.log('CIRCUIT_REVIEW_PASS');
}finally{await browser?.close();server.kill();clearTimeout(watchdog);}
