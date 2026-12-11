export const PIT_SPEED_LIMIT=100/3.6;
export const PIT_TIMING=Object.freeze({tyres:17,repairBase:22,repairMax:30,minService:2.4});
// Distance-based, bounded pit transit. Times use the simulation clock (pause/red freeze it).
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function motion(distance,start=0,end=0){
 if(distance<1e-6)return {duration:0,at(){return {distance:0,speed:0};}};
 const accel=12,brake=16,limit=PIT_SPEED_LIMIT*.97; // Margin for lateral bay/entry travel, keeping actual path speed below the limit.
 distance=Math.max(0,distance);start=clamp(start,0,limit);end=clamp(end,0,limit);
 const peak=Math.min(limit,Math.sqrt(Math.max(start*start,end*end,(2*distance+start*start/accel+end*end/brake)/(1/accel+1/brake))));
 const up=Math.max(0,(peak-start)/accel),down=Math.max(0,(peak-end)/brake),dUp=(start+peak)*up/2,dDown=(end+peak)*down/2,cruise=Math.max(0,(distance-dUp-dDown)/peak),duration=up+cruise+down;
 return {duration,at(t){t=clamp(t,0,duration);if(t<up)return {distance:start*t+accel*t*t/2,speed:start+accel*t};if(t<up+cruise)return {distance:dUp+peak*(t-up),speed:peak};const z=t-up-cruise;return {distance:Math.min(distance,dUp+peak*cruise+peak*z-brake*z*z/2),speed:Math.max(end,peak-brake*z)};}};
}
export function hasPartsDamage(v){return Object.entries(v.damage).some(([k,n])=>k!=='tyres'&&n>.015)||Object.values(v.components).some(n=>n>.015)||Object.keys(v.detached).some(k=>!k.startsWith('wheel'));}
export function pitPlan(pit,v,start=0,stop=pit.boxDistance){
 const repair=v.pitWork==='repair'||v.pitWork!=='tyres'&&hasPartsDamage(v),severity=Math.max(...Object.values(v.damage),...Object.values(v.components)),total=repair?Math.min(PIT_TIMING.repairMax,PIT_TIMING.repairBase+severity*6+Math.min(2,Object.keys(v.detached).length*.2)):PIT_TIMING.tyres;
 const inbound=motion(Math.max(0,stop-start),Math.min(v.speed,PIT_SPEED_LIMIT),0),outbound=motion(pit.length-stop,0,PIT_SPEED_LIMIT),service=Math.max(PIT_TIMING.minService,total-inbound.duration-outbound.duration);
 return {start,stop,repair,inbound,outbound,service,total:inbound.duration+service+outbound.duration,elapsed:0,phase:'in',phaseTime:0};
}
export function bayIndex(pit,id){if(id===0)return pit.playerBay;const slots=pit.bays.length-1;if(!slots)return -1;const b=(id-1)%slots;return b>=pit.playerBay?b+1:b;}

