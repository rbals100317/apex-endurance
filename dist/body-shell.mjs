import {curvedBodyPatch,intakeDuct} from './body-refinement.mjs';
import {openingSurface} from './body-openings.mjs';
import {vehicleDesigns,designRows,intakeOutline,pointInOutline} from './vehicle-designs.mjs';
import {isGT3,gt3Models,bodyConfig} from './vehicle-types.mjs';
import * as T from './three.module.js';
import {part,box,oval,loft,panel,tube,surface} from './vehicle-geometry.mjs';
// Joined sculpted panels: the shoulder has volume, an inner return and a wheelhouse.
function interpolate(rows,z){let j=0;while(j<rows.length-2&&rows[j+1][0]<z)j++;const b=rows[j],c=rows[j+1],a=rows[Math.max(0,j-1)],d=rows[Math.min(rows.length-1,j+2)],t=(z-b[0])/(c[0]-b[0]);return b.map((v,n)=>n===0?z:.5*(2*v+(-a[n]+c[n])*t+(2*a[n]-5*v+4*c[n]-d[n])*t*t+(-a[n]+3*v-3*c[n]+d[n])*t*t*t));}
function quarterRows(type,d){const gt=isGT3(type),L=d.length/2;if(type.startsWith('wec_')){const cad=type==='wec_cadillac',toy=type==='wec_toyota';return [[-L,.84,.72,.47],[-1.98,1.0,.90,.52],[d.rear,1.025,cad?.99:.96,.53],[-.8,.92,.78,.61],[0,.91,.78,.63],[.78,.95,.83,.57],[d.front,1.025,toy?1.01:.98,.51],[L-.3,.98,.91,.40],[L,.86,.80,.30]];}if(['gt3_ferrari','gt3_amg','gt3_aston'].includes(type)){const front=type!=='gt3_ferrari';return [[-L,.81,.76,.48],[-1.9,1.01,.94,.56],[d.rear,1.04,.99,.60],[-.8,.97,.91,.64],[0,.95,front?.93:.84,.66],[.78,.98,front?.96:.89,.61],[d.front,1.035,1.00,.55],[L-.35,.98,.90,.49],[L,.83,front?.77:.64,.43]];}if(type==='gt3_lambo')return [[-L,.85,.72,.49],[-1.85,1.01,.92,.59],[-1.4,1.02,.94,.58],[-.8,.96,.82,.62],[0,.94,.80,.64],[.8,.99,.87,.58],[1.25,1.02,.91,.54],[1.9,.97,.76,.49],[L,.86,.62,.44]];if(type==='gt3_bmw')return [[-L,.82,.86,.51],[-2.05,1.02,.98,.6],[-1.6,1.035,1.04,.6],[-.9,.99,1.01,.65],[0,.97,.98,.68],[.8,.98,1.0,.65],[1.32,1.04,1.04,.59],[2.05,.99,.93,.52],[L,.83,.84,.47]];return gt?[[-L,.77,.72,.48],[-1.98,.98,.94,.58],[-1.55,1.035,1.035,.60],[-.85,.96,.96,.66],[0,.935,.94,.70],[.68,.975,.96,.65],[1.25,1.025,1.025,.58],[1.86,.965,.91,.51],[L,.77,.67,.43]]:[[-L,.8,.72,.53],[-1.98,1.02,.93,.61],[-1.55,1.035,1.015,.62],[-.8,.94,.82,.65],[0,.945,.80,.67],[.77,.98,.85,.62],[1.55,1.035,1.02,.57],[2.03,.99,.90,.50],[L,.79,.61,.42]];}
function quarterCross(type,d,side,z){
 const [,w,top,inner]=interpolate(vehicleDesigns[type]?designRows(type,d):quarterRows(type,d),z),cut=Math.max(.22,...[d.front,d.rear].map(ax=>Math.abs(z-ax)<.468?.37+Math.sqrt(.468**2-(z-ax)**2):.22)),h=Math.max(.06,top-cut);
 const profile=[[w-.055,cut],[w,cut+h*.28],[w+.006,cut+h*.62],[w-.025,top-.025],[w-.095,top+.008],[(w+inner)/2,top+.012],[inner,top-.065]];
 return {top,cut,inner,w,curve:new T.CatmullRomCurve3(profile.map(([x,y])=>new T.Vector3(side*x,y,z)),false,'centripetal')};
}
export function quarterSurfacePoint(type,d,side,z,y,lift=.004){
 const {curve}=quarterCross(type,d,side,z);let lo=0,hi=.50;for(let i=0;i<18;i++){const t=(lo+hi)/2;if(curve.getPoint(t).y<y)lo=t;else hi=t;}const p=curve.getPoint((lo+hi)/2);return [p.x+side*lift,y,z];
}
export function sculptedQuarter(group,paint,carbon,side,d,type,detail,start=-d.length/2,end=d.length/2){
 const L=d.length/2,rows=vehicleDesigns[type]?designRows(type,d):quarterRows(type,d);
 const n=Math.max(6,Math.round((detail===1?112:detail===.5?48:24)*(end-start)/d.length)),verts=[],inside=[],indices=[],innerIndices=[],crossSteps=detail===1?24:detail===.5?12:6,stride=crossSteps+1;
 for(let i=0;i<=n;i++){
  const z=start+(end-start)*i/n,[,w,top,inner]=interpolate(rows,z),cut=Math.max(.22,...[d.front,d.rear].map(ax=>Math.abs(z-ax)<.468?.37+Math.sqrt(.468**2-(z-ax)**2):.22)),h=Math.max(.06,top-cut);
  const profile=[[w-.055,cut],[w,cut+h*.28],[w+.006,cut+h*.62],[w-.025,top-.025],[w-.095,top+.008],[(w+inner)/2,top+.012],[inner,top-.065]];
  const cross=new T.CatmullRomCurve3(profile.map(([x,y])=>new T.Vector3(side*x,y,z)),false,'centripetal');for(let j=0;j<=crossSteps;j++){const q=cross.getPoint(j/crossSteps);q.y=Math.min(q.y,top+.012);verts.push(q.toArray());}
  // A return under the shoulder removes the paper-thin appearance from low angles.
  inside.push([side*inner,top-.065,z],[side*(inner+.025),Math.max(cut,top-.13),z],[side*(w-.055),cut,z]);
  if(i<n){for(let k=0;k<crossSteps;k++){const a=i*stride+k;indices.push(a,a+stride,a+1,a+1,a+stride,a+stride+1);}for(let k=0;k<2;k++){const a=i*3+k;innerIndices.push(a,a+3,a+1,a+1,a+3,a+4);}}
 }
 if(vehicleDesigns[type])openingSurface(group,paint,verts,indices,[intakeOutline(type)],[2,1]);else {surface(group,paint,verts,indices);surface(group,carbon,inside,innerIndices);}
 for(const ax of [d.front,d.rear]){if(ax<start||ax>end)continue;
  const p=[],ix=[],N=detail===1?48:20;for(let i=0;i<=N;i++){const a=i/N*Math.PI;for(const x of [.66,1.005])p.push([side*x,.37+Math.sin(a)*.466,ax+Math.cos(a)*.466]);if(i<N){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}}surface(group,carbon,p,ix);
 }
}
export function closedStructure(g,p,m,type,d,detail){
 const {paint,carbon,black,trim}=m,gt=isGT3(type);
 // Deep rocker boxes, front crash structure and rear fascia close the former open shell.
 part(g,loft([[-d.length/2,.65,.38,.14],[-1.7,.63,.4,.19],[0,.64,.35,.12],[1.6,.64,.37,.14],[d.length/2,.68,.36,.12]],detail===1?36:18),paint);
 for(const s of [-1,1]){
  const side=p[s>0?'panelLeft':'panelRight'],suffix=s>0?'L':'R',door=p[s>0?'doorLeft':'doorRight'];sculptedQuarter(p['fenderR'+suffix],paint,carbon,s,d,type,detail,-d.length/2,-.88-.003);sculptedQuarter(door,paint,carbon,s,d,type,detail,-.88+.003,.78-.003);sculptedQuarter(p['fenderF'+suffix],paint,carbon,s,d,type,detail,.78+.003,d.length/2);
  part(side,loft([[-1.05,.08,.25,.075],[-.7,.10,.25,.08],[.5,.10,.25,.08],[.83,.055,.26,.06]],16),carbon,[s*.93,0,0]);
  // Thick inner door cards and upper sill meet the window rubber, not the sky.
  panel(door,carbon,[[s*.70,.86,.74],[s*.70,.86,-1.02],[s*.76,.34,-.88],[s*.76,.34,.6]]);
  tube(door,paint,[[s*.72,.88,.76],[s*.76,.9,.28],[s*.76,.9,-.62],[s*.71,.89,-1.1]],.045,detail);
 }
 const front=p.frontWing;
 part(front,loft([[d.length/2-.22,.83,.32,.105],[d.length/2-.07,.86,.32,.10],[d.length/2+.01,.78,.34,.07]],detail===1?40:20),paint);
 const rearZ=-d.length/2;
 part(p.rearBumper,loft([[rearZ,.78,.59,.15],[rearZ+.16,.92,.59,.17],[rearZ+.32,.95,.59,.13]],detail===1?32:16),paint);
 // Raised deck behind the rear window; it fills the gap beneath the wing supports.
 part(p.engineCover,loft([[rearZ+.04,.71,.71,.055],[-1.85,.69,.81,.065],[-1.35,.64,.89,.055],[-1.08,.59,.9,.035]],24),paint);
 const cfg=bodyConfig(type),roofW=cfg?.roofW??.42,top=cfg?.top??1.27,frontRoof=cfg?.frontRoof??.1,rearRoof=cfg?.rearRoof??-.67;
 const positions=[],ix=[],N=detail===1?32:16,M=detail===1?18:8;
 for(let j=0;j<=M;j++){const t=j/M,z=rearRoof-.045+(frontRoof-rearRoof+.09)*t,w=roofW*(.97+.03*Math.sin(t*Math.PI));for(let i=0;i<=N;i++){const u=i/N*2-1;positions.push([w*u,top+.07*Math.cos(u*Math.PI/2)+.018*Math.sin(t*Math.PI),z]);if(j<M&&i<N){const k=j*(N+1)+i;ix.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);}}}surface(p.roof,paint,positions,ix);
 // Broad, tapered C-pillars carry the roof into the rear haunches.
 for(const s of [-1,1]){
  curvedBodyPatch(g,paint,[[s*roofW,top,rearRoof],[s*.73,.88,-1.16],[s*.78,.90,-.85],[s*roofW,top,-.49]],s,detail);
  panel(g,carbon,[[s*(roofW-.015),top-.025,rearRoof],[s*.7,.87,-1.14],[s*.75,.87,-.87],[s*(roofW-.015),top-.025,-.49]]);
  tube(g,paint,[[s*.74,.87,.8],[s*.63,1.09,.51],[s*roofW,top,frontRoof]],gt?.034:.028,detail);
 }
 // Flat undertray with a rising diffuser deck, not isolated vertical fins.
 panel(p.diffuser,carbon,[[-.88,.19,-1.87],[.88,.19,-1.87],[.83,.36,rearZ-.025],[-.83,.36,rearZ-.025]]);
 box(front,black,[0,.39,d.length/2+.023],[gt?.94:1.12,.16,.018]);
 for(const s of [-1,1])panel(front,carbon,[[s*.55,.24,d.length/2+.06],[s*.9,.25,d.length/2-.05],[s*.9,.31,d.length/2-.28],[s*.58,.30,d.length/2-.25]]);
}
export function formulaStructure(g,p,{paint,carbon,black,trim},detail){
 // Survival-cell shoulders, deep cockpit surround and engine cover are shaped solids.
 for(const s of [-1,1]){
  part(g,loft([[-.67,.095,.66,.16],[-.3,.085,.69,.17],[.24,.075,.71,.14],[.70,.055,.66,.10]],detail===1?24:12),paint,[s*.30,0,0]);
  part(g,loft([[-.65,.06,.72,.1],[-.31,.055,.76,.08],[.22,.04,.76,.065],[.63,.035,.7,.06]],16),carbon,[s*.255,0,0]);
  const side=p[s>0?'panelLeft':'panelRight'];part(side,loft([[-1.65,.10,.4,.11],[-1.05,.23,.47,.15],[-.36,.28,.62,.19],[.28,.24,.69,.12]],detail===1?28:14,3,{capEnd:false}),paint,[s*.52,0,0]);
  intakeDuct(side,{carbon,black},s>0?[.36,.73,.60,.73,.325,.16]:[-.73,-.36,.60,.73,.325,.16],detail);
  tube(side,trim,[[s*.37,.76,.3],[s*.77,.72,.24],[s*.79,.57,-.45],[s*.63,.4,-1.38]],.018,detail);
 }
 part(p.nose,loft([[.5,.31,.60,.18],[.92,.27,.55,.15],[1.35,.22,.48,.11],[2.15,.13,.35,.065],[2.65,.08,.29,.035]],detail===1?36:18),paint);
}

// Flush LED clusters follow the actual compound front-fender surface instead of floating boxes.
export function hyperLights(group,side,d,{carbon,lamp,glass},detail){
 const rows=quarterRows('hypercar',d);
 function point(u,v,lift=.014){const z=2.23+v*.27,[,w,top,inner]=interpolate(rows,z),x=(.755-v*.055)+(u-.5)*(.25-v*.075),profile=[[w+.006,top-.10],[w-.025,top-.025],[w-.095,top+.008],[(w+inner)/2,top+.012],[inner,top-.065]].sort((a,b)=>a[0]-b[0]);let i=0;while(i<profile.length-2&&profile[i+1][0]<x)i++;const [a,b]=[profile[i],profile[i+1]],t=(x-a[0])/(b[0]-a[0]),y=a[1]+(b[1]-a[1])*t;return [side*x,y+lift,z];}
 const vertices=[],indices=[],N=detail===1?16:8;for(let j=0;j<=N;j++)for(let i=0;i<=4;i++){vertices.push(point(i/4,j/N));if(j<N&&i<4){const k=j*5+i;indices.push(k,k+1,k+5,k+1,k+6,k+5);}}surface(group,carbon,vertices,indices);
 const rowsN=detail===1?4:2;for(let j=0;j<rowsN;j++)for(let i=0;i<3;i++){const u=.12+i*.27,v=.16+j*(.7/rowsN),du=.15,dv=.10;panel(group,lamp,[point(u,v,.021),point(u+du,v,.021),point(u+du,v+dv,.021),point(u,v+dv,.021)]);}
 tube(group,lamp,[point(.1,.08,.022),point(.5,.08,.022),point(.9,.08,.022)],.006,detail);
 surface(group,glass,vertices.map(p=>[p[0],p[1]+.014,p[2]]),indices);
}

