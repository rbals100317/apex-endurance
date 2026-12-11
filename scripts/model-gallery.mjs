import fs from 'node:fs';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {catalog,additions} from '../dist/endurance-catalog.mjs';
const output=process.env.MODEL_OUTPUT; if(output)fs.mkdirSync(output,{recursive:true});
const all=process.env.MODEL_ALL==='1',expectedTypes=Object.keys(all?catalog:additions);
const server=spawn(process.execPath,['scripts/serve.mjs'],{stdio:'inherit'});
let browser;const timeout=setTimeout(()=>{server.kill();process.exit(1);},180000);timeout.unref();
try {
 for(let i=0;i<50;i++){try{await fetch('http://127.0.0.1:4173');break;}catch{await new Promise(r=>setTimeout(r,100));}}
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1050,height:Math.ceil(expectedTypes.length/3)*226},deviceScaleFactor:1});page.setDefaultTimeout(120000);
 await page.goto('http://127.0.0.1:4173/three.module.js');
 await page.setContent('<style>*{box-sizing:border-box}body{margin:0;background:#17232c;color:#edf4f7;font:13px Arial}#grid{display:grid;grid-template-columns:repeat(3,350px)}figure{margin:0;height:226px;border:1px solid #384951}canvas{display:block;width:348px;height:202px}figcaption{padding:4px 12px}</style><div id="grid"></div>');
 for(const view of (process.env.MODEL_VIEWS||'front,side,rear').split(',')){
 const report=await page.evaluate(async ({view,all})=>{
  const T=await import('/three.module.js'),{makeCar}=await import('/vehicles.mjs'),{additions,catalog}=await import('/endurance-catalog.mjs'),{vehicleSpecs}=await import('/vehicle-types.mjs');
  const canvas=document.createElement('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});renderer.setSize(696,404);renderer.setClearColor(0x17232c);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
  document.getElementById('grid').replaceChildren();const report=[];
  for(const [type] of Object.entries(all?catalog:additions)){
   const c=vehicleSpecs[type];await (await import('/studio-assets.mjs')).loadStudioCar(type);
   const scene=new T.Scene(),car=makeCar(type,c.color,1,{preview:true});
   scene.add(car,new T.HemisphereLight(0xdcecff,0x52626e,2.2));
   for(const [pos,power] of [[[3,6,4],3.1],[[-5,3,-3],1.7]]){const light=new T.DirectionalLight(0xffffff,power);light.position.set(...pos);scene.add(light);}
   const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x17232c,roughness:.85}));floor.rotation.x=-Math.PI/2;floor.position.y=.005;scene.add(floor);
   const cam=new T.PerspectiveCamera(36,696/404,.1,100);cam.position.set(...(view==='side'?[7.2,1.55,-.1]:view==='rear'?[-4.8,2.7,-5.8]:[4.8,2.7,5.8]));cam.lookAt(0,.53,0);renderer.render(scene,cam);
   const result=document.createElement('canvas');result.width=696;result.height=404;result.getContext('2d').drawImage(canvas,0,0);const fig=document.createElement('figure'),label=document.createElement('figcaption');label.textContent=c.name;fig.append(result,label);document.getElementById('grid').append(fig);
   report.push({type,triangles:renderer.info.render.triangles});
   const geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});for(const g of geometries)g.dispose();
   // Shared material geometry caches are reconstructed/reuploaded by Three on next use.
  }
  renderer.dispose();return report;
 },{view,all});
 assert.deepEqual(report.map(x=>x.type),expectedTypes);assert.ok(report.every(x=>x.triangles>1000&&x.triangles<250000));
 console.log('MODEL_METRICS '+JSON.stringify(report));
 const shot=await page.screenshot({type:'jpeg',quality:88,timeout:60000});if(output)fs.writeFileSync(output+'/'+view+'.jpg',shot);else console.log('MODEL_GALLERY_'+view.toUpperCase()+'='+shot.toString('base64'));
 }
 console.log('MODEL_GALLERY_PASS');
} finally{await browser?.close();server.kill();clearTimeout(timeout);}
