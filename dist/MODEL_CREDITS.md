# APEX Endurance — authored vehicle models, edition 7

The following **eight cars** use externally authored, individually licensed 3D assets. The other 21 cars retain the edition 5 photo-reference meshes. This is not a claim that every car has been replaced or that a numerical visual-quality score has been achieved.

## Credits and licences

| In-game vehicle | Original work and authors | Asset licence |
| --- | --- | --- |
| BMW M4 GT3 EVO | [2025 BMW M4 GT3 EVO G82](https://sketchfab.com/3d-models/2025-bmw-m4-gt3-evo-g82-113f83dd87064697a5ec2511d280b9d5), **Ddiaz Design** | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
| Mercedes-AMG GT3 | [Mercedes-AMG GT3](https://sketchfab.com/3d-models/mercedes-amg-gt3-wwwvecarzcom-6a3f7e3455064721b74b7f0b66427a07), **Vecarz / @heynic**. Red Bull livery versions by [toddeppe](https://sketchfab.com/3d-models/mercedes-benz-amg-gt3-red-bull-83c34fe5c0d64d838bc3c5e0f2d7f56a) and [VTX](https://sketchfab.com/3d-models/mercedes-amg-gt3-red-bull-racing-035f061cb6624effbc483d5f9b5ecaba). | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
| Porsche 963 | [Porsche 963 LMDH Hypercar](https://sketchfab.com/3d-models/porsche-963-lmdh-hypercar-d786aa263a804254aa92543dda11dba0), **kilianhoffmann13** | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Porsche 911 GT3 R (991.2, 2019) | [Porsche - 911 GT3 R 2019](https://sketchfab.com/3d-models/bd46472ba1244653810e4e03f219af1a), **mrDiG**; [public Objaverse copy](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-019/bd46472ba1244653810e4e03f219af1a.glb) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Audi - R8 GT3 LMS | [Audi - R8 GT3 LMS](https://sketchfab.com/3d-models/80d3f346956b43cebcab72d25ac3e81e), **mrDiG**; [public Objaverse copy](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-154/80d3f346956b43cebcab72d25ac3e81e.glb) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Audi R18 e-tron quattro (2012) | [AUDI R18](https://sketchfab.com/3d-models/3a5f4938e662429b8633120aa62805a4), **Godheim**; [public Objaverse copy](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-032/3a5f4938e662429b8633120aa62805a4.glb) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Porsche GT1 | [Porsche GT1](https://sketchfab.com/3d-models/9294d4ba9b5041df80efe7fcb20db024), **VoxelWolves**; [public Objaverse copy](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-043/9294d4ba9b5041df80efe7fcb20db024.glb) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Porsche 919 Hybrid 2017 | [Porsche 919 Hybrid 2017](https://sketchfab.com/3d-models/b4ca76b4b83e4d84b1e1a994e79140f3), **mudkipz321**; [public Objaverse copy](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-061/b4ca76b4b83e4d84b1e1a994e79140f3.glb) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

The five additional models are downloaded without authentication from AllenAI's public Objaverse dataset. Individual authorship, CC BY labels, source byte sizes and SHA-256 hashes are pinned in `scripts/open-model-sources.json`; the dataset's collection licence does not substitute for those individual asset licences. Source geometry was reviewed before inclusion. The Porsche 911 is the 2019 generation, and the Audi R18 is the early 2012 e-tron body; the catalogue years now reflect those visual variants. The Toyota low-poly candidate and the unverified Lamborghini source were not included.

APEX changes to the five CC BY models: removed presentation scenery; normalized car coordinates without distorting proportions; separated actual wheel meshes and pivots; retained original UVs, colour artwork and material maps; restored opaque rendering and depth writes for the R18 body atlas; reduced excessive surface subdivisions; generated three distance levels; integrated the existing damage and steering systems. These derivatives remain CC BY 4.0. No driver or oversized supplemental racing seat is added.

The publicly distributed rigged versions were obtained from [LibreCorsa](https://github.com/librecorsa/librecorsa/blob/main/CREDITS.md). Its contributions include wheel/steering separation, reorientation, texture resizing and, on the Porsche, mesh reduction and a replacement livery. Only the three explicitly Creative Commons licensed, unsealed car models were used. No LibreCorsa engine recordings, tyre-art packs, restricted models, circuits or application source code were incorporated.

APEX modifications: imported into **Blender 4.5.9 LTS**, separated body triangles into damage assemblies while retaining UVs and materials; generated medium and distant mesh reductions; exported glTF 2.0; deduplicated and meshopt compressed assets; gave the Porsche painted skin a 3 mm clearance from its carbon backing; integrated independent steering, wheel rotation, suspension damage and body deformation. The BMW and AMG derivatives remain **CC BY-NC-SA 4.0**, including the noncommercial and share-alike requirements. The Porsche derivative remains **CC BY 4.0**. These asset licences do not replace the separate application-code licence. No endorsement by the original authors, manufacturers, teams or sponsors is implied.

## Rebuilding

See `scripts/decode-models.mjs`, `scripts/prepare-studio-models.py` and `scripts/pack-studio-models.mjs` in the source repository. `scripts/studio-review.mjs` renders the actual in-game meshes, rather than promotional or AI-generated images.

Bundled loader code is Three.js r170 (MIT); meshoptimizer decoder is MIT. Their notices are in `vendor/THREE-LICENSE.txt` and `vendor/MESHOPT-LICENSE.md`.
