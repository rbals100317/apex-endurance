import {tickAttack} from './aether-attack.mjs';
// User-authored concept specifications; game handling is intentionally unrestricted.
export const aetherSpecification=Object.freeze({displacementCC:7993,cylinders:16,turbos:4,enginePS:1600,frontMotorKW:240,rearMotorKW:160,motorCount:4,motorKW:800,systemPS:2500,batteryKWh:40,voltage:1000,dryMassKg:1950,roadMassKg:[2100,2250],lengthMM:5200,widthMM:2100,heightMM:1150,wheelbaseMM:3050,gears:8,seats:1,designSafeSpeedKMH:420});
const psToKW=.73549875,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function aetherState(v){return v.aether??={energyKWh:40,soc:1,engineKW:0,motorKW:0,outputPS:0,regenKW:0,deployedKWh:0,recoveredKWh:0,stability:'TORQUE VECTORING',activeAero:0,wheelMotorKW:{FL:0,FR:0,RL:0,RR:0}};}
export function stepAether(v,dt){
 if(v.type!=='aether')return;tickAttack(v,dt);const s=aetherState(v),c=v.components||{},stopped=v.retired||v.finished||['tow','service'].includes(v.pitState),load=stopped?0:clamp(Number(v.throttle)||0),speed=Math.abs(v.speed||0);
 const engineHealth=1-clamp(v.damage?.engine||0)*.68,motorHealth=['FL','FR','RL','RR'].reduce((n,k)=>n+(k[0]==='F'?240:160)*(1-clamp(c['motor'+k]||0)),0)/800,batteryHealth=1-clamp(c.battery||0)*.8;
 s.engineKW=1600*psToKW*engineHealth*load;
 // Normal output is capped at 2,500 PS; ATTACK unlocks the rated W16 + 800 kW sum.
 // ATTACK draws from the visible KERS reserve. Normal hybrid assistance draws
 // from the main pack; an empty main pack cannot block a charged KERS reserve.
 const kersDrive=!!v.attack?.active&&v.attack.charge>0,available=(kersDrive||s.energyKWh>.02)?800*motorHealth*batteryHealth:0;s.motorKW=Math.min(available*load,Math.max(0,(kersDrive?1600*psToKW+800:2500*psToKW)-s.engineKW));
 // KERS is constrained by kinetic energy loss, 4-wheel hardware and pack capacity.
 const brake=stopped?0:clamp(v.brakeInput||0),kineticKW=2175*speed*Math.min(62*brake,speed/Math.max(dt,.001))/1000;
 s.regenKW=s.energyKWh>=40?0:Math.min(360*motorHealth*batteryHealth,kineticKW*.72);
 const electrical=s.motorKW*dt/3600,deploy=kersDrive?0:electrical,recover=s.regenKW*dt/3600;s.kersDeployedKWh=(s.kersDeployedKWh||0)+(kersDrive?electrical:0);s.energySource=s.motorKW>0?(kersDrive?'KERS':'MAIN PACK'):'NONE';s.energyKWh=clamp(s.energyKWh-deploy+recover,0,40);s.soc=s.energyKWh/40;s.deployedKWh+=deploy;s.recoveredKWh+=recover;s.outputPS=(s.engineKW+s.motorKW)/psToKW;s.activeAero=clamp(brake*.8+Math.abs(v.yawRate||0)*.15,0,.75);
 // Bounded per-wheel torque allocation: outer-wheel assist follows steering,
 // with healthy motor ratings and the shared system cap respected at every wheel.
 const keys=['FL','FR','RL','RR'],caps=keys.map(k=>(k[0]==='F'?240:160)*(1-clamp(c['motor'+k]||0))),weights=keys.map((k,i)=>caps[i]*(1+(k.endsWith('R')?1:-1)*clamp(v.steering||0,-1,1)*.18)),output=[0,0,0,0];let remaining=s.motorKW;
 for(let pass=0;pass<4&&remaining>.0001;pass++){const sum=weights.reduce((n,w,i)=>n+(output[i]<caps[i]-.0001?w:0),0);if(!sum)break;let used=0;for(let i=0;i<4;i++)if(output[i]<caps[i]-.0001){const add=Math.min(caps[i]-output[i],remaining*weights[i]/sum);output[i]+=add;used+=add;}remaining=Math.max(0,remaining-used);}
 keys.forEach((k,i)=>s.wheelMotorKW[k]=output[i]);
 s.stability=(v.damage?.rear||0)>.85?'DEGRADED STABILITY':'AWD · YAW CONTROL';
}
export function aetherDriveFactor(v){if(v.type!=='aether')return 1;const s=aetherState(v),c=v.components||{},motors=['FL','FR','RL','RR'].reduce((n,k)=>n+(1-clamp(c['motor'+k]||0)),0)/4,available=v.attack?.active&&v.attack.charge>0||s.energyKWh>.02;return .78+.22*motors*(1-clamp(c.battery||0)*.8)*(available?1:0);}

