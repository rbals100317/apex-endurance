import {clamp} from './track.mjs';
// A single simulation event drives both sound and the exhaust plume. No frame-rate
// random trigger, no effects on electric cars, reverse, retired cars or pit service.
export function stepExhaust(v,p,dt){
 const e=v.exhaustFX??={serial:0,age:99,strength:0,flame:0,heat:0,clock:0,next:Infinity,remaining:0,lastThrottle:v.throttle||0,lastShift:v.powertrain?.serial||0,cooldown:0};
 if(!(dt>0))return e;
 const s=v.powertrain||{},throttle=Number(v.throttle)||0,r=(s.rpm||0)/p.redline;
 e.clock+=dt;e.age+=dt;e.cooldown=Math.max(0,e.cooldown-dt);
 const disabled=p.electric||v.retired||v.cleared||v.finished||['service','tow'].includes(v.pitState)||v.speed<0||v.reverseSelected;
 e.heat=clamp(e.heat+((disabled?0:r*(.25+.75*(s.load||0)))-e.heat)*(1-Math.exp(-dt*.45)),0,1);
 const lift=e.lastThrottle>.55&&throttle<.18,shift=s.serial!==e.lastShift;
 if(disabled){e.remaining=0;e.next=Infinity;e.flame=0;e.strength=0;}
 else {
  if(e.cooldown===0&&r>.45&&Math.abs(v.speed)>6&&e.heat>.10&&(lift||shift&&r>.62)){
   e.remaining=lift?(p.turbo>0?3:2):1;e.next=e.clock;e.cooldown=.48;
   e.burstStrength=clamp(.28+r*.38+e.heat*.28+(p.turbo||0)*.12,.25,1);
  }
  if(e.remaining&&e.clock>=e.next){
   e.serial++;e.age=0;e.strength=e.burstStrength*(.76+.24*Math.sin(e.serial*2.399)**2);
   e.remaining--;e.next=e.clock+.068+(e.serial%3)*.023;
  }
  e.flame=e.age<.13?e.strength*Math.exp(-e.age*22)*Math.min(1,e.heat*2.5):0;
 }
 e.lastThrottle=throttle;e.lastShift=s.serial;return e;
}

