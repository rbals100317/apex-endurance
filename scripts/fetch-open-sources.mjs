import fs from 'node:fs';import {createHash} from 'node:crypto';
const entries=JSON.parse(fs.readFileSync(new URL('./open-model-sources.json',import.meta.url),'utf8'));
fs.mkdirSync('../work/open-models',{recursive:true});
const sourceCache=new Map();
for(const e of entries){
 const url=e.url??'https://huggingface.co/datasets/allenai/objaverse/resolve/main/'+e.path;
 let bytes=sourceCache.get(e.sha256);
 for(let attempt=0;!bytes&&attempt<3;attempt++){
  try{
   const r=await fetch(url,{signal:AbortSignal.timeout(180000)});if(!r.ok)throw Error('HTTP '+r.status);
   const candidate=Buffer.from(await r.arrayBuffer());
   if(candidate.toString('ascii',0,4)!=='glTF'||candidate.length!==e.bytes||createHash('sha256').update(candidate).digest('hex')!==e.sha256)throw Error('Source integrity mismatch: '+e.type);
   bytes=candidate;break;
  }catch(err){if(attempt===2)throw err;}
 }
 sourceCache.set(e.sha256,bytes);
 fs.writeFileSync('../work/open-models/'+e.type+'.glb',bytes);
 console.log('OPEN_SOURCE_VERIFIED',e.type,e.bytes,e.sha256);
}
