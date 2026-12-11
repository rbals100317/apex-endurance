import {clamp} from './track.mjs';
import {tyreSummary} from './conditions.mjs';

// Authored endurance-game behaviour, in simulation seconds. Never a per-frame dice roll.
export const failureNames = {
  overheating:'엔진 과열로 인한 고장', oil:'윤활계 손상', engine:'엔진 파손',
  transmission:'변속기 파손', suspension:'휠·서스펜션 파손', crash:'심각한 충돌 손상', FUEL:'연료 소진'
};
export function freshHealth(){return {
  engineTemp:86,oilTemp:91,brakeTemp:180,coolant:1,oil:1,heatExposure:0,oilExposure:0,
  brakeExposure:0,enginePower:1,brakeFactor:1,terminal:null,lastImpact:-100,
  lastImpactStrength:0,noticeLevel:0,smoke:0
};}
const coolingDamage=v=>Math.max(v.components?.radiator||0,((v.components?.radiatorLeft||0)+(v.components?.radiatorRight||0))*.65);
export function repairHealth(v,repair){
  const h=v.health;if(!h||h.terminal)return;
  h.engineTemp=Math.min(h.engineTemp,94);h.oilTemp=Math.min(h.oilTemp,100);h.brakeTemp=Math.min(h.brakeTemp,260);
  if(repair){h.coolant=h.oil=1;h.heatExposure=h.oilExposure=h.brakeExposure=0;h.enginePower=h.brakeFactor=1;h.smoke=0;}
}
export function stepHealth(sim,v,dt){
  const h=v.health;if(!h||dt<=0||v.finished||v.retired)return;
  if(sim.options.mechanicalFailures===false||sim.options.damage===false){h.enginePower=h.brakeFactor=1;h.smoke=0;return;}
  const service=v.pitState==='service',tow=v.pitState==='tow',running=!service&&!tow;
  const speed=Math.abs(v.speed),load=running?clamp(v.throttle||0,0,1):0,air=sim.weather.airTemp??25;
  const radiator=coolingDamage(v),pace=(v.id!==0||sim.autopilot)&&h.engineTemp>110?'eco':v.id===0?sim.pace:'balanced';
  if(running){
    h.coolant=clamp(h.coolant-Math.max(0,radiator-.32)*.0025*dt,0,1);
    h.oil=clamp(h.oil-Math.max(0,v.damage.engine-.42)*.0018*dt,0,1);
  }
  const airflow=clamp(speed/65,0,1),heat=load*(pace==='push'?36:pace==='eco'?10:20)+(v.boostActive?14:0);
  const target=running?air+56+heat-airflow*8+radiator*55+(1-h.coolant)*60:air+36;
  h.engineTemp=clamp(h.engineTemp+(target-h.engineTemp)*(1-Math.exp(-dt/(target>h.engineTemp?32:service?10:20))),air,190);
  h.oilTemp+=(h.engineTemp+8+load*9-h.oilTemp)*(1-Math.exp(-dt/38));
  const brakeHeat=(v.brakeInput||0)*speed*2.5,brakeCooling=(h.brakeTemp-air)*(.018+speed*.00065);
  h.brakeTemp=clamp(h.brakeTemp+(running?brakeHeat-brakeCooling:-(h.brakeTemp-air)*.07)*dt,air,1200);
  h.brakeFactor=clamp(1-Math.max(0,h.brakeTemp-720)/900,.55,1);
  h.brakeExposure=clamp(h.brakeExposure+(h.brakeTemp>980?(h.brakeTemp-980)/220:-.8)*dt,0,100);
  if(running&&h.brakeExposure>12){for(const k of ['brakeFL','brakeFR'])v.components[k]=clamp(v.components[k]+dt*.0015,0,1);}
  h.heatExposure=clamp(h.heatExposure+(h.engineTemp>132?(h.engineTemp-132)/16:-.6)*dt,0,100);
  h.oilExposure=clamp(h.oilExposure+(h.oil<.18&&load>.15?(.18-h.oil)*12:-.5)*dt,0,100);
  const damageBefore=v.damage.engine;
  if(running&&h.engineTemp>126)v.damage.engine=clamp(v.damage.engine+(h.engineTemp-126)*dt*.00013,0,1);
  if(running&&h.oil<.2)v.damage.engine=clamp(v.damage.engine+(.2-h.oil)*dt*.006,0,1);
  if(Math.floor(damageBefore*100)!==Math.floor(v.damage.engine*100))v.damageRevision++;
  h.enginePower=clamp(1-Math.max(0,h.engineTemp-116)*.018-Math.max(0,.35-h.oil)*.8,.38,1);
  h.smoke=clamp((h.engineTemp-119)/40+(1-h.coolant)*.4,0,1);
  if(h.heatExposure>=28)h.terminal='overheating';
  else if(h.oilExposure>=18)h.terminal='oil';
  else if(v.damage.engine>=.98)h.terminal='engine';
  else if(v.components.gearbox>=.97)h.terminal='transmission';
  const severity=h.engineTemp>=125||h.coolant<.25?2:h.engineTemp>=110||h.coolant<.55?1:0;
  if(severity>h.noticeLevel){sim.events.push({kind:'healthWarning',vehicle:v.id,severity});}
  h.noticeLevel=severity;
  if((v.id!==0||sim.autopilot)&&(h.engineTemp>114||h.coolant<.55||h.oil<.45)){
    v.repairRequested=true;v.pitWork='repair';
  }
}
export function crashFailure(v){
  if(v.damage.engine>=.98)return 'engine';
  if(v.components.gearbox>=.97)return 'transmission';
  if(Object.keys(v.detached).some(k=>/^wheel[FR][LR]$/.test(k)))return 'suspension';
  return null;
}
// One actionable alert at a time. The complete telemetry lives in the status drawer.
export function vehicleAlert(sim,v){
  const h=v.health;
  if(v.retired)return {level:'critical',text:'DNF · '+(failureNames[v.retireReason]||'차량 주행 불가')};
  if(v.pitState==='tow')return {level:'info',text:'견인 중 · '+Math.ceil(Math.max(0,v.towTimer))+'초'};
  if(v.pitState==='service')return {level:'info',text:'정비 중 · '+Math.ceil(Math.max(0,v.serviceDuration-v.pitTime))+'초'};
  if(v.pitVisit)return {level:'info',text:v.pitVisit.phase==='out'?'피트 출구 · 자동 복귀 중':'피트 진입 · 자동 정비 중'};
  if(h?.engineTemp>=125)return {level:'critical',text:'엔진 과열 · 페이스를 낮추고 피트로 진입하세요'};
  if(h?.oil<.25)return {level:'critical',text:'오일 부족 · 즉시 피트 정비가 필요해요'};
  if(tyreSummary(v).puncture)return {level:'critical',text:'타이어 펑크 · 감속 후 피트로 진입하세요'};
  if(h?.brakeTemp>=850)return {level:'warn',text:'브레이크 과열 · 제동 거리를 늘리세요'};
  if(v.fuel<=0)return {level:'critical',text:'연료 소진 · 차량 상태에서 견인을 요청하세요'};
  if(h?.coolant<.55||coolingDamage(v)>.45)return {level:'warn',text:'냉각계 손상 · 이번 랩 피트 정비 권장'};
  if(h?.engineTemp>=110)return {level:'warn',text:'엔진 온도 상승 · 절약 페이스로 식히세요'};
  if(v.fuel/v.tank<.2)return {level:'warn',text:'연료 부족 · 이번 랩 피트 권장'};
  if(h&&sim.time-h.lastImpact<6)return {level:'warn',text:'차량 접촉 · 상태를 확인하고 필요하면 정비하세요'};
  if(v.repairRequested)return {level:'info',text:'BOX THIS LAP · 파란 피트 진입로로 들어가세요'};
  if(v.fatigue>85)return {level:'warn',text:'드라이버 피로 · 다음 피트에서 교대하세요'};
  return {level:'ok',text:''};
}
