// Decode the openly licensed meshopt GLBs for Blender, preserving embedded textures.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=path.resolve(process.argv[2]||'../work/model-tools/node_modules');
const {MeshoptDecoder}=await import(pathToFileURL(root+'/meshoptimizer/meshopt_decoder.mjs'));
await MeshoptDecoder.ready;
for(const name of ['amg','bmw','lmdh']){
 const source=fs.readFileSync('../work/models-source/'+name+'.glb');
 const jsonSize=source.readUInt32LE(12),j=JSON.parse(source.subarray(20,20+jsonSize)),binary=source.subarray(28+jsonSize);
 const chunks=[];let length=0;
 for(const v of j.bufferViews){
  const e=v.extensions?.EXT_meshopt_compression;let data;
  if(e){data=new Uint8Array(e.count*e.byteStride);MeshoptDecoder.decodeGltfBuffer(data,e.count,e.byteStride,binary.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength),e.mode,e.filter);delete v.extensions.EXT_meshopt_compression;}
  else data=binary.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
  const padding=(4-length%4)%4;if(padding){chunks.push(Buffer.alloc(padding));length+=padding;}
  v.buffer=0;v.byteOffset=length;v.byteLength=data.length;chunks.push(Buffer.from(data));length+=data.length;
 }
 j.buffers=[{byteLength:length}];j.extensionsRequired=j.extensionsRequired?.filter(e=>e!=='EXT_meshopt_compression');j.extensionsUsed=j.extensionsUsed?.filter(e=>e!=='EXT_meshopt_compression');
 let json=Buffer.from(JSON.stringify(j));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);let bin=Buffer.concat(chunks);bin=Buffer.concat([bin,Buffer.alloc((4-bin.length%4)%4)]);
 const header=Buffer.alloc(20);header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+bin.length,8);header.writeUInt32LE(json.length,12);header.writeUInt32LE(0x4e4f534a,16);const bh=Buffer.alloc(8);bh.writeUInt32LE(bin.length);bh.writeUInt32LE(0x004e4942,4);
 const output='../work/models-source/'+name+'-decoded.glb';fs.writeFileSync(output,Buffer.concat([header,json,bh,bin]));console.log(name,fs.statSync(output).size);
}
