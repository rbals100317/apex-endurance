import fs from 'node:fs';
const edit=(p,fn)=>fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')));
edit('dist/endurance-sim.mjs',s=>s.replace('this.startHour=Number(options.startHour)||15','this.startHour=Number.isFinite(Number(options.startHour))?Number(options.startHour):15'));
// Avoid carrying original studio records into a different racing discipline.
edit('dist/race-storage.mjs',s=>s.replaceAll('apex.records','apex.endurance.records'));
edit('dist/endurance-hud.mjs',s=>s.replace("$('endPilot').onclick=()=>{if(current.sim&&!current.paused)","$('endPilot').onclick=()=>{if(current.sim&&!current.paused&&!current.finished)").replace("const boost=value=>{if(current?.sim)current.sim.boost=value;}","const boost=value=>{if(current?.sim)current.sim.boost=value&&!current.paused&&!current.finished;}"));
// Boost and driver handover stop on backgrounding and pause.
edit('dist/world.mjs',s=>s.replace("this.paused=p;if(p)this.radio", "this.paused=p;if(this.sim)this.sim.boost=false;if(p)this.radio"));
// Replace the old help copy with endurance-specific driving and strategy instructions.
edit('dist/index.html',s=>s.replace(/<h2>첫 랩까지, 세 단계\.<\/h2>[\s\S]*?(<button id="helpDone")/,`<h2>끝까지 달리기 위한 준비.</h2><p><b>기본 조작</b><br>W 가속 · S / Space 제동 · A / D 조향 · C 추적 / 콕핏 / 상공 시점 · V AI 주행 교대 · Esc 일시정지. 방향키는 카메라 둘러보기입니다.</p><p><b>내구 레이스</b><br>제한 시간이 끝나면 선두가 결승선을 통과하며 체커가 발동합니다. 이후 결승선을 통과하면 완주합니다. 클래스 순위는 같은 클래스끼리 비교하며 전체 순위도 표시됩니다. 이벤트 시간은 낮과 밤의 시간 배율이고, 플레이 시간은 실제 필요한 시간입니다.</p><p><b>피트 전략</b><br>상단 피트 전략에서 주유 목표와 다음 타이어, 드라이버 교대를 고르세요. P로 요청하고 파란 피트 진입로에 들어가면 자동으로 정차·정비·복귀합니다. AI에게 주행을 맡기면 필요할 때 스스로 진입합니다. 주유는 목표량까지이며, 교대하면 피로가 초기화됩니다.</p><p><b>하이브리드 Evo</b><br>Porsche 919 Hybrid Evo는 E를 누르는 동안 부스트를 사용합니다. 에너지가 소모되며 제동과 주행 중 회수됩니다. 부스트는 연료와 타이어를 더 빨리 소모합니다. 고속 진입 전 충분히 감속하세요.</p><p><b>회복과 날씨</b><br>R은 트랙 복귀, T는 견인과 정비입니다. 연료가 떨어지면 T로 복구하세요. 견인과 피트 정차는 레이스 시간을 소모합니다. 마른 노면에는 슬릭, 약한 비에는 인터, 폭우에는 웨트를 선택하세요. Q는 팀 라디오입니다.</p><p>실차에서 영감을 받은 팬 게임입니다. 차량 성능·연료·마모·서킷 형상은 게임용으로 단순화했습니다. CLR의 실제 비행 사고는 강제 연출하지 않습니다.</p>$1`));
console.log('Final fixes applied.');
