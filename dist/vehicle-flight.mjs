import {contactHeight} from './terrain.mjs';
import {clamp,mod} from './track.mjs';
import {downforceAcceleration} from './vehicle-setup.mjs';
const angle=a=>mod(a+Math.PI,Math.PI*2)-Math.PI;
export function resetFlight(v){v.grounded=true;v.vy=0;v.airTime=0;v.airHeight=0;v.bodyRoll=0;v.pitchRate=v.rollRate=0;v.overturned=false;v.flightCooldown=.4;}
export function launchVehicle(v,upward=0){
 if(v.retired||v.finished||v.grounded===false)return false;
 v.grounded=false;v.airTime=0;v.airHeight=.03;v.y+=.03;v.vy=Math.sin(v.pitch||0)*v.speed+upward;
 v.pitchRate=(v.crashPitchVelocity||0)*.3+.08;v.rollRate=(v.crashRollVelocity||0)*.5+(v.rearSlip||0)*.8;
 v.crashBounce=v.crashBounceVelocity=0;return true;
}
export function liftAtCrest(sim,v,dt){
 v.flightCooldown=Math.max(0,(v.flightCooldown||0)-dt);
 if(v.retired||v.finished||v.pitState!=='track'||v.speed<28||v.flightCooldown>0)return false;
 // Required tyre normal force: gravity + aero + signed vertical curvature.
 // Amplified crest unloading makes high-speed takeoff more frequent (arcade tuning).
 const curvature=sim.track.scalarAt(v.s,'verticalCurvature');
 const direction=Math.cos(v.velocityHeading-(v.roadHeading??v.heading));
 const normal=9.81+downforceAcceleration(v)+v.speed*v.speed*curvature*direction*direction*1.22;
 if(normal<-.15)return launchVehicle(v,.45);
 return false;
}
export function stepFlight(sim,v,dt){
 // Fixed maximum integration step prevents tunnelling and frame-rate-dependent
 // torque explosions; airborne cars keep their momentum instead of following AI rails.
 let remaining=dt;
 while(remaining>1e-8&&v.grounded===false&&!v.retired&&!v.finished){
  const h=Math.min(remaining,1/120);remaining-=h;v.airTime+=h;
  const flow=Math.atan2(v.vy,Math.max(1,v.speed)),attack=angle((v.pitch||0)-flow),fast=clamp((v.speed-55)/35,0,1.6),df=v.spec.downforce??1;
  const exposed=Math.max(0,Math.sin(attack)),lift=Math.min(13.5,exposed*v.speed*v.speed*.0021);
  const pitchTorque=fast*(.34/df+3.8*exposed)*(1+v.damage.front*.8)-Math.sin(attack)*df*.65;
  v.pitchRate=clamp((v.pitchRate||0)+(pitchTorque-(v.pitchRate||0)*.22)*h,-6,6);
  v.rollRate=clamp((v.rollRate||0)+((v.damage.left-v.damage.right)*fast*.8-(v.rollRate||0)*.14)*h,-5,5);
  v.pitch=(v.pitch||0)+v.pitchRate*h;v.bodyRoll=(v.bodyRoll||0)+v.rollRate*h;
  const upright=Math.max(0,Math.cos(attack)*Math.cos(v.bodyRoll));
  v.vy+=(-9.81-downforceAcceleration(v)*upright*.3+lift)*h;
  v.speed=Math.max(0,v.speed-(.0003*(v.spec.drag??1)+exposed*.001)*v.speed*v.speed*h);
  v.x+=Math.sin(v.velocityHeading)*v.speed*h;v.z+=Math.cos(v.velocityHeading)*v.speed*h;v.y+=v.vy*h;
  const n=sim.track.surfaceAt(v.x,v.z),roadPitch=Math.asin(n.tangent.y)*Math.cos(v.velocityHeading-Math.atan2(n.tangent.x,n.tangent.z));
  const ground=contactHeight(sim.track,v.x,v.z,n);const oldS=v.s;v.s=n.s;v.lane=n.offset;v.offroad=n.dist>(n.pit?sim.track.pit.width:(n.width??sim.track.width))/2;
  v.airHeight=Math.max(0,v.y-ground);
  if(v.id===0&&!sim.control)sim.playerTiming(v,n,h);
  else {const ds=mod(v.s-oldS+sim.track.length/2,sim.track.length)-sim.track.length/2;if(Math.abs(ds)<Math.max(8,v.speed*h*3))v.progress+=ds;sim.checkLap(v,Math.max(0,Math.floor(v.progress/sim.track.length)));}
  if(v.finished)break;
  // Body contact support includes the roof / nose during a rotation.
  const pitchError=angle(v.pitch-roadPitch),inverted=Math.cos(pitchError)*Math.cos(v.bodyRoll)<.25;
  const support=Math.abs(Math.sin(pitchError))*1.7+Math.abs(Math.sin(v.bodyRoll))*.65+(1-Math.cos(pitchError)*Math.cos(v.bodyRoll))*.7;
  if(v.y<=ground+support&&v.airTime>.055){
   const impact=Math.max(0,v.speed*Math.sin(roadPitch)-v.vy),hard=impact>3.5||inverted;
   v.y=ground+support;v.grounded=true;v.vy=0;v.airHeight=0;v.flightCooldown=.35;
   v.overturned=inverted;v.pitchRate=v.rollRate=0;
   if(hard){sim.hit(v,Math.max(4,impact*2.4+(inverted?Math.min(32,v.speed*.48):0)),Math.sign(Math.sin(v.bodyRoll)),pitchError>=0,{cause:inverted?'rollover':'landing'});v.speed*=inverted?.25:clamp(1-impact*.015,.55,1);}
   if(!inverted){v.pitch=roadPitch;v.bodyRoll=0;}else {v.speed=0;v.throttle=0;v.targetSpeed=0;}
   // Rejoin AI using the landed position, without snapping to the old rail.
   v.targetLane=v.lane;v.aiTimer=0;
   if(inverted&&(v.id!==0||sim.control)&&!v.retired){v.retired=true;v.retireTime=sim.time;v.repairRequested=false;sim.control?.addLog(v.name+' · 전복으로 주행 불가 · DNF');}
   if(v.id===0)sim.notice=inverted?'전복 · R 복귀 / T 견인':hard?'강한 착지 · Q → 2 차량 상태 확인':'접지 회복';
  }else if(v.airHeight<2.4){sim.railContact(v);}
 }
}

