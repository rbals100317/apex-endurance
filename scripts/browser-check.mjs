import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const server=spawn(process.execPath,['scripts/serve.mjs'],{stdio:'inherit'});
const errors=[];let browser,page;
const watchdog=setTimeout(()=>{console.error('BROWSER_TIMEOUT');server.kill();process.exit(1);},300000);watchdog.unref();
async function shot(page,name){try{console.log('SCREENSHOT_'+name+'='+(await page.screenshot({type:'jpeg',quality:60,scale:'css',timeout:12000})).toString('base64'));}catch(e){console.log('SCREENSHOT_UNAVAILABLE '+name+' '+e.message.split('\n')[0]);}}
try{
 for(let i=0;i<50;i++){try{await fetch('http://127.0.0.1:4173');break;}catch{await new Promise(r=>setTimeout(r,100));}}
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:.5});page.setDefaultTimeout(20000);page.on('pageerror',e=>{if(errors.length<10)errors.push(e.stack||String(e));});
 await page.goto('http://127.0.0.1:4173',{waitUntil:'networkidle'});await page.locator('#endStart').waitFor();await page.waitForFunction(()=>document.getElementById('endShowroom').dataset.modelState==='ready',{},{timeout:60000});
 assert.equal(await page.locator('#endGraphicsError').isVisible(),false);
 const lobby=await page.locator('#enduranceLobby').boundingBox();assert.ok(lobby.width>=1279&&lobby.height===800);
 assert.equal(await page.locator('[data-choice]').count(),38);assert.equal(await page.locator('[data-car="formula"], [data-car="indycar"], #customControls, #aetherAttack').count(),0);await shot(page,'LOBBY');
 for(const [filter,count] of [['new',6],['studio',32],['all',38]]){
  await page.locator('#endFilters [data-class="'+filter+'"]').click();assert.equal(await page.locator('[data-choice]').count(),count);
 }
 const selected=process.env.TEST_CAR||'peugeot9x8';await page.locator('[data-choice="'+selected+'"]').click();await page.waitForFunction(type=>{const c=document.getElementById('endShowroom');return c.dataset.modelType===type&&c.dataset.modelState==='ready';},selected,{timeout:60000});await page.locator('#enduranceLobby').evaluate(el=>el.scrollTop=0);await shot(page,'SELECTED_CAR');
 for(const key of await page.locator('#endCircuit option').evaluateAll(opts=>opts.map(o=>o.value))){await page.locator('#endCircuit').selectOption(key);assert.ok((await page.locator('#endTrackInfo').textContent()).includes('km'));assert.ok((await page.locator('#endTrackMap path').getAttribute('d')).length>100);}
 await page.locator('#endCount').selectOption('7');await page.locator('#endCircuit').selectOption(process.env.TEST_CIRCUIT||'fuji');await page.locator('#endDuration').selectOption('180');
 await page.setViewportSize({width:960,height:640});await page.locator('#endStart').click();await page.locator('#enduranceLobby').waitFor({state:'hidden',timeout:60000});console.log('RACE_INITIAL',await page.locator('#raceHUD').innerText(), 'paused',await page.locator('#pauseOverlay').isVisible());if(await page.locator('#pauseOverlay').isVisible())await page.locator('#resumeBtn').click();await shot(page,'GRID');await page.locator('#startLights').waitFor({state:'hidden',timeout:120000});
 assert.equal(await page.locator('#vehicleInspector').isVisible(),false);assert.equal(await page.locator('#leaderboard').isVisible(),false);assert.equal(await page.locator('#endStatus').isVisible(),false);
 await page.keyboard.press('e');await page.locator('#endPilot').click();await page.waitForFunction(()=>document.getElementById('endPilot').getAttribute('aria-pressed')==='true');
 await page.waitForFunction(()=>Number(document.getElementById('speed').textContent)>0);
 await page.locator('#endStatusBtn').click();await page.locator('#endMap').click();await page.locator('#leaderboard').waitFor();
 assert.ok((await page.locator('#leaderboard .driver').allTextContents()).includes('유우리'));await page.locator('#endMap').click();await page.locator('#endStatusBtn').click();
 await page.locator('#endStatusBtn').click();await page.locator('#endStatus').waitFor();await page.locator('#endPace').selectOption('eco');assert.ok((await page.locator('#statusEngine').textContent()).includes('°C'));
 await page.locator('#endStrategyBtn').click();assert.equal(await page.locator('#endStatus').isVisible(),false);assert.equal(await page.locator('#endStrategy').isVisible(),true);
 await page.locator('#endWork').selectOption('repair');await page.locator('#endPitFuel').selectOption('70');await page.locator('#endPitRequest').click();assert.equal(await page.locator('#endStrategy').isVisible(),false);
 await page.locator('#endStatusBtn').click();await page.keyboard.press('Escape');assert.equal(await page.locator('#endStatus').isVisible(),false);assert.equal(await page.locator('#pauseOverlay').isVisible(),false);
 await page.keyboard.press('Escape');await page.locator('#pauseOverlay').waitFor();await page.locator('#resumeBtn').click();
 await page.setViewportSize({width:390,height:844});await page.locator('#endStatusBtn').click();const drawer=await page.locator('#endStatus').boundingBox();assert.ok(drawer.x>=0&&drawer.x+drawer.width<=390);assert.ok(drawer.y+drawer.height<=844);
 await page.locator('#pauseBtn').click();await shot(page,'MOBILE');assert.deepEqual(errors,[]);console.log('BROWSER_PASS: lobby, WebGL models, race, AI, drawers, pit settings, Escape, mobile; no runtime errors');
}catch(e){console.error('BROWSER_FAIL',e);console.error('PAGE_ERRORS',errors);if(page)await shot(page,'FAILURE').catch(()=>{});process.exitCode=1;}finally{await Promise.race([browser?.close(),new Promise(r=>setTimeout(r,10000))]);server.kill();clearTimeout(watchdog);setTimeout(()=>process.exit(process.exitCode||0),250);}
