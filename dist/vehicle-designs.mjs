// Original, photo-guided game meshes. These measurements are artistic envelopes,
// not manufacturer CAD or homologation data. Every entry has an explicit identity;
// a newly registered car must never silently acquire another brand's body.
export const vehicleDesigns = {
 gt3: {face:'porsche', roof:[1.40,.51,.12,-.67], glass:[.85,.70,.73,-1.28], hood:[.78,.57,.55], shoulder:[.72,.98,.94,.95,1.00,.69], waist:.033, nose:.79, tail:.79, rearDeck:.82, wing:[1.98,1.45,.43], spokes:10, engine:'flat6', vents:'twin', exhaust:[.17,.33], door:[-.95,.66]},
 gt3_lambo: {face:'lambo', roof:[1.18,.47,.32,-.60], glass:[.77,.70,.86,-1.13], hood:[.70,.60,.46], shoulder:[.69,.94,.78,.80,.94,.60], waist:.075, nose:.88, tail:.88, rearDeck:.76, wing:[2.04,1.38,.46], spokes:10, engine:'v10', vents:'twin', exhaust:[.24,.62], door:[-.91,.71]},
 gt3_bmw: {face:'bmw', roof:[1.37,.55,-.11,-.92], glass:[.89,.74,.48,-1.49], hood:[.88,.66,.76], shoulder:[.84,1.02,.97,.96,1.04,.82], waist:.018, nose:.92, tail:.87, rearDeck:.87, wing:[2.10,1.48,.46], spokes:10, engine:'i6', vents:'long', exhaust:[.70,.32], door:[-1.09,.43]},
 gt3_ferrari: {face:'ferrari', roof:[1.19,.48,.23,-.64], glass:[.77,.70,.80,-1.17], hood:[.72,.60,.50], shoulder:[.71,.97,.80,.81,.95,.62], waist:.078, nose:.88, tail:.90, rearDeck:.77, wing:[2.02,1.35,.46], spokes:10, engine:'v6', vents:'center', exhaust:[.14,.60], door:[-.93,.68]},
 gt3_amg: {face:'amg', roof:[1.25,.50,-.33,-.95], glass:[.83,.70,.26,-1.44], hood:[.86,.66,.70], shoulder:[.77,.98,.86,.88,1.00,.75], waist:.045, nose:.91, tail:.85, rearDeck:.83, wing:[2.02,1.42,.46], spokes:12, engine:'v8', vents:'long', exhaust:[.92,.32], door:[-1.02,.21]},
 gt3_aston: {face:'aston', roof:[1.25,.53,-.10,-.82], glass:[.83,.73,.52,-1.39], hood:[.84,.65,.66], shoulder:[.77,1.00,.89,.88,1.01,.70], waist:.052, nose:.91, tail:.89, rearDeck:.83, wing:[2.06,1.41,.44], spokes:10, engine:'v8', vents:'twin', exhaust:[.76,.32], door:[-1.03,.43]},
 gt3_mclaren: {face:'mclaren', roof:[1.20,.44,.39,-.54], glass:[.75,.66,.94,-1.18], hood:[.67,.53,.41], shoulder:[.70,.99,.73,.76,.98,.57], waist:.115, nose:.83, tail:.91, rearDeck:.78, wing:[2.06,1.40,.49], spokes:10, engine:'v8', vents:'center', exhaust:[.28,.69], door:[-.92,.83]},
 gt3_audi: {face:'audi', roof:[1.21,.49,.17,-.67], glass:[.80,.71,.73,-1.20], hood:[.76,.61,.62], shoulder:[.75,.97,.84,.86,.98,.71], waist:.044, nose:.91, tail:.90, rearDeck:.82, wing:[2.04,1.44,.48], spokes:10, engine:'v10', vents:'twin', exhaust:[.38,.48], door:[-.91,.65]},
 gt3_mustang: {face:'mustang', roof:[1.36,.56,-.13,-.90], glass:[.90,.75,.43,-1.48], hood:[.91,.68,.81], shoulder:[.84,1.03,.95,.98,1.03,.85], waist:.012, nose:.96, tail:.93, rearDeck:.88, wing:[2.12,1.51,.48], spokes:10, engine:'v8', vents:'long', exhaust:[.94,.30], door:[-1.07,.36]},
 custom_gt: {face:'apex', roof:[1.25,.48,.20,-.70], glass:[.81,.70,.77,-1.24], hood:[.74,.59,.49], shoulder:[.72,.99,.81,.83,.99,.62], waist:.09, nose:.86, tail:.89, rearDeck:.78, wing:[2.04,1.42,.46], spokes:10, engine:'v8', vents:'twin', exhaust:[.19,.59], door:[-.95,.67]},
 hypercar: {face:'apx_lmh', roof:[1.13,.38,.18,-.68], glass:[.67,.49,.97,-1.10], hood:[.62,.38,.50], shoulder:[.68,.96,.66,.68,.95,.65], waist:.12,nose:.84,tail:.88,rearDeck:.70,wing:[2.00,1.12,.47],spokes:14,engine:'v6',vents:'center',exhaust:[.26,.58],door:[-.81,.74],prototype:true},
 wec_ferrari: {face:'499p', roof:[1.12,.37,.22,-.66], glass:[.67,.49,1.05,-1.09], hood:[.61,.36,.53], shoulder:[.75,.99,.65,.69,1.01,.72], waist:.12,nose:.87,tail:.92,rearDeck:.72,wing:[2.00,1.13,.48],spokes:14,engine:'v6',vents:'none',exhaust:[.23,.61],door:[-.82,.78],prototype:true},
 wec_toyota: {face:'gr010', roof:[1.15,.41,.09,-.70], glass:[.71,.54,.94,-1.14], hood:[.69,.44,.61], shoulder:[.73,.99,.74,.74,1.03,.78], waist:.07,nose:.91,tail:.91,rearDeck:.76,wing:[1.98,1.15,.45],spokes:14,engine:'v6',vents:'center',exhaust:[.25,.62],door:[-.86,.70],prototype:true},
 wec_cadillac: {face:'cadillac', roof:[1.12,.37,.08,-.74], glass:[.67,.49,.99,-1.15], hood:[.60,.32,.54], shoulder:[.73,1.00,.65,.66,1.00,.83], waist:.13,nose:.92,tail:.93,rearDeck:.73,wing:[1.99,1.13,.47],spokes:14,engine:'v8',vents:'none',exhaust:[.40,.58],door:[-.89,.74],prototype:true},
 wec_porsche: {face:'963', roof:[1.13,.39,.15,-.69], glass:[.69,.52,1.02,-1.15], hood:[.65,.39,.59], shoulder:[.73,1.01,.68,.72,1.01,.77], waist:.10,nose:.90,tail:.92,rearDeck:.75,wing:[1.99,1.14,.46],spokes:14,engine:'v8',vents:'center',exhaust:[.27,.60],door:[-.84,.77],prototype:true},
 wec_bmw: {face:'mhybrid', roof:[1.14,.38,.10,-.71], glass:[.69,.51,.98,-1.15], hood:[.63,.37,.58], shoulder:[.75,1.00,.68,.70,1.02,.80], waist:.11,nose:.93,tail:.92,rearDeck:.75,wing:[1.99,1.14,.48],spokes:14,engine:'v8',vents:'none',exhaust:[.30,.61],door:[-.86,.74],prototype:true},
};
export function designFor(type){const d=vehicleDesigns[type];if(!d)throw Error('Missing authored vehicle design: '+type);return d;}
export function designRows(type,d){
 const c=designFor(type),L=d.length/2,[tail,rear,waist,cowl,front,nose]=c.shoulder,w=d.width;
 return [[-L,w*c.tail,tail,.47],[-L+.28,w*.97,(tail+rear)/2,.55],[d.rear,w,rear,.59],
 [-.90,w-.055,waist+.025,.64],[0,w-.06-c.waist,waist,.68],[c.glass[2],w-.045,cowl,.62],
 [d.front,w,front,.55],[L-.30,w*.96,(front+nose)/2,.49],[L,w*c.nose,nose,.43]];
}
// Shape used by both the outer-skin cutout and its recessed removable duct.
export function intakeOutline(type){const c=designFor(type),k=c.face;
 if(k==='audi')return [[-.98,.34],[-.98,.83],[-.62,.80],[-.52,.37]];
 if(k==='mclaren')return [[-1.03,.39],[-.98,.74],[-.74,.79],[-.36,.70],[-.55,.48]];
 if(k==='lambo')return [[-1.02,.32],[-.99,.79],[-.51,.77],[-.66,.37]];
 if(k==='ferrari')return [[-1.05,.42],[-.98,.87],[-.65,.89],[-.42,.71],[-.69,.47]];
 if(c.prototype)return [[-1.14,.30],[-.99,.68],[-.20,.67],[.26,.36]];
 if(k==='porsche')return [[-1.03,.43],[-1.00,.70],[-.93,.80],[-.79,.80],[-.65,.67],[-.66,.49]];
 if(k==='apex')return [[-1.03,.39],[-1.00,.80],[-.74,.82],[-.63,.47]];
 if(k==='amg')return [[.43,.48],[.49,.69],[.70,.78],[.90,.76],[.86,.63],[.64,.49]];
 if(k==='aston')return [[.42,.54],[.52,.72],[.87,.82],[.88,.69],[.69,.55]];
 if(k==='bmw')return [[.46,.48],[.49,.75],[.62,.83],[.84,.80],[.83,.53],[.67,.47]];
 if(k==='mustang')return [[.48,.46],[.52,.72],[.81,.79],[.86,.69],[.79,.46]];
 return [[.54,.43],[.52,.79],[.81,.86],[.82,.44]];
}
export function pointInOutline(z,y,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
 const [az,ay]=poly[i],[bz,by]=poly[j];if((ay>y)!==(by>y)&&z<(bz-az)*(y-ay)/(by-ay)+az)inside=!inside;
}return inside;}
export function sampleDesign(type,d,z){const rows=designRows(type,d);z=Math.max(rows[0][0],Math.min(rows.at(-1)[0],z));let i=0;while(i<rows.length-2&&rows[i+1][0]<z)i++;const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d0=rows[Math.min(rows.length-1,i+2)],t=(z-b[0])/(c[0]-b[0]);return b.map((v,k)=>k===0?z:.5*(2*v+(-a[k]+c[k])*t+(2*a[k]-5*v+4*c[k]-d0[k])*t*t+(-a[k]+3*v-3*c[k]+d0[k])*t*t*t));}

