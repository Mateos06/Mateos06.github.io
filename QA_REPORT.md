# QA report — 23 December 2026

**Disposition.** The production build passes every automated gate in this repository: content validation, Worker tests, exhibit tests, the built-site audit, and two browser suites covering both worlds in Chromium and WebKit with axe accessibility scans. Physical phones have not been tested. See [PROGRESS.md](PROGRESS.md).

Environment: Windows 11, Chrome 159.0.8154.59 (ANGLE/D3D11, RTX 3050 laptop GPU), Playwright WebKit 27.2, Node 24.13.1. The site was served from `dist/` by `npm run preview` over loopback. The laptop ran on battery for this run, so the times below are cautious and no frame rate is taken from it.

Evidence: [workshop results](asset-sources/site-qa/2026-12-23/workshop.json) · [fortress results](asset-sources/site-qa/2026-12-23/fortress.json) · [external links](asset-sources/site-qa/2026-12-23/external-links.txt) · screenshots: [entrance](asset-sources/site-qa/2026-12-23/workshop-entrance.jpg), [reactor charged](asset-sources/site-qa/2026-12-23/workshop-charge.jpg), [the mask](asset-sources/site-qa/2026-12-23/workshop-work.jpg), [laboratory](asset-sources/site-qa/2026-12-23/workshop-tei-snn-study.jpg), [phone laboratory](asset-sources/site-qa/2026-12-23/workshop-phone-tei-snn-study.jpg), [crossing](asset-sources/site-qa/2026-12-23/crossing-1.jpg), [fortress hall](asset-sources/site-qa/2026-12-23/fortress-hall.jpg), [D.O.O.M. exhibit](asset-sources/site-qa/2026-12-23/fortress-doom.jpg), [throne](asset-sources/site-qa/2026-12-23/fortress-throne.jpg), [phone exhibit](asset-sources/site-qa/2026-12-23/fortress-phone-graft.jpg)

## Redesigned project pages — 29 December 2026

The project, research and background pages now share the front page's paper and ink. Every link opens in the same window.

| Area | Result |
| --- | --- |
| Project and record pages | 18 pages at 1440 and 360 px: no axe findings (WCAG 2.1 A and AA), no sideways scroll, no link that opens a new window. |
| Drawings | 132 slider and button moves each changed the page, with no invalid values. The drawing is also there without JavaScript. |
| Links | A project card opens in the same window, and Back returns to the same place on the front page. |
| External links | 30 of 33 answered with HTTP 200. LinkedIn (999) and the World Bank (403) refuse automated requests. **Graft's live demo (`graft-560i.onrender.com`) did not answer within 100 seconds.** |
| Not tested | Physical phones, Safari itself, and screen readers. |

## Front page and new addresses — 27 December 2026

The front page is new, and the workshop moved from `/` to `/workshop/`. `npm run check` passes, and so do all 16 earlier browser slices at the new address and the five slices of `web/qa-profile.mjs`.

| Area | Result |
| --- | --- |
| Pen | In 150 px steps the nib stays between 30% and 85% of the window height at 1440 × 900, 1024 × 768, 390 × 844 and 360 × 740. All 215 to 239 pieces are written, rewound and written again, nothing stays hidden, and the arrows end just above their buttons. |
| Content | The education, experience, awards, papers and skills follow the CV of 27 December 2026. The CV on the page downloads as the same file, under a readable name. |
| Transition | The ink fills the screen in 613 ms and the workshop starts under the same ink. The way back is shorter (382 to 490 ms on a busy computer). When the 3D never arrives, the loading sign appears after 1.0 s and the cover goes after 6.0 s. |
| Round trip | Front page, workshop, Doom Universe and back, browser Back and Forward, direct visits and ten old and new `/#…` links, in Chrome 159, Firefox 162 and WebKit 27.2 at 1440 px and 360 px. |
| Access | Keyboard only, no JavaScript, reduced motion, and Ctrl, Shift and middle clicks. No axe findings (WCAG 2.1 A and AA) at the four sizes or with reduced motion. |
| Not tested | Physical phones, Safari itself, and screen readers. |

Headless Firefox crashed once at 360 px while two other browsers were running. It did not happen again in four later runs. Opening the workshop in Firefox blocks the page for about seven seconds on this computer while the 3D starts, on a direct visit too, so the Firefox round trip ran with `QA_PATIENCE=2`. The results below are from 23 December, before the move.

## Gates

| Gate | Command | Result |
| --- | --- | --- |
| Content validation | `python scripts/content.py --check` | 12 projects, 7 research entries, 6 synchronized documents, 14 exhibits in 7 chambers. Asserts the White Lies and TEI-SNN figures. |
| Worker tests | `npm run test:worker` | 7/7. |
| Exhibit tests | `npm run test:demos` | 7/7. Every demonstration can be read in every state. Published figures for OncoLogic, D.O.O.M., White Lies and Brain Drain are reproduced. |
| Production build | `npm run build` | 20 routes, 85 audited media and model files. |
| Built-site audit | `npm run audit` | 21 pages, 739 internal links, 179 files, 44 offline JARVIS records. |
| Browser suites | `npm test` | All 16 slices pass. Thirteen passed in the first run. Two failed because the tests still expected the earlier award text and no DOI link, and one because the laptop lid was closed during it. The tests were corrected, two award notes were reworded, and those three slices passed on the final build. No page, console or network error outside the failures the tests cause on purpose. |

The audit was tested by planting eight mistakes in a copy of the site: an API key, a broken link, an invented DOI, a missing project, a missing teammate credit, a missing mask credit, an award on the wrong project and a duplicated picture. The first attempt missed two of them, the DOI and the missing project. Both rules were tightened, and all eight are now caught.

## Workshop

| Area | Result |
| --- | --- |
| Walk | The mouse wheel passes all 15 stops in order on one canvas. The largest distance between two position samples was 2.69 m, so the camera walks and never jumps. The address follows the walk. History, the directory and direct addresses lead to the right stop, and the way back ends at the same view. |
| Machines | The visor opens and closes. The reactor charges, and its rings separate and reassemble. The arm finishes its tasks. Dragging looks around. |
| Laboratory | All seven instruments change their reading. Every record shows title, status, abstract, method, findings and contribution. The only DOI link is the related dataset in the TEI-SNN record, and no paper claims a DOI. |
| Projects | **Enter Doom Universe** appears at the mask. The project list names all 14 exhibits. |
| JARVIS | A mocked answer shows its source link. A mocked outage falls back to the offline search, which credits CIT Tech Trek to the KrestonAlbania CRM. Real JARVIS was last tested before this upgrade. |
| Phone view | 390 × 844: every caption fits, touch targets are at least 40 px high, and nothing scrolls sideways. |
| Fallbacks | Still mode, reduced motion, no WebGL, no JavaScript, a missing arm model and a lost graphics context all keep the content available. |
| Slow device | Under 40× processor throttling, quality stepped down after 7.0 s. |
| Slow network | At about 1.6 Mbps, the text was readable after 1.3 s and the 3D ready after 13.6 s. |

## Fortress

| Area | Result |
| --- | --- |
| Crossing | Workshop to fortress and back by the button, Back, Forward, the return control and a project link, then four more round trips. One canvas throughout. The fortress starts downloading when a visitor points at the button or lingers at the mask, never on a slow or data-saving connection. |
| Walk | All 16 stops by wheel, buttons, keys, map and history. |
| Exhibits | For all 14 projects the demonstration responds, the record is complete and the links belong to that project. |
| Addresses | `/doom/#<project>` opens at the exhibit. Addresses of the earlier fortress still lead somewhere sensible. |
| Phone view | Every stop fits. Swiping walks, and the demonstration and record open as sheets. |
| Fallbacks | Reduced motion draws nothing continuously. Without WebGL or JavaScript, every project is a readable page. A lost graphics context rebuilds at the same exhibit. |
| Slow network | At about 1.6 Mbps, the written projects are offered 11.1 s after the crossing starts. A direct visit is live after 19.2 s. |

axe-core (WCAG 2.0 and 2.1, A and AA) found no violation in 16 scanned states across both worlds, including phone, tablet, open records and the pages without 3D.

## Faults found and fixed

| Fault | Fix |
| --- | --- |
| If the exhibit models could not load, the visitor lost the whole fortress. | Downloads are retried twice. If they still fail, the fortress opens without the models, says so, and keeps every record. |
| Parts of the workshop turned black. One light effect produced an invalid value, and the glow pass spread it over the screen. | The shader inputs are clamped. |
| On slow computers the fortress froze for up to 2.7 s when it lowered its quality, and the floor kept an old reflection. | The lower quality uses the same shaders, and the reflection is switched off properly. |
| Reloading the workshop returned to an earlier stop, because the address did not follow the walk. | The address follows the current stop, as it already did in the fortress. |
| On phones, side displays were cut off, laboratory charts were wider than the screen and laboratory buttons were 38 px high. | Side displays appear on wide screens only, the phone camera sees the whole chart, and the buttons are 44 px high. |
| Without JavaScript, the menu covered the logo and the picture was missing. | The menu moved under the picture, which now loads without a script. |
| On collaboration pages the "Recognition" label overlapped its text. | The label column is wider. |
| Internal notes such as "supplied by Mateos" and "not verified employment" appeared in public text. | Removed. The evidence stays in each record's `verificationStatus`. |

## External links

32 of the 34 external links returned HTTP 200. LinkedIn (999) and the World Bank (403) refuse automated requests.

## Not covered

Physical iPhones and Android phones, long sessions and heat, how the optional sound actually sounds, frame rates of this version on mains power, and a real JARVIS conversation with the new records. The deployed Worker was asked "What is KrestonFlow?" and had no record of it, so it needs to be deployed again. Two browser tab crashes on an earlier version of the crossing, on a laptop throttled by low battery, were never explained. They did not recur here.
