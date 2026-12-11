import test from 'node:test';
import assert from 'node:assert/strict';
import {engineProfiles,stepPowertrain} from '../dist/powertrain.mjs';
import {stepHealth,crashFailure,vehicleAlert} from '../dist/endurance-health.mjs';
import {EnduranceSim} from '../dist/endurance-sim.mjs';
import {preset,buildTrack} from '../dist/track.mjs';
import {vehicleSpecs} from '../dist/vehicle-types.mjs';
import {catalog} from '../dist/endurance-catalog.mjs';
import {makeCar,applyVehicleDamage,updateTyreVisuals} from '../dist/vehicles.mjs';
const track=buildTrack(preset('speed'));
const race=(options={})=>new EnduranceSim(track,{car:'porsche919evo',count:0,difficulty:.9,gridClass:'legends',duration:720,weather:'clear',lighting:'day',compound:'medium',wearRate:1,steering:'easy',setup:'balance',seed:42,...options});
const thermal=(s,seconds,dt=.25)=>{for(let i=0;i<Math.round(seconds/dt);i++){s.time+=dt;stepHealth(s,s.player,dt);}};
test('healthy balanced endurance running remains reliable',()=>{const s=race(),v=s.player;v.throttle=1;v.speed=60;thermal(s,1800);assert.ok(v.health.engineTemp<110);assert.equal(v.health.terminal,null);assert.equal(v.damage.engine,0);assert.equal(v.health.enginePower,1);});
test('damaged cooling warns and reduces power before a terminal failure',()=>{const s=race(),v=s.player;s.pace='push';v.throttle=1;v.speed=45;v.components.radiatorLeft=.8;v.components.radiatorRight=.8;thermal(s,40);assert.ok(v.health.engineTemp>125);assert.equal(v.health.terminal,null);assert.ok(v.health.enginePower<1);assert.equal(vehicleAlert(s,v).level,'critical');assert.ok(s.events.some(e=>e.kind==='healthWarning'));thermal(s,100);assert.equal(v.health.terminal,'overheating');s.stopIfDestroyed(v);assert.equal(v.retired,true);assert.equal(v.retireReason,'overheating');});
test('lifting cools the engine without healing collision damage',()=>{const s=race(),v=s.player;v.health.engineTemp=127;v.health.heatExposure=8;v.damage.front=.2;s.pace='eco';v.speed=55;v.throttle=.2;thermal(s,90);assert.ok(v.health.engineTemp<100);assert.equal(v.health.heatExposure,0);assert.equal(v.health.terminal,null);assert.equal(v.damage.front,.2);});
test('full pit service restores cooling; tyres-only preserves the leak',()=>{const s=race(),v=s.player;v.health.coolant=.5;v.health.oil=.65;v.health.engineTemp=119;v.components.radiatorLeft=.7;v.components.radiatorRight=.7;v.pitWork='tyres';assert.equal(s.enterPit(v),true);s.pitAuto(v,180);assert.equal(v.health.coolant,.5);assert.equal(v.components.radiatorLeft,.7);v.pitWork='repair';assert.equal(s.enterPit(v),true);s.pitAuto(v,180);assert.equal(v.health.coolant,1);assert.equal(v.health.oil,1);assert.equal(v.components.radiatorLeft,0);assert.ok(v.health.engineTemp<=94);assert.equal(v.health.enginePower,1);});
test('minor damage remains driveable; severe wheel or gearbox damage retires',()=>{const s=race(),v=s.player;v.damage.engine=.15;v.components.gearbox=.1;assert.equal(crashFailure(v),null);assert.equal(s.stopIfDestroyed(v),false);v.detached.wheelFL=true;assert.equal(crashFailure(v),'suspension');assert.equal(s.stopIfDestroyed(v),true);assert.equal(v.retireReason,'suspension');const g=race();g.player.components.gearbox=.98;g.stopIfDestroyed(g.player);assert.equal(g.player.retireReason,'transmission');});
test('disabled mechanical failures remove thermal penalties; red flag freezes health',()=>{const s=race({mechanicalFailures:false}),v=s.player;v.health.engineTemp=150;v.throttle=1;thermal(s,120);assert.equal(v.health.terminal,null);assert.equal(v.health.enginePower,1);const r=race();r.direction.flag='red';const before=JSON.stringify(r.player.health);r.step(10,{throttle:true});assert.equal(JSON.stringify(r.player.health),before);assert.equal(r.time,0);});
test('brake fade builds under sustained braking and recovers with airflow',()=>{const s=race(),v=s.player;v.speed=60;v.brakeInput=1;thermal(s,25);assert.ok(v.health.brakeTemp>850);assert.ok(v.health.brakeFactor<1);v.brakeInput=0;thermal(s,100);assert.ok(v.health.brakeTemp<300);assert.equal(v.health.brakeFactor,1);});
test('thermal integration is stable across frame rates',()=>{const a=race(),b=race();for(const s of [a,b]){s.player.throttle=.9;s.player.speed=50;s.player.components.radiatorLeft=.5;}thermal(a,30,1/30);thermal(b,30,1/120);assert.ok(Math.abs(a.player.health.engineTemp-b.player.health.engineTemp)<.1);assert.ok(Math.abs(a.player.health.coolant-b.player.health.coolant)<.001);});
test('all 29 models have finite geometry and deformation, with cheaper distant LOD',()=>{for(const type of Object.keys(catalog)){const m=makeCar(type,vehicleSpecs[type].color,1);assert.equal(m.userData.modelEdition,2,type);assert.equal(m.userData.wheels.length,4,type);const counts=[];for(const {object:level} of m.levels){let triangles=0;level.traverse(o=>{if(!o.geometry)return;const p=o.geometry.attributes.position;for(const n of p.array)assert.ok(Number.isFinite(n),type);for(const n of o.geometry.attributes.normal?.array||[])assert.ok(Number.isFinite(n),type+' normal');triangles+=(o.geometry.index?.count||p.count)/3;});counts.push(triangles);}assert.ok(counts[0]>counts.at(-1)*1.2,type+' LOD reduction');assert.ok(counts[0]<250000,type+' geometry budget');const s=race({car:type});s.player.damage.front=.4;s.player.damageRevision++;applyVehicleDamage(m,s.player);for(const d of m.userData.deformables)for(const n of d.mesh.geometry.attributes.position.array)assert.ok(Number.isFinite(n),type+' deformation');}});

test('all catalog cars have complete profiles shared by sound, instruments and drivetrain',()=>{for(const type of Object.keys(catalog)){const profile=engineProfiles[type];assert.ok(profile,type);assert.ok(Number.isFinite(profile.idle)&&profile.redline>profile.idle,type);assert.ok(profile.gears.length>0&&profile.gears.every(n=>n>0),type);const s=race({car:type});s.player.speed=30;s.player.throttle=.8;stepPowertrain(s.player,.05);assert.ok(Number.isFinite(s.player.rpm),type);}});

test('reference rebuilt models use their own proportions and aligned wheel pivots',async()=>{
 const {referenceProfiles}=await import('../dist/reference-data.mjs');
 for(const [type,a] of Object.entries(referenceProfiles)){
  const m=makeCar(type,vehicleSpecs[type].color,1),u=m.userData;
  assert.equal(u.type,type);assert.equal(u.referenceEdition,3);assert.equal(u.dimensions.length,a.size[0]);
  assert.ok(Math.abs(u.dimensions.front-u.dimensions.rear-a.size[3])<1e-8,type);
  for(const {object:g} of m.levels)for(const w of Object.values(g.userData.parts).filter(w=>w.userData.spin)){
   const axle=w.userData.front?0:1;assert.ok(Math.abs(Math.abs(w.position.x)*2-a.track[axle])<1e-8,type+' track');
   assert.equal(w.position.z,w.userData.front?u.dimensions.front:u.dimensions.rear,type+' axle');
   assert.equal(w.userData.baseZ,w.position.z);
  }
  assert.ok(u.deformables.length>=10,type+' damage ownership');
 }
});

test('reference tyre diameters survive driving and puncture recovery',()=>{
 for(const type of ['mazda787b','nissanr92cp','oreca07']){
  const m=makeCar(type,vehicleSpecs[type].color,1),v=race({car:type}).player;
  for(const w of m.userData.animatedWheels){const y=w.position.y,s=w.scale.y;updateTyreVisuals(m,v);assert.equal(w.position.y,y);assert.equal(w.scale.y,s);v.tyres[w.userData.tyreKey].puncture=true;updateTyreVisuals(m,v);assert.ok(w.position.y<y);v.tyres[w.userData.tyreKey].puncture=false;updateTyreVisuals(m,v);assert.equal(w.position.y,y);assert.equal(w.scale.y,s);}
 }
});
