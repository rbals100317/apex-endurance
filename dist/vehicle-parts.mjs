import {gt3Models,isGT3,vehicleSpecs,isSingleSeater,bodyConfig,modelDimensions} from './vehicle-types.mjs';
// Shared part identity: rendered assemblies, localized damage and the diagnostic UI.
const defs=[];
function add(key,name,group,zone,position,impact,opts={}){defs.push({key,name,group,zone,position,impact,types:['formula','hypercar','gt3'],...opts});}
const aero='공력',body='차체',running='휠·서스펜션',power='동력·냉각',cabin='콕핏';
add('frontWing','프런트 윙 / 스플리터',aero,'front',[0,2.55],'전륜 접지 감소',{source:'damage.front',detach:.57});
add('rearWing','리어 윙 메인플레인',aero,'rear',[0,-2.3],'후륜 접지·안정성 감소',{source:'damage.rear',detach:.63});
for(const [side,s] of [['Left',1],['Right',-1]]){
 const ko=s>0?'좌':'우';
 add('panel'+side,ko+' 사이드포드 / 사이드실',body,side.toLowerCase(),[s*.85,-.2],'측면 충격 · 차체 변형',{source:'damage.'+side.toLowerCase(),detach:.5});
 add('mirror'+side,ko+' 미러',body,side.toLowerCase(),[s*1.02,.6],'외형·후방 시야 장치',{detach:.56});
 add('endplate'+side,ko+' 전면 엔드플레이트',aero,'F'+(s>0?'L':'R'),[s*1.03,2.5],'전면 공력 손실',{detach:.54});
 add('floor'+side,ko+' 플로어 에지',aero,side.toLowerCase(),[s*.8,-.7],'언더플로어 접지 감소',{detach:.76});
 add('radiator'+side,ko+' 라디에이터',power,side.toLowerCase(),[s*.55,-.45],'냉각 저하 · 엔진 손상 누적',{detach:null});
 add('rearEndplate'+side,ko+' 리어 윙 엔드플레이트',aero,'R'+(s>0?'L':'R'),[s*.9,-2.3],'후면 공력 손실',{parent:'rearWing',detach:.64});
 add('frontFlap'+side,ko+' 프런트 윙 플랩',aero,'F'+(s>0?'L':'R'),[s*.55,2.4],'전륜 접지 감소',{types:['formula'],parent:'frontWing',detach:.55});
 add('door'+side,ko+' 도어',body,side.toLowerCase(),[s*.97,0],'차체 변형 · 외장 손실',{types:['hypercar','gt3'],detach:.82});
}
add('rearFlap','리어 윙 상부 플랩',aero,'rear',[0,-2.45],'후륜 접지·안정성 감소',{parent:'rearWing',detach:.6});
add('diffuser','디퓨저',aero,'rear',[0,-2.2],'언더플로어 접지 감소',{detach:.64});
for(const [axle,z] of [['F',1.55],['R',-1.65]])for(const [side,s] of [['L',1],['R',-1]]){
 const k=axle+side,ko=(s>0?'좌':'우')+(axle==='F'?'전':'후');
 add('wheel'+k,ko+' 타이어·휠',running,k,[s*.93,z],'접지·공기압 · 펑크 시 쏠림',{source:'tyre.'+k,detach:null});
 add('suspension'+k,ko+' 서스펜션',running,k,[s*.66,z],'휠 정렬·접지 저하',{detach:.73});
 add('brake'+k,ko+' 디스크·캘리퍼',running,k,[s*.85,z],'해당 바퀴 제동력 저하',{detach:null,parent:'wheel'+k});
 add('fender'+k,ko+' 펜더·휠하우스',body,k,[s*.98,z],'휠 주변 외장 변형',{types:['hypercar','gt3'],detach:.71});
}
add('engine','엔진 블록',power,'rear',[0,-1.05],'가속·최고속도 저하',{source:'damage.engine',detach:null});
add('gearbox','기어박스·드라이브샤프트',power,'rear',[0,-1.75],'가속·최고속도 저하',{detach:null});
add('exhaust','배기 매니폴드·테일파이프',power,'rear',[0,-2.18],'외형 손실 · 출력 영향은 엔진 상태에 반영',{detach:.8});
add('engineCover','엔진 커버·리어 데크',body,'rear',[0,-1.15],'내부 파워트레인 노출',{detach:.76});
add('nose','노즈·충격 흡수부',body,'front',[0,1.6],'전면 변형 · 접지 저하',{types:['formula'],detach:.78});
add('halo','헤일로·서바이벌 셀',cabin,'front',[0,-.1],'보호 구조 · 분리되지 않음',{types:['formula'],detach:null});
add('hood','보닛·전면 서비스 패널',body,'front',[0,1.4],'전면 내부 구조 노출',{types:['hypercar','gt3'],detach:.75});
for(const [side,s] of [['Left',1],['Right',-1]])add('light'+side,(s>0?'좌':'우')+' 헤드라이트',body,'F'+(s>0?'L':'R'),[s*.75,2.05],'야간 조명 상실',{types:['hypercar','gt3'],detach:.72});
add('rearBumper','리어 범퍼·테일램프',body,'rear',[0,-2.4],'후면 외장·램프 손실',{types:['hypercar','gt3'],detach:.78});
add('windscreen','전면 윈드스크린',cabin,'front',[0,.65],'균열 표시 · 분리되지 않음',{types:['hypercar','gt3'],detach:null});
add('rearWindow','리어 윈도',cabin,'rear',[0,-.9],'균열 표시 · 분리되지 않음',{types:['hypercar','gt3'],detach:null});
add('roof','루프 패널',cabin,'side',[0,-.25],'외형 변형 · 분리되지 않음',{types:['hypercar','gt3'],detach:null});
add('rollcage','실내 내장·후면 격벽',cabin,'side',[0,-.4],'실내 패널 · 분리되지 않음',{types:['hypercar','gt3'],detach:null});
for(const [key,name,position,zone] of [
 ['battery','40kWh · 1000V 구조 배터리',[0,-.12],'side'],['inverter','4모터 인버터·통합 ERS 제어기',[0,-.72],'rear'],
 ...['FL','FR','RL','RR'].map(k=>['motor'+k,(k.endsWith('L')?'좌':'우')+(k[0]==='F'?'전 240kW':'후 160kW')+' 전기 모터',[k.endsWith('L')?.52:-.52,k[0]==='F'?1.42:-1.63],k]),
 ...[1,2,3,4].map((k)=>['turbo'+k,'쿼드터보 차저 '+k,[(k%2?1:-1)*.49,k<3?-.92:-1.64],'rear'])
 ])add(key,name,power,zone,position,'하이브리드 출력·회생제동 성능 저하',{types:['aether'],detach:null});
// Individually removable exterior assemblies, shared by the model and damage map.
add('frontBumper','프런트 범퍼·그릴 프레임',body,'front',[0,2.2],'냉각 덕트·전면 차체 노출',{types:['hypercar','gt3'],detach:.74});
for(const [side,s] of [['Left',1],['Right',-1]]){
 add('intake'+side,(s>0?'좌':'우')+' 흡기 덕트·메시',power,side.toLowerCase(),[s*.88,-.7],'흡기 덕트 외장 손상',{types:['hypercar','gt3'],detach:.78});
 add('lightRear'+side,(s>0?'좌':'우')+' 테일램프',body,'R'+(s>0?'L':'R'),[s*.75,-2.2],'후미등 하우징 손실',{types:['hypercar','gt3'],detach:.68});
 add('brakeDuct'+side,(s>0?'좌':'우')+' 전륜 브레이크 냉각 덕트',power,'F'+(s>0?'L':'R'),[s*.78,1.5],'브레이크 냉각 덕트 손상',{types:['formula','hypercar','gt3'],detach:.8});
}
export const partDefinitions=Object.freeze(defs.map(Object.freeze));
export const partByKey=Object.fromEntries(defs.map(d=>[d.key,d]));
export const partGroups=[aero,body,running,power,cabin];
const catalogs=Object.fromEntries(['formula','hypercar','gt3'].map(type=>[type,defs.filter(d=>d.types.includes(type)).map(d=>({...d,position:[...d.position]}))]));
catalogs.gt3=catalogs.gt3.map(d=>({...d,position:[...d.position]}));
for(const type of Object.keys(vehicleSpecs)){if(catalogs[type])continue;const base=isGT3(type)?'gt3':isSingleSeater(type)?'formula':'hypercar';catalogs[type]=catalogs[base].map(d=>({...d,types:[type],position:[...d.position]}));}
catalogs.aether.push(...defs.filter(d=>d.types.includes('aether')).map(d=>({...d,position:[...d.position]})));
for(const d of catalogs.aether){if(d.key==='engine')d.name='7,993cc W16 · 1,600PS';if(d.key==='gearbox')d.name='8단 DCT · 후륜 기계구동';if(d.key==='roof')d.name='카본 캐노피 스파인';if(d.key==='rollcage')d.name='카본 실내 내장·후면 격벽';}
for(const d of catalogs.indycar)if(d.key==='halo')d.name='에어로스크린·프레임';
for(const d of catalogs.formula_e){if(d.key==='engine')d.name='전기 모터·인버터';if(d.key==='gearbox')d.name='감속기·드라이브샤프트';if(d.key==='exhaust')d.name='배터리 열관리 덕트';if(d.key==='engineCover')d.name='배터리·후면 동력 커버';if(d.key==='rearWing')d.name='리어 에어로 페어링';if(d.key==='rearFlap')d.name='리어 디퓨저 플랩';}
for(const [type,c] of Object.entries(gt3Models)){for(const d of catalogs[type])if(d.key==='engine'){d.name=c.engine;d.position=[0,c.engineZ];}else if(d.key==='hood'&&type==='gt3_bmw')d.name='보닛 · 프런트 엔진 커버';}
for(const [type,catalog] of Object.entries(catalogs)){const dim=modelDimensions[type];for(const part of catalog){if(/^(wheel|suspension|brake|fender)[FR][LR]$/.test(part.key)){const axle=part.key.slice(-2,-1);part.position=[part.position[0],axle==='F'?dim.front:dim.rear];}if(part.key==='frontBumper')part.position=[0,dim.length/2];if(part.key.startsWith('lightRear'))part.position=[part.position[0],-dim.length/2];}}
export const partsFor=type=>catalogs[type]||[];
export const detailedComponentKeys=defs.filter(d=>!d.source).map(d=>d.key);
const clamp=v=>Math.max(0,Math.min(1,v||0));
export function partDamage(v,d){if(typeof d==='string')d=partByKey[d];if(!d)return 0;if(d.source?.startsWith('damage.'))return clamp(v.damage?.[d.source.slice(7)]);if(d.source?.startsWith('tyre.')){const t=v.tyres?.[d.source.slice(5)];return t?.puncture?1:clamp(t?.wear);}return clamp(v.components?.[d.key]);}
export function partMissing(v,key){const d=partByKey[key];return !!v.detached?.[key]||!!(d?.parent&&partMissing(v,d.parent));}
export function partState(v,d){const missing=partMissing(v,d.key),loss=partDamage(v,d),tyre=d.source?.startsWith('tyre.')?v.tyres?.[d.source.slice(5)]:null;const status=missing?'missing':tyre?.puncture?'puncture':loss>=.65?'critical':loss>=.3?'damaged':loss>=.08?'worn':'ok';return {loss,health:missing?0:Math.round((1-loss)*100),status,label:{missing:'탈락',puncture:'펑크',critical:'심각',damaged:'손상',worn:'경미',ok:'정상'}[status]};}
// Previously modeled damage channels retain their calibration; only new parts get local impacts.
const legacy=new Set(['mirrorLeft','mirrorRight','lightLeft','lightRight','suspensionFL','suspensionFR','suspensionRL','suspensionRR','brakeFL','brakeFR','brakeRL','brakeRR','gearbox']);
export function damageDetailedParts(v,amount,side,front){
 const previous=new Set(Object.keys(v.detached));const hitAxle=front?'F':'R',hitSide=side<0?'L':side>0?'R':null;
 for(const d of partsFor(v.type)){if(d.source||legacy.has(d.key))continue;let weight=0;
  if(/^[FR][LR]$/.test(d.zone))weight=d.zone[0]===hitAxle?hitSide?(d.zone[1]===hitSide?1.05:.06):.56:0;
  else if(d.zone==='front'||d.zone==='rear')weight=d.zone===(front?'front':'rear')?(hitSide?.5:1):.04;
  else if(d.zone==='left'||d.zone==='right')weight=hitSide?(d.zone===(hitSide==='L'?'left':'right')?.85:.02):.15;
  else weight=.16;
  if(d.group===cabin)weight*=.45;if(d.key.startsWith('radiator'))weight*=.85;
  v.components[d.key]=clamp((v.components[d.key]||0)+amount*weight);
  if(d.detach!=null&&v.components[d.key]>d.detach&&!partMissing(v,d.key))v.detached[d.key]=true;
 }
 // A whole assembly carries attached child pieces; don't spawn a duplicate flap inside its parent debris.
 for(const d of partsFor(v.type))if(d.parent&&v.detached[d.parent]&&!previous.has(d.key))delete v.detached[d.key];
}

