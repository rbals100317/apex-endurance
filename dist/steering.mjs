import {clamp} from './track.mjs';
// Keyboard travel is progressive; available road-wheel lock follows speed and grip.
// No track direction or racing line is consulted: the driver chooses the heading.
export function lowSpeedSteeringScale(speed){const t=clamp((Math.abs(speed)-8)/14,0,1);return .78+.22*t*t*(3-2*t);}
export function steerPlayer(v,dt,input,spec,grip,mode='easy'){
 const target=(input.left?1:0)-(input.right?1:0),speed=Math.abs(v.speed);
 if(mode==='super'){
  if(target*v.steering<0)v.counterSteerTime=.12;else v.counterSteerTime=Math.max(0,(v.counterSteerTime||0)-dt);const rate=v.type==='aether'?(target===0?60:v.counterSteerTime>0?54:30):target===0?45:v.counterSteerTime>0?36:18;v.steering+=(target-v.steering)*(1-Math.exp(-rate*dt));if(Math.abs(v.steering)<.0001)v.steering=0;
  const travel=.48*v.steering+.52*v.steering**3,mechanical=.72/(1+speed/75),traction=Math.atan(grip*v.spec.wheelbase/Math.max(speed*speed,1));
  v.wheelAngle=travel*Math.min(mechanical,traction)*Math.max(.85,spec.steering)+spec.pull*.05/(1+speed/26);
 }else if(mode==='direct'){
  v.steering+=(target-v.steering)*Math.min(1,dt*7);
  v.wheelAngle=(v.steering*spec.steering+spec.pull)*.46/(1+speed/26);
 }else{
  const reversing=target*v.steering<0,rate=target===0?30:reversing?22:12-5*clamp(speed/65,0,1);
  v.steering+=(target-v.steering)*(1-Math.exp(-rate*dt));
  if(Math.abs(v.steering)<.0001)v.steering=0;
  const travel=.66*v.steering+.34*v.steering**3;
  const mechanical=.65/(1+speed/45),traction=Math.atan(grip*1.04*v.spec.wheelbase/Math.max(speed*speed,1));
  v.wheelAngle=travel*Math.min(mechanical,traction)*spec.steering+spec.pull*.46/(1+speed/26);
 }
 v.wheelAngle*=lowSpeedSteeringScale(speed);
 return clamp(speed/v.spec.wheelbase*Math.tan(v.wheelAngle),-grip/Math.max(speed,4),grip/Math.max(speed,4));
}

// Mild, bounded rear slip. Lift-off and power delivery encourage rotation;
// easy mode rapidly catches it when steering is released or countersteered.
export function rearSlip(v,dt,yaw,grip,{easy=true,wet=0,disabled=false}={}){
 const lateral=clamp(Math.abs(yaw)*Math.abs(v.speed)/Math.max(1,grip),0,1.2),speedBlend=clamp((v.speed-8)/18,0,1);
 const tune={aether:.0015,formula:.027,hypercar:.033,gt3:.043,gt3_lambo:.047,gt3_bmw:.036}[v.type]||.033;
 const rearWear=((v.tyres?.RL?.wear||0)+(v.tyres?.RR?.wear||0))*.5;
 const power=clamp(Number(v.throttle)||0,0,1),lift=1-power;
 const desired=disabled?0:Math.sign(yaw)*tune*lateral*speedBlend*(.65+power*.45+lift*.35+Number(v.brakeInput||0)*.18)*(1+wet*.28+rearWear*.2);
 const old=v.rearSlip||0,counter=old*yaw<0,releasing=Math.abs(yaw)<.02||disabled;
 const rate=counter||releasing?(easy?16:10):(easy?8:6);
 v.rearSlip=clamp(old+(desired-old)*(1-Math.exp(-rate*dt)),-(easy?.075:.105),easy?.075:.105);return v.rearSlip;
}

// Shared arcade assistance for SUPER players and every AI. Base specifications stay immutable.
export function playerSteeringGrip(v,spec,offroad=false){return offroad?spec.grip*.8:Math.max(spec.grip*3.5,v.spec.grip*1.65);}

