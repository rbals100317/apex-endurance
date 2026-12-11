# APEX engine audio credits

The R1 fallback uses two downloaded, recording-derived engine textures with RPM-dependent playback, load blending and original synthesis. They are generic recordings, not recordings of the exact Formula / Hypercar / GT3 models depicted in the game.

## engine-idle.wav
- Author: domasx2
- Title: racing car engine sound loops (loop_0.wav)
- Source: https://opengameart.org/content/racing-car-engine-sound-loops
- Download: https://opengameart.org/sites/default/files/loop_0.wav
- License: CC0 1.0 — https://creativecommons.org/publicdomain/zero/1.0/
- The author states that these replacement loops use a public-domain car-start recording from pdsounds.org. The earlier licensing discussion refers to the replaced version.

## engine-load.wav
- Author: qubodup
- Title: Car Engine Loop 96kHz, 4s
- Source: https://opengameart.org/content/car-engine-loop-96khz-4s
- Download: https://opengameart.org/sites/default/files/engine-loop.7z
- Selected license: Creative Commons Attribution 3.0 Unported — https://creativecommons.org/licenses/by/3.0/
- The author recorded and processed the car engine. Uses engine-loop-1-normalized.wav from the archive.

Both assets modified for APEX: mono conversion where applicable, high-pass filtering, 45 ms overlap at loop seam, level normalization, PCM 16-bit export. Runtime changes pitch, gain and filters. No author endorsement is implied. Source/output checksums and measurements: manifest.json. Downloaded 2026-10-20.

## R2 recording expansion

Additional 11 family engine and backfire assets: [full credits and licenses](CREDITS-R2.md), [provenance and checksums](manifest-r2.json). These supersede the two generic layers when available.

