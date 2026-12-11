import * as T from './three.module.js';
import {clamp,mod} from './track.mjs';
import {handling} from './damage.mjs';
import {playerSteeringGrip} from './steering.mjs';
// Predictive game-physics envelope, not a real driver's measured braking point.
export function brakingAdvice(sim,v=sim.player){
 if(!v||v.retired||v.finished||v.cleared||v.speed<8||v.reverseSelected||v.pitState!=='track'||v.offroad||v.grounded===false||v.spinActive||v.spinRejoin||sim.direction?.protected(v)||sim.direction?.stopped)return null;
 const t=sim.track,road=t.at(v.s),heading=Math.atan2(road.tangent.x,road.tangent.z);
 if(Math.cos(v.heading-heading)<.65)return null;
 const effective=handling(v,sim.weather),superGrip=v.id!==0||sim.control||sim.options.steering==='super',grip=superGrip?playerSteeringGrip(v,effective):effective.grip;
 const speed=v.speed,horizon=Math.min(t.length*.45,Math.max(220,speed*7)),step=8;
 let best=null;
 for(let distance=0;distance<=horizon;distance+=step){
  const at=v.s+distance,k=t.scalarAt(at,'curvature');
  if(k<.0008)continue;
  const target=Math.min(effective.max,Math.sqrt(grip/Math.max(.0001,k))*.88);
  if(target>=speed-2)continue;
  const q=t.at(at),grade=(road.tangent.y+q.tangent.y)*.5;
  // 85% brake capability leaves input/reaction margin; downhill extends the braking zone.
  const decel=Math.max(2,effective.brake*.85+grade*9.81),brakeDistance=(speed*speed-target*target)/(2*decel)+speed*.25,remaining=distance-brakeDistance;
  if(!best||remaining<best.remaining)best={distance,target,remaining,brakeDistance,apexS:mod(at,t.length),markerS:mod(v.s+Math.max(2,remaining),t.length)};
 }
 if(!best)return {state:'clear',remaining:Infinity,target:null};
 const state=best.remaining<=0?'brake':best.remaining<Math.max(45,speed*1.2)?'prepare':'ahead';
 return {...best,state,targetKph:Math.round(best.target*3.6),distanceMeters:Math.max(0,Math.round(best.remaining))};
}
export class BrakingGuide{
 constructor(world){this.world=world;this.mode=world.options.brakingGuide||'road';this.root=document.getElementById('brakingGuide');this.next=0;this.marker=new T.Group();this.marker.visible=false;
  this.material=new T.MeshBasicMaterial({color:0xf1c95c,transparent:true,opacity:.75,depthWrite:false,side:T.DoubleSide});this.geometry=new T.BoxGeometry(1,.025,.7);
  for(const z of [0,-2.2]){const strip=new T.Mesh(this.geometry,this.material);strip.position.z=z;this.marker.add(strip);}world.root.add(this.marker);
 }
 toggle(){this.mode=this.mode==='off'?'road':'off';this.next=0;if(this.mode==='off')this.hide();}
 hide(){this.marker.visible=false;this.root?.classList.add('hidden');}
 update(){const w=this.world;if(w.countdown>0||w.finished||w.paused||this.mode==='off'){this.hide();return;}if(w.clock<this.next)return;this.next=w.clock+.1;
  const v=w.sim.player,a=brakingAdvice(w.sim,v);this.advice=a;if(!a){this.hide();return;}
  if(this.root){this.root.classList.toggle('hidden',a.target===null||a.state!=='brake'&&a.remaining>Math.max(150,v.speed*2.2));this.root.dataset.state=a.state;document.getElementById('brakingStatus').textContent=a.state==='brake'?'지금 제동':a.state==='prepare'?'제동 준비':a.state==='ahead'?'제동 지점까지':'주행 유지';document.getElementById('brakingDistance').textContent=a.target===null?'—':a.state==='brake'?'BRAKE':a.distanceMeters+' m';document.getElementById('brakingTarget').textContent=a.target===null?'전방 감속 코너 없음':'권장 진입 '+a.targetKph+' km/h';}
  this.marker.visible=this.mode==='road'&&a.target!==null&&a.remaining>0&&a.remaining<400;
  if(this.marker.visible){const q=w.track.at(a.markerS);this.marker.position.set(q.p.x,q.p.y+.13,q.p.z);this.marker.rotation.order='YXZ';this.marker.rotation.set(-Math.asin(q.tangent.y),Math.atan2(q.tangent.x,q.tangent.z),q.bank||0);this.marker.scale.x=q.width*.82;this.material.color.setHex(a.state==='prepare'?0xffa44b:0xf1d66c);}
 }
 dispose(){this.hide();this.marker.removeFromParent();this.geometry.dispose();this.material.dispose();}
}

