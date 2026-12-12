import {createRequire} from 'node:module';
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
const deps=path.resolve(process.env.MODEL_TOOLS||'../work/model-tools/node_modules');
const {NodeIO}=await import(pathToFileURL(deps+'/@gltf-transform/core/dist/index.js'));
const {ALL_EXTENSIONS}=await import(pathToFileURL(deps+'/@gltf-transform/extensions/dist/index.js'));
const sharp=createRequire(import.meta.url)(deps+'/sharp');
const {dedup,prune,meshopt,textureCompress}=await import(pathToFileURL(deps+'/@gltf-transform/functions/dist/index.js'));
const {MeshoptEncoder}=await import(pathToFileURL(deps+'/meshoptimizer/meshopt_encoder.js'));
await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
fs.mkdirSync('dist/assets/studio',{recursive:true});
const types=process.argv.slice(2);if(!types.length)types.push('gt3_bmw','gt3_amg','wec_porsche',...JSON.parse(fs.readFileSync('scripts/open-model-sources.json','utf8')).map(e=>e.type));
for(const type of types)for(const lod of ['high','mid','far']){
 const file=type+'-'+lod+'.glb',doc=await io.read('../work/studio-built/'+file);
 doc.getRoot().setExtras({...doc.getRoot().getExtras(),apexEdition:10,credits:'MODEL_CREDITS.md'});
 await doc.transform(dedup(),prune(),meshopt({encoder:MeshoptEncoder,level:'medium'}));
 // Keep original packed paint in Blender. Use a consistent on-track texture
 // budget at each viewing distance, including newly UV-mapped bodywork.
 if(doc.getRoot().listTextures().length){
  const edge={high:2048,mid:1024,far:512}[lod];
  await doc.transform(textureCompress({encoder:sharp,targetFormat:'webp',resize:[edge,edge],quality:lod==='high'?92:82}));
 }
 await io.write('dist/assets/studio/'+file,doc);console.log(file,fs.statSync('dist/assets/studio/'+file).size);
}
