import test from 'node:test';
import assert from 'node:assert/strict';
import {buildTrack,preset,cornerSpeed} from '../dist/track.mjs';
import {expandedCircuits} from '../dist/circuits-v8.mjs';
import {EnduranceSim} from '../dist/endurance-sim.mjs';
import {vehicleSpecs,enduranceGripMultiplier} from '../dist/vehicle-types.mjs';
import {steerPlayer} from '../dist/steering.mjs';
import {terrainHeight} from '../dist/terrain.mjs';

test('geographic circuits have continuous driving surfaces, finite pits and correct lap lengths',()=>{
 for(const [key,data] of Object.entries(expandedCircuits)){
  const t=buildTrack(preset(key));assert.equal(t.crosses,false,key);assert.ok(Math.abs(t.length-data.referenceLength)<1,key+' lap length');
  assert.ok(t.at(t.length-.05).p.distanceTo(t.at(.05).p)<.11,key+' closed seam');
  assert.ok(t.at(t.length-.05).tangent.dot(t.at(.05).tangent)>.99,key+' seam direction');
  for(let s=0;s<t.length;s+=19){const q=t.at(s);assert.ok(q.width>=8&&q.width<=18,key+' usable width');assert.ok(q.p.toArray().every(Number.isFinite));assert.ok(Number.isFinite(terrainHeight(t,q.p.x+q.normal.x*30,q.p.z+q.normal.z*30)));}
  for(let s=0;s<t.pit.length;s+=4){const q=t.pit.atDistance(s);assert.ok(q.p.toArray().every(Number.isFinite),key+' pit');assert.ok(q.tangent.length()>.99);}
 }
});

test('all 14 circuits supports repeated AI laps and pit servicing',()=>{
 for(const key of ['spa','lemans','redbull','fuji','laguna','bathurst','imola','portimao','roadamerica','monza','yas','nordschleife','silverstone','singapore']){
  const track=buildTrack(preset(key));
  const s=new EnduranceSim(track,{car:'gt4_cayman',count:3,gridClass:'class',difficulty:.9,duration:1800,weather:'clear',compound:'medium',wearRate:1,steering:'easy',autopilot:true,seed:42,damage:false,mechanicalFailures:false});
  for(let i=0;i<Math.max(300,track.length/30*2.5)*30;i++)s.step(1/30,{});
  for(const v of s.vehicles){assert.ok(v.lap>=2,key+' complete laps');assert.ok([v.x,v.y,v.z,v.speed,v.progress].every(Number.isFinite),key+' finite motion');}
  const p=s.player,stops=p.stops;p.fuel=2;assert.ok(s.enterPit(p),key+' service entry');s.pitAuto(p,180);assert.equal(p.stops,stops+1,key+' pit exit');assert.equal(p.fuel,p.tank,key+' refuel');
 }
});

test('15 percent grip increase over Edition 8 raises controllable cornering without changing power or removing slip',()=>{
 const spec={...vehicleSpecs.gt4_cayman,steering:1,pull:0},before={...spec,grip:spec.grip/1.15};
 const state=s=>({speed:45,steering:1,type:'gt4_cayman',spec:s});
 const oldYaw=steerPlayer(state(before),1/60,{left:true},before,before.grip,'easy');
 const newYaw=steerPlayer(state(spec),1/60,{left:true},spec,spec.grip,'easy');
 assert.ok(newYaw>oldYaw*1.149&&newYaw<oldYaw*1.151);
 const radius=70,t={scalarAt:(s,key)=>key==='curvature'?1/radius:0};
 const oldTarget=cornerSpeed(t,0,before),newTarget=cornerSpeed(t,0,spec);
 assert.ok(newTarget>oldTarget&&newTarget/oldTarget>1.07&&newTarget/oldTarget<1.073);
 const offroadYaw=steerPlayer(state(spec),1/60,{left:true},spec,spec.grip*.44,'easy');assert.ok(offroadYaw<newYaw*.5);
});
