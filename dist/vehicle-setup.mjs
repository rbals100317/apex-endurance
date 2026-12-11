import {isGT3} from './vehicle-types.mjs';
// Deliberately accessible arcade tuning, shared by the preview and simulation.
export const aeroLoadMultiplier=1.25;
export const setups=Object.freeze({
 speed:Object.freeze({label:'최고속력',max:1.08,grip:.86,drag:.68,downforce:.42,description:'직선 속도 +8% · 코너 접지 −14% · 언덕에서 이륙 위험 높음'}),
 downforce:Object.freeze({label:'다운포스',max:.94,grip:1.18,drag:1.3,downforce:1.75,description:'직선 속도 −6% · 코너 접지 +18% · 언덕 안정성 높음'}),
 balance:Object.freeze({label:'밸런스',max:1,grip:1,drag:1,downforce:1,description:'속도·코너 접지·언덕 안정성의 균형'})
});
export function tuneVehicle(base,key='balance'){const setup=setups[key]||setups.balance;return {...base,max:base.max*setup.max,grip:base.grip*setup.grip,drag:setup.drag,downforce:setup.downforce*aeroLoadMultiplier,setupLabel:setup.label};}
export function downforceAcceleration(v){const wingHealth=Math.max(.15,1-(v.damage.front*.45+v.damage.rear*.55)),coefficient=v.spec.aeroCoefficient??({formula:.0006,hypercar:.00045,gt3:.00032,gt3_lambo:.00034,gt3_bmw:.00033}[v.type]||(isGT3(v.type)?.00033:v.type==='indycar'?.00048:v.type==='formula_e'?.00040:.00045));return v.speed*v.speed*coefficient*(v.spec.downforce??1)*wingHealth*(v.type==='aether'?1+(v.aether?.activeAero||0)*.25:1);}

