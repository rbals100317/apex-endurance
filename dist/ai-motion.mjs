import {clamp,mod} from './track.mjs';
const angle=(a,b)=>mod(a-b+Math.PI,Math.PI*2)-Math.PI;
const approach=(a,b,step)=>a+clamp(b-a,-step,step);
// Limit lateral acceleration as well as speed. A target-line change cannot
// instantaneously reverse lateral velocity (and therefore the car's heading).
export function driverLaneStep(v,dt,target,allow=()=>true){
 const state=v.ai,error=target-v.lane,rate=1.7+v.driver.aggression;
 const desired=Math.sign(error)*Math.min(rate,Math.sqrt(2*1.8*Math.abs(error)),Math.abs(error)*2.5);
 state.laneVelocity=approach(state.laneVelocity||0,desired,1.8*dt);
 let step=state.laneVelocity*dt;if(Math.abs(step)>Math.abs(error)&&Math.sign(step)===Math.sign(error)){step=error;state.laneVelocity=0;}
 if(!allow(step)){state.laneVelocity=0;return 0;}return step;
}
// Body yaw and road-wheel travel are continuous, even at low speed, a wrapped
// angle, a changing avoidance line or a sharp sampled centreline tangent.
export function driverPose(v,dt,roadHeading,lateralSpeed,rear=0){
 const state=v.ai,course=roadHeading-Math.atan2(lateralSpeed,Math.max(3,v.speed));
 const old=state.bodyHeading??v.heading,error=angle(course+rear,old);
 const maxRate=Math.min(1.6,.25+Math.abs(v.speed)*.055);
 state.bodyYaw=approach(state.bodyYaw||0,clamp(error/.12,-maxRate,maxRate),5*dt);
 let step=state.bodyYaw*dt;if(Math.abs(step)>Math.abs(error)&&Math.sign(step)===Math.sign(error)){step=error;state.bodyYaw=step/dt;}
 state.bodyHeading=old+step;v.heading=state.bodyHeading;v.velocityHeading=course;v.yawRate=state.bodyYaw;
 const wheel=clamp(Math.atan(v.spec.wheelbase*state.bodyYaw/Math.max(4,v.speed)),-.45,.45);
 v.wheelAngle=approach(v.wheelAngle||0,wheel,.9*dt);v.steering=v.wheelAngle/.45;
}

