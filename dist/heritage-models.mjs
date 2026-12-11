import * as T from './three.module.js';
import {box,part,loft,tube,wing} from './vehicle-geometry.mjs';
export function finishHeritage(model,type,c){
 const u=model.userData;u.paint.color.setHex(c.color);u.baseColor.setHex(c.color);u.trim.color.setHex(c.accent);model.name=c.name;
 const accent=new T.MeshStandardMaterial({color:c.accent,roughness:.32,metalness:.3}),black=new T.MeshStandardMaterial({color:0x10141a,roughness:.5}),glass=new T.MeshPhysicalMaterial({color:0x152936,roughness:.08,metalness:.45}),lamp=new T.MeshStandardMaterial({color:0xffffdb,emissive:0xfaf0b0,emissiveIntensity:1.4});
 const historic=['groupc','clr'].includes(c.shape);
 if(historic){
  const keep=/^(wheel|brake|suspension|engine$|gearbox|exhaust|radiator)/;
  for(const level of model.levels){const g=level.object,p=g.userData.parts;
   for(const [key,node] of Object.entries(p)){if(keep.test(key))continue;for(const o of [...node.children])if(o.isMesh)node.remove(o);}
   const L=(c.length||4.9)/2,clr=c.shape==='clr',deck=clr?.57:.66;
   part(p.hood,loft([[-.1,.5,.40,.1],[.65,.62,.45,.13],[1.55,.78,deck,.10],[L,.88,deck-.12,.08]],32),u.paint);
   part(p.engineCover,loft([[-L,.92,.58,.12],[-1.7,.91,.62,.13],[-.8,.72,.56,.14],[-.25,.49,.48,.12]],32),u.paint);
   for(const s of [-1,1]){const side=s>0?'Left':'Right';part(p['panel'+side],loft([[-L,.20,.52,.15],[-1.6,.28,.64,.22],[-.55,.20,.48,.21],[.5,.21,.47,.2],[1.55,.26,.66,.22],[L,.18,deck-.05,.12]],24),u.paint,[s*.78,0,0]);box(p['door'+side],accent,[s*.99,.47,-.15],[.025,.29,1.28]);box(p['light'+side],lamp,[s*.72,deck+.015,L-.07],[clr?.32:.43,.07,.045]);box(p['rearEndplate'+side],accent,[s*.99,1.10,-L+.06],[.035,.40,.62]);tube(p.rearWing,black,[[s*.57,.64,-L+.38],[s*.61,1.12,-L+.15]],.025,1);}
   part(p.windscreen,loft([[-.95,.43,.90,.23],[-.5,.48,1.01,.23],[.02,.42,1.0,.20],[.62,.29,.70,.12]],32),glass);
   part(p.roof,loft([[-.83,.42,1.15,.03],[-.44,.45,1.22,.035],[.05,.39,1.17,.03]],28),u.paint);
   box(p.frontWing,black,[0,.23,L-.05],[2.02,.045,.34]);wing(p.rearWing,black,{span:2.05,chord:.52,y:1.23,z:-L+.08,angle:.07,detail:1});
   box(p.hood,accent,[0,deck+.12,1.47],[.33,.018,.83]);
   if(type==='mazda787b')for(const s of [-1,1]){box(p.engineCover,accent,[s*.46,.77,-1.55],[.73,.018,1.22],[0,s*.12,0]);box(p.hood,accent,[s*.52,.78,1.67],[.42,.016,.72],[0,s*.13,0]);}
   if(type==='jaguarxjr9')for(const s of [-1,1])box(p[s>0?'fenderRL':'fenderRR']||p.engineCover,u.paint,[s*1.01,.49,-1.55],[.025,.6,1.02]);
   if(type==='mercedesclr'){const emblem=new T.Mesh(new T.TorusGeometry(.09,.009,6,32),accent);emblem.position.set(0,.58,L+.01);p.frontBumper.add(emblem);for(let i=0;i<3;i++){const a=i*Math.PI*2/3;tube(p.frontBumper,accent,[[0,.58,L+.01],[Math.sin(a)*.085,.58+Math.cos(a)*.085,L+.01]],.008,1);}}
  }
 }
 if(c.shape==='evo'){for(const level of model.levels){const p=level.object.userData.parts;p.rearWing.scale.set(1.22,1.10,1.24);p.frontWing.scale.set(1.15,1,1.32);for(const s of [-1,1]){box(p[s>0?'floorLeft':'floorRight'],black,[s*.98,.19,-.3],[.04,.18,3.8]);box(p.hood,accent,[s*.76,.77,1.7],[.13,.025,.7]);}box(p.engineCover,accent,[0,1.21,-1.2],[.05,.035,1.4]);}}
 if(c.shape==='gt'){for(const level of model.levels){const p=level.object.userData.parts;p.rearWing.scale.x=c.cls==='gt4'?.8:1.1;if(type==='mclarenf1gtr')p.engineCover.scale.z=1.16;}}
 for(const level of model.levels){const p=level.object.userData.parts;if(typeof document==='undefined')continue;const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#f7f4e5';ctx.fillRect(0,0,256,128);ctx.fillStyle='#111820';ctx.font='italic 900 92px Arial';ctx.textAlign='center';ctx.fillText(String(c.number),128,100);const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const material=new T.MeshStandardMaterial({map:texture,roughness:.5});for(const s of [-1,1])part(p[s>0?'doorLeft':'doorRight'],new T.PlaneGeometry(.48,.24),material,[s*1.012,.56,-.2],[1,1,1],[0,s*Math.PI/2,0]);}
 u.deformables=[];for(const {object:g} of model.levels)g.traverse(o=>{if(o.isMesh&&o.material===u.paint){o.geometry=o.geometry.clone();let owner=o;while(owner&&!owner.userData.partKey)owner=owner.parent;u.deformables.push({mesh:o,partKey:owner?.userData.partKey,base:new Float32Array(o.geometry.attributes.position.array),baseNormal:o.geometry.attributes.normal});}});
 u.heritageType=type;
}
