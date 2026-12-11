import fs from 'node:fs';import {createHash} from 'node:crypto';
const source=[
 ['amg','https://librecorsa.org/cars/amg-gt3-evo/model/amg-gt3-evo.glb','d9ebd1a88ac872d23c6f65410f85a56c31ad448ae4d0e06dcf3cacf8881e47ac'],
 ['bmw','https://librecorsa.org/cars/bmw-m4-gt3/model/bmw-m4-gt3.glb','ff8eff4eb3650d4c6876557b9e66a7e347941db21da46a94a82eb34ceb847788'],
 ['lmdh','https://librecorsa.org/cars/lc-lmdh/model/lc-lmdh.glb','c755092796b7308f6d6dfd7ff112d985237baacf45765a7081722e90b596091d']
];
fs.mkdirSync('../work/models-source',{recursive:true});
for(const [name,url,sha256] of source){const response=await fetch(url);if(!response.ok)throw Error(name+' HTTP '+response.status);const bytes=Buffer.from(await response.arrayBuffer());if(createHash('sha256').update(bytes).digest('hex')!==sha256)throw Error(name+' source changed: review its licence and geometry before updating the pin');if(bytes.toString('ascii',0,4)!=='glTF')throw Error('Expected plain licensed glTF');fs.writeFileSync('../work/models-source/'+name+'.glb',bytes);console.log('Verified licensed source',name,bytes.length);}
