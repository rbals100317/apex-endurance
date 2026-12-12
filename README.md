# APEX Endurance

Multiclass endurance racing built on APEX Circuit Studio: 38 cars across 10 classes, from Group C legends to the Porsche 919 Hybrid Evo.

[Play APEX Endurance](https://rbals100317.github.io/apex-endurance/)

[Download source GLBs and editable Blender projects](https://rbals100317.github.io/apex-endurance/models.html)

## Features

- Six new models for Edition 10 include the 9X8, McLaren 650S GT3, RX-7 IMSA GTO, Alfa Romeo 33 TT 12, Dome Zero RL80 and Toyota 7. The Toyota GT-One and Ford Mustang GT3 now use imported TS020 and No. 77 models.

- Audi R8 LMP, Lamborghini Murciélago R-SV GT1 and Ferrari 458 Italia GT2 added with licensed authored meshes.
- Legacy Formula, IndyCar, Formula E, AETHER and custom-builder modules removed; 919 Evo retained.

- Hypercar, LMP2, GT3, Endurance GT, Classic, GT4, Group C, GT1 / LMGTP, LMP1 and Unlimited grids.
- 14 selectable circuits, including Fuji, Laguna Seca, Bathurst, Imola, Portimão and Road America. [Layout data and credits](dist/CIRCUITS.md).
- Full-footprint scenery clearance protects the main road and pit lane; terrain triangles stay below the road. Fuji pit gantry posts relocated, Nordschleife terrain smoothed, roadside forests and Singapore facades improved.
- 919 Evo receives an authored 919-based aero adaptation.
- Geographic layouts, estimated elevation, continuous terrain, gravel beds, corner signage, grandstands and paddocks.
- Shared base tyre grip raised by 8% over Edition 9; wet tyres, wear, off-road grip and vehicle class differences still apply.
- Fuel, tyre wear, driver fatigue and driver changes during pit service.
- Progressive engine overheating, coolant/oil leaks, brake fade and recoverable pit repairs.
- 38-car catalogue with 32 Blender model adaptations, including a 2020 McLaren 720S GT3 adapted for the Evo. The other six retain the photo-reference shells. [Exact model credits and adaptation limits](dist/MODEL_CREDITS.md).
- Motorworks-inspired rounded shoulders, integrated window frames, recessed ducts and clear lamp covers.
- 39 distinct J-pop singer names for AI competitors, shared by standings and results.
- Published Mazda/Nissan/ORECA/919 dimensions, curved panel returns, original livery geometry and reduced distant detail.
- [Photo model review](PHOTO_MODEL_REVIEW.md), [selected photo sources](PHOTO_REFERENCES.json) and [dimension references](MODEL_REFERENCES.md).
- Compact race HUD with optional vehicle status, pit strategy and standings/map.
- Manual driving and AI handover, timed race results and day-night cycles.
- Up to 40 cars with Performance, High and Ultra graphics settings.
- Browser-local records and settings; no account or API key required.

## Run locally

Node.js 22 or later is recommended. The application itself has no install step. For the authored models, download the verified-site artifact from a successful Actions build and copy its assets/studio directory into dist/assets/studio, or follow the Blender model build in .github/workflows/pages.yml. Without those files the showroom reports a model load failure.

```sh
npm run serve
```

Open http://127.0.0.1:4173/ in a WebGL 2 capable browser.

## Verify and deploy

```sh
npm run check
npm test
```

Pushes to `main` run module checks, endurance/circuit tests, vehicle render checks and Chromium UI checks, then publish `dist/` through GitHub Actions to the same Pages address.

## Controls

W / S or Space: accelerate / brake. A / D: steer. V: AI handover. C: camera. P: pit request. Q: radio. E: Evo boost. R: recover. T: tow. H: vehicle status. Esc: close an open drawer / pause.

See [the game guide](dist/ENDURANCE.md) for details and [audio credits](dist/audio/CREDITS-R2.md) for source licences. Procedural vehicle models and game performance values are simplified interpretations, not official CAD or homologation data.

Based on [APEX Circuit Studio](https://github.com/rbals100317/apex-circuit-studio).
