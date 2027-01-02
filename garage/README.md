# STANCEBOUND — Interactive detailing studio

The garage is an independent static WebGL experience. The entry is a rendered preview; it makes no 3D asset requests until the visitor enters. All runtime JavaScript, models and textures are served locally, with no customer-data collection or paid API. The rest of STANCEBOUND is unaffected.

## Controls
- Exterior front, side and rear presets, plus driver and seat/cabin fixed-position look-around, bonnet and boot presets. Drag/pinch or use keyboard arrows and +/-; use camera buttons when 3D navigation is not comfortable.
- Independent opening doors, bonnet, boot and illuminated light toggle, reset, six service stops, illustrative road-film, swirl, wheel-dust and lens-haze comparisons, verified links to existing quote/headlight routes.
- Mobile, Balanced and Ultra change geometry/texture resolution, shadow/reflection resolution and render scale. Ultra adds a real CC0 studio HDRI on paint and 1K leather maps. Respect reduced motion and provide an accessible, lightweight **image tour** if 3D fails or the visitor chooses it. Ten self-hosted stills are actual renders of the model, loaded only when selected.

## Assets and limits
Base car: **Nissan GTR R35 by Ciasny**, [original model](https://sketchfab.com/3d-models/nissan-gtr-r35-51c912a8310c4e00a82ad7673d84228a), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Exterior adapted and optimized, locally constructed illustrative interior, engine and boot. This is not an engineering-accurate replica, a customer vehicle photograph or a promise of scratch/stain removal. Existing STANCEBOUND studio model retained, with adapted lighting and geometry batching. Leather026 (roughness remapped for automotive leather and locally perforated insert) from [ambientCG](https://ambientcg.com/a/Leather026) and Studio Small 08 from [Poly Haven](https://polyhaven.com/a/studio_small_08) are CC0; sources in `textures/SOURCE.txt`. Three.js 0.170.0 MIT; meshoptimizer decoder MIT; licenses in `vendor/`.

Original GT-R is around 24 MB. Optimized variants retain named meshes for panel pivots: Mobile (2.57 MB, 278,565 triangles), Balanced (3.48 MB, 435,021 triangles), Ultra (3.97 MB, 566,475 triangles). Mobile and Balanced use smaller leather textures. Physical hardware, browser and GPU affect the actual frame rate; Ultra is not intended for every phone.

## Maintaining the model variants
`cd garage/tools && npm ci && npm run build-models` uses the existing `gtr_ultra.glb` and writes the compressed variants into `garage/models`. It uses glTF-Transform, meshoptimizer and sharp. Source GLB remains unchanged. Serve repository root with a static web server (e.g. Python `http.server`), then open `/garage/`. JS modules require HTTP(S), not file://. Test at desktop and phone sizes, inspect all panel pivots, both camera styles, graphic-quality reloading, lighting, comparison, reduced motion and fallback. Run `node garage/tools/verify-assets.mjs` from repository root to verify model names, required assets and the import-map CSP hash. No customer records or API keys are needed.
