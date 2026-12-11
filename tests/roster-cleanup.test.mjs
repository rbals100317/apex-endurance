import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {catalog,enduranceGrid} from '../dist/endurance-catalog.mjs';
import {vehicleSpecs,gridTypes} from '../dist/vehicle-types.mjs';
import {loadPreferences} from '../dist/race-storage.mjs';
import {EnduranceSim} from '../dist/endurance-sim.mjs';
import {preset,buildTrack} from '../dist/track.mjs';
import {makeCar} from '../dist/vehicles.mjs';
test('legacy saves and mixed grids cannot resurrect removed vehicles; Evo stays playable',()=>{
 assert.deepEqual(Object.keys(vehicleSpecs).sort(),Object.keys(catalog).sort());
 for(const type of ['formula','indycar','formula_e','aether','custom_gt','hypercar']){
  assert.equal(loadPreferences({getItem:()=>JSON.stringify({car:type,quality:'high'})}).car,undefined);
  for(const mode of ['mixed','category','wec','gt3','same','legends','heritage'])assert.ok(gridTypes(mode,type).every(t=>catalog[t]),mode);
  assert.ok(enduranceGrid('class',type).every(t=>catalog[t]));assert.throws(()=>makeCar(type,0xffffff),/Unsupported endurance/);
 }
 const sim=new EnduranceSim(buildTrack(preset('speed')),{car:'formula',gridClass:'mixed',count:7,difficulty:.9});assert.equal(sim.player.type,'gt3');assert.ok(sim.vehicles.every(v=>catalog[v.type]));
 assert.ok(catalog.porsche919evo&&catalog.audi_r8_lmp&&catalog.lambo_rsv);
 for(const file of ['single-seaters.mjs','halo.mjs','cockpit-fit.mjs','aether-model.mjs','aether-system.mjs','aether-attack.mjs','custom-car.mjs','custom-visual.mjs','telemetry-profiles.mjs'])assert.equal(fs.existsSync(new URL('../dist/'+file,import.meta.url)),false,file);
});
