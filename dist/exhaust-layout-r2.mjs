import {vehicleDesigns} from './vehicle-designs.mjs';
import {modelDimensions} from './vehicle-types.mjs';
// Positions describe the OUTER lip. Hardware and effects consume the same data.
export function exhaustPorts(type){

 const c=vehicleDesigns[type],d=modelDimensions[type];
 if(!c||!d)return [];
 const side=['gt3_amg','gt3_mustang','gt3_bmw','gt3_aston'].includes(type);
 return [-1,1].map(s=>({p:side?[s*(d.width+.077),.29,-.61]:[s*c.exhaust[0],c.exhaust[1],-d.length/2-.132],direction:side?[s,0,0]:[0,0,-1]}));
}

