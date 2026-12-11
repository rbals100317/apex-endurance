import {engineerVoice,engineerSpeech} from './radio-voice.mjs';
import {attackCaption} from './aether-attack.mjs';
import {gapLabel} from './race-timing.mjs';
import {strategyText} from './pit-strategy.mjs';
import {partsFor,partByKey,partGroups,partState} from './vehicle-parts.mjs';
import {condition,reportableImpact} from './damage.mjs';
import {tyreSummary,compounds,recommendedCompound,wheelKeys,weatherNames} from './conditions.mjs';
const $=id=>document.getElementById(id);
const flagCalls={green:['그린 플래그. 정상 페이스로 복귀해.','Green flag. Resume racing.'],yellow:['황색기. 해당 섹터에서 감속하고 추월하지 마.','Yellow flag. Slow down in the affected sector. No overtaking.'],vsc:['가상 세이프티카. 전체 구간 감속, 추월 금지.','Virtual safety car. Slow down. No overtaking.'],sc:['세이프티카 투입. 대열을 유지하고 추월하지 마.','Safety car deployed. Hold position. No overtaking.'],red:['레드 플래그. 레이스가 중단됐어. 정지 상태를 유지해.','Red flag. Race suspended. Remain stopped.']};
export class RadioLogic{
 constructor(){this.queue=[];this.cooldowns=new Map();this.previous=null;this.clock=0;}
 say(key,text,en,priority=0,cooldown=20){if((this.cooldowns.get(key)??-Infinity)>this.clock)return false;this.cooldowns.set(key,this.clock+cooldown);this.queue=this.queue.filter(m=>m.key!==key);this.queue.push({key,text,en,priority,expires:this.clock+18});this.queue.sort((a,b)=>b.priority-a.priority);this.queue=this.queue.slice(0,4);return true;}
 next(){this.queue=this.queue.filter(m=>m.expires>=this.clock);return this.queue.shift();}
 status(sim,v){const t=tyreSummary(v),rank=sim.ranking().indexOf(v)+1;this.say('status',v.retired?'주행 불가. 엔진 정지, 차량 회수를 기다려.':`${rank}위, ${Math.min(v.lap+1,sim.options.laps)}랩. 차량 ${condition(v)}퍼센트. ${compounds[t.compound].label}, 타이어 수명 ${Math.round((1-t.wear)*100)}퍼센트.`,v.retired?'Car retired. Engine off. Wait for recovery.':`Position ${rank}. Lap ${Math.min(v.lap+1,sim.options.laps)}. Car condition ${condition(v)} percent. Tyre life ${Math.round((1-t.wear)*100)} percent.`,1,4);}
 observe(sim,v){const t=tyreSummary(v),c=sim.control||sim.direction,s={id:v.id,lap:v.lap,pit:v.pitState,request:v.repairRequested,compound:v.nextCompound,wet:sim.weather.wetness>.22,flag:c?.flag||'green',sector:c?.sector,review:c?.awaiting?.id,penalty:v.penaltySeconds||0,warnings:v.warnings||0,dsq:!!v.disqualified,retired:!!v.retired};
  const prev=this.previous;this.previous=s;if(!prev||prev.id!==s.id){this.queue=[];this.cooldowns.clear();this.say('connected',`${v.name} 채널 연결. 라디오 체크, 준비됐어. Q 키로 상태를 요청해.`,`${v.name}. Radio check. Ready when you are.`,0,60);return;}
  if(s.retired&&!prev.retired)this.say('retired','차량 컨디션이 한계 이하야. 엔진 정지. 회수를 기다려.','Terminal damage. Engine off. Wait for recovery.',3,120);
  if(s.flag!==prev.flag||s.flag==='yellow'&&s.sector!==prev.sector){const call=flagCalls[s.flag];this.say('flag',...call,s.flag==='red'?3:2,0);}
  if(s.review&&s.review!==prev.review)this.say('review','사고 리플레이 확인 중. 관제 판정을 기다리고 있어.','Incident under review. Waiting for race control.',2,8);
  if(s.penalty>prev.penalty)this.say('penalty',`${s.penalty-prev.penalty}초 페널티가 부과됐어.`,`Time penalty, ${s.penalty-prev.penalty} seconds.`,2,2);
  if(s.warnings>prev.warnings)this.say('warning','관제에서 경고가 나왔어. 주의해서 달려.','Race control warning. Keep it clean.',2,2);
  if(s.dsq&&!prev.dsq)this.say('dsq','실격 판정이야. 레이스를 종료해.','Disqualified. Your race is over.',3,120);
  if(s.retired||s.dsq)return;
  if(s.request!==prev.request)this.say('pit-request',s.request?'박스, 박스. 피트 준비됐어. 파란 진입로로 들어와.':'피트 요청 취소. 트랙에 머물러.',s.request?'Box, box. Pit crew ready.':'Stay out. Pit request cancelled.',1,0);
  if(s.compound!==prev.compound)this.say('compound',`다음 세트는 ${compounds[s.compound]?.label||s.compound}. 확인했어.`,`Next tyre set confirmed.`,1,1);
  if(s.pit!==prev.pit){const calls={lane:['피트레인 속도 제한 100. 정비 박스까지 이동해.','Pit lane speed limit, one hundred.'],service:['정차 확인. 타이어 교체와 손상 수리 중이야.','Car stopped. Tyres and repairs in progress.'],track:['피트 작업 완료. 합류 차량을 확인해.','Service complete. Watch for traffic on exit.']};if(calls[s.pit]&&(s.pit!=='track'||['lane','service'].includes(prev.pit)))this.say('pit-'+s.pit,...calls[s.pit],1,4);}
  if(s.lap>prev.lap&&s.lap<sim.options.laps){const last=s.lap===sim.options.laps-1;this.say('lap',last?'파이널 랩. 마지막 한 바퀴야.':`${s.lap}랩 완료. 현재 ${sim.ranking().indexOf(v)+1}위.`,last?'Final lap. Bring it home.':`Lap complete. Position ${sim.ranking().indexOf(v)+1}.`,last?1:0,10);}
  if(s.wet!==prev.wet)this.say('weather',s.wet?'노면이 젖고 있어. 접지에 주의해.':'노면이 마르고 있어. 슬릭 전환을 검토해.',s.wet?'Track is getting wet. Watch the grip.':'Track is drying. Consider slicks.',1,30);
  if(['service','tow'].includes(s.pit)){this.queue=this.queue.filter(m=>!['puncture','tyres','wet-tyres'].includes(m.key));return;}
  if(t.puncture)this.say('puncture','펑크 감지. 속도를 줄이고 피트로 들어와.','Puncture. Slow down and box.',3,90);
  else if(t.wear>.72)this.say('tyres','타이어 마모가 높아. 피트 교체를 준비하자.','High tyre wear. Prepare to box.',1,100);
  if(s.wet&&recommendedCompound(sim.weather)!==t.compound&&!['inter','wet'].includes(t.compound))this.say('wet-tyres','슬릭으로 달리기 어려운 노면이야. 인터 또는 웨트를 준비하자.','Low grip on slicks. Consider intermediate or wet tyres.',1,100);
 }
 event(e,sim,v){if(!reportableImpact(e))return;if(e.vehicle===v.id)this.say('damage','충돌 확인. 차 상태를 확인하고 필요하면 피트로 들어와.','Contact confirmed. Check the car. Box if needed.',2,12);else{const other=sim.vehicles[e.vehicle],ahead=other?((other.s-v.s+sim.track.length)%sim.track.length):Infinity;if(ahead<170)this.say('ahead','전방 사고. 잔해를 피하고 감속해.','Incident ahead. Slow down. Watch for debris.',2,15);}}
}
const time=t=>Number.isFinite(t)?`${Math.floor(t/60)}분 ${(t%60).toFixed(2)}초`:'아직 없음';
export const radioTopics=['레이스·차량 요약','손상·선택 부품','네 바퀴 타이어','날씨·노면','피트·타이어 전략','랩·기록·순위','동력·관제','부품 계통별 진단','피트 정비 설정'];
export function radioAnswer(sim,v,topic,selected=null){
 const tyres=tyreSummary(v),rank=sim.ranking().indexOf(v)+1,definitions=partsFor(v.type),states=definitions.map(d=>({d,s:partState(v,d)}));
 const status=({d,s})=>`${d.name}: ${s.label}, ${s.health}%`;
 let text='',en='';
 if(topic==='1'){text=`${v.name}, ${rank}위. ${v.lap}랩 완료, 현재 ${Math.min(v.lap+1,sim.options.laps)} / ${sim.options.laps}랩. 차량 ${condition(v)}%. ${v.retired?'DNF. 주행 불가. ':''}${compounds[tyres.compound].label}, 최소 타이어 수명 ${Math.round((1-tyres.wear)*100)}%.`;en=`Position ${rank}. ${v.lap} laps completed. Car ${condition(v)} percent. Tyre life ${Math.round((1-tyres.wear)*100)} percent.`;}
 if(topic==='2'){
  const d=definitions.find(d=>d.key===selected),chosen=d?{d,s:partState(v,d)}:null;
  const faults=states.filter(({s})=>s.status!=='ok').sort((a,b)=>(b.s.status==='missing')-(a.s.status==='missing')||b.s.loss-a.s.loss);
  text=(chosen?`선택 부품 · ${status(chosen)}. ${d.impact}. ${v.retired?'DNF: 정비 불가.':d.source?.startsWith('tyre.')?'타이어 교체로 복구.':'부품 포함 피트 정비로 복구.'}\n`:'')+(faults.length?`손상 ${faults.length}개.\n`+faults.slice(0,6).map(status).join('\n')+(faults.length>6?'\n나머지는 Q → 8 계통별 진단에서 확인해.':''):'전체 부품 정상.');
  if(v.mechanicalFault)text='부품 불량 · '+v.mechanicalFault.name+'. 부품 포함 피트 정비 필요.\n'+text;
  en=faults.length?`${faults.length} parts affected. Car condition ${condition(v)} percent. Detailed readings are on the radio display.`:'All parts are healthy.';
 }
 if(topic==='3'){text=wheelKeys.map(k=>{const t=v.tyres[k];return `${{FL:'좌전',FR:'우전',RL:'좌후',RR:'우후'}[k]} · ${compounds[t.compound].label} · ${t.puncture?'펑크':Math.round((1-t.wear)*100)+'% 수명'} · ${Math.round(t.temp)}°C · ${t.pressure.toFixed(2)} bar${(t.flatspot||0)>.001?' · 플랫스폿 '+(t.flatspot*100).toFixed(1)+'%':''}${(v.wheelLock?.[k]||0)>.15?' · 휠락':''}`;}).join('\n');en=`Tyre life ${Math.round((1-tyres.wear)*100)} percent. ${tyres.puncture?'Puncture detected. Box.':'Four wheel temperatures and pressures are on the radio display.'}`;}
 if(topic==='4'){const w=sim.weather;text=`${w.night?'심야 · ':''}${weatherNames[w.kind]}. 비 강도 ${Math.round(w.rain*100)}%, 노면 젖음 ${Math.round(w.wetness*100)}%.\n기온 ${Math.round(w.airTemp)}°C / 노면 ${Math.round(w.trackTemp)}°C.\n추천 타이어 ${compounds[recommendedCompound(w)].label}.`;en=`Track wetness ${Math.round(w.wetness*100)} percent. Track temperature ${Math.round(w.trackTemp)} degrees. Recommended tyre ${recommendedCompound(w)}.`;}
 if(topic==='5'){text=`${v.retired?'DNF · 정비 불가':v.pitVisit?`자동 피트 ${v.pitVisit.phase} · ${v.pitVisit.elapsed.toFixed(1)} / ${v.pitVisit.total.toFixed(1)}초`:v.pitState==='tow'?`견인 대기 ${Math.ceil(v.towTimer||0)}초`:v.repairRequested?'피트 예약됨. 파란 진입로로 들어와.':'트랙 주행 중 · 피트 미예약'}.\n작업: ${{auto:'손상에 맞춰 자동',tyres:'타이어만',repair:'타이어 + 부품'}[v.pitWork]}. 다음 세트 ${compounds[v.nextCompound]?.label}.\n타이어만 총 17초, 부품 포함 총 22–30초. ${v.lastPitDuration?'직전 방문 '+v.lastPitDuration.toFixed(1)+'초.':''}\nQ → 9로 정비 설정.`;en=v.retired?'Car retired. Repairs unavailable.':`Pit ${v.repairRequested?'requested':'not requested'}. Next tyres ${v.nextCompound}. Tyre service total seventeen seconds. Parts service twenty two to thirty seconds.`;}
 if(topic==='5'&&sim.strategy)text+='\n'+strategyText(sim.strategy.advice(v));
 if(topic==='6'){text=`${rank} / ${sim.vehicles.length}위 · 완료 ${v.lap} / ${sim.options.laps}랩.\n현재 랩 ${time(sim.time-v.lapStart)}.\n직전 ${time(v.lastLap)}. 최고 ${time(v.best)}.\n스플릿 ${v.delta==null?'없음':(v.delta>=0?'+':'')+v.delta.toFixed(3)+'초'}. 벌점 ${v.penaltySeconds||0}초.`;en=`Position ${rank}. ${v.lap} laps completed. Penalty ${v.penaltySeconds||0} seconds. Lap times are on the display.`;}
 if(topic==='6'){const order=sim.ranking(),at=order.indexOf(v),ahead=order[at-1],behind=order[at+1];text+='\n앞차 '+(ahead?gapLabel(sim.timing?.gap(ahead,v)):'없음')+' / 뒤차 '+(behind?gapLabel(sim.timing?.gap(v,behind)):'없음')+'.';if(sim.personalRecords?.best)text+='\n저장된 개인 최고 '+time(sim.personalRecords.best.duration)+'.';}
 if(topic==='7'){text=`${v.spec?.setupLabel||'밸런스'} 세팅 · ${v.overturned?'전복':v.grounded===false?'공중 '+(v.airHeight||0).toFixed(1)+'m':'접지'}.\n${v.gear??'N'}단 · ${Math.round(v.rpm||0)} RPM · ${Math.round(Math.abs(v.speed)*3.6)} km/h.\n${flagCalls[(sim.control||sim.direction)?.flag||'green'][0]} 벌점 ${v.penaltySeconds||0}초 / 경고 ${v.warnings||0}회. ${v.disqualified?'실격.':''}\n${states.filter(({d})=>d.group==='동력·냉각').map(status).join('\n')}`;if(sim.control){text+='\n최근 관제: '+sim.control.log.slice(-3).map(e=>e.text).join(' / ');}en=`${Math.round(Math.abs(v.speed)*3.6)} kilometres per hour. ${flagCalls[(sim.control||sim.direction)?.flag||'green'][1]} Penalty ${v.penaltySeconds||0} seconds.`;}
 if(topic==='7'&&v.type==='aether'){const a=v.aether;text=attackCaption(v)+' · E 전환\n'+(a?`일반 배터리 ${(a.soc*100).toFixed(1)}% · ${a.energyKWh.toFixed(2)} kWh\n출력 ${Math.round(a.outputPS)} PS · 모터 ${Math.round(a.motorKW)} kW\nFL/FR/RL/RR ${['FL','FR','RL','RR'].map(k=>Math.round(a.wheelMotorKW[k])).join('/')} kW\n회생 ${Math.round(a.regenKW)} kW · ${a.recoveredKWh.toFixed(3)} kWh\n`:'')+text;}
 if(topic.startsWith('group:')){const group=partGroups[Number(topic.slice(6))];text=group+' 진단\n'+states.filter(({d})=>d.group===group).map(status).join('\n');en=`Component diagnostics. Detailed part readings are on the radio display.`;}
 let speech='';
 if(topic==='1')speech=`현재 ${rank}위, ${Math.min(v.lap+1,sim.options.laps)}랩이야. 차량 컨디션 ${condition(v)}퍼센트. 타이어 수명은 ${Math.round((1-tyres.wear)*100)}퍼센트 남았어.`;
 if(topic==='2'){const faults=states.filter(({s})=>s.status!=='ok');speech=faults.length?`손상된 부품 ${faults.length}개 확인. ${faults.slice(0,2).map(({d,s})=>d.name+' '+s.health+'퍼센트').join('. ')}. 필요하면 피트로 들어와.`:'전체 부품 정상. 그대로 달려도 좋아.';}
 if(topic==='3')speech=`타이어 수명은 최소 ${Math.round((1-tyres.wear)*100)}퍼센트. ${tyres.puncture?'펑크가 있어. 속도를 줄이고 박스로 들어와.':`앞 타이어 ${Math.round((v.tyres.FL.temp+v.tyres.FR.temp)/2)}도, 뒤 타이어 ${Math.round((v.tyres.RL.temp+v.tyres.RR.temp)/2)}도야.`}`;
 if(topic==='4')speech=`현재 ${weatherNames[sim.weather.kind]}. 노면 젖음 ${Math.round(sim.weather.wetness*100)}퍼센트. ${compounds[recommendedCompound(sim.weather)].label} 타이어를 추천해.`;
 if(topic==='5')speech=v.retired?'리타이어 상태야. 차량 회수를 기다려.':`피트 ${v.repairRequested?'준비됐어. 박스, 박스.':'예약은 아직 없어.'} 다음 세트는 ${compounds[v.nextCompound]?.label}. ${sim.strategy?.advice(v)?.reason||''}`;
 if(topic==='6')speech=`현재 ${rank}위. ${v.best<Infinity?'베스트 랩은 '+time(v.best)+'. ':''}${v.penaltySeconds?'페널티 '+v.penaltySeconds+'초가 있어.':'페널티는 없어.'}`;
 if(topic==='7')speech=v.type==='aether'?`커스 ${Math.round(v.attack?.charge??100)}퍼센트. 어택 ${v.attack?.active?'사용 중이야.':(v.attack?.charge??100)<1?'충전이 필요해.':'준비됐어.'} 현재 출력 ${Math.round(v.aether?.outputPS||0)}마력. ${flagCalls[(sim.control||sim.direction)?.flag||'green'][0]}`:`엔진 컨디션 ${Math.round((1-(v.damage.engine||0))*100)}퍼센트. ${flagCalls[(sim.control||sim.direction)?.flag||'green'][0]}`;
 if(topic.startsWith('group:')){const group=partGroups[Number(topic.slice(6))],faults=states.filter(({d,s})=>d.group===group&&s.status!=='ok');speech=group+'. '+(faults.length?faults.map(({d,s})=>d.name+' '+s.health+'퍼센트').slice(0,3).join('. ')+'.':'전체 정상.');}
 return {key:'request-'+topic,text,en,speech,priority:1};
}
export class TeamRadio{
 constructor(world){this.world=world;this.voice=true;this.logic=new RadioLogic();this.active=null;this.menu=null;this.remaining=0;this.speaking=false;this.session=0;
  $('radioVoice').onclick=()=>{this.voice=!this.voice;if(!this.voice)this.cancelSpeech();this.updateButton();};$('radioRequest').onclick=()=>this.request();if($('radioOpen'))$('radioOpen').onclick=()=>this.request();this.updateButton();
 }
 updateButton(){const available=typeof globalThis.SpeechSynthesisUtterance==='function'&&!!globalThis.speechSynthesis;$('radioVoice').textContent=!available?'자막 모드':this.voice?'음성 ON':'음성 OFF';$('radioVoice').setAttribute('aria-pressed',String(this.voice&&available));}
 reset(){this.stop();this.logic=new RadioLogic();}
 stop(){this.cancelSpeech();this.active=null;this.menu=null;this.logic.queue=[];this.remaining=0;$('teamRadio').classList.add('hidden');$('radioMenu')?.replaceChildren();}
 cancelSpeech(){this.session++;globalThis.speechSynthesis?.cancel();this.speaking=false;this.world.engineAudio?.radioCarrier(false);}
 focus(){return this.world.sim?.player;}
 available(){const w=this.world;return w.mode==='race'&&!w.paused&&!w.finished&&!!this.focus();}
 request(){if(!this.available())return;if(this.active||this.menu){this.stop();return;}this.showMenu('main');}
 showMenu(kind){if(!this.available())return;this.cancelSpeech();this.active=null;this.menu=kind;this.remaining=20;this.focusId=this.focus().id;$('teamRadio').classList.remove('hidden');$('teamRadio').classList.remove('urgent');$('radioDriver').textContent='ENGINEER · '+this.focus().name;
  const options=kind==='main'?radioTopics:kind==='parts'?partGroups:['자동 정비 예약','타이어만 예약 · 17초','부품 포함 예약 · 30초 이내','다음 타이어 변경','피트 예약 취소'];
  $('radioText').textContent=kind==='main'?'엔지니어 연결. 숫자로 요청해.':kind==='parts'?'진단할 부품 계통을 골라.':'정비 작업을 선택해. 진입 후에는 변경할 수 없어.';this.buttons(options);
 }
 buttons(options=[]){const root=$('radioMenu');if(!root)return;root.replaceChildren();options.forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=`${i+1}  ${label}`;b.onclick=()=>this.choose(String(i+1));root.append(b);});if(this.menu!=='main'){const b=document.createElement('button');b.type='button';b.textContent='0  무전 메뉴';b.onclick=()=>this.showMenu('main');root.append(b);}}
 key(code){if(!this.menu&&!this.active)return false;if(code==='Escape'){this.stop();return true;}const match=/^(?:Digit|Numpad)([0-9])$/.exec(code);if(!match)return false;this.choose(match[1]);return true;}
 choose(value){if(!this.available()||(!this.menu&&!this.active))return false;const v=this.focus();if(v.id!==this.focusId){this.stop();return false;}if(value==='0'){this.showMenu('main');return true;}let topic=value;
  if(this.menu==='main'){if(!/^[1-9]$/.test(value))return false;if(value==='8'){this.showMenu('parts');return true;}if(value==='9'){this.showMenu('pit');return true;}}
  else if(this.menu==='parts'){if(!/^[1-5]$/.test(value))return false;topic='group:'+(Number(value)-1);}
  else if(this.menu==='pit'){return this.pitCommand(value);}else return false;
  this.menu=null;this.play(radioAnswer(this.world.sim,v,topic,this.world.inspector?.selected));return true;
 }
 pitCommand(value){if(!/^[1-5]$/.test(value))return false;const w=this.world,s=w.sim,v=this.focus();let text;
  if(v.retired||v.pitVisit||['service','tow'].includes(v.pitState)||w.countdown>0)text='지금은 피트 설정을 변경할 수 없어.';
  else if(value==='4'){const list=Object.keys(compounds),next=list[(list.indexOf(v.nextCompound)+1)%list.length];s.setPitCompound(next);text=`다음 세트 ${compounds[next].label}. 확인했어. 타이어 변경만 적용, 예약은 1·2·3번으로 해.`;}
  else if(value==='5'){if(v.repairRequested)s.requestPit();text='피트 예약 취소. 트랙에 머물러.';}
  else {const work={1:'auto',2:'tyres',3:'repair'}[value];s.setPitWork(work);if(!v.repairRequested)s.requestPit();text=`${{auto:'자동 정비',tyres:'타이어만 교체',repair:'타이어와 부품 정비'}[work]} 예약. 파란 진입로로 들어와.`;}
  this.menu=null;this.play({key:'pit-command',text,en:'Pit request processed. Please check the radio display for confirmation.',priority:1});return true;
 }
 play(m){this.cancelSpeech();this.menu=null;$('teamRadio').classList.remove('hidden');this.active=m;this.remaining=clampDuration(m.text);$('radioText').textContent=m.text;this.buttons();$('teamRadio').classList.toggle('urgent',m.priority>=2);
  const w=this.world;if(!this.voice||!w.sound)return;w.engineAudio?.radioBeep();const synth=globalThis.speechSynthesis;if(!synth||typeof globalThis.SpeechSynthesisUtterance!=='function')return;
  const voice=engineerVoice(synth.getVoices()),korean=!voice||/^ko/i.test(voice.lang),utterance=new SpeechSynthesisUtterance(engineerSpeech(m,korean)),session=this.session;utterance.voice=voice||null;utterance.lang=voice?.lang||'ko-KR';utterance.rate=korean?1.0:1.03;utterance.pitch=.96;utterance.volume=1;
  this.speaking=true;w.engineAudio?.radioCarrier(true);const done=()=>{if(session===this.session){this.speaking=false;w.engineAudio?.radioCarrier(false);if(w.sound&&this.voice)w.engineAudio?.radioBeep('end');}};utterance.onend=done;utterance.onerror=()=>{if(session===this.session){this.speaking=false;w.engineAudio?.radioCarrier(false);}};try{synth.speak(utterance);}catch{utterance.onerror();}

 }
 tick(dt){if(!this.active&&!this.menu)return;const w=this.world,v=this.focus();if(!v||v.id!==this.focusId||!this.available()){this.stop();return;}this.remaining=Math.max(0,this.remaining-dt);if(this.remaining===0){this.stop();return;}$('radioProgress').style.transform=`scaleX(${this.remaining/(this.menu?20:clampDuration(this.active.text))})`;}
 get duck(){return this.speaking;}
}
function clampDuration(text){return Math.min(32,Math.max(7,text.length*.12));}

