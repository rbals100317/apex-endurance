# 실제 F1 데이터 기반 AI 보정

v23는 OpenF1에서 받은 **2023년 예선 40개 랩, 12,981개 랩 내 샘플**로 F1 AI 제동 강도와 재가속 지연을 보정합니다. 베르스타펜·해밀턴·르클레르·노리스·페레스·알론소·알본·사인츠·러셀·피아스트리 각 4랩입니다. 다운로드한 원본은 소스 저장소의 scripts/telemetry-source에 보관하고 scripts/build-telemetry-profiles.py로 런타임 프로필을 다시 생성할 수 있습니다. 플레이할 때 외부 API 요청이나 API 키는 필요하지 않습니다.

**신경망 학습이나 선수 주행의 완전한 복제가 아닙니다.** 기하 기반 AI에 실제 관측에서 얻은 제한된 특성을 적용합니다. 성능 향상의 정량적 비교 평가나 10만 회 학습을 수행한 것은 아닙니다.

| 코스 | 드라이버 | 세션 | 랩 | 랩타임 (초) | 샘플 | 원본 |
|---|---|---:|---:|---:|---:|---|
| monza | Max Verstappen | 9153 | 20 | 80.307 | 295 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9153&driver_number=1&date%3E=2023-09-02T14%3A59%3A05&date%3C=2023-09-02T15%3A00%3A26) |
| monza | Sergio Perez | 9153 | 20 | 80.688 | 305 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9153&driver_number=11&date%3E=2023-09-02T14%3A59%3A28&date%3C=2023-09-02T15%3A00%3A50) |
| monza | Fernando Alonso | 9153 | 15 | 81.417 | 304 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9153&driver_number=14&date%3E=2023-09-02T14%3A51%3A20&date%3C=2023-09-02T14%3A52%3A43) |
| monza | Charles Leclerc | 9153 | 20 | 80.361 | 297 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9153&driver_number=16&date%3E=2023-09-02T14%3A58%3A52&date%3C=2023-09-02T15%3A00%3A13) |
| monza | Alexander Albon | 9153 | 20 | 80.76 | 307 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9153&driver_number=23&date%3E=2023-09-02T14%3A59%3A32&date%3C=2023-09-02T15%3A00%3A53) |
| monza | Lando Norris | 9153 | 19 | 80.979 | 305 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9153&driver_number=4&date%3E=2023-09-02T14%3A51%3A16&date%3C=2023-09-02T14%3A52%3A38) |
| monza | Lewis Hamilton | 9153 | 20 | 80.82 | 306 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9153&driver_number=44&date%3E=2023-09-02T14%3A59%3A50&date%3C=2023-09-02T15%3A01%3A12) |
| monza | Carlos Sainz | 9153 | 19 | 80.294 | 295 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9153&driver_number=55&date%3E=2023-09-02T14%3A59%3A10&date%3C=2023-09-02T15%3A00%3A32) |
| monza | George Russell | 9153 | 20 | 80.671 | 307 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9153&driver_number=63&date%3E=2023-09-02T14%3A59%3A43&date%3C=2023-09-02T15%3A01%3A05) |
| monza | Oscar Piastri | 9153 | 23 | 80.785 | 300 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9153&driver_number=81&date%3E=2023-09-02T14%3A59%3A16&date%3C=2023-09-02T15%3A00%3A38) |
| silverstone | Max Verstappen | 9122 | 25 | 86.72 | 337 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9122&driver_number=1&date%3E=2023-07-08T15%3A14%3A14&date%3C=2023-07-08T15%3A15%3A42) |
| silverstone | Sergio Perez | 9122 | 10 | 89.968 | 345 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9122&driver_number=11&date%3E=2023-07-08T14%3A26%3A39&date%3C=2023-07-08T14%3A28%3A10) |
| silverstone | Fernando Alonso | 9122 | 23 | 87.659 | 338 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9122&driver_number=14&date%3E=2023-07-08T15%3A13%3A52&date%3C=2023-07-08T15%3A15%3A21) |
| silverstone | Charles Leclerc | 9122 | 24 | 87.136 | 332 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9122&driver_number=16&date%3E=2023-07-08T15%3A13%3A29&date%3C=2023-07-08T15%3A14%3A57) |
| silverstone | Alexander Albon | 9122 | 24 | 87.53 | 345 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9122&driver_number=23&date%3E=2023-07-08T15%3A14%3A29&date%3C=2023-07-08T15%3A15%3A58) |
| silverstone | Lando Norris | 9122 | 25 | 86.961 | 338 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9122&driver_number=4&date%3E=2023-07-08T15%3A14%3A02&date%3C=2023-07-08T15%3A15%3A30) |
| silverstone | Lewis Hamilton | 9122 | 24 | 87.211 | 338 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9122&driver_number=44&date%3E=2023-07-08T15%3A13%3A58&date%3C=2023-07-08T15%3A15%3A26) |
| silverstone | Carlos Sainz | 9122 | 25 | 87.148 | 336 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9122&driver_number=55&date%3E=2023-07-08T15%3A13%3A42&date%3C=2023-07-08T15%3A15%3A10) |
| silverstone | George Russell | 9122 | 23 | 87.155 | 337 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9122&driver_number=63&date%3E=2023-07-08T15%3A13%3A46&date%3C=2023-07-08T15%3A15%3A14) |
| silverstone | Oscar Piastri | 9122 | 25 | 87.092 | 340 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9122&driver_number=81&date%3E=2023-07-08T15%3A14%3A06&date%3C=2023-07-08T15%3A15%3A34) |
| singapore | Max Verstappen | 9161 | 13 | 92.173 | 358 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9161&driver_number=1&date%3E=2023-09-16T14%3A06%3A23&date%3C=2023-09-16T14%3A07%3A56) |
| singapore | Sergio Perez | 9161 | 7 | 92.099 | 344 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9161&driver_number=11&date%3E=2023-09-16T13%3A17%3A13&date%3C=2023-09-16T13%3A18%3A47) |
| singapore | Fernando Alonso | 9161 | 16 | 91.615 | 339 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9161&driver_number=14&date%3E=2023-09-16T14%3A26%3A28&date%3C=2023-09-16T14%3A28%3A00) |
| singapore | Charles Leclerc | 9161 | 20 | 91.063 | 337 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9161&driver_number=16&date%3E=2023-09-16T14%3A26%3A57&date%3C=2023-09-16T14%3A28%3A29) |
| singapore | Alexander Albon | 9161 | 5 | 92.668 | 336 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9161&driver_number=23&date%3E=2023-09-16T13%3A16%3A17&date%3C=2023-09-16T13%3A17%3A51) |
| singapore | Lando Norris | 9161 | 19 | 91.27 | 343 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9161&driver_number=4&date%3E=2023-09-16T14%3A26%3A48&date%3C=2023-09-16T14%3A28%3A20) |
| singapore | Lewis Hamilton | 9161 | 15 | 91.485 | 344 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9161&driver_number=44&date%3E=2023-09-16T14%3A27%3A33&date%3C=2023-09-16T14%3A29%3A06) |
| singapore | Carlos Sainz | 9161 | 19 | 90.984 | 341 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9161&driver_number=55&date%3E=2023-09-16T14%3A26%3A39&date%3C=2023-09-16T14%3A28%3A11) |
| singapore | George Russell | 9161 | 16 | 91.056 | 340 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9161&driver_number=63&date%3E=2023-09-16T14%3A27%3A25&date%3C=2023-09-16T14%3A28%3A57) |
| singapore | Oscar Piastri | 9161 | 2 | 92.902 | 337 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9161&driver_number=81&date%3E=2023-09-16T13%3A03%3A30&date%3C=2023-09-16T13%3A05%3A04) |
| yas | Max Verstappen | 9193 | 11 | 83.445 | 313 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9193&driver_number=1&date%3E=2023-11-25T14%3A49%3A53&date%3C=2023-11-25T14%3A51%3A18) |
| yas | Sergio Perez | 9193 | 16 | 83.868 | 319 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9193&driver_number=11&date%3E=2023-11-25T14%3A59%3A09&date%3C=2023-11-25T15%3A00%3A34) |
| yas | Fernando Alonso | 9193 | 17 | 84.084 | 306 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9193&driver_number=14&date%3E=2023-11-25T14%3A58%3A13&date%3C=2023-11-25T14%3A59%3A38) |
| yas | Charles Leclerc | 9193 | 17 | 83.584 | 304 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9193&driver_number=16&date%3E=2023-11-25T14%3A58%3A27&date%3C=2023-11-25T14%3A59%3A52) |
| yas | Alexander Albon | 9193 | 5 | 84.298 | 326 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9193&driver_number=23&date%3E=2023-11-25T14%3A13%3A08&date%3C=2023-11-25T14%3A14%3A33) |
| yas | Lando Norris | 9193 | 12 | 83.816 | 312 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9193&driver_number=4&date%3E=2023-11-25T14%3A50%3A24&date%3C=2023-11-25T14%3A51%3A49) |
| yas | Lewis Hamilton | 9193 | 11 | 84.359 | 324 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9193&driver_number=44&date%3E=2023-11-25T14%3A38%3A39&date%3C=2023-11-25T14%3A40%3A05) |
| yas | Carlos Sainz | 9193 | 5 | 84.738 | 316 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9193&driver_number=55&date%3E=2023-11-25T14%3A17%3A20&date%3C=2023-11-25T14%3A18%3A45) |
| yas | George Russell | 9193 | 17 | 83.788 | 326 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9193&driver_number=63&date%3E=2023-11-25T14%3A59%3A24&date%3C=2023-11-25T15%3A00%3A49) |
| yas | Oscar Piastri | 9193 | 16 | 83.782 | 309 | [OpenF1](https://api.openf1.org/v1/car_data?session_key=9193&driver_number=81&date%3E=2023-11-25T14%3A58%3A05&date%3C=2023-11-25T14%3A59%3A30) |

## 적용 방식

- 랩 시작·종료 사이의 시간순 속도, 스로틀, 브레이크 값을 사용합니다. 관측 간 속도 차이를 시간 차이로 나누고 제동 중 감속의 80백분위수로 제동 강도를 보정합니다. 이상치 제외 후 게임 제동 배율은 0.94–1.16으로 제한합니다.
- 브레이크 해제부터 스로틀 20%까지의 중앙 지연, 스로틀 20%부터 90%까지의 중앙 상승 시간을 구합니다. 저주파 샘플의 오차와 게임 안정성을 고려해 각각 0.05–0.65초, 0.12–0.8초로 제한합니다.
- 속도 적분으로 랩 내 정규화 거리를 추정합니다. 같은 코스에서는 관측된 제동·풀스로틀 구간을 약한 페이스 보정(0.97–1.015배)에 활용합니다. 실제 지도와 거리 정합은 근사이므로, 충돌 회피와 코너 속도 상한이 우선합니다.
- AI별 주행 라인·시작 반응·공격성 차이는 기존 개별 성향을 유지합니다. 출발 반응은 예선 데이터에서 학습한 값이 아닙니다. 모든 AI에 기존 SUPER GRIP을 유지합니다.
- 노르트슐라이페와 사용자 코스에는 해당 코스의 F1 랩이 없습니다. 다른 코스에서 얻은 제동·가속 특성만 이전하고 위치별 페이스 보정은 끕니다. 무전 Q → 7에서 참조 드라이버 및 다른 코스에서 특성을 적용했는지 확인할 수 있습니다.

## 한계와 출처

[OpenF1 문서](https://openf1.org/docs/)의 car_data는 대략 3.7 Hz 데이터입니다. 속도·스로틀·브레이크는 고해상도 차량 동역학·타이어 힘·정밀 조향각 데이터가 아닙니다. 관측 지연, 보간, 각 코스 지도 오차가 있고 40랩만 사용하므로 선수 전체 주행 능력이나 경기 전략을 재현하지 않습니다. F1, 선수, 팀 또는 OpenF1과 제휴한 게임이 아닙니다.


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

## Stable AI safety envelope (v24)

Recorded F1 brake strength is bounded to 0.98–1.06 for this game; braking offsets now retain a small positive advance, throttle waits are bounded to 0.04–0.20 s and throttle ramp to 0.12–0.30 s. Data still distinguishes profiles but cannot override the corner/crest safety envelope or traffic avoidance. WEC timing calibration remains unchanged. This is game controller tuning, not additional learned data.

## Occasional errors (v25)

The v24 elapsed-time error timers are replaced by explicit probability trials: 3% per continuous corner-braking episode for each AI, plus an 8% field-wide spontaneous loss-of-control selection per leader lap. A release of at least 1.25 seconds and 35 metres separates braking episodes. These are game-balance probabilities, not error rates inferred from the real-driver data. Early/late misses retain traffic/grip safety envelopes. Real collisions and player actions are separate physical events, so total observed accident incidence is not guaranteed to equal the 8% selection rate. A selected loss of control uses the existing physical spin/recovery path; no collision damage is invented.

