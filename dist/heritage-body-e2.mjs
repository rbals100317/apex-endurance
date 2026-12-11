import * as T from './three.module.js';
import {box,part,loft,tube,wing,quarterPanels,curvedGlass,panel,oval,bake,grille} from './vehicle-geometry.mjs';
// Authored silhouette controls rather than licensed CAD.
const forms={
 mazda787b:{nose:.59,cabin:1.12,roofZ:-.12,tail:.68,width:1.02,lamp:'quad'},
 porsche962:{nose:.56,cabin:1.07,roofZ:.09,tail:.61,width:.99,lamp:'round'},
 sauberc9:{nose:.60,cabin:1.08,roofZ:-.07,tail:.67,width:1.02,lamp:'round'},
 jaguarxjr9:{nose:.65,cabin:1.14,roofZ:-.13,tail:.72,width:1.04,lamp:'quad'},
 nissanr92cp:{nose:.64,cabin:1.12,roofZ:-.20,tail:.75,width:1.03,lamp:'quad'},
 mercedesclr:{nose:.48,cabin:1.04,roofZ:-.17,tail:.61,width:1.01,lamp:'slit'},
 toyotagtone:{nose:.43,cabin:1.08,roofZ:-.25,tail:.69,width:1.01,lamp:'stack'},
 porschegt1:{nose:.53,cabin:1.13,roofZ:-.02,tail:.68,width:1.01,lamp:'oval'}
};
function ribbon(node,paint,material,from,to,width,detail){
 node.updateWorldMatrix(true,true);const positions=[],indices=[],N=detail===1?22:10,ray=new T.Raycaster();
 for(let i=0;i<=N;i++){const t=i/N,x=T.MathUtils.lerp(from[0],to[0],t),z=T.MathUtils.lerp(from[1],to[1],t);
  for(const side of [-1,1]){ray.set(new T.Vector3(x+side*width/2,3,z),new T.Vector3(0,-1,0));const hit=ray.intersectObject(node,true).find(h=>h.object.material===paint);if(!hit)return;positions.push(x+side*width/2,hit.point.y+.004,z);}
  if(i<N){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();node.add(new T.Mesh(geo,material));
}
export function finishHeritage(model,type,c){
 const u=model.userData;u.paint.color.setHex(c.color);u.baseColor.setHex(c.color);u.trim.color.setHex(c.accent);model.name=c.name;
 const accent=new T.MeshStandardMaterial({name:'Heritage livery',color:c.accent,roughness:.29,metalness:.38}),carbon=new T.MeshStandardMaterial({name:'Heritage carbon',color:0x141b20,roughness:.55,metalness:.24}),dark=new T.MeshStandardMaterial({color:0x05090d,roughness:.93}),glass=new T.MeshPhysicalMaterial({name:'Curved glazing',color:0x203743,roughness:.1,metalness:.2,transparent:true,opacity:.82,depthWrite:false,side:T.DoubleSide}),lens=new T.MeshStandardMaterial({color:0xffffe9,emissive:0xe1f2ff,emissiveIntensity:.85,roughness:.15}),red=new T.MeshStandardMaterial({color:0xd92023,emissive:0xff190d,emissiveIntensity:1.2});
 for(const {object:g} of model.levels){
  const p=g.userData.parts,detail=g.userData.modelDetail,near=detail>=.5,d=u.dimensions,a=forms[type];
  if(a){
   const L=(c.length||4.9)/2,W=a.width,H=a.cabin,rz=a.roofZ,steps=detail===1?40:near?24:12,divisions=detail===1?6:3;
   const keep=/^(wheel|brake|suspension|engine$|gearbox$|exhaust$|radiator)/;
   for(const [key,node] of Object.entries(p))if(!keep.test(key)){node.position.set(0,0,0);node.rotation.set(0,0,0);node.scale.set(1,1,1);for(const child of [...node.children])if(child.isMesh)node.remove(child);}
   for(const child of [...g.children])if(child.isMesh)g.remove(child);
   part(p.hood,loft([[.28,.42,.42,.12],[.75,.56,.43,.13],[1.35,.57,a.nose-.08,.12],[L-.23,.75,a.nose-.055,.085],[L,.73,a.nose-.08,.055]],steps,divisions),u.paint);
   part(p.engineCover,loft([[-L,.84,a.tail-.07,.09],[-L+.32,.91,a.tail,.11],[-1.4,.76,a.tail-.015,.14],[-.72,.48,.53,.16]],steps,divisions),u.paint);
   box(g,carbon,[0,.21,-.05],[1.77,.065,L*2-.2]);
   for(const side of [-1,1]){
    const key=side>0?'Left':'Right',pod=p['panel'+key];
    quarterPanels(pod,u.paint,side,{front:d.front,rear:d.rear,length:L*2,width:W,height:.73,waist:.065,detail});
    box(p['floor'+key],carbon,[side*(W-.075),.215,-.05],[.11,.055,L*2-.25]);
    part(p['door'+key],loft([[-.82,.018,.48,.14],[.15,.025,.48,.16],[.66,.014,.48,.12]],16,3),accent,[side*(W-.028),0,0]);
    const window=p['door'+key],x=side*.47;
    curvedGlass(window,glass,[x,.69,rz+.59],[x,.71,rz-.86],[side*.36,H-.06,rz-.53],[side*.35,H-.08,rz+.14],0);
    tube(window,carbon,[[x,.69,rz+.59],[side*.35,H-.08,rz+.14],[side*.36,H-.06,rz-.53],[x,.71,rz-.86]],.016,detail);
    const lamp=p['light'+key],lx=side*.76;
    part(lamp,loft([[L-.66,.18,a.nose-.03,.12],[L-.28,.205,a.nose-.02,.12],[L,.20,a.nose-.015,.095]],steps,divisions),u.paint,[lx,0,0]);
    oval(lamp,dark,[lx,a.nose+.004,L+.008],[.179,.074,.012]);
    if(a.lamp==='round'||a.lamp==='quad')for(const dx of [-.078,.078])oval(lamp,lens,[lx+dx,a.nose+.005,L+.021],[.055,.048,.012]);
    else if(a.lamp==='oval')oval(lamp,lens,[lx,a.nose+.005,L+.021],[.13,.055,.012],[0,0,side*.16]);
    else if(a.lamp==='stack')for(const dy of [-.035,.035])oval(lamp,lens,[lx,a.nose+dy,L+.021],[.105,.022,.012]);
    else box(lamp,lens,[lx,a.nose+.005,L+.021],[.28,.034,.012]);
    box(p['lightRear'+key]||p.rearBumper,red,[side*.78,a.tail-.01,-L-.006],[.24,.05,.025]);
    const mirror=p['mirror'+key];tube(mirror,carbon,[[side*.52,.76,rz+.38],[side*.73,.91,rz+.34]],.019,detail);oval(mirror,u.paint,[side*.78,.91,rz+.34],[.13,.055,.075]);box(mirror,glass,[side*.78,.91,rz+.268],[.18,.046,.008]);
    const wy=type==='nissanr92cp'?1.22:1.12;
    tube(p.rearWing,carbon,[[side*.53,a.tail,-L+.47],[side*.59,wy-.05,-L+.14]],.028,detail);
    panel(p['rearEndplate'+key],accent,[[side*W,wy-.16,-L-.15],[side*W,wy-.18,-L+.44],[side*W,wy+.10,-L+.34],[side*W,wy+.12,-L-.16]]);
    if(near){const intake=p['intake'+key]||pod;oval(intake,dark,[side*(W+.006),.55,-.65],[.012,.085,.32]);for(let n=0;n<(detail===1?7:4);n++)box(intake,carbon,[side*(W+.016),.57,-.88+n*.07],[.018,.10,.012],[.22,0,0]);for(const z of [d.front,d.rear])for(let n=0;n<(detail===1?5:3);n++)box(pod,dark,[side*.81,.81,z-.15+n*.07],[.25,.012,.018],[0,side*.08,0]);}
   }
   curvedGlass(p.windscreen,glass,[-.45,.68,rz+.67],[.45,.68,rz+.67],[.33,H-.06,rz+.16],[-.33,H-.06,rz+.16],.055);
   part(p.roof,loft([[rz-.69,.31,H-.035,.025],[rz-.40,.38,H,.028],[rz+.17,.32,H-.038,.024]],steps,divisions),u.paint);
   curvedGlass(p.rearWindow,glass,[.45,.69,rz-.91],[-.45,.69,rz-.91],[-.31,H-.07,rz-.64],[.31,H-.07,rz-.64],-.025);
   tube(p.windscreen,carbon,[[-.45,.68,rz+.67],[-.33,H-.06,rz+.16],[.33,H-.06,rz+.16],[.45,.68,rz+.67]],.014,detail);
   wing(p.frontWing,carbon,{span:W*2+.03,chord:.32,y:.235,z:L-.065,angle:.012,detail});wing(p.rearWing,carbon,{span:W*2,chord:.47,y:type==='nissanr92cp'?1.22:1.12,z:-L+.12,angle:.06,detail});
   grille(p.frontBumper,dark,[0,.35,L-.006],[type==='toyotagtone'?.38:.72,.10,.04],detail);
   if(type==='jaguarxjr9')for(const side of [-1,1])part(p[side>0?'fenderRL':'fenderRR'],loft([[d.rear-.50,.015,.45,.25],[d.rear,.023,.48,.29],[d.rear+.50,.015,.45,.25]],20,3),u.paint,[side*(W+.006),0,0]);
   if(type==='mazda787b')for(const side of [-1,1]){ribbon(p.hood,u.paint,accent,[side*.24,.85],[side*.38,L-.06],.16,detail);ribbon(p.engineCover,u.paint,accent,[side*.36,-L+.10],[side*.38,-1.05],.34,detail);}
   else ribbon(p.hood,u.paint,accent,[0,.85],[0,L-.06],type==='nissanr92cp'?.23:.10,detail);
   if(near)for(let n=-3;n<=3;n++)box(p.diffuser,carbon,[n*.2,.25,-L+.21],[.015,.17,.65],[.12,0,0]);
  }
  if(c.shape==='evo'){for(const side of [-1,1]){tube(p.rearWing,carbon,[[side*.48,.68,-2.0],[side*.55,1.10,-2.35]],.026,detail);box(p[side>0?'floorLeft':'floorRight'],carbon,[side*.99,.215,-.2],[.075,.07,3.5]);}wing(p.rearWing,carbon,{span:2.18,chord:.57,y:1.12,z:-2.34,angle:.11,detail});wing(p.frontWing,carbon,{span:2.05,chord:.47,y:.22,z:2.30,angle:.025,detail});tube(p.engineCover,accent,[[0,1.14,-.60],[0,1.20,-1.10],[0,.90,-1.90]],.022,detail);}
  if(c.shape==='gt'){p.rearWing.scale.x=c.cls==='gt4'?.82:1.07;if(type==='mclarenf1gtr')part(p.engineCover,loft([[-2.72,.71,.60,.09],[-2.25,.85,.66,.14],[-1.65,.72,.70,.14]],detail===1?32:16,4),u.paint);}
  for(const node of Object.values(p))if(!node.userData.spin&&!node.name?.includes('Disc'))bake(node);
 }
 u.heritageType=type;u.modelEdition=2;
}
