import {mod} from './track.mjs';
export const AI_ERROR_RATES=Object.freeze({lapIncident:.08,brakingMiss:.03});
function mix(value){let x=value>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return (x^(x>>>15))>>>0;}
export function errorDraw(seed,index,salt=0){return mix((seed>>>0)^Math.imul(index+1,0x9e3779b9)^salt)/4294967296;}
// One independent field-wide draw for each leader lap, never one draw per car/frame.
export function lapIncidentPlan(seed,lap){return {lap,selected:errorDraw(seed,lap,0x91e10da5)<AI_ERROR_RATES.lapIncident,fraction:.18+errorDraw(seed,lap,0x6a09e667)*.64,pick:errorDraw(seed,lap,0xbb67ae85),resolved:false};}
export class RaceErrors{
 constructor(sim){this.sim=sim;this.seed=(sim.options.seed??7391)>>>0;this.plans=new Map();this.incidents=0;}
 tick(){
  const s=this.sim;if(s.options.aiMistakes===false||s.options.aiIncidents===false)return;
  const active=s.vehicles.filter(v=>v.id!==0&&!v.finished&&!v.retired&&!v.cleared);
  if(!active.length)return;
  const lead=Math.max(...s.vehicles.map(v=>v.progress)),lap=Math.floor(lead/s.track.length);
  if(lap<0||lap>=s.options.laps)return;
  let plan=this.plans.get(lap);if(!plan){plan=lapIncidentPlan(this.seed,lap);this.plans.set(lap,plan);}
  // A natural loss of control already occupies this lap's incident opportunity.
  if(active.some(v=>v.spinActive)){plan.resolved=true;return;}
  if(!plan.selected||plan.resolved||mod(lead,s.track.length)/s.track.length<plan.fraction)return;
  const eligible=active.filter(v=>(v.type!=='aether'||(v.damage.rear||0)>=.85)&&v.pitState==='track'&&!v.pitVisit&&!v.avoiding&&!v.reverseTime&&!v.spinRejoin&&v.grounded!==false&&!v.overturned&&!v.offroad&&v.speed>=22&&!s.direction?.protected(v));
  if(!eligible.length)return;
  const v=eligible[Math.min(eligible.length-1,Math.floor(plan.pick*eligible.length))],a=s.track.at(v.s),b=s.track.at(v.s+15),turn=a.tangent.z*b.tangent.x-a.tangent.x*b.tangent.z;
  // Enter the existing physical spin/recovery path; contact damage is still
  // determined by actual barriers/cars, never by an invented collision hit.
  v.spinActive=true;v.spinRejoin=false;v.spinTime=0;v.spinRate=(Math.sign(turn)||(plan.pick<.5?-1:1))*(2.1+plan.pick*.7);v.spinLoad=0;v.throttle=0;v.ai.mistake=null;
  plan.resolved=true;plan.vehicle=v.id;this.incidents++;
  s.events.push({kind:'driverError',type:'lossOfControl',vehicle:v.id,lap:lap+1});
 }
 observeImpact(event){if(event.damageLoss<8||event.vehicle===0)return;const s=this.sim,lap=Math.floor(Math.max(...s.vehicles.map(v=>v.progress))/s.track.length),plan=this.plans.get(lap);if(plan)plan.resolved=true;}
}

