import {attackFactors} from './aether-attack.mjs';
import {aetherDriveFactor} from './aether-system.mjs';
import {isSingleSeater,bodyConfig} from './vehicle-types.mjs';
import {detailedComponentKeys,damageDetailedParts} from './vehicle-parts.mjs';
import {tyreGrip,wheelKeys} from './conditions.mjs';
import {clamp} from './track.mjs';
export const freshDamage=()=>({front:0,rear:0,left:0,right:0,engine:0,tyres:0,body:0});
export const freshComponents=()=>Object.fromEntries(['radiator','gearbox','floor',...wheelKeys.flatMap(k=>['suspension'+k,'brake'+k]),'mirrorLeft','mirrorRight','lightLeft','lightRight',...detailedComponentKeys].map(k=>[k,0]));
export function exactCondition(v){const d=v.damage;return 100*(1-clamp(d.front*.15+d.rear*.12+(d.left+d.right)*.18+d.engine*.15+d.tyres*.12+d.body*.1,0,1));}
export function condition(v){return Math.round(exactCondition(v));}
export const INCIDENT_DAMAGE_THRESHOLD=8;
// One impact, one vehicle: never add separate minor contacts or both cars' losses.
export function reportableImpact(event){return event.kind==='impact'&&Number.isFinite(event.damageLoss)&&event.damageLoss+1e-9>=INCIDENT_DAMAGE_THRESHOLD;}
export function handling(v,surface='asphalt'){
 const attack=attackFactors(v),d=v.damage||freshDamage(),c=v.components||freshComponents(),tyres=tyreGrip(v,typeof surface==='object'?surface:{wetness:v.wetness||0}),suspension=wheelKeys.reduce((n,k)=>n+c['suspension'+k],0)/4,brakes=wheelKeys.reduce((n,k)=>n+c['brake'+k],0)/4,punctures=v.tyres?wheelKeys.filter(k=>v.tyres[k].puncture):[];

 return {downforce:v.spec.downforce,grip:v.spec.grip*attack.grip*tyres*(1-((c.floorLeft||0)+(c.floorRight||0))*.045-((c.frontFlapLeft||0)+(c.frontFlapRight||0))*.025-(c.rearFlap||0)*.055)*(1-c.floor*.18-suspension*.12)*clamp(1-d.front*.32-d.rear*.25-(d.left+d.right)*.14-d.tyres*.25,.2,1),brake:v.spec.brake*attack.brake*Math.sqrt(tyres)*(1-d.tyres*.34-brakes*.38),max:v.spec.max*attack.speed*clamp(1-d.engine*.6-d.body*.12-d.tyres*.25-c.gearbox*.22,.16,1),accel:v.spec.accel*attack.acceleration*aetherDriveFactor(v)*clamp(1-d.engine*.68-c.gearbox*.22,.15,1),steering:clamp(1-(d.left+d.right)*.27-d.front*.12,.3,1),pull:(d.left-d.right)*.032+((c.brakeFL||0)-(c.brakeFR||0))*.008+punctures.reduce((n,k)=>n+(k.endsWith('L')?1:-1)*.012,0),instability:d.rear*.07+d.tyres*.035};
}
export function damageImpact(v,speed,side,front=true){
 // A modest increase affects body and localized parts equally, so existing
 // detachment thresholds are reached sooner without changing contact filtering.
 if(speed<4)return [];const d=v.damage,a=Math.min(1,clamp(Math.pow((speed-3)/43,1.25),.015,.92)*1.2),old={...v.detached},lateral=side!==0;
 d.body=clamp(d.body+a*.56,0,1);if(lateral){const key=side>0?'right':'left';d[key]=clamp(d[key]+a*.96,0,1);d.tyres=clamp(d.tyres+a*.38,0,1);d[front?'front':'rear']=clamp(d[front?'front':'rear']+a*.35,0,1);}else d[front?'front':'rear']=clamp(d[front?'front':'rear']+a*1.15,0,1);
 d.engine=clamp(d.engine+a*((bodyConfig(v.type)?.engineZ>0)?(front?.47:.18):(front?.18:.47)),0,1);
 if(d.front>.57)v.detached.frontWing=true;if(d.rear>.63)v.detached.rearWing=true;
 if(d.left>.86){v.detached[front?'wheelFL':'wheelRL']=true;d.tyres=Math.max(d.tyres,.75);}if(d.right>.86){v.detached[front?'wheelFR':'wheelRR']=true;d.tyres=Math.max(d.tyres,.75);}
 if(isSingleSeater(v.type)&&d.rear>.76)v.detached.engineCover=true;if(!isSingleSeater(v.type)&&d.front>.75)v.detached.hood=true;
 if(d.left>.5)v.detached.panelLeft=true;if(d.right>.5)v.detached.panelRight=true;
 const c=v.components||(v.components=freshComponents()),bump=(key,n)=>c[key]=clamp((c[key]||0)+n,0,1),axle=front?'F':'R',sides=side<0?['L']:side>0?['R']:['L','R'];
 for(const s of sides){const k=axle+s;bump('suspension'+k,a*(lateral?1.05:.54));bump('brake'+k,a*(lateral?.58:.25));const word=s==='L'?'Left':'Right';bump('mirror'+word,a*(lateral?1.2:.18));if(front&&v.type!=='formula')bump('light'+word,a*1.25);if(c['suspension'+k]>.73)v.detached['suspension'+k]=true;if(c['mirror'+word]>.56)v.detached['mirror'+word]=true;if(!isSingleSeater(v.type)&&c['light'+word]>.72)v.detached['light'+word]=true;if(v.tyres&&c['suspension'+k]>.63)v.tyres[k].puncture=true;}
 bump('radiator',a*(front?.65:.15));bump('gearbox',a*(front?.12:.68));bump('floor',a*.3);
 if(d.front>.36){for(const s of sides)v.detached['endplate'+(s==='L'?'Left':'Right')]=true;}if(d.rear>.62)v.detached.diffuser=true;
 damageDetailedParts(v,a,side,front);v.damageRevision++;return Object.keys(v.detached).filter(k=>!old[k]);
}

// Damped body motion is separate from steering input, and stops while paused.
export function crashResponse(v,speed,side,front){const power=clamp((speed-6)/48,0,1);v.crashRollVelocity=(v.crashRollVelocity||0)+(side||((v.id%2)*2-1)*.25)*power*3.4;v.crashPitchVelocity=(v.crashPitchVelocity||0)+(front?1:-1)*power*2.6;v.crashBounceVelocity=Math.max(v.crashBounceVelocity||0,power*3.8);v.crashSpin=(v.crashSpin||0)+side*power*.85;}
export function stepCrashResponse(v,dt){for(const axis of ['Roll','Pitch']){const key='crash'+axis,velocity=key+'Velocity';v[key]=v[key]||0;v[velocity]=(v[velocity]||0)-(v[key]*52+(v[velocity]||0)*7)*dt;v[key]=clamp(v[key]+v[velocity]*dt,-.55,.55);}v.crashBounce=Math.max(0,(v.crashBounce||0)+(v.crashBounceVelocity||0)*dt);v.crashBounceVelocity=(v.crashBounceVelocity||0)-15*dt;if(v.crashBounce===0)v.crashBounceVelocity=0;if(v.id===0&&v.pitState==='track')v.heading+=(v.crashSpin||0)*dt;v.crashSpin=(v.crashSpin||0)*Math.exp(-dt*3);}

export function stepMechanicalDamage(v,dt){if(v.health)return;const c=v.components;if(!c||v.pitState==='service'||v.pitState==='tow')return;const overheat=Math.max(0,Math.max(c.radiator,((c.radiatorLeft||0)+(c.radiatorRight||0))*.65)-.55)*(v.throttle?.008:.002)*dt;if(overheat>0){v.damage.engine=clamp(v.damage.engine+overheat,0,1);}}

