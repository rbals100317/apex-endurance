import fs from 'node:fs';import zlib from 'node:zlib';import {createHash} from 'node:crypto';
const root='model-research';fs.mkdirSync(root,{recursive:true});
const base='https://huggingface.co/datasets/allenai/objaverse/resolve/main/';
async function get(url){let last;for(let i=0;i<3;i++){try{const r=await fetch(url,{signal:AbortSignal.timeout(90000)});if(!r.ok)throw Error('HTTP '+r.status);return Buffer.from(await r.arrayBuffer());}catch(e){last=e;}}throw last;}
const paths=JSON.parse(zlib.gunzipSync(await get(base+'object-paths.json.gz')));
const shards=[...new Set(Object.values(paths).map(p=>p.split('/')[1]))].sort();
const brand=/porsche|porche|mazda|toyota|sauber|mercedes|mclaren|mc laren|cadillac|ferrari|oreca|lamborghini|aston|nissan|\baudi\b|mustang|jaguar|GR.?010|499\s*P|R92\s*CP|787\s*B/i;
const racing=/GT[\s-]?[134]|787|962|sauber|R18|919|XJR|R92|GT[\s-]*one|oreca|GR.?010|499\s*P|hybrid|LMP|720S|V.series|296|F1\s*GTR/i;
const candidates=[],errors=[];let next=0,done=0;
async function worker(){while(next<shards.length){const shard=shards[next++];try{const data=JSON.parse(zlib.gunzipSync(await get(base+'metadata/'+shard+'.json.gz')));for(const [uid,m]of Object.entries(data)){if(brand.test(m.name||'')&&racing.test(m.name||''))candidates.push({...m,uid,datasetPath:paths[uid],metadataShard:shard});}done++;if(done%20===0)console.log('SCAN_PROGRESS',done,shards.length);}catch(e){errors.push({shard,error:String(e)});}}}
await Promise.all(Array.from({length:6},worker));
fs.writeFileSync(root+'/candidates.json',JSON.stringify({done,total:shards.length,errors,candidates},null,2));
for(const m of candidates)console.log('CANDIDATE',JSON.stringify({uid:m.uid,name:m.name,license:m.license,author:m.user?.displayName,authorUrl:m.user?.profileUrl,faces:m.faceCount,bytes:m.archives?.glb?.size,path:m.datasetPath,description:m.description?.slice(0,1000)}));
console.log('SCAN_DONE',done,shards.length,JSON.stringify(errors));
const chosen=['a03a0ef05e2b40f3bab10734b2dd5be7','bd46472ba1244653810e4e03f219af1a'];
for(const uid of chosen){const m=candidates.find(c=>c.uid===uid);if(!m||!['by','by-sa','by-nc','by-nc-sa','cc0'].includes(m.license))throw Error('Missing model licence '+uid);const b=await get(base+paths[uid]);if(b.toString('ascii',0,4)!=='glTF')throw Error('Invalid GLB');fs.writeFileSync(root+'/'+uid+'.glb',b);console.log('SOURCE',JSON.stringify({uid,path:paths[uid],bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')}));}
const zip=await get('https://files.speed-dreams.net/public/4db899c48c7df1c1b1cba871555eb2dd');if(createHash('sha256').update(zip).digest('hex')!=='9cd800d96598d752616020aeb10503b178ac64f189fd8cbe6ee97bfcd70fcecf')throw Error('Speed Dreams source changed');fs.writeFileSync(root+'/gt1.zip',zip);
