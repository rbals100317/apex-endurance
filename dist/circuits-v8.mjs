import * as T from './three.module.js';
import {circuitDataV8} from './circuit-data-v8.mjs';

// Geographic traces retain their corners and estimated elevations. Calibrate only
// the horizontal scale: elevation is not stretched with the plan drawing.
function calibrated(data){
 const points=data.points.map(p=>p.slice());
 for(let pass=0;pass<3;pass++){
  const curve=new T.CatmullRomCurve3(points.map(([x,z,h])=>new T.Vector3(x,h,z)),true,'centripetal');
  curve.arcLengthDivisions=Math.max(6000,points.length*24);
  const scale=data.referenceLength/curve.getLength();
  for(const p of points){p[0]*=scale;p[1]*=scale;}
 }
 return {...data,points};
}
export const expandedCircuits=Object.fromEntries(Object.entries(circuitDataV8).map(([key,data])=>[key,calibrated(data)]));
export const circuitDescriptions=Object.fromEntries(Object.entries(expandedCircuits).map(([key,d])=>[key,d.description]));
export const circuitProfilesV8=Object.fromEntries(Object.entries(expandedCircuits).map(([key,d])=>[key,{
 baseWidth:d.width,turns:d.turns,description:d.description,
 runoff:key==='bathurst'?2.5:key==='lemans'?4:key==='laguna'?7:8,
 cornerRunoff:key==='bathurst'?4:key==='lemans'?9:20,
 widths:[[0,d.width],[.2,d.width],[.5,d.width],[.8,d.width],[1,d.width]],
 banks:[[0,0],[1,0]],corners:d.corners,layoutVersion:8
}]));
Object.assign(circuitProfilesV8.bathurst,{widths:[[0,12],[.18,10],[.32,9],[.51,8.5],[.62,10],[.82,12],[1,12]]});
Object.assign(circuitProfilesV8.fuji,{widths:[[0,16],[.25,15],[.5,14],[.8,14],[1,16]]});
