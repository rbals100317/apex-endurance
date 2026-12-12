import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
const entries=JSON.parse(fs.readFileSync(new URL('./open-model-sources.json',import.meta.url),'utf8'));
fs.mkdirSync('../work/open-models',{recursive:true});
// Variants share a single verified download. Bound memory to three active sources.
const groups=new Map();
for(const e of entries){
 if(!groups.has(e.sha256))groups.set(e.sha256,[]);
 groups.get(e.sha256).push(e);
}
const queue=groups.values();
async function verifiedSource(e){
 const url=e.url??'https://huggingface.co/datasets/allenai/objaverse/resolve/main/'+e.path;
 for(let attempt=0;attempt<3;attempt++){
  try{
   const response=await fetch(url,{signal:AbortSignal.timeout(180000)});
   if(!response.ok)throw Error('HTTP '+response.status);
   const bytes=Buffer.from(await response.arrayBuffer());
   if(bytes.toString('ascii',0,4)!=='glTF'||bytes.length!==e.bytes||createHash('sha256').update(bytes).digest('hex')!==e.sha256)throw Error('Source integrity mismatch');
   return bytes;
  }catch(error){
   if(attempt===2)throw Error('Could not verify '+e.type+': '+error.message);
   await wait(2000*(attempt+1));
  }
 }
}
async function worker(){
 for(const variants of queue){
  const bytes=await verifiedSource(variants[0]);
  for(const e of variants){
   fs.writeFileSync('../work/open-models/'+e.type+'.glb',bytes);
   console.log('OPEN_SOURCE_VERIFIED',e.type,e.bytes,e.sha256);
  }
 }
}
await Promise.all(Array.from({length:3},worker));
