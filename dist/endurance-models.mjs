import * as T from './three.module.js';
import {part,box,tube,oval,wing,bake} from './vehicle-geometry.mjs';
import {catalog,additions} from './endurance-catalog.mjs';
export function finishEnduranceModel(model,type){
 if(!catalog[type])return model;
 model.updateMatrixWorld(true);
 const surface=(node,x,z)=>{const ray=new T.Raycaster(new T.Vector3(x,3,z),new T.Vector3(0,-1,0));const hit=ray.intersectObject(node,true).find(h=>h.object.material===model.userData.paint);return hit?.point.y;};
 const u=model.userData,d=u.dimensions,c=additions[type],historic=c&&['groupc','clr'].includes(c.shape);
 const carbon=new T.MeshStandardMaterial({name:'E2 satin aero',color:0x11191e,roughness:.54,metalness:.28}),alloy=new T.MeshStandardMaterial({name:'E2 hardware',color:0x9ba3aa,roughness:.29,metalness:.9}),dark=new T.MeshStandardMaterial({color:0x05090b,roughness:.9}),red=new T.MeshStandardMaterial({color:0xea3938,roughness:.5});
 for(const {object:level} of (u.referenceEdition===3?[]:model.levels)){
  const detail=level.userData.modelDetail;if(detail<.5)continue;
  const p=level.userData.parts,L=historic?(c.length||4.9)/2:d.length/2,full=detail===1,groups=[];
  const group=key=>{if(!p[key])return null;const g=new T.Group();g.name='E2 '+key+' detail';g.userData.partKey=key;p[key].add(g);groups.push(g);return g;};
  const diffuser=group('diffuser');if(diffuser){box(diffuser,dark,[0,.235,-L+.12],[1.48,.065,.62]);for(let n=-3;n<=3;n++)box(diffuser,carbon,[n*.22,.27,-L+.09],[.014,.19,.55],[.1,0,0]);tube(diffuser,alloy,[[-.73,.22,-L-.18],[0,.205,-L-.20],[.73,.22,-L-.18]],.009,detail);}
  if(!historic){const nose=group('frontWing');if(nose)wing(nose,carbon,{span:d.width*2+.04,chord:.20,y:.235,z:L-.08,angle:.015,detail});for(const side of [-1,1]){const key=side>0?'Left':'Right',vent=group('panel'+key);if(!vent)continue;for(const z of [d.front,d.rear])for(let n=0;n<(full?6:3);n++){const x=side*(d.width-.16),zz=z-.16+n*.065,y=surface(p['panel'+key],x,zz);if(y!=null)box(vent,carbon,[x,y+.006,zz],[.15,.008,.018],[0,side*.07,0]);}const sill=group('floor'+key);if(sill)tube(sill,carbon,[[side*(d.width-.06),.25,1.05],[side*(d.width+.02),.225,.25],[side*d.width,.235,-1.1]],.025,detail);}}
  if(full){
   const hood=group('hood');if(hood)for(const side of [-1,1]){const z=L-.48,y0=surface(p.hood,side*.4,z);if(y0==null)continue;const y=y0+.005;part(hood,new T.TorusGeometry(.022,.004,4,12),alloy,[side*.4,y,z],[1,1,1],[-Math.PI/2,0,0]);tube(hood,dark,[[side*.4,y+.002,z],[side*.44,y+.002,z-.09]],.003,detail);}
   const rear=group('rearBumper');if(rear){part(rear,new T.TorusGeometry(.052,.012,6,20),red,[.28,.38,-L-.012]);box(rear,alloy,[.28,.38,-L+.038],[.025,.025,.10]);}
   for(const w of Object.values(p).filter(o=>o.userData.spin)){const side=Math.sign(w.position.x),g=new T.Group();g.name='E2 centre lock';w.userData.spin.add(g);part(g,new T.CylinderGeometry(.047,.047,.025,6),side>0?red:alloy,[side*.176,0,0],[1,1,1],[0,0,Math.PI/2]);for(let n=0;n<10;n++){const a=n/10*Math.PI*2;oval(g,alloy,[side*.164,Math.sin(a)*.20,Math.cos(a)*.20],[.006,.008,.008]);}bake(g);}
  }
  for(const g of groups)bake(g);
 }
 u.deformables=[];for(const {object:g} of model.levels)g.traverse(o=>{if(o.isMesh&&o.material===u.paint){o.geometry=o.geometry.clone();let owner=o;while(owner&&!owner.userData.partKey)owner=owner.parent;u.deformables.push({mesh:o,partKey:owner?.userData.partKey,base:new Float32Array(o.geometry.attributes.position.array),baseNormal:o.geometry.attributes.normal});}});
 u.modelEdition=2;return model;
}
