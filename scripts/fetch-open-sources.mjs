import fs from 'node:fs';import {createHash} from 'node:crypto';
const entries=JSON.parse(fs.readFileSync(new URL('./open-model-sources.json',import.meta.url),'utf8'));
fs.mkdirSync('../work/open-models',{recursive:true});
for(const e of entries){
 const url='https://huggingface.co/datasets/allenai/objaverse/resolve/main/'+e.path;
 let bytes;
 for(let attempt=0;attempt<3;attempt++){
  try{
   const r=await fetch(url,{signal:AbortSignal.timeout(180000)});if(!r.ok)throw Error('HTTP '+r.status);
   bytes=Buffer.from(await r.arrayBuffer());
   if(bytes.toString('ascii',0,4)!=='glTF'||bytes.length!==e.bytes||createHash('sha256').update(bytes).digest('hex')!==e.sha256)throw Error('Source integrity mismatch: '+e.type);
   break;
  }catch(err){if(attempt===2)throw err;}
 }
 fs.writeFileSync('../work/open-models/'+e.type+'.glb',bytes);
 console.log('OPEN_SOURCE_VERIFIED',e.type,e.bytes,e.sha256);
}
