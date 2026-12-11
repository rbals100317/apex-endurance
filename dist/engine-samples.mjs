// Same-origin recording banks are decoded once, never inside the frame loop.
export const recordingFamilies=['boxer','v6','v8-cross','v8-flat','v10'];
export function recordingFamily(v){
 if(v.type==='formula_e')return null;
 if(v.type==='custom_gt')return ({v6:'v6',v8:'v8-cross',v10:'v10',v12:'v8-flat'})[v.spec.customEngine]||'v6';
 if(v.type==='gt3')return 'boxer';
 if(['gt3_lambo','gt3_audi'].includes(v.type))return 'v10';
 if(['gt3_amg','gt3_mustang','gt3_aston','wec_cadillac'].includes(v.type))return 'v8-cross';
 if(['gt3_mclaren','wec_porsche','wec_bmw','aether'].includes(v.type))return 'v8-flat';
 return 'v6';
}
export class EngineSamples{
 constructor(context,fetcher=globalThis.fetch){this.buffers=null;this.families={};this.pop=null;this.status='loading';this.ready=this.load(context,fetcher);}
 async load(a,fetcher){
  if(!a.decodeAudioData||!fetcher){this.status='unavailable';return;}
  const read=async name=>{const response=await fetcher(new URL('./audio/'+name,import.meta.url));if(!response.ok)throw Error('Audio asset unavailable');return a.decodeAudioData(await response.arrayBuffer());};
  const results=await Promise.allSettled([
   Promise.all(['engine-idle.wav','engine-load.wav'].map(read)).then(b=>{this.buffers=b;}),
   ...recordingFamilies.map(f=>Promise.all([f+'-idle.wav',f+'-load.wav'].map(read)).then(b=>{this.families[f]=b;})),
   read('backfire.wav').then(b=>{this.pop=b;})
  ]);
  this.status=results.every(r=>r.status==='fulfilled')?'ready':this.buffers||Object.keys(this.families).length?'partial':'fallback';
 }
 get(family){return this.families[family]||this.buffers;}
}

