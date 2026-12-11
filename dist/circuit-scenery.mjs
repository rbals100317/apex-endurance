import * as T from './three.module.js';
// Stylised landmarks, placed clear of the road and pit; not surveyed positions.
export function circuitScenery(world){
 const key=world.track.circuitKey;if(!key)return;const {track,root}=world,group=new T.Group();group.name='Circuit setting · '+key;root.add(group);
 const geo=new T.BoxGeometry(1,1,1),mat=(color,emissive=0)=>new T.MeshStandardMaterial({color,roughness:.75,emissive,emissiveIntensity:world.settings.lighting==='night'?.45:.12});const stone=mat(0xb9b9ae),dark=mat(0x33424d),glass=mat(0x607b89,0x263d4a),roof=mat(0x8d5042),white=mat(0xe2e7e1),water=mat(0x37788a);
 const box=(g,m,x,y,z,w,h,d)=>{const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.receiveShadow=true;g.add(mesh);return mesh;};
 function place(fraction,side,offset){const q=track.at(track.length*fraction),p=q.p.clone().addScaledVector(q.normal,side*offset);const nearest=track.surfaceAt(p.x,p.z);if(nearest.pit||nearest.dist<(nearest.width??track.width)/2+20)return null;const g=new T.Group();g.position.set(p.x,world.ground(p.x,p.z),p.z);g.rotation.y=Math.atan2(q.tangent.x,q.tangent.z);group.add(g);return g;}
 if(key==='yas'){
  const marina=place(.72,-1,100);if(marina){box(marina,water,0,.2,0,150,.4,70);for(let i=0;i<8;i++){let z=(i-3.5)*8;box(marina,white,(i%2)*35-20,1,z,15,1.4,3.5);box(marina,glass,(i%2)*35-19,2.1,z,4,1.2,2.5);}}
  const hotel=place(.78,-1,160);if(hotel){box(hotel,glass,0,22,0,110,44,30);box(hotel,white,0,47,0,115,3,34);for(let x=-50;x<=50;x+=10)box(hotel,white,x,24,-16,.7,42,.7);}
 }else if(key==='singapore'){
  for(let i=0;i<22;i++){const g=place((.08+i*.037)%1,i%2?1:-1,95+(i%4)*24);if(!g)continue;const h=35+(i*37%110);box(g,i%3?glass:stone,0,h/2,0,20+(i%3)*7,h,22);box(g,white,0,h+.8,0,22+(i%3)*7,1.5,24);}
 }else if(key==='silverstone'){
  for(const [f,side] of [[.3,-1],[.48,1],[.62,1]]){const g=place(f,side,100);if(g){box(g,stone,0,9,0,48,18,32);box(g,dark,0,19,0,51,2,34);box(g,dark,0,5,-16.1,34,10,.4);}}
 }else if(key==='redbull'){
  for(const [f,side] of [[.15,-1],[.5,1],[.82,1]]){const g=place(f,side,100);if(g){box(g,stone,0,4,0,18,8,12);const top=box(g,roof,0,9,0,20,2,14);top.rotation.z=.08;}}
 }else if(key==='spa'||key==='nordschleife'){
  for(const [f,side] of [[.2,-1],[.62,1],[.84,-1]]){const g=place(f,side,80);if(g){box(g,stone,0,3,0,14,6,10);box(g,roof,0,7,0,16,2,12);}}
 }else if(key==='monza'){
  const g=place(.76,-1,100);if(g){box(g,stone,0,3,0,110,2,14);for(let z of [-55,55])box(g,stone,z,1,0,2,6,16);}
 }
 return group;
}

