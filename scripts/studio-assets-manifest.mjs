import fs from 'node:fs';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const types=['gt3_bmw','gt3_amg','wec_porsche',...JSON.parse(fs.readFileSync('scripts/open-model-sources.json','utf8')).map(e=>e.type)];
const expected=types.flatMap(type=>['high','mid','far'].map(lod=>type+'-'+lod+'.glb')).sort();
const names=fs.readdirSync('dist/assets/studio').filter(f=>f.endsWith('.glb')).sort();
assert.deepEqual(names,expected,'Every authored car must have all three LOD assets');
const files=names.map(file=>{const bytes=fs.readFileSync('dist/assets/studio/'+file);return {file,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};});
fs.writeFileSync('dist/assets/studio/manifest.json',JSON.stringify({edition:10,types,files},null,2)+'\n');
console.log('Verified',types.length,'cars /',files.length,'studio assets',files.reduce((n,f)=>n+f.bytes,0),'bytes');
