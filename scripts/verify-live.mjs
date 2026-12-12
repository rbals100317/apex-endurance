import fs from 'node:fs';
import {createHash} from 'node:crypto';
const base='https://rbals100317.github.io/apex-endurance/';
const files=['damage.mjs','models.html','assets/sources/index.json','engine-samples.mjs','ENDURANCE.md','map-clearance.mjs','terrain-clearance.mjs','circuit-scenery.mjs','visuals.mjs','motorsport.mjs','weather-fx.mjs','app.js','powertrain.mjs','race-storage.mjs','vehicle-parts.mjs','style.css','race-ui.css','CIRCUITS.md','track.mjs','circuit-data-v8.mjs','circuits-v8.mjs','circuit-characteristics.mjs','circuit-environment-v8.mjs','terrain-mesh-v8.mjs','terrain.mjs','renewal-world.mjs','world.mjs','assets/circuits/layouts-v8.json','vendor/delaunator.mjs','cockpit.mjs','cabin-structure.mjs','cabin-identity.mjs','studio-assets.mjs','MODEL_CREDITS.md','endurance-lobby.mjs','endurance-catalog.mjs','vehicle-types.mjs','renewal-showroom.mjs','index.html','endurance-health.mjs','endurance-ui-e2.mjs','endurance-interface-e2.css','photo-profiles.mjs','photo-details.mjs','vehicles.mjs','reference-data.mjs','reference-models.mjs','reference-surfaces.mjs','heritage-body-e2.mjs','driver-roster.mjs','race.mjs'];
let last;
for(let attempt=0;attempt<20;attempt++){
 try{
  for(const file of files){const r=await fetch(base+file+'?release='+process.env.GITHUB_SHA+'&attempt='+attempt,{cache:'no-store'});if(!r.ok)throw Error(file+' HTTP '+r.status);const actual=await r.text(),expected=fs.readFileSync('dist/'+file,'utf8');if(actual!==expected)throw Error(file+' previous release still cached');}
  for(const removed of ['single-seaters.mjs','aether-model.mjs','custom-car.mjs','telemetry-profiles.mjs']){const r=await fetch(base+removed+'?release='+process.env.GITHUB_SHA);if(r.status!==404)throw Error(removed+' legacy file still served');}
  const manifest=JSON.parse(fs.readFileSync('dist/assets/studio/manifest.json','utf8'));
  for(const asset of manifest.files){const response=await fetch(base+'assets/studio/'+asset.file+'?release='+process.env.GITHUB_SHA);if(!response.ok)throw Error(asset.file+' HTTP '+response.status);const bytes=Buffer.from(await response.arrayBuffer());if(createHash('sha256').update(bytes).digest('hex')!==asset.sha256)throw Error(asset.file+' differs from verified build');}
  console.log('LIVE_VERIFIED '+base+' commit '+process.env.GITHUB_SHA+' with '+manifest.files.length+' authored model assets');process.exit(0);
 }catch(e){last=e;await new Promise(r=>setTimeout(r,5000));}
}
throw last;
