// Signed longitudinal speed: S brakes first, then selects reverse after a short
// stationary hold. W brakes reverse motion before returning to forward drive.
export const REVERSE_LIMIT=45/3.6;
export function stepReverse(v,dt,input,spec,grade=0){
 const request=!!input.reverse&&!input.throttle;
 if(v.speed>.1){v.reverseSelected=false;v.reverseHold=0;return false;}
 if(v.speed>=-.05&&!v.reverseSelected){
  v.reverseHold=request?(v.reverseHold||0)+dt:0;
  if(!request)return false;
  v.speed=0;v.throttle=0;v.brakeInput=1;
  if(v.reverseHold<.35)return true;
  v.reverseSelected=true;
 }
 if(!v.reverseSelected&&v.speed>=0)return false;
 const brake=!!input.throttle||!!input.brake&&!request;
 if(brake){v.speed=Math.min(0,v.speed+spec.brake*dt);v.throttle=0;v.brakeInput=1;if(v.speed===0&&input.throttle){v.reverseSelected=false;v.reverseHold=0;}return true;}
 v.throttle=request?1:0;v.brakeInput=0;
 const limit=Math.min(REVERSE_LIMIT,spec.max*.2),acc=request?-Math.min(9,spec.accel*.4)*(1-Math.abs(v.speed)/limit*.45):4;
 v.speed=Math.max(-limit,Math.min(0,v.speed+(acc-grade*9.81)*dt));return true;
}

