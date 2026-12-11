// Arcade KERS deployment reserve (0..100%), separate from the 40 kWh pack.
// Corner recovery is a requested game bonus, not a physical energy claim.
export const attackConfig=Object.freeze({drainPerSecond:1,minCharge:1,brakeRecovery:6,cornerRecovery:3,maxRecovery:8,speed:1.10,acceleration:1.23,grip:1.12,brake:1.08});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function attackState(v){if(v.type!=='aether')return null;return v.attack??={active:false,charge:100,recoveryRate:0,netRate:0,recovered:0,deployed:0,reason:'READY',uses:0};}
export function endAttack(v,reason='RELEASED'){const a=attackState(v);if(!a?.active)return;a.active=false;a.reason=reason;}
export function requestAttack(v,{blocked=false}={}){
 const a=attackState(v);if(!a)return {ok:false,text:'AETHER 전용 어택 모드입니다.'};
 if(a.active){endAttack(v);return {ok:true,text:'어택 해제 · KERS 잔량 유지'};}
 if(blocked||v.retired||v.finished||v.overturned||v.grounded===false||v.pitState!=='track')return {ok:false,text:'트랙 정상 주행 중에만 어택을 켤 수 있습니다.'};
 if(a.charge<attackConfig.minCharge)return {ok:false,text:'KERS 1% 이상 필요 · 제동하거나 큰 코너를 돌아 충전하세요.'};
 const c=v.components||{};if((c.battery||0)>.65||(v.damage?.engine||0)>.7)return {ok:false,text:'배터리·엔진을 정비한 뒤 어택을 사용할 수 있습니다.'};
 a.active=true;a.reason='ATTACK';a.uses++;return {ok:true,text:'AETHER ATTACK · KERS 초당 1% 사용 · E 해제'};
}
export function tickAttack(v,dt){
 const a=attackState(v);if(!a||!Number.isFinite(dt)||dt<=0)return;
 const c=v.components||{},health=(1-clamp(c.battery||0))*(1-['FL','FR','RL','RR'].reduce((sum,k)=>sum+clamp(c['motor'+k]||0),0)/4),normal=!v.retired&&!v.finished&&!v.overturned&&v.grounded!==false&&v.pitState==='track';
 if(a.active&&(!normal||v.attackBlocked))endAttack(v,'SUSPENDED');
 const speed=Math.abs(v.speed||0),rolling=clamp((speed-2)/28),brake=normal?clamp(v.brakeInput||0)*rolling*attackConfig.brakeRecovery:0;
 // Require actual yaw at road speed. Standing steering, flight and spins
 // cannot farm corner recovery; stronger corner load gives more reserve.
 const corner=normal&&!v.spinActive&&!v.spinRejoin&&!v.offroad&&speed>12?clamp((Math.abs(v.yawRate||0)*speed-3.2)/9)*attackConfig.cornerRecovery:0;
 const recovery=Math.min(attackConfig.maxRecovery,(brake+corner)*health),drain=a.active?attackConfig.drainPerSecond:0,old=a.charge;
 a.charge=clamp(old+(recovery-drain)*dt,0,100);a.recoveryRate=recovery;a.netRate=(a.charge-old)/dt;a.deployed+=Math.min(old,drain*dt);a.recovered+=Math.max(0,a.charge-old+Math.min(old,drain*dt));
 if(a.active&&a.charge<=1e-8){a.charge=0;endAttack(v,'EMPTY');}
}
export function attackFactors(v){return v.type==='aether'&&v.attack?.active?attackConfig:{speed:1,acceleration:1,grip:1,brake:1};}
export function attackCaption(v){const a=attackState(v);if(!a)return '';const charge=a.charge.toFixed(1)+'%';return a.active?'ATTACK · '+charge:a.charge<attackConfig.minCharge?'KERS EMPTY · '+charge:a.netRate>.05?'KERS CHARGING · '+charge:'KERS READY · '+charge;}
export function attackTelemetry(v){const a=attackState(v);if(!a)return null;return {caption:attackCaption(v),fraction:a.charge/100,detail:a.netRate>.05?'충전 +'+a.netRate.toFixed(1)+'%/s':a.active?'사용 −1%/s':'E · KERS 어택',active:a.active,charging:a.netRate>.05};}

