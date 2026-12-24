# Performance report

## Integrated website — 23 December 2026

The deployment has 179 files totaling 26.5 MB, including every optional model, picture, decoder and font. A visitor downloads only part of it: 6.4 MB for the whole workshop on a desktop, and about 2.8 MB more if they walk up to the mask and stay there. The fortress starts loading when a visitor points at its button, lingers at the mask or enters. Text and a still picture are on screen before any 3D exists, and the entry script `app.js` is 6 KB.

Measured in Chrome 159 on one laptop (RTX 3050 laptop GPU, ANGLE/D3D11, mains power) over loopback, with nothing else running. The display runs at 60 Hz, which caps the normal frame rate. The uncapped columns lift that limit to show the headroom. Calls and triangles count every pass, including floor reflections and shadows.

### Smaller models

Thirteen models were packed again with [`web/art/pack.mjs`](web/art/pack.mjs). Surfaces stay within 0.07%, only triangles without area were dropped, and side-by-side pictures of eight views show no difference. Sizes are gzipped, as GitHub Pages sends them.

| Models | Before (KB) | After (KB) |
| --- | ---: | ---: |
| Fortress rooms (4) | 3,657 | 2,246 |
| Fortress exhibits | 872 | 565 |
| Fortress figure, desktop / phone | 897 / 428 | 650 / 286 |
| Workshop rooms (3) | 936 | 558 |
| Doctor Doom mask | 625 | 512 |
| Robotic arm, desktop / phone | 608 / 357 | 352 / 257 |

Slow line, 1.6 Mbps and 300 ms latency, phone view, same method before and after:

| Journey | 3D live before (s) | 3D live after (s) | Downloaded by then (MB) |
| --- | ---: | ---: | ---: |
| Workshop | 12.8–13.2 | 11.7 | 1.87 → 1.65 |
| Direct visit to the fortress | 27.5–28.2 | 20.1 | 4.98 → 3.18 |

At 20 Mbps the opening times did not change (about 4 s and 5.4 s). There the wait is graphics set-up, not download.

### Loading

This table and the frame rates below were measured on mains power before the models were packed again. The local server did not compress files then, so today's downloads are smaller than the transfer column.

| Journey | 3D live (s) | Everything loaded (s) | Transfer (MB) |
| --- | ---: | ---: | ---: |
| Workshop, desktop | 3.7 | 4.5 | 10.32 |
| Workshop, phone view | 3.8 | 5.4 | 6.15 |
| Direct visit to the fortress, desktop | 3.6 | 5.0 | 12.90 |
| Direct visit to the fortress, phone view | 4.1 | 6.0 | 8.57 |
| Workshop to fortress, first time, including the transition | 5.9 | | |
| Fortress to workshop, including the transition | 2.9 | | |

In the browser suite, the largest text or picture appeared after 0.8 s and the layout shift was 0.

### Workshop

| Stop | Desktop 1440 × 900 (fps) | 1920 × 1080 at DPR 1.5, uncapped (fps) | Phone view, uncapped (fps) | Desktop calls / triangles | Phone calls / triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| Entrance | 60 | 100 | 379 | 839 / 733k | 255 / 194k |
| Helmet | 60 | 126 | 709 | 172 / 288k | 59 / 99k |
| Reactor | 60 | 133 | 573 | 270 / 247k | 134 / 121k |
| Robotic arm | 60 | 110 | 586 | 222 / 326k | 92 / 110k |
| Doctor Doom mask | 60 | 233 | 676 | 77 / 788k | 33 / 425k |
| Laboratory, first desk | 60 | 138 | 689 | 97 / 692k | 48 / 356k |
| Recognition | 60 | 138 | 600 | 146 / 722k | 81 / 357k |
| JARVIS | 60 | 111 | 510 | 489 / 451k | 130 / 127k |
| Terrace | 60 | 211 | 924 | 43 / 142k | 16 / 69k |

### Fortress

| Stop | Desktop 1440 × 900 (fps) | 1920 × 1080 at DPR 1.5, uncapped (fps) | Phone view, uncapped (fps) | Desktop calls / triangles | Phone calls / triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| Hall | 60 | 157 | 535 | 305 / 1156k | 75 / 429k |
| D.O.O.M. | 60 | 178 | 552 | 163 / 1128k | 61 / 364k |
| White Lies | 60 | 200 | 493 | 186 / 1160k | 72 / 373k |
| EnergyShield AI | 60 | 199 | 490 | 196 / 1189k | 81 / 360k |
| ParadigmCart | 60 | 152 | 487 | 152 / 762k | 75 / 368k |
| Throne | 60 | 159 | 499 | 167 / 970k | 83 / 341k |

The other ten exhibits lie between these values.

### While walking

Nine seconds of scrolling through each world at 1440 × 900 ran at 60 fps. In the workshop, 99% of frames took 18 ms or less and the longest took 34 ms. In the fortress the figures were 19 ms and 23 ms.

### Slower computers

| Processor slowed by | Workshop | Fortress |
| --- | --- | --- |
| 4×, desktop view | 42–46 fps at the entrance, 51–61 fps elsewhere, 53–55 fps while scrolling | 44–61 fps at the stops, 36–38 fps while scrolling |
| 6×, phone view | 40 fps at the entrance, 58–61 fps elsewhere | 55–61 fps |

"Phone view" is a phone-sized window on the laptop. The slowed processor imitates a weaker one, but the graphics chip stays the same. Neither replaces a test on a real phone.

**Changes made after measuring**
- *Glass.* Two small smoked-glass lenses, on the reactor and the arm, used a material that makes three.js draw the whole room twice more per frame. They are now ordinary transparent glass and look the same. Draw calls at the entrance fell from 1,636 to 839. With a 4× slower processor, the entrance went from 26 fps to between 42 and 46.
- *Quality steps.* The last quality step used to draw straight to the screen, which made the browser recompile every shader. On a 4× slower processor the fortress froze for 2.7 s at that moment. The step now keeps the same shaders, and the longest frame of the same walk is 59 ms.

**Slow network, browser suite.** At about 1.6 Mbps and 300 ms latency on a phone view, the workshop text was readable after 1.3 s and its 3D ready after 13.6 s. A direct visit to the fortress was live after 19.2 s. When entering from the workshop, the written projects are offered after 11.1 s. Earlier figures (23.1 s and 33.1 s) came from a local server without compression and are not comparable.

**Runtime controls**
- *Adaptive quality.* Below 38 fps for two seconds, a device loses the floor reflections first, then some resolution, then the glow and edge smoothing, then more resolution. Reflections return once if the device then keeps up. Phones start without reflections and glow. Under 40× throttling the workshop stepped down after 7.0 s.
- *Streaming.* The room around the visitor loads first and the others follow. A failed fortress download is retried twice.
- *Still mode and hidden tabs* stop the render loop.

[Workshop results](asset-sources/site-qa/2026-12-23/workshop.json) · [Fortress results](asset-sources/site-qa/2026-12-23/fortress.json) · [QA report](QA_REPORT.md)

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
