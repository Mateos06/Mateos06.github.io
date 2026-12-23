# Performance report

## Integrated website — 23 December 2026

The deployment has 155 files totaling 29.87 MB, including every optional model, poster, decoder and font. The fortress models account for 13.83 MB of that and load only when a visitor enters. The initial entry `app.js` is 16,399 bytes (6,841 gzipped). Live 3D shares one Three.js bundle of 636,769 bytes (160,110 gzipped). The workshop scene adds 94,438 bytes (31,413 gzipped) and the fortress scene adds 69,008 bytes (27,494 gzipped). The entrance poster is 64,068 bytes, so the page has readable content before the renderer exists.

Chrome 159 on the local workstation (RTX 3050 laptop GPU, ANGLE/D3D11) over loopback, in a fresh context per viewport. "Ready" runs from navigation to the first live frame. The display was at 60 Hz, which caps the frame rate. Calls and triangles count every pass: shadows, ambient occlusion, reflections and the main view on desktop, the main view alone on phones.

### Workshop

| Viewport | Ready (ms) | LCP (ms) | CLS | Frame rate (fps) | Transfer (MB) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chrome 1440 × 900 | 3242 | 940 | 0 | 60.2 (display-capped) | 9.07 |
| Chrome 390 × 844 | 3467 | 740 | 0 | 60.4 (display-capped) | 7.49 |
| Chrome 820 × 1180 * | 5318 | 832 | 0.0011 | 42.8 | 8.89 |
| WebKit 390 × 844 * | 8367 | 860 | 0 | 50.8 | 7.13 |

\* Measured while three other 3D browsers shared the GPU, so these rows show function, not speed. In the two earlier runs of the day the 820-pixel view held 60 fps.

| Station | Desktop calls / triangles | Phone calls / triangles |
| --- | ---: | ---: |
| Entrance | 352 / 199k | 113 / 53k |
| Helmet | 275 / 284k | 78 / 46k |
| AUREL | 1290 / 764k | 139 / 60k |
| KESTREL | 497 / 453k | 93 / 54k |
| ATRIUM | 385 / 173k | 114 / 69k |
| Research | 110 / 27k | 29 / 13k |
| Recognition | 335 / 401k | 74 / 20k |
| JARVIS | 334 / 111k | 100 / 37k |
| Contact | 503 / 892k | 72 / 101k |

Visited exhibits stay resident as merged far-distance proxies, so geometry count rises to 565 (desktop) and 441 (phone) by Contact. Texture count stays at or below 58 and 32.

### Fortress

Nothing else was running. The display-capped column is what a visitor sees at 60 Hz. The uncapped column lifts the browser's limit to show the headroom.

| Station | Desktop 1440 × 900, capped / uncapped (fps) | 1920 × 1080 at DPR 1.5, uncapped (fps) | Phone 390 × 844 at DPR 1.6, capped / uncapped (fps) | Desktop calls / triangles | Phone calls / triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| Command terminal | 61 / 175 | 166 | 61 / 421 | 295 / 1027k | 67 / 413k |
| Data chamber | 60 / 284 | 181 | 61 / 507 | 123 / 876k | 50 / 354k |
| Intelligence laboratory | 61 / 251 | 206 | 61 / 475 | 122 / 819k | 47 / 325k |
| Computational core | 61 / 236 | 191 | 61 / 468 | 158 / 885k | 63 / 358k |
| Control room | 60 / 250 | 207 | 61 / 521 | 178 / 837k | 78 / 336k |
| Throne | 61 / 226 | 162 | 61 / 490 | 120 / 905k | 56 / 398k |
| Research archives | 61 / 289 | 199 | 61 / 645 | 103 / 479k | 38 / 234k |
| Reliquary | 61 / 221 | 201 | 60 / 495 | 212 / 612k | 69 / 283k |

"Phone" is a phone-sized window on the workstation. It says nothing about a phone's own processor. With the processor slowed 6×, the phone view held 58–60 fps. With it slowed 4×, the desktop view ran at 41–54 fps until the quality control dropped the floor reflection, then at 59–60 fps.

| Journey | Time (ms) | Transfer (MB) |
| --- | ---: | ---: |
| Direct visit to `/doom/`, desktop | 3187 to live, 5353 to the last wing | 13.50 |
| Direct visit to `/doom/`, phone view | 3268 to live, 5754 to the last wing | 9.05 |
| Enter from the workshop, first time | 7091, including the transition | |
| Enter again in the same visit | about 1,400 | |
| Return to the workshop | 3937, including the transition | |

**Slow network.** At about 1.6 Mbps and 300 ms latency on a phone viewport, the workshop station was readable and its records opened at 2.3 s, and live 3D was ready at 30.7 s. A direct visit to the fortress was live at 28.5 s. Its written records are readable from the start on a direct visit and offered by a button 13.3 s into a crossing.

**Runtime controls**
- *Adaptive quality.* On desktop, a slow device first loses the post effects (ambient occlusion and bloom), then resolution. Phones never run them. The render scale starts at min(devicePixelRatio, 1.55), or 1.35 on phones and Save-Data. A sample covers 24 drawn frames or 1.5 s, whichever comes first. The scale drops by 0.15 after two samples under 30 fps, to a floor of 0.8 (0.7 on phones), and rises by 0.1 after three samples over 55 fps. Samples are ignored while models stream, within 1.5 s of a load and until 96 frames or 6 s have passed. Under 40× CPU throttling quality dropped within 9.9 s and recovered 1.3 s after the throttle was removed. The fortress samples once a second and gives up the floor reflection first, then resolution, then post effects.
- *Idle rendering.* After 8 s with no input, and with the camera, AUREL rings, KESTREL cycle and JARVIS at rest, the scene draws at about 20 fps instead of the display rate.
- *Streaming.* The architectural shell and the current station's neighbors load first, and other rooms stream afterwards. Exhibits preload one station ahead and behind. A failed exhibit retries at most three times, after 1.5 s, 3 s and 6 s.
- *Hidden tab and Still mode* stop the render loop entirely.

[Workshop results](asset-sources/site-qa/2026-12-22/journey-qa.json) · [Fortress results](asset-sources/site-qa/2026-12-22/fortress-qa.json) · [QA report](QA_REPORT.md)

<!-- End integrated measurements -->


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

The allowlist contains 151 files totaling 52.13 MB, including optional films and texture sets. It is the full catalog rather than a route preload list. The 42 publishable GLBs include the optional collision-debug model and exclude the two held helmet variants. A starting route target is a single WebP poster, a single low-tier GLB and shared decoder assets after interaction. Stream the workshop entry before its exhibits. Favor the 0.47 MB JARVIS widget (asset codename LUMEN) and individual mobile kit parts for repeat use. Pre-warm shaders off the critical interaction path when profiling shows a first-draw stall. Set the final frame budget after testing the full website on the physical devices listed in the quality audit.
