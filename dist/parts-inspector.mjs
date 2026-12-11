import {vehicleDesigns,designRows} from './vehicle-designs.mjs';
import {modelDimensions} from './vehicle-types.mjs';
import {isSingleSeater} from './vehicle-types.mjs';
import {gt3Models} from './vehicle-types.mjs';
import {partsFor,partByKey,partState} from './vehicle-parts.mjs';
import {condition} from './damage.mjs';
const colors={ok:'#91c6bf',worn:'#d9d49c',damaged:'#edb76d',critical:'#ff876e',puncture:'#ff876e',missing:'#ec7991'};
const $=id=>document.getElementById(id),set=(n,v)=>{if(n&&n.textContent!==String(v))n.textContent=String(v);};
function svg(tag,attrs){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;}
// Driver-left is positive local X; the top of the diagram is the front axle.
function footprint(d){let [x,z]=d.position,w=10,h=10;
 const k=d.key;if(k==='frontWing'||k==='rearWing'){w=k==='frontWing'?138:112;h=8;}
 else if(k==='rearFlap'){w=100;h=5;z=-2.52;}
 else if(k.startsWith('frontFlap')){w=50;h=5;}
 else if(k.startsWith('wheel')){x=Math.sign(x)*1.16;w=25;h=43;}
 else if(k.startsWith('brakeDuct')){x=Math.sign(x)*.79;w=8;h=16;}
 else if(/^brake[FR][LR]$/.test(k)){x=Math.sign(x)*.91;w=5;h=25;}
 else if(k.startsWith('suspension')){x=Math.sign(x)*.61;w=29;h=5;}
 else if(k.startsWith('fender')){x=Math.sign(x)*1.44;w=7;h=46;}
 else if(k.startsWith('endplate')||k.startsWith('rearEndplate')){w=6;h=19;}
 else if(k.startsWith('panel')){x=Math.sign(x)*.72;w=22;h=52;}
 else if(k.startsWith('door')){x=Math.sign(x)*1.03;w=9;h=51;}
 else if(k.startsWith('floor')){x=Math.sign(x)*1.0;w=6;h=58;}
 else if(k.startsWith('radiator')){x=Math.sign(x)*.44;w=10;h=28;}
 else if(k.startsWith('motor')){w=16;h=16;}
 else if(k.startsWith('turbo')){w=10;h=13;}
 else if(k==='battery'){w=35;h=52;x=0;}
 else if(k==='inverter'){w=21;h=12;}
 else if(k==='nose'){w=20;h=65;}
 else if(k==='hood'){w=75;h=52;}
 else if(k==='engine'){w=25;h=25;x=.12;}
 else if(k==='engineCover'){w=9;h=38;x=-.25;}
 else if(k==='gearbox'){w=16;h=25;z=-1.7;}
 else if(k==='diffuser'){w=54;h=7;z=-2.07;}
 else if(k==='exhaust'){w=10;h=8;z=-2.24;}
 else if(k==='halo'){w=29;h=30;z=.12;}
 else if(k==='windscreen'){w=55;h=22;}
 else if(k==='rearWindow'){w=40;h=13;}
 else if(k==='roof'){w=30;h=38;x=.12;z=-.03;}
 else if(k==='rollcage'){w=27;h=10;x=0;z=-.76;}
 else if(k==='frontBumper'){w=112;h=8;}
 else if(k.startsWith('lightRear')){w=24;h=5;}
 else if(k.startsWith('intake')){x=Math.sign(x)*.85;w=8;h=28;}
 else if(k==='rearBumper'){w=66;h=6;z=-2.65;}
 return {x:140-x*65-w/2,y:173-z*47-h/2,width:w,height:h,rx:k.startsWith('wheel')?5:2};
}
function planOutline(type){const rows=designRows(type,modelDimensions[type]),outline=rows.map(([z,w])=>[140-w*65,173-z*47]).concat([...rows].reverse().map(([z,w])=>[140+w*65,173-z*47]));return 'M'+outline.map(p=>p.join(' ')).join('L')+'Z';}
export class PartsInspector{
 constructor(world){this.world=world;this.root=$('vehicleInspector');this.open=true;this.marks=new Map();this.next=0;this.selected=null;
  if(!this.root)return;for(const id of ['openParts','closeParts'])if($(id))$(id).onclick=()=>this.toggle();this.toggle(true);
 }
 toggle(value=!this.open){this.open=value;if(!this.root)return;this.root.classList.toggle('hidden',!value);this.root.setAttribute('aria-hidden',String(!value));for(const id of ['openParts'])$(id)?.setAttribute('aria-expanded',String(value));if(value)this.refresh();}
 select(key){this.selected=key;this.refresh();}
 build(type){this.type=type;this.marks.clear();const map=$('partsMap');map.replaceChildren();map.setAttribute('viewBox','0 0 280 340');map.setAttribute('aria-label','차량 부품 상태 도식 · 위쪽 전방 · 상세 설명 Q 2');
  const front=svg('text',{x:140,y:15,'text-anchor':'middle',class:'parts-front'});front.textContent='FRONT ↑';map.append(front);
  map.append(svg('path',{d:vehicleDesigns[type]?planOutline(type):type==='aether'?'M130 33L150 33L186 49L204 84L200 121L181 143L198 240L202 280L178 302H102L78 280L82 240L99 143L80 121L76 84L94 49Z':type==='gt3_lambo'?'M106 39L174 39L202 97L203 260L179 302H101L77 260L78 97Z':type==='gt3_bmw'?'M97 34Q140 28 183 34L200 72V263L182 307H98L80 263V72Z':isSingleSeater(type)?'M130 41L150 41L155 112L177 156L177 230L154 282H126L103 230L103 156L125 112Z':'M101 39Q140 28 179 39L204 91V249Q200 294 177 306H103Q80 294 76 249V91Z',class:'parts-shell'}));
  for(const d of partsFor(type)){const node=svg('g',{role:'button',tabindex:0,'data-part':d.key,class:'part-marker'}),shape=svg('rect',footprint(d)),caption=svg('title',{});node.append(shape,caption);node.onclick=()=>this.select(d.key);node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();this.select(d.key);}};map.append(node);this.marks.set(d.key,{node,shape,caption});}
 }
 update(v,clock,review=false){this.vehicle=v;this.review=review;if(!v||!this.root)return;if(clock<this.next&&this.lastRevision===v.damageRevision&&this.lastId===v.id&&this.type===v.type)return;this.next=clock+.25;this.lastId=v.id;this.lastRevision=v.damageRevision;this.refresh();}
 refresh(){const v=this.vehicle||this.world.sim?.player;if(!v||!this.root)return;if(this.type!==v.type){this.build(v.type);this.selected=null;}if(!this.open)return;
  let damaged=0,missing=0;for(const d of partsFor(v.type)){const s=partState(v,d),m=this.marks.get(d.key);if(s.status!=='ok')damaged++;if(s.status==='missing')missing++;m.shape.setAttribute('fill',s.status==='missing'?'none':colors[s.status]);m.shape.setAttribute('stroke',colors[s.status]);m.shape.setAttribute('stroke-dasharray',s.status==='missing'?'3 2':'none');m.node.classList.toggle('selected',d.key===this.selected);m.node.setAttribute('aria-label',`${d.name}, ${s.label}, ${s.health}%`);set(m.caption,`${d.name} · ${s.label} · ${s.health}%`);}
  set($('partsDriver'),(v.type==='aether'?'AETHER X-1 / HYBRID':gt3Models[v.type]?.short||'VEHICLE CONDITION'));set($('vehicleHealth'),condition(v)+'%');set($('partsSummary'),v.retired?'DNF · 주행 불가':`손상 ${damaged} · 탈락 ${missing}`);
  const d=partsFor(v.type).find(d=>d.key===this.selected),s=d&&partState(v,d);set($('selectedPartName'),d?d.name:'부품을 선택하면 위치 확인');set($('selectedPartState'),s?`${s.label} ${s.health}%`:'');
 }
 follow(){}
 dispose(){this.root?.classList.add('hidden');this.root?.setAttribute('aria-hidden','true');this.marks.clear();}
}

