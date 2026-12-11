import * as T from './three.module.js';
import {clearSceneryPosition} from './map-clearance.mjs';
// Stylised landmarks, placed clear of the road and pit; not surveyed positions.
export function circuitScenery(world){
 const key=world.track.circuitKey;if(!key)return;const {track,root}=world,group=new T.Group();group.name='Circuit setting · '+key;root.add(group);
 const geo=new T.BoxGeometry(1,1,1),mat=(color,emissive=0)=>new T.MeshStandardMaterial({color,roughness:.75,emissive,emissiveIntensity:world.settings.lighting==='night'?.45:.12});const stone=mat(0xb9b9ae),dark=mat(0x33424d),glass=mat(0x607b89,0x263d4a),roof=mat(0x8d5042),white=mat(0xe2e7e1),water=mat(0x37788a);
 const box=(g,m,x,y,z,w,h,d)=>{const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.receiveShadow=true;g.add(mesh);return mesh;};
 function place(fraction,side,offset,radius=28){const q=track.at(track.length*fraction),direction=q.normal.clone().multiplyScalar(side),p=clearSceneryPosition(world,q.p.clone().addScaledVector(direction,offset),direction,radius);if(!p)return null;const g=new T.Group();g.position.set(p.x,world.ground(p.x,p.z),p.z);g.rotation.y=Math.atan2(q.tangent.x,q.tangent.z);group.add(g);return g;}
 if(key==='yas'){
  const marina=place(.72,-1,120,86);if(marina){box(marina,water,0,.2,0,150,.4,70);for(let i=0;i<8;i++){let z=(i-3.5)*8;box(marina,white,(i%2)*35-20,1,z,15,1.4,3.5);box(marina,glass,(i%2)*35-19,2.1,z,4,1.2,2.5);}}
  const hotel=place(.78,-1,160,64);if(hotel){box(hotel,glass,0,22,0,110,44,30);box(hotel,white,0,47,0,115,3,34);for(let x=-50;x<=50;x+=10)box(hotel,white,x,24,-16,.7,42,.7);}
 }else if(key==='singapore'){
  const maps=[];for(let variant=0;variant<3;variant++){
   const c=document.createElement('canvas');c.width=256;c.height=512;const ctx=c.getContext('2d');ctx.fillStyle=['#425660','#626f73','#53646a'][variant];ctx.fillRect(0,0,256,512);
   for(let row=0;row<24;row++)for(let col=0;col<10;col++){ctx.fillStyle=(row*17+col*31+variant)%9<2?'#b7bfa7':['#75939e','#8ba0a3','#607a88'][variant];ctx.fillRect(col*25+4,row*21+4,17,14);}
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;maps.push(new T.MeshStandardMaterial({map,roughness:.5,metalness:.14,emissive:0x2e3e46,emissiveMap:map,emissiveIntensity:world.settings.lighting==='night'?.6:.025}));
  }
  for(let i=0;i<36;i++){const g=place((.03+i*.027)%1,i%2?1:-1,90+(i%4)*38,36);if(!g)continue;const h=28+(i*37%95),w=20+(i%3)*7;
   box(g,stone,0,1,0,w+13,2,35);box(g,maps[i%3],0,h/2+2,0,w,h,22);box(g,dark,0,5,0,w+7,6,28);box(g,white,0,h+2.8,0,w+2,1.5,24);
   for(const x of [-w/2,w/2])box(g,stone,x,h/2+2,-11.1,.7,h,.45);
   box(g,dark,0,h+5,1,w*.36,4,9);box(g,white,0,h+7.2,1,w*.40,.4,10);
  }
 }else if(key==='silverstone'){
  for(const [f,side] of [[.3,-1],[.48,1],[.62,1]]){const g=place(f,side,100,34);if(g){box(g,stone,0,9,0,48,18,32);box(g,dark,0,19,0,51,2,34);box(g,dark,0,5,-16.1,34,10,.4);}}
 }else if(key==='redbull'){
  for(const [f,side] of [[.15,-1],[.5,1],[.82,1]]){const g=place(f,side,100,34);if(g){box(g,stone,0,4,0,18,8,12);const top=box(g,roof,0,9,0,20,2,14);top.rotation.z=.08;}}
 }else if(key==='spa'||key==='nordschleife'){
  for(const [f,side] of [[.2,-1],[.62,1],[.84,-1]]){const g=place(f,side,80);if(g){box(g,stone,0,3,0,14,6,10);box(g,roof,0,7,0,16,2,12);}}
 }else if(key==='monza'){
  const g=place(.76,-1,100,60);if(g){box(g,stone,0,3,0,110,2,14);for(let z of [-55,55])box(g,stone,z,1,0,2,6,16);}
 }
 return group;
}

