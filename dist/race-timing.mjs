// Time gaps measured at shared distance lines, independent of current speed.
export class RaceTiming{
 constructor(sim){this.sim=sim;this.spacing=sim.track.length/80;this.previous=new Map();this.crossings=new Map();for(const v of sim.vehicles){this.previous.set(v.id,{progress:v.progress,time:sim.time});this.crossings.set(v.id,new Map());}}
 update(){const s=this.sim;for(const v of s.vehicles){const prev=this.previous.get(v.id),marks=this.crossings.get(v.id),now={progress:v.progress,time:s.time};this.previous.set(v.id,now);if(!prev||v.progress<=prev.progress||v.progress-prev.progress>s.track.length*.25)continue;
  const first=Math.floor(prev.progress/this.spacing)+1,last=Math.floor(v.progress/this.spacing);
  for(let i=first;i<=last;i++){const f=(i*this.spacing-prev.progress)/(v.progress-prev.progress);marks.set(i,prev.time+(s.time-prev.time)*f);}
  while(marks.size>200)marks.delete(marks.keys().next().value);
 }}
 gap(ahead,behind){if(!ahead||!behind||ahead.retired||behind.retired)return null;if(ahead.id===behind.id)return {seconds:0};
  if(ahead.finished&&behind.finished)return {seconds:Math.max(0,behind.finishTime+(behind.penaltySeconds||0)-ahead.finishTime-(ahead.penaltySeconds||0))};
  const distance=ahead.progress-behind.progress;if(distance<0)return null;
  if(distance>=this.sim.track.length)return {laps:Math.max(1,Math.floor(distance/this.sim.track.length))};
  const index=Math.floor(behind.progress/this.spacing),a=this.crossings.get(ahead.id)?.get(index),b=this.crossings.get(behind.id)?.get(index);
  return Number.isFinite(a)&&Number.isFinite(b)?{seconds:Math.max(0,b-a)}:null;
 }
}
export function gapLabel(gap){return !gap?'—':gap.laps?'+'+gap.laps+' LAP': '+'+gap.seconds.toFixed(1)+'s';}
export class LapJournal{
 constructor(sim){this.sim=sim;this.laps=[];this.reasons=new Set();this.revision=0;}
 invalidate(reason){this.reasons.add(reason);}
 observe(){const s=this.sim,v=s.player;if(v.finished||v.retired)return;if(v.offroad)this.invalidate('track');if(v.pitState!=='track'||v.pitVisit)this.invalidate('pit');if(s.direction?.protected(v)||s.direction?.stopped)this.invalidate('neutral');}
 complete(v,lap,duration){if(v.id!==0)return;this.observe();const points=[7,15,23,31].map(i=>v.lapSplits[i]),sectors=points.map((x,i)=>Number.isFinite(x)&&(!i||Number.isFinite(points[i-1]))?x-(i?points[i-1]:0):null);
  this.laps.push({lap,duration,valid:this.reasons.size===0,reasons:[...this.reasons],sectors,compound:v.tyres?.FL?.compound||'medium'});this.reasons.clear();this.revision++;
 }
}
export const lapReasonLabels={track:'트랙 이탈',pit:'피트',neutral:'황기·SC',contact:'충돌',recovery:'복귀·견인'};

