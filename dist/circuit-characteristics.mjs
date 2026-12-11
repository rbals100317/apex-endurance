// Reference-informed game profiles. Width transitions / local banking are estimates,
// not surveyed coordinates. Lengths and source limitations are documented in CIRCUITS.md.
import {circuitProfilesV8} from './circuits-v8.mjs';
export const characteristics={
 redbull:{baseWidth:12,turns:10,runoff:7,cornerRunoff:14,description:'산악 초원 · 긴 오르막 직선 · 급제동 · 약 65m 고저차',widths:[[0,12],[.2,13],[.4,12],[.7,13],[1,12]],banks:[[0,0],[1,0]]},
 spa:{baseWidth:14,turns:19,runoff:6,cornerRunoff:12,description:'아르덴 숲 · 오르막과 내리막 · 고속 코너 · 약 100m 고저차',widths:[[0,14],[.12,13],[.3,14],[.6,13],[1,14]],banks:[[0,0],[1,0]]},
 yas:{baseWidth:14,turns:16,runoff:6,cornerRunoff:14,description:'긴 직선 · 강한 제동 · 넓은 헤어핀 · T3 봉우리 / 폭 12–18 m',widths:[[0,15],[.09,14],[.19,14],[.26,18],[.29,14],[.49,13],[.56,16],[.65,14],[.82,12],[.94,14],[1,15]],banks:[[0,0],[.48,0],[.52,3],[.56,0],[1,0]]},
 monza:{baseWidth:12,turns:11,runoff:5,cornerRunoff:12,description:'고속 직선 · 좁은 시케인 · 레스모–아스카리 내리막 / 폭 10–12 m',widths:[[0,12],[.15,12],[.18,10],[.22,12],[.38,10.5],[.52,10],[.65,12],[.72,10.5],[.78,12],[1,12]],banks:[[0,0],[.82,0],[.9,2],[.96,0],[1,0]]},
 nordschleife:{baseWidth:10,turns:73,runoff:2.5,cornerRunoff:4,description:'약 300 m 고저차 · 좁은 숲길 · 연속 블라인드 코너 · 카루셀 경사 / 폭 8–11 m',widths:[[0,11],[.09,9],[.2,8.5],[.32,9],[.4,8],[.55,9],[.65,8.5],[.78,9],[.87,10],[1,11]],banks:[[0,0],[.57,0],[.585,12],[.60,0],[.8,0],[.81,7],[.82,0],[1,0]]},
 singapore:{baseWidth:12,turns:19,runoff:1.4,cornerRunoff:2,description:'시가지 방벽 · 연속 저속 코너 · 교량의 완만한 고저차 · 야간 레이스 / 폭 10–15 m',widths:[[0,15],[.1,12],[.22,12],[.35,11],[.45,10],[.55,10],[.62,12],[.75,13],[.88,12],[1,15]],banks:[[0,0],[1,0]]},
 silverstone:{baseWidth:15,turns:18,runoff:7,cornerRunoff:16,description:'고속 코너 연결 · 매곳츠–베케츠 S자 · 항거 스트레이트 · 완만한 구릉 / 폭 12–17 m',widths:[[0,15],[.12,15],[.18,12],[.28,13],[.38,16],[.5,17],[.62,14],[.72,14],[.83,16],[.92,13],[1,15]],banks:[[0,0],[.46,0],[.52,1.5],[.57,0],[1,0]]}
};
Object.assign(characteristics,circuitProfilesV8);
export function profileValue(knots,t){for(let i=1;i<knots.length;i++)if(t<=knots[i][0]){const a=knots[i-1],b=knots[i],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),f=u*u*(3-2*u);return a[1]+(b[1]-a[1])*f;}return knots.at(-1)[1];}

