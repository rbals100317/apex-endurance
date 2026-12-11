import {referenceProfiles,referenceDimensions} from './reference-data.mjs';
import {vehicleDesigns} from './vehicle-designs.mjs';
import {additions,enduranceGrid} from './endurance-catalog.mjs';
// gt3 retains the existing Porsche-style model/save identity.
export const gt3Types=['gt3','gt3_lambo','gt3_bmw'];
export const isGT3=type=>gt3Types.includes(type);
export const gt3Models={
 gt3:{name:'Porsche 911 GT3 R',short:'PORSCHE 911',engine:'리어 엔진 · 플랫 6',body:'991.2 곡선 루프 · 원형 램프 · GT 리어 윙',top:1.44,roofW:.52,frontRoof:.16,rearRoof:-.71,glassBase:.87,engineZ:-1.75,color:0xdce1de},
 gt3_lambo:{name:'Lamborghini Huracán GT3 EVO2',short:'HURACÁN EVO2',engine:'미드십 · 자연흡기 V10',body:'낮은 쐐기형 차체 · Y 램프 · 루프 흡기',top:1.18,roofW:.48,frontRoof:.30,rearRoof:-.63,glassBase:.77,engineZ:-1.10,color:0x8fcf3f},
 gt3_bmw:{name:'BMW M4 GT3 EVO',short:'BMW M4 EVO',engine:'프런트 엔진 · 직렬 6 터보',body:'긴 보닛 · 키드니 그릴 · 넓은 리어 숄더',top:1.37,roofW:.55,frontRoof:-.06,rearRoof:-.92,glassBase:.91,engineZ:1.12,color:0xe2e6ed}
};

Object.assign(gt3Models,{
 gt3_ferrari:{name:'Ferrari 296 GT3',short:'FERRARI 296',engine:'미드십 · V6 트윈터보',body:'낮은 캐빈 · 깊은 측면 흡기 · 가로형 램프',top:1.18,roofW:.49,frontRoof:.22,rearRoof:-.68,glassBase:.78,engineZ:-1.08,color:0xc42b29},
 gt3_amg:{name:'Mercedes-AMG GT3',short:'AMG GT3',engine:'프런트 엔진 · 자연흡기 V8',body:'긴 보닛 · 세로 슬랫 그릴 · 뒤로 물러난 캐빈',top:1.25,roofW:.51,frontRoof:-.10,rearRoof:-.96,glassBase:.84,engineZ:1.11,color:0x929eaa},
 gt3_aston:{name:'Aston Martin Vantage GT3',short:'VANTAGE GT3',engine:'프런트 엔진 · V8 트윈터보',body:'넓은 입형 그릴 · 두툼한 숄더 · 낮은 루프',top:1.25,roofW:.53,frontRoof:.03,rearRoof:-.81,glassBase:.85,engineZ:1.05,color:0x287d68}
});
gt3Types.push('gt3_ferrari','gt3_amg','gt3_aston');
Object.assign(gt3Models,{
 gt3_mclaren:{name:'McLaren 720S GT3 Evo',short:'MCLAREN 720S',engine:'미드십 · V8 트윈터보',body:'공기 흡입구와 낮은 캐노피',top:1.22,roofW:.47,frontRoof:.29,rearRoof:-.65,glassBase:.77,engineZ:-1.08,color:0xe47921},
 gt3_audi:{name:'Audi R8 LMS GT3',short:'AUDI R8 LMS',engine:'미드십 · 자연흡기 V10',body:'와이드 보디와 측면 블레이드',top:1.23,roofW:.49,frontRoof:.23,rearRoof:-.65,glassBase:.8,engineZ:-1.08,color:0xc8d0d5},
 gt3_mustang:{name:'Ford Mustang GT3',short:'MUSTANG GT3',engine:'프런트 엔진 · V8',body:'긴 보닛과 근육질 펜더',top:1.36,roofW:.55,frontRoof:-.05,rearRoof:-.9,glassBase:.88,engineZ:1.08,color:0x284e83},
 custom_gt:{name:'APEX CUSTOM GT',short:'CUSTOM GT',engine:'선택형 레이스 파워트레인',body:'사용자 조립형 GT · 에어로와 색상 설정',top:1.27,roofW:.50,frontRoof:.12,rearRoof:-.72,glassBase:.83,engineZ:-1.05,color:0x298fa3}
});gt3Types.push('gt3_mclaren','gt3_audi','gt3_mustang','custom_gt');
export const prototypeModels={
 hypercar:{name:'APX LMH-01',short:'APX LMH-01',top:1.15,roofW:.42,frontRoof:.1,rearRoof:-.67,glassBase:.78,engineZ:-1.1,color:0x294963,engine:'미드십 · V6 하이브리드'},
 wec_ferrari:{name:'Ferrari 499P',short:'FERRARI 499P',top:1.13,roofW:.40,frontRoof:.15,rearRoof:-.68,glassBase:.74,engineZ:-1.1,color:0xc32525,engine:'미드십 · V6 트윈터보 하이브리드',body:'낮은 캐빈 · 아치형 전면 펜더 · 이중 테일 라인'},
 wec_toyota:{name:'Toyota GR010 HYBRID',short:'TOYOTA GR010',top:1.16,roofW:.42,frontRoof:.12,rearRoof:-.66,glassBase:.76,engineZ:-1.08,color:0xe7e9e5,engine:'미드십 · V6 트윈터보 하이브리드',body:'넓은 펜더 · 중앙 노즈 · 루프 흡기와 샤크핀'},
 wec_cadillac:{name:'Cadillac V-Series.R',short:'CADILLAC V.R',top:1.13,roofW:.38,frontRoof:.06,rearRoof:-.74,glassBase:.72,engineZ:-1.15,color:0xd9b443,engine:'미드십 · 자연흡기 V8 하이브리드',body:'수직 LED · 날카로운 노즈 · 넓은 리어 윙'}
};
Object.assign(prototypeModels,{
 wec_porsche:{name:'Porsche 963',short:'PORSCHE 963',top:1.15,roofW:.41,frontRoof:.12,rearRoof:-.68,glassBase:.76,engineZ:-1.1,color:0xd9dce0,engine:'V8 트윈터보 하이브리드',body:'낮은 헤드라이트와 와이드 펜더'},
 wec_bmw:{name:'BMW M Hybrid V8',short:'BMW M HYBRID',top:1.16,roofW:.42,frontRoof:.08,rearRoof:-.70,glassBase:.76,engineZ:-1.1,color:0xd6e0e7,engine:'V8 트윈터보 하이브리드',body:'전면 그릴과 대형 공력 터널'}
});
export const wecTypes=Object.keys(prototypeModels);
export const singleSeaterTypes=['formula','indycar','formula_e'];
export const isSingleSeater=type=>singleSeaterTypes.includes(type);
export const isPrototype=type=>wecTypes.includes(type);
export const isElectric=type=>type==='formula_e';
export const ultimateModels={aether:{name:'AETHER X-1 APEX',short:'AETHER X-1',top:1.15,roofW:.40,frontRoof:.32,rearRoof:-.65,glassBase:.66,engineZ:-1.26,color:0x11191d,engine:'7,993cc W16 쿼드터보 · 4모터 AWD',body:'검은 카본 · 금색 공력 블레이드 · 중앙 1인승 캐노피'}};
for(const [type,design] of Object.entries(vehicleDesigns)){const cfg=gt3Models[type]||prototypeModels[type];if(cfg){const [top,roofW,frontRoof,rearRoof]=design.roof;Object.assign(cfg,{top,roofW,frontRoof,rearRoof,glassBase:design.glass[0]});}}
export const bodyConfig=type=>gt3Models[type]||prototypeModels[type]||ultimateModels[type];
export const vehicleCategories=[{key:'ultimate',label:'AETHER',subtitle:'ULTIMATE · 2500 PS',types:['aether']},{key:'f1',label:'F1',subtitle:'FORMULA',types:['formula']},{key:'indycar',label:'INDYCAR',subtitle:'AEROSCREEN',types:['indycar']},{key:'formula_e',label:'FORMULA E',subtitle:'ELECTRIC',types:['formula_e']},{key:'wec',label:'WEC',subtitle:'HYPERCAR',types:wecTypes},{key:'gt3',label:'GT3',subtitle:'GRAND TOURING',types:gt3Types.filter(t=>t!=='custom_gt')},{key:'custom',label:'CUSTOM',subtitle:'BUILD YOUR GT',types:['custom_gt']}];
export const categoryFor=type=>vehicleCategories.find(c=>c.types.includes(type))?.key||'f1';
export const modelDimensions={
 aether:{front:1.42,rear:-1.63,length:5.2,width:1.05,radius:.36,height:1.15},
 formula:{front:1.75,rear:-1.85,length:5.62,width:.92,radius:.36,height:1.25},
 indycar:{front:1.45,rear:-1.58,length:5.10,width:.95,radius:.36,height:1.17},
 formula_e:{front:1.48,rear:-1.49,length:5.016,width:.85,radius:.36,height:1.16},
 hypercar:{front:1.55,rear:-1.55,length:5.05,width:1.02,radius:.36,height:1.25},
 wec_ferrari:{front:1.55,rear:-1.59,length:5.10,width:1.0,radius:.36,height:1.18},
 wec_toyota:{front:1.48,rear:-1.52,length:4.90,width:1.0,radius:.36,height:1.20},
 wec_cadillac:{front:1.55,rear:-1.59,length:5.10,width:1.0,radius:.36,height:1.17},
 gt3:{front:1.25,rear:-1.55,length:4.7,width:.99,radius:.36,height:1.43},
 gt3_lambo:{front:1.20,rear:-1.42,length:4.62,width:1.,radius:.36,height:1.30},
 gt3_bmw:{front:1.32,rear:-1.6,length:5.02,width:1.02,radius:.36,height:1.44},
 gt3_ferrari:{front:1.22,rear:-1.44,length:4.565,width:1.025,radius:.36,height:1.23},
 gt3_amg:{front:1.35,rear:-1.28,length:4.746,width:1.025,radius:.36,height:1.30},
 gt3_aston:{front:1.32,rear:-1.385,length:4.665,width:1.01,radius:.36,height:1.30}
};
Object.assign(modelDimensions,{
 gt3_mclaren:{front:1.28,rear:-1.39,length:4.75,width:1.025,radius:.36,height:1.25},gt3_audi:{front:1.25,rear:-1.45,length:4.599,width:.999,radius:.36,height:1.25},gt3_mustang:{front:1.29,rear:-1.429,length:4.82,width:1.035,radius:.36,height:1.39},custom_gt:{...modelDimensions.gt3_ferrari,length:4.72,height:1.30},wec_porsche:{...modelDimensions.wec_cadillac},wec_bmw:{...modelDimensions.wec_toyota,length:5.1}
});
// Deliberately boosted game balance; these are not homologated performance figures.
export const vehicleSpecs={
 aether:{name:'AETHER X-1 APEX',label:'AETHER · ULTIMATE',max:560/3.6,accel:48,brake:62,grip:58,wheelbase:3.05,color:0x11191d,aeroCoefficient:.00135,stabilityControl:true},
 formula:{name:'APX Formula',label:'F1 · FORMULA',max:408/3.6,accel:22.95,brake:33,grip:24,wheelbase:3.6,color:0x192c31},
 indycar:{name:'Dallara IR-18',label:'INDYCAR · IR-18',max:398/3.6,accel:21.3,brake:30,grip:22,wheelbase:3.03,color:0x3a74ad},
 formula_e:{name:'GEN3 Evo',label:'FORMULA E · GEN3 EVO',max:335/3.6,accel:23.5,brake:32,grip:24,wheelbase:2.97,color:0x2ca8c0},
 hypercar:{name:'APX LMH-01',label:'WEC · APX LMH-01',max:390/3.6,accel:18.225,brake:27,grip:19,wheelbase:3.1,color:0x182d43},
 wec_ferrari:{name:'Ferrari 499P',label:'WEC · FERRARI 499P',max:394/3.6,accel:18.7,brake:28,grip:19.7,wheelbase:3.14,color:0xc32525},
 wec_toyota:{name:'Toyota GR010 HYBRID',label:'WEC · TOYOTA GR010',max:388/3.6,accel:18.9,brake:27.8,grip:20,wheelbase:3.,color:0xe7e9e5},
 wec_cadillac:{name:'Cadillac V-Series.R',label:'WEC · CADILLAC V.R',max:392/3.6,accel:18.5,brake:27.6,grip:19.5,wheelbase:3.14,color:0xd9b443},
 gt3:{name:'Porsche 911 GT3 R',label:'GT3 · PORSCHE 911',max:342/3.6,accel:13.5,brake:23,grip:15,wheelbase:2.8,color:0xaab4b8},
 gt3_lambo:{name:'Lamborghini Huracán GT3 EVO2',label:'GT3 · HURACÁN EVO2',max:348/3.6,accel:14.05,brake:23.3,grip:15.3,wheelbase:2.62,color:0x8fcf3f},
 gt3_bmw:{name:'BMW M4 GT3 EVO',label:'GT3 · BMW M4 EVO',max:345/3.6,accel:13.8,brake:23.7,grip:15.1,wheelbase:2.92,color:0xe2e6ed},
 gt3_ferrari:{name:'Ferrari 296 GT3',label:'GT3 · FERRARI 296',max:347/3.6,accel:14.1,brake:23.8,grip:15.7,wheelbase:2.66,color:0xc42b29},
 gt3_amg:{name:'Mercedes-AMG GT3',label:'GT3 · AMG GT3',max:344/3.6,accel:13.7,brake:24.0,grip:15.3,wheelbase:2.63,color:0x929eaa},
 gt3_aston:{name:'Aston Martin Vantage GT3',label:'GT3 · VANTAGE GT3',max:346/3.6,accel:13.9,brake:23.9,grip:15.6,wheelbase:2.705,color:0x287d68}
};
Object.assign(vehicleSpecs,{
 gt3_mclaren:{...vehicleSpecs.gt3_ferrari,name:'McLaren 720S GT3 Evo',label:'GT3 · McLAREN 720S',max:346/3.6,color:0xe47921},
 gt3_audi:{...vehicleSpecs.gt3_lambo,name:'Audi R8 LMS GT3',label:'GT3 · AUDI R8 LMS',max:346/3.6,color:0xc8d0d5},
 gt3_mustang:{...vehicleSpecs.gt3_amg,name:'Ford Mustang GT3',label:'GT3 · MUSTANG',max:344/3.6,color:0x284e83},
 custom_gt:{...vehicleSpecs.gt3_ferrari,name:'APEX CUSTOM GT',label:'CUSTOM · GT',color:0x298fa3},
 wec_porsche:{...vehicleSpecs.wec_cadillac,name:'Porsche 963',label:'WEC · PORSCHE 963',color:0xd9dce0},
 wec_bmw:{...vehicleSpecs.wec_toyota,name:'BMW M Hybrid V8',label:'WEC · BMW M HYBRID',color:0xd6e0e7}
});
for(const [type,c] of Object.entries(additions)){vehicleSpecs[type]={...vehicleSpecs[c.base],name:c.name,label:c.cls.toUpperCase()+' · '+c.name,color:c.color,max:c.top/3.6,accel:c.accel,grip:c.grip,brake:c.cls==='unlimited'?39:c.cls==='groupc'?24:vehicleSpecs[c.base].brake};modelDimensions[type]={...modelDimensions[c.base],length:c.length||modelDimensions[c.base].length};const cfg={...bodyConfig(c.base),name:c.name,short:c.name,color:c.color};if(c.cls==='gt4'||c.base.startsWith('gt3')){gt3Models[type]=cfg;gt3Types.push(type);}else{prototypeModels[type]=cfg;wecTypes.push(type);}}
for(const type of Object.keys(referenceProfiles)){modelDimensions[type]=referenceDimensions(type);const a=referenceProfiles[type],cfg=bodyConfig(type);Object.assign(cfg,{top:a.size[2],roofW:a.roof[0],frontRoof:a.roof[1],rearRoof:a.roof[2],glassBase:a.roof[3]});}
for(const [type,d] of Object.entries(modelDimensions)){vehicleSpecs[type].wheelbase=d.front-d.rear;}
// A modest shared tyre-grip increase preserves the class ratios. Both the player
// physics and AI corner-speed planner read the same specification.
export const enduranceGripMultiplier=1.08;
for(const [type,spec] of Object.entries(vehicleSpecs)){if(type.startsWith('wec_'))spec.max=338/3.6;if(type.startsWith('gt3'))spec.max=302/3.6;spec.grip*=enduranceGripMultiplier;}
export function gridTypes(grid,selected,mixed=false){if(['modern','heritage','legends','class'].includes(grid))return enduranceGrid(grid,selected);return grid==='gt3'?gt3Types.filter(t=>t!=='custom_gt'):grid==='wec'?wecTypes:grid==='category'?vehicleCategories.find(c=>c.key===categoryFor(selected))?.types||[selected]:grid==='mixed'||mixed?Object.keys(vehicleSpecs).filter(t=>t!=='custom_gt'):[selected];}

