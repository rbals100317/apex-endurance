import fs from 'node:fs';
const base='https://rbals100317.github.io/apex-endurance/';
const files=['index.html','endurance-health.mjs','endurance-ui-e2.mjs','endurance-interface-e2.css','photo-profiles.mjs','photo-details.mjs','vehicles.mjs','reference-data.mjs','reference-models.mjs','reference-surfaces.mjs','heritage-body-e2.mjs','driver-roster.mjs','race.mjs'];
let last;
for(let attempt=0;attempt<20;attempt++){
 try{
  for(const file of files){const r=await fetch(base+file+'?release='+process.env.GITHUB_SHA+'&attempt='+attempt,{cache:'no-store'});if(!r.ok)throw Error(file+' HTTP '+r.status);const actual=await r.text(),expected=fs.readFileSync('dist/'+file,'utf8');if(actual!==expected)throw Error(file+' previous release still cached');}
  console.log('LIVE_VERIFIED '+base+' commit '+process.env.GITHUB_SHA);process.exit(0);
 }catch(e){last=e;await new Promise(r=>setTimeout(r,5000));}
}
throw last;
