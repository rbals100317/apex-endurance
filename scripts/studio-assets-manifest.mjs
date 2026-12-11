import fs from 'node:fs';import {createHash} from 'node:crypto';
const files=fs.readdirSync('dist/assets/studio').filter(f=>f.endsWith('.glb')).sort().map(file=>{const bytes=fs.readFileSync('dist/assets/studio/'+file);return {file,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};});
if(files.length!==9)throw Error('Expected three cars with three LODs each');
fs.writeFileSync('dist/assets/studio/manifest.json',JSON.stringify({edition:6,files},null,2)+'\n');
console.log('Verified nine studio assets',files.reduce((n,f)=>n+f.bytes,0),'bytes');
