# GT3 models and references

The existing Porsche 911 GT3 R is joined by Lamborghini Huracán GT3 EVO2 and BMW M4 GT3 EVO. Each has separate body proportions, lamps, grille/intakes, roof, wing supports, engine placement, cockpit camera, drivetrain tuning and a 46-part damage diagram. All have three LODs and shared material/geometry batching.

These are original, simplified procedural models, not manufacturer CAD, licensed scans or exact reproductions. Manufacturer photographs informed the distinctive shapes; no claim of reviewing 200 photographs per car is made. Game maximum speeds and acceleration are deliberately boosted arcade values, not real specifications or BoP values.

References:
- Lamborghini: https://www.lamborghini.com/en-en/motorsport/motorsport-models/huracan-gt3-evo2
- BMW: https://www.bmw-m.com/en/fastlane/motorsport/race-cars/bmw-m4-gt3-evo.html
- Porsche: https://newsroom.porsche.com/en_US/2022/motorsport/porsche-911-gt3-r-generation-992-customer-racing-car-premiere-29222.html

The Porsche uses a rear flat-six layout, Lamborghini a mid-mounted V10, BMW a front inline-six turbo layout. Their RPM bands, firing frequencies, harmonics and pitch differ. The existing two recorded engine loops remain shared sources; they are not recordings of these specific three cars. See audio/manifest.json for recording provenance.

WEC/GT3 timing calibration and its transfer limits are documented in TELEMETRY.md. BMW timing data is from the 2024 M4 GT3, before the EVO variant. Timing calibration is not pedal telemetry or neural training.

## Expanded garage — v30

The five category tabs now expose 13 playable vehicles. The original save IDs remain valid.

| Category | Vehicles |
| --- | --- |
| F1 | APX Formula |
| INDYCAR | Dallara IR-18-inspired aeroscreen model |
| FORMULA E | GEN3 Evo-inspired electric model |
| WEC | Original APX LMH-01, Ferrari 499P, Toyota GR010 HYBRID, Cadillac V-Series.R |
| GT3 | Porsche 911 GT3 R, Lamborghini Huracán GT3 EVO2, BMW M4 GT3 EVO, Ferrari 296 GT3, Mercedes-AMG GT3, Aston Martin Vantage GT3 |

The additions have separate geometry, wheelbase/proportions, aero/lamps/intakes, cockpit eye and powertrain tuning. The IndyCar has a curved transparent aeroscreen and exposed suspension. GEN3 Evo has an arrow-shaped front body, rear wheel fairings and low rear aero planes rather than an F1 rear wing; its damage labels identify the motor/inverter, reduction gear and thermal duct. It uses a single-speed electric powertrain with a synthetic motor/regeneration voice and silences the combustion sample loops. Battery energy strategy, real FE attack-mode rules and full hybrid energy systems are not simulated.

The added GT3 bodies distinguish mid/rear/front engine layouts, lamp signatures, grille shapes, rearward cabins, roof scoops and wing supports. New WEC bodies have independent nose/fender ducts, roof intake, dorsal fin, lamp patterns and V6/V8/hybrid hardware beneath removable covers. The graphics pass adds clearer clearcoat highlights, a baked HDR softbox environment and contact shadow in the garage, and more structured track-side sky reflections. Three LODs and part batching remain in racing; the garage builds only the visible category and uses one preview LOD.

AI data scope: original Porsche/Lamborghini/BMW retain their included manufacturer timing calibration. New WEC Ferrari/Toyota/Cadillac use the matching manufacturer entries already present in the Spa timing dataset. The new GT3 models, IndyCar and Formula E use dedicated game controller tuning; no new telemetry was acquired or training claimed for them. Q → 7 identifies controller-only cases. All performance numbers are game balance values.

Additional primary references consulted:
- IndyCar chassis/aeroscreen overview: https://www.indycar.com/Fan-Info/INDYCAR-101/Additional-Updates
- Honda IndyCar machine: https://honda.racing/indy-car-series/machines/car-specifications
- FIA GEN3 Evo: https://www.fia.com/news/formula-e-and-fia-unveil-gen3-evo-race-car-capable-0-60mph-just-182s
- GEN3 Evo body reference: https://www.mclaren.com/racing/formula-e/2024/all-you-need-to-know-about-formula-es-gen3-evo-era/
- Ferrari 499P: https://www.ferrari.com/en-EN/hypercar/ferrari-499p
- Toyota GR010: https://toyotagazooracing.com/wec/cars/2025/
- Cadillac V-Series.R: https://www.cadillac.com/racing/imsa
- Ferrari 296 GT3: https://www.ferrari.com/en-EN/competizioni-gt/296-gt3
- Mercedes-AMG GT3: https://www.mercedes-amg.com/en/mercedes-amg-gt3
- Aston Martin Vantage GT3: https://www.astonmartin.com/en-us/our-world/news/2024/2/12/state-of-the-art-aston-martin-vantage-gt3-spearheads-new-era-in-top-flight-gt-racing

## Surface and cockpit fit update — v31

All 13 cars receive curved shoulder/pillar surfaces, revised wheel construction and less metallic paint/clearer glazing. All six GT3 bonnets have recessed louvred openings in the mesh. Single-seater protection is rebuilt around the tub mounts and virtual helmet: F1/FE use individually fitted halo paths; IndyCar keeps its wrap-around aeroscreen. The previous FE whole-assembly Y scale is removed. In-game protection tops are about 1.194 m / 1.129 m / 1.143 m for F1 / Indy / FE; they are visual model coordinates rather than certified dimensions. Cockpit eyes and helmets were lowered together and checked with forward rays. The original APX prototype roof/intake and internal cages were brought into proportion as well.

Additional fit references: Mercedes' halo/cockpit overview (https://www.mercedesamgf1.com/news/insight-introducing-the-halo), W15 presentation (https://www.mercedesamgf1.com/cars/2024), IndyCar's updated aeroscreen (https://www.indycar.com/news/2024/04/04-16-new-aeroscreen), and FIA's GEN3 Evo presentation already listed above. Existing manufacturer body references remain the basis for the original GT3 shapes. No claim of exhaustive photographic measurement or a photo-exact replica is made.

## v32 surface and presentation pass

All 13 models now use shared microtextured lacquer/rubber finishes, finer carbon, and competition number boards. The assigned AI paint colours are retained. Closed cars have curved laminated glazing/ceramic borders and swept solid splitters; generic intake meshes use dark hexagonal cells. Model-specific mechanical parts, real vent openings and damage ownership remain separate at all LODs. The garage and race renderer share a bounded HDR/local-AO finish, with a direct-render performance fallback. These remain procedural approximations; no new scans, CAD models or photographs are claimed. See RELEASE-v32.md for verification and the current browser WebGL limitation.

## AETHER X-1 APEX — v33

The user's supplied multi-view black-carbon/gold concept is the independent **AETHER / ULTIMATE** category. It has bespoke 5.2 m bodywork, a 3.05 m axle spacing, a central canopy/cockpit, active rear airbrake and 56 separately owned assemblies, including W16, four turbos, four electric motors, battery and ERS/inverters. View it through the same front/rear/cockpit/exploded selectors. Q → 7 gives live hybrid power/energy; I shows the part layout.

The original 2,500 PS / 40 kWh / 1,000 V concept values are retained. The 560 km/h unrestricted game tune is distinct from the sheet's 420 km/h+ safe-mode target. Acceleration, grip, ABS and spin suppression are deliberately exaggerated arcade behavior. Severe damage still matters. This is a procedural interpretation, not a scanned replica, homologated vehicle or engineering simulation. See RELEASE-v33.md for the full implementation and verification limits.

## AETHER ATTACK and model finish — v34

AETHER's centre shell is now an open tub below the steering wheel, with a real low floor, titanium ribs and visible footwell/pedals. All fourteen close-range models receive physically sized bevels on suitable hard parts, revised carbon/lacquer, and independently heated/cooled brake discs. High/Ultra add broad HDR highlight bloom and a single periodically updated player paint reflection probe; Performance retains the direct path and lower-cost distance LODs remain.

**E / ATTACK button (v35):** KERS starts at 100%, drains **1 percentage point per second** while active, and automatically switches off at 0%. No fixed duration or cooldown; switch off/on immediately with E if at least 1% remains. Braking at speed restores up to 6 points/s; strong actual cornering restores up to 3 points/s, with combined recovery capped at 8 points/s and reduced by damaged hybrid components. Stationary steering, flight, spin/rejoin and off-track yaw cannot earn the corner bonus. Charging works while ATTACK is on, offsetting its drain. Green-flag track running is required for deployment.

The KERS deployment reserve is an arcade 0–100 gauge separate from the 40 kWh physical pack. Corner recovery is a requested game bonus and does not create physical battery kWh; actual brake KERS and motor battery consumption remain accounted for by the hybrid controller. The HUD shows reserve, net charge/use rate and a filling bar; the cockpit and Q → 7 also report reserve. Power/speed/grip boosts from v34 remain. CPU tests cover exact drain, zero/full bounds, recharge/reuse, production movement, component limits and inhibition. GPU appearance/FPS remain unverified because browser WebGL is disabled.

## Manual braking and aero — v36

All cars and chassis setups now have 25% more aerodynamic downforce. Player corner/crest automatic braking, including AETHER's special corner slowdown, is removed in SUPER, easy and direct steering. The player must brake for corners and hills; the guide only advises. Steering stabilization remains, as do AI braking decisions, pit automation/speed limits and race-flag restrictions. KERS therefore recovers from actual driver braking and real corner load, without an assisted brake creating extra charge.

## KERS deployment correction — v37

ATTACK draws from the displayed KERS reserve, including when the ordinary hybrid pack is empty. It no longer rejects a charged reserve because of a hidden normal-battery SOC check. KERS-powered motor output is counted separately and uses the existing percentage drain; outside ATTACK, ordinary assistance continues to consume the 40 kWh pack. Cockpit `PACK` and Q → 7 distinguish the normal battery from the KERS deployment reserve. Hardware damage and race/pit restrictions still apply.

## Cinematic circuit presentation — v38

Car paints now reflect a shared HDR bake of the same layered clouds/sun used in the visible sky, with the existing local player probe for nearby objects. Revised sunlight, shadow snapping, aggregate PBR circuit/pit surfaces, variable wet-film reflections, branched foliage/palms, roadside grass, edge smoothing and depth-tested camera motion blur improve scene presentation. These remain original procedural models/materials; no new scans or licensed car meshes are claimed. Performance mode retains a lighter path. Browser GPU output/FPS remain unverified because managed-browser WebGL is disabled; source RELEASE-v38.md documents the implementation and checks.

