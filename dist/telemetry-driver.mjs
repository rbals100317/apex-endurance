import {isSingleSeater,isGT3} from './vehicle-types.mjs';
import {enduranceProfiles} from './endurance-profiles.mjs';
import {telemetryProfiles} from './telemetry-profiles.mjs';
import {clamp} from './track.mjs';
export function calibrateDriver(profile,id,circuitKey,type='formula'){
 if(type==='aether'||isSingleSeater(type)&&type!=='formula')return {...profile,referenceKind:'controller',referenceDriver:'전용 주행 컨트롤러',referenceCircuit:null,telemetrySamples:0,telemetryTransfer:false};
 if(type!=='formula'){
  const manufacturer={gt3:'Porsche',gt3_lambo:'Lamborghini',gt3_bmw:'BMW',gt3_ferrari:'Ferrari',gt3_amg:'Mercedes',gt3_aston:'Aston Martin'}[type],pool=enduranceProfiles.filter(p=>manufacturer?p.class==='LMGT3'&&p.manufacturer===manufacturer:p.class==='HYPERCAR'&&(!type.startsWith('wec_')||p.manufacturer===({wec_ferrari:'Ferrari',wec_toyota:'Toyota',wec_cadillac:'Cadillac'}[type])));
  const ref=pool[id%pool.length];if(!ref)return {...profile,referenceKind:'controller',referenceDriver:'전용 주행 컨트롤러',telemetrySamples:0};
  return {...profile,referenceKind:'timing',referenceDriver:ref.driver,referenceCircuit:ref.circuit,referenceSession:'WEC Spa 2024 Race',telemetrySamples:ref.samples,telemetryTransfer:true,pace:profile.pace*ref.paceScale,errorIntervalScale:ref.errorIntervalScale,endurance:ref};
 }
 const local=telemetryProfiles.filter(p=>p.circuit===circuitKey),pool=local.length?local:telemetryProfiles;
 const ref=pool[id%pool.length];
 return {...profile,referenceKind:'telemetry',referenceDriver:ref.driver,referenceCircuit:ref.circuit,referenceLap:ref.lap,referenceSession:ref.session,telemetrySamples:ref.samples,telemetryTransfer:!local.length,
  brakeStrength:clamp(ref.brakeStrength,.98,1.06),brakeOffset:clamp((33-ref.brakingDecel)*1.1,2,12)+profile.brakeOffset*.25,
  throttleDelay:clamp(ref.throttleDelay,.04,.20),throttleRamp:clamp(ref.throttleRamp,.12,.30),telemetry:ref};
}
// Use measured speed/brake phases only as a small advisory pace adjustment.
// The geometry/visibility envelope remains authoritative on the traced circuit.
export function telemetryPace(v,track){const ref=v.driver.telemetry;if(!ref||v.driver.telemetryTransfer||track.circuitKey!==ref.circuit)return 1;const f=((v.s/track.length)%1+1)%1,a=ref.trace;let lo=0,hi=a.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(a[m][0]<=f)lo=m;else hi=m-1;}const row=a[lo];return row[3]? .97:row[2]>90?1.015:1;}

