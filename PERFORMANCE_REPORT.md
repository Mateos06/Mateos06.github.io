# Performance report

The audit recorded separate Chromium hardware and software passes for all 44 GLBs. Three.js r187 used Chromium 159.0.8154.59, WebGL 2 at DPR 1, an RTX 3050 6 GB laptop GPU via ANGLE/D3D11, and a separate SwiftShader pass. Each model ran at 760 × 490 and 360 × 460. The camera fitted the object, and a PBR environment and direct lights were active. These are local development measurements.

Fetch is the asset's loopback HTTP request and body read with caching disabled. Decode includes the glTF parse, decompression and embedded image decode. First draw includes first-use shader compilation and transfer work after parsing. Loader and shader caches were shared across the suite, so first-draw order affects the numbers. Steady timings show the median and the 95th percentile of 13 synchronized render samples after warm-up. The longer animations were sampled separately to test actual motion. These timings exclude final site compositing, input work, streaming network latency, mobile battery and thermal constraints and browser-specific behavior outside the tested Chromium build.

## Main variants

MB is decimal. Calls are actual renderer submissions in the preview, including any transmission pass. First draw and steady timings are in milliseconds. Full rows with image counts, GPU identifiers, bounds and test results for all 44 files are attached. [Hardware measurements](asset-sources/audit-evidence/browser-hardware.json) · [Software measurements](asset-sources/audit-evidence/browser-software.json)

| File | MB | Unique tris | Draw calls | GPU fetch / decode | GPU first draw | GPU wide p50 / p95 | GPU narrow p50 / p95 | Software narrow p50 / p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mechanical-helmet-mobile.glb | 0.30 | 4,332 | 21 | 3.6 / 15.2 | 143.7 | 0.4 / 0.5 | 0.3 / 0.5 | 0.3 / 0.6 |
| mechanical-helmet.glb | 1.75 | 6,796 | 21 | 7.6 / 19.3 | 117.2 | 0.2 / 0.3 | 0.2 / 0.4 | 0.1 / 0.3 |
| intelligence-assistant-widget.glb | 0.47 | 15,842 | 31 | 4.5 / 8.5 | 219.5 | 0.2 / 1.1 | 0.3 / 0.3 | 0.3 / 1.9 |
| intelligence-assistant.glb | 0.82 | 34,928 | 34 | 8.0 / 9.4 | 249.0 | 0.6 / 1.0 | 0.6 / 0.8 | 0.2 / 0.4 |
| intelligence-engine-mobile.glb | 1.08 | 49,432 | 112 | 31.9 / 13.0 | 177.5 | 0.6 / 1.3 | 0.5 / 1.3 | 0.5 / 0.7 |
| intelligence-engine.glb | 2.02 | 101,012 | 428 | 10.0 / 23.3 | 995.6 | 3.4 / 3.9 | 3.5 / 8.1 | 2.3 / 4.4 |
| mechanical-colliders.glb | 0.12 | 1,556 | 78 | 4.0 / 3.5 | 64.9 | 0.3 / 0.5 | 0.3 / 0.4 | 0.2 / 0.3 |
| mechanical-library-mobile.glb | 1.60 | 56,844 | 77 | 9.2 / 14.1 | 243.6 | 0.5 / 1.0 | 0.3 / 0.6 | 0.7 / 1.7 |
| mechanical-library.glb | 2.66 | 93,686 | 152 | 11.5 / 28.5 | 1015.1 | 0.7 / 1.1 | 0.6 / 0.8 | 2.0 / 3.7 |
| project-display-mobile.glb | 0.42 | 14,582 | 67 | 4.4 / 6.3 | 452.1 | 0.5 / 0.9 | 0.5 / 0.9 | 1.1 / 1.6 |
| project-display.glb | 0.85 | 34,934 | 67 | 22.7 / 5.2 | 40.8 | 0.4 / 1.0 | 0.4 / 0.6 | 1.5 / 1.9 |
| robotic-arm-mobile.glb | 0.54 | 39,992 | 71 | 4.4 / 48.8 | 331.7 | 0.4 / 0.6 | 0.3 / 0.5 | 1.0 / 1.5 |
| robotic-arm.glb | 0.88 | 80,236 | 150 | 5.6 / 20.7 | 495.6 | 0.7 / 1.0 | 0.8 / 1.5 | 1.7 / 2.2 |

## Bottlenecks and corrections

- **AUREL desktop** rendered 428 submissions for a 214-primitive model because transmission adds a scene pass. Mobile uses 112 draw calls and 49,432 triangles. The full mesh should be opt-in for solo inspection on suitable hardware.
- **KESTREL mobile** dropped from 140 to 71 submissions after the smoked payload cover switched to alpha blending. In the paired software runs, first draw changed from 426.7 to 212.3 ms. First-draw values vary with cache and shader history, so use the call-count reduction as the stable measurement. Both tiers retained all seven clips.
- **Mechanical library** combined mobile reduced delivery from 2.66 MB to 1.60 MB, triangles from 93,686 to 56,844 and calls from 152 to 77. For single parts, desktop exports range from 500–753 KB and mobile exports from 194–326 KB. The mobile catalog maps geometry to scalar PBR with no embedded images. Request individual parts for interactive arrangements and instance repeated opaque meshes.
- **Workshop** modules total 25,069 triangles and 1.10 MB. Shell and entrance total 379,632 bytes. The seven-module run with four anchored lower-tier exhibits recorded 288 actual render calls at the tested camera. Stage modules separately and keep only relevant exhibits active. [Composite test](asset-sources/audit-evidence/workshop-composite.log)
- **Textures** the 65 shared color and PBR files are available independently. At 1024 × 1024, one uncompressed RGBA8 texture consumes about 5.33 MiB with a full mip chain regardless of its transfer size. A three-map set can approach 16 MiB before GPU compression. Existing GLBs carry their own textures where required. Upload material maps on demand.

## Delivery budget

The allowlist contains 151 files totaling 52.13 MB, including optional films and texture sets. It is the full catalog rather than a route preload list. The 42 publishable GLBs include the optional collision-debug model and exclude the two held helmet variants. A starting route target is a single WebP poster, a single low-tier GLB and shared decoder assets after interaction. Stream the workshop entry before its exhibits. Favor the 0.47 MB LUMEN widget and individual mobile kit parts for repeat use. Pre-warm shaders off the critical interaction path when profiling shows a first-draw stall. Set the final frame budget after testing the full website on the physical devices listed in the quality audit.
