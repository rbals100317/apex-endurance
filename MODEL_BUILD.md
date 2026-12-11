# Authored car pipeline

Edition 6 replaces **BMW M4 GT3 EVO, Mercedes-AMG GT3 and Porsche 963** with credited authored models. The remaining 26 cars keep their earlier procedural meshes. Exact attribution and asset restrictions: [MODEL_CREDITS.md](dist/MODEL_CREDITS.md).

The generated assets are built into the Pages deployment, not committed as repeated large binaries. Source files are pinned by SHA-256 and downloaded only from the explicitly licensed public distributions. A source change fails the build. The deployment uploads the verified build artifact, so it cannot accidentally publish an asset-free checkout.

Reproduce from the repository root:

```sh
npm install --prefix ../work/model-tools --no-save --package-lock=false three@0.170.0 meshoptimizer@1.3.0 @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 @gltf-transform/functions@4.5.1
node scripts/fetch-studio-sources.mjs
node scripts/decode-models.mjs
blender --background --factory-startup --python scripts/prepare-studio-models.py -- ../work/models-source ../work/studio-built
node scripts/pack-studio-models.mjs
node scripts/studio-assets-manifest.mjs
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/studio-check.mjs
node scripts/studio-review.mjs
```

Use Blender **4.5.9 LTS**. The build retains editable high-detail `.blend` files in `../work/studio-built`. Each car has separate wheel pivots, UV-preserving damage assemblies and three levels of detail. Runtime code expands quantized vertex attributes to floats **before** applying transforms, preventing the clipped body/roof corruption caught by the model bounds test.

The BMW and AMG derivatives are noncommercial, share-alike assets (CC BY-NC-SA 4.0); the Porsche is CC BY 4.0. See the credits before reusing them in a commercial game.
