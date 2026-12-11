import {clamp} from './track.mjs';
import {downforceAcceleration} from './vehicle-setup.mjs';
export function wheelBrakeCapacity(v,effective){return Math.max(3,effective.grip*1.22+downforceAcceleration(v)*.85);}
export function resetWheelLock(v){v.wheelLock={FL:0,FR:0,RL:0,RR:0,front:0,max:0};}
// Deterministic tyre traction budget. Brief inputs build less lock; releasing
// pressure spins the wheel back up. Arcade grip assistance does not cancel it.
export function stepWheelLock(v,dt,brake,effective){
 const lock=v.wheelLock||(resetWheelLock(v),v.wheelLock),active=v.pitState==='track'&&v.grounded!==false&&!v.retired&&!v.finished&&!v.spinActive&&v.speed>12;
 const capacity=wheelBrakeCapacity(v,effective),turn=clamp(Math.abs(v.steering||v.yawRate||0),0,1),gt=v.type.startsWith('gt3'),pressure=clamp(Number(brake)||0,0,1);
 for(const key of ['FL','FR','RL','RR']){
  const front=key[0]==='F',inner=(key.endsWith('L')?(v.steering||v.yawRate||0)>0:(v.steering||v.yawRate||0)<0),budget=capacity*(1-(front?.12:.05)*turn-(inner?.16:0)*turn),load=effective.brake*pressure*(front?1:.74),target=active?clamp((load/budget-1.02)*2.2,0,1)*(v.type==='aether'?.035:gt?.48:1):0;
  lock[key]+=(target-lock[key])*(1-Math.exp(-dt*(target>lock[key]?9:18)));if(lock[key]<.001)lock[key]=0;
  const tyre=v.tyres?.[key];if(tyre&&active&&lock[key]>.08){const extra=lock[key]*dt*Math.min(2,v.speed/45);tyre.wear=clamp(tyre.wear+extra*.0006,0,1);tyre.flatspot=clamp((tyre.flatspot||0)+extra*.0018,0,.6);tyre.temp=Math.min(145,tyre.temp+extra*1.6);}
 }
 lock.front=(lock.FL+lock.FR)*.5;lock.max=Math.max(lock.FL,lock.FR,lock.RL,lock.RR);
 return {steering:1-lock.front*.42,brake:1-lock.max*.22};
}

