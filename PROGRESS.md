# Progress checkpoint — 23 December 2026

The workshop is a static site for mateossharka.me with one persistent Three.js world, nine scroll-driven stations, 18 HTML routes, the JARVIS assistant and the D.O.O.M. fortress at `/doom/`. JARVIS runs on a Cloudflare Worker backed by Google Gemini. This checkpoint records the audit of the repository against its documentation, what was changed, and what remains.

## Audit findings

| Finding | Severity | Resolution |
| --- | --- | --- |
| `npm run build` failed on Windows/OneDrive. Cloud-file reparse points made `readdir` report `dist/app.js` as a symlink. | Blocking | The output check uses `lstat` (`web/build.mjs`). |
| PROGRESS and QA reports described "Lumen", a local assistant with no backend. The code used a Worker-backed JARVIS that was not configured. | Docs out of date | JARVIS was deployed on Gemini and the reports were regenerated. |
| The browser suite asserted that JARVIS was offline, so it failed once an endpoint existed. | Test out of date | Replaced with mocked live, outage-fallback and offline tests, plus an opt-in real conversation. |
| One failed exhibit or room module switched the whole 3D experience to "unavailable". A failed exhibit was retried on every scroll frame. | Stability | Failures are isolated, reported once, and retried at most three times with backoff. Only the architectural shell is essential. |
| Adaptive quality could only lower resolution, and model-loading stalls triggered it. | Performance | Two-way adaptation. It skips samples while models load and needs consecutive slow or fast samples before changing. Samples are limited by time as well as frames, so very slow devices are helped within seconds. |
| A WebGL context loss needed a manual "Retry 3D". Retrying from Still mode leaked the previous renderer. | Stability | Automatic rebuild on `webglcontextrestored`, with a 5 s fallback. The old world is disposed before a restart. |
| The scene rendered at full frame rate when idle. | Performance | Throttled to about 20 fps after 8 s with no input and the scene at rest. |
| Gallery order, station positions, the project count and the "/ 08" counter were hard-coded in three modules. | Maintainability | `content/portfolio.json` → `home.galleryOrder`. The build emits one `#journey-config` JSON block that `app.mjs` and `world.mjs` read. |
| TEI-SNN chart values (Hybrid LIF H5 and all three H20 values) existed only in code. | Content integrity | Verified against the pinned public research report and added as `projects[tei-snn].benchmark`, with validator assertions. Both the sheet and the 3D screen read them from content. |
| `web/scene.mjs` (543 lines) was not imported anywhere. | Dead code | Removed. |
| `/knowledge.json` was generated but never read. | Unused | Now powers the JARVIS offline search, with achievements, experience and education added. |
| No CI gate ran on pushes. The build had no link or credential check. | Process | Added the `Quality gates` workflow and `web/audit-dist.mjs`. |
| On phones, the AUREL engine overflowed both screen edges. | Mobile | Portrait-only camera pull-back around the AUREL station. |

## The D.O.O.M. fortress

| Requirement | Status |
| --- | --- |
| Transition | Entering from the D.O.O.M. chamber assembles an aperture from the machine, turns the room to dark masonry, and passes through a tunnel into the hall. Back, Forward and the return control all work, and returning lands on the same chamber. `/doom/` and every `#station` or `#relic-…` address open directly. |
| Environment | A Gothic hall, two machine wings and a crypt, with baked light, PBR stone and steel, planar floor reflections, light shafts, fog, flames and bloom. The figure rises from the throne in the pose of the reference photo, masked and cloaked. |
| Stations | Command terminal, data chamber, intelligence laboratory, computational core, control room, throne, research archives, reliquary. The machines show real results from the D.O.O.M. engine. |
| Accuracy | Facts come from the repository at commit `ab3aab8`. Each record separates what works, what is unfinished and what is planned. Reina Qose's and Blevis Allushi's work is named as theirs. |
| Collection | 44 artifacts: projects, awards, research manuscripts, certificates and measured results. Each opens in 3D with rotation, zoom and its own record. Dates that are not on record say so. No award is tied to D.O.O.M. |
| Fallbacks | Still mode, reduced motion, no WebGL, no JavaScript, missing models, lost graphics context and slow connections all keep the full record readable. |

## Status by brief section

| Section | Status |
| --- | --- |
| 1. Audit and continuation | Done (this document). |
| 2. Continuous 3D environment | One persistent renderer and a Catmull-Rom camera rail with damped travel. Forward and reverse scrolling are tested. The realism pass added shadows from a travelling key light, reflections captured from the room itself, ambient occlusion, restrained bloom, close-range concrete detail and filtering of bake noise. |
| 3. Interactive exhibits | the helmet (timeline, opening faceplate), AUREL (purpose, ring separation), KESTREL (capabilities, six-clip workcell), ATRIUM (eight chambers, per-project records), research bench (live TEI-SNN and White Lies instruments), the recognition cabinet (ten approved awards with engraved plates) and JARVIS are all implemented. On wide screens, glass panels beside the helmet, AUREL and KESTREL show education, current work and capabilities. **Open:** the chambers show editorial emblems, not real project interfaces. Authentic screenshots or recordings of the eight priority projects are needed from the owner. |
| 4. JARVIS | Live on Gemini `gemini-3.5-flash-lite` via the Worker. Grounded, cited, context-aware and streamed. Rate limits and origin checks. Offline record search on any outage. Tested with real conversations. |
| 5. Stability and performance | Done as described in the audit findings. |
| 6. Mobile | Real 3D on phones with portrait camera framing, touch drag and tap-to-inspect, a mobile model tier and reduced DPR. Still mode and the no-WebGL path keep full content. **Open:** physical iOS and Android testing. |
| 7. Professional content | Validator passes. CIT Tech Trek 2026 second place is credited to the KrestonAlbania CRM and checked in CI. CrewVia is absent and checked in CI. White Lies separates the 97,512,351 scanned games from the 836,070 analyzed games, and the team result from Mateos's individual contributions. 35 of 38 external links returned 200; LinkedIn blocks automated checks (999), and Graft and Kantora returned 200 on retry. **Open:** owner review of the TEI-SNN research and VROYT records, which have no `verificationStatus`. |
| 8. Final acceptance | Browser suite, Worker tests, content validation, dist audit and accessibility scans pass. See [QA_REPORT.md](QA_REPORT.md). |

## Remaining work

**Owner actions**
1. Commit, push, then run **Publish the workshop** from the repository's Actions tab. The JARVIS address is built in, so no repository variable is needed.
2. Supply cleared screenshots or short recordings of AgroSmart, D.O.O.M., TEI-SNN, White Lies, VROYT, Graft, EnergyShield and Kantora for the ATRIUM chamber screens.
3. Test on a physical iPhone (Safari) and an Android phone. Windows WebKit is not a substitute.
4. Consider rotating the Gemini key once the release is stable. It was shared in a chat session.

**Decided by the owner on 22 December 2026**
- The fortress figure derives from the Doctor Doom model the owner supplied (CC BY 4.0). The character belongs to Marvel. See [LICENSES.md](LICENSES.md).
- The site ships the reworked Iron Man helmet instead of VESPER. The source model is CC BY-NC 4.0 and the character design belongs to a third party. See [LICENSES.md](LICENSES.md).

**Engineering follow-ups**
- The tab crashed twice while entering the fortress on a laptop throttled by low battery. It has not recurred in 84 later crossings and the cause is unconfirmed. See [QA_REPORT.md](QA_REPORT.md).
- AUREL desktop issues about 1,280 draw calls at its station across the shadow, occlusion, transmission and main passes. A solo-inspection-only full mesh would cut this.
- The 3D browser suite needs a GPU and desktop Chrome, so it runs locally, not in hosted CI.
