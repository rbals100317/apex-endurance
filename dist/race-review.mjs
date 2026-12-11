import {lapReasonLabels} from './race-timing.mjs';
const stamp=t=>Number.isFinite(t)?Math.floor(t/60)+':'+(t%60).toFixed(3).padStart(6,'0'):'—';
export function renderRaceReview(sim,root){if(!root)return;root.replaceChildren();const laps=sim.journal?.laps||[],record=sim.personalRecords;
 const heading=document.createElement('p');heading.className='review-record';heading.textContent=(record?.best?'개인 최고 '+stamp(record.best.duration):'개인 최고 · 클린랩 대기')+(record&&!record.available?' · 저장 불가, 이번 세션만 유지':' · 이 브라우저에 저장');root.append(heading);
 if(!laps.length){const empty=document.createElement('p');empty.textContent='완료한 랩이 없어요.';root.append(empty);return;}
 const table=document.createElement('table'),caption=document.createElement('caption');caption.textContent='랩 기록 · 클린랩만 개인 최고에 반영';table.append(caption);const head=document.createElement('thead'),headRow=document.createElement('tr');for(const label of ['LAP','TIME','상태']){const th=document.createElement('th');th.textContent=label;headRow.append(th);}head.append(headRow);table.append(head);const body=document.createElement('tbody');
 for(const lap of laps){const row=document.createElement('tr');for(const value of [lap.lap,stamp(lap.duration),lap.valid?'CLEAN':lap.reasons.map(r=>lapReasonLabels[r]||r).join(' · ')]){const td=document.createElement('td');td.textContent=String(value);row.append(td);}body.append(row);}table.append(body);root.append(table);
}

