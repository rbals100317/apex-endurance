import {clamp,mod} from './track.mjs';
const angle=a=>mod(a+Math.PI,Math.PI*2)-Math.PI;
export function resetSpin(v){v.spinActive=false;v.spinRejoin=false;v.spinRate=0;v.spinLoad=0;v.spinTime=0;v.spinCooldown=2;}
// Deterministic arcade rear-traction budget, separate from steering assistance.
// A brief steering tap is safe; sustained excessive lateral + pedal load breaks traction.
export function detectCornerSpin(v,dt,yaw,grip,{wet=0,disabled=false}={}){
 v.spinCooldown=Math.max(0,(v.spinCooldown||0)-dt);
 // The concept's 4-motor yaw controller suppresses ordinary corner spins; catastrophic damage can defeat it.
 if(v.type==='aether'&&(v.damage?.rear||0)<.85){v.spinLoad=0;return false;}
 if(disabled||v.speed<22||v.spinCooldown>0){v.spinLoad=Math.max(0,(v.spinLoad||0)-dt*2);return false;}
 const wear=((v.tyres?.RL?.wear||0)+(v.tyres?.RR?.wear||0))*.5;
 const lateral=Math.abs(yaw)*v.speed/Math.max(1,grip),fast=clamp((v.speed-22)/22,0,1);
 const load=lateral*fast*(.78+.28*(v.throttle||0)+.16*Number(v.brakeInput||0))*(1+wet*.18+wear*.18+(v.damage?.rear||0)*.12);
 const threshold=.93+(v.spec.downforce??1)*.035+(v.type==='formula'?.015:0);
 v.spinLoad=clamp((v.spinLoad||0)+(load>threshold?(load-threshold)*5:-1.6)*dt,0,1);
 if(v.spinLoad<.16)return false;
 v.spinActive=true;v.spinTime=0;v.spinRate=Math.sign(yaw)*clamp(1.6+(load-threshold)*2,1.6,3.1);v.spinLoad=0;
 return true;
}
// Momentum direction follows slowly while the body rotates: a real slide, not a
// cosmetic turn on the racing line. Countersteering and easing off catch it early.
export function integrateCornerSpin(v,dt,{steer=0,throttle=0,brake=0,wet=0,recoverAtRest=false}={}){
 let remaining=dt;
 while(remaining>1e-8){const h=Math.min(remaining,1/120);remaining-=h;v.spinTime+=h;
  const counter=steer*v.spinRate<0,gripBack=counter?3.2+(1-throttle)*2.5:throttle?.18:.8;
  v.spinRate*=Math.exp(-h*gripBack);
  v.heading+=v.spinRate*h;
  const slip=angle(v.heading-v.velocityHeading),catching=counter&&Math.abs(slip)<.9;
  v.velocityHeading+=slip*(1-Math.exp(-h*(catching?2.8:.12)*(1-wet*.35)));
  v.slip=Math.abs(angle(v.heading-v.velocityHeading));v.rearSlip=clamp(slip,-.8,.8);v.yawRate=v.spinRate;
  v.speed=Math.max(0,v.speed-h*(3+Math.abs(Math.sin(slip))*7+brake*9+(v.offroad?6:0)));
  v.x+=Math.sin(v.velocityHeading)*v.speed*h;v.z+=Math.cos(v.velocityHeading)*v.speed*h;
 }
 v.throttle=throttle*.2;v.brakeInput=brake;v.wheelAngle=steer*.4;
 // At rest momentum can safely realign; at speed require a genuinely caught slide.
 if(v.speed<1||(!recoverAtRest&&v.spinTime>.3&&v.slip<.18&&Math.abs(v.spinRate)<.3)){
  v.velocityHeading=v.heading;v.slip=v.rearSlip=0;resetSpin(v);return false;
 }
 return true;
}

