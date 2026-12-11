// LOW removes expensive passes and builds simpler models; other presets retain
// the photographic pipeline with different resolution/sample/refresh budgets.
const presets={
 low:{post:false,shadows:false,reflections:false,staticEnvironment:false,lowSpec:true,cap:1280,pixelRatio:.85,roadSize:256,leafSize:128,trees:140,grass:450,leafCards:8,cloudOctaves:2,shadowSize:512,shadowEvery:1,ao:1,ssr:0,refine:0,blur:2,contact:0,probeSize:0,probeInterval:0,carNear:45,carFar:105,minScale:.6,terrainSegments:64,mountainSegments:40,rocks:35,rain:160,spray:80,nightLights:2,effectsScale:.22},
 performance:{cap:1920,pixelRatio:1,roadSize:1024,leafSize:512,trees:1550,grass:16000,leafCards:26,cloudOctaves:5,shadowSize:2048,shadowEvery:2,ao:4,ssr:12,refine:0,blur:3,contact:0,probeSize:128,probeInterval:2,carNear:18,carFar:105,minScale:.65},
 high:{cap:2560,pixelRatio:1.5,roadSize:1024,leafSize:512,trees:1550,grass:16000,leafCards:26,cloudOctaves:6,shadowSize:4096,shadowEvery:1,ao:8,ssr:20,refine:0,blur:5,contact:0,probeSize:128,probeInterval:1.2,carNear:38,carFar:160,minScale:.75},
 ultra:{cap:3200,pixelRatio:2,roadSize:2048,leafSize:1024,trees:2300,grass:24000,leafCards:40,cloudOctaves:7,shadowSize:4096,shadowEvery:1,ao:16,ssr:32,refine:4,blur:7,contact:12,probeSize:256,probeInterval:.65,carNear:80,carFar:260,minScale:.8}
};
for(const p of Object.values(presets)){Object.assign(p,{post:p.post??true,shadows:p.shadows??true,reflections:p.reflections??true,staticEnvironment:p.staticEnvironment??true,lowSpec:p.lowSpec??false,terrainSegments:p.terrainSegments??192,mountainSegments:p.mountainSegments??130,rocks:p.rocks??180,rain:p.rain??(p===presets.performance?500:1400),spray:p.spray??420,nightLights:p.nightLights??(p===presets.performance?5:8),effectsScale:p.effectsScale??1});Object.freeze(p);}
export function renderQuality(key='high'){return presets[key]||presets.high;}
export class FrameBudget{
 constructor(key='high'){this.configure(key);}
 configure(key){this.profile=renderQuality(key);this.scale=1;this.average=1/60;this.elapsed=0;this.samples=0;}
 update(dt,active=true){if(!active||!Number.isFinite(dt)||dt<=0||dt>.15)return this.scale;this.average+=(dt-this.average)*.035;this.elapsed+=dt;this.samples++;if(this.samples<90||this.elapsed<.9)return this.scale;this.elapsed=0;if(this.average>.0205)this.scale=Math.max(this.profile.minScale,this.scale-.05);else if(this.average<.0158)this.scale=Math.min(1,this.scale+.025);return this.scale;}
}
export function applyCarQuality(model,key,player=false){const p=renderQuality(key);if(!model.levels)return;model.autoUpdate=!player;if(model.levels[1])model.levels[1].distance=p.carNear;if(model.levels[2])model.levels[2].distance=p.carFar;if(player)model.levels.forEach((l,i)=>l.object.visible=i===0);}

// Direct-render LOW caps the actual canvas; the HTML HUD keeps native sharpness.
export function canvasPixelRatio(key,width,height,dpr=1,scale=1){const p=renderQuality(key),ratio=Math.min(dpr||1,p.pixelRatio);return p.post?ratio:Math.min(ratio,p.cap/Math.max(1,width,height))*Math.max(p.minScale,Math.min(1,scale));}

