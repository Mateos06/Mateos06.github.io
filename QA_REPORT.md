# QA report — 23 December 2026

**Disposition.** The production build passes every automated gate in this repository: content validation, Worker tests, exhibit tests, the built-site audit, and two browser suites covering both worlds in Chromium and WebKit with axe accessibility scans. Physical phones and the published site have not been tested with this version. See [PROGRESS.md](PROGRESS.md).

Environment: Windows 11, Chrome 159.0.8154.59 (ANGLE/D3D11, RTX 3050 laptop GPU), Playwright WebKit 27.2, Node 24.13.1. The site was served from `dist/` by `npm run preview` over loopback. The laptop ran on mains power.

Evidence: [workshop results](asset-sources/site-qa/2026-12-23/workshop.json) · [fortress results](asset-sources/site-qa/2026-12-23/fortress.json) · [external links](asset-sources/site-qa/2026-12-23/external-links.txt) · screenshots: [entrance](asset-sources/site-qa/2026-12-23/workshop-entrance.jpg), [reactor charged](asset-sources/site-qa/2026-12-23/workshop-charge.jpg), [the mask](asset-sources/site-qa/2026-12-23/workshop-work.jpg), [laboratory](asset-sources/site-qa/2026-12-23/workshop-tei-snn-study.jpg), [phone laboratory](asset-sources/site-qa/2026-12-23/workshop-phone-tei-snn-study.jpg), [crossing](asset-sources/site-qa/2026-12-23/crossing-1.jpg), [fortress hall](asset-sources/site-qa/2026-12-23/fortress-hall.jpg), [D.O.O.M. exhibit](asset-sources/site-qa/2026-12-23/fortress-doom.jpg), [throne](asset-sources/site-qa/2026-12-23/fortress-throne.jpg), [phone exhibit](asset-sources/site-qa/2026-12-23/fortress-phone-graft.jpg)

## Gates

| Gate | Command | Result |
| --- | --- | --- |
| Content validation | `python scripts/content.py --check` | 12 projects, 7 research entries, 6 synchronized documents, 14 exhibits in 7 chambers. Asserts the White Lies and TEI-SNN figures. |
| Worker tests | `npm run test:worker` | 7/7. |
| Exhibit tests | `npm run test:demos` | 7/7. Every demonstration can be read in every state. Published figures for OncoLogic, D.O.O.M., White Lies and Brain Drain are reproduced. |
| Production build | `npm run build` | 19 routes, 85 audited media and model files. |
| Built-site audit | `npm run audit` | 20 pages, 693 internal links, 178 files, 43 offline JARVIS records. |
| Browser suites | `npm test` | All 16 slices pass on the final build. No page, console or network error outside the failures the tests cause on purpose. |

The audit was tested by planting eight mistakes in a copy of the site: an API key, a broken link, an invented DOI, a missing project, a missing teammate credit, a missing mask credit, an award on the wrong project and a duplicated picture. The first attempt missed two of them, the DOI and the missing project. Both rules were tightened, and all eight are now caught.

## Workshop

| Area | Result |
| --- | --- |
| Walk | The mouse wheel passes all 15 stops in order on one canvas. The largest distance between two position samples was 3.74 m, so the camera walks and never jumps. The address follows the walk. History, the directory and direct addresses lead to the right stop, and the way back ends at the same view. |
| Machines | The visor opens and closes. The reactor charges, and its rings separate and reassemble. The arm finishes its tasks. Dragging looks around. |
| Laboratory | All seven instruments change their reading. Every record shows title, status, abstract, method, findings and contribution. No DOI is shown. |
| Projects | **Enter Doom Universe** appears at the mask. The project list names all 14 exhibits. |
| JARVIS | A mocked answer shows its source link. A mocked outage falls back to the offline search, which credits CIT Tech Trek to the KrestonAlbania CRM. Real JARVIS was last tested before this upgrade. |
| Phone view | 390 × 844: every caption fits, touch targets are at least 40 px high, and nothing scrolls sideways. |
| Fallbacks | Still mode, reduced motion, no WebGL, no JavaScript, a missing arm model and a lost graphics context all keep the content available. |
| Slow device | Under 40× processor throttling, quality stepped down after 8.2 s. |
| Slow network | At about 1.6 Mbps, the text was readable after 1.4 s and the 3D ready after 23.1 s. |

## Fortress

| Area | Result |
| --- | --- |
| Crossing | Workshop to fortress and back by the button, Back, Forward, the return control and a project link, then four more round trips. One canvas throughout. No fortress model loads before a visitor enters. |
| Walk | All 16 stops by wheel, buttons, keys, map and history. |
| Exhibits | For all 14 projects the demonstration responds, the record is complete and the links belong to that project. |
| Addresses | `/doom/#<project>` opens at the exhibit. Addresses of the earlier fortress still lead somewhere sensible. |
| Phone view | Every stop fits. Swiping walks, and the demonstration and record open as sheets. |
| Fallbacks | Reduced motion draws nothing continuously. Without WebGL or JavaScript, every project is a readable page. A lost graphics context rebuilds at the same exhibit. |
| Slow network | At about 1.6 Mbps, the written projects are offered 11.7 s after the crossing starts. A direct visit is live after 33.1 s. |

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
| Internal notes such as "supplied by Mateos" appeared in public text and in the CV. | Removed. The evidence stays in each record's `verificationStatus`. |

## External links

31 of the 33 external links returned HTTP 200. LinkedIn (999) and the World Bank (403) refuse automated requests.

## Not covered

Physical iPhones and Android phones, long sessions and heat, how the optional sound actually sounds, the published site after this version ships, and a real JARVIS conversation with the new research records, which needs the Worker to be deployed again. Two browser tab crashes on an earlier version of the crossing, on a laptop throttled by low battery, were never explained. They did not recur here.
