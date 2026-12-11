import {enduranceProfiles} from './endurance-profiles.mjs';
export function calibrateDriver(profile,id,circuitKey,type='gt3'){
  const manufacturer={gt3:'Porsche',gt3_lambo:'Lamborghini',gt3_bmw:'BMW',gt3_ferrari:'Ferrari',gt3_amg:'Mercedes',gt3_aston:'Aston Martin'}[type],pool=enduranceProfiles.filter(p=>manufacturer?p.class==='LMGT3'&&p.manufacturer===manufacturer:p.class==='HYPERCAR'&&(!type.startsWith('wec_')||p.manufacturer===({wec_ferrari:'Ferrari',wec_toyota:'Toyota',wec_cadillac:'Cadillac'}[type])));
  const ref=pool[id%pool.length];if(!ref)return {...profile,referenceKind:'controller',referenceDriver:'전용 주행 컨트롤러',telemetrySamples:0};
  return {...profile,referenceKind:'timing',referenceDriver:ref.driver,referenceCircuit:ref.circuit,referenceSession:'WEC Spa 2024 Race',telemetrySamples:ref.samples,telemetryTransfer:true,pace:profile.pace*ref.paceScale,errorIntervalScale:ref.errorIntervalScale,endurance:ref};
}
export function telemetryPace(){return 1;}
