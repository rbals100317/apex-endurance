import {freshHealth,stepHealth,repairHealth,crashFailure,failureNames} from './endurance-health.mjs';
import {RaceSim} from './race.mjs';
import {catalog,classOf} from './endurance-catalog.mjs';
import {clamp} from './track.mjs';
import {tyreSummary,recommendedCompound} from './conditions.mjs';
export class EnduranceSim extends RaceSim{
 constructor(track,options){super(track,{...options,laps:100000});this.duration=Math.max(30,Number(options.duration)||720);this.eventHours=Number(options.eventHours)||24;this.startHour=Number.isFinite(Number(options.startHour))?Number(options.startHour):15;this.autopilot=!!options.autopilot;this.pace='balanced';this.pitFuel=100;this.driverSwap=true;this.boost=false;this.checkered=false;this.raceLog=[];for(const v of this.vehicles){const c=catalog[v.type]||{};v.health=freshHealth();v.raceClass=classOf(v.type);v.tank=c.tank||100;v.fuel=v.tank*(v.id===0?(options.startFuel||100)/100:.9);v.energy=100;v.fatigue=0;v.stops=0;v.stint=0;v.driverIndex=0;v.baseSpec={...v.spec};v.fuelBurn=c.burn||1;v.skill=options.difficulty*(.97+(v.id%4)*.012);}}
 get remaining(){return Math.max(0,this.duration-this.time);}
 get hour(){return (this.startHour+this.time/this.duration*this.eventHours)%24;}
 get classRanking(){return this.ranking().filter(v=>v.raceClass===this.player.raceClass);}
 toggleAutopilot(){this.autopilot=!this.autopilot;const p=this.player;p.gates=Math.max(0,Math.floor(p.progress/this.track.length*32));p.lastS=p.s;p.ai.motionSuspended=true;return this.autopilot;}
 movePlayer(v,dt,input){if(this.autopilot){super.moveAI(v,dt);v.gates=Math.max(0,Math.floor(v.progress/this.track.length*32));v.lastS=v.s;}else super.movePlayer(v,dt,input);}
 step(dt,input={}){if(this.finished||this.direction?.stopped)return;const pace={eco:.88,balanced:1,push:1.06};for(const v of this.vehicles){if(v.finished||v.retired)continue;const cooling=(v.id!==0||this.autopilot)&&v.health.engineTemp>110;const factor=cooling?pace.eco:v.id===0?pace[this.pace]:1;const boost=v.type==='porsche919evo'&&v.energy>1&&(v.id===0?this.boost:Math.sin(this.time*.12+v.id)>.65)&&v.pitState==='track'&&v.health.engineTemp<125;v.boostActive=boost;v.spec.max=v.baseSpec.max*factor*(boost?1.07:1)*(.75+.25*v.health.enginePower);v.spec.brake=v.baseSpec.brake*v.health.brakeFactor;v.spec.accel=v.baseSpec.accel*factor*(boost?1.36:1)*(v.fuel<=0?0:1)*v.health.enginePower;v.spec.grip=v.baseSpec.grip*(1-Math.max(0,v.fatigue-65)*.002);if(v.fuel<=0){v.speed=Math.max(0,v.speed-dt*6);if(v.id===0)input={...input,throttle:false};else{v.retired=true;v.retireReason='FUEL';this.releasePit(v);}}}
 const before=this.time;super.step(dt,input);const elapsed=this.time-before;if(!elapsed)return;
 for(const v of this.vehicles){stepHealth(this,v,elapsed);if(this.stopIfDestroyed(v))continue;if(v.finished||v.retired||v.pitState==='service'||v.pitState==='tow')continue;const rate=v.tank/Math.max(180,Math.min(2700,this.duration*.42));const load=clamp(Math.abs(v.speed)/55,.04,1.4);const p=v.id===0?this.pace:'balanced';v.fuel=Math.max(0,v.fuel-rate*load*elapsed*v.fuelBurn*(p==='eco'?.72:p==='push'?1.22:1));v.stint+=elapsed;v.fatigue=clamp(v.fatigue+elapsed*100/Math.max(240,this.duration*.65),0,100);v.energy=clamp(v.energy+elapsed*(v.boostActive?-12:(v.brakeInput?11:1.4)),0,100);if(v.type==='porsche919evo')for(const tyre of Object.values(v.tyres))tyre.wear=Math.min(1,tyre.wear+Math.abs(v.speed)*elapsed/95000);
 const ai=v.id!==0||this.autopilot;if(ai&&v.fuel<v.tank*.23&&this.remaining>15){v.repairRequested=true;v.nextCompound=recommendedCompound(this.weather);}if(ai&&v.fatigue>88&&this.remaining>80)v.repairRequested=true;
 }
 this.weather.night=this.hour<6||this.hour>=19;this.finished=!!this.player.retired||this.player.finished;
 }
 checkLap(v,lap){const old=v.lap;super.checkLap(v,lap);if(lap<=old||v.retired)return;if(this.time>=this.duration){const leader=this.ranking().find(c=>!c.retired);if(leader===v)this.checkered=true;}if(this.checkered){v.finished=true;v.finishTime=this.time;v.finishProgress=v.progress;v.speed=0;}}
 enterPit(v,...args){const needsCooling=v.health&&(v.health.engineTemp>110||v.health.coolant<.92||v.health.oil<.9);if(needsCooling&&v.pitWork==='auto')v.pitWork='repair';const ok=super.enterPit(v,...args);if(!ok)return ok;v.fuelAtEntry=v.fuel;v.fuelTarget=v.tank*(v.id===0?this.pitFuel/100:1);v.changeDriver=v.id===0?this.driverSwap:true;v.refuelAmount=Math.max(0,v.fuelTarget-v.fuel);const extra=v.refuelAmount/7+(v.changeDriver?7:0)+(v.serviceRepair&&needsCooling?8:0);v.pitVisit.service+=extra;v.pitVisit.total+=extra;v.serviceDuration=v.pitVisit.service;return true;}
 beginService(v){const result=super.beginService(v);if(v.towed){v.fuelAtEntry=v.fuel;v.fuelTarget=v.tank;v.changeDriver=true;v.serviceDuration+=15;}return result;}
 completeService(v){super.completeService(v);repairHealth(v,v.serviceRepair);v.fuel=Math.max(v.fuel,v.fuelTarget??v.tank);if(v.changeDriver){v.fatigue=0;v.stint=0;v.driverIndex=(v.driverIndex+1)%3;}v.stops++;this.raceLog.push({time:this.time,id:v.id,stop:v.stops});}
 hit(v,speed,side=0,front=true,meta={}){const revision=v.damageRevision;super.hit(v,speed,side,front,meta);if(v.health&&v.damageRevision!==revision){v.health.lastImpact=this.time;v.health.lastImpactStrength=speed;}}
 stopIfDestroyed(v){
  if(v.finished||v.retired)return !!v.retired;
  const reason=this.options.damage===false?null:(v.health?.terminal||crashFailure(v));
  if(!reason){const stopped=super.stopIfDestroyed(v);if(stopped)v.retireReason='crash';return stopped;}
  this.releasePit(v);v.retired=true;v.retireReason=reason;v.retireTime=this.time;v.speed=v.throttle=v.targetSpeed=v.reverseTime=v.crashSpin=0;v.brakeInput=1;v.repairRequested=false;
  if(v.health){v.health.terminal=reason;v.health.smoke=['overheating','oil','engine'].includes(reason)?1:0;}
  const event={kind:'retired',vehicle:v.id,p:{x:v.x,y:v.y+.5,z:v.z},strength:0,detached:[],cause:reason};this.events.push(event);this.direction?.addLog(v.name+' · '+failureNames[reason]+' · DNF');
  if(v.id===0)this.notice=failureNames[reason]+' · DNF';return true;
 }
 ranking(){return [...this.vehicles].sort((a,b)=>Number(!!a.retired)-Number(!!b.retired)||b.lap-a.lap||(a.finished&&b.finished?a.finishTime-b.finishTime:a.finished?-1:b.finished?1:b.progress-a.progress));}
}
