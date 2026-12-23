# QA report — 22–23 December 2026

**Disposition.** The production build passes every automated gate in this repository: content validation, Worker protocol tests, the built-site audit, and two browser suites (the workshop and the D.O.O.M. fortress) in Chromium and WebKit with axe accessibility scans. A real JARVIS conversation through the deployed Worker also succeeded. Physical phone testing and the first deployment of this revision to mateossharka.me have not happened yet. See [PROGRESS.md](PROGRESS.md).

Environment: Windows 11, Chrome 159.0.8154.59 (ANGLE/D3D11, RTX 3050 laptop GPU), Playwright WebKit 27.2, Node 24.13.1. The site was served from `dist/` by `npm run preview` over loopback.

Evidence: [workshop results](asset-sources/site-qa/2026-12-22/journey-qa.json) · [fortress results](asset-sources/site-qa/2026-12-22/fortress-qa.json) · [real JARVIS transcript](asset-sources/site-qa/2026-12-22/live-jarvis.json) · [external links](asset-sources/site-qa/2026-12-22/external-links.txt) · screenshots: [desktop entrance](asset-sources/site-qa/2026-12-22/chrome-1440-entrance.jpg), [desktop gallery](asset-sources/site-qa/2026-12-22/chrome-1440-work.jpg), [desktop research](asset-sources/site-qa/2026-12-22/chrome-1440-research.jpg), [desktop recognition](asset-sources/site-qa/2026-12-22/chrome-1440-recognition.jpg), [phone helmet](asset-sources/site-qa/2026-12-22/chrome-390-about.jpg), [phone AUREL](asset-sources/site-qa/2026-12-22/chrome-390-heart.jpg), [phone JARVIS](asset-sources/site-qa/2026-12-22/chrome-390-jarvis.jpg), [fortress hall](asset-sources/site-qa/2026-12-22/fortress-terminal.jpg), [throne](asset-sources/site-qa/2026-12-22/fortress-throne.jpg), [reliquary](asset-sources/site-qa/2026-12-22/fortress-reliquary.jpg), [phone throne](asset-sources/site-qa/2026-12-22/fortress-phone-throne.jpg)

## Gates

| Gate | Command | Result |
| --- | --- | --- |
| Content validation | `python scripts/content.py --check` | 11 projects, 5 research entries, 6 synchronized documents. Asserts the White Lies figures, TEI-SNN benchmark values and gallery entries. |
| Worker tests | `npm run test:worker` | 5/5: configuration and limits, OpenAI and Gemini request shape, grounding withholds unverified output, provider 401/402/403 → 503. |
| Production build | `npm run build` | 18 routes, 89 audited media/model files, 155 output files. |
| Built-site audit | `npm run audit` | 19 pages and 667 internal links resolve. No credential patterns. Valid JARVIS endpoint and 35 offline records. No CrewVia. CIT Tech Trek names the KrestonAlbania CRM. `lang="en"` and production canonical URLs. The fortress page credits both teammates and the figure's modeller, carries the Marvel disclaimer, and ties no award or certificate to D.O.O.M. Negative tests confirmed that it catches a planted key, a broken link and planted fortress mistakes. |
| Browser suites | `npm test` | Passed on the final build, run as 14 `QA_PART` slices (six workshop, eight fortress); details below. Zero page, console or network errors outside the deliberately failed requests. |
| Live JARVIS | `QA_LIVE_JARVIS=1 npm test` | Passed through the address built into the site. Last run before the fortress was added; JARVIS has not changed since. |

## Workshop coverage

| Area | Result |
| --- | --- |
| Viewports | Chrome at 1440 × 900 and 390 × 844 visited all nine stations with screenshots. Chrome at 820 × 1180 and WebKit at 390 × 844 visited four. Every viewport rendered live 3D with exactly one visible station and no horizontal overflow. |
| Scroll travel | Forward through all stations, then reverse to the helmet. The camera returned within 0.21 m of its forward position, within the cursor-parallax tolerance. Directory navigation jumped to Research. |
| Exhibits | Visor lift with camera reframing and return, ring separation, the recognition sheet, the education panel (desktop), sound on and off, the six-clip KESTREL workcell, gallery next/previous with the TEI-SNN record sheet, and the research instrument switching between H5, H20 and White Lies. |
| JARVIS | A mocked live stream rendered a passage with its source link. A mocked 503 fell back to the labeled offline search, which answered a KrestonAlbania question with the CIT Tech Trek record. With no endpoint configured, the offline search answered a TEI-SNN question with a link to `/projects/tei-snn/`. |
| Real JARVIS | The local build was served under `https://mateossharka.me` against the deployed Worker. "What is AgroSmart?" got a grounded answer citing `/projects/agrosmart/`. The follow-up "What did he contribute to it?" resolved both pronouns and also cited `/projects/agrosmart/`. |
| Still mode | Toggled on and off. Seven rapid toggles ended in the state shown by the button, with one canvas. Toggling during renderer initialization ended live with one canvas. With the system reduced-motion setting, the page defaults to still and 3D is opt-in. |
| Failure isolation | A blocked KESTREL model left the tour live, showed a notice, and kept the workcell button and capability records working. |
| WebGL | With WebGL unavailable, the page shows a fallback with working project records. After a forced context loss and restore, the world rebuilt on a fresh canvas. |
| Adaptive quality | Under 40× CPU throttling, quality dropped a level within 9.9 s (post effects go first, then resolution). It was restored within 1.3 s of removing the throttle. |
| Slow network | At about 1.6 Mbps and 300 ms latency on a phone viewport, the station was readable and its records opened at 2.3 s. Live 3D was ready at 30.7 s. |
| Direct URLs | `/portfolio/`, `/background/`, `/research/` and `/projects/{doom,tei-snn,vroyt,white-lies,agrosmart}/` returned 200. |
| Accessibility | axe-core WCAG 2.0/2.1 A and AA: zero violations on the home page and with the JARVIS dialog open after a conversation, at 1440 and 390 widths. |

## Fortress coverage

| Area | Result |
| --- | --- |
| Crossing | Workshop to fortress and back by browser Back, Forward and the return control, then six more round trips. One canvas at all times. Returning lands on the D.O.O.M. chamber. Nothing belonging to the fortress loads before a visitor enters. |
| Addresses | `/doom/` and `/doom/#data` style links open the station directly. Leaving after a direct visit opens the workshop at the same chamber. |
| Stations | All eight reached by button, number keys and history. Each has its own viewpoint and written record. The holdout vault, the confirmation lever, walking and the sound control respond. |
| Collection | All 44 artifacts open in 3D, rotate, zoom and show their own record. |
| Phone | Stations by tap, swipe to rotate, pinch to zoom, records in a bottom sheet, at 390 × 844. Tablet portrait at 820 × 1180. |
| Engines | Chrome 159 and WebKit 27.2 both render live 3D. |
| Fallbacks | Without JavaScript or WebGL the whole record is a readable page. Reduced motion shows still views, crosses instantly and draws nothing continuously. A lost graphics context rebuilds at the same station. Missing artifact models leave the fortress live and the records readable. |
| Slow network | At about 1.6 Mbps, a "Read the records instead" button appears 13.3 s after the crossing starts. A direct visit reaches live 3D in 28.5 s. |
| Accessibility | axe-core WCAG 2.0/2.1 A and AA: zero violations in nine fortress states, including open panels, phone, tablet, a relic and the page without 3D. |

## Faults found and fixed in the final pass

| Fault | Fix |
| --- | --- |
| Leaving the fortress logged a page error in 3 of 35 repeated round trips. The walk to the gate lasts exactly one second, and rounding pushed its easing just past the end of the path. One camera frame was skipped. | The easing is capped at 1. No error in the 43 round trips that followed. |
| The workshop reviewed quality every 24 frames, so a device drawing under one frame per second waited minutes for relief. | A review also happens after 1.5 s. |
| On phones the name on the home page sometimes wrapped until the web font arrived, then jumped (CLS 0.063). | Fallback fonts matched to the web fonts' width and height, the italic is preloaded, and phones up to 384 px wide use a slightly smaller name. CLS is 0. |
| The laboratory caption crossed bright pistons. | A soft shadow behind the captions. |

## Unexplained

The browser tab crashed twice while entering the fortress. Both times the laptop was running on battery at about an eighth of its normal processor speed, with screenshots or heavy polling active. Chrome's reason was not captured. Four further crossings in that state and 80 round trips after power returned, 20 of them with the processor slowed 2× or 6×, finished without a crash and without memory growth. The cause is unconfirmed.

## External links

35 of the workshop's 38 distinct external links returned HTTP 200. The 12 links added with the fortress all returned 200 on 23 December. LinkedIn returned 999, its usual response to automated requests. The Graft demo on Render timed out on a cold start and returned 200 after 11.7 s on retry. One production-domain link returned 503 once and 200 on retry. External availability can change independently of this build.

## Not covered

How the optional sound actually sounds (only its on/off behavior is tested), physical iOS Safari and Android devices, thermal behavior during long sessions, field Core Web Vitals, and the deployed site after this revision ships. The browser suite needs a GPU and desktop Chrome, so it is not part of hosted CI.
