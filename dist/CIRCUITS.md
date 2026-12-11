# APEX Endurance — circuits, edition 8

The race menu now offers 14 circuits. Six have been added: Fuji Speedway,
Laguna Seca, Mount Panorama (Bathurst), Imola, Portimão and Road America.
Spa, Red Bull Ring and Le Mans have also been rebuilt using geographic traces.

| Geographic layout | Game lap length |
| --- | ---: |
| Fuji Speedway | 4.563 km |
| Laguna Seca | 3.602 km |
| Mount Panorama | 6.213 km |
| Imola | 4.909 km |
| Portimão | 4.653 km |
| Road America | 6.515 km |
| Spa-Francorchamps | 7.004 km |
| Red Bull Ring | 4.318 km |
| Le Mans — Circuit de la Sarthe | 13.626 km |

Monza, Yas Marina, Nordschleife, Silverstone and Singapore remain the existing
game interpretations. These tracks are not laser scans. Geographic paths are
resampled and scaled to the listed lap lengths; terrain-tile elevations are
smoothed estimates. Road widths, runoff, pit lanes, scenery, grandstands and
landmarks are authored for gameplay and are not exact venue surveys.

The expanded tracks include a continuous terrain mesh, distinct landscape colours,
corner gravel, name boards, covered seating, marshal posts and paddock buildings.
Geometry is shared and batched to limit draw calls. Distant car LODs remain enabled.

## Open data and attribution

Track geometry © [OpenTrackData](https://github.com/chendo/opentrackdata), derived
from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
Elevation: [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/).
The adapted geographic database is offered under **ODbL 1.0**:
[download layouts-v8.json](assets/circuits/layouts-v8.json),
[source attribution](assets/circuits/ATTRIBUTION.md),
[licence notice](assets/circuits/LICENSE-ODbL.txt),
[full ODbL licence](https://opendatacommons.org/licenses/odbl/1-0/).

Plan traces for Spa, Red Bull Ring, Imola and Portimão also use
[bacinger/f1-circuits](https://github.com/bacinger/f1-circuits) (MIT;
[licence](assets/circuits/LICENSE-MIT.txt)). Conversion is reproducible with
`scripts/import-circuits-v8.py`; its data audit is in
[build-audit.json](assets/circuits/build-audit.json).

Terrain triangulation uses Delaunator 4.0.1 by Mapbox (ISC;
[licence](vendor/delaunator-LICENSE.txt)).
