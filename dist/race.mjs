import {customSpec} from './custom-car.mjs';
import {requestAttack} from './aether-attack.mjs';
import {gridTypes,modelDimensions,isSingleSeater} from './vehicle-types.mjs';
import {driverLaneStep,driverPose} from './ai-motion.mjs';
import {stepWheelLock,resetWheelLock,wheelBrakeCapacity} from './wheel-lock.mjs';
import {stepReliability} from './mechanical-failures.mjs';
import {RaceTiming,LapJournal} from './race-timing.mjs';
import {PitStrategy} from './pit-strategy.mjs';
import {RaceErrors} from './ai-error-model.mjs';
import {detectCornerSpin,integrateCornerSpin,resetSpin} from './corner-spin.mjs';
import {stepReverse} from './reverse.mjs';
import {contactHeight} from './terrain.mjs';
import {tuneVehicle} from './vehicle-setup.mjs';
import {resetFlight,liftAtCrest,stepFlight} from './vehicle-flight.mjs';
import {pitPlan,bayIndex,PIT_SPEED_LIMIT,PIT_TIMING} from './pit-stop.mjs';
import {stepPowertrain} from './powertrain.mjs';
import {driverProfile,driverState,driverLine,updateDriverError,driverTargetSpeed,driverThrottle,trafficEnvelope} from './ai-drivers.mjs';
import {RaceControl} from './race-control.mjs';
import {DebrisField} from './debris.mjs';
import {weatherState,updateWeather,freshTyres,updateTyres,tyreSummary,recommendedCompound,compounds} from './conditions.mjs';
import {barrierOffset,barrierStyle} from './guardrails.mjs';
import {steerPlayer,rearSlip,playerSteeringGrip} from './steering.mjs';
import {cars,clamp,mod,cornerSpeed} from './track.mjs';
import {freshDamage,freshComponents,damageImpact,handling,condition,exactCondition,crashResponse,stepCrashResponse,stepMechanicalDamage} from './damage.mjs';
export class RaceSim{
 constructor(track,options){options={...options,mode:'drive',count:clamp(Math.trunc(Number(options.count)||0),0,39)};this.track=track;this.options=options;this.weather=weatherState(options.weather,options.lighting==='night');this.time=0;this.finished=false;this.notice='';this.events=[];this.pitOccupant=null;this.pitBays=new Map();this.vehicles=[];const palette=[0x58c4c1,0xf28a63,0xc9a1ed,0x739ee5,0xf3d16a,0xf0799b,0xe5e9e1,0x7bb66d,0xf7a644,0x8cadd5,0xa3d9e8];for(let i=0;i<=options.count;i++){const type=i===0?options.car:gridTypes(options.gridClass,options.car,options.mixed)[(i-1)%gridTypes(options.gridClass,options.car,options.mixed).length],spec=tuneVehicle(i===0&&type==='custom_gt'?customSpec(cars[type],options.custom):cars[type],options.setup),s=-12-Math.floor(i/2)*Math.min(10,Math.max(7,track.length*.8/20)),lane=(i%2?1:-1)*Math.min(2.5,track.width/4),q=track.at(s);this.vehicles.push({id:i,name:i===0?'YOU':['NOVA','KIM','ROSSI','SAITO','WEBER','PARK','MARTIN','LEE','COSTA','ALON','YUURI','FISCHER','SILVA','TAKEDA','CLARKE','MOREAU','KANG','DIAZ','CHEN','EVANS','RIVERA','SATO','MULLER','ROMANO','HAYES','NAKAMURA','ANDERS','CHOI','LAURENT','PEREZ','WATSON','ITO','KOVAC','HAN','DUVAL','YAMADA','WALKER','SANTOS','BECKER'][i-1],type,spec,color:i===0?spec.color:palette[(i-1)%palette.length],s:mod(s,track.length),progress:s,x:q.p.x+q.normal.x*lane,z:q.p.z+q.normal.z*lane,y:q.p.y,heading:Math.atan2(q.tangent.x,q.tangent.z),speed:0,lane,targetLane:lane,steering:0,lap:0,lapStart:0,best:Infinity,lastLap:Infinity,lapSplits:[],bestSplits:[],delta:null,finished:false,finishTime:Infinity,skill:options.difficulty*(.97+(i%4)*.012),targetSpeed:0,damage:freshDamage(),components:freshComponents(),detached:{},damageRevision:0,impactCooldown:0,velocityHeading:Math.atan2(q.tangent.x,q.tangent.z),vy:0,grounded:true,pitWork:'auto',repairRequested:false,pitState:'track',pitTime:0,pitDistance:0,aiTimer:-i*.005,gates:0,lastS:mod(s,track.length),checkpoint:0,offroad:false});}this.player=this.vehicles[0];for(const v of this.vehicles){const compound=v.id===0&&compounds[options.compound]?options.compound:recommendedCompound(this.weather);v.tyres=freshTyres(compound,this.weather);v.nextCompound=compound;v.wetness=this.weather.wetness;v.driver=driverProfile(v.id,options.seed??7391,track.circuitKey,v.type);v.ai=driverState(v.driver);}this.debris=new DebrisField(this);this.control=null;this.direction=new RaceControl(this,{automatic:true});this.errors=new RaceErrors(this);this.timing=new RaceTiming(this);this.journal=new LapJournal(this);this.strategy=new PitStrategy(this);}
 toggleAttack(){return requestAttack(this.player,{blocked:(this.direction?.flag||'green')!=='green'});}
 recover(){const p=this.player;if(p.retired)return false;this.journal.invalidate('recovery');const q=this.track.at(p.checkpoint);p.x=q.p.x;p.z=q.p.z;p.y=q.p.y;p.heading=Math.atan2(q.tangent.x,q.tangent.z);p.speed=0;p.reverseSelected=false;p.reverseHold=0;p.lastS=p.s=q.s;p.offroad=false;p.steering=0;p.wheelAngle=0;p.velocityHeading=p.heading;p.rearSlip=p.slip=0;p.vy=0;resetSpin(p);resetFlight(p);p.pitch=Math.asin(q.tangent.y);this.releasePit(p);p.pitState='track';p.pitTime=0;p.towed=false;p.crashRoll=p.crashPitch=p.crashSpin=p.crashBounce=p.crashRollVelocity=p.crashPitchVelocity=p.crashBounceVelocity=0;if(this.pitOccupant===0)this.pitOccupant=null;}
 step(dt,input={}){if(this.finished||this.direction?.stopped)return;this.direction?.beforeStep(dt);for(const v of this.vehicles){const pos=v.previousPosition||(v.previousPosition={x:0,z:0});pos.x=v.x;pos.z=v.z;}this.time+=dt;updateWeather(this.weather,this.time,dt);this.notice='';this.journal.observe();this.errors.tick();for(const v of this.vehicles){v.attackBlocked=(this.direction?.flag||'green')!=='green';if(v.retired){v.speed=0;resetSpin(v);resetWheelLock(v);continue;}stepCrashResponse(v,dt);stepReliability(this,v);stepMechanicalDamage(v,dt);v.impactCooldown=Math.max(0,v.impactCooldown-dt);if(v.finished)continue;if(this.stopIfDestroyed(v)||v.retired)continue;v.wetness=this.weather.wetness;updateTyres(v,this.weather,dt,(Number(this.options.wearRate)||1)*(v.spec.customWear||1));if(v.pitState==='service'){v.ai.motionSuspended=true;if(v.pitVisit)this.pitAuto(v,dt);else this.service(v,dt);continue;}if(v.pitState==='tow'){v.ai.motionSuspended=true;this.towStep(v,dt);continue;}if(v.pitVisit){v.ai.motionSuspended=true;this.pitAuto(v,dt);continue;}if(v.overturned){v.speed=v.throttle=0;continue;}if(v.grounded===false){v.ai.motionSuspended=true;if(v.id===0&&!this.control){v.throttle=input.throttle?1:0;v.brakeInput=input.brake?1:0;}stepFlight(this,v,dt);continue;}if(v.spinActive||v.spinRejoin){v.ai.motionSuspended=true;this.moveCornerSpin(v,dt,input);continue;}if((v.id!==0||this.control)&&v.pitState==='lane'){v.ai.motionSuspended=true;this.pitAI(v,dt);continue;}if(v.id===0&&!this.control)this.movePlayer(v,dt,input);else this.moveAI(v,dt);if(v.grounded!==false)liftAtCrest(this,v,dt);}
  // Oriented contacts distinguish side-by-side cars from a rear-end collision.
  for(let i=0;i<this.vehicles.length;i++)for(let j=i+1;j<this.vehicles.length;j++){
   const a=this.vehicles[i],b=this.vehicles[j];if(a.finished||b.finished||a.cleared||b.cleared||a.retired&&b.retired||a.pitState!=='track'||b.pitState!=='track')continue;
   const dx=a.x-b.x,dz=a.z-b.z;if(dx*dx+dz*dz>30||Math.abs(a.y-b.y)>2)continue;
   const fx=Math.sin(a.heading),fz=Math.cos(a.heading),rx=-fz,rz=fx,along=dx*fx+dz*fz,across=dx*rx+dz*rz;
   if(Math.abs(along)>4.5||Math.abs(across)>2.08)continue;
   const avx=Math.sin(a.velocityHeading??a.heading)*a.speed,bvx=Math.sin(b.velocityHeading??b.heading)*b.speed,avz=Math.cos(a.velocityHeading??a.heading)*a.speed,bvz=Math.cos(b.velocityHeading??b.heading)*b.speed,impact=Math.hypot(avx-bvx,avz-bvz);if(impact>5){this.hit(a,impact,Math.abs(across)>.9?Math.sign(-across):0,along<0,{cause:'car',other:b.id});this.hit(b,impact,Math.abs(across)>.9?Math.sign(across):0,along>0,{cause:'car',other:a.id});}
   if(Math.abs(along)>1.8){const lead=along>0?a:b,follow=along>0?b:a;follow.speed=Math.min(follow.speed,Math.max(0,lead.speed*.97));}
   const sign=Math.sign(across)||(a.id<b.id?1:-1),shift=Math.min(.1,(2.15-Math.abs(across))*.5);
   for(const [car,direction] of [[a,sign],[b,-sign]]){if(car.retired)continue;if(car.id===0&&!this.control||car.grounded===false||car.spinActive){car.x+=rx*direction*shift;car.z+=rz*direction*shift;this.notice='차량 접촉 · 공간을 확보하세요';}else{const edge=(this.track.widthAt?.(car.s)??this.track.width)/2+(car.avoiding?2.8:-1.2);car.lane=clamp(car.lane+direction*shift,-edge,edge);car.targetLane=car.lane;const q=this.track.at(car.s);car.x=q.p.x+q.normal.x*car.lane;car.z=q.p.z+q.normal.z*car.lane;}}
  }
  for(const v of this.vehicles)stepPowertrain(v,dt);this.debris.update(dt);this.timing.update();this.strategy.update();this.direction?.afterStep();this.finished=this.control?this.vehicles.every(v=>v.finished||v.retired)&&!this.control.pending&&!this.control.awaiting:this.player.finished||!!this.player.retired;
 }
 moveAI(v,dt){
  if(v.ai.motionSuspended){v.ai.bodyHeading=v.heading;v.ai.bodyYaw=v.ai.laneVelocity=v.ai.brakePressure=0;v.ai.motionSuspended=false;}
  if(this.time<v.driver.startReaction&&v.speed===0){v.speed=v.throttle=0;return;}
  const lastProgress=v.progress,L=this.track.length,effective=handling(v,this.weather),delta=o=>mod(o.s-v.s+L/2,L)-L/2;
  const physical={...effective};effective.brake=Math.min(effective.brake,wheelBrakeCapacity(v,physical)*.98);
  // All AI use the same arcade grip floor/multiplier as SUPER steering.
  effective.grip=playerSteeringGrip(v,effective,Math.abs(v.lane)>(this.track.widthAt?.(v.s)??this.track.width)/2+.7);
  v.aiTimer-=dt;
  if(v.aiTimer<=0){
   v.aiTimer=v.driver.reaction;v.avoiding=Number.isFinite(v.escapeEnd)&&v.escapeEnd>v.progress;const neutral=this.direction?.protected(v);v.targetSpeed=driverTargetSpeed(this,v,effective);updateDriverError(this,v,v.targetSpeed<v.speed-1.5);if(v.ai.mistake)v.targetSpeed=driverTargetSpeed(this,v,effective);v.targetLane=neutral?v.lane:v.avoiding?v.escapeLane:driverLine(this.track,v);
   const others=this.vehicles.filter(o=>o!==v&&!o.finished&&!o.cleared&&o.pitState==='track');v.debrisCaution=this.debris.items.some(d=>d.onTrack&&d.p.y<d.ground+1.2&&mod(d.s-v.s,L)<45&&Math.abs(d.lane-v.lane)<1.8);
   if(others.some(o=>Math.abs(delta(o))<10&&((v.lane-o.lane)*(v.targetLane-o.lane)<0||Math.abs(v.targetLane-o.lane)<2.35)&&Math.abs(v.targetLane-o.lane)<Math.abs(v.lane-o.lane)))v.targetLane=v.lane;
   let ahead;let aheadDistance=75;for(const o of others){const ds=delta(o);if(ds>.05&&ds<aheadDistance&&Math.abs(o.lane-v.lane)<(o.clearance||2.2)){ahead=o;aheadDistance=ds;}}
   if(ahead&&ahead.speed<v.targetSpeed+1){
    const edge=(this.track.widthAt?.(v.s)??this.track.width)/2-1.45,blocked=ahead.retired||v.avoiding||v.blockedTime>8&&!neutral,candidates=[-edge,-edge/2,0,edge/2,edge,v.targetLane];if(blocked)for(const side of [-1,1]){if(side===this.track.pit.side&&this.track.pit.inMainSpan(v.s))continue;candidates.push(side*Math.min((this.track.widthAt?.(v.s)??this.track.width)/2+2.5,barrierOffset(this.track,v.s,side)-3.2));}let best=v.targetLane,bestScore=-Infinity;
    for(const lane of candidates){
     // Reserve the destination and reject crossing an occupied neighboring lane.
     const unsafe=others.some(o=>{
      const ds=delta(o),margin=2.65;if(Math.abs(ds)>Math.max(18,v.speed*.5))return false;
      const approaching=Math.abs(lane-o.lane)<Math.abs(v.lane-o.lane)-.1;
      if(approaching&&(Math.abs(lane-o.lane)<margin||Math.abs(lane-o.targetLane)<margin))return true;
      return Math.abs(ds)<6&&((v.lane-o.lane)*(lane-o.lane)<0);
     });
     if(unsafe)continue;
     let gap=90;for(const o of others){const ds=delta(o);if(ds>.05&&ds<gap&&Math.abs(o.lane-lane)<(o.clearance||2.2))gap=ds;}
     const score=gap-Math.abs(lane-v.lane)*1.5+(Math.abs(lane-v.targetLane)<.1?3:0);if(score>bestScore){bestScore=score;best=lane;}
    }
    v.targetLane=best;if(v.avoiding)v.escapeLane=best;if(Math.abs(best)>edge){v.avoiding=true;v.escapeLane=best;v.escapeEnd=v.progress+30;v.ai.mistake=null;}
    // Stay behind until sufficient lateral clearance is actually achieved.
    if(Math.abs(v.lane-ahead.lane)<2.65)v.targetSpeed=Math.min(v.targetSpeed,Math.max(0,ahead.speed+(delta(ahead)-(ahead.retired?7:6.5-v.driver.aggression*.6))*1.5));
   }
  }
  if(v.debrisCaution)v.targetSpeed=Math.min(v.targetSpeed,12);const limit=Math.min(this.direction?.speedLimit(v)??Infinity,Math.abs(v.lane)>(this.track.widthAt?.(v.s)??this.track.width)/2||v.avoiding?8:Infinity);if(Number.isFinite(limit))v.targetSpeed=Math.min(v.targetSpeed,limit);if(v.incidentDelay>0){v.incidentDelay=Math.max(0,v.incidentDelay-dt);v.targetSpeed=0;}
  const traffic=trafficEnvelope(this,v,effective,dt);v.targetSpeed=Math.min(v.targetSpeed,traffic.speed);
  const q=this.track.at(v.s),demand=driverThrottle(this,v,dt),lockEffect=stepWheelLock(v,dt,demand<0?-demand*effective.brake/Math.max(1,physical.brake):0,physical),acc=demand>0?effective.accel*demand*(1-.55*v.speed/effective.max):demand<0?demand*effective.brake*lockEffect.brake*v.driver.brakeStrength*(v.ai.mistake?.type==='lateBrake'?.96:1):-.45;
  v.speed=clamp(v.speed+acc*dt-q.tangent.y*9.81*dt,0,effective.max);
  if(v.repairRequested&&!v.avoiding&&mod(this.track.pit.entry-v.s,L)<100)v.targetLane=this.track.pit.entryLane;
  const spinAhead=this.track.at(v.s+3),spinYaw=(mod(Math.atan2(spinAhead.tangent.x,spinAhead.tangent.z)-Math.atan2(q.tangent.x,q.tangent.z)+Math.PI,Math.PI*2)-Math.PI)/3*v.speed;v.brakeInput=Math.max(0,-demand);
  if(detectCornerSpin(v,dt,spinYaw,effective.grip,{wet:this.weather.wetness,disabled:!!this.direction?.protected(v)||v.avoiding||v.reverseTime>0})){this.moveCornerSpin(v,dt);return;}
  const oldLane=v.lane,wantedLane=v.targetLane+(v.ai.mistake?.type==='lineError'&&!this.direction?.protected(v)?v.ai.mistake.side*.45:0);const laneStep=driverLaneStep(v,dt,wantedLane,traffic.allowLaneStep);v.lane+=laneStep;const turnAhead=this.track.at(v.s+8),turn=mod(Math.atan2(turnAhead.tangent.x,turnAhead.tangent.z)-Math.atan2(q.tangent.x,q.tangent.z)+Math.PI,Math.PI*2)-Math.PI;const overload=Math.max(0,v.speed*v.speed*q.curvature-effective.grip*1.18);if(!this.direction?.protected(v))v.lane+=Math.sign(turn)*Math.min(8,overload*.28)*dt;
  // Reverse out of a close stationary blockage before attempting a safe lane change.
  v.blockedTime=v.speed<.5&&v.targetSpeed<1?(v.blockedTime||0)+dt:0;
  if(v.blockedTime>6&&!v.reverseTime&&!this.direction?.protected(v)){const rearBlocked=this.vehicles.some(o=>o!==v&&!o.finished&&!o.cleared&&o.pitState==='track'&&delta(o)<0&&delta(o)>-11&&Math.abs(o.lane-v.lane)<2.3);if(!rearBlocked){v.reverseTime=2.4;v.blockedTime=0;}}
  if(v.reverseTime>0){v.reverseTime=Math.max(0,v.reverseTime-dt);v.speed=0;v.progress-=2.8*dt;v.aiTimer=0;}else v.progress+=v.speed*dt;this.direction?.restrictMove(v,lastProgress,dt);v.s=mod(v.progress,L);const t=this.track.at(v.s);v.x=t.p.x+t.normal.x*v.lane;v.z=t.p.z+t.normal.z*v.lane;v.y=t.p.y+Math.sin(t.bank||0)*v.lane;v.pitch=Math.asin(t.tangent.y);v.roadHeading=Math.atan2(t.tangent.x,t.tangent.z);const roadAhead=this.track.at(v.s+3),roadYaw=(mod(Math.atan2(roadAhead.tangent.x,roadAhead.tangent.z)-v.roadHeading+Math.PI,Math.PI*2)-Math.PI)/3*v.speed;const rear=rearSlip(v,dt,roadYaw,effective.grip,{easy:true,wet:this.weather.wetness,disabled:!!this.direction?.protected(v)||v.avoiding||v.reverseTime>0})*.35;driverPose(v,dt,v.roadHeading,(v.lane-oldLane)/Math.max(dt,.001),rear);v.slip=Math.abs(rear);if(Math.abs(v.lane)>(this.track.widthAt?.(v.s)??this.track.width)/2-1.1&&Math.abs(v.lane)>barrierOffset(this.track,v.s,Math.sign(v.lane)||1)-3.1)this.railContact(v);const actual=this.track.at(v.s);v.lane=(v.x-actual.p.x)*actual.normal.x+(v.z-actual.p.z)*actual.normal.z;if(v.retired)return;this.checkLap(v,Math.max(0,Math.floor(v.progress/L)));
  const tyres=tyreSummary(v),remaining=this.options.laps*L-v.progress;if(condition(v)<79||v.damage.front>.55||v.damage.tyres>.5||(tyres.wear>.72&&remaining>400)||tyres.puncture||(remaining>650&&tyreNeedsWeatherChange(tyres.compound,this.weather.wetness))){v.repairRequested=true;v.nextCompound=recommendedCompound(this.weather);}
  const entry=this.track.pit.entry,cross=mod(entry-mod(lastProgress,L),L);if(v.repairRequested&&cross<=v.progress-lastProgress)this.enterPit(v,0,lastProgress+cross);
 }
 movePlayer(v,dt,input){
  if(v.repairRequested){const pit=this.track.pit,n=pit.nearest(v.x,v.z),q=this.track.at(pit.entry),ahead=mod(pit.entry-v.s,this.track.length);if((n.dist<pit.width/2+1&&n.distance<pit.length*.32&&Math.abs(v.lane-pit.entryLane)<4)||(ahead<Math.max(1,v.speed*dt+1)&&Math.abs(v.lane-pit.entryLane)<4)){if(this.enterPit(v,n.distance)){this.pitAuto(v,dt);return;}}}
  const track=this.track,q=track.surfaceAt(v.x,v.z),spec=handling(v,this.weather),width=q.pit?track.pit.width:(q.width??track.width);
  const superSteering=this.options.steering==='super'&&!q.pit;v.offroad=q.dist>width/2+.7;
  const grip=superSteering?playerSteeringGrip(v,spec,v.offroad):v.offroad?spec.grip*.44:spec.grip;
  // Steering assistance never applies brakes or cuts throttle. Only driver input does.
  const throttle=input.throttle?1:0,brake=input.brake?1:0,easy=this.options.steering!=='direct';v.assistBrake=0;v.throttle=brake>.2?0:throttle;v.brakeInput=brake;v.pitState=q.pit?'lane':'track';
  const lockEffect=stepWheelLock(v,dt,brake,spec);
  const yawRate=steerPlayer(v,dt,input,spec,grip,superSteering?'super':this.options.steering==='super'?'easy':this.options.steering)*(v.speed<0?-1:1)*lockEffect.steering;
  if(detectCornerSpin(v,dt,yawRate,grip,{wet:this.weather.wetness,disabled:!!q.pit||v.offroad||v.speed<0||v.grounded===false})){this.moveCornerSpin(v,dt,input);return;}
  const rear=rearSlip(v,dt,yawRate,grip,{easy,wet:this.weather.wetness,disabled:q.pit||v.offroad||v.speed<0||v.grounded===false})*(superSteering?.35:1);
  v.yawRate=yawRate;v.heading+=(yawRate+spec.instability*(superSteering?.12:1)*Math.sin(this.time*3.2)*Math.min(v.speed/45,1))*dt*(v.grounded===false?.2:1);
  const diff=mod(v.heading-rear-v.velocityHeading+Math.PI,Math.PI*2)-Math.PI;
  v.velocityHeading+=diff*(1-Math.exp(-dt*(superSteering?70:easy?30:18)));
  const drift=mod(v.heading-v.velocityHeading+Math.PI,Math.PI*2)-Math.PI;v.slip=Math.abs(drift);
  const reverseHandled=stepReverse(v,dt,input,spec,q.tangent.y*Math.cos(v.heading-Math.atan2(q.tangent.x,q.tangent.z)));
  let acc=v.throttle*spec.accel*(1-.4*v.speed/spec.max)-brake*spec.brake*lockEffect.brake-.5-.00085*(v.spec.drag??1)*v.speed*v.speed-q.tangent.y*9.81*Math.cos(v.heading-Math.atan2(q.tangent.x,q.tangent.z));if(v.offroad)acc-=3+v.speed*.12;
  if(!reverseHandled)v.speed=clamp(v.speed+acc*dt,0,q.pit?PIT_SPEED_LIMIT:spec.max);v.speed=Math.min(v.speed,this.direction?.playerSpeedLimit(v,dt)??Infinity);v.x+=Math.sin(v.velocityHeading)*v.speed*dt;v.z+=Math.cos(v.velocityHeading)*v.speed*dt;
  this.pitBarriers(v);this.railContact(v);const n=track.surfaceAt(v.x,v.z),ground=contactHeight(track,v.x,v.z,n);v.pitch=Math.asin(n.tangent.y)*Math.cos(v.heading-Math.atan2(n.tangent.x,n.tangent.z));v.roadHeading=Math.atan2(n.tangent.x,n.tangent.z);v.lane=n.offset;v.s=n.s;
  v.y=ground;v.vy=0;v.grounded=true;
  this.playerTiming(v,n,dt);
  if(n.pit){v.pitState='lane';this.notice='피트레인 · 100 km/h 제한 · P 정비 요청';if(v.repairRequested)this.enterPit(v,track.pit.nearest(v.x,v.z).distance);return;}
  if(n.dist>(n.width??track.width)/2+3)this.notice='트랙 이탈 · 감속 복귀 / R 체크포인트';
 }
 moveCornerSpin(v,dt,input={}){
  const ai=v.id!==0||!!this.control,oldS=v.s;
  if(ai&&v.spinRejoin){const q=this.track.at(v.s),target=Math.atan2(q.tangent.x,q.tangent.z),error=mod(target-v.heading+Math.PI,Math.PI*2)-Math.PI;v.speed=v.throttle=0;v.heading+=clamp(error,-dt*1.8,dt*1.8);v.velocityHeading=v.heading;if(Math.abs(error)<.04){v.spinRejoin=false;v.aiTimer=0;}return;}
  const reacts=ai&&v.spinTime>v.driver.reaction+.25;
  const steer=ai?(reacts?-Math.sign(v.spinRate):0):(input.left?1:0)-(input.right?1:0);
  const active=integrateCornerSpin(v,dt,{steer,throttle:ai?0:Number(!!input.throttle),brake:ai?Number(reacts):Number(!!input.brake),wet:this.weather.wetness,recoverAtRest:ai});
  this.pitBarriers(v);this.railContact(v);
  const n=this.track.surfaceAt(v.x,v.z);v.s=n.s;v.lane=n.offset;v.offroad=n.dist>(n.pit?this.track.pit.width:(n.width??this.track.width))/2+.7;
  v.y=contactHeight(this.track,v.x,v.z,n);v.roadHeading=Math.atan2(n.tangent.x,n.tangent.z);v.pitch=Math.asin(n.tangent.y)*Math.cos(v.heading-v.roadHeading);
  if(ai){const ds=mod(v.s-oldS+this.track.length/2,this.track.length)-this.track.length/2;if(Math.abs(ds)<Math.max(8,v.speed*dt*3+5))v.progress+=ds;this.checkLap(v,Math.max(0,Math.floor(v.progress/this.track.length)));
   if(!active){v.spinRejoin=true;v.targetLane=v.lane;v.aiTimer=0;v.ai.mistake=null;v.incidentDelay=.8;}
  }else{this.playerTiming(v,n,dt);if(!v.retired)this.notice=active?'스핀 · 가속을 놓고 회전 반대로 조향 · 제동으로 감속':'접지 회복';}
 }
 railContact(v){
  const track=this.track,n=track.nearest(v.x,v.z),dir=Math.sign(n.offset)||1,normalVelocity=Math.sin(v.velocityHeading)*n.normal.x+Math.cos(v.velocityHeading)*n.normal.z;
  const facing=Math.sin(v.heading)*n.normal.x+Math.cos(v.heading)*n.normal.z;
  // Collision and rendering share the same outer line, including the curved pit bypass.
  const halfLength=modelDimensions[v.type].length/2,clearance=Math.abs(facing)*halfLength+Math.sqrt(Math.max(0,1-facing*facing))*1.04;
  const boundary=barrierOffset(track,n.s,dir)-clearance;
  if(n.dist<=boundary||v.y>n.p.y+2.4||v.grounded===false&&n.dist>boundary+Math.max(2,v.speed/120+1))return;
  const normalSpeed=Math.max(0,normalVelocity*dir*v.speed);
  if(normalSpeed>3){const surface=barrierStyle(track,n.s,dir);this.hit(v,normalSpeed*(surface==='absorber'?.72:surface==='tyres'?.60:1),dir,true);}
  else if(v.speed>25&&this.time-(v.lastScrape||0)>.2){this.events.push({kind:'scrape',vehicle:v.id,p:{x:v.x,y:v.y,z:v.z},strength:v.speed*.08});v.lastScrape=this.time;}
  v.x=n.p.x+n.normal.x*dir*(boundary-.02);v.z=n.p.z+n.normal.z*dir*(boundary-.02);v.speed*=1-clamp(normalSpeed/Math.max(v.speed,1)*.65,0,.7);
  const tangentHeading=Math.atan2(n.tangent.x,n.tangent.z),angle=mod(tangentHeading-v.velocityHeading+Math.PI,Math.PI*2)-Math.PI;
  // Choose the nearest travel direction rather than flipping a reversing car around.
  const correction=Math.abs(angle)>Math.PI/2?angle-Math.sign(angle)*Math.PI:angle;
  v.velocityHeading+=correction*.35;v.heading+=correction*.18;
 }

 pitBarriers(v){const pit=this.track.pit;if(!pit.inMainSpan(v.s))return;const q=pit.nearest(v.x,v.z),fraction=q.distance/pit.length;if(q.distance<pit.dividerStart||q.distance>pit.dividerEnd)return;const wall=-pit.side*(pit.width/2+.5),clearance=1.14;let limit=null,dir=0;if(Math.abs(q.offset-wall)<clearance){dir=q.offset<wall?1:-1;limit=wall-dir*clearance;}else if(q.offset*pit.side>pit.width/2+.3&&q.offset*pit.side<pit.width/2+2.2&&Math.abs(q.distance-pit.boxDistance)<46){dir=pit.side;limit=pit.side*(pit.width/2+.3);}if(limit===null)return;const normalSpeed=Math.max(0,(Math.sin(v.velocityHeading)*q.normal.x+Math.cos(v.velocityHeading)*q.normal.z)*dir*v.speed);if(normalSpeed>3)this.hit(v,normalSpeed,dir,true);v.x=q.p.x+q.normal.x*limit;v.z=q.p.z+q.normal.z*limit;v.speed*=1-clamp(normalSpeed/Math.max(v.speed,1)*.7,0,.7);const tangent=Math.atan2(q.tangent.x,q.tangent.z),angle=mod(tangent-v.velocityHeading+Math.PI,Math.PI*2)-Math.PI;v.velocityHeading+=angle*.25;}
 playerTiming(v,n,dt){
  const track=this.track,L=track.length,spacing=L/32;
  const ds=mod(v.s-v.lastS+L/2,L)-L/2;
  // The old narrow gate discarded a pass on the runoff, then waited a whole
  // circuit for that same gate. Count an ordered, continuous route through the
  // track AND its runoff/pit corridor; still reject teleports and skipped sectors.
  const plausible=Math.abs(ds)<=Math.max(14,Math.abs(v.speed)*dt*3+5);
  const corridor=n.pit?track.pit.width/2+4:Math.max(track.width/2+30,barrierOffset(track,v.s,1)+5,barrierOffset(track,v.s,-1)+5);
  if(plausible&&ds>0&&n.dist<=corridor){
   if(!v.started&&v.gates===0&&v.lastS>L*.8&&v.s<L*.1)v.started=true;
   let next=((v.gates+1)%32)*spacing,travel=mod(next-v.lastS,L);
   // A frame can cross more than one gate on very small custom circuits.
   for(let count=0;count<32&&travel<=ds+1e-7;count++,travel+=spacing){
    v.gates++;v.started=true;const index=(v.gates-1)%32,elapsed=this.time-v.lapStart;
    v.lapSplits[index]=elapsed;v.delta=Number.isFinite(v.bestSplits[index])?elapsed-v.bestSplits[index]:null;
    v.checkpoint=(v.gates%32)*spacing;this.checkLap(v,Math.floor(v.gates/32));
   }
  }
  const fraction=mod(v.s-v.checkpoint,L);v.progress=v.gates*spacing+clamp(fraction,0,spacing);
  if(!v.started&&v.gates===0&&v.s>L*.8)v.progress=v.s-L;
  v.lastS=v.s;
 }

 hit(v,speed,side=0,front=true,meta={}){if(this.options.damage===false||v.impactCooldown>0||speed<4)return;v.impactCooldown=.55;if(v.id===0)this.journal.invalidate('contact');const conditionBefore=exactCondition(v);const detached=damageImpact(v,speed,side,front);crashResponse(v,speed,side,front);const fx=Math.sin(v.heading),fz=Math.cos(v.heading),rx=-fz,rz=fx;const event={kind:'impact',vehicle:v.id,p:{x:v.x+fx*(front?2:-1.9)+rx*side*.8,y:v.y+.45,z:v.z+fz*(front?2:-1.9)+rz*side*.8},strength:speed,side,front,detached,carPosition:{x:v.x,y:v.y,z:v.z},velocity:{x:Math.sin(v.velocityHeading)*v.speed,y:0,z:Math.cos(v.velocityHeading)*v.speed},heading:v.heading,...meta,conditionBefore,conditionAfter:exactCondition(v),damageLoss:Math.max(0,conditionBefore-exactCondition(v))};this.errors.observeImpact(event);event.debrisIds=this.debris.spawn(event);this.events.push(event);this.control?.observe(event);if(v.id===0&&!this.control){v.heading+=side*clamp(speed*.005,0,.25);this.notice='충돌 손상 · P 피트 수리 요청';}this.stopIfDestroyed(v);}
 stopIfDestroyed(v){if(v.finished||v.retired||condition(v)>30)return !!v.retired;this.releasePit(v);v.retired=true;v.retireTime=this.time;v.speed=v.throttle=v.targetSpeed=v.reverseTime=v.crashSpin=v.crashBounce=0;v.brakeInput=1;v.repairRequested=false;if(this.pitOccupant===v.id)this.pitOccupant=null;const event={kind:'retired',vehicle:v.id,p:{x:v.x,y:v.y+.4,z:v.z},strength:0,detached:[],cause:'terminalDamage'};this.events.push(event);this.control?.addLog(v.name+' · DNF · 컨디션 '+condition(v)+'%');this.control?.observe(event);if(v.id===0&&!this.control)this.notice='컨디션 30% 이하 · 주행 불가 · DNF';return true;}
 requestPit(){const p=this.player;if(p.retired)return false;if(p.pitVisit||p.pitState==='service'||p.pitState==='tow')return p.repairRequested;p.repairRequested=!p.repairRequested;return p.repairRequested;}
 setPitWork(work){if(!['auto','tyres','repair'].includes(work)||this.player.pitVisit||this.player.pitState==='service')return false;this.player.pitWork=work;return true;}
 setPitCompound(compound){if(!compounds[compound]||this.player.pitVisit||this.player.pitState==='service')return false;this.player.nextCompound=compound;return true;}
 enterPit(v,start=0,progress=v.progress){
  if(v.retired||v.pitVisit||v.grounded===false||v.overturned||v.speed<0)return false;v.reverseSelected=false;v.reverseHold=0;const pit=this.track.pit,bay=bayIndex(pit,v.id),owner=this.pitBays.get(bay);if(bay<0)return false;if(owner!==undefined&&owner!==v.id)return false;
  const stop=pit.bays[bay];if(start>stop+1)return false;this.pitBays.set(bay,v.id);v.pitBay=bay;v.pitEntryLane=pit.nearest(v.x,v.z).offset;v.pitEntryProgress=progress;v.pitVisit=pitPlan(pit,v,start,stop);resetSpin(v);resetWheelLock(v);v.pitState='lane';v.pitDistance=start;v.serviceDone=false;v.serviceRepair=v.pitVisit.repair;v.serviceCompound=v.id===0&&!this.control?v.nextCompound:recommendedCompound(this.weather);v.serviceDuration=v.pitVisit.service;v.pitTime=0;v.pitStarted=this.time;v.slip=v.rearSlip=v.steering=0;if(v.pitVisit.inbound.duration===0){v.pitVisit.phase='service';this.beginService(v);}return true;
 }
 releasePit(v){if(this.pitBays.get(v.pitBay)===v.id)this.pitBays.delete(v.pitBay);v.pitVisit=null;this.pitOccupant=this.vehicles.find(o=>o!==v&&o.pitState==='service'&&!o.retired)?.id??null;}
 beginService(v){if(v.retired)return false;resetFlight(v);if(!v.pitVisit){v.serviceRepair=v.pitWork!=='tyres';v.serviceCompound=v.id===0&&!this.control?v.nextCompound:recommendedCompound(this.weather);v.serviceDuration=v.serviceRepair?Math.min(14,3+(100-condition(v))*.14):PIT_TIMING.minService;}this.pitOccupant=v.id;v.pitState='service';v.speed=0;v.throttle=v.brakeInput=0;v.pitTime=0;v.nextCompound=v.serviceCompound;this.events.push({kind:'serviceStart',vehicle:v.id});return true;}
 completeService(v){if(v.serviceRepair){v.damage=freshDamage();v.components=freshComponents();v.detached={};v.mechanicalFault=null;}else{v.damage.tyres=0;for(const k of Object.keys(v.detached))if(k.startsWith('wheel'))delete v.detached[k];}v.tyres=freshTyres(v.serviceCompound||v.nextCompound,this.weather);resetWheelLock(v);v.damageRevision++;v.pitState='lane';v.repairRequested=false;v.speed=0;this.pitOccupant=this.vehicles.find(o=>o!==v&&o.pitState==='service'&&!o.retired)?.id??null;v.serviceDone=true;this.events.push({kind:'repaired',vehicle:v.id});}
 service(v,dt){if(v.retired)return;v.pitTime+=dt;if(v.id===0)this.notice='정비 중 · '+Math.max(0,v.serviceDuration-v.pitTime).toFixed(1)+'초';if(v.pitTime>=v.serviceDuration){this.completeService(v);if(v.towed){v.towed=false;this.recover();this.notice='견인·수리 완료 · 마지막 체크포인트 복귀';}}}
 pitAuto(v,dt){const p=v.pitVisit,pit=this.track.pit;if(!p)return;
  // Consume time across phase boundaries instead of losing one render frame per phase.
  let left=dt;while(left>1e-9&&v.pitVisit){const duration=p.phase==='in'?p.inbound.duration:p.phase==='service'?p.service:p.outbound.duration,used=Math.min(left,Math.max(0,duration-p.phaseTime));p.phaseTime+=used;p.elapsed+=used;left-=used;
   if(p.phase==='service'){v.pitTime=p.phaseTime;v.speed=v.throttle=0;v.pitDistance=p.stop;}else{const m=(p.phase==='in'?p.inbound:p.outbound).at(p.phaseTime);v.pitDistance=(p.phase==='in'?p.start:p.stop)+m.distance;v.speed=m.speed;v.throttle=p.phase==='out'?.6:.25;v.brakeInput=p.phase==='in'&&m.speed<10?1:0;}
   if(p.phaseTime+1e-8>=duration){if(p.phase==='in'){p.phase='service';p.phaseTime=0;this.beginService(v);}else if(p.phase==='service'){this.completeService(v);p.phase='out';p.phaseTime=0;}else{v.lastPitDuration=p.elapsed;v.lastPitRepair=p.repair;v.pitDistance=pit.length;v.pitState='track';v.lane=v.targetLane=pit.exitLane;v.aiTimer=0;this.releasePit(v);this.events.push({kind:'pitExit',vehicle:v.id,duration:p.elapsed});}}
  }
  const oldX=v.x,oldZ=v.z,oldHeading=v.heading,q=pit.atDistance(v.pitDistance),travel=Math.min(v.pitDistance,Math.max(0,pit.length-v.pitDistance)),blend=Math.min(1,travel/16),park=Math.max(0,1-Math.abs(v.pitDistance-p.stop)/15),offset=(v.pitEntryLane||0)*Math.max(0,1-(v.pitDistance-p.start)/18)+pit.side*(-1.25*blend+2.95*park*park);
  v.x=q.p.x+q.normal.x*offset;v.z=q.p.z+q.normal.z*offset;v.y=q.p.y;const direction=v.speed>.5&&v.pitVisit?Math.atan2(v.x-oldX,v.z-oldZ):Math.atan2(q.tangent.x,q.tangent.z),turn=mod(direction-oldHeading+Math.PI,Math.PI*2)-Math.PI;v.heading=v.velocityHeading=oldHeading+turn*(v.pitVisit?1-Math.exp(-dt*12):1);v.wheelAngle=clamp(turn*v.spec.wheelbase/Math.max(3,v.speed),-.38,.38);v.pitch=Math.asin(q.tangent.y);v.s=q.s;v.lane=pit.side*(pit.baseOffset)+offset;v.offroad=false;
  if(v.id===0&&!this.control){this.playerTiming(v,{...q,dist:Math.abs(offset)},dt);}else{v.progress=v.pitEntryProgress+q.unwrappedS-pit.atDistance(p.start).unwrappedS;this.checkLap(v,Math.max(0,Math.floor(v.progress/this.track.length)));}
  if(v.id===0)this.notice=v.pitVisit?`PIT AUTO · ${p.phase==='service'?(p.repair?'부품 + 타이어 정비':'타이어 교체'):p.phase==='in'?'진입 중':'출구 복귀'} · ${p.elapsed.toFixed(1)} / ${p.total.toFixed(1)}초`:`PIT OUT · 총 ${v.lastPitDuration.toFixed(1)}초`;
 }
 pitAI(v,dt){const pit=this.track.pit,stop=pit.boxDistance,wait=this.pitOccupant!==null&&this.pitOccupant!==v.id;let target=v.repairRequested?(wait?stop-7:stop):pit.length+10;
  for(const o of this.vehicles){if(o===v||o.finished||o.retired||!['lane','service'].includes(o.pitState))continue;const d=o.id===0?pit.nearest(o.x,o.z).distance:o.pitDistance;if(d>v.pitDistance+.03||(Math.abs(d-v.pitDistance)<.03&&o.id<v.id))target=Math.min(target,d-6);}
  const remaining=Math.max(0,target-v.pitDistance),desired=Math.min(PIT_SPEED_LIMIT,Math.sqrt(2*8*remaining));v.speed=Math.min(desired,v.speed+5*dt);v.pitDistance+=Math.min(remaining,v.speed*dt);
  if(v.repairRequested&&!wait&&Math.abs(v.pitDistance-stop)<.15)this.beginService(v);
  const wreck=this.vehicles.find(o=>o.retired&&!o.cleared&&['lane','service'].includes(o.pitState)&&Math.abs(o.pitDistance-v.pitDistance)<16),bypass=wreck?2.3*Math.cos((v.pitDistance-wreck.pitDistance)/16*Math.PI/2)**2:0;const q=pit.atDistance(v.pitDistance),entryBlend=bypass+(v.pitEntryLane||0)*Math.max(0,1-v.pitDistance/40)**2;v.x=q.p.x+q.normal.x*entryBlend;v.z=q.p.z+q.normal.z*entryBlend;v.y=q.p.y;v.heading=v.velocityHeading=Math.atan2(q.tangent.x,q.tangent.z);v.pitch=Math.asin(q.tangent.y);v.s=q.s;v.progress=v.pitEntryProgress+q.unwrappedS-pit.start;this.checkLap(v,Math.max(0,Math.floor(v.progress/this.track.length)));if(v.pitDistance>=pit.length){v.pitState='track';v.lane=v.targetLane=pit.exitLane;v.aiTimer=0;}}
 tow(){const p=this.player;if(p.finished||p.retired||p.pitVisit||p.pitState==='tow'||p.pitState==='service')return false;this.journal.invalidate('recovery');p.pitState='tow';p.towTimer=12;p.speed=0;return true;}
 towStep(v,dt){v.towTimer-=dt;this.notice='견인 차량 이동 중 · '+Math.ceil(Math.max(0,v.towTimer))+'초';if(v.towTimer<=0&&this.pitOccupant===null){const q=this.track.pit.box;v.x=q.p.x;v.z=q.p.z;v.y=q.p.y;v.s=q.s;v.heading=v.velocityHeading=Math.atan2(q.tangent.x,q.tangent.z);v.towed=true;v.repairRequested=true;this.beginService(v);}}
 checkLap(v,lap){if(v.retired||lap<=v.lap)return;const duration=this.time-v.lapStart;this.journal.complete(v,lap,duration);v.lastLap=duration;if(duration<v.best&&v.id===0)v.bestSplits=[...v.lapSplits];v.lapSplits=[];v.best=Math.min(v.best,duration);v.lapStart=this.time;v.lap=lap;if(lap>=this.options.laps){v.finished=true;v.finishTime=this.time;v.speed=0;}}
 ranking(){return [...this.vehicles].sort((a,b)=>Number(!!a.disqualified)-Number(!!b.disqualified)||Number(!!a.retired)-Number(!!b.retired)||(a.retired&&b.retired?b.progress-a.progress:a.finished&&b.finished?(a.finishTime+(a.penaltySeconds||0))-(b.finishTime+(b.penaltySeconds||0)):a.finished?-1:b.finished?1:b.progress-a.progress));}
}

function tyreNeedsWeatherChange(compound,wet){return wet>.7&&!['wet'].includes(compound)||wet>.32&&!['inter','wet'].includes(compound)||wet<.12&&['inter','wet'].includes(compound);}

