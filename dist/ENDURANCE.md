# APEX Endurance — Edition 10

APEX Circuit Studio를 기반으로 만든 3D 멀티클래스 내구 레이스 팬 게임입니다. 원본의 서킷 생성, 차량 모델, 운전 물리, AI, 충돌·파손, 피트, 엔진 사운드를 재사용하고 내구 레이스 시스템과 독립 로비를 추가했습니다.

## 클래스와 차량 — 10개 클래스 / 38대

- **HYPERCAR:** Ferrari 499P, Toyota GR010 HYBRID, Porsche 963, Cadillac V-Series.R, BMW M Hybrid V8, Peugeot 9X8
- **LMP2:** Oreca 07 Gibson
- **GT3:** Porsche 911 GT3 R, Ferrari 296 GT3, Mercedes-AMG GT3, Aston Martin Vantage GT3, McLaren 720S GT3 Evo, McLaren 650S GT3, BMW M4 GT3 EVO, Lamborghini Huracan GT3 EVO2, Audi R8 LMS GT3, Ford Mustang GT3
- **ENDURANCE GT** · Ferrari 458 Italia GT2, Mazda RX-7 IMSA GTO
- **CLASSIC** · Toyota 7, Alfa Romeo 33 TT 12, Dome Zero RL80
- **GT4:** Porsche 718 Cayman GT4 RS, Mercedes-AMG GT4
- **GROUP C:** Mazda 787B, Porsche 962 C, Sauber-Mercedes C9, Jaguar XJR-9, Nissan R92CP
- **GT1 / LMGTP:** Mercedes-Benz CLR, Toyota GT-One TS020, Porsche 911 GT1-98, McLaren F1 GTR Longtail, Lamborghini Murciélago R-SV GT1
- **LMP1:** Audi R8 LMP, Audi R18 e-tron quattro, Porsche 919 Hybrid
- **UNLIMITED:** Porsche 919 Hybrid Evo

GT1 / LMGTP는 여러 역사적 규정을 합친 게임용 카테고리입니다. CLR은 1999년 LMGTP 차량이며 그룹 C나 CLK GTR이 아닙니다. UNLIMITED Evo의 내구 참가와 모든 시대 혼합전은 가상 이벤트입니다.

## 레이스

플레이 시간은 3·12·24·60분, 실제 6·24시간 중 선택합니다. 이벤트 6·12·24시간은 낮과 밤 변화의 시간 배율을 정합니다. 짧은 레이스에서는 연료·피로·타이어를 압축해 전략이 작동하도록 조정합니다. 제한 시간이 끝난 뒤 선두가 결승선을 통과하면 체커가 발동하고, 그 후 결승선을 통과하는 차량이 완주합니다. 플레이어 완주 시 결과를 표시하며 아직 완주하지 않은 차량은 그 시점의 랩 수·주행 거리로 분류합니다. 실제 공식 규정 전체를 구현한 시뮬레이터가 아닙니다.

연료·타이어·드라이버 피로가 각 차량에 적용됩니다. AI는 연료·마모·날씨를 확인해 피트를 요청합니다. 플레이어는 피트 요청 후 진입로를 직접 따라가거나 V로 AI에게 맡길 수 있습니다. 피트 진입 시 작업이 확정되고, 주유량에 따른 작업 시간 및 드라이버 교대 시간이 추가됩니다. 교대 시 피로가 초기화됩니다. 주유량·타이어·교대·엔진 페이스를 HUD에서 설정합니다.

## 조작

| 키 | 기능 |
|---|---|
| W / S 또는 Space | 가속 / 제동 |
| A / D | 조향 |
| V | 직접 운전 / AI 주행 교대 |
| C | 추적 / 콕핏 / 상공 시점 |
| 방향키 | 카메라 둘러보기 |
| E | 919 Evo 부스트 — 누르는 동안 |
| P | 피트 요청 / 취소 |
| Q | 팀 라디오 |
| R | 트랙 복귀 |
| T | 견인·정비·주유 |
| Esc | 일시정지 |

최대 40대. Performance·High·Ultra 품질을 지원합니다. 레이스 결과와 마지막 차량·서킷 선택은 같은 브라우저에 저장합니다. 진행 중인 레이스 저장·온라인 멀티플레이는 아직 지원하지 않습니다.

## 모델과 출처

38대 중 32대는 출처와 라이선스를 확인한 외부 제작 모델을 사용하고, 나머지 6대는 사진 참조 모델을 사용합니다. McLaren 720S GT3 Evo는 2020년형 GT3 원본의 앞 범퍼 하단과 스플리터를 수정했습니다. 919 Evo는 2017년형 919 외형을 바탕으로 공력 부품을 수정한 게임용 모델입니다. 자세한 출처와 각색 범위는 [모델 크레딧](MODEL_CREDITS.md)을 참고하세요. 고유 엔진 계열을 반영하지만 각 차종의 실제 전용 녹음은 아닙니다. 기존 녹음 라이선스는 [CREDITS-R2.md](./audio/CREDITS-R2.md) 및 [CREDITS.md](./audio/CREDITS.md)를 따릅니다.

- 원본: https://github.com/rbals100317/apex-circuit-studio
- Mazda 787B: https://www.mazda.com/en/experience/mspr/motorsports/lemans/mazda787b/
- Porsche 919 Hybrid Evo 기술 자료: https://newsroom.porsche.com/en/motorsports/porsche-919-hybrid-evo-top-5-series-technical-check-16834.html
- Porsche 919 Evo 공력 변경: https://newsroom.porsche.com/en/motorsports/919-hybrid-evo-spa-francorchamps-track-record-drive-neel-jani-15184.html
- Porsche 956 / 962 역사: https://newsroom.porsche.eu/en/press-kits/50-years-porsche-turbo/Porsche-and-turbo-technology-in-motorsport--from-pioneer-to-world-champion.html

차량 선택 화면의 최고속도·다운포스 지수·연료 탱크 및 모든 운전 수치는 게임 밸런스 값입니다. 현대 WEC 규정과 역사적 규정을 공식적으로 재현한다고 주장하지 않습니다. CLR에 강제 비행 사고 연출은 없으며 기존 경사·충돌 물리만 적용됩니다.

## 개발과 검증

브라우저 모듈 기반 정적 사이트이며 Node.js 22 이상에서 테스트를 실행할 수 있습니다. GitHub 저장소에서는 `npm test`로 내구 레이스 테스트를 실행합니다. 테스트는 차량·클래스 데이터, 서킷 폐쇄성, 3D 유효 좌표, 연료·부스트·주유·교대·완주 판정·AI 완주를 확인합니다.


## Edition 02

Curved heritage bodywork, supported aero hardware and three distance LODs. Engine temperature, coolant/oil leaks, brake fade, warnings and thermal power reduction are simulated in elapsed seconds. Persistent overheating or major powertrain/wheel damage can cause DNF. Full pit service restores cooling and fluids; tyre-only service does not repair leaks. These are game balance values, not real vehicle operating guidance. H opens vehicle status; pit strategy and optional standings/map remain collapsed by default.

## Edition 10

[3D 모델 자료실](https://rbals100317.github.io/apex-endurance/models.html)에서 공개 GLB와 편집용 Blender 파일을 받을 수 있습니다. 9X8에는 Audi R18의 휠을 장착했고, Ford Mustang GT3에는 77번 모델을 적용했습니다. Toyota GT-One의 외형은 저폴리곤 TS020 원본을 다듬어 교체했습니다. 6종을 새로 추가하고, 플레이어와 AI의 기본 그립을 9판보다 8% 올렸습니다. ENDURANCE GT와 CLASSIC은 시대가 다른 자동차를 함께 달리게 한 게임용 분류입니다.

## Edition 9

에디션 9 출시 당시에는 32대 중 14대에 외부 제작 3D 모델을 사용했습니다. F1·인디카·포뮬러 E·AETHER·커스텀 제작기의 이전 코드와 숨겨진 선택 화면을 제거했습니다. 919 Evo는 그대로 유지합니다.

Audi R8 LMP, Lamborghini Murciélago R-SV GT1, Ferrari 458 Italia GT2를 추가하고 919 Evo의 외형을 교체했습니다. 기본 타이어 그립은 이전 배포본보다 15% 높였으며 비·마모·잔디의 영향은 유지합니다.

14개 서킷의 지형과 시설물 배치를 검토했습니다. 후지의 피트 차로를 침범하던 표지 구조물 기둥을 옮겼고, 건물·나무·조명·관람석·광고판은 전체 크기를 고려해 본선과 피트 차로 밖에 배치합니다. 지형 삼각형도 차로 아래로 제한합니다. 노르트슐라이페의 도로 주변 고도를 부드럽게 연결하고 숲을 촘촘하게 만들었으며, 싱가포르에는 도심 지면과 창문·옥상 세부 표현을 추가했습니다. 모든 서킷의 길이도 선택 화면에 표시합니다.
