import {tyreSummary,recommendedCompound,compounds} from './conditions.mjs';
import {condition} from './damage.mjs';
import {pitPlan} from './pit-stop.mjs';
export class PitStrategy{
 constructor(sim){this.sim=sim;this.samples=new Map();}
 update(){const s=this.sim,v=s.player,t=tyreSummary(v),prev=this.samples.get(v.id);let sample=prev;
  if(!sample||sample.compound!==t.compound||t.wear<sample.wear-1e-6)sample={compound:t.compound,distance:0,wearUsed:0};
  const distance=prev?v.progress-prev.progress:0;
  if(prev&&distance>0&&distance<Math.max(20,Math.abs(v.speed)*.3)&&v.pitState==='track'&&!v.pitVisit&&t.wear>=prev.wear){sample.distance+=distance;sample.wearUsed+=t.wear-prev.wear;}
  sample.progress=v.progress;sample.wear=t.wear;this.samples.set(v.id,sample);
 }
 advice(v=this.sim.player){const s=this.sim,t=tyreSummary(v),sample=this.samples.get(v.id),remaining=Math.max(0,(s.options.laps*s.track.length-Math.max(0,v.progress))/s.track.length),ready=sample?.distance>=Math.min(200,s.track.length*.1)&&sample.wearUsed>1e-7,rate=ready?sample.wearUsed/sample.distance:null,lifeLaps=rate?Math.max(0,(.75-t.wear)/(rate*s.track.length)):null,recommended=recommendedCompound(s.weather),wetTyres=['inter','wet'].includes(t.compound),weatherChange=s.weather.wetness>.67?t.compound!=='wet':s.weather.wetness>.32?!wetTyres:s.weather.wetness<.12&&wetTyres;
  let action='stay',reason='현재 타이어로 주행 유지';
  if(v.retired){action='retired';reason='DNF · 정비 불가';}
  else if(t.puncture||t.wear>=.75){action='box';reason=t.puncture?'펑크 · 피트 진입 권고':'타이어 수명 부족 · 피트 진입 권고';}
  else if(weatherChange){action='box';reason='노면에 맞는 '+compounds[recommended].label+' 교체 권고';}
  else if(v.mechanicalFault||condition(v)<85||v.damage.front>.35||v.damage.rear>.4){action='repair';reason=v.mechanicalFault?v.mechanicalFault.name+' · 부품 포함 정비 권고':'주요 손상 · 부품 포함 정비 권고';}
  else if(lifeLaps!==null&&lifeLaps<Math.min(1.2,remaining)){action='next';reason='다음 피트 진입에서 타이어 교체 권고';}
  else if(lifeLaps!==null&&lifeLaps>=remaining){reason='현재 페이스라면 타이어로 완주 가능';}
  const total=s.track.pit?pitPlan(s.track.pit,{...v,pitWork:action==='repair'?'repair':v.pitWork}).total:null;
  return {action,reason,remainingLaps:remaining,lifeLaps,collecting:!ready,recommended,total};
 }
}
export function strategyText(advice){return advice.reason+'.\n'+(advice.lifeLaps===null?'마모 추세 수집 중.':'권장 교체 마모도까지 약 '+advice.lifeLaps.toFixed(1)+'랩.')+' 남은 거리 '+advice.remainingLaps.toFixed(1)+'랩.'+(advice.total?'\n현재 작업 예상 진입·정비·복귀 총 '+advice.total.toFixed(1)+'초.':'');}

