import * as T from './three.module.js';
import {tube,box,oval,panel,part} from './vehicle-geometry.mjs';
import {skin,rounded,loop,grid,fasciaMap} from './reference-surfaces.mjs';
const lerp=T.MathUtils.lerp;
const circle=(x,y,rx,ry,n=24)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*Math.PI*2)*rx,y+Math.sin(i/n*Math.PI*2)*ry]);
function path(node,mat,points,map,r,detail){const p=[];for(let i=0;i<points.length-1;i++)for(let j=0;j<5;j++)p.push(map(lerp(points[i][0],points[i+1][0],j/5),lerp(points[i][1],points[i+1][1],j/5)));p.push(map(...points.at(-1)));return tube(node,mat,p,r,detail*.45);}
function patch(node,mat,points,map,detail){return skin(node,mat,points,[],map,detail);}
export function buildPhotoLights(p,a,d,S,m,detail){
 const k=a.lamp,front=fasciaMap(S,1),back=fasciaMap(S,-1);
 for(const side of [-1,1]){
  const node=p['light'+(side>0?'Left':'Right')];
  if(k!=='blank'){
   let cx=d.width*.75,rx=.145,rz=.28,inset=.36,shape=rounded([[0,0],[1,0],[1,1],[0,1]],.20),skew=0;
   if(['quad','twin','xjr9','nissan'].includes(k)){rx=.17;rz=.27;inset=.31;}
   if(['oreca','matrix','r18','toyota'].includes(k)){rx=.145;rz=.34;inset=.37;}
   if(k==='911'||k==='cayman'){rx=k==='911'?.155:.14;rz=.215;inset=.39;shape=circle(.5,.5,.48,.48);skew=.035;}
   if(k==='cl'){rx=.24;rz=.16;inset=.24;shape=rounded([[0,.10],[.92,0],[1,.94],[.06,1]],.22);}
   if(k==='teardrop'){rx=.16;rz=.34;inset=.40;shape=rounded([[.12,0],[.9,.06],[1,.65],[.76,1],[.30,.95],[0,.5]],.23);}
   if(k==='f1'){rx=.18;rz=.21;inset=.41;shape=rounded([[.05,.06],[1,0],[.95,.94],[0,1]],.08);}
   if(['296','m4','mustang','r8','499p','963','mhybrid'].includes(k)){rx=.215;rz=.115;inset=.23;skew=.045;shape=rounded([[0,.20],[1,0],[.94,.82],[.16,1]],.12);}
   if(k==='cadillac'){cx=d.width*.86;rx=.068;rz=.32;inset=.34;}
   if(['amg','vantage'].includes(k)){rx=.175;rz=.23;inset=.36;skew=.065;shape=rounded([[0,.26],[.75,0],[1,.35],[.92,.91],[.22,1]],.24);}
   if(k==='720'){rx=.21;rz=.235;inset=.35;shape=rounded([[0,.44],[.25,.10],[.87,0],[1,.52],[.77,.96],[.18,1]],.23);}
   if(k==='huracan'){rx=.20;rz=.24;inset=.35;skew=.075;shape=rounded([[0,.12],[.98,0],[.93,.93],[.41,1]],.04);}
   const map=(u,v,lift=.018)=>{const z=S.L-inset+(v-.5)*rz*2,center=Math.min(cx,S.width(z)*S.edge-rx-Math.abs(skew)*.5-.012),x=side*(center+(u-.5)*rx*2+skew*(v-.5));return[x,S.top(x,z)+lift*.52,S.surfaceZ(x,z)];};
   patch(node,m.dark,shape,(u,v)=>map(u,v,.018),detail);loop(node,m.carbon,shape,(u,v)=>map(u,v,.022),.004,detail);
   const line=pts=>path(node,m.lens,pts,(u,v)=>map(u,v,.030),.006,detail);
   const disk=(u,v,ru=.15,rv=.16)=>{patch(node,m.alloy,circle(u,v,ru*1.21,rv*1.21,detail===1?24:12),(x,y)=>map(x,y,.026),detail*.5);patch(node,m.lens,circle(u,v,ru,rv,detail===1?24:12),(x,y)=>map(x,y,.032),detail*.5);};
   if(k==='911'){loop(node,m.lens,circle(.5,.5,.40,.40,32),(u,v)=>map(u,v,.033),.005,detail);for(const u of [.34,.66])for(const v of [.34,.66])disk(u,v,.075,.075);}
   else if(k==='cayman'||k==='teardrop'){disk(.53,.55,.22,.17);disk(.48,.19,.10,.08);line([[.22,.76],[.46,.88],[.80,.69]]);}
   else if(k==='quad'||k==='twin'||k==='f1'||k==='cl'){disk(.28,.52,.16,.27);disk(.73,.52,.16,.27);}
   else if(k==='xjr9'||k==='nissan'){disk(.50,.28,.27,.15);disk(.50,.71,.27,.15);}
   else if(k==='matrix'||k==='toyota'){for(const u of [.29,.68])for(const v of [.19,.39,.59,.79])disk(u,v,.09,.065);line([[.12,.12],[.12,.88],[.88,.88],[.88,.12]]);}
   else if(k==='cadillac'){line([[.28,.06],[.28,.93]]);line([[.76,.05],[.76,.90]]);}
   else if(k==='m4'||k==='mhybrid'){for(const u of [.28,.70])line([[u-.12,.76],[u,.28],[u+.13,.72]]);}
   else if(k==='mustang'){for(const u of [.20,.50,.80])line([[u-.08,.53],[u+.08,.53]]);}
   else if(k==='huracan'){for(const u of [.26,.68]){line([[u-.14,.26],[u,.48],[u+.13,.23]]);line([[u,.48],[u,.80]]);}}
   else if(k==='r8'){line([[.10,.72],[.32,.72],[.40,.32],[.90,.32]]);for(const u of [.48,.65,.82])disk(u,.59,.055,.10);}
   else if(k==='r18'){line([[.15,.85],[.82,.85],[.82,.15]]);for(const v of [.25,.45,.65])disk(.56,v,.12,.065);}
   else if(k==='oreca'){line([[.16,.86],[.85,.86],[.82,.15],[.18,.15],[.16,.86]]);disk(.46,.48,.22,.24);}
   else if(k==='720'){line([[.12,.56],[.37,.77],[.78,.79],[.88,.57]]);disk(.54,.35,.16,.09);}
   else if(k==='amg'||k==='vantage'){line([[.14,.42],[.28,.78],[.77,.81],[.89,.48]]);disk(.43,.47,.12,.15);disk(.71,.48,.10,.14);}
   else {line([[.12,.60],[.46,.65],[.88,.50]]);for(const u of [.23,.42,.61,.80])disk(u,.28,.045,.08);}
   patch(node,m.optic,shape,(u,v)=>map(u,v,.038),detail);
  }
  const rear=p['lightRear'+(side>0?'Left':'Right')]||p.rearBumper,map=(q,v)=>back(side*q,v,-.012),style=a.rear;
  const tail=pts=>path(rear,m.red,pts,map,.010,detail);
  if(style==='vertical')tail([[.91,.32],[.91,.86]]);
  else if(style==='mustang')for(const x of [.55,.69,.83])tail([[x,.59],[x+.025,.83]]);
  else if(style==='f1'){for(const x of [.62,.80]){patch(rear,m.dark,circle(x,.73,.092,.14),map,detail);patch(rear,m.red,circle(x,.73,.070,.11),(q,v)=>back(side*q,v,-.020),detail);}}
  else if(style==='vantage')tail([[.08,.82],[.37,.77],[.51,.65],[.83,.69]]);
  else if(style==='huracan'){tail([[.50,.73],[.68,.62],[.84,.73]]);tail([[.68,.62],[.68,.79]]);}
  else if(style==='720')tail([[.48,.75],[.75,.73],[.87,.61]]);
  else if(style==='angles')tail([[.44,.88],[.66,.69],[.90,.72]]);
  else if(style==='bar')tail([[.01,.76],[.48,.76],[.88,.73]]);
  else if(style==='open'||style==='period'){patch(rear,m.dark,rounded([[.65,.65],[.88,.65],[.88,.88],[.65,.88]],.1),map,detail);tail([[.68,.75],[.85,.75]]);}
  else tail([[.48,.77],[.82,.77]]);
  if(a.style==='gt'&&detail>=.5){
   const center=['296','720','huracan','r8','cayman'].includes(a.face),q=center?.17:.53,v=a.face==='720'?.58:.32,pos=back(side*q,v,-.024);
   const pipe=new T.Group();rear.add(pipe);pipe.position.set(...pos);pipe.rotation.x=Math.PI/2;
   part(pipe,new T.CylinderGeometry(.044,.048,.10,16,1,true),m.alloy);
   part(pipe,new T.CylinderGeometry(.034,.034,.008,16),m.dark,[0,-.045,0]);
  }
 }
 // The CLR's small central grille and the AMG's emblem have different layouts.
 if(['clr','amg'].includes(a.face)&&detail>=.5){const pos=front(0,a.face==='amg'?.60:.70,-.012),r=a.face==='amg'?.074:.048;part(p.frontBumper,new T.TorusGeometry(r,.005,5,32),m.alloy,pos);for(let i=0;i<3;i++){const t=i*Math.PI*2/3;tube(p.frontBumper,m.alloy,[pos,[pos[0]+Math.sin(t)*r,pos[1]+Math.cos(t)*r,pos[2]+.001]],.004,detail);}}
}
export function buildPhotoBodyDetails(p,a,d,S,m,paint,detail){
 const near=detail>=.5,proto=a.style==='lmp',k=a.face;
 const top=(x,z,lift=.013)=>[x,S.top(x,z)+lift,S.surfaceZ(x,z)];
 const topArea=(node,mat,pts,lift=.013)=>patch(node,mat,rounded(pts,.08),((x,z)=>top(x,z,lift)),detail);
 // Radiator exits are fitted to the bonnet surface, with dark recessed centres.
 if(near)for(const side of [-1,1]){
  const key=side>0?'Left':'Right';
  if(a.engineFront){const x=side*.38,z=d.front-.27,points=[[x-.13,z-.31],[x+.13,z-.28],[x+.12,z+.20],[x-.11,z+.23]];topArea(p.hood,m.carbon,points);for(let j=0;j<5;j++)path(p.hood,m.dark,[[x-.10,z-.22+j*.075],[x+.10,z-.20+j*.075]],top,.010,detail);}
  else if(proto){const x=side*d.width*.74,z=d.front-.29;topArea(p['fenderF'+(side>0?'L':'R')],m.dark,[[x-.11,z-.27],[x+.11,z-.27],[x+.11,z+.10],[x-.11,z+.10]]);}
  if(a.buttress){const x=side*(a.roof[0]+.07),H=d.height-.05;grid(p.engineCover,paint,20,5,(u,v)=>{const z=lerp(a.roof[2]+.12,a.roof[5]-.34,u),xx=lerp(x,side*(d.width-.24),u)+side*v*.085;return[xx,lerp(H-.03,S.top(xx,z),u)+.035*Math.sin(u*Math.PI)*(1-v),z];});}
  if(['m4','mustang','r8','huracan','296','720'].includes(k))for(let n=0;n<2;n++){const z=S.L-.23-n*.17,x=side*(S.width(z)-.025);panel(p['endplate'+key],m.carbon,[[x,.30+n*.09,z+.16],[x+side*.10,.32+n*.09,z+.07],[x+side*.08,.35+n*.09,z-.18],[x,.35+n*.09,z-.21]]);}
  if(proto){const z=d.rear+.24,x=side*.58;topArea(p.engineCover,m.dark,[[x-.10,z-.40],[x+.10,z-.40],[x+.10,z+.11],[x-.10,z+.11]]);}
 }
 if(near&&!proto&&a.style!=='gt')for(let n=-2;n<=2;n++)topArea(p.engineCover,m.dark,[[n*.13-.035,-S.L+.44],[n*.13+.035,-S.L+.44],[n*.13+.035,-S.L+.77],[n*.13-.035,-S.L+.77]]);
 // Period wheels have a different metal finish from the modern black rims.
 if(a.wheelColor)for(const node of Object.values(p).filter(o=>o.userData.spin))node.userData.spin.traverse(o=>{if(o.isMesh&&o.material?.metalness>.65&&!/brake|disc|rotor/i.test(o.material.name||'')){o.material=o.material.clone();o.material.color.setHex(a.wheelColor);}});
}
export function buildPhotoLivery(p,a,d,S,m,detail){
 const k=a.livery;if(!k)return;
 const top=(x,z)=>[x,S.top(x,z)+.010,S.surfaceZ(x,z)],area=(node,mat,pts)=>patch(node,mat,pts,top,detail);
 const sideArea=(node,mat,side,pts)=>{
  const mesh=patch(node,mat,pts,(z,v)=>S.sidePoint(z,v,side,-.009),detail);
  if(!a.intake?.length)return mesh;
  const start=d.rear+.45,end=d.front-.44,hole=a.intake.map(([u,v])=>[lerp(start,end,u),v]);
  const inside=(x,y)=>{let hit=false;for(let i=0,j=hole.length-1;i<hole.length;j=i++){const A=hole[i],B=hole[j];if((A[1]>y)!==(B[1]>y)&&x<(B[0]-A[0])*(y-A[1])/(B[1]-A[1])+A[0])hit=!hit;}return hit;};
  const g=mesh.geometry,uv=g.attributes.uv,keep=[];
  for(let i=0;i<uv.count;i+=3){let intersects=false;for(let k=0;k<3;k++)intersects||=inside(uv.getX(i+k),uv.getY(i+k));if(!intersects)keep.push(i,i+1,i+2);}
  g.setIndex(keep);return mesh;
 };
 const L=S.L,bf=a.roof[4],br=a.roof[5];
 if(k==='499p'){area(p.hood,m.accent,[[-.11,bf],[.11,bf],[.14,L],[-.14,L]]);for(const s of [-1,1])sideArea(p['panel'+(s>0?'Left':'Right')],m.accent,s,[[-.83,.08],[-.58,.10],[-.12,.89],[-.39,.90]]);}
 else if(k==='toyota'){area(p.hood,m.accent,[[-.36,bf],[.36,bf],[.17,L],[-.17,L]]);for(const s of [-1,1])area(p['fenderF'+(s>0?'L':'R')],m.dark,[[s*.56,bf],[s*.91,bf],[s*.92,L-.04],[s*.53,L-.04]]);}
 else if(k==='963'){for(const s of [-1,1]){area(p.engineCover,m.accent,[[s*.04,-L],[s*.85,-L],[s*.63,br],[s*.05,br]]);sideArea(p['panel'+(s>0?'Left':'Right')],m.accent,s,[[-.92,.12],[-.92,.92],[.90,.91],[.55,.14]]);}area(p.hood,m.accent,[[-.22,bf],[.22,bf],[.31,L],[-.31,L]]);}
 else if(k==='bmw'||k==='m4'){for(const s of [-1,1]){area(p.hood,m.accent,[[s*.31,bf],[s*.47,bf],[s*.69,L-.12],[s*.48,L-.08]]);sideArea(p['panel'+(s>0?'Left':'Right')],m.accent,s,[[-.95,.10],[-.82,.88],[-.42,.88],[-.62,.10]]);}}
 else if(k==='cadillac'){area(p.engineCover,m.dark,[[-.75,-L],[.75,-L],[.46,br],[-.46,br]]);for(const s of [-1,1])sideArea(p['panel'+(s>0?'Left':'Right')],m.dark,s,[[-.96,.10],[-.94,.89],[.88,.35],[.70,.10]]);}
 else if(k==='mustang'){for(const s of [-1,1])area(p.hood,m.white,[[s*.11,bf],[s*.22,bf],[s*.22,L-.02],[s*.11,L-.02]]);}
 else if(['720','huracan','296'].includes(k)){area(p.hood,m.dark,[[-.28,bf],[.28,bf],[.20,L-.25],[-.20,L-.25]]);}
 else if(k==='r8'){area(p.hood,m.accent,[[-.23,bf],[.23,bf],[.30,L-.02],[-.30,L-.02]]);for(const s of [-1,1])sideArea(p['panel'+(s>0?'Left':'Right')],m.dark,s,[[-.91,.10],[-.91,.94],[-.24,.94],[-.37,.10]]);}
 else if(k==='vantage'){area(p.hood,m.accent,[[-.035,bf],[.035,bf],[.035,L],[-.035,L]]);}
}
