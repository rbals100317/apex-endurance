import {errorDraw} from './ai-error-model.mjs';
export const MECHANICAL_FAILURE_RATE=.00005; // 0.005% per car-lap, across all parts.
const faultTypes=[{key:'gearbox',name:'기어박스 작동 불량',loss:.48},{key:'radiator',name:'냉각계 누수',loss:.66},{key:'brakeFL',name:'좌전 캘리퍼 불량',loss:.6},{key:'brakeFR',name:'우전 캘리퍼 불량',loss:.6},{key:'engine',name:'엔진 출력계 불량',loss:.22}];
export function mechanicalPlan(seed,id,lap){const key=(seed>>>0)^Math.imul(id+1,0x85ebca6b);return {lap,selected:errorDraw(key,lap,0xc2b2ae35)<MECHANICAL_FAILURE_RATE,fraction:.15+errorDraw(key,lap,0x27d4eb2f)*.7,kind:Math.min(faultTypes.length-1,Math.floor(errorDraw(key,lap,0x165667b1)*faultTypes.length)),resolved:false};}
export function applyMechanicalFault(v,kind,time,lap){if(v.mechanicalFault||v.retired)return false;const fault=faultTypes[kind];if(!fault)return false;
 if(fault.key==='engine')v.damage.engine=Math.max(v.damage.engine,fault.loss);else v.components[fault.key]=Math.max(v.components[fault.key]||0,fault.loss);
 v.mechanicalFault={...fault,time,lap:lap+1};v.damageRevision++;if(v.id!==0)v.repairRequested=true;return true;
}
export function stepReliability(sim,v){
 if(sim.options.mechanicalFailures===false||sim.options.damage===false||v.retired||v.finished||v.mechanicalFault||v.progress<0)return;
 const lap=Math.floor(v.progress/sim.track.length);if(lap>=sim.options.laps)return;
 if(v.reliabilityPlan?.lap!==lap)v.reliabilityPlan=mechanicalPlan(sim.options.seed??7391,v.id,lap);
 const plan=v.reliabilityPlan;if(!plan.selected||plan.resolved||v.pitState!=='track'||v.speed<8||v.grounded===false||v.spinActive||sim.direction?.protected(v))return;
 if((v.progress/sim.track.length-lap)<plan.fraction)return;
 plan.resolved=true;if(applyMechanicalFault(v,plan.kind,sim.time,lap))sim.events.push({kind:'mechanicalFault',vehicle:v.id,key:v.mechanicalFault.key});
}

