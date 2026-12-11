# E5 photo rebuild

All 29 catalog models now use the supplied vehicle photo collection. See [the per-car review](PHOTO_MODEL_REVIEW.md) and [selected source photographs](PHOTO_REFERENCES.json). Earlier E3/E4 notes below document the previous construction and dimensional sources.

# Vehicle model references — E4

## Motorworks surface review

This revision uses the user's [APEX Motorworks](https://github.com/rbals100317/apex-motorworks/tree/34023f204075d87da413b0a897fe0d9a0e36a736/src) as the design and construction reference. In particular, `vehicle-layout.js`, `bodywork.js`, `surface-kit.js`, `greenhouse.js` and `exterior-fascia.js` informed the shared panel boundaries, rounded shoulders, recessed side glazing, aperture walls and curved bumper construction. Endurance retains its own vehicle dimensions, damage groups and distance LODs.

- Replaces flat side strips with a curved cross-section and continuous wheel-arch returns.
- Connects roof, glass, window surrounds and shoulder infill along shared boundaries.
- Gives side and bumper intakes real openings, recessed walls and backing surfaces.
- Adds clear lamp covers, corrects mirror/wing attachments and joins the fin to the deck.
- Preserves the 15 individual car profiles below; the existing 14 modern shells are also covered by geometry and optional full-catalog render checks.

## Real-car reference profiles

The 15 additions now have individually authored body shells, rather than a donor car with appended trim. Geometry is shared only at the surface-kernel level: each variant defines its own dimensions, axle spacing, roof stations, nose, deck, lamp assembly, wing and side treatment.

These are original procedural game meshes informed by the following source material, not scans or manufacturer CAD. Manufacturer photographs are inspection references only and are not included in the deployed assets. Track values, roof/cowl stations, wing settings and surface curvature are artistic approximations unless specifically identified as published below. Race performance remains authored game balance.

| Model / reference variant | Source | Applied cues / dimensional evidence |
| --- | --- | --- |
| Mazda 787B, 1991 | [Mazda specifications and photograph](https://www.mazda.com/en/experience/mspr/motorsports/lemans/mazda787b/) | Published 4.782 × 1.994 × 1.003 m, 2.662 m wheelbase and 1.534 / 1.504 m tracks. Low canopy, paired lamps in frontal covers, broad fender shoulders, green/orange paint geometry. |
| Nissan R92CP, 1992 | [Nissan Heritage Collection](https://www.nissan-global.com/EN/HERITAGE_COLLECTION/Nissan_R92CP_1.html) | Published 4.800 × 1.990 × 1.100 m, 2.795 m wheelbase, 1.600 / 1.560 m tracks. Tall outer lamp pockets, white nose field and high rear wing. The reference photograph is the YHP car; game numbering is retained. |
| Porsche 919 / 919 Evo, 2017 / 2018 | [Porsche technical comparison and gallery](https://newsroom.porsche.com/en/motorsports/porsche-919-hybrid-evo-top-5-series-technical-check-16834.html) | Published Evo 5.078 m length versus 4.650 m WEC car; 1.900 m width, 1.050 m height. Separate narrow LMP1 body, fin and red/white paint. Evo removes headlamps and uses extended aero and deep endplates. Wheelbase and track are model-fitting estimates. |
| ORECA 07, 2017 | [ORECA media kit](https://www.oreca.com/wp-content/uploads/2017/04/ORECA07_MediaKit_EN.pdf) | Published 4.745 × 1.895 × 1.045 m, 3.005 m wheelbase, 1.570 / 1.550 m tracks. Narrow canopy, upright lamps, fin and roof intake. |
| Porsche 962 C | [Porsche restoration gallery](https://newsroom.porsche.com/en/2021/history/porsche-hans-joachim-stuck-962c-racing-car-reunion-35-years-26012.html) | Low wedge, forward canopy and rear deck. The restoration subject is a Supercup body, so the game is a period-inspired 962 C, not a claim to reproduce a specific Le Mans chassis. Dimensions are authored envelope values. |
| Sauber-Mercedes C9, 1989 | [Petersen museum collection](https://petersen.org/pages/petersen-vehicle/1989-sauber-mercedes-c-9) | Silver wide body, low nose and canopy, paired frontal lamps. Envelope and axle stations are approximations. |
| Jaguar XJR-9, 1988 | [Jaguar Daimler Heritage Trust](https://www.jaguarheritage.com/vehicle-collection/1988-jaguar-xjr9-le-mans-winner/) | Covered rear wheels, rounded roof, purple nose field and long deck. Envelope and axle stations are approximations. |
| Mercedes-Benz CLR, 1999 | [DaimlerChrysler launch release reproduced by Motorsport](https://au.motorsport.com/wec/news/mercedes-benz-clr-for-le-mans-presented/1746221/) | Low CL-influenced frontal lamps and grille, long overhangs and small canopy. No CLK GTR donor body. Exact envelope values are fitting estimates, not verified CAD. |
| Toyota GT-One TS020 | [Toyota design history](https://mag.toyota.co.uk/in-focus-toyota-gt-one-ts020/) · [Toyota museum photographs](https://mag.toyota.co.uk/inside-the-toyota-motorsport-museum/) | Sunken center nose, high wheel crowns, compact cockpit and long tail. Photo-derived surface stations; mixed-period museum photos are not treated as an exact 1999 livery record. |
| Porsche 911 GT1-98 | [Porsche Museum](https://newsroom.porsche.com/en/press-kits/Porsche-Museum/Porsche-911-GT1-%E2%80%9898.html) | 1998 prototype proportions, elongated lamp covers and intake roof. Does not reuse a road 911 body. Envelope values are model-fitting estimates. |
| McLaren F1 GTR Longtail, 1997 | [McLaren Longtail brochure](https://images-stag.jazelc.com/uploads/mclarenlongisland-m2e/McLaren_600LT_Product_Brochure.pdf) | Extended tail and front overhang, central driver view, roof scoop, twin round rear lamps. Uses its own shell instead of 720S bodywork. Envelope values are authored approximations. |
| Audi R18 e-tron quattro, 2014 | [Audi launch photograph AM130152](https://www.audi.com/en/images/detail/audi-r18-e-tron-quattro-6478) | Narrow cockpit and LMP1 fenders, vertical LED signature and fin. Fitting envelope uses the 4.65 × 1.90 × 1.05 m family size; wheelbase, track and detailed surface stations are approximations. |
| Porsche 718 Cayman GT4 RS Clubsport, 2022 | [Porsche launch gallery](https://newsroom.porsche.com/en_US/2021/products/porsche-718-cayman-gt4-rs-clubsport-la-auto-show-26470.html) | Short mid-engine coupe, sloped rear glass, side intakes and swan-neck wing. Road-car envelope is a fitting reference; no claim of exact GT4 homologation dimensions. |
| Mercedes-AMG GT4 | [AMG customer-racing page](https://www.mercedes-amg.com/en/mercedes-amg-gt4) | Long hood, rearward coupe cabin, vertical grille and smaller GT4 aero. Body width excludes mirrors; fitting values are not the maximum overall homologation envelope. |

## Verification

- All 29 catalog vehicles retain finite geometry, damage ownership and reduced distant LODs.
- Rebuilt models have matching rendered/physics wheelbase and per-axle track positions.
- Browser gallery renders both front three-quarter and side views for all 15 rebuilt variants.
- Race checks cover WebGL startup, driving AI, pit service, compact panels, keyboard dismissal and mobile layout.
- Deployment verification compares the published reference modules with the release commit.

The existing 14 modern Hypercar/GT3 shells are retained; the surface rebuild targets the 15 additions that previously reused their bodywork.
