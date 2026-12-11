import {AI_ERROR_RATES,errorDraw} from './ai-error-model.mjs';
import {calibrateDriver,telemetryPace} from './telemetry-driver.mjs';
import {downforceAcceleration} from './vehicle-setup.mjs';
import {clamp,mod} from './track.mjs';
function random(state){state.seed=(Math.imul(state.seed,1664525)+1013904223)>>>0;return state.seed/4294967296;}
const angle=(a,b)=>mod(a-b+Math.PI,Math.PI*2)-Math.PI;
const heading=q=>Math.atan2(q.tangent.x,q.tangent.z);
export function driverProfile(id,seed=7391,circuitKey=null,type='formula'){const r={seed:(seed+Math.imul(id+1,2654435761))>>>0},next=()=>random(r);return calibrateDriver({lineBias:(next()-.5)*1.6,lineWidth:1.2+next()*1.4,apexOffset:(next()-.5)*18,brakeOffset:4+next()*14,brakeStrength:.98+next()*.06,throttleDelay:.06+next()*.12,throttleRamp:.14+next()*.14,startReaction:.16+next()*.29,reaction:.055+next()*.035,aggression:.25+next()*.35,pace:.99+next()*.035,phase:next()*Math.PI*2,seed:r.seed},id,circuitKey,type);}
export function driverState(profile){return {seed:profile.seed,throttleWait:0,wasBraking:false,mistake:null,mistakes:0,brakingDecisions:0,brakeEpisode:false,brakeReleaseSince:null,lastBrakeProgress:-Infinity};}
export function driverLine(track,v){const p=v.driver,s=v.s+p.apexOffset,q=track.at(s),near=angle(heading(track.at(s+12)),heading(track.at(s-12))),far=angle(heading(track.at(s+75)),heading(track.at(s+25))),sign=Math.sign(near||far),apex=clamp(q.curvature*110,0,1),entry=clamp(Math.abs(far)*1.8,0,1)*(1-apex);return clamp(p.lineBias+sign*p.lineWidth*(entry-apex)+Math.sin(v.s/180+p.phase)*.3,-(track.widthAt?.(v.s)??track.width)/2+1.5,(track.widthAt?.(v.s)??track.width)/2-1.5);}
// Roll once on entry to a sustained braking episode. Re-arm only after a
// 1.25 s release and 35 m of travel, avoiding repeated rolls within one corner.
export function updateDriverError(sim,v,braking){
 const state=v.ai;
 if(state.mistake&&sim.time>=state.mistake.until)state.mistake=null;
 if(sim.options.aiMistakes===false||v.id===0||v.retired||v.finished||v.pitState!=='track'||v.grounded===false||v.spinActive||v.spinRejoin||v.avoiding||sim.direction?.protected(v)){state.mistake=null;state.brakeEpisode=false;state.brakeReleaseSince=sim.time;return;}
 if(!braking){if(state.brakeReleaseSince===null)state.brakeReleaseSince=sim.time;if(sim.time-state.brakeReleaseSince>=1.25&&v.progress-state.lastBrakeProgress>=35)state.brakeEpisode=false;return;}
 state.brakeReleaseSince=null;
 if(state.brakeEpisode||v.speed<12)return;
 state.brakeEpisode=true;state.lastBrakeProgress=v.progress;
 const decision=state.brakingDecisions++;
 if(errorDraw(state.seed,decision,0x3c6ef372)>=AI_ERROR_RATES.brakingMiss)return;
 const early=errorDraw(state.seed,decision,0xa54ff53a)<.4,strength=.25+errorDraw(state.seed,decision,0x510e527f)*.3;
 state.mistake={type:early?'earlyBrake':'lateBrake',until:sim.time+.65+strength*.6,strength};state.mistakes++;
}
export function driverTargetSpeed(sim,v,effective){
 const p=v.driver,error=v.ai.mistake,wetMargin=1-(sim.weather?.wetness||0)*.25,late=error?.type==='lateBrake'?12*error.strength:0;
 const pace=Math.min(.90,v.skill*p.pace*telemetryPace(v,sim.track))*wetMargin*(error?.type==='earlyBrake'?.94:1);
 // Include response/pressure build time and preview well beyond the old 200 m
 // window. Plan at a sustainable deceleration, leaving room to trail off.
 const reactionDistance=v.speed*(p.reaction+.22),offset=p.brakeOffset-late+reactionDistance;
 const decel=effective.brake*.68*(error?.type==='lateBrake'?.96:p.brakeStrength);
 let target=Math.min(effective.max,crestEnvelope(sim,v,effective));
 for(let d=0;d<=Math.min(600,Math.max(320,v.speed*4.5));d+=10){
  const curvature=sim.track.scalarAt(v.s+offset+d,'curvature'),corner=Math.sqrt(effective.grip/Math.max(.0001,curvature))*pace;
  target=Math.min(target,Math.sqrt(corner*corner+2*decel*d));
 }
 return Math.min(target,Math.sqrt(effective.grip/Math.max(.0001,sim.track.at(v.s).curvature))*pace);
}
export function driverThrottle(sim,v,dt){
 const state=v.ai,p=v.driver,error=v.speed-v.targetSpeed;
 // Pressure follows speed error continuously; a tiny overspeed is not a full
 // pedal hit. Hysteresis and pedal slew eliminate brake/throttle chatter.
 const braking=error>.35||((state.brakePressure||0)>.04&&error>-.2);
 let wanted=braking?clamp((error+.1)/3.5,0,1):0;
 state.brakePressure=clamp((state.brakePressure||0)+clamp(wanted-(state.brakePressure||0),-3.2*dt,4.5*dt),0,1);
 if(state.brakePressure<.001)state.brakePressure=0;
 if(braking){state.wasBraking=true;state.throttleWait=p.throttleDelay;}
 else if(state.wasBraking){state.wasBraking=false;state.throttleWait=p.throttleDelay;}
 state.throttleWait=Math.max(0,(state.throttleWait||0)-dt);
 const desired=sim.time<p.startReaction||state.throttleWait>0||state.brakePressure>.015?0:clamp((v.targetSpeed-v.speed)/2.5,0,1);
 v.throttle=clamp((v.throttle||0)+clamp(desired-(v.throttle||0),-8*dt,dt/Math.max(.25,p.throttleRamp)),0,1);
 v.brakeInput=state.brakePressure;
 return state.brakePressure>0?-state.brakePressure:v.throttle;
}
// Continuous safety envelope between slower strategy updates. Predict relative
// positions before crossing a neighbor's lane, and brake for the closing speed.
export function trafficEnvelope(sim,v,effective,dt){
 const margin=2.8+clamp(sim.track.at(v.s+12).curvature*120,0,1)*1.25;
 const sight=Math.min(600,Math.max(180,v.speed*.6+v.speed*v.speed/(2*Math.max(2,effective.brake*.65))+12));
 const L=sim.track.length,near=[];for(const o of sim.vehicles){if(o===v||o.finished||o.cleared||o.pitState!=='track'||Math.abs(o.y-v.y)>=2)continue;const ds=mod(o.s-v.s+L/2,L)-L/2;if(Math.abs(ds)<sight)near.push({o,ds});}
 let speed=Infinity;
 for(const {o,ds} of near){
  if(ds<=0||Math.abs(v.lane-o.lane)>margin)continue;
  const leadSpeed=o.retired?0:Math.max(0,o.speed),gap=ds-8.5-v.speed*.25,brake=Math.max(2,effective.brake*.65),reaction=.35;
  // Solve v*t + (v² - lead²)/(2a) <= available distance.
  const safe=Math.max(0,Math.sqrt((brake*reaction)**2+leadSpeed*leadSpeed+2*brake*Math.max(0,gap))-brake*reaction);
  speed=Math.min(speed,safe);
 }
 return {speed,allowLaneStep(step){
  if(Math.abs(step)<1e-8)return true;
  const candidate=v.lane+step,desired=v.targetLane;
  for(const {o,ds} of near){
   const future=ds+(Math.max(0,o.speed)-v.speed)*.65;
   if(Math.min(ds,future)>9||Math.max(ds,future)<-9)continue;
   const closing=Math.abs(candidate-o.lane)<Math.abs(v.lane-o.lane)-1e-6;
   if(!closing)continue;
   if(Math.abs(candidate-o.lane)<margin)return false;
   if((v.lane-o.lane)*(desired-o.lane)<=0)return false;
   const destination=Number.isFinite(o.targetLane)?o.targetLane:o.lane;
   if(Math.abs(candidate-destination)<margin&&o.id<v.id)return false;
  }
  return true;
 }};
}

// Use the same amplified crest unloading as flight physics, including speed setup.
function crestEnvelope(sim,v,effective){
 const aero=downforceAcceleration({...v,speed:1});let target=effective.max;
 for(let d=0;d<=300;d+=12){const unloading=-sim.track.scalarAt(v.s+d,'verticalCurvature')*1.22-aero;if(unloading>0)target=Math.min(target,Math.sqrt(8/unloading+2*effective.brake*.65*d));}
 return target;
}

