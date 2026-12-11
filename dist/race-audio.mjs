import {EngineSamples,recordingFamily} from './engine-samples.mjs';
import {clamp} from './track.mjs';
import {engineProfiles} from './powertrain.mjs';
const target=(param,value,a,t=.045)=>param.setTargetAtTime(value,a.currentTime,t);
class EngineVoice{
 constructor(a,destination,noise,bank){this.bank=bank;this.samples=null;this.a=a;this.id=null;this.lastSerial=0;this.type=null;
  this.out=a.createGain();this.out.gain.value=0;this.pan=a.createStereoPanner();this.filter=a.createBiquadFilter();this.filter.type='lowpass';this.filter.Q.value=.45;this.body=a.createBiquadFilter();this.body.type='peaking';this.body.frequency.value=160;this.body.Q.value=.72;this.body.gain.value=3.2;this.filter.connect(this.body);this.body.connect(this.pan);this.pan.connect(this.out);this.out.connect(destination);
  this.exhaust=this.tone('sine');this.crank=this.tone('triangle');this.whine=this.tone('sine');this.turbo=this.tone('sine');
  this.intake=this.noise(noise,1100,.6);this.road=this.noise(noise,650,.35);this.tyre=this.noise(noise,1700,2.5);
 }
 tone(type){const o=this.a.createOscillator(),g=this.a.createGain();o.type=type;g.gain.value=0;o.connect(g);g.connect(this.filter);o.start();return {o,g};}
 noise(buffer,hz,q){const o=this.a.createBufferSource(),f=this.a.createBiquadFilter(),g=this.a.createGain();o.buffer=buffer;o.loop=true;f.type='bandpass';f.frequency.value=hz;f.Q.value=q;g.gain.value=0;o.connect(f);f.connect(g);g.connect(this.filter);o.start();return {o,f,g};}
 attachSamples(v){const family=recordingFamily(v),buffers=this.bank?.get(family);if(!buffers)return;
  if(this.sampleFamily===family&&this.sampleBuffers===buffers)return;
  if(this.samples)for(const sample of this.samples){sample.o.stop();sample.o.disconnect();sample.g.disconnect();}
  this.sampleFamily=family;this.sampleBuffers=buffers;
  this.samples=buffers.map(buffer=>{const o=this.a.createBufferSource(),g=this.a.createGain();o.buffer=buffer;o.loop=true;g.gain.value=0;o.connect(g);g.connect(this.filter);o.start(0,((v.id||0)*.173)%buffer.duration);return {o,g};});
 }
 update(v,gain,pan,cockpit,time,doppler=1){const a=this.a,p=v.type==='custom_gt'?engineProfiles[({v6:'gt3_ferrari',v8:'gt3_amg',v10:'gt3_lambo',v12:'custom_v12'})[v.spec.customEngine]||'gt3_ferrari']:(engineProfiles[v.type]||engineProfiles.gt3),s=v.powertrain||{rpm:p.idle,load:0,boost:0,shift:0,serial:0};
  if(p.electric){
   // Dedicated inverter/motor and regeneration voice; combustion recordings stay silent.
   if(this.samples)for(const sample of this.samples)target(sample.g.gain,0,a);
   for(const tone of [this.exhaust,this.crank,this.turbo])target(tone.g.gain,0,a);
   const speed=Math.abs(v.speed),load=s.load||0,r=s.rpm/p.redline;target(this.whine.o.frequency,(420+r*3400)*doppler,a,.035);target(this.whine.g.gain,(speed>1?.055:0)+load*.075+(s.regen||0)*.025,a,.045);
   target(this.intake.g.gain,load*.009,a);target(this.road.g.gain,clamp(speed/85,0,1)*(.025+(v.wetness||0)*.045),a);target(this.tyre.g.gain,clamp((v.slip||0)*4+(v.wheelLock?.max||0)*.85-.09,0,.7)*.09,a);
   target(this.filter.frequency,6500,a);target(this.out.gain,gain,a,.08);target(this.pan.pan,pan,a,.08);this.type=v.type;return;
  }
  this.attachSamples(v);
  if(this.type!==v.type){const real=new Float32Array(p.harmonics.length),imag=Float32Array.from(p.harmonics);this.exhaust.o.setPeriodicWave(a.createPeriodicWave(real,imag));this.crank.o.setPeriodicWave(a.createPeriodicWave(new Float32Array(8),Float32Array.from([0,1,.42,.3,.16,.12,.06,.025])));this.type=v.type;}
  if(this.id!==v.id){this.id=v.id;this.lastSerial=s.serial;this.lastThrottle=v.throttle||0;this.liftTime=-Infinity;this.lastPop=-Infinity;this.lastExhaustSerial=v.exhaustFX?.serial||0;}
  if(s.serial!==this.lastSerial){this.lastSerial=s.serial;this.transient(s.up?95:160,.022,s.up?.045:.075);if(!s.up)this.liftTime=time;}
  const rpm=Math.max(p.idle*.6,s.rpm),r=rpm/p.redline,load=s.load||0,cut=s.shift>0&&s.up?.19:1;
  const damage=v.damage?.engine||0,misfire=1-damage*.28*(.5+.5*Math.sin(time*47));
  if(this.samples){const [idle,loaded]=this.samples,timbre=p.sampleTimbre??(v.type==='formula'?1.35:v.type==='gt3'?1.12:.9);
   const anchors={boxer:[1100,3200],v6:[1100,4500],'v8-cross':[1100,2800],'v8-flat':[2200,3200],v10:[1300,3000]}[this.sampleFamily]||[2600,4300];
   target(idle.o.playbackRate,clamp(Math.pow(rpm/anchors[0],.46)*timbre*doppler,.68,2.4),a,.035);target(loaded.o.playbackRate,clamp(Math.pow(rpm/anchors[1],.46)*timbre*doppler,.68,2.1),a,.025);
   const blend=clamp((r-.22)/.6,0,1),fuelCut=damage>.6&&Math.sin(time*39)>.7?.55:1;
   target(idle.g.gain,Math.sqrt(1-blend)*(.22+.12*load)*cut*fuelCut*(v.type==='aether'?.75:1),a,.025);target(loaded.g.gain,Math.sqrt(blend)*(.30+.55*load)*cut*fuelCut*(v.type==='aether'?.75:1),a,.018);
  }
  const synth=this.samples?(v.type==='aether'?.38:.26):.82;
  target(this.exhaust.o.frequency,rpm*(p.cylinders||6)/120*(v.type==='aether'?.5:1)*doppler,a,.025);target(this.crank.o.frequency,rpm/60*doppler,a,.025);
  target(this.exhaust.g.gain,(.06+.14*load)*cut*misfire*synth*.7,a,.012);target(this.crank.g.gain,(.05+.075*load)*synth,a);
  target(this.whine.o.frequency,v.type==='aether'?450+Math.abs(v.speed)/v.spec.max*3900:280+rpm*.19,a);target(this.whine.g.gain,v.type==='aether'?.012+(v.aether?.motorKW||0)/800*.027+(v.aether?.regenKW||0)/360*.014:(cockpit?.018:.007)*(v.speed>3?1:.15),a);
  target(this.turbo.o.frequency,1500+3500*(s.boost||0),a,.12);target(this.turbo.g.gain,p.turbo*(s.boost||0)*.008,a);
  if((this.lastThrottle||0)>.6&&(v.throttle||0)<.2&&s.boost>.15)this.liftTime=time;this.lastThrottle=v.throttle||0;const fx=v.exhaustFX;if(fx&&fx.serial!==this.lastExhaustSerial){this.lastExhaustSerial=fx.serial;if(fx.age<.13)this.backfire(fx.strength,cockpit);}const release=Number.isFinite(this.liftTime)?Math.exp(-Math.max(0,time-this.liftTime)/.15)*p.turbo*.12:0;
  target(this.intake.g.gain,.008+load*(p.turbo?.045:.026)+release,a);target(this.intake.f.frequency,600+r*1700,a);
  target(this.road.g.gain,clamp(Math.abs(v.speed)/85,0,1)*(.02+(v.wetness||0)*.045)*(v.offroad?1.7:1),a);
  target(this.tyre.g.gain,clamp((v.slip||0)*4+(v.brakeInput||0)*Math.abs(v.speed)/300+(v.wheelLock?.max||0)*.85-.09,0,.7)*.09,a);
  target(this.tyre.f.frequency,1100+Math.min(v.speed,90)*12,a);
  target(this.filter.frequency,(p.exhaust+r*2300+load*800)*(cockpit&&v.type!=='formula'?.48:1),a);
  target(this.body.frequency,v.type==='aether'?110:p.cylinders>=8?140:190,a,.1);target(this.body.gain,v.type==='aether'?4.2:3.2,a,.1);target(this.out.gain,gain,a,.08);target(this.pan.pan,pan,a,.08);
 }
 backfire(strength,cockpit){
  const a=this.a,g=a.createGain(),o=a.createBufferSource();
  // Real short exhaust crack, layered with a lower pressure pulse. The envelope
  // is short and limited before entering the same distance/pan/cockpit bus.
  if(this.bank.pop){o.buffer=this.bank.pop;o.playbackRate.value=.86+strength*.24;g.gain.setValueAtTime((cockpit?.20:.31)*strength,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+.18);o.connect(g);g.connect(this.filter);o.start();o.stop(a.currentTime+.20);o.onended=()=>{o.disconnect();g.disconnect();};}
  else {o.disconnect();g.disconnect();}
  this.transient(64+strength*47,.025*strength,.08);
 }
 transient(hz,volume,duration){const a=this.a,o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(volume,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+duration);o.connect(g);g.connect(this.filter);o.start();o.stop(a.currentTime+duration+.01);o.onended=()=>{o.disconnect();g.disconnect();};}
 mute(){target(this.out.gain,0,this.a,.025);}
}
export class RaceAudio{
 constructor(a,{fetcher=globalThis.fetch}={}){this.context=a;this.samples=new EngineSamples(a,fetcher);this.master=a.createGain();this.master.gain.value=0;this.limiter=a.createDynamicsCompressor();this.limiter.threshold.value=-12;this.limiter.knee.value=12;this.limiter.ratio.value=8;this.limiter.attack.value=.003;this.limiter.release.value=.15;this.master.connect(this.limiter);this.limiter.connect(a.destination);
  const buffer=a.createBuffer(1,a.sampleRate*2,a.sampleRate),data=buffer.getChannelData(0);let last=0;for(let i=0;i<data.length;i++){last=(last+Math.random()*.04-.02)/1.02;data[i]=last*3.5;}this.pitNoise=a.createBufferSource();this.pitNoise.buffer=buffer;this.pitNoise.loop=true;this.pitFilter=a.createBiquadFilter();this.pitFilter.type='bandpass';this.pitFilter.frequency.value=2400;this.pitFilter.Q.value=2.6;this.pitGain=a.createGain();this.pitGain.gain.value=0;this.pitNoise.connect(this.pitFilter);this.pitFilter.connect(this.pitGain);this.pitGain.connect(this.master);this.pitNoise.start();this.carrier=a.createBufferSource();this.carrier.buffer=buffer;this.carrier.loop=true;this.carrierFilter=a.createBiquadFilter();this.carrierFilter.type='bandpass';this.carrierFilter.frequency.value=1850;this.carrierFilter.Q.value=.8;this.carrierGain=a.createGain();this.carrierGain.gain.value=0;this.carrier.connect(this.carrierFilter);this.carrierFilter.connect(this.carrierGain);this.carrierGain.connect(this.limiter);this.carrier.start();this.voices=Array.from({length:4},()=>new EngineVoice(a,this.master,buffer,this.samples));
 }
 mute(){target(this.master.gain,0,this.context,.02);this.radioCarrier(false);}
 update(sim,focus,dt,{enabled=true,cockpit=false,duck=false,camera=null}={}){
  if(!enabled||!focus){this.mute();return;}
  const servicing=focus.pitState==='service'&&!focus.retired,work=servicing?focus.pitTime:0,duration=focus.serviceDuration||3,pulse=servicing?[.18,.36,.56,.76].reduce((n,f)=>n+Math.exp(-(((work-duration*f)/.11)**2)),0):0;target(this.pitGain.gain,Math.min(.7,pulse*.65),this.context,.012);
  target(this.master.gain,duck?.28:.72,this.context,.06);
  const live=v=>!v.retired&&!v.cleared&&!v.finished&&v.pitState!=='service'&&v.pitState!=='tow';
  const distance=v=>Math.hypot(v.x-focus.x,v.z-focus.z),near=sim.vehicles.filter(v=>v!==focus&&live(v)&&distance(v)<65).sort((a,b)=>distance(a)-distance(b)).slice(0,3);
  const assignments=[focus,...near];
  for(let i=0;i<this.voices.length;i++){const voice=this.voices[i],v=assignments[i];if(!v||!live(v)){voice.mute();continue;}
   const d=distance(v),right=(v.x-focus.x)*Math.cos(focus.heading)-(v.z-focus.z)*Math.sin(focus.heading),cameraDistance=camera?Math.hypot(camera.x-focus.x,camera.z-focus.z):8;
   const radial=voice.id===v.id&&voice.listener===focus.id&&dt>0?clamp((d-(voice.distance??d))/dt,-65,65):0,doppler=i===0?1:clamp(343/(343+radial),.84,1.18);voice.distance=d;voice.listener=focus.id;
   voice.update(v,i===0?clamp(1/(1+Math.max(0,cameraDistance-8)*.035),.35,1):.34/(1+(d/12)**2),i===0?0:clamp(right/16,-.9,.9),cockpit&&i===0,sim.time,doppler);
  }
 }
 radioCarrier(active){target(this.carrierGain.gain,active?.018:0,this.context,.025);}
 radioBeep(kind='start'){const a=this.context;for(const [offset,hz] of (kind==='end'?[[0,1250],[.055,950]]:[[0,1550],[.075,2100]])){const o=a.createOscillator(),g=a.createGain();o.frequency.value=hz;g.gain.setValueAtTime(.018,a.currentTime+offset);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+offset+.055);o.connect(g);g.connect(this.limiter);o.start(a.currentTime+offset);o.stop(a.currentTime+offset+.06);o.onended=()=>{o.disconnect();g.disconnect();};}}
}

