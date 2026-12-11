# APEX Endurance

Multiclass endurance racing built on APEX Circuit Studio: 29 cars across 8 classes, from Group C legends to the Porsche 919 Hybrid Evo.

[Play APEX Endurance](https://rbals100317.github.io/apex-endurance/)

## Features

- Hypercar, LMP2, GT3, GT4, Group C, GT1 / LMGTP, LMP1 and Unlimited grids.
- Fuel, tyre wear, driver fatigue and driver changes during pit service.
- Progressive engine overheating, coolant/oil leaks, brake fade and recoverable pit repairs.
- All 29 vehicle shells rebuilt from the supplied 1,015-photo collection: individual silhouettes, glazing, head/tail lamps, grilles and aero.
- Motorworks-inspired rounded shoulders, integrated window frames, recessed ducts and clear lamp covers.
- 39 distinct J-pop singer names for AI competitors, shared by standings and results.
- Published Mazda/Nissan/ORECA/919 dimensions, curved panel returns, original livery geometry and reduced distant detail.
- [Photo model review](PHOTO_MODEL_REVIEW.md), [selected photo sources](PHOTO_REFERENCES.json) and [dimension references](MODEL_REFERENCES.md).
- Compact race HUD with optional vehicle status, pit strategy and standings/map.
- Manual driving and AI handover, timed race results and day-night cycles.
- Up to 40 cars with Performance, High and Ultra graphics settings.
- Browser-local records and settings; no account or API key required.

## Run locally

Node.js 22 or later is recommended. No dependency installation is needed.

```sh
npm run serve
```

Open http://127.0.0.1:4173/ in a WebGL 2 capable browser.

## Verify and deploy

```sh
npm run check
npm test
```

Pushes to `main` run module checks, 25 endurance tests, vehicle render checks and Chromium UI checks, then publish `dist/` through GitHub Actions to the same Pages address.

## Controls

W / S or Space: accelerate / brake. A / D: steer. V: AI handover. C: camera. P: pit request. Q: radio. E: Evo boost. R: recover. T: tow. H: vehicle status. Esc: close an open drawer / pause.

See [the game guide](dist/ENDURANCE.md) for details and [audio credits](dist/audio/CREDITS-R2.md) for source licences. Procedural vehicle models and game performance values are simplified interpretations, not official CAD or homologation data.

Based on [APEX Circuit Studio](https://github.com/rbals100317/apex-circuit-studio).
