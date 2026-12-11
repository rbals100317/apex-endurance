# 실제 서킷 구현 범위

| 선택 코스 | 최초 프리셋 주행 거리 | 기준 레이아웃 |
|---|---:|---|
| Yas Marina / 야스마리나 | 5,281 m | 첨부한 16코너 GP 지도, 2021년 이후 구성 |
| Monza / 몬차 | 5,793 m | 첨부한 시케인 포함 GP 지도 |
| Nürburgring / 뉘르부르크링 | 20,832 m | 첨부한 Nordschleife / 노르트슐라이페 지도, GP 코스 제외 |
| Singapore / 마리나베이 | 4,940 m | 첨부한 2023년 이후 19코너 지도 |
| Silverstone / 실버스톤 | 5,891 m | 첨부한 18코너 GP 지도 |

다섯 첨부 지도의 트랙 선형을 추출하고 매끄럽게 다듬어 주행 가능한 폐쇄 코스로 만들었습니다. 첫 지점은 지도에 표시된 출발선 부근이며 진행 방향도 지도에 맞췄습니다. 전체 주행 거리는 위 공식 길이에 맞춰 **1 게임 미터 = 1 미터**로 조정했습니다. 편집기의 크기 1.0×가 기준이며, 지점이나 크기를 편집하면 거리는 바뀝니다.

**지도 기반 평면 재현입니다. 실측·레이저 스캔 수준의 완전한 1:1 복제는 아닙니다.** 이미지 자체의 도식화·해상도와 선형 보정 때문에 개별 코너 반경·구간 길이에는 오차가 있습니다. v18부터 공개 자료를 참고한 **근사 고도 프로필**을 적용했습니다. 야스마리나는 T3 봉우리 중심 약 10.7 m, 몬차는 레스모–아스카리 저점과 직선 구배를 포함해 약 12.8 m, 노르트슐라이페는 브라이츠샤이트 저점과 호에 아흐트 고점을 포함해 약 300 m 차이입니다. 구간별 높이·경사·봉우리 곡률은 게임용 추정치이며, 실측 고도·뱅킹·노면 요철을 복제한 것은 아닙니다. 고도를 적용한 3차원 노면 거리를 위 길이에 다시 맞췄습니다. v22에서는 구간마다 도로 폭이 달라지고, 차체 접지 높이·기울기에 완만한 뱅킹이 반영됩니다. 폭에 맞춰 방벽과 이탈 판정도 달라집니다. 지형·건물·관중석·안전시설은 공용 게임 모델입니다.

피트는 출발·결승선 옆에 정비 구역이 나란히 오도록 자동 생성하며, 입구와 출구는 트랙에 부드럽게 이어집니다. 실제 피트 위치·형상·길이를 복제하지 않았습니다. 이전에 요청한 진입부터 출구까지 타이어 21초 / 부품 포함 40초 미만 규칙을 유지합니다.

## 거리 확인 자료

- [FIA, Abu Dhabi GP circuit information — 5.281 km](https://www.fia.com/sites/default/files/2022_abu_dhabi_gp_preview_0.pdf)
- [Autodromo Nazionale Monza — 5,793 m](https://www.monzanet.it/en/circuit/)
- [Nürburgring, Nordschleife — 20.832 km](https://www.nuerburgring.de/info/nuerburgring/race-tracks/nordschleife)

선형의 기준은 사용자가 제공한 다섯 첨부 지도입니다. 공식 운영사나 차량 제조사와 제휴한 게임이 아닙니다.


## v18 고도 참고

- [Formula 1 — Highs and lows (2016)](https://www.formula1.com/en/latest/article/highs-and-lows-which-f1-track-has-the-most-elevation-changes-.7I9JEcBw3R2AqXbnJ6hyvc): 몬차 12.8 m 및 레스모–아스카리 구간 특징, 야스마리나 T3와 10.7 m 고저차. 야스마리나 자료는 구 레이아웃 시기이므로 현재 지도에 적용한 구간 연결은 추정입니다.
- [Nürburgring — Nordschleife](https://www.nuerburgring.de/info/nuerburgring/race-tracks/nordschleife): 약 300 m 고저차와 급경사 구간.
- [NLS — The Nürburgring](https://www.nuerburgring-langstrecken-serie.de/language/en/the-nurburgring/): 브라이츠샤이트 저점 320 m. 게임 프로필의 나머지 높이들은 랜드마크를 기준으로 추정·보간했습니다.

편집기는 0–800 m 높이를 지원합니다. 이전 버전에서 편집하지 않은 실제 서킷 프리셋만 자동 갱신하며, 수정한 서킷은 보존합니다. 수정 코스에 새 프로필을 사용하려면 원하는 프리셋을 다시 선택하세요.


## v22 구간별 특성

아래는 **게임에 설정한 범위**입니다. 구간별 폭·뱅킹·런오프 위치는 공개 자료와 지도 형태를 참고한 추정이며 측량 자료가 아닙니다. 싱가포르·실버스톤 고도 역시 게임용 근사 프로필입니다. 실제 코너 반경, 도로 경사와 지형을 정밀 복제했다고 보장하지 않습니다.

| 코스 | 도로 폭 | 고저차 | 주행·환경 특징 |
|---|---:|---:|---|
| 야스마리나 | 12–18 m | 약 10.7 m | 긴 직선, 넓은 헤어핀, T3 봉우리 |
| 몬차 | 10–12 m | 약 12.8 m | 직선과 좁은 시케인, 레스모–아스카리 저점 |
| 노르트슐라이페 | 8–11 m | 약 300 m | 좁은 숲길, 블라인드 코너, 카루셀에서 착안한 경사 |
| 싱가포르 | 10–15 m | 약 5 m | 가까운 시가지 방벽, 저속 코너, 완만한 교량 굴곡 |
| 실버스톤 | 12–17 m | 약 11.3 m | 고속 코너 연결, 매곳츠–베케츠, 넓은 런오프 |

편집기 폭 설정을 바꾸면 이 폭 프로필 전체가 비례 조정됩니다. 형상을 수정하면 지도와 실측 랩 길이의 대응도 달라집니다. 기존에 저장한 수정 코스는 보존하며, 새 프리셋 선택으로 기준 상태를 불러올 수 있습니다.

- [Singapore GP — 2023 layout update: 4.94 km, 19 turns](https://singaporegp.sg/en/news/22/2022-updates-to-the-marina-bay-street-circuit/)
- [FIA / Silverstone media guide — 5.891 km, average width 15 m](https://www.fia.com/sites/default/files/bgp_online_media_guide_new_map2018.pdf)
- [Silverstone — circuit and grandstands](https://www.silverstone.co.uk/news/silverstones-guide-grandstands)
- [Yas Marina — 2021 track changes](https://www.yasmarinacircuit.com/en/w/ymc-track-changes-1)

[실제 F1 텔레메트리의 AI 적용 범위](./TELEMETRY.md)

## v43 · 레드불 링, 스파와 지역별 배경

레드불 링과 스파는 공개 지도 및 자료를 참고하여 직접 만든 **게임용 근사 레이아웃**입니다. 실제 중심선 측량이나 정확한 코너 반경, 피트·건물 배치를 재현한 것은 아닙니다. 게임 내 트랙 길이는 각각 약 4.326 km와 7.004 km이며 고도와 폭은 참고 자료를 바탕으로 추정했습니다. 서킷별 풍경은 상징적인 특징을 단순화한 절차적 모델입니다. 야스마리나의 마리나·호텔, 싱가포르의 도시 건물, 몬차의 공원·옛 뱅킹, 실버스톤의 격납고, 노르트슐라이페·스파의 숲과 레드불 링의 산악 풍경이 포함됩니다. 건물 위치는 실측이 아닙니다.

- [Red Bull Ring — 서킷과 고도 특성](https://www.redbullring.com/en/events-tickets/formula-1/formula-1-circuit/)
- [Honda — Red Bull Ring, 길이와 산악 환경](https://global.honda/en/F1/circuit/red-bull-ring/)
- [Circuit de Spa-Francorchamps — 아르덴의 자연환경](https://www.spa-francorchamps.be/en/the-circuit)
- [F1 — Spa의 코너와 숲](https://www.formula1.com/en/latest/article/explained-how-every-corner-at-the-circuit-de-spa-francorchamps-got-its-name.1o6cyXf5F6q9VFFcgMqTqs.1o6cyXf5F6q9VFFcgMqTqs)
- [F1 — Monza 공원과 옛 뱅킹](https://www.formula1.com/en/racing/2026/italy)
- [F1 — Yas Marina의 마리나와 호텔](https://www.formula1.com/en/latest/article/golden-hour-palm-trees-and-the-waterfront-the-ultimate-fan-guide-to-abu.2Nce3m324srdTPpb7PvOEC)
- [F1 — Silverstone의 비행장 역사](https://www.formula1.com/en/latest/article/whats-in-a-name-the-history-behind-silverstones-iconic-corners.4Q3miKVCXBkz5rKtyYnL5z)
- [F1 — Singapore 스카이라인](https://www.formula1.com/en/latest/article/singapore-grand-prix-helpful-tips-and-information-when-visiting-the-marina.61d1w4TykVZRomD0ox72Vk.61d1w4TykVZRomD0ox72Vk)

