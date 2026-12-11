import * as T from './three.module.js';
import {part,box,loft,panel,surface} from './vehicle-geometry.mjs';
import {vehicleDesigns} from './vehicle-designs.mjs';
import {isSingleSeater} from './vehicle-types.mjs';
const liner=new T.MeshStandardMaterial({name:'R3 moulded charcoal interior',color:0x10161b,roughness:.86,metalness:.04,side:T.DoubleSide});
const pad=new T.MeshStandardMaterial({name:'R3 seat and door upholstery',color:0x20292e,roughness:.95});
const satin=new T.MeshStandardMaterial({name:'R3 satin cabin controls',color:0x404b52,roughness:.48,metalness:.45});

export function finishCabinShell(g,p,type,c,detail,player){
 if(isSingleSeater(type))return;
 const design=vehicleDesigns[type],base=design?.glass[0]??.64,bw=design?.glass[1]??.40,wf=design?.glass[2]??.85,wr=design?.glass[3]??-.81;
 // The legacy component key is retained for saves/damage; it now holds solid
 // cabin trim, never a cage. Every LOD receives the same closed cabin envelope.
 const inside=p.rollcage;inside.clear();inside.scale.set(1,1,1);inside.userData.cabinLiner=true;
 box(inside,liner,[0,.275,(wf+wr)/2],[bw*1.94,.055,wf-wr+.04]);
 const wallTop=Math.min(base-.025,c.eye[1]-.21),wallBottom=.29;
 part(inside,loft([[wr-.06,bw*.91,(wallTop+wallBottom)/2,(wallTop-wallBottom)/2],[wr+.01,bw*.96,(wallTop+wallBottom)/2,(wallTop-wallBottom)/2]],detail===1?24:12),liner);
 // A shallow rounded centre tunnel fills the footwell without crossing sight lines.
 part(inside,loft([[wr+.10,.09,.35,.05],[(wf+wr)/2,.105,.36,.06],[wf-.13,.08,.35,.05]],detail===1?24:10),liner);
 for(const side of [-1,1]){
  const door=p[side>0?'doorLeft':'doorRight'];
  part(door,loft([[wr+.04,.025,base-.21,.15],[wr+.22,.035,base-.19,.17],[wf-.22,.034,base-.19,.17],[wf-.07,.016,base-.22,.13]],detail===1?24:10),liner,[side*(bw-.035),0,0]);
  if(detail>=.5){
   part(door,loft([[wr+.25,.026,base-.22,.032],[(wf+wr)/2,.042,base-.215,.045],[wf-.25,.020,base-.22,.025]],20),pad,[side*(bw-.07),0,0]);
   box(door,satin,[side*(bw-.082),base-.105,wf-.32],[.018,.019,.095]);
   box(door,liner,[side*(bw-.077),base-.11,wf-.32],[.014,.05,.145]);
  }
 }
 // Opponent and reduced-detail cars need a real seat/dash silhouette too.
 if(!player||detail<1){
  const z=c.eye[2]-.34,x=c.eye[0],h=c.eye[1]-.20;
  part(inside,loft([[z-.11,.15,h-.10,.19],[z,.19,h-.10,.20],[z+.12,.18,.55,.11],[z+.47,.16,.42,.07]],detail===1?24:12),pad,[x,0,0]);
  box(inside,liner,[0,base-.08,wf-.17],[bw*1.85,.11,.25]);
 }
 g.userData.cabinRevision=3;g.userData.rollCageRemoved=true;
}

