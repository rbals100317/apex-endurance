# Endurance AI timing references

## WEC 하이퍼카와 GT3 — 랩·섹터 타이밍

[공식 WEC / Al Kamel 원본 CSV](https://fiawec.alkamelsystems.com/Results/13_2024/03_SPA%20FRANCORCHAMPS/536_FIA%20WEC/202405111300_Race/Hour%206/23_Analysis_Race_Hour%206.CSV)의 2024 Spa 6시간 레이스 기록 4410랩을 확보했습니다. 하이퍼카 전체와 Porsche·Lamborghini·BMW LMGT3를 선택하고 피트 통과, 피트 다음 랩, 첫 랩, 결승선 통과 시 비녹기 상태, 드라이버 개인 베스트 대비 6% 이상 느린 랩을 제외했습니다. 유효 5랩 이상인 **64명, 2,124랩**을 남겼습니다. 결승선의 기 상태만 제공되므로 랩 중간의 모든 황기를 완벽히 제외하지는 못합니다.

각 드라이버 중앙 랩타임을 같은 클래스 중앙값과 비교해 게임 페이스를 0.97–1.03배로 보정하고, 랩타임의 중앙 절대편차로 실수 발생 간격을 0.85–1.20배 조정합니다. 섹터 중앙값과 최고 통과 속도도 출처 확인용으로 보관합니다. 데이터는 동일 코스·동일 조건의 순수 운전 능력을 분리한 값이 아니며, 타이어·트래픽·차량·드라이버 등급의 영향이 포함됩니다.

하이퍼카는 HYPERCAR 48명, Porsche는 6명, Lamborghini는 6명, BMW는 4명에서 참조를 배정합니다. 2024 BMW M4 GT3 / Huracán GT3 EVO2 / 911 GT3 R의 기록이며 BMW EVO 전용 기록은 아닙니다. 게임에 Spa 트랙은 없으므로 페이스와 일관성 특성만 이전합니다. **페달·조향 입력 데이터가 아니며, F1 브레이크 데이터를 GT3에 덮어씌우지 않습니다.** Q → 7에 출처와 유효 랩 수를 표시합니다.

원본·최종 분류표는 scripts/endurance-source에, 재생성 스크립트는 scripts/build-endurance-profiles.py에 있습니다.

| 클래스 | 제조사 | 드라이버 | 유효 랩 | 중앙 랩타임 (초) |
|---|---|---|---:|---:|
| HYPERCAR | Alpine | Charles MILESI | 48 | 130.099 |
| HYPERCAR | Alpine | Jules GOUNON | 13 | 130.65 |
| HYPERCAR | Alpine | Matthieu VAXIVIERE | 21 | 129.479 |
| HYPERCAR | Alpine | Mick SCHUMACHER | 38 | 130.413 |
| HYPERCAR | Alpine | Nicolas LAPIERRE | 45 | 130.16 |
| HYPERCAR | Alpine | Paul-Loup CHATIN | 42 | 130.803 |
| HYPERCAR | BMW | Dries VANTHOOR | 31 | 129.928 |
| HYPERCAR | BMW | Marco WITTMANN | 30 | 130.671 |
| HYPERCAR | BMW | Raffaele MARCIELLO | 37 | 130.83 |
| HYPERCAR | BMW | René RAST | 30 | 130.623 |
| HYPERCAR | BMW | Robin FRIJNS | 18 | 129.952 |
| HYPERCAR | BMW | Sheldon VAN DER LINDE | 50 | 130.551 |
| HYPERCAR | Cadillac | Alex LYNN | 29 | 130.528 |
| HYPERCAR | Cadillac | Earl BAMBER | 38 | 130.366 |
| HYPERCAR | Ferrari | Alessandro PIER GUIDI | 55 | 129.877 |
| HYPERCAR | Ferrari | Antonio FUOCO | 53 | 130.13 |
| HYPERCAR | Ferrari | Antonio GIOVINAZZI | 30 | 129.852 |
| HYPERCAR | Ferrari | James CALADO | 18 | 129.373 |
| HYPERCAR | Ferrari | Miguel MOLINA | 19 | 129.56 |
| HYPERCAR | Ferrari | Nicklas NIELSEN | 30 | 131.001 |
| HYPERCAR | Ferrari | Robert KUBICA | 30 | 130.686 |
| HYPERCAR | Ferrari | Robert SHWARTZMAN | 35 | 130.23 |
| HYPERCAR | Ferrari | Yifei YE | 38 | 130.956 |
| HYPERCAR | Isotta Fraschini | Antonio SERRAVALLE | 26 | 133.99 |
| HYPERCAR | Isotta Fraschini | Carl Wattana BENNETT | 27 | 133.778 |
| HYPERCAR | Isotta Fraschini | Jean-Karl VERNAY | 42 | 131.769 |
| HYPERCAR | Lamborghini | Andrea CALDARELLI | 8 | 129.975 |
| HYPERCAR | Lamborghini | Daniil KVYAT | 29 | 130.932 |
| HYPERCAR | Peugeot | Loïc DUVAL | 69 | 130.979 |
| HYPERCAR | Peugeot | Mikkel JENSEN | 71 | 131.213 |
| HYPERCAR | Peugeot | Nico MÜLLER | 30 | 130.808 |
| HYPERCAR | Peugeot | Paul DI RESTA | 26 | 131.776 |
| HYPERCAR | Porsche | André LOTTERER | 36 | 131.125 |
| HYPERCAR | Porsche | Callum ILOTT | 56 | 129.821 |
| HYPERCAR | Porsche | Frédéric MAKOWIECKI | 29 | 129.35 |
| HYPERCAR | Porsche | Julien ANDLAUER | 64 | 129.556 |
| HYPERCAR | Porsche | Kévin ESTRE | 37 | 129.327 |
| HYPERCAR | Porsche | Laurens VANTHOOR | 30 | 130.536 |
| HYPERCAR | Porsche | Michael CHRISTENSEN | 14 | 129.331 |
| HYPERCAR | Porsche | Neel JANI | 38 | 130.524 |
| HYPERCAR | Porsche | Philip HANSON | 29 | 131.044 |
| HYPERCAR | Porsche | Will STEVENS | 48 | 130.192 |
| HYPERCAR | Toyota | Brendon HARTLEY | 35 | 130.205 |
| HYPERCAR | Toyota | Kamui KOBAYASHI | 34 | 130.393 |
| HYPERCAR | Toyota | Mike CONWAY | 30 | 131.311 |
| HYPERCAR | Toyota | Nyck DE VRIES | 35 | 130.348 |
| HYPERCAR | Toyota | Ryo HIRAKAWA | 38 | 130.552 |
| HYPERCAR | Toyota | Sébastien BUEMI | 29 | 130.234 |
| LMGT3 | BMW | Ahmad AL HARTHY | 23 | 146.241 |
| LMGT3 | BMW | Augusto FARFUS | 11 | 146.55 |
| LMGT3 | BMW | Darren LEUNG | 25 | 149.074 |
| LMGT3 | BMW | Sean GELAEL | 21 | 144.457 |
| LMGT3 | Lamborghini | Claudio SCHIAVONI | 17 | 148.885 |
| LMGT3 | Lamborghini | Franck PERERA | 33 | 143.745 |
| LMGT3 | Lamborghini | Matteo CRESSONI | 38 | 146.601 |
| LMGT3 | Lamborghini | Michelle GATTING | 30 | 143.778 |
| LMGT3 | Lamborghini | Rahel FREY | 30 | 145.7 |
| LMGT3 | Lamborghini | Sarah BOVY | 26 | 145.331 |
| LMGT3 | Porsche | Aliaksandr MALYKHIN | 26 | 147.561 |
| LMGT3 | Porsche | Joel STURM | 32 | 146.419 |
| LMGT3 | Porsche | Klaus BACHLER | 33 | 144.216 |
| LMGT3 | Porsche | Morris SCHURING | 34 | 145.627 |
| LMGT3 | Porsche | Richard LIETZ | 31 | 142.923 |
| LMGT3 | Porsche | Yasser SHAHIN | 26 | 146.531 |

## 브레이킹 가이드

이 UI는 실제 선수의 브레이크 지점 기록이 아니라 게임 도로 곡률과 차량 동역학의 예측값입니다. 속도, 세팅, SUPER 접지, 타이어·브레이크 손상, 젖은 노면과 구배를 반영해 권장 진입 속도와 제동 시작 거리를 구합니다. 10 Hz로 갱신하며 운전자 입력 여유를 둡니다. 라인 선택·이륙·충돌 때문에 실제 결과는 달라질 수 있습니다. 피트, 후진, SC/VSC/황기 구간, 스핀, 공중, DNF, 사고 리뷰 중에는 표시하지 않습니다.

## Occasional errors (v25)

The v24 elapsed-time error timers are replaced by explicit probability trials: 3% per continuous corner-braking episode for each AI, plus an 8% field-wide spontaneous loss-of-control selection per leader lap. A release of at least 1.25 seconds and 35 metres separates braking episodes. These are game-balance probabilities, not error rates inferred from the real-driver data. Early/late misses retain traffic/grip safety envelopes. Real collisions and player actions are separate physical events, so total observed accident incidence is not guaranteed to equal the 8% selection rate. A selected loss of control uses the existing physical spin/recovery path; no collision damage is invented.

