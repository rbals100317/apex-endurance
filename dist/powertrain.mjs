import {additions} from './endurance-catalog.mjs';
import {stepExhaust} from './exhaust-events-r2.mjs';
// Original synthesis tuning, inspired by six-cylinder race powertrains.
// These are game sound profiles, not measured manufacturer telemetry.
import {clamp} from './track.mjs';

export const engineProfiles={

 hypercar:{idle:1900,redline:8500,gears:[.23,.36,.49,.62,.75,.88,1],cut:.085,turbo:.48,exhaust:1450,harmonics:[0,1,.8,.38,.51,.16,.23,.08,.12]},
 gt3:{idle:1500,redline:9000,gears:[.26,.41,.57,.72,.87,1],cut:.09,turbo:0,exhaust:3100,harmonics:[0,1,.45,.66,.22,.36,.13,.21,.09,.12]}
};
engineProfiles.gt3_lambo={idle:1800,redline:8500,gears:[.25,.40,.56,.72,.87,1],cut:.078,turbo:0,exhaust:3500,cylinders:10,sampleTimbre:1.25,harmonics:[0,1,.66,.33,.55,.2,.26,.14,.1]};
engineProfiles.gt3_bmw={idle:1300,redline:7200,gears:[.27,.43,.59,.74,.88,1],cut:.095,turbo:.42,exhaust:1900,cylinders:6,sampleTimbre:.94,harmonics:[0,1,.86,.42,.51,.18,.27,.1,.15]};

engineProfiles.wec_ferrari={...engineProfiles.hypercar,redline:9000,sampleTimbre:1.08,cylinders:6};
engineProfiles.wec_toyota={...engineProfiles.hypercar,redline:8200,sampleTimbre:.96,cylinders:6};
engineProfiles.wec_cadillac={...engineProfiles.hypercar,redline:8600,turbo:0,sampleTimbre:.78,cylinders:8,harmonics:[0,1,.83,.66,.35,.27,.17,.1]};
engineProfiles.gt3_ferrari={...engineProfiles.gt3_bmw,redline:7500,turbo:.36,sampleTimbre:1.08,cylinders:6};
engineProfiles.gt3_amg={...engineProfiles.gt3,redline:7800,turbo:0,sampleTimbre:.82,cylinders:8,harmonics:[0,1,.78,.53,.37,.21,.16,.1]};
engineProfiles.gt3_aston={...engineProfiles.gt3_bmw,redline:7400,turbo:.4,sampleTimbre:.87,cylinders:8};
engineProfiles.v12={...engineProfiles.gt3_lambo,redline:9200,cylinders:12,sampleTimbre:1.1};

engineProfiles.gt3_mclaren={...engineProfiles.gt3_aston};engineProfiles.gt3_audi={...engineProfiles.gt3_lambo};engineProfiles.gt3_mustang={...engineProfiles.gt3_amg};engineProfiles.wec_porsche={...engineProfiles.wec_cadillac,turbo:.45};engineProfiles.wec_bmw={...engineProfiles.wec_cadillac,turbo:.4};
engineProfiles.mazda787b={...engineProfiles.gt3_lambo,redline:10000,cylinders:4,sampleTimbre:1.5,harmonics:[0,1,.86,.25,.65,.36,.18,.3]};
engineProfiles.porsche919={...engineProfiles.hypercar,redline:9000,cylinders:4};engineProfiles.porsche919evo={...engineProfiles.porsche919,cut:.055};engineProfiles.sauberc9={...engineProfiles.wec_cadillac,turbo:.65};engineProfiles.jaguarxjr9={...engineProfiles.v12};engineProfiles.mclarenf1gtr={...engineProfiles.v12};engineProfiles.mercedesclr={...engineProfiles.gt3_amg};
engineProfiles.audi_r8_lmp={...engineProfiles.wec_porsche,redline:8000,gears:[.26,.42,.58,.73,.88,1],turbo:.45};
engineProfiles.ferrari458gt2={...engineProfiles.wec_porsche,redline:9000,turbo:0,gears:[.26,.43,.60,.76,.90,1]};
engineProfiles.lambo_rsv={...engineProfiles.v12,redline:8200};
// Every catalog car supplies the same complete profile to physics, HUD and audio.
engineProfiles.peugeot9x8={...engineProfiles.wec_toyota,redline:8700};
engineProfiles.mclaren650={...engineProfiles.gt3_mclaren};
engineProfiles.mazda_rx7={...engineProfiles.mazda787b,redline:9300};
const classicRatios=[.28,.46,.64,.82,1];
engineProfiles.alfa33={...engineProfiles.v12,redline:11000,gears:classicRatios};
engineProfiles.dome_rl80={...engineProfiles.wec_cadillac,redline:10000,gears:classicRatios};
engineProfiles.toyota7={...engineProfiles.wec_cadillac,redline:8000,gears:classicRatios};
engineProfiles.oreca07={...engineProfiles.wec_cadillac,redline:9300,sampleTimbre:1.12};
engineProfiles.porsche962={...engineProfiles.gt3_bmw,redline:8500,turbo:.58};
engineProfiles.nissanr92cp={...engineProfiles.wec_porsche,redline:8500,turbo:.62};
engineProfiles.toyotagtone={...engineProfiles.wec_porsche,redline:9000,turbo:.58};
engineProfiles.porschegt1={...engineProfiles.gt3_bmw,redline:8200,turbo:.52};
for(const [type,car] of Object.entries(additions))engineProfiles[type]??={...(engineProfiles[car.base]||engineProfiles.hypercar)};
export function stepPowertrain(v,dt){

 const p=(engineProfiles[v.type]||engineProfiles.gt3),s=v.powertrain||(v.powertrain={gear:1,rpm:p.idle,load:0,shift:0,serial:0,up:true,boost:0});
 const stopped=v.retired||v.cleared||v.pitState==='service'||v.pitState==='tow';

 const load=stopped?0:clamp(Number(v.throttle)||0,0,1),speed=Math.abs(v.speed||0),max=v.spec.max,reversing=v.speed<-.05||v.reverseSelected||v.reverseTime>0;
 s.shift=Math.max(0,s.shift-dt);s.load+=(load-s.load)*(1-Math.exp(-dt*12));
 if(reversing){s.gear=1;s.shift=0;const rpm=stopped?0:Math.min(p.redline,Math.max(p.idle,speed/(45/3.6)*p.redline*.85+load*p.idle*.35));s.rpm+=(rpm-s.rpm)*(1-Math.exp(-dt*14));v.gear=stopped?'N':'R';v.rpm=s.rpm;stepExhaust(v,p,dt);return s;}
 let wheelRPM=speed/(max*p.gears[s.gear-1])*p.redline;
 if(!stopped&&s.shift===0){let gear=s.gear;
  if(wheelRPM>p.redline*.96&&gear<p.gears.length)gear++;
  else if(gear>1&&speed/(max*p.gears[gear-2])*p.redline<p.redline*.79)gear--;
  if(gear!==s.gear){s.up=gear>s.gear;s.gear=gear;s.shift=s.up?p.cut:.12;s.serial++;wheelRPM=speed/(max*p.gears[gear-1])*p.redline;}
 }
 const clutch=clamp(1-speed/13,0,1),target=stopped?0:clamp(Math.max(p.idle,wheelRPM)+clutch*load*(p.redline*.45-p.idle),p.idle,p.redline);
 s.rpm+=(target-s.rpm)*(1-Math.exp(-dt*(s.shift>0?28:14)));
 s.boost+=((p.turbo?load*clamp((s.rpm/p.redline-.25)*1.5,0,1):0)-s.boost)*(1-Math.exp(-dt*(load>.2?3:9)));
 v.gear=stopped||speed<.6&&!load?'N':s.gear;v.rpm=s.rpm;stepExhaust(v,p,dt);return s;
}

